// Composição do mundo: decide ONDE cada coisa fica. COMO cada coisa é mora em components/.
import * as T from '../../vendor/three.min.js';
import { rng } from '../engine/geo.js';
import { art } from '../art/catalog.js';
import { part } from '../components/train-parts.js';
import { SKIN } from '../engine/skins.js';
import { createBeacon } from '../components/lights.js';
import { STATIONS, BOARD, SIZE, PLACES } from '../core/map.js';
import { frameAt, sampleEdge } from '../core/track.js';
import { sampleTrain } from '../core/sim.js';
import { ease } from './rails.js';
import { riverDist, riverRocks, roads, noise } from './terrain.js';

const { Bag, matte, house, church, station, freightYard, waterTower, lighthouse, windmill, sign, castle, roundhouse, barn, person, sheep, rock, reeds, lilies, crop, haystack, well, lamp, cart, createBoat, crate, barrel, lattice, hook, site } = art;
const P2 = Math.PI / 2;

export function buildScenery(sim, terrain, { bag, world, live, add = part }) {
  const scene = live, r = rng(42), busy = [], movers = [];
  const Y = (x, z) => terrain.height(x, z);
  const claim = (x, z, rad) => busy.push([x, z, rad]);
  const free = (x, z, rad, track = 4.5) => Y(x, z) > 1.15 && terrain.trackDist(x, z) > track + rad && terrain.roadDist(x, z) > 1.6 + rad &&
    riverDist(x, z) > 5 + rad && busy.every(b => Math.hypot(b[0] - x, b[1] - z) > b[2] + rad);
  const steep = (x, z) => Math.max(Math.abs(Y(x + 1.5, z) - Y(x - 1.5, z)), Math.abs(Y(x, z + 1.5) - Y(x, z - 1.5))) / 3;

  const placeHouse = (x, z, ry) => { house(bag.at(x, Y(x, z) - 0.1, z, ry), r); claim(x, z, 3.4); };
  const placeTower = (x, y, z, ry) => { waterTower(bag.at(x, y, z, ry)); claim(x, z, 1.8); };
  const peg = (x, y, z, more) => person(bag.at(x, y, z), r, 0, 0, 0, more);

  // ---------- Estações
  for (const e of sim.edges) {
    if (e.station < 0) continue;
    const a = 15, b = e.len - 14, mid = (a + b) / 2, L = b - a;
    const f = frameAt(e, mid);
    bag.at(f.x, f.y, f.z, f.ry);
    if (!e.siding) {
      station(bag, r, L);
      sign(world, f, STATIONS[e.station].name);
      for (let s = a; s < b; s += 5) { const q = frameAt(e, s); claim(q.x + q.lx * 6, q.z + q.lz * 6, 4.5); }
      const w = frameAt(e, e.signal - 3.1); // caixa d'água
      placeTower(w.x + w.lx * 3.4, w.y, w.z + w.lz * 3.4, w.ry);
    } else {
      freightYard(bag, r, L);
      for (let s = a; s < b; s += 5) { const q = frameAt(e, s); claim(q.x - q.lx * 4, q.z - q.lz * 4, 3); }
    }
  }
  // ---------- Vila, com igreja e praça
  for (const [x, z, ry] of PLACES.churches) { church(bag.at(x, Y(x, z) - 0.1, z, ry)); claim(x, z, 6.5); }
  for (const [x, z, ry] of PLACES.castles) { castle(bag.at(x, Y(x, z), z, ry)); claim(x, z, 15); terrain.clearGrass(x, z, 22, 22); }
  for (const [x, z, ry] of PLACES.roundhouses) { roundhouse(bag.at(x, Y(x, z), z, ry)); claim(x, z, 17); terrain.clearGrass(x, z, 30, 30); }
  const row = (road, a, b, step) => {
    const p = roads[road], n = p.length;
    for (let i = Math.floor(n * a); i < n * b; i += step) for (const s of [-1, 1]) {
      const [x0, z0] = p[i], [x1, z1] = p[Math.min(n - 1, i + 1)], l = Math.hypot(x1 - x0, z1 - z0) || 1, o = 5 + r();
      const x = x0 - (z1 - z0) / l * o * s, z = z0 + (x1 - x0) / l * o * s;
      if (free(x, z, 2.2, 5) && steep(x, z) < 0.35) placeHouse(x, z, Math.atan2(x0 - x, z0 - z));
      else if (r() < 0.4) { const lx = x0 - (z1 - z0) / l * 2.4 * s, lz = z0 + (x1 - x0) / l * 2.4 * s; if (free(lx, lz, 0.3, 3)) { lamp(bag.at(lx, Y(lx, lz), lz, r() * 3)); claim(lx, lz, 0.4); } }
    }
  };
  for (const p of PLACES.rows) row(...p);
  for (const p of roads) for (const [draw, rad] of [[well, 1], [cart, 1.4]]) for (let i = 0; i < 12; i++) {
    const [x0, z0] = p[r() * p.length | 0], x = x0 + (r() - 0.5) * 22, z = z0 + (r() - 0.5) * 22;
    if (!free(x, z, rad) || steep(x, z) > 0.25) continue;
    draw(bag.at(x, Y(x, z), z, r() * 6)); claim(x, z, rad + 0.4);
    break;
  }

  // ---------- Moinho
  for (const [x, z] of PLACES.windmills) {
    const y = Y(x, z);
    const sails = windmill(bag.at(x, y - 0.2, z));
    sails.object.position.add(new T.Vector3(x, y - 0.2, z));
    scene.add(sails.object);
    movers.push(sails.update);
    claim(x, z, 4.5);
  }

  // ---------- Lavouras e ovelhas
  for (const [x, z, w, d] of PLACES.fields) claim(x, z, Math.max(w, d) / 2 + 1); // reserva todas antes de espalhar celeiros
  for (const [x, z, w, d, c] of PLACES.fields) {
    const kind = c >> 16 < 0xa0 ? 1 : r() < 0.3 ? 2 : 0; // cor esverdeada = horta; dourada = trigo ou girassol
    let ok = true;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (terrain.trackDist(x + i * w / 2, z + j * d / 2) < 5 || riverDist(x + i * w / 2, z + j * d / 2) < 5) ok = false;
    if (!ok) continue;
    for (let i = 0; i * 0.8 < w; i++) for (let k = 0; k < d; k += 1) {
      const px = x - w / 2 + i * 0.8, pz = z - d / 2 + k;
      if (terrain.roadDist(px, pz) > 2.2) { site.soil ? site.soil(bag.at(px, Y(px, pz), pz)) : bag.at(px, Y(px, pz), pz).skin(SKIN.rocha).box(0.5, 0.16, 1.02, 0x8a6a45, 0, 0.02, 0).skin(); for (const o of [-0.25, 0.25]) crop(bag.at(px, Y(px, pz) + 0.08, pz + o), r, kind); }
    }
    for (let i = 0; i <= w; i += 2) for (const s of [-1, 1]) { const px = x - w / 2 + i, pz = z + s * (d / 2 + 0.8); if (terrain.roadDist(px, pz) > 2) site.fence ? site.fence(bag.at(px, Y(px, pz), pz), i < w, Y(px + 2, pz) - Y(px, pz)) : bag.at(px, Y(px, pz), pz).box(0.14, 1, 0.14, 0x7a5a3e, 0, 0.4, 0).box(2, 0.09, 0.06, 0x8d6b4a, 0, 0.65, 0); }
    terrain.clearGrass(x, z, w + 1.5, d + 1.5);
    for (const [draw, rad, many] of [[barn, 4.4, 1], [haystack, 1.1, 4]]) for (let i = 0, k = 0; i < 60 && k < many; i++) {
      const a = r() * 6.283, o = Math.max(w, d) / 2 + 2 + rad + r() * 5, bx = x + Math.cos(a) * o, bz = z + Math.sin(a) * o;
      if (!free(bx, bz, rad) || steep(bx, bz) > 0.22) continue;
      draw(bag.at(bx, Y(bx, bz) - 0.05, bz, Math.atan2(x - bx, z - bz)), r); claim(bx, bz, rad); k++;
    }
  }
  for (const [x0, z0, w, d, many] of PLACES.sheep) for (let i = 0, k = 0; i < 400 && k < many; i++) {
    const x = x0 + r() * w, z = z0 + r() * d;
    if (!free(x, z, 0.8) || steep(x, z) > 0.3) continue;
    k++;
    sheep(bag.at(x, Y(x, z), z, r() * 6));
    claim(x, z, 0.7);
  }

  // ---------- Porto
  const boat = (x, z, ry, s, hull, big) => {
    const { object, update } = createBoat(hull, big, s);
    object.position.set(x, 0, z); object.scale.setScalar(s); object.rotation.y = ry;
    scene.add(object); movers.push(update);
  };
  for (const b of PLACES.boats) boat(...b);
  for (const [x0, z0] of PLACES.harbours) { // x0 = centro do cais, que fica voltado para o sul
    if (site.quay) site.quay(bag.at(x0, 0, z0)); else {
    bag.at(x0, 0, z0).skin(SKIN.pedra).box(52, 3.4, 5, 0xaca08b, 0, 0.1, 0).skin().box(52.3, 0.25, 5.3, 0xc9bda6, 0, 1.85, 0);
    for (let x = -25; x <= 25; x += 5) bag.cyl(0.17, 0.24, 0.45, 12, 0x2b2b2e, x, 2.15, 2.1).cyl(0.26, 0.2, 0.16, 12, 0x2b2b2e, x, 2.44, 2.1).cyl(0.23, 0.23, 0.07, 12, 0xd9c08a, x, 2.15, 2.1);
    }
    for (const px of [x0 - 18, x0 + 18]) {
      claim(px - 2, z0 + 5, 4.5);
      terrain.clearGrass(px - 2, z0 + 9, 4, 16);
      if (site.jetty) site.jetty(bag.at(px, 0, z0 + 3)); else for (let k = 0; k < 9; k++) bag.at(px, 0, z0 + 3 + k * 1.6).box(3.2, 0.16, 1.5, k % 2 ? 0x8d6b4a : 0x7d5d40, 0, 2.0, 0).cyl(0.16, 0.16, 5, 6, 0x5b4634, -1.5, 0.1, 0).cyl(0.16, 0.16, 5, 6, 0x5b4634, 1.5, 0.1, 0);
    }
    for (const x of [x0 - 8, x0 + 8]) { // guindastes
      if (site.crane) { site.crane(bag.at(x, 1.9, z0 + 0.5, 0.2)); continue; }
      bag.at(x, 1.9, z0 + 0.5, 0.2).box(2.3, 0.3, 2.3, 0x8f8877, 0, 0.15, 0).cyl(0.62, 0.8, 0.5, 16, 0x3b3f45, 0, 0.5, 0).cyl(0.42, 0.5, 1.6, 14, 0x3b3f45, 0, 1.4, 0).cyl(0.85, 0.85, 0.16, 18, 0x26262b, 0, 2.2, 0);
      bag.box(1.8, 1.7, 2.2, 0xc2473a, 0, 3.12, -0.3).box(1.86, 0.1, 2.26, 0xf4ead0, 0, 2.6, -0.3).box(2.1, 0.12, 2.5, 0x55606b, 0, 4.02, -0.3).box(1.5, 0.9, 0.7, 0x4a4b50, 0, 2.9, -1.6);
      bag.box(1.3, 0.7, 0.05, 0xf4ead0, 0, 3.4, 0.81).skin(SKIN.vitrine).box(1.16, 0.58, 0.08, 0x4f6f7d, 0, 3.4, 0.81).skin().box(0.06, 0.6, 0.1, 0xf4ead0, 0, 3.4, 0.81);
      for (const s of [-1, 1]) bag.box(0.05, 0.7, 0.8, 0xf4ead0, s * 0.9, 3.4, 0.05).skin(SKIN.vitrine).box(0.08, 0.58, 0.66, 0x4f6f7d, s * 0.9, 3.4, 0.05).skin();
      const reach = 12, up = 0.62, tip = [3.0 + Math.sin(up) * reach, 0.7 + Math.cos(up) * reach]; // ponta da lança: altura e alcance
      lattice(bag.tilted(0, 3.0, 0.7, -up), reach, 0.42, 0xd9a13a);
      bag.at(x, 1.9, z0 + 0.5, 0.2).cyl(0.24, 0.24, 0.16, 14, 0x3b3f45, 0, tip[0], tip[1], 0, 0, P2);
      for (const s of [-0.3, 0.3]) { const h = tip[0] - 4.1, d = tip[1] + 1.2; bag.cyl(0.025, 0.025, Math.hypot(h, d), 5, 0x222222, s * 0.6, 4.1 + h / 2, -1.2 + d / 2, Math.atan2(d, h)); }
      hook(bag, 0, tip[0], tip[1] + 0.1, 4.2); crate(bag, 0, tip[0] - 5.45, tip[1] + 0.1, 1);
      for (const s of [-1, 1]) bag.cyl(0.015, 0.015, 0.55, 4, 0x222222, s * 0.2, tip[0] - 4.42, tip[1] + 0.1, 0, 0, s * 0.75);
    }
    for (let i = 0; i < 22; i++) { const x = x0 - 22 + r() * 46; bag.at(x, 1.97, z0 - 1.8 + r() * 1.8, r() * 0.5); r() > 0.5 ? crate(bag, 0, 0, 0, 0.85) : barrel(bag, 0, 0, 0); }
    for (let i = 0; i < 7; i++) peg(x0 - 20 + r() * 42, 1.97, z0 + r(), i % 2 ? { role: 'marujo' } : undefined);
    boat(x0, z0 + 13.5, P2, 2.6, 0x2f4f66, true); boat(x0 - 14.4, z0 + 12, 0.1, 1.2, 0xa8452f, true); boat(x0 + 24, z0 + 14, 0.4, 1.3, 0x3d6b62);
    for (let x = -28; x <= 28; x += 4) { claim(x0 + x, z0 - 1, 4.5); claim(x0 + x, z0 + 6, 5); }
    terrain.clearGrass(x0, z0, 54, 7);
    // Galpões
    for (const [x, c] of [[x0 - 24, 0xa8604a], [x0 + 18, 0x8f9a8a]]) {
      const z = z0 - 4.5, y = Y(x, z);
      claim(x, z, 5.5);
      if (site.warehouse) { site.warehouse(bag.at(x, y - 0.2, z), c); continue; }
      bag.at(x, y - 0.2, z).skin(SKIN.tijolo).box(9, 3.6, 4.6, c, 0, 1.8, 0).skin().roof(5.6, 1.6, 9.8, 0x55606b, 0, 3.6, 0, P2);
      for (const q of [-2.2, 2.2]) { // portões de correr, com travessas
        bag.box(2.5, 2.7, 0.08, 0xf4ead0, q, 1.4, 2.31).skin(SKIN.tabua).box(2.2, 2.4, 0.14, 0x3d6b62, q, 1.3, 2.33).skin();
        for (const y of [0.3, 1.3, 2.35]) bag.box(2.2, 0.13, 0.2, 0x2f554e, q, y, 2.33);
        bag.box(2.9, 0.08, 0.2, 0x3a3a3e, q, 2.72, 2.36).box(1.0, 0.6, 0.1, 0xf4ead0, q, 3.15, 2.3).skin(SKIN.vitrine).box(0.86, 0.46, 0.14, 0x4f6f7d, q, 3.15, 2.3).skin();
      }
      bag.box(9.9, 0.1, 0.16, 0xf4ead0, 0, 3.62, 2.72).box(0.12, 0.6, 0.12, 0x26302e, 0, 2.9, 2.45).cyl(0.1, 0.26, 0.2, 12, 0x26302e, 0, 3.05, 2.75).skin(SKIN.lampada).ball(0.1, 0xffe7a0, 0, 2.93, 2.75, 1).skin();
    }
  }

  // ---------- Farol
  for (const [x, z] of PLACES.lighthouses) {
    const y = Math.max(1, Y(x, z));
    lighthouse(bag.at(x, y - 0.6, z));
    const beacon = createBeacon();
    beacon.object.position.set(x, y + 12.3, z); beacon.object.rotation.y = x;
    scene.add(beacon.object); movers.push(beacon.update);
    claim(x, z, 5);
  }

  // ---------- Mina
  for (const [x, z] of PLACES.mines) {
    const y = Y(x, z);
    if (site.mine) site.mine(bag.at(x, y - 0.2, z, 0.2)); else {
    bag.at(x, y - 0.2, z, 0.2).skin(SKIN.tabua).box(5, 3, 6, 0x8d6b4a, 0, 1.5, 0).skin().roof(6, 1.8, 6.8, 0x55606b, 0, 3, 0);
    for (const s of [-1, 1]) for (const q of [-1, 1]) bag.box(0.24, 9.2, 0.24, 0x4a3a2c, s * 0.95, 4.6, 5.4 + q * 0.95, q * 0.07, 0, -s * 0.07 * -1);
    for (const h of [2.5, 5, 7.5]) bag.box(2, 0.16, 0.16, 0x4a3a2c, 0, h, 4.4).box(2, 0.16, 0.16, 0x4a3a2c, 0, h, 6.4).box(0.16, 0.16, 2, 0x4a3a2c, -1, h, 5.4).box(0.16, 0.16, 2, 0x4a3a2c, 1, h, 5.4);
    }
    const wh = new Bag().cyl(1.2, 1.2, 0.16, 20, 0xc2473a, 0, 0, 0, 0, 0, P2).cyl(0.95, 0.95, 0.2, 20, 0x2b2b2e, 0, 0, 0, 0, 0, P2);
    for (let i = 0; i < 4; i++) wh.box(0.22, 2.2, 0.12, 0xc2473a, 0, 0, 0, Math.PI * i / 4);
    const m = (site.wheel ? site.wheel() : wh).mesh(matte); m.position.set(x + Math.sin(0.2) * 5.4, y + 9.2, z + Math.cos(0.2) * 5.4); m.rotation.order = 'YXZ'; m.rotation.y = 0.2; scene.add(m);
    movers.push(dt => { m.rotation.x += dt * 1.2; m.updateMatrixWorld(true); });
    for (let i = 0; i < 60; i++) bag.at(x + 1 + (r() - 0.5) * 6, Y(x, z + 14) + r() * 0.9, z + 12 + (r() - 0.5) * 6), site.coal ? site.coal(bag, 0.4 + r() * 0.5, i) : bag.ball(0.4 + r() * 0.5, i % 3 ? 0x232328 : 0x303037, 0, 0, 0, 0);
    claim(x, z, 6); claim(x, z + 12, 5);
  }

  // ---------- Ponte de estrada e passagens de nível
  for (const p of roads) for (let i = 0; i < p.length - 1; i++) {
    const [x, z] = p[i], [x1, z1] = p[i + 1], l = Math.hypot(x1 - x, z1 - z), mx = (x + x1) / 2, mz = (z + z1) / 2;
    if (riverDist(mx, mz) < 8) {
      const ry = Math.atan2(x1 - x, z1 - z);
      if (site.roadBridge) { site.roadBridge(bag.at(mx, 1.9, mz, ry), l, i); continue; }
      bag.at(mx, 1.9, mz, ry).box(3.6, 0.3, l + 0.3, 0x8d6b4a, 0, 0, 0);
      for (const s of [-1.75, 1.75]) bag.box(0.12, 0.12, l + 0.2, 0xf4ead0, s, 0.85, 0).box(0.14, 0.9, 0.14, 0xf4ead0, s, 0.45, 0).cyl(0.2, 0.2, 3.4, 6, 0x5b4634, s * 0.8, -1.6, 0);
    }
  }
  const crossings = [], armGeo = new Bag();
  for (let i = 0; i < 8; i++) armGeo.box(0.12, 0.16, 0.5, i % 2 ? 0xf7f1e2 : 0xc2473a, 0, 0, 0.35 + i * 0.5);
  const gate = (site.gate ? site.gate() : armGeo).geometry();
  // Uma passagem em cada via que a estrada cruza.
  const meet = [];
  for (const p of roads) for (const e of sim.edges) {
    let best = null;
    if (e.station < 0) for (let i = 0; i <= e.count; i += 2) for (let j = 1; j < p.length - 1; j++) {
      const d = Math.hypot(p[j][0] - e.p[i * 3], p[j][1] - e.p[i * 3 + 2]);
      if (d < 2.4 && !e.tunnel[i] && (!best || d < best.d)) best = { d, e, s: i * e.len / e.count };
    }
    if (best) meet.push(best);
  }
  for (const best of meet) {
    const f = frameAt(best.e, best.s), arms = [];
    if (site.crossing) site.crossing(bag.at(f.x, f.y, f.z, f.ry)); else bag.at(f.x, f.y, f.z, f.ry).box(1.2, 0.1, 4, 0x8d6b4a, 0, 0.35, 0).box(1, 0.3, 4, 0x8d6b4a, 1.45, 0.2, 0).box(1, 0.3, 4, 0x8d6b4a, -1.45, 0.2, 0);
    for (const s of [-1, 1]) {
      if (site.gatePost) site.gatePost(bag, s * 2.7, -s * 2.3); else bag.cyl(0.13, 0.16, 1.4, 8, 0xf7f1e2, s * 2.7, 0.5, -s * 2.3).box(0.5, 0.5, 0.5, 0x3b3f45, s * 2.7, 0, -s * 2.3);
      const m = add(gate, scene, matte, { receive: false });
      m.position.set(f.x + f.lx * s * 2.7 - f.dx * s * 2.3, f.y + 1.2, f.z + f.lz * s * 2.7 - f.dz * s * 2.3);
      m.rotation.set(0, f.ry + (s < 0 ? Math.PI : 0), 0, 'YXZ');
      m.updateMatrixWorld(true); arms.push(m);
    }
    claim(f.x, f.z, 4);
    crossings.push({ f, arms, a: 0, near: false });
  }
  const probe = new Float32Array(3);
  let wait = 0;
  movers.push(dt => {
    const look = (wait -= dt) <= 0; // procurar trens 5 vezes por segundo basta
    if (look) wait = 0.2;
    for (const c of crossings) {
      let near = look ? false : c.near;
      if (look) for (let i = 0; i < sim.trains.length; i++) for (let b = -14; b < sim.trains[i].length + 6; b += 4) {
        const t = sim.trains[i], e = sim.edges[t.path[0]];
        if (b < 0) sampleEdge(e, t.s - b, probe); else sampleTrain(sim, t, b, probe);
        if (Math.hypot(probe[0] - c.f.x, probe[2] - c.f.z) < 9) near = true;
      }
      c.near = near;
      const goal = near ? 0 : 1;
      if (c.a === goal) continue;
      c.a = ease(c.a, goal, dt * 2.5);
      for (const arm of c.arms) { arm.rotation.x = -c.a * 1.35; arm.updateMatrixWorld(true); }
    }
  });

  // ---------- Margens: pedras com esteira, juncos e folhas boiando
  for (const k of riverRocks) { bag.at(k.x, -0.12, k.z); rock(bag, r, k.size); }
  for (let i = 0; i < PLACES.trees * 6; i++) {
    const x = (r() - 0.5) * (SIZE.w - 24), z = (r() - 0.5) * (SIZE.h - 24), y = Y(x, z), calm = y > -0.9 && y < 0.6 && (riverDist(x, z) < 9 || (Math.abs(x) < SIZE.w / 2 && PLACES.ponds?.some(([a, b, q]) => Math.hypot(x - a, z - b) < q)));
    if (!calm || terrain.trackDist(x, z) < 5 || terrain.roadDist(x, z) < 3 || noise(x * 0.2, z * 0.2) < 0.45) continue;
    if (y > -0.35) reeds(bag.at(x, y - 0.05, z), r); else if (r() < 0.3) lilies(bag.at(x, -0.3, z), r);
  }

  // ---------- Árvores: cada espécie no lugar que combina com ela
  const trees = {}, plant = (kind, x, y, z) => (trees[kind] ??= []).push([x, y, z]);
  for (let i = 0, k = 0; i < PLACES.trees * 10 && k < PLACES.trees; i++) {
    const x = (r() - 0.5) * (SIZE.w - 24), z = (r() - 0.5) * (SIZE.h - 24), y = Y(x, z);
    const high = y > 5, dens = noise(x * 0.07 + 40, z * 0.07), grove = noise(x * 0.045 + 7, z * 0.045 + 90), q = r();
    if (y > 17 || r() > (high ? 0.9 : (dens - 0.42) * 2.6) || !free(x, z, 0.5, 4.6) || steep(x, z) > 1.15) continue;
    k++;
    const rd = riverDist(x, z);
    plant(high ? (q < 0.85 ? 'pinheiro' : 'arbusto') : rd < 14 && q < 0.45 ? 'salgueiro' : q > 0.8 ? 'arbusto' : q < 0.045 ? 'ipe'
      : grove < 0.33 ? (q < 0.6 ? 'pinheiro' : 'cipreste') : grove > 0.68 ? (q < 0.65 ? 'betula' : 'carvalho') : q < 0.12 ? 'macieira' : q < 0.2 ? 'cipreste' : 'carvalho', x, y, z);
  }
  // Postes ao longo das ruas, um de cada lado. Vêm por último e sem sorteio: nada mais no mapa muda de lugar.
  for (const p of roads) {
    let walked = 5, side = 1;
    for (let i = 1; i < p.length; i++) {
      const [x0, z0] = p[i - 1], [x1, z1] = p[i], l = Math.hypot(x1 - x0, z1 - z0) || 1;
      if ((walked += l) < 11) continue;
      const x = x1 - (z1 - z0) / l * 2.1 * side, z = z1 + (x1 - x0) / l * 2.1 * side, near = busy.some(b => Math.hypot(b[0] - x, b[1] - z) < Math.min(b[2], 2.7) + 0.2);
      if (near || Y(x, z) < 1.15 || terrain.trackDist(x, z) < 3.4 || terrain.roadDist(x, z) < 1.7 || riverDist(x, z) < 6 || Object.values(trees).some(list => list.some(t => Math.hypot(t[0] - x, t[2] - z) < 1.3))) { walked = 9; side = -side; continue; }
      lamp(bag.at(x, Y(x, z), z, Math.atan2(x1 - x0, z1 - z0)));
      walked = 0; side = -side;
    }
  }
  for (let i = 0; i < PLACES.rocks; i++) { // pedras na encosta e na praia
    const x = (r() - 0.5) * (SIZE.w - 24), z = (r() - 0.5) * (SIZE.h - 22), y = Y(x, z);
    if (y < 0.1 || terrain.trackDist(x, z) < 4.5 || (y > 1.1 && y < 7) || y > 17 || busy.some(b => Math.hypot(b[0] - x, b[1] - z) < b[2] + 0.5)) continue;
    bag.at(x, y, z); rock(bag, r, 0.35 + r() * r() * 1.3);
  }

  if (site.room) world.add(site.room()); else {
  const around = new Bag(); // o quarto é grande e simples: uma malha só
  room(around);
  const far = around.mesh(matte);
  far.renderOrder = 4; // por último: o mar e a ilha já taparam quase todo o assoalho
  far.name = 'quarto';
  world.add(far);
  }
  busy.length = 0; // só servia para achar lugar vago
  return { trees, update(dt, t) { for (let i = 0; i < movers.length; i++) movers[i](dt, t); } };
}

