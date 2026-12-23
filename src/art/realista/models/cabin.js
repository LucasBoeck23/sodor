// Interior da cabine, em metros: uma cabine de trabalho inglesa de cerca de 1910, gasta e com fuligem.
// Fundo da caldeira chato, preto, com o topo redondo; latão só nas torneiras e nos aros; chapa rebitada creme em cima e
// marrom embaixo; piso de pranchas; carvão no fundo. Sem velocímetro nem luz elétrica: na época não havia.
// Mesma interface de components/cabin.js. Frente em +z; quem olha está em z menor.
import * as T from '../../../../vendor/three.min.js';
import { rng } from '../../../engine/geo.js';
import { lightUniforms } from '../../../engine/daylight.js';
import { face, trace, number } from '../../../components/ornaments.js';
import { model, sheltered } from '../../miniature_realism/materials/surfaces.js';
import { Kit, MAT, P2, plate, polygon, IRON, SIDES } from './rolling.js';
import { locoBody, lumps } from './locomotive.js';


const FLOOR = 1.52, FRONT = -1.19, BACK = -1.44, HOLE = 2.02, TOP = 3.24, X = 1.2, RR = 2.15, UP = TOP - Math.cos(0.62) * 2.16;
// Metais de uso diário: escurecidos pela mão e pelo vapor
const BRASS = 0x8f6f3a, COPPER = 0x74462e, STEEL = 0x6c6d6c, BRIGHT = 0x868786;
const BUFF = 0xa89a78, BROWN = 0x3a2a20, BLACKED = 0x232222, OAK = 0x6b5038, FACE = 0xd6d0bd, INK = 0x1c1a18;
const inner = sheltered(model, 0.8, 0.42), outer = sheltered(model, 1, 0.3), once = make => { let g; return () => g ??= make(); };
const roofAt = x => UP + Math.sqrt(RR * RR - x * x), arc = (r, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const a = 0.6 - 1.2 * i / n; return [Math.sin(a) * r, UP + Math.cos(a) * r]; });

// ---------- Mostradores: aro fino de latão, face esmaltada fosca
const SWEEP = 2.25;
function dial(b, x, y, z, r, { steps, values, danger }) {
  b.skin(MAT.gasta).cyl(r * 0.96, r * 0.9, 0.07, 32, BLACKED, x, y, z + 0.03, P2).skin(MAT.latao).turn([[r, 0], [r * 1.1, 0.004], [r * 1.11, 0.022], [r * 1.05, 0.032], [r * 0.99, 0.024]], 40, BRASS, x, y, z, { rx: -P2 }).skin(MAT.figura).cyl(r, r, 0.006, 36, FACE, x, y, z - 0.006, P2);
  for (let i = 0; i < 6; i++) b.skin(MAT.ferro).ball(0.006, IRON, x + Math.sin(i * 1.047) * r * 1.07, y + Math.cos(i * 1.047) * r * 1.07, z - 0.03, 0);
  b.skin(MAT.figura); const f = face(x, y, z - 0.0095, 'back'), at = (a, q) => [Math.sin(a) * q * r, Math.cos(a) * q * r], n = steps * 5;
  trace(b, f, Array.from({ length: 33 }, (_, i) => at(-SWEEP + 2 * SWEEP * i / 32, 0.9)), r * 0.012, INK);
  for (let i = 0; i <= n; i++) { const a = -SWEEP + 2 * SWEEP * i / n; trace(b, f, [at(a, i % 5 ? 0.83 : 0.74), at(a, 0.9)], r * (i % 5 ? 0.011 : 0.026), INK); }
  if (danger) trace(b, f, [at(-SWEEP + 2 * SWEEP * danger, 0.66), at(-SWEEP + 2 * SWEEP * danger, 0.93)], r * 0.035, 0x9a2418);
  values?.forEach((v, i) => { const [u, w] = at(-SWEEP + 2 * SWEEP * i / (values.length - 1), 0.57); number(b, { ...f, o: [f.o[0] - u, f.o[1] + w, f.o[2]] }, v, r * 0.15, INK); });
}
const needle = r => new Kit().skin(MAT.figura).box(r * 0.035, r * 0.95, 0.003, INK, 0, r * 0.3, 0).box(r * 0.075, r * 0.2, 0.003, INK, 0, -r * 0.16, 0).skin(MAT.latao).cyl(r * 0.06, r * 0.06, 0.01, 14, BRASS, 0, 0, 0, P2).geometry();
/** Torneira de vapor: castelo de latão, haste e volante de ferro com raios. */
function valve(b, x, y, z, r = 0.04) {
  b.skin(MAT.latao).turn([[0.028, 0], [0.028, 0.02], [0.02, 0.026], [0.02, 0.05], [0.026, 0.053], [0.026, 0.068], [0.012, 0.074]], 12, BRASS, x, y, z, { rx: -P2 }).skin(MAT.aco).rod([x, y, z - 0.07], [x, y, z - 0.125], 0.007, 0.007, STEEL, 7, 1);
  b.skin(MAT.ferro).add(new T.TorusGeometry(r, r * 0.15, 8, 28), 0x2a2928, x, y, z - 0.118); for (let i = 0; i < 5; i++) { const a = i * 1.257; b.rod([x, y, z - 0.118], [x + Math.sin(a) * r, y + Math.cos(a) * r, z - 0.118], r * 0.13, r * 0.1, 0x2a2928, 6, 1); }
}
const union = (b, x, y, z, r = 0.02) => b.skin(MAT.latao).cyl(r, r, 0.022, 6, BRASS, x, y, z).cyl(r * 0.8, r * 0.8, 0.04, 12, BRASS, x, y, z);

