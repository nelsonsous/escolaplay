// As regras de um exercício: servem ao validador (ferramentas/validar.mjs) e ao teste do treino infinito (testes/infinito.test.mjs).
import { base, ehFigura, ehImagem, partesImagem, nomeParte, DE_OBJETOS, OBJETOS } from '../app/ui/figura-base.js';
import { CAMPOS } from '../app/ui/documentos.js';

// nomes de quem usa a app (não ficam no repositório): NOMES_RESERVADOS=Ana,Rita node ferramentas/validar.mjs
const RESERVADOS = (process.env.NOMES_RESERVADOS || '').split(',').filter(Boolean);

export const TIPOS = {
  mc: ['ops', 'certa'], multi: ['ops', 'certas'], vf: ['certa'], num: ['certa'], escreve: ['certas'], lacunas: ['frase', 'certas', 'banco'],
  ordena: ['itens'], pares: ['pares'], grupos: ['grupos', 'itens'], pinta: ['forma', 'partes', 'certa'], reta: ['min', 'max', 'passo', 'certa'], relogio: ['certa'],
  toca: ['visual', 'certa'], legenda: ['visual', 'partes'],
};
const VISUAIS = {
  matriz: ['l', 'c'], mab: [], fracao: ['partes', 'pintadas'], fracoes: ['lista'], reta: ['min', 'max', 'passo'], relogio: ['h', 'm'], angulo: ['graus'],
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
export const palavras = s => (String(s).replace(/[*{}]/g, ' ').match(/[\p{L}\p{N}]+/gu) || []).length;
export const plano = s => String(s).toLowerCase().trim();

/** E(onde, mensagem) recebe os erros, A os avisos; lingua: 'pt', 'en' ou 'fr'. */
export function regras({ E, A, lingua }) {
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
    if (v.v === 'mab' && v.n === undefined && v.pecas?.length !== 4) E(o, 'visual mab sem «n» nem as quatro «pecas»');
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
  const exercicio = (o, e, textos) => {
    if (!TIPOS[e.tipo]) return E(o, `tipo desconhecido «${e.tipo}»`);
    for (const k of TIPOS[e.tipo]) if (e[k] === undefined) return E(o, `${e.tipo} sem «${k}»`);
    if (![1, 2, 3].includes(e.n)) E(o, 'nível tem de ser 1, 2 ou 3');
    if (!e.q) E(o, 'sem pergunta'); if (!e.porque) return E(o, 'sem explicação');
    if (palavras(e.porque) < 6) E(o, 'explicação demasiado curta: ' + e.porque); if (palavras(e.porque) > 55) A(o, 'explicação comprida');
    if (e.texto && !textos?.[e.texto]) E(o, `texto «${e.texto}» não existe`);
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
      if (e.tipo === 'toca') { tem(e.certa); if (Array.isArray(e.visual.nomes) && e.visual.nomes.includes(e.certa)) E(o, 'a parte certa tem o nome à vista e por isso não se toca'); if (N < (e.visual.so?.length === 2 ? 2 : 3)) E(o, 'poucos pontos na figura para escolher'); if (b.partes[e.certa] && plano(e.q).includes(plano(nomeParte(e.visual, e.certa))) && e.n > 1) A(o, 'a pergunta diz o nome da parte: é de nível 1'); }
      else { e.partes.forEach(tem); if (e.partes.length < 2 || e.partes.length > 7) E(o, 'legenda com 2 a 7 partes'); const ns = [...e.partes.map(k => nomeParte(e.visual, k)), ...(e.banco || [])]; if (new Set(ns.map(plano)).size < ns.length) E(o, 'nomes repetidos na legenda'); (e.banco || []).forEach(s => pt(o, s)); }
    }
    [...(e.itens || []), ...(e.pares || [])].flat().forEach(s => opcao(o, s));
  };
  return { pt, vis, mcOk, opcao, exercicio };
}
