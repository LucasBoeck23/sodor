// Mundo em blocos, como nos jogos de mapa aberto:
//   - só existe na placa de vídeo o que está perto da câmera;
//   - cada bloco tem versões com mais e menos detalhe, escolhidas pelo zoom;
//   - a montagem acontece em outros núcleos, do mais perto para o mais longe;
//   - acima do limite de memória, os blocos sem uso há mais tempo são descartados.
import * as T from '../../vendor/three.min.js';
import { rng } from '../engine/geo.js';
import { art } from '../art/catalog.js';
import { setFade, setProgress } from '../engine/fade.js';
import { drawSeen } from '../engine/unseen.js';
import { W, H } from './terrain.js';
import { SIZE } from '../core/map.js';

const COLS = SIZE.cols, ROWS = SIZE.rows, CW = W / COLS, CD = H / ROWS;
// Câmera ortográfica: o tamanho na tela depende só do zoom, então o mundo todo usa o mesmo nível.
// Regra: nada que se veja some. min e thin só tiram o que tem cerca de um pixel ou menos numa tela Full HD
// no começo do nível; o resto fica, com menos faces. A troca de nível é gradual (engine/fade.js).
// cuts corta as árvores do bloco em partes, para a câmera de perto não processar o bloco inteiro; de longe, só somaria pedidos.
// span junta span x span blocos em um: de longe todos aparecem, e cada pedido à placa de vídeo custa CPU.
export const LEVELS = [
  { upTo: 36, step: 1, detail: { low: false, min: 0, quarters: true }, trees: 0, cuts: 4 },
  { upTo: 66, step: 1, detail: { low: false, min: 0.02, quarters: true }, trees: 1, cuts: 2 },
  { upTo: 118, step: 1, detail: { low: true, min: 0.04, thin: 0.03 }, trees: 1, cuts: 1 },
  { upTo: 230, step: 1, detail: { low: true, min: 0.07, thin: 0.062 }, trees: 2, cuts: 1, span: 2 },
  { upTo: Infinity, step: 2, detail: { low: true, min: 0.13, thin: 0.105 }, trees: 3, cuts: 1, span: 2 }, // aqui um pixel já vale mais de 0,25
  // Reserva: fica sempre carregada na ilha toda e aparece enquanto o bloco certo não chega. Nunca é escolhida pelo zoom.
  { upTo: -1, step: 2, detail: { low: true, min: 0.13, thin: 0.105 }, trees: 3, cuts: 1 },
];
const BASE = LEVELS.length - 1, FADE = 0.25; // segundos de troca
/** Só junta se o mapa e a grade do chão dividem certo; senão, o relevo mudaria. */
for (const L of LEVELS) if (!L.span || COLS % L.span || ROWS % L.span || CW % L.step || CD % L.step) L.span = 1;
art.levels.forEach(({ trees, ...detail }, i) => { LEVELS[i].trees = trees ?? LEVELS[i].trees; Object.assign(LEVELS[i].detail, detail); });
const { createForests, prepareModel, MODELS, matte, steel } = art, MATERIAL = { matte, steel };

