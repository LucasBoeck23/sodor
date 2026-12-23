// Casas em medida real, das que se veem nas maquetes inglesas: pé-direito baixo, janelas pequenas e fundas, chaminés altas.
// As cores e o modelo saem do mesmo sorteio dos outros estilos; o terreno é o mesmo.
import { Bag } from '../../../engine/geo.js';
import { house as original } from '../../../components/houses.js';
import { rng } from '../../../engine/geo.js';
import { MAT, P2, S, STONE, SLATE, OAK, WHITE, IRON, vary, faded, metres, block, roof, chimney, paling, stoneWall, leaves, wall, sash, door, crate, barrel } from './building.js';
import { K } from '../scale.js';

const PLASTER = [0xcfc6b0, 0xc4b292, 0xb9b8a8, 0xc9b98f, 0xa9ada8, 0xb8a08c, 0xd2cec2], BRICK = [0x7d4c3b, 0x74432f, 0x865644], TILE = [0x744133, 0x67392d, 0x4d5054, 0x7b4c38, 0x57453b], PAINT = [0x35483f, 0x5b2c26, 0x34424f, 0x6b5637, 0x453b33, 0x4a5137], RUBBLE = [0x978c78, 0x8f8674, 0xa0947c];
const pick = (r, list) => list[r() * list.length | 0];

