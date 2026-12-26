// Treino infinito: perguntas novas sem fim, para qualquer unidade. Vêm de três sítios:
//   1. geradores da unidade (conteudo/geradores), com números novos e resolução em passos;
//   2. figuras da teoria: tocar na parte, dar o nome, ler a letra, legendar;
//   3. objetos em 3D da unidade: ver, ouvir e escrever a palavra;
//   4. palavras da unidade (conteudo/palavras.js).
// Duas seguidas à primeira sobem o nível, duas falhas seguidas descem-no. O tipo de pergunta que falhou volta daí a pouco, com outros dados.
import { GERADORES } from '../../conteudo/geradores.js';
import { base, ehFigura, nomeObjeto, DE_OBJETOS, OBJETOS } from '../ui/figura-base.js';
import { abre } from './aprender.js';
import { daUnidade, objetoDe, LINGUA } from './palavras.js';
import { unid, guarda } from './estado.js';
import { dado } from './dado.js';

const simples = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), curto = (t, m = 34) => t && t.length <= m;
/** A explicação diz o nome da parte? Então não serve de pista. */
const denuncia = (nome, d) => simples(nome).split(/[^a-z0-9]+/).some(w => w.length > 2 && simples(d).includes(w.length > 5 ? w.slice(0, w.length - 2) : w));
const ABC = ['A', 'B', 'C', 'D', 'E'];
/** Uma explicação dentro de aspas não leva outras aspas iguais. */
const cita = d => `«${d.replace(/«([^»]*)»/g, '“$1”')}»`;

