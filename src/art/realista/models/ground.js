// Terreno de maquete: base cor de terra, fibra eletrostática em tons de palha e oliva por cima, falhas onde a terra aparece.
import { createGround as base } from '../../../components/ground.js';
import { createGrass as grass, createFlowers as flowers, GRASS, FLOWERS } from '../../../components/grass.js';
import { RELIEF_GLSL, reliefUniform } from '../../miniature_realism/materials/surfaces.js';
import { LAYER } from '../../miniature_realism/textures/relief.js';

/** Troca o verde vivo do mapa por capim de campo. Só mexe onde o verde domina: areia, pedra e estrada passam direto. c em espaço linear. */
const FIELD = `
  float mottle(vec2 p) { return .5 + .25 * sin(p.x * .31 + 2.3 * sin(p.y * .17)) + .25 * sin(p.y * .37 + 1.9 * sin(p.x * .23 + 1.)); }
  vec3 field(vec3 c, vec2 p) {
    float green = smoothstep(.015, .09, c.g - c.r), lum = dot(c, vec3(.3, .59, .11)), z = mottle(p), z2 = mottle(p * 3.1 + 17.);
    vec3 turf = mix(vec3(.07, .09, .036), vec3(.158, .152, .07), z * .65 + z2 * .35) * (.55 + lum * 2.1);
    vec3 other = mix(vec3(dot(c, vec3(.35, .5, .15))), c, .72) * .74;
    return mix(other, turf, green);
  }`;
export const createGround = map => base(map, s => {
  s.uniforms.uRelief = reliefUniform;
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + RELIEF_GLSL + FIELD)
    .replace('diffuseColor.rgb = tint * tint;', 'diffuseColor.rgb = field(tint * tint, vField);')
    .replace('#include <normal_fragment_maps>', `
      float cliff = rock, close = smoothstep(.34, .05, px);
      vec2 wall = abs(sf.y) > abs(sf.z) ? vec2(vField.y, sf.x) : vec2(vField.x, sf.x);
      if (cliff > .5) {
        vec4 a = texture(uRelief, vec3(wall * vec2(.09, .22), ${LAYER.calcario}.)), b = texture(uRelief, vec3(wall * .47, ${LAYER.calcario}.));
        normal = tilt(normal, -vViewPosition, wall, (a.xy * 2. - 1.) * 1.7 + (b.xy * 2. - 1.) * .8 * close);
        diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.33))), diffuseColor.rgb, .5) * (.45 + .75 * a.w * (.6 + .7 * b.w));
      } else {
        float kind = sand > .5 ? ${LAYER.fundido}. : ${LAYER.espuma}.;
        vec4 a = texture(uRelief, vec3(vField * .43, kind)), b = texture(uRelief, vec3(mat2(.8, .6, -.6, .8) * vField * .097, ${LAYER.calcario}.)), c = texture(uRelief, vec3(mat2(.6, -.8, .8, .6) * vField * 1.7, ${LAYER.brita}.));
        normal = tilt(normal, -vViewPosition, vField, (a.xy * 2. - 1.) * (sand > .5 ? .5 : .9) * close + (b.xy * 2. - 1.) * .4);
        diffuseColor.rgb *= mix(1., .62 + .76 * a.w, close * (sand > .5 ? .5 : 1.)) * (.8 + .4 * b.w);
        if (sand < .5) { // terra aparecendo entre os tufos
          float bare = smoothstep(.6, .78, b.w * .7 + a.w * .3); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.115, .083, .052) * (.7 + .6 * c.w), bare * .75);
        }
      }`);
});

export const createGrass = (map, options = {}) => grass(map, { params: { ...GRASS, altura: 0.3, largura: 0.036, vento: 0.08, variacao: 0.85, manchas: 0.9, brilho: 0.4 }, ...options, body: `
        float zone = patches(at * 1.6), clumpy = patches(at * 4.3 + 9.), h = blade.z, spin = rnd.z * 6.283 + blade.x * 2.2, odd = fract(rnd.w * 7.31 + blade.x * .37);
        // Tufos altos no meio de relva baixa, e não um tapete por igual
        float tall = uA.x * (.4 + 1.25 * clumpy * clumpy) * (1. + (rnd.w - .5) * uA.w * 1.6) * (.55 + .45 * gr.w) * size * (.55 + zone * .8) * (1. - blade.x * .16);
        float wide = uA.y * (wideCell / .35 * .6 + .4) * size;
        vec2 dir = vec2(cos(spin), sin(spin)), root = dir * min(wideCell, .5) * .55;
        vec2 bend = dir * h * tall * (.08 + .42 * odd) + vec2(sin(uTime * 1.3 + at.x * .2)) * uA.z * .2 * tall * h * h;
        vec2 off = root + bend + vec2(-dir.y, dir.x) * blade.y * wide * .5;
        transformed = vec3(at.x + off.x, gr.x + h * tall - .02, at.y + off.y);
        float z1 = .5 + .25 * sin(at.x * .31 + 2.3 * sin(at.y * .17)) + .25 * sin(at.y * .37 + 1.9 * sin(at.x * .23 + 1.));
        vec3 turf = mix(vec3(.075, .098, .036), vec3(.172, .164, .074), z1) * (.55 + dot(base, vec3(.3, .59, .11)) * 2.1);
        vec3 tone = odd > .62 ? mix(turf, vec3(.36, .285, .14), .35 + .5 * zone) : odd < .22 ? turf * .62 : turf * vec3(1., 1.06, .95); // três misturas de fibra
        vPlant = tone * mix(.42, 1.08 + uB.y * (rnd.w - .1) * .6, h);` });
/** Flores do campo: miúdas e raras. */
export const createFlowers = (map, options = {}) => flowers(map, { ...options, params: { ...FLOWERS, quantidade: 0.3, tamanho: 0.046, altura: 0.3 } });
