// Casas em escala. Mesmos cinco modelos, mesmas cores sorteadas e mesmo terreno (raio 3,4) de components/houses.js,
// refeitas peça a peça. O original é "desenhado" num Bag descartável: assim gasta os mesmos sorteios e o mapa não muda.
import { Bag } from '../../../engine/geo.js';
import { house as original } from '../../../components/houses.js';
import { rng, MAT, P2 } from './kit.js';
import { gable, pane, door, chimney, quoins, beam, posies, crate, onWall, vary, CREAM, STONE, OAK, IRON } from './architecture.js';

const pick = (r, list) => list[r() * list.length | 0];
const PLASTER = [0xe3d3b2, 0xd6b98b, 0xc3c9b8, 0xdcc07d, 0xaebcc0, 0xcf9d82, 0xddd8c8], BRICK = [0x94503a, 0x84432f, 0x9e6447], TILE = [0x8f3e2a, 0x7c3427, 0x4d565e, 0x99542f, 0x67402f], PAINT = [0x2f5a50, 0x73302a, 0x2b4a65, 0x9c6b26, 0x4c3a2c, 0x566433];

/** Quintal: caminho de lajes, cerca ou sebe, canteiros, e uma miudeza de quem mora ali. */
function garden(b, own, w, z) {
  for (let i = 0; i < 4; i++) b.skin(MAT.gesso).box(0.42 + own() * 0.1, 0.06, 0.3, vary(own, 0xa59b87, 0.25), (own() - 0.5) * 0.1, 0.08, z + 0.72 + i * 0.36, 0, (own() - 0.5) * 0.3);
  if (own() < 0.55) for (const s of [-1, 1]) {
    b.skin(MAT.gasta); for (let x = 0.62; x < w / 2 + 0.2; x += 0.2) b.box(0.1, 0.56 + own() * 0.03, 0.026, CREAM, s * x, 0.35, z + 1.97, 0, 0, (own() - 0.5) * 0.05).box(0.07, 0.07, 0.024, CREAM, s * x, 0.64, z + 1.97, 0, 0, Math.PI / 4);
    for (const y of [0.24, 0.48]) b.box(w / 2 - 0.36, 0.05, 0.03, CREAM, s * (w / 4 + 0.42), y, z + 1.94);
  } else for (const s of [-1, 1]) for (let x = 0.8; x < w / 2 + 0.2; x += 0.24) b.skin(MAT.folha).egg(0.2 + own() * 0.04, 0.27, 0.19, vary(own, 0x41602b, 0.3), s * x, 0.27, z + 1.92, 0, own() * 3, 0, 1);
  for (const s of [-1, 1]) posies(b, own, w / 2 - 0.7, 0.3, s * (w / 4 + 0.35), 0.1, z + 0.36);
  const extra = own() * 3 | 0;
  if (extra === 0) b.skin(MAT.aco).turn([[0.13, 0], [0.16, 0.26], [0.15, 0.26], [0.12, 0.05], [0.001, 0.05]], 14, 0x85888b, w / 2 - 0.2, 0.08, z + 0.95); // balde
  else if (extra === 1) for (let i = 0; i < 9; i++) b.skin(MAT.casca).cyl(0.075, 0.075, 0.62, 8, vary(own, 0x6b4b31, 0.3), -w / 2 + 0.3 + (i % 3) * 0.16, 0.14 + (i / 3 | 0) * 0.14, z + 0.85, P2); // lenha
  b.skin();
}
const base = (b, own, w, d, h = 0.42, x = 0, z = 0) => { b.skin(MAT.pedra).box(w + 0.16, h + 0.35, d + 0.16, STONE, x, (h - 0.35) / 2, z).skin(MAT.gesso).box(w + 0.24, 0.07, d + 0.24, vary(own, 0xb0a691), x, h + 0.02, z).skin(); };
const openings = (b, own, axis, s, at, list) => onWall(b, axis, s, at, 0, b => { for (const [x, y, o] of list) pane(b, x, y, 0, { own, ...o }); });

