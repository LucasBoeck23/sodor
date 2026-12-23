// Ornamentos pintados: filetes, arabescos e números. São fitas chatas sobre a lataria, com dois triângulos por trecho.
import * as T from '../../vendor/three.min.js';

const LIFT = 0.012; // distância da lataria, para as duas superfícies não brigarem

/** Uma face onde se pinta. o = centro; side = 1 ou -1 (laterais, x) ou 'front' / 'back' (z). */
export function face(x, y, z, side) {
  return typeof side === 'number' ? { o: [x + side * LIFT, y, z], u: [0, 0, -side], n: [side, 0, 0] }
    : { o: [x, y, z + (side === 'front' ? LIFT : -LIFT)], u: [side === 'front' ? 1 : -1, 0, 0], n: [0, 0, side === 'front' ? 1 : -1] };
}

/** Fita ao longo de path = [[direita, cima], ...] vista de frente. width pode afinar: [começo, fim]. */
export function trace(b, { o, u, n }, path, width, hex, closed = false) {
  const pts = closed ? [...path, path[0], path[1]] : path, pos = [], nor = [], idx = [], [w0, w1] = Array.isArray(width) ? width : [width, width];
  const count = closed ? pts.length - 1 : pts.length;
  for (let i = 0; i < count; i++) {
    const p = pts[i], a = i ? pts[i - 1] : closed ? path[path.length - 1] : p, c = pts[i + 1] ?? p;
    const d0 = unit(p[0] - a[0], p[1] - a[1]) ?? unit(c[0] - p[0], c[1] - p[1]), d1 = unit(c[0] - p[0], c[1] - p[1]) ?? d0;
    const m = unit(d0[0] + d1[0], d0[1] + d1[1]) ?? d1, k = Math.min(1.6, 1 / Math.max(0.3, m[0] * d1[0] + m[1] * d1[1])) * (w0 + (w1 - w0) * i / (count - 1)) / 2;
    for (const s of [-1, 1]) {
      const r = p[0] - m[1] * k * s, y = p[1] + m[0] * k * s;
      pos.push(o[0] + u[0] * r, o[1] + y, o[2] + u[2] * r);
      nor.push(...n);
    }
    if (i) { const q = i * 2; idx.push(q - 2, q, q + 1, q - 2, q + 1, q - 1); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  g.userData.thick = Math.max(w0, w1); // de longe, o filete some antes de tremular
  return b.add(g, hex);
}
const unit = (x, y) => { const l = Math.hypot(x, y); return l > 1e-6 ? [x / l, y / l] : null; };
const arc = (x, y, r, a0, a1, n = 6, ry = r) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + Math.cos(a) * r, y + Math.sin(a) * ry]; });
const P = Math.PI;

/** Moldura com os cantos recortados para dentro, como nas locomotivas antigas. */
export function frame(b, f, w, h, hex, { r = 0.12, line = 0.035 } = {}) {
  const x = w / 2, y = h / 2;
  return trace(b, f, [...arc(x, y, r, -P / 2, -P, 5), ...arc(-x, y, r, 0, -P / 2, 5), ...arc(-x, -y, r, P / 2, 0, 5), ...arc(x, -y, r, P, P / 2, 5)], line, hex, true);
}
/** Arabesco: um caule que se enrola nas duas pontas. fx, fy = 1 ou -1 espelham. */
export function scroll(b, f, x, y, size, hex, fx = 1, fy = 1) {
  const put = path => path.map(([a, c]) => [x + a * size * fx, y + c * size * fy]);
  const curl = (cx, cy, r, from, turns, n = 15) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = from + turns * P * 2 * t, q = r * (1 - t * 0.82); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; });
  const w = 0.1 * size;
  trace(b, f, put([[-1, -0.1], [-0.6, -0.22], [-0.1, -0.2], ...curl(0.35, 0.12, 0.33, -P * 0.6, 1.35)]), [w * 0.5, w], hex);
  trace(b, f, put([[-0.45, -0.21], ...curl(-0.38, 0.13, 0.21, -P * 0.35, 1.2, 12)]), [w, w * 0.6], hex);
  return trace(b, f, put([[0.1, -0.2], [0.5, -0.32], [0.95, -0.2], [1.1, -0.02]]), [w, w * 0.2], hex); // folha solta
}

const DIGITS = {
  0: [arc(0.3, 0.5, 0.28, 0, P * 2, 16, 0.48)], 1: [[[0.08, 0.76], [0.32, 0.98], [0.32, 0.02]], [[0.1, 0.03], [0.54, 0.03]]],
  2: [[...arc(0.3, 0.7, 0.26, P * 0.95, -P * 0.2, 8), [0.04, 0.04], [0.58, 0.04]]], 3: [[...arc(0.28, 0.74, 0.23, P * 0.85, -P * 0.45, 8), ...arc(0.28, 0.27, 0.27, P * 0.45, -P * 0.85, 9)]],
  4: [[[0.42, 0.02], [0.42, 0.98], [0.02, 0.3], [0.6, 0.3]]], 5: [[[0.54, 0.96], [0.12, 0.96], [0.08, 0.55], ...arc(0.28, 0.31, 0.28, P * 0.6, -P * 0.85, 10)]],
  6: [[[0.5, 0.94], [0.2, 0.66], ...arc(0.3, 0.29, 0.26, P * 0.85, P * 2.85, 14)]], 7: [[[0.03, 0.96], [0.57, 0.96], [0.2, 0.02]]],
  8: [arc(0.3, 0.74, 0.21, 0, P * 2, 14, 0.22), arc(0.3, 0.27, 0.26, 0, P * 2, 14, 0.25)], 9: [[[0.1, 0.06], [0.4, 0.34], ...arc(0.3, 0.71, 0.26, -P * 0.15, P * 1.85, 14)]],
};
/** Número centrado na face. */
export function number(b, f, value, h, hex) {
  const text = String(value), step = 0.74, x0 = -(text.length * step - 0.14) / 2;
  [...text].forEach((d, i) => { for (const p of DIGITS[d]) trace(b, f, p.map(([x, y]) => [(x0 + i * step + x) * h, (y - 0.5) * h]), h * 0.15, hex); });
  return b;
}
/** Fila de rebites entre dois pontos. */
export function rivets(b, hex, [x0, y0, z0], [x1, y1, z1], n, r = 0.028) {
  for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0; b.box(r * 1.5, r * 1.5, r * 1.5, hex, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t); }
  return b;
}
/** Peça torneada: profile = [[raio, altura], ...] de baixo para cima, em pé. */
export const turned = (profile, sides = 18) => new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(r, y)), sides);
