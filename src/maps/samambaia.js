// Ilha Samambaia, a primeira maquete: só dados. x = leste, z = sul, y = altura.
// Coordenadas em unidades de projeto, multiplicadas por S.
export const S = 1.5;
export const RAIL_Y = 2.2;

// d = direção de passagem no nó. clear = quanto a cauda precisa se afastar do nó
// para não encostar em quem passa pela linha vizinha.
export const NODES = {
  V0: { x: -36, z: -34, d: [1, 0] },
  V1: { x: 4, z: -34, d: [1, 0] },
  J0: { x: 14, z: -34, d: [1, 0], clear: 17 },
  M0: { x: 62, z: -18, d: [0, 1] },
  M1: { x: 62, z: 20, d: [0, 1] },
  C: { x: 40, z: 7, d: [0, 1], y: 5.2 },
  J1: { x: 30, z: 36, d: [-1, 0] },
  P0: { x: 20, z: 36, d: [-1, 0] },
  P1: { x: -20, z: 36, d: [-1, 0] },
  L: { x: -60, z: -4, d: [0, -1] },
};

// via = pontos intermediários [x, z, y?]
// A primeira saída de cada nó é a posição "reta" do desvio.
export const EDGES = [
  { id: 'vila', from: 'V0', to: 'V1', station: 0 },
  { id: 'vila-desvio', from: 'V0', to: 'V1', station: 0, siding: true, via: [[-26, -31], [-6, -31]] },
  { id: 'vila-saida', from: 'V1', to: 'J0' },
  { id: 'costa', from: 'J0', to: 'M0', via: [[30, -35], [46, -34], [57.3, -29.3]] },
  { id: 'serra', from: 'J0', to: 'C', via: [[32.4, -26.4, 3.7], [39.6, -11, 4.9]] },
  { id: 'mina', from: 'M0', to: 'M1', station: 1 },
  { id: 'mina-desvio', from: 'M0', to: 'M1', station: 1, siding: true, via: [[59, -8], [59, 10]] },
  { id: 'costa-sul', from: 'M1', to: 'J1', via: [[57.3, 31.3], [46, 36]] },
  { id: 'viaduto', from: 'C', to: 'J1', via: [[40, 16, 4.7], [40, 26, 3.4], [37.07, 33.07, 2.6]] },
  { id: 'porto-entrada', from: 'J1', to: 'P0' },
  { id: 'porto', from: 'P0', to: 'P1', station: 2 },
  { id: 'porto-desvio', from: 'P0', to: 'P1', station: 2, siding: true, via: [[10, 33], [-10, 33]] },
  { id: 'oeste-sul', from: 'P1', to: 'L', via: [[-36, 36], [-51, 29.5], [-57, 15]] },
  { id: 'oeste-norte', from: 'L', to: 'V0', via: [[-58, -18], [-50.5, -29.5]] },
];

export const STATIONS = [
  { name: 'Vila Samambaia' },
  { name: 'Mina do Corvo' },
  { name: 'Porto Cinzento' },
];

export const TRAINS = [
  { name: 'Brasa', number: 7, color: 0xb8322a, trim: 0xf2c14e, tender: false, wagons: 3, vmax: 9, start: 'porto', cargo: 1 },
  { name: 'Jatobá', number: 12, color: 0x2f6b46, trim: 0xf0e2b6, tender: true, wagons: 4, vmax: 8, start: 'vila', cargo: 2 },
  { name: 'Canário', number: 3, color: 0xe0a526, trim: 0x7a2e1d, tender: false, wagons: 3, vmax: 10, start: 'mina', cargo: 3 },
];

// Mundo (já em unidades finais)
export const RIVER = [[76, 19], [61, 22], [42, 19], [16, 6], [-22, 9], [-58, 14], [-86, 18], [-125, 22]];
export const ROADS = [
  [[-46, -30], [-20, -31], [6, -30]],
  [[-20, -31], [-17, -12], [-8, 8], [-6, 28], [-4, 41]],
  [[-6, 28], [-34, 36], [-60, 33], [-80, 40], [-97, 46]],
  [[-17, -12], [-2, -6], [14, -6], [36, -4]],
];
export const MOUNTAINS = [[62, -14, 26, 17], [48, -10, 9, 13], [70, -24, 11, 11]]; // x, z, altura, raio
export const ISLAND = { a: 118, b: 78 };
export const BOARD = { w: 320, d: 236 };

// Tamanho do relevo, blocos do mapa e câmera
export const NAME = 'Ilha Samambaia';
export const SIZE = { w: 260, h: 180, cols: 5, rows: 4 };
export const VIEW = { x: -4, z: 4, size: 150, max: 230, panX: 150, panZ: 110 };

// Onde fica cada construção. rows: [estrada, início, fim, passo]
export const PLACES = {
  churches: [[-34, -20, 0.25]],
  rows: [[0, 0, 1, 3], [1, 0, 0.35, 3], [1, 0.72, 1, 3], [2, 0, 0.75, 3]],
  windmills: [[8, -13]],
  fields: [[14, 24, 16, 9, 0xd9b84a], [2, -20, 8, 7, 0x7fa83a], [-44, 24, 12, 7, 0xc7a53d], [-36, 0, 14, 9, 0x8cb043], [26, 6, 10, 7, 0xd2ae45]],
  sheep: [[-30, -6, 50, 32, 26]], // x, z, largura, fundo, quantas
  harbours: [[-2, 66]],
  boats: [[60, 92, 1.9, 1.6, 0xb8322a], [-70, 90, -1.2, 1.5, 0x2f4f66], [-128, -40, 0.4, 1.7, 0xd9a13a], [126, 60, 2.8, 1.5, 0x3d6b62]],
  lighthouses: [[-99, 45]],
  mines: [[79, -4]],
  castles: [], roundhouses: [],
  trees: 900, rocks: 260,
};
