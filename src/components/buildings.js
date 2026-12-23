// Construções. Cada função desenha na origem atual do Bag: chame bag.at(x, y, z, giro) antes.
import * as T from '../../vendor/three.min.js';
import { Bag, matte } from '../engine/geo.js';
import { SKIN } from '../engine/skins.js';

export { house, barn } from './houses.js';
export { station, freightYard, sign } from './station.js';

const P2 = Math.PI / 2;
export function church(bag) {
  bag.skin(SKIN.pedra).box(4.4, 4, 8, 0xd8cdb8, 0, 1.8, 0).roof(4.4, 2.5, 8.02, 0xd8cdb8, 0, 3.78, 0).box(4.8, 0.7, 8.4, 0xa89d88, 0, 0.1, 0).skin().roof(5.4, 2.8, 8.6, 0x55606b, 0, 3.75, 0);
  for (const s of [-1, 1]) for (const zz of [-3.7, -1.6, 0.4, 2.4]) bag.skin(SKIN.pedra).box(0.7, 2.9, 0.55, 0xc6bba4, s * 2.45, 1.3, zz).box(0.4, 0.7, 0.5, 0xc6bba4, s * 2.35, 3, zz).skin();
  for (const s of [-1, 1]) for (const q of [-1, 1]) bag.box(0.36, 7.9, 0.36, 0xe0d6c0, s * 1.4, 3.9, 5 + q * 1.4).cyl(0.02, 0.26, 0.9, 4, 0x4a5560, s * 1.4, 8.3, 5 + q * 1.4, 0, Math.PI / 4);
  for (const [x, z] of [[0, 6.48], [1.48, 5], [-1.48, 5]]) bag.box(x ? 0.1 : 0.8, 1.3, x ? 0.8 : 0.1, 0x3b342b, x, 6.3, z).cyl(0.5, 0.5, 0.1, 16, 0xf7f1e2, x * 1.01, 4.7, z + (x ? 0 : 0.02), x ? 0 : P2, 0, x ? P2 : 0);
  bag.skin(SKIN.pedra).box(2.9, 7.6, 2.9, 0xcabfa8, 0, 3.8, 5).skin(SKIN.telha).cyl(0.04, 2.25, 4.6, 4, 0x4a5560, 0, 9.9, 5, 0, Math.PI / 4).skin().ball(0.2, 0xe0b04a, 0, 12.3, 5, 1);
  for (const s of [-1, 1]) for (const zz of [-2.65, -0.6, 1.4]) bag.box(0.08, 2, 0.95, 0xefe6d0, s * 2.2, 2.2, zz).cyl(0.47, 0.47, 0.08, 12, 0xefe6d0, s * 2.2, 3.2, zz, 0, 0, P2).skin(SKIN.vitrine).box(0.1, 1.9, 0.7, 0x35708c, s * 2.22, 2.2, zz).skin().cyl(0.35, 0.35, 0.1, 12, 0xb8573f, s * 2.22, 3.17, zz, 0, 0, P2);
  bag.box(1.2, 2.1, 0.12, 0x6b3f2a, 0, 1.1, 6.48);
}

export function waterTower(bag) {
  const WOOD = 0x5b4634, HOOP = 0x3a3a3e;
  for (const i of [-0.7, 0.7]) for (const j of [-0.7, 0.7]) bag.box(0.17, 4.4, 0.17, WOOD, i, 2, j).box(0.34, 0.2, 0.34, 0x9d907a, i, 0.05, j);
  for (const s of [-0.7, 0.7]) for (const [y, t] of [[1.1, 0.72], [2.9, -0.72]]) bag.box(0.08, 0.08, 2.05, WOOD, s, y, 0, t).box(2.05, 0.08, 0.08, WOOD, 0, y, s, 0, 0, t);
  for (const y of [2, 3.9]) for (const s of [-0.7, 0.7]) bag.box(0.1, 0.12, 1.5, WOOD, s, y, 0).box(1.5, 0.12, 0.1, WOOD, 0, y, s);
  bag.box(2.1, 0.14, 2.1, WOOD, 0, 4.2, 0).skin(SKIN.tabua).cyl(1.05, 1.05, 1.6, 20, 0x9a6b43, 0, 5.05, 0).skin();
  for (const y of [4.4, 4.85, 5.3, 5.75]) bag.cyl(1.075, 1.075, 0.07, 20, HOOP, 0, y, 0);
  bag.cyl(0.05, 1.28, 0.7, 20, 0x55606b, 0, 6.2, 0).cyl(1.28, 1.28, 0.05, 20, 0x3f4851, 0, 5.85, 0).ball(0.11, 0xe0b04a, 0, 6.6, 0, 1);
  bag.cyl(0.1, 0.1, 1.3, 10, HOOP, -1.2, 4.35, 0, 0, 0, P2 - 0.25).cyl(0.13, 0.13, 0.06, 10, 0xe0b04a, -0.75, 4.47, 0, 0, 0, P2 - 0.25).cyl(0.12, 0.09, 0.5, 10, 0x6b5a45, -1.83, 3.98, 0); // bica com mangote de lona
  for (const x of [-0.17, 0.17]) bag.box(0.05, 5.6, 0.05, HOOP, x, 3, 1.16); // escada
  for (let y = 0.5; y < 5.8; y += 0.36) bag.box(0.34, 0.035, 0.035, HOOP, 0, y, 1.16);
}

