// Casas. Cada função desenha na origem atual do Bag, com a frente para +z. r = sorteio.
import { SKIN } from '../engine/skins.js';

const P2 = Math.PI / 2, pick = (r, list) => list[r() * list.length | 0];
const PLASTER = [0xf3e6cb, 0xe9cda3, 0xd9e0d2, 0xf2d68c, 0xc3d3da, 0xe6b79c, 0xf0ece0], BRICK = [0xb4603f, 0xa3523a, 0xc07a52], TILE = [0xb04a30, 0x9a3f2d, 0x5f6a74, 0xbd6638, 0x7d4a3a], PAINT = [0x3d6b62, 0x8c3b2f, 0x35587a, 0xc58a2c, 0x5b4634, 0x6f7f3f];
const TRIM = 0xfaf4e4, STONE = 0xa19683, WOOD = 0x7a573b, DARK = 0x4a3728;

/** Telhado de duas águas com espessura, beiral e cumeeira. Cumeeira em z. */
export function gable(bag, w, d, h, rise, wall, tile, { over = 0.38, skin = SKIN.reboco, x = 0, z = 0 } = {}) {
  const half = w / 2 + over, drop = rise * half / (w / 2), a = Math.atan2(drop, half), len = Math.hypot(half, drop), y = h + rise - drop / 2;
  bag.skin(skin).roof(w, rise, d, wall, x, h, z);
  for (const s of [-1, 1]) {
    bag.skin(SKIN.telha).box(len, 0.15, d + over * 2, tile, x + s * half / 2, y + 0.08, z, 0, 0, -s * a).skin();
    for (const q of [-1, 1]) bag.box(len, 0.2, 0.07, TRIM, x + s * half / 2, y - 0.03, z + q * (d / 2 + over), 0, 0, -s * a);
  }
  bag.cyl(0.11, 0.11, d + over * 2 + 0.05, 6, tile, x, h + rise + 0.15, z, P2);
}

/** Janela numa parede. axis 'x' = parede lateral, 'z' = frente ou fundo; s = lado; at = distância da parede ao centro. */
function pane(bag, axis, s, at, along, y, { w = 0.72, h = 0.95, shutter = 0, box = 0 } = {}) {
  const put = (a, b, c, hex, out, o, yy) => axis === 'x' ? bag.box(c, b, a, hex, s * (at + out), y + yy, along + o) : bag.box(a, b, c, hex, along + o, y + yy, s * (at + out));
  put(w + 0.18, h + 0.18, 0.08, TRIM, 0.02, 0, 0);
  bag.skin(SKIN.vidro); put(w, h, 0.05, 0x3f6374, 0.05, 0, 0); bag.skin();
  put(0.06, h, 0.06, TRIM, 0.06, 0, 0); put(w, 0.06, 0.06, TRIM, 0.06, 0, 0.08);
  put(w + 0.34, 0.09, 0.2, TRIM, 0.08, 0, -h / 2 - 0.1);
  if (shutter) for (const q of [-1, 1]) { bag.skin(SKIN.tabua); put(w * 0.48, h + 0.08, 0.06, shutter, 0.05, q * (w * 0.76 + 0.06), 0); bag.skin(); }
  if (box) { put(w + 0.1, 0.16, 0.24, WOOD, 0.18, 0, -h / 2 - 0.02); for (const o of [-0.26, -0.08, 0.1, 0.27]) put(0.17, 0.18, 0.2, box, 0.2, o, -h / 2 + 0.13); }
}
function door(bag, z, x, hex, y = 0.1) {
  bag.box(1.06, 1.86, 0.1, TRIM, x, y + 0.93, z).skin(SKIN.tabua).box(0.82, 1.7, 0.1, hex, x, y + 0.85, z + 0.04).skin().ball(0.05, 0xe0b04a, x + 0.28, y + 0.85, z + 0.12, 0);
  bag.skin(SKIN.pedra).box(1.4, 0.16, 0.7, 0xb5aa96, x, y - 0.02, z + 0.35).box(1.1, 0.12, 0.35, 0xb5aa96, x, y + 0.1, z + 0.2).skin();
}
function chimney(bag, x, y, z, h = 1.5) {
  bag.skin(SKIN.tijolo).box(0.54, h, 0.54, 0xa2553c, x, y, z).skin().box(0.68, 0.12, 0.68, 0xc9bda6, x, y + h / 2, z).cyl(0.11, 0.14, 0.32, 8, 0xb5673f, x, y + h / 2 + 0.2, z);
}
/** Quintal da frente: caminho de pedras, cerca viva ou de ripas, canteiro. */
function garden(bag, r, w, z) {
  for (let i = 0; i < 3; i++) bag.cyl(0.24, 0.26, 0.08, 7, 0xb9ae99, (r() - 0.5) * 0.12, 0.1, z + 0.75 + i * 0.5, 0, r() * 3);
  const flowers = pick(r, [0xe0567a, 0xf0c03c, 0xf4efe4, 0x9a6bc0]);
  if (r() < 0.5) for (const s of [-1, 1]) {
    for (let x = 0.75; x < w / 2 + 0.2; x += 0.3) bag.box(0.14, 0.62, 0.05, TRIM, s * x, 0.36, z + 1.95);
    for (const y of [0.28, 0.5]) bag.box(w / 2 - 0.4, 0.06, 0.05, TRIM, s * (w / 4 + 0.45), y, z + 1.92);
  } else for (const s of [-1, 1]) for (let x = 0.95; x < w / 2 + 0.1; x += 0.52) bag.ball(0.36, 0x55803a, s * x, 0.24, z + 1.9, 1);
  for (let i = 0; i < 7; i++) { const x = (i % 2 ? 1 : -1) * (0.75 + r() * (w / 2 - 0.8)); bag.ball(0.15, 0x4d7a35, x, 0.16, z + 0.42, 0).ball(0.1, flowers, x, 0.34, z + 0.44, 0); }
}

