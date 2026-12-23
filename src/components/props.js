// Miudezas do cenário: plantas da margem, pedras, lavoura e objetos de vila.
import * as T from '../../vendor/three.min.js';
import { rng } from '../engine/geo.js';
import { SKIN } from '../engine/skins.js';

const P2 = Math.PI / 2;
function flat(tris) { // triângulos vistos dos dois lados, com luz de cima
  const pos = [];
  for (const [a, b, c] of tris) pos.push(...a, ...b, ...c, ...a, ...c, ...b);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 0.9 : 0.25), 3));
  return g;
}
/** Feixe de n folhas finas abertas em leque. */
const sheaf = (n, h, spread, w, seed) => { const r = rng(seed); return flat(Array.from({ length: n }, (_, i) => {
  const a = i / n * 6.283 + r(), x = Math.cos(a), z = Math.sin(a), k = spread * (0.5 + r() * 0.7), t = h * (0.7 + r() * 0.45);
  return [[x * 0.06 - z * w, 0, z * 0.06 + x * w], [x * 0.06 + z * w, 0, z * 0.06 - x * w], [x * k, t, z * k]];
})); };
const WHEAT = sheaf(9, 0.85, 0.3, 0.035, 5), REED = sheaf(8, 1.5, 0.35, 0.035, 9), LEAVES = sheaf(7, 0.32, 0.34, 0.09, 3);
/** Pedras: três formas irregulares, reaproveitadas. */
const ROCKS = [1, 2, 3].map(seed => {
  const g = new T.IcosahedronGeometry(1, 2), p = g.attributes.position, v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const d = 0.86 + 0.2 * Math.sin(v.x * 2.7 + seed * 2) * Math.sin(v.y * 3.1 + seed) + 0.13 * Math.sin(v.z * 5.3 + seed * 3) * Math.sin(v.x * 4.7);
    // Corta em facetas, como pedra quebrada.
    p.setXYZ(i, Math.max(-0.74, Math.min(0.78, v.x * d)), Math.min(0.62, v.y * d * 0.85), Math.max(-0.8, Math.min(0.7, v.z * d)));
  }
  g.computeVertexNormals();
  return g;
});
const sized = new Map();
/** Pedra de raio s (arredondado, para reaproveitar a forma). */
export function rock(bag, r, s, hex = r() > 0.5 ? 0xa0937f : 0x8b7f6f) {
  const k = Math.max(1, Math.round(s * 5)), i = r() * 3 | 0, key = i * 100 + k;
  if (!sized.has(key)) sized.set(key, ROCKS[i].clone().scale(k / 5, k / 5, k / 5));
  bag.skin(SKIN.rocha).add(sized.get(key), hex, 0, 0, 0, (r() - 0.5) * 0.5, r() * 6.28, (r() - 0.5) * 0.5).skin();
}
/** Junco com espigas marrons, para a beira do rio. */
export function reeds(bag, r) {
  bag.add(REED, 0x7f9a45, 0, 0, 0, 0, r() * 6);
  for (let i = 0; i < 3; i++) { const x = (r() - 0.5) * 0.4, z = (r() - 0.5) * 0.4, h = 1.2 + r() * 0.4; bag.box(0.03, h, 0.03, 0x8aa04c, x, h / 2, z).cyl(0.055, 0.055, 0.32, 6, 0x6b4226, x, h, z); }
}
/** Folhas boiando, às vezes com flor. */
export function lilies(bag, r) {
  for (let i = 0; i < 5; i++) { const x = (r() - 0.5) * 1.8, z = (r() - 0.5) * 1.8, s = 0.2 + (r() * 3 | 0) * 0.07; bag.cyl(s, s, 0.03, 9, i % 2 ? 0x5f8f3e : 0x6fa048, x, 0.34, z); if (r() < 0.35) bag.ball(0.11, 0xf3bcd0, x, 0.42, z, 0); }
}
/** Uma muda de lavoura: 0 trigo, 1 hortaliça, 2 girassol. */
export function crop(bag, r, kind) {
  if (kind === 0) bag.add(WHEAT, r() < 0.5 ? 0xdcb550 : 0xcda340, 0, 0, 0, 0, r() * 6);
  else if (kind === 1) bag.add(LEAVES, r() < 0.5 ? 0x6fa23f : 0x82b04a, 0, 0, 0, 0, r() * 6).ball(0.17, 0xa4c763, 0, 0.13, 0, 0);
  else { const a = 0.6 + (r() - 0.5) * 0.4; bag.box(0.05, 1.1, 0.05, 0x5f8a3a, 0, 0.55, 0).add(LEAVES, 0x5f8a3a, 0, 0.15, 0, 0, r() * 6).cyl(0.27, 0.27, 0.05, 9, 0xf2b81c, 0, 1.15, 0.05, a).cyl(0.13, 0.13, 0.07, 8, 0x5a3820, 0, 1.17, 0.07, a); }
}
export function haystack(bag, r) {
  bag.skin(SKIN.rocha);
  if (r() < 0.5) bag.cyl(0.62, 0.62, 1.1, 14, 0xd8b256, 0, 0.6, 0, 0, 0, P2).cyl(0.64, 0.64, 0.08, 14, 0xb98f3c, 0.25, 0.6, 0, 0, 0, P2).cyl(0.64, 0.64, 0.08, 14, 0xb98f3c, -0.25, 0.6, 0, 0, 0, P2);
  else bag.cyl(0.75, 0.95, 1, 12, 0xd8b256, 0, 0.5, 0).cyl(0.08, 0.85, 0.9, 12, 0xcfa548, 0, 1.4, 0).skin().box(0.07, 2.4, 0.07, 0x7a573b, 0, 1.1, 0);
  bag.skin();
}
export function well(bag) {
  bag.skin(SKIN.torre).cyl(0.72, 0.78, 0.9, 14, 0xb0a48e, 0, 0.4, 0).skin().cyl(0.82, 0.82, 0.12, 14, 0xc9bda6, 0, 0.88, 0).cyl(0.56, 0.56, 0.06, 14, 0x1f3a40, 0, 0.93, 0);
  for (const s of [-1, 1]) bag.box(0.12, 1.9, 0.12, 0x7a573b, s * 0.7, 1.5, 0);
  bag.roof(1.5, 0.7, 1.9, 0x9a3f2d, 0, 2.35, 0, P2).cyl(0.08, 0.08, 1.4, 8, 0x7a573b, 0, 1.9, 0, 0, 0, P2).cyl(0.02, 0.02, 0.6, 4, 0x2b2b2e, 0, 1.6, 0).cyl(0.16, 0.13, 0.26, 9, 0x8d6b4a, 0, 1.25, 0);
}
export function lamp(bag) {
  bag.cyl(0.11, 0.16, 0.4, 8, 0x26302e, 0, 0.2, 0).cyl(0.045, 0.07, 2.5, 6, 0x26302e, 0, 1.5, 0).box(0.5, 0.05, 0.05, 0x26302e, 0, 2.45, 0);
  bag.skin(SKIN.lampada).cyl(0.19, 0.12, 0.4, 6, 0xffe7a0, 0, 2.95, 0).skin().cyl(0.03, 0.25, 0.2, 6, 0x26302e, 0, 3.25, 0);
}
export function cart(bag) {
  bag.skin(SKIN.tabua).box(1.3, 0.12, 2, 0x8d6b4a, 0, 0.75, 0).box(0.08, 0.5, 2, 0x7a573b, 0.65, 1, 0).box(0.08, 0.5, 2, 0x7a573b, -0.65, 1, 0).box(1.3, 0.5, 0.08, 0x7a573b, 0, 1, -1).skin();
  for (const s of [-1, 1]) { bag.cyl(0.55, 0.55, 0.1, 14, 0x5b4634, s * 0.8, 0.55, 0, 0, 0, P2).cyl(0.42, 0.42, 0.12, 14, 0xb08a5c, s * 0.8, 0.55, 0, 0, 0, P2).cyl(0.1, 0.1, 0.2, 8, 0x3a3a3e, s * 0.82, 0.55, 0, 0, 0, P2).box(0.07, 0.07, 1.7, 0x7a573b, s * 0.45, 0.6, 1.7, 0.12); }
  for (const [x, z] of [[-0.3, -0.5], [0.3, -0.45], [0, 0.2], [-0.3, 0.6], [0.32, 0.55]]) bag.ball(0.34, 0xd8b256, x, 1.05, z, 1);
}
