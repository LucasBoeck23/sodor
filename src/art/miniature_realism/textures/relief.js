// Texturas de microdetalhe, calculadas na abertura: nada para baixar.
// É uma pilha de camadas que se repetem sem emenda. Em cada uma: xy = normal map, z = variação de roughness, w = variação de cor.
// Por serem texturas de verdade, com mipmaps, o detalhe some sozinho com a distância, sem cintilar.
import * as T from '../../../../vendor/three.min.js';

const N = 256;
/** Número da camada, para o GLSL. */
export const LAYER = { pincel: 0, fundido: 1, usinado: 2, madeira: 3, calcario: 4, espuma: 5, tecido: 6, casca: 7, brita: 8 };

export const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
/** Ruído que se repete: fx, fy = quantas ondas cabem na textura. */
function noise(u, v, fx, fy, s) {
  const x = u * fx, y = v * fy, i = Math.floor(x), j = Math.floor(y);
  let a = x - i, b = y - j;
  a *= a * (3 - 2 * a); b *= b * (3 - 2 * b);
  const p = (q, w) => hash((q % fx + fx) % fx, (w % fy + fy) % fy, s);
  const t = p(i, j), k = p(i, j + 1);
  return (t + (p(i + 1, j) - t) * a) * (1 - b) + (k + (p(i + 1, j + 1) - k) * a) * b;
}
export const fbm = (u, v, fx, fy, oct, s) => { let sum = 0, w = 0.5, t = 0; for (let o = 0; o < oct; o++) { sum += w * noise(u, v, fx << o, fy << o, s + o); t += w; w /= 2; } return sum / t; };
/** Células: [distância à mais próxima, distância à borda, sorteio da célula]. */
export function cells(u, v, f, s) {
  const x = u * f, y = v * f, i = Math.floor(x), j = Math.floor(y);
  let d1 = 9, d2 = 9, id = 0;
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
    const p = (i + a + f) % f, q = (j + b + f) % f, dx = i + a + 0.15 + 0.7 * hash(p, q, s) - x, dy = j + b + 0.15 + 0.7 * hash(p, q, s + 1) - y, d = Math.hypot(dx, dy);
    if (d < d1) { d2 = d1; d1 = d; id = hash(p, q, s + 2); } else if (d < d2) d2 = d;
  }
  return [d1, d2 - d1, id];
}
export const step = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

