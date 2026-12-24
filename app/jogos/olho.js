// A olho: pôr números na reta e calcular quantidades, partes e ângulos sem contar nem medir. Depois de responder vê-se a estratégia.
import { h, enche, md, num, limita, plural } from '../nucleo/util.js';
import { btn, ic, estrelas } from '../ui/base.js';
import { som } from '../nucleo/som.js';
import { rondasReta, bolas, pontaria } from './logica.js';

const NS = 'http://www.w3.org/2000/svg', s = (n, a = {}, ...f) => { const e = document.createElementNS(NS, n); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); e.append(...f.flat().filter(x => x != null)); return e; };
const X0 = 26, X1 = 334, L = X1 - X0;

/** Reta onde se arrasta o marcador. mostra: escreve o valor por cima do marcador (nas quantidades). */
function reta({ a, b, mostra, fmt = num, muda }) {
  let k = .5, mexeu = false, preso = false; const g = s('g'), marca = s('g', { class: 'pino-r' }, s('path', { d: 'M0 0C-4-9-15-14-15-27a15 15 0 1 1 30 0C15-14 4-9 0 0Z' }), s('circle', { cx: 0, cy: -27, r: 6 })), val = s('text', { class: 'val-r', y: 28 });
  const svg = s('svg', { viewBox: '0 0 360 128', class: 'reta-j', role: 'slider', tabindex: 0, 'aria-label': `Reta de ${fmt(a)} a ${fmt(b)}`, 'aria-valuemin': a, 'aria-valuemax': b }, s('line', { x1: X0, y1: 84, x2: X1, y2: 84, class: 'eixo-r' }), g, s('line', { x1: X0, y1: 75, x2: X0, y2: 93, class: 'eixo-r' }), s('line', { x1: X1, y1: 75, x2: X1, y2: 93, class: 'eixo-r' }), s('text', { x: X0, y: 114, class: 'ponta-r' }, fmt(a)), s('text', { x: X1, y: 114, class: 'ponta-r' }, fmt(b)), marca, val);
  const valor = () => a + k * (b - a), pinta = () => { marca.setAttribute('transform', `translate(${X0 + k * L} 84)`); val.setAttribute('x', limita(X0 + k * L, 34, 326)); val.textContent = mostra && mexeu ? fmt(Math.round(valor())) : ''; svg.classList.toggle('virgem', !mexeu); if (mostra) svg.setAttribute('aria-valuenow', Math.round(valor())); };
  const poe = x => { if (preso) return; k = limita(x, 0, 1); if (!mexeu) { mexeu = true; } pinta(); muda?.(); }, doEvento = e => { const r = svg.getBoundingClientRect(); return ((e.clientX - r.left) / r.width * 360 - X0) / L; };
  svg.addEventListener('pointerdown', e => { if (preso) return; e.preventDefault(); svg.setPointerCapture(e.pointerId); som('tic'); poe(doEvento(e)); }); svg.addEventListener('pointermove', e => { if (svg.hasPointerCapture(e.pointerId)) poe(doEvento(e)); });
  svg.addEventListener('keydown', e => { const d = { ArrowLeft: -.01, ArrowRight: .01 }[e.key]; if (d) { e.preventDefault(); poe(k + d); } }); pinta();
  return { el: svg, valor, poe: v => poe((v - a) / (b - a)), get mexeu() { return mexeu; },
    /** Mostra a resposta certa (v, com o texto t), as marcas de apoio e a distância. */
    revela(v, t, marcas) { preso = true; const c = (v - a) / (b - a), x = X0 + c * L, m = X0 + k * L; svg.classList.add('feita'); g.append(...marcas.map(([p, tx]) => s('g', { class: 'apoio-r', transform: `translate(${X0 + (p - a) / (b - a) * L} 84)` }, s('line', { y1: -7, y2: 7 }), s('text', { y: 30 }, tx))), s('line', { class: 'falha-r', x1: Math.min(x, m), x2: Math.max(x, m), y1: 84, y2: 84 })); svg.append(s('g', { class: 'certo-r', transform: `translate(${x} 84)` }, s('circle', { r: 8 }))); if (t) { val.textContent = t; val.setAttribute('x', limita(x, 34, 326)); val.classList.add('sim'); } } };
}

