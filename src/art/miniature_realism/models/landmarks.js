// Igreja, caixa d'água e miudezas da vila. Mesmas medidas e mesmos sorteios das originais.
import * as T from '../../../../vendor/three.min.js';
import { Bag, ring } from '../../../engine/geo.js';
import * as original from '../../../components/props.js';
import { MAT, P2, TAU, rng } from './kit.js';
import { gable, vary, CREAM, STONE, OAK, IRON, BRASS } from './architecture.js';

const SLATE = 0x474f57, BLOCK = 0xb3a78e, PALE = 0xc4b99f;
/** Janela gótica: moldura de pedra em ponta, vitral em losangos coloridos. */
function lancet(b, own, x, y, z, w, h) {
  const R = w / 2, top = y + h / 2;
  b.skin(MAT.vitrine).box(w, h, 0.03, 0x35708c, x, y, z).skin(MAT.gesso);
  for (const s of [-1, 1]) { b.box(0.13, h, 0.16, PALE, x + s * (R + 0.04), y, z + 0.03); for (let i = 0; i < 4; i++) { const a = i / 4 * 1.05, c = (i + 1) / 4 * 1.05, p = t => [x + s * (Math.cos(t) * w * 1.08 - R - 0.02), top + Math.sin(t) * w * 1.02]; const [ax, ay] = p(a), [cx, cy] = p(c); b.box(0.14, Math.hypot(cx - ax, cy - ay) + 0.05, 0.16, vary(own, PALE), (ax + cx) / 2, (ay + cy) / 2, z + 0.03, 0, 0, Math.atan2(ax - cx, cy - ay)); } }
  b.skin(MAT.vitrine).cyl(0.02, R * 1.08, w * 0.86, 3, 0x35708c, x, top + w * 0.4, z - 0.02, 0, Math.PI, 0);
  const GLASS = [0x8c2c26, 0x2b5a7d, 0xb98228, 0x3c6b45];
  b.skin(MAT.cristal); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) b.box(w * 0.33, h * 0.13, 0.012, GLASS[(i + (s > 0)) % 4], x + s * w * 0.23, y - h * 0.38 + i * h * 0.19, z + 0.022);
  b.skin(MAT.ferro).box(0.03, h + w * 0.6, 0.03, IRON, x, y + w * 0.3, z + 0.03); for (let i = 0; i < 5; i++) b.box(w, 0.018, 0.02, IRON, x, y - h * 0.28 + i * h * 0.19, z + 0.032);
  b.skin(MAT.gesso).box(w + 0.42, 0.1, 0.26, PALE, x, y - h / 2 - 0.05, z + 0.08, 0.1);
}
export function church(b) {
  const own = rng(12);
  b.skin(MAT.pedra).box(4.4, 4, 8, 0xb9ae96, 0, 1.8, 0).box(4.8, 0.7, 8.4, 0x8d8370, 0, 0.1, 0).skin(MAT.gesso).box(4.62, 0.09, 8.22, PALE, 0, 0.5, 0);
  gable(b, 4.4, 8, 3.78, 2.5, 0xb9ae96, SLATE, { skin: MAT.pedra, over: 0.34, own });
  for (const s of [-1, 1]) for (const z of [-3.7, -1.6, 0.4, 2.4]) { // contrafortes em três lances
    b.skin(MAT.pedra).box(0.75, 1.6, 0.55, 0xa89d85, s * 2.5, 0.7, z).box(0.5, 1.3, 0.5, 0xa89d85, s * 2.38, 2.1, z).box(0.3, 0.7, 0.45, 0xa89d85, s * 2.3, 3.05, z).skin(MAT.gesso).box(0.42, 0.09, 0.6, PALE, s * 2.7, 1.55, z, 0, 0, -s * 0.7).box(0.36, 0.09, 0.55, PALE, s * 2.52, 2.8, z, 0, 0, -s * 0.7).box(0.36, 0.09, 0.5, PALE, s * 2.38, 3.45, z, 0, 0, -s * 0.7);
  }
  for (const s of [-1, 1]) b.inside(s * 2.2, 0, 0, s * P2, 1, b => { for (const z of [-2.65, -0.6, 1.4]) lancet(b, own, -s * z, 2.15, 0.01, 0.62, 1.7); });
  // Torre
  b.skin(MAT.pedra).box(2.9, 7.6, 2.9, 0xaea38b, 0, 3.8, 5).skin(MAT.gesso); for (const y of [0.4, 3.6, 5.4, 7.5]) b.box(3.12, 0.13, 3.12, PALE, 0, y, 5);
  for (const u of [-1, 1]) for (const v of [-1, 1]) { b.skin(MAT.pedra).box(0.42, 7.9, 0.42, 0xb9ae96, u * 1.4, 3.95, 5 + v * 1.4).skin(MAT.gesso).box(0.52, 0.1, 0.52, PALE, u * 1.4, 7.92, 5 + v * 1.4).cyl(0.02, 0.27, 0.9, 4, PALE, u * 1.4, 8.4, 5 + v * 1.4, 0, Math.PI / 4).egg(0.07, 0.07, 0.07, PALE, u * 1.4, 8.88, 5 + v * 1.4, 0, 0, 0, 0); }
  for (const [turn, open] of [[0, 1], [P2, 1], [-P2, 1], [Math.PI, 0]]) b.inside(0, 0, 5, turn, 1, b => {
    b.skin(MAT.carvao).box(0.72, 1.25, 0.03, 0x16130f, 0, 6.35, 1.44).skin(MAT.madeira); for (let i = 0; i < 9; i++) b.box(0.74, 0.035, 0.15, 0x5c4630, 0, 5.82 + i * 0.13, 1.47, 0.6); b.skin(MAT.gesso); for (const s of [-1, 1]) b.box(0.13, 1.35, 0.14, PALE, s * 0.42, 6.35, 1.47).box(0.13, 0.62, 0.14, PALE, s * 0.22, 7.16, 1.47, 0, 0, s * 0.75);
    if (open) { b.skin(MAT.figura).cyl(0.46, 0.46, 0.05, 32, 0xe9e0cb, 0, 4.55, 1.46, P2).skin(MAT.gesso).add(ring(0.5, 0.07, TAU, 32), PALE, 0, 4.55, 1.47).skin(MAT.ferro); for (let i = 0; i < 12; i++) b.box(0.03, 0.09, 0.012, IRON, Math.sin(i * TAU / 12) * 0.38, 4.55 + Math.cos(i * TAU / 12) * 0.38, 1.49, 0, 0, -i * TAU / 12); b.box(0.035, 0.25, 0.012, IRON, -0.09, 4.62, 1.5, 0, 0, 0.9).box(0.025, 0.34, 0.012, IRON, 0.13, 4.62, 1.5, 0, 0, -1.05); }
  });
  for (let i = 0; i < 14; i++) { const k = 1 - i / 14; b.skin(MAT.telha).cyl(2.05 * k * 0.9 + 0.04, 2.2 * k + 0.05, 0.36, 4, vary(own, SLATE, 0.16), 0, 7.75 + i * 0.315, 5, 0, Math.PI / 4); }
  b.skin(MAT.latao).turn([[0.13, 0], [0.05, 0.1], [0.12, 0.2], [0.03, 0.32], [0.025, 1.1], [0.001, 1.1]], 14, BRASS, 0, 12.1, 5).box(0.5, 0.05, 0.05, BRASS, 0, 12.95, 5);
  // Portal
  b.inside(0, 0, 6.45, 0, 1, b => {
    for (const s of [-1, 1]) { b.skin(MAT.madeira).box(0.55, 1.9, 0.07, 0x4c2f20, s * 0.285, 1.2, 0.03); for (let i = 0; i < 4; i++) b.box(0.12, 1.86, 0.03, vary(own, 0x5c3a27, 0.3), s * (0.075 + i * 0.137), 1.2, 0.07); b.skin(MAT.ferro); for (const y of [0.7, 1.75]) b.box(0.46, 0.05, 0.02, IRON, s * 0.3, y, 0.095).egg(0.04, 0.04, 0.02, IRON, s * 0.1, y, 0.1, 0, 0, 0, 0); }
    for (const [k, o] of [[0.7, 0.06], [0.86, 0.14]]) { b.skin(MAT.gesso); for (const s of [-1, 1]) b.box(0.15, 1.95, 0.16, PALE, s * k, 1.2, o); for (let i = 0; i < 9; i++) { const a = -P2 + (i + 0.5) * Math.PI / 9; b.box(0.3, 0.16, 0.16, vary(own, PALE), Math.sin(a) * k, 2.17 + Math.cos(a) * k * 0.9, o, 0, 0, -a); } }
    b.skin(MAT.carvao).cyl(0.62, 0.62, 0.04, 24, 0x3a2a1f, 0, 2.17, 0.02, P2).skin(MAT.gesso); for (let i = 0; i < 3; i++) b.box(2.0 + i * 0.35, 0.13, 0.5 + i * 0.32, vary(own, STONE), 0, 0.2 - i * 0.13, 0.3 + i * 0.16);
  });
  b.skin();
}
export function waterTower(b) {
  const own = rng(8), POST = 0x4a3728;
  for (const i of [-0.7, 0.7]) for (const j of [-0.7, 0.7]) { b.skin(MAT.madeira).box(0.18, 4.3, 0.18, POST, i, 2.05, j).skin(MAT.gesso).box(0.38, 0.24, 0.38, STONE, i, 0.05, j).skin(MAT.ferro).box(0.23, 0.12, 0.23, IRON, i, 0.24, j); for (const y of [1.98, 3.9]) for (const s of [-1, 1]) b.bolt(0x6d6f74, i + s * 0.1, y, j, 0.028); }
  for (const s of [-0.7, 0.7]) { for (const [y, t] of [[1.1, 0.72], [1.1, -0.72], [2.95, 0.72], [2.95, -0.72]]) b.skin(MAT.ferro).box(0.028, 0.04, 2.05, IRON, s, y, 0, t).box(2.05, 0.04, 0.028, IRON, 0, y, s, 0, 0, t); for (const y of [2, 3.9]) b.skin(MAT.madeira).box(0.11, 0.15, 1.5, POST, s, y, 0).box(1.5, 0.15, 0.11, POST, 0, y, s); }
  for (let i = 0; i < 9; i++) b.skin(MAT.madeira).box(0.235, 0.09, 2.15, vary(own, 0x6b4d35, 0.3), -0.96 + i * 0.24, 4.2, 0);
  b.box(0.01, 0.01, 0.01, POST, 0, 4.3, 0).cyl(0.98, 1.0, 1.55, 30, 0x5c3f28, 0, 5.05, 0); for (let i = 0; i < 30; i++) { const a = i * TAU / 30; b.box(0.212, 1.6, 0.05, vary(own, 0x855c3a, 0.35), Math.sin(a) * 1.02, 5.05, Math.cos(a) * 1.02, 0, a); }
  for (const y of [4.4, 4.75, 5.12, 5.5, 5.76]) b.skin(MAT.ferro).turn([[1.045, -0.025], [1.062, -0.022], [1.062, 0.022], [1.045, 0.025]], 40, 0x3b3a3a, 0, y, 0).box(0.08, 0.07, 0.06, IRON, 0.75, y, 0.76, 0, 0.78);
  for (let i = 0; i < 6; i++) { const k = 1 - i / 6; b.skin(MAT.telha).cyl(1.22 * (k - 0.13) + 0.04, 1.3 * k + 0.03, 0.16, 26, vary(own, SLATE, 0.14), 0, 5.93 + i * 0.12, 0); }
  b.skin(MAT.latao).turn([[0.1, 0], [0.05, 0.07], [0.08, 0.14], [0.001, 0.3]], 14, BRASS, 0, 6.6, 0);
  b.skin(MAT.ferro).pipe([[-0.95, 4.5, 0], [-1.25, 4.45, 0], [-1.78, 4.27, 0], [-1.84, 4.1, 0]], 0.09, 0x3b3a3a, 12).cyl(0.14, 0.14, 0.05, 14, 0x3b3a3a, -1.05, 4.49, 0, 0, 0, P2).skin(MAT.couro).turn([[0.12, 0], [0.13, 0.1], [0.1, 0.28], [0.115, 0.42], [0.1, 0.52]], 14, 0x7a6a50, -1.84, 3.66, 0).skin(MAT.aco).pipe([[-1.5, 4.42, 0.1], [-1.5, 3.3, 0.1]], 0.009, 0x6d6f74, 5).add(ring(0.05, 0.01, TAU, 12), 0x6d6f74, -1.5, 3.25, 0.1);
  b.skin(MAT.gasta).box(0.03, 1.2, 0.1, CREAM, 0, 5.1, -1.1).skin(MAT.ferro); // régua do nível
  for (const x of [-0.17, 0.17]) b.box(0.035, 5.6, 0.05, IRON, x, 3, 1.18); for (let y = 0.4; y < 5.8; y += 0.26) b.cyl(0.013, 0.013, 0.34, 6, IRON, 0, y, 1.18, 0, 0, P2);
  b.skin();
}

