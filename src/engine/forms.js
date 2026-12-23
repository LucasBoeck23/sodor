// Formas de modelagem fina: chanfro, cápsula, ovo e torneado. Todas saem de parâmetros, como as formas básicas de geo.js.
// O chanfro usa a normal da face vizinha em cada canto: a luz desliza pela borda como numa peça usinada,
// e a caixa chanfrada tem os mesmos 24 vértices da caixa comum.
import * as T from '../../vendor/three.min.js';

const build = (pos, nor, idx) => {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
};

export function bevelBox(w, h, d, k) {
  const half = [w / 2, h / 2, d / 2], pos = [], nor = [], idx = [], at = new Map();
  const id = (axis, s) => {
    const key = axis + ',' + s;
    if (!at.has(key)) { at.set(key, pos.length / 3); for (let a = 0; a < 3; a++) { pos.push(s[a] * (half[a] - (a === axis ? 0 : k))); nor.push(a === axis ? s[a] : 0); } }
    return at.get(key);
  };
  const tri = (a, b, c) => { // vira a face para fora
    const p = i => pos.slice(i * 3, i * 3 + 3), [A, B, C] = [p(a), p(b), p(c)], u = B.map((v, i) => v - A[i]), v = C.map((q, i) => q - A[i]);
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    n[0] * (A[0] + B[0] + C[0]) + n[1] * (A[1] + B[1] + C[1]) + n[2] * (A[2] + B[2] + C[2]) > 0 ? idx.push(a, b, c) : idx.push(a, c, b);
  };
  const quad = (a, b, c, e) => { tri(a, b, c); tri(a, c, e); }, PM = [-1, 1];
  for (let a = 0; a < 3; a++) {
    const b = (a + 1) % 3, c = (a + 2) % 3, s = (x, y, z) => { const o = []; o[a] = x; o[b] = y; o[c] = z; return o; };
    for (const x of PM) quad(id(a, s(x, -1, -1)), id(a, s(x, 1, -1)), id(a, s(x, 1, 1)), id(a, s(x, -1, 1)));
    for (const x of PM) for (const y of PM) quad(id(a, s(x, y, -1)), id(a, s(x, y, 1)), id(b, s(x, y, 1)), id(b, s(x, y, -1))); // aresta entre as faces a e b
  }
  for (const x of PM) for (const y of PM) for (const z of PM) tri(id(0, [x, y, z]), id(1, [x, y, z]), id(2, [x, y, z]));
  return build(pos, nor, idx);
}

/** Superfície de revolução em y. rows = [[raio, y, normal para fora, normal para cima], ...] de baixo para cima. */
function revolve(rows, seg, sx = 1, sz = 1) {
  const pos = [], nor = [], idx = [], n = seg + 1;
  for (const [r, y, nr, ny] of rows) for (let i = 0; i <= seg; i++) {
    const a = i / seg * Math.PI * 2, c = Math.sin(a), s = Math.cos(a), x = nr * c / sx, z = nr * s / sz, l = Math.hypot(x, ny, z) || 1;
    pos.push(r * c * sx, y, r * s * sz); nor.push(x / l, ny / l, z / l);
  }
  for (let k = 0; k < rows.length - 1; k++) {
    if (rows[k].cut) continue;
    for (let i = 0; i < seg; i++) { const a = k * n + i, b = a + n; if (rows[k][0] > 1e-5) idx.push(a, a + 1, b + 1); if (rows[k + 1][0] > 1e-5) idx.push(a, b + 1, b); }
  }
  return build(pos, nor, idx);
}
export const bevelCyl = (rt, rb, h, seg, k) => {
  const y = h / 2, t = (rb - rt) / h;
  return revolve([[0, -y, 0, -1], [Math.max(0, rb - k), -y, 0, -1], [rb, -y + k, 1, t], [rt, y - k, 1, t], [Math.max(0, rt - k), y, 0, 1], [0, y, 0, 1]], seg);
};
/** Cápsula em pé, com raio rt em cima e rb embaixo; len = distância entre os centros das pontas. */
export const capsule = (rt, rb, len, seg, rings) => {
  const rows = [];
  for (const [r, y, from] of [[rb, -len / 2, -1], [rt, len / 2, 0]]) for (let i = 0; i <= rings; i++) { const a = (from + i / rings) * Math.PI / 2; rows.push([Math.cos(a) * r, y + Math.sin(a) * r, Math.cos(a), Math.sin(a)]); }
  return revolve(rows, seg);
};
export const egg = (rx, ry, rz, seg, rings) => revolve(Array.from({ length: rings + 1 }, (_, i) => { const a = (i / rings - 0.5) * Math.PI; return [Math.max(0, Math.cos(a)), Math.sin(a) * ry, Math.cos(a), Math.sin(a) / ry]; }), seg, rx, rz);
/** Torneado: flat = raio, altura, raio, altura... de baixo para cima. Canto com mais de 40 graus fica vivo. sx, sz achatam. */
export function lathe(seg, sx, sz, ...flat) {
  const p = [];
  for (let i = 0; i < flat.length; i += 2) p.push([flat[i], flat[i + 1]]);
  const dir = i => { const x = p[i + 1][0] - p[i][0], y = p[i + 1][1] - p[i][1], l = Math.hypot(x, y) || 1; return [y / l, -x / l]; }, rows = [];
  for (let i = 0; i < p.length; i++) {
    const a = i ? dir(i - 1) : dir(0), b = i < p.length - 1 ? dir(i) : a;
    if (a[0] * b[0] + a[1] * b[1] < 0.77) { rows.push(Object.assign([...p[i], ...a], { cut: true }), [...p[i], ...b]); }
    else rows.push([...p[i], a[0] + b[0], a[1] + b[1]]);
  }
  return revolve(rows, seg, sx, sz);
}
