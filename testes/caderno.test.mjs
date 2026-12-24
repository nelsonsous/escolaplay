// Exercícios de caderno e teste modelo (sem navegador): node --test testes/caderno.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

const guardado = new Map(); globalThis.localStorage = { getItem: k => guardado.get(k) ?? null, setItem: (k, v) => guardado.set(k, String(v)), removeItem: k => guardado.delete(k) };
globalThis.document = { hidden: false, addEventListener() {}, documentElement: { classList: { contains: () => false } }, querySelectorAll: () => [], querySelector: () => null };
const C = await import('../app/nucleo/caderno.js'), ES = await import('../app/nucleo/estado.js'), A = await import('../app/nucleo/aprender.js'), U = await import('../app/nucleo/util.js'), { comoResponder, CUIDADOS } = await import('../conteudo/responder.js'), { PLANO } = await import('../conteudo/plano.js');
const novo = ano => ES.novoPerfil({ nome: 'T', ano });

test('cada pergunta tem número, disciplina e um id que não depende da ordem', async () => {
  const M = await A.abre(7, 'cn/vulcanismo'), P = C.perguntas(M); assert.equal(P[0].num, '1.1'); assert.equal(P[0].disc, 'cn'); assert.equal(new Set(P.map(x => x.id)).size, P.length);
  const V = { ...M, caderno: [...M.caderno].reverse() }; assert.deepEqual(new Set(C.perguntas(V).map(x => x.id)), new Set(P.map(x => x.id)));
});
test('níveis: do máximo ao zero, com texto', () => {
  assert.deepEqual(C.niveis({ p: 8, c: [[8, 'a'], [2, 'b']] }).map(x => x[0]), [1, .25, 0]); assert.deepEqual(C.niveis({ p: 4 }).map(x => x[0]), [1, .5, 0]);
});
test('marcar: pontos só na primeira vez do dia, a estrela só com tudo feito, e o que falhou volta em dois dias', async () => {
  const p = novo(7), M = await A.abre(7, 'cn/vulcanismo'), P = C.perguntas(M); C.marca(p, M, P[0], .5); assert.equal(p.xp, 15); C.marca(p, M, P[0], 1); assert.equal(p.xp, 15); assert.equal(ES.dia(p).r, 1);
  assert.equal(A.progresso(p, 'cn/vulcanismo').estrelas, 0); for (const x of P.slice(1)) C.marca(p, M, x, 0); assert.equal(A.progresso(p, 'cn/vulcanismo').res, 1); assert.equal(A.progresso(p, 'cn/vulcanismo').estrelas, 1);
  assert.equal(C.porRever(p).length, 0); const d2 = U.maisDias(U.hoje(), 2), d3 = U.maisDias(U.hoje(), 3); assert.equal(C.porRever(p, d2).length, P.length - 1); assert.equal(C.porRever(p, d3).length, P.length, 'a certa volta ao fim de três dias'); assert.notEqual(C.porRever(p, d3).at(-1).unid, undefined); assert.equal(C.porRever(p, d3).at(-1).id, P[0].id, 'as falhadas primeiro');
  const F = await C.folhasDe(p, C.porRever(p, d2)); assert.equal(F.flatMap(f => f.itens).length, P.length - 1); assert.ok(F.every(f => f.t && f.U));
});
test('cotações: inteiros que somam 100 e nunca zero', () => {
  for (const l of [[1], [4, 6, 8, 5, 8, 7], [1, 1, 20], Array(18).fill(5), [3, 7, 11, 2, 2, 9, 9, 9]]) { const c = C.cotacoes(l); assert.equal(c.reduce((a, b) => a + b, 0), 100); assert.ok(c.every(x => Number.isInteger(x) && x > 0)); for (let i = 0; i < l.length; i++) for (let j = 0; j < l.length; j++) if (l[i] > l[j]) assert.ok(c[i] >= c[j], l.join() + ' → ' + c.join()); }
});
test('teste modelo: 100 pontos, grupos inteiros e a versão B começa por outro grupo', async () => {
  for (const [ano, c] of [[3, 'mat/multiplicar'], [7, 'cn/vulcanismo']]) {
    const p = novo(ano), a = await C.montaModelo(p, [c], 'A'), b = await C.montaModelo(p, [c], 'B', 3); assert.equal(a.folhas.flatMap(f => f.itens).reduce((s, x) => s + x.vale, 0), 100); assert.equal(a.folhas[0].rom, 'I'); assert.equal(a.folhas[0].itens[0].num, '1.');
    const a1 = await C.montaModelo(p, [c], 'A', 3); assert.notEqual(a1.folhas[0].g, b.folhas[0].g); assert.deepEqual(await C.montaModelo(p, [c], 'A'), a, 'o mesmo teste sai sempre igual');
  }
  assert.equal(await C.montaModelo(novo(3), []), null);
});
test('juntar dois aparelhos: no caderno fica a resposta mais recente', () => {
  const b0 = { xp: 0, ex: {}, dias: {}, contas: {}, medalhas: {} }, j = ES.junta({ ...b0, unid: { a: { cad: { x: [1, '2027-01-05', 1], y: [0, '2027-01-07', 0] }, res: .4 } } }, { ...b0, unid: { a: { cad: { x: [0, '2027-01-06', .5], z: [1, '2027-01-02', 1] }, res: .6 } } });
  assert.deepEqual(j.unid.a, { cad: { x: [0, '2027-01-06', .5], y: [0, '2027-01-07', 0], z: [1, '2027-01-02', 1] }, res: .6 });
});
test('cálculos em linhas, alinhados pelo sinal, com nota', () => {
  const t = U.mdBlocos('Assim:\n> 3x − 6 = x + 8 | junta os x\n> x = 7\n> resposta\nFim'); assert.match(t, /^<p>Assim:<\/p><div class="calc">/); assert.match(t, /<span class="e">3x\u00a0−\u00a06<\/span><span class="i">=<\/span><span class="d">x\u00a0\+\u00a08<\/span><small>junta os x<\/small>/); assert.match(t, /<span class="t">resposta<\/span><\/div><p>Fim<\/p>$/);
  assert.match(U.mdBlocos('> = 4'), /<span class="e"><\/span><span class="i">=<\/span><span class="d">4<\/span>/);
});
test('como responder: reconhece a ordem da pergunta e há cuidados para todas as disciplinas', () => {
  assert.equal(comoResponder('**Transcreve** uma expressão do texto.', 7)?.nome.toLowerCase().includes('transcre'), true); assert.equal(comoResponder('Quanto é 4 + 4?', 3)?.nome ?? null, comoResponder('Quanto é 4 + 4?', 3)?.nome ?? null);
  for (const ano of [3, 7]) for (const d of PLANO[ano]) assert.ok(CUIDADOS[ano][d.id]?.length >= 3, ano + d.id);
});
