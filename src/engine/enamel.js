// Pintura dos trens: esmalte que reflete o céu, metal polido e partes foscas.
// O reflexo é calculado: céu claro em cima, horizonte quente, chão escuro embaixo. Não usa imagem nem cena extra.
// Cada peça diz o acabamento com bag.skin(FINISH.metal); o número viaja no canal alfa da cor, como em skins.js.
import { noiseUniform, noiseGLSL } from './noise.js';
import { receiveLight } from './daylight.js';

export const FINISH = { tinta: 0, metal: 1, fosco: 2, madeira: 3 };

export function enameled(material) {
  material.onBeforeCompile = s => {
    receiveLight(s);
    s.uniforms.uLattice = noiseUniform;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPart;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPart = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vPart; uniform vec3 uAir;
      ${noiseGLSL('pnoise')}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        int finish = 0;
        #ifdef USE_COLOR_ALPHA
          finish = int((1. - vColor.a) * 12.75 + .5);
        #endif
        float close = smoothstep(.09, .02, length(fwidth(vPart))); // de longe o grão não se vê
        if (finish == 3) { // veio da madeira ao longo da tábua
          float vein = pnoise(vec2(vPart.z * 1.3 + vPart.x * 1.1, vPart.y * 26. + vPart.x * 9.)) * .6 + pnoise(vec2(vPart.z * 5. + vPart.x * 4., vPart.y * 60.)) * .4;
          diffuseColor.rgb *= mix(.95, .68 + .56 * vein, close);
        } else if (finish == 2) diffuseColor.rgb *= mix(1., .75 + .5 * pnoise(vPart.zy * 9. + vPart.x * 5.), close);
        else if (finish == 0) diffuseColor.rgb *= .95 + .1 * pnoise(vPart.zy * 1.7 + vPart.x * 2.3); // demão de pincel`)
      .replace('#include <specularmap_fragment>', '#include <specularmap_fragment>\nspecularStrength = finish == 1 ? 2.2 : finish == 0 ? 1. : .06;')
      .replace('#include <opaque_fragment>', `
        if (finish < 2) {
          vec3 eye = isOrthographic ? vec3(0., 0., 1.) : normalize(vViewPosition), bounce = reflect(-eye, normal);
          float up = (vec4(bounce, 0.) * viewMatrix).y, edge = pow(1. - clamp(dot(normal, eye), 0., 1.), 4.);
          vec3 sky = mix(vec3(1., .86, .66), vec3(.5, .68, .86), smoothstep(0., .75, up)), soil = mix(vec3(.34, .27, .18), vec3(.1, .09, .07), smoothstep(0., -.6, up));
          vec3 around = up > 0. ? sky : soil;
          around = mix(around, vec3(.62, .54, .4), smoothstep(.1, 0., abs(up)) * .5) * uAir;
          if (finish == 1) outgoingLight = outgoingLight * .55 + diffuseColor.rgb * around * 1.05 + around * edge * .25;
          else outgoingLight += around * (.035 + .42 * edge);
        }
        #include <opaque_fragment>`);
  };
  return material;
}

/** O mesmo acabamento, em lugar coberto: ambient é a parte da luz do céu que entra. No túnel, quase nada. */
export function sheltered(material, ambient) {
  const m = material.clone();
  m.onBeforeCompile = s => {
    material.onBeforeCompile(s);
    const dim = `(${ambient.toFixed(2)} * mix(1., .1, uShade))`;
    s.fragmentShader = s.fragmentShader.replace('up > 0. ? sky : soil', 'mix(soil, sky, smoothstep(-.35, .35, up))') // numa parede grande, o horizonte refletido seria um risco
      .replace('* uAir;', `* uAir * ${dim};`)
      .replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\nreflectedLight.directDiffuse *= 1. - uShade; reflectedLight.directSpecular *= 1. - uShade;')
      .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse *= ${dim};`);
  };
  m.customProgramCacheKey = () => 'coberto' + ambient;
  return m;
}
