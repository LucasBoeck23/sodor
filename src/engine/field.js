// Um pedaço de chão: grade de alturas com 1 unidade por célula, centrada na origem.
// Vira duas texturas, e a placa de vídeo consulta altura, inclinação e cor em qualquer ponto.
// Chão, grama e água leem daqui; ninguém precisa guardar uma malha do terreno.
import * as T from '../../vendor/three.min.js';

/** heights e mask: nx*nz. colors: nx*nz*3 (linear). mask: 0 a 1, quanto nasce de grama. */
export function createField({ nx, nz, heights, colors, mask }) {
  const n = nx * nz, W = nx - 1, H = nz - 1, surf = new Uint16Array(n * 4), rgb = new Uint8Array(n * 4), half = T.DataUtils.toHalfFloat;
  const at = (i, j) => heights[Math.max(0, Math.min(H, j)) * nx + Math.max(0, Math.min(W, i))];
  for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) {
    // Inclinação pelos 8 vizinhos: com 4, encostas íngremes ficam com faixas.
    const dx = (2 * (at(i + 1, j) - at(i - 1, j)) + at(i + 1, j - 1) - at(i - 1, j - 1) + at(i + 1, j + 1) - at(i - 1, j + 1)) / 8;
    const dz = (2 * (at(i, j + 1) - at(i, j - 1)) + at(i - 1, j + 1) - at(i - 1, j - 1) + at(i + 1, j + 1) - at(i + 1, j - 1)) / 8, l = Math.hypot(dx, 1, dz);
    surf[k * 4] = half(heights[k]); surf[k * 4 + 1] = half(-dx / l); surf[k * 4 + 2] = half(-dz / l); surf[k * 4 + 3] = half(mask[k]);
    for (let c = 0; c < 3; c++) rgb[k * 4 + c] = Math.sqrt(Math.min(1, colors[k * 3 + c])) * 255;
  }
  const surface = new T.DataTexture(surf, nx, nz, T.RGBAFormat, T.HalfFloatType);
  const tint = new T.DataTexture(rgb, nx, nz, T.RGBAFormat);
  tint.magFilter = tint.minFilter = T.LinearFilter;
  surface.magFilter = surface.minFilter = T.LinearFilter;
  surface.needsUpdate = tint.needsUpdate = true;

  return {
    nx, nz, heights, surface, tint,
    /** Retira a grama de um retângulo centrado em x, z. */
    clear(x, z, w, d) {
      for (let j = Math.max(0, Math.ceil(z - d / 2 + H / 2)); j <= Math.min(H, z + d / 2 + H / 2); j++)
        for (let i = Math.max(0, Math.ceil(x - w / 2 + W / 2)); i <= Math.min(W, x + w / 2 + W / 2); i++) surf[(j * nx + i) * 4 + 3] = 0;
      surface.needsUpdate = true;
    },
  };
}
