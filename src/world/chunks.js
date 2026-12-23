// Mundo em blocos, como nos jogos de mapa aberto:
//   - só existe na placa de vídeo o que está perto da câmera;
//   - cada bloco tem versões com mais e menos detalhe, escolhidas pelo zoom;
//   - a montagem acontece em outros núcleos, do mais perto para o mais longe;
//   - acima do limite de memória, os blocos sem uso há mais tempo são descartados.
import * as T from '../../vendor/three.min.js';
import { matte, steel, rng } from '../engine/geo.js';
import { createForest } from '../components/trees.js';
import { W, H } from './terrain.js';
import { SIZE } from '../core/map.js';

const COLS = SIZE.cols, ROWS = SIZE.rows, CW = W / COLS, CD = H / ROWS;
// Câmera ortográfica: o tamanho na tela depende só do zoom, então o mundo todo usa o mesmo nível.
// thin fica perto de meio pixel numa tela Full HD: some só o que tremularia sem se ver.
export const LEVELS = [
  { upTo: 36, step: 1, detail: { low: false, min: 0, quarters: true }, trees: 0 },
  { upTo: 66, step: 1, detail: { low: false, min: 0.08, quarters: true }, trees: 1 },
  { upTo: 118, step: 1, detail: { low: true, min: 0.2, thin: 0.03 }, trees: 1 },
  { upTo: 230, step: 2, detail: { low: true, min: 0.36, thin: 0.062 }, trees: 2 },
  { upTo: Infinity, step: 2, detail: { low: true, min: 0.55, thin: 0.105 }, trees: 2 }, // aqui um pixel já vale mais de 0,25
];
const MATERIAL = { matte, steel };

