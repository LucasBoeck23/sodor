// Árvores instanciadas: milhares custam uma chamada de desenho por espécie e bloco.
// Para criar uma espécie, acrescente uma entrada em SPECIES. A copa é branca no modelo e recebe a cor de "tint".
// Quatro níveis: 0 = de perto, 1 = médio, 2 = sem folhinhas soltas, 3 = copas com poucas faces.
// Em todos a espécie mantém a forma e a cor: de longe ela perde detalhe, não vira outra árvore.
import * as T from '../../vendor/three.min.js';
import { Bag, foliage } from '../engine/geo.js';
import { drawSeen, seenFirst } from '../engine/unseen.js';
import { SKIN, skinByte } from '../engine/skins.js';

const LEAF = skinByte(SKIN.folha);
const bump = (x, y, z) => Math.sin(x * 3.1 + 1.7) * Math.sin(y * 2.9 + 0.4) * Math.sin(z * 3.3 + 2.1) * 0.6 + Math.sin(x * 7.3 + z * 2) * Math.sin(y * 6.7 + x) * Math.sin(z * 7.9 + y * 2) * 0.4;

/** Junta geometrias (posição, normal, cor, índice) em uma só. */
export function merge(parts) {
  let nv = 0, ni = 0;
  for (const p of parts) { nv += p.pos.length / 3; ni += p.idx ? p.idx.length : p.pos.length / 3; }
  const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), col = new Uint8Array(nv * 4), idx = new Uint16Array(ni);
  let v = 0, i = 0;
  for (const p of parts) {
    const n = p.pos.length / 3;
    pos.set(p.pos, v * 3); nor.set(p.nor, v * 4); col.set(p.col, v * 4);
    for (let k = 0, m = p.idx ? p.idx.length : n; k < m; k++) idx[i++] = v + (p.idx ? p.idx[k] : k);
    v += n;
  }
  // As esferas do Three.js repetem cada vértice em até 6 triângulos. Iguais viram um só: mesma imagem, bem menos conta.
  const seen = new Map(), bits = new Uint32Array(pos.buffer), n32 = new Uint32Array(nor.buffer), c32 = new Uint32Array(col.buffer), to = new Uint16Array(v);
  let n = 0;
  for (let k = 0; k < v; k++) {
    const key = `${bits[k * 3]},${bits[k * 3 + 1]},${bits[k * 3 + 2]},${n32[k]},${c32[k]}`;
    let at = seen.get(key);
    if (at === undefined) { seen.set(key, at = n++); pos.copyWithin(at * 3, k * 3, k * 3 + 3); n32[at] = n32[k]; c32[at] = c32[k]; }
    to[k] = at;
  }
  for (let k = 0; k < ni; k++) idx[k] = to[idx[k]];
  // Galho dentro da copa, copa dentro de outra copa e fundo virado para o chão: a câmera nunca vê.
  const owner = new Uint8Array(ni / 3), p3 = i => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
  let first = 0, tri = 0;
  parts.forEach((p, k) => { const many = (p.idx ? p.idx.length : p.pos.length / 3) / 3; owner.fill(k, first, first += many); });
  const down = i => nor[i * 4 + 1] < -126; // mais rígido que nas casas: a árvore nasce um pouco inclinada
  const seenCount = seenFirst(idx, (a, b, c) => {
    const me = owner[tri++], A = p3(a), B = p3(b), C = p3(c);
    return (down(a) && down(b) && down(c) && flat(A, B, C)) || parts.some((p, k) => k !== me && p.inside?.(...A) && p.inside(...B) && p.inside(...C));
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos.slice(0, n * 3), 3));
  g.setAttribute('normal', new T.BufferAttribute(nor.slice(0, n * 4), 4, true));
  g.setAttribute('color', new T.BufferAttribute(col.slice(0, n * 4), 4, true));
  g.setIndex(new T.BufferAttribute(idx, 1));
  g.userData.seen = seenCount;
  return g;
}
/** A face está mesmo deitada? Na folhagem, a normal é inventada para a luz. */
const flat = (a, b, c) => Math.abs(a[1] - b[1]) < 1e-4 && Math.abs(b[1] - c[1]) < 1e-4;
export const solid = draw => { const g = draw(new Bag()).geometry(), a = g.attributes; return { pos: a.position.array, nor: a.normal.array, col: a.color.array, idx: g.index.array }; };

