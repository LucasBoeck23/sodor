// Igreja, caixa d'água, farol, moinho, castelo, depósito e galpões do porto, em cartão, tubo de papelão, palito e zinco.
import { rng, ring } from '../../../engine/geo.js';
import { scenic } from '../../miniature_realism/materials/surfaces.js';
import { Kit, MAT, P2 } from '../../miniature_realism/models/kit.js';
import { K } from '../../realista/scale.js';
import { S, IRON, vary, metres, leaves, crate, barrel, hook } from '../../realista/models/building.js';
import { CREAM, BUFF, BROWN, GREEN, OCHRE, FLINT, GREY, RUST, RED, EDGE, DARK, shell, roof, slope, stack, sheet, pane, gate, taper, post, letters, advert } from './card.js';

const TAU = Math.PI * 2, PLUM = 0x5a4a44;
const L = (x, y, h, w = 0.8) => [x, y, w, h, 2], lancet = { bars: [2, 4], paint: 0x6b5a3c, curtain: 0, sill: EDGE };
/** Igreja de aldeia: sílex, telha vermelha, torre atarracada com chapéu de quatro águas e galo de latão. */
export const church = metres(b => {
  const own = rng(31), o = { hex: FLINT, skin: MAT.pedra, win: lancet };
  b.inside(0, 0, -0.8, P2, 1, b => {
    const side = [-2.7, 0, 2.7].map(x => L(x, 1.4, 1.6)); shell(b, own, { ...o, w: 8.4, d: 5.8, h: 3.9, rise: 3.5, front: side, back: side, top: { hex: 0x84573a, over: 0.12, barge: EDGE } });
    shell(b, own, { ...o, x: 5.2, w: 2.6, d: 4.4, h: 3.1, rise: 2.5, front: [L(0, 1.2, 1.1, 0.6)], back: [L(0, 1.2, 1.1, 0.6)], right: [L(-0.7, 1.3, 1.8, 0.6), L(0, 1.3, 2.3, 0.6), L(0.7, 1.3, 1.8, 0.6)], top: { hex: 0x84573a, over: 0.12, barge: EDGE } });
    for (const s of S) for (const x of [-1.35, 1.35, 4.05]) b.skin(MAT.pedra).add(taper(0.6, 1.1, 3.3, 0.55), FLINT, x, -0.1, s * 3.05);
  });
  b.inside(0, 0, 5.6, 0, 1, b => {
    const w = 3.8, h = 9, bell = L(0, 6.6, 1.1, 1.2), slit = L(0, 3.8, 0.9, 0.5);
    for (const [t, holes] of [[0, [[0, 0.1, 1.3, 1.9, 2, 1], slit, bell]], [P2, [slit, bell]], [Math.PI, [bell]], [-P2, [slit, bell]]]) b.inside(0, 0, 0, t, 1, b => b.inside(0, 0, w / 2 - (t % Math.PI ? 0.06 : 0), 0, 1, b => {
      sheet(b, w, h, holes, FLINT, MAT.pedra, { thick: 0.25, seed: 4 }); for (const q of holes) if (q[5]) gate(b, own, q, { paint: BROWN, light: 0, frame: EDGE }); else if (q === bell) { b.skin(MAT.madeira); for (let i = 0; i < 7; i++) b.box(1.2, 0.04, 0.22, BROWN, 0, 6.7 + i * 0.23, -0.15, 0.6); } else pane(b, own, q, lancet);
      b.skin(MAT.figura).box(w + 0.16, 0.16, 0.12, EDGE, 0, 3.4, 0).box(w + 0.16, 0.16, 0.12, EDGE, 0, 6.2, 0).box(w + 0.35, 0.22, 0.25, EDGE, 0, h, 0);
    }));
    b.skin(MAT.carvao).box(w - 0.8, h - 0.3, w - 0.8, DARK, 0, h / 2, 0); for (const u of S) for (const v of S) b.skin(MAT.pedra).add(taper(0.95, 0.95, 6, 0.6), FLINT, u * 1.75, -0.1, v * 1.75);
    const a = Math.atan2(3.6, 2.2), len = Math.hypot(3.6, 2.2); for (let i = 0; i < 4; i++) slope(b, 0, h + 3.7, 0, i * P2, a, 4.4, 0.05, len, 0x84573a, { seed: i });
    b.skin(MAT.latao).rod([0, h + 3.6, 0], [0, h + 5, 0], 0.035, 0.025, 0xa07a38, 5, 1).box(0.03, 0.32, 0.5, 0xa07a38, 0, h + 4.8, 0.1).skin(MAT.figura).cyl(0.55, 0.55, 0.07, 22, 0x2f4256, 0, 5.75, w / 2 + 0.04, P2);
    for (let i = 0; i < 12; i++) { const q = i * TAU / 12; b.box(0.04, 0.12, 0.012, 0xd1a93c, Math.sin(q) * 0.45, 5.75 + Math.cos(q) * 0.45, w / 2 + 0.085, 0, 0, -q); } b.box(0.045, 0.32, 0.014, 0xd1a93c, 0.1, 5.86, w / 2 + 0.09, 0, 0, -0.75).box(0.035, 0.42, 0.014, 0xd1a93c, 0, 5.95, w / 2 + 0.095);
  });
  for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, h = 0.7 + own() * 0.35; b.skin(MAT.figura).box(0.5, h, 0.1, vary(own, 0x9a917b, 0.3), s * (4.5 + own() * 1.8), h / 2 - 0.05, -5 + own() * 8, (own() - 0.5) * 0.3, (own() - 0.5) * 0.4, (own() - 0.5) * 0.2); }
});

