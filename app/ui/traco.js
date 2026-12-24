// Traço comum aos desenhos em SVG: texto, retângulos, linhas, círculos, arcos e setas. Funções puras que devolvem texto.
import { esc } from '../nucleo/util.js';

export const K = i => `var(--k${(i % 6) + 1})`, f1 = x => Math.round(x * 10) / 10;
export const T = (x, y, s, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${o.a || 'middle'}" font-size="${o.s || 14}" font-weight="${o.w || 600}" fill="${o.c || 'var(--vt)'}"${o.x || ''}>${esc(s)}</text>`;
export const R = (x, y, w, a, r, c, o = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(a)}" rx="${r}" fill="${c}" ${o}/>`;
export const L = (x1, y1, x2, y2, c = 'var(--vt)', w = 2, o = '') => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${o}/>`;
export const P = (d, fill = 'none', st = '', w = 2, o = '') => `<path d="${d}" fill="${fill}" ${st ? `stroke="${st}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : ''} ${o}/>`;
export const C = (x, y, r, c, o = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${c}" ${o}/>`;
export const svg = (w, a, corpo, alt, max = w * 1.4) => `<svg class="vis" viewBox="0 0 ${f1(w)} ${f1(a)}" role="img" aria-label="${esc(alt)}" style="max-width:${Math.round(max)}px">${corpo}</svg>`;
export const pol = (cx, cy, r, g) => [cx + r * Math.cos(g * Math.PI / 180), cy - r * Math.sin(g * Math.PI / 180)];
export const arco = (cx, cy, r, a, b) => { const p = pol(cx, cy, r, a), q = pol(cx, cy, r, b); return `M${f1(p[0])} ${f1(p[1])}A${r} ${r} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 0 : 1} ${f1(q[0])} ${f1(q[1])}`; };
export const setor = (cx, cy, r, a, b) => { const p = pol(cx, cy, r, a), q = pol(cx, cy, r, b); return `M${cx} ${cy}L${f1(p[0])} ${f1(p[1])}A${r} ${r} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 0 : 1} ${f1(q[0])} ${f1(q[1])}Z`; };

/** Seta de (x1, y1) a (x2, y2); curva desvia o meio para o lado (px). */
export const seta = (x1, y1, x2, y2, c = 'var(--vt)', w = 3, curva = 0, o = '') => {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, d = Math.hypot(x2 - x1, y2 - y1) || 1, qx = mx - (y2 - y1) / d * curva, qy = my + (x2 - x1) / d * curva, a = Math.atan2(y2 - (curva ? qy : y1), x2 - (curva ? qx : x1)), k = 4 + w * 2, bx = x2 - Math.cos(a) * k * .7, by = y2 - Math.sin(a) * k * .7;
  return P(curva ? `M${f1(x1)} ${f1(y1)}Q${f1(qx)} ${f1(qy)} ${f1(bx)} ${f1(by)}` : `M${f1(x1)} ${f1(y1)}L${f1(bx)} ${f1(by)}`, 'none', c, w, o) + P(`M${f1(x2)} ${f1(y2)}L${f1(x2 - Math.cos(a - .5) * k)} ${f1(y2 - Math.sin(a - .5) * k)}L${f1(x2 - Math.cos(a + .5) * k)} ${f1(y2 - Math.sin(a + .5) * k)}Z`, c, c, 1.5);
};
/** Parte um texto em linhas com cerca de n letras. */
export function quebra(t, n) { const l = ['']; for (const p of String(t).split(' ')) { if ((l.at(-1) + ' ' + p).trim().length > n && l.at(-1)) l.push(p); else l[l.length - 1] = (l.at(-1) + ' ' + p).trim(); } return l; }
/** Texto em várias linhas, centrado em altura. */
export const TT = (x, y, t, n, o = {}) => { const l = quebra(t, n), e = (o.s || 14) * 1.2; return l.map((s, i) => T(x, y + (i - (l.length - 1) / 2) * e + (o.s || 14) * .35, s, o)).join(''); };
/** Vai haver nomes, letras, «?» ou pontos por cima do desenho? (chama-se depois de v.nomes ??= …; sem op, conta que sim) */
/** Quais as partes que levam rótulo: true (todas) ou a lista das chaves. */
export const rotuladas = (v, op) => { if (!op || op.toca || v.letras === true || v.nomes === true) return true; const n = Array.isArray(v.nomes) ? v.nomes : v.nomes ?? op.licao ? true : []; return n === true ? true : [...n, ...(Array.isArray(op.vagas) ? op.vagas : []), ...[v.alvo ?? []].flat(), ...(Array.isArray(v.letras) ? v.letras : Object.keys(v.letras || {}))]; };
export const rotulada = (v, op) => !op || !!(op.toca || op.vagas || v.letras || [v.alvo ?? []].flat().length || (Array.isArray(v.nomes) ? v.nomes.length : v.nomes ?? op.licao));
const MISTURA = typeof CSS === 'undefined' || CSS.supports('color', 'color-mix(in oklab, red, blue)');
/** Uma cor da paleta com branco ou com preto. O iOS 15 não sabe misturar cores: aí faz-se a conta. */
function mistura(i, q, com) {
  const k = `--k${(i % 6) + 1}`; if (MISTURA) return `color-mix(in oklab, var(${k}) ${q}%, ${com})`;
  const c = getComputedStyle(document.documentElement).getPropertyValue(k).trim(), b = com === 'white' ? 255 : 0; return '#' + [1, 3, 5].map(j => Math.round((parseInt(c.slice(j, j + 2), 16) * q + b * (100 - q)) / 100).toString(16).padStart(2, '0')).join('');
}
export const clara = (i, q = 18) => mistura(i, q, 'white'), escura = (i, q = 78) => mistura(i, q, 'black');
