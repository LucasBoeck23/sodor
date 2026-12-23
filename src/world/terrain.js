// Relevo da ilha: forma, corte da ferrovia e pintura do chão.
import * as T from '../../vendor/three.min.js';
import { createField } from '../engine/field.js';
import { RIVER, ROADS, MOUNTAINS, ISLAND, LAKES, SIZE } from '../core/map.js';

export const W = SIZE.w, H = SIZE.h;
const NX = W + 1, NZ = H + 1; // grade de 1 unidade

const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

function hash(x, z) { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }
export function noise(x, z) {
  const i = Math.floor(x), j = Math.floor(z), u = smooth(0, 1, x - i), w = smooth(0, 1, z - j);
  const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
  return (a + (b - a) * u) * (1 - w) + (c + (d - c) * u) * w;
}

/** Trechos de 8 em 8 com a caixa em volta: grupo mais longe que o melhor achado é pulado inteiro. */
function groupsOf(poly) {
  if (poly.groups) return poly.groups;
  poly.groups = [];
  for (let a = 0; a < poly.length - 1; a += 8) {
    const b = Math.min(poly.length - 1, a + 8), part = poly.slice(a, b + 1), xs = part.map(p => p[0]), zs = part.map(p => p[1]);
    poly.groups.push({ a, b, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) });
  }
  return poly.groups;
}
/** Distância até a linha. Além de max, devolve max: quem chama não precisa do valor exato lá longe. */
function polyDist(poly, x, z, max = 1e9) {
  let best = max * max;
  for (const g of groupsOf(poly)) {
    const gx = Math.max(g.x0 - x, 0, x - g.x1), gz = Math.max(g.z0 - z, 0, z - g.z1);
    if (gx * gx + gz * gz >= best) continue;
    for (let i = g.a; i < g.b; i++) {
      const [ax, az] = poly[i], [bx, bz] = poly[i + 1], dx = bx - ax, dz = bz - az;
      const t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1);
      const ex = x - ax - dx * t, ez = z - az - dz * t, d2 = ex * ex + ez * ez; // sem raiz no laço: roda milhões de vezes
      if (d2 < best) best = d2;
    }
  }
  return Math.sqrt(best);
}
export function smoothPoly(poly) {
  const c = new T.CatmullRomCurve3(poly.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal');
  return c.getSpacedPoints(poly.length * 7).map(p => [p.x, p.z]);
}
const river = smoothPoly(RIVER);
export const roads = ROADS.map(smoothPoly);
export const riverDist = (x, z) => polyDist(river, x, z);

// Litoral: contorno desenhado (coast) ou oval (a, b).
const coast = ISLAND.coast && smoothPoly([...ISLAND.coast, ISLAND.coast[0]]);
function shore(x, z) {
  if (!coast) return smooth(1.0, 0.9, Math.cbrt(Math.abs(x / ISLAND.a) ** 3 + Math.abs(z / ISLAND.b) ** 3) + (noise(x * 0.06 + 9, z * 0.06) - 0.5) * 0.09);
  let inside = false;
  for (const g of groupsOf(coast)) if (z >= g.z0 && z <= g.z1 && x <= g.x1) for (let i = g.a; i < g.b; i++) {
    const [ax, az] = coast[i], [bx, bz] = coast[i + 1];
    if (az > z !== bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax) inside = !inside;
  }
  return smooth(0, 10, (inside ? 1 : -1) * polyDist(coast, x, z, 20) + (noise(x * 0.06 + 9, z * 0.06) - 0.5) * 9);
}

// Leito do rio: distância ao longo dele e pedras que quebram a correnteza.
const reach = [0];
for (let i = 1; i < river.length; i++) reach.push(reach[i - 1] + Math.hypot(river[i][0] - river[i - 1][0], river[i][1] - river[i - 1][1]));
export const riverRocks = [];
for (let s = 14, n = 0; s < reach[reach.length - 1] - 26; s += 8 + noise(s, 3) * 9, n++) {
  const i = reach.findIndex(v => v > s), [ax, az] = river[i - 1], [bx, bz] = river[i], l = Math.hypot(bx - ax, bz - az), o = (n % 2 ? 1 : -1) * (0.6 + noise(s, 9) * 2.6), t = (s - reach[i - 1]) / l;
  riverRocks.push({ x: ax + (bx - ax) * t - (bz - az) / l * o, z: az + (bz - az) * t + (bx - ax) / l * o, along: s, across: o, size: 0.45 + noise(s, 5) * 0.6 });
}
/** Para a água: posição no curso do rio. mask some na foz, onde o rio vira mar. */
export function riverAt(x, z) {
  let best = 1e9, along = 0, across = 0;
  for (let i = 0; i < river.length - 1; i++) {
    const [ax, az] = river[i], dx = river[i + 1][0] - ax, dz = river[i + 1][1] - az, l2 = dx * dx + dz * dz, t = clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1);
    const ex = x - ax - dx * t, ez = z - az - dz * t, d = ex * ex + ez * ez;
    if (d < best) { best = d; along = reach[i] + t * Math.sqrt(l2); across = Math.sign(ez * dx - ex * dz) * Math.sqrt(d); }
  }
  if (best > 121) return null;
  let wake = 0;
  for (const r of riverRocks) {
    const a = along - r.along + r.size, w = r.size * 0.9 + Math.max(0, a) * 0.16;
    if (a > -0.8 && a < 9) wake = Math.max(wake, Math.exp(-(((across - r.across) / w) ** 2)) * smooth(-0.8, 0.2, a) * smooth(9, 0.5, a));
  }
  return { along, across: clamp(across / 6, -1, 1), mask: smooth(0.35, 0.95, shore(x, z)) * smooth(11, 8.5, Math.sqrt(best)), wake };
}

