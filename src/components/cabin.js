// Interior da cabine de uma locomotiva a vapor antiga. Mesmas medidas de locomotive.js: frente em +z, y = 0 no topo do trilho.
// Só o que existia na época: manômetros, visores de nível, regulador, alavanca de reversão, freio de mão, lampião a óleo.
// Nada de velocímetro, luz elétrica ou botões. Só é montado quando alguém entra.
import * as T from '../../vendor/three.min.js';
import { rng } from '../engine/geo.js';
import { FINISH } from '../engine/enamel.js';
import { art } from '../art/catalog.js';
import { lightUniforms } from '../engine/daylight.js';
import { BLACK, STEEL, BRASS, P2 } from './train-parts.js';
import { face, frame, trace, number, rivets, turned } from './ornaments.js';

const { Bag, enamel, sheltered, locoBody } = art;

const { tinta: PAINT, metal: METAL, fosco: MATTE, madeira: WOOD } = FINISH;
const COPPER = 0xb87333, IRON = 0x3a3a40, OAK = 0x8a5f3a, WALNUT = 0x5f3c25, CREAM = 0xe9dcbc, LEATHER = 0x5a2f22, RED = 0xa82a22, FLOOR = 1.21, FRONT = -1.2, BACK = -1.38; // BACK: face da caldeira
const inner = sheltered(enamel, 0.72), outer = sheltered(enamel, 1);
const once = make => { let g; return () => g ??= make(); };

// ---------- Mostradores. O ponteiro vai de -SWEEP (zero) a +SWEEP (fim da escala)
const SWEEP = 2.25;
/** steps marcas grandes; os números, se houver, são values; danger = fração onde começa a faixa vermelha. */
function dial(b, x, y, z, r, { steps, values, danger }) {
  b.skin(METAL).cyl(r * 1.16, r * 1.16, 0.07, 28, BRASS, x, y, z + 0.02, P2).add(new T.TorusGeometry(r * 1.07, r * 0.09, 6, 28), 0xf3cf6a, x, y, z - 0.018);
  b.skin(MATTE).cyl(r, r, 0.012, 28, 0xf4ecd8, x, y, z - 0.012, P2);
  const f = face(x, y, z - 0.01, 'back'), at = (a, q) => [Math.sin(a) * q * r, Math.cos(a) * q * r];
  for (let i = 0; i <= steps * 2; i++) { const a = -SWEEP + 2 * SWEEP * i / (steps * 2); trace(b, f, [at(a, i % 2 ? 0.84 : 0.76), at(a, 0.93)], r * (i % 2 ? 0.02 : 0.045), 0x26221e); }
  if (danger) trace(b, f, Array.from({ length: 9 }, (_, i) => at(-SWEEP + 2 * SWEEP * (danger + (1 - danger) * i / 8), 0.7)), r * 0.07, RED);
  values?.forEach((v, i) => { const [u, w] = at(-SWEEP + 2 * SWEEP * i / (values.length - 1), 0.55); number(b, { ...f, o: [f.o[0] - u, f.o[1] + w, f.o[2]] }, v, r * 0.19, 0x26221e); });
}
const needle = r => new Bag().skin(MATTE).box(r * 0.07, r * 0.86, 0.006, 0x1d1a18, 0, r * 0.31, 0).skin(METAL).cyl(r * 0.1, r * 0.1, 0.014, 12, BRASS, 0, 0, 0, P2).geometry();
/** Registro com volante. */
function valve(b, x, y, z, r = 0.05, hex = RED) {
  b.skin(METAL).cyl(0.012, 0.012, 0.09, 6, STEEL, x, y, z + 0.04, P2).skin(PAINT).add(new T.TorusGeometry(r, r * 0.2, 6, 16), hex, x, y, z);
  for (let i = 0; i < 3; i++) b.box(r * 1.9, r * 0.22, r * 0.22, hex, x, y, z, 0, 0, i * Math.PI / 3);
}
/** Cano por uma lista de pontos, com cotovelos. */
function pipe(b, hex, r, ...pts) {
  const a = new T.Vector3(), c = new T.Vector3();
  const curve = new T.CurvePath();
  for (let i = 0; i < pts.length - 1; i++) curve.add(new T.LineCurve3(a.fromArray(pts[i]).clone(), c.fromArray(pts[i + 1]).clone()));
  for (const { v1, v2 } of curve.curves) { const g = new T.TubeGeometry(new T.LineCurve3(v1, v2), 1, r, 8); b.add(g, hex); }
  for (const p of pts) b.ball(r * 1.25, hex, ...p, 1);
}
/** Monte de carvão. */
function coal(b, r, n, [x, y, z], [w, h, d], size = 0.09) {
  b.skin(MATTE);
  const lump = new T.IcosahedronGeometry(1, 0);
  for (let i = 0; i < n; i++) {
    const u = r() * 2 - 1, v = r() * 2 - 1, k = size * (0.6 + r() * 0.8), g = lump.clone().scale(k, k * (0.65 + r() * 0.35), k * (0.7 + r() * 0.4));
    b.add(g, [0x34343c, 0x45454e, 0x565660][i % 3], x + u * w, y + h * (1 - u * u * 0.8) * (1 - v * v * 0.5) * (0.35 + r() * 0.65), z + v * d, r() * 3, r() * 3, r() * 3);
  }
}

