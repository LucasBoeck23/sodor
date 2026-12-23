// Motor de grama e flores.
//
// Um número fixo de plantas forma um tapete que acompanha a câmera. Cada planta calcula na placa de vídeo
// onde está, a altura do chão e a cor, então o custo não depende do tamanho da ilha e a CPU não faz nada.
// Ao afastar, metade das fileiras encolhe até sumir antes de o espaçamento dobrar, e as que ficam não mudam de lugar
// nem de largura. No limite, a planta toma a cor do chão enquanto encolhe. Assim nada aparece ou some de repente.
import * as T from '../../vendor/three.min.js';
import { receiveLight } from '../engine/daylight.js';

export const GRASS = { altura: 0.46, largura: 0.075, vento: 0.5, variacao: 0.6, manchas: 0.6, brilho: 0.45 };
export const FLOWERS = { quantidade: 0.5, tamanho: 0.095, altura: 0.44 };

/**
 * Tapete genérico. count = plantas por lado; base = menor espaçamento; limits = some entre estes tamanhos de vista.
 * lod = { at, split }: acima do zoom at, desenha a forma simples, que são os vértices de split em diante.
 * body = GLSL que recebe at (posição), gr (chão: altura, inclinação, máscara), rnd (4 sorteios), size (0 a 1), base (cor do chão)
 * e escreve transformed e vPlant. uA e uB são os ajustes livres.
 */
