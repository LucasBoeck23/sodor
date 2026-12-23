// Superfícies: textura desenhada por conta na placa de vídeo, sem imagem para baixar.
// Cada peça diz qual superfície usa (bag.skin(SKIN.telha)); o número viaja no canal alfa da cor.
// O desenho segue a direção da parede e some aos poucos de longe, para não cintilar.
import { noiseUniform, noiseGLSL } from './noise.js';
import { receiveLight } from './daylight.js';

export const SKIN = { liso: 0, telha: 1, tijolo: 2, pedra: 3, reboco: 4, tabua: 5, torre: 6, folha: 7, vidro: 8, rocha: 9, lampada: 10, vitrine: 11 };
// À noite acendem: vidro (janela de casa, cada uma na sua hora), vitrine (janela que fica sempre acesa) e lampada.
// Na peça de vidro, o azul da cor vira o sorteio que diz a que horas ela acende (ver expand em geo.js).
export const skinByte = id => 255 - id * 20;
/** Relógio do vento, um só para todas as folhas. */
export const clock = { value: 0 };

const COMMON = `
  float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  ${noiseGLSL('vnoise')}
  float vnoise3(vec3 p) { float l = floor(p.y), f = p.y - l; f *= f * (3. - 2. * f); return mix(vnoise(p.xz + l * 17.3), vnoise(p.xz + (l + 1.) * 17.3), f); }
  // Alvenaria: x = distância à junta, y = sorteio do bloco
  vec2 blocks(vec2 p, vec2 size, float shift) {
    p /= size; float row = floor(p.y); p.x += fract(row * .5) * 2. * shift + h21(vec2(row, 7.)) * .2;
    vec2 c = floor(p), f = p - c, e = min(f, 1. - f) * size; return vec2(min(e.x, e.y), h21(c)); }`;

export function skinned(material) {
  material.onBeforeCompile = s => {
    receiveLight(s);
    s.uniforms.uClock = clock; s.uniforms.uLattice = noiseUniform;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform float uClock;')
      .replace('#include <color_vertex>', `#include <color_vertex>
        #if defined(USE_INSTANCING_COLOR) && defined(USE_COLOR_ALPHA)
          if (abs(color.a - ${(skinByte(7) / 255).toFixed(4)}) > .02) vColor.rgb = color.rgb; // a cor sorteada pinta só a copa
        #endif`)
      .replace('#include <project_vertex>', `
        vec4 wq = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          wq = instanceMatrix * wq;
          #ifdef USE_COLOR_ALPHA
            // Só a folhagem balança: mais no alto, nada na raiz.
            if (abs(color.a - ${(skinByte(7) / 255).toFixed(4)}) < .02) transformed.xz += vec2(sin(uClock * 1.5 + wq.x * .3 + wq.z * .2 + position.y), cos(uClock * 1.2 + wq.z * .35)) * .022 * position.y;
          #endif
        #endif
        vWp = (modelMatrix * wq).xyz;
        #include <project_vertex>`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;' + COMMON)
      .replace('#include <color_fragment>', `#include <color_fragment>
        #ifdef USE_COLOR_ALPHA
        int skin = int((1. - vColor.a) * 12.75 + .5);
        if (skin == 8) diffuseColor.b = diffuseColor.g * 1.4;
        if (skin > 0 && length(fwidth(vWp)) < .33) { // mais longe que isso, a textura não se vê
          vec3 wn = normalize((vec4(vNormal, 0.) * viewMatrix).xyz);
          vec2 side = normalize(vec2(-wn.z, wn.x) + 1e-4);
          vec2 p = abs(wn.y) > .95 ? vWp.xz : vec2(dot(vWp.xz, side), vWp.y);
          float px = max(length(fwidth(vWp)), 1e-4), k = 1.; // px = tamanho do pixel no mundo
          if (skin == 1) {
            vec2 q = vec2(p.x / .34, p.y / .23); float row = floor(q.y); q.x += mod(row, 2.) * .5; vec2 c = floor(q), f = q - c;
            float lip = smoothstep(.0, .3, f.y + abs(f.x - .5) * .5), n = h21(c), fade = smoothstep(.2, .05, px);
            k = mix(.9, (.62 + .38 * lip) * (.84 + .3 * n) * (.9 + .14 * sin(f.x * 3.14)), fade) * (.92 + .16 * vnoise(p * .9));
          } else if (skin == 2) {
            vec2 b = blocks(p, vec2(.46, .2), .5); float fade = smoothstep(.14, .035, px), m = smoothstep(.012, .03, b.x);
            diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.62, .55, .45), diffuseColor.rgb * (.78 + .44 * b.y), m), fade);
            k = .9 + .2 * vnoise(p * 1.3);
          } else if (skin == 3 || skin == 6) {
            if (skin == 6) p.x = atan(wn.z, wn.x) * 2.2;
            vec2 b = blocks(p, vec2(.95, .46), .37); float fade = smoothstep(.25, .06, px);
            k = mix(.95, mix(.6, .82 + .32 * b.y, smoothstep(.015, .06, b.x)), fade) * (.86 + .28 * vnoise(p * 1.7));
          } else if (skin == 4) k = .9 + .14 * vnoise(p * vec2(1.4, .7)) + .05 * vnoise(p * 7.);
          else if (skin == 5) {
            float q = p.x / .3, c = floor(q), f = q - c, fade = smoothstep(.14, .035, px);
            k = mix(.95, mix(.55, .84 + .3 * h21(vec2(c, 3.)), smoothstep(.02, .1, min(f, 1. - f))) * (.88 + .2 * vnoise(vec2(p.x * 14., p.y * 1.6))), fade);
          } else if (skin == 7) {
            float fade = smoothstep(.22, .05, px); if (fade > 0.) k = mix(1., .8 + .4 * vnoise3(vWp * 5.), fade);
          } else if (skin == 8 || skin == 11) { float g = fract((p.x + p.y) * .45); k = 1.; diffuseColor.rgb += vec3(.16, .22, .25) * (smoothstep(.3, .36, g) - smoothstep(.55, .6, g)); }
          else if (skin == 9) { k = .72 + .4 * vnoise(vWp.xz * 1.5 + vWp.y * 2.1) + .16 * vnoise(vec2(vWp.y * 7., vWp.x + vWp.z)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.13, .2, .055), smoothstep(.55, .9, wn.y) * smoothstep(.45, .7, vnoise(vWp.xz * 1.1)) * .8); }
          diffuseColor.rgb *= k;
        }
        if (uNight > 0. && (skin == 8 || skin == 10 || skin == 11)) {
          float on = uNight * (skin == 8 ? smoothstep(0., .03, uHomes - vColor.b * .97) : 1.);
          totalEmissiveRadiance += mix(vec3(1., .4, .08), vec3(1., .56, .2), fract(vColor.b * 7.3)) * on * (skin == 10 ? 2.6 : 1.15);
          diffuseColor.rgb *= 1. - .85 * on;
        }
        #endif`);
  };
  return material;
}
