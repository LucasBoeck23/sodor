// Monta a ilha: relevo nos vários núcleos, desenho das peças aqui, malhas sob demanda.
import { createCrowd } from '../engine/crowd.js';
import { createPool } from '../engine/pool.js';
import { Bag } from '../engine/geo.js';
import { createGround } from '../components/ground.js';
import { createWater } from '../components/water.js';
import { clock } from '../engine/skins.js';
import { bakeLamps } from '../engine/daylight.js';
import { createGlows } from '../components/lights.js';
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
  const lights = bag.lights(), glows = createGlows(lights.filter(l => l[3] === 'poste').map(([x, y, z]) => [x, y, z, y > 11 && terrain.height(x, z) < y - 8 ? 5 : 1.5]));
  bakeLamps(lights, terrain.field);
  world.add(water.object, grass.object, flowers.object, glows.object);
  const chunks = createChunks({ bags: { matte: bag, steel }, trees: scenery.trees, ground: createGround(terrain.field), pool, world, repeat, onChange: stage.touch });
  bag.clear(); steel.clear(); // os blocos já têm a parte de cada um
  let opening = true, spare = true;
  return {
    rails, chunks, trains,
    /** Na cabine, o quarto em volta da maquete e as setas dos desvios somem. */
    setInside(on) {
      for (const o of world.children) if (o.name === 'quarto') o.visible = !on;
      for (const s of rails.switches.list) s.mark.visible = !on;
    },
    update(dt, time, view, lag = 0) {
      clock.value = time;
      chunks.update(view, dt);
      if (opening && chunks.ready) { opening = false; chunks.keepBase(); }
      if (spare && chunks.settled) { spare = false; pool.shrink(2); } // todos os núcleos até a ilha estar pronta; depois, dois bastam
      rails.signals.update(dt);
      rails.switches.update(dt, time, Math.max(0.8, view.size / 60));
      trains.update(dt, lag);
      scenery.update(dt, time);
      crowd.update(view); // depois de todos se moverem
      glows.update();
      water.update(dt, time, view);
      grass.update(dt, time, view);
      flowers.update(dt, time, view);
    },
  };
}
