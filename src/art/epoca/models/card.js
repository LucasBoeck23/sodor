// Cartão: como se fazia um prédio de maquete nos anos 30. Parede recortada de cartolina grossa, com o corte à vista;
// telha em tiras dentadas coladas fiada por fiada; zinco ondulado; vidro de celuloide com os caixilhos riscados; letreiro à mão.
// Medidas em metros. A irregularidade está na geometria: cada parede e cada telhado sai um pouco torto.
import * as T from '../../../../vendor/three.min.js';
import { MAT, P2, plate, polygon } from '../../miniature_realism/models/kit.js';
import { S, IRON, vary } from '../../realista/models/building.js';

export const CREAM = 0xd9cba0, BUFF = 0xc2a467, BROWN = 0x5a3b26, GREEN = 0x3f5a45, OCHRE = 0xb08d4e, FLINT = 0x9b9079, GREY = 0x595a58, RUST = 0x7a5a45, RED = 0x8c3b2a, EDGE = 0xcdbf9d, DARK = 0x14110f;
export const pick = (r, list) => list[r() * list.length | 0];
const cache = new Map(), once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
const glass = own => 0x2a3800 | (own() * 255 | 0); // cada janela acende na sua hora
const noise = (i, j) => { const q = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return q - Math.floor(q) - 0.5; };

