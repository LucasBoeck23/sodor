// Peças de rodagem em medida real: rodeiros, travessa com para-choques, molas. Em metros; y = 0 no topo do trilho.
import * as T from '../../../../vendor/three.min.js';
import { Kit, MAT, P2, TAU, plate, polygon } from '../../miniature_realism/models/kit.js';
import { GAUGE } from '../scale.js';

export { Kit, MAT, P2, TAU, plate, polygon };
export const BLACK = 0x26262a, SOOT = 0x2b2a2b, IRON = 0x3b3936, STEEL = 0xa9acae, BRIGHT = 0xc6c9ca, BRASS = 0xb98d3e, COPPER = 0xa0603a, BEAM = 0x8e241c, SIDES = [-1, 1];
export const finish = (bag, farAt = 64) => { const g = bag.geometry(); g.userData.farAt = farAt; return g; };

/** Rodeiro: aro de aço com friso, raios finos ovais, cubo pequeno. crank = raio do pino das bielas. */
export function wheelset(r, spokes, hex, { crank = 0, tyre = 0.062, spoke = 0.024 } = {}) {
  const b = new Kit();
  b.skin(MAT.ferro).cyl(0.075, 0.075, 1.36, 14, IRON, 0, 0, 0, 0, 0, P2);
  const rim = r - tyre, band = [[rim, -0.062], [r + 0.026, -0.062], [r + 0.03, -0.048], [r + 0.022, -0.034], [r, -0.024], [r - 0.004, 0.06], [r - 0.01, 0.068], [rim, 0.068], [rim, -0.062]];
  for (const s of SIDES) {
    const x = s * (GAUGE + 0.035), lay = { rz: -s * P2 };
    b.skin(MAT.aco).turn(band, 52, STEEL, x, 0, 0, lay);
    b.skin(MAT.gasta).turn([[rim - 0.05, -0.04], [rim + 0.002, -0.05], [rim + 0.002, 0.05], [rim - 0.05, 0.036], [rim - 0.05, -0.04]], 52, hex, x, 0, 0, lay);
    b.turn([[0.001, -0.07], [0.135, -0.065], [0.15, -0.04], [0.145, 0.05], [0.115, 0.075], [0.001, 0.078]], 22, hex, x, 0, 0, lay);
    for (let i = 0; i < spokes; i++) { const a = (i + 0.5) / spokes * TAU, c = Math.cos(a), q = Math.sin(a); b.rod([x, c * 0.12, q * 0.12], [x, c * (rim - 0.035), q * (rim - 0.035)], spoke * 1.35, spoke, hex, 6, 1); }
    b.skin(MAT.aco).cyl(0.068, 0.068, 0.17, 14, 0x77797c, x, 0, 0, 0, 0, P2);
    if (!crank) continue;
    const y = s < 0 ? crank : 0, z = s < 0 ? 0 : crank; // os dois lados defasados 90 graus
    b.skin(MAT.gasta).rod([x + s * 0.02, 0, 0], [x + s * 0.02, y, z], 0.15, 0.115, hex, 14, 2).skin(MAT.aco).cyl(0.05, 0.05, 0.26, 14, STEEL, x + s * 0.14, y, z, 0, 0, P2);
    const from = Math.atan2(-z, -y), big = rim - 0.045, small = rim - 0.17, pts = []; // contrapeso em meia-lua, chapado entre os raios
    for (let i = 0; i <= 10; i++) { const a = from - 0.6 + i * 0.12; pts.push([-Math.sin(a) * big, Math.cos(a) * big]); }
    pts.push([-Math.sin(from + 0.45) * small, Math.cos(from + 0.45) * small], [-Math.sin(from) * (small - 0.03), Math.cos(from) * (small - 0.03)], [-Math.sin(from - 0.45) * small, Math.cos(from - 0.45) * small]);
    b.skin(MAT.gasta).add(plate(polygon(pts), 0.08, 0.008).rotateY(P2), hex, x, 0, 0);
  }
  return finish(b, 84);
}

