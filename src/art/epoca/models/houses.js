// Casinhas de cartão, como as do Madder Valley: pedra de sílex e tijolo ocre pintados à mão, telhado que cede no meio,
// chaminés altas demais e jardim de bucha. Modelo e terreno saem do mesmo sorteio dos outros estilos.
import { Bag, rng } from '../../../engine/geo.js';
import { house as original } from '../../../components/houses.js';
import { MAT, P2 } from '../../miniature_realism/models/kit.js';
import { S, vary, metres, paling, leaves, crate, barrel } from '../../realista/models/building.js';
import { K } from '../../realista/scale.js';
import { CREAM, BUFF, BROWN, GREEN, OCHRE, FLINT, GREY, RUST, RED, EDGE, DARK, pick, shell, roof, slope, stack, sheet, pane, post, letters, advert } from './card.js';

const TILE = [0x7d4a35, 0x6b4636, 0x5d5a55, 0x84573a], STUCCO = [0xc9a95e, 0xc7b58a, 0xbd9468, 0xb9b49a], PAINT = [GREEN, BROWN, 0x3d4f60, RED], BRICK = [OCHRE, 0xa27a48, 0x9a6446];
const W = (x, y = 0.95, w = 0.95, h = 1.15, arch = 0) => [x, y, w, h, arch], D = (x, w = 0.95, h = 2.1, arch = 0) => [x, 0.1, w, h, arch, 1];

