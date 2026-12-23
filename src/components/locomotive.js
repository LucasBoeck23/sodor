// Locomotiva a vapor e tênder. A frente aponta para +z e y = 0 é o topo do trilho.
// opções: { color, trim, tender }
import * as T from '../../vendor/three.min.js';
import { Bag, enamel, rng } from '../engine/geo.js';
import { BLACK, STEEL, BRASS, RED, P2, wheels, buffers, part } from './train-parts.js';

const DRIVER = 0.62, SMALL = 0.42, CRANK = 0.3;
/** Boca da chaminé, em coordenadas da locomotiva. */
export const CHIMNEY = { y: 3.8, z: 2.25 };

function locoBody(spec) {
  const b = new Bag(), c = spec.color, t = spec.trim;
  b.box(1.7, 0.3, 5.7, BLACK, 0, 0.98, 0);
  b.box(2.2, 0.1, 5.8, BLACK, 0, 1.16, 0).box(2.24, 0.06, 5.5, t, 0, 1.1, 0);
  buffers(b, 2.9, 1); buffers(b, -2.9, -1);
  // Caldeira
  b.cyl(0.78, 0.78, 3.1, 24, c, 0, 2.0, 0.6, P2);
  for (const z of [-0.5, 0.55, 1.6]) b.cyl(0.8, 0.8, 0.07, 24, t, 0, 2.0, z, P2);
  b.cyl(0.82, 0.82, 0.62, 24, BLACK, 0, 2.0, 2.3, P2).cyl(0.66, 0.74, 0.1, 24, 0x3a3a40, 0, 2.0, 2.65, P2);
  b.cyl(0.09, 0.09, 0.1, 8, BRASS, 0, 2.0, 2.74, P2).box(0.7, 0.06, 0.05, STEEL, 0, 2.0, 2.74).box(0.06, 0.42, 0.05, STEEL, 0, 2.0, 2.77);
  for (let i = 0; i < 12; i++) b.ball(0.035, STEEL, Math.cos(i * Math.PI / 6) * 0.75, 2 + Math.sin(i * Math.PI / 6) * 0.75, 2.62, 0);
  // Chaminé, domo e válvula
  b.cyl(0.27, 0.33, 0.95, 16, BLACK, 0, 3.1, 2.25).cyl(0.4, 0.3, 0.18, 16, spec.tender ? 0xb87333 : BLACK, 0, 3.62, 2.25);
  b.cyl(0.34, 0.4, 0.4, 16, BRASS, 0, 2.9, 0.85).ball(0.34, BRASS, 0, 3.1, 0.85);
  b.cyl(0.14, 0.18, 0.4, 10, BRASS, 0, 2.92, -0.1).cyl(0.05, 0.05, 0.3, 6, BRASS, 0.2, 2.95, -0.35);
  // Farol
  b.cyl(0.18, 0.18, 0.24, 10, BLACK, 0, 1.38, 2.72, P2).cyl(0.14, 0.14, 0.05, 10, 0xfff2b0, 0, 1.38, 2.86, P2);
  // Cabine
  const cz = -1.95;
  b.box(2.1, 1.15, 1.6, c, 0, 1.75, cz);
  for (const x of [-0.98, 0.98]) for (const z of [-0.72, 0.72]) b.box(0.14, 1.0, 0.16, c, x, 2.8, cz + z);
  b.box(1.9, 0.98, 1.1, 0x33343c, 0, 2.78, cz);
  for (const x of [-0.5, 0.5]) b.cyl(0.24, 0.24, 0.06, 14, BRASS, x, 2.85, cz + 0.56, P2).cyl(0.18, 0.18, 0.08, 14, 0xbfe0e6, x, 2.85, cz + 0.56, P2);
  b.box(2.1, 0.1, 1.6, c, 0, 3.3, cz);
  const roof = new T.CylinderGeometry(1.55, 1.55, 1.95, 16, 1, false, -0.75, 1.5);
  b.add(roof, BLACK, 0, 2.05, cz, -P2, Math.PI, 0);
  b.box(2.36, 0.09, 1.95, BLACK, 0, 3.36, cz);
  // Tanques laterais, ou passadiço quando há tênder
  if (!spec.tender) {
    for (const x of [-0.92, 0.92]) b.box(0.42, 1.0, 2.6, c, x, 1.7, 0.1).box(0.44, 0.06, 2.62, t, x, 2.12, 0.1).box(0.44, 0.06, 2.62, t, x, 1.32, 0.1);
    b.box(2.0, 0.7, 0.35, BLACK, 0, 1.55, -2.72);
  } else for (const x of [-0.95, 0.95]) for (const z of [1.6, 0, -0.9]) b.cyl(0.62, 0.62, 0.12, 14, c, x, 1.0, z, 0, 0, P2);
  // Cilindros e escada
  for (const x of [-1.0, 1.0]) b.cyl(0.24, 0.24, 0.8, 12, c, x, 0.72, 2.2, P2).cyl(0.26, 0.26, 0.08, 12, STEEL, x, 0.72, 2.62, P2).box(0.3, 0.07, 0.4, STEEL, x, 0.6, -2.3);
  return b.geometry();
}

