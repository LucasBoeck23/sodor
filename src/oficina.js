// Oficina: cada componente sozinho em uma base, com seus ajustes. Usa o mesmo código do jogo.
import * as T from '../vendor/three.min.js';
import { createStage } from './engine/stage.js';
import { createCamera } from './engine/camera.js';
import { createField } from './engine/field.js';
import { rng } from './engine/geo.js';
import { art } from './art/catalog.js';
import { clock } from './engine/skins.js';
import { setHour } from './engine/daylight.js';
import { GRASS, FLOWERS } from './components/grass.js';
import { createWater, WATER } from './components/water.js';
import { createSmoke, SMOKE } from './components/smoke.js';
import { TRAINS, CARGOS } from './core/map.js';
import { frontOf, dimOf } from './core/sim.js';
import { noise, smooth } from './world/terrain.js';

const { Bag, matte, createGround, createGrass, createFlowers, createForest, SPECIES, createLocomotive, createTender, createWagon, createBoat, house, church, station, freightYard, waterTower, lighthouse, windmill, castle, roundhouse, barn, rock, reeds, lilies, crop, haystack, well, lamp, cart, bench, person, sheep } = art;
const canvas = document.querySelector('canvas'), $ = s => document.querySelector(s);
const stage = createStage(canvas, 0x6b5a48), view = createCamera(canvas);
art.prepare(stage);

// Chão de teste: um gramado com uma colina e um caminho.
function lawn() {
  const nx = 61, nz = 61, heights = new Float32Array(nx * nz), colors = new Float32Array(nx * nz * 3), mask = new Float32Array(nx * nz), c = new T.Color(), c2 = new T.Color();
  for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) {
    const x = i - 30, z = j - 30, path = Math.abs(z - 9 - Math.sin(x * 0.12) * 3);
    heights[k] = 3 * Math.exp(-((x + 14) ** 2 + (z + 14) ** 2) / 90);
    c.setHex(0x6f9f45).lerp(c2.setHex(0x94b455), noise(x * 0.09, z * 0.09)).lerp(c2.setHex(0xcdb58a), smooth(2.2, 1.2, path)).toArray(colors, k * 3);
    mask[k] = smooth(1.7, 2.7, path);
  }
  return createField({ nx, nz, heights, colors, mask });
}

// Praia de teste: um rio desce até o mar.
function beach() {
  const nx = 61, nz = 61, heights = new Float32Array(nx * nz), colors = new Float32Array(nx * nz * 3), mask = new Float32Array(nx * nz), c = new T.Color(), c2 = new T.Color();
  for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) {
    const x = i - 30, z = j - 30, land = -2.4 + smooth(17, 5, z + Math.sin(x * 0.16) * 3) * 4.4, y = Math.min(land, -1.3 + (land + 1.3) * smooth(2.5, 8, Math.abs(x - Math.sin(z * 0.12) * 3)));
    heights[k] = y;
    c.setHex(0x6f9f45).lerp(c2.setHex(0x94b455), noise(x * 0.09, z * 0.09)).lerp(c2.setHex(0xe6cf98), smooth(1.5, 0.5, y)).toArray(colors, k * 3);
  }
  return createField({ nx, nz, heights, colors, mask });
}

/** Monta um item estático a partir de uma função que desenha em um Bag. */
const still = draw => root => { const b = new Bag(); b.at(); const extra = draw(b); root.add(b.mesh(matte)); if (extra?.object) root.add(extra.object); return extra?.update; };
const RAIL = 0.42;

