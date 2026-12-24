// Gráfico pequeno que se atualiza ao vivo (laboratórios). Cores em variáveis --k1…--k6; textos sempre na cor da tinta.
import { h, num } from '../nucleo/util.js';
const N = 'http://www.w3.org/2000/svg', s = (t, a = {}, tx) => { const e = document.createElementNS(N, t); for (const k in a) e.setAttribute(k, a[k]); if (tx != null) e.textContent = tx; return e; };
const cor = c => /^k\d$/.test(c) ? `var(--${c})` : c;
/**
 * grafico({ x:[min,max,'rótulo',passo], y:[min,max,'rótulo',passo], alt, fmtX, fmtY })
 * → { el, linha(id,pts,cor,{larg,trac,area}), barras(id,[[x,valor,cor?]…],largura,cor), ponto(id,x,y,cor,texto), nota(id,x,y,texto), guia(id,{x|y},texto), tira(id), eixos({x,y}) }
 */
export function grafico({ x, y, alt = 150, larg = 340, fmtX = num, fmtY = num }) {
  const M = { e: 40, d: 12, c: y[2] ? 20 : 10, b: x[2] ? 34 : 22 }, g = s('svg', { viewBox: `0 0 ${larg} ${alt}`, class: 'graf', role: 'img' }), fundo = s('g'), cam = s('g'), X = v => M.e + (v - x[0]) / (x[1] - x[0]) * (larg - M.e - M.d), Y = v => alt - M.b - (v - y[0]) / (y[1] - y[0]) * (alt - M.c - M.b), T = {}; g.append(fundo, cam);
  const passos = (a, n) => { const p = a[3] || (() => { const b = (a[1] - a[0]) / n, e = 10 ** Math.floor(Math.log10(b)), m = b / e; return (m > 5 ? 10 : m > 2 ? 5 : m > 1 ? 2 : 1) * e; })(), l = []; for (let v = Math.ceil(a[0] / p) * p; v <= a[1] + p * 1e-6; v += p) l.push(+v.toFixed(6)); return l; };
  function base() {
    fundo.replaceChildren(); for (const v of passos(y, 4)) { fundo.append(s('line', { x1: M.e, x2: larg - M.d, y1: Y(v), y2: Y(v), class: v === 0 ? 'gz' : 'gg' }), s('text', { x: M.e - 6, y: Y(v) + 4, 'text-anchor': 'end' }, fmtY(v))); }
    for (const v of passos(x, 6)) fundo.append(s('text', { x: X(v), y: alt - M.b + 15, 'text-anchor': 'middle' }, fmtX(v))); fundo.append(s('line', { x1: M.e, x2: M.e, y1: M.c, y2: alt - M.b, class: 'ge' }), s('line', { x1: M.e, x2: larg - M.d, y1: alt - M.b, y2: alt - M.b, class: 'ge' }));
    if (y[2]) fundo.append(s('text', { x: 2, y: 11, class: 'gr' }, y[2])); if (x[2]) fundo.append(s('text', { x: larg - M.d, y: alt - 3, 'text-anchor': 'end', class: 'gr' }, x[2]));
  }
  const poe = (id, ...f) => { T[id]?.remove(); const c = s('g'); c.append(...f); cam.append(c); T[id] = c; };
  base();
  return {
    el: h('div.graf-c', g), svg: g, X, Y,
    linha(id, pts, c = 'k1', { larg: w = 2.5, trac, area } = {}) { if (!pts.length) return this.tira(id); const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(''), l = [s('path', { d, fill: 'none', stroke: cor(c), 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...(trac ? { 'stroke-dasharray': '5 5' } : {}) })]; if (area) l.unshift(s('path', { d: `${d}L${X(pts.at(-1)[0])} ${Y(Math.max(0, y[0]))}L${X(pts[0][0])} ${Y(Math.max(0, y[0]))}Z`, fill: cor(c), opacity: .16 })); poe(id, ...l); },
    barras(id, L, w = .7, c = 'k1') { const z = Y(Math.max(0, y[0])), W = Math.min(26, (X(w) - X(0))); poe(id, ...L.map(([a, v, q]) => { const t = Y(v), a1 = Math.abs(z - t); return s('path', { d: a1 < 1 ? `M${X(a) - W / 2} ${z}h${W}v-1h-${W}z` : (r => `M${X(a) - W / 2} ${z}V${t + r}q0 ${-r} ${r} ${-r}h${W - 2 * r}q${r} 0 ${r} ${r}V${z}z`)(Math.min(4, W / 2, a1)), fill: cor(q || c) }); })); },
    ponto(id, a, b, c = 'k2', t) { const l = [s('circle', { cx: X(a), cy: Y(b), r: 5.5, fill: cor(c), stroke: '#fff', 'stroke-width': 2 })]; if (t) l.push(s('text', { x: X(a) + (X(a) > larg * .72 ? -9 : 9), y: Y(b) - 8, 'text-anchor': X(a) > larg * .72 ? 'end' : 'start', class: 'gn' }, t)); poe(id, ...l); },
    nota(id, a, b, t, al = 'middle') { poe(id, s('text', { x: X(a), y: Y(b), 'text-anchor': al, class: 'gn' }, t)); },
    guia(id, o, t) { const v = o.x != null, p = v ? X(o.x) : Y(o.y), l = [s('line', v ? { x1: p, x2: p, y1: M.c, y2: alt - M.b, class: 'gu' } : { x1: M.e, x2: larg - M.d, y1: p, y2: p, class: 'gu' })]; if (t) l.push(s('text', v ? { x: p + 5, y: M.c + 10, class: 'gn' } : o.esq ? { x: M.e + 6, y: p - 5, class: 'gn' } : { x: larg - M.d, y: p - 5, 'text-anchor': 'end', class: 'gn' }, t)); poe(id, ...l); },
    tira(id) { T[id]?.remove(); delete T[id]; }, eixos(o) { if (o.x) x = [...o.x]; if (o.y) y = [...o.y]; base(); },
  };
}
