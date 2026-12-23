// Ontem, hoje, amanhã: o verbo diz quando (3.º ano, Português)
import { em, grupo, esfera, cilindro, cone, toro, capsula, forma } from '../../app/tres/pecas3.js'; import { jorro } from '../../app/tres/jorro.js';
const X = [-6, 0, 6], COR = ['#B93A00', '#137A48', '#6B3FE0'], QUANDO = ['ontem', 'hoje', 'amanhã'], TEMPO = ['pretérito perfeito', 'presente', 'futuro'];
const fim = (i, s) => `<span style="color:${COR[i]};text-decoration:underline;text-decoration-thickness:.09em;text-underline-offset:.14em">${s}</span>`;

const semente = (r = .12) => grupo(esfera(r, '#8A5A32', { esc: [.8, 1.15, .8] }), em(esfera(r * .3, '#E9C9A0'), -r * .25, r * .5, r * .6));
const monte = () => grupo(em(esfera(.62, '#8A5A32', { esc: [1, .3, 1], rug: 1, verniz: 0 }), 0, .02, 0), [[-.5, .3], [.52, .22], [.3, .48], [-.28, -.45]].map(([x, z]) => em(esfera(.09, '#A66A3F', { rug: 1 }), x, .05, z)));
const folha = (l, c = '#3BC46F') => em(grupo(em(esfera(.26, c, { esc: [1.25, .28, .7] }), .3 * l, 0, 0)), 0, 0, 0, { rot: [0, 0, l * 28] });
const rebento = () => grupo(em(cilindro(.05, .55, '#2E9E57'), 0, 0, 0), em(folha(1), 0, .52, 0), em(folha(-1), 0, .46, 0));
const macaF = (r = .15) => grupo(esfera(r, '#F0413F', { esc: [1.05, .95, 1] }), em(cilindro(r * .1, r * .6, '#8A5A32'), 0, r * .75, 0, { rot: [0, 0, -12] }), em(esfera(r * .35, '#3BC46F', { esc: [1.3, .35, .7] }), r * .4, r * 1.2, 0, { rot: [0, 0, 24] }));
function arvoreF() {
  const g = grupo(cilindro(.17, 1.25, '#A66A3F', { r2: .12 }), [[0, 1.65, 0, .66], [.58, 1.42, .05, .42], [-.58, 1.45, 0, .42], [.18, 2.1, -.05, .42], [-.3, 1.98, 0, .38]].map(([x, y, z, r]) => em(esfera(r, '#2FA862'), x, y, z)));
  g.frutos = [[-.55, 1.4, .46], [.02, 1.55, .68], [.55, 1.3, .46], [.22, 2.1, .4], [-.3, 1.95, .44]].map(([x, y, z]) => { const f = em(macaF(.13), x, y, z); g.add(f); return f; }); return g;
}
const regador = () => grupo(cilindro(.25, .42, 'azul'), em(toro(.2, .045, 'azule', { arco: 180 }), 0, .4, 0), em(cilindro(.055, .55, 'azul', { r2: .04 }), .18, .12, 0, { rot: [0, 0, -55] }), em(cilindro(.05, .09, 'azule', { r2: .11 }), .62, .43, 0, { rot: [0, 0, -55] }));