// Cada camada: [força do relevo, (u, v) → [altura, roughness, cor]], tudo de 0 a 1.
const LAYERS = [
  // Demão de pincel: riscos longos quase invisíveis, casca de laranja e um ou outro grão de poeira preso na tinta.
  [1.1, (u, v) => { const s = fbm(u, v, 3, 40, 2, 11), o = noise(u, v, 48, 48, 14), [d, , id] = cells(u, v, 14, 15), dust = id > 0.86 ? step(0.12, 0.03, d) : 0; return [s * 0.45 + o * 0.25 + dust * 0.5, fbm(u, v, 5, 9, 3, 17), fbm(u, v, 4, 14, 3, 19)]; }],
  // Ferro fundido em areia: grão miúdo e poros.
  [2.6, (u, v) => { const g = fbm(u, v, 32, 32, 3, 21), [d, , id] = cells(u, v, 26, 24); return [g - (id > 0.8 ? step(0.25, 0.05, d) * 0.5 : 0), fbm(u, v, 8, 8, 3, 27), fbm(u, v, 6, 6, 4, 29)]; }],
  // Metal usinado: riscos finos num sentido só.
  [0.9, (u, v) => { const s = fbm(u, v, 2, 90, 2, 31); return [s, s * 0.6 + fbm(u, v, 5, 5, 2, 34) * 0.4, fbm(u, v, 3, 30, 2, 37)]; }],
  // Madeira: anéis deformados e fibras ao longo de u.
  [2, (u, v) => { const w = fbm(u, v, 2, 5, 3, 41), ring = 0.5 + 0.5 * Math.sin((v * 9 + w * 3.4) * Math.PI * 2), fibre = fbm(u, v, 5, 110, 2, 44); return [ring * 0.35 + fibre * 0.65, 0.4 + fibre * 0.6, ring * 0.55 + fibre * 0.45]; }],
  // Gesso e pedra de maquete: poroso, com lascas.
  [2.2, (u, v) => { const g = fbm(u, v, 10, 10, 4, 51), [d, , id] = cells(u, v, 18, 54); return [g - (id > 0.72 ? step(0.3, 0.05, d) * 0.45 : 0), fbm(u, v, 16, 16, 2, 57), fbm(u, v, 5, 5, 4, 59)]; }],
  // Espuma moída: a folhagem das maquetes. Grumos com sombra entre eles.
  [3.6, (u, v) => { const x = u + (fbm(u, v, 9, 9, 2, 66) - 0.5) * 0.09, y = v + (fbm(u, v, 9, 9, 2, 68) - 0.5) * 0.09, [d, , id] = cells(x + 1, y + 1, 30, 61), [d2, , i2] = cells(x + 1, y + 1, 61, 64), g = fbm(u, v, 14, 14, 4, 70); return [(1 - d) * 0.3 + (1 - d2) * 0.3 + g * 0.6, id, step(0.25, 0.75, g) * 0.6 + id * 0.15 + i2 * 0.25]; }],
  // Pano pintado: trama e pinceladas.
  [1.3, (u, v) => { const w = Math.sin(u * 2 * Math.PI * 42) * Math.sin(v * 2 * Math.PI * 42) * 0.5 + 0.5; return [w * 0.4 + fbm(u, v, 12, 12, 2, 71) * 0.6, noise(u, v, 20, 20, 73), fbm(u, v, 4, 7, 3, 75)]; }],
  // Casca de árvore: sulcos ao longo de v.
  [5, (u, v) => { const w = fbm(u, v, 3, 3, 2, 81) * 0.12, r = 1 - Math.abs(fbm(u + w, v, 14, 3, 3, 83) * 2 - 1); return [r, 0.5, r * 0.7 + fbm(u, v, 20, 9, 2, 87) * 0.3]; }],
  // Brita: pedras soltas, cada uma de um tom.
  [5.5, (u, v) => { const [d, e, id] = cells(u, v, 13, 91), [d2, , i2] = cells(u, v, 31, 94), big = step(0.02, 0.3, e); return [big * (0.45 + id * 0.35) + (1 - big) * (1 - d2) * 0.3 - d * 0.15, id, big * (0.4 + id * 0.6) + (1 - big) * (0.1 + i2 * 0.25)]; }],
];

/** Camada extra de um estilo, somada antes de prepare(). Devolve o número dela. */
export const addLayer = (power, fn) => LAYERS.push([power, fn]) - 1;

export function reliefTexture() {
  const data = new Uint8Array(N * N * 4 * LAYERS.length), h = new Float32Array(N * N);
  LAYERS.forEach(([power, fn], layer) => {
    const base = layer * N * N * 4;
    for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k++) {
      const [a, b, c] = fn(i / N, j / N);
      h[k] = a; data[base + k * 4 + 2] = Math.max(0, Math.min(1, b)) * 255; data[base + k * 4 + 3] = Math.max(0, Math.min(1, c)) * 255;
    }
    for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k++) {
      const x = (h[j * N + (i + 1) % N] - h[j * N + (i + N - 1) % N]) * power, y = (h[(j + 1) % N * N + i] - h[(j + N - 1) % N * N + i]) * power, l = Math.hypot(x, y, 1);
      data[base + k * 4] = 127.5 - x / l * 127; data[base + k * 4 + 1] = 127.5 - y / l * 127;
    }
  });
  const t = new T.DataArrayTexture(data, N, N, LAYERS.length);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}
