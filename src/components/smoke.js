// Fumaça: cartões transparentes virados para a câmera, com as bordas rasgadas por ruído.
// Serve para locomotiva, chaminé de casa ou navio: basta chamar emit().
//
// A CPU só escreve um registro quando nasce uma baforada. Subir, abrir, girar e se desfazer é tudo
// conta da placa de vídeo a partir da idade, então por quadro muda um único número: o relógio.
import * as T from '../../vendor/three.min.js';

export const SMOKE = { tamanho: 1.15, duracao: 4.2, subida: 1.7, vento: 0.9, espalhar: 0.3, densidade: 0.8, fuligem: 0.4 };

/** Ruído de nuvem que se repete sem emenda, feito uma vez só. R e G são dois sorteios diferentes. */
let noise = null;
function noiseTexture() {
  if (noise) return noise;
  const N = 128, data = new Uint8Array(N * N * 4), ease = t => t * t * (3 - 2 * t);
  for (let c = 0; c < 2; c++) {
    const sum = new Float32Array(N * N);
    for (let cells = 4, amp = 0.5; cells <= 64; cells *= 2, amp *= 0.52) {
      const grid = Float32Array.from({ length: cells * cells }, Math.random);
      for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k++) {
        const x = i / N * cells, y = j / N * cells, x0 = x | 0, y0 = y | 0, x1 = (x0 + 1) % cells, y1 = (y0 + 1) % cells, u = ease(x - x0), v = ease(y - y0);
        sum[k] += amp * ((grid[y0 * cells + x0] * (1 - u) + grid[y0 * cells + x1] * u) * (1 - v) + (grid[y1 * cells + x0] * (1 - u) + grid[y1 * cells + x1] * u) * v);
      }
    }
    let lo = Infinity, hi = -Infinity;
    for (const s of sum) { lo = Math.min(lo, s); hi = Math.max(hi, s); }
    for (let k = 0; k < sum.length; k++) data[k * 4 + c] = (sum[k] - lo) / (hi - lo) * 255;
  }
  noise = new T.DataTexture(data, N, N);
  noise.wrapS = noise.wrapT = T.RepeatWrapping;
  noise.magFilter = T.LinearFilter; noise.minFilter = T.LinearMipmapLinearFilter;
  noise.generateMipmaps = noise.needsUpdate = true;
  return noise;
}

const VERTEX = `
  attribute vec4 birth, look; // x y z hora | duração, tamanho, sorteio, força
  uniform float uNow; uniform vec4 uMove; // subida, vento
  varying vec2 vAt; varying vec4 vLife; // idade 0 a 1, sorteio, força, abertura
  void main() {
    float age = uNow - birth.w, u = age / look.x;
    if (u < 0. || u >= 1.) { gl_Position = vec4(2., 2., 2., 1.); return; }
    float s = look.z * 6.283, burst = 1. - exp(-age * 2.6), wander = age * age / (1. + age);
    // Sai com força, perde o embalo e aos poucos o vento carrega.
    vec3 at = birth.xyz + vec3(
      uMove.y * (age - .7 * (1. - exp(-age * 1.4))) + sin(s * 7. + age * 1.3) * .11 * wander,
      uMove.x * (burst * .75 * look.w + age * .5) + sin(s * 3. + age) * .06 * wander,
      -.35 * uMove.y * age + cos(s * 5. + age * 1.1) * .11 * wander);
    float open = .24 + 1.15 * sqrt(u) + .35 * u;
    vAt = position.xy; vLife = vec4(u, look.z, look.w, open);
    vec4 view = viewMatrix * vec4(at, 1.);
    view.xy += position.xy * look.y * open;
    gl_Position = projectionMatrix * view;
  }`;
const SHAPE = `
  uniform sampler2D uNoise; uniform vec4 uInk; // densidade, fuligem
  varying vec2 vAt; varying vec4 vLife;
  vec2 swirl(vec2 p) { float a = vLife.y * 6.283 + vLife.x * (vLife.y - .5) * 2.4, c = cos(a), s = sin(a); return mat2(c, s, -s, c) * p; }
  float cloud(vec2 p) {
    vec2 q = swirl(p), o = vec2(vLife.y * 7.3, vLife.y * 3.1);
    return texture2D(uNoise, q * .17 + o + vec2(0., vLife.x * .1)).r * .68 + texture2D(uNoise, q * .42 - o.yx - vec2(vLife.x * .16, 0.)).g * .32;
  }
  float thick(float r, float n) {
    float wear = vLife.x * vLife.x * .34; // com a idade, o ruído vai comendo a nuvem
    return smoothstep(.2 + wear, .55 + wear, (1. - r) * .95 + (n - .5) * 1.25) * smoothstep(1., .72, r);
  }`;
