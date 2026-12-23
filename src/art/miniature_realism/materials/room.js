// O quarto onde a maquete está, visto pelos reflexos: janela grande de um lado, luminária do outro, teto claro e assoalho.
// Vira um mapa de ambiente PBR (PMREM), então cada material o reflete com a nitidez da sua roughness.
import * as T from '../../../../vendor/three.min.js';

export function roomEnvironment(renderer) {
  const sphere = new T.Mesh(new T.SphereGeometry(10, 32, 24), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 vDir;
      float pane(vec2 p, vec2 size, float soft) { vec2 q = smoothstep(size + soft, size - soft, abs(p)); return q.x * q.y; }
      void main() {
        vec3 d = normalize(vDir), wall = mix(vec3(.3, .24, .18), vec3(.62, .56, .47), smoothstep(-.15, .5, d.y));
        vec3 c = mix(wall, vec3(.95, .88, .77), smoothstep(.55, .9, d.y));             // teto
        c = mix(c, vec3(.17, .1, .055), smoothstep(-.02, -.2, d.y));                    // assoalho
        c *= mix(.55, 1., smoothstep(-.12, .05, d.y) + smoothstep(-.1, -.3, d.y));       // sombra do rodapé
        vec2 w = vec2(d.z, d.y - .42) / max(.05, -d.x);                                 // janela com caixilho
        if (d.x < 0.) { float cross = pane(w, vec2(.72, .5), .02) * (1. - .85 * max(smoothstep(.05, .02, abs(w.x)), smoothstep(.05, .02, abs(w.y)))); c += vec3(3.6, 4., 4.4) * cross; }
        vec2 w2 = vec2(d.x + .35, d.y - .4) / max(.05, d.z);
        if (d.z > 0.) c += vec3(2.2, 2.4, 2.6) * pane(w2, vec2(.3, .42), .03);
        c += vec3(6., 4.3, 2.5) * smoothstep(.965, .99, dot(d, normalize(vec3(.7, .62, -.35)))); // luminária
        gl_FragColor = vec4(c, 1.);
      }`,
  }));
  const scene = new T.Scene(), pmrem = new T.PMREMGenerator(renderer);
  scene.add(sphere);
  const { texture } = pmrem.fromScene(scene, 0.015);
  pmrem.dispose(); sphere.geometry.dispose(); sphere.material.dispose();
  return texture;
}
