// Peças de construção em escala: esquadrias, portas, telhados com fiadas, calhas, chaminés, cantos de pedra.
// Tudo é montado peça a peça, com folgas pequenas, como um kit de madeira, gesso e fotogravura.
import { MAT, P2 } from './kit.js';

export const CREAM = 0xe9e0cb, STONE = 0xa39a88, OAK = 0x7a573b, LEAD = 0x54595d, IRON = 0x25282a, BRASS = 0xc99a45;
const vary = (own, hex, k = 0.12) => { const f = 1 + (own() - 0.5) * k; return [16, 8, 0].reduce((h, s) => h | Math.max(0, Math.min(255, Math.round((hex >> s & 255) * f))) << s, 0); };
export { vary };

/** Desenha virado para +z numa parede. axis 'x' ou 'z', s = lado, at = distância da parede, along = posição na parede. */
export const onWall = (b, axis, s, at, along, draw) => axis === 'x' ? b.inside(s * at, 0, along, s * P2, 1, draw) : b.inside(along, 0, s * at, s > 0 ? 0 : Math.PI, 1, draw);

/** Telhado de duas águas, cumeeira em z: tábua de fundo, fiadas de telha em degraus, ripas de oitão, calha e condutor. */
export function gable(b, w, d, h, rise, wall, tile, { over = 0.36, skin = MAT.reboco, x = 0, z = 0, own, rows, gutter = true } = {}) {
  const half = w / 2 + over, drop = rise * half / (w / 2), a = Math.atan2(drop, half), len = Math.hypot(half, drop), n = rows ?? Math.max(5, Math.round(len / 0.3)), D = d + over * 2, top = h + rise;
  b.skin(skin).roof(w, rise, d, wall, x, h, z);
  for (const s of [-1, 1]) {
    const at = (t, up) => [x + s * (half * t + Math.sin(a) * up), top - drop * t + Math.cos(a) * up];
    { const [px, py] = at(0.5, 0.025); b.skin(MAT.telha).box(len, 0.1, D - 0.02, tile, px, py, z, 0, 0, -s * a); } // base lisa: é ela que se vê de longe
    for (let i = 0; i < n; i++) { const [px, py] = at((i + 0.5) / n, 0.09); b.skin(MAT.telha).box(len / n + 0.07, 0.04, D, vary(own, tile, 0.16), px, py, z + (own() - 0.5) * 0.03, 0, 0, -s * (a - 0.13)); } // cada fiada cobre a de baixo
    for (const q of [-1, 1]) { const [px, py] = at(0.5, -0.03); b.skin(MAT.tinta).box(len, 0.19, 0.055, CREAM, px, py, z + q * (D / 2 - 0.01), 0, 0, -s * a); }
    for (let i = 0, m = Math.max(3, Math.round(D / 0.62)); i < m; i++) { const [px, py] = at(0.9, -0.03); b.skin(MAT.madeira).box(len * 0.2, 0.085, 0.07, OAK, px, py, z + (i / (m - 1) - 0.5) * (D - 0.3), 0, 0, -s * a); } // caibros à mostra
    if (gutter) { const [px, py] = at(1.015, -0.01); b.skin(MAT.ferro).cyl(0.055, 0.055, D, 8, LEAD, px, py, z, P2).pipe([[px, py, z + D / 2 - 0.2], [x + s * (w / 2 + 0.05), py - over * 0.7, z + d / 2 - 0.12], [x + s * (w / 2 + 0.05), 0.12, z + d / 2 - 0.12]], 0.034, LEAD, 7); }
  }
  b.skin(MAT.telha); for (let i = 0, m = Math.round(D / 0.42); i < m; i++) b.cyl(0.095, 0.105, D / m + 0.03, 9, vary(own, tile, 0.14), x, top + 0.115, z - D / 2 + (i + 0.5) * D / m, P2 + 0.03);
  return b.skin();
}
/** Janela embutida: guarnição, peitoril com pingadeira, caixilhos, vidro no fundo. */
export function pane(b, x, y, z, { w = 0.72, h = 0.95, shutter = 0, box = 0, frame = CREAM, own, lintel = true } = {}) {
  b.skin(MAT.tinta);
  for (const s of [-1, 1]) b.box(0.085, h + 0.16, 0.1, frame, x + s * (w / 2 + 0.035), y, z + 0.03);
  b.box(w + 0.16, 0.085, 0.1, frame, x, y + h / 2 + 0.035, z + 0.03);
  if (lintel) b.skin(MAT.gesso).box(w + 0.32, 0.1, 0.13, STONE, x, y + h / 2 + 0.125, z + 0.03);
  b.skin(MAT.gesso).box(w + 0.32, 0.07, 0.2, STONE, x, y - h / 2 - 0.05, z + 0.06, 0.06);
  b.skin(MAT.vidro).box(w, h, 0.02, 0x3f6374, x, y, z + 0.012);
  b.skin(MAT.tinta).box(0.035, h, 0.035, frame, x, y, z + 0.032);
  for (const k of [-0.2, 0.17]) b.box(w, 0.03, 0.03, frame, x, y + h * k, z + 0.03);
  b.box(w, 0.045, 0.05, frame, x, y - h / 2 + 0.02, z + 0.035);
  if (shutter) for (const q of [-1, 1]) {
    const sx = x + q * (w * 0.76 + 0.09), sw = w * 0.46;
    b.skin(MAT.tinta).box(sw, h + 0.06, 0.03, vary(own, shutter), sx, y, z + 0.035, 0, q * 0.07);
    for (let i = 0; i < 7; i++) b.box(sw - 0.07, 0.05, 0.028, shutter, sx, y - h * 0.42 + i * h * 0.14, z + 0.058, 0.5, q * 0.07);
    b.skin(MAT.ferro); for (const k of [-0.34, 0.34]) b.box(sw * 0.7, 0.026, 0.014, IRON, sx - q * sw * 0.15, y + h * k, z + 0.076);
  }
  if (box) { b.skin(MAT.madeira).box(w + 0.1, 0.15, 0.2, OAK, x, y - h / 2 - 0.03, z + 0.21); posies(b, own, w, 0.18, x, y - h / 2 + 0.05, z + 0.21, box); }
  return b.skin();
}
/** Flores de espuma: folhagem baixa e pontos de cor. */
export function posies(b, own, w, d, x, y, z, hex) {
  const n = Math.max(4, Math.round(w / 0.1)), CORES = [0xb93a33, 0xd9893f, 0xe4c14a, 0xe9dfd0, 0x8f5a96];
  for (let i = 0; i < n; i++) { const px = x + (i / (n - 1) - 0.5) * (w - 0.08), pz = z + (own() - 0.5) * d * 0.7, k = 0.06 + own() * 0.045; b.skin(MAT.folha).egg(k * 1.2, k, k * 1.1, vary(own, 0x4a6b30, 0.4), px, y + 0.03, pz, 0, own() * 3, 0, 0); for (let j = 0; j < 2; j++) b.skin(MAT.figura).egg(0.028, 0.024, 0.028, hex || CORES[own() * 5 | 0], px + (own() - 0.5) * 0.1, y + 0.07 + own() * 0.06, pz + (own() - 0.3) * d * 0.5, 0, 0, 0, 0); }
  return b;
}
/** Porta de almofadas com batente, bandeira de vidro, maçaneta e degraus de pedra. */
export function door(b, x, y, z, hex, { w = 0.82, h = 1.72, steps = 2, own } = {}) {
  b.skin(MAT.tinta); for (const s of [-1, 1]) b.box(0.1, h + 0.3, 0.12, CREAM, x + s * (w / 2 + 0.05), y + h / 2 + 0.15, z + 0.03);
  b.box(w + 0.32, 0.12, 0.17, CREAM, x, y + h + 0.32, z + 0.05).box(w, 0.05, 0.08, CREAM, x, y + h + 0.02, z + 0.03);
  b.skin(MAT.vidro).box(w, 0.22, 0.02, 0x3f6374, x, y + h + 0.15, z + 0.015).skin(MAT.tinta).box(w, h, 0.05, hex, x, y + h / 2, z + 0.02);
  for (const s of [-1, 1]) for (const [k, q] of [[0.74, 0.36], [0.27, 0.34]]) b.box(w * 0.34, h * q, 0.026, vary(own, hex, 0.2), x + s * w * 0.225, y + h * k, z + 0.05);
  b.skin(MAT.latao).egg(0.036, 0.036, 0.036, BRASS, x + w * 0.38, y + h * 0.46, z + 0.085, 0, 0, 0, 1).box(0.2, 0.045, 0.014, BRASS, x, y + h * 0.52, z + 0.066);
  for (let i = 0; i < steps; i++) b.skin(MAT.gesso).box(w + 0.34 + i * 0.24, 0.13, 0.32 + i * 0.27, vary(own, 0xa9a08e), x, y - 0.06 - i * 0.13, z + 0.17 + i * 0.13);
  return b.skin();
}
/** Chaminé de tijolo com cornija, manilhas e rufo de chumbo. */
export function chimney(b, x, y, z, h = 1.5, { hex = 0x8f4c37, pots = 2 } = {}) {
  b.skin(MAT.tijolo).box(0.56, h, 0.5, hex, x, y, z).box(0.64, 0.09, 0.58, hex, x, y + h / 2 - 0.17, z).skin(MAT.gesso).box(0.7, 0.09, 0.64, STONE, x, y + h / 2 + 0.02, z).skin(MAT.ferro).box(0.66, 0.05, 0.6, LEAD, x, y - h * 0.18, z);
  for (let i = 0; i < pots; i++) b.skin(MAT.figura).turn([[0.1, 0], [0.085, 0.03], [0.075, 0.24], [0.095, 0.26], [0.095, 0.3], [0.065, 0.3], [0.06, 0.1]], 14, 0x9a5638, x + (i - (pots - 1) / 2) * 0.27, y + h / 2 + 0.06, z);
  return b.skin();
}
/** Cantos de pedra aparelhada, alternando comprido e curto. */
export function quoins(b, own, X, Z, y0, y1, x = 0, z = 0) {
  const n = Math.round((y1 - y0) / 0.27);
  for (const u of [-1, 1]) for (const v of [-1, 1]) for (let i = 0; i < n; i++) { const l = i % 2 ? 0.34 : 0.2, m = i % 2 ? 0.2 : 0.34; b.skin(MAT.gesso).box(l, 0.245, m, vary(own, 0xb3a994, 0.16), x + u * (X - l / 2 + 0.028), y0 + (i + 0.5) * (y1 - y0) / n, z + v * (Z - m / 2 + 0.028)); }
  return b.skin();
}
/** Viga de madeira talhada, com cavilhas. */
export const beam = (b, own, w, h, d, x, y, z, rx, ry, rz, hex = 0x46342a) => b.skin(MAT.madeira).box(w, h, d, vary(own, hex, 0.25), x, y, z, rx, ry, rz);

