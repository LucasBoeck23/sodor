// Locomotivas em medida real (metros): uma tanque de manobra e uma cargueira com tênder, inglesas, de cerca de 1910.
// Proporções da LB&SCR E2 e das cargueiras de três eixos. Cilindros por dentro do chassi: de fora só se vê a biela de acoplamento.
// Origem escolhida para o meio da cabine cair em z = -1,95, onde components/cabin.js monta o interior.
import * as T from '../../../../vendor/three.min.js';
import { rng } from '../../../engine/geo.js';
import { part } from '../../../components/train-parts.js';
import { face, frame, number } from '../../../components/ornaments.js';
import { addLights } from '../../../components/headlight.js';
import { model } from '../../miniature_realism/materials/surfaces.js';
import { wheelset, bufferBeam, axlebox, oilLamp, finish, Kit, MAT, P2, plate, polygon, BLACK, SOOT, IRON, STEEL, BRIGHT, BRASS, COPPER, SIDES } from './rolling.js';
import { figure } from './figures.js';
import { engineBody, createEngine } from './engines.js';
import { K } from '../scale.js';

const R = 0.686, CRANK = 0.33, AXLES = [2.8, 0.29, -2.07], DECK = 1.46, LOW = 1.23, CAB = -1.95, BY = 2.33, FRONT = 4.98;
export const CHIMNEY = { y: 3.86 * K, z: 4.02 * K };
const CREAM = 0xd9c9a0;
const loop = (shape, x, y, w, h, r) => { const a = w / 2, c = h / 2; shape.moveTo(x - a + r, y - c); shape.lineTo(x + a - r, y - c); shape.quadraticCurveTo(x + a, y - c, x + a, y - c + r); shape.lineTo(x + a, y + c - r); shape.quadraticCurveTo(x + a, y + c, x + a - r, y + c); shape.lineTo(x - a + r, y + c); shape.quadraticCurveTo(x - a, y + c, x - a, y + c - r); shape.lineTo(x - a, y - c + r); shape.quadraticCurveTo(x - a, y - c, x - a + r, y - c); return shape; };
const sideways = g => g.rotateY(-P2); // contorno em [z, y]
/** Filetes finos: uma faixa preta entre dois fios claros, como nas pinturas de época. */
export function lining(b, f, w, h, r = 0.14) {
  b.skin(MAT.tinta); frame(b, f, w, h, CREAM, { r, line: 0.009 }); frame(b, f, w - 0.045, h - 0.045, 0x141416, { r: r - 0.02, line: 0.026 }); frame(b, f, w - 0.09, h - 0.09, CREAM, { r: r - 0.04, line: 0.009 });
}
const hoop = (b, r, len, hex, z, seg = 48) => b.cyl(r, r, len, seg, hex, 0, BY, z, P2);

/** Casco. open = a cabine oca, para quem entra nela. */
export function locoBody(spec, open = false) {
  if (spec.model) return engineBody(spec, open);
  const b = new Kit(), c = spec.color, tank = !spec.tender, tail = tank ? -4.23 : -2.86;
  chassis(b, c, tank, tail); boiler(b, spec, c, tank);
  if (tank) tanks(b, spec, c); else splashers(b, spec, c);
  cab(b, spec, c, tank, open);
  return finish(b, 72);
}