function createCarpet(field, geometry, { count, base, limits, lod, attributes, body, set }) {
  const u = {
    uSurf: { value: field.surface }, uTint: { value: field.tint }, uCell: { value: 1 }, uFine: { value: 0 }, uOrigin: { value: new T.Vector2() },
    uStep: { value: 1 }, uFade: { value: 1 }, uTime: { value: 0 }, uA: { value: new T.Vector4() }, uB: { value: new T.Vector4() },
    uRim: { value: new T.Vector3() }, // vista da cabine: centro e raio onde as plantas terminam, encolhendo
  };
  // O tapete é um quadrado que serve para qualquer giro da câmera, então metade cairia fora da tela.
  // Ele é cortado em ladrilhos, e só entram na conta os que aparecem e têm onde nascer planta.
  const TILE = count % 16 || count < 128 ? 8 : 16, SIDE = count / TILE, tiles = new Float32Array(SIDE * SIDE * 2), total = geometry.index.count, fertile = fertileMap(field);
  u.uTiles = { value: tiles };
  const material = new T.MeshLambertMaterial({ side: T.DoubleSide });
  material.customProgramCacheKey = () => body;
  material.onBeforeCompile = s => {
    receiveLight(s);
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      ${attributes}
      uniform highp sampler2D uSurf; uniform sampler2D uTint;
      uniform float uCell, uFine, uStep, uFade, uTime; uniform vec2 uOrigin, uTiles[${SIDE * SIDE}]; uniform vec4 uA, uB; uniform vec3 uRim;
      varying vec3 vPlant;
      uint mixBits(uint h) { h ^= h >> 16; h *= 0x7feb352du; h ^= h >> 15; h *= 0x846ca68bu; return h ^ (h >> 16); }
      float patches(vec2 p) { return .5 + .25 * sin(p.x * .21 + 2.1 * sin(p.y * .13)) + .25 * sin(p.y * .27 + 1.7 * sin(p.x * .17 + 1.)); }
      // Mesma divisão em triângulos da malha do chão: a raiz fica exatamente na superfície.
      vec4 ground(vec2 p) {
        vec2 g = clamp(p + vec2(${(field.nx - 1) / 2}, ${(field.nz - 1) / 2}), vec2(0.), vec2(${field.nx - 1}.001, ${field.nz - 1}.001) - .01);
        ivec2 i = ivec2(g); vec2 f = g - vec2(i);
        vec4 b = texelFetch(uSurf, i + ivec2(1, 0), 0), d = texelFetch(uSurf, i + ivec2(0, 1), 0);
        if (f.x + f.y < 1.) { vec4 a = texelFetch(uSurf, i, 0); return a + (b - a) * f.x + (d - a) * f.y; }
        vec4 e = texelFetch(uSurf, i + ivec2(1, 1), 0); return e + (d - e) * (1. - f.x) + (b - e) * (1. - f.y);
      }`)
      .replace('#include <beginnormal_vertex>', `
        int within = gl_InstanceID % ${TILE * TILE};
        ivec2 cell = ivec2(uTiles[gl_InstanceID / ${TILE * TILE}]) + ivec2(within % ${TILE}, within / ${TILE}) + ivec2(uOrigin);
        uvec2 id = uvec2(cell * int(uStep) + 32768);
        uint h1 = mixBits(id.x * 73856093u ^ id.y * 19349663u), h2 = mixBits(h1 + 0x9e3779b9u);
        vec4 rnd = vec4(h1 & 65535u, h1 >> 16, h2 & 65535u, h2 >> 16) / 65535.;
        // O desvio de cada planta depende só dela, nunca do zoom: quem sobrevive a um nível não sai do lugar.
        ivec2 fixedId = cell * int(uStep); int bits = fixedId.x | fixedId.y;
        float reach = bits == 0 ? 64. : min(64., float(bits & -bits));
        vec2 at = vec2(cell) * uCell + (rnd.xy - .5) * uCell / uStep * reach * .95;
        float wideCell = uCell * (1. + uFine); // espaçamento contínuo entre um nível e o próximo
        vec4 gr = ground(at);
        vec3 objectNormal = normalize(vec3(gr.y, sqrt(max(.01, 1. - gr.y * gr.y - gr.z * gr.z)), gr.z));`)
      .replace('#include <begin_vertex>', `
        bool keep = (cell.x & 1) == 0 && (cell.y & 1) == 0;
        float size = (keep ? 1. : 1. - uFine) * uFade * step(rnd.z, gr.w) * smoothstep(0., .5, gr.w);
        if (uRim.z > 0.) size *= smoothstep(uRim.z, uRim.z * .7, distance(at, uRim.xy));
        vec3 base = texture2D(uTint, (at + vec2(${field.nx / 2}, ${field.nz / 2})) / vec2(${field.nx}., ${field.nz}.)).rgb;
        base *= base;
        vec3 transformed;
        ${body}
        vPlant = mix(base, vPlant, uFade); // some primeiro na cor do chão`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPlant;')
      .replace('#include <color_fragment>', 'diffuseColor.rgb = vPlant;')
      // As duas faces da folha usam a luz do chão, senão metade ficaria escura.
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
  };
  const object = new T.Mesh(geometry, material);
  object.frustumCulled = false;
  object.receiveShadow = true;
  object.renderOrder = 1;
  /** Da cabine: o tapete fica à frente de quem olha, com espaçamento fixo. */
  function inside(view, t) {
    const cell = base * 2, half = count * cell / 2, l = Math.hypot(view.forward.x, view.forward.z) || 1, fx = view.forward.x / l, fz = view.forward.z / l;
    const x = view.x + fx * half * 0.8, z = view.z + fz * half * 0.8, wide = Math.tan(view.fov / 114.6) * view.aspect + 0.25 + Math.abs(view.forward.y), span = TILE * cell, reach = span * 0.71 + 1;
    u.uStep.value = 2; u.uCell.value = cell; u.uFine.value = 0; u.uFade.value = 1; u.uTime.value = t;
    u.uOrigin.value.set(Math.floor(x / cell) - count / 2, Math.floor(z / cell) - count / 2);
    u.uRim.value.set(x, z, half - span * 0.1 - 1);
    geometry.setDrawRange(0, lod.split);
    let shown = 0;
    for (let j = 0; j < SIDE; j++) for (let i = 0; i < SIDE; i++) {
      const cx = (u.uOrigin.value.x + i * TILE + TILE / 2) * cell, cz = (u.uOrigin.value.y + j * TILE + TILE / 2) * cell, dx = cx - view.x, dz = cz - view.z, ahead = dx * fx + dz * fz;
      if (ahead < -reach || Math.abs(dx * fz - dz * fx) > Math.max(0, ahead + reach) * wide + reach || !fertile(cx, cz, span / 2 + 1 + cell * 2)) continue;
      tiles[shown * 2] = i * TILE; tiles[shown * 2 + 1] = j * TILE; shown++;
    }
    geometry.instanceCount = shown * TILE * TILE;
    object.visible = shown > 0;
    set(u.uA.value, u.uB.value);
  }
  return {
    object,
    /** view: câmera de engine/camera.js */
    update(dt, t, view) {
      const fade = Math.min(1, Math.max(0, (limits.far - view.size) / (limits.far - limits.near)));
      object.visible = fade > 0;
      if (!object.visible) return;
      if (view.first) { inside(view, t); return; }
      u.uRim.value.z = 0;
      const c = view.cam, cover = Math.hypot(c.right - c.left, view.size / Math.sin(view.el)) * 1.1 + 8;
      const level = Math.max(0, Math.log2(cover / count / base)), k = Math.ceil(level), step = 2 ** k, cell = base * step;
      const far = view.size > lod.at;
      geometry.setDrawRange(far ? lod.split : 0, far ? total - lod.split : lod.split);
      u.uStep.value = step;
      u.uCell.value = cell;
      // Fileiras ímpares somem no fim de cada nível, logo antes de o espaçamento dobrar.
      const f = k === 0 ? 0 : Math.max(0, (level - k + 1 - 0.2) / 0.8);
      u.uFine.value = f * f * (3 - 2 * f);
      // Num morro, o chão no meio da tela não é o ponto que a câmera mira: segue a linha de visão até tocar nele.
      const lean = 1 / Math.tan(view.el), sx = Math.sin(view.az) * lean, sz = Math.cos(view.az) * lean;
      let x = view.x, z = view.z;
      for (let i = 0; i < 4; i++) {
        const gx = Math.max(0, Math.min(field.nx - 1, Math.round(x + (field.nx - 1) / 2))), gz = Math.max(0, Math.min(field.nz - 1, Math.round(z + (field.nz - 1) / 2)));
        const rise = (Math.max(0, field.heights[gz * field.nx + gx]) - view.y) * 0.7;
        x = view.x + sx * rise; z = view.z + sz * rise;
      }
      u.uOrigin.value.set(Math.floor(x / cell) - count / 2, Math.floor(z / cell) - count / 2);
      // Ladrilhos à vista, em eixos da câmera. A folga cobre a altura do morro, a planta e o desvio de cada uma.
      const span = TILE * cell, half = span / 2, ca = Math.cos(view.az), sa = Math.sin(view.az), se = Math.sin(view.el), reach = half * (Math.abs(ca) + Math.abs(sa)) + 1.5 + cell * 2;
      let shown = 0;
      for (let j = 0; j < SIDE; j++) for (let i = 0; i < SIDE; i++) {
        const cx = (u.uOrigin.value.x + i * TILE) * cell + half, cz = (u.uOrigin.value.y + j * TILE) * cell + half, dx = cx - view.x, dz = cz - view.z;
        if (Math.abs(dx * ca - dz * sa) > c.right + reach) continue;
        const range = fertile(cx, cz, half + 1 + cell * 2);
        if (!range) continue;
        // Altura na tela do ponto mais baixo e do mais alto do ladrilho.
        const down = -(dx * sa + dz * ca) * se, up = Math.cos(view.el);
        if (down + reach * se + (range[1] + 1 - view.y) * up < -view.size / 2 || down - reach * se + (range[0] - view.y) * up > view.size / 2) continue;
        tiles[shown * 2] = i * TILE; tiles[shown * 2 + 1] = j * TILE; shown++;
      }
      geometry.instanceCount = shown * TILE * TILE;
      if (!shown) { object.visible = false; return; }
      u.uFade.value = fade;
      u.uTime.value = t;
      set(u.uA.value, u.uB.value);
    },
  };
}
/** Resumo do campo em quadrados de 8: altura mínima e máxima, só onde nasce planta. Feito uma vez por campo. */
const summaries = new WeakMap();
function fertileMap(field) {
  if (!summaries.has(field)) summaries.set(field, summarize(field));
  return summaries.get(field);
}
function summarize({ nx, nz, heights, surface }) {
  const S = 8, w = Math.ceil(nx / S), d = Math.ceil(nz / S), lo = new Float32Array(w * d).fill(Infinity), hi = new Float32Array(w * d).fill(-Infinity), mask = surface.image.data;
  for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) if (mask[k * 4 + 3]) { const q = (j / S | 0) * w + (i / S | 0); lo[q] = Math.min(lo[q], heights[k]); hi[q] = Math.max(hi[q], heights[k]); }
  const range = [0, 0], X = (nx - 1) / 2, Z = (nz - 1) / 2;
  return (x, z, r) => {
    range[0] = Infinity; range[1] = -Infinity;
    for (let j = Math.max(0, Math.floor((z - r + Z) / S)), j1 = Math.min(d - 1, Math.floor((z + r + Z) / S)); j <= j1; j++)
      for (let i = Math.max(0, Math.floor((x - r + X) / S)), i1 = Math.min(w - 1, Math.floor((x + r + X) / S)); i <= i1; i++) { const q = j * w + i; if (lo[q] < range[0]) range[0] = lo[q]; if (hi[q] > range[1]) range[1] = hi[q]; }
    return range[1] >= range[0] ? range : null;
  };
}
/** Pontos iguais viram um só, e o índice remonta os triângulos. */
const geometryOf = (raw, name, size) => {
  const list = [], index = [], seen = new Map();
  for (let i = 0; i < raw.length; i += size) { const p = raw.slice(i, i + size), key = p.join(); if (!seen.has(key)) { seen.set(key, seen.size); list.push(...p); } index.push(seen.get(key)); }
  const g = new T.InstancedBufferGeometry(), n = list.length / size;
  g.setIndex(index);
  g.setAttribute(name, new T.Float32BufferAttribute(list, size));
  g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3));
  return g;
};

