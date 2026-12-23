// A câmera que fotografa a maquete: sombra de contato, foco curto e cópia em papel (tons quentes, grão, vinheta).
// Entra no lugar do passe final do palco (engine/stage.js), que já traz a suavização de bordas em edges().
export const LENS = `
  uniform highp sampler2D uDepth; uniform vec4 uLens;
  float far(vec2 uv) { return texture2D(uDepth, uv).r * uLens.x; }
  float h12(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float blurOf(float z) { return smoothstep(.13, .66, abs(z - uLens.y) / uLens.z) * mix(1., .3, smoothstep(60., 220., uLens.z)); }
  void main() {
    vec2 at = floor(vUv / uPx), mid = (at + .5) * uPx; vec3 c; float shade = 1.; // mid: centro do pixel da cena, que pode ser maior que o da tela
    if (uLens.x == 0.) { edges(); c = soft.rgb; }
    else {
      float z = far(mid), unit = uLens.z * uPx.y, most = .0056 / uPx.y, blur = blurOf(z) * most, spin = 6.2832 * fract(52.9829 * fract(dot(at, vec2(.06711, .00584))));
      if (blur > .7) { // disco de confusão: só entra na mistura o vizinho que também está fora de foco
        vec3 sum = texture2D(uMap, vUv).rgb; float w = 1.;
        for (int i = 0; i < 16; i++) {
          float k = float(i) + .5, r = sqrt(k / 16.) * blur, a = k * 2.39996 + spin; vec2 uv = vUv + vec2(cos(a), sin(a)) * r * uPx;
          float zi = far(uv), m = zi > z ? 1. : smoothstep(r - 1.5, r, blurOf(zi) * most); sum += texture2D(uMap, uv).rgb * m; w += m;
        }
        c = sum / w;
      } else { edges(); c = soft.rgb; }
      // Sombra de contato: quanto do entorno está na frente do plano deste ponto.
      float R = 1.5, reach = min(R / unit, .07 / uPx.y);
      if (reach > 2.) {
        float l = z - far(mid - vec2(uPx.x, 0.)), r = far(mid + vec2(uPx.x, 0.)) - z, b = z - far(mid - vec2(0., uPx.y)), t = far(mid + vec2(0., uPx.y)) - z, sum = 0.;
        vec2 slope = vec2(abs(l) < abs(r) ? l : r, abs(b) < abs(t) ? b : t);
        for (int i = 0; i < 10; i++) {
          float k = float(i) + .6, q = k / 10. * reach, a = k * 2.39996 + spin; vec2 o = floor(vec2(cos(a), sin(a)) * q + .5);
          float front = z + dot(slope, o) - far(mid + o * uPx);
          sum += smoothstep(.09, .5, front) * smoothstep(3.6, 1.2, front);
        }
        shade = 1. - .82 * sum / 10. * smoothstep(2., 6., reach);
      }
    }
    c *= mix(vec3(.62, .55, .5), vec3(1.), shade) * mix(.55, 1., shade);
    float y = luma(c);
    c = mix(vec3(y), c, .84);
    c = mix(c, c * c * (3. - 2. * c), .3);                                             // contraste de papel
    c = c * vec3(.97, .955, .885) + vec3(.03, .029, .02);                             // preto lavado, branco amarelado
    c *= 1. - .24 * smoothstep(.42, .98, length((vUv - .5) * vec2(1.15, 1.)) * 1.25); // vinheta
    c += (h12(at) - .5) * .05 * (1. - .6 * y);                          // grão do papel: fixo, não chuvisca
    gl_FragColor = vec4(c, 1.);
  }`;
