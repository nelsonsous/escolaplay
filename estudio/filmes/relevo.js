// A viagem de uma gota de água: relevo e rios (3.º ano, Estudo do Meio)
import { em, grupo, esfera, cilindro, toro, torno, arvore, casa, nuvem } from '../../app/tres/pecas3.js'; import { terreno, fbm, fita, curva, mar, monte, passo01, aLinha } from '../../app/tres/terreno.js';
const mist = (a, b, k) => a + (b - a) * k, lim = k => Math.min(1, Math.max(0, k)), S = Math.sin;
const ponto = (L, k) => { const x = lim(k) * (L.length - 1), i = Math.min(L.length - 2, Math.floor(x)), f = x - i; return [mist(L[i][0], L[i + 1][0], f), mist(L[i][1], L[i + 1][1], f)]; };
const RIO = curva([[-7, -1.25], [-6, -.5], [-5, -.4], [-3.9, .2], [-2.8, 0], [-1.6, .5], [-.4, .55], [.7, 1], [2.1, .45], [3.4, .9], [4.8, 1.3], [6, .8], [7.4, .95]], 160);
const AFL = curva([[1.6, -3.5], [.8, -2.4], [.95, -1.2], [.3, -.1], [.7, 1]], 60);
const PLANALTO = (x, z) => 1.35 * passo01(1.2, .82, Math.hypot((x + 2.5) / 2.2, (z + 3.5) / 1.6));
function solo() {
  const base = (x, z) => {
    const picos = [[-8.3, -2.7, 2.9, 1.3], [-6.3, -3.4, 2.4, 1.2], [-8.6, .2, 2.3, 1.3], [-7.4, 2.7, 1.8, 1.4]].map(([cx, cz, a, r]) => monte(x, z, cx, cz, a, r, 1.5)), alto = Math.max(...picos), soma = picos.reduce((a, b) => a + b);
    let h = .26 + alto + .22 * (soma - alto) + monte(x, z, -6.8, -1.2, 1, 1.6) + monte(x, z, -4.1, -1.8, 1.35, 1) + monte(x, z, -3.6, 2.1, 1.25, 1.05) + monte(x, z, -1.9, 2.8, .7, .9) + monte(x, z, 1.8, -4.2, .9, 1.2) + monte(x, z, 4.2, -3.6, .6, 1) + fbm(x * 2, z * 2, 3, 9) * .1 * (1 + alto);
    h = Math.max(h, .26 + PLANALTO(x, z) + .02 * fbm(x * 3, z * 3, 2, 4));
    const costa = 6.35 + .45 * S(z * 1.1 + .6), m = passo01(costa + .45, costa - .35, x); return m * h - (1 - m) * .45;
  };
  const cama = (L, y0, y1, larg) => f => (x, z) => { const h = f(x, z), { d, k } = aLinha(x, z, L); if (d > larg) return h; const a = mist(y0, y1, k ** .6); return Math.min(h, a + (h - a) * passo01(.12, larg, d)); };
  return cama(AFL, base(...AFL[0]) - .06, .18, .6)(cama(RIO, base(...RIO[0]) - .08, -.12, .8)(base));
}
/** A gotinha, com cara. A origem é a base. */
function gota() {
  const g = grupo(torno([[0, 0], [.2, .025], [.3, .16], [.3, .28], [.22, .44], [.1, .6], [0, .7]], '#3FC1FF', { rug: .15 }), [-1, 1].map(l => [em(esfera(.075, 'branco', { esc: [1, 1.15, .5] }), l * .11, .32, .265), em(esfera(.04, 'preto'), l * .11, .315, .305), em(esfera(.013, 'branco'), l * .11 + .015, .335, .343), em(esfera(.035, '#FF8FA3', { esc: [1, .6, .35] }), l * .2, .22, .24)]), em(toro(.07, .016, 'tinta', { arco: 180 }), 0, .23, .3, { rot: [0, 0, 180] }), em(esfera(.035, '#E4F8FF', { esc: [.7, 1.6, .5] }), -.1, .5, .15, { rot: [0, 0, -30] }));
  return g;
}

