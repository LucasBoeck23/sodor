// Materiais PBR da miniatura. Cada peça diz do que é feita com bag.skin(MAT.latao), e o número viaja no canal alfa da cor,
// como nas superfícies originais (engine/skins.js). As originais usam números inteiros; as novas, os meios entre eles.
// Assim uma peça que ainda não foi refeita também funciona aqui.
//
// O que cada material tem de próprio: cor, roughness, metal, normal map (textures/relief.js), relevo desenhado (juntas de
// tijolo, telha, tábua) e desgaste. O desgaste aparece onde a superfície faz curva fechada, ou seja, nas quinas chanfradas:
// é ali que a mão do modelista encosta e a tinta falha.
import * as T from '../../../../vendor/three.min.js';
import { SKIN, skinByte, clock } from '../../../engine/skins.js';
import { noiseUniform, noiseGLSL } from '../../../engine/noise.js';
import { receiveLight } from '../../../engine/daylight.js';
import { reliefTexture, LAYER } from '../textures/relief.js';

export const MAT = {
  ...SKIN,
  tinta: 0, aco: 0.5, ferro: 1.5, latao: 2.5, cristal: 3.5, borracha: 4.5, carvao: 5.5, couro: 6.5, madeira: 7.5, figura: 8.5, brita: 9.5, casca: 10.5, gesso: 11.5, gasta: 12.5,
};
const relief = { value: null };
/** Força dos reflexos do quarto: acompanha a hora do dia. */
export const roomLight = { value: 0.7 };
export const reliefUniform = relief;
export const loadRelief = () => { relief.value ??= reliefTexture(); };

const L = Object.fromEntries(Object.entries(LAYER).map(([k, v]) => [k, v + '.']));
export const RELIEF_GLSL = `
  uniform highp sampler2DArray uRelief;
  /** Inclina a normal n pelo normal map lido em uv (posição p no espaço da câmera). */
  vec3 tilt(vec3 n, vec3 p, vec2 uv, vec2 t) {
    vec3 a = dFdx(p), b = dFdy(p), u = cross(b, n), v = cross(n, a); vec2 c = dFdx(uv), d = dFdy(uv);
    vec3 S = u * c.x + v * d.x, B = u * c.y + v * d.y; float k = max(dot(S, S), dot(B, B));
    return k == 0. ? n : normalize(n + (S * t.x + B * t.y) * inversesqrt(k));
  }`;

/** Tamanho do que é desenhado na parede, em unidades do mapa. Outro estilo pode mudar antes de prepare(). grade = GLSL final. */
export const look = { tile: [0.3, 0.2], brick: [0.36, 0.13], joint: [0.006, 0.02], stone: [0.74, 0.36], plank: 0.24, fine: 1, relief: 1, contrast: 1, moss: 0.3, gravel: 0.42, grade: '',
  /** GLSL extra de outro estilo: recast troca a microtextura de um material, build pinta só o cenário. */
  recast: '', build: '' };
