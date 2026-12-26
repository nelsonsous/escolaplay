// «Tenho uma dúvida»: as perguntas que mais aparecem em cada unidade (conteudo/duvidas/), a procura no que se escreve ou dita, e as que ficam por esclarecer.
// Procura-se nas dúvidas, nas palavras a saber e nos cartões da teoria. Faz-se tudo no aparelho. p.duv = { 'mat/fracoes': { id: [0|1, dia] } }, em que 0 = ainda não percebi; p.perg = [{ id, t: o que se escreveu, u: unidade, d: dia, ok: 1 se já foi esclarecida }] nunca sai daqui.
import { PLANO, todasUnidades } from '../../conteudo/plano.js';
import PALAVRAS from '../../conteudo/palavras.js';
import DIA from '../../conteudo/duvidas/palavras.js';
import { hash36, hoje } from './util.js';
import { guarda } from './estado.js';
import { abre } from './aprender.js';

const lidas = new Map();
/** As dúvidas de uma disciplina, por unidade: { fracoes: [{ q, r, mais, visual, c, s, id, unid }] }. */
export function daDisciplina(ano, disc) {
  const k = ano + '/' + disc; if (!lidas.has(k)) { const p = import(`../../conteudo/duvidas/${k}.js`).then(m => Object.fromEntries(Object.entries(m.default).map(([u, l]) => [u, l.map(x => ({ ...x, id: hash36(x.q), unid: disc + '/' + u }))]))); p.catch(() => lidas.delete(k)); lidas.set(k, p); }
  return lidas.get(k);
}
export const daUnidade = async (ano, chave) => { const [d, u] = chave.split('/'); return (await daDisciplina(ano, d))[u] || []; };
/** Todas as do ano, para procurar em todas as disciplinas. */
export const todas = async ano => (await Promise.all(PLANO[ano].map(d => daDisciplina(ano, d.id)))).flatMap(o => Object.values(o).flat());

