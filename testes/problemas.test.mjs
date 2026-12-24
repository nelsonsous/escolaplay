// Problemas passo a passo: números, contas por partes, opções, provas e escolha do que vem a seguir. Corre: node --test testes/problemas.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { MODELOS, TEMAS, ACOES } from '../conteudo/problemas.js';
import { problema, conta, desenho, opcoes, partes, forma, prova, nivelDe, apoioDe, anota, escolhe, podeDois, PISTAS } from '../app/nucleo/problemas.js';
import { ESQUEMAS } from '../app/ui/esquemas.js';
import { dado } from '../app/nucleo/dado.js';

const N = +process.env.N || 120, cada = f => { for (const m of MODELOS) for (let n = m.niv[0]; n <= 4; n++) for (let i = 0; i < N; i++) f(problema(m.id, n, i), m, n); };
const conta1 = t => { const x = t.replace(/\u00a0/g, '').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/'); assert.match(x, /^[\d\s+\-*/().]+$/, t); return Function('return ' + x)(); };
const palavras = t => t.trim().split(/\s+/).length;

test('modelos: sem repetidos, com tema, ações, nomes e resposta', () => {
  assert.equal(new Set(MODELOS.map(m => m.id)).size, MODELOS.length); assert.ok(MODELOS.length >= 50);
  for (const T of TEMAS) for (let n = T.id === 'dois' ? 2 : 1; n < 5; n++) assert.ok(MODELOS.filter(m => m.tema === T.id && m.niv[0] <= n && m.niv[1] >= n).length >= 3, `${T.id} nível ${n}: faltam modelos`);
  for (const m of MODELOS) {
    const ks = m.conto.join(' ').match(/\[(\w)\]/g).map(x => x[1]); assert.equal(new Set(ks).size, ks.length, m.id); for (const k of [...ks, 'r', ...(m.passos.length > 1 ? ['s'] : [])]) assert.ok(m.n[k], `${m.id}: falta o nome de ${k}`);
    assert.equal(m.passos.length, m.tema === 'dois' ? 2 : 1, m.id); assert.equal(m.passos.at(-1)[3], 'r', m.id); assert.equal(m.resp.length, 3, m.id); assert.equal(m.resp.join(' ').split('#').length, 2, m.id); assert.match(m.resp[2], /[.]$/, m.id); assert.match(m.pergunta, /\{.+\}.*\?$/, m.id); assert.match(m.extra[0], /\[x\]/, m.id);
    for (const [a, , , , pq, q] of m.passos.slice(0, -1)) assert.ok(ACOES[a] && pq && /\?$/.test(q), m.id);
    for (const f of [...m.conto, m.extra[0], m.pergunta]) assert.ok(palavras(f) <= 14, `${m.id}: frase comprida: ${f}`);
    const usados = m.passos.flatMap(p => [p[1], p[2]]); for (const k of ks) assert.ok(usados.includes(k), `${m.id}: ${k} não serve para nada`);
  }
  for (const a of Object.keys(ACOES)) assert.ok(PISTAS[a], a);
});
test('números inteiros, positivos, diferentes e abaixo de dez mil', () => cada((P, m, n) => {
  for (const [k, x] of Object.entries(P.v)) assert.ok(Number.isInteger(x) && x > 0 && x < 10000, `${P.id} ${n} ${k} = ${x}`);
  const d = [...P.dados, 'x'].filter(k => k in P.v).map(k => P.v[k]); assert.equal(new Set(d).size, d.length, `${P.id} ${n}: ${d}`);
  if (P.v.x) assert.ok(n > 2, P.id); const t = P.frases.flat().filter(x => x.k).map(x => x.k); assert.deepEqual([...t].sort(), [...P.dados, ...(P.v.x ? ['x'] : [])].sort(), P.id); assert.ok(!/undefined|NaN|\[|#/.test(JSON.stringify([P.frases, P.resp]).replace(/^\[\[|\[|\]/g, '')), P.id);
}));
test('por partes: cada linha está certa e a última dá o resultado', () => cada((P, m, n) => { for (const s of P.passos) {
  const { linhas, reta } = partes(P, s), R = P.v[s.r]; assert.ok(linhas.length && linhas.length <= 6, `${P.id} ${n}: ${linhas.length} linhas`); assert.equal(linhas.at(-1).r * (linhas.at(-1).k === 'H' ? 60 : 1), R, `${P.id} ${n} ${JSON.stringify(P.v)} ${JSON.stringify(linhas)}`);
  for (const l of linhas) assert.ok(l.d && l.d.length <= 42 && (!l.ja || l.ja.length <= 42), `${P.id}: o balão tem de dizer, em duas linhas, que parte se pede: ${l.d} | ${l.ja}`);
  if (s.acao === 'passar' && R % 60 === 0) assert.ok(reta.saltos.every(([d]) => d === 60), `${P.id}: com horas inteiras, salta-se de hora em hora: ${JSON.stringify(reta.saltos)}`);
  for (const l of linhas) { assert.ok(Number.isInteger(l.r) && l.r >= 0, `${P.id}: ${l.a} ${l.r}`); if (l.k !== 'n' || /[a-z]/i.test(l.a)) continue; const e = l.b ? [conta1(l.a.replace('+', '') + ' + ' + l.r), +l.b.replace(/\D/g, '')] : [conta1(l.a.replace('=', '')), l.r]; assert.equal(e[0], e[1], `${P.id}: ${l.a} ${l.r} ${l.b}`); }
  assert.ok(reta.saltos.length <= 5 && reta.saltos.every(([d, t]) => Number.isInteger(d) && d && t), P.id); const fim = reta.saltos.reduce((a, [d]) => a + d, reta.ini), alvo = { juntar: R, tirar: R, comparar: R, completar: P.v[s.x], grupos: R, repartir: P.v[s.x], agrupar: P.v[s.x], avancar: R, recuar: R, passar: P.v[s.x] }[s.acao]; assert.equal(fim, alvo, `${P.id} reta`);
  const usados = linhas.flatMap(l => l.rev); for (const e of reta.esconde) assert.ok(usados.includes(e), `${P.id}: ${e} nunca aparece`); assert.ok(ESQUEMAS.saltos({ ...reta }, {}).corpo.length > 100);
} }));
test('prova, conta, forma e desenho', () => cada((P, m, n) => { for (const s of P.passos) {
  const t = prova(P, s); if (/^[\d\u00a0 +−×÷=]+$/.test(t)) { const [a, b] = t.split('='); assert.equal(conta1(a), conta1(b), `${P.id}: ${t}`); } else assert.match(t, /\d/); assert.equal(conta(P, s).length, 3);
  const f = forma(P, s); assert.ok(['n', 'h', 'd', 'm'].includes(f.k)); const cobre = d => JSON.stringify(d).split('"?"').length - 1; assert.equal(cobre(desenho(P, s)), 1, P.id); assert.equal(cobre(desenho(P, s, true)), 0, P.id);
  for (const x of [false, true]) { const c = ESQUEMAS.modelo({ ...desenho(P, s, x) }).corpo; assert.ok(!/NaN|undefined/.test(c), `${P.id} ${JSON.stringify(desenho(P, s, x))}`); }
} }));
test('opções: a certa está lá e nunca há duas com a mesma conta', () => cada((P, m, n) => { for (const s of P.passos) { const o = opcoes(s, n); assert.ok(o.includes(s.acao) && new Set(o).size === o.length && o.length >= (n < 2 ? 2 : 3), P.id); if (!P.t.a || P.t.a !== 'h') assert.equal(new Set(o.map(a => ACOES[a].s)).size, o.length, P.id); } }));
test('sobe com dois limpos, desce com dois custosos, reforça só a etapa difícil', () => {
  const p = {}; assert.equal(nivelDe(p, 'juntar'), 1); assert.equal(nivelDe(p, 'dois'), 2); assert.equal(podeDois(p), false); const faz = (t, a, i = 0) => anota(p, problema(MODELOS.filter(m => m.tema === t && m.niv[0] <= nivelDe(p, t) && m.niv[1] >= nivelDe(p, t))[i].id, nivelDe(p, t), i), a);
  assert.equal(faz('juntar', 0), 0); assert.equal(faz('juntar', 8, 1), 1); assert.equal(nivelDe(p, 'juntar'), 2); assert.equal(faz('juntar', 0), 0); assert.equal(faz('juntar', 1), 0); assert.equal(faz('juntar', 0), 0); assert.equal(faz('juntar', 0, 1), 1); assert.equal(nivelDe(p, 'juntar'), 3); assert.equal(podeDois(p), true);
  assert.equal(faz('juntar', 4), 0); assert.equal(faz('juntar', 4, 1), 0); assert.deepEqual(apoioDe(p, 'juntar'), { ler: 3, pensar: 3, calcular: 2, responder: 3 }); assert.equal(faz('juntar', 6), 0); assert.equal(faz('juntar', 6, 1), -1); assert.equal(nivelDe(p, 'juntar'), 2); assert.ok(p.prob.v.length && p.prob.n === 10);
  for (let i = 0; i < 8; i++) faz('dois', 6, i % 3); assert.equal(nivelDe(p, 'dois'), 2); const q = {}; for (let i = 0; i < 12; i++) { const t = 'grupos', n = nivelDe(q, t), l = MODELOS.filter(m => m.tema === t && m.niv[0] <= n && m.niv[1] >= n); anota(q, problema(l[i % l.length].id, n, i), 0); } assert.equal(nivelDe(q, 'grupos'), 4);
});
test('escolha: sempre um modelo que serve, sem repetir na sessão e com todos os temas', () => {
  const p = {}, vistos = new Set(); for (let k = 0; k < 400; k++) { const s = dado('sess' + k), feitos = []; for (let i = 0; i < 3; i++) { const dois = i === 1 && podeDois(p), e = escolhe(p, s, { feitos, dois, leve: k % 5 === 0 }), m = MODELOS.find(x => x.id === e.id); assert.ok(m && m.niv[0] <= e.nivel && m.niv[1] >= e.nivel, JSON.stringify(e)); assert.ok(!feitos.includes(e.id)); feitos.push(e.id); vistos.add(m.tema); anota(p, problema(e.id, e.nivel, k), s.sim(.2) ? 6 : 0); } } assert.equal(vistos.size, TEMAS.length);
  for (const T of TEMAS) { const feitos = []; for (let i = 0; i < 3; i++) { const e = escolhe({}, dado(T.id + i), { tema: T.id, feitos }); assert.ok(!feitos.includes(e.id)); assert.equal(MODELOS.find(m => m.id === e.id).tema, T.id); feitos.push(e.id); } }
});