const FR = { 0: '0', .25: '{1/4}', .5: '{1/2}', .75: '{3/4}', 1: '1', 1.5: '{3/2}', 2: '2' }, simples = t => t.replace(/[{}]/g, '');
/** Onde fica v entre as pontas: primeiro o meio, depois o quarto. */
function explica({ t, v, a, b }, ano) {
  const f = x => ano === 3 && b <= 2 ? FR[x] ?? num(x) : num(x), k = (v - a) / (b - a), i = Math.min(3, Math.floor(k * 4 + 1e-9)), q = j => a + (b - a) * j / 4, m = f(q(2)), r = k * 4 - i;
  if (Math.abs(k - .5) < .005) return `Fica mesmo a **meio**.`; if (r < .01 || r > .99) return `O meio é **${m}**. ${t} fica a meio ${k < .5 ? `entre ${f(a)} e ${m}` : `entre ${m} e ${f(b)}`}.`;
  return `O meio é **${m}**. ${t} fica entre ${f(q(i))} e ${f(q(i + 1))}${Math.abs(r - .5) < .06 ? ', quase a meio dos dois' : `, mais perto de **${f(q(r < .5 ? i : i + 1))}**`}.`;
}

// ——— tipos de ronda: cada um devolve { titulo, cena?, reta, certo(valor) → { e: estrelas, texto } } ———
function daReta(R, ano) {
  const r = reta({ a: R.a, b: R.b }), f = x => ano === 3 && R.b <= 2 ? simples(FR[x] ?? num(x)) : num(x);
  return { titulo: `Onde fica ${R.t}?`, reta: r, certo: () => { const e = pontaria(Math.abs(r.valor() - R.v) / (R.b - R.a)); r.revela(R.v, simples(R.t), [1, 2, 3].map(j => R.a + (R.b - R.a) * j / 4).map(x => [x, Math.abs(x - R.v) < (R.b - R.a) * .02 ? '' : f(x)])); return { e, texto: explica(R, ano) }; }, resposta: R.v };
}
function dasBolas(rnd, ano, nivel) {
  const max = [50, 100, 200][nivel], n = Math.round(max * (.3 + rnd() * .55)), { P, d } = bolas(rnd, n), r = reta({ a: 0, b: max, mostra: true }), raio = Math.min(d * .42, .045), cx = rnd() < .5 ? .2 : .8, cy = rnd() < .5 ? .2 : .8;
  P.sort((p, q) => Math.hypot(p[0] - cx, p[1] - cy) - Math.hypot(q[0] - cx, q[1] - cy)); const bs = P.map(([x, y], i) => s('circle', { cx: 20 + x * 320, cy: 8 + y * 204, r: raio * 262, class: i < 10 ? 'k2' : 'k1' }));
  const svg = s('svg', { viewBox: '0 0 360 220', class: 'cena-j', role: 'img', 'aria-label': 'Muitas bolas espalhadas; dez delas têm outra cor' }, s('rect', { x: 2, y: 2, width: 356, height: 216, rx: 22, class: 'fundo-c' }), bs);
  return { titulo: 'Quantas bolas são?', ajuda: 'As bolas laranja são **10**. Quantos grupos assim cabem?', cena: svg, reta: r, resposta: n, certo: () => {
    const x = Math.round(r.valor()), er = Math.abs(x - n) / n, e = er <= .1 ? 3 : er <= .2 ? 2 : er <= .35 ? 1 : 0, dz = Math.floor(n / 10), resto = n % 10; bs.forEach((b, i) => { b.style.transitionDelay = Math.floor(i / 10) * 90 + 'ms'; b.setAttribute('class', i < dz * 10 ? `k${Math.floor(i / 10) % 6 + 1}` : 'resto'); });
    r.revela(n, num(n), []); return { e, texto: `São **${num(n)}**: ${plural(dz, 'grupo de 10', 'grupos de 10')}${resto ? ` e mais ${resto}` : ''}. ${x === n ? 'Acertaste em cheio!' : `Disseste ${num(x)}.`}` }; } };
}
function daParte(rnd) {
  let v; do v = Math.round((8 + rnd() * 84)); while (Math.abs(v - 50) < 3); const r = reta({ a: 0, b: 100, mostra: true, fmt: x => num(x) + ' %' }), tipo = Math.floor(rnd() * 3), g = s('g'); let forma;
  if (tipo === 0) { const a0 = rnd() * 360, a = v * 3.6, p = g => [180 + 92 * Math.sin(g * Math.PI / 180), 110 - 92 * Math.cos(g * Math.PI / 180)], [x0, y0] = p(a0), [x1, y1] = p(a0 + a); forma = [s('circle', { cx: 180, cy: 110, r: 92, class: 'vazio-c' }), s('path', { d: `M180 110L${x0} ${y0}A92 92 0 ${a > 180 ? 1 : 0} 1 ${x1} ${y1}Z`, class: 'k1' })]; [25, 50, 75, 100].forEach(q => { const [x, y] = p(a0 + q * 3.6); g.append(s('line', { x1: 180, y1: 110, x2: x, y2: y })); }); }
  else if (tipo === 1) { forma = [s('rect', { x: 30, y: 74, width: 300, height: 72, rx: 6, class: 'vazio-c' }), s('rect', { x: 30, y: 74, width: 3 * v, height: 72, rx: 6, class: 'k1' })]; [25, 50, 75].forEach(q => g.append(s('line', { x1: 30 + 3 * q, x2: 30 + 3 * q, y1: 64, y2: 156 }))); }
  else { forma = [s('rect', { x: 120, y: 16, width: 120, height: 188, rx: 14, class: 'vazio-c' }), s('path', { d: `M120 ${204 - 1.88 * v}H240V190a14 14 0 0 1-14 14H134a14 14 0 0 1-14-14Z`, class: 'k1' })]; [25, 50, 75].forEach(q => g.append(s('line', { y1: 204 - 1.88 * q, y2: 204 - 1.88 * q, x1: 108, x2: 252 }))); }
  const svg = s('svg', { viewBox: '0 0 360 220', class: 'cena-j', role: 'img', 'aria-label': 'Figura com uma parte pintada' }, s('rect', { x: 2, y: 2, width: 356, height: 216, rx: 22, class: 'fundo-c' }), forma);
  return { titulo: 'Que percentagem está pintada?', cena: svg, reta: r, resposta: v, certo: () => { const x = Math.round(r.valor()), e = pontaria(Math.abs(x - v) / 100), i = Math.floor(v / 25); g.setAttribute('class', 'quartos'); svg.append(g); r.revela(v, `${v} %`, []); return { e, texto: `É **${v} %**. ${v % 25 === 0 ? 'É um quarto certo.' : `Cada marca vale 25 %: fica entre ${i * 25} % e ${i * 25 + 25} %.`} ${x === v ? 'Acertaste em cheio!' : `Disseste ${x} %.`}` }; } };
}
function doAngulo(rnd) {
  let v; do v = Math.round(15 + rnd() * 155); while (Math.abs(v - 90) < 4); const a0 = Math.round((rnd() - .5) * 50) + (v > 120 ? 0 : 10), p = (g, R) => [180 + R * Math.cos(g * Math.PI / 180), 150 - R * Math.sin(g * Math.PI / 180)], r = reta({ a: 0, b: 180, mostra: true, fmt: x => num(x) + '°' }), li = (g, R, c) => { const [x, y] = p(g, R); return s('line', { x1: 180, y1: 150, x2: x, y2: y, class: c }); }, arco = (g0, g1, R, c) => { const [x0, y0] = p(g0, R), [x1, y1] = p(g1, R); return s('path', { d: `M180 150L${x0} ${y0}A${R} ${R} 0 0 0 ${x1} ${y1}Z`, class: c }); };
  const svg = s('svg', { viewBox: '0 0 360 220', class: 'cena-j', role: 'img', 'aria-label': 'Ângulo' }, s('rect', { x: 2, y: 2, width: 356, height: 216, rx: 22, class: 'fundo-c' }), arco(a0, a0 + v, 46, 'k1c'), li(a0, 128, 'lado-c'), li(a0 + v, 128, 'lado-c'), s('circle', { cx: 180, cy: 150, r: 6, class: 'k1' }));
  return { titulo: 'Quantos graus tem este ângulo?', cena: svg, reta: r, resposta: v, certo: () => { const x = Math.round(r.valor()), e = pontaria(Math.abs(x - v) / 180); svg.append(s('g', { class: 'quartos' }, [45, 90, 135].filter(q => q < v + 40).map(q => { const [x0, y0] = p(a0 + q, 30), [x1, y1] = p(a0 + q, q === 90 ? 128 : 74); return s('line', { x1: x0, y1: y0, x2: x1, y2: y1 }); }))); r.revela(v, `${v}°`, []); return { e, texto: `Tem **${v}°**. Compara com o ângulo reto, que é o traço maior: é ${v < 90 ? `agudo${v < 50 ? v > 40 ? ', perto de metade do reto' : ', menos de metade do reto' : ''}` : `obtuso, com mais ${v - 90}° do que o reto`}. ${x === v ? 'Acertaste em cheio!' : `Disseste ${x}°.`}` }; } };
}