export default { ano: 3, disc: 'em', poster: 2.6, async filme(P, V) {
  const { T } = V, v = (x, y, z) => new T.Vector3(x, y, z), f = solo(), yy = (x, z) => Math.max(0, f(x, z));
  let ag, rios, pin, K = 0, g, salta = 0, cam;
  const posGota = () => { const [x, z] = ponto(RIO, K); return v(x, yy(x, z) + .06, z); };
  const olha = (o, s = 0) => { cam = { ...cam, ...o }; return V.camara(cam, s); };
  const paisagem = () => {
    P.fundo('#8FD0FF', '#E4F7FF'); P.sombra(-.71, 60); V.sol([0, 0, 0], 11);
    const pinta = (h, x, z, i) => h < .08 ? '#F6DE9E' : h > 2.35 + .2 * fbm(x * 4, z * 4, 2, 2) ? '#F7FBFF' : PLANALTO(x, z) > 1.25 && h < 1.75 ? '#AFC052' : i > .4 || h > 1.75 ? '#A87C5C' : h > .9 ? '#3F9E4C' : h > .5 ? '#5CB84F' : fbm(x * 1.6, z * 1.6, 2, 7) > .1 ? '#77CB55' : '#8FD866';
    P.poe(terreno({ x: [-10.5, 9.5], z: [-6, 5], n: 230, f, pinta, base: -.7, camadas: [['#C98B52', .25], ['#A66A3F', 99]] }));
    const m = mar({ r: 11, y: 0, f, fundo: .35 }); m.geometry.dispose(); m.geometry = new T.PlaneGeometry(60, 10.98).rotateX(-Math.PI / 2).translate(35.445, 0, -.5); P.poe(m, em(new T.Mesh(new T.BoxGeometry(60, .68, 10.98), new T.MeshStandardMaterial({ color: '#1489C2', roughness: .4 })), 35.48, -.37, -.5));
    const rio = fita(f, RIO, { larg: [.07, .34], sobe: .05, corre: .8 }), afl = fita(f, AFL, { larg: [.06, .15], sobe: .058, corre: .8 }); P.poe(rio, afl); rios = [rio, afl];
    P.poe(em(esfera(.24, '#2FB4EC', { esc: [1.3, .32, 1.3], rug: .15 }), RIO[0][0], f(...RIO[0]) + .04, RIO[0][1]), ...[[-.22, .05], [.02, -.24], [-.2, -.2]].map(([dx, dz]) => em(esfera(.13, '#7E8BA3', { esc: [1, .8, 1] }), RIO[0][0] + dx, f(RIO[0][0] + dx, RIO[0][1] + dz) + .05, RIO[0][1] + dz)));
    const planta = (o, x, z) => { if (f(x, z) > .1 && aLinha(x, z, RIO).d > .62 && aLinha(x, z, AFL).d > .4) P.poe(em(o, x, f(x, z) - .03, z)); };
    for (let i = 0; i < 90; i++) { const x = -9.8 + ((i * .618) % 1) * 15, z = -5.4 + ((i * .414 + .13) % 1) * 9.8, h = f(x, z); if (h < 1.7 && !(x > .2 && x < 5.6 && z > -.8 && z < 3.6 && i % 3) && PLANALTO(x, z) < .1) planta(arvore(.34 + .12 * ((i * .29) % 1), h > .7 ? 'pinheiro' : 'bola', i % 2 ? '#2E9E57' : '#23B26D'), x, z); }
    [[2.2, 2.3, 'coral', 20], [2.9, 2.8, 'azul', -15], [3.7, 2.4, 'laranja', 8], [4.6, -.2, 'coral', -25]].forEach(([x, z, t, a]) => { const c = casa(.36, { teto: t }); c.rotation.y = a * Math.PI / 180; planta(c, x, z); });
    const nuv = [[-7.5, 4, -3, .6], [-1, 4.2, -4.5, .5], [5, 3.6, -3, .65]].map(([x, y, z, s]) => P.poe(em(nuvem(s), x, y, z)));
    g = P.poe(gota());
    P.cada((dt, t) => { m.anda(dt); rio.anda(dt); afl.anda(dt); nuv.forEach((o, i) => { o.position.x += .12 * dt * (i % 2 ? 1 : -1); }); const q = posGota(); g.position.set(q.x, q.y + .05 * Math.abs(S(t * 5)) + salta, q.z); g.rotation.z = .07 * S(t * 5); g.scale.set(1 + .03 * S(t * 10), 1 - .04 * S(t * 10), 1); });
  };
  /** A gota avança no rio e a câmara vai atrás dela. */
  const anda = (ate, s, o = {}, dx = 0) => { const a = K, p0 = cam.para, c0 = cam.cabe, c1 = o.cabe || c0, e0 = cam.el, e1 = o.el ?? e0, a0 = cam.az, a1 = o.az ?? a0; return P.anima(s * 1000, k => { K = mist(a, ate, k); const q = posGota(), m = lim(k * s / 1.2), w = m * m * (3 - 2 * m); cam = { para: [mist(p0[0], q.x + dx, w), mist(p0[1], q.y + .3, w), mist(p0[2], q.z, w)], cabe: [mist(c0[0], c1[0], w), mist(c0[1], c1[1], w)], el: mist(e0, e1, w), az: mist(a0, a1, w) }; V.camara(cam); }, 'linear'); };
  const nome = (t, x, z, dy = .35, o = {}) => P.rotulo(t, v(x, yy(x, z) + dy, z), { cls: 'forte', ...o });

  // 1 · título
  paisagem(); olha({ para: [-7.3, .9, -.8], cabe: [9.6, 5.4], az: 16, el: 30 }); V.camara({ az: 6 }, 4, 'linear');
  const tit = V.titulo('A viagem de uma gota', 'Estudo do Meio'); tit.e.style.cssText += 'background:rgba(255,255,255,.94);border-radius:40px;padding:34px 40px;width:640px;left:50px';
  await V.diz('Esta gotinha vai viajar até ao mar.', 3.6); tit.sai();

  // 2 · a serra
  let f1 = V.diz('Aqui é uma serra: várias montanhas seguidas.', 4); olha({ para: [-7.4, 1.4, -1.4], cabe: [8, 4.5], az: -8, el: 24 }, 1.6); await V.espera(1.1); let r = [P.rotulo('serra', v(-8.5, 2.35, -1.2), { cls: 'forte' })]; V.som('pop'); await f1;

  // 3 · a nascente
  r.forEach(x => x.tira()); f1 = V.diz('A gota sai da nascente: aqui começa o rio.', 4); olha({ para: [RIO[0][0] + .3, f(...RIO[0]) + .3, RIO[0][1]], cabe: [4, 2.25], az: 0, el: 34 }, 1.4); await V.espera(1); V.som('agua'); salta = -.5; await P.anima(700, k => { salta = -.5 * (1 - k) + .55 * S(Math.PI * k); }, 'linear'); salta = 0; V.som('plim'); r = [nome('nascente', RIO[0][0] - .75, RIO[0][1], .35)]; await f1;

  // 4 · o planalto
  r.forEach(x => x.tira()); f1 = V.diz('Ali adiante, alto e quase plano, há um planalto.', 4.2); olha({ para: [-2.5, 1.3, -3.2], cabe: [7.4, 4.15], az: 4, el: 24 }, 1.5); await V.espera(1.3); r = [nome('planalto', -2.5, -3.5, .55)]; V.som('pop'); await f1;

  // 5 · o vale
  r.forEach(x => x.tira()); olha({ para: [RIO[0][0], f(...RIO[0]) + .3, RIO[0][1]], cabe: [5, 2.8], az: 0, el: 36 }, .9); await V.espera(.9);
  f1 = V.diz('A água desce e passa num vale, entre montes.', 4.8); await anda(.255, 3.6, { cabe: [7.6, 4.3], el: 44 }); r = [nome('monte', -4.4, -1.2, .05), nome('monte', -3.3, 2.3, 0), P.rotulo('vale', v(posGota().x + 1.25, posGota().y + .4, posGota().z), { cls: 'forte' })]; V.som('pop'); await f1;

  // 6 · leito e margens
  r.forEach(x => x.tira()); f1 = V.diz('O rio corre no leito, entre duas margens.', 4); await anda(.4, 2, { cabe: [4.2, 2.36], el: 48 });
  const q = posGota(); r = [nome('margem', q.x + .15, q.z - .62, .2), nome('margem', q.x + .15, q.z + .68, .2), P.rotulo('leito', v(q.x + 1.05, yy(q.x + 1.05, q.z) + .15, q.z + .05), { cls: 'forte' })]; V.som('pop'); await f1;

  // 7 · o afluente
  r.forEach(x => x.tira()); f1 = V.diz('Chega um afluente: um rio que entra noutro.', 4.2); await anda(.515, 2.3, { cabe: [6.4, 3.6], el: 46 }, .3); r = [nome('afluente', .9, -1.4, .4)]; V.som('agua'); const bolha = P.poe(em(esfera(.14, '#7FDBFF'), 0, -9, 0)); await P.anima(1700, k => { const [x, z] = ponto(AFL, .3 + .7 * k); bolha.position.set(x, yy(x, z) + .17, z); }, 'linear'); P.tira(bolha); V.som('plim'); salta = 0; await P.anima(450, k => { salta = .35 * S(Math.PI * k); }, 'linear'); await f1;

  // 8 · a planície
  r.forEach(x => x.tira()); f1 = V.diz('Agora é uma planície: terreno plano e baixo.', 4.6); await anda(.72, 3, { cabe: [7.4, 4.15], el: 30 }); r = [nome('planície', posGota().x - 1.9, posGota().z + .95, .25)]; V.som('pop'); await f1;

  // 9 · a foz
  r.forEach(x => x.tira()); f1 = V.diz('Na foz, o rio acaba e entra no mar.', 4.8); await anda(.945, 3.2, { cabe: [6, 3.4], el: 40 }); V.som('certo'); r = [nome('foz', 6.35, .8, .95), nome('mar', 7.9, 2.2, .35)]; await f1;

  // 10 · a viagem toda
  r.forEach(x => x.tira()); olha({ para: [-.6, .4, -.4], cabe: [20.5, 11.5], az: 0, el: 40 }, 2); f1 = V.diz('Da nascente à foz, a água vai sempre a descer.', 4.4); await V.espera(1.8); r = [nome('nascente', ...RIO[0], .7), nome('foz', 6.4, .9, .6)]; V.som('sobe'); K = 0; await P.anima(2500, k => { K = .945 * k; }, 'suave'); await f1;

  // 11 · pensar
  r.forEach(x => x.tira()); olha({ para: [-2.6, .5, -2.6], cabe: [9, 5.1], az: -10, el: 28 }, 1.3); await V.espera(1.1);
  await V.pensa('Alto e quase plano. Como se chama?', { cls: 'baixo', diz: 'Pensa tu. Um terreno alto e quase plano. Como se chama?' });
  V.som('certo'); olha({ para: [-2.5, 1.1, -3.2], cabe: [7.4, 4.15], az: 0 }, 1.2); r = [nome('planalto', -2.5, -3.5, .55)]; const l = V.letreiro('É um <b>planalto</b>', 'meia'); await V.diz('É um planalto. A planície também é plana, mas é baixa.', 4.6); l.sai();

  // 12 · resumo
  let pr; await V.corta(async () => { V.estudio('#A9E5C1'); V.enfeites(['estrela', 'bola'], { c: '#DDF5E7' }); V.sol([0, 0, 0], 4); V.camara({ para: [-1.6, .95, 0], cabe: [5.8, 3.25], az: 0, el: 10 }); pr = await V.pip({ pos: [.45, 0, 0], az: -14 }); const gg = gota(); P.poe(em(gg, -.35, 0, .4, { esc: .8 })); P.nasce(gg, 500, 200); P.cada((dt, t) => { gg.position.y = .06 * Math.abs(S(t * 4)); }); }); pr.festa();
  await V.resumo('Já sabes!', ['O rio nasce na <b>nascente</b>.', 'Um <b>afluente</b> entra noutro rio.', 'O rio acaba na <b>foz</b>.'], { diz: ['O rio nasce na nascente.', 'Um afluente entra noutro rio.', 'O rio acaba na foz.'] }); pr.acena(3); await V.espera(1);
} };