/** Caixa d'água: tanque de cartão com sarrafos sobre cavalete de palitos. */
export const waterTower = metres(b => {
  const own = rng(6), T0 = 3.7; for (const u of S) for (const v of S) { b.skin(MAT.madeira).box(0.24, T0, 0.24, vary(own, BROWN, 0.2), u * 0.95, T0 / 2 - 0.1, v * 0.95).skin(MAT.gesso).box(0.5, 0.3, 0.5, 0xa3977c, u * 0.95, 0, v * 0.95); }
  for (const s of S) for (const q of S) b.skin(MAT.madeira).box(0.09, 3.1, 0.12, BROWN, s * 1.0, 1.9, 0, q * 0.6).box(3.1, 0.12, 0.09, BROWN, 0, 1.9, s * 1.0, 0, 0, q * 0.6 + P2 * 0).box(0.12, 0.22, 2.5, BROWN, q * 0.95, T0 - 0.15, 0);
  b.box(2.7, 0.14, 2.7, 0x6b5338, 0, T0, 0).skin(MAT.gasta).box(2.55, 1.45, 2.55, 0x6e3428, 0, T0 + 0.8, 0);
  for (let t = 0; t < 4; t++) b.inside(0, 0, 0, t * P2, 1, b => { b.skin(MAT.figura); for (const x of [-1.27, -0.42, 0.42, 1.27]) b.box(0.08, 1.5, 0.05, 0x5a2a20, x, T0 + 0.8, 1.29); for (const y of [0.1, 1.5]) b.box(2.66, 0.1, 0.06, 0x5a2a20, 0, T0 + y, 1.29); if (!(t % 2)) letters(b, 'SODOR', 0, T0 + 0.6, 1.335, 0.42, CREAM); });
  b.skin(MAT.vitrine).box(2.4, 0.03, 2.4, 0x2a3a34, 0, T0 + 1.46, 0);
  b.skin(MAT.ferro).pipe([[-0.95, T0 - 0.2, 0.4], [-1.5, T0 - 0.2, 0.4], [-1.5, 4.0, 0.4], [-2.4, 4.0, 0.4]], 0.1, IRON, 8).skin(MAT.couro).pipe([[-2.4, 4.0, 0.4], [-2.5, 3.4, 0.4], [-2.42, 2.5, 0.42]], 0.13, 0x4a3b2a, 8);
  b.skin(MAT.madeira); for (const x of S) b.rod([x * 0.22, 0, -1.65], [x * 0.22, 5.3, -1.38], 0.03, 0.03, 0x8a7350, 5, 1); for (let i = 0; i < 13; i++) b.rod([-0.22, 0.35 + i * 0.38, -1.63 + i * 0.019], [0.22, 0.35 + i * 0.38, -1.63 + i * 0.019], 0.018, 0.018, 0x8a7350, 4, 1);
});

