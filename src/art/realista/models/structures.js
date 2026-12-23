// Igreja, caixa d'água, farol, moinho, castelo e depósito, em metros, com as proporções das construções reais.
import * as T from '../../../../vendor/three.min.js';
import { rng, ring } from '../../../engine/geo.js';
import { scenic } from '../../miniature_realism/materials/surfaces.js';
import { K } from '../scale.js';
import { Kit, MAT, P2, S, STONE, SLATE, IRON, WHITE, TRIM, LEAD, vary, metres, block, wall, sash, door, chimney, leaves, plate } from './building.js';

const RAG = 0x8a8272, TAU = Math.PI * 2;
/** Igreja de vila: nave, capela-mor mais baixa, alpendre lateral, torre quadrada com ameias e agulha curta de chumbo. */
export const church = metres(b => {
  const own = rng(31), lancet = { bars: [2, 4], paint: 0x4a4b48, lintel: 0, curtain: 0 }, L = (x, y, h, w = 0.75) => [x, y, w, h, 2], o = { hex: RAG, skin: MAT.pedra, win: lancet };
  b.inside(0, 0, -0.8, P2, 1, b => { // +x local aponta para o fundo; a cumeeira corre no eixo da igreja
    block(b, own, { ...o, w: 8.4, d: 6, h: 4.3, rise: 3.4, front: [L(-2.7, 1.5, 1.7), L(0, 1.5, 1.7), L(2.7, 1.5, 1.7)], back: [L(-2.7, 1.5, 1.7), L(0, 1.5, 1.7), L(2.7, 1.5, 1.7)], roofing: { hex: SLATE, coping: true, over: 0.02, ridge: 0x77746c } });
    block(b, own, { ...o, x: 5.3, w: 2.6, d: 4.5, h: 3.4, rise: 2.5, front: [L(0, 1.3, 1.2, 0.55)], back: [L(0, 1.3, 1.2, 0.55)], right: [L(0, 1.4, 1.9, 1.3)], roofing: { hex: SLATE, coping: true, over: 0.02, ridge: 0x77746c } });
    for (const s of S) for (const x of [-1.35, 1.35, 4.05]) b.skin(MAT.pedra).box(0.55, 2.7, 0.85, RAG, x, 1.3, s * 3.3).box(0.5, 1.1, 0.5, RAG, x, 3.0, s * 3.15).skin(MAT.gesso).box(0.6, 0.12, 0.62, STONE, x, 2.72, s * 3.45, s * 0.7).box(0.55, 0.1, 0.45, STONE, x, 3.6, s * 3.2, s * 0.7);
  });
  // Torre, na frente
  b.inside(0, 0, 5.7, 0, 1, b => {
    const h = 10.2, w = 3.7;
    for (const [turn, holes] of [[0, [[0, 0.15, 1.25, 1.75, 2, 1], [0, 4.0, 0.7, 1.3, 2], [0, 7.6, 1.15, 1.3, 2]]], [P2, [[0, 4.4, 0.4, 0.9, 2], [0, 7.6, 1.15, 1.3, 2]]], [-P2, [[0, 4.4, 0.4, 0.9, 2], [0, 7.6, 1.15, 1.3, 2]]], [Math.PI, [[0, 7.6, 1.15, 1.3, 2]]]]) b.inside(0, 0, 0, turn, 1, b => b.inside(0, 0, w / 2, 0, 1, b => {
      wall(b, w, h, holes, RAG, MAT.pedra, { thick: 0.5 });
      for (const q of holes) if (q[5]) { door(b, own, q, { paint: 0x4f3d2e, plank: true, light: 0, set: -0.3 }); } else if (q[1] > 7) { b.skin(MAT.carvao).box(1.1, 1.9, 0.02, 0x14110f, 0, 8.4, -0.4).skin(MAT.madeira); for (let i = 0; i < 8; i++) b.box(1.05, 0.03, 0.24, 0x5b5145, 0, 7.75 + i * 0.2, -0.22, 0.6); b.skin(MAT.gesso).box(0.11, 1.75, 0.16, STONE, 0, 8.4, -0.1); } else sash(b, own, q, { ...lancet, set: -0.25 });
      b.skin(MAT.gesso).box(w + 0.16, 0.15, 0.14, STONE, 0, 3.55, 0).box(w + 0.16, 0.15, 0.14, STONE, 0, 7.1, 0).box(w + 0.3, 0.2, 0.24, STONE, 0, h, 0);
      b.skin(MAT.pedra); for (let i = 0; i < 4; i++) b.box(0.58, 0.62, 0.3, RAG, -1.5 + i, h + 0.7, -0.14); b.box(w, 0.36, 0.28, RAG, 0, h + 0.25, -0.14).skin(MAT.gesso); for (let i = 0; i < 4; i++) b.box(0.66, 0.08, 0.38, STONE, -1.5 + i, h + 1.04, -0.14);
    }));
    b.skin(MAT.carvao).box(w - 1.1, h - 0.4, w - 1.1, 0x14110f, 0, h / 2, 0).skin(MAT.gasta).box(w - 0.5, 0.1, w - 0.5, LEAD, 0, h + 0.12, 0).cyl(0.03, 1.25, 4.4, 8, 0x646a69, 0, h + 2.3, 0, 0, Math.PI / 8);
    for (const u of S) for (const v of S) { b.skin(MAT.pedra).box(0.72, 6.6, 0.72, RAG, u * 1.72, 3.2, v * 1.72).box(0.55, 2.6, 0.55, RAG, u * 1.72, 7.6, v * 1.72).skin(MAT.gesso).box(0.8, 0.12, 0.8, STONE, u * 1.72, 6.5, v * 1.72).cyl(0.02, 0.17, 0.95, 4, STONE, u * 1.68, h + 1.5, v * 1.68, 0, Math.PI / 4); }
    b.skin(MAT.latao).rod([0, h + 4.4, 0], [0, h + 5.5, 0], 0.025, 0.015, 0xa07a38, 6, 1).box(0.03, 0.2, 0.34, 0xa07a38, 0, h + 5.15, 0.16).egg(0.07, 0.07, 0.07, 0xa07a38, 0, h + 4.65, 0, 0, 0, 0, 0);
    b.skin(MAT.figura).cyl(0.52, 0.52, 0.05, 28, 0x2a3440, 0, 6.45, w / 2 + 0.02, P2).skin(MAT.latao).add(ring(0.51, 0.025, TAU, 28), 0xa07a38, 0, 6.45, w / 2 + 0.05); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; b.box(0.03, 0.1, 0.01, 0xa07a38, Math.sin(a) * 0.43, 6.45 + Math.cos(a) * 0.43, w / 2 + 0.05, 0, 0, -a); } b.box(0.035, 0.3, 0.012, 0xa07a38, 0.1, 6.56, w / 2 + 0.06, 0, 0, -0.75).box(0.025, 0.4, 0.012, 0xa07a38, -0.02, 6.63, w / 2 + 0.065, 0, 0, 0.1);
  });
  // Lápides no adro
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, x = s * (4.6 + own() * 2), z = -5 + own() * 8, h = 0.7 + own() * 0.35; b.skin(MAT.gesso).box(0.5, h, 0.12, vary(own, 0x807a6e, 0.3), x, h / 2 - 0.05, z, (own() - 0.5) * 0.2, (own() - 0.5) * 0.3, (own() - 0.5) * 0.14); if (i % 5 === 0) b.box(0.62, 0.14, 0.12, 0x807a6e, x, h * 0.72, z); }
});

