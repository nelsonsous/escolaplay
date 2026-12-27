// Matemática do 7.º ano: funções, números racionais, álgebra, geometria e probabilidades.
import { num } from '../../nucleo/util.js';
import { K, f1, T, R, L, P, C, pol, arco, seta, clara, escura, TT, rotulada } from '../traco.js';

const HALO = ' stroke="#fff" stroke-width="4" paint-order="stroke"', MENOS = v => num(v).replace('-', '−');
const redondo = v => Math.round(v * 1e6) / 1e6;
/** Passo «redondo» para não haver mais de q números num intervalo. */
const passoDe = (amp, q) => [1, 2, 5].flatMap(k => [-1, 0, 1, 2, 3, 4, 5].map(e => k * 10 ** e)).sort((a, b) => a - b).find(p => amp / p <= q) || amp / q;

/** Cores de bolas e setores, cada uma com o seu símbolo. */
const cor = n => Math.max(0, ['azul', 'verm', 'verd', 'amar', 'rox', 'ros'].findIndex(c => String(n).startsWith(c)));
function simbolo(x, y, r, i) {
  const pts = (n, a, k = 1) => 'M' + Array.from({ length: n }, (_, j) => pol(x, y, r * (j % 2 ? k : 1), a + j * 360 / n).map(f1).join(' ')).join('L') + 'Z';
  return i === 0 ? C(x, y, r * .8, '#fff') : i === 1 ? P(pts(3, 90), '#fff') : i === 2 ? P(pts(4, 45), '#fff') : i === 3 ? P(pts(10, 90, .45), '#fff') : i === 4 ? P(pts(4, 90), '#fff') : P(`M${f1(x - r)} ${f1(y)}h${f1(2 * r)}M${f1(x)} ${f1(y - r)}v${f1(2 * r)}`, 'none', '#fff', r * .6);
}
function legenda(lista, cx, y) {
  const w = 340 / Math.max(3, lista.length); return lista.map(([n], i) => { const x = cx + (i - (lista.length - 1) / 2) * w, l = String(n).length * 8, x0 = x - (l + 26) / 2; return C(x0 + 10, y, 10, escura(cor(n), 90)) + simbolo(x0 + 10, y, 5.5, cor(n)) + T(x0 + 25, y + 5, n, { s: 14, w: 700, a: 'start' }); }).join('');
}