/** Fundo da caldeira e tudo o que é preso nele. */
function backhead(b) {
  const s = new T.Shape(), w = 0.66; s.moveTo(-0.6, FLOOR - 0.04); s.lineTo(-w, 2.3); s.absarc(0, 2.33, w, Math.PI, 0, true); s.lineTo(0.6, FLOOR - 0.04); s.closePath();
  const hole = new T.Path(); hole.absellipse(0, HOLE, 0.2, 0.15, 0, Math.PI * 2, true); s.holes.push(hole);
  b.skin(MAT.gasta).add(plate(s, 0.3, 0.035, 30), BLACKED, 0, 0, BACK + 0.15);
  const edge = Array.from({ length: 27 }, (_, i) => { const a = Math.PI * (i - 3) / 20; return i < 3 || i > 23 ? [(i < 3 ? 1 : -1) * 0.575, 1.65 + (i < 3 ? i : 26 - i) * 0.21] : [Math.cos(a) * (w - 0.055), 2.33 + Math.sin(a) * (w - 0.055)]; });
  b.skin(MAT.ferro); for (const [x, y] of edge) b.ball(0.0125, BLACKED, x, y, BACK, 1);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) { const x = -0.4 + i * 0.2, y = 1.66 + j * 0.15; if (Math.hypot(x / 0.32, (y - HOLE) / 0.26) > 1 && Math.hypot(x, y - 2.33) < 0.55 || y < 1.75) b.ball(0.0085, BLACKED, x, y, BACK, 0); } // estais
  // Boca da fornalha: anel, porta articulada aberta para a esquerda, corrente e aba
  b.skin(MAT.ferro).add(new T.TorusGeometry(0.2, 0.02, 10, 40).scale(1.06, 0.8, 1), 0x35302c, 0, HOLE, BACK - 0.006);
  b.inside(0.25, HOLE, BACK - 0.03, 1.95, 1, b => { b.skin(MAT.gasta).turn([[0.001, 0], [0.2, 0], [0.205, 0.012], [0.19, 0.022], [0.06, 0.05], [0.001, 0.052]], 32, 0x2c2926, -0.21, 0, 0, { rx: -P2, sz: 0.78 }).skin(MAT.ferro).rod([0, -0.13, 0], [0, 0.13, 0], 0.014, 0.014, IRON, 8, 1); for (const y of [-0.07, 0.07]) b.box(0.24, 0.032, 0.012, IRON, -0.11, y, -0.045); b.skin(MAT.aco).pipe([[-0.36, 0.03, -0.04], [-0.4, 0.03, -0.09], [-0.4, -0.06, -0.09]], 0.009, BRIGHT, 8); });
  b.skin(MAT.ferro).box(0.52, 0.02, 0.17, 0x35302c, 0, HOLE - 0.195, BACK - 0.07, 0.12).rod([-0.23, HOLE - 0.21, BACK - 0.02], [-0.23, HOLE - 0.33, BACK], 0.01, 0.01, IRON, 6, 1).rod([0.23, HOLE - 0.21, BACK - 0.02], [0.23, HOLE - 0.33, BACK], 0.01, 0.01, IRON, 6, 1);
  for (let i = 0; i < 9; i++) b.skin(MAT.aco).add(new T.TorusGeometry(0.013, 0.0035, 5, 10), STEEL, -0.27 - Math.sin(i * 0.3) * 0.02, HOLE + 0.24 - i * 0.021, BACK - 0.03, 0, i % 2 * P2);
  // Prateleira de esquentar, com almotolia, chaleira esmaltada e estopa
  const sy = 2.27; b.skin(MAT.aco).box(0.46, 0.012, 0.13, 0x807a70, 0, sy, BACK - 0.065).pipe([[-0.23, sy + 0.012, BACK - 0.01], [-0.23, sy + 0.035, BACK - 0.13], [0.23, sy + 0.035, BACK - 0.13], [0.23, sy + 0.012, BACK - 0.01]], 0.006, STEEL, 7);
  b.skin(MAT.latao).turn([[0.044, 0], [0.047, 0.006], [0.047, 0.07], [0.036, 0.085], [0.014, 0.112], [0.012, 0.13]], 22, 0x7e5238, -0.14, sy + 0.007, BACK - 0.065).rod([-0.14, sy + 0.125, BACK - 0.065], [-0.215, sy + 0.24, BACK - 0.09], 0.007, 0.003, 0x7e5238, 7, 1);
  b.skin(MAT.tinta).turn([[0.045, 0], [0.056, 0.012], [0.058, 0.045], [0.042, 0.08], [0.03, 0.086], [0.028, 0.092], [0.006, 0.1], [0.008, 0.112], [0.001, 0.116]], 24, 0x39443f, 0.04, sy + 0.007, BACK - 0.068).rod([0.09, sy + 0.035, BACK - 0.068], [0.135, sy + 0.085, BACK - 0.068], 0.011, 0.007, 0x39443f, 8, 1).skin(MAT.ferro).pipe([[0.005, sy + 0.08, BACK - 0.068], [0.005, sy + 0.145, BACK - 0.068], [0.075, sy + 0.145, BACK - 0.068], [0.075, sy + 0.08, BACK - 0.068]], 0.004, IRON, 6);
  b.skin(MAT.couro); for (let i = 0; i < 6; i++) b.egg(0.03, 0.016, 0.026, i % 2 ? 0x8b8068 : 0x6d6350, 0.185 + Math.sin(i * 2.1) * 0.02, sy + 0.02 + i * 0.004, BACK - 0.06 + Math.cos(i * 1.7) * 0.02, i, i * 2, 0, 0);
  // Visores de nível: torneiras de latão e proteção de vidro grosso em três faces
  for (const s of SIDES) {
    const x = s * 0.38, y0 = 2.42, y1 = 2.74;
    b.skin(MAT.figura).box(0.05, 0.23, 0.003, FACE, x, 2.58, BACK - 0.012); for (let i = 0; i < 9; i++) b.box(0.058, 0.007, 0.0035, INK, x, 2.485 + i * 0.024, BACK - 0.0135, 0, 0, 0.6);
    for (const y of [y0, y1]) b.skin(MAT.latao).turn([[0.036, 0], [0.036, 0.012], [0.02, 0.018], [0.02, 0.05]], 14, BRASS, x, y, BACK, { rx: -P2 }).cyl(0.019, 0.019, 0.06, 6, BRASS, x, y, BACK - 0.055).rod([x, y, BACK - 0.05], [x + s * 0.05, y, BACK - 0.055], 0.011, 0.009, BRASS, 8, 1).skin(MAT.aco).rod([x + s * 0.05, y + 0.005, BACK - 0.06], [x + s * 0.055, y - 0.09, BACK - 0.075], 0.006, 0.005, STEEL, 7, 1);
    b.skin(MAT.latao); for (const q of SIDES) b.box(0.006, 0.26, 0.007, BRASS, x + q * 0.034, 2.58, BACK - 0.092); for (const y of [2.455, 2.705]) b.box(0.074, 0.008, 0.08, BRASS, x, y, BACK - 0.052);
    b.skin(MAT.latao).pipe([[x, y0 - 0.03, BACK - 0.055], [x, y0 - 0.12, BACK - 0.05], [x + s * 0.17, y0 - 0.22, BACK - 0.03], [x + s * 0.17, FLOOR, BACK - 0.03]], 0.0075, COPPER, 8); union(b, x, y0 - 0.055, BACK - 0.055, 0.014);
  }
  // Regulador: caixa de vedação e quadrante de aço
  b.skin(MAT.gasta).turn([[0.09, 0], [0.09, 0.016], [0.055, 0.024], [0.05, 0.06], [0.062, 0.062], [0.062, 0.078], [0.022, 0.08]], 28, BLACKED, 0, 2.62, BACK, { rx: -P2 }).skin(MAT.ferro); for (let i = 0; i < 6; i++) b.cyl(0.011, 0.011, 0.012, 6, IRON, Math.sin(i * 1.047 + 0.5) * 0.074, 2.62 + Math.cos(i * 1.047 + 0.5) * 0.074, BACK - 0.022, P2);
  b.skin(MAT.aco).add(new T.TorusGeometry(0.27, 0.008, 7, 26, 1.35).rotateZ(Math.PI - 0.5), 0x8b8c8b, 0, 2.62, BACK - 0.045);
}

