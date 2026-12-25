// A casa de bonecas: divisões e móveis em inglês, e um gato que se arrasta para in, on, under e next to.
import { T } from '../tres/motor.js';
import { em, grupo, caixa, esfera, cilindro, cone, torno, toro, forma, arvore, mat } from '../tres/pecas3.js';
import { fala } from '../nucleo/voz.js';

const Y0 = .12, Y1 = 1.97, FUNDO = -1.5;
export const SALAS = { living: { en: 'living room', pt: 'sala', x: -1.68, y: Y0, c: '#FFD8B8' }, kitchen: { en: 'kitchen', pt: 'cozinha', x: 1.68, y: Y0, c: '#CDEBFF' }, bedroom: { en: 'bedroom', pt: 'quarto', x: -1.68, y: Y1, c: '#E6DBFF' }, bathroom: { en: 'bathroom', pt: 'casa de banho', x: 1.68, y: Y1, c: '#C9F1E6' }, hall: { en: 'hall', pt: 'entrada', x: 0, y: Y0, c: '#FFF1D6' }, garden: { en: 'garden', pt: 'jardim', x: 0, y: 0, c: '#7CCB5A' } };
const MOVEIS = { bed: 'cama', sofa: 'sofá', table: 'mesa', lamp: 'candeeiro', cupboard: 'armário', chair: 'cadeira', fridge: 'frigorífico', bath: 'banheira', toilet: 'sanita', sink: 'lavatório', box: 'caixa', cat: 'gato', door: 'porta', tree: 'árvore' };

