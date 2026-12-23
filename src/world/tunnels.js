// O túnel por dentro: uma abóbada de tijolos em volta da via. De cima a montanha a esconde, então só existe na vista da cabine.
// Quem ilumina é o farol da locomotiva e, perto das bocas, a luz do dia.
import * as T from '../../vendor/three.min.js';
import { frameAt } from '../core/track.js';
import { lightUniforms } from '../engine/daylight.js';

const PROFILE = [[-1.95, 0.17], [-1.95, 2.9], ...Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (1 - (i + 1) / 14); return [Math.cos(a) * 1.95, 2.9 + Math.sin(a) * 1.95]; }), [1.95, 2.9], [1.95, 0.17], [-1.95, 0.17]];

export function createTunnels(sim) {
  const pos = [], at = [], idx = [], out = 1.4;
  for (const e of sim.edges) {
    const a = e.tunnel.indexOf(1), b = e.tunnel.lastIndexOf(1);
    if (a < 0) continue;
    const s0 = Math.max(0, a * e.len / e.count - out), s1 = Math.min(e.len, b * e.len / e.count + out), n = Math.ceil(s1 - s0);
    for (let i = 0; i <= n; i++) {
      const s = s0 + (s1 - s0) * i / n, f = frameAt(e, s), mouth = Math.min(a > 0 ? s - s0 : 99, b < e.count ? s1 - s : 99);
      let around = 0;
      PROFILE.forEach(([o, h], k) => {
        if (k) around += Math.hypot(o - PROFILE[k - 1][0], h - PROFILE[k - 1][1]);
        if (i && k) { const q = pos.length / 3, p = PROFILE.length; idx.push(q, q - 1, q - p, q - 1, q - p - 1, q - p); }
        pos.push(f.x + f.lx * o, f.y + h, f.z + f.lz * o);
        at.push(s, around, mouth, k === PROFILE.length - 1 || k === PROFILE.length - 2 ? 1 : 0);
      });
    }
  }
  if (!idx.length) return null;
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('at', new T.Float32BufferAttribute(at, 4));
  g.setIndex(idx);
  const object = new T.Mesh(g, new T.ShaderMaterial({
    side: T.DoubleSide, uniforms: { uHaze: lightUniforms.uHaze },
    vertexShader: 'attribute vec4 at; varying vec4 vAt; varying float vFar; void main() { vAt = at; vec4 p = viewMatrix * vec4(position, 1.); vFar = length(p.xyz); gl_Position = projectionMatrix * p; }',
    fragmentShader: `varying vec4 vAt; varying float vFar; uniform vec4 uHaze;
      void main() {
        vec2 p = vAt.xy * vec2(1.6, 3.6); p.x += .5 * mod(floor(p.y), 2.);
        vec2 q = abs(fract(p) - .5); float px = max(fwidth(vAt.x), fwidth(vAt.y)) * 4.;
        float joint = max(smoothstep(.44 - px, .47, q.x), smoothstep(.4 - px, .45, q.y)) * smoothstep(1.2, .2, px), shift = fract(sin(dot(floor(p), vec2(12.99, 78.23))) * 43758.5);
        vec3 brick = mix(vec3(.2, .1, .07), vec3(.3, .17, .11), shift) * (1. - .55 * joint);
        if (vAt.w > .5) brick = vec3(.13, .115, .1);
        float rib = smoothstep(.42, .46, abs(fract(vAt.x / 6.) - .5)); // arcos de reforço, de 6 em 6
        brick = mix(brick, vec3(.3, .27, .22), rib * .7);
        vec3 lamp = vec3(1., .72, .4) * (exp(-vFar / 9.) * 1.1 + .02), day = uHaze.rgb * 1.6 * exp(-vAt.z / 3.5);
        gl_FragColor = vec4(brick * (lamp + day), 1.);
        #include <tonemapping_fragment>
      }`,
  }));
  object.visible = false;
  return object;
}
