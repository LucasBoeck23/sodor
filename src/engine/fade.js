// Troca suave entre duas versões da mesma coisa. Durante a troca as duas são desenhadas, cada uma em parte dos pixels,
// num padrão que se completa: nada some, nada aparece de repente e nada fica transparente.
import * as T from '../../vendor/three.min.js';

const variants = new WeakMap(), into = { value: new T.Vector2(1, 1) }, out = { value: new T.Vector2(1, -1) }; // andamento, lado

function variant(material, mix) {
  const m = material.clone();
  m.onBeforeCompile = (s, renderer) => {
    material.onBeforeCompile(s, renderer);
    s.uniforms.uMix = mix;
    s.fragmentShader = s.fragmentShader.replace('void main() {', `uniform vec2 uMix;
      void main() {
        float grain = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715))));
        if ((grain - uMix.x) * uMix.y > 0.) discard;`);
  };
  m.customProgramCacheKey = () => 'troca' + material.customProgramCacheKey();
  return m;
}
/** mode: 'in' = entrando, 'out' = saindo, 'load' = só envia à placa de vídeo, sem desenhar, null = normal. O material comum não paga nada pela troca. */
export function setFade(group, mode) {
  group.traverse(o => {
    if (!o.isMesh) return;
    const base = o.userData.solid ??= o.material;
    if (mode && !variants.has(base)) variants.set(base, { in: variant(base, into), out: variant(base, out), load: hidden });
    o.material = mode ? variants.get(base)[mode] : base;
  });
}
const hidden = new T.MeshBasicMaterial();
hidden.visible = false;
export function setProgress(p) { into.value.x = out.value.x = p; }
