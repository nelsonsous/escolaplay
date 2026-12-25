// Cartões de palavras: lê a pista, lembra-te da palavra, vira o cartão e vê se sabias. Os que faltam voltam ao fim do baralho.
import { h, md, enche, plural, baralha, calmo } from '../nucleo/util.js';
import { perfil } from '../nucleo/estado.js';
import { foco } from '../nucleo/aprender.js';
import { objetoDe, daUnidade, cartasDevidas, registaCarta, sabidas, fase, confereEscrita, letrasCertas } from '../nucleo/palavras.js';
import { DISCIPLINAS, unidade } from '../../conteudo/plano.js';
import { btn, ic, img, pip, vai, topo, chip, barra, redondo, confetes } from '../ui/base.js';
import { anel } from '../ui/jogador.js';
import { som } from '../nucleo/som.js';
import { fala, cala, leElementos, marca } from '../nucleo/voz.js';
import { premeia } from '../nucleo/medalhas.js';
import { capaDe, nomeDisc } from './mapa.js';

let modo = 'virar', trocado = false, discE = null;
const PERG = { en: 'Como se diz em inglês?', fr: 'Como se diz em francês?', pt: 'Que palavra é?' };

/** Entrada: o que está por rever e as unidades de cada disciplina. */
function entrada(p) {
  const D = DISCIPLINAS(p.ano), n = cartasDevidas(p).length, corpo = h('div.pilha'); discE = D.some(d => d.id === discE) ? discE : foco(p)?.disc || 'mat'; const tela = h('section.tela', topo({ voltar: 'treino', titulo: 'Cartões' }));
  const pinta = () => { tela.dataset.disc = discE; enche(corpo, h('div.fita', D.map(d => chip(d.nome, d.id === discE, () => { discE = d.id; pinta(); }, d.id))), h('div.grelha', { style: { '--min': '290px' } }, D.filter(d => d.id === discE).flatMap(d => [...d.unidades, ...d.revisoes || []]).map(u => { const c = discE + '/' + u.id, t = daUnidade(p.ano, c).length, s = sabidas(p, c); return h('button.cart.linha.toque', { type: 'button', onclick: () => { som('toque'); vai('cartoes/' + c); } }, h('span.mini', img(capaDe(p.ano, c))), h('span.cresce', h('b', u.titulo), h('small.sec', s ? `Já sabes ${s} de ${t}` : plural(t, 'palavra', 'palavras')), s ? barra(s / t) : null), s === t ? h('span', { style: 'color:var(--bom)' }, ic('certo')) : ic('dir')); }))); };
  pinta(); tela.append(h('div.rola', h('div.meio.largo.pilha', h('p.sec', 'Lê a pista, pensa na palavra e vira o cartão. O que ainda não sabes volta mais depressa.'), n ? btn(`Rever ${plural(Math.min(n, 15), 'cartão', 'cartões')}`, () => vai('cartoes/rever'), { i: 'rever', cls: 'toda' }) : null, corpo))); return Object.assign(tela, { aba: 'treino' });
}

export function cartoes(d, ids = '') {
  const p = perfil(); if (!d) return entrada(p); const us = ids.split('+').filter(u => unidade(p.ano, d, u)), rever = d === 'rever';
  const L = rever ? cartasDevidas(p).slice(0, 15) : us.flatMap(u => daUnidade(p.ano, d + '/' + u)).sort((a, b) => (fase(p, a) ?? -1) - (fase(p, b) ?? -1)).slice(0, 20); if (!L.length) return entrada(p);
  return baralho(p, L, { disc: rever ? null : d, volta: rever || !us.length ? 'cartoes' : us.length > 1 ? 'agenda' : `u/${d}/${us[0]}` });
}

