// Motor e temas do «Inglês com o Claude» (sem navegador): node --test testes/ingles.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

await import('../tutor-ingles/motor.js');
await import('../tutor-ingles/temas.js');
const M = globalThis.Motor, T = globalThis.Temas, IDS = T.lista.map(t => t.id), DIA = 864e5, AGORA = Date.UTC(2027, 0, 10, 12);

const conversa = (...falas) => ({ id: 's1', scene: { id: 'standup', title: 'Daily stand-up', titleEn: 'Daily stand-up meeting', aim: 'give an update' }, level: 'B1', startedAt: AGORA, turns: falas.flatMap((x, i) => [{ r: 't', x: 'Question ' + (i + 1) + '?' }, typeof x === 'string' ? { r: 'm', x } : x]) });
/** Uma medição inventada: n erros por tema, em w palavras, há d dias. */
const med = (d, w, por = {}, mais = {}) => ({ id: 'm' + d, at: AGORA - d * DIA, words: w, turns: 8, scene: 'Cena', sid: 'standup', level: 'B1', errors: Object.entries(por).flatMap(([t, n]) => Array.from({ length: n }, (_, i) => ({ t, s: `wrong ${t} ${d} ${i}`, b: `right ${t} ${d} ${i}`, y: 'regra', w: 2, n: i + 1 }))), ...mais });

test('compara a fala, e não a escrita: contrações, pontuação, homófonos, números e compostos', () => {
  for (const [a, b] of [["We've finished.", 'we have finished'], ["It's ready", 'it is ready'], ["It's been hard", 'it has been hard'], ["I'd wait", 'I would wait'], ["I'd known", 'I had known'], ["Their is a problem", 'there is a problem'],
    ["Its necessary", "it's necessary"], ["I dont know", "I don't know"], ["at 3 o'clock", 'at three oclock'], ['the go-live', 'the go live'], ['the cutover plan', 'the cut-over plan'], ['organize the data', 'organise the data'],
    ["the client's data", 'the clients data'], ['um we need uh more time', 'we need more time'], ["I can't", 'I cannot'], ['20% of users', 'twenty percent of users'], ['OK, thanks', 'okay thanks']]) assert.ok(M.same(a, b), a + ' = ' + b);
  for (const [a, b] of [['It depends of the client', 'It depends on the client'], ['the client need', 'the client needs'], ['I work here', 'I worked here'], ['a problem', 'the problem'], ['informations', 'information'], ['', '']]) assert.ok(!M.same(a, b), a + ' ≠ ' + b);
});

test('padrões de resposta: alternativas, palavras opcionais e a primeira é a que se mostra', () => {
  assert.deepEqual(M.expand("I{'ll| will} call [you] back"), ["I'll call you back", "I'll call back", 'I will call you back', 'I will call back']);
  assert.equal(M.shown(["It{'s| is} fine."]), "It's fine.");
});

test('corrige uma resposta livre e, quando falha, mostra a versão certa mais parecida', () => {
  const A = ["I{'ve| have} been working on this project since March.", 'I started this project in March.'];
  assert.ok(M.check('i have been working on this project since march', A).ok); assert.ok(M.check("I've been working on this project since March please", A).ok);
  const e = M.check('I started in this project in March', A); assert.equal(e.ok, false); assert.equal(e.best, 'I started this project in March.');
  assert.equal(M.check('', A).ok, false);
});

