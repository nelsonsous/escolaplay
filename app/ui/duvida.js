// «Tenho uma dúvida»: as perguntas que muitos fazem, a procura do que se escreve ou dita, e cada explicação com voz, figura, mais fundo e outras maneiras de ver.
// Abre-se numa folha por cima da lição e dos exercícios (abreDuvida) ou numa página inteira (app/ecras/duvidas.js).
import { h, md, mdBlocos, enche } from '../nucleo/util.js';
import { marca, cala, lgDe } from '../nucleo/voz.js';
import { aquece } from '../nucleo/gravada.js';
import { som } from '../nucleo/som.js';
import { abre } from '../nucleo/aprender.js';
import { daUnidade, parecidas, procura, estado, marca as marcaDuvida, pergunta } from '../nucleo/duvidas.js';
import { unidade } from '../../conteudo/plano.js';
import { btn, ic, ouve, folha, toast, vai, pip } from './base.js';
import { visual } from './visuais.js';
import { pedaco } from './pedaco.js';

const nomeDe = (p, unid) => unidade(p.ano, ...unid.split('/'))?.titulo || '', discDe = x => x.unid.split('/')[0];

/** Uma pergunta numa lista. onde: mostra também a unidade a que pertence; selo: diz que está por esclarecer. */
export function linhaDuvida(p, x, abrir, onde, selo = true) {
  const t = h('h3', { html: md(x.q) }), e = estado(p, x); marca(t, discDe(x));
  return h('div.dv-l', { dados: { disc: discDe(x) } }, ouve(() => [t], 'Ouvir a pergunta'), h('button.dv-q', { type: 'button', onclick: () => { som('toque'); cala(); abrir(x); } }, h('span.cresce', t, onde ? h('small.sec', nomeDe(p, x.unid)) : null, e === 0 && selo ? h('span.selo', 'Por esclarecer') : null), ic(e ? 'certo' : 'dir', e ? 'sei' : '')));
}

