// A câmera que fotografa a maquete: sombra de contato, foco curto e cópia em papel (tons quentes, grão, vinheta).
// LENS e PAPER entram no lugar do passe final do palco (engine/stage.js). Entre os dois, engine/steady.js junta os quadros:
// por isso o giro das amostras muda a cada quadro, e poucas bastam. edges() é o FXAA, usado só na cabine.
export const LENS = `
  uniform highp sampler2D uDepth; uniform vec4 uLens;
  float far(vec2 uv) { return texture2D(uDepth, uv).r * uLens.x; }
  float blurOf(float z) { return smoothstep(.13, .66, abs(z - uLens.y) / uLens.z) * mix(1., .3, smoothstep(60., 220., uLens.z)); }
  void main() {
    vec2 at = floor(vUv / uPx), mid = (at + .5) * uPx; vec3 c; float shade = 1.; // mid: centro do pixel da cena, que pode ser maior que o da tela
    if (uLens.x == 0.) { edges(); c = soft.rgb; }
    else {
      float z = far(mid), unit = uLens.z * uPx.y, most = .0056 / uPx.y, blur = blurOf(z) * most, spin = 6.2832 * fract(52.9829 * fract(dot(at, vec2(.06711, .00584))) + uLens.w * .618);
      if (blur > .7) { // disco de confusão: só entra na mistura o vizinho que também está fora de foco
        vec3 sum = texture2D(uMap, vUv).rgb; float w = 1.;
        for (int i = 0; i < 8; i++) {
          float k = float(i) + .5, r = sqrt(k / 8.) * blur, a = k * 2.39996 + spin; vec2 uv = vUv + vec2(cos(a), sin(a)) * r * uPx;
          float zi = far(uv), m = zi > z ? 1. : smoothstep(r - 1.5, r, blurOf(zi) * most); sum += texture2D(uMap, uv).rgb * m; w += m;
        }
        c = sum / w;
      } else c = texture2D(uMap, vUv).rgb;
      // Sombra de contato: quanto do entorno está na frente do plano deste ponto.
      float R = 1.5, reach = min(R / unit, .07 / uPx.y);
      if (reach > 2.) {
        float l = z - far(mid - vec2(uPx.x, 0.)), r = far(mid + vec2(uPx.x, 0.)) - z, b = z - far(mid - vec2(0., uPx.y)), t = far(mid + vec2(0., uPx.y)) - z, sum = 0.;
        vec2 slope = vec2(abs(l) < abs(r) ? l : r, abs(b) < abs(t) ? b : t);
        for (int i = 0; i < 6; i++) {
          float k = float(i) + .6, q = k / 6. * reach, a = k * 2.39996 + spin; vec2 o = floor(vec2(cos(a), sin(a)) * q + .5);
          float front = z + dot(slope, o) - far(mid + o * uPx);
          sum += smoothstep(.09, .5, front) * smoothstep(3.6, 1.2, front);
        }
        shade = 1. - .82 * sum / 6. * smoothstep(2., 6., reach);
      }
    }
    c *= mix(vec3(.62, .55, .5), vec3(1.), shade) * mix(.55, 1., shade);
    gl_FragColor = vec4(c, 1.);
  }`;
export const PAPER = `
  float h12(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  void main() {
    vec2 at = floor(vUv / uPx); vec3 c = texture2D(uMap, vUv).rgb;
    vec3 side = texture2D(uMap, vUv + vec2(uPx.x, 0.)).rgb + texture2D(uMap, vUv - vec2(uPx.x, 0.)).rgb + texture2D(uMap, vUv + vec2(0., uPx.y)).rgb + texture2D(uMap, vUv - vec2(0., uPx.y)).rgb;
    c = clamp(c + clamp(c - side * .25, -.06, .06) * .55, 0., 1.);                      // devolve a nitidez que o acúmulo amacia
    float y = dot(c, vec3(.299, .587, .114));
    c = mix(vec3(y), c, .84);
    c = mix(c, c * c * (3. - 2. * c), .3);                                             // contraste de papel
    c = c * vec3(.97, .955, .885) + vec3(.03, .029, .02);                             // preto lavado, branco amarelado
    c *= 1. - .24 * smoothstep(.42, .98, length((vUv - .5) * vec2(1.15, 1.)) * 1.25); // vinheta
    c += (h12(at) - .5) * .05 * (1. - .6 * y);                          // grão do papel: fixo, não chuvisca
    gl_FragColor = vec4(c, 1.);
  }`;
