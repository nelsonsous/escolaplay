// Mapa (ecrã inicial com o mundo 3D), disciplina e unidade.
import { h, md, num, hoje, plural, dias, $$ } from '../nucleo/util.js';
import { nivel, seqViva, perfil } from '../nucleo/estado.js';
import { missao, foco, passo, progresso, MAXE, porDisciplina, totalEstrelas, semana, devidos, abre, PERIODO } from '../nucleo/aprender.js';
import { DISCIPLINAS, todasUnidades, revisoes, unidade } from '../../conteudo/plano.js';
import { btn, ic, img, pip, avatar, vai, topo, redondo, estrelas, barra, ouve, folha } from '../ui/base.js';
import { som } from '../nucleo/som.js';
import { marca } from '../nucleo/voz.js';
import { testesNoMapa } from './agenda.js';
import { daUnidade, sabidas } from '../nucleo/palavras.js';
import { tiposDe, temInfinito, proprios } from '../nucleo/infinito.js';
import { temFala, ditas, conversas } from '../nucleo/fala.js';
import { daUnidade as duvidasDe, estado as estadoDuvida } from '../nucleo/duvidas.js';

export const capaDe = (ano, chave) => `media/capas/${ano}-${chave.replace('/', '-')}.webp`;
export const nomeDisc = (ano, d) => DISCIPLINAS(ano).find(x => x.id === d)?.nome || '';
const PASSO = { video: ['play', 'Ver o vídeo', 'Vídeo'], licao: ['livro', 'Aprender a teoria', 'Teoria'], lab: ['cubo', 'Explorar em 3D', 'Laboratório'], treino: ['treinoc', 'Treinar', 'Exercícios'], resolve: ['escrita', 'Resolver no caderno', 'Caderno'], prova: ['trofeu', 'Fazer a prova', 'Prova'], revisao: ['rever', 'Rever', 'Revisão'], contas: ['c_maismenos', 'Contas', 'Contas de cabeça'] };
export { PASSO };

/** Cartão de unidade com capa, estrelas e o estado. */
export function cartaoUnidade(p, u, { canto } = {}) {
  const c = u.disc + '/' + u.id, g = progresso(p, c); return h('button.capa', { type: 'button', dados: { disc: u.disc }, onclick: () => { som('toque'); vai('u/' + c); } },
    h('div.im', img(capaDe(p.ano, c), ''), canto ? h('span.canto', canto) : null), h('div.tx', h('b', u.titulo), estrelas(g.estrelas)));
}

export function cabecaPerfil(p) {
  const n = nivel(p.xp), s = seqViva(p); return h('header.cabeca', h('button.quem', { type: 'button', 'aria-label': 'O teu perfil', onclick: () => vai('perfil') }, avatar(p.avatar), h('span.cresce', h('b', p.nome), h('span.linha', { style: 'gap:7px' }, h('small', 'Nível ' + n.n), barra(n.f)))), h('span.conta', { 'aria-label': plural(totalEstrelas(p), 'estrela', 'estrelas') }, ic('estrela'), totalEstrelas(p)), h('span.conta.fogo' + (s ? '' : '.apagado'), { 'aria-label': plural(s, 'dia seguido', 'dias seguidos') }, ic('chama'), s));
}

function cartaoMissao(p) {
  const m = missao(p), fim = m.feito >= m.passos.length, x = m.passos[m.feito], u = x?.u ? unidade(p.ano, ...x.u.split('/')) : null, disc = x?.u?.split('/')[0];
  if (fim) return h('div.missao.feita', p.ano === 3 ? pip('taca', 'pip') : ic('trofeu'), h('div.cresce', h('h2', 'Missão cumprida!'), h('p', 'Amanhã há outra. Se te apetecer, explora ou treina mais um bocadinho.')));
  const nome = { revisao: 'Rever o que já sabes', contas: 'Contas de cabeça' }[x.t] || u?.titulo;
  return h('div.missao', { dados: disc ? { disc } : {} }, u ? h('div.mi', img(capaDe(p.ano, x.u), '', { loading: 'eager' })) : p.ano === 3 ? h('div.mi.liso', pip(x.t === 'revisao' ? 'lupa' : 'escreve', 'pip')) : h('div.mi.liso', ic(PASSO[x.t][0])),
    h('div.cresce', h('small.linha', { style: 'gap:8px' }, h('b', 'Missão de hoje'), h('span.pontos', { role: 'img', 'aria-label': `${m.feito} de ${m.passos.length} passos feitos` }, m.passos.map((_, i) => h('i' + (i < m.feito ? '.f' : i === m.feito ? '.a' : ''))))), h('h2', nome), h('p', PASSO[x.t][2])),
    btn(m.feito ? 'Continuar' : 'Começar', () => vai('missao'), { i: 'play' }));
}

