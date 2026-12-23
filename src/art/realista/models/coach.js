// Carro de passageiros de aço e madeira, em metros: 11,2 m, dois truques, teto elíptico, passagem sanfonada nas pontas.
// Curto de propósito: as curvas da ilha são fechadas. À noite as janelas acendem.
import * as T from '../../../../vendor/three.min.js';
import { part } from '../../../components/train-parts.js';
import { face, frame, number } from '../../../components/ornaments.js';
import { lightUniforms } from '../../../engine/daylight.js';
import { model } from '../../miniature_realism/materials/surfaces.js';
import { wheelset, axlebox, finish, Kit, MAT, P2, plate, polygon, SOOT, IRON, STEEL, BRASS, SIDES } from './rolling.js';
import { K } from '../scale.js';

const L = 11.2, X = 1.32, FLOOR = 1.18, SILL = 2.08, HEAD = 2.88, TOP = 3.12, R = 0.48, BOGIE = 3.5, WB = 1.15, AX = [BOGIE + WB, BOGIE - WB, -BOGIE + WB, -BOGIE - WB], BAYS = 7, CREAM = 0xd8caa4;
const glass = new T.ShaderMaterial({ uniforms: { uNight: lightUniforms.uNight }, vertexShader: `varying vec3 vAt; varying float vEdge; void main() { mat4 place = modelMatrix;
    #ifdef USE_INSTANCING
      place = modelMatrix * instanceMatrix;
    #endif
    vAt = position; vec4 v = viewMatrix * place * vec4(position, 1.); vec3 n = normalize((viewMatrix * place * vec4(normal, 0.)).xyz); vEdge = 1. - abs(dot(n, vec3(0., 0., 1.))); gl_Position = projectionMatrix * v; }`,
  fragmentShader: `uniform float uNight; varying vec3 vAt; varying float vEdge; void main() { float lamp = .72 + .28 * smoothstep(2.1, 2.85, vAt.y), seat = smoothstep(2.3, 2.26, vAt.y) * .55;
    vec3 day = mix(vec3(.022, .026, .028), vec3(.2, .24, .27), vEdge * .55 + .12 * smoothstep(2.4, 2.9, vAt.y)); gl_FragColor = vec4(mix(day, vec3(1.05, .66, .3) * lamp * (1. - seat), uNight), 1.);
    #include <tonemapping_fragment>
  }` });

