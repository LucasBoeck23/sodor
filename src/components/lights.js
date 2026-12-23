// Brilho das luzes à noite: um halo macio em cada poste, todos num pedido só, e o facho giratório do farol da costa.
import * as T from '../../vendor/three.min.js';
import { lightUniforms, daylight } from '../engine/daylight.js';

const { uNight } = lightUniforms;
/** spots = [[x, y, z, tamanho], ...] */
export function createGlows(spots) {
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('spot', new T.InstancedBufferAttribute(new Float32Array(spots.flat()), 4));
  g.instanceCount = spots.length;
  const object = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { uNight }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `attribute vec4 spot; varying vec2 vAt;
      void main() { vAt = position.xy; vec4 at = viewMatrix * vec4(spot.xyz, 1.); at.xy += position.xy * spot.w; at.z += .2; gl_Position = projectionMatrix * at; }`,
    fragmentShader: `varying vec2 vAt; uniform float uNight;
      void main() { float d = max(0., 1. - length(vAt)); gl_FragColor = vec4(vec3(1., .7, .32) * (d * d * .5 + pow(d, 7.) * .6) * uNight, 1.); }`,
  }));
  object.frustumCulled = false;
  object.renderOrder = 6;
  return { object, update() { object.visible = daylight.night > 0 && spots.length > 0; } };
}

/** Facho do farol da costa: dois cones de luz opostos, que giram à noite. */
let cone = null, haze = null;
export function createBeacon() {
  const LEN = 46;
  cone ??= new T.CylinderGeometry(5.5, 0.55, LEN, 24, 1, true).translate(0, LEN / 2, 0).rotateX(Math.PI / 2);
  haze ??= new T.ShaderMaterial({
    uniforms: { uNight }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `varying float vFar, vEdge;
      void main() { vFar = position.z / ${LEN}.; vec3 n = normalize(normalMatrix * normal); vEdge = max(0., n.z); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying float vFar, vEdge; uniform float uNight;
      void main() { float k = 1. - vFar; gl_FragColor = vec4(vec3(1., .86, .56) * k * k * vEdge * vEdge * .55 * uNight, 1.); }`,
  });
  const object = new T.Group();
  for (const turn of [0, Math.PI]) { const m = new T.Mesh(cone, haze); m.rotation.y = turn; m.frustumCulled = false; m.renderOrder = 6; object.add(m); }
  return { object, update(dt) {
    object.visible = daylight.night > 0;
    if (!object.visible) return;
    object.rotation.y += dt * 0.55;
    object.updateMatrixWorld(true);
  } };
}
