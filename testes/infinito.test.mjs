// Treino infinito: cada gerador é posto à prova com muitas sementes. Vale para os da unidade e para os que nascem das figuras e das palavras.
//   node --test testes/infinito.test.mjs          UNID=7/mat/equacoes N=300 node --test testes/infinito.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { todasUnidades } from '../conteudo/plano.js'; import { GERADORES } from '../conteudo/geradores.js';
import { tiposDe, temInfinito, infinito } from '../app/nucleo/infinito.js'; import { dado } from '../app/nucleo/dado.js';
import { corrige, certaEmTexto } from '../app/nucleo/corrigir.js'; import { num } from '../app/nucleo/util.js'; import { regras, palavras } from '../ferramentas/regras.mjs';

const N = Number(process.env.N) || 60, SO = process.env.UNID, U = [3, 7].flatMap(ano => todasUnidades(ano, true).map(u => ({ ano, c: `${ano}/${u.disc}/${u.id}`, chave: `${u.disc}/${u.id}`, disc: u.disc }))).filter(u => !SO || u.c.startsWith(SO));
const prontos = {}; for (const [k, f] of Object.entries(GERADORES)) prontos[k] = (await f()).default;
/** A resposta certa, tal como a daria quem acerta. */
const resposta = e => e.tipo === 'multi' ? [...e.certas] : e.tipo === 'num' ? String(e.certa).replace('.', ',') : ['escreve'].includes(e.tipo) ? e.certas[0] : e.tipo === 'lacunas' ? [...e.certas] : e.tipo === 'ordena' ? [...e.itens] : null;

test('cada gerador pertence a uma unidade do plano e tem nível', () => {
  for (const [k, G] of Object.entries(prontos)) { const [ano, d] = k.split('-'), ids = todasUnidades(+ano, true).filter(u => u.disc === d).map(u => u.id); for (const [id, l] of Object.entries(G)) { assert.ok(ids.includes(id), `${k}: a unidade ${id} não existe`); l.forEach((g, i) => assert.ok([1, 2, 3].includes(g.n) && typeof g.g === 'function', `${k}/${id}[${i}] sem nível ou sem função`)); assert.ok(l.some(g => g.n === 1), `${k}/${id} não tem nada de nível 1`); } }
  for (const f of fs.readdirSync(new URL('../conteudo/geradores/', import.meta.url)).filter(f => f.endsWith('.js'))) assert.ok(GERADORES[f.replace('.js', '')], `${f} falta em conteudo/geradores.js`);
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

test('quais as unidades sem treino infinito', async () => {
  const sem = []; for (const u of U) { const D = (await import(`../conteudo/${u.c}.js`)).default; if (!temInfinito(tiposDe(D, u.chave, u.ano, prontos[`${u.ano}-${u.disc}`]?.[u.chave.split('/')[1]] || []))) sem.push(u.c); }
  if (sem.length) console.log(`# ${sem.length} sem treino infinito: ${sem.join(' ')}`);
});
