// O único lugar onde um estilo troca as peças do jogo. Quem monta o mundo pede tudo a "art".
//
// Cada estilo tem uma pasta com um index.js que exporta só o que ele refez. O que faltar continua o original,
// então dá para refazer uma peça de cada vez sem quebrar a cena. No estilo original, nada da pasta é carregado.
// Regra: a variante tem as mesmas medidas, a mesma interface e gasta os mesmos sorteios de r. Assim o mapa,
// a simulação e o lugar de cada coisa são iguais em todos os estilos.
import { STYLE } from './style.js';
import { Bag, matte, steel, enamel } from '../engine/geo.js';
import { sheltered } from '../engine/enamel.js';
import { createForests, createForest, prepareModel, MODELS, SPECIES } from '../components/trees.js';
import { createLocomotive, createTender, locoBody, CHIMNEY } from '../components/locomotive.js';
import { createWagon } from '../components/wagon.js';
import { createGround } from '../components/ground.js';
import { createGrass, createFlowers } from '../components/grass.js';
import { createBoat } from '../components/boat.js';
import { createSmoke } from '../components/smoke.js';
import { createSky } from '../engine/sky.js';
import { createWater } from '../components/water.js';
import * as buildings from '../components/buildings.js';
import * as props from '../components/props.js';
import { bench, crate, barrel, lattice, hook } from '../components/furniture.js';
import { person, sheep } from '../components/figures.js';
import { STOCK } from '../core/sim.js';

const original = {
  Bag, matte, steel, enamel, sheltered,
  createForests, createForest, prepareModel, MODELS, SPECIES,
  createLocomotive, createTender, locoBody, CHIMNEY, createWagon,
  createGround, createGrass, createFlowers, createWater, createBoat, createSmoke, createSky,
  ...buildings, ...props, bench, crate, barrel, lattice, hook, person, sheep,
  /** Medidas dos veículos (core/sim.js) e folgas do interior da cabine (components/cabin.js). */
  stock: STOCK,
  /** Do eixo da via ao meio de cada trilho. */
  gauge: 0.72,
  cabin: { width: 1, tender: 0, eye: 2.72, near: -1.46, door: () => [-2.5, -1.45] },
  /** Interior próprio do estilo; null = components/cabin.js. (Não dá para importar aqui: ele mesmo pede peças a art.) */
  createCabin: null,
  /** Carro de passageiros. Estilo sem um próprio usa o vagão comum. */
  createCoach: null,
  /** Ajustes de detalhe por nível de zoom, na ordem de LEVELS (world/chunks.js). */
  levels: [],
  /** Limite de memória de vídeo para os blocos do mapa. */
  memory: 64e6,
  /** Núcleos que continuam montando blocos depois da abertura. */
  helpers: 2,
  /** Peças que o cenário e a via desenham por conta própria. O estilo pode trocar uma a uma (world/scenery.js, world/rails.js). */
  site: {}, way: {},
  /** Superfície das peças da via (world/rails.js). */
  track: { ballast: 0, sleeper: 0, stone: 0, iron: 0 },
  /** Chamado uma vez, com o palco pronto e antes de montar o mundo. */
  prepare() {},
  /** Chamado a cada quadro. */
  update() {},
};
const variant = STYLE === 'default' ? {} : (await import(`./${STYLE}/index.js`)).default;

export const art = { ...original, ...variant };
/** O que o estilo atual refez. Serve para conferir e para testes. */
export const REBUILT = Object.keys(variant);
