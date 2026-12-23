// Liga a simulação aos modelos: posiciona cada veículo e solta a fumaça.
import { createLocomotive, createTender, CHIMNEY } from '../components/locomotive.js';
import { createWagon } from '../components/wagon.js';
import { createSmoke } from '../components/smoke.js';
import { sampleTrain, RUNNING, LOCO } from '../core/sim.js';
import { RAIL_TOP } from './rails.js';

export function buildTrains(sim, scene, add) {
  const make = { loco: t => createLocomotive(t.spec, add), tender: (t, v) => createTender(t.spec, v.axle, add), wagon: (t, v) => createWagon(v.axle, add) };
  const views = sim.trains.map(t => t.vehicles.map(v => {
    const model = make[v.kind](t, v);
    scene.add(model.object);
    return { v, model };
  }));
  const smoke = createSmoke();
  scene.add(smoke.object);

  const a = new Float32Array(3), b = new Float32Array(3), last = new Float32Array(sim.trains.length);
  const drawn = new Float64Array(sim.trains.length).fill(-1); // distância já desenhada: trem parado não é recalculado
  return {
    update(dt) {
      for (let i = 0; i < sim.trains.length; i++) {
        const t = sim.trains[i];
        const moved = drawn[i] !== t.odo;
        drawn[i] = t.odo;
        for (let j = 0; j < views[i].length; j++) {
          if (views[i][j].v.kind === 'wagon') views[i][j].model.setLoad(t.cargo, t.load);
          if (!moved) continue;
          const { v, model } = views[i][j], g = model.object;
          sampleTrain(sim, t, v.mid - v.axle, a);
          sampleTrain(sim, t, v.mid + v.axle, b);
          const dx = a[0] - b[0], dy = a[1] - b[1], dz = a[2] - b[2];
          g.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + RAIL_TOP, (a[2] + b[2]) / 2);
          // leve balanço nas emendas dos trilhos
          const sway = v.kind === 'loco' ? 0 : Math.sin(t.odo * 1.3 + j * 1.7) * 0.006 * Math.min(1, t.v / 4);
          g.rotation.set(-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), sway, 'YXZ');
          model.update(t.odo);
          g.updateMatrixWorld(true);
        }
        const running = t.state === RUNNING;
        last[i] += dt;
        if (last[i] > (running ? 0.19 - 0.011 * t.v : 0.32)) {
          last[i] = 0;
          sampleTrain(sim, t, LOCO.len / 2 - CHIMNEY.z, a);
          smoke.emit(a[0], a[1] + RAIL_TOP + CHIMNEY.y, a[2], running ? 1 : 0.4);
        }
      }
      smoke.update(dt);
    },
  };
}
