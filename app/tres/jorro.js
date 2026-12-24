// Jorro de bolinhas: fumo, cinza, lava, gotas, faíscas, grãos. Uma só InstancedMesh, por isso é barato.
import { T } from './motor.js';
import { mat, cor } from './pecas3.js';

/**
 * jorro(P, o) → { mesh, ligado, taxa, emite(k), limpa(), tira() }
 * o: { n (máximo vivo), r (raio) ou geo, c (cor) ou material, taxa (por segundo), sombra,
 *      nasce(p) põe p.x p.y p.z, p.vx p.vy p.vz, p.vida (s), p.s (tamanho), p.g (gravidade, negativa puxa para baixo), p.c (cor; nesse caso deixa c branco),
 *      passo(p, dt) opcional, corre por bolinha e por imagem; pôr p.t = 1 acaba com ela,
 *      escala(k) tamanho ao longo da vida (k de 0 a 1), por defeito cresce e encolhe }
 */
export function jorro(P, { n = 120, r = .1, geo, c = 'branco', material, taxa = 40, sombra = false, nasce, passo, escala = k => Math.min(1, k * 6) * (1 - Math.max(0, k - .7) / .3), pai } = {}) {
  const m = new T.InstancedMesh(geo || new T.IcosahedronGeometry(r, n > 150 ? 1 : 2), material || mat(c, { rug: .9, verniz: 0, unico: true }), n), L = Array.from({ length: n }, () => ({ v: false })), M = new T.Matrix4(), q = new T.Quaternion(), S = new T.Vector3(), X = new T.Vector3(), C = new T.Color(); let resto = 0, usaCor = false;
  m.frustumCulled = false; m.castShadow = sombra; m.receiveShadow = false; const zero = i => { m.setMatrixAt(i, M.makeScale(0, 0, 0)); }; L.forEach((_, i) => zero(i)); pai ? pai.add(m) : P.poe(m);
  const J = { mesh: m, ligado: true, taxa, vivas: L,
    emite(k = 1) { for (let i = 0; i < n && k > 0; i++) { const p = L[i]; if (p.v) continue; Object.assign(p, { v: true, t: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, vida: 1, s: 1, g: 0, c: null }); nasce?.(p); if (p.c) { usaCor = true; m.setColorAt(i, C.set(cor(p.c))); } else if (usaCor) m.setColorAt(i, C.set('#FFFFFF')); k--; } },
    limpa() { L.forEach((p, i) => { p.v = false; zero(i); }); m.instanceMatrix.needsUpdate = true; }, tira() { off(); P.tira(m); } };
  const off = P.cada(dt => {
    if (J.ligado && J.taxa > 0) { resto += J.taxa * dt; const k = Math.floor(resto); if (k) { resto -= k; J.emite(k); } }
    L.forEach((p, i) => { if (!p.v) return; p.t += dt / p.vida; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; passo?.(p, dt); if (p.t >= 1) { p.v = false; zero(i); return; } m.setMatrixAt(i, M.compose(X.set(p.x, p.y, p.z), q, S.setScalar(Math.max(0, p.s * escala(p.t))))); });
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  return J;
}