function interior(spec) {
  const b = new Kit(), tank = !spec.tender, own = rng(31 + spec.number), z1 = tank ? -2.78 : -2.7, len = FRONT - z1, mid = (FRONT + z1) / 2;
  // ---------- Piso: pranchas gastas, chapa xadrez diante da fornalha
  for (let i = 0; i < 13; i++) b.skin(MAT.madeira).box(0.178, 0.03, len, [0x54402f, 0x4a3829, 0x5c4735, 0x4f3d2d][own() * 4 | 0], -1.08 + i * 0.18, FLOOR - 0.018 + own() * 0.003, mid);
  b.skin(MAT.aco).box(0.94, 0.008, 0.56, 0x5a5754, 0, FLOOR + 0.004, -1.76); for (let i = 0; i < 15; i++) for (let j = 0; j < 9; j++) b.skin(MAT.aco).box(0.034, 0.004, 0.008, 0x77736e, -0.43 + i * 0.0615, FLOOR + 0.009, -2.0 + j * 0.0615, 0, (i + j) % 2 ? 0.78 : -0.78);

  // ---------- Anteparo da frente: chapa rebitada, com os dois óculos de vidro
  const p = polygon([[-X, FLOOR - 0.05], [X, FLOOR - 0.05], [X, TOP - 0.03], ...arc(RR - 0.03).slice(1, -1), [-X, TOP - 0.03]]); for (const x of SIDES) { const h = new T.Path(); h.absarc(x * 0.79, 2.9, 0.205, 0, Math.PI * 2, true); p.holes.push(h); }
  b.skin(MAT.tinta).add(plate(p, 0.022, 0.003, 26), BUFF, 0, 0, FRONT + 0.011);
  for (const s of SIDES) { const x = s * 0.79;
    b.skin(MAT.latao).turn([[0.198, 0], [0.24, 0.003], [0.24, 0.012], [0.215, 0.024], [0.2, 0.024], [0.196, 0.0]], 44, BRASS, x, 2.9, FRONT, { rx: -P2 }); for (let i = 0; i < 10; i++) b.skin(MAT.ferro).ball(0.0055, IRON, x + Math.sin(i * 0.628) * 0.229, 2.9 + Math.cos(i * 0.628) * 0.229, FRONT - 0.014, 0);
    b.skin(MAT.latao).box(0.03, 0.05, 0.02, BRASS, x, 2.68, FRONT - 0.015).skin(MAT.ferro).box(0.03, 0.03, 0.012, IRON, x, 3.13, FRONT - 0.01); }
  b.skin(MAT.tinta).box(2 * X - 0.02, 0.86, 0.008, BROWN, 0, FLOOR + 0.42, FRONT - 0.003); // barrado escuro
  // ---------- Laterais e colunas de cantoneira. O vão da porta e da janela é o do casco.
  for (const s of SIDES) {
    const x = s * (X - 0.004), panel = (a, c, y0, y1, hex) => b.skin(MAT.tinta).box(0.006, y1 - y0, a - c, hex, x, (y0 + y1) / 2, (a + c) / 2);
    const end = tank ? -1.5 : -2.24, low = tank ? -2.11 : -2.6;
    panel(FRONT, end, 2.42, TOP - 0.03, BUFF); panel(FRONT, low, FLOOR, 2.3, BROWN); panel(FRONT, tank ? -1.5 : -2.24, 2.3, 2.42, BUFF); if (tank) { panel(-2.62, z1, FLOOR, 2.38, BROWN); panel(-2.62, z1, 2.38, TOP - 0.03, BUFF); panel(-1.5, -2.62, 3.09, TOP - 0.03, BUFF); }
    for (const z of [FRONT - 0.03, end + 0.02]) { b.skin(MAT.tinta).box(0.045, TOP - FLOOR - 0.04, 0.007, BROWN, x - s * 0.024, (TOP + FLOOR) / 2, z).box(0.007, TOP - FLOOR - 0.04, 0.045, BROWN, x - s * 0.006, (TOP + FLOOR) / 2, z - 0.01); for (let i = 0; i < 16; i++) b.skin(MAT.ferro).ball(0.007, BROWN, x - s * 0.01, FLOOR + 0.06 + i * 0.104, z - 0.018, 0); }
    // Descanso de braço de carvalho, com a borda polida pelo uso
    b.skin(MAT.madeira).box(0.13, 0.034, tank ? 0.62 : 0.4, 0x7a5a3d, s * 1.17, 2.415, tank ? -1.81 : -2.42);
    // Assento dobrável simples, de tábua, com mão-francesa
    b.skin(MAT.madeira).box(0.3, 0.03, 0.36, OAK, s * 1.03, 2.12, tank ? -1.76 : -2.0).skin(MAT.ferro); for (const z of tank ? [-1.62, -1.9] : [-1.86, -2.14]) b.rod([s * 1.18, 1.86, z], [s * 0.92, 2.1, z], 0.01, 0.01, IRON, 6, 1);
    b.skin(MAT.aco).pipe([[s * 1.14, 2.52, FRONT - 0.32], [s * 1.1, 2.55, FRONT - 0.32], [s * 1.1, 3.06, FRONT - 0.32], [s * 1.14, 3.09, FRONT - 0.32]], 0.013, STEEL, 9);
  }
  // ---------- Teto: chapa creme encardida entre arcos de cantoneira
  const strip = (r0, r1) => polygon([...arc(r0, 22), ...arc(r1, 22).reverse()]); b.skin(MAT.tinta).add(plate(strip(RR - 0.015, RR - 0.028), len, 0), 0x9c8f70, 0, 0, mid);
  for (const z of [FRONT - 0.04, mid, z1 + 0.06]) { b.add(plate(strip(RR - 0.028, RR - 0.075), 0.008, 0), 0x857a60, 0, 0, z).add(plate(strip(RR - 0.028, RR - 0.036), 0.05, 0), 0x857a60, 0, 0, z - 0.02); for (let i = 0; i < 17; i++) { const a = -0.54 + i * 0.0675; b.skin(MAT.ferro).ball(0.006, 0x857a60, Math.sin(a) * (RR - 0.037), UP + Math.cos(a) * (RR - 0.037), z - 0.03, 0); } b.skin(MAT.tinta); }

  backhead(b);
  // ---------- Coletor de vapor e canos de cobre, com braçadeiras
  const my = 3.07, mz = FRONT - 0.09; b.skin(MAT.latao).cyl(0.032, 0.032, 0.5, 20, BRASS, 0, my, mz, 0, 0, P2); for (const s of SIDES) b.turn([[0.045, 0], [0.045, 0.016], [0.032, 0.02], [0.02, 0.032], [0.001, 0.035]], 18, BRASS, s * 0.25, my, mz, { rz: -s * P2 }); b.cyl(0.03, 0.036, 0.13, 16, BRASS, 0, my - 0.07, mz);
  for (const x of [-0.18, -0.06, 0.06, 0.18]) valve(b, x, my, mz - 0.03, 0.036);
  b.skin(MAT.latao).pipe([[0, my, mz], [0, my + 0.07, mz + 0.03]], 0.008, COPPER, 8);
  for (const s of SIDES) {
    b.skin(MAT.latao).pipe([[s * 0.18, my - 0.03, mz], [s * 0.18, my - 0.07, mz + 0.02], [s * 0.72, 2.6, FRONT - 0.05], [s * 1.0, 2.58, FRONT - 0.05], [s * 1.0, FLOOR, FRONT - 0.05]], 0.015, COPPER, 10).pipe([[s * 0.06, my + 0.03, mz], [s * 0.06, my + 0.06, mz + 0.03], [s * 0.42, 3.24, FRONT - 0.03], [s * 1.06, 3.2, FRONT - 0.03], [s * 1.06, 2.5, FRONT - 0.03]], 0.0085, COPPER, 8);
    for (const y of [1.75, 2.45]) { union(b, s * 1.0, y, FRONT - 0.05, 0.024); b.skin(MAT.ferro).box(0.06, 0.014, 0.05, IRON, s * 1.0, y - 0.12, FRONT - 0.028); }
    // Injetor, embaixo, com a torneira de água
    b.skin(MAT.latao).turn([[0.03, 0], [0.045, 0.006], [0.045, 0.03], [0.03, 0.04], [0.026, 0.1], [0.04, 0.12], [0.04, 0.17], [0.026, 0.19], [0.034, 0.26], [0.045, 0.27], [0.045, 0.29], [0.03, 0.3]], 18, 0x9c7a40, s * 1.0, 1.95, FRONT - 0.06); valve(b, s * 0.87, 2.24, FRONT - 0.03, 0.046);
  }
  // ---------- Manômetros
  const gz = FRONT - 0.05; dial(b, 0, 3.3, gz, 0.125, { steps: 6, values: [0, 2, 4, 6, 8, 10, 12], danger: 0.84 }); dial(b, -0.27, 3.22, gz, 0.075, { steps: 3, values: [0, 10, 20, 30] }); dial(b, 0.27, 3.22, gz, 0.075, { steps: 4, danger: 0.8 });
  b.skin(MAT.gasta).rod([0, 3.49, FRONT], [0, 3.49, FRONT - 0.16], 0.007, 0.007, IRON, 6, 1).turn([[0.045, 0], [0.036, 0.03], [0.016, 0.045], [0.012, 0.06]], 18, IRON, 0, 3.455, FRONT - 0.17); // lamparina dos mostradores
  b.skin(MAT.latao).box(0.24, 0.1, 0.006, BRASS, 0.62, 2.62 + 0.7, FRONT - 0.004).skin(MAT.figura); number(b, face(0.62, 3.32, FRONT - 0.008, 'back'), spec.number, 0.06, INK);

  // ---------- Maquinista: setor dentado da reversão e válvula do freio a vácuo
  const rx = -0.9, rz = -1.86; for (const q of SIDES) { b.skin(MAT.aco).add(plate(polygon([...Array.from({ length: 13 }, (_, i) => { const a = -0.5 + i / 12; return [Math.sin(a) * 0.75, Math.cos(a) * 0.75]; }), ...Array.from({ length: 13 }, (_, i) => { const a = 0.5 - i / 12; return [Math.sin(a) * 0.69, Math.cos(a) * 0.69]; })]), 0.012, 0.002).rotateY(-P2), 0x8b8c8b, rx + q * 0.03, FLOOR + 0.02, rz); }
  for (let i = 0; i < 17; i++) { const a = -0.44 + i * 0.055; b.box(0.066, 0.014, 0.012, 0x6e6d6b, rx, FLOOR + 0.02 + Math.cos(a) * 0.752, rz + Math.sin(a) * 0.752, a); } b.skin(MAT.ferro).box(0.16, 0.05, 0.9, IRON, rx, FLOOR + 0.02, rz).rod([rx + 0.05, FLOOR, rz - 0.35], [rx + 0.04, FLOOR + 0.66, rz - 0.33], 0.014, 0.012, IRON, 7, 1).rod([rx + 0.05, FLOOR, rz + 0.35], [rx + 0.04, FLOOR + 0.66, rz + 0.33], 0.014, 0.012, IRON, 7, 1);
  b.skin(MAT.latao).turn([[0.055, 0], [0.055, 0.02], [0.04, 0.03], [0.05, 0.08], [0.072, 0.09], [0.072, 0.11], [0.03, 0.13]], 22, BRASS, -0.62, 2.72, FRONT - 0.15, {}).pipe([[-0.62, 2.72, FRONT - 0.15], [-0.62, 2.5, FRONT - 0.13], [-0.7, 2.38, FRONT - 0.08], [-0.7, FLOOR, FRONT - 0.08]], 0.024, COPPER, 11).skin(MAT.ferro).box(0.06, 0.05, 0.14, IRON, -0.62, 2.76, FRONT - 0.07);
  // ---------- Foguista: coluna do freio de mão e alavancas do cinzeiro
  b.skin(MAT.gasta).turn([[0.11, 0], [0.11, 0.02], [0.05, 0.05], [0.036, 0.12], [0.032, 0.78], [0.05, 0.8], [0.05, 0.86], [0.02, 0.88]], 20, 0x2b2a2b, 0.9, FLOOR, -1.74).skin(MAT.aco).rod([0.9, FLOOR + 0.86, -1.74], [0.9, FLOOR + 0.98, -1.74], 0.014, 0.014, STEEL, 9, 1).rod([0.73, FLOOR + 0.96, -1.83], [1.06, FLOOR + 0.96, -1.66], 0.012, 0.012, STEEL, 8, 1).skin(MAT.madeira).rod([0.74, FLOOR + 0.96, -1.825], [0.74, FLOOR + 1.08, -1.825], 0.016, 0.019, OAK, 10, 3);
  for (const x of [0.42, 0.5]) b.skin(MAT.aco).rod([x, FLOOR, -1.6], [x, FLOOR + 0.3, -1.66], 0.009, 0.008, STEEL, 7, 1).ball(0.017, STEEL, x, FLOOR + 0.31, -1.662, 1);

  // ---------- Ferramentas: pá encostada, balde
  b.inside(0.62, FLOOR + 0.02, z1 + 0.3, -0.95, 1, q => { q.tilted(0, 0, 0, -0.2).skin(MAT.madeira).rod([0, 0.3, 0], [0, 0.98, 0.02], 0.019, 0.016, 0x7a5a3d, 10, 2).rod([-0.055, 1.0, 0.02], [0.055, 1.0, 0.02], 0.015, 0.015, 0x7a5a3d, 9, 2).skin(MAT.aco).add(plate(polygon([[-0.11, 0.3], [-0.13, 0.04], [-0.1, 0], [0.1, 0], [0.13, 0.04], [0.11, 0.3], [0.03, 0.36], [-0.03, 0.36]]), 0.004, 0), 0x8d8b88, 0, 0, 0); for (const s of SIDES) q.box(0.004, 0.27, 0.04, 0x8d8b88, s * 0.12, 0.17, 0.02); });
  b.skin(MAT.gasta).turn([[0.1, 0], [0.105, 0.005], [0.138, 0.24], [0.142, 0.245], [0.134, 0.242], [0.1, 0.02], [0.001, 0.018]], 26, 0x6d6c69, -0.6, FLOOR, z1 + 0.27).skin(MAT.ferro).add(new T.TorusGeometry(0.137, 0.004, 6, 22, Math.PI), IRON, -0.6, FLOOR + 0.24, z1 + 0.27, 0.5); lumps(b, 9, 12, [-0.6, FLOOR + 0.12, z1 + 0.27], [0.07, 0.07, 0.07], 0.035);
  for (let i = 0; i < 3; i++) b.skin(MAT.ferro).rod([1.13, 1.72 + i * 0.05, FRONT - 0.12], [1.13, 1.72 + i * 0.05, tank ? -2.08 : -2.55], 0.009, 0.009, 0x4a4642, 7, 1); // ferros do fogo

  if (tank) {
    // Anteparo de trás: óculos com grades e a portinhola por onde o carvão escorre
    const q = polygon([[-X, FLOOR - 0.05], [X, FLOOR - 0.05], [X, TOP - 0.03], ...arc(RR - 0.03).slice(1, -1), [-X, TOP - 0.03]]), gap = new T.Path(); gap.moveTo(-0.32, FLOOR + 0.02); gap.lineTo(-0.32, 2.05); gap.quadraticCurveTo(-0.32, 2.22, 0, 2.22); gap.quadraticCurveTo(0.32, 2.22, 0.32, 2.05); gap.lineTo(0.32, FLOOR + 0.02); gap.closePath(); q.holes.push(gap);
    for (const x of SIDES) { const h = new T.Path(); h.absarc(x * 0.72, 2.92, 0.2, 0, Math.PI * 2, true); q.holes.push(h); }
    b.skin(MAT.tinta).add(plate(q, 0.02, 0.003, 22), BUFF, 0, 0, z1); for (const s of SIDES) b.box(0.86, 0.86, 0.008, BROWN, s * 0.76, FLOOR + 0.42, z1 + 0.013);
    for (const s of SIDES) { b.skin(MAT.latao).turn([[0.196, 0], [0.23, 0.003], [0.23, 0.012], [0.2, 0.02]], 40, BRASS, s * 0.72, 2.92, z1 + 0.01, { rx: P2 }).skin(MAT.ferro); for (const y of [-0.1, 0, 0.1]) b.rod([s * 0.72 - 0.2, 2.92 + y, z1 - 0.02], [s * 0.72 + 0.2, 2.92 + y, z1 - 0.02], 0.007, 0.007, IRON, 6, 1); b.box(0.035, 0.72, 0.03, IRON, s * 0.345, FLOOR + 0.36, z1 + 0.025).rivets(IRON, [s * 0.4, FLOOR + 0.05, z1 + 0.018], [s * 0.4, 2.15, z1 + 0.018], 10, 0.009); }
    b.skin(MAT.gasta).box(0.72, 0.3, 0.012, 0x34302c, 0, 2.36, z1 + 0.03).skin(MAT.aco).pipe([[-0.08, 2.3, z1 + 0.036], [-0.08, 2.3, z1 + 0.075], [0.08, 2.3, z1 + 0.075], [0.08, 2.3, z1 + 0.036]], 0.009, STEEL, 8);
    b.skin(MAT.tinta).box(2.38, 0.09, 0.02, BROWN, 0, FLOOR + 0.03, z1 + 0.145).box(2.38, 0.012, 0.14, BROWN, 0, FLOOR + 0.075, z1 + 0.08).skin(MAT.carvao).box(0.66, 0.74, 0.008, 0x0c0c0d, 0, FLOOR + 0.36, z1 + 0.005); lumps(b, 21, 190, [0, FLOOR, z1 + 0.05], [0.3, 0.62, 0.22], 0.055);
  } else {
    // Aberta atrás: corrimãos, saias laterais e a chapa de passagem para o tênder
    for (const s of SIDES) b.skin(MAT.aco).rod([s * 0.98, FLOOR, z1 + 0.02], [s * 0.98, 3.0, z1 + 0.02], 0.015, 0.015, STEEL, 9, 1).skin(MAT.couro).box(0.02, 0.62, 0.36, 0x3a352e, s * 1.17, 1.98, z1 - 0.2);
    b.skin(MAT.aco).box(1.5, 0.012, 0.95, 0x5a5754, 0, FLOOR + 0.012, z1 - 0.36, 0.02); for (let i = 0; i < 12; i++) b.box(1.36, 0.004, 0.01, 0x77736e, 0, FLOOR + 0.022, z1 + 0.02 - i * 0.07);
  }
  lumps(b, 33, 26, [0.05, FLOOR, z1 + 0.5], [0.5, 0.014, 0.3], 0.018); // farelo no chão
  return b.geometry();
}

