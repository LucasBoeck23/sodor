// Escala da maquete realista. As peças são desenhadas em metros, com medidas de objetos reais, e encolhidas por K:
// 1 unidade do mapa = 1,25 m. É o maior tamanho em que uma locomotiva real cabe nas curvas da ilha.
export const K = 0.8;
export const GAUGE = 1.435 / 2; // meia bitola, em metros

// Locomotiva-tanque: LB&SCR E2 (1913), 10,15 m sobre os para-choques, 2,59 m de largura, 3,81 m de altura, rodas de 1,37 m.
// Locomotiva com tênder: cargueira inglesa de três eixos da mesma época. Vagão: aberto de sete tábuas, padrão RCH de 1923.
const m = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v * K]));
export const stock = {
  loco: m({ len: 10.15, axle: 2.44, front: 5.45 }), goods: m({ len: 8.75, axle: 2.44, front: 5.45 }),
  tender: m({ len: 6.55, axle: 1.95 }), wagon: m({ len: 6.2, axle: 1.372 }), gap: 0.04,
  coach: m({ len: 12.1, axle: 3.5 }),
  // Grandes locomotivas (models/engines.js). Os apoios ficam sobre as rodas motrizes; as pontas balançam para fora na curva, como nas reais.
  models: {
    pacifico: { loco: m({ len: 13.77, axle: 3, front: 6.87, off: 3.6 }), tender: m({ len: 8.55, axle: 2.45, front: 4.075, off: -0.8 }) },
    aerodinamica: { loco: m({ len: 13.77, axle: 3, front: 6.87, off: 3.6 }), tender: m({ len: 8.55, axle: 2.45, front: 4.075, off: -0.8 }) },
    consolidacao: { loco: m({ len: 12.37, axle: 2.5, front: 6.57, off: 2.5 }), tender: m({ len: 6.55, axle: 1.95 }) },
    manobreira: { loco: m({ len: 7.89, axle: 0.93, front: 4.22, off: -0.15 }) },
  },
};
