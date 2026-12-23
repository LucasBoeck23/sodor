// Ruído suave numa leitura só. A textura guarda os sorteios da grade, e a própria placa mistura os 4 vizinhos.
// O desenho é o mesmo de calcular quatro sorteios por pixel, por uma fração do preço.
import * as T from '../../vendor/three.min.js';

const N = 256, data = new Uint8Array(N * N);
for (let i = 0, s = 7; i < data.length; i++) { s = (s * 16807) % 2147483647; data[i] = (s >> 8) & 255; }
const texture = new T.DataTexture(data, N, N, T.RedFormat);
texture.wrapS = texture.wrapT = T.RepeatWrapping;
texture.magFilter = texture.minFilter = T.LinearFilter;
texture.needsUpdate = true;

export const noiseUniform = { value: texture };
/** Declara a função fn(vec2) → 0 a 1. O material precisa do uniform uLattice = noiseUniform. */
export const noiseGLSL = fn => `
  uniform sampler2D uLattice;
  float ${fn}(vec2 p) { vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f); return texture2D(uLattice, (i + f + .5) / ${N}.).r; }`;