/** Caixa d'água ferroviária: tanque de chapas de ferro fundido sobre torre de tijolo, com bica giratória. */
export const waterTower = metres(b => {
  b.skin(MAT.tijolo).box(2.0, 3.7, 2.0, 0x74483a, 0, 1.6, 0).skin(MAT.gesso).box(2.2, 0.18, 2.2, STONE, 0, 3.5, 0); for (const u of S) for (const v of S) b.skin(MAT.tijolo).box(0.36, 3.7, 0.36, 0x7d4c3b, u * 0.92, 1.6, v * 0.92);
  b.inside(0, 0, 1.0, 0, 1, b => { b.skin(MAT.tabua).box(0.85, 1.9, 0.05, TRIM, 0, 0.95, 0.02).skin(MAT.gesso).box(1.15, 0.18, 0.1, STONE, 0, 2.0, 0.02); });
  b.skin(MAT.gasta).box(2.6, 1.5, 2.6, 0x47504c, 0, 4.42, 0); // painéis aparafusados
  for (const [t, dx, dz] of [[0, 0, 1], [P2, 1, 0], [Math.PI, 0, -1], [-P2, -1, 0]]) b.inside(dx * 1.3, 0, dz * 1.3, t, 1, b => { b.skin(MAT.gasta); for (const x of [-1.27, -0.42, 0.42, 1.27]) b.box(0.05, 1.5, 0.06, 0x47504c, x, 4.42, 0.02); for (const y of [3.7, 4.42, 5.14]) b.box(2.6, 0.05, 0.06, 0x47504c, 0, y, 0.02); b.skin(MAT.ferro); for (let i = 0; i < 16; i++) for (const y of [3.76, 5.08]) b.ball(0.016, 0x47504c, -1.2 + i * 0.16, y, 0.055, 0); for (const x of [-0.85, 0, 0.85]) b.rod([x - 0.33, 3.85, 0.02], [x + 0.33, 4.3, 0.02], 0.012, 0.012, 0x47504c, 4, 1).rod([x + 0.33, 3.85, 0.02], [x - 0.33, 4.3, 0.02], 0.012, 0.012, 0x47504c, 4, 1); });
  b.skin(MAT.vitrine).box(2.45, 0.02, 2.45, 0x1f3a34, 0, 5.02, 0);
  b.skin(MAT.ferro).pipe([[-0.95, 3.3, 0.4], [-1.45, 3.3, 0.4], [-1.45, 3.75, 0.4], [-2.35, 3.8, 0.4]], 0.09, IRON, 10).skin(MAT.couro).pipe([[-2.35, 3.8, 0.4], [-2.45, 3.4, 0.4], [-2.4, 2.5, 0.42]], 0.11, 0x3a352e, 10).skin(MAT.ferro).rod([-2.1, 3.8, 0.4], [-2.1, 2.3, 0.4], 0.008, 0.008, IRON, 4, 1);
  for (const x of S) b.rod([x * 0.2, 0, -1.55], [x * 0.2, 5.4, -1.4], 0.018, 0.018, IRON, 5, 1); for (let i = 0; i < 17; i++) b.rod([-0.2, 0.3 + i * 0.31, -1.54 + i * 0.008], [0.2, 0.3 + i * 0.31, -1.54 + i * 0.008], 0.01, 0.01, IRON, 4, 1);
});