/** Farol: canudo de cartolina em faixas largas, com a lanterna de arame. A luz fica na altura de sempre. */
export const lighthouse = metres(b => {
  const own = rng(12), at = y => 2.5 - y * 0.092; b.skin(MAT.torre).turn([[4.9, -1.2], [4.7, 0.6], [4.5, 0.82], [0.001, 0.84]], 18, FLINT, 0, 0, 0).skin(MAT.reboco);
  for (let i = 0; i < 5; i++) { const y = i * 2.72; b.turn([[at(y), 0], [at(y + 2.72), 2.72]], 26, i % 2 ? 0x93402f : 0xd2c6a2, 0, 0.8 + y, 0).turn([[at(y + 2.72) + 0.03, 2.66], [at(y + 2.72) + 0.03, 2.76]], 26, EDGE, 0, 0.8 + y, 0); }
  for (let i = 0; i < 5; i++) { const y = 2.4 + i * 2.4, a = 2.6 + i * 0.9, q = at(y - 0.8); b.inside(Math.sin(a) * (q + 0.02), y, Math.cos(a) * (q + 0.02), a, 1, b => { b.skin(MAT.figura).box(0.85, 1.15, 0.12, EDGE, 0, 0, 0); b.inside(0, 0, 0.24, 0, 1, b => pane(b, own, [0, -0.4, 0.55, 0.8], { bars: [2, 2], sill: 0, curtain: 0 })); }); }
  b.inside(0, 0.8, at(0) + 0.02, 0, 1, b => { b.skin(MAT.figura).box(1.4, 2.4, 0.2, EDGE, 0, 1.2, 0); b.inside(0, 0, 0.26, 0, 1, b => gate(b, own, [0, 0.05, 0.95, 2.05], { paint: 0x3d4f60, light: 0 })); });
  b.skin(MAT.gasta).turn([[1.35, 14.05], [1.95, 14.45], [2.05, 14.48], [2.05, 14.66], [0.001, 14.66]], 24, BROWN, 0, 0, 0).skin(MAT.ferro);
  for (let i = 0; i < 14; i++) { const a = i * TAU / 14; b.rod([Math.cos(a) * 1.94, 14.6, Math.sin(a) * 1.94], [Math.cos(a) * 1.94, 15.6, Math.sin(a) * 1.94], 0.03, 0.03, CREAM, 5, 1); } for (const y of [15.1, 15.6]) b.add(ring(1.94, 0.026, TAU, 28), CREAM, 0, y, 0, P2);
  b.skin(MAT.reboco).cyl(1.12, 1.12, 0.55, 16, 0xd2c6a2, 0, 14.93, 0).skin(MAT.vitrine).cyl(1.02, 1.02, 1.7, 10, 0x46605f, 0, 16.05, 0).skin(MAT.lampada).turn([[0.25, 0], [0.45, 0.35], [0.5, 0.65], [0.45, 0.95], [0.25, 1.3]], 12, 0xffefc4, 0, 15.4, 0).skin(MAT.gasta);
  for (let i = 0; i < 10; i++) { const a = i * TAU / 10; b.rod([Math.cos(a) * 1.05, 15.2, Math.sin(a) * 1.05], [Math.cos(a) * 1.05, 16.9, Math.sin(a) * 1.05], 0.035, 0.035, CREAM, 5, 1); } b.add(ring(1.05, 0.03, TAU, 20), CREAM, 0, 16.05, 0, P2);
  b.turn([[1.4, 16.86], [1.36, 16.98], [0.2, 18.05], [0.22, 18.2], [0.001, 18.4]], 16, 0x93402f, 0, 0, 0).rod([0, 18.3, 0], [0, 19.3, 0], 0.03, 0.02, BROWN, 5, 1);
  b.inside(4.4, 0.7, 0, P2, 1, b => { const q = [0, 0.85, 0.9, 1.05]; shell(b, own, { w: 5.4, d: 3.5, h: 2.5, rise: 1.5, hex: 0xd2c6a2, skin: MAT.reboco, front: [[0, 0.1, 0.95, 2, 0, 1], [-1.7, ...q.slice(1)], [1.7, ...q.slice(1)]], left: [q], right: [q], dr: { paint: 0x3d4f60, light: 0 }, top: { hex: GREY, barge: 0x3d4f60 } }); for (const s of S) stack(b, own, s * 2.2, 3.2, 0, 1.6, { hex: 0xc9bc97, skin: MAT.reboco, pots: 1, w: 0.7 }); });
});

