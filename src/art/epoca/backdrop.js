// Fundo de papel: céu cinza-esverdeado com nuvens, morros ocre em aquarela, emendas das folhas e manchas de umidade.
import * as T from '../../../vendor/three.min.js';
import { rng } from '../../engine/geo.js';

export function paintBackdrop() {
  const c = document.createElement('canvas'), W = c.width = 2048, H = c.height = 512, g = c.getContext('2d'), r = rng(41), TAU = Math.PI * 2;
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#7f8f8c'); sky.addColorStop(0.6, '#a9b1a4'); sky.addColorStop(0.85, '#c4bea2'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  const blot = (x, y, q, rgb, a) => { for (const o of [-W, 0, W]) { const s = g.createRadialGradient(x + o, y, 0, x + o, y, q); s.addColorStop(0, `rgba(${rgb},${a})`); s.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = s; g.fillRect(x + o - q, y - q, q * 2, q * 2); } };
  for (let i = 0; i < 30; i++) { const x = r() * W, y = 60 + r() * 240, s = 40 + r() * 90; for (let k = 0; k < 30; k++) { const q = s * (0.12 + r() * 0.26); blot(x + (r() - 0.5) * s * 3, y - r() * s * 0.6, q, '222,220,206', 0.2); } blot(x, y + s * 0.2, s * 0.9, '96,106,102', 0.16); }
  [['#9a9a7c', 372, 30, 2, 5], ['#a8935c', 402, 26, 3, 7], ['#7d7f4a', 436, 20, 4, 9]].forEach(([hex, y, h, f1, f2], k) => {
    g.fillStyle = hex; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 4) { const a = x / W * TAU; g.lineTo(x, y - h * (0.5 + 0.5 * Math.sin(a * f1 + k * 2)) - h * 0.5 * Math.sin(a * f2 + k) - Math.sin(a * 31 + k) * 1.5); } g.lineTo(W, H); g.fill();
    for (let i = 0; i < 260; i++) { const x = r() * W, q = 5 + r() * 26; blot(x, y + 10 + r() * 60, q, ['86,92,48', '176,146,72', '70,62,40'][i % 3], 0.12); }
  });
  for (let i = 0; i < 9; i++) blot(r() * W, r() * H * 0.7, 40 + r() * 90, '120,96,52', 0.09);
  for (let x = 0; x < W; x += W / 6) { g.fillStyle = 'rgba(50,46,34,.35)'; g.fillRect(x, 0, 1.5, H); g.fillStyle = 'rgba(240,234,210,.22)'; g.fillRect(x + 1.5, 0, 3, H); }
  for (let i = 0; i < 5200; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,250,230,.05)' : 'rgba(40,38,28,.06)'; g.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 2); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 4; return t;
}
