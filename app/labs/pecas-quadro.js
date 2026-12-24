// Letreiros planos que se reescrevem sem criar geometrias (graus, percentagens, eixos) e peças comuns dos laboratórios do 7.º ano.
import { T } from '../tres/motor.js';
import { cor, cilindro } from '../tres/pecas3.js';

const plano = new T.PlaneGeometry(1, 1); plano._comum = true;
/** letreiro('90°', { h: altura em unidades, cor, fundo (placa branca por trás) }) → mesh com .poe(texto) e .larg. */
export function letreiro(t, { h = .4, cor: ct = 'tinta', fundo = null, frente = false } = {}) {
  const cv = document.createElement('canvas'), x = cv.getContext('2d'), tx = new T.CanvasTexture(cv), m = new T.Mesh(plano, new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, depthTest: !frente, toneMapped: false })); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; let antes = null;
  m.renderOrder = frente ? 5 : 2;
  m.poe = s => {
    s = String(s); if (s === antes) return m; antes = s; const F = '800 72px Grand,Bric,Atk,sans-serif'; x.font = F; const w = Math.ceil(x.measureText(s).width) + (fundo ? 40 : 12), a = 96; if (cv.width !== w || cv.height !== a) { cv.width = w; cv.height = a; tx.dispose(); } else x.clearRect(0, 0, w, a);
    if (fundo) { x.fillStyle = cor(fundo); x.beginPath(); x.roundRect(2, 4, w - 4, a - 8, 30); x.fill(); } x.font = F; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = cor(ct); x.fillText(s, w / 2, a / 2 + 5); tx.needsUpdate = true; m.larg = h * w / a; m.scale.set(m.larg, h, 1); return m;
  };
  return m.poe(t);
}

const cima = new T.Vector3(0, 1, 0), d = new T.Vector3();
/** Vara redonda entre dois pontos, que se pode mudar: vara(c, raio).liga(a, b). */
export function vara(c, r = .08) {
  const m = cilindro(1, 1, c, { bis: .001, n: 16 });
  m.liga = (a, b) => { d.subVectors(b, a); const l = d.length(); m.visible = l > 1e-4; if (m.visible) { m.position.copy(a); m.scale.set(r, l, r); m.quaternion.setFromUnitVectors(cima, d.divideScalar(l)); } return m; };
  return m;
}
export const v3 = (x, y, z = 0) => new T.Vector3(x, y, z);
