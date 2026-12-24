// Ferramentas de modelagem. O Bag não guarda vértices: guarda uma lista de peças (forma, cor, posição).
// A lista é leve, pode ser cortada em blocos e expandida em malha depois, inclusive em outro núcleo.
import * as T from '../../vendor/three.min.js';
import { SKIN, skinned, skinByte } from './skins.js';
import { enameled } from './enamel.js';
import { compact, seenFirst } from './unseen.js';
import { bevelBox, bevelCyl, capsule, egg, lathe } from './forms.js';

export function rng(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

// ---------- Formas básicas, descritas por parâmetros
const MAKE = {
  b: (w, h, d) => new T.BoxGeometry(w, h, d),
  c: (rt, rb, h, seg) => new T.CylinderGeometry(rt, rb, h, seg),
  s: (r, detail) => new T.SphereGeometry(r, 6 + detail * 3, 4 + detail * 2),
  t: (r, tube, arc, seg, sides = 6) => new T.TorusGeometry(r, tube, sides, seg, arc),
  e: bevelBox, d: bevelCyl, p: capsule, o: egg, l: lathe,
  r: (w, h, d) => new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(0, h)]), { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2),
};
const LOW = { c: a => [a[0], a[1], a[2], Math.max(4, Math.min(a[3], Math.max(a[0], a[1]) > 1 ? 18 : 6))], s: a => [a[0], 0], t: a => [a[0], a[1], a[2], Math.ceil(a[3] / 2), 3] };
/** De longe o chanfro não se vê: a forma fina vira a básica, ou perde lados. */
const PLAIN = {
  e: a => ['b', a.slice(0, 3)], d: a => ['c', LOW.c(a)], p: a => ['p', [a[0], a[1], a[2], 5, 1]], o: a => ['o', [a[0], a[1], a[2], 6, 4]],
  l: a => ['l', [Math.max(6, Math.ceil(a[0] / 2.5)), ...a.slice(1)]],
};
// Lados suficientes para a curva não mostrar as faces: a corda se afasta do círculo no máximo 0,02. Quem pede menos de 10 lados
// quer mesmo a peça facetada (parafuso, torre de oito lados).
const sides = (seg, r) => seg < 10 ? seg : Math.min(72, Math.max(seg, Math.ceil(22 * Math.sqrt(r))));
const widest = flat => { let r = 0; for (let i = 0; i < flat.length; i += 2) r = Math.max(r, flat[i]); return r; };
const ROUND = {
  c: ([a, b, h, seg]) => [a, b, h, sides(seg, Math.max(a, b))], d: ([a, b, h, seg, k]) => [a, b, h, sides(seg, Math.max(a, b)), k],
  l: ([seg, x, z, ...flat]) => [sides(seg, widest(flat) * Math.max(x, z)), x, z, ...flat], t: ([r, tube, arc, seg, ...more]) => [r, tube, arc, sides(seg, r * (arc / 6.283) ** 2), ...more],
};
const shapes = new Map();
/** plain = true: sem arredondar mais do que foi pedido (versão de longe). */
export function shape(kind, args, plain = false) {
  const key = (plain ? '-' : '') + kind + args;
  let g = shapes.get(key);
  if (!g) { shapes.set(key, g = MAKE[kind](...(plain || !ROUND[kind] ? args : ROUND[kind](args)))); g.userData.d = { kind, args }; }
  return g;
}
/** Anel ou arco de raio r e grossura tube, no plano xy. */
export function ring(r, tube, arc = Math.PI * 2, seg = 16) {
  const g = shape('t', [r, tube, arc, seg]);
  g.userData.thick = tube * 2; // de longe, o que conta é a grossura do fio
  return g;
}
/** Versão que atravessa para outro núcleo: parâmetros para formas básicas, vértices para as demais. */
const describe = g => g.userData.d ?? lean(g);
/** Malha da forma sem vértices repetidos, feita uma vez por forma. */
const leans = new WeakMap();
function lean(g) {
  if (!leans.has(g)) leans.set(g, compact({ pos: g.attributes.position.array, nor: g.attributes.normal.array, idx: g.index && g.index.array }));
  return leans.get(g);
}
function resolve(d, low) {
  if (d.pos) return d;
  const [kind, args] = low && PLAIN[d.kind] ? PLAIN[d.kind](d.args) : [d.kind, low && LOW[d.kind] ? LOW[d.kind](d.args) : d.args];
  return { ...lean(shape(kind, args, low)), kind, args };
}

