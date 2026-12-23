// Árvores de maquete antiga: tronco de arame torcido e massa, copa de serragem e espuma esfarelada em volta de um miolo escuro,
// coníferas de escova de arame, moitas de crina emaranhada, chorão de sisal desfiado. Pequenas, tortas e meio secas, como as do
// Madder Valley (John Ahern, anos 30 e 40). Mesmos lugares e mesmos sorteios da plantação original.
import * as T from '../../../vendor/three.min.js';
import { createForests as plant, SPECIES as ORIGINAL, merge } from '../../components/trees.js';
import { rng } from '../../engine/geo.js';
import { SKIN, skinByte } from '../../engine/skins.js';
import { Kit, MAT } from '../miniature_realism/models/kit.js';
import { flock } from '../miniature_realism/materials/surfaces.js';

const LEAF = skinByte(SKIN.folha), TAU = Math.PI * 2, GOLDEN = 2.39996, WIRE = 0x4a3f34;
const solid = draw => { const g = draw(new Kit().skin(MAT.casca)).geometry(), a = g.attributes; return { pos: a.position.array, nor: a.normal.array, col: a.color.array, idx: g.index.array }; };
const heap = () => ({ pos: [], nor: [], col: [] });
const put = (o, x, y, z, nx, ny, nz, v) => { const l = Math.hypot(nx, ny, nz) || 1, c = Math.max(0.07, Math.min(1, v)) * 255; o.pos.push(x, y, z); o.nor.push(nx / l * 127, ny / l * 127, nz / l * 127, 0); o.col.push(c, c * 0.985, c * 0.9, LEAF); };

const lump = (a, b, c, s) => Math.sin(a * 3.7 + s) * Math.sin(b * 4.1 + s * 1.7) * Math.sin(c * 3.9 - s) * 0.5 + Math.sin(a * 8.3 + c * 3 + s) * Math.sin(b * 7.9 - a * 2) * Math.sin(c * 8.9 + b * 3 - s) * 0.34 + Math.sin(a * 17 + s) * Math.sin(b * 19 + c * 5) * Math.sin(c * 16 - s) * 0.22;
/** Torrão de espuma: bola muito irregular, quase preta nas reentrâncias. */
function clod(o, level, [x, y, z, rx, ry], seed, tone = 1) {
  const src = new T.IcosahedronGeometry(1, [4, 2, 1, 1][level]).attributes.position.array, rad = (a, b, c) => 1 + lump(a, b, c, seed) * 0.62, e = 0.1;
  for (let i = 0; i < src.length; i += 3) {
    const a = src[i], b = src[i + 1], c = src[i + 2], d = rad(a, b, c), k = (n, m) => n - (m - d) / e * 0.75;
    put(o, x + a * d * rx, y + b * d * ry, z + c * d * rx, k(a, rad(a + e, b, c)), k(b, rad(a, b + e, c)) + 0.15, k(c, rad(a, b, c + e)), (0.5 + 0.2 * b + (d - 1) * 1.5) * tone);
  }
}
/** Farelo colado por cima: cacos soltos que quebram o contorno. */
function crumbs(o, r, level, [x, y, z, rx, ry], many, size, tone = 1) {
  const n = Math.round(many * [1, 0.3, 0, 0][level]), k = level ? 1.7 : 1, shape = new T.OctahedronGeometry(1, 0).attributes.position.array;
  for (let i = 0; i < n; i++) {
    const h = 1 - 1.8 * (i + 0.5) / n, a = i * GOLDEN, q = Math.sqrt(Math.max(0, 1 - h * h)), d = 0.9 + r() * 0.34, cx = x + Math.cos(a) * q * rx * d, cy = y + h * ry * d, cz = z + Math.sin(a) * q * rx * d, s = size * k * (0.5 + r()), v = (0.42 + 0.22 * h + r() * 0.5) * tone, sx = 0.6 + r() * 0.8, sy = 0.5 + r() * 0.6, tw = r() * 3;
    for (let j = 0; j < shape.length; j += 3) { const u = shape[j] * Math.cos(tw) - shape[j + 2] * Math.sin(tw), w = shape[j] * Math.sin(tw) + shape[j + 2] * Math.cos(tw), t = shape[j + 1]; put(o, cx + u * s * sx, cy + t * s * sy, cz + w * s, Math.cos(a) * q + u * 0.9, h + t * 0.9, Math.sin(a) * q + w * 0.9, v * (0.8 + t * 0.25)); }
  }
}
/** Fios soltos: fitas finas e tortas, dos dois lados. path(t) = ponto; out = para onde a luz bate. */
function strand(o, points, width, out, v) {
  const a = new T.Vector3(), b = new T.Vector3(), side = new T.Vector3(), up = new T.Vector3(...out).normalize();
  for (let i = 1; i < points.length; i++) {
    a.set(...points[i - 1]); b.set(...points[i]); side.subVectors(b, a).cross(up).normalize().multiplyScalar(width / 2 * (1 - (i - 1) / points.length * 0.5));
    const q = [[a, -1], [a, 1], [b, 1], [b, -1]].map(([p, s]) => [p.x + side.x * s, p.y + side.y * s, p.z + side.z * s]);
    for (const f of [[0, 1, 2, 0, 2, 3], [0, 2, 1, 0, 3, 2]]) for (const j of f) put(o, ...q[j], up.x, up.y, up.z, v);
  }
}
/** Novelo de crina. */
function tangle(o, r, level, [x, y, z, rx, ry], many, width, tone = 1) {
  const n = Math.round(many * [1, 0.45, 0.2, 0.1][level]), w = width * [1, 1.6, 2.6, 4][level], segs = level > 1 ? 2 : 4;
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, h = r() * 1.7 - 0.7, q = Math.sqrt(Math.max(0, 1 - h * h)), d = 0.72 + r() * 0.36, p = [x + Math.cos(a) * q * rx * d, y + h * ry * d, z + Math.sin(a) * q * rx * d], out = [Math.cos(a) * q, h + 0.4, Math.sin(a) * q], pts = [p]; let dir = r() * TAU, lift = (r() - 0.4) * 1.2;
    for (let k = 0; k < segs; k++) { const l = pts[k], s = rx * (level > 1 ? 0.42 : 0.24); pts.push([l[0] + Math.cos(dir) * s, Math.max(0.02, l[1] + lift * s * 0.7), l[2] + Math.sin(dir) * s]); dir += (r() - 0.5) * 2.4; lift += (r() - 0.55) * 1.2; }
    strand(o, pts, w, out, (0.32 + r() * 0.5 + h * 0.12) * tone);
  }
}

