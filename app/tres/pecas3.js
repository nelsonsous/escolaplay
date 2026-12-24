// Peças de brinquedo para o 3D: materiais, formas arredondadas, letras e objetos prontos. Eixo Y para cima; 1 unidade ≈ 1 palmo.
import { T } from './motor.js';
import LETRAS from './letras3d.js';

export const COR = { azul: '#3D7BFF', azulc: '#8FB6FF', azule: '#1E3A8A', coral: '#FF5D5D', rosa: '#F0569E', rosac: '#FFB3D1', verde: '#23B26D', verdec: '#8EE0A8', verdee: '#127A4A', laranja: '#FF9F1C', amarelo: '#FFCB3C', amareloc: '#FFE58A', violeta: '#8A5CF6', violetac: '#C7B2FF', turq: '#12B5B0', turqc: '#8DE5E0', ocre: '#C98A2B', creme: '#FFF1D6', branco: '#FFFFFF', gelo: '#EAF6FF', cinza: '#AEB9C9', cinzae: '#5B6B82', preto: '#1C2536', tinta: '#17324D', madeira: '#C98B52', madeirae: '#8A5A32', relva: '#7CCB5A', areia: '#F6D99B', agua: '#38BDE8', aguae: '#1489C2', terra: '#A66A3F', tijolo: '#D9694A', pele1: '#FFD2B0', pele2: '#E0A071', pele3: '#A9683F', lava: '#FF5A1F' };
export const cor = c => COR[c] || c;
const _m = new Map(), _g = new Map();