export function cria({ ano, nivel, ganhou }) {
  const rnd = Math.random, N = rondasReta(rnd, ano, nivel, 4), R = ano === 3 ? [() => daReta(N[0], 3), () => dasBolas(rnd, 3, nivel), () => daReta(N[1], 3), () => daReta(N[2], 3), () => dasBolas(rnd, 3, nivel), () => daReta(N[3], 3)] : [() => daReta(N[0], 7), () => daParte(rnd), () => daReta(N[1], 7), () => doAngulo(rnd), () => daReta(N[2], 7), () => (rnd() < .5 ? daParte : doAngulo)(rnd)];
  let i = -1, V = null, respondeu = false; const est = []; const cimo = h('div.rondas'), corpo = h('div.olho'), nota = h('div.nota-o', { 'aria-live': 'polite' }), b = btn('Já está', () => segue(), { cls: 'toda' });
  const pintaCimo = () => enche(cimo, R.map((_, k) => h('span' + (k < i ? '.f' : k === i ? '.a' : ''), k < est.length ? h('b', { 'aria-label': `${est[k]} estrelas` }, est[k], ic('estrela')) : k + 1)));
  function outra() { i++; respondeu = false; V = R[i](); V.reta.el.addEventListener('pointerdown', () => { b.disabled = false; }); V.reta.el.addEventListener('keydown', () => { b.disabled = false; }); enche(corpo, h('h2.perg-o', { html: md(V.titulo) }), V.ajuda ? h('p.sec', { html: md(V.ajuda), style: 'text-align:center' }) : null, V.cena || null, V.reta.el); enche(nota, h('p.sec', V.cena ? 'Arrasta o marcador até ao valor que achas certo.' : 'Arrasta o marcador para o sítio certo.')); b.querySelector('span').textContent = 'Já está'; b.disabled = true; pintaCimo(); }
  function segue() {
    if (!respondeu) { respondeu = true; const { e, texto } = V.certo(); est.push(e); som(e > 1 ? 'certo' : e ? 'estrela' : 'quase'); enche(nota, h('div.linha', { style: 'justify-content:center' }, estrelas(e, 3), h('b', ['Desta vez ficou longe', 'Vais no caminho certo', 'Muito perto!', 'Que pontaria!'][e])), h('p', { html: md(texto) })); b.querySelector('span').textContent = i < R.length - 1 ? 'Seguinte' : 'Ver resultado'; pintaCimo(); return; }
    if (i < R.length - 1) return outra(); const t = est.reduce((x, y) => x + y, 0), de = R.length * 3; b.disabled = true; ganhou({ texto: `Conseguiste **${t} de ${de}** estrelas de pontaria.`, estrelas: t >= de * .7 ? 3 : t >= de * .4 ? 2 : 1 });
  }
  outra();
  return { el: h('div', cimo, corpo, nota), pe: [b], resolve: () => { for (let k = 0; k < 12 && est.length <= R.length; k++) { if (!respondeu) { V.reta.poe(V.resposta); b.disabled = false; } b.click(); if (est.length === R.length && respondeu) { b.click(); break; } } }, responde: d => { V.reta.poe(V.resposta + (d || 0)); b.disabled = false; b.click(); } };
}
