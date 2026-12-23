// Estação de vila de ramal, cerca de 1910, em metros: tijolo com cantos de pedra, ardósia, marquise com lambrequim,
// plataforma a 91 cm do trilho com borda de laje. E o pátio, com armazém, carvoeiras e guindaste de manivela.
import * as T from '../../../../vendor/three.min.js';
import { rng, ring } from '../../../engine/geo.js';
import { figure, suitcase } from './figures.js';
import { K } from '../scale.js';
import { MAT, P2, S, STONE, SLATE, IRON, WHITE, TRIM, OAK, vary, block, wall, sash, door, roof, chimney, paling, leaves, bench, crate, barrel, gasLamp, plate, polygon } from './building.js';

const BRICK = 0x7d4c3b, EDGE = 1.62, RAIL = 0.42 / K, FLOOR = RAIL + 0.915, BACK = 6.9, SIGN = { at: 11.2, out: 6.0, y: FLOOR + 2.05 };
const metresOf = (b, draw) => { b.inside(0, 0, 0, 0, K, draw); b.skin(); };

function clock(b, x, y, z, r) {
  b.skin(MAT.ferro).turn([[r * 1.16, -0.05], [r * 1.18, 0.05], [r * 1.05, 0.09], [r, 0.06]], 32, IRON, x, y, z, { rx: P2 }).skin(MAT.figura).cyl(r, r, 0.05, 32, 0xd8d4c6, x, y, z + 0.03, P2);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, q = i % 3 ? 0.13 : 0.22; b.box(r * 0.045, r * q, 0.008, 0x1b1b1b, x + Math.sin(a) * r * (0.92 - q / 2), y + Math.cos(a) * r * (0.92 - q / 2), z + 0.06, 0, 0, -a); }
  for (const [a, l, w] of [[-0.96, 0.5, 0.075], [1.05, 0.78, 0.05]]) b.box(r * w, r * l, 0.01, 0x1b1b1b, x + Math.sin(a) * r * l * 0.42, y + Math.cos(a) * r * l * 0.42, z + 0.07, 0, 0, -a);
}
/** Marquise: colunas de ferro fundido, vigas curvas, cobertura de zinco e o lambrequim recortado. ao longo de x, apoio em z = 0. */
function canopy(b, len, out, y) {
  const n = Math.round(len / 3.2);
  b.skin(MAT.gasta).box(len, 0.05, out + 0.1, 0x5e6162, 0, y + 0.32, out / 2, 0.09); for (let i = 0; i <= len / 0.6; i++) b.box(0.035, 0.05, out + 0.1, 0x5e6162, -len / 2 + i * 0.6, y + 0.36, out / 2, 0.09);
  b.skin(MAT.madeira).box(len, 0.03, out, 0xb9b3a2, 0, y + 0.27, out / 2, 0.09);
  const cut = new T.Shape(), w = 0.16, m = Math.round(len / w); cut.moveTo(-len / 2, 0.24); cut.lineTo(-len / 2, 0);
  for (let i = 0; i < m; i++) { const x = -len / 2 + i * len / m, q = len / m; cut.lineTo(x + q * 0.12, 0); cut.lineTo(x + q * 0.5, -0.1); cut.lineTo(x + q * 0.88, 0); cut.lineTo(x + q, 0); }
  cut.lineTo(len / 2, 0.24); b.skin(MAT.gasta).add(plate(cut, 0.025, 0), WHITE, 0, y - 0.02, out).box(len, 0.06, 0.09, TRIM, 0, y + 0.23, out);
  for (let i = 0; i <= n; i++) {
    const x = -len / 2 + 0.25 + i * (len - 0.5) / n, z = out - 0.55;
    b.skin(MAT.ferro).turn([[0.15, 0], [0.15, 0.1], [0.11, 0.14], [0.1, 0.6], [0.075, 0.66], [0.06, 0.72], [0.052, y - 0.42], [0.075, y - 0.4], [0.06, y - 0.36], [0.1, y - 0.24], [0.1, y - 0.2]], 14, TRIM, x, 0, z).box(0.07, 0.13, out, TRIM, x, y + 0.18, out / 2, 0.09);
    for (const q of S) b.add(ring(0.55, 0.022, P2, 9), TRIM, x, y - 0.42, z + q * 0.58, 0, q * P2, 0).add(ring(0.55, 0.022, P2, 9), TRIM, x + q * 0.58, y - 0.42, z, 0, q > 0 ? Math.PI : 0, 0);
    for (const q of S) b.add(ring(0.13, 0.014, Math.PI * 2, 14), TRIM, x, y - 0.12, z + q * 0.2, 0, P2);
    if (i < n) { const c = x + (len - 0.5) / n / 2; b.rod([c, y + 0.2, out * 0.5], [c, y - 0.25, out * 0.5], 0.01, 0.01, IRON, 5, 1).skin(MAT.lampada).ball(0.075, 0xffe2a0, c, y - 0.36, out * 0.5, 1).skin(MAT.gasta).cyl(0.03, 0.17, 0.09, 14, 0x3a4a42, c, y - 0.26, out * 0.5); }
  }
}
const poster = (b, x, y, z, k, own) => { b.skin(MAT.madeira).box(0.72, 1.05, 0.03, OAK, x, y, z).skin(MAT.figura).box(0.62, 0.94, 0.036, [0x7d9aa0, 0xcfc6ab, 0xa9a078][k % 3], x, y, z); if (k % 3 === 0) b.box(0.62, 0.34, 0.04, 0x58663f, x, y - 0.3, z).box(0.5, 0.1, 0.04, 0xd8d0b8, x, y + 0.36, z); else for (let i = 0; i < 7; i++) b.box(0.26 + own() * 0.26, 0.03, 0.04, i ? 0x4a4844 : 0x7a2a22, x, y + 0.36 - i * 0.1, z); };
/** Carrinho de bagagem de dois eixos. */
function trolley(b, x, y, z, turn) {
  b.inside(x, y, z, turn, 1, b => {
    b.skin(MAT.madeira); for (let i = 0; i < 7; i++) b.box(0.13, 0.035, 1.9, 0x6b5138, -0.42 + i * 0.14, 0.5, 0); b.skin(MAT.ferro); for (const q of S) for (const w of S) { b.add(ring(0.2, 0.018, Math.PI * 2, 20), IRON, q * 0.46, 0.21, w * 0.6, 0, P2); for (let i = 0; i < 3; i++) b.box(0.02, 0.4, 0.02, IRON, q * 0.46, 0.21, w * 0.6, i * 1.05); b.rod([q * 0.46, 0.21, w * 0.6], [q * 0.4, 0.49, w * 0.6], 0.02, 0.02, IRON, 5, 1); }
    b.pipe([[-0.42, 0.5, -0.95], [-0.42, 1.25, -1.0], [0.42, 1.25, -1.0], [0.42, 0.5, -0.95]], 0.018, IRON, 6);
    suitcase(b, -0.22, 0.72, -0.4, 0x5a3f2a, 0.62); suitcase(b, 0.18, 0.7, -0.35, 0x43372e, 0.56); suitcase(b, -0.2, 0.7, 0.4, 0x4f4a38, 0.58); suitcase(b, -0.05, 1.07, -0.35, 0x6a4a32, 0.5); b.skin(MAT.couro).box(0.5, 0.42, 0.7, 0x3c3a34, 0.2, 0.74, 0.5);
  });
}

