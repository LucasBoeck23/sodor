// Realista: a ilha como maquete de museu, em proporção real (1 unidade do mapa = 1,25 m). Todos os modelos são próprios.
// Da Miniatura Realista vêm só as ferramentas, que não têm desenho: Kit, materiais PBR e microtexturas.
import tools from '../miniature_realism/index.js';
import { look } from '../miniature_realism/materials/surfaces.js';
import { regrade } from '../../engine/daylight.js';
import { stock, K, GAUGE } from './scale.js';
import { createLocomotive, createTender, locoBody, CHIMNEY } from './models/locomotive.js';
import { createWagon } from './models/wagon.js';
import { createCoach } from './models/coach.js';
import { person, sheep } from './models/figures.js';
import { createForests, createForest, prepareModel, MODELS, SPECIES } from './models/trees.js';
import { createGround, createGrass, createFlowers } from './models/ground.js';
import { house, barn } from './models/houses.js';
import { station, freightYard, sign } from './models/station.js';
import { church, waterTower, lighthouse, windmill, castle, roundhouse } from './models/structures.js';
import { rock, reeds, lilies, crop, haystack, well, lamp, cart } from './models/props.js';
import { bench, crate, barrel, lattice, hook } from './models/building.js';
import { createBoat } from './models/boats.js';
import { way } from './models/way.js';
import { site } from './models/site.js';
import { createWater } from './water.js';
import { createCabin } from './models/cabin.js';
import { createSmoke } from './smoke.js';
import { createSky } from './sky.js';
import { room, lightBackscene } from './surround.js';

// Tijolo, telha, pedra e tábua no tamanho real, na escala do mapa.
Object.assign(look, {
  tile: [0.2 * K, 0.17 * K], brick: [0.225 * K, 0.075 * K], joint: [0.003, 0.009], stone: [0.42 * K, 0.2 * K], plank: 0.17 * K, fine: 0.5, relief: 0.28, contrast: 0.6, moss: 0.1, gravel: 1.15,
  grade: `diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))), diffuseColor.rgb, .9); // tinta fosca e pó: nada sai da lata`,
});
/** Luz de museu: difusa, quase branca, com um foco principal que imita o sol. */
const museum = o => {
  const soft = (c, k) => { const m = (c.r + c.g + c.b) / 3; c.r += (m - c.r) * k; c.g += (m - c.g) * k; c.b += (m - c.b) * k; }, day = 1 - o.night, dusk = Math.max(0, o.light.r - o.light.b) * day * Math.max(0, 1 - o.back);
  soft(o.light, 0.3 * day); soft(o.sky, 0.35); soft(o.ground, 0.25); o.power *= 0.9; o.ambient *= 1 + 0.06 * day + 1.9 * dusk;
};

export default {
  ...tools,
  stock, createLocomotive, createTender, locoBody, CHIMNEY, createWagon, createCoach, person, sheep,
  createForests, createForest, prepareModel, MODELS, SPECIES, createGround, createGrass, createFlowers, createWater, createSmoke, createSky, createCabin,
  house, barn, station, freightYard, sign, church, waterTower, lighthouse, windmill, castle, roundhouse,
  rock, reeds, lilies, crop, haystack, well, lamp, cart, bench, crate, barrel, lattice, hook, createBoat,
  gauge: (GAUGE + 0.035) * K, way, site: { ...site, room },
  /** Por onde a câmera anda na cabine: altura dos olhos, limite da frente e vão da janela lateral. */
  cabin: { width: 1.18, eye: 3.0, stand: -2.34, near: -1.66, door: spec => spec.tender ? [-2.62, -2.34] : [-2.56, -1.56] },
  /** Peças miúdas demais: o corte acompanha o tamanho de um pixel no começo de cada nível. */
  levels: [{}, { low: true, min: 0.036, thin: 0.045 }, { trees: 2, min: 0.075, thin: 0.06 }, { min: 0.13, thin: 0.1 }, { min: 0.23, thin: 0.19 }, { min: 0.23, thin: 0.19 }],
  memory: 140e6, helpers: 4,
  prepare(stage) { regrade(museum); tools.prepare(stage); },
  update() { tools.update(); lightBackscene(); },
};
