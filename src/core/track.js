// Malha ferroviária: grafo dirigido de vias, cada via amostrada em passo uniforme.
import { S, RAIL_Y, NODES, EDGES } from './map.js';

const STEP = 0.5;

function hermite(p0, p1, m0, m1, h, t) {
  const t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * p0 + (t3 - 2 * t2 + t) * h * m0 + (3 * t2 - 2 * t3) * p1 + (t3 - t2) * h * m1;
}

function buildCurve(a, b, via) {
  const pts = [[a.x * S, a.y, a.z * S], ...via.map(([x, z, y]) => [x * S, y ?? RAIL_Y, z * S]), [b.x * S, b.y, b.z * S]];
  const n = pts.length;
  const chord = [];
  for (let i = 0; i < n - 1; i++) chord.push(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][2] - pts[i][2]));
  const tan = pts.map((p, i) => {
    if (i === 0) return [a.d[0], 0, a.d[1]];
    if (i === n - 1) return [b.d[0], 0, b.d[1]];
    const h0 = chord[i - 1], h1 = chord[i], t = [0, 1, 2].map(k =>
      ((p[k] - pts[i - 1][k]) / h0 * h1 + (pts[i + 1][k] - p[k]) / h1 * h0) / (h0 + h1));
    const l = Math.hypot(t[0], t[2]);
    return [t[0] / l, t[1] / l, t[2] / l];
  });
  const dense = [];
  for (let i = 0; i < n - 1; i++) {
    const m = Math.ceil(chord[i] * 12);
    for (let j = i ? 1 : 0; j <= m; j++)
      dense.push([0, 1, 2].map(k => hermite(pts[i][k], pts[i + 1][k], tan[i][k], tan[i + 1][k], chord[i], j / m)));
  }
  const acc = [0];
  for (let i = 1; i < dense.length; i++)
    acc.push(acc[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1], dense[i][2] - dense[i - 1][2]));
  const len = acc[acc.length - 1], count = Math.round(len / STEP);
  const p = new Float32Array((count + 1) * 3);
  let j = 0;
  for (let i = 0; i <= count; i++) {
    const s = len * i / count;
    while (j < acc.length - 2 && acc[j + 1] < s) j++;
    const t = (s - acc[j]) / (acc[j + 1] - acc[j]);
    for (let k = 0; k < 3; k++) p[i * 3 + k] = dense[j][k] + (dense[j + 1][k] - dense[j][k]) * t;
  }
  return { p, len, count };
}

export function buildTrack() {
  const nodes = [], byName = {};
  for (const [name, d] of Object.entries(NODES)) {
    const node = { id: nodes.length, name, y: RAIL_Y, clear: 10, ...d, ins: [], outs: [], sw: 0, lockedBy: -1 };
    byName[name] = node;
    nodes.push(node);
  }
  const edges = EDGES.map((e, id) => {
    const a = byName[e.from], b = byName[e.to];
    const edge = { id, name: e.id, from: a.id, to: b.id, station: e.station ?? -1, siding: !!e.siding, ...buildCurve(a, b, e.via || []), owner: -1, signal: 0 };
    a.outs.push(id);
    b.ins.push(id);
    return edge;
  });
  // Sinal: em junções fica antes do ponto onde as vias se encostam.
  for (const e of edges) e.signal = e.len - (nodes[e.to].ins.length > 1 ? 15.5 : 3);
  return { nodes, edges };
}

/** Posição em s (saturado à via). Escreve em out[0..2], sem alocar. */
export function sampleEdge(edge, s, out) {
  let f = s / edge.len * edge.count;
  f = f < 0 ? 0 : f > edge.count ? edge.count : f;
  let i = f | 0;
  if (i === edge.count) i--;
  f -= i;
  const p = edge.p, a = i * 3;
  out[0] = p[a] + (p[a + 3] - p[a]) * f;
  out[1] = p[a + 1] + (p[a + 4] - p[a + 1]) * f;
  out[2] = p[a + 2] + (p[a + 5] - p[a + 2]) * f;
  return out;
}

/** Posição + direção horizontal unitária. Só para montagem do cenário (aloca). */
export function frameAt(edge, s) {
  const a = sampleEdge(edge, s - 0.4, [0, 0, 0]), b = sampleEdge(edge, s + 0.4, [0, 0, 0]), p = sampleEdge(edge, s, [0, 0, 0]);
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const dx = (b[0] - a[0]) / l, dz = (b[2] - a[2]) / l;
  // esquerda do sentido de marcha = (dz, -dx)
  return { x: p[0], y: p[1], z: p[2], dx, dz, lx: dz, lz: -dx, ry: Math.atan2(dx, dz) };
}
