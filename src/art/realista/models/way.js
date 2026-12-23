// Via permanente em medida real: trilho fino sobre coxins, dormentes de 2,60 m a cada 76 cm, lastro cinza e plano.
// As pontes seguem as de verdade: viaduto de pedra com arcos e guarda-corpo baixo, viga de chapa rebitada sobre pilares.
// Aqui as medidas já estão em unidades do mapa (metros x 0,8).
import * as T from '../../../../vendor/three.min.js';
import { frameAt } from '../../../core/track.js';
import { Kit, MAT, P2, plate, polygon } from '../../miniature_realism/models/kit.js';
import { K, GAUGE } from '../scale.js';

const TOP = 0.42, G = (GAUGE + 0.035) * K, S = [-1, 1], SLEEPER = [0x4a4038, 0x423932, 0x524840, 0x3b342e], IRON = 0x35322f, STONE = 0x8d8472;

function lay(e, { bag, steel, frames, intervals, wet }) {
  for (const [a, b] of intervals(e, i => !wet(i)))
    bag.at().skin(MAT.brita).ribbon(frames(e, a, b), [[-2.05, -0.42], [-1.42, 0.2], [-1.2, 0.235], [1.2, 0.235], [1.42, 0.2], [2.05, -0.42]], e.siding ? 0x6b665d : 0x77736b);
  const all = frames(e, 0, e.len);
  for (const s of [-G, G]) { // boleto, alma e patim
    steel.ribbon(all, [[s - 0.029, 0.375], [s - 0.027, TOP - 0.004], [s - 0.018, TOP], [s + 0.018, TOP], [s + 0.027, TOP - 0.004], [s + 0.029, 0.375]], 0xa9adb0);
    steel.ribbon(all, [[s - 0.05, 0.3], [s - 0.01, 0.315], [s - 0.01, 0.376]], 0x5a4a3e); steel.ribbon(all, [[s + 0.01, 0.376], [s + 0.01, 0.315], [s + 0.05, 0.3]], 0x5a4a3e);
  }
  const ties = Math.round(e.len / 0.61);
  for (let i = 0; i < ties; i++) {
    const f = frameAt(e, (i + 0.5) * e.len / ties), k = i * 7 % 11;
    bag.at(f.x, f.y, f.z, f.ry + (k - 5) * 0.003).skin(MAT.madeira).box(2.08, 0.1, 0.2, SLEEPER[k % 4], (k % 3 - 1) * 0.015, 0.243, 0).skin(MAT.ferro);
    for (const s of S) bag.box(0.24, 0.045, 0.13, IRON, s * G, 0.31, 0).box(0.05, 0.07, 0.11, IRON, s * (G + 0.055), 0.34, 0);
  }
}

