// Monta a ilha: relevo nos vários núcleos, desenho das peças aqui, malhas sob demanda.
import { createCrowd } from '../engine/crowd.js';
import { createPool } from '../engine/pool.js';
import { Bag } from '../engine/geo.js';
import { createGround } from '../components/ground.js';
import { createWater } from '../components/water.js';
import { clock } from '../engine/skins.js';
import { createGrass, createFlowers } from '../components/grass.js';
import { BOARD, MAP_ID } from '../core/map.js';
import { createTerrain, riverAt } from './terrain.js';
import { buildRails } from './rails.js';
import { buildScenery } from './scenery.js';
import { buildTrains } from './trains.js';
import { createChunks } from './chunks.js';

export async function createWorld(stage, sim, { repeat = 1 } = {}) {
  const cores = navigator.hardwareConcurrency || 4, pool = createPool(new URL('./worker.js?mapa=' + MAP_ID, import.meta.url), Math.max(1, Math.min(6, cores - 2)));
  const terrain = await createTerrain(sim.edges, pool);
  const { world, live } = stage, bag = new Bag(), steel = new Bag(), crowd = createCrowd(live), add = crowd.part;
  const rails = buildRails(sim, terrain, { bag, steel, world, live, add });
  const scenery = buildScenery(sim, terrain, { bag, world, live, add });
  const trains = buildTrains(sim, live, add);
  const water = createWater(terrain.field, BOARD.w, BOARD.d, { river: riverAt }), grass = createGrass(terrain.field), flowers = createFlowers(terrain.field);
  world.add(water.object, grass.object, flowers.object);
  const chunks = createChunks({ bags: { matte: bag, steel }, trees: scenery.trees, ground: createGround(terrain.field), pool, world, repeat, onChange: stage.touch });
  bag.clear(); steel.clear(); // os blocos já têm a parte de cada um
  let opening = true, spare = true;
  return {
    rails, chunks,
    update(dt, time, view) {
      clock.value = time;
      chunks.update(view, dt);
      if (opening && chunks.ready) { opening = false; chunks.keepBase(); }
      if (spare && chunks.settled) { spare = false; pool.shrink(2); } // todos os núcleos até a ilha estar pronta; depois, dois bastam
      rails.signals.update(dt);
      rails.switches.update(dt, time, Math.max(0.8, view.size / 60));
      trains.update(dt);
      scenery.update(dt, time);
      crowd.update(view); // depois de todos se moverem
      water.update(dt, time, view);
      grass.update(dt, time, view);
      flowers.update(dt, time, view);
    },
  };
}