function body(spec) {
  const b = new Kit(), low = spec.model === 'aerodinamica' ? spec.color : 0x6a2320, high = spec.model === 'aerodinamica' ? spec.color : CREAM, bay = (L - 1.7) / BAYS, zs = Array.from({ length: BAYS }, (_, i) => (i - (BAYS - 1) / 2) * bay), half = bay / 2 - 0.13;
  // Lateral com vãos de janela de verdade, em chapa
  const w = new T.Shape(); w.moveTo(-L / 2, FLOOR - 0.12); w.lineTo(L / 2, FLOOR - 0.12); w.lineTo(L / 2, TOP); w.lineTo(-L / 2, TOP); w.closePath();
  const hole = (a, c, y0, y1, r = 0.07) => { const h = new T.Path(); h.moveTo(a + r, y0); h.lineTo(c - r, y0); h.quadraticCurveTo(c, y0, c, y0 + r); h.lineTo(c, y1 - r); h.quadraticCurveTo(c, y1, c - r, y1); h.lineTo(a + r, y1); h.quadraticCurveTo(a, y1, a, y1 - r); h.lineTo(a, y0 + r); h.quadraticCurveTo(a, y0, a + r, y0); return h; };
  const doors = [-L / 2 + 0.48, L / 2 - 0.48]; for (const z of zs) w.holes.push(hole(z - half, z + half, SILL, HEAD)); for (const z of doors) w.holes.push(hole(z - 0.2, z + 0.2, SILL, HEAD));
  const side = plate(w, 0.045, 0.006, 4).rotateY(-P2);
  for (const s of SIDES) {
    const x = s * (X - 0.022), o = s * (X + 0.003), f = (z, y) => face(s * (X + 0.004), y, z, s);
    b.skin(MAT.tinta).add(side, high, x, 0, 0).box(0.012, SILL - FLOOR + 0.02, L - 0.01, low, o, (SILL + FLOOR - 0.1) / 2, 0); // saia de outra cor
    b.box(0.022, 0.035, L, low, o, SILL - 0.045, 0).box(0.022, 0.03, L, low, o, HEAD + 0.09, 0).skin(MAT.figura).box(0.004, 0.012, L - 0.05, 0xc9a552, s * (X + 0.015), SILL - 0.085, 0).box(0.004, 0.012, L - 0.05, 0xc9a552, s * (X + 0.015), HEAD + 0.13, 0);
    for (const z of zs) { b.skin(MAT.madeira); frame(b, f(z, (SILL + HEAD) / 2), half * 2 + 0.02, HEAD - SILL + 0.02, 0x4b2f20, { r: 0.07, line: 0.024 }); b.box(0.02, 0.022, half * 2, 0x4b2f20, x, HEAD - 0.2, z); b.skin(MAT.tinta).box(0.05, 0.04, half * 1.3, 0x3a3836, s * (X - 0.05), TOP + 0.09, z); }
    for (const z of doors) { b.skin(MAT.ferro); for (const q of SIDES) b.box(0.006, TOP - FLOOR, 0.012, 0x171516, s * (X + 0.012), (TOP + FLOOR) / 2 - 0.05, z + q * 0.33); b.skin(MAT.latao).pipe([[s * (X + 0.012), 1.75, z + 0.24], [s * (X + 0.05), 1.76, z + 0.24], [s * (X + 0.05), 2.05, z + 0.24]], 0.01, BRASS, 7).pipe([[s * (X + 0.01), 1.6, z + 0.4], [s * (X + 0.06), 1.62, z + 0.4], [s * (X + 0.06), 2.5, z + 0.4], [s * (X + 0.01), 2.52, z + 0.4]], 0.011, BRASS, 7); b.skin(MAT.madeira).box(0.24, 0.035, 0.62, 0x54402f, s * (X - 0.02), 0.78, z).skin(MAT.ferro).box(0.02, 0.3, 0.05, SOOT, s * (X - 0.08), 0.92, z); }
    b.skin(MAT.figura); for (const z of [-2.0, 2.0]) number(b, f(z, 1.62), z < 0 ? spec.number : 1, 0.2, 0xd9b45c);
    // Chassi: longarina, tirantes de treliça, caixas de bateria
    b.skin(MAT.gasta).box(0.09, 0.2, L - 0.1, SOOT, s * 1.08, 1.0, 0).skin(MAT.ferro).pipe([[s * 1.02, 0.92, -2.05], [s * 1.02, 0.55, -0.8], [s * 1.02, 0.55, 0.8], [s * 1.02, 0.92, 2.05]], 0.022, IRON, 7); for (const z of [-0.8, 0.8]) b.rod([s * 1.02, 0.55, z], [s * 1.02, 0.95, z], 0.03, 0.03, IRON, 7, 1);
    b.skin(MAT.gasta).box(0.45, 0.4, 1.1, SOOT, s * 0.72, 0.74, s * 0.1);
  }
  // Teto elíptico cinza, com respiros de torpedo e calhas
  const arc = (k, n = 20) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * i / n; return [Math.cos(a) * (X + 0.03 + k), TOP - 0.02 + Math.sin(a) ** 0.8 * (0.62 + k)]; });
  b.skin(MAT.gasta).add(plate(polygon(arc(0)), L + 0.04, 0.02), 0x75736c, 0, 0, 0); for (const s of SIDES) b.rod([s * (X + 0.03), TOP + 0.02, -L / 2], [s * (X + 0.03), TOP + 0.02, L / 2], 0.018, 0.018, 0x57554f, 6, 1);
  for (const z of zs) for (const s of SIDES) b.skin(MAT.ferro).egg(0.06, 0.05, 0.15, 0x66645d, s * 0.55, TOP + 0.58, z, 0, 0, 0, 1);
  // Pontas: chapa, sanfona de couro, para-choques e engate
  for (const d of SIDES) {
    const z = d * L / 2; b.skin(MAT.tinta).add(plate(polygon([[-X + 0.02, FLOOR - 0.1], [X - 0.02, FLOOR - 0.1], [X - 0.02, TOP], [-X + 0.02, TOP]]), 0.03, 0.004), low, 0, 0, z - d * 0.02);
    for (let i = 0; i < 5; i++) b.skin(MAT.couro).box(0.98 - (i % 2) * 0.07, 2.02 - (i % 2) * 0.07, 0.05, 0x22201f, 0, 2.2, z + d * (0.03 + i * 0.055)); b.skin(MAT.ferro).box(0.8, 1.86, 0.02, 0x0f0e0e, 0, 2.2, z + d * 0.285);
    b.skin(MAT.gasta).box(2.3, 0.26, 0.08, SOOT, 0, 1.05, z); for (const x of [-0.865, 0.865]) b.skin(MAT.ferro).turn([[0.11, 0], [0.085, 0.05], [0.075, 0.2], [0.001, 0.2]], 18, SOOT, x, 1.05, z + d * 0.03, { rx: d * P2 }).skin(MAT.aco).turn([[0.04, 0], [0.04, 0.14], [0.19, 0.15], [0.2, 0.17], [0.001, 0.19]], 26, 0x85878a, x, 1.05, z + d * 0.2, { rx: d * P2 });
    b.skin(MAT.ferro).rod([0, 1.03, z], [0, 1.03, z + d * 0.4], 0.035, 0.035, IRON, 8, 1);
  }
  b.skin(MAT.gasta).box(2.5, 0.05, L - 0.05, SOOT, 0, FLOOR - 0.1, 0);
  return finish(b, 84);
}
const truck = () => { const b = new Kit(); for (const s of SIDES) { b.skin(MAT.gasta).box(0.05, 0.16, 3.0, SOOT, s * 0.96, 0.72, 0); for (const z of [-WB, WB]) axlebox(b, s * 0.99, R, z, s, { len: 0.85, leaves: 5, frame: 0.78 }); } b.box(1.9, 0.2, 0.34, SOOT, 0, 0.74, 0); return finish(b, 64); };
const panes = () => { const g = []; const m = new Kit(); for (const s of SIDES) { const p = new T.PlaneGeometry(L - 0.2, HEAD - SILL + 0.06).rotateY(s * P2).translate(s * (X - 0.05), (HEAD + SILL) / 2, 0); g.push(p); } m.add(g[0], 0xffffff, 0, 0, 0).add(g[1], 0xffffff, 0, 0, 0); return m.geometry(); };

const bodies = new Map(); let shared;
export function createCoach(spec, add = part) {
  shared ??= { truck: truck(), wheels: wheelset(R, 10, 0x3a3734, { spoke: 0.03 }), panes: panes() };
  if (!bodies.has(spec)) bodies.set(spec, body(spec));
  const object = new T.Group(); object.scale.setScalar(K);
  add(bodies.get(spec), object, model); add(shared.panes, object, glass, { cast: false, receive: false });
  const axles = AX.map(z => { const a = add(shared.wheels, object, model); a.position.set(0, R, z); return a; }), trucks = [BOGIE, -BOGIE].map(z => { const t = add(shared.truck, object, model); t.position.z = z; return t; });
  return { object, guides: AX.map(z => z * K), update(odo) { for (const a of axles) a.rotation.x = odo / (R * K); },
    bend(xs) { for (let i = 0; i < 2; i++) { const a = xs[i * 2], c = xs[i * 2 + 1], turn = Math.atan2(a - c, WB * 2); trucks[i].position.x = (a + c) / 2; trucks[i].rotation.y = turn; axles[i * 2].position.x = a; axles[i * 2 + 1].position.x = c; axles[i * 2].rotation.y = axles[i * 2 + 1].rotation.y = turn; } } };
}
