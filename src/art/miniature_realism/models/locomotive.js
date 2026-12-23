// Locomotiva a vapor, modelo de colecionador. Mesmas medidas e mesma interface de components/locomotive.js:
// frente em +z, y = 0 no topo do trilho, rodas em z = 1,35, 0 e -1,35. Nada dela é reaproveitado do modelo original, fora os ornamentos.
import * as T from '../../../../vendor/three.min.js';
import { rng } from '../../../engine/geo.js';
import { part } from '../../../components/train-parts.js';
import { face, frame, scroll, number } from '../../../components/ornaments.js';
import { addLights } from '../../../components/headlight.js';
import { DRIVER, SMALL } from '../../../components/locomotive.js';
import { model } from '../materials/surfaces.js';
import { wheelset, bufferBeam, axlebox, castPlate, finish, CRANK, BLACK, SOOT, STEEL, DARK, BRASS, COPPER, CREAM, Kit, MAT, P2, plate, polygon } from './running-gear.js';
import { figure } from './figures.js';

export const CHIMNEY = { y: 3.78, z: 2.25 };
const GILT = 0xe9bd5c, CAB = -1.95, BY = 2.0, SIDES = [-1, 1];
const barrel = (b, r, len, hex, z, seg = 44) => b.cyl(r, r, len, seg, hex, 0, BY, z, P2);
const arcWindow = (w, h) => { const p = new T.Path(); p.moveTo(-w / 2, 0); p.lineTo(w / 2, 0); p.lineTo(w / 2, h - w / 2); p.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); p.lineTo(-w / 2, 0); return p; };
const roundRect = (shape, x, y, w, h, r) => { shape.moveTo(x - w / 2 + r, y - h / 2); shape.lineTo(x + w / 2 - r, y - h / 2); shape.quadraticCurveTo(x + w / 2, y - h / 2, x + w / 2, y - h / 2 + r); shape.lineTo(x + w / 2, y + h / 2 - r); shape.quadraticCurveTo(x + w / 2, y + h / 2, x + w / 2 - r, y + h / 2); shape.lineTo(x - w / 2 + r, y + h / 2); shape.quadraticCurveTo(x - w / 2, y + h / 2, x - w / 2, y + h / 2 - r); shape.lineTo(x - w / 2, y - h / 2 + r); shape.quadraticCurveTo(x - w / 2, y - h / 2, x - w / 2 + r, y - h / 2); return shape; };

/** Filete duplo pintado à mão. */
function lining(b, f, w, h, trim, r = 0.12) {
  b.skin(MAT.latao); frame(b, f, w, h, GILT, { r, line: 0.02 });
  b.skin(MAT.tinta); frame(b, f, w - 0.09, h - 0.09, trim, { r: r * 0.86, line: 0.009 });
}
const oval = (b, x, y, z, side, spec, field, r) => b.inside(x, y, z, typeof side === 'number' ? side * P2 : side === 'front' ? 0 : Math.PI, 1, b => castPlate(b, spec.number, r, field, v => number(b, { o: [0, 0, 0.032], u: [1, 0, 0], n: [0, 0, 1] }, v, r * 0.98, GILT)));

/** Casco. open = a cabine oca, para quem entra nela (components/cabin.js põe o interior). */
export function locoBody(spec, open = false) {
  const b = new Kit(), c = spec.color, t = spec.trim, field = spec.tender ? 0x6a1712 : 0x17171a, tank = !spec.tender;
  chassis(b, c, t);
  boiler(b, spec, c, t, field);
  if (tank) tanks(b, spec, c, t, field); else splashers(b, c);
  cab(b, spec, c, t, field, open);
  cylinders(b, c, t);
  return finish(b, 72);
}

function chassis(b, c, t) {
  // Longarinas recortadas, com travessas: aparecem entre os raios das rodas
  const side = polygon([[-2.75, 0.62], [-2.3, 0.42], [-1.75, 0.42], [-1.6, 0.62], [-1.0, 0.62], [-0.8, 0.5], [0.8, 0.5], [1.0, 0.62], [1.75, 0.62], [2.0, 0.74], [2.8, 0.74], [2.8, 1.1], [-2.75, 1.1]]);
  for (const z of [-2.1, -0.68, 0.68, 2.05]) { const h = new T.Path(); h.absellipse(z, 0.84, 0.27, 0.11, 0, Math.PI * 2, true); side.holes.push(h); }
  const longeron = plate(side, 0.05, 0.008).rotateY(-P2);
  for (const s of SIDES) b.skin(MAT.gasta).add(longeron, 0x6d1c17, s * 0.585, 0, 0);
  for (const z of [-2.5, -0.68, 0.68, 2.3]) b.skin(MAT.ferro).box(1.14, 0.42, 0.06, SOOT, 0, 0.84, z);
  // Passadiço com chapa xadrez, saia e filete
  b.skin(MAT.gasta).box(2.18, 0.05, 5.72, BLACK, 0, 1.175, 0).skin(MAT.tinta);
  for (const s of SIDES) {
    b.box(0.045, 0.15, 5.7, BLACK, s * 1.066, 1.09, 0).box(0.006, 0.014, 5.6, t, s * 1.091, 1.045, 0);
    b.skin(MAT.ferro).rivets(0x3a3a40, [s * 1.04, 1.203, -2.75], [s * 1.04, 1.203, 2.75], 34, 0.011);
    for (let i = 0; i < 24; i++) b.box(0.13, 0.006, 0.016, 0x4a4b50, s * 0.95, 1.203, -0.7 + i * 0.145, 0, i % 2 ? 0.7 : -0.7);
    // Sapatas de freio, tirantes e areeiros
    for (const z of [0.72, -0.63, -1.98]) b.skin(MAT.ferro).box(0.09, 0.32, 0.06, 0x2d2d31, s * 0.72, 0.6, z, 0.12).rod([s * 0.72, 0.74, z + 0.02], [s * 0.72, 1.12, z + 0.05], 0.02, 0.02, SOOT, 6, 1);
    b.skin(MAT.aco).rod([s * 0.62, 0.3, -2.3], [s * 0.62, 0.3, 0.75], 0.016, 0.016, 0x55565b, 6, 1);
    b.skin(MAT.latao); for (const z of [2.02, -0.6]) b.pipe([[s * 0.7, 1.15, z - 0.05], [s * 0.72, 0.6, z], [s * 0.72, 0.16, z - 0.03]], 0.015, COPPER, 6);
    // Escada da cabine
    b.skin(MAT.ferro); for (const y of [0.52, 0.84]) b.box(0.24, 0.028, 0.36, 0x37373c, s * 1.0, y, -2.32).box(0.2, 0.09, 0.012, SOOT, s * 1.0, y + 0.05, -2.49);
    for (const z of [-2.13, -2.51]) b.box(0.022, 0.62, 0.05, SOOT, s * 1.1, 0.84, z);
    // Injetor e canos sob a cabine
    b.skin(MAT.latao).cyl(0.045, 0.045, 0.34, 10, BRASS, s * 0.93, 0.98, -1.75, P2).cyl(0.06, 0.06, 0.05, 10, BRASS, s * 0.93, 0.98, -1.62, P2).pipe([[s * 0.93, 0.98, -1.55], [s * 0.93, 0.9, -1.36], [s * 0.93, 1.1, -1.24]], 0.02, COPPER, 7);
  }
  bufferBeam(b, 2.84, 1); bufferBeam(b, -2.84, -1);
  // Lubrificador mecânico e caixa de ferramentas no passadiço
  b.skin(MAT.tinta).box(0.2, 0.15, 0.17, BLACK, 0.93, 1.28, 1.72).skin(MAT.latao).cyl(0.035, 0.035, 0.03, 10, BRASS, 0.93, 1.37, 1.72).skin(MAT.aco).rod([1.04, 1.27, 1.72], [1.04, 1.12, 1.78], 0.011, 0.011, STEEL, 6, 1);
  b.skin(MAT.latao); for (let i = 0; i < 4; i++) b.pipe([[0.87 + i * 0.035, 1.3, 1.79], [0.86 + i * 0.03, 1.4 + i * 0.02, 1.9], [0.8, 1.52, 2.05 + i * 0.05]], 0.007, COPPER, 5);
}

