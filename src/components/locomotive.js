// Locomotiva a vapor e tênder. A frente aponta para +z e y = 0 é o topo do trilho.
// opções: { color, trim, tender }
import * as T from '../../vendor/three.min.js';
import { Bag, enamel, rng } from '../engine/geo.js';
import { FINISH } from '../engine/enamel.js';
import { BLACK, STEEL, BRASS, P2, wheels, buffers, part } from './train-parts.js';
import { face, frame, scroll, number, rivets, turned } from './ornaments.js';
import { addLights } from './headlight.js';

export const DRIVER = 0.62, SMALL = 0.42, CRANK = 0.3;
/** Boca da chaminé, em coordenadas da locomotiva. */
export const CHIMNEY = { y: 3.8, z: 2.25 };

const COPPER = 0xb87333, { tinta: PAINT, metal: METAL, fosco: MATTE } = FINISH;

/** Placa oval de latão com o número. */
function plate(b, x, y, z, side, value, field, r = 0.3) {
  const flat = typeof side === 'number', k = flat ? side : 1, turn = flat ? [0, 0, P2] : [P2, 0, 0];
  const disc = (q, hex, t) => { const g = new T.CylinderGeometry(q, q, 0.04, 28).rotateX(P2).scale(1.35, 1, 1); if (flat) g.rotateY(P2); b.add(g, hex, x + (flat ? k * t : 0), y, z + (flat ? 0 : t)); };
  b.skin(METAL); disc(r, BRASS, 0);
  b.skin(PAINT); disc(r * 0.86, field, 0.012);
  b.skin(METAL); number(b, flat ? face(x + k * 0.032, y, z, side) : face(x, y, z + 0.032, 'front'), value, r * 0.95, 0xf3cf6a);
}