/** Moinho de tábuas de oito lados sobre base de tijolo; velas de palito e pano. */
export function windmill(bag) {
  metres(b => {
    const own = rng(8), A = Math.PI / 8; b.skin(MAT.tijolo).turn([[3.0, -0.4], [2.9, 1.9], [0.001, 1.95]], 24, OCHRE, 0, 0, 0);
    const face = (y0, y1, r0, r1, hex) => { for (let i = 0; i < 8; i++) { const h = y1 - y0, q = Math.atan2(r0 - r1, h), len = Math.hypot(h, r0 - r1), t = Math.tan(A) * 2; b.inside(0, y1, 0, i * A * 2, 1, b => { b.skin(MAT.tabua); for (let k = 0; k < 8; k++) { const v = (k + 0.5) / 8, rr = r1 + (r0 - r1) * v; b.box(rr * t + 0.03, len / 8 + 0.05, 0.07, vary(own, hex, 0.12), 0, -h * v, rr - 0.02, -q - 0.05); } }); } };
    face(1.9, 7.7, 2.75, 1.85, 0xcfc3a0); b.skin(MAT.carvao).cyl(1.75, 2.5, 5.7, 8, 0x8a7f66, 0, 4.8, 0, 0, A);
    for (let i = 0; i < 8; i++) { const a = A + i * A * 2, c = 1 / Math.cos(A); b.skin(MAT.gasta).rod([Math.sin(a) * 2.75 * c, 1.9, Math.cos(a) * 2.75 * c], [Math.sin(a) * 1.85 * c, 7.7, Math.cos(a) * 1.85 * c], 0.09, 0.08, CREAM, 5, 1); }
    for (const [y, i] of [[3.1, 3], [4.6, 0], [4.6, 4], [6.2, 2], [6.2, 6]]) { const q = 2.75 - (y - 1.9) * 0.155; b.inside(Math.sin(i * A * 2) * (q + 0.14), y, Math.cos(i * A * 2) * (q + 0.14), i * A * 2, 1, b => { b.skin(MAT.figura).box(0.85, 1.05, 0.14, BROWN, 0, 0.35, -0.12); b.inside(0, 0, 0.16, 0, 1, b => pane(b, own, [0, 0, 0.6, 0.75], { bars: [2, 2], sill: 0 })); }); }
    b.inside(0, 0.05, 2.98, 0, 1, b => { b.skin(MAT.figura).box(1.4, 2.1, 0.2, EDGE, 0, 1.0, 0); b.inside(0, 0, 0.26, 0, 1, b => gate(b, own, [0, 0.02, 1, 1.9], { paint: BROWN, light: 0 })); });
    b.skin(MAT.madeira).turn([[3.7, 1.95], [3.7, 2.05], [2.6, 2.06]], 24, 0x8a7350, 0, 0, 0); for (let i = 0; i < 16; i++) { const a = i * TAU / 16; b.rod([Math.sin(a) * 3.6, 2, Math.cos(a) * 3.6], [Math.sin(a) * 3.6, 2.85, Math.cos(a) * 3.6], 0.04, 0.04, CREAM, 5, 1); } b.add(ring(3.6, 0.035, TAU, 28), CREAM, 0, 2.85, 0, P2);
    b.inside(0, 7.7, 0, P2, 1, b => { b.skin(MAT.tabua).box(4.2, 1.1, 2.9, 0x6b5338, 0, 0.5, 0); roof(b, { w: 4.2, d: 2.9, h: 1.05, rise: 1.25, hex: RUST, zinc: true, over: 0.12, eave: 0.15, barge: CREAM, ridge: RUST }); }); b.skin(MAT.madeira).rod([0, 8.4, -2.1], [0, 0.9, -5.0], 0.12, 0.08, BROWN, 6, 1);
  })(bag);
  const s = new Kit(); s.inside(0, 0, 0, 0, K, s => {
    s.skin(MAT.madeira).cyl(0.22, 0.28, 0.9, 10, BROWN, 0, 0, -0.25, P2);
    for (let i = 0; i < 4; i++) { const a = i * P2, c = Math.cos(a), q = Math.sin(a), at = (u, v, z = 0.1) => [-q * v + c * u, c * v + q * u, z];
      s.skin(MAT.madeira).rod(at(0, -0.2), at(0, 6), 0.13, 0.07, CREAM, 6, 1); for (const u of [-0.35, 1.15]) s.rod(at(u, 1.1, 0.12), at(u, 6, 0.12), 0.032, 0.03, 0xb7a675, 4, 1); for (let k = 0; k < 10; k++) s.rod(at(-0.37, 1.1 + k * 0.54, 0.1), at(1.17, 1.1 + k * 0.54, 0.13), 0.028, 0.026, 0xb7a675, 4, 1); s.skin(MAT.couro).box(1.1, 4.7, 0.02, 0xd4c69c, ...at(0.6, 3.5, 0.17), 0, 0, a); } });
  const object = s.mesh(scenic); object.position.set(0, 8.45 * K, 2.75 * K);
  return { object, update(dt) { object.rotation.z -= dt * 0.55; object.updateMatrixWorld(true); } };
}

