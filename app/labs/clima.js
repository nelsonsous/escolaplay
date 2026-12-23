// Gráfico termopluviométrico em 3D: colunas de precipitação (mm) e linha de temperatura (°C), com P = 2T no mesmo nível.
// Passa-se o dedo para mudar a chuva; os meses secos (P < 2 × T) mudam de cor e a app diz que clima ficou.
import { T } from '../tres/motor.js';
import { em, grupo, caixa, esfera, cilindro, cone, nuvem } from '../tres/pecas3.js';
import { num } from '../nucleo/util.js';
import { letreiro, vara, v3 } from './pecas-quadro.js';

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'], Y0 = 1.25, H = 5.2, DX = .6, X = i => (i - 5.5) * DX;
// valores dos exemplos das lições (aproximados)
const CLIMAS = {
  med: ['Mediterrâneo', [12, 13, 15, 16, 18, 21, 23, 23, 22, 19, 15, 12], [100, 85, 55, 65, 55, 16, 4, 6, 33, 100, 127, 125]],
  equ: ['Equatorial', [26, 27, 27, 28, 28, 28, 28, 28, 27, 27, 27, 26], [230, 110, 170, 180, 170, 130, 160, 150, 170, 190, 250, 290]],
  tro: ['Tropical', [25, 28, 31, 32, 32, 29, 27, 26, 27, 28, 27, 25], [0, 0, 3, 20, 60, 140, 250, 290, 200, 70, 5, 0]],
  des: ['Desértico', [16, 18, 22, 27, 31, 33, 34, 34, 32, 29, 22, 17], [0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0]],
  mar: ['Marítimo', [5, 5, 8, 10, 13, 16, 18, 18, 16, 12, 8, 6], [60, 45, 45, 45, 50, 50, 45, 55, 50, 95, 65, 60]],
  con: ['Continental', [-7, -6, -1, 7, 13, 17, 19, 17, 11, 5, -2, -5], [52, 43, 36, 40, 55, 80, 85, 80, 65, 65, 58, 55]],
};
const seco = (p, t) => p < 2 * t, soma = a => a.reduce((s, x) => s + x, 0);
/** Classificação simplificada, só com os climas da lição. */
function classifica(te, pr) {
  const mn = Math.min(...te), mx = Math.max(...te), total = soma(pr), n = te.filter((t, i) => seco(pr[i], t)).length, quentes = [...te.keys()].sort((a, b) => te[b] - te[a]).slice(0, 3), frios = [...te.keys()].sort((a, b) => te[a] - te[b]).slice(0, 3);
  if (mx < 10) return 'polar';
  if (mn < -3 && te.filter(t => t >= 10).length <= 3) return 'subpolar';
  if (mn >= 10 && total < 250 && soma(te) / 12 >= 18) return 'desértico quente';
  if (mn >= 18) return n <= 1 && total >= 1500 ? 'equatorial' : n >= 3 && n <= 9 ? 'tropical' : null;
  if (mn >= 0 && mx >= 18 && n <= 6 && total >= 250 && quentes.filter(i => seco(pr[i], te[i])).length >= 2 && soma(frios.map(i => pr[i])) > soma(quentes.map(i => pr[i]))) return 'mediterrâneo';
  if (n <= 1 && mn < 0 && mx - mn >= 18) return 'temperado continental';
  if (n <= 1 && mn >= 0 && mx - mn <= 16 && total >= 500) return 'temperado marítimo';
  return null;
}

