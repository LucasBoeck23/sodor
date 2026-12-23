// Bag da miniatura: as mesmas peças, com as quinas chanfradas, e mais algumas formas de modelista.
// Nenhum objeto real tem quina viva; é o fio de luz no chanfro que faz uma peça parecer sólida.
import * as T from '../../../../vendor/three.min.js';
import { Bag, shape, rng } from '../../../engine/geo.js';
import { MAT } from '../materials/surfaces.js';

export { MAT, rng };
export const P2 = Math.PI / 2, TAU = Math.PI * 2;
const round = v => Math.max(0.003, Math.round(v * 250) / 250);

export class Kit extends Bag {
  /** Chanfro automático, proporcional ao lado menor. Ripa fina demais fica sem. */
  box(w, h, d, hex, x, y, z, rx, ry, rz) {
    const least = Math.min(w, h, d);
    return least < 0.024 ? super.box(w, h, d, hex, x, y, z, rx, ry, rz) : this.add(shape('e', [w, h, d, round(Math.min(0.045, least * 0.16))]), hex, x, y, z, rx, ry, rz);
  }
  cyl(rt, rb, h, seg, hex, x, y, z, rx, ry, rz) {
    const least = Math.min(rt, rb, h / 2);
    return least < 0.02 || seg < 6 ? super.cyl(rt, rb, h, seg, hex, x, y, z, rx, ry, rz) : this.add(shape('d', [rt, rb, h, seg, round(Math.min(0.03, least * 0.2))]), hex, x, y, z, rx, ry, rz);
  }
  ball(r, hex, x, y, z, detail = 2) { return this.egg(r, r, r, hex, x, y, z, 0, 0, 0, detail); }
  /** Ovo: esfera com três raios. */
  egg(rx, ry, rz, hex, x, y, z, a = 0, b = 0, c = 0, detail = 2) { return this.add(shape('o', [rx, ry, rz, 8 + detail * 3, 5 + detail * 2]), hex, x, y, z, a, b, c); }
  /** Torneado de perfil [[raio, altura], ...] de baixo para cima. */
  turn(profile, seg, hex, x, y, z, { rx = 0, ry = 0, rz = 0, sx = 1, sz = 1 } = {}) { return this.add(shape('l', [seg, sx, sz, ...profile.flat()]), hex, x, y, z, rx, ry, rz); }
  /** Haste de pontas redondas entre dois pontos; r0 no começo, r1 no fim. */
  rod(a, b, r0, r1, hex, seg = 8, rings = 2) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(...d) || 1e-4;
    dir.set(d[0] / len, d[1] / len, d[2] / len); turnTo.setFromUnitVectors(UP, dir); eu.setFromQuaternion(turnTo);
    return this.add(shape('p', [r1, r0, +len.toFixed(3), seg, rings]), hex, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, eu.x, eu.y, eu.z);
  }
  /** Cano por vários pontos. */
  pipe(points, r, hex, seg = 7) { for (let i = 1; i < points.length; i++) this.rod(points[i - 1], points[i], r, r, hex, seg, 1); return this; }
  /** Fila de rebites de cabeça redonda. */
  rivets(hex, a, b, n, r = 0.022) { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0; this.add(shape('o', [r, r, r, 6, 4]), hex, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t); } return this; }
  /** Parafuso sextavado, com a cabeça virada para axis. */
  bolt(hex, x, y, z, r = 0.035, axis = 'x') { return this.cyl(r, r, r * 1.1, 6, hex, x, y, z, axis === 'z' ? P2 : 0, 0, axis === 'x' ? P2 : 0); }
}
const UP = new T.Vector3(0, 1, 0), dir = new T.Vector3(), turnTo = new T.Quaternion(), eu = new T.Euler();
/** Contorno recortado e com espessura; bevel arredonda a borda. pontos no plano xy, extrusão em z, centrada. */
export function plate(shape2d, depth, bevel = 0.012, curveSegments = 8) {
  return new T.ExtrudeGeometry(shape2d, { depth: Math.max(0.001, depth - bevel * 2), bevelEnabled: bevel > 0, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments }).translate(0, 0, -depth / 2 + bevel);
}
export const polygon = pts => new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y)));
