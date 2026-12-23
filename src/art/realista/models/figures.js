// Figuras de maquete em proporção humana: 1,74 m, sete cabeças e meia. Em metros; person() e sheep() já saem na escala do mapa.
// Inspiração: figurinhas brancas de metal pintadas à mão, anos 1920 e 1930. Roupa escura e fosca, gesto contido.
import { rng } from '../../../engine/geo.js';
import { MAT } from '../../miniature_realism/materials/surfaces.js';
import { K } from '../scale.js';

const SKINS = [0xc99a78, 0xb98562, 0x8a5a3c, 0x5f3d29], HAIR = [0x231e1b, 0x3f2b1e, 0x5f4330, 0x8b7550, 0x85817a];
const COATS = [0x2f3338, 0x3d3a36, 0x4a4238, 0x384038, 0x54483a, 0x3a3f4c, 0x5a5348], DRESS = [0x5b6b78, 0x6e4a44, 0x55634f, 0x7b6d57, 0x4b4658, 0x8a7d6c], SHIRTS = [0xcfc9b9, 0xbfc3c0, 0xc4b795];
const BOOT = 0x221c18;

function joint(a, b, l1, l2, bend) {
  const d = b.map((v, i) => v - a[i]), full = Math.hypot(...d) || 1e-3, len = Math.min(l1 + l2 - 1e-3, full), u = d.map(v => v / full), k = (l1 * l1 - l2 * l2 + len * len) / (2 * len), h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
  const dot = bend.reduce((s, v, i) => s + v * u[i], 0), side = bend.map((v, i) => v - dot * u[i]), m = Math.hypot(...side) || 1;
  return [a.map((v, i) => v + u[i] * k + side[i] / m * h), a.map((v, i) => v + u[i] * len)];
}