// ——— procurar ———
const VAZIAS = new Set('a o as os um uma uns umas de do da dos das e em no na nos nas ao aos por pelo pela para pra pras pro pros com sem se que qe q k o que qual quais como porque pk pq porqe purque quando onde quem eu me mim meu minha tu te teu tua ele ela eles elas isto isso aquilo este esta esse essa nao n sim sei sabe saber percebo percebi perceber entendo entendi entender consigo consegue tenho tem ter duvida duvidas ajuda ajudas explica explicar explicas quero queria gostava digo dizer diz faco faz fazer fazemos fazem e eh sao ser era foi esta estao ha mais muito tambem ou mas ja la aqui ali vez coisa coisas pode posso podes ve ver quer querem uso usa usar usam usado usamos serve servem servir ponho poe meto mete acho acha tenho temos tem sempre assim entao algum alguma lhe lhes nos vos so chama chamam significa nada ir diferenca diferencas entre distingo distinguir confundo confundir troco trocar descubro descobrir descobre vem vir muita muitos muitas outro outra outros outras todo toda todos todas acontece acontecem pergunto perguntar pergunta sabem estava estavam estar fica ficam ficar num numa dum duma neste nesta nesse nessa pelos pelas te se'.split(' '));
const lisa = w => w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/** Como a palavra soa, sem acentos, plural nem género: «xuvas», «chuva» e «chuvoso» começam da mesma maneira. */
export function raiz(p) {
  if (p.length < 3) return lisa(p); let w = lisa(p.toLowerCase().replace(/ç/g, 'ss')); // «ch», «x», «ss» e «IX» ficam como estão
  if (w.length > 3) w = w.replace(/(oes|aes|aos)$/, 'ao').replace(/ais$/, 'al').replace(/eis$/, 'el').replace(/ns$/, 'm').replace(/([^s])s$/, '$1').replace(/res$/, 'r');
  w = w.replace(/ch/g, 'x').replace(/qu?(?=[eiao])/g, 'k').replace(/gu(?=[ei])/g, 'g').replace(/g(?=[ei])/g, 'j').replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k').replace(/z/g, 's').replace(/([^ln]|^)h/g, '$1').replace(/y/g, 'i').replace(/ou/g, 'o').replace(/m(?=[^aeiou]|$)/g, 'n').replace(/(.)\1+/g, '$1');
  return w.length > 3 ? w.replace(/[aeiou]$/, '') : w;
}
const VAZIAS_SOM = new Set([...VAZIAS].map(raiz)), curta = w => { const x = w.replace(/s?inh[oa]?$/, ''); return x !== w && x.length > 2 ? x.replace(/[aeiou]$/, '') : null; }; // «numerozinho» → «numero»
const PARTES = /\p{L}+|\d+(?:[.,]\d+)?/gu, limpa = t => String(t || '').replace(/[*{}]/g, ' '), separa = t => (limpa(t).replace(/\b([ad])\.\s?C\b/gi, '$1C').match(PARTES) || []).filter(x => !VAZIAS.has(lisa(x))).map(raiz);
/** Trocas, faltas e sobras de letras entre duas palavras, até duas. */
function erros(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return 9; let l = Array.from({ length: b.length + 1 }, (_, i) => i), antes = [];
  for (let i = 1; i <= a.length; i++) { const n = [i]; let m = i; for (let j = 1; j <= b.length; j++) { n[j] = Math.min(l[j] + 1, n[j - 1] + 1, l[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) n[j] = Math.min(n[j], antes[j - 2] + 1); m = Math.min(m, n[j]); } if (m > max) return 9; antes = l; l = n; }
  return l[b.length];
}
/** De 0 a 1: são a mesma palavra, da mesma família, ou só tem um erro de escrita? certo: só a mesma palavra, com um erro no máximo. */
export function igual(a, b, certo) {
  if (a === b) return 1; const n = Math.min(a.length, b.length), m = Math.max(a.length, b.length); if (n < 4 || a[0] !== b[0] || /\d/.test(a + b)) return 0; let i = 0; while (i < n && a[i] === b[i]) i++;
  if (certo) return n >= 6 && m - n <= 1 && (i >= n - 1 || erros(a, b, 1) <= 1) ? .8 : 0;
  if (i >= 4 && i >= n - 1 && m - n <= 3 || i >= 6) return .8; if (n < 5) return 0; const e = erros(a, b, n >= 7 ? 2 : 1); return e === 1 ? .75 : e === 2 ? .6 : 0;
}

// Procura-se em listas de { x, unid, campos: [[texto, quanto pesa], …] }, do que pesa menos para o que pesa mais.
const nomes = {}, titulo = (ano, unid) => { const [d, u] = unid.split('/'); return nomes[ano + unid] ??= (x => [...x.unidades, ...x.revisoes || []].find(y => y.id === u)?.titulo || '')(PLANO[ano].find(x => x.id === d)); };
const listas = new Map(), lista = (k, faz) => { if (!listas.has(k)) { const p = faz(); p.catch(() => listas.delete(k)); listas.set(k, p); } return listas.get(k); };
const dasDuvidas = ano => lista(ano + 'd', async () => indice((await todas(ano)).map(x => ({ x, unid: x.unid, campos: [[x.mais, .35], [x.r, .5], [DIA[ano + '/' + x.unid], .6], [titulo(ano, x.unid), .8], [x.s, 1], [x.q, 1]] }))));
const dosCartoes = ano => lista(ano + 'c', async () => indice((await Promise.all(todasUnidades(ano, true).map(async u => { const c = u.disc + '/' + u.id, U = await abre(ano, c); return U.licao.map((k, i) => ({ x: { k, i, unid: c, titulo: u.titulo }, unid: c, serve: !['verifica', 'explora'].includes(k.t), campos: [[[k.corpo, k.a?.corpo, k.b?.corpo, ...(k.passos || []), ...(k.linhas || []).flat()].filter(Boolean).join(' '), .55], [u.titulo, .8], [[k.titulo, k.a?.titulo, k.b?.titulo, ...(k.cab || []), ...(String(k.corpo || '').match(/\*\*[^*]+\*\*/g) || [])].filter(Boolean).join(' '), 1]] })).filter(z => z.serve); }))).flat()));
const LINGUAS = { [raiz('inglês')]: 'ing', [raiz('english')]: 'ing', [raiz('francês')]: 'fr' };
const dasPalavras = ano => lista(ano + 'p', async () => Object.entries(PALAVRAS).filter(([c]) => c.startsWith(ano + '/')).flatMap(([c, l]) => l.map(([w, d]) => ({ w, d, unid: c.slice(2), r: separa(w), t: /^\d\/(ing|fr)\//.test(c) ? separa(d) : [] }))));
/** De cada texto, quanto pesa cada palavra. E em quantos aparece cada uma: as raras é que dizem do que se fala. */
function indice(L) {
  const df = new Map(); for (const z of L) { z.m = new Map(); for (const [t, v] of z.campos) for (const w of separa(t)) z.m.set(w, v); delete z.campos; for (const w of z.m.keys()) df.set(w, (df.get(w) || 0) + 1); }
  return { L, idf: new Map([...df].map(([w, n]) => [w, Math.log(1 + L.length / n)])), max: Math.log(1 + L.length) };
}
/** Os textos mais parecidos com o que se escreveu, do melhor para o pior: [{ x, v }], com v perto de 1 quando está lá tudo o que se perguntou. perto: a unidade onde se está, que conta um pouco mais. */
function parecidos({ L, idf, max }, P, perto) {
  const ve = p => { const l = []; for (const w of idf.keys()) { const g = igual(p, w); if (g) l.push([w, g]); } const melhor = Math.max(0, ...l.map(x => x[1])); return { l: l.filter(x => x[1] >= melhor - .25), melhor, peso: l.length ? Math.max(...l.filter(x => x[1] === melhor).map(([w]) => idf.get(w))) : max * .4 }; };
  const W = P.map(p => { const a = ve(p); if (a.melhor === 1) return a; if (VAZIAS_SOM.has(p)) return null; const c = curta(p), b = c && ve(c); return b?.l.length ? b : a; }).filter(Boolean), total = W.reduce((s, x) => s + x.peso, 0) || 1; // uma palavra que não existe pode ser um «faço» mal escrito, ou um diminutivo
  return L.map(z => { let v = 0; for (const { l, peso } of W) { let m = 0; for (const [w, g] of l) m = Math.max(m, (z.m.get(w) || 0) * g); v += m * peso; } return { x: z.x, v: v / total * (z.unid === perto ? 1.3 : perto && z.unid.split('/')[0] === perto.split('/')[0] ? (perto.endsWith('/') ? 1.3 : 1.08) : 1) }; }).filter(r => r.v > .3).sort((a, b) => b.v - a.v);
}
/** O que a app sabe sobre o que se escreveu: { palavras: [{ w, d, unid }], duvidas: [dúvida], cartoes: [{ k: cartão, i, unid, titulo }] }. Só vem o que vale a pena mostrar. */
export async function procura(ano, texto, perto = '') {
  const T = [...new Set(separa(texto))], P = T.filter(p => !LINGUAS[p]), lg = T.map(p => LINGUAS[p]).find(Boolean) || /^(ing|fr)\//.exec(perto)?.[1]; if (lg && !perto.startsWith(lg)) perto = lg + '/'; if (!P.length) return { palavras: [], duvidas: [], cartoes: [] }; const [D, C, G] = await Promise.all([dasDuvidas(ano), dosCartoes(ano), dasPalavras(ano)]), so = T.some(p => LINGUAS[p]) ? r => (r.x.unid || '').startsWith(lg + '/') : () => true, d = parecidos(D, P, perto).filter(so), c = parecidos(C, P, perto).filter(so), topo = l => l[0]?.v || 0; // «em inglês» só quer respostas de Inglês
  const esta = r => r.length && r.length <= P.length && r.every(x => P.some(p => igual(p, x, true))), vistas = new Set(); // «como se diz avó em inglês?»: procura-se também na tradução
  const palavras = G.filter(g => esta(g.r) || lg && g.unid.startsWith(lg + '/') && esta(g.t)).map(g => ({ ...g, v: (esta(g.r) ? g.r : g.t).length / P.length + (g.unid === perto ? .3 : 0) })).filter(g => g.v >= .5).sort((a, b) => b.v - a.v).filter(g => !vistas.has(g.r.join()) && vistas.add(g.r.join())).slice(0, 2);
  return { palavras, duvidas: d.filter(x => x.v >= Math.max(.45, topo(d) * .6)).slice(0, 4).map(x => ({ ...x.x, v: x.v })), cartoes: c.filter(x => x.v >= Math.max(.42, topo(c) * .75)).slice(0, 3).map(x => ({ ...x.x, v: x.v })) };
}
/** As dúvidas de uma unidade, das mais parecidas com um texto (uma pergunta e a sua explicação) para as menos. */
export async function parecidas(ano, unid, texto) { const L = await daUnidade(ano, unid), P = [...new Set(separa(texto))]; if (!P.length) return L; const r = parecidos(await dasDuvidas(ano), P, unid).filter(x => x.x.unid === unid).map(x => x.x.id); return [...r.map(id => L.find(x => x.id === id)), ...L.filter(x => !r.includes(x.id))].filter(Boolean); }

// ——— o que ficou por perceber ———
export const estado = (p, x) => p.duv?.[x.unid]?.[x.id]?.[0];
/** Guarda se já percebeu (true) ou ainda não (false). */
export function marca(p, x, sabe) { ((p.duv ||= {})[x.unid] ||= {})[x.id] = [sabe ? 1 : 0, hoje()]; guarda(); }
/** Guarda uma pergunta escrita, para mostrar a um adulto. A mesma não se guarda duas vezes. */
export function pergunta(p, texto, unid = '') { const t = String(texto).trim().replace(/\s+/g, ' ').slice(0, 200); if (!t) return null; const l = p.perg ||= [], a = l.find(x => !x.ok && x.t.toLowerCase() === t.toLowerCase()); if (a) return a; const x = { id: hash36(t + Date.now()), t, u: unid, d: hoje(), ok: 0 }; l.push(x); if (l.length > 60) l.splice(0, l.length - 60); guarda(); return x; }
export function esclarecida(p, id) { const x = p.perg?.find(y => y.id === id); if (x) { x.ok = 1; x.d = hoje(); guarda(); } }
/** Quantas estão por esclarecer: as marcadas com «Ainda não» e as escritas. */
export const quantas = p => Object.values(p.duv || {}).reduce((s, o) => s + Object.values(o).filter(x => !x[0]).length, 0) + (p.perg || []).filter(x => !x.ok).length;
/** As que estão por esclarecer: { duv: [dúvida + dia], perg: […] }, as mais recentes primeiro. */
export async function abertas(p) {
  const duv = []; for (const [u, o] of Object.entries(p.duv || {})) { const ids = Object.entries(o).filter(([, x]) => !x[0]); if (!ids.length) continue; const L = await daUnidade(p.ano, u).catch(() => []); for (const [id, [, dia]] of ids) { const x = L.find(y => y.id === id); if (x) duv.push({ ...x, dia }); } }
  return { duv: duv.sort((a, b) => a.dia < b.dia ? 1 : -1), perg: (p.perg || []).filter(x => !x.ok).sort((a, b) => a.d < b.d ? 1 : -1) };
}
