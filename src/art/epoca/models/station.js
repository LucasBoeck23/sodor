// Estação de ramal como as de maquete dos anos 30: abrigo de tábuas pintadas, lambrequim amarelo de meias-luas, postes finos,
// anúncios esmaltados, e a casa do chefe em tijolo ocre. Lugar da plataforma, das placas e do pátio igual ao dos outros estilos.
import * as T from '../../../../vendor/three.min.js';
import { rng } from '../../../engine/geo.js';
import { figure, suitcase } from '../../realista/models/figures.js';
import { K } from '../../realista/scale.js';
import { MAT, P2, plate, polygon } from '../../miniature_realism/models/kit.js';
import { S, IRON, vary, paling, leaves, bench, crate, barrel, hook } from '../../realista/models/building.js';
import { CREAM, BUFF, BROWN, GREEN, OCHRE, GREY, RUST, RED, EDGE, DARK, shell, roof, stack, post, letters, advert, valance, beadLamp } from './card.js';

const PLAT = 1.62, FLOOR = 0.42 / K + 0.915, BACK = 6.9, SIGN = { at: 11.2, out: 6.0, y: FLOOR + 2.05 }, YELLOW = 0xd0a441;
const metresOf = (b, draw) => { b.inside(0, 0, 0, 0, K, draw); b.skin(); };