/** Figuras da teoria com três ou mais partes de nomes diferentes. */
export function figurasDe(U) {
  const r = new Map();
  for (const v of U.licao.flatMap(c => [c.visual, c.a?.visual, c.b?.visual])) {
    if (!v || !ehFigura(v) || DE_OBJETOS.includes(v.v) || v.nomes === false) continue; const b = base(v, { licao: true }); if (!b || b.nomes === false) continue;
    const ks = (Array.isArray(b.nomes) ? b.nomes : Object.keys(b.partes)).filter(k => curto(b.partes[k]?.n) && !/^passo \d/.test(b.partes[k].n)), n = ks.map(k => b.partes[k].n), todas = ks.filter((k, i) => n.indexOf(n[i]) === n.lastIndexOf(n[i])), { nomes, letras, alvo, ...limpo } = v;
    for (const g of b.grupos || [todas]) { const so = todas.filter(k => g.includes(k)); if (so.length > 2) r.set(JSON.stringify(limpo) + so, { v: { ...limpo, so }, p: b.partes, so, pede: b.pede || {} }); }
  }
  return [...r.values()];
}
/** O que se diz depois de responder: a parte pedida e, se for pouco, outra para comparar. */
const conta = ({ p, so }, k) => { const diz = x => `**${p[x].n}**: ${p[x].d.replace(/([^.!?»]»?)$/, '$1.')}`, o = so.find(x => x !== k && p[x].d); if (!p[k].d) return `**${p[k].n}**: vê onde fica na figura.`; return diz(k) + (o && p[k].d.split(' ').length < 6 ? ' Já ' + diz(o) : ''); };
// Serve de pista a explicação que só vale para uma parte: não se repete, não é um exemplo entre aspas (está à vista na figura) nem fala de uma de duas partes iguais (a da esquerda, a da direita).
// Nas línguas a pista vinha em português e não treinava a língua: aí não se usa.
const SERVEM_A_VARIAS = { foto: ['quadrilateros-familia'] };
const pista = ({ v, p, so }, max = 110) => v.lg && v.lg !== 'pt' || SERVEM_A_VARIAS[v.v]?.includes(v.id) ? [] : so.filter(k => { const { n, d } = p[k]; return d && d.length <= max && /\p{L}{3}/u.test(d) && !/^«[^»]*»$/.test(d) && !/ da (esquerda|direita)$/.test(n) && !denuncia(n, d) && Object.values(p).filter(x => x.d === d).length === 1; });
/** Quando se pergunta onde é o norte, a rosa dos ventos não traz o N. */
const semResposta = (v, k) => v.v === 'rosa' && k === 'norte' ? { ...v, semN: true } : v;
/** Perguntas que se fazem sobre qualquer figura com partes. */
const DE_FIGURA = [
  { n: 1, id: 'toca', g(s, F) { const k = s.um(F.so), n = F.p[k].n, lg = F.v.lg; return { tipo: 'toca', q: lg && s.sim() ? 'Ouve e toca no sítio certo.' : `${F.pede.toca || 'Toca no ponto certo'}: **${n}**`, ...(lg ? { ouvir: n, voz: lg } : {}), visual: semResposta(F.v, k), certa: k, porque: conta(F, k) }; } },
  { n: 1, id: 'nome', serve: F => F.so.length > 2, g(s, F) { const k = s.um(F.so), n = F.p[k].n; return { ...s.mc(n, s.baralha(F.so.filter(x => x !== k).map(x => F.p[x].n))), q: F.pede.nome || 'O que está assinalado com «?»', visual: { ...F.v, alvo: k }, porque: conta(F, k) }; } },
  { n: 2, id: 'letra', g(s, F) { const l = s.varios(F.so, Math.min(5, F.so.length)), i = s.int(0, l.length - 1); return { tipo: 'mc', q: `Procura na figura: **${F.p[l[i]].n}**. Que **letra** tem?`, ops: ABC.slice(0, l.length), certa: i, visual: { ...F.v, letras: l }, porque: conta(F, l[i]) }; } },
  { n: 2, id: 'pista', serve: F => pista(F).length > 0, g(s, F) { const k = s.um(pista(F)); return { tipo: 'toca', q: `Lê e toca na parte certa: ${cita(F.p[k].d)}`, visual: semResposta(F.v, k), certa: k, porque: conta(F, k) }; } },
  { n: 3, id: 'legenda', g(s, F) { const l = s.varios(F.so, Math.min(5, F.so.length)); return { tipo: 'legenda', q: 'Põe cada nome no seu lugar.', visual: F.v, partes: l, porque: l.slice(0, 2).map(k => conta({ ...F, so: [] }, k)).join('\n') }; } },
];
/** Perguntas sobre as palavras da unidade. A explicação compara com uma das erradas. */
const sentidos = (x, y) => `**${x.w}**: ${x.c.replace(/\.$/, '')}. Já **${y.w}**: ${y.c.replace(/\.$/, '')}.`, fora = x => LINGUA[x.lg]?.toLowerCase();
const DE_PALAVRA = [
  { n: 1, id: 'palavra', g(s, L) { const [x, ...r] = s.baralha(L), o = objetoDe(x), diz = fora(x) && `Como se diz ${fora(x)}?`; return { ...s.mc(x.w, r.map(y => y.w)), q: o && s.sim(.6) ? diz || 'O que é?' : `${diz || 'Lê a **pista**. Que **palavra** é?'} «${x.c}»`, ...(o ? { visual: { v: 'objeto', id: o } } : {}), porque: sentidos(x, r[0]) }; } },
  { n: 2, id: 'sentido', g(s, L) { const [x, ...r] = s.baralha(L); return { ...s.mc(x.c, r.map(y => y.c)), q: fora(x) ? `O que quer dizer **${x.w}**?` : `Que frase explica **${x.w}**?`, porque: sentidos(x, r[0]) }; } },
];

