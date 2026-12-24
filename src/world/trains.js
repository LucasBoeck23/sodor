// Liga a simulação aos modelos: posiciona cada veículo e solta a fumaça.
import * as T from '../../vendor/three.min.js';
import { art } from '../art/catalog.js';
import { sampleTrain, RUNNING, frontOf } from '../core/sim.js';
import { RAIL_TOP } from './rails.js';
import { daylight, lightUniforms } from '../engine/daylight.js';

const { createSmoke, createLocomotive, createTender, createWagon, createCoach, CHIMNEY } = art;
const { uBeams, uBeamAt, uBeamTo } = lightUniforms;

export function buildTrains(sim, scene, add) {
  const make = { loco: t => createLocomotive(t.spec, add), tender: (t, v) => createTender(t.spec, v.axle, add), wagon: (t, v) => createWagon(v.axle, add), coach: (t, v) => createCoach ? createCoach(t.spec, add) : createWagon(v.axle, add) };
  const views = sim.trains.map(t => t.vehicles.map(v => {
    const model = make[v.kind](t, v);
    scene.add(model.object);
    return { v, model };
  }));
  const smoke = createSmoke();
  scene.add(smoke.object);

  const a = new Float32Array(3), b = new Float32Array(3), xs = new Float32Array(8), top = new T.Vector3(), last = new Float32Array(sim.trains.length);
  const drawn = new Float64Array(sim.trains.length).fill(-1); // distância já desenhada: trem parado não é recalculado
  return {
    /** Área que cada veículo ocupa, para engine/steady.js. */
    movers: views.flat().map(({ v, model }) => ({ object: model.object, wide: 1.5, long: v.axle + 2.2 })),
    /** Os veículos do trem i, da locomotiva para trás. */
    models: i => views[i].map(v => v.model),
    /** lag: quanto falta para o próximo passo da simulação, em segundos. O trem é desenhado esse tanto atrás, e assim anda liso em qualquer tela. */
    update(dt, lag = 0) {
      for (let i = 0; i < sim.trains.length; i++) {
        const t = sim.trains[i];
        const late = t.v * lag, odo = t.odo - late, moved = drawn[i] !== odo;
        drawn[i] = odo;
        for (let j = 0; j < views[i].length; j++) {
          if (views[i][j].v.kind === 'wagon') views[i][j].model.setLoad(t.cargo, t.load);
          if (!moved) continue;
          const { v, model } = views[i][j], g = model.object;
          sampleTrain(sim, t, v.mid - v.axle + late, a);
          sampleTrain(sim, t, v.mid + v.axle + late, b);
          const dx = a[0] - b[0], dy = a[1] - b[1], dz = a[2] - b[2];
          g.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + RAIL_TOP, (a[2] + b[2]) / 2);
          // leve balanço nas emendas dos trilhos
          const sway = v.kind === 'loco' ? 0 : Math.sin(odo * 1.3 + j * 1.7) * 0.006 * Math.min(1, t.v / 4);
          g.rotation.set(-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), sway, 'YXZ');
          if (v.off) { const n = v.off / Math.hypot(dx, dy, dz); g.position.x -= dx * n; g.position.y -= dy * n; g.position.z -= dz * n; }
          if (model.guides) { // cada eixo procura o próprio lugar no trilho
            const s = Math.sin(g.rotation.y), c = Math.cos(g.rotation.y);
            for (let k = 0; k < model.guides.length; k++) { sampleTrain(sim, t, v.mid + v.off - model.guides[k] + late, a); xs[k] = ((a[0] - g.position.x) * c - (a[2] - g.position.z) * s) / g.scale.x; }
            model.bend(xs);
          }
          model.update(odo);
          g.updateMatrixWorld(true);
        }
        const running = t.state === RUNNING;
        last[i] += dt;
        if (last[i] > (running ? 0.19 - 0.011 * t.v : 0.32)) {
          last[i] = 0;
          const { object, chimney } = views[i][0].model;
          if (chimney) { top.fromArray(chimney).applyMatrix4(object.matrixWorld); smoke.emit(top.x, top.y, top.z, running ? 1.15 : 0.45); }
          else { sampleTrain(sim, t, frontOf(sim.stock.loco) - CHIMNEY.z, a); smoke.emit(a[0], a[1] + RAIL_TOP + CHIMNEY.y, a[2], running ? 1 : 0.4); }
        }
      }
      smoke.update(dt);
      // Faróis: só à noite, e só os que cabem na lista dos materiais.
      const many = uBeams.value = daylight.night > 0 ? Math.min(uBeamAt.value.length, sim.trains.length) : 0;
      for (let i = 0; i < many; i++) {
        const { object: { matrixWorld }, lamp } = views[i][0].model;
        (lamp ? uBeamAt.value[i].fromArray(lamp) : uBeamAt.value[i].set(0, 3.05, 2.95)).applyMatrix4(matrixWorld);
        uBeamTo.value[i].set(0, -0.2, 1).transformDirection(matrixWorld);
      }
    },
  };
}
