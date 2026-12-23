// Pessoas e bichos de brinquedo: bonecos de madeira torneada e pintada, com braços e pernas de encaixe.
import { rng, ring } from '../engine/geo.js';

const P2 = Math.PI / 2, SKINS = [0xf0c8a0, 0xe0aa7c, 0xb87a4e, 0x7d4f33], HAIR = [0x2d2a2c, 0x5e3b26, 0x8c5a30, 0xd9b566, 0xb9b4ac];
const COATS = [0x35649a, 0xb8402f, 0xd39a32, 0x4f7f50, 0x7c4f86, 0x2f7f7d, 0xc9693a], TROUSERS = [0x3b4252, 0x6a4a34, 0x51545a, 0x2f4a43], DARK = 0x26262b, GOLD = 0xe0b04a;

/** Braço ou perna: sai de (x, y, z) e aponta para baixo; swing leva para a frente, out abre para o lado. */
function limb(b, r, len, hex, x, y, z, swing = 0, out = 0) {
  const d = [Math.sin(out), -Math.cos(out) * Math.cos(swing), Math.cos(out) * Math.sin(swing)];
  b.cyl(r, r * 0.86, len, 8, hex, x + d[0] * len / 2, y + d[1] * len / 2, z + d[2] * len / 2, -swing, 0, out);
  return [x + d[0] * len, y + d[1] * len, z + d[2] * len];
}

/**
 * Boneco de 1,1 de altura, em coordenadas locais do Bag, olhando para +z.
 * Sorteia sempre 2 números de r, para enfeitar a pessoa sem mudar o resto do mapa.
 * turn = giro; pose = 'parado', 'sentado', 'acenando' ou 'lendo'; role = 'chefe', 'carregador', 'marujo', 'crianca'; scale = tamanho.
 */