function viaduct(e, a, b, bag, frames) {
  const n = Math.max(2, Math.round((b - a) / 5.2)), span = (b - a) / n;
  bag.at().skin(MAT.brita).ribbon(frames(e, a, b), [[-1.6, 0.22], [1.6, 0.22]], 0x77736b);
  for (let i = 0; i < n; i++) {
    const f = frameAt(e, a + span * (i + 0.5)), drop = f.y + 2.2, r = span / 2 - 0.5, s = new T.Shape(), h = span / 2 + 0.02;
    s.moveTo(-h, 0.2); s.lineTo(-h, -drop); s.lineTo(-r - 0.12, -drop); s.lineTo(-r, -r - 0.6); s.absarc(0, -r - 0.6, r, Math.PI, 0, true); s.lineTo(r + 0.12, -drop); s.lineTo(h, -drop); s.lineTo(h, 0.2);
    bag.at(f.x, f.y, f.z, f.ry).skin(MAT.pedra).add(new T.ExtrudeGeometry(s, { depth: 3.5, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, -1.75).rotateY(P2), STONE);
    for (const x of S) {
      const ring = new T.Shape(); ring.absarc(0, 0, r + 0.26, Math.PI, 0, true); ring.lineTo(r, 0); ring.absarc(0, 0, r, 0, Math.PI, false); // aduelas
      bag.add(plate(ring, 0.1, 0.01, 14).rotateY(P2), 0x9c927e, x * 1.77, -r - 0.6, 0);
      bag.box(0.24, 0.62, span, STONE, x * 1.74, 0.46, 0).skin(MAT.gesso).box(0.36, 0.09, span, 0xa39a86, x * 1.74, 0.8, 0).box(0.34, 0.1, span, 0xa39a86, x * 1.8, 0.1, 0).skin(MAT.pedra);
      bag.box(0.42, 1.0, 0.7, STONE, x * 1.78, 0.42, -span / 2).skin(MAT.gesso).box(0.52, 0.1, 0.8, 0xa39a86, x * 1.78, 0.95, -span / 2).box(0.26, 0.14, 1.1, 0xa39a86, x * 1.8, -r - 0.62, -span / 2).skin(MAT.pedra);
    }
    bag.box(4.2, 1.2, 1.5, 0x7a7161, 0, -f.y - 0.1, -span / 2);
  }
}

function girder(e, a, b, bag, frames) {
  const c = 0x5d5a55, fs = frames(e, a, b);
  bag.at().skin(MAT.madeira).ribbon(fs, [[-1.6, 0.18], [1.6, 0.18]], 0x51473d, true).skin(MAT.gasta);
  for (const o of [-1.72, 1.72]) {
    bag.ribbon(fs, [[o, -0.72], [o, 0.86]], c, true).ribbon(fs, [[o - 0.17, 0.86], [o + 0.17, 0.86]], c, true).ribbon(fs, [[o - 0.17, 0.82], [o - 0.17, 0.86]], c, true).ribbon(fs, [[o - 0.17, -0.72], [o + 0.17, -0.72]], c, true);
  }
  let k = 0;
  for (let s = a; s <= b; s += 0.95, k++) { // reforços em cantoneira, com rebites
    const f = frameAt(e, s); bag.at(f.x, f.y, f.z, f.ry).skin(MAT.gasta);
    for (const q of S) { bag.box(0.13, 1.54, 0.04, c, q * 1.79, 0.07, 0).skin(MAT.ferro); for (let i = 0; i < 6; i++) bag.ball(0.02, c, q * 1.745, -0.6 + i * 0.27, 0.05, 0); bag.skin(MAT.gasta); }
    if (k % 2) bag.box(3.4, 0.3, 0.12, 0x4d4a46, 0, -0.35, 0);
  }
  for (const t of [0.02, 0.33, 0.67, 0.98]) {
    const f = frameAt(e, a + (b - a) * t), h = f.y + 1.2;
    bag.at(f.x, 0, f.z, f.ry).skin(MAT.pedra).box(4.0, h, 1.1, STONE, 0, (f.y - 0.95 - 2.1) / 2, 0).cyl(0.55, 0.62, h, 14, STONE, 2, (f.y - 0.95 - 2.1) / 2, 0).cyl(0.55, 0.62, h, 14, STONE, -2, (f.y - 0.95 - 2.1) / 2, 0).skin(MAT.gesso).box(4.6, 0.22, 1.45, 0xa39a86, 0, f.y - 0.86, 0);
  }
}

function portal(b) { // +z aponta para fora do túnel
  const s = polygon([[-7.4, -1.2], [-7.4, 2.6], [-6.4, 3.4], [-5.2, 4.7], [-3.5, 5.7], [3.5, 5.7], [5.2, 4.7], [6.4, 3.4], [7.4, 2.6], [7.4, -1.2]]), hole = new T.Path();
  hole.moveTo(-1.95, -1.1); hole.quadraticCurveTo(-2.12, 0.8, -1.95, 2.3); hole.absarc(0, 2.3, 1.95, Math.PI, 0, true); hole.quadraticCurveTo(2.12, 0.8, 1.95, -1.1); hole.lineTo(-1.95, -1.1); s.holes.push(hole);
  b.skin(MAT.pedra).add(new T.ExtrudeGeometry(s, { depth: 1.1, bevelEnabled: false, curveSegments: 16 }).translate(0, 0, -0.55), 0x7d7463);
  for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14; b.skin(MAT.gesso).box(0.56, 0.4, 1.32, i % 2 ? 0x92897a : 0x857c6c, Math.cos(a) * 2.22, 2.3 + Math.sin(a) * 2.22, 0, 0, 0, a); }
  b.box(0.42, 0.72, 1.44, 0x9c927e, 0, 4.58, 0).box(7.4, 0.2, 1.5, 0x9c927e, 0, 5.72, 0).box(7.1, 0.12, 1.36, 0x8a8171, 0, 5.3, 0);
  for (const q of S) b.skin(MAT.pedra).box(0.95, 6.6, 1.5, 0x877e6d, q * 3.3, 2.2, 0.05).skin(MAT.gesso).box(1.12, 0.2, 1.7, 0x9c927e, q * 3.3, 5.6, 0.05).box(2.7, 0.16, 1.3, 0x9c927e, q * 6.1, 3.9, 0, 0, 0, -q * 0.83);
  b.skin();
}