const KINDS = [
  /** Chalé com varanda. */
  (bag, r) => {
    const w = 3.6, d = 3.9, h = 2.25, wall = pick(r, PLASTER), tile = pick(r, TILE), paint = pick(r, PAINT);
    bag.skin(SKIN.pedra).box(w + 0.14, 0.8, d + 0.14, STONE, 0, 0.05, 0).skin(SKIN.reboco).box(w, h, d, wall, 0, h / 2, 0);
    gable(bag, w, d, h, 1.7, wall, tile);
    bag.skin(SKIN.telha).box(w + 0.5, 0.12, 1.5, tile, 0, 2.12, d / 2 + 0.6, 0.3).skin(SKIN.tabua).box(w + 0.1, 0.18, 1.2, 0x9b7450, 0, 0.12, d / 2 + 0.6).skin();
    for (const x of [-1.7, -0.62, 0.62, 1.7]) bag.box(0.12, 1.75, 0.12, TRIM, x, 1.02, d / 2 + 1.12);
    for (const s of [-1, 1]) bag.box(1.1, 0.07, 0.07, TRIM, s * 1.16, 0.75, d / 2 + 1.12);
    door(bag, d / 2, 0, paint, 0.2);
    for (const s of [-1, 1]) { pane(bag, 'z', 1, d / 2, s * 1.15, 1.35, { w: 0.6 }); for (const z of [-1, 0.9]) pane(bag, 'x', s, w / 2, z, 1.35, { shutter: paint }); }
    pane(bag, 'z', 1, d / 2, 0, 2.85, { w: 0.5, h: 0.55 });
    for (const x of [-0.95, 0.95]) pane(bag, 'z', -1, d / 2, x, 1.35, { shutter: paint });
    chimney(bag, w * 0.27, h + 1.35, -d * 0.2);
    garden(bag, r, w, d / 2 + 0.7);
  },
  /** Sobrado: térreo de tijolo, andar de cima rebocado, floreiras. */
  (bag, r) => {
    const w = 3.7, d = 4.2, wall = pick(r, PLASTER), tile = pick(r, TILE), paint = pick(r, PAINT), pot = pick(r, [0xd8405a, 0xf0c03c, 0xe88ab0]);
    bag.skin(SKIN.tijolo).box(w, 2.3, d, pick(r, BRICK), 0, 0.95, 0).skin(SKIN.reboco).box(w + 0.16, 1.9, d + 0.16, wall, 0, 3.02, 0).skin().box(w + 0.26, 0.14, d + 0.26, TRIM, 0, 2.08, 0);
    gable(bag, w + 0.16, d + 0.16, 3.95, 1.75, wall, tile);
    door(bag, d / 2, -0.95, paint);
    pane(bag, 'z', 1, d / 2, 0.75, 1.2, { w: 1.1 });
    for (const x of [-0.95, 0.95]) { pane(bag, 'z', -1, d / 2, x, 1.2); pane(bag, 'z', -1, d / 2 + 0.08, x, 3.1); }
    for (const x of [-0.95, 0.85]) pane(bag, 'z', 1, d / 2 + 0.08, x, 3.1, { shutter: paint, box: pot });
    for (const s of [-1, 1]) for (const z of [-1.1, 1]) { pane(bag, 'x', s, w / 2, z, 1.2); pane(bag, 'x', s, w / 2 + 0.08, z, 3.1, { shutter: paint }); }
    chimney(bag, -w * 0.28, 5.4, d * 0.18, 1.7);
    garden(bag, r, w, d / 2);
  },
  /** Casa em L, com ala na frente e mansarda. */
  (bag, r) => {
    const wall = pick(r, PLASTER), tile = pick(r, TILE), paint = pick(r, PAINT);
    bag.skin(SKIN.pedra).box(4.7, 0.7, 3.2, STONE, 0, 0.02, -0.5).box(2.2, 0.7, 2.1, STONE, -1.15, 0.02, 1.4).skin(SKIN.reboco).box(4.56, 2.5, 3.06, wall, 0, 1.25, -0.5).box(2.06, 2.5, 2, wall, -1.15, 1.25, 1.4);
    // Corpo principal com a cumeeira em x
    const a = Math.atan2(1.6, 1.53), len = Math.hypot(1.9, 1.99);
    for (const s of [-1, 1]) bag.skin(SKIN.telha).box(5.3, 0.15, len, tile, 0, 3.2, -0.5 + s * 0.95, s * a).skin();
    for (const s of [-1, 1]) bag.skin(SKIN.reboco).roof(3.06, 1.6, 0.1, wall, s * 2.23, 2.5, -0.5, P2).skin();
    bag.cyl(0.11, 0.11, 5.3, 6, tile, 0, 4.24, -0.5, 0, 0, P2);
    gable(bag, 2.06, 3, 2.5, 1.2, wall, tile, { x: -1.15, z: 0.9, over: 0.3 });
    door(bag, 1.03, 0.75, paint);
    pane(bag, 'z', 1, 2.4, -1.15, 1.4, { w: 0.9, box: 0xd8405a }); pane(bag, 'z', 1, 1.03, 1.8, 1.4, { w: 0.55 });
    for (const s of [-1, 1]) pane(bag, 'x', s, 2.28, -0.6, 1.4, { shutter: paint });
    pane(bag, 'z', -1, 2.03, -1.1, 1.4); pane(bag, 'z', -1, 2.03, 1.1, 1.4);
    bag.skin(SKIN.reboco).box(1, 0.85, 1, wall, 1.15, 3.35, 0.35).skin(SKIN.telha).box(1.3, 0.1, 1.3, tile, 1.15, 3.85, 0.4, 0.22).skin(); pane(bag, 'z', 1, 0.85, 1.15, 3.32, { w: 0.5, h: 0.5 });
    chimney(bag, 1.5, 4.3, -1.1);
    garden(bag, r, 3.6, 1.75);
  },
  /** Venda: toldo listrado, vitrine e caixotes. */
  (bag, r) => {
    const w = 3.9, d = 3.8, wall = pick(r, BRICK), tile = pick(r, TILE), paint = pick(r, PAINT);
    bag.skin(SKIN.tijolo).box(w, 4.1, d, wall, 0, 1.95, 0).skin();
    gable(bag, w, d, 4, 1.4, wall, tile, { skin: SKIN.tijolo });
    bag.box(w - 0.3, 0.5, 0.14, paint, 0, 2.55, d / 2 + 0.08).box(w - 0.9, 0.1, 0.05, 0xf2dfa8, 0, 2.55, d / 2 + 0.17);
    for (let i = 0; i < 8; i++) bag.box(0.46, 0.06, 1.15, i % 2 ? TRIM : paint, -1.61 + i * 0.46, 2.02, d / 2 + 0.6, 0.38);
    door(bag, d / 2, 0, paint);
    for (const s of [-1, 1]) { pane(bag, 'z', 1, d / 2, s * 1.22, 1.1, { w: 0.95, h: 1.15 }); pane(bag, 'z', 1, d / 2, s * 0.95, 3.4); for (const z of [-0.9, 0.9]) pane(bag, 'x', s, w / 2, z, 3.3); }
    for (const [x, c] of [[-1.5, 0xd2301f], [-0.95, 0xe89a2c], [1.1, 0x6f9a3a], [1.65, 0xf0d050]]) { bag.skin(SKIN.tabua).box(0.48, 0.36, 0.42, WOOD, x, 0.25, d / 2 + 0.85).skin(); for (let i = 0; i < 5; i++) bag.ball(0.1, c, x + (r() - 0.5) * 0.3, 0.46, d / 2 + 0.85 + (r() - 0.5) * 0.25, 0); }
    for (const x of [-0.95, 0.95]) { pane(bag, 'z', -1, d / 2, x, 1.2); pane(bag, 'z', -1, d / 2, x, 3.3); }
    chimney(bag, w * 0.3, 5.2, -d * 0.25);
  },
  /** Enxaimel: vigas à mostra sobre reboco claro, andar de cima saliente. */
  (bag, r) => {
    const w = 3.4, d = 4, wall = pick(r, [0xf6ecd6, 0xf1dfb8, 0xeedccc]), tile = pick(r, TILE), paint = pick(r, PAINT);
    bag.skin(SKIN.pedra).box(w, 2.2, d, 0xb0a48e, 0, 0.9, 0).skin(SKIN.reboco).box(w + 0.4, 1.8, d + 0.4, wall, 0, 2.9, 0).skin();
    gable(bag, w + 0.4, d + 0.4, 3.8, 2.1, wall, tile);
    const X = w / 2 + 0.22, Z = d / 2 + 0.22;
    for (const y of [2.05, 3.72]) { for (const s of [-1, 1]) bag.box(w + 0.5, 0.17, 0.1, DARK, 0, y, s * Z).box(0.1, 0.17, d + 0.5, DARK, s * X, y, 0); }
    for (const s of [-1, 1]) {
      for (const x of [-X, -0.62, 0.62, X]) bag.box(0.16, 1.7, 0.1, DARK, x, 2.9, s * Z);
      for (const z of [-Z, -0.75, 0.75, Z]) bag.box(0.1, 1.7, 0.16, DARK, s * X, 2.9, z);
      for (const q of [-1, 1]) bag.box(0.13, 1.85, 0.08, DARK, q * 1.25, 2.9, s * Z, 0, 0, q * 0.62).box(0.08, 1.85, 0.13, DARK, s * X, 2.9, q * 1.45, q * -0.62);
      pane(bag, 'z', s, Z - 0.02, 0, 2.9, { w: 0.8, box: s > 0 ? 0xd8405a : 0 }); pane(bag, 'x', s, X - 0.02, 0, 2.9); pane(bag, 'x', s, w / 2, 0.8, 1.1, { w: 0.6 });
    }
    bag.box(0.12, 1.5, 0.1, DARK, 0, 4.6, Z).box(1.9, 0.13, 0.1, DARK, 0, 4.6, Z);
    door(bag, d / 2, 0.7, paint); pane(bag, 'z', 1, d / 2, -0.75, 1.1, { shutter: paint });
    chimney(bag, 0.9, 5.3, -1, 1.8);
    garden(bag, r, w, d / 2);
  },
];
/** Casa sorteada: modelo, cores e jardim. Cabe num raio de 3,4. */
export function house(bag, r, kind = r() * KINDS.length | 0) { KINDS[kind](bag, r); }
house.kinds = KINDS.length;