/** pose: 'parado', 'sentado' (assento a 0,45 m), 'acenando', 'lendo', 'janela'. */
export function figure(bag, own, x, y, z, { turn = 0, pose, role, scale = 1 } = {}) {
  const pick = list => list[own() * list.length | 0], kind = role ?? pick(['homem', 'mulher', 'homem', 'mulher', 'homem', 'mulher', 'crianca']), how = pose ?? pick(['parado', 'parado', 'parado', 'parado', 'lendo']);
  const sits = how === 'sentado', woman = kind === 'mulher', crew = kind === 'maquinista' || kind === 'foguista', uniform = kind === 'chefe' || kind === 'carregador';
  const skin = pick(SKINS), hair = pick(HAIR), shirt = pick(SHIRTS), coat = { chefe: 0x23262e, carregador: 0x3b3a33, marujo: 0x2a3140, maquinista: 0x3a4654, foguista: 0x434a50 }[kind] ?? (woman ? pick(DRESS) : pick(COATS)), legs = crew ? coat : kind === 'chefe' ? 0x23262e : pick([0x33332f, 0x3c3932, 0x474238, 0x2d3034]);
  const stance = own() - 0.5, long = !crew && !woman && !uniform && kind !== 'marujo' && own() < 0.5, build = 0.93 + own() * 0.16, tall = (kind === 'crianca' ? 0.68 : woman ? 0.94 : 1) * (0.97 + own() * 0.06);
  return bag.inside(x, y, z, turn, scale * tall, b => {
    const drop = sits ? -0.45 : 0, HIP = 0.9 + drop, S = [-1, 1];
    b.skin(MAT.couro);
    for (const s of S) {
      const hip = [s * 0.085, HIP, 0], foot = sits ? [s * 0.1, 0.08, 0.44] : [s * (0.1 + Math.abs(stance) * 0.04), 0.08, s * stance * 0.22], [knee, ankle] = joint(hip, foot, 0.42, 0.41, [s * 0.1, 0, 1]);
      if (woman) b.rod([knee[0], Math.min(knee[1], 0.42), knee[2]], ankle, 0.05, 0.034, 0x6b5a4c, 8, 1);
      else b.rod(hip, knee, 0.088 * build, 0.062, legs, 9, 2).rod(knee, [ankle[0], ankle[1] - 0.01, ankle[2]], 0.063, 0.05, legs, 9, 1);
      b.skin(MAT.borracha).egg(0.045, 0.042, 0.13, BOOT, ankle[0], 0.042, ankle[2] + 0.05, 0, s * 0.2, 0, 1).skin(MAT.couro);
    }
    const lean = 0.012, W = 1.42 * build;
    if (woman && !sits) b.turn([[0.2, 0.36], [0.205, 0.37], [0.18, 0.6], [0.165, 0.85], [0.12, 1.03]], 16, coat, 0, 0, 0, { sx: 1.12, sz: 0.86 });
    else if (woman) b.egg(0.19, 0.1, 0.3, coat, 0, HIP - 0.02, 0.17, 0, 0, 0, 1).box(0.32, 0.3, 0.05, coat, 0, HIP - 0.2, 0.43);
    else if (long && !sits) b.turn([[0.17, 0.5], [0.176, 0.51], [0.16, 0.8], [0.13, 1.05]], 14, coat, 0, 0, 0, { sx: 1.26, sz: 0.92 });
    else b.turn([[0.13, HIP - 0.1], [0.14, HIP - 0.04], [0.125, HIP + 0.14]], 14, crew ? legs : coat, 0, 0, 0, { sx: 1.25, sz: 0.88 });
    // Tronco: cintura, peito e ombros caídos
    const up = v => v + drop;
    b.turn([[0.12, up(0.98)], [0.115, up(1.06)], [0.127, up(1.2)], [0.132, up(1.32)], [0.115, up(1.41)], [0.06, up(1.475)], [0.001, up(1.48)]], 16, crew ? shirt : coat, 0, 0, lean, { sx: W, sz: 0.88 });
    if (crew) { b.box(0.22, 0.3, 0.02, coat, 0, up(1.18), 0.108); for (const s of S) b.box(0.035, 0.26, 0.016, coat, s * 0.09, up(1.36), 0.1, -0.35).box(0.035, 0.4, 0.016, coat, s * 0.08, up(1.26), -0.105, 0.05); }
    else {
      b.box(0.075, 0.17, 0.02, woman ? 0xcfc6b2 : shirt, 0, up(1.36), 0.108, -0.18); for (const s of S) b.box(0.05, 0.24, 0.016, coat, s * 0.052, up(1.32), 0.122, -0.14, 0, s * 0.24);
      if (!woman) b.box(0.028, 0.14, 0.012, pick([0x5a2a26, 0x2a3040, 0x3d3a2c]), 0, up(1.35), 0.122, -0.16);
      if (uniform) { b.skin(MAT.latao); for (let i = 0; i < 4; i++) b.ball(0.011, 0xb98d3e, 0.03, up(1.24 - i * 0.075), 0.124, 0); b.skin(MAT.couro); }
    }
    // Braços
    const reach = { parado: [[-0.24, 0.79, 0.06], [0.24, 0.8, 0.04]], sentado: [[-0.1, up(1.0), 0.32], [0.12, up(1.0), 0.32]], acenando: [[-0.24, 0.8, 0.04], [0.36, 1.78, 0.1]], lendo: [[-0.13, up(1.16), 0.32], [0.13, up(1.16), 0.32]], janela: [[-0.2, 1.02, 0.28], [0.32, 1.1, 0.2]] }[how].map(p => p.slice());
    if (how === 'parado' && stance > 0.2) { reach[1] = [0.16, 0.96, 0.12]; } else if (how === 'parado' && stance < -0.3) { reach[0] = [-0.05, 0.98, -0.18]; reach[1] = [0.05, 0.98, -0.18]; } // mão no bolso; mãos para trás
    const hands = S.map((s, i) => {
      const shoulder = [s * 0.185 * build, up(1.41), lean], [elbow, hand] = joint(shoulder, reach[i], 0.29, 0.27, how === 'acenando' && i ? [1, -0.4, 0] : [s * 0.5, -0.2, -1]), u = hand.map((v, k) => (v - elbow[k]) / 0.27);
      b.skin(MAT.couro).rod(shoulder, elbow, 0.058, 0.045, crew ? shirt : coat, 9, 2).rod(elbow, hand, 0.045, 0.035, crew ? shirt : coat, 9, 1).skin(MAT.figura).egg(0.03, 0.05, 0.026, skin, ...hand.map((v, k) => v + u[k] * 0.045), 0, 0, 0, 0);
      return hand;
    });
    // Cabeça de 23 cm: crânio, maxilar, nariz, orelhas e a sombra das órbitas
    const hy = up(1.625), hz = lean + 0.012;
    b.skin(MAT.figura).cyl(0.05, 0.055, 0.13, 10, skin, 0, up(1.5), lean).egg(0.074, 0.098, 0.092, skin, 0, hy + 0.02, hz, 0, 0, 0, 2).egg(0.056, 0.06, 0.064, skin, 0, hy - 0.05, hz + 0.024, 0, 0, 0, 1).egg(0.012, 0.022, 0.02, skin, 0, hy - 0.006, hz + 0.094, -0.3, 0, 0, 0);
    for (const s of S) b.egg(0.01, 0.024, 0.016, skin, s * 0.074, hy, hz - 0.004, 0, 0, 0, 0).egg(0.015, 0.0075, 0.008, 0x3a2a22, s * 0.03, hy + 0.02, hz + 0.082, 0, 0, 0, 0);
    if (!woman && kind !== 'crianca' && own() < 0.45) b.skin(MAT.couro).egg(0.034, 0.01, 0.014, hair, 0, hy - 0.032, hz + 0.09, 0, 0, 0, 0);
    b.skin(MAT.couro).egg(0.08, 0.088, 0.09, hair, 0, hy + 0.036, hz - 0.018, -0.25, 0, 0, 1);
    if (woman) b.egg(0.05, 0.045, 0.045, hair, 0, hy - 0.01, hz - 0.1, 0, 0, 0, 1);
    // Chapéus da época: quepe, boina, coco, feltro, sino
    const top = hy + 0.062, tone = { chefe: 0x23262e, carregador: 0x2f2f2b, maquinista: 0x23262a, foguista: 0x35322c, marujo: 0x23293a }[kind] ?? pick([0x2b2826, 0x43392e, 0x4c4b45, 0x35312d]);
    if (uniform || crew || kind === 'marujo') b.turn([[0.09, 0], [0.092, 0.035], [0.108, 0.05], [0.104, 0.066], [0.001, 0.074]], 18, tone, 0, top, hz - 0.006, { rx: -0.05 }).skin(MAT.borracha).egg(0.062, 0.008, 0.05, 0x17171a, 0, top + 0.004, hz + 0.092, 0.3, 0, 0, 1);
    else if (woman) b.turn([[0.13, -0.02], [0.134, -0.012], [0.098, 0.016], [0.09, 0.055], [0.06, 0.088], [0.001, 0.094]], 18, tone, 0, top, hz - 0.008, { rx: -0.1 });
    else if (kind === 'crianca' || own() < 0.4) b.egg(0.112, 0.04, 0.12, tone, 0, top + 0.036, hz - 0.004, -0.08, 0, 0, 1).egg(0.06, 0.009, 0.05, tone, 0, top + 0.012, hz + 0.09, 0.2, 0, 0, 1);
    else b.turn([[0.001, 0], [0.135, 0.006], [0.14, 0.014], [0.094, 0.014], [0.088, 0.08], [0.066, 0.108], [0.001, 0.1]], 20, tone, 0, top, hz - 0.006, { rx: -0.04 });
    const h = hands[1];
    if (how === 'lendo') for (const s of S) b.skin(MAT.figura).box(0.19, 0.29, 0.004, 0xc9c3b2, s * 0.095, up(1.24), 0.36, -0.4, s * -0.18);
    else if (kind === 'chefe') b.skin(MAT.madeira).rod([h[0], h[1] - 0.08, h[2]], [h[0] + 0.03, h[1] + 0.42, h[2] + 0.06], 0.009, 0.009, 0x6d4a30, 6, 1).skin(MAT.couro).box(0.006, 0.16, 0.24, 0x3a5a40, h[0] + 0.035, h[1] + 0.33, h[2] + 0.18);
    else if (how === 'parado' && !uniform && !crew && kind !== 'crianca' && stance < 0.1 && stance > -0.3 && own() < 0.6) suitcase(b, h[0] + 0.03, h[1] - 0.24, h[2], pick([0x5a3f2a, 0x4a3a30, 0x4f4a38]), 0.42);
  });
}
/** Uma pessoa no mapa: gasta 2 números de r, como nos outros estilos. */
export function person(bag, r, x = 0, y = 0, z = 0, { turn, scale = 1, ...more } = {}) {
  const own = rng(1 + (r() * 1e6 | 0)), spin = r() * Math.PI * 2;
  return figure(bag, own, x, y, z, { turn: turn ?? spin, scale: scale * K, ...more });
}
export function suitcase(b, x, y, z, hex, w = 0.6) {
  const h = w * 0.66, t = w * 0.3;
  b.skin(MAT.couro).box(t, h, w, hex, x, y, z).skin(MAT.borracha); for (const s of [-1, 1]) b.box(t * 1.04, h * 1.02, w * 0.05, 0x33231a, x, y, z + s * w * 0.27);
  return b.skin(MAT.couro).pipe([[x, y + h / 2, z - w * 0.12], [x, y + h / 2 + w * 0.09, z - w * 0.08], [x, y + h / 2 + w * 0.09, z + w * 0.08], [x, y + h / 2, z + w * 0.12]], w * 0.022, 0x2a1d15, 5).skin();
}
/** Ovelha de cara preta: 1 m de comprimento, corpo de barril, lã em mechas curtas, pernas finas. */
export function sheep(bag) {
  return bag.inside(0, 0, 0, 0, K, b => {
    const wool = [0xc9c0aa, 0xbdb39c, 0xd2cab5], dark = 0x2c2825, r = rng(5);
    b.skin(MAT.folha).egg(0.23, 0.24, 0.44, wool[0], 0, 0.6, 0, 0, 0, 0, 2).egg(0.15, 0.17, 0.2, wool[1], 0, 0.72, 0.4, -0.7, 0, 0, 1);
    for (let i = 0; i < 34; i++) { const h = 1 - i / 34 * 1.7, a = i * 2.4, q = Math.sqrt(Math.max(0, 1 - h * h)); b.egg(0.07 + r() * 0.025, 0.06, 0.08, wool[i % 3], Math.cos(a) * q * 0.21, 0.6 + h * 0.21, Math.sin(a) * q * 0.41, r(), r() * 3, 0, 0); }
    b.skin(MAT.couro).egg(0.065, 0.08, 0.14, dark, 0, 0.84, 0.6, 0.6, 0, 0, 1); for (const s of [-1, 1]) b.egg(0.07, 0.016, 0.03, dark, s * 0.1, 0.89, 0.53, 0, 0, s * -0.3, 0);
    for (const s of [-1, 1]) for (const z of [-0.29, 0.27]) b.rod([s * 0.12, 0.44, z], [s * 0.12, 0.2, z + 0.015], 0.045, 0.026, dark, 7, 1).rod([s * 0.12, 0.2, z + 0.015], [s * 0.12, 0.02, z], 0.026, 0.028, dark, 7, 1);
    b.skin();
  });
}
