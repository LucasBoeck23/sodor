// Árvores de arame e folha picada, como as das maquetes de museu: o esqueleto de galhos aparece, a copa é aberta,
// em camadas, e feita de milhares de lascas miúdas. Copas maiores e mais altas que as dos outros estilos (carvalho de 6,5 m).
// Usa a plantação de components/trees.js: mesmos lugares e mesmos sorteios.
import * as T from '../../../../vendor/three.min.js';
import { createForests as plant, SPECIES as ORIGINAL, merge } from '../../../components/trees.js';
import { rng } from '../../../engine/geo.js';
import { SKIN, skinByte } from '../../../engine/skins.js';
import { Kit, MAT } from '../../miniature_realism/models/kit.js';
import { flock } from '../../miniature_realism/materials/surfaces.js';

const LEAF = skinByte(SKIN.folha), TAU = Math.PI * 2, GOLDEN = 2.39996;
const solid = draw => { const g = draw(new Kit().skin(MAT.casca)).geometry(), a = g.attributes; return { pos: a.position.array, nor: a.normal.array, col: a.color.array, idx: g.index.array }; };
const LEAVES = [1.5, 0.45, 0.17, 0.075], GROW = [0.82, 1.45, 2.35, 3.5];

const LEAFLET = [[-0.5, 0], [0.5, 0], [0, 1.05], [0.5, 0], [-0.5, 0], [0, -0.8]], CHIP = [[-0.72, -0.5], [0.72, -0.5], [0, 0.95]]; // de longe, um triângulo por folha
/** Folhas soltas dentro de almofadas achatadas. pads = [[x, y, z, raio, altura], ...]; a luz é a da copa inteira. */
function foliage(r, level, pads, { leaves, size, centre, reach, tone = 1, hang = 0 }) {
  const P = [], N = [], C = [], total = pads.reduce((s, p) => s + p[3] ** 2, 0), u = new T.Vector3(), w = new T.Vector3(), o = new T.Vector3();
  const f0 = size * GROW[level];
  const paint = v => { v = Math.max(0.1, Math.min(1, v * tone * 0.8)) * 255; C.push(v * 0.99, v, v * 0.86, LEAF); };
  for (const [x, y, z, rad, tall] of pads) {
    const n = Math.max(3, Math.round(leaves * LEAVES[level] * rad * rad / total)), shade = 0.82 + r() * 0.3;
    // miolo escuro: a sombra de dentro da copa, para não se ver o céu por toda parte
    const core = (level ? new T.OctahedronGeometry(1.15, 0) : new T.IcosahedronGeometry(1, 0)).attributes.position.array;
    for (let i = 0; i < core.length; i += 3) { P.push(x + core[i] * rad * 0.5, y + core[i + 1] * tall * 0.4 - tall * 0.12, z + core[i + 2] * rad * 0.5); N.push(core[i] * 127, core[i + 1] * 127, core[i + 2] * 127, 0); paint(0.34); }
    for (let i = 0; i < n; i++) {
      const h = 1 - 1.55 * (i + 0.5) / n, a = i * GOLDEN + rad * 9, q = Math.sqrt(Math.max(0, 1 - h * h)), d = 0.66 + 0.42 * Math.sqrt(r());
      const px = x + Math.cos(a) * q * rad * d, pz = z + Math.sin(a) * q * rad * d, py = y + h * tall * d - q * hang * r();
      o.set((px - centre[0]) / reach, (py - centre[1]) / reach * 1.1 + 0.3, (pz - centre[2]) / reach).addScaledVector(w.set(Math.cos(a) * q, h, Math.sin(a) * q), 0.55).normalize();
      const depth = Math.min(1, Math.hypot(px - centre[0], (py - centre[1]) * 1.1, pz - centre[2]) / reach), v = (0.3 + 0.34 * depth + 0.26 * (h * 0.5 + 0.5)) * shade * (0.75 + r() * 0.5), f = f0 * (0.6 + r() * 0.8);
      const nx = o.x * 127, ny = o.y * 127, nz = o.z * 127;
      u.set(r() - 0.5, r() - 0.5, r() - 0.5).cross(o).normalize(); w.crossVectors(o, u).addScaledVector(o, (r() - 0.35) * 0.9).normalize();
      for (const [k, l] of level ? CHIP : LEAFLET) { P.push(px + (u.x * k + w.x * l) * f, py + (u.y * k + w.y * l) * f, pz + (u.z * k + w.z * l) * f); N.push(nx, ny, nz, 0); paint(v); }
    }
  }
  return { pos: P, nor: N, col: C };
}