test('conta as palavras ditas, e não conta as respostas lidas das «Ideias»', () => {
  const s = conversa('We loaded the data yesterday', { r: 'm', x: 'I will send you the plan by Friday', h: 1 }, "It's ready"); const t = M.turnsOf(s);
  assert.deepEqual(t.map(x => [x.n, x.x]), [[1, 'We loaded the data yesterday'], [3, "It's ready"]]); assert.equal(M.countWords(t.map(x => x.x).join(' ')), 7);
  const p = M.evaluationPrompt(s, T.lista); assert.match(p, /^L1: We loaded/m); assert.match(p, /^L3: It's ready/m); assert.doesNotMatch(p, /^L2:/m); assert.match(p, /not examine/);
});

test('só aceita erros que o aluno disse mesmo, e deita fora os que não são da fala', () => {
  const s = conversa('Yesterday I am working in this project since March and is necessary more informations', 'The client need the report until Friday', 'We have finished the test'), t = M.turnsOf(s);
  const { errors, dropped } = M.readErrors([
    { n: 1, said: 'I am working in this project since March', better: "I've been working on this project since March", topic: 'perfect', weight: 2, why: 'since pede present perfect' },
    { n: 1, said: 'I am working in this project since March', better: "I've been working on this project since March", topic: 'prep', weight: 2, why: 'work on a project' },
    { n: 1, said: 'I am working in this project since March', better: "I've been working on this project since March", topic: 'tense', weight: 2, why: 'o mesmo erro outra vez' },
    { n: 'L2', said: 'The client need', better: 'The client needs', topic: 'NUMBER', weight: 9, why: 'he/she/it com -s' },
    { n: 1, said: 'the report until Friday', better: 'the report by Friday', topic: 'future', weight: 0 },
    { n: 3, said: 'we have finish the test', better: 'we have finished the test', topic: 'tense' },
    { n: 3, said: 'We have finished', better: "We've finished.", topic: 'tense' },
    { n: 1, said: 'more informations', better: 'more information', topic: 'qualquer coisa' },
    { n: 2, said: '', better: 'x', topic: 'prep' }, null, 'lixo',
  ], t, IDS);
  assert.deepEqual(errors.map(e => [e.t, e.n, e.w]), [['perfect', 1, 2], ['prep', 1, 2], ['number', 2, 3], ['future', 2, 1], ['other', 1, 2]]);
  assert.deepEqual(dropped, { empty: 3, same: 1, missing: 1, twice: 1 });
  assert.deepEqual(M.readErrors('nada', t, IDS).errors, []);
});

test('o mesmo erro citado com mais ou menos palavras conta uma vez; repetido noutra fala, conta outra', () => {
  const t = M.turnsOf(conversa('It depends of the client and of the team', 'It depends of the volume'));
  const { errors } = M.readErrors([
    { n: 1, said: 'It depends of the client', better: 'It depends on the client', topic: 'prep' }, { n: 1, said: 'depends of the', better: 'depends on the', topic: 'prep' }, { n: 2, said: 'It depends of the volume', better: 'It depends on the volume', topic: 'prep' }], t, IDS);
  assert.deepEqual(errors.map(e => e.n), [1, 2]);
});

test('citações com reticências valem se as partes estiverem lá pela ordem', () => {
  const t = M.turnsOf(conversa('Why you did not send me the file yesterday'));
  assert.equal(M.readErrors([{ n: 1, said: 'Why you … send me the file', better: "Why didn't you send me the file", topic: 'question' }], t, IDS).errors.length, 1);
  assert.equal(M.readErrors([{ n: 1, said: 'send me … why you', better: 'x y z', topic: 'question' }], t, IDS).errors.length, 0);
});

test('avaliação completa: usos certos do foco confirmados, e uma resposta cortada a meio aproveita-se', () => {
  const s = Object.assign(conversa('We have loaded the data', 'I am here since two hours'), { focus: 'perfect' });
  const boa = M.readEvaluation({ errors: [{ n: 2, said: 'I am here since two hours', better: "I've been here for two hours", topic: 'perfect', weight: 2, why: 'x' }], right: ['We have loaded the data', 'never said this', 'we have loaded'], headline: 'Bem.', went_well: ['a', ''], phrases: [{ en: 'By the way', pt: 'Já agora' }, { pt: 'x' }] }, s, IDS);
  assert.equal(boa.errors.length, 1); assert.equal(boa.right, 1); assert.deepEqual(boa.went_well, ['a']); assert.deepEqual(boa.phrases, [{ en: 'By the way', pt: 'Já agora' }]);
  assert.equal(M.readEvaluation({ foo: 1 }, s, IDS), null); assert.equal(M.readEvaluation(null, s, IDS), null);
  const cortada = M.salvage('{"errors":[{"n":2,"said":"I am here since two hours","better":"I\'ve been here for two hours","topic":"perfect","weight":2,"why":"usa \\"for\\" {dura}"},{"n":1,"said":"We ha');
  assert.equal(cortada.errors.length, 1); assert.equal(cortada.errors[0].why, 'usa "for" {dura}'); assert.equal(M.salvage('desculpa, não consigo'), null); assert.deepEqual(M.salvage('{"errors": [], "headline": "Muito bem', IDS).errors, []);
});

test('as correções principais: primeiro as graves e as que se repetem, sem frases iguais', () => {
  const e = [['article', 'a one', 1], ['prep', 'b two', 2], ['prep', 'c three', 2], ['tone', 'd four', 3], ['prep', 'b two', 2]].map(([t, s, w], i) => ({ t, s, b: s + ' ok', w, n: i + 1 }));
  assert.deepEqual(M.topFixes(e, 3).map(x => x.s), ['d four', 'b two', 'c three']);
});

test('evolução: só fala em melhoria quando a diferença é maior do que o acaso', () => {
  assert.equal(M.progress([]).all, null); assert.equal(M.progress([med(1, 200, { prep: 5 })]).all, null);
  const pouco = M.progress([med(2, 200, { prep: 6 }), med(1, 200, { prep: 5 })]); assert.equal(pouco.all.dir, 'same');
  const lento = [30, 25, 20, 15, 10, 5].map((d, i) => med(d, 250, { prep: [12, 13, 11, 12, 11, 12][i] })); assert.equal(M.progress(lento).all.dir, 'same');
  const bom = M.progress([30, 25, 20, 15, 10, 5].map((d, i) => med(d, 250, { prep: [14, 13, 12, 8, 6, 5][i] }))); assert.equal(bom.all.dir, 'better'); assert.equal(bom.k, 3); assert.equal(bom.all.before.e, 39); assert.equal(bom.all.after.e, 19);
  const mau = M.progress([30, 25, 20, 15, 10, 5].map((d, i) => med(d, 250, { prep: [4, 5, 6, 12, 14, 13][i] }))); assert.equal(mau.all.dir, 'worse');
});

test('conversas curtas demais não entram nas contas, e os erros que o aluno tirou também não', () => {
  const l = [med(3, 200, { prep: 4 }), med(2, 12, { prep: 9 }), med(1, 180, { prep: 2 })]; l[2].errors[0].x = 1;
  assert.equal(M.counted(l).length, 2); const p = M.progress(l); assert.equal(p.errors, 5); assert.equal(p.words, 380);
  assert.equal(M.table(l, IDS).find(r => r.id === 'prep').total, 5);
});

test('onde melhorar: pesa a gravidade e o que é recente, e não um tema já ultrapassado', () => {
  const l = [med(40, 200, { article: 9 }), med(35, 200, { article: 8 }), med(6, 200, { article: 1, question: 3 }), med(4, 200, { question: 3 }), med(2, 200, { question: 4 }), med(1, 200, { question: 2, prep: 1 })];
  const t = M.table(l, IDS); assert.equal(t[0].id, 'question'); assert.equal(t[0].recent, 12); assert.equal(t[0].last.s.startsWith('wrong question 1'), true); assert.equal(t.length, IDS.length); assert.deepEqual(t.find(r => r.id === 'question').by, [0, 0, 3, 3, 4, 2]);
  const grave = [med(1, 200, { prep: 2, tone: 2 })]; grave[0].errors.filter(e => e.t === 'tone').forEach(e => { e.w = 3; }); assert.equal(M.table(grave, IDS)[0].id, 'tone');
});

test('próximo passo: diagnóstico, treinar, falar com o foco, voltar a treinar, subir a fasquia', () => {
  const passo = (l, tr = {}) => { const s = M.next(l, tr, IDS); return [s.step, s.id].filter(Boolean).join(' '); };
  assert.equal(passo([]), 'diag'); assert.equal(passo([med(1, 10, { prep: 3 })]), 'diag');
  const l = [med(3, 200, { prep: 4, article: 1 })]; assert.equal(passo(l), 'train prep');
  const bem = { prep: { items: {}, sets: [{ at: AGORA - 2 * DIA, n: 8, ok: 6 }] } }; assert.equal(passo(l, bem), 'talk prep');
  assert.equal(passo(l, { prep: { items: {}, sets: [{ at: AGORA - 2 * DIA, n: 8, ok: 4 }] } }), 'train prep', 'menos de 70 % não chega');
  assert.equal(passo([...l, med(1, 200, { prep: 3 })], bem), 'train prep', 'voltou a falhar depois do treino');
  assert.equal(passo([med(3, 200, {})]), 'up');
  assert.equal(passo([med(3, 200, { other: 5 })]), 'up', '«outros» não tem lição');
});

test('estado de cada tema', () => {
  const l = [med(20, 200, { prep: 4, article: 2 }), med(9, 200, { article: 2 }), med(6, 200, { article: 1 }), med(3, 200, { article: 1 })], row = (id, li = l) => M.table(li, IDS).find(r => r.id === id);
  assert.equal(M.state(row('prep')), 'gone'); assert.equal(M.state(row('article')), 'train'); assert.equal(M.state(row('tone')), 'clean'); assert.equal(M.state(row('tone', [])), 'none');
  assert.equal(M.state(row('article'), { items: {}, sets: [{ at: AGORA, n: 8, ok: 8 }] }), 'talk');
});

test('repetição espaçada: o que se acerta volta mais tarde, o que se falha volta já', () => {
  let r = M.grade(undefined, true, AGORA); assert.deepEqual(r, [1, 1, 1, AGORA]); assert.equal(M.dueAt(r), AGORA + DIA); r = M.grade(r, true, AGORA + DIA); assert.equal(M.dueAt(r), AGORA + 4 * DIA);
  r = M.grade(r, false, AGORA + 4 * DIA); assert.deepEqual(r, [0, 3, 2, AGORA + 4 * DIA]); assert.equal(M.dueAt(r), AGORA + 4 * DIA); assert.equal(M.dueAt(undefined), 0);
});

test('uma série tem as frases do aluno, começa por escolher e acaba a falar', () => {
  const tema = T.lista.find(t => t.id === 'prep'), l = [med(1, 200, { prep: 5 })], own = M.ownItems(l, 'prep'); assert.equal(own.length, 5); assert.equal(own[0].k, 'own');
  const s = M.buildSet({ bank: tema.ex, own, items: {}, now: AGORA, rnd: () => .5 }); assert.equal(s.length, 8); assert.equal(s.filter(x => x.k === 'own').length, 3); assert.equal(s[0].k, 'pick'); assert.equal(s.at(-1).k, 'say'); assert.equal(new Set(s.map(x => x.id)).size, 8);
  const items = {}; for (const x of tema.ex) items[x.id] = M.grade(undefined, true, AGORA); const falhou = tema.ex.find(x => x.k === 'pick').id; items[falhou] = M.grade(undefined, false, AGORA);
  const s2 = M.buildSet({ bank: tema.ex, own: [], items, now: AGORA + 1000, rnd: () => .5 }); assert.equal(s2.length, 8, 'há sempre com que treinar'); assert.ok(s2.some(x => x.id === falhou), 'o que falhou volta logo');
  assert.equal(M.buildSet({ bank: tema.ex.slice(0, 3), own: [], items: {}, now: AGORA }).length, 3);
});

test('as frases do aluno: sem repetir, da mais recente para a mais antiga, e sem símbolos dos padrões', () => {
  const l = [med(5, 200, { prep: 1 }), med(1, 200, {})]; l[1].errors = [{ t: 'prep', s: 'depends of', b: 'depends {on|', y: 'r', w: 2, n: 1 }, { t: 'prep', s: 'Depends of.', b: 'depends on', y: 'r', w: 2, n: 3 }, { t: 'prep', s: 'in Monday', b: 'on Monday', y: 'r', w: 2, n: 4, x: 1 }];
  const o = M.ownItems(l, 'prep'); assert.deepEqual(o.map(x => x.q), ['depends of', 'wrong prep 5 0']); assert.ok(M.check('depends on', o[0].a).ok); assert.match(o[0].id, /^own-[a-z0-9]+$/);
});

test('treino feito em dois sítios junta-se sem perder nada', () => {
  const a = { items: { x: [1, 1, 1, 10], y: [2, 2, 2, 50] }, sets: [{ at: 10, n: 8, ok: 5 }] }, b = { items: { x: [0, 2, 1, 20] }, sets: [{ at: 20, n: 8, ok: 6 }, { at: 10, n: 8, ok: 5 }] };
  assert.deepEqual(M.mergeTraining(a, b), { items: { x: [0, 2, 1, 20], y: [2, 2, 2, 50] }, sets: [{ at: 10, n: 8, ok: 5 }, { at: 20, n: 8, ok: 6 }] }); assert.deepEqual(M.mergeTraining(null, a), a);
});

test('conversa por voz colada: ficam só as frases do aluno', () => {
  assert.deepEqual(M.readTalk('```text\nME: Hello, I am working here since May\nCOACH: Great!\n**ME:** It depends of the client\nand of the budget\n2. ME: One thing: we need time\n```'),
    ['Hello, I am working here since May', 'It depends of the client and of the budget', 'One thing: we need time']);
  assert.deepEqual(M.readTalk('Yesterday I loaded the data\n\nNow we test it'), ['Yesterday I loaded the data', 'Now we test it'], 'sem nomes, são todas dele');
  assert.deepEqual(M.readTalk('Ana Lima: Good morning\nRui Costa: Morning\nAna Lima: Shall we start?'), [], 'com nomes e sem ME, não adivinha quem é quem');
  assert.deepEqual(M.readTalk('Rita: Hello there\nRita: I work here'), ['Hello there', 'I work here'], 'um só nome em todas as linhas é o dele');
  assert.deepEqual(M.readTalk('Coach: Hello there\nCoach: How are you?'), [], 'a não ser que seja o do tutor');
  assert.deepEqual(M.readTalk('Hello: this is me\nI work here'), ['Hello: this is me', 'I work here'], 'dois pontos no meio da frase não são um nome');
  assert.deepEqual(M.readTalk(''), []);
});

test('segunda opinião: só vale uma resposta clara do modelo', () => {
  const p = M.judgePrompt({ k: 'say', pt: 'Ainda não recebemos os dados.', a: ['We haven’t received the data[ yet].'] }, 'We did not get the data yet', { en: 'present perfect' });
  for (const s of ['Ainda não recebemos os dados.', 'We haven’t received the data yet.', 'We did not get the data yet', 'present perfect', 'European Portuguese']) assert.ok(p.includes(s), s);
  assert.ok(M.judgePrompt({ k: 'own', q: 'I am agree', a: ['I agree'] }, 'I do agree', { en: 'x' }).includes('I am agree'), 'nos outros, a frase a corrigir');
  assert.deepEqual(M.readJudge({ ok: true, why: ' Também se diz. ', better: '' }), { ok: true, why: 'Também se diz.', better: '' });
  assert.deepEqual(M.readJudge({ ok: false, why: 'Falta o have.', better: 'We have not got the data yet' }), { ok: false, why: 'Falta o have.', better: 'We have not got the data yet' });
  for (const x of [null, 'yes', {}, { ok: 'true' }, []]) assert.equal(M.readJudge(x), null);
});

test('a frase certa completa de qualquer exercício', () => {
  assert.equal(M.answer({ k: 'pick', q: 'We ___ it.', o: ['do', 'did'], a: 1 }), 'We did it.');
  assert.equal(M.answer({ k: 'pick', sit: 1, q: 'O que dizes?', o: ['What?', 'Sorry?'], a: 1 }), 'Sorry?');
  assert.equal(M.answer({ k: 'say', pt: 'x', a: ['I{’ll| will} go[ now].'] }), 'I’ll go now.');
  for (const t of T.lista) for (const e of t.ex) {
    const s = M.answer(e);
    assert.ok(M.countWords(s) >= 2 && !/[_{}|[\]]/.test(s), e.id + ': ' + s);
  }
});

test('mais frases feitas pelo tutor: só entram as que se podem corrigir', () => {
  const r = M.readDrills({ items: [{ pt: 'Depende do cliente.', en: 'It depends on the client.', alt: ['That depends on the client.', 5, 'x{y'], why: 'depend on' }, { pt: 'Olá', en: '' }, { pt: 'Sim', en: 'Yes' }, { pt: 'Depende do cliente.', en: 'It depends on the client', why: '' }, null] });
  assert.equal(r.length, 1); assert.equal(r[0].k, 'say'); assert.ok(M.check('that depends on the client', r[0].a).ok); assert.deepEqual(M.readDrills('x'), []);
});

/* ---------- a teoria e os exercícios ---------- */
test('cada tema tem tudo: regra, porquê, esquema, comparações, cenas e exercícios', () => {
  assert.equal(T.v, M.v); assert.equal(new Set(IDS).size, IDS.length); assert.ok(IDS.length >= 14);
  for (const t of T.lista) {
    for (const k of ['title', 'en', 'big', 'trap']) assert.ok(t[k] && t[k].length > 5, t.id + ' ' + k); assert.ok(t.short && t.short.length <= 18, t.id + ' nome curto');
    assert.ok(t.rules.length >= 2 && t.rules.length <= 5, t.id); assert.ok(t.pairs.length >= 4 && t.pairs.every(p => p.length === 3 && !M.same(p[0], p[1]) && p[2]), t.id + ' comparações'); assert.ok(['time', 'blocks', 'cols', 'steps', 'scale', 'words'].includes(t.visual.k), t.id + ' esquema'); assert.ok(t.scenes.length >= 2, t.id + ' cenas');
    const c = k => t.ex.filter(x => x.k === k).length; assert.ok(t.ex.length >= 10 && c('pick') >= 4 && c('order') >= 1 && c('fix') >= 1 && c('say') >= 2, `${t.id}: ${t.ex.length} exercícios`);
  }
});

test('cada exercício tem uma resposta certa que o motor aceita, e recusa as erradas', () => {
  const ids = new Set();
  for (const t of T.lista) for (const x of t.ex) {
    const onde = x.id + ': '; assert.match(x.id, new RegExp('^' + t.id + '-\\d+$'), onde); assert.ok(!ids.has(x.id), onde + 'id repetido'); ids.add(x.id); assert.ok(x.w && x.w.length > 5 && x.w.length < 200, onde + 'explicação');
    if (x.k === 'pick') {
      assert.ok(x.o.length >= 3 && x.o.length <= 4 && new Set(x.o.map(o => o.toLowerCase())).size === x.o.length, onde + 'opções'); assert.ok(Number.isInteger(x.a) && x.a >= 0 && x.a < x.o.length, onde + 'certa'); assert.ok((x.q.match(/___/g) || []).length <= 1, onde + 'uma só falha');
      if (!x.q.includes('___')) assert.ok(x.sit, onde + 'sem falha, tem de ser uma situação'); continue;
    }
    for (const p of x.a) { const n = M.expand(p, 5000).length; assert.ok(n >= 1 && n <= M.MAX_VARIANTS, onde + n + ' variantes'); for (const v of M.expand(p)) assert.ok(!/[{}[\]|]|\s{2}|\s[.,?’']/.test(v), onde + v); }
    const certa = M.shown(x.a); assert.ok(M.check(certa, x.a).ok, onde + certa); assert.match(certa, /[.?!]$/, onde + 'pontuação');
    if (x.k === 'fix') assert.ok(!M.check(x.q, x.a).ok, onde + 'a frase errada não pode contar como certa'); else assert.ok(x.pt, onde + 'falta o português');
    if (x.k === 'order') { const p = M.pieces(x); assert.ok(p.length >= 4 && p.length <= 13, onde + p.length + ' peças'); for (const v of x.a.flatMap(y => M.expand(y))) { const ha = p.map(w => w.toLowerCase()); for (const w of M.wordsOf(v)) { const i = ha.indexOf(w.toLowerCase()); assert.ok(i >= 0, onde + 'não há peças para «' + v + '»'); ha.splice(i, 1); } } assert.ok(M.check(M.wordsOf(certa).join(' '), x.a).ok, onde); for (const e of x.x || []) assert.ok(!M.wordsOf(certa).some(w => w.toLowerCase() === e.toLowerCase()), onde + 'peça a mais que faz parte da resposta'); }
  }
});

test('nas lacunas, só a opção certa dá uma frase certa: as outras têm de ser diferentes ao ouvido', () => {
  for (const t of T.lista) for (const x of t.ex.filter(x => x.k === 'pick')) for (const [i, o] of x.o.entries()) if (i !== x.a) assert.ok(!M.same(o, x.o[x.a]), x.id + ': ' + o);
});

test('o pedido de avaliação leva todos os temas, o foco e a transcrição, e não pede números', () => {
  const s = conversa('We have finished'); let p = M.evaluationPrompt(s, T.lista); for (const id of IDS) assert.match(p, new RegExp('^  ' + id + ': ', 'm')); assert.doesNotMatch(p, /"right"/);
  s.focus = 'perfect'; p = M.evaluationPrompt(s, T.lista); assert.match(p, /"right"/); assert.ok(p.includes(T.lista[0].en)); assert.ok(p.length < 9000);
});

/* Revisão do banco por outra pessoa a ler inglês: o que se recusava e está certo, e o erro que tem de continuar a ser recusado. */
const POR_ID = Object.fromEntries(T.lista.flatMap(t => t.ex).map(x => [x.id, x]));
const TAMBEM_CERTO = {
  'perfect-7': ['Since March I’ve been working on this project', 'I’ve been on this project since March'], 'perfect-8': ['Have you finished the tests'], 'perfect-10': ['I have waited for the file since Monday'],
  'perfect-11': ['We haven’t gotten the client’s data yet', 'we still haven’t received data from the client', 'We haven’t yet received the data from the customer', 'We haven’t received the client data'], 'perfect-13': ['I’ve been working on this project for 2 years'],
  'tense-7': ['We close the month in three days normally'], 'tense-8': ['On what are you working this week', 'This week what are you working on'], 'tense-11': ['We found 3 errors yesterday'],
  'future-8': ['Next Monday we’re going live', 'We’re going live on Monday'], 'future-9': ['We’ll have finished the migration by the end of the month'], 'future-11': ['I’m going to deliver the plan by Wednesday', 'I’ll have the plan ready by Wednesday'],
  'future-12': ['Once we have the data we’ll start testing', 'As soon as we get the data we can begin the tests', 'We’re going to start testing as soon as we have the data', 'As soon as we have the data we’ll start to test', 'As soon as we have the data, we start testing'],
  'future-13': ['I’ll be at the office till six', 'I stay at the office until 6', 'I’m going to stay in the office until six p.m.', 'I’ll be in the office until 6 pm'],
  'would-8': ['In my place, what would you do?'], 'would-12': ['If the client approves today, we start on Monday', 'We begin on Monday if the client approves it today'], 'would-13': ['If the migration failed, what would you do?'],
  'question-12': ['Have you gotten my email'], 'question-14': ['Why did you not tell me', 'Why did you not let me know'],
  'subject-7': ['It looks like there is a missing field'], 'subject-8': ['Two users are without access'], 'subject-12': ['Is it possible to push the meeting back', 'Would it be possible to put the meeting off'], 'subject-13': ['For me, it’s fine', 'That works for me', 'Works for me', 'It’s okay for me', 'That’s alright with me'],
  'verb-7': ['Today I want the team to test this'], 'verb-8': ['Will you let me know when you finish', 'When you finish, can you let me know'], 'verb-12': ['I recommend we postpone the workshop', 'I propose to postpone the workshop', 'I’d suggest pushing the workshop back', 'I suggest that we reschedule the workshop'],
  'number-7': ['Each team has its plan'], 'number-10': ['She’s got two different reports', 'She has got two different reports'], 'number-12': ['It’s one of the principal risks', 'This is one of the most important risks'],
  'article-7': ['For ten years I’ve been a project manager'], 'article-8': ['Today the client wants an answer'], 'prep-13': ['The meeting is at 3 p.m. on Monday', 'The meeting is on Monday at 3:00', 'The meeting is at three in the afternoon on Monday'],
  'order-6': ['I sent the client the report yesterday', 'Yesterday I sent the client the report'], 'order-8': ['We never had this error'], 'order-12': ['I sent the minutes of the meeting yesterday afternoon', 'Yesterday afternoon I sent the minutes of the meeting'],
  'colloc-8': ['Can you give this a look', 'Can you look at this'], 'colloc-14': ['She said to me that it was ready'],
  'word-12': ['Now we’re testing', 'At present we are testing'], 'word-13': ['It’s actually not a problem', 'It’s not a problem, actually', 'Actually, it’s not an issue', 'In reality it isn’t a problem'], 'word-14': ['I went to yesterday’s meeting', 'I went to the meeting yesterday'],
  'tone-9': ['That won’t be possible, I’m afraid'], 'tone-10': ['Could you send me the report by tomorrow?', 'Can you send the report tomorrow please', 'May I have the report tomorrow', 'Is it possible to have the report tomorrow', 'I’d like you to send me the report by tomorrow', 'Would you mind sending the report by tomorrow'],
  'tone-11': ['I see your point, but I don’t agree completely', 'I understand your point of view, but I don’t fully agree with you', 'I understand your point of view, but I do not agree entirely with you'], 'tone-12': ['Would you mind saying it again', 'Could you say it again'], 'tone-13': ['I’m afraid we’re a little bit late', 'I’m afraid that we’re running a bit late'],
};
const SEMPRE_ERRADO = {
  'perfect-10': ['I wait for the file since Monday'], 'perfect-11': ['We didn’t received the client’s data', 'We don’t have received the client data yet', 'We haven’t yet received the client data yet'], 'perfect-12': ['When have you sent the report', 'When you sent the report'], 'perfect-13': ['I am in this project since two years', 'I am on this project for two years'],
  'tense-8': ['What do you work on this week'], 'future-8': ['We’re going live on next Monday'], 'future-9': ['We will have finished the migration until the end of the month'], 'future-11': ['I will deliver the plan until Wednesday'], 'future-12': ['As soon as we will have the data, we start the tests'], 'future-13': ['I will stay at the office by six'],
  'would-12': ['If the client will approve today, we will start on Monday', 'If the client approve today, we start on Monday'], 'would-13': ['What would you do if the migration would fail'], 'question-13': ['Do you know what time is the meeting'], 'question-14': ['Why you didn’t tell me'],
  'subject-12': ['Is possible to postpone the meeting'], 'subject-13': ['For me is fine', 'For me is OK'], 'verb-8': ['Can you let me to know when you finish', 'Can you let me know when you will finish'], 'verb-12': ['I suggest to postpone the workshop'], 'number-10': ['She have two different reports', 'She has two differents reports'], 'number-12': ['It’s one of the main risk'],
  'article-11': ['I’m SAP consultant'], 'prep-13': ['The meeting is in Monday at three'], 'order-12': ['I sent yesterday afternoon the minutes'], 'colloc-14': ['She said me that it was ready'], 'word-12': ['Actually we are testing'], 'word-13': ['Actually is not a problem'], 'word-14': ['I assisted to the meeting yesterday'], 'tone-10': ['You must send me the report tomorrow'], 'tone-12': ['Do you mind to repeat'],
};
test('banco: aceita as outras maneiras certas de o dizer e continua a recusar o erro', () => {
  const maus = [];
  for (const [id, l] of Object.entries(TAMBEM_CERTO)) for (const r of l) if (!M.check(r, POR_ID[id].a).ok) maus.push(id + ' recusa «' + r + '»');
  for (const [id, l] of Object.entries(SEMPRE_ERRADO)) for (const r of l) if (M.check(r, POR_ID[id].a).ok) maus.push(id + ' aceita «' + r + '»');
  assert.deepEqual(maus, []);
});