export default {
  async criar(P, ui) {
    P.fundo('#D6F6F3', '#86DCD6'); P.chao('#E4FAF8', 5, { a: .35 }); P.olha({ para: [0, 3.75, 0], cabe: [9.3, 8.1], az: 0, el: 7, elMin: 0, elMax: 30, azMin: -28, azMax: 28, zoom: [.65, 1.25] });
    let te = [...CLIMAS.med[1]], pr = [...CLIMAS.med[2]], atual = 'med', tt = 100, tb = 0, vtt = 100, vtb = 0, ultimo = null, sujo = true; const vt = [...te], vp = [...pr];
    // placa, pés, sol e nuvem
    P.poe(em(caixa(9, H + 1.45, .3, 'branco', { r: .14 }), 0, Y0 + (H + 1.45) / 2 - .95, -.34), [-2.8, 2.8].map(x => em(caixa(1.1, .4, 1.1, 'turq', { r: .14 }), x, .18, -.3)));
    const sol = P.poe(grupo(esfera(.38, 'amarelo'), Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, r = em(caixa(.1, .26, .12, 'amarelo', { r: .05 }), Math.sin(a) * .6, Math.cos(a) * .6, 0); r.rotation.z = -a; return r; }))); sol.position.set(-3.45, Y0 + H + .9, -.1);
    const nv = P.poe(em(nuvem(.85), 3.4, Y0 + H + .95, -.1)), gotas = Array.from({ length: 4 }, (_, i) => { const g = grupo(esfera(.08, 'agua', { n: 10 }), em(cone(.077, .16, 'agua', { n: 10 }), 0, .02, 0)); return P.poe(g); });
    // eixos
    const eixos = [-1, 1].map(l => P.poe(vara('tinta', .025).liga(v3(l * 3.72, Y0, 0), v3(l * 3.72, Y0 + H, 0))));
    const marcas = Array.from({ length: 11 }, () => ({ l: P.poe(vara('azulc', .012)), e: P.poe(letreiro('0', { h: .34 })), d: P.poe(letreiro('0', { h: .34 })) }));
    P.poe(em(letreiro('°C', { h: .42 }), -4.05, Y0 + H + .36, .1), em(esfera(.1, 'coral', { n: 12 }), -3.57, Y0 + H + .36, .1), em(letreiro('mm', { h: .42 }), 4.02, Y0 + H + .36, .1), em(caixa(.18, .18, .18, 'azul'), 3.5, Y0 + H + .36, .1));
    // meses: coluna, letra, sol pequeno nos meses secos
    const col = MESES.map((m, i) => ({ c: P.poe(caixa(.42, 1, .34, 'azul', { r: .05 })), m: P.poe(em(letreiro(m[0].toUpperCase(), { h: .42 }), X(i), Y0 - .34, .1)), s: P.poe(em(grupo(cilindro(.15, .06, 'laranja', { n: 16 }), em(cilindro(.09, .08, 'amarelo', { n: 16 }), 0, 0, 0)), X(i), Y0 - .7, .05, { rot: [90, 0, 0] })) }));
    const linha = Array.from({ length: 11 }, () => P.poe(vara('coral', .055))), pontos = MESES.map(() => P.poe(esfera(.11, 'coral', { n: 16 })));
    const toque = P.poe(new T.Mesh(new T.PlaneGeometry(12 * DX + .2, H + 1.1), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }))); toque.position.set(0, Y0 + H / 2 - .45, .42);
    const rot = P.rotulo('', v3(0, 0), { cls: 'forte' }).ve(false);
    const info = ui.info('');
    const Y = t => Y0 + (t - vtb) / (vtt - vtb) * H, nSecos = () => te.filter((t, i) => seco(pr[i], t)).length;

    function diz() {
      const c = classifica(te, pr), n = nSecos();
      info.poe(`${c ? `Clima **${c}**` : '**Nenhum** dos climas da lição'}. **${n}** ${n === 1 ? 'mês seco' : 'meses secos'} (P < 2 × T). Chuva no ano: **${num(soma(pr))} mm**.`);
    }
    function escala() { tt = Math.max(100, Math.ceil(Math.max(...pr) / 40) * 20); tb = Math.floor(Math.min(0, ...te) / 10) * 10; }
    function desenha() {
      const vals = [...(tb < 0 ? [tb] : [])]; for (let t = 0; t <= tt; t += 20) vals.push(t);
      marcas.forEach((m, k) => { const t = vals[k], ve = t != null && Y(t) <= Y0 + H + .01; m.l.visible = m.e.visible = m.d.visible = ve; if (!ve) return; const y = Y(t); m.l.liga(v3(-3.72, y, -.14), v3(3.72, y, -.14)); m.e.visible = t <= 40; m.e.poe(num(t)).position.set(-4.08, y, .05); m.d.visible = t >= 0; m.d.poe(num(2 * Math.max(0, t))).position.set(4.1, y, .05); });
      const z = Y(0);
      col.forEach((o, i) => { const s = seco(pr[i], te[i]), a = Math.max(.035, Math.min(Y0 + H, Y(vp[i] / 2)) - z); o.c.scale.y = a; o.c.position.set(X(i), z + a / 2, 0); o.c.material = P.mat(s ? 'laranja' : 'azul'); o.s.visible = s; });
      const p = vt.map((t, i) => v3(X(i), Y(t), .32)); pontos.forEach((o, i) => o.position.copy(p[i])); linha.forEach((o, i) => o.liga(p[i], p[i + 1]));
      if (ultimo != null) { rot.poe(`${MESES[ultimo]}: **${num(pr[ultimo])} mm**, 2T = ${num(2 * te[ultimo])}`).ve(true); rot.onde.set(Math.max(-2.3, Math.min(2.3, X(ultimo))), Math.min(Y0 + H + .15, Math.max(Y(pr[ultimo] / 2), Y(te[ultimo])) + .55), .5); } else rot.ve(false);
    }
    function chuva(i, mm) { const v = Math.max(0, Math.min(tt * 2, Math.round(mm / 5) * 5)); if (v !== pr[i]) { if (seco(v, te[i]) !== seco(pr[i], te[i])) P.som('escolhe'); pr[i] = v; vp[i] = v; } ultimo = i; sujo = true; diz(); }
    let antes = null;
    const dedo = q => { const i = Math.max(0, Math.min(11, Math.round(q.x / DX + 5.5))), mm = (q.y - Y(0)) / H * (vtt - vtb) * 2, a = antes ?? [i, mm]; for (let k = 0, n = Math.abs(i - a[0]); k <= n; k++) chuva(a[0] + Math.sign(i - a[0]) * k, n ? a[1] + (mm - a[1]) * k / n : mm); antes = [i, mm]; atual = null; marca(); };
    const onde = (x, y) => v3(x, y, .42);
    P.arrasta(toque, { plano: new T.Plane(v3(0, 0, 1), -.42), ini: () => { antes = null; }, move: (o, w, q) => dedo(q), fim: (o, w, semMexer) => { if (semMexer) return; antes = null; } });
    P.toca(toque, (o, p) => { antes = null; dedo(p); antes = null; });
    function escolhe(id) { atual = id; te = [...CLIMAS[id][1]]; pr = [...CLIMAS[id][2]]; ultimo = null; escala(); diz(); marca(); sujo = true; }
    const bot = ui.botoes(Object.entries(CLIMAS).map(([id, [t]]) => ({ t, on: id === atual, f: () => escolhe(id) }))), marca = () => bot.lista.forEach((e, i) => e.classList.toggle('on', Object.keys(CLIMAS)[i] === atual));
    function poe(t, p) { atual = null; te = [...t]; pr = [...p]; ultimo = null; escala(); diz(); marca(); sujo = true; }
    P.cada((dt, t) => {
      const s = 1 - .0001 ** dt; let mexe = sujo; const aprox = (a, b) => Math.abs(a - b) < .05 ? b : a + (b - a) * s;
      for (let i = 0; i < 12; i++) { const a = aprox(vt[i], te[i]), b = aprox(vp[i], pr[i]); if (a !== vt[i] || b !== vp[i]) mexe = true; vt[i] = a; vp[i] = b; }
      const a = aprox(vtt, tt), b = aprox(vtb, tb); if (a !== vtt || b !== vtb) mexe = true; vtt = a; vtb = b;
      if (mexe) { sujo = false; desenha(); }
      sol.rotation.z = t * .15; nv.position.x = 3.4 + Math.sin(t * .5) * .12;
      gotas.forEach((g, i) => { const u = (t * .7 + i * .27) % 1; g.position.set(nv.position.x - .45 + i * .3, Y0 + H + .72 - u * .25, .0); g.scale.setScalar(.7 * (1 - u * .5)); g.visible = soma(pr) > i * 250; });
    });
    escala(); diz(); desenha();
    const humido = [100, 85, 70, 65, 60, 55, 55, 55, 70, 100, 125, 125];

    return { poe, escolhe, chuva, toque, onde, desafios: [
      { texto: 'Sem mudar a temperatura, baixa a chuva de **junho, julho e agosto** até ficarem meses secos.', prepara: () => poe(CLIMAS.med[1], humido), feito: () => [5, 6, 7].every(i => seco(pr[i], te[i])), resolve: () => [5, 6, 7].forEach(i => chuva(i, 20)), depois: 'Um mês é seco quando **P < 2 × T**: a coluna fica abaixo da linha. Com o verão seco, o clima passou de temperado marítimo a **mediterrâneo**.' },
      { texto: 'Transforma este lugar num **deserto quente**: passa o dedo rente ao chão, pelos meses todos.', prepara: () => poe(CLIMAS.tro[1], CLIMAS.tro[2]), feito: () => classifica(te, pr) === 'desértico quente', resolve: () => MESES.forEach((m, i) => chuva(i, 0)), depois: 'Calor todo o ano e quase sem chuva: os **doze meses** são secos. É o clima desértico quente.' },
      { texto: 'Um mês tem 20 °C de temperatura média e 30 mm de precipitação. É um mês seco?', pergunta: true, ops: ['Sim: 30 < 2 × 20', 'Não: 30 > 20', 'Falta saber a chuva do ano'], certa: 0, prepara: () => { escolhe('med'); }, depois: '2 × 20 = 40 e 30 é menor do que 40: é **seco**. No gráfico, a coluna não chega à linha.' },
    ] };
  },
};
