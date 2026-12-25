// Testes do núcleo (sem navegador): node --test testes/
import test from 'node:test';
import assert from 'node:assert/strict';

const guardado = new Map(); globalThis.localStorage = { getItem: k => guardado.get(k) ?? null, setItem: (k, v) => guardado.set(k, String(v)), removeItem: k => guardado.delete(k) };
globalThis.document = { hidden: false, addEventListener() {}, documentElement: { classList: { contains: () => false } }, querySelectorAll: () => [], querySelector: () => null };
guardado.set('escolaplay_v2', JSON.stringify({ profiles: [{ name: 'Ana', year: 7, xp: 320, streak: { count: 4 } }, { name: 'Rui', year: '3', xp: 'x' }] }));

const U = await import('../app/nucleo/util.js'), { corrige, numero, certaEmTexto } = await import('../app/nucleo/corrigir.js'), C = await import('../app/nucleo/contas.js'), ES = await import('../app/nucleo/estado.js'), A = await import('../app/nucleo/aprender.js'), V = await import('../app/nucleo/voz.js');
const { todasUnidades } = await import('../conteudo/plano.js'), { nomeParte } = await import('../app/ui/figura-base.js');

test('todas as respostas certas do conteúdo são aceites e as trocadas recusadas', async () => {
  let n = 0;
  for (const ano of [3, 7]) for (const u of todasUnidades(ano, true)) {
    const m = await A.abre(ano, u.disc + '/' + u.id), ids = new Set(m.exercicios.map(e => e.id)); assert.equal(ids.size, m.exercicios.length, 'ids repetidos em ' + m.chave);
    for (const e of m.exercicios) {
      const certa = { mc: e.certa, multi: [...(e.certas || [])].reverse(), vf: e.certa, num: String(e.certa).replace('.', ','), reta: e.certa, pinta: e.certa, relogio: e.certa, escreve: String(e.certas?.[0]).toUpperCase(), lacunas: e.certas, ordena: e.itens, pares: [...(e.pares || [])].reverse(), grupos: e.itens?.map(x => x[1]), toca: e.certa, legenda: e.tipo === 'legenda' ? e.partes.map(k => nomeParte(e.visual, k)) : 0 }[e.tipo];
      const errada = { mc: (e.certa + 1) % (e.ops?.length || 1), multi: [], vf: !e.certa, num: String(e.certa + 1), reta: e.certa + e.passo, pinta: e.certa + 1, relogio: '0:07', escreve: 'zzz', lacunas: e.certas?.map(() => 'zzz'), ordena: [...(e.itens || [])].reverse(), pares: (e.pares || []).map(([a], i, l) => [a, l[(i + 1) % l.length][1]]), grupos: e.itens?.map(x => x[1] + 1), toca: 'nada', legenda: e.partes && e.tipo === 'legenda' ? e.partes.map(() => 'zzz') : 0 }[e.tipo];
      assert.equal(corrige(e, certa).ok, true, `${m.chave}: ${e.q}`); assert.equal(corrige(e, errada).ok, false, `${m.chave}: ${e.q}`); assert.ok(certaEmTexto(e).length, e.q); n++;
    }
  }
  assert.ok(n > 1400, 'só ' + n);
});
test('leitura de números', () => {
  for (const [s, n] of [['1 234,5', 1234.5], ['−3', -3], ['- 3', -3], ['3/4', .75], ['12 cm', 12], ['2,50 €', 2.5], ['10\u00a0000', 10000], ['+7', 7]]) assert.equal(numero(s), n, s); assert.ok(Number.isNaN(numero(''))); assert.ok(Number.isNaN(numero('abc'))); assert.ok(Number.isNaN(numero('-')));
});
test('escrita: acentos avisam, apóstrofos e pontuação perdoam-se', () => {
  const e = { tipo: 'escreve', certas: ['água'] }; assert.deepEqual(corrige(e, 'agua'), { ok: false, nota: 'acento' }); assert.equal(corrige(e, ' Água. ').ok, true); assert.equal(corrige({ tipo: 'escreve', certas: ["don't"] }, 'don’t').ok, true); assert.equal(corrige({ tipo: 'escreve', certas: ['guarda-chuva'] }, 'guarda chuva').ok, true);
});
test('relógio aceita a mesma posição dos ponteiros', () => { assert.equal(corrige({ tipo: 'relogio', certa: '16:45' }, '4:45').ok, true); assert.equal(corrige({ tipo: 'relogio', certa: '12:00' }, '0:00').ok, true); assert.equal(corrige({ tipo: 'relogio', certa: '16:45' }, '4:40').ok, false); });
test('contas: resultados certos em 400 sorteios por tema', () => {
  const calc = q => { const s = q.replace(/\u00a0/g, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/,/g, '.').replace(/(\(-?\d+\)|\d+)²/g, '($1**2)').replace(/(\(-?\d+\)|\d+)³/g, '($1**3)'); return /^[\d\s+\-*/().]+$/.test(s) ? Function(`return ${s.replace(/(-?\d+)\*\*/g, '($1)**')}`)() : null; };
  let feitas = 0;
  for (const t of C.TEMAS) { const r = U.sorte('teste' + t.id); for (let i = 0; i < 400; i++) { const e = t.gera(r, { contas: {} }); assert.ok(e.porque.length > 8 && !/NaN|undefined/.test(e.q + e.porque + JSON.stringify(e.ops || '')), t.id + ' ' + e.porque);
    if (e.tipo === 'num') { assert.ok(Number.isFinite(e.certa) && Math.abs(e.certa * 100 - Math.round(e.certa * 100)) < 1e-6, `${t.id} ${e.q} ${e.certa}`); const v = calc(e.q); if (v !== null) { assert.ok(Math.abs(v - e.certa) < 1e-9, `${e.q} = ${v}, não ${e.certa}`); feitas++; } } else { assert.ok(e.ops.length >= 3 && new Set(e.ops).size === e.ops.length && e.ops[e.certa], `${t.id} ${e.q} ${e.ops}`); } } }
  assert.ok(feitas > 3000, 'só ' + feitas);
});
test('frações: a certa vale mesmo o que diz', () => { const r = U.sorte(9), T = C.TEMAS.find(t => t.id === 'fracoes7'), v = s => { const f = /\{(\d+)\/(\d+)\}/.exec(s); return f ? f[1] / f[2] : +s; }; for (let i = 0; i < 500; i++) { const e = T.gera(r), [a, b] = [...e.q.matchAll(/\{(\d+)\/(\d+)\}/g)].map(x => x[1] / x[2]), c = e.q.includes('×') ? a * b : a + b; assert.ok(Math.abs(v(e.ops[e.certa]) - c) < 1e-9, e.q); e.ops.forEach((o, k) => k === e.certa || assert.ok(Math.abs(v(o) - c) > 1e-9, `${e.q}: ${o} também está certa`)); } });

