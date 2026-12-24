// Tempo ou clima? (7.º ano, Geografia)
import { T } from '../../app/tres/motor.js'; import { em, grupo, esfera, caixa, cilindro, cone, casa, arvore, nuvem } from '../../app/tres/pecas3.js';
import { letreiro as letra, vara, v3 } from '../../app/labs/pecas-quadro.js'; import { jorro } from '../../app/tres/jorro.js'; import { lim } from './pecas-c.js';

const S = Math.sin, C = Math.cos, PI = Math.PI;
// Lisboa, valores aproximados da lição
const TEMP = [12, 13, 15, 16, 18, 21, 23, 23, 22, 19, 15, 12], CHUVA = [100, 85, 55, 65, 55, 16, 4, 6, 33, 100, 127, 125], MESES = 'JFMAMJJASOND', H = 4.2, X = i => (i - 5.5) * .66, Y = t => t / 70 * H;

export default { ano: 7, disc: 'geo', poster: 2.8, async filme(P, V) {
  const FUNDO = '#6FCFC4';
  const sol = (r = .5) => { const g = grupo(esfera(r, '#FFC928', { emis: .45 })), raios = grupo(Array.from({ length: 10 }, (_, i) => { const a = i * PI / 5, m = em(caixa(r * .24, r * .6, r * .2, '#FFC928', { r: r * .09, emis: .45 }), S(a) * r * 1.6, C(a) * r * 1.6, 0); m.rotation.z = -a; return m; })); g.add(raios); P.cada((dt, t) => { raios.rotation.z = t * .2; }); return g; };
  const gota = () => grupo(esfera(.09, 'agua', { n: 10 }), em(cone(.087, .2, 'agua', { n: 10 }), 0, .02, 0));
  /** Uma terra pequena com casas e árvores. */
  const aldeia = () => { const g = grupo(em(cilindro(3.3, .5, '#A66A3F', { n: 64 }), 0, -.5, 0), em(cilindro(3.32, .14, '#7CCB5A', { n: 64 }), 0, -.1, 0)); [['coral', -1.4, .2], ['azul', .2, -.7], ['amarelo', 1.5, .4]].forEach(([t, x, z]) => g.add(em(casa(.7, { teto: t }), x, .03, z))); const arv = [[-2.5, -.6], [-.6, .9], [.7, 1.2], [2.4, -.8], [-1.3, -1.8], [1.4, -1.7]].map(([x, z], i) => { const a = em(arvore(.75, i % 3 ? 'bola' : 'pinheiro', '#2E9E57'), x, 0, z); g.add(a); return a; }); g.arv = arv; P.poe(g); return g; };
  const chuva = (taxa = 0) => jorro(P, { n: 180, r: .04, taxa, c: '#1489C2', nasce(p) { Object.assign(p, { x: -1.9 + Math.random() * 3.8, y: 2.55, z: -.6 + Math.random() * 1.2, vy: -3.6, vx: .3, vida: .68 }); }, escala: () => 1 });

  // 1 · título
  V.estudio(FUNDO, { y: -.52 }); V.sol([0, 0, 0], 5); V.camara({ para: [-3.85, 1.25, 0], cabe: [13, 7.3], az: 0, el: 14 });
  { const a = aldeia(), s = em(sol(.45), 2, 3, -.8), n = em(nuvem(1.1), -.2, 2.75, .2); a.scale.setScalar(.85); P.poe(s, n); P.nasce(a, 700); P.nasce(s, 600, 300); P.nasce(n, 600, 500); P.cada((dt, t) => { n.position.x = -.2 + .25 * S(t * .7); }); }
  V.titulo('Tempo ou clima?', 'Geografia'); V.camara({ az: 8 }, 4.4, 'linear'); await V.diz('Hoje chove. Vives então num sítio chuvoso?', 3.6);

  // 2 · estado do tempo
  let al, so, nv, nv2, gts;
  await V.corta(() => { V.estudio(FUNDO, { y: -.52 }); V.sol([0, 0, 0], 5); al = aldeia(); so = em(sol(.45), -2.2, 2.75, -.5); nv = em(nuvem(1.15), -7, 2.8, 0); nv2 = em(nuvem(.95), 7, 2.95, -.4); P.poe(so, nv, nv2); gts = chuva(0); V.camara({ para: [0, 1.25, 0], cabe: [8.6, 4.85], az: -6, el: 14 }); }); V.camara({ az: 8 }, 11, 'linear');
  const quando = V.letreiro('manhã: <b>sol</b>', 'meia'); const f2 = V.diz('O estado do tempo é a atmosfera num lugar e num momento.', 4.6);
  await V.espera(1.4); V.som('vento'); P.vai(nv, { pos: [-.8, 2.75, 0] }, 1400); P.vai(nv2, { pos: [1, 2.95, -.4] }, 1400); P.vai(so, { pos: [-2.9, 2.85, -1] }, 1400); await V.espera(1); gts.taxa = 110; quando.poe('tarde: <b>chuva</b>'); V.som('agua'); await f2;
  const f3 = V.diz('Muda em poucas horas ou dias.', 3.2); await V.espera(1.7); gts.taxa = 0; V.som('vento'); quando.poe('noite: <b>vento</b>'); P.vai(nv, { pos: [3.4, 2.9, 0] }, 1600); P.vai(nv2, { pos: [6.5, 3, -.4] }, 1600); { const t0 = V.t; P.cada(() => { al.arv.forEach((a, i) => { a.rotation.z = -.2 - .09 * S((V.t - t0) * 7 + i); }); }); } await f3;

  // 3 · clima: trinta anos
  let tiles;
  await V.corta(() => {
    V.estudio(FUNDO, { y: -.9 }); V.sol([0, 1.5, 0], 5); tiles = Array.from({ length: 30 }, (_, i) => { const g = grupo(caixa(.82, .82, .16, 'branco', { r: .09 })), q = (i * 7) % 5; if (q < 2) g.add(em(esfera(.19, '#FFC928', { emis: .4, esc: [1, 1, .5] }), 0, 0, .1)); else if (q < 4) g.add(em(nuvem(.34, '#AEB9C9'), 0, 0, .14)); else g.add(em(grupo(gota()), 0, -.08, .16, { esc: 1.9 })); em(g, (i % 10 - 4.5) * .93, 2.5 - (i / 10 | 0) * .93, 0); g.visible = false; P.poe(g); return g; });
    V.camara({ para: [0, 1.35, 0], cabe: [10.4, 5.85], az: 0, el: 6 });
  }); V.camara({ az: 6 }, 9, 'linear');
  const anos = V.letreiro('<b>1</b> ano', 'meia cima'), f4 = V.diz('O clima é o tempo habitual, visto em pelo menos trinta anos.', 5.2);
  for (let i = 0; i < 30; i++) { tiles[i].visible = true; P.nasce(tiles[i], 300); if (i) anos.e.innerHTML = `<b>${i + 1}</b> anos`; if (i % 2 === 0) V.som('tic', 0, .5); await V.espera(.11); } V.som('certo'); await f4;
  const res = V.letreiro('O verão no Porto é <b>pouco chuvoso</b>', 'meia'); await V.diz('Por exemplo: o verão no Porto é pouco chuvoso.', 3.4); res.sai();

  // 4 · o gráfico constrói-se
  let barras, pontos, traco, sois, rot = [];
  const quadro = () => {
    V.estudio(FUNDO, { y: -1.25 }); P.cena.fog = null; V.sol([0, 2, 0], 6, [-.3, .6, 1]);
    P.poe(em(caixa(10.5, 5.85, .25, 'branco', { r: .16 }), 0, 1.9, -.5), em(caixa(1.2, .35, 1, '#0B746C', { r: .12 }), -3.4, -1.1, -.45), em(caixa(1.2, .35, 1, '#0B746C', { r: .12 }), 3.4, -1.1, -.45));
    for (const t of [0, 20, 40, 60]) P.poe(vara('#C9D6E6', .012).liga(v3(-4.1, Y(t), -.3), v3(4.1, Y(t), -.3)), em(letra(String(t), { h: .4, cor: '#B8323C' }), -4.55, Y(t), 0), em(letra(String(t * 2), { h: .4, cor: '#1E4FBF' }), 4.6, Y(t), 0));
    P.poe(vara('#B8323C', .03).liga(v3(-4.1, 0, 0), v3(-4.1, H, 0)), vara('#1E4FBF', .03).liga(v3(4.1, 0, 0), v3(4.1, H, 0)), em(letra('°C', { h: .46, cor: '#B8323C' }), -4.55, H + .42, 0), em(letra('mm', { h: .46, cor: '#1E4FBF' }), 4.6, H + .42, 0));
    [...MESES].forEach((m, i) => P.poe(em(letra(m, { h: .42 }), X(i), -.34, 0)));
    barras = CHUVA.map((p, i) => { const b = caixa(.46, 1, .34, '#3D7BFF', { r: .05 }); b.material = P.mat('#3D7BFF'); b.visible = false; P.poe(b); b.poe = k => { const a = Math.max(.02, Y(p / 2) * k); b.visible = k > 0; b.scale.y = a; b.position.set(X(i), a / 2, 0); }; return b; });
    pontos = TEMP.map((t, i) => { const s = em(esfera(.11, '#E5303F', { n: 16 }), X(i), Y(t), .32); s.visible = false; s.castShadow = false; P.poe(s); return s; }); traco = Array.from({ length: 11 }, () => { const v = vara('#E5303F', .05); v.visible = false; v.traverse(o => { o.castShadow = false; }); P.poe(v); return v; });
  };
  const enche = ms => P.anima(ms, k => barras.forEach((b, i) => b.poe(lim(k * 2.2 - i * .1))), 'linear');
  const risca = ms => P.anima(ms, k => { const u = k * 11; pontos.forEach((s, i) => { s.visible = k > 0 && u >= i; }); traco.forEach((v, i) => { const q = lim(u - i); v.visible = q > 0; if (q > 0) { const a = v3(X(i), Y(TEMP[i]), .32), b = v3(X(i + 1), Y(TEMP[i + 1]), .32); v.liga(a, a.clone().lerp(b, q)); } }); }, 'linear');
  const secos = () => { sois = [5, 6, 7, 8].map((i, j) => { barras[i].material = P.mat('#FF9F1C'); const s = em(sol(.11), X(i), -.76, .05); P.poe(s); P.nasce(s, 400, j * 120); return s; }); V.som('certo'); };
  const vista = () => V.camara({ para: [0, 1.95, 0], cabe: [11.4, 6.4], az: 0, el: 4 });
  await V.corta(() => { quadro(); vista(); });
  let l = V.letreiro('<b>Lisboa</b>: valores aproximados', 'meia cima'); await V.diz('O gráfico termopluviométrico resume um clima, mês a mês.', 4.2);
  l.poe('barras: <b style="color:#1E4FBF">precipitação</b>'); const f6 = V.diz('As barras são a precipitação, em milímetros.', 3.8); for (let i = 0; i < 12; i++) V.som('nota:' + i, .2 + i * .17, .7); await enche(2800); await f6;
  l.poe('linha: <b style="color:#B8323C">temperatura</b>'); const f7 = V.diz('A linha é a temperatura, em graus Celsius.', 3.8); V.som('sobe'); await risca(2600); await f7;
  l.poe('23 − 12 = <b>11 °C</b>'); P.anima(3000, k => { for (const i of [0, 6]) pontos[i].scale.setScalar(1 + 1.2 * Math.abs(S(k * PI * 3))); }, 'linear'); V.som('pop', .2); await V.diz('Do mês mais frio ao mais quente vão onze graus: é a amplitude térmica.', 5);

  // 5 · meses secos
  l.poe('julho: <b>4 mm</b> e <b>23 °C</b>', 'sino'); const jul = v3(X(6), 0, .4); P.anima(1500, k => { barras.forEach((b, i) => { b.scale.x = i === 6 ? 1 + .35 * S(k * PI) : 1; }); pontos[6].scale.setScalar(1 + 1.4 * S(k * PI)); }, 'linear');
  const r4 = P.rotulo('4 mm', v3(X(6), .45, .4)), r46 = P.rotulo('2 × 23 = 46', v3(X(6), Y(23) + .5, .4), { cls: 'forte' }); await V.diz('Em julho há quatro milímetros de chuva e vinte e três graus.', 4.2);
  l.poe('seco: <b>P &lt; 2 × T</b>'); await V.diz('É um mês seco: a chuva é menor do que o dobro da temperatura.', 4.4);
  r4.tira(); r46.tira(); secos(); l.poe('<b>4 meses secos</b>: junho a setembro'); await V.diz('Em Lisboa, são secos os meses de junho a setembro.', 3.8);

  // 6 · pensar
  let rm;
  await V.corta(() => { quadro(); enche(1); risca(1); barras.forEach((b, i) => b.poe(1)); V.camara({ para: [0, .7, 0], cabe: [15.2, 8.55], az: 0, el: 4 }); rm = P.rotulo('maio: 55 mm e 18 °C', v3(X(4), Y(55 / 2) + 1.05, .4), { cls: 'forte' }); });
  P.cada(() => { barras[4].scale.x = 1 + .12 * S(V.t * 6); });
  await V.pensa('Maio, com 55 mm e 18 °C, é um mês seco?', { cls: 'baixo', diz: 'Pensa tu. Maio tem cinquenta e cinco milímetros e dezoito graus.' });
  V.som('certo'); rm.tira(); const lr = V.letreiro('Não: 55 é <b>maior</b> do que 36', 'meia'); await V.diz('Não é: cinquenta e cinco é maior do que trinta e seis.', 4.2); lr.sai();

  // 7 · resumo
  await V.corta(() => { V.estudio(FUNDO, { y: -.52 }); V.sol([0, 0, 0], 5); const a = aldeia(), q = em(sol(.45), 1.7, 3, -.8), n = em(nuvem(1), -.9, 2.8, .2); a.scale.setScalar(.8); P.poe(q, n); P.cada((dt, t) => { n.position.x = -.9 + .25 * S(t * .7); }); V.camara({ para: [-4.6, 1.3, 0], cabe: [13.8, 7.76], az: -8, el: 14 }); }); V.camara({ az: 6 }, 12, 'linear');
  await V.resumo('Em resumo', ['O <b>tempo</b> muda; o <b>clima</b> é o habitual.', '<b>Barras</b>: chuva. <b>Linha</b>: temperatura.', 'Mês seco: <b>P &lt; 2 × T</b>.'], { diz: ['O estado do tempo muda, o clima é o habitual.', 'As barras mostram a chuva, a linha a temperatura.', 'Mês seco: chuva menor que o dobro da temperatura.'] });
} };
