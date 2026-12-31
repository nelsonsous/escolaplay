// Percorre o «Inglês com o Claude» num browser, com um claude.ai (ou um Mistral) a fingir: diagnóstico, avaliação,
// teoria, exercícios, evolução. Uso: node testes/ingles.mjs [pasta para as imagens]. SO=evolucao,colar corre só esses percursos;
// FONTES=<pasta> usa as letras verdadeiras (css2.css e os .woff2 do Google Fonts); TEXTO=1 escreve cada ecrã, linha a linha.
import assert from 'node:assert/strict'; import { execFile } from 'node:child_process'; import { existsSync, mkdirSync, readFileSync } from 'node:fs'; import { cpus } from 'node:os'; import { basename, join } from 'node:path'; import { fileURLToPath } from 'node:url';
import { serve } from '../ferramentas/servidor.mjs'; import { browser } from './navegador.mjs';
import '../tutor-ingles/motor.js'; import '../tutor-ingles/temas.js';
const M = globalThis.Motor, T = globalThis.Temas.lista, IMG = process.argv[2] || '', FONTES = process.env.FONTES || '', DIA = 864e5;
if (IMG) mkdirSync(IMG, { recursive: true });

/* ---------- o tutor a fingir ---------- */
// Cada erro plantado: [o que se disse, a correção, tema, peso, porquê].
const ERROS = [
  ['I work in this project since March', 'I’ve been working on this project since March', 'perfect', 2, 'Começou em março e continua: have been + -ing.'],
  ['we have finished the tests yesterday', 'we finished the tests yesterday', 'perfect', 2, 'Yesterday é uma data: passado simples.'],
  ['We don’t have received the data', 'We haven’t received the data', 'perfect', 2, 'O have já é o auxiliar.'],
  ['it depends of the client', 'it depends on the client', 'prep', 2, 'Depend pede on.'],
  ['in Monday', 'on Monday', 'prep', 1, 'Dias levam on.'],
  ['I will send it until Friday', 'I’ll send it by Friday', 'future', 3, 'Um prazo é by; until é duração.'],
  ['if we would have more time', 'if we had more time', 'would', 2, 'Depois de if, passado simples.'],
  ['How many people you have', 'How many people do you have', 'question', 2, 'Pergunta com do.'],
  ['Is necessary to test', 'It is necessary to test', 'subject', 2, 'Em inglês há sempre sujeito.'],
  ['I want that you test it', 'I want you to test it', 'verb', 2, 'Want pede pessoa + to.'],
  ['three informations', 'three pieces of information', 'number', 2, 'Information não tem plural.'],
  ['we need to do a decision', 'we need to make a decision', 'colloc', 2, 'Decision pede make.'],
];
const RESPOSTAS = [
  'I work in this project since March and we have finished the tests yesterday, so now we are waiting for the client.',
  'Last month the interface stopped. We don’t have received the data for two days, and it depends of the client.',
  'We start the training in Monday, and I will send it until Friday, the plan for the go-live.',
  'Well, if we would have more time I would test all the interfaces again with the key users.',
  'How many people you have in your team? Where are they? Do you travel a lot?',
  'We are six people in two countries. Is necessary to test every country, and I am responsible for the plan.',
  'I want that you test it with real data, because we have three informations that are not clear.',
  'I understand, but we need to do a decision about the scope first. That could be a change request.',
];
const guiao = { ERROS, estraga: '', demora: 60 };

/* ---------- um claude.ai a fingir, dentro da página ---------- */
function fingeClaude({ guiao, dados, hot }) {
  const copia = x => JSON.parse(JSON.stringify(x)), W = window; W.__pedidos = []; W.__escritas = []; W.__queixas = []; W.__guiao = guiao; W.__db = copia(dados);
  const espera = ms => new Promise(r => setTimeout(r, ms));
  const ouvintes = [], aMeio = new Set();
  const semBuracos = (x, onde) => { if (x === undefined) W.__queixas.push('undefined em ' + onde); else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) semBuracos(v, onde + '.' + k); };
  const avisa = c => ouvintes.filter(o => o.c === c).forEach(o => setTimeout(() => o.cb({ docs: Object.entries(W.__db[c] || {}).map(([id, d]) => ({ id, data: () => copia(d) })).sort((a, b) => (b.data()[o.campo] || 0) - (a.data()[o.campo] || 0)).slice(0, o.max), metadata: { fromCache: false } }), 5));
  const doc = path => { const [c, id] = path.split('/'); return {
    async set(b) {
      semBuracos(b, path); if (JSON.stringify(b).length > 256 * 1024) W.__queixas.push('documento grande demais: ' + path); if (aMeio.has(path)) W.__queixas.push('duas escritas ao mesmo tempo em ' + path);
      aMeio.add(path); const x = copia(b); await espera(20); aMeio.delete(path); if (W.__recusa) throw { code: W.__recusa };
      (W.__db[c] ||= {})[id] = x; W.__escritas.push(path); avisa(c);
    },
    async delete() { await espera(10); delete (W.__db[c] || {})[id]; W.__escritas.push('apaga ' + path); avisa(c); },
  }; };
  const collection = c => { const q = { c, campo: '', max: 1000, orderBy: campo => Object.assign({}, q, { campo, limit: q.limit, onSnapshot: q.onSnapshot }), limit(n) { return Object.assign({}, this, { max: n }); }, onSnapshot(cb) { ouvintes.push({ c: this.c, campo: this.campo, max: this.max, cb }); avisa(this.c); return () => {}; } }; return q; };
  const db = { doc, collection };
  let vez = 0;
  const responde = pedido => {
    const g = W.__guiao, t = typeof pedido === 'string' ? pedido : pedido.map(m => m.content).join('\n');
    if (t.includes('You are examining the spoken English')) {
      const L = [...t.matchAll(/^L(\d+): (.*)$/gm)].map(m => [Number(m[1]), m[2]]), errors = [];
      for (const [said, better, topic, weight, why] of g.ERROS) for (const [n, x] of L) if (x.includes(said)) errors.push({ n, said, better, topic, weight, why });
      errors.push({ n: 1, said: 'this was never said by anyone', better: 'nor this', topic: 'word', weight: 3, why: 'inventado' }, { n: 1, said: 'waiting for the client', better: 'Waiting for the client.', topic: 'tone', weight: 1, why: 'igual' });
      const o = { errors, right: g.certos || [], headline: 'Defendeste bem o plano e explicaste os bloqueios com clareza.', went_well: ['Explicaste o contexto: «we are six people in two countries».', 'Propuseste uma saída: «that could be a change request».'], phrases: [{ en: 'Let me walk you through the plan.', pt: 'Deixa-me explicar-te o plano passo a passo.' }, { en: 'We’re on track for go-live.', pt: 'Estamos dentro do plano para o arranque.' }] };
      return JSON.stringify(o);
    }
    if (t.includes('You are checking one answer')) return JSON.stringify(g.juiz || { ok: true, why: 'Também se diz assim.', better: '' });
    if (t.includes('You write short speaking drills')) return JSON.stringify({ items: ['Já fechámos o âmbito|We’ve already closed the scope.', 'Ainda não testámos nada|We haven’t tested anything yet.', 'Trabalho aqui há um ano|I’ve been working here for a year.', 'Ontem falei com o cliente|I spoke to the client yesterday.'].map(x => ({ pt: x.split('|')[0] + '.', en: x.split('|')[1], alt: [], why: 'Present perfect ou passado.' })) });
    if (t.includes('"options"')) return JSON.stringify({ options: [{ en: 'We are on track, but we need the data by Monday.', pt: 'Estamos dentro do plano, mas precisamos dos dados até segunda.' }] });
    vez++;
    return JSON.stringify({ say: vez === 1 ? 'Hi! Thanks for joining. What project are you working on now?' : 'I see. That is interesting. And what happens next?', fix: t.includes('Never correct the learner') || !g.corrige ? null : { you: 'it depends of the client', better: 'it depends on the client', why: 'Depend pede on.' } });
  };
  const sample = async () => ''; sample.json = async (pedido, op = {}) => {
    W.__pedidos.push({ t: typeof pedido === 'string' ? pedido : pedido.map(m => m.role + ': ' + m.content).join('\n'), tier: op.modelTier }); await espera(W.__guiao.demora);
    if (op.signal?.aborted) throw { code: 'cancelled' }; const estraga = W.__guiao.estraga; if (estraga === 'limite') throw { code: 'rate_limited' }; if (estraga === 'lixo') return { olá: ['nada disto'] };
    const texto = responde(pedido); if (estraga === 'corta' && texto.startsWith('{"errors"')) throw { code: 'invalid_json', text: texto.slice(0, texto.indexOf('"n":', texto.length * 0.35 | 0) + 20) };
    return JSON.parse(texto);
  };
  W.claude = { use: async n => (await espera(15), { sample, db, user: { isOwner: async () => true } }[n] || null), hot: { data: hot || {}, snapshot(f) { W.__hot = f; }, ready(f) { setTimeout(() => f(hot || {}), 5); } } };
}

