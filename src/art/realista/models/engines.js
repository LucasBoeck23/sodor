// As grandes locomotivas, em metros, com cilindros e distribuição por fora. Proporções de quatro famílias inglesas:
//   pacifico      4-6-2 expressa dos anos 20 (rodas de 1,9 m)      aerodinamica  a mesma mecânica com carenagem, de 1935
//   consolidacao  2-8-0 cargueira dos anos 30 (rodas de 1,43 m)    manobreira    0-4-0 de cais, com tanque em sela
// A cabine é a das outras (locomotive.js), no mesmo lugar: o interior de cabin.js serve para todas.
// Curva fechada: o corpo gira sobre dois apoios (stock.models) e cada eixo procura o trilho sozinho, por guides e bend().
import * as T from '../../../../vendor/three.min.js';
import { part } from '../../../components/train-parts.js';
import { face, frame, number } from '../../../components/ornaments.js';
import { addLights } from '../../../components/headlight.js';
import { model } from '../../miniature_realism/materials/surfaces.js';
import { wheelset, bufferBeam, oilLamp, finish, Kit, MAT, P2, plate, polygon, BLACK, SOOT, IRON, STEEL, BRIGHT, BRASS, COPPER, SIDES } from './rolling.js';
import { cab, lining, lumps } from './locomotive.js';
import { K } from '../scale.js';

const DECK = 1.46, CREAM = 0xd9c9a0, sideways = g => g.rotateY(-P2), PIN = 1.07; // PIN: distância do cilindro ao meio
const ENGINES = {
  pacifico: { R: 0.96, crank: 0.33, drivers: [0.9, 2.95, 5.0], main: 1, rod: 3.3, lead: [7.05, 8.95], leadR: 0.48, trail: [-1.9], trailR: 0.56, front: 10, cyl: [7.98, 0.96, 0.31, 0.95], link: 5.75,
    BY: 2.56, back: 0.89, fore: 0.8, box: [6.35, 8.55], fire: 1.3, chimney: [7.75, 0.56], dome: 3.3, safety: 0.75, lamp: 0.058 },
  consolidacao: { R: 0.717, crank: 0.3, drivers: [-0.6, 1.15, 2.9, 4.65], main: 1, rod: 2.6, lead: [7.15], leadR: 0.5, trail: [], front: 8.6, cyl: [6.05, 0.9, 0.29, 0.8], link: 3.25,
    BY: 2.5, back: 0.85, fore: 0.78, box: [5.75, 7.75], fire: 1.1, chimney: [7.0, 0.5], dome: 2.75, safety: 0.55, lamp: 0.058 },
  manobreira: { R: 0.46, crank: 0.2, drivers: [-1.08, 0.78], main: 0, rod: 1.55, lead: [], trail: [], front: 3.6, cyl: [2.28, 0.78, 0.2, 0.62], link: 0, tail: -3.35,
    BY: 2.12, back: 0.52, fore: 0.52, box: [2.55, 3.3], fire: 0, chimney: [2.95, 1.15], lamp: 0.052 },
};
ENGINES.aerodinamica = { ...ENGINES.pacifico, sleek: true, chimney: [7.3, 0.2], dome: 0 };
const chimneyTop = e => e.sleek ? 3.66 : e.BY + e.fore + e.chimney[1];

/** Casco da locomotiva spec. open = a cabine oca, para quem entra nela. */
export function engineBody(spec, open = false) {
  const b = new Kit(), e = ENGINES[spec.model], c = spec.color, tail = e.tail ?? -2.86;
  frames(b, e, c, tail);
  if (e.sleek) casing(b, spec, e, c); else { if (e.tail) saddleTank(b, spec, e, c); else { boiler(b, spec, e, c); if (e.R > 0.8) splashers(b, e, c); } smokebox(b, spec, e, c); }
  cab(b, spec, e.sleek ? c : c, !!e.tail, open);
  return finish(b, 84);
}

