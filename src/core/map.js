// Escolhe o mapa. Cada ilha é um arquivo só de dados em maps/, e o motor é o mesmo para todas.
// No navegador vem do endereço (?mapa=maravento); nos testes, da variável MAPA.
import * as samambaia from '../maps/samambaia.js';
import * as maravento from '../maps/maravento.js';

export const MAPS = { samambaia, maravento };
const asked = new URLSearchParams(globalThis.location?.search ?? '').get('mapa') ?? globalThis.process?.env?.MAPA;
export const MAP_ID = Object.hasOwn(MAPS, asked ?? '') ? asked : 'samambaia';

export const { NAME, S, RAIL_Y, NODES, EDGES, STATIONS, TRAINS, RIVER, ROADS, MOUNTAINS, ISLAND, LAKES = [], BOARD, SIZE, VIEW, PLACES } = MAPS[MAP_ID];

export const CARGOS = [
  { id: 'vazio', name: 'Vazio' },
  { id: 'carvao', name: 'Carvão' },
  { id: 'madeira', name: 'Madeira' },
  { id: 'pedra', name: 'Pedra' },
  { id: 'areia', name: 'Areia' },
];