/** Tronco: dois arames torcidos cobertos de massa, e galhos que entram na copa. */
const trunk = (level, tall, girth, limbs, lean = 0.1, hex = WIRE) => solid(b => {
  const seg = [7, 5, 4, 3][level], n = [9, 5, 3, 2][level], at = t => [Math.sin(t * 2.4) * lean, t * tall, Math.sin(t * 3.1 + 1) * lean];
  for (let i = 0; i < n; i++) { const p = at(i / n), q = at((i + 1) / n), g = girth * (1 - i / n * 0.55), g1 = girth * (1 - (i + 1) / n * 0.55); b.rod(p, q, g, g1, hex, seg, 1); if (!level) for (const s of [0, Math.PI]) { const u = i * 1.25 + s, w = u + 1.25; b.rod([p[0] + Math.cos(u) * g * 0.75, p[1], p[2] + Math.sin(u) * g * 0.75], [q[0] + Math.cos(w) * g1 * 0.75, q[1], q[2] + Math.sin(w) * g1 * 0.75], g * 0.42, g1 * 0.42, hex, 5, 1); } }
  if (level < 2) for (let i = 0; i < 5; i++) { const a = i * 1.26; b.rod([0, girth * 1.3, 0], [Math.cos(a) * girth * 2.1, 0, Math.sin(a) * girth * 2.1], girth * 0.55, girth * 0.14, hex, 5, 1); }
  if (level < 3) for (const [x, y, z] of limbs) { const p = at(Math.min(0.96, Math.max(0.42, (y - Math.hypot(x, z) * 0.7) / tall))); b.rod(p, [x, y, z], girth * 0.42, girth * 0.12, hex, seg > 5 ? 5 : 3, 1); }
  return b;
});
/** Árvore de copa: clods = [x, y, z, raio, meia altura]. */
function ball(level, seed, { tall, girth, clods, crumb, size, tone = 1, fibres = 0, hex, lean }) {
  const r = rng(seed), o = heap();
  clods.forEach((c, i) => { clod(o, level, c, seed + i * 2.3, tone); crumbs(o, r, level, c, crumb / clods.length, size, tone); if (fibres) tangle(o, r, level, [c[0], c[1], c[2], c[3] * 1.12, c[4] * 1.12], fibres / clods.length, 0.024, tone * 0.8); });
  return [trunk(level, tall, girth, clods, lean, hex), o];
}
/** Conífera de escova: cerdas presas num arame torcido, aparadas em cone, com falhas. */
function brush(level, seed, { tall, foot, rad, droop, many }) {
  const r = rng(seed), o = heap(), n = Math.round(many * [1, 0.42, 0.18, 0.09][level]), w = [0.075, 0.12, 0.2, 0.32][level];
  const at = t => rad * (1 - t) ** 0.85 + 0.05, core = [9, 7, 5, 4][level];
  for (let i = 0; i < core; i++) { const a = i / core * TAU, e = (i + 1) / core * TAU, q = rad * 0.6; for (const [x, y, z] of [[0, tall, 0], [Math.cos(e) * q, foot + 0.1, Math.sin(e) * q], [Math.cos(a) * q, foot + 0.1, Math.sin(a) * q]]) put(o, x, y, z, x, 0.4, z + 0.01, 0.16); }
  for (let i = 0; i < n; i++) {
    const t = ((i + r()) / n) ** 1.25, a = i * GOLDEN + r() * 0.5, tier = 0.8 + 0.2 * Math.sin(t * 46), l = at(t) * tier * (0.72 + r() * 0.42), y = foot + (tall - foot) * t, c = Math.cos(a), s = Math.sin(a), v = 0.34 + r() * 0.5;
    const p = [c * l * 0.15, y, s * l * 0.15], q = [c * l, y - l * droop * (0.6 + r() * 0.6), s * l], k = w * (0.7 + r() * 0.6), m = [c * l * 0.62, y - l * droop * 0.25, s * l * 0.62];
    for (const g of [1, -1]) { put(o, ...p, c, 1, s, v * 0.35); put(o, m[0] - s * k * g, m[1], m[2] + c * k * g, c - s * g * 0.5, 1, s + c * g * 0.5, v); put(o, ...q, c, 0.8, s, v * 1.2); }
    for (const g of [1, -1]) { put(o, ...p, c, 1, s, v * 0.35); put(o, ...q, c, 0.8, s, v * 1.1); put(o, m[0] - s * k * g, m[1] - 0.02, m[2] + c * k * g, c - s * g * 0.5, 0.6, s + c * g * 0.5, v * 0.8); }
  }
  return [trunk(level, tall * 0.98, 0.1, [], 0.05), o];
}
function willow(level, seed) {
  const [wood, o] = ball(level, seed, { tall: 2.7, girth: 0.2, clods: [[0, 3, 0, 0.95, 0.5], [0.5, 2.8, 0.4, 0.55, 0.4], [-0.55, 2.85, -0.3, 0.55, 0.42]], crumb: 120, size: 0.06, lean: 0.2 }), r = rng(seed + 1), n = [260, 120, 56, 26][level], w = [0.028, 0.05, 0.09, 0.17][level];
  for (let i = 0; i < n; i++) { const a = i * GOLDEN, q = 0.55 + r() * 0.85, c = Math.cos(a), s = Math.sin(a), y = 3.25 - q * 0.35, l = 1.1 + r() * 1.3, pts = []; for (let k = 0; k <= (level > 1 ? 1 : 3); k++) { const t = k / (level > 1 ? 1 : 3); pts.push([c * (q + 0.16 * Math.sin(t * 2.6)), y - l * t, s * (q + 0.16 * Math.sin(t * 2.6)) + (r() - 0.5) * 0.08]); } strand(o, pts, w, [c, 0.5, s], 0.4 + r() * 0.5); }
  return [wood, o];
}