function boiler(b, spec, c, t, field) {
  const tank = !spec.tender;
  b.skin(MAT.tinta); barrel(b, 0.755, 3.2, c, 0.42, 52);
  for (const z of [-0.62, 0.22, 1.06, 1.88]) { // cintas finas, com o parafuso de aperto embaixo
    b.skin(MAT.tinta); barrel(b, 0.762, 0.075, t, z, 52);
    b.skin(MAT.latao); barrel(b, 0.768, 0.036, BRASS, z, 52);
    b.box(0.06, 0.05, 0.04, BRASS, 0, BY - 0.785, z);
  }
  // Caixa de fumaça: chapa pintada com tinta fosca de alta temperatura, rebitada
  b.skin(MAT.gasta); barrel(b, 0.785, 0.7, SOOT, 2.31, 48); barrel(b, 0.8, 0.05, 0x2a2a2e, 1.99, 48); barrel(b, 0.805, 0.055, 0x2a2a2e, 2.62, 48);
  b.box(1.1, 0.42, 0.62, SOOT, 0, 1.33, 2.3).box(1.2, 0.05, 0.7, 0x2a2a2e, 0, 1.21, 2.3);
  for (let i = 0; i < 40; i++) { const a = i * Math.PI / 20, x = Math.sin(a), y = Math.cos(a); if (y > -0.85) b.skin(MAT.ferro).ball(0.012, 0x39393e, x * 0.802, BY + y * 0.802, 2.09, 0).ball(0.012, 0x39393e, x * 0.802, BY + y * 0.802, 2.53, 0); }
  b.skin(MAT.gasta).turn([[0.785, 0], [0.785, 0.018], [0.68, 0.03], [0.001, 0.03]], 44, SOOT, 0, BY, 2.64, { rx: P2 });
  b.turn([[0.6, 0], [0.605, 0.022], [0.57, 0.04], [0.4, 0.085], [0.2, 0.112], [0.001, 0.12]], 44, 0x2b2b30, 0, BY - 0.02, 2.665, { rx: P2 });
  b.skin(MAT.aco).turn([[0.585, 0], [0.61, 0.004], [0.62, 0.014], [0.61, 0.026], [0.585, 0.03]], 44, 0x8d9094, 0, BY - 0.02, 2.67, { rx: P2 });
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + 0.26; b.inside(Math.sin(a) * 0.645, BY - 0.02 + Math.cos(a) * 0.645, 2.69, 0, 1, b => b.box(0.045, 0.045, 0.05, 0x77797e, 0, 0, 0, 0, 0, -a).bolt(0x55565b, 0, 0, 0.034, 0.017, 'z')); }
  for (const y of [0.2, -0.24]) { b.skin(MAT.ferro).box(0.62, 0.05, 0.026, 0x3b3b41, 0.24, BY + y, 2.76, 0, 0.13).cyl(0.028, 0.028, 0.13, 10, 0x55565b, 0.585, BY + y, 2.71); b.rivets(0x55565b, [0.02, BY + y, 2.787], [0.46, BY + y, 2.735], 5, 0.012); }
  b.skin(MAT.aco).turn([[0.075, 0], [0.07, 0.03], [0.035, 0.05], [0.03, 0.11], [0.001, 0.115]], 18, STEEL, 0, BY - 0.02, 2.775, { rx: P2 }).rod([0, BY - 0.02, 2.85], [0.13, BY - 0.17, 2.86], 0.016, 0.013, 0xc4c8ca).rod([0, BY - 0.02, 2.88], [-0.06, BY - 0.22, 2.885], 0.016, 0.013, 0xc4c8ca);
  oval(b, 0, BY - 0.42, 2.752, 'front', spec, field, 0.115);
  for (const s of SIDES) b.skin(MAT.ferro).pipe([[s * 0.52, BY + 0.62, 2.62], [s * 0.52, BY + 0.62, 2.72], [s * 0.52, BY + 0.72, 2.72]], 0.012, SOOT, 5);

  // Corrimão em balaústres torneados, que contorna a frente
  b.skin(MAT.aco);
  for (const s of SIDES) {
    b.pipe([[s * 0.86, 2.36, -1.1], [s * 0.86, 2.36, 2.45], [s * 0.72, 2.52, 2.66]], 0.018, 0xd2d5d6, 8);
    for (const z of [-0.95, -0.05, 0.85, 1.75, 2.4]) b.ball(0.031, 0xd2d5d6, s * 0.86, 2.36, z, 1).rod([s * 0.73, 2.3, z], [s * 0.86, 2.36, z], 0.02, 0.012, 0xb9bcbe, 7, 1);
  }
  b.pipe([[-0.72, 2.52, 2.66], [-0.42, 2.68, 2.69], [0, 2.735, 2.7], [0.42, 2.68, 2.69], [0.72, 2.52, 2.66]], 0.018, 0xd2d5d6, 8);

  // Chaminé: base em sela, corpo levemente cônico e boca de cobre ou latão
  const cap = tank ? BRASS : COPPER;
  b.skin(MAT.gasta).turn([[0.44, -0.06], [0.4, 0], [0.325, 0.065], [0.275, 0.15], [0.252, 0.26], [0.235, 0.62], [0.24, 0.74]], 36, BLACK, 0, 2.74, 2.25);
  b.skin(MAT.latao).turn([[0.24, 0], [0.262, 0.012], [0.262, 0.035], [0.246, 0.05], [0.262, 0.11], [0.31, 0.19], [0.335, 0.235], [0.337, 0.262], [0.318, 0.283], [0.27, 0.285], [0.245, 0.255], [0.225, 0.12]], 36, cap, 0, 3.46, 2.25);
  b.skin(MAT.carvao).cyl(0.228, 0.228, 0.02, 24, 0x0b0b0c, 0, 3.6, 2.25);
  for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7; b.skin(MAT.ferro).ball(0.011, 0x39393e, Math.sin(a) * 0.36, 2.79 + Math.sin(a) ** 2 * -0.05, 2.25 + Math.cos(a) * 0.36, 0); }

  // Domo, areeiro, válvulas de segurança e apito
  const shell = [[0.44, -0.07], [0.39, 0], [0.33, 0.06], [0.3, 0.15], [0.296, 0.34], [0.28, 0.44], [0.225, 0.535], [0.13, 0.59], [0.001, 0.605]];
  b.skin(tank ? MAT.latao : MAT.tinta).turn(shell, 36, tank ? BRASS : c, 0, 2.735, 0.95);
  b.skin(MAT.latao).turn([[0.3, 0], [0.312, 0.008], [0.312, 0.026], [0.3, 0.034]], 36, GILT, 0, 2.89, 0.95).turn([[0.05, 0], [0.045, 0.03], [0.02, 0.05], [0.03, 0.07], [0.001, 0.09]], 14, BRASS, 0, 3.33, 0.95);
  b.skin(MAT.tinta).turn([[0.36, -0.07], [0.31, 0], [0.26, 0.05], [0.245, 0.12], [0.245, 0.3], [0.21, 0.37], [0.001, 0.4]], 32, c, 0, 2.73, 1.62 - 1.62).skin(MAT.latao).turn([[0.246, 0], [0.256, 0.006], [0.256, 0.02], [0.246, 0.026]], 32, BRASS, 0, 2.86, 0).cyl(0.11, 0.12, 0.035, 18, BRASS, 0, 3.14, 0).cyl(0.02, 0.02, 0.05, 8, BRASS, 0, 3.17, 0);
  for (const s of SIDES) b.skin(MAT.latao).pipe([[s * 0.24, 2.82, 0], [s * 0.6, 2.55, 0], [s * 0.79, 2.1, 0], [s * 0.8, 1.6, 0.02]], 0.013, COPPER, 6);
  b.skin(MAT.tinta).box(0.34, 0.09, 0.26, c, 0, 2.76, -0.72).skin(MAT.latao).box(0.3, 0.05, 0.2, BRASS, 0, 2.82, -0.72);
  for (const x of [-0.085, 0.085]) b.turn([[0.05, 0], [0.05, 0.035], [0.036, 0.05], [0.036, 0.17], [0.052, 0.19], [0.052, 0.225], [0.026, 0.235]], 16, BRASS, x, 2.845, -0.72).skin(MAT.aco).cyl(0.012, 0.012, 0.12, 8, STEEL, x, 3.1, -0.72).skin(MAT.latao);
  b.skin(MAT.aco).box(0.3, 0.02, 0.028, 0x77797e, 0, 3.12, -0.72).rod([0, 3.12, -0.72], [0, 3.02, -1.12], 0.01, 0.01, 0x77797e, 6, 1);
  b.skin(MAT.latao).pipe([[0.27, 2.68, -0.98], [0.27, 2.98, -0.98]], 0.016, BRASS, 8).turn([[0.02, 0], [0.042, 0.012], [0.042, 0.04], [0.02, 0.046], [0.012, 0.06], [0.04, 0.066], [0.043, 0.19], [0.02, 0.215], [0.001, 0.218]], 16, GILT, 0.27, 2.97, -0.98);
  // Tubo do ejetor, válvulas de retenção e bujões de lavagem
  b.skin(MAT.tinta).pipe([[-0.79, 2.18, -1.1], [-0.79, 2.18, 1.95], [-0.72, 2.3, 2.12]], 0.036, c, 10).skin(MAT.latao);
  for (const z of [-0.7, 0.3, 1.3]) b.cyl(0.043, 0.043, 0.03, 12, BRASS, -0.79, 2.18, z, P2);
  for (const s of SIDES) {
    b.turn([[0.05, 0], [0.05, 0.03], [0.03, 0.045], [0.045, 0.08], [0.045, 0.11], [0.001, 0.125]], 12, BRASS, s * 0.7, 2.25, 1.42, { rz: -s * 1.2 }).pipe([[s * 0.78, 2.22, 1.42], [s * 0.86, 2.0, 1.4], [s * 0.85, 1.35, 1.38], [s * 0.86, 1.22, 1.3]], 0.021, COPPER, 8);
    for (const z of [-0.95, -0.36]) b.cyl(0.034, 0.034, 0.03, 10, BRASS, s * 0.55, 2.53, z, 0, 0, -s * 0.8).bolt(BRASS, s * 0.572, 2.555, z, 0.016, 'y');
  }

  // Farol a óleo, com capela de ventilação, e lanternas da travessa (as lentes acesas são de headlight.js)
  b.skin(MAT.ferro).box(0.24, 0.03, 0.26, SOOT, 0, 2.83, 2.68).pipe([[0, 2.62, 2.62], [0, 2.83, 2.66]], 0.02, SOOT, 6);
  b.skin(MAT.tinta).turn([[0.001, 0], [0.12, 0], [0.155, 0.03], [0.16, 0.24]], 28, BLACK, 0, 3.0, 2.6, { rx: P2 }).skin(MAT.latao).turn([[0.15, 0], [0.176, 0.004], [0.18, 0.02], [0.176, 0.05], [0.152, 0.052], [0.146, 0.02]], 30, BRASS, 0, 3.0, 2.83, { rx: P2 });
  b.skin(MAT.tinta).turn([[0.07, 0], [0.07, 0.05], [0.1, 0.06], [0.1, 0.075], [0.055, 0.11], [0.001, 0.12]], 18, BLACK, 0, 3.14, 2.71);
  for (const x of [-0.82, 0.82]) {
    b.skin(MAT.tinta).box(0.15, 0.19, 0.14, field, x, 1.33, 2.78).turn([[0.07, 0], [0.05, 0.04], [0.05, 0.06], [0.062, 0.07], [0.001, 0.1]], 14, field, x, 1.42, 2.78);
    b.skin(MAT.latao).turn([[0.058, 0], [0.075, 0.002], [0.075, 0.03], [0.06, 0.034]], 20, BRASS, x, 1.33, 2.848, { rx: P2 }).pipe([[x - 0.06, 1.44, 2.78], [x - 0.05, 1.57, 2.78], [x + 0.05, 1.57, 2.78], [x + 0.06, 1.44, 2.78]], 0.008, BRASS, 5);
  }
}

