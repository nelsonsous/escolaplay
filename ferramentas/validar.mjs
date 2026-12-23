// Valida as unidades de conteúdo: estrutura, respostas, visuais e português.
//   node ferramentas/validar.mjs [ficheiros…]     sem argumentos: todas as unidades do plano
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// nomes de quem usa a app (não ficam no repositório): NOMES_RESERVADOS=Ana,Rita node ferramentas/validar.mjs
const RESERVADOS = (process.env.NOMES_RESERVADOS || '').split(',').filter(Boolean);

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { PLANO } = await import(pathToFileURL(path.join(RAIZ, 'conteudo/plano.js')));

const CARTOES = {
  texto: ['titulo', 'corpo'], exemplo: ['titulo', 'passos'], compara: ['titulo', 'a', 'b'], tabela: ['titulo', 'cab', 'linhas'],
  truque: ['titulo', 'corpo'], erro: ['titulo', 'corpo'], verifica: ['q', 'ops', 'certa', 'porque'], explora: ['titulo', 'corpo'],
};
const TIPOS = {
  mc: ['ops', 'certa'], multi: ['ops', 'certas'], vf: ['certa'], num: ['certa'], escreve: ['certas'], lacunas: ['frase', 'certas', 'banco'],
  ordena: ['itens'], pares: ['pares'], grupos: ['grupos', 'itens'], pinta: ['forma', 'partes', 'certa'], reta: ['min', 'max', 'passo', 'certa'], relogio: ['certa'],
};
const VISUAIS = {
  matriz: ['l', 'c'], mab: ['n'], fracao: ['partes', 'pintadas'], fracoes: ['lista'], reta: ['min', 'max', 'passo'], relogio: ['h', 'm'], angulo: ['graus'],
  triangulo: ['angulos'], poligono: ['lados'], retangulo: ['c', 'l'], retas: ['graus'], barra: ['partes'], balanca: ['esq', 'dir'], dinheiro: [], solido: ['s'],
  barras: ['dados'], picto: ['valor', 'dados'], caule: ['dados'], circular: ['dados'], linha: ['pontos'], termo: ['T', 'P'], tabela: ['cab', 'linhas'],
  tempo: ['marcos'], frase: ['partes'], cadeia: ['elos'], particulas: ['estado'], camadas: ['nomes'], temperatura: ['t'],
};
const SOLIDOS = ['cubo', 'paralelepipedo', 'piramide', 'prisma', 'cilindro', 'cone', 'esfera'];
// Marcas de português do Brasil e outros deslizes (texto português, não inglês nem francês)
const BR = [
  /\bvocês?\b/i, /\btela\b/i, /\bcelular\b/i, /\bregistr[oa]s?\b/i, /\bônibus\b/i, /\btrem\b/i, /\bcafé da manhã\b/i, /\bbanheiro\b/i, /\bgeladeira\b/i,
  /\besporte\b/i, /\btime\b/i, /\bequipe\b/i, /\bfatos?\b(?! (?:de|completo))/i, /\bcontato\b/i, /\bplanejar?\b/i, /\bgênero\b/i, /\bfenômeno/i, /\boxigênio\b/i, /\bhidrogênio\b/i, /\bacadêmic/i,
  /\beconômic/i, /\bquilômetr/i, /\bpolônia\b/i, /\bantônim/i, /\bsinônim/i, /\bbebê\b/i, /\bfac?ção\b/i, /\bação de graças\b/i, /\bmamãe\b|\bpapai\b/i, /\bxícara\b/i,
  /\best(?:á|ão|ava|avam|ou)\s+(?!lind|quando|brand|vindo|infind)\w+(?:ando|endo|indo)\b/i, /\bacto\b|\bactiv|\bdirect|\bcorrect|\bóptim|\bprojecto|\bobjectiv/i,
];
const EMOJI = /\p{Extended_Pictographic}/u;
const palavras = s => (String(s).replace(/[*{}]/g, ' ').match(/[\p{L}\p{N}]+/gu) || []).length;
const plano = s => String(s).toLowerCase().trim();

