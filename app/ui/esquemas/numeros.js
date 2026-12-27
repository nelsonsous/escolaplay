// Matemática do 3.º ano: números, operações, frações, medidas e tempo.
import { num } from '../../nucleo/util.js';
import { K, f1, T, R, L, P, C, pol, arco, seta, clara, escura, quebra, TT, rotulada } from '../traco.js';
import { simbolo, CORES } from '../simbolos.js';

/** Relógio de ponteiros pequeno, centrado em (x, y). */
function relogio(x, y, r, hora) {
  const [h, m] = hora.split(':').map(Number); let s = C(x, y, r, K(0)) + C(x, y, r - 6, '#fff');
  for (let i = 0; i < 60; i++) s += L(...pol(x, y, r - 8, 90 - i * 6), ...pol(x, y, r - (i % 5 ? 10.5 : 13), 90 - i * 6), '#17324D', i % 5 ? .8 : 2);
  for (let i = 1; i <= 12; i++) { const [px, py] = pol(x, y, r * .66, 90 - i * 30); s += T(px, py + 4.5, i, { s: 13, w: 800, c: '#17324D' }); }
  return s + L(x, y, ...pol(x, y, r * .36, 90 - (h % 12) * 30 - m / 2), '#17324D', 6) + L(x, y, ...pol(x, y, r * .72, 90 - m * 6), K(1), 3.5) + C(x, y, 5, '#17324D');
}
/** Dígito de sete segmentos num retângulo de 30 × 54. */
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abfgcd' };
function digito(x, y, d) {
  const bh = (px, py) => `M${px} ${py}l4 -4h14l4 4l-4 4h-14z`, bv = (px, py) => `M${px} ${py}l4 4v14l-4 4l-4 -4v-14z`;
  const S = { a: bh(x + 4, y + 4), g: bh(x + 4, y + 27), d: bh(x + 4, y + 50), f: bv(x + 4, y + 5), b: bv(x + 26, y + 5), e: bv(x + 4, y + 28), c: bv(x + 26, y + 28) };
  return Object.entries(S).map(([k, v]) => P(v, '#7CF3D5', '', 0, (SEG[d] || '').includes(k) ? '' : 'opacity=".09"')).join('');
}
const min = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; }, hhmm = v => `${Math.floor(v / 60) % 24}:${String(v % 60).padStart(2, '0')}`;
const HALO = ' stroke="#fff" stroke-width="4" paint-order="stroke"';
const ORD = ['1.º', '2.º', '3.º', '4.º', '5.º', '6.º', '7.º', '8.º'];
/** Caixa tracejada no lugar de um valor escondido. */
const vazio = (x, y, w = 38, a = 24) => R(x - w / 2, y - a / 2, w, a, 7, 'var(--vf)', 'stroke="var(--vs)" stroke-width="2" stroke-dasharray="4 4"');

/** Posições dos objetos numa roda, por filas. */
const FILAS = { 1: [1], 2: [2], 3: [2, 1], 4: [2, 2], 5: [2, 1, 2], 6: [3, 3], 7: [2, 3, 2], 8: [3, 2, 3], 9: [3, 3, 3], 10: [3, 4, 3] };
const filas = k => FILAS[k] || (() => { const c = Math.ceil(Math.sqrt(k)); return Array.from({ length: Math.ceil(k / c) }, (_, i) => Math.min(c, k - i * c)); })();
const OBJ = {
  bola: (x, y, r) => C(x, y, r, K(0)) + C(x - r * .32, y - r * .34, r * .26, '#fff', 'opacity=".55"'),
  maca: (x, y, r) => P(`M${f1(x)} ${f1(y - r * .55)}C${f1(x + r * 1.45)} ${f1(y - r * 1.25)} ${f1(x + r * 1.15)} ${f1(y + r * 1.3)} ${f1(x)} ${f1(y + r * .8)}C${f1(x - r * 1.15)} ${f1(y + r * 1.3)} ${f1(x - r * 1.45)} ${f1(y - r * 1.25)} ${f1(x)} ${f1(y - r * .55)}Z`, K(1)) + L(x, y - r * .5, x + r * .15, y - r * 1.15, '#7A4A1E', Math.max(2, r * .16)) + `<ellipse cx="${f1(x + r * .55)}" cy="${f1(y - r * .95)}" rx="${f1(r * .42)}" ry="${f1(r * .2)}" fill="${K(2)}"/>` + C(x - r * .45, y - r * .1, r * .2, '#fff', 'opacity=".5"'),
  estrela: (x, y, r) => P('M' + Array.from({ length: 10 }, (_, i) => pol(x, y + r * .08, i % 2 ? r * .52 : r * 1.12, 90 + i * 36).map(f1).join(' ')).join('L') + 'Z', K(3), escura(3), 1.5),
};