U.fingeDia('2027-01-05');
test('perfis antigos só são lidos', () => { const a = ES.antigos(); assert.deepEqual(a.map(x => [x.nome, x.ano, x.xp, x.seq]), [['Ana', 7, 320, 4], ['Rui', 3, 0, 0]]); });
test('repetição espaçada: 1, 3, 7… dias e o erro volta ao início', async () => {
  const p = ES.novoPerfil({ nome: 'Teste', ano: 3 }), M = await A.abre(3, 'mat/multiplicar'), e = M.exercicios[0];
  A.regista(p, e, true); assert.deepEqual(p.ex['mat/multiplicar'][e.id], [1, '2027-01-05', 1]); assert.equal(A.devidos(p).length, 0); assert.equal(A.devidos(p, '2027-01-06').length, 1);
  A.regista(p, e, true); assert.equal(p.ex['mat/multiplicar'][e.id][0], 1, 'no mesmo dia não sobe');
  U.fingeDia('2027-01-06'); A.regista(p, e, true); assert.equal(p.ex['mat/multiplicar'][e.id][0], 2); assert.equal(A.devidos(p, '2027-01-08').length, 0); assert.equal(A.devidos(p, '2027-01-09').length, 1);
  A.regista(p, e, false, 2); assert.deepEqual(p.ex['mat/multiplicar'][e.id], [0, '2027-01-06', 0]); assert.equal(A.erros(p).length, 1); assert.equal(A.devidos(p, '2027-01-07').length, 1); U.fingeDia('2027-01-05');
});
test('missão: cabe em 10 a 12 minutos e avança por ordem', () => {
  const p = ES.novoPerfil({ nome: 'M', ano: 7 }), m = A.missao(p); assert.ok(m.passos.length >= 2 && m.passos.length <= 5); assert.equal(m.passos.at(-1).t, 'contas'); assert.equal(A.missaoFez(p, 'contas'), false, 'não salta passos'); for (const x of m.passos) assert.equal(A.missaoFez(p, x.t, x.u), true); assert.equal(p.dias['2027-01-05'].m, 1); assert.equal(A.missao(p), m, 'é a mesma o dia todo');
});
test('foco: respeita a semana e roda as disciplinas', () => { const p = ES.novoPerfil({ nome: 'F', ano: 7 }), v = new Set(); for (let i = 0; i < 14; i++) { const d = U.maisDias('2027-01-04', i), f = A.foco(p, d); assert.ok(f.semana <= Math.max(1, A.semana(d)), f.id); v.add(f.disc); } assert.ok(v.size >= 7, [...v].join()); assert.equal(A.semana('2026-12-24'), 0); assert.equal(A.semana('2027-01-04'), 1); assert.equal(A.semana('2027-03-19'), 11); assert.equal(A.semana('2027-03-20'), 12); });
test('prova e treino: tamanho, níveis e sem repetidos', async () => { const p = ES.novoPerfil({ nome: 'P', ano: 7 }); for (const u of todasUnidades(7, true)) { const M = await A.abre(7, u.disc + '/' + u.id), l = A.paraProva(M, 1), t = A.paraTreino(p, M, 8); assert.equal(l.length, 10, M.chave); assert.equal(new Set(l.map(e => e.id)).size, 10); assert.equal(new Set(t.map(e => e.id)).size, 8); } });
test('juntar dois aparelhos não perde nada', () => {
  const a = { xp: 100, seq: { dias: 3, melhor: 5, ultimo: '2027-01-05' }, unid: { 'mat/x': { lic: 1, lab: [0] } }, ex: { 'mat/x': { a: [2, '2027-01-05', 1] } }, dias: { '2027-01-05': { min: 5, c: 3, e: 1, xp: 30, s: { mat: [3, 1] } } }, contas: { 'x2.3': [1, 0] }, medalhas: { um: '2027-01-05' } }, b = { xp: 80, seq: { dias: 4, melhor: 4, ultimo: '2027-01-06' }, unid: { 'mat/x': { prova: 90, lab: [1] }, 'port/y': { lic: 1 } }, ex: { 'mat/x': { a: [1, '2027-01-04', 1], b: [1, '2027-01-06', 1] } }, dias: { '2027-01-05': { min: 9, c: 1, e: 0, xp: 10, s: { mat: [1, 0], port: [2, 2] } } }, contas: { 'x2.3': [3, 1] }, medalhas: { um: '2027-01-04', dois: '2027-01-06' } };
  const j = ES.junta(a, b); assert.equal(j.xp, 100); assert.deepEqual(j.seq, { dias: 4, melhor: 5, ultimo: '2027-01-06' }); assert.deepEqual(j.unid['mat/x'], { lic: 1, lab: [0, 1], prova: 90 }); assert.deepEqual(j.ex['mat/x'], { a: [2, '2027-01-05', 1], b: [1, '2027-01-06', 1] }); assert.deepEqual(j.dias['2027-01-05'], { min: 9, c: 3, e: 1, xp: 30, s: { mat: [3, 1], port: [2, 2] } }); assert.deepEqual(j.contas['x2.3'], [3, 1]); assert.equal(j.medalhas.um, '2027-01-04');
});
test('voz: símbolos e línguas', () => { assert.equal(V.dito('×'), 'vezes'); assert.equal(V.dito('−3'), 'menos 3'); assert.equal(V.dito('1/2'), 'um meio'); assert.equal(V.fracDita('3', '4'), 'três quartos'); assert.equal(V.dito('10\u00a0000'), '10000'); assert.equal(V.dito('a.C.'), 'antes de Cristo'); assert.equal(V.lingua('kitchen', 'ing'), 'en'); assert.equal(V.lingua('cadeira', 'ing'), 'pt'); assert.equal(V.lingua('la gare', 'fr'), 'fr'); assert.equal(V.lingua('kitchen', 'mat'), 'pt'); assert.equal(V.lingua('12', 'ing'), 'pt'); });
test('texto: as contas curtas não se partem no fim da linha', () => {
  const v = t => U.md(t).replace(/\u00a0/g, '_');
  assert.equal(v('7 jarras são 7 × 5 = 35 flores.'), '7 jarras são 7_×_5 =_35 flores.'); assert.equal(v('2x + 3 = 11'), '2x_+_3 =_11'); assert.equal(v('100 + 200 + 300 + 400'), '100 +_200 +_300 +_400'); assert.equal(v('300 + 200 = 400 + 100'), '300 +_200 =_400 +_100'); assert.equal(v('30 + 12 = **42**'), '30_+_12 =_<strong>42</strong>'); assert.equal(v('Tens 3 e 4: junta.'), 'Tens 3 e 4: junta.'); assert.equal(v('um texto = outro'), 'um texto = outro'); assert.equal(v('3 horas + 15 + 15'), '3 horas + 15_+_15'); assert.equal(v('a + branco'), 'a + branco'); assert.equal(v('(5 + 2) × 3'), '(5_+_2) × 3');
});
test('texto: marcas e números', () => { assert.equal(U.md('**a** <b> {3/4}'), '<strong>a</strong> &lt;b&gt; <span class="frac" role="img" aria-label="3/4"><span>3</span><span>4</span></span>'); assert.equal(U.mdBlocos('um\n- a\n- b\ndois'), '<p>um</p><ul><li>a</li><li>b</li></ul><p>dois</p>'); assert.equal(U.num(12345.6), '12\u00a0345,6'); assert.equal(U.num(-1234), '−1234'); });

