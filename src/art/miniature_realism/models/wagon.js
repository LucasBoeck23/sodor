// Vagão aberto de madeira e suas cargas. Mesma interface de components/wagon.js; as cargas seguem a ordem de CARGOS (core/map.js).
import * as T from '../../../../vendor/three.min.js';
import { rng } from '../../../engine/geo.js';
import { part } from '../../../components/train-parts.js';
import { face, frame, scroll } from '../../../components/ornaments.js';
import { SMALL } from '../../../components/locomotive.js';
import { model } from '../materials/surfaces.js';
import { wheelset, bufferBeam, axlebox, finish, BLACK, SOOT, STEEL, BRASS, Kit, MAT, P2, TAU } from './running-gear.js';

const OAK = [0x8a5f3b, 0x7b5231, 0x96693f, 0x6f4a2d];

function wagonBody() {
  const b = new Kit(), own = rng(41);
  // Chassi: longarinas, travessas, tirantes com esticador
  for (const s of [-1, 1]) {
    b.skin(MAT.ferro).box(0.09, 0.26, 4.0, BLACK, s * 0.78, 0.93, 0).box(0.2, 0.03, 4.0, BLACK, s * 0.82, 1.055, 0);
    for (const z of [-1.25, 1.25]) axlebox(b, s * 0.88, 0.46, z, s);
    b.skin(MAT.aco).pipe([[s * 0.8, 0.8, -0.95], [s * 0.8, 0.52, -0.3], [s * 0.8, 0.52, 0.3], [s * 0.8, 0.8, 0.95]], 0.018, 0x5d5f64, 7).cyl(0.032, 0.032, 0.16, 8, 0x77797d, s * 0.8, 0.52, 0, P2);
    b.skin(MAT.ferro).rod([s * 0.95, 0.62, -0.75], [s * 0.95, 0.74, 0.6], 0.02, 0.018, SOOT, 7, 1).box(0.03, 0.04, 0.16, 0xd8d3c4, s * 0.95, 0.755, 0.66); // alavanca do freio
  }
  for (const z of [-1.6, -0.55, 0.55, 1.6]) b.skin(MAT.ferro).box(1.5, 0.18, 0.08, SOOT, 0, 0.93, z);
  // Assoalho e tábuas, cada uma com seu tom, sua folga e seu desalinho
  b.skin(MAT.madeira);
  for (let i = 0; i < 14; i++) b.box(2.08, 0.07, 0.283, OAK[(i * 3) % 4], 0, 1.11, -1.91 + i * 0.294);
  for (let i = 0; i < 4; i++) {
    const y = 1.268 + i * 0.253;
    for (const s of [-1, 1]) b.box(0.08, 0.238, 4.08, OAK[own() * 4 | 0], s * (1.0 + (own() - 0.5) * 0.008), y, 0, 0, 0, (own() - 0.5) * 0.02);
    for (const s of [-1, 1]) b.box(1.92, 0.238, 0.08, OAK[own() * 4 | 0], 0, y, s * (2.0 + (own() - 0.5) * 0.008), (own() - 0.5) * 0.02);
  }
  // Ferragens: montantes em T, escoras, cantoneiras, porta com dobradiças e trinco
  for (const s of [-1, 1]) {
    const x = s * 1.052;
    for (const z of [-1.98, 1.98]) b.skin(MAT.ferro).box(0.022, 1.04, 0.17, SOOT, x, 1.65, z - Math.sign(z) * 0.06).box(0.17, 1.04, 0.022, SOOT, s * 0.98, 1.65, z + Math.sign(z) * 0.075).skin(MAT.aco).rivets(0x6d6f74, [x + s * 0.012, 1.24, z - Math.sign(z) * 0.06], [x + s * 0.012, 2.06, z - Math.sign(z) * 0.06], 7, 0.017);
    for (const z of [-0.65, 0.65]) b.skin(MAT.ferro).box(0.02, 1.06, 0.14, SOOT, x, 1.65, z).box(0.06, 1.06, 0.026, SOOT, x + s * 0.03, 1.65, z).skin(MAT.aco).rivets(0x6d6f74, [x + s * 0.012, 1.24, z + 0.045], [x + s * 0.012, 2.06, z + 0.045], 7, 0.015);
    for (const q of [-1, 1]) b.skin(MAT.ferro).box(0.022, 0.07, 1.34, SOOT, x + s * 0.006, 1.66, q * 1.29, q * 0.64);
    b.box(0.13, 0.026, 4.14, SOOT, s * 1.0, 2.152, 0);
    for (const z of [-0.38, 0.38]) b.skin(MAT.ferro).box(0.02, 0.86, 0.065, SOOT, x, 1.6, z).cyl(0.03, 0.03, 0.13, 10, 0x55565b, x + s * 0.012, 1.2, z, P2);
    b.skin(MAT.aco).pipe([[x + s * 0.02, 2.0, -0.52], [x + s * 0.045, 1.9, -0.52], [x + s * 0.045, 1.8, -0.52]], 0.012, STEEL, 6);
    // Placa esmaltada da companhia
    const f = face(s * 1.082, 1.68, 0, s);
    b.skin(MAT.tinta).box(0.022, 0.34, 0.66, 0x6a1712, s * 1.066, 1.68, 0).skin(MAT.latao); frame(b, f, 0.6, 0.28, 0xe9bd5c, { r: 0.05, line: 0.014 });
    for (const u of [1, -1]) scroll(b, f, u * 0.13, 0, 0.11, 0xe9bd5c, -u);
  }
  for (const z of [-2, 2]) { b.skin(MAT.ferro).box(2.1, 0.026, 0.13, SOOT, 0, 2.153, z); for (const x of [-0.5, 0.5]) b.box(0.13, 1.04, 0.024, SOOT, x, 1.65, z + Math.sign(z) * 0.05).skin(MAT.aco).rivets(0x6d6f74, [x, 1.24, z + Math.sign(z) * 0.064], [x, 2.06, z + Math.sign(z) * 0.064], 6, 0.016).skin(MAT.ferro); }
  // Volante do freio, com raios
  b.skin(MAT.ferro).cyl(0.024, 0.024, 1.24, 10, 0x4b4d52, 0.72, 1.68, -2.11).box(0.14, 0.05, 0.12, SOOT, 0.72, 2.02, -2.08).skin(MAT.tinta).add(new T.TorusGeometry(0.17, 0.018, 8, 26).rotateX(P2), 0x9c241c, 0.72, 2.31, -2.11);
  for (let i = 0; i < 5; i++) { const a = i * TAU / 5; b.rod([0.72, 2.3, -2.11], [0.72 + Math.cos(a) * 0.165, 2.31, -2.11 + Math.sin(a) * 0.165], 0.013, 0.011, 0x9c241c, 6, 1); }
  b.skin(MAT.latao).cyl(0.032, 0.032, 0.03, 10, BRASS, 0.72, 2.32, -2.11);
  bufferBeam(b, 2.02, 1, { hex: 0x2a2a2e, lining: 0x8d8a80 }); bufferBeam(b, -2.02, -1, { hex: 0x2a2a2e, lining: 0x8d8a80 });
  return finish(b, 72);
}

