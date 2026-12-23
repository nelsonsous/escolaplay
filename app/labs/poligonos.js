// Polígono convexo em placa: cortar em n − 2 triângulos a partir de um vértice; juntar os ângulos externos numa volta de 360°.
import { T } from '../tres/motor.js';
import { em, grupo, caixa, esfera, forma } from '../tres/pecas3.js';
import { num } from '../nucleo/util.js';
import { letreiro, vara, v3 } from './pecas-quadro.js';

const CY = 3.7, R = 2.55, G = Math.PI / 180;
const NOMES = { 3: 'Triângulo', 4: 'Quadrilátero', 5: 'Pentágono', 6: 'Hexágono', 7: 'Heptágono', 8: 'Octógono', 9: 'Eneágono', 10: 'Decágono', 11: 'Undecágono', 12: 'Dodecágono' };
const CORES = ['amarelo', 'laranja', 'coral', 'rosa', 'violetac', 'turqc', 'azulc', 'verdec', 'amareloc', 'rosac', '#FFB27A', '#A5E3A0'];

/** Vértices (no sentido contrário ao dos ponteiros), com os ângulos externos em graus. No irregular, os externos são inteiros. */
function poligono(n, regular) {
  let ext = Array(n).fill(360 / n);
  const comp = Array(n).fill(1);
  if (!regular) {
    const base = 360 / n; ext = ext.map((_, i) => Math.round(base * (1 + .42 * Math.sin(i * 2.4 + 1.3)))); let sobra = 360 - ext.reduce((a, b) => a + b, 0);
    for (let i = 0; sobra; i = (i + 1) % n) { const p = Math.sign(sobra); ext[i] += p; sobra -= p; }
    for (let i = 0; i < n - 2; i++) comp[i] = 1 + .3 * Math.sin(i * 3.7 + .5);
  }
  // direções dos lados; os dois últimos lados calculam-se para o polígono fechar
  const dir = []; let a = 0; for (let i = 0; i < n; i++) { dir.push(a * G); a += ext[(i + 1) % n]; }
  const fecha = () => { let x = 0, y = 0; for (let i = 0; i < n - 2; i++) { x += comp[i] * Math.cos(dir[i]); y += comp[i] * Math.sin(dir[i]); } const u = dir[n - 2], w = dir[n - 1], det = Math.sin(w - u); comp[n - 2] = (-x * Math.sin(w) + y * Math.cos(w)) / det; comp[n - 1] = (x * Math.sin(u) - y * Math.cos(u)) / det; };
  fecha(); for (let t = 0; t < 40 && (comp[n - 2] < .5 || comp[n - 1] < .5); t++) { for (let i = 0; i < n - 2; i++) comp[i] += (1 - comp[i]) * .25; fecha(); }
  const v = []; let x = 0, y = 0; for (let i = 0; i < n; i++) { v.push([x, y]); x += comp[i] * Math.cos(dir[i]); y += comp[i] * Math.sin(dir[i]); }
  const xs = v.map(p => p[0]), ys = v.map(p => p[1]), mx = (Math.max(...xs) + Math.min(...xs)) / 2, my = (Math.max(...ys) + Math.min(...ys)) / 2, k = R * 2 / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * (n === 3 ? 1.05 : 1);
  return { v: v.map(([px, py]) => [(px - mx) * k, (py - my) * k]), ext, dir };
}
const grau = x => `${num(Math.round(x * 10) / 10)}°`;

