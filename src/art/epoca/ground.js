// Terreno: gesso pigmentado e rachado sobre tela, com serragem tingida polvilhada em manchas (mostarda, oliva, verde-cinza).
// Nada de gramado: só tufos de estopa aqui e ali. Estrada e praia são areia peneirada sobre cola.
import { createGround as base } from '../../components/ground.js';
import { createGrass as grass, createFlowers as flowers, GRASS, FLOWERS } from '../../components/grass.js';
import { RELIEF_GLSL, reliefUniform } from '../miniature_realism/materials/surfaces.js';
import { GESSO, SERRAGEM } from './layers.js';

export const createGround = map => base(map, s => {
  s.uniforms.uRelief = reliefUniform;
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + RELIEF_GLSL)
    .replace('#include <normal_fragment_maps>', `
      vec3 made = tint * tint; float green = smoothstep(.015, .09, made.g - made.r) * (1. - rock), lum = dot(made, vec3(.3, .59, .11)), close = smoothstep(.3, .04, px);
      vec2 q = rock > .4 ? (abs(sf.y) > abs(sf.z) ? vec2(vField.y, sf.x) : vec2(vField.x, sf.x)) : vField;
      vec4 g1 = texture(uRelief, vec3(q * .115, ${GESSO}.)), g2 = texture(uRelief, vec3(mat2(.8, .6, -.6, .8) * q * .31, ${GESSO}.)), saw = texture(uRelief, vec3(vField * .5, ${SERRAGEM}.)), saw2 = texture(uRelief, vec3(mat2(.6, -.8, .8, .6) * vField * .19, ${SERRAGEM}.));
      float A = gn(vField * .085 + 3.), B = gn(vField * .21 + 40.), C = gn(vField * .62 + 9.), dust = (saw.w - .5) * .34 * close + (saw2.w - .5) * .2;
      // Gesso tingido: ocre, com rosado nas encostas
      vec3 plaster = mix(vec3(.27, .2, .105), vec3(.3, .2, .135), rock) * (.72 + .5 * g1.z) * (.8 + .4 * g2.z);
      float steep = smoothstep(.02, .3, 1. - flat1);
      vec3 lawn = mix(vec3(.175, .145, .055), vec3(.092, .1, .038), smoothstep(.36, .6, A + dust * .6));      // mostarda para oliva
      lawn = mix(lawn, vec3(.065, .082, .05), smoothstep(.56, .74, B + dust * .7) * .85);                      // verde-cinza
      lawn = mix(lawn, vec3(.11, .128, .04), smoothstep(.6, .78, C * .6 + A * .4 + dust * .5) * .6);           // verde vivo desbotado
      float cover = smoothstep(.3, .44, A * .3 + B * .4 + C * .3 + dust * .8 - steep * .16);                    // onde a serragem pegou na cola
      lawn = mix(plaster, lawn * mix(1., .4 + 1.2 * saw.w, close) * (.6 + .8 * saw2.w), cover) * (.72 + lum * 1.5);
      vec3 grit = mix(vec3(lum), made, .55) * vec3(.82, .76, .66) * (.68 + .5 * saw.w) * (.82 + .36 * g1.z);     // areia, estrada, terra
      vec3 cliff = plaster * mix(vec3(1.), vec3(.62, .6, .5), smoothstep(.5, .7, B)) * (.75 + .4 * lum);
      diffuseColor.rgb = mix(mix(grit, lawn, green), cliff, rock);
      float seam = mix(1., g1.w, .75 * smoothstep(.6, .15, px) * (1. - green * cover * .8)) * mix(1., g2.w, .35 * close * (1. - green * cover));
      diffuseColor.rgb *= .5 + .5 * seam;
      normal = tilt(normal, -vViewPosition, q, (g1.xy * 2. - 1.) * .55 + (g2.xy * 2. - 1.) * .3 * close + (saw.xy * 2. - 1.) * (.3 + .55 * green * cover) * close * (1. - rock));`);
});
const TURF = `
        float clumpy = patches(at * 5.1 + 9.), zone = patches(at * 1.3 + 30.), h = blade.z, spin = rnd.z * 6.283 + blade.x * 2.2, odd = fract(rnd.w * 7.31 + blade.x * .37);
        float tuft = smoothstep(.68, .84, clumpy * .65 + rnd.w * .15 + zone * .25), tall = uA.x * tuft * (.5 + rnd.x) * size * (1. - blade.x * .16), wide = uA.y * (wideCell / .35 * .5 + .5) * size * step(.02, tuft);
        vec2 dir = vec2(cos(spin), sin(spin)), off = dir * (min(wideCell, .4) * .3 + h * tall * (.2 + .7 * odd)) + vec2(-dir.y, dir.x) * blade.y * wide * .5;
        transformed = vec3(at.x + off.x, gr.x + h * tall - .03, at.y + off.y);
        vPlant = (odd > .6 ? vec3(.33, .25, .12) : odd < .3 ? vec3(.13, .125, .055) : vec3(.2, .185, .075)) * mix(.7, 1.1, h);`;
/** Tufos de estopa: poucos, duros, sem vento. */
export const createGrass = (map, options = {}) => grass(map, { params: { ...GRASS, altura: 0.26, largura: 0.032, vento: 0 }, ...options, body: TURF });
export const createFlowers = (map, options = {}) => flowers(map, { ...options, params: { ...FLOWERS, quantidade: 0.06, tamanho: 0.04, altura: 0.2 } });
