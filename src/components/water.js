// Água. Mar: ondas que nascem ao largo, levantam a malha perto da praia e quebram em espuma.
// Rio: a água segue o leito (along = distância ao longo do rio), mais rápida no meio, com esteira atrás das pedras.
// Tudo se move na placa de vídeo: a malha é montada uma vez e nunca mais é tocada.
import * as T from '../../vendor/three.min.js';
import { receiveLight } from '../engine/daylight.js';

export const WATER = { ondas: 0.3, ritmo: 1, espuma: 0.8, correnteza: 1.7, brilho: 0.8 };
const REACH = 24; // até onde a praia influencia o mar

/** Textura que se repete sem emenda: inclinação (rg), altura (b) e fiapos de espuma (a). */
function ripples(N = 128) {
  const lattice = (n, seed) => Float32Array.from({ length: n * n }, (_, i) => { const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return s - Math.floor(s); });
  const octave = (n, seed) => { const g = lattice(n, seed); return (x, y) => {
    x *= n / N; y *= n / N;
    const i = x | 0, j = y | 0; let u = x - i, w = y - j; u *= u * (3 - 2 * u); w *= w * (3 - 2 * w);
    const a = g[j % n * n + i % n], b = g[j % n * n + (i + 1) % n], c = g[(j + 1) % n * n + i % n], d = g[(j + 1) % n * n + (i + 1) % n];
    return (a + (b - a) * u) * (1 - w) + (c + (d - c) * u) * w;
  }; };
  const layers = [[6, 1, 0.5], [13, 2, 0.28], [29, 3, 0.15], [61, 4, 0.07]].map(([n, s, k]) => [octave(n, s), k]), f1 = octave(11, 8), f2 = octave(23, 9);
  const h = new Float32Array(N * N), data = new Uint8Array(N * N * 4), at = (x, y) => h[(y + N) % N * N + (x + N) % N];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) h[y * N + x] = layers.reduce((s, [f, k]) => s + f(x, y) * k, 0);
  for (let y = 0, k = 0; y < N; y++) for (let x = 0; x < N; x++, k += 4) {
    data[k] = Math.max(0, Math.min(255, 128 + (at(x + 1, y) - at(x - 1, y)) * 900));
    data[k + 1] = Math.max(0, Math.min(255, 128 + (at(x, y + 1) - at(x, y - 1)) * 900));
    data[k + 2] = h[y * N + x] * 255;
    // Rede de fiapos: onde dois ruídos se cruzam no meio do valor.
    data[k + 3] = Math.max(0, 1 - Math.min(Math.abs(f1(x, y) - 0.5), Math.abs(f2(x, y) - 0.5) * 1.3) * 7) * 255;
  }
  const t = new T.DataTexture(data, N, N, T.RGBAFormat);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true;
  return t;
}

/** Distância de cada ponto de água até a terra, e se ele é mar aberto (ligado à borda do mapa). */
function survey(h, nx, nz) {
  const n = nx * nz, dist = new Float32Array(n), sea = new Uint8Array(n);
  for (let i = 0; i < n; i++) dist[i] = h[i] > 0 ? 0 : 99;
  const relax = (k, x, z, dx, dz, w) => { if (x + dx >= 0 && x + dx < nx && z + dz >= 0 && z + dz < nz) dist[k] = Math.min(dist[k], dist[k + dz * nx + dx] + w); };
  for (let z = 0, k = 0; z < nz; z++) for (let x = 0; x < nx; x++, k++) { relax(k, x, z, -1, 0, 1); relax(k, x, z, 0, -1, 1); relax(k, x, z, -1, -1, 1.414); relax(k, x, z, 1, -1, 1.414); }
  for (let z = nz - 1, k = n - 1; z >= 0; z--) for (let x = nx - 1; x >= 0; x--, k--) { relax(k, x, z, 1, 0, 1); relax(k, x, z, 0, 1, 1); relax(k, x, z, 1, 1, 1.414); relax(k, x, z, -1, 1, 1.414); }
  const stack = [];
  const visit = k => { if (!sea[k] && h[k] <= 0.6) { sea[k] = 1; stack.push(k); } };
  for (let x = 0; x < nx; x++) { visit(x); visit(n - 1 - x); }
  for (let z = 0; z < nz; z++) { visit(z * nx); visit(z * nx + nx - 1); }
  while (stack.length) { const k = stack.pop(), x = k % nx; if (x > 0) visit(k - 1); if (x < nx - 1) visit(k + 1); if (k >= nx) visit(k - nx); if (k < n - nx) visit(k + nx); }
  return { dist, sea };
}

