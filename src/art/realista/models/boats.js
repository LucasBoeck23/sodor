// Barcos em medida real, na escala do mapa. Grande = "puffer", o vaporzinho de carga das ilhas escocesas (18,5 m);
// pequeno = barco de pesca a vela, de proa reta e velas curtidas. O casco é uma superfície só, a partir de cavernas.
import * as T from '../../../../vendor/three.min.js';
import { rng, ring } from '../../../engine/geo.js';
import { scenic } from '../../miniature_realism/materials/surfaces.js';
import { K } from '../scale.js';
import { figure } from './figures.js';
import { Kit, MAT, P2, S, IRON, vary, faded, crate, barrel } from './building.js';

const N = 26, M = 12, clamp = x => Math.max(0, Math.min(1, x));
/** Casco: comprimento L, boca B, borda-livre F, calado D, tosamento na proa e na popa. t = 0 popa, 1 proa; v = 0 borda, 1 quilha. */
function hull({ L, B, F, D, bow, stern, full }) {
  const beam = t => t > 0.62 ? 1 - ((t - 0.62) / 0.38) ** full : t < 0.26 ? 1 - ((0.26 - t) / 0.26) ** 2.6 * 0.45 : 1, sheer = t => F + bow * clamp((t - 0.45) / 0.55) ** 2 + stern * clamp((0.35 - t) / 0.35) ** 2;
  const at = (t, v, s = 1, k = 1) => { const y = sheer(t) - (sheer(t) + D) * v, fine = clamp(v * (0.35 + 1.5 * Math.abs(t - 0.45) ** 1.5)); return [s * B / 2 * beam(t) * k * Math.pow(Math.max(0, 1 - v ** 4.5), 0.6) * (1 - fine * 0.55), y, (t - 0.5) * L * (1 - v * 0.03 * (t > 0.5 ? 1 : 3))]; };
  const strip = (v0, v1, k = 1, inner = false) => S.map(s => { const rows = []; for (let i = 0; i <= N; i++) { const row = []; for (let j = 0; j <= M; j++) row.push(at(i / N, v0 + (v1 - v0) * j / M, s, k)); rows.push(row); } return mesh(rows, (s < 0) !== inner); });
  const deck = v => { const rows = []; for (let i = 0; i <= N; i++) rows.push([-1, 0, 1].map(u => { const [x, y, z] = at(i / N, v); return [x * u * 0.99, y + (u ? 0 : 0.05), z]; })); return mesh(rows, false); };
  const back = (v0, v1) => { const rows = []; for (let j = 0; j <= M; j++) { const [x, y, z] = at(0, v0 + (v1 - v0) * j / M); rows.push([[-x, y, z], [0, y, z - 0.02], [x, y, z]]); } return mesh(rows, false); };
  return { at, sheer, strip, deck, back, L };
}
function mesh(rows, flip) {
  const n = rows[0].length, idx = []; for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + n; flip ? idx.push(a, a + 1, b, b, a + 1, b + 1) : idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(rows.flat(2), 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const line = (b, p, q, r = 0.012, hex = 0x4d4335) => b.rod(p, q, r, r, hex, 4, 1);
const shell = (b, h, colours, wl) => { // wl = linha d'água, em fração da altura
  b.skin(MAT.gasta); for (const [v0, v1, hex] of [[0, wl - 0.03, colours[0]], [wl - 0.03, wl + 0.02, 0xb9b3a2], [wl + 0.02, 1, 0x5a2a22]]) for (const g of [...h.strip(v0, v1), h.back(v0, v1)]) b.add(g, hex); for (const g of h.strip(0, 0.3, 0.965, true)) b.add(g, colours[1]);
  for (const s of S) { const p = i => { const [x, y, z] = h.at(i / N, 0, s); return [x, y + 0.02, z]; }; b.skin(MAT.madeira); for (let i = 0; i < N; i++) b.rod(p(i), p(i + 1), 0.05, 0.05, 0x5b4632, 6, 1); }
};

function puffer(b, own, colour) {
  const h = hull({ L: 18.4, B: 4.9, F: 1.15, D: 1.3, bow: 0.95, stern: 0.45, full: 3.4 }), dv = 0.24, y = h.at(0.45, dv)[1];
  shell(b, h, [colour, 0x4c4a45], 0.5); b.skin(MAT.madeira).add(h.deck(dv), 0x776750);
  const rope = (p, q, r) => { b.skin(MAT.couro); line(b, p, q, r); };
  // Porão com braçola alta e tampas de pranchão
  b.skin(MAT.gasta).box(3.1, 0.62, 6.2, 0x5b3a2c, 0, y + 0.3, 1.5).skin(MAT.madeira); for (let i = 0; i < 20; i++) b.box(3.2, 0.07, 0.29, vary(own, 0x6e5c45, 0.2), 0, y + 0.65, -1.4 + i * 0.306);
  crate(b, -0.7, y + 0.68, 2.6, 0.9, 0.1); crate(b, 0.45, y + 0.68, 2.3, 0.75, 0.4); barrel(b, 0.8, y + 0.68, 0.7, 1); barrel(b, 0.2, y + 0.68, 0.5, 1); barrel(b, 0.55, y + 0.68, 0.05, 1);
  // Superestrutura na popa: gaiuta da máquina, casa do leme e a chaminé alta
  b.skin(MAT.gasta).box(3.0, 1.15, 4.5, 0x6d6759, 0, y + 0.55, -5.2).skin(MAT.madeira).box(3.15, 0.07, 4.65, 0x776750, 0, y + 1.15, -5.2); b.skin(MAT.madeira).box(1.9, 1.75, 1.45, 0x7a5a3c, 0, y + 2.05, -3.9).skin(MAT.gasta).box(2.2, 0.08, 1.8, 0x55524b, 0, y + 2.97, -3.9);
  for (const x of [-0.6, 0, 0.6]) b.skin(MAT.vitrine).box(0.46, 0.62, 0.03, 0x2a3a3c, x, y + 2.4, -3.17); for (const s of S) { for (const z of [-4.25, -3.6]) b.skin(MAT.vitrine).box(0.03, 0.62, 0.44, 0x2a3a3c, s * 0.955, y + 2.4, z); for (const z of [-6.6, -5.6, -4.6]) b.skin(MAT.latao).add(ring(0.15, 0.025, Math.PI * 2, 18), 0x8a6a34, s * 1.51, y + 0.7, z, 0, P2).skin(MAT.vitrine).cyl(0.14, 0.14, 0.02, 16, 0x2a3a3c, s * 1.505, y + 0.7, z, 0, 0, P2); }
  b.skin(MAT.gasta).turn([[0.42, 0], [0.42, 0.1], [0.36, 0.14], [0.35, 1.9], [0.38, 1.92], [0.38, 2.0]], 24, 0x8a4a32, 0, y + 1.15, -5.6).turn([[0.35, 0], [0.352, 0.5], [0.4, 0.52], [0.4, 0.6], [0.32, 0.6], [0.3, 0.2]], 24, 0x222224, 0, y + 3.0, -5.6).skin(MAT.latao).rod([0, y + 1.2, -5.15], [0, y + 3.3, -5.15], 0.03, 0.03, 0x8a6a34, 7, 1); for (const s of S) rope([s * 0.3, y + 3.4, -5.6], [s * 1.4, y + 1.2, -4.9]);
  for (const s of S) { b.skin(MAT.gasta).turn([[0.13, 0], [0.13, 0.85], [0.22, 1.05]], 14, 0x8a4a32, s * 1.15, y + 1.18, -6.5).egg(0.24, 0.24, 0.18, 0x8a4a32, s * 1.15, y + 2.25, -6.45, 0.3, 0, 0, 2); b.skin(MAT.ferro); for (let i = 0; i < 7; i++) { const [x, yy, z] = h.at(0.02 + i * 0.045, 0, s); b.rod([x, yy, z], [x, yy + 0.75, z], 0.014, 0.014, IRON, 5, 1); if (i) { const [a, c, d] = h.at(0.02 + (i - 1) * 0.045, 0, s); b.rod([a, c + 0.74, d], [x, yy + 0.74, z], 0.012, 0.012, IRON, 5, 1); } } }
  // Mastro com pau de carga e guincho
  const f = h.at(0.8, dv)[1]; b.skin(MAT.madeira).rod([0, f, 5.4], [0, f + 7.2, 5.25], 0.15, 0.07, 0x7d6646, 10, 1).rod([0, f + 0.9, 5.2], [0.6, f + 4.2, -0.2], 0.08, 0.055, 0x7d6646, 8, 1); rope([0, f + 6.7, 5.25], [0.6, f + 4.2, -0.2]); rope([0, f + 6.9, 5.25], [0, h.sheer(1) + 0.05, 9.1]); for (const s of S) rope([0, f + 6.7, 5.25], [s * 2.2, h.sheer(0.76), 4.3]); rope([0.6, f + 4.2, -0.2], [0.6, y + 1.4, -0.2], 0.02);
  b.skin(MAT.ferro).pipe([[0.6, y + 1.4, -0.2], [0.6, y + 1.2, -0.1], [0.6, y + 1.08, -0.2], [0.6, y + 1.14, -0.28]], 0.03, IRON, 6).cyl(0.26, 0.26, 1.3, 16, 0x3d4743, 0, f + 0.42, 6.4, 0, 0, P2).box(1.5, 0.35, 0.8, 0x3d4743, 0, f + 0.18, 6.4); for (const s of S) b.cyl(0.36, 0.36, 0.08, 20, 0x3d4743, s * 0.78, f + 0.45, 6.4, 0, 0, P2).rod([s * 2.2, h.at(0.88, 0, 1)[1] - 0.5, 7.3], [s * 1.6, h.at(0.95, 0, 1)[1] - 0.5, 8.0], 0.05, 0.05, IRON, 6, 1);
  b.skin(MAT.lampada).ball(0.1, 0xffe2a0, 0, f + 7.3, 5.25, 1).skin(MAT.couro); for (const s of S) for (const t of [0.25, 0.4, 0.55, 0.68]) { const [x, yy, z] = h.at(t, 0.3, s); b.add(ring(0.26, 0.1, Math.PI * 2, 16), 0x232325, x + s * 0.1, yy, z, 0, P2); line(b, [x + s * 0.06, yy + 0.25, z], [x, h.sheer(t), z]); }
  figure(b, own, 1.75, y + 0.02, -1.9, { turn: 0.6, role: 'marujo', pose: 'parado' }); figure(b, own, -0.8, f + 0.02, 7.3, { turn: 2.6, role: 'marujo', pose: 'parado' }); figure(b, own, 0, y + 1.2, -2.75, { turn: 0.1, role: 'marujo', pose: 'janela' });
}
function smack(b, own, colour, L) {
  const k = L / 10, h = hull({ L, B: 3.3 * k, F: 0.95 * k, D: 1.0 * k, bow: 0.55 * k, stern: 0.2 * k, full: 2.6 }), y = h.at(0.45, 0.24)[1], tan = 0x7a4a34;
  shell(b, h, [colour, 0x6d6759], 0.5); b.skin(MAT.madeira).add(h.deck(0.24), 0x776750).box(1.3 * k, 0.5 * k, 1.7 * k, 0x6e5c45, 0, y + 0.25 * k, 1.7 * k).box(1.45 * k, 0.06, 1.85 * k, 0x5b4632, 0, y + 0.52 * k, 1.7 * k).box(1.5 * k, 0.28 * k, 1.9 * k, 0x5b4632, 0, y + 0.12 * k, -0.6 * k).skin(MAT.carvao).box(1.3 * k, 0.03, 1.7 * k, 0x1d1916, 0, y + 0.265 * k, -0.6 * k);
  const mz = 1.0 * k, H = 8.2 * k; b.skin(MAT.madeira).rod([0, y, mz], [0, y + H, mz - 0.1], 0.13 * k, 0.06 * k, 0x7d6646, 10, 1).rod([0, y + 1.5 * k, mz - 0.15], [0, y + 1.35 * k, -L * 0.47], 0.075 * k, 0.05 * k, 0x7d6646, 8, 1).rod([0, y + 5.1 * k, mz - 0.15], [0, y + 7.5 * k, -L * 0.27], 0.065 * k, 0.04 * k, 0x7d6646, 8, 1).rod([0, h.sheer(1), L * 0.42], [0, h.sheer(1) + 0.35 * k, L * 0.66], 0.08 * k, 0.05 * k, 0x7d6646, 8, 1);
  // Velas curtidas de casca, com pano costurado e barriga
  const cloth = (A, B1, C, D1, belly) => { for (let p = 0; p < 6; p++) { const rows = []; for (let i = 0; i <= 3; i++) { const u = (p + i / 3) / 6, row = []; for (let j = 0; j <= 8; j++) { const v = j / 8, m = q => (A[q] * (1 - u) + B1[q] * u) * (1 - v) + (D1[q] * (1 - u) + C[q] * u) * v; row.push([belly * Math.sin(u * Math.PI) * Math.sin(v * Math.PI * 0.85 + 0.2), m(0), m(1)]); } rows.push(row); } const c = vary(own, tan, 0.13); b.skin(MAT.couro).add(mesh(rows, false), c).add(mesh(rows, true), c); } };
  cloth([y + 1.6 * k, mz - 0.2], [y + 1.45 * k, -L * 0.45], [y + 7.35 * k, -L * 0.265], [y + 5.1 * k, mz - 0.2], 0.55 * k); cloth([h.sheer(1) + 0.45 * k, L * 0.63], [y + 1.3 * k, mz + 0.4 * k], [y + 7.0 * k, mz + 0.05], [y + 7.05 * k, mz + 0.1], 0.35 * k);
  b.skin(MAT.couro); line(b, [0, y + H * 0.93, mz], [0, h.sheer(1) + 0.35 * k, L * 0.66]); for (const s of S) for (const d of [0, 0.5]) line(b, [0, y + H * 0.8, mz], [s * 1.6 * k, h.sheer(0.58), mz - d * k - 0.2]); line(b, [0, y + 7.5 * k, -L * 0.27], [0, y + H * 0.97, mz]); line(b, [0, y + 1.35 * k, -L * 0.46], [0.3, h.sheer(0), -L * 0.46]);
  b.skin(MAT.lampada).ball(0.08, 0xffe2a0, 0, y + H + 0.06, mz - 0.1, 1); for (let i = 0; i < 5; i++) b.skin(MAT.madeira).box(0.5, 0.28, 0.36, vary(own, 0x7a6547, 0.2), (i % 2 - 0.5) * 0.9 * k, y + 0.16 + (i > 2 ? 0.28 : 0), -2.1 * k - (i % 3) * 0.42); b.skin(MAT.couro); for (let i = 0; i < 14; i++) b.egg(0.16, 0.08, 0.2, vary(own, 0x5a5748, 0.4), 0.8 * k + (own() - 0.5) * 0.5, y + 0.08 + own() * 0.12, 0.2 * k + (own() - 0.5) * 1.1, 0, own() * 3, 0, 0);
  b.skin(MAT.madeira).rod([0, y + 0.75 * k, -L * 0.33], [0, y + 0.55 * k, -L * 0.49], 0.03, 0.045, 0x5b4632, 6, 1).box(0.07, 1.6 * k, 0.5 * k, 0x5b4632, 0, -0.15 * k, -L * 0.51); figure(b, own, 0.55 * k, y, -L * 0.33, { turn: -0.4, role: 'marujo', pose: 'janela' }); figure(b, own, -0.75 * k, y, 0.4 * k, { turn: 2.2, role: 'marujo', pose: 'parado' });
}
/** Mesma interface do original. size é a escala com que o jogo põe o barco no mapa: é desfeita aqui, para tudo ficar em metros. */
export function createBoat(colour, big = false, size = 1) {
  const b = new Kit(), own = rng(colour % 9973 + 5), hex = faded(colour, 0.5);
  b.inside(0, 0, 0, 0, K / size, b => big && size > 2 ? puffer(b, own, 0x2b2e30) : smack(b, own, hex, big ? 11.5 : 9.5));
  const object = b.mesh(scenic), phase = colour % 7;
  return { object, update(dt, t) { object.position.y = Math.sin(t * 1.0 + phase) * 0.045; object.rotation.z = Math.sin(t * 0.7 + phase) * 0.018; object.updateMatrixWorld(true); } };
}
