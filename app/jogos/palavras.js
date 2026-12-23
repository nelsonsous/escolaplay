// Escolhe as palavras do glossário para os jogos e os cartões: primeiro as das unidades já começadas.
import W from '../../conteudo/palavras.js';
import { DISCIPLINAS, todasUnidades } from '../../conteudo/plano.js';
import { progresso, proximosTestes, semana } from '../nucleo/aprender.js';
import { lgDe } from '../nucleo/voz.js';
import { h } from '../nucleo/util.js';
import { chip, folha, ic } from '../ui/base.js';

const ART = /^(le |la |les |l’)/;
/** Palavras de uma unidade, prontas a usar: { w: palavra, c: pista, art: artigo francês, lg, disc, chave }. */
export const daUnidade = (ano, chave) => (W[`${ano}/${chave}`] || []).map(([w, c]) => { const disc = chave.split('/')[0], art = disc === 'fr' ? (w.match(ART) || [''])[0] : ''; return { w, c, art, nu: w.slice(art.length), lg: lgDe(disc), disc, chave }; });
/** Todas as palavras que já fazem sentido para este perfil: unidades começadas e de testes; se forem poucas, junta as das semanas que já passaram. */
export function paraJogar(p, disc) {
  const us = todasUnidades(p.ano).filter(u => !disc || u.disc === disc).map(u => ({ ...u, k: u.disc + '/' + u.id })), test = new Set(proximosTestes(p).flatMap(t => t.u.map(x => t.d + '/' + x))), vistas = us.filter(u => p.unid[u.k]?.licao || progresso(p, u.k).m > 0 || test.has(u.k)), s = Math.max(2, semana());
  let L = vistas; if (L.length < (disc ? 2 : 4)) L = [...new Set([...vistas, ...us.filter(u => u.semana <= s)])]; if (L.length < 2) L = us; return L.flatMap(u => daUnidade(p.ano, u.k));
}
/** Botão para escolher a disciplina das palavras. */
export function escolheDisc(p, atual, muda) {
  const D = DISCIPLINAS(p.ano), nome = D.find(d => d.id === atual)?.nome || 'Todas as disciplinas';
  return h('div.linha', { style: 'justify-content:center' }, chip(nome, false, () => { folha('De que disciplina?', f => h('div.fichas-d', [null, ...D.map(d => d.id)].map(id => chip(id ? D.find(d => d.id === id).nome : 'Todas', id === atual, () => { f(); if (id !== atual) muda(id); })))); }, 'baixo'));
}
export const LINGUA = { en: 'Em inglês', fr: 'Em francês' };
