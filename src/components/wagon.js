// Vagão aberto genérico e suas cargas. Para criar uma carga nova, acrescente a geometria em loads()
// na mesma ordem de CARGOS (core/map.js).
import * as T from '../../vendor/three.min.js';
import { Bag, enamel, matte, rng } from '../engine/geo.js';
import { FINISH } from '../engine/enamel.js';
import { face, frame, scroll, rivets } from './ornaments.js';
import { BLACK, BRASS, RED, P2, wheels, buffers, part } from './train-parts.js';

const SMALL = 0.42;

function wagonBody() {
  const wood = [0x9a6b43, 0x8c5f3a, 0xa4764c], IRON = 0x3a3a3e, b = new Bag(), { tinta, metal, fosco, madeira } = FINISH;
  b.skin(tinta).box(1.7, 0.24, 4.0, BLACK, 0, 0.92, 0).skin(madeira).box(2.1, 0.12, 4.1, 0x6b4a30, 0, 1.1, 0);
  for (let i = 0; i < 4; i++) {
    const y = 1.3 + i * 0.25;
    for (const x of [-1, 1]) b.box(0.1, 0.23, 4.1, wood[(i + (x > 0)) % 3], x, y, 0);
    for (const z of [-2, 2]) b.box(2.0, 0.23, 0.1, wood[(i + 1) % 3], 0, y, z);
  }
  for (const s of [-1, 1]) {
    b.skin(tinta);
    for (const z of [-1.9, -0.65, 0.65, 1.9]) b.box(0.07, 1.1, 0.13, IRON, s * 1.07, 1.66, z);
    for (const q of [-1, 1]) b.box(0.05, 0.08, 1.42, IRON, s * 1.065, 1.66, q * 1.275, q * 0.62); // travessas em diagonal
    b.box(0.13, 0.05, 4.16, IRON, s, 2.19, 0);
    b.skin(metal);
    for (const z of [-1.9, -0.65, 0.65, 1.9]) rivets(b, 0xb9bec2, [s * 1.105, 1.24, z], [s * 1.105, 2.08, z], 4, 0.026);
    b.skin(tinta).box(0.05, 0.38, 0.94, 0x7a2a22, s * 1.075, 1.66, 0); // placa
    b.skin(metal); frame(b, face(s * 1.1, 1.66, 0, s), 0.86, 0.3, BRASS, { r: 0.06, line: 0.024 });
    for (const u of [1, -1]) scroll(b, face(s * 1.1, 1.66, 0, s), u * 0.19, 0, 0.15, 0xf3cf6a, -u);
    b.box(0.02, 0.03, 3.9, BRASS, s * 0.86, 0.95, 0);
    for (const z of [-1.25, 1.25]) { // feixe de molas e caixa do eixo
      b.skin(fosco); for (let i = 0; i < 3; i++) b.box(0.09, 0.035, 0.86 - i * 0.22, 0x2f3034, s * 0.86, 0.8 - i * 0.045, z);
      b.skin(tinta).box(0.14, 0.26, 0.28, BLACK, s * 0.86, 0.52, z).skin(metal).cyl(0.085, 0.085, 0.05, 10, BRASS, s * 0.945, 0.5, z, 0, 0, P2);
    }
  }
  // Volante do freio
  b.skin(metal).cyl(0.025, 0.025, 1.0, 6, 0x6a6c70, 0.72, 1.75, -2.12).add(new T.TorusGeometry(0.17, 0.024, 5, 16).rotateX(P2), RED, 0.72, 2.27, -2.12).box(0.32, 0.025, 0.035, RED, 0.72, 2.27, -2.12).box(0.035, 0.025, 0.32, RED, 0.72, 2.27, -2.12);
  buffers(b, 2.05, 1); buffers(b, -2.05, -1);
  return b.geometry();
}

function loads() {
  const heap = (cols, size, seed) => {
    const b = new Bag(), r = rng(seed);
    b.box(1.86, 0.5, 3.86, cols[0], 0, 0.2, 0);
    for (let i = 0; i < 95; i++) {
      const x = (r() - 0.5) * 1.6, z = (r() - 0.5) * 3.5;
      b.add(new T.IcosahedronGeometry(size * (0.7 + r() * 0.6), 0), cols[i % cols.length], x, 0.45 + 0.38 * (1 - x * x * 1.3) * (1 - z * z / 4), z, r() * 3, r() * 3);
    }
    return b.geometry();
  };
  const logs = new Bag();
  for (const [n, y] of [[4, 0.1], [4, 0.5], [3, 0.88], [2, 1.22]]) for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 0.45;
    logs.cyl(0.21, 0.21, 3.7, 10, 0x7a5233, x, y, 0, P2).cyl(0.17, 0.17, 3.74, 10, 0xd9b27c, x, y, 0, P2);
  }
  const sand = new Bag().box(1.86, 0.5, 3.86, 0xe3c680, 0, 0.2, 0);
  for (const z of [-1.1, 0, 1.1]) sand.cyl(0.05, 0.9, 0.55, 14, 0xe9cf8d, 0, 0.7, z);
  return [null, heap([0x1d1d22, 0x2b2b31, 0x141418], 0.24, 11), logs.geometry(), heap([0x9b9890, 0xb3aea2, 0x85827b], 0.3, 23), sand.geometry()];
}

let shared;

export function createWagon(axle = 1.25, add = part) {
  shared ??= { body: wagonBody(), wheels: wheels(SMALL, 4, 0x4a4a50), loads: loads() };
  const object = new T.Group();
  add(shared.body, object, enamel);
  const axles = [axle, -axle].map(z => { const a = add(shared.wheels, object, enamel); a.position.set(0, SMALL, z); return a; });
  const load = add(shared.loads[1], object, matte);
  load.position.y = 1.2;
  load.visible = false;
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
      load.geometry = shared.loads[cargo];
      load.scale.y = amount;
      load.updateMatrixWorld(true);
    },
  };
}
