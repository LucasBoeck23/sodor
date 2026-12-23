// Laço principal, com contador de quadros.
// Normal: até 60 quadros por segundo; numa tela mais rápida, pula atualizações em ritmo constante.
// Sem limite: um quadro por atualização da tela. Destravado: um atrás do outro, sem esperar a tela.
// No destravado, só conta o quadro que a placa de vídeo terminou, e no máximo 2 ficam na fila;
// sem isso, o número mediria apenas a velocidade de fazer pedidos.
/** De quantas em quantas atualizações da tela desenhar, para ficar em 60 por segundo ou pouco acima: 120 Hz → 2, 60 Hz → 1. */
// Quadro atrasado só aumenta o intervalo, então os menores mostram a frequência real da tela.
const gapOf = gaps => Float64Array.from(gaps).sort()[Math.floor(gaps.length * 0.2)];
export function paceOf(gaps) {
  const gap = gapOf(gaps);
  return gap > 0 ? Math.max(1, Math.floor(1000 / gap / 58)) : 1;
}
/** Escolhe o ritmo a cada medição. Cena pesada numa tela de 120 Hz parece uma tela de 90: na dúvida, experimenta desenhar
 * metade por uma medição. Com a folga, o intervalo real aparece. Se a tela for mesmo de 75 ou 90 Hz, volta e não insiste. */
export function createPacer() {
  let tried = false;
  return gaps => {
    const pace = paceOf(gaps), gap = gapOf(gaps);
    if (pace > 1 || gap > 15) { tried = false; return pace; }
    if (tried || !(gap > 0 && gap < 14.3)) return pace;
    tried = true;
    return 2;
  };
}

export function createLoop(gl, frame) {
  const loop = { unlocked: false, limited: true, fps: 0, worst: 0, start };
  const channel = new MessageChannel(), fences = [];
  const gaps = new Float64Array(60);
  const pacer = createPacer();
  let seen = 0, slot = 0, pace = 1, turn = 0;
  let last = 0, lastDone = 0, since = 0, done = 0, worst = 0;

  // Aba escondida: volta ao ritmo do navegador, que pausa. Sem isso, a placa ficaria a 100% à toa.
  const next = () => { loop.unlocked && !document.hidden ? channel.port2.postMessage(0) : requestAnimationFrame(tick); };
  function count(now) {
    done++;
    worst = Math.max(worst, now - lastDone);
    lastDone = now;
    if (now - since < 500) return;
    loop.fps = done * 1000 / (now - since);
    loop.worst = worst;
    since = now; done = worst = 0;
  }
  function tick() {
    const now = performance.now();
    if (loop.unlocked) {
      while (fences.length && gl.clientWaitSync(fences[0], 0, 0) !== gl.TIMEOUT_EXPIRED) { gl.deleteSync(fences.shift()); count(now); }
      if (fences.length >= 2) return next();
    } else {
      gaps[slot] = now - seen; seen = now;
      if (++slot === gaps.length) { slot = 0; pace = loop.limited ? pacer(gaps) : 1; }
      if (loop.limited && ++turn < pace) return next();
      turn = 0;
      while (fences.length) gl.deleteSync(fences.pop());
      count(now);
    }
    next();
    const raw = (now - last) / 1000;
    last = now;
    frame(raw, loop.unlocked);
    if (loop.unlocked) { fences.push(gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)); gl.flush(); }
  }
  channel.port1.onmessage = tick;
  function start() { last = lastDone = since = performance.now(); next(); }
  loop.setUnlocked = on => { loop.unlocked = on; since = lastDone = performance.now(); done = worst = 0; };
  return loop;
}