export default {
  /** Referencial cartesiano. x, y: [mínimo, máximo]; passo: de quanto em quanto há um número (ou [px, py]); pontos {A:[x,y]}; retas [[m, b]]; segmentos [[x1,y1,x2,y2]]; eixos: nomes dos eixos. */
  cartesiano(v) {
    v.nomes ??= false; const { x = [-5, 5], y = [-5, 5], passo, pontos = {}, retas = [], segmentos = [], eixos, letras } = v;
    const dx = x[1] - x[0], dy = y[1] - y[0], W = 380; let ux, uy;
    if (eixos) { ux = 290 / dx; uy = 250 / dy; } else ux = uy = Math.min(290 / dx, 320 / dy);
    const [px, py] = passo ? [passo].flat().concat(passo).slice(0, 2) : [passoDe(dx, 11), passoDe(dy, 11)], x0 = (W - dx * ux) / 2, y0 = 58, X = v => x0 + (v - x[0]) * ux, Y = v => y0 + (y[1] - v) * uy, ox = X(Math.min(x[1], Math.max(x[0], 0))), oy = Y(Math.min(y[1], Math.max(y[0], 0))), H = dy * uy + y0 + 58;
    const lista = (a, b, p) => { const l = []; for (let v = Math.ceil(a / p - 1e-9) * p; v <= b + 1e-9; v += p) l.push(redondo(v)); return l; };
    let s = '';
    const gx = px * ux > 44 && px === Math.round(px) && px <= 5 ? 1 : px, gy = py * uy > 44 && py === Math.round(py) && py <= 5 ? 1 : py;
    for (const v of lista(...x, gx)) s += L(X(v), y0, X(v), Y(y[0]), 'var(--vg)', 1.2);
    for (const v of lista(...y, gy)) s += L(x0, Y(v), X(x[1]), Y(v), 'var(--vg)', 1.2);
    s += seta(x0 - 4, oy, X(x[1]) + 16, oy, 'var(--vt)', 2) + seta(ox, Y(y[0]) + 4, ox, y0 - 16, 'var(--vt)', 2);
    for (const v of lista(...x, px)) if (v || ox > x0) s += L(X(v), oy - 3, X(v), oy + 3, 'var(--vt)', 1.6) + T(X(v), oy + 18, MENOS(v), { s: 13, x: HALO });
    for (const v of lista(...y, py)) if (v || oy < Y(y[0])) s += L(ox - 3, Y(v), ox + 3, Y(v), 'var(--vt)', 1.6) + T(ox - 7, Y(v) + 4.5, MENOS(v), { s: 13, a: 'end', x: HALO });
    s += T(ox - 7, oy + 18, x[0] <= 0 && y[0] <= 0 ? 'O' : '', { s: 14, a: 'end', w: 800 });
    s += eixos ? T(X(x[1]) + 16, oy + 36, eixos[0], { a: 'end', s: 14, w: 700 }) + T(ox + 10, y0 - 20, eixos[1], { a: 'start', s: 14, w: 700 }) : T(X(x[1]) + 14, oy - 9, 'x', { s: 16, x: ' font-style="italic"' }) + T(ox + 13, y0 - 8, 'y', { s: 16, x: ' font-style="italic"' });
    const p = {}, TRACO = ['', 'stroke-dasharray="11 6"', 'stroke-dasharray="3 6"'];
    retas.forEach(([m, b], i) => {
      const xs = [x[0], x[1]]; if (m) xs.push((y[0] - b) / m, (y[1] - b) / m);
      const d = xs.filter(v => v >= x[0] - 1e-9 && v <= x[1] + 1e-9 && m * v + b >= y[0] - 1e-9 && m * v + b <= y[1] + 1e-9).sort((a, c) => a - c); if (d.length < 2) return;
      const a = d[0], c = d.at(-1); s += L(X(a), Y(m * a + b), X(c), Y(m * c + b), K(i), 3.5, TRACO[i % 3]);
      const t = m >= 0 ? a + (c - a) * .86 : a + (c - a) * .14; p['r' + (i + 1)] = [X(t), Y(m * t + b), `reta ${'rstuv'[i]}`, '', m >= 0 ? 'd' : 'e'];
      if (retas.length > 1) s += T(X(t) + (m >= 0 ? -12 : 12), Y(m * t + b) - 6, 'rstuv'[i], { s: 16, w: 800, x: HALO + ' font-style="italic"' });
    });
    for (const g of segmentos) { const [a, b, c, d] = g.flat(); s += L(X(a), Y(b), X(c), Y(d), K(0), 3.5) + C(X(a), Y(b), 4, K(0)) + C(X(c), Y(d), 4, K(0)); }
    for (const [n, [a, b]] of Object.entries(pontos)) {
      s += C(X(a), Y(b), 6, K(1), 'stroke="#fff" stroke-width="2"'); if (!letras) s += T(X(a) + 13, Y(b) - 9, n, { s: 16, w: 800, x: HALO });
      p[n] = [X(a), Y(b), `ponto ${n}`, '', a < 0 ? 'e' : 'd'];
    }
    Object.assign(p, { origem: [ox, oy, 'origem', 'O ponto (0, 0), onde os eixos se cruzam.', 'b'], eixox: [X(x[1]) - (eixos ? 12 : -6), oy, eixos ? 'eixo horizontal' : 'abcissas', eixos ? '' : 'O eixo dos x.', 'c'], eixoy: [ox, eixos ? y0 + 14 : y0 - 10, eixos ? 'eixo vertical' : 'ordenadas', eixos ? '' : 'O eixo dos y.', eixos ? 'd' : 'c'] });
    return { w: W, h: H, max: 520, corpo: s, partes: p, alt: `Referencial cartesiano${Object.keys(pontos).length ? ` com os pontos ${Object.keys(pontos).join(', ')}` : ''}${retas.length ? ` e ${retas.length} reta${retas.length > 1 ? 's' : ''}` : ''}${segmentos.length ? ' com um gráfico em segmentos' : ''}.` };
  },
  /** Reta numérica com racionais. passo: distância entre tracinhos (números só nos inteiros quando é menor que 1); pontos {A: valor}; distancia: [a, b] (valores ou letras) com «?». */
  reta7(v) {
    v.nomes ??= false; const { min = -5, max = 5, passo = 1, pontos = {}, distancia, letras } = v;
    const W = 380, X = v => 24 + (v - min) / (max - min) * 328, n = Math.round((max - min) / passo), y = 112, cada = passo >= 1 ? passo * Math.max(1, Math.ceil(n / 12)) : Math.max(1, Math.ceil((max - min) / 12));
    let s = L(8, y, W - 10, y, 'var(--vt)', 2.5) + P(`M${W - 17} ${y - 6}l8 6l-8 6`, 'none', 'var(--vt)', 2.5), p = {};
    for (let i = 0; i <= n; i++) { const v = redondo(min + i * passo), g = Number.isInteger(redondo(v / cada)); s += L(X(v), y - (g ? 10 : 6), X(v), y + (g ? 10 : 6), 'var(--vt)', g ? (v === 0 ? 3.5 : 2.2) : 1.3); if (g) s += T(X(v), y + 31, MENOS(v), { s: 15, w: v === 0 ? 900 : 600 }); }
    const val = v => typeof v === 'string' ? pontos[v] : v, ocupado = [];
    for (const [nome, v] of Object.entries(pontos).sort((a, b) => a[1] - b[1])) {
      const x = X(v), alto = ocupado.some(o => Math.abs(o - x) < 20) ? 1 : 0; if (!alto) ocupado.push(x);
      s += C(x, y, 6.5, K(1), 'stroke="#fff" stroke-width="2"'); if (!letras) s += T(x, y - 17 - alto * 18, nome, { s: 17, w: 800 });
      p[nome] = [x, y, `ponto ${nome}`, '', 'c'];
    }
    if (distancia) { const [a, b] = distancia.map(val).sort((u, v) => u - v), m = (X(a) + X(b)) / 2; s += P(`M${f1(X(a))} 80q0 -10 9 -10H${f1(m - 7)}q7 0 7 -8q0 8 7 8H${f1(X(b) - 9)}q9 0 9 10`, 'none', K(0), 2.5) + T(m, 52, '?', { s: 22, w: 800 }); }
    return { w: W, h: 158, max: 560, corpo: s, partes: p, alt: `Reta numérica de ${num(min)} a ${num(max)}${Object.keys(pontos).length ? ` com os pontos ${Object.keys(pontos).join(', ')}` : ''}.` };
  },
  /** Dois conjuntos ligados por setas. de, para: elementos; liga: [[índice em de, índice em para]]; f: nome da correspondência. */
  correspondencia({ de, para, liga = [], f }) {
    const n = Math.max(de.length, para.length), a = 44, h = n * a + 114, W = 360, y = (l, i) => 58 + (n - l.length) * a / 2 + i * a + a / 2 + 4;
    let s = ''; [[de, 70, 0], [para, 290, 1]].forEach(([l, x, k]) => { s += R(x - 46, 58, 92, n * a + 12, 44, clara(k ? 2 : 0, 14), `stroke="${escura(k ? 2 : 0, 85)}" stroke-width="2.5"`) + l.map((v, i) => T(x, y(l, i) + 7, typeof v === 'number' ? MENOS(v) : v, { s: 20, w: 800 })).join(''); });
    for (const [i, j] of liga) s += seta(96, y(de, i), 262, y(para, j), 'var(--vt)', 2.2);
    if (f) s += T(180, 44, f, { s: 22, w: 800, x: ' font-style="italic"' });
    return { w: W, h, max: 460, corpo: s, partes: { de: [70, 58, 'conjunto de partida', 'Aqui estão os objetos.', 'c'], para: [290, 58, 'conjunto de chegada', 'Aqui estão as imagens.', 'c'], ...(liga.length ? { setas: [180, (y(de, liga.at(-1)[0]) + y(para, liga.at(-1)[1])) / 2, 'setas', 'Cada seta liga um objeto à sua imagem.', 'b'] } : {}) }, alt: `Dois conjuntos ligados por setas: partida {${de.join(', ')}} e chegada {${para.join(', ')}}.` };
  },
  /** Máquina de funções. ent, sai: valores (null mostra «?»); passos: operações por ordem. */
  maquina({ ent = null, passos = ['× 3', '+ 2'], sai = null }) {
    const n = passos.length, bw = Math.min(108, (372 - 2 * 58 - (n + 1) * 26) / n), W = 2 * 58 + n * bw + (n + 1) * 26 + 8, y = 86, v = t => t == null ? '?' : typeof t === 'number' ? MENOS(t) : t, vaso = (x, t, c) => C(x, y, 28, clara(c, 22), `stroke="${escura(c, 85)}" stroke-width="3"`) + T(x, y + 8, v(t), { s: String(v(t)).length > 3 ? 16 : 23, w: 800 });
    let s = vaso(32, ent, 0), x = 62; const dente = (cx, cy, r) => { let g = ''; for (let i = 0; i < 8; i++) g += L(cx, cy, ...pol(cx, cy, r + 4, i * 45), '#8FA3B3', 5); return g + C(cx, cy, r, '#8FA3B3') + C(cx, cy, r * .42, '#fff'); };
    for (const op of passos) { s += seta(x + 1, y, x + 23, y, 'var(--vt)', 3); x += 26; s += dente(x + bw / 2, y - 36, 11) + R(x, y - 34, bw, 68, 14, escura(4, 88)) + R(x + 6, y - 28, bw - 12, 56, 9, '#fff') + T(x + bw / 2, y + 8, op, { s: op.length > 4 && bw < 80 ? 18 : 23, w: 800 }); x += bw; }
    s += seta(x + 1, y, x + 23, y, 'var(--vt)', 3) + vaso(x + 26 + 28, sai, 2);
    return { w: W, h: 184, max: Math.min(560, W * 1.5), corpo: s, partes: { entrada: [32, y + 28, 'entrada', 'O número que entra na máquina.', 'b'], maquina: [62 + 26 + bw / 2, y + 34, 'regra', 'As operações, pela ordem das setas.', 'b'], saida: [x + 54, y + 28, 'saída', 'O número que sai.', 'b'] }, alt: `Máquina de funções: entra ${v(ent)}, ${passos.join(' e depois ')}, sai ${v(sai)}.` };
  },
  /** Azulejos algébricos: x = quantos azulejos compridos, u = quantos quadrados de 1 (negativos levam riscas). b: segundo grupo {x, u}. */
  azulejos({ x = 0, u = 0, b }) {
    const lx = 96, q = 34, grupo = (g, x0, larg) => {
      let s = '', y = 20; const gx = Math.abs(g.x || 0), gu = Math.abs(g.u || 0);
      const peca = (X, Y, w, neg, nome, cor) => {
        let o = R(X, Y, w, q, 6, neg ? '#fff' : escura(cor, 90), `stroke="${escura(cor, 85)}" stroke-width="2.5"`);
        if (neg) for (let d = 12; d < w + q - 8; d += 10) o += L(X + Math.max(2, d - q + 2), Y + Math.min(q - 2, d - 0), X + Math.min(w - 2, d), Y + Math.max(2, d - w + 2), escura(cor, 85), 2, 'opacity=".4"');
        return o + T(X + w / 2, Y + q / 2 + 6, nome, { s: 17, w: 800, c: neg ? 'var(--vt)' : '#fff', x: (neg ? HALO : '') + (nome.includes('x') ? ' font-style="italic"' : '') });
      };
      const cx = Math.max(1, Math.min(gx, Math.floor((larg + 8) / (lx + 8)))), cu = Math.max(1, Math.min(gu, Math.floor((larg + 6) / (q + 6))));
      for (let i = 0; i < gx; i++) s += peca(x0 + (larg - cx * (lx + 8) + 8) / 2 + i % cx * (lx + 8), y + Math.floor(i / cx) * (q + 8), lx, g.x < 0, g.x < 0 ? '−x' : 'x', g.x < 0 ? 1 : 2);
      y += Math.ceil(gx / cx) * (q + 8) + (gx ? 8 : 0);
      for (let i = 0; i < gu; i++) s += peca(x0 + (larg - cu * (q + 6) + 6) / 2 + i % cu * (q + 6), y + Math.floor(i / cu) * (q + 6), q, g.u < 0, g.u < 0 ? '−1' : '1', g.u < 0 ? 1 : 3);
      return [s, y + Math.ceil(gu / cu) * (q + 6)];
    };
    const W = 360, gs = b ? [grupo({ x, u }, 8, 160), grupo(b, 192, 160)] : [grupo({ x, u }, 12, 336)], H = Math.max(80, ...gs.map(g => g[1])) + 14;
    let s = gs.map(g => g[0]).join(''); if (b) s += L(180, 16, 180, H - 16, 'var(--vg)', 3);
    const nome = g => `${Math.abs(g.x || 0)} azulejos ${g.x < 0 ? '−x' : 'x'} e ${Math.abs(g.u || 0)} azulejos ${g.u < 0 ? '−1' : '1'}`;
    return { w: W, h: H, max: 520, corpo: s, partes: {}, alt: `Azulejos algébricos: ${nome({ x, u })}${b ? `; no outro grupo, ${nome(b)}` : ''}.` };
  },
  /** Retângulo partido, com os lados em letras ou números: lados = [largura, altura]; cada um pode ser uma lista de partes. areas: false não põe «?». */
  areaLetras({ lados = [['x', '3'], '2'], areas = true }) {
    const [ws, hs] = lados.map(l => [l].flat().map(String)), W = 380, med = t => /^\d+([.,]\d+)?$/.test(t) ? Math.max(1.4, Math.min(6, parseFloat(t.replace(',', '.')))) : 4.6;
    const parte = (l, total, min) => { const m = l.map(med), S = m.reduce((a, b) => a + b, 0), v = m.map(t => Math.max(min, t / S * total)), F = v.reduce((a, b) => a + b, 0); return v.map(t => t / F * total); };
    const lw = parte(ws, 270, 70), lh = parte(hs, hs.length > 1 ? 190 : 120, 74), x0 = 62, y0 = 14; let s = '', y = y0, p = {};
    lh.forEach((h, j) => {
      let x = x0; lw.forEach((w, i) => { const k = j * lw.length + i + 1; s += R(x, y, w, h, 0, clara((i + 2 * j) % 4, 24), 'stroke="var(--vt)" stroke-width="2.5"'); if (areas) s += T(x + w / 2, y + h - 14, '?', { s: 22, w: 800, c: 'var(--v2)' }); p['a' + k] = [x + w / 2, y + h / 2 - 8, `${k}.ª parte`, 'A área é o produto dos dois lados.', 'c']; x += w; });
      s += T(x0 - 14, y + h / 2 + 6, hs[j], { s: 20, w: 800, a: 'end', x: ' font-style="italic"' }); y += h;
    });
    let x = x0; lw.forEach((w, i) => { s += P(`M${f1(x + 3)} ${f1(y + 8)}v7h${f1(w - 6)}v-7`, 'none', 'var(--vs)', 2) + T(x + w / 2, y + 38, ws[i], { s: 20, w: 800, x: ' font-style="italic"' }); x += w; });
    return { w: W, h: y + 50, max: 500, corpo: s, partes: p, alt: `Retângulo com lados ${ws.join(' + ')} e ${hs.join(' + ')}, dividido em ${ws.length * hs.length} partes.` };
  },
  /** Dois triângulos (a = os três lados [AB, BC, CA]) ou retângulos (a = [largura, altura]) semelhantes, razão k (o desenho usa k).
   *  mostra: {AB:'3 cm', DE:'?', A:'50°'…}; forma: 'triangulo' | 'retangulo'. */
  semelhantes(v) {
    v.nomes ??= false; const { a = [3, 4, 5], k = 1.5, mostra = {}, forma } = v;
    const ret = forma === 'retangulo' || a.length === 2; let pts;
    if (ret) pts = [[0, 0], [a[0], 0], [a[0], a[1]], [0, a[1]]];
    else { const [c, x, b] = a, px = (c * c + b * b - x * x) / (2 * c); pts = [[0, 0], [c, 0], [px, Math.sqrt(Math.max(.1, b * b - px * px))]]; }
    const mx = Math.min(...pts.map(v => v[0])), L_ = Math.max(...pts.map(v => v[0])) - mx, H_ = Math.max(...pts.map(v => v[1])), W = 400, u = Math.min(230 / (L_ * (1 + k)), 180 / (H_ * Math.max(1, k))), base = H_ * u * Math.max(1, k) + 68, gap = (W - L_ * u * (1 + k)) / 3;
    let s = ''; const p = {};
    [[1, gap, ret ? 'ABCD' : 'ABC', 0], [k, 2 * gap + L_ * u, ret ? 'EFGH' : 'DEF', 2]].forEach(([f, x0, nomes, cor]) => {
      const v = pts.map(([x, y]) => [x0 + (x - mx) * u * f, base - y * u * f]), cx = v.reduce((t, q) => t + q[0], 0) / v.length, cy = v.reduce((t, q) => t + q[1], 0) / v.length;
      s += P('M' + v.map(q => q.map(f1).join(' ')).join('L') + 'Z', clara(cor, 22), escura(cor, 85), 3);
      v.forEach((q, i) => {
        const n = nomes[i], dx = q[0] - cx, dy = q[1] - cy, d = Math.hypot(dx, dy) || 1, r = v[(i + 1) % v.length], o = v[(i + v.length - 1) % v.length];
        s += C(q[0], q[1], 4, 'var(--vt)') + T(q[0] + dx / d * 16, q[1] + dy / d * 16 + 6, n, { s: 17, w: 800 }); p[n] = [q[0], q[1], n, `Vértice ${n}.`, dy < 0 ? 'c' : 'b'];
        if (mostra[n]) { const g = w => -Math.atan2(w[1] - q[1], w[0] - q[0]) * 180 / Math.PI; let g1 = g(r), g2 = g(o); if ((g2 - g1 + 360) % 360 > 180) [g1, g2] = [g2, g1]; const amp = (g2 - g1 + 360) % 360, t = pol(q[0], q[1], 34, g1 + amp / 2); const e1 = pol(q[0], q[1], 14, g1), e2 = pol(q[0], q[1], 14, g2); s += (Math.abs(amp - 90) < .6 ? P(`M${e1.map(f1).join(' ')}L${f1(e1[0] + e2[0] - q[0])} ${f1(e1[1] + e2[1] - q[1])}L${e2.map(f1).join(' ')}`, 'none', K(1), 2.5) : P(arco(q[0], q[1], 18, g1, g1 + amp), 'none', K(1), 2.5)) + T(t[0], t[1] + 5, mostra[n], { s: 14, w: 800, x: HALO }); }
        const lado = mostra[n + nomes[(i + 1) % v.length]] ?? mostra[nomes[(i + 1) % v.length] + n];
        if (lado != null) { const m = [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2], ex = r[0] - q[0], ey = r[1] - q[1], e = Math.hypot(ex, ey); let nx = ey / e, ny = -ex / e; if (nx * (m[0] - cx) + ny * (m[1] - cy) < 0) { nx = -nx; ny = -ny; } s += T(m[0] + nx * 11, m[1] + ny * 14 + 5, lado, { s: 15, w: 800, x: HALO, a: nx > .4 ? 'start' : nx < -.4 ? 'end' : 'middle' }); }
      });
    });
    return { w: W, h: base + 72, max: 580, corpo: s, partes: p, alt: `Dois ${ret ? 'retângulos' : 'triângulos'} semelhantes, um ${k >= 1 ? 'maior' : 'menor'} que o outro.` };
  },
  /** Duas retas r e s (paralelas, a não ser que paralelas seja false) cortadas pela secante t. graus: ângulo a1; mostra: [ângulos com a medida] ou {3:'x'}. */
  secante({ graus = 65, mostra = [1], paralelas = true }) {
    const W = 360, y1 = 86, y2 = 204, g = Math.max(35, Math.min(145, graus)), u = pol(0, 0, 1, g), inc = (y2 - y1) / 2 * u[0] / -u[1], A = [180 + inc, y1], B = [180 - inc, y2], tilt = paralelas ? 0 : 9;
    const marca = Array.isArray(mostra) ? Object.fromEntries(mostra.map(i => [i, null])) : mostra, p = {}; let s = '';
    [A, B].forEach(([x, y], j) => {
      const t = j ? tilt : 0;
      [[t, g], [g, 180 + t], [180 + t, 180 + g], [180 + g, 360 + t]].forEach(([a, b], i) => {
        const n = j * 4 + i + 1, meio = (a + b) / 2;
        if (n in marca) { const q = pol(x, y, b - a < 70 ? 50 : 42, meio); s += P(`M${f1(x)} ${y}L${pol(x, y, 24, a).map(f1).join(' ')}A24 24 0 0 0 ${pol(x, y, 24, b).map(f1).join(' ')}Z`, clara(i % 2 ? 3 : 1, 55), escura(i % 2 ? 3 : 1), 2) + T(q[0], q[1] + 6, marca[n] ?? Math.round(b - a) + '°', { s: 16, w: 800, x: HALO }); }
        p['a' + n] = [...pol(x, y, b - a < 60 ? 34 : 29, meio), `∠${n}`, '', Math.cos(meio * Math.PI / 180) > 0 ? 'd' : 'e'];
      });
      const d = pol(0, 0, 1, t); s += L(24, y - d[1] / d[0] * (x - 24), 336, y + d[1] / d[0] * (336 - x), K(0), 4) + T(28, y - d[1] / d[0] * (x - 28) - 10, 'rs'[j], { s: 17, x: ' font-style="italic"' });
    });
    s += L(A[0] + u[0] * 68, A[1] + u[1] * 68, B[0] - u[0] * 68, B[1] - u[1] * 68, 'var(--vt)', 3.5) + T(A[0] + u[0] * 68 + 14, A[1] + u[1] * 68 + 8, 't', { s: 17, x: ' font-style="italic"' });
    return { w: W, h: 284, max: 540, corpo: s, partes: p, alt: `Duas retas ${paralelas ? 'paralelas' : 'não paralelas'}, r e s, cortadas pela secante t, formando oito ângulos.` };
  },
  /** Ângulos a, b, c, d. tipo: 'opostos' (duas retas), 'suplementares' (juntos fazem 180°) ou 'complementares' (90°). graus: o ângulo a; mostra: false sem medida. */
  vertices({ tipo = 'opostos', graus = 40, mostra = true }) {
    const W = 360, comp = tipo === 'complementares', supl = tipo === 'suplementares', g = Math.max(20, Math.min(comp ? 70 : 160, graus)), x = comp ? 96 : 180, y = comp ? 206 : supl ? 176 : 130, R_ = 140, p = {};
    const z = (n, a, b, cor) => { const m = (a + b) / 2, q = pol(x, y, n === 'a' || n === 'c' ? 34 : 28, m); p[n] = [...q, `∠${n}`, '', Math.cos(m * Math.PI / 180) >= 0 ? 'd' : 'e']; return P(`M${x} ${y}L${pol(x, y, 46, a).map(f1).join(' ')}A46 46 0 0 0 ${pol(x, y, 46, b).map(f1).join(' ')}Z`, clara(cor, 34), escura(cor, 85), 2); };
    const reta = (a, r1, r2) => L(...pol(x, y, r1, a), ...pol(x, y, r2, a + 180), 'var(--vt)', 3.5);
    let s = '';
    if (comp) s = z('a', 0, g, 0) + z('b', g, 90, 1) + L(x, y, x + 190, y, 'var(--vt)', 3.5) + L(x, y, x, y - 180, 'var(--vt)', 3.5) + L(x, y, ...pol(x, y, 190, g), 'var(--vt)', 3.5) + P(`M${x + 15} ${y}v-15h-15`, 'none', 'var(--vt)', 2);
    else if (supl) s = z('a', 0, g, 0) + z('b', g, 180, 1) + reta(0, 160, 160) + L(x, y, ...pol(x, y, R_, g), 'var(--vt)', 3.5);
    else { s = z('a', 0, g, 0) + z('b', g, 180, 1) + z('c', 180, 180 + g, 0) + z('d', 180 + g, 360, 1) + reta(0, 160, 160) + reta(g, 112, 112); }
    if (mostra) { const [tx, ty] = pol(x, y, g < 50 ? 100 : 72, g / 2); s += T(tx, ty + 6, graus + '°', { s: 17, w: 800, x: HALO }); }
    s += C(x, y, 5, 'var(--vt)');
    return { w: W, h: comp || supl ? 236 : 260, max: 500, corpo: s, partes: p, alt: comp ? 'Um ângulo reto dividido em dois ângulos.' : supl ? 'Dois ângulos que juntos formam um ângulo raso.' : 'Duas retas que se cruzam, formando quatro ângulos.' };
  },
  /** Polígono regular com os ângulos internos ou externos marcados; triangulos: diagonais a partir de um vértice. */
  externo({ lados = 5, mostra = 'internos', triangulos }) {
    const n = Math.max(3, Math.min(10, lados)), cx = 180, cy = 150, r = 92, v = Array.from({ length: n }, (_, i) => pol(cx, cy, r, -90 - 180 / n + i * 360 / n)), ext = mostra === 'externos'; let s = P('M' + v.map(q => q.map(f1).join(' ')).join('L') + 'Z', clara(0, 16), K(0), 4);
    if (triangulos) for (let i = 2; i < n - 1; i++) s += L(...v[0], ...v[i], 'var(--vt)', 2, 'stroke-dasharray="7 6"');
    const ang = (a, b) => -Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    v.forEach((q, i) => {
      const seg = v[(i + 1) % n], ant = v[(i + n - 1) % n];
      if (ext) { const d = ang(ant, q), prox = ang(q, seg), amp = (prox - d + 360) % 360, [ex, ey] = pol(q[0], q[1], 50, d); s += L(q[0], q[1], ex, ey, K(0), 3, 'stroke-dasharray="6 6"') + P(`M${f1(q[0])} ${f1(q[1])}L${pol(q[0], q[1], 24, d).map(f1).join(' ')}A24 24 0 0 ${amp > 0 && amp < 180 ? 0 : 1} ${pol(q[0], q[1], 24, prox).map(f1).join(' ')}Z`, clara(1, 45), escura(1), 2); }
      else { const a = ang(q, seg), b = ang(q, ant), amp = (b - a + 360) % 360; s += P(`M${f1(q[0])} ${f1(q[1])}L${pol(q[0], q[1], 22, a).map(f1).join(' ')}A22 22 0 ${amp > 180 ? 1 : 0} 0 ${pol(q[0], q[1], 22, b).map(f1).join(' ')}Z`, clara(3, 45), escura(3), 2); }
    });
    s += v.map(q => C(q[0], q[1], 5, 'var(--vt)')).join('');
    const i1 = 1, q = v[i1], p = {}, dentro = pol(q[0], q[1], 14, ang(q, [cx, cy]));
    if (ext) { const d = ang(v[0], q), prox = ang(q, v[2 % n]), m = d + ((prox - d + 360) % 360) / 2; p.externo = [...pol(q[0], q[1], 16, m), 'ângulo externo', 'Entre um lado e o prolongamento do lado anterior.', 'd']; p.interno = [...dentro, 'ângulo interno', 'O ângulo de dentro, entre dois lados.', 'e']; }
    else p.interno = [...dentro, 'ângulo interno', 'O ângulo de dentro, entre dois lados.', 'd'];
    if (triangulos && n > 3) p.diagonal = [(v[0][0] + v[2][0]) / 2, (v[0][1] + v[2][1]) / 2, 'diagonal', 'Liga dois vértices que não são vizinhos.', 'c'];
    return { w: 360, h: 300, max: 480, corpo: s, partes: p, alt: `Polígono com ${n} lados, com os ângulos ${mostra} marcados${triangulos ? ' e dividido em triângulos' : ''}.` };
  },
  /** Quadriláteros com marcas: lados com os mesmos tracinhos são iguais. lista: 'quadrado', 'retangulo', 'losango', 'paralelogramo', 'trapezio', 'papagaio'. */
  quadrilateros({ lista = ['quadrado', 'retangulo', 'losango', 'paralelogramo', 'trapezio', 'papagaio'] }) {
    const F = { quadrado: ['quadrado', [[-34, -34], [34, -34], [34, 34], [-34, 34]], [1, 1, 1, 1], [0, 1, 2, 3]], retangulo: ['retângulo', [[-48, -28], [48, -28], [48, 28], [-48, 28]], [1, 2, 1, 2], [0, 1, 2, 3]], losango: ['losango', [[0, -42], [32, 0], [0, 42], [-32, 0]], [1, 1, 1, 1], []], paralelogramo: ['paralelogramo', [[-30, -28], [52, -28], [30, 28], [-52, 28]], [1, 2, 1, 2], []], trapezio: ['trapézio', [[-24, -28], [24, -28], [50, 28], [-50, 28]], [0, 1, 0, 1], []], papagaio: ['papagaio', [[0, -40], [30, -14], [0, 44], [-30, -14]], [1, 2, 2, 1], []] };
    const col = Math.min(lista.length, lista.length === 4 ? 2 : 3), cw = 360 / col, ch = 150, p = {}; let s = '';
    lista.forEach((id, k) => {
      const [nome, v0, marcas, retos] = F[id] || F.quadrado, cx = cw * (k % col) + cw / 2, cy = ch * Math.floor(k / col) + 54, v = v0.map(([a, b]) => [cx + a, cy + b]);
      s += P('M' + v.map(q => q.join(' ')).join('L') + 'Z', clara(k % 6, 22), escura(k % 6, 82), 3);
      marcas.forEach((m, i) => { const a = v[i], b = v[(i + 1) % 4], e = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / e, uy = (b[1] - a[1]) / e; for (let t = 0; t < m; t++) { const d = e / 2 + (t - (m - 1) / 2) * 6, x = a[0] + ux * d, y = a[1] + uy * d; s += L(x - uy * 6, y + ux * 6, x + uy * 6, y - ux * 6, 'var(--vt)', 2); } });
      for (const i of retos) { const a = v[i], u = w => { const e = Math.hypot(w[0] - a[0], w[1] - a[1]); return [(w[0] - a[0]) / e * 10, (w[1] - a[1]) / e * 10]; }, b = u(v[(i + 1) % 4]), c = u(v[(i + 3) % 4]); s += P(`M${f1(a[0] + b[0])} ${f1(a[1] + b[1])}l${f1(c[0])} ${f1(c[1])}l${f1(-b[0])} ${f1(-b[1])}`, 'none', 'var(--vt)', 1.8); }
      p[id] = [cx, cy + Math.max(...v0.map(q => q[1])), nome, '', 'b'];
    });
    return { w: 360, h: ch * Math.ceil(lista.length / col), max: 540, corpo: s, partes: p, alt: `${lista.length} quadriláteros com marcas nos lados iguais e nos ângulos retos.` };
  },
  /** Base e altura. forma: 'paralelogramo', 'triangulo', 'trapezio' (B: base maior) ou 'losango' (b: diagonal menor, h: diagonal maior). Números desenham à escala; textos escrevem-se. */
  areaFig({ forma = 'paralelogramo', b = 6, h = 4, B, u = 'cm' }) {
    const n = (v, d) => typeof v === 'number' ? v : d, t = v => typeof v === 'number' ? `${num(v)} ${u}` : v, trap = forma === 'trapezio', los = forma === 'losango', bb = n(b, 6), hh = n(h, 4), BB = n(B, bb * 1.6), desvio = forma === 'paralelogramo' ? hh * .45 : 0, larg = trap ? Math.max(bb, BB) : bb + desvio, k = Math.min(230 / larg, 170 / hh), W = 380, w = larg * k, H = hh * k, x0 = (W - w) / 2, y0 = 36, y1 = y0 + H; let v, s, p;
    if (los) { const mx = W / 2 - 20, my = y0 + H / 2, a = bb * k / 2; v = [[mx, y0], [mx + a, my], [mx, y1], [mx - a, my]]; }
    else if (trap) v = [[W / 2 - bb * k / 2 - 10, y0], [W / 2 + bb * k / 2 - 10, y0], [W / 2 + BB * k / 2, y1], [W / 2 - BB * k / 2, y1]];
    else if (forma === 'triangulo') v = [[x0 + w * .32, y0], [x0 + w, y1], [x0, y1]];
    else v = [[x0 + desvio * k, y0], [x0 + w, y0], [x0 + bb * k, y1], [x0, y1]];
    s = P('M' + v.map(q => q.map(f1).join(' ')).join('L') + 'Z', clara(0, 22), K(0), 4);
    const cota = (x, y, txt, a = 'middle') => T(x, y, txt, { s: 16, w: 800, a, x: HALO }), tr = 'stroke-dasharray="7 5"', medida = (x, y, X, Y) => { const dx = x === X ? 6 : 0, dy = x === X ? 0 : 6; return L(x, y, X, Y, 'var(--vs)', 2) + L(x - dx, y - dy, x + dx, y + dy, 'var(--vs)', 2) + L(X - dx, Y - dy, X + dx, Y + dy, 'var(--vs)', 2); };
    if (los) { const [a, d, c, e] = v; s += L(...a, ...c, K(1), 3, tr) + L(...e, ...d, K(1), 3, tr) + P(`M${f1(a[0] + 11)} ${f1(d[1])}v-11h-11`, 'none', 'var(--vt)', 2) + medida(e[0], y1 + 20, d[0], y1 + 20) + cota(a[0], y1 + 40, t(b)) + medida(d[0] + 20, a[1], d[0] + 20, c[1]) + cota(d[0] + 30, a[1] + H / 2 + 6, t(h), 'start'); p = { base: [(a[0] + d[0]) / 2 - (d[0] - a[0]) * .1, e[1], 'diagonal menor', '', 'd'], altura: [a[0], y0 + H * .76, 'diagonal maior', '', 'd'] }; p.base = [e[0] + (a[0] - e[0]) * .35, e[1], 'diagonal menor', '', 'b']; }
    else {
      const xh = forma === 'triangulo' ? v[0][0] : trap ? v[0][0] : v[0][0], yb = y1; s += L(xh, y0, xh, yb, K(1), 3, tr) + P(`M${f1(xh + 11)} ${yb}v-11h-11`, 'none', 'var(--vt)', 2) + cota(xh + 8, y0 + H / 2 + 6, t(h), 'start');
      const bx0 = trap ? v[3][0] : forma === 'triangulo' ? v[2][0] : v[3][0], bx1 = trap ? v[2][0] : forma === 'triangulo' ? v[1][0] : v[2][0], mb = (bx0 + bx1) / 2;
      s += cota(mb, y1 + 24, t(trap ? B ?? BB : b));
      if (trap) s += cota((v[0][0] + v[1][0]) / 2, y0 - 12, t(b));
      p = { base: [bx0 + (bx1 - bx0) * (trap ? .9 : .82), y1, trap ? 'base maior' : 'base', trap ? 'O maior dos dois lados paralelos.' : 'O lado a partir do qual se mede a altura.', trap ? 'd' : 'b'], altura: [xh, y0 + H * .25, 'altura', 'Faz um ângulo reto com a base.', 'e'] };
      if (trap) p.baseMenor = [v[0][0] + (v[1][0] - v[0][0]) * .8, y0, 'base menor', '', 'd'];
    }
    return { w: W, h: y1 + 62, max: 520, corpo: s, partes: p, alt: `Um ${forma === 'triangulo' ? 'triângulo' : forma === 'trapezio' ? 'trapézio' : forma} com as medidas para calcular a área.` };
  },
  /** Roleta com setores iguais. setores: [[cor, quantos]]; cada cor tem também um símbolo. */
  roleta({ setores = [['azul', 3], ['vermelho', 1]] }) {
    const lista = setores.flatMap(([c, q]) => Array(q).fill(c)), n = lista.length, cx = 180, cy = 136, r = 112; let s = C(cx, cy, r + 8, 'var(--vt)');
    lista.forEach((c, i) => { const a = 90 - i * 360 / n, b = 90 - (i + 1) * 360 / n, k = cor(c); s += n === 1 ? C(cx, cy, r, escura(k, 90)) : P(`M${cx} ${cy}L${pol(cx, cy, r, a).map(f1).join(' ')}A${r} ${r} 0 0 1 ${pol(cx, cy, r, b).map(f1).join(' ')}Z`, escura(k, 90), '#fff', 2.5); const [x, y] = pol(cx, cy, r * .7, (a + b) / 2); s += simbolo(x, y, Math.min(13, r * 1.4 / n + 3), k); });
    s += C(cx, cy, 12, '#fff', 'stroke="var(--vt)" stroke-width="4"') + P(`M${cx} 46L${cx - 13} 12h26Z`, 'var(--vt)', '#fff', 2.5);
    const leg = legenda(setores, 180, 282);
    return { w: 360, h: 304, max: 440, corpo: s + leg, partes: { ponteiro: [cx + 6, 24, 'ponteiro', 'O setor onde para é o resultado.', 'd'] }, alt: `Roleta com ${n} setores iguais: ${setores.map(([c, q]) => `${q} ${c}`).join(', ')}.` };
  },
  /** Saco de bolas. bolas: [[cor, quantas]]; cada cor tem também um símbolo. */
  urna({ bolas = [['azul', 3], ['amarela', 2]] }) {
    const lista = bolas.flatMap(([c, q]) => Array(q).fill(c)), n = lista.length, col = n <= 4 ? Math.max(2, n) : Math.min(6, Math.ceil(Math.sqrt(n * 1.6))), lin = Math.ceil(n / col), q = Math.min(48, 240 / col), h = lin * q + 74;
    const w = Math.max(190, col * q + 44), x = 180 - w / 2; let s = P(`M${x + 34} 30Q${x - 8} 66 ${x} ${h - 34}Q${x + 4} ${h} ${x + 40} ${h}H${x + w - 40}Q${x + w - 4} ${h} ${x + w} ${h - 34}Q${x + w + 8} 66 ${x + w - 34} 30Z`, clara(3, 18), escura(3), 3) + P(`M${x + 26} 8q10 10 8 22H${x + w - 34}q-2 -12 8 -22${`q${-(w - 52) / 8} 9 ${-(w - 52) / 4} 0`.repeat(4)}Z`, clara(3, 30), escura(3), 3) + L(x + 32, 32, x + w - 32, 32, escura(1), 5);
    const ord = lista.map((c, i) => [(i * 7 + 3) % n, i, c]).sort((a, b) => (n % 7 ? a[0] - b[0] : a[1] - b[1]));
    ord.forEach(([, , c], i) => { const l = Math.floor(i / col), nl = Math.min(col, n - l * col), bx = 180 + (i % col - (nl - 1) / 2) * q, by = h - 12 - (lin - l - .5) * q, k = cor(c); s += C(bx, by, q * .42, escura(k, 90)) + C(bx - q * .14, by - q * .18, q * .09, '#fff', 'opacity=".5"') + simbolo(bx, by + q * .03, q * .2, k); });
    return { w: 360, h: h + 40, max: 440, corpo: s + legenda(bolas, 180, h + 24), partes: {}, alt: `Saco com ${n} bolas: ${bolas.map(([c, v]) => `${v} ${c}`).join(', ')}.` };
  },
  /** Dados vistos de cima. faces: [5, 3]. */
  dados(v, op) {
    v.nomes ??= false; const { faces = [5, 3] } = v, n = faces.length, rot = v.nomes || v.letras || v.alvo || op?.vagas, m = n > 4 && rot ? Math.ceil(n / 2) : n, // com nomes, mais de quatro dados ficam em duas filas
      q = Math.min(96, 330 / m - 14), PT = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }, p = {};
    const s = faces.map((f, i) => { const l = Math.floor(i / m), k = Math.min(m, n - l * m), x = 180 + (i % m - (k - 1) / 2) * (q + 18), y = 12 + q / 2 + l * (q + 56); p['d' + (i + 1)] = [x, y + q / 2, `dado ${i + 1}`, `Saiu o ${f}.`, 'b']; return R(x - q / 2, y - q / 2 + 5, q, q, q * .2, 'var(--vs)') + R(x - q / 2, y - q / 2, q, q, q * .2, '#fff', `stroke="${K(n < 4 && i % 2)}" stroke-width="3.5"`) + PT[f].map(([a, b]) => C(x + a * q * .26, y + b * q * .26, q * .085, K(n < 4 && i % 2))).join(''); }).join('');
    return { w: 360, h: q + (rot ? 58 : 34) + (m < n) * (q + 56), max: 420, corpo: s, partes: p, alt: `${n === 1 ? 'Um dado com a face' : 'Dados com as faces'} ${faces.join(', ')} para cima.` };
  },
  /** Diagrama em árvore. niveis: os resultados possíveis de cada experiência, por ordem. */
  arvore({ niveis = [['cara', 'coroa'], ['cara', 'coroa']] }) {
    const folhas = niveis.reduce((a, l) => a * l.length, 1), lh = folhas > 12 ? 30 : 38, H = folhas * lh + 16, W = 380, dx = 356 / niveis.length, larg = Math.min(dx - 26, Math.max(34, ...niveis.flat().map(v => String(v).length * 8.6 + 16))); let s = '';
    const ramo = (i, y0, alt, x, y) => { if (i >= niveis.length) return; const l = niveis[i], h = alt / l.length; l.forEach((v, j) => { const ny = y0 + h * (j + .5), nx = 16 + dx * (i + 1) - larg / 2; s += L(x, y, nx - larg / 2, ny, 'var(--vs)', 2); ramo(i + 1, y0 + h * j, h, nx + larg / 2, ny); s += R(nx - larg / 2, ny - 13, larg, 26, 13, clara(i, 20), `stroke="${escura(i, 85)}" stroke-width="2"`) + T(nx, ny + 5, v, { s: 14, w: 800 }); }); };
    ramo(0, 8, folhas * lh, 14, H / 2); s += C(14, H / 2, 6, 'var(--vt)');
    return { w: W, h: H, max: 500, corpo: s, partes: {}, alt: `Diagrama em árvore com ${niveis.length} níveis: ${niveis.map(l => l.join(' ou ')).join('; depois ')}.` };
  },
  /** Barra da probabilidade, de 0 a 1. pontos {A: 0.25}. */
  escala01(v, op) {
    v.nomes ??= false; const { pontos = {}, letras } = v;
    const X = v => 30 + v * 320, p = {}, D = 44; let s = `<defs><linearGradient id="escala01"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="var(--k1)" stop-opacity=".75"/></linearGradient></defs>` + R(30, 66 + D, 320, 30, 8, 'url(#escala01)', 'stroke="var(--vt)" stroke-width="2"');
    [0, .25, .5, .75, 1].forEach(v => { s += L(X(v), 96 + D, X(v), 106 + D, 'var(--vt)', 2) + T(X(v), 124 + D, num(v), { s: 15, w: 700 }); });
    s += T(12, 148 + D, 'impossível', { s: 14, a: 'start', c: 'var(--v2)' }) + T(368, 148 + D, 'certo', { s: 14, a: 'end', c: 'var(--v2)' });
    const usados = [];
    for (const [nome, v] of Object.entries(pontos).sort((a, b) => a[1] - b[1])) { const x = X(Math.max(0, Math.min(1, v))), alto = usados.some(o => Math.abs(o - x) < 34) ? 1 : 0; if (!alto) usados.push(x); const y = 46 + D - alto * 30; s += L(x, y + 10, x, 81 + D, 'var(--vt)', 2) + C(x, 81 + D, 6.5, K(1), 'stroke="#fff" stroke-width="2"') + C(x, y, 13, '#fff', 'stroke="var(--vt)" stroke-width="2"') + (letras ? '' : T(x, y + 5.5, nome, { s: 16, w: 800 })); p[nome] = [x, op?.toca ? 81 + D : y - 12, `ponto ${nome}`, '', 'c']; }
    return { w: 380, h: 160 + D, max: 540, corpo: s, partes: p, alt: `Escala da probabilidade de 0 a 1${Object.keys(pontos).length ? ` com os pontos ${Object.keys(pontos).join(', ')}` : ''}.` };
  },
  /** Valores por ordem em cartões, com o do meio (ou os dois do meio) assinalado; mostra: false não assinala (para perguntar a mediana). */
  mediana({ valores = [3, 5, 5, 8, 20], mostra = true }, op) {
    const o = [...valores].sort((a, b) => a - b), n = o.length, iguais = new Set([o[0], (o[n - 1 >> 1] + o[n >> 1]) / 2, o[n - 1]]).size < 3, col = n > 9 ? Math.ceil(n / 2) : n, q = Math.min(58, 340 / col), meio = n % 2 ? [(n - 1) / 2] : [n / 2 - 1, n / 2]; let s = ''; const pos = i => [190 + (i % col - (Math.min(col, n - Math.floor(i / col) * col) - 1) / 2) * q, 42 + Math.floor(i / col) * 76];
    o.forEach((x, i) => { const [cx, y] = pos(i), m = mostra && meio.includes(i), t = MENOS(x); s += R(cx - q / 2 + 3, y, q - 6, 54, 9, m ? clara(3, 45) : '#fff', `stroke="${m ? escura(3) : 'var(--vs)'}" stroke-width="${m ? 3.5 : 2}"`) + T(cx, y + 34, t, { s: t.length > 3 && q < 46 ? 14 : 20, w: m ? 900 : 700 }); if (m) s += P(`M${f1(cx)} ${y + 58}l7 10h-14Z`, escura(3)); });
    const [mx, my] = meio.length > 1 ? [(pos(meio[0])[0] + pos(meio[1])[0]) / 2, pos(meio[0])[1]] : pos(meio[0]);
    if (op?.toca) { const p = {}, chave = i => i === 0 ? 'minimo' : i === n - 1 ? 'maximo' : meio.includes(i) ? 'mediana' : 'c' + (i + 1), NOMES = { minimo: 'mínimo', maximo: 'máximo', mediana: 'mediana' }; o.forEach((x, i) => { const [cx, y] = pos(i), k = chave(i), r = [cx - q / 2 + 3, y, q - 6, 54]; if (p[k]) p[k][6].push(r); else p[k] = [cx, y + 54, NOMES[k] || MENOS(x), '', 'b', r, []]; }); return { w: 380, h: 42 + Math.ceil(n / col) * 76 + 30, max: 540, corpo: s, partes: p, alt: `${n} valores ordenados em caixas: ${o.map(MENOS).join('; ')}.` }; }
    return { w: 380, h: 42 + Math.ceil(n / col) * 76 + 30, max: 540, corpo: s, partes: { minimo: [pos(0)[0], pos(0)[1], 'mínimo', 'O menor valor.', 'c'], ...(mostra && { mediana: [mx, my + 68, 'mediana', meio.length > 1 ? 'É a média dos dois valores do meio.' : 'O valor do meio, depois de ordenar.', 'b'] }), maximo: [pos(n - 1)[0], pos(n - 1)[1] + (n > col ? 58 : 0), 'máximo', 'O maior valor.', n > col ? 'b' : 'c'] }, alt: `${n} valores ordenados em cartões: ${o.map(MENOS).join('; ')}.`, ...(iguais && { grupos: [] }) }; // com o mínimo igual à mediana não se pergunta «onde está o mínimo?»
  },
  /** Notação científica: n × 10^e, com a vírgula a saltar e casas. completa: true escreve os zeros. */
  potencias(v, op) {
    const { e = 6, completa } = v, n = String(v.n ?? '4,5').replace('.', ','), puxa = rotulada(v, op) ? 50 : 0;
    const [int, dec = ''] = n.split(','), dig = int + dec, total = Math.max(dig.length, int.length + e), W = 380, q = Math.min(40, 348 / total), x0 = (W - total * q) / 2, y = 176, E = String(e);
    const bx = 190 - puxa - (String(n).length * 22 + 130) / 2, cw = String(n).length * 22;
    let s = T(bx + cw / 2, 92, n, { s: 40, w: 800 }) + T(bx + cw + 26, 90, '×', { s: 30, w: 700 }) + T(bx + cw + 70, 92, '10', { s: 40, w: 800 }) + T(bx + cw + 96 + E.length * 7, 68, E, { s: 24, w: 900 });
    for (let i = 0; i < total; i++) { const x = x0 + i * q, d = dig[i] ?? (completa ? '0' : ''); s += R(x + 1.5, y, q - 3, 44, 7, d === '' ? 'var(--vf)' : clara(i < dig.length ? 0 : 3, 24), d === '' ? 'stroke="var(--vs)" stroke-width="2" stroke-dasharray="4 4"' : '') + T(x + q / 2, y + 30, d, { s: Math.min(26, q), w: 800 }); }
    s += T(x0 + int.length * q, y + 46, ',', { s: 34, w: 900, c: 'var(--vt)' });
    for (let i = 0; i < e; i++) { const a = x0 + (int.length + i) * q, b = a + q; s += P(`M${f1(a + 1)} ${y + 54}Q${f1((a + b) / 2)} ${y + 78} ${f1(b - 1)} ${y + 55}`, 'none', K(1), 2.5) + P(`M${f1(b - 6)} ${y + 59}L${f1(b - 1)} ${y + 55}L${f1(b)} ${y + 62}`, 'none', K(1), 2.5) + T((a + b) / 2, y + 84, i + 1, { s: Math.min(14, q * .6), w: 800 }); }
    return { w: W, h: y + 96, max: 540, corpo: s, partes: { coeficiente: [bx + cw / 2, 50, 'coeficiente', 'Um número maior ou igual a 1 e menor que 10.', 'c'], base: [bx + cw + 70, 108, 'base', 'Nas potências da notação científica é 10.', 'b'], expoente: [bx + cw + 108 + E.length * 14, 60, 'expoente', 'Quantas casas salta a vírgula.', 'd'] }, alt: `${n} vezes 10 elevado a ${e}, com a vírgula a saltar ${e} casas.` };
  },
  /** Régua de potências de 10 (vertical). de, ate: expoentes; marcos: [[expoente, texto]]. */
  ordensGrandeza({ de = -3, ate = 8, marcos = [] }) {
    const n = ate - de + 1, a = 36, H = n * a + 24, sup = e => String(e).replace('-', '−'), Y = e => 24 + (ate - e) * a; let s = R(82, 8, 12, H - 16, 6, clara(0, 30));
    for (let e = de; e <= ate; e++) { const y = Y(e); s += L(76, y, 100, y, 'var(--vt)', 2) + T(52, y + 7, '10', { s: 18, w: 800, a: 'end' }) + T(53, y - 3, sup(e), { s: 13, w: 800, a: 'start' }); }
    const vistos = {};
    for (const [e, t] of marcos) { const k = vistos[e] = (vistos[e] || 0) + 1; if (k > 1) continue; const y = Y(e), todos = marcos.filter(m => m[0] === e).map(m => m[1]).join(', '); s += C(88, y, 7, K(1), 'stroke="#fff" stroke-width="2"') + L(100, y, 116, y, K(1), 2.5) + R(116, y - 15, Math.min(252, todos.length * 8.4 + 22), 30, 10, clara(1, 18)) + T(127, y + 5, todos, { s: 15, w: 700, a: 'start' }); }
    return { w: 380, h: H, max: 440, corpo: s, partes: {}, alt: `Régua de potências de 10, de 10 elevado a ${de} a 10 elevado a ${ate}${marcos.length ? `, com exemplos: ${marcos.map(m => m[1]).join(', ')}` : ''}.` };
  },
  /** Barra de 0 a 100 % com a quantidade por baixo. total; p: percentagem pintada; parte: o que se escreve por baixo de p («?»). */
  barraPercentagem({ total = 80, p = 25, parte = '?' }) {
    const X = v => 30 + v * 3.2, q = Math.max(0, Math.min(100, p)), t = v => typeof v === 'number' ? MENOS(v) : v;
    let s = R(30, 96, 320, 42, 8, 'var(--vf)') + R(30, 96, q * 3.2, 42, 8, K(0)); for (let v = 10; v < 100; v += 10) s += L(X(v), 96, X(v), 138, '#fff', 1.5);
    s += R(30, 96, 320, 42, 8, 'none', 'stroke="var(--vt)" stroke-width="2"');
    for (const v of [0, 25, 50, 75, 100]) if (Math.abs(v - q) > 13 || v === q) s += T(X(v), 36, `${v}%`, { s: 14, w: v === q ? 900 : 600 }); s += [0, 25, 50, 75, 100].includes(q) ? '' : T(X(q), 36, `${num(q)}%`, { s: 16, w: 900 });
    s += L(X(q), 46, X(q), 152, 'var(--vt)', 2.5);
    if (q > 11) s += T(30, 171, '0', { s: 16, w: 700 }); if (q < 86) s += T(350, 171, t(total), { s: 17, w: 800 });
    s += T(X(q), 173, t(q === 100 ? total : parte), { s: 19, w: 900 });
    return { w: 380, h: 188, max: 540, corpo: s, partes: { parte: [X(q / 2), 108, 'parte', 'A quantidade que corresponde à percentagem.', 'c'], total: [342, 108, 'total', 'O todo: 100 %.', 'c'] }, alt: `Barra de percentagem com ${num(p)}% pintado; o total é ${t(total)}.` };
  },
  /** Mapa com dois pontos a `cm` centímetros um do outro e a barra de 1 cm. escala: 1 : escala. */
  escalaMapa(v) {
    v.nomes ??= false; const { escala = 50000, cm = 4 } = v;
    const c = Math.max(1, Math.min(9, cm)), u = Math.min(52, 280 / c), ax = 190 - c * u / 2, bx = ax + c * u, ay = 112, W = 380, milhar = String(escala).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    let s = R(8, 8, 364, 184, 16, clara(2, 14), `stroke="${escura(2)}" stroke-width="2"`) + P('M8 52C90 30 130 84 210 58S330 30 372 66', 'none', clara(0, 55), 13) + P('M58 192C80 130 150 176 196 140S290 96 372 150', 'none', '#fff', 9) + P('M250 8C236 60 290 110 262 192', 'none', '#fff', 6);
    for (const [x, y] of [[46, 92], [70, 80], [320, 108], [338, 122], [128, 166], [308, 174], [176, 30]]) if (Math.min(Math.abs(x - ax), Math.abs(x - bx)) > 24 || Math.abs(y - ay - 10) > 34) s += C(x, y, 10, clara(2, 60)) + C(x - 3, y - 3, 3.5, '#fff', 'opacity=".5"');
    s += L(ax, ay, bx, ay, 'var(--vt)', 2.5, 'stroke-dasharray="7 6"') + T((ax + bx) / 2, ay - 10, `${num(cm)} cm`, { s: 16, w: 800, x: HALO });
    for (const [x, n] of [[ax, 'A'], [bx, 'B']]) s += C(x, ay, 8, K(1), 'stroke="#fff" stroke-width="3"') + T(x, ay + 29, n, { s: 19, w: 900, x: HALO });
    const sx = 190 - u / 2, sy = 222;
    s += R(sx, sy - 6, u / 2, 12, 0, 'var(--vt)') + R(sx + u / 2, sy - 6, u / 2, 12, 0, '#fff') + R(sx, sy - 6, u, 12, 0, 'none', 'stroke="var(--vt)" stroke-width="2"') + L(sx, sy - 11, sx, sy + 11) + L(sx + u, sy - 11, sx + u, sy + 11) + T(sx + u / 2, sy + 28, '1 cm', { s: 14, w: 700 }) + T(372, sy + 6, `1 : ${milhar}`, { s: 17, w: 800, a: 'end' });
    return { w: W, h: 260, max: 560, corpo: s, partes: { A: [ax, ay, 'ponto A', '', 'c'], B: [bx, ay, 'ponto B', '', 'c'], barra: [sx, sy, 'escala', '1 cm no mapa vale o número da escala em centímetros na realidade.', 'e'] }, alt: `Mapa com os pontos A e B a ${num(cm)} cm um do outro, à escala 1 para ${milhar}.` };
  },
};
