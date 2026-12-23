// Peças iguais que se mexem (rodas, vagões, braços de sinal) desenhadas juntas: um pedido por modelo, não um por peça.
// Pedir cada peça à placa de vídeo é o que mais gasta CPU no jogo; mover as peças é barato.
//
// Cada peça continua sendo um nó comum da cena: quem a move chama updateMatrixWorld(true) nela, como sempre.
// O grupo lê a posição pronta e só reenvia à placa o que mudou.
import * as T from '../../vendor/three.min.js';

const MARGIN = 8; // peça logo fora da tela ainda pode jogar sombra dentro dela

/** Cópia do material só para o grupo: dividir com malhas comuns faria a placa ser reconfigurada a cada alternância. */
const twins = new Map();
function twinOf(material, receives) {
  const key = material.uuid + receives;
  if (!twins.has(key)) {
    const m = material.clone();
    m.onBeforeCompile = material.onBeforeCompile;
    if (material.uniforms) m.uniforms = material.uniforms; // a cópia teria valores próprios, parados no tempo
    twins.set(key, m);
  }
  return twins.get(key);
}

export function createCrowd(scene) {
  const members = [], batches = new Map(), at = new T.Vector3(); // geometria → material → lote
  function batchOf(m) {
    let byMaterial = batches.get(m.geometry);
    if (!byMaterial) batches.set(m.geometry, byMaterial = new Map());
    let b = byMaterial.get(m.material);
    if (!b) {
      const near = m.geometry;
      if (!near.boundingSphere) near.computeBoundingSphere();
      byMaterial.set(m.material, b = { near, material: twinOf(m.material, m.receiveShadow), casts: m.castShadow, receives: m.receiveShadow, radius: near.boundingSphere.radius, mesh: null, n: 0, changed: false });
    }
    return b;
  }
  function grow(b) {
    const old = b.mesh, mesh = b.mesh = new T.InstancedMesh(old?.geometry ?? b.near, b.material, old ? old.instanceMatrix.count * 2 : 4);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled = false; // o corte é feito aqui, peça por peça
    mesh.receiveShadow = b.receives;
    mesh.userData.shadowAreas = add => {
      if (!mesh.castShadow) return;
      const s = mesh.geometry.boundingSphere ?? (mesh.geometry.computeBoundingSphere(), mesh.geometry.boundingSphere), e = mesh.instanceMatrix.array;
      for (let i = 0, k = 0; i < mesh.count; i++, k += 16) {
        const { x, y, z } = s.center;
        add(e[k] * x + e[k + 4] * y + e[k + 8] * z + e[k + 12], e[k + 1] * x + e[k + 5] * y + e[k + 9] * z + e[k + 13], e[k + 2] * x + e[k + 6] * y + e[k + 10] * z + e[k + 14], s.radius);
      }
    };
    if (old) { mesh.instanceMatrix.array.set(old.instanceMatrix.array); scene.remove(old); old.dispose(); }
    b.changed = true;
    scene.add(mesh);
  }
  return {
    /** Mesmo formato de part() em train-parts.js, mas a peça é desenhada pelo grupo. */
    part(geometry, group, material, { cast = true, receive = true } = {}) {
      const m = new T.Object3D();
      Object.assign(m, { geometry, material, castShadow: cast, receiveShadow: receive });
      group.add(m);
      members.push(m);
      return m;
    },
    /** Depois de todos se moverem. view: câmera de engine/camera.js */
    update(view) {
      const ca = Math.cos(view.az), sa = Math.sin(view.az), se = Math.sin(view.el), ce = Math.cos(view.el), high = view.size / 2 + MARGIN, wide = high + view.size / 2 * (view.aspect - 1);
      for (let i = 0; i < members.length; i++) {
        const m = members[i];
        if (!m.visible) continue;
        const b = batchOf(m), e = m.matrixWorld.elements;
        if (b.radius <= view.size * 0.0012) continue; // menos de um pixel
        at.set(e[12] - view.x, e[13] - view.y, e[14] - view.z);
        if (view.first) { // de dentro da cabine: tudo o que está por perto, em volta toda
          if (at.lengthSq() > 40000 || at.lengthSq() > (b.radius * 900) ** 2) continue;
        } else {
        const reach = b.radius * Math.max(1, Math.hypot(e[0], e[1], e[2]));
        if (Math.abs(at.x * ca - at.z * sa) > wide + reach || Math.abs(at.y * ce - (at.x * sa + at.z * ca) * se) > high + reach) continue;
        }
        if (!b.mesh || b.n === b.mesh.instanceMatrix.count) grow(b);
        const out = b.mesh.instanceMatrix.array, o = b.n++ * 16;
        for (let k = 0; k < 16; k++) if (out[o + k] !== Math.fround(e[k])) { out[o + k] = e[k]; b.changed = true; }
      }
      for (const byMaterial of batches.values()) for (const b of byMaterial.values()) {
        const { mesh } = b;
        if (!mesh) continue;
        mesh.count = b.n;
        mesh.visible = b.n > 0;
        if (b.changed) mesh.instanceMatrix.needsUpdate = true;
        mesh.castShadow = b.casts && b.radius > view.size * 0.011;
        mesh.geometry = view.size > (b.near.userData.farAt ?? 130) && b.near.userData.far ? b.near.userData.far() : b.near;
        b.n = 0; b.changed = false;
      }
    },
  };
}
