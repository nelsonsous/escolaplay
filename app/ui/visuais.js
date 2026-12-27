// Desenhos didáticos em SVG (e alguns em HTML). visual({v:'matriz', l:3, c:4}) devolve um elemento.
// Regra: mostram a situação, nunca a resposta. Só nas lições ({licao:true}) levam os valores escritos.
import { md, num, h } from '../nucleo/util.js';
import { K, f1, T, R, L, P, C, svg, pol, arco, setor, quebra, clara, escura } from './traco.js';
import { ehFigura, figura, semVazio } from './figura.js';
import { DOCS } from './documentos.js';
import { simbolo } from './simbolos.js';

const HALO = ' stroke="var(--fundo-vis,#fff)" stroke-width="4" paint-order="stroke"';

const LADO = '<defs><linearGradient id="lado"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".38" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0B1A3A" stop-opacity=".42"/></linearGradient></defs>';
const mdc = (a, b) => b ? mdc(b, a % b) : a;
/** Marcas redondas para um eixo; se der, caem em cima dos dados para se poderem ler. */
function marcas(min, max, dados = [], quantas = 6) {
  const int = dados.every(Number.isInteger), g = int && dados.length ? dados.reduce((a, b) => mdc(Math.abs(a), Math.abs(b)), 0) : 0, amp = max - min || 1;
  let p = g && amp / g <= quantas + 2 ? g : [1, 2, 2.5, 5, 10].map(k => k * 10 ** Math.floor(Math.log10(amp / quantas))).find(k => amp / k <= quantas) || amp / quantas; if (int && p < 1) p = 1;
  const a = Math.floor(min / p + 1e-9) * p, b = Math.ceil(max / p - 1e-9) * p, l = []; for (let x = a; x <= b + p / 1e6; x += p) l.push(Math.round(x * 1e6) / 1e6); return l;
}