/** Relógio de mostrador de papel, um só, virado para a plataforma. */
function clock(b, x, y, z, r) {
  b.skin(MAT.gasta).cyl(r * 1.18, r * 1.18, 0.14, 24, BROWN, x, y, z, P2).skin(MAT.figura).cyl(r, r, 0.05, 24, 0xe2d8ba, x, y, z + 0.07, P2);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; b.box(r * 0.07, r * (i % 3 ? 0.14 : 0.24), 0.01, 0x241d18, x + Math.sin(a) * r * 0.82, y + Math.cos(a) * r * 0.82, z + 0.1, 0, 0, -a); }
  for (const [a, l] of [[-0.96, 0.5], [1.05, 0.75]]) b.box(r * 0.08, r * l, 0.012, 0x241d18, x + Math.sin(a) * r * l / 2, y + Math.cos(a) * r * l / 2, z + 0.11, 0, 0, -a);
}
/** Trilho em x = 0; a plataforma fica para +x. Lu = comprimento, em unidades do mapa. */
export function station(bag, r, Lu) {
  const own = rng(1 + (r() * 1e6 | 0)), H = Lu / 2 / K, P = BACK - PLAT;
  for (let i = 0; i < 75; i++) r(); // mesmos sorteios da estação original
  metresOf(bag, b => {
    // ---------- Plataforma: tapume de dormentes na frente, areia colada por cima, borda pintada à mão, rampas de tábua
    b.skin(MAT.pedra).box(P - 0.1, 1.95, 2 * H - 4, 0x8f7f62, PLAT + P / 2 + 0.1, FLOOR - 1.06, 0).skin(MAT.brita).box(P - 0.2, 0.08, 2 * H - 4, 0x9c8862, PLAT + P / 2 + 0.2, FLOOR - 0.05, 0);
    for (let z = -H + 2; z < H - 2.05; z += 1.02) b.skin(MAT.madeira).box(0.55, 0.12, 0.98, vary(own, 0x8a7350, 0.25), PLAT + 0.27, FLOOR - 0.05 + own() * 0.015, z + 0.5).skin(MAT.figura).box(0.13, 0.014, 0.96, 0xdcd3b6, PLAT + 0.09, FLOOR + 0.024, z + 0.5).skin(MAT.madeira).box(0.15, 1.5, 0.17, vary(own, 0x57442f, 0.3), PLAT + 0.1, FLOOR - 0.85, z + 0.5);
    const ramp = plate(polygon([[-0.1, -0.9], [-0.1, FLOOR - 0.02], [2.7, 0.25], [2.7, -0.9]]), P - 0.1, 0).rotateY(-P2);
    for (const s of S) b.skin(MAT.pedra).add(ramp, 0x8f7f62, PLAT + P / 2 + 0.05, 0, s * (H - 2), 0, s > 0 ? 0 : Math.PI);
    // ---------- Prédio: +x corre com a via e +z olha para o trilho
    b.inside(BACK + 2.4, 0, 0, -P2, 1, b => {
      const f = y => FLOOR + y, W = (x, y = 0.85, w = 1, h = 1.45, a = 0) => [x, f(y), w, h, a], D = (x, w = 1.1) => [x, f(0), w, 2.35, 0, 1], brick = { hex: OCHRE, skin: MAT.tijolo }, board = { hex: 0xb08a54, skin: MAT.tabua, win: { bars: [3, 3], trim: BROWN }, dr: { paint: BROWN } };
      shell(b, own, { ...brick, x: -5.1, w: 5.2, d: 4.9, h: f(5.4), rise: 2.3, skirt: 0x8f7f62, front: [D(-1.3), W(1.0, 0.85, 1.1, 1.5, 1), W(-1.3, 3.5, 0.95, 1.25, 1), W(1.3, 3.5, 0.95, 1.25, 1)], back: [D(0), W(-1.6), W(1.6), W(-1.5, 3.5, 0.95, 1.25), W(1.5, 3.5, 0.95, 1.25)], left: [W(0, 3.5, 0.95, 1.25)], right: [W(-1, 3.6, 0.95, 1.15)], dr: { paint: GREEN }, top: { hex: GREY, barge: YELLOW } });
      shell(b, own, { ...board, x: 3, w: 10.8, d: 4.3, h: f(3.3), rise: 1.5, front: [W(-4.4), D(-2.8), W(-1.2), D(0.5, 1.5), W(2.3), W(4)], back: [W(-4), W(-2), D(0.2, 1.4), W(2.2), W(4)], right: [W(0)], top: { hex: 0x84573a, hip: 0.85, ridge: 0x77736a } });
      shell(b, own, { x: -9.1, w: 2.6, d: 3.4, h: f(2.4), rise: 0.8, hex: RUST, skin: MAT.gasta, front: [[0, f(0), 0.85, 1.95, 0, 1]], dr: { paint: BROWN, light: 0 }, top: { hex: RUST, zinc: true, barge: 0, ridge: RUST, over: 0.15, eave: 0.15 } }); // casinha das lamparinas
      for (const s of S) { b.skin(MAT.gasta).box(10.95, 0.16, 0.07, BROWN, 3, f(0.6), s * 2.18).box(10.95, 0.16, 0.07, BROWN, 3, f(2.55), s * 2.18); for (const x of [-2.35, 8.35]) b.box(0.18, 3.2, 0.1, BROWN, x, f(1.65), s * 2.17); b.skin(MAT.figura).box(5.4, 0.18, 0.09, EDGE, -5.1, f(3.0), s * 2.47); }
      for (const [x, y, h, p] of [[-7.0, f(6), 2.6, 3], [-3.3, f(6), 2.6, 3], [0.4, f(4.1), 2.1, 2], [5.6, f(4.1), 2.1, 2]]) stack(b, own, x, y, 0, h, { hex: 0xa27a48, pots: p, w: p === 3 ? 1.2 : 0.85 });
      // Cobertura da plataforma
      b.inside(0.3, FLOOR, 2.3, 0, 1, b => {
        b.skin(MAT.gasta).box(15.8, 0.05, 3.1, 0x6b6257, 0, 3.02, 1.5, 0.1); for (let i = 0; i <= 26; i++) b.box(0.05, 0.05, 3.1, 0x5a5248, -7.8 + i * 0.6, 3.07, 1.5, 0.1); b.skin(MAT.tabua).box(15.7, 0.03, 3, 0xc7b78c, 0, 2.97, 1.5, 0.1);
        valance(b, 15.8, 0, 2.95, 3.02, YELLOW); b.skin(MAT.gasta).box(15.9, 0.12, 0.1, BROWN, 0, 2.95, 3.03);
        for (let i = 0; i < 6; i++) { const x = -7.4 + i * 2.96; post(b, x, 0, 2.5, 2.85, BROWN, 0.13); post(b, x, 0, 2.5, 0.35, BROWN, 0.22); for (const q of S) b.skin(MAT.gasta).rod([x, 2.15, 2.5], [x + q * 0.65, 2.78, 2.5], 0.04, 0.04, BROWN, 5, 1); b.rod([x, 2.15, 2.5], [x, 2.95, 1.7], 0.04, 0.04, BROWN, 5, 1); if (i < 5) b.skin(MAT.ferro).rod([x + 1.48, 2.6, 1.5], [x + 1.48, 2.95, 1.5], 0.015, 0.015, IRON, 4, 1).skin(MAT.gasta).cyl(0.04, 0.2, 0.1, 10, GREEN, x + 1.48, 2.6, 1.5).skin(MAT.lampada).ball(0.1, 0xffe2a0, x + 1.48, 2.5, 1.5, 1); }
      });
      b.inside(0, 0, 2.48, 0, 1, b => { clock(b, -5.1, f(4.15), 0.05, 0.42); advert(b, -3.0, f(1.5), 0.03, 0, 0.6); advert(b, -7.35, f(1.6), 0.03, 2, 0.5); });
      b.inside(0, 0, -2.2, Math.PI, 1, b => { b.skin(MAT.gasta).box(4.6, 0.62, 0.07, GREEN, -3, f(2.95), 0.05); letters(b, 'ESTACAO', -3, f(2.8), 0.095, 0.34, CREAM); advert(b, -7.9, f(1.3), 0.03, 1, 0.6); });
      for (const [x, z] of [[3.2, -2.15], [-5.1, -2.45]]) b.inside(x, 0, z, Math.PI, 1, b => { b.skin(MAT.gesso); for (let i = 0; i < 5; i++) b.box(2.1, 0.29, 0.34 * (5 - i), 0xa3977c, 0, 0.16 + i * 0.28, 0.17 * (5 - i)); });
    });
    // ---------- Cercas, placas, bancos, lampiões e canteiros
    for (const s of S) {
      const z0 = s > 0 ? 9.6 : 10.8, z1 = H - 2.2, z = s * SIGN.at / K;
      if (z1 > z0) { b.inside(BACK - 0.1, FLOOR, 0, -P2, 1, b => paling(b, own, Math.min(s * z0, s * z1), Math.max(s * z0, s * z1), 0, { hex: 0xcdbd90, h: 1.1 })); leaves(b, own, 60, (u, v, t) => [BACK - 0.6 + t * 0.35, FLOOR + 0.05 + v * 0.35, s * (z0 + u * (z1 - z0))], { hex: 0x5c6130, size: 0.16 }); b.skin(MAT.figura); for (let i = 0; i < 26; i++) b.ball(0.055, [RED, 0xd1a93c, CREAM, 0x7d5b86][i % 4], BACK - 0.6 + own() * 0.3, FLOOR + 0.38 + own() * 0.12, s * (z0 + own() * (z1 - z0)), 0); }
      for (const q of [-1.62, 1.62]) { post(b, SIGN.out, FLOOR, z + q, 2.7, BROWN, 0.16); b.cyl(0.02, 0.13, 0.2, 4, BROWN, SIGN.out, FLOOR + 2.78, z + q, 0, Math.PI / 4); } b.skin(MAT.figura).box(0.05, 0.82, 3.12, CREAM, SIGN.out, SIGN.y, z).skin(MAT.gasta); for (const q of S) b.box(0.1, 0.07, 3.2, BROWN, SIGN.out, SIGN.y + q * 0.43, z);
      b.inside(5.8, FLOOR, z, -P2, 1 / K, b => bench(b, 0, 0, 0, 0, 1.9)); beadLamp(b, 5.4, FLOOR, s * (H - 3.4), 2.8); beadLamp(b, 5.9, FLOOR, s * 11.6, 2.8);
    }
    b.inside(6.35, FLOOR, 1.6, -P2, 1 / K, b => bench(b, 0, 0, 0, 0, 1.6)); b.inside(6.35, FLOOR, 5.6, -P2, 1 / K, b => bench(b, 0, 0, 0, 0, 1.6));
    b.inside(4.2, FLOOR, -11.4, 0.2, 1, b => { b.skin(MAT.madeira).box(0.95, 0.07, 1.8, 0x7a5a38, 0, 0.45, 0).skin(MAT.ferro); for (const q of S) { for (const w of S) b.cyl(0.21, 0.21, 0.05, 12, 0x4a3426, q * 0.42, 0.21, w * 0.55, 0, 0, P2); b.rod([q * 0.4, 0.45, -0.88], [q * 0.4, 1.2, -1.0], 0.025, 0.025, IRON, 5, 1); } suitcase(b, -0.2, 0.69, -0.35, 0x6a4a32, 0.6); suitcase(b, 0.2, 0.67, 0.3, 0x43372e, 0.55); suitcase(b, -0.1, 1.02, -0.3, 0x7a5f3a, 0.46); });
    crate(b, 4.4, FLOOR, H - 4.6, 0.75, 0.2); crate(b, 5.3, FLOOR, H - 4.4, 0.6, -0.3); crate(b, 4.45, FLOOR + 0.7, H - 4.6, 0.5, 0.6); barrel(b, 3.6, FLOOR, H - 4.2, 0.9); b.skin(MAT.aco); for (let i = 0; i < 3; i++) b.cyl(0.09, 0.15, 0.55, 10, 0x8d8c84, 5.9 + (i % 2) * 0.32, FLOOR + 0.28, -9.6 - i * 0.26);
    // ---------- Gente
    const put = (x, z, turn, more = {}) => figure(b, own, x, FLOOR, z, { turn, ...more }), track = -P2;
    put(3.3, -5.4, track, { role: 'chefe', pose: 'parado' }); put(4.2, -9.9, Math.PI + 0.3, { role: 'carregador', pose: 'parado' });
    for (const [x, z] of [[6.33, 1.2], [6.33, 5.9], [5.78, SIGN.at / K + 0.4], [5.78, -SIGN.at / K - 0.3]]) put(x - 0.03, z, track, { pose: 'sentado', role: own() < 0.5 ? 'mulher' : 'homem' });
    put(4.0, -8.3, 0.3, { role: 'mulher', pose: 'parado' }); put(4.2, -7.4, Math.PI + 0.3, { role: 'homem', pose: 'parado' }); put(3.7, 1.9, track + 0.2, { role: 'mulher', pose: 'parado' }); put(3.6, 2.6, track, { role: 'crianca', pose: 'acenando' }); put(4.2, -15.6, track, { pose: 'lendo', role: 'homem' }); put(5.0, -1.3, 1.2, { pose: 'lendo' }); put(3.7, 9.8, track + 0.4);
  });
}