// ——— mobília (a base de cada peça está em y=0) ———
const pernas = (l, p, a, c, r = .045) => [-1, 1].map(i => [-1, 1].map(j => em(cilindro(r, a, c), i * (l / 2 - r * 1.6), 0, j * (p / 2 - r * 1.6))));
const cama = () => grupo(pernas(1.45, .85, .44, 'madeirae', .06), em(caixa(1.45, .12, .88, 'madeira', { r: .03 }), 0, .46, 0), em(caixa(1.36, .16, .8, 'branco', { r: .07 }), 0, .59, 0), em(caixa(.92, .11, .84, 'azul', { r: .05 }), .24, .66, 0), em(caixa(.34, .12, .58, 'branco', { r: .06 }), -.45, .71, 0), em(caixa(.1, .62, .9, 'madeira', { r: .04 }), -.75, .62, 0));
const sofa = () => grupo(pernas(1.3, .6, .12, 'madeirae'), em(caixa(1.4, .28, .7, 'verde', { r: .1 }), 0, .26, 0), em(caixa(1.4, .55, .24, 'verde', { r: .11 }), 0, .55, -.26), [-1, 1].map(l => em(caixa(.24, .34, .72, '#1A9C5B', { r: .11 }), l * .66, .45, 0)), [-.27, .27].map(x => em(caixa(.5, .14, .48, 'verdec', { r: .07 }), x, .44, .09)), em(caixa(.28, .28, .12, 'amarelo', { r: .08 }), -.3, .62, -.08, { rot: [0, 0, 12] }));
const candeeiro = (a = .62) => grupo(cilindro(.16, .07, 'cinzae'), cilindro(.028, a, 'cinzae'), em(cilindro(.24, .28, 'amarelo', { r2: .13, emis: .55 }), 0, a - .06, 0));
const mesa = (l = .95, a = .62) => grupo(pernas(l, .62, a - .07, 'madeirae', .045), em(caixa(l, .09, .68, 'madeira', { r: .035 }), 0, a - .045, 0));
const cadeira = l => grupo(pernas(.36, .36, .34, 'coral', .03), em(caixa(.4, .07, .4, 'coral', { r: .03 }), 0, .36, 0), em(caixa(.07, .48, .4, 'coral', { r: .03 }), l * .18, .6, 0));
const armario = (l = .66, a = 1.15, c = 'madeira') => grupo(em(caixa(l, a, .46, c, { r: .05 }), 0, a / 2 + .05, 0), [-1, 1].map(s => [em(caixa(l / 2 - .06, a - .14, .03, '#E3AD74', { r: .012 }), s * l / 4, a / 2 + .05, .235), em(esfera(.035, 'amarelo', { n: 10 }), s * .055, a / 2 + .05, .27), em(cilindro(.035, .05, 'madeirae'), s * (l / 2 - .08), 0, .14)]));
const frigorifico = () => grupo(em(caixa(.66, 1.45, .55, '#F1F5FB', { r: .09 }), 0, .73, 0), em(caixa(.6, .02, .02, 'cinza'), 0, .98, .28), em(caixa(.05, .26, .06, 'cinzae', { r: .02 }), -.21, 1.18, .3), em(caixa(.05, .4, .06, 'cinzae', { r: .02 }), -.21, .65, .3), em(esfera(.055, 'coral', { esc: [1, 1, .4] }), .12, 1.2, .29), em(esfera(.05, 'amarelo', { esc: [1, 1, .4] }), .18, 1.06, .29));
const banheira = () => grupo([-1, 1].map(i => [-1, 1].map(j => em(esfera(.075, 'amarelo', { n: 12 }), i * .52, .08, j * .24))), em(caixa(1.3, .44, .7, 'branco', { r: .2 }), 0, .34, 0), em(caixa(1.12, .06, .52, 'agua', { r: .025 }), 0, .55, 0), [[-.3, .62, .08, .13], [-.12, .6, -.08, .1], [-.42, .59, -.1, .09], [.02, .59, .1, .08]].map(([x, y, z, r]) => em(esfera(r, 'branco', { rug: .2, n: 12 }), x, y, z)), grupo(em(esfera(.11, 'amarelo'), .3, .64, .05), em(esfera(.075, 'amarelo'), .25, .76, .07), em(cone(.035, .08, 'laranja'), .17, .75, .09, { rot: [0, 0, 90] }), em(esfera(.015, 'preto', { n: 8 }), .23, .79, .135)));
const sanita = () => grupo(cilindro(.15, .26, 'branco'), em(cilindro(.2, .17, 'branco', { r2: .27 }), 0, .2, .05), em(toro(.2, .045, '#DDE7F5', { n: 24 }), 0, .38, .05, { rot: [90, 0, 0] }), em(caixa(.46, .46, .18, 'branco', { r: .06 }), 0, .66, -.2), em(caixa(.1, .04, .06, 'cinza'), .1, .9, -.2));
const lavatorio = () => grupo(cilindro(.08, .6, 'branco', { r2: .11 }), em(caixa(.56, .18, .42, 'branco', { r: .08 }), 0, .66, 0), em(cilindro(.022, .18, 'cinzae'), 0, .74, -.12), em(caixa(.04, .04, .14, 'cinzae'), 0, .91, -.07));
const caixaCartao = () => grupo(em(caixa(.78, .05, .6, '#C9955E'), 0, .025, 0), [[0, -.28, .78, .05], [0, .28, .78, .05], [-.37, 0, .05, .6], [.37, 0, .05, .6]].map(([x, z, l, p]) => em(caixa(l, .36, p, '#D9A66B', { r: .015 }), x, .2, z)), [-1, 1].map(s => em(caixa(.26, .04, .6, '#E5B87F', { r: .012 }), s * .5, .38, 0, { rot: [0, 0, -s * 28] })));
function gato() {
  const L = 'laranja', g = grupo(em(esfera(.19, L, { esc: [1, .95, .9] }), 0, .18, 0), em(esfera(.13, '#FFF1D6', { esc: [1, 1.1, .5] }), 0, .16, .13), em(esfera(.16, L), 0, .43, .06), [-1, 1].map(l => [em(cone(.065, .14, L), l * .095, .53, .05, { rot: [0, 0, -l * 18] }), em(esfera(.028, 'preto', { n: 10 }), l * .062, .46, .208), em(esfera(.009, 'branco', { n: 8 }), l * .055, .47, .232), em(esfera(.062, L, { n: 14 }), l * .1, .045, .14)]), em(esfera(.022, 'rosa'), 0, .41, .22), torno([[0, 0], [.05, .03], [.045, .3], [0, .34]], L));
  g.children.at(-1).position.set(.17, .08, -.08); g.children.at(-1).rotation.z = -.6; return g;
}

