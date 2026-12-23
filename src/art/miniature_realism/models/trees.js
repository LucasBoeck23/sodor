// Árvores de maquete: esqueleto de galhos e tufos de espuma com folha picada, um a um, como um modelista monta.
// Usa a plantação de components/trees.js (mesmos lugares, tamanhos e sorteios) com outros modelos.
// Níveis: 0 = de perto, 1 = médio, 2 = poucos tufos, 3 = massas simples. O contorno é o mesmo em todos.
import * as T from '../../../../vendor/three.min.js';
import { createForests as plant, SPECIES as ORIGINAL, merge } from '../../../components/trees.js';
import { rng } from '../../../engine/geo.js';
import { SKIN, skinByte } from '../../../engine/skins.js';
import { Kit, MAT } from './kit.js';
import { flock } from '../materials/surfaces.js';

const LEAF = skinByte(SKIN.folha), TAU = Math.PI * 2, GOLDEN = 2.39996;
const solid = draw => { const g = draw(new Kit().skin(MAT.casca)).geometry(), a = g.attributes; return { pos: a.position.array, nor: a.normal.array, col: a.color.array, idx: g.index.array }; };
const wave = (x, y, z) => Math.sin(x * 3.1 + 1.7) * Math.sin(y * 2.9 + 0.4) * Math.sin(z * 3.3 + 2.1) * 0.6 + Math.sin(x * 7.3 + z * 2) * Math.sin(y * 6.7 + x) * Math.sin(z * 7.9 + y * 2) * 0.4;

/** Um tufo: bolota irregular e, em volta, lascas de folha. centre = centro da copa, para a luz da copa inteira. */
function clump(r, at, s, { detail, flakes, flat = 0.78, tone = 1, centre, flake = 0.085 }) {
  const src = new T.IcosahedronGeometry(1, detail).attributes.position.array, n = src.length / 3, P = new Array(n * 3), N = new Array(n * 4), C = new Array(n * 4), seed = r() * 9;
  const cx = at[0] - centre[0], cy = at[1] - centre[1], cz = at[2] - centre[2], cl = Math.hypot(cx, cy, cz) || 1, warm = 0.94 + r() * 0.12;
  const light = (a, b, c) => { const x = a * 0.62 + cx / cl * 0.55, y = b * 0.62 + cy / cl * 0.4 + 0.22, z = c * 0.62 + cz / cl * 0.55, l = Math.hypot(x, y, z) || 1; return [x / l * 127, y / l * 127, z / l * 127, 0]; };
  const paint = (k, v) => { v = Math.max(0.16, Math.min(1, v * tone)) * 255; C[k] = Math.min(255, v * warm); C[k + 1] = v; C[k + 2] = v * 0.88; C[k + 3] = LEAF; };
  for (let i = 0; i < n; i++) {
    const a = src[i * 3], b = src[i * 3 + 1], c = src[i * 3 + 2], d = 1 + wave(a * 1.8 + seed, b * 1.8, c * 1.8 - seed) * 0.42;
    P[i * 3] = at[0] + a * d * s; P[i * 3 + 1] = at[1] + b * d * s * flat; P[i * 3 + 2] = at[2] + c * d * s;
    const m = light(a, b, c); N[i * 4] = m[0]; N[i * 4 + 1] = m[1]; N[i * 4 + 2] = m[2]; N[i * 4 + 3] = 0;
    paint(i * 4, 0.42 + 0.4 * (b * 0.5 + 0.5) + (d - 1) * 0.9);
  }
  const u = new T.Vector3(), w = new T.Vector3(), o = new T.Vector3();
  for (let i = 0; i < flakes; i++) {
    const h = 1 - 1.72 * (i + 0.5) / flakes, a = i * GOLDEN + seed, q = Math.sqrt(1 - h * h), d = (0.96 + r() * 0.24) * s, f = flake * (0.65 + r() * 0.75);
    o.set(Math.cos(a) * q, h, Math.sin(a) * q); u.set(-o.z, 0.001, o.x).normalize().applyAxisAngle(o, r() * 6.28); w.crossVectors(o, u).addScaledVector(o, 0.35 + r() * 0.5).normalize();
    const m = light(o.x, o.y, o.z), v = 0.5 + 0.38 * (h * 0.5 + 0.5) + (r() - 0.4) * 0.34;
    for (const [k, l] of [[-0.55, 0], [0.55, 0], [0, 1.45], [0.55, 0], [-0.55, 0], [0, -0.95]]) { P.push(at[0] + o.x * d + (u.x * k + w.x * l) * f, at[1] + o.y * d * flat + (u.y * k + w.y * l) * f, at[2] + o.z * d + (u.z * k + w.z * l) * f); N.push(...m); const c = C.length; C.push(0, 0, 0, 0); paint(c, v); }
  }
  const inside = (x, y, z) => ((x - at[0]) / s) ** 2 + ((y - at[1]) / s / flat) ** 2 + ((z - at[2]) / s) ** 2 < 0.42;
  return { pos: P, nor: N, col: C, inside };
}

