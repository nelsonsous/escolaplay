// Nas unidades de Inglês e Francês, descobre que textos curtos estão em português.
// Serve para a voz: tudo o que não estiver na lista é lido (e tocável) na língua da disciplina.
//   node ferramentas/linguas.mjs            escreve conteudo/pt-nas-linguas.js
//   node ferramentas/linguas.mjs --mostra 2  lista as decisões menos seguras; --palavras mostra as listas todas
import fs from 'node:fs';
import { PLANO } from '../conteudo/plano.js';
import { partesCel } from '../app/nucleo/voz.js';
import { PT, EN, FR, AMB, COMECO, soPt, palavras, juizo } from '../app/nucleo/lingua.js';
import { proprios } from '../app/nucleo/infinito.js'; import { dado } from '../app/nucleo/dado.js';

const RAIZ = new URL('../', import.meta.url), pal = palavras;

const vocab = new Map(); const textos = x => typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(textos) : x && typeof x === 'object' ? Object.values(x).flatMap(textos) : [];
// O vocabulário português vem das outras disciplinas, sem os nomes das figuras: «cow», «bed» ou «table» são ids de objetos.
const prosa = (x, fig = false) => typeof x === 'string' ? (/^img:/.test(x) || fig && !/[\sÀ-ú]/.test(x) ? [] : [x]) : Array.isArray(x) ? x.flatMap(y => prosa(y, fig)) : x && typeof x === 'object' ? Object.entries(x).flatMap(([k, y]) => ['t', 'v', 'tipo', 'id', 'voz', 'lab', 'capa'].includes(k) ? [] : prosa(y, fig || k === 'visual')) : [];
const carrega = async (a, d, u) => { const f = new URL(`conteudo/${a}/${d}/${u}.js`, RAIZ); return fs.existsSync(f) ? (await import(f)).default : { licao: [], exercicios: [] }; };
const unids = d => [...d.unidades, ...d.revisoes || []];
for (const a of [3, 7]) for (const d of PLANO[a]) if (!['ing', 'fr'].includes(d.id)) for (const u of unids(d)) for (const s of prosa(await carrega(a, d.id, u.id))) for (const w of pal(s)) vocab.set(w, (vocab.get(w) || 0) + 1);

