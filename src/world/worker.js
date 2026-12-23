// O que roda nos outros núcleos: contas do relevo e montagem dos blocos do mapa.
import { computeStrip } from './terrain.js';
import { expand, join, quarter } from '../engine/geo.js';

/** Posição em 16 bits: metade da memória, com precisão melhor que 2 milésimos de unidade. */
function pack(mesh) {
  const p = mesh.position;
  let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (let i = 0; i < p.length; i += 3) {
    x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); z0 = Math.min(z0, p[i + 2]); z1 = Math.max(z1, p[i + 2]);
  }
  const center = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], scale = Math.max(x1 - x0, y1 - y0, z1 - z0) / 2 || 1, position = new Int16Array(p.length / 3 * 4);
  for (let i = 0, o = 0; i < p.length; i += 3, o += 4) for (let k = 0; k < 3; k++) position[o + k] = Math.round((p[i + k] - center[k]) / scale * 32767);
  return { position, normal: mesh.normal, color: mesh.color, index: mesh.index, seen: mesh.seen, center, scale, radius: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 };
}

const JOBS = {
  faixa: ({ edges, j0, j1 }) => computeStrip(edges, j0, j1),
  bloco: ({ layers, detail }) => Object.fromEntries(Object.entries(layers).map(([name, packs]) => {
    const p = join(packs);
    return [name, (detail.quarters ? quarter(p) : [p]).map(q => expand(q, { ...detail, still: true })).filter(m => m.index.length).map(pack)];
  })),
};

onmessage = ({ data: { id, type, data } }) => {
  try {
    const result = JOBS[type](data), transfer = [];
    // Entrega a memória em vez de copiar.
    const collect = o => { for (const v of Object.values(o)) if (ArrayBuffer.isView(v)) transfer.push(v.buffer); else if (v && typeof v === 'object') collect(v); };
    collect(result);
    postMessage({ id, result }, transfer);
  } catch (e) { postMessage({ id, error: String(e?.stack || e) }); }
};
