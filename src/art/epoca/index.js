// Maquete de época: como as dos anos 30 e 40. Referência: fotos do Madder Valley, de John Ahern (Pendon Museum).
// Os prédios são de cartão, próprios (models/). Locomotivas e figuras partem dos moldes em escala da Maquete realista; muda do que o mundo é feito e como é visto:
// gesso, serragem, crina, cartão pintado, água de verniz, uma lâmpada quente e uma câmera antiga.
import realista from '../realista/index.js';
import { look } from '../miniature_realism/materials/surfaces.js';
import { regrade } from '../../engine/daylight.js';
import { K } from '../realista/scale.js';
import { backdrop } from '../realista/surround.js';
import { GESSO, SERRAGEM, CRINA } from './layers.js';
import { createForests, createForest, prepareModel, MODELS, SPECIES } from './trees.js';
import { createGround, createGrass, createFlowers } from './ground.js';
import { createWater } from './water.js';
import { house, barn } from './models/houses.js';
import { station, freightYard, sign } from './models/station.js';
import { church, waterTower, lighthouse, windmill, castle, roundhouse, warehouse } from './models/structures.js';
import { way } from './way.js';
import { paintBackdrop } from './backdrop.js';
import { LENS, PAPER } from './lens.js';

backdrop.paint = paintBackdrop;
// Tijolo e telha riscados à mão no cartão: maiores que os reais e irregulares.
Object.assign(look, {
  tile: [0.34 * K, 0.27 * K], brick: [0.34 * K, 0.125 * K], joint: [0.004, 0.014], stone: [0.5 * K, 0.27 * K], plank: 0.2 * K, fine: 0.8, relief: 0.5, contrast: 1.15, moss: 0.35, gravel: 0.9,
  recast: `
    if (code == 14) { float wire = texture(uRelief, vec3(uv * .8, ${CRINA}.)).w; diffuseColor.rgb *= .72 + .5 * wire; layer = ${SERRAGEM}.; scale = .7; power = .9; tint = 1.; }
    else if (code == 19) { layer = ${SERRAGEM}.; scale = .55; power = .8; tint = .8; rough = .96; }
    else if (code == 8 || code == 23) { layer = ${GESSO}.; scale = .3; power = .7; tint = .5; }`,
  build: `
    if (code != 14 && code != 16 && code != 20 && code != 22) {
      float lum0 = dot(diffuseColor.rgb, vec3(.3, .59, .11)), stroke = pnoise(p * vec2(1.6, 11.)) * .6 + pnoise(p * vec2(7., 2.) + 5.) * .4;
      if (code == 4) diffuseColor.rgb = mix(diffuseColor.rgb, lum0 * mix(vec3(1.75, 1.12, .5), vec3(1.5, .86, .56), patchy), .62);    // tijolo ocre, pintado um a um
      else if (code == 2) diffuseColor.rgb = mix(diffuseColor.rgb, lum0 * vec3(1.12, 1.02, .82), .45);
      diffuseColor.rgb *= .74 + .5 * stroke;                                                                                          // marca do pincel
      float drip = smoothstep(.52, .8, pnoise(vec2(p.x * 3.2, p.y * .5 + 3.))) * (1. - smoothstep(.4, .8, wn.y));
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.46, .44, .36), drip * .7);                                       // encardido
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.27, .235, .17), smoothstep(.55, 1., wn.y) * (.1 + .22 * patchy));                     // pó de oitenta anos
    }`,
  grade: 'diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))), diffuseColor.rgb, .86) * vec3(1.02, .995, .92); // verniz amarelado',
});
/** Uma lâmpada incandescente perto da mesa: quente, dura, e o resto do quarto na penumbra. */
const bulb = o => {
  const day = 1 - o.night; o.light.r = o.light.r * (1 - 0.6 * day) + 0.6 * day; o.light.g = o.light.g * (1 - 0.6 * day) + 0.47 * day; o.light.b = o.light.b * (1 - 0.6 * day) + 0.25 * day;
  const m = (o.sky.r + o.sky.g + o.sky.b) / 3; o.sky.r += (m * 0.94 - o.sky.r) * 0.75; o.sky.g += (m - o.sky.g) * 0.75; o.sky.b += (m * 0.9 - o.sky.b) * 0.75;
  o.power *= 1 + 0.42 * day; o.ambient *= 1 - 0.3 * day + 0.5 * o.night;
};

export default {
  ...realista,
  createForests, createForest, prepareModel, MODELS, SPECIES, createGround, createGrass, createFlowers, createWater, way,
  house, barn, station, freightYard, sign, church, waterTower, lighthouse, windmill, castle, roundhouse, site: { ...realista.site, warehouse },
  prepare(stage) { realista.prepare(stage); regrade(bulb); stage.setLens(LENS, PAPER); },
};
