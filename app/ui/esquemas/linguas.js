// Língua: frases em caixas, tempos verbais, sílabas, famílias, narrativa, poema, comparativos, árvore de família, horário e banda desenhada.
import { K, f1, T, R, L, P, C, seta, quebra, clara, rotulada, rotuladas } from '../traco.js';
import { plural } from '../../nucleo/util.js';

const larg = (t, s) => String(t).length * s * .56, HALO = ' stroke="#fff" stroke-width="4" paint-order="stroke"';
const linhas = (x, y, l, o = {}) => l.map((t, i) => T(x, y + i * (o.s || 14) * 1.2, t, o)).join('');
const caixa = (x, y, w, h, i, o = '') => R(x, y, w, h, 12, clara(i, 14), `stroke="${K(i)}" stroke-width="2" ${o}`);
/** Pessoa simples, de pé, com os pés em (x, y) e altura a. */
const pessoa = (x, y, a, i, cabelo = '#5A3A22', ela = false) => {
  const r = a * .17, cy = y - a + r;
  return (ela ? P(`M${f1(x - r * 1.1)} ${f1(cy + r * .5)}Q${f1(x - r * 1.35)} ${f1(cy - r * 1.3)} ${f1(x)} ${f1(cy - r * 1.3)}Q${f1(x + r * 1.35)} ${f1(cy - r * 1.3)} ${f1(x + r * 1.1)} ${f1(cy + r * .5)}Z`, cabelo) : '') +
    R(x - a * .1, y - a * .28, a * .08, a * .28, a * .03, '#2B3A55') + R(x + a * .02, y - a * .28, a * .08, a * .28, a * .03, '#2B3A55') +
    P(`M${f1(x - a * .2)} ${f1(y - a * .22)}L${f1(x - a * .13)} ${f1(y - a * .66)}H${f1(x + a * .13)}L${f1(x + a * .2)} ${f1(y - a * .22)}Z`, K(i), K(i), 3) +
    C(x, cy, r, '#F2C29B') + P(`M${f1(x - r)} ${f1(cy)}Q${f1(x - r)} ${f1(cy - r * 1.2)} ${f1(x)} ${f1(cy - r * 1.1)}Q${f1(x + r)} ${f1(cy - r * 1.2)} ${f1(x + r)} ${f1(cy)}Q${f1(x)} ${f1(cy - r * .8)} ${f1(x - r)} ${f1(cy)}Z`, cabelo) +
    C(x - r * .35, cy + r * .1, Math.max(1.2, r * .1), '#2B2B2B') + C(x + r * .35, cy + r * .1, Math.max(1.2, r * .1), '#2B2B2B') + P(`M${f1(x - r * .35)} ${f1(cy + r * .45)}q${f1(r * .35)} ${f1(r * .3)} ${f1(r * .7)} 0`, 'none', '#2B2B2B', 1.4);
};
/** Balão: tipo 'fala' | 'pensa' | 'grito', com o bico virado para (bx, by). */
const balao = (x, y, w, h, bx, by, tipo = 'fala') => {
  const st = 'var(--vt)', m = Math.min(x + w - 22, Math.max(x + 22, bx));
  if (tipo === 'pensa') return R(x, y, w, h, Math.min(20, h / 2), '#fff', `stroke="${st}" stroke-width="2"`) + C(m, y + h + 7, 4.5, '#fff', `stroke="${st}" stroke-width="1.8"`) + C((m + bx) / 2, y + h + 17, 2.8, '#fff', `stroke="${st}" stroke-width="1.6"`);
  if (tipo === 'grito') { const p = [], n = 22; for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, k = i % 2 ? 1 : 1.2; p.push(`${f1(x + w / 2 + Math.cos(a) * w / 2 * k)} ${f1(y + h / 2 + Math.sin(a) * h / 2 * (i % 2 ? 1 : 1.3))}`); } return P(`M${p.join('L')}Z`, '#fff', st, 2); }
  return R(x, y, w, h, 14, '#fff', `stroke="${st}" stroke-width="2"`) + P(`M${f1(m - 8)} ${y + h - 1}L${f1(bx)} ${f1(by)}L${f1(m + 8)} ${y + h - 1}`, '#fff', st, 2) + L(m - 7, y + h - .5, m + 7, y + h - .5, '#fff', 2.5);
};
const PARENTES = {
  pt: ['avô', 'avó', 'avô', 'avó', 'pai', 'mãe', 'tio', 'tia', 'eu', 'irmão', 'irmã', 'primo', 'prima'],
  en: ['grandfather', 'grandmother', 'grandfather', 'grandmother', 'father', 'mother', 'uncle', 'aunt', 'me', 'brother', 'sister', 'cousin', 'cousin'],
  fr: ['grand-père', 'grand-mère', 'grand-père', 'grand-mère', 'père', 'mère', 'oncle', 'tante', 'moi', 'frère', 'sœur', 'cousin', 'cousine'],
};
const PARENTE = ['avo', 'ava', 'avo2', 'ava2', 'pai', 'mae', 'tio', 'tia', 'eu', 'irmao', 'irma', 'primo', 'prima'];
const retrato = (x, y, m, i) => C(x, y, 23, clara(i, 22), `stroke="${K(i)}" stroke-width="2.5"`) + (m === 'f' ? P(`M${x - 13} ${y + 13}Q${x - 17} ${y - 18} ${x} ${y - 18}Q${x + 17} ${y - 18} ${x + 13} ${y + 13}Z`, '#6B4226') : '') + C(x, y, 11, '#F2C29B') + P(`M${x - 11} ${y - 1}Q${x - 11} ${y - 14} ${x} ${y - 13}Q${x + 11} ${y - 14} ${x + 11} ${y - 1}Q${x} ${y - 9} ${x - 11} ${y - 1}Z`, '#6B4226') + C(x - 4, y + 1, 1.5, '#222') + C(x + 4, y + 1, 1.5, '#222') + P(`M${x - 4} ${y + 6}q4 3.5 8 0`, 'none', '#222', 1.4) + P(`M${x - 13} ${y + 19}q13 -10 26 0`, K(i));

