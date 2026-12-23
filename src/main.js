import * as T from '../vendor/three.min.js';
import { createSim, step, sampleTrain, toggleSwitch, DT } from './core/sim.js';
import { createWorld } from './world/world.js';
import { createRide } from './world/ride.js';
import { createCamera } from './engine/camera.js';
import { createLoop } from './engine/loop.js';
import { createStage } from './engine/stage.js';
import { createUI, createTime, write } from './ui.js';
import { setHour } from './engine/daylight.js';
import { VIEW } from './core/map.js';
import { art } from './art/catalog.js';

const canvas = document.querySelector('canvas');
const stage = createStage(canvas, undefined, Math.max(190, VIEW.size * 0.95));

const sim = createSim(art.stock);
// ?ilhas=4 repete a ilha 4 x 4, para testar mapas grandes.
const world = await createWorld(stage, sim, { repeat: Number(new URLSearchParams(location.search).get('ilhas')) || 1 }), { rails } = world;
const view = createCamera(canvas, VIEW);
const ride = createRide(stage, sim, world, canvas, view), ui = createUI(sim, view, ride, world.water.params);
// ?hora=20 abre parado nesse horário.
const asked = parseFloat(new URLSearchParams(location.search).get('hora')), day = createTime(asked >= 0 && asked < 24 ? asked : 9.5, !(asked >= 0));

// Clique: distância na tela até desvios e trens.
const v = new T.Vector3(), tmp = new Float32Array(3);
const screenDist = (px, py) => Math.hypot((v.x + 1) / 2 * innerWidth - px, (1 - v.y) / 2 * innerHeight - py);
view.onClick = (px, py) => {
  let best = 34, hit = null;
  for (const w of rails.switches.list) {
    v.copy(w.mark.position).project(view.cam);
    const d = screenDist(px, py);
    if (d < best) { best = d; hit = w; }
  }
  if (hit) {
    ui.toast(toggleSwitch(sim, hit.node) ? 'Desvio alterado' : 'Desvio travado: há um trem passando');
    return;
  }
  best = Math.max(26, innerHeight / view.size * 2.5);
  let pick = -1;
  for (const t of sim.trains) for (let b = 1; b < t.length; b += 2) {
    sampleTrain(sim, t, b, tmp);
    v.set(tmp[0], tmp[1] + 1.5, tmp[2]).project(view.cam);
    const d = screenDist(px, py);
    if (d < best) { best = d; pick = t.id; }
  }
  if (pick >= 0) ui.pick(pick);
};

let settled = Infinity, acc = 0, uiAt = 0, fpsAt = 0, time = 0;
const target = new Float32Array(3);
const loop = createLoop(stage.renderer.getContext(), (raw, unlocked) => {
  const dt = Math.min(0.1, raw);
  time += dt;
  acc += dt;
  while (acc >= DT) { step(sim); acc -= DT; }

  const lag = DT - acc;
  if (view.follow >= 0) {
    const t = sim.trains[view.follow];
    sampleTrain(sim, t, t.length * 0.35 + t.v * lag, target);
    target[1] += 1.5;
  }
  if (!ride.on) view.update(dt, view.follow >= 0 ? target : null);
  day.update(dt);
  setHour(day.hour);
  const eye = ride.on ? ride.view : view;
  world.update(dt, time, eye, lag);
  ride.update(dt, time);
  if ((uiAt += dt) > 0.2) { uiAt = 0; ui.tick(); }
  if ((fpsAt += dt) > 0.5) { fpsAt = 0; showFps(); }
  // Enquanto a ilha é montada, quadro lento é da abertura: não é motivo para baixar a resolução.
  stage.render(eye, raw, !unlocked && performance.now() > settled);
});

const fps = document.querySelector('#fps'), detail = document.querySelector('#medida'), unlock = document.querySelector('#destravar');
function showFps() {
  write(fps, `${Math.round(loop.fps)} FPS`);
  write(detail, `${(1000 / (loop.fps || 1)).toFixed(1)} ms por quadro, pior ${loop.worst.toFixed(0)} ms. Imagem de ${stage.width}×${stage.height}`);
}
let relock = 0;
function setUnlocked(on) {
  clearTimeout(relock);
  if (on) relock = setTimeout(setUnlocked, 60000, false); // medir esquenta a máquina: não fica ligado para sempre
  stage.measure(on);
  loop.setUnlocked(on);
  unlock.setAttribute('aria-pressed', on);
}
const limit = document.querySelector('#limite');
function setLimited(on) { loop.limited = on; limit.setAttribute('aria-pressed', on); }
limit.onclick = () => { setLimited(!loop.limited); try { localStorage.setItem('limite', loop.limited ? '60' : 'livre'); } catch {} };
let savedLimit = null;
try { savedLimit = localStorage.getItem('limite'); } catch {} // navegador com armazenamento bloqueado
setLimited(savedLimit !== 'livre');
unlock.onclick = () => setUnlocked(!loop.unlocked);
window.sodor = { ride, day, sim, view, stage, world, loop };
loop.start();
const opening = setInterval(() => { if (world.chunks.ready) { clearInterval(opening); sodor.openedIn = performance.now(); settled = sodor.openedIn + 1500; document.body.classList.add('pronto'); } }, 30);