/** Farol de alvenaria caiada, com o perfil curvo dos faróis de verdade, varanda e lanterna de vidro em losangos. */
export const lighthouse = metres(b => {
  const own = rng(12), white = 0xc9c5b8;
  b.skin(MAT.torre).turn([[5.0, -1.2], [4.9, 0.7], [4.7, 0.8], [0.001, 0.82]], 30, RAG, 0, 0, 0);
  const at = y => 1.45 + 1.0 * (1 - y / 13.6) ** 1.9, prof = Array.from({ length: 13 }, (_, i) => [at(i * 13.6 / 12), 0.8 + i * 13.6 / 12]); b.skin(MAT.reboco).turn(prof, 36, white, 0, 0, 0).turn([[at(5) + 0.012, 5.4], [at(7.4) + 0.012, 8.0]], 36, 0x7c2f27, 0, 0, 0);
  for (let i = 0; i < 5; i++) { const y = 2.6 + i * 2.35, a = 2.6 + i * 0.9, r = at(y - 0.8); b.inside(Math.sin(a) * (r - 0.03), y, Math.cos(a) * (r - 0.03), a, 1, b => { b.skin(MAT.gesso).box(0.72, 1.05, 0.12, STONE, 0, 0, 0); sash(b, own, [0, -0.38, 0.46, 0.76], { sill: 0, lintel: 0, set: 0.06, curtain: 0 }); }); }
  b.inside(0, 0.8, at(0) - 0.05, 0, 1, b => { b.skin(MAT.gesso).box(1.3, 2.35, 0.3, STONE, 0, 1.15, 0); door(b, own, [0, 0.02, 0.9, 2.0], { set: 0.15, light: 0, plank: true, paint: 0x34424f }); });
  b.skin(MAT.gesso).turn([[1.48, 14.0], [1.55, 14.15], [1.95, 14.45], [2.05, 14.5], [2.05, 14.68], [0.001, 14.68]], 32, STONE, 0, 0, 0).skin(MAT.ferro);
  for (let i = 0; i < 24; i++) { const a = i * TAU / 24; b.rod([Math.cos(a) * 1.96, 14.66, Math.sin(a) * 1.96], [Math.cos(a) * 1.96, 15.7, Math.sin(a) * 1.96], 0.015, 0.015, IRON, 5, 1); } for (const y of [15.0, 15.35, 15.7]) b.add(ring(1.96, 0.016, TAU, 40), IRON, 0, y, 0, P2);
  b.skin(MAT.reboco).cyl(1.12, 1.12, 0.6, 24, white, 0, 14.95, 0).skin(MAT.vitrine).cyl(1.04, 1.04, 1.7, 12, 0x46605f, 0, 16.05, 0).skin(MAT.lampada).turn([[0.25, 0], [0.44, 0.35], [0.5, 0.65], [0.44, 0.95], [0.25, 1.3]], 16, 0xffefc4, 0, 15.4, 0).skin(MAT.gasta);
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12, c = (i + 1) * TAU / 12, p = (q, y) => [Math.cos(q) * 1.08, y, Math.sin(q) * 1.08]; b.rod(p(a, 15.2), p(c, 16.05), 0.02, 0.02, WHITE, 5, 1).rod(p(c, 15.2), p(a, 16.05), 0.02, 0.02, WHITE, 5, 1).rod(p(a, 16.05), p(c, 16.9), 0.02, 0.02, WHITE, 5, 1).rod(p(c, 16.05), p(a, 16.9), 0.02, 0.02, WHITE, 5, 1); }
  b.turn([[1.28, 16.88], [1.3, 16.98], [1.1, 17.12], [0.62, 17.6], [0.25, 17.9], [0.2, 18.0], [0.24, 18.12], [0.2, 18.28], [0.03, 18.4], [0.02, 19.4]], 24, 0x4a5552, 0, 0, 0);
  // Casa do faroleiro, baixa e caiada
  b.inside(4.4, 0.7, 0, P2, 1, b => { block(b, own, { w: 5.6, d: 3.6, h: 2.6, rise: 1.45, hex: white, skin: MAT.reboco, front: [[0, 0.1, 0.9, 2.05, 0, 1], [-1.7, 0.85, 0.85, 1.05], [1.7, 0.85, 0.85, 1.05]], back: [], left: [[0, 0.85, 0.85, 1.05]], right: [[0, 0.85, 0.85, 1.05]], win: { bars: [2, 2] }, dr: { paint: 0x34424f }, roofing: { hex: SLATE, ridge: 0x5b5c5d } }); for (const s of S) chimney(b, s * 2.4, 3.4, 0, 1.5, { hex: white, skin: MAT.reboco, w: 0.6, pots: 1 }); });
});