/** Uma linha que leva a outro sítio ou, com cartao, abre ali mesmo um cartão da teoria. */
function atalho(d, i, titulo, sub, faz, cartao) {
  const b = h('button.dv-q', { type: 'button', onclick: () => { som('toque'); if (!cartao) return faz(); faz?.(); const k = pedaco(cartao, d); l.replaceWith(k); k.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }, h('span.cresce', h('h3', { html: md(titulo) }), sub ? h('small.sec', sub) : null), ic(cartao ? 'baixo' : 'dir')), l = h('div.dv-l', { dados: { disc: d } }, h('span.bola2', ic(i)), b); return l;
}
/** Uma dúvida explicada. No fim, a criança diz se já percebeu; se ainda não, vê outras maneiras e a dúvida fica na lista. sair: pode-se ir ao vídeo e ao laboratório? */
function explica(p, x, { feito, sair }) {
  const d = discDe(x), q = h('h3.dv-t', { html: md(x.q) }), r = h('div.corpo', { html: mdBlocos(x.r) }), fundo = h('div.corpo', { html: mdBlocos(x.mais || '') }), fim = h('div.dv-f');
  const mais = h('div.dv-m', { hidden: true }, h('div.linha', h('h4.cresce', 'Mais a fundo'), ouve(() => [fundo], 'Ouvir mais a fundo')), fundo), bMais = x.mais ? btn('Quero saber mais', () => { bMais.remove(); mais.hidden = false; mais.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, { i: 'mais', cls: 'claro toda' }) : null;
  const e = h('article.dv', { dados: { disc: d } }, h('div.cab', q, ouve(() => [q, r])), r, x.visual ? visual(x.visual, { licao: true }) : null, bMais, x.mais ? mais : null, fim); marca(e, d);
  const sim = () => { marcaDuvida(p, x, true); som('certo'); toast('Boa! Dúvida esclarecida.', 'certo'); feito(); };
  const nao = async () => {
    marcaDuvida(p, x, false); som('solta'); const U = await abre(p.ano, x.unid), u = unidade(p.ano, ...x.unid.split('/')), ja = new Set((x.c || []).map(n => n - 1)), i = U.licao.findIndex((k, n) => k.t === 'exemplo' && !ja.has(n)); if (i >= 0) ja.add(i);
    const cartoes = [...ja].filter(n => U.licao[n] && !['verifica', 'explora'].includes(U.licao[n].t)).map(n => { const k = U.licao[n], ex = k.t === 'exemplo'; return atalho(d, ex ? 'lapis' : 'livro', k.titulo, ex ? 'Um exemplo passo a passo' : 'O cartão da teoria', null, k); });
    enche(fim, h('div.linha', p.ano === 3 ? pip('pensa', 'pip-m') : null, h('p.cresce', h('b', 'Não faz mal. '), 'Vê de outra maneira. A dúvida fica na tua lista e na página para os pais.')), h('div', cartoes, sair && u.video ? atalho(d, 'play', 'Vê o vídeo', u.videoTitulo || 'Um vídeo curto', () => vai('video/' + x.unid)) : null, sair && u.lab ? atalho(d, 'cubo', 'Explora em 3D', 'Mexe e descobre no laboratório', () => vai('lab/' + x.unid)) : null), btn('Agora já percebi', sim, { i: 'visto', cls: 'toda' })); fim.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  fim.append(h('p', h('b', 'E agora, já percebes?')), h('div.linha', btn('Ainda não', nao, { cls: 'claro cresce' }), btn('Já percebi', sim, { i: 'visto', cls: 'cresce' })));
  return e;
}

/**
 * As dúvidas com procura. unid: a unidade onde se está; cartao: o cartão da lição (0 é o primeiro); texto: uma pergunta e a sua explicação, para pôr à frente as dúvidas parecidas; x: abre logo esta dúvida;
 * vazio: o que se mostra sem procurar, em vez das dúvidas da unidade; sair: pode-se ir para outro ecrã; fecha: chama-se quando uma dúvida fica esclarecida. Devolve { el, volta }: volta() regressa à lista e dá true se havia uma dúvida aberta.
 */
export function painelDuvidas(p, { unid = '', cartao = -1, texto = '', x: logo, vazio, sair, fecha } = {}) {
  const campo = h('input.escr', { type: 'text', maxlength: 200, placeholder: 'Escreve ou dita a dúvida', 'aria-label': 'Escreve ou dita a tua dúvida', autocomplete: 'off', autocapitalize: 'sentences', spellcheck: 'false', enterkeyhint: 'search' }), limpa = h('button.dv-x', { type: 'button', hidden: true, 'aria-label': 'Apagar o que escrevi', onclick: () => { som('toque'); campo.value = ''; muda(); campo.focus(); } }, ic('fechar'));
  const nota = h('p.sec.peq', 'Para ditar, toca no microfone do teclado.'), res = h('div.pilha', { 'aria-live': 'polite' }), lista = h('div.dv-p', h('div.dv-c', ic('lupa'), campo, limpa), nota, res), el = h('div.dv-w', lista); let aberta = null, vez = 0, espera = 0, alto = 0;
  const rolo = () => el.closest('.corpo, .rola'), linha = (z, onde = z.unid !== unid) => linhaDuvida(p, z, mostra, onde), grupo = (t, l) => l.length ? h('section.dv-g', t ? h('h2', t) : null, l) : null;
  function mostra(z) {
    campo.blur(); if (!aberta) alto = rolo()?.scrollTop || 0; aquece(z.unid + '.duv', 0); aberta = explica(p, z, { sair, feito: () => fecha ? fecha() : volta() });
    enche(el, h('button.lig.dv-v', { type: 'button', onclick: () => { som('toque'); volta(); } }, ic('voltar'), 'Outras dúvidas'), aberta); const r = rolo(); if (r) r.scrollTop = 0;
  }
  function volta() { if (!aberta) return false; cala(); aberta = null; enche(el, lista); muda(true); return true; }
  /** Sem nada escrito: as dúvidas do cartão ou do exercício onde se está, e depois as outras da unidade. */
  async function base() {
    if (vazio) return [await vazio(mostra)].flat(); if (!unid) return []; const L = texto ? await parecidas(p.ano, unid, texto) : await daUnidade(p.ano, unid), aqui = texto ? L.slice(0, 2) : L.filter(z => z.c?.includes(cartao + 1)), resto = L.filter(z => !aqui.includes(z));
    return [grupo(texto ? 'Talvez seja isto' : 'Sobre este cartão', aqui.map(z => linha(z))), grupo(aqui.length ? 'Outras desta unidade' : 'O que muitos perguntam', resto.map(z => linha(z)))];
  }
  async function busca(t) {
    const R = await procura(p.ano, t, unid), n = R.palavras.length + R.duvidas.length + R.cartoes.length, resto = !n && unid ? await daUnidade(p.ano, unid) : [];
    const gloss = R.palavras.map(g => { const lg = lgDe(discDe(g)), dl = h('dl.gloss', h('dt', h('strong', { lang: lg === 'pt' ? null : lg }, g.w)), h('dd', { html: md(g.d) })); marca(dl, discDe(g)); return h('div.dv-l.dv-w1', { dados: { disc: discDe(g) } }, ouve(() => [dl], 'Ouvir o que quer dizer'), dl); });
    const teoria = R.cartoes.map(c => atalho(discDe(c), 'livro', c.k.titulo, c.titulo, () => { campo.blur(); aquece(c.unid, 0); }, c.k));
    const guarda = h('div.dv-n', h('p', h('b', n ? 'Não é isto que queres saber?' : 'Ainda não sei responder a isso.')), btn('Guardar a pergunta', () => { pergunta(p, campo.value.trim() || t, unid); som('certo'); toast('Guardada na página para os pais.', 'certo', 3200); campo.value = ''; campo.blur(); muda(); }, { i: 'conversa', cls: 'claro toda' }));
    return [...gloss, grupo('', R.duvidas.map(z => linha(z))), grupo('Na teoria', teoria), guarda, grupo('Vê se é uma destas', resto.map(z => linha(z)))];
  }
  async function muda(ficar) {
    const meu = ++vez, t = campo.value.trim(), pesquisa = t.length > 2; limpa.hidden = !campo.value; nota.hidden = pesquisa; const l = await (pesquisa ? busca(t) : base()); if (meu !== vez || aberta) return; enche(res, l); if (ficar === true) requestAnimationFrame(() => { const r = rolo(); if (r) r.scrollTop = alto; });
  }
  campo.addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(muda, campo.value.trim().length > 2 ? 260 : 0); }); campo.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); campo.blur(); } });
  if (unid) aquece(unid + '.duv', 300); if (logo) mostra(logo); else muda(); return { el, volta, escreve(t) { campo.value = t; muda(); } };
}

/** A mesma coisa numa folha por cima do que se está a fazer. */
export function abreDuvida(p, op = {}) { cala(); const f = folha('Tenho uma dúvida', fecha => painelDuvidas(p, { ...op, fecha }).el); f.el.classList.add('f-duv'); if (op.unid) f.el.dataset.disc = op.unid.split('/')[0]; return f; }