function chassis(b, c, tank, tail) {
  // Longarinas de chapa, com os recortes de alívio que deixam ver o outro lado entre as rodas
  const side = polygon([[tail, 0.62], [tail + 0.55, 0.42], [AXLES[2] - 0.32, 0.42], [AXLES[2] - 0.2, 0.3], [AXLES[2] + 0.2, 0.3], [AXLES[2] + 0.45, 0.5], [AXLES[1] - 0.4, 0.5], [AXLES[1] - 0.2, 0.3], [AXLES[1] + 0.2, 0.3], [AXLES[1] + 0.45, 0.5], [AXLES[0] - 0.4, 0.5], [AXLES[0] - 0.2, 0.3], [AXLES[0] + 0.2, 0.3], [AXLES[0] + 0.5, 0.52], [FRONT - 0.45, 0.62], [FRONT - 0.06, 0.82], [FRONT - 0.06, LOW], [tail, LOW]]);
  for (const z of [1.55, -0.9]) { const h = new T.Path(); h.absellipse(z, 0.82, 0.42, 0.17, 0, Math.PI * 2, true); side.holes.push(h); }
  const longeron = sideways(plate(side, 0.032, 0.005));
  for (const s of SIDES) b.skin(MAT.gasta).add(longeron, SOOT, s * 0.61, 0, 0);
  for (const z of [3.7, 1.95, -0.6, tail + 0.4]) b.skin(MAT.ferro).box(1.2, 0.4, 0.04, SOOT, 0, 0.85, z);
  b.skin(MAT.gasta).box(1.02, 0.5, 1.5, SOOT, 0, 0.86, 3.85); // bloco dos cilindros, por dentro
  // Passadiço: sobe em S para passar por cima das rodas e desce nas pontas até a travessa
  const deck = new T.Shape(), low = LOW + 0.02;
  deck.moveTo(FRONT, low - 0.03); deck.lineTo(FRONT, low); deck.lineTo(3.98, low); deck.bezierCurveTo(3.78, low, 3.82, DECK, 3.6, DECK);
  if (tank) { deck.lineTo(-2.95, DECK); deck.bezierCurveTo(-3.15, DECK, -3.12, low, -3.32, low); }
  deck.lineTo(tail, tank ? low : DECK); deck.lineTo(tail, (tank ? low : DECK) - 0.03);
  if (tank) { deck.lineTo(-3.33, low - 0.03); deck.bezierCurveTo(-3.15, low - 0.03, -3.17, DECK - 0.03, -2.96, DECK - 0.03); }
  deck.lineTo(3.59, DECK - 0.03); deck.bezierCurveTo(3.79, DECK - 0.03, 3.76, low - 0.03, 3.97, low - 0.03); deck.lineTo(FRONT, low - 0.03);
  b.skin(MAT.gasta).add(sideways(plate(deck, 2.44, 0.004, 10)), BLACK, 0, 0, 0);
  // Saia: a mesma curva, com 14 cm de altura
  const v = new T.Shape(), H = 0.13;
  v.moveTo(FRONT, low - H); v.lineTo(FRONT, low); v.lineTo(3.98, low); v.bezierCurveTo(3.78, low, 3.82, DECK, 3.6, DECK);
  if (tank) { v.lineTo(-2.95, DECK); v.bezierCurveTo(-3.15, DECK, -3.12, low, -3.32, low); }
  v.lineTo(tail, tank ? low : DECK); v.lineTo(tail, (tank ? low : DECK) - H);
  if (tank) { v.lineTo(-3.36, low - H); v.bezierCurveTo(-3.17, low - H, -3.2, DECK - H, -3.0, DECK - H); }
  v.lineTo(3.56, DECK - H); v.bezierCurveTo(3.77, DECK - H, 3.72, low - H, 3.93, low - H); v.lineTo(FRONT, low - H);
  const skirt = sideways(plate(v, 0.022, 0.004, 10));
  for (const s of SIDES) {
    b.skin(MAT.gasta).add(skirt, c, s * 1.21, 0, 0);
    // Freios, tirante e areeiros
    for (const z of AXLES) b.skin(MAT.ferro).box(0.1, 0.4, 0.055, IRON, s * 0.75, 0.66, z - 0.735, 0.16).rod([s * 0.75, 0.84, z - 0.71], [s * 0.72, 1.2, z - 0.68], 0.02, 0.02, SOOT, 6, 1);
    b.rod([s * 0.6, 0.36, -2.8], [s * 0.6, 0.36, 2.1], 0.018, 0.018, IRON, 6, 1).pipe([[s * 0.72, 1.2, 3.62], [s * 0.75, 0.6, 3.6], [s * 0.75, 0.14, 3.44]], 0.02, IRON, 6);
    // Escadas: chapas estreitas penduradas da saia, dois degraus
    for (const z of tank ? [-2.35, 1.5] : [-2.35]) {
      const top = DECK - 0.1, hang = polygon([[-0.17, 0.42], [0.17, 0.42], [0.17, 0.5], [0.11, 0.72], [0.17, top], [-0.17, top], [-0.11, 0.72], [-0.17, 0.5]]);
      b.skin(MAT.gasta).add(sideways(plate(hang, 0.018, 0.003)), SOOT, s * 1.14, 0, z); for (const y of [0.44, 0.86]) b.box(0.2, 0.02, 0.34, IRON, s * 1.2, y, z);
    }
  }
  bufferBeam(b, FRONT + 0.02, 1); if (tank) bufferBeam(b, tail - 0.02, -1); else b.skin(MAT.gasta).box(2.3, 0.36, 0.05, SOOT, 0, 1.12, tail);
}