/** Chama a peça original num Bag descartável: gasta os mesmos sorteios e devolve um sorteio próprio da peça nova. */
const spend = (name, r, ...rest) => { let seed = 7; original[name](new Bag(), () => { const v = r(); seed = seed * 31 + (v * 1e6 | 0) | 0; return v; }, ...rest); return rng(seed >>> 0 || 1); };
const ROCKS = [3, 5, 8, 13].map(s => { // pedra quebrada: planos de corte num sólido irregular
  const own = rng(s), g = new T.IcosahedronGeometry(1, 2), p = g.attributes.position, v = new T.Vector3(), cuts = Array.from({ length: 11 }, () => [new T.Vector3(own() - 0.5, own() - 0.5, own() - 0.5).normalize(), 0.62 + own() * 0.26]);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); for (const [n, d] of cuts) { const o = v.dot(n) - d; if (o > 0) v.addScaledVector(n, -o); } p.setXYZ(i, v.x, v.y * 0.86, v.z); }
  g.computeVertexNormals(); return g;
}), sized = new Map();
export function rock(b, r, s, hex) {
  const own = hex === undefined ? spend('rock', r, s) : spend('rock', r, s, hex), k = Math.max(1, Math.round(s * 5)), i = own() * 4 | 0, key = i * 100 + k;
  if (!sized.has(key)) sized.set(key, ROCKS[i].clone().scale(k / 5, k / 5, k / 5));
  b.skin(MAT.rocha).add(sized.get(key), hex ?? vary(own, 0x8b7f6c, 0.3), 0, 0, 0, (own() - 0.5) * 0.6, own() * 6.28, (own() - 0.5) * 0.6).skin();
}
/** Folha dobrada ao meio, em duas faces, como papel cortado a laser. */
function leaves(n, h, spread, w, seed, curl = 0.4) {
  const r = rng(seed), pos = [], nor = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + r() * 0.6, c = Math.cos(a), s = Math.sin(a), k = spread * (0.5 + r() * 0.7), t = h * (0.68 + r() * 0.5), at = (d, q) => [c * k * d ** 1.6 - s * w * q, t * (d - curl * 0.3 * d * d), s * k * d ** 1.6 + c * w * q];
    const rows = [[0, 0.4], [0.5, 1], [1, 0]];
    for (let j = 0; j < 2; j++) { const [d0, q0] = rows[j], [d1, q1] = rows[j + 1], quad = [at(d0, -q0), at(d0, q0), at(d1, q1), at(d0, -q0), at(d1, q1), at(d1, -q1)]; for (const f of [quad, [quad[0], quad[2], quad[1], quad[3], quad[5], quad[4]]]) for (const p of f) { pos.push(...p); nor.push(c * 0.4, 0.8, s * 0.4); } }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); return g;
}
const STALKS = leaves(8, 0.78, 0.22, 0.014, 5, 0.1), REED = leaves(12, 1.4, 0.42, 0.024, 9), LEAF = leaves(9, 0.3, 0.32, 0.07, 3), HEAD = leaves(7, 0.2, 0.15, 0.06, 4);
export function reeds(b, r) {
  const own = spend('reeds', r); b.skin(MAT.figura).add(REED, vary(own, 0x647a37, 0.3), 0, 0, 0, 0, own() * 6);
  for (let i = 0; i < 4; i++) { const x = (own() - 0.5) * 0.4, z = (own() - 0.5) * 0.4, h = 1.15 + own() * 0.45; b.rod([x * 0.6, 0, z * 0.6], [x, h, z], 0.014, 0.01, 0x6f8040, 5, 1).skin(MAT.couro).rod([x, h - 0.13, z], [x * 1.02, h + 0.15, z * 1.02], 0.042, 0.038, 0x53331f, 8, 1).skin(MAT.figura); }
  b.skin();
}
export function crop(b, r, kind) {
  const own = spend('crop', r, kind); b.skin(MAT.figura);
  if (kind === 0) { const c = vary(own, 0xb9923c, 0.2); b.add(STALKS, c, 0, 0, 0, 0, own() * 6); for (let i = 0; i < 4; i++) { const a = own() * TAU, q = 0.08 + own() * 0.14; b.egg(0.026, 0.085, 0.026, vary(own, 0xc79f46, 0.2), Math.cos(a) * q, 0.66 + own() * 0.14, Math.sin(a) * q, (own() - 0.5) * 0.6, 0, (own() - 0.5) * 0.6, 0); } }
  else if (kind === 1) b.add(LEAF, vary(own, 0x52782f, 0.3), 0, 0, 0, 0, own() * 6).add(HEAD, 0x7f9c49, 0, 0.05, 0, 0, own() * 6).egg(0.12, 0.11, 0.12, 0x8aa653, 0, 0.13, 0, 0, 0, 0, 0);
  else { const a = 0.6 + (own() - 0.5) * 0.4; b.rod([0, 0, 0], [0.02, 1.12, 0], 0.024, 0.018, 0x54702f, 6, 1).add(LEAF, 0x4f6f2e, 0, 0.2, 0, 0, own() * 6).add(LEAF, 0x5a7a34, 0, 0.55, 0, 0, own() * 6); b.inside(0, 1.15, 0.05, 0, 1, b => { for (let i = 0; i < 12; i++) { const q = i * TAU / 12; b.egg(0.04, 0.085, 0.012, vary(own, 0xd99e1c, 0.2), Math.sin(q) * 0.19, Math.cos(q) * 0.19 * Math.cos(a), Math.cos(q) * 0.19 * -Math.sin(a), a - P2, 0, -q, 0); } b.skin(MAT.brita).egg(0.13, 0.045, 0.13, 0x3c2616, 0, 0, 0.01, a, 0, 0, 1); }); }
  b.skin();
}
export function haystack(b, r) {
  const round = [], own = spend('haystack', () => { const v = r(); round.push(v); return v; }); b.skin(MAT.folha);
  if (round[0] < 0.5) { b.cyl(0.62, 0.62, 1.1, 24, 0xae8b40, 0, 0.6, 0, 0, 0, P2); for (const s of [-1, 1]) for (let i = 1; i < 5; i++) b.skin(MAT.madeira).add(ring(0.12 * i, 0.03, TAU, 20), [0xc09c4d, 0x9a7a34][i % 2], s * 0.55, 0.6, 0, 0, P2); for (const x of [-0.28, 0.28]) b.skin(MAT.couro).add(ring(0.62, 0.012, TAU, 24), 0x5c4a28, x, 0.6, 0, 0, P2); }
  else b.turn([[0.92, 0], [0.98, 0.25], [0.9, 0.8], [0.62, 1.3], [0.25, 1.75], [0.05, 1.95], [0.001, 1.95]], 20, 0xae8b40, 0, 0, 0).skin(MAT.madeira).cyl(0.035, 0.04, 2.4, 8, OAK, 0, 1.15, 0);
  b.skin(MAT.folha); for (let i = 0; i < 14; i++) { const a = own() * TAU, q = 0.75 + own() * 0.35; b.egg(0.13, 0.04, 0.09, vary(own, 0xb8944a, 0.3), Math.cos(a) * q, 0.05, Math.sin(a) * q, 0, own() * 3, 0, 0); }
  b.skin();
}
export function well(b) {
  const own = rng(21);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) { const a = (i + (j % 2) / 2) * TAU / 12; b.skin(MAT.gesso).box(0.37, 0.215, 0.22, vary(own, 0x9a8f7b, 0.35), Math.sin(a) * 0.67, 0.1 + j * 0.222, Math.cos(a) * 0.67, 0, a + (own() - 0.5) * 0.08); }
  for (let i = 0; i < 10; i++) { const a = i * TAU / 10; b.box(0.5, 0.09, 0.3, vary(own, 0xb4a88f, 0.2), Math.sin(a) * 0.68, 0.96, Math.cos(a) * 0.68, 0, a); }
  b.skin(MAT.cristal).cyl(0.56, 0.56, 0.05, 20, 0x14262a, 0, 0.7, 0);
  for (const s of [-1, 1]) b.skin(MAT.madeira).box(0.13, 1.75, 0.13, OAK, s * 0.7, 1.65, 0).rod([s * 0.7, 2.1, 0], [s * 0.7, 2.45, 0.42], 0.035, 0.035, OAK, 6, 1).rod([s * 0.7, 2.1, 0], [s * 0.7, 2.45, -0.42], 0.035, 0.035, OAK, 6, 1);
  b.inside(0, 0, 0, P2, 1, b => gable(b, 1.1, 1.5, 2.4, 0.62, 0x74563a, 0x7c3427, { skin: MAT.tabua, over: 0.22, own, rows: 4, gutter: false }));
  b.skin(MAT.madeira).cyl(0.075, 0.075, 1.3, 14, 0x6b4d35, 0, 1.95, 0, 0, 0, P2).skin(MAT.couro); for (let i = 0; i < 6; i++) b.add(ring(0.08, 0.014, TAU, 14), 0x8d7a55, -0.1 + i * 0.03, 1.95, 0, 0, P2); b.cyl(0.013, 0.013, 0.62, 6, 0x8d7a55, 0, 1.62, 0.07);
  b.skin(MAT.ferro).pipe([[0.75, 1.95, 0], [0.9, 1.95, 0], [0.9, 1.7, 0], [1.05, 1.7, 0]], 0.02, IRON, 7).skin(MAT.madeira).turn([[0.12, 0], [0.155, 0.24], [0.14, 0.24], [0.11, 0.04], [0.001, 0.04]], 16, 0x7a5638, 0, 1.08, 0.07).skin(MAT.ferro).add(ring(0.14, 0.01, Math.PI, 12), IRON, 0, 1.3, 0.07).skin();
}
export function cart(b) {
  const own = rng(23);
  for (let i = 0; i < 7; i++) b.skin(MAT.madeira).box(0.18, 0.06, 2, vary(own, 0x7a5b3f, 0.3), -0.56 + i * 0.187, 0.78, 0);
  for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) b.box(0.05, 0.15, 2, vary(own, 0x6d4d33, 0.3), s * (0.66 + i * 0.02), 0.9 + i * 0.165, 0, 0, 0, -s * 0.12); for (const z of [-0.8, 0, 0.8]) b.box(0.06, 0.56, 0.07, OAK, s * 0.73, 1.05, z, 0, 0, -s * 0.12); b.rod([s * 0.45, 0.72, 0.6], [s * 0.4, 0.5, 2.7], 0.045, 0.035, OAK, 8, 1); }
  for (let i = 0; i < 3; i++) b.box(1.32, 0.15, 0.05, vary(own, 0x6d4d33, 0.3), 0, 0.9 + i * 0.165, -1);
  b.skin(MAT.ferro).cyl(0.035, 0.035, 1.8, 10, IRON, 0, 0.55, 0, 0, 0, P2);
  for (const s of [-1, 1]) { b.skin(MAT.madeira).add(ring(0.49, 0.045, TAU, 32), 0x6b4d35, s * 0.82, 0.55, 0, 0, P2).skin(MAT.ferro).add(ring(0.535, 0.022, TAU, 32), 0x4a4543, s * 0.82, 0.55, 0, 0, P2).skin(MAT.madeira).turn([[0.07, 0], [0.11, 0.05], [0.11, 0.15], [0.06, 0.2], [0.001, 0.2]], 16, 0x5c4129, s * 0.72, 0.55, 0, { rz: -s * P2 }); for (let i = 0; i < 10; i++) { const a = i * TAU / 10; b.rod([s * 0.82, 0.55 + Math.cos(a) * 0.08, Math.sin(a) * 0.08], [s * 0.82, 0.55 + Math.cos(a) * 0.47, Math.sin(a) * 0.47], 0.03, 0.022, 0x7a5638, 6, 1); } }
  b.skin(MAT.folha); for (let i = 0; i < 26; i++) b.egg(0.24, 0.15, 0.2, vary(own, 0xb08d42, 0.3), (own() - 0.5) * 1.0, 0.98 + own() * 0.3, (own() - 0.5) * 1.6, own(), own() * 3, own(), 0);
  b.skin();
}