/** Trilho em x = 0; a plataforma fica para +x. L = comprimento, em unidades do mapa. */
export function station(bag, r, Lu) {
  const own = rng(1 + (r() * 1e6 | 0)), H = Lu / 2 / K, P = BACK - EDGE;
  for (let i = 0; i < 75; i++) r(); // mesmos sorteios da estação original
  metresOf(bag, b => {
    // ---------- Plataforma: muro de tijolo, borda de laje saliente, piso de asfalto areado, rampa nas pontas
    b.skin(MAT.tijolo).box(P, 1.9, 2 * H - 4, 0x6f5144, EDGE + P / 2 + 0.04, FLOOR - 1.05, 0).skin(MAT.brita).box(P, 0.08, 2 * H - 4, 0x6d6a62, EDGE + P / 2 + 0.2, FLOOR - 0.05, 0);
    for (let z = -H + 2; z < H - 2.05; z += 0.92) b.skin(MAT.gesso).box(0.58, 0.11, 0.905, vary(own, 0x9a9486, 0.14), EDGE + 0.27, FLOOR - 0.045, z + 0.46); b.skin(MAT.figura).box(0.09, 0.012, 2 * H - 4, 0xcfcab8, EDGE + 0.05, FLOOR + 0.012, 0);
    for (const s of S) { const ramp = polygon([[0, -0.9], [0, FLOOR], [2.6, 0.45], [2.6, -0.9]]); b.skin(MAT.tijolo).add(plate(ramp, P, 0).rotateY(-P2), 0x6f5144, EDGE + P / 2 + 0.04, 0, s * (H - 2), 0, s > 0 ? 0 : Math.PI); }
    // ---------- Prédio: bloco central de dois andares (casa do chefe) entre duas alas térreas
    b.inside(BACK + 2.4, 0, 0, -P2, 1, b => { // aqui +x corre com a via e +z olha para o trilho
      const f = y => FLOOR + y, win = { bars: [2, 2], sill: STONE }, dr = { paint: TRIM }, o = { hex: BRICK, skin: MAT.tijolo, win, dr };
      const W = (x, w = 0.95, h = 1.55) => [x, f(0.85), w, h, 1], D = (x, w = 1.1) => [x, f(0), w, 2.6, 1, 1], U = x => [x, f(4.0), 0.95, 1.35, 1];
      block(b, own, { ...o, x: -4.2, w: 5.4, d: 5.6, h: f(6.1), rise: 2.1, front: [D(-1.35), W(0.6), W(1.85), U(-1.35), U(1.35)], back: [D(0, 1.3), W(-1.7), W(1.7), U(-1.5), U(0), U(1.5)], left: [U(0)], right: [U(0)], roofing: { hex: SLATE, ridge: 0x6d4536 } });
      block(b, own, { ...o, x: 3.6, w: 10.2, d: 4.7, h: f(3.55), rise: 1.75, front: [W(-4.2), D(-2.6), W(-1.1), D(0.6, 1.4), W(2.2), W(3.8)], back: [W(-4), W(-2.2), D(-0.4, 1.3), W(1.4), W(3.2)], right: [W(0)], left: [], roofing: { hex: SLATE, ridge: 0x6d4536 } });
      block(b, own, { ...o, x: -8.5, w: 3.2, d: 4.3, h: f(3.0), rise: 1.55, front: [W(0)], back: [W(0, 0.6, 0.9)], left: [], right: [], roofing: { hex: SLATE, ridge: 0x6d4536 } });
      // Cunhais, cinta e cimalha de pedra
      b.skin(MAT.gesso); for (const x of [-6.9, -1.5]) for (const q of S) for (let i = 0; i < 21; i++) b.box(i % 2 ? 0.3 : 0.46, 0.29, i % 2 ? 0.46 : 0.3, vary(own, STONE, 0.12), x + (x < -5 ? 0.13 : -0.13), 0.75 + i * 0.32, q * 2.68);
      for (const q of S) { b.box(5.46, 0.16, 0.1, STONE, -4.2, f(3.55), q * 2.81).box(5.46, 0.2, 0.2, STONE, -4.2, f(6.0), q * 2.83).box(10.2, 0.18, 0.16, STONE, 3.6, f(3.46), q * 2.38); }
      for (const q of S) for (const [x, y, z, w] of [[-4.2, f(6.1) + 1.05, 0, 0]]) b.skin(MAT.gesso).turn([[0.36, -0.03], [0.4, 0], [0.4, 0.05], [0.3, 0.05]], 20, STONE, x + q * 2.72, y, z, { rz: -q * P2 }).skin(MAT.carvao).cyl(0.3, 0.3, 0.02, 18, 0x15110e, x + q * 2.72, y, z, 0, 0, P2), w;
      for (const [x, y, h, p] of [[-6.4, f(6.1) + 1.3, 2.1, 3], [-2.0, f(6.1) + 1.3, 2.1, 3], [2.0, f(3.55) + 1.1, 2.3, 2], [7.6, f(3.55) + 1.1, 2.2, 2], [-8.4, f(3.0) + 1, 2.0, 1]]) chimney(b, x, y, 0, h, { hex: BRICK, pots: p, w: p === 3 ? 1.15 : p === 1 ? 0.55 : 0.85 });
      b.inside(0, FLOOR, 2.36, 0, 1, b => { canopy(b, 14.6, 3.15, 3.0); poster(b, -4.54, 1.7, 0.47, 0, own); poster(b, 8.28, 1.7, 0.03, 1, own); });
      b.inside(0, 0, 2.8, 0, 1, b => { b.skin(MAT.ferro).box(0.06, 0.06, 0.4, IRON, -4.2, f(4.98), 0.15); clock(b, -4.2, f(4.98), 0.12, 0.44); }); // um relógio só, para a plataforma
      b.skin(MAT.ferro).rod([2.75, f(2.55), 2.4], [2.75, f(2.55), 2.75], 0.02, 0.02, IRON, 6, 1).skin(MAT.latao).turn([[0.13, 0], [0.105, 0.03], [0.075, 0.13], [0.03, 0.18], [0.001, 0.19]], 16, 0xa07a38, 2.75, f(2.3), 2.75); // sino
      b.inside(3.2, 0, -2.35, Math.PI, 1, b => { b.skin(MAT.gesso); for (let i = 0; i < 6; i++) b.box(2.2, 0.24, 0.32 * (6 - i), 0x948b7a, 0, 0.18 + i * 0.235, 0.16 * (6 - i)); }).inside(-4.2, 0, -2.8, Math.PI, 1, b => { b.skin(MAT.gesso); for (let i = 0; i < 6; i++) b.box(2.4, 0.24, 0.3 * (6 - i), 0x948b7a, 0, 0.18 + i * 0.235, 0.15 * (6 - i)); });
    });
    // ---------- Mobília
    for (const s of S) {
      const z0 = s > 0 ? 9.2 : 9.9, z1 = H - 2.2; if (z1 > z0) b.inside(BACK - 0.1, FLOOR, 0, -P2, 1, b => paling(b, own, Math.min(s * z0, s * z1), Math.max(s * z0, s * z1), 0, { h: 1.05 }));
      const z = s * SIGN.at / K; b.skin(MAT.gasta); for (const q of [-1.55, 1.55]) b.box(0.13, 2.75, 0.13, WHITE, SIGN.out, FLOOR + 1.37, z + q).turn([[0.09, 0], [0.1, 0.04], [0.03, 0.1], [0.05, 0.15], [0.001, 0.22]], 12, WHITE, SIGN.out, FLOOR + 2.75, z + q);
      b.box(0.05, 0.78, 3.0, 0x2a2c2d, SIGN.out, SIGN.y, z).box(0.09, 0.06, 3.1, WHITE, SIGN.out, SIGN.y + 0.4, z).box(0.09, 0.06, 3.1, WHITE, SIGN.out, SIGN.y - 0.4, z);
      b.inside(5.8, FLOOR, z, -P2, 1 / K, b => bench(b, 0, 0, 0, 0, 1.9)); gasLamp(b, 4.9, FLOOR, s * (H - 3.4), 2.9); gasLamp(b, 5.9, FLOOR, s * 11.4, 2.9);
      leaves(b, own, 90, (u, v, t) => [BACK - 0.65 + t * 0.45, FLOOR + 0.08 + v * 0.35, s * (z0 + 0.4 + u * Math.max(0.5, z1 - z0 - 0.8))], { hex: 0x4d5a33, size: 0.11 }); for (let i = 0; i < 46; i++) b.skin(MAT.figura).ball(0.035, [0xa8453c, 0xc9b25a, 0xd8d2c2, 0x7d5b86][i % 4], BACK - 0.65 + own() * 0.4, FLOOR + 0.34 + own() * 0.16, s * (z0 + 0.4 + own() * Math.max(0.5, z1 - z0 - 0.8)), 0);
    }
    b.inside(6.35, FLOOR, 1.0, -P2, 1 / K, b => bench(b, 0, 0, 0, 0, 1.6)); b.inside(6.35, FLOOR, 7.2, -P2, 1 / K, b => bench(b, 0, 0, 0, 0, 1.6));
    trolley(b, 4.1, FLOOR, -11.6, Math.PI + 0.2); for (const [x, y, z, c, w] of [[6.2, 0.21, 4.6, 0x5a3f2a, 0.62], [5.85, 0.19, 4.7, 0x43372e, 0.56], [6.2, 0.58, 4.6, 0x4f4a38, 0.5]]) suitcase(b, x, FLOOR + y, z, c, w);
    crate(b, 4.4, FLOOR, H - 4.6, 0.75, 0.2); crate(b, 5.3, FLOOR, H - 4.4, 0.6, -0.3); crate(b, 4.45, FLOOR + 0.7, H - 4.6, 0.5, 0.6); barrel(b, 3.6, FLOOR, H - 4.2, 0.9); for (let i = 0; i < 3; i++) b.skin(MAT.aco).turn([[0.12, 0], [0.13, 0.03], [0.12, 0.4], [0.06, 0.52], [0.075, 0.56], [0.07, 0.62], [0.001, 0.63]], 14, 0x7c7f80, 5.9 + (i % 2) * 0.3, FLOOR, -8.4 - i * 0.24); // latões de leite
    // ---------- Gente
    const put = (x, z, turn, more = {}) => figure(b, own, x, FLOOR, z, { turn, ...more }), track = -P2;
    put(3.3, -5.4, track, { role: 'chefe', pose: 'parado' }); put(4.2, -10.0, Math.PI + 0.3, { role: 'carregador', pose: 'parado' });
    for (const [x, z] of [[6.33, 0.6], [6.33, 7.5], [5.78, SIGN.at / K + 0.4], [5.78, -SIGN.at / K - 0.3]]) put(x - 0.03, z, track, { pose: 'sentado', role: own() < 0.5 ? 'mulher' : 'homem' });
    put(4.7, -8.6, 0.3, { role: 'mulher', pose: 'parado' }); put(4.9, -7.7, Math.PI + 0.3, { role: 'homem', pose: 'parado' }); put(3.9, 1.6, track + 0.2, { role: 'mulher', pose: 'parado' }); put(3.8, 2.3, track, { role: 'crianca', pose: 'acenando' });
    put(4.2, -15.6, track, { pose: 'lendo', role: 'homem' }); put(4.6, 4.0, track - 0.4); put(5.0, -1.3, 1.2, { pose: 'lendo' }); put(3.7, 9.8, track + 0.4);
  });
}