/** Relevo antes da ferrovia. */
export function natural(x, z) {
  const land = shore(x, z);
  let h = -2.4 + land * 4.2 + land * (noise(x * 0.05, z * 0.05) * 1.6 + noise(x * 0.17, z * 0.17) * 0.35 - 0.6);
  for (const [mx, mz, mh, mr] of MOUNTAINS) {
    const d2 = (x - mx) ** 2 + (z - mz) ** 2;
    if (d2 < mr * mr * 9) h += mh * Math.exp(-d2 / (mr * mr)) * (0.8 + noise(x * 0.14, z * 0.14) * 0.42);
  }
  for (const [lx, lz, lr] of LAKES) h += (-1.6 - h) * smooth(lr, lr - 7, Math.hypot(x - lx, z - lz) + (noise(x * 0.12, z * 0.12) - 0.5) * 6);
  const rd = riverDist(x, z);
  return rd < 11 ? Math.min(h, -1.3 + (h + 1.3) * smooth(2.5, 9, rd)) : h;
}

export const roadDist = (x, z) => { let d = 30; for (const r of roads) d = Math.min(d, polyDist(r, x, z, d)); return d; };

/** Marca em cada via os trechos que passam por dentro da montanha. */
export function markTunnels(edges) {
  for (const e of edges) {
    e.tunnel = new Uint8Array(e.count + 1);
    for (let i = 0; i <= e.count; i++) e.tunnel[i] = natural(e.p[i * 3], e.p[i * 3 + 2]) > e.p[i * 3 + 1] + 6.5 ? 1 : 0;
    // Um túnel só, sem buracos no meio.
    const a = e.tunnel.indexOf(1), b = e.tunnel.lastIndexOf(1);
    if (a >= 0) e.tunnel.fill(1, a, b + 1);
  }
}