/** Castelo de cartolina: torres de tubo, ameias recortadas numa tira só, portão de palitos e um trecho caído. */
export const castle = metres(b => {
  const own = rng(21), A = 11.2, ST = 0xa09370, LT = 0xb9aa82; b.skin(MAT.pedra).box(26, 7.5, 26, 0x857a5e, 0, -3.3, 0).skin(MAT.folha).box(21, 0.3, 21, 0x6e6a38, 0, 0.42, 0);
  const wall = (x, z, len, turn, h, broken) => b.inside(x, 0, z, turn, 1, b => {
    b.skin(MAT.pedra); if (broken) { for (let i = 0; i < 9; i++) b.box(len / 9 + 0.02, h * (0.5 + 0.5 * own()), 1.2, ST, -len / 2 + (i + 0.5) * len / 9, h * 0.3, 0); return; }
    b.box(len, h, 1.3, ST, 0, h / 2, 0).skin(MAT.figura).box(len, 0.16, 1.5, LT, 0, h, 0).skin(MAT.pedra).box(len, 0.6, 0.28, ST, 0, h + 0.35, 0.55); const n = Math.round(len / 1.5); for (let i = 0; i < n; i++) { const u = -len / 2 + (i + 0.5) * len / n; if (own() < 0.9) b.skin(MAT.pedra).box(0.85, 0.75, 0.28, ST, u, h + 0.95, 0.55, (own() - 0.5) * 0.06); if (i % 2) b.skin(MAT.carvao).box(0.16, 1, 0.03, DARK, u, h * 0.55, 0.655); } });
  wall(0, -A, 20, Math.PI, 5.6); wall(-A, 0, 20, -P2, 5.6); wall(A, 3.6, 12, P2, 5.6); wall(A, -6, 7, P2, 3.6, true); wall(-6.8, A, 7.5, 0, 5.6); wall(6.8, A, 7.5, 0, 5.6);
  const tower = (x, z, q, h, cap, whole = true) => b.inside(x, 0, z, 0, 1, b => {
    b.skin(MAT.torre).turn([[q * 1.12, -0.5], [q, 1.2], [q * 0.97, h], [0.001, h]], 22, ST, 0, 0, 0).skin(MAT.figura).turn([[q, h - 0.1], [q * 1.13, h], [q * 1.13, h + 0.16], [q * 0.9, h + 0.16]], 22, LT, 0, 0, 0);
    const n = 9; for (let i = 0; i < n; i++) { const a = i * TAU / n, e = whole ? 1.2 : own() * 1.7; b.skin(MAT.pedra).box(q * 0.42, e, 0.28, ST, Math.sin(a) * q, h + e / 2, Math.cos(a) * q, 0, a); }
    if (cap) b.skin(MAT.telha).cyl(0.04, q * 0.95, q * 1.7, 18, PLUM, 0, h + 0.3 + q * 0.85, 0);
    for (let i = 0; i < 5; i++) { const a = i * 1.9 + 0.4; b.skin(MAT.figura).box(0.5, 1.3, 0.14, LT, Math.sin(a) * q, h * (0.35 + i % 3 * 0.2), Math.cos(a) * q, 0, a).skin(MAT.vitrine).box(0.18, 1.0, 0.17, 0x1d1b18, Math.sin(a) * q, h * (0.35 + i % 3 * 0.2), Math.cos(a) * q, 0, a); } });
  tower(-A, -A, 2.5, 8.6, true); tower(A, -A, 2.4, 5.2, false, false); tower(-A, A, 2.4, 7.8, false); tower(A, A, 2.5, 8.6, true); tower(-2.6, A + 0.3, 1.55, 8.4, false); tower(2.6, A + 0.3, 1.55, 8.4, false);
  b.skin(MAT.pedra).box(4.2, 3.2, 2.2, ST, 0, 6, A).skin(MAT.carvao).box(2.7, 4.4, 2.0, DARK, 0, 2.2, A).skin(MAT.madeira); for (let i = 0; i < 7; i++) b.box(0.1, 4.4, 0.09, BROWN, -1.15 + i * 0.38, 2.2, A + 1.06); for (let i = 0; i < 7; i++) b.box(2.7, 0.1, 0.09, BROWN, 0, 0.4 + i * 0.65, A + 1.08);
  b.inside(-2.2, 0, -3.4, 0, 1, b => {
    const w = 8.2, h = 12, W = [-1.9, 1.9].flatMap(x => [[x, 4, 0.7, 1.2, 2], [x, 8.2, 1, 1.4, 2]]), win = { paint: 0x6b5a3c, curtain: 0 }; shell(b, own, { w, d: w, h, hex: LT, skin: MAT.pedra, front: [...W, [0, 0.5, 1.5, 2.1, 2, 1]], back: W, left: W, right: W, win, dr: { paint: BROWN, light: 0 }, top: null });
    for (let t = 0; t < 4; t++) b.inside(0, 0, 0, t * P2, 1, b => { b.skin(MAT.figura).box(w + 0.4, 0.22, 0.3, EDGE, 0, h, w / 2).box(w + 0.2, 0.18, 0.16, EDGE, 0, 7, w / 2 + 0.04).skin(MAT.pedra).box(w, 0.7, 0.26, LT, 0, h + 0.4, w / 2); for (let i = 0; i < 6; i++) b.box(0.8, 0.8, 0.26, LT, -3.4 + i * 1.36, h + 1.1, w / 2); }); for (const u of S) for (const v of S) b.skin(MAT.pedra).add(taper(1.5, 1.5, h + 2.4, 0.92), ST, u * w / 2, 0, v * w / 2);
    b.skin(MAT.gasta).box(w - 0.3, 0.12, w - 0.3, 0x6b6257, 0, h - 0.1, 0).rod([0, h, 0], [0, h + 5, 0], 0.07, 0.05, BROWN, 6, 1).skin(MAT.couro).box(2, 1.1, 0.04, RED, 1.0, h + 4.3, 0, 0, 0.2);
  });
  leaves(b, own, 170, (u, v, t) => [-A - 0.7 - t * 0.15, 0.3 + v * v * 5.4, -9 + u * 9 + (1 - v) * 3], { hex: 0x4c5429, size: 0.28 }); leaves(b, own, 130, (u, v, t) => [4.2 + u * 5.5, 0.3 + v * v * 5, A + 0.7 + t * 0.15], { hex: 0x4c5429, size: 0.28 });
  for (let i = 0; i < 34; i++) b.skin(MAT.figura).box(0.45 + own() * 0.5, 0.35, 0.45, vary(own, ST, 0.25), A + (own() - 0.5) * 4, 0.6, -6 + (own() - 0.5) * 7, own(), own() * 3, own());
});

