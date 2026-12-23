// Miniature Realism: o que este estilo refez. O que não está aqui continua o modelo original.
import * as T from '../../../vendor/three.min.js';
import { setFade } from '../../engine/fade.js';
import { matte as plainMatte } from '../../engine/geo.js';
import { daylight } from '../../engine/daylight.js';
import { model, scenic, flock, rail, sheltered, loadRelief, reflect, roomLight, MAT } from './materials/surfaces.js';
import { roomEnvironment } from './materials/room.js';
import { Kit } from './models/kit.js';
import { createLocomotive, createTender, locoBody, CHIMNEY } from './models/locomotive.js';
import { createWagon } from './models/wagon.js';
import { createForests, createForest, prepareModel, MODELS, SPECIES } from './models/trees.js';
import { createGround, createGrass, createFlowers } from './models/ground.js';
import { house, barn } from './models/houses.js';
import { station, freightYard } from './models/station.js';
import { church, waterTower, rock, reeds, crop, haystack, well, cart } from './models/landmarks.js';
import { bench, crate, barrel, lantern } from './models/architecture.js';
import { person, sheep } from './models/figures.js';
import * as buildings from '../../components/buildings.js';
import { createBoat } from '../../components/boat.js';

/** Peça viva que ainda é a original: mantém a forma e recebe os materiais novos. */
const redress = made => { made.object.traverse(o => { if (o.material === plainMatte) o.material = scenic; }); return made; };

/** Pede à placa de vídeo os programas dos materiais logo no começo: ela os compila em paralelo, enquanto o mapa é montado. */
function warm(renderer, scene) {
  const g = new T.BoxGeometry(), group = new T.Group(), n = g.attributes.position.count;
  g.setAttribute('color', new T.BufferAttribute(new Uint8Array(n * 4).fill(255), 4, true));
  const add = (m, count) => { const o = count ? new T.InstancedMesh(g, m, 1) : new T.Mesh(g, m); if (m === flock) o.setColorAt(0, new T.Color()); o.receiveShadow = true; group.add(o); };
  add(scenic); add(model); add(rail); add(flock, 1); add(model, 1);
  const eye = new T.OrthographicCamera(), target = new T.WebGLRenderTarget(1, 1), before = renderer.getRenderTarget();
  renderer.setRenderTarget(target); // o jogo desenha num quadro intermediário, e o programa depende disso
  renderer.compile(group, eye, scene);
  setFade(group, 'in'); renderer.compile(group, eye, scene);
  renderer.setRenderTarget(before); target.dispose();
}

export default {
  Bag: Kit, matte: scenic, steel: rail, enamel: model, sheltered,
  createLocomotive, createTender, locoBody, CHIMNEY, createWagon,
  createForests, createForest, prepareModel, MODELS, SPECIES, createGround, createGrass, createFlowers,
  person, sheep, house, barn, station, freightYard, church, waterTower, rock, reeds, crop, haystack, well, cart, bench, crate, barrel, lamp: bag => { lantern(bag, 0, 0, 0); },
  windmill: bag => redress(buildings.windmill(bag)), createBoat: (...a) => redress(createBoat(...a)),
  track: { ballast: MAT.brita, sleeper: MAT.madeira, stone: MAT.pedra, iron: MAT.gasta },
  // De perto vale tudo; um passo atrás, o chanfro já é menor que um pixel e sai junto com o que for miúdo assim.
  memory: 110e6,
  levels: [{}, { low: true, min: 0.036, thin: 0.045 }, { trees: 2, min: 0.066, thin: 0.052 }, { min: 0.105, thin: 0.085 }, { min: 0.19, thin: 0.14 }, { min: 0.19, thin: 0.14 }],
  prepare({ renderer, scene }) { loadRelief(); reflect(roomEnvironment(renderer)); warm(renderer, scene); },
  /** O quarto escurece junto com o dia; à noite sobra a luminária. */
  update() { roomLight.value = 0.16 + 0.62 * Math.min(1, daylight.air.g); },
};
