// Estação e pátio de carga. Trilho em x = 0; o Bag já está na origem do quadro da via.
import * as T from '../../vendor/three.min.js';
import { rng, ring } from '../engine/geo.js';
import { SKIN } from '../engine/skins.js';
import { person, suitcase } from './figures.js';
import { bench, crate, barrel, blooms, planter, platformLamp, luggageCart, poster, lattice, hook } from './furniture.js';

const P2 = Math.PI / 2, WHITE = 0xfaf5e8, GREEN = 0x3d6b62, DEEP = 0x2f554e, BRICK = 0x9c5138, ROOF = 0x7f3a2c, STONE = 0xd9cdb6, GOLD = 0xe0b04a, IRON = 0x26302e;
const FLOOR = 1.26, SIGN = { at: 11.2, out: 5.2 }; // altura da plataforma; onde ficam as placas com o nome

/** Relógio de parede virado para +z, marcando 10h10. */
function clockFace(b, x, y, z, r) {
  b.cyl(r * 1.1, r * 1.1, 0.12, 28, DEEP, x, y, z, P2).cyl(r, r, 0.14, 28, 0xfffaf0, x, y, z, P2).add(ring(r * 1.03, r * 0.075, Math.PI * 2, 28), GOLD, x, y, z + 0.07);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, q = i % 3 ? 0.1 : 0.2; b.box(r * 0.06, r * q, 0.02, IRON, x + Math.sin(a) * r * (0.9 - q / 2), y + Math.cos(a) * r * (0.9 - q / 2), z + 0.075, 0, 0, -a); }
  for (const [a, l, w] of [[-0.96, 0.5, 0.1], [1.05, 0.72, 0.07]]) b.box(r * w, r * l, 0.02, IRON, x + Math.sin(a) * r * l * 0.42, y + Math.cos(a) * r * l * 0.42, z + 0.09, 0, 0, -a);
  return b.cyl(r * 0.09, r * 0.09, 0.05, 10, GOLD, x, y, z + 0.09, P2);
}
/** Janela em arco na parede z. shutters = venezianas; own = floreira com esse sorteio. */
function arched(b, x, y, z, { w = 0.84, h = 1.3, shutters = false, own } = {}) {
  b.box(w, h, 0.1, WHITE, x, y, z).cyl(w / 2, w / 2, 0.1, 16, WHITE, x, y + h / 2, z, P2).skin(SKIN.vitrine).box(w - 0.18, h - 0.12, 0.13, 0x4f6f7d, x, y, z).cyl(w / 2 - 0.09, w / 2 - 0.09, 0.13, 16, 0x4f6f7d, x, y + h / 2, z, P2).skin();
  b.box(0.05, h + w * 0.42, 0.16, WHITE, x, y + w * 0.2, z).box(w - 0.1, 0.05, 0.16, WHITE, x, y + h / 2, z).box(w - 0.1, 0.05, 0.16, WHITE, x, y, z).box(w + 0.2, 0.1, 0.3, STONE, x, y - h / 2 - 0.03, z + 0.07).box(0.16, 0.22, 0.17, STONE, x, y + h / 2 + w / 2 + 0.03, z);
  if (shutters) for (const s of [-1, 1]) { const q = x + s * (w / 2 + 0.17); b.box(0.28, h, 0.09, GREEN, q, y, z + 0.02); for (let i = 0; i < 6; i++) b.box(0.21, 0.04, 0.12, DEEP, q, y + h * (i / 5 - 0.5) * 0.8, z + 0.02); }
  if (own) { b.box(w + 0.1, 0.2, 0.24, 0x8a5b38, x, y - h / 2 - 0.02, z + 0.24); blooms(b, own, w + 0.05, 0.22, x, y - h / 2 + 0.1, z + 0.24); }
  return b;
}
/** Porta dupla com bandeira em leque; y = soleira. */
function doors(b, x, y, z, w = 1.35) {
  b.box(w + 0.24, 2.05, 0.12, WHITE, x, y + 1.02, z).cyl(w / 2 + 0.12, w / 2 + 0.12, 0.12, 20, WHITE, x, y + 2.05, z, P2).skin(SKIN.vitrine).cyl(w / 2 - 0.02, w / 2 - 0.02, 0.15, 20, 0x4f6f7d, x, y + 2.05, z, P2).skin();
  for (const a of [-0.8, 0, 0.8]) b.box(0.05, w / 2, 0.18, WHITE, x + Math.sin(a) * w / 4, y + 2.05 + Math.cos(a) * w / 4, z, 0, 0, -a);
  for (const s of [-1, 1]) {
    const q = x + s * w / 4;
    b.box(w / 2 - 0.03, 1.98, 0.17, GREEN, q, y + 1, z).box(w / 2 - 0.2, 0.62, 0.19, DEEP, q, y + 0.45, z).skin(SKIN.vitrine).box(w / 2 - 0.2, 0.86, 0.19, 0x4f6f7d, q, y + 1.36, z).skin().ball(0.05, GOLD, x + s * 0.08, y + 0.92, z + 0.11, 1);
  }
  return b.box(w + 0.24, 0.09, 0.19, WHITE, x, y + 2.03, z).box(w + 0.5, 0.08, 0.5, STONE, x, y + 0.02, z + 0.15);
}

