// Água pintada que ganhou vida: as pinceladas correm, as ondas quebram na praia e o rio desce, com a mesma tinta e o mesmo verniz.
import { createWater as original } from '../../components/water.js';

const ALIVE = { ondas: 0.32, ritmo: 0.8, espuma: 0.75, correnteza: 1.5, brilho: 1.4 };
export function createWater(field, width, depth, more = {}) {
  const water = original(field, width, depth, { ...more, params: more.params ?? ALIVE }), mat = water.object.children[0].material, dress = mat.onBeforeCompile;
  mat.onBeforeCompile = s => {
    dress(s);
    s.fragmentShader = s.fragmentShader.replace('foam = clamp(foam * uP.y, 0., 1.);', `
        vec2 drift = uT * uSpeed * vec2(.006, .011) * (1. - vFlow.x);
        vec4 daub = texture2D(uN, vec2(vW.x * .043 + vW.y * .02, vW.y * .085 - vW.x * .012) + big.rg * .34 + drift), skin = texture2D(uN, vW * .37 + drift * 4.);
        // Vaga larga ao largo: faixas de luz que andam, tortas como pincelada.
        float gust = smoothstep(.42, .66, texture2D(uN, vW * .0091 + uT * uSpeed * vec2(.0016, .0024)).b);  // o vento bate em manchas
        float roll = (sin(dot(vW, vec2(.21, .34)) + (big.b - .5) * 22. - uT * uSpeed * .7) * .65 + sin(dot(vW, vec2(-.13, .47)) + (a.b - .5) * 9. - uT * uSpeed * .95) * .35) * gust, crest = smoothstep(.35, .9, roll) * vSea.y * (1. - vFlow.x) * smoothstep(5., 14., s) * uP.x * 3.;
        foam = smoothstep(.28, .62, foam) * uP.y * (.55 + .6 * daub.b) + crest * smoothstep(.62, .9, daub.a + skin.b * .3) * .3;
        float lum = dot(c, vec3(.3, .59, .11));
        c = mix(vec3(.026, .054, .056), vec3(.092, .125, .105), clamp(lum * 2.6, 0., 1.)) * (.8 + .4 * daub.b) * mix(vec3(1.), vec3(1.25, 1.1, .75), smoothstep(-.9, .1, d) * .6) * (1. + crest * .3);
        slope = ((daub.rg - .5) * .42 + (skin.rg - .5) * .16 + (big.rg - .5) * .5 + vec2(.21, .34) * roll * uP.x * .5 * vSea.y * (1. - vFlow.x)) * smoothstep(.7, .08, length(fwidth(vW)));  // verniz escorrido`)
      .replace('vec3(.42, .62, .7)', 'vec3(.4, .42, .36)').replace('vec3(.86, .93, .92)', 'vec3(.52, .52, .43)');
  };
  mat.customProgramCacheKey = () => 'agua-epoca'; mat.specular.setHex(0xe0cfa8); mat.shininess = 260;
  return water;
}
