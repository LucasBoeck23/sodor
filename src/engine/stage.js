// Palco: renderizador, sol, sombra e resolução adaptativa.
//
// A cena tem dois grupos. "world" é o que nunca se mexe; "live" é o que anda.
// REGRA DE OURO: o palco não atualiza ninguém. Quem muda chama updateMatrixWorld(true) no próprio objeto,
// e só quando muda. Peça parada custa zero conta.
// A sombra do world fica guardada e só é refeita quando a câmera sai da área coberta, um bloco muda ou o sol anda
// o bastante para a sombra mudar de pixel (engine/daylight.js diz onde ele está).
// A cada quadro, copia-se essa sombra pronta e desenha-se por cima só a do live.
import * as T from '../../vendor/three.min.js';
import { daylight } from './daylight.js';

// As cores já saem prontas para a tela (ACES + sRGB) de cada material. Assim a imagem intermediária cabe em
// 8 bits por canal, e a suavização de bordas é um passe só, no fim.
T.ShaderChunk.tonemapping_fragment = `
  vec3 tone = gl_FragColor.rgb * 1.8667;
  tone = mat3(.59719, .076, .0284, .35458, .90834, .13383, .04823, .01566, .83777) * tone;
  tone = (tone * (tone + .0245786) - .000090537) / (tone * (.983729 * tone + .4329510) + .238081);
  tone = clamp(mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * tone, 0., 1.);
  gl_FragColor.rgb = mix(1.055 * pow(tone, vec3(.41666)) - .055, tone * 12.92, vec3(lessThanEqual(tone, vec3(.0031308))));`;

