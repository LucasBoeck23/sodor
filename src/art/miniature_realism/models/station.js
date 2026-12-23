// Estação e pátio de carga da maquete. Mesmas medidas de components/station.js: trilho em x = 0, plataforma a 1,26,
// prédio em +x, pátio em -x. As placas com o nome continuam sendo as originais, então a moldura fica no mesmo lugar.
import * as T from '../../../../vendor/three.min.js';
import { ring } from '../../../engine/geo.js';
import { MAT, P2, TAU, rng } from './kit.js';
import { gable, chimney, quoins, posies, planter, bench, crate, barrel, lantern, vary, CREAM, STONE, OAK, IRON, BRASS } from './architecture.js';
import { person, suitcase } from './figures.js';

const GREEN = 0x28483f, DEEP = 0x1f3832, WALL = 0xd9c08d, BRICK = 0x7f4030, ROOF = 0x6d3024, FLOOR = 1.26, SIGN = { at: 11.2, out: 5.2 };

const LUMPS = [0.13, 0.17, 0.22].map((s, i) => new T.IcosahedronGeometry(s, 0).scale(1, 0.65 + i * 0.1, 0.9));

function clock(b, x, y, z, r) {
  b.skin(MAT.ferro).turn([[r * 0.9, 0], [r * 1.14, 0], [r * 1.16, 0.05], [r * 1.05, 0.1], [r * 0.99, 0.07]], 40, DEEP, x, y, z, { rx: P2 }).skin(MAT.figura).cyl(r, r, 0.03, 40, 0xf1ead6, x, y, z + 0.05, P2).skin(MAT.latao).add(ring(r * 1.02, r * 0.035, TAU, 40), BRASS, x, y, z + 0.09).skin(MAT.ferro);
  for (let i = 0; i < 60; i++) { const a = i * TAU / 60, big = i % 5 === 0, q = big ? 0.15 : 0.05; b.box(r * (big ? 0.05 : 0.016), r * q, 0.008, IRON, x + Math.sin(a) * r * (0.92 - q / 2), y + Math.cos(a) * r * (0.92 - q / 2), z + 0.068, 0, 0, -a); }
  for (const [a, l, w] of [[-0.96, 0.52, 0.08], [1.05, 0.78, 0.055]]) b.box(r * w, r * l, 0.012, 0x16181a, x + Math.sin(a) * r * l * 0.4, y + Math.cos(a) * r * l * 0.4, z + 0.082, 0, 0, -a);
  b.skin(MAT.latao).cyl(r * 0.06, r * 0.06, 0.04, 12, BRASS, x, y, z + 0.085, P2);
}
/** Janela em arco com aduelas, caixilhos em leque e venezianas. */
function arched(b, own, x, y, z, { w = 0.84, h = 1.3, shutters = false, box = false } = {}) {
  const top = y + h / 2, R = w / 2;
  for (let i = 0; i < 9; i++) { const a = -P2 + (i + 0.5) * Math.PI / 9; b.skin(MAT.gesso).box(0.2, i === 4 ? 0.27 : 0.19, 0.12, vary(own, i === 4 ? 0xc4b89e : 0xb0a58f, 0.14), x + Math.sin(a) * (R + 0.13), top + Math.cos(a) * (R + 0.13), z + 0.03, 0, 0, -a); }
  b.skin(MAT.vidro).box(w, h, 0.02, 0x4f6f7d, x, y, z + 0.015).cyl(R, R, 0.02, 24, 0x4f6f7d, x, top, z + 0.015, P2).skin(MAT.tinta);
  for (const s of [-1, 1]) b.box(0.07, h, 0.08, CREAM, x + s * (R - 0.01), y, z + 0.03);
  b.add(ring(R - 0.01, 0.036, Math.PI, 18), CREAM, x, top, z + 0.035).box(w, 0.06, 0.07, CREAM, x, top, z + 0.035).box(0.035, h, 0.045, CREAM, x, y, z + 0.035);
  for (const k of [-0.25, 0.02, 0.27]) b.box(w, 0.028, 0.035, CREAM, x, y + h * k, z + 0.033);
  for (const a of [-0.8, 0, 0.8]) b.box(0.028, R, 0.035, CREAM, x + Math.sin(a) * R / 2, top + Math.cos(a) * R / 2, z + 0.033, 0, 0, -a);
  b.skin(MAT.gesso).box(w + 0.32, 0.09, 0.24, STONE, x, y - h / 2 - 0.05, z + 0.08, 0.05);
  if (shutters) for (const s of [-1, 1]) { const q = x + s * (R + 0.2); b.skin(MAT.tinta).box(0.3, h, 0.035, GREEN, q, y, z + 0.06, 0, s * 0.08); for (let i = 0; i < 11; i++) b.box(0.23, 0.045, 0.026, DEEP, q, y + h * (i / 10 - 0.5) * 0.87, z + 0.085, 0.5, s * 0.08); }
  if (box) { b.skin(MAT.madeira).box(w + 0.1, 0.17, 0.22, OAK, x, y - h / 2 - 0.02, z + 0.25); posies(b, own, w, 0.2, x, y - h / 2 + 0.07, z + 0.25); }
  return b;
}
/** Porta dupla envidraçada com bandeira em leque. */
function doors(b, own, x, y, z, w) {
  const R = w / 2, top = y + 2.02;
  for (let i = 0; i < 11; i++) { const a = -P2 + (i + 0.5) * Math.PI / 11; b.skin(MAT.gesso).box(0.24, i === 5 ? 0.3 : 0.2, 0.13, vary(own, 0xb9ad95, 0.14), x + Math.sin(a) * (R + 0.18), top + Math.cos(a) * (R + 0.18), z + 0.02, 0, 0, -a); }
  b.skin(MAT.tinta); for (const s of [-1, 1]) b.box(0.13, 2.05, 0.13, CREAM, x + s * (R + 0.05), y + 1.02, z + 0.02);
  b.skin(MAT.vidro).cyl(R, R, 0.02, 26, 0x4f6f7d, x, top, z + 0.02, P2).skin(MAT.tinta).add(ring(R, 0.05, Math.PI, 20), CREAM, x, top, z + 0.05).box(w + 0.2, 0.09, 0.13, CREAM, x, top, z + 0.04);
  for (const a of [-1, -0.5, 0, 0.5, 1]) b.box(0.03, R, 0.04, CREAM, x + Math.sin(a) * R / 2, top + Math.cos(a) * R / 2, z + 0.04, 0, 0, -a);
  for (const s of [-1, 1]) {
    const q = x + s * w / 4, W = w / 2 - 0.02;
    b.skin(MAT.tinta).box(W, 0.72, 0.06, GREEN, q, y + 0.36, z + 0.05).box(W - 0.2, 0.46, 0.03, DEEP, q, y + 0.38, z + 0.09).box(W, 0.12, 0.06, GREEN, q, y + 1.9, z + 0.05); for (const e of [-1, 1]) b.box(0.09, 1.95, 0.06, GREEN, q + e * (W / 2 - 0.045), y + 0.98, z + 0.05);
    b.skin(MAT.vidro).box(W - 0.16, 1.14, 0.02, 0x4f6f7d, q, y + 1.28, z + 0.04).skin(MAT.tinta); for (const k of [1.05, 1.45]) b.box(W - 0.14, 0.03, 0.035, GREEN, q, y + k, z + 0.055);
    b.skin(MAT.latao).pipe([[x + s * 0.09, y + 0.8, z + 0.09], [x + s * 0.09, y + 0.84, z + 0.14], [x + s * 0.09, y + 1.1, z + 0.14], [x + s * 0.09, y + 1.14, z + 0.09]], 0.014, BRASS, 6);
  }
  return b.skin(MAT.gesso).box(w + 0.6, 0.07, 0.5, STONE, x, y + 0.015, z + 0.16);
}
function poster(b, x, y, z, kind) {
  b.skin(MAT.madeira).box(0.76, 1.04, 0.035, OAK, x, y, z).skin(MAT.figura).box(0.64, 0.92, 0.012, kind ? 0xe9dfc6 : 0x9dbfc0, x, y, z + 0.022);
  if (kind) { b.box(0.54, 0.12, 0.008, 0x6a2a20, x, y + 0.34, z + 0.03); for (let i = 0; i < 9; i++) b.box(0.3, 0.022, 0.008, 0x4b4842, x - 0.12, y + 0.2 - i * 0.07, z + 0.03).box(0.12, 0.022, 0.008, 0x4b4842, x + 0.18, y + 0.2 - i * 0.07, z + 0.03); }
  else b.cyl(0.12, 0.12, 0.008, 20, 0xe4b53f, x + 0.12, y + 0.22, z + 0.03, P2).box(0.64, 0.2, 0.01, 0x56703f, x, y - 0.18, z + 0.03).box(0.64, 0.17, 0.012, 0xe9dfc6, x, y - 0.36, z + 0.03).box(0.44, 0.05, 0.016, 0x6a2a20, x, y - 0.36, z + 0.032).box(0.3, 0.1, 0.014, 0x9c2a20, x - 0.03, y - 0.03, z + 0.032).cyl(0.045, 0.045, 0.02, 12, 0x222222, x - 0.1, y - 0.09, z + 0.035, P2).cyl(0.045, 0.045, 0.02, 12, 0x222222, x + 0.06, y - 0.09, z + 0.035, P2).box(0.04, 0.09, 0.014, 0x222222, x + 0.07, y + 0.05, z + 0.032);
}
function luggage(b, x, y, z, turn) {
  b.inside(x, y, z, turn, 1, b => {
    b.skin(MAT.madeira); for (let i = 0; i < 6; i++) b.box(0.125, 0.045, 1.5, [0x8a6544, 0x7a5638][i % 2], -0.325 + i * 0.13, 0.4, 0); b.skin(MAT.tinta).box(0.86, 0.06, 0.05, 0x7d2a20, 0, 0.375, 0.74).box(0.86, 0.06, 0.05, 0x7d2a20, 0, 0.375, -0.74);
    for (const q of [-1, 1]) { b.skin(MAT.ferro).pipe([[q * 0.38, 0.36, -0.72], [q * 0.38, 0.92, -0.76], [0, 1.0, -0.77]], 0.018, IRON, 7); for (const w of [-0.48, 0.48]) { b.skin(MAT.ferro).add(ring(0.17, 0.02, TAU, 24), IRON, q * 0.44, 0.17, w, 0, P2).skin(MAT.tinta); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; b.rod([q * 0.44, 0.17, w], [q * 0.44, 0.17 + Math.cos(a) * 0.16, w + Math.sin(a) * 0.16], 0.013, 0.011, 0x7d2a20, 5, 1); } b.skin(MAT.latao).cyl(0.03, 0.03, 0.07, 10, BRASS, q * 0.44, 0.17, w, 0, 0, P2); } }
    b.skin(MAT.ferro).rod([0, 0.36, 0.76], [0, 0.6, 1.35], 0.016, 0.016, IRON, 6, 1).rod([-0.12, 0.6, 1.35], [0.12, 0.6, 1.35], 0.018, 0.018, OAK, 6, 1);
    suitcase(b, -0.2, 0.63, -0.25, 0x6b4226, 0.6); suitcase(b, 0.08, 0.61, -0.3, 0x6e3526, 0.54); suitcase(b, 0.29, 0.57, -0.2, 0x3d5360, 0.44); suitcase(b, 0, 0.94, -0.27, 0x7a6236, 0.46);
    b.skin(MAT.couro).box(0.6, 0.32, 0.42, 0x46513a, 0, 0.59, 0.42).skin(MAT.latao).box(0.62, 0.025, 0.44, BRASS, 0, 0.66, 0.42).skin(MAT.couro).cyl(0.17, 0.17, 0.15, 20, 0xb08a58, 0, 0.83, 0.42).cyl(0.18, 0.18, 0.03, 20, 0x5b3a62, 0, 0.9, 0.42);
  });
}