/** Estação de passageiros: plataforma e prédio para +x. L = comprimento. */
export function station(bag, r, L) {
  const own = rng(1 + (r() * 1e6 | 0)), H = L / 2, bx = 7.4, tz = -3.2;
  for (let i = 0; i < 75; i++) r(); // gasta os mesmos sorteios de sempre: mexer aqui mudaria casas e árvores do mapa todo
  // ---------- Plataforma
  bag.skin(SKIN.tijolo).box(4.2, 1.5, L, 0xb08f74, 3.75, 0.45, 0).skin(SKIN.pedra).box(4.2, 0.12, L, 0xe6dcc6, 3.75, 1.2, 0).skin().box(0.42, 0.15, L + 0.06, 0xf1ead9, 1.8, 1.2, 0).box(0.15, 0.02, L, 0xe3b23c, 2.2, 1.268, 0);
  for (const s of [-1, 1]) bag.box(4.3, 0.15, 0.24, 0xf1ead9, 3.75, 1.2, s * (H - 0.06));
  for (let z = -H + 1.2; z < H; z += 2.4) bag.box(0.12, 1.2, 0.34, 0xc9b79c, 1.66, 0.5, z);
  // ---------- Prédio: duas alas e a torre
  bag.skin(SKIN.reboco).box(3.4, 4.2, 13, 0xeed9ae, bx, 2.1, 0).roof(4.14, 1.71, 14.06, 0xeed9ae, bx, 4.19, 0).skin(SKIN.tijolo).box(3.52, 1.5, 13.12, BRICK, bx, 0.75, 0).skin().box(3.6, 0.1, 13.2, STONE, bx, 1.54, 0);
  bag.roof(4.6, 1.9, 14, ROOF, bx, 4.18, 0).box(0.24, 0.12, 14.1, 0x5e2a20, bx, 6.08, 0);
  for (let z = -6.8; z < 7; z += 0.68) if (Math.abs(z - tz) > 1.9) bag.ball(0.09, 0x5e2a20, bx, 6.15, z, 0);
  for (const a of [-1, 1]) for (const z of [-6.5, 6.5]) bag.box(0.3, 4.2, 0.3, WHITE, bx + a * 1.62, 2.1, z);
  const slope = Math.atan(1.9 / 2.3);
  for (const q of [-1, 1]) {
    for (const a of [-1, 1]) bag.box(3.05, 0.2, 0.1, WHITE, bx + a * 1.17, 5.12, q * 7.04, 0, 0, -a * slope);
    bag.box(0.12, 1.1, 0.12, WHITE, bx, 6.0, q * 7.04).ball(0.11, GOLD, bx, 6.6, q * 7.04, 1).cyl(0.42, 0.42, 0.08, 18, WHITE, bx, 4.85, q * 7.04, P2).skin(SKIN.vitrine).cyl(0.32, 0.32, 0.1, 18, 0x4f6f7d, bx, 4.85, q * 7.04, P2).skin().box(0.05, 0.64, 0.12, WHITE, bx, 4.85, q * 7.04).box(0.64, 0.05, 0.12, WHITE, bx, 4.85, q * 7.04);
    bag.inside(bx, 0, q * 6.5, q > 0 ? 0 : Math.PI, 1, b => arched(b, 0, 2.6, 0.03, { shutters: true, own }));
  }
  for (const z of [3.2, 5.2]) {
    bag.skin(SKIN.tijolo).box(0.62, 1.5, 0.62, BRICK, bx, 6.2, z).skin().box(0.74, 0.1, 0.74, STONE, bx, 6.65, z).box(0.8, 0.14, 0.8, STONE, bx, 6.98, z);
    for (const q of [-0.16, 0.16]) bag.cyl(0.09, 0.12, 0.34, 10, 0xb5613f, bx, 7.2, z + q);
  }
  // Torre
  bag.skin(SKIN.reboco).box(3.7, 6.2, 3.7, 0xf3e1ba, bx, 3.1, tz).skin(SKIN.tijolo).box(3.82, 1.5, 3.82, BRICK, bx, 0.75, tz).skin().box(3.9, 0.1, 3.9, STONE, bx, 1.54, tz).box(3.86, 0.14, 3.86, WHITE, bx, 4.02, tz).box(4.05, 0.16, 4.05, WHITE, bx, 6.02, tz).box(4.3, 0.12, 4.3, WHITE, bx, 6.15, tz);
  for (const a of [-1, 1]) for (const q of [-1, 1]) {
    for (let i = 0; i < 8; i++) { const w = i % 2 ? 0.42 : 0.62; bag.box(w, 0.42, w, STONE, bx + a * (1.89 - w / 2), 1.86 + i * 0.52, tz + q * (1.89 - w / 2)); }
  }
  bag.skin(SKIN.telha).cyl(0.1, 3.15, 2.5, 4, ROOF, bx, 7.45, tz, 0, Math.PI / 4).skin().cyl(0.1, 0.24, 0.3, 8, GOLD, bx, 8.72, tz).cyl(0.03, 0.04, 1.2, 6, IRON, bx, 9.3, tz).ball(0.12, GOLD, bx, 9.05, tz, 1);
  bag.box(0.04, 0.04, 1.3, IRON, bx, 9.55, tz).cyl(0.01, 0.12, 0.24, 4, GOLD, bx, 9.55, tz + 0.75, P2); // cata-vento: uma locomotiva
  bag.cyl(0.11, 0.11, 0.42, 10, GOLD, bx, 9.78, tz + 0.12, P2).box(0.2, 0.32, 0.24, GOLD, bx, 9.8, tz - 0.2).cyl(0.06, 0.04, 0.16, 8, GOLD, bx, 9.94, tz + 0.24).cyl(0.07, 0.07, 0.08, 8, GOLD, bx, 9.63, tz + 0.2, 0, 0, P2).cyl(0.07, 0.07, 0.08, 8, GOLD, bx, 9.63, tz - 0.15, 0, 0, P2);

  // Fachada da plataforma, vista de frente: +x local corre com a via
  bag.inside(bx, 0, 0, -P2, 1, b => {
    clockFace(b, tz, 5.24, 1.87, 0.61); // o único relógio, voltado para quem espera o trem
    doors(b, tz, FLOOR, 1.88, 1.5);
    doors(b, 1.9, FLOOR, 1.72, 1.1);
    arched(b, -0.35, 2.65, 1.72, { own }); arched(b, 3.75, 2.65, 1.72, { shutters: true, own }); arched(b, 5.5, 2.65, 1.72, { shutters: true, own }); arched(b, -5.78, 2.65, 1.72, { own });
    poster(b, tz - 1.25, 2.5, 1.9, 0); poster(b, tz + 1.25, 2.5, 1.9, 1);
    b.box(0.05, 0.05, 0.3, IRON, 0.72, 3.5, 1.85).cyl(0.06, 0.16, 0.2, 12, GOLD, 0.72, 3.34, 1.98).ball(0.04, IRON, 0.72, 3.23, 1.98, 0); // sino
  });
  // Fachada da rua
  bag.inside(bx, 0, 0, P2, 1, b => {
    doors(b, -tz, FLOOR, 1.88, 1.5);
    for (let i = 0; i < 4; i++) b.skin(SKIN.pedra).box(2.6, 0.32, 0.34 * (4 - i), 0xcfc3ab, -tz, 0.14 + i * 0.32, 1.88 + 0.17 * (4 - i)).skin();
    for (const s of [-1, 1]) {
      b.box(0.24, 1.1, 1.5, STONE, -tz + s * 1.4, 0.55, 2.62); planter(b, own, -tz + s * 1.4, 1.1, 3.15, 0.6);
      b.box(0.05, 0.05, 0.24, IRON, -tz + s * 1.15, 3.1, 1.98).skin(SKIN.lampada).cyl(0.11, 0.07, 0.24, 6, 0xffe7a0, -tz + s * 1.15, 2.92, 2.08).skin().cyl(0.02, 0.15, 0.1, 6, IRON, -tz + s * 1.15, 3.09, 2.08);
    }
    b.skin(SKIN.telha).box(2.7, 0.1, 1.2, ROOF, -tz, 4.05, 2.35, 0.4).skin(); // beiral da entrada
    for (const s of [-1, 1]) b.box(0.09, 0.09, 1.1, WHITE, -tz + s * 1.2, 3.72, 2.25, -0.75);
    arched(b, -tz, 5.0, 1.87, { w: 0.9, h: 0.7 });
    for (const x of [-0.05, -1.85, -3.65, -5.45]) arched(b, x, 2.65, 1.72, { shutters: true, own });
    arched(b, 5.78, 2.65, 1.72, { own });
    for (const x of [-0.95, -2.75, -4.55]) blooms(b, own, 1.1, 0.5, x, 0.1, 2.05);
  });

  // ---------- Marquise de ferro e madeira
  bag.skin(SKIN.tabua).box(3.4, 0.12, 15, GREEN, 4.2, 4.0, 0, 0, 0, 0.09).skin();
  for (let z = -7.5; z <= 7.5; z += 1.5) bag.box(3.42, 0.08, 0.1, DEEP, 4.2, 4.07, z, 0, 0, 0.09);
  bag.box(0.12, 0.16, 15.1, WHITE, 2.5, 3.85, 0).cyl(0.07, 0.07, 15.1, 8, DEEP, 2.42, 3.96, 0, P2);
  for (let i = 0; i < 38; i++) bag.cyl(0.19, 0.19, 0.05, 12, i % 2 ? GREEN : WHITE, 2.5, 3.77, -7.3 + i * 0.3946, 0, 0, P2);
  for (const z of [-6.8, -2.3, 2.3, 6.8]) {
    bag.cyl(0.14, 0.18, 0.3, 10, DEEP, 3, FLOOR + 0.15, z).cyl(0.075, 0.1, 2.3, 10, DEEP, 3, 2.6, z).cyl(0.17, 0.09, 0.16, 10, DEEP, 3, 3.72, z).cyl(0.11, 0.11, 0.05, 10, GOLD, 3, 1.75, z).cyl(0.11, 0.11, 0.05, 10, GOLD, 3, 3.3, z);
    for (const s of [-1, 1]) bag.add(ring(0.5, 0.035, P2, 8), DEEP, 3 + s * 0.5, 3.3, z, 0, s > 0 ? Math.PI : 0).add(ring(0.12, 0.025), GOLD, 3 + s * 0.2, 3.62, z).add(ring(0.5, 0.035, P2, 8), DEEP, 3, 3.3, z + s * 0.5, 0, s * P2);
    bag.box(2.9, 0.09, 0.09, DEEP, 4.3, 3.93, z, 0, 0, 0.09);
  }
  for (const z of [-4.6, 0, 4.6]) bag.cyl(0.015, 0.015, 0.3, 4, IRON, 3.9, 3.8, z).cyl(0.07, 0.24, 0.14, 12, DEEP, 3.9, 3.6, z).skin(SKIN.lampada).ball(0.12, 0xffe7a0, 3.9, 3.5, z, 1).skin(); // pendentes
  // ---------- Cerca, placas, luminárias e mobília
  for (let z = -H + 0.15; z <= H; z += 0.62) if (Math.abs(z) > 6.8) bag.box(0.07, 0.85, 0.14, WHITE, 5.75, 1.68, z).cyl(0, 0.1, 0.12, 4, WHITE, 5.75, 2.16, z, 0, Math.PI / 4);
  for (const s of [-1, 1]) {
    for (const y of [1.5, 1.9]) bag.box(0.05, 0.09, H - 6.7, WHITE, 5.8, y, s * (H + 6.7) / 2);
    const z = s * SIGN.at;
    bag.box(0.06, 1.2, 5.6, DEEP, SIGN.out, 2.9, z); // moldura da placa com o nome (ver sign)
    for (const q of [-2.7, 2.7]) bag.cyl(0.07, 0.09, 2.4, 8, DEEP, SIGN.out, 2.4, z + q).ball(0.11, GOLD, SIGN.out, 3.66, z + q, 1);
    bench(bag, 4.75, FLOOR, z, -P2, 2.2);
    planter(bag, own, 4.8, FLOOR, z - s * 1.75, 0.85); planter(bag, own, 5.0, FLOOR, z + s * 1.7, 0.85);
    platformLamp(bag, own, 4.4, FLOOR, s * 7.95, -P2); platformLamp(bag, own, 4.2, FLOOR, s * (H - 0.5), -P2);
  }
  bench(bag, 5.1, FLOOR, 0.35, -P2, 1.7); bench(bag, 5.1, FLOOR, 4.6, -P2, 2);
  luggageCart(bag, 3.3, FLOOR, -11, Math.PI + 0.2); // do lado de lá fica a caixa d'água
  suitcase(bag, 4.9, FLOOR + 0.22, 6.3, 0x8a5a38, 0.6); suitcase(bag, 4.62, FLOOR + 0.18, 6.35, 0x6f4a63, 0.5); suitcase(bag, 4.9, FLOOR + 0.56, 6.3, 0x4f6f7d, 0.42);
  crate(bag, 3.6, FLOOR, H - 1.7, 0.62, 0.2); crate(bag, 4.25, FLOOR, H - 1.5, 0.5, -0.3); crate(bag, 3.65, FLOOR + 0.62, H - 1.72, 0.42, 0.6); barrel(bag, 3.0, FLOOR, H - 1.4, 0.75);

  // ---------- Gente: quem espera olha para o trilho; o resto conversa
  const face = -P2, put = (x, z, turn, more = {}) => person(bag, own, x, FLOOR, z, { turn, ...more });
  put(2.75, -4.6, face, { role: 'chefe', pose: 'parado' }); put(3.45, -9.75, Math.PI + 0.2, { role: 'carregador', pose: 'parado' });
  for (const [x, z] of [[5.1, 0.0], [5.1, 5.1], [4.75, 11.6], [4.75, -10.7]]) put(x - 0.03, z, face, { pose: 'sentado', role: own() < 0.5 ? 'mulher' : 'homem' });
  put(5.07, 4.3, face, { pose: 'sentado', role: 'crianca' });
  put(3.7, -8.9, 0.3, { role: 'mulher', pose: 'parado' }); put(3.85, -8.1, Math.PI + 0.3, { role: 'homem', pose: 'acenando' }); // conversa
  put(3.2, 1.3, face + 0.2, { role: 'mulher', pose: 'parado' }); put(3.05, 1.75, face, { role: 'crianca', pose: 'acenando' });
  put(3.4, -13.1, face, { pose: 'lendo', role: 'homem' }); put(3.7, 3.1, face - 0.4); put(4.0, -0.9, 1.2, { pose: 'lendo' });
}

