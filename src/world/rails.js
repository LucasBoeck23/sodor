// Tudo que pertence à via: lastro, dormentes, trilhos, pontes, túneis, sinais e desvios.
import * as T from '../../vendor/three.min.js';
import { art } from '../art/catalog.js';
import { frameAt } from '../core/track.js';
import { riverDist } from './terrain.js';
import { part } from '../components/train-parts.js';
import { signalClear } from '../core/sim.js';

const { Bag, enamel, track, way } = art;
export const RAIL_TOP = 0.42; // altura do topo do trilho sobre o eixo da via
const GAUGE = 0.72;

function intervals(e, test) {
  const out = [];
  let a = -1;
  for (let i = 0; i <= e.count + 1; i++) {
    const on = i <= e.count && test(i);
    if (on && a < 0) a = i;
    if (!on && a >= 0) { out.push([a * e.len / e.count, (i - 1) * e.len / e.count]); a = -1; }
  }
  return out;
}
function frames(e, s0, s1, step = 1) {
  const n = Math.max(1, Math.round((s1 - s0) / step)), out = [];
  for (let i = 0; i <= n; i++) out.push(frameAt(e, s0 + (s1 - s0) * i / n));
  return out;
}

/** bag e steel recebem as peças fixas; world e live são os grupos parado e móvel da cena. */
export function buildRails(sim, terrain, { bag, steel, world, live, add = part }) {
  for (const e of sim.edges) {
    if (way.lay) way.lay(e, { bag, steel, frames, intervals, wet: i => riverDist(e.p[i * 3], e.p[i * 3 + 2]) < 10.5 });
    const wet = i => riverDist(e.p[i * 3], e.p[i * 3 + 2]) < 10.5;
    if (!way.lay) {
    for (const [a, b] of intervals(e, i => !wet(i)))
      bag.at().skin(track.ballast).ribbon(frames(e, a, b), [[-1.75, -0.4], [-1.2, 0.16], [1.2, 0.16], [1.75, -0.4]], e.siding ? 0x8d8474 : 0x978f82);
    const all = frames(e, 0, e.len);
    for (const s of [-GAUGE, GAUGE]) {
      steel.ribbon(all, [[s - 0.07, 0.2], [s - 0.06, RAIL_TOP], [s + 0.06, RAIL_TOP], [s + 0.07, 0.2]], 0xa9adb0);
      steel.ribbon(all, [[s - 0.15, 0.25], [s + 0.15, 0.25]], 0x6e5a4a);
    }
    const ties = Math.round(e.len / 0.85);
    for (let i = 0; i < ties; i++) {
      const f = frameAt(e, (i + 0.5) * e.len / ties);
      bag.at(f.x, f.y, f.z, f.ry).skin(track.sleeper).box(2.15, 0.16, 0.36, [0x5d4634, 0x674e3a, 0x54402f][i % 3], 0, 0.16, 0);
    }
    }
    for (const [a, b] of intervals(e, wet)) (e.name.startsWith('viaduto') ? way.viaduct ?? viaduct : way.girder ?? girder)(e, a, b, bag, frames);
    for (let i = 1; i <= e.count; i++)
      if (e.tunnel[i] !== e.tunnel[i - 1]) portal(bag, frameAt(e, i * e.len / e.count), e.tunnel[i] ? 1 : -1, world);
  }
  return { signals: buildSignals(sim, bag, live, add), switches: buildSwitches(sim, bag, live, add) };
}

