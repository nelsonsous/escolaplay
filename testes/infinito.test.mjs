// Treino infinito: cada gerador é posto à prova com muitas sementes. Vale para os da unidade e para os que nascem das figuras e das palavras.
//   node --test testes/infinito.test.mjs          UNID=7/mat/equacoes N=300 node --test testes/infinito.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { todasUnidades } from '../conteudo/plano.js'; import { GERADORES } from '../conteudo/geradores.js';
import { tiposDe, temInfinito, GRAVADAS, infinito, comArtigos } from '../app/nucleo/infinito.js'; import { dado } from '../app/nucleo/dado.js';
import { corrige, certaEmTexto } from '../app/nucleo/corrigir.js'; import { num } from '../app/nucleo/util.js'; import { regras, palavras } from '../ferramentas/regras.mjs';

const N = Number(process.env.N) || 60, SO = process.env.UNID, U = [3, 7].flatMap(ano => todasUnidades(ano, true).map(u => ({ ano, c: `${ano}/${u.disc}/${u.id}`, chave: `${u.disc}/${u.id}`, disc: u.disc }))).filter(u => !SO || u.c.startsWith(SO));
const prontos = {}; for (const [k, f] of Object.entries(GERADORES)) prontos[k] = (await f()).default;
/** A resposta certa, tal como a daria quem acerta. */
const resposta = e => e.tipo === 'multi' ? [...e.certas] : e.tipo === 'num' ? String(e.certa).replace('.', ',') : ['escreve'].includes(e.tipo) ? e.certas[0] : e.tipo === 'lacunas' ? [...e.certas] : e.tipo === 'ordena' ? [...e.itens] : null;

test('cada gerador pertence a uma unidade do plano e tem nível', () => {
  for (const [k, G] of Object.entries(prontos)) { const [ano, d] = k.split('-'), ids = todasUnidades(+ano, true).filter(u => u.disc === d).map(u => u.id); for (const [id, l] of Object.entries(G)) { assert.ok(ids.includes(id), `${k}: a unidade ${id} não existe`); l.forEach((g, i) => assert.ok([1, 2, 3].includes(g.n) && typeof g.g === 'function', `${k}/${id}[${i}] sem nível ou sem função`)); assert.ok(l.some(g => g.n === 1), `${k}/${id} não tem nada de nível 1`); } }
  for (const f of fs.readdirSync(new URL('../conteudo/geradores/', import.meta.url)).filter(f => f.endsWith('.js'))) assert.ok(GERADORES[f.replace('.js', '')], `${f} falta em conteudo/geradores.js`);
});