/** Material de brinquedo. o: { rug, verniz, metal, alfa, emis, duplo, unico }. Os iguais são partilhados: usa unico para mudar a cor ou a opacidade depois. */
export function mat(c = 'branco', o = {}) {
  const k = o.unico ? null : c + JSON.stringify(o); if (k && _m.has(k)) return _m.get(k);
  const { rug = .42, verniz = .45, metal = 0, alfa = 1, emis = 0, duplo = false } = o, h = cor(c), m = new T.MeshPhysicalMaterial({ color: h, roughness: rug, metalness: metal, clearcoat: verniz, clearcoatRoughness: .3, envMapIntensity: .75 });
  if (alfa < 1) Object.assign(m, { transparent: true, opacity: alfa, depthWrite: alfa > .75 }); if (duplo) m.side = T.DoubleSide; if (emis) { m.emissive = new T.Color(h); m.emissiveIntensity = emis; } if (k) { m._comum = true; _m.set(k, m); } return m;
}
/** Vidro e líquidos: transparente, com brilho nas bordas. */
export function vidro(c = 'gelo', alfa = .22) { const k = 'vidro' + c + alfa; if (_m.has(k)) return _m.get(k); const m = new T.MeshPhysicalMaterial({ color: cor(c), roughness: .05, metalness: 0, clearcoat: 1, clearcoatRoughness: .05, transparent: true, opacity: alfa, depthWrite: false, side: T.DoubleSide, envMapIntensity: 1.4 }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.5);diffuseColor.a=clamp(diffuseColor.a+fr*.55,0.,1.);\n#include <opaque_fragment>'); }; m._comum = true; _m.set(k, m); return m; }
const geo = (k, f) => { if (!_g.has(k)) { const g = f(); g._comum = true; _g.set(k, g); } return _g.get(k); };
const mesh = (g, c, o) => { const m = new T.Mesh(g, c?.isMaterial ? c : mat(c, o)); m.castShadow = !m.material.transparent; m.receiveShadow = true; return m; };

/** Põe um objeto no sítio e devolve-o: em(caixa(…), x, y, z, { rot:[graus], esc }). */
export function em(o, x = 0, y = 0, z = 0, { rot, esc } = {}) { o.position.set(x, y, z); if (rot) o.rotation.set(...rot.map(a => a * Math.PI / 180)); if (esc != null) typeof esc === 'number' ? o.scale.setScalar(esc) : o.scale.set(...esc); return o; }
export function grupo(...f) { const g = new T.Group(), l = f.flat(Infinity).filter(Boolean); if (l.length) g.add(...l); return g; }

// ——— formas (todas com os cantos redondos e a base no centro, salvo indicação) ———
export const caixa = (l, a, p, c, { r = Math.min(l, a, p) * .16, ...o } = {}) => mesh(geo(`cx${l},${a},${p},${r}`, () => new T.RoundedBoxGeometry(l, a, p, 3, r)), c, o);
export const esfera = (r, c, { esc, n = 32, ...o } = {}) => { const m = mesh(geo(`es${r},${n}`, () => new T.SphereGeometry(r, n, Math.round(n * .7))), c, o); if (esc) m.scale.set(...esc); return m; };
/** Cilindro com a base em y=0. r2 é o raio de cima. */
export function cilindro(r, a, c, { r2 = r, bis = Math.min(r, a, .3) * .18, n = 40, ...o } = {}) {
  return mesh(geo(`ci${r},${a},${r2},${bis},${n}`, () => { const p = [[0, 0], [r - bis, 0]], q = (cx, cy, a0, a1) => { for (let i = 0; i <= 4; i++) { const t = a0 + (a1 - a0) * i / 4; p.push([Math.max(0, cx + Math.cos(t) * bis), cy + Math.sin(t) * bis]); } }; q(r - bis, bis, -Math.PI / 2, 0); if (r2 > bis) q(r2 - bis, a - bis, 0, Math.PI / 2); p.push([0, a]); return torneia(p, n); }), c, o);
}
export const cone = (r, a, c, o = {}) => cilindro(r, a, c, { r2: .001, ...o });
export const toro = (r, e, c, { arco = 360, n = 48, ...o } = {}) => mesh(geo(`to${r},${e},${arco},${n}`, () => new T.TorusGeometry(r, e, 14, n, arco * Math.PI / 180)), c, o);
export const capsula = (r, a, c, o = {}) => mesh(geo(`ca${r},${a}`, () => new T.CapsuleGeometry(r, a, 8, 24)), c, o);
function torneia(p, n = 48, ang = 360, suave = false) { const v = (suave ? new T.CatmullRomCurve3(p.map(([x, y]) => new T.Vector3(x, y, 0)), false, 'centripetal').getPoints(p.length * 6) : p.map(([x, y]) => new T.Vector3(x, y, 0))).map(q => new T.Vector2(Math.max(0, q.x), q.y)), g = new T.LatheGeometry(v, n, 0, ang * Math.PI / 180); return suave ? g : T.toCreasedNormals(g, .6); }
/** Sólido de revolução: perfil [[raio, altura]…] de baixo para cima. */
export const torno = (perfil, c, { n = 48, ang = 360, suave = true, ...o } = {}) => mesh(torneia(perfil, n, ang, suave), c, o);
/** Recorte plano (no plano XY) com espessura a e cantos boleados. pts [[x,y]…] ou T.Shape; furos: listas de pontos. */
export function forma(pts, a, c, { r = Math.min(a * .3, .05), furos = [], suave = false, ...o } = {}) {
  const f = p => { const v = p.map(([x, y]) => new T.Vector2(x, y)); return suave ? new T.Shape(new T.CatmullRomCurve3(v.map(q => new T.Vector3(q.x, q.y, 0)), true).getPoints(v.length * 8).map(q => new T.Vector2(q.x, q.y))) : new T.Shape(v); }, s = pts instanceof T.Shape ? pts : f(pts); furos.forEach(h => s.holes.push(f(h)));
  const g = new T.ExtrudeGeometry(s, { depth: Math.max(.001, a - 2 * r), bevelEnabled: r > 0, bevelThickness: r, bevelSize: r, bevelOffset: -r, bevelSegments: 3, curveSegments: 20 }); g.translate(0, 0, r); return mesh(T.toCreasedNormals(g, .7), c, o);
}
export const tubo = (pts, r, c, { fechado = false, n, ...o } = {}) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : new T.Vector3(...p)), fechado, 'centripetal'), n || pts.length * 10, r, 12, fechado), c, o);
const _f = new T.Font(LETRAS), f3 = {};
/** Letras e números em 3D, centrados em X e com a base em y=0. */
export function texto(t, tam = .6, c = 'tinta', { a = tam * .28, al = 'centro', ...o } = {}) {
  t = String(t); const g = geo(`tx${t},${tam},${a},${al}`, () => { const g = new T.TextGeometry(t, { font: _f, size: tam * .72, depth: a, curveSegments: 5, bevelEnabled: true, bevelThickness: tam * .035, bevelSize: tam * .02, bevelSegments: 2 }); g.computeBoundingBox(); const b = g.boundingBox; g.translate(al === 'centro' ? -(b.max.x + b.min.x) / 2 : -b.min.x, 0, -a / 2); return g; }); return mesh(g, c, { rug: .38, ...o });
}
/** Placa com texto desenhado (para textos maiores). l e a em unidades 3D. */
export function placa(t, { l = 2, a = .6, cor: ct = 'tinta', fundo = 'branco', tam = .62, e = .08, r } = {}) {
  const k = 256, cv = document.createElement('canvas'); cv.width = Math.round(l * k); cv.height = Math.round(a * k); const x = cv.getContext('2d'); x.fillStyle = cor(fundo); x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = cor(ct); x.textAlign = 'center'; x.textBaseline = 'middle'; const ls = String(t).split('\n'); let s = a * k * tam / ls.length; const poe = () => { x.font = `800 ${s}px Grand,Bric,Atk,sans-serif`; }; poe(); while (Math.max(...ls.map(y => x.measureText(y).width)) > cv.width * .9 && s > 10) { s *= .93; poe(); } ls.forEach((y, i) => x.fillText(y, cv.width / 2, cv.height / 2 + (i - (ls.length - 1) / 2) * s * 1.12 + s * .05));
  const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; const f = new T.Mesh(new T.PlaneGeometry(l * .97, a * .94), new T.MeshStandardMaterial({ map: tx, roughness: .6 })), b = caixa(l, a, e, fundo, { r: r ?? Math.min(e * .45, .05) }); f.position.z = e / 2 + .003; return grupo(b, f);
}