function boiler(b, spec, c, tank) {
  b.skin(MAT.tinta); hoop(b, 0.7, 4.5, c, 1.2, 56);
  for (const z of [3.2, 2.35, 1.15, -0.05]) if (!tank || z > 2) { b.skin(MAT.tinta); hoop(b, 0.7045, 0.05, 0x17171a, z, 56); }
  if (!tank) { // fornalha de topo redondo, um pouco mais larga
    const f = new T.Shape(); f.moveTo(-0.62, 1.4); f.lineTo(-0.725, 2.33); f.absarc(0, BY, 0.725, Math.PI, 0, true); f.lineTo(0.62, 1.4);
    b.skin(MAT.tinta).add(plate(f, 1.5, 0.01, 26), c, 0, 0, -0.42);
  }
  // Caixa de fumaça: chapa com fileiras de rebites, sela embaixo, porta com anel e trincos em relógio
  const S = 3.98, r = 0.755;
  b.skin(MAT.gasta); hoop(b, r, 1.1, SOOT, S, 52); hoop(b, r + 0.012, 0.05, SOOT, S - 0.53, 52); hoop(b, r + 0.016, 0.05, SOOT, S + 0.535, 52);
  const saddle = new T.Shape(); saddle.moveTo(-0.6, DECK - 0.24); saddle.quadraticCurveTo(-0.62, 1.75, -0.74, 2.0); saddle.lineTo(0.74, 2.0); saddle.quadraticCurveTo(0.62, 1.75, 0.6, DECK - 0.24); b.add(plate(saddle, 1.04, 0.006, 10), SOOT, 0, 0, S);
  for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2, y = Math.cos(a), x = Math.sin(a); if (y > -0.6) for (const z of [S - 0.44, S + 0.44]) b.skin(MAT.ferro).ball(0.011, SOOT, x * r, BY + y * r, z, 0); }
  b.skin(MAT.gasta).turn([[r + 0.015, 0], [r + 0.013, 0.015], [r - 0.06, 0.026], [0.001, 0.026]], 52, SOOT, 0, BY, S + 0.555, { rx: P2 });
  b.turn([[0.61, 0], [0.612, 0.016], [0.585, 0.034], [0.42, 0.075], [0.2, 0.102], [0.001, 0.108]], 48, 0x2f2e2f, 0, BY, S + 0.58, { rx: P2 });
  b.skin(MAT.aco).turn([[0.605, 0.006], [0.622, 0.01], [0.62, 0.024], [0.6, 0.028]], 48, 0x7c7e80, 0, BY, S + 0.576, { rx: P2 });
  const face1 = S + 0.6;
  for (const y of [0.24, -0.24]) { b.skin(MAT.ferro).box(0.86, 0.055, 0.02, IRON, 0.2, BY + y, face1 + 0.052, 0, 0.09).cyl(0.026, 0.026, 0.12, 10, IRON, 0.655, BY + y, face1); }
  b.rod([0.655, BY - 0.33, face1], [0.655, BY + 0.33, face1], 0.014, 0.014, IRON, 6, 1);
  b.skin(MAT.aco).turn([[0.06, 0], [0.05, 0.03], [0.026, 0.05], [0.026, 0.12], [0.001, 0.125]], 16, STEEL, 0, BY, face1 + 0.085, { rx: P2 }).rod([0, BY, face1 + 0.17], [-0.2, BY - 0.16, face1 + 0.18], 0.017, 0.011, BRIGHT).rod([0, BY, face1 + 0.2], [0.05, BY - 0.26, face1 + 0.21], 0.017, 0.011, BRIGHT);
  b.skin(MAT.gasta).box(0.46, 0.13, 0.014, 0x1a1a1c, 0, BY + 0.38, face1 + 0.05, -0.12).skin(MAT.figura); number(b, { o: [0, BY + 0.38, face1 + 0.06], u: [1, 0, 0], n: [0, 0, 1] }, spec.number, 0.085, 0xe8e4d6); // chapa do número
  // Chaminé de ferro, com base em sela e lábio grosso
  b.skin(MAT.gasta).turn([[0.4, -0.1], [0.36, -0.03], [0.3, 0.05], [0.245, 0.15], [0.215, 0.28], [0.207, 0.5], [0.215, 0.6], [0.24, 0.645], [0.285, 0.665], [0.29, 0.7], [0.262, 0.735], [0.225, 0.75], [0.2, 0.745], [0.18, 0.6]], 40, SOOT, 0, BY + 0.765, S + 0.04).skin(MAT.carvao).cyl(0.185, 0.185, 0.02, 24, 0x0c0b0b, 0, 3.7, S + 0.04);
  // Domo pintado, liso e alto
  b.skin(MAT.tinta).turn([[0.44, -0.12], [0.4, -0.03], [0.345, 0.04], [0.32, 0.12], [0.317, 0.36], [0.3, 0.47], [0.25, 0.565], [0.16, 0.63], [0.001, 0.655]], 40, c, 0, BY + 0.69, tank ? 1.62 : 1.45);
  // Válvulas de segurança com capa de latão gasto, e apito
  const vz = tank ? -0.62 : -0.5, vy = BY + 0.7;
  b.skin(MAT.latao).turn([[0.24, -0.06], [0.2, 0], [0.165, 0.05], [0.15, 0.13], [0.16, 0.16], [0.145, 0.18], [0.001, 0.18]], 28, BRASS, 0, vy, vz); for (const x of [-0.07, 0.07]) b.cyl(0.035, 0.035, 0.12, 12, BRASS, x, vy + 0.22, vz);
  b.skin(MAT.aco).box(0.035, 0.022, 0.62, STEEL, 0, vy + 0.3, vz - 0.12).skin(MAT.latao).pipe([[0.3, 2.93, -1.02], [0.3, 3.2, -1.02]], 0.014, BRASS, 7).turn([[0.012, 0], [0.036, 0.01], [0.036, 0.03], [0.014, 0.035], [0.034, 0.05], [0.034, 0.15], [0.001, 0.17]], 14, BRASS, 0.3, 3.19, -1.02);
  // Corrimão fino em colunetas, dobrando sobre a frente
  const hy = 2.62, hx = 0.76, back = tank ? 2.75 : 0.45;
  b.skin(MAT.aco);
  for (const s of SIDES) { b.pipe([[s * hx, hy, back], [s * hx, hy, 4.3], [s * 0.66, hy + 0.2, 4.62]], 0.015, STEEL, 8); for (const z of tank ? [2.95, 3.55, 4.2] : [0.6, 1.7, 2.8, 4.1]) b.ball(0.026, STEEL, s * hx, hy, z, 1).rod([s * 0.63, hy - 0.02, z], [s * hx, hy, z], 0.017, 0.011, STEEL, 7, 1); }
  b.pipe([[-0.66, hy + 0.2, 4.62], [-0.4, hy + 0.4, 4.64], [0, hy + 0.48, 4.645], [0.4, hy + 0.4, 4.64], [0.66, hy + 0.2, 4.62]], 0.015, STEEL, 8);
  // Encanamento: válvulas de alimentação, tubo do ejetor e a bomba de ar vertical ao lado da caixa de fumaça
  for (const s of SIDES) b.skin(MAT.latao).turn([[0.045, 0], [0.045, 0.03], [0.026, 0.045], [0.04, 0.08], [0.04, 0.11], [0.001, 0.125]], 12, BRASS, s * 0.69, 2.36, 2.95, { rz: -s * 1.4 }).skin(MAT.latao).pipe([[s * 0.8, 2.36, 2.95], [s * 0.85, 2.2, 2.93], [s * 0.82, 1.7, 2.9], [s * 0.85, DECK, 2.88]], 0.022, COPPER, 7);
  b.skin(MAT.gasta).pipe([[-0.62, 2.72, -1.1], [-0.62, 2.72, 3.3], [-0.66, 2.62, 3.5]], 0.034, c, 9);
  b.skin(MAT.ferro).cyl(0.13, 0.13, 0.42, 20, SOOT, 0.92, 1.98, 3.3).cyl(0.105, 0.105, 0.34, 20, SOOT, 0.92, 1.56, 3.3).cyl(0.145, 0.145, 0.04, 20, IRON, 0.92, 2.2, 3.3).cyl(0.145, 0.145, 0.04, 20, IRON, 0.92, 1.76, 3.3).skin(MAT.latao).pipe([[0.92, 2.22, 3.3], [0.92, 2.36, 3.3], [0.82, 2.46, 3.36], [0.72, 2.45, 3.5]], 0.018, COPPER, 7);
  for (let i = 0; i < 5; i++) b.skin(MAT.ferro).cyl(0.118, 0.118, 0.014, 20, IRON, 0.92, 1.46 + i * 0.05, 3.3);
  // Caixa de areia dianteira, lubrificador, lanternas de rota
  for (const s of SIDES) b.skin(MAT.gasta).box(0.3, 0.24, 0.32, SOOT, s * 0.96, DECK + 0.13, 3.72).cyl(0.07, 0.07, 0.04, 14, IRON, s * 0.96, DECK + 0.27, 3.72);
  for (const x of [-0.82, 0.82]) { b.skin(MAT.ferro).box(0.04, 0.14, 0.012, IRON, x, LOW + 0.08, FRONT - 0.07); oilLamp(b, x, LOW + 0.16, FRONT - 0.17); }
  oilLamp(b, 0, 3.1, 4.62); b.skin(MAT.ferro).box(0.2, 0.02, 0.24, IRON, 0, 2.98, 4.6);
}