const KINDS = [
  /** Chalé com varanda. */
  (b, own, r) => {
    const w = 3.6, d = 3.9, h = 2.3, wall = pick(r, PLASTER), tile = pick(r, TILE), paint = pick(r, PAINT), F = d / 2;
    base(b, own, w, d); b.skin(MAT.reboco).box(w, h, d, wall, 0, h / 2, 0); quoins(b, own, w / 2, d / 2, 0.47, h);
    gable(b, w, d, h, 1.7, wall, tile, { own });
    // Varanda: assoalho de tábuas, colunas torneadas, mãos-francesas e guarda-corpo
    for (let i = 0; i < 15; i++) b.skin(MAT.madeira).box(0.24, 0.05, 1.2, vary(own, 0x8a6544, 0.3), -1.72 + i * 0.246, 0.2, F + 0.62);
    b.skin(MAT.gesso).box(w + 0.1, 0.2, 0.08, STONE, 0, 0.09, F + 1.2);
    for (let i = 0; i < 6; i++) b.skin(MAT.telha).box(w + 0.5, 0.05, 0.3, vary(own, tile, 0.16), 0, 2.36 - i * 0.075, F + 0.1 + i * 0.235, 0.2);
    for (const x of [-1.7, -0.62, 0.62, 1.7]) {
      b.skin(MAT.tinta).turn([[0.075, 0], [0.075, 0.14], [0.05, 0.18], [0.045, 0.8], [0.055, 0.86], [0.04, 0.92], [0.05, 1.5], [0.075, 1.54], [0.075, 1.68]], 12, CREAM, x, 0.22, F + 1.12);
      for (const s of [-1, 1]) if (Math.abs(x + s * 0.2) < 1.8) b.rod([x, 1.55, F + 1.12], [x + s * 0.24, 1.85, F + 1.12], 0.024, 0.024, CREAM, 6, 1);
    }
    b.box(w + 0.1, 0.1, 0.09, CREAM, 0, 1.9, F + 1.12);
    for (const s of [-1, 1]) { b.box(1.05, 0.05, 0.06, CREAM, s * 1.16, 0.84, F + 1.12).box(1.05, 0.04, 0.04, CREAM, s * 1.16, 0.34, F + 1.12); for (let i = 0; i < 8; i++) b.cyl(0.02, 0.02, 0.48, 6, CREAM, s * (0.75 + i * 0.117), 0.59, F + 1.12); }
    door(b, 0, 0.24, F, paint, { own, steps: 0 });
    openings(b, own, 'z', 1, F, [[-1.2, 1.4, { w: 0.56 }], [1.2, 1.4, { w: 0.56 }], [0, 2.98, { w: 0.46, h: 0.56 }]]); openings(b, own, 'z', -1, F, [[-0.95, 1.4, { shutter: paint }], [0.95, 1.4, { shutter: paint }]]);
    for (const s of [-1, 1]) openings(b, own, 'x', s, w / 2, [[-1 * s, 1.4, { shutter: paint }], [0.9 * s, 1.4, { shutter: paint }]].map(([x, ...q]) => [-x, ...q]));
    b.skin(MAT.madeira).box(0.5, 0.04, 0.34, OAK, -1.2, 0.5, F + 0.45).box(0.5, 0.4, 0.04, OAK, -1.2, 0.68, F + 0.3, -0.15).box(0.42, 0.28, 0.04, OAK, -1.2, 0.36, F + 0.45);
    chimney(b, w * 0.27, h + 1.35, -d * 0.2); garden(b, own, w, F + 0.7);
  },
  /** Sobrado: térreo de tijolo, andar de cima rebocado. */
  (b, own, r) => {
    const w = 3.7, d = 4.2, wall = pick(r, PLASTER), tile = pick(r, TILE), paint = pick(r, PAINT), pot = pick(r, [0xb52f42, 0xd9a733, 0xc96f8c]), brick = pick(r, BRICK), F = d / 2;
    base(b, own, w, d, 0.3); b.skin(MAT.tijolo).box(w, 2.3, d, brick, 0, 0.95, 0).skin(MAT.reboco).box(w + 0.14, 1.9, d + 0.14, wall, 0, 3.02, 0).skin(MAT.gesso).box(w + 0.3, 0.1, d + 0.3, 0xc9bfa9, 0, 2.12, 0).box(w + 0.22, 0.07, d + 0.22, 0xc9bfa9, 0, 2.03, 0);
    quoins(b, own, w / 2, F, 0.36, 2.0); gable(b, w + 0.14, d + 0.14, 3.95, 1.75, wall, tile, { own });
    door(b, -0.95, 0.22, F, paint, { own });
    b.skin(MAT.madeira).box(1.3, 0.05, 0.6, OAK, -0.95, 2.38, F + 0.32, 0.3); for (const s of [-1, 1]) b.rod([-0.95 + s * 0.52, 2.05, F + 0.03], [-0.95 + s * 0.52, 2.32, F + 0.45], 0.03, 0.03, OAK, 6, 1);
    openings(b, own, 'z', 1, F, [[0.75, 1.25, { w: 1.1 }]]); openings(b, own, 'z', 1, F + 0.07, [[-0.95, 3.1, { shutter: paint, box: pot }], [0.85, 3.1, { shutter: paint, box: pot }], [0, 4.62, { w: 0.42, h: 0.5 }]]);
    openings(b, own, 'z', -1, F, [[-0.95, 1.25], [0.95, 1.25]]); openings(b, own, 'z', -1, F + 0.07, [[-0.95, 3.1], [0.95, 3.1]]);
    for (const s of [-1, 1]) { openings(b, own, 'x', s, w / 2, [[-1.05, 1.25], [1.05, 1.25]]); openings(b, own, 'x', s, w / 2 + 0.07, [[-1.05, 3.1, { shutter: paint }], [1.05, 3.1, { shutter: paint }]]); }
    chimney(b, -w * 0.28, 5.4, d * 0.18, 1.7); garden(b, own, w, F);
  },
  /** Casa em L, com ala na frente e mansarda. */
  (b, own, r) => {
    const wall = pick(r, PLASTER), tile = pick(r, TILE), paint = pick(r, PAINT);
    base(b, own, 4.56, 3.06, 0.4, 0, -0.5); base(b, own, 2.06, 2, 0.4, -1.15, 1.4);
    b.skin(MAT.reboco).box(4.56, 2.5, 3.06, wall, 0, 1.25, -0.5).box(2.06, 2.5, 2, wall, -1.15, 1.25, 1.4); quoins(b, own, 2.28, 1.53, 0.45, 2.5, 0, -0.5); quoins(b, own, 1.03, 1, 0.45, 2.5, -1.15, 1.4);
    b.inside(0, 0, -0.5, P2, 1, b => gable(b, 3.06, 4.56, 2.5, 1.6, wall, tile, { own }));
    gable(b, 2.06, 3, 2.5, 1.2, wall, tile, { x: -1.15, z: 0.9, over: 0.28, own, gutter: false });
    door(b, 0.75, 0.24, 1.03, paint, { own });
    openings(b, own, 'z', 1, 2.4, [[-1.15, 1.45, { w: 0.9, box: 0xb52f42 }], [-1.15, 2.92, { w: 0.36, h: 0.42 }]]); openings(b, own, 'z', 1, 1.03, [[1.75, 1.45, { w: 0.5 }]]);
    for (const s of [-1, 1]) openings(b, own, 'x', s, 2.28, [[0.6 * s, 1.45, { shutter: paint }]]);
    openings(b, own, 'z', -1, 2.03, [[-1.1, 1.45], [1.1, 1.45]]);
    b.skin(MAT.reboco).box(0.95, 0.85, 1, wall, 1.15, 3.3, 0.35); gable(b, 0.95, 1.1, 3.72, 0.42, wall, tile, { x: 1.15, z: 0.3, over: 0.15, own, rows: 3, gutter: false }); pane(b, 1.15, 3.32, 0.85, { w: 0.46, h: 0.5, own });
    chimney(b, 1.5, 4.3, -1.1); garden(b, own, 3.6, 1.75);
  },
  /** Venda: toldo de lona, vitrines e caixotes de frutas. */
  (b, own, r) => {
    const w = 3.9, d = 3.8, wall = pick(r, BRICK), tile = pick(r, TILE), paint = pick(r, PAINT), F = d / 2;
    base(b, own, w, d, 0.3); b.skin(MAT.tijolo).box(w, 4.1, d, wall, 0, 1.95, 0); quoins(b, own, w / 2, F, 0.36, 3.95);
    gable(b, w, d, 4, 1.4, wall, tile, { skin: MAT.tijolo, own });
    // Frente de madeira com pilastras, letreiro e toldo com sanefa
    b.skin(MAT.tinta).box(w - 0.24, 0.42, 0.13, paint, 0, 2.62, F + 0.06).box(w - 0.12, 0.07, 0.2, paint, 0, 2.86, F + 0.08).box(w - 0.9, 0.24, 0.03, vary(own, paint, 0.4), 0, 2.62, F + 0.135);
    b.skin(MAT.latao); for (let i = 0; i < 9; i++) if (i !== 4) b.box(0.05 + (i * 7 % 3) * 0.03, 0.13, 0.016, BRASS, -1.12 + i * 0.28, 2.62, F + 0.157); // letras fundidas
    b.skin(MAT.tinta); for (const x of [-1.82, -0.56, 0.56, 1.82]) b.box(0.15, 2.2, 0.1, paint, x, 1.35, F + 0.04).box(0.2, 0.12, 0.14, paint, x, 0.38, F + 0.05);
    for (let i = 0; i < 12; i++) { const c = i % 2 ? 0xe2d8c0 : paint; b.skin(MAT.couro).box(0.302, 0.03, 1.12, c, -1.66 + i * 0.302, 2.1, F + 0.62, 0.36).box(0.302, 0.15 + (i % 2) * 0.03, 0.02, c, -1.66 + i * 0.302, 1.82, F + 1.15); }
    for (const x of [-1.75, 1.75]) b.skin(MAT.ferro).rod([x, 1.55, F + 0.05], [x, 1.9, F + 1.1], 0.015, 0.015, IRON, 6, 1);
    door(b, 0, 0.22, F, paint, { own });
    openings(b, own, 'z', 1, F, [[-1.19, 1.2, { w: 0.98, h: 1.15, lintel: false }], [1.19, 1.2, { w: 0.98, h: 1.15, lintel: false }], [-0.95, 3.45], [0.95, 3.45]]);
    for (const [x, c] of [[-1.5, 0xa8281d], [-0.95, 0xc97a24], [1.1, 0x5e8232], [1.65, 0xd2b03e]]) {
      b.skin(MAT.madeira).box(0.48, 0.04, 0.42, 0x8b643f, x, 0.3, F + 0.85, 0.2); for (const s of [-1, 1]) b.box(0.48, 0.15, 0.03, 0x9a7048, x, 0.36, F + 0.85 + s * 0.21, 0.2).box(0.03, 0.15, 0.42, 0x9a7048, x + s * 0.24, 0.36, F + 0.85, 0.2); b.box(0.42, 0.22, 0.34, 0x74512f, x, 0.17, F + 0.85);
      for (let i = 0; i < 14; i++) b.skin(MAT.figura).egg(0.06, 0.055, 0.06, vary(own, c, 0.3), x - 0.17 + (i % 4) * 0.115, 0.38 + own() * 0.05, F + 0.73 + (i / 4 | 0) * 0.09, 0, 0, 0, 0);
    }
    for (const s of [-1, 1]) openings(b, own, 'x', s, w / 2, [[-0.95, 3.35], [0.95, 3.35], [0, 1.3]]);
    openings(b, own, 'z', -1, F, [[-0.95, 1.25], [0.95, 1.25], [-0.95, 3.35], [0.95, 3.35]]);
    crate(b, w / 2 + 0.32, 0.05, 0.9, 0.5, 0.2); chimney(b, w * 0.3, 5.2, -d * 0.25);
  },
  /** Enxaimel: vigas encaixadas, reboco afundado, andar de cima em balanço. */
  (b, own, r) => {
    const w = 3.4, d = 4, wall = pick(r, [0xe6dabd, 0xdfc99c, 0xd9c5b2]), tile = pick(r, TILE), paint = pick(r, PAINT), F = d / 2, X = w / 2 + 0.2, Z = F + 0.2;
    base(b, own, w, d, 0.25); b.skin(MAT.pedra).box(w, 2.2, d, 0x9a8f7b, 0, 0.9, 0).skin(MAT.reboco).box(w + 0.36, 1.8, d + 0.36, wall, 0, 2.9, 0);
    gable(b, w + 0.4, d + 0.4, 3.8, 2.1, wall, tile, { own });
    const wood = (...a) => beam(b, own, ...a);
    for (const y of [2.06, 3.72]) for (const s of [-1, 1]) { wood(w + 0.56, 0.19, 0.15, 0, y, s * Z); wood(0.15, 0.19, d + 0.56, s * X, y, 0); }
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) wood(0.12, 0.14, 0.42, -1.65 + i * 0.55, 1.93, s * (F + 0.12)); // pontas dos barrotes
    for (const s of [-1, 1]) {
      for (const x of [-X, -0.62, 0.62, X]) wood(0.17, 1.55, 0.13, x, 2.9, s * Z); for (const z of [-Z, -0.75, 0.75, Z]) wood(0.13, 1.55, 0.17, s * X, 2.9, z);
      for (const q of [-1, 1]) { wood(0.12, 1.68, 0.1, q * 1.25, 2.9, s * Z, 0, 0, q * 0.6); wood(0.1, 1.68, 0.12, s * X, 2.9, q * 1.45, q * -0.6); wood(0.5, 0.11, 0.1, q * 0.31, 2.36, s * Z); }
      b.skin(MAT.madeira); for (const x of [-X, -0.62, 0.62, X]) for (const y of [2.1, 3.7]) b.cyl(0.022, 0.022, 0.03, 7, 0x6b5140, x, y, s * (Z + 0.075), P2);
      openings(b, own, 'z', s, Z - 0.02, [[0, 2.92, { w: 0.8, h: 0.85, box: s > 0 ? 0xb52f42 : 0, lintel: false }]]); openings(b, own, 'x', s, X - 0.02, [[0, 2.92, { h: 0.85, lintel: false }]]); openings(b, own, 'x', s, w / 2, [[0.8, 1.15, { w: 0.6 }]]);
      wood(0.13, 1.7, 0.1, 0, 4.7, s * Z); wood(1.9, 0.13, 0.1, 0, 4.6, s * Z); for (const q of [-1, 1]) wood(0.1, 0.95, 0.09, q * 0.42, 4.2, s * Z, 0, 0, q * 0.62);
    }
    door(b, 0.7, 0.2, F, paint, { own }); openings(b, own, 'z', 1, F, [[-0.75, 1.2, { shutter: paint }]]);
    chimney(b, 0.9, 5.3, -1, 1.8); garden(b, own, w, F);
  },
];
const BRASS = 0xc99a45;
/** Casa sorteada: modelo, cores e jardim. Gasta os mesmos sorteios da original. */
export function house(bag, r, kind = r() * KINDS.length | 0) {
  const log = [], tape = () => { const v = r(); log.push(v); return v; };
  original(new Bag(), tape, kind);
  let i = 0; // as cores saem dos mesmos números, então a casa azul continua azul
  KINDS[kind](bag, rng(1 + ((log[0] ?? 0.5) * 1e6 | 0)), () => log[i++] ?? 0.5);
  bag.skin();
}
house.kinds = KINDS.length;