function interior(spec) {
  const b = new Bag(), r = rng(31 + spec.number), z0 = -2.75;
  // ---------- Piso de tábuas, com chapa de ferro diante da fornalha
  for (let i = 0; i < 9; i++) b.skin(WOOD).box(0.214, 0.03, 1.55, [0x7a573a, 0x6e4d33, 0x80603f][i % 3], -0.88 + i * 0.22, FLOOR + 0.01, -1.97);
  b.skin(METAL).box(0.9, 0.012, 0.5, 0x55565c, 0, FLOOR + 0.032, -1.62);
  for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) b.box(0.07, 0.008, 0.014, 0x7a7b82, -0.36 + i * 0.12, FLOOR + 0.041, -1.8 + j * 0.12, 0, i % 2 === j % 2 ? 0.7 : -0.7);

  // ---------- Laterais: lambris de madeira, corrimão e apoio de couro na janela
  for (const s of [-1, 1]) {
    b.skin(WOOD);
    for (let i = 0; i < 10; i++) b.box(0.02, 1.08, 0.156, i % 2 ? WALNUT : 0x67432a, s * 0.985, 1.76, -2.64 + i * 0.154);
    b.box(0.04, 0.09, 1.56, OAK, s * 0.975, 1.27, -1.95).box(0.05, 0.05, 1.56, OAK, s * 0.97, 2.26, -1.95);
    b.skin(MATTE).box(0.17, 0.07, 1.2, LEATHER, s * 1.0, 2.37, -1.95).skin(METAL);
    for (let i = 0; i < 9; i++) b.ball(0.012, BRASS, s * 0.915, 2.36, -2.5 + i * 0.137, 0);
    b.skin(WOOD).box(0.06, 0.08, 1.4, OAK, s * 0.97, 3.2, -1.95);
    b.skin(METAL).cyl(0.016, 0.016, 0.86, 8, BRASS, s * 0.9, 2.82, -1.27).cyl(0.016, 0.016, 0.86, 8, BRASS, s * 0.9, 2.82, -2.64);
    // Banco de madeira com almofada
    b.skin(WOOD).box(0.34, 0.05, 0.42, OAK, s * 0.79, 1.68, -2.3).box(0.05, 0.45, 0.05, WALNUT, s * 0.66, 1.45, -2.13).box(0.05, 0.45, 0.05, WALNUT, s * 0.66, 1.45, -2.47);
    b.skin(MATTE).box(0.31, 0.06, 0.38, LEATHER, s * 0.79, 1.73, -2.3);
  }
  // ---------- Teto de ripas claras com três cavernas
  for (let i = 0; i < 11; i++) b.skin(WOOD).box(0.178, 0.02, 1.74, i % 2 ? CREAM : 0xdfd0ad, -0.92 + i * 0.184, 3.235, -1.95);
  for (const z of [-1.3, -1.95, -2.6]) b.box(1.98, 0.06, 0.07, OAK, 0, 3.2, z);

  // ---------- Parede da frente, com duas janelas de latão
  b.skin(PAINT).box(2.04, 1.24, 0.05, spec.color, 0, 1.83, FRONT + 0.02).box(0.56, 0.8, 0.05, spec.color, 0, 2.85, FRONT + 0.02).box(2.04, 0.12, 0.05, spec.color, 0, 3.19, FRONT + 0.02);
  for (const s of [-1, 1]) {
    b.box(0.08, 0.7, 0.05, spec.color, s * 0.98, 2.8, FRONT + 0.02).skin(METAL);
    const x = s * 0.61, w = 0.66, y0 = 2.45, y1 = 3.13;
    b.box(w, 0.035, 0.09, BRASS, x, y0, FRONT + 0.01).box(w, 0.035, 0.09, BRASS, x, y1, FRONT + 0.01).box(0.035, y1 - y0, 0.09, BRASS, x - w / 2, (y0 + y1) / 2, FRONT + 0.01).box(0.035, y1 - y0, 0.09, BRASS, x + w / 2, (y0 + y1) / 2, FRONT + 0.01);
    b.cyl(0.014, 0.014, 0.05, 6, STEEL, x + s * 0.2, y0 + 0.03, FRONT - 0.04, 0, 0, P2).skin(PAINT);
  }

  // ---------- Fundo da caldeira: ferro escuro, rebites, cinta de latão
  b.skin(MATTE).add(turned([[0.72, 0], [0.72, 0.06], [0.68, 0.13], [0.6, 0.165], [0.01, 0.18]], 36).rotateX(-P2), 0x5a5b64, 0, 1.94, FRONT);
  b.skin(METAL).add(new T.TorusGeometry(0.725, 0.022, 6, 40), BRASS, 0, 1.94, FRONT - 0.03);
  for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2; b.ball(0.017, 0x8a8b94, Math.cos(a) * 0.645, 1.94 + Math.sin(a) * 0.645, FRONT - 0.15, 0); }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) b.ball(0.02, 0x8a8b94, -0.45 + i * 0.3, 1.36 + j * 0.99 - (i % 3 ? 0 : -0.08), BACK - 0.002, 0);

  // Boca da fornalha: aro, trilhos e duas portas de correr entreabertas
  b.skin(MATTE).add(new T.TorusGeometry(0.19, 0.035, 8, 28).scale(1.15, 0.85, 1), 0x7a7b84, 0, 1.63, BACK - 0.01);
  for (const y of [1.43, 1.83]) b.skin(METAL).box(0.86, 0.03, 0.035, 0x6a6b72, 0, y, BACK - 0.04);
  for (const s of [-1, 1]) {
    b.skin(MATTE).box(0.22, 0.37, 0.028, 0x6a6b74, s * 0.235, 1.63, BACK - 0.045);
    rivets(b, 0x6a6b72, [s * 0.32, 1.48, BACK - 0.06], [s * 0.32, 1.78, BACK - 0.06], 5, 0.014);
    b.skin(METAL).cyl(0.014, 0.014, 0.15, 6, STEEL, s * 0.18, 1.63, BACK - 0.085).cyl(0.01, 0.01, 0.04, 6, STEEL, s * 0.18, 1.69, BACK - 0.065, P2).cyl(0.01, 0.01, 0.04, 6, STEEL, s * 0.18, 1.57, BACK - 0.065, P2);
  }
  b.box(0.5, 0.025, 0.13, 0x55565c, 0, 1.4, BACK - 0.07); // soleira

  // Prateleira quente: almotolia, bule e caneca
  b.skin(METAL).box(0.46, 0.018, 0.14, BRASS, 0, 2.03, BACK - 0.06).box(0.46, 0.035, 0.008, BRASS, 0, 2.05, BACK - 0.13);
  b.add(turned([[0.045, 0], [0.047, 0.07], [0.012, 0.11], [0.01, 0.13]], 14), COPPER, -0.14, 2.04, BACK - 0.06).cyl(0.004, 0.007, 0.16, 6, COPPER, -0.2, 2.2, BACK - 0.06, 0, 0, 0.6);
  b.skin(PAINT).add(turned([[0.042, 0], [0.05, 0.03], [0.042, 0.075], [0.028, 0.09], [0.008, 0.105]], 14), 0x35578a, 0.03, 2.04, BACK - 0.06).add(new T.TorusGeometry(0.03, 0.006, 5, 12), 0x35578a, 0.085, 2.085, BACK - 0.06);
  b.cyl(0.027, 0.025, 0.055, 12, 0xf2ead8, 0.15, 2.067, BACK - 0.07).add(new T.TorusGeometry(0.018, 0.005, 5, 10), 0xf2ead8, 0.182, 2.067, BACK - 0.07);

  // Visores de nível: tubo de vidro entre dois registros, com fundo listrado
  for (const s of [-1, 1]) {
    const x = s * 0.36;
    b.skin(MATTE).box(0.07, 0.27, 0.006, 0xf4ecd8, x, 2.24, BACK - 0.005);
    for (let i = 0; i < 6; i++) b.box(0.085, 0.012, 0.008, 0x26221e, x, 2.13 + i * 0.045, BACK - 0.006, 0, 0, 0.6);
    b.skin(METAL);
    for (const y of [2.08, 2.4]) b.cyl(0.026, 0.026, 0.05, 10, BRASS, x, y, BACK - 0.05).cyl(0.014, 0.014, 0.07, 8, BRASS, x, y, BACK - 0.02, P2).box(0.07, 0.012, 0.014, BRASS, x - s * 0.045, y, BACK - 0.055).ball(0.012, RED, x - s * 0.08, y, BACK - 0.055, 0);
  }

  // Regulador: quadrante dentado (a alavanca se mexe, ver createCabin)
  b.add(new T.TorusGeometry(0.26, 0.011, 5, 24, 1.5).rotateZ(Math.PI - 0.55), 0x8a8b92, 0, 2.3, BACK - 0.03).cyl(0.045, 0.055, 0.07, 14, BRASS, 0, 2.3, BACK - 0.03, P2);

  // Fonte de vapor com registros e os canos que saem dela
  b.skin(METAL).cyl(0.034, 0.034, 0.5, 12, BRASS, 0, 2.53, FRONT - 0.08, 0, 0, P2).ball(0.042, BRASS, -0.25, 2.53, FRONT - 0.08, 1).ball(0.042, BRASS, 0.25, 2.53, FRONT - 0.08, 1);
  for (const [x, hex] of [[-0.18, RED], [-0.06, 0x2d5e46], [0.06, RED], [0.18, 0x2f4f86]]) valve(b, x, 2.53, FRONT - 0.18, 0.042, hex);
  b.skin(METAL);
  pipe(b, COPPER, 0.013, [0, 2.53, FRONT - 0.05], [0, 2.74, FRONT - 0.05]);
  for (const s of [-1, 1]) {
    pipe(b, COPPER, 0.017, [s * 0.25, 2.53, FRONT - 0.08], [s * 0.285, 2.41, FRONT - 0.08], [s * 0.86, 2.41, FRONT - 0.08], [s * 0.86, 1.3, FRONT - 0.08]);
    pipe(b, COPPER, 0.011, [s * 0.15, 2.7, FRONT - 0.04], [s * 0.27, 2.62, FRONT - 0.04], [s * 0.27, 3.17, FRONT - 0.04], [s * 0.93, 3.17, FRONT - 0.04]);
    // Injetor de água, embaixo de cada lado
    b.cyl(0.05, 0.05, 0.24, 12, BRASS, s * 0.86, 1.6, FRONT - 0.09).cyl(0.065, 0.065, 0.03, 12, BRASS, s * 0.86, 1.5, FRONT - 0.09).cyl(0.065, 0.065, 0.03, 12, BRASS, s * 0.86, 1.7, FRONT - 0.09);
    valve(b, s * 0.8, 1.86, FRONT - 0.17, 0.055, s > 0 ? 0x2f4f86 : RED); b.skin(METAL);
  }

  // Manômetros
  dial(b, 0, 2.94, FRONT - 0.05, 0.14, { steps: 6, values: [0, 2, 4, 6, 8, 10, 12], danger: 0.84 });
  dial(b, -0.145, 2.7, FRONT - 0.05, 0.066, { steps: 5 }); dial(b, 0.145, 2.7, FRONT - 0.05, 0.066, { steps: 5, danger: 0.8 });
  // Lamparina que ilumina os mostradores, e a placa com o número
  b.skin(METAL).box(0.02, 0.02, 0.17, BRASS, 0, 3.165, FRONT - 0.08).cyl(0.03, 0.055, 0.04, 12, BRASS, 0, 3.145, FRONT - 0.17);
  b.skin(METAL).box(0.26, 0.09, 0.012, BRASS, -0.61, 3.19, FRONT - 0.012); number(b.skin(PAINT), face(-0.61, 3.19, FRONT - 0.02, 'back'), spec.number, 0.06, 0x26221e);

  // ---------- Lado direito (maquinista, x negativo): setor da alavanca de reversão e a torneira do freio
  b.skin(METAL).add(new T.TorusGeometry(0.62, 0.016, 5, 20, 1.0).rotateZ(P2 - 0.5).rotateY(P2), 0x8a8b92, -0.7, 1.26, -1.62);
  for (let i = 0; i < 13; i++) { const a = -0.45 + i * 0.075; b.box(0.03, 0.022, 0.014, 0xb9bec2, -0.7, 1.26 + Math.cos(a) * 0.637, -1.62 + Math.sin(a) * 0.637, a); }
  b.box(0.1, 0.1, 0.3, IRON, -0.7, FLOOR + 0.06, -1.62);
  b.cyl(0.04, 0.05, 0.12, 14, BRASS, -0.6, 2.34, FRONT - 0.13).cyl(0.055, 0.055, 0.02, 14, 0xf3cf6a, -0.6, 2.41, FRONT - 0.13);
  pipe(b, COPPER, 0.014, [-0.6, 2.28, FRONT - 0.13], [-0.6, 2.12, FRONT - 0.13], [-0.74, 2.0, FRONT - 0.05], [-0.74, 1.3, FRONT - 0.05]);
  // ---------- Lado esquerdo (foguista): coluna do freio de mão
  b.skin(PAINT).cyl(0.035, 0.05, 0.8, 12, BLACK, 0.72, FLOOR + 0.4, -1.6).skin(METAL).cyl(0.06, 0.045, 0.06, 14, BRASS, 0.72, FLOOR + 0.82, -1.6).cyl(0.012, 0.012, 0.12, 6, STEEL, 0.72, FLOOR + 0.9, -1.6);
  b.box(0.3, 0.022, 0.03, STEEL, 0.72, FLOOR + 0.95, -1.6, 0, 0.5).skin(WOOD).cyl(0.02, 0.024, 0.11, 10, OAK, 0.6, FLOOR + 1.01, -1.533);

  // ---------- Ferramentas: ferros da fornalha na parede, pá, balde
  for (let i = 0; i < 3; i++) b.skin(METAL).cyl(0.011, 0.011, 1.25, 6, 0x6a6b72, 0.955, 2.0 + i * 0.06, -1.98, P2);
  b.box(0.012, 0.09, 0.02, 0x6a6b72, 0.955, 1.97, -1.36).add(new T.TorusGeometry(0.03, 0.009, 5, 10).rotateY(P2), 0x6a6b72, 0.955, 2.12, -2.63);
  b.inside(0.44, FLOOR + 0.03, -2.42, 0.25, 1, q => {
    q.tilted(0, 0, 0, -0.16).skin(WOOD).cyl(0.017, 0.017, 0.72, 8, OAK, 0, 0.66, 0).box(0.14, 0.025, 0.03, OAK, 0, 1.02, 0);
    q.skin(METAL).box(0.2, 0.26, 0.012, 0x7d7f86, 0, 0.16, 0).box(0.012, 0.24, 0.05, 0x7d7f86, -0.1, 0.17, 0.02).box(0.012, 0.24, 0.05, 0x7d7f86, 0.1, 0.17, 0.02);
  });
  b.skin(METAL).add(turned([[0.075, 0], [0.105, 0.2], [0.112, 0.2]], 16), 0x8d9096, -0.42, FLOOR + 0.03, -2.42).add(new T.TorusGeometry(0.1, 0.006, 5, 14, Math.PI), 0x6a6b72, -0.42, FLOOR + 0.23, -2.42);
  coal(b, r, 9, [-0.42, FLOOR + 0.16, -2.42], [0.06, 0.05, 0.06], 0.035);

  // Suporte do lampião
  b.skin(METAL).cyl(0.006, 0.006, 0.1, 5, IRON, 0.74, 3.13, -2.5);

  // ---------- Fundo: carvoeira na própria locomotiva, ou passagem para o tênder
  if (spec.tender) {
    for (const s of [-1, 1]) {
      b.skin(PAINT).box(0.5, 0.9, 0.045, spec.color, s * 0.77, 1.66, z0 + 0.02);
      frame(b.skin(METAL), face(s * 0.77, 1.66, z0 + 0.05, 'front'), 0.4, 0.76, BRASS, { r: 0.05, line: 0.014 });
      b.cyl(0.018, 0.018, 1.05, 8, BRASS, s * 0.5, 2.6, z0 + 0.02);
    }
    b.skin(METAL).box(1.0, 0.025, 1.0, 0x5d5e65, 0, FLOOR + 0.005, z0 - 0.42); // chapa de passagem
    for (let i = 0; i < 6; i++) b.box(0.9, 0.008, 0.02, 0x7a7b82, 0, FLOOR + 0.02, z0 - 0.08 - i * 0.14);
  } else {
    const z = -2.6;
    // Parede de chapa com a boca em arco, o carvão escorrendo por ela e o monte em cima
    b.skin(PAINT).box(0.62, 1.0, 0.03, spec.color, -0.67, 1.72, z).box(0.62, 1.0, 0.03, spec.color, 0.67, 1.72, z).box(0.74, 0.34, 0.03, spec.color, 0, 2.05, z).skin(MATTE).box(0.74, 0.68, 0.02, 0x101013, 0, 1.54, z + 0.05 - 0.035);
    b.skin(METAL).box(1.96, 0.04, 0.05, BRASS, 0, 2.23, z + 0.01).box(0.035, 0.68, 0.04, BRASS, -0.37, 1.54, z + 0.02).box(0.035, 0.68, 0.04, BRASS, 0.37, 1.54, z + 0.02).box(0.77, 0.035, 0.04, BRASS, 0, 1.885, z + 0.02);
    for (const s of [-1, 1]) rivets(b, 0xc9a45a, [s * 0.44, 1.3, z + 0.025], [s * 0.44, 2.16, z + 0.025], 9, 0.013);
    coal(b, r, 70, [0, FLOOR + 0.02, z + 0.1], [0.33, 0.52, 0.12], 0.06);
    coal(b, r, 130, [0, 2.0, z - 0.17], [0.9, 0.42, 0.17], 0.085);
    b.skin(PAINT).box(2.0, 0.5, 0.03, BLACK, 0, 2.1, -2.9); // chapa que segura o monte por trás
  }
  coal(b, r, 12, [0.05, FLOOR + 0.03, -2.25], [0.4, 0.02, 0.16], 0.022); // farelo no chão
  return b.geometry();
}

