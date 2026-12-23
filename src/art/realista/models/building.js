// Peças de construção em metros: parede com espessura e vãos recortados, esquadria recuada, telhado, chaminé, calha.
import * as T from '../../../../vendor/three.min.js';
import { Kit, MAT, P2, plate, polygon } from '../../miniature_realism/models/kit.js';
import { K } from '../scale.js';

export { Kit, MAT, P2, plate, polygon };
export const S = [-1, 1], WHITE = 0xd5d0c2, STONE = 0x9a907e, SLATE = 0x4d5054, LEAD = 0x5c5f61, IRON = 0x2a2b2c, OAK = 0x5b4a3a, TRIM = 0x3c4a44;
export const vary = (own, hex, k = 0.12) => { const f = 1 + (own() - 0.5) * k; return [16, 8, 0].reduce((h, s) => h | Math.max(0, Math.min(255, Math.round((hex >> s & 255) * f))) << s, 0); };
/** Tinta de época: menos viva que a cor sorteada. */
export const faded = (hex, k = 0.45) => { const c = [hex >> 16, hex >> 8 & 255, hex & 255], g = c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15; return c.reduce((h, v) => h << 8 | Math.round((v + (g - v) * k) * 0.88), 0); };
/** Transforma um desenho em metros em peça do mapa. */
export const metres = draw => (b, ...a) => { b.inside(0, 0, 0, 0, K, q => draw(q, ...a)); b.skin(); };
/** Vidro com número próprio: à noite cada janela acende na sua hora. */
const glassOf = own => 0x2a3800 | (own() * 255 | 0);