/** Árvore de copa aberta. crown = [altura do meio, raio, meia altura]; pads = quantas almofadas. */
function broadleaf(level, seed, { bark, tall, girth, crown: [cy, rad, half], pads: count, pad, leaves, size, bend = 0.12, hang, tone, spread = 1 }) {
  const r = rng(seed), pads = [], centre = [0, cy - half * 0.35, 0], n = level === 3 ? Math.ceil(count * 0.6) : count;
  for (let i = 0; i < n; i++) {
    const h = 1 - 1.62 * (i + 0.5) / n, a = i * GOLDEN + seed, q = Math.sqrt(Math.max(0, 1 - h * h)), k = 0.62 + r() * 0.3, s = pad * (0.75 + r() * 0.5) * (level === 3 ? 1.25 : 1);
    pads.push([Math.cos(a) * q * rad * k * spread, cy + h * half * (0.72 + r() * 0.2), Math.sin(a) * q * rad * k * spread, s, s * (0.52 + r() * 0.2)]);
  }
  pads.push([0, cy, 0, pad * 1.1, pad * 0.9]);
  const stem = [[0, 0, 0, girth]]; for (let i = 1; i <= 4; i++) stem.push([(r() - 0.5) * bend * i, tall * i / 4, (r() - 0.5) * bend * i, girth * [0, 0.72, 0.54, 0.34, 0.1][i]]);
  const wood = solid(b => {
    const seg = [10, 6, 5, 3][level], at = y => { const t = Math.min(3.999, y / tall * 4), i = t | 0, f = t - i, p = stem[i], q = stem[i + 1]; return [0, 1, 2, 3].map(k => p[k] + (q[k] - p[k]) * f); };
    for (let i = 1; i < stem.length; i++) b.rod(stem[i - 1].slice(0, 3), stem[i].slice(0, 3), stem[i - 1][3], stem[i][3], bark, seg, 1);
    if (level < 2) for (let i = 0; i < 6; i++) { const a = i * 1.05 + seed; b.rod([Math.cos(a) * girth * 0.4, girth * 1.5, Math.sin(a) * girth * 0.4], [Math.cos(a) * girth * 1.9, 0.02, Math.sin(a) * girth * 1.9], girth * 0.5, girth * 0.16, bark, 6, 1); }
    if (level < 3) pads.forEach(([x, y, z, s], i) => { // galho principal, em curva, e forquilhas dentro da almofada
      if (level === 2 && i % 3) return;
      const from = at(Math.max(tall * 0.3, y - Math.hypot(x, z) * 0.85)), g = Math.max(0.018, from[3] * 0.46), m = [from[0] + (x - from[0]) * 0.55, from[1] + (y - from[1]) * 0.36, from[2] + (z - from[2]) * 0.55];
      b.rod(from.slice(0, 3), m, g, g * 0.7, bark, level ? 4 : 6, 1).rod(m, [x, y, z], g * 0.7, g * 0.32, bark, level ? 3 : 5, 1);
      if (!level) for (let k = 0; k < 3; k++) { const a = r() * TAU; b.rod([(m[0] + x) / 2, (m[1] + y) / 2, (m[2] + z) / 2], [x + Math.cos(a) * s * 0.7, y + s * (r() - 0.1) * 0.5, z + Math.sin(a) * s * 0.7], g * 0.4, 0.008, bark, 4, 1); }
    });
    return b;
  });
  return [wood, foliage(r, level, pads, { leaves, size, centre, reach: Math.max(rad, half) * 1.15, tone, hang })];
}