/** Celeiro de tábuas, com portão de correr em X, óculo de feno e cúpula. */
export function barn(b) {
  const own = rng(77), red = 0x7d2f24;
  b.skin(MAT.pedra).box(5.3, 0.7, 7.1, STONE, 0, 0.05, 0).skin(MAT.tabua).box(5.1, 3, 6.9, red, 0, 1.7, 0);
  gable(b, 5.1, 6.9, 3.2, 2.2, red, 0x4d565e, { skin: MAT.tabua, over: 0.42, own });
  b.skin(MAT.gasta); for (const u of [-1, 1]) for (const v of [-1, 1]) b.box(0.2, 2.85, 0.2, CREAM, u * 2.5, 1.8, v * 3.4);
  for (const s of [-1, 1]) {
    b.skin(MAT.tabua).box(1.28, 2.35, 0.08, vary(own, 0x6b271e), s * 0.67, 1.5, 3.52).skin(MAT.gasta);
    for (const y of [0.4, 1.5, 2.6]) b.box(1.28, 0.13, 0.05, CREAM, s * 0.67, y, 3.58); for (const x of [0.1, 1.24]) b.box(0.13, 2.35, 0.05, CREAM, s * x, 1.5, 3.58);
    for (const y of [0.95, 2.05]) b.box(0.11, 1.42, 0.04, CREAM, s * 0.67, y, 3.575, 0, 0, s * (y > 1 ? 0.82 : -0.82));
    b.skin(MAT.ferro).box(0.05, 0.34, 0.06, IRON, s * 0.16, 1.5, 3.63); for (const x of [0.3, 1.05]) b.cyl(0.07, 0.07, 0.05, 12, IRON, s * x, 2.82, 3.6, P2);
  }
  b.skin(MAT.ferro).box(3.6, 0.06, 0.05, IRON, 0, 2.86, 3.56);
  b.skin(MAT.carvao).box(1.0, 1.0, 0.06, 0x17120e, 0, 4, 3.45).skin(MAT.gasta); for (const s of [-1, 1]) b.box(0.1, 1.14, 0.08, CREAM, s * 0.54, 4, 3.5).box(1.14, 0.1, 0.08, CREAM, 0, 4 + s * 0.54, 3.5);
  b.skin(MAT.madeira).box(0.13, 0.13, 1.3, OAK, 0, 4.85, 3.9).skin(MAT.ferro).cyl(0.012, 0.012, 0.5, 5, IRON, 0, 4.56, 4.4);
  b.skin(MAT.folha); for (let i = 0; i < 9; i++) b.egg(0.2, 0.14, 0.17, vary(own, 0xb18d3f, 0.3), (own() - 0.5) * 0.7, 3.62 + own() * 0.24, 3.5 + own() * 0.1, 0, own() * 3, 0, 1);
  for (const s of [-1, 1]) openings(b, own, 'x', s, 2.55, [-2, 0, 2].map(z => [z, 2.1, { w: 0.6, h: 0.62 }]));
  b.skin(MAT.tabua).box(0.8, 0.8, 0.8, CREAM, 0, 5.6, 0); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.skin(MAT.madeira).box(0.55, 0.05, 0.04, 0x3a2f27, 0, 5.4 + i * 0.12, s * 0.42, 0.5); gable(b, 0.8, 0.8, 5.98, 0.45, CREAM, 0x4d565e, { over: 0.16, own, rows: 3, gutter: false });
  b.skin(MAT.latao).cyl(0.012, 0.012, 0.7, 6, BRASS, 0, 6.85, 0).box(0.02, 0.03, 0.5, BRASS, 0, 7.0, 0).egg(0.03, 0.09, 0.14, BRASS, 0, 7.18, 0.02, 0, 0, 0, 0).skin();
}