/** Banco de ripas com pés fundidos. Assento a 0,31. */
export function bench(b, x, y, z, turn = 0, w = 1.9) {
  return b.inside(x, y, z, turn, 1, b => {
    b.skin(MAT.madeira);
    for (let i = 0; i < 5; i++) b.box(w, 0.03, 0.078, [0x8a5b36, 0x7c4f2e][i % 2], 0, 0.3 - (i === 0 ? 0.012 : 0), 0.18 - i * 0.092);
    for (let i = 0; i < 4; i++) b.box(w, 0.075, 0.026, [0x7c4f2e, 0x8a5b36][i % 2], 0, 0.42 + i * 0.096, -0.25 - i * 0.019, -0.2);
    for (const s of [-1, 1]) {
      const q = s * (w / 2 - 0.12);
      b.skin(MAT.ferro).pipe([[q, 0.015, 0.24], [q, 0.12, 0.17], [q, 0.265, 0.2], [q, 0.27, -0.2], [q, 0.5, -0.28], [q, 0.79, -0.34]], 0.024, IRON, 7).pipe([[q, 0.27, -0.19], [q, 0.12, -0.24], [q, 0.015, -0.32]], 0.024, IRON, 7).pipe([[q, 0.5, -0.28], [q, 0.52, 0.1], [q, 0.47, 0.2], [q, 0.41, 0.17], [q, 0.27, 0.17]], 0.021, IRON, 7);
    }
  }).skin();
}
export function crate(b, x, y, z, s = 0.8, turn = 0, hex = 0x9a7048) {
  return b.inside(x, y, z, turn, s, b => {
    b.skin(MAT.madeira).box(0.88, 0.9, 0.88, 0x4d3825, 0, 0.5, 0);
    for (const q of [-1, 1]) for (let i = 0; i < 5; i++) { const o = -0.375 + i * 0.1875, c = [hex, 0x8b643f, 0xa67c52][(i + (q > 0)) % 3]; b.box(0.172, 0.92, 0.03, c, o, 0.5, q * 0.45).box(0.03, 0.92, 0.172, c, q * 0.45, 0.5, o); }
    for (let i = 0; i < 5; i++) b.box(0.18, 0.035, 0.98, [hex, 0xa67c52][i % 2], -0.392 + i * 0.196, 0.975, 0);
    for (const q of [-1, 1]) { for (const h of [0.09, 0.89]) b.box(0.99, 0.11, 0.035, 0x7d5936, 0, h, q * 0.48).box(0.035, 0.11, 0.99, 0x7d5936, q * 0.48, h, 0); b.box(0.1, 0.92, 0.03, 0x7d5936, 0, 0.49, q * 0.478, 0, 0, 0.78).skin(MAT.aco).rivets(0x55565b, [-0.4, 0.89, q * 0.5], [0.4, 0.89, q * 0.5], 5, 0.014).skin(MAT.madeira); }
  }).skin();
}
export function barrel(b, x, y, z, s = 1, hex = 0x74492b) {
  return b.inside(x, y, z, 0, s, b => {
    b.skin(MAT.madeira).turn([[0.32, 0], [0.33, 0.02], [0.385, 0.25], [0.402, 0.45], [0.385, 0.65], [0.33, 0.88], [0.315, 0.9], [0.295, 0.9], [0.295, 0.86], [0.001, 0.86]], 22, hex, 0, 0, 0);
    b.skin(MAT.ferro); for (const [h, r] of [[0.07, 0.35], [0.27, 0.394], [0.63, 0.394], [0.83, 0.35]]) b.turn([[r - 0.008, -0.03], [r + 0.004, -0.028], [r + 0.004, 0.028], [r - 0.008, 0.03]], 22, 0x3b3a3a, 0, h, 0);
    b.skin(MAT.madeira).cyl(0.026, 0.026, 0.04, 8, 0xa67c52, 0.12, 0.87, 0.05);
  }).skin();
}
/** Vaso de meia barrica com flores. */
export function planter(b, own, x, y, z, s = 1) {
  return b.inside(x, y, z, 0, s, b => {
    b.skin(MAT.madeira).turn([[0.28, 0], [0.36, 0.4], [0.33, 0.4], [0.31, 0.34], [0.001, 0.34]], 18, 0x74492b, 0, 0, 0).skin(MAT.ferro); for (const h of [0.08, 0.3]) b.turn([[0.28 + h * 0.2, -0.022], [0.292 + h * 0.2, -0.02], [0.3 + h * 0.2, 0.022]], 18, 0x3b3a3a, 0, h, 0);
    for (let i = 0; i < 4; i++) posies(b, own, 0.5, 0.2, 0, 0.36 + (i % 2) * 0.05, -0.18 + i * 0.12);
  }).skin();
}
/** Poste de ferro fundido com lanterna de vidro. h = altura do vidro. */
export function lantern(b, x, y, z, h = 2.95, { turn = 0 } = {}) {
  return b.inside(x, y, z, turn, 1, b => {
    b.skin(MAT.gesso).cyl(0.2, 0.22, 0.1, 12, STONE, 0, 0.03, 0).skin(MAT.ferro).turn([[0.15, 0], [0.15, 0.05], [0.11, 0.09], [0.1, 0.34], [0.12, 0.37], [0.075, 0.43], [0.055, 0.52], [0.045, h - 0.62], [0.07, h - 0.58], [0.07, h - 0.54], [0.04, h - 0.5], [0.04, h - 0.28], [0.13, h - 0.23], [0.13, h - 0.2], [0.001, h - 0.2]], 14, 0x2a3230, 0, 0.06, 0);
    b.pipe([[-0.24, h - 0.42, 0], [0.24, h - 0.42, 0]], 0.02, 0x2a3230, 7);
    b.skin(MAT.lampada).cyl(0.165, 0.11, 0.36, 6, 0xffe7a0, 0, h, 0).skin(MAT.ferro);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; b.rod([Math.sin(a) * 0.115, h - 0.19, Math.cos(a) * 0.115], [Math.sin(a) * 0.175, h + 0.19, Math.cos(a) * 0.175], 0.011, 0.011, 0x2a3230, 5, 1); }
    b.turn([[0.23, 0], [0.23, 0.02], [0.12, 0.13], [0.07, 0.15], [0.07, 0.2], [0.09, 0.21], [0.03, 0.27], [0.001, 0.33]], 6, 0x2a3230, 0, h + 0.18, 0);
  }).skin();
}

