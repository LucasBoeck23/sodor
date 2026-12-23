// Água de maquete: resina escura e lisa, ondulação miúda, espuma só um fio na beira. Usa a malha e a correnteza do original.
import { createWater as original } from '../../components/water.js';

const CALM = { ondas: 0.12, ritmo: 0.55, espuma: 0.42, correnteza: 0.9, brilho: 1.15 };
export function createWater(field, width, depth, more = {}) {
  const water = original(field, width, depth, { ...more, params: more.params ?? CALM }), mat = water.object.children[0].material, dress = mat.onBeforeCompile;
  mat.onBeforeCompile = s => {
    dress(s);
    s.fragmentShader = s.fragmentShader.replaceAll('vW * .031', 'vW * .074').replaceAll('vW * .083', 'vW * .21')
      .replace('foam = clamp(foam * uP.y, 0., 1.);', `foam = clamp(foam * uP.y, 0., 1.);
        slope *= smoothstep(.5, .06, length(fwidth(vW)));                                      // de longe a ondulação some, não cintila
        float lum = dot(c, vec3(.3, .59, .11));
        c = mix(vec3(lum), c, .5) * vec3(.6, .68, .62) * mix(1., .8, vFlow.x);                 // verde-acinzentado, como verniz sobre tinta`);
  };
  mat.customProgramCacheKey = () => 'agua-realista'; mat.specular.setHex(0xb4bcbc); mat.shininess = 160;
  return water;
}
