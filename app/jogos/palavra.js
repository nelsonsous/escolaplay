// Palavra escondida: ler a pista e pôr as letras por ordem. As que ficam no sítio certo prendem-se; as outras voltam.
import { h, enche, md, baralha, plural } from '../nucleo/util.js';
import { btn, ic, ouve } from '../ui/base.js';
import { som } from '../nucleo/som.js';
import { fala } from '../nucleo/voz.js';
import { letras } from './logica.js';
import { paraJogar, escolheDisc, LINGUA } from './palavras.js';

const N = 5, TAM = [[3, 8], [4, 10], [4, 13]]; let discE = null, usadas = [];

export function cria({ p, nivel, ganhou, outro }) {
  let todas = paraJogar(p, discE).filter(x => /^[\p{L}]+$/u.test(x.nu) && x.nu.length >= TAM[nivel][0] && x.nu.length <= TAM[nivel][1]); if (todas.length < N) todas = paraJogar(p).filter(x => /^[\p{L}]+$/u.test(x.nu) && x.nu.length <= 13);
  const novas = todas.filter(x => !usadas.includes(x.w)), lista = [], ja = new Set(); for (const x of [...baralha(novas), ...baralha(todas)]) { if (lista.length === N) break; if (!ja.has(x.w)) { ja.add(x.w); lista.push(x); } } usadas = [...usadas, ...lista.map(x => x.w)].slice(-60);
  let i = -1, faltas = 0, certo = false, W, sitio, tab, presas; const cimo = h('div.rondas'), corpo = h('div.pal-j'), nota = h('p.nota-j', { 'aria-live': 'polite' }), b = btn('Pista', () => certo ? segue() : pista(), { i: 'dica', cls: 'claro toda' });
  const pintaCimo = () => enche(cimo, lista.map((_, k) => h('span' + (k < i || k === i && certo ? '.f' : k === i ? '.a' : ''), k < i || k === i && certo ? ic('visto') : k + 1)));
  const slots = h('div.slots'), tray = h('div.letras');
  function pinta() {
    enche(slots, W.art ? h('span.art', W.art) : null, sitio.map((t, k) => h('button.slot' + (presas.has(k) ? '.presa' : t == null ? '.livre' : ''), { type: 'button', 'aria-label': t == null ? `Letra ${k + 1}: vazia` : `Letra ${k + 1}: ${tab[t]}`, onclick: () => { if (certo || t == null || presas.has(k)) return; sitio[k] = null; som('solta'); pinta(); } }, t == null ? '' : tab[t])));
    enche(tray, tab.map((l, t) => h('button.letra' + (sitio.includes(t) ? '.usada' : ''), { type: 'button', disabled: sitio.includes(t) || certo, onclick: () => toca(t) }, l)));
  }
  function toca(t) { const k = sitio.indexOf(null); if (certo || k < 0 || sitio.includes(t)) return; sitio[k] = t; som('escolhe'); nota.textContent = ''; pinta(); if (!sitio.includes(null)) setTimeout(confere, 260); }
  function confere() {
    const alvo = [...W.nu.toLowerCase()], bem = sitio.map((t, k) => t != null && tab[t] === alvo[k]); if (bem.every(Boolean)) return acabou();
    faltas++; som('quase'); slots.classList.remove('abana'); void slots.offsetWidth; slots.classList.add('abana'); bem.forEach((x, k) => { if (x) presas.add(k); else sitio[k] = null; }); const q = presas.size; nota.textContent = q ? `${plural(q, 'letra já está no sítio', 'letras já estão no sítio')}. Tenta as outras.` : 'Ainda não. Lê outra vez a pista.'; pinta();
  }
  function pista() { if (certo) return; const alvo = [...W.nu.toLowerCase()], k = alvo.findIndex((_, k) => !presas.has(k)); if (k < 0) return; faltas++; sitio = sitio.map((t, j) => presas.has(j) ? t : null); const t = tab.findIndex((l, t) => l === alvo[k] && !sitio.includes(t)); sitio[k] = t; presas.add(k); som('escolhe'); nota.textContent = ''; pinta(); if (!sitio.includes(null)) setTimeout(confere, 260); }
  function acabou() { certo = true; som('certo'); pinta(); slots.classList.add('feita'); enche(slots, h('span.inteira', W.w, W.lg !== 'pt' || p.ano === 3 ? h('button.ouve', { type: 'button', 'aria-label': 'Ouvir a palavra', onclick: () => fala(W.w, W.lg) }, ic('ouvir')) : null)); enche(tray); nota.textContent = ''; if (W.lg !== 'pt') fala(W.w, W.lg); pintaCimo(); b.classList.remove('claro'); enche(b, h('span', i < lista.length - 1 ? 'Seguinte' : 'Acabar'), ic('seguir')); }
  function segue() {
    if (i === lista.length - 1) { b.disabled = true; return ganhou({ texto: `${lista.map(x => `**${x.w}**`).join(', ')}`, estrelas: faltas <= 2 ? 3 : faltas <= 7 ? 2 : 1 }); }
    i++; certo = false; W = lista[i]; tab = letras(Math.random, W.nu, nivel === 2 ? 3 : 0); sitio = [...W.nu].map(() => null); presas = new Set(); slots.classList.remove('feita', 'abana'); const px = h('p.pista-g', { html: md(W.c), lang: 'pt' });
    if (nivel === 0) { const t = tab.indexOf(W.nu[0].toLowerCase()); sitio[0] = t; presas.add(0); } slots.style.setProperty('--n', W.nu.length + (W.art ? 1.6 : 0)); enche(corpo, h('div.pista-c', h('div.linha', LINGUA[W.lg] ? h('span.selo', ic('ouvir'), LINGUA[W.lg]) : h('span.selo', 'Pista'), h('span.cresce'), ouve(() => [px])), px), slots, tray); nota.textContent = ''; b.classList.add('claro'); enche(b, ic('dica'), h('span', 'Pista')); pintaCimo(); pinta();
  }
  segue();
  return { el: h('div', escolheDisc(p, discE, d => { discE = d; outro(); }), cimo, corpo, nota), pe: [b], resolve: () => { for (let k = 0; k < N; k++) { while (!certo) pistaMuda(); segue(); } }, uma: () => { while (!certo) pistaMuda(); } };
  function pistaMuda() { const alvo = [...W.nu.toLowerCase()]; sitio = sitio.map((t, j) => presas.has(j) ? t : null); alvo.forEach((l, k) => { if (!presas.has(k)) { sitio[k] = tab.findIndex((x, t) => x === l && !sitio.includes(t)); presas.add(k); } }); confere(); }
}
