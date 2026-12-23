// Via feita à mão: dormentes de papelão tingido mais espaçados, trilho grosso de latão escurecido, areia peneirada rente a eles.
import { frameAt } from '../../core/track.js';
import { MAT } from '../miniature_realism/models/kit.js';
import { way as real } from '../realista/models/way.js';
import { K, GAUGE } from '../realista/scale.js';

const TOP = 0.42, G = (GAUGE + 0.035) * K, S = [-1, 1], TIE = [0x2b2622, 0x332c26, 0x241f1c, 0x3a3029];
function lay(e, { bag, steel, frames, intervals, wet }) {
  for (const [a, b] of intervals(e, i => !wet(i))) bag.at().skin(MAT.brita).ribbon(frames(e, a, b), [[-1.95, -0.42], [-1.5, 0.12], [-1.28, 0.2], [1.28, 0.2], [1.5, 0.12], [1.95, -0.42]], e.siding ? 0x766a52 : 0x857759);
  const all = frames(e, 0, e.len);
  for (const s of [-G, G]) steel.ribbon(all, [[s - 0.045, 0.27], [s - 0.045, TOP - 0.012], [s - 0.03, TOP], [s + 0.03, TOP], [s + 0.045, TOP - 0.012], [s + 0.045, 0.27]], 0xb0a68c);
  const ties = Math.round(e.len / 0.86);
  for (let i = 0; i < ties; i++) {
    const f = frameAt(e, (i + 0.5) * e.len / ties), k = i * 7 % 11, j = i * 5 % 7;
    bag.at(f.x, f.y, f.z, f.ry + (k - 5) * 0.009).skin(MAT.gesso).box(2.02 + (j - 3) * 0.025, 0.1, 0.25, TIE[k % 4], (k % 3 - 1) * 0.035, 0.235, 0).skin(MAT.ferro);
    if (i % 2) for (const s of S) bag.box(0.2, 0.05, 0.16, 0x3a332c, s * G, 0.3, 0);
  }
}
export const way = { ...real, lay };
