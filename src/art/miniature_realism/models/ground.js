// O chão da maquete: gesso esculpido e pintado nas encostas, serragem tingida na grama, areia peneirada na praia.
// E a grama eletrostática: fibras finas, quase retas, com palha no meio.
import { createGround as base } from '../../../components/ground.js';
import { createGrass as grass, createFlowers as flowers, GRASS } from '../../../components/grass.js';
import { RELIEF_GLSL, reliefUniform } from '../materials/surfaces.js';
import { LAYER } from '../textures/relief.js';

export const createGround = field => base(field, s => {
  s.uniforms.uRelief = reliefUniform;
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + RELIEF_GLSL)
    .replace('#include <normal_fragment_maps>', `
      float cliff = rock, close = smoothstep(.34, .05, px);
      vec2 wall = abs(sf.y) > abs(sf.z) ? vec2(vField.y, sf.x) : vec2(vField.x, sf.x);
      if (cliff > .5) { // gesso talhado, com lavado escuro nas fendas
        vec4 a = texture(uRelief, vec3(wall * vec2(.11, .2), ${LAYER.calcario}.)), b = texture(uRelief, vec3(wall * .5, ${LAYER.calcario}.));
        normal = tilt(normal, -vViewPosition, wall, (a.xy * 2. - 1.) * 1.5 + (b.xy * 2. - 1.) * .6 * close);
        diffuseColor.rgb *= .62 + .62 * a.w * (.7 + .6 * b.w);
      } else { // duas escalas que não casam: a repetição não aparece
        float kind = sand > .5 ? ${LAYER.fundido}. : ${LAYER.espuma}.;
        vec4 a = texture(uRelief, vec3(vField * .37, kind)), b = texture(uRelief, vec3(mat2(.8, .6, -.6, .8) * vField * .113, ${LAYER.calcario}.));
        normal = tilt(normal, -vViewPosition, vField, (a.xy * 2. - 1.) * (sand > .5 ? .5 : .8) * close + (b.xy * 2. - 1.) * .35);
        diffuseColor.rgb *= mix(1., .7 + .6 * a.w, close * (sand > .5 ? .5 : 1.)) * (.86 + .28 * b.w);
        if (sand < .5) diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.35, .55, .1))), diffuseColor.rgb, .84) * .82;
        if (sand < .5) diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.35, 1.08, .62), smoothstep(.55, .75, b.w) * .5); // terra e palha
      }`);
});

export const createGrass = (field, options = {}) => grass(field, { params: { ...GRASS, altura: 0.36, largura: 0.05, vento: 0.12, variacao: 0.75, manchas: 0.8, brilho: 0.5 }, ...options, body: `
        float zone = patches(at), h = blade.z, spin = rnd.z * 6.283 + blade.x * 2.2, odd = fract(rnd.w * 7.31 + blade.x * .37);
        float tall = uA.x * (1. + (rnd.w - .5) * uA.w * 2.) * (.55 + .45 * gr.w) * size * mix(1., .4 + zone * 1.15, uB.x) * (1. - blade.x * .16);
        float wide = uA.y * (wideCell / .35 * .55 + .45) * size;
        vec2 dir = vec2(cos(spin), sin(spin)), root = dir * min(wideCell, .5) * .55;
        vec2 bend = dir * h * tall * (.1 + .3 * odd) + vec2(sin(uTime * 1.3 + at.x * .2)) * uA.z * .2 * tall * h * h;
        vec2 off = root + bend + vec2(-dir.y, dir.x) * blade.y * wide * .5;
        transformed = vec3(at.x + off.x, gr.x + h * tall - .02, at.y + off.y);
        // Três misturas de fibra: verde, verde escuro e palha
        vec3 tone = mix(base * vec3(.6, .68, .52), base * vec3(1.04, .9, .62), zone);
        if (odd > .78) tone = mix(tone, vec3(.38, .29, .11), .62 * uB.x); else if (odd < .25) tone *= .74;
        vPlant = tone * mix(.5, 1.05 + uB.y * (.2 + rnd.w * .7), h);` });
export const createFlowers = (field, options) => flowers(field, options);
