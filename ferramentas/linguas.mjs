// Nas unidades de Inglês e Francês, descobre que textos curtos estão em português.
// Serve para a voz: tudo o que não estiver na lista é lido (e tocável) na língua da disciplina.
//   node ferramentas/linguas.mjs            escreve conteudo/pt-nas-linguas.js
//   node ferramentas/linguas.mjs --mostra   lista as decisões para rever
import fs from 'node:fs';
import { PLANO } from '../conteudo/plano.js';

const RAIZ = new URL('../', import.meta.url), pal = s => (s.toLowerCase().replace(/[’‘]/g, "'").match(/[\p{L}']+/gu) || []);
const PT = 'o os um uma uns umas do dos da das ao aos à às no nos na nas num numa de em com por para sem sobre entre que quem qual quais quando onde como porque não sim é são está estão ser estar tem têm há foi mais menos muito pouco já ainda também só ou se ele ela eles elas eu tu nós meu minha teu tua seu sua este esta isto isso esse essa aquele depois antes singular plural verbo nome frase pergunta resposta completa escolhe ordena liga lê ouve escreve palavra significa tens tenho gosto gostas'.split(' ');
const EN = "the an is are am was were be been in on at of to and with my your his her its our their this that these those there i you he she it we they do does did don't doesn't didn't have has had can can't will would should what where when who how why which not some any much many than more most going".split(' ');
const FR = "le la les des du un une est sont suis es sommes êtes ai as avons avez ont et ou avec mon ma mes ton ta tes son sa ses notre votre leur ce cet cette ces il elle ils elles je tu nous vous on ne pas qui que quoi où quand comment pourquoi à au aux dans sur sous chez pour j'ai c'est n'est qu'est".split(' ');
// começos de pergunta e letras que só existem em português (o inglês não tem acentos; o francês não tem á, í, ó, ú)
const COMECO = /^(completa|escolhe|escreve|toca|ouve|lê|liga|ordena|separa|forma|põe|junta|quem|onde|quando|quantos|quantas|como|com|verbos)(?=[\s«,:]|$)/i, SO_PT = { en: /[çáéíóúâêôàãõ]/, fr: /[áíóúãõ]|ês$/ };
const amb = new Set('a e as no me te do am an on i ou une la les que se me tu es son sa on de um'.split(' '));

const vocab = new Map(); const textos = x => typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(textos) : x && typeof x === 'object' ? Object.values(x).flatMap(textos) : [];
const carrega = async (a, d, u) => { const f = new URL(`conteudo/${a}/${d}/${u}.js`, RAIZ); return fs.existsSync(f) ? (await import(f)).default : { licao: [], exercicios: [] }; };
const unids = d => [...d.unidades, ...d.revisoes || []];
for (const a of [3, 7]) for (const d of PLANO[a]) if (!['ing', 'fr'].includes(d.id)) for (const u of unids(d)) for (const s of textos(await carrega(a, d.id, u.id))) for (const w of pal(s)) vocab.set(w, (vocab.get(w) || 0) + 1);

/** >0 português, <0 língua estrangeira */
export function pontos(s, lg) {
  const F = lg === 'en' ? EN : FR; let n = COMECO.test(s.trim()) ? 6 : 0;
  for (const w of pal(s)) { if (SO_PT[lg].test(w)) { n += 3; continue; } if (amb.has(w)) continue; if (F.includes(w)) n -= 3; else if (PT.includes(w)) n += 3; else if (/[ãõ]|ção|ções|lh|nh/.test(w)) n += 3; else if (vocab.has(w)) n += vocab.get(w) > 2 ? 2 : 1; else n -= 1.5; if (/[èêœëïù]|'/.test(w)) n -= 1; }
  return n;
}
const sai = new Set(), rever = [];
for (const a of [3, 7]) for (const d of PLANO[a]) if (['ing', 'fr'].includes(d.id)) for (const u of unids(d)) {
  const m = await carrega(a, d.id, u.id), lg = d.id === 'ing' ? 'en' : 'fr', S = new Set();
  for (const c of m.licao) { const t = [c.corpo, c.titulo, c.q, c.porque, ...(c.passos || []), c.a?.corpo, c.b?.corpo, c.a?.titulo, c.b?.titulo].filter(Boolean); for (const s of t) for (const x of s.matchAll(/\*\*(.+?)\*\*|\*(.+?)\*/g)) S.add((x[1] || x[2]).replace(/\*/g, '')); for (const s of [c.titulo, c.a?.titulo, c.b?.titulo, ...(c.ops || []), ...(c.cab || []), ...(c.linhas || []).flat()].filter(Boolean)) S.add(s.replace(/\*/g, '')); }
  for (const e of m.exercicios) { for (const s of [e.q, e.frase, ...(e.ops || []), ...(e.certas || []).filter(x => typeof x === 'string'), ...(e.banco || []), ...(e.itens || []).map(x => Array.isArray(x) ? x[0] : x), ...(e.grupos || []), ...(e.pares || []).flat()].filter(Boolean)) S.add(s.replace(/\*/g, '')); }
  for (const s of textos(m)) for (const x of s.matchAll(/«(.+?)»/g)) S.add(x[1].replace(/\*/g, ''));
  for (const s of S) if (/\p{L}/u.test(s)) { const n = pontos(s, lg); if (n > 0) sai.add(s); if (process.argv.includes('--mostra') && (Math.abs(n) <= +(process.argv[3] || 2))) rever.push(`${lg} ${n > 0 ? 'PT' : '--'} ${n} ${s}`); }
}
if (process.argv.includes('--mostra')) console.log(rever.join('\n')); 
const fixo = fs.existsSync(new URL('ferramentas/linguas-excecoes.json', RAIZ)) ? JSON.parse(fs.readFileSync(new URL('ferramentas/linguas-excecoes.json', RAIZ))) : { pt: [], estrangeiro: [] };
fixo.pt.forEach(s => sai.add(s)); fixo.estrangeiro.forEach(s => sai.delete(s));
fs.writeFileSync(new URL('conteudo/pt-nas-linguas.js', RAIZ), '// Gerado por ferramentas/linguas.mjs: textos em português dentro das unidades de Inglês e Francês.\nexport default new Set(' + JSON.stringify([...sai].sort(), null, 0) + ');\n');
console.log(sai.size, 'em português');