const f = v => v.toFixed(4), v2 = ([a, b]) => `vec2(${f(a)}, ${f(b)})`;
/** objeto = a textura acompanha a peça (trens); senão, segue o mundo e a direção da parede. */
const surface = objeto => `
  int code = 0;
  #ifdef USE_COLOR_ALPHA
    code = int((1. - vColor.a) * 25.5 + .5);
  #endif
  ${objeto ? 'if (code == 2) code = 5; else if (code == 4) code = 13; else if (code == 6) code = 15;' : ''} // 1, 2 e 3 de FINISH: metal, fosco, madeira
  float px = max(length(fwidth(vAt)), 1e-4), near = smoothstep(.11, .02, px), bend = length(fwidth(vNormal)) / px;
  float rough = .62, metal = 0., h = 0., deep = 0., worn = 0., scale = .8, power = .5, layer = ${L.pincel}, tint = .16;
  vec3 wn = normalize(vFace), ax = abs(wn);
  ${objeto ? 'vec2 p = ax.y > max(ax.x, ax.z) ? vAt.zx : ax.x > ax.z ? vAt.zy : vAt.xy;'
    : 'vec2 side = normalize(vec2(-wn.z, wn.x) + 1e-4), p = ax.y > .95 ? vAt.xz : vec2(dot(vAt.xz, side), vAt.y);'}
  ${objeto ? '' : 'if ((code & 1) == 1 || code == 14 || code == 18) { vec3 fa = abs(cross(dFdx(vAt), dFdy(vAt))); p = fa.y > max(fa.x, fa.z) ? vAt.xz : fa.x > fa.z ? vAt.zy : vAt.xy; } // peça curva: a textura segue a face'}
  vec2 uv = p; float patchy = pnoise(p * 1.7 + vAt.y * 1.3);
  if (code == 0) { rough = ${objeto ? '.33' : '.58'}; scale = .55; power = ${objeto ? '.22' : '.35'}; worn = ${objeto ? '.75' : '.5'}; tint = ${objeto ? '.1' : '.18'};${objeto ? ' diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.3, .6, .1))), diffuseColor.rgb, .93); diffuseColor.rgb *= .42 + .3 * diffuseColor.rgb;' : ''} }
  else if (code == 1) { metal = 1.; rough = .27; layer = ${L.usinado}; scale = 1.4; power = .35; }
  else if (code == 3) { metal = .55; rough = .56; layer = ${L.fundido}; scale = 1.3; power = .7; tint = .3; worn = .35; }
  else if (code == 5) { metal = .82; rough = .25; diffuseColor.rgb *= 1.15; layer = ${L.usinado}; scale = .9; power = .16; tint = .16; }
  else if (code == 7) { rough = .05; power = .03; tint = 0.; }
  else if (code == 9) { rough = .82; layer = ${L.fundido}; scale = 1.8; power = .3; tint = .22; }
  else if (code == 11) { rough = .36; layer = ${L.fundido}; scale = 1.1; power = 1.3; tint = .5; }
  else if (code == 13) { rough = .86; layer = ${L.tecido}; scale = 1.6; power = .5; tint = .3; }
  else if (code == 15) { rough = .7; layer = ${L.madeira}; scale = .62; power = .8; tint = .75; worn = .2; }
  else if (code == 17) { rough = .6; layer = ${L.tecido}; scale = 2.6; power = .28; tint = .2; }
  else if (code == 19) { rough = .9; layer = ${L.brita}; scale = ${f(look.gravel)}; power = 1.; tint = 1.1; }
  else if (code == 21) { rough = .92; layer = ${L.casca}; scale = .9; power = 1.1; tint = .8; }
  else if (code == 23) { rough = .88; layer = ${L.calcario}; scale = .35; power = .8; tint = .3; worn = .3; }
  else if (code == 25) { rough = .5; layer = ${L.fundido}; scale = .7; power = .22; tint = .22; worn = 1.; }
  ${objeto ? '' : `
  else if (code == 2) { // telha: fiadas que se sobrepõem
    vec2 q = p / ${v2(look.tile)}; float row = floor(q.y); q.x += mod(row, 2.) * .5; vec2 c = floor(q), f = q - c; float n = h21(c), fade = smoothstep(${f(.16 * look.fine)}, ${f(.04 * look.fine)}, px);
    float gap = smoothstep(0., .07, min(f.x, 1. - f.x)); h = ((1. - f.y) * .8 + n * .25) * gap; deep = ${f(.035 * look.relief)} * fade;
    diffuseColor.rgb *= mix(.9, (${f(.97 - .25 * look.contrast)} + ${f(.5 * look.contrast)} * n) * (.45 + .55 * gap) * (.62 + .38 * smoothstep(0., .22, f.y)), fade);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.12, .16, .05), smoothstep(.62, .85, patchy) * ${f(look.moss)} * near); rough = .8; layer = ${L.calcario}; scale = .8; tint = .35; }
  else if (code == 4) { // tijolo com argamassa rebaixada
    vec2 b = blocks(p, ${v2(look.brick)}, .5); float fade = smoothstep(${f(.1 * look.fine)}, ${f(.025 * look.fine)}, px), m = smoothstep(${f(look.joint[0])}, ${f(look.joint[1])}, b.x); h = m + b.y * .2; deep = ${f(.014 * look.relief)} * fade;
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.5, .45, .37), diffuseColor.rgb * (${f(.975 - .375 * look.contrast)} + ${f(.75 * look.contrast)} * b.y), m), fade); rough = .86; layer = ${L.calcario}; scale = 1.1; tint = .4; }
  else if (code == 6 || code == 12) { // pedra aparelhada
    if (code == 12) p.x = atan(wn.z, wn.x) * 2.2;
    vec2 b = blocks(p, ${v2(look.stone)}, .37); float fade = smoothstep(${f(.2 * look.fine)}, ${f(.05 * look.fine)}, px), m = smoothstep(${f(.008 * look.fine)}, ${f(.07 * look.fine)}, b.x); h = m * (.75 + .5 * b.y); deep = ${f(.035 * look.relief)} * fade;
    diffuseColor.rgb *= mix(.95, mix(${f(.8 - .3 * look.contrast)}, ${f(.97 - .25 * look.contrast)} + ${f(.5 * look.contrast)} * b.y, m), fade); rough = .9; layer = ${L.calcario}; scale = .55; power = .9; tint = .45; }
  else if (code == 8) { // reboco com escorridos sob os beirais
    diffuseColor.rgb *= .9 + .16 * pnoise(p * vec2(3.1, .5)); rough = .9; layer = ${L.calcario}; scale = .3; power = .45; tint = .22; }
  else if (code == 10) { // tábuas
    float q = p.x / ${f(look.plank)}, c = floor(q), f = q - c, fade = smoothstep(.12, .03, px), n = h21(vec2(c, 3.)), m = smoothstep(.02, .1, min(f, 1. - f)); h = m; deep = .02 * fade;
    diffuseColor.rgb *= mix(.95, mix(.42, .78 + .4 * n, m), fade); uv = p.yx + n * 7.; layer = ${L.madeira}; scale = .55; power = .7; tint = .5; rough = .76; worn = .35; }
  else if (code == 14) { // copa: espuma moída e folha picada
    rough = .94; layer = ${L.espuma}; scale = .7; power = .45; tint = .8; }
  else if (code == 16 || code == 22) { rough = .07; power = .04; tint = 0.; if (code == 16) diffuseColor.b = diffuseColor.g * 1.3; diffuseColor.rgb *= .3; }
  else if (code == 18) { // rocha esculpida em gesso, com musgo em cima
    rough = .92; layer = ${L.calcario}; scale = .42; power = 1.5; tint = .7;
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.13, .17, .045), smoothstep(.55, .9, wn.y) * smoothstep(.5, .72, patchy) * .8); }`}
  ${objeto ? '' : look.recast}
  vec4 micro = texture(uRelief, vec3(uv * scale, layer));
  diffuseColor.rgb *= 1. + (micro.w - .5) * tint * 1.6;
  rough = clamp(rough + (micro.z - .5) * ${objeto ? '.2' : '.16'}, .04, 1.);
  // Quinas: tinta falhada e, embaixo dela, o metal ou o fundo claro.
  if (worn > 0. && near > 0.) {
    float edge = smoothstep(16., 42., bend) * smoothstep(.46, .66, pnoise(vAt.xy * 9. + vAt.z * 7.) * .6 + micro.w * .4) * worn * near;
    diffuseColor.rgb = mix(diffuseColor.rgb, ${objeto ? 'vec3(.42, .39, .34)' : 'diffuseColor.rgb * 1.5 + .05'}, edge * ${objeto ? '.6' : '.5'}); ${objeto ? 'metal = mix(metal, .8, edge * .6);' : ''} rough = mix(rough, .45, edge);
  }
  // Pó assentado no que olha para cima, e sujeira fina nas partes baixas.
  if (metal < .5 && code != 7${objeto ? '' : ' && code != 14 && code != 16 && code != 22'}) { float dust = smoothstep(.6, 1., wn.y) * (.35 + .65 * patchy) * ${objeto ? '.07' : '.05'}; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .37, .3), dust); rough = mix(rough, .85, dust * 3.); }
  ${objeto ? '' : look.build}
  ${look.grade}`;

