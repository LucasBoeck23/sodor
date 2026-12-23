// Ilha Maravento: a maquete grande. Só dados; x = leste, z = sul, em unidades do mundo.
//
// A linha principal é um anel percorrido no sentido horário. Cada ramal sai para fora do anel, dá a volta
// na ponta e entra de novo mais à frente. Assim nenhuma via cruza outra, e nenhum trem precisa dar ré.
export const NAME = 'Ilha Maravento';
export const S = 1;
export const RAIL_Y = 2.2;

export const NODES = {
  // Oeste e ramal da pedreira
  W0: { x: -208, z: 14, d: [0, -1], clear: 24 },
  Q0: { x: -208, z: -22, d: [0, -1] },
  Q1: { x: -208, z: -86, d: [0, -1] },
  M1: { x: -132, z: -15, d: [1, 0] },
  // Capital
  A0: { x: -118, z: -15, d: [1, 0] },
  A1: { x: -52, z: -15, d: [1, 0] },
  V: { x: 32, z: -12, d: [1, 0], y: 5.6 },
  J2: { x: 96, z: -10, d: [1, 0], y: 3.2, clear: 24 },
  // Ramal da serra
  T: { x: 138, z: -112, d: [0, -1], y: 4 },
  N0: { x: 206, z: -104, d: [0, 1] },
  N1: { x: 206, z: -42, d: [0, 1] },
  M2: { x: 222, z: 2, d: [0, 1] },
  // Vila do leste
  B0: { x: 188, z: 48, d: [-1, 0] },
  B1: { x: 126, z: 48, d: [-1, 0] },
  J3: { x: 114, z: 48, d: [-1, 0], clear: 24 },
  // Ramal do porto
  P0: { x: 76, z: 118, d: [-1, 0] },
  P1: { x: 14, z: 118, d: [-1, 0] },
  M3: { x: -22, z: 50, d: [-1, 0] },
  J4: { x: -66, z: 50, d: [-1, 0], clear: 24 },
  // Ramal do castelo
  F0: { x: -96, z: 120, d: [-1, 0] },
  F1: { x: -158, z: 120, d: [-1, 0] },
  M4: { x: -186, z: 50, d: [-1, 0] },
};

const station = (id, from, to, n, via) => [
  { id, from, to, station: n },
  { id: id + '-desvio', from, to, station: n, siding: true, via },
];
export const EDGES = [
  { id: 'oeste', from: 'W0', to: 'M1', via: [[-204, -4], [-190, -14.5], [-165, -15]] },
  { id: 'pedreira-subida', from: 'W0', to: 'Q0' },
  ...station('pedreira', 'Q0', 'Q1', 1, [[-203.5, -37], [-203.5, -71]]),
  { id: 'pedreira-volta', from: 'Q1', to: 'M1', via: [[-203, -105], [-184, -117], [-165, -109], [-157, -88], [-156, -45], [-149, -23]] },
  { id: 'capital-entrada', from: 'M1', to: 'A0' },
  ...station('capital', 'A0', 'A1', 0, [[-103, -10.5], [-67, -10.5]]),
  { id: 'viaduto', from: 'A1', to: 'V', via: [[-30, -15, 3.6], [-8, -14, 5.2], [12, -12.5, 5.7]] },
  { id: 'planalto', from: 'V', to: 'J2', via: [[64, -11, 4.6]] },
  { id: 'leste', from: 'J2', to: 'M2', via: [[140, -10, 2.4], [180, -17], [206, -16], [218, -9]] },
  { id: 'serra', from: 'J2', to: 'T', via: [[118, -14, 3.6], [134, -30, 4], [138, -55, 4], [138, -85, 4]] },
  { id: 'serra-volta', from: 'T', to: 'N0', via: [[145, -131, 3.8], [168, -140, 3.2], [193, -131, 2.4]] },
  ...station('serra-alta', 'N0', 'N1', 2, [[201.5, -89], [201.5, -57]]),
  { id: 'serra-descida', from: 'N1', to: 'M2', via: [[208, -28], [219, -14]] },
  { id: 'costa-leste', from: 'M2', to: 'B0', via: [[219, 24], [208, 42]] },
  ...station('vila', 'B0', 'B1', 3, [[173, 43.5], [141, 43.5]]),
  { id: 'vila-saida', from: 'B1', to: 'J3' },
  { id: 'sul', from: 'J3', to: 'M3', via: [[70, 46], [20, 48]] },
  { id: 'porto-descida', from: 'J3', to: 'P0', via: [[98, 53], [91, 70], [93, 94], [88, 111]] },
  ...station('porto', 'P0', 'P1', 4, [[61, 113.5], [29, 113.5]]),
  { id: 'porto-volta', from: 'P1', to: 'M3', via: [[-1, 111], [-7, 95], [-3, 74], [-8, 58]] },
  { id: 'ponte-sul', from: 'M3', to: 'J4' },
  { id: 'campos', from: 'J4', to: 'M4', via: [[-110, 48], [-150, 48]] },
  { id: 'castelo-descida', from: 'J4', to: 'F0', via: [[-80, 55], [-86, 72], [-80, 98], [-84, 112]] },
  ...station('castelo', 'F0', 'F1', 5, [[-111, 115.5], [-143, 115.5]]),
  { id: 'castelo-volta', from: 'F1', to: 'M4', via: [[-172, 113], [-178, 97], [-171, 74], [-174, 58]] },
  { id: 'volta-oeste', from: 'M4', to: 'W0', via: [[-201, 43], [-207, 28]] },
];