const ITEMS = {
  'Grama': { size: 24, y: 0.5, params: GRASS, ranges: { altura: [0.1, 1.2], largura: [0.03, 0.3], vento: [0, 1.5], variacao: [0, 1], manchas: [0, 1], brilho: [0, 1] }, build(root) {
    const f = lawn(), g = createGrass(f);
    root.add(createGround(f).tile(-30, -30, 60, 60), g.object);
    return (dt, t) => g.update(dt, t, view);
  } },
  'Flores': { size: 13, y: 0.4, params: FLOWERS, ranges: { quantidade: [0, 1.4], tamanho: [0.05, 0.4], altura: [0.2, 1.2] }, build(root) {
    const f = lawn(), g = createGrass(f), w = createFlowers(f);
    root.add(createGround(f).tile(-30, -30, 60, 60), g.object, w.object);
    return (dt, t) => { g.update(dt, t, view); w.update(dt, t, view); };
  } },
  'Água': { size: 44, y: 0, params: WATER, ranges: { ondas: [0, 1], ritmo: [0, 3], espuma: [0, 1.5], correnteza: [0, 5], brilho: [0, 2] }, build(root) {
    const f = beach(), w = createWater(f, 60, 60, { river: (x, z) => { const c = Math.sin(z * 0.12) * 3, o = x - c; return Math.abs(o) > 9 ? null : { along: z + 40, across: Math.max(-1, Math.min(1, -o / 5)), mask: smooth(14, 5, z), wake: Math.exp(-((o / (0.6 + Math.max(0, z + 8) * 0.16)) ** 2)) * smooth(-9, -8, z) * smooth(2, -7, z) }; } });
    root.add(createGround(f).tile(-30, -30, 60, 60), w.object);
    return w.update;
  } },
  'Fumaça': { size: 20, y: 5, params: SMOKE, ranges: { tamanho: [0.2, 2.5], duracao: [1, 8], subida: [0.5, 5], vento: [0, 4], espalhar: [0, 1.5], densidade: [0.1, 1], fuligem: [0, 1] }, build(root) {
    const s = createSmoke(), b = new Bag().cyl(0.4, 0.6, 2.4, 16, 0x26262b, 0, 1.2, 0);
    root.add(b.mesh(matte), s.object);
    let at = 0;
    return dt => { if ((at += dt) > 0.1) { at = 0; s.emit(0, 2.5, 0); } s.update(dt); };
  } },
  'Árvores': { size: 21, y: 1.5, build(root) {
    const n = Object.keys(SPECIES);
    root.add(...createForest(Object.fromEntries(n.map((k, i) => [k, [0, 1, 2].map(j => [(i - (n.length - 1) / 2) * 3.4 + j * 1.2 - 1, 0, j * 4 - 4])])), rng(9)));
  } },
  ...Object.fromEntries(TRAINS.map(spec => [`Trem ${spec.name}`, { size: 15, y: 2, params: { velocidade: 4 }, ranges: { velocidade: [0, 10] }, build(root, p) {
    const { stock } = art, cars = [];
    const first = dimOf(stock, 'loco', spec), long = first.len + (spec.tender ? 14 : 8);
    let end = long / 2; // engatados na mesma folga do jogo
    const couple = (kind, car) => { const dim = dimOf(stock, kind, spec); cars.push([car, end - frontOf(dim) - (dim.off ?? 0)]); end -= dim.len + stock.gap; };
    couple('loco', createLocomotive(spec));
    if (spec.tender) couple('tender', createTender(spec));
    if (spec.coaches && art.createCoach) couple('coach', art.createCoach(spec));
    else { const w = createWagon(); w.setLoad(spec.cargo, 1); couple('wagon', w); }
    const b = new Bag(), reach = Math.max(12, long / 2 + 3);
    for (const x of [-art.gauge, art.gauge]) b.box(art.gauge > 0.7 ? 0.13 : 0.06, 0.22, reach * 2, 0xa9adb0, x, 0.31, 0);
    for (let z = 0.4 - reach; z < reach; z += 0.85) b.box(2.15, 0.16, 0.36, 0x5d4634, 0, 0.12, z);
    root.add(b.mesh(matte));
    for (const [c, z] of cars) { c.object.position.set(0, RAIL, z); root.add(c.object); }
    let odo = 0;
    return dt => { odo += dt * p.velocidade; for (const [c] of cars) { c.update(odo); c.object.updateMatrixWorld(true); } };
  } }])),
  'Cargas': { size: 16, y: 1.5, build(root) {
    CARGOS.forEach((_, i) => { const w = createWagon(); w.setLoad(i, 1); w.object.position.x = (i - 2) * 3.2; root.add(w.object); });
  } },
  'Casas': { size: 27, y: 2, build: still(b => { const r = rng(4); for (let i = 0; i < house.kinds * 2; i++) house(b.at((i % house.kinds - 2) * 6.6, 0, i < house.kinds ? -4 : 5), r, i % house.kinds); }) },
  'Miudezas': { size: 17, y: 1, build: still(b => {
    const r = rng(6);
    barn(b.at(-6.5, 0, -4, 0.4)); well(b.at(0, 0, -4)); cart(b.at(3.6, 0, -4, 0.6)); lamp(b.at(6.5, 0, -4));
    haystack(b.at(-1.5, 0, 0.5), rng(1)); haystack(b.at(1.2, 0, 0.5), rng(99999)); for (let i = 0; i < 4; i++) rock(b.at(3.5 + i * 1.7, 0.2, 0.5), r, 0.4 + i * 0.2);
    for (let k = 0; k < 3; k++) for (let i = 0; i < 12; i++) crop(b.at(-6 + k * 3.4 + i % 4 * 0.6, 0, 4 + (i / 4 | 0) * 0.7), r, k);
    for (let i = 0; i < 4; i++) reeds(b.at(5 + i * 0.7, 0, 4.5), r); lilies(b.at(9, -0.3, 4.5), r);
  }) },
  'Igreja': { size: 22, y: 5, build: still(church) },
  'Estação': { size: 34, y: 3, build: still(b => station(b, rng(3), 34)) },
  'Pátio de carga': { size: 26, y: 2, build: still(b => freightYard(b, rng(3), 34)) },
  'Caixa d\'água': { size: 12, y: 3, build: still(waterTower) },
  'Moinho': { size: 18, y: 4, build: still(windmill) },
  'Farol': { size: 24, y: 7, build: still(lighthouse) },
  'Castelo': { size: 36, y: 7, build: still(castle) },
  'Depósito': { size: 44, y: 3, build: still(roundhouse) },
  'Barcos': { size: 14, y: 1.5, build(root) {
    const boats = [createBoat(0xa8452f, true), createBoat(0x3d6b62)];
    boats.forEach((b, i) => { b.object.position.x = i * 6 - 3; root.add(b.object); });
    return (dt, t) => boats.forEach(b => b.update(dt, t));
  } },
  'Pessoas e ovelhas': { size: 7, y: 0.6, build: still(b => { const r = rng(8), who = [['chefe', 'parado'], ['carregador', 'parado'], ['mulher', 'parado'], ['homem', 'lendo'], ['crianca', 'acenando'], ['marujo', 'acenando'], ['mulher', 'sentado'], ['homem', 'sentado'], ['homem', 'parado']]; who.forEach(([role, pose], i) => person(b, r, i * 0.75 - 3, 0, 0, { role, pose, turn: 0.25 })); bench(b, 1.87, 0, 0.02, 0.25, 1.9); for (let i = 0; i < 3; i++) sheep(b.at(i * 1.8 - 1.8, 0, -2.2, i)); }) },
};