/** Moinho de torre: alvenaria caiada, capelo de tábuas em barco, varas com treliça e pano. */
export function windmill(bag) {
  metres(b => {
    const own = rng(8), white = 0xc5c0b0; b.skin(MAT.torre).turn([[3.1, -0.4], [3.05, 1.0], [2.9, 1.05]], 30, RAG, 0, 0, 0).skin(MAT.reboco).turn([[2.86, 1.0], [2.5, 3.5], [2.12, 6.0], [1.86, 7.7], [1.95, 7.75], [1.95, 7.9], [0.001, 7.9]], 32, white, 0, 0, 0);
    for (const [y, a] of [[1.9, 2.4], [3.9, 0], [3.9, 3.4], [5.9, 1.1], [5.9, -1.4]]) { const r = 2.95 - y * 0.142; b.inside(Math.sin(a) * r, y, Math.cos(a) * r, a, 1, b => { b.skin(MAT.gesso).box(0.86, 1.1, 0.14, STONE, 0, 0, -0.02); sash(b, own, [0, -0.42, 0.6, 0.85], { sill: 0, lintel: 0, set: 0.06, bars: [2, 2] }); }); }
    b.inside(0, 0.1, 2.93, 0, 1, b => { b.skin(MAT.gesso).box(1.45, 2.3, 0.3, STONE, 0, 1.1, 0); door(b, own, [0, 0.02, 1.05, 2.0], { set: 0.16, light: 0, plank: true, paint: 0x4f3d2e }); });
    // Capelo em forma de barco emborcado
    const cap = new T.Shape(); cap.moveTo(-2.0, 0); cap.bezierCurveTo(-2.0, 1.1, -1.0, 1.75, 0, 2.15); cap.bezierCurveTo(1.0, 1.75, 2.0, 1.1, 2.0, 0); b.skin(MAT.tabua).add(plate(cap, 4.4, 0.12, 12), 0x4b453d, 0, 7.9, 0).skin(MAT.madeira).box(0.16, 0.16, 4.7, 0x3d372f, 0, 10.02, 0).rod([0, 9.1, -2.2], [0, 1.2, -5.3], 0.09, 0.06, 0x5b5145, 8, 1); for (const s of S) b.rod([s * 1.5, 8.2, -2.0], [0, 2.2, -5.0], 0.05, 0.04, 0x5b5145, 6, 1);
    b.skin(MAT.gesso).cyl(0.75, 0.75, 0.16, 20, 0x857c6c, 3.6, 0.1, 2.2).cyl(0.6, 0.6, 0.18, 20, 0x8f8675, 4.1, 0.45, 2.0, 0.9);
  })(bag);
  const s = new Kit(); s.inside(0, 0, 0, 0, K, s => {
    s.skin(MAT.ferro).cyl(0.2, 0.26, 0.9, 14, IRON, 0, 0, -0.25, P2);
    for (let i = 0; i < 4; i++) { const a = i * P2, c = Math.cos(a), q = Math.sin(a), at = (u, v, z = 0.1) => [-q * v + c * u, c * v + q * u, z];
      s.skin(MAT.madeira).rod(at(0, -0.2), at(0, 6.2), 0.11, 0.05, 0x6b6050, 7, 1); for (const u of [0.32, 0.72, 1.12]) s.rod(at(u, 1.1, 0.12), at(u, 6.1, 0.12), 0.018, 0.016, 0x8b7f6a, 4, 1); s.rod(at(-0.32, 1.1, 0.1), at(-0.32, 6.1, 0.1), 0.018, 0.016, 0x8b7f6a, 4, 1);
      for (let k = 0; k < 15; k++) s.rod(at(-0.34, 1.1 + k * 0.357, 0.1), at(1.14, 1.1 + k * 0.357, 0.13), 0.015, 0.012, 0x8b7f6a, 4, 1); s.skin(MAT.couro).box(1.1, 4.4, 0.015, 0xb8ae98, ...at(0.58, 3.4, 0.16), 0, 0, a); } });
  const object = s.mesh(scenic); object.position.set(0, 8.85 * K, 2.75 * K);
  return { object, update(dt) { object.rotation.z -= dt * 0.55; object.updateMatrixWorld(true); } };
}

