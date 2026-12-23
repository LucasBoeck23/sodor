// Céu da vista de dentro da cabine. De cima ninguém vê o céu, então fora da cabine ele nem é desenhado.
// A cor do horizonte é a mesma da névoa (uHaze): o mar e as ilhas se desfazem nele sem linha de corte.
import * as T from '../../vendor/three.min.js';
import { lightUniforms, daylight } from './daylight.js';
import { noiseUniform, noiseGLSL } from './noise.js';

// hora, horizonte, alto do céu
const KEYS = [
  [0, [0.018, 0.028, 0.065], [0.004, 0.008, 0.026]], [4.7, [0.02, 0.03, 0.07], [0.005, 0.009, 0.03]], [6, [0.42, 0.24, 0.22], [0.06, 0.09, 0.2]], [7, [0.66, 0.46, 0.34], [0.13, 0.25, 0.46]],
  [9, [0.5, 0.62, 0.7], [0.09, 0.25, 0.52]], [15, [0.5, 0.62, 0.7], [0.09, 0.25, 0.52]], [17, [0.72, 0.44, 0.25], [0.13, 0.22, 0.42]], [18, [0.44, 0.2, 0.18], [0.05, 0.06, 0.17]],
  [19.4, [0.02, 0.03, 0.07], [0.005, 0.009, 0.03]], [24, [0.018, 0.028, 0.065], [0.004, 0.008, 0.026]],
];
const low = new T.Color(), high = new T.Color();
function colorsAt(hour) {
  let i = 1;
  while (i < KEYS.length - 1 && KEYS[i][0] < hour) i++;
  const [h0, a0, b0] = KEYS[i - 1], [h1, a1, b1] = KEYS[i], k = Math.min(1, Math.max(0, (hour - h0) / (h1 - h0)));
  low.setRGB(...a0.map((v, c) => v + (a1[c] - v) * k)); high.setRGB(...b0.map((v, c) => v + (b1[c] - v) * k));
}

export function createSky(scene) {
  const u = { uLow: { value: low }, uHigh: { value: high }, uSunDir: lightUniforms.uSunDir, uNight: lightUniforms.uNight, uLattice: noiseUniform, uTime: { value: 0 }, uDay: { value: 1 } };
  const object = new T.Mesh(new T.SphereGeometry(1, 32, 20), new T.ShaderMaterial({
    uniforms: u, side: T.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vDir; void main() { vDir = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 100., 1.); gl_Position = vec4(p.xy, p.w * .999999, p.w); }',
    fragmentShader: `varying vec3 vDir; uniform vec3 uLow, uHigh, uSunDir; uniform float uNight, uTime, uDay;
      ${noiseGLSL('sn')}
      float grain(vec3 p) { p = fract(p * .1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
      void main() {
        vec3 d = normalize(vDir);
        float up = max(d.y, 0.), near = max(dot(d, uSunDir), 0.);
        vec3 c = mix(uLow, uHigh, pow(up, .5));
        float disc = smoothstep(.9993, .9996, near), halo = pow(near, 60.) * .35 + pow(near, 6.) * .18;
        c += uDay > .5 ? vec3(1.2, .8, .45) * (halo * (1. - uNight) + disc * 2.) : vec3(.5, .6, .8) * (pow(near, 220.) * .12 + disc * 1.5);
        if (uNight > 0. && up > .02) { // estrelas
          vec3 q = d * 150., cell = floor(q);
          float pick = grain(cell);
          c += vec3(.9, .95, 1.) * step(.988, pick) * smoothstep(.45, .1, length(fract(q) - .5)) * uNight * smoothstep(.02, .25, up) * fract(pick * 917.);
        }
        if (up > .015) { // nuvens num teto distante
          vec2 p = d.xz / (up + .12) * 1.5 + uTime * vec2(.006, .003);
          float n = sn(p) * .55 + sn(p * 2.3 + 7.) * .28 + sn(p * 5.1 + 3.) * .17, cover = smoothstep(.52, .78, n) * smoothstep(.015, .2, up);
          c = mix(c, uLow * 1.25 + vec3(.3, .27, .23) * (1. - uNight) * uDay * (1.25 - n), cover * .8);
        }
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
      }`,
  }));
  object.frustumCulled = false;
  object.renderOrder = 4; // depois do que é sólido: só pinta onde sobrou céu
  object.visible = false;
  scene.add(object);
  return { object, update(on, time) {
    object.visible = on;
    const haze = lightUniforms.uHaze.value;
    if (!on) { haze.w = 0; return; }
    colorsAt(daylight.hour);
    u.uTime.value = time;
    u.uDay.value = daylight.hour > 6 && daylight.hour < 18 ? 1 : 0;
    haze.set(low.r, low.g, low.b, 1);
  } };
}
