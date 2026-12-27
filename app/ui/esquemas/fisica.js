// Física e Química: instrumentos de medida, gráficos, partículas, forças, misturas, perigos, sombras e órbitas.
import { C, K, L, P, R, T, TT, clara, f1, pol, quebra, rotulada, seta } from '../traco.js';

const TINTA = '#2B3A55';
const n2 = x => Math.round(x * 100) / 100, pt = x => String(n2(x)).replace('.', ',').replace('-', '−');
const passoBom = x => { const b = 10 ** Math.floor(Math.log10(x)); return n2([1, 2, 2.5, 5, 10].map(k => k * b).find(v => v >= x - 1e-9)); };
const chave = s => String(s).normalize('NFD').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();

/** Uma proveta com a base do menisco exatamente no nível; dentro: o que está mergulhado. */
function copoGraduado(cx, nivel, cap, u, menisco, dentro = '') {
  const y0 = 38, yb = 268, a = 29, min = passoBom(cap / 50), maior = n2(min * 5), Y = v => yb - v / cap * 220, yn = Y(Math.min(cap, Math.max(0, nivel))), k = menisco ? 6 : 0;
  let s = R(cx - 46, yb + 8, 92, 14, 7, '#AFC3D6') + R(cx - a, y0 - 14, 2 * a, yb - y0 + 22, 7, '#F3F9FD');
  s += P(`M${cx - a} ${f1(yn - k)}Q${cx - a + 3} ${f1(yn)} ${cx - a + 14} ${f1(yn)}L${cx + a - 14} ${f1(yn)}Q${cx + a - 3} ${f1(yn)} ${cx + a} ${f1(yn - k)}V${yb + 2}q0 6-6 6H${cx - a + 6}q-6 0-6-6Z`, '#8FD0F2');
  s += dentro + P(`M${cx - a} ${f1(yn - k)}Q${cx - a + 3} ${f1(yn)} ${cx - a + 14} ${f1(yn)}L${cx + a - 14} ${f1(yn)}Q${cx + a - 3} ${f1(yn)} ${cx + a} ${f1(yn - k)}`, 'none', '#1C78B5', 2);
  for (let i = 0; i <= Math.round(cap / min); i++) { const v = n2(i * min), m = i % 5 === 0; s += L(cx - a, Y(v), cx - a + (m ? 17 : 9), Y(v), TINTA, m ? 1.8 : 1); if (m && i) s += T(cx - a - 6, Y(v) + 4.5, pt(v), { a: 'end', s: 13 }); }
  s += P(`M${cx - a - 7} ${y0 - 17}q7 2 7 9V${yb + 2}q0 6 6 6H${cx + a - 6}q6 0 6-6V${y0 - 14}`, 'none', '#6F8CA8', 2.5) + L(cx + a - 8, y0, cx + a - 8, yb - 10, '#fff', 4, 'opacity=".8"') + T(cx, y0 - 22, u, { s: 14, c: 'var(--v2)' });
  return { s, yn, a, maior };
}
const pedra = (x, y) => P(`M${x - 17} ${y}l4-18 15-8 14 7 3 16-12 8-17 1Z`, '#9C8F82', '#6B5F54', 2) + P(`M${x - 8} ${y - 17}l9-4 8 4`, 'none', '#C3B8AC', 3);

const OBJ = {
  maca: (x, y) => C(x - 11, y - 25, 22, '#E5483B') + C(x + 11, y - 25, 22, '#E5483B') + C(x - 17, y - 32, 6, '#F58B7E') + P(`M${x} ${y - 42}q1-12 8-15`, 'none', '#7A4A24', 3) + P(`M${x + 4} ${y - 52}q12-9 20 0q-10 9-20 0Z`, '#4CAF6A'),
  pedra: (x, y) => `<g transform="translate(${x} ${y - 18}) scale(1.7)">${pedra(0, 6)}</g>`,
  bloco: (x, y) => R(x - 28, y - 42, 56, 42, 5, '#C9A06A') + P(`M${x - 28} ${y - 28}H${x + 28}M${x - 28} ${y - 14}H${x + 28}`, 'none', '#A67C48', 2),
  copo: (x, y) => P(`M${x - 26} ${y - 56}L${x - 20} ${y}H${x + 20}L${x + 26} ${y - 56}`, '#E6F4FC', '#6F8CA8', 2.5) + P(`M${x - 23} ${y - 32}L${x - 20} ${y - 2}H${x + 20}L${x + 23} ${y - 32}Z`, '#8FD0F2'),
  moedas: (x, y) => [0, 1, 2, 3].map(i => `<ellipse cx="${x}" cy="${y - 6 - i * 9}" rx="25" ry="8" fill="#F2C14E" stroke="#B8862B" stroke-width="1.5"/>`).join(''),
};