let coarse = 0; // simplificação em uso enquanto um modelo é montado: 0, 1 (nível 2) ou 2 (nível 3)
/** Tufo de folhagem: esfera irregular, mais escura embaixo e nas reentrâncias, como espuma de maquete. */
function tuft(x, y, z, rx, ry, detail, { rough = 0.2, dark = 0.5, leaves = [46, 90, 170][detail - 1] ?? 0, seed = x * 5 + z * 3 + y } = {}) {
  if (coarse) leaves = 0;
  if (coarse === 2 && detail) { detail = 0; rx *= 1.1; ry *= 1.1; } // com poucas faces a copa encolhe um pouco: compensa
  const src = new T.IcosahedronGeometry(1, detail).attributes.position.array, n = src.length / 3, pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), col = new Uint8Array(n * 4);
  const out = (a, b, c) => 1 + bump(a * 1.5 + seed, b * 1.5, c * 1.5 - seed) * rough * 1.6;
  for (let i = 0; i < n; i++) {
    const a = src[i * 3], b = src[i * 3 + 1], c = src[i * 3 + 2], d = out(a, b, c), e = 0.12;
    pos[i * 3] = x + a * d * rx; pos[i * 3 + 1] = y + b * d * ry; pos[i * 3 + 2] = z + c * d * rx;
    // Inclina a normal conforme o relevo, para a luz desenhar os volumes.
    let nx = a - (out(a + e, b, c) - d) / e * 0.8, ny = b * rx / ry - (out(a, b + e, c) - d) / e * 0.8, nz = c - (out(a, b, c + e) - d) / e * 0.8;
    const l = Math.hypot(nx, ny, nz) || 1, shade = Math.max(0.25, Math.min(1, dark + (1 - dark) * (b * 0.5 + 0.5) + (d - 1) * 0.9));
    nor.set([nx / l * 127, ny / l * 127, nz / l * 127, 0], i * 4);
    col.set([shade * 255, shade * 255, shade * 245, LEAF], i * 4);
  }
  // Folga para as facetas, que passam um pouco por dentro da curva, e para o balanço do vento.
  const k = [0.7, 0.8, 0.88, 0.92][detail];
  const inside = (px, py, pz) => { const a = (px - x) / rx, b = (py - y) / ry, c = (pz - z) / rx, l = Math.hypot(a, b, c); return l < 0.05 || l < out(a / l, b / l, c / l) * k; };
  if (!leaves) return { pos, nor, col, inside };
  // Folhinhas soltas por cima: quebram o contorno liso da copa.
  const P = [...pos], N = [...nor], C = [...col], u = new T.Vector3(), w = new T.Vector3(), o = new T.Vector3();
  for (let i = 0; i < leaves; i++) {
    const h = 1 - 1.75 * (i + 0.5) / leaves, a = i * 2.39996 + seed, q = Math.sqrt(1 - h * h), z1 = fract(i * 0.618 + seed), z2 = fract(i * 0.7548 + seed);
    o.set(Math.cos(a) * q, h, Math.sin(a) * q);
    const d = out(o.x, o.y, o.z) * (0.98 + z1 * 0.09), s = (0.1 + z2 * 0.07) * 1.15, cx = x + o.x * d * rx, cy = y + o.y * d * ry, cz = z + o.z * d * rx;
    u.set(-o.z, 0, o.x).normalize().applyAxisAngle(o, z2 * 6.28); w.crossVectors(o, u).addScaledVector(o, 0.55).normalize();
    const shade = Math.max(0.3, Math.min(1, (dark + (1 - dark) * (h * 0.5 + 0.5)) * (0.78 + z1 * 0.42))) * 255;
    const pt = (k, l) => { P.push(cx + u.x * k * s + w.x * l * s, cy + u.y * k * s + w.y * l * s, cz + u.z * k * s + w.z * l * s); N.push(o.x * 110, (o.y * 0.8 + 0.2) * 110, o.z * 110, 0); C.push(shade, shade, shade * 0.95, LEAF); };
    pt(-0.7, 0); pt(0.7, 0); pt(0, 1.7); pt(0.7, 0); pt(-0.7, 0); pt(0, -1.1);
  }
  return { pos: P, nor: N, col: C, inside };
}
const fract = v => v - Math.floor(v);