export function person(bag, r, x = 0, y = 0, z = 0, { turn, pose, role, scale = 1 } = {}) {
  const own = rng(1 + (r() * 1e6 | 0)), spin = r() * Math.PI * 2, pick = list => list[own() * list.length | 0];
  const kind = role ?? pick(['homem', 'mulher', 'homem', 'mulher', 'mulher', 'homem', 'crianca']);
  const how = pose ?? pick(['parado', 'parado', 'parado', 'acenando', 'lendo']);
  const skin = pick(SKINS), hair = pick(HAIR), coat = { chefe: 0x27375c, carregador: 0x3d6b62, marujo: 0xf2ead8 }[kind] ?? pick(COATS);
  const trousers = { chefe: 0x27375c, marujo: 0x35507a }[kind] ?? pick(TROUSERS), accent = pick(COATS), dress = kind === 'mulher' && how !== 'sentado' && own() < 0.7;
  return bag.inside(x, y, z, turn ?? spin, scale * (kind === 'crianca' ? 0.72 : 1), b => {
    // Pernas e sapatos
    for (const s of [-1, 1]) {
      let foot;
      if (how === 'sentado') { const knee = limb(b, 0.068, 0.2, trousers, s * 0.08, 0.37, 0, P2); b.ball(0.066, trousers, ...knee, 1); foot = limb(b, 0.06, 0.28, trousers, ...knee); }
      else foot = limb(b, 0.068, dress ? 0.2 : 0.32, trousers, s * 0.08, dress ? 0.24 : 0.36, 0);
      b.box(0.1, 0.07, 0.18, DARK, foot[0], foot[1] + 0.0, foot[2] + 0.035);
    }
    // Tronco: ombros arredondados e cintura
    if (dress) b.cyl(0.115, 0.23, 0.34, 14, coat, 0, 0.36, 0).cyl(0.232, 0.232, 0.03, 14, accent, 0, 0.2, 0);
    b.cyl(0.15, how === 'sentado' ? 0.16 : 0.135, 0.3, 14, coat, 0, 0.52, 0).ball(0.15, coat, 0, 0.665, 0, 2).cyl(0.141, 0.141, 0.035, 14, kind === 'marujo' ? 0x35507a : dress ? accent : 0x4a3424, 0, 0.41, 0);
    b.cyl(0.075, 0.095, 0.05, 10, kind === 'marujo' ? 0x35507a : kind === 'chefe' ? 0xf7f1e2 : accent, 0, 0.8, 0);
    if (kind === 'marujo') for (const h of [0.49, 0.57]) b.cyl(0.149, 0.146, 0.026, 14, 0x35507a, 0, h, 0);
    else if (!dress) for (const h of [0.49, 0.56, 0.63]) b.ball(0.017, kind === 'chefe' ? GOLD : 0xf4ead0, 0, h, 0.148, 0);
    // Braços e mãos
    const swing = { sentado: [0.95, 0.95], lendo: [1.15, 1.15], acenando: [0.1, 2.75], parado: [0.15, -0.1] }[how];
    const hands = [-1, 1].map((s, i) => limb(b, 0.05, 0.27, coat, s * 0.165, 0.7, 0, swing[i], s * (how === 'lendo' ? -0.25 : how === 'acenando' && i ? 0.3 : 0.2)));
    for (const h of hands) b.ball(0.052, skin, ...h, 1);
    if (how === 'lendo') b.box(0.3, 0.22, 0.015, 0xf7f1e2, 0, 0.66, 0.29, -0.5).box(0.24, 0.035, 0.02, 0x55555a, 0, 0.71, 0.27, -0.5);
    // Cabeça, com olhos, nariz e cabelo
    b.ball(0.165, skin, 0, 0.95, 0, 3).ball(0.028, skin, 0, 0.935, 0.165, 1);
    for (const s of [-1, 1]) b.ball(0.02, DARK, s * 0.058, 0.975, 0.15, 1).ball(0.027, 0xe58d78, s * 0.095, 0.915, 0.125, 0);
    b.ball(0.17, hair, 0, 0.978, -0.03, 2);
    if (kind === 'mulher') own() < 0.5 ? b.ball(0.085, hair, 0, 1.1, -0.12, 1) : b.cyl(0.13, 0.155, 0.2, 12, hair, 0, 0.87, -0.065);
    // Chapéus
    const hat = kind === 'mulher' || kind === 'crianca' ? own() * 2.2 | 0 : own() * 4 | 0;
    if (kind === 'chefe' || kind === 'carregador') b.cyl(0.18, 0.165, 0.1, 14, kind === 'chefe' ? 0xb8322a : 0x2c4c46, 0, 1.1, -0.01).cyl(0.168, 0.168, 0.03, 14, GOLD, 0, 1.055, -0.01).box(0.2, 0.02, 0.11, DARK, 0, 1.045, 0.17, 0.2);
    else if (kind === 'marujo') b.cyl(0.19, 0.165, 0.11, 14, 0xf7f1e2, 0, 1.115, -0.01).cyl(0.168, 0.168, 0.03, 14, 0x35507a, 0, 1.055, -0.01);
    else if (hat === 1) b.cyl(0.25, 0.25, 0.02, 16, 0xe5c67c, 0, 1.06, -0.015).cyl(0.11, 0.155, 0.1, 14, 0xe5c67c, 0, 1.12, -0.015).cyl(0.152, 0.158, 0.035, 14, accent, 0, 1.085, -0.015); // palha
    else if (hat === 2) b.cyl(0.215, 0.215, 0.02, 16, 0x33302f, 0, 1.06, -0.015).cyl(0.13, 0.155, 0.13, 14, 0x33302f, 0, 1.13, -0.015).cyl(0.157, 0.159, 0.03, 14, accent, 0, 1.085, -0.015); // feltro
    // O que levam
    if (kind === 'chefe') { const [hx, hy, hz] = hands[1]; b.cyl(0.012, 0.012, 0.4, 5, 0x8a5a38, hx, hy + 0.12, hz).box(0.22, 0.15, 0.012, 0x3f8a4c, hx + 0.115, hy + 0.25, hz); }
    else if (how === 'parado' && kind !== 'carregador' && kind !== 'marujo' && own() < 0.55) suitcase(b, hands[1][0] + 0.02, hands[1][1] - 0.17, hands[1][2], pick([0x8a5a38, 0x6f4a63, 0x5d6f4a, 0x9c4a36]), 0.28);
  });
}

/** Mala com alça e cintas. w = comprimento, ao longo de z. */
export function suitcase(b, x, y, z, hex, w = 0.6) {
  const h = w * 0.72, t = w * 0.36;
  b.box(t, h, w, hex, x, y, z);
  for (const s of [-1, 1]) b.box(t * 1.08, h * 1.04, w * 0.07, 0xd9b27a, x, y, z + s * w * 0.27);
  return b.add(ring(w * 0.13, w * 0.03, Math.PI, 8), 0x3a2a20, x, y + h / 2, z, 0, P2);
}

export function sheep(bag) {
  bag.ball(0.42, 0xf7f3e8, 0, 0.62, 0, 1).ball(0.36, 0xf7f3e8, 0, 0.66, 0.35, 1).ball(0.2, 0x2f2c2b, 0, 0.8, 0.75, 1).ball(0.16, 0xf7f3e8, 0, 0.98, 0.66, 1).ball(0.1, 0xf7f3e8, 0, 0.72, -0.42, 1);
  for (const s of [-1, 1]) bag.box(0.17, 0.05, 0.09, 0x2f2c2b, s * 0.23, 0.86, 0.7, 0, 0, s * -0.4).ball(0.03, 0xf7f3e8, s * 0.09, 0.86, 0.92, 0);
  for (const a of [-0.2, 0.2]) for (const b of [-0.1, 0.4]) bag.box(0.08, 0.4, 0.08, 0x2f2c2b, a, 0.2, b);
}