// ——— partículas ———
const bola = (x, y, r, c) => C(x, y, r, c, `stroke="${TINTA}" stroke-width="1.2"`) + C(x - r * .3, y - r * .3, r * .28, '#fff', 'opacity=".7"');
const AZ = '#4C86E8', LAR = '#F59A3D', H = '#F4F6FA', O = '#E5483B';
const grelha = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const h2 = (x, y, a) => { const [dx, dy] = [7 * Math.cos(a), 7 * Math.sin(a)]; return bola(x - dx, y - dy, 7, H) + bola(x + dx, y + dy, 7, H); };
const o2 = (x, y, a) => { const [dx, dy] = [9 * Math.cos(a), 9 * Math.sin(a)]; return bola(x - dx, y - dy, 11, O) + bola(x + dx, y + dy, 11, O); };
const agua = (x, y, a) => bola(x + 12 * Math.cos(a), y + 12 * Math.sin(a), 7, H) + bola(x + 12 * Math.cos(a + 1.85), y + 12 * Math.sin(a + 1.85), 7, H) + bola(x, y, 11, O);
const CAIXAS = {
  solido: ['sólido', 'Partículas arrumadas e muito juntas: só vibram no lugar.', () => grelha(30, i => bola(25 + (i % 6) * 22, 58 + Math.floor(i / 6) * 22, 11, AZ))],
  liquido: ['líquido', 'Partículas juntas mas desarrumadas: deslizam umas sobre as outras.', () => [[24, 146], [46, 143], [69, 147], [92, 144], [115, 147], [138, 144], [33, 126], [57, 124], [79, 128], [103, 125], [126, 127], [22, 106], [46, 104], [66, 109], [91, 106], [112, 104], [137, 109], [34, 87], [79, 86], [122, 85]].map(([x, y]) => bola(x, y, 11, AZ)).join('')],
  gasoso: ['gasoso', 'Partículas muito afastadas que se movem livremente.', () => [[36, 34, 200], [112, 30, 330], [78, 70, 80], [132, 92, 150], [30, 100, 20], [70, 134, 260], [122, 142, 40]].map(([x, y, a]) => { const [dx, dy] = pol(0, 0, 1, a); return L(x - dx * 13, y - dy * 13, x - dx * 24, y - dy * 24, '#8A97AD', 2) + bola(x, y, 11, AZ); }).join('')],
  substancia: ['substância', 'Um só tipo de corpúsculos.', () => [[34, 36, .3], [96, 30, 2], [128, 72, 1], [60, 76, -.6], [30, 124, 1.4], [92, 112, .1], [130, 138, -1.1], [66, 146, .8]].map(([x, y, a]) => agua(x, y, a)).join('')],
  homogenea: ['mistura homogénea', 'Dois tipos de corpúsculos misturados por igual.', () => grelha(25, i => { const x = 28 + (i % 5) * 26 + (i % 2) * 4, y = 34 + Math.floor(i / 5) * 27 + (i % 3) * 3; return i % 2 ? bola(x, y, 7.5, LAR) : bola(x, y, 11, AZ); })],
  heterogenea: ['mistura heterogénea', 'Os componentes ficam em zonas separadas e distinguem-se.', () => grelha(18, i => bola(25 + (i % 6) * 22, 143 - Math.floor(i / 6) * 22, 11, AZ)) + grelha(14, i => bola(22 + (i % 7) * 19, 72 - Math.floor(i / 7) * 17 + (i % 2) * 4, 7.5, LAR)) + L(12, 88, 150, 88, TINTA, 1.5, 'stroke-dasharray="4 4"')],
  antes: ['antes', 'Reagentes: hidrogénio e oxigénio.', () => [[34, 36, .5], [118, 38, 2.1], [40, 126, -.4], [120, 130, 1.2]].map(p => h2(...p)).join('') + o2(78, 66, .7) + o2(84, 116, -.5)],
  depois: ['depois', 'Produtos: água. Os átomos são os mesmos, agora ligados de outra forma.', () => [[42, 46, .3], [112, 44, 2.6], [46, 118, -1], [112, 116, 1.1]].map(p => agua(...p)).join('')],
};

// ——— perigos ———
const PERIGOS = {
  inflamavel: ['inflamável', 'Arde com facilidade: longe de chamas.', P('M2 -19C6 -9 16 -6 13 5C12 12 6 14 0 14C-8 14 -13 9 -13 2C-13 -4 -9 -6 -8 -11C-5 -8 -4 -5 -3 -3C1 -7 4 -11 2 -19Z', '#111') + P('M1 12C-4 12 -6 8 -5 4C-4 1 -1 0 0 -4C4 0 7 3 6 7C5 10 4 12 1 12Z', '#fff') + R(-15, 16, 30, 4, 1, '#111')],
  comburente: ['comburente', 'Aviva o fogo.', P('M1 -21C4 -13 12 -11 9 -3C8 1 5 3 0 3C-6 3 -10 0 -10 -5C-10 -9 -7 -10 -6 -13C-4 -11 -3 -9 -2 -8C1 -12 3 -15 1 -21Z', '#111') + C(0, 8, 9, 'none', 'stroke="#111" stroke-width="4"') + R(-15, 18, 30, 4, 1, '#111')],
  toxico: ['muito tóxico', 'Pode matar, mesmo em pequena quantidade.', L(-15, 3, 15, 19, '#111', 5) + L(15, 3, -15, 19, '#111', 5) + [[-15, 3], [15, 19], [15, 3], [-15, 19]].map(([x, y]) => C(x, y, 3.8, '#111')).join('') + P('M-11 -8a11 11 0 0 1 22 0c0 5-3 6-5 8v5h-12v-5c-2-2-5-3-5-8Z', '#111', '#fff', 1.5) + C(-4.5, -8, 3, '#fff') + C(4.5, -8, 3, '#fff') + P('M0 -3l-2 3h4Z', '#fff')],
  corrosivo: ['corrosivo', 'Destrói a pele, os olhos e os metais.', P('M-21 -15L-7 -8L-10 -2L-23 -10ZM21 -15L7 -8L10 -2L23 -10Z', '#111') + [[-7, -1], [-4, 4], [7, -1], [4, 4]].map(([x, y]) => C(x, y, 1.8, '#111')).join('') + P('M-21 9h6l2 5 4-4 5 3v5h-17Z', '#111') + P('M3 12q4-5 9-3q7-4 10 2v7H3Z', '#111')],
  irritante: ['irritante ou nocivo', 'Faz mal à pele, aos olhos ou à respiração.', P('M-4.5 -18h9l-2 24h-5Z', '#111') + C(0, 14, 4.5, '#111')],
  saude: ['perigo grave para a saúde', 'Pode causar doenças graves, mesmo que só apareçam mais tarde.', C(0, -13, 6.6, '#111') + P('M-15 18V3Q-15-5 -6-6H6Q15-5 15 3V18Z', '#111') + `<path d="M2 -4L4 3.2L10.5 -.5L6.8 6L14 8L6.8 10L10.5 16.5L4 12.8L2 20L0 12.8L-6.5 16.5L-2.8 10L-10 8L-2.8 6L-6.5 -.5L0 3.2Z" fill="#fff" transform="translate(1 -1) scale(.72)"/>`],
  ambiente: ['perigoso para o ambiente', 'Faz mal aos seres vivos da água e do solo.', P('M-12 9V-15M-12 -6l-8-7M-12 -10l7-9M-12 0l7-6', 'none', '#111', 3) + L(-21, 9, 2, 9, '#111', 3) + P('M-6 16q10-9 21 0l7-6v13l-7-5q-11 9-21-2Z', '#111') + C(1, 14.5, 1.6, '#fff')],
  gas: ['gás sob pressão', 'Recipiente com gás comprimido: pode rebentar se for aquecido.', `<g transform="rotate(-20)">${R(-19, -5, 32, 13, 6, '#111')}${R(13, -2, 6, 7, 1, '#111')}${R(18, -4, 3, 11, 1, '#111')}</g>`],
  explosivo: ['explosivo', 'Pode explodir com o calor ou com um choque.', C(-3, 8, 10, '#111') + P('M-3 -4l4-8 2 7 9-9-4 11 13-2-10 7 9 6-12-1 3 8-8-6', '#111') + [[-14, -10], [-18, 1], [-8, -18], [14, -16], [19, 14]].map(([x, y]) => R(x, y, 4.5, 4.5, 1, '#111')).join('')],
};
const losango = (x, y, k, s = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})"><path d="M0 -36L36 0L0 36L-36 0Z" fill="#fff" stroke="#D7262E" stroke-width="5" stroke-linejoin="round"/>${PERIGOS[k]?.[2] || ''}</g>`;