/** river(x, z) devolve { along, across, mask, wake } ou null fora do rio. */
export function createWater(field, width, depth, { river = () => null, params = WATER } = {}) {
  const { nx: NX, nz: NZ, heights: h } = field, W = NX - 1, H = NZ - 1;
  let { dist, sea } = survey(h, NX, NZ);
  const bed = new Uint8Array(NX * NZ);
  for (let i = 0; i < bed.length; i++) bed[i] = Math.max(0, Math.min(255, (h[i] + 2.5) / 3.5 * 255));
  const tex = new T.DataTexture(bed, NX, NZ, T.RedFormat);
  tex.magFilter = tex.minFilter = T.LinearFilter;
  tex.unpackAlignment = 1;
  tex.needsUpdate = true;

  const u = { uT: { value: 0 }, uH: { value: tex }, uN: { value: ripples() }, uP: { value: new T.Vector4() }, uSpeed: { value: 1 } };
  const swell = `
    // Fase da onda: cresce com a distância e com o tempo, então a crista anda para a praia.
    float phase(vec2 p, float s) { return s / 7. + uT * .13 * uSpeed + (textureLod(uN, p * .0045, 0.).b - .5) * 3.4; }`;
  const mat = new T.MeshPhongMaterial({ color: 0xffffff, shininess: 110, specular: 0x8fa3ad });
  mat.onBeforeCompile = s => {
    receiveLight(s);
    Object.assign(s.uniforms, u);
    const head = '#include <common>\nvarying vec2 vW; varying vec4 vSea; varying vec2 vFlow; uniform float uT, uSpeed; uniform vec4 uP; uniform sampler2D uH, uN;' + swell;
    s.vertexShader = s.vertexShader.replace('#include <common>', head + '\nattribute vec4 aSea; attribute vec2 aFlow;')
      .replace('#include <begin_vertex>', `
        vec3 transformed = position; vW = position.xz; vSea = aSea; vFlow = aFlow;
        float lift = aSea.y * smoothstep(13., 4., aSea.x) * uP.x;
        if (lift > 0.) { float f = fract(phase(vW, aSea.x)); transformed.y += lift * (smoothstep(0., .16, f) * smoothstep(.62, .16, f) * 1.25 - .28); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', head)
      .replace('#include <normal_fragment_begin>', `
        vec3 normal = normalize((viewMatrix * vec4(-slope.x, 1., -slope.y, 0.)).xyz); float faceDirection = 1.; vec3 nonPerturbedNormal = normal;`)
      .replace('#include <specularmap_fragment>', '#include <specularmap_fragment>\nspecularStrength = uP.w * (1. - foam);')
      .replace('#include <color_fragment>', `
        float d = texture2D(uH, (vW + vec2(${W / 2}.5, ${H / 2}.5)) / vec2(${NX}., ${NZ}.)).r * 3.5 - 2.5, foam = 0., s = vSea.x;
        vec4 a = texture2D(uN, vW * .031 + uT * vec2(.011, .006)), b = texture2D(uN, vW * .083 + uT * vec2(-.013, .017)), big = texture2D(uN, vW * .0062 + uT * .0016);
        vec2 slope = ((a.rg - .5) * .75 + (b.rg - .5) * .6);
        // Mar: do fundo azul ao raso verde-claro, com a areia aparecendo na beira.
        vec3 c = mix(vec3(.018, .115, .2), vec3(.035, .27, .33), smoothstep(-2.5, -1.2, d) * .75 + big.b * .35);
        c = mix(c, vec3(.13, .47, .45), smoothstep(-1.5, -.35, d));
        c = mix(c, vec3(.46, .5, .35), smoothstep(-.55, .12, d) * .72);
        c *= .86 + .3 * a.b * (.5 + b.b);
        float open = vSea.y * (1. - vFlow.x);
        if (open > .01) {
          float web = mix(a.a, b.a, .55);
          if (s < 15.) { // ondas e espuma da praia: ao largo não há nada disso para calcular
            float f = fract(phase(vW, s)), near = smoothstep(15., 4., s) * open;
            float face = smoothstep(.0, .05, f) * smoothstep(.2, .05, f), trail = smoothstep(.04, .1, f) * smoothstep(.75, .12, f);
            c += vec3(.03, .11, .09) * smoothstep(.45, .2, f) * smoothstep(.02, .2, f) * near;         // luz atravessando a crista
            foam += near * (face * smoothstep(.25, .6, big.b + web * .55) * 1.1 + trail * smoothstep(.45, .95, web + near * .22) * .75);
            foam += open * smoothstep(1.7, .3, s + sin(uT * .8 + big.b * 14.) * .45) * (.45 + .6 * web);  // lençol de espuma na areia
          }
          foam += open * smoothstep(.9, 1.05, a.b + b.a * .32) * .22 * smoothstep(8., 20., s);         // carneirinhos ao largo
        } else foam += (1. - vFlow.x) * smoothstep(.7, .15, s) * .28;
        if (vFlow.x > .01) {
          // Correnteza: duas camadas com velocidades diferentes, esticadas no sentido do rio.
          float mid = 1. - vSea.w * vSea.w, go = uT * uP.z;
          vec2 r = vec2(vSea.z, vSea.w * 6.);
          vec4 q1 = texture2D(uN, vec2((r.x - go) * .035, r.y * .105)), q2 = texture2D(uN, vec2((r.x - go * 1.55) * .062, r.y * .19 + .37)), q3 = texture2D(uN, vec2((r.x - go * .7) * .11, r.y * .27));
          float stones = texture2D(uN, vW * .21).b, deep = smoothstep(-.2, -1.25, d);
          vec3 rc = mix(vec3(.3, .33, .2) * (.65 + .6 * stones), vec3(.045, .25, .25), deep * .82 + .1);
          rc = mix(rc, vec3(.2, .48, .44), smoothstep(.5, .78, q1.b * .6 + q2.b * .45) * .5 * (.3 + .7 * mid));
          float streak = smoothstep(.55, .95, q2.a * .7 + q1.a * .5) * (.25 + .5 * mid);
          float bank = smoothstep(.95, .25, s) * (.3 + .6 * q3.a), rapid = vFlow.y * smoothstep(.25, .8, q2.a * .6 + q3.b * .7);
          c = mix(c, rc, vFlow.x);
          foam = mix(foam, streak * .34 + bank * .75 + rapid * 1.15, vFlow.x);
          slope = mix(slope, ((q1.gr - .5) * .8 + (q2.gr - .5) * .9) * (.6 + mid), vFlow.x);
        }
        foam = clamp(foam * uP.y, 0., 1.);
        c = mix(c, vec3(.42, .62, .7), clamp(dot(slope, vec2(-.5, .6)) * .55 * smoothstep(.75, .3, length(fwidth(vW)) * 2.), 0., .2));                 // reflexo do céu
        diffuseColor.rgb = mix(c, vec3(.86, .93, .92), foam);`);
  };

  // Malha fina onde há onda ou correnteza, placas grandes ao largo, nada sob a terra firme.
  // Cortada em blocos, e cada fileira de blocos é uma malha: um pedido por fileira, só do trecho à vista.
  let pos, aSea, aFlow, idx, seen;
  const BIG = 4, BLOCK = 64, object = new T.Group(), rows = [];
  const vertex = (x, z) => {
    const key = (x + 4096) * 8192 + z + 4096;
    if (seen.has(key)) return seen.get(key);
    seen.set(key, pos.length / 3);
    const i = Math.round(x + W / 2), j = Math.round(z + H / 2), inside = i >= 0 && j >= 0 && i <= W && j <= H, k = j * NX + i, r = inside ? river(x, z) : null;
    pos.push(x, 0, z);
    aSea.push(inside ? Math.min(REACH, dist[k]) : REACH, inside ? sea[k] : 1, r ? r.along : 0, r ? r.across : 0);
    aFlow.push(r ? r.mask : 0, r ? r.wake : 0);
    return pos.length / 3 - 1;
  };
  const quad = (x, z, s) => { const a = vertex(x, z), b = vertex(x + s, z), c = vertex(x, z + s), d = vertex(x + s, z + s); idx.push(a, c, b, b, c, d); };
  const scan = (x, z, s) => {
    let low = Infinity, near = Infinity;
    for (let b = 0; b <= s; b++) for (let a = 0; a <= s; a++) {
      const i = x + a + W / 2, j = z + b + H / 2, k = j * NX + i, out = i < 0 || j < 0 || i > W || j > H;
      low = Math.min(low, out ? -9 : h[k]); near = Math.min(near, out ? REACH : dist[k]);
    }
    return [low, near];
  };
  for (let z0 = -depth / 2; z0 < depth / 2; z0 += BLOCK) {
    pos = []; aSea = []; aFlow = []; idx = [];
    const ends = []; // onde termina o índice de cada bloco
    for (let x0 = -width / 2; x0 < width / 2; x0 += BLOCK) {
      seen = new Map();
      for (let z = z0; z < Math.min(depth / 2, z0 + BLOCK); z += BIG) for (let x = x0; x < Math.min(width / 2, x0 + BLOCK); x += BIG) {
        const [low, near] = scan(x, z, BIG);
        if (low > 0.6) continue;
        if (near > 13.5) { quad(x, z, BIG); continue; }
        for (let b = 0; b < BIG; b++) for (let a = 0; a < BIG; a++) if (scan(x + a, z + b, 1)[0] <= 0.6) quad(x + a, z + b, 1);
      }
      ends.push(idx.length);
    }
    if (!idx.length) continue;
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3));
    g.setAttribute('aSea', new T.Float32BufferAttribute(aSea, 4));
    g.setAttribute('aFlow', new T.Float32BufferAttribute(aFlow, 2));
    g.setIndex(idx);
    g.computeBoundingSphere();
    for (const a of [...Object.values(g.attributes), g.index]) a.onUpload(function () { this.array = null; }); // já está na placa de vídeo
    const mesh = new T.Mesh(g, mat);
    mesh.receiveShadow = true;
    mesh.renderOrder = 3; // por último: a terra já tapou o que não aparece
    object.add(mesh);
    rows.push({ mesh, z0, ends });
  }
  // Mar além da bandeja da maquete, até o horizonte: só na vista da cabine.
  const beyond = new T.BufferGeometry(), F = 1100, X = width / 2, Z = depth / 2, sheet = [];
  for (const [x0, z0, x1, z1] of [[-F, -F, F, -Z], [-F, Z, F, F], [-F, -Z, -X, Z], [X, -Z, F, Z]]) for (const [x, z] of [[x0, z0], [x0, z1], [x1, z0], [x1, z0], [x0, z1], [x1, z1]]) sheet.push(x, 0, z);
  beyond.setAttribute('position', new T.Float32BufferAttribute(sheet, 3));
  beyond.setAttribute('normal', new T.Float32BufferAttribute(sheet.map((_, i) => i % 3 === 1 ? 1 : 0), 3));
  beyond.setAttribute('aSea', new T.Float32BufferAttribute(sheet.flatMap((_, i) => i % 3 ? [] : [REACH, 1, 0, 0]), 4));
  beyond.setAttribute('aFlow', new T.Float32BufferAttribute(new Float32Array(sheet.length / 3 * 2), 2));
  const horizon = new T.Mesh(beyond, mat);
  horizon.renderOrder = 3; horizon.frustumCulled = horizon.visible = false;
  object.add(horizon);
  /** Metade da caixa, em x e z, que a tela cobre no nível do mar. A folga cobre a onda e a altura da mira. */
  function show(view) {
    horizon.visible = !!view.first;
    if (view.first) { for (const { mesh, ends } of rows) { mesh.visible = true; mesh.geometry.setDrawRange(0, ends[ends.length - 1]); } return; }
    const hw = view.size / 2 * view.aspect, hd = view.size / 2 / Math.sin(view.el), c = Math.abs(Math.cos(view.az)), s = Math.abs(Math.sin(view.az));
    // Com a mira acima do mar, a tela alcança um ponto mais adiante.
    const slip = Math.abs(view.y) / Math.tan(view.el) + 3, hx = hw * c + hd * s + slip, hz = hw * s + hd * c + slip;
    for (const { mesh, z0, ends } of rows) {
      const a = Math.max(0, Math.floor((view.x - hx + width / 2) / BLOCK)), b = Math.min(ends.length - 1, Math.floor((view.x + hx + width / 2) / BLOCK));
      const from = a > 0 ? ends[Math.min(a, ends.length) - 1] : 0, count = b >= a ? ends[b] - from : 0;
      mesh.visible = count > 0 && z0 <= view.z + hz && z0 + BLOCK >= view.z - hz;
      mesh.geometry.setDrawRange(from, count);
    }
  }
  pos = aSea = aFlow = idx = seen = dist = sea = null; // só serviam para montar a malha
  let now = 0; // relógio próprio: mudar a velocidade não faz a onda pular
  return { object, params, update(dt, t, view) {
    if (view) show(view);
    u.uT.value = now += dt * (params.passo ?? 1);
    u.uSpeed.value = params.ritmo;
    u.uP.value.set(params.ondas, params.espuma, params.correnteza, params.brilho);
  } };
}