/** Antes de o período começar e na primeira semana: uma revisão de cada disciplina, das que ainda não estão feitas. */
function fitaRevisoes(p) {
  const l = DISCIPLINAS(p.ano).map(d => revisoes(p.ano, d.id).map(u => ({ ...u, disc: d.id })).filter(u => progresso(p, d.id + '/' + u.id).estrelas < MAXE)), f = []; for (let i = 0; f.length < 10 && l.some(x => x[i]); i++) for (const x of l) if (x[i]) f.push(x[i]);
  return f.length ? [h('h2.sep', 'Rever o 1.º período'), h('div.fita', f.slice(0, 10).map(u => cartaoUnidade(p, u, { canto: nomeDisc(p.ano, u.disc) })))] : null;
}

export function mapa() {
  const p = perfil(), s = semana(), ds = porDisciplina(p), us = todasUnidades(p.ano), falta = dias(hoje(), PERIODO.inicio);
  const agora = us.filter(u => s === 0 ? u.semana === 1 : s > 11 ? progresso(p, u.disc + '/' + u.id).estrelas < MAXE : u.semana === s || (u.semana < s && u.semana > s - 2 && progresso(p, u.disc + '/' + u.id).estrelas < 2)).slice(0, 10), dev = devidos(p).length;
  const mundo = h('div.mundo', { dados: { mundo: p.ano } }, h('img.fallback', { src: `media/mundos/${p.ano}.webp`, alt: '', draggable: 'false' }));
  const painel = h('div.painel', h('div.pux'), cartaoMissao(p), testesNoMapa(p),
    h('h2.sep', 'Disciplinas'), h('div.discs', ds.map(d => h('button.disc', { type: 'button', dados: { disc: d.id }, onclick: () => { som('toque'); vai('d/' + d.id); } }, h('span.bola', ic(d.id)), h('b', d.nome), h('span.linha', { style: 'gap:6px' }, barra(d.m / 100))))),
    h('h2.sep', s === 0 ? `Para começar a ${falta === 1 ? 'partir de amanhã' : '4 de janeiro'}` : s > 11 ? 'O que ainda falta' : `Semana ${s} do 2.º período`), agora.length ? h('div.fita', agora.map(u => cartaoUnidade(p, u, { canto: nomeDisc(p.ano, u.disc) }))) : h('p.sec', 'Está tudo feito. Que orgulho!'),
    s < 2 ? fitaRevisoes(p) : null,
    dev ? h('button.cart.linha.toque', { type: 'button', style: 'width:100%;text-align:left;margin-top:14px', onclick: () => vai('revisao') }, h('span.bola2', ic('rever')), h('span.cresce', h('b', 'Revisão'), h('br'), h('small.sec', plural(dev, 'pergunta à tua espera', 'perguntas à tua espera'))), ic('dir')) : null);
  return Object.assign(h('section.tela.mapa', h('div.rola', mundo, painel), cabecaPerfil(p)), { aba: 'mapa', mundo });
}

export function disciplina(d) {
  const p = perfil(), D = DISCIPLINAS(p.ano).find(x => x.id === d); if (!D) return mapa(); const s = semana(), g = porDisciplina(p).find(x => x.id === d), f = D.unidades.find(u => u.semana <= Math.max(1, s) && progresso(p, d + '/' + u.id).estrelas < MAXE);
  return Object.assign(h('section.tela.cor-topo', { dados: { disc: d } }, topo({ voltar: 'mapa', titulo: D.nome, direita: h('span.conta', ic('estrela'), `${g.estrelas}/${g.max}`) }), h('div.rola', h('div.meio.largo.pilha', h('div.faixa', h('div.cresce', h('h1', D.nome), h('p', D.unidades.length + ' unidades no 2.º período')), h('span.gr', ic(d))),
    h('div.grelha', D.unidades.map(u => cartaoUnidade(p, { ...u, disc: d }, { canto: u.semana === s ? 'Esta semana' : f && u.id === f.id ? 'A seguir' : 'Semana ' + u.semana }))),
    D.revisoes?.length ? [h('div', h('h2.sep', 'Revisões do 1.º período'), h('p.sec', p.ano === 3 ? 'Coisas que já aprendeste. É bom voltar a elas.' : 'Matéria que já deste e que volta a fazer falta nos testes.')), h('div.grelha', D.revisoes.map(u => cartaoUnidade(p, { ...u, disc: d })))] : null, btn('Teste de treino a ' + D.nome, () => vai('teste/' + d), { i: 'teste', cls: 'claro toda' })))), { aba: 'mapa' });
}