const COMMON = `
  varying vec3 vAt, vFace; uniform float uRoom;
  ${noiseGLSL('pnoise')}
  float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  vec2 blocks(vec2 p, vec2 size, float shift) {
    p /= size; float row = floor(p.y); p.x += fract(row * .5) * 2. * shift + h21(vec2(row, 7.)) * .2;
    vec2 c = floor(p), f = p - c, e = min(f, 1. - f) * size; return vec2(min(e.x, e.y), h21(c)); }
  ${RELIEF_GLSL}
  vec3 raise(vec3 n, vec3 p, float h) { // relevo desenhado: a altura h vira normal
    vec3 a = dFdx(p), b = dFdy(p), r1 = cross(b, n), r2 = cross(n, a); float det = dot(a, r1);
    vec3 q = abs(det) * n - sign(det) * (dFdx(h) * r1 + dFdy(h) * r2); float l = dot(q, q); return l > 1e-14 ? q * inversesqrt(l) : n; }`;

function dress(s, objeto, ambient = 1, mirror = 1) {
  receiveLight(s);
  s.uniforms.uLattice = noiseUniform; s.uniforms.uRelief = relief; s.uniforms.uRoom = roomLight; s.uniforms.uClock = clock;
  const leaf = `abs(color.a - ${(skinByte(SKIN.folha) / 255).toFixed(4)}) < .02`;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt, vFace; uniform float uClock;');
  if (objeto) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position; vFace = normal;');
  else s.vertexShader = s.vertexShader.replace('#include <color_vertex>', `#include <color_vertex>
      #if defined(USE_INSTANCING_COLOR) && defined(USE_COLOR_ALPHA)
        if (!(${leaf})) vColor.rgb = color.rgb; // a cor sorteada pinta só a copa
      #endif`)
    .replace('#include <project_vertex>', `
      vec4 wq = vec4(transformed, 1.); vec3 wf = normal;
      #ifdef USE_INSTANCING
        wq = instanceMatrix * wq; wf = mat3(instanceMatrix) * wf;
        #ifdef USE_COLOR_ALPHA
          if (${leaf}) transformed.xz += vec2(sin(uClock * 1.3 + wq.x * .3 + wq.z * .2 + position.y), cos(uClock * 1.1 + wq.z * .35)) * .007 * position.y; // arame e espuma: quase não balança
        #endif
      #endif
      vAt = (modelMatrix * wq).xyz; vFace = mat3(modelMatrix) * wf;
      #include <project_vertex>`);
  const dim = `(${ambient.toFixed(2)} * mix(1., .1, uShade))`;
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + COMMON)
    .replace('#include <color_fragment>', '#include <color_fragment>\n' + surface(objeto))
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rough;')
    .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metal;')
    .replace('#include <normal_fragment_maps>', `
      ${objeto ? '' : 'if (deep > 0.) normal = raise(normal, -vViewPosition, h * deep);'}
      if (px < .3) normal = tilt(normal, -vViewPosition, uv, (micro.xy * 2. - 1.) * power);`)
    .replace('#include <emissivemap_fragment>', objeto ? '' : `
      if (uNight > 0. && (code == 16 || code == 20 || code == 22)) {
        float on = uNight * (code == 16 ? smoothstep(0., .03, uHomes - vColor.b * .97) : 1.);
        totalEmissiveRadiance += mix(vec3(1., .4, .08), vec3(1., .56, .2), fract(vColor.b * 7.3)) * on * (code == 20 ? 2.6 : 1.15);
        diffuseColor.rgb *= 1. - .85 * on;
      }`)
    .replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\nif (uShade > 0.) { reflectedLight.directDiffuse *= 1. - uShade; reflectedLight.directSpecular *= 1. - uShade; }')
    // A luz difusa do ambiente já vem de daylight.js; do quarto interessam os reflexos. Folha e pedra quase não refletem.
    .replace('#include <lights_fragment_maps>', `
      #ifdef USE_ENVMAP
        if (material.roughness < .66) radiance += getIBLRadiance(geometryViewDir, geometryNormal, material.roughness) * uRoom * smoothstep(.66, .5, material.roughness);
      #endif`)
    .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nif (rough > .6 && metal < .1) material.specularColorBlended *= mix(1., .12, smoothstep(.6, .9, rough));')
    .replace('#include <aomap_fragment>', `${objeto ? `reflectedLight.indirectDiffuse *= ${dim}; reflectedLight.indirectSpecular *= ${dim}${mirror === 1 ? '' : ` * ${mirror.toFixed(2)}`};`
      : 'if (code == 14) reflectedLight.indirectDiffuse *= .55 + .7 * micro.w;'}`);
}

