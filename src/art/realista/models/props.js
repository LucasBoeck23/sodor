// Miudezas em medida real: pedras de afloramento, juncos, lavoura em fileiras, medas de feno, poço, carroça.
import * as T from '../../../../vendor/three.min.js';
import { rng, ring } from '../../../engine/geo.js';
import { K } from '../scale.js';
import { MAT, P2, S, IRON, vary, metres, gasLamp, barrel, plate, polygon } from './building.js';

/** Lâminas finas, vistas dos dois lados, com a luz de cima. */
function blades(n, h, spread, w, seed, { droop = 0.25, head = 0 } = {}) {
  const r = rng(seed), pos = [], nor = [], tri = (...p) => { for (const q of [p, [p[0], p[2], p[1]]]) for (const v of q) { pos.push(...v); nor.push(0.25, 0.93, 0.25); } };
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, c = Math.cos(a), s = Math.sin(a), o = r() * spread * 0.5, k = spread * (0.3 + r() * 0.8), t = h * (0.65 + r() * 0.5), at = (d, side) => [c * (o + k * d * d) - s * side * w, t * (d - droop * d * d * d), s * (o + k * d * d) + c * side * w];
    tri(at(0, -1), at(0, 1), at(0.55, 0.8)); tri(at(0, -1), at(0.55, 0.8), at(0.55, -0.8)); tri(at(0.55, -0.8), at(0.55, 0.8), at(1, 0));
    if (head) tri(at(0.8, -head), at(0.8, head), at(1.12, 0));
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); return g;
}
const WHEAT = blades(12, 0.72, 0.26, 0.012, 5, { head: 2.6, droop: 0.12 }), REED = blades(26, 1.5, 0.45, 0.016, 9, { droop: 0.18 }), LEAFY = blades(16, 0.3, 0.3, 0.04, 3, { droop: 0.55 });
/** Pedra em camadas, quebrada em planos: ruído de crista sobre um bloco. */
const shape = fine => [1, 2, 3, 4].map(seed => {
  const g = new T.IcosahedronGeometry(1, fine), p = g.attributes.position, v = new T.Vector3(), r = rng(seed * 97), cuts = Array.from({ length: 11 }, () => { const a = r() * 6.28, y = r() * 1.7 - 0.7, q = Math.sqrt(Math.max(0, 1 - y * y)); return [new T.Vector3(Math.cos(a) * q, y, Math.sin(a) * q), 0.62 + r() * 0.24]; });
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); for (const [n, d] of cuts) { const over = v.dot(n) - d; if (over > 0) v.addScaledVector(n, -over * 0.94); } const e = 1 + 0.045 * Math.sin(v.y * 19 + seed) + 0.03 * Math.sin(v.x * 13 + v.z * 11 + seed); p.setXYZ(i, v.x * e, v.y * 0.72, v.z * e); }
  g.computeVertexNormals(); return g;
});
const ROCKS = shape(3), CHIPS = shape(1), sized = new Map();
export function rock(bag, r, s, hex = r() > 0.5 ? 0x7f7768 : 0x6f685b) {
  const i = r() * 3 | 0, tilt = [(r() - 0.5) * 0.5, r() * 6.28, (r() - 0.5) * 0.5], own = rng(1 + (tilt[1] * 1e5 | 0)), k = Math.max(1, Math.round(s * 5));
  const put = (n, q, x, y, z, a, from = CHIPS) => { const key = n * 100 + q + (from === ROCKS ? 0 : 1000); if (!sized.has(key)) sized.set(key, from[n].clone().scale(q / 5, q / 5, q / 5)); bag.skin(MAT.rocha).add(sized.get(key), vary(own, hex, 0.18), x, y, z, tilt[0], a, tilt[2]); };
  put(i, k, 0, 0, 0, tilt[1], k > 2 ? ROCKS : CHIPS); for (let j = 0; j < 3; j++) { const a = own() * 6.28; put((i + j + 1) % 4, Math.max(1, Math.round(k * (0.25 + own() * 0.3))), Math.cos(a) * s * 0.95, -0.04, Math.sin(a) * s * 0.95, own() * 6); } bag.skin(); // lascas em volta
}
export function reeds(bag, r) {
  bag.skin(MAT.figura).add(REED, 0x6f7442, 0, 0, 0, 0, r() * 6).add(REED, 0x8f8458, 0.12, 0, 0.08, 0, 1);
  for (let i = 0; i < 3; i++) { const x = (r() - 0.5) * 0.4, z = (r() - 0.5) * 0.4, h = 1.2 + r() * 0.4; bag.skin(MAT.figura).box(0.014, h, 0.014, 0x7d7d4c, x, h / 2, z).skin(MAT.couro).rod([x, h - 0.1, z], [x, h + 0.08, z], 0.026, 0.026, 0x4a3323, 7, 1); } bag.skin();
}
export function lilies(bag, r) {
  for (let i = 0; i < 5; i++) { const x = (r() - 0.5) * 1.8, z = (r() - 0.5) * 1.8, s = 0.12 + (r() * 3 | 0) * 0.04; bag.skin(MAT.figura).cyl(s, s, 0.012, 12, i % 2 ? 0x4d5f35 : 0x5a6b3c, x, 0.33, z); if (r() < 0.35) for (let k = 0; k < 6; k++) bag.egg(0.022, 0.03, 0.04, 0xd9d2c4, x + Math.sin(k) * 0.035, 0.36, z + Math.cos(k) * 0.035, 0.5, k, 0, -1); } bag.skin();
}
/** 0 trigo, 1 hortaliça, 2 girassol. Fileiras apertadas, na cor de campo maduro. */
export function crop(bag, r, kind) {
  const q = r(), a = r() * 6; bag.skin(MAT.figura);
  if (kind === 0) bag.add(WHEAT, q < 0.5 ? 0xa88f52 : 0x9b8147, 0, 0, 0, 0, a).add(WHEAT, 0xb39a60, 0.3, 0, 0.1, 0, a + 2);
  else if (kind === 1) bag.add(LEAFY, q < 0.5 ? 0x55663a : 0x617144, 0, 0, 0, 0, a).add(LEAFY, 0x6d7a4c, 0, 0.05, 0, 0, a + 1);
  else { const h = 0.95 + q * 0.3; bag.rod([0, 0, 0], [0.03, h, 0.04], 0.016, 0.012, 0x5f6d3d, 5, 1).add(LEAFY, 0x55663a, 0, h * 0.35, 0, 0, a).add(LEAFY, 0x5d6d3f, 0, h * 0.6, 0, 0, a + 2).cyl(0.15, 0.12, 0.02, 14, 0xb98f2c, 0.03, h, 0.07, 1).cyl(0.075, 0.075, 0.03, 12, 0x3d2a1b, 0.03, h + 0.008, 0.08, 1); }
  bag.skin();
}
/** Meda de feno: fardo comprido ou cônica com cobertura de colmo. */
export function haystack(bag, r) {
  const own = rng(9 + (r() * 1e5 | 0));
  bag.inside(0, 0, 0, 0, K, b => {
    if (own() < 0.5) b.skin(MAT.casca).box(2.5, 1.7, 1.9, 0x95804f, 0, 0.85, 0).add(plate(polygon([[-1.12, 0], [1.12, 0], [0.9, 0.5], [0, 1.05], [-0.9, 0.5]]), 2.7, 0.08).rotateY(P2), 0x7d6b45, 0, 1.68, 0);
    else b.skin(MAT.casca).turn([[1.15, 0], [1.4, 0.5], [1.5, 1.4], [1.62, 1.5], [1.25, 2.1], [0.6, 2.8], [0.1, 3.2], [0.001, 3.22]], 20, 0x95804f, 0, 0, 0);
    for (let i = 0; i < 70; i++) { const a = own() * 6.28, q = 1.2 + own() * 0.8; b.skin(MAT.figura).box(0.4, 0.012, 0.018, vary(own, 0xa38c56, 0.3), Math.cos(a) * q, 0.05 + own() * 0.05, Math.sin(a) * q, 0, own() * 3, (own() - 0.5) * 0.4); }
    b.skin(MAT.madeira); for (const s of S) b.rod([1.55, 0, s * 0.25], [1.15, 2.3, s * 0.2], 0.03, 0.025, 0x5b4a3a, 6, 1); for (let i = 0; i < 7; i++) b.rod([1.5 - i * 0.055, 0.25 + i * 0.3, -0.24], [1.5 - i * 0.055, 0.25 + i * 0.3, 0.24], 0.018, 0.018, 0x5b4a3a, 5, 1);
  }); bag.skin();
}
export const well = metres(b => {
  const own = rng(3); for (let k = 0; k < 4; k++) for (let i = 0; i < 12; i++) { const a = (i + k % 2 / 2) * Math.PI / 6; b.skin(MAT.gesso).box(0.42, 0.2, 0.24, vary(own, 0x8a8171, 0.25), Math.sin(a) * 0.72, 0.1 + k * 0.205, Math.cos(a) * 0.72, 0, a); }
  b.skin(MAT.carvao).cyl(0.62, 0.62, 0.02, 20, 0x0f1614, 0, 0.6, 0); for (const s of S) b.skin(MAT.madeira).box(0.12, 1.9, 0.12, 0x5b4a3a, s * 0.82, 0.95, 0).rod([s * 0.82, 1.45, 0], [s * 0.82, 1.85, 0.5], 0.04, 0.04, 0x5b4a3a, 6, 1).rod([s * 0.82, 1.45, 0], [s * 0.82, 1.85, -0.5], 0.04, 0.04, 0x5b4a3a, 6, 1);
  for (const s of S) b.skin(MAT.telha).box(2.1, 0.06, 0.85, 0x6b3d30, 0, 2.08, s * 0.32, s * 0.72); b.skin(MAT.madeira).cyl(0.09, 0.09, 1.6, 12, 0x6b5138, 0, 1.35, 0, 0, 0, P2).skin(MAT.ferro).pipe([[0.82, 1.35, 0], [1.02, 1.35, 0], [1.02, 1.1, 0.1], [1.2, 1.1, 0.1]], 0.016, IRON, 6).skin(MAT.couro); for (let i = 0; i < 7; i++) b.add(ring(0.1, 0.014, Math.PI * 2, 12), 0x8a7a5c, -0.12 + i * 0.03, 1.35, 0, 0, P2);
  b.rod([0, 1.26, 0.09], [0, 1.0, 0.09], 0.012, 0.012, 0x8a7a5c, 5, 1).skin(MAT.madeira).turn([[0.12, 0], [0.15, 0.26], [0.135, 0.26], [0.11, 0.03]], 14, 0x6b5138, 0, 0.72, 0.09);
});
export const lamp = metres(b => gasLamp(b));
/** Carroça de fazenda: rodas raiadas altas, varais, caixa de tábuas com sacos. */
export const cart = metres(b => {
  const own = rng(6), W = 0x6b5138, paint = 0x4a5a55; b.skin(MAT.madeira); for (let i = 0; i < 9; i++) b.box(0.145, 0.04, 2.4, vary(own, W, 0.2), -0.6 + i * 0.15, 0.95, 0);
  for (const s of S) { for (let i = 0; i < 3; i++) b.box(0.04, 0.15, 2.4, vary(own, paint, 0.15), s * (0.7 + i * 0.05), 1.06 + i * 0.16, 0, 0, 0, -s * 0.3); for (const z of [-1.1, 0, 1.1]) b.box(0.07, 0.55, 0.07, W, s * 0.8, 1.18, z, 0, 0, -s * 0.3); b.rod([s * 0.42, 0.88, 1.1], [s * 0.36, 0.62, 3.2], 0.045, 0.03, W, 7, 1); }
  for (let i = 0; i < 3; i++) b.box(1.4 + i * 0.1, 0.15, 0.04, vary(own, paint, 0.15), 0, 1.06 + i * 0.16, -1.2);
  for (const s of S) { const x = s * 0.98, R = 0.68; b.skin(MAT.ferro).turn([[R, -0.04], [R + 0.015, -0.035], [R + 0.015, 0.035], [R, 0.04]], 36, IRON, x, R, 0, { rz: P2 }).skin(MAT.madeira).turn([[R - 0.09, -0.035], [R, -0.04], [R, 0.04], [R - 0.09, 0.035], [R - 0.09, -0.035]], 36, 0x7a3b2c, x, R, 0, { rz: P2 }).turn([[0.001, -0.14], [0.09, -0.13], [0.12, 0], [0.09, 0.13], [0.001, 0.14]], 16, 0x7a3b2c, x, R, 0, { rz: P2 }); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; b.rod([x, R + Math.cos(a) * 0.09, Math.sin(a) * 0.09], [x, R + Math.cos(a) * (R - 0.08), Math.sin(a) * (R - 0.08)], 0.027, 0.02, 0x7a3b2c, 6, 1); } } b.skin(MAT.ferro).rod([-0.95, 0.68, 0], [0.95, 0.68, 0], 0.03, 0.03, IRON, 7, 1).skin(MAT.madeira).rod([0.34, 0, 2.9], [0.34, 0.65, 2.9], 0.025, 0.025, W, 6, 1);
  for (const [x, z, t] of [[-0.3, -0.7, 0.2], [0.32, -0.6, -0.3], [-0.25, 0.1, 0.5], [0.3, 0.25, 0.1], [0, -0.3, 0.9]]) b.skin(MAT.couro).egg(0.26, 0.19, 0.38, vary(own, 0x9c9072, 0.2), x, 1.16 + (t > 0.8 ? 0.26 : 0), z, 0, t, 0, 2); barrel(b, 0.05, 0.97, 0.85, 0.85);
});