const cache = new Map(), once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
/** Parede de frente para +z, face em z = 0. holes = [[x do meio, y de baixo, largura, altura, arco?], ...]; rise = empena; round = topo em arco. */
export function wall(b, w, h, holes, hex, skin, { rise = 0, thick = 0.32 } = {}) {
  const g = once(JSON.stringify([w, h, holes.map(q => q.slice(0, 5)), rise, thick]), () => {
    const s = polygon(rise ? [[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + rise], [-w / 2, h]] : [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]]);
    for (const [x, y, ow, oh, arch] of holes) {
      const p = new T.Path(), a = x - ow / 2, c = x + ow / 2; p.moveTo(a, y); p.lineTo(a, y + oh);
      if (arch === 2) p.absarc(x, y + oh, ow / 2, Math.PI, 0, true); else if (arch) p.quadraticCurveTo(x, y + oh + ow * 0.24, c, y + oh); else p.lineTo(c, y + oh);
      p.lineTo(c, y); p.lineTo(a, y); s.holes.push(p);
    }
    return new T.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -thick);
  });
  return b.skin(skin).add(g, hex);
}
/** Janela de guilhotina recuada no vão. bars = [colunas, linhas] por folha. */
export function sash(b, own, [x, y, w, h, arch], { paint = WHITE, bars = [2, 1], sill = STONE, lintel = STONE, set = -0.13, curtain = 0.6 } = {}) {
  const H = h + (arch === 2 ? w / 2 : arch ? w * 0.12 : 0), f = 0.055;
  b.skin(MAT.vidro).box(w, H, 0.012, glassOf(own), x, y + H / 2, set - 0.03).skin(MAT.gasta);
  for (const s of S) b.box(f, H, 0.07, paint, x + s * (w / 2 - f / 2), y + H / 2, set);
  b.box(w, f, 0.07, paint, x, y + f / 2, set).box(w, f, 0.07, paint, x, y + h - f / 2, set).box(w, 0.045, 0.08, paint, x, y + h * 0.5, set + 0.012);
  for (let i = 1; i < bars[0]; i++) b.box(0.022, H, 0.035, paint, x - w / 2 + w * i / bars[0], y + H / 2, set);
  for (let j = 0; j < 2; j++) for (let i = 1; i <= bars[1]; i++) if (bars[1] > 0 && i < bars[1] + 1 && bars[1] > 1) b.box(w, 0.022, 0.035, paint, x, y + h * (j + i / (bars[1] + 0.001)) / 2, set);
  if (own() < curtain) for (const s of S) b.skin(MAT.couro).box(w * 0.2, H * 0.94, 0.01, 0xbdb39c, x + s * w * 0.37, y + H / 2, set - 0.02);
  if (sill) b.skin(MAT.gesso).box(w + 0.2, 0.09, 0.2, sill, x, y - 0.045, -0.03);
  if (lintel && !arch) b.skin(MAT.gesso).box(w + 0.3, 0.19, 0.06, lintel, x, y + h + 0.095, -0.012);
  return b;
}
/** Porta de almofadas ou de tábuas, recuada, com bandeira de vidro. */
export function door(b, own, [x, y, w, h, arch], { paint = TRIM, plank = false, light = 0.32, set = -0.14, step = true, double = false } = {}) {
  const top = h - (light || 0);
  b.skin(MAT.gasta); for (const s of S) b.box(0.07, h, 0.1, WHITE, x + s * (w / 2 - 0.035), y + h / 2, set); b.box(w, 0.06, 0.1, WHITE, x, y + top, set);
  if (light || arch) b.skin(MAT.vidro).box(w - 0.1, (light || 0.02) + (arch ? w * 0.12 : 0), 0.012, glassOf(own), x, y + top + (light || 0) / 2 + 0.02, set - 0.02);
  if (plank) b.skin(MAT.tabua).box(w - 0.12, top - 0.02, 0.05, paint, x, y + top / 2, set);
  else {
    b.skin(MAT.tinta).box(w - 0.12, top - 0.02, 0.04, paint, x, y + top / 2, set);
    const n = double ? 2 : 1, q = (w - 0.12) / n; for (let i = 0; i < n; i++) { const c = x + (i - (n - 1) / 2) * q; for (const [yy, hh] of [[0.42, 0.55], [1.25, 0.8]]) b.box(q - 0.12, 0.03, 0.06, paint, c, y + yy - hh / 2, set).box(q - 0.12, 0.03, 0.06, paint, c, y + yy + hh / 2, set).box(0.05, hh, 0.06, paint, c - q / 2 + 0.09, y + yy, set).box(0.05, hh, 0.06, paint, c + q / 2 - 0.09, y + yy, set); }
  }
  b.skin(MAT.latao).ball(0.028, 0xa07a38, x + (double ? 0.06 : w * 0.36), y + 1.0, set + 0.06, 0);
  if (step) b.skin(MAT.gesso).box(w + 0.3, 0.14, 0.42, STONE, x, y - 0.07, 0.05);
  return b;
}
/** Telhado de duas águas com a cumeeira em x. Lajes finas, com o corte à vista no beiral, calha e testeira. */
export function roof(b, { w, d, h, rise, hex, skin = MAT.telha, over = 0.28, eave = 0.24, thick = 0.1, x = 0, z = 0, gutter = true, barge = WHITE, ridge = 0x6d4536, coping = false }) {
  const half = d / 2 + eave, a = Math.atan2(rise, d / 2), len = half / Math.cos(a), top = h + rise + thick * 0.6, W = w + over * 2;
  for (const s of S) {
    const mid = [top - Math.sin(a) * len / 2, z + s * half / 2];
    b.skin(skin).box(W, thick, len, hex, x, mid[0], mid[1], s * a);
    if (gutter) b.skin(MAT.ferro).cyl(0.055, 0.055, W, 8, IRON, x, top - Math.sin(a) * len - 0.02, z + s * (half + 0.03), 0, 0, P2).rod([x + W / 2 - over - 0.1, top - Math.sin(a) * len - 0.02, z + s * half], [x + W / 2 - over - 0.1, top - Math.sin(a) * len - 0.3, z + s * (d / 2 + 0.06)], 0.035, 0.035, IRON, 7, 1).rod([x + W / 2 - over - 0.1, top - Math.sin(a) * len - 0.3, z + s * (d / 2 + 0.06)], [x + W / 2 - over - 0.1, 0.1, z + s * (d / 2 + 0.06)], 0.035, 0.035, IRON, 7, 1);
    if (barge && !coping) for (const q of S) b.skin(MAT.gasta).box(0.035, 0.2, len, barge, x + q * (W / 2 - 0.01), mid[0] - 0.08, mid[1], s * a);
    if (coping) for (const q of S) b.skin(MAT.gesso).box(0.36, 0.12, len, STONE, x + q * (w / 2 - 0.1), mid[0] + 0.12, mid[1], s * a);
  }
  if (ridge) { const n = Math.round(W / 0.42); b.skin(MAT.gesso); for (let i = 0; i < n; i++) b.cyl(0.1, 0.1, W / n - 0.012, 8, ridge, x - W / 2 + (i + 0.5) * W / n, top + 0.02, z, 0, 0, P2); }
  return b;
}
/** Chaminé de tijolo com fiadas salientes, rufo de chumbo e vasos de barro. y0 = onde nasce; h = altura visível. */
export function chimney(b, x, y0, z, h, { hex = 0x7d4c3b, skin = MAT.tijolo, pots = 2, w = 0.85, d = 0.5 } = {}) {
  b.skin(skin).box(w, h, d, hex, x, y0 + h / 2, z).box(w + 0.1, 0.09, d + 0.1, hex, x, y0 + h - 0.28, z).box(w + 0.18, 0.1, d + 0.18, hex, x, y0 + h - 0.17, z).box(w + 0.06, 0.12, d + 0.06, hex, x, y0 + h - 0.05, z).skin(MAT.gesso).box(w - 0.06, 0.08, d - 0.06, 0x8b857a, x, y0 + h + 0.03, z);
  for (let i = 0; i < pots; i++) b.turn([[0.12, 0], [0.105, 0.06], [0.095, 0.4], [0.12, 0.42], [0.12, 0.47], [0.085, 0.47], [0.08, 0.3]], 12, 0x9a5f45, x + (i - (pots - 1) / 2) * 0.32, y0 + h + 0.05, z);
  return b;
}
/** Casa simples: quatro paredes, alicerce e telhado. front/back = vãos [x, y, w, h, arco, 'p' se porta]; side = [esquerda, direita]. */
export function block(b, own, { w, d, h, rise, hex, skin, front = [], back = [], left = [], right = [], win = {}, dr = {}, plinth = 0x857b6a, roofing = {}, x = 0, z = 0 }) {
  b.inside(x, 0, z, 0, 1, b => {
    const faces = [[front, w, 0, d / 2, 0, 0], [back, w, 0, -d / 2, Math.PI, 0], [right, d - 0.02, w / 2, 0, P2, rise], [left, d - 0.02, -w / 2, 0, -P2, rise]];
    for (const [holes, len, fx, fz, turn, gable] of faces) b.inside(fx, 0, fz, turn, 1, b => {
      wall(b, len, h, holes, hex, skin, { rise: gable });
      for (const q of holes) (q[5] ? door : sash)(b, own, q, q[5] ? dr : win);
    });
    if (plinth) b.skin(MAT.pedra).box(w + 0.1, 0.9, d + 0.1, plinth, 0, -0.18, 0);
    b.skin(MAT.carvao).box(w - 0.7, h - 0.4, d - 0.7, 0x14110f, 0, h / 2, 0); // interior escuro: não se vê através da casa
    if (roofing) roof(b, { w, d, h, rise, ...roofing });
  });
  return b.skin();
}
/** Cerca de estacas ou muro baixo de pedra, em linha ao longo de x. */
export function paling(b, own, x0, x1, z, { hex = WHITE, h = 0.95 } = {}) {
  const n = Math.round((x1 - x0) / 0.15); b.skin(MAT.gasta);
  for (let i = 0; i <= n; i++) b.box(0.07, h * (0.96 + own() * 0.06), 0.02, vary(own, hex, 0.1), x0 + (x1 - x0) * i / n, h / 2, z, 0, 0, (own() - 0.5) * 0.04);
  for (const y of [0.25, 0.72]) b.box(x1 - x0, 0.06, 0.035, hex, (x0 + x1) / 2, h * y, z - 0.03);
  return b;
}
export function stoneWall(b, own, x0, x1, z, h = 0.8) {
  b.skin(MAT.pedra).box(x1 - x0, h + 0.4, 0.4, 0x8a8170, (x0 + x1) / 2, h / 2 - 0.2, z).skin(MAT.gesso);
  const n = Math.max(1, Math.round((x1 - x0) / 0.3)); for (let i = 0; i < n; i++) b.box((x1 - x0) / n - 0.02, 0.2 + own() * 0.08, 0.36, vary(own, 0x8f8675, 0.2), x0 + (i + 0.5) * (x1 - x0) / n, h + 0.06, z, 0, (own() - 0.5) * 0.1, (own() - 0.5) * 0.16);
  return b;
}
/** Folhagem miúda: trepadeira, sebe, canteiro. Lascas chatas, não bolinhas. */
export function leaves(b, own, n, at, { hex = 0x4a5530, size = 0.16, k = 0.4 } = {}) {
  b.skin(MAT.folha); for (let i = 0; i < n; i++) { const [x, y, z] = at(own(), own(), own()); b.egg(size * (0.7 + own() * 0.6), size * 0.55, size * (0.7 + own() * 0.6), vary(own, hex, k), x, y, z, own() * 2, own() * 3, own() * 2, 0); }
  return b.skin();
}
export function bench(b, x, y, z, turn = 0, w = 1.9) { // origem e medidas do jogo: sai na escala do mapa
  return b.inside(x, y, z, turn, K, b => {
    const L = w / K; b.skin(MAT.madeira);
    for (let i = 0; i < 4; i++) b.box(L, 0.03, 0.09, 0x6b5138, 0, 0.45, 0.17 - i * 0.11); for (let i = 0; i < 3; i++) b.box(L, 0.085, 0.028, 0x6b5138, 0, 0.6 + i * 0.13, -0.24 - i * 0.03, -0.2);
    b.skin(MAT.ferro); for (const s of S) { const q = s * (L / 2 - 0.2); b.pipe([[q, 0, 0.24], [q, 0.43, 0.2], [q, 0.43, -0.22], [q, 0.98, -0.34]], 0.022, IRON, 6).rod([q, 0, -0.32], [q, 0.43, -0.2], 0.022, 0.022, IRON, 6, 1).pipe([[q, 0.43, 0.18], [q, 0.66, 0.18], [q, 0.68, -0.26]], 0.017, IRON, 6); }
  });
}
export function crate(b, x, y, z, s = 0.8, turn = 0) {
  return b.inside(x, y, z, turn, s * 0.92, b => {
    b.skin(MAT.madeira).box(0.9, 0.9, 0.9, 0x6f5a42, 0, 0.47, 0); for (let i = 0; i < 5; i++) for (const q of S) b.box(0.98, 0.165, 0.03, [0x86704f, 0x7a6547, 0x8f7958][(i + (q > 0)) % 3], 0, 0.12 + i * 0.178, q * 0.47).box(0.03, 0.165, 0.94, [0x7a6547, 0x86704f, 0x8f7958][i % 3], q * 0.475, 0.12 + i * 0.178, 0).box(0.98, 0.03, 0.18, 0x86704f, 0, 0.93, -0.4 + i * 0.2);
    for (const u of S) for (const v of S) b.box(0.1, 0.94, 0.025, 0x6b563c, u * 0.42, 0.47, v * 0.497);
  });
}
export function barrel(b, x, y, z, s = 1) {
  return b.inside(x, y, z, 0, s * 0.92, b => {
    b.skin(MAT.madeira).turn([[0.27, 0], [0.31, 0.2], [0.33, 0.44], [0.31, 0.68], [0.27, 0.88], [0.245, 0.88], [0.245, 0.84], [0.001, 0.84]], 18, 0x6a5038, 0, 0, 0).skin(MAT.ferro);
    for (const [h, r] of [[0.06, 0.29], [0.24, 0.322], [0.6, 0.322], [0.79, 0.291]]) b.turn([[r, 0], [r + 0.008, 0.004], [r + 0.008, 0.044], [r, 0.048]], 18, 0x3a3634, 0, h, 0);
  });
}
/** Lampião de rua a gás: base de ferro fundido, fuste canelado, travessa e lanterna. 3,4 m. */
export function gasLamp(b, x = 0, y = 0, z = 0, h = 2.75) {
  return b.inside(x, y, z, 0, 1, b => {
    b.skin(MAT.ferro).turn([[0.17, 0], [0.17, 0.08], [0.13, 0.12], [0.12, 0.45], [0.08, 0.52], [0.09, 0.58], [0.055, 0.64], [0.042, h - 0.12], [0.06, h - 0.08], [0.04, h]], 14, 0x2c332f, 0, 0, 0).rod([-0.28, h - 0.35, 0], [0.28, h - 0.35, 0], 0.015, 0.015, 0x2c332f, 6, 1);
    b.skin(MAT.lampada).cyl(0.13, 0.08, 0.3, 4, 0xffe2a0, 0, h + 0.2, 0, 0, Math.PI / 4).skin(MAT.ferro).cyl(0.03, 0.21, 0.13, 4, 0x2c332f, 0, h + 0.43, 0, 0, Math.PI / 4).cyl(0.045, 0.045, 0.1, 8, 0x2c332f, 0, h + 0.54, 0).cyl(0.13, 0.1, 0.03, 4, 0x2c332f, 0, h + 0.03, 0, 0, Math.PI / 4);
    for (const u of S) for (const v of S) b.rod([u * 0.06, h + 0.04, v * 0.06], [u * 0.105, h + 0.37, v * 0.105], 0.009, 0.009, 0x2c332f, 4, 1);
  });
}
/** Viga em treliça de cantoneiras, ao longo de +z. */
export function lattice(b, len, w, hex, w1 = w) {
  b.skin(MAT.gasta); const at = t => w + (w1 - w) * t;
  for (const u of S) for (const v of S) b.rod([u * w / 2, v * w / 2, 0], [u * w1 / 2, v * w1 / 2, len], 0.07, 0.07, hex, 5, 1);
  const n = Math.max(2, Math.round(len / (w * 1.1)));
  for (let i = 0; i < n; i++) for (const u of S) { const s = i % 2 ? 1 : -1, t0 = i / n, t1 = (i + 1) / n, a = at(t0) / 2, c = at(t1) / 2; b.rod([u * a, -s * a, t0 * len], [u * c, s * c, t1 * len], 0.042, 0.042, hex, 4, 1).rod([-s * a, u * a, t0 * len], [s * c, u * c, t1 * len], 0.042, 0.042, hex, 4, 1); }
  return b;
}
export function hook(b, x, y, z, drop) { return b.skin(MAT.aco).rod([x - 0.05, y, z], [x - 0.05, y - drop + 0.4, z], 0.012, 0.012, 0x55524e, 5, 1).rod([x + 0.05, y, z], [x + 0.05, y - drop + 0.4, z], 0.012, 0.012, 0x55524e, 5, 1).skin(MAT.ferro).cyl(0.13, 0.13, 0.08, 14, IRON, x, y - drop + 0.38, z, 0, 0, P2).box(0.11, 0.28, 0.1, IRON, x, y - drop + 0.3, z).pipe([[x, y - drop + 0.16, z], [x, y - drop + 0.02, z + 0.08], [x, y - drop - 0.09, z], [x, y - drop - 0.03, z - 0.09]], 0.026, IRON, 6).skin(); }
