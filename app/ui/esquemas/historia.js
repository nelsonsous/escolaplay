// Tempo e sociedade: frisos, séculos, organogramas, pirâmide, causas e consequências. Texto escrito no desenho não se repete nas partes.
import { K, f1, T, R, L, P, C, seta, quebra, clara } from '../traco.js';
import { plural } from '../../nucleo/util.js';

const larg = (l, s) => Math.max(...l.map(t => t.length)) * s * .56;
const linhas = (x, y, l, o = {}) => l.map((t, i) => T(x, y + i * (o.s || 14) * 1.2, t, o)).join('');
const ano = n => n < 0 ? `${-n} a.C.` : `${n || 1}`;
const anoLongo = n => n < 0 ? ano(n) : `${n || 1} d.C.`;
const ROM = n => [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, '');
const seculo = n => Math.ceil(Math.abs(n || 1) / 100) * (n < 0 ? -1 : 1);
const nomeSec = s => `séc. ${ROM(Math.abs(s))}${s < 0 ? ' a.C.' : ''}`;
const semNomes = v => { v.nomes ??= false; };
const caixa = (x, y, w, h, i, o = '') => R(x, y, w, h, 12, clara(i, 14), `stroke="${K(i)}" stroke-width="2" ${o}`);
/** Bonequinho: cheio (pintado) ou só o contorno. */
const gente = (x, y, k, cheio) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k})" ${cheio ? `fill="${K(0)}" stroke="${K(0)}"` : 'fill="#fff" stroke="var(--vs)"'} stroke-width="1.6" stroke-linejoin="round"><circle cy="-6" r="4.6"/><path d="M-7 11v-5a7 6.5 0 0 1 14 0v5z"/></g>`;

/** Organograma de Atenas: [x, y, w, h, texto, nome, explicação, cor]. */
const ATENAS = {
  cidadaos: [20, 4, 320, 112, ['homens livres, adultos,', 'de pai e mãe atenienses'], 'cidadãos', 'Só eles tinham direitos políticos.', 0],
  eclesia: [55, 144, 250, 100, ['todos os cidadãos', 'vota as leis, a paz e a guerra'], 'Eclésia', 'Assembleia de todos os cidadãos.', 1],
  bule: [4, 288, 170, 106, ['500 sorteados', 'prepara as leis'], 'Bulé', 'Conselho dos 500.', 2],
  estrategos: [186, 288, 170, 106, ['10 eleitos', 'comandam o exército'], 'estrategos', 'Os únicos eleitos.', 3],
  magistrados: [4, 416, 170, 106, ['muitos sorteados', 'executam as decisões'], 'magistrados', 'Faziam cumprir o que se decidia.', 4],
  helieia: [186, 416, 170, 106, ['juízes sorteados', 'julga os casos'], 'Helieia', 'Tribunal de Atenas.', 5],
};