function mesh(pos, nor, idx, thick) {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  if (thick) g.userData.thick = thick; // de longe some a telha e fica a base lisa
  return g;
}
/** Caixa que afina para cima: chaminé, pilar, torre. Base em y = 0. */
export const taper = (w, d, h, k = 0.85) => once('t' + [w, d, h, k], () => {
  const g = new T.BoxGeometry(w, h, d).translate(0, h / 2, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > h / 2) p.setXYZ(i, p.getX(i) * k, h, p.getZ(i) * k);
  g.computeVertexNormals(); return g;
});
/** Parede de cartão, face em z = 0. holes = [[x, base, largura, altura, arco (1 = abatido, 2 = pleno), porta?], ...] */
export function sheet(b, w, h, holes, hex, skin, { rise = 0, thick = 0.18, seed = 1 } = {}) {
  return b.skin(skin).add(once('p' + JSON.stringify([w, h, holes, rise, thick, seed]), () => {
    const j = i => noise(seed, i) * 0.07, s = polygon(rise ? [[-w / 2, -0.35], [w / 2, -0.35], [w / 2 + j(1), h], [j(2), h + rise], [-w / 2 + j(3), h]] : [[-w / 2, -0.35], [w / 2, -0.35], [w / 2 + j(1), h], [-w / 2 + j(3), h]]);
    for (const [x, y, ow, oh, arch] of holes) { const p = new T.Path(), a = x - ow / 2, c = x + ow / 2; p.moveTo(a, y); p.lineTo(a, y + oh); if (arch === 2) p.absarc(x, y + oh, ow / 2, Math.PI, 0, true); else if (arch) p.quadraticCurveTo(x, y + oh + ow * 0.3, c, y + oh); else p.lineTo(c, y + oh); p.lineTo(c, y); p.lineTo(a, y); s.holes.push(p); }
    return new T.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -thick);
  }), hex);
}
/** Janela: celuloide colado por trás do recorte, caixilho fino e um peitoril de tira. bars = [colunas, linhas]. */
export function pane(b, own, [x, y, w, h, arch], { paint = CREAM, bars = [2, 3], sill = EDGE, curtain = 0.55, trim = 0 } = {}) {
  const H = h + (arch === 2 ? w / 2 : arch ? w * 0.15 : 0), q = 0.045;
  b.skin(MAT.vidro).box(w + 0.1, H + 0.06, 0.012, glass(own), x, y + H / 2, -0.17).skin(MAT.gasta);
  for (const s of S) b.box(q, H, 0.05, paint, x + s * (w / 2 - q / 2), y + H / 2, -0.12); for (const v of [y + q / 2, y + h - q / 2]) b.box(w, q, 0.05, paint, x, v, -0.12);
  for (let i = 1; i < bars[0]; i++) b.box(0.028, H, 0.03, paint, x - w / 2 + w * i / bars[0], y + H / 2, -0.13); for (let i = 1; i < bars[1]; i++) b.box(w, 0.028, 0.03, paint, x, y + h * i / bars[1], -0.13);
  if (own() < curtain) for (const s of S) b.skin(MAT.couro).box(w * 0.22, H * 0.92, 0.01, 0xb9ab86, x + s * w * 0.36, y + H / 2, -0.155);
  if (sill) b.skin(MAT.figura).box(w + 0.24, 0.09, 0.14, sill, x, y - 0.05, 0.02, 0, 0, (own() - 0.5) * 0.03);
  if (trim) { b.skin(MAT.gasta).box(w + 0.3, 0.13, 0.05, trim, x, y + h + 0.07, 0.015); for (const s of S) b.box(0.12, h, 0.05, trim, x + s * (w / 2 + 0.07), y + h / 2, 0.015); }
  return b;
}
/** Porta de cartão riscado em tábuas, pintada, com batente em tira. */
export function gate(b, own, [x, y, w, h, arch], { paint = GREEN, frame = CREAM, light = 0.35, step = true } = {}) {
  const top = h - light; b.skin(MAT.tabua).box(w + 0.06, top + (arch === 2 && !light ? w / 2 : 0), 0.05, paint, x, y + (top + (arch === 2 && !light ? w / 2 : 0)) / 2, -0.14);
  if (light) b.skin(MAT.vidro).box(w, light + (arch ? w * 0.15 : 0), 0.012, glass(own), x, y + top + light / 2, -0.15).skin(MAT.gasta).box(w, 0.06, 0.07, frame, x, y + top, -0.12);
  b.skin(MAT.gasta); for (const s of S) b.box(0.07, h, 0.09, frame, x + s * (w / 2 - 0.02), y + h / 2, -0.08);
  b.skin(MAT.latao).ball(0.04, 0xa07a38, x + w * 0.33, y + 1, -0.09, 0); if (step) b.skin(MAT.gesso).box(w + 0.35, 0.16, 0.5, EDGE, x, y - 0.06, 0.18);
  return b;
}
/** Tiras de telha: w0 no beiral, w1 na cumeeira, len de água. shade = qual dos três tons desta telha. Nasce na cumeeira e desce para +z. */
const tiles = (w0, w1, len, shade, seed) => once('c' + [w0, w1, len, shade, seed], () => {
  const pos = [], nor = [], idx = [], C = Math.max(2, Math.round(len / 0.36));
  for (let c = 0; c < C; c++) {
    const w = w1 + (w0 - w1) * (c + 0.75) / C, n = Math.max(1, Math.round(w / 0.36)), off = c % 2 ? 0.5 : 0;
    for (let i = 0; i < n + (off ? 1 : 0); i++) {
      if (Math.floor((noise(c * 31 + seed, i) + 0.5) * 3) !== shade) continue;
      const u0 = Math.max(0, (i - off) / n), u1 = Math.min(1, (i + 1 - off) / n), x0 = (u0 - 0.5) * w, x1 = (u1 - 0.5) * w - 0.018, sway = 0.09 * ((u0 + u1 - 1) ** 2);
      const z0 = Math.max(0, c * len / C - 0.05), z1 = (c + 1) * len / C + 0.02 + noise(i, c + seed) * 0.07, hi = 0.075 + noise(i + 9, c) * 0.03 + sway, up = 0.02 + sway, a = pos.length / 3;
      pos.push(x0, up, z0, x0, hi, z1, x1, hi, z1, x1, up, z0, x0, hi - 0.06, z1, x1, hi - 0.06, z1, x1, hi, z1, x0, hi, z1);
      nor.push(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1); idx.push(a, a + 1, a + 2, a, a + 2, a + 3, a + 4, a + 5, a + 6, a + 4, a + 6, a + 7);
    }
  }
  if (!idx.length) return tiles(w0, w1, len, (shade + 1) % 3, seed);
  return mesh(pos, nor, idx, 0.09);
});
/** Zinco ondulado em chapas de 0,8 m, remontadas. */
const waves = (w0, w1, len) => once('z' + [w0, w1, len], () => {
  const pos = [], nor = [], idx = [], n = Math.round(w0 / 0.045);
  for (let i = 0; i <= n; i++) { const x = (i / n - 0.5) * w0, f = x / 0.18 * Math.PI * 2, y = 0.045 + 0.028 * Math.sin(f) + (Math.floor((x + w0 / 2) / 0.8) % 2 ? 0.012 : 0), nx = -Math.cos(f) * 0.7, l = Math.hypot(nx, 1), k = w0 > w1 ? Math.max(0, (Math.abs(x) - w1 / 2) / ((w0 - w1) / 2)) * len : 0; pos.push(x, y, k, x, y, len); nor.push(nx / l, 1 / l, 0, nx / l, 1 / l, 0); if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); } }
  return mesh(pos, nor, idx, 0.14);
});
const base = (w0, w1, len) => once('b' + [w0, w1, len], () => plate(polygon([[-w1 / 2, 0], [w1 / 2, 0], [w0 / 2, -len], [-w0 / 2, -len]]), 0.09, 0).rotateX(-P2).translate(0, -0.045, 0));
/** Uma água de telhado. (x, y, z) = meio da cumeeira; a = inclinação; turn = para onde ela desce. */
export function slope(b, x, y, z, turn, a, w0, w1, len, hex, { zinc = false, seed = 1 } = {}) {
  const f = q => +q.toFixed(3); [w0, w1, len] = [f(w0), f(w1), f(len)];
  return b.inside(x, y, z, turn, 1, b => {
    b.skin(zinc ? MAT.gasta : MAT.figura).add(base(w0, w1, len), hex, 0, 0, 0, a);
    if (zinc) b.add(waves(w0, w1, len), hex, 0, 0, 0, a); else [1, 0.84, 1.17].forEach((k, i) => b.add(tiles(w0, w1, len, i, seed % 4), tone(hex, k), 0, 0, 0, a));
  });
}
export const tone = (hex, k) => [16, 8, 0].reduce((h, s) => h | Math.min(255, Math.round((hex >> s & 255) * k)) << s, 0);
/** Telhado completo, cumeeira em x. hip = quanto as pontas tombam: 0 empena, 1 quatro águas. */
export function roof(b, { w, d, h, rise, hex = GREY, over = 0.3, eave = 0.32, x = 0, z = 0, hip = 0, zinc = false, barge = BUFF, ridge = 0x77736a, seed = 1 }) {
  const run = d / 2 + eave, a = Math.atan2(rise, d / 2), len = run / Math.cos(a), top = h + rise + 0.07, W = w + over * 2, inset = run * hip, w1 = Math.max(0.05, W - inset * 2);
  for (const s of S) slope(b, x, top, z, s > 0 ? 0 : Math.PI, a, W, w1, len, hex, { zinc, seed: seed + s });
  const fall = Math.tan(a) * run;
  if (hip) for (const s of S) { const q = Math.atan2(fall, inset); slope(b, x + s * w1 / 2, top, z, s * P2, q, run * 2, 0.05, inset / Math.cos(q), hex, { zinc, seed: seed + 2 }); b.skin(MAT.figura); for (const v of S) b.rod([x + s * w1 / 2, top + 0.09, z], [x + s * W / 2, top - fall + 0.1, z + v * run], 0.075, 0.075, ridge, 5, 1); }
  b.skin(MAT.figura); for (const s of S) b.box(w1 + 0.04, 0.035, 0.26, ridge, x, top + 0.09 - Math.sin(a) * 0.1, z + s * 0.1, s * a);
  if (!hip && barge) for (const s of S) for (const q of S) b.skin(MAT.gasta).box(0.06, 0.24, len, barge, x + q * (W / 2), top - Math.sin(a) * len / 2 - 0.02, z + s * run / 2, s * a);
  return b;
}
/** Chaminé alta, que afina, com cinta e vasos tortos. y0 = onde nasce. */
export function stack(b, own, x, y0, z, h, { hex = OCHRE, skin = MAT.tijolo, pots = 2, w = 0.95, d = 0.6 } = {}) {
  b.inside(x, y0, z, (own() - 0.5) * 0.08, 1, b => {
    b.skin(skin).add(taper(w, d, h, 0.84), hex).box(w * 0.84 + 0.2, 0.13, d * 0.84 + 0.2, hex, 0, h - 0.28, 0).box(w * 0.84 + 0.1, 0.12, d * 0.84 + 0.1, tone(hex, 0.8), 0, h, 0).skin(MAT.figura);
    for (let i = 0; i < pots; i++) b.cyl(0.085, 0.12, 0.5 + own() * 0.15, 9, vary(own, 0xa5623f, 0.25), (i - (pots - 1) / 2) * 0.34, h + 0.27, 0, (own() - 0.5) * 0.12, 0, (own() - 0.5) * 0.12);
  }); return b;
}
/** Casa de quatro cartões. A frente e os fundos passam por fora dos lados: vê-se a espessura na quina. */
export function shell(b, own, { w, d, h, rise = 0, hex, skin, side = skin, sideHex = hex, front = [], back = [], left = [], right = [], win = {}, dr = {}, skirt = 0, top = {}, x = 0, z = 0, y = 0 }) {
  const seed = own() * 3 | 0;
  b.inside(x, y, z, (own() - 0.5) * 0.02, 1, b => {
    for (const [holes, len, fx, fz, turn, up, c, m] of [[front, w + 0.1, 0, d / 2, 0, 0, hex, skin], [back, w + 0.1, 0, -d / 2, Math.PI, 0, hex, skin], [right, d - 0.1, w / 2, 0, P2, rise, sideHex, side], [left, d - 0.1, -w / 2, 0, -P2, rise, sideHex, side]])
      b.inside(fx, 0, fz, turn, 1, b => { sheet(b, len, h, holes, c, m, { rise: top?.hip ? 0 : up, seed }); for (const q of holes) (q[5] ? gate : pane)(b, own, q, q[5] ? dr : win); });
    if (skirt) b.skin(MAT.pedra).box(w + 0.22, 0.75, d + 0.14, skirt, 0, 0.02, 0);
    b.skin(MAT.carvao).box(w - 0.6, h - 0.2, d - 0.6, DARK, 0, h / 2, 0);
    if (top) roof(b, { w, d, h, rise, seed, ...top });
  });
  return b.skin();
}
/** Letras de traço, como as pintadas à mão. Pontos numa grade 2 x 4. */
const TYPE = { A: '00042420 0222', B: '000414231202 12211000', C: '24040020', D: '00041423211000', E: '24040020 0212', F: '240400 0212', G: '240400202212', H: '0004 2024 0222', I: '1014', J: '24201001', L: '040020', M: '0004122420', N: '00042024', O: '0004242000', P: '0004242202', R: '0004242202 1220', S: '240402222000', T: '0424 1014', U: '04002024', V: '041024', Z: '04240020' };
export function letters(b, text, x, y, z, h, hex) {
  const u = h / 4, step = u * 3.1, x0 = x - (text.length * step - u * 1.1) / 2; b.skin(MAT.figura);
  [...text].forEach((c, i) => { for (const line of (TYPE[c] ?? '').split(' ')) for (let k = 0; k + 3 < line.length; k += 2) { const [ax, ay, cx, cy] = [...line.slice(k, k + 4)].map(Number), dx = cx - ax, dy = cy - ay; b.box(Math.hypot(dx, dy) * u + u * 0.6, u * 0.75, 0.012, hex, x0 + i * step + (ax + cx) / 2 * u, y + (ay + cy) / 2 * u, z, 0, 0, Math.atan2(dy, dx)); } });
  return b;
}
/** Placa esmaltada de anúncio, de marca inventada. */
export const ADS = [['CHA', 0x2f4f6b, 0xe0d6b0], ['SABOL', 0xc99a2e, 0x7a2418], ['BRILO', 0x7a2418, 0xe6d9a8], ['TINTAS', 0x33553f, 0xe0d6b0], ['FAROL', 0xd9cba0, 0x23303d]];
export function advert(b, x, y, z, k, h = 0.62) { const [t, back, ink] = ADS[k % ADS.length], w = t.length * h * 0.42 + h * 0.4; b.skin(MAT.figura).box(w, h, 0.035, back, x, y, z); return letters(b, t, x, y - h * 0.25, z + 0.024, h * 0.5, ink); }
/** Lambrequim de meias-luas, ao longo de x; topo em y. */
export function valance(b, len, x, y, z, hex) {
  return b.skin(MAT.figura).add(once('l' + len, () => { const n = Math.round(len / 0.3), q = len / n, s = new T.Shape(); s.moveTo(-len / 2, 0); s.lineTo(-len / 2, -0.24); for (let i = 0; i < n; i++) s.quadraticCurveTo(-len / 2 + (i + 0.5) * q, -0.52, -len / 2 + (i + 1) * q, -0.24); s.lineTo(len / 2, 0); return new T.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false, curveSegments: 3 }); }), hex, x, y, z);
}
export const post = (b, x, y, z, h, hex, t = 0.14) => b.skin(MAT.gasta).box(t, h, t, hex, x, y + h / 2, z);
/** Lampião de arame com globo de conta de vidro. */
export function beadLamp(b, x, y, z, h = 3) { return b.skin(MAT.gasta).cyl(0.045, 0.07, h, 7, GREEN, x, y + h / 2, z).cyl(0.13, 0.16, 0.18, 8, GREEN, x, y + 0.09, z).rod([x - 0.24, y + h - 0.3, z], [x + 0.24, y + h - 0.3, z], 0.02, 0.02, GREEN, 5, 1).skin(MAT.lampada).ball(0.17, 0xffe2a0, x, y + h + 0.14, z, 1).skin(MAT.ferro).cyl(0.03, 0.2, 0.1, 9, IRON, x, y + h + 0.32, z); }
