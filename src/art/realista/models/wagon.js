// Vagão aberto de sete tábuas, padrão RCH de 1923, em medida real (metros): 5,33 m de caixa, 2,74 m entre eixos.
import * as T from '../../../../vendor/three.min.js';
import { rng } from '../../../engine/geo.js';
import { part } from '../../../components/train-parts.js';
import { face } from '../../../components/ornaments.js';
import { model } from '../../miniature_realism/materials/surfaces.js';
import { wheelset, bufferBeam, axlebox, finish, Kit, MAT, P2, SIDES, BLACK, SOOT, IRON } from './rolling.js';
import { lettering, lumps } from './locomotive.js';
import { K } from '../scale.js';

const L = 5.33, W = 2.36, FLOOR = 1.26, PLANK = 0.178, R = 0.475, AX = 1.372, GREY = [0x77756e, 0x706e68, 0x7f7c74, 0x6a6862, 0x86827a], BARE = [0x8d7558, 0x7d674d, 0x978062];
function wagonBody() {
  const b = new Kit(), r = rng(41), H = PLANK * 7, x = W / 2, tone = () => GREY[r() * 5 | 0];
  for (const s of SIDES) { // longarinas de madeira, freio de mão comprido, caixas de graxa
    b.skin(MAT.madeira).box(0.13, 0.3, L, 0x55524c, s * 0.93, 1.06, 0);
    for (const z of [-AX, AX]) axlebox(b, s * 0.98, R, z, s, { len: 0.96, frame: 0.92 });
    b.skin(MAT.ferro).rod([s * 1.1, 0.62, -0.1], [s * 1.12, 0.78, 2.1], 0.022, 0.018, SOOT, 7, 1).box(0.02, 0.05, 0.22, 0xd8d3c4, s * 1.125, 0.79, 2.18).box(0.03, 0.5, 0.08, SOOT, s * 1.1, 0.72, 2.0);
    for (const q of SIDES) b.box(0.09, 0.34, 0.06, IRON, s * 0.74, R, q * (AX - 0.55), q * 0.12).rod([s * 0.74, R, q * (AX - 0.55)], [s * 0.74, 0.62, 0], 0.02, 0.02, SOOT, 6, 1);
  }
  for (const z of [-1.7, -0.55, 0.55, 1.7]) b.skin(MAT.madeira).box(1.8, 0.24, 0.12, 0x4d4a45, 0, 1.05, z);
  b.skin(MAT.madeira); for (let i = 0; i < 24; i++) b.box(W, 0.06, L / 24 - 0.006, BARE[r() * 3 | 0], 0, FLOOR - 0.03, -L / 2 + (i + 0.5) * L / 24);
  const D = 0.75; // meia porta
  for (let i = 0; i < 7; i++) {
    const y = FLOOR + PLANK * (i + 0.5), h = PLANK - 0.007;
    for (const s of SIDES) {
      const whole = i > 5; // a tábua de cima passa inteira sobre a porta
      for (const [z, len] of whole ? [[0, L]] : [[-(L / 2 + D) / 2, L / 2 - D - 0.015], [(L / 2 + D) / 2, L / 2 - D - 0.015], [0, D * 2 - 0.015]])
        b.skin(MAT.madeira).box(0.065, h, len, tone(), s * (x - 0.032 + (r() - 0.5) * 0.006), y, z);
      b.box(W - 0.14, h, 0.065, tone(), 0, y, s * (L / 2 - 0.032 + (r() - 0.5) * 0.006));
    }
  }
  for (const s of SIDES) {
    const o = s * (x + 0.008), y = FLOOR + H / 2;
    b.skin(MAT.ferro);
    for (const z of [-L / 2 + 0.09, L / 2 - 0.09]) b.box(0.012, H, 0.17, SOOT, o, y, z).rivets(IRON, [o + s * 0.008, FLOOR + 0.08, z], [o + s * 0.008, FLOOR + H - 0.08, z], 7, 0.013);
    for (const z of [-D - 0.07, D + 0.07]) b.box(0.014, H, 0.075, SOOT, o, y, z).rivets(IRON, [o + s * 0.008, FLOOR + 0.08, z], [o + s * 0.008, FLOOR + H - 0.08, z], 7, 0.013); // chapas ao lado da porta
    for (const q of SIDES) b.box(0.012, 0.055, 1.78, SOOT, o, y, q * 1.68, q * 0.72); // tirante diagonal
    for (const z of [-0.45, 0.45]) b.box(0.014, H - PLANK + 0.1, 0.06, SOOT, o, y - PLANK / 2 - 0.04, z).cyl(0.022, 0.022, 0.12, 9, IRON, o + s * 0.012, FLOOR - 0.06, z, P2); // dobradiças
    b.box(0.09, 0.012, L, SOOT, s * (x - 0.032), FLOOR + H + 0.004, 0);
    b.pipe([[o, FLOOR + H * 0.8, D + 0.07], [o + s * 0.05, FLOOR + H * 0.74, D + 0.07], [o + s * 0.04, FLOOR + H * 0.66, D + 0.07]], 0.009, IRON, 5);
    b.skin(MAT.figura); lettering(b, face(s * (x + 0.006), FLOOR + H * 0.6, 0, s), 'EF', 3.1, 0.62, 0xd6d1c0);
    b.box(0.006, 0.035, 0.5, 0xd6d1c0, s * (x + 0.006), FLOOR + 0.12, -1.9).box(0.006, 0.035, 0.36, 0xd6d1c0, s * (x + 0.006), FLOOR + 0.12, 1.8);
    for (const u of [-0.6, 0.6]) b.skin(MAT.madeira).box(0.13, H + 0.2, 0.075, 0x5c5953, u, y - 0.1, s * (L / 2 + 0.035)); // escoras das cabeceiras
    b.skin(MAT.ferro).box(W, 0.012, 0.09, SOOT, 0, FLOOR + H + 0.004, s * (L / 2 - 0.032));
  }
  for (const d of SIDES) bufferBeam(b, d * (L / 2 + 0.02), d, { hex: 0x5c5953, y: 1.06, w: 2.3, h: 0.3, hose: false, plank: true });
  return finish(b, 72);
}

