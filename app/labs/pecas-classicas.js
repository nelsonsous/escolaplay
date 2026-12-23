// Peças para as maquetas clássicas: juntar muitas formas numa só malha por cor, colunas das três ordens, telhados, árvores e gente pequena.
import { T } from '../tres/motor.js';
import { mat, grupo, cor } from '../tres/pecas3.js';

export const PEDRA = '#FFF0D2', PEDRA2 = '#F3DCAE', TELHA = '#E2714F', MARMORE = '#FFF8EA';
const G = Math.PI / 180;
const limpo = g => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal') n.deleteAttribute(k); return n; };
export const junta = l => T.mergeGeometries(l.map(limpo));

const guarda = new Map(), g_ = (k, f) => { if (!guarda.has(k)) guarda.set(k, limpo(f())); return guarda.get(k); };
/** Caixa de cantos redondos, com a base em y=0. */
export const bloco = (l, a, p, r = Math.min(l, a, p) * .16) => g_(`b${l},${a},${p},${r}`, () => (Math.min(l, a, p) < .12 ? new T.BoxGeometry(l, a, p) : new T.RoundedBoxGeometry(l, a, p, 1, r)).translate(0, a / 2, 0));
export const tambor = (r, a, r2 = r, n = 12) => g_(`c${r},${a},${r2},${n}`, () => new T.CylinderGeometry(r2, r, a, n).translate(0, a / 2, 0));
export const bola = (r, n = 1) => g_(`e${r},${n}`, () => new T.IcosahedronGeometry(r, n));
export const anel = (r, e, arco = 360, n = 20) => g_(`a${r},${e},${arco},${n}`, () => new T.TorusGeometry(r, e, 6, n, arco * G));
/** Prisma triangular (telhado de duas águas): largura em X, altura, comprimento em Z, base em y=0. */
export const telhado = (l, a, c) => g_(`t${l},${a},${c}`, () => { const s = new T.Shape(); s.moveTo(-l / 2, 0); s.lineTo(l / 2, 0); s.lineTo(0, a); s.closePath(); return new T.ExtrudeGeometry(s, { depth: c, bevelEnabled: false }).translate(0, 0, -c / 2); });

const pintados = {}, pintado = duplo => pintados[duplo] ||= Object.assign(mat('#FFFFFF', { rug: .6, verniz: .2, duplo, unico: true }), { vertexColors: true, _comum: true });
/** Junta formas de várias cores numa só malha (um só desenho): m.p(geometria, cor, [x,y,z], rotY ou [rx,ry,rz] em graus, escala) e m.faz() → grupo. */
export function monta() {
  const L = [], M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3(), C = new T.Color();
  const m = {
    p(g, c, pos = [0, 0, 0], rot = 0, esc = 1) {
      const r = Array.isArray(rot) ? rot : [0, rot, 0]; q.setFromEuler(e.set(r[0] * G, r[1] * G, r[2] * G)); Array.isArray(esc) ? s.set(...esc) : s.setScalar(esc); M.compose(v.set(...pos), q, s);
      const n = limpo(g.clone()).applyMatrix4(M), k = n.attributes.position.count, a = new Float32Array(k * 3); C.set(cor(c)); for (let i = 0; i < k; i++) a.set([C.r, C.g, C.b], i * 3); n.setAttribute('color', new T.BufferAttribute(a, 3)); L.push(n); return m;
    },
    faz({ duplo = false } = {}) { const x = new T.Mesh(T.mergeGeometries(L), pintado(duplo)); x.castShadow = x.receiveShadow = true; L.forEach(g => g.dispose()); return grupo(x); },
  };
  return m;
}

