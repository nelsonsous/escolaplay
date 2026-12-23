// Como se faz uma história: o plano, pergunta a pergunta (3.º ano, Português)
import { em, grupo, esfera, cilindro, cone, toro, capsula, tubo, torno, forma, nuvem } from '../../app/tres/pecas3.js'; import { mar } from '../../app/tres/terreno.js';
const LARANJA = '#FF9F1C', CLARO = '#FFF1D6';

/** O gato marinheiro, de pé, com chapéu. A pata direita (no ecrã) fica em MAO. */
const MAO = [.42, .55, .2];
function gato() {
  const g = grupo(
    torno([[0, 0], [.27, 0], [.34, .12], [.3, .45], [.2, .66], [0, .7]], LARANJA), em(esfera(.2, CLARO, { esc: [1, 1.25, .5] }), 0, .32, .23),
    [-1, 1].map(l => [em(esfera(.12, LARANJA, { esc: [1, .6, 1.4] }), l * .18, .06, .2), em(capsula(.075, .24, LARANJA), l * .33, .48, .08, { rot: [0, 0, l * 55] })]),
    em(esfera(.38, LARANJA, { esc: [1.08, .94, 1] }), 0, 1, 0), [-1, 1].map(l => [em(cone(.15, .28, LARANJA), l * .25, 1.22, 0, { rot: [0, 0, -l * 22] }), em(cone(.08, .17, '#FFB3D1'), l * .25, 1.24, .09, { rot: [0, 0, -l * 22] })]),
    [-1, 1].map(l => [em(esfera(.095, 'branco', { esc: [1, 1.1, .55] }), l * .15, 1.05, .34), em(esfera(.052, 'preto'), l * .14, 1.05, .39), em(esfera(.018, 'branco'), l * .14 + .018, 1.072, .44), [-1, 1].map(k => em(cilindro(.006, .26, 'tinta'), l * .17, .9 + k * .025, .36, { rot: [0, 0, -l * (90 - k * 12)] }))]),
    em(esfera(.13, CLARO, { esc: [1.3, .8, .7] }), 0, .89, .32), em(esfera(.035, '#F0569E'), 0, .935, .42), em(toro(.045, .011, 'tinta', { arco: 180 }), 0, .875, .41, { rot: [0, 0, 180] }),
    em(toro(.21, .055, 'azul'), 0, .68, .01, { rot: [90, 0, 0] }), em(grupo(cilindro(.22, .13, 'branco', { r2: .25 }), em(toro(.222, .03, 'azul'), 0, .035, 0, { rot: [90, 0, 0] }), em(esfera(.05, 'coral'), 0, .17, 0)), .03, 1.3, 0, { rot: [0, 0, -9] }),
    tubo([[0, .15, -.25], [-.42, .2, -.3], [-.6, .55, -.2], [-.48, .82, -.1]], .065, LARANJA), em(esfera(.075, CLARO), -.48, .82, -.1));
  return g;
}
/** Balão com fio: a origem é a ponta do fio. */
const balao = () => grupo(tubo([[0, 0, 0], [-.06, .3, 0], [.05, .65, 0], [0, .98, 0]], .014, 'tinta'), em(cone(.075, .12, '#E5203A'), 0, .95, 0), em(esfera(.38, '#FF4D5E', { esc: [1, 1.16, 1] }), 0, 1.45, 0), em(esfera(.07, '#FFD0D6', { esc: [.8, 1.4, .5] }), -.15, 1.6, .33));
function barco() {
  const vela = forma([[0, 0], [.85, 0], [0, 1.25]], .05, 'branco', { r: .015 }), g = grupo(
    em(forma([[-.95, .46], [1.05, .46], [.68, 0], [-.66, 0]], .9, '#C98B52', { r: .09 }), 0, 0, -.45), em(forma([[-.99, .47], [1.09, .47], [1.02, .37], [-.92, .37]], .94, 'coral', { r: .03 }), 0, 0, -.47),
    em(cilindro(.045, 1.85, '#8A5A32'), -.45, .3, -.1), em(vela, -.42, .75, -.12), em(forma([[0, 0], [-.34, .1], [0, .22]], .03, 'amarelo', { r: .008 }), -.47, 1.92, -.11));
  g.vela = vela; return g;
}
function palmeira() {
  const copa = grupo(Array.from({ length: 7 }, (_, i) => { const a = i * 360 / 7 + 10; return em(grupo(em(esfera(.55, i % 2 ? '#23B26D' : '#2E9E57', { esc: [1.25, .13, .38] }), .55, 0, 0, { rot: [0, 0, -14] })), 0, 0, 0, { rot: [0, a, 6] }); }), [[-.15, -.12, .14], [.16, -.14, .1], [0, -.16, -.14]].map(([x, y, z]) => em(esfera(.15, '#8A5A32'), x, y, z)));
  const g = grupo(tubo([[0, 0, 0], [.02, .8, 0], [-.12, 1.6, 0], [-.35, 2.25, 0]], .13, '#B9804C'), [.45, .9, 1.35, 1.8].map((y, i) => em(toro(.135, .028, '#8A5A32'), [.01, 0, -.06, -.18][i], y, 0, { rot: [90, 0, 0] })), em(copa, -.35, 2.3, 0)); g.copa = copa; return g;
}
const baleia = () => grupo(esfera(.8, '#5A7BE0', { esc: [1.3, .82, .95] }), em(esfera(.66, '#CFE0FF', { esc: [1.3, .65, .9] }), .06, -.2, .14), [-1, 1].map(l => em(esfera(.27, '#5A7BE0', { esc: [1.4, .3, .7] }), -1.25, .38, l * .22, { rot: [0, l * 30, -25] })), em(capsula(.17, .5, '#5A7BE0'), -1, .18, 0, { rot: [0, 0, 62] }), [-1, 1].map(k => [em(esfera(.13, 'branco'), .68, .14, k * .6), em(esfera(.075, 'preto'), .71, .14, k * .71), em(toro(.16, .025, 'tinta', { arco: 150 }), .78, -.08, k * .67, { rot: [0, k * 8, 195] })]), [[0, .95], [-.13, .88], [.13, .88]].map(([x, y]) => em(esfera(.08, '#BEEBFF'), x + .1, y, 0)));