export function lighthouse(bag) {
  bag.skin(SKIN.torre).cyl(3.4, 4, 1.2, 20, 0x9d9484, 0, 0.4, 0).skin();
  bag.skin(SKIN.reboco).box(2.8, 2.2, 2.6, 0xf3ead6, 2.7, 1.9, 0).skin().roof(3.1, 1.2, 3.3, 0x9a3f2d, 2.7, 3, 0, P2).skin(SKIN.tabua).box(0.8, 1.6, 0.1, 0x3d6b62, 2.7, 1.7, 1.33).skin();
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; bag.box(0.05, 0.7, 0.05, 0x2b2b2e, Math.cos(a) * 1.5, 12.5, Math.sin(a) * 1.5); }
  for (let i = 0; i < 4; i++) bag.skin(SKIN.vitrine).box(0.12, 0.8, 0.45, 0x35505c, -1.76 + i * 0.18, 3 + i * 2.2, 0).skin();
  for (let i = 0; i < 5; i++) bag.cyl(1.75 - i * 0.18, 1.93 - i * 0.18, 2.2, 18, i % 2 ? 0xf7f1e2 : 0xc2473a, 0, 2.1 + i * 2.2, 0);
  bag.cyl(1.6, 1.6, 0.2, 18, 0x2b2b2e, 0, 12.1, 0).skin(SKIN.lampada).cyl(0.75, 0.75, 1.5, 12, 0xffefae, 0, 12.9, 0).skin().cyl(0.1, 1.15, 1, 14, 0xc2473a, 0, 14.1, 0).ball(0.18, 0xe0b04a, 0, 14.7, 0, 1);
}

/** Moinho: o corpo vai no Bag; as pás são um componente vivo, { object, update }. */
export function windmill(bag) {
  bag.skin(SKIN.torre).cyl(2.32, 2.45, 1.3, 20, 0xa89d88, 0, 0.55, 0).skin(SKIN.reboco).cyl(1.5, 2.25, 5.2, 20, 0xf3ead6, 0, 3.4, 0).skin().cyl(1.62, 1.62, 0.18, 20, 0x7a573b, 0, 5.95, 0).skin(SKIN.telha).cyl(0.1, 1.85, 1.7, 20, 0xa8452f, 0, 6.85, 0).skin().ball(0.16, 0xe0b04a, 0, 7.8, 0, 1);
  bag.skin(SKIN.tabua).box(0.95, 1.7, 0.2, 0x6b3f2a, 0, 0.9, 2.3).skin();
  for (const a of [0.9, -0.9, 2.6]) for (const y of [2.6, 4.4]) bag.box(0.62, 0.8, 0.16, 0xfaf4e4, Math.sin(a) * (2.38 - y * 0.145), y, Math.cos(a) * (2.38 - y * 0.145), 0, a).skin(SKIN.vidro).box(0.44, 0.6, 0.2, 0x3f6374, Math.sin(a) * (2.39 - y * 0.145), y, Math.cos(a) * (2.39 - y * 0.145), 0, a).skin();
  const s = new Bag().cyl(0.2, 0.2, 0.5, 8, 0x3a3a3e, 0, 0, 0, P2);
  for (let i = 0; i < 4; i++) { const a = i * P2, c = Math.cos(a), q = Math.sin(a); s.box(0.12, 4, 0.1, 0x6b4a30, -q * 2, c * 2, 0.1, 0, 0, a).box(0.85, 3, 0.05, 0xf8f0dc, -q * 2.4 + c * 0.45, c * 2.4 + q * 0.45, 0.08, 0, 0, a); }
  const sails = s.mesh(matte);
  sails.position.set(0, 5.9, 2.1);
  return { object: sails, update(dt) { sails.rotation.z -= dt * 0.7; sails.updateMatrixWorld(true); } };
}