test('escrever o que se vê: outro artigo também serve, uma ação não o leva', () => {
  const l = (w, c, lg) => comArtigos({ w, c, lg }); assert.deepEqual(l('le canapé', 'sofá', 'fr'), ['le canapé', 'canapé', 'un canapé', 'du canapé']); assert.deepEqual(l('l’armoire', 'roupeiro', 'fr'), ['l’armoire', 'armoire', 'une armoire']); assert.deepEqual(l('nager', 'nadar', 'fr'), ['nager']);
  assert.deepEqual(l('egg', 'ovo', 'en'), ['egg', 'the egg', 'an egg']); assert.deepEqual(l('boots', 'botas', 'en'), ['boots', 'the boots']); assert.deepEqual(l('swim', 'nadar', 'en'), ['swim']); assert.deepEqual(l('dress', 'vestido', 'en'), ['dress', 'the dress', 'a dress']);
});
for (const u of U) test('perguntas geradas de ' + u.c, async () => {
  const D = (await import(`../conteudo/${u.c}.js`)).default, meus = prontos[`${u.ano}-${u.disc}`]?.[u.chave.split('/')[1]] || [], T = tiposDe(D, u.chave, u.ano, meus), maus = new Map(), L = u.disc === 'ing' ? 'en' : u.disc === 'fr' ? 'fr' : 'pt';
  let agora = ''; const { exercicio } = regras({ E: (o, m) => (agora[0] !== 'g' && /demasiado curta/.test(m)) || maus.set(`${agora}: ${m.replace(/«.*?»/g, '«…»')}`, m), A: (o, m) => /comprida|nome da parte/.test(m) || maus.set(`${agora}: aviso ${m}`, m), lingua: L });
  for (const t of T) {
    const vistas = new Set(), lugar = new Set(); let mc = 0; for (let i = 0; i < N; i++) {
      const s = dado(i * 7919 + 13); let e; try { e = { ...t.faz(s), n: t.n }; } catch (x) { maus.set(`${t.id}: rebenta`, x.stack.split('\n').slice(0, 2).join(' ')); break; } agora = t.id;
      exercicio(`${t.id}#${i}`, e, D.textos); const tx = JSON.stringify(e); if (/NaN|undefined|Infinity|\bnull\b(?!\]|,)|--|\+ −|− −|\+ \+|−0\b(?!,)/.test(tx.replace(/\["[^"]*",null\]/g, ''))) maus.set(`${t.id}: texto estragado`, tx.slice(0, 400));
      if (palavras(e.q) > (u.ano === 3 ? 34 : 60)) maus.set(`${t.id}: pergunta comprida`, e.q); if (e.tipo === 'mc') { mc++; lugar.add(e.certa); }
      if (e.tipo === 'num' && ((u.ano === 3 && e.certa < 0) || String(e.certa).replace(/\D/g, '').length > 9)) maus.set(`${t.id}: a resposta não se escreve no teclado`, String(e.certa)); const r = resposta(e); if (r !== null && !corrige(e, r).ok) maus.set(`${t.id}: a resposta certa não passa`, tx.slice(0, 300)); const ct = certaEmTexto(e, num, L); if (!ct || /undefined|NaN/.test(ct)) maus.set(`${t.id}: sem resposta em texto`, tx.slice(0, 300));
      vistas.add(e.q + JSON.stringify([e.visual, e.ops && [...e.ops].sort(), e.itens, e.frase, e.pares]));
    }
    if (mc > 20 && lugar.size < 2) maus.set(`${t.id}: a certa está sempre no mesmo lugar`, 'usa s.mc(certa, erradas)');
    if (t.id[0] === 'g' && vistas.size < Math.min(12, N / 3)) maus.set(`${t.id}: varia pouco`, `${vistas.size} perguntas diferentes em ${N}`);
  }
  assert.equal(maus.size, 0, '\n' + [...maus].map(([k, v]) => `  ${k}\n      ${v}`).join('\n'));
});

test('o treino sobe e desce de nível, e devolve o tipo que falhou', async () => {
  globalThis.localStorage ||= { getItem: () => null, setItem() {}, removeItem() {} }; const p = { ano: 7, unid: {}, ex: {}, dias: {}, contas: {} }, I = await infinito(p, ['mat/equacoes'], 5); assert.ok(I); assert.equal(I.nivel('mat/equacoes'), 1);
  let ant = ''; for (let i = 0; i < 12; i++) { const e = I.proxima(); assert.notEqual(e._t.id, ant, 'dois tipos iguais seguidos'); ant = e._t.id; I.anota(e, true); } assert.equal(I.nivel('mat/equacoes'), 3); assert.equal(p.unid['mat/equacoes'].in, 12); assert.equal(p.unid['mat/equacoes'].im, 12);
  const m = I.proxima(); I.anota(m, false); assert.equal(I.serie, 0); const seg = []; for (let i = 0; i < 4; i++) { const e = I.proxima(); seg.push(e._t.id); I.anota(e, true); } assert.ok(seg.includes(m._t.id), 'o tipo que falhou devia voltar'); I.anota(I.proxima(), false); I.anota(I.proxima(), false); assert.equal(I.nivel('mat/equacoes'), 2);
});

test('com a voz ligada, saem sempre perguntas que têm a voz gravada, e cada treino começa noutras', async () => {
  const cara = e => e.q + JSON.stringify([e.visual, e.ops, e.frase, e.itens, e.pares, e.certa]), T = tiposDe((await import('../conteudo/7/mat/equacoes.js')).default, 'mat/equacoes', 7, prontos['7-mat'].equacoes), de = new Set(T.flatMap(t => Array.from({ length: GRAVADAS }, (_, i) => t.id + cara(t.faz(dado(i + 1))))));
  const p = { ano: 7, unid: {}, ex: {}, dias: {}, contas: {} }; for (let k = 0; k < GRAVADAS; k++) { const I = await infinito(p, ['mat/equacoes'], 40 + k); for (let i = 0; i < 40; i++) { const e = I.proxima(); assert.ok(de.has(e._t.id + cara(e)), `pergunta sem gravação no treino ${k + 1}: ${e.q}`); if (!i) assert.equal(cara(e), cara(e._t.faz(dado(1 + 3 * k % GRAVADAS)))); I.anota(e, i % 4 > 0); } }
  const m = await infinito({ ...p, def: { voz: false } }, ['mat/equacoes'], 9); let fora = 0; for (let i = 0; i < 10; i++) { const e = m.proxima(); if (!de.has(e._t.id + cara(e))) fora++; m.anota(e, true); } assert.ok(fora > 5, 'sem voz, as perguntas deviam ser ao acaso');
});

test('quais as unidades sem treino infinito', async () => {
  const sem = []; for (const u of U) { const D = (await import(`../conteudo/${u.c}.js`)).default; if (!temInfinito(tiposDe(D, u.chave, u.ano, prontos[`${u.ano}-${u.disc}`]?.[u.chave.split('/')[1]] || []))) sem.push(u.c); }
  if (sem.length) console.log(`# ${sem.length} sem treino infinito: ${sem.join(' ')}`);
});
test('contas: com a voz ligada, saem sempre das que têm a voz gravada, sem repetir', async () => {
  const { fazContas, gravadas, temas } = await import('../app/nucleo/contas.js');
  for (const ano of [3, 7]) {
    const T = temas(ano), G = new Set(T.flatMap(t => gravadas(t).map(x => x.q + '|' + x.porque)));
    for (const id of [...T.map(t => t.id), 'misto']) for (let s = 1; s < 60; s++) {
      const l = fazContas({ ano, contas: {}, def: { voz: true } }, id, 10, s); assert.equal(new Set(l.map(x => x.q)).size, 10, `${ano}.º ${id}`);
      for (const e of l) assert.ok(G.has(e.q + '|' + e.porque), `${ano}.º ${id}: «${e.q}» não está gravada`);
    }
  }
});
test('quando se pergunta onde é o norte, a rosa dos ventos não traz o N', async () => { let n = 0;
  for (const [a, k] of [[3, 'em/orientacao'], [7, 'ing/places'], [7, 'geo/rev-paisagens']]) for (const t of tiposDe((await import(`../conteudo/${a}/${k}.js`)).default, k, a, [])) if (['toca', 'pista'].includes(t.id)) for (let s = 1; s <= 200; s++) { const e = t.faz(dado(s)); if (e.visual.v !== 'rosa') continue; n++; assert.equal(!!e.visual.semN, e.certa === 'norte', `${k} ${t.id} ${s}`); }
  assert.ok(n > 50); });
