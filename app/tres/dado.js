// Dado de brinquedo (com pintas ou com desenhos) e o rolar pelo chão até à face pedida.
import { T } from './motor.js';
import { mat, cor, caixa, grupo } from './pecas3.js';

const Q = Math.PI / 2; // face v para cima: 1 +Y, 6 −Y, 2 +Z, 5 −Z, 3 +X, 4 −X (as opostas somam 7)
const N = { 1: [0, 1, 0], 6: [0, -1, 0], 2: [0, 0, 1], 5: [0, 0, -1], 3: [1, 0, 0], 4: [-1, 0, 0] }, PT = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] };
const roda = v => new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(...N[v]));
let gP = null;
/** dado({ l: aresta, c: cor, pintas: cor, faces: 6 canvas ou texturas (faces 1 a 6) }). O centro está no meio do cubo. */
export function dado({ l = 1, c = 'branco', pintas = 'tinta', faces } = {}) {
  const g = grupo(caixa(l, l, l, c, { r: l * .13 })); g.lado = l;
  if (faces) faces.forEach((f, i) => { const t = f.isTexture ? f : Object.assign(new T.CanvasTexture(f), { colorSpace: T.SRGBColorSpace, anisotropy: 4 }), p = new T.Mesh(new T.PlaneGeometry(l * .8, l * .8), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .5 })); p.quaternion.copy(roda(i + 1)); p.position.set(...N[i + 1]).multiplyScalar(l / 2 + .004); p.receiveShadow = true; g.add(p); });
  else { gP ||= T.mergeGeometries([1, 2, 3, 4, 5, 6].flatMap(v => PT[v].map(([x, y]) => { const s = new T.SphereGeometry(v === 1 ? .13 : .095, 18, 12); s.scale(1, 1, .32); s.translate(x * .25, y * .25, .5); s.applyQuaternion(roda(v)); return s; }))); gP._comum = true; const p = new T.Mesh(gP, mat(pintas)); p.scale.setScalar(l); g.add(p); }
  return g;
}
/** Rotação que deixa a face v para cima; giro (radianos) roda-a à volta do eixo vertical. */
export const viraFace = (v, giro = 0) => new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), giro).multiply(new T.Quaternion().setFromUnitVectors(new T.Vector3(...N[v]), new T.Vector3(0, 1, 0)));
/** Rola o dado até parar com a face v para cima. o: { de:[x,y,z], para:[x,z], ms, voltas, chao (altura), giro }. Devolve uma promessa. */
export function rola(P, d, v, { de = [-4, 3, 3], para = [0, 0], ms = 1300, voltas = 2.2, chao = 0, giro = (Math.random() - .5) * 1.2 } = {}) {
  const q1 = viraFace(v, giro), e = new T.Vector3(Math.random() - .5, (Math.random() - .5) * .6, Math.random() - .5).add(new T.Vector3(para[1] - de[2], 0, de[0] - para[0]).normalize().multiplyScalar(1.6)).normalize(), q = new T.Quaternion(), l = d.lado * d.scale.x / 2, c = new T.Vector3(), saltos = [[0, .34, de[1]], [.34, .64, de[1] * .3], [.64, .84, de[1] * .1], [.84, 1, 0]]; let toque = 0;
  return P.anima(ms, k => {
    const s = 1 - (1 - k) ** 2.2; d.position.x = de[0] + (para[0] - de[0]) * s; d.position.z = de[2] + (para[1] - de[2]) * s; d.quaternion.copy(q.setFromAxisAngle(e, -Math.PI * 2 * voltas * (1 - k) ** 1.7)).multiply(q1);
    let b = 0; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) b = Math.min(b, c.set(x * l * .9, y * l * .9, z * l * .9).applyQuaternion(d.quaternion).y); // o canto mais baixo toca no chão
    const i = saltos.findIndex(([a, f]) => k >= a && k <= f), [a, f, h] = saltos[Math.max(0, i)], u = (k - a) / (f - a), y = i === 0 ? h * (1 - u * u) : 4 * h * u * (1 - u); if (i > toque) { toque = i; P.som('solta'); } d.position.y = chao - b + l * .1 * (k >= 1 ? 1 : 1) + y;
  }, 'linear');
}