/** A bandeja da maquete e o quarto em volta. */
function room(bag) {
  const { w, d } = BOARD, wood = 0xa8713f, floorY = -7, k = Math.max(1, w / 320); // k afasta tudo numa bandeja maior
  for (const s of [-1, 1]) {
    bag.at().box(w + 10, 8.4, 5, wood, 0, -2.6, s * (d / 2 + 2.5)).box(w + 10.6, 0.8, 5.8, 0xc48a52, 0, 1.8, s * (d / 2 + 2.5));
    bag.box(5, 8.4, d, wood, s * (w / 2 + 2.5), -2.6, 0).box(5.8, 0.8, d + 10.6, 0xc48a52, s * (w / 2 + 2.5), 1.8, 0);
    for (const q of [-1, 1]) bag.box(8, 9.4, 8, 0x8a5a30, s * (w / 2 + 2.5), -2.2, q * (d / 2 + 2.5)).cyl(1.3, 1.3, 0.5, 16, 0xe0b04a, s * (w / 2 + 2.5), 2.6, q * (d / 2 + 2.5));
  }
  const tones = [0x8b6547, 0x936c4c, 0x836042, 0x977151];
  for (let i = -16 * k; i < 16 * k; i++) for (let j = -2 * k; j < 2 * k; j++) bag.at().box(29.7, 1, 239, tones[(i * 7 + j * 3 + 100) % 4], i * 30 + 15, floorY - 0.5, j * 240 + (i % 2 ? 60 : -30));
  // Lápis
  const pencil = (x, z, ry, c) => bag.at(x * k, floorY + 4, z * k, ry).cyl(4, 4, 90, 6, c, 0, 0, 0, P2).cyl(4.2, 4.2, 6, 12, 0xc9ced2, 0, 0, -48, P2).cyl(4, 4, 7, 12, 0xe58f8f, 0, 0, -54, P2).cyl(1.2, 4, 12, 6, 0xe8c79a, 0, 0, 51, P2).cyl(0.05, 1.2, 4.5, 6, c, 0, 0, 59.2, P2);
  pencil(40, 158, 1.35, 0xe0a526); pencil(-70, 172, 1.8, 0xb8322a); pencil(-60, -165, 1.5, 0x3f6fa3);
  // Blocos de montar
  const cube = (x, z, s, ry, c, y = 0) => bag.at(198 * Math.sign(x) * (k - 1) * 0.9 + x, floorY + s / 2 + y, z, ry).box(s, s, s, 0xe9cfa0, 0, 0, 0).box(s * 0.78, s * 0.78, s + 0.6, c, 0, 0, 0).box(s + 0.6, s * 0.78, s * 0.78, c, 0, 0, 0).box(s * 0.78, s + 0.6, s * 0.78, c, 0, 0, 0)
    .box(s * 0.58, s * 0.58, s + 0.9, 0xf4e6c6, 0, 0, 0).box(s + 0.9, s * 0.58, s * 0.58, 0xf4e6c6, 0, 0, 0).box(s * 0.58, s + 0.9, s * 0.58, 0xf4e6c6, 0, 0, 0);
  cube(198, 40, 26, 0.3, 0xb8322a); cube(204, 74, 26, -0.2, 0x3f6fa3); cube(201, 56, 24, 0.6, 0x5b8a57, 26.8);
  cube(-200, -50, 26, 0.5, 0xe0a526); cube(-205, 20, 22, 0.1, 0x5b8a57); cube(110, -160, 24, 0.4, 0xb8322a);
  // Bolinhas de gude
  for (const [x, z, c] of [[-190, 80, 0x3f8f8a], [-178, 96, 0xc2473a], [150, 150, 0x3f6fa3], [166, 158, 0xe0a526], [20, -150, 0x8a5b91]]) bag.at(x * k, floorY + 5, z * k).ball(5, c, 0, 0, 0, 4);
}
