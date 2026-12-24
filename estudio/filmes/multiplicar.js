// Multiplicar é juntar grupos (3.º ano)
import { em, grupo, prato, bolacha, cilindro } from '../../app/tres/pecas3.js';
export default { ano: 3, disc: 'mat', poster: 2.6, async filme(P, V) {
  const { T } = V, L = [[-.2, -.17], [.2, -.17], [-.2, .2], [.2, .2]];
  const mesa = (c = '#9DBDFF') => { V.estudio(c); V.enfeites(['mais', 'vezes', 'bola', 'anel'], { c: '#DCE8FF' }); };
  const doPrato = x => { const g = grupo(prato(.72, 'branco')); g.position.set(x, 0, 0); P.poe(g); return g; };
  const pousa = async (g, i, n, ms = 380) => { const b = bolacha(.17); b.rotation.y = i * 1.3; g.add(b); em(b, L[i][0], 2.6, L[i][1]); await P.vai(b, { pos: [L[i][0], .1, L[i][1]] }, ms, 'entra'); V.som('nota:' + n); P.vai(b, { esc: [1.14, .8, 1.14] }, 70).then(() => P.vai(b, { esc: 1 }, 160, 'mola')); return b; };

  // 1 · título
  mesa(); V.sol([0, 0, 0], 6); V.camara({ para: [-1.7, .95, 0], cabe: [6.6, 3.7], az: 10, el: 16 }); V.deriva(-1.2);
  const pip = await V.pip({ pos: [.55, 0, -.75], az: -8 }), p0 = doPrato(.5); p0.position.z = .75; pip.acena(4); V.som('mola', .3); L.forEach(([x, z], i) => { const b = bolacha(.17); b.rotation.y = i * 1.3; p0.add(em(b, x, .1, z)); }); P.nasce(p0, 700, 200); V.titulo('Multiplicar é juntar grupos', 'Matemática'); await V.diz('Multiplicar é juntar grupos iguais.', 3.4);

  // 2 · três pratos de quatro
  let ps; await V.corta(() => { mesa(); V.sol([0, 0, 0], 6); V.camara({ para: [0, .2, 0], cabe: [6.2, 3.4], az: -14, el: 34 }); ps = [-1.9, 0, 1.9].map(doPrato); }); V.camara({ az: 12, el: 40 }, 9);
  const f1 = V.diz('Temos três pratos. Em cada prato, pomos quatro bolachas.'); ps.forEach((p, i) => { P.nasce(p, 420, i * 160); V.som('pousa', i * .16 + .1); }); await V.espera(1.5); for (let k = 0, n = 0; k < 3; k++) { for (let i = 0; i < 4; i++) { pousa(ps[k], i, n++ % 12); await V.espera(.16); } await V.espera(.22); } await f1;

  // 3 · somar
  const nn = ps.map(p => P.rotulo('**4**', p, { cls: 'forte', dy: 1.05 })), l = V.letreiro('4'); const f2 = V.diz('Podes somar: quatro, mais quatro, mais quatro.'); await V.espera(1.1); for (const s of ['4 + 4', '4 + 4 + 4']) { await V.espera(.75); await l.poe(s); } await f2; V.som('certo'); l.poe('4 + 4 + 4 = <b>12</b>'); await V.diz('São doze bolachas.', 2);

  // 4 · da soma à multiplicação
  const f3 = V.diz('O quatro aparece três vezes. Escrevemos três vezes quatro.'); await V.espera(1.4); ps.forEach((p, i) => { P.anima(500, k => { p.position.y = .5 * Math.sin(Math.PI * k); }, 'linear'); V.som('nota:' + i * 2, i * .02); }); await V.espera(1.3); nn.forEach(r => r.tira()); await l.poe('<b class="cx">3</b> × <b class="cx">4</b> = 12', 'plim'); await f3;
  l.sai(); await V.espera(.2);

  // 5 · os grupos viram filas
  const F = [], f4 = V.diz('Os grupos também se arrumam em filas. São três filas de quatro.'); V.camara({ para: [0, 0, .28], cabe: [5.8, 3.9], az: 0, el: 60 }, 2.2);
  ps.forEach((p, k) => p.children.filter(o => o !== p.children[0]).forEach((b, i) => { const w = b.getWorldPosition(new T.Vector3()); P.poe(b); b.position.copy(w); F.push(b); P.vai(b, { pos: [-1.05 + i * .7, .06, -.72 + k * .7], salto: 1.1, esc: 1.35 }, 900 + k * 140); })); ps.forEach(p => P.vai(p, { pos: [p.position.x * 2.6, 0, p.position.z] }, 700, 'entra').then(() => P.tira(p))); V.som('voa'); await V.espera(1.2);
  const l2 = V.letreiro('<b class="cx">3</b> filas de <b class="cx">4</b>', 'meia'); for (let k = 0; k < 3; k++) { F.slice(k * 4, k * 4 + 4).forEach(b => P.anima(420, q => { b.position.y = .06 + .32 * Math.sin(Math.PI * q); }, 'linear')); V.som('nota:' + k * 2); await V.espera(.42); } await f4;

  // 6 · rodar o tabuleiro
  const roda = grupo(); P.poe(roda); F.forEach(b => roda.attach(b)); const f5 = V.diz('E se rodares o tabuleiro? Agora são quatro filas de três.'); await V.espera(1.5); V.som('roda'); await P.vai(roda, { rot: [0, 90, 0] }, 1100); await l2.poe('<b class="cx">4</b> filas de <b class="cx">3</b>'); await f5; await l2.poe('3 × 4 = 4 × 3 = <b>12</b>', 'certo'); await V.diz('O total não mudou. Continua a ser doze!', 3);

  // 7 · pensar
  let fl; await V.corta(() => { mesa('#FFD08A'); V.sol([0, 0, 0], 6); V.camara({ para: [0, .1, 0], cabe: [7.0, 4.1], az: -10, el: 24 }); fl = []; for (let k = 0; k < 5; k++) { const v = grupo(cilindro(.2, .5, 'azul', { r2: .27 }), [-.12, .12].map((x, j) => grupo(cilindro(.02, .62, 'verde'), em(grupo([0, 72, 144, 216, 288].map(a => em(cilindro(.085, .05, ['coral', 'rosa', 'amarelo', 'violeta', 'laranja'][k]), .1 * Math.cos(a / 57.3), 0, .1 * Math.sin(a / 57.3))), em(cilindro(.06, .08, 'amareloc'), 0, 0, 0)), 0, .64, 0, { rot: [62, 0, 0] })))); v.children.slice(1).forEach((g, j) => em(g, j ? .1 : -.1, .4, 0, { rot: [0, 0, j ? -16 : 16] })); v.position.set(-2.5 + k * 1.25, 0, 0); P.poe(v); fl.push(v); } }); fl.forEach((v, i) => { P.nasce(v, 420, i * 90); V.som('nota:' + i, i * .09); }); V.deriva(1.8);
  await V.pensa('5 jarras com 2 flores. Quantas flores são?', { cls: 'baixo', diz: 'Pensa tu. Cinco jarras com duas flores. Quantas flores são?' });
  V.som('certo'); const l3 = V.letreiro('5 × 2 = <b>10</b>'); fl.forEach((v, i) => P.anima(600, k => { v.position.y = .45 * Math.abs(Math.sin(Math.PI * 2 * k)) * (1 - k); }, 'linear')); await V.diz('Cinco vezes dois são dez flores.', 3);

  // 8 · resumo
  let pp; await V.corta(async () => { V.estudio('#9DBDFF'); V.enfeites(['estrela', 'bola'], { c: '#DCE8FF' }); V.sol([0, 0, 0], 4); V.camara({ para: [-1.5, .95, 0], cabe: [5.6, 3.1], az: 0, el: 10 }); pp = await V.pip({ pos: [.35, 0, 0], az: -14 }); }); pp.festa();
  await V.resumo('Já sabes!', ['Os grupos têm de ser <b>iguais</b>.', '3 × 4 quer dizer <b>3 grupos de 4</b>.', 'Trocar a ordem <b>não muda</b> o total.'], { diz: ['Os grupos têm de ser iguais.', 'Três vezes quatro quer dizer três grupos de quatro.', 'Trocar a ordem não muda o total.'] }); pp.acena(4); await V.diz('Agora é a tua vez!', 2); await V.espera(.4);
} };
