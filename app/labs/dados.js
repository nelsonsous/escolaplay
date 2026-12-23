// Os dados das histórias: quem, onde e qual é o problema. Lançam-se os três ou um de cada vez.
import { T } from '../tres/motor.js';
import { em, grupo, caixa, cilindro, cone, esfera } from '../tres/pecas3.js';
import { dado, rola, viraFace } from '../tres/dado.js';
import { fala } from '../nucleo/voz.js';
import { QUEM, ONDE, PROBLEMA, papel } from './pecas-dados.js';

const N = { 1: [0, 1, 0], 6: [0, -1, 0], 2: [0, 0, 1], 5: [0, 0, -1], 3: [1, 0, 0], 4: [-1, 0, 0] };
/** Rotação extra para o desenho da face v ficar direito para quem olha. */
const direito = v => { const u = new T.Vector3(0, 1, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(...N[v]))).applyQuaternion(viraFace(v, 0)); return Math.PI - Math.atan2(u.x, u.z); };

export default {
  async criar(P, ui) {
    P.fundo('#FFE0DA', '#F8B4A8'); P.chao('#FFD9D0', 5.6, { a: .35 });
    P.olha({ para: [0, .55, .05], cabe: [4.35, 5.2], az: 0, el: 60, elMin: 38, elMax: 82, azMin: -25, azMax: 25 });
    // a folha de linhas e o lápis
    P.poe(em(grupo(em(caixa(4.9, .06, 5.3, 'branco', { r: .02, rug: .8, verniz: 0 }), 0, .02, 0), [-2.05, -1.35, -.65, .05, .75, 1.45, 2.15].map(z => em(caixa(4.7, .012, .028, '#A9C8FF', { r: .004 }), 0, .056, z)), em(caixa(.035, .012, 5.1, 'coral', { r: .004 }), -2.05, .058, 0)), 0, 0, .1, { rot: [0, -3, 0] }));
    P.poe(em(grupo(em(cilindro(.13, 1.7, 'amarelo', { bis: .02, n: 8 }), 0, 0, 0), em(cone(.13, .3, '#F3C9A0', { n: 8 }), 0, 1.7, 0), em(cone(.05, .12, 'tinta', { n: 8 }), 0, 1.89, 0), em(cilindro(.138, .16, 'cinza', { n: 16 }), 0, -.14, 0), em(cilindro(.13, .22, 'rosac', { n: 16 }), 0, -.34, 0)), 2.15, .18, 1.9, { rot: [-90, 0, 28] }));
    const DEF = [{ k: 'Quem', l: QUEM, c: 'coral', x: -1.03, z: -1.3 }, { k: 'Onde', l: ONDE, c: 'azul', x: 1.03, z: -1.3 }, { k: 'Problema', l: PROBLEMA, c: 'verde', x: 0, z: 1.25 }], LADO = 1.45;
    const D = DEF.map((d, i) => {
      const o = dado({ l: LADO, c: d.c, faces: d.l.map(f => papel(f.d)) }), v = 1 + i * 2; o.position.set(d.x, LADO / 2 + .05, d.z); o.quaternion.copy(viraFace(v, direito(v))); P.poe(o);
      const base = P.poe(em(caixa(1.72, .07, 1.72, 'amarelo', { r: .03 }), d.x, .07, d.z)); base.visible = false;
      const r = P.rotulo('', new T.Vector3(d.x * 1.14, .05, d.z + 1), { cls: 'forte' }); r.el.style.background = P.cor(d.c); if (i < 2) Object.assign(r.el.style, { whiteSpace: 'pre', textAlign: 'center' }); // em duas linhas, para os nomes compridos não se tocarem
      return { ...d, o, v, r, base, preso: false };
    });
    const item = d => d.l[d.v - 1], historia = () => `Era uma vez **${item(D[0]).t}** que vivia **${item(D[1]).t}**. De repente, **${item(D[2]).t}**.`;
    let lancou = false, comPreso = false, contei = false, aRolar = false, vez = 0;
    const info = ui.info('Lança os dados para começar a história.');
    const nomes = v => D.forEach((d, i) => d.r.poe(`${d.k}:${i < 2 ? '\n' : ' '}**${item(d).n}**`).ve(v));
    async function lanca(quais = D.filter(d => !d.preso)) {
      if (aRolar) return false; if (!quais.length) { P.som('quase'); info.poe('Estão todos seguros. Solta um dado.'); return false; }
      aRolar = true; const eu = ++vez; info.poe('A rolar…');
      await Promise.all(quais.map((d, i) => { let v; do v = 1 + Math.random() * 6 | 0; while (v === d.v); d.v = v; d.r.ve(false); return rola(P, d.o, v, { de: [d.x + (d.x > 0 ? 2.2 : -2.2), 2.4 + i * .4, d.z + 1.4], para: [d.x, d.z], ms: 1100 + i * 220, voltas: 1.6, chao: .05, giro: direito(v) + (Math.random() - .5) * .16 }); }));
      aRolar = false; if (eu !== vez) return false; lancou = true; if (D.some(d => d.preso)) comPreso = true; nomes(true); info.poe(historia()); P.som('certo'); return true;
    }
    function segura(i, v = !D[i].preso) { const d = D[i]; d.preso = v; d.base.visible = v; presos.lista[i].classList.toggle('on', v); }
    const bot = ui.botoes([{ t: 'Lançar', i: 'dado', f: () => lanca() }, { rot: 'Ouvir a história', i: 'ouvir', f: () => fala(historia().replace(/\*/g, ''), 'pt') }, { t: 'Já contei', i: 'visto', f: () => { contei = true; } }]);
    const presos = ui.botoes(DEF.map((d, i) => ({ t: d.k, i: 'cadeado', f: () => segura(i) })));
    presos.style.gap = '6px'; presos.lista.forEach(b => { b.style.padding = '6px 9px'; b.style.fontSize = '.86rem'; b.style.gap = '5px'; });
    const jaContei = bot.lista[2], mostraContei = v => { jaContei.style.display = v ? '' : 'none'; };
    P.toca(D.map(d => d.o), o => { const d = D.find(x => x.o === o); if (d.preso) { P.som('quase'); info.poe(`O dado **${d.k}** está seguro. Solta-o para o lançar.`); } else lanca([d]); });
    mostraContei(false); nomes(true);
    const solta = () => D.forEach((_, i) => segura(i, false)), prepara = (c = false) => () => { solta(); lancou = comPreso = contei = false; mostraContei(c); };
    return {
      lanca, segura, historia,
      desafios: [
        { texto: 'Lança os dados. Depois lê a tua história.', prepara: prepara(), feito: () => lancou, resolve: () => lanca(), depois: 'Já tens **quem**, **onde** e o **problema**. É o plano da história!' },
        { texto: '**Segura** um dado, com o botão do cadeado. Depois lança os outros.', prepara: prepara(), feito: () => comPreso && D.some(d => d.preso), resolve: async () => { segura(0, true); await lanca(); }, depois: 'O dado seguro ficou igual. Assim escolhes uma parte e a sorte escolhe o resto.' },
        { texto: 'Como se resolve este problema? Diz em voz alta. Depois toca em «Já contei».', prepara: prepara(true), feito: () => contei, resolve: () => jaContei.click(), depois: 'Essa é a **conclusão** da tua história. Podes começar com «Por fim…».' },
        { texto: 'Em que parte da história entra o **problema**?', pergunta: true, ops: ['Introdução', 'Desenvolvimento', 'Conclusão'], certa: 1, prepara: prepara(), depois: 'No **desenvolvimento**. Muitas vezes começa com «De repente…».' },
      ],
    };
  },
};
