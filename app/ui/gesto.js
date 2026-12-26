// A mão que mostra onde e como se responde. Passa por todos os sítios possíveis, ou só pelo meio deles: nunca aponta para a resposta certa.
import { h, calmo } from '../nucleo/util.js';
import { ic } from './base.js';

const meio = (e, x = .5, y = .5) => { const r = e.getBoundingClientRect(); return [r.left + r.width * x, r.top + r.height * y]; };
/** O meio de um conjunto de peças. */
const centro = l => { const R = l.map(e => e.getBoundingClientRect()).filter(r => r.width); return R.length ? [(Math.min(...R.map(r => r.left)) + Math.max(...R.map(r => r.right))) / 2, (Math.min(...R.map(r => r.top)) + Math.max(...R.map(r => r.bottom))) / 2] : null; };
const opcoes = q => q('.op:not(:disabled)').map(b => meio(b, .82, .6)), POR = {
  mc: opcoes, multi: opcoes, vf: opcoes, num: q => [centro(q('.tecla')), ...q('.visor').map(e => meio(e))], escreve: q => q('.escr').map(e => meio(e, .3)), lacunas: q => [centro(q('.fichas .ficha')), ...q('.vaga.alvo').map(e => meio(e))], legenda: q => [centro(q('.fichas .ficha')), ...q('.fg-v.alvo').map(e => meio(e))],
  ordena: q => [centro(q('.fichas .ficha')), centro(q('.ord'))], pares: q => [centro(q('.esq:not(:disabled)')), centro(q('.drt:not(:disabled)'))], grupos: q => [centro(q('.ficha.sel')), ...q('.caixa').map(e => meio(e))], pinta: q => q('svg:not(.ico)').map(e => meio(e)), reta: q => q('svg:not(.ico)').flatMap(e => [meio(e, .1, .5), meio(e, .5, .5), meio(e, .9, .5)]),
  relogio: q => q('.mexe.rl').flatMap(e => [0, 25, 50, 75, 50, 25].map(g => meio(e, .5 + .27 * Math.sin(g * Math.PI / 180), .5 - .27 * Math.cos(g * Math.PI / 180)))), toca: q => q('.fg-p').map(e => meio(e)),
};
let mao = null; const tira = () => { mao?.remove(); mao = null; removeEventListener('pointerdown', tira, true); };
/** Mostra o gesto na zona de resposta que está à vista. Desaparece sozinha, ou ao primeiro toque. */
export function gesto(rol, el, tipo) {
  tira(); if (calmo()) return false; const R = rol.getBoundingClientRect(), T = (POR[tipo]?.(s => [...el.querySelectorAll(s)].filter(e => e.getBoundingClientRect().width)) || []).filter(p => p && p[1] > R.top + 8 && p[1] < R.bottom - 8); if (!T.length) return false;
  const P = T.length > 6 ? T.filter((_, i) => i % Math.ceil(T.length / 6) === 0) : T.length === 1 ? [T[0], T[0]] : T, arrasta = tipo === 'relogio' || tipo === 'reta', em = ([x, y], s) => `translate(${Math.round(x)}px,${Math.round(y)}px) scale(${s})`;
  const K = arrasta ? P.map(p => ({ transform: em(p, .86), opacity: 1 })) : P.flatMap(p => [{ transform: em(p, 1), opacity: 1 }, { transform: em(p, .78), opacity: 1 }, { transform: em(p, 1), opacity: 1 }]);
  mao = h('div.gesto', { 'aria-hidden': 'true' }, ic('dedo')); document.body.append(mao); const a = mao.animate([{ ...K[0], opacity: 0 }, ...K, { ...K[K.length - 1], opacity: 0 }], { duration: Math.min(620 * (P.length + 1), 3800), easing: 'ease-in-out' }), esta = mao;
  a.onfinish = () => { if (mao === esta) tira(); }; setTimeout(() => mao === esta && addEventListener('pointerdown', tira, true)); return true;
}
export { tira as tiraGesto };
