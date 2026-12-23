// Pessoas e bichos de brinquedo.
const CLOTHES = [0x3f6fa3, 0xc2473a, 0xd9a13a, 0x5b8a57, 0x8a5b91], HAIR = [0x33333a, 0x6b4630, 0xd8c08c];

/** Pino de madeira pintado, em coordenadas locais do Bag. */
export function person(bag, r, x = 0, y = 0, z = 0) {
  bag.cyl(0.13, 0.24, 0.75, 10, CLOTHES[r() * 5 | 0], x, y + 0.38, z).ball(0.18, 0xeec39a, x, y + 0.88, z, 1)
    .cyl(0.13, 0.2, 0.14, 8, HAIR[r() * 3 | 0], x, y + 1.04, z);
}

export function sheep(bag) {
  bag.ball(0.42, 0xf7f3e8, 0, 0.62, 0, 1).ball(0.36, 0xf7f3e8, 0, 0.66, 0.35, 1).ball(0.2, 0x2f2c2b, 0, 0.8, 0.75, 1);
  for (const a of [-0.2, 0.2]) for (const b of [-0.1, 0.4]) bag.box(0.08, 0.4, 0.08, 0x2f2c2b, a, 0.2, b);
}
