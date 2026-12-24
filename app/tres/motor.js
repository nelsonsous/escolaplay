// Motor 3D único da app: um canvas (#palco), um WebGL e um só ciclo de desenho, partilhados pelo mundo e pelos laboratórios.
import * as T from '../../lib/three.js';
export { T };

let R = null, amb = null, faz = null, id = 0, ant = 0, perdido = false;
export const canvas = () => document.getElementById('palco');

/** Estúdio de fotografia com painéis de luz: dá o brilho de brinquedo aos materiais. */
function estudio() {
  const c = new T.Scene(), g = new T.SphereGeometry(20, 32, 20), cor = new Float32Array(g.attributes.position.count * 3), a = new T.Color(), k = [['#FFFFFF', 1], ['#DCEBFF', .35], ['#FFF3E2', -.1], ['#BFAF9E', -1]].map(([x, y]) => [new T.Color(x), y]);
  for (let i = 0; i < g.attributes.position.count; i++) { const y = g.attributes.position.getY(i) / 20; let n = 0; while (n < 2 && y < k[n + 1][1]) n++; a.lerpColors(k[n + 1][0], k[n][0], Math.min(1, Math.max(0, (y - k[n + 1][1]) / (k[n][1] - k[n + 1][1])))); cor.set([a.r * .85, a.g * .85, a.b * .85], i * 3); }
  g.setAttribute('color', new T.BufferAttribute(cor, 3)); c.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  for (const [x, y, z, l, h, i] of [[-9, 11, 7, 8, 8, 9], [11, 7, 3, 5, 9, 4.5], [0, 14, -7, 12, 4, 5], [-12, 2, -4, 3, 9, 3]]) { const m = new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: T.DoubleSide }), p = new T.Mesh(new T.PlaneGeometry(l, h), m); p.position.set(x, y, z); p.lookAt(0, 0, 0); c.add(p); }
  const p = new T.PMREMGenerator(R), t = p.fromScene(c, .035).texture; p.dispose(); c.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); return t;
}
export function motor() {
  if (R && !perdido) return R;
  if (R) { R.dispose(); R = null; }
  const c = canvas(); R = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true, powerPreference: 'high-performance' }); perdido = false;
  R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.setClearColor(0, 0); amb = estudio();
  if (!c._ligado) { c._ligado = true; c.addEventListener('webglcontextlost', e => { e.preventDefault(); perdido = true; para(); dispatchEvent(new CustomEvent('palco-perdido')); }); }
  return R;
}
export const ambiente = () => amb;

/** Encosta o canvas a um elemento do ecrã. Devolve { w, h } em pontos. */
export function encosta(el) {
  const r = el.getBoundingClientRect(), c = canvas(), w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height)), dpr = Math.min(devicePixelRatio || 1, w * h > 6e5 ? 1.75 : 2);
  Object.assign(c.style, { left: r.left + 'px', top: r.top + 'px', width: w + 'px', height: h + 'px', right: 'auto', bottom: 'auto' }); if (R.getPixelRatio() !== dpr) R.setPixelRatio(dpr); R.setSize(w, h, false); return { w, h };
}
/** Liga o ciclo de desenho: f(dt, t) por imagem, em segundos. */
export function corre(f) { faz = f; if (!id) { ant = performance.now(); id = requestAnimationFrame(passo); } }
export function para(f) { if (f && faz !== f) return; faz = null; cancelAnimationFrame(id); id = 0; }
function passo(t) { id = faz ? requestAnimationFrame(passo) : 0; const dt = Math.min(.05, (t - ant) / 1000); ant = t; if (faz && !document.hidden) faz(dt, t / 1000); }
/** Para testes e vídeos: desenha uma imagem exatamente no instante pedido. */
export const passoA = (dt, t) => faz?.(dt, t);
export const suspende = () => { cancelAnimationFrame(id); id = 0; };

/** Liberta geometrias e materiais que não são partilhados. */
export function limpa(raiz) { raiz.traverse(o => { if (o.geometry && !o.geometry._comum) o.geometry.dispose(); for (const m of [].concat(o.material || [])) if (!m._comum) { m.map?.dispose?.(); m.dispose(); } }); }