function heap(cols, size, seed, mat) { const b = new Kit(); b.skin(mat).box(2.2, 0.8, 5.16, cols[0], 0, 0.42, 0); lumps(b, seed, 620, [0, 0.76, 0], [1.05, 0.62, 2.5], size, mat, cols); return b.geometry(); }
function loads() {
  const logs = new Kit(), r = rng(9);
  for (const [n, y] of [[5, 0.22], [4, 0.56], [5, 0.92], [4, 1.26], [3, 1.6]]) for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 0.43, q = 0.185 + r() * 0.035, len = 4.5 + r() * 0.5, z = (r() - 0.5) * 0.16;
    logs.skin(MAT.casca).cyl(q * 0.9, q, len, 12, [0x5d4937, 0x4f3f31, 0x6a5644][r() * 3 | 0], x, y, z, P2 * (r() > 0.5 ? 1 : -1), 0, 0); logs.skin(MAT.madeira); for (const s of SIDES) logs.cyl(q * 0.86, q * 0.86, 0.012, 12, 0xb99a6c, x, y, z + s * len / 2, P2);
  }
  for (const z of [-1.5, 1.5]) logs.skin(MAT.ferro).pipe([[-1.1, 1.0, z], [-0.72, 1.62, z], [-0.5, 1.8, z], [0.5, 1.8, z], [0.72, 1.62, z], [1.1, 1.0, z]], 0.016, IRON, 6);
  const pile = new T.PlaneGeometry(2.2, 5.16, 22, 46).rotateX(-P2), p = pile.attributes.position, k = rng(5), dunes = Array.from({ length: 7 }, (_, i) => [(k() - 0.5) * 0.7, (i - 3) * 0.72 + (k() - 0.5) * 0.3, 0.5 + k() * 0.3]);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.62 + Math.max(0, ...dunes.map(([a, c, q]) => q - Math.hypot(x - a, z - c) * 0.62)) + Math.sin(x * 31 + z * 17) * 0.006); }
  pile.computeVertexNormals();
  const sand = new Kit().skin(MAT.figura).box(2.2, 0.6, 5.16, 0xa38a62, 0, 0.32, 0).add(pile, 0xb39a6e, 0, 0, 0);
  return [null, heap([0x1a1a1d, 0x232326, 0x2d2d31], 0.11, 11, MAT.carvao), logs.geometry(), heap([0x7f7c74, 0x8f8b81, 0x6e6b64, 0x9a958a], 0.13, 23, MAT.gesso), sand.geometry()];
}

let shared;
export function createWagon(_axle, add = part) {
  shared ??= { body: wagonBody(), wheels: wheelset(R, 8, 0x3a3734, { spoke: 0.03 }), loads: loads() };
  const object = new T.Group(); object.scale.setScalar(K);
  add(shared.body, object, model);
  const axles = [AX, -AX].map(z => { const a = add(shared.wheels, object, model); a.position.set(0, R, z); return a; }), load = add(shared.loads[1], object, model);
  load.position.y = FLOOR; load.visible = false;
  let kind = 0, shown = 0;
  return { object, update(odo) { axles[0].rotation.x = axles[1].rotation.x = odo / (R * K); }, setLoad(cargo, amount) {
    if (cargo === kind && amount === shown) return;
    kind = cargo; shown = amount; load.visible = cargo > 0 && amount > 0.02;
    if (load.visible) { load.geometry = shared.loads[cargo]; load.scale.y = amount; load.updateMatrixWorld(true); }
  } };
}