/** Castelo em ruína parcial: muralha com quatro torres e uma torre alta. Ocupa 22 x 22. */
export function castle(bag) {
  const stone = 0xb3a68d, light = 0xc9bc9f, dark = 0x8c8069, slate = 0x4d6a62;
  bag.skin(SKIN.pedra).box(21, 6, 21, dark, 0, -2.4, 0).skin().box(17, 0.3, 17, 0x9aa866, 0, 0.7, 0);
  const wall = (x, z, len, ry, h) => {
    const c = Math.cos(ry), s = Math.sin(ry);
    bag.skin(SKIN.pedra).box(len, h, 1.4, stone, x, h / 2, z, 0, ry).skin();
    for (let i = -len / 2 + 0.7; i < len / 2; i += 1.6) bag.box(0.9, 0.8, 1.5, light, x + i * c, h + 0.4, z - i * s, 0, ry);
  };
  wall(0, -9, 16, 0, 4.4); wall(-9, 0, 16, P2, 4.4); wall(9, 3, 10, P2, 4.4); wall(9, -5, 5, P2, 2.6); // trecho caído
  wall(-5.4, 9, 6, 0, 4.4); wall(5.4, 9, 6, 0, 4.4);
  const tower = (x, z, r, h, roof) => {
    bag.skin(SKIN.torre).cyl(r, r * 1.12, h, 18, stone, x, h / 2, z).skin().cyl(r * 1.18, r, 0.8, 14, light, x, h + 0.3, z);
    for (let i = 0; i < 4; i++) bag.skin(SKIN.vitrine).box(0.4, 1.1, 0.4, 0x3b342b, x + Math.cos(i * P2 + 0.4) * r, h * 0.62, z + Math.sin(i * P2 + 0.4) * r, 0, -(i * P2 + 0.4)).skin();
    if (roof) bag.skin(SKIN.telha).cyl(0.05, r * 1.3, r * 1.7, 18, slate, x, h + 0.7 + r * 0.85, z).skin();
    else for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; bag.box(0.7, 0.8, 0.7, light, x + Math.cos(a) * r, h + 1, z + Math.sin(a) * r, 0, -a); }
  };
  tower(-9, -9, 2.1, 7.5, true); tower(9, -9, 2, 4.2, false); tower(-9, 9, 2, 6.6, false); tower(9, 9, 2.1, 7.5, true);
  bag.skin(SKIN.pedra).box(4.8, 6.4, 2.6, stone, 0, 3.2, 9).skin(SKIN.tabua).box(2.4, 3.4, 2.8, 0x5b4634, 0, 1.7, 9).cyl(1.2, 1.2, 2.82, 14, 0x5b4634, 0, 3.4, 9, P2);
  bag.skin(SKIN.pedra).box(7, 7, 6, light, -2.6, 3.5, -3.4).skin().roof(7.6, 2.8, 6.8, slate, -2.6, 7, -3.4);
  tower(3.4, -4, 2.4, 12, true);
  bag.cyl(0.06, 0.06, 3, 6, 0x5b4634, 3.4, 18.2, -4).box(1.9, 1, 0.06, 0xd9a13a, 4.4, 19.1, -4);
}

/** Depósito de locomotivas em leque, com girador. Frente para +z; raio de uns 17. */
export function roundhouse(bag) {
  bag.cyl(16.5, 16.8, 0.5, 40, 0xa2957c, 0, 0.12, 0).cyl(5.4, 5.4, 0.12, 32, 0x6f665a, 0, 0.4, 0).cyl(5.7, 5.7, 0.08, 32, 0xc4b598, 0, 0.39, 0);
  bag.box(2.4, 0.3, 10.4, 0x5d4634, 0, 0.55, 0, 0, 0.3);
  for (const s of [-1, 1]) bag.box(0.12, 0.2, 10.4, 0xa9adb0, s * 0.72 * Math.cos(0.3), 0.8, -s * 0.72 * Math.sin(0.3), 0, 0.3);
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + (i - 3) * 0.36, c = Math.cos(a), s = Math.sin(a), at = (r, o) => [s * r + c * o, c * r - s * o];
    for (const o of [-0.72, 0.72]) { const [x, z] = at(8, o); bag.box(0.12, 0.2, 5.2, 0xa9adb0, x, 0.55, z, 0, a); }
    let [x, z] = at(13.2, 0);
    bag.skin(SKIN.tijolo).box(4.4, 4.2, 6, i % 2 ? 0xb5694b : 0xa95f43, x, 2.2, z, 0, a).skin().roof(5, 1.5, 6.6, 0x55606b, x, 4.2, z, a);
    [x, z] = at(10.18, 0); bag.box(2.6, 3.2, 0.12, 0x26221e, x, 1.9, z, 0, a); { const [lx, lz] = at(9.95, 0); bag.box(0.05, 0.05, 0.4, 0x26302e, lx, 3.95, lz, 0, a).cyl(0.06, 0.2, 0.12, 10, 0x26302e, lx, 3.85, lz).skin(SKIN.lampada).ball(0.11, 0xffe7a0, lx, 3.76, lz, 1).skin(); }
    for (const o of [-1.75, 1.75]) { const [dx, dz] = at(9.7, o); bag.box(0.12, 3.1, 1.2, 0x3d6b62, dx, 1.9, dz, 0, a); }
    [x, z] = at(14.4, 0); bag.cyl(0.35, 0.42, 1.3, 10, 0x3a3a3e, x, 5.9, z);
  }
}