const D = {
  /** por: 'colunas' realça as colunas em vez das filas; vazia: lugares ainda por encher. */
  matriz({ l, c, corte, por, vazia }) {
    const extra = corte ? .6 : 0, q = Math.min(36, 300 / (c + extra), 236 / l), w = q * (c + extra) + 12, a = q * l + 12; let s = '';
    if (por === 'colunas') for (let j = 0; j < c; j++) s += R(6 + j * q + 1 + (corte && j >= corte ? q * extra : 0), 2, q - 2, a - 4, 8, 'var(--vf)');
    for (let i = 0; i < l; i++) { if (por !== 'colunas') s += R(2, 6 + i * q + 1, w - 4, q - 2, 8, 'var(--vf)'); for (let j = 0; j < c; j++) { const d = corte && j >= corte, x = 6 + j * q + (d ? q * extra : 0); s += vazia ? R(x + q * .16, 6 + i * q + q * .16, q * .68, q * .68, q * .2, '#fff', `stroke="${K(0)}" stroke-width="1.8" stroke-dasharray="4 3"`) : R(x + q * .12, 6 + i * q + q * .12, q * .76, q * .76, q * .22, d ? K(1) : K(0)) + R(x + q * .22, 6 + i * q + q * .2, q * .3, q * .12, q * .06, '#fff', 'opacity=".45"'); } }
    return svg(w, a, s, por === 'colunas' ? `${c} colunas com ${l} em cada uma` : `${l} filas com ${c} em cada uma`, w * 1.25);
  },
  /** n: o número; ou pecas: [cubos, placas, barras, unidades], para mostrar por exemplo 12 placas por trocar. */
  mab({ n, pecas }) {
    const [m, c, d, u] = pecas || [Math.floor(n / 1000), Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10]; let x = 0, y = 4, s = '', mx = 0; const LIM = 356, junto = w => { if (x && w <= LIM && x + w > LIM) { x = 0; y += 60; } }; // cada ordem fica toda na mesma fila, se couber
    const poe = (w, f) => { if (x + w > LIM) { x = 0; y += 60; } s += f(x, y); x += w; mx = Math.max(mx, x); }, grelha = (px, py, t, cor) => { let g = R(px, py, t, t, 3, cor); for (let i = 1; i < 10; i++) g += `<path d="M${f1(px + i * t / 10)} ${py}v${t}M${px} ${f1(py + i * t / 10)}h${t}" stroke="#fff" stroke-width=".7" opacity=".6"/>`; return g; };
    for (let i = 0; i < m; i++) poe(60, (a, b) => P(`M${a} ${b + 12}l10 -10h42l-10 10z`, clara(2, 72)) + P(`M${a + 42} ${b + 12}l10 -10v42l-10 10z`, escura(2, 78)) + grelha(a, b + 12, 42, K(2))); if (m) x += 10;
    junto(48 * c); for (let i = 0; i < c; i++) poe(48, (a, b) => grelha(a, b + 12, 42, K(0))); if (c) x += 10;
    junto(10 * d); for (let i = 0; i < d; i++) poe(10, (a, b) => { let g = R(a, b + 12, 7, 42, 2, K(1)); for (let k = 1; k < 10; k++) g += `<path d="M${a} ${f1(b + 12 + k * 4.2)}h7" stroke="#fff" stroke-width=".8" opacity=".7"/>`; return g; }); if (d) x += 10;
    junto(11 * Math.ceil(u / 5)); for (let i = 0; i < u; i++) { const col = Math.floor(i / 5), lin = i % 5; if (!lin && i) x += 11; if (x + 12 > LIM) { x = 0; y += 60; } s += R(x, y + 46 - lin * 8.6, 7.5, 7.5, 2, K(3)); mx = Math.max(mx, x + 9); }
    return svg(Math.max(mx, 60), y + 58, s, `Blocos: ${m} milhares, ${c} centenas, ${d} dezenas e ${u} unidades`, Math.max(mx, 60) * 1.45);
  },
  /** larguras: [2, 1, 1] desenha partes que não são iguais (só em barra). */
  fracao({ forma, partes, pintadas, larguras }) {
    if (larguras) { const S = larguras.reduce((t, v) => t + v, 0); let x = 6; return svg(312, 66, larguras.map((q, i) => { const w = q / S * 300, r = R(x + 1.2, 6, w - 2.4, 54, 7, i < pintadas ? K(1) : 'var(--vf)'); x += w; return r; }).join(''), `Barra com ${larguras.length} partes que não são todas iguais, ${pintadas} ${pintadas === 1 ? 'pintada' : 'pintadas'}`); }
    if (forma === 'barra') return svg(312, 66, Array.from({ length: partes }, (_, i) => R(6 + i * 300 / partes + 1.2, 6, 300 / partes - 2.4, 54, 7, i < pintadas ? K(1) : 'var(--vf)')).join(''), `Barra com ${partes} partes iguais, ${pintadas} pintadas`);
    return svg(200, 200, pizza(100, 100, 92, partes, pintadas), `Círculo com ${partes} partes iguais, ${pintadas} pintadas`, 230);
  },
  fracoes({ forma, lista }, { licao }) {
    if (forma === 'barra') { const a = 50; return svg(340, lista.length * a + 4, lista.map(([p, t], i) => T(12, i * a + 30, licao ? '' : 'ABCDE'[i], { s: 17, w: 800 }) + (licao ? T(12, i * a + 23, p, { s: 15, w: 800 }) + L(4, i * a + 27, 20, i * a + 27, 'var(--vt)', 1.6) + T(12, i * a + 41, t, { s: 15, w: 800 }) : '') + Array.from({ length: t }, (_, k) => R(32 + k * 300 / t + 1.2, i * a + 6, 300 / t - 2.4, 38, 6, k < p ? K(i) : 'var(--vf)')).join('')).join(''), lista.map(([p, t], i) => `Barra ${'ABCDE'[i]}: ${p} de ${t} partes`).join('. ')); }
    const w = 120; return svg(lista.length * w, 140, lista.map(([p, t], i) => pizza(i * w + w / 2, 56, 50, t, p, K(i)) + T(i * w + w / 2, 130, licao ? `${p}/${t}` : 'ABCDE'[i], { s: 16, w: 800 })).join(''), lista.map(([p, t], i) => `Círculo ${'ABCDE'[i]}: ${p} de ${t} partes`).join('. '));
  },
  reta({ min, max, passo, marcas: ms = [], salto }, { licao }) {
    const W = 340, x = v => 20 + (v - min) / (max - min) * 300, n = Math.round((max - min) / passo), larg = Math.max(...[min, max].map(v => num(v).length)) * 7.5 + 8, cada = Math.max(1, Math.ceil(n / Math.floor(300 / larg))); let s = L(8, 60, W - 8, 60, 'var(--vt)', 2.5) + P(`M${W - 14} 54l8 6l-8 6`, 'none', 'var(--vt)', 2.5);
    for (let i = 0; i <= n; i++) { const v = Math.round((min + i * passo) * 1e6) / 1e6, g = i % cada === 0; s += L(x(v), g ? 51 : 54, x(v), g ? 69 : 66, 'var(--vt)', g ? 2 : 1.4); if (g) s += T(x(v), 86, num(v), { s: 13, w: v === 0 && min < 0 ? 800 : 600 }); }
    for (const v of ms) s += P(`M${f1(x(v))} 50c-4 -9 -11 -13 -11 -22a11 11 0 0 1 22 0c0 9 -7 13 -11 22z`, K(1)) + (licao ? '' : T(x(v), 33, '?', { s: 14, w: 800, c: '#fff' })) + (licao ? T(x(v), 13, num(v), { s: 13, w: 800 }) + C(x(v), 28, 4, '#fff') : '');
    if (salto) { const [a, b] = salto.map(x), h = Math.min(30, Math.max(15, (b - a) * .4)); s += P(`M${f1(a)} 50Q${f1((a + b) / 2)} ${f1(50 - 2 * h)} ${f1(b)} 50`, 'none', K(1), 3.5) + P(`M${f1(b - 8)} ${f1(50 - 9 * h / 30)}L${f1(b)} 50l${b - a < 40 ? '2 -10' : '-1 -11'}`, 'none', K(1), 3.5) + T((a + b) / 2, 44 - h, '?', { s: 17, w: 800, c: K(1) }) + C(a, 60, 6.5, K(1)) + C(b, 60, 6.5, K(1)) + T(a - 6, 45, num(salto[0]), { s: 15, w: 800, a: 'end' }); }
    return svg(W, 94, s, `Reta numérica de ${num(min)} a ${num(max)}, de ${num(passo)} em ${num(passo)}${salto ? `, com um salto de ${num(salto[0])} até ${num(salto[1])}` : ''}`);
  },
  relogio({ h: hh, m }) { return svg(200, 200, mostrador() + ponteiros(hh, m), 'Relógio de ponteiros', 220); },
  angulo({ graus }, { licao }) {
    const A = graus * Math.PI / 180, comp = 150, y = 22 + Math.max(comp * Math.sin(Math.min(A, Math.PI)), 60), cx = graus > 90 ? 24 - comp * Math.cos(A) : 30, W = Math.max(cx + comp + 16, 200), [bx, by] = pol(cx, y, comp, graus);
    return svg(W, y + 26, P(setor(cx, y, 46, 0, graus), clara(1, 24)) + (graus === 90 ? P(`M${cx + 24} ${y}v-24h-24`, 'none', K(1), 3) : P(arco(cx, y, 46, 0, graus), 'none', K(1), 3)) + L(cx, y, cx + comp, y, 'var(--vt)', 4.5) + L(cx, y, bx, by, 'var(--vt)', 4.5) + C(cx, y, 6, 'var(--vt)') + (licao ? T(...pol(cx, y + 5, 74, graus / 2), graus + '°', { s: 17, w: 800 }) : ''), 'Um ângulo', W * 1.15);
  },
  /** externo: o número do vértice (0, 1 ou 2) onde se prolonga um lado e se marca com «?» o ângulo de fora. */
  triangulo({ angulos, externo = -1 }, { licao }) {
    const sobe = externo === 2 ? 44 : 0, falta = angulos.filter(a => a == null).length, resto = (180 - angulos.reduce((s, a) => s + (a || 0), 0)) / (falta || 1), G = angulos.map(a => a ?? resto), rad = g => g * Math.PI / 180, b = 230, lado = b * Math.sin(rad(G[1])) / Math.sin(rad(G[2])); let H = lado * Math.sin(rad(G[0])), k = Math.min(1, 170 / H); H *= k; const B = b * k, x0 = 40, y0 = H + 26 + sobe, x1 = x0 + B, xt = x0 + lado * k * Math.cos(rad(G[0])), dx = Math.max(externo === 0 ? 44 : 0, 30 - Math.min(xt, x0)), W = Math.max(x1 + (externo === 1 ? 44 : 0), xt + (externo === 2 ? 40 : 0)) + dx + 40, v = [[x0 + dx, y0], [x1 + dx, y0], [xt + dx, 26 + sobe]], dir = [G[0] / 2, 180 - G[1] / 2, 0]; dir[2] = 180 + G[0] + G[2] / 2;
    const ini = [0, 180 - G[1], 180 + G[0]], fim = [G[0], 180, 180 + G[0] + G[2]];
    let fora = ''; if (externo >= 0) { const p = v[externo], [a, z, g] = [[G[0], 180, 180], [0, 180 - G[1], 0], [-G[1], G[0], G[0]]][externo]; fora = P(setor(f1(p[0]), f1(p[1]), 34, a, z), clara(3, 60)) + P(arco(p[0], p[1], 34, a, z), 'none', K(3), 3) + L(...p, ...pol(p[0], p[1], 64, g), 'var(--vt)', 3, 'stroke-dasharray="7 6"') + T(...pol(p[0], p[1] + 7, 54, (a + z) / 2), '?', { s: 21, w: 800 }); }
    return svg(W, y0 + 22, fora + P(`M${v.map(p => p.map(f1).join(' ')).join('L')}Z`, clara(0, 12), K(0), 4) + v.map((p, i) => P(setor(f1(p[0]), f1(p[1]), 26, ini[i], fim[i]), i === externo ? 'none' : K([1, 2, 3][i]), '', 0, 'opacity=".55"')).join('') + v.map((p, i) => { const q = pol(p[0], p[1], 50, dir[i]); return T(q[0], q[1] + 6, i === externo ? '' : angulos[i] == null ? (falta === 3 ? 'abc'[i] : '?') : angulos[i] + '°', { s: 17, w: 800 }); }).join(''), `Triângulo com ângulos ${angulos.map(a => a == null ? 'desconhecido' : a + ' graus').join(', ')}`, W * 1.15);
  },
  poligono({ lados }) { const p = Array.from({ length: lados }, (_, i) => pol(110, 110, 92, 90 + (lados % 2 ? 0 : 180 / lados) + i * 360 / lados)); return svg(220, 214, P(`M${p.map(q => q.map(f1).join(' ')).join('L')}Z`, clara(4, 18), K(4), 5) + p.map(q => C(q[0], q[1], 6.5, K(1), 'stroke="var(--fundo-vis,#fff)" stroke-width="2"')).join(''), 'Um polígono regular', 230); },
  retangulo({ c, l, u = '' }) { const A = c || 6, B = l || 4, k = Math.min(230 / A, 140 / B), w = A * k, a = B * k, t = v => v == null ? '?' : `${num(v)} ${u}`; return svg(w + 90, a + 44, R(66, 8, w, a, 4, clara(0, 16), `stroke="${K(0)}" stroke-width="4"`) + T(66 + w / 2, a + 34, t(c), { s: 16, w: 800 }) + T(56, 8 + a / 2 + 6, t(l), { s: 16, w: 800, a: 'end' }), `Retângulo com ${t(c)} de comprimento e ${t(l)} de largura`); },
  retas({ graus }, { licao }) {
    const W = 320, y1 = 62, y2 = 158, cx = 160, inc = 48 / Math.tan(graus * Math.PI / 180), A = [cx + inc, y1], B = [cx - inc, y2], u = [Math.cos(graus * Math.PI / 180), -Math.sin(graus * Math.PI / 180)]; const z = (p, a, b, c, t) => P(setor(f1(p[0]), p[1], 30, a, b), c, '', 0, 'opacity=".5"') + T(...pol(p[0], p[1] + 6, 50, (a + b) / 2), t, { s: 16, w: 800 });
    return svg(W, 220, z(A, 0, graus, K(1), graus + '°') + (licao ? z(B, 0, graus, K(1), graus + '°') + z(A, graus, 180, K(2), 180 - graus + '°') + z(B, graus, 180, K(2), 180 - graus + '°') : z(B, 0, graus, K(3), '?')) + L(14, y1, W - 14, y1, K(0), 4) + L(14, y2, W - 14, y2, K(0), 4) + L(A[0] + u[0] * 58, A[1] + u[1] * 58, B[0] - u[0] * 58, B[1] - u[1] * 58, 'var(--vt)', 4) + T(22, y1 - 10, 'r', { s: 15, x: ' font-style="italic"' }) + T(22, y2 - 10, 's', { s: 15, x: ' font-style="italic"' }), `Duas retas paralelas cortadas por uma secante; um ângulo mede ${graus} graus`);
  },
  /** partes [[nome, valor, '?'?]]: com «?» no fim, a barra tem o tamanho certo mas não mostra o número. */
  barra({ total, partes }) {
    const oculta = partes.map(p => p[1] === '?' || p[1] == null || p[2] === '?'); partes = partes.map(([n, v]) => [n, v === '?' ? null : v]); if (total === '?') total = null;
    const sab = partes.reduce((s, [, v]) => s + (v || 0), 0), nul = partes.filter(([, v]) => v == null).length, resto = nul ? (typeof total === 'number' && total > sab ? (total - sab) / nul : Math.max(sab / Math.max(1, partes.length - nul), 1)) : 0, tam = partes.map(([, v]) => v ?? resto), S = tam.reduce((a, b) => a + b, 0), W = 340, w = 328; let x = 6, s = '';
    const larg = tam.map(t => Math.max(t / S, .14)), F = larg.reduce((a, b) => a + b, 0);
    partes.forEach(([nome, v], i) => { const q = larg[i] / F * w, linhas = nome === '?' || nome === String(v) ? [] : quebra(nome, Math.max(7, Math.floor(q / 7.2))); linhas.slice(0, 2).forEach((t, k) => { s += T(x + q / 2, 30 - (Math.min(2, linhas.length) - 1 - k) * 15, t, { s: 13 }); }); s += R(x + 1, 38, q - 2, 46, 8, oculta[i] ? 'var(--vf)' : K(i), oculta[i] ? `stroke="${K(1)}" stroke-width="2.5" stroke-dasharray="6 5"` : '') + T(x + q / 2, 68, oculta[i] ? '?' : num(v), { s: 19, w: 800, c: oculta[i] ? 'var(--vt)' : '#fff' }); x += q; });
    s += P(`M7 92v6q0 6 6 6h${w / 2 - 13}q6 0 6 6q0 -6 6 -6h${w / 2 - 13}q6 0 6 -6v-6`, 'none', 'var(--vs)', 2) + T(W / 2, 130, total == null ? '?' : num(total), { s: 18, w: 800 });
    return svg(W, 138, s, `Esquema de barras: ${partes.map(([n, v], i) => `${n === '?' ? 'uma parte' : n}: ${oculta[i] ? 'por descobrir' : v}`).join(', ')}. Total: ${total ?? 'por descobrir'}`);
  },
  /** pende: 'esq' ou 'dir' é o lado mais pesado; sem ele está em equilíbrio. */
  balanca({ esq, dir, pende }) {
    const dy = pende === 'esq' ? 14 : pende === 'dir' ? -14 : 0;
    const tx = t => { const s = String(t), n = s.length; return { s, f: Math.min(20, Math.max(12, 210 / Math.max(n, 9))) }; }, a = tx(esq), b = tx(dir), prato = (x, t, c) => L(x - 58, 112, x, 40, 'var(--vs)', 1.6) + L(x + 58, 112, x, 40, 'var(--vs)', 1.6) + R(x - 64, 72, 128, 38, 9, c) + T(x, 72 + 19 + t.f * .35, t.s, { s: t.f, w: 800, c: '#fff' }) + P(`M${x - 70} 112h140q-8 18 -34 18h-72q-26 0 -34 -18z`, 'var(--vt)');
    return svg(340, 196, L(86, 40 + dy, 254, 40 - dy, 'var(--k4)', 8) + P('M170 32l9 14v118h-18v-118z', 'var(--vt)') + P('M118 184q4 -20 52 -20t52 20z', 'var(--vt)') + C(170, 38, 9, 'var(--k4)') + `<g transform="translate(0 ${dy})">${prato(80, a, K(0))}</g><g transform="translate(0 ${-dy})">${prato(260, b, K(4))}</g>`, `Balança ${dy ? `inclinada para ${dy > 0 ? 'a esquerda' : 'a direita'}` : 'em equilíbrio'}: à esquerda ${esq}, à direita ${dir}`);
  },
  dinheiro({ notas = [], moedas = [] }) {
    const N = { 5: '#8FA39A', 10: '#D9534A', 20: '#3E7CC9', 50: '#E08A2E', 100: '#3F9B57' }; let x = 4, y = 6, s = '', mx = 0; const nova = (w, a) => { if (x + w > 336) { x = 4; y += a; } };
    for (const n of notas) { nova(104, 62); s += R(x, y, 98, 54, 6, N[n] || '#888') + R(x + 5, y + 5, 88, 44, 4, 'none', 'stroke="#fff" stroke-width="1.4" opacity=".6"') + C(x + 49, y + 27, 15, '#fff', 'opacity=".22"') + T(x + 49, y + 34, n + ' €', { s: 20, w: 800, c: '#fff' }); x += 104; mx = Math.max(mx, x); }
    if (notas.length && moedas.length) { x = 4; y += 66; } const r = m => ({ 2: 25, 1: 23, .5: 23, .2: 21, .1: 18, .05: 20, .02: 18, .01: 16 }[m] || 20);
    for (const m of moedas) { const q = r(m); nova(2 * q + 6, 56); const cobre = m < .1, cx = x + q, cy = y + 26; s += C(cx, cy, q, cobre ? '#C77B4A' : m === 1 ? '#D9B24A' : m === 2 ? '#C9CED6' : '#E0B84B') + (m >= 1 ? C(cx, cy, q * .66, m === 1 ? '#D5DAE1' : '#E0B84B') : C(cx, cy, q - 3.5, 'none', 'stroke="#fff" stroke-width="1.4" opacity=".6"')) + T(cx, cy + 5, m >= 1 ? m + ' €' : Math.round(m * 100) + ' c', { s: q > 20 ? 14 : 12, w: 800, c: '#2B2B2B' }); x += 2 * q + 6; mx = Math.max(mx, x); }
    return svg(Math.max(mx, 110), y + (moedas.length ? 56 : 64), s, `Dinheiro: ${[...notas.map(n => `nota de ${n} euros`), ...moedas.map(m => m >= 1 ? `moeda de ${m} euros` : `moeda de ${Math.round(m * 100)} cêntimos`)].join(', ')}`, Math.max(mx, 110) * 1.3);
  },
  solido({ s }) {
    const c = K(0), cl = clara(0, 55), es = escura(0, 78), tr = 'stroke="#fff" stroke-width="2.5" stroke-linejoin="round"', oc = 'stroke="#fff" stroke-width="2" stroke-dasharray="5 5" opacity=".7"', cx = (w, a, p) => P(`M10 ${10 + p}h${w}v${a}h-${w}z`, c, '', 0, tr) + P(`M10 ${10 + p}l${p} -${p}h${w}l-${p} ${p}z`, cl, '', 0, tr) + P(`M${10 + w} ${10 + p}l${p} -${p}v${a}l-${p} ${p}z`, es, '', 0, tr) + P(`M${10 + p} 10v${a}M${10 + p} ${10 + a}h${w}M${10 + p} ${10 + a}l-${p} ${p}`, 'none', '', 0, oc);
    const G = { cubo: [180, 180, cx(116, 116, 42), 'Cubo'], paralelepipedo: [250, 160, cx(180, 92, 46), 'Paralelepípedo'], piramide: [200, 180, P('M100 12L20 136L122 168Z', c, '', 0, tr) + P('M100 12L122 168L182 126Z', es, '', 0, tr) + P('M100 12L78 100M20 136L78 100L182 126', 'none', '', 0, oc), 'Pirâmide'], prisma: [230, 170, P('M12 150L66 34L120 150Z', c, '', 0, tr) + P('M66 34L164 14L218 130L120 150Z', es, '', 0, tr) + P('M12 150L110 130L164 14M110 130L218 130', 'none', '', 0, oc), 'Prisma triangular'],
      cilindro: [160, 200, LADO + P('M20 40v120a60 22 0 0 0 120 0v-120z', c) + P('M20 40v120a60 22 0 0 0 120 0v-120z', 'url(#lado)') + '<ellipse cx="80" cy="40" rx="60" ry="22" fill="' + cl + '"/>' + P('M20 160a60 22 0 0 1 120 0', 'none', '', 0, oc), 'Cilindro'], cone: [170, 190, LADO + P('M85 10L15 150a70 25 0 0 0 140 0z', c) + P('M85 10L15 150a70 25 0 0 0 140 0z', 'url(#lado)') + P('M15 150a70 25 0 0 1 140 0', 'none', '', 0, oc), 'Cone'], esfera: [180, 180, '<defs><radialGradient id="esf" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".65"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient></defs>' + C(90, 90, 80, c) + C(90, 90, 80, 'url(#esf)') + P('M10 90a80 26 0 0 0 160 0', 'none', '#fff', 2, 'opacity=".55"') + P('M10 90a80 26 0 0 1 160 0', 'none', '', 0, oc), 'Esfera'] }[s];
    return svg(G[0], G[1], G[2], 'Sólido geométrico: ' + G[3].toLowerCase(), G[0] * 1.1);
  },

  /** valores: true escreve o valor em cada barra (quando é preciso para a conta e não se lê bem no eixo). */
  barras({ titulo, eixo, dados, valores }) {
    const v = dados.map(d => d[1]), t = marcas(0, Math.max(...v), v), mx = t.at(-1), deitado = dados.length > 6 || dados.some(d => String(d[0]).length > (dados.length > 4 ? 8 : 11)), W = 340;
    if (deitado) { const lw = Math.min(118, 12 + Math.max(...dados.map(d => String(d[0]).length)) * 7.4), x = n => lw + n / mx * (W - lw - (valores ? 48 : 16)), a = 34, y0 = 34, val = valores ? dados.map(([, q], i) => T(x(q) + 6, y0 + i * a + a / 2 + 5, num(q), { a: 'start', s: 15, w: 800 })).join('') : ''; return svg(W, y0 + dados.length * a + 40, T(W / 2, 16, titulo || '', { s: 14.5, w: 800 }) + t.map(k => L(x(k), y0, x(k), y0 + dados.length * a, 'var(--vg)', 1) + T(x(k), y0 + dados.length * a + 16, num(k), { s: 12 })).join('') + dados.map(([n, q], i) => T(lw - 8, y0 + i * a + a / 2 + 5, n, { a: 'end', s: 13 }) + P(`M${f1(lw)} ${y0 + i * a + 6}h${f1(Math.max(0, x(q) - lw - 4))}q4 0 4 4v${a - 20}q0 4 -4 4h-${f1(Math.max(0, x(q) - lw - 4))}z`, q ? K(0) : 'none')).join('') + val + L(lw, y0, lw, y0 + dados.length * a, 'var(--vs)', 1.5) + T((lw + W) / 2, y0 + dados.length * a + 34, eixo || '', { s: 12, c: 'var(--v2)' }), `${titulo}. ${dados.map(d => d.join(': ')).join(', ')}`); }
    const x0 = 40, H = 150, y0 = 54, y = n => y0 + H - n / mx * H, b = (W - x0 - 8) / dados.length, w = Math.min(38, b * .6);
    return svg(W, y0 + H + 26, T(W / 2, 16, titulo || '', { s: 14.5, w: 800 }) + T(6, 34, eixo || '', { a: 'start', s: 12, c: 'var(--v2)' }) + t.map(k => L(x0, y(k), W - 8, y(k), 'var(--vg)', 1) + T(x0 - 7, y(k) + 4.5, num(k), { a: 'end', s: 12 })).join('') + dados.map(([n, q], i) => { const X = x0 + i * b + (b - w) / 2, a = Math.max(0, y0 + H - y(q) - 5); return (q ? P(`M${f1(X)} ${y0 + H}v-${f1(a)}q0 -5 5 -5h${f1(w - 10)}q5 0 5 5v${f1(a)}z`, K(0)) : '') + (valores ? T(X + w / 2, y(q) - 6, num(q), { s: 15, w: 800, x: HALO }) : '') + T(X + w / 2, y0 + H + 18, n, { s: 13 }); }).join('') + L(x0, y0 + H, W - 8, y0 + H, 'var(--vs)', 1.5), `${titulo}. ${dados.map(d => d.join(': ')).join(', ')}`);
  },
  /** obj: o símbolo (objeto 3D ou desenho de simbolos.js); true usa em cada linha o objeto com o nome dela. */
  picto({ valor, nome, dados, obj }) {
    const lw = 14 + Math.max(...dados.map(d => String(d[0]).length)) * 8, q = Math.min(obj ? 32 : 26, (330 - lw) / Math.max(...dados.map(d => Math.ceil(d[1] / valor)))), a = obj ? 40 : 36, m = a / 2, bola = (x, y, f, n) => obj ? simbolo(obj === true ? n : obj, x, y, q * .98, f) : f >= 1 ? C(x, y, q * .4, K(1)) : P(setor(f1(x), f1(y), f1(q * .4), 90, 90 + 360 * f), K(1)) + C(x, y, q * .4, 'none', `stroke="${K(1)}" stroke-width="1.5"`);
    return svg(340, dados.length * a + 44, dados.map(([n, k], i) => (i ? L(4, i * a, 336, i * a, 'var(--vg)', 1) : '') + T(6, i * a + m + 5, n, { a: 'start', s: 14.5, w: 700 }) + Array.from({ length: Math.ceil(k / valor) }, (_, j) => bola(lw + j * q + q / 2, i * a + m, Math.min(1, k / valor - j), n)).join('')).join('') + R(4, dados.length * a + 8, 332, 32, 10, 'var(--vf)') + (obj === true ? C(24, dados.length * a + 24, 9, 'var(--vs)') : obj ? simbolo(obj, 24, dados.length * a + 24, 28) : C(24, dados.length * a + 24, 9, K(1))) + T(42, dados.length * a + 29, `= ${num(valor)} ${nome}`, { a: 'start', s: 14, w: 700 }), `Pictograma; cada símbolo vale ${num(valor)} ${nome}. ${dados.map(([n, k]) => { const i = Math.floor(k / valor), r = k / valor - i; return `${n}: ${i} ${i === 1 ? 'símbolo' : 'símbolos'}${r ? r === .5 ? ' e meio' : ' e uma parte' : ''}`; }).join(', ')}`);
  },
  circular({ titulo, dados }) {
    const S = dados.reduce((s, d) => s + d[1], 0); let a = 90, s = '';
    dados.forEach(([, v], i) => { const b = a - v / S * 360; s += P(setor(84, 118, 74, a, b), K(i), 'var(--fundo-vis,#fff)', 2.5); a = b; });
    const lg = dados.map(([n, v]) => quebra(`${n}: ${num(v)} %`, 17)), at = lg.reduce((t, l) => t + l.length * 17 + 9, -9); let y = 112 - at / 2;
    return svg(340, 204, T(170, 18, titulo || '', { s: 14.5, w: 800 }) + s + lg.map((l, i) => { const o = R(186, y, 16, 16, 5, K(i)) + l.map((x, j) => T(209, y + 13 + j * 17, x, { a: 'start', s: 14 })).join(''); y += l.length * 17 + 9; return o; }).join(''), `${titulo}. ${dados.map(d => d.join(': ')).join(', ')}`);
  },
  linha({ titulo, x: nx, y: ny, pontos }) {
    const X = pontos.map(p => p[0]), Y = pontos.map(p => p[1]), tx = marcas(Math.min(0, ...X), Math.max(...X), X, 8), ty = marcas(Math.min(0, ...Y), Math.max(...Y), Y, 7), W = 340, x0 = 46, y0 = 54, w = W - x0 - 18, H = 160, x = v => x0 + (v - tx[0]) / (tx.at(-1) - tx[0]) * w, y = v => y0 + H - (v - ty[0]) / (ty.at(-1) - ty[0]) * H;
    return svg(W, y0 + H + 40, T(W / 2, 16, titulo || '', { s: 14.5, w: 800 }) + T(8, 37, ny || '', { a: 'start', s: 12.5, c: 'var(--v2)' }) + ty.map(k => L(x0, y(k), x0 + w, y(k), 'var(--vg)', 1) + T(x0 - 7, y(k) + 4.5, num(k), { a: 'end', s: 12 })).join('') + tx.map(k => L(x(k), y0, x(k), y0 + H, 'var(--vg)', 1) + T(x(k), y0 + H + 17, num(k), { s: 12 })).join('') + L(x0, y(Math.max(0, ty[0])), x0 + w, y(Math.max(0, ty[0])), 'var(--vs)', 1.6) + L(x0, y0, x0, y0 + H, 'var(--vs)', 1.6) + T(x0 + w, y0 + H + 34, nx || '', { a: 'end', s: 12.5, c: 'var(--v2)' }) + P('M' + pontos.map(p => `${f1(x(p[0]))} ${f1(y(p[1]))}`).join('L'), 'none', K(0), 3) + pontos.map(p => C(x(p[0]), y(p[1]), 5, K(0), 'stroke="var(--fundo-vis,#fff)" stroke-width="2"')).join(''), `Gráfico: ${titulo}. ${pontos.map(p => `${nx} ${num(p[0])}, ${ny} ${num(p[1])}`).join('; ')}`);
  },
  /** extremos: true escreve no gráfico a temperatura do mês mais quente e a do mais frio. */
  termo({ local, T: te, P: pr, extremos }) {
    const W = 340, x0 = 36, w = W - 2 * x0 - 4, y0 = 54, H = 170, tb = Math.min(0, Math.floor((Math.min(...te) - (extremos ? 8 : 0)) / 10) * 10), tt = Math.max(Math.ceil(Math.max(...te) / 10) * 10, Math.ceil(Math.max(...pr) / 20) * 10, 20), pas = (tt - tb) > 90 ? 20 : 10, y = t => y0 + H - (t - tb) / (tt - tb) * H, b = w / 12, m = 'JFMAMJJASOND'; let s = T(W / 2, 16, local, { s: 14.5, w: 800 }) + T(6, 36, 'T (°C)', { a: 'start', s: 12.5, w: 800, c: 'var(--k2-t)' }) + T(W - 6, 36, 'P (mm)', { a: 'end', s: 12.5, w: 800, c: 'var(--k1-t)' });
    for (let t = tb; t <= tt; t += pas) s += L(x0, y(t), x0 + w, y(t), t === 0 ? 'var(--vs)' : 'var(--vg)', t === 0 ? 1.5 : 1) + T(x0 - 6, y(t) + 4.5, num(t), { a: 'end', s: 12 }) + (t >= 0 ? T(x0 + w + 6, y(t) + 4.5, num(2 * t), { a: 'start', s: 12 }) : '');
    pr.forEach((p, i) => { const a = y(0) - y(p / 2); if (a > .5) s += R(x0 + i * b + b * .16, y(p / 2), b * .68, a, Math.min(3, a / 2), K(0)); s += T(x0 + i * b + b / 2, y0 + H + 17, m[i], { s: 12.5, w: 700 }); });
    const ext = !extremos ? '' : [[Math.max(...te), -29], [Math.min(...te), 9]].map(([t, d]) => { const c = Math.max(x0 + 25, x0 + te.indexOf(t) * b + b / 2); return R(c - 24, y(t) + d, 48, 20, 10, 'var(--fundo-vis,#fff)', K(1), 2) + T(c, y(t) + d + 14.5, num(t) + ' °C', { s: 13.5, w: 800, c: 'var(--k2-t)' }); }).join('');
    return svg(W, y0 + H + 26, s + P('M' + te.map((t, i) => `${f1(x0 + i * b + b / 2)} ${f1(y(t))}`).join('L'), 'none', K(1), 3) + te.map((t, i) => C(x0 + i * b + b / 2, y(t), 3.6, K(1), 'stroke="var(--fundo-vis,#fff)" stroke-width="1.5"')).join('') + ext, `Gráfico termopluviométrico de ${local}. Temperaturas de janeiro a dezembro: ${te.map(num).join(', ')}. Precipitação: ${pr.map(num).join(', ')}`);
  },
  temperatura({ t }) {
    const a = Math.floor((t - 12) / 5) * 5, b = a + 30, y = v => 176 - (v - a) / 30 * 150; let s = P('M44 18a14 14 0 0 1 28 0v160a24 24 0 1 1 -28 0z', 'var(--vf)', 'var(--vs)', 2.5) + C(58, 197, 17, K(1)) + R(52, y(t), 12, 200 - y(t), 6, K(1));
    for (let v = a; v <= b; v++) s += L(78, y(v), v % 5 ? 86 : 94, y(v), 'var(--vt)', v % 5 ? 1.2 : 2) + (v % 5 ? '' : T(102, y(v) + 5, num(v), { a: 'start', s: 14, w: v === 0 ? 800 : 600 })); return svg(150, 224, s + T(120, 214, '°C', { s: 13, c: 'var(--v2)' }), 'Termómetro em graus Celsius', 150);
  },
  particulas({ estado }) {
    const s = R(4, 4, 212, 152, 16, 'var(--vf)', 'stroke="var(--vs)" stroke-width="2.5"'), p = [];
    if (estado === 'solido') for (let i = 0; i < 4; i++) for (let j = 0; j < 9; j++) p.push([22 + j * 22, 133 - i * 21, 10]);
    else if (estado === 'liquido') for (const [y, xs] of [[143, [19, 42, 64, 88, 110, 134, 156, 179, 200]], [122, [29, 54, 75, 99, 124, 145, 168, 191]], [101, [18, 42, 64, 88, 111, 133, 157, 180, 202]], [81, [31, 77, 122, 169]]]) xs.forEach((x, k) => p.push([x, y + [0, -1.6, 1.2][k % 3], 10]));
    else for (const [x, y] of [[34, 38], [92, 26], [152, 52], [196, 24], [60, 86], [118, 104], [184, 100], [28, 134], [150, 138]]) p.push([x, y, 10]);
    return svg(220, 160, s + p.map(([x, y, r], i) => C(x, y, r, K(0), `class="pt-${estado}" style="--i:${i};--a:${(i * 137) % 360}deg"`)).join(''), 'Modelo de partículas dentro de um recipiente', 260);
  },
};
function pizza(cx, cy, r, partes, pintadas, cor = K(1)) { if (partes === 1) return C(cx, cy, r, pintadas ? cor : 'var(--vf)'); let s = C(cx, cy, r + 4, 'var(--vs)', 'opacity=".25"'); for (let i = 0; i < partes; i++) s += P(setor(f1(cx), f1(cy), r, 90 - i * 360 / partes, 90 - (i + 1) * 360 / partes), i < pintadas ? cor : 'var(--vf)', 'var(--fundo-vis,#fff)', 3); return s; }
export function mostrador() { let s = C(100, 100, 96, K(0)) + C(100, 100, 86, '#fff'); for (let i = 0; i < 60; i++) { const a = 90 - i * 6, p = pol(100, 100, 83.5, a), q = pol(100, 100, i % 5 ? 81 : 78, a); s += L(...p, ...q, '#17324D', i % 5 ? 1 : 2.8); } for (let i = 1; i <= 12; i++) { const p = pol(100, 100, i > 9 ? 63.5 : 66, 90 - i * 30); s += T(p[0], p[1] + 6, i, { s: 17, w: 800, c: '#17324D' }); } return s; }
export const ponteiros = (hh, m) => { const a = pol(100, 100, 32, 90 - (hh % 12) * 30 - m / 2), b = pol(100, 100, 48.5, 90 - m * 6); return L(100, 100, ...a, '#17324D', 8, 'class="ph"') + L(100, 100, ...b, 'var(--k2)', 5, 'class="pm"') + C(100, 100, 7, '#17324D'); };

