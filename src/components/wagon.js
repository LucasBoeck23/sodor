// Vagão aberto genérico e suas cargas. Para criar uma carga nova, acrescente a geometria em loads()
// na mesma ordem de CARGOS (core/map.js).
import * as T from '../../vendor/three.min.js';
import { Bag, enamel, matte, rng } from '../engine/geo.js';
import { BLACK, P2, wheels, buffers, part } from './train-parts.js';

const SMALL = 0.42;

function wagonBody() {
  const wood = [0x9a6b43, 0x8c5f3a, 0xa4764c], b = new Bag();
  b.box(1.7, 0.24, 4.0, BLACK, 0, 0.92, 0).box(2.1, 0.12, 4.1, 0x6b4a30, 0, 1.1, 0);
  for (let i = 0; i < 4; i++) {
    const y = 1.3 + i * 0.25;
    for (const x of [-1, 1]) b.box(0.1, 0.23, 4.1, wood[(i + (x > 0)) % 3], x, y, 0);
    for (const z of [-2, 2]) b.box(2.0, 0.23, 0.1, wood[(i + 1) % 3], 0, y, z);
  }
  for (const x of [-1.07, 1.07]) for (const z of [-1.9, -0.65, 0.65, 1.9]) b.box(0.07, 1.1, 0.13, 0x3a3a3e, x, 1.66, z);
  for (const x of [-1.08, 1.08]) b.box(0.05, 0.3, 0.8, 0xf2ede0, x, 1.65, 0);
  for (const x of [-0.8, 0.8]) for (const z of [-1.25, 1.25]) b.box(0.12, 0.35, 0.5, BLACK, x, 0.72, z);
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

export function createWagon(axle = 1.25) {
  shared ??= { body: wagonBody(), wheels: wheels(SMALL, 3, 0x4a4a50), loads: loads() };
  const object = new T.Group();
  part(shared.body, object, enamel);
  const axles = [axle, -axle].map(z => { const a = part(shared.wheels, object, enamel); a.position.set(0, SMALL, z); return a; });
  const load = part(shared.loads[1], object, matte);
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