/** Saia de galhos do pinheiro, com pontas caídas. */
function skirt(y, r, h, tips, turn) {
  if (coarse === 2) tips = 4;
  const pos = [], nor = [], col = [], idx = [], n = tips * 2;
  const put = (a, rad, yy, up, s) => { pos.push(Math.cos(a) * rad, yy, Math.sin(a) * rad); const l = Math.hypot(1, up); nor.push(Math.cos(a) / l * 127, up / l * 127, Math.sin(a) / l * 127, 0); col.push(s * 255, s * 255, s * 250, LEAF); };
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + turn, tip = i % 2 === 0;
    put(a, 0.03, y + h, 1.2, 0.62); put(a, r * 0.5, y + h * 0.4, 1.3, tip ? 0.85 : 0.6); put(a, tip ? r : r * 0.68, tip ? y - h * 0.1 : y + h * 0.12, 0.8, tip ? 1 : 0.5);
  }
  for (let i = 0; i < n; i++) { const a = i * 3, b = (i + 1) % n * 3; idx.push(a, b + 1, a + 1, a + 1, b + 1, b + 2, a + 1, b + 2, a + 2); }
  return { pos, nor, col, idx };
}
const trunk = (hex, h, r, branches = []) => solid(b => {
  b.skin(SKIN.rocha).cyl(r * 0.6, r, h, 7, hex, 0, h / 2, 0).cyl(r, r * 1.7, 0.3, 7, hex, 0, 0.1, 0);
  if (coarse < 2) for (const [a, y, len, tilt] of branches) b.cyl(r * 0.25, r * 0.5, len, 5, hex, Math.cos(a) * Math.sin(tilt) * len / 2, y + Math.cos(tilt) * len / 2, Math.sin(a) * Math.sin(tilt) * len / 2, Math.sin(a) * tilt, 0, -Math.cos(a) * tilt);
  return b;
});

export const SPECIES = {
  pinheiro: { build: d => [trunk(0x5e4330, 1.1, 0.17), ...[[0.7, 1.35, 1.3], [1.35, 1.16, 1.2], [2, 0.95, 1.1], [2.6, 0.72, 1], [3.15, 0.5, 0.95]].slice(0, d ? 4 : 5).map(([y, r, h], i) => skirt(y, r, h, d ? 6 : 10, i * 0.7))],
    tint: (c, r) => c.setHSL(0.36 + r() * 0.05, 0.36, 0.2 + r() * 0.09) },
  cipreste: { build: d => [trunk(0x5e4330, 0.9, 0.13), tuft(0, 2.5, 0, 0.62, 2.1, d ? 2 : 3, { rough: 0.1, leaves: d ? 90 : 300 })],
    tint: (c, r) => c.setHSL(0.3 + r() * 0.04, 0.42, 0.2 + r() * 0.06) },
  carvalho: { build: d => { const k = d ? 1 : 3; return [trunk(0x6b4a30, 1.5, 0.24, [[0.4, 0.9, 1.1, 0.7], [2.6, 1, 1, 0.8], [4.6, 0.9, 1, 0.75]]),
    tuft(0, 2.6, 0, 1.15, 0.95, k), tuft(0.95, 2.05, 0.35, 0.82, 0.68, k), tuft(-0.85, 2.1, 0.45, 0.8, 0.66, k), tuft(-0.1, 2, -0.95, 0.85, 0.68, k)]; },
    tint: (c, r) => c.setHSL(0.235 + r() * 0.07, 0.5, 0.27 + r() * 0.1) },
  betula: { build: d => { const k = d ? 1 : 2; return [trunk(0xe6e0d0, 2.4, 0.12, [[1, 1.4, 0.9, 0.6], [4, 1.7, 0.8, 0.6]]),
    tuft(0, 3.2, 0, 0.7, 0.85, k), tuft(0.5, 2.5, 0.2, 0.55, 0.55, k), tuft(-0.45, 2.7, -0.25, 0.55, 0.6, k), tuft(-0.1, 2.15, 0.45, 0.5, 0.42, k)]; },
    tint: (c, r) => c.setHSL(0.17 + r() * 0.07, 0.56, 0.38 + r() * 0.09) },
  macieira: { build: d => { const k = d ? 1 : 3; return [trunk(0x6b4a30, 1.1, 0.19, [[0.8, 0.7, 0.8, 0.8], [3.8, 0.7, 0.8, 0.8]]), tuft(0, 1.85, 0, 1.12, 0.86, k), tuft(0.6, 1.6, -0.5, 0.65, 0.55, k),
    ...(d ? [] : [solid(b => { for (let i = 0; i < 16; i++) { const a = i * 2.4, h = -0.45 + i % 5 * 0.27, q = Math.sqrt(1 - h * h) * 1.14; b.ball(0.095, 0xd2301f, Math.cos(a) * q, 1.85 + h * 0.92, Math.sin(a) * q, 0); } return b; })])]; },
    tint: (c, r) => c.setHSL(0.27 + r() * 0.04, 0.5, 0.31 + r() * 0.07) },
  ipe: { build: d => { const k = d ? 1 : 3; return [trunk(0x64503f, 1.9, 0.18, [[0.2, 1.2, 1.1, 0.7], [2.3, 1.3, 1, 0.7], [4.4, 1.2, 1.1, 0.7]]), tuft(0, 2.75, 0, 1.05, 0.62, k, { rough: 0.28 }), tuft(0.8, 2.35, 0.4, 0.68, 0.44, k, { rough: 0.28 }), tuft(-0.75, 2.4, -0.4, 0.7, 0.44, k, { rough: 0.28 })]; },
    tint: (c, r) => r() < 0.55 ? c.setHSL(0.125 + r() * 0.015, 0.9, 0.52) : c.setHSL(0.9 + r() * 0.03, 0.55, 0.62) },
  salgueiro: { build: d => [trunk(0x6a5842, 1.7, 0.26, [[1, 1.1, 1, 0.6], [4, 1.1, 1, 0.6]]), tuft(0, 2.75, 0, 1.15, 0.7, d ? 1 : 3),
    ...Array.from({ length: d ? 6 : 11 }, (_, i, n = d ? 6 : 11) => { const a = i / n * Math.PI * 2; return tuft(Math.cos(a) * 1.12, 1.75 - i % 3 * 0.14, Math.sin(a) * 1.12, 0.36, 1.05, d ? 0 : 1, { rough: 0.25, dark: 0.62 }); })],
    tint: (c, r) => c.setHSL(0.21 + r() * 0.04, 0.44, 0.36 + r() * 0.06) },
  arbusto: { scale: 0.62, build: d => { const k = d ? 1 : 2; return [tuft(0, 0.45, 0, 0.8, 0.6, k), tuft(0.6, 0.35, 0.3, 0.55, 0.45, k), tuft(-0.45, 0.35, 0.4, 0.5, 0.42, k)]; },
    tint: (c, r) => c.setHSL(0.24 + r() * 0.08, 0.46, 0.27 + r() * 0.1) },
};
const models = new Map();
function modelOf(name, level) {
  const key = name + level;
  if (!models.has(key)) {
    coarse = Math.max(0, level - 1);
    try { models.set(key, merge(SPECIES[name].build(Math.min(1, level)))); } finally { coarse = 0; }
  }
  return models.get(key);
}