/** Árvore de copa. lobes = [[x, y, z, raio, altura, tufos], ...]; trunk = pontos do tronco com raio. */
function broadleaf(level, seed, { bark, trunk, lobes, size = 0.4, flake = 0.085, flat, dense = 1, fruit, droop = 0 }) {
  const r = rng(seed), clumps = [], centre = lobes[0].slice(0, 3), many = [0.72, 0.27, 0.18, 0][level], grow = [1.13, 1.55, 1.8, 0][level];
  for (const [x, y, z, rad, tall, n] of lobes) {
    if (level === 3) { clumps.push([[x, y, z], rad * 1.12, tall / rad, true]); continue; }
    const m = Math.max(3, Math.round(n * many * dense));
    for (let i = 0; i < m; i++) { // espiral por fora do lobo, com buracos e desníveis
      const h = 1 - 1.62 * (i + 0.5) / m, a = i * GOLDEN + seed + r() * 0.5, q = Math.sqrt(1 - h * h), k = 0.7 + r() * 0.3;
      clumps.push([[x + Math.cos(a) * q * rad * k, y + h * tall * k - (droop ? q * droop * r() : 0), z + Math.sin(a) * q * rad * k], size * grow * (0.72 + r() * 0.5)]);
    }
  }
  const parts = [solid(b => {
    const seg = [9, 6, 5, 4][level];
    for (let i = 1; i < trunk.length; i++) b.rod(trunk[i - 1].slice(0, 3), trunk[i].slice(0, 3), trunk[i - 1][3], trunk[i][3], bark, seg, level ? 1 : 2);
    if (level < 2) for (let i = 0; i < 5; i++) { const a = i * 1.26 + seed, k = trunk[0][3]; b.rod([Math.cos(a) * k * 0.4, 0.26, Math.sin(a) * k * 0.4], [Math.cos(a) * k * 2.1, 0.03, Math.sin(a) * k * 2.1], k * 0.55, k * 0.22, bark, 6, 1); } // raízes
    if (level < 3) clumps.forEach(([p], i) => { // cada galho sai do tronco e chega ao tufo
      if (level ? i % 3 : i % 2) return;
      const from = trunk[Math.min(trunk.length - 1, 1 + i % Math.max(1, trunk.length - 1))], mid = [(from[0] + p[0]) / 2, from[1] + (p[1] - from[1]) * 0.38, (from[2] + p[2]) / 2];
      b.rod(from.slice(0, 3), mid, from[3] * 0.55, from[3] * 0.36, bark, level ? 4 : 6, 1).rod(mid, p, from[3] * 0.36, 0.018, bark, level ? 4 : 5, 1);
    });
    return b;
  })];
  for (const [p, s, f, big] of clumps) parts.push(clump(r, p, s, { detail: big ? 1 : level === 0 ? 1 : 0, flakes: big ? 0 : [15, 7, 0][level], flat: big ? f : flat, tone: 0.8 + r() * 0.36, centre, flake: flake * [1.12, 1.8][level] || flake }));
  if (fruit && level < 2) parts.push(solid(b => { b.skin(MAT.tinta); const each = level ? 3 : 1; clumps.forEach(([p, s], i) => { if (i % each === 0) for (let k = 0; k < 2; k++) { const a = r() * TAU; b.egg(0.055, 0.052, 0.055, fruit, p[0] + Math.cos(a) * s * 0.95, p[1] - s * 0.3 * r(), p[2] + Math.sin(a) * s * 0.95, 0, 0, 0, 0); } }); return b; }));
  return parts;
}

