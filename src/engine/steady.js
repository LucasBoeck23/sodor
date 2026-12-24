// Bordas lisas por acúmulo de quadros.
//
// A cada quadro a câmera treme menos de um pixel, e a imagem nova entra um pouco por vez sobre a anterior. Em poucos
// quadros, cada pixel já juntou várias amostras: linha mais fina que um pixel sai inteira, sem pontinhos nem degraus.
// Custa uma passada na tela. Quatro amostras por quadro (MSAA) dariam o mesmo e custariam uns 10 ms.
//
// O pixel anterior é procurado no lugar certo: a profundidade diz onde o ponto está no mundo, e a câmera anterior, onde
// ele aparecia. Trem anda, então um mapa visto de cima (movers) diz quanto cada veículo andou desde o último quadro.
// Se mesmo assim a cor antiga não combina com a vizinhança atual, ela é puxada para perto: nada deixa rastro.
import * as T from '../../vendor/three.min.js';

const GRID = 256, PHASES = 8;
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
const SHAKE = Array.from({ length: PHASES }, (_, i) => [halton(i + 1, 2) - 0.5, halton(i + 1, 3) - 0.5]);

const RESOLVE = `
  uniform highp sampler2D uDepth; uniform sampler2D uNow, uPast, uMoves; uniform vec2 uPx; uniform mat4 uWorld, uBefore; uniform vec4 uGrid; uniform float uKeep; varying vec2 vUv;
  vec3 past(vec2 uv) { // leitura cúbica: arrastar o mapa não borra a imagem
    vec2 p = uv / uPx, c = floor(p - .5) + .5, f = p - c, w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f);
    vec2 w = w1 + w2, m = (c + w2 / w) * uPx, a = (c - 1.) * uPx, b = (c + 2.) * uPx;
    vec4 s = vec4(texture2D(uPast, m).rgb, 1.) * w.x * w.y + vec4(texture2D(uPast, vec2(m.x, a.y)).rgb, 1.) * w.x * w0.y + vec4(texture2D(uPast, vec2(m.x, b.y)).rgb, 1.) * w.x * w3.y
      + vec4(texture2D(uPast, vec2(a.x, m.y)).rgb, 1.) * w0.x * w.y + vec4(texture2D(uPast, vec2(b.x, m.y)).rgb, 1.) * w3.x * w.y;
    return s.rgb / s.a;
  }
  void main() {
    ivec2 at = ivec2(gl_FragCoord.xy), end = textureSize(uNow, 0) - 1;
    vec3 now = texelFetch(uNow, at, 0).rgb, sum = now, sq = now * now;
    if (uKeep == 0.) { gl_FragColor = vec4(now, 1.); return; }
    vec2 near = vec2(0.); float z = texelFetch(uDepth, at, 0).r;
    for (int i = 0; i < 4; i++) { // cruz para as cores; pontas do quadrado para achar quem está na frente
      ivec2 o = i < 2 ? ivec2(i * 2 - 1, 0) : ivec2(0, i * 2 - 5), e = ivec2(i % 2 * 2 - 1, i / 2 * 2 - 1);
      vec3 c = texelFetch(uNow, clamp(at + o, ivec2(0), end), 0).rgb; sum += c; sq += c * c;
      float d = texelFetch(uDepth, clamp(at + e, ivec2(0), end), 0).r; if (d < z) { z = d; near = vec2(e); }
    }
    vec3 mean = sum / 5., wide = sqrt(max(sq / 5. - mean * mean, 0.)) * 1.3 + .004;
    vec2 here = vUv + near * uPx;
    vec4 w = uWorld * vec4(vec3(here, z) * 2. - 1., 1.);
    vec2 g = (w.xz - uGrid.xy) / uGrid.z + .5;
    if (g.x > 0. && g.y > 0. && g.x < 1. && g.y < 1.) w.xyz -= texture2D(uMoves, g).xyz;
    vec2 uv = vUv + (uBefore * vec4(w.xyz, 1.)).xy * .5 + .5 - here;
    if (uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1.) { gl_FragColor = vec4(now, 1.); return; }
    vec3 old = past(uv) - mean, far = abs(old) / wide;
    old = mean + old / max(1., max(far.r, max(far.g, far.b)));
    gl_FragColor = vec4(mix(now, old, uKeep), 1.);
  }`;