function tanks(b, spec, c, t, field) {
  for (const s of SIDES) {
    const f = face(s * 1.111, 1.72, 0.1, s);
    b.skin(MAT.tinta).box(0.38, 1.02, 2.62, c, s * 0.92, 1.71, 0.1);
    b.box(0.41, 0.03, 2.66, c, s * 0.92, 2.225, 0.1).skin(MAT.latao).box(0.012, 0.022, 2.62, BRASS, s * 1.117, 2.212, 0.1);
    lining(b, f, 2.44, 0.84, t, 0.13);
    b.skin(MAT.latao); for (const u of [1, -1]) scroll(b, f, u * 0.68, 0, 0.23, GILT, -u);
    oval(b, s * 1.112, 1.72, 0.1, s, spec, field, 0.18);
    b.skin(MAT.tinta); for (const z of [-1.17, 1.37]) b.rivets(c, [s * 1.111, 1.26, z], [s * 1.111, 2.16, z], 15, 0.0125);
    b.rivets(c, [s * 1.111, 1.235, -1.1], [s * 1.111, 1.235, 1.3], 36, 0.0125);
    b.skin(MAT.tinta).cyl(0.13, 0.14, 0.09, 22, c, s * 0.94, 2.28, 0.95).skin(MAT.latao).turn([[0.145, 0], [0.145, 0.016], [0.1, 0.034], [0.001, 0.04]], 22, BRASS, s * 0.94, 2.32, 0.95).skin(MAT.aco).pipe([[s * 0.88, 2.35, 0.95], [s * 0.94, 2.4, 0.95], [s * 1.0, 2.35, 0.95]], 0.011, STEEL, 6);
    b.skin(MAT.ferro).pipe([[s * 0.93, 2.24, -0.5], [s * 0.93, 2.34, -0.5], [s * 0.93, 2.34, -0.9], [s * 0.93, 2.24, -0.9]], 0.014, SOOT, 6); // pega
  }
  // Carvoeira atrás da cabine
  b.skin(MAT.tinta).box(1.98, 0.92, 0.3, c, 0, 1.66, -2.72).box(2.02, 0.03, 0.34, c, 0, 2.125, -2.72);
  const back = face(0, 1.66, -2.871, 'back');
  lining(b, back, 1.8, 0.74, t, 0.12); oval(b, 0, 1.66, -2.872, 'back', spec, field, 0.15);
  b.skin(MAT.latao); for (const u of [1, -1]) scroll(b, back, u * 0.52, 0, 0.18, GILT, -u);
  b.skin(MAT.ferro); for (let i = 0; i < 4; i++) b.cyl(0.011, 0.011, 1.94, 6, SOOT, 0, 2.2 + i * 0.075, -2.84, 0, 0, P2);
  for (const x of [-0.95, -0.32, 0.32, 0.95]) b.box(0.025, 0.34, 0.025, SOOT, x, 2.28, -2.84);
  lumps(b, 7, 46, [0, 2.14, -2.72], [0.92, 0.17, 0.09], 0.06);
}
/** Carvão de verdade em miniatura: lascas facetadas, de vários tamanhos. */
const LUMP = new T.IcosahedronGeometry(1, 0);
export function lumps(b, seed, n, [x, y, z], [w, h, d], size) {
  const r = rng(seed);
  b.skin(MAT.carvao);
  for (let i = 0; i < n; i++) {
    const u = r() * 2 - 1, v = r() * 2 - 1, k = size * (0.55 + r() * 0.9);
    b.add(chip(1 + (r() * 4 | 0), k), [0x141417, 0x1d1d21, 0x27272c][i % 3], x + u * w, y + h * (1 - u * u * 0.75) * (1 - v * v * 0.6) * (0.3 + r() * 0.75), z + v * d, r() * 3, r() * 3, r() * 3);
  }
}
const chips = new Map();
function chip(kind, k) { // poucas formas, reaproveitadas
  const step = Math.max(1, Math.round(k * 60)), key = kind * 1000 + step;
  if (!chips.has(key)) chips.set(key, LUMP.clone().scale(step / 60, step / 60 * (0.5 + kind * 0.1), step / 60 * (1.05 - kind * 0.09)));
  return chips.get(key);
}