/** Castelo medieval arruinado: muralha com adarve, torres cilíndricas, torre de menagem e hera. */
export const castle = metres(b => {
  const own = rng(21), A = 11.2, ST = 0x847c6b, LT = 0x958c7a;
  b.skin(MAT.pedra).box(26, 7.5, 26, 0x6f6757, 0, -3.3, 0).skin(MAT.folha).box(21, 0.3, 21, 0x5a5c38, 0, 0.42, 0);
  const curtain = (x, z, len, turn, h, broken) => b.inside(x, 0, z, turn, 1, b => {
    b.skin(MAT.pedra); if (broken) { const n = Math.round(len / 0.8); for (let i = 0; i < n; i++) b.box(len / n + 0.02, h * (0.5 + 0.5 * own()), 1.5, ST, -len / 2 + (i + 0.5) * len / n, h * 0.3, 0); return; }
    b.box(len, h, 1.6, ST, 0, h / 2, 0).box(len, 1.1, 0.45, ST, 0, h + 0.5, 0.56).skin(MAT.gesso).box(len, 0.12, 0.6, LT, 0, h + 0.06, 0.6); for (let i = 0; i < Math.round(len / 1.7); i++) { const u = -len / 2 + 0.9 + i * 1.7; if (own() < 0.86) b.skin(MAT.pedra).box(1.0, 0.75 * (0.7 + own() * 0.3), 0.45, ST, u, h + 1.35, 0.56); if (i % 2) b.skin(MAT.carvao).box(0.12, 0.95, 0.02, 0x15110e, u, h * 0.58, 0.805); } b.skin(MAT.pedra).box(len, 0.9, 0.5, ST, 0, 0.4, 0.95, -0.3); });
  curtain(0, -A, 20, Math.PI, 5.6); curtain(-A, 0, 20, -P2, 5.6); curtain(A, 3.6, 12, P2, 5.6); curtain(A, -6, 7, P2, 3.6, true); curtain(-6.8, A, 7.5, 0, 5.6); curtain(6.8, A, 7.5, 0, 5.6);
  const tower = (x, z, r, h, top) => b.inside(x, 0, z, 0, 1, b => {
    b.skin(MAT.torre).turn([[r * 1.28, -0.5], [r * 1.05, 1.6], [r, 1.9], [r * 0.99, h], [r * 1.12, h + 0.35], [r * 1.12, h + 1.2], [r * 0.9, h + 1.2], [r * 0.9, h + 0.4], [0.001, h + 0.4]], 28, ST, 0, 0, 0);
    if (top) for (let i = 0; i < 9; i++) { const a = i * TAU / 9; b.skin(MAT.pedra).box(0.8, 0.8, 0.4, ST, Math.sin(a) * r * 1.02, h + 1.55, Math.cos(a) * r * 1.02, 0, a); } else for (let i = 0; i < 12; i++) { const a = i * TAU / 12, q = own() * 1.6; b.skin(MAT.pedra).box(r * 0.5, q, 0.5, ST, Math.sin(a) * r * 0.98, h + 1.1 + q / 2, Math.cos(a) * r * 0.98, 0, a); }
    for (let i = 0; i < 6; i++) { const a = i * 1.9 + 0.4; b.skin(MAT.gesso).box(0.42, 1.25, 0.1, LT, Math.sin(a) * r, h * (0.35 + i % 3 * 0.2), Math.cos(a) * r, 0, a).skin(MAT.vitrine).box(0.13, 1.05, 0.12, 0x1d1b18, Math.sin(a) * r, h * (0.35 + i % 3 * 0.2), Math.cos(a) * r, 0, a); } });
  tower(-A, -A, 2.5, 8.6, true); tower(A, -A, 2.4, 5.2, false); tower(-A, A, 2.4, 7.8, true); tower(A, A, 2.5, 8.6, true); tower(-2.6, A + 0.3, 1.55, 8.4, true); tower(2.6, A + 0.3, 1.55, 8.4, true);
  b.skin(MAT.pedra).box(4.2, 3.2, 2.4, ST, 0, 6.0, A).skin(MAT.carvao).box(2.7, 4.4, 2.2, 0x15110e, 0, 2.2, A).skin(MAT.ferro); for (let i = 0; i < 8; i++) b.box(0.07, 4.4, 0.07, IRON, -1.15 + i * 0.33, 2.2, A + 1.14); for (let i = 0; i < 9; i++) b.box(2.7, 0.07, 0.07, IRON, 0, 0.4 + i * 0.5, A + 1.14); for (let i = 0; i < 3; i++) b.skin(MAT.pedra).box(0.95, 0.75, 0.4, ST, -1.5 + i * 1.5, 8.0, A + 1.0);
  // Torre de menagem quadrada
  b.inside(-2.2, 0, -3.4, 0, 1, b => { const w = 8.2, h = 13; for (const [t, q] of [[0, 0], [P2, 1], [Math.PI, 2], [-P2, 3]]) b.inside(0, 0, 0, t, 1, b => b.inside(0, 0, w / 2, 0, 1, b => { const holes = [[-1.9, 4.2, 0.6, 1.2, 2], [1.9, 4.2, 0.6, 1.2, 2], [-1.9, 8.4, 0.95, 1.4, 2], [1.9, 8.4, 0.95, 1.4, 2]]; if (!q) holes.push([0, 1.2, 1.4, 2.0, 2]); wall(b, w, h, holes, ST, MAT.pedra, { thick: 0.9 }); b.skin(MAT.vitrine); for (const [x, y, ow, oh] of holes) b.box(ow + 0.05, oh + ow, 0.02, 0x1d1b18, x, y + oh / 2 + ow / 4, -0.6); b.skin(MAT.gesso).box(w + 0.2, 0.18, 0.2, LT, 0, 7.4, 0).box(w + 0.3, 0.25, 0.35, LT, 0, h, 0).skin(MAT.pedra); for (let i = 0; i < 5; i++) b.box(0.95, 1.5, 0.45, ST, -3.4 + i * 1.7, h + 0.7, -0.2); b.box(w, 0.8, 0.4, ST, 0, h + 0.35, -0.2); })); for (const u of S) for (const v of S) b.skin(MAT.pedra).box(1.5, h + 2.6, 1.5, ST, u * w / 2, h / 2 + 1, v * w / 2); b.skin(MAT.gasta).box(w - 0.8, 0.12, w - 0.8, LEAD, 0, h - 0.3, 0).skin(MAT.carvao).box(w - 2, h - 1, w - 2, 0x14110f, 0, h / 2, 0); b.skin(MAT.gesso); for (let i = 0; i < 6; i++) b.box(1.9, 0.22, 0.32 * (6 - i), LT, 0, 0.5 + i * 0.2, w / 2 + 0.16 * (6 - i)); });
  leaves(b, own, 260, (u, v, t) => [-A - 0.85 - t * 0.1, 0.3 + v * v * 5.4, -9 + u * 9 + (1 - v) * 3], { hex: 0x3f4a2a, size: 0.22 }); leaves(b, own, 200, (u, v, t) => [4.2 + u * 5.5, 0.3 + v * v * 5, A + 0.85 + t * 0.1], { hex: 0x3f4a2a, size: 0.22 });
  for (let i = 0; i < 40; i++) b.skin(MAT.gesso).box(0.4 + own() * 0.5, 0.3 + own() * 0.2, 0.4 + own() * 0.3, vary(own, ST, 0.2), A + (own() - 0.5) * 4, 0.6, -6 + (own() - 0.5) * 7, own(), own() * 3, own());
});