export const STATIONS = [
  { name: 'Maravento' }, { name: 'Pedra Rachada' }, { name: 'Serra Alta' },
  { name: 'Vila do Trigo' }, { name: 'Porto das Gaivotas' }, { name: 'Forte Velho' },
];

export const TRAINS = [
  { name: 'Brasa', number: 7, color: 0xb8322a, trim: 0xf2c14e, tender: false, wagons: 3, vmax: 10, start: 'porto', cargo: 1 },
  { name: 'Jatobá', number: 12, color: 0x2f6b46, trim: 0xf0e2b6, tender: true, wagons: 4, vmax: 10, start: 'capital', cargo: 2 },
  { name: 'Canário', number: 3, color: 0xe0a526, trim: 0x7a2e1d, tender: false, wagons: 3, vmax: 11, start: 'pedreira', cargo: 3 },
  { name: 'Jabuticaba', number: 21, color: 0x5a3355, trim: 0xe8c9a0, tender: true, wagons: 4, vmax: 11, start: 'vila', cargo: 4 },
  { name: 'Barro', number: 18, color: 0x8a5a38, trim: 0xf4ead0, tender: false, wagons: 2, vmax: 10, start: 'castelo', cargo: 0 },
  { name: 'Imperatriz', number: 101, color: 0x1f5a3a, trim: 0xf0e2b6, tender: true, model: 'pacifico', coaches: 3, vmax: 13, start: 'serra-alta', cargo: 0 },
  { name: 'Andorinha', number: 35, color: 0x23539a, trim: 0xd9dde0, tender: true, model: 'aerodinamica', coaches: 3, vmax: 14.5, start: 'capital-desvio', cargo: 0 },
  { name: 'Bigorna', number: 48, color: 0x232326, trim: 0xc9ccce, tender: true, model: 'consolidacao', wagons: 5, vmax: 9, start: 'vila-desvio', cargo: 1 },
  { name: 'Tatu', number: 2, color: 0x2f4f86, trim: 0xf2c14e, tender: false, model: 'manobreira', wagons: 1, vmax: 7, start: 'porto-desvio', cargo: 0 },
];