export default {
  /** Frase em caixas com a função (ou classe) de cada uma. partes [[texto, função, {dentro:[[texto, função]…]}]]; mostra: true escreve as funções. */
  analise(v, op) {
    const { partes: frase, mostra, lg } = v; if (mostra || frase.every(p => !p[1] && !p[2]?.dentro)) v.nomes ??= false; const rot = rotulada(v, op);
    const w = 360, F = frase.some(p => p[2]?.dentro) ? 16 : 17, itens = [], tapa = v.letras === true ? true : [v.alvo || [], Array.isArray(v.letras) ? v.letras : Object.keys(v.letras || {})].flat(), ve = k => tapa !== true && !tapa.includes(k);
    frase.forEach(([t, f, o], i) => { const k = 'p' + (i + 1); if (o?.dentro) o.dentro.forEach(([a, b], j) => itens.push({ k: k + 'abcdef'[j], t: a, f: b, grupo: { k, f, n: o.dentro.length }, j, cor: i })); else itens.push({ k, t, f, cor: i }); });
    if (itens.some(e => !e.f)) v.nomes ??= itens.flatMap(e => [e.f && e.k, !e.j && e.grupo?.f && e.grupo.k]).filter(Boolean);
    const largo = f => mostra ? Math.max(...quebra(f, 12).map(l => larg(l, 14.5))) + 8 : Math.min(172, String(f).length * 8.2 + 26);
    for (const e of itens) { e.l = quebra(e.t, 26); e.w = Math.min(336, Math.max(Math.max(...e.l.map(l => larg(l, F))) + 12, largo(e.f))); }
    // um grupo encaixado começa numa fila nova e fica dentro de uma moldura
    const filas = [[]]; let x = 0;
    itens.forEach((e, i) => { const junto = e.grupo && !e.j ? itens.slice(i, i + e.grupo.n).reduce((s, o) => s + o.w + 6, -6) : 0, max = e.grupo ? 340 : 354, muda = i && (e.grupo?.k !== itens[i - 1].grupo?.k); if (x && (muda || x + (junto && junto <= max ? junto : e.w) > max)) { filas.push([]); x = 0; } filas.at(-1).push(e); x += e.w + 6; });
    const nLin = mostra ? Math.max(...itens.map(e => quebra(e.f, 12).length)) : 0, quais = rot && rotuladas(v, op), baixo = fila => mostra ? nLin * 17 + 10 : !rot ? 2 : op?.toca && !fila[0].grupo ? 10 : quais === true || fila.some(e => quais.includes(e.k)) ? 52 : 8;
    let y = 4, c = '', fundo = '', partes = {}, g = null;
    filas.forEach((fila, n) => {
      const grupo = fila[0].grupo, hb = Math.max(...fila.map(e => e.l.length)) * 21 + 16, lf = fila.reduce((s, e) => s + e.w + 6, -6); let px = (w - lf) / 2;
      if (grupo && !g) { g = { ...grupo, y, lf: 0 }; y += 8; }
      if (g) g.lf = Math.max(g.lf, lf);
      for (const e of fila) {
        const cx = px + e.w / 2, cor = e.grupo ? e.j : e.cor;
        c += R(px, y, e.w, hb, 11, clara(cor % 6, 15), 'style="stroke:#fff;stroke-width:1"') + R(px + 3, y + hb - 5, e.w - 6, 5, 2.5, K(cor % 6)) + linhas(cx, y + hb / 2 - (e.l.length - 1) * 10.5 + 5, e.l, { s: F });
        if (mostra && ve(e.k)) c += linhas(cx, y + hb + 18, quebra(e.f, 12), { s: 14.5, w: 800, c: 'var(--v2)' });
        partes[e.k] = [cx, y + hb - 2, e.f || e.t, e.f ? `«${e.t}»` : '', 'b', [px, y, e.w, hb]];
        px += e.w + 6;
      }
      y += hb + baixo(fila);
      if (g && filas[n + 1]?.[0].grupo?.k !== g.k) {
        const fim = y + (mostra ? 24 : rot ? 50 : 8), lm = Math.min(354, Math.max(g.lf + 18, 200));
        fundo += R((w - lm) / 2, g.y, lm, fim - g.y, 16, 'var(--vf)', 'stroke="var(--vt)" stroke-width="2" stroke-dasharray="7 5"');
        if (mostra && ve(g.k)) c += T(w / 2, y + 15, g.f, { s: 16, w: 800 });
        partes[g.k] = [w / 2, y + (op?.toca ? 24 : 2), g.f, `«${frase[g.k.slice(1) - 1][0]}»`, 'b'];
        y = fim; g = null;
      }
      y += 8;
    });
    return { w, h: y, max: 620, corpo: lg ? `<g lang="${lg}">${fundo}${c}</g>` : fundo + c, partes, alt: `Frase dividida em partes: ${frase.map(p => p[0]).join(' | ')}.` };
  },
  /** Linha do tempo verbal. marcos [[zona, texto, tempo verbal?, 'dura'?]] por ordem de acontecimento; zona: 'passado' | 'presente' | 'futuro'; 'dura' desenha uma ação prolongada. */
  tempos(v, op) {
    const { marcos, lg } = v; if (!marcos.some(m => m[2])) v.nomes ??= false; const pe = rotulada(v, op) ? 88 : 36;
    const NOMES = { en: ['past', 'now', 'future'], fr: ['passé', 'maintenant', 'futur'], pt: ['passado', 'agora', 'futuro'] }[lg || 'pt'], ZONAS = ['passado', 'presente', 'futuro'];
    const w = 360, n = [0, 1, 2].map(z => marcos.filter(m => m[0] === ZONAS[z]).length);
    // largura de cada zona conforme o que tem; «agora» é a linha do presente
    const peso = [Math.max(n[0], .7), Math.max(n[1], .35), Math.max(n[2], .7)], tot = peso[0] + peso[1] + peso[2], ini = [6]; peso.forEach((p, i) => ini.push(ini[i] + p / tot * 340));
    const agora = (ini[1] + ini[2]) / 2, conta = [0, 0, 0];
    const M = marcos.map(([zona, t, nome, dura], i) => { const z = Math.max(0, ZONAS.indexOf(zona)), j = conta[z]++, x = z === 1 && n[1] === 1 ? agora : ini[z] + (ini[z + 1] - ini[z]) * (j + .5) / n[z]; return { i, z, x, t, nome: nome || NOMES[z], dura: dura === 'dura', l: quebra(t, 13) }; });
    const ord = [...M].sort((a, b) => a.x - b.x), fim = [];
    for (const m of ord) { m.w = Math.min(160, Math.max(...m.l.map(l => larg(l, 15.5))) + 18); m.bx = Math.min(w - m.w - 3, Math.max(3, m.x - m.w / 2)); let a = 0; while (fim[a] > m.bx - 5) a++; m.a = a; fim[a] = m.bx + m.w; m.h = m.l.length * 19 + 12; }
    const andares = Math.max(...M.map(m => m.a + 1)), alt = Math.max(...M.map(m => m.h)) + 8, y = 8 + andares * alt + 18, h = y + pe + 12;
    let c = '', partes = {};
    c += L(8, y, w - 14, y, 'var(--vt)', 3.5) + P(`M${w - 18} ${y - 8}l13 8l-13 8`, 'none', 'var(--vt)', 3.5);
    for (const m of [...ord].reverse()) { const cor = K(m.z === 0 ? 0 : m.z === 1 ? 2 : 4), i = m.z === 0 ? 0 : m.z === 1 ? 2 : 4, by = y - 18 - m.a * alt - m.h;
      c += L(m.x, by + m.h, m.x, y, cor, 2.5) + caixa(m.bx, by, m.w, m.h, i) + linhas(m.bx + m.w / 2, by + 21, m.l, { s: 15.5 }) + (m.dura ? R(m.x - 34, y - 7, 68, 14, 7, cor) + L(m.x - 24, y, m.x + 24, y, '#fff', 2, 'stroke-dasharray="4 6"') : C(m.x, y, 8, cor, 'stroke="#fff" stroke-width="2.5"')); }
    c += L(agora, y - 14, agora, y + 16, K(1), 4) + T(agora, y + pe, NOMES[1], { s: 15, w: 800 }) + T(8, y + pe, '← ' + NOMES[0], { a: 'start', s: 14, c: 'var(--v2)' }) + T(w - 6, y + pe, NOMES[2] + ' →', { a: 'end', s: 14, c: 'var(--v2)' });
    for (const m of M) partes['t' + (m.i + 1)] = [m.x, y + (m.dura ? 7 : 8), m.nome, `«${m.t}»`, 'b'];
    return { w, h, max: 600, corpo: c, partes, alt: `Linha do tempo verbal com ${marcos.map(m => `«${m[1]}» no ${m[0]}`).join(', ')}.` };
  },
  /** Palavra em sílabas; t: índice (de 0) da sílaba tónica, que fica maior. Sem t, ficam todas iguais. */
  silabas(v) {
    const { p, t } = v; if (t != null && p.length > 3) v.nomes ??= ['s' + (t + 1), 's' + (t > 1 ? 1 : p.length)];
    const w = 360, base = p.map((s, i) => larg(s, i === t ? 38 : 28) + (i === t ? 34 : 24)), soma = base.reduce((a, b) => a + Math.max(b, 52), 0) + 8 * (p.length - 1), k = Math.min(1, 352 / soma);
    let x = (w - soma * k) / 2, c = '', partes = {};
    p.forEach((s, i) => { const q = Math.max(base[i], 52) * k, ton = i === t, a = ton ? 88 : 62, y = 96 - a; c += R(x, y, q, a, 14, clara(ton ? 1 : 0, ton ? 26 : 14), `stroke="${K(ton ? 1 : 0)}" stroke-width="${ton ? 4 : 2}"`) + T(x + q / 2, y + a / 2 + (ton ? 13 : 9), s, { s: f1((ton ? 38 : 28) * Math.max(.72, k)), w: ton ? 800 : 600 }) + C(x + q / 2, 110, ton ? 8 : 4, ton ? K(1) : 'var(--vs)');
      partes['s' + (i + 1)] = [x + q / 2, 118, t == null ? `${i + 1}.ª sílaba` : ton ? 'sílaba tónica' : 'sílaba átona', `«${s}»`, 'b', [x, y, q, a]]; x += q + 8 * k; });
    return { w, h: 200, max: 520, corpo: c, partes, alt: `A palavra ${p.join('')} dividida em ${p.length} sílabas.` };
  },
  /** Família de palavras: o radical r ao centro, com peças de prefixos e de sufixos que encaixam. */
  palavraFamilia(v) {
    const { r, pref = [], suf = [] } = v; const sufixo = suf.findIndex(t => t.length > 1); v.nomes ??= ['radical', ...(pref.length ? ['pref1'] : []), ...(sufixo >= 0 ? ['suf' + (sufixo + 1)] : [])];
    const w = 360, n = Math.max(pref.length, suf.length, 1), H = 46, topo = 57, h = topo + n * (H + 10) + 46, meio = topo + (n * (H + 10) - 10) / 2, wr = Math.max(96, larg(r, 24) + 36), so = !pref.length || !suf.length, lado = so ? w - wr - 60 : (w - wr) / 2 - 12;
    const mede = t => Math.min(lado - 36, Math.max(74, larg(t + '-', 20) + 32)), outro = so && (pref.length || suf.length) ? Math.max(...[...pref, ...suf].map(mede)) + 12 : 0, xr = (w - wr - outro) / 2 + (pref.length ? outro : 0), xm = xr + wr / 2; let c = R(xr, meio - 36, wr, 72, 14, clara(3, 36), `stroke="${K(3)}" stroke-width="3.5"`) + T(xm, meio + 8, r, { s: 24, w: 800 }), partes = { radical: [xm, meio + 36, 'radical', 'A parte comum a todas as palavras da família.', 'b', [xr, meio - 36, wr, 72]] };
    const pecas = (lista, esq) => lista.forEach((t, i) => {
      const q = mede(t), y = topo + (i + (n - lista.length) / 2) * (H + 10), x = esq ? xr - 12 - q : xr + wr + 12, ym = y + H / 2, cor = esq ? 0 : 2;
      // o encaixe: a peça tem um dente virado para o radical
      const d = esq ? `M${x + 10} ${y}H${x + q}V${ym - 9}c14 -4 14 22 0 18V${y + H}H${x + 10}q-10 0 -10 -10V${y + 10}q0 -10 10 -10Z` : `M${x} ${y}H${x + q - 10}q10 0 10 10V${y + H - 10}q0 10 -10 10H${x}V${ym + 9}c-14 4 -14 -22 0 -18Z`;
      c += P(d, clara(cor, 22), K(cor), 2.5) + T(x + q / 2 + (esq ? 0 : 2), ym + 7, esq ? t + '-' : '-' + t, { s: 20, w: 800 });
      partes[(esq ? 'pref' : 'suf') + (i + 1)] = [...(i === 0 ? [x + q / 2, y] : i === lista.length - 1 ? [x + q / 2, y + H] : [esq ? x - 4 : x + q + 4, ym]), esq ? 'prefixo' : t.length > 1 ? 'sufixo' : 'vogal final', `«${t}» junta-se ${esq ? 'antes' : 'depois'} do radical.`, i === 0 ? 'c' : i === lista.length - 1 ? 'b' : esq ? 'e' : 'd', [x, y, q, H]];
    });
    pecas(pref, true); pecas(suf, false);
    return { w, h, max: 520, corpo: c, partes, alt: `O radical ${r} com ${plural(pref.length, 'prefixo', 'prefixos')} e ${plural(suf.length, 'terminação', 'terminações')}.` };
  },
  /** Momentos da ação: situação inicial, problema, peripécias e desenlace; simples: princípio, meio e fim; quadros: os três quadrados do plano da história. */
  narrativa(v, op) {
    const { simples, quadros, letras, alvo, mostra } = v;
    if (quadros) {
      const w = 360, q = 100, y = 8, N = [['principio', 'princípio', 'Quem, onde e quando.', 2], ['meio', 'meio', 'O que acontece: o problema.', 1], ['fim', 'fim', 'Como tudo se resolve.', 4]], partes = {}; let c = '';
      N.forEach(([k, n, d, cor], i) => { const x = 8 + i * 122, cx = x + q / 2; c += R(x, y, q, q, 16, clara(cor, 14), `stroke="${K(cor)}" stroke-width="3"`) + (i < 2 ? P(`M${x + q + 5} ${y + q / 2}h11m-5 -5l5 5l-5 5`, 'none', 'var(--v2)', 3.5) : '');
        c += !op?.licao ? [26, 46, 66].map((a, j) => L(x + 18, y + a, x + q - (j === 2 ? 40 : 18), y + a, 'var(--vs)', 5)).join('') : i === 0 ? C(cx - 18, y + 36, 11, K(cor)) + P(`M${cx - 36} ${y + 78}q0 -28 18 -28t18 28Z`, K(cor)) + P(`M${cx + 6} ${y + 78}v-26l15 -14l15 14v26Z`, clara(3, 60), K(3), 3) : i === 1 ? P([...Array(16)].map((_, j) => { const g = j * Math.PI / 8, r = j % 2 ? 22 : 36; return `${j ? 'L' : 'M'}${f1(cx + r * Math.sin(g))} ${f1(y + 50 - r * Math.cos(g))}`; }).join('') + 'Z', clara(3, 60), K(cor), 3) + T(cx, y + 62, '!', { s: 34, w: 800, c: K(cor) }) : P(`M${cx - 18} ${y + 80}V${y + 22}`, 'none', 'var(--v2)', 5) + P(`M${cx - 16} ${y + 22}h42l-10 14l10 14h-42Z`, K(cor));
        if (mostra) c += T(cx, y + q + 24, n, { s: 19, w: 800 }); partes[k] = [cx, y + q, n, d, 'b', [x, y, q, q]]; });
      return { w, h: rotulada(v, op) ? 158 : mostra ? 142 : 116, max: 560, corpo: c, partes, alt: 'Três quadrados em fila, da esquerda para a direita, para o plano da história.' };
    }
    const marcas = op?.toca || op?.vagas || letras || alvo, longe = op?.toca ? 0 : 15;
    const w = 360, D = simples ? { principio: [58, 150, 'princípio', 'Quem, onde e quando.'], meio: [180, 76, 'meio', 'O que acontece: o problema.'], fim: [302, 150, 'fim', 'Como tudo se resolve.'] }
      : { inicial: [40, 156, 'situação inicial', 'Apresentam-se as personagens, o lugar e o tempo.'], problema: [126, 110, 'problema', 'Algo vem mudar a situação.'], peripecias: [222, 62, 'peripécias', 'As ações para resolver o problema.'], desenlace: [320, 150, 'desenlace', 'Como a história acaba.'] };
    const pts = Object.values(D), y0 = mostra ? 0 : 44;
    const caminho = simples ? `M16 ${150 + y0}H80C130 ${150 + y0} 130 ${76 + y0} 180 ${76 + y0}S230 ${150 + y0} 280 ${150 + y0}H344` : `M14 ${156 + y0}H62C92 ${156 + y0} 100 ${120 + y0} 126 ${110 + y0}L170 ${70 + y0}L196 ${92 + y0}L222 ${62 + y0}L246 ${82 + y0}L266 ${48 + y0}C292 ${80 + y0} 288 ${150 + y0} 320 ${150 + y0}H348`;
    let c = P(`${caminho}V${200 + y0}H16Z`, clara(0, 12)) + P(caminho, 'none', K(0), 5), partes = {};
    Object.entries(D).forEach(([k, [x, y, n, d]], i) => { c += C(x, y + y0, 17, K(simples ? [2, 1, 4][i] : [2, 1, 3, 4][i]), 'stroke="#fff" stroke-width="3"') + (marcas ? '' : T(x, y + y0 + 6, i + 1, { s: 17, w: 800, c: '#fff' })) + (mostra ? T(Math.max(larg(n, 18) / 2 + 4, Math.min(w - larg(n, 18) / 2 - 4, x)), y + y0 + (i === 2 && !simples || i === 1 && simples ? -27 : 40), n, { s: 18, w: 800, x: HALO }) : '');
      partes[k] = [x, y + y0 + (i === 2 && !simples || i === 1 && simples ? -longe : longe), n, d, i === 2 && !simples || i === 1 && simples ? 'c' : 'b']; });
    return { w, h: 208 + y0, max: 600, corpo: c, partes, alt: `Arco da narrativa com ${pts.length} momentos.` };
  },
  /** tipo: 'participante' (quem conta vive a história), 'nao' (conta de fora); sem tipo, os dois. */
  narrador({ tipo }) {
    const w = 360, quais = tipo ? [tipo === 'participante'] : [true, false], H = 176; let c = '', partes = {};
    quais.forEach((part, i) => {
      const y = i * (H + 12) + (tipo ? 4 : 44), chao = y + H - 36;
      // a cena da história (moldura) e quem a conta
      c += R(part ? 8 : 134, y + 4, part ? 344 : 218, H - 20, 16, clara(part ? 0 : 2, 10), `stroke="${K(part ? 0 : 2)}" stroke-width="2" stroke-dasharray="7 5"`);
      const nx = part ? 70 : 56, ax = part ? 236 : 208, bx = part ? 290 : 280;
      c += pessoa(nx, chao + (part ? 0 : 8), 80, 1) + pessoa(ax, chao, 86, 2, '#222', true) + pessoa(bx, chao, 80, 4, '#B5651D');
      c += balao(part ? 108 : 8, y + 14, part ? 96 : 100, 38, nx + (part ? 18 : 4), chao - (part ? 74 : 68)) + T(part ? 156 : 58, y + 39, part ? 'Eu vi…' : 'Ela viu…', { s: 17, w: 800 });
      if (!tipo) partes[part ? 'participante' : 'naoParticipante'] = [w / 2, y + 3, part ? 'narrador participante' : 'narrador não participante', part ? 'É uma personagem: conta na 1.ª pessoa (eu, nós).' : 'Não entra na história: conta na 3.ª pessoa (ele, ela).', 'c'];
      else Object.assign(partes, { narrador: [nx, chao + (part ? 2 : 10), 'narrador', part ? 'Conta a história e também a vive.' : 'Conta a história de fora.', 'b'], personagens: [(ax + bx) / 2, chao + 2, 'personagens', 'Quem vive a história.', 'b'] });
    });
    return { w, h: tipo ? H + 30 : 2 * H + 68, max: 520, corpo: c, partes, alt: tipo ? 'Uma pessoa a contar uma história com um balão de fala.' : 'Dois quadros: em cima quem conta está dentro da cena; em baixo quem conta está de fora.' };
  },
  /** Poema anotado. versos (linha vazia separa estrofes); rima ['a','b',…] uma letra por verso. */
  verso(v) {
    const { versos, rima = [], lg } = v; v.nomes ??= ['v1', 'e1', ...(rima.length ? ['rima'] : [])];
    const est = [[]]; let k = 0; for (const t of versos) { if (!t) est.push([]); else est.at(-1).push([t, k++]); }
    const w = 360, max = Math.max(...versos.map(t => t.length)), F = Math.max(14, Math.min(17, 274 / (max * .52))), corta = Math.floor(280 / (F * .52)); let y = 62, c = '', partes = {}, r1;
    est.forEach((e, i) => {
      const y1 = y;
      for (const [t, n] of e) { const l = quebra(t, corta); c += linhas(34, y + 17, l, { s: f1(F), a: 'start', w: 500 }); if (rima[n]) { const j = rima[n].toLowerCase().charCodeAt(0) - 97; c += C(340, y + 11, 12, clara((j + 6) % 6, 30), `stroke="${K((j + 6) % 6)}" stroke-width="2"`) + T(340, y + 16, rima[n], { s: 15, w: 800 }); r1 ??= y; }
        partes['v' + (n + 1)] = [Math.min(316, 40 + larg(l[0], F) * .93), y + 12, `${n + 1}.º verso`, `«${t}»`, 'd', [28, y - 1, 294, l.length * F * 1.2 + 3]]; y += l.length * F * 1.2 + 9; }
      c += P(`M22 ${y1 + 2}h-8V${f1(y - 8)}h8`, 'none', K(3), 3);
      const nome = ['monóstico', 'dístico', 'terceto', 'quadra', 'quintilha', 'sextilha'][e.length - 1];
      partes['e' + (i + 1)] = [14, y1 + 2, nome ? `estrofe (${nome})` : 'estrofe', `Grupo de ${e.length} versos.`, 'c', [5, y1 - 7, 323, y - y1 + 8]]; y += 22;
    });
    if (rima.length) partes.rima = [340, r1 - 14, 'esquema rimático', rima.join(' '), 'c', [325, r1 - 5, 30, y - 22 - r1]];
    return { w, h: y - 8, max: 560, corpo: lg ? `<g lang="${lg}">${c}</g>` : c, partes, alt: `Poema com ${k} versos em ${est.length} ${est.length === 1 ? 'estrofe' : 'estrofes'}.` };
  },
  /** Alturas à escala: lista [[nome, valor, rótulo?]]; u: unidade; forma: 'pessoa' | 'caixa'. */
  comparativo(v) {
    const { lista, u = '', forma = 'pessoa' } = v; if (!lista.some(e => e[2])) v.nomes ??= false;
    const w = 360, n = lista.length, mx = Math.max(...lista.map(e => e[1])), col = 340 / n, base = 236; let c = L(10, base, 350, base, 'var(--vt)', 3), partes = {};
    lista.forEach(([nome, val, rot, cab], i) => {
      const x = 10 + col * (i + .5), a = Math.max(36, val / mx * 160), topo = base - a;
      c += forma === 'caixa' ? R(x - 32, topo, 64, a, 8, clara(i, 34), `stroke="${K(i)}" stroke-width="3"`) : pessoa(x, base, a, [0, 1, 2, 4][i % 4], ['#5A3A22', '#222', '#B5651D'][i % 3], cab ? cab === 'comprido' : i % 2 === 1);
      c += L(x - 34, topo, x + 34, topo, 'var(--vs)', 2, 'stroke-dasharray="4 5"') + T(x, base + 22, nome, { s: 16, w: 800 }) + T(x, base + 42, `${String(val).replace('.', ',')} ${u}`.trim(), { s: 15, c: 'var(--v2)' });
      partes['o' + (i + 1)] = [x, topo - 2, rot || nome, '', 'c'];
    });
    return { w, h: base + 52, max: 520, corpo: c, partes, grupos: [] /* «quem é alto?» não tem uma só resposta */, alt: `Comparação de tamanhos: ${lista.map(e => `${e[0]} ${e[1]} ${u}`).join(', ')}.` };
  },
  /** Um gato e uma caixa: pos = in | on | under | behind | infront | nextto | between. */
  preposicoes(v) {
    const { pos = 'on' } = v; v.nomes ??= false;
    const w = 340, h = 230, chao = 196;
    const gato = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">` + P('M20 -10q26 -2 18 -34', 'none', '#E8892B', 8) + `<ellipse cx="0" cy="-18" rx="25" ry="20" fill="#F5A03C"/>` + P('M-22 -52l2 -22l14 13zM22 -52l-2 -22l-14 13z', '#E8892B', '#E8892B', 3) + C(0, -48, 21, '#F5A03C') + C(-8, -50, 3, '#222') + C(8, -50, 3, '#222') + P('M-3 -42h6l-3 4z', '#A0452A') + P('M-12 -40l-18 -3M-12 -36l-18 3M12 -40l18 -3M12 -36l18 3', 'none', '#7A4A20', 1.3) + '</g>';
    const cx = (x, aberta) => (aberta ? R(x - 52, chao - 82, 104, 22, 4, '#8A6136') : P(`M${x - 52} ${chao - 70}l16 -16h104l-16 16z`, '#E3BC85')) + P(`M${x + 52} ${chao - 70}l16 -16v70l-16 16z`, '#A87B48') + R(x - 52, chao - 70, 104, 70, 3, '#CC9C62', 'stroke="#8A6136" stroke-width="2"') + R(x - 8, chao - 70, 16, 24, 2, '#E3BC85');
    const mesa = R(96, 58, 148, 12, 5, '#B98A55') + R(108, 70, 10, chao - 70, 3, '#8A6136') + R(222, 70, 10, chao - 70, 3, '#8A6136');
    const c = { in: () => R(118, chao - 82, 104, 22, 4, '#8A6136') + gato(170, chao - 44) + cx(170, false).replace(/<path[^>]*#E3BC85[^>]*>/, ''), on: () => cx(170) + gato(176, chao - 80), under: () => mesa + gato(170, chao), behind: () => gato(208, chao - 16) + cx(136), infront: () => cx(170) + gato(160, chao + 16), nextto: () => cx(132) + gato(244, chao), between: () => cx(78) + cx(264) + gato(174, chao, .9) }[pos] || (() => cx(170) + gato(170, chao - 80));
    return { w, h: h - 6, max: 460, corpo: R(8, chao, 324, 6, 3, 'var(--vg)') + c(), partes: {}, alt: pos === 'between' ? 'Um gato e duas caixas.' : pos === 'under' ? 'Um gato e uma mesa.' : 'Um gato e uma caixa.' };
  },
  /** pessoas {chave: [nome, 'm'|'f']}, chaves: avo, ava (pais do pai), avo2, ava2 (pais da mãe), pai, mae, tio, tia (irmãos do pai), eu, irmao, irma, primo, prima. */
  arvoreFamilia({ pessoas, lg = 'pt' }, op) {
    const tem = k => !!pessoas[k], G = [['avo', 'ava', 'avo2', 'ava2'], ['tia', 'tio', 'pai', 'mae'], ['prima', 'primo', 'eu', 'irmao', 'irma']].map(g => g.filter(tem)).filter(g => g.length);
    const w = 360, passo = 150, pos = {}; G.forEach((g, i) => g.forEach((k, j) => { pos[k] = [f1((j + .5) * 360 / g.length), 30 + i * passo]; }));
    let c = '', partes = {};
    const casal = (a, b) => { if (!pos[a] && !pos[b]) return null; const p = pos[a] || pos[b], q = pos[b] || pos[a]; if (pos[a] && pos[b]) c += L(p[0] + 24, p[1], q[0] - 24, q[1], 'var(--vt)', 2.5); return [(p[0] + q[0]) / 2, p[1], !!(pos[a] && pos[b])]; };
    const filhos = (m, lista, desvio) => { const f = lista.filter(k => pos[k]); if (!m || !f.length) return; const yb = pos[f[0]][1] - 36 + desvio, xs = [...f.map(k => pos[k][0]), m[0]]; c += P(`M${f1(m[0])} ${m[1] + (m[2] ? 0 : 50)}V${yb}M${f1(Math.min(...xs))} ${yb}H${f1(Math.max(...xs))}` + f.map(k => `M${pos[k][0]} ${yb}V${pos[k][1] - 24}`).join(''), 'none', 'var(--vs)', 2.5); };
    filhos(casal('avo', 'ava'), ['tia', 'tio', 'pai'], -4); filhos(casal('avo2', 'ava2'), ['mae'], 4);
    filhos(casal('pai', 'mae'), ['eu', 'irmao', 'irma'], 4); filhos(casal('tio', 'tia'), ['prima', 'primo'], -4);
    for (const [k, [x, y]] of Object.entries(pos)) { const [nome, sx] = pessoas[k], i = PARENTE.indexOf(k); c += R(x - 27, y - 26, 54, 72, 6, '#fff') + retrato(x, y, sx, k === 'eu' ? 1 : sx === 'f' ? 4 : 0) + T(x, y + 42, nome, { s: 15, w: k === 'eu' ? 800 : 600 });
      // a tocar, o ponto vai para o canto do retrato, para não tapar o nome
      partes[k] = [...(op?.toca ? [x + 21, y + 12] : [x, y + 48]), PARENTES[lg]?.[i] || k, '', op?.toca ? 'c' : 'b']; }
    const h = 30 + (G.length - 1) * passo + 96;
    return { w, h, max: 560, corpo: c, partes, grupos: [Object.keys(partes).filter(k => k !== 'eu')], alt: `Árvore genealógica com ${Object.keys(pos).length} pessoas.` };
  },
  /** Horário da semana (até 5 colunas): dias, horas e celas[linha][coluna]. */
  semana(v, op) {
    const { dias, horas = [], celas, lg } = v; v.nomes ??= false;
    const w = 340, longa = Math.max(...celas.flat().join(' ').split(' ').map(t => t.length)), col0 = (w - (horas.length ? 52 : 4)) / dias.length;
    // com palavras compridas, os dias passam para as linhas e as horas para as colunas
    const vira = horas.length > 0 && horas.length <= 3 && longa * 7.5 > col0 - 6, cols = vira ? horas : dias;
    const x0 = vira ? 92 : horas.length ? 50 : 2, col = (w - x0 - 2) / cols.length, porLinha = Math.max(5, Math.floor(col / 7.4));
    const grelha = vira ? dias.map((_, j) => horas.map((_, i) => celas[i]?.[j] || '')) : celas.map(l => dias.map((_, j) => l[j] || ''));
    const txt = grelha.map(l => l.map(t => t ? quebra(t, porLinha) : [])), alt = txt.map(l => Math.max(vira ? 1.5 : 2, ...l.map(t => t.length)) * 17 + 14 + (vira && op?.toca ? 24 : 0));
    const F = t => f1(Math.min(14.5, (col - 6) / (t.length * .53)));
    // a tocar, sobra uma faixa para os pontos não taparem os dias
    const folga = op?.toca ? 26 : 0; let c = '', partes = {}, y = 36 + (vira ? 0 : folga); const cores = {}; let n = 0;
    const cabeca = (t, x, yy, q, a, f, dy = 0) => R(x + 1.5, yy + 1.5, q - 3, a - 3, 8, K(0), 'opacity=".24"') + T(x + q / 2, yy + a / 2 + 5 + dy, t, { s: f, w: 800 });
    cols.forEach((d, j) => { const x = x0 + j * col; c += cabeca(d, x, 0, col, 33, F(d)); if (!vira) partes['d' + (j + 1)] = [x + col / 2, op?.toca ? 47 : 30, d, '', op?.toca ? 'c' : 'b']; });
    txt.forEach((l, i) => { if (vira) { c += cabeca(dias[i], 0, y, x0, alt[i], f1(Math.min(14.5, (x0 - 8) / (dias[i].length * .55))), folga ? -11 : 0); partes['d' + (i + 1)] = [folga ? x0 / 2 : x0 - 6, y + alt[i] / 2 + (folga ? 13 : 0), dias[i], '', folga ? 'c' : 'd']; }
      else if (horas[i]) c += T(x0 - 5, y + alt[i] / 2 + 5, horas[i], { a: 'end', s: 13, c: 'var(--v2)' });
      l.forEach((t, j) => { const x = x0 + j * col, nome = grelha[i][j]; if (nome && !(nome in cores)) cores[nome] = n++; c += R(x + 1.5, y + 1.5, col - 3, alt[i] - 3, 8, nome ? clara(cores[nome] % 6, 18) : 'var(--vf)'); t.forEach((s, k) => { c += T(x + col / 2, y + alt[i] / 2 + (k - (t.length - 1) / 2) * 17 + 5, s, { s: F(s) }); }); });
      y += alt[i]; });
    return { w, h: y + 2, max: 560, corpo: lg ? `<g lang="${lg}">${c}</g>` : c, partes, alt: `Horário de ${dias[0]} a ${dias.at(-1)}.` };
  },
  /** Banda desenhada em 2 colunas. vinhetas [{fala:[…], tipo:['fala'|'pensa'|'grito'], cena:'parque'|'casa'|'rua'|'praia', legenda, ono}]; fala[0] é de quem está à esquerda. */
  bd(v, op) {
    const { vinhetas, lg } = v, n = vinhetas.length, w = 360, largo = i => n % 2 === 1 && i === n - 1;
    let c = '', y = op?.vagas ? 50 : 34; const partes = {}; const alturas = [];
    const med = vinhetas.map((q, i) => { const W = largo(i) ? 352 : 172, cab = q.legenda ? quebra(q.legenda, largo(i) ? 40 : 18) : [], falas = (q.fala || []).map(t => t ? quebra(t, largo(i) ? 17 : 15) : null); return { W, cab, falas, hc: cab.length ? cab.length * 17 + 9 : 0, hb: falas.filter(Boolean).reduce((s, l) => s + l.length * 17 + 24, 0) }; });
    for (let i = 0; i < n; i += 2) { const hs = med.slice(i, i + 2); alturas.push(Math.max(...hs.map(m => m.hc + m.hb)) + (vinhetas.slice(i, i + 2).some(q => q.ono) ? 112 : 92)); }
    const poe = (k, x, yy, nome, d, l = 'c', r) => { if (partes[k]) partes[k][6].push(r); else partes[k] = [x, yy, nome, d, l, r, []]; };
    vinhetas.forEach((q, i) => {
      const m = med[i], H = alturas[i >> 1], x = largo(i) || i % 2 === 0 ? 4 : 184, W = m.W, chao = y + H - 24, fundo = { parque: ['#DDF1FB', '#BFE3A8'], casa: ['#FCEFD8', '#D9B98C'], rua: ['#E6ECF5', '#B9C2CF'], praia: ['#D6EFFB', '#F5E0A8'] }[q.cena] || ['#EEF2FB', '#D5DCEA'];
      c += R(x, y, W, H, 6, fundo[0]) + R(x + 1, chao - 8, W - 2, H - (chao - y - 8) - 1, 0, fundo[1]);
      if (q.cena === 'parque') c += R(x + W - 22, chao - 52, 7, 46, 2, '#8A6136') + C(x + W - 19, chao - 60, 17, '#6DBF6A');
      if (q.cena === 'praia') c += C(x + W - 22, chao - 58, 13, '#FFC93C');
      if (q.cena === 'casa') c += R(x + W - 40, chao - 72, 30, 28, 3, '#BFE0F5', 'stroke="#8A6136" stroke-width="2.5"') + L(x + W - 25, chao - 72, x + W - 25, chao - 44, '#8A6136', 2);
      const e = x + 34, d = x + W - 48; c += pessoa(e, chao + 6, 68, 1) + pessoa(d, chao + 6, 64, 2, '#222', true);
      if (m.cab.length) { c += R(x, y, W, m.hc, 6, '#FFE9A8', 'stroke="var(--vt)" stroke-width="1.5"') + linhas(x + W / 2, y + 17, m.cab, { s: 14, w: 700 }); poe('legenda', x + 20, y + m.hc / 2, 'legenda', 'Aqui fala o narrador: diz onde, quando ou o que aconteceu.', 'c', [x, y, W, m.hc]); }
      let by = y + m.hc + 7;
      m.falas.forEach((l, j) => { if (!l) return; const tipo = q.tipo?.[j] || 'fala', bw = Math.min(W - 10, Math.max(...l.map(t => larg(t, 14))) + 22), bh = l.length * 17 + 11, bx = j % 2 ? x + W - 5 - bw : x + 5, ultima = !m.falas.slice(j + 1).some(Boolean), px = j % 2 ? d : e;
        c += balao(bx, by, bw, bh, ultima ? px + (j % 2 ? -6 : 6) : px, ultima ? Math.max(by + bh + 12, chao - 66) : by + bh + 9, tipo) + linhas(bx + bw / 2, by + 19, l, { s: 14, w: tipo === 'grito' ? 800 : 600 });
        const [k, nome, d_] = tipo === 'pensa' ? ['pensamento', 'balão de pensamento', 'Em nuvem, com bolinhas: o que a personagem pensa.'] : tipo === 'grito' ? ['grito', 'balão de grito', 'Aos bicos: a personagem grita.'] : ['balao', 'balão de fala', 'Com bico: o que a personagem diz.'];
        poe(k, bx + bw - 3, by + bh / 2, nome, d_, 'd', [bx, by, bw, bh]); by += bh + 13; });
      if (q.ono) { const ox = x + W / 2, oy = chao - 34; c += T(ox, oy, q.ono, { s: 21, w: 900, x: ` transform="rotate(-9 ${ox} ${oy})" style="paint-order:stroke;stroke:#fff;stroke-width:5px"` }); poe('onomatopeia', ox, oy + 6, 'onomatopeia', 'Palavra que imita um som.', 'b', [ox - larg(q.ono, 21) * .6 - 6, oy - 25, larg(q.ono, 21) * 1.2 + 12, 36]); }
      const toda = op?.vagas?.includes?.('vinheta') && i === n - 1; // a que se pede leva a moldura a cores
      c += R(x, y, W, H, 6, 'none', `stroke="${toda ? K(1) : 'var(--vt)'}" stroke-width="${toda ? 6 : 3}"`);
      if (i === n - 1) poe('vinheta', x + W / 2, y + H - 3, 'vinheta', 'Cada quadradinho da história.', 'b', [x, y, W, H]);
      if (i % 2 || i === n - 1) y += H + 10;
    });
    v.nomes ??= Object.keys(partes).filter(k => ['vinheta', 'balao', 'legenda', 'onomatopeia'].includes(k));
    return { w, h: y + 34, max: 620, corpo: lg ? `<g lang="${lg}">${c}</g>` : c, partes, alt: `Banda desenhada com ${plural(n, 'vinheta', 'vinhetas')}.` };
  },
};
