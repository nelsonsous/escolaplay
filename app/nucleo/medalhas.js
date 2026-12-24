// Medalhas: poucas, com sentido, e nunca se perdem.
import { hoje, avisa } from './util.js';
import { guarda } from './estado.js';
import { totalEstrelas, porDisciplina } from './aprender.js';
import { vePremios } from './premios.js';

const certas = p => Object.values(p.dias).reduce((s, d) => s + (d.c || 0), 0), missoes = p => Object.values(p.dias).filter(d => d.m).length, contaU = (p, f) => Object.values(p.unid).filter(f).length;
export const MEDALHAS = [
  { id: 'primeira', nome: 'Primeiro passo', como: 'Acaba a primeira lição', de: 1, v: p => contaU(p, u => u.lic) },
  { id: 'missao', nome: 'Missão cumprida', como: 'Cumpre uma missão do dia', de: 1, v: missoes },
  { id: 'missoes', nome: 'Dez missões', como: 'Cumpre 10 missões do dia', de: 10, v: missoes },
  { id: 'sequencia', nome: 'Cinco dias', como: 'Estuda 5 dias seguidos', de: 5, v: p => p.seq.melhor },
  { id: 'sequencia15', nome: 'Quinze dias', como: 'Estuda 15 dias seguidos', de: 15, v: p => p.seq.melhor },
  { id: 'estrelas', nome: 'Dez estrelas', como: 'Junta 10 estrelas', de: 10, v: totalEstrelas },
  { id: 'constelacao', nome: 'Constelação', como: 'Junta 50 estrelas', de: 50, v: totalEstrelas },
  { id: 'cem', nome: 'Cem certas', como: 'Acerta 100 perguntas à primeira', de: 100, v: certas },
  { id: 'quinhentas', nome: 'Quinhentas certas', como: 'Acerta 500 perguntas à primeira', de: 500, v: certas },
  { id: 'prova', nome: 'Prova perfeita', como: 'Acerta tudo numa prova', de: 1, v: p => contaU(p, u => u.prova === 100) },
  { id: 'curiosa', nome: 'Exploração 3D', como: 'Completa 5 laboratórios', de: 5, v: p => contaU(p, u => u.lab?.length) },
  { id: 'cinema', nome: 'Sessão de cinema', como: 'Vê 5 vídeos até ao fim', de: 5, v: p => contaU(p, u => u.vid) },
  { id: 'contas', nome: 'Contas de cabeça', como: 'Acerta 100 contas', de: 100, v: p => Object.values(p.contas).reduce((s, c) => s + c[0], 0) },
  { id: 'teimosia', nome: 'Volta por cima', como: 'Resolve 20 perguntas que tinhas errado', de: 20, v: p => p.voltas || 0 },
  { id: 'caderno', nome: 'Caderno cheio', como: 'Resolve 50 perguntas no caderno', de: 50, v: p => Object.values(p.unid).reduce((s, u) => s + Object.keys(u.cad || {}).length, 0) },
  { id: 'escrita', nome: 'Pena de ouro', como: 'Escreve 3 textos', de: 3, v: p => p.escrita.length },
  { id: 'arcoiris', nome: 'Arco-íris', como: 'Ganha uma estrela em cada disciplina', de: 0, v: p => porDisciplina(p).filter(d => d.estrelas).length },
];
const alvo = (m, p) => m.de || porDisciplina(p).length;
export const estadoMedalha = (m, p) => ({ ...m, de: alvo(m, p), tem: Math.min(alvo(m, p), m.v(p)), dia: p.medalhas[m.id] });
/** Dá as medalhas novas e avisa a interface. */
export function premeia(p) {
  vePremios(p);
  const novas = MEDALHAS.filter(m => !p.medalhas[m.id] && m.v(p) >= alvo(m, p)); if (!novas.length) return []; for (const m of novas) p.medalhas[m.id] = hoje(); guarda(); avisa('medalha', novas); return novas;
}