// ——— colunas ———
function fuste(r, r2, a, estrias, n, fundo) {
  const g = new T.CylinderGeometry(r2, r, a, n, 1, true), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), w = Math.atan2(z, x), k = 1 - fundo * Math.abs(Math.sin(w * estrias / 2)); p.setXYZ(i, x * k, p.getY(i), z * k); }
  g.computeVertexNormals(); return T.toCreasedNormals(g.translate(0, a / 2, 0), .7);
}
const voluta = (r, lado, fino) => { const pts = []; for (let i = 0; i <= 40; i++) { const k = i / 40, w = Math.PI / 2 - lado * k * Math.PI * 3.3, d = r * (1 - .8 * k); pts.push(new T.Vector3(lado * r * .0 + Math.cos(w) * d, Math.sin(w) * d, 0)); } return new T.TubeGeometry(new T.CatmullRomCurve3(pts), fino ? 40 : 16, r * .2, fino ? 6 : 4, false); };
/**
 * Coluna inteira numa só geometria, com a base em y=0 e altura total a. r é o raio em baixo.
 * ordem: 'dorica' (sem base, capitel liso), 'jonica' (base e duas volutas), 'corintia' (folhas de acanto). fino: mais pormenor, para ver de perto.
 */
export function coluna(ordem, a, r, fino = false) {
  return g_(`col${ordem},${a},${r},${fino}`, () => {
    const n = fino ? 120 : 40, est = fino ? 20 : 10, P = [], caixa = (l, h, p, y, rr = Math.min(l, h, p) * .15) => (fino ? new T.RoundedBoxGeometry(l, h, p, 2, rr) : new T.BoxGeometry(l, h, p)).translate(0, y + h / 2, 0);
    const toro = (R, e, y) => new T.TorusGeometry(R, e, fino ? 12 : 5, fino ? 48 : 14).rotateX(Math.PI / 2).translate(0, y, 0);
    if (ordem === 'dorica') {
      const hc = r * .95, f = a - hc; P.push(fuste(r, r * .8, f, est, n, .09), toro(r * .82, r * .04, f * .985), new T.CylinderGeometry(r * 1.28, r * .84, hc * .52, fino ? 48 : 14).translate(0, f + hc * .26, 0), caixa(r * 2.7, hc * .48, r * 2.7, f + hc * .52));
    } else {
      const hb = r * .75, hc = ordem === 'jonica' ? r * 1.15 : r * 2.3, f = a - hb - hc, rf = r * .86;
      P.push(caixa(r * 2.7, hb * .3, r * 2.7, 0), toro(r * 1.02, r * .2, hb * .5), toro(r * .92, r * .12, hb * .86), fuste(rf, rf * .86, f, ordem === 'jonica' ? est + 4 : est + 4, n, .07).translate(0, hb, 0), toro(rf * .88, r * .07, hb + f));
      if (ordem === 'jonica') {
        const y = hb + f; P.push(new T.CylinderGeometry(r * .95, r * .8, hc * .35, fino ? 40 : 12).translate(0, y + hc * .17, 0), caixa(r * 2.5, hc * .34, r * 1.7, y + hc * .36));
        for (const l of [-1, 1]) { for (const z of [-1, 1]) P.push(voluta(r * .62, l, fino).translate(l * r * 1.18, y + hc * .2, z * r * .84)); P.push(new T.CylinderGeometry(r * .5, r * .5, r * 1.6, fino ? 24 : 10).rotateX(Math.PI / 2).translate(l * r * 1.18, y + hc * .22, 0)); }
        P.push(caixa(r * 2.7, hc * .24, r * 2.2, y + hc * .76));
      } else {
        const y = hb + f; P.push(new T.CylinderGeometry(r * 1.2, r * .74, hc * .86, fino ? 40 : 12).translate(0, y + hc * .43, 0));
        const folha = new T.SphereGeometry(1, fino ? 16 : 6, fino ? 12 : 4);
        for (const [fila, alt, raio, num] of [[0, .2, .82, 8], [1, .45, .98, 8]]) for (let i = 0; i < num; i++) { const w = (i + fila * .5) / num * Math.PI * 2, g = folha.clone().scale(r * .3, hc * .22, r * .12).rotateX(.3).translate(0, 0, raio * r).rotateY(w).translate(0, y + hc * alt, 0); P.push(g); const ponta = new T.SphereGeometry(r * .16, fino ? 10 : 6, fino ? 8 : 4).translate(0, y + hc * (alt + .17), raio * r * 1.28).rotateY(w); P.push(ponta); }
        for (let i = 0; i < 4; i++) { const w = Math.PI / 4 + i * Math.PI / 2; P.push(new T.TorusGeometry(r * .24, r * .1, fino ? 10 : 5, fino ? 20 : 10).rotateY(Math.PI / 2).translate(0, y + hc * .72, r * 1.5).rotateY(w)); }
        P.push(caixa(r * 2.8, hc * .14, r * 2.8, y + hc * .86));
      }
    }
    return junta(P);
  });
}
/** Muitas colunas iguais num só desenho. pos: [[x,y,z]…]. */
export function colunas(pos, { ordem = 'dorica', a = 1, r = .08, cor = MARMORE } = {}) {
  const m = new T.InstancedMesh(coluna(ordem, a, r), mat(cor, { rug: .55, verniz: .25 }), pos.length), M = new T.Matrix4(), branco = new T.Color('#FFFFFF');
  pos.forEach((p, i) => { m.setMatrixAt(i, M.makeTranslation(...p)); m.setColorAt(i, branco); }); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); return m;
}

