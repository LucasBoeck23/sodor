// Vista de dentro da cabine: câmera em primeira pessoa presa à locomotiva.
//
// view tem os mesmos campos da câmera de cima (engine/camera.js) e first = true. Quem precisa desenhar diferente
// de perto do chão (blocos, grama, água, sombra) olha só para esse campo.
import * as T from '../../vendor/three.min.js';
import { createCabin as original } from '../components/cabin.js';
import { createTunnels } from './tunnels.js';
import { sight } from '../engine/unseen.js';
import { lightUniforms } from '../engine/daylight.js';
import { art } from '../art/catalog.js';
import { frontOf } from '../core/sim.js';

const { createSky, cabin: ROOM } = art, createCabin = art.createCabin ?? original;
const SIDE = 0.45, HOME = { y: ROOM.eye, z: ROOM.stand ?? -2.42 }, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function createRide(stage, sim, world, canvas, over) {
  const cam = new T.PerspectiveCamera(64, 1, 0.05, 1000), focus = { x: 0, y: 0, z: 0 };
  const view = { first: true, cam, x: 0, y: 0, z: 0, az: 0, el: 0.66, size: 34, aspect: 1, fov: 64, focus, forward: new T.Vector3() };
  const sky = createSky(stage.scene), tunnels = createTunnels(sim), cabins = new Map();
  if (tunnels) stage.world.add(tunnels);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const at = new T.Vector3(), head = new T.Euler(0, 0, 0, 'YXZ'), turn = new T.Quaternion(), keys = new Set(), pts = new Map();
  let yaw = 0, pitch = 0, goalX = null, shade = 0, zoom = 64, cabin = null;

  const ride = { train: -1, view, get on() { return ride.train >= 0; }, enter, leave, swap, update, onLeave: null };
  function reset() { at.set(-0.34, HOME.y, HOME.z); yaw = 0.02; pitch = -0.2; goalX = null; view.fov = zoom = 72; }
  /** Troca só o que se vê de cima pelo que se vê de dentro. */
  function dress(on) {
    sight.all = on;
    over.locked = on;
    if (tunnels) tunnels.visible = on;
    world.setInside(on);
    if (!on) { sky.update(false); lightUniforms.uShade.value = 0; for (const g of lightUniforms.uGlow.value) g.w = 0; keys.clear(); pts.clear(); }
    document.body.classList.toggle('cabine', on);
    stage.touch();
  }
  function enter(i) {
    if (ride.train === i || !sim.trains[i]) return;
    if (cabin) cabin.show(false); else { reset(); dress(true); }
    ride.train = i;
    if (!cabins.has(i)) cabins.set(i, createCabin(sim.trains[i].spec, world.trains.models(i)));
    cabin = cabins.get(i);
    cabin.show(true);
    shade = 0;
  }
  function leave() {
    if (!ride.on) return;
    cabin.show(false);
    cabin = null; ride.train = -1;
    dress(false);
    ride.onLeave?.();
  }
  /** Vai para o outro lado da cabine: maquinista à direita, foguista à esquerda. */
  function swap() { goalX = at.x < 0 ? SIDE : -SIDE; }

  canvas.addEventListener('pointerdown', e => { if (ride.on) { canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); } });
  canvas.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId);
    if (!p || !ride.on) return;
    const k = view.fov / 57.3 / canvas.clientHeight;
    yaw += (e.clientX - p[0]) * k; pitch = clamp(pitch + (e.clientY - p[1]) * k, -1.35, 1.2);
    p[0] = e.clientX; p[1] = e.clientY;
  });
  for (const end of ['pointerup', 'pointercancel']) canvas.addEventListener(end, e => pts.delete(e.pointerId));
  canvas.addEventListener('wheel', e => { if (ride.on) zoom = clamp(zoom * Math.exp(clamp(e.deltaY, -120, 120) * 0.0012), 24, 84); }, { passive: true });
  addEventListener('keydown', e => { if (ride.on && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest?.('input,select')) keys.add(e.code); });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
  const held = (a, b) => (keys.has(a) || keys.has(b) ? 1 : 0);

  /** Anda dentro da cabine. Dá para pôr a cabeça para fora só pelo vão das janelas laterais. */
  function walk(dt) {
    const go = (held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown')) * dt * 1.5, side = (held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft')) * dt * 1.5, s = Math.sin(yaw), c = Math.cos(yaw);
    if (go || side) goalX = null;
    let x = at.x + go * s - side * c, z = at.z + go * c + side * s;
    if (goalX !== null) { x += (goalX - x) * (1 - Math.exp(-dt * 6)); if (Math.abs(goalX - x) < 0.01) goalX = null; }
    const [back, ahead] = ROOM.door(sim.trains[ride.train].spec), opening = z > back && z < ahead;
    if (Math.abs(at.x) > 0.8) z = clamp(z, back + 0.01, ahead - 0.01); // com a cabeça para fora, o vão segura
    at.x = clamp(x, opening ? -1.42 : -0.78, opening ? 1.42 : 0.78);
    at.z = clamp(z, -2.62, Math.abs(at.x) < 0.42 ? -1.78 : ROOM.near);
  }
  /** A locomotiva está dentro do túnel? */
  function covered(t) {
    let s = t.s - t.vehicles[0].mid - t.vehicles[0].off + 2, i = 0;
    while (s < 0 && i < t.pathLen - 1) s += sim.edges[t.path[++i]].len;
    const e = sim.edges[t.path[i]];
    return e.tunnel[Math.round(clamp(s / e.len, 0, 1) * e.count)];
  }

  /** Depois de os trens se moverem. */
  function update(dt, time) {
    if (!ride.on) return;
    const t = sim.trains[ride.train], { object } = world.trains.models(ride.train)[0];
    walk(dt);
    if (keys.has('KeyQ')) yaw += dt * 1.4;
    if (keys.has('KeyE')) yaw -= dt * 1.4;
    shade += ((covered(t) ? 1 : 0) - shade) * (1 - Math.exp(-dt * 5));
    lightUniforms.uShade.value = shade;
    cabin.update(dt, time, t);
    const shake = calm.matches ? 0 : Math.min(1, t.v / 5);
    cam.position.set(at.x * art.cabin.width + Math.sin(t.odo * 0.9) * 0.006 * shake, at.y + (Math.sin(t.odo * 1.9) * 0.005 + Math.sin(t.odo * 4.7) * 0.002) * shake, at.z).applyMatrix4(object.matrixWorld);
    head.set(pitch, yaw + Math.PI, Math.sin(t.odo * 0.6) * 0.003 * shake);
    cam.quaternion.copy(object.quaternion).multiply(turn.setFromEuler(head));
    view.aspect = canvas.clientWidth / canvas.clientHeight;
    view.fov += (zoom - view.fov) * (1 - Math.exp(-dt * 9));
    // Em pé no celular, a altura manda; deitado ou no monitor, o ângulo é o do olho.
    if (cam.fov !== view.fov || cam.aspect !== view.aspect) { cam.fov = view.fov; cam.aspect = view.aspect; cam.updateProjectionMatrix(); }
    cam.updateMatrixWorld();
    cam.getWorldDirection(view.forward);
    view.x = cam.position.x; view.y = cam.position.y; view.z = cam.position.z;
    const e = object.matrixWorld.elements;
    focus.x = view.x + e[8] * 26; focus.y = view.y; focus.z = view.z + e[10] * 26;
    sky.update(true, time);
  }
  return ride;
}
