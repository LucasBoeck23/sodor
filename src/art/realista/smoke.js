// Fumaça de carvão: rolos menores e mais densos, cinza-quentes, que clareiam ao virar vapor. À noite fica cinza, não azul.
import { createSmoke as original } from '../../components/smoke.js';
const COAL = { tamanho: 1.0, duracao: 4.8, subida: 1.55, vento: 1.0, espalhar: 0.16, densidade: 0.74, fuligem: 0.62 };
export function createSmoke(more = {}) {
  const smoke = original({ ...more, params: more.params ?? COAL }), m = smoke.object.material, swap = (a, b) => { if (!m.fragmentShader.includes(a)) throw new Error('fumaça: ' + a); m.fragmentShader = m.fragmentShader.replace(a, b); };
  swap('* uAir, a)', '* mix(vec3(dot(uAir, vec3(.3, .59, .11))), uAir, .3), a)');
  swap('mix(vec3(.3, .33, .41), vec3(1.25, 1.18, 1.05)', 'mix(vec3(.34, .345, .36), vec3(1.12, 1.08, 1.01)');
  swap('vec3(.1, .095, .1)', 'vec3(.13, .12, .11)');
  return smoke;
}
