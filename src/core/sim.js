// Simulação pura: não conhece gráfico. Passo fixo e sem alocação por quadro.
// Regra de segurança: cada via é um bloco e só um trem pode ser dono dela.
import { buildTrack, sampleEdge } from './track.js';
import { TRAINS } from './map.js';

export const DT = 1 / 60;
export const DWELL = 7;
const ACC = 1.6, BRAKE = 3.2, MAX_PATH = 8;
/** Medidas dos veículos: len = comprimento, axle = do meio até o eixo da ponta, front = da frente até a origem do modelo (sem ela, a metade).
 * Cada direção artística pode ter as suas (art.stock); as regras de circulação são as mesmas. */
export const STOCK = { loco: { len: 6.2, axle: 1.7 }, tender: { len: 3.8, axle: 1.1 }, wagon: { len: 4.4, axle: 1.25 }, gap: 0.45 };
export const frontOf = dim => dim.front ?? dim.len / 2;
/** Medida de um veículo do trem. spec.model escolhe uma locomotiva de stock.models; o estilo que não a tiver usa a comum. */
export function dimOf(stock, kind, spec) {
  const own = stock.models?.[spec.model]?.[kind];
  return own ?? (kind === 'coach' ? stock.coach ?? stock.wagon : kind === 'loco' && spec.tender && stock.goods || stock[kind]);
}

export const RUNNING = 0, AT_STATION = 1, WAIT_SIGNAL = 2, HELD = 3;

export function createSim(stock = STOCK) {
  const { nodes, edges } = buildTrack();
  const trains = TRAINS.map((spec, id) => {
    const vehicles = [];
    let at = 0;
    // mid = ponto entre os dois apoios; off = quanto a origem do modelo fica atrás dele
    const push = kind => { const dim = dimOf(stock, kind, spec); vehicles.push({ kind, mid: at + frontOf(dim), axle: dim.axle, off: dim.off ?? 0 }); at += dim.len + stock.gap; };
    push('loco');
    if (spec.tender) push('tender');
    for (let i = 0; i < (spec.wagons ?? 0); i++) push('wagon');
    for (let i = 0; i < (spec.coaches ?? 0); i++) push('coach');
    const edge = edges.find(e => e.name === spec.start);
    edge.owner = id;
    const path = new Int16Array(MAX_PATH).fill(-1);
    path[0] = edge.id;
    // Trem comprido começa com a cauda ainda no desvio de entrada: segura também a via de trás, como se tivesse vindo dela.
    const length = at - stock.gap, gate = nodes[edge.from], from = edges[gate.ins[0]];
    let pathLen = 1;
    if (edge.signal - length < gate.clear && from.owner < 0 && gate.lockedBy < 0) { from.owner = id; path[1] = from.id; pathLen = 2; if (gate.outs.length > 1) { gate.lockedBy = id; gate.sw = gate.outs.indexOf(edge.id); } }
    return {
      id, spec, vehicles, length, path, pathLen, next: -1,
      s: edge.signal, v: 0, odo: 0, throttle: 0.8, go: true, state: AT_STATION,
      dwell: 1.5 + id * 2.5, served: false, cargo: 0, wanted: spec.cargo, load: 0,
    };
  });
  return { nodes, edges, trains, stock, auto: true, time: 0 };
}

export function toggleSwitch(sim, node) {
  if (node.outs.length < 2 || node.lockedBy >= 0) return false;
  node.sw ^= 1;
  return true;
}

/** Tenta reservar o próximo bloco. Só assim o sinal abre. */
function reserve(sim, t) {
  const node = sim.nodes[sim.edges[t.path[0]].to];
  if (node.outs.length > 1) {
    if (node.lockedBy >= 0 && node.lockedBy !== t.id) return false;
    if (sim.edges[node.outs[node.sw]].owner >= 0) {
      if (!sim.auto || sim.edges[node.outs[node.sw ^ 1]].owner >= 0) return false;
      node.sw ^= 1;
    }
    node.lockedBy = t.id;
  }
  const e = sim.edges[node.outs[node.sw]];
  if (e.owner >= 0) return false;
  e.owner = t.id;
  t.next = e.id;
  return true;
}

function release(sim, t) {
  let back = t.s;
  for (let i = 1; i < t.pathLen; i++) {
    const e = sim.edges[t.path[i]], node = sim.nodes[e.to];
    if (back > t.length + node.clear) {
      for (let j = i; j < t.pathLen; j++) {
        const old = sim.edges[t.path[j]], n = sim.nodes[old.to];
        old.owner = -1;
        if (n.lockedBy === t.id) n.lockedBy = -1;
      }
      t.pathLen = i;
      return;
    }
    back += e.len;
  }
}

function stepTrain(sim, t, dt) {
  const e = sim.edges[t.path[0]];
  const mustStop = e.station >= 0 && !t.served;
  let dist = e.signal - t.s;

  if (t.next < 0 && !mustStop && t.go && dist < t.v * t.v / (2 * BRAKE) + 8) reserve(sim, t);
  if (t.next >= 0) dist = e.len - t.s + sim.edges[t.next].signal;

  let target = t.go ? t.spec.vmax * t.throttle : 0;
  const safe = Math.sqrt(2 * BRAKE * Math.max(0, dist));
  if (target > safe) target = safe;
  if (t.v < target) t.v = Math.min(target, t.v + ACC * dt);
  else t.v = Math.max(target, t.v - BRAKE * 1.5 * dt);
  if (dist < 0.06) t.v = 0;

  t.s += t.v * dt;
  t.odo += t.v * dt;

  if (t.v === 0 && mustStop && dist < 0.06) {
    t.state = AT_STATION;
    t.dwell -= dt;
    // Troca de carga: esvazia o que tem, depois enche com o pedido.
    if (t.cargo !== t.wanted) {
      t.load = t.cargo === 0 ? 0 : t.load - dt * 0.6;
      if (t.load <= 0) { t.load = 0; t.cargo = t.wanted; }
    } else if (t.cargo > 0 && t.load < 1) t.load = Math.min(1, t.load + dt * 0.35);
    const loaded = t.cargo === t.wanted && (t.cargo === 0 || t.load >= 1);
    if (t.dwell <= 0 && loaded) t.served = true;
  } else if (t.v > 0.01) t.state = RUNNING;
  else t.state = t.go ? WAIT_SIGNAL : HELD;

  if (t.s >= e.len && t.next >= 0) {
    t.s -= e.len;
    for (let i = Math.min(t.pathLen, MAX_PATH - 1); i > 0; i--) t.path[i] = t.path[i - 1];
    t.path[0] = t.next;
    t.pathLen = Math.min(t.pathLen + 1, MAX_PATH);
    t.next = -1;
    t.served = false;
    t.dwell = DWELL;
  }
  release(sim, t);
}

export function step(sim, dt = DT) {
  sim.time += dt;
  for (let i = 0; i < sim.trains.length; i++) stepTrain(sim, sim.trains[i], dt);
}

/** Posição de um ponto "back" unidades atrás da frente do trem. */
export function sampleTrain(sim, t, back, out) {
  let s = t.s - back, i = 0;
  while (s < 0 && i < t.pathLen - 1) s += sim.edges[t.path[++i]].len;
  return sampleEdge(sim.edges[t.path[i]], s, out);
}

/** Um sinal está aberto quando o trem daquele bloco já reservou o seguinte. */
export function signalClear(sim, edge) {
  const o = edge.owner;
  return o >= 0 && sim.trains[o].path[0] === edge.id && sim.trains[o].next >= 0;
}