/** Frente do tênder: chapa com a boca do carvão, armários e o freio de mão. */
function tenderFront(spec) {
  const b = new Kit(), z = 2.5, c = spec.color, p = polygon([[-1.1, 1.3], [1.1, 1.3], [1.1, 2.72], [-1.1, 2.72]]), h = new T.Path(); h.moveTo(-0.36, 1.5); h.lineTo(-0.36, 2.2); h.quadraticCurveTo(-0.36, 2.34, -0.2, 2.34); h.lineTo(0.2, 2.34); h.quadraticCurveTo(0.36, 2.34, 0.36, 2.2); h.lineTo(0.36, 1.5); h.closePath(); p.holes.push(h);
  b.skin(MAT.tinta).add(plate(p, 0.02, 0.003), c, 0, 0, z).skin(MAT.carvao).box(0.74, 0.86, 0.018, 0x0c0c0d, 0, 1.92, z).skin(MAT.ferro);
  for (const s of SIDES) { b.box(0.04, 0.86, 0.035, IRON, s * 0.385, 1.93, z + 0.02).rivets(c, [s * 1.05, 1.36, z + 0.012], [s * 1.05, 2.66, z + 0.012], 16, 0.009); b.skin(MAT.gasta).box(0.52, 0.56, 0.3, BLACKED, s * 0.78, 1.6, z + 0.15).box(0.55, 0.02, 0.33, 0x34302c, s * 0.78, 1.89, z + 0.155).skin(MAT.ferro).box(0.05, 0.08, 0.015, IRON, s * 0.78, 1.8, z + 0.31); }
  b.rod([-1.1, 2.73, z], [1.1, 2.73, z], 0.016, 0.016, IRON, 8, 1).skin(MAT.madeira).box(1.9, 0.03, 0.42, 0x54402f, 0, 1.3, z + 0.18);
  lumps(b, 5, 220, [0, 1.32, z + 0.1], [0.34, 0.8, 0.24], 0.065); lumps(b, 6, 170, [0, 2.35, z - 0.52], [1.0, 0.55, 0.3], 0.1);
  return b.geometry();
}

