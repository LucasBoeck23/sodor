// Sombra do sol, contínua e barata.
//
// O que está parado tem a sombra guardada em mapas prontos; o que anda é desenhado a cada quadro num mapa só dele.
// Com o tempo passando, refazer a sombra da ilha em todo quadro custaria de 4 a 9 ms. Em vez disso, há três mapas prontos:
//   de → para: o material mistura os dois conforme a hora, e a sombra desliza sem degrau;
//   próximo: vai sendo desenhado em fatias, um pouco por quadro, para a hora que vem depois.
// Quando "para" chega, os papéis giram. Se a hora pula (barra) ou a câmera sai da área coberta, "de" é refeito na hora.
import * as T from '../../vendor/three.min.js';
import { daylight, lightUniforms, skyAt } from './daylight.js';

const MAP = 1536, SPARE = 1.3;
const STEP = 0.2;   // segundos entre um mapa e o seguinte
const JUMP = 0.012; // horas: num quadro só, mais que isso é a barra sendo arrastada

Object.assign(lightUniforms, { uCastA: { value: null }, uCastB: { value: null }, uCastToA: { value: new T.Matrix4() }, uCastToB: { value: new T.Matrix4() }, uCastMix: { value: 0 }, uCastSpin: { value: -1 } });

// O filtro padrão lê cada mapa 5 vezes; aqui é uma, já misturada pela placa entre 4 vizinhos.
T.ShaderChunk.shadowmap_pars_fragment = T.ShaderChunk.shadowmap_pars_fragment.replace(
  /(float getShadow\( sampler2DShadow shadowMap[^{]*\{)/,
  `#define NEAR ${(3 / MAP).toFixed(6)}
  uniform sampler2DShadow uCastA, uCastB; uniform mat4 uCastToA, uCastToB; uniform float uCastMix, uCastSpin;
  // A leitura cai num ponto diferente a cada pixel e a cada quadro, em volta do certo. engine/steady.js junta os quadros,
  // e a borda sai macia e curva pelo preço de uma leitura. Com uCastSpin negativo (cabine, sem acúmulo), lê o ponto certo.
  float castAt(sampler2DShadow map, vec3 at) {
    vec2 q = abs(at.xy - .5); float rim = max(q.x, q.y);
    if (rim > .5 || at.z > 1.) return 1.;
    float lit = texture(map, at);
    return uCastSpin < 0. ? mix(lit, 1., smoothstep(.44, .5, rim)) : lit; // da cabine se vê além do mapa: some aos poucos na beira
  }
  $1
    vec3 near = vec3(0., 0., shadowBias);
    if (uCastSpin >= 0.) near.xy = (fract(vec2(.7548777, .5698403) * (dot(gl_FragCoord.xy, vec2(1.909830, 4.201626)) + uCastSpin)) - .5) * NEAR;
    float still = castAt(uCastA, (uCastToA * shadowCoord).xyz + near);
    if (uCastMix > 0.) still = mix(still, castAt(uCastB, (uCastToB * shadowCoord).xyz + near), uCastMix);
    return still > 0. ? min(still, castAt(shadowMap, shadowCoord.xyz + near)) : 0.;
  }
  float getShadowSlow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {`);

// Face de costas para o sol já é escura: nem procura a sombra.
T.ShaderChunk.lights_fragment_begin = T.ShaderChunk.lights_fragment_begin.replace(/(directLight\.color \*= \( directLight\.visible && receiveShadow)( \) \? getShadow\( directionalShadowMap)/, '$1 && dot( geometryNormal, directLight.direction ) > 0.$2');

/** Diferença entre duas horas, pelo caminho mais curto: de 23,9 para 0,1 são 0,2. */
export const hoursFrom = (a, b) => ((b - a) % 24 + 36) % 24 - 12;

export function createShadow(renderer, scene, world, live, reach) {
  const sun = new T.DirectionalLight(), shadow = sun.shadow, { shadowMap } = renderer, drawShadow = shadowMap.render;
  sun.castShadow = true;
  shadow.mapSize.set(MAP, MAP);
  shadow.bias = -0.0006;
  shadow.normalBias = 0.16;
  scene.add(sun, sun.target);

  const right = new T.Vector3(), up = new T.Vector3(), sky = skyAt(0), inverse = new T.Matrix4();
  /** Um mapa pronto: a hora dele, a área que cobre e como achar um ponto nele. */
  function layer() {
    const map = new T.WebGLRenderTarget(MAP, MAP, { format: T.RedFormat, generateMipmaps: false });
    map.depthTexture = new T.DepthTexture(MAP, MAP, T.UnsignedShortType);
    map.depthTexture.compareFunction = T.LessEqualCompare;
    map.depthTexture.minFilter = map.depthTexture.magFilter = T.LinearFilter;
    return { map, hour: 0, sun: new T.Vector3(), center: new T.Vector3(), extent: 0, matrix: new T.Matrix4() };
  }
  let from = layer(), to = layer(), next = layer();
  let fading = false, building = false, dirty = true, begin = 0, due = 0, fadeAt = 0;
  let hour = -1, clock = 0, still = 0;
  const added = [], queue = [], slice = new T.Object3D(), stats = { redraws: 0, adds: 0, steps: 0 };
  let done = 0, total = 0, drawn = 0;

  const centerOf = view => view.focus ?? view;
  const wantOf = view => Math.min(reach, view.first ? 62 : Math.max(18, view.size * 1.15));
  function aim(l, at, view) {
    l.hour = at;
    l.sun.copy(skyAt(at, sky).sun);
    const { x, y, z } = centerOf(view);
    l.center.set(x, y, z);
    l.extent = wantOf(view) * SPARE;
  }
  function covers(l, view) {
    const want = wantOf(view), { x, y, z } = centerOf(view), spare = l.extent - want;
    if (spare < 0 || want < l.extent * 0.5) return false;
    right.set(0, 1, 0).cross(l.sun).normalize(); up.crossVectors(l.sun, right);
    const dx = x - l.center.x, dy = y - l.center.y, dz = z - l.center.z;
    return Math.abs(dx * right.x + dy * right.y + dz * right.z) <= spare && Math.abs(dx * up.x + dy * up.y + dz * up.z) <= spare;
  }
  function point(direction, center, extent) {
    const c = shadow.camera;
    if (c.right !== extent) { c.left = c.bottom = -extent; c.right = c.top = extent; c.near = 1; c.far = 900; c.updateProjectionMatrix(); }
    sun.target.position.copy(center); sun.target.updateMatrixWorld();
    sun.position.copy(center).addScaledVector(direction, 430); sun.updateMatrixWorld();
  }
  function draw(l, object, fresh, lights, camera) {
    const own = shadow.map, clear = renderer.clear;
    shadow.map = l.map;
    point(l.sun, l.center, l.extent);
    if (!fresh) renderer.clear = () => {};
    try { drawShadow.call(shadowMap, lights, object, camera); } finally { renderer.clear = clear; shadow.map = own; }
    l.matrix.copy(shadow.matrix);
  }

  function enqueue(top) {
    top.traverseVisible(o => { if (o.isMesh && o.castShadow) { const g = o.geometry, weight = 400 + (g.index ?? g.attributes.position).count; queue.push({ o, top, weight }); total += weight; } });
  }
  function startNext(view, at, until) {
    aim(next, at, view);
    begin = daylight.hour; due = until;
    queue.length = done = total = drawn = 0;
    for (const top of world.children) enqueue(top);
    building = true;
  }
  /** Desenha a parte do próximo mapa que cabe até agora. part: de 0 a 1. */
  function build(part, lights, camera) {
    const fresh = drawn === 0, goal = total * part;
    slice.children = [];
    while (drawn < queue.length && done < goal) {
      const q = queue[drawn++];
      done += q.weight;
      if (q.top.parent === world) slice.children.push(q.o);
    }
    if (drawn && (fresh || slice.children.length)) draw(next, slice, fresh, lights, camera);
    slice.children = [];
  }
  const ready = () => building && drawn > 0 && drawn === queue.length;

  let view = null;
  /** Antes de desenhar a cena: em que ponto da passagem estamos? */
  function update(eye) {
    view = eye;
    const now = performance.now(), h = daylight.hour, moved = hour < 0 ? 0 : hoursFrom(hour, h), seconds = Math.max(0.004, (now - clock) / 1000);
    hour = h; clock = now;
    still = moved === 0 ? still + 1 : 0;
    if (moved < 0 || moved > JUMP) dirty = true;                                    // a barra foi arrastada
    if (still === 10 && hoursFrom(from.hour, h) !== 0) dirty = true;                // o tempo parou: fica a sombra exata desta hora
    if (!covers(from, view) || fading && !covers(to, view)) dirty = true;
    if (!dirty && moved > 0) {
      const pace = Math.min(JUMP * 2, moved / seconds * STEP);
      if (fading && hoursFrom(to.hour, h) >= 0 && ready()) { [from, to, next] = [to, next, from]; building = false; fadeAt = h; }
      else if (!fading && ready() && hoursFrom(due, h) >= 0) { [to, next] = [next, to]; fading = true; building = false; fadeAt = h; }
      if (!building) { const end = fading ? to.hour : h + pace; startNext(view, end + pace, end); }
    }
    if (dirty) { aim(from, h, view); fading = building = false; }
    point(daylight.sun, from.center, from.extent);
  }
  shadowMap.render = function (lights, _scene, camera) {
    if (!lights.length) return;
    if (dirty) { draw(from, world, true, lights, camera); dirty = false; stats.redraws++; }
    else {
      for (const o of added) {
        draw(from, o, false, lights, camera);
        if (fading) draw(to, o, false, lights, camera);
        if (building) enqueue(o);
        stats.adds++;
      }
      if (building && drawn < queue.length) {
        const span = hoursFrom(begin, due);
        build(span > 0 ? Math.min(1, 0.05 + hoursFrom(begin, hour) / span * 1.2) : 1, lights, camera);
        if (ready()) stats.steps++;
      }
    }
    added.length = 0;
    // Por último o que anda, com o sol exato deste quadro: é a direção que os materiais usam.
    point(daylight.sun, from.center, from.extent);
    drawShadow.call(shadowMap, lights, live, camera);
    inverse.copy(shadow.matrix).invert();
    const u = lightUniforms;
    u.uCastA.value = from.map.depthTexture; u.uCastToA.value.multiplyMatrices(from.matrix, inverse);
    u.uCastB.value = (fading ? to : from).map.depthTexture; // nunca vazio: sem mapa válido, a placa recusa o desenho inteiro
    u.uCastMix.value = 0;
    if (fading) {
      u.uCastToB.value.multiplyMatrices(to.matrix, inverse);
      const span = hoursFrom(fadeAt, to.hour);
      u.uCastMix.value = span > 0 ? Math.min(1, Math.max(0, hoursFrom(fadeAt, hour) / span)) : 1;
    }
  };
  /** Avisa que algo parado mudou. Com o objeto, soma só a sombra dele; sem nada, refaz tudo. */
  const touch = object => { if (object) added.push(object); else dirty = true; };
  return { sun, update, touch, stats };
}