export default { ano: 3, disc: 'port', poster: 2.6, async filme(P, V) {
  const chao = (o = {}) => V.estudio('#FFC2BC', { y: -.3, ...o });
  /** Uma ilha da linha do tempo, com a placa do dia. */
  const ilha = i => {
    const x = X[i]; P.poe(em(cilindro(2.35, .3, '#8FD66B', { bis: .12, n: 72 }), x, -.3, 0), em(cilindro(2.42, .16, COR[i], { bis: .06, n: 72 }), x, -.3, 0));
    const pl = grupo(em(cilindro(.05, 1.9, '#8A5A32'), 0, 0, 0), em(forma([[-.72, 0], [.72, 0], [.72, .52], [-.72, .52]], .1, 'branco', { r: .04 }), 0, 1.75, -.02)); P.poe(em(pl, x - .75, 0, -1.55));
    P.rotulo(`**${QUANDO[i]}**`, new V.T.Vector3(x - .75, 2.02, -1.45), { cls: 'forte' });
  };
  const arrumaPip = async (pos, az = 0, esc = .92) => V.pip({ pos, az, esc });

  // 1 · título
  chao(); V.sol([0, 0, 0], 5); V.camara({ para: [-1.75, 1.05, 0], cabe: [7.6, 4.25], az: 6, el: 14 }); V.deriva(-1);
  P.poe(em(cilindro(1.9, .3, '#8FD66B', { bis: .12, n: 64 }), .7, -.3, 0));
  let p = await arrumaPip([-.2, 0, 0], 12); const av = arvoreF(); P.poe(em(av, 1.25, 0, -.4, { esc: .85 })); P.poe(em(monte(), .7, 0, .9, { esc: .6 }), em(rebento(), .7, .1, .9, { esc: .8 })); P.nasce(av, 800, 200); p.acena(3); V.som('mola', .3);
  V.titulo('Ontem, hoje, amanhã', 'Português'); await V.diz('O verbo diz o que se faz e também quando.', 3.6);

  // 2 · ontem
  const noPalco = (i, s = 0) => V.camara({ para: [X[i], 1, 0], cabe: [6, 3.4], az: 0, el: 14 }, s);
  let sem, buraco, reb, arv, reg, gotas;
  await V.corta(async () => {
    chao({ perto: 45, longe: 120 }); V.sol([0, 0, 0], 9); [0, 1, 2].forEach(ilha); noPalco(0);
    for (let i = 0; i < 2; i++) for (let k = 0; k < 4; k++) P.poe(em(cilindro(.17, .1, 'creme'), X[i] + 2.6 + k * .28, -.3, 0));
    buraco = monte(); P.poe(em(buraco, X[0] + .7, 0, .35)); P.poe(em(monte(), X[1] + .75, 0, .35)); reb = rebento(); P.poe(em(reb, X[1] + .75, .12, .35, { esc: 1.1 }));
    arv = arvoreF(); P.poe(em(arv, X[2] + .65, 0, -.35)); reg = regador(); P.poe(em(reg, X[1] - .12, .62, .5));
    sem = semente(.15); P.poe(em(sem, X[0] - .1, .95, .5)); p = await arrumaPip([X[0] - .85, 0, .15], 22);
  });
  p.bracos(75, 0, 300); const f2 = V.diz('Ontem, o Pip plantou a semente.', 3.6); await V.espera(.8); V.som('voa'); await P.vai(sem, { pos: [X[0] + .7, .2, .4], rot: [0, 0, 200], salto: .9 }, 800, 'linear'); V.som('pousa'); await P.vai(sem, { pos: [X[0] + .7, .02, .4], esc: .5 }, 350, 'entra'); buraco.add(em(esfera(.26, '#6E4526', { esc: [1, .55, 1], rug: 1 }), 0, .16, .05)); V.som('pop'); P.nasce(buraco.children.at(-1), 350);
  p.bracos(0, 0); const l = V.letreiro(`plant${fim(0, 'ou')}`); await f2;

  // 3 · hoje
  l.sai(); V.som('voa'); noPalco(1, 1.3); await P.vai(p, { pos: [X[1] - .85, 0, .15], salto: 1 }, 1200);
  gotas = jorro(P, { n: 60, r: .04, c: 'agua', taxa: 0, nasce(q) { Object.assign(q, { x: X[1] + .55 + Math.random() * .08, y: .98 + Math.random() * .08, z: .5 - .12 * Math.random(), vx: .28 + Math.random() * .2, vy: -.1, vz: -.08, g: -3, vida: .55, s: .8 + Math.random() * .6 }); } });
  const f3 = V.diz('Hoje, o Pip rega o rebento.', 3.6); p.bracos(78, 0); P.vai(reg, { pos: [X[1] - .08, .72, .5], rot: [0, 0, -32] }, 600); await V.espera(.55); gotas.taxa = 40; V.som('agua'); const l3 = V.letreiro(`reg${fim(1, 'a')}`); P.vai(reb, { esc: 1.4 }, 2200); await f3; gotas.taxa = 0; P.vai(reg, { pos: [X[1] - .25, 0, .7], rot: [0, 0, 0] }, 500);

  // 4 · amanhã
  l3.sai(); p.bracos(0, 0); V.som('voa'); noPalco(2, 1.3); await P.vai(p, { pos: [X[2] - .9, 0, .2], salto: 1 }, 1200);
  const f4 = V.diz('Amanhã, o Pip colherá a fruta da árvore.', 4.2); p.bracos(120, 0); await V.espera(.9);
  const fr = arv.frutos[0], w = fr.getWorldPosition(new V.T.Vector3()); P.poe(fr); fr.position.copy(w); V.som('pop'); await P.vai(fr, { pos: [X[2] - .2, 1.05, .62], esc: 1.45, salto: .35 }, 900); V.som('certo'); const l4 = V.letreiro(`colher${fim(2, 'á')}`); P.vai(fr, { pos: [X[2] - .2, 1.15, .62] }, 300); await f4;

  // 5 · a linha inteira e os nomes dos tempos
  l4.sai(); P.vai(fr, { pos: [X[2] - .3, .15, .9] }, 500); p.bracos(0, 0);
  const cols = V.html([0, 1, 2].map(i => `<div style="position:absolute;left:${640 + (i - 1) * 420 - 200}px;top:52px;width:400px;background:#fff;border-radius:34px;padding:20px 0 22px;text-align:center;box-shadow:0 22px 50px -20px rgba(15,35,70,.5);border-top:14px solid ${COR[i]};opacity:0"><p style="font:700 40px/1.1 Atk">${QUANDO[i]}</p><p class="w" style="font:800 86px/1.15 var(--titulo);display:none"></p><p style="font:800 36px/1.2 var(--titulo);color:${COR[i]};margin-top:8px">${TEMPO[i]}</p></div>`).join(''), 'v v-svg'), C = [...cols.children];
  document.querySelectorAll('#sobre .rotulo').forEach(e => { e.style.display = 'none'; });
  V.camara({ para: [0, 2.45, 0], cabe: [16.6, 9.3], az: 0, el: 16 }, 1.6); await V.espera(1.3);
  const mostra = i => { V.som('nota:' + i * 2); return P.anima(420, k => { C[i].style.opacity = Math.min(1, k * 2); C[i].style.transform = `translateY(${-50 * (1 - k)}px)`; }, 'mola'); };
  mostra(0); await V.diz('Ontem já passou: é o pretérito perfeito.', 3.4); mostra(1); await V.diz('Hoje é agora: é o presente.', 2.8); mostra(2); await V.diz('Amanhã ainda vem: é o futuro.', 2.9);

  // 6 · o mesmo verbo nos três tempos
  const W = C.map(c => c.querySelector('.w')), FIM = ['ou', 'a', 'ará'];
  const troca = (i, s) => { W[i].style.display = 'block'; W[i].innerHTML = 'plant' + fim(i, FIM[i]); V.som(s); return P.anima(450, k => { W[i].style.transform = `scale(${1 + .16 * Math.sin(Math.PI * k)})`; }, 'linear'); };
  const f6 = V.diz('Olha o verbo plantar: plantou, planta, plantará.', 5); await V.espera(1.7); troca(0, 'nota:0'); await V.espera(.9); troca(1, 'nota:4'); await V.espera(.9); troca(2, 'nota:7'); await f6;
  const f7 = V.diz('Neste verbo, o começo fica igual. O fim diz quando.', 4.3); await V.espera(1.9); for (let i = 0; i < 3; i++) troca(i, 'tic'); await f7;

  // 7 · pensar
  let pp, arv2, reg2;
  await V.corta(async () => { chao(); V.sol([0, 0, 0], 5); V.camara({ para: [0, .55, 0], cabe: [6.6, 3.8], az: -6, el: 14 }); P.poe(em(cilindro(2.6, .3, '#8FD66B', { bis: .12, n: 72 }), 0, -.3, 0)); arv2 = arvoreF(); P.poe(em(arv2, .85, 0, -.3)); reg2 = regador(); P.poe(em(reg2, -.15, .02, .55)); pp = await arrumaPip([-.95, 0, .15], 20); });
  V.deriva(1.2); await V.pensa('Amanhã o Pip ___ a árvore. <span style="color:var(--forte)">(regar)</span>', { cls: 'baixo', diz: 'Pensa tu. Usa o verbo regar. Amanhã o Pip… a árvore.' });
  V.som('certo'); pp.bracos(78, 0); P.vai(reg2, { pos: [-.12, .72, .5], rot: [0, 0, -32] }, 500);
  const g2 = jorro(P, { n: 60, r: .04, c: 'agua', taxa: 0, nasce(q) { Object.assign(q, { x: .5 + Math.random() * .08, y: .98 + Math.random() * .08, z: .48, vx: .3 + Math.random() * .2, vy: -.1, vz: -.1, g: -3, vida: .6, s: .8 + Math.random() * .6 }); } });
  const l8 = V.letreiro(`Amanhã o Pip reg${fim(2, 'ará')} a árvore.`, 'meia'); await V.espera(.4); g2.taxa = 40; V.som('agua'); await V.diz('Regará! Amanhã ainda vem, por isso é o futuro.', 4.4); g2.taxa = 0; l8.sai();

  // 8 · resumo
  let pr; await V.corta(async () => { chao(); V.enfeites(['estrela', 'bola'], { c: '#FFE6E5' }); V.sol([0, 0, 0], 4); V.camara({ para: [-1.6, .95, 0], cabe: [5.8, 3.25], az: 0, el: 10 }); pr = await arrumaPip([.45, 0, 0], -14, 1); }); pr.festa();
  await V.resumo('Já sabes!', ['Ontem: plant<b>ou</b>. Pretérito perfeito.', 'Hoje: plant<b>a</b>. Presente.', 'Amanhã: plant<b>ará</b>. Futuro.'], { diz: ['Ontem, plantou: pretérito perfeito.', 'Hoje, planta: presente.', 'Amanhã, plantará: futuro.'] }); pr.acena(3); await V.espera(1.2);
} };