let erros = 0, avisos = 0; const totais = {};
function valida(fich, u, meta) {
  const nome = path.relative(RAIZ, fich); const ano = meta.ano; const lingua = meta.disc === 'ing' ? 'en' : meta.disc === 'fr' ? 'fr' : 'pt';
  const E = (o, m) => { erros++; console.log(`ERRO  ${nome} ${o}: ${m}`); };
  const A = (o, m) => { avisos++; console.log(`aviso ${nome} ${o}: ${m}`); };
  const pt = (o, s) => {
    if (typeof s !== 'string') return;
    if (EMOJI.test(s)) E(o, 'tem emoji: ' + s.slice(0, 60));
    if (RESERVADOS.length && new RegExp(`\\b(${RESERVADOS.join('|')})\\b`).test(s)) E(o, 'usa um nome reservado');
    if (lingua === 'pt') for (const r of BR) if (r.test(s)) E(o, `não é português de Portugal: «${s.match(r)[0]}» em «${s.slice(0, 70)}»`);
    if ((s.match(/\*\*/g) || []).length % 2) E(o, 'negrito por fechar: ' + s.slice(0, 60));
  };
  const vis = (o, v) => {
    if (!v) return;
    if (!VISUAIS[v.v]) return E(o, `visual desconhecido «${v.v}»`);
    for (const k of VISUAIS[v.v]) if (v[k] === undefined) E(o, `visual ${v.v} sem «${k}»`);
    if (v.v === 'termo' && (v.T?.length !== 12 || v.P?.length !== 12)) E(o, 'termo precisa de 12 temperaturas e 12 precipitações');
    if (v.v === 'solido' && !SOLIDOS.includes(v.s)) E(o, `sólido desconhecido «${v.s}»`);
    if (v.v === 'fracao' && v.pintadas > v.partes) E(o, 'fração com mais pintadas do que partes');
    if (v.v === 'circular' && Math.abs(v.dados.reduce((t, d) => t + d[1], 0) - 100) > 0.5) E(o, 'gráfico circular não soma 100');
    if (v.v === 'triangulo') { const f = v.angulos.filter(x => x != null); if (v.angulos.length !== 3 || f.reduce((a, b) => a + b, 0) >= 180 + (f.length === 3 ? 0.01 : 0) || (f.length === 3 && f.reduce((a, b) => a + b, 0) !== 180)) E(o, 'ângulos do triângulo impossíveis'); }
    for (const x of ['titulo', 'eixo', 'x', 'y']) pt(o, v[x]);
  };
  const mcOk = (o, ops, certa) => {
    if (!Array.isArray(ops) || ops.length < 2) return E(o, 'poucas opções');
    if (!Number.isInteger(certa) || certa < 0 || certa >= ops.length) return E(o, 'índice da certa fora das opções');
    if (new Set(ops.map(plano)).size !== ops.length) E(o, 'opções repetidas');
    const c = String(ops[certa]).length, m = Math.max(...ops.filter((_, i) => i !== certa).map(x => String(x).length));
    if (c > 24 && c > m * 1.7) A(o, 'a certa é muito mais comprida do que as erradas');
    ops.forEach(x => pt(o, x));
  };

  if (!u) return E('', 'sem export default');
  if (!Array.isArray(u.objetivos) || u.objetivos.length < 3) E('objetivos', 'faltam objetivos (3 a 4)');
  (u.objetivos || []).forEach(x => pt('objetivos', x));
  for (const [k, t] of Object.entries(u.textos || {})) { if (!t.titulo || !t.corpo) E('textos.' + k, 'sem título ou corpo'); pt('textos.' + k, t.corpo); }

  const L = u.licao || []; if (L.length < 5 || L.length > 8) E('licao', `tem ${L.length} cartões (5 a 7)`);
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
    vis(o, c.visual);
  });

  const X = u.exercicios || []; if (X.length < 15) E('exercicios', `só ${X.length} (mínimo 15)`);
  const tipos = new Set(X.map(e => e.tipo)); if (tipos.size < 5) E('exercicios', `só ${tipos.size} tipos diferentes (mínimo 5)`);
  if (X.filter(e => e.tipo === 'mc').length > X.length / 2) E('exercicios', 'demasiadas escolhas múltiplas (menos de metade)');
  for (const n of [1, 2, 3]) if (X.filter(e => e.n === n).length < 3) E('exercicios', `poucos exercícios de nível ${n}`);
  const pos = X.filter(e => e.tipo === 'mc').map(e => e.certa); if (pos.length > 4 && new Set(pos).size < 3) A('exercicios', 'a posição da certa varia pouco');
  if (new Set(X.map(e => plano(e.q) + '|' + plano(e.frase || '') + '|' + JSON.stringify(e.visual || e.itens || e.pares || e.ouvir || e.certa))).size !== X.length) E('exercicios', 'perguntas repetidas');
  X.forEach((e, i) => {
    const o = `exercicios[${i}]`;
    if (!TIPOS[e.tipo]) return E(o, `tipo desconhecido «${e.tipo}»`);
    for (const k of TIPOS[e.tipo]) if (e[k] === undefined) return E(o, `${e.tipo} sem «${k}»`);
    if (![1, 2, 3].includes(e.n)) E(o, 'nível tem de ser 1, 2 ou 3');
    if (!e.q) E(o, 'sem pergunta'); if (!e.porque) return E(o, 'sem explicação');
    if (palavras(e.porque) < 6) E(o, 'explicação demasiado curta: ' + e.porque); if (palavras(e.porque) > 55) A(o, 'explicação comprida');
    if (e.texto && !u.textos?.[e.texto]) E(o, `texto «${e.texto}» não existe`);
    if (e.voz && !['en', 'fr', 'pt'].includes(e.voz)) E(o, 'voz inválida');
    [e.q, e.porque, e.dica, e.frase].forEach(s => pt(o, s)); vis(o, e.visual);
    if (e.tipo === 'mc') mcOk(o, e.ops, e.certa);
    if (e.tipo === 'multi') { mcOk(o, e.ops, e.certas[0]); if (e.certas.length < 2 || e.certas.length >= e.ops.length || e.certas.some(c => c >= e.ops.length) || new Set(e.certas).size !== e.certas.length) E(o, 'índices «certas» inválidos'); }
    if (e.tipo === 'vf' && typeof e.certa !== 'boolean') E(o, 'certa tem de ser true ou false');
    if (e.tipo === 'num' && (typeof e.certa !== 'number' || !Number.isFinite(e.certa))) E(o, 'certa tem de ser um número');
    if (e.tipo === 'escreve' && (!e.certas.length || e.certas.some(c => typeof c !== 'string' || palavras(c) > 5))) E(o, 'respostas escritas inválidas ou longas');
    if (e.tipo === 'lacunas') {
      const n = (e.frase.match(/___/g) || []).length; if (n !== e.certas.length) E(o, `${n} lacunas e ${e.certas.length} respostas`);
      const b = [...e.banco]; for (const c of e.certas) { const k = b.indexOf(c); if (k < 0) E(o, `«${c}» não está no banco`); else b.splice(k, 1); }
      if (b.length < 1) E(o, 'o banco precisa de intrusos');
    }
    if (e.tipo === 'ordena' && (e.itens.length < 3 || e.itens.length > 6 || new Set(e.itens.map(plano)).size !== e.itens.length)) E(o, 'itens a ordenar inválidos (3 a 6, sem repetir)');
    if (e.tipo === 'pares' && (e.pares.length < 3 || e.pares.length > 5 || new Set(e.pares.map(p => plano(p[0]))).size !== e.pares.length || new Set(e.pares.map(p => plano(p[1]))).size !== e.pares.length)) E(o, 'pares inválidos (3 a 5, sem repetir)');
    if (e.tipo === 'grupos') {
      if (e.grupos.length < 2 || e.grupos.length > 4) E(o, 'entre 2 e 4 grupos');
      if (e.itens.length < 4 || e.itens.length > 9 || e.itens.some(([, g]) => !Number.isInteger(g) || g < 0 || g >= e.grupos.length)) E(o, 'itens dos grupos inválidos');
      e.grupos.forEach((g, k) => { if (!e.itens.some(([, x]) => x === k)) E(o, `grupo «${g}» vazio`); });
    }
    if (e.tipo === 'pinta' && (e.certa < 1 || e.certa > e.partes || e.partes > 12)) E(o, 'pintura impossível');
    if (e.tipo === 'reta' && (e.certa < e.min || e.certa > e.max || Math.abs((e.certa - e.min) / e.passo - Math.round((e.certa - e.min) / e.passo)) > 1e-6 || (e.max - e.min) / e.passo > 40)) E(o, 'valor fora da reta ou reta com marcas a mais');
    if (e.tipo === 'relogio' && !/^\d{1,2}:[0-5]\d$/.test(e.certa)) E(o, 'hora inválida');
    [...(e.itens || []), ...(e.pares || [])].flat().forEach(s => pt(o, s));
    totais[e.tipo] = (totais[e.tipo] || 0) + 1;
  });
}