/** Jardim da frente: caminho, muro ou cerca, canteiros irregulares, trepadeira. z = fachada. */
function garden(b, own, w, z, gate = 0) {
  for (let i = 0; i < 6; i++) b.skin(MAT.gesso).box(0.75 + own() * 0.15, 0.05, 0.32, vary(own, 0x8f8778, 0.25), gate + (own() - 0.5) * 0.08, 0.04, z + 0.35 + i * 0.37, 0, (own() - 0.5) * 0.2);
  const f = z + 2.45, draw = own() < 0.5 ? paling : stoneWall;
  draw(b, own, -w / 2, gate - 0.55, f); draw(b, own, gate + 0.55, w / 2, f);
  b.skin(MAT.gasta); for (const s of S) b.box(0.13, 1.15, 0.13, WHITE, gate + s * 0.55, 0.57, f);
  for (const s of S) { const a = s < 0 ? -w / 2 : gate + 0.7, c = s < 0 ? gate - 0.7 : w / 2; b.skin(MAT.brita).box(c - a, 0.1, 0.9, 0x4a3a2c, (a + c) / 2, 0.02, z + 0.5); leaves(b, own, Math.round((c - a) * 9), (u, v, t) => [a + u * (c - a), 0.12 + v * 0.3, z + 0.15 + t * 0.7], { hex: 0x4d5a33, size: 0.13 }); for (let i = 0; i < (c - a) * 4; i++) b.skin(MAT.figura).ball(0.035, [0xa8453c, 0xc9b25a, 0xd8d2c2, 0x7d5b86][own() * 4 | 0], a + own() * (c - a), 0.36 + own() * 0.15, z + 0.2 + own() * 0.6, 0); }
  if (own() < 0.5) { const s = own() < 0.5 ? -1 : 1; leaves(b, own, 70, (u, v, t) => { const y = v * v * 2.6; return [s * (w / 2 - 0.1) - s * u * 1.3 * (1 - y / 4), y + 0.1, z + 0.03 + t * 0.09]; }, { hex: 0x3f4a2a, size: 0.13 }); }
  b.skin();
}
const win = (x, y, w = 0.85, h = 1.1) => [x, y, w, h];
const KINDS = [
  /** Chalé de pedra, com telhado de colmo que desce em ondas sobre as janelas de cima. */
  (b, own, r) => {
    pick(r, PLASTER); pick(r, TILE); const paint = pick(r, PAINT), stone = pick(own, RUBBLE), w = 6.3, d = 4.6, h = 2.75, rise = 2.5, z = -0.6, F = z + d / 2;
    block(b, own, { w, d, h, rise, z, hex: stone, skin: MAT.pedra, front: [[0.35, 0.12, 0.92, 1.95, 0, 1], win(-1.75, 0.95), win(2.05, 0.95)], back: [win(-1.5, 0.95), win(1.4, 0.95)], left: [win(0, 3.05, 0.65, 0.75)], right: [win(0, 3.05, 0.65, 0.75), win(-1.1, 0.95)], win: { bars: [2, 2], lintel: OAK }, dr: { paint, plank: true, light: 0 }, roofing: null });
    const a = Math.atan2(rise, d / 2), len = (d / 2 + 0.55) / Math.cos(a), top = h + rise + 0.32;
    for (const s of S) b.skin(MAT.casca).box(w + 0.7, 0.36, len, 0x7f6c4c, 0, top - Math.sin(a) * len / 2, z + s * (d / 2 + 0.55) / 2, s * a);
    b.cyl(0.24, 0.24, w + 0.74, 12, 0x8a7653, 0, top - 0.02, z, 0, 0, P2); for (let i = 0; i < 15; i++) b.box(0.07, 0.07, 0.5, 0x6d5b3f, -w / 2 - 0.1 + i * 0.465, top + 0.02, z + 0.24, 0.75, 0, i % 2 ? 0.4 : -0.4).box(0.07, 0.07, 0.5, 0x6d5b3f, -w / 2 - 0.1 + i * 0.465, top + 0.02, z - 0.24, -0.75, 0, i % 2 ? 0.4 : -0.4);
    for (const x of [-1.75, 1.75]) b.inside( // trapeira embutida no colmo
      x, 3.05, F + 0.12, 0, 1, b => { wall(b, 1.25, 1.05, [[0, 0.15, 0.75, 0.75]], stone, MAT.pedra, { thick: 1.1 }); sash(b, own, [0, 0.15, 0.75, 0.75], { bars: [2, 2], lintel: OAK }); b.skin(MAT.casca).box(1.75, 0.3, 2.1, 0x7f6c4c, 0, 1.2, -0.62, 0.22); });
    chimney(b, -w / 2 + 0.45, h + 1.3, z, 2.35, { hex: stone, skin: MAT.pedra }); chimney(b, w / 2 - 0.45, h + 1.3, z, 2.2, { hex: 0x7d4c3b, pots: 1, w: 0.6 }); garden(b, own, w, F, 0.35);
  },
  /** Casas geminadas de tijolo, dois andares, vergas em arco. */
  (b, own, r) => {
    pick(r, PLASTER); const tile = pick(r, TILE), paint = pick(r, PAINT); pick(r, TILE); const brick = pick(r, BRICK), w = 6.6, d = 5, h = 4.95, z = -0.5, F = z + d / 2, at = [-2.45, -1.1, 1.1, 2.45];
    block(b, own, { w, d, h, rise: 1.95, z, hex: brick, skin: MAT.tijolo, front: [[-0.62, 0.15, 0.88, 2.2, 1, 1], [0.62, 0.15, 0.88, 2.2, 1, 1], [-2.2, 0.85, 1.05, 1.45, 1], [2.2, 0.85, 1.05, 1.45, 1], [-2.2, 3.2, 0.95, 1.3, 1], [2.2, 3.2, 0.95, 1.3, 1]], back: at.map(x => win(x, 0.95)).concat(at.map(x => win(x, 3.2))), left: [win(0, 3.2)], right: [win(0, 3.2)], dr: { paint }, roofing: { hex: tile } });
    b.skin(MAT.gesso).box(w + 0.05, 0.13, 0.06, STONE, 0, 2.86, F + 0.01).skin(MAT.tijolo); for (let i = 0; i < 26; i++) b.box(0.11, 0.1, 0.1, brick, -w / 2 + 0.13 + i * 0.254, h - 0.13, F + 0.04);
    b.skin(MAT.gasta).box(2.6, 0.07, 0.62, 0x4b4f50, 0, 2.62, F + 0.31, 0.22); for (const x of [-1.2, 0, 1.2]) b.rod([x, 2.1, F + 0.02], [x, 2.52, F + 0.5], 0.03, 0.03, WHITE, 6, 1);
    chimney(b, 0, h + 1.25, z, 1.95, { hex: brick, pots: 4, w: 1.5 }); for (const s of S) chimney(b, s * (w / 2 - 0.4), h + 0.9, z - 0.4, 1.9, { hex: brick, w: 0.55, pots: 1 }); garden(b, own, w, F, 0);
  },
  /** Casa de fazenda em L, de pedra e ardósia, com alpendre. */
  (b, own, r) => {
    pick(r, PLASTER); pick(r, TILE); const paint = pick(r, PAINT), stone = pick(own, RUBBLE), z = -1.1;
    block(b, own, { w: 6.6, d: 4.2, h: 4.3, rise: 1.75, z, hex: stone, skin: MAT.pedra, front: [win(2.4, 0.9), win(2.4, 2.9, 0.8, 0.95), [0.75, 0.12, 0.95, 2.0, 0, 1], win(0.75, 2.9, 0.8, 0.95)], back: [win(-2, 0.9), win(0, 0.9), win(2, 0.9), win(-2, 2.9), win(2, 2.9)], left: [win(0, 2.9)], right: [win(0, 0.9), win(0, 2.9)], win: { bars: [2, 2] }, dr: { paint, plank: true, light: 0 }, roofing: { hex: SLATE, coping: true, over: 0.02, ridge: 0x5b5c5d } });
    b.inside(-1.85, 0, 1.15, P2, 1, b => block(b, own, { w: 3.2, d: 2.9, h: 4.0, rise: 1.45, hex: stone, skin: MAT.pedra, left: [win(0, 0.9, 1.15, 1.2), win(0, 2.85, 0.85, 0.95)], win: { bars: [3, 2] }, roofing: { hex: SLATE, coping: true, over: 0.02, ridge: 0x5b5c5d } }));
    const F = z + 2.1; for (const s of S) b.skin(MAT.madeira).box(0.11, 1.95, 0.11, OAK, 0.75 + s * 0.7, 1.0, F + 1.05); b.inside(0.75, 0, F + 0.55, P2, 1, b => roof(b, { w: 1.15, d: 1.55, h: 2.02, rise: 0.62, hex: SLATE, over: 0.12, eave: 0.14, gutter: false, ridge: 0x5b5c5d }));
    chimney(b, 2.85, 5.0, z, 2.0, { hex: stone, skin: MAT.pedra }); chimney(b, -2.85, 5.0, z, 2.1, { hex: stone, skin: MAT.pedra });
    for (let i = 0; i < 26; i++) b.skin(MAT.casca).cyl(0.08, 0.08, 0.5, 7, vary(own, 0x5d4a38, 0.3), 3.55, 0.1 + (i / 7 | 0) * 0.15, z - 1 + (i % 7) * 0.17, 0, 0, P2); garden(b, own, 6.6, F + 0.5, 0.75);
  },
  /** Venda da vila: vitrine de madeira, letreiro e toldo recolhido. */
  (b, own, r) => {
    const brick = pick(r, BRICK); const tile = pick(r, TILE), paint = pick(r, PAINT), w = 6.2, d = 5, h = 5.2, z = -0.3, F = z + d / 2;
    block(b, own, { w, d, h, rise: 1.7, z, hex: brick, skin: MAT.tijolo, front: [win(-1.9, 3.5, 0.95, 1.3), win(0, 3.5, 0.95, 1.3), win(1.9, 3.5, 0.95, 1.3)], back: [win(-1.6, 0.95), win(1.6, 0.95), win(-1.6, 3.5), win(1.6, 3.5)], left: [win(0, 3.5)], right: [win(0, 3.5)], roofing: { hex: tile } });
    const g = F + 0.16; // frente da loja, saliente
    b.skin(MAT.gasta).box(5.7, 0.62, 0.34, paint, 0, 0.31, F + 0.06).box(5.8, 0.1, 0.62, paint, 0, 3.18, F + 0.2).box(5.7, 0.48, 0.24, paint, 0, 2.88, F + 0.1); for (const x of [-2.8, -0.62, 0.62, 2.8]) b.box(0.18, 2.7, 0.3, paint, x, 1.35, F + 0.1);
    for (const s of S) { b.skin(MAT.vitrine).box(2.0, 1.95, 0.02, 0x31433f, s * 1.71, 1.62, g).skin(MAT.gasta); for (const x of [-0.5, 0, 0.5]) b.box(0.035, 1.95, 0.06, paint, s * 1.71 + x, 1.62, g + 0.01); b.box(2.0, 0.04, 0.06, paint, s * 1.71, 2.1, g + 0.01); }
    door(b, own, [0, 0.12, 1.0, 2.45], { paint, set: F + 0.04 }); b.skin(MAT.latao); const L = 'MERCEARIA'.length; for (let i = 0; i < L; i++) b.box(0.05, 0.2, 0.015, 0xb39653, -1.4 + i * 0.35 - 0.05, 2.88, F + 0.23).box(0.13, 0.035, 0.015, 0xb39653, -1.4 + i * 0.35, 2.88 + (i % 3 - 1) * 0.08, F + 0.23).box(0.045, 0.2, 0.015, 0xb39653, -1.4 + i * 0.35 + (i % 2 ? 0.07 : 0.03), 2.88, F + 0.23);
    b.skin(MAT.couro).cyl(0.09, 0.09, 5.5, 10, 0xb8ae98, 0, 3.05, F + 0.42, 0, 0, P2);
    for (const [x, c] of [[-2.3, 0x8a3a2a], [-1.55, 0x7b7436], [1.5, 0x9c6a2e], [2.25, 0x5d6b38]]) { b.skin(MAT.madeira).box(0.62, 0.06, 0.46, 0x7a6547, x, 0.55, F + 0.62, 0.3).box(0.62, 0.14, 0.03, 0x86704f, x, 0.52, F + 0.86).box(0.5, 0.5, 0.36, 0x6f5a42, x, 0.25, F + 0.58); for (let i = 0; i < 24; i++) b.skin(MAT.figura).ball(0.038, vary(own, c, 0.35), x - 0.25 + (i % 6) * 0.1, 0.62 - (i / 6 | 0) * 0.03, F + 0.47 + (i / 6 | 0) * 0.1, 0); }
    crate(b, 2.95, 0, F + 1.1, 0.7, 0.3); barrel(b, -2.9, 0, F + 1.0, 0.95); chimney(b, -w / 2 + 0.45, h + 0.9, z, 2.0, { hex: brick }); chimney(b, w / 2 - 0.45, h + 0.9, z, 2.0, { hex: brick });
  },
  /** Enxaimel: estrutura de carvalho prateado com o andar de cima em balanço. */
  (b, own, r) => {
    const plaster = pick(r, [0xc9c0aa, 0xc2b391, 0xbcae9c]), tile = pick(r, TILE), w = 5.9, d = 4.5, z = -0.6, F = z + d / 2, W = w + 0.5, D = d + 0.6;
    block(b, own, { w, d, h: 2.45, rise: 0, z, hex: 0x8a4f3c, skin: MAT.tijolo, front: [[-0.9, 0.12, 0.98, 1.95, 0, 1], win(1.4, 0.9, 1.5, 1.05), win(-2.2, 0.95, 0.75, 0.95)], back: [win(-1.4, 0.9), win(1.4, 0.9)], right: [win(0, 0.9)], left: [], win: { bars: [3, 2], lintel: OAK }, dr: { paint: 0x5b4a3a, plank: true, light: 0 }, roofing: null });
    b.inside(0, 2.4, 0, 0, 1, b => block(b, own, { w: W, d: D, h: 2.25, rise: 2.35, z, plinth: 0, hex: plaster, skin: MAT.reboco, front: [win(-1.55, 0.75, 1.1, 0.95), win(1.55, 0.75, 1.1, 0.95)], back: [win(0, 0.75, 1.1, 0.95)], left: [win(0, 0.75, 0.8, 0.95)], right: [win(0, 0.75, 0.8, 0.95), win(0, 2.55, 0.6, 0.7)], win: { bars: [3, 3], lintel: 0, sill: OAK, set: -0.08 }, roofing: { hex: tile, barge: OAK } }));
    const beam = (...a) => b.skin(MAT.madeira).box(a[0], a[1], a[2], vary(own, 0x57493b, 0.25), ...a.slice(3));
    for (const s of S) {
      const Z = z + s * D / 2 + s * 0.012, X = s * W / 2 + s * 0.012;
      for (const y of [2.5, 4.58]) { beam(W + 0.04, 0.2, 0.07, 0, y, Z); beam(0.07, 0.2, D + 0.04, X, y, z); } beam(W, 0.13, 0.05, 0, 3.1, Z); beam(0.05, 0.13, D, X, 3.1, z);
      for (const x of [-W / 2 + 0.1, -2.3, -0.78, 0, 0.78, 2.3, W / 2 - 0.1]) beam(0.17, 2.05, 0.06, x, 3.54, Z); for (const q of [-D / 2 + 0.1, -1.1, 1.1, D / 2 - 0.1]) beam(0.06, 2.05, 0.17, X, 3.54, z + q);
      for (const q of S) { beam(0.13, 1.75, 0.05, q * 2.72, 3.75, Z, 0, 0, q * 0.32); beam(0.05, 1.5, 0.13, X, 3.8, z + q * 1.75, -q * 0.6); beam(0.05, 0.14, 2.9, X, 5.75, z + q * 1.1, q * 0.77); } beam(0.05, 2.2, 0.17, X, 5.7, z); beam(0.05, 0.16, 2.6, X, 5.75, z);
      for (let i = 0; i < 12; i++) beam(0.12, 0.15, 0.55, -W / 2 + 0.25 + i * (W - 0.5) / 11, 2.33, z + s * (d / 2 + 0.05));
    }
    chimney(b, 1.6, 5.9, z - 0.3, 2.3, { pots: 2 }); garden(b, own, w, F + 0.3, -0.9);
  },
];
/** Casa sorteada. Gasta os mesmos sorteios da original. */
export function house(bag, r, kind = r() * KINDS.length | 0) {
  const log = []; original(new Bag(), () => { const v = r(); log.push(v); return v; }, kind);
  let i = 0; const own = rng(1 + ((log[0] ?? 0.5) * 1e6 | 0));
  bag.inside(0, 0.08, 0, 0, K * 0.94, b => KINDS[kind](b, own, () => log[i++] ?? 0.5)); bag.skin();
}
house.kinds = KINDS.length;