function tanks(b, spec, c) {
  // Tanque lateral comprido, com o canto da frente recortado embaixo para alcançar a mecânica
  const o = new T.Shape(), top = 2.62;
  o.moveTo(-1.17, DECK); o.lineTo(1.62, DECK); o.lineTo(1.62, 1.82); o.quadraticCurveTo(1.62, 1.95, 1.75, 1.95); o.lineTo(2.68, 1.95); o.lineTo(2.68, top - 0.02); o.lineTo(-1.17, top - 0.02); o.lineTo(-1.17, DECK);
  const wall = sideways(plate(o, 0.56, 0.018, 8));
  for (const s of SIDES) {
    b.skin(MAT.tinta).add(wall, c, s * 0.955, 0, 0).box(0.6, 0.022, 3.88, c, s * 0.955, top - 0.005, 0.755);
    b.skin(MAT.ferro).rod([s * 1.24, top - 0.02, -1.15], [s * 1.24, top - 0.02, 2.67], 0.014, 0.014, c, 6, 1);
    const f = face(s * 1.236, 2.06, 0.22, s);
    lining(b, f, 2.56, 0.98); b.skin(MAT.figura); number(b, face(s * 1.236, 2.06, 0.22, s), spec.number, 0.36, CREAM);
    b.skin(MAT.tinta); for (const z of [-1.12, 1.57]) b.rivets(c, [s * 1.236, DECK + 0.06, z], [s * 1.236, z > 0 ? 1.8 : 2.56, z], z > 0 ? 6 : 18, 0.009);
    b.rivets(c, [s * 1.236, DECK + 0.04, -1.06], [s * 1.236, DECK + 0.04, 1.52], 40, 0.009).rivets(c, [s * 1.236, 2.565, -1.06], [s * 1.236, 2.565, 2.62], 58, 0.009).rivets(c, [s * 1.236, 2.0, 2.63], [s * 1.236, 2.5, 2.63], 9, 0.009);
    b.skin(MAT.gasta).cyl(0.19, 0.2, 0.09, 26, c, s * 0.97, top + 0.04, 2.2).turn([[0.205, 0], [0.205, 0.015], [0.12, 0.04], [0.001, 0.045]], 26, SOOT, s * 0.97, top + 0.085, 2.2).skin(MAT.aco).pipe([[s * 0.86, top + 0.12, 2.2], [s * 0.97, top + 0.17, 2.2], [s * 1.08, top + 0.12, 2.2]], 0.011, STEEL, 6);
    b.skin(MAT.aco).pipe([[s * 1.24, 2.1, 2.5], [s * 1.29, 2.12, 2.5], [s * 1.29, 2.48, 2.5], [s * 1.24, 2.5, 2.5]], 0.012, STEEL, 6);
  }
  // Carvoeira: chapa que abre para fora em cima, com grade
  const z0 = -2.78, z1 = -4.12, mid = (z0 + z1) / 2, len = z0 - z1;
  b.skin(MAT.tinta).box(2.44, 1.36, len, c, 0, LOW + 0.68, mid).box(2.4, 0.3, 0.6, c, 0, 1.4, -2.95);
  for (const s of SIDES) { b.box(0.025, 0.24, len, c, s * 1.245, 2.7, mid, 0, 0, -s * 0.2).skin(MAT.ferro).rod([s * 1.27, 2.82, z0], [s * 1.27, 2.82, z1 - 0.03], 0.014, 0.014, c, 6, 1).skin(MAT.tinta); lining(b, face(s * 1.222, 2.0, mid, s), len - 0.18, 0.98); b.rivets(c, [s * 1.222, LOW + 0.05, z0 - 0.06], [s * 1.222, LOW + 0.05, z1 + 0.06], 16, 0.009); }
  b.box(2.48, 0.24, 0.025, c, 0, 2.7, z1 - 0.025, 0.2).skin(MAT.ferro).rod([-1.27, 2.82, z1 - 0.05], [1.27, 2.82, z1 - 0.05], 0.014, 0.014, c, 6, 1);
  lining(b, face(0, 2.0, z1 - 0.002, 'back'), 2.2, 0.98); b.skin(MAT.figura); number(b, face(0, 2.0, z1 - 0.002, 'back'), spec.number, 0.3, CREAM);
  b.skin(MAT.carvao).box(2.36, 0.4, len - 0.08, 0x141416, 0, 2.5, mid); lumps(b, 7, 150, [0, 2.62, mid], [1.1, 0.4, 0.55], 0.085);
  b.skin(MAT.ferro); for (const x of [-1.02, 1.02]) b.box(0.04, 0.14, 0.012, IRON, x, LOW + 0.1, z1 - 0.09);
}
/** Carvão: lascas facetadas de vários tamanhos. */
const LUMP = new T.IcosahedronGeometry(1, 0), chips = [0, 1, 2, 3].map(k => LUMP.clone().scale(1, 0.55 + k * 0.1, 1.05 - k * 0.1)), sized = new Map();
export function lumps(b, seed, n, [x, y, z], [w, h, d], size, mat = MAT.carvao, cols = [0x1a1a1d, 0x232326, 0x2d2d31]) {
  const r = rng(seed); b.skin(mat);
  for (let i = 0; i < n; i++) {
    const u = r() * 2 - 1, v = r() * 2 - 1, k = Math.max(0.02, Math.round(size * (0.5 + r()) * 50) / 50), form = r() * 4 | 0, key = form * 1000 + k * 100;
    if (!sized.has(key)) sized.set(key, chips[form].clone().scale(k, k, k));
    b.add(sized.get(key), cols[i % cols.length], x + u * w, y + h * (1 - u * u * 0.8) * (1 - v * v * 0.7) * (0.25 + r() * 0.75), z + v * d, r() * 3, r() * 3, r() * 3);
  }
}

