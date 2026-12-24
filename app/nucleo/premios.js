// Prémios combinados com a família. Contam o esforço (missões, dias, estrelas), nunca notas nem respostas certas.
// p.premios = [{ id, m: quando se mexeu, nome, t: 'missoes', n: 10, de: valor ao começar, ganho?: dia, dado?: dia, x?: apagado }]
import { hoje, avisa } from './util.js';
import { guarda } from './estado.js';
import { totalEstrelas } from './aprender.js';

export const MEDIDAS = {
  missoes: { um: 'missão do dia', varios: 'missões do dia', i: 'raio', pad: 10, v: p => Object.values(p.dias).filter(d => d.m).length },
  dias: { um: 'dia de estudo', varios: 'dias de estudo', i: 'calendario', pad: 10, v: p => Object.values(p.dias).filter(d => (d.c || 0) + (d.e || 0) + (d.r || 0) + (d.k || 0) > 0).length },
  estrelas: { um: 'estrela', varios: 'estrelas', i: 'estrela', pad: 12, v: totalEstrelas },
};
/** Quanto já se andou desde que o prémio foi combinado. */
export const andou = (p, x) => x.ganho ? x.n : Math.max(0, Math.min(x.n, MEDIDAS[x.t].v(p) - x.de));
export const premios = p => (p.premios || []).filter(x => !x.x);
export function combina(p, { nome, t, n }) { const x = { id: Date.now().toString(36), m: Date.now(), nome, t, n, de: MEDIDAS[t].v(p) }; (p.premios ||= []).push(x); guarda(); return x; }
/** Vê se algum prémio acabou de ser ganho e avisa a interface. */
export function vePremios(p) {
  const g = premios(p).filter(x => !x.ganho && andou(p, x) >= x.n); if (!g.length) return g; for (const x of g) { x.ganho = hoje(); x.m = Date.now(); } guarda(); avisa('premio', g); return g;
}