function viaduct(e, a, b, bag) {
  const n = Math.round((b - a) / 5.2), span = (b - a) / n, stone = 0xb9a88c;
  bag.at().skin(track.stone).ribbon(frames(e, a, b), [[-1.75, 0.55], [-1.75, 0.1], [1.75, 0.1], [1.75, 0.55]], 0xa99878, true);
  for (let i = 0; i < n; i++) {
    const f = frameAt(e, a + span * (i + 0.5)), drop = f.y + 2.2, r = span / 2 - 0.55;
    const s = new T.Shape();
    s.moveTo(-span / 2 - 0.02, 0.1); s.lineTo(-span / 2 - 0.02, -drop); s.lineTo(-r, -drop); s.lineTo(-r, -r - 0.55);
    s.absarc(0, -r - 0.55, r, Math.PI, 0, true);
    s.lineTo(r, -drop); s.lineTo(span / 2 + 0.02, -drop); s.lineTo(span / 2 + 0.02, 0.1);
    const g = new T.ExtrudeGeometry(s, { depth: 3.3, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, -1.65).rotateY(Math.PI / 2);
    bag.at(f.x, f.y, f.z, f.ry).skin(track.stone).add(g, stone);
    for (const x of [-1.72, 1.72]) {
      bag.box(0.22, 0.6, span, 0xc9b999, x, 0.35, 0).box(0.34, 0.14, span, 0xddcfb2, x, 0.7, 0).box(0.2, 0.18, span, 0x9d8c70, x, -0.1, 0);
      bag.box(0.3, 1.0, 0.6, 0xcdbd9d, x, 0.45, -span / 2);
    }
    bag.box(4.1, 0.9, 1.5, 0x94846a, 0, -f.y + 0.1, -span / 2);
  }
}

function girder(e, a, b, bag) {
  const red = 0x9c3b2e, fs = frames(e, a, b);
  bag.at().skin(track.iron).ribbon(fs, [[-1.7, 0.05], [1.7, 0.05]], 0x6b5644, true);
  for (const o of [-1.75, 1.75]) {
    bag.ribbon(fs, [[o, -0.9], [o, 0.75]], red, true);
    bag.ribbon(fs, [[o - 0.2, 0.75], [o + 0.2, 0.75]], 0xb24a3a, true);
    bag.ribbon(fs, [[o - 0.2, -0.9], [o + 0.2, -0.9]], 0x7d2f25, true);
  }
  for (let s = a; s <= b; s += 1.3) {
    const f = frameAt(e, s);
    bag.at(f.x, f.y, f.z, f.ry).skin(track.iron);
    for (const o of [-1.85, 1.85]) bag.box(0.16, 1.55, 0.12, 0x863226, o, -0.08, 0);
  }
  for (const t of [0.02, 0.33, 0.67, 0.98]) {
    const f = frameAt(e, a + (b - a) * t);
    bag.at(f.x, 0, f.z, f.ry).skin(track.stone).box(4.2, f.y + 1.1, 1.3, 0xa89a82, 0, (f.y - 0.9 - 2) / 2, 0).box(4.7, 0.35, 1.8, 0xc4b598, 0, f.y - 1.05, 0);
  }
}

function portal(bag, f, dir, scene) {
  const ry = f.ry + (dir > 0 ? Math.PI : 0); // +z local aponta para fora do túnel
  const out = 1.1 * -dir, x = f.x + f.dx * out, z = f.z + f.dz * out;
  if (way.portal) way.portal(bag.at(x, f.y, z, ry)); else {
  const s = new T.Shape();
  s.moveTo(-6.5, -1); s.lineTo(-6.5, 4.6); s.lineTo(-3.2, 6.6); s.lineTo(3.2, 6.6); s.lineTo(6.5, 4.6); s.lineTo(6.5, -1); s.lineTo(-6.5, -1);
  const hole = new T.Path();
  hole.moveTo(-1.95, -0.9); hole.lineTo(-1.95, 2.9); hole.absarc(0, 2.9, 1.95, Math.PI, 0, true); hole.lineTo(1.95, -0.9); hole.lineTo(-1.95, -0.9);
  s.holes.push(hole);
  bag.at(x, f.y, z, ry).skin(track.stone).add(new T.ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: false }).translate(0, 0, -0.6), 0xa39478);
  for (let i = 0; i <= 10; i++) { // aduelas
    const a = Math.PI * i / 10;
    bag.box(0.62, 0.52, 1.5, i % 2 ? 0xd0c09f : 0xbdac8b, Math.cos(a) * 2.25, 2.9 + Math.sin(a) * 2.25, 0, 0, 0, a);
  }
  bag.box(6.9, 0.35, 1.6, 0xcfc0a0, 0, 6.7, 0);
  }
  const dark = new T.Mesh(new T.PlaneGeometry(4.2, 6.2), new T.MeshBasicMaterial({ color: 0x0b0a0c }));
  dark.position.set(x - Math.sin(ry) * 0.45, f.y + 2, z - Math.cos(ry) * 0.45);
  dark.rotation.y = ry;
  scene.add(dark);
}