/** Frente do tênder vista da cabine: boca do carvão, pá e caixas de ferramentas. */
function tenderFront(spec) {
  const b = new Bag(), r = rng(8), z = 1.71;
  b.skin(MATTE).box(0.86, 0.72, 0.02, 0x101013, 0, 1.58, z).skin(METAL);
  for (const s of [-1, 1]) b.box(0.04, 0.74, 0.05, BRASS, s * 0.44, 1.58, z + 0.01).skin(WOOD).box(0.42, 0.42, 0.2, OAK, s * 0.74, 1.42, z + 0.1).skin(METAL).box(0.05, 0.07, 0.02, BRASS, s * 0.74, 1.56, z + 0.21);
  b.box(0.92, 0.04, 0.05, BRASS, 0, 1.96, z + 0.01).box(0.8, 0.03, 0.4, 0x5d5e65, 0, 1.16, z + 0.19);
  coal(b, r, 120, [0, 1.14, z + 0.12], [0.36, 0.6, 0.15], 0.08);
  coal(b, r, 150, [0, 2.3, 0.85], [0.82, 0.5, 0.62], 0.13);
  b.skin(PAINT).box(2.0, 0.3, 0.05, spec.color, 0, 2.42, z - 0.02).skin(METAL).box(2.04, 0.04, 0.07, BRASS, 0, 2.58, z - 0.02);
  return b.geometry();
}