export default { ano: 3, disc: 'port', poster: 2.8, async filme(P, V) {
  const { T } = V, v = (x, y, z) => new T.Vector3(x, y, z);
  const fundo = () => { V.estudio('#9DBDFF', { y: -.46, perto: 12, longe: 34 }); V.sol([0, 0, 0], 6); };
  /** Mar de brinquedo, ilha e palmeira. */
  const ilha = () => {
    const solo = (x, z) => { const r = Math.hypot(x - .5, z / .8); return r < 2.25 ? .2 : -(r - 2.25) * .7; }, m = mar({ r: 4.9, y: 0, f: solo, fundo: .35 }), base = em(cilindro(4.92, .42, '#1489C2', { bis: .1, n: 72 }), 0, -.45, 0), agua = grupo(base, m); P.poe(agua); P.cada(dt => m.anda(dt));
    const terra = grupo(em(torno([[0, -.2], [2.35, -.2], [2.3, 0], [2.05, .2], [1.65, .33], [0, .36]], '#F6D99B'), 0, 0, 0, { esc: [1, 1, .8] }), em(esfera(.9, '#7CCB5A', { esc: [1.2, .2, .8] }), 1.15, .33, -.45), [[-.9, 1.05], [1.4, .95], [-1.45, -.55]].map(([x, z], i) => em(esfera(.13, ['#FF9F9F', '#FFFFFF', '#FF9F1C'][i], { esc: [1, .5, .85] }), x, .36, z))); em(terra, .5, 0, 0); P.poe(terra);
    const pal = palmeira(); P.poe(em(pal, 1.95, .34, -.55)); return { agua, terra, pal };
  };
  const sol = () => { const s = grupo(esfera(.42, '#FFCB3C', { emis: .9 }), Array.from({ length: 9 }, (_, i) => em(capsula(.05, .14, '#FFCB3C', { emis: .9 }), .66 * Math.cos(i * .698), .66 * Math.sin(i * .698), 0, { rot: [0, 0, i * 40 - 90] }))); s.traverse(o => { o.castShadow = false; }); P.poe(s); P.cada(dt => { s.rotation.z += dt * .3; }); return s; };
  /** As três partes da história; acende a parte n (0, 1, 2). */
  const partes = () => { const e = V.html(['Introdução', 'Desenvolvimento', 'Conclusão'].map((t, i) => `<span style="display:inline-block;margin:0 9px;padding:14px 28px 15px;border-radius:99px;font:800 36px/1 var(--titulo);box-shadow:0 14px 30px -18px rgba(15,35,70,.6)">${i + 1}. ${t}</span>`).join(''), 'v v-svg'); e.style.cssText += 'height:auto;top:30px;text-align:center;white-space:nowrap'; V.entra(e, 420, { y: -50 }); let at = -1; const acende = n => { if (n === at) return; at = n; [...e.children].forEach((c, i) => { c.style.background = i === n ? 'var(--forte)' : '#fff'; c.style.color = i === n ? '#fff' : 'var(--tinta)'; }); }; acende(0); return acende; };
  const geral = (s = 0) => V.camara({ para: [0, 1.55, 0], cabe: [9.2, 5.15], az: 0, el: 16 }, s);
  const rochaPip = async () => { P.poe(em(esfera(.6, '#AEB9C9', { esc: [1.1, .42, .9] }), 3.25, 0, 1.3)); return V.pip({ pos: [3.25, .2, 1.3], az: -28, esc: .68 }); };
  /** Fio fino esticado entre dois pontos. */
  const linha = () => { const m = cilindro(.009, 1, 'tinta', { bis: .001 }); m.visible = false; P.poe(m); m.liga = (a, b) => { const d = b.clone().sub(a); m.visible = true; m.position.copy(a); m.scale.y = d.length(); m.quaternion.setFromUnitVectors(v(0, 1, 0), d.normalize()); }; return m; };
  const naMao = c => v(c.position.x + MAO[0], c.position.y + MAO[1], c.position.z + MAO[2]);
  const PRESO = v(.95, 1.05, .1), CHAO = v(-.25, .36, .55), BARCO = v(-2.95, 0, .15);

  // 1 · título
  fundo(); V.camara({ para: [-2.1, 1.35, 0], cabe: [9.6, 5.4], az: 8, el: 16 }); V.deriva(-.9);
  let I = ilha(), g = gato(), b = balao(), bc = barco(); P.poe(em(g, .1, .36, .55, { rot: [0, 12, 0] }), b, em(bc, -.55, .0, 1.9, { esc: .7 })); b.position.copy(naMao(g)); P.nasce(g, 600, 300); P.nasce(b, 600, 500);
  V.titulo('Como se faz uma história', 'Português'); await V.diz('Antes de escrever uma história, faz um plano.', 3.9);

  // 2 · quem?
  let palco, pip, ac;
  await V.corta(async () => { fundo(); geral(); palco = em(cilindro(1.9, .36, '#FFF1D6', { bis: .1, n: 72 }), 0, 0, .1); P.poe(palco); pip = await rochaPip(); ac = partes(); });
  V.deriva(.35); let f = V.diz('Quem? Um gato marinheiro.', 3.4); await V.espera(.5); g = gato(); P.poe(em(g, -.25, 3.6, .55)); V.som('voa'); await P.vai(g, { pos: [CHAO.x, CHAO.y, CHAO.z] }, 600, 'entra'); V.som('pousa'); await P.vai(g, { esc: [1.18, .82, 1.18] }, 90); P.vai(g, { esc: 1 }, 260, 'mola'); let l = V.letreiro('<b>Quem?</b> Um gato marinheiro'); await f;

  // 3 · onde e quando?
  l.sai(); f = V.diz('Onde e quando? Numa ilha, numa manhã de sol.', 4.4); await V.espera(.7);
  I = ilha(); I.agua.scale.set(.01, 1, .01); I.terra.position.y = -.7; I.pal.scale.setScalar(.001); V.som('agua'); P.vai(I.agua, { esc: 1 }, 900, 'sai'); await V.espera(.35); await P.vai(I.terra, { pos: [.5, 0, 0] }, 500, 'sai'); P.tira(palco); V.som('pop'); P.vai(I.pal, { esc: 1 }, 700, 'mola');
  const s = sol(); em(s, -3.5, .2, -3); V.som('sobe'); P.vai(s, { pos: [-3.2, 2.75, -2] }, 1200, 'sai'); l = V.letreiro('<b>Onde?</b> Numa ilha, numa manhã de sol', 'meia'); b = balao(); P.poe(b); b.position.copy(naMao(g)); P.nasce(b, 500, 500); await f;

  // 4 · o problema
  l.sai(); ac(1); f = V.diz('Que problema apareceu? De repente, o vento levou o balão!', 5); await V.espera(1.9); V.som('vento');
  const nv = nuvem(.75); P.poe(em(nv, -6, 2.3, -.3)); P.vai(nv, { pos: [-3, 2.2, -.3] }, 700, 'sai');
  await P.vai(b, { pos: [PRESO.x, PRESO.y, PRESO.z], salto: .5 }, 1500); V.som('pousa'); P.vai(I.pal.copa, { rot: [0, 0, -9] }, 160).then(() => P.vai(I.pal.copa, { rot: [0, 0, 0] }, 500, 'mola')); P.vai(g, { rot: [0, 30, 0] }, 300); l = V.letreiro('<b>Problema:</b> o balão ficou preso', 'meia'); P.vai(nv, { pos: [-8, 2.6, -.3] }, 1200, 'entra'); await f;

  // 5 · como se resolve?
  l.sai(); ac(2); f = V.diz('Como se resolveu? Então, o gato puxou o fio com uma cana.', 5);
  const cana = grupo(cilindro(.035, 1.5, '#8A5A32', { r2: .018 })), fio = linha(); P.poe(cana); cana.position.copy(naMao(g)); cana.rotation.z = -.15; P.nasce(cana, 350); await V.espera(1.5);
  const ponta = () => v(0, 1.5, 0).applyEuler(cana.rotation).add(cana.position), alvo = () => v(b.position.x, b.position.y + .25, b.position.z);
  let preso = false; const off = P.cada(() => { if (preso) { fio.liga(ponta(), alvo()); } });
  V.som('roda'); await P.vai(cana, { rot: [0, 0, -40] }, 500); preso = true; V.som('tic'); l = V.letreiro('<b>Solução:</b> puxar com a cana', 'meia'); await V.espera(.7);
  V.som('desce'); P.vai(cana, { rot: [0, 0, -6] }, 900); await P.vai(b, { pos: [naMao(g).x, naMao(g).y, naMao(g).z], salto: .25 }, 1100); preso = false; fio.visible = false; V.som('certo'); P.vai(cana, { esc: .001 }, 250); P.vai(g, { rot: [0, 0, 0] }, 300); await f;

  // 6 · como acaba?
  l.sai(); f = V.diz('Como acabou? Por fim, voltou para casa com o balão.', 4.6); bc = barco(); P.poe(em(bc, -7, 0, BARCO.z)); P.vai(bc, { pos: [BARCO.x, 0, BARCO.z] }, 900, 'sai'); await V.espera(1.3);
  const salta = (o, p, ms = 800, h = .9) => P.vai(o, { pos: [p.x, p.y, p.z], salto: h }, ms); V.som('mola'); const dentro = v(BARCO.x + .25, .2, BARCO.z + .08); salta(g, dentro); await salta(b, v(dentro.x + MAO[0], dentro.y + MAO[1], dentro.z + MAO[2])); V.som('pousa'); l = V.letreiro('<b>Fim:</b> volta para casa feliz', 'meia'); await V.espera(.3); P.vai(bc, { pos: [BARCO.x - 1.1, 0, BARCO.z] }, 1700, 'entra'); P.vai(g, { pos: [dentro.x - 1.1, dentro.y, dentro.z] }, 1700, 'entra'); P.vai(b, { pos: [dentro.x + MAO[0] - 1.1, dentro.y + MAO[1], dentro.z + MAO[2]] }, 1700, 'entra'); await f;

  // 7 · a história inteira, em quatro planos
  let nv2;
  await V.corta(() => { fundo(); I = ilha(); em(sol(), -3, 2.2, -2); g = gato(); P.poe(em(g, CHAO.x, CHAO.y, CHAO.z)); b = balao(); P.poe(b); b.position.copy(naMao(g)); ac = partes(); V.camara({ para: [.45, 1.5, 0], cabe: [7.2, 4.05], az: 14, el: 14 }); });
  V.camara({ az: 4, cabe: [6.8, 3.8] }, 4, 'linear'); l = V.letreiro('<b>Era uma vez</b> um gato numa ilha.', 'meia'); await V.diz('Era uma vez um gato marinheiro numa ilha.', 3.6);
  const plano = (o, n, t) => { l.e.remove(); V.som('passa'); V.camara(o); ac(n); l = V.letreiro(t, 'meia'); };
  plano({ para: [.75, 1.55, 0], cabe: [6.8, 3.8], az: -12, el: 12 }, 1, '<b>De repente</b>, o balão voou!'); V.camara({ az: -4 }, 3.6, 'linear'); V.som('vento'); salta(b, PRESO, 1300, .5); P.vai(g, { rot: [0, 30, 0] }, 500); await V.diz('De repente, o vento prendeu o balão na palmeira.', 3.8);
  const cn = grupo(cilindro(.035, 1.5, '#8A5A32', { r2: .018 })), fio2 = linha(); P.poe(cn); cn.position.copy(naMao(g)); cn.rotation.z = -40 * Math.PI / 180;
  const off2 = P.cada(() => { if (fio2.on) fio2.liga(v(0, 1.5, 0).applyEuler(cn.rotation).add(cn.position), v(b.position.x, b.position.y + .25, b.position.z)); });
  plano({ para: [.55, 1.55, 0], cabe: [6.8, 3.8], az: 8, el: 14 }, 2, '<b>Então</b>, puxou o fio.'); fio2.on = true; f = V.diz('Então, o gato puxou o fio com a cana.', 3.4); await V.espera(.5); V.som('desce'); P.vai(cn, { rot: [0, 0, -6] }, 900); await salta(b, naMao(g), 1300, .25); fio2.on = false; fio2.visible = false; P.vai(cn, { esc: .001 }, 250); await f;
  bc = barco(); P.poe(em(bc, -2.6, 0, 1.3)); g.rotation.set(0, 0, 0); g.position.set(-2.35, .2, 1.38); b.position.copy(naMao(g)); plano({ para: [-2.6, 1.35, 1.3], cabe: [6.6, 3.7], az: 4, el: 14 }, 2, '<b>Por fim</b>, foi feliz para casa.'); V.som('agua'); for (const o of [bc, g, b]) P.vai(o, { pos: [o.position.x - 1, o.position.y, o.position.z] }, 3400, 'linear'); V.camara({ para: [-3.2, 1.35, 1.3] }, 3.4, 'linear'); await V.diz('Por fim, voltou para casa, muito feliz.', 3.3);

  // 8 · pensar
  await V.corta(() => { fundo(); const m = mar({ r: 4.9, y: 0, fundo: .35 }); P.poe(em(cilindro(4.92, .42, '#1489C2', { bis: .1, n: 72 }), 0, -.45, 0), m); P.cada(dt => m.anda(dt)); em(sol(), -3.2, 2.9, -2); bc = barco(); P.poe(em(bc, -.6, 0, 0, { esc: 1.15 })); g = gato(); P.poe(em(g, -.3, .23, .1)); b = balao(); P.poe(em(b, .18, .86, .3)); V.camara({ para: [.2, .65, 0], cabe: [8, 4.5], az: 0, el: 14 }); P.cada((dt, t) => { const y = .04 * Math.sin(t * 2.2); bc.position.y = y; g.position.y = .23 + y; b.position.y = .86 + y; }); });
  V.deriva(.8); await V.pensa('Que problema podia acontecer a seguir?', { cls: 'baixo', diz: 'Pensa tu. Que problema podia acontecer a seguir?' });
  const w = baleia(); P.poe(em(w, 2.6, -1.8, -.2, { rot: [0, 200, 0] })); V.som('agua'); P.vai(w, { pos: [2.55, .25, -.2] }, 900, 'mola'); l = V.letreiro('<b>Uma ideia:</b> surgia uma baleia curiosa', 'meia'); await V.diz('Uma ideia: surgia uma baleia curiosa.', 3.2);
  P.vai(w, { pos: [2.6, -2, -.2] }, 700, 'entra'); V.som('desce'); P.vai(bc.vela, { esc: [.3, .75, 1] }, 900); await l.poe('<b>Outra ideia:</b> o vento parava'); await V.diz('Outra ideia: o vento parava. E tu, qual escolhes?', 4);

  // 9 · resumo
  let pr; await V.corta(async () => { V.estudio('#FFC2BC'); V.enfeites(['estrela', 'bola'], { c: '#FFE6E5' }); V.sol([0, 0, 0], 4); V.camara({ para: [-1.6, .95, 0], cabe: [5.8, 3.25], az: 0, el: 10 }); pr = await V.pip({ pos: [.45, 0, 0], az: -14 }); }); pr.festa();
  await V.resumo('Já sabes!', ['<b>Introdução</b>: quem, onde e quando.', '<b>Desenvolvimento</b>: o problema.', '<b>Conclusão</b>: a solução e o fim.'], { diz: ['Na introdução, quem, onde e quando.', 'No desenvolvimento, o problema.', 'Na conclusão, a solução e o fim.'] }); pr.acena(3); await V.espera(1.2);
} };