/** Jardim: caminho de areia, cerca de palitos ou sebe de bucha, tufos com flor. z = fachada. */
function garden(b, own, w, z, at) {
  b.skin(MAT.brita).box(0.95, 0.06, 2.4, 0xa9956a, at, 0.03, z + 1.2); const f = z + 2.45;
  for (const s of S) {
    const a = s < 0 ? -w / 2 : at + 0.6, c = s < 0 ? at - 0.6 : w / 2, L = c - a; if (L < 0.3) continue;
    if (w % 1 > 0.4) paling(b, own, a, c, f, { hex: CREAM, h: 0.9 }); else leaves(b, own, Math.round(L * 16), (u, v, t) => [a + u * L, 0.1 + v * 0.65, f + (t - 0.5) * 0.35], { hex: 0x4c5429, size: 0.17 });
    leaves(b, own, Math.round(L * 6), (u, v, t) => [a + u * L, 0.1 + v * 0.25, z + 0.3 + t * 0.6], { hex: 0x5c6130, size: 0.17 });
    b.skin(MAT.figura); for (let i = 0; i < L * 4; i++) b.ball(0.055, pick(own, [RED, 0xd1a93c, CREAM, 0x7d5b86]), a + own() * L, 0.32 + own() * 0.12, z + 0.3 + own() * 0.6, 0);
  }
  b.skin();
}
const KINDS = [
  /** Chalé de sílex: a água de trás desce até perto do chão; trapeiras e alpendre na frente. */
  (b, own) => {
    const tile = pick(own, TILE), w = 6.2, d = 4.4, h = 2.65, rise = 2.5, z = -0.3, F = z + d / 2, o = { hex: FLINT, skin: MAT.pedra, win: { bars: [3, 2], trim: 0xa06a45 } };
    shell(b, own, { ...o, w, d, h, rise, z, front: [D(0.2), W(-1.8), W(2.0)], left: [W(0, 3.1, 0.7, 0.8)], right: [W(0.7), W(0, 3.1, 0.7, 0.8)], dr: { paint: pick(own, PAINT), light: 0 }, top: { hex: tile } });
    b.inside(0, 0, z - d / 2 - 0.7, 0, 1, b => { b.skin(MAT.pedra).box(w - 0.4, 2.3, 1.5, FLINT, 0, 0.75, 0); slope(b, 0, 2.72, 0.75, Math.PI, 0.5, w, w, 1.95, tile, { seed: 3 }); });
    for (const x of [-1.8, 1.9]) b.inside(x, 2.75, F - 0.15, 0, 1, b => { sheet(b, 1.3, 1.1, [W(0, 0.2, 0.8, 0.8)], CREAM, MAT.reboco, { rise: 0.55, thick: 0.9 }); b.inside(0, 0, 0.08, 0, 1, b => pane(b, own, W(0, 0.2, 0.8, 0.8), { bars: [2, 2] })); b.inside(0, 0, -0.75, P2, 1, b => roof(b, { w: 1.7, d: 1.3, h: 1.1, rise: 0.55, hex: tile, over: 0.05, eave: 0.15 })); });
    for (const s of S) post(b, 0.2 + s * 0.65, 0, F + 0.95, 2.1, CREAM, 0.1); b.inside(0.2, 0, F + 0.5, P2, 1, b => roof(b, { w: 1.05, d: 1.4, h: 2.1, rise: 0.6, hex: tile, over: 0.08, eave: 0.14 }));
    stack(b, own, -w / 2 + 0.3, h + 0.6, z, 3.4, { hex: FLINT, skin: MAT.pedra }); garden(b, own, w, F + 0.3, 0.2);
  },
  /** Par de casas de tijolo ocre, com a chaminé dividida no meio e a lavanderia de zinco atrás. */
  (b, own) => {
    const hex = pick(own, BRICK), w = 6.6, d = 4.5, h = 4.7, z = -0.2, F = z + d / 2, up = [-2.3, 2.3].map(x => W(x, 3.05, 0.95, 1.2));
    shell(b, own, { w, d, h, rise: 1.8, z, hex, skin: MAT.tijolo, front: [D(-0.75, 0.9, 2.2, 1), D(0.75, 0.9, 2.2, 1), W(-2.3, 0.9, 1.15, 1.3, 1), W(2.3, 0.9, 1.15, 1.3, 1), ...up], back: up, left: [W(0, 3.05)], right: [W(0, 3.05)], dr: { paint: pick(own, PAINT) }, top: { hex: pick(own, [GREY, 0x7d4a35]), barge: CREAM } });
    b.skin(MAT.figura).box(w + 0.2, 0.16, 0.08, EDGE, 0, 2.72, F + 0.03); b.inside(0, 0, F + 0.02, 0, 1, b => slope(b, 0, 2.7, 0, 0, 0.35, 2.7, 2.7, 0.85, GREY, { seed: 2 })); for (const s of S) b.skin(MAT.gasta).rod([s * 1.2, 1.95, F], [s * 1.2, 2.4, F + 0.65], 0.04, 0.04, CREAM, 5, 1);
    b.inside(0, 0, z - d / 2 - 0.75, 0, 1, b => { b.skin(MAT.tabua).box(3.6, 2.2, 1.5, BROWN, 0, 0.9, 0); slope(b, 0, 2.5, 0.75, Math.PI, 0.28, 3.9, 3.9, 1.75, RUST, { zinc: true }); });
    stack(b, own, 0, h + 1, z, 2.5, { hex, pots: 4, w: 1.6 }); garden(b, own, w, F + 0.1, -0.75);
  },
  /** Vila de reboco amarelo: quatro águas, janelas em arco e varanda de postes finos. */
  (b, own) => {
    const hex = pick(own, STUCCO), w = 6.2, d = 4.8, h = 4.6, z = -0.6, F = z + d / 2, trim = { win: { bars: [2, 3], trim: 0 }, dr: { paint: pick(own, PAINT) } }, A = (x, y) => W(x, y, 0.85, 1.05, 2);
    shell(b, own, { ...trim, w, d, h, rise: 1.6, z, hex, skin: MAT.reboco, front: [D(0, 1.05, 2.2), A(-1.9, 0.9), A(1.9, 0.9), A(-1.9, 3), A(0, 3), A(1.9, 3)], back: [A(-1.6, 0.9), A(1.6, 0.9), A(-1.6, 3), A(1.6, 3)], left: [A(0, 0.9), A(0, 3)], right: [A(0, 0.9), A(0, 3)], top: { hex: pick(own, TILE), hip: 0.8, over: 0.4, eave: 0.4 } });
    b.skin(MAT.figura); for (const s of S) for (let i = 0; i < 10; i++) b.box(i % 2 ? 0.28 : 0.42, 0.42, 0.06, EDGE, s * (w / 2 - 0.12), 0.3 + i * 0.45, F + 0.03);
    b.skin(MAT.madeira).box(w - 0.4, 0.14, 1.3, 0x8a7350, 0, 0.1, F + 0.65); slope(b, 0, 2.95, F, 0, 0.3, w, w - 0.2, 1.5, 0x4f6a5c, { zinc: true }); for (const x of [-2.75, -1, 1, 2.75]) post(b, x, 0, F + 1.2, 2.5, CREAM, 0.09);
    stack(b, own, -1.9, h + 0.9, z - 0.4, 2.0, { hex: 0x9a6446 }); stack(b, own, 2.1, h + 0.7, z - 0.4, 2.1, { hex: 0x9a6446, pots: 1, w: 0.7 }); garden(b, own, w, F + 0.6, 0);
  },
  /** Venda: telhado caído, frente de madeira pintada com letreiro, toldo e anúncios na empena. */
  (b, own) => {
    const hex = pick(own, BRICK), paint = pick(own, PAINT), w = 6, d = 4.9, h = 4.9, z = -0.1, F = z + d / 2, U = x => W(x, 3.35, 0.95, 1.15);
    shell(b, own, { w, d, h, rise: 1.75, z, hex, skin: MAT.tijolo, front: [U(-1.8), U(0), U(1.8), [0, 0.1, 0.95, 2.3, 0, 1]], back: [W(-1.6), W(1.6), U(-1.6), U(1.6)], left: [U(-1)], right: [U(-1)], dr: { paint }, top: { hex: pick(own, TILE), hip: 0.45 } });
    for (const s of S) { b.skin(MAT.vitrine).box(2.0, 1.7, 0.03, 0x31433f, s * 1.72, 1.5, F + 0.08).skin(MAT.gasta).box(2.2, 0.66, 0.16, paint, s * 1.72, 0.33, F + 0.09); for (const x of [-1, -0.34, 0.34, 1]) b.box(0.06, 1.75, 0.07, CREAM, s * 1.72 + x, 1.5, F + 0.1); }
    b.skin(MAT.gasta).box(w + 0.1, 0.62, 0.22, paint, 0, 2.7, F + 0.1); letters(b, pick(own, ['MERCEARIA', 'PADARIA', 'ARMAZEM']), 0, 2.54, F + 0.225, 0.33, CREAM);
    b.inside(0, 0, F + 0.18, 0, 1, b => { for (let i = 0; i < 12; i++) b.skin(MAT.figura).box(w / 12, 0.03, 1.15, i % 2 ? CREAM : paint, -w / 2 + (i + 0.5) * w / 12, 2.12, 0.55, 0.42); }); for (const s of S) b.skin(MAT.ferro).rod([s * 2.9, 0, F + 1.2], [s * 2.9, 1.92, F + 1.2], 0.025, 0.025, 0x3a3634, 5, 1);
    for (const s of S) b.inside(s * (w / 2), 0, z, s * P2, 1, b => { advert(b, s * 0.9, 3.1, 0.03, own() * 5 | 0, 1.1); advert(b, -s * 0.8, 1.6, 0.03, own() * 5 | 0, 0.7); });
    crate(b, 2.5, 0, F + 0.75, 0.6, 0.3); crate(b, 1.8, 0, F + 0.7, 0.5, -0.2); barrel(b, -2.4, 0, F + 0.75, 0.85); stack(b, own, w / 2 - 0.9, h + 0.5, z, 2.6, { hex });
  },
  /** Taberna: térreo de pedra, andar rebocado em balanço com sarrafos pintados e a tabuleta na rua. */
  (b, own) => {
    const w = 5.8, d = 4.3, z = -0.5, F = z + d / 2, beam = 0x4a3a2c, w2 = w + 0.5, d2 = d + 0.6, H = 2.45;
    shell(b, own, { w, d, h: H, z, hex: FLINT, skin: MAT.pedra, front: [D(-0.9, 1, 2), W(1.5, 0.9, 1.6, 1.05), W(-2.2, 0.95, 0.8, 0.95)], back: [W(-1.3), W(1.3)], right: [W(0)], win: { bars: [4, 3], paint: 0x8a6a3c }, dr: { paint: BROWN, light: 0 }, top: null });
    shell(b, own, { y: H + 0.35, w: w2, d: d2, h: 1.95, rise: 2.4, z, hex: pick(own, [CREAM, 0xc9b27a]), skin: MAT.reboco, front: [W(-1.5, 0.55, 1.2, 0.95), W(1.5, 0.55, 1.2, 0.95)], back: [W(0, 0.55, 1.2, 0.95)], left: [W(0, 0.6), W(0, 2.4, 0.6, 0.7)], right: [W(0, 0.6), W(0, 2.4, 0.6, 0.7)], win: { bars: [4, 3], sill: beam }, top: { hex: pick(own, TILE), barge: beam } });
    const strip = (...a) => b.skin(MAT.figura).box(a[0], a[1], a[2], vary(own, beam, 0.2), ...a.slice(3)); b.skin(MAT.madeira).box(w2 + 0.14, 0.3, d2 + 0.14, beam, 0, H + 0.02, z);
    for (const s of S) { const Z = z + s * (d2 / 2 + 0.02); strip(w2 + 0.1, 0.16, 0.05, 0, 4.62, Z); for (const x of [-3.05, -2.3, -0.7, 0, 0.7, 2.3, 3.05]) strip(0.16, 2, 0.05, x, 3.55, Z); for (const q of S) strip(0.13, 1.3, 0.04, q * 2.68, 3.85, Z, 0, 0, q * 0.5); const X = s * (w2 / 2 + 0.02); for (const q of [-2.3, -0.9, 0.9, 2.3]) strip(0.05, 2, 0.16, X, 3.55, z + q); strip(0.05, 0.16, d2, X, 4.62, z); }
    stack(b, own, 1.9, 5.7, z, 2.8, { hex: 0x9a6446, w: 1.1 }); post(b, 2.7, 0, F + 1.9, 3.1, beam, 0.13); b.skin(MAT.figura).box(0.9, 0.06, 0.06, beam, 2.3, 3.0, F + 1.9).box(0.75, 0.85, 0.05, GREEN, 2.2, 2.5, F + 1.9).ball(0.2, 0xd1a93c, 2.2, 2.55, F + 1.92, 1); barrel(b, 0.3, 0, F + 0.7, 0.9); barrel(b, 0.95, 0, F + 0.65, 0.8);
    leaves(b, own, 60, (u, v, t) => [-w / 2 + 0.1 + u * 1.2 * (1 - v * 0.5), v * 2.3, F + 0.05 + t * 0.1], { hex: 0x4c5429, size: 0.16 });
  },
];
/** Casa sorteada. Gasta os mesmos sorteios da original. */
export function house(bag, r, kind = r() * KINDS.length | 0) {
  let first; original(new Bag(), () => { const v = r(); first ??= v; return v; }, kind);
  const own = rng(1 + ((first ?? 0.5) * 1e6 | 0)); own();
  bag.inside(0, 0.08, 0, 0, K * 0.94, b => KINDS[kind](b, own)); bag.skin();
}
house.kinds = KINDS.length;

