// Valida as unidades de conteúdo: estrutura, respostas, visuais e português.
//   node ferramentas/validar.mjs [ficheiros…]     sem argumentos: todas as unidades do plano
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { PLANO } = await import(pathToFileURL(path.join(RAIZ, 'conteudo/plano.js')));
const { base, ehFigura, ehImagem } = await import(pathToFileURL(path.join(RAIZ, 'app/ui/figura-base.js')));
import { regras, palavras, plano } from './regras.mjs';
import { confereTodas } from './duvidas.mjs';

const CARTOES = {
  texto: ['titulo', 'corpo'], exemplo: ['titulo', 'passos'], compara: ['titulo', 'a', 'b'], tabela: ['titulo', 'cab', 'linhas'],
  truque: ['titulo', 'corpo'], erro: ['titulo', 'corpo'], verifica: ['q', 'ops', 'certa', 'porque'], explora: ['titulo', 'corpo'],
};

let erros = 0, avisos = 0; const totais = {}, figuras = [], semCaderno = []; let escritas = 0;
function valida(fich, u, meta) {
  const nome = path.relative(RAIZ, fich); const ano = meta.ano; const lingua = meta.disc === 'ing' ? 'en' : meta.disc === 'fr' ? 'fr' : 'pt';
  const E = (o, m) => { erros++; console.log(`ERRO  ${nome} ${o}: ${m}`); };
  const A = (o, m) => { avisos++; console.log(`aviso ${nome} ${o}: ${m}`); };
  const { pt, vis, mcOk, exercicio } = regras({ E, A, lingua });

  if (!u) return E('', 'sem export default');
  if (!Array.isArray(u.objetivos) || u.objetivos.length < 3) E('objetivos', 'faltam objetivos (3 a 4)');
  (u.objetivos || []).forEach(x => pt('objetivos', x));
  for (const [k, t] of Object.entries(u.textos || {})) { if (!t.titulo || !t.corpo) E('textos.' + k, 'sem título ou corpo'); pt('textos.' + k, t.corpo); }

  const L = u.licao || [], nL = L.filter(c => c.t !== 'explora').length; if (L.length < 5 || nL > 10) E('licao', `tem ${nL} cartões (6 a 10, sem contar o convite para o laboratório)`);
  if (!L.some(c => c.t === 'verifica')) E('licao', 'falta um cartão «verifica»');
  if (meta.lab && !L.some(c => c.t === 'explora')) E('licao', 'a unidade tem laboratório: falta o cartão «explora»');
  if (!meta.lab && L.some(c => c.t === 'explora')) E('licao', 'cartão «explora» numa unidade sem laboratório');
  const max = ano === 3 ? 45 : 80;
  L.forEach((c, i) => {
    const o = `licao[${i}]`;
    if (!CARTOES[c.t]) return E(o, `cartão desconhecido «${c.t}»`);
    for (const k of CARTOES[c.t]) if (c[k] === undefined) E(o, `${c.t} sem «${k}»`);
    if (c.t === 'verifica') { mcOk(o, c.ops, c.certa); pt(o, c.porque); }
    if (c.corpo && palavras(c.corpo) > max + 5) E(o, `corpo com ${palavras(c.corpo)} palavras (máx. ${max})`);
    if (c.t === 'exemplo' && (!Array.isArray(c.passos) || c.passos.length < 2)) E(o, 'exemplo com poucos passos');
    [c.titulo, c.corpo, c.q, c.a?.corpo, c.b?.corpo, ...(c.passos || []), ...((c.linhas || []).flat())].forEach(s => pt(o, s));
    vis(o, c.visual, c.t !== 'verifica');
  });

  const X = u.exercicios || []; if (X.length < 15) E('exercicios', `só ${X.length} (mínimo 15)`);
  const tipos = new Set(X.map(e => e.tipo)); if (tipos.size < 5) E('exercicios', `só ${tipos.size} tipos diferentes (mínimo 5)`);
  if (X.filter(e => e.tipo === 'mc').length > X.length / 2) E('exercicios', 'demasiadas escolhas múltiplas (menos de metade)');
  for (const n of [1, 2, 3]) if (X.filter(e => e.n === n).length < 3) E('exercicios', `poucos exercícios de nível ${n}`);
  const pos = X.filter(e => e.tipo === 'mc').map(e => e.certa); if (pos.length > 4 && new Set(pos).size < 3) A('exercicios', 'a posição da certa varia pouco');
  if (new Set(X.map(e => plano(e.q) + '|' + plano(e.frase || '') + '|' + JSON.stringify(e.visual || e.itens || e.pares || e.ouvir || e.certa))).size !== X.length) E('exercicios', 'perguntas repetidas');
  const comFig = X.filter(e => e.visual || [e.ops, e.pares, e.itens].flat(3).some(ehImagem)).length; figuras.push([`${ano}/${meta.disc}/${meta.id}`, comFig / X.length, L.filter(c => c.visual).length / L.length]);
  X.forEach((e, i) => { exercicio(`exercicios[${i}]`, e, u.textos); if (e.dica && plano(e.q).includes(plano(e.dica))) E(`exercicios[${i}]`, 'a dica só repete a pergunta'); totais[e.tipo] = (totais[e.tipo] || 0) + 1; });

  // exercícios para o caderno: resposta escrita, resolução e critérios
  const K = u.caderno; if (!K) return semCaderno.push(`${ano}/${meta.disc}/${meta.id}`);
  if (!Array.isArray(K) || K.length < 2 || K.length > 4) E('caderno', 'precisa de 2 a 4 grupos'); const total = K.reduce((s, G) => s + (G.itens?.length || 0), 0), vistos = new Set(); escritas += total;
  if (total < 7 || total > 14) E('caderno', `tem ${total} perguntas (7 a 14)`); if (K.filter(G => G.visual || G.texto || G.itens?.some(x => x.visual)).length < Math.min(2, K.length)) E('caderno', 'pelo menos dois grupos têm de partir de uma figura, um documento ou um texto');
  K.forEach((G, g) => {
    const o = `caderno[${g}]`; if (!G.t) E(o, 'grupo sem título'); if (String(G.t).length > 48) A(o, 'título comprido'); if (!G.itens?.length || G.itens.length > 5) return E(o, 'cada grupo tem de 1 a 5 perguntas'); if (G.texto && !u.textos?.[G.texto]) E(o, `texto «${G.texto}» não existe`);
    [G.t, G.q].forEach(s => pt(o, s)); const b = vis(o, G.visual); if (palavras(G.q || '') > (ano === 3 ? 45 : 80)) E(o, 'enunciado comprido');
    G.itens.forEach((x, i) => {
      const o = `caderno[${g}].itens[${i}]`; if (!Number.isInteger(x.p) || x.p < 1 || x.p > 25) E(o, 'pontos têm de ser um número inteiro de 1 a 25'); if (!x.q) return E(o, 'sem pergunta'); if (palavras(x.q) > (ano === 3 ? 34 : 60)) E(o, `pergunta com ${palavras(x.q)} palavras`);
      if (vistos.has(plano(G.t + x.q))) E(o, 'pergunta repetida'); vistos.add(plano(G.t + x.q)); if (!x.r && !x.vf) return E(o, 'sem resolução'); if (x.r && x.r.length < 3) E(o, 'resolução vazia');
      if (x.c) { if (x.c.length < 1 || x.c.length > 5) E(o, 'de 1 a 5 critérios'); x.c.forEach(([n, t], k) => { if (!(n > 0) || n % .5) E(o, `critério com ${n} pontos`); if (!t) E(o, 'critério sem texto'); if (k ? n >= x.c[k - 1][0] : n !== x.p) E(o, k ? 'critérios por ordem, do mais para o menos' : `o primeiro critério tem de valer os ${x.p} pontos`); pt(o, t); }); } else if (x.p > 4 && !x.ops && !x.vf) E(o, 'com mais de 4 pontos precisa de critérios');
      if (x.ops) { mcOk(o, x.ops, x.certa); if (x.ops.some(ehImagem)) E(o, 'no caderno as opções são de texto'); }
      if (x.vf) { if (x.vf.length < 3 || x.vf.length > 6 || !x.vf.some(v => v[1]) || !x.vf.some(v => !v[1])) E(o, 'de 3 a 6 afirmações, com verdadeiras e falsas'); x.vf.forEach(([t, ok, cor]) => { pt(o, t); pt(o, cor); if (typeof ok !== 'boolean') E(o, 'afirmação sem true ou false'); if (!ok && !cor) E(o, 'a falsa precisa de correção: ' + t.slice(0, 40)); }); }
      if (x.l !== undefined && !(x.l >= 1 && x.l <= 14)) E(o, 'linhas de 1 a 14'); [x.q, x.r, x.dica].forEach(s => pt(o, s)); vis(o, x.visual); vis(o, x.rv, true);
      const L = Array.isArray(G.visual?.letras) ? G.visual.letras.length : 0, ped = [...String(x.q).matchAll(/\bletras? ([A-L])(?:(?:, ([A-L]))*(?: e ([A-L]))?)\b/g)].flatMap(m => m.slice(1).filter(Boolean)); if (L && !x.visual) for (const z of ped) if ('ABCDEFGHIJKL'.indexOf(z) >= L) E(o, `fala da letra ${z}, que a figura não tem`);
    });
  });
}

