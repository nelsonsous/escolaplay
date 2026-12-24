// Valida as unidades de conteúdo: estrutura, respostas, visuais e português.
//   node ferramentas/validar.mjs [ficheiros…]     sem argumentos: todas as unidades do plano
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// nomes de quem usa a app (não ficam no repositório): NOMES_RESERVADOS=Ana,Rita node ferramentas/validar.mjs
const RESERVADOS = (process.env.NOMES_RESERVADOS || '').split(',').filter(Boolean);

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { PLANO } = await import(pathToFileURL(path.join(RAIZ, 'conteudo/plano.js')));
const { base, ehFigura, ehImagem, partesImagem, nomeParte, DE_OBJETOS, OBJETOS } = await import(pathToFileURL(path.join(RAIZ, 'app/ui/figura-base.js')));
const { CAMPOS } = await import(pathToFileURL(path.join(RAIZ, 'app/ui/documentos.js')));

const CARTOES = {
  texto: ['titulo', 'corpo'], exemplo: ['titulo', 'passos'], compara: ['titulo', 'a', 'b'], tabela: ['titulo', 'cab', 'linhas'],
  truque: ['titulo', 'corpo'], erro: ['titulo', 'corpo'], verifica: ['q', 'ops', 'certa', 'porque'], explora: ['titulo', 'corpo'],
};
const TIPOS = {
  mc: ['ops', 'certa'], multi: ['ops', 'certas'], vf: ['certa'], num: ['certa'], escreve: ['certas'], lacunas: ['frase', 'certas', 'banco'],
  ordena: ['itens'], pares: ['pares'], grupos: ['grupos', 'itens'], pinta: ['forma', 'partes', 'certa'], reta: ['min', 'max', 'passo', 'certa'], relogio: ['certa'],
  toca: ['visual', 'certa'], legenda: ['visual', 'partes'],
};
const VISUAIS = {
  matriz: ['l', 'c'], mab: ['n'], fracao: ['partes', 'pintadas'], fracoes: ['lista'], reta: ['min', 'max', 'passo'], relogio: ['h', 'm'], angulo: ['graus'],
  triangulo: ['angulos'], poligono: ['lados'], retangulo: ['c', 'l'], retas: ['graus'], barra: ['partes'], balanca: ['esq', 'dir'], dinheiro: [], solido: ['s'],
  barras: ['dados'], picto: ['valor', 'dados'], caule: ['dados'], circular: ['dados'], linha: ['pontos'], termo: ['T', 'P'], tabela: ['cab', 'linhas'],
  tempo: ['marcos'], frase: ['partes'], cadeia: ['elos'], particulas: ['estado'], camadas: ['nomes'], temperatura: ['t'], ...CAMPOS,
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

let erros = 0, avisos = 0; const totais = {}, figuras = [], semCaderno = []; let escritas = 0;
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
  const obj = (o, id) => { if (!OBJETOS[id]) E(o, `objeto «${id}» não existe`); };
  const opcao = (o, t) => { if (!ehImagem(t)) return pt(o, t); const { id, leg } = partesImagem(t); obj(o, id); if (leg) pt(o, leg); };
  const vis = (o, v, licao) => {
    if (!v) return;
    if (DE_OBJETOS.includes(v.v)) { const ids = v.v === 'objeto' ? [v.id] : v.v === 'objetos' ? (v.lista || []).map(x => x[0]) : v.ids || []; if (!ids.length) E(o, `visual ${v.v} vazio`); return ids.forEach(i => obj(o, i)); }
    if (ehFigura(v)) {
      let b; try { b = base(v); } catch (e) { return E(o, `figura ${v.v} não desenha: ${e.message}`); } if (!b) return E(o, `figura «${v.id || v.v}» não existe`); if (/NaN|undefined/.test(b.corpo || '')) E(o, `figura ${v.v} com NaN ou undefined`);
      const ks = [v.alvo || [], Array.isArray(v.letras) ? v.letras : v.letras && v.letras !== true ? Object.keys(v.letras) : [], Array.isArray(v.nomes) ? v.nomes : [], Object.keys(v.rot || {}), v.so || []].flat(); for (const k of ks) if (!b.partes[k]) E(o, `a figura ${v.id || v.v} não tem a parte «${k}» (tem: ${Object.keys(b.partes).join(', ')})`);
      if (v.alvo && [v.nomes].flat().includes([v.alvo].flat()[0])) E(o, 'o nome pedido está escrito na figura'); if (!licao && v.nomes === true) A(o, 'figura com todos os nomes num exercício'); return b;
    }
    if (!VISUAIS[v.v]) return E(o, `visual desconhecido «${v.v}»`);
    for (const k of VISUAIS[v.v]) if (v[k] === undefined) E(o, `visual ${v.v} sem «${k}»`);
    if (v.v === 'termo' && (v.T?.length !== 12 || v.P?.length !== 12)) E(o, 'termo precisa de 12 temperaturas e 12 precipitações');
    if (v.v === 'solido' && !SOLIDOS.includes(v.s)) E(o, `sólido desconhecido «${v.s}»`);
    if (v.v === 'fracao' && v.pintadas > v.partes) E(o, 'fração com mais pintadas do que partes');
    if (v.v === 'circular' && Math.abs(v.dados.reduce((t, d) => t + d[1], 0) - 100) > 0.5) E(o, 'gráfico circular não soma 100');
    if (v.v === 'triangulo') { const f = v.angulos.filter(x => x != null); if (v.angulos.length !== 3 || f.reduce((a, b) => a + b, 0) >= 180 + (f.length === 3 ? 0.01 : 0) || (f.length === 3 && f.reduce((a, b) => a + b, 0) !== 180)) E(o, 'ângulos do triângulo impossíveis'); }
    if (CAMPOS[v.v]) return (function anda(x) { if (typeof x === 'string') pt(o, x); else if (x && typeof x === 'object') Object.values(x).forEach(anda); })(v);
    for (const x of ['titulo', 'eixo', 'x', 'y']) pt(o, v[x]);
  };
  const mcOk = (o, ops, certa) => {
    if (!Array.isArray(ops) || ops.length < 2) return E(o, 'poucas opções');
    if (!Number.isInteger(certa) || certa < 0 || certa >= ops.length) return E(o, 'índice da certa fora das opções');
    if (new Set(ops.map(plano)).size !== ops.length) E(o, 'opções repetidas');
    const c = String(ops[certa]).length, m = Math.max(...ops.filter((_, i) => i !== certa).map(x => String(x).length));
    if (c > 24 && c > m * 1.7) A(o, 'a certa é muito mais comprida do que as erradas');
    ops.forEach(x => opcao(o, x));
  };

  if (!u) return E('', 'sem export default');
  if (!Array.isArray(u.objetivos) || u.objetivos.length < 3) E('objetivos', 'faltam objetivos (3 a 4)');
  (u.objetivos || []).forEach(x => pt('objetivos', x));
  for (const [k, t] of Object.entries(u.textos || {})) { if (!t.titulo || !t.corpo) E('textos.' + k, 'sem título ou corpo'); pt('textos.' + k, t.corpo); }

  const L = u.licao || []; if (L.length < 5 || L.length > 10) E('licao', `tem ${L.length} cartões (6 a 10)`);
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
    if (e.tipo === 'toca' || e.tipo === 'legenda') {
      const b = ehFigura(e.visual) && base(e.visual); if (!b?.partes) return E(o, `${e.tipo} precisa de uma figura com partes`); const N = Object.keys(b.partes).length, tem = k => b.partes[k] || E(o, `a figura não tem a parte «${k}» (tem: ${Object.keys(b.partes).join(', ')})`);
      if (e.tipo === 'toca') { tem(e.certa); if (N < 3) E(o, 'poucos pontos na figura para escolher'); if (b.partes[e.certa] && plano(e.q).includes(plano(nomeParte(e.visual, e.certa))) && e.n > 1) A(o, 'a pergunta diz o nome da parte: é de nível 1'); }
      else { e.partes.forEach(tem); if (e.partes.length < 2 || e.partes.length > 7) E(o, 'legenda com 2 a 7 partes'); const ns = [...e.partes.map(k => nomeParte(e.visual, k)), ...(e.banco || [])]; if (new Set(ns.map(plano)).size < ns.length) E(o, 'nomes repetidos na legenda'); (e.banco || []).forEach(s => pt(o, s)); }
    }
    [...(e.itens || []), ...(e.pares || [])].flat().forEach(s => opcao(o, s));
    totais[e.tipo] = (totais[e.tipo] || 0) + 1;
  });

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
const n = Object.values(totais).reduce((a, b) => a + b, 0);
console.log(`\n${feitas} unidades (${faltam} por escrever), ${n} exercícios: ${Object.entries(totais).map(([k, v]) => k + ' ' + v).join(', ')}`);
const pc = k => Math.round(figuras.reduce((s, x) => s + x[k], 0) / (figuras.length || 1) * 100); console.log(`com figura: ${pc(1)} % dos exercícios, ${pc(2)} % dos cartões` + (args.length || process.env.FIGURAS ? '\n' + figuras.map(([u, a, b]) => `  ${u}: exercícios ${Math.round(a * 100)} %, cartões ${Math.round(b * 100)} %`).join('\n') : ''));
console.log(`caderno: ${escritas} perguntas escritas; ${semCaderno.length ? `faltam ${semCaderno.length} unidades` + (process.env.FALTAM ? ':\n  ' + semCaderno.join('\n  ') : ' (FALTAM=1 para as ver)') : 'todas as unidades têm'}`);
console.log(`${erros} erros, ${avisos} avisos`);
process.exit(erros ? 1 : 0);