/** repeat > 1 repete a ilha lado a lado; serve só para testar mapas grandes. */
export function createChunks({ bags, trees, ground, pool, world, repeat = 1, budget = art.memory, onChange }) {
  const keyOf = (x, z) => Math.floor((x + W / 2) / CW) + ',' + Math.floor((z + H / 2) / CD);
  const source = new Map();
  const cell = key => { let s = source.get(key); if (!s) source.set(key, s = { layers: {}, trees: {} }); return s; };
  for (const [name, bag] of Object.entries(bags)) for (const [key, p] of bag.split(keyOf)) cell(key).layers[name] = p;
  for (const [species, spots] of Object.entries(trees)) for (const s of spots) (cell(keyOf(s[0], s[2])).trees[species] ??= []).push(s);

  const loaded = new Map(), flying = new Set(), arrived = [], shown = new Map();
  const stats = { bytes: 0, built: 0, dropped: 0, get loaded() { return loaded.size; }, get flying() { return flying.size; } };
  let need = [], rest = [], swap = null, fresh = null, stale = false, still = 0, model = 0, warmed = false, opened = false, tick = 0, sx = NaN, sz = 0, ss = 0, sa = 0, se = 0, first = false, rs = 0, rx = 0, rz = 0;

  const wrap = (v, n) => ((v % n) + n) % n;
  /** Blocos do mapa que formam o bloco i, j de um nível que junta n x n. */
  function cellsOf(i, j, n) {
    const out = [];
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) out.push([wrap(i * n + a, COLS), wrap(j * n + b, ROWS)]);
    return out;
  }

  function build(id, i, j, lod, data) {
    const L = LEVELS[lod], n = L.span, group = new T.Group(), bi = wrap(i * n, COLS), bj = wrap(j * n, ROWS), w = CW * n, d = CD * n, x = bi * CW - W / 2, z = bj * CD - H / 2;
    group.position.set((i * n - bi) * CW, 0, (j * n - bj) * CD);
    group.add(ground.tile(x, z, w, d, L.step));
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
      drawSeen(m, d.seen);
      group.add(m);
      own.push(g);
    }
    const beds = cellsOf(i, j, n).map(([a, b]) => [source.get(a + ',' + b)?.trees || {}, rng(a * 71 + b * 977 + 1)]);
    for (const object of createForests(beds, { level: L.trees, area: { x, z, w, d, cuts: L.cuts } })) {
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
    for (const n of rest.length && need.every(n => loaded.has(n.id) || flying.has(n.id)) ? [...need, ...rest] : need) {
      if (flying.size >= pool.size * 2) return;
      if (loaded.has(n.id) || flying.has(n.id)) continue;
      flying.add(n.id);
      const layers = {};
      for (const [a, b] of cellsOf(n.i, n.j, LEVELS[n.lod].span)) for (const [name, p] of Object.entries(source.get(a + ',' + b)?.layers || {})) (layers[name] ??= []).push(p);
      pool.run('bloco', { layers, detail: LEVELS[n.lod].detail })
        .then(data => { arrived.push([n, data]); }, e => { console.error(e); flying.delete(n.id); });
    }
  }

  /** O nível carregado mais parecido com lod para um pedaço do mapa. A reserva é a última opção. */
  function closest(cell, lod) {
    let best = null;
    for (let l = 0; l < LEVELS.length; l++)
      if (LEVELS[l].span === 1 && usable(`${cell},${l}`) && (best === null || (l !== BASE && Math.abs(l - lod) < Math.abs(best - lod)))) best = l;
    return best === null ? null : `${cell},${best}`;
  }
  const standIn = n => areaOf(n.id).map(cell => closest(cell, n.lod)).filter(Boolean);

  /** Monta o que chegou. Com o jogo rodando, um bloco por quadro: vários juntos dariam um engasgo. */
  function receive(all) {
    if (fresh) {
      const { group } = loaded.get(fresh);
      setFade(group, null); world.remove(group);
      fresh = null;
      refresh();
    }
    if (!arrived.length) return;
    do {
      const [n, data] = arrived.shift();
      build(n.id, n.i, n.j, n.lod, data);
      flying.delete(n.id);
      if (!all) { fresh = n.id; setFade(loaded.get(n.id).group, 'load'); world.add(loaded.get(n.id).group); }
    } while (all && arrived.length);
    if (!all) return; // entra no próximo quadro, já na placa de vídeo
    refresh();
  }
  const usable = id => loaded.has(id) && id !== fresh; // o recém-chegado ainda está subindo para a placa
  const areas = new Map();
  /** Pedaços do mapa que um bloco cobre. */
  function areaOf(id) {
    if (!areas.has(id)) {
      const [i, j, lod] = id.split(',').map(Number), { span } = LEVELS[lod], out = [];
      for (let b = 0; b < span; b++) for (let a = 0; a < span; a++) out.push((i * span + a) + ',' + (j * span + b));
      areas.set(id, out);
    }
    return areas.get(id);
  }
  const show = (id, shadow = true) => { const { group } = loaded.get(id); world.add(group); shown.set(id, true); if (shadow) onChange(group); };
  const hide = id => { const { group } = loaded.get(id); setFade(group, null); world.remove(group); shown.delete(id); };

  /** Avança a troca gradual em andamento. */
  function advance(dt) {
    if (!swap) return;
    swap.t += dt / FADE;
    if (swap.t < 1) { setProgress(swap.t); return; }
    const { ins, outs } = swap;
    swap = null;
    for (const id of outs) hide(id);
    for (const id of ins) setFade(loaded.get(id).group, null);
    stale = true;
    refresh(); // o que chegou durante a troca entra agora
  }

  /** Mostra o nível certo; enquanto ele não chega, mantém o que já existe, para não abrir buraco. */
  function refresh() {
    const want = new Set();
    for (const n of need) for (const id of usable(n.id) ? [n.id] : standIn(n)) want.add(id);
    for (const id of want) loaded.get(id).used = tick;
    if (!swap) {
      const wanted = new Set([...want].flatMap(areaOf)), covered = new Set([...shown.keys()].flatMap(areaOf)), ins = [], outs = [];
      for (const id of [...shown.keys()]) if (!want.has(id)) areaOf(id).some(a => wanted.has(a)) ? outs.push(id) : hide(id); // saiu da tela: sem troca
      for (const id of want) if (!shown.has(id)) {
        const area = areaOf(id), over = area.some(a => covered.has(a));
        if (over) {
          ins.push(id);
          // Bloco grande só em parte coberto: a reserva tapa o resto enquanto ele entra.
          for (const cell of area) if (!covered.has(cell)) { const fill = closest(cell, BASE); if (fill && !shown.has(fill)) { show(fill); outs.push(fill); } }
        }
        show(id, !over);
      }
      if (ins.length || outs.length) {
        swap = { ins, outs, t: 0 };
        setProgress(0);
        for (const id of ins) setFade(loaded.get(id).group, 'in');
        for (const id of outs) setFade(loaded.get(id).group, 'out');
      }
    } else {
      // No meio de uma troca, só entra o que não tem nada no lugar.
      const covered = new Set([...shown.keys()].flatMap(areaOf));
      const put = id => { show(id); for (const a of areaOf(id)) covered.add(a); };
      for (const id of want) if (!shown.has(id)) {
        const area = areaOf(id), empty = area.filter(a => !covered.has(a));
        if (empty.length === area.length) put(id);
        else for (const cell of empty) { const fill = closest(cell, BASE); if (fill) put(fill); }
      }
    }
    while (stats.bytes > budget) {
      let old = null;
      for (const [id, c] of loaded) if (!shown.has(id) && id !== fresh && !id.endsWith(',' + BASE) && (!old || c.used < loaded.get(old).used)) old = id;
      if (!old) break;
      drop(old);
    }
    request();
  }

  /** Da cabine se vê até o horizonte: a ilha toda, e cada bloco com o detalhe que a distância pede. */
  function around() {
    need = [];
    for (let j = 0; j < ROWS * repeat; j++) for (let i = 0; i < COLS * repeat; i++) {
      const dx = Math.abs((i + 0.5) * CW - W / 2 - sx) - CW / 2, dz = Math.abs((j + 0.5) * CD - H / 2 - sz) - CD / 2, d = Math.hypot(Math.max(0, dx), Math.max(0, dz));
      const close = LEVELS.findIndex(l => l.span === 1 && d * 1.25 <= l.upTo), lod = close < 0 || close > 2 ? BASE : close;
      need.push({ id: `${i},${j},${lod}`, i, j, lod, d });
    }
    need.sort((a, b) => a.d - b.d);
  }

  return {
    stats,
    get ready() { return need.length > 0 && need.every(n => loaded.has(n.id)); },
    /** A ilha toda já tem o nível de reserva. */
    get settled() { return rest.length > 0 && rest.every(n => loaded.has(n.id)); },
    /** Pede o nível de reserva da ilha toda, sem atrapalhar o que está na tela. */
    keepBase() {
      for (let j = 0; j < ROWS * repeat; j++) for (let i = 0; i < COLS * repeat; i++) rest.push({ id: `${i},${j},${BASE}`, i, j, lod: BASE });
      request();
    },
    /** Só refaz as contas quando a câmera andou o bastante. Sem dt, a troca de nível é imediata. */
    update(view, dt = Infinity) {
      if (warmed === 1) { warmed = 2; if (!swap) for (const id of shown.keys()) setFade(loaded.get(id).group, null); }
      if (!warmed && shown.size) { warmed = 1; setProgress(1); for (const id of shown.keys()) setFade(loaded.get(id).group, 'in'); } // prepara a troca na abertura, para não engasgar depois
      receive(dt === Infinity || !opened);
      if (!opened && this.ready) opened = true;
      advance(dt);
      // A sombra da versão nova espera a câmera parar: até lá vale a da antiga, que é quase igual.
      still = view.size === rs && view.x === rx && view.z === rz ? still + 1 : 0;
      rs = view.size; rx = view.x; rz = view.z;
      if (stale && !swap && (still > 6 || dt === Infinity)) { stale = false; onChange(); }
      // Modelos de árvore que ainda vão ser usados, um por quadro.
      if (opened && model < MODELS) prepareModel(model++);
      if (view.first === first && Math.abs(view.x - sx) < 3 && Math.abs(view.z - sz) < 3 && Math.abs(view.size / ss - 1) < 0.04 && Math.abs(view.az - sa) < 0.05 && Math.abs(view.el - se) < 0.05) return;
      sx = view.x; sz = view.z; ss = view.size; sa = view.az; se = view.el; first = view.first;
      tick++;
      if (first) { around(); refresh(); return; }
      const lod = LEVELS.findIndex(l => ss <= l.upTo), hw = ss / 2 * view.aspect, tall = 28; // altura da montanha: aparece antes do pé
      const hd = ss / 2 / Math.sin(se) + tall / Math.tan(se), c = Math.abs(Math.cos(sa)), s = Math.abs(Math.sin(sa)), margin = 14;
      const hx = hw * c + hd * s + margin, hz = hw * s + hd * c + margin, n = LEVELS[lod].span, w = CW * n, d = CD * n, clamp = (v, many) => Math.max(0, Math.min(many / n * repeat - 1, v));
      const i0 = clamp(Math.floor((sx - hx + W / 2) / w), COLS), i1 = clamp(Math.floor((sx + hx + W / 2) / w), COLS);
      const j0 = clamp(Math.floor((sz - hz + H / 2) / d), ROWS), j1 = clamp(Math.floor((sz + hz + H / 2) / d), ROWS);
      need = [];
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++)
        need.push({ id: `${i},${j},${lod}`, i, j, lod, d: Math.hypot((i + 0.5) * w - W / 2 - sx, (j + 0.5) * d - H / 2 - sz) });
      need.sort((a, b) => a.d - b.d);
      refresh();
    },
  };
}
