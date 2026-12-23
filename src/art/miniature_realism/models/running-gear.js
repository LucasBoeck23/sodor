// O que locomotivas, tênder e vagões têm em comum: rodeiros, travessa com para-choques, engate e mangueira.
import * as T from '../../../../vendor/three.min.js';
import { Kit, MAT, P2, TAU, plate, polygon } from './kit.js';

export const BLACK = 0x1c1c20, SOOT = 0x232327, STEEL = 0xb4b8bb, DARK = 0x3a3b40, BRASS = 0xd9a441, COPPER = 0xb8683a, RED = 0x8f1f1a, CREAM = 0xe8d9b4, CRANK = 0.3;
/** Acima deste tamanho de vista vale a forma simplificada (engine/crowd.js e stage.js). */
export const finish = (bag, farAt = 64) => { const g = bag.geometry(); g.userData.farAt = farAt; return g; };

/** Rodeiro com friso, raios vazados e cubo. crank = pino da manivela e contrapeso, defasados 90 graus entre os lados. */
export function wheelset(r, spokes, hex, { crank = false } = {}) {
  const b = new Kit();
  b.skin(MAT.aco).cyl(0.062, 0.062, 1.36, 12, 0x77797d, 0, 0, 0, 0, 0, P2);
  const tyre = [[r - 0.075, -0.07], [r + 0.036, -0.07], [r + 0.046, -0.05], [r + 0.03, -0.034], [r + 0.004, -0.022], [r - 0.004, 0.058], [r - 0.014, 0.07], [r - 0.075, 0.07], [r - 0.075, -0.07]];
  const rim = [[r - 0.125, -0.045], [r - 0.07, -0.05], [r - 0.07, 0.05], [r - 0.125, 0.045], [r - 0.125, -0.045]];
  for (const s of [-1, 1]) {
    const x = s * 0.72, lay = { rz: -s * P2 };
    b.skin(MAT.aco).turn(tyre, 44, STEEL, x, 0, 0, lay).skin(MAT.tinta).turn(rim, 44, hex, x, 0, 0, lay);
    b.turn([[0.001, -0.075], [0.125, -0.07], [0.15, -0.045], [0.15, 0.045], [0.12, 0.075], [0.001, 0.08]], 22, hex, x, 0, 0, lay);
    for (let i = 0; i < spokes; i++) { const a = i / spokes * TAU, c = Math.cos(a), q = Math.sin(a); b.rod([x, c * 0.12, q * 0.12], [x, c * (r - 0.1), q * (r - 0.1)], 0.031, 0.022, hex, 6, 1); }
    b.skin(MAT.aco).cyl(0.06, 0.06, 0.19, 14, STEEL, x, 0, 0, 0, 0, P2).bolt(0x8a8c90, x + s * 0.1, 0, 0, 0.028);
    if (!crank) continue;
    const y = s < 0 ? CRANK : 0, z = s < 0 ? 0 : CRANK; // de acordo com o giro das bielas em locomotive.js
    b.skin(MAT.tinta).rod([x + s * 0.02, 0, 0], [x + s * 0.02, y, z], 0.13, 0.105, hex, 14, 2).skin(MAT.aco).cyl(0.052, 0.052, 0.34, 12, STEEL, x + s * 0.17, y, z, 0, 0, P2);
    const from = Math.atan2(-z, -y), big = r - 0.12, small = r - 0.27, pts = [];
    for (let i = 0; i <= 10; i++) { const a = from - 0.62 + i * 0.124; pts.push([Math.sin(a) * big, Math.cos(a) * big]); }
    for (let i = 10; i >= 0; i--) { const a = from - 0.56 + i * 0.112; pts.push([Math.sin(a) * small, Math.cos(a) * small]); }
    b.skin(MAT.tinta).add(plate(polygon(pts.map(([u, v]) => [-u, v])), 0.09, 0.012).rotateY(P2), hex, x + s * 0.012, 0, 0);
  }
  return finish(b, 84);
}

