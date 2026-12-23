// A casa sobre quadrícula (1 quadrado = 1 cm), a original e a nova lado a lado: lados, perímetro em cordel, área cheia de casas e ângulos.
import { T } from '../tres/motor.js';
import { em, grupo, caixa, esfera, forma } from '../tres/pecas3.js';
import { num } from '../nucleo/util.js';
import { letreiro, vara, v3 } from './pecas-quadro.js';

const L = 4, A = 2, H = 1.5, PER = 13, AREA = 11; // original: base 4, parede 2, telhado com 1,5 de altura (lados de 2,5)
const CORES = ['amarelo', 'turqc', 'violetac', 'verdec', 'laranja', 'rosac', 'azulc', 'verde', 'rosa'];
const CASA = [[0, 0], [L, 0], [L, A], [L / 2, A + H], [0, A]];
const n2 = v => num(Math.round(v * 100) / 100), G = Math.PI / 180;

/** Recorta um polígono convexo por outro (no sentido contrário ao dos ponteiros). */
function recorta(p, clip) {
  for (let i = 0; i < clip.length && p.length; i++) { const [ax, ay] = clip[i], [bx, by] = clip[(i + 1) % clip.length], d = ([x, y]) => (bx - ax) * (y - ay) - (by - ay) * (x - ax), s = []; p.forEach((a, j) => { const b = p[(j + 1) % p.length], da = d(a), db = d(b); if (da >= -1e-9) s.push(a); if ((da > 1e-9 && db < -1e-9) || (da < -1e-9 && db > 1e-9)) { const t = da / (da - db); s.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); p = s; }
  return p;
}
const areaDe = p => Math.abs(p.reduce((s, [x, y], i) => s + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0)) / 2;
/** Cópias de uma casa de razão 1 que enchem uma de razão q: cada cópia é um corpo (retângulo) e um telhado (triângulo). */
function mosaico(q) {
  const n = Math.ceil(q - 1e-9), corpos = [], tetos = [], parede = [[0, 0], [L * q, 0], [L * q, A * q], [0, A * q]], teto = [[0, A * q], [L * q, A * q], [L * q / 2, (A + H) * q]];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const p = recorta([[L * i, A * j], [L * (i + 1), A * j], [L * (i + 1), A * (j + 1)], [L * i, A * (j + 1)]], parede); if (p.length > 2 && areaDe(p) > .05) corpos.push({ p, inteiro: areaDe(p) > L * A - .01 }); }
  for (let j = 0; j < n; j++) { const y = A * q + H * j, x0 = L / 2 * j; for (let i = 0; i < n - j; i++) { const x = x0 + L * i; for (const [t, roda] of [[[[x, y], [x + L, y], [x + L / 2, y + H]], false], [[[x + L, y], [x + 1.5 * L, y + H], [x + L / 2, y + H]], true]]) { const p = recorta(t, teto); if (p.length > 2 && areaDe(p) > .05) tetos.push({ p, roda, inteiro: areaDe(p) > L * H / 2 - .01 }); } } }
  return [...corpos.map((c, i) => ({ ...c, i })), ...tetos.map((c, i) => ({ ...c, i, teto: true }))];
}

export default {
  async criar(P, ui) {
    P.fundo('#D9E2FF', '#A9BEFF'); P.chao('#EDF2FF', 11, { a: .5 });
    let r = 1.5, per = false, enche = false, F = null, visto = 0;
    const cel = document.createElement('canvas'); cel.width = cel.height = 64; { const c = cel.getContext('2d'); c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 64, 64); c.strokeStyle = '#B7C8F2'; c.lineWidth = 5; c.strokeRect(0, 0, 64, 64); }
    const tx = new T.CanvasTexture(cel); tx.colorSpace = T.SRGBColorSpace; tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.anisotropy = 8;
    const quadro = P.poe(new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ map: tx, roughness: .8, emissive: '#FFFFFF', emissiveMap: tx, emissiveIntensity: .14 }))), moldura = [0, 1, 2, 3].map(() => P.poe(vara('azul', .16))), cantos = [0, 1, 2, 3].map(() => P.poe(esfera(.16, 'azul', { n: 12 })));
    quadro.receiveShadow = true;
    const info = ui.info('');
    const rot = Array.from({ length: 6 }, () => P.rotulo('', v3(0, 0))), rcord = [0, 1].map(() => P.rotulo('', v3(0, 0), { cls: 'forte' }));

    function casa(s, corTeto = 'coral') {
      const g = grupo(), mk = (pts, c, z, e) => { const m = forma(pts.map(([x, y]) => [x * s, y * s]), e, c, { r: Math.min(.06, .1 * s) }); m.position.z = z; return m; };
      g.add(mk([[0, 0], [L, 0], [L, A], [0, A]], 'creme', 0, .4), mk([[0, A], [L, A], [L / 2, A + H]], corTeto, 0, .46), mk([[.65, 0], [1.55, 0], [1.55, 1.35], [.65, 1.35]], 'azule', .4, .12), mk([[2.3, .7], [3.35, .7], [3.35, 1.6], [2.3, 1.6]], 'azul', .4, .1), em(esfera(.07 * s, 'amarelo', { n: 10 }), 1.35 * s, .65 * s, .55));
      return g;
    }
    /** Marcas dos ângulos: a mesma cor para os que são iguais. */
    function angulos(s) {
      const g = grupo(), k = Math.min(1, .45 + s * .4), setor = (x, y, a0, amp, c) => { const m = forma([[0, 0], ...Array.from({ length: 13 }, (_, i) => [Math.cos((a0 + amp * i / 12) * G) * .55 * k, Math.sin((a0 + amp * i / 12) * G) * .55 * k])], .06, c, { r: .015 }); m.position.set(x * s, y * s, .55); return m; };
      const beta = Math.atan2(H, L / 2) / G;
      for (const x of [0, L]) { const d = x ? -1 : 1, q = .4 * k, m = forma([[0, 0], [q, 0], [q, q], [0, q]].map(([a, b]) => [a * d, b]), .06, 'verde', { r: .015 }); m.position.set(x * s, 0, .55); g.add(m); }
      g.add(setor(0, A, -90, 90 + beta, 'turq'), setor(L, A, 180 - beta, 90 + beta, 'turq'), setor(L / 2, A + H, 180 + beta, 180 - 2 * beta, 'violeta'));
      const t = letreiro('≈106°', { h: .46 * Math.max(.8, Math.min(1.5, s)), fundo: 'branco', frente: true }); t.position.set(L / 2 * s, (A + H) * s - (.95 * k + .1), .75); g.add(t);
      return g;
    }

    function monta(ms = 0) {
      if (F) { F.parar?.(); P.tira(F.g); }
      const g = P.poe(grupo()), total = L + 1.6 + L * r, x0 = -total / 2, xn = x0 + L + 1.6, filas = per ? 1 + Math.ceil(r - 1e-9) : 0, base = per ? .75 + filas * .9 : .9, alto = (A + H) * Math.max(1, r);
      // quadro de quadrículas alinhado com as casas
      const W = Math.ceil(Math.max(total, per ? PER + .4 : 0) + 1.4), Hq = Math.ceil(alto + 1.4), qx = x0 - Math.ceil((W - total) / 2), qy = base - 1;
      quadro.scale.set(W, Hq + (per ? 0 : 0), 1); quadro.position.set(qx + W / 2, qy + Hq / 2, -.45); tx.repeat.set(W, Hq); tx.offset.set((qx - x0) % 1, 0);
      const c = [v3(qx, qy, -.42), v3(qx + W, qy, -.42), v3(qx + W, qy + Hq, -.42), v3(qx, qy + Hq, -.42)]; moldura.forEach((m, i) => m.liga(c[i], c[(i + 1) % 4])); cantos.forEach((m, i) => m.position.copy(c[i]));
      const o = casa(1), n = casa(r); o.position.set(x0, base, 0); n.position.set(xn, base, 0); g.add(o, n);
      const ao = angulos(1), an = angulos(r); ao.position.copy(o.position); an.position.copy(n.position); g.add(ao, an); ao.visible = an.visible = !enche && !per;
      F = { g, o, n, x0, xn, base };
      // etiquetas
      const lado = (i, t, x, y, ve = true) => { rot[i].poe(t); rot[i].onde.set(x, y, .6); rot[i].ve(ve); };
      const lados = !per && !enche;
      lado(0, `${n2(L)} cm`, x0 + L / 2, base - .5, !per); lado(1, `${n2(A)} cm`, x0 - .35, base + A / 2, lados); lado(2, '2,5 cm', x0 + .25, base + A + H * .75, lados);
      lado(3, `${n2(L * r)} cm`, xn + L * r / 2, base - .5, !per); lado(4, `${n2(A * r)} cm`, xn + L * r + .35, base + A * r / 2, lados); lado(5, `${n2(2.5 * r)} cm`, xn + L * r * .82 + .5, base + (A + H * .65) * r + .25, lados);
      rot[0].ve(!per); rot[3].ve(!per);
      // cordel do perímetro e cópias para a área
      if (per) cordel(g, ms); else rcord.forEach(x => x.ve(false));
      if (enche) copias(g, ms);
      const cabeL = Math.max(total + 3, per ? PER + 2 : 0, 11.5), topo = base + alto + .5;
      P.olha({ para: [0, topo / 2 - .1, 0], cabe: [cabeL, topo + .6], az: 0, el: 5, elMin: -2, elMax: 30, azMin: -30, azMax: 30, zoom: [.6, 1.3] }, ms);
      diz();
    }
    function cordel(g, ms) {
      const { x0, xn, base } = F, faz = (s, ox, fila, cor) => {
        const total = PER * s, n = Math.round(total / .5), m = new T.InstancedMesh(vara(cor, .09).geometry, P.mat(cor), n), pts = [...CASA, CASA[0]].map(([x, y]) => [x * s, y * s]), tr = pts.slice(1).map((b, i) => [pts[i], b, Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1])]);
        const contorno = d => { for (const [a, b, l] of tr) { if (d <= l + 1e-6) return [ox + a[0] + (b[0] - a[0]) * d / l, base + a[1] + (b[1] - a[1]) * d / l, .66]; d -= l; } return [ox, base, .66]; };
        const aux = new T.Object3D(), up = v3(0, 1, 0), a = v3(0, 0), b = v3(0, 0), d = v3(0, 0);
        m.poe = k => { for (let i = 0; i < n; i++) { const s0 = i * total / n, s1 = (i + 1) * total / n, f = Math.floor((s0 + s1) / 2 / PER), y = base - 1.55 - (fila + f) * .9; for (const [v, sd] of [[a, s0], [b, s1]]) { const c = contorno(sd); v.set(c[0] + (-PER / 2 + sd - f * PER - c[0]) * k, c[1] + (y - c[1]) * k, c[2]); } d.subVectors(b, a); const l = d.length(); aux.position.copy(a); aux.scale.set(.09, l * 1.04, .09); aux.quaternion.setFromUnitVectors(up, d.divideScalar(l)); aux.updateMatrix(); m.setMatrixAt(i, aux.matrix); } m.instanceMatrix.needsUpdate = true; };
        m.castShadow = true; m.frustumCulled = false; g.add(m); return m;
      };
      const a = faz(1, x0, 0, 'laranja'), b = faz(r, xn, 1, 'coral'), filas = Math.ceil(r - 1e-9);
      rcord[0].poe(`${PER} cm`); rcord[0].onde.set(0, base - 1.55, .7); rcord[0].ve(false); rcord[1].poe(`${n2(PER * r)} cm`); rcord[1].onde.set(r < 1 ? -PER / 2 + PER * r / 2 : -PER / 4, base - 1.55 - (1 + (filas - 1) / 2) * .9, .7); rcord[1].ve(false);
      const fim = () => { rcord.forEach(x => x.ve(true)); };
      if (ms) { a.poe(0); b.poe(0); const eu = F; P.anima(ms + 900, k => { if (eu !== F) return; const q = Math.max(0, (k * (ms + 900) - ms * .5) / (ms * .5 + 900)); a.poe(q); b.poe(q); if (k >= 1) fim(); }, 'linear'); } else { a.poe(1); b.poe(1); fim(); }
    }
    function copias(g, ms) {
      const { x0, xn, base } = F, grande = Math.max(r, 1), peq = Math.min(r, 1), q = grande / peq, emNova = r >= 1, ox = emNova ? xn : x0, de = emNova ? x0 : xn, lista = mosaico(q);
      lista.forEach((c, j) => {
        const p = c.p.map(([x, y]) => [x * peq, y * peq]), cx = p.reduce((s, v) => s + v[0], 0) / p.length, cy = p.reduce((s, v) => s + v[1], 0) / p.length, m = forma(p.map(([x, y]) => [(x - cx) * .965, (y - cy) * .965]), .2, CORES[c.i % CORES.length], { r: .03 }), fim = v3(ox + cx, base + cy, .62 + (c.inteiro ? 0 : -.08));
        m.position.copy(fim); g.add(m);
        if (ms) { const ini = v3(de + L * peq / 2, base + (c.teto ? A + H / 3 : A / 2) * peq, 1); m.position.copy(ini); const eu = F, d = 260 + j * Math.min(130, 1500 / lista.length); P.anima(d + 420, k => { if (eu !== F) return; const u = Math.max(0, (k * (d + 420) - d) / 420), s = u * u * (3 - 2 * u); m.visible = u > 0; m.position.lerpVectors(ini, fim, s); m.position.z += Math.sin(Math.PI * s) * 1.2; if (c.roda) m.rotation.z = Math.PI * (s - 1); if (u > 0 && u < .1) P.som('pop'); }, 'linear'); }
      });
    }
    function diz() {
      const q = r >= 1 ? r * r : 1 / (r * r);
      if (enche) info.poe(r === 1 ? `Área: ${AREA} cm² nas duas. Razão 1: são **iguais**.` : r > 1 ? `Área: ${AREA} cm² → **${n2(AREA * r * r)} cm²**. Cabem **${n2(q)}** casas iniciais: ${n2(r)} × ${n2(r)}.` : `Área: ${AREA} cm² → **${n2(AREA * r * r)} cm²**. Na inicial cabem **${n2(q)}** das novas.`);
      else if (per) info.poe(`Perímetro: ${PER} cm → **${n2(PER * r)} cm**. Multiplicou-se por **${n2(r)}**, como cada lado.`);
      else info.poe(`Razão **${n2(r)}**: ${r > 1 ? 'ampliação' : r < 1 ? 'redução' : 'figuras iguais'}. Cada lado × ${n2(r)}, os ângulos **não mudam**.`);
    }
    const bot = () => { bPer.classList.toggle('on', per); bEnc.classList.toggle('on', enche); };
    const razao = v => { r = v; rg.poe(v); visto = 0; monta(350); };
    const modo = m => { per = m === 'per' && !per; enche = m === 'area' && !enche; bot(); monta(700); };
    const rg = ui.regua({ t: 'Razão', min: .5, max: 3, passo: .5, valor: r, fmt: n2, f: v => { r = v; monta(300); } });
    const [bPer, bEnc] = ui.botoes([{ t: 'Perímetro', i: 'regua', f: () => modo('per') }, { t: 'Encher de casas', i: 'lados', f: () => modo('area') }]).lista;
    const poe = v => { per = enche = false; bot(); r = v; rg.poe(v); monta(300); };
    monta();

    return { poe, razao, modo, desafios: [
      { texto: 'Amplia a casa com razão **2** e estica o cordel do **perímetro**.', prepara: () => poe(1), feito: () => r === 2 && per, resolve: () => { razao(2); if (!per) modo('per'); }, depois: 'Cada lado fica × 2 e o perímetro também: 13 cm → **26 cm**. Os ângulos ficam iguais.' },
      { texto: 'Agora razão **3**. **Enche** a casa nova: quantas casas iniciais cabem lá dentro?', prepara: () => poe(2), feito: () => r === 3 && enche, resolve: () => { razao(3); if (!enche) modo('area'); }, depois: 'Cabem **9** = 3 × 3. O perímetro cresce 3 vezes, mas a área cresce 3² vezes: a largura e a altura triplicam.' },
      { texto: 'Faz uma **redução**: a casa nova tem de ter a base com **2 cm**.', prepara: () => poe(2), feito: () => r === .5, resolve: () => razao(.5), depois: '2 : 4 = **0,5**. Uma razão menor do que 1 é uma redução: os lados ficam a metade e a área fica × 0,25.' },
      { texto: 'Somas 2 cm à base e à parede: ficam **6 cm** e **4 cm**. A casa nova é semelhante à inicial?', pergunta: true, ops: ['Sim, cresceu tudo o mesmo', 'Não: 6 : 4 = 1,5 e 4 : 2 = 2', 'Sim, porque os cantos continuam retos'], certa: 1, prepara: () => poe(1.5), depois: 'Somar não amplia. Numa semelhança, todos os lados se **multiplicam** pela mesma razão.' },
    ] };
  },
};