/** open = a cabine oca, para quem entra nela (components/cabin.js põe o interior). */
export function locoBody(spec, open = false) {
  const b = new Bag(), c = spec.color, t = spec.trim, GOLD = BRASS, field = spec.tender ? 0x7a1f1a : BLACK;
  // Chassi e passadiço
  b.skin(PAINT).box(1.7, 0.3, 5.7, BLACK, 0, 0.98, 0).box(2.2, 0.1, 5.8, BLACK, 0, 1.16, 0).box(2.24, 0.05, 5.5, t, 0, 1.1, 0);
  b.skin(METAL).box(2.25, 0.02, 5.52, GOLD, 0, 1.065, 0);
  for (const x of [-1.11, 1.11]) rivets(b, STEEL, [x, 1.17, -2.7], [x, 1.17, 2.7], 19, 0.024);
  buffers(b, 2.9, 1); buffers(b, -2.9, -1);

  // Caldeira, com cintas de latão entre dois filetes
  b.skin(PAINT).cyl(0.78, 0.78, 3.1, 32, c, 0, 2.0, 0.6, P2);
  for (const z of [-0.55, 0.45, 1.45]) {
    b.skin(PAINT).cyl(0.795, 0.795, 0.13, 32, t, 0, 2.0, z, P2);
    b.skin(METAL).cyl(0.805, 0.805, 0.05, 32, GOLD, 0, 2.0, z, P2);
  }
  for (const s of [-1, 1]) {
    b.skin(METAL).cyl(0.024, 0.024, 3.3, 6, 0xe6e2d6, s * 0.86, 2.32, 0.78, P2); // corrimão
    for (const z of [-0.8, 0.2, 1.2, 2.2]) b.ball(0.045, GOLD, s * 0.86, 2.32, z, 0).cyl(0.018, 0.018, 0.16, 5, GOLD, s * 0.79, 2.3, z, 0, 0, P2);
    b.cyl(0.04, 0.04, 2.5, 7, COPPER, s * 0.8, 1.72, 0.5, P2); // tubo de cobre
  }

  // Caixa de fumaça e porta da frente
  b.skin(PAINT).cyl(0.82, 0.82, 0.62, 32, BLACK, 0, 2.0, 2.3, P2);
  b.skin(METAL).cyl(0.835, 0.835, 0.05, 32, GOLD, 0, 2.0, 2.01, P2).add(new T.TorusGeometry(0.79, 0.03, 6, 32), GOLD, 0, 2, 2.6);
  for (let i = 0; i < 20; i++) b.ball(0.026, STEEL, Math.cos(i * Math.PI / 10) * 0.72, 2 + Math.sin(i * Math.PI / 10) * 0.72, 2.62, 0);
  b.skin(PAINT).add(turned([[0.64, 0], [0.63, 0.05], [0.52, 0.1], [0.3, 0.14], [0.01, 0.155]], 28).rotateX(P2), 0x34343b, 0, 2, 2.6);
  b.skin(METAL).add(new T.TorusGeometry(0.62, 0.022, 5, 32), GOLD, 0, 2, 2.65);
  for (const y of [0.2, -0.2]) b.box(0.62, 0.055, 0.03, STEEL, 0.3, 2 + y, 2.72, 0, 0.12).cyl(0.035, 0.035, 0.14, 6, STEEL, 0.62, 2 + y, 2.67);
  b.cyl(0.1, 0.1, 0.06, 12, GOLD, 0, 2.0, 2.77, P2).box(0.34, 0.04, 0.035, STEEL, 0, 2.0, 2.82, 0, 0, 0.5).box(0.04, 0.3, 0.035, STEEL, 0, 2.0, 2.85, 0, 0, 0.5);
  plate(b, 0, 1.5, 2.72, 'front', spec.number, field, 0.17);

  // Chaminé torneada, com coroa e anéis
  const crown = spec.tender ? COPPER : GOLD;
  b.skin(PAINT).add(turned([[0.52, 0], [0.42, 0.07], [0.33, 0.17], [0.285, 0.34], [0.265, 0.8]], 24), BLACK, 0, 2.64, 2.25);
  b.skin(METAL).add(turned([[0.27, 0], [0.31, 0.04], [0.33, 0.1], [0.42, 0.22], [0.44, 0.27], [0.42, 0.31], [0.33, 0.32], [0.29, 0.2]], 24), crown, 0, 3.42, 2.25);
  for (const [y, r] of [[2.98, 0.292], [3.36, 0.275]]) b.add(new T.TorusGeometry(r, 0.024, 5, 24).rotateX(P2), GOLD, 0, y, 2.25);
  b.skin(MATTE).cyl(0.3, 0.3, 0.02, 16, 0x0c0c0e, 0, 3.66, 2.25);

  // Domo do vapor, areeiro, válvulas e apito
  const dome = turned([[0.5, 0], [0.41, 0.06], [0.355, 0.17], [0.345, 0.4], [0.31, 0.53], [0.21, 0.63], [0.01, 0.68]], 24);
  b.skin(METAL).add(dome, GOLD, 0, 2.68, 0.95).add(new T.TorusGeometry(0.352, 0.02, 5, 24).rotateX(P2), 0xf6dc8c, 0, 2.95, 0.95).ball(0.06, GOLD, 0, 3.39, 0.95, 0);
  b.skin(PAINT).add(dome.clone().scale(0.82, 0.78, 0.82), c, 0, 2.7, -0.05);
  b.skin(METAL).add(new T.TorusGeometry(0.29, 0.024, 5, 24).rotateX(P2), GOLD, 0, 2.93, -0.05).ball(0.05, GOLD, 0, 3.25, -0.05, 0);
  b.cyl(0.17, 0.22, 0.16, 12, GOLD, 0, 2.82, -0.72);
  for (const x of [-0.08, 0.08]) b.cyl(0.05, 0.06, 0.26, 8, GOLD, x, 3.0, -0.72).cyl(0.03, 0.05, 0.07, 8, COPPER, x, 3.16, -0.72);
  b.cyl(0.025, 0.025, 0.3, 5, GOLD, 0.3, 2.9, -0.95).cyl(0.055, 0.055, 0.17, 8, 0xf0c75a, 0.3, 3.12, -0.95).ball(0.05, GOLD, 0.3, 3.24, -0.95, 0);

  // Farol grande em cima, duas lanternas embaixo (as lentes são de headlight.js)
  b.skin(METAL).box(0.2, 0.2, 0.2, 0x4a4b50, 0, 2.86, 2.66).cyl(0.2, 0.24, 0.3, 18, GOLD, 0, 3.05, 2.76, P2).add(new T.TorusGeometry(0.235, 0.032, 6, 22), 0xf3cf6a, 0, 3.05, 2.91);
  b.cyl(0.07, 0.1, 0.1, 8, GOLD, 0, 3.3, 2.74).cyl(0.11, 0.11, 0.025, 10, GOLD, 0, 3.36, 2.74);
  for (const x of [-0.82, 0.82]) b.skin(PAINT).box(0.2, 0.24, 0.18, field, x, 1.33, 2.8).skin(METAL).cyl(0.05, 0.12, 0.09, 8, GOLD, x, 1.49, 2.8).add(new T.TorusGeometry(0.085, 0.018, 5, 14), GOLD, x, 1.33, 2.895);

  // Cabine
  const cz = -1.95;
  if (open) for (const s of [-1, 1]) b.skin(PAINT).box(0.05, 1.15, 1.6, c, s * 1.025, 1.75, cz);
  else b.skin(PAINT).box(2.1, 1.15, 1.6, c, 0, 1.75, cz);
  for (const x of [-0.98, 0.98]) for (const z of [-0.72, 0.72]) b.box(0.14, 1.0, 0.16, c, x, 2.8, cz + z);
  b.skin(MATTE);
  if (!open) b.box(1.9, 0.98, 1.1, 0x33343c, 0, 2.78, cz);
  b.skin(METAL);
  if (!open) for (const q of [1, -1]) for (const x of [-0.5, 0.5]) b.cyl(0.25, 0.25, 0.06, 18, GOLD, x, 2.85, cz + q * 0.56, P2).cyl(0.19, 0.19, 0.08, 18, 0xbfe0e6, x, 2.85, cz + q * 0.56, P2);
  for (const s of [-1, 1]) {
    b.skin(METAL).box(0.05, 0.05, 1.3, GOLD, s * 1.05, 2.34, cz); // parapeito
    for (const z of [-0.83, 0.83]) { b.cyl(0.024, 0.024, 1.15, 6, 0xf0c75a, s * 1.1, 1.95, cz + z); for (const y of [1.4, 2.5]) b.ball(0.04, GOLD, s * 1.1, y, cz + z, 0); }
    frame(b, face(s * 1.05, 1.76, cz, s), 1.42, 0.96, GOLD);
    frame(b, face(s * 1.05, 1.76, cz, s), 1.24, 0.78, t, { r: 0.1, line: 0.018 });
    if (spec.tender) plate(b, s * 1.05, 1.76, cz, s, spec.number, field, 0.29);
    else for (const u of [1, -1]) scroll(b, face(s * 1.05, 1.76, cz, s), u * 0.29, 0, 0.24, GOLD, -u);
  }
  b.skin(PAINT).box(2.1, 0.1, 1.6, c, 0, 3.3, cz);
  const vault = (k, len) => new T.CylinderGeometry(1, 1, len, 24, 1, false, -P2, Math.PI).rotateX(-P2).scale(1.18 * k, 0.32 * k, 1); // teto abaulado
  b.add(vault(1, 1.95), BLACK, 0, 3.4, cz).box(2.36, 0.09, 1.95, BLACK, 0, 3.36, cz);
  for (const z of [-0.965, -0.32, 0.32, 0.965]) b.skin(Math.abs(z) > 0.5 ? METAL : PAINT).add(vault(1.02, 0.05), Math.abs(z) > 0.5 ? GOLD : 0x3a3a41, 0, 3.4, cz + z);
  for (const s of [-1, 1]) b.skin(METAL).box(0.05, 0.05, 1.97, GOLD, s * 1.17, 3.38, cz);
  b.skin(PAINT).box(0.6, 0.12, 0.7, 0x3a3a41, 0, 3.72, cz);

  // Tanques laterais, ou passadiço com arcos sobre as rodas quando há tênder
  if (!spec.tender) {
    for (const s of [-1, 1]) {
      const f = face(s * 1.13, 1.71, 0.1, s);
      b.skin(PAINT).box(0.42, 1.0, 2.6, c, s * 0.92, 1.7, 0.1);
      b.skin(METAL).box(0.46, 0.05, 2.64, GOLD, s * 0.92, 2.2, 0.1).skin(PAINT).box(0.38, 0.02, 2.56, c, s * 0.92, 2.222, 0.1).skin(METAL).cyl(0.11, 0.11, 0.07, 12, GOLD, s * 0.95, 2.25, 0.95);
      frame(b, f, 2.44, 0.84, GOLD, { r: 0.15 }); frame(b, f, 2.24, 0.66, t, { r: 0.13, line: 0.02 });
      for (const u of [1, -1]) scroll(b, f, u * 0.73, 0, 0.32, GOLD, -u);
      plate(b, s * 1.13, 1.71, 0.1, s, spec.number, field, 0.27);
      for (const z of [-1.14, 1.34]) rivets(b.skin(PAINT), c, [s * 1.13, 1.3, z], [s * 1.13, 2.1, z], 7, 0.022);
    }
    b.skin(PAINT).box(2.0, 0.7, 0.35, BLACK, 0, 1.55, -2.72).skin(MATTE);
    for (let i = 0; i < 9; i++) b.ball(0.16, 0x232328, -0.8 + i * 0.2, 1.9 + (i % 3) * 0.04, -2.8 + (i % 2) * 0.1, 0);
    scroll(b.skin(METAL), face(0.42, 1.62, -2.895, 'back'), 0, 0, 0.34, GOLD, -1); scroll(b, face(-0.42, 1.62, -2.895, 'back'), 0, 0, 0.34, GOLD, 1);
  } else for (const x of [-0.95, 0.95]) for (const z of [1.6, 0, -0.9]) { // para-lamas em arco
    const arch = (r, w) => new T.CylinderGeometry(r, r, w, 20, 1, false, 0, Math.PI).rotateZ(P2);
    b.skin(PAINT).add(arch(0.62, 0.2), c, x, 1.02, z);
    b.skin(METAL).add(new T.TorusGeometry(0.6, 0.024, 5, 20, Math.PI).rotateY(P2), GOLD, x + Math.sign(x) * 0.1, 1.02, z);
  }

  // Cilindros, tubos de vapor, escada
  for (const s of [-1, 1]) {
    b.skin(PAINT).cyl(0.25, 0.25, 0.8, 18, c, s, 0.72, 2.2, P2).cyl(0.13, 0.13, 0.74, 12, c, s, 1.0, 2.2, P2).cyl(0.09, 0.09, 0.85, 8, BLACK, s * 0.86, 1.4, 2.2, 0, 0, s * 0.36);
    b.skin(METAL);
    for (const z of [1.86, 2.54]) b.cyl(0.262, 0.262, 0.045, 18, GOLD, s, 0.72, z, P2);
    b.cyl(0.24, 0.25, 0.06, 18, STEEL, s, 0.72, 2.63, P2).cyl(0.07, 0.09, 0.08, 10, GOLD, s, 0.72, 2.69, P2).cyl(0.1, 0.12, 0.05, 10, GOLD, s, 1.0, 2.59, P2);
    for (const y of [0.6, 0.86]) b.box(0.32, 0.05, 0.4, STEEL, s, y, -2.3);
    b.box(0.03, 0.5, 0.05, 0x4a4b50, s * 1.05, 0.85, -2.12).box(0.03, 0.5, 0.05, 0x4a4b50, s * 1.05, 0.85, -2.48);
  }
  return b.geometry();
}