/** Placa com o nome: letras claras sobre esmalte escuro. */
export function sign(scene, f, text) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d'); g.fillStyle = '#26292b'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#d5d0c2'; g.lineWidth = 4; g.strokeRect(9, 9, 494, 110);
  g.fillStyle = '#dcd8ca'; g.font = '700 60px "Gill Sans", "Trebuchet MS", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text.toUpperCase(), 256, 68, 460);
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
  const mat = new T.MeshLambertMaterial({ map }), o = SIGN.out * K;
  for (const z of [-SIGN.at, SIGN.at]) for (const s of [0, Math.PI]) {
    const m = new T.Mesh(new T.PlaneGeometry(2.9 * K, 0.7 * K), mat); m.position.set(f.x + f.lx * o + f.dx * z, f.y + SIGN.y * K, f.z + f.lz * o + f.dz * z); m.rotation.y = f.ry + P2 + s; m.translateZ(0.03); scene.add(m);
  }
}

/** Pátio, do lado oposto (-x): armazém de carga, rampa, carvoeiras de dormentes e guindaste manual. */
export function freightYard(bag, r, Lu) {
  const own = rng(1 + (r() * 1e6 | 0)), H = Lu * 0.35 / K; for (let i = 1; i < 140; i++) r();
  metresOf(bag, b => {
    const X = -1.75, D = 3.3, mid = X - D / 2, top = FLOOR;
    b.skin(MAT.pedra).box(D, 2.0, 2 * H, 0x877d6c, mid, top - 1.12, 0).skin(MAT.brita).box(D - 0.3, 0.08, 2 * H - 0.3, 0x6d685e, mid - 0.1, top - 0.1, 0); for (let z = -H; z < H - 0.05; z += 0.95) b.skin(MAT.madeira).box(0.3, 0.2, 0.93, vary(own, 0x55493c, 0.2), X - 0.12, top - 0.1, z + 0.47);
    // Armazém de tábuas com telhado sobre a doca
    const zs = H - 5.2; b.inside(mid - 0.2, top - 0.05, zs, -P2, 1, b => {
      block(b, own, { w: 8, d: 2.7, h: 3.3, rise: 1.3, hex: 0x5b5449, skin: MAT.tabua, plinth: 0, roofing: { hex: SLATE, eave: 0.55, barge: 0x6b655a, ridge: 0x5b5c5d } });
      b.skin(MAT.carvao).box(2.6, 2.6, 0.05, 0x15110e, 0, 1.35, -1.38).box(2.6, 2.6, 0.05, 0x15110e, 0, 1.35, 1.38); for (const s of S) b.skin(MAT.tabua).box(1.35, 2.7, 0.07, 0x4a5148, s * 1.95, 1.38, -1.43).box(1.35, 2.7, 0.07, 0x4a5148, s * 1.95, 1.38, 1.43).skin(MAT.ferro).box(1.35, 0.06, 0.05, IRON, s * 1.95, 2.8, 1.48); });
    // Carvoeiras: baias de dormentes em pé
    [[-H + 2.4, 0x1c1c1f, MAT.carvao], [-H + 6.0, 0x857f74, MAT.gesso], [-H + 9.4, 0xa38a62, MAT.figura]].forEach(([z, c, mat], k) => {
      b.skin(MAT.madeira); for (const q of S) for (let i = 0; i < 4; i++) b.box(2.6, 0.24, 0.13, vary(own, 0x4a4038, 0.3), mid - 0.2, top + 0.12 + i * 0.25, z + q * 1.6); for (let i = 0; i < 4; i++) b.box(0.13, 0.24, 3.3, vary(own, 0x4a4038, 0.3), mid - 1.45, top + 0.12 + i * 0.25, z); for (const q of S) for (const x of [0, -1.3, -2.5]) b.box(0.15, 1.25, 0.12, 0x3f362e, mid + 1.05 + x, top + 0.6, z + q * 1.73);
      if (k === 2) { b.skin(mat).turn([[1.35, 0], [1.05, 0.22], [0.6, 0.6], [0.2, 0.86], [0.001, 0.9]], 20, c, mid - 0.2, top, z); return; }
      b.skin(mat).turn([[1.4, 0], [1.05, 0.25], [0.5, 0.62], [0.001, 0.78]], 14, c, mid - 0.25, top - 0.02, z); for (let i = 0; i < 190; i++) { const a = own() * 6.28, q = Math.sqrt(own()) * 1.4, e = 0.07 + own() * 0.08; b.egg(e, e * 0.75, e * 1.1, vary(own, c, 0.5), mid - 0.25 + Math.cos(a) * q * 0.85, top + 0.76 * (1 - q / 1.4) + 0.02, z + Math.sin(a) * q, own() * 3, own() * 3, 0, -1); }
    });
    // Guindaste de cinco toneladas, de manivela
    b.inside(mid - 0.3, top - 0.05, 1.2, 0.5, 1, b => {
      b.skin(MAT.gesso).cyl(0.75, 0.8, 0.3, 24, 0x8a8171, 0, 0.13, 0).skin(MAT.ferro).turn([[0.24, 0], [0.24, 0.3], [0.17, 0.4], [0.14, 2.3], [0.17, 2.4], [0.001, 2.5]], 18, 0x3d4743, 0, 0.25, 0).skin(MAT.gasta).rod([0, 0.75, 0.15], [0, 3.6, 2.7], 0.085, 0.06, 0x3d4743, 10, 2); for (const q of S) b.rod([q * 0.12, 2.65, 0], [q * 0.05, 3.6, 2.65], 0.02, 0.02, IRON, 6, 1).box(0.05, 0.95, 0.5, 0x3d4743, q * 0.3, 1.1, -0.25);
      b.skin(MAT.ferro).cyl(0.16, 0.16, 0.5, 16, IRON, 0, 1.2, -0.3, 0, 0, P2).add(ring(0.26, 0.03, Math.PI * 2, 24), IRON, 0.36, 1.2, -0.3, 0, P2).pipe([[0.36, 1.45, -0.42], [0.62, 1.45, -0.42], [0.62, 1.12, -0.42], [0.8, 1.12, -0.42]], 0.016, IRON, 6).cyl(0.13, 0.13, 0.07, 14, IRON, 0, 3.6, 2.72, 0, 0, P2).rod([0, 3.5, 2.84], [0, 1.9, 2.84], 0.014, 0.014, IRON, 5, 1).pipe([[0, 1.9, 2.84], [0, 1.72, 2.93], [0, 1.62, 2.84], [0, 1.68, 2.76]], 0.024, IRON, 6);
    });
    for (const [n, y] of [[5, 0.18], [4, 0.48], [3, 0.78]]) for (let i = 0; i < n; i++) { const x = mid - 0.4 + (i - (n - 1) / 2) * 0.35; b.skin(MAT.casca).cyl(0.165, 0.175, 3.2, 12, vary(own, 0x5d4937, 0.25), x, top + y, 4.6, P2).skin(MAT.madeira); for (const q of S) b.cyl(0.155, 0.155, 0.012, 12, 0xa98c61, x, top + y, 4.6 + q * 1.605, P2); }
    crate(b, mid - 0.9, top, zs - 5.1, 0.9, 0.1); crate(b, mid + 0.1, top, zs - 5.0, 0.7, -0.3); crate(b, mid - 0.85, top + 0.83, zs - 5.1, 0.6, 0.4); for (const [x, z] of [[-1.2, -0.7], [-0.5, -1.0], [-1.15, -1.45]]) barrel(b, mid + x, top, z, 0.95);
    for (const [x, z, t, role] of [[0.7, -0.9, 2.2, 'carregador'], [0.9, 2.6, -1.2, 'chefe'], [0.6, zs - 4.2, 1.4, 'carregador'], [-0.2, -H + 4.2, 0.5, 'foguista']]) figure(b, own, mid + x, top, z, { turn: t, role, pose: 'parado' });
    gasLamp(b, mid - 1.2, top, -H + 0.5, 2.9);
  });
}