/** repeat > 1 repete a ilha lado a lado; serve só para testar mapas grandes. */
export function createChunks({ bags, trees, ground, pool, world, repeat = 1, budget = 48e6, onChange }) {
  const keyOf = (x, z) => Math.floor((x + W / 2) / CW) + ',' + Math.floor((z + H / 2) / CD);
  const source = new Map();
  const cell = key => { let s = source.get(key); if (!s) source.set(key, s = { layers: {}, trees: {} }); return s; };
  for (const [name, bag] of Object.entries(bags)) for (const [key, p] of bag.split(keyOf)) cell(key).layers[name] = p;
  for (const [species, spots] of Object.entries(trees)) for (const s of spots) (cell(keyOf(s[0], s[2])).trees[species] ??= []).push(s);

  const loaded = new Map(), flying = new Set(), shown = new Map();
  const stats = { bytes: 0, built: 0, dropped: 0, get loaded() { return loaded.size; }, get flying() { return flying.size; } };
  let need = [], tick = 0, sx = NaN, sz = 0, ss = 0, sa = 0, se = 0;

  function build(id, i, j, lod, data) {
    const L = LEVELS[lod], group = new T.Group(), bi = ((i % COLS) + COLS) % COLS, bj = ((j % ROWS) + ROWS) % ROWS, src = source.get(bi + ',' + bj);
    group.position.set((i - bi) * CW, 0, (j - bj) * CD);
    group.add(ground.tile(bi * CW - W / 2, bj * CD - H / 2, CW, CD, L.step));
    let bytes = 0;
    const own = [];
    for (const [name, list] of Object.entries(data)) for (const d of list) {
      const g = new T.BufferGeometry();
      for (const [k, arr] of [['position', d.position], ['normal', d.normal], ['color', d.color]]) g.setAttribute(k, new T.BufferAttribute(arr, 4, true));
      g.setIndex(new T.BufferAttribute(d.index, 1));
      // Depois de enviado à placa de vídeo, não precisa ficar também na RAM.
      for (const a of [...Object.values(g.attributes), g.index]) { bytes += a.array.byteLength; a.onUpload(function () { this.array = null; }); }
      g.boundingSphere = new T.Sphere(new T.Vector3(), d.radius / d.scale);
      const m = new T.Mesh(g, MATERIAL[name]);
      m.position.fromArray(d.center);
      m.scale.setScalar(d.scale);
      m.castShadow = name !== 'steel';
      m.receiveShadow = true;
      group.add(m);
      own.push(g);
    }
    for (const object of createForest(src?.trees || {}, rng(bi * 71 + bj * 977 + 1), { level: L.trees })) {
      bytes += object.count * 76;
      group.add(object);
      own.push(object);
    }
    group.updateMatrixWorld(true);
    loaded.set(id, { group, bytes, own, used: tick });
    stats.bytes += bytes;
    stats.built++;
  }

  function drop(id) {
    const c = loaded.get(id);
    c.own.forEach(o => o.dispose());
    loaded.delete(id);
    stats.bytes -= c.bytes;
    stats.dropped++;
  }

  function request() {
    for (const n of need) {
      if (flying.size >= pool.size * 2) return;
      if (loaded.has(n.id) || flying.has(n.id)) continue;
      flying.add(n.id);
      const src = source.get((((n.i % COLS) + COLS) % COLS) + ',' + (((n.j % ROWS) + ROWS) % ROWS));
      pool.run('bloco', { layers: src?.layers || {}, detail: LEVELS[n.lod].detail })
        .then(data => { build(n.id, n.i, n.j, n.lod, data); }, console.error)
        .finally(() => { flying.delete(n.id); refresh(); });
    }
  }

  /** Mostra o nível certo; enquanto ele não chega, mantém o que já existe, para não abrir buraco. */
  function refresh() {
    const want = new Map();
    for (const n of need) {
      let id = n.id;
      if (!loaded.has(id)) { id = null; for (let l = 0; l < LEVELS.length; l++) if (loaded.has(`${n.i},${n.j},${l}`)) id = `${n.i},${n.j},${l}`; }
      if (id) { want.set(id, true); loaded.get(id).used = tick; }
    }
    for (const id of shown.keys()) if (!want.has(id)) { world.remove(loaded.get(id).group); shown.delete(id); }
    for (const id of want.keys()) if (!shown.has(id)) { world.add(loaded.get(id).group); shown.set(id, true); onChange(loaded.get(id).group); }
    while (stats.bytes > budget) {
      let old = null;
      for (const [id, c] of loaded) if (!shown.has(id) && (!old || c.used < loaded.get(old).used)) old = id;
      if (!old) break;
      drop(old);
    }
    request();
  }

  return {
    stats,
    get ready() { return need.length > 0 && need.every(n => loaded.has(n.id)); },
    /** Só refaz as contas quando a câmera andou o bastante. */
    update(view) {
      if (Math.abs(view.x - sx) < 3 && Math.abs(view.z - sz) < 3 && Math.abs(view.size / ss - 1) < 0.04 && Math.abs(view.az - sa) < 0.05 && Math.abs(view.el - se) < 0.05) return;
      sx = view.x; sz = view.z; ss = view.size; sa = view.az; se = view.el;
      tick++;
      const lod = LEVELS.findIndex(l => ss <= l.upTo), hw = ss / 2 * view.aspect, tall = 28; // altura da montanha: aparece antes do pé
      const hd = ss / 2 / Math.sin(se) + tall / Math.tan(se), c = Math.abs(Math.cos(sa)), s = Math.abs(Math.sin(sa)), margin = 14;
      const hx = hw * c + hd * s + margin, hz = hw * s + hd * c + margin, clamp = (v, n) => Math.max(0, Math.min(n * repeat - 1, v));
      const i0 = clamp(Math.floor((sx - hx + W / 2) / CW), COLS), i1 = clamp(Math.floor((sx + hx + W / 2) / CW), COLS);
      const j0 = clamp(Math.floor((sz - hz + H / 2) / CD), ROWS), j1 = clamp(Math.floor((sz + hz + H / 2) / CD), ROWS);
      need = [];
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++)
        need.push({ id: `${i},${j},${lod}`, i, j, lod, d: Math.hypot((i + 0.5) * CW - W / 2 - sx, (j + 0.5) * CD - H / 2 - sz) });
      need.sort((a, b) => a.d - b.d);
      refresh();
    },
  };
}