// Um "U" aberto para o norte, com uma baía no meio e dois lóbulos ao sul.
export const ISLAND = { coast: [
  [-228, -128], [-185, -150], [-138, -138], [-112, -108], [-88, -80], [-38, -64], [20, -62], [56, -80], [84, -122], [122, -158], [180, -166],
  [228, -138], [248, -80], [252, -10], [240, 50], [205, 88], [150, 102], [118, 136], [80, 140], [10, 140], [-18, 126], [-60, 124],
  [-84, 148], [-130, 158], [-180, 144], [-214, 104], [-244, 50], [-252, -20], [-246, -84],
] };
export const RIVER = [[6, -84], [2, -48], [-8, -14], [-28, 22], [-43, 50], [-42, 88], [-38, 146]];
export const LAKES = [[-128, 18, 19]];
export const MOUNTAINS = [ // x, z, altura, raio
  [146, -72, 28, 17], [172, -92, 33, 20], [168, -56, 18, 15], [66, 18, 23, 13], [92, 22, 14, 11], [42, 22, 8, 10],
  [-182, -72, 15, 13], [-178, -92, 9, 11], [-128, 84, 7, 17], [40, 80, 7, 16], [-196, 84, 7, 11],
];
export const ROADS = [
  [[-138, -40], [-110, -42], [-75, -43], [-42, -38]],
  [[-42, -38], [-32, -15], [-40, 6], [-70, 14], [-92, 30]],
  [[-40, 6], [-18, 14], [4, 24], [20, 34]],
  [[212, 68], [186, 70], [150, 74], [122, 82], [106, 100], [104, 122]],
  [[-98, 92], [-104, 104], [-130, 107], [-158, 100]],
  [[228, -104], [230, -70], [234, -36], [236, -6]],
  [[-230, -96], [-232, -60], [-232, -24], [-232, 14]],
  [[14, 98], [36, 101], [62, 100], [78, 92]],
];
export const BOARD = { w: 640, d: 472 };
export const SIZE = { w: 560, h: 384, cols: 10, rows: 8 };
export const VIEW = { x: 0, z: 0, size: 330, max: 470, panX: 290, panZ: 210 };

export const PLACES = {
  churches: [[-96, -58, 0.2], [146, 88, 2.8], [-226, -108, 0.6]],
  rows: [[0, 0, 1, 2], [1, 0, 0.12, 2], [1, 0.4, 1, 3], [2, 0.5, 1, 3], [3, 0, 1, 2], [4, 0, 1, 3], [5, 0, 1, 3], [6, 0, 1, 3], [7, 0, 1, 3]],
  windmills: [[170, 24], [112, 20], [-60, 34]],
  fields: [[190, 24, 20, 12, 0xd9b84a], [148, 22, 18, 11, 0xc7a53d], [130, 8, 18, 10, 0x8cb043], [178, 4, 18, 10, 0xd2ae45], [16, 72, 16, 10, 0x7fa83a], [-162, 14, 16, 12, 0x8cb043], [-168, 32, 18, 9, 0xd9b84a], [64, 70, 16, 10, 0xd2ae45]],
  sheep: [[-190, 0, 60, 40, 24], [-100, 20, 40, 24, 14], [100, 0, 90, 36, 18], [0, 60, 70, 30, 16]],
  harbours: [[45, 130]],
  boats: [[10, -100, 0.6, 1.7, 0xb8322a], [-30, -110, 2.4, 1.5, 0xd9a13a], [40, -120, 1.2, 1.8, 0x2f4f66, true], [-60, 180, 1.4, 1.7, 0x3d6b62], [160, 150, 2.1, 1.8, 0xb8322a], [-265, 80, 0.3, 1.6, 0x2f4f66], [268, 40, 3, 1.7, 0xd9a13a], [-126, 18, 0.8, 0.8, 0xb8322a]],
  lighthouses: [[-236, 40], [214, -136], [-68, -70]],
  mines: [[-186, -44], [186, -30]],
  ponds: [[-128, 18, 22]],
  castles: [[-128, 82, 0.35]],
  roundhouses: [[-82, 6, 0]],
  trees: 2600, rocks: 600,
};
