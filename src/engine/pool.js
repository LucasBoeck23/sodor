// Equipe de núcleos: cada Worker faz uma tarefa por vez, e a fila anda sozinha.
export function createPool(url, size) {
  const idle = [], queue = [], waiting = new Map(), all = new Set();
  let ticket = 0;
  const next = () => {
    while (idle.length && queue.length) {
      const w = idle.pop(), job = queue.shift();
      waiting.set(job.id, { ...job, w });
      w.postMessage({ id: job.id, type: job.type, data: job.data });
    }
  };
  for (let i = 0; i < size; i++) {
    const w = new Worker(url, { type: 'module' });
    w.onmessage = ({ data: { id, result, error } }) => {
      const job = waiting.get(id);
      waiting.delete(id);
      if (all.has(w)) idle.push(w);
      error ? job.fail(new Error(error)) : job.done(result);
      next();
    };
    w.onerror = e => { for (const [id, j] of waiting) if (j.w === w) { waiting.delete(id); j.fail(new Error(e.message || 'Worker falhou')); } };
    all.add(w);
    idle.push(w);
  }
  return {
    get size() { return all.size; },
    run: (type, data) => new Promise((done, fail) => { queue.push({ id: ++ticket, type, data, done, fail }); next(); }),
    /** Dispensa núcleos parados e devolve a memória deles. */
    shrink(n) { while (all.size > n && idle.length) { const w = idle.pop(); all.delete(w); w.terminate(); } },
  };
}
