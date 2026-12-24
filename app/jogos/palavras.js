// O que os jogos de palavras partilham: as palavras do glossário e o botão para escolher a disciplina.
import { DISCIPLINAS } from '../../conteudo/plano.js';
import { h } from '../nucleo/util.js';
import { chip, folha } from '../ui/base.js';
export { daUnidade, paraJogar, LINGUA } from '../nucleo/palavras.js';

/** Botão para escolher a disciplina das palavras. */
export function escolheDisc(p, atual, muda) {
  const D = DISCIPLINAS(p.ano), nome = D.find(d => d.id === atual)?.nome || 'Todas as disciplinas';
  return h('div.linha', { style: 'justify-content:center' }, chip(nome, false, () => { folha('De que disciplina?', f => h('div.fichas-d', [null, ...D.map(d => d.id)].map(id => chip(id ? D.find(d => d.id === id).nome : 'Todas', id === atual, () => { f(); if (id !== atual) muda(id); })))); }, 'baixo'));
}