/** Depósito em leque: tijolo ocre, zinco com claraboia corrida, portas de tábua e girador de palitos. */
export const roundhouse = metres(b => {
  const own = rng(14), G = 0.7525; b.skin(MAT.brita).turn([[21, -0.4], [20.6, 0.3], [0.001, 0.32]], 40, 0x7d6d50, 0, 0, 0);
  b.skin(MAT.tijolo).turn([[7.0, 0.44], [7.45, 0.44], [7.45, 0.2]], 40, OCHRE, 0, 0, 0).skin(MAT.carvao).turn([[7.0, 0.35], [0.001, 0.345]], 40, 0x3a332a, 0, 0, 0);
  b.inside(0, 0, 0, 0.3, 1, b => { for (const s of S) { b.skin(MAT.gasta).box(0.22, 0.5, 13.6, RED, s * 1.05, 0.55, 0); for (const z of [-5.4, -1.8, 1.8, 5.4]) post(b, s * 1.5, 0.75, z, 1, CREAM, 0.08); b.box(0.07, 0.09, 10.9, CREAM, s * 1.5, 1.72, 0).skin(MAT.aco).box(0.07, 0.14, 13.7, 0x8f9294, s * G, 0.88, 0); } b.skin(MAT.madeira); for (let i = 0; i < 32; i++) b.box(3.2 + own() * 0.1, 0.09, 0.36, vary(own, 0x6b5338, 0.35), 0, 0.76, -6.6 + i * 0.426); });
  for (let i = 0; i < 7; i++) b.inside(0, 0, 0, Math.PI + (i - 3) * 0.36, 1, b => {
    b.skin(MAT.aco); for (const s of S) b.box(0.07, 0.16, 5.4, 0x8f9294, s * G, 0.42, 9.9); b.skin(MAT.madeira); for (let k = 0; k < 7; k++) b.box(2.6, 0.1, 0.3, vary(own, 0x4a3b2a, 0.35), 0, 0.33, 7.6 + k * 0.8);
    b.inside(0, 0.3, 16.6, P2, 1, b => { const q = [[-1.3, 1.4, 1.2, 2, 1], [1.3, 1.4, 1.2, 2, 1]]; shell(b, own, { w: 8.2, d: 5.5, h: 4.9, rise: 1.7, hex: i % 2 ? OCHRE : 0xa27a48, skin: MAT.tijolo, right: q, win: { bars: [4, 4], paint: 0x6b5a3c, curtain: 0 }, top: { hex: i % 3 ? 0x6f6a60 : RUST, zinc: true, over: 0.15, eave: 0.14, barge: BROWN, ridge: 0x5f5b53 } });
      b.skin(MAT.tabua).box(5, 0.7, 0.95, BROWN, 0.4, 7, 0).skin(MAT.vitrine).box(4.7, 0.36, 1.0, 0x40524f, 0.4, 7.03, 0).skin(MAT.gasta).box(5.3, 0.08, 1.4, 0x5f5b53, 0.4, 7.4, 0).cyl(0.2, 0.28, 1.5, 10, 0x4a3b32, -2.7, 7.1, 0).cyl(0.32, 0.32, 0.12, 10, 0x4a3b32, -2.7, 7.9, 0); });
    b.inside(0, 0.3, 12.4, Math.PI, 1, b => { b.skin(MAT.carvao).box(3.5, 4.2, 0.1, DARK, 0, 2.1, 0.05).skin(MAT.madeira).box(4.1, 0.36, 0.2, BROWN, 0, 4.4, 0.08); for (const s of S) b.inside(s * 1.8, 0, 0.12, s * (0.95 + own() * 0.35), 1, b => { b.skin(MAT.tabua).box(1.7, 4.05, 0.09, GREEN, -s * 0.86, 2.05, 0).skin(MAT.figura); for (const y of [0.6, 3.4]) b.box(1.6, 0.16, 0.04, CREAM, -s * 0.86, y, 0.06); b.box(0.14, 3, 0.035, CREAM, -s * 0.86, 2, 0.06, 0, 0, s * 0.5); });
      letters(b, 'ABCDEFG'[i], 0, 4.75, 0.05, 0.4, CREAM); b.skin(MAT.gasta).cyl(0.04, 0.2, 0.12, 10, GREEN, 0, 5.08, 0.6).skin(MAT.lampada).ball(0.1, 0xffe2a0, 0, 4.96, 0.6, 1); });
  });
  b.skin(MAT.carvao).turn([[1.6, 0], [1.0, 0.5], [0.001, 0.95]], 14, 0x1c1c1f, 14, 0.3, 7); for (let i = 0; i < 80; i++) { const a = own() * TAU, q = own() * 1.6; b.egg(0.16, 0.12, 0.15, vary(own, 0x222226, 0.6), 14 + Math.cos(a) * q, 0.34 + 0.9 * (1 - q / 1.6), 7 + Math.sin(a) * q, own() * 3, own() * 3, 0, -1); }
});