/** Cargueira: para-lamas estreitos sobre as rodas, com o número pintado na lateral da cabine. */
function splashers(b, spec, c) {
  for (const s of SIDES) for (const z of AXLES.slice(0, 2)) {
    const sh = new T.Shape(), q = Math.asin((DECK - R) / 0.8); sh.absarc(0, 0, 0.8, q, Math.PI - q, false); sh.closePath();
    b.skin(MAT.tinta).add(sideways(plate(sh, 0.24, 0.01, 22)), c, s * 0.82, R, z).skin(MAT.latao);
    b.pipe(Array.from({ length: 12 }, (_, i) => { const a = q + 0.04 + (Math.PI - 2 * q - 0.08) * i / 11; return [s * 0.942, R + Math.sin(a) * 0.803, z + Math.cos(a) * 0.803]; }), 0.009, BRASS, 5);
  }
  for (const s of SIDES) b.skin(MAT.gasta).box(0.34, 0.3, 0.9, c, s * 0.95, DECK + 0.15, -1.6);
}

export function cab(b, spec, c, tank, open) {
  const X = 1.215, TOP = 3.24, w = new T.Shape(), z0 = -1.17, z1 = tank ? -2.8 : -2.72;
  w.moveTo(z0, DECK); w.lineTo(z0, TOP); w.lineTo(z1, TOP);
  if (tank) w.lineTo(z1, DECK);
  else { w.lineTo(z1, TOP - 0.08); w.bezierCurveTo(-2.3, TOP - 0.1, -2.25, 2.9, -2.25, 2.7); w.bezierCurveTo(-2.25, 2.4, -2.45, 2.36, -2.62, 2.34); w.lineTo(-2.62, DECK); }
  w.lineTo(z0, DECK);
  if (tank) { // vão da porta, que continua na janela
    const h = new T.Path(), a = -1.5, d = -2.62; h.moveTo(-2.12, DECK + 0.03); h.lineTo(-2.12, 2.3); h.quadraticCurveTo(-2.12, 2.42, -2.0, 2.42); h.lineTo(a - 0.1, 2.42); h.quadraticCurveTo(a, 2.42, a, 2.52); h.lineTo(a, 2.95); h.quadraticCurveTo(a, 3.08, a - 0.13, 3.08); h.lineTo(d + 0.13, 3.08); h.quadraticCurveTo(d, 3.08, d, 2.95); h.lineTo(d, DECK + 0.03); h.lineTo(-2.12, DECK + 0.03); w.holes.push(h);
  }
  const sheet = sideways(plate(w, 0.022, 0.004, 10));
  for (const s of SIDES) {
    b.skin(MAT.tinta).add(sheet, c, s * X, 0, 0);
    if (tank) b.skin(MAT.aco).pipe([[s * 1.23, 1.62, -2.7], [s * 1.28, 1.64, -2.7], [s * 1.28, 2.5, -2.7], [s * 1.23, 2.52, -2.7]], 0.014, STEEL, 7).pipe([[s * 1.23, 1.62, -2.04], [s * 1.28, 1.64, -2.04], [s * 1.28, 2.3, -2.04], [s * 1.23, 2.32, -2.04]], 0.014, STEEL, 7).skin(MAT.madeira).box(0.1, 0.03, 0.6, 0x6d4a30, s * 1.22, 2.42, -1.82);
    else { const f = face(s * 1.227, 1.93, -1.88, s); lining(b, f, 1.22, 0.72, 0.1); b.skin(MAT.figura); number(b, f, spec.number, 0.3, CREAM); b.skin(MAT.aco).pipe([[s * 1.23, 1.6, -2.68], [s * 1.27, 1.62, -2.68], [s * 1.27, 2.9, -2.68], [s * 1.2, 2.95, -2.68]], 0.014, STEEL, 7); }
    b.skin(MAT.tinta).rivets(c, [s * 1.227, 3.17, z0 - 0.05], [s * 1.227, 3.17, z1 + 0.05], 20, 0.009);
  }
  const arc = (r, up, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const a = 0.62 - 1.24 * i / n; return [Math.sin(a) * r, up + Math.cos(a) * r]; }), RR = 2.16, UP = 3.24 - Math.cos(0.62) * RR;
  if (!open) {
    const front = polygon([[-1.21, DECK], [1.21, DECK], [1.21, TOP], ...arc(RR - 0.02, UP).slice(1, -1), [-1.21, TOP]]);
    for (const x of [-0.72, 0.72]) { const h = new T.Path(); h.absarc(x, 2.88, 0.2, 0, Math.PI * 2, true); front.holes.push(h); }
    const bulk = plate(front, 0.022, 0.004, 14);
    for (const z of tank ? [z0, z1] : [z0]) {
      b.skin(MAT.tinta).add(bulk, c, 0, 0, z);
      for (const x of [-0.72, 0.72]) b.skin(MAT.latao).turn([[0.198, -0.02], [0.225, -0.016], [0.225, 0.016], [0.198, 0.02]], 26, BRASS, x, 2.88, z, { rx: P2 }).skin(MAT.cristal).cyl(0.2, 0.2, 0.006, 24, 0x2a3a3c, x, 2.88, z, P2);
    }
    b.skin(MAT.madeira).box(2.38, 0.04, 1.5, 0x54402f, 0, DECK + 0.02, CAB).skin(MAT.ferro).cyl(0.7, 0.7, 0.2, 30, 0x1b1b1d, 0, 2.2, -1.28, P2).skin(MAT.latao);
    for (const [x, y, r] of [[0, 2.98, 0.1], [-0.3, 2.86, 0.06], [0.3, 2.86, 0.06]]) b.turn([[r, 0], [r * 1.12, 0.01], [r * 1.05, 0.05], [r * 0.9, 0.05]], 18, BRASS, x, y, -1.2, { rx: -P2 });
    for (const x of [-0.4, 0.4]) b.pipe([[x, 1.8, -1.4], [x, 2.7, -1.4]], 0.015, COPPER, 6);
    const crew = rng(spec.number + 3);
    figure(b, crew, 0.72, DECK + 0.04, -1.86, { turn: 0.9, role: 'maquinista', pose: 'janela' }); figure(b, crew, -0.62, DECK + 0.04, -2.2, { turn: -0.7, role: 'foguista' });
  }
  // Teto baixo em arco, com calhas e respiro
  const over = [...arc(RR + 0.025, UP - 0.005, 22), ...arc(RR - 0.012, UP - 0.005, 22).reverse()], len = tank ? 1.86 : 2.0, rz = tank ? CAB - 0.03 : CAB - 0.12;
  b.skin(MAT.gasta).add(plate(polygon(over), len, 0.004), 0x3a393a, 0, 0, rz);
  for (const z of [-0.5, 0, 0.5]) b.add(plate(polygon([...arc(RR + 0.04, UP - 0.005, 18), ...arc(RR + 0.02, UP - 0.005, 18).reverse()]), 0.03, 0), 0x434243, 0, 0, rz + z * len * 0.94);
  for (const s of SIDES) b.rod([s * 1.0, 3.38, rz - len / 2 + 0.08], [s * 1.0, 3.33, rz + len / 2 - 0.08], 0.013, 0.013, 0x434243, 5, 1);
  b.box(0.7, 0.05, 0.6, 0x434243, 0, UP + RR + 0.04, rz);
}