export default {
  /** Friso à escala; anos negativos são a.C. marcos [[ano, texto]]; epocas [[de, ate, texto]]; esconde: ['m2'] tapa o texto. */
  friso(v) {
    const { de, ate, passo = 100, marcos = [], epocas = [], esconde = [] } = v; semNomes(v);
    const w = 360, x0 = 16, x1 = 344, X = a => x0 + (a - de) / (ate - de) * (x1 - x0), era = de < 0 && ate > 0;
    const B = marcos.map(([a, t], i) => { const tapa = esconde.includes('m' + (i + 1)), l = tapa ? ['?'] : quebra(t, 14); return { i, a, t, l, x: X(a), w: Math.min(150, Math.max(larg(l, 14), larg([anoLongo(a)], 14.5)) + 16), h: 24 + l.length * 17 }; });
    const alt = Math.max(0, ...B.map(b => b.h)) + 8, ord = [...B].sort((a, c) => a.x - c.x), bate = (p, o) => o.lado === p.lado && (o.andar === p.andar ? p.bx < o.bx + o.w + 6 && o.bx < p.bx + p.w + 6 : o.andar < p.andar ? p.x > o.bx - 4 && p.x < o.bx + o.w + 4 : o.x > p.bx - 4 && o.x < p.bx + p.w + 4);
    let postos = [];
    // procura a arrumação com menos andares (com um limite de tentativas)
    for (let max = 1; max <= 8 && postos.length < ord.length; max++) {
      let resta = 20000; const tenta = i => { if (i === ord.length) return true; const b = ord[i];
        for (let andar = 0; andar < max; andar++) for (const lado of i % 2 ? [1, -1] : [-1, 1]) for (const d of [.5, .2, .8, .08, .92]) {
          if (--resta < 0) return false; const bx = Math.min(w - b.w - 2, Math.max(2, b.x - b.w * d)), p = { ...b, bx, lado, andar };
          if (b.x < bx + 7 || b.x > bx + b.w - 7 || postos.some(o => bate(p, o))) continue;
          postos.push(p); if (tenta(i + 1)) return true; postos.pop(); }
        return false; };
      postos = []; if (!tenta(0)) postos = [];
    }
    if (postos.length < ord.length) postos = ord.map((b, i) => ({ ...b, bx: Math.min(w - b.w - 2, Math.max(2, b.x - b.w / 2)), lado: i % 2 ? 1 : -1, andar: i >> 1 }));
    const na = Math.max(0, ...postos.filter(o => o.lado < 0).map(o => o.andar + 1)), nb = Math.max(0, ...postos.filter(o => o.lado > 0).map(o => o.andar + 1));
    const topo = 26, folga = esconde.length ? 74 : 40 /* com nomes tapados, é aí que ficam as vagas */, y = topo + na * alt + folga, yb = y + folga, fimM = yb + nb * alt;
    const E = epocas.map(([a, b, t], i) => { const l = quebra(t, 16), lw = larg(l, 14) + 8; return { i, a, b, t, l, lw, cx: Math.min(w - lw / 2 - 2, Math.max(lw / 2 + 2, X((a + b) / 2))), lin: 0 }; });
    E.forEach((e, i) => { while (E.slice(0, i).some(o => o.lin === e.lin && Math.abs(o.cx - e.cx) < (o.lw + e.lw) / 2 + 4)) e.lin++; });
    const altE = E.length ? Math.max(...E.map(e => e.l.length)) * 17 + 8 : 0, h = fimM + (E.length ? (Math.max(...E.map(e => e.lin)) + 1) * altE + 6 : 4);
    let s = '', partes = {};
    for (const e of E) { const cor = K(2 + e.i % 4), a = X(e.a), b = X(e.b); s += R(a, topo, b - a, fimM - topo, 4, cor, 'opacity=".13"') + R(a, fimM - 5, b - a, 5, 2.5, cor) + linhas(e.cx, fimM + 17 + e.lin * altE, e.l, { s: 14, w: 700 }); partes['e' + (e.i + 1)] = [(a + b) / 2, y, e.t, `De ${anoLongo(e.a)} a ${anoLongo(e.b)}.`, 'c']; }
    s += L(x0 - 8, y, x1 + 8, y, 'var(--vt)', 3) + P(`M${x1 + 6} ${y - 6}l8 6l-8 6`, 'none', 'var(--vt)', 3);
    const cada = Math.max(1, Math.ceil(34 / (X(passo) - X(0)))), numeros = era ? [[X(0), 1]] : [];
    for (let a = Math.ceil(de / passo) * passo; a <= ate; a += passo) { const g = Math.round(a / passo) % cada === 0; s += L(X(a), y - (g ? 6 : 4), X(a), y + (g ? 6 : 4), 'var(--vt)', 2); if (g && !(era && a === 0)) numeros.push([X(a), Math.abs(a) || 1]); if (g && !(era && a === 0)) s += T(X(a), y + 22, Math.abs(a) || 1, { s: 13, c: 'var(--v2)' }); }
    if (era) { const z = X(0); s += L(z, 6, z, y + 10, K(3), 3, 'stroke-dasharray="7 5"') + C(z, y, 7, K(3), 'stroke="#fff" stroke-width="2"') + T(z - 10, 17, '← a.C.', { a: 'end', s: 15, w: 800 }) + T(z + 10, 17, 'd.C. →', { a: 'start', s: 15, w: 800 }) + T(z, y + 22, '1', { s: 14, w: 800 }); }
    else s += T(10, 17, de < 0 ? 'anos a.C.' : 'anos d.C.', { a: 'start', s: 15, w: 800 });
    for (const o of postos) { const by = o.lado < 0 ? y - folga - o.andar * alt - o.h : yb + o.andar * alt, cor = K(o.lado < 0 ? 0 : 1);
      const tapa = o.lado > 0 && numeros.some(([x, n]) => Math.abs(o.x - x) < String(n).length * 3.7 + 3);
      s += (o.lado < 0 ? L(o.x, by + o.h, o.x, y, cor, 2) : tapa ? L(o.x, y, o.x, y + 9, cor, 2) + L(o.x, y + 28, o.x, by, cor, 2) : L(o.x, y, o.x, by, cor, 2)) + caixa(o.bx, by, o.w, o.h, o.lado < 0 ? 0 : 1) + T(o.bx + o.w / 2, by + 17, anoLongo(o.a), { s: 14.5, w: 800 }) + linhas(o.bx + o.w / 2, by + 34, o.l, { s: 14, w: 600 }) + C(o.x, y, 5.5, cor, 'stroke="#fff" stroke-width="2"');
      partes['m' + (o.i + 1)] = [o.x, y, o.t, anoLongo(o.a) + '.', o.lado < 0 ? 'c' : 'b']; }
    return { w, h, max: 560, corpo: s, partes, alt: `Friso cronológico de ${anoLongo(de)} a ${anoLongo(ate)}, com ${plural(marcos.length, 'acontecimento marcado', 'acontecimentos marcados')}.` };
  },
  /** Régua de séculos, um por linha; anos [753, -27] são marcados no seu século. esconde: true tira os números dos séculos (numa legenda sai a coluna toda: responde-se só nos lugares ao lado dos anos). */
  seculos(v, op) {
    const { anos = [], esconde } = v, livre = esconde && op?.vagas, e = livre ? 84 : 0; semNomes(v);
    const sec = [...new Set(anos.map(seculo))].sort((a, b) => a - b), passa = s => s + 1 || 1, todos = [];
    for (let s = sec[0] ?? 1; s <= (sec.at(-1) ?? 1); s = passa(s)) todos.push(s);
    const curto = todos.length > 9, lista = curto ? todos.filter(s => sec.some(t => Math.abs(t - s) <= 1 && t * s > 0 || (t * s < 0 && Math.abs(t) === 1 && Math.abs(s) === 1))) : todos;
    const w = 340 - e, lh = 38; let y = 26, c = (livre ? '' : T(50, 16, 'século', { s: 13.5, w: 800, c: 'var(--v2)' })) + T(140 - e, 16, 'anos', { s: 13.5, w: 800, c: 'var(--v2)' }), partes = {}, ant = null;
    for (const s of lista) {
      if (ant != null && passa(ant) !== s) { c += T(livre ? 56 : 50, y + 14, '⋮', { s: 18, w: 800, c: 'var(--v2)' }); y += 24; }
      if (ant != null && ant < 0 && s > 0) { c += L(10, y + 3, w - 10, y + 3, K(3), 3, 'stroke-dasharray="7 5"') + T(w - 12, y - 4, 'a.C. ↑', { a: 'end', s: 13, w: 800 }) + T(w - 12, y + 19, 'd.C. ↓', { a: 'end', s: 13, w: 800 }); y += 8; }
      const n = Math.abs(s), i = s < 0 ? 0 : 1, aqui = anos.map((a, k) => [a, k]).filter(([a]) => seculo(a) === s);
      c += (livre ? '' : R(6, y, 88, lh - 4, 9, clara(i, 20), `stroke="${K(i)}" stroke-width="2"`) + T(50, y + 22, esconde ? '?' : ROM(n) + (s < 0 ? ' a.C.' : ''), { s: 16, w: 800 })) + T(140 - e, y + 22, s < 0 ? `${n * 100} a ${n * 100 - 99}` : `${n * 100 - 99} a ${n * 100}`, { s: 14 });
      aqui.forEach(([a, k], j) => { const x = 206 - e + j * 44; c += R(x - 21, y + 4, 42, lh - 12, 13, K(3), 'opacity=".3"') + T(x, y + 22, Math.abs(a), { s: 14.5, w: 800 }); partes['a' + (k + 1)] = [x + 21, y + 17, nomeSec(s), `${anoLongo(a)} fica no ${nomeSec(s)}.`, 'd']; });
      y += lh; ant = s;
    }
    return { w, h: y + 4, max: 500, corpo: c, partes, alt: `Régua de séculos com os anos ${anos.map(anoLongo).join(', ')}.` };
  },
  /** 3.º ano: linha com passado, presente e futuro. marcos [[ano, texto]]; hoje: o ano presente. */
  linhaVida(v) {
    const { de = 1950, ate = 2050, marcos = [], hoje = 2026 } = v;
    const w = 360, X = a => 14 + (a - de) / (ate - de) * 320, xh = X(hoje), dec = Math.max(1, Math.ceil(36 / (X(10) - X(0))));
    const ord = marcos.map(([a, t]) => ({ a, l: quebra(t, 12), x: X(a) })).sort((a, b) => a.x - b.x), fim = [], alt = Math.max(1, ...ord.map(m => m.l.length)) * 18 + 34;
    for (const m of ord) { m.w = larg(m.l, 15) + 18; m.bx = Math.min(w - m.w - 3, Math.max(3, Math.min(m.x - m.w / 2, m.a <= hoje ? xh - m.w - 5 : w))); let n = 0; while (n < 5 && fim[n] > m.bx - 6) n++; m.n = n; fim[n] = m.bx + m.w; }
    const na = Math.max(1, ...ord.map(m => m.n + 1)), y = 40 + na * alt + 8, h = y + 138;
    let c = R(6, y - 11, xh - 6, 22, 8, clara(0, 34)) + R(xh, y - 11, w - 20 - xh, 22, 0, clara(2, 40)) + P(`M${w - 20} ${y - 18}L${w - 3} ${y}L${w - 20} ${y + 18}Z`, clara(2, 40));
    for (let a = Math.ceil(de / 10) * 10; a <= ate; a += 10) { c += L(X(a), y - 11, X(a), y + 11, '#fff', 2.5); if ((a / 10) % dec === 0) c += T(X(a), y + 30, a, { s: 14 }); }
    for (const m of [...ord].reverse()) { const by = y - 26 - m.n * alt - (m.l.length * 18 + 26); c += L(m.x, by + 8, m.x, y, K(3), 2.5) + caixa(m.bx, by, m.w, m.l.length * 18 + 26, 3, 'style="fill:#fff"') + T(m.bx + m.w / 2, by + 19, m.a, { s: 16, w: 800 }) + linhas(m.bx + m.w / 2, by + 38, m.l, { s: 15 }) + C(m.x, y, 7, K(3), 'stroke="#fff" stroke-width="2.5"'); }
    c += L(xh, 30, xh, y + 16, K(1), 4) + T(Math.min(w - 50, xh), 20, `hoje: ${hoje}`, { s: 16, w: 800 });
    const chave = (a, b, i) => P(`M${f1(a)} ${y + 46}v8H${f1(b)}v-8`, 'none', K(i), 3.5);
    c += chave(8, xh - 4, 0) + chave(xh + 4, w - 4, 2) + L(xh, y + 40, xh, y + 90, K(1), 4, 'stroke-dasharray="1 8"') + C(xh, y + 90, 6, K(1));
    return { w, h, max: 560, corpo: c, alt: `Linha do tempo de ${de} a ${ate}, com o passado à esquerda de hoje e o futuro à direita.`,
      partes: { passado: [(8 + xh) / 2, y + 54, 'passado', 'O que já aconteceu.', 'b'], presente: [xh, y + 90, 'presente', 'O que acontece agora.', 'b'], futuro: [(xh + w) / 2, y + 54, 'futuro', 'O que ainda vai acontecer.', 'b'] } };
  },
  /** As instituições da democracia de Atenas no século V a.C. */
  democracia() {
    const w = 360, h = 526; let c = '', partes = {};
    c += L(180, 244, 180, 469, 'var(--vs)', 3) + L(174, 341, 186, 341, 'var(--vs)', 3) + L(174, 469, 186, 469, 'var(--vs)', 3);
    for (const [k, [x, y, bw, bh, tx, n, d, i]] of Object.entries(ATENAS)) {
      const cid = k === 'cidadaos'; c += caixa(x, y, bw, bh, i);
      if (cid) for (let j = 0; j < 9; j++) c += gente(x + 80 + j * 20, y + 60, .9, true);
      c += tx.map((t, j) => T(x + bw / 2, y + bh - 25 + j * 18, t, { s: j || cid ? 14 : 15, w: cid ? 600 : j ? 600 : 800 })).join('');
      partes[k] = [x + bw / 2, y + 42, n, d, 'c', [x, y, bw, bh]];
    }
    const s = (x1, y1, x2, y2, t, tx) => seta(x1, y1, x2, y2, 'var(--vt)', 3) + T(tx, (y1 + y2) / 2 + 5, t, { a: tx < x1 ? 'end' : 'start', s: 14, w: 800 });
    c += s(180, 117, 180, 142, 'participam na', 190) + s(89, 286, 89, 247, 'propõe leis', 82) + s(271, 246, 271, 285, 'elege', 278);
    return { w, h, max: 520, corpo: c, partes, alt: 'Organograma: os cidadãos formam a assembleia; um conselho prepara as leis, há dez eleitos para o exército, magistrados e um tribunal.' };
  },
  /** Organograma genérico: caixas [[chave, nome, o que faz]] empilhadas; setas [[de, para, texto]] por índice. */
  instituicoes({ caixas, setas = [] }, op) {
    const n = caixas.length, longa = setas.some(([a, b]) => Math.abs(a - b) > 1), w = 360, bw = longa ? 250 : 280, x = (w - bw) / 2;
    const Y = []; let y = 4, c = '', partes = {};
    caixas.forEach((q, i) => { const l = q[2] ? quebra(q[2], longa ? 27 : 31) : [], bh = 44 + l.length * 18 + 6; Y.push([y, bh, l]); y += bh + 44; });
    const h = y - 40;
    caixas.forEach(([k, nome, desc], i) => { const [by, bh, l] = Y[i]; c += caixa(x, by, bw, bh, i % 6) + linhas(w / 2, by + 56, l, { s: 14.5 }); partes[k] = [w / 2, by + (op?.toca ? 26 : 41), nome, desc || '', 'c', [x, by, bw, bh]]; });
    let esq = 0, dir = 0;
    for (const [a, b, t] of setas) {
      const [ya, ha] = Y[a], [yb, hb] = Y[b];
      if (Math.abs(a - b) === 1) { const par = setas.some(o => o[0] === b && o[1] === a), px = w / 2 + (par ? (b > a ? -50 : 50) : 0), de = b > a ? ya + ha + 2 : ya - 2, ate = b > a ? yb - 2 : yb + hb + 2; c += seta(px, de, px, ate, 'var(--vt)', 3); if (t) c += T(par && b > a ? px - 10 : px + 10, (de + ate) / 2 + 5, t, { a: par && b > a ? 'end' : 'start', s: 14, w: 800 }); }
      else { const e = (esq + dir) % 2, m = e ? esq++ : dir++, sx = e ? -1 : 1, bx = w / 2 + sx * bw / 2, lx = bx + sx * (20 + m * 22), p = ya + ha / 2 + 8, q = yb + hb / 2 - 8; c += P(`M${bx} ${p}H${lx}V${q}H${bx + sx * 10}`, 'none', 'var(--vt)', 2.5) + seta(bx + sx * 14, q, bx + sx * 2, q, 'var(--vt)', 2.5); if (t) { const tx = lx + sx * (sx > 0 ? 14 : 8), ty = (p + q) / 2; c += T(tx, ty, t, { s: 14, w: 800, x: ` transform="rotate(-90 ${tx} ${f1(ty)})"` }); } }
    }
    return { w, h, max: 520, corpo: c, partes, alt: `Organograma com ${n} caixas ligadas por setas.` };
  },
  /** Pirâmide social, do topo para a base: niveis [[nome, quem são]]; esconde: ['n2'] tapa a descrição. */
  piramide({ niveis, esconde = [] }) {
    const n = niveis.length, w = 360, lh = 90, h = n * lh + 4; let c = '', partes = {};
    const meia = i => 112 + (n > 1 ? i / n : 0) * 66;
    niveis.forEach(([nome, desc], i) => { const y = 2 + i * lh, a = meia(i), b = meia(i + 1), l = esconde.includes('n' + (i + 1)) ? ['?'] : quebra(desc || '', Math.floor((a + b) / 8.4));
      c += P(`M${f1(180 - a)} ${y}H${f1(180 + a)}L${f1(180 + b)} ${y + lh - 5}H${f1(180 - b)}Z`, clara(i % 6, 24), K(i % 6), 2.5) + linhas(180, y + (l.length > 1 ? 58 : 66), l.slice(0, 2), { s: 14.5 });
      partes['n' + (i + 1)] = [180, y + 40, nome, desc || '', 'c']; });
    return { w, h, max: 520, corpo: c, partes, alt: `Pirâmide social com ${n} níveis; o topo é o mais estreito.` };
  },
  /** total figurinhas, das quais pinta são cidadãs (cheias; as outras só em contorno). */
  quemVota({ total = 100, pinta = 12 }) {
    const col = total > 60 ? 10 : Math.ceil(Math.sqrt(total * 2)), lin = Math.ceil(total / col), w = 340, px = 300 / col, k = Math.min(1.25, px / 20), py = 28 * k, y0 = 46, h = y0 + lin * py + 90; let c = '';
    const pos = i => [20 + px * (i % col + .5), y0 + py * (Math.floor(i / col) + .5)];
    for (let i = 0; i < total; i++) c += gente(...pos(i), f1(k), i < pinta);
    const fim = y0 + lin * py + 6;
    c += gente(36, h - 18, 1.2, true) + T(52, h - 12, `${pinta} em ${total}`, { a: 'start', s: 16, w: 800 }) + gente(196, h - 18, 1.2, false) + T(212, h - 12, `${total - pinta} em ${total}`, { a: 'start', s: 16, w: 800 });
    const [ax, ay] = pos(Math.min(pinta, col) >> 1), [bx, by] = pos(total - 1 - (Math.min(col, total - pinta) >> 1));
    return { w, h, max: 460, corpo: c, partes: { cidadaos: [ax, ay - 13 * k, 'cidadãos', 'Tinham direitos políticos.', 'c'], outros: [bx, Math.max(by, fim - 14), 'sem direitos políticos', 'Mulheres, crianças, metecos e escravos.', 'b'] }, alt: `${total} figuras de pessoas; ${pinta} estão pintadas.` };
  },
  /** Duas colunas lado a lado, linha a linha: t os títulos, a e b os textos; esconde: ['b2']. */
  comparaCol({ a, b, t, esconde = [] }) {
    const w = 360, n = Math.max(a.length, b.length); let y = 46, c = '';
    [0, 1].forEach(i => { const x = i ? 190 : 4; c += R(x, 4, 166, 34, 11, K(i), 'opacity=".28"') + T(x + 83, 27, t[i], { s: 16, w: 800 }); });
    for (let j = 0; j < n; j++) {
      const l = [a, b].map((col, i) => esconde.includes('ab'[i] + (j + 1)) ? ['?'] : quebra(col[j] ?? '', 18)), bh = Math.max(l[0].length, l[1].length) * 18 + 16;
      l.forEach((ls, i) => { const x = i ? 190 : 4; c += caixa(x, y, 166, bh, i) + linhas(x + 83, y + bh / 2 - (ls.length - 1) * 9 + 5, ls, { s: 14.5 }); });
      c += L(170, y + bh / 2, 190, y + bh / 2, 'var(--vs)', 3) + C(170, y + bh / 2, 4, K(0)) + C(190, y + bh / 2, 4, K(1)); y += bh + 8;
    }
    return { w, h: y, max: 540, corpo: c, partes: {}, alt: `Comparação entre ${t[0]} e ${t[1]}.` };
  },
  /** Causas → acontecimento → consequências. esconde: ['c2', 'facto', 'e1'] tapa o texto. */
  causas(v) {
    const { causas = [], facto, efeitos = [], esconde = [] } = v; v.nomes ??= ['c1', 'facto', 'e1'].filter(k => k === 'facto' || (k === 'c1' ? causas : efeitos).length);
    const w = 360; let y = 0, c = '', partes = {};
    const um = (k, t, i, nome, forte) => { const l = esconde.includes(k) ? ['?'] : quebra(t, forte ? 26 : 30), bh = l.length * 19 + 18, primeiro = forte || k.endsWith('1') && k.length === 2;
      c += forte ? R(36, y, 288, bh, 14, clara(3, 40), `stroke="${K(3)}" stroke-width="3.5"`) : caixa(36, y, 288, bh, i); c += linhas(180, y + 24, l, { s: forte ? 16 : 14.5, w: forte ? 800 : 600 }); partes[k] = primeiro ? [180, y, nome, '', 'c'] : [36, y + bh / 2, nome, '', 'e']; y += bh + 6; };
    const desce = () => { c += P(`M168 ${y}h24v12h10l-22 18l-22 -18h10z`, 'var(--vs)'); y += 36; };
    if (causas.length) { y += 40; causas.forEach((t, i) => um('c' + (i + 1), t, 0, 'causa')); desce(); }
    y += 40; um('facto', facto, 3, 'acontecimento', true);
    if (efeitos.length) { desce(); y += 40; efeitos.forEach((t, i) => um('e' + (i + 1), t, 2, 'consequência')); }
    return { w, h: y, max: 500, corpo: c, partes, alt: 'Esquema com as causas, o acontecimento e as consequências, ligados por setas.' };
  },
  /** Etapas de uma expansão, em círculos cada vez maiores: etapas [[data, território]] da primeira para a última. */
  expansao(v) {
    semNomes(v); const { etapas } = v, n = etapas.length, w = 340, passo = 66, r0 = 58, R1 = r0 + (n - 1) * passo / 2, h = 2 * R1 + 8, base = h - 4; let c = '', partes = {};
    for (let i = n - 1; i >= 0; i--) { const r = r0 + i * passo / 2; c += C(170, base - r, r, clara(3, 14 + (n - 1 - i) * 14), `stroke="${K(3)}" stroke-width="2.5"`); }
    etapas.forEach(([d, t], i) => { const topo = base - 2 * (r0 + i * passo / 2), y = i ? topo + 24 : base - r0 - 6, l = quebra(t, i ? 24 : 12); c += T(170, y, d, { s: 14, w: 800 }) + linhas(170, y + 18, l.slice(0, 2), { s: 14.5 }); partes['t' + (i + 1)] = [170 - (r0 + i * passo / 2), base - (r0 + i * passo / 2), t, d, 'e']; });
    return { w, h, max: Math.min(500, h * 1.4), corpo: c, partes, alt: `Círculos que mostram a expansão em ${n} etapas.` };
  },
};