function baralho(p, L, { disc, volta }) {
  let fila = baralha(L), total = L.length, x, cx, virada, ajuda, moveu, xp = 0, ocupado = false; const t0 = Date.now(), falhou = new Set(), vistas = new Set(), feitas = new Set(), linguas = L.some(y => y.lg !== 'pt');
  const bar = barra(0), cont = h('span.cont'), pilha = h('div.fc-p'), pe = h('footer.rodape'), modos = h('div.linha.fc-modos'), tela = h('section.tela.leitor.fc-e', { dados: { disc: disc || L[0].disc } }, h('header.topo', redondo('fechar', 'Sair dos cartões', () => { cala(); vai(volta); }), bar, cont), modos, h('div.fc-m', pilha), pe);
  const pintaModos = () => enche(modos, chip('Virar', modo === 'virar', () => { modo = 'virar'; pintaModos(); poe(); }, 'cartas'), chip('Escrever', modo === 'escrever', () => { modo = 'escrever'; pintaModos(); poe(); }, 'lapis'), modo === 'virar' ? redondo('repetir', trocado ? 'Começar pela pista' : 'Começar pela palavra', () => { trocado = !trocado; poe(); }, trocado ? 'cor' : '') : null);
  const diz = () => fala(x.w, x.lg), palavra = () => h('div.fc-w', { lang: x.lg === 'pt' ? null : x.lg, style: { '--l': Math.max(6, ...x.w.split(' ').map(s => s.length)) } }, x.w), pista = cls => marca(h('div.' + cls, { html: md(x.c) }), x.disc), voz = (f, r) => h('button.ouve', { type: 'button', 'aria-label': r, onclick: e => { e.stopPropagation(); f(); } }, ic('ouvir'));

  function poe() {
    if (!fila.length) return acaba(); cala(); x = fila[0]; virada = ajuda = false; tela.dataset.disc = x.disc; pilha.dataset.r = Math.min(2, fila.length - 1); bar.style.setProperty('--f', feitas.size / total); cont.textContent = `${feitas.size}/${total}`;
    const inv = trocado && modo === 'virar', ob = objetoDe(x), cena = capa => ob && !capa ? h('div.fc-im.fc-ob', img(`media/objetos/${ob}.webp`, '', { loading: 'eager' })) : h('div.fc-im', img(capaDe(p.ano, x.chave), '', { loading: 'eager' }), h('span', unidade(p.ano, x.disc, x.chave.split('/')[1])?.titulo)), campo = modo === 'escrever' ? h('input.escr', { type: 'text', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'none', spellcheck: false, enterkeyhint: 'done', lang: x.lg, 'aria-label': 'Escreve a palavra', onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); corrige(campo); } }, oninput: () => { const b = pe.querySelector('.principal'); if (b) b.disabled = !campo.value.trim(); } }) : null;
    const a = h('div.fc-l.fc-a', cena(inv), h('div.fc-c', h('small.fc-q', inv ? 'O que quer dizer?' : campo && x.lg === 'pt' ? 'Escreve a palavra' : PERG[x.lg]), inv ? palavra() : pista('fc-t'), campo), inv || p.ano === 3 ? voz(() => inv ? diz() : leElementos([a.querySelector('.fc-t')]), 'Ouvir') : null);
    const b = h('div.fc-l.fc-b', cena(), h('div.fc-c', h('div.fc-res'), inv ? pista('fc-t') : palavra(), inv ? h('div.fc-d', { lang: x.lg }, x.w) : pista('fc-d')), voz(diz, 'Ouvir a palavra'));
    const f = h('div.fc', a, b); cx = h('div.fc-x', h('span.fc-sim', 'Já sei'), h('span.fc-nao', 'Ainda não'), f); arrasta(cx); f.addEventListener('click', e => { if (moveu || e.target.closest('button,input') || (campo && !virada)) return; virada ? f.classList.toggle('fc-v') : vira(); }); enche(pilha, cx); if (!calmo()) cx.animate([{ transform: 'scale(.95) translateY(11px)', opacity: .6 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'ease-out' });
    if (inv && x.lg !== 'pt') { const esta = x; setTimeout(() => esta === x && tela.isConnected && diz()); }
    enche(pe, h('div.meio', campo ? [h('button.btn.claro.so-i', { type: 'button', 'aria-label': 'Ouvir a palavra e escrever', onclick: () => { ajuda = true; diz(); campo.focus(); } }, ic('ouvir')), Object.assign(btn('Confirmar', () => corrige(campo), { i: 'visto', cls: 'cresce principal' }), { disabled: true })] : btn(inv ? 'Ver o que quer dizer' : 'Ver a palavra', () => vira(), { i: 'rodar', cls: 'toda' })));
  }
  function vira(res) {
    virada = true; som('escolhe'); cx.querySelector('.fc').classList.add('fc-v'); if (!trocado && x.lg !== 'pt' || res) diz();
    enche(pe, h('div.meio', res ? btn(fila.length > 1 || res === 'mal' ? 'Continuar' : 'Acabar', () => responde(res === 'certo'), { i: 'seguir', depois: true, cls: 'toda' }) : [btn('Ainda não', () => responde(false), { i: 'repetir', cls: 'claro cresce' }), btn('Já sei', () => responde(true), { i: 'visto', cls: 'cresce' })]));
  }
  function corrige(campo) {
    const v = campo.value.trim(); if (!v || virada) return; campo.blur(); const r = confereEscrita(x, v), certo = r === 'certo'; som(certo ? 'certo' : 'quase'); cx.querySelector('.fc').classList.add(certo ? 'fc-ok' : 'fc-quase');
    enche(cx.querySelector('.fc-res'), certo ? [ic('certo'), h('b', ajuda ? 'Bem escrita!' : 'Certo!')] : [h('small', r === 'acento' ? 'Faltou só o acento. Escreveste:' : 'Escreveste:'), h('span.fc-esc', letrasCertas(x.art && v.toLowerCase().startsWith(x.art) ? x.w : x.nu, v).map(([l, ok]) => h(ok ? 'span' : 'u', l)))]); vira(certo && !ajuda ? 'certo' : 'mal');
  }
  async function responde(sabia) {
    if (ocupado) return; ocupado = true; cala(); const y = x, k = y.chave + y.w; xp += registaCarta(p, y, sabia); if (!vistas.has(k)) { vistas.add(k); if (!sabia) falhou.add(y); } fila.shift(); if (sabia) { feitas.add(k); som('certo'); } else { fila.splice(Math.min(fila.length, 4), 0, y); som('solta'); }
    if (!calmo()) await cx.animate([{ transform: cx.style.transform || 'none', opacity: 1 }, { transform: `translateX(${sabia ? 120 : -120}%) rotate(${sabia ? 16 : -16}deg)`, opacity: 0 }], { duration: 240, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {}); ocupado = false; poe();
  }
  /** Com o cartão virado, arrastar para a direita é «Já sei» e para a esquerda «Ainda não». */
  function arrasta(e) {
    let x0 = null, dx = 0; const forca = v => { e.style.setProperty('--s', Math.max(0, Math.min(1, v / 90))); e.style.setProperty('--n', Math.max(0, Math.min(1, -v / 90))); };
    e.addEventListener('pointerdown', o => { moveu = false; if (!virada || modo !== 'virar' || o.target.closest('button')) return; x0 = o.clientX; dx = 0; });
    e.addEventListener('pointermove', o => { if (x0 == null) return; dx = o.clientX - x0; if (Math.abs(dx) > 6 && !moveu) { moveu = true; try { e.setPointerCapture(o.pointerId); } catch { /* ponteiro já largado */ } } if (moveu) { e.style.transform = `translateX(${dx}px) rotate(${dx / 24}deg)`; forca(dx); } });
    const larga = () => { if (x0 == null) return; x0 = null; if (Math.abs(dx) > 95) return responde(dx > 0); if (moveu && !calmo()) e.animate([{ transform: e.style.transform }, { transform: 'none' }], { duration: 200, easing: 'ease-out' }); e.style.transform = ''; forca(0); }; e.addEventListener('pointerup', larga); e.addEventListener('pointercancel', () => { dx = 0; larga(); });
  }
  function acaba() {
    premeia(p); const boas = total - falhou.size, f = boas / total; som('fim'); confetes(f > .8 ? 130 : 70); const F = [...falhou], min = Math.max(1, Math.round((Date.now() - t0) / 60000));
    const novo = h('section.tela', { dados: { disc: disc || 'em' } }, h('div.rola', { style: 'padding-top:calc(26px + var(--ct))' }, h('div.meio.pilha2', h('div', { style: 'text-align:center' }, p.ano === 3 ? pip(f >= .8 ? 'taca' : 'feliz', 'pip-g') : anel(f), h('h1', f === 1 ? 'Sabias todas!' : 'Baralho feito!'), h('p.sec', { html: md(`À primeira, sabias **${boas} de ${total}**.${F.length ? ' As outras voltam amanhã.' : ' Voltam daqui a uns dias, para não esqueceres.'}`), style: 'margin-top:6px' })),
      h('div.placar.tres', [[plural(total, 'cartão', 'cartões').split(' ')[0], 'cartões', 'cartas'], ['+' + xp, 'pontos', 'raio'], [min + ' min', 'de estudo', 'relogio']].map(([n, t, i]) => h('div.placa', ic(i), h('b', n), h('small', t)))), h('div.pilha', F.length ? btn('Repetir só as que faltaram', () => novo.dispatchEvent(new CustomEvent('troca', { detail: baralho(p, F, { disc, volta }), bubbles: true })), { i: 'repetir', cls: 'toda' }) : null, btn(volta === 'cartoes' ? 'Voltar aos cartões' : volta === 'agenda' ? 'Voltar aos testes' : 'Voltar à unidade', () => vai(volta), { cls: 'toda' + (F.length ? ' claro' : ''), i: F.length ? null : 'visto' })),
      F.length ? h('div.cart', h('h3', 'Para olhar outra vez'), h('dl.gloss', F.map(y => [h('dt', { lang: y.lg }, y.w), h('dd', y.c)]))) : null))); tela.dispatchEvent(new CustomEvent('troca', { detail: Object.assign(novo, { aba: null }), bubbles: true }));
  }
  pintaModos(); poe(); return Object.assign(tela, { aba: null, destroi: cala, baralho: { get resto() { return fila.length; }, vira: () => vira(), responde, get carta() { return x; } }, linguas });
}
