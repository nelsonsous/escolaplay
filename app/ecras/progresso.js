// Progresso: nível, dias de estudo, disciplinas e medalhas. E a página calma para os pais.
import { h, md, num, plural, hoje, maisDias, data, diaCurto, dias as difDias } from '../nucleo/util.js';
import { perfil, nivel, seqViva, E } from '../nucleo/estado.js';
import { porDisciplina, totalEstrelas, semana, PERIODO, progresso, devidos, erros } from '../nucleo/aprender.js';
import { MEDALHAS, estadoMedalha } from '../nucleo/medalhas.js';
import { todasUnidades, DISCIPLINAS } from '../../conteudo/plano.js';
import { btn, ic, img, vai, topo, barra, folha, avatar, redondo, estrelas, pct } from '../ui/base.js';
import { anel } from '../ui/jogador.js';
import { cartaoPremio, premiosPais } from './premios.js';
import { agendaPais } from './agenda.js';
import { problemasPais } from './problemas.js';
import { cartaoAlbum } from './album.js';
import { duvidasPais } from './duvidas.js';

const DIA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'], NOME = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
/** Barras de minutos por dia. Tocar numa barra mostra o valor. */
function graficoDias(p, n = 7) {
  const L = Array.from({ length: n }, (_, i) => { const d = maisDias(hoje(), i - n + 1), x = p.dias[d]; return { d, min: Math.round(x?.min || 0), q: (x?.c || 0) + (x?.e || 0), m: x?.m }; }), mx = Math.max(10, ...L.map(x => x.min)), topoE = Math.ceil(mx / 10) * 10, info = h('p.sec.peq', { style: 'min-height:1.4em;text-align:center' }), diz = x => { info.innerHTML = `<b>${x.d === hoje() ? 'Hoje' : NOME[data(x.d).getDay()] + ', ' + diaCurto(x.d)}</b>: ${plural(x.min, 'minuto', 'minutos')}, ${plural(x.q, 'pergunta', 'perguntas')}`; }; diz(L.at(-1));
  return h('div', h('div.gdias', { role: 'group', 'aria-label': 'Minutos de estudo por dia' }, h('span.gl', { style: 'bottom:100%' }, num(topoE)), h('span.gl', { style: 'bottom:50%' }, num(topoE / 2)), L.map(x => h('button.gd' + (x.d === hoje() ? '.hoje' : ''), { type: 'button', 'aria-label': `${NOME[data(x.d).getDay()]}: ${plural(x.min, 'minuto', 'minutos')}`, onclick: () => diz(x) }, h('i', { style: { '--v': x.min / topoE } }), h('small', DIA[data(x.d).getDay()])))), info);
}
/** Cinco semanas de dias: quanto mais escuro, mais perguntas. */
function calendario(p) {
  const h0 = hoje(), seg = maisDias(h0, -((data(h0).getDay() + 6) % 7) - 28), C = []; for (let i = 0; i < 35; i++) { const d = maisDias(seg, i), x = p.dias[d], q = (x?.c || 0) + (x?.e || 0); C.push(h('i' + (d > h0 ? '.fut' : q ? '.q' + Math.min(4, 1 + Math.floor(q / 12)) : '') + (d === h0 ? '.h' : ''), { title: `${diaCurto(d)}: ${plural(q, 'pergunta', 'perguntas')}` }, x?.m ? ic('estrela') : null)); }
  return h('div.cal', { role: 'img', 'aria-label': 'Dias de estudo nas últimas cinco semanas' }, ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map(d => h('small', d)), C);
}
export const imagemMedalha = id => `media/medalhas/${id}.webp`;
export function mostraMedalha(m) {
  return folha(m.nome, h('div', { style: 'text-align:center' }, h('img.med-g' + (m.dia ? '' : '.por'), { src: imagemMedalha(m.id), alt: '' }), h('p', { style: 'font-size:1.1rem' }, m.como + '.'), m.dia ? h('p.sec', 'Ganha a ' + diaCurto(m.dia)) : h('div', { style: 'margin-top:14px' }, barra(m.tem / m.de), h('p.sec', { style: 'margin-top:8px' }, `${num(m.tem)} de ${num(m.de)}`))));
}