export function station(b, r, L) {
  const own = rng(1 + (r() * 1e6 | 0)), H = L / 2, bx = 7.4, tz = -3.2;
  for (let i = 0; i < 75; i++) r(); // os mesmos sorteios da original
  // ---------- Plataforma: muro de tijolo com contrafortes, lajes soltas, borda de pedra e faixa pintada
  b.skin(MAT.tijolo).box(4.1, 1.5, L - 0.1, 0x8c5c46, 3.75, 0.42, 0).skin(MAT.gesso).box(4.2, 0.08, L, 0x8f8672, 3.75, 1.19, 0);
  for (let z = -H + 0.45, k = 0; z < H - 0.3; z += 0.9, k++) { b.box(0.44, 0.11, 0.885, vary(own, 0xc7bca4, 0.12), 1.86, 1.205, z); for (let i = 0; i < 4; i++) b.box(0.915, 0.05, 0.885, vary(own, 0xb4a88f, 0.2), 2.56 + i * 0.93, 1.236, z); }
  b.skin(MAT.gasta).box(0.09, 0.012, L - 0.1, 0xc9a23c, 2.2, 1.266, 0).skin(MAT.tijolo);
  for (let z = -H + 1.2; z < H; z += 2.4) b.box(0.16, 1.15, 0.4, 0x8c5c46, 1.68, 0.5, z);
  // ---------- Prédio
  b.skin(MAT.reboco).box(3.4, 4.2, 13, WALL, bx, 2.1, 0).skin(MAT.tijolo).box(3.52, 1.5, 13.12, BRICK, bx, 0.75, 0).skin(MAT.gesso).box(3.62, 0.1, 13.22, 0xbfb298, bx, 1.54, 0).box(3.56, 0.12, 13.16, 0xbfb298, bx, 4.02, 0);
  quoins(b, own, 1.7, 6.5, 1.6, 4.0, bx, 0); gable(b, 3.4, 13, 4.18, 1.72, WALL, ROOF, { x: bx, over: 0.5, own });
  b.skin(MAT.ferro); for (let z = -6.9; z < 7; z += 0.28) if (Math.abs(z - tz) > 1.95) b.box(0.025, 0.2, 0.05, 0x3a2420, bx, 6.13, z).box(0.022, 0.07, 0.07, 0x3a2420, bx, 6.25, z, Math.PI / 4); // crista de ferro
  for (const q of [-1, 1]) {
    b.skin(MAT.tinta).box(0.09, 1.0, 0.09, CREAM, bx, 5.9, q * 7.0).skin(MAT.latao).egg(0.075, 0.11, 0.075, BRASS, bx, 6.5, q * 7.0, 0, 0, 0, 1);
    b.inside(bx, 0, q * 6.5, q > 0 ? 0 : Math.PI, 1, b => { arched(b, own, 0, 2.6, 0.05, { shutters: true, box: true }); b.skin(MAT.vidro).cyl(0.3, 0.3, 0.02, 24, 0x4f6f7d, 0, 4.85, 0.02, P2).skin(MAT.gesso).add(ring(0.35, 0.06, TAU, 26), 0xbfb298, 0, 4.85, 0.03).skin(MAT.tinta).box(0.03, 0.6, 0.04, CREAM, 0, 4.85, 0.03).box(0.6, 0.03, 0.04, CREAM, 0, 4.85, 0.03); });
  }
  for (const z of [3.2, 5.2]) chimney(b, bx, 6.2, z, 1.6);
  // Torre
  b.skin(MAT.reboco).box(3.7, 6.2, 3.7, 0xdfc896, bx, 3.1, tz).skin(MAT.tijolo).box(3.82, 1.5, 3.82, BRICK, bx, 0.75, tz).skin(MAT.gesso).box(3.92, 0.1, 3.92, 0xbfb298, bx, 1.54, tz).box(3.86, 0.13, 3.86, 0xbfb298, bx, 4.02, tz).box(4.05, 0.14, 4.05, 0xbfb298, bx, 6.02, tz).box(4.3, 0.09, 4.3, 0xc9bda4, bx, 6.16, tz);
  quoins(b, own, 1.85, 1.85, 1.6, 5.94, bx, tz);
  b.skin(MAT.madeira); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) b.box(0.1, 0.16, 0.24, OAK, bx - 1.76 + i * 0.44, 5.88, tz + s * 1.94).box(0.24, 0.16, 0.1, OAK, bx + s * 1.94, 5.88, tz - 1.76 + i * 0.44);
  for (let i = 0; i < 9; i++) { const k = 1 - i / 9, q = 2.2 * k + 0.06; b.skin(MAT.telha).cyl(q * 1.32, q * 1.52, 0.31, 4, vary(own, ROOF, 0.12), bx, 6.35 + i * 0.262, tz, 0, Math.PI / 4); }
  b.skin(MAT.latao).turn([[0.2, 0], [0.12, 0.08], [0.06, 0.2], [0.1, 0.27], [0.04, 0.34], [0.025, 1.0], [0.001, 1.02]], 16, BRASS, bx, 8.65, tz).box(0.02, 0.02, 1.2, BRASS, bx, 9.45, tz).cyl(0.005, 0.1, 0.2, 4, BRASS, bx, 9.45, tz + 0.7, P2);
  b.cyl(0.1, 0.1, 0.42, 14, BRASS, bx, 9.68, tz + 0.12, P2).box(0.17, 0.3, 0.22, BRASS, bx, 9.7, tz - 0.2).cyl(0.05, 0.035, 0.14, 10, BRASS, bx, 9.83, tz + 0.24).cyl(0.065, 0.065, 0.06, 12, BRASS, bx, 9.54, tz + 0.2, 0, 0, P2).cyl(0.065, 0.065, 0.06, 12, BRASS, bx, 9.54, tz - 0.15, 0, 0, P2);
  // Fachada da plataforma
  b.inside(bx, 0, 0, -P2, 1, b => {
    clock(b, tz, 5.02, 1.86, 0.6); doors(b, own, tz, FLOOR, 1.88, 1.5); doors(b, own, 1.9, FLOOR, 1.72, 1.1);
    arched(b, own, -0.35, 2.65, 1.72, { box: true }); arched(b, own, 3.75, 2.65, 1.72, { shutters: true, box: true }); arched(b, own, 5.5, 2.65, 1.72, { shutters: true, box: true }); arched(b, own, -5.78, 2.65, 1.72, { box: true });
    poster(b, tz - 1.42, 2.5, 1.9, 0); poster(b, tz + 1.42, 2.5, 1.9, 1);
    b.skin(MAT.ferro).pipe([[0.72, 3.55, 1.72], [0.72, 3.6, 1.95], [0.72, 3.5, 2.0]], 0.018, IRON, 6).skin(MAT.latao).turn([[0.15, 0], [0.145, 0.015], [0.09, 0.08], [0.08, 0.16], [0.04, 0.2], [0.001, 0.21]], 20, BRASS, 0.72, 3.28, 2.0);
  });
  // Fachada da rua
  b.inside(bx, 0, 0, P2, 1, b => {
    doors(b, own, -tz, FLOOR, 1.88, 1.5);
    for (let i = 0; i < 6; i++) b.skin(MAT.gesso).box(2.6, 0.22, 0.27 * (6 - i), vary(own, 0xb4a88f, 0.12), -tz, 0.1 + i * 0.215, 1.88 + 0.135 * (6 - i));
    for (const s of [-1, 1]) {
      b.skin(MAT.pedra).box(0.26, 1.1, 1.7, 0xa39a88, -tz + s * 1.43, 0.55, 2.7).skin(MAT.gesso).box(0.34, 0.08, 1.8, 0xb9ad95, -tz + s * 1.43, 1.13, 2.7); planter(b, own, -tz + s * 1.43, 1.17, 3.3, 0.6);
      b.skin(MAT.ferro).pipe([[-tz + s * 1.2, 2.85, 1.86], [-tz + s * 1.2, 3.2, 1.95], [-tz + s * 1.2, 3.2, 2.1]], 0.016, IRON, 6).turn([[0.15, 0], [0.13, 0.03], [0.02, 0.11]], 6, IRON, -tz + s * 1.2, 3.05, 2.1).skin(MAT.lampada).cyl(0.11, 0.07, 0.22, 6, 0xffe7a0, -tz + s * 1.2, 2.94, 2.1);
      b.skin(MAT.madeira).rod([-tz + s * 1.2, 3.3, 1.9], [-tz + s * 1.2, 3.86, 2.8], 0.045, 0.045, OAK, 6, 1);
    }
    for (let i = 0; i < 5; i++) b.skin(MAT.telha).box(2.75, 0.055, 0.31, vary(own, ROOF, 0.14), -tz, 4.28 - i * 0.1, 1.98 + i * 0.24, 0.22);
    arched(b, own, -tz, 5.0, 1.87, { w: 0.9, h: 0.6 }); for (const x of [-0.05, -1.85, -3.65, -5.45]) arched(b, own, x, 2.65, 1.72, { shutters: true, box: true }); arched(b, own, 5.78, 2.65, 1.72, { box: true });
    for (const x of [-0.95, -2.75, -4.55]) posies(b, own, 1.2, 0.45, x, 0.1, 2.05);
  });
  // ---------- Marquise: chapa ondulada sobre treliças de ferro fundido
  for (let i = 0; i < 50; i++) b.skin(MAT.gasta).box(3.4, 0.07, 0.302, i % 2 ? 0x35574c : 0x2f4e44, 4.2, 4.02 + (i % 2) * 0.022, -7.35 + i * 0.3, 0, 0, 0.09);
  b.skin(MAT.madeira).box(3.3, 0.04, 14.9, 0x8a6544, 4.2, 3.95, 0, 0, 0, 0.09).skin(MAT.tinta).box(0.09, 0.15, 15.05, CREAM, 2.5, 3.85, 0).skin(MAT.ferro).cyl(0.05, 0.05, 15.1, 8, DEEP, 2.4, 3.92, 0, P2);
  for (let i = 0; i < 60; i++) b.skin(MAT.tinta).box(0.03, 0.2, 0.2, CREAM, 2.49, 3.75, -7.37 + i * 0.25).box(0.028, 0.14, 0.14, CREAM, 2.49, 3.65, -7.37 + i * 0.25, Math.PI / 4); // lambrequim
  for (const z of [-6.8, -2.3, 2.3, 6.8]) {
    b.skin(MAT.ferro).turn([[0.17, 0], [0.17, 0.05], [0.12, 0.1], [0.11, 0.3], [0.13, 0.33], [0.08, 0.4], [0.065, 0.5], [0.055, 1.75], [0.085, 1.79], [0.06, 1.84], [0.055, 2.3], [0.1, 2.42], [0.15, 2.47], [0.15, 2.53]], 18, DEEP, 3, FLOOR, z).skin(MAT.latao).turn([[0.1, 0], [0.104, 0.012], [0.1, 0.025]], 18, BRASS, 3, FLOOR + 1.795, z).skin(MAT.ferro);
    for (const s of [-1, 1]) b.add(ring(0.5, 0.028, P2, 12), DEEP, 3 + s * 0.5, 3.3, z, 0, s > 0 ? Math.PI : 0).add(ring(0.13, 0.018, TAU, 18), DEEP, 3 + s * 0.19, 3.62, z).add(ring(0.055, 0.015, TAU, 12), DEEP, 3 + s * 0.36, 3.73, z).add(ring(0.5, 0.028, P2, 12), DEEP, 3, 3.3, z + s * 0.5, 0, s * P2);
    b.box(2.95, 0.05, 0.06, DEEP, 4.3, 3.92, z, 0, 0, 0.09).box(2.6, 0.035, 0.05, DEEP, 4.4, 3.66, z, 0, 0, 0.02); for (let i = 0; i < 7; i++) b.rod([3.3 + i * 0.36, 3.65, z], [3.48 + i * 0.36, 3.88, z], 0.012, 0.012, DEEP, 5, 1).rod([3.48 + i * 0.36, 3.88, z], [3.66 + i * 0.36, 3.66, z], 0.012, 0.012, DEEP, 5, 1);
  }
  for (const z of [-4.6, 0, 4.6]) b.skin(MAT.ferro).cyl(0.01, 0.01, 0.3, 5, IRON, 3.9, 3.78, z).skin(MAT.tinta).turn([[0.25, 0], [0.22, 0.05], [0.08, 0.13], [0.04, 0.17]], 20, DEEP, 3.9, 3.54, z).skin(MAT.lampada).egg(0.09, 0.1, 0.09, 0xffe7a0, 3.9, 3.52, z, 0, 0, 0, 1);
  // ---------- Cerca, placas, luminárias e mobília
  b.skin(MAT.gasta); for (let z = -H + 0.1; z <= H; z += 0.27) if (Math.abs(z) > 6.8) b.box(0.03, 0.88, 0.12, CREAM, 5.75, 1.68, z).box(0.028, 0.085, 0.085, CREAM, 5.75, 2.12, z, Math.PI / 4);
  for (const s of [-1, 1]) {
    b.skin(MAT.gasta); for (const y of [1.5, 1.9]) b.box(0.045, 0.08, H - 6.7, CREAM, 5.79, y, s * (H + 6.7) / 2);
    const z = s * SIGN.at;
    b.skin(MAT.tinta).box(0.06, 1.2, 5.6, DEEP, SIGN.out, 2.9, z).box(0.13, 0.07, 5.74, DEEP, SIGN.out, 3.52, z).box(0.13, 0.07, 5.74, DEEP, SIGN.out, 2.28, z);
    for (const q of [-2.78, 2.78]) b.skin(MAT.ferro).turn([[0.12, 0], [0.12, 0.06], [0.07, 0.12], [0.055, 2.3], [0.08, 2.34], [0.05, 2.4]], 12, DEEP, SIGN.out, FLOOR, z + q).skin(MAT.latao).egg(0.075, 0.1, 0.075, BRASS, SIGN.out, FLOOR + 2.48, z + q, 0, 0, 0, 1);
    bench(b, 4.75, FLOOR, z, -P2, 2.2); planter(b, own, 4.8, FLOOR, z - s * 1.75, 0.85); planter(b, own, 5.0, FLOOR, z + s * 1.7, 0.85);
    for (const [x, q] of [[4.4, s * 7.95], [4.2, s * (H - 0.5)]]) { lantern(b, x, FLOOR, q, 2.68, { turn: -P2 }); for (const e of [-1, 1]) { b.skin(MAT.ferro).cyl(0.007, 0.007, 0.3, 5, IRON, x, FLOOR + 2.1, q + e * 0.24).skin(MAT.madeira).turn([[0.05, 0], [0.14, 0.1], [0.12, 0.1]], 12, OAK, x, FLOOR + 1.84, q + e * 0.24); posies(b, own, 0.3, 0.2, x, FLOOR + 1.94, q + e * 0.24); } }
  }
  bench(b, 5.1, FLOOR, 0.35, -P2, 1.7); bench(b, 5.1, FLOOR, 4.6, -P2, 2); luggage(b, 3.3, FLOOR, -11, Math.PI + 0.2);
  suitcase(b, 4.9, FLOOR + 0.2, 6.3, 0x6b4226, 0.6); suitcase(b, 4.62, FLOOR + 0.17, 6.35, 0x4f3340, 0.5); suitcase(b, 4.9, FLOOR + 0.55, 6.3, 0x3d5360, 0.42);
  crate(b, 3.6, FLOOR, H - 1.7, 0.62, 0.2); crate(b, 4.25, FLOOR, H - 1.5, 0.5, -0.3); crate(b, 3.65, FLOOR + 0.62, H - 1.72, 0.42, 0.6); barrel(b, 3.0, FLOOR, H - 1.4, 0.75);
  // ---------- Gente
  const face = -P2, put = (x, z, turn, more = {}) => person(b, own, x, FLOOR, z, { turn, ...more });
  put(2.75, -4.6, face, { role: 'chefe', pose: 'parado' }); put(3.45, -9.75, Math.PI + 0.2, { role: 'carregador', pose: 'parado' });
  for (const [x, z] of [[5.1, 0.0], [5.1, 5.1], [4.75, 11.6], [4.75, -10.7]]) put(x - 0.03, z, face, { pose: 'sentado', role: own() < 0.5 ? 'mulher' : 'homem' });
  put(5.07, 4.3, face, { pose: 'sentado', role: 'crianca' }); put(3.7, -8.9, 0.3, { role: 'mulher', pose: 'parado' }); put(3.85, -8.1, Math.PI + 0.3, { role: 'homem', pose: 'acenando' });
  put(3.2, 1.3, face + 0.2, { role: 'mulher', pose: 'parado' }); put(3.05, 1.75, face, { role: 'crianca', pose: 'acenando' }); put(3.4, -13.1, face, { pose: 'lendo', role: 'homem' }); put(3.7, 3.1, face - 0.4); put(4.0, -0.9, 1.2, { pose: 'lendo' });
}