/** Cada tufo: 3 folhas curvas, que afinam até a ponta. */
export function createGrass(field, { count = 176, params = GRASS, body } = {}) {
  const v = [];
  for (let i = 0; i < 3; i++) for (const [side, h] of [[-1, 0], [1, 0], [-0.75, 0.5], [-0.75, 0.5], [1, 0], [0.75, 0.5], [-0.75, 0.5], [0.75, 0.5], [0, 1]]) v.push(i, side, h);
  const split = v.length / 3; // de longe, cada folha é um triângulo só
  for (let i = 0; i < 3; i++) for (const [side, h] of [[-1, 0], [1, 0], [0, 1]]) v.push(i, side, h);
  return { params, ...createCarpet(field, geometryOf(v, 'blade', 3), {
    count, base: 0.125, limits: { near: 200, far: 470 }, lod: { at: 72, split }, attributes: 'attribute vec3 blade;',
    set(a, b) { a.set(params.altura, params.largura, params.vento, params.variacao); b.set(params.manchas, params.brilho, 0, 0); },
    body: body ?? `
        float zone = patches(at), h = blade.z, spin = rnd.z * 6.283 + blade.x * 2.2;
        float tall = uA.x * (1. + (rnd.w - .5) * uA.w * 2.) * (.55 + .45 * gr.w) * size * mix(1., .55 + zone * .95, uB.x) * (1. - blade.x * .13);
        float wide = uA.y * (wideCell / .35 * .5 + .5) * size;
        vec2 dir = vec2(cos(spin), sin(spin)), root = dir * min(wideCell, .5) * .4;
        float gust = sin(uTime * 1.7 + at.x * .22 + at.y * .13) + .4 * sin(uTime * 4.1 + at.x * 1.3);
        vec2 bend = dir * h * h * tall * .55 + vec2(gust, .5 * sin(uTime * 1.3 + at.y * .3)) * uA.z * .3 * tall * h * h;
        vec2 off = root + bend + vec2(-dir.y, dir.x) * blade.y * wide * .5;
        transformed = vec3(at.x + off.x, gr.x + h * tall - .02, at.y + off.y);
        // Manchas de capim mais seco e mais escuro, e pontas mais claras.
        vec3 tone = mix(base, mix(base * vec3(.72, .86, .7), base * vec3(1.32, 1.12, .72), zone), uB.x * .7);
        vPlant = tone * mix(.58, 1. + uB.y * (.4 + rnd.w), h);`,
  }) };
}

