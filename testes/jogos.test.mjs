// Testes da lógica dos jogos: node --test testes/jogos.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document = { hidden: false, addEventListener() {}, documentElement: { classList: { contains: () => false } }, querySelectorAll: () => [], querySelector: () => null };
const { sorte } = await import('../app/nucleo/util.js'), G = await import('../app/jogos/logica.js');

test('sudoku: solução válida, única e alcançável sem adivinhar', () => {
  for (const [n, v, vezes] of [[4, 6, 60], [4, 9, 60], [6, 16, 40], [6, 21, 40], [9, 40, 12]]) for (let s = 0; s < vezes; s++) {
    const { g, sol } = G.fazSudoku(sorte(`${n}.${v}.${s}`), n, v), vazias = g.filter(x => !x).length; assert.ok(vazias >= v * .85 && vazias <= v, `${n}×${n}: ${vazias} vazias em vez de ${v}`);
    for (let i = 0; i < n * n; i++) { assert.ok(!G.vizinhas(n, i).some(j => sol[j] === sol[i])); assert.ok(!g[i] || g[i] === sol[i]); } assert.deepEqual(G.resolve(g, n), sol);
  }
});
test('cofre: as pistas dizem a verdade e só servem a um número', () => {
  for (const ano of [3, 7]) for (let niv = 0; niv < 3; niv++) { const tipos = new Set(), [a, b, pmin, pmax] = G.COFRE[ano][niv];
    for (let s = 0; s < 40; s++) { const c = G.fazCofre(sorte(`c${ano}${niv}${s}`), ano, niv), U = []; for (let x = a; x <= b; x++) if (Math.abs(x) >= 10 && c.pistas.every(p => p.f(x))) U.push(x); assert.deepEqual(U, [c.s], c.pistas.map(p => p.t).join(' ')); assert.ok(c.pistas.length >= pmin && c.pistas.length <= pmax); for (const p of c.pistas) { assert.ok(!/undefined|NaN/.test(p.t), p.t); tipos.add(p.t.replace(/\d+/g, '#')); } }
    assert.ok(tipos.size >= 8, `poucas pistas diferentes: ${tipos.size}`); }
});
test('alvo: a solução guardada chega mesmo ao alvo, e uma só conta não chega', () => {
  for (const ano of [3, 7]) for (let niv = 0; niv < 3; niv++) for (let s = 0; s < 120; s++) {
    const j = G.fazAlvo(sorte(`a${ano}${niv}${s}`), ano, niv), L = [...j.nums]; for (const p of j.passos) { for (const x of [p.a, p.b]) { const i = L.indexOf(x); assert.ok(i >= 0, 'usa um número que não existe'); L.splice(i, 1); } const v = G.opera(p.a, p.op, p.b, j.neg); assert.equal(v, p.v); L.push(v); } assert.ok(L.includes(j.alvo));
    assert.ok(!j.nums.includes(j.alvo)); if (ano === 3) assert.ok(j.passos.every(p => p.v >= 0));
  }
  assert.equal(G.opera(7, '÷', 2), null); assert.equal(G.opera(3, '−', 5), null); assert.equal(G.opera(3, '−', 5, true), -2); assert.equal(G.opera(8, '÷', 0), null);
});
test('a olho: os números cabem na reta e as bolas não se sobrepõem', () => {
  for (const ano of [3, 7]) for (let niv = 0; niv < 3; niv++) for (let s = 0; s < 30; s++) { const L = G.rondasReta(sorte(`r${ano}${niv}${s}`), ano, niv, 6); assert.equal(L.length, 6); assert.equal(new Set(L.map(x => x.t + x.b)).size, 6); for (const x of L) assert.ok(x.v > x.a && x.v < x.b, x.t); }
  for (const n of [12, 30, 60]) { const { P, d } = G.bolas(sorte(n), n); assert.equal(P.length, n); assert.ok(d > .05, 'bolas pequenas de mais'); for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) >= d * .999); }
  assert.deepEqual([0, .04, .05, .1, .3].map(G.pontaria), [3, 3, 2, 1, 0]);
});
test('palavra escondida: tem as letras todas e nunca sai já resolvida', () => {
  for (const p of ['placa', 'água', 'epicentro', 'coração', 'kitchen']) for (let e = 0; e < 5; e++) for (let s = 0; s < 20; s++) { const l = G.letras(sorte(p + e + s), p, e), c = [...l]; for (const x of p) { const i = c.indexOf(x); assert.ok(i >= 0); c.splice(i, 1); } assert.ok(c.length <= e); assert.notEqual(l.slice(0, p.length).join(''), p); }
});