/** Travessa de 2,4 m com para-choques de haste, gancho com corrente de três elos e mangueira. z = face da travessa. */
export function bufferBeam(b, z, dir, { hex = BEAM, y = 1.05, w = 2.4, h = 0.36, hose = true, plank = false } = {}) {
  b.inside(0, 0, z, dir > 0 ? 0 : Math.PI, 1, b => {
    b.skin(plank ? MAT.madeira : MAT.gasta).box(w, h, plank ? 0.13 : 0.05, hex, 0, y, plank ? -0.065 : -0.025);
    if (!plank) for (const s of SIDES) b.skin(MAT.ferro).rivets(hex, [s * 0.18, y + h * 0.36, 0.002], [s * (w / 2 - 0.08), y + h * 0.36, 0.002], 9, 0.013).rivets(hex, [s * 0.18, y - h * 0.36, 0.002], [s * (w / 2 - 0.08), y - h * 0.36, 0.002], 9, 0.013);
    for (const x of [-0.865, 0.865]) {
      b.skin(MAT.ferro).box(0.34, 0.32, 0.03, BLACK, x, y, 0.015);
      for (const u of SIDES) for (const v of SIDES) b.bolt(IRON, x + u * 0.13, y + v * 0.12, 0.038, 0.02, 'z');
      b.turn([[0.125, 0], [0.118, 0.03], [0.095, 0.06], [0.082, 0.25], [0.094, 0.255], [0.094, 0.285], [0.05, 0.285]], 20, BLACK, x, y, 0.02, { rx: P2 });
      b.skin(MAT.aco).cyl(0.045, 0.045, 0.17, 14, STEEL, x, y, 0.38, P2).turn([[0.045, -0.03], [0.19, -0.006], [0.205, 0.004], [0.2, 0.018], [0.12, 0.034], [0.001, 0.04]], 30, 0x85878a, x, y, 0.445, { rx: P2 });
    }
    b.skin(MAT.ferro).box(0.24, 0.24, 0.025, BLACK, 0, y, 0.013).pipe([[0, y, 0], [0, y + 0.01, 0.15], [0, y + 0.085, 0.215], [0, y + 0.1, 0.15]], 0.028, IRON, 8);
    for (const [k, turn] of [[0, 0], [1, 1], [2, 0]]) { // elos
      const top = y - 0.02 - k * 0.17, q = 0.052; b.pipe([-1, 1, 1, -1, -1].map((s, i) => { const v = i === 0 || i === 1 || i === 4 ? top : top - 0.2; return turn ? [0, v, 0.17 + s * q] : [s * q, v, 0.17]; }), 0.017, IRON, 6);
    }
    if (hose) b.skin(MAT.ferro).pipe([[0.34, y - 0.15, 0.03], [0.34, y + 0.42, 0.05], [0.34, y + 0.5, 0.1]], 0.027, BLACK, 8).skin(MAT.borracha).pipe([[0.34, y + 0.5, 0.1], [0.345, y + 0.44, 0.17], [0.36, y + 0.2, 0.19], [0.35, y + 0.02, 0.13]], 0.034, 0x2a2a2c, 9);
  });
  return b;
}
/** Caixa de graxa com feixe de molas longo e baixo, entre as guias. */
export function axlebox(b, x, y, z, s, { len = 0.95, leaves = 6, frame = 1.0 } = {}) {
  b.skin(MAT.ferro).box(0.15, 0.24, 0.23, BLACK, x, y, z).box(0.05, 0.13, 0.15, IRON, x + s * 0.09, y - 0.03, z);
  const guard = polygon([[-0.34, frame - y], [-0.2, 0], [-0.17, -0.2], [0.17, -0.2], [0.2, 0], [0.34, frame - y], [0.22, frame - y], [0.125, 0.05], [0.125, -0.14], [-0.125, -0.14], [-0.125, 0.05], [-0.22, frame - y]]); // chapa em W
  b.add(plate(guard, 0.022, 0.004).rotateY(-P2), SOOT, x - s * 0.05, y, z);
  for (let i = 0; i < leaves; i++) b.box(0.085, 0.016, len * (1 - i * 0.145), 0x4a4744, x, y + 0.235 - i * 0.017, z);
  b.box(0.11, 0.13, 0.07, IRON, x, y + 0.185, z);
  for (const q of SIDES) b.box(0.06, 0.12, 0.05, SOOT, x, y + 0.28, z + q * len * 0.49);
}
/** Lanterna a óleo de sinalização, com alça. */
export function oilLamp(b, x, y, z, hex = 0xd8d4c8) {
  b.skin(MAT.gasta).box(0.17, 0.22, 0.16, hex, x, y, z).turn([[0.075, 0], [0.06, 0.03], [0.06, 0.06], [0.07, 0.065], [0.001, 0.1]], 14, hex, x, y + 0.11, z).skin(MAT.ferro).turn([[0.06, 0], [0.072, 0.003], [0.072, 0.03], [0.058, 0.034]], 20, BLACK, x, y - 0.01, z + 0.078, { rx: P2 }).pipe([[x - 0.07, y + 0.12, z], [x - 0.06, y + 0.27, z], [x + 0.06, y + 0.27, z], [x + 0.07, y + 0.12, z]], 0.008, IRON, 5);
}