/** Com tênder: para-lamas em arco sobre as rodas. */
function splashers(b, c) {
  for (const s of SIDES) for (const z of [1.35, 0, -0.98]) {
    const cut = z < -0.5 ? 0.5 : 0.7, sh = new T.Shape();
    sh.absarc(0, 0, 0.72, Math.PI - Math.asin(0.56 / 0.72) + 0.0, Math.asin(0.56 / 0.72), true);
    sh.lineTo(-Math.cos(Math.asin(0.56 / 0.72)) * 0.72, 0.56);
    b.skin(MAT.tinta).add(plate(sh, 0.3, 0.012, 20).rotateY(P2), c, s * 0.83, 0.64, z);
    b.skin(MAT.latao); const top = Array.from({ length: 13 }, (_, i) => { const a = -0.68 + i * 0.1133; return [s * 0.985, 0.64 + Math.cos(a) * 0.725, z + Math.sin(a) * 0.725 * (cut > 0 ? 1 : 1)]; });
    b.pipe(top, 0.012, BRASS, 5);
  }
}

function cab(b, spec, c, t, field, open) {
  const tank = !spec.tender;
  // Lateral numa chapa só, com a janela recortada
  const wall = polygon([[-0.8, 1.2], [0.8, 1.2], [0.8, 3.26], [-0.8, 3.26]]);
  wall.holes.push(roundRect(new T.Path(), 0, 2.72, 1.16, 0.72, 0.1));
  const sheet = plate(wall, 0.05, 0.009).rotateY(-P2);
  for (const s of SIDES) {
    b.skin(MAT.tinta).add(sheet, c, s * 1.02, 0, CAB);
    const f = face(s * 1.046, 1.76, CAB, s);
    lining(b, f, 1.42, 0.92, t);
    if (spec.tender) oval(b, s * 1.047, 1.76, CAB, s, spec, field, 0.21);
    else { b.skin(MAT.latao); for (const u of [1, -1]) scroll(b, f, u * 0.27, 0, 0.2, GILT, -u); }
    // Moldura da janela, apoio de braço e vidro corta-vento
    const lip = roundRect(new T.Shape(), 0, 2.72, 1.22, 0.78, 0.12); lip.holes.push(roundRect(new T.Path(), 0, 2.72, 1.15, 0.71, 0.1));
    b.skin(MAT.latao).add(plate(lip, 0.022, 0.006).rotateY(-P2), BRASS, s * 1.05, 0, CAB).skin(MAT.madeira).box(0.13, 0.035, 1.14, 0x7a4c2c, s * 1.03, 2.345, CAB);
    b.skin(MAT.aco); for (const z of [-0.84, 0.84]) { b.pipe([[s * 1.05, 1.36, CAB + z], [s * 1.12, 1.42, CAB + z], [s * 1.12, 2.5, CAB + z], [s * 1.05, 2.56, CAB + z]], 0.015, 0xd2d5d6, 8); }
    b.skin(MAT.tinta).rivets(c, [s * 1.046, 3.2, CAB - 0.72], [s * 1.046, 3.2, CAB + 0.72], 16, 0.011).rivets(c, [s * 1.046, 1.235, CAB - 0.74], [s * 1.046, 1.235, CAB + 0.74], 17, 0.011);
  }
  if (!open) {
    // Frente com duas vigias envidraçadas; atrás, a chapa da carvoeira ou a cabine aberta para o tênder
    const front = polygon([[-1, 1.2], [1, 1.2], [1, 3.26], [-1, 3.26]]);
    for (const x of [-0.66, 0.66]) { const h = arcWindow(0.42, 0.52); h.curves.forEach(q => { for (const k of ['v0', 'v1', 'v2']) if (q[k]) q[k].add(new T.Vector2(x, 2.58)); if (q.aX !== undefined) { q.aX += x; q.aY += 2.58; } }); front.holes.push(h); }
    const pane = z => { for (const x of [-0.66, 0.66]) { b.skin(MAT.cristal).box(0.42, 0.52, 0.01, 0x18292c, x, 2.84, z); b.skin(MAT.latao).pipe([[x - 0.22, 2.57, z], [x - 0.22, 2.9, z], [x - 0.15, 3.05, z], [x, 3.11, z], [x + 0.15, 3.05, z], [x + 0.22, 2.9, z], [x + 0.22, 2.57, z], [x - 0.22, 2.57, z]], 0.018, BRASS, 6); } };
    b.skin(MAT.tinta).add(plate(front, 0.045, 0.008), c, 0, 0, CAB + 0.78); pane(CAB + 0.805);
    if (tank) { b.skin(MAT.tinta).add(plate(front, 0.045, 0.008), c, 0, 0, CAB - 0.78); pane(CAB - 0.805); b.skin(MAT.ferro); for (const x of [-0.66, 0.66]) for (let i = -2; i < 3; i++) b.cyl(0.008, 0.008, 0.5, 5, 0x55565b, x + i * 0.075, 2.83, CAB - 0.83); }
    // Lá dentro: piso, fundo da caldeira com instrumentos, fogo e a equipe
    b.skin(MAT.madeira).box(1.95, 0.03, 1.5, 0x5c3f28, 0, 1.22, CAB).box(1.92, 0.03, 1.5, 0xc9b78e, 0, 3.22, CAB);
    b.skin(MAT.ferro).cyl(0.74, 0.74, 0.16, 32, 0x26262a, 0, 1.98, -1.3, P2).skin(MAT.latao).turn([[0.7, 0], [0.75, 0.01], [0.75, 0.03], [0.7, 0.04]], 32, BRASS, 0, 1.98, -1.4, { rx: P2 });
    for (const [x, y, r] of [[0, 2.98, 0.11], [-0.24, 2.76, 0.065], [0.24, 2.76, 0.065]]) b.turn([[r, 0], [r * 1.1, 0.01], [r * 1.05, 0.05], [r * 0.95, 0.05]], 18, BRASS, x, y, -1.27, { rx: -P2 }).skin(MAT.figura).cyl(r, r, 0.03, 18, 0xefe6cf, x, y, -1.28, P2).skin(MAT.latao);
    b.skin(MAT.aco).rod([0, 2.35, -1.42], [0.3, 2.12, -1.45], 0.02, 0.016, 0xc4c8ca).skin(MAT.carvao).cyl(0.16, 0.16, 0.02, 18, 0xe0561a, 0, 1.6, -1.385, P2).skin(MAT.latao);
    for (const x of [-0.42, 0.42]) b.pipe([[x, 1.7, -1.42], [x, 2.5, -1.42], [x * 0.6, 2.7, -1.3]], 0.014, COPPER, 6).cyl(0.035, 0.035, 0.02, 10, 0x8f1f1a, x, 2.1, -1.45, P2);
    const crew = rng(spec.number + 3);
    figure(b, crew, 0.56, 1.24, -1.9, { turn: 0.25, role: 'maquinista', pose: 'janela', scale: 1.42 }); figure(b, crew, -0.5, 1.24, -2.2, { turn: 0.5, role: 'foguista', pose: 'parado', scale: 1.38 });
  }
  // Teto abaulado de chapa, com nervuras, calhas e ventilador
  const vault = (r, len, th) => { const p = [], n = 22, R = 1.72 * r; for (let i = 0; i <= n; i++) { const a = -0.72 + 1.44 * i / n; p.push([Math.sin(a) * R, Math.cos(a) * R - 1.3]); } for (let i = n; i >= 0; i--) { const a = -0.72 + 1.44 * i / n; p.push([Math.sin(a) * (R - th), Math.cos(a) * (R - th) - 1.3]); } return plate(polygon(p), len, 0.01); };
  b.skin(MAT.gasta).add(vault(1, 1.94, 0.045), 0x222226, 0, 3.27, CAB);
  for (const z of [-0.95, -0.32, 0.32, 0.95]) b.skin(MAT.gasta).add(vault(1.012, 0.035, 0.05), 0x2f2f34, 0, 3.27, CAB + z);
  for (const s of SIDES) { b.skin(MAT.gasta).rod([s * 1.12, 3.29, CAB - 0.95], [s * 1.12, 3.29, CAB + 0.95], 0.02, 0.02, 0x2f2f34, 6, 1).box(0.02, 0.022, 1.5, 0x34343a, s * 0.66, 3.585, CAB, 0, 0, -s * 0.4); for (let i = 0; i < 12; i++) for (const z of [-0.95, 0.95]) b.skin(MAT.ferro).ball(0.009, 0x47474d, s * (0.08 + i * 0.09), 3.27 + Math.sqrt(1.744 ** 2 - (0.08 + i * 0.09) ** 2) - 1.3, CAB + z, 0); }
  // Empenas que fecham o vão entre a parede e o teto
  const gable = polygon([[-1, 3.2], [1, 3.2], ...Array.from({ length: 13 }, (_, i) => { const a = 0.6 - i * 0.1; return [Math.sin(a) * 1.7, 3.27 + Math.cos(a) * 1.69 - 1.3]; })]);
  if (!open) for (const z of tank ? [-0.78, 0.78] : [0.78]) b.skin(MAT.tinta).add(plate(gable, 0.045, 0.008), c, 0, 0, CAB + z);
  b.skin(MAT.gasta).box(0.5, 0.07, 0.56, 0x2a2a2f, 0, 3.72, CAB).box(0.56, 0.02, 0.62, 0x34343a, 0, 3.765, CAB);
}

