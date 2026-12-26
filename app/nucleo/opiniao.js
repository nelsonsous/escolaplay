// Opinião da IA sobre uma resposta escrita com o teclado. Só existe se um adulto a ligar no perfil, e só aparece depois de a criança se dar os pontos.
// Sai do aparelho o enunciado, a resolução, os critérios e o texto da resposta, com os nomes tapados. Quem responde é ferramentas/corrige/worker.js.
import { E } from './estado.js';
import { abre } from './aprender.js';
import { grupos } from './caderno.js';

/** Escondida até passar a última prova com o modelo a sério: não se vê o interruptor no perfil nem sai nada do aparelho. */
export const PRONTA = false;
export const SERVIDOR = 'https://escolaplay-corrige.compras-nelson.workers.dev/';
const simples = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Só perguntas abertas, com resolução e critérios. As que pedem à criança que fale de si ou da vida dela (eu: true) nunca saem. */
export const podeOpinar = (p, x) => p.def.ia === true && !x.eu && !x.ops && !x.vf && !!x.r && !!x.c?.length;

/** Tapa no texto os nomes dos perfis deste aparelho, com ou sem acentos e maiúsculas. */
export function semNomes(t, nomes) {
  const N = new Set(nomes.flatMap(n => simples(n).match(/[a-z]{2,}/g) || []).filter(n => !/^d[aeo]s?$/.test(n)));
  return t.normalize('NFC').replace(/\p{L}+/gu, w => N.has(simples(w)) ? '[nome]' : w);
}

/** O que se envia: a pergunta, com o que é preciso para a perceber, e o texto da resposta. */
export function pedidoDe(ano, U, x, texto, nomes) {
  const G = grupos(U).find(g => g.itens.some(y => y.id === x.id)), T = G.textoLer, i = G.itens.findIndex(y => y.id === x.id);
  return { ano, s: [G.q, T && `«${T.titulo}»\n${T.corpo}`].filter(Boolean).join('\n'), a: G.itens.slice(0, i).filter(y => y.r && !y.vf).map(y => [y.q, y.r]), q: x.q, r: x.r, c: x.c, t: semNomes(texto, nomes).slice(0, 3000) };
}

const envia = async (p, x, texto) => {
  const b = pedidoDe(p.ano, await abre(p.ano, x.unid), x, texto, E.perfis.map(q => q.nome)), c = new AbortController(), lim = setTimeout(() => c.abort(), 25e3);
  try { const r = await fetch(SERVIDOR, { method: 'POST', body: JSON.stringify(b), signal: c.signal, credentials: 'omit' }); if (!r.ok) throw new Error('opinião ' + r.status); return await r.json(); } finally { clearTimeout(lim); }
};
const ditas = new Map(), chave = (x, texto) => x.id + '|' + texto;
export const temOpiniao = (x, texto) => ditas.has(chave(x, texto));
/** { pontos, bem, falta, escreve } ou { perigo: true }. A mesma resposta só se envia uma vez. Falha se não há internet, se a quota do dia acabou ou se a IA não responde. */
export function opiniao(p, x, texto) {
  const k = chave(x, texto); if (!ditas.has(k)) { const r = envia(p, x, texto); ditas.set(k, r); r.catch(() => ditas.delete(k)); } return ditas.get(k);
}
