// Dividir é repartir por igual (3.º ano)
import { T } from '../../app/tres/motor.js'; import { em, grupo, torno, esfera, cilindro, caixa } from '../../app/tres/pecas3.js'; import { etiqueta } from './pecas-a.js';

/** Morango: ponta para baixo, pevides e folhas. */
function morango(s = 1) {
  const g = grupo(torno([[0, 0], [.07, .02], [.16, .11], [.22, .24], [.205, .33], [.12, .39], [0, .4]], '#E8364F', { rug: .4 }), cilindro(.022, .12, 'verdee'));
  g.children[1].position.y = .38;
  for (const [y, r, n, f] of [[.11, .163, 6, 0], [.22, .218, 8, .4], [.32, .21, 7, 0]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283 + f; g.add(em(esfera(.017, '#FFD76A', { n: 8 }), r * Math.cos(a), y, r * Math.sin(a))); }
  for (let i = 0; i < 5; i++) { const a = i * 72; g.add(em(esfera(.075, 'verde', { esc: [1.5, .3, .7] }), .1 * Math.cos(a / 57.3), .395, .1 * Math.sin(a / 57.3), { rot: [0, -a, -12] })); }
  g.scale.setScalar(s); return g;
}
const taca = (c = 'amareloc', r = .84) => torno([[0, 0], [r * .46, 0], [r * .76, .12], [r * .95, .34], [r, .5], [r * .93, .52], [r * .86, .36], [r * .68, .17], [0, .11]], c, { duplo: true });
const LUG = [[-.27, -.24], [.27, -.24], [-.27, .25], [.27, .25], [0, 0]];
const caixaM = () => grupo(em(caixa(1.3, .12, 1.3, 'azul', { r: .05 }), 0, .06, 0), [[0, -.62, 1.3, .1], [0, .62, 1.3, .1], [-.62, 0, .1, 1.3], [.62, 0, .1, 1.3]].map(([x, z, l, p]) => em(caixa(l, .34, p, 'azul', { r: .04 }), x, .17, z)));

export default { ano: 3, disc: 'mat', poster: 2.6, async filme(P, V) {
  const mesa = (c = '#9DBDFF') => { V.estudio(c); V.enfeites(['mais', 'bola', 'anel', 'vezes'], { c: '#DCE8FF', z: -7 }); V.sol([0, 0, 0], 6); };
  const poe = (o, x, y, z) => { P.poe(em(o, x, y, z)); return o; };
  const voa = async (m, x, y, z, n, ms = 360) => { await P.vai(m, { pos: [x, y, z], salto: 1.1 }, ms); if (n != null) V.som('nota:' + n % 12); };
  const naTaca = (t, j) => [t.position.x + LUG[j][0], j === 4 ? .34 : .14, t.position.z + LUG[j][1]];
  const tacas = (z = .75) => [-2.1, 0, 2.1].map((x, i) => { const t = poe(taca('branco'), x, 0, z); P.nasce(t, 420, i * 120); return t; });
  const fila = (n, por, z = -1.3, dx = .66) => Array.from({ length: n }, (_, i) => { const m = poe(morango(1.15), (i % por - (por - 1) / 2) * dx, 0, z + Math.floor(i / por) * .7); P.nasce(m, 320, i * 50); return m; });
  const conta = ts => ts.map(t => etiqueta(P, '**0**', new T.Vector3(t.position.x, 0, t.position.z + 1.05), { cls: 'forte' }));

  // 1 · título
  mesa(); V.camara({ para: [-1.7, .95, 0], cabe: [6.6, 3.7], az: 10, el: 16 }); V.deriva(-1.2);
  const pip = await V.pip({ pos: [.5, 0, -.7], az: -8 }), t0 = poe(taca(), -.55, 0, .9); [0, 1, 2, 3].forEach(j => t0.add(em(morango(1.15), LUG[j][0], .2, LUG[j][1])));
  t0.scale.setScalar(.85); P.nasce(t0, 700, 200); pip.acena(4); V.titulo('Dividir é repartir por igual', 'Matemática'); await V.diz('Dividir é repartir por igual.', 3.2);

  // 2 · repartir um a um
  let ts, ms, rs;
  await V.corta(() => { mesa(); V.camara({ para: [0, 0, .1], cabe: [6.6, 4.3], az: 0, el: 42 }); ts = tacas(); ms = fila(12, 6, -1.55); });
  V.camara({ az: 8, el: 46 }, 12);
  await V.diz('Temos doze morangos e três taças.', 3);
  rs = conta(ts);
  const volta = async (v, lento) => { for (let k = 0; k < 3; k++) { const i = v * 3 + k; voa(ms[i], ...naTaca(ts[k], v), i).then(() => rs[k].poe(`**${v + 1}**`)); await V.espera(lento ? .55 : .24); } };
  let f = V.diz('Damos um a cada taça. Um, um e um.', 3.4); await V.espera(1); await volta(0, true); await f;
  f = V.diz('E voltamos a dar, até acabarem.', 3); await V.espera(.4); for (let v = 1; v < 4; v++) { await volta(v); await V.espera(.25); } await f;
  const l = V.letreiro('12 ÷ 3 = <b>4</b>', 'cima'); V.som('certo'); ts.forEach(t => P.vai(t, { esc: 1.07 }, 180).then(() => P.vai(t, { esc: 1 }, 220, 'mola')));
  await V.diz('Doze a dividir por três: quatro em cada taça.', 3.8);

  // 3 · fazer grupos de 4
  await V.corta(() => { mesa('#A9E5C1'); V.camara({ para: [0, 0, .05], cabe: [6.6, 4.3], az: -8, el: 46 }); ms = fila(12, 6, -.95); });
  V.camara({ az: 6 }, 9);
  await V.diz('Agora, caixas de quatro morangos.', 2.7);
  const cx = [], rc = [], l2 = V.letreiro('Quantas caixas?', 'cima');
  f = V.diz('Uma caixa, duas caixas, três caixas.', 4.2);
  for (let k = 0; k < 3; k++) { const c = poe(caixaM(), (k - 1) * 2.1, 0, .75); cx.push(c); P.nasce(c, 300); V.som('pousa'); await V.espera(.3); for (let j = 0; j < 4; j++) { const i = k * 4 + j; voa(ms[i], c.position.x + LUG[j][0], .12, .75 + LUG[j][1], i, 300); await V.espera(.13); } await V.espera(.2); rc.push(etiqueta(P, `**${k + 1}**`, new T.Vector3(c.position.x, 0, 1.8), { cls: 'forte' })); }
  await f; await l2.poe('12 ÷ 4 = <b>3</b>', 'certo'); await V.diz('Doze a dividir por quatro são três caixas.', 3.4);

  // 4 · a multiplicação ajuda
  await V.espera(.2); l2.sai(); rc.forEach(r => r.tira());
  cx.forEach(c => P.vai(c, { esc: .01 }, 300, 'entra').then(() => P.tira(c))); V.camara({ para: [0, 0, -.35], cabe: [6, 4.4], az: 0, el: 58 }, 1.6); V.som('voa');
  ms.forEach((m, i) => P.vai(m, { pos: [(i % 4 - 1.5) * .8, 0, -.85 + Math.floor(i / 4) * .85], salto: 1, esc: 1.35 }, 800 + Math.floor(i / 4) * 120));
  const l3 = V.letreiro('<b class="cx">3</b> × <b class="cx">4</b> = 12', 'cima');
  await V.diz('Três filas de quatro: três vezes quatro são doze.', 4);
  await l3.poe('3 × 4 = 12, por isso 12 ÷ 3 = <b>4</b>', 'plim'); await V.diz('A multiplicação ajuda-te a dividir.', 3);

  // 5 · o resto
  let extra;
  await V.corta(() => { mesa('#FFC2BC'); V.camara({ para: [0, 0, .1], cabe: [6.6, 4.3], az: 6, el: 42 }); ts = tacas(); ts.forEach(t => [0, 1, 2, 3].forEach(j => poe(morango(1.15), ...naTaca(t, j)))); });
  V.camara({ az: -6 }, 9);
  extra = poe(morango(1.35), 0, 0, -1.3); P.nasce(extra, 500, 300); V.som('pop', .3);
  await V.diz('E se forem treze morangos?', 2.6);
  f = V.diz('Este não chega para as três taças. Sobra!', 3.4); for (const x of [-2.1, 2.1, 0]) { await P.vai(extra, { pos: [x, 0, -1.1], salto: .5 }, 480); V.som('tic'); await V.espera(.15); } await f;
  etiqueta(P, '**resto**', extra, { cls: 'forte', dy: .85 }); const l4 = V.letreiro('13 ÷ 3 = 4, resto <b>1</b>'); V.som('certo'); P.vai(extra, { esc: 1.7 }, 400, 'mola');
  await V.diz('O que sobra chama-se resto.', 2.8);

  // 6 · pensa tu
  await V.corta(() => { mesa('#FFD08A'); V.camara({ para: [0, 0, .25], cabe: [6.3, 4.7], az: 0, el: 46 }); ts = tacas(.6); ms = fila(15, 5, -2.35, .72); });
  V.deriva(.8);
  await V.pensa('15 morangos em 3 taças. Quantos em cada uma?', { cls: 'baixo', s: 2.8, diz: 'Pensa tu. Quinze morangos, três taças. Quantos em cada uma?' });
  for (let i = 0; i < 15; i++) { voa(ms[i], ...naTaca(ts[i % 3], Math.floor(i / 3)), i, 300); await V.espera(.11); }
  await V.espera(.3); V.som('certo'); V.letreiro('15 ÷ 3 = <b>5</b>'); await V.diz('São cinco morangos em cada taça.', 2.8);

  // 7 · resumo
  let pp; await V.corta(async () => { V.estudio('#9DBDFF'); V.enfeites(['estrela', 'bola'], { c: '#DCE8FF' }); V.sol([0, 0, 0], 4); V.camara({ para: [-1.5, .95, 0], cabe: [5.6, 3.1], az: 0, el: 10 }); pp = await V.pip({ pos: [.35, 0, 0], az: -14 }); }); pp.festa();
  await V.resumo('Já sabes!', ['Dividir é fazer partes <b>iguais</b>.', '3 × 4 = 12 ajuda a fazer <b>12 ÷ 3</b>.', 'O que sobra é o <b>resto</b>.'], { diz: ['Dividir é fazer partes iguais.', 'A tabuada ajuda a dividir.', 'O que sobra é o resto.'] }); pp.acena(4); await V.espera(.5);
} };