/** Pinheiro: andares de ramos caídos, cada ramo com agulhas nas bordas. */
function conifer(level, seed, { bark, tall, wide, tiers, arms, start }) {
  const r = rng(seed), P = [], N = [], C = [], T1 = [tiers, 7, 5, 4][level], A = [arms, 7, 5, 4][level], teeth = [3, 1, 0, 0][level];
  const put = (p, n, v) => { P.push(...p); const l = Math.hypot(...n); N.push(n[0] / l * 127, n[1] / l * 127, n[2] / l * 127, 0); v = Math.max(0.2, Math.min(1, v)) * 255; C.push(v * 0.97, v, v * 0.94, LEAF); };
  for (let t = 0; t < T1; t++) {
    const k = t / (T1 - 1), y = start + (tall - start) * (0.03 + k * 0.9), rad = wide * (1 - k) ** 0.86 + 0.11, n = Math.max(4, Math.round(A * (1 - k * 0.5)));
    for (let i = 0; i < n; i++) {
      const a = (i + (t % 2) * 0.5 + (r() - 0.5) * 0.35) / n * TAU, len = rad * (0.84 + r() * 0.26), c = Math.cos(a), s = Math.sin(a), rise = (tall - start) / T1 * (level > 1 ? 1.5 : 0.95), w = Math.max(rad * TAU / n * [0.42, 0.52, 0.66, 0.74][level], 0.07), tone = 0.62 + r() * 0.24;
      const at = (d, side, up) => [c * len * d - s * side * w, y + rise * Math.max(0, 1 - d) ** 1.4 - len * 0.2 * d * d + up, s * len * d + c * side * w], nor = side => [c * 0.75 - s * side * 0.6, 0.72, s * 0.75 + c * side * 0.6];
      const rows = [[0.02, 0.18, 0.5], [0.4, 0.8, 0.78], [0.76, 0.72, 0.95]], pts = rows.map(([d, q, v]) => [at(d, -q, -0.05 * len), at(d, 0, 0.03), at(d, q, -0.05 * len), v * tone]);
      const tri = (p, q, w2, sp, sq, sw, v1, v2) => { put(p, nor(sp), v1); put(q, nor(sq), v2); put(w2, nor(sw), v2); };
      for (let j = 0; j < 2; j++) { const [l0, m0, r0, v0] = pts[j], [l1, m1, r1, v1] = pts[j + 1]; tri(m0, l1, l0, 0, -1, -1, v0, v1 * 0.8); tri(m0, m1, l1, 0, 0, -1, v0, v1); tri(m0, r0, r1, 0, 1, 1, v0, v1 * 0.8); tri(m0, r1, m1, 0, 1, 0, v0, v1); }
      const tip = at(1.04, 0, -0.03 * len), [l1, m1, r1, v1] = pts[2]; tri(m1, tip, l1, 0, 0, -1, v1, 1.18 * tone); tri(m1, r1, tip, 0, 1, 0, v1, 1.18 * tone);
      for (let j = 0; j < teeth; j++) for (const q of [-1, 1]) { // agulhas que escapam da borda
        const d = 0.3 + j / teeth * 0.6, a0 = at(d, q * 0.62, -0.03 * len), a1 = at(d + 0.17, q * 0.6, -0.04 * len), e = at(d + 0.24, q * (1.32 + r() * 0.3), -0.1 * len);
        q > 0 ? tri(a0, e, a1, q, q, q, 0.8 * tone, 1.25 * tone) : tri(a0, a1, e, q, q, q, 0.8 * tone, 1.25 * tone);
      }
    }
  }
  const cone = []; // miolo escuro: tapa os vãos entre os ramos
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, e = (i + 1) / 6 * TAU, q = wide * 0.5; cone.push([0, tall, 0], [Math.cos(e) * q, start + 0.1, Math.sin(e) * q], [Math.cos(a) * q, start + 0.1, Math.sin(a) * q]); }
  cone.forEach(p => put(p, [p[0], 0.4, p[2]], 0.3));
  return [solid(b => b.rod([0, 0, 0], [0, tall * 0.94, 0], 0.17, 0.025, bark, [9, 6, 5, 4][level], 1)), { pos: P, nor: N, col: C }];
}
/** Chorão: cortinas de fios caindo da copa. */
function curtains(level, seed, rad, top, len) {
  const r = rng(seed), P = [], N = [], C = [], n = [84, 34, 22, 14][level], w = [0.07, 0.15, 0.22, 0.32][level];
  for (let i = 0; i < n; i++) {
    const a = i * GOLDEN, q = rad * (0.72 + 0.36 * ((i * 0.618) % 1)), c = Math.cos(a), s = Math.sin(a), l = len * (0.7 + r() * 0.42), y = top + (r() - 0.5) * 0.3, v = 0.5 + r() * 0.4;
    const pt = (d, side, k) => { P.push(c * q * (1 + 0.16 * Math.sin(d * 2.6)) - s * side * w * k, y - l * d, s * q * (1 + 0.16 * Math.sin(d * 2.6)) + c * side * w * k); N.push(c * 100, 70, s * 100, 0); const g = Math.min(1, v * (0.75 + d * 0.5)) * 255; C.push(g, g, g * 0.85, LEAF); };
    const rows = level > 1 ? [[0, 0.7], [1, 0.25]] : [[0, 0.55], [0.35, 1], [0.7, 0.75], [1, 0.15]];
    for (let j = 1; j < rows.length; j++) { const [d0, k0] = rows[j - 1], [d1, k1] = rows[j]; pt(d0, -1, k0); pt(d0, 1, k0); pt(d1, 1, k1); pt(d0, -1, k0); pt(d1, 1, k1); pt(d1, -1, k1); }
  }
  // dos dois lados
  const m = P.length / 3; for (let i = 0; i < m; i += 3) for (const k of [i, i + 2, i + 1]) { P.push(P[k * 3], P[k * 3 + 1], P[k * 3 + 2]); N.push(N[k * 4], N[k * 4 + 1], N[k * 4 + 2], 0); C.push(C[k * 4], C[k * 4 + 1], C[k * 4 + 2], LEAF); }
  return { pos: P, nor: N, col: C };
}