const shiny = []; // quem reflete o quarto. Só estes: em scene.environment, ele clarearia também os materiais originais.
export const reflect = texture => { for (const m of shiny) m.envMap = texture; };
const make = () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0 });
// Uma função por material: o Three.js diz que dois materiais são iguais comparando o texto dela.
/** Trens e tudo que se move com eles: a textura acompanha a peça. */
export const model = make();
model.onBeforeCompile = s => dress(s, true);
/** Construções, pessoas e terreno esculpido. */
export const scenic = make();
scenic.onBeforeCompile = s => dress(s, false);
/** O mesmo, só para árvores instanciadas. */
export const flock = make();
flock.onBeforeCompile = s => { dress(s, false); };
/** Trilhos: aço gasto em cima, ferrugem dos lados. */
export const rail = make();
rail.onBeforeCompile = s => {
  dress(s, false);
  s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', '')
    .replace('float roughnessFactor = rough;', `float shine = smoothstep(.8, .97, wn.y) * step(.12, vColor.g);
      diffuseColor.rgb = mix(vec3(.13, .062, .032) * (.7 + .6 * micro.w), vec3(.62, .62, .6), shine); metal = mix(.25, 1., shine);
      float roughnessFactor = mix(.8, .24, shine);`);
};

shiny.push(model, scenic, rail);

/** O material dos trens em lugar coberto: ambient é a parte da luz do ambiente que entra (interior da cabine); mirror, a parte dos reflexos. */
export function sheltered(material, ambient, mirror = 1) {
  const m = material.clone();
  m.onBeforeCompile = s => dress(s, true, ambient, mirror);
  m.customProgramCacheKey = () => `coberto miniatura${ambient} ${mirror}`;
  shiny.push(m);
  return m;
}
