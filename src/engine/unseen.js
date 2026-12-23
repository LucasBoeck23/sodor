// Faces que a câmera nunca vê: viradas para baixo ou enterradas em outra peça.
// A câmera olha sempre de cima (engine/camera.js, tEl >= 0.3) e de fora, então desenhá-las é trabalho perdido.
// Elas não são apagadas: vão para o fim do índice, porque a sombra é desenhada pelas faces de trás e ainda precisa delas.
// Só vale para o que não gira nem tomba durante o jogo.

/** Põe os triângulos que hidden(a, b, c) aponta no fim do índice e devolve quantos índices a câmera precisa. */
export function seenFirst(index, hidden) {
  const back = [];
  let seen = 0;
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i], b = index[i + 1], c = index[i + 2];
    if (hidden(a, b, c)) back.push(a, b, c);
    else { index[seen] = a; index[seen + 1] = b; index[seen + 2] = c; seen += 3; }
  }
  index.set(back, seen);
  return seen;
}

/** all = true: a câmera está no chão (vista da cabine) e vê também o que fica virado para baixo. */
export const sight = { all: false };

/** A câmera desenha só os primeiros seen índices; a sombra, todos. */
export function drawSeen(mesh, seen) {
  const g = mesh.geometry;
  g.setDrawRange(0, seen);
  mesh.onBeforeRender = () => { g.drawRange.count = sight.all ? Infinity : seen; };
  mesh.onBeforeShadow = () => { g.drawRange.count = Infinity; };
  mesh.onAfterShadow = () => { g.drawRange.count = seen; };
  return mesh;
}

/** Vértices iguais viram um só. Devolve a malha com índice, com a mesma imagem. */
export function compact({ pos, nor, idx }) {
  const n = pos.length / 3, to = new Uint32Array(n), P = [], N = [], seen = new Map();
  for (let i = 0; i < n; i++) {
    const k = i * 3, key = `${pos[k]},${pos[k + 1]},${pos[k + 2]},${nor[k]},${nor[k + 1]},${nor[k + 2]}`;
    let at = seen.get(key);
    if (at === undefined) { seen.set(key, at = seen.size); P.push(pos[k], pos[k + 1], pos[k + 2]); N.push(nor[k], nor[k + 1], nor[k + 2]); }
    to[i] = at;
  }
  const index = idx ? Array.from(idx, i => to[i]) : [...to], out = [];
  // Triângulo com dois cantos iguais não tem área.
  for (let i = 0; i < index.length; i += 3) if (index[i] !== index[i + 1] && index[i + 1] !== index[i + 2] && index[i] !== index[i + 2]) out.push(index[i], index[i + 1], index[i + 2]);
  return { pos: new Float32Array(P), nor: new Float32Array(N), idx: new Uint32Array(out) };
}
