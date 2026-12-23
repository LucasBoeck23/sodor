// Hora do dia: sol, lua, cor do céu e as luzes da cidade.
//
// skyAt(hora) é uma conta pura. setHour() guarda o resultado aqui, e o palco e os materiais só leem.
// À noite, todo material iluminado soma a luz dos postes. Ela vem pronta numa textura vista de cima (bakeLamps),
// então mil postes custam o mesmo que um: uma leitura por pixel, e de dia nem isso.
import * as T from '../../vendor/three.min.js';

const clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x, smooth = (a, b, x) => { x = clamp01((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const hex = c => new T.Color(c);
// hora, cor e força do sol ou da lua, céu, chão, força do ambiente, claridade do fundo.
// Às 6 e às 18 a luz direta é zero: é quando o sol e a lua trocam de lugar sem ninguém ver.
const KEYS = [
  [0, 0xa8beff, 0.8, 0x6a7cae, 0x232a3c, 0.75, 0.2], [4.6, 0xa8beff, 0.7, 0x6a7cae, 0x232a3c, 0.75, 0.2], [6, 0xff9a62, 0, 0xa894b4, 0x4c4246, 0.95, 0.42],
  [6.8, 0xff9a58, 1.6, 0xf0c4ae, 0x6b5648, 1.2, 0.68], [8.3, 0xffcf90, 2.8, 0xfff0dc, 0x7d6a52, 1.6, 0.95], [10, 0xffe2b0, 3.1, 0xfff3dc, 0x7d6a52, 1.75, 1],
  [14.5, 0xffe2b0, 3.1, 0xfff3dc, 0x7d6a52, 1.75, 1], [16.4, 0xffc074, 2.7, 0xffe4c4, 0x7a634c, 1.5, 0.9], [17.4, 0xff7f3c, 1.8, 0xe8b0a0, 0x664e46, 1.15, 0.65],
  [18, 0xff7f3c, 0, 0xa888b0, 0x48404a, 0.95, 0.42], [19.6, 0xa8beff, 0.7, 0x6a7cae, 0x232a3c, 0.75, 0.2], [24, 0xa8beff, 0.8, 0x6a7cae, 0x232a3c, 0.75, 0.2],
].map(([h, light, power, sky, ground, ambient, back]) => ({ h, light: hex(light), power, sky: hex(sky), ground: hex(ground), ambient, back }));
/** Parte das casas com luz acesa em cada hora. */
const HOMES = [[0, 0.3], [2, 0.12], [4.5, 0.16], [6, 0.5], [7.2, 0], [17, 0], [18.8, 0.85], [22, 0.8], [24, 0.3]];

/** Um estilo pode corrigir a luz do dia: apply(out) recebe o resultado de skyAt. */
export const grade = { apply: null };
export function regrade(apply) { grade.apply = apply; const h = daylight.hour; daylight.hour = -1; setHour(h); }
const between = (list, at, h) => { let i = 1; while (i < list.length - 1 && at(list[i]) < h) i++; const a = list[i - 1], b = list[i]; return [a, b, clamp01((h - at(a)) / (at(b) - at(a)))]; };
/** Tudo o que depende da hora (0 a 24). out é reaproveitado, para não criar objetos a cada quadro. */
export function skyAt(hour, out = { sun: new T.Vector3(), light: new T.Color(), sky: new T.Color(), ground: new T.Color(), air: new T.Color() }) {
  const h = ((hour % 24) + 24) % 24, [a, b, k] = between(KEYS, q => q.h, h), mix = name => a[name] + (b[name] - a[name]) * k;
  // O sol faz um arco de 6 a 18 h; a lua faz o mesmo arco de 18 a 6 h.
  const turn = ((h + 6) % 12) / 12 * Math.PI;
  out.sun.set(-Math.cos(turn) * 1.1, 0.28 + 0.77 * Math.sin(turn), 0.32).normalize();
  for (const name of ['light', 'sky', 'ground']) out[name].copy(a[name]).lerp(b[name], k);
  out.power = mix('power'); out.ambient = mix('ambient'); out.back = mix('back');
  grade.apply?.(out);
  const [c, d, q] = between(HOMES, p => p[0], h);
  out.homes = c[1] + (d[1] - c[1]) * q;
  out.night = Math.max(smooth(17.1, 18.6, h), smooth(6.9, 5.5, h));
  // Claridade do ar, para o que não usa as luzes da cena (fumaça, reflexos): 1 no meio do dia.
  const n = out.power * 0.16 + out.ambient * 0.29;
  out.air.setRGB((out.light.r * 0.5 + out.sky.r * 0.5) * n, (out.light.g * 0.6 + out.sky.g * 0.5) * n, (out.light.b * 1.1 + out.sky.b * 0.6) * n);
  return out;
}

const BEAMS = 6, blank = new T.DataTexture(new Uint8Array(4), 1, 1);
blank.needsUpdate = true;
/** Valores que os materiais leem. */
export const lightUniforms = {
  uNight: { value: 0 }, uHomes: { value: 0 }, uAir: { value: new T.Color(1, 1, 1) }, uSunDir: { value: new T.Vector3() }, uLamps: { value: blank }, uLampBox: { value: new T.Vector4(0, 0, 0, 0) },
  // Vista da cabine: cor da névoa (w = 1 liga), escuro do túnel e as duas chamas, fornalha e lampião (w = força).
  // Os zeros são necessários: Vector4() sozinho nasce com w = 1, ou seja, ligado.
  uHaze: { value: new T.Vector4(0, 0, 0, 0) }, uShade: { value: 0 }, uGlow: { value: [new T.Vector4(0, 0, 0, 0), new T.Vector4(0, 0, 0, 0)] },
  uBeams: { value: 0 }, uBeamAt: { value: Array.from({ length: BEAMS }, () => new T.Vector3()) }, uBeamTo: { value: Array.from({ length: BEAMS }, () => new T.Vector3(0, 0, 1)) },
};
export const daylight = { hour: -1, ...skyAt(10) };
export function setHour(hour) {
  if (hour === daylight.hour) return;
  daylight.hour = hour;
  skyAt(hour, daylight);
  lightUniforms.uNight.value = daylight.night; lightUniforms.uHomes.value = daylight.homes;
  lightUniforms.uAir.value.copy(daylight.air); lightUniforms.uSunDir.value.copy(daylight.sun);
}
setHour(10);

/** Material com onBeforeCompile próprio precisa chamar esta função; os outros já a recebem prontos. */
export const receiveLight = s => { Object.assign(s.uniforms, lightUniforms); };
T.Material.prototype.onBeforeCompile = function (s) { Object.assign(s.uniforms, this.isShaderMaterial ? {} : lightUniforms); };
const LAMP_TOP = 48, LAMP_LOW = 4; // faixa de altura que a textura guarda
T.ShaderChunk.lights_pars_begin += `
  uniform vec4 uHaze, uGlow[2]; uniform float uShade;
  uniform float uNight, uHomes; uniform sampler2D uLamps; uniform vec4 uLampBox; uniform int uBeams; uniform vec3 uBeamAt[${BEAMS}], uBeamTo[${BEAMS}];
  vec3 lampLight(vec3 at, vec3 n) {
    vec3 sum = vec3(0.);
    vec2 uv = (at.xz + uLampBox.xy) * uLampBox.zw;
    if (uv.x > 0. && uv.y > 0. && uv.x < 1. && uv.y < 1.) {
      vec4 l = texture2D(uLamps, uv); // postes, altura da luz, janelas
      float over = at.y - (l.g * ${LAMP_TOP}. - ${LAMP_LOW}.);
      sum += (vec3(1., .6, .26) * l.r * 1.15 + vec3(1., .52, .2) * l.b * uHomes * .8) * smoothstep(3.5, -.6, over) * (.65 + .35 * n.y);
    }
    for (int i = 0; i < uBeams; i++) { // farol de cada locomotiva
      vec3 d = at - uBeamAt[i]; float along = dot(d, uBeamTo[i]);
      if (along <= 0. || along > 34.) continue;
      float wide = .9 + along * .3, fall = 1. - along / 34.;
      sum += vec3(1., .8, .48) * 3.2 * fall * fall * smoothstep(wide, wide * .25, length(d - uBeamTo[i] * along)) * smoothstep(0., 1.5, along) * (.45 + .55 * max(0., -dot(n, uBeamTo[i])));
    }
    return sum;
  }
  vec3 fireLight(vec3 at, vec3 n) {
    vec3 sum = vec3(0.);
    for (int i = 0; i < 2; i++) {
      vec3 d = uGlow[i].xyz - at; float q = dot(d, d);
      if (q < 6.) { float edge = 1. - q / 6.; sum += vec3(1., .5, .18) * uGlow[i].w * edge * edge / (.12 + q) * max(0., dot(n, d) / sqrt(q + .001) * .8 + .2); }
    }
    return sum;
  }`;
T.ShaderChunk.opaque_fragment += `
  #if defined(LAMBERT) || defined(PHONG) || defined(STANDARD)
    if (uHaze.w > 0.) { float q = dot(vViewPosition, vViewPosition); gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze.rgb, 1. - exp(-q / 95000.)); }
  #endif`;
T.ShaderChunk.lights_fragment_end += `
  if (uNight > 0.) reflectedLight.directDiffuse += material.diffuseColor * uNight * lampLight((geometryPosition - viewMatrix[3].xyz) * mat3(viewMatrix), geometryNormal * mat3(viewMatrix));
  if (uHaze.w > 0.) reflectedLight.directDiffuse += material.diffuseColor * fireLight((geometryPosition - viewMatrix[3].xyz) * mat3(viewMatrix), geometryNormal * mat3(viewMatrix));`;

/**
 * Desenha a textura de luz a partir das fontes: [x, y, z, tipo], tipo 'poste' ou 'janela'. field: o relevo.
 * Luz muito acima do chão chega fraca nele.
 */
export function bakeLamps(sources, { nx, nz, heights }) {
  const n = nx * nz, lamps = new Float32Array(n), homes = new Float32Array(n), level = new Float32Array(n), weight = new Float32Array(n), X = (nx - 1) / 2, Z = (nz - 1) / 2;
  for (const [x, y, z, kind] of sources) {
    const street = kind === 'poste', R = street ? 8.5 : 4.5, target = street ? lamps : homes, cx = x + X, cz = z + Z;
    for (let j = Math.max(0, Math.ceil(cz - R)), j1 = Math.min(nz - 1, Math.floor(cz + R)); j <= j1; j++) for (let i = Math.max(0, Math.ceil(cx - R)), i1 = Math.min(nx - 1, Math.floor(cx + R)); i <= i1; i++) {
      const d = 1 - ((i - cx) ** 2 + (j - cz) ** 2) / (R * R);
      if (d <= 0) continue;
      const k = j * nx + i, w = d * d * (street ? 0.7 : 0.2) * (1 - smooth(4, 9, y - heights[k]));
      target[k] += w; level[k] += w * y; weight[k] += w;
    }
  }
  const data = new Uint8Array(n * 4);
  for (let k = 0; k < n; k++) {
    const y = weight[k] > 1e-4 ? level[k] / weight[k] : heights[k] + 3;
    data[k * 4] = 255 * (1 - Math.exp(-lamps[k])); data[k * 4 + 1] = 255 * clamp01((y + LAMP_LOW) / LAMP_TOP); data[k * 4 + 2] = 255 * (1 - Math.exp(-homes[k]));
  }
  const t = new T.DataTexture(data, nx, nz);
  t.magFilter = t.minFilter = T.LinearFilter;
  t.needsUpdate = true;
  lightUniforms.uLamps.value = t;
  lightUniforms.uLampBox.value.set(X + 0.5, Z + 0.5, 1 / nx, 1 / nz);
}