/** Monta antes da hora o modelo i, de 0 a MODELS - 1: feito só quando a árvore aparece, daria um engasgo. */
export const MODELS = Object.keys(SPECIES).length * 4;
export const prepareModel = i => { const names = Object.keys(SPECIES); modelOf(names[i % names.length], 3 - Math.floor(i / names.length)); };

/** Um bosque. trees = { espécie: [[x, y, z], ...] }; r = sorteio (a mesma semente dá as mesmas árvores). */
export const createForest = (trees, r, options) => createForests([[trees, r]], options);

/** Vários bosques desenhados juntos: beds = [[trees, r], ...].
 * area = { x, z, w, d, cuts }: corta tudo em cuts x cuts partes, e as que estão fora da tela não são processadas. */
export function createForests(beds, { level = 0, min = 0.75, max = 1.35, area = null, kit = { SPECIES, modelOf, material: foliage } } = {}) {
  const parts = new Map(), list = [];
  const side = (v, from, size) => Math.max(0, Math.min(area.cuts - 1, Math.floor((v - from) / size * area.cuts)));
  for (const [trees, r] of beds) {
    const groups = new Map(); // o sorteio segue a ordem do grupo, então juntar ou cortar não muda nenhuma árvore
    for (const [species, spots] of Object.entries(trees)) { groups.set(species, spots.map(spot => ({ species, spot, r }))); }
    for (const [name, items] of groups) for (const item of items) {
      const [x, , z] = item.spot, key = name + (area ? side(z, area.z, area.d) * area.cuts + side(x, area.x, area.w) : 0);
      if (!parts.has(key)) parts.set(key, { name, many: 0, next: 0, object: null });
      item.part = parts.get(key);
      item.part.many++;
      list.push(item);
    }
  }
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), k = new T.Vector3(), c = new T.Color();
  for (const { species, spot: [x, y, z], r, part } of list) {
    const object = part.object ??= new T.InstancedMesh(kit.modelOf(part.name, level), kit.material, part.many), i = part.next++;
    const { tint, scale = 1 } = kit.SPECIES[species], s = (min + r() * (max - min)) * scale;
    q.setFromEuler(e.set((r() - 0.5) * 0.12, r() * 6.28, (r() - 0.5) * 0.12));
    object.setMatrixAt(i, m.compose(p.set(x, y - 0.1, z), q, k.set(s, s * (0.88 + r() * 0.34), s)));
    object.setColorAt(i, tint(c, r));
  }
  return [...parts.values()].map(({ object }) => {
    object.computeBoundingSphere();
    object.castShadow = object.receiveShadow = true;
    drawSeen(object, object.geometry.userData.seen);
    return object;
  });
}