export function ecraProgresso() {
  const p = perfil(), n = nivel(p.xp), s = seqViva(p), ds = porDisciplina(p), M = MEDALHAS.map(m => estadoMedalha(m, p)), q = Object.values(p.dias).reduce((a, d) => [a[0] + d.c, a[1] + d.e], [0, 0]);
  return Object.assign(h('section.tela', topo({ titulo: 'O teu progresso', direita: redondo('pais', 'Para os pais', () => vai('pais')) }), h('div.rola', h('div.meio.largo.pilha',
    h('div.cart.linha.nivel', h('div.anel-n', anel(n.f, n.n)), h('div.cresce', h('h2', 'Nível ' + n.n), h('p.sec', `Faltam ${num(n.ate - p.xp)} pontos para o nível ${n.n + 1}.`), h('div.linha', { style: 'margin-top:10px;gap:16px;flex-wrap:wrap' }, h('span.linha', { style: 'gap:6px' }, h('span', { style: 'color:#F2A900' }, ic('estrela')), h('b', plural(totalEstrelas(p), 'estrela', 'estrelas'))), h('span.linha', { style: 'gap:6px' }, h('span', { style: 'color:#FF6B2C' }, ic('chama')), h('b', plural(s, 'dia seguido', 'dias seguidos')))))),
    cartaoPremio(p), cartaoAlbum(p),
    h('div.duas', h('div.cart', h('h3', 'Tempo de estudo esta semana'), graficoDias(p)), h('div.cart', h('h3', 'Dias em que estudaste'), calendario(p), h('p.sec.peq', { style: 'margin-top:8px' }, 'Um dia de descanso não parte a sequência.'))),
    h('div.cart', h('h3', 'Disciplinas'), h('div.linhas-d', ds.map(d => h('button.linha', { type: 'button', dados: { disc: d.id }, onclick: () => vai('d/' + d.id) }, h('span.bola2', ic(d.id)), h('span.cresce', h('span.linha', h('b.cresce', d.nome), h('small.sec', `${d.estrelas} de ${d.max} estrelas`)), barra(d.m / 100)))))),
    h('div', h('h2.sep', `Medalhas (${M.filter(m => m.dia).length} de ${M.length})`), h('div.medalhas', M.map(m => h('button', { type: 'button', onclick: () => mostraMedalha(m) }, h('img' + (m.dia ? '' : '.por'), { src: imagemMedalha(m.id), alt: '', loading: 'lazy' }), h('b', m.nome), m.dia ? null : h('small.sec', `${num(m.tem)}/${num(m.de)}`))))), q[0] + q[1] ? h('p.sec.peq', { style: 'text-align:center' }, `${plural(q[0] + q[1], 'pergunta respondida', 'perguntas respondidas')} · ${pct(q[0] / (q[0] + q[1]) * 100)} certas à primeira`) : null))), { aba: 'progresso' });
}

