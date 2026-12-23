// Peças comuns a locomotivas e vagões.
import * as T from '../../vendor/three.min.js';
import { Bag } from '../engine/geo.js';

export const BLACK = 0x26262b, STEEL = 0xb9bec2, BRASS = 0xe0b04a, RED = 0xa82a22, P2 = Math.PI / 2;

export function wheels(r, spokes, hub) {
  const b = new Bag().cyl(0.08, 0.08, 1.5, 6, 0x55585c, 0, 0, 0, 0, 0, P2);
  for (const x of [-0.72, 0.72]) {
    b.cyl(r, r, 0.14, 20, STEEL, x, 0, 0, 0, 0, P2).cyl(r * 0.84, r * 0.84, 0.17, 20, hub, x, 0, 0, 0, 0, P2);
    for (let i = 0; i < spokes; i++) b.box(0.19, r * 1.62, 0.07, BLACK, x, 0, 0, Math.PI * i / spokes);
    b.cyl(0.11, 0.11, 0.24, 8, STEEL, x, 0, 0, 0, 0, P2);
  }
  return b.geometry();
}

export function buffers(b, z, dir) {
  b.box(2.2, 0.4, 0.14, RED, 0, 0.92, z);
  for (const x of [-0.7, 0.7])
    b.cyl(0.1, 0.1, 0.3, 8, BLACK, x, 0.92, z + 0.18 * dir, P2).cyl(0.2, 0.2, 0.07, 12, STEEL, x, 0.92, z + 0.33 * dir, P2);
  b.box(0.1, 0.12, 0.34, BLACK, 0, 0.84, z + 0.2 * dir);
}

/** Cria uma malha que projeta e recebe sombra, já presa ao grupo. */
export function part(geometry, group, material) {
  const m = new T.Mesh(geometry, material);
  m.castShadow = m.receiveShadow = true;
  group.add(m);
  return m;
}
