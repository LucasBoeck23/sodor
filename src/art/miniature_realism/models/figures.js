// Figuras de maquete, pintadas à mão. Corpo em proporção de gente (cabeça 1/6 da altura, levemente aumentada), roupa com caimento,
// botas, golas e abas. O rosto é só sugerido, como nas figuras boas: sombra dos olhos, nariz e maçãs.
// Mesma altura, mesmas funções e mesmos 2 sorteios de components/figures.js.
import { rng, ring } from '../../../engine/geo.js';
import { MAT } from '../materials/surfaces.js';

const P2 = Math.PI / 2, SKINS = [0xe0ad84, 0xcf9066, 0xa3653c, 0x6e432b], HAIR = [0x1f1b1a, 0x4a2e1c, 0x74492a, 0xb08a48, 0x9b968d];
const COATS = [0x2c4a6b, 0x7d2f25, 0x8c6a34, 0x47603f, 0x5e3f5f, 0x2f5957, 0x8a5433, 0x55524c], TROUSERS = [0x2f3440, 0x4e3a2a, 0x43454a, 0x2b3b36, 0x6a5a42], SHIRTS = [0xe8dfca, 0xd6d9d6, 0xc9b98f, 0xb7c4cc];
const BOOT = 0x241a15, GOLD = 0xd9a441, HIP = 0.52, CHEST = 0.78, NECK = 0.905;

/** Articulação de dois ossos: ponta a partir de a, comprimentos l1 e l2, até o alvo b; bend = para onde a dobra aponta. */
function joint(a, b, l1, l2, bend) {
  const d = b.map((v, i) => v - a[i]), len = Math.min(l1 + l2 - 1e-3, Math.hypot(...d)) || 1e-3, u = d.map(v => v / Math.hypot(...d)), k = (l1 * l1 - l2 * l2 + len * len) / (2 * len), h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
  const dot = bend.reduce((s, v, i) => s + v * u[i], 0), side = bend.map((v, i) => v - dot * u[i]), m = Math.hypot(...side) || 1;
  return [a.map((v, i) => v + u[i] * k + side[i] / m * h), a.map((v, i) => v + u[i] * len)];
}

