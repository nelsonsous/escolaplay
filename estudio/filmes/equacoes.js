// Equações: a balança e os dois princípios de equivalência (7.º ano)
import { em, grupo, caixa, esfera, cilindro, torno, tubo, texto } from '../../app/tres/pecas3.js'; import { cartao, azul } from './pecas-a.js';

const BR = 2.45, AL = 3.4, PEND = 2.15;
/** Balança de pratos. inclina(d): d = peso da direita menos o da esquerda. */
function balanca(P) {
  const eixo = em(grupo(caixa(BR * 2 + .2, .2, .26, 'amarelo', { r: .09 }), esfera(.24, 'amarelo'), [-BR, BR].map(x => em(esfera(.15, 'amarelo'), x, 0, 0))), 0, AL, 0), pe = torno([[0, 0], [1.05, 0], [1.05, .14], [.5, .3], [.2, .5], [.14, 1], [.12, AL - .1], [0, AL - .05]], 'azule');
  const pratos = [-1, 1].map(l => { const p = grupo(torno([[0, 0], [1.05, .02], [1.3, .15], [1.36, .19], [1.3, .22], [1, .1], [0, .08]], 'cinza', { metal: .5, rug: .3 }), [0, 1, 2].map(i => { const a = i * 2.094 + .52; return tubo([[Math.cos(a) * 1.3, .19, Math.sin(a) * 1.3], [0, PEND, 0]], .018, 'cinzae'); })); p.l = l; return P.poe(p); });
  P.poe(pe, eixo); let alvo = 0, ang = 0, vel = 0;
  const poe = () => { eixo.rotation.z = -ang; for (const p of pratos) p.position.set(Math.cos(ang) * BR * p.l, AL - Math.sin(ang) * BR * p.l - PEND, 0); }; poe();
  P.cada(dt => { vel += ((alvo - ang) * 34 - vel * 4.6) * dt; ang += vel * dt; poe(); });
  return { pratos, inclina(d) { alvo = Math.max(-1, Math.min(1, d / 5)) * .2; } };
}
const caixaX = () => grupo(em(caixa(.8, .8, .8, 'violeta', { r: .1 }), 0, .4, 0), em(texto('x', .78, 'branco', { a: .05 }), 0, .18, .41));
const peso = () => grupo(cilindro(.225, .45, 'laranja', { bis: .05 }), em(texto('1', .52, 'tinta', { a: .04 }), 0, .045, .23));

/** nx caixas e n pesos de 1 num prato, arrumados (três caixas fazem uma pirâmide). Devolve { cx, ps }. */
function carga(P, B, lado, nx, n, porFila = 4) {
  const prato = B.pratos[lado], cx = [], ps = [];
  const lx = Math.min(nx, 2) * .83, col = nx ? 1 : porFila, lp = n ? Math.min(col, n) * .48 : 0, x0 = -(lx + lp + (lx && lp ? .06 : 0)) / 2;
  for (let i = 0; i < nx; i++) { const o = em(caixaX(), x0 + .415 + (i < 2 ? i * .83 : .415), .1 + (i < 2 ? 0 : .81), 0); prato.add(o); cx.push(o); }
  for (let i = 0; i < n; i++) { const o = em(peso(), x0 + lx + (lx ? .06 : 0) + .24 + (i % col) * .48, .1 + Math.floor(i / col) * .46, 0); prato.add(o); ps.push(o); }
  return { cx, ps };
}