const deep = (tint, k) => (c, r) => { tint(c, r); c.getHSL(hsl); return c.setHSL(hsl.h, hsl.s * k[0], hsl.l * k[1]); }, hsl = {};
const species = (name, build, k = [0.92, 1.12]) => ({ scale: ORIGINAL[name].scale ?? 1, tint: deep(ORIGINAL[name].tint, k), build });
export const SPECIES = {
  pinheiro: species('pinheiro', l => conifer(l, 3, { bark: 0x4b3527, tall: 4.15, wide: 1.3, tiers: 11, arms: 10, start: 0.62 }), [1, 1]),
  cipreste: species('cipreste', l => broadleaf(l, 5, { bark: 0x4b3527, trunk: [[0, 0, 0, 0.13], [0, 1.2, 0, 0.1], [0, 3.6, 0, 0.03]], lobes: [[0, 1.5, 0, 0.6, 0.9, 20], [0, 2.6, 0, 0.5, 1.0, 18], [0, 3.7, 0, 0.27, 0.8, 9]], size: 0.27, flake: 0.07, flat: 1.5 })),
  carvalho: species('carvalho', l => broadleaf(l, 7, { bark: 0x5a4230, trunk: [[0, 0, 0, 0.26], [0.05, 0.8, 0.03, 0.2], [-0.06, 1.5, 0, 0.16], [0.02, 2.3, 0.05, 0.08]], lobes: [[0, 2.65, 0, 1.0, 0.86, 22], [0.95, 2.1, 0.35, 0.72, 0.56, 11], [-0.85, 2.15, 0.45, 0.7, 0.55, 11], [-0.1, 2.05, -0.95, 0.74, 0.56, 11]] })),
  betula: species('betula', l => broadleaf(l, 9, { bark: 0xd8d2c4, trunk: [[0, 0, 0, 0.12], [0.06, 1.2, 0, 0.095], [-0.03, 2.3, 0.04, 0.07], [0.02, 3.5, 0, 0.025]], lobes: [[0, 3.25, 0, 0.58, 0.82, 17], [0.42, 2.5, 0.2, 0.46, 0.5, 9], [-0.4, 2.7, -0.22, 0.46, 0.52, 9], [-0.08, 2.15, 0.4, 0.42, 0.36, 7]], size: 0.27, flake: 0.07 })),
  macieira: species('macieira', l => broadleaf(l, 11, { bark: 0x5a4230, trunk: [[0, 0, 0, 0.2], [0.08, 0.6, 0, 0.16], [-0.04, 1.2, 0.05, 0.11]], lobes: [[0, 1.85, 0, 0.98, 0.72, 25], [0.6, 1.6, -0.5, 0.55, 0.45, 8]], size: 0.35, fruit: 0xb3261a })),
  ipe: species('ipe', l => broadleaf(l, 13, { bark: 0x54432f, trunk: [[0, 0, 0, 0.19], [-0.05, 0.9, 0, 0.15], [0.05, 1.8, 0.04, 0.1], [0, 2.5, 0, 0.05]], lobes: [[0, 2.8, 0, 0.95, 0.52, 20], [0.8, 2.38, 0.4, 0.6, 0.36, 10], [-0.75, 2.42, -0.4, 0.62, 0.36, 10]], size: 0.31, flake: 0.095, dense: 1.05 }), [0.86, 1.02]),
  salgueiro: species('salgueiro', l => [...broadleaf(l, 15, { bark: 0x5c4c38, trunk: [[0, 0, 0, 0.27], [0.08, 0.8, 0, 0.21], [-0.05, 1.7, 0.04, 0.15], [0, 2.6, 0, 0.07]], lobes: [[0, 2.7, 0, 1.08, 0.62, 28]], size: 0.36, droop: 0.3 }), curtains(l, 6, 1.22, 2.6, 1.85)]),
  arbusto: species('arbusto', l => broadleaf(l, 17, { bark: 0x5a4230, trunk: [[0, 0, 0, 0.07], [0, 0.35, 0, 0.05]], lobes: [[0, 0.46, 0, 0.66, 0.42, 14], [0.58, 0.36, 0.3, 0.42, 0.32, 7], [-0.45, 0.36, 0.4, 0.38, 0.3, 7]], size: 0.27, flake: 0.09 })),
};
const NAMES = Object.keys(SPECIES), models = new Map();
function modelOf(name, level) {
  const key = name + level;
  if (!models.has(key)) models.set(key, merge(SPECIES[name].build(level)));
  return models.get(key);
}
const kit = { SPECIES, modelOf, material: flock };
export const MODELS = NAMES.length * 4;
export const prepareModel = i => { modelOf(NAMES[i % NAMES.length], 3 - Math.floor(i / NAMES.length)); };
export const createForests = (beds, options) => plant(beds, { ...options, kit });
export const createForest = (trees, r, options) => createForests([[trees, r]], options);