/** Pedras soltas de tamanhos variados: poucas formas, muitas posições. */
function heap(cols, sizes, seed, mat) {
  const b = new Kit(), r = rng(seed), forms = sizes.flatMap(s => [0.8, 1, 1.2].map((k, i) => new T.IcosahedronGeometry(s * k, 0).scale(1, 0.62 + i * 0.12, 0.85 + (i % 2) * 0.2)));
  b.skin(mat).box(1.84, 0.42, 3.84, cols[0], 0, 0.16, 0);
  for (let i = 0; i < 330; i++) {
    const u = r() * 2 - 1, v = r() * 2 - 1, x = u * 0.86, z = v * 1.86;
    b.add(forms[r() * forms.length | 0], cols[r() * cols.length | 0], x, 0.36 + 0.46 * (1 - u * u) * (1 - v * v * 0.8) + (r() - 0.5) * 0.05, z, r() * 3, r() * 3, r() * 3);
  }
  return b.geometry();
}
function loads() {
  const logs = new Kit(), r = rng(9);
  for (const [n, y] of [[4, 0.1], [4, 0.48], [3, 0.85], [2, 1.2]]) for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 0.445, q = 0.185 + r() * 0.03, len = 3.5 + r() * 0.24, z = (r() - 0.5) * 0.1;
    logs.skin(MAT.casca).cyl(q * 0.93, q, len, 14, [0x6b4a31, 0x5a3d29, 0x765439][r() * 3 | 0], x, y, z, P2, 0, 0);
    logs.skin(MAT.madeira); for (const s of [-1, 1]) for (const [k, c] of [[0.86, 0xcfa36a], [0.6, 0xba8a53], [0.38, 0xcfa36a], [0.14, 0x9a6d3f]]) logs.cyl(q * k, q * k, 0.012, 14, c, x, y, z + s * (len / 2 + 0.008 - k * 0.006), P2);
    if (r() < 0.6) logs.skin(MAT.casca).rod([x, y, z + (r() - 0.5) * 2], [x + (r() - 0.5) * 0.3, y + q + 0.06, z + (r() - 0.5) * 2], 0.04, 0.03, 0x5a3d29, 7, 1);
  }
  for (const z of [-1.2, 1.2]) logs.skin(MAT.aco).pipe([[-0.93, 0.62, z], [-0.7, 0.95, z], [-0.46, 1.4, z], [0, 1.45, z], [0.46, 1.4, z], [0.7, 0.95, z], [0.93, 0.62, z]], 0.016, 0x6d6f74, 6); // correntes
  // Areia: um monte só, liso, com escorridos
  const pile = new T.PlaneGeometry(1.84, 3.84, 26, 48).rotateX(-P2), p = pile.attributes.position, k = rng(5), dunes = Array.from({ length: 9 }, () => [(k() - 0.5) * 1.3, (k() - 0.5) * 3.2, 0.3 + k() * 0.35, 0.18 + k() * 0.3]);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), edge = Math.min(1, (0.92 - Math.abs(x)) * 2.2, (1.92 - Math.abs(z)) * 1.6); p.setY(i, 0.38 + Math.max(0, edge) * dunes.reduce((h, [a, c, w, q]) => Math.max(h, q * 1.3 - Math.hypot(x - a, z - c) / w * 0.3), 0) + Math.sin(x * 40 + z * 23) * 0.004); }
  pile.computeVertexNormals();
  const sand = new Kit().skin(MAT.figura).box(1.84, 0.4, 3.84, 0xb99355, 0, 0.17, 0).add(pile, 0xc9a566, 0, 0, 0);
  return [null, heap([0x101013, 0x19191c, 0x232327], [0.1, 0.14, 0.19], 11, MAT.carvao), logs.geometry(), heap([0x85827a, 0x9b968a, 0x6f6c66, 0xaaa596], [0.09, 0.14, 0.2], 23, MAT.gesso), sand.geometry()];
}

let shared;
export function createWagon(axle = 1.25, add = part) {
  shared ??= { body: wagonBody(), wheels: wheelset(SMALL, 8, 0x26262a), loads: loads() };
  const object = new T.Group();
  add(shared.body, object, model);
  const axles = [axle, -axle].map(z => { const a = add(shared.wheels, object, model); a.position.set(0, SMALL, z); return a; });
  const load = add(shared.loads[1], object, model);
  load.position.y = 1.2; load.visible = false;
  let shownCargo = 0, shownAmount = 0;
  return {
    object,
    update(odo) { axles[0].rotation.x = axles[1].rotation.x = odo / SMALL; },
    /** cargo = índice em CARGOS; amount = 0 a 1. */
    setLoad(cargo, amount) {
      if (cargo === shownCargo && amount === shownAmount) return;
      shownCargo = cargo; shownAmount = amount;
      load.visible = cargo > 0 && amount > 0.02;
      if (!load.visible) return;
      load.geometry = shared.loads[cargo]; load.scale.y = amount; load.updateMatrixWorld(true);
    },
  };
}
