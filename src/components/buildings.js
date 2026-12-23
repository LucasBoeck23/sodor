// Construções. Cada função desenha na origem atual do Bag: chame bag.at(x, y, z, giro) antes.
import * as T from '../../vendor/three.min.js';
import { Bag, matte } from '../engine/geo.js';
import { SKIN } from '../engine/skins.js';
import { person } from './figures.js';

export { house, barn } from './houses.js';

const P2 = Math.PI / 2;
export function church(bag) {
  bag.skin(SKIN.pedra).box(4.4, 4, 8, 0xd8cdb8, 0, 1.8, 0).roof(4.4, 2.5, 8.02, 0xd8cdb8, 0, 3.78, 0).box(4.8, 0.7, 8.4, 0xa89d88, 0, 0.1, 0).skin().roof(5.4, 2.8, 8.6, 0x55606b, 0, 3.75, 0);
  for (const s of [-1, 1]) for (const zz of [-3.7, -1.6, 0.4, 2.4]) bag.skin(SKIN.pedra).box(0.7, 2.9, 0.55, 0xc6bba4, s * 2.45, 1.3, zz).box(0.4, 0.7, 0.5, 0xc6bba4, s * 2.35, 3, zz).skin();
  for (const s of [-1, 1]) for (const q of [-1, 1]) bag.box(0.36, 7.9, 0.36, 0xe0d6c0, s * 1.4, 3.9, 5 + q * 1.4).cyl(0.02, 0.26, 0.9, 4, 0x4a5560, s * 1.4, 8.3, 5 + q * 1.4, 0, Math.PI / 4);
  for (const [x, z] of [[0, 6.48], [1.48, 5], [-1.48, 5]]) bag.box(x ? 0.1 : 0.8, 1.3, x ? 0.8 : 0.1, 0x3b342b, x, 6.3, z).cyl(0.5, 0.5, 0.1, 16, 0xf7f1e2, x * 1.01, 4.7, z + (x ? 0 : 0.02), x ? 0 : P2, 0, x ? P2 : 0);
  bag.skin(SKIN.pedra).box(2.9, 7.6, 2.9, 0xcabfa8, 0, 3.8, 5).skin(SKIN.telha).cyl(0.04, 2.25, 4.6, 4, 0x4a5560, 0, 9.9, 5, 0, Math.PI / 4).skin().ball(0.2, 0xe0b04a, 0, 12.3, 5, 1);
  for (const s of [-1, 1]) for (const zz of [-2.65, -0.6, 1.4]) bag.box(0.08, 2, 0.95, 0xefe6d0, s * 2.2, 2.2, zz).cyl(0.47, 0.47, 0.08, 12, 0xefe6d0, s * 2.2, 3.2, zz, 0, 0, P2).skin(SKIN.vidro).box(0.1, 1.9, 0.7, 0x35708c, s * 2.22, 2.2, zz).skin().cyl(0.35, 0.35, 0.1, 12, 0xb8573f, s * 2.22, 3.17, zz, 0, 0, P2);
  bag.box(1.2, 2.1, 0.12, 0x6b3f2a, 0, 1.1, 6.48);
}

