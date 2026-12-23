// Microtexturas dos materiais que se usavam nas maquetes dos anos 30 e 40.
import { addLayer, fbm, cells, step } from '../miniature_realism/textures/relief.js';

const ridge = (u, v, fx, fy, s) => 1 - Math.abs(fbm(u, v, fx, fy, 2, s) * 2 - 1);
/** Gesso alisado com espátula, com rachaduras finas. w = 0 dentro da rachadura. */
export const GESSO = addLayer(2.4, (u, v) => {
  const x = u + (fbm(u, v, 8, 8, 3, 101) - 0.5) * 0.16, y = v + (fbm(u, v, 8, 8, 3, 103) - 0.5) * 0.16, [, e, id] = cells(x + 1, y + 1, 7, 105);
  const crack = step(0.032, 0.006, e) * step(0.55, 0.68, fbm(u, v, 4, 4, 2, 107)), t = fbm(u, v, 5, 22, 3, 109);
  return [t * 0.4 + fbm(u, v, 30, 30, 2, 111) * 0.3 - crack * 0.7, fbm(u, v, 6, 6, 3, 113) * 0.7 + id * 0.3, 1 - crack];
});
/** Serragem tingida: lascas miúdas, cada uma de um tom. */
export const SERRAGEM = addLayer(3.4, (u, v) => { const [d, , id] = cells(u, v, 46, 121), [d2, , i2] = cells(u, v, 88, 124); return [(1 - d) * (0.5 + id * 0.5) + (1 - d2) * 0.35, i2, id * 0.7 + i2 * 0.3]; });
/** Crina emaranhada: fios cruzados com escuro entre eles. */
export const CRINA = addLayer(3, (u, v) => { const h = Math.max(ridge(u, v, 9, 9, 131), ridge(u, v, 14, 10, 134), ridge(u, v, 10, 15, 137) * 0.96, ridge(u, v, 22, 22, 139) * 0.9), k = step(0.72, 0.98, h); return [k, 0.5, 0.12 + k * 0.88]; });