function tenderBody(spec) {
  const b = new Bag(), GOLD = BRASS, t = spec.trim;
  b.skin(PAINT).box(1.9, 0.28, 3.6, BLACK, 0, 0.98, 0).box(2.1, 1.15, 3.4, spec.color, 0, 1.7, 0).box(1.8, 0.3, 2.6, 0x1c1c20, 0, 2.3, 0.2);
  b.skin(METAL).box(2.16, 0.05, 3.46, GOLD, 0, 2.29, 0).skin(PAINT).box(2.04, 0.02, 3.34, spec.color, 0, 2.312, 0).skin(METAL).box(2.14, 0.04, 3.44, GOLD, 0, 1.14, 0);
  for (const s of [-1, 1]) {
    const f = face(s * 1.05, 1.71, 0, s);
    frame(b, f, 3.2, 0.96, GOLD, { r: 0.17, line: 0.04 }); frame(b, f, 2.98, 0.76, t, { r: 0.14, line: 0.02 });
    number(b, f, spec.number, 0.5, 0xf3cf6a);
    for (const u of [1, -1]) scroll(b, f, u * 0.92, 0, 0.42, GOLD, -u);
    rivets(b, GOLD, [s * 1.05, 1.21, -1.6], [s * 1.05, 1.21, 1.6], 17, 0.02);
    b.cyl(0.024, 0.024, 3.0, 6, 0xf0c75a, s * 0.98, 2.47, 0, P2); // grade do carvão
    for (const z of [-1.45, -0.5, 0.5, 1.45]) b.cyl(0.02, 0.02, 0.2, 5, GOLD, s * 0.98, 2.38, z);
    for (const z of [-1.1, 1.1]) b.skin(PAINT).box(0.16, 0.3, 0.34, BLACK, s * 0.9, 0.62, z).skin(METAL).cyl(0.08, 0.08, 0.05, 10, GOLD, s * 1.0, 0.6, z, 0, 0, P2);
  }
  const back = face(0, 1.71, -1.7, 'back');
  frame(b, back, 1.86, 0.9, GOLD, { r: 0.14 });
  for (const u of [1, -1]) scroll(b, back, u * 0.45, 0, 0.36, GOLD, -u);
  const r = rng(5);
  b.skin(MATTE);
  for (let i = 0; i < 34; i++) b.ball(0.2 + r() * 0.14, 0x232328, (r() - 0.5) * 1.5, 2.42 + r() * 0.2, 0.2 + (r() - 0.5) * 2.3, 0);
  buffers(b, -1.8, -1);
  return b.geometry();
}