test('lacunas e escrita: os sinais de pontuação não se confundem uns com os outros', async () => {
  const { corrige } = await import('../app/nucleo/corrigir.js'), l = { tipo: 'lacunas', frase: 'Ele gritou___ — Cuidado___', certas: [':', '!'], banco: [':', '!', ',', '?'] };
  assert.equal(corrige(l, [':', '!']).ok, true); assert.equal(corrige(l, ['!', ':']).ok, false); assert.deepEqual(corrige(l, [':', '?']).partes, [true, false]);
  const m = { tipo: 'lacunas', frase: '___ you draw? Yes, I ___.', certas: ['Can', 'can'], banco: ['Can', 'can', 'Do', 'am'] }; assert.equal(corrige(m, ['can', 'Can']).ok, false); assert.equal(corrige(m, ['Can', 'can']).ok, true);
  const f = { tipo: 'escreve', q: 'Completa: «Elle ___ (chanter) bien.»', certas: ['chante'] }; for (const r of ['chante', 'Elle chante bien.', 'elle chante bien']) assert.equal(corrige(f, r).ok, true, r); for (const r of ['Elle', 'Elle bien', 'Elle danse bien.', 'Elle ___ bien.', '']) assert.equal(corrige(f, r).ok, false, r);
  const t = { tipo: 'escreve', q: 'Que termo corresponde a esta definição?', certas: ['cratera'] }; for (const r of ['cratera', 'a cratera', 'A cratera.', 'uma cratera']) assert.equal(corrige(t, r).ok, true, r); for (const r of ['a', 'a chaminé', 'acratera']) assert.equal(corrige(t, r).ok, false, r);
  assert.equal(corrige({ tipo: 'escreve', q: 'Escreve o feminino de «o gato».', certas: ['gata'] }, 'o gata').ok, false); assert.equal(corrige({ tipo: 'escreve', voz: 'en', q: 'Completa: «three ___».', certas: ['dresses'] }, 'a dresses').ok, false); assert.equal(corrige({ tipo: 'escreve', q: 'Que determinante falta?', certas: ['o'] }, 'o').ok, true);
  const v = { tipo: 'escreve', q: 'Completa: «A pessoa ___.»', certas: ['nada'] }; for (const r of ['nada', 'A pessoa nada', 'a pessoa nada.']) assert.equal(corrige(v, r).ok, true, r); assert.equal(corrige(v, 'a pessoa canta').ok, false);
  const g = { tipo: 'escreve', q: 'Escreve o past simple.', visual: { v: 'frase', partes: [['The bus', 'sujeito'], ['___', 'stop'], ['at the station.', 'onde']] }, certas: ['stopped'] }; assert.equal(corrige(g, 'The bus stopped at the station').ok, true); assert.equal(corrige(g, 'The bus stop at the station').ok, false); assert.equal(corrige(g, 'stopped').ok, true);
  const e = { tipo: 'escreve', certas: ['?'] }; assert.equal(corrige(e, '?').ok, true); assert.equal(corrige(e, '!').ok, false); assert.equal(corrige({ tipo: 'escreve', certas: ['Olá!'] }, 'olá').ok, true);
});
test('testes marcados: o plano reparte a matéria, acompanha o que se faz e guarda os dois últimos dias', () => {
  const p = ES.novoPerfil({ nome: 'T', ano: 3 }), us = ['fracoes', 'comparar-fracoes', 'dividir'], t = { id: 'a', d: 'mat', dia: U.maisDias('2027-01-05', 9), u: us }; p.agenda = [t];
  const P = A.planoTeste(p, t), T = P.dias.flatMap(d => d.l).filter(x => x.c); assert.equal(P.n, 9); assert.equal(P.dias.length, 9); assert.deepEqual(P.dias.at(-1).l, [{ t: 'resumo' }]); assert.deepEqual(P.dias.at(-2).l, [{ t: 'teste' }]);
  assert.equal(T.length, 12); assert.equal(P.apertado, 0); assert.equal(P.dias[0].l.length, 2); for (const u of us) { const o = ['licao', 'treino', 'resolve', 'prova'].map(k => T.findIndex(x => x.t === k && x.c === 'mat/' + u)); assert.ok(o[0] < o[1] && o[1] < o[2] && o[2] < o[3], u); }
  ES.unid(p, 'mat/fracoes').lic = 1; assert.equal(A.planoTeste(p, t).dias[0].l.length, 1); ES.unid(p, 'mat/dividir').lic = 1; const Q = A.planoTeste(p, t); assert.equal(Q.dias[0].l.length, 0, 'o dia de hoje tem fim'); assert.equal(Q.feitas, 2);
  assert.equal(A.planoTeste(p, t, '2027-01-06').feitas, 0, 'no dia seguinte recomeça a contar');
  for (let n = 0; n <= 4; n++) { const x = { d: 'mat', dia: U.maisDias('2027-01-05', n), u: us }, R = A.planoTeste(p, x); assert.equal(R.dias.length, Math.max(1, n)); assert.ok(R.dias.at(-1).l.some(y => y.t === 'resumo')); assert.equal(R.dias.flatMap(d => d.l).some(y => y.t === 'teste'), n >= 2); assert.ok(R.dias.every(d => d.l.filter(y => y.c).length <= 3)); }
  const f = A.foco(p); assert.equal(f.disc, 'mat'); assert.ok(us.includes(f.id), 'a missão puxa para o teste'); t.x = 1; assert.equal(A.proximosTestes(p).length, 0);
});
test('agenda e prémios: ganha a última mudança e os prémios não saem do aparelho', async () => {
  const b0 = { xp: 0, unid: {}, ex: {}, dias: {}, contas: {}, medalhas: {} }, j = ES.junta({ ...b0, agenda: [{ id: 1, m: 1, dia: 'a' }, { id: 3, m: 5, nota: 80 }] }, { ...b0, agenda: [{ id: 1, m: 2, x: 1 }, { id: 2, m: 1 }, { id: 3, m: 4 }] });
  assert.deepEqual(j.agenda, [{ id: 1, m: 2, x: 1 }, { id: 3, m: 5, nota: 80 }, { id: 2, m: 1 }]); const N = await import('../app/nucleo/nuvem.js'), s = N.semPrivado({ nome: 'a', escrita: [1], premios: [{ nome: 'cinema' }], agenda: [1], xp: 3 }); assert.deepEqual(s, { agenda: [1], xp: 3 });
});
test('prémios: contam só o esforço feito depois de combinados, e ganham-se uma vez', async () => {
  const { combina, andou, vePremios, premios, MEDIDAS } = await import('../app/nucleo/premios.js'), p = ES.novoPerfil({ nome: 'G', ano: 3 }), dia = (d, m) => { p.dias[d] = { c: 5, e: 1, min: 9, m }; };
  dia('2027-01-02', 1); dia('2027-01-03', 0); assert.equal(MEDIDAS.missoes.v(p), 1); assert.equal(MEDIDAS.dias.v(p), 2); const x = combina(p, { nome: 'Bolo', t: 'missoes', n: 2 }), y = combina(p, { nome: 'Filme', t: 'dias', n: 1 }); assert.equal(andou(p, x), 0); assert.equal(vePremios(p).length, 0);
  dia('2027-01-04', 1); assert.equal(andou(p, x), 1); assert.deepEqual(vePremios(p).map(z => z.nome), ['Filme']); assert.equal(vePremios(p).length, 0, 'não avisa duas vezes'); dia('2027-01-05', 1); assert.deepEqual(vePremios(p).map(z => z.nome), ['Bolo']); p.dias = {}; assert.equal(andou(p, x), 2, 'o que se ganhou não se perde'); y.x = 1; assert.deepEqual(premios(p).map(z => z.nome), ['Bolo']);
});