function frames(b, e, c, tail) {
  const F = e.front, step = e.lead.length ? e.lead[0] - 0.75 : F, pts = [[tail, 0.6], [tail + 0.4, 0.5]];
  for (const z of e.drivers) pts.push([z - 0.32, 0.5], [z - 0.2, e.R - 0.34], [z + 0.2, e.R - 0.34], [z + 0.32, 0.5]);
  pts.push([step, 0.72], [F - 0.05, 0.86], [F - 0.05, 1.24], [step + 0.6, 1.24], [step, DECK - 0.03], [tail, DECK - 0.03]);
  const longeron = sideways(plate(polygon(pts), 0.034, 0.005));
  for (const s of SIDES) b.skin(MAT.gasta).add(longeron, SOOT, s * 0.6, 0, 0);
  for (let z = tail + 0.5; z < F - 0.6; z += 1.6) b.skin(MAT.ferro).box(1.18, 0.34, 0.05, SOOT, 0, 1.02, z);
  b.skin(MAT.gasta).box(1.15, 0.5, e.cyl[3], SOOT, 0, e.cyl[1] + 0.12, e.cyl[0]);
  // Passadiço: alto sobre as rodas, desce numa curva até a frente
  const low = 1.25, bend = e.lead.length ? e.cyl[0] + 0.55 : F, deck = t => { const o = new T.Shape(); o.moveTo(tail, DECK); if (e.lead.length) { o.lineTo(bend, DECK); o.bezierCurveTo(bend + 0.25, DECK, bend + 0.15, low, bend + 0.42, low); o.lineTo(F, low); o.lineTo(F, low - t); o.lineTo(bend + 0.38, low - t); o.bezierCurveTo(bend + 0.11, low - t, bend + 0.21, DECK - t, bend - 0.02, DECK - t); } else { o.lineTo(F, DECK); o.lineTo(F, DECK - t); } o.lineTo(tail, DECK - t); return o; };
  b.skin(MAT.gasta).add(sideways(plate(deck(0.03), 2.5, 0.004, 10)), BLACK, 0, 0, 0);
  if (!e.sleek) for (const s of SIDES) { b.skin(MAT.tinta).add(sideways(plate(deck(0.11), 0.02, 0.003, 10)), c, s * 1.255, 0, 0); b.skin(MAT.figura).box(0.004, 0.009, bend - tail - 0.1, CREAM, s * 1.267, DECK - 0.085, (bend + tail) / 2); }
  for (const s of SIDES) {
    // Cilindro, câmara da válvula, guias da cruzeta: fixos no casco
    const [z, y, r, len] = e.cyl, x = s * PIN, back = z - len / 2, slide = back - (e.main ? 1.55 : 1.0);
    b.skin(MAT.tinta).cyl(r, r, len, 30, e.sleek ? c : c, x, y, z, P2).skin(MAT.gasta); for (const q of SIDES) b.turn([[r + 0.012, 0], [r + 0.012, 0.04], [r * 0.8, 0.06], [r * 0.45, 0.09], [0.001, 0.095]], 28, SOOT, x, y, z + q * len / 2, { rx: q * P2 });
    b.skin(MAT.ferro); for (let i = 0; i < 10; i++) b.ball(0.013, IRON, x + Math.sin(i * 0.628) * r * 0.86, y + Math.cos(i * 0.628) * r * 0.86, z + len / 2 + 0.055, 0);
    if (e.link) { b.skin(MAT.gasta).cyl(0.17, 0.17, len + 0.1, 22, SOOT, x - s * 0.03, y + r + 0.12, z, P2).skin(MAT.aco).rod([x, y + r + 0.12, back], [x, y + r + 0.12, back - 0.55], 0.022, 0.022, BRIGHT, 8, 1); }
    b.skin(MAT.aco); for (const q of SIDES) b.box(0.075, 0.05, back - slide, 0x9da0a1, x, y + q * 0.15, (back + slide) / 2); b.skin(MAT.ferro).box(0.13, 0.46, 0.06, SOOT, x, y, slide).box(0.5, 0.3, 0.05, SOOT, s * 0.82, DECK - 0.17, slide);
    if (e.link) { // setor da distribuição, com o suporte e a haste até a válvula
      const top = y + r + 0.12; b.skin(MAT.aco).add(plate(polygon([[-0.05, -0.32], [0.05, -0.32], [0.09, 0], [0.05, 0.32], [-0.05, 0.32], [-0.01, 0]]), 0.05, 0.006).rotateY(P2), 0x8f9293, x + s * 0.09, top - 0.06, e.link).rod([x + s * 0.09, top - 0.02, e.link], [x + s * 0.04, top, back - 0.5], 0.026, 0.022, BRIGHT, 8, 1).skin(MAT.ferro).box(0.34, 0.1, 0.12, SOOT, s * 0.98, DECK - 0.09, e.link);
    }
    // Freios e areeiros
    for (const d of e.drivers) b.skin(MAT.ferro).box(0.1, 0.36, 0.055, IRON, s * 0.75, e.R - 0.05, d - e.R - 0.045, 0.1);
    b.skin(MAT.latao).pipe([[s * 0.72, DECK, e.drivers.at(-1) + e.R * 0.8], [s * 0.74, 0.5, e.drivers.at(-1) + e.R * 0.86], [s * 0.74, 0.12, e.drivers.at(-1) + e.R * 0.55]], 0.017, COPPER, 6);
    // Escadas da cabine e da frente
    for (const q of [-2.45, ...(e.lead.length && !e.sleek ? [F - 0.45] : [])]) { const h = q > 0 ? 1.2 : 1.4; b.skin(MAT.gasta).box(0.018, h - 0.5, 0.3, SOOT, s * 1.16, (h + 0.5) / 2, q); for (const y2 of [0.5, 0.88]) b.box(0.2, 0.02, 0.32, IRON, s * 1.22, y2, q); }
  }
  // Truques: quadro baixo entre as rodas pequenas
  for (const set of [e.lead, e.trail]) if (set.length) { const a = set[0] - 0.5, d = set.at(-1) + 0.5; for (const s of SIDES) b.skin(MAT.gasta).box(0.035, 0.2, d - a, SOOT, s * 0.58, 0.55, (a + d) / 2); b.box(1.1, 0.12, 0.4, SOOT, 0, 0.6, (a + d) / 2); }
  bufferBeam(b, F + 0.02, 1, e.sleek ? { hex: c } : {});
  if (e.tail) bufferBeam(b, tail - 0.02, -1); else b.skin(MAT.gasta).box(2.3, 0.36, 0.05, SOOT, 0, 1.12, tail);
}