const once = make => { let g; return () => g ??= make(); };
const driverWheels = once(() => wheels(DRIVER, 6, 0x8e2a21, true)), smallWheels = once(() => wheels(SMALL, 4, 0x4a4a50));
const rodGeo = once(() => new Bag().skin(METAL).box(0.08, 0.13, 2.95, STEEL, 0, 0, 0).cyl(0.14, 0.14, 0.13, 8, STEEL, 0, 0, 1.35, 0, 0, P2).cyl(0.14, 0.14, 0.13, 8, STEEL, 0, 0, -1.35, 0, 0, P2).geometry());
const pistonGeo = once(() => new Bag().skin(METAL).box(0.08, 0.1, 1.5, 0xd8dcdf, 0, 0, 0).geometry());

/** add: como as peças que se repetem entre os trens entram na cena. */
export function createLocomotive(spec, add = part) {
  const object = new T.Group();
  const body = part(locoBody(spec), object, enamel);
  addLights(object, [[0, 3.05, 2.925, 0.215], [-0.82, 1.33, 2.9, 0.075], [0.82, 1.33, 2.9, 0.075]], add);
  const axles = [1.35, 0, -1.35].map(z => { const a = add(driverWheels(), object, enamel); a.position.set(0, DRIVER, z); return a; });
  const rods = [-0.93, 0.93].map(x => { const m = add(rodGeo(), object, enamel); m.position.x = x; return m; });
  const pistons = [-1, 1].map(x => { const m = add(pistonGeo(), object, enamel); m.position.set(x, 0.72, 0); return m; });
  return {
    object, body,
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

export function createTender(spec, axle = 1.1, add = part) {
  const object = new T.Group();
  part(tenderBody(spec), object, enamel);
  const axles = [axle, -axle].map(z => { const a = add(smallWheels(), object, enamel); a.position.set(0, SMALL, z); return a; });
  return { object, update(odo) { axles[0].rotation.x = axles[1].rotation.x = odo / SMALL; } };
}
