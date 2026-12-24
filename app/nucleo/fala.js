// Fala: junta a cada frase a dica e as imagens, e guarda o que já se disse. As gravações nunca se guardam.
import FALA, { SONS } from '../../conteudo/fala.js';
import { hoje } from './util.js';
import { ganha, guarda, dia } from './estado.js';
import { lgDe } from './voz.js';

/** Texto da dica de som: 'ch:kitchen' → «O ch de kitchen lê-se tch». */
export function dica(d, lg) { if (!d) return ''; const [k, ...r] = d.split(':'); return SONS[lg]?.[k]?.(...r) || ''; }
/** 'cat+table', 'duck*3', '-swim' → [{ id, nao }…] */
export const imagens = t => t.split('+').flatMap(x => { const nao = x.startsWith('-'), [id, n = 1] = x.slice(nao).split('*'); return Array.from({ length: +n }, () => ({ id, nao })); });
export const temFala = (ano, chave) => !!FALA[`${ano}/${chave}`];
export function falaDe(ano, chave) {
  const U = FALA[`${ano}/${chave}`]; if (!U) return null; const lg = lgDe(chave.split('/')[0]);
  return { lg, chave, frases: U.f.map(([w, c, d, o], i) => ({ i, w, c, d: dica(d, lg), o: imagens(o) })), conversa: U.c };
}
const de = (p, chave) => ((p.fala ||= {})[chave] ||= { f: {}, c: [0, ''] });
/** Quantas frases já se disseram (1) e quantas de memória (2). */
export const ditas = (p, chave, nivel = 1) => Object.values(p.fala?.[chave]?.f || {}).filter(x => x[0] >= nivel).length;
export const conversas = (p, chave) => p.fala?.[chave]?.c?.[0] || 0;
/** Regista uma frase dita. Conta o esforço: 2 pontos por frase e 3 de memória, uma vez por dia. */
export function regista(p, chave, i, nivel = 1) {
  const o = de(p, chave).f, a = o[i], d = hoje(), nova = a?.[1] !== d || a[0] < nivel; o[i] = [Math.max(nivel, a?.[0] || 0), d]; if (!nova) { guarda(); return 0; }
  const D = dia(p); D.f = (D.f || 0) + 1; ganha(p, nivel + 1); return nivel + 1;
}
/** Uma conversa até ao fim vale 10 pontos por dia. */
export function registaConversa(p, chave) { const o = de(p, chave), d = hoje(), nova = o.c[1] !== d; o.c = [o.c[0] + 1, d]; if (nova) ganha(p, 10); else guarda(); return nova ? 10 : 0; }