export default {
  async criar(P, ui) {
    P.fundo('#D9E2FF', '#A9BEFF'); P.chao('#EDF2FF', 4.3, { a: .4 }); P.olha({ para: [0, CY - .55, 0], cabe: [7.2, 7.6], az: 0, el: 9, elMin: 0, elMax: 40, azMin: -40, azMax: 40, zoom: [.65, 1.3] });
    let n = 4, regular = true, modo = 'inteiro', k = 0, F = null; const palco = P.poe(em(grupo(), 0, CY, 0));
    P.poe(em(caixa(1.7, .4, 1.3, 'azule', { r: .15 }), 0, .2, -.5), em(caixa(.36, 3.4, .24, 'azulc', { r: .09 }), 0, 1.9, -.55));
    const info = ui.info('');
    const setor = (r, a0, amp, c, z, e = .12) => { const q = Math.max(3, Math.ceil(amp / 6)), m = forma([[0, 0], ...Array.from({ length: q + 1 }, (_, i) => { const a = (a0 + amp * i / q) * G; return [Math.cos(a) * r, Math.sin(a) * r]; })], e, c, { r: .025 }); m.position.z = z; return m; };
    function monta() {
      if (F) P.tira(F.g);
      const { v, ext, dir } = poligono(n, regular), g = grupo(); palco.add(g);
      const centro = v.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]);
      const chapa = forma(v, .42, 'azulc', { r: .1 }); chapa.position.z = -.21; g.add(chapa);
      // ângulos internos, marcados em cada vértice
      const internos = v.map(([x, y], i) => { const a0 = dir[i] / G, amp = 180 - ext[i], s = setor(n > 8 ? .42 : .6, a0, amp, 'amarelo', .2, .08); s.position.x = x; s.position.y = y; const meio = (a0 + amp / 2) * G, d = n <= 4 ? 1.08 : n <= 6 ? 1 : .86, t = letreiro(grau(amp), { h: n <= 6 ? .42 : n <= 8 ? .34 : .29, frente: true }); t.position.set(x + Math.cos(meio) * d, y + Math.sin(meio) * d, .36); g.add(s, t); return { s, t }; });
      const pinos = v.map(([x, y], i) => { const m = em(esfera(i ? .12 : .2, i ? 'branco' : 'coral', { n: 16 }), x, y, .2); g.add(m); return m; });
      // triângulos a partir do primeiro vértice
      const tris = Array.from({ length: n - 2 }, (_, i) => {
        const p = [v[0], v[i + 1], v[i + 2]], c = [(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3], l = p.map((a, j) => Math.hypot(a[0] - p[(j + 1) % 3][0], a[1] - p[(j + 1) % 3][1])), s = (l[0] + l[1] + l[2]) / 2, raio = Math.sqrt(Math.max(0, (s - l[0]) * (s - l[1]) * (s - l[2]) / s));
        // o centro do círculo inscrito é o sítio mais folgado para o número
        const q = l[0] + l[1] + l[2], inc = [(p[0][0] * l[1] + p[1][0] * l[2] + p[2][0] * l[0]) / q, (p[0][1] * l[1] + p[1][1] * l[2] + p[2][1] * l[0]) / q];
        const enc = .022 / Math.max(.15, raio), m = forma(p.map(([x, y]) => [x + (c[0] - x) * enc - c[0], y + (c[1] - y) * enc - c[1]]), .44, CORES[i % CORES.length], { r: .06 }), t = letreiro(i + 1, { h: Math.max(.24, Math.min(.62, raio * 1.3)), frente: true }), tg = grupo(m, em(t, inc[0] - c[0], inc[1] - c[1], .5));
        tg.position.set(c[0], c[1], -.22); g.add(tg); return { tg, c };
      });
      // ângulos externos: prolongamento de cada lado e o setor até ao lado seguinte
      const exts = v.map(([x, y], i) => {
        const de = dir[(i - 1 + n) % n] / G, s = setor(.85, de, ext[i], CORES[(i * (n % 5 === 0 ? 2 : 1)) % CORES.length], 0, .14), pro = vara('branco', .035).liga(v3(x, y, .24), v3(x + Math.cos(de * G) * 1.05, y + Math.sin(de * G) * 1.05, .24)), t = letreiro(grau(ext[i]), { h: n <= 6 ? .4 : n <= 8 ? .32 : .27, frente: true });
        const meio = (de + ext[i] / 2) * G; g.add(s, pro, t); return { s, pro, t, x, y, meio };
      });
      F = { g, chapa, internos, pinos, tris, exts, centro }; aplica(); diz();
    }
    /** Põe tudo no sítio conforme o modo e k (0 a 1). */
    function aplica() {
      const tri = modo === 'triangulos', ex = modo === 'externos';
      F.chapa.visible = !tri || k < .02; F.chapa.scale.z = 1; F.internos.forEach(o => { o.s.visible = o.t.visible = modo === 'inteiro'; });
      F.tris.forEach(o => { o.tg.visible = tri && k >= .02; const e = .34 * k; o.tg.position.set(o.c[0] + (o.c[0] - F.centro[0]) * e, o.c[1] + (o.c[1] - F.centro[1]) * e, -.22); });
      F.pinos.forEach(p => { p.visible = !tri; });
      const j = ex ? Math.max(0, k * 2 - 1) : 0, a = ex ? Math.min(1, k * 2) : 0;
      F.chapa.material = P.mat(ex && j > .5 ? '#D3E0FF' : 'azulc');
      F.exts.forEach(o => {
        o.s.visible = o.pro.visible = o.t.visible = ex; const esc = (.2 + .8 * a) * (1 + 1.15 * j); o.s.scale.set(esc, esc, 1); o.s.position.set(o.x * (1 - j), o.y * (1 - j), .26 + .25 * j); o.pro.visible = ex && j < .05;
        const d = .85 * esc + (j > .5 ? .42 : .38); o.t.position.set(o.x * (1 - j) + Math.cos(o.meio) * d, o.y * (1 - j) + Math.sin(o.meio) * d, .6);
      });
    }
    function diz() {
      const soma = (n - 2) * 180, nome = `${NOMES[n]} (${n} lados)`;
      if (modo === 'triangulos') info.poe(`${nome}: **${n - 2}** ${n === 3 ? 'triângulo' : 'triângulos'}. Internos: (${n} − 2) × 180° = **${num(soma)}°**.`);
      else if (modo === 'externos') info.poe(`${regular ? `${n} externos de ${Math.abs(360 / n - Math.round(360 / n * 10) / 10) > 1e-6 ? 'cerca de ' : ''}${grau(360 / n)}` : `${n} externos diferentes`}. Juntos dão uma volta: **360°**.`);
      else info.poe(`${nome}. Ângulos internos: **quanto somam** ao todo?`);
    }
    function vai(m, ms = 900) {
      const antes = modo, k0 = antes === m ? k : 0; modo = m; bTri.classList.toggle('on', m === 'triangulos'); bExt.classList.toggle('on', m === 'externos'); k = k0; diz(); const alvo = m === 'inteiro' ? 0 : 1, eu = ++vez; aplica();
      if (alvo) { if (m === 'externos') P.som('desce'); P.anima(m === 'externos' ? ms * 2.4 : ms, x => { if (eu !== vez) return; k = k0 + (alvo - k0) * x; aplica(); }, m === 'externos' ? 'linear' : 'suave'); }
    }
    let vez = 0;
    const lados = v => { if (v === n) return; n = v; rl.poe(v); k = modo === 'inteiro' ? 0 : 1; vez++; monta(); P.som('pop'); };
    const rl = ui.regua({ t: 'Lados', min: 3, max: 12, valor: n, f: lados });
    const poeRegular = v => { if (v === regular) return; regular = v; bReg.classList.toggle('on', v); vez++; k = modo === 'inteiro' ? 0 : 1; monta(); };
    const bot = ui.botoes([{ t: 'Triângulos', i: 'tesoura', f: () => vai(modo === 'triangulos' ? 'inteiro' : 'triangulos') }, { t: 'Ângulos externos', i: 'rodar', f: () => vai(modo === 'externos' ? 'inteiro' : 'externos') }, { t: 'Regular', i: 'poligono', on: true, f: () => poeRegular(!regular) }]), [bTri, bExt, bReg] = bot.lista;
    const poe = (lad, m = 'inteiro') => { modo = 'inteiro'; k = 0; vez++; n = lad; rl.poe(lad); regular = true; bReg.classList.add('on'); monta(); vai(m); };
    monta();

    return { poe, lados, vai, desafios: [
      { texto: 'Corta o **hexágono** (6 lados) em triângulos, todos a partir do mesmo vértice.', prepara: () => poe(6), feito: () => n === 6 && modo === 'triangulos' && k > .95, resolve: () => vai('triangulos'), depois: '6 lados dão **4** triângulos, sempre 2 a menos que os lados. Soma: 4 × 180° = **720°**.' },
      { texto: 'Junta um lado de cada vez, com os triângulos à vista. Quanto **aumenta** a soma dos ângulos internos?', pergunta: true, ops: ['90°', '180°', '360°'], certa: 1, prepara: () => poe(4, 'triangulos'), depois: 'Cada lado novo acrescenta **um triângulo**, ou seja, mais **180°**.' },
      { texto: 'Constrói um polígono cujos ângulos internos somem **1260°**.', prepara: () => poe(4), feito: () => n === 9, resolve: () => lados(9), depois: '1260 : 180 = 7 triângulos, e 7 + 2 = **9 lados**: um eneágono.' },
      { texto: 'Liga os **ângulos externos** e junta lados. No polígono regular, o que acontece a cada externo?', pergunta: true, ops: ['Fica maior', 'Fica menor, e a soma continua 360°', 'Não muda, e a soma aumenta'], certa: 1, prepara: () => poe(4, 'externos'), depois: 'A volta completa (**360°**) reparte-se por mais vértices: cada externo mede 360° : *n*. Desliga «Regular» e a soma continua igual.' },
    ] };
  },
};