/** Aproxima e encosta de vez no alvo, para a animação ter fim. */
export function ease(value, goal, k) {
  const next = value + (goal - value) * Math.min(1, k);
  return Math.abs(goal - next) < 0.002 ? goal : next;
}

const PLAIN = { cast: false, receive: false };

function buildSignals(sim, posts, scene, add) {
  const red = new T.MeshBasicMaterial({ color: 0xff3322 }), green = new T.MeshBasicMaterial({ color: 0x3dff8a });
  // O braço aponta sempre para fora da via.
  const [armR, armL] = [1, -1].map(d => way.arm ? way.arm(d) : new Bag().box(1.35, 0.3, 0.07, 0xd23a2c, 0.72 * d, 0, 0).box(0.2, 0.31, 0.08, 0xf5f0e4, 1.1 * d, 0, 0)
    .cyl(0.17, 0.17, 0.1, 10, 0x222222, 0, 0, 0, Math.PI / 2).geometry());
  const lampGeo = new T.SphereGeometry(0.15, 10, 8), list = [];
  for (const e of sim.edges) {
    const f = frameAt(e, e.signal + 0.6);
    // Vias principais têm o sinal à esquerda; desvios, à direita.
    const o = e.siding ? -2.3 : 2.3, x = f.x + f.lx * o, z = f.z + f.lz * o, ry = f.ry + Math.PI;
    if (way.post) way.post(posts.at(x, f.y - 0.3, z, ry), o > 0 ? -1 : 1); else {
    posts.at(x, f.y - 0.3, z, ry).cyl(0.1, 0.14, 4.6, 8, 0xf2ede0, 0, 2.3, 0).cyl(0.17, 0.17, 0.5, 8, 0x2b2b2e, 0, 0.25, 0)
      .cyl(0, 0.17, 0.4, 8, 0xb8322a, 0, 4.8, 0).box(0.5, 0.5, 0.5, 0x77706a, 0, 0.1, 0).box(0.3, 0.34, 0.2, 0x26262a, -0.22, 3.7, 0);
    for (let i = 0; i < 9; i++) posts.box(0.34, 0.04, 0.04, 0x3a3a3e, 0, 0.7 + i * 0.36, -0.16);
    }
    const m = add(o > 0 ? armL : armR, scene, enamel, { receive: false });
    m.position.set(x + Math.sin(ry) * 0.18, f.y + 3.75, z + Math.cos(ry) * 0.18);
    m.rotation.set(0, ry, 0, 'YXZ');
    const lamp = add(lampGeo, scene, red, PLAIN);
    lamp.position.set(x + Math.sin(ry) * 0.16 - Math.cos(ry) * 0.22, f.y + 3.4, z + Math.cos(ry) * 0.16 + Math.sin(ry) * 0.22);
    m.updateMatrixWorld(true); lamp.updateMatrixWorld(true);
    list.push({ e, m, lamp, a: 0, open: false, down: o > 0 ? 0.85 : -0.85 });
  }
  return {
    update(dt) {
      for (let i = 0; i < list.length; i++) {
        const s = list[i], open = signalClear(sim, s.e);
        if (open !== s.open) s.lamp.material = (s.open = open) ? green : red;
        const goal = open ? s.down : 0;
        if (s.a === goal) continue;
        s.a = ease(s.a, goal, dt * 7);
        s.m.rotation.z = s.a;
        s.m.updateMatrixWorld(true);
      }
    },
  };
}

