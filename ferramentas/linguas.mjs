// Nas unidades de Inglês e Francês, descobre que textos curtos estão em português.
// Serve para a voz: tudo o que não estiver na lista é lido (e tocável) na língua da disciplina.
//   node ferramentas/linguas.mjs            escreve conteudo/pt-nas-linguas.js
//   node ferramentas/linguas.mjs --mostra   lista as decisões para rever
import fs from 'node:fs';
import { PLANO } from '../conteudo/plano.js';
import { partesCel } from '../app/nucleo/voz.js';
import { PT, EN, FR, AMB, COMECO, SO_PT, palavras } from '../app/nucleo/lingua.js';

const RAIZ = new URL('../', import.meta.url), pal = palavras;

const vocab = new Map(); const textos = x => typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(textos) : x && typeof x === 'object' ? Object.values(x).flatMap(textos) : [];
// O vocabulário português vem das outras disciplinas, sem os nomes das figuras: «cow», «bed» ou «table» são ids de objetos.
const prosa = (x, fig = false) => typeof x === 'string' ? (/^img:/.test(x) || fig && !/[\sÀ-ú]/.test(x) ? [] : [x]) : Array.isArray(x) ? x.flatMap(y => prosa(y, fig)) : x && typeof x === 'object' ? Object.entries(x).flatMap(([k, y]) => ['t', 'v', 'tipo', 'id', 'voz', 'lab', 'capa'].includes(k) ? [] : prosa(y, fig || k === 'visual')) : [];
const carrega = async (a, d, u) => { const f = new URL(`conteudo/${a}/${d}/${u}.js`, RAIZ); return fs.existsSync(f) ? (await import(f)).default : { licao: [], exercicios: [] }; };
const unids = d => [...d.unidades, ...d.revisoes || []];
for (const a of [3, 7]) for (const d of PLANO[a]) if (!['ing', 'fr'].includes(d.id)) for (const u of unids(d)) for (const s of prosa(await carrega(a, d.id, u.id))) for (const w of pal(s)) vocab.set(w, (vocab.get(w) || 0) + 1);

/** >0 português, <0 língua estrangeira */
export function pontos(s, lg) {
  const F = lg === 'en' ? EN : FR; let n = COMECO.test(s.trim()) ? 6 : 0;
  for (const w of pal(s)) { if (SO_PT[lg].test(w)) { n += 3; continue; } if (AMB.has(w)) continue; if (F.has(w)) n -= 3; else if (PT.has(w)) n += 3; else if (/[ãõ]|ção|ções|lh|nh/.test(w)) n += 3; else if (vocab.has(w)) n += vocab.get(w) > 2 ? 2 : 1; else n -= 1.5; if (/[èêœëïù]|'/.test(w)) n -= 1; }
  return n;
}
const sai = new Set(), rever = [];
for (const a of [3, 7]) for (const d of PLANO[a]) if (['ing', 'fr'].includes(d.id)) for (const u of unids(d)) {
  const m = await carrega(a, d.id, u.id), lg = d.id === 'ing' ? 'en' : 'fr', S = new Set();
  for (const c of m.licao) { const t = [c.corpo, c.titulo, c.q, c.porque, ...(c.passos || []), c.a?.corpo, c.b?.corpo, c.a?.titulo, c.b?.titulo].filter(Boolean); for (const s of t) for (const x of s.matchAll(/\*\*(.+?)\*\*|\*(.+?)\*/g)) S.add((x[1] || x[2]).replace(/\*/g, '')); for (const s of [c.titulo, c.a?.titulo, c.b?.titulo, c.q, ...(c.ops || []), ...(c.cab || []), ...(c.linhas || []).flat(), ...(c.visual?.v === 'tabela' ? [c.visual.cab || [], ...c.visual.linhas].flat() : [])].filter(x => typeof x === 'string')) { S.add(s.replace(/\*/g, '')); for (const x of partesCel(s)) S.add(x); } }
  for (const e of m.exercicios) { for (const s of [e.q, e.frase, ...(e.ops || []), ...(e.certas || []).filter(x => typeof x === 'string'), ...(e.banco || []), ...(e.itens || []).map(x => Array.isArray(x) ? x[0] : x), ...(e.grupos || []), ...(e.pares || []).flat()].filter(Boolean)) S.add(s.replace(/\*/g, '')); }
  for (const s of textos(m)) for (const x of s.matchAll(/«(.+?)»/g)) S.add(x[1].replace(/\*/g, ''));
  for (const s of S) if (/\p{L}/u.test(s) && !/^img:/.test(s)) { const n = pontos(s, lg); if (n > 0) sai.add(s); if (process.argv.includes('--mostra') && (Math.abs(n) <= +(process.argv[3] || 2))) rever.push(`${lg} ${n > 0 ? 'PT' : '--'} ${n} ${s}`); }
}
if (process.argv.includes('--mostra')) console.log(rever.join('\n')); 
const fixo = fs.existsSync(new URL('ferramentas/linguas-excecoes.json', RAIZ)) ? JSON.parse(fs.readFileSync(new URL('ferramentas/linguas-excecoes.json', RAIZ))) : { pt: [], estrangeiro: [] };
fixo.pt.forEach(s => sai.add(s)); fixo.estrangeiro.forEach(s => sai.delete(s));
const lista = [...new Set([...sai].map(s => s.replace(/\u00a0/g, ' ')))].sort();
fs.writeFileSync(new URL('conteudo/pt-nas-linguas.js', RAIZ), '// Gerado por ferramentas/linguas.mjs: textos em português dentro das unidades de Inglês e Francês.\nexport default new Set(' + JSON.stringify(lista, null, 0) + ');\n');
console.log(lista.length, 'em português');
