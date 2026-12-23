// Barcos. big = vapor de carga; senão, veleiro.
import * as T from '../../vendor/three.min.js';
import { Bag, matte } from '../engine/geo.js';

const P2 = Math.PI / 2;

export function createBoat(hull, big = false) {
  const b = new Bag(), sh = new T.Shape();
  sh.moveTo(-1, -2.6); sh.lineTo(1, -2.6); sh.quadraticCurveTo(1.35, 1, 0, 3.4); sh.quadraticCurveTo(-1.35, 1, -1, -2.6);
  const h = new T.ExtrudeGeometry(sh, { depth: 1.1, bevelEnabled: false, curveSegments: 8 }).rotateX(P2);
  b.add(h, hull, 0, 0.85, 0).add(new T.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.03, bevelSegments: 1, curveSegments: 8 }).rotateX(P2), 0xf4ead0, 0, 1.0, 0).box(1.3, 0.05, 3.4, 0xb98d5e, 0, 1.03, -0.5);
  if (big) b.box(1.3, 1, 1.6, 0xf4ead0, 0, 1.4, -0.9).box(1.5, 0.12, 1.8, 0x7f3a2c, 0, 1.95, -0.9).cyl(0.26, 0.3, 1.1, 12, 0xd9a13a, 0, 2.4, -1.1).cyl(0.28, 0.28, 0.25, 12, 0x26262b, 0, 2.95, -1.1).box(0.7, 0.35, 0.06, 0x4f6f7d, 0, 1.6, -0.1);
  else b.cyl(0.05, 0.07, 4.6, 6, 0x7a5a3e, 0, 3.1, 0.3).add(new T.ShapeGeometry(new T.Shape([new T.Vector2(0, 0), new T.Vector2(2.3, 0), new T.Vector2(0, 3.8)])), 0xfaf2df, 0, 1.6, 0.2, 0, P2).add(new T.ShapeGeometry(new T.Shape([new T.Vector2(0, 0), new T.Vector2(0, 3.8), new T.Vector2(2.3, 0)])), 0xfaf2df, 0.01, 1.6, 0.2, 0, P2);
  const object = b.mesh(matte);
  const phase = hull % 7;
  return {
    object,
    update(dt, t) {
      object.position.y = Math.sin(t * 1.1 + phase) * 0.09;
      object.rotation.z = Math.sin(t * 0.8 + phase) * 0.035;
      object.updateMatrixWorld(true);
    },
  };
}
