// Proporcionalidade direta (7.º ano, Matemática): o sumo de laranja, a constante, a reta pela origem e o táxi que não é.
import { T } from '../../app/tres/motor.js'; import { em, grupo, esfera, cilindro, caixa, vidro, mat } from '../../app/tres/pecas3.js';

const laranja = (r = .21) => grupo(em(esfera(r, '#FF9416', { rug: .55 }), 0, r, 0), em(cilindro(r * .09, r * .2, 'madeirae'), 0, r * 1.92, 0), em(esfera(r * .3, 'verde', { esc: [1.3, .25, .7] }), r * .32, r * 2.02, 0));
const copo = () => grupo(em(cilindro(.19, .5, '#FFB21E', { r2: .235, rug: .2 }), 0, .03, 0), cilindro(.215, .7, vidro('gelo', .2), { r2: .275 }), em(cilindro(.028, .82, 'coral'), .06, .12, 0, { rot: [0, 0, -16] }), em(cilindro(.236, .035, '#FFD15C', { r2: .236 }), 0, .52, 0));
const F = 'font-family:var(--titulo);font-weight:800';

export default { ano: 7, disc: 'mat', poster: 3, async filme(P, V) {
  const estudio = () => { V.estudio('#5C78E8', { perto: 16, longe: 36 }); V.sol([0, 0, 0], 8); };
  /** Uma fila: um copo e as suas três laranjas, centrada em (x, z). */
  const fila = (x, z, e = 1) => { const c = copo(); c.position.set(x - .52 * e, 0, z); c.scale.setScalar(e); const l = Array.from({ length: 3 }, (_, i) => { const o = laranja(.175); o.position.set(x + (-.07 + i * .37) * e, 0, z); o.scale.setScalar(e); return o; }); P.poe(c, ...l); return { c, l }; };
  const cartao = (h, l, t, extra = '') => { const e = V.html(h, 'v v-cartao'); e.style.cssText += `left:${l}px;top:${t}px;${extra}`; V.entra(e, 420); V.som('pop'); return e; };

  // 1 · título
  estudio(); V.camara({ para: [-1.55, .5, 0], cabe: [8, 4.5], az: 8, el: 24 }); V.deriva(-1);
  [0, 1, 2].forEach(k => { const f = fila(.9 + (k % 2) * .25, -1.2 + k * 1.15); P.nasce(f.c, 500, k * 150); f.l.forEach((o, i) => P.nasce(o, 420, k * 150 + 120 + i * 90)); });
  V.titulo('Proporcionalidade direta', 'Matemática'); await V.diz('Há grandezas que crescem ao mesmo ritmo. Há um número que o mostra.', 4.6);

  // 2 · o sumo e a tabela
  const CX = [430, 660, 890, 1120], X = CX.map(p => (p - 640) / 100);
  await V.corta(() => { estudio(); V.camara({ para: [0, .02, -.3], cabe: [12.8, 7.2], az: 0, el: 46 }); });
  const coluna = async (n, ms = 130) => { for (let k = 0; k < n + 1; k++) { const f = fila(X[n] + .02, -2.1 + k * .95, 1.22); P.nasce(f.c, 300); V.som('pop', 0, .6); f.l.forEach((o, i) => { const y = o.position.y; o.position.y = y + 1.6; P.vai(o, { pos: [o.position.x, y, o.position.z] }, 360 + i * 70, 'entra'); }); await V.espera(ms / 1000); } };
  const tab = V.html('', 'v'); tab.style.cssText += 'left:0;top:0;width:1280px;height:720px';
  const cel = (txt, x, y, w = 190, cor = '#17324D', fundo = '#fff', tam = 56) => { const e = V.html(txt, 'v', tab); e.style.cssText += `left:${x - w / 2}px;top:${y}px;width:${w}px;height:74px;line-height:74px;border-radius:20px;background:${fundo};color:${cor};text-align:center;${F};font-size:${tam}px;box-shadow:0 14px 30px -18px rgba(10,20,60,.6)`; V.entra(e, 380); V.som('tic'); return e; };
  V.html('', 'v', tab); cel('copos (<i>x</i>)', 170, 466, 270, '#fff', '#2459E8', 38); cel('laranjas (<i>y</i>)', 170, 548, 270, '#fff', '#2459E8', 38);
  const f1 = V.diz('Para cada copo de sumo, espremes três laranjas.', 3.6); await V.espera(.5); await coluna(0); cel('1', CX[0], 466); await V.espera(.5); cel('3', CX[0], 548); await f1;
  const f2 = V.diz('Dois copos pedem seis laranjas. Três pedem nove. Quatro pedem doze.', 5.4);
  for (let n = 1; n < 4; n++) { await coluna(n); cel(String(n + 1), CX[n], 466); await V.espera(.25); cel(String(3 * n + 3), CX[n], 548); await V.espera(.75); } await f2;

  // 3 · o quociente
  cel('<i>y</i> : <i>x</i>', 170, 630, 270, '#fff', '#17324D', 46);
  const f3 = V.diz('Divide as laranjas pelos copos, coluna a coluna: dá sempre três.', 4.8); await V.espera(.9);
  for (let n = 0; n < 4; n++) { cel('3', CX[n], 630, 190, '#fff', '#E8730C'); V.som('nota:' + n * 2); await V.espera(.6); } await f3;
  const lk = V.letreiro('<i style="color:inherit"><b>k</b></i> = <b>3</b>, por isso <i style="color:inherit"><b>y</b> = 3<b>x</b></i>', 'cima'); V.som('certo'); await V.diz('É a constante de proporcionalidade, k: três laranjas por cada copo.', 5);

  // 4 · o gráfico
  let G; const grafico = ({ sx, sy, ymax, ux, uy, passoY }) => {
    const O = new T.Vector3(-5.1, .55, 0), pt = (x, y, z = .16) => new T.Vector3(O.x + x * sx, O.y + y * sy, z), H = ymax * sy;
    P.poe(em(caixa(7.4, H + 1.5, .25, 'branco', { r: .16 }), O.x + 2.85, O.y + H / 2, -.13));
    const barra = (a, b, r, c) => { const m = cilindro(r, 1, c, { bis: 0 }), d = b.clone().sub(a); m.position.copy(a); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()); m.scale.y = d.length(); P.poe(m); return m; };
    for (let i = 1; i <= 5; i++) barra(pt(i, 0, .02), pt(i, ymax, .02), .009, '#C8D6F5'); for (let j = passoY; j <= ymax; j += passoY) barra(pt(0, j, .02), pt(5.2, j, .02), .009, '#C8D6F5');
    barra(pt(-.1, 0), pt(5.3, 0), .035, 'tinta'); barra(pt(0, -passoY * .25), pt(0, ymax + passoY * .3), .035, 'tinta');
    const num = (t, x, y) => P.rotulo(t, pt(x, y), { cls: 'peq' });
    for (let i = 1; i <= 4; i++) num(String(i), i, -ymax * .075); for (let j = passoY; j <= ymax; j += passoY) num(String(j), -.34, j);
    P.rotulo(`**${ux}**`, pt(4.8, -ymax * .075), { cls: 'peq' }); P.rotulo(`**${uy}**`, pt(.85, ymax + passoY * .2), { cls: 'peq' });
    return { pt, barra };
  };
  const reta = async (a, b, c, ms = 1100) => { const m = G.barra(a, b, .055, c), l = m.scale.y; V.som('sobe'); await P.anima(ms, k => { m.scale.y = Math.max(.001, l * k); }); };
  const ponto = (x, y, c) => { const e = esfera(.17, c); e.position.copy(G.pt(x, y, .24)); P.poe(e); P.nasce(e, 420); V.som('nota:' + x * 2); return e; };
  await V.corta(() => { estudio(); V.camara({ para: [0, 2.95, 0], cabe: [12.8, 7.2], az: 0, el: 2 }); G = grafico({ sx: 1.15, sy: .34, ymax: 13, ux: 'copos', uy: 'laranjas', passoY: 3 }); });
  const par = cartao('', 800, 90, `width:420px;${F};font-size:44px;line-height:1.6;text-align:center`); par.innerHTML = '<span style="font-size:36px">(copos, laranjas)</span>';
  const f4 = V.diz('No referencial, cada coluna da tabela é um ponto.', 3.8); for (let n = 1; n <= 4; n++) { await V.espera(.55); ponto(n, 3 * n, 'laranja'); par.insertAdjacentHTML('beforeend', `<br><span style="color:#2459E8">(${n}, ${3 * n})</span>`); } await f4;
  const f5 = V.diz('Os pontos alinham-se numa reta que passa na origem.', 3.8); await V.espera(.4); await reta(G.pt(0, 0, .2), G.pt(4.33, 13, .2), 'coral'); await f5;
  const o0 = esfera(.2, 'verde'); o0.position.copy(G.pt(0, 0, .26)); P.poe(o0); P.nasce(o0); P.rotulo('**(0, 0)**', G.pt(.75, 1.1, .3), { cls: 'forte' }); V.som('certo');
  await V.diz('Faz sentido: zero copos, zero laranjas.', 3);

  // 5 · o táxi
  let tabT; const linhaT = (a, b, c, cab) => `<div style="display:grid;grid-template-columns:110px 110px 190px;gap:8px;margin-top:8px;${F};font-size:${cab ? 34 : 46}px;text-align:center;color:${cab ? '#2459E8' : '#17324D'}"><span>${a}</span><span>${b}</span><span style="background:${cab ? 'none' : '#FFE6E5'};border-radius:14px;color:${cab ? '#2459E8' : '#C62B3B'}">${c}</span></div>`;
  await V.corta(() => { estudio(); V.camara({ para: [0, 2.95, 0], cabe: [12.8, 7.2], az: 0, el: 2 }); G = grafico({ sx: 1.15, sy: .34, ymax: 13, ux: 'km', uy: 'euros', passoY: 3 }); });
  const taxi = grupo(em(caixa(1.5, .42, .8, '#FFC81E', { r: .14 }), 0, .4, 0), em(caixa(.8, .36, .72, '#FFC81E', { r: .14 }), -.08, .74, 0), em(caixa(.3, .22, .74, '#BFE4FF'), .13, .74, 0), em(caixa(.3, .22, .74, '#BFE4FF'), -.27, .74, 0), em(caixa(.34, .16, .2, 'tinta'), -.08, 1.0, 0), [-.45, .45].flatMap(x => [-.4, .4].map(z => em(cilindro(.2, .12, 'preto'), x, .2, z - .06 * Math.sign(z), { rot: [90, 0, 0] }))));
  taxi.position.set(9, .1, 1); P.poe(taxi); P.vai(taxi, { pos: [3.7, .1, 1] }, 1300, 'sai'); V.som('passa');
  const f6 = V.diz('Agora um táxi: três euros à partida, mais dois euros por quilómetro.', 4.8);
  await V.espera(1); ponto(0, 3, 'violeta'); P.rotulo('**3 € à partida**', G.pt(1.45, 1.6, .3), { cls: 'forte' }); await f6;
  tabT = cartao(linhaT('km', 'euros', 'euros : km', true), 780, 60);
  const f7 = V.diz('O preço cresce, mas o quociente muda: cinco, três vírgula cinco, dois vírgula setenta e cinco.', 6.8);
  await V.espera(1.6); for (const [x, y, q] of [[1, 5, '5'], [2, 7, '3,5'], [4, 11, '2,75']]) { ponto(x, y, 'violeta'); tabT.insertAdjacentHTML('beforeend', linhaT(x, y, q)); await V.espera(1.25); } await f7;
  const f8 = V.diz('E a reta não passa na origem. Crescer não chega para ser proporcional.', 5); await reta(G.pt(0, 3, .2), G.pt(4.8, 12.6, .2), 'violeta');
  const o1 = esfera(.17, 'cinza'); o1.position.copy(G.pt(0, 0, .3)); P.poe(o1); P.nasce(o1); V.som('clique'); P.vai(taxi, { pos: [10, .1, 1] }, 700, 'entra'); V.som('voa'); cartao('não é<br>proporcionalidade direta', 815, 430, `${F};font-size:36px;line-height:1.2;text-align:center;color:#C62B3B;width:390px`); await f8;

  // 6 · pensar
  const sete = [];
  await V.corta(() => { estudio(); V.camara({ para: [0, .2, 0], cabe: [9.8, 5.5], az: 0, el: 42 }); for (let i = 0; i < 7; i++) { const c = copo(); c.position.set((i - 3) * 1.25, 0, .8); c.scale.setScalar(1.3); P.poe(c); P.nasce(c, 380, i * 80); sete.push(c); V.som('nota:' + i, i * .08, .6); } });
  await V.pensa('Para sete copos, quantas laranjas precisas?', { cls: 'baixo' });
  const l3 = V.letreiro('<i style="color:inherit"><b>y</b> = 3 × 7 = <b>21</b></i>', 'cima'); V.som('certo'); const f9 = V.diz('Três vezes sete: são vinte e uma laranjas.', 3.6);
  for (let i = 0; i < 7; i++) { for (let j = 0; j < 3; j++) { const o = laranja(.25); o.position.set((i - 3) * 1.25, 2.4, .05 - j * .65); P.poe(o); P.vai(o, { pos: [o.position.x, 0, o.position.z] }, 420 + j * 80, 'entra'); } V.som('pousa', .35, .6); await V.espera(.18); } await f9;

  // 7 · resumo
  await V.corta(() => { estudio(); V.camara({ para: [-2.6, .75, 0], cabe: [9, 5.06], az: -6, el: 24 }); V.deriva(1.2); [0, 1, 2].forEach(k => fila(.5 - (k % 2) * .2, -1.1 + k * 1.1)); });
  await V.resumo('<span style="color:#fff">Em resumo</span>', ['O quociente <b>y : x</b> é sempre igual: é o <b>k</b>.', 'Escreve-se <b>y = kx</b>.', 'O gráfico é uma reta que passa na <b>origem</b>.'], { diz: ['O quociente entre y e x é sempre igual: é a constante k.', 'Escreve-se y igual a k vezes x.', 'O gráfico é uma reta que passa na origem.'] }); await V.espera(.6);
} };