const exc = JSON.parse(fs.readFileSync(new URL('ferramentas/linguas-excecoes.json', RAIZ))), limpa = s => s.replace(/\*/g, '').replace(/\u00a0/g, ' ').trim(), LG = ['en', 'fr'];
const pt = new Set(exc.pt.map(limpa)), estr = { en: new Set(exc.en.map(limpa)), fr: new Set(exc.fr.map(limpa)) }, listas = { en: EN, fr: FR };
let fora = { en: new Map(), fr: new Map() }; // palavra → um texto estrangeiro onde aparece
/** >0 português, ≤0 língua estrangeira. As palavras que também aparecem em textos estrangeiros não provam nada. */
const pontos = (s, lg) => {
  const P = pal(s).filter(w => w.length > 1); let n = COMECO.test(s) ? 6 : 0; if (pal(s).length === 1 && /^\p{Lu}/u.test(s) && vocab.has(P[0]) && !AMB.has(P[0]) && !listas[lg].has(P[0])) return 1; // um nome próprio sozinho
  for (const w of P) { if (soPt(w, lg)) n += 3; else if (AMB.has(w)) continue; else if (listas[lg].has(w)) n -= 3; else if (PT.has(w)) n += 3; else if (/ção|ções|lh|nh/.test(w)) n += 3; else if (fora[lg].has(w)) continue; else if (vocab.has(w)) n += vocab.get(w) > 2 ? 2 : 1; else n -= 1.5; if (/[èêœëïù]|'/.test(w)) n -= 1; }
  return n;
};
const dosEx = e => [e.q, e.frase, ...(e.ops || []), ...(e.certas || []), ...(e.banco || []), ...(e.itens || []).map(x => Array.isArray(x) ? x[0] : x), ...(e.grupos || []), ...(e.pares || []).flat()].filter(x => typeof x === 'string');
const dosCartoes = c => [c.titulo, c.a?.titulo, c.b?.titulo, c.q, ...(c.ops || []), ...(c.cab || []), ...(c.linhas || []).flat(), ...(c.visual?.v === 'tabela' ? [c.visual.cab || [], ...c.visual.linhas].flat() : [])].filter(x => typeof x === 'string');
const U = []; for (const a of [3, 7]) for (const d of PLANO[a]) if (['ing', 'fr'].includes(d.id)) for (const u of unids(d)) {
  const m = await carrega(a, d.id, u.id), lg = d.id === 'ing' ? 'en' : 'fr', S = new Set(), poe = s => { if (/\p{L}/u.test(s) && !/^img:/.test(s)) S.add(limpa(s)); };
  const G = (await proprios(a, d.id + '/' + u.id)).flatMap((g, i) => Array.from({ length: 60 }, (_, k) => { try { return g.g(dado(k * 97 + i)); } catch { return null; } })).filter(Boolean), E = [...m.exercicios, ...G];
  for (const c of m.licao) for (const s of dosCartoes(c)) { poe(s); partesCel(s).forEach(poe); } for (const e of E) dosEx(e).forEach(poe);
  const D = ((await import(new URL(`conteudo/duvidas/${a}/${d.id}.js`, RAIZ))).default[u.id] || []).flatMap(x => [x.q, x.r, x.mais, ...textos(x.visual || {})]);
  const T = [...textos(m), ...G.flatMap(textos), ...D].filter(s => !/^img:/.test(s)); for (const s of T) for (const x of s.matchAll(/\*\*(.+?)\*\*|\*(.+?)\*|«(.+?)»/g)) poe(x[1] || x[2] || x[3]);
  U.push({ lg, S, T, O: E.map(e => e.ouvir).filter(Boolean) });
}
const semPt = (s, lg) => pal(s).every(w => !PT.has(w) && !soPt(w, lg) || AMB.has(w) || listas[lg].has(w)), frases = s => s.split(/[«».!?]+/).flatMap(partesCel);
for (let volta = 0; volta < 3; volta++) { const nova = { en: new Map(), fr: new Map() }; for (const { lg, S, O } of U) for (const s of [...O, ...S]) for (const x of O.includes(s) || estr[lg].has(s) ? [s] : frases(s)) if (!pt.has(limpa(x)) && (O.includes(s) || estr[lg].has(s) || semPt(x, lg) && (pontos(limpa(x), lg) < 0 || !pontos(limpa(x), lg) && pal(x).every(w => AMB.has(w) || listas[lg].has(w) || fora[lg].has(w))))) for (const w of pal(x)) if (!nova[lg].has(w)) nova[lg].set(w, s); fora = nova; }

// Palavras que nestas unidades só aparecem em português: bastam para decidir uma frase («Sapatos brancos e meias verdes»).
const nomes = new Set(), comuns = new Set(); // um nome próprio aparece com maiúscula a meio da frase e nunca com minúscula
for (const u of U) for (const s of u.T) if (/\p{L} \p{L}/u.test(s)) for (const [, antes, w] of limpa(s).matchAll(/(^|[\p{L},] |.)(\p{L}{2,})/gsu)) if (/^\p{Ll}/u.test(w)) comuns.add(w); else if (/^[\p{L},] $/u.test(antes)) nomes.add(w.toLowerCase());
const daPt = new Set([...pt].flatMap(pal)), sempre = {}, textosPt = { en: new Set(), fr: new Set() }, rever = [];
for (const lg of LG) sempre[lg] = new Set([...new Set(U.filter(u => u.lg === lg).flatMap(u => u.T.flatMap(pal)))].filter(w => w.length > 1 && !/'/.test(w) && !(nomes.has(w) && !comuns.has(w)) && !fora[lg].has(w) && !listas[lg].has(w) && !AMB.has(w) && !PT.has(w) && !soPt(w, lg) && (vocab.has(w) || daPt.has(w))).sort());
const temPt = (s, lg) => juizo(s, lg, sempre[lg]) < 0;
for (const { lg, S } of U) for (const s of S) { const n = pontos(s, lg); if ((n > 0 || pt.has(s)) && !estr[lg].has(s) && !temPt(s, lg)) textosPt[lg].add(s); if (process.argv.includes('--mostra') && Math.abs(n) <= +(process.argv[3] || 2)) rever.push(`${lg} ${n > 0 ? 'PT' : '--'} ${n} ${s}`); }
const js = S => JSON.stringify([...S].sort());
fs.writeFileSync(new URL('conteudo/pt-nas-linguas.js', RAIZ), `// Gerado por ferramentas/linguas.mjs: o que está em português dentro das unidades de Inglês e Francês.
export const TEXTOS = { ${LG.map(lg => `${lg}: new Set(${js(textosPt[lg])})`).join(', ')} };
export const SEMPRE = { ${LG.map(lg => `${lg}: new Set('${[...sempre[lg]].join(' ')}'.split(' '))`).join(', ')} };
// DUAS: palavras que existem nas duas línguas; SO: as que só existem na estrangeira
export const DUAS = { ${LG.map(lg => `${lg}: new Set('${[...fora[lg].keys()].filter(w => w.length > 1 && vocab.has(w) && !listas[lg].has(w) && !AMB.has(w)).sort().join(' ')}'.split(' '))`).join(', ')} };
export const SO = { ${LG.map(lg => `${lg}: new Set('${[...fora[lg].keys()].filter(w => w.length > 1 && !vocab.has(w) && !daPt.has(w) && !sempre[lg].has(w) && !PT.has(w) && !AMB.has(w) && !soPt(w, lg) && !(nomes.has(w) && !comuns.has(w)) && !/'/.test(w)).sort().join(' ')}'.split(' '))`).join(', ')} };
export const FORA = { ${LG.map(lg => `${lg}: new Set(${js([...estr[lg]].filter(s => temPt(s, lg)))})`).join(', ')} };
`);
if (process.argv.includes('--mostra')) console.log([...new Set(rever)].join('\n'));
if (process.argv.includes('--palavras')) for (const lg of LG) console.log(`\n${lg} nas duas línguas:`, [...fora[lg]].filter(([w]) => vocab.has(w) && !listas[lg].has(w) && !AMB.has(w)).map(([w, s]) => `${w} («${s.slice(0, 40)}»)`).sort().join(', '), `\n${lg} só português:`, [...sempre[lg]].join(' '), `\n${lg} textos:`, [...textosPt[lg]].sort().join(' · '));
console.log(LG.map(lg => `${lg}: ${textosPt[lg].size} textos, ${sempre[lg].size} palavras`).join('; '));