// ---------- Peças que se mexem: iguais em todas as cabines
const regulator = once(() => new Bag().skin(METAL).box(0.36, 0.03, 0.022, 0xc9ced2, -0.15, 0, 0).cyl(0.03, 0.03, 0.05, 12, BRASS, 0, 0, 0, P2).skin(PAINT).cyl(0.018, 0.022, 0.13, 10, RED, -0.35, 0, -0.02, 0, 0, P2).geometry());
const reverser = once(() => new Bag().skin(METAL).box(0.022, 0.98, 0.045, 0xc9ced2, 0, 0.49, 0).box(0.012, 0.3, 0.014, STEEL, 0, 0.85, -0.045).cyl(0.04, 0.04, 0.05, 12, BRASS, 0, 0, 0, 0, 0, P2).skin(WOOD).cyl(0.02, 0.024, 0.15, 10, OAK, 0, 1.04, 0).geometry());
const brake = once(() => new Bag().skin(METAL).box(0.02, 0.018, 0.2, BRASS, 0, 0, -0.09).skin(WOOD).ball(0.028, WALNUT, 0, 0.012, -0.2, 2).geometry());
const cord = once(() => new Bag().skin(MATTE).cyl(0.005, 0.005, 0.26, 5, 0xc9b27c, 0, -0.13, 0).skin(WOOD).cyl(0.014, 0.014, 0.1, 10, OAK, 0, -0.27, 0, 0, 0, P2).geometry());
const lantern = once(() => {
  const b = new Bag().skin(METAL).add(new T.TorusGeometry(0.035, 0.005, 5, 14), IRON, 0, -0.03, 0).cyl(0.02, 0.05, 0.05, 12, BRASS, 0, -0.09, 0).cyl(0.055, 0.06, 0.04, 14, BRASS, 0, -0.27, 0);
  for (let i = 0; i < 4; i++) { const a = i * P2 + 0.78; b.cyl(0.004, 0.004, 0.15, 5, BRASS, Math.cos(a) * 0.05, -0.18, Math.sin(a) * 0.05); }
  return b.geometry();
});
const water = once(() => new Bag().skin(PAINT).cyl(0.011, 0.011, 1, 8, 0x3f8fb0, 0, 0.5, 0).geometry());
const big = once(() => needle(0.14)), small = once(() => needle(0.066));