export function createSteady(renderer, flat, triangle) {
  const film = () => new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, depthBuffer: false });
  let now = film(), past = film(), fresh = true, phase = 0; // phase: conta os quadros; o tremor se repete a cada 8, o giro das amostras a cada 64
  const uniforms = { uNow: { value: null }, uDepth: { value: null }, uPast: { value: null }, uMoves: { value: null }, uPx: { value: new T.Vector2() }, uWorld: { value: new T.Matrix4() }, uBefore: { value: new T.Matrix4() }, uGrid: { value: new T.Vector4() }, uKeep: { value: 0 } };
  const pass = new T.Scene(), quad = new T.Mesh(triangle, new T.ShaderMaterial({ uniforms, vertexShader: 'varying vec2 vUv; void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: RESOLVE, depthTest: false, depthWrite: false, toneMapped: false }));
  quad.frustumCulled = false;
  pass.add(quad);

  // ---------- O mapa de quem anda: um retângulo por veículo, pintado com o passo que cada canto deu
  const moves = new T.WebGLRenderTarget(GRID, GRID, { type: T.HalfFloatType, depthBuffer: false }), board = new T.Scene(), top = new T.Camera();
  const paint = new T.ShaderMaterial({ uniforms: { uGrid: uniforms.uGrid }, vertexShader: 'attribute vec3 step; uniform vec4 uGrid; varying vec3 vStep; void main() { vStep = step; gl_Position = vec4((position.xz - uGrid.xy) / uGrid.z * 2., 0., 1.); }', fragmentShader: 'varying vec3 vStep; void main() { gl_FragColor = vec4(vStep, 1.); }', side: T.DoubleSide, depthTest: false, depthWrite: false, toneMapped: false });
  let movers = [], corners = null, steps = null, sheet = null;
  const v = new T.Vector3(), color = new T.Color();
  /** list: [{ object, wide, long }], meia largura e meio comprimento de cada veículo. */
  function setMovers(list) {
    movers = list;
    corners = new T.BufferAttribute(new Float32Array(list.length * 12), 3); steps = new T.BufferAttribute(new Float32Array(list.length * 12), 3);
    corners.usage = steps.usage = T.DynamicDrawUsage;
    const g = new T.BufferGeometry().setAttribute('position', corners).setAttribute('step', steps);
    g.setIndex(list.flatMap((_, i) => [0, 1, 2, 2, 1, 3].map(k => i * 4 + k)));
    if (sheet) board.remove(sheet);
    sheet = new T.Mesh(g, paint); sheet.frustumCulled = false;
    board.add(sheet);
  }
  function paintMoves(view) {
    let any = false;
    for (let i = 0, k = 0; i < movers.length; i++) {
      const { object, wide, long } = movers[i];
      for (let c = 0; c < 4; c++, k += 3) {
        v.set(c & 1 ? wide : -wide, 0, c & 2 ? long : -long).applyMatrix4(object.matrixWorld);
        const p = corners.array, s = steps.array, dx = v.x - p[k], dy = v.y - p[k + 1], dz = v.z - p[k + 2], ok = Math.abs(dx) + Math.abs(dy) + Math.abs(dz) < 6; // mais que isso não é passo, é a primeira vez
        s[k] = ok ? dx : 0; s[k + 1] = ok ? dy : 0; s[k + 2] = ok ? dz : 0;
        p[k] = v.x; p[k + 1] = v.y; p[k + 2] = v.z;
        any ||= ok && dx * dx + dz * dz > 1e-9;
      }
    }
    if (!any) { uniforms.uGrid.value.z = 1e-6; return; } // tudo parado: o mapa não é lido
    corners.needsUpdate = steps.needsUpdate = true;
    uniforms.uGrid.value.set(view.x, view.z, view.size * Math.max(1, view.aspect) * 1.5, 0);
    const alpha = renderer.getClearAlpha();
    renderer.getClearColor(color); renderer.setClearColor(0, 0);
    renderer.setRenderTarget(moves);
    renderer.render(board, top);
    renderer.setClearColor(color, alpha);
  }

  const plain = new T.Matrix4(), held = new T.Matrix4();
  return {
    setMovers,
    setSize(w, h) { now.setSize(w, h); past.setSize(w, h); uniforms.uPx.value.set(1 / w, 1 / h); fresh = true; },
    /** Treme a câmera para este quadro. still() devolve ao lugar. */
    shake(cam) {
      held.copy(cam.projectionMatrix);
      const [x, y] = SHAKE[(phase = (phase + 1) % 64) % PHASES], e = cam.projectionMatrix.elements;
      e[12] += x * 2 * uniforms.uPx.value.x; e[13] += y * 2 * uniforms.uPx.value.y;
    },
    still(cam) { cam.projectionMatrix.copy(held); },
    get phase() { return phase; },
    /** A vista mudou de vez (cabine, tamanho): o que foi acumulado não serve. */
    reset() { fresh = true; },
    /** Junta a imagem nova à acumulada e devolve a textura pronta. */
    resolve(image, depth, view) {
      const { cam } = view, u = uniforms;
      paintMoves(view);
      u.uNow.value = image; u.uDepth.value = depth; u.uPast.value = past.texture; u.uMoves.value = moves.texture;
      plain.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
      u.uWorld.value.copy(plain).invert();
      u.uKeep.value = fresh ? 0 : 0.9;
      renderer.setRenderTarget(now);
      renderer.render(pass, flat);
      u.uBefore.value.copy(plain);
      [now, past] = [past, now];
      fresh = false;
      return past.texture;
    },
  };
}