function boiler(b, spec, e, c) {
  const { BY, back, fore, box: [z0], fire } = e, at = z => back + (fore - back) * Math.max(0, z - fire) / (z0 - fire), len = z0 - fire;
  b.skin(MAT.tinta).turn([[back, 0], [at(fire + len * 0.45), len * 0.45], [fore, len]], 60, c, 0, BY, fire, { rx: P2 });
  for (const z of [fire + 0.03, fire + len * 0.34, fire + len * 0.67, z0 - 0.04]) { b.cyl(at(z) + 0.006, at(z) + 0.006, 0.05, 60, 0x17171a, 0, BY, z, P2); for (const q of SIDES) b.cyl(at(z) + 0.007, at(z) + 0.007, 0.008, 60, CREAM, 0, BY, z + q * 0.032, P2); }
  const f = new T.Shape(), w = back + 0.03; f.moveTo(-0.86, DECK); f.lineTo(-w, BY - 0.15); f.absarc(0, BY, w, Math.PI + 0.12, -0.12, true); f.lineTo(0.86, DECK); f.closePath(); // fornalha larga
  b.add(plate(f, fire + 1.17, 0.02, 30), c, 0, 0, (fire - 1.17) / 2);
  for (const s of SIDES) { b.skin(MAT.latao); for (const z of [-0.7, -0.1, 0.5]) b.cyl(0.032, 0.036, 0.03, 12, BRASS, s * 0.62, BY + 0.72, z, 0, 0, -s * 0.7); }
  // Domo baixo, válvulas de segurança, apito, corrimão, alimentação
  const top = at(e.dome) + BY; b.skin(MAT.tinta).turn([[0.46, -0.14], [0.42, -0.05], [0.36, 0.02], [0.335, 0.1], [0.31, 0.2], [0.22, 0.29], [0.1, 0.325], [0.001, 0.33]], 40, c, 0, top, e.dome);
  b.skin(MAT.latao); for (const x of [-0.12, 0.12]) b.turn([[0.075, -0.05], [0.075, 0.02], [0.05, 0.04], [0.05, 0.2], [0.062, 0.21], [0.062, 0.24], [0.001, 0.25]], 18, BRASS, x, BY + w, e.safety); b.turn([[0.012, 0], [0.04, 0.01], [0.04, 0.04], [0.014, 0.045], [0.036, 0.06], [0.036, 0.19], [0.001, 0.21]], 14, BRASS, 0.36, BY + w - 0.05, -0.75);
  handrails(b, e, at);
  for (const s of SIDES) b.skin(MAT.latao).turn([[0.055, 0], [0.055, 0.03], [0.032, 0.045], [0.048, 0.08], [0.048, 0.12], [0.001, 0.14]], 14, BRASS, s * at(4.9) * 0.96, BY + 0.2, 4.9, { rz: -s * 1.35 }).pipe([[s * (at(4.9) + 0.1), BY + 0.2, 4.9], [s * (at(4.9) + 0.13), BY - 0.1, 4.9], [s * 0.9, DECK + 0.1, 4.6], [s * 0.9, DECK, 4.6]], 0.026, COPPER, 8);
  b.skin(MAT.tinta).pipe([[-at(3) - 0.05, BY - 0.12, -1.15], [-at(3) - 0.05, BY - 0.12, z0 + 0.3]], 0.04, c, 10); // ejetor
}
function handrails(b, e, at) {
  const { BY, fore, box: [z0, z1] } = e; b.skin(MAT.aco);
  for (const s of SIDES) { const line = z => [s * (at(z) * 0.985 + 0.075), BY + 0.3, z]; b.pipe([line(-0.9), line(e.fire), line(z0), [s * (fore + 0.09), BY + 0.3, z1 - 0.05], [s * 0.62, BY + 0.58, z1 + 0.08]], 0.015, STEEL, 8); for (let z = -0.7; z < z1; z += 1.35) { const p = line(z); b.ball(0.026, STEEL, ...p, 1).rod([p[0] - s * 0.09, p[1] - 0.02, z], p, 0.018, 0.011, STEEL, 7, 1); } }
  b.pipe([[-0.62, BY + 0.58, z1 + 0.08], [-0.33, BY + 0.72, z1 + 0.09], [0.33, BY + 0.72, z1 + 0.09], [0.62, BY + 0.58, z1 + 0.08]], 0.015, STEEL, 8);
}