// ——— página dos pais ———
export function pais() {
  const p = perfil(), h0 = hoje(), S = semana(), ult = Array.from({ length: 7 }, (_, i) => p.dias[maisDias(h0, -i)]).filter(Boolean), min = Math.round(ult.reduce((s, d) => s + d.min, 0)), c = ult.reduce((s, d) => s + d.c, 0), e = ult.reduce((s, d) => s + d.e, 0), us = todasUnidades(p.ano).map(u => ({ ...u, g: progresso(p, u.disc + '/' + u.id) }));
  const porD = DISCIPLINAS(p.ano).map(d => { let a = 0, b = 0; for (const x of ult) { a += x.s?.[d.id]?.[0] || 0; b += x.s?.[d.id]?.[1] || 0; } const u = us.filter(x => x.disc === d.id), devia = u.filter(x => x.semana < S).length, feitas = u.filter(x => x.g.estrelas >= 2).length; return { ...d, a, b, devia, feitas, n: u.length }; });
  const dificeis = Object.entries(erros(p).reduce((o, x) => { o[x.unid] = (o[x.unid] || 0) + 1; return o; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => ({ u: todasUnidades(p.ano, true).find(x => x.disc + '/' + x.id === k), n })).filter(x => x.u), dica = !ult.length ? 'Ainda não há dados desta semana. A missão do dia demora 10 a 12 minutos: é o melhor sítio para começar.' : c + e >= 20 && c / (c + e) < .6 ? 'Esta semana houve muitas respostas erradas à primeira. Vale a pena voltar às lições das unidades assinaladas em baixo, em conjunto, antes de treinar mais.' : ult.length < 3 ? 'Resulta melhor um bocadinho quase todos os dias do que muito num só. Três a cinco missões por semana chegam.' : c + e >= 20 && c / (c + e) > .92 ? 'Está a acertar quase tudo. Pode avançar para as provas das unidades ou para um teste de treino.' : 'Bom ritmo. Peça-lhe para lhe explicar por palavras uma coisa que aprendeu: explicar é das melhores formas de fixar.';
  const linhaT = h('div.periodo', Array.from({ length: 11 }, (_, i) => { const w = i + 1, u = us.filter(x => x.semana === w), f = u.filter(x => x.g.estrelas >= 2).length; return h('div' + (w === S ? '.agora' : w < S ? '.ja' : ''), { title: `Semana ${w}` }, h('b', w), h('span', { style: { '--f': u.length ? f / u.length : 0 } }), h('small', `${f}/${u.length}`)); }));
  return Object.assign(h('section.tela.calmo', topo({ voltar: 'progresso', titulo: 'Para os pais' }), h('div.rola', h('div.meio.largo.pilha',
    h('div.cart', h('h2', `${p.nome}, últimos 7 dias`), h('div.linha.placar', { style: 'margin-top:14px' }, [[min, 'minutos'], [c + e, 'perguntas'], [c + e ? pct(c / (c + e) * 100) : '–', 'certas à primeira'], [ult.filter(d => d.m).length, 'missões']].map(([n, t]) => h('div.placa.rasa', h('b', typeof n === 'number' ? num(n) : n), h('small', t)))), h('p', { style: 'margin-top:14px' }, dica)),
    h('div.cart', h('h3', '2.º período: 4 de janeiro a 19 de março'), h('p.sec.peq', S === 0 ? 'Ainda não começou. O que se fizer agora já conta.' : S > 11 ? 'O período acabou. Tudo continua disponível.' : `Estamos na semana ${S}. Cada coluna mostra as unidades dessa semana já feitas.`), linhaT),
    h('div.cart', h('h3', 'Por disciplina'), h('div.tab-rola', h('table.tabela.fina', h('thead', h('tr', ['Disciplina', 'Certas à primeira', 'Unidades'].map(t => h('th', t)))), h('tbody', porD.map(d => h('tr', { dados: { disc: d.id } }, h('td', d.nome), h('td', d.a + d.b ? `${pct(d.a / (d.a + d.b) * 100)} de ${num(d.a + d.b)}` : '–'), h('td', `${d.feitas} de ${d.n}`))))))),
    dificeis.length ? h('div.cart', h('h3', 'Onde vale a pena ajudar'), h('ul.objs', dificeis.map(({ u, n }) => h('li', ic('info'), h('span', h('b', u.titulo), ` (${u.discNome}): ${plural(n, 'pergunta', 'perguntas')} no caderno de erros.`))))) : null,
    duvidasPais(p), problemasPais(p), agendaPais(p), premiosPais(p),
    h('div.cart', h('h3', 'Como funciona'), h('ul.objs', ['A missão do dia junta revisão, matéria nova e contas. Demora 10 a 12 minutos.', 'O que se acerta volta passado 1, 3, 7, 16 e 35 dias, para ficar na memória. O que se erra volta no dia seguinte.', 'Não há relógios a contar nem castigos: quem erra recebe uma pista, tenta outra vez e vê a explicação.', 'O conteúdo segue as Aprendizagens Essenciais do ' + p.ano + '.º ano. A ordem das semanas é uma proposta: a escola pode dar a matéria por outra ordem.'].map(t => h('li', ic('certo'), h('span', t)))), h('p.nota', { style: 'margin-top:14px' }, 'Feito com Three.js, ícones Phosphor e as letras Grandstander, Bricolage Grotesque e Atkinson Hyperlegible Next. Contornos dos países: Natural Earth.')),
    btn('Cópia de segurança e definições', () => vai('perfil'), { i: 'definicoes', cls: 'claro toda' })))), { aba: null });
}