/** Celeiro de tábuas, com portão em X e feno. */
export function barn(bag) {
  const red = 0x9c3d2e;
  bag.skin(SKIN.pedra).box(5.3, 0.7, 7.1, STONE, 0, 0.05, 0).skin(SKIN.tabua).box(5.1, 3, 6.9, red, 0, 1.7, 0).skin();
  gable(bag, 5.1, 6.9, 3.2, 2.2, red, 0x5f6a74, { skin: SKIN.tabua, over: 0.45 });
  bag.skin(SKIN.tabua).box(2.6, 2.4, 0.12, 0x7f3024, 0, 1.45, 3.48).skin();
  for (const s of [-1, 1]) bag.box(0.13, 3.3, 0.08, TRIM, 0, 1.45, 3.57, 0, 0, s * 0.82).box(0.14, 2.4, 0.08, TRIM, s * 1.3, 1.45, 3.57);
  bag.box(2.74, 0.14, 0.08, TRIM, 0, 2.66, 3.57).box(1, 1, 0.1, 0x3a2c22, 0, 4, 3.47).ball(0.4, 0xd9b45a, 0, 3.75, 3.4, 1);
  for (const s of [-1, 1]) for (const z of [-2, 0, 2]) pane(bag, 'x', s, 2.55, z, 2.1, { w: 0.6, h: 0.6 });
}
