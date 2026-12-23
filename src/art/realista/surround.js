// A sala de exposição em volta da ilha: base de compensado com moldura escura, e o fundo pintado que as maquetes de museu
// usam para dar distância (céu, colinas e mar). Cada painel só se vê por dentro: os que ficam entre a câmera e a ilha somem sozinhos.
import * as T from '../../../vendor/three.min.js';
import { Kit, MAT } from '../miniature_realism/models/kit.js';
import { scenic } from '../miniature_realism/materials/surfaces.js';
import { rng } from '../../engine/geo.js';
import { daylight } from '../../engine/daylight.js';
import { BOARD } from '../../core/map.js';

const paint = new T.MeshBasicMaterial({ toneMapped: false });
/** Quem pinta o fundo. Outro estilo pode trocar antes de montar o mundo. */
export const backdrop = { paint: null };
/** Fundo pintado a guache: nuvens altas, três planos de colinas azuladas e a linha do mar. */
function backscene() {
  const c = document.createElement('canvas'), W = c.width = 2048, H = c.height = 512, g = c.getContext('2d'), r = rng(77);
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#8fa6b4'); sky.addColorStop(0.55, '#bcc6c5'); sky.addColorStop(0.8, '#d3d0c2'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) { const x = r() * W, y = 40 + r() * 250, s = 50 + r() * 100; for (let k = 0; k < 26; k++) { const a = x + (r() - 0.5) * s * 3.2, b = y - Math.abs(r() - 0.5) * s * 0.5, q = s * (0.14 + r() * 0.24); for (const o of [-W, 0, W]) { const d = g.createRadialGradient(a + o, b, 0, a + o, b, q); d.addColorStop(0, `rgba(236,233,224,${0.1 + r() * 0.1})`); d.addColorStop(1, 'rgba(236,233,224,0)'); g.fillStyle = d; g.fillRect(a + o - q, b - q, q * 2, q * 2); } } }
  [['#9caeb0', 372, 34, 2, 3], ['#8a9c94', 402, 28, 3, 7], ['#76876f', 432, 20, 5, 11]].forEach(([hex, y, h, f1, f2], k) => { g.fillStyle = hex; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 4) { const a = x / W * Math.PI * 2; g.lineTo(x, y - h * (0.5 + 0.5 * Math.sin(a * f1 + k)) - h * 0.45 * Math.sin(a * f2 + k * 2) - r() * 1.5); } g.lineTo(W, H); g.fill(); });
  const sea = g.createLinearGradient(0, 446, 0, H); sea.addColorStop(0, '#93a4a3'); sea.addColorStop(1, '#56706f'); g.fillStyle = sea; g.fillRect(0, 446, W, H - 446);
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,250,.05)' : 'rgba(40,50,50,.05)'; g.fillRect(r() * W, r() * H, 10 + r() * 60, 1); } // pincelada
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 4; return t;
}
export function room() {
  const { w, d } = BOARD, out = new T.Group(), b = new Kit(), X = w / 2 + 2, Z = d / 2 + 2, floor = -58; out.name = 'quarto';
  for (const s of [-1, 1]) { b.skin(MAT.gasta).box(w + 8, 9, 4, 0x25272a, 0, -4.2, s * Z).box(4, 9, d + 8, 0x25272a, s * X, -4.2, 0).skin(MAT.madeira).box(w + 8.8, 0.7, 4.8, 0x4b3526, 0, 0.6, s * Z).box(4.8, 0.7, d + 8.8, 0x4b3526, s * X, 0.6, 0); }
  b.skin(MAT.gasta); for (const x of [-0.92, -0.3, 0.3, 0.92]) for (const s of [-1, 1]) b.box(4, 50, 4, 0x1c1d1f, x * w / 2, floor + 25, s * (d / 2 - 6));
  b.skin(MAT.couro).box(w * 4, 2, d * 5, 0x3b3a38, 0, floor, 0);
  const base = b.mesh(scenic, false); base.renderOrder = 4; out.add(base);
  paint.map ??= (backdrop.paint ?? backscene)();
  const H = Math.max(34, w * 0.13), turn = 2 * (w + d); let at = 0;
  for (const [len, x, z, ry] of [[w + 4, 0, -Z, 0], [d + 4, X, 0, -Math.PI / 2], [w + 4, 0, Z, Math.PI], [d + 4, -X, 0, Math.PI / 2]]) {
    const g = new T.PlaneGeometry(len, H), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, (at + uv.getX(i) * len) / turn * 2); at += len;
    const m = new T.Mesh(g, paint); m.position.set(x, H / 2 + 0.9, z); m.rotation.y = ry; m.renderOrder = 4; out.add(m);
  }
  out.traverse(o => { o.castShadow = false; }); return out;
}
/** A pintura recebe a luz do dia, não emite. */
export const lightBackscene = () => { const { air, night } = daylight, k = 1 - night * 0.2; paint.color.setRGB(Math.min(1, 0.05 + air.r * 0.78) * k, Math.min(1, 0.06 + air.g * 0.78) * k, Math.min(1, 0.09 + air.b * 0.78)); };
