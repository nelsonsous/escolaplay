/* Motor do «Inglês com o Claude»: mede o que falhas a falar, escolhe o que treinar
   e corrige os exercícios. Só contas e texto: sem ecrã, sem rede e sem guardar nada.
   A página usa-o como window.Motor; os testes (testes/ingles.test.mjs) importam este
   mesmo ficheiro. A versão (v) tem de ser igual à de temas.js e à de index.html. */
globalThis.Motor = (() => {
'use strict';
const v = 2;
const MIN_WORDS = 40;       // conversas mais curtas não entram na evolução
const MAX_VARIANTS = 120;   // respostas certas que um exercício pode ter
const DAY = 864e5;
const GAPS = [0, 1, 3, 7, 14, 30]; // dias até voltar a perguntar, por caixa
const Z = 1.64;             // diferença que o acaso dá menos de 1 vez em 10
const PASS = 0.7;           // acertos para passar da teoria à conversa

const str = x => (typeof x === 'string' ? x : x == null ? '' : String(x)).trim();
const clip = (x, n) => str(x).replace(/\s+/g, ' ').slice(0, n);
const list = x => (Array.isArray(x) ? x : []);

/* ---------- comparar o que se ouve, e não como se escreve ----------
   O texto vem do ditado: contrações abertas, homófonos juntos, sem pontuação. */
const FILLERS = new Set(['um', 'uh', 'uhm', 'erm', 'er', 'eh', 'ah', 'hmm', 'mm', 'mhm']);
const ALIKE = {
  "can't": 'can not', cannot: 'can not', cant: 'can not', "won't": 'will not', "shan't": 'shall not', "let's": 'let us',
  gonna: 'going to', wanna: 'want to', gotta: 'got to', dont: 'do not', doesnt: 'does not', didnt: 'did not', isnt: 'is not',
  arent: 'are not', wasnt: 'was not', werent: 'were not', havent: 'have not', hasnt: 'has not', hadnt: 'had not',
  wouldnt: 'would not', couldnt: 'could not', shouldnt: 'should not', im: 'i am', ive: 'i have', youre: 'you are',
  youve: 'you have', theyre: 'they are', weve: 'we have', thats: "that 's", theres: "there 's", whats: "what 's",
  its: "it 's", your: 'you are', their: 'there', too: 'to', buy: 'by', bye: 'by', hear: 'here', weather: 'whether',
  then: 'than', write: 'right', weak: 'week', weight: 'wait', hole: 'whole', peace: 'piece', roll: 'role',
  principal: 'principle', passed: 'past', "o'clock": 'oclock', ok: 'okay', whilst: 'while', toward: 'towards', gotten: 'got',
  alright: 'all right', till: 'until', til: 'until', learnt: 'learned', spelt: 'spelled', color: 'colour', favor: 'favour', labor: 'labour', behavior: 'behaviour',
  neighbor: 'neighbour', center: 'centre', centers: 'centres', program: 'programme', programs: 'programmes',
  catalog: 'catalogue', dialog: 'dialogue', traveling: 'travelling', traveled: 'travelled', canceled: 'cancelled',
  canceling: 'cancelling', labeled: 'labelled', modeling: 'modelling', judgment: 'judgement', fulfill: 'fulfil', gray: 'grey',
  0: 'zero', 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten',
  11: 'eleven', 12: 'twelve', 15: 'fifteen', 20: 'twenty', 30: 'thirty', 40: 'forty', 50: 'fifty', 60: 'sixty',
  70: 'seventy', 80: 'eighty', 90: 'ninety',
};
const HAS_S = new Set(['it', 'he', 'she', 'that', 'this', 'there', 'here', 'what', 'who', 'where', 'when', 'how', 'why', 'which', 'everything', 'something', 'nothing', 'everybody', 'somebody', 'nobody', 'everyone', 'someone']);
const LOOSE = { "'s": ['is', 'has'], "'d": ['would', 'had'] };

function words(text) {
  const out = [];
  const t = str(text).toLowerCase().replace(/[’‘`´]/g, "'").replace(/%/g, ' percent ').replace(/&/g, ' and ')
    .replace(/(\d)[.,](?=\d{3}(\D|$))/g, '$1').replace(/(\d):00\b/g, '$1').replace(/[^\p{L}\p{N}']+/gu, ' ');
  for (let w of t.split(' ')) {
    w = w.replace(/^'+|'+$/g, '');
    if (!w || FILLERS.has(w)) continue;
    if (Object.hasOwn(ALIKE, w)) { out.push(...ALIKE[w].split(' ')); continue; }
    const m = /^(.+)('s|'d|'ll|'ve|'re|'m|n't)$/.exec(w);
    if (m) {
      const [, base, end] = m;
      if (end === "'s" && !HAS_S.has(base)) out.push(base + 's'); // o possessivo soa como o plural
      else out.push(base, { "'ll": 'will', "'ve": 'have', "'re": 'are', "'m": 'am', "n't": 'not' }[end] || end);
      continue;
    }
    w = w.replace(/'/g, '');
    w = w.replace(/^(\p{L}{3,})iz(e|es|ed|er|ers|ing|ation|ations)$/u, '$1is$2').replace(/lyz(e|es|ed|er|ers|ing)$/, 'lys$1');
    out.push(w);
  }
  return out;
}
const eq = (a, b) => a === b || !!(LOOSE[a] && LOOSE[a].includes(b)) || !!(LOOSE[b] && LOOSE[b].includes(a));
function sameWords(A, B) {
  if (!A.length || !B.length) return false;
  if (A.length === B.length && A.every((x, i) => eq(x, B[i]))) return true;
  return A.join('') === B.join(''); // go-live = go live, cutover = cut-over
}
const same = (a, b) => sameWords(words(a), words(b));

const wordsOf = text => str(text).split(/\s+/).map(w => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}%]+$/gu, '')).filter(Boolean);
const countWords = text => wordsOf(text).length;

/** Onde começam as palavras B dentro de A, a partir da posição from; -1 se não estiverem. */
function indexOfWords(A, B, from = 0) {
  if (!B.length) return -1;
  for (let i = from; i + B.length <= A.length; i++) { let j = 0; while (j < B.length && eq(A[i + j], B[j])) j++; if (j === B.length) return i; }
  return -1;
}
/** [início, fim) da citação na fala. Aceita reticências no meio, com as partes pela ordem. */
function findQuote(turnWords, quote) {
  const parts = str(quote).split(/\.{3}|…/).map(words).filter(p => p.length);
  let from = 0, start = -1;
  for (const p of parts) { const i = indexOfWords(turnWords, p, from); if (i < 0) return null; if (start < 0) start = i; from = i + p.length; }
  return start < 0 ? null : [start, from];
}
/** O que muda entre duas frases: quantas palavras coincidem e cada troca, [tirar, pôr]. */
function changes(A, B) {
  const n = A.length, m = B.length, dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = eq(A[i], B[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const hunks = [];
  let i = 0, j = 0, cur = null;
  const at = () => cur || (hunks.push(cur = [[], []]), cur);
  while (i < n || j < m) {
    if (i < n && j < m && eq(A[i], B[j])) { cur = null; i++; j++; }
    else if (j >= m || (i < n && dp[i + 1][j] >= dp[i][j + 1])) at()[0].push(A[i++]);
    else at()[1].push(B[j++]);
  }
  return { common: dp[0][0], hunks };
}

/* ---------- respostas certas escritas em padrão ----------
   {a|b} são alternativas e [x] é opcional: "I{'ll| will} call [you] back." */
function expand(pattern, max = MAX_VARIANTS) {
  let all = [''], rest = str(pattern);
  while (rest) {
    const m = /\{([^{}]*)\}|\[([^\[\]]*)\]/.exec(rest);
    const head = m ? rest.slice(0, m.index) : rest;
    const alts = !m ? [''] : m[1] != null ? m[1].split('|') : [m[2], ''];
    all = all.flatMap(a => alts.map(b => a + head + b)).slice(0, max);
    rest = m ? rest.slice(m.index + m[0].length) : '';
  }
  return [...new Set(all.map(s => s.replace(/\s+/g, ' ').replace(/ (?=[.,?!])/g, '').trim()))];
}
const shown = patterns => expand(list(patterns)[0], 1)[0] || '';
const plain = s => str(s).replace(/[{}[\]|]/g, ' ').replace(/\s+/g, ' ').trim();

/** Corrige uma resposta livre. best é a versão certa mais parecida com o que se disse. */
function check(given, patterns) {
  const polite = w => w.filter(x => x !== 'please'), G = polite(words(given));
  let best = shown(patterns), score = -1;
  for (const p of list(patterns)) for (const s of expand(p)) {
    const A = polite(words(s));
    if (sameWords(G, A)) return { ok: true, best: s, close: true };
    const r = G.length ? changes(G, A).common / Math.max(G.length, A.length) : 0;
    if (r > score) { score = r; best = s; }
  }
  return { ok: false, best, close: score >= 0.75 };
}
/** A frase certa completa, seja qual for o tipo de exercício. */
const answer = ex => (ex.k !== 'pick' ? shown(ex.a) : ex.sit ? ex.o[ex.a] : ex.q.replace('___', ex.o[ex.a]));
/** Peças de um exercício de ordenar: as da resposta mais as que sobram (x). */
function pieces(ex) {
  const w = wordsOf(shown(ex.a)).map((x, i) => (i || /^(I\b|I'|[A-Z]{2,}|S\/4)/.test(x) || list(ex.names).includes(x) ? x : x.toLowerCase()));
  return w.concat(list(ex.x));
}
function hash(s) { let n = 2166136261; for (const c of s) { n ^= c.codePointAt(0); n = Math.imul(n, 16777619); } return (n >>> 0).toString(36); }

/* ---------- avaliar uma conversa ---------- */
/** As falas do aluno, numeradas; as que leu das «Ideias» (h) não são dele. */
function turnsOf(sess) {
  let n = 0;
  return list(sess && sess.turns).filter(t => t && t.r === 'm').map(t => ({ n: ++n, x: str(t.x), h: !!t.h })).filter(t => t.x && !t.h).map(({ n, x }) => ({ n, x }));
}
function transcript(sess, max = 40000) {
  let n = 0;
  const lines = list(sess.turns).map(t => (t.r === 't' ? 'COACH: ' + t.x : (++n, t.h ? 'LEARNER, reading a suggested line (do not examine): ' : 'L' + n + ': ') + t.x));
  while (lines.length > 2 && lines.join('\n').length > max) lines.shift();
  return lines.join('\n');
}
function evaluationPrompt(sess, topics) {
  const s = sess.scene || {}, focus = topics.find(t => t.id === sess.focus);
  return [
    'You are examining the spoken English of a Portuguese SAP project manager. Below is the transcript of a spoken role-play. The learner spoke and a dictation system wrote it down, so punctuation, capitals and spelling mean nothing.',
    'Scene: ' + (s.titleEn || s.title || 'Conversation') + '.' + (s.aim ? ' The learner wanted to: ' + s.aim + '.' : ''),
    '',
    'Transcript (the learner\'s turns are numbered L1, L2, …):',
    transcript(sess),
    '',
    'PART 1. "errors": every real mistake in the learner\'s turns.',
    'Go through the numbered turns one by one. List what a careful native-speaking colleague would notice as wrong in a professional conversation. Always use this same standard, whatever the learner\'s level.',
    '- "n": the number of the turn.',
    '- "said": the learner\'s exact words, copied from that one turn with nothing changed: the shortest piece that shows the mistake and still makes sense on its own (3 to 12 words).',
    '- "better": the same piece in correct, natural spoken English. Keep every word that was already right.',
    '- "topic": the one code that fits best:',
    ...topics.map(t => '  ' + t.id + ': ' + t.en),
    '  other: a real mistake that fits none of the above',
    '- "weight": 3 if it could be misunderstood or sounds rude, 2 if it is clearly wrong, 1 if it is a small slip.',
    '- "why": the rule, in European Portuguese, at most 16 words.',
    'One entry per mistake. A piece with two different mistakes gives two entries with the same "said" and "better" and different topics. The same kind of mistake in another turn is a new entry. Never list one mistake under two topics.',
    'Do not list:',
    '- punctuation, capitals, spelling, words that sound the same, or names, acronyms and SAP terms that the dictation may have heard wrong;',
    '- hesitations, repetitions, false starts, short answers, contractions, or informal English that native speakers really use;',
    '- British or American variants, or a correct sentence that could just be more elegant.',
    'If you are not sure that it is a mistake, leave it out. An empty list is a good answer when there is nothing wrong.',
    '',
    focus ? 'PART 2. "right": this session practised one point: ' + focus.en + '. Quote up to 8 pieces (3 to 10 exact words each) from the numbered turns where the learner needed this point and got it right. Leave the list empty if there are none.\n' : null,
    (focus ? 'PART 3' : 'PART 2') + '. Feedback in European Portuguese (Portugal, never Brazilian Portuguese), speaking to the learner as "tu". English examples stay in English.',
    '- "headline": one honest, specific sentence on how it went, at most 20 words, without counting mistakes.',
    '- "went_well": 2 or 3 specific things they did well, each with a few of their own words as the example.',
    '- "phrases": 5 expressions at level ' + (sess.level || 'B1') + ' (CEFR) that fit this scene and that they did not use, with the translation.',
    '',
    'Reply with only this JSON:',
    '{"errors": [{"n": 1, "said": "...", "better": "...", "topic": "...", "weight": 2, "why": "..."}], ' + (focus ? '"right": ["..."], ' : '') + '"headline": "...", "went_well": ["..."], "phrases": [{"en": "...", "pt": "..."}]}',
  ].filter(x => x != null).join('\n');
}

/** Dos erros que o modelo devolve, ficam só os que se confirmam no que o aluno disse. */
function readErrors(raw, turns, ids) {
  const errors = [], dropped = { empty: 0, same: 0, missing: 0, twice: 0 }, W = new Map(turns.map(t => [t.n, words(t.x)]));
  const kept = [];
  for (const e of list(raw)) {
    const s = clip(e && (e.said || e.you), 240), b = clip(e && e.better, 240);
    if (!s || !b) { dropped.empty++; continue; }
    if (same(s, b)) { dropped.same++; continue; }
    let n = Number((/\d+/.exec(str(e.n)) || [])[0]), at = W.has(n) ? findQuote(W.get(n), s) : null;
    if (!at) { n = NaN; for (const [k, w] of W) if ((at = findQuote(w, s))) { n = k; break; } }
    if (!at) { dropped.missing++; continue; }
    const code = str(e.topic).toLowerCase(), t = ids.includes(code) ? code : 'other';
    const { hunks } = changes(words(s), words(b)), key = hunks.map(h => h[0].join(' ') + '>' + h[1].join(' ')).join('|');
    // A mesma correção no mesmo sítio: só conta outra vez se for de outro tema e houver mais do que uma troca.
    const twins = kept.filter(k => k.n === n && k.key === key && at[0] < k.at[1] && k.at[0] < at[1]);
    if (twins.some(k => k.t === t) || (twins.length && twins.length >= hunks.length)) { dropped.twice++; continue; }
    kept.push({ n, at, key, t });
    const w = Math.round(Number(e.weight));
    errors.push({ t, s, b, y: clip(e.why, 200), w: Number.isFinite(w) ? Math.min(3, Math.max(1, w)) : 2, n });
    if (errors.length === 40) break;
  }
  return { errors, dropped };
}
function readEvaluation(raw, sess, ids) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.errors)) return null;
  const turns = turnsOf(sess), { errors, dropped } = readErrors(raw.errors, turns, ids);
  const bad = new Set(errors.filter(e => e.t === sess.focus).map(e => words(e.s).join(' ')));
  let right = 0;
  if (sess.focus) {
    const seen = [];
    for (const q of list(raw.right).slice(0, 8)) {
      const Q = words(q), where = Q.length ? turns.map(t => [t.n, findQuote(words(t.x), str(q))]).find(x => x[1]) : null;
      if (!where || bad.has(Q.join(' ')) || seen.some(x => x[0] === where[0] && x[1][0] < where[1][1] && where[1][0] < x[1][1])) continue;
      seen.push(where); right++;
    }
  }
  return {
    errors, dropped, right,
    headline: clip(raw.headline, 300),
    went_well: list(raw.went_well).map(x => clip(x, 300)).filter(Boolean).slice(0, 4),
    phrases: list(raw.phrases).map(p => ({ en: clip(p && p.en, 300), pt: clip(p && p.pt, 300) })).filter(p => p.en).slice(0, 6),
  };
}
/** Resposta cortada ou com lixo à volta: aproveita os erros que chegaram inteiros. */
function salvage(text) {
  const t = str(text), m = /"errors"\s*:\s*\[/.exec(t);
  if (!m) return null;
  const errors = [];
  let i = m.index + m[0].length;
  for (;;) {
    while (/[\s,]/.test(t[i] || '')) i++;
    if (t[i] !== '{') break;
    let depth = 0, quoted = false, j = i;
    for (; j < t.length; j++) {
      const c = t[j];
      if (quoted) { if (c === '\\') j++; else if (c === '"') quoted = false; continue; }
      if (c === '"') quoted = true; else if (c === '{') depth++; else if (c === '}' && !--depth) break;
    }
    if (j >= t.length) break;
    try { errors.push(JSON.parse(t.slice(i, j + 1))); } catch { break; }
    i = j + 1;
  }
  if (!errors.length && t[i] !== ']') return null;
  const head = /"headline"\s*:\s*("(?:[^"\\]|\\.)*")/.exec(t);
  let headline = '';
  if (head) { try { headline = JSON.parse(head[1]); } catch {} }
  return { errors, headline };
}
/** O que se guarda de cada conversa para a evolução, mesmo depois de a transcrição se apagar. */
function statOf(sess, ev) {
  const turns = turnsOf(sess), s = sess.scene || {};
  return { v: 1, at: sess.startedAt, scene: clip(s.title, 80), sid: clip(s.id, 40), level: sess.level || '', focus: sess.focus || '', right: ev.right || 0, turns: turns.length, words: countWords(turns.map(t => t.x).join(' ')), errors: ev.errors };
}
const live = st => list(st && st.errors).filter(e => e && e.s && e.b && !e.x);
function topFixes(errors, k = 5) {
  const n = {}, seen = new Set();
  for (const e of errors) n[e.t] = (n[e.t] || 0) + 1;
  return errors.slice().sort((a, b) => b.w - a.w || n[b.t] - n[a.t] || a.n - b.n)
    .filter(e => { const key = words(e.s).join(' '); return !seen.has(key) && seen.add(key); }).slice(0, k);
}

/** As frases do aluno numa conversa colada: as linhas «ME: …» ou, se não houver nomes, todas. */
function readTalk(text) {
  const lines = str(text).split(/\r?\n/).map(l => l.replace(/^\s*```.*$/, '').trim()).filter(Boolean);
  const label = l => /^(?:\d+[.)]\s*|[-*>•]\s+)?\**(\p{Lu}[\p{L}.'-]*(?: \p{Lu}[\p{L}.'-]*){0,3})\**\s*:\**\s*(.*)$/u.exec(l), mine = m => !!m && /^(ME|EU)$/i.test(m[1]);
  const marks = lines.map(label), out = [];
  if (!marks.some(mine)) {
    const names = new Set(marks.filter(Boolean).map(m => m[1])), one = names.size === 1 && lines.length > 1 && marks.every(Boolean);
    if (names.size > 1 || (one && /^(coach|claude|tutor|assistant|ai|you)$/i.test([...names][0]))) return [];
    return lines.slice(0, 120).map((l, i) => (one ? marks[i][2] : l).slice(0, 2000));
  }
  let on = false;
  lines.forEach((l, i) => {
    if (marks[i]) { on = mine(marks[i]); if (on) out.push(marks[i][2]); } else if (on) out[out.length - 1] += ' ' + l;
  });
  return out.map(x => x.trim().slice(0, 2000)).filter(Boolean).slice(0, 120);
}