export async function ecraUnidade(d, id) {
  const p = perfil(), u = unidade(p.ano, d, id); if (!u) return mapa(); const c = d + '/' + id, U = await abre(p.ano, c), g = progresso(p, c), x = p.unid[c] || {}, prox = passo(p, { ...u, disc: d });
  const passos = [
    u.video && ['video', 'Vê', u.videoTitulo || 'Um vídeo curto', 'play', !!x.vid, 'video/' + c],
    ['licao', 'Aprende', `A teoria em ${plural(U.licao.length, 'cartão', 'cartões')}, com figuras`, 'livro', !!g.lic, 'u/' + c + '/licao', x.pos && !g.lic ? `Ficaste no cartão ${x.pos + 1}` : null],
    u.lab && ['lab', 'Explora', 'Mexe e descobre em 3D', 'cubo', !!x.lab?.length, 'lab/' + c],
    ['treino', 'Treina', g.sei ? `Já sabes ${g.sei} de ${U.exercicios.length} exercícios` : `${U.exercicios.length} exercícios com explicação`, 'treinoc', g.sei >= 10, 'u/' + c + '/treino', null, g.sei / U.exercicios.length],
    U.caderno && ['resolve', 'Resolve', x.res ? `${Math.round(g.res * 100)} % do caderno feito` : 'No caderno, com resolução e pontos', 'escrita', g.res >= 1, 'u/' + c + '/resolve', null, g.res],
    ['prova', 'Prova-te', g.prova ? `Melhor resultado: ${num(g.prova)} %` : '10 perguntas, sem ajudas', 'trofeu', g.prova >= 80, 'u/' + c + '/prova'],
  ].filter(Boolean);
  const obj = h('div.cart', h('div.linha', h('h3.cresce', 'No fim, consegues dizer:'), ouve(() => [obj.querySelector('ul')])), h('ul.objs', U.objetivos.map(o => h('li', ic(g.estrelas === MAXE ? 'certo' : 'alvo'), h('span', { html: md(o) }))))); marca(obj, d);
  const atalho = (i, t, s, r) => h('button.cart.linha.toque', { type: 'button', onclick: () => { som('toque'); vai(r); } }, h('span.bola2', ic(i)), h('span.cresce', h('b', t), h('small.sec', s)), ic('dir'));
  const res = atalho('resumo', 'Resumo', 'O essencial numa página, com palavras para tapar', 'resumo/' + c), fol = U.caderno ? atalho('impressora', 'Folhas em papel', 'Teoria, exercícios e soluções para imprimir', 'papel/' + c) : null, inf = temInfinito(tiposDe(U, c, p.ano, await proprios(p.ano, c))) ? atalho('infinito', 'Treino infinito', x.in ? `${plural(x.in, 'pergunta feita', 'perguntas feitas')}, ${num(x.im)} seguidas no máximo` : 'Perguntas sempre novas, até quereres parar', `u/${c}/infinito`) : null, prob = p.ano === 3 && ['mat/problemas', 'mat/rev-contas'].includes(c) ? atalho('cerebro', 'Problemas passo a passo', 'Ler, pensar, calcular e responder', 'problemas') : null, tw = daUnidade(p.ano, c).length, sw = sabidas(p, c), nf = ditas(p, c), cf = conversas(p, c), voz = temFala(p.ano, c) ? atalho('falar', 'Fala', nf ? `${plural(nf, 'frase dita', 'frases ditas')} de 8${cf ? ' e a conversa' : ''}` : 'Diz 8 frases, compara a voz e conversa', 'fala/' + c) : null;
  const dvs = await duvidasDe(p.ano, c).catch(() => []), dn = dvs.filter(y => estadoDuvida(p, y) === 0).length, duv = dvs.length ? atalho('duvida', 'Tenho uma dúvida', dn ? `${plural(dn, 'dúvida', 'dúvidas')} por esclarecer` : `${dvs.length} perguntas que muitos fazem, com a explicação`, 'duvidas/' + c) : null;
  const pal = tw ? h('button.cart.linha.toque', { type: 'button', onclick: () => { som('toque'); vai('cartoes/' + c); } }, h('span.bola2', ic('cartas')), h('span.cresce', h('b', 'Palavras'), h('small.sec', sw ? `Já sabes ${sw} de ${tw}` : `${tw} cartões para virar`), sw ? barra(sw / tw) : null), sw === tw ? h('span', { style: 'color:var(--bom)' }, ic('certo')) : ic('dir')) : null;
  return Object.assign(h('section.tela.unidade', { dados: { disc: d } }, h('div.rola', h('div.heroi', img(capaDe(p.ano, c), '', { loading: 'eager', fetchpriority: 'high' }), redondo('voltar', 'Voltar', () => vai('d/' + d))),
    h('div.meio.largo.corpo-u', h('div', h('span.selo', ic(d), nomeDisc(p.ano, d) + (u.rev ? ' · 1.º período' : ' · Semana ' + u.semana)), h('div.linha', { style: 'margin-top:8px;align-items:flex-start' }, h('h1.cresce', u.titulo), h('span', { style: 'font-size:1.35rem;padding-top:3px' }, estrelas(g.estrelas))), h('p.sec', { html: md(u.resumo), style: 'margin-top:6px' })),
      h('div.duas', h('div.trilho', passos.map(([k, t, s, i, ok, r, nota, f]) => h('button.etapa' + (ok ? '.ok' : '') + (k === prox ? '.agora' : ''), { type: 'button', onclick: () => { som('toque'); vai(r); } }, h('span.bola', ic(ok ? 'visto' : i)), h('span.cresce', h('b', t), h('small', nota || s), f ? barra(f) : null), k === prox ? h('span.ja', 'Agora') : ic('dir')))), h('div.pilha', obj, duv, prob, voz, inf, res, pal, fol)))),
    prox ? h('footer.rodape.sobre', h('div.meio', btn(PASSO[prox][1], () => vai(passos.find(y => y[0] === prox)[5]), { i: PASSO[prox][0], cls: 'toda' }))) : null), { aba: null });
}