export default {
  /** Reta vazia com saltos. ini: onde se começa; saltos: [[quanto, texto]]; esconde: índices das paragens (0 = início) ou 's1'… para o valor de um salto; agora: o salto que se está a fazer, a amarelo e com «?»; baixo: arcos baixos, para caber por cima de um teclado. */
  saltos(v, op) {
    v.nomes ??= false; const { ini, saltos, esconde = [], horas, baixo, agora } = v, rot = rotulada(v, op), diz = horas ? hhmm : num;
    const vals = [ini]; for (const [d] of saltos) vals.push(vals.at(-1) + d);
    const ord = [...new Set(vals)].sort((a, b) => a - b), n = ord.length - 1 || 1, W = 360, av = 292, tot = ord.at(-1) - ord[0] || 1, X = new Map([[ord[0], 34]]);
    // Cada intervalo tem, pelo menos, a largura do número que fica por baixo e do texto do seu salto; o resto reparte-se à escala.
    const min = ord.slice(1).map((o, i) => Math.max(horas ? 52 : 46, ...saltos.map(([, t], j) => Math.min(vals[j], vals[j + 1]) === ord[i] && Math.max(vals[j], vals[j + 1]) === o ? 8.8 * String(t).length + 8 : 0))), soma = min.reduce((a, b) => a + b, 0), ap = Math.min(1, av / soma);
    for (let i = 1; i < ord.length; i++) X.set(ord[i], X.get(ord[i - 1]) + min[i - 1] * ap + Math.max(0, av - soma) * (ord[i] - ord[i - 1]) / tot);
    // Arcos que se cruzam: o mais comprido sobe até passar por cima do número do mais curto.
    const arcos = saltos.map((_, i) => { const a = X.get(vals[i]), b = X.get(vals[i + 1]); return { i, a: Math.min(a, b), b: Math.max(a, b), h: 0 }; }), feitos = [];
    for (const c of [...arcos].sort((p, q) => (p.b - p.a) - (q.b - q.a))) {
      c.h = Math.max(24, Math.min(baixo ? 32 : 68, (c.b - c.a) * .5));
      for (const d of feitos) { const m = (d.a + d.b) / 2, f = (m - c.a) / (c.b - c.a || 1); if (f > .08 && f < .92) c.h = Math.max(c.h, (d.h + 30) / (4 * f * (1 - f))); }
      c.h = Math.min(150, c.h); feitos.push(c);
    }
    const alto = i => arcos[i].h, mais = Math.max(...arcos.map(c => c.h)), y = rot ? Math.max(148, mais + 74) : mais + 40; let s = L(10, y, W - 10, y, 'var(--vt)', 2.5) + P(`M${W - 17} ${y - 6}l8 6l-8 6`, 'none', 'var(--vt)', 2.5); const p = {};
    saltos.forEach(([d, t], i) => {
      const a = X.get(vals[i]), b = X.get(vals[i + 1]), m = (a + b) / 2, h = alto(i), cor = K(d < 0 ? 1 : 0), dir = b > a ? 1 : -1;
      const arco = `M${f1(a)} ${y - 5}Q${f1(m)} ${f1(y - 5 - 2 * h)} ${f1(b)} ${y - 8}`, vivo = agora === i + 1; s += (vivo ? P(arco, 'none', '#FFD94D', 12) : '') + P(arco, 'none', cor, 3.5) + P(`M${f1(b - dir * 11)} ${f1(y - 16)}L${f1(b)} ${y - 7}L${f1(b + dir * 1)} ${f1(y - 20)}`, 'none', cor, 3.5);
      const ty = y - 5 - h - 13; s += esconde.includes('s' + (i + 1)) ? vazio(m, ty) + (vivo ? T(m, ty + 6, '?', { s: 17, w: 800 }) : '') : T(m, ty + 6, t, { s: 17, w: 800 });
      p['s' + (i + 1)] = [m, ty - 11, `${ORD[i]} salto`, d < 0 ? 'Salto para trás: subtrai.' : 'Salto para a frente: soma.', 'c'];
    });
    const feito = new Set();
    vals.forEach((v, i) => {
      const x = X.get(v); if (i) p['c' + i] = [x, y + 40, i === saltos.length ? 'chegada' : `${ORD[i - 1].replace('º', 'ª')} paragem`, '', 'b'];
      if (feito.has(v)) return; feito.add(v); const esc = vals.every((u, j) => u !== v || esconde.includes(j));
      s += C(x, y, 5.5, 'var(--vt)') + (esc ? vazio(x, y + 24, horas ? 46 : 38) + (agora && agora === i ? T(x, y + 30, '?', { s: 16, w: 800 }) : '') : T(x, y + 29, diz(v), { s: 16, w: i ? 700 : 800 }));
    });
    return { w: W, h: rot ? y + 116 : y + 44, max: 540, corpo: s, partes: p, alt: `${horas ? 'Linha do tempo' : 'Reta numérica'} que começa em ${esconde.includes(0) ? 'um número escondido' : diz(ini)}, com ${saltos.length} salto${saltos.length > 1 ? 's' : ''}.` };
  },
  /** n rodas com k objetos em cada (obj: 'bola', 'maca' ou 'estrela'); resto: objetos que ficam de fora. */
  grupos(v) {
    v.nomes ??= v.resto ? ['resto'] : false; const { n, k, resto = 0, obj = 'bola' } = v;
    const col = n <= 3 ? n : n === 4 ? 4 : n <= 6 ? 3 : n <= 8 ? 4 : 5, lin = Math.ceil(n / col), W = 360, cw = Math.min(124, 340 / col), rr = cw / 2 - 4, F = filas(k), maxf = Math.max(...F, F.length), passo = rr * 1.5 / Math.max(maxf, 1.9), r = Math.min(13, passo * .4), y0 = 30;
    let s = '';
    for (let i = 0; i < n; i++) {
      const l = Math.floor(i / col), nl = Math.min(col, n - l * col), cx = W / 2 + (i % col - (nl - 1) / 2) * cw, cy = y0 + rr + l * cw;
      s += C(cx, cy, rr, clara(0, 9), `stroke="var(--vs)" stroke-width="2.5"`);
      F.forEach((q, a) => { for (let b = 0; b < q; b++) s += OBJ[obj](cx + (b - (q - 1) / 2) * passo, cy + (a - (F.length - 1) / 2) * passo, r); });
    }
    let y = y0 + lin * cw; const cx0 = W / 2 - (Math.min(col, n) - 1) / 2 * cw, p = { roda: [cx0, y0 + 2, 'grupo', 'Todos os grupos têm a mesma quantidade.', 'c'] };
    if (resto) { const q = Math.min(34, 320 / resto), w = resto * q + 16; s += R(W / 2 - w / 2, y + 6, w, 40, 12, 'var(--vf)', 'stroke="var(--vs)" stroke-width="2" stroke-dasharray="5 5"'); for (let i = 0; i < resto; i++) s += OBJ[obj](W / 2 + (i - (resto - 1) / 2) * q, y + 26, Math.min(11, q * .36)); p.resto = [W / 2, y + 46, 'resto', 'O que sobra: não chega para mais um grupo completo.', 'b']; y += 80; }
    return { w: W, h: y + 8, max: 520, corpo: s, partes: p, alt: `${n} grupos com ${k} em cada um${resto ? ` e ${resto} de fora` : ''}.` };
  },
  /** Parede de frações. linhas: em quantas partes se divide cada fila; pinta: [[partes, quantas]]. */
  parede({ linhas = [1, 2, 4, 8], pinta = [] }) {
    const W = 340, a = linhas.length > 6 ? 40 : 46; let s = '';
    linhas.forEach((d, i) => {
      const q = 332 / d, pin = pinta.find(x => x[0] === d)?.[1] || 0, y = 4 + i * a;
      for (let j = 0; j < d; j++) { const x = 4 + j * q, on = j < pin, cx = x + q / 2, c = on ? '#fff' : 'var(--vt)'; s += R(x + 1.5, y + 1.5, q - 3, a - 3, 7, on ? escura(i, 88) : clara(i, 16), `stroke="${escura(i, 88)}" stroke-width="1.5"`); s += d === 1 ? T(cx, y + a / 2 + 6, '1', { s: 18, w: 800, c }) : T(cx, y + a / 2 - 4, '1', { s: 14, w: 800, c }) + L(cx - 8, y + a / 2, cx + 8, y + a / 2, c, 1.8) + T(cx, y + a / 2 + 15, d, { s: 14, w: 800, c }); }
    });
    return { w: W, h: linhas.length * a + 8, max: 520, corpo: s, partes: {}, alt: `Parede de frações com filas divididas em ${linhas.join(', ')} partes iguais${pinta.length ? '; ' + pinta.map(([d, q]) => `${q} de ${d} pintadas`).join(', ') : ''}.` };
  },
  /** Quadro de 1 a 100, só com as linhas que os números pedem (mínimo 50). pinta: números pintados; esconde: casas em branco; ate: último número. */
  cem({ pinta = [], esconde = [], ate }) {
    const q = 34, n = Math.min(10, Math.max(5, Math.ceil((ate || Math.max(0, ...pinta, ...esconde)) / 10))); let s = R(2, 2, 10 * q + 4, n * q + 4, 10, 'var(--vf)');
    for (let i = 0; i < n * 10; i++) { const n = i + 1, x = 4 + i % 10 * q, y = 4 + Math.floor(i / 10) * q, on = pinta.includes(n), e = esconde.includes(n); s += R(x + 1, y + 1, q - 2, q - 2, on ? 16 : 5, on ? escura(0, 92) : '#fff', e ? `stroke="${K(1)}" stroke-width="2.5" stroke-dasharray="4 3"` : ''); if (!e) s += T(x + q / 2, y + q / 2 + 5, n, { s: 14, w: on ? 800 : 500, c: on ? '#fff' : 'var(--vt)' }); }
    return { w: 348, h: n * q + 8, max: 480, corpo: s, partes: {}, alt: `Quadro dos números de 1 a ${n * 10}${pinta.length ? ` com ${pinta.length} números pintados` : ''}${esconde.length ? ` e ${esconde.length} casas em branco` : ''}.` };
  },
  /** Régua em centímetros com um objeto de `de` a `ate` (obj: 'lapis', 'folha' ou 'borracha'). */
  regua({ de = 0, ate = 7, max, obj = 'lapis' }) {
    const M = Math.max(5, max || Math.ceil(ate) + 2), W = 380, x0 = 20, cm = 340 / M, x = v => x0 + v * cm, a = x(de), b = x(ate), c = b - a, y = 112; let s = '';
    if (obj === 'lapis') { const pt = Math.min(30, c * .3), g = Math.min(14, c * .14); s += R(a, 52, g + 4, 28, 6, K(5)) + R(a + g, 52, 6, 28, 0, '#B9C3CD') + R(a + g + 6, 52, c - g - 6 - pt, 28, 0, K(3)) + R(a + g + 6, 61, c - g - 6 - pt, 10, 0, '#fff', 'opacity=".25"') + P(`M${f1(b - pt)} 52L${f1(b)} 66L${f1(b - pt)} 80Z`, '#EBCB9B') + P(`M${f1(b - pt * .34)} ${f1(66 - 14 * .34)}L${f1(b)} 66L${f1(b - pt * .34)} ${f1(66 + 14 * .34)}Z`, '#2B2F38'); }
    else if (obj === 'folha') { const i = a + c * .16; s += L(a, 66, i + 4, 66, escura(2, 60), 4) + P(`M${f1(i)} 66C${f1(i + c * .2)} 30 ${f1(b - c * .25)} 36 ${f1(b)} 66C${f1(b - c * .25)} 96 ${f1(i + c * .2)} 102 ${f1(i)} 66Z`, K(2)) + L(i, 66, b - 8, 66, '#fff', 2, 'opacity=".7"'); for (const q of [.2, .4, .6]) { const px = i + (b - i) * q; s += L(px, 66, px + (b - i) * .1, 53, '#fff', 1.6, 'opacity=".55"') + L(px, 66, px + (b - i) * .1, 79, '#fff', 1.6, 'opacity=".55"'); } }
    else s += R(a, 50, c, 34, 7, K(1)) + R(a + c * .38, 50, c * .62, 34, 7, K(0)) + R(a + c * .38, 50, Math.min(10, c * .2), 34, 0, K(0)) + R(a + 5, 55, Math.max(0, c - 10), 6, 3, '#fff', 'opacity=".35"');
    for (const v of [a, b]) s += L(v, 42, v, y, 'var(--vt)', 1.5, 'stroke-dasharray="3 4"');
    s += R(6, y, W - 12, 56, 8, clara(3, 26), `stroke="${escura(3)}" stroke-width="2"`);
    for (let i = 0; i <= M * 10; i++) { if (cm < 14 && i % 5) continue; const v = x(i / 10); s += L(v, y + 1, v, y + (i % 10 === 0 ? 22 : i % 5 === 0 ? 16 : 10), 'var(--vt)', i % 10 ? 1 : 1.8); }
    const cada = cm < 21 ? (cm < 9 ? 5 : 2) : 1; for (let i = 0; i <= M; i += cada) s += T(x(i), y + 40, i, { s: 14, w: 700 });
    s += T(W - 20, y + 53, 'cm', { s: 13, c: 'var(--v2)' });
    return { w: W, h: 176, max: 560, corpo: s, partes: { inicio: [a, 42, 'início', 'Vê em que número começa: nem sempre é no zero.', 'c'], fim: [b, 42, 'fim', 'Vê em que número acaba.', 'c'] }, alt: `Um objeto medido com uma régua em centímetros até ${M}.` };
  },
  /** Dois relógios (de, ate) com uma seta entre eles; barra: true mostra antes a barra do tempo, de quarto em quarto de hora. */
  duracao({ de, ate, barra }) {
    if (barra) {
      const A = de ? min(de) : 0; let B = ate ? min(ate) : A + 60; if (B <= A) B += 1440;
      const i = Math.floor(A / 60) * 60, f = Math.max(i + 60, Math.ceil(B / 60) * 60), n = (f - i) / 15, x = v => 24 + (v - i) / (f - i) * 332, y = 66; let s = '';
      for (let k = 0; k < n; k++) { const v = i + k * 15, on = de && v + 15 > A && v < B; s += R(x(v) + 1, y, 332 / n - 2, 36, 5, clara(on ? 0 : Math.floor(k / 4) % 2 ? 2 : 3, 14)); }
      if (de) s += R(x(A), y, x(B) - x(A), 36, 5, K(0), 'opacity=".85"');
      for (let k = 1; k < n; k++) s += L(x(i + k * 15), y, x(i + k * 15), y + 36, '#fff', 2);
      const cada = Math.ceil((f - i) / 60 / 6);
      for (let v = i; v <= f; v += 60) { s += L(x(v), y - 6, x(v), y + 44, 'var(--vt)', 2.5); if ((v - i) / 60 % cada === 0) s += T(x(v), y + 64, de ? hhmm(v) : `${v - i} min`, { s: 14, w: 800 }); }
      if (!de) for (let v = 15; v < 60; v += 15) s += T(x(v), y + 64, v, { s: 14 });
      else if (f - i <= 180) for (let v = i + 30; v < f; v += 60) s += T(x(v), y + 62, ':30', { s: 13, c: 'var(--v2)' });
      return { w: 380, h: 144, max: 560, corpo: s, partes: de ? { inicio: [x(A), y, 'início', '', 'c'], fim: [x(B), y, 'fim', '', 'c'] } : { quarto: [x(i + 7.5), y + 6, 'um quarto de hora', '15 minutos.', 'c'] }, alt: de ? `Barra do tempo das ${de} às ${ate}, dividida em quartos de hora.` : 'Barra de uma hora dividida em quatro quartos de 15 minutos.' };
    }
    const s = relogio(76, 80, 72, de) + relogio(304, 80, 72, ate) + seta(158, 80, 222, 80, K(2), 5);
    return { w: 380, h: 184, max: 560, corpo: s, partes: { inicio: [76, 152, 'início', '', 'b'], fim: [304, 152, 'fim', '', 'b'], tempo: [190, 74, 'duração', 'O tempo que passou. Conta aos saltos: até à hora certa e depois o resto.', 'c'] }, alt: 'Dois relógios de ponteiros com uma seta do primeiro para o segundo.' };
  },
  /** Relógio digital: h 'HH:MM'. */
  digital({ h: hora }) {
    const [a, b] = hora.split(':').map(v => v.padStart(2, '0'));
    let s = R(50, 118, 34, 12, 5, '#2B3352') + R(236, 118, 34, 12, 5, '#2B3352') + R(132, 6, 56, 14, 7, K(1)) + R(20, 14, 280, 110, 24, K(0)) + R(20, 14, 280, 45, 24, '#fff', 'opacity=".14"') + R(34, 28, 252, 82, 14, '#10233F');
    s += digito(72, 42, a[0]) + digito(112, 42, a[1]) + C(160, 58, 4.5, '#7CF3D5') + C(160, 80, 4.5, '#7CF3D5') + digito(178, 42, b[0]) + digito(218, 42, b[1]);
    return { w: 320, h: 176, max: 420, corpo: s, partes: { horas: [83, 122, 'horas', 'Os dois algarismos da esquerda.', 'b'], minutos: [237, 122, 'minutos', 'Os dois algarismos da direita.', 'b'] }, alt: `Relógio digital a marcar ${a}:${b}.` };
  },
  /** Mês em grelha, semana a começar à segunda. inicio: dia da semana do dia 1 (1 = segunda … 7 = domingo); lg: língua dos dias. */
  calendario({ mes, inicio = 1, dias = 31, marca = [], esconde = [], lg }) {
    const q = 48, a = 36, lin = Math.ceil((inicio - 1 + dias) / 7), h = 74 + lin * a + 8; let s = R(2, 2, 342, h - 4, 14, '#fff', 'stroke="var(--vg)" stroke-width="2"') + P(`M2 16q0 -14 14 -14h314q14 0 14 14v24H2Z`, escura(1, 90)) + T(173, 27, mes, { s: 18, w: 800, c: '#fff' });
    s += R(5 + 5 * q, 44, 2 * q, h - 50, 8, clara(1, 12));
    (lg === 'en' ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : lg === 'fr' ? ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'] : ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom']).forEach((d, i) => { s += T(5 + i * q + q / 2, 62, d, { s: 14, w: 800, c: 'var(--v2)' }); });
    for (let d = 1; d <= dias; d++) { const k = inicio - 2 + d, x = 5 + k % 7 * q + q / 2, y = 74 + Math.floor(k / 7) * a + a / 2; if (marca.includes(d)) s += C(x, y, 16, clara(0, 25), `stroke="${K(0)}" stroke-width="3"`); s += esconde.includes(d) ? vazio(x, y, 32, 27) : T(x, y + 5.5, d, { s: 16, w: marca.includes(d) ? 800 : 500 }); }
    return { w: 346, h, max: 480, corpo: s, partes: {}, alt: `Calendário de um mês de ${mes} com ${dias} dias.` };
  },
  /** Recipiente graduado. cap: capacidade; nivel: quanto tem; passo: de quanto em quanto há um número; u: unidade. */
  jarro({ cap = 1000, nivel = 0, passo = 100, u = 'ml' }) {
    const n = Math.max(1, Math.round(cap / passo)), x = 72, w = 156, y0 = 250, H = 204, y = v => y0 - Math.max(0, Math.min(cap, v)) / cap * H, cada = Math.ceil(n / 10);
    const corpo = `M${x} 24V246q0 18 18 18h${w - 36}q18 0 18 -18V24`;
    let s = P(`M${x + w} 66h18q20 0 20 20v72q0 24 -38 46`, 'none', 'var(--vs)', 12) + P(corpo + 'Z', '#F4F8FC');
    if (nivel > 0) s += R(x + 5, y(nivel), w - 10, y0 - y(nivel) + 8, 6, clara(0, 45)) + L(x + 5, y(nivel), x + w - 5, y(nivel), K(0), 3.5);
    s += R(x + w - 30, 34, 12, 206, 6, '#fff', 'opacity=".55"') + P(`M${x - 14} 16q14 0 14 14` + corpo.slice(corpo.indexOf('V')), 'none', 'var(--vs)', 4);
    const meio = n <= 10 ? 2 : 1; for (let i = 0; i <= n * meio; i++) { const v = i * passo / meio, g = i % meio === 0, num_ = g && (i / meio) % cada === 0; if (v > cap) break; s += L(x + 6, y(v), x + (g ? 30 : 18), y(v), 'var(--vt)', g ? 2 : 1.3); if (num_ && v) s += T(x + 36, y(v) + 5, num(v), { a: 'start', s: 14, w: 700, x: HALO }); }
    s += T(x + w / 2 + 22, 38, u, { s: 17, w: 800, c: 'var(--v2)' });
    return { w: 330, h: 272, max: 420, corpo: s, partes: { nivel: [x + w - 36, y(nivel), 'nível', 'Lê o número que está à mesma altura que o líquido.', 'd'] }, alt: `Recipiente graduado até ${num(cap)} ${u}, de ${num(passo)} em ${num(passo)}, com líquido.` };
  },
  /** Balança de cozinha ({g, max}) ou de dois pratos ({esq, dir}: números são pesos em gramas, textos são embrulhos). */
  pesos(v) {
    v.nomes ??= false; const { g = 0, max = 2000, esq, dir } = v;
    if (esq) {
      const prato = (cx, itens) => { const lg = itens.map(v => typeof v === 'number' ? Math.max(String(v).length * 9 + 14, Math.min(48, 30 + Math.log10(Math.max(1, v)) * 5)) : 44), tot = lg.reduce((a, b) => a + b + 4, -4), k = Math.min(1, 150 / tot); let x = cx - tot * k / 2, o = ''; itens.forEach((v, i) => { const w = lg[i] * k, a = typeof v === 'number' ? w * .72 + 6 : 42, m = x + w / 2; o += typeof v === 'number' ? R(m - 7, 112 - a - 8, 14, 11, 4, '#56657A') + P(`M${f1(x + w * .14)} ${f1(112 - a)}h${f1(w * .72)}L${f1(x + w)} 112h-${f1(w)}Z`, '#6E7F96') + T(m, 112 - a / 2 + 5, v, { s: w < 36 ? 13 : 14, w: 800, c: '#fff' }) : R(x, 112 - a, w, a, 7, K(1)) + T(m, 112 - a / 2 + 7, v, { s: 20, w: 800, c: '#fff' }); x += w + 4 * k; }); return o + P(`M${cx - 82} 112h164q-6 15 -28 15h-108q-22 0 -28 -15z`, K(0)) + L(cx, 127, cx, 160, 'var(--vs)', 7); };
      const s = L(92, 162, 288, 162, K(3), 10) + P('M190 162l22 50h-44z', '#56657A') + R(130, 208, 120, 14, 7, '#56657A') + prato(92, [esq].flat()) + prato(288, [dir].flat()) + C(190, 162, 8, '#fff', `stroke="${escura(3)}" stroke-width="4"`);
      return { w: 380, h: 228, max: 540, corpo: s, partes: {}, alt: `Balança de dois pratos em equilíbrio: de um lado ${[esq].flat().join(', ')}; do outro ${[dir].flat().join(', ')}.` };
    }
    const passo = [50, 100, 200, 250, 500, 1000].find(v => max / v <= 10) || max / 10, sub = passo === 50 || passo === 200 || passo === 1000 ? 4 : 5, a = v => 225 - Math.max(0, Math.min(max, v)) / max * 270, cx = 160, cy = 180;
    let s = R(98, 36, 124, 14, 6, '#8FA3B3') + R(150, 46, 20, 34, 3, '#8FA3B3') + P('M128 36q-12 -32 16 -28h32q28 -4 16 28z', K(3)) + R(146, 8, 28, 7, 3, escura(3)) + R(36, 66, 248, 240, 36, K(2)) + R(36, 66, 248, 70, 36, '#fff', 'opacity=".12"') + C(cx, cy, 108, '#fff', `stroke="${escura(2)}" stroke-width="5"`);
    s += L(...pol(cx, cy, 16, a(g) + 180), ...pol(cx, cy, 92, a(g)), K(1), 4.5);
    for (let i = 0; i <= Math.round(max / passo * sub); i++) { const v = i * passo / sub, g_ = i % sub === 0; s += L(...pol(cx, cy, 100, a(v)), ...pol(cx, cy, g_ ? 89 : 94, a(v)), 'var(--vt)', g_ ? 2.4 : 1.2); if (g_) { const [px, py] = pol(cx, cy, 74, a(v)); s += T(px, py + 4.5, v, { s: 13, w: 800, x: HALO }); } }
    s += T(cx, cy + 62, 'g', { s: 20, w: 800, c: 'var(--v2)' }) + C(cx, cy, 9, 'var(--vt)') + R(62, 302, 34, 12, 5, '#2B3352') + R(224, 302, 34, 12, 5, '#2B3352');
    return { w: 320, h: 318, max: 420, corpo: s, partes: { ponteiro: [...pol(cx, cy, 34, a(g)), 'ponteiro', 'Aponta para o peso.', 'b'] }, alt: `Balança de cozinha que vai até ${max} gramas, com um ponteiro.` };
  },
  /** Figura pintada em papel quadriculado (l filas, c colunas). forma: vértices [x, y]; celas: quadrículas [x, y]. */
  quadriculado(v) {
    v.nomes ??= false; const { l = 6, c = 8, forma, celas, unidade } = v;
    const q = Math.min(42, 340 / c, 300 / l), W = 360, x0 = (W - c * q) / 2, y0 = 34, X = v => x0 + v * q, Y = v => y0 + v * q; let s = R(x0, y0, c * q, l * q, 0, '#FBFCFE'), p = {}, lados = [];
    if (celas) { const tem = new Set(celas.map(String)); for (const [i, j] of celas) { s += R(X(i), Y(j), q, q, 0, clara(0, 34)); for (const [viz, a, b, d, e] of [[[i, j - 1], i, j, i + 1, j], [[i + 1, j], i + 1, j, i + 1, j + 1], [[i, j + 1], i, j + 1, i + 1, j + 1], [[i - 1, j], i, j, i, j + 1]]) if (!tem.has(String(viz))) lados.push([a, b, d, e]); } }
    else if (forma) s += P('M' + forma.map(([a, b]) => `${f1(X(a))} ${f1(Y(b))}`).join('L') + 'Z', clara(0, 34));
    for (let i = 0; i <= c; i++) s += L(X(i), y0, X(i), Y(l), '#C5D2DE', 1.2); for (let j = 0; j <= l; j++) s += L(x0, Y(j), X(c), Y(j), '#C5D2DE', 1.2);
    if (forma && !celas) lados = forma.map((a, i) => [...a, ...forma[(i + 1) % forma.length]]);
    for (const [a, b, d, e] of lados) s += L(X(a), Y(b), X(d), Y(e), K(0), 4);
    if (forma && !celas && forma.length <= 6) { const mx = forma.reduce((t, v) => t + v[0], 0) / forma.length, my = forma.reduce((t, v) => t + v[1], 0) / forma.length; lados.forEach(([a, b, d, e], i) => { const u = (a + d) / 2, v = (b + e) / 2; p['l' + (i + 1)] = [X(u), Y(v), `lado ${i + 1}`, '', Math.abs(u - mx) * c > Math.abs(v - my) * l ? (u < mx ? 'e' : 'd') : (v < my ? 'c' : 'b')]; }); }
    let h = Y(l) + 30;
    if (unidade) { const y = Y(l) + 16, x = x0; s += L(x, y, x + q, y, 'var(--vt)', 2.5) + L(x, y - 6, x, y + 6) + L(x + q, y - 6, x + q, y + 6) + T(x + q + 10, y + 5, unidade, { a: 'start', s: 15, w: 800 }); h += 6; }
    return { w: W, h, max: 520, corpo: s, partes: p, alt: `Figura pintada em papel quadriculado${unidade ? `; o lado de cada quadrícula mede ${unidade}` : ''}.` };
  },
  /** Quadro de ordens. ate: a maior ordem ('UM', 'C', 'D'); esconde: ordens sem algarismo. */
  ordens({ n, ate, esconde = [] }) {
    const O = ['UM', 'C', 'D', 'U'], N = { UM: ['milhares', '1 UM = 1000 unidades.'], C: ['centenas', '1 C = 100 unidades.'], D: ['dezenas', '1 D = 10 unidades.'], U: ['unidades', ''] }, tam = Math.max(String(n).length, ate ? 4 - O.indexOf(ate) : 1), cols = O.slice(4 - Math.min(4, tam)), d = String(n).padStart(cols.length, ' ').slice(-cols.length), q = 82, W = 340, x0 = (W - cols.length * q) / 2, p = {}; let s = '';
    cols.forEach((o, i) => { const k = O.indexOf(o), x = x0 + i * q, m = x + q / 2, c = [4, 0, 1, 2][k]; s += R(x + 3, 40, q - 6, 118, 12, clara(c, 14), `stroke="${escura(c, 85)}" stroke-width="2"`) + P(`M${f1(x + 3)} 52q0 -12 12 -12h${q - 30}q12 0 12 12v26h-${q - 6}Z`, escura(c, 85)) + T(m, 67, o, { s: 20, w: 800, c: '#fff' }); s += esconde.includes(o) ? vazio(m, 118, 42, 52) : T(m, 136, d[i].trim(), { s: 48, w: 800 }); p[o] = [m, i % 2 ? 158 : 40, N[o][0], N[o][1], i % 2 ? 'b' : 'c']; });
    return { w: W, h: 200, max: 480, corpo: s, partes: p, alt: `Quadro de ordens (${cols.join(', ')})${esconde.length ? ' com uma casa em branco' : ` com o número ${n}`}.` };
  },
  /** Conta em pé. op: '+', '−' ou '×' (b com um algarismo); vao: mostra os transportes; resultado: false deixa por fazer. */
  conta({ op = '+', a, b, vao, resultado = true }, op_) {
    const menos = op === '−' || op === '-', vezes = op === '×' || op === 'x', r = vezes ? a * b : menos ? a - b : a + b, n = Math.max(...[a, b, r].map(v => String(Math.abs(v)).length)), q = 36, x1 = 196, X = i => x1 - i * q, dig = (v, i) => i < String(v).length ? +String(v).at(-1 - i) : null;
    const linha = (v, y, c) => [...String(v)].reverse().map((d, i) => T(X(i), y, d, { s: 34, w: 800, c })).join(''), peq = (x, y, t) => C(x, y - 5, 10, clara(1, 26)) + T(x, y, t, { s: 14, w: 800 });
    let s = linha(a, 70) + linha(b, 116) + T(X(n - 1) - q, 116, menos ? '−' : vezes ? '×' : '+', { s: 32, w: 800 }) + L(X(n - 1) - q - 16, 144, x1 + 20, 144, 'var(--vt)', 3.5), t = null, vai = 0;
    for (let i = 0; i < n; i++) {
      if (menos) { const d = (dig(a, i) || 0) - (dig(b, i) || 0) - vai; vai = d < 0 ? 1 : 0; if (vai && vao) { s += peq(X(i) - 15, 46, '1') + peq(X(i + 1) + 15, 136, '1'); t ||= [X(i) - 15, 41]; } }
      else { vai = Math.floor((vezes ? (dig(a, i) || 0) * b + vai : (dig(a, i) || 0) + (dig(b, i) || 0) + vai) / 10); if (vai && vao && i < Math.max(String(a).length, String(b).length) - 1) { s += peq(X(i + 1), 30, vai); t ||= [X(i + 1), 25]; } }
    }
    if (resultado) s += linha(r, 186); else s += R(X(n - 1) - 16, 154, n * q - 4, 40, 10, 'var(--vf)');
    const nomes = menos ? ['aditivo', 'diferença'] : vezes ? ['fatores', 'produto'] : ['parcelas', 'soma'], p = { parcelas: [x1 + 18, 82, nomes[0], '', 'd'], resultado: [x1 + 18, 175, nomes[1], '', 'd'] };
    if (menos) { p.parcelas = [x1 + 18, 58, 'aditivo', 'O número de onde se tira.', 'd']; p.subtrativo = [x1 + 18, 108, 'subtrativo', 'O número que se tira.', 'd']; }
    if (t && !menos) p.transporte = [t[0], t[1], 'transporte', 'O «e vai um»: conta-se na coluna a seguir.', 'c'];
    if (op_?.toca) { const xe = X(n - 1) - 20, lw = x1 + 20 - xe, ret = { parcelas: menos ? [xe, 40, lw, 40] : [xe, 40, lw, 86], subtrativo: [xe, 86, lw, 40], resultado: [xe, 153, lw, 44], transporte: t && [t[0] - 16, t[1] - 15, 32, 30] }; for (const k in p) if (ret[k]) p[k][5] = ret[k]; }
    return { w: 360, h: 206, max: 420, corpo: s, partes: p, alt: `Conta em pé: ${num(a)} ${menos ? 'menos' : vezes ? 'vezes' : 'mais'} ${num(b)}${resultado ? '' : ', por fazer'}.` };
  },
  /** Problema em barras; um valor «?» (ou em falta) é o que se procura.
   *  juntar {partes, total} · tirar {total, tirou, resta} · comparar {a, b, dif, quem} · grupos {n, cada, total} · dois-passos {partes, tirou, resta} · resto {total, partes: [gasto, gasto, sobra], fracoes: ['1/4', '1/3']}: a segunda fração é do resto */
  modelo({ tipo = 'juntar', partes = [], total = '?', tirou, resta = '?', a, b, dif = '?', quem = [], n, cada, maior, de, ate, dura, juntos, fracoes = [] }) {
    const W = 360, con = v => typeof v === 'number', txt = v => con(v) ? num(v) : '?';
    const barra = (x, y, w, v, i) => con(v) ? R(x + 1, y, w - 2, 44, 8, escura(i, 90)) + T(x + w / 2, y + 29, num(v), { s: w < 48 ? 14 : 19, w: 800, c: '#fff' }) : R(x + 2, y + 1, w - 4, 42, 8, clara(3, 22), `stroke="${escura(3)}" stroke-width="2.5" stroke-dasharray="6 5"`) + T(x + w / 2, y + 30, '?', { s: 22, w: 800 });
    const larguras = (vs, tot, L_ = 328) => { const sab = vs.filter(con).reduce((s, v) => s + v, 0), k = vs.filter(v => !con(v)).length, r = k ? Math.max(con(tot) && tot > sab ? (tot - sab) / k : sab / Math.max(1, vs.length - k) * .8, 1) : 0, t = vs.map(v => con(v) ? v : r), S = t.reduce((s, v) => s + v, 0) || 1, m = t.map(v => Math.max(v / S, Math.min(.16, 1 / vs.length))), F = m.reduce((s, v) => s + v, 0); return m.map(v => v / F * L_); };
    const chave = (x, w, y, v, cima) => { const d = cima ? -1 : 1, m = x + w / 2; return P(`M${f1(x + 2)} ${y}q0 ${8 * d} 8 ${8 * d}H${f1(m - 7)}q7 0 7 ${7 * d}q0 ${-7 * d} 7 ${-7 * d}H${f1(x + w - 10)}q8 0 8 ${-8 * d}`, 'none', 'var(--vs)', 2.2) + T(m, y + (cima ? -21 : 36), /[a-z]/.test(v) ? v : txt(v), { s: 20, w: 800 }); };
    const fila = (vs, ws, y, cor = 0) => { let x = 16; return vs.map((v, i) => { const o = barra(x, y, ws[i], v, cor + i); x += ws[i]; return o; }).join(''); };
    let s, h, alt;
    if (tipo === 'tempo') {
      const cx = (x, t, i) => (t === '?' ? R(x + 1, 27, 92, 44, 12, clara(3, 22), `stroke="${escura(3)}" stroke-width="2.5" stroke-dasharray="6 5"`) : R(x, 26, 94, 46, 12, escura(i, 90))) + T(x + 47, 57, t, { s: t === '?' ? 24 : 20, w: 800, c: t === '?' ? 'var(--vt)' : '#fff' });
      s = cx(8, de, 0) + cx(258, ate, 1) + seta(110, 49, 248, 49, 'var(--vs)', 4) + (dura === '?' ? R(153, 5, 48, 32, 9, clara(3, 22), `stroke="${escura(3)}" stroke-width="2.5" stroke-dasharray="6 5"`) + T(177, 29, '?', { s: 20, w: 800 }) : T(178, 32, dura, { s: 18, w: 800 })) + T(55, 92, 'começa', { s: 14, c: 'var(--v2)' }) + T(305, 92, 'acaba', { s: 14, c: 'var(--v2)' });
      h = 100; alt = 'Linha do tempo com a hora em que começa, a duração e a hora em que acaba.';
    } else if (tipo === 'agrupar' && !con(n)) {
      s = chave(16, 328, 46, total, true); for (let i = 0; i < 3; i++) s += barra(16 + i * 66, 52, 66, cada, 0);
      s += R(216, 53, 126, 42, 8, clara(3, 22), `stroke="${escura(3)}" stroke-width="2.5" stroke-dasharray="6 5"`) + T(279, 80, '…', { s: 24, w: 800 }) + T(180, 122, `? grupos de ${txt(cada)}`, { s: 15, w: 700 }); h = 134; alt = `Uma barra com o todo, cortada em grupos de ${txt(cada)}. Não se sabe quantos são.`;
    } else if (tipo === 'comparar') {
      const max = Math.max(...[a, b].filter(con), 1), va = con(a) ? a : con(b) && con(dif) ? b + dif : max * 1.4, vb = con(b) ? b : con(a) && con(dif) ? (maior === 'b' ? a + dif : a - dif) : max * (maior === 'b' ? 1.4 : .6), m = Math.max(va, vb), wx = juntos == null ? 328 : 270, wa = Math.max(60, va / m * wx), wb = Math.max(60, vb / m * wx), cur = Math.min(wa, wb), lon = Math.max(wa, wb), yc = wa < wb ? 30 : 112;
      s = T(16, 20, quem[0] || '', { a: 'start', s: 15, w: 800 }) + barra(16, 30, wa, a, 0) + T(16, 102, quem[1] || '', { a: 'start', s: 15, w: 800 }) + barra(16, 112, wb, b, 1);
      if (lon - cur > 8) { const x = 16 + cur, w = lon - cur; s += R(x + 2, yc + 2, w - 4, 40, 8, 'none', 'stroke="var(--vs)" stroke-width="2" stroke-dasharray="5 5"') + (w >= 40 ? T(x + w / 2, yc + 29, txt(dif), { s: 19, w: 800 }) : chave(x, w, yc + 48, dif)); }
      if (juntos != null) s += P(`M${20 + wx} 32q8 0 8 8V${84}q0 8 8 8q-8 0 -8 8V146q0 8 -8 8`, 'none', 'var(--vs)', 2.2) + (con(juntos) ? T(326, 99, num(juntos), { s: 20, w: 800 }) : R(311, 72, 40, 40, 8, clara(3, 22), `stroke="${escura(3)}" stroke-width="2.5" stroke-dasharray="6 5"`) + T(331, 100, '?', { s: 22, w: 800 }));
      h = 176; alt = 'Duas barras para comparar duas quantidades' + (juntos != null ? ' e saber quanto são juntas.' : '.');
    } else if (tipo === 'grupos' || tipo === 'agrupar') {
      const q = 328 / n, curto = con(cada) && String(cada).length * 11 > q - 6;
      s = chave(16, 328, 46, total, true); for (let i = 0; i < n; i++) s += i && curto ? R(16 + i * q + 1, 52, q - 2, 44, 6, escura(0, 90)) : barra(16 + i * q, 52, q, cada, 0);
      s += T(180, 122, tipo === 'agrupar' ? `${n} grupos de ${txt(cada)}` : `${txt(n)} partes iguais`, { s: 14, c: 'var(--v2)' }); h = 134; alt = `Uma barra dividida em ${n} partes iguais.`;
    } else if (tipo === 'tirar') {
      const vs = [tirou ?? '?', resta], ws = larguras(vs, total);
      s = chave(16, 328, 46, total, true) + fila(vs, ws, 52, 1); h = 108; alt = 'Uma barra com o todo, dividida no que se tira e no que fica.';
    } else if (tipo === 'resto') {
      const ws = larguras(partes); let x = 16;
      s = chave(16, 328, 46, total, true) + ws.map((w, i) => { const m = x + w / 2, f = fracoes[i]?.split('/'), o = f ? R(x + 1, 52, w - 2, 44, 8, escura(i, 90)) + T(m, 71, f[0], { s: 16, w: 800, c: '#fff' }) + L(m - 9, 75, m + 9, 75, '#fff', 2) + T(m, 91, f[1], { s: 16, w: 800, c: '#fff' }) : barra(x, 52, w, '?', i); x += w; return o; }).join('') + chave(16 + ws[0], 328 - ws[0], 102, 'resto');
      h = 146; alt = `Uma barra com o todo: primeiro tira-se ${fracoes[0]}; depois tira-se ${fracoes[1]} do resto.`;
    } else if (tipo === 'dois-passos') {
      const soma = partes.every(con) ? partes.reduce((s, v) => s + v, 0) : '?', ws = larguras(partes), vs = [tirou, resta], w2 = larguras(vs, soma);
      s = chave(16, 328, 46, '?', true) + fila(partes, ws, 52) + L(16, 108, 344, 108, 'var(--vg)', 2) + fila(vs, w2, 120, 4) + T(16, 184, 'sai', { a: 'start', s: 14, c: 'var(--v2)' }) + T(344, 184, 'fica', { a: 'end', s: 14, c: 'var(--v2)' }); h = 194; alt = 'Problema de dois passos em duas barras: primeiro junta-se, depois tira-se.';
    } else {
      const ws = larguras(partes, total);
      s = fila(partes, ws, 8) + chave(16, 328, 58, total); h = 102; alt = `Uma barra com ${partes.length} partes e o total por baixo.`;
    }
    return { w: W, h, max: 520, corpo: s, partes: {}, alt };
  },
  /** Padrão que cresce. termos: quantos elementos tem cada figura; forma: 'quadrados', 'pontos' ou 'fosforos'; ate: quantas posições (as que faltam levam «?»); pede: só a figura que se pergunta, depois de «…». */
  sequencia({ termos, forma = 'quadrados', ate = termos.length, pede }) {
    const salta = pede > termos.length + 1; if (pede) ate = salta ? termos.length + 1 : pede;
    const quad = termos.every(n => Number.isInteger(Math.sqrt(n))) && termos.length > 1, tri = !quad && termos.every(n => Number.isInteger(Math.sqrt(8 * n + 1))) && termos.length > 1, cubos = termos.every(n => (n - 1) % 3 === 0);
    const figs = termos.map(n => {
      if (forma === 'fosforos') { const k = cubos ? (n - 1) / 3 : (n - 1) / 2, seg = []; if (cubos) for (let i = 0; i < k; i++) { seg.push([i, 0, i + 1, 0], [i, 1, i + 1, 1], [i + 1, 0, i + 1, 1]); if (!i) seg.push([0, 0, 0, 1]); } else for (let i = 0; i < k; i++) { const x = i / 2, up = i % 2 === 0; if (!i) seg.push([0, 1, .5, 0]); seg.push(up ? [x, 1, x + 1, 1] : [x, 0, x + 1, 0], [x + .5, up ? 0 : 1, x + 1, up ? 1 : 0]); } return { seg, w: cubos ? k : (k + 1) / 2, h: 1 }; }
      let c = [];
      if (quad) { const k = Math.sqrt(n); for (let i = 0; i < n; i++) c.push([i % k, Math.floor(i / k)]); }
      else if (tri) for (let l = 0; c.length < n; l++) for (let i = 0; i <= l; i++) c.push([i, l]);
      else { const base = Math.ceil((n + 1) / 2); for (let i = 0; i < base; i++) c.push([i, 0]); for (let i = 1; i <= n - base; i++) c.push([0, i]); const m = Math.max(...c.map(v => v[1])); c = c.map(([x, y]) => [x, m - y]); }
      return { c, w: Math.max(...c.map(v => v[0])) + 1, h: Math.max(...c.map(v => v[1])) + 1 };
    });
    const m = Math.max(ate, termos.length), fos = forma === 'fosforos', col = fos && m > 2 ? 2 : m > 4 ? Math.ceil(m / 2) : m, cw = 356 / col, u = Math.min(fos ? 44 : 30, (cw - 16) / Math.max(...figs.map(f => f.w)), 120 / Math.max(...figs.map(f => f.h))), alto = Math.max(...figs.map(f => f.h)) * u + (fos ? 10 : 0), ch = alto + 52; let s = '';
    for (let i = 0; i < m; i++) {
      const cx = 2 + cw * (i % col) + cw / 2, y0 = 10 + Math.floor(i / col) * ch, f = figs[i];
      if (!f) s += (salta ? T(cx - cw / 2 + 14, y0 + alto / 2 + 6, '…', { s: 26, w: 800 }) : '') + R(cx - cw / 2 + (salta ? 30 : 8), y0, cw - (salta ? 38 : 16), alto, 12, 'var(--vf)', 'stroke="var(--vs)" stroke-width="2" stroke-dasharray="5 5"') + T(cx + (salta ? 11 : 0), y0 + alto / 2 + 10, '?', { s: 30, w: 800 });
      else { const x = cx - f.w * u / 2, y = y0 + alto - f.h * u - (fos ? 5 : 0);
        if (f.seg) for (const [a, b, c, d] of f.seg) { const X1 = x + a * u, Y1 = y + b * u, X2 = x + c * u, Y2 = y + d * u, e = k => [X1 + (X2 - X1) * k, Y1 + (Y2 - Y1) * k]; s += L(...e(.1), ...e(.86), K(3), 4.5) + C(...e(.88), 3.6, K(1)); }
        else for (const [a, b] of f.c) s += forma === 'pontos' ? C(x + a * u + u / 2, y + b * u + u / 2, u * .34, K(0)) : R(x + a * u + 1.5, y + b * u + 1.5, u - 3, u - 3, u * .18, K(0)) + R(x + a * u + u * .2, y + b * u + u * .16, u * .4, u * .14, u * .06, '#fff', 'opacity=".45"'); }
      s += T(cx + (salta && !f ? 11 : 0), y0 + alto + 26, `${salta && !f ? pede : i + 1}.ª`, { s: 16, w: 800 });
    }
    return { w: 360, h: Math.ceil(m / col) * ch + 4, max: 540, corpo: s, partes: {}, alt: `Sequência de figuras que cresce: ${termos.join(', ')}${m > termos.length ? ` e a ${pede || termos.length + 1}.ª por descobrir` : ''}.` };
  },
  /** Planificação: s = 'cubo', 'paralelepipedo', 'prisma', 'piramide', 'cilindro' ou 'cone'. dobras: false desenha só linhas cheias. */
  planificacao(v, op) {
    const { s: nome = 'cubo', dobras = true } = v;
    const cb = clara(0, 34), cl = clara(3, 28), tr = `stroke="var(--vt)" stroke-width="2.5" stroke-linejoin="round"`, poli = (pts, c) => P('M' + pts.map(v => v.map(f1).join(' ')).join('L') + 'Z', c, '', 0, tr), rt = (x, y, w, h, c) => poli([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c);
    const dob = (x1, y1, x2, y2) => dobras ? L(x1, y1, x2, y2, '#fff', 3.5) + L(x1, y1, x2, y2, 'var(--vt)', 2, 'stroke-dasharray="4 6"') : '', base = (x, y) => C(x, y, 5, K(0));
    let c = '', W = 340, H, b, l, nl = 'face lateral';
    if (nome === 'cubo') { const q = 76, x = 18, y = 14; c = rt(x + q, y, q, q, cb) + [0, 1, 2, 3].map(i => rt(x + i * q, y + q, q, q, cl)).join('') + rt(x + q, y + 2 * q, q, q, cb) + dob(x + q, y + q, x + 2 * q, y + q) + dob(x + q, y + 2 * q, x + 2 * q, y + 2 * q) + [1, 2, 3].map(i => dob(x + i * q, y + q, x + i * q, y + 2 * q)).join(''); H = y + 3 * q + 14; b = [x + 1.5 * q, y + q / 2]; l = [x + 3.5 * q, y + 1.5 * q]; }
    else if (nome === 'paralelepipedo') { const A = 106, B = 54, h = 76, x = 10, y = 14; let px = x; for (const [w, cor] of [[B, cl], [A, cl], [B, cl], [A, cl]]) { c += rt(px, y + B, w, h, cor); px += w; } c += rt(x + B, y, A, B, cb) + rt(x + B, y + B + h, A, B, cb) + dob(x + B, y + B, x + B + A, y + B) + dob(x + B, y + B + h, x + B + A, y + B + h) + [B, B + A, 2 * B + A].map(d => dob(x + d, y + B, x + d, y + B + h)).join(''); H = y + 2 * B + h + 14; b = [x + B + A / 2, y + B / 2]; l = [x + 2 * B + 1.5 * A, y + B + h / 2]; }
    else if (nome === 'prisma') { const q = 96, h = 110, t = q * .866, x = 26, y = 14 + t; c = [0, 1, 2].map(i => rt(x + i * q, y, q, h, cl)).join('') + poli([[x + q, y], [x + 1.5 * q, y - t], [x + 2 * q, y]], cb) + poli([[x + q, y + h], [x + 1.5 * q, y + h + t], [x + 2 * q, y + h]], cb) + dob(x + q, y, x + 2 * q, y) + dob(x + q, y + h, x + 2 * q, y + h) + dob(x + q, y, x + q, y + h) + dob(x + 2 * q, y, x + 2 * q, y + h); H = y + h + t + 14; b = [x + 1.5 * q, y - t * .36]; l = [x + 2.5 * q, y + h / 2]; }
    else if (nome === 'piramide') { const q = 104, h = 100, m = 170, y = 14 + h, x = m - q / 2; c = poli([[x, y], [m, y - h], [x + q, y]], cl) + poli([[x + q, y], [x + q + h, y + q / 2], [x + q, y + q]], cl) + poli([[x + q, y + q], [m, y + q + h], [x, y + q]], cl) + poli([[x, y + q], [x - h, y + q / 2], [x, y]], cl) + rt(x, y, q, q, cb) + dob(x, y, x + q, y) + dob(x + q, y, x + q, y + q) + dob(x + q, y + q, x, y + q) + dob(x, y + q, x, y); H = y + q + h + 14; b = [m, y + q / 2]; l = [x + q + h * .38, y + q / 2]; }
    else if (nome === 'cilindro') { const r = 38, w = 2 * Math.PI * r, h = 100, x = 170 - w / 2, y = 14 + 2 * r; c = rt(x, y, w, h, cl) + C(x + w * .36, y - r, r, cb, tr) + C(x + w * .36, y + h + r, r, cb, tr); H = y + h + 2 * r + 14; b = [x + w * .36, y - r]; l = [x + w * .7, y + h / 2]; nl = 'superfície lateral'; }
    else { const g = 176, r = 58, ang = 360 * r / g, x = 170, y = 16, p1 = pol(x, y, g, 270 - ang / 2), p2 = pol(x, y, g, 270 + ang / 2); c = P(`M${x} ${y}L${p1.map(f1).join(' ')}A${g} ${g} 0 0 0 ${p2.map(f1).join(' ')}Z`, cl, '', 0, tr) + C(x, y + g + r, r, cb, tr); H = y + g + 2 * r + 14; b = [x, y + g + r]; l = [x + 30, y + g * .6]; nl = 'superfície lateral'; }
    if (rotulada(v, op)) c += base(...b) + C(...l, 5, escura(3));
    return { w: W, h: H, max: 460, corpo: c, partes: { base: [...b, 'base', '', 'd'], lateral: [...l, nl, '', 'd'] }, alt: 'Planificação de um sólido geométrico.' };
  },
  /** Sequência que se repete. elos: ['lua', 'sol', 'sol', …, '?'] (objetos, formas «triangulo azul» ou cores); grupo: n realça cada repetição de n. */
  padrao(v, op) {
    v.nomes ??= false; const { elos, grupo } = v, n = elos.length, col = grupo ? Math.max(grupo, Math.floor(8 / grupo) * grupo) : Math.min(8, n > 8 ? Math.ceil(n / 2) : n), q = Math.min(62, 344 / Math.min(col, n)), cores = elos.every(e => CORES[e] || e === '?'), a = q + (cores ? 26 : 10) + (rotulada(v, op) ? 34 : 0), p = {}; let s = '', f = '';
    elos.forEach((e, i) => {
      const l = Math.floor(i / col), nl = Math.min(col, n - l * col), x = 180 + (i % col - (nl - 1) / 2) * q, y = 6 + l * a + q / 2;
      if (grupo && i % grupo === 0) f += R(x - q / 2 + 2, y - q / 2, Math.min(grupo, n - i) * q - 4, q + (cores ? 20 : 0), 14, clara(Math.floor(i / grupo) % 2 ? 3 : 0, 20));
      s += e === '?' ? R(x - q * .4, y - q * .4, q * .8, q * .8, 9, '#fff', 'stroke="var(--vs)" stroke-width="2.5" stroke-dasharray="5 5"') + T(x, y + 8, '?', { s: 24, w: 800 }) : simbolo(e, x, y, q * .82) + (cores ? T(x, y + q / 2 + 13, e, { s: Math.min(14, q / 4), w: 700 }) : '');
      p['e' + (i + 1)] = [x, y + q * .4, e === '?' ? 'o que falta' : e, '', 'b'];
    });
    return { w: 360, h: Math.ceil(n / col) * a + 6, max: 520, corpo: f + s, partes: p, alt: `Sequência: ${elos.map(e => e === '?' ? 'ponto de interrogação' : e).join(', ')}.` };
  },
  /** Ângulos lado a lado, cada um com a sua letra (dois por fila). */
  angulos3({ graus = [35, 90, 120, 180], letras }) {
    const col = Math.min(2, graus.length), cw = 360 / col, ch = 156; let s = ''; const p = {};
    graus.forEach((g, i) => {
      const R_ = 82, pts = [[0, 0], [R_, 0], pol(0, 0, R_, g)], xs = pts.map(v => v[0]).concat(g > 90 ? 0 : []), ys = pts.map(v => v[1]).concat(g > 90 ? -R_ : [], g > 180 ? 0 : [], g > 270 ? R_ : []), mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2, x = cw * (i % col) + cw / 2 - mx, y = ch * Math.floor(i / col) + 68 - my, [bx, by] = pol(x, y, R_, g);
      s += g === 90 ? P(`M${f1(x + 16)} ${f1(y)}v-16h-16`, clara(1, 30), K(1), 3) : P(`M${f1(x)} ${f1(y)}L${f1(x + 22)} ${f1(y)}` + arco(x, y, 22, 0, Math.min(g, 359.9)).replace(/^M[^A]*/, '') + 'Z', clara(1, 30)) + P(arco(x, y, 22, 0, Math.min(g, 359.9)), 'none', K(1), 3);
      s += L(x, y, x + R_, y, 'var(--vt)', 4) + L(x, y, bx, by, 'var(--vt)', 4) + C(x, y, 5.5, 'var(--vt)');
      if (!letras) s += T(cw * (i % col) + 20, ch * Math.floor(i / col) + 24, 'ABCDEFGH'[i], { s: 19, w: 800 });
      p['a' + (i + 1)] = [x + 36, y, `ângulo ${g === 90 ? 'reto' : g === 180 ? 'raso' : g === 360 ? 'giro' : g < 90 ? 'agudo' : g < 180 ? 'obtuso' : 'côncavo'}`, '', 'b'];
    });
    return { w: 360, h: ch * Math.ceil(graus.length / col), max: 520, corpo: s, partes: p, alt: `${graus.length} ângulos com letras.` };
  },
};