/* ---------- evolução ---------- */
const counted = stats => list(stats).filter(s => s && s.words >= MIN_WORDS).sort((a, b) => a.at - b.at);
const sum = l => l.reduce((t, s) => ({ e: t.e + live(s).length, w: t.w + s.words }), { e: 0, w: 0 });
/** Compara duas taxas de erros. Só diz melhor ou pior quando o acaso não chega para explicar a diferença. */
function compare(before, after) {
  const sd = Math.sqrt((before.e + 0.5) / before.w ** 2 + (after.e + 0.5) / after.w ** 2), z = (before.e / before.w - after.e / after.w) / sd;
  return { before, after, z, dir: z >= Z ? 'better' : z <= -Z ? 'worse' : 'same' };
}
function progress(stats) {
  const l = counted(stats), n = l.length, k = n >= 8 ? 4 : n >= 6 ? 3 : n >= 4 ? 2 : 1, t = sum(l);
  return {
    n, k, words: t.w, errors: t.e, last: n ? sum(l.slice(-1)) : null,
    all: n >= 2 ? compare(sum(l.slice(0, k)), sum(l.slice(-k))) : null,                 // as primeiras contra as últimas
    now: n >= 12 ? compare(sum(l.slice(-2 * k, -k)), sum(l.slice(-k))) : null,           // as anteriores contra as últimas
  };
}
/** Uma linha por tema, do que mais precisa de treino para o que menos precisa. */
function table(stats, ids) {
  const l = counted(stats), n = l.length;
  const said = l.reduce((t, s, i) => t + s.words * 0.8 ** (n - 1 - i), 0);
  return ids.map((id, order) => {
    const by = l.map(s => live(s).filter(e => e.t === id)), hits = by.map(x => x.length);
    const lastI = hits.findLastIndex ? hits.findLastIndex(x => x > 0) : hits.reduce((a, x, i) => (x ? i : a), -1);
    const load = by.reduce((t, x, i) => t + x.reduce((a, e) => a + e.w, 0) * 0.8 ** (n - 1 - i), 0);
    return {
      id, order, by: hits, n, total: hits.reduce((a, b) => a + b, 0), recent: hits.slice(-5).reduce((a, b) => a + b, 0),
      score: said ? load / said * 100 : 0, lastAt: lastI < 0 ? 0 : l[lastI].at, last: lastI < 0 ? null : by[lastI][0],
      cleanWords: l.slice(lastI + 1).reduce((t, s) => t + s.words, 0), cleanRuns: lastI < 0 ? n : n - 1 - lastI,
    };
  }).sort((a, b) => b.score - a.score || a.order - b.order);
}
const lastSet = tr => list(tr && tr.sets).slice(-1)[0] || null;
const passed = (tr, since) => { const s = lastSet(tr); return !!s && s.at > since && s.n > 0 && s.ok / s.n >= PASS; };
/** none sem medições · clean sem erros · gone já não falha · talk treinado, falta provar a falar · train por treinar */
function state(row, tr) {
  if (!row || !row.n) return 'none';
  if (!row.total) return 'clean';
  if (row.cleanRuns >= 3 && row.cleanWords >= 300) return 'gone';
  return passed(tr, row.lastAt) ? 'talk' : 'train';
}
function next(stats, training, ids) {
  if (!counted(stats).length) return { step: 'diag' };
  const row = table(stats, ids).find(r => r.score > 0 && state(r) !== 'gone');
  if (!row) return { step: 'up' };
  return { step: state(row, (training || {})[row.id]), id: row.id, row };
}

