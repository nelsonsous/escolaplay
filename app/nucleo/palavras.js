// Palavras a saber: escolhe-as do glossário e guarda o que já se sabe nos cartões.
// p.cartas = { 'mat/numeros': { centena: [fase, dia] } }; fase 0 = ainda não. Voltam em 1, 3, 7, 16 e 35 dias, como os exercícios.
import W from '../../conteudo/palavras.js';
import { todasUnidades } from '../../conteudo/plano.js';
import { ESPERA, progresso, proximosTestes, semana } from './aprender.js';
import { hoje, dias, maisDias } from './util.js';
import { guarda, ganha, dia } from './estado.js';
import { lgDe } from './voz.js';
import { OBJETOS } from '../../conteudo/figuras.js';

const ART = /^(le |la |les |l’)/;
export const LINGUA = { en: 'Em inglês', fr: 'Em francês' };
/** Palavras de uma unidade, prontas a usar: { w: palavra, c: pista, art: artigo francês, nu: palavra sem artigo, lg, disc, chave }. */
export const daUnidade = (ano, chave) => (W[`${ano}/${chave}`] || []).map(([w, c]) => { const disc = chave.split('/')[0], art = disc === 'fr' ? (w.match(ART) || [''])[0] : ''; return { w, c, art, nu: w.slice(art.length), lg: lgDe(disc), disc, chave }; });
const LG = { pt: 0, en: 1, fr: 2 }, junto = s => s.toLowerCase().replace(/^(le |la |les |l’|un |une |des |a |an |the |o |os |as |um |uma |to )/, '').trim(); let IDX = null;
/** Imagem 3D do que a palavra nomeia, se existir na biblioteca de objetos: devolve o id. */
export function objetoDe(x) { if (!IDX) { IDX = { pt: {}, en: {}, fr: {} }; for (const [id, n] of Object.entries(OBJETOS)) for (const [l, i] of Object.entries(LG)) if (n[i]) IDX[l][junto(n[i])] ??= id; } return IDX[x.lg || 'pt'][junto(x.nu || x.w)] || null; }
/** Todas as palavras que já fazem sentido para este perfil: unidades começadas e de testes; se forem poucas, junta as das semanas que já passaram. */
export function paraJogar(p, disc) {
  const us = todasUnidades(p.ano, true).filter(u => !disc || u.disc === disc).map(u => ({ ...u, k: u.disc + '/' + u.id })), test = new Set(proximosTestes(p).flatMap(t => t.u.map(x => t.d + '/' + x))), vistas = us.filter(u => progresso(p, u.k).mexida || test.has(u.k)), s = Math.max(2, semana());
  let L = vistas; if (L.length < (disc ? 2 : 4)) L = [...new Set([...vistas, ...us.filter(u => u.semana <= s)])]; if (L.length < 2) L = us; return L.flatMap(u => daUnidade(p.ano, u.k));
}

/** Fase de um cartão: nada (nunca visto), 0 (ainda não) ou 1 a 5 (cada vez mais seguro). */
export const fase = (p, x) => p.cartas?.[x.chave]?.[x.w]?.[0];
export const sabidas = (p, chave) => daUnidade(p.ano, chave).filter(x => fase(p, x) > 0).length;
/** Guarda a resposta a um cartão. Dá 2 pontos da primeira vez em cada dia, quer se saiba quer não: conta o esforço. */
export function registaCarta(p, x, sabia) {
  const d = hoje(), o = ((p.cartas ||= {})[x.chave] ||= {}), a = o[x.w], nova = a?.[1] !== d;
  o[x.w] = [sabia ? (!nova && a[0] > 0 ? a[0] : Math.min(ESPERA.length, (a?.[0] || 0) + 1)) : 0, d]; const D = dia(p); D.k = (D.k || 0) + 1; if (nova) ganha(p, 2); else guarda(); return nova ? 2 : 0;
}
/** Cartões à espera de revisão, os mais atrasados primeiro. */
export function cartasDevidas(p, d = hoje()) {
  const r = []; for (const [chave, o] of Object.entries(p.cartas || {})) for (const x of daUnidade(p.ano, chave)) { const a = o[x.w]; if (!a) continue; const falta = a[0] ? dias(maisDias(a[1], ESPERA[a[0] - 1]), d) : dias(a[1], d) - 1; if (falta >= 0) r.push({ ...x, atraso: falta + (a[0] ? 0 : 3) }); }
  return r.sort((a, b) => b.atraso - a.atraso);
}

const limpa = s => s.trim().toLowerCase().replace(/['`´]/g, '’').replace(/\s+/g, ' ').replace(/\s*\/\s*/g, '/'), semAcentos = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/** Compara o que se escreveu com a palavra: 'certo', 'acento' (só falham acentos) ou 'mal'. Em francês o artigo pode faltar, mas não pode estar trocado. */
export function confereEscrita(x, dito) { const a = limpa(dito), f = [limpa(x.w), limpa(x.nu)]; return f.includes(a) ? 'certo' : f.some(y => semAcentos(y) === semAcentos(a)) ? 'acento' : 'mal'; }
/** Letras do que se escreveu, cada uma com «está certa?», pela maior sequência em comum com a palavra. */
export function letrasCertas(alvo, dito) {
  const a = [...alvo.toLowerCase()], b = [...dito.trim()], n = a.length, m = b.length, T = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = a[i] === b[j].toLowerCase() ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const r = []; let i = 0, j = 0; while (j < m) { if (i < n && a[i] === b[j].toLowerCase()) { r.push([b[j], true]); i++; j++; } else if (i < n && T[i + 1][j] > T[i][j + 1]) i++; else { r.push([b[j], false]); j++; } } return r;
}