/** own = sorteio da pessoa. pose: 'parado', 'sentado', 'acenando', 'lendo', 'janela'. */
export function figure(bag, own, x, y, z, { turn = 0, pose, role, scale = 1 } = {}) {
  const pick = list => list[own() * list.length | 0], kind = role ?? pick(['homem', 'mulher', 'homem', 'mulher', 'mulher', 'homem', 'crianca']), how = pose ?? pick(['parado', 'parado', 'parado', 'acenando', 'lendo']);
  const sits = how === 'sentado', skin = pick(SKINS), hair = pick(HAIR), crew = kind === 'maquinista' || kind === 'foguista';
  const coat = { chefe: 0x1c2740, carregador: 0x35544c, marujo: 0x26364f, maquinista: 0x2f4157, foguista: 0x3c4a5a }[kind] ?? pick(COATS), legs = { chefe: 0x1c2740, marujo: 0xd9d2c0, maquinista: 0x2f4157, foguista: 0x2f3844 }[kind] ?? pick(TROUSERS), accent = pick(COATS), shirt = pick(SHIRTS);
  const skirt = kind === 'mulher' && own() < 0.72, build = 0.94 + own() * 0.14, lean = (own() - 0.5) * 0.05, stance = own();
  return bag.inside(x, y, z, turn, scale * (kind === 'crianca' ? 0.72 : 1) * (0.97 + own() * 0.06), b => {
    const cloth = hex => b.skin(MAT.couro) && hex, dy = sits ? -0.19 : 0;
    b.skin(MAT.couro);
    // ---------- Pernas: quadril, joelho e tornozelo, com o peso numa delas
    for (const s of [-1, 1]) {
      const hip = [s * 0.062, HIP + dy, 0], foot = sits ? [s * 0.07, 0.07, 0.3] : [s * (0.075 + stance * 0.02), 0.07, s * (stance - 0.5) * 0.12], [knee, ankle] = joint(hip, foot, 0.235, 0.235, [s * 0.1, 0, 1]);
      if (!skirt || sits) b.rod(hip, knee, 0.078 * build, 0.058, legs, 10, 2).rod(knee, [ankle[0], ankle[1] + 0.03, ankle[2]], 0.058, 0.047, legs, 10, 2);
      else b.rod([hip[0], 0.25, 0], ankle, 0.045, 0.036, 0x3a2f2c, 8, 1);
      b.skin(MAT.borracha).egg(0.043, 0.038, 0.088, BOOT, ankle[0], 0.04, ankle[2] + 0.032, 0, s * 0.18, 0, 1).cyl(0.045, 0.043, 0.09, 9, BOOT, ankle[0], 0.095, ankle[2]).skin(MAT.couro);
    }
    b.inside(0, dy, 0, 0, 1, b => {
      b.skin(MAT.couro);
      const w = 1.32 * build, long = !crew && kind !== 'marujo' && kind !== 'crianca' && !skirt && own() < 0.45;
      if (skirt && !sits) b.turn([[0.2, 0.13], [0.205, 0.145], [0.165, 0.3], [0.115, 0.46], [0.088, 0.56]], 16, coat, 0, 0, 0, { sx: 1.12 }).turn([[0.2, 0], [0.207, 0.004], [0.2, 0.022]], 16, accent, 0, 0.14, 0, { sx: 1.12 });
      else if (sits) b.egg(0.13, 0.075, 0.13, legs, 0, HIP, 0.01, 0, 0, 0, 1);
      else if (long) b.turn([[0.138, 0.3], [0.142, 0.31], [0.122, 0.46], [0.104, 0.58]], 14, coat, 0, 0, 0, { sx: 1.25 });
      else b.turn([[0.11, 0.44], [0.12, 0.47], [0.103, 0.57]], 14, crew ? legs : coat, 0, 0, 0, { sx: 1.2 });
      // Tronco: cintura, peito e ombros numa peça só
      b.turn([[0.1, 0.545], [0.097, 0.6], [0.112, 0.7], [0.117, 0.78], [0.1, 0.845], [0.055, 0.885], [0.001, 0.89]], 16, crew ? shirt : coat, 0, 0, lean, { sx: w });
      const front = (z0, hex, wide, h, yy) => b.box(wide, h, 0.02, hex, 0, yy, z0 + lean, -0.04);
      if (crew) { // macacão com peitilho e suspensórios
        front(0.108, coat, 0.17, 0.22, 0.68); for (const s of [-1, 1]) b.box(0.03, 0.19, 0.016, coat, s * 0.075, 0.79, 0.1 + lean, -0.35).box(0.03, 0.26, 0.016, coat, s * 0.07, 0.76, -0.108 + lean, 0.12); b.skin(MAT.latao); for (const s of [-1, 1]) b.ball(0.011, GOLD, s * 0.07, 0.76, 0.122 + lean, 0); b.skin(MAT.couro);
      } else if (kind === 'marujo') { b.box(0.24, 0.13, 0.018, 0xe8e2d2, 0, 0.8, -0.11 + lean, 0.12); front(0.112, 0xe8e2d2, 0.09, 0.08, 0.81); b.box(0.03, 0.12, 0.02, 0x8f1f1a, 0, 0.73, 0.122); }
      else { // camisa, lapelas, colete e botões
        front(0.106, kind === 'mulher' ? accent : shirt, 0.07, 0.13, 0.79); for (const s of [-1, 1]) b.box(0.038, 0.17, 0.016, coat, s * 0.045, 0.77, 0.115 + lean, -0.1, 0, s * 0.28);
        if (kind !== 'mulher') b.box(0.026, 0.11, 0.014, accent, 0, 0.785, 0.118 + lean, -0.05);
        b.skin(kind === 'chefe' ? MAT.latao : MAT.couro); for (let i = 0; i < 3; i++) b.ball(0.0105, kind === 'chefe' ? GOLD : 0x2a211c, 0.012, 0.69 - i * 0.055, 0.12 - i * 0.004 + lean, 0); b.skin(MAT.couro);
      }
      b.skin(MAT.borracha).turn([[0.099, 0], [0.105, 0.004], [0.105, 0.026], [0.099, 0.03]], 16, 0x2a1d15, 0, 0.555, 0, { sx: 1.24 * build }).skin(MAT.latao).box(0.028, 0.024, 0.008, GOLD, 0, 0.57, 0.108).skin(MAT.couro);
      b.turn([[0.058, 0], [0.062, 0.02], [0.05, 0.034]], 12, crew || kind === 'marujo' ? accent : coat, 0, 0.862, lean);

      // ---------- Braços: ombro, cotovelo e mão
      const reach = { parado: [[-0.2, 0.47, 0.05], [0.2, 0.48, 0.02]], sentado: [[-0.1, 0.56, 0.21], [0.1, 0.56, 0.21]], acenando: [[-0.2, 0.47, 0.03], [0.24, 1.12, 0.06]], lendo: [[-0.1, 0.7, 0.24], [0.1, 0.7, 0.24]], janela: [[-0.14, 0.62, 0.2], [0.24, 0.76, 0.12]] }[how];
      const hands = [-1, 1].map((s, i) => {
        const shoulder = [s * 0.138 * build, 0.815, lean], t = reach[i].slice(); if (how === 'parado' && i && stance > 0.62) { t[0] = 0.13; t[1] = 0.6; t[2] = 0.09; } // mão na cintura
        const [elbow, hand] = joint(shoulder, t, 0.19, 0.185, how === 'acenando' && i ? [1, -0.5, 0] : [s * 0.6, -0.2, -1]), sleeve = crew ? shirt : coat;
        b.skin(MAT.couro).rod(shoulder, elbow, 0.05, 0.041, sleeve, 9, 2).rod(elbow, hand, 0.041, 0.034, sleeve, 9, 1);
        const u = hand.map((v, k) => (v - elbow[k]) / 0.185); b.skin(MAT.figura).egg(0.027, 0.036, 0.022, skin, hand[0] + u[0] * 0.028, hand[1] + u[1] * 0.028, hand[2] + u[2] * 0.028, 0, 0, 0, 0);
        return hand.map((v, k) => v + u[k] * 0.03);
      });

      // ---------- Cabeça: crânio, queixo, orelhas, nariz e a sombra dos olhos
      const hy = 1.0, hz = lean + 0.008;
      b.skin(MAT.figura).cyl(0.038, 0.043, 0.09, 10, skin, 0, NECK - 0.005, lean).egg(0.079, 0.092, 0.088, skin, 0, hy + 0.012, hz, 0, 0, 0, 2).egg(0.056, 0.05, 0.06, skin, 0, hy - 0.045, hz + 0.022, 0, 0, 0, 1).egg(0.014, 0.02, 0.02, skin, 0, hy - 0.004, hz + 0.09, -0.3, 0, 0, 0);
      for (const s of [-1, 1]) b.egg(0.012, 0.02, 0.014, skin, s * 0.078, hy, hz - 0.004, 0, 0, 0, 0).egg(0.0125, 0.0085, 0.008, 0x1d1512, s * 0.03, hy + 0.021, hz + 0.079, 0, 0, 0, 0).box(0.03, 0.007, 0.008, hair, s * 0.031, hy + 0.04, hz + 0.083, 0, 0, -s * 0.12);
      b.box(0.03, 0.006, 0.006, 0x8a4636, 0, hy - 0.04, hz + 0.082);
      if (kind !== 'mulher' && kind !== 'crianca' && own() < 0.45) own() < 0.5 ? b.skin(MAT.couro).egg(0.034, 0.01, 0.014, hair, 0, hy - 0.026, hz + 0.084, 0, 0, 0, 0) : b.skin(MAT.couro).egg(0.06, 0.05, 0.05, hair, 0, hy - 0.056, hz + 0.034, 0, 0, 0, 1);
      b.skin(MAT.couro).egg(0.085, 0.084, 0.084, hair, 0, hy + 0.03, hz - 0.02, -0.25, 0, 0, 1);
      if (kind === 'mulher') own() < 0.5 ? b.egg(0.046, 0.042, 0.042, hair, 0, hy + 0.05, hz - 0.105, 0, 0, 0, 1) : b.egg(0.08, 0.1, 0.05, hair, 0, hy - 0.035, hz - 0.055, 0.1, 0, 0, 1);

      // ---------- Chapéus
      const hat = kind === 'mulher' || kind === 'crianca' ? own() * 2.2 | 0 : own() * 4 | 0, top = hy + 0.062;
      const cap = (hex, band) => { b.turn([[0.088, 0], [0.09, 0.03], [0.112, 0.05], [0.108, 0.064], [0.001, 0.074]], 16, hex, 0, top - 0.012, hz - 0.006, { rx: -0.06 }).skin(band ? MAT.latao : MAT.couro).turn([[0.0905, 0], [0.093, 0.003], [0.093, 0.014], [0.0905, 0.017]], 16, band || hex, 0, top - 0.004, hz - 0.006, { rx: -0.06 }).skin(MAT.borracha).egg(0.066, 0.008, 0.05, 0x17171a, 0, top - 0.006, hz + 0.088, 0.28, 0, 0, 1).skin(MAT.couro); };
      if (kind === 'chefe') cap(0x7d1f1a, GOLD); else if (kind === 'carregador') cap(0x26403a, GOLD); else if (kind === 'maquinista') cap(0x222c3c); else if (kind === 'foguista') cap(0x4a4238);
      else if (kind === 'marujo') b.turn([[0.09, 0], [0.09, 0.022], [0.115, 0.04], [0.11, 0.055], [0.001, 0.062]], 16, 0xe8e2d2, 0, top - 0.008, hz - 0.006).turn([[0.0905, 0], [0.093, 0.002], [0.093, 0.018]], 16, 0x1c2740, 0, top - 0.008, hz - 0.006);
      else if (hat === 1) b.turn([[0.001, 0], [0.15, -0.006], [0.156, 0.002], [0.092, 0.012], [0.084, 0.05], [0.07, 0.072], [0.001, 0.078]], 18, 0xc9a95f, 0, top - 0.004, hz - 0.006, { rx: -0.07 }).turn([[0.092, 0], [0.093, 0.018], [0.088, 0.02]], 18, accent, 0, top + 0.008, hz - 0.006, { rx: -0.07 }); // palha
      else if (hat >= 2) b.turn([[0.001, 0], [0.125, 0.004], [0.13, 0.012], [0.09, 0.014], [0.084, 0.065], [0.066, 0.086], [0.001, 0.08]], 18, [0x2b2725, 0x4d3d2c, 0x51534f][hat % 3], 0, top - 0.004, hz - 0.006, { rx: -0.05 }).turn([[0.091, 0], [0.092, 0.016], [0.087, 0.02]], 18, 0x1a1716, 0, top + 0.01, hz - 0.006, { rx: -0.05 }); // feltro

      // ---------- O que levam
      const [, h] = hands;
      if (how === 'lendo') b.skin(MAT.figura).box(0.125, 0.17, 0.006, 0xded6c0, -0.062, 0.76, 0.27, -0.45, 0.16).box(0.125, 0.17, 0.006, 0xd6cdb5, 0.062, 0.76, 0.27, -0.45, -0.16).box(0.09, 0.018, 0.008, 0x3a3836, -0.062, 0.81, 0.255, -0.45, 0.16);
      else if (kind === 'chefe') b.skin(MAT.madeira).rod([h[0], h[1] - 0.05, h[2]], [h[0] + 0.02, h[1] + 0.3, h[2] + 0.04], 0.008, 0.008, 0x8a5a38, 6, 1).skin(MAT.couro).box(0.15, 0.1, 0.006, 0x2f6b3b, h[0] + 0.095, h[1] + 0.24, h[2] + 0.035, 0, 0.25);
      else if (kind === 'foguista') b.skin(MAT.madeira).rod([h[0] + 0.02, h[1] + 0.32, h[2] + 0.1], [h[0], h[1] - 0.3, h[2] + 0.02], 0.012, 0.012, 0x94643a, 7, 1).skin(MAT.aco).box(0.14, 0.16, 0.02, 0x7a7c80, h[0], h[1] - 0.38, h[2] + 0.03, 0.2);
      else if (how === 'parado' && !crew && kind !== 'carregador' && kind !== 'marujo' && kind !== 'crianca' && stance <= 0.62 && own() < 0.6) suitcase(b, h[0] + 0.02, h[1] - 0.12, h[2], pick([0x6b4226, 0x4f3340, 0x46513a, 0x6e3526]), 0.26);
      void cloth;
    });
  });
}
/** Interface do jogo: gasta 2 números de r, como a figura original. */
export function person(bag, r, x = 0, y = 0, z = 0, { turn, ...more } = {}) {
  const own = rng(1 + (r() * 1e6 | 0)), spin = r() * Math.PI * 2;
  return figure(bag, own, x, y, z, { turn: turn ?? spin, ...more });
}
/** Mala de couro com cintas, cantoneiras e alça. */
export function suitcase(b, x, y, z, hex, w = 0.6) {
  const h = w * 0.68, t = w * 0.32;
  b.skin(MAT.couro).box(t, h, w, hex, x, y, z).skin(MAT.borracha);
  for (const s of [-1, 1]) b.box(t * 1.05, h * 1.03, w * 0.06, 0x3a2417, x, y, z + s * w * 0.27).skin(MAT.latao).box(t * 0.3, w * 0.05, w * 0.05, GOLD, x + t * 0.45, y + h * 0.18, z + s * w * 0.27).skin(MAT.borracha);
  return b.add(ring(w * 0.12, w * 0.026, Math.PI, 8), 0x2a1a11, x, y + h / 2, z, 0, P2).skin();
}
/** Ovelha: lã em tufos, focinho e pernas finas. */
export function sheep(bag) {
  const wool = 0xe6dfcd, face = 0x2a2523;
  bag.skin(MAT.folha).egg(0.36, 0.33, 0.52, wool, 0, 0.66, 0.02, 0, 0, 0, 3);
  for (let i = 0; i < 22; i++) { const h = 0.95 - i * 0.075, a = i * 2.4, q = Math.sqrt(Math.max(0, 1 - h * h)); bag.egg(0.13, 0.11, 0.14, i % 3 ? wool : 0xd9d0bb, Math.cos(a) * q * 0.3, 0.68 + h * 0.27, Math.sin(a) * q * 0.45 + 0.02, 0, 0, 0, 0); }
  bag.skin(MAT.couro).egg(0.1, 0.12, 0.18, face, 0, 0.86, 0.66, 0.5, 0, 0, 2).skin(MAT.folha).egg(0.12, 0.08, 0.11, wool, 0, 0.99, 0.55, 0, 0, 0, 1).skin(MAT.couro);
  for (const s of [-1, 1]) bag.egg(0.1, 0.025, 0.045, face, s * 0.15, 0.94, 0.58, 0, 0, s * -0.35, 0);
  for (const s of [-1, 1]) for (const z of [-0.26, 0.32]) bag.rod([s * 0.17, 0.45, z], [s * 0.17, 0.06, z + 0.01], 0.05, 0.03, face, 7, 1);
  bag.skin();
}