const ASTROS = { Terra: [9.8, '#4C86E8', 'na'], Lua: [1.6, '#B9C0CC', 'na'], Marte: [3.7, '#D9694A', 'em'], 'Júpiter': [25, '#D9A066', 'em'] };
const PLANETAS = { 'Mercúrio': [.39, '#A89F95', 5], 'Vénus': [.72, '#E5B567', 7], Terra: [1, '#4C86E8', 7.5], Marte: [1.52, '#D9694A', 6], 'Júpiter': [5.2, '#D9A066', 12], Saturno: [9.5, '#E3C77A', 11], 'Úrano': [19.2, '#7FD1D8', 9], Neptuno: [30, '#4F6FD8', 9] };
const DATAS = { junho: 23.44, dezembro: -23.44, marco: 0, setembro: 0 };

export default {
  /** Proveta com líquido, ou duas (antes e depois de mergulhar um objeto). menisco: false tira a curva. */
  proveta({ cap = 100, nivel = 45, u = 'mL', menisco = true, antes, depois }) {
    const dois = antes != null && depois != null;
    if (!dois) {
      const a = copoGraduado(176, nivel, cap, u, menisco);
      return { w: 360, h: 300, max: 440, corpo: a.s, alt: 'Proveta graduada com líquido.', partes: { nivel: [176 + a.a, a.yn - (menisco ? 6 : 0), 'nível do líquido', 'Junto às paredes o líquido sobe um pouco.', 'd'], base: [176, a.yn, 'base do menisco', 'É aqui que se lê o volume, com os olhos à mesma altura.', 'd'] } };
    }
    const a = copoGraduado(104, antes, cap, u, menisco), b0 = copoGraduado(264, depois, cap, u, menisco, pedra(264, 262));
    return { w: 360, h: 320, max: 520, corpo: a.s + b0.s + T(104, 310, 'antes', { s: 15 }) + T(264, 310, 'depois', { s: 15 }), alt: 'Duas provetas: antes e depois de mergulhar um objeto.', partes: { antes: [104 + a.a, a.yn, 'V inicial', 'Volume só do líquido.', 'd'], depois: [264 + b0.a, b0.yn, 'V final', 'Volume do líquido mais o do objeto.', 'd'], objeto: [272, 248, 'objeto', 'O seu volume é a diferença entre os dois.', 'b'] } };
  },
  /** Dinamómetro vertical: max e div (menor divisão) em newtons. */
  dinamometro(v, op) {
    const { max = 10, valor = 4.2, div = .2 } = v, w = 360, h = 370, x = 180, y0 = 72, y1 = 262, Y = v => y0 + v / max * (y1 - y0), n = Math.round(max / div);
    let cada = [1, 2, 4, 5, 10, 20, 25, 50].find(k => (y1 - y0) / n * k >= 18 && Math.abs(max / (div * k) - Math.round(max / (div * k))) < 1e-6) || Math.ceil(n / 5);
    const yv = Y(Math.min(max, Math.max(0, valor)));
    let c = C(x, 18, 10, 'none', 'stroke="#6B7A90" stroke-width="5"') + L(x, 28, x, 42, '#6B7A90', 5) + R(x - 36, 40, 72, 244, 16, '#F2F6FB', 'stroke="#6B7A90" stroke-width="2.5"');
    let mola = `M${x} 44L${x} 50`; const dy = (yv - 56) / 14; for (let i = 0; i < 14; i++) mola += `L${x + (i % 2 ? -11 : 11)} ${f1(50 + dy * (i + .5))}`; c += P(mola + `L${x} ${f1(yv - 4)}L${x} ${f1(yv)}`, 'none', '#8894A8', 2.5);
    for (let i = 0; i <= n; i++) { const y = Y(i * div), m = i % cada === 0, meio = cada % 2 === 0 && i % (cada / 2) === 0; c += L(x + 36 - (m ? 20 : meio ? 15 : 10), y, x + 36, y, TINTA, m ? 1.8 : 1); if (m) c += T(x + 43, y + 4.5, pt(i * div), { a: 'start', s: 14 }); }
    c += T(x + 43, y0 - 20, 'N', { a: 'start', s: 15, w: 800 }) + L(x, yv, x, 298, '#6B7A90', 4) + R(x - 30, yv - 2.5, 66, 5, 2.5, '#E5383B') + P(`M${x} 296v8a8 8 0 1 1-8 8`, 'none', '#6B7A90', 4) + R(x - 30, 320, 60, 44, 8, K(0)) + R(x - 24, 326, 48, 6, 3, '#fff', 'opacity=".4"');
    if (n > 30 && !rotulada(v, op)) { // riscos muito juntos: uma lupa mostra a escala perto do ponteiro
      const r = 62, cx = 70, cy = Math.min(236, Math.max(82, yv)), z = 13 * n / (y1 - y0), xe = cx + 12; c += P(`M${x - 38} ${f1(yv - 5)}L${cx + 40} ${f1(cy - 48)}M${x - 38} ${f1(yv + 5)}L${cx + 40} ${f1(cy + 48)}`, 'none', '#B4C0CF', 2) + C(cx, cy, r, '#fff', 'stroke="#6B7A90" stroke-width="4"') + L(xe, cy - 58, xe, cy + 58, '#6B7A90', 2.5);
      for (let i = 0; i <= n; i++) { const y = cy + (Y(i * div) - yv) * z, m = i % cada === 0; if (Math.abs(y - cy) > 50) continue; c += L(xe - (m ? 34 : cada % 2 === 0 && i % (cada / 2) === 0 ? 26 : 18), y, xe, y, TINTA, m ? 2.6 : 1.6); if (m) c += T(xe + 6, y + 6, pt(i * div), { a: 'start', s: 17, w: 800 }); }
      c += L(cx - 56, cy, xe + 2, cy, '#E5383B', 3.5);
    }
    return { w, h, max: 440, corpo: c, alt: 'Dinamómetro com um objeto pendurado e o ponteiro sobre a escala em newtons.', partes: { escala: [x + 30, y1 + 14, 'escala', `Graduada em newtons; cada divisão vale ${pt(div)} N.`, 'b'], mola: [x - 8, (50 + yv) / 2, 'mola', 'Estica tanto mais quanto maior for a força.', 'e'], objeto: [x - 24, 344, 'objeto', 'O seu peso puxa a mola.', 'e'] } };
  },
  /** Balança digital. g: o que o visor mostra; obj: maca, pedra, bloco, copo, moedas. */
  balancaDigital({ g = '250,0', obj = 'maca' }) {
    const w = 360, h = 224, x = 180;
    let c = R(x - 96, 92, 192, 14, 7, '#C6D2E0') + R(x - 16, 104, 32, 14, 2, '#8FA0B6') + R(x - 116, 116, 232, 90, 18, '#E9EFF6', 'stroke="#8FA0B6" stroke-width="2.5"') + R(x - 70, 134, 140, 50, 8, '#1F3A2E') + T(x + 62, 169, `${g} g`, { a: 'end', s: 28, w: 800, c: '#8CF2B0', x: ' letter-spacing="1"' }) + C(x - 94, 184, 7, '#8FA0B6') + C(x + 94, 184, 7, '#8FA0B6') + R(x - 92, 206, 26, 10, 4, '#6B7A90') + R(x + 66, 206, 26, 10, 4, '#6B7A90');
    c += (OBJ[obj] || OBJ.bloco)(x, 92);
    return { w, h, max: 440, corpo: c, alt: 'Balança digital com um objeto no prato.', partes: { objeto: [x + 16, 64, 'objeto', '', 'd'], prato: [x - 80, 98, 'prato', 'Onde se pousa o que se quer medir.', 'c'], visor: [x + 70, 158, 'visor', 'Mostra a massa em gramas.', 'd'] } };
  },
  /** Curva de aquecimento (esquemática no tempo). substancia: false mostra uma mistura, sem patamares. Temperaturas em °C. */
  aquecimento({ ini = -20, pf = 0, pe = 100, fim = 120, substancia = true }) {
    const w = 380, h = 270, x0 = 52, x1 = 368, y0 = 26, y1 = 226, lo = Math.min(ini, pf), hi = Math.max(fim, pe), Y = t => y1 - 12 - (t - lo) / (hi - lo || 1) * (y1 - y0 - 24), d = substancia ? 0 : (pe - pf) * .07;
    const tr = [['solido', 'sólido', 'A temperatura do sólido sobe.', 1, ini, pf - d], ['fusao', 'fusão', substancia ? 'Patamar: sólido e líquido juntos, sempre à mesma temperatura.' : 'A mistura funde sem temperatura fixa.', 1.4, pf - d, pf + d], ['liquido', 'líquido', 'A temperatura do líquido sobe.', 1.9, pf + d, pe - d], ['ebulicao', 'ebulição', substancia ? 'Patamar: líquido e gás juntos, sempre à mesma temperatura.' : 'A mistura ferve sem temperatura fixa.', 1.8, pe - d, pe + d], ['gasoso', 'gasoso', 'A temperatura do gás sobe.', 1, pe + d, fim]];
    const tot = tr.reduce((s, t) => s + t[3], 0); let x = x0, c = '', linha = `M${x0} ${f1(Y(ini))}`; const partes = {};
    for (const [k, nome, ex, q, a, b] of tr) { const nx = x + q / tot * (x1 - x0); linha += `L${f1(nx)} ${f1(Y(b))}`; c += L(nx, y1, nx, Y(b), 'var(--vg)', 1.5, 'stroke-dasharray="3 4"'); partes[k] = [(x + nx) / 2, (Y(a) + Y(b)) / 2, nome, ex, k === 'liquido' ? 'd' : k === 'gasoso' ? 'e' : 'c']; x = nx; }
    for (const t of substancia ? [...new Set([ini, pf, pe, fim])] : [...new Set([ini, fim])]) c += L(x0, Y(t), x1, Y(t), 'var(--vg)', 1.5) + T(x0 - 6, Y(t) + 4.5, pt(t), { a: 'end', s: 13 });
    c += P(linha, 'none', K(0), 4) + L(x0, y0 - 6, x0, y1) + L(x0, y1, x1, y1) + T(10, 14, 'temperatura (°C)', { a: 'start', s: 13 }) + T((x0 + x1) / 2, 254, 'tempo de aquecimento', { s: 13 });
    return { w, h, max: 600, corpo: c, partes, alt: substancia ? 'Gráfico da temperatura ao longo do tempo, com dois patamares.' : 'Gráfico da temperatura ao longo do tempo, sempre a subir.' };
  },
  /** Caixas com o modelo de partículas: solido, liquido, gasoso, substancia, homogenea, heterogenea, antes, depois. */
  corpusculos({ lista = ['solido', 'liquido', 'gasoso'] }) {
    const col = lista.length === 4 ? 2 : Math.min(3, lista.length), lin = Math.ceil(lista.length / col), w = Math.max(360, col * 176), h = lin * 214 + (col === 3 && lista.some(k => CAIXAS[k]?.[0].length > 11) ? 48 : 24); let c = ''; const partes = {};
    lista.forEach((k, i) => {
      const nesta = Math.min(col, lista.length - Math.floor(i / col) * col), x = (w - nesta * 176) / 2 + (i % col) * 176 + 7, y = Math.floor(i / col) * 214 + 4, e = CAIXAS[k]; if (!e) return;
      c += R(x, y, 162, 164, 14, clara(0, 7), `stroke="${TINTA}" stroke-width="2"`) + `<g transform="translate(${f1(x)} ${y})">${e[2]()}</g>`; partes[k] = [x + 81, y + 164, e[0], e[1], 'b'];
    });
    return { w, h, max: col * 250, largo: col === 3 ? 33 : 46, corpo: c, partes, alt: `Modelo de partículas: ${lista.length === 1 ? 'uma caixa' : lista.length + ' caixas'}.` };
  },
  /** O mesmo objeto em vários astros (Terra, Lua, Marte, Júpiter): setas do peso à escala. m em kg. */
  pesoPlanetas({ m = 10, astros = ['Terra', 'Lua', 'Marte'] }) {
    const w = 360, n = astros.length, lc = w / n, maxP = Math.max(...astros.map(a => ASTROS[a][0])) * m, k = 130 / maxP, u = passoBom(maxP / 4), h = 294, partes = {}; let c = '';
    astros.forEach((a, i) => {
      const [g, cor] = ASTROS[a], x = lc * (i + .5), p = n2(g * m), meia = lc / 2 - 5;
      c += P(`M${f1(x - meia)} 112q${f1(meia)} -26 ${f1(2 * meia)} 0v14h${f1(-2 * meia)}Z`, cor) + R(x - 25, 66, 50, 34, 6, '#C9A06A', 'stroke="#8A6A45" stroke-width="1.5"') + T(x, 56, `${pt(m)} kg`, { s: 13 });
      c += seta(x, 83, x, 83 + Math.max(12, p * k), '#C0262C', 6) + C(x, 83, 4.5, TINTA) + T(x, 28, a, { s: 15, w: 800 });
      partes[chave(a)] = [x, 83 + Math.max(12, p * k), `${pt(p)} N`, `O peso ${ASTROS[a][2]} ${a}: ${pt(m)} kg × ${pt(g)} N/kg. A massa não muda.`, 'b'];
    });
    c += L(20, 276, 20 + u * k, 276, '#C0262C', 6) + L(20, 269, 20, 283, TINTA) + L(20 + u * k, 269, 20 + u * k, 283, TINTA) + T(28 + u * k, 281, `= ${pt(u)} N`, { a: 'start', s: 14 });
    return { w, h, max: 560, corpo: c, partes, alt: 'O mesmo objeto em vários astros, com a seta do peso à escala.' };
  },
  /** Forças aplicadas no mesmo ponto. forcas: [[newtons, 'N'|'S'|'E'|'O'|graus]]; escala: newtons por quadrícula. */
  vetores({ forcas = [[30, 'E'], [20, 'O']], escala = 10 }) {
    const w = 360, G = { E: 0, N: 90, O: 180, S: 270 }, dirs = forcas.map(([, d]) => G[d] ?? +d), v = forcas.map(([f], i) => pol(0, 0, f / escala, dirs[i]));
    const xs = [0, ...v.map(p => p[0])], ys = [0, ...v.map(p => p[1])], q = Math.min(40, 280 / Math.max(2, Math.max(...xs) - Math.min(...xs) + 2), 220 / Math.max(2, Math.max(...ys) - Math.min(...ys) + 2));
    const lx = Math.floor((w - 16) / q), ly = Math.max(4, Math.ceil(Math.max(...ys) - Math.min(...ys) + 2)), gx = (w - lx * q) / 2, h = ly * q + 48, ox = gx + q * Math.round(lx / 2 - (Math.max(...xs) + Math.min(...xs)) / 2), oy = 8 + q * Math.round(ly / 2 - (Math.max(...ys) + Math.min(...ys)) / 2);
    let c = ''; for (let i = 0; i <= lx; i++) c += L(gx + i * q, 8, gx + i * q, 8 + ly * q, 'var(--vg)', 1.2); for (let i = 0; i <= ly; i++) c += L(gx, 8 + i * q, gx + lx * q, 8 + i * q, 'var(--vg)', 1.2);
    c += R(ox - 16, oy - 16, 32, 32, 6, '#C9A06A', 'stroke="#8A6A45" stroke-width="1.5"');
    const partes = {}, usados = {};
    forcas.forEach(([f], i) => { const n = usados[dirs[i]] = (usados[dirs[i]] ?? -1) + 1, [ux, uy] = pol(0, 0, 1, dirs[i]), ax = ox - uy * n * 11, ay = oy + ux * n * 11, bx = ax + v[i][0] * q, by = ay + v[i][1] * q; c += seta(ax, ay, bx, by, K(i), 5); partes['f' + (i + 1)] = [(ax + bx) / 2 + ux * 6, (ay + by) / 2 + uy * 6, `F${'₁₂₃₄₅₆'[i]} = ${pt(f)} N`, '', Math.abs(uy) > .7 ? 'd' : 'c']; });
    c += C(ox, oy, 4.5, TINTA) + L(20, h - 18, 20 + q, h - 18, TINTA, 4) + L(20, h - 25, 20, h - 11, TINTA) + L(20 + q, h - 25, 20 + q, h - 11, TINTA) + T(28 + q, h - 13, `= ${pt(escala)} N`, { a: 'start', s: 14 });
    return { w, h, max: 560, corpo: c, partes, alt: 'Setas de forças desenhadas sobre uma quadrícula, com a escala indicada.' };
  },
  /** Gráfico massa-volume. retas: [[nome, massa volúmica em g/cm³]]; vmax: fim do eixo do volume. */
  grafMV({ retas = [['A', 2.7], ['B', 1]], vmax = 10 }) {
    const w = 360, h = 280, x0 = 46, x1 = 330, y0 = 30, y1 = 232, px = passoBom(vmax / 5), py = passoBom(Math.max(...retas.map(r => r[1])) * vmax / 5), mm = Math.ceil(Math.max(...retas.map(r => r[1])) * vmax / py - 1e-9) * py;
    const X = v => x0 + v / vmax * (x1 - x0), Y = m => y1 - m / mm * (y1 - y0), TRACO = ['', '9 5', '2 5', '12 4 2 4']; let c = ''; const partes = {};
    for (let v = 0; v <= vmax + 1e-9; v += px) c += L(X(v), y0, X(v), y1, 'var(--vg)', 1.5) + T(X(v), y1 + 19, pt(v), { s: 13 });
    for (let m = 0; m <= mm + 1e-9; m += py) c += L(x0, Y(m), x1, Y(m), 'var(--vg)', 1.5) + T(x0 - 6, Y(m) + 4.5, pt(m), { a: 'end', s: 13 });
    c += L(x0, y0 - 6, x0, y1) + L(x0, y1, x1, y1) + T(10, 16, 'massa (g)', { a: 'start', s: 13 }) + T((x0 + x1) / 2, h - 8, 'volume (cm³)', { s: 13 });
    retas.forEach(([n, r], i) => { c += L(X(0), Y(0), X(vmax), Y(r * vmax), K(i), 3.5, TRACO[i % 4] ? `stroke-dasharray="${TRACO[i % 4]}"` : ''); partes[n] = [X(vmax * .86), Y(r * vmax * .86), n, '', 'c']; });
    return { w, h, max: 560, corpo: c, partes, alt: 'Gráfico da massa em função do volume, com retas a partir da origem.' };
  },
  /** Copo com objetos que flutuam, ficam suspensos ou vão ao fundo, conforme a massa volúmica. */
  densidades({ liquido = 1, obj = [['A', .6], ['B', 7.8]] }) {
    const w = 360, h = 260, n = obj.length, larg = Math.max(240, n * 70), x0 = (w - larg) / 2, sup = 84, fundo = 236, t = Math.min(52, larg / n - 18);
    let c = R(x0, sup, larg, fundo - sup + 8, 8, '#BFE4F7') + L(x0, sup, x0 + larg, sup, '#1C78B5'); const partes = {};
    obj.forEach(([k, r], i) => {
      const x = x0 + larg / n * (i + .5), q = r / liquido, y = q > 1.02 ? fundo + 7 - t : q < .98 ? sup - t * (1 - q) : (sup + fundo - t) / 2;
      c += R(x - t / 2, y, t, t, 7, K(i), `stroke="${TINTA}" stroke-width="1.5"`) + R(x - t / 2 + 6, y + 6, t - 12, 5, 2.5, '#fff', 'opacity=".45"'); partes[k] = [x, y + t / 2, k, q > 1.02 ? 'Vai ao fundo: é mais denso que o líquido.' : q < .98 ? 'Flutua: é menos denso que o líquido.' : 'Fica suspenso: tem a densidade do líquido.', 'c'];
    });
    c += R(x0, sup, larg, fundo - sup + 8, 8, '#4FB3E8', 'opacity=".16"') + P(`M${x0 - 6} 30q6 2 6 10V${fundo}q0 10 10 10H${x0 + larg - 10}q10 0 10-10V40q0-8 6-10`, 'none', '#6F8CA8', 3);
    return { w, h, max: 520, corpo: c, partes, alt: 'Copo com líquido e objetos a diferentes alturas.' };
  },
  /** Rótulo de um frasco. c: concentração; perigos: chaves dos pictogramas. */
  etiqueta({ nome = 'Etanol', c: conc = '96 %', perigos = ['inflamavel'] }) {
    const w = 360, h = 340, x = 180, n = perigos.length, s = Math.min(1, 176 / (n * 74)), partes = {};
    let d = R(x - 34, 8, 68, 30, 6, '#3D4B66') + R(x - 28, 36, 56, 22, 2, '#D5E8F5') + R(x - 108, 52, 216, 280, 30, '#E3F1FA', 'stroke="#7FA6C4" stroke-width="2.5"') + R(x - 96, 92, 192, 216, 12, '#fff', 'stroke="#C3D4E2" stroke-width="1.5"') + L(x - 90, 74, x - 90, 84, '#fff', 6);
    const linhas = quebra(nome, 17); d += linhas.map((t, i) => T(x, 126 + i * 24, t, { s: 20, w: 800, c: '#17243D' })).join('');
    const yc = 130 + linhas.length * 24; if (conc) d += T(x, yc, conc, { s: 16, c: '#4A5873' });
    partes.nome = [x - 102, 120, 'nome', 'O que está dentro do frasco.', 'e']; if (conc) partes.concentracao = [x + conc.length * 4.6 + 6, yc - 5, 'concentração', 'Quanto soluto há na solução.', 'd'];
    perigos.forEach((k, i) => { const px = x + (i - (n - 1) / 2) * 76 * s, py = 252; d += losango(px, py, k, s); partes[k] = [px, py + 36 * s, PERIGOS[k]?.[0] || k, PERIGOS[k]?.[1] || '', 'b']; });
    return { w, h, max: 420, corpo: d, partes, alt: 'Frasco com um rótulo: nome, concentração e pictogramas de perigo.' };
  },
  /** Pictogramas de perigo: inflamavel, comburente, toxico, corrosivo, irritante, ambiente, gas, explosivo. */
  pictogramas({ lista = Object.keys(PERIGOS) }) {
    const col = Math.min(lista.length, lista.length === 4 ? 2 : 3), w = 360, lin = Math.ceil(lista.length / col), h = lin * 150, partes = {}; let c = '';
    lista.forEach((k, i) => { const nesta = Math.min(col, lista.length - Math.floor(i / col) * col), x = w / 2 + (i % col - (nesta - 1) / 2) * 120, y = 46 + Math.floor(i / col) * 150; c += losango(x, y, k, 1.15); partes[k] = [x, y + 42, PERIGOS[k]?.[0] || k, PERIGOS[k]?.[1] || '', 'b']; });
    return { w, h, max: 480, largo: col > 2 ? 36.5 : 46, corpo: c, partes, alt: 'Pictogramas de perigo: losangos com desenhos.' };
  },
  /** Passos em caixas ligadas por setas. esconde: índices (desde 0) das caixas com «?». */
  fluxo({ passos = [], esconde = [] }) {
    const w = 360, x = 150, lw = 220, partes = {}; let y = 6, c = '';
    passos.forEach((p, i) => {
      const esc = esconde.includes(i), n = esc ? 1 : quebra(p, 22).length, a = Math.max(48, n * 19 + 20);
      c += R(x - lw / 2, y, lw, a, 14, clara(esc ? 2 : 0, 16), `stroke="${K(esc ? 2 : 0)}" stroke-width="2.5"${esc ? ' stroke-dasharray="7 5"' : ''}`) + TT(x, y + a / 2, esc ? '?' : p, 22, { s: esc ? 22 : 16, w: 700 });
      partes['p' + (i + 1)] = [x + lw / 2, y + a / 2, esc ? p : `passo ${i + 1}`, '', 'd'];
      y += a; if (i < passos.length - 1) { c += seta(x, y + 3, x, y + 31, 'var(--v2)', 3.5); y += 34; }
    });
    return { w, h: y + 6, max: 460, corpo: c, partes, alt: `Esquema com ${passos.length} passos ligados por setas.` };
  },
  /** Equação de palavras: r (reagentes) em cima, p (produtos) em baixo. */
  equacaoPalavras({ r = ['ferro', 'oxigénio'], p = ['óxido de ferro'] }) {
    const w = 360, linha = (lista, y, cor) => { const lw = Math.min(160, (330 - (lista.length - 1) * 26) / lista.length), tot = lista.length * lw + (lista.length - 1) * 26, x0 = (w - tot) / 2; return lista.map((t, i) => { const x = x0 + i * (lw + 26); return R(x, y, lw, 60, 14, clara(cor, 18), `stroke="${K(cor)}" stroke-width="2.5"`) + TT(x + lw / 2, y + 30, t, Math.floor(lw / 8.5), { s: lista.length > 2 ? 14 : 16, w: 700 }) + (i ? T(x - 13, y + 38, '+', { s: 26, w: 800 }) : ''); }).join(''); };
    const lado = (l, y) => { const lw = Math.min(160, (330 - (l.length - 1) * 26) / l.length), tot = l.length * lw + (l.length - 1) * 26; return [(w - tot) / 2 - 7, y - 7, tot + 14, 74]; };
    const c = linha(r, 36, 0) + seta(w / 2, 108, w / 2, 160, 'var(--vt)', 6) + linha(p, 172, 1);
    return { w, h: 268, max: 520, corpo: c, alt: 'Equação de palavras: cartões em cima ligados por uma seta a cartões em baixo.', partes: { reagentes: [w / 2, 36, 'reagentes', 'As substâncias que existem no início.', 'c', lado(r, 36)], seta: [w / 2 + 6, 132, 'origina', 'A seta lê-se «origina».', 'd', [w / 2 - 30, 111, 60, 48]], produtos: [w / 2, 232, 'produtos', 'As substâncias que se formam.', 'b', lado(p, 172)] } };
  },
  /** Sombra de uma vara de 1 m em Portugal (41° N), em hora solar. datas: '21 de junho', '21 de dezembro', '20 de março'… */
  graficoSombra({ datas = ['21 de junho', '21 de dezembro'], horas = [9, 15] }) {
    const G = Math.PI / 180, lat = 41 * G, mes = d => chave(d.split(' ').at(-1)), comp = (d, hr) => { const dec = (DATAS[mes(d)] ?? 0) * G, s = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos((hr - 12) * 15 * G); return s > .05 ? Math.sqrt(1 - s * s) / s : null; };
    const [a, b] = horas, pts = datas.map(d => Array.from({ length: Math.round((b - a) * 4) + 1 }, (_, i) => [a + i / 4, comp(d, a + i / 4)]).filter(p => p[1] != null));
    const w = 370, x0 = 44, x1 = 352, y0 = 30, y1 = 226, maior = Math.max(...pts.flatMap(l => l.map(p => p[1]))), py = passoBom(maior / 5), mm = Math.ceil(maior / py) * py, X = hr => x0 + (hr - a) / (b - a) * (x1 - x0), Y = v => y1 - v / mm * (y1 - y0);
    let c = ''; for (let v = 0; v <= mm + 1e-9; v += py) c += L(x0, Y(v), x1, Y(v), 'var(--vg)', 1.5) + T(x0 - 6, Y(v) + 4.5, pt(v), { a: 'end', s: 13 });
    for (let hr = a; hr <= b; hr++) c += L(X(hr), y0, X(hr), y1, 'var(--vg)', 1.5) + T(X(hr), y1 + 19, `${hr} h`, { s: 13 });
    c += L(x0, y0 - 6, x0, y1) + L(x0, y1, x1, y1) + T(10, 14, 'sombra (m)', { a: 'start', s: 13 }) + T((x0 + x1) / 2, y1 + 38, 'hora solar', { s: 13 });
    const partes = {};
    pts.forEach((l, i) => {
      const tr = i ? 'stroke-dasharray="9 5"' : '';
      c += P('M' + l.map(([hr, v]) => `${f1(X(hr))} ${f1(Y(v))}`).join('L'), 'none', K(i), 3.5, tr) + l.filter(p => p[0] % 1 === 0).map(([hr, v]) => i ? R(X(hr) - 4, Y(v) - 4, 8, 8, 1, K(i)) : C(X(hr), Y(v), 4.5, K(i))).join('');
      const xl = 30 + i * 176, yl = y1 + 62; c += L(xl, yl, xl + 28, yl, K(i), 3.5, tr) + (i ? R(xl + 10, yl - 4, 8, 8, 1, K(i)) : C(xl + 14, yl, 4.5, K(i))) + T(xl + 36, yl + 5, datas[i], { a: 'start', s: 14 });
      const j = l.findIndex(p => p[0] >= (i ? 10 : 14)), p = l[Math.max(0, j)]; partes[mes(datas[i])] = [X(p[0]), Y(p[1]), datas[i], '', 'c'];
    });
    if (a < 12 && b > 12) partes.minimo = [X(12), Y(comp(datas[0], 12)), 'sombra mais curta', 'Ao meio-dia solar o Sol está no ponto mais alto.', 'c'];
    return { w, h: y1 + 80, max: 580, corpo: c, partes, alt: 'Gráfico do comprimento da sombra de uma vara ao longo do dia.' };
  },
  /** Distâncias ao Sol em UA, à escala: órbitas (planetas próximos) ou régua (regua: true, ou quando há gigantes). */
  orbita({ planetas = ['Terra', 'Marte'], regua, valores = true }) {
    const lista = planetas.filter(p => PLANETAS[p]), maxUA = Math.max(...lista.map(p => PLANETAS[p][0])), partes = {}, sol = (x, y, r) => C(x, y, r + 5, '#FFC93C', 'opacity=".35"') + C(x, y, r, '#FFB21E');
    const poe = (p, x, y, lado) => { partes[chave(p)] = [x, y, p, `Distância média ao Sol: ${pt(PLANETAS[p][0])} UA.`, lado]; };
    if (!(regua ?? maxUA > 2)) {
      const w = 360, h = 340, cx = 180, cy = 170, k = 140 / maxUA; let c = '';
      const ANG = [20, 145, 265, 75];
      lista.forEach((p, i) => { const [ua, cor, r] = PLANETAS[p], raio = ua * k, [x, y] = pol(cx, cy, raio, ANG[i % 4]); c += C(cx, cy, raio, 'none', 'stroke="var(--v2)" stroke-width="1.5" stroke-dasharray="4 5"') + L(cx, cy, x, y, 'var(--v2)', 1.5) + C(x, y, r + 2, cor, `stroke="${TINTA}" stroke-width="1.5"`); if (valores) { const [mx, my] = raio < 60 ? [x + (x < cx ? -36 : 36), y] : pol(cx, cy, raio * .65, ANG[i % 4]), t = `${pt(ua)} UA`; c += R(mx - t.length * 3.8, my - 10, t.length * 7.6, 19, 6, '#fff') + T(mx, my + 4.5, t, { s: 13 }); } poe(p, x, y, y < cy ? 'c' : 'b'); });
      c += sol(cx, cy, 13); partes.sol = [cx, cy, 'Sol', '', 'b'];
      return { w, h, max: 520, corpo: c, partes, alt: 'Órbitas à volta do Sol desenhadas à escala.' };
    }
    const passo = passoBom(maxUA / 7), fim = Math.ceil(maxUA / passo - 1e-9) * passo, w = 380, h = 220, x0 = 28, X = ua => x0 + ua / fim * 330, y = 126;
    let c = L(x0, y, X(fim), y, 'var(--vt)', 2.5); const menor = passo / (passo / 5 * 330 / fim >= 5 ? 5 : 1);
    for (let v = 0; v <= fim + 1e-9; v += menor) { const m = Math.abs(v / passo - Math.round(v / passo)) < 1e-6; c += L(X(v), y, X(v), y + (m ? 12 : 6), 'var(--vt)', m ? 2 : 1); if (m) c += T(X(v), y + 30, pt(v), { s: 13 }); }
    c += T(X(fim / 2), y + 56, `distância ao Sol (UA)`, { s: 13 }) + sol(x0, y - 1, 10); partes.sol = [x0, y - 12, 'Sol', '', 'c'];
    lista.forEach((p, i) => { const [ua, cor, r] = PLANETAS[p]; c += C(X(ua), y, r * .8, cor, `stroke="${TINTA}" stroke-width="1.5"`); poe(p, X(ua), y - r * .8, 'c'); });
    return { w, h, max: 640, corpo: c, partes, alt: 'Régua das distâncias ao Sol em unidades astronómicas, com os planetas à escala.' };
  },
};