/** Pinheiro-silvestre: fuste nu e avermelhado, galhos secos embaixo, copa em pratos irregulares. */
function pine(level, seed) {
  const r = rng(seed), tall = 5.6, pads = [], limbs = [], n = [15, 15, 13, 9][level];
  for (let i = 0; i < n; i++) { const t = i / (n - 1), y = 2.15 + t * 3.35, a = i * GOLDEN + seed, q = (1 - t) ** 0.7 * 1.25 * (0.75 + r() * 0.4) + 0.08, s = 0.62 * (1 - t * 0.45) * (0.8 + r() * 0.35) * (level === 3 ? 1.25 : 1); pads.push([Math.cos(a) * q * 0.72, y, Math.sin(a) * q * 0.72, s, s * 0.42]); limbs.push([a, y]); }
  return [solid(b => {
    const seg = [9, 6, 5, 3][level];
    b.rod([0, 0, 0], [0.05, 2.2, 0.02], 0.17, 0.125, 0x4f4036, seg, 1).rod([0.05, 2.2, 0.02], [0, tall, 0], 0.125, 0.025, 0x7a5238, seg, 1);
    if (level < 3) pads.forEach(([x, y, z], i) => { if (level < 2 || !(i % 3)) b.rod([0.03, y - 0.16, 0], [x, y - 0.04, z], 0.04, 0.014, 0x5c4334, level ? 3 : 5, 1); });
    if (!level) for (let i = 0; i < 7; i++) { const a = i * 2.1, l = 0.35 + r() * 0.4; b.rod([0.03, 1.0 + i * 0.16, 0], [Math.cos(a) * l, 1.02 + i * 0.16, Math.sin(a) * l], 0.022, 0.007, 0x4f4036, 4, 1); }
    return b;
  }), foliage(r, level, pads, { leaves: 1250, size: 0.12, centre: [0, 3.2, 0], reach: 2.2 })];
}
/** Abeto: ramos caídos em andares, com as pontas soltas. */
function spruce(level, seed) {
  const r = rng(seed), P = [], N = [], C = [], tall = 5.4, tiers = [17, 11, 8, 6][level], arms = [13, 9, 7, 5][level];
  const put = (p, n, v) => { P.push(...p); const l = Math.hypot(...n); N.push(n[0] / l * 127, n[1] / l * 127, n[2] / l * 127, 0); v = Math.max(0.12, Math.min(1, v)) * 255; C.push(v * 0.96, v, v * 0.93, LEAF); };
  for (let t = 0; t < tiers; t++) {
    const k = t / (tiers - 1), y = 0.55 + (tall - 0.6) * k, rad = 1.32 * (1 - k) ** 0.92 + 0.07, n = Math.max(4, Math.round(arms * (1 - k * 0.55)));
    for (let i = 0; i < n; i++) {
      const a = (i + (t % 2) * 0.5 + (r() - 0.5) * 0.6) / n * TAU, len = rad * (0.72 + r() * 0.42), c = Math.cos(a), s = Math.sin(a), w = rad * TAU / n * [0.42, 0.5, 0.6, 0.75][level] + 0.03, sag = 0.2 + r() * 0.16, v = 0.5 + r() * 0.35;
      const pt = (d, side) => [c * len * d - s * side * w, y + 0.24 * (1 - d) - len * sag * d * d * 1.6 - Math.abs(side) * 0.07, s * len * d + c * side * w], nm = side => [c * 0.7 - s * side * 0.7, 0.75, s * 0.7 + c * side * 0.7];
      const cut = level < 2 ? [[0, 0.1, 0.3], [0.3, 0.7, 0.55], [0.45, 0.45, 0.6], [0.62, 0.85, 0.8], [0.76, 0.4, 0.85], [0.88, 0.5, 1]] : [[0, 0.15, 0.35], [0.55, 0.9, 0.7]]; // contorno em dentes
      for (let j = 0; j < cut.length; j++) { const [d0, w0, v0] = cut[j], [d1, w1, v1] = cut[j + 1] ?? [1.04, 0, 1.15]; for (const q of [-1, 1]) { const A = pt(d0, 0), B = pt(d1, 0), E = pt(d0, q * w0), F = pt(d1, q * w1), tri = (p1, p2, p3, a1, a2, a3) => { const list = [[p1, nm(0), a1], [p2, nm(q), a2], [p3, nm(q), a3]]; if (q < 0) list.reverse(); for (const [p, m, x] of list) put(p, m, x * v); }; tri(A, F, E, v0, v1 * 0.8, v0 * 0.7); if (w1) tri(A, B, F, v0, v1, v1 * 0.8); else tri(A, B, E, v0, v1, v0 * 0.7); } }
    }
  }
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, e = (i + 1) / 7 * TAU, q = 0.62; for (const p of [[0, tall, 0], [Math.cos(e) * q, 0.65, Math.sin(e) * q], [Math.cos(a) * q, 0.65, Math.sin(a) * q]]) put(p, [p[0], 0.4, p[2] + 0.01], 0.2); }
  return [solid(b => b.rod([0, 0, 0], [0, tall * 0.97, 0], 0.14, 0.015, 0x4a3b30, [8, 6, 4, 3][level], 1)), { pos: P, nor: N, col: C }];
}
/** Chorão: cortinas de fios finos. */
function curtains(level, seed, rad, top, len) {
  const r = rng(seed), P = [], N = [], C = [], n = [240, 100, 48, 22][level], w = [0.03, 0.06, 0.11, 0.22][level];
  for (let i = 0; i < n; i++) {
    const a = i * GOLDEN, q = rad * (0.45 + 0.62 * Math.sqrt((i * 0.618) % 1)), c = Math.cos(a), s = Math.sin(a), l = len * (0.55 + r() * 0.55), y = top + (1 - q / rad) * 0.7 + (r() - 0.5) * 0.3, v = 0.38 + r() * 0.42;
    const pt = (d, side, k) => { const o = q * (1 + 0.13 * Math.sin(d * 2.4)); P.push(c * o - s * side * w * k, y - l * d, s * o + c * side * w * k); N.push(c * 90, 85, s * 90, 0); const g = Math.min(1, v * (0.7 + d * 0.6)) * 255; C.push(g, g, g * 0.82, LEAF); };
    const rows = level > 1 ? [[0, 0.7], [1, 0.3]] : [[0, 0.4], [0.4, 1], [0.75, 0.8], [1, 0.1]];
    for (const flip of [1, -1]) for (let j = 1; j < rows.length; j++) { const [d0, k0] = rows[j - 1], [d1, k1] = rows[j]; pt(d0, -flip, k0); pt(d0, flip, k0); pt(d1, flip, k1); pt(d0, -flip, k0); pt(d1, flip, k1); pt(d1, -flip, k1); }
  }
  return { pos: P, nor: N, col: C };
}

