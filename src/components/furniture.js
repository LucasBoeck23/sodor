// Mobília de plataforma e de cais: bancos, caixotes, barris, floreiras, luminárias. Tudo olha para +z.
import { ring } from '../engine/geo.js';
import { SKIN } from '../engine/skins.js';
import { suitcase } from './figures.js';

const P2 = Math.PI / 2, IRON = 0x26302e, GOLD = 0xe0b04a, BLOOM = [0xd8453a, 0xf0a7b8, 0xf2c230, 0xf7f1e2, 0xa05fa8];

/** Banco de ripas com pés de ferro. Assento a 0,31. */
export function bench(b, x, y, z, turn = 0, w = 1.9) {
  return b.inside(x, y, z, turn, 1, b => {
    for (let i = 0; i < 4; i++) b.box(w, 0.035, 0.105, 0xa9693c, 0, 0.3, 0.17 - i * 0.12);
    for (let i = 0; i < 3; i++) b.box(w, 0.1, 0.035, 0xa9693c, 0, 0.44 + i * 0.125, -0.25 - i * 0.025, -0.18);
    for (const s of [-1, 1]) {
      const q = s * (w / 2 - 0.12);
      b.box(0.05, 0.05, 0.5, IRON, q, 0.26, 0).box(0.05, 0.27, 0.05, IRON, q, 0.13, 0.19).box(0.05, 0.78, 0.05, IRON, q, 0.38, -0.26, -0.14);
      b.box(0.05, 0.04, 0.42, IRON, q, 0.52, -0.04).box(0.045, 0.24, 0.045, IRON, q, 0.41, 0.15).add(ring(0.055, 0.018), GOLD, q, 0.49, 0.19, 0, P2);
    }
  });
}
/** Caixote com travessas. */
export function crate(b, x, y, z, s = 0.8, turn = 0, hex = 0xa8744a) {
  return b.inside(x, y, z, turn, s, b => {
    b.box(0.94, 0.94, 0.94, hex, 0, 0.5, 0);
    for (const h of [0.07, 0.93]) b.box(1.02, 0.13, 1.02, 0x8a5b38, 0, h, 0);
    for (const u of [-1, 1]) for (const v of [-1, 1]) b.box(0.13, 0.8, 0.13, 0x8a5b38, u * 0.445, 0.5, v * 0.445);
    for (const q of [-1, 1]) b.box(0.12, 1, 0.03, 0x8a5b38, 0, 0.5, q * 0.475, 0, 0, 0.75).box(0.03, 1, 0.12, 0x8a5b38, q * 0.475, 0.5, 0, 0.75);
  });
}
export function barrel(b, x, y, z, s = 1, hex = 0x8a5b38) {
  return b.inside(x, y, z, 0, s, b => {
    b.cyl(0.4, 0.33, 0.45, 14, hex, 0, 0.225, 0).cyl(0.33, 0.4, 0.45, 14, hex, 0, 0.675, 0).cyl(0.29, 0.29, 0.02, 14, 0xb98455, 0, 0.905, 0);
    for (const [h, r] of [[0.1, 0.352], [0.36, 0.4], [0.54, 0.4], [0.8, 0.352]]) b.cyl(r, r, 0.05, 14, 0x3a3a3e, 0, h, 0);
  });
}
/** Folhagem e flores numa caixa de w por d, a partir de y. own = sorteio próprio. */
export function blooms(b, own, w, d, x, y, z) {
  const n = Math.max(3, Math.round(w / 0.17));
  for (let i = 0; i < n; i++) {
    const px = x + (i / (n - 1) - 0.5) * (w - 0.14), pz = z + (own() - 0.5) * d * 0.4;
    b.ball(0.13, i % 2 ? 0x4f7f3a : 0x669a45, px, y + 0.03, pz, 0).ball(0.065, BLOOM[own() * 5 | 0], px + (own() - 0.5) * 0.1, y + 0.13 + own() * 0.04, pz + d * 0.2, 0);
  }
  return b;
}
/** Meio barril florido. */
export function planter(b, own, x, y, z, s = 1) {
  return b.inside(x, y, z, 0, s, b => {
    b.cyl(0.36, 0.29, 0.42, 14, 0x8a5b38, 0, 0.21, 0);
    for (const h of [0.1, 0.33]) b.cyl(0.29 + h * 0.18, 0.285 + h * 0.18, 0.05, 14, 0x3a3a3e, 0, h, 0);
    for (let i = 0; i < 7; i++) { const a = i * 0.9, q = i ? 0.22 : 0; b.ball(0.16, i % 2 ? 0x4f7f3a : 0x669a45, Math.cos(a) * q, 0.47 + (i ? 0 : 0.1), Math.sin(a) * q, 1).ball(0.075, BLOOM[own() * 5 | 0], Math.cos(a) * q * 1.25, 0.6 + (i ? 0 : 0.12), Math.sin(a) * q * 1.25, 0); }
  });
}
/** Luminária de ferro com cesto de flores. */
export function platformLamp(b, own, x, y, z, turn = 0) {
  return b.inside(x, y, z, turn, 1, b => {
    b.cyl(0.13, 0.18, 0.16, 10, IRON, 0, 0.08, 0).cyl(0.075, 0.12, 0.3, 10, IRON, 0, 0.3, 0).cyl(0.045, 0.06, 2.1, 8, IRON, 0, 1.45, 0);
    for (const h of [0.47, 1.6, 2.45]) b.cyl(0.085, 0.085, 0.05, 10, GOLD, 0, h, 0);
    b.box(0.045, 0.045, 0.5, IRON, 0, 1.98, 0.25).add(ring(0.13, 0.018), IRON, 0, 1.82, 0.13, 0, P2).cyl(0.01, 0.01, 0.2, 4, IRON, 0, 1.88, 0.46);
    b.cyl(0.17, 0.08, 0.15, 10, 0x7a573b, 0, 1.72, 0.46).ball(0.17, 0x5a8c3e, 0, 1.82, 0.46, 1);
    for (let i = 0; i < 6; i++) b.ball(0.06, BLOOM[own() * 5 | 0], Math.cos(i * 1.05) * 0.16, 1.84, 0.46 + Math.sin(i * 1.05) * 0.16, 0);
    b.skin(SKIN.lampada).cyl(0.19, 0.12, 0.36, 6, 0xffe7a0, 0, 2.68, 0).skin().cyl(0.13, 0.13, 0.05, 6, IRON, 0, 2.5, 0).cyl(0.07, 0.26, 0.16, 6, IRON, 0, 2.94, 0).cyl(0.02, 0.05, 0.1, 6, GOLD, 0, 3.06, 0);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; b.box(0.02, 0.38, 0.02, IRON, Math.sin(a) * 0.155, 2.68, Math.cos(a) * 0.155, 0.19 * Math.cos(a), 0, -0.19 * Math.sin(a)); }
  });
}
/** Carrinho de bagagem carregado. */
export function luggageCart(b, x, y, z, turn = 0) {
  return b.inside(x, y, z, turn, 1, b => {
    b.box(0.8, 0.07, 1.5, 0x8d6b4a, 0, 0.36, 0).box(0.86, 0.05, 0.06, 0xb8402f, 0, 0.4, 0.74).box(0.86, 0.05, 0.06, 0xb8402f, 0, 0.4, -0.74);
    for (const q of [-1, 1]) {
      b.box(0.05, 0.6, 0.05, IRON, q * 0.36, 0.68, -0.72);
      for (const w of [-0.48, 0.48]) b.cyl(0.17, 0.17, 0.05, 14, 0xb8402f, q * 0.43, 0.17, w, 0, 0, P2).add(ring(0.17, 0.026), IRON, q * 0.43, 0.17, w, 0, P2).cyl(0.045, 0.045, 0.08, 8, GOLD, q * 0.43, 0.17, w, 0, 0, P2);
    }
    b.box(0.78, 0.05, 0.05, IRON, 0, 0.97, -0.72).box(0.04, 0.04, 0.7, IRON, 0, 0.44, 1.05, -0.35);
    suitcase(b, -0.2, 0.61, -0.25, 0x8a5a38, 0.6); suitcase(b, 0.08, 0.59, -0.3, 0x9c4a36, 0.54); suitcase(b, 0.27, 0.55, -0.2, 0x4f6f7d, 0.44);
    b.box(0.6, 0.3, 0.42, 0x5d6f4a, 0, 0.55, 0.42).box(0.62, 0.05, 0.44, GOLD, 0, 0.62, 0.42).cyl(0.17, 0.17, 0.16, 14, 0xd9b27a, 0, 0.78, 0.42).cyl(0.18, 0.18, 0.035, 14, 0x7c4f86, 0, 0.85, 0.42);
  });
}
/** Quadro de avisos na parede: um cartaz de viagem ou a tabela de horários. */
export function poster(b, x, y, z, kind) {
  b.box(0.72, 1, 0.05, 0x5b3a26, x, y, z).box(0.62, 0.9, 0.06, kind ? 0xf7f1e2 : 0x8cc3cf, x, y, z);
  if (kind) { b.box(0.5, 0.12, 0.07, 0x7f3a2c, x, y + 0.33, z); for (let i = 0; i < 5; i++) b.box(0.46, 0.035, 0.07, 0x55555a, x, y + 0.17 - i * 0.12, z); }
  else b.cyl(0.13, 0.13, 0.07, 16, 0xf2c230, x + 0.1, y + 0.2, z, P2).box(0.62, 0.3, 0.07, 0x4f8a50, x, y - 0.3, z).box(0.36, 0.13, 0.08, 0xb8322a, x, y - 0.1, z).box(0.07, 0.14, 0.08, 0x26262b, x + 0.12, y + 0.02, z);
  return b;
}
/** Boia salva-vidas em pé, de frente para +z. */
export function lifebuoy(b, x, y, z, turn = 0, s = 1) {
  return b.inside(x, y, z, turn, s, b => { b.add(ring(0.19, 0.055), 0xf7f1e2, 0, 0, 0); for (let i = 0; i < 4; i++) b.add(ring(0.19, 0.06, 0.5, 4), 0xc2372b, 0, 0, 0, 0, 0, i * P2); });
}
/** Trama de guindaste: viga de comprimento len ao longo de z, a partir da origem. */
export function lattice(b, len, w, hex) {
  for (const u of [-1, 1]) for (const v of [-1, 1]) b.box(0.08, 0.08, len, hex, u * w / 2, v * w / 2, len / 2);
  const n = Math.round(len / (w * 1.3)), step = len / n, tilt = Math.atan2(w, step), l = Math.hypot(w, step);
  for (let i = 0; i < n; i++) for (const u of [-1, 1]) {
    const s = i % 2 ? 1 : -1;
    b.box(0.05, 0.05, l, hex, u * w / 2, 0, (i + 0.5) * step, s * tilt).box(0.05, 0.05, l, hex, 0, u * w / 2, (i + 0.5) * step, 0, s * tilt);
  }
  return b;
}
/** Gancho com roldana, pendurado de y até y - drop. */
export function hook(b, x, y, z, drop) {
  for (const q of [-0.07, 0.07]) b.cyl(0.02, 0.02, drop - 0.4, 5, 0x222222, x + q, y - (drop - 0.4) / 2, z);
  return b.cyl(0.17, 0.17, 0.1, 14, 0xd9a13a, x, y - drop + 0.4, z, 0, 0, P2).box(0.16, 0.3, 0.14, 0x3b3f45, x, y - drop + 0.3, z).add(ring(0.12, 0.035, 4.4, 12), 0x3b3f45, x, y - drop, z, 0, P2, 1.8);
}