/** O tênder das expressas é mais comprido, com quatro eixos; a frente fica no mesmo lugar. */
const BIG = [1.95, 0.32, -1.32, -2.95], axlesOf = spec => spec.model && spec.model !== 'consolidacao' ? BIG : [1.95, 0, -1.95];
function tenderBody(spec) {
  const zs = axlesOf(spec), b = new Kit(), c = spec.color, F = 2.86, Bk = zs === BIG ? -4.72 : -2.72, mid = (F + Bk) / 2, L = F - Bk;
  // Chassi externo de chapa, com molas aparentes acima do passadiço e arcos entre os eixos
  const side = new T.Shape(); side.moveTo(Bk, 0.72); side.lineTo(Bk, 1.24); side.lineTo(F, 1.24); side.lineTo(F, 0.72);
  for (const z of zs) { side.lineTo(z + 0.42, 0.72); side.lineTo(z + 0.3, 0.42); side.lineTo(z - 0.3, 0.42); side.lineTo(z - 0.42, 0.72); }
  side.lineTo(Bk, 0.72);
  for (let i = 1; i < zs.length; i++) { const z = (zs[i - 1] + zs[i]) / 2; const h = new T.Path(); h.absellipse(z, 0.96, zs === BIG ? 0.3 : 0.4, 0.13, 0, Math.PI * 2, true); side.holes.push(h); }
  const longeron = sideways(plate(side, 0.03, 0.005));
  for (const s of SIDES) { b.skin(MAT.gasta).add(longeron, SOOT, s * 0.98, 0, 0); for (const z of zs) axlebox(b, s * 1.05, 0.6, z, s, { len: 1.0, frame: 0.9 }); b.skin(MAT.gasta).box(0.02, 0.12, L, c, s * 1.2, 1.22, mid); }
  b.skin(MAT.gasta).box(2.42, 0.035, L, BLACK, 0, 1.28, mid);
  b.skin(MAT.tinta).box(2.2, 1.12, L - 0.42, c, 0, 1.86, mid - 0.16);
  for (const s of SIDES) {
    b.box(0.025, 0.3, L - 0.4, c, s * 1.135, 2.54, mid - 0.16, 0, 0, -s * 0.25).skin(MAT.ferro).rod([s * 1.17, 2.69, Bk + 0.02], [s * 1.17, 2.69, F - 0.4], 0.014, 0.014, c, 6, 1).skin(MAT.tinta);
    const f = face(s * 1.102, 1.86, mid - 0.16, s); lining(b, f, L - 0.62, 0.92, 0.15); b.skin(MAT.figura); lettering(b, f, 'EF', 1.5, 0.34, CREAM);
    b.skin(MAT.tinta).rivets(c, [s * 1.102, 1.34, Bk + 0.1], [s * 1.102, 1.34, F - 0.5], L * 11 | 0, 0.009).rivets(c, [s * 1.102, 2.38, Bk + 0.1], [s * 1.102, 2.38, F - 0.5], L * 11 | 0, 0.009);
    b.skin(MAT.aco); for (const z of [F - 0.3, Bk - 0.02]) b.pipe([[s * 1.1, 1.36, z], [s * 1.15, 1.4, z], [s * 1.15, 2.3, z], [s * 1.1, 2.34, z]], 0.014, STEEL, 7);
    b.skin(MAT.gasta).box(0.018, 0.62, 0.32, SOOT, s * 1.13, 0.86, F - 0.2).box(0.2, 0.02, 0.32, IRON, s * 1.2, 0.57, F - 0.2).box(0.2, 0.02, 0.32, IRON, s * 1.2, 0.9, F - 0.2);
  }
  b.skin(MAT.tinta).box(2.28, 0.3, 0.025, c, 0, 2.54, Bk + 0.02, 0.25);
  b.skin(MAT.gasta).box(2.16, 0.04, 1.5, SOOT, 0, 2.43, Bk + 0.85).cyl(0.24, 0.25, 0.16, 26, SOOT, 0, 2.5, Bk + 0.55).turn([[0.26, 0], [0.26, 0.015], [0.15, 0.04], [0.001, 0.045]], 26, IRON, 0, 2.58, Bk + 0.55).box(0.9, 0.24, 0.4, SOOT, 0, 2.55, Bk + 1.25);
  b.skin(MAT.carvao).box(2.1, 0.3, 3.1, 0x141416, 0, 2.36, 0.55); lumps(b, 5, 420, [0, 2.45, 0.6], [1.02, 0.5, 1.5], 0.1);
  b.skin(MAT.madeira).box(2.1, 0.5, 0.05, 0x54402f, 0, 2.62, -1.02);
  for (const x of [-0.95, 0.95]) b.skin(MAT.ferro).box(0.035, 1.2, 0.03, SOOT, x, 1.8, Bk - 0.02);
  bufferBeam(b, Bk - 0.02, -1);
  return finish(b, 72);
}
// Letras de traço para as inscrições pintadas
const GLYPH = { E: [[[0.5, 1], [-0.5, 1], [-0.5, -1], [0.5, -1]], [[-0.5, 0], [0.3, 0]]], F: [[[0.5, 1], [-0.5, 1], [-0.5, -1]], [[-0.5, 0], [0.3, 0]]], S: [[[0.5, 0.7], [0.2, 1], [-0.3, 1], [-0.5, 0.6], [-0.3, 0.1], [0.3, -0.1], [0.5, -0.6], [0.3, -1], [-0.2, -1], [-0.5, -0.7]]] };
export function lettering(b, f, text, gap, size, hex) { [...text].forEach((ch, i) => { const u = (i - (text.length - 1) / 2) * gap; for (const line of GLYPH[ch]) for (let j = 1; j < line.length; j++) stroke(b, f, line[j - 1], line[j], u, size, hex); }); }
function stroke(b, f, p, q, u, size, hex) {
  const w = size * 0.36, h = size * 0.5, at = ([x, y]) => [0, 1, 2].map(k => f.o[k] + f.u[k] * (u + x * w * 1.6) + (k === 1 ? y * h : 0) + f.n[k] * 0.004), a = at(p), c = at(q), d = c.map((v, k) => v - a[k]), len = Math.hypot(...d) + size * 0.13, m = a.map((v, k) => (v + c[k]) / 2);
  const flat = Math.abs(f.n[2]) > 0.5; if (flat) b.box(len, size * 0.15, 0.008, hex, ...m, 0, 0, Math.atan2(d[1], d[0])); else b.box(0.008, size * 0.15, len, hex, ...m, -Math.atan2(d[1], d[2]), 0, 0);
}