const args = process.argv.slice(2); const lista = [];
for (const ano of Object.keys(PLANO)) for (const d of PLANO[ano]) for (const x of d.unidades)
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
  const E = (o, t) => { erros++; console.log(`ERRO  ${o}: ${t}`); }, W = (await import('../conteudo/palavras.js')).default, nu = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), semArt = s => nu(s).replace(/^(le |la |l’|les |the )/, ''), chaves = new Set(lista.map(l => `${l.meta.ano}/${l.meta.disc}/${l.meta.id}`));
  for (const k of chaves) { const L = W[k] || []; if (L.length < 5) E('palavras ' + k, `só ${L.length} palavras`); if (new Set(L.map(x => x[0])).size < L.length || new Set(L.map(x => x[1])).size < L.length) E('palavras ' + k, 'palavra ou pista repetida');
    for (const [w, c] of L) { if (c.length > 52) E('palavras ' + k, `pista comprida em «${w}»`); if (nu(c).split(/[^a-z]+/).some(x => x.length > 4 && x.startsWith(semArt(w).slice(0, 5)))) E('palavras ' + k, `a pista diz a palavra «${w}»`); } }
  for (const k of Object.keys(W)) if (!chaves.has(k)) E('palavras ' + k, 'unidade que não existe');
}
const n = Object.values(totais).reduce((a, b) => a + b, 0);
console.log(`\n${feitas} unidades (${faltam} por escrever), ${n} exercícios: ${Object.entries(totais).map(([k, v]) => k + ' ' + v).join(', ')}`);
console.log(`${erros} erros, ${avisos} avisos`);
process.exit(erros ? 1 : 0);