/** Estação de passageiros. Trilho em x = 0; plataforma e prédio para +x. L = comprimento. */
export function station(bag, r, L) {
  const side = 1;
  bag.skin(SKIN.tijolo).box(4.2, 1.5, L, 0xb08f74, side * 3.75, 0.45, 0).skin().box(4.3, 0.12, L + 0.1, 0xd9cdb6, side * 3.75, 1.2, 0).box(0.3, 0.05, L, 0xf6f1e2, side * 1.85, 1.28, 0);
  // Prédio e marquise
  const bx = side * 7.4;
  bag.skin(SKIN.reboco).box(3.4, 4.2, 13, 0xe9d3a8, bx, 2.1, 0).skin(SKIN.tijolo).box(3.5, 1.3, 13.1, 0x9c5138, bx, 0.8, 0).skin().roof(4.6, 1.9, 14, 0x7f3a2c, bx, 4.18, 0);
  for (const a of [-1, 1]) for (const z of [-6.5, 6.5]) bag.box(0.3, 4.2, 0.3, 0xf6ecd6, bx + a * 1.62, 2.1, z);
  for (const z of [3.2, 5.2]) bag.skin(SKIN.tijolo).box(0.6, 1.5, 0.6, 0x9c5138, bx, 6.3, z).skin().box(0.76, 0.14, 0.76, 0xd9cdb6, bx, 7.1, z);
  bag.skin(SKIN.reboco).box(3.7, 6.2, 3.7, 0xf0dcb4, bx, 3.1, -3.2).skin(SKIN.telha).cyl(0.1, 3.1, 2.5, 4, 0x7f3a2c, bx, 7.4, -3.2, 0, Math.PI / 4).skin().cyl(0.03, 0.05, 1.2, 5, 0x2b2b2e, bx, 9.1, -3.2).ball(0.13, 0xe0b04a, bx, 9.7, -3.2, 1);
  for (const s of [-1, 1]) bag.cyl(0.75, 0.75, 0.1, 20, 0xffffff, bx + s * 1.87, 5.1, -3.2, 0, 0, P2).box(0.14, 0.5, 0.08, 0x222222, bx + s * 1.9, 5.25, -3.2).box(0.14, 0.08, 0.4, 0x222222, bx + s * 1.9, 5.1, -3.05);
  for (const s of [-1, 1]) for (const z of [-5.4, 0, 1.8, 3.6, 5.4]) bag.box(0.1, 1.4, 0.9, 0xfaf5e8, bx + s * 1.72, 2.5, z).skin(SKIN.vidro).box(0.12, 1.2, 0.7, 0x4f6f7d, bx + s * 1.73, 2.5, z).skin().box(0.14, 1.2, 0.06, 0xfaf5e8, bx + s * 1.73, 2.5, z).box(0.3, 0.1, 1.05, 0xfaf5e8, bx + s * 1.78, 1.8, z);
  bag.skin(SKIN.tabua).box(3.4, 0.14, 15, 0x3d6b62, side * 4.2, 4.0, 0, 0, 0, side * 0.09).skin();
  for (let z = -7.5; z < 7.4; z += 0.5) bag.box(0.06, 0.35, 0.26, 0xf4ead0, side * 2.52, 3.72, z);
  for (const z of [-6.8, -2.3, 2.3, 6.8]) bag.cyl(0.08, 0.11, 2.7, 8, 0x2f554e, side * 3, 2.55, z).box(0.9, 0.08, 0.08, 0x2f554e, side * 3.2, 3.55, z, 0, 0, side * 0.6);
  for (const z of [-L / 2 + 2, -10, 10, L / 2 - 2]) bag.cyl(0.05, 0.08, 2.6, 6, 0x2b2b2e, side * 5.4, 2.5, z).box(0.34, 0.42, 0.34, 0xffe9a8, side * 5.4, 3.9, z).cyl(0.02, 0.32, 0.22, 4, 0x2b2b2e, side * 5.4, 4.2, z);
  for (const z of [-8.8, 8.8]) bag.box(0.5, 0.1, 1.8, 0x8a5a38, side * 5.1, 1.7, z).box(0.08, 0.5, 1.8, 0x8a5a38, side * 5.35, 1.95, z).box(0.4, 0.45, 0.1, 0x2b2b2e, side * 5.1, 1.45, z - 0.7).box(0.4, 0.45, 0.1, 0x2b2b2e, side * 5.1, 1.45, z + 0.7);
  for (let i = 0; i < 7; i++) bag.box(0.55 + r() * 0.3, 0.4 + r() * 0.3, 0.6, [0x8a5a38, 0x5d6f4a, 0x9c4a36][i % 3], side * (4.4 + r() * 0.7), 1.5, 11.5 + i * 0.75, 0, r());
  for (let z = -L / 2; z <= L / 2; z += 1.1) if (Math.abs(z) > 7) bag.box(0.12, 1.1, 0.16, 0xfaf5e8, side * 5.8, 1.75, z);
  for (const z of [-L / 4 - 3.4, L / 4 + 3.4]) for (const y of [1.55, 2.05]) bag.box(0.07, 0.1, L / 2 - 7, 0xfaf5e8, side * 5.8, y, z);
  const people = 12;
  for (let i = 0; i < people; i++) person(bag, r, side * (2.6 + r() * 2), 1.26, (r() - 0.5) * L * 0.85);
}

/** Pátio de carga, do lado oposto (-x). */
export function freightYard(bag, r, L) {
  const side = -1;
  bag.skin(SKIN.pedra).box(2.6, 1.3, L * 0.7, 0x9d907a, side * 3.1, 0.4, 0).skin(SKIN.tabua).box(2.7, 0.12, L * 0.7, 0x8a6848, side * 3.1, 1.08, 0).skin();
  const heap = (z, c) => { for (let i = 0; i < 16; i++) bag.ball(0.3 + r() * 0.35, c, side * (3.2 + (r() - 0.5) * 1.5), 1.25 + r() * 0.5, z + (r() - 0.5) * 2.6, 0); };
  heap(-9, 0x232328); heap(-4.5, 0x9b9890);
  bag.cyl(0.05, 1.3, 1.1, 14, 0xe6ca86, side * 3.2, 1.65, 9);
  for (const [n, y] of [[4, 1.35], [3, 1.72], [2, 2.08]]) for (let i = 0; i < n; i++) bag.cyl(0.21, 0.21, 3.4, 8, 0x7a5233, side * 3.2 + (i - (n - 1) / 2) * 0.44, y, 4.5, P2);
  for (const x of [side * -1.75, side * 4.7]) for (const z of [-0.9, 0.9]) bag.box(0.2, 5.6, 0.2, 0xd9a13a, x, 2.7, z);
  bag.box(7.2, 0.4, 0.4, 0xd9a13a, side * 1.5, 5.6, 0.9).box(7.2, 0.4, 0.4, 0xd9a13a, side * 1.5, 5.6, -0.9).box(1, 0.6, 2.2, 0x3b3f45, side * 2.8, 5.95, 0).cyl(0.03, 0.03, 1.9, 5, 0x222222, side * 2.8, 4.7, 0).box(0.3, 0.4, 0.3, 0x222222, side * 2.8, 3.7, 0);
  for (let i = 0; i < 4; i++) person(bag, r, side * 4.1, 1.14, (r() - 0.5) * 18);
}

