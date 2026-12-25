// Resumo de uma ou mais unidades: o essencial das lições numa só página. Com as palavras tapadas, serve para testar a memória.
import { h, md, mdBlocos, $$, enche, num } from '../nucleo/util.js';
import { perfil } from '../nucleo/estado.js';
import { abre, progresso } from '../nucleo/aprender.js';
import { daUnidade, objetoDe } from '../nucleo/palavras.js';
import { marca, cala } from '../nucleo/voz.js';
import { som } from '../nucleo/som.js';
import { btn, ic, img, vai, topo, chip, ouve, estrelas, toast } from '../ui/base.js';
import { visual } from '../ui/visuais.js';
import { unidade } from '../../conteudo/plano.js';
import { capaDe, nomeDisc } from './mapa.js';
import { cuidadosDe } from './resolve.js';

const ROT = { truque: ['dica', 'Truque'], erro: ['quase', 'Cuidado'], exemplo: ['lapis', 'Exemplo'], compara: ['c_balanca', 'Não confundas'] };

/** Um cartão da lição, encolhido. Devolve nada para os que só fazem sentido na lição (verifica e explora). */
export function pedaco(c, disc) {
  if (c.t === 'verifica' || c.t === 'explora') return null;
  const e = h('article.res.' + c.t, h('div.cab', h('h3', { html: md(c.titulo) }), ouve(() => [e])), ROT[c.t] ? h('span.rot', ic(ROT[c.t][0]), ROT[c.t][1]) : null);
  if (c.t === 'compara') e.append(h('div.duo', [c.a, c.b].map((x, k) => h('div', { style: { '--c': `var(--k${k + 1})` } }, h('h4', { html: md(x.titulo) }), h('div.corpo', { html: mdBlocos(x.corpo) }), x.visual ? visual(x.visual, { licao: true }) : null))));
  else if (c.t === 'tabela') e.append(...[c.visual ? visual(c.visual, { licao: true }) : null, h('div', visual({ v: 'tabela', cab: c.cab, linhas: c.linhas }))].filter(Boolean));
  else if (c.t === 'exemplo') e.append(...[c.visual ? visual(c.visual, { licao: true }) : null, h('ol.passos-p', c.passos.map(x => h('li', { html: mdBlocos(x) })))].filter(Boolean));
  else e.append(...[h('div.corpo', { html: mdBlocos(c.corpo) }), c.visual ? visual(c.visual, { licao: true }) : null].filter(Boolean));
  marca(e, disc); return e;
}

/** Palavras para saber: o glossário da unidade, com a imagem do que cada palavra nomeia quando existe. */
function palavras(p, chaves, d) {
  const L = chaves.flatMap(c => daUnidade(p.ano, c)); if (!L.length) return null; const lg = L[0].lg === 'pt' ? null : L[0].lg;
  const e = h('article.res.palavras', h('div.cab', h('h3', 'Palavras para saber'), ouve(() => [e.querySelector('dl')])), h('dl.gloss', L.flatMap(x => { const o = objetoDe(x), t = h('strong', { lang: lg }, x.w); return [h('dt' + (o ? '.so-obj' : ''), o ? img(`media/objetos/${o}.webp`) : null, t), h('dd', { html: md(x.c) })]; })), btn('Treinar com cartões', () => vai(`cartoes/${d}/${chaves.map(c => c.split('/')[1]).join('+')}`), { i: 'cartas', cls: 'claro toda' }));
  marca(e, d); return e;
}
/** Como se responde nesta disciplina: os cuidados que dão pontos no teste. */
export function comoSe(p, d) { const c = cuidadosDe(p.ano, d), e = c && h('article.res.truque', h('div.cab', h('h3', 'No teste'), ouve(() => [e.querySelector('ul')])), h('span.rot', ic('dica'), 'Como se responde'), marca(c, d)); return e || null; }

export async function resumo(d, ids = '') {
  const p = perfil(), us = ids.split('+').map(id => unidade(p.ano, d, id)).filter(Boolean); if (!us.length) { vai('d/' + d); return null; }
  const L = await Promise.all(us.map(u => abre(p.ano, d + '/' + u.id))), um = us.length === 1 ? d + '/' + us[0].id : null;
  let tapado = false; const cimo = h('div.meio.largo'), corpo = h('div.meio.largo.pilha2', L.map((U, i) => h('section', um ? null : h('div.linha.cab-r', h('span.mini', img(capaDe(p.ano, U.chave))), h('div.cresce', h('h2', us[i].titulo), h('span', { style: 'font-size:1rem' }, estrelas(progresso(p, U.chave).estrelas)))), h('div.res-g', U.licao.map(x => pedaco(x, d)), palavras(p, [U.chave], d), i === L.length - 1 ? comoSe(p, d) : null))));
  // o que se tapa: as palavras a negrito e, nas tabelas, tudo menos a primeira coluna
  const alvos = [...$$('.res strong', corpo), ...$$('.res td:not(:first-child)', corpo).filter(x => !x.querySelector('strong') && x.textContent.trim())];
  const conta = () => enche(cimo, chip('Ler', !tapado, () => muda(false), 'olho'), chip('Tapar palavras', tapado, () => muda(true), 'tapar'), tapado ? h('span.sec', { style: 'margin-left:auto', role: 'status' }, `${num(alvos.filter(x => x.classList.contains('vista')).length)} de ${num(alvos.length)}`) : null);
  const muda = v => {
    tapado = v; cala(); corpo.classList.toggle('tapado', v);
    for (const x of alvos) { x.classList.remove('vista'); if (v) { x.setAttribute('role', 'button'); x.setAttribute('tabindex', 0); x.setAttribute('aria-label', 'Palavra tapada'); } else for (const a of ['role', 'tabindex', 'aria-label']) x.removeAttribute(a); }
    if (v) toast('Diz a palavra em voz alta e toca para confirmares.', 'dica', 3600); conta();
  };
  corpo.addEventListener('click', e => {
    const x = tapado && e.target.closest('.alvo-t'); if (!x || x.classList.contains('vista')) return;
    e.stopPropagation(); x.classList.add('vista'); x.removeAttribute('aria-label'); som('solta'); conta(); if (alvos.every(y => y.classList.contains('vista'))) { som('certo'); toast('Destapaste tudo. Quantas sabias?', 'certo'); }
  }, true);
  alvos.forEach(x => x.classList.add('alvo-t')); conta();
  return Object.assign(h('section.tela.resumo', { dados: { disc: d } }, topo({ voltar: um ? 'u/' + um : 'agenda', titulo: um ? us[0].titulo : 'Resumo de ' + nomeDisc(p.ano, d) }), h('div.barra-r', cimo), h('div.rola', corpo, um ? h('div.meio', { style: 'margin-top:22px' }, btn('Treinar esta unidade', () => vai(`u/${um}/treino`), { i: 'treinoc', cls: 'toda' })) : null)), { aba: null });
}