const flameMaterial = () => new T.ShaderMaterial({
  uniforms: { uT: { value: 0 }, uHeat: { value: 1 } },
  vertexShader: 'varying vec2 vAt; void main() { vAt = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 vAt; uniform float uT, uHeat;
    float wave(vec2 p) { return .5 + .25 * sin(p.x * 23. + sin(p.y * 17. - uT * 6.)) + .25 * sin(p.x * 41. - p.y * 9. + uT * 4.3 + sin(p.y * 31. - uT * 9.)); }
    void main() {
      float up = (vAt.y + .16) / .32, n = wave(vAt + vec2(0., -uT * .12)), hot = clamp(1.25 - up * .95 + (n - .5) * .9, 0., 1.);
      gl_FragColor = vec4(mix(vec3(.5, .05, .01), mix(vec3(1.4, .42, .06), vec3(1.7, 1.15, .5), smoothstep(.55, 1., hot)), smoothstep(.05, .6, hot)) * uHeat, 1.);
      #include <tonemapping_fragment>
    }`,
});

/** Interior do trem spec, preso aos modelos dele: [locomotiva, tênder ou vagão, ...]. */
export function createCabin(spec, [loco, next]) {
  const root = new T.Group(), movers = [];
  const put = (geometry, material, [x, y, z], parent = root, shadow = true) => {
    const m = new T.Mesh(geometry, material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = shadow;
    m.frustumCulled = false; // sempre em volta de quem olha
    parent.add(m); movers.push(m);
    return m;
  };
  const { width, tender } = art.cabin;
  put(locoBody(spec, true), outer, [0, 0, 0]).scale.x = 1 / width; // o casco já está na medida certa
  root.scale.x = width;
  put(interior(spec), inner, [0, 0, 0]);
  const lever = put(regulator(), inner, [0, 2.3, BACK - 0.075]), bar = put(reverser(), inner, [-0.7, 1.28, -1.62]), tap = put(brake(), inner, [-0.6, 2.43, FRONT - 0.13]), pull = put(cord(), inner, [-0.42, 3.17, -1.75]);
  const lamp = put(lantern(), inner, [0.74, 3.1, -2.5]);
  const steam = put(big(), inner, [0, 2.94, FRONT - 0.078], root, false), vacuum = put(small(), inner, [-0.145, 2.7, FRONT - 0.078], root, false), chest = put(small(), inner, [0.145, 2.7, FRONT - 0.078], root, false);
  const levels = [-1, 1].map(s => put(water(), inner, [s * 0.36, 2.1, BACK - 0.05], root, false));
  const flame = put(new T.CircleGeometry(0.19, 28).rotateY(Math.PI).scale(1.12, 0.85, 1), flameMaterial(), [0, 1.63, BACK - 0.012], root, false);
  const wick = new T.MeshBasicMaterial();
  put(new T.SphereGeometry(0.03, 12, 8).scale(1, 1.6, 1), wick, [0, -0.18, 0], lamp, false); put(new T.SphereGeometry(0.022, 10, 6), wick, [0, 3.12, FRONT - 0.17], root, false);
  const front = spec.tender && next ? put(tenderFront(spec), inner, [0, 0, tender], next.object) : null;
  loco.object.add(root);

  let open = 0, slow = 0, bars = 9.4, last = 0, tilt = 0;
  const { uGlow, uNight } = lightUniforms, hearth = new T.Vector3(), lit = new T.Vector3();
  return {
    show(on) {
      root.visible = on;
      if (front) front.visible = on;
      loco.body.visible = !on;
      loco.object.updateMatrixWorld(true); next?.object.updateMatrixWorld(true);
    },
    /** t = trem da simulação. Os instrumentos mostram o que ele está fazendo. */
    update(dt, time, t) {
      const pull1 = dt > 0 ? (t.v - last) / dt : 0, k = 1 - Math.exp(-dt * 3);
      last = t.v;
      tilt += (Math.max(-3, Math.min(3, pull1)) - tilt) * k;
      const braking = tilt < -0.25 || t.v < 0.05, driving = !braking && t.go;
      open += ((driving ? 0.25 + t.throttle * 0.75 : 0) - open) * k;
      slow += ((braking ? 1 : 0) - slow) * k;
      bars += (9.8 - open * 1.3 + Math.sin(time * 0.11) * 0.35 - bars) * (1 - Math.exp(-dt * 0.4));
      const buzz = Math.min(1, t.v / 4), sway = Math.sin(t.odo * 0.9) * 0.05 * buzz;
      lever.rotation.z = -0.35 + open * 1.0;
      bar.rotation.x = 0.36 - Math.min(1, t.v / 7) * 0.24;
      tap.rotation.y = 0.5 - slow * 1.15;
      pull.rotation.set(-tilt * 0.06 + sway * 0.6, 0, sway * 1.6);
      lamp.rotation.set(-tilt * 0.07 + sway * 0.5, 0, sway * 1.4);
      const at = f => -SWEEP + 2 * SWEEP * f;
      steam.rotation.z = at(bars / 12) + Math.sin(time * 31) * 0.006 * buzz;
      vacuum.rotation.z = at(0.82 - slow * 0.6);
      chest.rotation.z = at(open * 0.78 + Math.abs(Math.sin(t.odo * 3.2)) * 0.05 * open);
      for (let i = 0; i < 2; i++) levels[i].scale.y = 0.17 + tilt * 0.012 + Math.sin(time * 2.6 + i) * 0.004 * buzz + Math.sin(time * 0.07) * 0.015;
      const flicker = 0.86 + 0.09 * Math.sin(time * 9.1) + 0.05 * Math.sin(time * 23.7 + 1) + 0.03 * Math.sin(time * 41), heat = 0.8 + open * 0.3;
      flame.material.uniforms.uT.value = time; flame.material.uniforms.uHeat.value = heat * flicker * 1.1;
      const dark = Math.max(uNight.value, lightUniforms.uShade.value * 0.8);
      wick.color.setRGB(0.55 + dark * 1.6, 0.45 + dark * 0.95, 0.3 + dark * 0.35);
      loco.object.updateMatrixWorld(true);
      hearth.set(0, 1.66, BACK - 0.3).applyMatrix4(loco.object.matrixWorld);
      lit.set(0.1, 3.0, FRONT - 0.42).applyMatrix4(loco.object.matrixWorld);
      uGlow.value[0].set(hearth.x, hearth.y, hearth.z, 0.34 * heat * flicker);
      uGlow.value[1].set(lit.x, lit.y, lit.z, 0.2 * dark * (0.96 + 0.04 * Math.sin(time * 7)));
    },
  };
}