function cylinders(b, c, t) {
  for (const s of SIDES) {
    const x = s * 1.0;
    b.skin(MAT.tinta).cyl(0.225, 0.225, 0.72, 32, c, x, 0.72, 2.2, P2).cyl(0.125, 0.125, 0.8, 24, c, x, 1.03, 2.2, P2).box(0.24, 0.26, 0.6, c, x - s * 0.02, 0.92, 2.2);
    for (const z of [1.98, 2.42]) b.skin(MAT.latao).cyl(0.229, 0.229, 0.018, 32, BRASS, x, 0.72, z, P2);
    for (const [y, r, z, d, n] of [[0.72, 0.235, 2.575, 1, 10], [0.72, 0.235, 1.825, -1, 10], [1.03, 0.13, 2.61, 1, 6], [1.03, 0.13, 1.79, -1, 6]]) { // tampas, com porcas em volta
      b.skin(MAT.aco).turn([[0.001, 0], [r, 0], [r, 0.025], [r * 0.72, 0.034], [r * 0.4, 0.06], [0.001, 0.066]], 28, 0x9da0a4, x, y, z, { rx: d * P2 });
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; b.bolt(0x6d6f74, x + Math.sin(a) * r * 0.83, y + Math.cos(a) * r * 0.83, z + d * 0.034, 0.014, 'z'); }
    }
    b.skin(MAT.gasta).pipe([[s * 0.55, 1.62, 2.3], [s * 0.82, 1.45, 2.28], [s * 0.94, 1.1, 2.24]], 0.075, SOOT, 14);
    b.skin(MAT.latao); for (const z of [1.95, 2.45]) b.cyl(0.018, 0.018, 0.07, 8, BRASS, x, 0.47, z).pipe([[x, 0.45, z], [x, 0.4, z + 0.04], [x, 0.38, z + 0.2]], 0.01, COPPER, 5); // purgadores
    // Guias da cruzeta, suporte e setor da distribuição
    b.skin(MAT.aco); for (const y of [0.63, 0.81]) b.box(0.06, 0.028, 0.86, 0xa7aaad, x, y, 1.4);
    b.skin(MAT.ferro).box(0.05, 0.5, 0.05, SOOT, s * 0.9, 0.93, 0.98).box(0.3, 0.05, 0.05, SOOT, s * 0.98, 0.83, 0.97).box(0.06, 0.3, 0.06, SOOT, s * 1.02, 1.05, 0.72).cyl(0.03, 0.03, 0.12, 10, 0x55565b, s * 1.06, 0.98, 0.72, 0, 0, P2);
    b.skin(MAT.aco).rod([s * 1.06, 1.02, 0.74], [s * 1.02, 1.03, 1.78], 0.016, 0.016, 0xb4b8bb, 8, 1);
  }
}

