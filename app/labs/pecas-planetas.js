// Planetas pintados por contas (crateras, nuvens, faixas), o Sol e os anéis de Saturno com a sombra do planeta.
import { T } from '../tres/motor.js';
import { fbm, passo01 } from '../tres/terreno.js';
import { terra } from '../tres/terra.js';

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mist = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
/** Escala de cores: [[posição, cor]…] → f(posição) = [r, g, b]. */
const escala = l => { const p = l.map(([k, c]) => [k, hex(c)]); return k => { let i = 0; while (i < p.length - 2 && k > p[i + 1][0]) i++; const [a, A] = p[i], [b, B] = p[i + 1]; return mist(A, B, Math.min(1, Math.max(0, (k - a) / (b - a)))); }; };
/** Ruído num ponto da esfera, sem costura. */
const ru = (x, y, z, f, o, s) => fbm(x * f + y * 1.7 * f + 9, z * f - y * 1.3 * f + 9, o, s);

/** Textura à volta da bola: f(x, y, z, latitude, longitude) devolve a cor de cada ponto. */
function pinta(w, f) {
  const a = w / 2, c = document.createElement('canvas'); c.width = w; c.height = a; const q = c.getContext('2d'), I = q.createImageData(w, a), D = I.data;
  for (let j = 0, k = 0; j < a; j++) { const lat = Math.PI / 2 - (j + .5) / a * Math.PI, y = Math.sin(lat), r = Math.cos(lat); for (let i = 0; i < w; i++, k += 4) { const lon = (i + .5) / w * 2 * Math.PI, v = f(r * Math.cos(lon), y, r * Math.sin(lon), lat, lon); D[k] = v[0]; D[k + 1] = v[1]; D[k + 2] = v[2]; D[k + 3] = 255; } }
  q.putImageData(I, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
/** Mancha oval numa latitude e longitude: 0 fora, 1 no centro. */
const oval = (lat, lon, a, b, ra, rb) => { const d = Math.atan2(Math.sin(lon - b), Math.cos(lon - b)); return (d / rb) ** 2 + ((lat - a) / ra) ** 2; };

const FEITOS = {
  mercurio() {
    let s = 11; const al = () => (s = (s * 16807) % 2147483647) / 2147483647, E = escala([[0, '#5A534E'], [.5, '#9C938B'], [1, '#DDD4CA']]), cr = Array.from({ length: 38 }, (_, i) => { const v = new T.Vector3(al() * 2 - 1, al() * 2 - 1, al() * 2 - 1).normalize(); return [v.x, v.y, v.z, i < 6 ? .24 + al() * .16 : .08 + al() * .13]; });
    return pinta(256, (x, y, z) => { let v = .5 + .4 * ru(x, y, z, 2.2, 4, 3); for (const [a, b, c, t] of cr) { const d = Math.hypot(x - a, y - b, z - c) / t; if (d < 1.4) v += (d < 1 ? -.3 * (1 - d * d) : 0) + .22 * Math.exp(-(((d - 1) / .16) ** 2)); } return E(v); });
  },
  venus() { const E = escala([[0, '#B8752B'], [.45, '#E8BC6C'], [1, '#FFF1CE']]); return pinta(256, (x, y, z, lat) => E(.5 + .3 * Math.sin(lat * 5 + 2.4 * ru(x, y, z, 1.5, 3, 5)) + .3 * ru(x, y * 2, z, 2.6, 4, 8))); },
  terra: () => terra({ w: 1024 }),
  marte() { const E = escala([[0, '#5F2613'], [.35, '#A5421E'], [.65, '#DA7038'], [1, '#F5B07C']]), G = hex('#FFF6EC'); return pinta(384, (x, y, z, lat) => mist(E(.55 + .55 * ru(x, y, z, 1.5, 5, 9)), G, passo01(1.18, 1.28, Math.abs(lat) + (lat > 0 ? .1 : 0) + .09 * ru(x, y, z, 5, 2, 4)))); },
  jupiter() {
    const E = escala([[-1, '#7D6A5C'], [-.72, '#9A8470'], [-.56, '#DCC9AB'], [-.43, '#B98A62'], [-.35, '#EFE0C6'], [-.26, '#A85B35'], [-.1, '#BB7044'], [-.055, '#F3E6CF'], [.06, '#F9F0DE'], [.1, '#C57C4C'], [.22, '#9A512D'], [.3, '#EAD7B8'], [.45, '#C9A17A'], [.57, '#E3D1B4'], [.72, '#9D8771'], [1, '#7D6A5C']]), V = hex('#C2452A'), C = hex('#F6E6CB');
    return pinta(512, (x, y, z, lat, lon) => { const o = oval(lat, lon, -.4, 1.75, .155, .33), t = lat / (Math.PI / 2) + .05 * Math.cos(lat) * ru(x, y * 5, z, 4, 4, 2) * (o < 2.4 ? .3 : 1); let c = E(t).map(v => v * (1 + .12 * ru(x, y * 13, z, 2.4, 3, 6))); if (o < 2.2) c = mist(c, C, .85 * passo01(2.2, 1.3, o)); return o < 1.2 ? mist(c, V, passo01(1.2, .7, o)) : c; });
  },
  saturno() { const E = escala([[-1, '#A88A55'], [-.6, '#DCC085'], [-.35, '#F2DDA9'], [-.2, '#D3AE6D'], [-.05, '#F7E8C0'], [.08, '#FAEFCE'], [.22, '#D9B676'], [.4, '#F0DAA5'], [.65, '#CDAD72'], [1, '#A08150']]); return pinta(256, (x, y, z, lat) => E(lat / (Math.PI / 2) + .02 * ru(x, y * 4, z, 3, 3, 2)).map(v => v * (1 + .05 * ru(x, y * 12, z, 2, 2, 6)))); },
  urano() { const E = escala([[0, '#C6F3F3'], [.55, '#9BE0E7'], [1, '#6DBFD3']]); return pinta(128, (x, y, z, lat) => E(Math.abs(lat) / (Math.PI / 2) + .05 * ru(x, y * 3, z, 2, 2, 3))); },
  neptuno() { const E = escala([[-1, '#1B3A9E'], [-.3, '#4A84F2'], [.15, '#2D5DDB'], [.5, '#4478EC'], [1, '#17338F']]), B = hex('#E8F1FF'), N = hex('#142C78'); return pinta(256, (x, y, z, lat, lon) => { const o = oval(lat, lon, -.36, 1.6, .15, .32); return mist(mist(E(lat / (Math.PI / 2) + .05 * ru(x, y * 4, z, 2, 3, 5)), N, .8 * passo01(1.3, .5, o)), B, .75 * passo01(.3, .62, ru(x * .8, y * 9, z * .8, 2, 3, 12))); }); },
  sol() { const E = escala([[0, '#FF7A12'], [.45, '#FFB02A'], [1, '#FFF0A8']]); return pinta(256, (x, y, z) => E(.55 + .6 * ru(x, y, z, 4.5, 5, 7))); },
};
const _t = new Map();
/** Textura de um planeta (ou 'sol'), feita só uma vez. */
export const pele = id => { if (!_t.has(id)) _t.set(id, FEITOS[id]()); return _t.get(id); };
export const largaPeles = () => { _t.forEach(t => t.dispose()); _t.clear(); };

/** Anéis de Saturno deitados, com a falha de Cassini. Escurecem onde o planeta (raio R) lhes faz sombra. */
export function aneis(R, de = 1.24, ate = 2.27) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 1; const x = c.getContext('2d');
  for (let i = 0; i < 256; i++) { const r = de + (ate - de) * i / 255, on = .5 + .5 * Math.sin(r * 95) * Math.sin(r * 41 + 1), a = r < 1.53 ? .22 + .12 * on : r < 1.95 ? .86 + .14 * on : r < 2.03 ? .05 : .6 + .22 * on, k = mist(hex('#B08D5B'), hex('#FBECC8'), r < 1.53 ? .3 : .45 + .55 * on); x.fillStyle = `rgba(${k.map(Math.round)},${a})`; x.fillRect(i, 0, 1, 1); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const g = new T.RingGeometry(R * de, R * ate, 128, 1); g.rotateX(-Math.PI / 2);
  const m = new T.ShaderMaterial({
    transparent: true, side: T.DoubleSide, depthWrite: false, uniforms: { sol: { value: new T.Vector3(1, 0, 0) }, mapa: { value: t }, R: { value: R }, de: { value: de }, ate: { value: ate } },
    vertexShader: 'varying vec3 vP; varying float vR, vE; uniform float R; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz-(modelMatrix*vec4(0.,0.,0.,1.)).xyz; vE=length(mat3(modelMatrix)*vec3(1.,0.,0.)); vR=length(position)/R; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `varying vec3 vP; varying float vR, vE; uniform vec3 sol; uniform float R, de, ate; uniform sampler2D mapa;
      void main(){ vec4 k=texture2D(mapa,vec2((vR-de)/(ate-de),.5)); float t=dot(vP,sol), d=length(vP-sol*t)/(R*vE), s=t<0.?smoothstep(.96,1.04,d):1.; gl_FragColor=vec4(k.rgb*mix(.12,1.05,s),k.a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  }); return new T.Mesh(g, m);
}
