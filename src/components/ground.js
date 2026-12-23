// Chão: uma grade plana pequena, reaproveitada em todos os blocos. A placa de vídeo levanta cada ponto
// lendo a textura do campo, então um bloco novo de terreno custa zero de memória.
import * as T from '../../vendor/three.min.js';
import { noiseUniform, noiseGLSL } from '../engine/noise.js';
import { receiveLight } from '../engine/daylight.js';

/** finish(shader) = acabamento extra de uma direção artística. */
export function createGround(field, finish) {
  const W = field.nx - 1, H = field.nz - 1, uniforms = { uSurf: { value: field.surface }, uTint: { value: field.tint }, uLattice: noiseUniform };
  const lift = height => s => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      uniform highp sampler2D uSurf; varying vec2 vField;
      vec4 surf() { vec2 p = mod((modelMatrix * vec4(position, 1.)).xz + vec2(${W / 2}., ${H / 2}.) + .5, vec2(${W}., ${H}.)); vField = p; return texelFetch(uSurf, ivec2(p), 0); }`)
      .replace('#include <beginnormal_vertex>', 'vec4 sf = surf(); vec3 objectNormal = vec3(sf.y, sqrt(max(.01, 1. - sf.y * sf.y - sf.z * sf.z)), sf.z);')
      .replace('#include <begin_vertex>', `vec3 transformed = vec3(position.x, ${height}, position.z);`);
  };
  const material = new T.MeshLambertMaterial();
  material.onBeforeCompile = s => {
    receiveLight(s);
    lift('sf.x')(s); // a luz já leu o campo
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uTint; uniform highp sampler2D uSurf; varying vec2 vField;' + `
      float gh(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      ${noiseGLSL('gn')}`)
      // Luz por pixel: suaviza as encostas sem precisar de mais triângulos.
      .replace('#include <normal_fragment_begin>', `vec2 sn = sf.yz; float faceDirection = 1.;
        vec3 normal = normalize((viewMatrix * vec4(sn.x, sqrt(max(.01, 1. - dot(sn, sn))), sn.y, 0.)).xyz); vec3 nonPerturbedNormal = normal;`)
      .replace('#include <color_fragment>', `vec3 tint = texture2D(uTint, vField / vec2(${field.nx}., ${field.nz}.)).rgb; diffuseColor.rgb = tint * tint;
        // Grão de cada solo: capim manchado, areia ondulada e molhada na beira, estratos na pedra.
        vec4 sf = texture2D(uSurf, vField / vec2(${field.nx}., ${field.nz}.));
        float px = length(fwidth(vField)), fine = smoothstep(.3, .06, px), flat1 = 1. - dot(sf.yz, sf.yz), rock = smoothstep(.72, .5, flat1) * smoothstep(23., 19., sf.x);
        float n = gn(vField * 1.3), sand = smoothstep(1.5, .9, sf.x) * (1. - rock), k = .9 + .2 * n;
        if (fine > 0. && rock < 1.) k += (gn(vField * 6.) - .5) * .22 * fine;
        if (sand > 0.) k = mix(k, 1. + sin(sf.x * 26. + n * 5.) * .045 * fine + (gh(floor(vField * 14.)) - .5) * .13 * fine, sand);
        if (rock > 0.) k = mix(k, .74 + .34 * gn(vec2(sf.x * 2.3 + n * .8, 3.)) + .26 * (gn(vec2(sf.x * 7., n * 3.)) - .5), rock);
        diffuseColor.rgb *= k;
        diffuseColor.rgb *= mix(vec3(1.), vec3(.6, .57, .52), sand * smoothstep(.5, .16, sf.x + (n - .5) * .16));`);
    finish?.(s);
  };
  const depth = new T.MeshDepthMaterial();
  depth.onBeforeCompile = lift('surf().x');

  const patches = new Map(), grids = new Map();
  /** Os pontos são os mesmos em todo bloco de igual tamanho: uma cópia só. */
  function grid(w, d, step, nx, nz) {
    const key = `${w},${d},${step}`;
    if (!grids.has(key)) {
      const pos = new Float32Array(nx * nz * 3);
      for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k += 3) { pos[k] = Math.min(w, i * step); pos[k + 2] = Math.min(d, j * step); }
      grids.set(key, new T.BufferAttribute(pos, 3));
    }
    return grids.get(key);
  }
  /** Quadrados inteiros debaixo da água nunca aparecem, então ficam de fora do bloco. */
  function patch(w, d, step, x, z) {
    const key = `${w},${d},${step},${x},${z}`;
    if (!patches.has(key)) {
      const nx = Math.ceil(w / step) + 1, nz = Math.ceil(d / step) + 1, idx = [];
      const deep = (i, j) => field.heights[Math.min(H, z + H / 2 + j * step) * field.nx + Math.min(W, x + W / 2 + i * step)] < -0.6;
      for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
        const a = j * nx + i, b = a + 1, c = a + nx;
        if (deep(i, j) && deep(i + 1, j) && deep(i, j + 1) && deep(i + 1, j + 1)) continue;
        idx.push(a, c, b, b, c, c + 1);
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', grid(w, d, step, nx, nz));
      g.setIndex(new T.BufferAttribute(new Uint16Array(idx), 1));
      g.boundingSphere = new T.Sphere(new T.Vector3(w / 2, 13, d / 2), Math.hypot(w / 2, d / 2, 17));
      patches.set(key, g);
    }
    return patches.get(key);
  }
  return {
    /** Bloco com canto em x, z. step = 1 é a resolução cheia. */
    tile(x, z, w, d, step = 1) {
      const m = new T.Mesh(patch(w, d, step, x, z), material);
      m.customDepthMaterial = depth;
      m.position.set(x, 0, z);
      m.castShadow = m.receiveShadow = true;
      m.renderOrder = 2; // depois de casas, árvores e grama: o que elas tapam não é calculado
      return m;
    },
  };
}