/** Galpão do porto: 9 x 4,6 no mapa. Tijolo ou pedra embaixo, tábuas em cima, claraboias e monta-cargas. */
export const warehouse = (b0, c) => metres(b => {
  const own = rng(c % 977 + 3), brick = c >> 16 > 0x98, U = x => [x, 0.9, 1, 1.1, 1], V = x => [x, 0.75, 1, 1.1];
  shell(b, own, { w: 11.2, d: 5.6, h: 3.1, hex: brick ? OCHRE : FLINT, skin: brick ? MAT.tijolo : MAT.pedra, front: [U(-4.6), U(0), U(4.6), ...S.map(s => [s * 2.6, 0.2, 2, 2.45, 0, 1])], back: [-4, -1.5, 1.5, 4].map(U), left: [U(0)], right: [U(0)], win: { bars: [3, 3], paint: 0x6b5a3c, curtain: 0 }, dr: { paint: GREEN, light: 0, step: false }, top: null });
  shell(b, own, { y: 3.1, w: 11.3, d: 5.7, h: 2.6, rise: 1.9, hex: brick ? 0x6b4a30 : 0x8a6f48, skin: MAT.tabua, front: [V(-4.6), V(0), V(4.6), ...S.map(s => [s * 2.6, 0.35, 1.5, 1.8, 0, 1])], back: [-4, -1.5, 1.5, 4].map(V), left: [V(0)], right: [V(0)], win: { bars: [3, 3], curtain: 0 }, dr: { paint: BROWN, light: 0, step: false }, top: { hex: brick ? RUST : 0x6f6a60, zinc: true, barge: CREAM, ridge: 0x5f5b53 } });
  const a = Math.atan2(1.9, 2.85); for (const s of S) for (const x of [-3.6, 0, 3.6]) b.inside(x, 0, 0, s > 0 ? 0 : Math.PI, 1, b => { b.skin(MAT.gasta).box(1.5, 0.12, 1.3, CREAM, 0, 6.82, 1.45, a).skin(MAT.vitrine).box(1.3, 0.14, 1.1, 0x40524f, 0, 6.83, 1.46, a); });
  b.skin(MAT.gasta).box(4.4, 0.7, 0.08, CREAM, 0, 3.25, 2.95); letters(b, brick ? 'ALFANDEGA' : 'ARMAZEM', 0, 3.07, 3.0, 0.34, BROWN); for (const s of S) b.inside(s * 5.66, 0, 0, s * P2, 1, b => advert(b, s * 1.4, 4.6, 0.03, (own() * 5 | 0), 0.9));
  for (const x of [-2.6, 2.6]) { b.skin(MAT.madeira).box(0.2, 0.24, 1.6, BROWN, x, 5.55, 3.4).rod([x, 4.9, 2.9], [x, 5.45, 3.8], 0.07, 0.06, BROWN, 5, 1); hook(b, x, 5.4, 4.0, 1.9); b.skin(MAT.gasta).cyl(0.04, 0.22, 0.13, 10, GREEN, x + 1.4, 2.85, 3.2).skin(MAT.lampada).ball(0.1, 0xffe2a0, x + 1.4, 2.74, 3.2, 1); }
  crate(b, -4.0, 0.2, 3.6, 0.9, 0.2); crate(b, -3.9, 1.03, 3.6, 0.7, 0.5); for (const [x, z] of [[4, 3.5], [4.65, 3.6], [4.3, 4.15]]) barrel(b, x, 0.2, z, 1);
})(b0);
