// Laço principal, com contador de quadros.
// Normal: um quadro por atualização da tela. Destravado: um atrás do outro, sem esperar a tela.
// No destravado, só conta o quadro que a placa de vídeo terminou, e no máximo 2 ficam na fila;
// sem isso, o número mediria apenas a velocidade de fazer pedidos.
export function createLoop(gl, frame) {
  const loop = { unlocked: false, fps: 0, worst: 0, start };
  const channel = new MessageChannel(), fences = [];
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