// ——— objetos prontos ———
export const podio = (c = 'branco', r = 3, a = .3) => em(cilindro(r, a, c, { bis: .1, n: 72 }), 0, -a, 0);
export const seta = (comp = 1, c = 'coral', e = .16) => { const g = grupo(em(cilindro(e * .5, comp - e * 1.6, c, { bis: e * .15 })), em(cone(e * 1.25, e * 2, c, { bis: .02 }), 0, comp - e * 2, 0)); g.userData.seta = true; return g; }; // aponta para +Y
export function apontaPara(o, dir) { o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().normalize()); return o; }
export function arvore(h = 1, tipo = 'bola', c = 'verde') { const t = cilindro(h * .07, h * .45, 'madeira', { r2: h * .05 }); return tipo === 'pinheiro' ? grupo(t, [0, 1, 2].map(i => em(cone(h * (.34 - i * .07), h * .42, c), 0, h * (.24 + i * .2), 0))) : grupo(t, em(esfera(h * .3, c), 0, h * .66, 0), em(esfera(h * .2, c), h * .2, h * .52, h * .06), em(esfera(h * .19, c), -h * .19, h * .55, -h * .05)); }
export const nuvem = (s = 1, c = 'branco') => grupo([[0, 0, .42], [.42, -.06, .3], [-.42, -.08, .28], [.12, .2, .3], [-.2, .12, .26]].map(([x, y, r]) => em(esfera(r * s, c, { rug: .8, verniz: 0 }), x * s, y * s, 0)));
export function casa(s = 1, { corpo = 'creme', teto = 'coral', porta = 'azul', chamine = true } = {}) {
  const g = grupo(em(caixa(1, .8, .9, corpo, { r: .05 }), 0, .4, 0), em(forma([[-.64, 0], [.64, 0], [0, .56]], 1.08, teto, { r: .06 }), 0, .76, -.54), em(caixa(.24, .42, .06, porta, { r: .03 }), -.2, .22, .45), em(caixa(.24, .24, .06, 'azulc', { r: .03 }), .24, .46, .45), em(esfera(.022, 'amarelo'), -.12, .22, .49), chamine ? em(caixa(.16, .36, .16, 'tijolo', { r: .02 }), .32, 1.12, -.1) : null); g.scale.setScalar(s); return g;
}
export const prato = (r = .55, c = 'branco') => torno([[0, 0], [r * .56, 0], [r * .64, r * .03], [r * .98, r * .17], [r, r * .2], [r * .97, r * .225], [r * .92, r * .21], [r * .66, r * .085], [r * .58, r * .065], [0, r * .06]], c, { suave: false, duplo: true });
export const bolacha = (r = .2) => grupo(cilindro(r, r * .36, '#D99A5B', { bis: r * .15, rug: .75, verniz: .1 }), [[.42, .3], [-.35, .45], [.05, -.1], [-.5, -.25], [.4, -.45], [-.05, -.62], [.02, .68]].map(([x, z]) => em(esfera(r * .13, '#5B3420', { n: 12, esc: [1, .6, 1] }), x * r, r * .36, z * r)));
export const pino = (c = 'coral', s = 1) => { const g = grupo(em(esfera(.16, c), 0, .5, 0), cone(.15, .48, c)); g.children[1].rotation.x = Math.PI; g.children[1].position.y = .48; g.scale.setScalar(s); return g; };
export function boneco(s = 1, { corpo = 'azul', pele = 'pele1', cabelo = 'madeirae' } = {}) { const g = grupo(torno([[0, 0], [.24, 0], [.26, .06], [.2, .5], [.1, .62], [0, .64]], corpo), em(esfera(.2, pele), 0, .8, 0), em(esfera(.215, cabelo, { esc: [1, .8, 1] }), 0, .87, -.035), [-1, 1].map(l => em(esfera(.028, 'preto', { n: 12 }), l * .075, .8, .185))); g.scale.setScalar(s); return g; }
export const estrela = (R = .3, c = 'amarelo') => em(forma(Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * .52 : R; return [Math.cos(a) * r, Math.sin(a) * r]; }), R * .5, c, { r: R * .13 }));