const FRAGMENT = `${SHAPE}
  uniform vec3 uSun;
  void main() {
    float r = length(vAt);
    if (r > 1.) discard;
    float n = cloud(vAt), u = vLife.x;
    float a = thick(r, n) * uInk.x * (1. - u) * (1. - u * .35) * smoothstep(0., .03, u) * (.55 + .45 * vLife.z);
    if (a < .012) discard;
    // Volume: metade é uma esfera macia, metade é a diferença de ruído na direção do sol.
    vec3 sun = (viewMatrix * vec4(uSun, 0.)).xyz;
    float light = .4 + .42 * dot(vec3(vAt, sqrt(1. - r * r)), sun) + (n - cloud(vAt + sun.xy * .2)) * 1.9;
    vec3 ink = mix(vec3(.9, .87, .82), vec3(.1, .095, .1), uInk.y * vLife.z * (1. - .75 * smoothstep(0., .55, u)));
    gl_FragColor = vec4(ink * mix(vec3(.3, .33, .41), vec3(1.25, 1.18, 1.05), clamp(light, 0., 1.)), a);
    #include <tonemapping_fragment>
  }`;
// Sombra: só o miolo denso, que encolhe e some conforme a fumaça fica rala.
const SHADOW = `${SHAPE}
  void main() {
    float r = length(vAt);
    if (r > 1. || thick(r, cloud(vAt)) * uInk.x * (1. - vLife.x * 1.25) < .3) discard;
    gl_FragColor = vec4(1.);
  }`;

export function createSmoke({ max = 360, params = SMOKE } = {}) {
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const birth = new T.InstancedBufferAttribute(new Float32Array(max * 4).fill(-1e3), 4), look = new T.InstancedBufferAttribute(new Float32Array(max * 4).fill(1), 4);
  for (const a of [birth, look]) a.setUsage(T.DynamicDrawUsage);
  g.setAttribute('birth', birth); g.setAttribute('look', look);
  g.instanceCount = max;
  const uniforms = { uNow: { value: 0 }, uMove: { value: new T.Vector4() }, uInk: { value: new T.Vector4() }, uNoise: { value: noiseTexture() }, uSun: { value: new T.Vector3(-0.55, 0.95, 0.32).normalize() } };
  const object = new T.Mesh(g, new T.ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false }));
  object.customDepthMaterial = new T.ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: SHADOW, side: T.DoubleSide });
  object.material.shadowSide = T.DoubleSide;
  object.frustumCulled = false;
  object.castShadow = true;
  object.renderOrder = 5;
  object.visible = false;
  let head = 0, now = 0, until = 0;
  /** Diz ao palco por onde anda a sombra: add(x, y, z, raio) para cada baforada viva. A folga cobre o balanço. */
  object.userData.shadowAreas = add => {
    const b = birth.array, l = look.array;
    for (let k = 0; k < b.length; k += 4) {
      const age = now - b[k + 3], u = age / l[k];
      if (u < 0 || u > 0.7) continue; // no fim da vida já não projeta sombra
      add(b[k] + params.vento * (age - 0.7 * (1 - Math.exp(-age * 1.4))), b[k + 1] + params.subida * ((1 - Math.exp(-age * 2.6)) * 0.75 * l[k + 3] + age * 0.5), b[k + 2] - 0.35 * params.vento * age,
        l[k + 1] * 1.42 * (0.24 + 1.15 * Math.sqrt(u) + 0.35 * u) + 0.5);
    }
  };
  return {
    object, params,
    /** power: 1 = trabalhando, 0.5 = em repouso. */
    emit(x, y, z, power = 1) {
      const j = params.espalhar, life = params.duracao * (0.45 + 0.55 * power) * (0.8 + Math.random() * 0.4);
      birth.setXYZW(head, x + (Math.random() - 0.5) * j, y + Math.random() * j * 0.5, z + (Math.random() - 0.5) * j, now);
      look.setXYZW(head, life, params.tamanho * (0.4 + 0.6 * power) * (0.75 + Math.random() * 0.5), Math.random(), power);
      for (const a of [birth, look]) { a.addUpdateRange(head * 4, 4); a.needsUpdate = true; } // sobe só este registro
      head = (head + 1) % max;
      until = Math.max(until, now + life);
    },
    update(dt) {
      now += dt;
      object.visible = now < until;
      uniforms.uNow.value = now;
      uniforms.uMove.value.set(params.subida, params.vento, 0, 0);
      uniforms.uInk.value.set(params.densidade, params.fuligem, 0, 0);
    },
  };
}