const plate = new T.Mesh(new T.CylinderGeometry(30, 30, 1, 64), new T.MeshLambertMaterial({ color: 0xb9a888 }));
plate.position.y = -0.52;
plate.receiveShadow = true;
stage.world.add(plate);

let root = null, tick = null, current = '';
function show(name) {
  const item = ITEMS[name];
  if (root) {
    stage.live.remove(root);
    root.traverse(o => { if (o.isInstancedMesh) o.dispose(); });
  }
  root = new T.Group();
  tick = item.build(root, item.params);
  if (typeof tick !== 'function') tick = null;
  stage.live.add(root);
  plate.visible = !['Grama', 'Flores', 'Água'].includes(name);
  stage.touch();
  Object.assign(view, { x: 0, y: item.y, z: 0, tSize: item.size, size: item.size });
  current = name;
  location.hash = encodeURIComponent(name);
  [...$('#itens').children].forEach(b => b.setAttribute('aria-pressed', b.textContent === name));

  const box = $('#ajustes');
  box.replaceChildren();
  for (const [key, [min, max]] of Object.entries(item.ranges || {})) {
    const l = document.createElement('label'), i = document.createElement('input'), o = document.createElement('output');
    Object.assign(i, { type: 'range', min, max, step: (max - min) / 200, value: item.params[key] });
    o.textContent = item.params[key];
    i.oninput = () => { item.params[key] = +i.value; o.textContent = +(+i.value).toFixed(3); };
    l.append(key, i, o);
    box.append(l);
  }
  $('#copiar').hidden = !item.ranges;
}
for (const name of Object.keys(ITEMS)) {
  const b = document.createElement('button');
  b.textContent = name;
  b.onclick = () => show(name);
  $('#itens').append(b);
}
$('#copiar').onclick = async () => {
  const p = Object.fromEntries(Object.entries(ITEMS[current].params).map(([k, v]) => [k, +v.toFixed(3)]));
  try { await navigator.clipboard.writeText(`${current}: ${JSON.stringify(p)}`); $('#copiar').textContent = 'Copiado'; }
  catch { $('#copiar').textContent = 'Não foi possível copiar'; }
  setTimeout(() => { $('#copiar').textContent = 'Copiar ajustes'; }, 1500);
};
$('#luz input').oninput = e => setHour(+e.target.value);
const first = decodeURIComponent(location.hash.slice(1));
show(first in ITEMS ? first : 'Grama');

let last = performance.now(), time = 0;
requestAnimationFrame(function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - last) / 1000, dt = Math.min(0.1, raw);
  last = now;
  time += dt;
  view.update(dt, null);
  clock.value = time;
  tick?.(dt, time);
  art.update(stage);
  stage.render(view, raw);
});
window.oficina = { setHour, stage, view, show, nomes: Object.keys(ITEMS) };
