// Peças comuns a locomotivas e vagões.
import * as T from '../../vendor/three.min.js';
import { Bag } from '../engine/geo.js';
import { FINISH } from '../engine/enamel.js';
import { face, frame } from './ornaments.js';

export const BLACK = 0x26262b, STEEL = 0xb9bec2, BRASS = 0xe0b04a, RED = 0xa82a22, P2 = Math.PI / 2;

/** weight = contrapeso das rodas motrizes. */
export function wheels(r, spokes, hub, weight = false) {
  const b = new Bag().skin(FINISH.metal).cyl(0.08, 0.08, 1.5, 6, 0x55585c, 0, 0, 0, 0, 0, P2);
  const line = new T.TorusGeometry(r * 0.77, 0.017, 4, 24).rotateY(P2);
  const block = weight && new T.CylinderGeometry(r * 0.8, r * 0.8, 0.21, 8, 1, false, -0.65, 1.3).rotateZ(P2);
  for (const x of [-0.72, 0.72]) {
    b.skin(FINISH.metal).cyl(r, r, 0.14, 24, STEEL, x, 0, 0, 0, 0, P2);
    b.skin(FINISH.tinta).cyl(r * 0.86, r * 0.86, 0.165, 24, BLACK, x, 0, 0, 0, 0, P2).cyl(r * 0.8, r * 0.8, 0.17, 24, hub, x, 0, 0, 0, 0, P2);
    for (let i = 0; i < spokes; i++) b.box(0.195, r * 1.56, 0.075, BLACK, x, 0, 0, Math.PI * i / spokes);
    if (block) b.add(block, hub, x, 0, 0);
    b.skin(FINISH.metal);
    for (const s of [-1, 1]) b.add(line, BRASS, x + s * 0.088, 0, 0);
    b.cyl(0.13, 0.13, 0.22, 12, STEEL, x, 0, 0, 0, 0, P2).cyl(0.07, 0.07, 0.26, 8, BRASS, x, 0, 0, 0, 0, P2);
  }
  return b.geometry();
}

export function buffers(b, z, dir) {
  const face1 = face(0, 0.92, z + 0.07 * dir, dir > 0 ? 'front' : 'back');
  b.skin(FINISH.tinta).box(2.2, 0.4, 0.14, RED, 0, 0.92, z);
  b.skin(FINISH.metal);
  frame(b, face1, 2.08, 0.3, BRASS, { r: 0.05, line: 0.022 });
  for (const x of [-0.7, 0.7]) {
    b.skin(FINISH.tinta).cyl(0.15, 0.17, 0.08, 10, BLACK, x, 0.92, z + 0.1 * dir, P2).cyl(0.1, 0.1, 0.3, 10, BLACK, x, 0.92, z + 0.18 * dir, P2);
    b.skin(FINISH.metal).cyl(0.2, 0.2, 0.06, 16, STEEL, x, 0.92, z + 0.33 * dir, P2).cyl(0.13, 0.13, 0.02, 12, 0xd9dde0, x, 0.92, z + 0.365 * dir, P2);
    for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.box(0.05, 0.05, 0.05, BRASS, x + u * 0.17, 0.92 + v * 0.13, z + 0.08 * dir);
  }
  b.skin(FINISH.metal).box(0.1, 0.12, 0.34, 0x4a4b50, 0, 0.84, z + 0.2 * dir);
  const link = new T.TorusGeometry(0.075, 0.02, 4, 10).scale(0.75, 1.25, 1);
  for (let i = 0; i < 2; i++) b.add(link, 0x77797d, 0, 0.72 - i * 0.15, z + 0.3 * dir, 0, i * P2, 0);
  b.skin();
}

/** Cria uma malha já presa ao grupo. engine/crowd.js tem uma versão que desenha peças iguais juntas. */
export function part(geometry, group, material, { cast = true, receive = true } = {}) {
  const m = new T.Mesh(geometry, material);
  m.castShadow = cast; m.receiveShadow = receive;
  group.add(m);
  return m;
}