/* ---------- abrir ---------- */
const s = await serve(0), b = await browser({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] }), erros = [];
async function abre({ tam = [390, 844], escuro = false, dados = {}, claude = true, hot = null, antes, escala = 1, rato = false } = {}) {
  const c = await b.newContext({ viewport: { width: tam[0], height: tam[1] }, deviceScaleFactor: escala, hasTouch: !rato, isMobile: !rato, colorScheme: escuro ? 'dark' : 'light', locale: 'pt-PT', timezoneId: 'Europe/Lisbon' });
  await c.route(u => u.hostname !== 'localhost', r => {
    const u = r.request().url(), f = FONTES && (u.includes('fonts.googleapis.com') ? 'css2.css' : u.includes('fonts.gstatic.com') ? basename(u) : '');
    return f && existsSync(join(FONTES, f)) ? r.fulfill({ status: 200, contentType: f === 'css2.css' ? 'text/css' : 'font/woff2', headers: { 'Access-Control-Allow-Origin': '*' }, body: readFileSync(join(FONTES, f)) }) : r.abort();
  });
  if (claude) await c.addInitScript(fingeClaude, { guiao, dados, hot });
  await antes?.(c);
  const p = await c.newPage();
  p.on('pageerror', e => erros.push('ERRO ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ').trim()));
  p.on('console', m => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && erros.push('CONSOLA ' + m.text()));
  await p.goto(s.url + 'tutor-ingles/index.html');
  const letras = () => p.evaluate(() => Promise.all([...document.fonts].map(f => f.load().catch(() => {}))).then(() => {})); await letras().catch(async () => { await p.waitForTimeout(400); await letras(); }); // a página pode recarregar-se a si própria
  await p.waitForTimeout(150);
  return { p, c, fecha: () => c.close() };
}
let nImg = 0;
/** Mede o ecrã: nada sai para o lado, nenhum texto se sobrepõe ou fica cortado, lê-se bem e os botões são fáceis de acertar. */
const medeEcra = () => {
  const L = document.documentElement.clientWidth, out = [], m = document.querySelector('#main'), novos = '.step,.fig,.ex,.verdict,.map,.chart,.dock,.rules,.trap,.pairs,.run,.find,.measure,.more,#view-theory,#view-progress';
  const nome = n => (n.className && typeof n.className === 'string' ? n.className : n.tagName) + ' «' + (n.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 34) + '»';
  const fechado = n => { const d = n.closest('details:not([open])'); return !!d && !n.closest('summary'); };
  const visto = n => { const r = n.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(n).visibility !== 'hidden' && !n.closest('.sr') && !fechado(n); };
  if (document.documentElement.scrollWidth > L + 1) out.push('a página é mais larga do que o ecrã');
  if (m.scrollWidth > m.clientWidth + 1) out.push('o conteúdo sai para o lado: ' + (m.scrollWidth - m.clientWidth) + ' px, em ' + [...m.querySelectorAll('*')].filter(n => n.getBoundingClientRect().right > m.getBoundingClientRect().left + m.clientWidth + 1 && !n.closest('svg')).slice(0, 4).map(nome).join(' · '));
  // cores
  const cor = c => { const x = (/rgba?\(([^)]+)\)/.exec(c) || [])[1]; if (x) { const [r, g, b, a = 1] = x.split(/[ ,/]+/).filter(Boolean).map(Number); return [r, g, b, a]; } const y = /color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.]+))?/.exec(c); return y ? [y[1] * 255, y[2] * 255, y[3] * 255, y[4] === undefined ? 1 : Number(y[4])] : [0, 0, 0, 0]; };
  const sobre = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const fundo = n => { const pilha = []; for (let e = n; e; e = e.parentElement) { const c = cor(getComputedStyle(e).backgroundColor); if (c[3]) pilha.push(c); if (c[3] === 1) break; } return pilha.reverse().reduce((b, c) => sobre(c, b), [255, 255, 255, 1]); };
  const luz = c => { const [r, g, b] = c.slice(0, 3).map(v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const textos = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t; (t = w.nextNode());) {
    const e = t.parentElement; if (!t.data.trim() || !e || /^(SCRIPT|STYLE|TITLE|OPTION|TEXTAREA)$/.test(e.tagName) || !visto(e) || e.closest('#toast')) continue;
    const rg = document.createRange(); rg.selectNodeContents(t); const R = [...rg.getClientRects()].filter(r => r.width > 1 && r.height > 1); if (!R.length) continue;
    const st = getComputedStyle(e), px = parseFloat(st.fontSize), novo = e.closest(novos);
    textos.push({ e, R, svg: !!e.closest('svg') });
    if (/\[object|undefined|NaN|\bnull\b/.test(t.data)) out.push('valor por tratar no ecrã: ' + nome(e));
    for (const r of R) if ((r.right > L + 1 || r.left < -1) && !e.closest('.quick')) out.push('sai do ecrã: ' + nome(e));
    if (novo && px < 13) out.push('letra pequena: ' + nome(e) + ' ' + px + 'px');
    let op = 1; for (let k = e; k; k = k.parentElement) op *= Number(getComputedStyle(k).opacity);
    if (novo && op === 1) { const f = cor(e.closest('svg') ? st.fill : st.color), b = fundo(e), [x, y] = [luz(sobre(f, b)), luz(b)].sort((p, q) => q - p), k = (x + 0.05) / (y + 0.05); if (k < (px >= 24 || (px >= 18.6 && Number(st.fontWeight) >= 600) ? 3 : 4.5)) out.push('pouco contraste ' + k.toFixed(2) + ': ' + nome(e)); }
    const caixa = e.closest('.btn,.chip,.opt,.tile,.cell,.wb b,.slot,.tab'); if (caixa) { const c = caixa.getBoundingClientRect(); for (const r of R) if (r.left < c.left - 1 || r.right > c.right + 1 || r.top < c.top - 3 || r.bottom > c.bottom + 3) out.push('texto fora da caixa: ' + nome(caixa)); }
  }
  // textos uns em cima dos outros (o que está colado ao fundo ou ao topo tapa de propósito)
  const presos = n => n.closest('.dock,.scene-bar,.composer,.top');
  for (let i = 0; i < textos.length; i++) for (let j = i + 1; j < textos.length; j++) {
    const a = textos[i], b = textos[j]; if (a.e === b.e || a.e.contains(b.e) || b.e.contains(a.e) || presos(a.e) !== presos(b.e)) continue;
    if (a.R.some(r => b.R.some(q => Math.min(r.right, q.right) - Math.max(r.left, q.left) > 2 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 4))) out.push('textos sobrepostos: ' + nome(a.e) + ' e ' + nome(b.e));
  }
  for (const n of document.querySelectorAll('button,a.btn,summary,textarea')) { if (!visto(n) || !n.closest(novos)) continue; const r = n.getBoundingClientRect(); if (r.height < 34 || r.width < 34) out.push('alvo pequeno: ' + nome(n) + ' ' + Math.round(r.width) + '×' + Math.round(r.height)); }
  return [...new Set(out)].slice(0, 8);
};
/** Mede o ecrã todo, também o que só se vê a correr para baixo; com pasta, guarda a imagem. */
async function ve(p, nome, { inteira = false } = {}) {
  const v = p.viewportSize(), alto = inteira ? await p.evaluate(() => { const m = document.querySelector('#main'); return m.scrollHeight - m.clientHeight; }) : 0;
  if (alto) { await p.setViewportSize({ width: v.width, height: Math.min(6000, v.height + alto) }); await p.waitForTimeout(100); }
  for (const x of await p.evaluate(medeEcra)) erros.push(nome + ' ' + v.width + ': ' + x);
  if (process.env.TEXTO) console.log('\n##### ' + nome + '\n' + await p.evaluate(descreve));
  if (IMG) await p.screenshot({ path: join(IMG, String(++nImg).padStart(2, '0') + '-' + nome + '.png') });
  if (alto) { await p.setViewportSize(v); await p.waitForTimeout(50); }
}
/** O ecrã por escrito, linha a linha, com as medidas: serve para o rever sem imagens (TEXTO=1). */
const descreve = () => {
  const linhas = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t; (t = w.nextNode());) {
    const e = t.parentElement; if (!t.data.trim() || !e || /^(SCRIPT|STYLE|TITLE|OPTION)$/.test(e.tagName)) continue;
    const rg = document.createRange(); rg.selectNodeContents(t); const R = [...rg.getClientRects()].filter(r => r.width > 1 && r.height > 1); if (!R.length || getComputedStyle(e).visibility === 'hidden' || (e.closest('details:not([open])') && !e.closest('summary'))) continue;
    const st = getComputedStyle(e), x = Math.min(...R.map(r => r.left)), y = R[0].top, d = Math.max(...R.map(r => r.right)), f = R.at(-1).bottom, dono = e.closest('button,a,summary');
    linhas.push([Math.round(y), Math.round(x), `y${Math.round(y)}-${Math.round(f)} x${Math.round(x)}-${Math.round(d)} ${parseFloat(st.fontSize)}px${Number(st.fontWeight) >= 600 ? ' forte' : ''}${/Newsreader/.test(st.fontFamily) ? ' serifa' : ''}${R.length > 1 && new Set(R.map(r => Math.round(r.top))).size > 1 ? ' ' + new Set(R.map(r => Math.round(r.top))).size + ' linhas' : ''}${dono ? ' [botão ' + Math.round(dono.getBoundingClientRect().width) + '×' + Math.round(dono.getBoundingClientRect().height) + ']' : ''} ${t.data.trim().replace(/\s+/g, ' ')}`]);
  }
  return linhas.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(l => l[2]).join('\n');
};
const toca = (p, texto, raiz = '#main') => p.locator(raiz).getByRole('button', { name: texto, exact: true }).first().click();
const tab = (p, id) => p.click('#tab-' + id);

