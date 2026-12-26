// Valida as dúvidas de cada unidade (conteudo/duvidas/<ano>/<disciplina>.js).
//   node ferramentas/duvidas.mjs                       todas
//   node ferramentas/duvidas.mjs 3-mat-fracoes.js …    só as de uma unidade, num ficheiro com «export default [ … ]»
import { existsSync } from 'node:fs'; import { basename, resolve } from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
import { PLANO } from '../conteudo/plano.js'; import { regras, palavras, plano } from './regras.mjs';
/** Palavras no máximo: pergunta, resposta, «Quero saber mais» e, em média, as duas últimas juntas. */
const MAX = { 3: [13, 32, 24, 52], 7: [17, 42, 34, 72] }, RAIZ = new URL('../', import.meta.url), limpa = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f*{}«»]/g, '').match(/[\p{L}\p{N}]+/gu) || [];
/** Todas as sequências de dez palavras de um texto, sem contar o que vem em *itálico* ou **negrito** (exemplos e mnemónicas repetem-se de propósito). */
const dez = s => { const p = limpa(String(s).replace(/(\*+)[^*]+\1/g, ' ')), l = []; for (let i = 0; i + 10 <= p.length; i++) l.push(p.slice(i, i + 10).join(' ')); return l; };
const unidadeDe = (ano, d, id) => (PLANO[ano]?.find(x => x.id === d) || { unidades: [] }), todas = (ano, d) => { const x = unidadeDe(ano, d); return [...x.unidades, ...(x.revisoes || []).map(r => ({ ...r, rev: true }))]; };
/** E e A recebem (onde, mensagem). Devolve quantas palavras tem cada dúvida. */
export async function confere(ano, d, id, L, { E, A }) {
  const o = `duvidas/${ano}/${d}/${id}`, u = todas(ano, d).find(x => x.id === id); if (!u) return E(o, 'unidade que não está no plano'), []; if (!Array.isArray(L)) return E(o, 'tem de ser uma lista'), [];
  const { pt, vis } = regras({ E, A, lingua: 'pt' }), U = (await import(new URL(`conteudo/${ano}/${d}/${id}.js`, RAIZ))).default, [mq, mr, mm] = MAX[ano], [a, b] = u.rev ? [3, 5] : [5, 7], ja = new Set(), conta = [];
  const teoria = new Set(U.licao.flatMap(k => [k.corpo, ...(k.passos || []), k.a?.corpo, k.b?.corpo, k.porque].filter(Boolean).flatMap(dez)).concat(U.exercicios.flatMap(e => dez(e.porque))));
  if (L.length < a || L.length > b) E(o, `tem ${L.length} dúvidas (${a} a ${b})`); if (L.filter(x => x.visual).length < L.length / 2) E(o, 'pelo menos metade das dúvidas precisa de figura');
  L.forEach((x, i) => {
    const w = `${o}[${i}]`; for (const k of Object.keys(x)) if (!['q', 'r', 'mais', 'visual', 'c', 's'].includes(k)) E(w, `campo desconhecido «${k}»`); if (!x.q || !x.r || !x.mais) return E(w, 'precisa de q, r e mais');
    if (!/^[\p{Lu}\p{N}«{].*\?$/su.test(x.q)) E(w, 'a pergunta começa por maiúscula e acaba em «?»'); if (ja.has(plano(x.q))) E(w, 'pergunta repetida'); ja.add(plano(x.q));
    for (const [k, n] of [['q', mq], ['r', mr], ['mais', mm]]) if (palavras(x[k]) > n) E(w, `${k} com ${palavras(x[k])} palavras (máx. ${n})`); if (palavras(x.r) < 12) E(w, 'resposta demasiado curta'); if (palavras(x.mais) < 6) E(w, '«mais» demasiado curto');
    if (!Array.isArray(x.c) || !x.c.length || x.c.length > 2) E(w, 'c: um ou dois números de cartões da lição'); else for (const n of x.c) if (!U.licao[n - 1] || ['explora', 'verifica'].includes(U.licao[n - 1].t)) E(w, `o cartão ${n} não serve (não existe, ou é «explora» ou «verifica»)`);
    if (x.s !== undefined && (typeof x.s !== 'string' || limpa(x.s).length > 8)) E(w, 's: até 8 palavras'); [x.q, x.r, x.mais, x.s].forEach(t => pt(w, t)); vis(w, x.visual, true);
    const igual = [...dez(x.r), ...dez(x.mais)].find(t => teoria.has(t)); if (igual) A(w, `repete a teoria: «${igual}»`); conta.push(palavras(x.r) + palavras(x.mais));
  });
  const m = conta.reduce((s, n) => s + n, 0) / (conta.length || 1); if (m > MAX[ano][3]) E(o, `em média ${m.toFixed(0)} palavras por dúvida (máx. ${MAX[ano][3]})`); return conta;
}
/** Todas as disciplinas dos dois anos. */
export async function confereTodas({ E, A }) {
  const N = { 3: [], 7: [] }; for (const ano of [3, 7]) for (const { id: d } of PLANO[ano]) {
    const f = new URL(`conteudo/duvidas/${ano}/${d}.js`, RAIZ); if (!existsSync(f)) { E(`duvidas/${ano}/${d}`, 'falta o ficheiro'); continue; } const D = (await import(f)).default, us = todas(ano, d).map(x => x.id);
    for (const id of us) if (!D[id]) E(`duvidas/${ano}/${d}/${id}`, 'faltam as dúvidas'); for (const [id, L] of Object.entries(D)) N[ano].push(...await confere(ano, d, id, L, { E, A }));
  } return N;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let e = 0, a = 0; const E = (o, m) => { e++; console.log(`ERRO  ${o}: ${m}`); }, A = (o, m) => { a++; console.log(`aviso ${o}: ${m}`); }, L = process.argv.slice(2);
  if (L.length) for (const f of L) { const [, ano, d, id] = /^(\d)-([a-z]+)-(.+)\.js$/.exec(basename(f)) || []; if (!id) { E(f, 'o nome tem de ser <ano>-<disciplina>-<unidade>.js'); continue; } try { const c = await confere(+ano, d, id, (await import(pathToFileURL(resolve(f)))).default, { E, A }); console.log(`${ano}/${d}/${id}: ${c.length} dúvidas, ${(c.reduce((s, n) => s + n, 0) / (c.length || 1)).toFixed(0)} palavras em média`); } catch (x) { E(f, 'não carrega: ' + x.message); } }
  else { const N = await confereTodas({ E, A }); for (const k of [3, 7]) console.log(`${k}.º ano: ${N[k].length} dúvidas, ${N[k].reduce((s, n) => s + n, 0)} palavras`); }
  console.log(`${e} erros, ${a} avisos`); process.exit(e ? 1 : 0);
}