function tenderBody(spec) {
  const b = new Kit(), c = spec.color, t = spec.trim, field = 0x6a1712;
  for (const s of SIDES) { b.skin(MAT.gasta).box(0.05, 0.3, 3.5, 0x6d1c17, s * 0.8, 0.94, 0); for (const z of [-1.1, 1.1]) axlebox(b, s * 0.86, 0.45, z, s); }
  b.skin(MAT.gasta).box(1.96, 0.05, 3.62, BLACK, 0, 1.12, 0).box(1.5, 0.16, 3.3, SOOT, 0, 1.0, 0);
  b.skin(MAT.tinta).box(2.04, 1.02, 3.38, c, 0, 1.65, 0);
  // Aba que abre para fora em cima
  for (const s of SIDES) b.box(0.03, 0.2, 3.42, c, s * 1.045, 2.23, 0, 0, 0, -s * 0.22).skin(MAT.latao).rod([s * 1.07, 2.33, -1.7], [s * 1.07, 2.33, 1.7], 0.013, 0.013, BRASS, 6, 1).skin(MAT.tinta);
  b.box(2.08, 0.2, 0.03, c, 0, 2.23, -1.715, -0.22).skin(MAT.latao).rod([-1.07, 2.33, -1.74], [1.07, 2.33, -1.74], 0.013, 0.013, BRASS, 6, 1);
  for (const s of SIDES) {
    const f = face(s * 1.021, 1.65, 0, s);
    lining(b, f, 3.16, 0.84, t, 0.15);
    b.skin(MAT.latao); number(b, f, spec.number, 0.4, GILT); for (const u of [1, -1]) scroll(b, f, u * 0.82, 0, 0.28, GILT, -u);
    b.skin(MAT.tinta).rivets(c, [s * 1.021, 1.17, -1.62], [s * 1.021, 1.17, 1.62], 44, 0.0125).rivets(c, [s * 1.021, 2.13, -1.62], [s * 1.021, 2.13, 1.62], 44, 0.0125);
    b.skin(MAT.aco); for (const z of [-1.74, 1.72]) b.pipe([[s * 1.0, 1.3, z], [s * 1.04, 1.34, z], [s * 1.04, 2.06, z], [s * 1.0, 2.1, z]], 0.014, 0xd2d5d6, 7);
    b.skin(MAT.ferro).box(0.2, 0.025, 0.34, 0x37373c, s * 0.98, 0.66, 1.55).box(0.02, 0.44, 0.04, SOOT, s * 1.06, 0.87, 1.42).box(0.02, 0.44, 0.04, SOOT, s * 1.06, 0.87, 1.68);
  }
  const back = face(0, 1.65, -1.691, 'back');
  lining(b, back, 1.86, 0.84, t, 0.13); oval(b, 0, 1.65, -1.692, 'back', spec, field, 0.15);
  b.skin(MAT.latao); for (const u of [1, -1]) scroll(b, back, u * 0.5, 0, 0.2, GILT, -u);
  b.skin(MAT.ferro); for (const x of [-0.86, -0.6]) b.box(0.02, 1.1, 0.025, SOOT, x, 1.66, -1.76); for (let i = 0; i < 5; i++) b.cyl(0.01, 0.01, 0.26, 6, 0x55565b, -0.73, 1.24 + i * 0.21, -1.76, 0, 0, P2); // escada
  // Bocal de água, caixas e carvão
  b.skin(MAT.gasta).box(1.98, 0.03, 0.72, 0x26262a, 0, 2.17, -1.3).cyl(0.24, 0.26, 0.15, 26, 0x2a2a2f, 0, 2.25, -1.32).turn([[0.26, 0], [0.262, 0.02], [0.18, 0.05], [0.001, 0.06]], 26, 0x33333a, 0, 2.325, -1.32).skin(MAT.aco).pipe([[-0.07, 2.37, -1.32], [0, 2.42, -1.32], [0.07, 2.37, -1.32]], 0.012, STEEL, 6);
  b.skin(MAT.madeira).box(0.05, 0.42, 1.5, 0x5c3f28, -0.96, 2.3, 0.35).box(0.05, 0.42, 1.5, 0x5c3f28, 0.96, 2.3, 0.35).box(1.9, 0.44, 0.05, 0x5c3f28, 0, 2.31, -0.93);
  b.skin(MAT.carvao).box(1.86, 0.3, 2.5, 0x121214, 0, 2.08, 0.35);
  lumps(b, 5, 190, [0, 2.2, 0.32], [0.88, 0.38, 1.18], 0.095);
  b.skin(MAT.aco).rod([0.55, 2.4, -0.7], [0.62, 2.62, 0.2], 0.013, 0.013, 0x8a8c90, 6, 1).skin(MAT.madeira).rod([0.62, 2.62, 0.2], [0.68, 2.76, 0.72], 0.017, 0.017, 0xa06b3e, 7, 1);
  bufferBeam(b, -1.8, -1);
  return finish(b, 72);
}