/* ---------- conversas já feitas, para ver a evolução ---------- */
function historia(n, { hoje = Date.now(), semente = 7 } = {}) {
  let z = semente; const r = () => (z = (z * 16807) % 2147483647) / 2147483647, db = { stats: {}, sessions: {}, training: {}, notebook: {} };
  const cenas = [['standup', 'Daily stand-up'], ['steerco', 'Steering committee'], ['scope', 'Pedido fora do âmbito'], ['delay', 'Dar más notícias'], ['coffee', 'Pausa para café']];
  for (let i = 0; i < n; i++) {
    const at = hoje - (n - i) * 2.4 * DIA, palavras = 170 + Math.round(r() * 160), quantos = Math.max(1, Math.round(palavras / (11 + i * 1.6) * (0.85 + r() * 0.3))), [sid, scene] = cenas[i % cenas.length], id = 's' + i;
    const errors = Array.from({ length: quantos }, () => { const k = Math.floor(r() ** 1.7 * (i > n - 4 ? 8 : ERROS.length)), e = ERROS[i > n - 4 && k < 3 && r() < 0.5 ? 3 : k]; return { t: e[2], s: e[0], b: e[1], y: e[4], w: e[3], n: 1 + Math.floor(r() * 8) }; });
    db.stats[id] = { v: 1, at, scene, sid, level: 'B1', focus: i === n - 1 ? 'prep' : '', right: i === n - 1 ? 4 : 0, turns: 8, words: palavras, errors };
    db.sessions[id] = { scene: { id: sid, title: scene, titleEn: scene, who: 'Sophie · delivery lead', aim: '', goal: '', phrases: [] }, level: 'B1', focus: db.stats[id].focus, startedAt: at, updatedAt: at + 6e5, ended: true, turns: RESPOSTAS.slice(0, 5).flatMap(x => [{ r: 't', x: 'And what happened next?' }, { r: 'm', x }]), report: { headline: 'Foste claro nas datas, mas trocaste várias preposições.', went_well: ['Explicaste o atraso sem rodeios.'], fixes: [], phrases: [{ en: 'We’re on track.', pt: 'Estamos dentro do plano.' }], focus: '' } };
  }
  return db;
}