/** Placa com o nome: letras marrons pintadas sobre creme. */
export function sign(scene, f, text) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#d6c898'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#4e3322'; g.lineWidth = 5; g.strokeRect(11, 10, 490, 108);
  g.fillStyle = '#3f2a1c'; g.font = '700 62px Rockwell, "Bookman Old Style", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text.toUpperCase(), 256, 68, 450);
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
  const mat = new T.MeshLambertMaterial({ map }), o = SIGN.out * K;
  for (const z of [-SIGN.at, SIGN.at]) for (const s of [0, Math.PI]) { const m = new T.Mesh(new T.PlaneGeometry(3.0 * K, 0.76 * K), mat); m.position.set(f.x + f.lx * o + f.dx * z, f.y + SIGN.y * K, f.z + f.lz * o + f.dz * z); m.rotation.y = f.ry + P2 + s; m.translateZ(0.03); scene.add(m); }
}

/** Pátio, do lado oposto (-x): armazém de zinco, carvoeiras de dormentes e pau de carga. */
export function freightYard(bag, r, Lu) {
  const own = rng(1 + (r() * 1e6 | 0)), H = Lu * 0.35 / K; for (let i = 1; i < 140; i++) r();
  metresOf(bag, b => {
    const X = -1.75, D = 3.3, mid = X - D / 2, top = FLOOR, zs = H - 5.2;
    b.skin(MAT.pedra).box(D, 2.0, 2 * H, 0x8f7f62, mid, top - 1.12, 0).skin(MAT.brita).box(D - 0.3, 0.08, 2 * H - 0.3, 0x8a7a5c, mid - 0.1, top - 0.1, 0); for (let z = -H; z < H - 0.05; z += 1.05) b.skin(MAT.madeira).box(0.32, 0.2, 1.02, vary(own, 0x6b5338, 0.3), X - 0.12, top - 0.1, z + 0.52);
    b.inside(mid - 0.2, top - 0.05, zs, -P2, 1, b => {
      shell(b, own, { w: 8, d: 2.7, h: 3.2, rise: 1.2, hex: 0x7a4a34, skin: MAT.tabua, top: { hex: 0x6f6a60, zinc: true, eave: 0.6, barge: CREAM, ridge: 0x5f5b53 } });
      for (const s of S) b.inside(0, 0, s * 1.36, s > 0 ? 0 : Math.PI, 1, b => { b.skin(MAT.carvao).box(2.5, 2.5, 0.05, DARK, 0, 1.28, 0); for (const q of S) { b.skin(MAT.tabua).box(1.3, 2.55, 0.07, GREEN, q * 1.9, 1.3, 0.05).skin(MAT.figura).box(0.1, 2.5, 0.03, CREAM, q * 1.9, 1.3, 0.1, 0, 0, q * 0.45); } b.skin(MAT.gasta).box(3.2, 0.55, 0.06, CREAM, 0, 2.88, 0.05); letters(b, 'CARGA', 0, 2.72, 0.09, 0.32, BROWN); });
    });
    [[-H + 2.4, 0x1c1c1f, MAT.carvao], [-H + 6.0, 0x8d8265, MAT.gesso], [-H + 9.4, 0xb8975a, MAT.figura]].forEach(([z, c, mat], k) => {
      b.skin(MAT.madeira); for (let i = 0; i < 4; i++) { for (const q of S) b.box(2.6, 0.25, 0.14, vary(own, 0x57442f, 0.35), mid - 0.2, top + 0.12 + i * 0.26, z + q * 1.6, 0, (own() - 0.5) * 0.02); b.box(0.14, 0.25, 3.3, vary(own, 0x57442f, 0.35), mid - 1.45, top + 0.12 + i * 0.26, z); } for (const q of S) for (const x of [0.95, -0.3, -1.4]) b.box(0.16, 1.3, 0.13, 0x46372a, mid + x, top + 0.6, z + q * 1.73);
      b.skin(mat).turn([[1.4, 0], [1.05, 0.25], [0.5, 0.65], [0.001, 0.82]], 14, c, mid - 0.25, top - 0.02, z); if (k < 2) for (let i = 0; i < 110; i++) { const a = own() * 6.28, q = Math.sqrt(own()) * 1.4, e = 0.1 + own() * 0.09; b.egg(e, e * 0.75, e * 1.1, vary(own, c, 0.5), mid - 0.25 + Math.cos(a) * q * 0.85, top + 0.78 * (1 - q / 1.4) + 0.02, z + Math.sin(a) * q, own() * 3, own() * 3, 0, -1); }
    });
    b.inside(mid - 0.3, top - 0.05, 1.2, 0.5, 1, b => { // pau de carga: mastro, lança e linha encerada
      b.skin(MAT.gesso).cyl(0.7, 0.78, 0.3, 14, 0xa3977c, 0, 0.13, 0).skin(MAT.madeira).box(0.3, 3.6, 0.3, BROWN, 0, 1.9, 0).rod([0, 0.8, 0.15], [0, 3.9, 2.9], 0.12, 0.09, 0x7a5a38, 7, 1).box(0.7, 0.6, 0.5, GREEN, 0, 0.95, -0.35).skin(MAT.ferro).cyl(0.17, 0.17, 0.6, 12, RUST, 0, 1.35, -0.4, 0, 0, P2).cyl(0.35, 0.35, 0.05, 14, RED, 0.45, 1.35, -0.4, 0, 0, P2).rod([0, 3.7, 0], [0, 3.95, 2.85], 0.02, 0.02, IRON, 4, 1);
      hook(b, 0, 3.85, 2.92, 2.0);
    });
    for (const [n, y] of [[5, 0.18], [4, 0.48], [3, 0.78]]) for (let i = 0; i < n; i++) b.skin(MAT.casca).cyl(0.16, 0.175, 3.2, 10, vary(own, 0x6a4f37, 0.3), mid - 0.4 + (i - (n - 1) / 2) * 0.35, top + y, 4.6 + (own() - 0.5) * 0.2, P2);
    crate(b, mid - 0.9, top, zs - 5.1, 0.9, 0.1); crate(b, mid + 0.1, top, zs - 5.0, 0.7, -0.3); crate(b, mid - 0.85, top + 0.83, zs - 5.1, 0.6, 0.4); for (const [x, z] of [[-1.2, -0.7], [-0.5, -1.0], [-1.15, -1.45]]) barrel(b, mid + x, top, z, 0.95);
    for (const [x, z, t, role] of [[0.7, -0.9, 2.2, 'carregador'], [0.9, 2.6, -1.2, 'chefe'], [0.6, zs - 4.2, 1.4, 'carregador'], [-0.2, -H + 4.2, 0.5, 'foguista']]) figure(b, own, mid + x, top, z, { turn: t, role, pose: 'parado' });
    beadLamp(b, mid - 1.2, top, -H + 0.5, 2.9);
  });
}