/** Tabelas, frases, linhas do tempo… em HTML, para o texto crescer e a voz conseguir ler. */
const H = {
  tabela: ({ cab, linhas }) => `<div class="tab-rola"><table class="tabela${cab && cab[0] === '' && cab.slice(1).every(c => /^[A-Z]$/.test(c)) ? ' casas' : ''}"${(cab || linhas[0]).length > 2 ? ` style="--pd:${(cab || linhas[0]).length > 4 ? 5 : 7}px"` : ''}>${cab ? `<thead><tr>${cab.map(c => `<th>${md(c)}</th>`).join('')}</tr></thead>` : ''}<tbody>${linhas.map(l => `<tr>${l.map(c => `<td>${typeof c === 'number' ? num(c) : md(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
  caule: ({ titulo, dados }) => `<div class="bloco vis-tit">${md(titulo || '')}</div><table class="caule"><tbody>${dados.map(([c, f]) => `<tr><th>${c}</th><td>${f.join('<i></i>')}</td></tr>`).join('')}</tbody></table>`,
  tempo: ({ marcos }) => `<ol class="tempo">${marcos.map(([d, t], i) => `<li style="--cor:${K(i)}"><b>${md(d)}</b><span>${md(t)}</span></li>`).join('')}</ol>`,
  frase: ({ partes }) => `<div class="frase">${partes.map(([t, r], i) => `<span style="--cor:${K(i)}"><b>${md(t)}</b><small>${md(r)}</small></span>`).join('')}</div>`,
  cadeia: ({ elos }) => `<div class="cadeia${elos.join('').length + elos.length * 5 <= 34 ? ' numa' : ''}">${elos.map((e, i) => `${i ? '<svg viewBox="0 0 40 20" class="nao-ler" aria-hidden="true"><path d="M2 10h30M24 3l9 7l-9 7" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ''}<span style="--cor:${K([2, 3, 1, 4][i % 4])}">${md(String(e).replace(/(\d) (?=[€%°]|[a-zA-Z]{1,3}$)/g, '$1\u00a0'))}</span>`).join('')}</div>`,
  camadas: ({ nomes }) => `<ol class="camadas">${nomes.map((n, i) => `<li style="--f:${Math.round(i / Math.max(1, nomes.length - 1) * 100)}%">${md(n)}</li>`).join('')}</ol>`,
};

export function visual(v, op = {}) {
  let e; if (ehFigura(v)) e = figura(v, op); // antes dos documentos: a etiqueta de um frasco também é uma figura
  else if (DOCS[v.v]) { e = DOCS[v.v](v, op); e.classList.add('visual', 'v-' + v.v); return e; } else { const f = D[v.v] || H[v.v]; if (!f) return h('div'); e = h('div.visual.v-' + v.v + (D[v.v] ? '.nao-ler' : '')); e.innerHTML = f(v, op); }
  return e.querySelector('[data-nome]') ? e : semVazio(e); // no vocabulário com nomes, cada quadro trata da sua imagem
}
export const TIPOS_VISUAL = [...Object.keys(D), ...Object.keys(H)];