/* ================================================================ */
const passos = {
  async diagnostico() {
    const { p, fecha } = await abre();
    await p.getByText('Descobre onde falhas a falar').waitFor(); await ve(p, 'inicio-vazio', { inteira: true });
    await tab(p, 'progress'); await ve(p, 'evolucao-vazia'); await tab(p, 'practice');
    await toca(p, 'Começar o diagnóstico'); await p.locator('.msg.tutor .bubble').first().waitFor();
    assert.match(await p.evaluate(() => window.__pedidos[0].t), /diagnostic interview[\s\S]*eight questions[\s\S]*always null/, 'o tutor recebe as oito perguntas e não corrige a meio');
    for (const [i, x] of RESPOSTAS.entries()) {
      assert.equal(await p.locator('#diag-done').count(), 0, 'só avisa no fim'); await p.fill('#input', x); await p.click('#btn-send');
      await p.waitForFunction(k => document.querySelectorAll('.msg.tutor').length === k && !document.querySelector('#typing'), i + 2);
    }
    await p.locator('#diag-done').waitFor(); await ve(p, 'diagnostico-fim');
    await toca(p, 'Ver onde falho'); await ve(p, 'a-avaliar'); await p.locator('.report .measure').waitFor(); await p.waitForTimeout(150); await ve(p, 'avaliacao', { inteira: true });
    const db = await p.evaluate(() => window.__db), [st] = Object.values(db.stats);
    assert.equal(st.errors.length, ERROS.length, 'contam os erros ditos, e nem o inventado nem o que é igual'); assert.equal(st.words, M.countWords(RESPOSTAS.join(' '))); assert.equal(Object.keys(db.notebook).length, 7, 'cinco correções e duas frases no caderno');
    assert.match(await p.locator('.report .measure').first().innerText(), new RegExp('^12 erros em ' + st.words + ' palavras tuas: um a cada ' + Math.round(st.words / 12)));
    // não contar um erro muda as contas
    await p.locator('.report summary').click(); await p.locator('.report').getByRole('button', { name: 'Não contar', exact: true }).first().click(); await p.getByText('11 erros em').waitFor(); await ve(p, 'todos-os-erros', { inteira: true });
    await p.locator('.report').getByRole('button', { name: 'Contar', exact: true }).first().click(); await p.getByText('12 erros em').first().waitFor();
    await p.locator('.step').getByText('Treina: Present perfect ou passado').waitFor();
    await p.locator('.report').getByRole('button', { name: /^Present perfect ou passado, 3 erros/ }).click(); await p.locator('.big-rule').waitFor(); await ve(p, 'licao', { inteira: true }); await ve(p, 'licao-ecra');
    assert.equal(await p.locator('.pairs').first().locator('li').count(), 3, 'as três frases dele estão na lição');
    // uma série: acerta tudo menos a primeira e uma escrita, que depois confirma
    await toca(p, 'Fazer exercícios'); await serie(p, { falha: i => i === 0, imagens: true });
    await p.locator('.score').waitFor(); await ve(p, 'resultado', { inteira: true });
    const tr = await p.evaluate(() => window.__db.training.perfect); assert.deepEqual(tr.sets.map(x => [x.n, x.ok]), [[8, 7]]); assert.equal(Object.keys(tr.items).length, 8);
    await toca(p, 'Conversa com este foco'); await p.locator('.scene.open').waitFor(); await ve(p, 'cena-com-foco'); assert.equal(await p.locator('#sw-focus').isChecked(), true);
    await toca(p, 'Começar conversa'); await p.locator('.msg.tutor .bubble').first().waitFor(); assert.match(await p.locator('#scene-bar .s').innerText(), /foco: Present perfect/); assert.match(await p.evaluate(() => window.__pedidos.at(-1).t), /Focus of this session: present perfect/);
    await tab(p, 'progress'); await p.getByText('Primeira medição').waitFor(); await ve(p, 'evolucao-1', { inteira: true });
    assert.deepEqual(await p.evaluate(() => window.__queixas), []); await fecha();
  },
};
/* ---------- os outros percursos ---------- */
Object.assign(passos, {
  /** Doze conversas medidas: conclusão, gráfico, mapa e conversas, em quatro larguras, de dia e de noite. */
  async evolucao() {
    for (const [tam, escuro] of [[[390, 844], false], [[360, 640], true], [[720, 900], false], [[1200, 900], true]]) {
      const { p, fecha } = await abre({ tam, escuro, dados: historia(12), rato: tam[0] > 1000 }), L = tam[0] + (escuro ? '-escuro' : '');
      await tab(p, 'progress'); await p.locator('.find').waitFor(); assert.match(await p.locator('.find').innerText(), /^Estás a falhar menos: um erro a cada \d+ palavras nas \d primeiras? conversas|^Estás a falhar menos/);
      await ve(p, 'evolucao-' + L, { inteira: true });
      assert.equal(await p.locator('.plot .p').count(), 12, 'um ponto por conversa'); const lido = () => p.locator('.chart-read').innerText(), fim = await lido(); assert.match(fim, /\d+ erros? em \d+ palavras: um a cada \d+/);
      const cx = await p.locator('.plot').boundingBox(); await (tam[0] > 1000 ? p.mouse.move(cx.x + 40, cx.y + 90) : p.touchscreen.tap(cx.x + 40, cx.y + 90)); assert.notEqual(await lido(), fim, 'tocar no gráfico lê outra conversa');
      await p.locator('.plot').focus(); const antes = await lido(); await p.keyboard.press('ArrowRight'); assert.notEqual(await lido(), antes, 'as setas também');
      const mapa = await p.evaluate(() => [...document.querySelectorAll('button.map-row')].map(r => [r.firstChild.textContent, [...r.querySelectorAll('.cell')].filter(c => c.getBoundingClientRect().width > 0).length])); assert.ok(mapa.length >= 6); assert.ok(mapa.every(([, n]) => n === (tam[0] > 560 ? 8 : 5)), 'colunas do mapa: ' + JSON.stringify(mapa));
      const primeiro = T.find(t => t.id === M.next(Object.values(historia(12).stats), {}, T.map(t => t.id)).id).title; await p.getByRole('heading', { name: 'Onde deves melhorar' }).waitFor({ timeout: 3000 }); assert.match(await p.locator('.first').innerText(), new RegExp('^Primeiro, ' + primeiro + ': \\d+ erros nas últimas 5 conversas\\.')); await p.locator('.first').getByRole('button', { name: 'Treinar este tema' }).click(); await p.locator('.big-rule').waitFor(); assert.equal(await p.locator('#view-theory .kicker').first().innerText(), primeiro);
      await tab(p, 'theory'); await tab(p, 'theory'); await p.locator('#view-theory .scene').first().waitFor(); await ve(p, 'teoria-' + L, { inteira: true }); await tab(p, 'practice'); await p.locator('.step-title').waitFor(); await ve(p, 'inicio-' + L, { inteira: true });
      if (tam[0] === 390) {
        // abrir uma conversa, tirar um erro das contas e apagar a conversa: a medição sai com ela
        await tab(p, 'progress'); const s = p.locator('.sess').first(), id = (await s.getAttribute('id')).slice(5); await s.getByRole('button', { name: 'Ver', exact: true }).click(); await p.locator('.sess-body .measure').first().waitFor(); await ve(p, 'conversa-aberta', { inteira: true });
        const n = () => p.locator('.sess').first().locator('.sess-measure').innerText().then(x => Number(x.split(' ')[0])), n0 = await n(); await p.locator('.sess-body summary').click(); await p.locator('.sess-body').getByRole('button', { name: 'Não contar', exact: true }).first().click(); await p.waitForTimeout(120); assert.equal(await n(), n0 - 1, 'a linha da conversa acompanha'); assert.equal(await p.evaluate(() => document.activeElement.textContent), 'Contar', 'o foco fica no botão');
        assert.equal(await p.evaluate(i => window.__db.stats[i].errors.filter(e => e.x).length, id), 1); await p.locator('.sess').first().getByRole('button', { name: 'Apagar conversa' }).click(); await ve(p, 'apagar'); await p.getByRole('button', { name: 'Apagar a conversa e a medição?' }).click();
        await p.waitForFunction(i => !window.__db.sessions[i] && !window.__db.stats[i], id); assert.equal(await p.locator('.plot .p').count(), 11);
      }
      assert.deepEqual(await p.evaluate(() => window.__queixas), []); await fecha();
    }
  },
  /** Uma conversa em modo de voz, feita no Claude e colada aqui. */
  async colar() {
    const { p, c, fecha } = await abre({ dados: historia(2) }); await c.grantPermissions(['clipboard-read', 'clipboard-write']);
    await tab(p, 'progress'); await p.getByText('Juntar uma conversa por voz').click(); await p.waitForTimeout(50); await ve(p, 'colar', { inteira: true });
    await toca(p, 'Copiar o pedido'); assert.match(await p.evaluate(() => navigator.clipboard.readText()), /one line per turn, exactly as you received it.*"ME: "/);
    await p.fill('#talk-text', 'ME: Good morning'); await toca(p, 'Avaliar esta conversa'); await p.getByText('É pouco texto para medir').waitFor(); await p.fill('#talk-text', 'Coach: Hello there\nCoach: How are you?'); await toca(p, 'Avaliar esta conversa'); await p.getByText('Não encontrei as tuas frases').waitFor();
    // enquanto se escreve, os dados que chegam não mexem na caixa
    await p.fill('#talk-text', '```\n' + RESPOSTAS.map(x => 'ME: ' + x).join('\n') + '\n```'); await p.focus('#talk-text'); const mesma = await p.evaluateHandle(() => document.querySelector('#talk-text')); await p.evaluate(() => window.claude.use('db').then(db => db.doc('notebook/x1').set({ en: 'x', createdAt: 1 }))); await p.waitForTimeout(80); assert.ok(await p.evaluate(n => n.isConnected && document.activeElement === n, mesma), 'a caixa onde se escreve não se redesenha');
    await toca(p, 'Avaliar esta conversa'); await p.getByText('12 erros em').first().waitFor(); await p.waitForTimeout(150); await ve(p, 'colada', { inteira: true });
    const db = await p.evaluate(() => window.__db); assert.equal(Object.keys(db.stats).length, 3); assert.equal(Object.values(db.sessions).filter(s => s.scene.id === 'voice').length, 1); assert.equal(await p.inputValue('#talk-text').catch(() => ''), ''); await fecha();
  },
  /** O que corre mal: limite do plano, resposta cortada, base de dados que recusa, página fechada a meio. */
  async falhas() {
    const { p, fecha } = await abre({ dados: historia(3) }); const sem = await p.evaluate(() => { const [id] = Object.keys(window.__db.stats); return id; });
    await p.evaluate(id => window.claude.use('db').then(db => db.doc('stats/' + id).delete()), sem); await tab(p, 'progress'); await p.locator('#sess-' + sem).getByRole('button', { name: 'Medir os erros' }).waitFor();
    await p.evaluate(() => { window.__guiao.estraga = 'limite'; }); await p.locator('#sess-' + sem).getByRole('button', { name: 'Medir os erros' }).click(); await p.getByText('Chegaste ao limite de utilização').waitFor(); await ve(p, 'limite', { inteira: true });
    await p.evaluate(() => { window.__guiao.estraga = 'corta'; }); await p.getByRole('button', { name: 'Avaliar agora' }).click(); await p.getByText('A avaliação chegou cortada').waitFor(); const cortados = await p.evaluate(id => window.__db.stats[id].errors.length, sem); assert.ok(cortados > 0 && cortados < 9, cortados + ' erros aproveitados'); await ve(p, 'cortada', { inteira: true });
    // a base de dados não grava: fica no aparelho e segue quando voltar
    await p.evaluate(() => { window.__guiao.estraga = ''; window.__recusa = 'upstream_error'; }); await tab(p, 'theory'); await p.locator('#view-theory .scene-head').first().click(); await toca(p, 'Fazer exercícios'); await toca(p, 'Não sei'); await p.locator('#ex-next').waitFor(); const diario = () => p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('icc:late') || '{}')));
    assert.match(String(await diario()), /^training\//); await p.getByText('Não consegui gravar na base de dados').waitFor({ timeout: 15000 }); await p.evaluate(() => { window.__recusa = ''; window.dispatchEvent(new Event('online')); }); await p.waitForFunction(() => !localStorage.getItem('icc:late')); assert.equal(await p.evaluate(() => Object.keys(window.__db.training).length), 1);
    await fecha();
    // página fechada antes de a base de dados confirmar: ao voltar a abrir, junta-se ao que lá está
    const antes = historia(3); const comAval = { ...antes.sessions.s1, report: { ...antes.sessions.s1.report, headline: 'Veio do diário.' } }; antes.sessions.s1.report = null; antes.training.perfect = { items: { 'perfect-1': [2, 3, 0, 100] }, sets: [{ at: 100, n: 8, ok: 5 }] };
    const b2 = await abre({ dados: antes, antes: c => c.addInitScript(comAval => { if (!localStorage.getItem('icc:late')) localStorage.setItem('icc:late', JSON.stringify({ 'sessions/s1': comAval, 'training/perfect': { items: { 'perfect-2': [1, 1, 0, 200] }, sets: [{ at: 200, n: 8, ok: 7 }] }, 'stats/s0': { at: 1, words: 90, errors: [], u: 5 } })); }, comAval) });
    await b2.p.waitForFunction(() => window.__db.training.perfect.sets.length === 2 && window.__db.stats.s0.u === 5); assert.deepEqual(await b2.p.evaluate(() => Object.keys(window.__db.training.perfect.items)), ['perfect-1', 'perfect-2']); await b2.p.waitForFunction(() => window.__db.sessions.s1.report?.headline === 'Veio do diário.', null, { timeout: 3000 }).catch(() => assert.fail('a avaliação que estava no diário perdeu-se')); await b2.fecha();
  },
  /** «A minha também serve?», frases novas feitas pelo tutor, e recarregar a página a meio de uma série. */
  async treino() {
    const { p, fecha } = await abre({ dados: historia(4) }); await tab(p, 'theory'); await p.locator('#view-theory .scene-head', { hasText: 'Preposições' }).click(); await toca(p, 'Fazer exercícios'); const ate = async quer => { for (let i = 0; i < 12; i++) { const x = await p.evaluate(() => { const r = window.__hot().run; return r.list[r.i]; }); if (!x || quer.includes(x.k)) return x; await toca(p, 'Não sei'); await p.click('#ex-next'); } };
    let x = await ate(['fix', 'say', 'own']); assert.ok(x, 'há um exercício de escrever'); await p.fill('#ex-text', 'my own way to say it'); await toca(p, 'Verificar'); await p.locator('.verdict.no').waitFor(); await p.evaluate(() => { window.__guiao.juiz = { ok: true, why: 'Também se diz assim.', better: '' }; }); await p.getByRole('button', { name: 'A minha também serve?' }).click(); await p.locator('.verdict.ok').waitFor(); await p.getByText('Também podes dizer:').waitFor(); await ve(p, 'segunda-opiniao-sim');
    const guardado = await p.evaluate(() => { const r = window.__hot().run; return [r.marks[r.i], window.__db.training.prep.items[r.list[r.i].id]]; }); assert.equal(guardado[0], 1); await p.click('#ex-next'); x = await ate(['fix', 'say', 'own']);
    if (x) { await p.fill('#ex-text', 'it depends of my way'); await toca(p, 'Verificar'); await p.evaluate(() => { window.__guiao.juiz = { ok: false, why: 'Falta o on.', better: 'It depends on my way.' }; }); await p.getByRole('button', { name: 'A minha também serve?' }).click(); await p.getByText('Falta o on.').waitFor(); await p.locator('.verdict.no').waitFor(); await ve(p, 'segunda-opiniao-nao'); await p.click('#ex-next'); }
    // a página recarrega-se a meio: volta ao mesmo exercício, com o que estava escrito
    const hot = await p.evaluate(() => window.__hot()), dados = await p.evaluate(() => window.__db); assert.doesNotMatch(JSON.stringify(hot), /mistral/i); hot.run.ans = null; hot.draft = ''; const v2 = await abre({ dados, hot }); await v2.p.locator('.ex').waitFor(); assert.equal(await v2.p.evaluate(() => window.__hot().run.i), hot.run.i); await v2.fecha();
    await serie(p); await p.locator('.score').waitFor(); await toca(p, 'Fazer frases novas'); await p.locator('.ex').waitFor(); assert.equal(await p.locator('.ex-q').innerText(), 'Já fechámos o âmbito.'); await serie(p); await p.locator('.score').waitFor(); assert.equal(await p.locator('.score').innerText(), '4 em 4'); assert.equal(await p.evaluate(() => Object.keys(window.__db.training.prep.items).filter(k => k.startsWith('new-')).length), 0);
    assert.deepEqual(await p.evaluate(() => window.__queixas), []); await fecha();
  },
  /** iPhone pequeno e telemóvel deitado: cada ecrã e cada tipo de exercício. */
  async pequenos() {
    for (const tam of [[320, 568], [844, 390]]) {
      const { p, fecha } = await abre({ tam, dados: historia(12) }), L = tam[0]; await p.locator('.step-title').waitFor(); await ve(p, 'inicio-' + L, { inteira: true }); await tab(p, 'progress'); await p.locator('.find').waitFor(); await ve(p, 'evolucao-' + L, { inteira: true }); await tab(p, 'notebook'); await ve(p, 'caderno-' + L, { inteira: true });
      await tab(p, 'theory'); await ve(p, 'teoria-' + L, { inteira: true });
      for (const t of T) { await tab(p, 'theory'); await tab(p, 'theory'); await p.locator('#view-theory .scene-head', { hasText: t.title }).click(); await p.locator('.big-rule').waitFor(); await ve(p, 'licao-' + t.id + '-' + L, { inteira: true }); }
      await toca(p, 'Fazer exercícios'); await serie(p, { falha: i => i % 3 === 1, imagens: true }); await p.locator('.score').waitFor(); await ve(p, 'serie-' + L, { inteira: true }); await fecha();
    }
  },
  /** Respostas sem pés nem cabeça, e a página que se atualiza sozinha a meio de uma conversa. */
  async avarias() {
    const { p, fecha } = await abre({ dados: historia(3) }), lixo = x => p.evaluate(v => { window.__guiao.estraga = v; }, x); const id = await p.evaluate(() => Object.keys(window.__db.stats)[0]);
    await p.evaluate(i => window.claude.use('db').then(db => db.doc('stats/' + i).delete()), id); await tab(p, 'progress'); await lixo('lixo'); await p.locator('#sess-' + id).getByRole('button', { name: 'Medir os erros' }).click(); await p.getByRole('button', { name: 'Avaliar agora' }).waitFor(); await ve(p, 'avaliacao-lixo', { inteira: true }); assert.equal(await p.evaluate(i => window.__db.stats[i], id), undefined, 'uma resposta sem sentido não conta como zero erros');
    await lixo(''); await p.getByRole('button', { name: 'Avaliar agora' }).click(); await p.locator('#sess-' + id + ' .sess-measure').waitFor();
    await tab(p, 'theory'); await p.locator('#view-theory .scene-head', { hasText: 'Preposições' }).click(); await toca(p, 'Fazer exercícios'); for (let i = 0; i < 8 && !await p.locator('#ex-text').count(); i++) { await toca(p, 'Não sei'); await p.click('#ex-next'); }
    await p.fill('#ex-text', 'something else entirely'); await toca(p, 'Verificar'); await lixo('lixo'); await p.getByRole('button', { name: 'A minha também serve?' }).click(); await p.waitForTimeout(200); await p.locator('.verdict.no').waitFor(); await ve(p, 'segunda-opiniao-falhou'); await lixo('limite'); await p.getByRole('button', { name: 'A minha também serve?' }).click(); await p.waitForTimeout(200); await p.locator('.verdict.no').waitFor(); await p.click('#ex-next'); await lixo(''); await serie(p); await lixo('lixo'); await toca(p, 'Fazer frases novas'); await p.waitForTimeout(250); await p.locator('.score').waitFor(); await ve(p, 'frases-novas-falharam', { inteira: true }); await lixo('limite'); await toca(p, 'Fazer frases novas'); await p.waitForTimeout(250); await p.locator('.score').waitFor(); await lixo('');
    // a meio de uma conversa: volta à mesma conversa, com o que estava escrito
    await tab(p, 'practice'); await p.locator('#view-practice .scene-head', { hasText: 'Steering' }).click(); await toca(p, 'Começar conversa'); await p.locator('.msg.tutor .bubble').first().waitFor(); await p.fill('#input', RESPOSTAS[0]); await p.click('#btn-send'); await p.waitForFunction(() => document.querySelectorAll('.msg.tutor').length === 2 && !document.querySelector('#typing')); await p.fill('#input', 'half a sentence'); await p.waitForTimeout(100);
    const memoria = await p.evaluate(() => ({ ...localStorage })), v2 = await abre({ dados: await p.evaluate(() => window.__db), hot: await p.evaluate(() => window.__hot()), antes: c => c.addInitScript(m => { for (const [k, v] of Object.entries(m)) localStorage.setItem(k, v); }, memoria) }); await v2.p.locator('.msg.me').first().waitFor(); assert.equal(await v2.p.inputValue('#input'), 'half a sentence'); assert.equal(await v2.p.locator('.msg.tutor').count(), 2); await ve(v2.p, 'conversa-reaberta'); await v2.fecha(); assert.deepEqual(await p.evaluate(() => window.__queixas), []); await fecha();
  },
  /** Sair ou apagar enquanto o tutor ainda está a pensar. */
  async pressa() {
    const { p, fecha } = await abre({}); await p.evaluate(() => { window.__guiao.demora = 700; }); await p.locator('#view-practice .scene-head', { hasText: 'Conversa livre' }).click(); await toca(p, 'Começar conversa'); await p.locator('#typing').waitFor(); await tab(p, 'progress'); await p.locator('#view-progress').getByRole('button', { name: 'Começar o diagnóstico' }).click(); await p.locator('.msg.tutor .bubble').first().waitFor({ timeout: 4000 }).catch(() => assert.fail('a conversa nova ficou sem a primeira fala do tutor')); assert.equal(await p.locator('.msg.tutor').count(), 1); assert.match(await p.locator('#scene-bar').innerText(), /diagnóstico/i);
    // atualizar-se antes da primeira fala: volta a pedi-la
    const memoria = await p.evaluate(() => { const m = { ...localStorage }, s = JSON.parse(m['icc:current']); s.turns = []; m['icc:current'] = JSON.stringify(s); return m; }), v2 = await abre({ hot: await p.evaluate(() => window.__hot()), antes: c => c.addInitScript(m => { for (const [k, v] of Object.entries(m)) localStorage.setItem(k, v); }, memoria) }); await v2.p.locator('.msg.tutor .bubble').first().waitFor({ timeout: 4000 }).catch(() => assert.fail('reabriu sem a primeira fala do tutor')); assert.equal(await v2.p.locator('.msg.tutor').count(), 1); await v2.fecha(); await fecha();
    // apagar uma conversa enquanto é avaliada: não fica nada dela
    const d = historia(3), id = Object.keys(d.sessions)[0]; d.sessions[id].report = null; delete d.stats[id]; const x = await abre({ dados: d }); await x.p.evaluate(() => { window.__guiao.demora = 900; }); await tab(x.p, 'progress'); const l = x.p.locator('#sess-' + id); await l.getByRole('button', { name: 'Avaliar', exact: true }).click(); await l.getByRole('button', { name: 'Apagar conversa' }).click(); await l.getByRole('button', { name: 'Apagar a conversa e a medição?' }).click(); await x.p.waitForTimeout(1300);
    const db = await x.p.evaluate(() => window.__db); assert.equal(db.sessions[id], undefined); assert.equal(db.stats[id], undefined); assert.equal(Object.keys(db.notebook || {}).length, 0, 'as frases da conversa apagada não vão para o caderno'); await x.fecha();
  },
  /** Fora do claude.ai: responder a um exercício pelo microfone (o som é a fingir). */
  async microfone() {
    let texto = '', demora = 50; const q = await abre({ claude: false, antes: async c => { await c.addInitScript(() => localStorage.setItem('icc:mistralKey', '"k"')); await c.route('https://api.mistral.ai/**', async r => { if (!r.request().url().includes('/audio/transcriptions')) return r.fulfill({ status: 200, json: { items: [], data: [] } }); await new Promise(ok => setTimeout(ok, demora)); return r.fulfill({ status: 200, json: { text: texto } }); }); } }), { p } = q;
    await q.c.grantPermissions(['microphone']); await tab(p, 'theory'); await p.locator('#view-theory .scene-head', { hasText: 'Preposições' }).click(); await toca(p, 'Fazer exercícios'); const escrever = async () => { for (let i = 0; i < 12 && !await p.locator('#ex-text').count(); i++) { await toca(p, 'Não sei'); await p.click('#ex-next'); } return p.evaluate(() => document.querySelector('.run .s').textContent); };
    const grava = async () => { await p.click('#ex-mic'); await p.locator('#ex-mic.rec').waitFor(); await p.waitForTimeout(1300); if (await p.locator('#ex-mic.rec').count()) await p.click('#ex-mic'); /* o som a fingir apita de segundo a segundo, e a app não envia silêncio */ }, certa = async () => { const perg = await p.locator('.ex-q').innerText(), x = T.find(t => t.id === 'prep').ex.find(e => (e.pt || e.q) === perg); return M.answer(x); };
    await escrever(); texto = await certa(); await grava(); await p.waitForFunction(t => document.querySelector('#ex-text')?.value === t, texto); await ve(p, 'microfone'); await toca(p, 'Verificar'); await p.locator('.verdict.ok').waitFor(); await p.click('#ex-next');
    // a transcrição que chega tarde não vai parar ao exercício seguinte
    if (/Exercício/.test(await escrever())) { texto = 'this belongs to the exercise before'; demora = 900; await grava(); await toca(p, 'Não sei'); await p.click('#ex-next'); await escrever(); await p.waitForTimeout(1100); assert.equal(await p.inputValue('#ex-text'), '', 'a resposta anterior apareceu no exercício seguinte'); }
    await q.fecha();
  },
  /** Todas as lições e todos os exercícios do banco, no ecrã mais pequeno, com a resposta certa. */
  async banco() {
    const { p, fecha } = await abre({ tam: [360, 640], escuro: true });
    const [parte, partes] = (process.env.PARTE || '1/1').split('/').map(Number); // PARTE=1/3 faz só um terço dos temas
    for (const t of T.filter((_, i) => i % partes === parte - 1)) {
      await tab(p, 'theory'); await tab(p, 'theory'); await p.locator('#view-theory .scene-head', { has: p.locator('.scene-title', { hasText: new RegExp('^' + t.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') }) }).click(); await p.locator('.big-rule').waitFor(); await ve(p, 'licao-' + t.id, { inteira: true });
      const feitos = new Set(); for (let v = 0; feitos.size < t.ex.length && v < 6; v++) { await toca(p, v ? 'Outra série' : 'Fazer exercícios').catch(() => toca(p, 'Outra série')); await serie(p, { ao: x => feitos.add(x.id), mede: t.id }); await p.locator('.score').waitFor(); const [a, , n] = (await p.locator('.score').innerText()).split(' '); assert.equal(a, n, t.id + ': todas certas'); }
      assert.equal(feitos.size, t.ex.length, t.id + ': faltou ' + t.ex.filter(x => !feitos.has(x.id)).map(x => x.id));
    }
    await fecha();
  },
  /** Lições a 390 e 720, de dia. */
  async licoes() { for (const tam of [[390, 844], [720, 900]]) { const { p, fecha } = await abre({ tam, dados: historia(6) }); for (const t of T) { await tab(p, 'theory'); await tab(p, 'theory'); await p.locator('#view-theory .scene-head', { has: p.locator('.scene-title', { hasText: new RegExp('^' + t.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') }) }).click(); await p.locator('.big-rule').waitFor(); await ve(p, 'licao-' + t.id, { inteira: true }); } await fecha(); } },
  /** Fora do claude.ai: tutor Mistral, com a chave só no aparelho; dados da versão anterior; e um ficheiro antigo guardado pelo browser. */
  async mistral() {
    const pedidos = [], responde = async c => { await c.route('https://api.mistral.ai/**', async r => {
      const q = r.request(), corpo = q.postDataJSON?.() || {}; pedidos.push([q.headers().authorization, JSON.stringify(corpo)]); if (!q.url().includes('/chat/')) return r.fulfill({ status: 200, json: { items: [], data: [] } }); const t = corpo.messages.map(m => m.content).join('\n'); let x;
      if (t.includes('You are examining')) { const L = [...t.matchAll(/^L(\d+): (.*)$/gm)], errors = ERROS.flatMap(([said, better, topic, weight, why]) => L.filter(m => m[2].includes(said)).map(m => ({ n: Number(m[1]), said, better, topic, weight, why }))); x = { errors, headline: 'Bom trabalho.', went_well: ['Foste claro.'], phrases: [] }; } else x = { say: 'And what happened next?', fix: null };
      return r.fulfill({ status: 200, json: { choices: [{ message: { content: JSON.stringify(x) } }] } });
    }); };
    let q = await abre({ claude: false, antes: responde }); await q.p.getByText('Falta a chave Mistral').waitFor(); await ve(q.p, 'mistral-sem-chave', { inteira: true }); await tab(q.p, 'theory'); await q.p.locator('#view-theory .scene-head').first().click(); await q.p.locator('.big-rule').waitFor(); await q.fecha();
    const velha = { id: 'velha1', scene: { id: 'standup', title: 'Daily stand-up', who: 'Sophie' }, level: 'B1', startedAt: Date.now() - 5 * DIA, updatedAt: Date.now() - 5 * DIA, ended: true, turns: [{ r: 't', x: 'Hi!' }, { r: 'm', x: RESPOSTAS[0] }, { r: 't', x: 'And?' }, { r: 'm', x: RESPOSTAS[1] }], report: { headline: 'Boa conversa.', went_well: ['Ritmo'], fixes: [{ you: 'in Monday', better: 'on Monday', why: 'dias com on' }], phrases: [{ en: 'We’re on track.', pt: 'Estamos dentro do plano.' }], focus: 'Preposições' } };
    q = await abre({ claude: false, antes: async c => { await responde(c); await c.addInitScript(v => { if (localStorage.getItem('icc:sessions')) return; localStorage.setItem('icc:mistralKey', '"chave-de-teste"'); localStorage.setItem('icc:sessions', JSON.stringify([v])); localStorage.setItem('icc:notebook', JSON.stringify([{ id: 'n1', en: 'We’re on track.', pt: 'Estamos dentro do plano.', kind: 'phrase', scene: 'Daily stand-up', createdAt: 1 }])); }, velha); } });
    const { p } = q; await tab(p, 'progress'); await p.locator('#sess-velha1').getByRole('button', { name: 'Ver', exact: true }).click(); await p.getByText('Boa conversa.').first().waitFor(); await ve(p, 'versao-anterior', { inteira: true }); await p.locator('#sess-velha1').getByRole('button', { name: 'Medir os erros' }).click(); await p.locator('#sess-velha1 .sess-measure').waitFor(); assert.match(await p.locator('#sess-velha1 .sess-measure').innerText(), new RegExp('^4 erros em ' + M.countWords(RESPOSTAS[0] + ' ' + RESPOSTAS[1]) + ' palavras'));
    await tab(p, 'practice'); await p.locator('.scene-head', { hasText: 'Conversa livre' }).click(); await toca(p, 'Começar conversa'); await p.locator('.msg.tutor .bubble').first().waitFor(); for (const x of RESPOSTAS.slice(0, 3)) { await p.fill('#input', x); await p.click('#btn-send'); await p.waitForFunction(() => !document.querySelector('#typing') && document.querySelector('.msg:last-of-type')); await p.waitForTimeout(80); }
    await ve(p, 'mistral-conversa'); const guardado = await p.evaluate(() => Object.keys(localStorage).filter(k => k !== 'icc:mistralKey').map(k => localStorage.getItem(k)).join()); assert.ok(!guardado.includes('chave-de-teste'), 'a chave só está no sítio dela'); assert.ok(pedidos.every(([a]) => a === 'Bearer chave-de-teste')); assert.ok(pedidos.every(([, c]) => !c.includes('chave-de-teste'))); await q.fecha();
    // temas.js de outra versão: recarrega-se sozinha uma vez, e depois explica
    let vezes = 0; const n0 = erros.length; q = await abre({ claude: false, antes: async c => { await c.addInitScript(() => localStorage.setItem('icc:mistralKey', '"k"')); await c.route('**/tutor-ingles/temas.js', async r => { vezes++; const x = await r.fetch(); await r.fulfill({ response: x, body: (await x.text()).replace(/v: \d+, lista/, 'v: 1, lista') }); }); } }); await q.p.getByText('Falta carregar uma parte da app').waitFor(); await q.p.waitForTimeout(300); assert.ok(vezes >= 3 && vezes <= 4, 'recarregou uma vez: ' + vezes); await ve(q.p, 'ficheiro-antigo'); await tab(q.p, 'theory'); await q.p.locator('#view-theory').getByText('Falta carregar uma parte da app').waitFor(); await q.fecha(); assert.equal(erros.length, n0);
  },
});
/** Resolve a série de exercícios que está no ecrã, com as respostas do banco. ao: corre para cada exercício. */
async function serie(p, { falha = () => false, imagens = false, mede = '', ao } = {}) {
  const vistos = new Set();
  for (let i = 0; await p.locator('.run .ex').count(); i++) {
    assert.ok(i < 40, 'a série não acaba'); const estado = await p.evaluate(() => window.__hot().run), x = estado.list[estado.i]; assert.ok(x, 'há um exercício no ecrã e a série está em ' + estado.i + ' de ' + estado.list.length + ': ' + await p.locator('.run').innerText()); const tipo = x.k + (x.sit ? '-sit' : ''), errar = estado.i < estado.n && falha(estado.i, x), olha = imagens && !vistos.has(tipo); ao?.(x);
    if (olha) await ve(p, 'ex-' + tipo);
    if (x.k === 'pick') await p.locator('.opt', { hasText: new RegExp('^' + x.o[errar ? (x.a + 1) % x.o.length : x.a].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') }).first().click();
    else if (errar) await toca(p, 'Não sei');
    else if (x.k === 'order') { for (const w of M.wordsOf(M.answer(x))) await p.locator('.tiles .tile:not(:disabled)', { hasText: new RegExp('^' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i') }).first().click(); if (olha) await ve(p, 'ex-' + tipo + '-feito'); else if (mede) await ve(p, x.id); await toca(p, 'Verificar'); }
    else { await p.fill('#ex-text', M.answer(x)); await toca(p, 'Verificar'); }
    await p.locator('.verdict.' + (errar ? 'no' : 'ok')).waitFor({ timeout: 4000 }).catch(() => assert.fail(x.id + ': esperava ' + (errar ? 'errado' : 'certo') + ' a «' + M.answer(x) + '»')); if (imagens) await p.waitForTimeout(40);
    if (olha) await ve(p, 'ex-' + tipo + (errar ? '-errado' : '-certo')); else if (mede) await ve(p, x.id + '-certo'); vistos.add(tipo); await p.click('#ex-next');
  }
}

if (!process.env.SO) { // todos: vários ao mesmo tempo, cada um no seu processo, os mais demorados primeiro
  const longos = [['pequenos'], ['banco', '1/3'], ['banco', '2/3'], ['banco', '3/3'], ['falhas'], ['licoes']], fila = [...longos, ...Object.keys(passos).filter(k => !longos.some(l => l[0] === k)).map(k => [k])], maus = [], t0 = Date.now();
  const corre = ([k, parte = '1/1']) => new Promise(ok => execFile(process.execPath, [fileURLToPath(import.meta.url), ...(IMG ? [join(IMG, k + '-' + parte[0])] : [])], { env: { ...process.env, SO: k, PARTE: parte }, maxBuffer: 1e8 }, (e, sai) => { console.log(sai.trim().split('\n').filter(l => l !== 'tudo certo').join('\n')); if (e) maus.push(k); ok(); }));
  await Promise.all(Array.from({ length: Math.max(2, cpus().length) }, async () => { while (fila.length) await corre(fila.shift()); }));
  await b.close(); s.fecha(); console.log(maus.length ? 'com falhas: ' + maus.join(', ') : 'tudo certo, em ' + Math.round((Date.now() - t0) / 1000) + ' s'); process.exit(maus.length ? 1 : 0);
}
const quais = process.env.SO.split(',');
for (const k of quais) { const t0 = Date.now(); try { await passos[k](); console.log('ok   ' + k + '  ' + (Date.now() - t0) + ' ms'); } catch (e) { erros.push(k + ': ' + e.message.split('\n').slice(0, 6).join(' | ')); console.log('FALHA ' + k); } }
await b.close(); s.fecha();
if (erros.length) { console.log(erros.join('\n')); process.exit(1); } else console.log('tudo certo');
