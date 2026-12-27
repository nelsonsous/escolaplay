// A página das dúvidas: procurar em todas as disciplinas, as que ficaram por esclarecer e as perguntas de cada unidade. E o cartão delas na página para os pais.
import { h, md, mdBlocos, plural, enche, diaCurto } from '../nucleo/util.js';
import { perfil } from '../nucleo/estado.js';
import { marca } from '../nucleo/voz.js';
import { som } from '../nucleo/som.js';
import { daDisciplina, abertas, esclarecida, marca as marcaDuvida } from '../nucleo/duvidas.js';
import { DISCIPLINAS, todasUnidades, unidade } from '../../conteudo/plano.js';
import { btn, ic, vai, topo, redondo, img } from '../ui/base.js';
import { linhaDuvida, painelDuvidas } from '../ui/duvida.js';
import { capaDe, nomeDisc } from './mapa.js';

const nomeDe = (p, u) => unidade(p.ano, ...u.split('/'))?.titulo || '';

export async function duvidas(d, u, lista) {
  const p = perfil(), un = d && u && unidade(p.ano, d, u); if (d && !nomeDisc(p.ano, d)) { vai('duvidas'); return null; }
  let P; const volta = r => () => P?.volta() || vai(r), tela = (titulo, r, ...l) => Object.assign(h('section.tela.duvidas', { dados: d ? { disc: d } : {} }, topo({ voltar: volta(r), titulo }), h('div.rola', h('div.meio', l))), { aba: null });
  if (un) { P = painelDuvidas(p, { unid: d + '/' + u, sair: true }); return tela(un.titulo, lista ? 'duvidas/' + d : `u/${d}/${u}`, P.el); } // volta para onde se veio: a lista da disciplina ou a página da unidade
  if (d) { // as unidades da disciplina: cada uma abre a sua lista
    const T = await daDisciplina(p.ano, d); return tela('Dúvidas de ' + nomeDisc(p.ano, d), 'duvidas', h('div.pilha', todasUnidades(p.ano, true).filter(x => x.disc === d && T[x.id]?.length).map(x => h('button.cart.linha.toque', { type: 'button', onclick: () => { som('toque'); vai(`duvidas/${d}/${x.id}/lista`); } }, h('span.mini', img(capaDe(p.ano, d + '/' + x.id))), h('span.cresce', h('b', x.titulo), h('small.sec', plural(T[x.id].length, 'pergunta', 'perguntas'))), ic('dir')))));
  }
  P = painelDuvidas(p, { sair: true, vazio: async mostra => { const A = await abertas(p);
    return [A.duv.length + A.perg.length ? h('section.dv-g', h('h2', 'Por esclarecer'), A.duv.map(x => linhaDuvida(p, x, mostra, true, false)), A.perg.map(x => { const l = h('div.dv-l', redondo('visto', 'Já percebi', () => { esclarecida(p, x.id); som('certo'); l.remove(); }), h('button.dv-q', { type: 'button', onclick: () => { som('toque'); P.escreve(x.t); } }, h('span.cresce', h('h3', `«${x.t}»`), h('small.sec', 'Pergunta tua. Mostra-a a um adulto.')), ic('lupa'))); return l; })) : null,
      h('section.dv-g', h('h2', 'O que muitos perguntam'), h('div.dv-d', DISCIPLINAS(p.ano).map(x => h('button.cart.linha.toque', { type: 'button', dados: { disc: x.id }, onclick: () => { som('toque'); vai('duvidas/' + x.id); } }, h('span.bola2', ic(x.id)), h('b.cresce', x.nome), ic('dir')))))]; } });
  return tela('Tenho uma dúvida', 'treino', P.el);
}

/** Para os pais: o que a criança marcou com «Ainda não» e o que escreveu. Só aparece quando há alguma coisa. */
export function duvidasPais(p) {
  const e = h('div', { hidden: true }), faz = async () => {
    const A = await abertas(p); if (e.hidden = !(A.duv.length + A.perg.length)) return; e.className = 'cart';
    const item = (t, sub, resposta, feito) => { const r = resposta && h('div.corpo', { hidden: true }, resposta); return h('li', h('div.cresce', h('b', t), h('small.sec', sub), r, h('div.linha', { style: 'gap:4px;flex-wrap:wrap;margin-left:-10px' }, r ? h('button.lig', { type: 'button', onclick: ev => { som('toque'); r.hidden = !r.hidden; ev.currentTarget.lastChild.textContent = r.hidden ? 'Ver a explicação' : 'Fechar a explicação'; } }, ic('olho'), h('span', 'Ver a explicação')) : null, h('button.lig', { type: 'button', onclick: () => { som('certo'); feito(); faz(); } }, ic('visto'), 'Já está esclarecida')))); };
    enche(e, h('h3', 'Dúvidas por esclarecer'), h('ul.objs.dv-pais',
      A.perg.map(x => item(`«${x.t}»`, [x.u && nomeDe(p, x.u), 'escrita em ' + diaCurto(x.d)].filter(Boolean).join(' · '), null, () => esclarecida(p, x.id))),
      A.duv.map(x => { const d = x.unid.split('/')[0], t = h('span', { html: md(x.q) }), r = h('div', { html: mdBlocos(x.r + (x.mais ? '\n\n' + x.mais : '')) }); marca(r, d); return item(t, `${nomeDe(p, x.unid)} · «ainda não» em ${diaCurto(x.dia)}`, r, () => marcaDuvida(p, x, true)); })), h('p.sec.peq', { style: 'margin-top:12px' }, 'O que se escreve nas dúvidas fica só neste aparelho.'));
  }; faz(); return e;
}