const once = make => { let g; return () => g ??= make(); };
const drivers = {}, small = once(() => wheelset(SMALL, 9, 0x5c1814));
const coupling = once(() => {
  const b = new Kit().skin(MAT.aco).box(0.045, 0.1, 2.7, 0xbfc3c5, 0, 0, 0);
  for (const s of SIDES) for (const z of [-0.675, 0.675]) b.skin(MAT.ferro).box(0.004, 0.045, 1.0, 0x5d5f64, s * 0.0235, 0, z); // rebaixo fresado
  for (const z of [-1.35, 0, 1.35]) b.skin(MAT.aco).cyl(0.105, 0.105, 0.07, 22, 0xbfc3c5, 0, 0, z, 0, 0, P2).box(0.05, 0.06, 0.07, 0xbfc3c5, 0, 0.115, z).skin(MAT.latao).cyl(0.062, 0.062, 0.078, 18, BRASS, 0, 0, z, 0, 0, P2).cyl(0.018, 0.022, 0.035, 10, BRASS, 0, 0.16, z);
  return finish(b);
});
const ROD = 1.4; // comprimento da biela, do pino à cruzeta
const connecting = once(() => {
  const b = new Kit().skin(MAT.aco).box(0.05, 0.095, ROD - 0.18, 0xc6cacc, 0, 0, ROD / 2).cyl(0.12, 0.12, 0.075, 22, 0xc6cacc, 0, 0, 0, 0, 0, P2).box(0.07, 0.2, 0.15, 0xc6cacc, 0, 0, 0.1).cyl(0.075, 0.075, 0.07, 18, 0xc6cacc, 0, 0, ROD, 0, 0, P2);
  for (const s of SIDES) b.skin(MAT.ferro).box(0.004, 0.045, ROD - 0.42, 0x5d5f64, s * 0.026, 0, ROD / 2 + 0.02).skin(MAT.latao).cyl(0.068, 0.068, 0.01, 18, BRASS, s * 0.04, 0, 0, 0, 0, P2);
  return finish(b);
});
const crosshead = once(() => finish(new Kit().skin(MAT.aco).box(0.1, 0.15, 0.2, 0x9da0a4, 0, 0, 0).box(0.09, 0.02, 0.26, BRASS, 0, 0.078, 0).box(0.09, 0.02, 0.26, BRASS, 0, -0.078, 0).cyl(0.032, 0.032, 0.16, 12, STEEL, 0, 0, 0, 0, 0, P2).cyl(0.03, 0.03, 0.72, 12, 0xd6dadc, 0, 0, 0.42, P2)));
const EX = { y: 0.98, z: 0.72, r: 0.12, arm: 0.26 };
const link = once(() => finish(new Kit().skin(MAT.aco).pipe([[0, 0.2, 0.035], [0, 0.1, -0.004], [0, 0, -0.018], [0, -0.1, -0.004], [0, -0.26, 0.05]], 0.026, 0xa7aaad, 8).cyl(0.034, 0.034, 0.05, 12, 0x6d6f74, 0, -0.26, 0.05, 0, 0, P2)));
const eccentric = once(() => finish(new Kit().skin(MAT.aco).box(0.024, 0.045, 1, 0xb4b8bb, 0, 0, 0.5).cyl(0.045, 0.045, 0.036, 14, 0xb4b8bb, 0, 0, 0, 0, 0, P2).cyl(0.038, 0.038, 0.036, 12, 0xb4b8bb, 0, 0, 1, 0, 0, P2)));