/** Travessa com para-choques, engate de parafuso e mangueira do freio. dir = 1 na frente, -1 atrás. */
export function bufferBeam(b, z, dir, { hex = RED, lining = CREAM } = {}) {
  b.inside(0, 0, z, dir > 0 ? 0 : Math.PI, 1, b => {
    b.skin(MAT.tinta).box(2.16, 0.36, 0.09, hex, 0, 0.93, 0);
    b.box(2.06, 0.012, 0.006, lining, 0, 1.075, 0.047).box(2.06, 0.012, 0.006, lining, 0, 0.785, 0.047);
    for (const s of [-1, 1]) b.box(0.012, 0.3, 0.006, lining, s * 1.03, 0.93, 0.047);
    b.rivets(hex, [-0.42, 1.04, 0.048], [0.42, 1.04, 0.048], 8, 0.014).rivets(hex, [-0.42, 0.82, 0.048], [0.42, 0.82, 0.048], 8, 0.014);
    for (const x of [-0.72, 0.72]) {
      b.skin(MAT.ferro).box(0.36, 0.32, 0.03, BLACK, x, 0.93, 0.055);
      for (const u of [-1, 1]) for (const v of [-1, 1]) b.bolt(0x55565b, x + u * 0.14, 0.93 + v * 0.12, 0.078, 0.022, 'z');
      b.skin(MAT.tinta).turn([[0.13, 0], [0.12, 0.03], [0.092, 0.06], [0.085, 0.2], [0.098, 0.205], [0.098, 0.235], [0.06, 0.235]], 20, BLACK, x, 0.93, 0.06, { rx: P2 });
      b.skin(MAT.aco).cyl(0.052, 0.052, 0.12, 14, STEEL, x, 0.93, 0.34, P2).turn([[0.001, 0], [0.17, 0.004], [0.178, 0.016], [0.172, 0.03], [0.1, 0.046], [0.001, 0.052]], 26, 0xc4c8ca, x, 0.93, 0.37, { rx: P2 });
    }
    // Gancho, fuso e elo
    b.skin(MAT.aco).box(0.15, 0.17, 0.02, DARK, 0, 0.93, 0.055).pipe([[0, 0.93, 0.05], [0, 0.94, 0.17], [0, 1.0, 0.215], [0, 1.02, 0.17]], 0.026, 0x6d6f74, 8);
    b.pipe([[-0.055, 0.93, 0.13], [-0.055, 0.74, 0.17], [0.055, 0.74, 0.17], [0.055, 0.93, 0.13]], 0.014, 0x85878b, 6).cyl(0.02, 0.02, 0.2, 8, STEEL, 0, 0.66, 0.175).pipe([[-0.05, 0.58, 0.175], [-0.04, 0.46, 0.18], [0.04, 0.46, 0.18], [0.05, 0.58, 0.175]], 0.014, 0x85878b, 6).cyl(0.03, 0.03, 0.13, 10, 0x6d6f74, 0, 0.59, 0.175, 0, 0, P2);
    // Mangueira do freio a vácuo
    b.skin(MAT.ferro).pipe([[0.3, 0.78, 0.03], [0.3, 1.24, 0.06], [0.3, 1.32, 0.12]], 0.024, BLACK, 8).skin(MAT.borracha).pipe([[0.3, 1.32, 0.12], [0.31, 1.25, 0.2], [0.33, 1.06, 0.215], [0.32, 0.93, 0.17]], 0.031, 0x27272a, 9).skin(MAT.latao).cyl(0.038, 0.038, 0.05, 10, BRASS, 0.3, 1.3, 0.12, 0.6);
  });
  return b;
}
/** Feixe de molas com caixa de graxa. x = face externa. */
export function axlebox(b, x, y, z, s, { springs = 5, len = 0.84 } = {}) {
  b.skin(MAT.ferro).box(0.12, 0.25, 0.24, BLACK, x, y, z).box(0.03, 0.15, 0.16, 0x2b2b30, x + s * 0.07, y - 0.02, z).skin(MAT.latao).cyl(0.03, 0.03, 0.02, 8, BRASS, x + s * 0.09, y + 0.03, z, 0, 0, P2);
  for (const q of [-1, 1]) b.skin(MAT.ferro).box(0.05, 0.46, 0.05, SOOT, x, y + 0.08, z + q * 0.155, q * 0.1).bolt(0x55565b, x + s * 0.03, y - 0.14, z + q * 0.13, 0.016);
  b.skin(MAT.aco);
  for (let i = 0; i < springs; i++) b.box(0.075, 0.021, len * (1 - i * 0.17), 0x4b4d52, x, y + 0.29 - i * 0.026, z);
  b.box(0.1, 0.15, 0.06, 0x3a3b40, x, y + 0.24, z);
  for (const q of [-1, 1]) b.rod([x, y + 0.29, z + q * len * 0.47], [x, y + 0.42, z + q * len * 0.5], 0.018, 0.018, 0x4b4d52, 6, 1);
}
/** Placa fundida: fundo pintado, borda e números em relevo. Oval, virada para +z local. */
export function castPlate(b, value, r, field, digits) {
  const oval = { rx: P2, sz: 1, sx: 1.4 };
  b.skin(MAT.latao).turn([[0.001, 0], [r, 0], [r, 0.022], [r * 0.985, 0.03], [r * 0.88, 0.03], [r * 0.87, 0.02], [0.001, 0.02]], 34, BRASS, 0, 0, 0, oval);
  b.skin(MAT.tinta).turn([[r * 0.868, 0.016], [r * 0.868, 0.024], [0.001, 0.024]], 34, field, 0, 0, 0, oval);
  b.skin(MAT.latao); digits(value);
}
export { P2, TAU, Kit, MAT, plate, polygon };
