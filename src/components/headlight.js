// Farol: a lente acesa e um halo macio, que aparece quando a frente está virada para a câmera.
import * as T from '../../vendor/three.min.js';
import { lightUniforms } from '../engine/daylight.js';

const lit = new T.MeshBasicMaterial({ color: new T.Color(0xffe9a8).multiplyScalar(1.7) });
const glow = new T.ShaderMaterial({
  uniforms: { uNight: lightUniforms.uNight },
  transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: `uniform float uNight; varying vec2 vAt; varying float vFacing;
    void main() {
      mat4 place = modelMatrix;
      #ifdef USE_INSTANCING
        place = modelMatrix * instanceMatrix;
      #endif
      vec4 at = viewMatrix * place * vec4(0., 0., 0., 1.);
      vFacing = smoothstep(-.05, .6, normalize((viewMatrix * place * vec4(0., 0., 1., 0.)).xyz).z);
      vAt = position.xy; at.xy += position.xy * (.75 + uNight * .75); at.z += .5;
      gl_Position = projectionMatrix * at;
    }`,
  fragmentShader: `varying vec2 vAt; varying float vFacing;
    void main() { float d = max(0., 1. - length(vAt)); gl_FragColor = vec4(vec3(1., .8, .42) * (d * d * .55 + pow(d, 8.) * .5) * vFacing, 1.); }`,
});
let lens, halo;
/** Lentes acesas em spots = [[x, y, z, raio], ...]; o halo fica na primeira. add: ver part() em train-parts.js. */
export function addLights(group, spots, add) {
  lens ??= new T.CircleGeometry(1, 16); halo ??= new T.PlaneGeometry(2, 2);
  const off = { cast: false, receive: false };
  spots.forEach(([x, y, z, r], i) => {
    const m = add(lens, group, lit, off);
    m.position.set(x, y, z); m.scale.setScalar(r);
    if (!i) add(halo, group, glow, off).position.set(x, y, z);
  });
}