function buildSwitches(sim, base, scene, add) {
  const free = new T.MeshLambertMaterial({ color: 0xffc83d, emissive: 0x6a4300 }), busy = new T.MeshLambertMaterial({ color: 0x9aa0a6, emissive: 0x222428 });
  const list = [];
  const s = new T.Shape();
  s.moveTo(-0.32, -1.3); s.lineTo(-0.32, 0.2); s.lineTo(-0.85, 0.2); s.lineTo(0, 1.4); s.lineTo(0.85, 0.2); s.lineTo(0.32, 0.2); s.lineTo(0.32, -1.3);
  const arrow = new T.ExtrudeGeometry(s, { depth: 0.25, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }).rotateX(Math.PI / 2);
  const blade = way.blades ? way.blades() : new Bag();
  if (!way.blades) for (const x of [-GAUGE + 0.12, GAUGE - 0.12]) blade.box(0.08, 0.2, 3.6, 0xd5d8da, x, RAIL_TOP - 0.09, 1.8);
  const bladeGeo = blade.geometry();
  const lever = way.lever ? way.lever() : new Bag().cyl(0.05, 0.07, 1.5, 6, 0x2b2b2e, 0, 0.75, 0).ball(0.15, 0xd23a2c, 0, 1.55, 0).geometry();
  for (const node of sim.nodes) {
    if (node.outs.length < 2) continue;
    const e0 = sim.edges[node.outs[0]], f = frameAt(e0, 0.4);
    const dirs = node.outs.map(id => { const g = frameAt(sim.edges[id], 13); return Math.atan2(g.x - f.x, g.z - f.z); });
    const lx = f.x + f.lx * 2.6, lz = f.z + f.lz * 2.6;
    if (way.leverBase) way.leverBase(base.at(lx, f.y, lz, f.ry)); else base.at(lx, f.y, lz, f.ry).box(0.7, 0.35, 0.9, 0x3b3f45, 0, 0.05, 0).box(2.4, 0.08, 0.14, 0x55585c, -1.4, 0.1, 0.1);
    const lev = add(lever, scene, enamel, { receive: false }); lev.position.set(lx, f.y + 0.15, lz); lev.rotation.set(0, f.ry, 0, 'YXZ');
    const bl = add(bladeGeo, scene, enamel, PLAIN); bl.position.set(f.x, f.y, f.z); bl.rotation.y = f.ry;
    const mark = add(arrow, scene, free, PLAIN);
    mark.position.set(f.x, f.y + 6, f.z); mark.rotation.y = dirs[node.sw];
    for (const o of [lev, bl, mark]) o.updateMatrixWorld(true);
    list.push({ node, f, dirs, lev, bl, mark, a: -1, locked: null, side: Math.sign(dirs[1] - dirs[0]) });
  }
  return {
    list,
    update(dt, time, scale) {
      for (let i = 0; i < list.length; i++) {
        const w = list[i];
        if (w.a !== w.node.sw) {
          w.a = w.a < 0 ? w.node.sw : ease(w.a, w.node.sw, dt * 8);
          w.lev.rotation.z = (w.a - 0.5) * 1.1;
          w.bl.position.x = w.f.x + w.f.lx * (w.a - 0.5) * 0.14 * w.side;
          w.bl.position.z = w.f.z + w.f.lz * (w.a - 0.5) * 0.14 * w.side;
          w.mark.rotation.y = w.dirs[0] + (w.dirs[1] - w.dirs[0]) * w.a;
          w.lev.updateMatrixWorld(true);
          w.bl.updateMatrixWorld(true);
        }
        // Só a seta flutua o tempo todo.
        w.mark.scale.setScalar(scale);
        w.mark.position.y = w.f.y + 5.5 + scale * 0.5 + Math.sin(time * 2 + i) * 0.2;
        w.mark.updateMatrixWorld(true);
        const locked = w.node.lockedBy >= 0;
        if (locked === w.locked) continue;
        w.locked = locked;
        w.mark.material = locked ? busy : free;
      }
    },
  };
}
