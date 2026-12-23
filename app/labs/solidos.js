// Sólidos: rodar, contar faces, arestas e vértices, fazer rolar e abrir pelas dobradiças até à planificação.
import { T } from '../tres/motor.js';
import { em, grupo, esfera, cilindro, toro, forma, mat } from '../tres/pecas3.js';
import { limita } from '../nucleo/util.js';

const V3 = (x, y, z) => new T.Vector3(x, y, z), C6 = ['azul', 'coral', 'amarelo', 'verde', 'violeta', 'laranja'];
/** Poliedros: vértices e faces; a primeira face é o chão e pai[i] diz em que face a face i tem a dobradiça. */
const caixaP = (l, a, p) => ({ v: [[-l / 2, 0, -p / 2], [l / 2, 0, -p / 2], [l / 2, 0, p / 2], [-l / 2, 0, p / 2], [-l / 2, a, -p / 2], [l / 2, a, -p / 2], [l / 2, a, p / 2], [-l / 2, a, p / 2]], f: [[0, 1, 2, 3], [3, 2, 6, 7], [2, 1, 5, 6], [1, 0, 4, 5], [0, 3, 7, 4], [4, 5, 6, 7]], pai: [-1, 0, 0, 0, 0, 3], c: C6 });
const tri = (() => { const s = 1.8, h = s * Math.sqrt(3) / 2, b = [[-s / 2, h / 3], [s / 2, h / 3], [0, -2 * h / 3]], a = 1.65; return { v: [...b.map(([x, z]) => [x, 0, z]), ...b.map(([x, z]) => [x, a, z])], f: [[0, 1, 2], [0, 1, 4, 3], [1, 2, 5, 4], [2, 0, 3, 5], [3, 4, 5]], pai: [-1, 0, 0, 0, 1], c: ['verde', 'turq', 'coral', 'violeta', 'amarelo'] }; })();
const pir = { v: [[-.9, 0, -.9], [.9, 0, -.9], [.9, 0, .9], [-.9, 0, .9], [0, 1.75, 0]], f: [[0, 1, 2, 3], [3, 2, 4], [2, 1, 4], [1, 0, 4], [0, 3, 4]], pai: [-1, 0, 0, 0, 0], c: ['amarelo', 'violeta', 'azul', 'coral', 'verde'] };

const S = {
  cubo: { n: 'Cubo', p: caixaP(1.5, 1.5, 1.5), de: 'O cubo', faces: 6 },
  paralelepipedo: { n: 'Paralelepípedo', p: caixaP(2.1, 1.15, 1.25), de: 'O paralelepípedo' },
  prisma: { n: 'Prisma', p: tri, de: 'Este prisma' },
  piramide: { n: 'Pirâmide', p: pir, de: 'Esta pirâmide' },
  cilindro: { n: 'Cilindro', de: 'O cilindro', R: .8, H: 1.7 },
  cone: { n: 'Cone', de: 'O cone', R: .9, H: 1.75 },
  esfera: { n: 'Esfera', de: 'A esfera', R: .95 },
};

/** Superfície que se desenrola: f(a, b, k) dá o ponto; refaz(k) atualiza. */
function folha(f, na, nb, c) {
  const g = new T.BufferGeometry(), pos = new Float32Array((na + 1) * (nb + 1) * 3), ind = [];
  for (let j = 0; j < nb; j++) for (let i = 0; i < na; i++) { const p = j * (na + 1) + i; ind.push(p, p + 1, p + na + 2, p, p + na + 2, p + na + 1); }
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(ind);
  const m = new T.Mesh(g, mat(c, { duplo: true, unico: true })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
  m.refaz = k => { let min = 0; for (let j = 0; j <= nb; j++) for (let i = 0; i <= na; i++) { const p = f(i / na, j / nb, k), q = (j * (na + 1) + i) * 3; pos[q] = p.x; pos[q + 1] = p.y; pos[q + 2] = p.z; min = Math.min(min, p.y); } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); g.computeBoundingBox(); return -min; };
  return m;
}
const tomba = (p, R, a) => { const z = p.z + R, y = p.y; p.z = -R + z * Math.cos(a) - y * Math.sin(a); p.y = z * Math.sin(a) + y * Math.cos(a); return p; };

