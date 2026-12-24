// Palco: renderizador, sol, sombra e resolução adaptativa.
//
// A cena tem dois grupos. "world" é o que nunca se mexe; "live" é o que anda.
// REGRA DE OURO: o palco não atualiza ninguém. Quem muda chama updateMatrixWorld(true) no próprio objeto,
// e só quando muda. Peça parada custa zero conta.
// A sombra fica em engine/shadow.js: a do world é guardada, e só a do live é desenhada a cada quadro.
import * as T from '../../vendor/three.min.js';
import { daylight, lightUniforms } from './daylight.js';
import { createShadow } from './shadow.js';
import { createSteady } from './steady.js';

// As cores já saem prontas para a tela (ACES + sRGB) de cada material. Assim a imagem intermediária cabe em
// 8 bits por canal, e a suavização de bordas é um passe só, no fim.
T.ShaderChunk.tonemapping_fragment = `
  vec3 tone = gl_FragColor.rgb * 1.8667;
  tone = mat3(.59719, .076, .0284, .35458, .90834, .13383, .04823, .01566, .83777) * tone;
  tone = (tone * (tone + .0245786) - .000090537) / (tone * (.983729 * tone + .4329510) + .238081);
  tone = clamp(mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * tone, 0., 1.);
  gl_FragColor.rgb = mix(1.055 * pow(tone, vec3(.41666)) - .055, tone * 12.92, vec3(lessThanEqual(tone, vec3(.0031308))));`;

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

  const shadow = createShadow(renderer, scene, world, live, reach), { sun } = shadow;
  function updateLight() {
    sun.color.copy(daylight.light); sun.intensity = daylight.power;
    ambient.color.copy(daylight.sky); ambient.groundColor.copy(daylight.ground); ambient.intensity = daylight.ambient;
    scene.background.copy(back).multiplyScalar(daylight.back);
  }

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
  let lens = null, paper = null, steady = null, shaded = null; // revelação em três passos: lente, acúmulo e papel
  post.add(quad);

  const stage = { scene, world, live, renderer, ms: 0, ratio: 1, width: 0, height: 0, frames: 0, shadow: shadow.stats, render, touch: shadow.touch };
  /** ratio = 1 é a resolução da tela, com teto de Full HD em pixels. */
  /**
   * Troca o passe final por três: lens (foco e sombra de contato; recebe a profundidade em uDepth e o olhar da câmera em uLens),
   * o acúmulo de quadros (engine/steady.js) e finish (as cores do papel). lens e finish são GLSL com main().
   */
  stage.setLens = (fragment, finish) => {
    const make = (uniforms, fragmentShader) => new T.ShaderMaterial({ uniforms, vertexShader: fxaa.vertexShader, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false });
    target.depthTexture = new T.DepthTexture(1, 1, T.UnsignedIntType);
    shaded = new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
    steady = createSteady(renderer, flat, full);
    const uniforms = { ...fxaa.uniforms, uDepth: { value: target.depthTexture }, uLens: { value: new T.Vector4() } };
    lens = { uniforms, material: make(uniforms, FXAA.replace('void main()', 'void edges()').replaceAll('gl_FragColor', 'soft').replace('float luma', 'vec4 soft; float luma') + fragment) };
    paper = make({ uMap: { value: null }, uPx: fxaa.uniforms.uPx }, 'uniform sampler2D uMap; uniform vec2 uPx; varying vec2 vUv;' + finish);
    resize();
  };
  /** Quem anda pelo mapa, para o acúmulo de quadros saber de onde veio: [{ object, wide, long }]. */
  stage.setMovers = list => steady?.setMovers(list);
  function develop(view) {
    if (!lens) { renderer.setRenderTarget(null); renderer.render(post, flat); return; }
    // x = alcance da profundidade (0 na vista da cabine), y = distância em foco, z = altura da vista, w = giro das amostras neste quadro
    lens.uniforms.uLens.value.set(view.first ? 0 : view.cam.far - view.cam.near, 1000 - view.cam.near, view.size, steady.phase);
    quad.material = lens.material;
    renderer.setRenderTarget(shaded); renderer.render(post, flat);
    if (view.first) steady.reset();
    paper.uniforms.uMap.value = view.first ? shaded.texture : steady.resolve(shaded.texture, target.depthTexture, view);
    quad.material = paper;
    renderer.setRenderTarget(null); renderer.render(post, flat);
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(devicePixelRatio, Math.sqrt(MAX_PIXELS / (w * h)));
    if (renderer.getPixelRatio() !== dpr || canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) { renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); }
    stage.width = Math.max(1, Math.round(w * dpr * stage.ratio)); stage.height = Math.max(1, Math.round(h * dpr * stage.ratio));
    target.setSize(stage.width, stage.height);
    fxaa.uniforms.uPx.value.set(1 / stage.width, 1 / stage.height);
    shaded?.setSize(stage.width, stage.height); steady?.setSize(stage.width, stage.height);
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
    shadow.update(view);
    cullTiny(view);
    const shaking = steady && !view.first; // na cabine quase tudo anda em relação à câmera: ali fica o FXAA
    renderer.setRenderTarget(target);
    if (shaking) steady.shake(view.cam);
    lightUniforms.uCastSpin.value = shaking ? steady.phase : -1;
    renderer.render(scene, view.cam);
    if (shaking) steady.still(view.cam);
    develop(view);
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