/** Depósito em leque: paredes de tijolo, vãos com portas de madeira, telhado de ardósia com lanternins e o girador no poço. */
export const roundhouse = metres(b => {
  const own = rng(14), G = 0.7525; b.skin(MAT.brita).turn([[21, -0.4], [20.6, 0.3], [0.001, 0.32]], 48, 0x5d5a54, 0, 0, 0);
  b.skin(MAT.tijolo).turn([[7.0, 0.42], [7.4, 0.42], [7.4, 0.2]], 48, 0x74483a, 0, 0, 0).skin(MAT.carvao).turn([[7.0, 0.34], [0.001, 0.335]], 48, 0x2b2825, 0, 0, 0);
  b.inside(0, 0, 0, 0.3, 1, b => { b.skin(MAT.gasta); for (const s of S) b.box(0.2, 0.5, 13.6, 0x4a4d49, s * 1.05, 0.55, 0).rod([s * 1.5, 0.75, 5.4], [s * 1.5, 1.7, 5.4], 0.02, 0.02, IRON, 5, 1).rod([s * 1.5, 0.75, -5.4], [s * 1.5, 1.7, -5.4], 0.02, 0.02, IRON, 5, 1).rod([s * 1.5, 1.7, -5.4], [s * 1.5, 1.7, 5.4], 0.02, 0.02, IRON, 5, 1).skin(MAT.aco).box(0.07, 0.14, 13.7, 0x8f9294, s * G, 0.88, 0).skin(MAT.gasta); b.skin(MAT.madeira); for (let i = 0; i < 40; i++) b.box(3.2, 0.09, 0.3, vary(own, 0x4a4038, 0.3), 0, 0.76, -6.6 + i * 0.34); });
  for (let i = 0; i < 7; i++) b.inside(0, 0, 0, Math.PI + (i - 3) * 0.36, 1, b => {
    b.skin(MAT.aco); for (const s of S) b.box(0.07, 0.16, 5.4, 0x8f9294, s * G, 0.42, 9.9); b.skin(MAT.madeira); for (let k = 0; k < 8; k++) b.box(2.6, 0.1, 0.25, vary(own, 0x4a4038, 0.3), 0, 0.33, 7.6 + k * 0.7);
    b.inside(0, 0.3, 16.6, P2, 1, b => {
      block(b, own, { w: 8.2, d: 5.6, h: 5.0, rise: 1.7, hex: i % 2 ? 0x7d4c3b : 0x76473a, skin: MAT.tijolo, plinth: 0, right: [[-1.3, 1.4, 1.2, 2.0, 2], [1.3, 1.4, 1.2, 2.0, 2]], win: { bars: [3, 4], paint: 0x4a4b48, curtain: 0, lintel: 0 }, roofing: { hex: SLATE, over: 0.15, eave: 0.12, ridge: 0x5b5c5d, gutter: false } });
      b.skin(MAT.tabua).box(5, 0.65, 0.95, 0x5b5145, 0.4, 7.1, 0).skin(MAT.vitrine).box(4.8, 0.36, 1.0, 0x40524f, 0.4, 7.1, 0).skin(MAT.gasta).box(5.3, 0.07, 1.4, SLATE, 0.4, 7.48, 0); b.skin(MAT.ferro).turn([[0.3, 0], [0.22, 0.25], [0.2, 1.3], [0.28, 1.35], [0.28, 1.45]], 16, 0x3a3835, -2.7, 6.5, 0); });
    b.inside(0, 0.3, 12.42, Math.PI, 1, b => { b.skin(MAT.carvao).box(3.5, 4.3, 0.1, 0x12100e, 0, 2.15, 0.05).skin(MAT.gesso).box(4.1, 0.4, 0.16, STONE, 0, 4.5, 0.08); for (const s of S) b.inside(s * 1.8, 0, 0.12, s * 1.15, 1, b => { b.skin(MAT.tabua).box(1.72, 4.15, 0.08, TRIM, -s * 0.86, 2.1, 0).skin(MAT.ferro); for (const y of [0.6, 2.1, 3.6]) b.box(1.5, 0.08, 0.03, IRON, -s * 0.78, y, 0.055); });
      b.skin(MAT.ferro).rod([0, 5.15, 0.05], [0, 5.15, 0.5], 0.018, 0.018, IRON, 5, 1).skin(MAT.gasta).cyl(0.04, 0.2, 0.12, 12, TRIM, 0, 5.08, 0.5).skin(MAT.lampada).ball(0.08, 0xffe2a0, 0, 4.98, 0.5, 1); });
  });
  b.skin(MAT.carvao).turn([[1.6, 0], [1.0, 0.5], [0.001, 0.95]], 16, 0x1c1c1f, 14, 0.3, 7); for (let i = 0; i < 120; i++) { const a = own() * TAU, q = own() * 1.6; b.egg(0.13, 0.1, 0.12, vary(own, 0x222226, 0.6), 14 + Math.cos(a) * q, 0.34 + 0.9 * (1 - q / 1.6), 7 + Math.sin(a) * q, own() * 3, own() * 3, 0, -1); }
});