function smokebox(b, spec, e, c) {
  const { BY, fore, box: [z0, z1], chimney: [cz, ch] } = e, r = fore + 0.03, mid = (z0 + z1) / 2, F = z1 + 0.02;
  b.skin(MAT.gasta).cyl(r, r, z1 - z0, 56, SOOT, 0, BY, mid, P2); for (const z of [z0 + 0.03, z1 - 0.03]) b.cyl(r + 0.014, r + 0.014, 0.05, 56, SOOT, 0, BY, z, P2);
  for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; if (Math.cos(a) > -0.6) for (const z of [z0 + 0.12, z1 - 0.12]) b.skin(MAT.ferro).ball(0.011, SOOT, Math.sin(a) * r, BY + Math.cos(a) * r, z, 0); }
  const half = Math.min(0.7, r * 0.82), saddle = polygon([[-0.58, DECK - 0.25], [-half, BY - r * 0.55], [half, BY - r * 0.55], [0.58, DECK - 0.25]]); b.skin(MAT.gasta).add(plate(saddle, (z1 - z0) * 0.62, 0.006), SOOT, 0, 0, mid);
  if (e.link) for (const s of SIDES) b.pipe([[s * r * 0.72, BY - r * 0.55, e.cyl[0] - 0.1], [s * 0.98, DECK + 0.2, e.cyl[0] - 0.05], [s * 1.04, DECK - 0.05, e.cyl[0]]], 0.1, SOOT, 14); // tubos de vapor
  b.turn([[r + 0.015, 0], [r + 0.012, 0.016], [r - 0.07, 0.03], [0.001, 0.03]], 56, SOOT, 0, BY, z1, { rx: P2 }).turn([[r * 0.82, 0], [r * 0.82, 0.016], [r * 0.76, 0.045], [r * 0.5, 0.11], [r * 0.25, 0.145], [0.001, 0.155]], 52, 0x2f2e2f, 0, BY, F + 0.005, { rx: P2 });
  b.skin(MAT.ferro); for (const y of [0.28, -0.28]) { const q = y * r / 0.8; b.box(r * 1.15, 0.055, 0.024, IRON, 0.12, BY + q, F + 0.1, 0, 0.08).cyl(0.028, 0.028, 0.12, 10, IRON, r * 0.86, BY + q, F + 0.03); }
  b.skin(MAT.aco).turn([[0.06, 0], [0.05, 0.03], [0.026, 0.05], [0.026, 0.1], [0.001, 0.105]], 16, STEEL, 0, BY, F + 0.15, { rx: P2 }).rod([0, BY, F + 0.21], [-0.2, BY - 0.15, F + 0.22], 0.017, 0.011, BRIGHT).rod([0, BY, F + 0.24], [0.04, BY - 0.25, F + 0.25], 0.017, 0.011, BRIGHT);
  b.skin(MAT.gasta).box(0.52, 0.14, 0.014, 0x1a1a1c, 0, BY + r * 0.52, F + 0.085, -0.2).skin(MAT.figura); number(b, { o: [0, BY + r * 0.52, F + 0.096], u: [1, 0, 0], n: [0, 0, 1] }, spec.number, 0.09, 0xe8e4d6);
  // Chaminé: baixa e larga nas grandes, alta na manobreira
  const y0 = BY + r, h = ch - 0.03, w = e.tail ? 0.75 : 1; b.skin(MAT.gasta).turn([[0.42 * w, -0.1], [0.37 * w, -0.03], [0.3 * w, 0.06], [0.255 * w, 0.16], [0.245 * w, h * 0.55], [0.26 * w, h - 0.12], [0.31 * w, h - 0.09], [0.315 * w, h - 0.04], [0.28 * w, h], [0.225 * w, h], [0.2 * w, h - 0.16]], 44, SOOT, 0, y0, cz).skin(MAT.carvao).cyl(0.21 * w, 0.21 * w, 0.02, 26, 0x0c0b0b, 0, y0 + h - 0.1, cz);
  const lampY = e.lead.length ? 1.42 : 1.63; for (const x of [-0.82, 0.82]) oilLamp(b, x, lampY, e.front - 0.17); oilLamp(b, 0, BY + r + 0.14, z1 - 0.12);
}