/* ---------- treino ---------- */
// Cada exercício guarda [caixa, vezes, certas, quando].
function grade(rec, ok, now) { const [box = 0, n = 0, right = 0] = rec || []; return [ok ? Math.min(box + 1, GAPS.length - 1) : 0, n + 1, right + (ok ? 1 : 0), now]; }
const dueAt = rec => (rec ? rec[3] + GAPS[rec[0]] * DAY : 0);
/** As frases que o aluno disse mal neste tema, da mais recente para a mais antiga. */
function ownItems(stats, id, max = 20) {
  const seen = new Set(), out = [];
  for (const s of list(stats).slice().sort((a, b) => b.at - a.at)) for (const e of live(s)) {
    const key = words(e.s).join(' ');
    if (e.t !== id || seen.has(key)) continue;
    seen.add(key);
    out.push({ id: 'own-' + hash(key), k: 'own', q: e.s, a: [plain(e.b)], w: e.y, at: s.at, scene: s.scene });
  }
  return out.slice(0, max);
}
/** Escolhe a série: primeiro o que se falhou, depois o que é novo, depois o que já é tempo de rever. */
function buildSet({ bank, own = [], items = {}, now, size = 8, rnd = Math.random }) {
  const rank = x => { const r = items[x.id]; return !r ? 1 : !r[0] ? 0 : dueAt(r) <= now ? 2 : 3; };
  const sorted = l => l.map(x => ({ x, r: rank(x), d: rank(x) === 3 ? dueAt(items[x.id]) : 0, z: rnd() })).sort((a, b) => a.r - b.r || a.d - b.d || a.z - b.z).map(y => y.x);
  const mine = sorted(own).filter(x => rank(x) < 3).slice(0, 3), all = sorted(bank);
  const say = all.filter(x => x.k === 'say').slice(0, 2), rest = all.filter(x => !say.includes(x)).slice(0, Math.max(0, size - mine.length - say.length));
  const step = { pick: 0, order: 1, own: 2, fix: 3, say: 4 };
  return [...rest, ...mine, ...say].map((x, i) => [step[x.k], i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(y => y[2]);
}
/** Junta o treino guardado em dois sítios: de cada exercício fica o registo mais recente. */
function mergeTraining(a, b) {
  const items = { ...(a && a.items) }, sets = new Map();
  for (const [k, r] of Object.entries((b && b.items) || {})) if (!items[k] || items[k][3] < r[3]) items[k] = r;
  for (const s of [...list(a && a.sets), ...list(b && b.sets)]) sets.set(s.at, s);
  return { items, sets: [...sets.values()].sort((x, y) => x.at - y.at).slice(-30) };
}
function drillPrompt(topic, mistakes, level) {
  return [
    'You write short speaking drills for a Portuguese SAP project manager who is learning English (level ' + level + ', CEFR).',
    'The point to practise: ' + topic.en + '.',
    mistakes.length ? 'Mistakes this learner really made on this point:\n' + mistakes.slice(0, 8).map(m => '- said "' + m.q + '", should be "' + shown(m.a) + '"').join('\n') : null,
    'Write 6 new sentences that they would need to say in project meetings, each one impossible to say well without this point. Vary the situations and do not repeat the sentences above.',
    'For each one: "pt" is the sentence in natural European Portuguese (Portugal, never Brazilian Portuguese), 4 to 14 words, that leaves one clear way to say it in English; "en" is the natural spoken translation; "alt" lists up to 4 other translations that are just as right; "why" explains the point in European Portuguese, at most 14 words.',
    'Reply with only this JSON: {"items": [{"pt": "...", "en": "...", "alt": ["..."], "why": "..."}]}',
  ].filter(Boolean).join('\n');
}
function readDrills(raw) {
  const out = [], seen = new Set();
  for (const x of list(raw && raw.items)) {
    const pt = clip(x && x.pt, 200), en = plain(clip(x && x.en, 200)), key = words(en).join(' ');
    if (!pt || words(en).length < 3 || seen.has(key)) continue;
    seen.add(key);
    out.push({ id: 'new-' + hash(key), k: 'say', pt, a: [en, ...list(x.alt).filter(a => typeof a === 'string').map(a => plain(clip(a, 200))).filter(a => words(a).length > 2).slice(0, 4)], w: clip(x.why, 200) });
  }
  return out.slice(0, 6);
}

/** Segunda opinião: a resposta não está na lista das certas, mas pode estar certa. */
function judgePrompt(ex, given, topic) {
  return [
    'You are checking one answer in a spoken English drill for a Portuguese SAP project manager. A dictation system wrote the answer down, so punctuation, capitals and spelling mean nothing.',
    'The point being practised: ' + topic.en + '.',
    ex.k === 'say' ? 'Task: say this in English: "' + ex.pt + '"' : 'Task: correct this sentence: "' + ex.q + '"' + (ex.hint ? ' (' + ex.hint + ')' : ''),
    'Model answer: "' + answer(ex) + '"',
    'The learner\'s answer: "' + clip(given, 400) + '"',
    'Is the learner\'s answer correct, natural spoken English that says the same thing and gets the practised point right? Other words are fine. A grammar mistake or a different meaning is not.',
    'Reply with only this JSON: {"ok": true, "why": "...", "better": "..."}',
    '- "ok": true or false.',
    '- "why": in European Portuguese (Portugal, never Brazilian Portuguese), at most 16 words: what is wrong or, if ok, why it also works.',
    '- "better": if not ok, the learner\'s own answer with only the mistakes corrected; if ok, an empty string.',
  ].join('\n');
}
function readJudge(raw) {
  if (!raw || typeof raw !== 'object' || typeof raw.ok !== 'boolean') return null;
  return { ok: raw.ok, why: clip(raw.why, 200), better: raw.ok ? '' : plain(clip(raw.better, 240)) };
}

return {
  v, MIN_WORDS, MAX_VARIANTS, PASS, words, same, wordsOf, countWords, expand, shown, check, answer, pieces, hash, turnsOf, transcript, evaluationPrompt, readErrors, readEvaluation, salvage, readTalk, statOf,
  live, topFixes, counted, sum, compare, progress, table, state, next, lastSet, grade, dueAt, ownItems, buildSet, mergeTraining, drillPrompt, readDrills, judgePrompt, readJudge,
};
})();
