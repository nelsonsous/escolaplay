// Peças de Físico-Química partilhadas: quadros desenhados, gobelés de vidro e líquidos.
import { T } from '../tres/motor.js';
import { grupo, em, mat, vidro, cor, torno, toro, cilindro } from '../tres/pecas3.js';

/** Retângulo desenhado num canvas. redesenha(f) chama f(ctx, w, h) em píxeis. */
export function quadro(l, a, f, { px = 220, luz = false } = {}) {
  const c = document.createElement('canvas'); c.width = Math.round(l * px); c.height = Math.round(a * px); const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  const m = new T.Mesh(new T.PlaneGeometry(l, a), luz ? new T.MeshStandardMaterial({ map: t, transparent: true, alphaTest: .03, roughness: .7 }) : new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .03, toneMapped: false }));
  m.redesenha = g => { x.clearRect(0, 0, c.width, c.height); (g || f)?.(x, c.width, c.height); t.needsUpdate = true; }; m.redesenha(); return m;
}
export function redondo(x, X, Y, W, H, r) { x.beginPath(); x.roundRect(X, Y, W, H, r); x.fill(); }
export function escreve(x, t, X, Y, s, c = '#17324D', al = 'center') { x.fillStyle = c; x.font = `800 ${s}px Grand,Bric,Atk,sans-serif`; x.textAlign = al; x.textBaseline = 'middle'; x.fillText(t, X, Y); }

/** Material de líquido: cor viva, um pouco transparente. */
export const liquido = (c, alfa = .86) => new T.MeshPhysicalMaterial({ color: cor(c), roughness: .12, clearcoat: 1, transparent: alfa < 1, opacity: alfa, envMapIntensity: .8, depthWrite: true });

/** Gobelé de vidro (base em y=0), com marcas de volume. g.enche(k) põe o nível (0 a 1); g.pinta(cor, alfa). */
export function gobele(r = .7, a = 1.6, { marcas = 4, c = '#3FA9F5', alfa = .82 } = {}) {
  const g = grupo(), v = vidro('gelo', .17);
  const parede = torno([[0, 0], [r * .88, 0], [r * .99, .035], [r, .12], [r, a * .97], [r * 1.07, a]], v, { suave: false, n: 56 }), bordo = em(toro(r * 1.07, .028, mat('branco', { alfa: .75 }), { n: 64 }), 0, a, 0, { rot: [90, 0, 0] });
  parede.renderOrder = 3; bordo.renderOrder = 3; parede.castShadow = false; bordo.castShadow = false;
  const liq = liquido(c, alfa), corpo = cilindro(r * .955, 1, liq, { bis: .012, n: 56 }); corpo.position.y = .045; corpo.renderOrder = 1; corpo.castShadow = true;
  const sup = new T.Mesh(new T.CircleGeometry(r * .945, 56), liquido(c, .5)); sup.rotation.x = -Math.PI / 2; sup.renderOrder = 2;
  g.add(corpo, sup, parede, bordo);
  for (let i = 1; i <= marcas; i++) { const t = new T.Mesh(new T.TorusGeometry(r * 1.004, .009, 6, 24, i % 2 ? .28 : .45), new T.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: .85 })); t.rotation.set(Math.PI / 2, 0, Math.PI / 2 - (i % 2 ? .14 : .22)); t.position.y = a * .86 * i / marcas; t.renderOrder = 4; g.add(t); }
  g.nivel = 0; g.alto = a; g.raio = r; g.liq = liq;
  g.enche = k => { g.nivel = k; const h = Math.max(.001, k * a * .86); corpo.scale.y = h; corpo.visible = sup.visible = k > .004; sup.position.y = .05 + h; return g; };
  g.pinta = (c2, op = alfa) => { liq.color.set(c2); liq.opacity = op; sup.material.color.set(c2).offsetHSL(0, 0, .12); sup.material.opacity = Math.min(1, op * .8); return g; };
  g.topo = () => .05 + g.nivel * a * .86;
  return g.enche(.5).pinta(c, alfa);
}