function splashers(b, e, c) {
  const r = e.R + 0.085, q = Math.asin((DECK - e.R) / r), sh = new T.Shape(); sh.absarc(0, 0, r, q, Math.PI - q, false); sh.closePath(); const g = sideways(plate(sh, 0.26, 0.01, 26));
  for (const s of SIDES) for (const z of e.drivers) { b.skin(MAT.tinta).add(g, c, s * 0.81, e.R, z).skin(MAT.latao).pipe(Array.from({ length: 13 }, (_, i) => { const a = q + 0.03 + (Math.PI - 2 * q - 0.06) * i / 12; return [s * 0.944, e.R + Math.sin(a) * (r + 0.002), z + Math.cos(a) * (r + 0.002)]; }), 0.009, BRASS, 5); }
  for (const s of SIDES) b.skin(MAT.latao).box(0.012, 0.13, 1.3, BRASS, s * 0.95, DECK + 0.3, e.drivers[1]).skin(MAT.figura).box(0.004, 0.085, 1.22, 0x7a1f1a, s * 0.957, DECK + 0.3, e.drivers[1]); // placa do nome
}

function saddleTank(b, spec, e, c) {
  const { BY, fore, box: [z0] } = e; b.skin(MAT.tinta).cyl(fore, fore, z0 + 1.17, 44, c, 0, BY, (z0 - 1.17) / 2, P2);
  const o = new T.Shape(), a = 0.86; o.moveTo(-a + 0.02, 1.98); o.lineTo(-a, 2.35); o.bezierCurveTo(-a, 2.95, -0.5, 3.08, 0, 3.08); o.bezierCurveTo(0.5, 3.08, a, 2.95, a, 2.35); o.lineTo(a - 0.02, 1.98); o.closePath();
  const len = z0 + 1.12, mid = (z0 - 1.12) / 2; b.add(plate(o, len, 0.025, 18), c, 0, 0, mid);
  for (const s of SIDES) { const f = face(s * (a + 0.002), 2.24, mid, s); b.skin(MAT.tinta); frame(b, f, len - 0.3, 0.36, CREAM, { r: 0.08, line: 0.01 }); b.skin(MAT.figura); number(b, f, spec.number, 0.26, CREAM); b.skin(MAT.ferro).rivets(c, [s * a, 2.02, -1.05], [s * a, 2.02, z0 - 0.08], 30, 0.009).box(0.3, 0.42, 0.5, SOOT, s * 0.8, DECK + 0.2, 0.9); }
  b.skin(MAT.gasta).turn([[0.2, -0.02], [0.2, 0.08], [0.215, 0.09], [0.215, 0.11], [0.1, 0.14], [0.001, 0.145]], 26, c, 0, 3.07, 1.7).skin(MAT.latao).turn([[0.21, -0.02], [0.17, 0.04], [0.14, 0.12], [0.15, 0.17], [0.13, 0.2], [0.001, 0.2]], 26, BRASS, 0, 3.07, 0.2); for (const x of [-0.06, 0.06]) b.cyl(0.03, 0.03, 0.12, 12, BRASS, x, 3.32, 0.2);
  b.turn([[0.012, 0], [0.034, 0.01], [0.034, 0.03], [0.014, 0.035], [0.032, 0.05], [0.032, 0.15], [0.001, 0.17]], 14, BRASS, 0.3, 3.05, -0.8);
  // Carvoeira pequena atrás da cabine
  const z1 = -2.78, z2 = e.tail + 0.02; b.skin(MAT.tinta).box(2.4, 1.24, z1 - z2, c, 0, DECK + 0.62, (z1 + z2) / 2).box(2.4, 0.3, 0.5, c, 0, 1.4, -2.95); b.skin(MAT.ferro).rod([-1.2, 2.72, z2], [1.2, 2.72, z2], 0.02, 0.02, c, 7, 1); lumps(b, 7, 70, [0, 2.66, (z1 + z2) / 2], [1.05, 0.22, 0.2], 0.08);
  b.skin(MAT.figura); number(b, face(0, 2.05, z2 - 0.004, 'back'), spec.number, 0.26, CREAM);
}