const drivers = {}, tenderWheels = {}, once = make => { let g; return () => g ??= make(); };
const coupling = once(() => {
  const b = new Kit(), pins = AXLES;
  for (let i = 0; i < 2; i++) { const a = pins[i], c = pins[i + 1], m = (a + c) / 2, L = a - c; b.skin(MAT.aco).box(0.042, 0.1, L - 0.16, BRIGHT, 0, 0, m); for (const s of SIDES) b.skin(MAT.ferro).box(0.004, 0.045, L - 0.42, 0x66686a, s * 0.0215, 0, m); }
  for (const z of pins) b.skin(MAT.aco).cyl(0.105, 0.105, 0.065, 24, BRIGHT, 0, 0, z, 0, 0, P2).cyl(0.04, 0.05, 0.07, 12, BRIGHT, 0, 0.12, z).skin(MAT.latao).cyl(0.062, 0.062, 0.07, 18, BRASS, 0, 0, z, 0, 0, P2);
  return finish(b);
});

export function createLocomotive(spec, add = part) {
  if (spec.model) return createEngine(spec, add);
  const object = new T.Group(); object.scale.setScalar(K);
  const body = part(locoBody(spec), object, model), put = (g, x, y, z) => { const m = add(g, object, model); m.position.set(x, y, z); return m; };
  addLights(object, [[0, 3.09, 4.735, 0.058], [-0.82, LOW + 0.15, FRONT - 0.055, 0.058], [0.82, LOW + 0.15, FRONT - 0.055, 0.058]], add);
  const wheels = drivers[spec.color] ??= wheelset(R, 14, spec.color, { crank: CRANK }), axles = AXLES.map(z => put(wheels, 0, R, z)), rods = SIDES.map(s => put(coupling(), s * 0.965, R, 0));
  return { object, body, update(odo) {
    const ang = odo / (R * K);
    for (let i = 0; i < 3; i++) axles[i].rotation.x = ang;
    for (let i = 0; i < 2; i++) { const a = ang + i * P2; rods[i].position.y = R + Math.cos(a) * CRANK; rods[i].position.z = Math.sin(a) * CRANK; }
  } };
}
const tenders = new Map(), TR = 0.56;
export function createTender(spec, _axle, add = part) {
  const object = new T.Group(); object.scale.setScalar(K);
  if (!tenders.has(spec)) tenders.set(spec, tenderBody(spec));
  part(tenders.get(spec), object, model);
  const axles = axlesOf(spec).map(z => { const a = add(tenderWheels[spec.color] ??= wheelset(TR, 12, spec.color), object, model); a.position.set(0, TR, z); return a; });
  return { object, guides: axlesOf(spec).map(z => z * K), bend(xs) { axles.forEach((a, i) => { a.position.x = xs[i]; }); }, update(odo) { for (const a of axles) a.rotation.x = odo / (TR * K); } };
}
