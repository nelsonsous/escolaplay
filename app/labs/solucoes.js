// Dois gobelés com água: junta sulfato de cobre (azul) ou água e vê a concentração. A cor depende só de c.
import { T } from '../tres/motor.js';
import { grupo, em, caixa, esfera, cilindro, toro, torno, tubo, mat, vidro } from '../tres/pecas3.js';
import { jorro } from '../tres/jorro.js';
import { num } from '../nucleo/util.js';
import { gobele, quadro, escreve, redondo } from './pecas-fq.js';

const SAT = 300, COLHER = 5, AGUA = 50, VMAX = 500, R = .84, ALTO = 2.05;
const n = v => num(Math.round(v * 100) / 100), conc = c => Math.min(c.m / c.V * 1000, SAT), forte = c => 1 - Math.exp(-c / 95);
const CLARO = new T.Color('#CFEFFF'), MEIO = new T.Color('#3D9BFF'), ESCURO = new T.Color('#14309E');
const corDe = c => { const k = forte(c); return k < .5 ? CLARO.clone().lerp(MEIO, k * 2) : MEIO.clone().lerp(ESCURO, (k - .5) * 2); };

export default {
  async criar(P, ui) {
    P.fundo('#BBA6FF', '#EFE9FF'); P.chao('#D5C8FF', 3.1);
    P.olha({ para: [0, 1.42, 0], cabe: [4.25, 4.6], az: 0, el: 23, elMin: 8, elMax: 50, azMin: -30, azMax: 30 });
    await document.fonts?.load?.('800 40px Grand').catch(() => {});
    const copos = ['A', 'B'].map((id, i) => {
      const x = i ? 1.02 : -1.02, g = gobele(R, ALTO, { marcas: 5 }); g.position.set(x, 0, .15); P.poe(g);
      const marcas = quadro(.6, ALTO, (c, w, h) => { for (let k = 1; k <= 5; k++) escreve(c, `${k * 100}`, w * .5, h * (1 - (.05 + ALTO * .86 * k / 5) / ALTO), 30, 'rgba(23,50,77,.75)'); }, { px: 160 }); marcas.position.set(-.34, ALTO / 2, R + .02); marcas.renderOrder = 6; g.add(marcas);
      const nome = quadro(.6, .46, (c, w, h) => { c.fillStyle = '#fff'; redondo(c, 3, 3, w - 6, h - 6, 30); escreve(c, id, w / 2, h / 2 + 4, h * .72, '#6B3FE0'); }); nome.position.set(x, .26, 1.3); nome.rotation.x = -.2; P.poe(nome);
      const fundo = new T.InstancedMesh(new T.IcosahedronGeometry(.075, 0), mat('#1F55C9', { rug: .3 }), 60), M = new T.Matrix4(), q = new T.Quaternion(); for (let k = 0; k < 60; k++) { const a = k * 2.4, r = R * .82 * Math.sqrt((k + .5) / 60); q.setFromEuler(new T.Euler(k, k * 2, k * 3)); M.compose(new T.Vector3(Math.cos(a) * r, .1 + .035 * (k % 3) * (1 - r / R), Math.sin(a) * r), q, new T.Vector3(1, 1, 1)); fundo.setMatrixAt(k, M); } fundo.count = 0; g.add(fundo);
      return { id, x, g, fundo, m: 0, V: 100, cv: 0, rot: P.rotulo('', new T.Vector3(x, ALTO + .3, .15), { cls: 'forte' }) };
    });
    const anel = new T.Mesh(new T.TorusGeometry(R + .13, .045, 10, 72), new T.MeshBasicMaterial({ color: '#FFCB3C' })); anel.rotation.x = -Math.PI / 2; anel.position.set(0, .03, .15); P.poe(anel);
    // frasco do soluto e jarro de água, atrás
    const pote = grupo(cilindro(.36, .62, vidro('gelo', .3)), em(cilindro(.39, .14, 'violeta'), 0, .62, 0)); for (let k = 0; k < 40; k++) pote.add(em(caixa(.13, .13, .13, '#2E6BEA', { r: .02 }), Math.sin(k * 2.4) * .22 * Math.sqrt(k % 7 / 7), .08 + k * .0095, Math.cos(k * 2.4) * .22 * Math.sqrt(k % 7 / 7), { rot: [k * 31, k * 47, 0] })); P.poe(em(pote, 0, 0, -1.55, { esc: 1.45 }));
    // colher
    const metal = mat('#C7CFDB', { metal: .85, rug: .28 }), colher = grupo(torno([[0, 0], [.16, .02], [.24, .09], [.26, .15], [.235, .15], [.19, .09], [0, .06]], metal, { suave: false, duplo: true }), tubo([[.22, .13, 0], [.55, .22, 0], [1.05, .3, 0]], .04, metal)); for (let k = 0; k < 9; k++) colher.add(em(caixa(.09, .09, .09, '#2E6BEA', { r: .015 }), Math.sin(k * 2.4) * .11 * Math.sqrt(k / 9), .12 + (k < 3 ? .06 : 0), Math.cos(k * 2.4) * .11 * Math.sqrt(k / 9), { rot: [k * 40, k * 25, 0] })); colher.visible = false; P.poe(colher);
    // jarro
    const jarro = grupo(torno([[0, 0], [.3, 0], [.36, .08], [.36, .58], [.3, .68], [.36, .76]], vidro('gelo', .3), { suave: false }), cilindro(.33, .42, mat('#9ADCF8', { alfa: .75 })), em(toro(.19, .045, 'violeta', { arco: 200 }), .37, .4, 0, { rot: [0, 0, -100] })); jarro.children[1].position.y = .03; P.poe(jarro); jarro.scale.setScalar(1.25); const CASA = new T.Vector3(1.45, 0, -1.7); jarro.position.copy(CASA);
    const fio = new T.Mesh(new T.CylinderGeometry(.05, .065, 1, 12), mat('#8FD4FA', { alfa: .8 })); fio.visible = false; fio.renderOrder = 2; P.poe(fio);
    const vareta = em(cilindro(.035, 2.5, vidro('gelo', .55)), 0, 0, 0); vareta.visible = false; vareta.renderOrder = 2; P.poe(vareta);
    const graos = jorro(P, { n: 60, geo: new T.BoxGeometry(.085, .085, .085), c: '#2E6BEA', taxa: 0, nasce: p => { const c = graos.copo; Object.assign(p, { x: c.x + (Math.random() - .5) * .25, y: ALTO + .5 + Math.random() * .25, z: .15 + (Math.random() - .5) * .25, vx: (Math.random() - .5) * .3, vz: (Math.random() - .5) * .3, vy: -.3, g: -3, vida: 1.5, s: .7 + Math.random() * .6 }); }, passo: (p, dt) => { const s = graos.copo.g.topo(); if (p.y < s) { p.vy *= .02 ** dt; p.vy = Math.max(p.vy, -.35); p.g = -.3; p.s *= .18 ** dt; if (p.y < .1) { p.y = .1; p.vy = 0; p.g = 0; } } }, escala: k => 1 - Math.max(0, k - .75) * 4 });
    // ——— estado ———
    let sel = 0, ocupado = false, juntou = false, gota = 0;
    const info = ui.info(''); info.firstChild.style.whiteSpace = 'pre-line';
    const pinta = c => { const k = forte(c.cv); c.g.pinta(corDe(c.cv), .42 + .52 * k); };
    const diz = () => {
      const c = copos[sel], sat = c.m / c.V * 1000 > SAT + .01, dm = n(c.V / 1000), md = sat ? n(SAT * c.V / 1000) : n(c.m);
      info.poe(sat ? `**Copo ${c.id}: saturado.** Dissolvidos ${md} g, o resto fica no fundo.\nc = ${md} : ${dm} = **${n(conc(c))} g/dm³**` : `**Copo ${c.id}**: ${n(c.m)} g em ${c.V} mL = ${dm} dm³\nc = ${n(c.m)} : ${dm} = **${n(conc(c))} g/dm³**`);
      for (const q of copos) q.rot.poe(`${n(conc(q))} g/dm³`);
    };
    const assenta = c => { c.g.enche(c.V / VMAX); c.cv = conc(c); c.fundo.count = Math.min(60, Math.max(0, Math.ceil((c.m - SAT * c.V / 1000) * 1.6))); pinta(c); };
    const escolhe = i => { sel = i; anel.position.x = copos[i].x; copo.poe(i); diz(); };
    const poe = (i, m, V) => { Object.assign(copos[i], { m, V }); assenta(copos[i]); diz(); };
    const mistura = async (c, ms) => { const a = c.cv, b = conc(c), na = c.fundo.count, nb = Math.min(60, Math.max(0, Math.ceil((c.m - SAT * c.V / 1000) * 1.6))); vareta.visible = true; await P.anima(ms, k => { const w = k * Math.PI * 6; vareta.position.set(c.x + Math.cos(w) * .36, .14, .15 + Math.sin(w) * .36); vareta.rotation.set(Math.sin(w) * .2, 0, -Math.cos(w) * .2); c.cv = a + (b - a) * k; c.fundo.count = Math.round(na + (nb - na) * k); c.fundo.rotation.y = w * (k < 1 ? .3 : 0); pinta(c); }, 'linear'); vareta.visible = false; };
    const soluto = async () => {
      if (ocupado || copos[sel].m >= 100) return; ocupado = true; juntou = true; const c = copos[sel]; c.m += COLHER; graos.copo = c; colher.visible = true; colher.position.set(c.x + .3, ALTO + 1.15, .15); colher.rotation.set(0, 0, .15);
      await P.anima(260, k => { colher.position.y = ALTO + 1.15 - .35 * k; }); P.som('pop'); await P.anima(240, k => { colher.rotation.z = .15 + 1.1 * k; }); colher.children.forEach((o, i) => { if (i > 1) o.visible = false; }); graos.emite(18); await P.anima(380, () => {}); colher.visible = false; colher.children.forEach(o => { o.visible = true; }); await mistura(c, 750); assenta(c); diz(); ocupado = false;
    };
    const agua = async () => {
      const c = copos[sel]; if (ocupado || c.V >= VMAX) return; ocupado = true; const lado = sel ? 1 : -1, alvo = new T.Vector3(c.x + lado * .62, ALTO + .32, .15), dir = sel ? 1 : -1;
      await P.anima(330, k => { jarro.position.lerpVectors(CASA, alvo, k); jarro.position.y += Math.sin(Math.PI * k) * .5; jarro.rotation.z = dir * 1.25 * k; });
      const bx = c.x + lado * .22, topoJ = ALTO + .42, V0 = c.V, a = c.cv; c.V += AGUA; const b = conc(c); P.som('pop'); fio.visible = true;
      await P.anima(600, k => { c.g.enche((V0 + AGUA * k) / VMAX); const s = c.g.topo(), h = topoJ - s; fio.scale.y = h; fio.position.set(bx, s + h / 2, .15); c.cv = a + (b - a) * k; pinta(c); }, 'linear'); fio.visible = false;
      await P.anima(330, k => { jarro.position.lerpVectors(alvo, CASA, k); jarro.position.y += Math.sin(Math.PI * k) * .4; jarro.rotation.z = dir * 1.25 * (1 - k); }); assenta(c); diz(); ocupado = false;
    };
    const copo = ui.escolha({ ops: [[0, 'Copo A'], [1, 'Copo B']], valor: 0, f: escolhe });
    ui.botoes([{ t: 'Soluto', i: 'mais', on: true, f: soluto }, { t: 'Água', i: 'gota', on: true, f: agua }, { i: 'refazer', rot: 'Esvaziar o copo escolhido', f: () => { if (!ocupado) poe(sel, 0, 100); } }]);
    P.toca(copos.map(c => c.g), o => { P.som('escolhe'); escolhe(copos.findIndex(c => c.g === o)); });
    P.cada((dt, t) => { anel.scale.setScalar(1 + Math.sin(t * 3) * .012); });
    const poeCopos = (a, b) => () => { juntou = false; poe(0, ...a); poe(1, ...b); escolhe(0); };
    poeCopos([0, 100], [0, 200])();
    const espera = async () => { while (ocupado) await P.anima(80, () => {}); };
    const faz = async (i, f, vezes) => { await espera(); escolhe(i); for (let k = 0; k < vezes; k++) await f(); };
    const [A, B] = copos;
    return { soluto, agua, escolhe, poe, desafios: [
      { texto: 'Junta **soluto** (sulfato de cobre, azul) ao copo A até chegares a **100 g/dm³**.', prepara: poeCopos([0, 100], [0, 200]), feito: () => !ocupado && conc(A) >= 100, resolve: () => faz(0, soluto, 2), depois: 'Mais soluto no mesmo volume de solução: maior **concentração** e cor mais carregada.' },
      { texto: 'Junta **só água** ao copo A até a concentração passar a **metade**.', prepara: poeCopos([20, 100], [0, 200]), feito: () => !ocupado && !juntou && A.m === 20 && A.V >= 200, resolve: () => faz(0, agua, 2), depois: 'Isto é **diluir**: os 20 g continuam lá, o volume passou ao dobro e c desceu de 200 para 100 g/dm³. A cor clareou.' },
      { texto: 'Põe os dois copos com a **mesma cor**, sem terem a mesma massa de soluto.', prepara: poeCopos([10, 100], [0, 200]), feito: () => !ocupado && A.m > 0 && A.m !== B.m && Math.abs(conc(A) - conc(B)) < .5, resolve: () => faz(1, soluto, 4), depois: 'A cor depende da **concentração**, não da massa: 10 g em 100 mL e 20 g em 200 mL dão os mesmos 100 g/dm³.' },
      { texto: 'O copo A tem 10 g em 100 mL. O B tem 15 g em 300 mL. Qual é o mais concentrado?', pergunta: true, ops: ['O B, tem mais soluto', 'O A', 'São iguais'], certa: 1, prepara: poeCopos([10, 100], [15, 300]), depois: 'A: 10 : 0,1 = **100** g/dm³. B: 15 : 0,3 = **50** g/dm³. Mais massa não quer dizer mais concentrado: conta a massa por cada dm³ de solução.' }] };
  },
};