const hsl = {}, dyed = (tint, h, s, l) => (c, r) => { tint(c, r); c.getHSL(hsl); return c.setHSL(h + (hsl.h - 0.25) * 0.35, s, l * (0.7 + hsl.l * 1.0)); };
const species = (name, tint, build) => ({ scale: ORIGINAL[name].scale ?? 1, tint: dyed(ORIGINAL[name].tint, ...tint), build });
export const SPECIES = {
  pinheiro: species('pinheiro', [0.25, 0.22, 0.15], l => brush(l, 3, { tall: 4.7, foot: 0.5, rad: 1.25, droop: 0.42, many: 900 })),
  cipreste: species('cipreste', [0.21, 0.26, 0.17], l => brush(l, 5, { tall: 4.4, foot: 0.35, rad: 0.68, droop: -0.5, many: 760 })),
  carvalho: species('carvalho', [0.19, 0.4, 0.15], l => ball(l, 7, { tall: 2.7, girth: 0.2, clods: [[0, 3.25, 0, 1.0, 0.85], [0.8, 2.75, 0.35, 0.68, 0.55], [-0.75, 2.8, 0.4, 0.7, 0.58], [-0.1, 2.7, -0.85, 0.72, 0.56]], crumb: 900, size: 0.075, fibres: 60 })),
  betula: species('betula', [0.165, 0.42, 0.19], l => ball(l, 9, { tall: 3.1, girth: 0.1, clods: [[0, 3.5, 0, 0.62, 0.8], [0.4, 2.8, 0.15, 0.45, 0.45], [-0.36, 2.9, -0.2, 0.46, 0.5]], crumb: 600, size: 0.06, fibres: 40, hex: 0x8f8a7c, lean: 0.14 })),
  macieira: species('macieira', [0.21, 0.36, 0.16], l => ball(l, 11, { tall: 1.6, girth: 0.15, clods: [[0, 2.0, 0, 0.88, 0.62], [0.55, 1.75, -0.4, 0.55, 0.42], [-0.5, 1.8, 0.35, 0.55, 0.44]], crumb: 600, size: 0.065, fibres: 40, lean: 0.18 })),
  ipe: { scale: ORIGINAL.ipe.scale ?? 1, tint: (c, r) => { ORIGINAL.ipe.tint(c, r); c.getHSL(hsl); return hsl.h < 0.5 ? c.setHSL(0.115, 0.5, 0.25) : c.setHSL(0.01, 0.28, 0.27); }, build: l => ball(l, 13, { tall: 2.6, girth: 0.15, clods: [[0, 3, 0, 0.9, 0.55], [0.65, 2.7, 0.35, 0.58, 0.4], [-0.6, 2.7, -0.35, 0.6, 0.42]], crumb: 700, size: 0.065, fibres: 50, lean: 0.2 }) },
  salgueiro: species('salgueiro', [0.17, 0.34, 0.2], l => willow(l, 15)),
  arbusto: species('arbusto', [0.2, 0.2, 0.12], l => { const r = rng(17), o = heap(); for (const c of [[0, 0.42, 0, 0.72, 0.5], [0.55, 0.32, 0.25, 0.5, 0.36], [-0.5, 0.32, 0.3, 0.48, 0.36]]) { clod(o, Math.min(3, l + 1), [c[0], c[1], c[2], c[3] * 0.72, c[4] * 0.8], c[0] * 9, 0.6); tangle(o, r, l, c, 95, 0.026); } return [o]; }),
};
const NAMES = Object.keys(SPECIES), models = new Map();
function modelOf(name, level) { const key = name + level; if (!models.has(key)) models.set(key, merge(SPECIES[name].build(level))); return models.get(key); }
const kit = { SPECIES, modelOf, material: flock };
export const MODELS = NAMES.length * 4;
export const prepareModel = i => { modelOf(NAMES[i % NAMES.length], 3 - Math.floor(i / NAMES.length)); };
export const createForests = (beds, options) => plant(beds, { ...options, kit });
export const createForest = (trees, r, options) => createForests([[trees, r]], options);