/** Pátio de carga, do lado oposto (-x). */
export function freightYard(bag, r, L) {
  const S = L * 0.7, side = -1, YELLOW = 0xd9a13a, top = 1.14;
  bag.skin(SKIN.pedra).box(2.6, 1.3, S, 0x9d907a, -3.1, 0.4, 0).skin(SKIN.tabua).box(2.7, 0.12, S, 0x8a6848, -3.1, 1.08, 0).skin();
  for (const x of [-1.78, -4.42]) bag.box(0.1, 0.2, S + 0.04, 0x5b4634, x, 1.04, 0);
  const heap = (z, c) => {
    for (let i = 0; i < 16; i++) bag.ball(0.3 + r() * 0.35, c, side * (3.2 + (r() - 0.5) * 1.5), 1.25 + r() * 0.5, z + (r() - 0.5) * 2.6, 0);
    for (const q of [-1, 1]) for (let i = 0; i < 3; i++) bag.box(2.5, 0.2, 0.1, i % 2 ? 0x8d6b4a : 0x7d5d40, -3.15, top + 0.12 + i * 0.22, z + q * 2.05); // baia de tábuas
    for (let i = 0; i < 3; i++) bag.box(0.1, 0.2, 4.2, i % 2 ? 0x7d5d40 : 0x8d6b4a, -4.36, top + 0.12 + i * 0.22, z);
    for (const q of [-1, 1]) for (const x of [-1.95, -4.36]) bag.box(0.16, 0.8, 0.18, 0x5b4634, x, top + 0.4, z + q * 2.05);
  };
  heap(-9, 0x232328); heap(-4.5, 0x9b9890);
  bag.cyl(0.05, 1.2, 0.85, 18, 0xe6ca86, -3.2, 1.55, 9).cyl(0.02, 0.6, 0.5, 14, 0xe6ca86, -3.0, 1.38, 7.9).box(0.05, 1.1, 0.05, 0x8a5b38, -3.5, 2.0, 8.6, 0.35).box(0.26, 0.32, 0.03, 0x77797d, -3.5, 1.5, 8.4, 0.35); // areia e pá
  for (const [n, y] of [[4, 1.35], [3, 1.72], [2, 2.08]]) for (let i = 0; i < n; i++) { const x = -3.2 + (i - (n - 1) / 2) * 0.44; bag.cyl(0.21, 0.21, 3.4, 10, 0x7a5233, x, y, 4.5, P2).cyl(0.165, 0.165, 3.42, 10, 0xd3a468, x, y, 4.5, P2).cyl(0.08, 0.08, 3.44, 8, 0xb07f48, x, y, 4.5, P2); }
  for (const z of [3.4, 5.6]) for (const s of [-1, 1]) bag.box(0.1, 1.0, 0.12, 0x5b4634, -3.2 + s * 1.0, top + 0.5, z);
  // Pórtico
  for (const x of [1.75, -4.7]) {
    for (const z of [-0.9, 0.9]) bag.box(0.22, 5.6, 0.22, YELLOW, x, 2.7, z).box(0.5, 0.35, 0.5, 0x8f8877, x, 0.05, z).box(0.36, 0.1, 0.36, 0x3b3f45, x, 0.28, z);
    for (const [y, t] of [[1.5, 0.75], [3.6, -0.75]]) bag.box(0.09, 0.09, 2.45, YELLOW, x, y, 0, t);
    bag.box(0.14, 0.14, 1.8, YELLOW, x, 2.55, 0).box(0.14, 0.14, 1.8, YELLOW, x, 4.7, 0);
  }
  for (const z of [-0.9, 0.9]) { bag.box(7.2, 0.4, 0.3, YELLOW, -1.5, 5.6, z).box(7.3, 0.06, 0.4, 0xb9842a, -1.5, 5.82, z); for (const [x, t] of [[1.3, 0.8], [-4.25, -0.8]]) bag.box(0.12, 1.1, 0.12, YELLOW, x, 5.1, z, 0, 0, t); }
  bag.box(1, 0.5, 2.2, 0x3b3f45, -2.8, 6.1, 0).cyl(0.26, 0.26, 1.2, 14, 0x77797d, -2.8, 6.42, 0, P2).box(0.6, 0.5, 0.4, 0xb8402f, -2.8, 6.5, 0.85);
  for (const x of [-3.15, -2.45]) for (const z of [-0.9, 0.9]) bag.cyl(0.14, 0.14, 0.1, 12, 0x26262b, x, 5.92, z, P2);
  hook(bag, -2.8, 5.85, 0, 2.3);
  crate(bag, -3.7, top, 1.5, 0.8, 0.1); crate(bag, -2.75, top, 1.7, 0.65, -0.25); crate(bag, -3.65, top + 0.8, 1.5, 0.55, 0.4);
  for (const [x, z] of [[-3.8, -1.5], [-3.1, -1.75], [-3.75, -0.75]]) barrel(bag, x, top, z, 0.85);
  for (let i = 0; i < 4; i++) { // 3 sorteios por pessoa: posição e aparência
    const z = [-2.05, 0.4, 2.55, 6.75][i]; r();
    person(bag, r, i % 2 ? -2.3 : -2.5, top, z, { turn: [2.2, -1.2, 1.4, 0.5][i], role: i === 1 ? 'chefe' : 'carregador', pose: i === 1 ? 'acenando' : 'parado' });
  }
}

/** Placas com o nome da estação, no sistema de coordenadas do quadro f. A moldura é desenhada em station. */
export function sign(scene, f, text) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 96;
  const g = c.getContext('2d');
  g.fillStyle = '#f7f1e2'; g.fillRect(0, 0, 512, 96);
  g.strokeStyle = '#7f3a2c'; g.lineWidth = 7; g.strokeRect(8, 8, 496, 80);
  g.lineWidth = 2; g.strokeRect(17, 17, 478, 62);
  g.fillStyle = '#2b2b2e'; g.font = '700 46px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 256, 51, 460);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new T.MeshLambertMaterial({ map: tex }), o = SIGN.out;
  for (const z of [-SIGN.at, SIGN.at]) for (const s of [0, Math.PI]) {
    const m = new T.Mesh(new T.PlaneGeometry(5.4, 1), mat);
    m.position.set(f.x + f.lx * o + f.dx * z, f.y + 2.9, f.z + f.lz * o + f.dz * z);
    m.rotation.y = f.ry + P2 + s;
    m.translateZ(0.04);
    scene.add(m);
  }
}