const v = new T.Vector3(), local = new T.Matrix4(), full = new T.Matrix4(), q = new T.Quaternion(), eu = new T.Euler(), one = new T.Vector3(1, 1, 1);

export class Bag {
  constructor() { this.geoms = []; this.lookup = new Map(); this.ops = []; this.m = new T.Matrix4(); this.surface = 0; }

  /** Define a origem das próximas peças. */
  at(x = 0, y = 0, z = 0, ry = 0, s = 1) {
    this.m.compose(v.set(x, y, z), q.setFromEuler(eu.set(0, ry, 0)), new T.Vector3(s, s, s));
    this.surface = 0;
    return this;
  }

  /** Desenha uma parte com origem própria, dentro da origem atual; depois volta ao que era. */
  inside(x, y, z, ry, s, draw) {
    const was = this.m, surface = this.surface;
    this.m = new T.Matrix4().compose(v.set(x, y, z), q.setFromEuler(eu.set(0, ry, 0)), new T.Vector3(s, s, s)).premultiply(was);
    this.surface = 0;
    draw(this);
    this.m = was; this.surface = surface;
    return this;
  }

  /** Muda a origem para dentro da atual, com inclinação em x. Vale até o próximo at(). */
  tilted(x, y, z, rx) {
    this.m = new T.Matrix4().compose(v.set(x, y, z), q.setFromEuler(eu.set(rx, 0, 0)), one).premultiply(this.m);
    return this;
  }

  /** Superfície das próximas peças (engine/skins.js). at() volta ao liso. */
  skin(id = 0) { this.surface = id; return this; }

  add(g, hex, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    local.compose(v.set(x, y, z), q.setFromEuler(eu.set(rx, ry, rz)), one);
    full.multiplyMatrices(this.m, local);
    this.record(g, hex, full.elements);
    return this;
  }
  record(g, hex, e) {
    let id = this.lookup.get(g);
    if (id === undefined) { this.lookup.set(g, id = this.geoms.length); this.geoms.push(g); g.computeBoundingSphere(); }
    this.ops.push(id, hex, e[0], e[1], e[2], e[4], e[5], e[6], e[8], e[9], e[10], e[12], e[13], e[14], this.surface);
  }

  box(w, h, d, hex, x, y, z, rx, ry, rz) {
    return this.add(shape('b', [w, h, d]), hex, x, y, z, rx, ry, rz);
  }
  /** Cilindro em pé. rx = PI/2 deita ao longo de z, rz = PI/2 ao longo de x. */
  cyl(rt, rb, h, seg, hex, x, y, z, rx, ry, rz) {
    return this.add(shape('c', [rt, rb, h, seg]), hex, x, y, z, rx, ry, rz);
  }
  ball(r, hex, x, y, z, detail = 2) {
    return this.add(shape('s', [r, detail]), hex, x, y, z);
  }
  /** Telhado de duas águas: cumeeira ao longo de z. */
  roof(w, h, d, hex, x, y, z, ry = 0) {
    const was = this.surface;
    if (!was) this.surface = SKIN.telha; // telhado sem superfície escolhida é de telha
    this.add(shape('r', [w, h, d]), hex, x, y, z, 0, ry, 0);
    this.surface = was;
    return this;
  }