/** Semáforo de braço inferior: poste de madeira quadrado e afilado, pináculo, escada e lanterna. side = lado da lanterna. */
function post(b) {
  const W = 0xc9c5b8;
  b.skin(MAT.gasta).box(0.26, 1.2, 0.26, 0x2a2a2a, 0, 0.6, 0).add(plate(polygon([[-0.105, 0], [0.105, 0], [0.075, 4.3], [-0.075, 4.3]]), 0.17, 0.012), W, 0, 0.9, 0);
  b.turn([[0.12, 0], [0.13, 0.04], [0.06, 0.07], [0.05, 0.12], [0.085, 0.18], [0.075, 0.25], [0.02, 0.36], [0.012, 0.56], [0.001, 0.58]], 14, 0x7c241c, 0, 5.18, 0);
  b.skin(MAT.ferro).box(0.13, 0.2, 0.14, 0x232323, -0.22, 3.72, 0).cyl(0.05, 0.07, 0.07, 10, 0x232323, -0.22, 3.86, 0).box(0.2, 0.03, 0.06, 0x232323, -0.12, 3.6, 0);
  for (const x of [-0.13, 0.13]) b.rod([x, 0.1, -0.62], [x, 4.3, -0.16], 0.013, 0.013, 0x3a3a3a, 5, 1);
  for (let i = 0; i < 17; i++) { const t = (i + 0.5) / 17; b.box(0.26, 0.018, 0.018, 0x3a3a3a, 0, 0.1 + t * 4.2, -0.62 + t * 0.46); }
  b.rod([0.07, 0.9, 0.11], [0.07, 4.0, 0.11], 0.009, 0.009, 0x55524d, 5, 1).box(0.05, 0.05, 0.36, 0x2a2a2a, 0.07, 1.0, 0.16).skin();
}
const arm = d => new Kit().skin(MAT.tinta).box(1.12, 0.21, 0.022, 0xa82c20, 0.62 * d, 0, 0).box(0.13, 0.214, 0.028, 0xe2ddcf, 0.94 * d, 0, 0).skin(MAT.ferro).cyl(0.07, 0.07, 0.07, 14, 0x222222, 0, 0, 0, P2).box(0.3, 0.13, 0.025, 0x222222, -0.12 * d, -0.06, 0, 0, 0, 0.4 * d)
  .geometry();
const blades = () => { const b = new Kit().skin(MAT.aco); for (const s of S) b.add(plate(polygon([[0, 0], [0.012, 0], [0.05, 3.6], [0, 3.6]]), 0.085, 0).rotateX(P2), 0xb5b8ba, s * (G - 0.055), TOP - 0.05, 0, 0, 0, 0); return b; };
const leverBase = b => b.skin(MAT.ferro).box(0.34, 0.16, 0.8, 0x2b2b2b, 0, 0.24, 0).skin(MAT.madeira).box(1.5, 0.1, 0.2, 0x4a4038, -0.75, 0.2, 0.2).box(1.5, 0.1, 0.2, 0x4a4038, -0.75, 0.2, -0.2).skin(MAT.aco).rod([-0.1, 0.3, 0.02], [-2.2, 0.3, 0.02], 0.018, 0.018, 0x6b6a68, 6, 1);
const lever = () => new Kit().skin(MAT.ferro).rod([0, 0.05, 0], [0, 0.95, 0], 0.028, 0.018, 0x2b2b2b, 8, 1).skin(MAT.aco).rod([0, 0.95, 0], [0, 1.15, 0], 0.022, 0.024, 0xb5b8ba, 8, 1).skin(MAT.ferro).egg(0.13, 0.1, 0.06, 0xcfcabb, 0.02, 0.22, 0, 0, 0, 0, 1).geometry();

export const way = { lay, viaduct, girder, portal, post, arm, blades, lever, leverBase };