// ---------- Peças que se mexem
const regulator = once(() => new Kit().skin(MAT.aco).rod([0.14, 0.05, 0], [-0.42, 0, -0.01], 0.014, 0.012, BRIGHT, 10, 2).cyl(0.034, 0.034, 0.036, 18, BRIGHT, 0, 0.012, 0, P2).rod([-0.42, 0, -0.01], [-0.42, 0, -0.1], 0.016, 0.019, BRIGHT, 12, 3).skin(MAT.ferro).cyl(0.016, 0.016, 0.02, 6, IRON, 0, 0.012, -0.024, P2).geometry());
const reverser = once(() => new Kit().skin(MAT.aco).add(plate(polygon([[-0.035, 0], [0.035, 0], [0.018, 1.0], [-0.018, 1.0]]), 0.022, 0.003).rotateY(P2), BRIGHT, 0, 0, 0).rod([0, 1.0, 0], [0, 1.2, 0], 0.017, 0.02, BRIGHT, 12, 3).rod([0, 0.74, -0.04], [0, 1.12, -0.05], 0.006, 0.006, STEEL, 7, 1).rod([0, 0.98, -0.045], [0, 1.16, -0.06], 0.009, 0.007, STEEL, 7, 1).skin(MAT.ferro).box(0.035, 0.08, 0.04, IRON, 0, 0.74, -0.01).cyl(0.04, 0.04, 0.05, 16, IRON, 0, 0, 0, 0, 0, P2).geometry());
const brake = once(() => new Kit().skin(MAT.latao).cyl(0.026, 0.03, 0.03, 16, BRASS, 0, 0, 0).rod([0, 0.01, 0], [0, 0.025, -0.17], 0.012, 0.009, BRASS, 9, 1).skin(MAT.madeira).egg(0.018, 0.018, 0.05, 0x4a3222, 0, 0.027, -0.21, 0, 0, 0, 2).geometry());
const cord = once(() => { const b = new Kit().skin(MAT.aco); for (let i = 0; i < 13; i++) b.add(new T.TorusGeometry(0.011, 0.0028, 5, 10).scale(0.7, 1, 1), STEEL, 0, -0.01 - i * 0.018, 0, 0, i % 2 * P2); return b.skin(MAT.madeira).rod([-0.05, -0.255, 0], [0.05, -0.255, 0], 0.012, 0.012, OAK, 10, 3).geometry(); });
const lantern = once(() => { const b = new Kit().skin(MAT.gasta).add(new T.TorusGeometry(0.045, 0.004, 6, 20), IRON, 0, -0.05, 0).turn([[0.055, 0], [0.058, 0.01], [0.04, 0.035], [0.03, 0.04], [0.03, 0.06], [0.036, 0.062], [0.012, 0.08]], 20, 0x3a3835, 0, -0.17, 0).turn([[0.058, 0], [0.062, 0.006], [0.062, 0.05], [0.04, 0.062], [0.03, 0.064]], 20, 0x3a3835, 0, -0.34, 0); for (let i = 0; i < 4; i++) { const a = i * P2 + 0.78; b.rod([Math.cos(a) * 0.053, -0.29, Math.sin(a) * 0.053], [Math.cos(a) * 0.053, -0.165, Math.sin(a) * 0.053], 0.0035, 0.0035, 0x3a3835, 6, 1); } return b.geometry(); });
const water = once(() => new Kit().skin(MAT.cristal).cyl(0.0085, 0.0085, 1, 12, 0x5a7a7c, 0, 0.5, 0).geometry()), big = once(() => needle(0.125)), small = once(() => needle(0.075));