/** add: como as peças que se repetem entre os trens entram na cena. */
export function createLocomotive(spec, add = part) {
  const object = new T.Group(), body = part(locoBody(spec), object, model);
  addLights(object, [[0, 3.0, 2.868, 0.146], [-0.82, 1.33, 2.876, 0.058], [0.82, 1.33, 2.876, 0.058]], add);
  const put = (g, x, y = 0, z = 0) => { const m = add(g, object, model); m.position.set(x, y, z); return m; };
  const hub = spec.tender ? 0x7a1f18 : 0x8e2a21, wheels = drivers[hub] ??= wheelset(DRIVER, 13, hub, { crank: true });
  const axles = [1.35, 0, -1.35].map(z => put(wheels, 0, DRIVER, z)), L = SIDES.map(s => ({ rod: put(coupling(), s * 0.862), main: put(connecting(), s * 0.945), cross: put(crosshead(), s * 1.0, 0.72), link: put(link(), s * 1.09, EX.y, EX.z), ecc: put(eccentric(), s * 1.09) }));
  return {
    object, body,
    /** odo = distância percorrida: rodas e bielas nunca patinam. */
    update(odo) {
      const ang = odo / DRIVER;
      for (let i = 0; i < 3; i++) axles[i].rotation.x = ang;
      for (let i = 0; i < 2; i++) {
        const { rod, main, cross, link, ecc } = L[i], a = ang + i * P2, y = Math.cos(a) * CRANK, z = Math.sin(a) * CRANK, drop = 0.72 - DRIVER - y;
        rod.position.y = DRIVER + y; rod.position.z = z;
        main.position.y = DRIVER + y; main.position.z = z;
        main.rotation.x = -Math.asin(drop / ROD);
        cross.position.z = z + Math.sqrt(ROD * ROD - drop * drop);
        // Distribuição: a contramanivela, 90 graus atrás, faz o setor oscilar
        const ey = DRIVER - Math.sin(a) * EX.r, ez = Math.cos(a) * EX.r, swing = Math.asin(Math.max(-0.9, Math.min(0.9, (ez) / EX.arm * 0.8)));
        link.rotation.x = -swing * 0.62;
        const c = Math.cos(link.rotation.x), q = Math.sin(link.rotation.x), ly = EX.y - 0.26 * c - 0.05 * q, lz = EX.z - 0.26 * q + 0.05 * c, dy = ly - ey, dz = lz - ez;
        ecc.position.y = ey; ecc.position.z = ez;
        ecc.rotation.x = -Math.atan2(dy, dz); ecc.scale.z = Math.hypot(dy, dz);
      }
    },
  };
}

const tenders = new Map();
export function createTender(spec, axle = 1.1, add = part) {
  const object = new T.Group();
  if (!tenders.has(spec)) tenders.set(spec, tenderBody(spec));
  part(tenders.get(spec), object, model);
  const axles = [axle, -axle].map(z => { const a = add(small(), object, model); a.position.set(0, SMALL, z); return a; });
  return { object, update(odo) { axles[0].rotation.x = axles[1].rotation.x = odo / SMALL; } };
}