// Verdes de campo inglês no fim do verão: oliva, musgo e um pouco de palha. O sorteio de cor é o original.
const hsl = {}, olive = (tint, h, s, l) => (c, r) => { tint(c, r); c.getHSL(hsl); return c.setHSL(h + (hsl.h - 0.25) * 0.25, s + 0.05, l * 0.52 * (0.72 + hsl.l * 1.05)); };
const species = (name, tint, build) => ({ scale: ORIGINAL[name].scale ?? 1, tint: tint ? olive(ORIGINAL[name].tint, ...tint) : (c, r) => { ORIGINAL[name].tint(c, r); c.getHSL(hsl); return c.setHSL(hsl.h, hsl.s * 0.7, hsl.l * 0.98); }, build });
export const SPECIES = {
  pinheiro: species('pinheiro', [0.265, 0.24, 0.27], l => spruce(l, 3)),
  cipreste: species('cipreste', [0.25, 0.26, 0.3], l => pine(l, 5)),
  carvalho: species('carvalho', [0.228, 0.38, 0.36], l => broadleaf(l, 7, { bark: 0x51463b, tall: 3.9, girth: 0.25, crown: [3.35, 1.72, 1.35], pads: 21, pad: 0.6, leaves: 1500, size: 0.115 })),
  betula: species('betula', [0.208, 0.38, 0.45], l => broadleaf(l, 9, { bark: 0xb9b4a6, tall: 5.0, girth: 0.11, crown: [3.6, 0.95, 1.75], pads: 17, pad: 0.42, leaves: 1050, size: 0.09, hang: 0.5, bend: 0.16 })),
  macieira: species('macieira', [0.232, 0.36, 0.4], l => broadleaf(l, 11, { bark: 0x5a4c3e, tall: 2.1, girth: 0.15, crown: [1.95, 1.3, 0.78], pads: 13, pad: 0.48, leaves: 950, size: 0.1, bend: 0.3 })),
  ipe: species('ipe', null, l => broadleaf(l, 13, { bark: 0x55483b, tall: 3.5, girth: 0.16, crown: [3.15, 1.4, 0.9], pads: 15, pad: 0.48, leaves: 950, size: 0.105, tone: 1.12 })),
  salgueiro: species('salgueiro', [0.212, 0.32, 0.44], l => [...broadleaf(l, 15, { bark: 0x5b4f40, tall: 3.2, girth: 0.27, crown: [3.3, 1.35, 0.72], pads: 12, pad: 0.55, leaves: 600, size: 0.095 }), curtains(l, 6, 1.62, 3.1, 2.3)]),
  arbusto: species('arbusto', [0.225, 0.33, 0.35], l => broadleaf(l, 17, { bark: 0x5a4c3e, tall: 0.9, girth: 0.06, crown: [0.72, 0.85, 0.5], pads: 9, pad: 0.42, leaves: 640, size: 0.1 })),
};
const NAMES = Object.keys(SPECIES), models = new Map();
function modelOf(name, level) { const key = name + level; if (!models.has(key)) models.set(key, merge(SPECIES[name].build(level))); return models.get(key); }
const kit = { SPECIES, modelOf, material: flock };
export const MODELS = NAMES.length * 4;
export const prepareModel = i => { modelOf(NAMES[i % NAMES.length], 3 - Math.floor(i / NAMES.length)); };
export const createForests = (beds, options) => plant(beds, { ...options, kit });
export const createForest = (trees, r, options) => createForests([[trees, r]], options);
