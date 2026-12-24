// Memória: juntar cada palavra ao que ela quer dizer. No fácil as cartas estão à vista. As que não fazem par só se viram quando se toca outra vez, sem pressa.
import { h, enche, baralha, plural } from '../nucleo/util.js';
import { ic } from '../ui/base.js';
import { som } from '../nucleo/som.js';
import { fala } from '../nucleo/voz.js';
import { paraJogar, escolheDisc } from './palavras.js';

const maior = t => Math.max(...t.split(/[\s-]+/).map(x => x.length)), PARES = { 3: [6, 6, 9], 7: [6, 6, 9] }; let discE = null, usadas = [];

export function cria({ p, ano, nivel, ganhou, outro }) {
  const n = PARES[ano][nivel], aberto = nivel === 0, T = paraJogar(p, discE).filter(x => x.c.length <= (ano === 3 ? 34 : 46) && x.w.length <= 18 && maior(x.w) <= 11), pequeno = innerWidth < 740 && n > 6, ws = new Set(), cs = new Set(), lista = [];
  // palavras da mesma disciplina, para ser preciso pensar; nunca duas pistas ou palavras iguais
  const D = [...new Set(T.map(x => x.disc))].filter(d => T.filter(x => x.disc === d).length >= n), d0 = discE || D[Math.floor(Math.random() * D.length)], V = T.filter(x => !d0 || x.disc === d0);
  // no telemóvel, com muitas cartas, ficam as pistas mais curtas
  const U = pequeno ? V.filter(x => x.c.length <= ([26, 30, 34, 38].find(m => V.filter(y => y.c.length <= m).length >= n + 3) || 99)) : V;
  for (const x of [...baralha(U.filter(x => !usadas.includes(x.w))), ...baralha(U), ...baralha(T)]) { if (lista.length === n) break; const w = x.w.toLowerCase(), c = x.c.toLowerCase(); if (ws.has(w) || cs.has(c)) continue; ws.add(w); cs.add(c); lista.push(x); } usadas = [...usadas, ...lista.map(x => x.w)].slice(-60);
  const cartas = baralha(lista.flatMap((x, k) => [{ k, t: x.w, pal: true, lg: x.lg }, { k, t: x.c }])), nota = h('p.nota-j', { 'aria-live': 'polite' }); let v = [], jogadas = 0, erros = 0, feitos = 0, fim = false;
  const els = cartas.map((c, i) => { const el = h('button.carta-m' + (c.pal ? '.pal-m' : '') + (aberto ? '.vir-m' : ''), { type: 'button', onclick: () => toca(i) }, h('span.tras', ic(c.pal ? 'palavras' : 'livro')), h('span.frente' + (c.t.length > 28 ? '.longa' : ''), { lang: c.lg || 'pt', style: c.pal ? { '--l': maior(c.t) } : {} }, c.t)); c.el = el; rot(c); return el; });
  function rot(c) { const ve = aberto || c.el.classList.contains('vir-m') || c.ok; c.el.setAttribute('aria-label', ve ? c.t : c.pal ? 'Carta com uma palavra' : 'Carta com um significado'); }
  const vira = (c, x) => { if (!aberto) c.el.classList.toggle('vir-m', x); c.el.classList.toggle('sel', x); rot(c); }, le = c => { if (c.pal && c.lg !== 'pt') fala(c.t, c.lg); };
  function toca(i) {
    const c = cartas[i]; if (fim || c.ok) return; if (v.length === 2) { v.forEach(x => { x.el.classList.remove('mal'); vira(x, false); }); const ja = v; v = []; if (ja.includes(c) && !aberto) { som('solta'); nota.textContent = ''; return; } }
    if (v[0] === c) { if (aberto) { vira(c, false); v = []; som('solta'); } return; } if (aberto && v[0] && !!v[0].pal === !!c.pal) { vira(v[0], false); v = []; }
    v.push(c); vira(c, true); som('escolhe'); le(c); if (v.length < 2) { nota.textContent = aberto ? c.pal ? 'Agora, o que quer dizer?' : 'Agora, que palavra é?' : ''; return; } jogadas++; const [a, b] = v;
    if (a.k === b.k) { v = []; a.ok = b.ok = true; feitos++; setTimeout(() => { som('certo'); for (const x of [a, b]) { x.el.classList.remove('sel'); x.el.classList.add('par'); } }, aberto ? 60 : 380); nota.textContent = `É um par! ${feitos < n ? `Faltam ${n - feitos}.`.replace('Faltam 1.', 'Falta 1.') : ''}`; if (feitos === n) { fim = true; setTimeout(() => ganhou({ texto: aberto ? erros ? `Fizeste os ${n} pares.` : `${n} pares sem nenhum engano.` : `${n} pares em ${plural(jogadas, 'jogada', 'jogadas')}.`, estrelas: aberto ? erros <= 1 ? 3 : erros <= 5 ? 2 : 1 : jogadas <= n * 2.2 ? 3 : jogadas <= n * 3.2 ? 2 : 1 }), 1100); } }
    else { erros++; setTimeout(() => { som('quase'); v.forEach(x => x.el.classList.add('mal')); }, aberto ? 60 : 380); nota.textContent = aberto ? 'Não são par. Tenta outra vez.' : 'Não são par. Olha bem e toca para continuar.'; }
  }
  const tab = h('div.tab-m', { dados: { n: n * 2 } }, els);
  /** A letra encolhe só nas cartas em que o texto não cabe. */
  new ResizeObserver(() => { for (const c of cartas) { const f = c.el.lastChild; f.style.fontSize = ''; if (!f.clientHeight) return; let s = parseFloat(getComputedStyle(f).fontSize); while (s > 11 && (f.scrollHeight > f.clientHeight || f.scrollWidth > f.clientWidth)) f.style.fontSize = (s -= .5) + 'px'; } }).observe(tab);
  nota.textContent = aberto ? 'Toca numa palavra e depois no que ela quer dizer.' : 'As cartas com letras têm as palavras. As outras têm o que elas querem dizer.';
  return { el: h('div', escolheDisc(p, discE, d => { discE = d; outro(); }), nota, tab), pe: null,
    resolve: () => { for (let k = 0; k < n; k++) { const [a, b] = cartas.map((c, i) => [c, i]).filter(([c]) => c.k === k).map(([, i]) => i); toca(a); toca(b); } }, toca };
}