/** Calcula as linhas j0..j1 do relevo. Função pura: cada núcleo faz uma faixa. */
export function computeStrip(edges, j0, j1) {
  const a0 = Math.max(0, j0 - 1), a1 = Math.min(NZ, j1 + 1), n = NX * (a1 - a0); // uma linha a mais de cada lado, para a inclinação
  const h = new Float32Array(n), dist = new Float32Array(n).fill(99), railY = new Float32Array(n), flat = new Float32Array(n);
  const under = new Float32Array(n).fill(99), R = 20; // under = distância ao trecho de túnel mais próximo
  for (const e of edges) {
    const fl = e.station >= 0 ? 12 : 3.6;
    for (let i = 0; i <= e.count; i++) {
      const x = e.p[i * 3], z = e.p[i * 3 + 2], ci = Math.round(x + W / 2), cj = Math.round(z + H / 2);
      for (let q = Math.max(a0, cj - R); q <= Math.min(a1 - 1, cj + R); q++)
        for (let p = Math.max(0, ci - R); p <= Math.min(NX - 1, ci + R); p++) {
          const k = (q - a0) * NX + p, dx = p - W / 2 - x, dz = q - H / 2 - z, d = Math.sqrt(dx * dx + dz * dz);
          if (e.tunnel[i]) { if (d < under[k]) under[k] = d; continue; }
          if (d < dist[k]) { dist[k] = d; railY[k] = e.p[i * 3 + 1]; }
          if (d - fl < flat[k] || flat[k] === 0) flat[k] = d - fl;
        }
    }
  }
  for (let j = a0; j < a1; j++) for (let i = 0; i < NX; i++) {
    const k = (j - a0) * NX + i, x = i - W / 2, z = j - H / 2;
    let y = natural(x, z);
    if (dist[k] < 21 && dist[k] <= under[k]) y += (railY[k] - 0.32 - y) * smooth(7, 0, flat[k]) * smooth(8, 10.5, riverDist(x, z));
    h[k] = y;
  }

  // Chão: cor por ponto, como tinta e pó de grama de maquete.
  const m = NX * (j1 - j0), colors = new Float32Array(m * 3), mask = new Float32Array(m), c = new T.Color(), c2 = new T.Color(), rock = new T.Color();
  const at = (i, j) => h[(clamp(j, a0, a1 - 1) - a0) * NX + clamp(i, 0, NX - 1)];
  for (let j = j0; j < j1; j++) for (let i = 0; i < NX; i++) {
    const o = (j - j0) * NX + i, k = (j - a0) * NX + i, x = i - W / 2, z = j - H / 2, y = h[k], dk = dist[k];
    const sx = at(i + 1, j) - at(i - 1, j);
    const sz = at(i, j + 1) - at(i, j - 1);
    const slope = Math.hypot(sx, sz) / 2, grain = hash(x, z);
    c.setHex(0x6f9f45).lerp(c2.setHex(0x94b455), noise(x * 0.09, z * 0.09)).lerp(c2.setHex(0x55863d), noise(x * 0.3 + 5, z * 0.3) * 0.5);
    if (y > 11) c.lerp(c2.setHex(0x8b8f62), smooth(11, 19, y));
    c.lerp(c2.setHex(0x9a8c78).lerp(rock.setHex(0x77695a), noise(x * 0.5, z * 0.9)), smooth(0.7, 1.25, slope));
    if (y > 20) c.lerp(c2.setHex(0xf3f1e8), smooth(20, 24, y));
    c.lerp(c2.setHex(0xe6cf98), smooth(1.5, 0.5, y));
    const rd = y > 0.8 ? roadDist(x, z) : 99;
    if (rd < 2.6 && y > 0.8) c.lerp(c2.setHex(0xcdb58a), smooth(2.2, 1.2, rd));
    if (dk < 4) c.lerp(c2.setHex(0x9c8e74), smooth(3.6, 2, dk) * 0.85);
    c.multiplyScalar(0.93 + grain * 0.14);
    c.toArray(colors, o * 3);
    // Onde nasce grama: fora de praia, pedra, estrada e via.
    mask[o] = smooth(1.3, 1.9, y) * smooth(15, 10, y) * smooth(0.75, 0.45, slope) * smooth(1.7, 2.7, rd) * smooth(2.1, 3.4, dk);
  }
  const from = (j0 - a0) * NX;
  return { heights: h.slice(from, from + m), dist: dist.slice(from, from + m), colors, mask };
}

/** Junta as faixas. Cores e máscara viram textura e somem ao sair daqui. */
async function survey(edges, pool) {
  const n = NX * NZ, heights = new Float32Array(n), dist = new Float32Array(n), colors = new Float32Array(n * 3), mask = new Float32Array(n);
  const slim = edges.map(({ p, count, station, tunnel }) => ({ p, count, station, tunnel })), ROWS = 16, jobs = [];
  for (let j = 0; j < NZ; j += ROWS) jobs.push(pool.run('faixa', { edges: slim, j0: j, j1: Math.min(NZ, j + ROWS) }).then(s => {
    heights.set(s.heights, j * NX); dist.set(s.dist, j * NX); mask.set(s.mask, j * NX); colors.set(s.colors, j * NX * 3);
  }));
  await Promise.all(jobs);
  return { dist, heights, field: createField({ nx: NX, nz: NZ, heights, colors, mask }) };
}

export async function createTerrain(edges, pool) {
  markTunnels(edges);
  const { dist, heights, field } = await survey(edges, pool);
  const bil = (arr, x, z) => {
    x = clamp(x + W / 2, 0, W - 0.001); z = clamp(z + H / 2, 0, H - 0.001);
    const i = x | 0, j = z | 0, u = x - i, w = z - j, k = j * NX + i;
    return (arr[k] * (1 - u) + arr[k + 1] * u) * (1 - w) + (arr[k + NX] * (1 - u) + arr[k + NX + 1] * u) * w;
  };
  return { field, roadDist, clearGrass: field.clear, height: (x, z) => bil(heights, x, z), trackDist: (x, z) => bil(dist, x, z) };
}