const fire = () => new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uHeat: { value: 1 } },
  vertexShader: 'varying vec2 vAt; void main() { vAt = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 vAt; uniform float uT, uHeat;
    float h(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
    float n(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
    void main() { // leito de brasas embaixo, línguas compridas em cima, borda de tijolo escuro
      vec2 p = vAt / vec2(.2, .15); float bed = smoothstep(.0, -.45, p.y + (n(vAt * 60.) - .5) * .5), coal = n(vAt * 75.) * .65 + n(vAt * 150. + uT * .15) * .35;
      float q = n(vec2(vAt.x * 26., vAt.y * 9. - uT * 1.9)) * .6 + n(vec2(vAt.x * 55. + 9., vAt.y * 20. - uT * 3.3)) * .4, lick = smoothstep(.28, .85, q + .28 - p.y * .3);
      vec3 c = mix(mix(vec3(.16, .025, .006), vec3(1.5, .55, .12), lick), mix(vec3(.3, .035, .008), vec3(1.7, .8, .28), smoothstep(.35, .7, coal)), bed);
      gl_FragColor = vec4(c * uHeat * smoothstep(1.08, .7, length(p)), 1.);
      #include <tonemapping_fragment>
    }` });

/** Interior do trem spec, preso aos modelos dele: [locomotiva, tênder ou vagão, ...]. */
export function createCabin(spec, [loco, next]) {
  const root = new T.Group();
  const put = (geometry, material, at, parent = root, shadow = true) => { const m = new T.Mesh(geometry, material); m.position.set(...at); m.castShadow = m.receiveShadow = shadow; m.frustumCulled = false; parent.add(m); return m; };
  put(locoBody(spec, true), outer, [0, 0, 0]); put(interior(spec), inner, [0, 0, 0]);
  const lever = put(regulator(), inner, [0, 2.62, BACK - 0.085]), bar = put(reverser(), inner, [-0.9, FLOOR + 0.03, -1.86]), tap = put(brake(), inner, [-0.62, 2.865, FRONT - 0.15]), pull = put(cord(), inner, [-0.55, roofAt(0.55) - 0.09, -1.9]), lamp = put(lantern(), inner, [0.95, roofAt(0.95) - 0.06, -2.4]);
  const gz = FRONT - 0.066, steam = put(big(), inner, [0, 3.3, gz], root, false), vacuum = put(small(), inner, [-0.27, 3.22, gz], root, false), chest = put(small(), inner, [0.27, 3.22, gz], root, false);
  const levels = SIDES.map(s => put(water(), inner, [s * 0.38, 2.46, BACK - 0.055], root, false));
  const flame = put(new T.CircleGeometry(1, 40).rotateY(Math.PI).scale(0.21, 0.158, 1), fire(), [0, HOLE, BACK + 0.09], root, false), wick = new T.MeshBasicMaterial();
  put(new T.SphereGeometry(0.014, 12, 8).scale(1, 2, 1), wick, [0, -0.24, 0], lamp, false); put(new T.SphereGeometry(0.012, 10, 6), wick, [0, 3.45, FRONT - 0.17], root, false);
  const front = spec.tender && next ? put(tenderFront(spec), inner, [0, 0, 0], next.object) : null;
  loco.object.add(root);

  let open = 0, slow = 0, bars = 9.4, last = 0, tilt = 0;
  const { uGlow, uNight } = lightUniforms, hearth = new T.Vector3(), lit = new T.Vector3();
  return {
    show(on) { root.visible = on; if (front) front.visible = on; loco.body.visible = !on; loco.object.updateMatrixWorld(true); next?.object.updateMatrixWorld(true); },
    update(dt, time, t) {
      const gain = dt > 0 ? (t.v - last) / dt : 0, k = 1 - Math.exp(-dt * 3); last = t.v; tilt += (Math.max(-3, Math.min(3, gain)) - tilt) * k;
      const braking = tilt < -0.25 || t.v < 0.05; open += ((!braking && t.go ? 0.25 + t.throttle * 0.75 : 0) - open) * k; slow += ((braking ? 1 : 0) - slow) * k;
      bars += (9.8 - open * 1.3 + Math.sin(time * 0.11) * 0.35 - bars) * (1 - Math.exp(-dt * 0.4));
      const buzz = Math.min(1, t.v / 4), sway = Math.sin(t.odo * 0.9) * 0.05 * buzz, at = f => -SWEEP + 2 * SWEEP * f;
      lever.rotation.z = -0.3 + open * 0.95; bar.rotation.x = 0.36 - Math.min(1, t.v / 7) * 0.24; tap.rotation.y = 0.5 - slow * 1.15;
      pull.rotation.set(-tilt * 0.06 + sway * 0.6, 0, sway * 1.6); lamp.rotation.set(-tilt * 0.07 + sway * 0.5, 0, sway * 1.4);
      steam.rotation.z = at(bars / 12) + Math.sin(time * 31) * 0.006 * buzz; vacuum.rotation.z = at(0.7 - slow * 0.6); chest.rotation.z = at(open * 0.78 + Math.abs(Math.sin(t.odo * 3.2)) * 0.05 * open);
      for (let i = 0; i < 2; i++) levels[i].scale.y = 0.14 + tilt * 0.01 + Math.sin(time * 2.6 + i) * 0.003 * buzz + Math.sin(time * 0.07) * 0.012;
      const flicker = 0.86 + 0.09 * Math.sin(time * 9.1) + 0.05 * Math.sin(time * 23.7 + 1) + 0.03 * Math.sin(time * 41), heat = 0.8 + open * 0.3;
      flame.material.uniforms.uT.value = time; flame.material.uniforms.uHeat.value = heat * (0.75 + 0.25 * flicker);
      const dark = Math.max(uNight.value, lightUniforms.uShade.value * 0.8); wick.color.setRGB(0.55 + dark * 1.6, 0.42 + dark * 0.85, 0.24 + dark * 0.26);
      loco.object.updateMatrixWorld(true);
      hearth.set(0, HOLE, BACK - 0.35).applyMatrix4(loco.object.matrixWorld); lit.set(0.15, 3.3, FRONT - 0.5).applyMatrix4(loco.object.matrixWorld);
      uGlow.value[0].set(hearth.x, hearth.y, hearth.z, 0.3 * heat * flicker); uGlow.value[1].set(lit.x, lit.y, lit.z, 0.2 * dark * (0.96 + 0.04 * Math.sin(time * 7)));
    },
  };
}