/** Objetos em 3D que a unidade ensina: os da teoria (vocab) e os das palavras. [{ id, w: palavra, c: em português, lg }] */
export function objetosDe(U, W) {
  const r = new Map(), junta = (id, lg) => OBJETOS[id] && !r.has(id) && r.set(id, { id, lg, w: nomeObjeto(id, lg), c: nomeObjeto(id) });
  for (const c of U.licao) for (const v of [c.visual, c.a?.visual, c.b?.visual]) if (v?.lg && v.lg !== 'pt') (v.v === 'vocab' ? v.ids : v.v === 'objeto' ? [v.id] : []).forEach(id => junta(id, v.lg));
  for (const x of W) if (fora(x)) junta(objetoDe(x), x.lg); const l = [...r.values()]; return l.filter((x, i) => l.findIndex(y => y.w === x.w) === i);
}
/** Com outro artigo a palavra também está certa: «un vélo» por «le vélo», «a hat» por «hat». As ações não levam artigo. */
export function comArtigos({ w, c, lg }) {
  if (/^\S+[aei]r\b/.test(c)) return [w];
  if (lg === 'en') return [w, 'the ' + w, ...(/[^su]s$|^(?:cheese|pasta|rice|soup|water|milk|bread|butter|juice)$/.test(w) ? [] : [(/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w])];
  const [, a, n] = /^(le |la |les |l’)(.+)$/.exec(w) || [], OUTROS = { 'le ': ['un ', 'du '], 'la ': ['une ', 'de la '], 'les ': ['des '], 'l’': [/^(?:armoire|étagère|église|horloge|école|écharpe|orange|entrée)/.test(n) ? 'une ' : 'un '] };
  return n ? [w, n, ...OUTROS[a].map(x => x + n)] : [w];
}
const DE_OBJETO = [
  { n: 1, id: 'escuta', g(s, L) { const [x, ...r] = s.varios(L, 4); return { ...s.mc('img:' + x.id, r.map(y => 'img:' + y.id)), q: 'Ouve e toca na imagem certa.', ouvir: x.w, voz: x.lg, porque: sentidos(x, r[0]) }; } },
  { n: 1, id: 'imagem', g(s, L) { const [x, ...r] = s.varios(L, 4); return { ...s.mc('img:' + x.id, r.map(y => 'img:' + y.id)), q: `Qual destas imagens mostra **${x.w}**?`, porque: sentidos(x, r[0]) }; } },
  { n: 1, id: 'objeto', g(s, L) { const [x, ...r] = s.varios(L, 4); return { ...s.mc(x.w, r.map(y => y.w)), q: `Como se diz ${fora(x)}?`, visual: { v: 'objeto', id: x.id }, porque: sentidos(x, r[0]) }; } },
  { n: 2, id: 'liga', g(s, L) { const l = s.varios(L, 4); return { tipo: 'pares', q: 'Liga cada imagem à sua palavra.', pares: l.map(x => ['img:' + x.id, x.w]), porque: l.map(x => `**${x.w}**: ${x.c}`).join('; ') + '.' }; } },
  { n: 3, id: 'escreve', serve: x => x.w.split(' ').length < 3, g(s, L) { const x = s.um(L), o = s.um(L.filter(y => y !== x)); return { tipo: 'escreve', q: `Escreve ${fora(x)} o que vês.`, visual: { v: 'objeto', id: x.id }, certas: comArtigos(x), porque: `Escreve-se com ${x.w.replace(/ /g, '').length} letras. ${sentidos(x, o)}` }; } },
];

/** Os tipos de pergunta de uma unidade: [{ id, n, peso, faz(s) }]. */
export function tiposDe(U, chave, ano, proprios = []) {
  const F = figurasDe(U), W = daUnidade(ano, chave), r = proprios.map((g, i) => ({ id: 'g' + i, n: g.n, peso: 3, faz: s => g.g(s) }));
  for (const t of DE_FIGURA) { const fs = F.filter(f => !t.serve || t.serve(f)); if (fs.length) r.push({ id: t.id, n: t.n, peso: proprios.length ? .5 : 2, faz: s => t.g(s, s.um(fs)) }); }
  const O = objetosDe(U, W); for (const t of DE_OBJETO) { const l = O.filter(t.serve || Boolean); if (l.length >= 4) r.push({ id: t.id, n: t.n, peso: proprios.length ? .8 : 2, faz: s => t.g(s, l) }); }
  if (W.length >= 4) for (const t of DE_PALAVRA) r.push({ id: t.id, n: t.n, peso: proprios.length ? .3 : F.length || O.length > 3 ? .8 : 2, faz: s => t.g(s, W) });
  return r;
}
/** Há perguntas que cheguem para um treino sem fim? Só palavras não chega. */
export const temInfinito = tipos => tipos.some(t => !['palavra', 'sentido'].includes(t.id));
export const proprios = async (ano, chave) => { const [d, id] = chave.split('/'), f = GERADORES[`${ano}-${d}`]; return f ? (await f()).default[id] || [] : []; };

/** Quantas perguntas de cada tipo têm a voz gravada: as das sementes 1 a GRAVADAS. Com a voz ligada saem essas, à vez, e em cada treino começa-se noutra (de 3 em 3, para passar por todas). Com a voz desligada são ao acaso, sem fim. */
export const GRAVADAS = 8;

/** Treino sem fim sobre uma ou mais unidades: { proxima(), anota(ex, boa), serie, melhor, fase, nivel(unidade) }. */
export async function infinito(p, chaves, semente = Date.now()) {
  const s = dado(semente), fontes = []; for (const c of chaves) { const t = tiposDe(await abre(p.ano, c), c, p.ano, await proprios(p.ano, c)); if (temInfinito(t)) fontes.push({ c, t, ja: (unid(p, c).iz || 0) * 3 }); } if (!fontes.length) return null;
  const vistas = [], volta = [], estado = {}, usadas = {}; let k = 0, antes = '', serie = 0, melhor = 0; for (const f of fontes) estado[f.c] = { v: Math.min(3, Math.max(1, unid(p, f.c).iv || 1)), bem: 0, mal: 0 };
  function faz(f, t) { if (p.def?.voz === false) return t.faz(s); const c = f.c + t.id, i = usadas[c] ||= 0; usadas[c]++; return t.faz(dado(1 + (f.ja + i) % GRAVADAS)); }
  function escolhe(f) { const v = estado[f.c].v, l = f.t.filter(t => t.n <= v), m = l.length > 1 ? l.filter(t => f.c + t.id !== antes) : l, C = (m.length ? m : f.t).map(t => [t, t.peso * (t.n === v ? 3 : t.n === v - 1 ? 1.5 : 1)]); let x = s() * C.reduce((a, c) => a + c[1], 0); for (const [t, w] of C) if ((x -= w) <= 0) return t; return C[0][0]; }
  return {
    get serie() { return serie; }, get melhor() { return melhor; }, nivel: c => estado[c].v,
    /** O nível em que se vai, em média, se houver várias unidades. */
    get fase() { const l = Object.values(estado); return Math.round(l.reduce((a, e) => a + e.v, 0) / l.length); },
    proxima() {
      k++; const i = volta.findIndex(x => x.em <= k), pend = i >= 0 ? volta.splice(i, 1)[0] : null; let ex, f, t;
      for (let j = 0; j < 30; j++) { f = pend?.f || s.um(fontes); t = pend?.t || escolhe(f); ex = faz(f, t); const q = ex.q + JSON.stringify([ex.visual, ex.ops && [...ex.ops].sort(), ex.frase, ex.itens]); if (vistas.includes(q)) continue; vistas.push(q); if (vistas.length > 60) vistas.shift(); break; }
      antes = f.c + t.id; return { ...ex, n: t.n, id: 'i' + k, inf: f.c, disc: f.c.split('/')[0], _f: f, _t: t };
    },
    /** Guarda a resposta. Devolve o nível novo se tiver subido. */
    anota(ex, boa) {
      const x = unid(p, ex.inf), e = estado[ex.inf]; if (!e.conta) { e.conta = true; x.iz = (x.iz || 0) + 1; } serie = boa ? serie + 1 : 0; melhor = Math.max(melhor, serie); x.in = (x.in || 0) + 1; if (boa) x.ic = (x.ic || 0) + 1; x.im = Math.max(x.im || 0, serie);
      if (boa) { e.mal = 0; e.bem++; } else { e.bem = 0; e.mal++; volta.push({ em: k + 3, f: ex._f, t: ex._t }); } let sobe = 0; if (e.bem >= 2 + e.v && e.v < 3) { e.v++; e.bem = 0; sobe = e.v; } else if (e.mal >= 2 && e.v > 1) { e.v--; e.mal = 0; } x.iv = Math.max(x.iv || 1, e.v); guarda(); return sobe;
    },
  };
}
