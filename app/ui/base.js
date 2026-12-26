// Peças de interface usadas em todos os ecrãs.
import { h, calmo, md, num } from '../nucleo/util.js';
import { som } from '../nucleo/som.js';
import { cala, leElementos } from '../nucleo/voz.js';
import { ico } from './icones.js';

export const ic = (n, c) => { const t = document.createElement('template'); t.innerHTML = ico(n, c); return t.content.firstChild; };
export const img = (src, alt = '', op = {}) => h('img', { src, alt, loading: 'lazy', decoding: 'async', draggable: 'false', ...op });
export const pip = (pose = 'ola', cls = 'pip') => h('img.' + cls, { src: `media/personagens/pip-${pose}.webp`, alt: '', draggable: 'false' });
export const avatar = (nome, cls = 'av') => h('span.' + cls, img(`media/personagens/${nome}.webp`));
export const vai = r => { location.hash = '#/' + r; };

export const btn = (texto, clique, { i, cls = '', depois } = {}) => h('button.btn' + (cls ? '.' + cls.split(' ').join('.') : ''), { type: 'button', onclick: e => { som('toque'); clique?.(e); } }, i && !depois ? ic(i) : null, h('span', { html: md(texto) }), i && depois ? ic(i) : null);
export const redondo = (i, rotulo, clique, cls = '') => h('button.ic' + (cls ? '.' + cls : ''), { type: 'button', 'aria-label': rotulo, onclick: e => { som('toque'); clique?.(e); } }, ic(i));
export const chip = (texto, on, clique, i) => h('button.chip' + (on ? '.on' : ''), { type: 'button', 'aria-pressed': String(!!on), onclick: e => { som('toque'); clique(e); } }, i ? ic(i) : null, texto);
export const barra = f => h('div.bar', { role: 'progressbar', 'aria-valuenow': Math.round(f * 100), 'aria-valuemin': 0, 'aria-valuemax': 100, style: { '--f': Math.max(0, Math.min(1, f)) } }, h('i'));
export const estrelas = (n, de = 4) => h('span.estr', { role: 'img', 'aria-label': `${n} de ${de} estrelas` }, Array.from({ length: de }, (_, i) => ic('estrela', i < n ? 'on' : '')));

/** Barra de topo. voltar: função, rota ('mapa') ou nada. */
export function topo({ voltar, titulo, i, direita } = {}) {
  return h('header.topo', voltar ? redondo(i || 'voltar', i === 'fechar' ? 'Fechar' : 'Voltar', typeof voltar === 'function' ? voltar : () => vai(voltar)) : null, h('div.tit', titulo || ''), direita || null);
}
/** Botão que lê um bocado do ecrã, com as palavras a acender. Segundo toque: cala. */
export function ouve(quais, rotulo = 'Ouvir') {
  const b = h('button.ouve', { type: 'button', 'aria-label': rotulo, onclick: () => { if (b.classList.contains('a-falar')) return cala(); leElementos(typeof quais === 'function' ? quais() : quais, b); } }, ic('ouvir')); return b;
}

/** Folha que sobe de baixo (no iPad, ao centro). Fecha a tocar fora. */
export function folha(titulo, corpo, { fechavel = true, aoFechar } = {}) {
  const d = h('dialog.folha', { 'aria-label': titulo }), fecha = v => { d.returnValue = v ?? ''; d.close(); };
  d.append(h('div.pega', h('h2', titulo), fechavel ? redondo('fechar', 'Fechar', () => fecha(), 'liso') : null), h('div.corpo', typeof corpo === 'function' ? corpo(fecha) : corpo));
  d.addEventListener('cancel', e => fechavel || e.preventDefault()); d.addEventListener('click', e => { if (fechavel && e.target === d) fecha(); });
  const fim = new Promise(r => d.addEventListener('close', () => { cala(); d.remove(); aoFechar?.(); r(d.returnValue); })); document.body.append(d); d.showModal(); document.activeElement?.blur?.();
  return { el: d, fecha, fim };
}
export const confirma = (titulo, texto, sim = 'Sim', nao = 'Não', { mau } = {}) => folha(titulo, f => [h('p.sec', { style: 'white-space:pre-line', html: md(texto) }), h('div.linha', { style: 'margin-top:20px' }, btn(nao, () => f('nao'), { cls: 'claro cresce' }), btn(sim, () => f('sim'), { cls: 'cresce' }))]).fim.then(v => v === 'sim');

let tt = 0;
export function toast(texto, i = 'certo', ms = 2600) {
  document.querySelector('.toast')?.remove(); clearTimeout(tt); const t = h('div.toast', { role: 'status' }, i ? ic(i) : null, h('span', { html: md(texto) })); document.body.append(t); tt = setTimeout(() => t.remove(), ms); return t;
}

/** Chuva de confetes. n: quantidade; y: altura de partida (0 em cima, 1 em baixo). */
export function confetes(n = 90, y = .38) {
  if (calmo()) return; document.querySelector('#confetes')?.remove(); const c = h('canvas', { id: 'confetes' }), R = Math.min(2, devicePixelRatio || 1), W = innerWidth, A = innerHeight; c.width = W * R; c.height = A * R; document.body.append(c);
  const x = c.getContext('2d'), cor = ['#FF5D5D', '#FFC93C', '#2BBF78', '#3D7BFF', '#8A5CF6', '#F0569E', '#12B5B0'], P = Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (Math.random() - .5) * 2.3, v = 7 + Math.random() * 11; return { x: W / 2 + (Math.random() - .5) * 80, y: A * y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 7, vr: (Math.random() - .5) * .36, t: 6 + Math.random() * 8, c: cor[i % 7], f: i % 3 }; });
  let q = 0; x.scale(R, R); (function anda() {
    x.clearRect(0, 0, W, A); let vivos = 0; for (const p of P) { p.vy += .27; p.vx *= .985; p.vy *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr; if (p.y > A + 20) continue; vivos++; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.scale(1, Math.abs(Math.cos(p.r * 2)) * .8 + .2); x.fillStyle = p.c; if (p.f === 0) x.fillRect(-p.t / 2, -p.t / 3, p.t, p.t * .66); else if (p.f === 1) { x.beginPath(); x.arc(0, 0, p.t / 2.4, 0, 7); x.fill(); } else { x.beginPath(); x.moveTo(0, -p.t / 2); x.lineTo(p.t / 2, p.t / 2); x.lineTo(-p.t / 2, p.t / 2); x.fill(); } x.restore(); }
    if (vivos && q++ < 260) requestAnimationFrame(anda); else c.remove();
  })();
}
export const pct = n => `${num(Math.round(n))} %`;
/** Sorteia uma frase sem repetir a anterior. */
const ult = {}; export const frase = (k, l) => { let i; do i = Math.floor(Math.random() * l.length); while (l.length > 1 && i === ult[k]); ult[k] = i; return l[i]; };