// Sombra com uma leitura por pixel: a placa já mistura os 4 vizinhos. O filtro padrão lê o mapa 5 vezes.
T.ShaderChunk.shadowmap_pars_fragment = T.ShaderChunk.shadowmap_pars_fragment.replace(
  /(float getShadow\( sampler2DShadow shadowMap[^{]*\{)/,
  `$1
    vec3 at = shadowCoord.xyz / shadowCoord.w;
    if (at.x < 0. || at.x > 1. || at.y < 0. || at.y > 1. || at.z > 1.) return 1.;
    vec2 rim = min(at.xy, 1. - at.xy); // some aos poucos na beira do mapa: da cabine se vê além dele
    return mix(1., texture(shadowMap, vec3(at.xy, at.z + shadowBias)), shadowIntensity * smoothstep(0., .06, min(rim.x, rim.y)));
  }
  float getShadowSlow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {`);

// FXAA: acha a direção da borda pelo brilho dos vizinhos e mistura ao longo dela.
const FXAA = `
  uniform sampler2D uMap; uniform vec2 uPx; varying vec2 vUv;
  float luma(vec3 c) { return dot(c, vec3(.299, .587, .114)); }
  void main() {
    vec3 m = texture2D(uMap, vUv).rgb;
    float a = luma(texture2D(uMap, vUv - uPx * .5).rgb), b = luma(texture2D(uMap, vUv + vec2(uPx.x, -uPx.y) * .5).rgb);
    float c = luma(texture2D(uMap, vUv + vec2(-uPx.x, uPx.y) * .5).rgb), d = luma(texture2D(uMap, vUv + uPx * .5).rgb), l = luma(m);
    float lo = min(l, min(min(a, b), min(c, d))), hi = max(l, max(max(a, b), max(c, d)));
    if (hi - lo < max(.04, hi * .1)) { gl_FragColor = vec4(m, 1.); return; }
    vec2 dir = vec2((c + d) - (a + b), (a + c) - (b + d));
    dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + max((a + b + c + d) * .03125, .0078)), -8., 8.) * uPx;
    vec3 p = .5 * (texture2D(uMap, vUv - dir / 6.).rgb + texture2D(uMap, vUv + dir / 6.).rgb);
    vec3 q = p * .5 + .25 * (texture2D(uMap, vUv - dir * .5).rgb + texture2D(uMap, vUv + dir * .5).rgb);
    float lq = luma(q);
    gl_FragColor = vec4(lq < lo || lq > hi ? p : q, 1.);
  }`;
const MAX_PIXELS = 1920 * 1080, MIN_SCALE = 0.85; // abaixo disso a imagem piora muito e o ganho é pequeno: o peso maior está nas formas, não nos pixels

const MAP = 1536, SPARE = 1.3;

/** reach: maior distância do centro da câmera em que ainda há sombra. */
export function createStage(canvas, background = 0x4a3527, reach = 190) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.autoClear = true;

  const scene = new T.Scene(), world = new T.Group(), live = new T.Group();
  const back = new T.Color(background).convertLinearToSRGB(), ambient = new T.HemisphereLight(); // fundo já no espaço da tela
  scene.background = back.clone();
  scene.add(ambient, world, live);
  for (const group of [world, live]) {
    group.updateMatrixWorld = () => {};
    group.add = (...objects) => { T.Group.prototype.add.apply(group, objects); for (const o of objects) o.updateMatrixWorld(true); return group; };
  }

  const sun = new T.DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.set(MAP, MAP);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.16;
  scene.add(sun, sun.target);

  // ---------- Sombra guardada
  let dirty = true, saved = null;
  const added = []; // blocos novos: só a sombra deles é somada à que já existe
  const gl = renderer.getContext(), { state, properties, shadowMap } = renderer, drawShadow = shadowMap.render;
  const fbo = target => properties.get(target).__webglFramebuffer;
  function copyDepth(from, to, [x0, y0, x1, y1] = [0, 0, MAP, MAP]) {
    state.bindFramebuffer(gl.READ_FRAMEBUFFER, fbo(from));
    state.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fbo(to));
    gl.blitFramebuffer(x0, y0, x1, y1, x0, y0, x1, y1, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    state.bindFramebuffer(gl.FRAMEBUFFER, fbo(to));
  }
  // O mapa de sombra é um tabuleiro: cada casa tocada por algo que anda é marcada e, no quadro seguinte, restaurada.
  const CELL = 64, CELLS = MAP / CELL, touched = new Uint8Array(CELLS * CELLS), spot = new T.Vector3(), rect = [0, 0, 0, 0];
  function restore() {
    state.bindFramebuffer(gl.FRAMEBUFFER, fbo(sun.shadow.map));
    for (let j = 0, k = 0; j < CELLS; j++) for (let i = 0; i < CELLS; i++, k++) {
      if (!touched[k]) continue;
      const from = i;
      while (i < CELLS && touched[k]) { touched[k++] = 0; i++; }
      rect[0] = from * CELL; rect[1] = j * CELL; rect[2] = i * CELL; rect[3] = (j + 1) * CELL;
      copyDepth(saved, sun.shadow.map, rect);
      i--; k--;
    }
  }
  function mark(x, y, z, r) {
    spot.set(x, y, z).applyMatrix4(viewProjection);
    const px = (spot.x + 1) / 2 * MAP, py = (spot.y + 1) / 2 * MAP, pr = r / extent / 2 * MAP + 2;
    const x0 = Math.max(0, Math.floor((px - pr) / CELL)), x1 = Math.min(CELLS - 1, Math.floor((px + pr) / CELL)), y0 = Math.max(0, Math.floor((py - pr) / CELL)), y1 = Math.min(CELLS - 1, Math.floor((py + pr) / CELL));
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) touched[j * CELLS + i] = 1;
  }
  const center3 = new T.Vector3();
  function markMesh(o) {
    if (!o.castShadow || !o.isMesh) return;
    const s = o.geometry.boundingSphere ?? (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere);
    center3.copy(s.center).applyMatrix4(o.matrixWorld);
    mark(center3.x, center3.y, center3.z, s.radius * o.matrixWorld.getMaxScaleOnAxis());
  }
  function markLive() {
    live.traverseVisible(o => { if (o.userData.shadowAreas) o.userData.shadowAreas(mark); else markMesh(o); });
  }
  shadowMap.render = function (lights, _scene, camera) {
    if (!lights.length) return;
    if (dirty) {
      drawShadow.call(shadowMap, lights, world, camera);
      if (!saved) {
        saved = new T.WebGLRenderTarget(MAP, MAP);
        saved.depthTexture = new T.DepthTexture(MAP, MAP, sun.shadow.map.depthTexture.type);
        saved.depthTexture.format = sun.shadow.map.depthTexture.format;
        renderer.initRenderTarget(saved);
      }
      const bound = renderer.getRenderTarget();
      copyDepth(sun.shadow.map, saved);
      renderer.setRenderTarget(bound);
      dirty = false;
      added.length = 0;
      stage.shadowRedraws++;
    } else if (added.length) {
      const clear = renderer.clear;
      renderer.clear = () => copyDepth(saved, sun.shadow.map);
      try { for (const o of added) { drawShadow.call(shadowMap, lights, o, camera); renderer.clear = () => {}; } } finally { renderer.clear = clear; }
      const bound = renderer.getRenderTarget();
      copyDepth(sun.shadow.map, saved);
      renderer.setRenderTarget(bound);
      added.length = 0;
      stage.shadowAdds++;
    }
    // Onde o Three.js apagaria o mapa, entra a sombra parada, só nos trechos riscados no quadro anterior.
    const clear = renderer.clear;
    renderer.clear = restore;
    try { drawShadow.call(shadowMap, lights, live, camera); } finally { renderer.clear = clear; }
    markLive();
  };

  function updateLight() {
    sun.color.copy(daylight.light); sun.intensity = daylight.power;
    ambient.color.copy(daylight.sky); ambient.groundColor.copy(daylight.ground); ambient.intensity = daylight.ambient;
    scene.background.copy(back).multiplyScalar(daylight.back);
  }
  const SUN = new T.Vector3(), right = new T.Vector3(), up = new T.Vector3(), center = new T.Vector3();
  let extent = 0, ca = Infinity, cb = Infinity;
  function updateShadow(view) {
    const want = Math.min(reach, view.first ? 62 : Math.max(18, view.size * 1.15)), { x, y, z } = view.focus ?? view;
    center.set(x, y, z);
    // Sol parado para a sombra: um passo é o giro que desloca cerca de um pixel a sombra de uma casa.
    const moved = SUN.angleTo(daylight.sun) > Math.min(0.02, Math.max(0.003, extent * 2 / MAP / 8));
    if (moved) { SUN.copy(daylight.sun); right.set(0, 1, 0).cross(SUN).normalize(); up.crossVectors(SUN, right); }
    const a = center.dot(right), b = center.dot(up);
    if (!moved && want <= extent && want > extent * 0.5 && Math.max(Math.abs(a - ca), Math.abs(b - cb)) <= extent - want) return;
    extent = want * SPARE;
    ca = a; cb = b;
    const c = sun.shadow.camera;
    c.left = c.bottom = -extent; c.right = c.top = extent; c.near = 1; c.far = 900;
    c.updateProjectionMatrix();
    sun.target.position.copy(center);
    sun.position.copy(center).addScaledVector(SUN, 430);
    dirty = true;
    // O eixo da câmera da sombra é calculado por ela mesma; aqui, a projeção que diz onde cada peça cai no mapa.
    c.position.copy(sun.position); c.lookAt(sun.target.position); c.updateMatrixWorld();
    viewProjection.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
  }
  const viewProjection = new T.Matrix4();

  // ---------- Peças pequenas demais para ver
  // Nos objetos móveis, o que ocuparia menos de um pixel não é desenhado, e o que é miúdo não projeta sombra.
  let sized = 0, pieces = 0;
  function cullTiny(view) {
    if (Math.abs(view.size / sized - 1) < 0.1 && pieces === live.children.length) return;
    sized = view.size; pieces = live.children.length;
    live.traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || !o.frustumCulled) return;
      const u = o.userData;
      if (u.radius === undefined) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); u.radius = o.geometry.boundingSphere.radius; u.casts = o.castShadow; }
      const { far, near } = o.geometry.userData, farAt = (near ?? o.geometry).userData.farAt ?? 130;
      if (view.size > farAt) { if (far) o.geometry = far(); } else if (near) o.geometry = near;
      o.layers.mask = u.radius > view.size * 0.0012 ? 1 : 0;
      o.castShadow = u.casts && u.radius > view.size * 0.011;
    });
  }

  // ---------- Imagem intermediária e passe final
  const target = new T.WebGLRenderTarget(1, 1, { depthBuffer: true, stencilBuffer: false });
  const fxaa = new T.ShaderMaterial({ uniforms: { uMap: { value: target.texture }, uPx: { value: new T.Vector2() } }, vertexShader: 'varying vec2 vUv; void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: FXAA, depthTest: false, depthWrite: false });
  const full = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const post = new T.Scene(), quad = new T.Mesh(full, fxaa), flat = new T.Camera();
  quad.frustumCulled = false;
  let lens = null;
  post.add(quad);

  const stage = { scene, world, live, renderer, ms: 0, ratio: 1, width: 0, height: 0, frames: 0, shadowRedraws: 0, shadowAdds: 0, render,
    /** Avisa que algo parado mudou. Com o objeto, soma só a sombra dele; sem nada, refaz a sombra toda. */
    touch: object => { if (object) added.push(object); else dirty = true; } };
  /** ratio = 1 é a resolução da tela, com teto de Full HD em pixels. */
  /** Troca o passe final por outro, que também recebe a profundidade (uDepth) e o olhar da câmera (uLens). fragment = GLSL com main(). */
  stage.setLens = fragment => {
    target.depthTexture = new T.DepthTexture(1, 1, T.UnsignedIntType);
    lens = { ...fxaa.uniforms, uDepth: { value: target.depthTexture }, uLens: { value: new T.Vector4() } };
    quad.material = new T.ShaderMaterial({ uniforms: lens, vertexShader: fxaa.vertexShader, fragmentShader: FXAA.replace('void main()', 'void edges()').replaceAll('gl_FragColor', 'soft') .replace('float luma', 'vec4 soft; float luma') + fragment, depthTest: false, depthWrite: false, toneMapped: false });
    resize();
  };
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(devicePixelRatio, Math.sqrt(MAX_PIXELS / (w * h)));
    if (renderer.getPixelRatio() !== dpr || canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) { renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); }
    stage.width = Math.max(1, Math.round(w * dpr * stage.ratio)); stage.height = Math.max(1, Math.round(h * dpr * stage.ratio));
    target.setSize(stage.width, stage.height);
    fxaa.uniforms.uPx.value.set(1 / stage.width, 1 / stage.height);
  }
  addEventListener('resize', resize);
  resize();

  // ---------- Resolução adaptativa: 60 quadros por segundo é a prioridade
  // Cada mudança é um teste. Se reduzir não acelerou, o limite vem de fora: desfaz e espera antes de tentar de novo.
  // Com folga, tenta voltar a subir. A espera dobra a cada erro, para a imagem não ficar oscilando.
  let frames = 0, sum = 0, test = null, calm = 0, wait = 8, kept = 1;
  const setRatio = r => { stage.ratio = Math.min(1, Math.max(MIN_SCALE, r)); resize(); };
  function adapt() {
    const slow = stage.ms > 17.8;
    calm++;
    if (test) {
      const { from, ms, up } = test;
      test = null;
      if (up ? slow : stage.ms > ms * 0.95) { setRatio(from); calm = 0; wait = Math.min(120, wait * 2); }
      return;
    }
    if (slow && stage.ratio > MIN_SCALE && (calm >= wait || wait === 8)) { test = { from: stage.ratio, ms: stage.ms }; setRatio(stage.ratio * 0.85); }
    else if (!slow && stage.ratio < 1 && calm >= wait) { test = { from: stage.ratio, ms: stage.ms, up: true }; calm = 0; setRatio(stage.ratio / 0.85); }
  }
  /** Na medição destravada, a resolução fica cheia e fixa, para o número ser comparável. */
  stage.measure = on => {
    if (on) kept = stage.ratio;
    test = null; frames = sum = 0;
    setRatio(on ? 1 : kept);
  };

  function render(view, raw, adaptive = true) {
    updateLight();
    updateShadow(view);
    cullTiny(view);
    renderer.setRenderTarget(target);
    renderer.render(scene, view.cam);
    // x = alcance da profundidade (0 na vista da cabine), y = distância em foco, z = altura da vista, w = tempo para o grão
    if (lens) lens.uLens.value.set(view.first ? 0 : view.cam.far - view.cam.near, 1000 - view.cam.near, view.size, stage.frames % 64);
    renderer.setRenderTarget(null);
    renderer.render(post, flat);
    stage.frames++;
    if (!adaptive) return;
    if (raw < 0.25) { frames++; sum += raw; }
    if (frames < 60) return;
    stage.ms = sum / frames * 1000;
    frames = sum = 0;
    adapt();
  }
  return stage;
}
