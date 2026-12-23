// Cofre: descobrir o número secreto. Com dois algarismos há uma tabela para riscar os que não servem; a ajuda risca com uma pista e mostra quantos restam.
import { h, enche, md, num, plural } from '../nucleo/util.js';
import { btn, ic, redondo } from '../ui/base.js';
import { som } from '../nucleo/som.js';
import { fazCofre } from './logica.js';

const CASA = { 2: ['dezenas', 'unidades'], 3: ['centenas', 'dezenas', 'unidades'], 4: ['milhares', 'centenas', 'dezenas', 'unidades'] };

export function cria({ ano, nivel, ganhou }) {
  const C = fazCofre(Math.random, ano, nivel), n = C.n, dig = [1, ...Array(n - 1).fill(0)], presa = new Set(), usadas = new Set(), tabela = n === 2 && !C.sinal; let neg = false, ajudas = 0, fim = false;
  const nota = h('p.nota-j', { 'aria-live': 'polite' }), sinal = C.sinal ? h('button.sinal', { type: 'button', onclick: () => { if (fim) return; neg = !neg; som('tic'); pintaSinal(); } }) : null, pintaSinal = () => { if (sinal) { sinal.textContent = neg ? '−' : '+'; sinal.setAttribute('aria-label', neg ? 'Sinal negativo. Toca para mudar.' : 'Sinal positivo. Toca para mudar.'); } };
  const rodas = dig.map((_, i) => { const v = h('output.v'), r = h('div.roda-c', redondo('cima', `Mais nas ${CASA[n][i]}`, () => gira(i, 1)), v, redondo('baixo', `Menos nas ${CASA[n][i]}`, () => gira(i, -1)), h('small', ano === 3 || n > 2 ? CASA[n][i] : '')); r.v = v; return r; });
  const pinta = (i, d) => { const v = rodas[i].v; v.replaceChildren(h('span' + (d ? d > 0 ? '.de-baixo' : '.de-cima' : ''), dig[i])); };
  function gira(i, d) { if (fim || presa.has(i)) return; const min = i ? 0 : 1; dig[i] = dig[i] + d > 9 ? min : dig[i] + d < min ? 9 : dig[i] + d; som('tic'); pinta(i, d); limpa(); }
  const valor = () => (neg ? -1 : 1) * +dig.join(''), linhas = C.pistas.map((p, i) => h('li', h('span.n', i + 1), h('div.tx', { html: md(p.t) }))), limpa = () => { linhas.forEach(l => l.classList.remove('sim', 'nao')); };

  // tabela dos números de dois algarismos: colunas = unidades, linhas = dezenas
  const cel = new Map(), risca = (x, v) => cel.get(x)?.classList.toggle('risco', v), vivos = () => [...cel].filter(([, c]) => !c.classList.contains('risco')).map(([x]) => x);
  const muitos = f => () => { if (fim) return; const L = [...cel.keys()].filter(f), v = L.some(x => !cel.get(x).classList.contains('risco')); som('solta'); L.forEach(x => risca(x, v)); };
  const grade = tabela ? h('div.risca', h('i'), Array.from({ length: 10 }, (_, u) => h('button.cab', { type: 'button', 'aria-label': `Riscar os que acabam em ${u}`, onclick: muitos(x => x % 10 === u) }, ic('baixo'))), Array.from({ length: 9 }, (_, d) => [h('button.cab', { type: 'button', 'aria-label': `Riscar os que começam por ${d + 1}`, onclick: muitos(x => Math.floor(x / 10) === d + 1) }, ic('dir')), Array.from({ length: 10 }, (_, u) => { const x = (d + 1) * 10 + u, b = h('button', { type: 'button', onclick: () => { if (fim) return; som('tic'); b.classList.toggle('risco'); } }, x); cel.set(x, b); return b; })])) : null;

  function ajuda() {
    if (fim) return;
    if (tabela) {
      const i = C.pistas.findIndex((_, i) => !usadas.has(i)); if (i < 0) { nota.innerHTML = md('Já riscaste com as pistas todas. O que resta é o número secreto.'); return; }
      ajudas++; usadas.add(i); const antes = vivos(), fora = antes.filter(x => !C.pistas[i].f(x)); som('escolhe'); fora.forEach((x, k) => setTimeout(() => risca(x, true), 140 + k * (500 / fora.length))); linhas[i].classList.add('usada');
      grade.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); nota.innerHTML = md(fora.length ? `A pista ${i + 1} riscou ${plural(fora.length, 'número', 'números')}. ${antes.length - fora.length === 1 ? 'Resta **1**.' : `Restam **${antes.length - fora.length}**.`}` : `A pista ${i + 1} não risca mais nenhum. Passa à seguinte.`); return;
    }
    const certo = [...String(Math.abs(C.s))].map(Number), i = dig.map((_, i) => i).filter(i => !presa.has(i)).pop(); if (C.sinal && neg !== C.s < 0) { neg = C.s < 0; ajudas++; pintaSinal(); som('escolhe'); nota.innerHTML = md(`O número é **${neg ? 'negativo' : 'positivo'}**.`); return; } if (i == null) { nota.textContent = 'Os algarismos já estão todos no sítio. Toca em «Abrir».'; return; }
    ajudas++; dig[i] = certo[i]; presa.add(i); pinta(i, 1); rodas[i].classList.add('presa'); som('escolhe'); limpa(); nota.innerHTML = md(`O algarismo ${i === 0 && n === 4 ? 'dos milhares' : 'das ' + CASA[n][i]} é **${certo[i]}**. Já não roda.`);
  }
  const caixa = h('div.cofre', h('div.cof-d', ic('estrela'), ic('estrela'), ic('estrela')), h('div.porta', h('div.cof-v', sinal, rodas), h('i.puxador')));
  function abre() {
    if (fim) return; const x = valor(), ok = C.pistas.map(p => p.f(x)), q = ok.filter(Boolean).length; linhas.forEach((l, i) => { l.classList.toggle('sim', ok[i]); l.classList.toggle('nao', !ok[i]); });
    if (x === C.s) { fim = true; som('metal'); nota.textContent = ''; caixa.classList.add('aberto'); setTimeout(() => ganhou({ texto: `O número era **${num(C.s)}**.`, estrelas: ajudas > 2 ? 1 : ajudas ? 2 : 3 }), 1300); return; }
    som('quase'); caixa.classList.remove('abana'); void caixa.offsetWidth; caixa.classList.add('abana'); nota.innerHTML = md(q ? `${num(x)} cumpre **${q} de ${ok.length}** pistas. Olha para as que ficaram vermelhas.` : `${num(x)} não cumpre nenhuma pista. Começa pela que elimina mais números.`);
  }
  dig.forEach((_, i) => pinta(i)); pintaSinal(); nota.textContent = C.sinal ? 'O número tem dois algarismos e pode ser negativo.' : `O número tem ${['', '', 'dois', 'três', 'quatro'][n]} algarismos.`;
  return { el: h('div.cof-g', h('div', caixa, nota), h('div.pilha', h('ol.passos.pistas', linhas), grade)), pe: [btn(tabela ? 'Riscar' : 'Ajuda', ajuda, { i: tabela ? 'lapis' : 'dica', cls: 'claro' }), btn('Abrir', abre, { i: 'cofre', cls: 'cresce' })],
    resolve: () => { [...String(Math.abs(C.s))].forEach((d, i) => { dig[i] = +d; pinta(i); }); neg = C.s < 0; pintaSinal(); abre(); }, ajuda };
}