export default {
  async criar(P, ui) {
    P.fundo('#DCE8FF', '#B9CFFF'); P.chao('branco', 6.4, { a: .4 }); P.olha({ para: [0, .7, 0], cabe: [3.6, 3.6], az: 28, el: 26, elMin: 6, elMax: 86 });
    let nome = 'cubo', k = 0, obj = null, vez = 0, contado = {}, anim = 0, faz = null;
    const info = ui.info(''), num = P.rotulo('', V3(0, 0, 0), { cls: 'forte' }).ve(false);

    // ——— construir ———
    function poliedro({ p }) {
      const v = p.v.map(x => V3(...x)), centro = v.reduce((a, b) => a.add(b), V3(0, 0, 0)).divideScalar(v.length), corpo = new T.Group(), faces = [], arestas = [], verts = [];
      p.f.forEach((ids, i) => {
        const q = ids.map(j => v[j]), c = q.reduce((a, b) => a.add(b), V3(0, 0, 0)).divideScalar(q.length); let n = q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])).normalize(); if (n.dot(c.clone().sub(centro)) < 0) { q.reverse(); n.negate(); }
        const u = q[1].clone().sub(q[0]).normalize(), w = n.clone().cross(u), t = .055, m = forma(q.map(x => { const d = x.clone().sub(q[0]); return [d.dot(u), d.dot(w)]; }), t, p.c[i], { r: .018, unico: true });
        m.matrixAutoUpdate = false; m.matrix.makeBasis(u, w, n).setPosition(q[0].clone().addScaledVector(n, -t)); const g = grupo(m); g.matrixAutoUpdate = false; corpo.add(g); faces.push({ g, m, n, c, ids, pai: p.pai[i], cor: p.c[i] });
      });
      faces.forEach((f, i) => f.ids.forEach((a, j) => { const b = f.ids[(j + 1) % f.ids.length], chave = [a, b].sort().join(); if (!arestas.some(x => x.chave === chave)) { const d = v[b].clone().sub(v[a]), e = new T.Mesh(new T.CylinderGeometry(1, 1, d.length(), 10), mat('branco', { unico: true })); e.position.copy(v[a]).addScaledVector(d, .5); e.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); e.scale.set(.022, 1, .022); e.castShadow = true; f.g.add(e); arestas.push({ chave, e, face: i, meio: e.position }); } }));
      v.forEach((p0, j) => { const f = faces.findIndex(x => x.ids.includes(j)), e = em(esfera(.1, 'coral', { n: 16 }), p0.x, p0.y, p0.z); e.visible = false; faces[f].g.add(e); verts.push({ e, meio: p0, face: f }); });
      const M = k => { const r = []; const faz = i => { if (r[i]) return r[i]; const f = faces[i]; if (f.pai < 0) return (r[i] = new T.Matrix4()); const pf = faces[f.pai], [a, b] = f.ids.filter(x => pf.ids.includes(x)), eixo = f.n.clone().cross(pf.n).normalize(), R = new T.Matrix4().makeTranslation(v[a]).multiply(new T.Matrix4().makeRotationAxis(eixo, f.n.angleTo(pf.n) * k)).multiply(new T.Matrix4().makeTranslation(v[a].clone().negate())); return (r[i] = faz(f.pai).clone().multiply(R)); }; faces.forEach((_, i) => faz(i)); return r; };
      const abre = k => { const m = M(k); faces.forEach((f, i) => { f.g.matrix.copy(m[i]); f.g.matrixWorldNeedsUpdate = true; }); };
      const planta = () => { const m = M(1), b = new T.Box3(); faces.forEach((f, i) => f.ids.forEach(j => b.expandByPoint(v[j].clone().applyMatrix4(m[i])))); return b; };
      return { corpo, faces, arestas, verts, abre, planta, alt: Math.max(...v.map(x => x.y)), meiaL: Math.max(...v.map(x => x.x)), poli: true };
    }
    function cilindroO({ R, H }) {
      const corpo = new T.Group(), baixo = em(cilindro(R, .05, 'verde', { bis: .02, n: 64, unico: true }), 0, 0, 0), topo = cilindro(R, .05, 'amarelo', { bis: .02, n: 64, unico: true }), tp = grupo(em(topo, 0, -.05, 0)); tp.matrixAutoUpdate = false;
      const lado = folha((a, b, u) => { const s = (a - .5) * 2 * Math.PI * R, c = (1 - u) / R, x = c > 1e-4 ? Math.sin(c * s) / c : s, z = -R + (c > 1e-4 ? (1 - Math.cos(c * s)) / c : 0); return tomba(V3(x, b * H, z), R, u * Math.PI / 2); }, 72, 1, 'azul'); corpo.add(baixo, lado, tp);
      const abre = u => { lado.position.y = lado.refaz(u) + .025 * u; const b = u * Math.PI / 2, ex = V3(1, 0, 0), ey = V3(0, Math.cos(2 * b), -Math.sin(2 * b)), ez = V3(0, Math.sin(2 * b), Math.cos(2 * b)), o = tomba(V3(0, H, -R), R, b), c = o.clone().addScaledVector(ez, R); c.y += .05 * u * u; tp.matrix.makeBasis(ex, ey, ez).setPosition(c); tp.matrixWorldNeedsUpdate = true; };
      return { corpo, faces: [{ m: baixo, c: V3(0, .05, 0), cor: 'verde' }, { m: topo, c: V3(0, H, 0), cor: 'amarelo' }], curva: { m: lado, cor: 'azul' }, arestas: [], verts: [], abre, planta: () => new T.Box3(V3(-Math.PI * R, 0, -R - H - 2 * R), V3(Math.PI * R, 0, R)), alt: H, R, H };
    }
    function coneO({ R, H }) {
      const L = Math.hypot(R, H), corpo = new T.Group(), g = V3(0, H / L, R / L), n = V3(0, R / L, -H / L), P0 = V3(0, 0, -R), A = P0.clone().addScaledVector(g, L), baixo = cilindro(R, .05, 'amarelo', { bis: .02, n: 64, unico: true });
      const lado = folha((a, b, u) => { const sg = R / L + (1 - R / L) * u, gm = Math.asin(Math.min(1, sg)), psi = (a - .5) * 2 * Math.PI * (R / L) / sg, r = b * L, eixo = g.clone().multiplyScalar(-Math.cos(gm)).addScaledVector(n, -Math.sin(gm)), p = g.clone().multiplyScalar(-Math.sin(gm)).addScaledVector(n, Math.cos(gm)); const q = A.clone().addScaledVector(eixo, r * Math.cos(gm)).addScaledVector(p, r * Math.sin(gm) * Math.cos(psi)); q.x += r * Math.sin(gm) * Math.sin(psi); return tomba(q, R, u * (Math.PI - Math.atan2(H, R))); }, 72, 16, 'coral'); corpo.add(baixo, lado);
      const bico = esfera(.1, 'coral', { n: 16 }); bico.visible = false; corpo.add(bico);
      return { corpo, faces: [{ m: baixo, c: V3(0, .05, 0), cor: 'amarelo' }], curva: { m: lado, cor: 'coral' }, arestas: [], verts: [{ e: bico, meio: V3(0, H, 0) }], abre: u => { lado.position.y = lado.refaz(u) + .025 * u; }, planta: () => new T.Box3(V3(-L, 0, -R - L), V3(L, 0, R)), alt: H, R, H };
    }
    function esferaO({ R }) { const corpo = grupo(em(esfera(R, 'amarelo', { n: 48 }), 0, R, 0), em(toro(R, .045, 'laranja', { n: 64 }), 0, R, 0, { rot: [70, 0, 20] })); return { corpo, faces: [], arestas: [], verts: [], abre() {}, alt: 2 * R, R }; }

    // ——— câmara: abre-se e olha-se mais de cima ———
    function enquadra(ms = 0) {
      if (!k || !obj.planta) return P.olha({ para: [0, obj.alt * .46, 0], cabe: [3.4, 3.2], el: 26, ...(ms ? { az: 28 } : {}) }, ms);
      const b = obj.planta(), c = b.getCenter(V3()), t = b.getSize(V3()), m = x => x * k;
      P.olha({ para: [m(c.x), obj.alt * .46 * (1 - k), m(c.z)], cabe: [3.4 + (t.x + .7 - 3.4) * k + (obj.curva ? Math.sin(Math.PI * k) * 1.2 : 0), 3.2 + (t.z + .8 - 3.2) * k + Math.sin(Math.PI * k) * .8], el: 26 + 52 * k, az: 28 * (1 - k) }, ms || 1);
    }
    function limpaContagem() {
      vez++; num.ve(false); faz?.poe(''); if (!obj) return;
      for (const f of obj.faces) { const m = f.m.material; m.color.set(P.cor(f.cor)); m.opacity = 1; m.transparent = false; m.depthWrite = true; m.needsUpdate = true; }
      if (obj.curva) { const m = obj.curva.m.material; m.color.set(P.cor(obj.curva.cor)); m.opacity = 1; m.transparent = false; m.depthWrite = true; m.needsUpdate = true; }
      for (const a of obj.arestas) { a.e.material.color.set('#ffffff'); a.e.scale.set(.022, 1, .022); }
      for (const v of obj.verts) v.e.visible = false;
    }
    const nomeS = () => { const s = S[nome]; return s.p ? `**${s.n}**: é um poliedro.` : `**${s.n}**: tem uma parte curva. Não é poliedro.`; };
    const diz = () => info.poe(nomeS() + (nome === 'esfera' ? ' Não se abre.' : ''));
    function abre(v) { k = nome === 'esfera' ? 0 : v; obj.abre(k); obj.corpo.position.set(0, 0, 0); }
    function mudaK(v, daRegua) {
      limpaContagem(); para(); if (nome === 'esfera') { regua.poe(0); info.poe('A esfera é toda curva: **não se pode abrir** numa planificação.'); return; }
      abre(v); if (!daRegua) regua.poe(Math.round(v * 100)); enquadra(daRegua ? 0 : 500); info.poe(k > .99 ? nome === 'cubo' ? 'Planificação do cubo: **6 quadrados**.' : nome === 'cilindro' ? 'Planificação: **2 círculos e 1 retângulo**.' : nome === 'cone' ? 'Planificação: **1 círculo** e um leque.' : nome === 'paralelepipedo' ? 'Planificação: **6 retângulos**, iguais dois a dois.' : nome === 'prisma' ? 'Planificação: **2 triângulos e 3 retângulos**.' : 'Planificação: **1 quadrado e 4 triângulos**.' : nomeS());
    }
    function escolhe(n) {
      limpaContagem(); para(); if (obj) P.tira(obj.corpo); nome = n; k = 0; const s = S[n]; obj = s.p ? poliedro(s) : n === 'cilindro' ? cilindroO(s) : n === 'cone' ? coneO(s) : esferaO(s); obj.abre(0); P.poe(obj.corpo); P.nasce(obj.corpo, 420); escolha.poe(n); regua.poe(0); enquadra(400); diz();
    }

    // ——— contar ———
    const palavra = { faces: ['face', 'faces'], arestas: ['aresta', 'arestas'], vertices: ['vértice', 'vértices'] };
    async function conta(q, passo = 520) {
      limpaContagem(); faz.poe(q); para(); if (k) { regua.poe(0); abre(0); enquadra(400); } const eu = vez, s = S[nome];
      const lista = q === 'faces' ? obj.faces : q === 'arestas' ? obj.arestas : obj.verts;
      const apaga = m => { m.color.set('#EAF1FF'); m.transparent = true; m.opacity = .32; m.depthWrite = false; m.needsUpdate = true; };
      obj.faces.forEach(f => apaga(f.m.material)); if (obj.curva) apaga(obj.curva.m.material);
      for (let i = 0; i < lista.length; i++) {
        await P.anima(i ? passo : 250, () => {}); if (eu !== vez) return false; const x = lista[i]; let onde;
        if (q === 'faces') { const m = x.m.material; m.color.set(P.cor(x.cor)); m.opacity = 1; m.transparent = false; m.depthWrite = true; m.needsUpdate = true; onde = x.c; }
        else if (q === 'arestas') { x.e.material.color.set(P.cor('tinta')); x.e.scale.set(.055, 1, .055); onde = x.meio; }
        else { x.e.visible = true; onde = x.meio; }
        num.onde.copy(onde); num.poe(`**${i + 1}**`).ve(true); P.som('pop'); info.poe(`${palavra[q][1][0].toUpperCase() + palavra[q][1].slice(1)}: **${i + 1}**`);
      }
      await P.anima(500, () => {}); if (eu !== vez) return false; num.ve(false); const n = lista.length, tem = `${n} ${palavra[q][n === 1 ? 0 : 1]}`;
      if (obj.curva && q === 'faces') { const m = obj.curva.m.material; m.color.set(P.cor(obj.curva.cor)); m.opacity = .75; m.needsUpdate = true; }
      info.poe(nome === 'esfera' ? 'A esfera é toda curva: **não tem faces, arestas nem vértices**.' : obj.curva ? q === 'faces' ? `${s.de} tem **${n} ${n === 1 ? 'face plana' : 'faces planas'}** e 1 superfície curva.` : q === 'arestas' ? `${s.de} **não tem arestas**: só bordas curvas.` : nome === 'cone' ? 'O cone tem **1 vértice**: o bico.' : 'O cilindro **não tem vértices**.' : `${s.de} tem **${tem}**.`);
      contado[nome + q] = true; return true;
    }

    // ——— rolar ———
    let desliga = null;
    function para() { anim++; if (desliga) { desliga(); desliga = null; } if (obj) { obj.corpo.quaternion.identity(); obj.corpo.position.set(0, 0, 0); } }
    function rolar() {
      limpaContagem(); faz.poe('rolar'); para(); if (k) { regua.poe(0); abre(0); } const o = obj, c = o.corpo, eu = anim, R = o.R, Z = V3(0, 0, 1), X = V3(1, 0, 0);
      P.olha({ para: [0, o.alt * .4, 0], cabe: nome === 'cone' ? [4.6, 3.6] : [5, 3.4], el: 30, az: 8 }, 500); info.poe(o.poli ? `**Não rola**: só tem faces planas.` : `**Rola**: tem uma superfície curva.`);
      const qa = new T.Quaternion(), qb = new T.Quaternion(), centro = V3(0, o.alt / 2, 0); let t = 0;
      const poeQ = (q, onde) => { c.quaternion.copy(q); c.position.copy(onde).sub(centro.clone().applyQuaternion(q)); };
      desliga = P.cada(dt => {
        if (eu !== anim) return; t += dt; const d = 3.6;
        if (o.poli) { const a = t < 2.4 ? Math.abs(Math.sin(t * Math.PI / .8)) * .38 * (1 - t / 3.2) : 0, e = V3(o.meiaL, 0, 0); c.quaternion.setFromAxisAngle(Z, -a); c.position.copy(e).sub(e.clone().applyQuaternion(c.quaternion)); }
        else if (nome === 'cone') { const gm = Math.asin(R / Math.hypot(R, o.H)), deita = limita(t / .6, 0, 1) - limita((t - 4.4) / .6, 0, 1), fi = limita((t - .6) / 3.8, 0, 1) * Math.PI * 2, eixo = V3(Math.cos(gm) * Math.cos(fi), Math.sin(gm), Math.cos(gm) * Math.sin(fi)); qa.setFromUnitVectors(V3(0, -1, 0), eixo); qb.setFromAxisAngle(V3(0, -1, 0), fi / Math.sin(gm)); qa.multiply(qb); const q = new T.Quaternion().slerp(qa, deita), apice = V3(0, o.H, 0).lerp(V3(0, .02, 0), deita); c.quaternion.copy(q); c.position.copy(apice).sub(V3(0, o.H, 0).applyQuaternion(q)); }
        else { const deita = nome === 'esfera' ? 0 : limita(t / .5, 0, 1) - limita((t - .5 - d) / .5, 0, 1), u = limita((t - (nome === 'esfera' ? 0 : .5)) / d, 0, 1), x = Math.sin(u * Math.PI * 2) * 1.35; qa.setFromAxisAngle(X, deita * Math.PI / 2); qb.setFromAxisAngle(Z, -x / R); poeQ(qb.multiply(qa), V3(x, centro.y + (R - centro.y) * deita, 0)); }
        if (t > (o.poli ? 2.6 : 5.2)) { para(); enquadra(500); }
      });
    }

    const escolha = ui.escolha({ t: '', ops: Object.entries(S).map(([id, s]) => [id, s.n]), valor: 'cubo', f: escolhe });
    faz = ui.escolha({ t: '', ops: [['faces', 'Faces'], ['arestas', 'Arestas'], ['vertices', 'Vértices'], ['rolar', 'Rolar']], valor: '', f: id => id === 'rolar' ? rolar() : conta(id) });
    const regua = ui.regua({ t: 'Abrir', min: 0, max: 100, valor: 0, f: v => mudaK(v / 100, true), fmt: v => v === 0 ? 'fechado' : v === 100 ? 'aberto' : 'a abrir' });
    escolhe('cubo'); let tam = '';
    P.cada(() => { const t = P.tamanho.w + 'x' + P.tamanho.h; if (t !== tam) { tam = t; enquadra(); } });
    const abreTudo = async () => { const eu = ++vez; await P.anima(900, x => { if (eu === vez) { abre(x); regua.poe(Math.round(x * 100)); enquadra(); } }); mudaK(1); };
    return {
      escolhe, mudaK, conta, rolar, abreTudo,
      desafios: [
        { texto: 'Abre o **cubo** todo com a régua. Vê onde estava cada face.', prepara: () => escolhe('cubo'), feito: () => nome === 'cubo' && k > .99, resolve: abreTudo, depois: 'São **6 quadrados**: é a planificação do cubo. Cada cor é uma face.' },
        { texto: 'Quantas **arestas** tem o cubo? Toca em «Arestas» e conta.', prepara: () => { contado = {}; escolhe('cubo'); }, feito: () => !!contado.cuboarestas, resolve: () => conta('arestas', 100), depois: 'São **12 arestas**: 4 em cima, 4 em baixo e 4 de pé.' },
        { texto: 'Qual destes sólidos **rola**?', pergunta: true, ops: ['o cubo', 'a pirâmide', 'o cilindro'], certa: 2, prepara: () => escolhe('paralelepipedo'), depois: 'O **cilindro** rola porque tem uma superfície curva. Experimenta o botão «Rolar».' },
        { texto: 'Escolhe tu: um sólido com **5 faces**. Abre-o todo.', prepara: () => escolhe('cubo'), feito: () => (nome === 'prisma' || nome === 'piramide') && k > .99, resolve: async () => { escolhe('piramide'); await abreTudo(); }, depois: 'Há dois aqui: a **pirâmide** de base quadrada e o **prisma** triangular têm 5 faces.' },
      ],
    };
  },
};
