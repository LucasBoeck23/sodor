// Céu inglês, pálido e enevoado, com camadas de nuvem que têm base cinza e topo claro. As cores combinam com o fundo pintado.
import { createSky as original } from '../../engine/sky.js';
import { lightUniforms } from '../../engine/daylight.js';
export function createSky(scene) {
  const sky = original(scene), m = sky.object.material, s = m.fragmentShader, from = s.indexOf('if (up > .015)'), to = s.indexOf('gl_FragColor');
  if (from < 0 || to < 0) throw new Error('céu: trecho das nuvens não encontrado');
  m.fragmentShader = s.slice(0, from) + `{
    float gray = dot(c, vec3(.3, .59, .11)); c = mix(vec3(gray), c, mix(.52, .7, uNight));
    float day = (1. - uNight) * uDay;
    if (up > .012) {
      vec2 p = d.xz / (up + .16) * 1.15 + uTime * vec2(.0035, .0018), w = vec2(sn(p * .9 + 3.), sn(p * .9 + 11.)) * .7;
      float broad = sn(p * .75 + w), n = broad * .5 + sn(p * 1.9 + w * 1.4) * .27 + sn(p * 4.3 + 5.) * .14 + sn(p * 9.7) * .09;
      vec2 toSun = uSunDir.xz / (length(uSunDir.xz) + .01) * .16;
      float lit = clamp((n - (sn((p + toSun) * .75 + w) * .5 + sn((p + toSun) * 1.9 + w * 1.4) * .27 + .115)) * 3.2 + .5, 0., 1.), cover = smoothstep(.4, .64, n) * smoothstep(.012, .16, up);
      vec3 base = uLow * .8 + vec3(.03, .035, .045) * day, top = uLow * 1.12 + vec3(.26, .245, .22) * day;
      c = mix(c, mix(base, top, lit * (1. - smoothstep(.6, .85, n) * .45)), cover * .86);
      c = mix(c, uLow * 1.08 + .06 * day, smoothstep(.5, .72, sn(vec2(p.x * .5 + p.y * .2, p.y * 2.6) + 20.)) * .22 * smoothstep(.1, .4, up)); // cirros
    }
    c = mix(c, uLow, exp(-up * 14.) * .8);
  }
  ` + s.slice(to);
  const haze = lightUniforms.uHaze.value, low = m.uniforms.uLow.value;
  return { object: sky.object, update(on, time) {
    sky.update(on, time); if (!on) return;
    const g = low.r * 0.3 + low.g * 0.59 + low.b * 0.11; low.r += (g - low.r) * 0.45; low.g += (g - low.g) * 0.45; low.b += (g - low.b) * 0.45; haze.set(low.r, low.g, low.b, 1); // a névoa acompanha
  } };
}