/** Flores em canteiros naturais: margarida, papoula, tulipa e lavanda, cada mancha com a sua. */
export function createFlowers(field, { count = 80, params = FLOWERS } = {}) {
  const v = [], PETALS = 8; // parte (0 caule, 1 folha, 2 pétala, 3 miolo), ângulo, distância do centro, lado
  const tri = (part, ...p) => { for (const q of p) v.push(part, ...q); };
  const strip = (part, a, rows) => { for (let k = 0; k < rows.length - 1; k++) {
    const [t0, w0] = rows[k], [t1, w1] = rows[k + 1];
    if (w0) tri(part, [a, t0, -w0], [a, t0, w0], [a, t1, -w1]);
    if (w1) tri(part, [a, t0, w0], [a, t1, w1], [a, t1, -w1]);
  } };
  strip(0, 0, [[0, 1], [1, 0.7]]);
  for (const a of [0.9, 3.7]) strip(1, a, [[0, 0.25], [0.45, 1], [1, 0]]);
  // Pétala: estreita na base, larga no meio e com a ponta redonda.
  for (let i = 0; i < PETALS; i++) strip(2, i / PETALS * Math.PI * 2, [[0.08, 0.25], [0.45, 0.82], [0.78, 1], [0.95, 0.62], [1, 0]]);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, b = (i + 1) / 7 * Math.PI * 2; tri(3, [a, 0, 0], [a, 1, 0], [b, 1, 0]); }
  // De longe a flor tem poucos pixels: haste de um triângulo, pétalas de dois e miolo de três.
  const split = v.length / 4;
  tri(0, [0, 0, -1], [0, 0, 1], [0, 1, 0]);
  for (let i = 0; i < PETALS; i++) strip(2, i / PETALS * Math.PI * 2, [[0.08, 0], [0.7, 1], [1, 0]]);
  for (let i = 0; i < 3; i++) tri(3, [i * 2.094, 0, 0], [i * 2.094, 1, 0], [(i + 1) * 2.094, 1, 0]);
  return { params, ...createCarpet(field, geometryOf(v, 'part', 4), {
    count, base: 0.27, limits: { near: 180, far: 400 }, lod: { at: 36, split }, attributes: 'attribute vec4 part;',
    set(a) { a.set(params.quantidade, params.tamanho, params.altura, 0); },
    body: `
        float zone = patches(at * 1.9 + 31.), pick = fract(sin(dot(floor(at / 7. + .35 * sin(at.yx * .3)), vec2(12.99, 78.23))) * 437.58);
        size *= min(1., step(1. - uA.x * .62, zone) * step(rnd.w, .9) + step(rnd.w, .015)) * (.8 + rnd.x * .4);
        int kind = pick < .34 ? 0 : pick < .58 ? 1 : pick < .8 ? 2 : 3; // margarida, papoula, tulipa, lavanda
        float r = uA.y * (kind == 1 ? 1.1 : kind == 2 ? .95 : 1.) * size * (.75 + min(wideCell, 1.6) * .7);
        float tall = uA.z * (.75 + rnd.y * .5) * (kind == 2 ? 1.1 : kind == 3 ? .8 : 1.) * size, a = part.y + rnd.z * 6.283, t = part.z;
        vec2 dir = vec2(cos(a), sin(a)), perp = vec2(-dir.y, dir.x), lean = (rnd.xy - .5) * .3 * tall + vec2(sin(uTime * 1.6 + at.x * .3), .4 * sin(uTime * 1.2 + at.y * .4)) * .09 * tall;
        vec3 q, hue = kind == 0 ? vec3(.9, .89, .84) : kind == 1 ? vec3(.8, .07, .03) : kind == 2 ? (rnd.y < .4 ? vec3(.93, .5, .04) : rnd.y < .75 ? vec3(.78, .1, .24) : vec3(.86, .4, .58)) : vec3(.35, .19, .66);
        if (part.x < .5) { q = vec3(lean.x * t * t, tall * t, lean.y * t * t) + vec3(part.w, 0., -part.w) * .016 * size; vPlant = vec3(.1, .24, .045) * (.7 + t * .4); }
        else if (part.x < 1.5) { // folhas: compridas na tulipa, curtas nas outras
          float len = kind == 2 ? .75 : .42; vec2 o = dir * t * len * .4 + perp * part.w * .045;
          q = vec3(o.x * size, tall * len * (t * 1.5 - t * t * .6), o.y * size); vPlant = vec3(.11, .27, .06) * (.75 + t * .45);
        } else {
          vec3 h; // posição na flor aberta, antes de inclinar a cabeça
          float id = floor(part.y / 6.283 * ${PETALS}. + .5), odd = mod(id, 2.);
          if (part.x < 2.5) {
            if (kind == 0) { vec2 o = dir * t * r + perp * part.w * r * .2; h = vec3(o.x, r * (.1 * sin(t * 3.) - .1 * t + odd * .03), o.y); vPlant = hue * (.74 + .3 * t); }
            else if (kind == 1) { vec2 o = dir * t * r * (.92 + odd * .1) + perp * part.w * r * .44; h = vec3(o.x, r * (.62 * t * t + odd * .07), o.y); vPlant = mix(vec3(.05, .01, .015), hue * (.7 + .5 * t), smoothstep(.1, .4, t)); }
            else if (kind == 2) { float bulge = sin(min(t * 1.25 + .15, 1.) * 2.5) * (.52 - odd * .05); vec2 o = dir * bulge * r + perp * part.w * r * .3; h = vec3(o.x, t * r * 1.55, o.y); vPlant = hue * (.55 + .55 * t) * (odd > .5 ? .84 : 1.); }
            else { // lavanda: florzinhas em volta da espiga
              float up = id / ${PETALS}.; vec2 o = dir * t * r * .42 * (1.1 - up * .6) + perp * part.w * r * .2;
              h = vec3(o.x, (up * 2.3 - .5 + t * .42) * r, o.y); vPlant = hue * (.65 + .5 * t + up * .3); }
          } else {
            float c = kind == 0 ? .33 : kind == 1 ? .2 : kind == 2 ? .1 : .12;
            h = vec3(dir.x * t * r * c, r * (kind == 3 ? 2.1 * (1. - t) : .06 + .16 * (1. - t * t)), dir.y * t * r * c);
            vPlant = kind == 0 ? vec3(.88, .5, .03) * (1. - .3 * t) : kind == 1 ? vec3(.16, .2, .06) : hue;
          }
          // A cabeça pende um pouco para um lado, cada flor para o seu.
          float tip = kind < 2 ? .42 : .12; vec2 to = vec2(cos(rnd.w * 40.), sin(rnd.w * 40.)); float along = dot(h.xz, to);
          h = vec3(h.x - to.x * h.y * tip * .5, h.y + along * tip, h.z - to.y * h.y * tip * .5);
          q = vec3(lean.x, tall, lean.y) + h;
        }
        transformed = vec3(at.x + q.x, gr.x + q.y - .02, at.y + q.z);`,
  }) };
}