/** Pátio de carga, do lado oposto (-x): doca, baias, toras, pórtico rolante e a equipe. */
export function freightYard(b, r, L) {
  const own = rng(31), S = L * 0.7, top = 1.14, YEL = 0xb98228, DARK = 0x2b2e31, POST = 0x46342a;
  b.skin(MAT.pedra).box(2.6, 1.3, S, 0x857b69, -3.1, 0.4, 0); for (let z = -S / 2 + 0.15; z < S / 2; z += 0.3) b.skin(MAT.madeira).box(2.72, 0.075, 0.285, vary(own, 0x7a5b3f, 0.32), -3.1, 1.1, z);
  for (const x of [-1.78, -4.42]) b.box(0.13, 0.2, S + 0.04, POST, x, 1.02, 0);
  const heap = (z, cols, mat) => {
    for (let i = 0; i < 16 * 4; i++) r(); // os mesmos sorteios da original
    b.skin(mat).turn([[1.5, 0], [1.1, 0.24], [0.6, 0.5], [0.001, 0.62]], 18, cols[0], -3.15, 1.1, z, { sx: 0.74, sz: 1.12 });
    for (let i = 0; i < 150; i++) { const a = own() * TAU, q = Math.sqrt(own()), k = 0.09 + own() * 0.13; b.add(LUMPS[i % 3], cols[i % cols.length], -3.15 + Math.cos(a) * q * 1.05, 1.16 + 0.6 * (1 - q) + own() * 0.08, z + Math.sin(a) * q * 1.72, own() * 3, own() * 3, k); }
    for (const q of [-1, 1]) for (let i = 0; i < 3; i++) b.skin(MAT.madeira).box(2.5, 0.205, 0.07, vary(own, 0x74563a, 0.3), -3.15, top + 0.12 + i * 0.215, z + q * 2.05);
    for (let i = 0; i < 3; i++) b.box(0.07, 0.205, 4.2, vary(own, 0x74563a, 0.3), -4.36, top + 0.12 + i * 0.215, z);
    for (const q of [-1, 1]) for (const x of [-1.95, -4.36]) b.box(0.15, 0.85, 0.15, POST, x, top + 0.4, z + q * 2.05).skin(MAT.ferro).box(0.17, 0.05, 0.17, DARK, x, top + 0.72, z + q * 2.05).skin(MAT.madeira);
  };
  heap(-9, [0x141417, 0x1d1d21, 0x26262b], MAT.carvao); heap(-4.5, [0x85827a, 0x9b968a, 0x6f6c66], MAT.gesso);
  b.skin(MAT.figura).turn([[1.25, 0], [0.95, 0.2], [0.5, 0.56], [0.18, 0.76], [0.001, 0.8]], 26, 0xbd9a5c, -3.2, 1.12, 9).turn([[0.62, 0], [0.3, 0.3], [0.001, 0.42]], 20, 0xbd9a5c, -3.0, 1.12, 7.9).skin(MAT.madeira).rod([-3.5, 1.6, 8.45], [-3.5, 2.55, 8.8], 0.02, 0.02, 0x94643a, 7, 1).skin(MAT.aco).box(0.24, 0.3, 0.02, 0x7a7c80, -3.5, 1.46, 8.4, 0.35);
  for (const [n, y] of [[4, 1.35], [3, 1.72], [2, 2.08]]) for (let i = 0; i < n; i++) { const x = -3.2 + (i - (n - 1) / 2) * 0.44, q = 0.185 + own() * 0.03, len = 3.25 + own() * 0.3; b.skin(MAT.casca).cyl(q * 0.94, q, len, 14, vary(own, 0x66472f, 0.3), x, y, 4.5, P2).skin(MAT.madeira); for (const s of [-1, 1]) for (const [k, c] of [[0.86, 0xc39a62], [0.55, 0xae7f4b], [0.25, 0xc39a62]]) b.cyl(q * k, q * k, 0.012, 14, c, x, y, 4.5 + s * (len / 2 + 0.01 - k * 0.008), P2); }
  for (const z of [3.4, 5.6]) for (const s of [-1, 1]) b.skin(MAT.madeira).box(0.12, 1.05, 0.12, POST, -3.2 + s * 1.0, top + 0.5, z);
  // Pórtico: colunas e vigas treliçadas, com rebites
  const girder = (a, c, w) => { for (const u of [-1, 1]) for (const v of [-1, 1]) b.rod([a[0] + u * w, a[1], a[2] + v * w], [c[0] + u * w, c[1], c[2] + v * w], 0.03, 0.03, YEL, 5, 1); const n = Math.round((c[1] - a[1]) / (w * 2.6)); for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const y0 = a[1] + i * (c[1] - a[1]) / n, y1 = a[1] + (i + 1) * (c[1] - a[1]) / n, k = i % 2 ? 1 : -1; b.rod([a[0] + s * w, y0, a[2] - k * w], [a[0] + s * w, y1, a[2] + k * w], 0.015, 0.015, YEL, 5, 1).rod([a[0] - k * w, y0, a[2] + s * w], [a[0] + k * w, y1, a[2] + s * w], 0.015, 0.015, YEL, 5, 1); } };
  b.skin(MAT.gasta);
  for (const x of [1.75, -4.7]) {
    for (const z of [-0.9, 0.9]) { b.skin(MAT.gesso).box(0.52, 0.35, 0.52, 0x8f8877, x, 0.05, z).skin(MAT.ferro).box(0.38, 0.06, 0.38, DARK, x, 0.26, z); for (const u of [-1, 1]) for (const v of [-1, 1]) b.bolt(0x6d6f74, x + u * 0.15, 0.31, z + v * 0.15, 0.022, 'y'); b.skin(MAT.gasta); girder([x, 0.28, z], [x, 5.45, z], 0.1); }
    for (const [y, t] of [[1.5, 0.75], [3.6, -0.75]]) b.box(0.06, 0.06, 2.3, YEL, x, y, 0, t); for (const y of [2.55, 4.7]) b.box(0.1, 0.12, 1.7, YEL, x, y, 0);
  }
  for (const z of [-0.9, 0.9]) {
    b.skin(MAT.gasta).box(7.2, 0.3, 0.05, YEL, -1.5, 5.6, z).box(7.25, 0.05, 0.26, YEL, -1.5, 5.77, z).box(7.25, 0.05, 0.26, YEL, -1.5, 5.43, z); for (let i = 0; i < 12; i++) b.box(0.03, 0.3, 0.2, YEL, -4.9 + i * 0.62, 5.6, z);
    b.skin(MAT.ferro).rivets(0x8a6420, [-5, 5.8, z + 0.08], [2, 5.8, z + 0.08], 30, 0.016).skin(MAT.aco).box(7.2, 0.04, 0.07, 0x85888b, -1.5, 5.815, z).skin(MAT.gasta); for (const [x, t] of [[1.3, 0.8], [-4.25, -0.8]]) b.box(0.08, 1.1, 0.1, YEL, x, 5.1, z, 0, 0, t);
  }
  b.skin(MAT.ferro).box(1, 0.14, 2.2, DARK, -2.8, 6.0, 0).skin(MAT.madeira).cyl(0.2, 0.2, 1.1, 20, 0x8a6544, -2.8, 6.3, -0.1, P2).skin(MAT.ferro); for (const z of [-0.65, 0.45]) b.cyl(0.29, 0.29, 0.05, 24, DARK, -2.8, 6.3, z, P2); for (let i = 0; i < 9; i++) b.add(ring(0.205, 0.016, TAU, 18), 0x6f6a5c, -2.8, 6.3, -0.5 + i * 0.09);
  b.skin(MAT.tinta).box(0.56, 0.42, 0.4, 0x7d2a20, -2.8, 6.3, 0.82).skin(MAT.ferro).add(ring(0.2, 0.02, TAU, 20), IRON, -2.8, 6.3, 1.08);
  for (const x of [-3.15, -2.45]) for (const z of [-0.9, 0.9]) b.skin(MAT.aco).cyl(0.13, 0.13, 0.08, 18, 0x6d6f74, x, 5.92, z, P2);
  for (const q of [-0.06, 0.06]) b.skin(MAT.ferro).cyl(0.011, 0.011, 2.0, 5, 0x2b2b2b, -2.8 + q, 4.95, 0); b.skin(MAT.tinta).box(0.12, 0.3, 0.2, YEL, -2.8, 3.95, 0).skin(MAT.aco).cyl(0.13, 0.13, 0.05, 18, 0x85888b, -2.8, 4.0, 0, 0, 0, P2).pipe([[-2.8, 3.8, 0], [-2.8, 3.66, 0], [-2.8, 3.6, 0.09], [-2.8, 3.5, 0.1], [-2.8, 3.42, 0.02], [-2.8, 3.46, -0.08]], 0.03, 0x4b4d52, 8);
  crate(b, -3.7, top, 1.5, 0.8, 0.1); crate(b, -2.75, top, 1.7, 0.65, -0.25); crate(b, -3.65, top + 0.8, 1.5, 0.55, 0.4); for (const [x, z] of [[-3.8, -1.5], [-3.1, -1.75], [-3.75, -0.75]]) barrel(b, x, top, z, 0.85);
  for (let i = 0; i < 4; i++) { r(); person(b, r, i % 2 ? -2.3 : -2.5, top, [-2.05, 0.4, 2.55, 6.75][i], { turn: [2.2, -1.2, 1.4, 0.5][i], role: i === 1 ? 'chefe' : 'carregador', pose: i === 1 ? 'acenando' : 'parado' }); }
  b.skin();
}
