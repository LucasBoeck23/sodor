// Barcos de brinquedo. O casco é uma forma só, curva, cortada em faixas de cor. big = vapor de carga; senão, veleiro.
import * as T from '../../vendor/three.min.js';
import { Bag, matte, ring, rng } from '../engine/geo.js';
import { SKIN } from '../engine/skins.js';
import { person } from './figures.js';
import { crate, lifebuoy, hook } from './furniture.js';

const P2 = Math.PI / 2, CREAM = 0xf4ead0, WOOD = 0xa9693c, GOLD = 0xe0b04a, IRON = 0x2b2b2e;

/** Malha a partir de uma grade de pontos rows[i][j]. */
function grid(rows, flip = false) {
  const n = rows[0].length, idx = [];
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) {
    const a = i * n + j, b = a + n, c = a + 1, d = b + 1;
    flip ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(rows.flat(2), 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const N = 14, KEEL = -0.4, steps = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
/** t = popa (0) a proa (1). Largura e altura da borda em cada ponto. */
const beam = t => t < 0.45 ? 0.86 + 0.3 * Math.sin(t / 0.45 * P2) : 1.16 * (1 - ((t - 0.45) / 0.55) ** 2.3), sheer = t => 0.9 + 0.1 * (1 - t) ** 3 + 0.42 * t ** 3;
/** Ponto do casco: v = 0 na borda, 1 na quilha. */
const at = (t, v, s = 1, wide = 1) => [s * beam(t) * (1 - v ** 3) ** 0.8 * wide, sheer(t) + (KEEL - sheer(t)) * v, -2.6 + 5.7 * t + 0.4 * t ** 4 * (1 - v)];
const strake = (v0, v1, wide = 1, inside = false) => [1, -1].map(s => grid(steps(N, t => steps(3, k => at(t, v0 + (v1 - v0) * k, s, wide))), (s < 0) !== inside));
const transom = (v0, v1, z = 0) => grid(steps(3, k => { const [x, y, q] = at(0, v0 + (v1 - v0) * k); return [[-x, y, q + z], [x, y, q + z]]; }), z === 0);
const HULL = { bottom: [...strake(0.62, 1), transom(0.62, 1)], line: [...strake(0.55, 0.62, 1.004), transom(0.55, 0.62)], side: [...strake(0, 0.55), transom(0, 0.55)] };
const INNER = [...strake(0, 0.2, 0.95, true), transom(0, 0.2, 0.06)];
const RAIL = [1, -1].flatMap(s => { const p = (t, w, h) => { const [x, y, z] = at(t, 0, s, w); return [x, y + h, z]; }; return [grid(steps(N, t => [p(t, 0.9, 0.05), p(t, 1.05, 0.05)]), s < 0), grid(steps(N, t => [p(t, 1.05, 0.05), p(t, 1.05, -0.05)]), s < 0)]; });
const DECK = grid(steps(N, t => { const [x, y, z] = at(t, 0.13, 1, 0.95); return [[-x, y, z], [x, y, z]]; }));
const deckY = t => at(t, 0.13)[1];

/** Vela com barriga: u sobe pelo mastro, q vai para a ponta. Desenha a faixa de u0 a u1, dos dois lados. */
const sail = (h, l, belly, u0 = 0, u1 = 1) => { const rows = steps(6, a => { const u = u0 + (u1 - u0) * a; return steps(6, q => [belly * Math.sin(Math.PI * q) * Math.cos(u * 1.4), u * h, q * l * (1 - u * 0.97)]); }); return [grid(rows), grid(rows, true)]; };
const MAIN = [sail(3.5, 2.35, 0.34, 0, 0.14), sail(3.5, 2.35, 0.34, 0.14, 0.62), sail(3.5, 2.35, 0.34, 0.62, 0.72), sail(3.5, 2.35, 0.34, 0.72, 1)];
const JIB = sail(2.9, 1.95, 0.24);
/** Corda reta entre dois pontos no plano do mastro (x = 0) ou aberta para os lados. */
function rope(b, [x0, y0, z0], [x1, y1, z1], r = 0.014, hex = 0x5b4a38) {
  const d = [x1 - x0, y1 - y0, z1 - z0], l = Math.hypot(...d);
  return b.cyl(r, r, l, 4, hex, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, Math.atan2(d[2], d[1]), 0, -Math.asin(d[0] / l));
}

/** size = escala com que o barco vai para o mapa: a tripulação encolhe junto, para ter o tamanho das outras pessoas. */
export function createBoat(hull, big = false, size = 1) {
  const b = new Bag(), own = rng(hull % 9973 + 5), crew = 1 / size;
  for (const [part, hex] of [[HULL.bottom, 0x8c3226], [HULL.line, CREAM], [HULL.side, hull], [INNER, CREAM], [RAIL, WOOD]]) for (const g of part) b.add(g, hex);
  b.add(DECK, 0xc99c66).box(1.76, 0.1, 0.16, WOOD, 0, sheer(0), -2.58);
  for (let i = -3; i <= 3; i++) b.box(0.018, 0.012, 4.1 - Math.abs(i) * 0.35, 0x9a7044, i * 0.22, deckY(0.3) + 0.004, -0.42 - Math.abs(i) * 0.15);
  for (const s of [-1, 1]) for (const z of [-2.2, 2.1]) b.box(0.07, 0.08, 0.2, IRON, s * (z > 0 ? 0.62 : 0.82), sheer(z > 0 ? 0.8 : 0.07) + 0.08, z); // cunhos de amarração
  b.box(0.05, 0.75, 0.3, WOOD, 0, 0.35, -2.75); // leme

  if (big) {
    const y = deckY(0.3);
    // Cabine, ponte de comando e janelas
    b.box(1.36, 0.85, 1.9, CREAM, 0, y + 0.42, -1.15).box(1.5, 0.08, 2.06, WOOD, 0, y + 0.88, -1.15).box(1.4, 0.1, 1.94, hull, 0, y + 0.08, -1.15);
    b.box(1.02, 0.78, 0.86, CREAM, 0, y + 1.3, -0.68).box(1.24, 0.1, 1.1, 0x7f3a2c, 0, y + 1.74, -0.66).box(1.06, 0.06, 0.9, WOOD, 0, y + 1.02, -0.68);
    for (const x of [-0.31, 0, 0.31]) b.box(0.27, 0.36, 0.03, WOOD, x, y + 1.42, -0.25).skin(SKIN.vitrine).box(0.21, 0.3, 0.05, 0x5b8290, x, y + 1.42, -0.25).skin();
    for (const s of [-1, 1]) {
      b.box(0.03, 0.36, 0.5, WOOD, s * 0.51, y + 1.42, -0.66).skin(SKIN.vitrine).box(0.05, 0.3, 0.44, 0x5b8290, s * 0.51, y + 1.42, -0.66).skin();
      for (const z of [-1.75, -1.25, -0.75]) b.add(ring(0.13, 0.03), GOLD, s * 0.69, y + 0.5, z, 0, P2).skin(SKIN.vitrine).cyl(0.12, 0.12, 0.03, 12, 0x5b8290, s * 0.685, y + 0.5, z, 0, 0, P2).skin();
      lifebuoy(b, s * 0.56, y + 1.22, -1.0, s * P2, 0.7);
      for (const t of [0.52, 0.66, 0.78]) { const [x, , z] = at(t, 0.3, s); b.add(ring(0.085, 0.025), GOLD, x * 1.01, sheer(t) * 0.68, z, 0, s * (P2 - (t - 0.45) * 1.6)); } // vigias
      for (const t of [0.12, 0.3, 0.46]) { const [x, h, z] = at(t, 0.2, s); b.add(ring(0.13, 0.055), IRON, x + s * 0.06, h, z, 0, P2); rope(b, [x + s * 0.05, h + 0.13, z], [x, sheer(t) + 0.04, z]); } // pneus de defesa
      for (const z of [-2.1, -1.5, -0.2]) b.cyl(0.015, 0.015, 0.26, 5, IRON, s * 0.7, y + 1.03, z);
      b.box(0.025, 0.025, 1.9, IRON, s * 0.7, y + 1.16, -1.15);
    }
    // Chaminé
    b.cyl(0.25, 0.29, 1.15, 18, 0xd9a13a, 0, y + 1.45, -1.62).cyl(0.264, 0.27, 0.24, 18, hull, 0, y + 1.6, -1.62).cyl(0.27, 0.262, 0.26, 18, 0x26262b, 0, y + 2.1, -1.62).cyl(0.2, 0.2, 0.02, 14, 0x0c0c0e, 0, y + 2.235, -1.62);
    // Porão, mastro de carga e âncora
    const f = deckY(0.6);
    b.box(1.2, 0.2, 1.15, hull, 0, f + 0.07, 0.75).box(1.08, 0.06, 1.03, 0x8a5b38, 0, f + 0.19, 0.75);
    crate(b, -0.24, f + 0.22, 0.95, 0.44, 0.1); crate(b, 0.27, f + 0.22, 0.6, 0.38, 0.35); crate(b, -0.24, f + 0.22, 0.45, 0.32, -0.2);
    b.cyl(0.045, 0.07, 2.5, 8, WOOD, 0, f + 1.25, 1.6).cyl(0.03, 0.04, 1.7, 6, WOOD, 0, f + 1.35, 0.95, -0.98).skin(SKIN.lampada).ball(0.08, 0xffe7a0, 0, f + 2.54, 1.6, 1).skin();
    rope(b, [0, f + 2.4, 1.6], [0, f + 1.83, 0.24]); rope(b, [0, f + 2.4, 1.6], [0, sheer(1) + 0.05, 3.4]); hook(b, 0, f + 1.8, 0.26, 0.75);
    b.box(0.5, 0.3, 0.02, 0xc2372b, 0.27, f + 2.25, 1.6).box(0.5, 0.09, 0.025, CREAM, 0.27, f + 2.25, 1.6);
    b.cyl(0.12, 0.12, 0.4, 12, 0x3b3f45, 0, deckY(0.85) + 0.14, 2.25, 0, 0, P2);
    person(b, own, 0.3, f, 1.75, { turn: 0.6, role: 'marujo', pose: 'acenando', scale: crew * 0.95 }); person(b, own, -0.5, y, 0.02, { turn: -0.8, role: 'marujo', pose: 'parado', scale: crew * 0.95 });
  } else {
    const y = deckY(0.3), m = 0.55;
    // Cabine baixa, cockpit e bancos
    b.box(0.95, 0.34, 1.2, CREAM, 0, y + 0.2, 0.75).box(1.05, 0.06, 1.3, WOOD, 0, y + 0.39, 0.75).box(0.4, 0.05, 0.4, hull, 0, y + 0.44, 1.05);
    for (const s of [-1, 1]) { for (const z of [0.45, 1.0]) b.add(ring(0.085, 0.022), GOLD, s * 0.48, y + 0.21, z, 0, P2).skin(SKIN.vitrine).cyl(0.08, 0.08, 0.02, 12, 0x5b8290, s * 0.48, y + 0.21, z, 0, 0, P2).skin(); b.box(0.28, 0.07, 1.5, WOOD, s * 0.68, y + 0.2, -1.2); }
    b.box(0.04, 0.05, 0.85, WOOD, 0, y + 0.42, -2.1, 0.1);
    // Mastro, retranca, velas e cordas
    b.cyl(0.04, 0.065, 4.7, 8, 0x8a5b38, 0, y + 2.35, m).skin(SKIN.lampada).ball(0.08, 0xffe7a0, 0, y + 4.72, m, 1).skin().cyl(0.035, 0.035, 2.5, 7, 0x8a5b38, 0, y + 0.83, m - 1.2, P2);
    MAIN.forEach((pair, i) => { for (const g of pair) b.add(g, i % 2 ? 0xfaf2df : hull, 0, y + 0.9, m - 0.05, 0, Math.PI); });
    for (const g of JIB) b.add(g, 0xfaf2df, 0, y + 0.75, m + 0.12);
    rope(b, [0, y + 4.5, m], [0, sheer(1) + 0.05, 3.42]); rope(b, [0, y + 4.6, m], [0, sheer(0) + 0.05, -2.55]);
    for (const s of [-1, 1]) rope(b, [0, y + 4.3, m], [s * 1.02, sheer(0.5) + 0.05, m - 0.1]);
    b.box(0.02, 0.22, 0.5, 0xc2372b, 0, y + 4.55, m - 0.28).box(0.025, 0.07, 0.5, CREAM, 0, y + 4.55, m - 0.28);
    lifebuoy(b, 0, sheer(0) - 0.3, -2.64, Math.PI, 0.8);
    person(b, own, 0.62, y + 0.24 - 0.3 * crew, -1.55, { turn: -P2, role: 'marujo', pose: 'sentado', scale: crew });
  }
  const object = b.mesh(matte);
  const phase = hull % 7;
  return {
    object,
    update(dt, t) {
      object.position.y = Math.sin(t * 1.1 + phase) * 0.09;
      object.rotation.z = Math.sin(t * 0.8 + phase) * 0.035;
      object.updateMatrixWorld(true);
    },
  };
}