/** Celeiro de tábuas alcatroadas sobre muro de pedra, telha antiga, portões altos dos dois lados. */
export const barn = metres(b => {
  const own = rng(77), w = 8.2, d = 5.6, h = 3.1, tar = 0x37322d;
  b.inside(0, 0, 0, P2, 1, b => {
    block(b, own, { w, d, h, rise: 2.9, hex: tar, skin: MAT.tabua, front: [], back: [], left: [], right: [], plinth: 0, roofing: { hex: 0x744133, gutter: false, barge: tar, eave: 0.35 } });
    b.skin(MAT.pedra).box(w + 0.14, 1.6, d + 0.14, 0x8f8674, 0, 0.0, 0);
    for (const s of S) { b.inside(0, 0, s * (d / 2 + 0.08), s > 0 ? 0 : Math.PI, 1, b => { b.skin(MAT.carvao).box(2.9, 3.1, 0.06, 0x15110e, 0, 1.55, 0); for (const q of S) { b.inside(q * 1.45, 0, 0.05, q * (own() < 0.5 ? 0.5 : 0.06), 1, b => { b.skin(MAT.tabua).box(1.42, 2.95, 0.06, 0x5b5145, -q * 0.71, 1.52, 0).skin(MAT.madeira); for (const y of [0.4, 1.5, 2.6]) b.box(1.4, 0.15, 0.05, 0x50473c, -q * 0.71, y, 0.05); b.box(0.13, 1.6, 0.04, 0x50473c, -q * 0.71, 1.0, 0.05, 0, 0, q * 0.9).skin(MAT.ferro).box(0.9, 0.05, 0.03, IRON, -q * 0.45, 2.6, 0.09).box(0.9, 0.05, 0.03, IRON, -q * 0.45, 0.4, 0.09); }); } b.skin(MAT.madeira).box(3.2, 0.22, 0.16, 0x50473c, 0, 3.12, 0.04); }); }
    for (const s of S) { b.skin(MAT.carvao); for (let i = 0; i < 5; i++) b.box(0.03, 0.6, 0.1, 0x100d0b, s * (w / 2 + 0.02), 3.3, -0.7 + i * 0.35); b.skin(MAT.madeira).box(0.05, 1.05, 1.0, 0x5b5145, s * (w / 2 + 0.03), 4.5, 0); }
  });
  for (let i = 0; i < 60; i++) b.skin(MAT.casca).box(0.5, 0.02, 0.03, vary(own, 0x9a8458, 0.3), (own() - 0.5) * 2.6 + (own() < 0.5 ? -4 : 4), 0.05, (own() - 0.5) * 3, 0, own() * 3);
});