/** Junta as malhas paradas de um grupo, uma por material (menos objetos para desenhar). */
function funde(g) {
  g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), por = new Map();
  g.traverse(o => { if (!o.isMesh) return; const x = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); x.applyMatrix4(inv.clone().multiply(o.matrixWorld)); for (const a of Object.keys(x.attributes)) if (a !== 'position' && a !== 'normal') x.deleteAttribute(a); x.clearGroups(); (por.get(o.material) || por.set(o.material, []).get(o.material)).push(x); });
  g.clear(); for (const [m, l] of por) { const x = new T.Mesh(T.mergeGeometries(l), m); x.castShadow = x.receiveShadow = true; g.add(x); l.forEach(a => a.dispose()); }
  return g;
}

export default {
  async criar(P, ui) {
    P.fundo('#FFE0B5', '#F9C27E'); P.chao('#FFE9CC', 4.7, { a: .35 });
    const itens = [], salas = [];
    const obra = new T.Group(); // tudo o que não se toca, para juntar no fim
    const fixo = (...o) => obra.add(...o);
    const poe = (nome, sala, obj, x, y, z, rot = 0) => { funde(obj); em(obj, x, y, z, { rot: [0, rot, 0] }); obj.userData = { nome, sala }; itens.push(P.poe(obj)); return obj; };
    const zona = (id, o) => { o.userData = { sala: id, zona: true }; salas.push(P.poe(o)); return o; };
    // a casa: chão, paredes e telhado
    fixo(em(caixa(6.1, .12, 1.7, 'madeira', { r: .03 }), 0, .06, -.75), em(caixa(6.1, .14, 1.7, 'madeira', { r: .03 }), 0, 1.9, -.75), em(caixa(6.1, .14, 1.7, 'madeira', { r: .03 }), 0, 3.75, -.75));
    for (const x of [-2.98, 2.98]) fixo(em(caixa(.14, 3.75, 1.7, 'azulc', { r: .03 }), x, 1.9, -.75));
    for (const x of [-.48, .48]) fixo(em(caixa(.08, 1.72, 1.62, 'branco', { r: .02 }), x, Y1 + .86, -.79), em(caixa(.08, .55, 1.62, 'branco', { r: .02 }), x, 1.55, -.79));
    for (const [id, s] of Object.entries(SALAS)) if (id !== 'garden' && id !== 'hall') zona(id, em(caixa(2.45, 1.72, .08, s.c, { r: .01, rug: .85, verniz: 0 }), s.x * 1.02, s.y + .85, FUNDO));
    zona('hall', grupo(em(caixa(.96, 3.56, .08, '#FFF1D6', { r: .01, rug: .85, verniz: 0 }), 0, 1.9, FUNDO - .005)));
    fixo(em(forma([[-3.28, 0], [3.28, 0], [0, 1.45]], 1.9, 'coral', { r: .08 }), 0, 3.8, -1.7), em(caixa(.36, .7, .36, 'tijolo'), 1.9, 4.6, -.8), em(cilindro(.3, .06, 'branco'), 0, 4.45, .2, { rot: [90, 0, 0] }), em(cilindro(.22, .06, 'azulc'), 0, 4.45, .23, { rot: [90, 0, 0] }));
    // quadros e janelas
    const janela = (x, y) => fixo(em(grupo(caixa(.62, .54, .05, 'branco'), em(caixa(.52, .44, .02, '#8FD3F4'), 0, 0, .03), em(caixa(.035, .44, .02, 'branco'), 0, 0, .045), em(caixa(.52, .035, .02, 'branco'), 0, 0, .045)), x, y, FUNDO + .07));
    janela(-1.7, 3.15); janela(1.15, 1.25); janela(0, 3.05);
    fixo(em(grupo(caixa(.5, .38, .05, 'amarelo'), em(caixa(.4, .28, .02, '#8FD3F4'), 0, 0, .03), em(cone(.13, .15, 'verde'), -.05, -.12, .05, { esc: [1, 1, .2] })), -1.9, 1.3, FUNDO + .07), em(grupo(cilindro(.3, .045, 'cinza'), em(cilindro(.25, .05, '#CFEFFF'), 0, .005, 0)), 2.3, 3.2, FUNDO + .07, { rot: [90, 0, 0] }));
    // entrada: porta e escada
    poe('door', 'hall', grupo(em(caixa(.62, 1.18, .06, 'azul', { r: .05 }), 0, .59, 0), em(esfera(.045, 'amarelo'), .2, .56, .06)), 0, Y0, FUNDO + .08);
    // quarto
    poe('bed', 'bedroom', cama(), -1.86, Y1, -.8).scale.setScalar(.88);
    poe('cupboard', 'bedroom', armario(), -.84, Y1, -1.18);
    poe('lamp', 'bedroom', grupo(armario(.34, .34, 'madeira'), em(candeeiro(.34), 0, .39, 0)), -2.72, Y1, -1.1);
    // casa de banho
    poe('bath', 'bathroom', banheira(), 1.25, Y1, -.75);
    poe('toilet', 'bathroom', sanita(), 2.55, Y1, -.85, -18);
    poe('sink', 'bathroom', lavatorio(), 2.3, Y1 + .02, -1.3);
    // sala
    poe('sofa', 'living', sofa(), -1.95, Y0, -.95);
    poe('lamp', 'living', candeeiro(1.05), -.78, Y0, -1.15);
    fixo(em(cilindro(.72, .02, 'rosac'), -1.6, Y0, -.45, { esc: [1.3, 1, .6] }));
    // cozinha
    poe('fridge', 'kitchen', frigorifico(), 2.52, Y0, -1.1);
    poe('cupboard', 'kitchen', grupo(armario(.9, .62, 'madeira'), em(caixa(.98, .07, .52, 'cinza'), 0, .72, 0), em(cilindro(.13, .17, 'coral'), -.2, .76, 0), em(esfera(.09, 'verde'), .22, .85, 0)), .98, Y0, -1.18);
    poe('table', 'kitchen', grupo(mesa(.9, .66), em(cilindro(.17, .03, 'branco'), 0, .66, .02)), 1.6, Y0, -.48);
    poe('chair', 'kitchen', cadeira(-1), .83, Y0, -.45); poe('chair', 'kitchen', cadeira(1), 2.37, Y0, -.45);
    // jardim
    zona('garden', em(caixa(6.6, .08, 1.9, 'relva', { r: .035, rug: .8, verniz: 0 }), 0, .0, 1.05));
    fixo(em(caixa(.6, .02, 1.85, '#F6D99B'), 0, .045, 1.05));
    poe('tree', 'garden', arvore(1.05, 'bola'), -2.95, .02, 1.35);
    poe('box', 'garden', caixaCartao(), -1.45, .04, 1.05);
    [[2.9, .5, 'rosa'], [2.55, 1.5, 'violeta'], [.75, 1.7, 'amarelo'], [-2.3, 1.7, 'coral'], [-.6, 1.75, 'branco'], [1.1, .45, 'coral']].forEach(([x, z, c]) => fixo(em(grupo(cilindro(.02, .2, 'verdee'), [0, 1, 2, 3, 4].map(i => em(esfera(.065, c, { n: 10 }), Math.cos(i * 1.256) * .08, .22, Math.sin(i * 1.256) * .08)), em(esfera(.055, 'laranja', { n: 10 }), 0, .24, 0)), x, .04, z)));
    const bicho = poe('cat', 'garden', gato(), 1.7, .04, 1.1); bicho.scale.setScalar(1.12);
    P.poe(funde(obra));

    // ——— onde o gato pode estar ———
    const LUGARES = [
      { id: 'in-box', p: [-1.45, .1, 1.05], en: 'in the box', pt: 'dentro da caixa', sala: 'garden' }, { id: 'next-box', p: [-.66, .04, 1.1], en: 'next to the box', pt: 'ao lado da caixa', sala: 'garden' },
      { id: 'under-table', p: [1.6, Y0, -.4], en: 'under the table', pt: 'debaixo da mesa', sala: 'kitchen', esc: .9 }, { id: 'on-table', p: [1.6, Y0 + .66, -.45], en: 'on the table', pt: 'em cima da mesa', sala: 'kitchen' },
      { id: 'on-bed', p: [-1.68, Y1 + .62, -.66], en: 'on the bed', pt: 'em cima da cama', sala: 'bedroom' }, { id: 'under-bed', p: [-1.75, Y1, -.6], en: 'under the bed', pt: 'debaixo da cama', sala: 'bedroom', esc: .6 },
      { id: 'next-sofa', p: [-.92, Y0, -.5], en: 'next to the sofa', pt: 'ao lado do sofá', sala: 'living' },
    ];
    let vista = 'all', lugar = null, tocado = null, agarrado = false;
    const info = ui.info('Toca num móvel para ouvires o nome em inglês.'), rot = P.rotulo('', new T.Vector3(), { cls: 'forte' }).ve(false), nomeSala = P.rotulo('', new T.Vector3()).ve(false);
    function enquadra(ms) {
      const s = SALAS[vista];
      if (!s) P.olha({ para: [0, 2.42, -.2], cabe: [6.75, 5.7], el: 11, az: 0 }, ms);
      else if (vista === 'garden') P.olha({ para: [0, .5, .9], cabe: [6.4, 2.6], el: 24, az: 0 }, ms);
      else P.olha({ para: [s.x, s.y + (vista === 'hall' ? 1.3 : .82), -.7], cabe: vista === 'hall' ? [2.4, 3.6] : [2.75, 2.15], el: 10, az: 0 }, ms);
    }
    function ve(id, ms = 700) {
      vista = id; escolha.poe(id); rot.ve(false); enquadra(ms); const s = SALAS[id];
      if (!s) { nomeSala.ve(false); return; }
      nomeSala.onde.set(s.x, id === 'garden' ? .2 : s.y + 1.6, id === 'garden' ? 2 : -.4); nomeSala.poe(`**${s.en}** · ${s.pt}`).ve(true);
    }
    const diz = t => fala(t, 'en');
    function toca(o) {
      const { nome, sala, zona: z } = o.userData;
      if (z) { ve(sala); diz(SALAS[sala].en); info.poe(`**${SALAS[sala].en}**: ${SALAS[sala].pt}.`); return; }
      tocado = nome + '@' + sala; const onde = o === bicho && lugar ? lugar.en : `in the ${SALAS[sala].en}`; diz(`${nome}. The ${nome} is ${onde}.`);
      info.poe(`**${nome}**: ${MOVEIS[nome]}. *The ${nome} is ${onde}.*`); const b = new T.Box3().setFromObject(o); rot.onde.set((b.min.x + b.max.x) / 2, b.max.y + .16, b.max.z); rot.poe(`**${nome}**`).ve(true); P.som('pop'); const s = o.scale.clone(); P.anima(320, k => o.scale.copy(s).multiplyScalar(1 + Math.sin(Math.PI * k) * .09));
    }
    function vaiGato(l, ms = 380) {
      lugar = l; const e = 1.12 * (l.esc || 1); P.vai(bicho, { pos: l.p, esc: e, salto: .2 }, ms); bicho.userData.sala = l.sala; rot.ve(false); P.som('solta');
      info.poe(`*The cat is **${l.en}**.* O gato está ${l.pt}.`); diz(`The cat is ${l.en}.`);
    }
    function larga() {
      agarrado = false; const q = P.noEcra(bicho.position.clone().add(new T.Vector3(0, .25, 0))); let m = null, d = 1e9; for (const l of LUGARES) { const p = P.noEcra(new T.Vector3(l.p[0], l.p[1] + .22, l.p[2])), e = Math.hypot(p.x - q.x, p.y - q.y); if (e < d) { d = e; m = l; } }
      const u = P.noEcra(new T.Vector3(0, 0, 0)), v = P.noEcra(new T.Vector3(1, 0, 0)); if (d < Math.max(36, Math.abs(v.x - u.x) * .75)) vaiGato(m); else { lugar = null; bicho.userData.sala = 'garden'; P.vai(bicho, { pos: [1.7, .04, 1.1], esc: 1.12, salto: .4 }, 450); info.poe('Leva o gato para a cama, a mesa, o sofá ou a caixa.'); }
    }
    P.toca([...itens, ...salas], toca);
    P.arrasta(bicho, { plano: 'frente', ini() { agarrado = true; lugar = null; rot.ve(false); }, move(o, p) { o.position.set(p.x, Math.max(0, p.y), o.position.z); }, fim(o, p, parado) { if (parado) { agarrado = false; toca(o); } else larga(); } });
    const escolha = ui.escolha({ t: '', ops: [['all', 'See all'], ...Object.entries(SALAS).map(([id, s]) => [id, s.en])], valor: 'all', f: id => { ve(id); if (SALAS[id]) { diz(SALAS[id].en); info.poe(`**${SALAS[id].en}**: ${SALAS[id].pt}.`); } else info.poe('Toca num móvel para ouvires o nome em inglês.'); } });
    ve('all', 0);
    let tam = ''; P.cada(() => { const t = P.tamanho.w + 'x' + P.tamanho.h; if (t !== tam) { tam = t; enquadra(1); } });
    const inicio = () => { lugar = null; tocado = null; agarrado = false; bicho.userData.sala = 'garden'; P.vai(bicho, { pos: [1.7, .04, 1.1], esc: 1.12 }, 200); ve('all'); };
    const acha = (nome, sala) => itens.find(o => o.userData.nome === nome && o.userData.sala === sala);
    return {
      ve, toca: (n, s) => toca(acha(n, s)), gato: id => vaiGato(LUGARES.find(l => l.id === id)), bicho,
      desafios: [
        { texto: '**Find the bed.** Encontra a cama e toca nela.', prepara: inicio, feito: () => tocado === 'bed@bedroom', resolve: () => toca(acha('bed', 'bedroom')), depois: '*The bed is in the **bedroom**.* A cama está no quarto.' },
        { texto: '**Find the sofa.** Encontra o sofá e toca nele.', prepara: inicio, feito: () => tocado === 'sofa@living', resolve: () => toca(acha('sofa', 'living')), depois: '*The sofa is in the **living room**.* O sofá está na sala.' },
        { texto: '**Where is the fridge?** Onde está o frigorífico?', pergunta: true, ops: ['In the bathroom', 'In the kitchen', 'In the bedroom'], certa: 1, prepara: inicio, depois: '*The fridge is in the **kitchen**.* O frigorífico está na cozinha.' },
        { texto: 'Arrasta o gato. **Put the cat under the table.** (debaixo da mesa)', prepara: inicio, feito: () => !agarrado && lugar?.id === 'under-table', resolve: () => vaiGato(LUGARES[2]), depois: '*The cat is **under** the table.* **Under** quer dizer debaixo.' },
      ],
    };
  },
};
