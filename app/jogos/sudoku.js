// Sudoku: 4×4 e 6×6 com figuras no 3.º ano; 6×6 e 9×9 com números no 7.º. A pista explica onde olhar, sem dar a resposta.
import { h, enche, plural } from '../nucleo/util.js';
import { btn, ic } from '../ui/base.js';
import { som } from '../nucleo/som.js';
import { fazSudoku, vizinhas, quadrado, medidas, passoLogico } from './logica.js';

const FIG = [['estrela', '#E39A00', 'a estrela'], ['coracao', '#E0405A', 'o coração'], ['lua', '#6D3FE0', 'a lua'], ['gota', '#1F78D6', 'a gota'], ['arvore', '#148A52', 'a árvore'], ['sol', '#F0701E', 'o sol']];
const NIV = { 3: [[4, 6], [4, 10], [6, 17]], 7: [[6, 17], [6, 23], [9, 42]] };

export function cria({ ano, nivel, ganhou }) {
  const [n, v] = NIV[ano][nivel], S = fazSudoku(Math.random, n, v), g = [...S.g], fig = ano === 3, [w, a] = medidas(n), simb = v => fig ? h('span.fig', { style: { color: FIG[v - 1][1] } }, ic(FIG[v - 1][0])) : h('span', v), nome = v => fig ? FIG[v - 1][2] : 'o ' + v;
  let sel = -1, pistas = 0, fim = false; const nota = h('p.nota-j', { 'aria-live': 'polite' }), tab = h('div.sudoku', { style: { '--n': n }, dados: { n } }), pal = h('div.paleta', { style: { '--n': n } });
  const casas = g.map((x, i) => h('button.casa' + (x ? '.fixa' : '') + ((i % n + 1) % w === 0 && i % n < n - 1 ? '.bd' : '') + ((Math.floor(i / n) + 1) % a === 0 && i < n * (n - 1) ? '.bb' : ''), { type: 'button', onclick: () => { if (fim) return; som('escolhe'); sel = sel === i ? -1 : i; diz(''); pinta(); } })); tab.append(...casas);
  const diz = t => { nota.textContent = t || (sel < 0 ? 'Toca numa casa vazia.' : S.g[sel] ? 'Esta casa já vinha preenchida.' : 'Agora escolhe em baixo.'); };
  const choca = i => g[i] ? vizinhas(n, i).filter(j => g[j] === g[i]) : [];
  function pinta(foco) {
    const mal = new Set(g.flatMap((x, i) => x && !S.g[i] && choca(i).length ? [i, ...choca(i)] : [])), viz = sel >= 0 ? new Set(vizinhas(n, sel)) : new Set();
    casas.forEach((c, i) => { enche(c, g[i] ? simb(g[i]) : null); c.classList.toggle('sel', i === sel); c.classList.toggle('viz', viz.has(i)); c.classList.toggle('igual', sel >= 0 && i !== sel && !!g[sel] && g[i] === g[sel]); c.classList.toggle('mal', mal.has(i)); c.classList.toggle('foco', !!foco?.has(i)); c.setAttribute('aria-label', `Linha ${Math.floor(i / n) + 1}, coluna ${i % n + 1}: ${g[i] ? nome(g[i]) : 'vazia'}`); });
    enche(pal, Array.from({ length: n }, (_, k) => { const gasto = g.filter(x => x === k + 1).length >= n; return h('button.peca' + (gasto ? '.gasta' : ''), { type: 'button', 'aria-label': nome(k + 1), onclick: () => poe(k + 1) }, simb(k + 1)); }), h('button.peca.apaga', { type: 'button', 'aria-label': 'Apagar', onclick: () => poe(0) }, ic('borracha')));
  }
  function poe(x) {
    if (fim) return; if (sel < 0 || S.g[sel]) { som('quase'); return diz(''); } g[sel] = x; const c = choca(sel); if (!x) { som('solta'); diz(''); return pinta(); }
    if (c.length) { som('quase'); const j = c[0], z = Math.floor(j / n) === Math.floor(sel / n) ? 'nesta linha' : j % n === sel % n ? 'nesta coluna' : 'neste quadrado'; diz(`Já existe ${nome(x)} ${z}.`); return pinta(); }
    som('solta'); diz(''); nota.textContent = ''; pinta(); casas[sel].classList.add('salta-c');
    if (g.every((y, i) => y === S.sol[i])) { fim = true; sel = -1; pinta(); tab.classList.add('ganho'); setTimeout(() => ganhou({ texto: pistas ? `Usaste ${plural(pistas, 'pista', 'pistas')}.` : 'E sem nenhuma pista!', estrelas: pistas > 3 ? 1 : pistas ? 2 : 3 }), 700); }
    else if (g.every(Boolean)) nota.textContent = 'Está cheio, mas há casas trocadas. Procura as repetidas.';
  }
  function pista() {
    if (fim) return; const e = g.findIndex((x, i) => x && x !== S.sol[i]); pistas++; som('escolhe');
    if (e >= 0) { sel = e; pinta(new Set([e])); nota.textContent = 'Antes de continuar: esta casa não pode ser assim. Apaga-a e pensa outra vez.'; return; }
    const p = passoLogico(g, n); if (!p) return; sel = p.i; const z = { unico: () => new Set(vizinhas(n, p.i)), quadrado: () => new Set(g.map((_, i) => i).filter(i => quadrado(n, i) === quadrado(n, p.i))), linha: () => new Set(g.map((_, i) => i).filter(i => Math.floor(i / n) === Math.floor(p.i / n))), coluna: () => new Set(g.map((_, i) => i).filter(i => i % n === p.i % n)) }[p.como](); pinta(z);
    nota.textContent = p.como === 'unico' ? `Olha para esta casa. Na linha, na coluna e no quadrado já ${fig ? 'estão todas as figuras menos uma' : 'estão todos os números menos um'}. ${fig ? 'Qual falta?' : 'Qual é?'}` : `Pensa n${{ quadrado: 'este quadrado', linha: 'esta linha', coluna: 'esta coluna' }[p.como]}: ${nome(p.v)} só pode ficar num sítio. É aqui.`;
  }
  pinta(); diz('');
  return { el: h('div.sud-g', tab, h('div.sud-l', nota, pal)), pe: [btn('Pista', pista, { i: 'dica', cls: 'claro' })], resolve: () => { S.g.forEach((x, i) => { if (!x) { sel = i; poe(S.sol[i]); } }); } };
}