test('a app só usa o que o iOS 15.4 já conhece, ou tem alternativa', async () => {
  const fs = await import('node:fs'), path = await import('node:path'), raiz = path.join(import.meta.dirname, '..'), maus = [];
  const NOVOS = [[/\(\?<[=!]/, 'expressão que olha para trás (iOS 16.4)'], [/\.(findLast|findLastIndex|toSorted|toReversed|toSpliced)\(/, 'métodos de listas novos (iOS 15.4 a 16)'], [/(Object|Map)\.groupBy|Promise\.withResolvers|Array\.fromAsync|AbortSignal\.(timeout|any)|requestIdleCallback|startViewTransition/, 'função nova'], [/\bstatic\s*\{/, 'bloco estático de classe (iOS 16.4)']];
  const ver = d => { for (const e of fs.readdirSync(path.join(raiz, d), { withFileTypes: true })) { const f = d + '/' + e.name; if (e.isDirectory()) { ver(f); continue; } if (!/\.(js|css)$/.test(f)) continue; const t = fs.readFileSync(path.join(raiz, f), 'utf8');
    if (f.endsWith('.js')) { for (const [r, n] of NOVOS) if (r.test(t)) maus.push(`${f}: ${n}`); if (/color-mix\(/.test(t) && f !== 'app/ui/traco.js') maus.push(`${f}: mistura de cor sem alternativa: usar clara() ou escura()`); }
    else for (const [r, a] of [[/color-mix\(/, '@supports not (color:color-mix('], [/\dcqw/, '@supports not (width:1cqw)'], [/@container/, '@supports not (container-type:']]) if (r.test(t) && !t.includes(a)) maus.push(`${f}: falta ${a}…)`); } };
  for (const d of ['app', 'conteudo', 'lib']) ver(d); assert.deepEqual(maus, []);
});

test('o leitor de vídeo procura os vídeos na memória em que o sw.js os guarda', async () => {
  const fs = await import('node:fs'), ler = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), nome = /\bC = '([^']+)'/.exec(ler('sw.js'))[1];
  assert.ok(ler('app/ecras/video.js').includes(`caches.open('${nome}')`), nome);
  const { app, media } = JSON.parse(ler('ficheiros.json')), filmes = Object.keys(media).filter(f => /videos\/.*\.mp4$/.test(f)); assert.ok(filmes.length > 10); assert.deepEqual(filmes.filter(f => !app[f.replace('.mp4', '.json')]), [], 'as legendas guardam-se logo no arranque');
});

test('vídeos: cada palavra da legenda tem o seu instante, por ordem e dentro da frase', async () => {
  const fs = await import('node:fs'), P = new URL('../media/videos/', import.meta.url), V = fs.readdirSync(P).filter(f => f.endsWith('.json')); assert.ok(V.length > 10);
  for (const f of V) { let antes = 0; for (const [a, b, t, T] of JSON.parse(fs.readFileSync(new URL(f, P), 'utf8')).legendas) { assert.ok(a >= antes - .01 && b > a, `${f}: ${t}`); antes = b; assert.equal(T?.length, t.split(' ').length, `${f}: ${t}`); T.forEach((x, i) => assert.ok(x >= (i ? T[i - 1] : a) && x < b, `${f}: ${t} (${i + 1}.ª palavra aos ${x} s)`)); } }
});