// ——— paisagem e gente ———
export function oliveira(m, x, y, z, s = 1) { m.p(tambor(.04, .2, .03, 6), '#8A5A32', [x, y, z], 0, s); m.p(bola(.13), '#7FA65A', [x, y + .27 * s, z], 0, [s, s * .85, s]); m.p(bola(.09), '#93B86A', [x + .1 * s, y + .22 * s, z + .03 * s], 0, s); m.p(bola(.08), '#6E9650', [x - .09 * s, y + .23 * s, z - .04 * s], 0, s); }
export function cipreste(m, x, y, z, s = 1) { m.p(tambor(.03, .12, .03, 6), '#8A5A32', [x, y, z], 0, s); m.p(bola(.1), '#2F7D4A', [x, y + .34 * s, z], 0, [s * .85, s * 2.7, s * .85]); }
export function pessoa(m, x, y, z, c = '#3D7BFF', s = 1, ry = 0) { m.p(tambor(.07, .2, .035, 8), c, [x, y, z], ry, s); m.p(bola(.055), '#F2B98F', [x, y + .25 * s, z], ry, s); m.p(bola(.058), '#6B4226', [x, y + .272 * s, z - .012 * s], ry, [s, s * .65, s]); }
/** Casa pequena de telhado. */
export function casinha(m, x, y, z, ry = 0, l = .46, c = 0.34, corpo = PEDRA, teto = TELHA) {
  const a = .28, rad = ry * G, fx = Math.sin(rad), fz = Math.cos(rad), lx = Math.cos(rad), lz = -Math.sin(rad), no = (u, v) => [x + lx * u + fx * v, 0, z + lz * u + fz * v];
  m.p(bloco(l, a, c, .02), corpo, [x, y, z], ry); m.p(telhado(c + .08, .17, l + .08), teto, [x, y + a, z], ry + 90);
  for (const [u, h, w, hh, cor] of [[-l * .2, 0, .08, .15, '#8A5A32'], [l * .2, .1, .07, .08, '#5B6B82']]) { const p = no(u, c / 2); m.p(bloco(w, hh, .02, .005), cor, [p[0], y + h, p[2]], ry); }
}

/** Um vão de arco romano: largura 1 (X), altura 1 (Y), espessura 1 (Z), base em y=0. Escala-se ao gosto. */
export const vao = () => g_('vao', () => { const s = new T.Shape(); s.moveTo(-.5, 0); s.lineTo(-.34, 0); s.lineTo(-.34, .5); s.absarc(0, .5, .34, Math.PI, 0, true); s.lineTo(.34, 0); s.lineTo(.5, 0); s.lineTo(.5, 1); s.lineTo(-.5, 1); s.closePath(); return new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -.5); });
