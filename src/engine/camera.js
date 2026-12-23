// Câmera isométrica (ortográfica): arrastar move, botão direito gira, roda aproxima.
import * as T from '../../vendor/three.min.js';

const MIN = 11;

/** x, z, size: enquadramento inicial. max: zoom mais distante. panX, panZ: até onde dá para arrastar. */
export function createCamera(el, { x = -4, z = 4, size = 150, max = 230, panX = 150, panZ = 110 } = {}) {
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 2200);
  const c = { cam, aspect: 1, x, y: 2, z, az: Math.PI / 4, el: 0.66, size, tSize: size, tAz: Math.PI / 4, tEl: 0.66, follow: -1, onClick: null, locked: false }; // locked: quem manda é a vista da cabine
  const keys = new Set(), pts = new Map();
  let moved = 0;

  const pan = (dx, dy) => {
    const k = c.size / el.clientHeight, s = Math.sin(c.az), o = Math.cos(c.az), f = dy * k / Math.sin(c.el);
    c.x = Math.max(-panX, Math.min(panX, c.x - dx * k * o - f * s));
    c.z = Math.max(-panZ, Math.min(panZ, c.z + dx * k * s - f * o));
    c.follow = -1;
  };
  const turn = (dx, dy) => { c.tAz -= dx * 0.006; c.tEl = Math.max(0.3, Math.min(1.35, c.tEl + dy * 0.004)); };
  c.zoom = f => { c.tSize = Math.max(MIN, Math.min(max, c.tSize * f)); };

  el.addEventListener('contextmenu', e => e.preventDefault());
  el.addEventListener('pointerdown', e => { if (c.locked) return; el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; });
  el.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p[0], dy = e.clientY - p[1];
    moved += Math.abs(dx) + Math.abs(dy);
    p[0] = e.clientX; p[1] = e.clientY;
    if (moved < 5) return;
    if (e.buttons & 6 || e.shiftKey) turn(dx, dy); else pan(dx, dy);
  });
  el.addEventListener('pointerup', e => { if (pts.delete(e.pointerId) && moved < 5 && e.button === 0) c.onClick?.(e.clientX, e.clientY); });
  el.addEventListener('pointercancel', e => pts.delete(e.pointerId));
  el.addEventListener('wheel', e => { e.preventDefault(); if (!c.locked) c.zoom(Math.exp(Math.max(-120, Math.min(120, e.deltaY)) * 0.0015)); }, { passive: false });
  addEventListener('keydown', e => { if (!c.locked && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest?.('input,select')) keys.add(e.code); });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());

  c.update = (dt, target) => {
    const k = 1 - Math.exp(-dt * 9), v = 620 * dt;
    const px = (keys.has('KeyA') || keys.has('ArrowLeft') ? v : 0) - (keys.has('KeyD') || keys.has('ArrowRight') ? v : 0);
    const py = (keys.has('KeyW') || keys.has('ArrowUp') ? v : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? v : 0);
    if (px || py) pan(px, py);
    if (keys.has('KeyQ')) c.tAz += dt * 1.6;
    if (keys.has('KeyE')) c.tAz -= dt * 1.6;
    c.size += (c.tSize - c.size) * k;
    c.az += (c.tAz - c.az) * k;
    c.el += (c.tEl - c.el) * k;
    if (target) {
      const f = 1 - Math.exp(-dt * 5);
      c.x += (target[0] - c.x) * f; c.y += (target[1] - c.y) * f; c.z += (target[2] - c.z) * f;
    }
    const a = c.aspect = el.clientWidth / el.clientHeight, h = c.size / 2, D = 1000;
    cam.left = -h * a; cam.right = h * a; cam.top = h; cam.bottom = -h;
    cam.position.set(c.x + Math.sin(c.az) * Math.cos(c.el) * D, c.y + Math.sin(c.el) * D, c.z + Math.cos(c.az) * Math.cos(c.el) * D);
    cam.lookAt(c.x, c.y, c.z);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  };
  return c;
}