const args = process.argv.slice(2); const lista = [];
for (const ano of Object.keys(PLANO)) for (const d of PLANO[ano]) for (const x of [...d.unidades, ...d.revisoes || []])
  lista.push({ fich: path.join(RAIZ, 'conteudo', ano, d.id, x.id + '.js'), meta: { ...x, ano: +ano, disc: d.id } });
const alvo = args.length ? args.map(a => { const f = path.resolve(a); const l = lista.find(x => x.fich === f); if (!l) { console.log(`ERRO  ${a}: não está no plano`); erros++; } return l; }).filter(Boolean) : lista;
let feitas = 0, faltam = 0;
for (const { fich, meta } of alvo) {
  if (!fs.existsSync(fich)) { faltam++; if (args.length) { erros++; console.log('ERRO  não existe: ' + fich); } continue; }
  try { valida(fich, (await import(pathToFileURL(fich) + '?v=' + fs.statSync(fich).mtimeMs)).default, meta); feitas++; }
  catch (e) { erros++; console.log(`ERRO  ${path.relative(RAIZ, fich)}: não carrega — ${e.message}`); }
}
// palavras a saber: todas as unidades têm, a pista é curta, não se repete nem diz a palavra
if (!args.length) {
  const E = (o, t) => { erros++; console.log(`ERRO  ${o}: ${t}`); }, W = (await import('../conteudo/palavras.js')).default, nu = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), semArt = s => nu(s).replace(/^(le |la |l’|les |the )/, ''), chaves = new Set(lista.filter(l => fs.existsSync(l.fich)).map(l => `${l.meta.ano}/${l.meta.disc}/${l.meta.id}`));
  for (const k of chaves) { const L = W[k] || []; if (L.length < 5) E('palavras ' + k, `só ${L.length} palavras`); if (new Set(L.map(x => x[0])).size < L.length || new Set(L.map(x => x[1])).size < L.length) E('palavras ' + k, 'palavra ou pista repetida');
    for (const [w, c] of L) { if (c.length > 52) E('palavras ' + k, `pista comprida em «${w}»`); if (nu(c).split(/[^a-z]+/).some(x => x.length > 4 && x.startsWith(semArt(w).slice(0, 5)))) E('palavras ' + k, `a pista diz a palavra «${w}»`); } }
  for (const k of Object.keys(W)) if (!chaves.has(k)) E('palavras ' + k, 'unidade que não existe');
}
let duvidas = 0; if (!args.length) { const N = await confereTodas({ E: (o, m) => { erros++; console.log(`ERRO  ${o}: ${m}`); }, A: (o, m) => { avisos++; console.log(`aviso ${o}: ${m}`); } }); duvidas = N[3].length + N[7].length; }
const n = Object.values(totais).reduce((a, b) => a + b, 0);
console.log(`\n${feitas} unidades (${faltam} por escrever), ${n} exercícios: ${Object.entries(totais).map(([k, v]) => k + ' ' + v).join(', ')}`);
const pc = k => Math.round(figuras.reduce((s, x) => s + x[k], 0) / (figuras.length || 1) * 100); console.log(`com figura: ${pc(1)} % dos exercícios, ${pc(2)} % dos cartões` + (args.length || process.env.FIGURAS ? '\n' + figuras.map(([u, a, b]) => `  ${u}: exercícios ${Math.round(a * 100)} %, cartões ${Math.round(b * 100)} %`).join('\n') : ''));
console.log(`caderno: ${escritas} perguntas escritas; ${semCaderno.length ? `faltam ${semCaderno.length} unidades` + (process.env.FALTAM ? ':\n  ' + semCaderno.join('\n  ') : ' (FALTAM=1 para as ver)') : 'todas as unidades têm'}`);
if (duvidas) console.log(`dúvidas: ${duvidas}`);
console.log(`${erros} erros, ${avisos} avisos`);
process.exit(erros ? 1 : 0);