function tenderBody(spec) {
  const b = new Bag().box(1.9, 0.28, 3.6, BLACK, 0, 0.98, 0).box(2.1, 1.15, 3.4, spec.color, 0, 1.7, 0)
    .box(2.14, 0.06, 3.44, spec.trim, 0, 2.2, 0).box(2.14, 0.06, 3.44, spec.trim, 0, 1.25, 0).box(1.8, 0.3, 2.6, 0x1c1c20, 0, 2.3, 0.2);
  const r = rng(5);
  for (let i = 0; i < 34; i++) b.ball(0.2 + r() * 0.14, 0x232328, (r() - 0.5) * 1.5, 2.42 + r() * 0.2, 0.2 + (r() - 0.5) * 2.3, 0);
  buffers(b, -1.8, -1);
  return b.geometry();
}

const once = make => { let g; return () => g ??= make(); };
const driverWheels = once(() => wheels(DRIVER, 5, 0x7e241d)), smallWheels = once(() => wheels(SMALL, 3, 0x4a4a50));
const rodGeo = once(() => new Bag().box(0.08, 0.13, 2.95, STEEL, 0, 0, 0).cyl(0.14, 0.14, 0.13, 8, STEEL, 0, 0, 1.35, 0, 0, P2).cyl(0.14, 0.14, 0.13, 8, STEEL, 0, 0, -1.35, 0, 0, P2).geometry());
const pistonGeo = once(() => new Bag().box(0.08, 0.1, 1.5, 0xd8dcdf, 0, 0, 0).geometry());

export function createLocomotive(spec) {
  const object = new T.Group();
  part(locoBody(spec), object, enamel);
  const axles = [1.35, 0, -1.35].map(z => { const a = part(driverWheels(), object, enamel); a.position.set(0, DRIVER, z); return a; });
  const rods = [-0.93, 0.93].map(x => { const m = part(rodGeo(), object, enamel); m.position.x = x; return m; });
  const pistons = [-1, 1].map(x => { const m = part(pistonGeo(), object, enamel); m.position.set(x, 0.72, 0); return m; });
  return {
    object,
    /** odo = distância percorrida: rodas e bielas nunca patinam. */
    update(odo) {
      const ang = odo / DRIVER;
      for (let i = 0; i < 3; i++) axles[i].rotation.x = ang;
      for (let i = 0; i < 2; i++) {
        const y = Math.cos(ang + i * P2) * CRANK, z = Math.sin(ang + i * P2) * CRANK;
        rods[i].position.y = DRIVER + y;
        rods[i].position.z = z;
        pistons[i].position.z = 1.55 + z * 0.8;
      }
    },
  };
}

export function createTender(spec, axle = 1.1) {
  const object = new T.Group();
  part(tenderBody(spec), object, enamel);
  const axles = [axle, -axle].map(z => { const a = part(smallWheels(), object, enamel); a.position.set(0, SMALL, z); return a; });
  return { object, update(odo) { axles[0].rotation.x = axles[1].rotation.x = odo / SMALL; } };
}