export default { ano: 7, disc: 'mat', poster: 2.8, async filme(P, V) {
  const sala = (c = '#5C78E8') => { V.estudio(c); V.enfeites(['mais', 'anel', 'vezes', 'x', '='], { c: '#9FB2FF', z: -7 }); V.sol([0, 1.5, 0], 5); };
  const lado = { para: [2.13, 1.85, 0], cabe: [12.4, 7], az: 0, el: 8 };
  const tira = (B, l, o, d = 0) => { const w = o.getWorldPosition(new P.T.Vector3()); P.cena.attach(o); V.som('voa', d); return V.espera(d).then(() => P.vai(o, { pos: [w.x + B.pratos[l].l * .4, w.y + 4.2, w.z + .5], esc: .5 }, 700, 'entra')).then(() => P.tira(o)); };
  // o quadro onde a escrita cresce, linha a linha
  let q, linhas; const x = '<i>x</i>', quadro = () => { linhas = []; q = cartao(V, '', { l: 360, d: 36 }); q.e.style.cssText += 'font-size:41px;line-height:1.6;min-height:70px'; };
  const escreve = (t, s = 'pop') => { linhas.push(t); return q.poe(linhas.map((l, i) => `<div style="white-space:nowrap${i < linhas.length - 1 ? ';opacity:.5' : ''}">${l}</div>`).join(''), s); };

  // 1 · título
  sala(); V.camara({ para: [-4.3, 2, 0], cabe: [15, 8.4], az: -10, el: 9 }); let B = balanca(P); carga(P, B, 0, 1, 2); carga(P, B, 1, 0, 6, 3); B.inclina(0); P.nasce(B.pratos[0], 600, 200); P.nasce(B.pratos[1], 600, 350); V.camara({ az: 4 }, 4.6, 'linear');
  V.titulo('Equações: descobrir o x', 'Matemática', 'claro'); await V.diz('Uma equação é como uma balança em equilíbrio.', 3.8);

  // 2 · o problema
  let e, d;
  await V.corta(() => { sala(); V.camara(lado); B = balanca(P); e = carga(P, B, 0, 2, 3, 1); d = carga(P, B, 1, 0, 11); [...e.cx, ...e.ps, ...d.ps].forEach((o, i) => { o.visible = false; o.userData.i = i; }); }); V.deriva(.35);
  const poeem = async (os, passo = .1) => { for (const o of os) { o.visible = true; const y = o.position.y; o.position.y = y + .9; P.vai(o, { pos: [o.position.x, y, o.position.z] }, 260, 'entra'); V.som('pousa', .2, .7); await V.espera(passo); } };
  let f = V.diz('Num prato, duas caixas iguais e três pesos de um.', 3.6); await V.espera(.3); await poeem(e.cx, .35); await V.espera(.3); await poeem(e.ps, .2); B.inclina(-4); await f;
  f = V.diz('No outro, onze pesos. Fica equilibrada.', 3.2); await poeem(d.ps, .13); B.inclina(0); await f;
  f = V.diz('Chamamos xis ao peso de cada caixa: é a incógnita.', 3.9); await V.espera(.4); quadro(); q.poe(`caixa = ${azul(x)}`, null); e.cx.forEach(o => P.anima(420, k => { o.position.y = .1 + .28 * Math.sin(Math.PI * k); }, 'linear')); V.som('plim'); await f;
  f = V.diz('Em símbolos: dois xis mais três é igual a onze.', 3.7); await V.espera(.7); escreve(`2${x} + 3 = 11`, 'certo'); await f;

  // 3 · só de um lado não
  f = V.diz('Tirar só de um lado desfaz o equilíbrio.', 3.3); await V.espera(.6); const um = e.ps[2], onde = um.position.clone(); um.position.y += .9; um.position.z = .9; V.som('sobe'); B.inclina(1.6); await V.espera(1.5); um.position.copy(onde); B.inclina(0); V.som('pousa'); await f;

  // 4 · subtrair 3 aos dois membros
  f = V.diz('Mas se tirares três de cada lado, continua equilibrada.', 4.1); await V.espera(1); e.ps.forEach((o, i) => tira(B, 0, o, i * .12)); d.ps.slice(8).forEach((o, i) => tira(B, 1, o, i * .12)); await escreve(`2${x} + 3 ${azul('− 3')} = 11 ${azul('− 3')}`); await f;
  e.cx.forEach((o, i) => P.vai(o, { pos: [i ? .43 : -.43, .1, 0] }, 420)); await escreve(`2${x} = 8`, 'certo'); await V.espera(.7);

  // 5 · dividir os dois membros por 2
  f = V.diz('Agora dividimos os dois lados por dois.', 3); await V.espera(.9);
  tira(B, 0, e.cx[1]); d.ps.slice(4, 8).forEach((o, i) => tira(B, 1, o, i * .1)); await escreve(`2${x} ${azul(': 2')} = 8 ${azul(': 2')}`); await f;
  P.vai(e.cx[0], { pos: [0, .1, 0] }, 420); escreve(`${x} = ${azul('4')}`, 'certo'); await V.diz('Cada caixa pesa quatro. A solução é quatro.', 3.8);

  // 6 · verificar
  await V.corta(() => { sala('#1F8F86'); V.camara(lado); B = balanca(P); e = carga(P, B, 0, 2, 3, 1); d = carga(P, B, 1, 0, 11); quadro(); q.poe(`2${x} + 3 = 11`, null); linhas = [`2${x} + 3 = 11`]; }); V.deriva(-.35);
  f = V.diz('Verificamos: no lugar de cada xis pomos quatro.', 3.8); await V.espera(1); e.cx.forEach((o, i) => { P.vai(o, { esc: .01 }, 300, 'entra').then(() => P.tira(o)); });
  await V.espera(.35); e.ps.forEach((o, j) => P.vai(o, { pos: [.72, o.position.y, 0] }, 300)); const nv = []; for (let k = 0; k < 8; k++) { const o = em(peso(), -.72 + Math.floor(k / 4) * .48, .1 + (k % 4) * .46, 0); B.pratos[0].add(o); nv.push(o); P.nasce(o, 250, k * 90); V.som('nota:' + k, k * .09); } escreve(`2 × ${azul('4')} + 3 = 11`); await f;
  escreve(`11 = 11 ✓`, 'certo'); await V.diz('Onze é igual a onze. Está certo!', 2.8);

  // 7 · pensa tu
  await V.corta(() => { sala('#7C5CE0'); V.camara({ para: [0, 1.35, 0], cabe: [11.6, 6.8], az: 0, el: 8 }); B = balanca(P); e = carga(P, B, 0, 3, 1, 1); d = carga(P, B, 1, 0, 10); }); V.deriva(.35);
  await V.pensa('3<i>x</i> + 1 = 10. Quanto vale <i>x</i>?', { cls: 'baixo', s: 2.8, diz: 'Pensa tu. Três xis mais um é igual a dez. Quanto vale xis?' });
  await V.camara(lado, .8); quadro(); escreve(`3${x} + 1 = 10`);
  f = V.diz('Tiramos um de cada lado: três xis é igual a nove.', 3.8); await V.espera(.6); tira(B, 0, e.ps[0]); tira(B, 1, d.ps[9]); d.ps.slice(0, 9).forEach((o, i) => P.vai(o, { pos: [(i % 3 - 1) * .48, .1 + Math.floor(i / 3) * .46, 0] }, 420)); e.cx.forEach((o, i) => P.vai(o, { pos: [(i - 1) * .83, .1, 0] }, 420)); escreve(`3${x} = 9`); await f;
  f = V.diz('Dividimos por três: xis é igual a três.', 3.2); await V.espera(.7); [e.cx[0], e.cx[2]].forEach((o, i) => tira(B, 0, o, i * .1)); d.ps.slice(3, 9).forEach((o, i) => tira(B, 1, o, i * .08)); escreve(`${x} = ${azul('3')}`, 'certo'); await f;

  // 8 · resumo
  await V.corta(() => { sala('#2C3566'); V.camara({ para: [0, 1.1, 0], cabe: [11.2, 6.3], az: 0, el: 12 }); const g = grupo(em(caixaX(), -1.05, 0, 0), [.3, .56].map(y => em(caixa(.44, .11, .11, 'branco', { r: .05 }), -.2, y, .2)), [0, 1, 2, 3].map(i => em(peso(), .5 + (i % 2) * .48, Math.floor(i / 2) * .46, 0))); em(g, 3.45, .55, 0, { esc: 1.05 }); P.poe(em(cilindro(1.6, .55, 'amarelo', { bis: .12, n: 64 }), 3.4, 0, 0), g); P.cada((dt, t) => { g.rotation.y = .16 * Math.sin(t * .6); }); });
  await V.resumo('<span style="color:#fff">Em resumo</span>', ['Faz a <b>mesma operação</b> nos dois membros.', 'Isola o <b>x</b>: primeiro desfaz a soma, depois a multiplicação.', '<b>Verifica</b>: substitui o valor na equação.'], { diz: ['Faz a mesma operação nos dois membros.', 'Para isolar o xis, desfaz a soma e depois a multiplicação.', 'Verifica: substitui o valor na equação inicial.'] }); await V.espera(.6);
} };