  /** Extruda um perfil [[lateral, altura], ...] ao longo de quadros {x,y,z,lx,lz}. both = visível dos dois lados. */
  ribbon(frames, profile, hex, both = false) {
    const CUT = 12; // trechos curtos, para cada um cair no bloco certo do mapa
    for (let f0 = 0; f0 < frames.length - 1; f0 += CUT) {
      const part = frames.slice(f0, f0 + CUT + 1), pos = [], nor = [], idx = [];
      for (let side = 0; side < (both ? 2 : 1); side++) for (let k = 0; k < profile.length - 1; k++) {
        const [o0, h0] = profile[k], [o1, h1] = profile[k + 1], l = Math.hypot(o1 - o0, h1 - h0) * (side ? -1 : 1);
        const no = -(h1 - h0) / l, nh = (o1 - o0) / l, base = pos.length / 3;
        for (const f of part) for (const [o, h] of [profile[k], profile[k + 1]]) {
          pos.push(f.x + f.lx * o, f.y + h, f.z + f.lz * o);
          nor.push(f.lx * no, nh, f.lz * no);
        }
        for (let i = 0; i < part.length - 1; i++) {
          const a = base + i * 2;
          if (side) idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
          else idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
      g.setIndex(idx);
      this.record(g, hex, IDENTITY);
    }
    return this;
  }

  /** Separa as peças por bloco do mapa: Map(chave → pacote pronto para expand). */
  split(keyOf) {
    const out = new Map(), o = this.ops;
    for (let i = 0; i < o.length; i += OP) {
      const g = this.geoms[o[i]], c = g.boundingSphere.center;
      const key = keyOf(o[i + 2] * c.x + o[i + 5] * c.y + o[i + 8] * c.z + o[i + 11], o[i + 4] * c.x + o[i + 7] * c.y + o[i + 10] * c.z + o[i + 13]);
      let p = out.get(key);
      if (!p) out.set(key, p = { ids: new Map(), geoms: [], ops: [] });
      let id = p.ids.get(g);
      if (id === undefined) { p.ids.set(g, id = p.geoms.length); p.geoms.push({ ...describe(g), radius: g.boundingSphere.radius, thick: thickness(g), center: g.boundingSphere.center.toArray() }); }
      p.ops.push(id);
      for (let k = 1; k < OP; k++) p.ops.push(o[i + k]);
    }
    for (const [key, p] of out) out.set(key, { geoms: p.geoms, ops: new Float32Array(p.ops) });
    return out;
  }

  /** Onde há luz: [x, y, z, 'poste' ou 'janela'] de cada lâmpada e janela desenhada. */
  lights() {
    const out = [], o = this.ops;
    for (let i = 0; i < o.length; i += OP) { const s = o[i + 14]; if (s === SKIN.lampada || s === SKIN.vidro || s === SKIN.vitrine) out.push([o[i + 11], o[i + 12], o[i + 13], s === SKIN.lampada ? 'poste' : 'janela']); }
    return out;
  }

  /** Solta as peças depois de split: na abertura isso são muitos MB que ninguém mais usa. */
  clear() { this.geoms = []; this.ops = []; this.lookup.clear(); }

  /** detail: o mesmo de expand (low, min). */
  geometry(detail) {
    const e = expand({ geoms: this.geoms.map(g => ({ ...describe(g), radius: g.boundingSphere.radius, thick: thickness(g) })), ops: this.ops }, detail), g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(e.position, 3));
    g.setAttribute('normal', new T.BufferAttribute(e.normal, 4, true));
    g.setAttribute('color', new T.BufferAttribute(e.color, 4, true));
    g.setIndex(new T.BufferAttribute(e.index, 1));
    // Forma simples para quando a peça for vista de longe; o palco troca uma pela outra (engine/stage.js).
    // Só é montada na primeira vez que for preciso.
    let far = null;
    if (!detail) g.userData.far = () => {
      if (!far) { far = this.geometry({ low: true, min: 0.05, thin: 0.045 }); if (!far.index.count) far = g; else far.userData.near = g; }
      return far;
    };
    return g;
  }
  mesh(material, shadow = true) {
    const m = new T.Mesh(this.geometry(), material);
    m.castShadow = shadow;
    m.receiveShadow = true;
    return m;
  }
}
/** Medida do meio entre largura, altura e fundo: a grossura com que uma ripa ou haste aparece na tela. */
function thickness(g) {
  if (g.userData.thick) return g.userData.thick;
  if (!g.boundingBox) g.computeBoundingBox();
  return g.boundingBox.getSize(v).toArray().sort((a, b) => a - b)[1];
}
/** Junta pacotes em um só. */
export function join(packs) {
  if (packs.length === 1) return packs[0];
  const geoms = [], ops = new Float32Array(packs.reduce((n, p) => n + p.ops.length, 0));
  let at = 0;
  for (const p of packs) {
    ops.set(p.ops, at);
    for (let i = 0; i < p.ops.length; i += OP) ops[at + i] += geoms.length;
    at += p.ops.length;
    for (const g of p.geoms) geoms.push(g);
  }
  return { geoms, ops };
}
/** Corta um pacote em 2 x 2, para a câmera de perto não processar o bloco inteiro. */
export function quarter({ geoms, ops }) {
  const xs = [], zs = [];
  for (let i = 0; i < ops.length; i += OP) { const c = geoms[ops[i]].center; xs.push(ops[i + 2] * c[0] + ops[i + 5] * c[1] + ops[i + 8] * c[2] + ops[i + 11]); zs.push(ops[i + 4] * c[0] + ops[i + 7] * c[1] + ops[i + 10] * c[2] + ops[i + 13]); }
  const middle = a => (a.reduce((m, v) => Math.min(m, v), Infinity) + a.reduce((m, v) => Math.max(m, v), -Infinity)) / 2, mx = middle(xs), mz = middle(zs), parts = [[], [], [], []];
  for (let k = 0; k < xs.length; k++) { const part = parts[(xs[k] > mx ? 1 : 0) + (zs[k] > mz ? 2 : 0)]; for (let q = k * OP; q < (k + 1) * OP; q++) part.push(ops[q]); }
  return parts.filter(p => p.length).map(p => ({ geoms, ops: p }));
}
const OP = 15, IDENTITY = new T.Matrix4().elements;

/**
 * Transforma peças em malha. Função pura: roda igual aqui ou em outro núcleo.
 * low = formas com menos lados; min = ignora peças com raio menor que isso; thin = ignora as mais finas que isso.
 * still = a peça nunca se mexe: as faces que a câmera nunca vê vão para o fim do índice, e seen diz onde elas começam.
 */
export function expand({ geoms, ops }, { low = false, min = 0, thin = 0, still = false } = {}) {
  const parts = geoms.map(d => resolve(d, low)), keep = [], c = new T.Color();
  let nv = 0, ni = 0;
  for (let i = 0; i < ops.length; i += OP) {
    const size = Math.hypot(ops[i + 2], ops[i + 3], ops[i + 4]);
    if (geoms[ops[i]].radius * size < min || geoms[ops[i]].thick * size < thin) continue;
    const p = parts[ops[i]], n = p.pos.length / 3;
    keep.push(i); nv += n; ni += p.idx ? p.idx.length : n;
  }
  const position = new Float32Array(nv * 3), normal = new Int8Array(nv * 4), color = new Uint8Array(nv * 4).fill(255);
  const index = nv < 65536 ? new Uint16Array(ni) : new Uint32Array(ni);
  const m = new Float64Array(12), buried = still && burier({ geoms, ops }, parts, keep), hidden = still && new Uint8Array(ni / 3);
  let vo = 0, io = 0;
  for (const i of keep) {
    const { pos, nor, idx } = parts[ops[i]], n = pos.length / 3;
    for (let k = 0; k < 12; k++) m[k] = ops[i + 2 + k];
    c.setHex(ops[i + 1]);
    if (ops[i + 14] === SKIN.vidro) { const q = Math.sin(ops[i + 11] * 12.9898 + ops[i + 12] * 78.233 + ops[i + 13] * 37.719) * 43758.5453; c.b = q - Math.floor(q); } // sorteio da janela
    const r = Math.round(c.r * 255), g = Math.round(c.g * 255), b = Math.round(c.b * 255), alpha = skinByte(ops[i + 14]), ns = 127 / Math.hypot(m[0], m[1], m[2]);
    for (let k = 0; k < n; k++) {
      const a = k * 3, x = pos[a], y = pos[a + 1], z = pos[a + 2], p = (vo + k) * 3, w = (vo + k) * 4;
      position[p] = m[0] * x + m[3] * y + m[6] * z + m[9];
      position[p + 1] = m[1] * x + m[4] * y + m[7] * z + m[10];
      position[p + 2] = m[2] * x + m[5] * y + m[8] * z + m[11];
      const nx = nor[a] * ns, ny = nor[a + 1] * ns, nz = nor[a + 2] * ns;
      normal[w] = m[0] * nx + m[3] * ny + m[6] * nz;
      normal[w + 1] = m[1] * nx + m[4] * ny + m[7] * nz;
      normal[w + 2] = m[2] * nx + m[5] * ny + m[8] * nz;
      color[w] = r; color[w + 1] = g; color[w + 2] = b; color[w + 3] = alpha;
    }
    if (still) {
      const inside = buried(i);
      for (let k = 0, t = io / 3; k < idx.length; k += 3, t++) {
        const a = vo + idx[k], b = vo + idx[k + 1], d = vo + idx[k + 2];
        hidden[t] = (normal[a * 4 + 1] < DOWN && normal[b * 4 + 1] < DOWN && normal[d * 4 + 1] < DOWN) || inside(position, a * 3, b * 3, d * 3) ? 1 : 0;
      }
    }
    if (idx) for (let k = 0; k < idx.length; k++) index[io++] = vo + idx[k];
    else for (let k = 0; k < n; k++) index[io++] = vo + k;
    vo += n;
  }
  let t = 0;
  const seen = still ? seenFirst(index, () => hidden[t++]) : index.length;
  return { position, normal, color, index, seen };
}
const DOWN = -0.97 * 127; // mais inclinada que isso, a face poderia aparecer com a câmera bem baixa

/**
 * Descobre faces enterradas: as que ficam inteiras dentro de uma caixa ou de um cilindro vizinho.
 * Devolve, para cada peça, um teste por triângulo.
 */
function burier({ geoms, ops }, parts, keep) {
  const CELL = 4, EPS = 0.01, grid = new Map(), solids = [];
  const ball = i => {
    const [x, y, z] = geoms[ops[i]].center, r = geoms[ops[i]].radius * Math.hypot(ops[i + 2], ops[i + 3], ops[i + 4]);
    return { x: ops[i + 2] * x + ops[i + 5] * y + ops[i + 8] * z + ops[i + 11], y: ops[i + 3] * x + ops[i + 6] * y + ops[i + 9] * z + ops[i + 12], z: ops[i + 4] * x + ops[i + 7] * y + ops[i + 10] * z + ops[i + 13], r };
  };
  const cells = (b, fn) => { for (let u = Math.floor((b.x - b.r) / CELL); u <= Math.floor((b.x + b.r) / CELL); u++) for (let w = Math.floor((b.z - b.r) / CELL); w <= Math.floor((b.z + b.r) / CELL); w++) fn(u * 65536 + w); };
  for (const i of keep) {
    let { kind, args } = parts[ops[i]];
    const b = ball(i);
    if (kind === 'e') { const k = args[3]; kind = 'b'; args = [args[0] - k * 2, args[1] - k * 2, args[2] - k * 2]; } // o chanfro não esconde o que está no canto
    else if (kind === 'd') { const k = args[4]; kind = 'c'; args = [args[0] - k, args[1] - k, args[2] - k * 2, args[3]]; }
    if ((kind !== 'b' && kind !== 'c') || b.r < 0.25) continue; // peça miúda não esconde ninguém
    const s = { i, b, kind, args, s2: ops[i + 2] ** 2 + ops[i + 3] ** 2 + ops[i + 4] ** 2, chord: kind === 'c' ? Math.cos(Math.PI / args[3]) : 0, stamp: -1 };
    solids.push(s);
    cells(b, key => { const list = grid.get(key); list ? list.push(s) : grid.set(key, [s]); });
  }
  const holds = (s, p, k) => {
    const o = s.i, dx = p[k] - ops[o + 11], dy = p[k + 1] - ops[o + 12], dz = p[k + 2] - ops[o + 13], [a, b, c] = s.args;
    const y = (ops[o + 5] * dx + ops[o + 6] * dy + ops[o + 7] * dz) / s.s2, x = (ops[o + 2] * dx + ops[o + 3] * dy + ops[o + 4] * dz) / s.s2, z = (ops[o + 8] * dx + ops[o + 9] * dy + ops[o + 10] * dz) / s.s2;
    if (s.kind === 'b') return Math.abs(x) < a / 2 - EPS && Math.abs(y) < b / 2 - EPS && Math.abs(z) < c / 2 - EPS;
    return Math.abs(y) < c / 2 - EPS && Math.hypot(x, z) < (b + (a - b) * (y / c + 0.5)) * s.chord - EPS * 2;
  };
  return i => {
    const me = ball(i), near = [];
    cells(me, key => { for (const s of grid.get(key) ?? []) {
      if (s.i === i || s.stamp === i) continue;
      s.stamp = i;
      if (Math.hypot(s.b.x - me.x, s.b.y - me.y, s.b.z - me.z) < s.b.r + me.r) near.push(s);
    } });
    return (p, a, b, c) => near.some(s => holds(s, p, a) && holds(s, p, b) && holds(s, p, c));
  };
}

export const matte = skinned(new T.MeshLambertMaterial({ vertexColors: true }));
/** Mesmo visual de matte, só para árvores. Um material usado por malhas comuns e instanciadas é reconfigurado a cada alternância. */
export const foliage = skinned(new T.MeshLambertMaterial({ vertexColors: true }));
export const enamel = enameled(new T.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: 0x555555 }));
export const steel = new T.MeshPhongMaterial({ vertexColors: true, shininess: 80, specular: 0x666666 });