export function waterTower(bag) {
  for (const i of [-0.7, 0.7]) for (const j of [-0.7, 0.7]) bag.box(0.16, 4.4, 0.16, 0x5b4634, i, 2, j);
  bag.box(1.9, 0.14, 1.9, 0x5b4634, 0, 4.2, 0).skin(SKIN.tabua).cyl(1.05, 1.05, 1.6, 16, 0x9a6b43, 0, 5.05, 0).skin().cyl(1.08, 1.08, 0.1, 16, 0x3a3a3e, 0, 4.6, 0).cyl(1.08, 1.08, 0.1, 16, 0x3a3a3e, 0, 5.5, 0)
  .cyl(0.05, 1.25, 0.7, 16, 0x55606b, 0, 6.2, 0).cyl(0.09, 0.09, 1.3, 8, 0x3a3a3e, -1.2, 4.35, 0, 0, 0, P2 - 0.25);
}

export function lighthouse(bag) {
  bag.skin(SKIN.torre).cyl(3.4, 4, 1.2, 20, 0x9d9484, 0, 0.4, 0).skin();
  bag.skin(SKIN.reboco).box(2.8, 2.2, 2.6, 0xf3ead6, 2.7, 1.9, 0).skin().roof(3.1, 1.2, 3.3, 0x9a3f2d, 2.7, 3, 0, P2).skin(SKIN.tabua).box(0.8, 1.6, 0.1, 0x3d6b62, 2.7, 1.7, 1.33).skin();
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; bag.box(0.05, 0.7, 0.05, 0x2b2b2e, Math.cos(a) * 1.5, 12.5, Math.sin(a) * 1.5); }
  for (let i = 0; i < 4; i++) bag.box(0.12, 0.8, 0.45, 0x35505c, -1.76 + i * 0.18, 3 + i * 2.2, 0);
  for (let i = 0; i < 5; i++) bag.cyl(1.75 - i * 0.18, 1.93 - i * 0.18, 2.2, 18, i % 2 ? 0xf7f1e2 : 0xc2473a, 0, 2.1 + i * 2.2, 0);
  bag.cyl(1.6, 1.6, 0.2, 18, 0x2b2b2e, 0, 12.1, 0).cyl(0.75, 0.75, 1.5, 12, 0xffefae, 0, 12.9, 0).cyl(0.1, 1.15, 1, 14, 0xc2473a, 0, 14.1, 0).ball(0.18, 0xe0b04a, 0, 14.7, 0, 1);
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

/** Placas com o nome da estação, no sistema de coordenadas do quadro f. */
export function sign(scene, f, o, text) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 96;
  const g = c.getContext('2d');
  g.fillStyle = '#f7f1e2'; g.fillRect(0, 0, 512, 96);
  g.strokeStyle = '#7f3a2c'; g.lineWidth = 9; g.strokeRect(8, 8, 496, 80);
  g.fillStyle = '#2b2b2e'; g.font = '700 50px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 256, 51);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new T.MeshLambertMaterial({ map: tex });
  for (const z of [-14.5, 14.5]) for (const s of [0, Math.PI]) {
    const m = new T.Mesh(new T.PlaneGeometry(5.4, 1), mat);
    m.position.set(f.x + f.lx * o + f.dx * z, f.y + 2.9, f.z + f.lz * o + f.dz * z);
    m.rotation.y = f.ry + P2 + s;
    m.translateZ(0.04);
    scene.add(m);
  }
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
    for (let i = 0; i < 4; i++) bag.box(0.4, 1.1, 0.4, 0x3b342b, x + Math.cos(i * P2 + 0.4) * r, h * 0.62, z + Math.sin(i * P2 + 0.4) * r, 0, -(i * P2 + 0.4));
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
    [x, z] = at(10.18, 0); bag.box(2.6, 3.2, 0.12, 0x26221e, x, 1.9, z, 0, a);
    for (const o of [-1.75, 1.75]) { const [dx, dz] = at(9.7, o); bag.box(0.12, 3.1, 1.2, 0x3d6b62, dx, 1.9, dz, 0, a); }
    [x, z] = at(14.4, 0); bag.cyl(0.35, 0.42, 1.3, 10, 0x3a3a3e, x, 5.9, z);
  }
}