/** Celeiro de tábuas alcatroadas e zinco enferrujado. */
export const barn = metres(b => {
  const own = rng(77), w = 8.2, d = 5.6, h = 3.1;
  b.inside(0, 0, 0, P2, 1, b => {
    shell(b, own, { w, d, h, rise: 2.7, hex: 0x40362c, skin: MAT.tabua, skirt: FLINT, top: { hex: RUST, zinc: true, barge: 0x40362c, ridge: RUST } });
    for (const s of S) b.inside(0, 0, s * (d / 2 + 0.06), s > 0 ? 0 : Math.PI, 1, b => { b.skin(MAT.carvao).box(2.8, 2.95, 0.05, DARK, 0, 1.45, 0); for (const q of S) b.inside(q * 1.42, 0, 0.05, q * (0.2 + own() * 0.7), 1, b => { b.skin(MAT.tabua).box(1.4, 2.85, 0.06, 0x7a4a34, -q * 0.7, 1.45, 0).skin(MAT.figura); for (const y of [0.45, 2.4]) b.box(1.3, 0.14, 0.04, CREAM, -q * 0.7, y, 0.05); b.box(0.12, 2.2, 0.035, CREAM, -q * 0.7, 1.42, 0.05, 0, 0, q * 0.58); }); });
    for (const s of S) b.skin(MAT.tabua).box(0.05, 1.05, 1.0, 0x7a4a34, s * (w / 2 + 0.03), 4.1, 0);
  });
});