/** Carenagem: seções lisas ao longo de z, que na frente descem em cunha. */
function casing(b, spec, e, c) {
  const F = e.front + 0.12, ease = (v, a, d) => { const t = Math.min(1, Math.max(0, (v - a) / (d - a))); return t * t * (3 - 2 * t); };
  const top = z => 3.47 - 0.03 * ease(z, -1.1, 6) - 2.1 * Math.pow(Math.max(0, (z - 7.75) / (F - 7.75)), 1.55), half = z => 0.93 + 0.27 * ease(z, 6.9, 9.6), base = z => DECK - 0.25 * ease(z, 8.4, 9.2);
  const N = 40, M = 30, pos = [], index = [], zs = Array.from({ length: N + 1 }, (_, i) => i < 14 ? -1.17 + i * 0.6 : 7.23 + (F - 7.23) * (i - 14) / (N - 14));
  for (const z of zs) for (let j = 0; j <= M; j++) { const a = Math.PI * j / M, x = Math.cos(a), y = Math.sin(a), p = 0.78; pos.push(Math.sign(x) * Math.abs(x) ** p * half(z), base(z) + y ** p * (top(z) - base(z)), z); }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, d = a + M + 1; index.push(a, a + 1, d, a + 1, d + 1, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(index); g.computeVertexNormals();
  b.skin(MAT.tinta).add(g, c, 0, 0, 0).box(2.36, 0.4, 0.05, c, 0, 1.02, F - 0.02);
  // Saia lateral em asa: desce na frente e atrás, abre em arco sobre as rodas
  const o = new T.Shape(); o.moveTo(-2.8, DECK + 0.01); o.lineTo(8.9, DECK + 0.01); o.bezierCurveTo(9.4, DECK, 9.8, 1.35, F - 0.02, 1.22); o.lineTo(F - 0.02, 0.62); o.bezierCurveTo(9.7, 0.38, 9.0, 0.36, 8.5, 0.52); o.bezierCurveTo(7.2, 1.0, 5.8, 1.16, 3.6, 1.18); o.bezierCurveTo(1.2, 1.18, -0.6, 1.1, -2.8, 0.86); o.closePath();
  const wing = sideways(plate(o, 0.03, 0.008, 22)), wire = [[-2.7, 0.9], [-0.6, 1.105], [1.6, 1.185], [3.6, 1.205], [5.8, 1.165], [7.2, 1.0], [8.4, 0.6]];
  for (const s of SIDES) { b.skin(MAT.tinta).add(wing, c, s * 1.225, 0, 0).skin(MAT.aco).pipe(wire.map(([z, y]) => [s * 1.245, y, z]), 0.012, BRIGHT, 6).rod([s * 0.955, 2.5, -1.1], [s * 0.96, 2.5, 7.0], 0.011, 0.011, BRIGHT, 6, 1); b.skin(MAT.latao).box(0.012, 0.12, 1.25, 0xc3c6c8, s * 0.945, 2.62, 4.6).skin(MAT.figura).box(0.004, 0.08, 1.18, 0x1b1c22, s * 0.953, 2.62, 4.6); }
  // Linha da caixa de fumaça, chaminé embutida entre duas lâminas, apito de três tons
  for (const z of [6.4]) b.skin(MAT.aco).pipe(Array.from({ length: 21 }, (_, i) => { const a = Math.PI * i / 20, x = Math.cos(a), y = Math.sin(a); return [Math.sign(x) * Math.abs(x) ** 0.78 * (half(z) + 0.004), base(z) + y ** 0.78 * (top(z) - base(z) + 0.004), z]; }), 0.009, BRIGHT, 5);
  b.skin(MAT.gasta).add(new T.CylinderGeometry(0.2, 0.27, 0.24, 36).scale(1, 1, 2.1), SOOT, 0, 3.53, e.chimney[0]).skin(MAT.carvao).add(new T.CylinderGeometry(0.15, 0.15, 0.02, 30).scale(1, 1, 2.2), 0x0c0b0b, 0, 3.65, e.chimney[0]); for (const s of SIDES) b.skin(MAT.tinta).box(0.02, 0.2, 1.7, c, s * 0.36, 3.46, e.chimney[0] + 0.1);
  b.skin(MAT.latao); for (const [x, h] of [[-0.05, 0.16], [0, 0.2], [0.05, 0.13]]) b.cyl(0.02, 0.02, h, 10, BRASS, x, 3.52 + h / 2, 0.9);
  b.skin(MAT.figura); number(b, { o: [0, 2.35, F - 1.0 + 0.3], u: [1, 0, 0], n: [0, 0.58, 0.81] }, spec.number, 0.2, 0xe8e4d6);
  for (const x of [-0.82, 0.82]) oilLamp(b, x, 1.36, F - 0.1, 0xe4e1d6);
}

// ---------- Mecânica
const shared = new Map(), once = (key, make) => { if (!shared.has(key)) shared.set(key, make()); return shared.get(key); };
function rodBetween(z0, z1, w0, w1, big) { // biela com canal fresado e olhais nas pontas
  const b = new Kit(), len = z1 - z0; b.skin(MAT.aco).add(sideways(plate(polygon([[z0, -w0 / 2], [z1, -w1 / 2], [z1, w1 / 2], [z0, w0 / 2]]), 0.045, 0.006)), BRIGHT, 0, 0, 0);
  for (const s of SIDES) b.skin(MAT.ferro).box(0.004, Math.min(w0, w1) * 0.42, len - 0.5, 0x66686a, s * 0.023, 0, (z0 + z1) / 2);
  for (const [z, r] of [[z0, big], [z1, big * 0.8]]) b.skin(MAT.aco).cyl(r, r, 0.07, 24, BRIGHT, 0, 0, z, 0, 0, P2).skin(MAT.latao).cyl(r * 0.58, r * 0.58, 0.078, 18, BRASS, 0, 0, z, 0, 0, P2); return b;
}
function couplingRod(e) { // uma barra por par de eixos, num desenho só
  const b = new Kit(), D = e.drivers;
  for (let i = 1; i < D.length; i++) { const L = D[i] - D[i - 1], m = (D[i] + D[i - 1]) / 2; b.skin(MAT.aco).box(0.042, 0.1, L - 0.14, BRIGHT, 0, 0, m); for (const s of SIDES) b.skin(MAT.ferro).box(0.004, 0.045, L - 0.4, 0x66686a, s * 0.0215, 0, m); }
  for (const z of D) b.skin(MAT.aco).cyl(0.1, 0.1, 0.06, 24, BRIGHT, 0, 0, z, 0, 0, P2).skin(MAT.latao).cyl(0.06, 0.06, 0.066, 18, BRASS, 0, 0, z, 0, 0, P2); return finish(b);
}
function crosshead(e) { // cruzeta, haste do pistão e a alavanca que vai à válvula
  const b = new Kit(), [z, , r, len] = e.cyl, from = e.drivers[e.main] + e.rod, reach = z - len / 2 - from + 0.25;
  b.skin(MAT.aco).box(0.09, 0.25, 0.26, 0x9da0a1, 0, 0, 0).rod([0, 0, 0.1], [0, 0, reach], 0.034, 0.034, BRIGHT, 12, 1).cyl(0.05, 0.05, 0.13, 16, STEEL, 0, 0, 0, 0, 0, P2);
  if (e.link) b.rod([0.06, -0.2, 0.16], [0.06, r + 0.12, 0.3], 0.02, 0.022, BRIGHT, 8, 1).rod([0.05, 0, 0], [0.06, -0.2, 0.16], 0.022, 0.02, BRIGHT, 8, 1); return finish(b);
}

export function createEngine(spec, add = part) {
  const e = ENGINES[spec.model], id = spec.model, object = new T.Group(); object.scale.setScalar(K);
  const body = part(engineBody(spec), object, model), put = (g, x, y, z) => { const m = add(g, object, model); m.position.set(x, y, z); return m; };
  const tyres = e.sleek ? 0x7a2420 : id === 'consolidacao' ? 0x2c2b2c : spec.color, wheel = once(id + tyres, () => wheelset(e.R, Math.round(e.R * 20), tyres, { crank: e.crank }));
  const drivers = e.drivers.map(z => put(wheel, 0, e.R, z)), small = [...e.lead.map(z => [z, e.leadR]), ...e.trail.map(z => [z, e.trailR])].map(([z, r]) => ({ r, at: put(once('p' + r + tyres, () => wheelset(r, 10, tyres)), 0, r, z) }));
  const main = e.drivers[e.main], y = e.cyl[1], side = SIDES.map(s => ({ s,
    rods: put(once(id + 'a', () => couplingRod(e)), s * 0.955, 0, 0), con: put(once(id + 'b', () => finish(rodBetween(0, e.rod, 0.15, 0.1, 0.12))), s * 1.02, 0, 0), cross: put(once(id + 'c', () => crosshead(e)), s * PIN, y, 0),
    turn: e.link ? put(once(id + 'd', () => { const b = new Kit(); b.skin(MAT.aco).rod([0, e.crank, 0], [0, 0, 0.17], 0.05, 0.036, BRIGHT, 10, 1).cyl(0.034, 0.034, 0.1, 12, STEEL, 0, 0, 0.17, 0, 0, P2); return finish(b); }), s * 1.1, e.R, main) : null,
    ecc: e.link ? put(once(id + 'e', () => finish(rodBetween(0, e.link - main, 0.06, 0.05, 0.05))), s * 1.15, 0, 0) : null }));
  const z1 = e.sleek ? e.front + 0.12 : e.front, lampY = e.sleek ? 1.35 : e.lead.length ? 1.41 : 1.62, edge = e.sleek ? 0.03 : -0.055, high = e.BY + e.fore + 0.16;
  addLights(object, [...(e.sleek ? [] : [[0, high, e.box[1] - 0.005, e.lamp]]), [-0.82, lampY, z1 + edge, e.lamp], [0.82, lampY, z1 + edge, e.lamp]], add);
  const guides = [...e.drivers, ...e.lead, ...e.trail].map(z => z * K);
  return { object, body, guides, chimney: [0, chimneyTop(e), e.chimney[0]], lamp: [0, e.sleek ? 1.6 : high, e.front - 0.6],
    /** xs = quanto cada eixo está fora do meio do corpo, em metros: na curva, a roda fica no trilho e o corpo não. */
    bend(xs) { drivers.forEach((d, i) => { d.position.x = xs[i]; }); small.forEach((q, i) => { q.at.position.x = xs[drivers.length + i]; }); const m = xs[e.main]; for (const q of side) { q.rods.position.x = q.s * 0.955 + m; q.con.position.x = q.s * 1.02 + m * 0.6; if (q.turn) q.turn.position.x = q.s * 1.1 + m * 0.8; } },
    update(odo) {
      const ang = odo / (e.R * K); for (const d of drivers) d.rotation.x = ang; for (const q of small) q.at.rotation.x = odo / (q.r * K);
      for (let i = 0; i < 2; i++) {
        const q = side[i], a = ang + i * P2, py = e.R + Math.cos(a) * e.crank, pz = Math.sin(a) * e.crank, dy = y - py, reach = Math.sqrt(e.rod * e.rod - dy * dy);
        q.rods.position.y = py; q.rods.position.z = pz; q.con.position.y = py; q.con.position.z = main + pz; q.con.rotation.x = -Math.asin(dy / e.rod); q.cross.position.z = main + pz + reach;
        if (q.turn) { q.turn.rotation.x = a; const ey = e.R - Math.sin(a) * 0.17, L = e.link - main; q.ecc.position.y = ey; q.ecc.position.z = main + Math.cos(a) * 0.17; q.ecc.rotation.x = -Math.asin((y + e.cyl[2] - 0.26 - ey) / L); }
      }
    } };
}
