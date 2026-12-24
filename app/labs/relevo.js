// Relevo e rios. 3.º ano: uma ilha e a viagem do rio. 7.º ano: curvas de nível e perfil; o rio, os V das curvas e o litoral.
import { T } from '../tres/motor.js';
import { em, grupo, esfera, cilindro, cone, forma, mat, arvore, casa, nuvem, pino, cor } from '../tres/pecas3.js';
import { terreno, fbm, fita, curva, mar, monte, passo01, aLinha } from '../tres/terreno.js';
import { limita, num } from '../nucleo/util.js';

const S = Math.sin, C = Math.cos, PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z), mist = (a, b, k) => a + (b - a) * k;
const ponto = (L, k) => { const x = limita(k, 0, 1) * (L.length - 1), i = Math.min(L.length - 2, Math.floor(x)), f = x - i; return [mist(L[i][0], L[i + 1][0], f), mist(L[i][1], L[i + 1][1], f)]; };
/** Barquinho de papel. */
const barco = () => grupo(em(forma([[-.26, .12], [.26, .12], [.15, 0], [-.15, 0]], .2, 'branco', { r: .02 }), 0, 0, -.1), em(forma([[-.13, .12], [.13, .12], [0, .38]], .05, 'branco', { r: .012 }), 0, 0, -.025), em(forma([[0, .37], [.1, .34], [0, .31]], .03, 'coral', { r: .008 }), 0, .02, -.015));

export default {
  async criar(P, ui, { unidade }) { return unidade === 'relevo' ? curvas(P, ui) : unidade === 'rios-litoral' ? litoral(P, ui) : ilha(P, ui); },
};

// ═════════════════════════════ 3.º ano: a ilha ═════════════════════════════
function ilha(P, ui) {
  P.fundo('#CFF5DC', '#A9E9F2');
  const R = 3.1, RIO = curva([[-.5, -1.22], [-.1, -.8], [-.45, -.25], [-.05, .35], [.5, .85], [.25, 1.5], [.55, 2], [.45, 2.95]], 90), AFL = curva([[1.45, -.55], [1.0, -.25], [.55, -.15], [.25, .2], [.06, .48]], 40);
  const solo = (x, z) => { const r = Math.hypot(x, z) * (1 + .09 * fbm(x * .9, z * .9, 3, 4)), m = passo01(R * .93, R * .66, r), h = .24 + monte(x, z, -.55, -1.55, 1.75, .9, 1.5) + monte(x, z, 1.4, -1.2, 1.05, .72, 1.6) + monte(x, z, -1.85, .25, .48, .6) + fbm(x * 2.3, z * 2.3, 3, 9) * .12 * (1 + monte(x, z, -.3, -1.4, 2, 1.3)); return m * h - (1 - m) * .34; };
  const cama = (L, y0, y1, larg) => f => (x, z) => { const h = f(x, z), { d, k } = aLinha(x, z, L); if (d > larg) return h; const a = mist(y0, y1, k ** .75); return Math.min(h, a + (h - a) * passo01(.07, larg, d)); };
  const y0 = solo(...RIO[0]) - .06, f = cama(AFL, solo(...AFL[0]) - .05, .25, .34)(cama(RIO, y0, -.1, .55)(solo));
  const pinta = (h, x, z, i) => h < .11 ? '#F6DE9E' : h > 1.42 + .12 * fbm(x * 5, z * 5, 2, 2) ? '#F7FBFF' : h > .9 || i > .42 ? '#9A7456' : h > .55 ? '#4FAE4E' : fbm(x * 2, z * 2, 2, 7) > .1 ? '#6CC551' : '#84D464';
  const ter = P.poe(terreno({ redondo: R, n: 150, f, pinta, base: -.6, camadas: [['#C98B52', .22], ['#A66A3F', 99]] })), agua = P.poe(mar({ r: 3.55, y: 0, f, fundo: .3 }));
  P.poe(em(cilindro(3.56, .55, '#1489C2', { bis: .1, n: 80 }), 0, -1.16, 0));
  const rio = P.poe(fita(f, RIO, { larg: [.045, .17], sobe: .035, corre: .7 })), afl = P.poe(fita(f, AFL, { larg: [.03, .08], sobe: .04, corre: .7 }));
  P.poe(em(esfera(.12, '#BEEBFF', { esc: [1.2, .5, 1.2] }), RIO[0][0], f(...RIO[0]) + .02, RIO[0][1]));
  const em_ = (o, x, z, dy = -.02) => P.poe(em(o, x, f(x, z) + dy, z));
  [[-1.15, -.45], [-1.45, -.3], [-1.05, -.15], [1.75, .1], [2.05, -.25], [1.6, .4], [-2.1, -.7], [-1.9, -1], [2.1, -.7], [-1.5, .95], [1.45, 1.55], [.85, -1.95], [.45, -2.2]].forEach(([x, z], i) => em_(arvore(.34 + .1 * (i % 3) / 2, i % 3 === 1 ? 'pinheiro' : 'bola', i % 2 ? '#2E9E57' : '#23B26D'), x, z));
  [[-.95, 1.35, 'coral', 24], [-.45, 1.75, 'azul', -8], [1.2, .9, 'coral', -30], [-.95, .75, 'laranja', 12]].forEach(([x, z, t, a]) => em_(casa(.26, { teto: t }), x, z).rotation.y = a * PI / 180);
  const nuv = [[-2.3, 2.5, -1.4, .38], [2.2, 2.2, -1.8, .46]].map(([x, y, z, s]) => P.poe(em(nuvem(s), x, y, z)));
  const bar = P.poe(barco()), poeBarco = k => { const [x, z] = ponto(RIO, k), [x2, z2] = ponto(RIO, k + .03); bar.position.set(x, Math.max(0, f(x, z)) + .05, z); bar.rotation.y = Math.atan2(-(z2 - z), x2 - x) * .4; };
  poeBarco(0);
  const rot = (t, x, z, dy = .25, c = '') => P.rotulo(t, V(x, Math.max(0, f(x, z)) + dy, z), c ? { cls: c } : {}).ve(false);
  const RR = { nascente: rot('nascente', ...RIO[0], .4), margem: rot('margem', RIO[35][0] - .55, RIO[35][1] + .05, .1), leito: rot('leito', RIO[48][0] + .25, RIO[48][1], .15), afluente: rot('afluente', AFL[10][0] + .15, AFL[10][1], .3), foz: rot('foz', RIO[78][0] + .05, RIO[78][1] + .2, .25) };
  const relevo = [rot('montanha', -.55, -1.55, .45), rot('monte', -1.85, .25, .35), rot('vale', -.3, -.45, .5), rot('planície', -.9, 1.15, .65)];
  let k = 0, indo = false, chegou = false, nomes = false, tocado = '', vez = 0;
  const alt = () => Math.round(limita(Math.max(0, f(...ponto(RIO, k))) / y0, 0, 1) * 80) * 10;
  const info = ui.info(''), GERAL = { para: [0, .3, .15], cabe: [6, 5.8] };
  P.olha({ ...GERAL, az: 0, el: 40, elMin: 15, elMax: 80, azMin: -70, azMax: 70 });
  const acende = () => { RR.nascente.ve(chegou || indo || tocado === 'nascente'); RR.margem.ve(chegou || (indo && k > .25)); RR.leito.ve(chegou || (indo && k > .38)); RR.afluente.ve(chegou || (indo && k > .5) || tocado === 'afluente'); RR.foz.ve(chegou || (indo && k > .86) || tocado === 'foz'); relevo.forEach(r => r.ve(nomes && !indo && !chegou)); };
  const repoe = () => { vez++; indo = chegou = false; tocado = ''; k = 0; poeBarco(0); acende(); P.olha(GERAL, 500); info.poe('A ilha tem montanha, vale, planície e um rio.'); };
  const segue = async (ms = 14000) => {
    if (indo) return; const eu = ++vez; indo = true; chegou = false; tocado = ''; k = 0; nomes = false; bts.lista[1].classList.remove('on'); P.som('agua');
    P.olha({ para: [RIO[0][0], 1, RIO[0][1]], cabe: [3, 2.8] }, 900); poeBarco(0); acende(); info.poe(`O barco está na **nascente**. Altitude: **${alt()} m**.`); await P.anima(1000, () => {}); if (eu !== vez) return;
    await P.anima(ms, x => { if (eu !== vez) return; k = x; poeBarco(k); P.olha({ para: [bar.position.x, bar.position.y, bar.position.z] }); acende(); info.poe(`A água **desce**. Altitude: **${alt()} m**.`); }, 'linear'); if (eu !== vez) return;
    indo = false; chegou = true; P.som('certo'); acende(); info.poe('Chegou à **foz**, no mar. Altitude: **0 m**.'); P.olha(GERAL, 1200);
  };
  const bts = ui.botoes([{ t: 'Seguir o rio', i: 'play', f: () => segue() }, { t: 'Nomes', i: 'olho', f: e => { nomes = !nomes; e.classList.toggle('on', nomes); chegou = false; acende(); } }]);
  const toca = id => { if (indo) return; tocado = id; chegou = false; acende(); info.poe({ nascente: 'A **nascente**: é aqui que o rio começa.', afluente: 'Um **afluente**: um rio que entra noutro.', foz: 'A **foz**: é aqui que o rio acaba.', rio: 'O rio principal corre no **leito**, entre duas **margens**.' }[id]); };
  P.toca([ter, agua, rio, afl], (o, p) => { const d = q => Math.hypot(p.x - q[0], p.z - q[1]); toca(d(RIO[0]) < .42 ? 'nascente' : d(RIO[80]) < .55 ? 'foz' : aLinha(p.x, p.z, AFL).d < .28 && aLinha(p.x, p.z, RIO).d > .14 ? 'afluente' : 'rio'); P.som('escolhe'); });
  P.cada((dt, t) => { agua.anda(dt); rio.anda(dt); afl.anda(dt); nuv.forEach((o, i) => o.position.x += S(t * .3 + i * 2) * .0012); if (!indo) bar.position.y = Math.max(0, f(...ponto(RIO, k))) + .05 + S(t * 3) * .012; });
  repoe();
  return { segue, toca, repoe, desafios: [
    { texto: 'Segue o rio desde a **nascente** até à **foz**.', prepara: repoe, feito: () => chegou, resolve: () => segue(1500), depois: 'O rio nasce na montanha e acaba no mar, na **foz**.' },
    { texto: 'A água do rio vai a subir ou a descer?', pergunta: true, ops: ['A subir', 'A descer', 'Fica parada'], certa: 1, depois: 'A **descer**. A água corre sempre para os sítios mais baixos.' },
    { texto: 'Toca no sítio onde o rio **nasce**.', prepara: repoe, feito: () => tocado === 'nascente', resolve: () => toca('nascente'), depois: 'É a **nascente**, no alto da montanha.' },
    { texto: 'Agora toca num **afluente**.', prepara: repoe, feito: () => tocado === 'afluente', resolve: () => toca('afluente'), depois: 'O **afluente** é um rio mais pequeno que entra no rio principal.' },
  ] };
}

// ═════════════════════════════ 7.º ano: curvas de nível ═════════════════════════════
function curvas(P, ui) {
  P.fundo('#BDEFEA', '#E9FBF6');
  const f = (x, z) => { const dx = x + .9, a = 1.9 * Math.exp(-(((dx / (dx < 0 ? .68 : 1.95)) ** 2 + (z / 1.15) ** 2) ** 1.15)), b = 1.05 * monte(x, z, 1.75, -.55, 1, .85); return .12 + Math.max(a, b) + .22 * Math.min(a, b) + .035 * fbm(x * 1.6, z * 1.6, 3, 5); };
  const BANDA = [[.4, '#3FA95A'], [.8, '#8CC850'], [1.2, '#E9D45E'], [1.6, '#E39B45'], [1.85, '#B06A38'], [9, '#F4EFE6']], pinta = h => BANDA.find(b => h < b[0])[1];
  const ter = P.poe(terreno({ x: [-3.1, 3.1], z: [-2.2, 2.2], n: 170, f, pinta, base: -.55, camadas: [['#A66A3F', .3], ['#7A4A2C', 99]], rug: .9 }));
  P.sombra(-.56);
  const bandeira = P.poe(grupo(cilindro(.025, .55, 'cinzae'), em(forma([[0, 0], [.34, .1], [0, .2]], .03, 'coral', { r: .008 }), .02, .34, -.015))); bandeira.position.set(-.9, f(-.9, 0) - .02, 0);
  const arvs = [[-2.6, 1.6], [-2.35, 1.85], [2.55, 1.4], [2.75, 1.05], [.9, 1.75], [2.6, -1.7], [-2.7, -1.75]].map(([x, z]) => P.poe(em(arvore(.34, 'pinheiro', '#2E9E57'), x, f(x, z) - .02, z)));
  const linha = Array.from({ length: 90 }, (_, i) => [-3.05 + 6.1 * i / 89, 0]), corte = P.poe(fita(f, linha, { larg: [.035, .035], cor: '#E5203A', sobe: .03, corre: 0 })); corte.visible = false;
  const rA = P.rotulo('A', V(-2.85, f(-2.85, 0) + .3, 0), { cls: 'forte' }).ve(false), rB = P.rotulo('B', V(2.85, f(2.85, 0) + .3, 0), { cls: 'forte' }).ve(false);
  let eq = 20, linhas = false, cima = false, perfil = false, achou = false;
  const info = ui.info(''), g = ui.grafico({ x: [0, 1200, 'distância (m)', 300], y: [0, 250, 'altitude (m)', 100], alt: 122 });
  g.linha('p', linha.map(([x, z]) => [(x + 3.05) / 6.1 * 1200, f(x, z) * 100]), 'k1', { area: true }); g.nota('a', 70, 215, 'A'); g.nota('b', 1140, 215, 'B'); g.el.style.display = 'none';
  const cotas = [];
  const poeCotas = () => { cotas.splice(0).forEach(r => r.tira()); if (!linhas) return; const alvo = eq === 40 ? [.8, .4] : eq === 20 ? [1.4, 1, .4] : [1.5, 1, .5]; alvo.forEach((h, i) => { const z = [-.62, 0, .62][i] ?? .62; let x = -.9; while (x < 3 && f(x, z) > h) x += .01; cotas.push(P.rotulo(`${Math.round(h * 100)} m`, V(x, f(x, z), z)).ve(cima)); }); };
  const diz = () => info.poe(!linhas ? 'Liga as **curvas de nível**. Altura exagerada para se ver.' : `Equidistância: **${eq} m** entre curvas seguidas.`);
  const poeLinhas = v => { linhas = v; ter.curvas({ passo: eq / 100, larg: v ? 1.5 : 0, forte: 1 }); bts.lista[0].classList.toggle('on', v); poeCotas(); diz(); };
  const poeEq = v => { eq = v; sel.poe(v); poeLinhas(true); };
  const GERAL = { para: [0, .55, 0], cabe: [6.3, 4.5] };
  P.olha({ ...GERAL, az: -18, el: 32, elMin: 6, elMax: 89.3, azMin: -75, azMax: 75 });
  const poeCima = v => { cima = v; bts.lista[1].classList.toggle('on', v); bts.lista[1].querySelector('span').textContent = v ? 'Em 3D' : 'De cima'; P.olha(v ? { az: 0, el: 89.2, para: [0, .6, 0], cabe: [6.5, 4.8] } : { az: -18, el: 32, ...GERAL }, 1100); [...arvs, bandeira].forEach(o => o.visible = !v); cotas.forEach(r => r.ve(v)); };
  const poePerfil = v => { perfil = v; bts.lista[2].classList.toggle('on', v); corte.visible = v; rA.ve(v); rB.ve(v); g.el.style.display = v ? '' : 'none'; info.style.display = sel.style.display = v ? 'none' : ''; };
  const bts = ui.botoes([{ t: 'Curvas', i: 'camadas', f: () => poeLinhas(!linhas) }, { t: 'De cima', i: 'olho', f: () => poeCima(!cima) }, { t: 'Perfil', i: 'montanha', f: () => poePerfil(!perfil) }]);
  const sel = ui.escolha({ t: 'Equidistância', ops: [[10, '10 m'], [20, '20 m'], [40, '40 m']], valor: 20, f: poeEq });
  const alfinete = P.poe(pino('coral', .8)); alfinete.visible = false;
  const rp = P.rotulo('', alfinete, { cls: 'forte', dy: .75 }).ve(false);
  const toca = p => { const e = .04, d = Math.hypot(f(p.x + e, p.z) - f(p.x - e, p.z), f(p.x, p.z + e) - f(p.x, p.z - e)) / (2 * e); alfinete.visible = true; alfinete.position.set(p.x, f(p.x, p.z), p.z); const forte = d > 1.6; if (forte) { achou = true; P.som('certo'); } else P.som('quase'); rp.poe(forte ? 'declive forte' : d > .6 ? 'declive médio' : 'declive suave').ve(true); info.poe(forte ? 'Aqui as curvas estão **muito juntas**: a altitude muda muito em pouca distância.' : `Aqui as curvas estão ${d > .6 ? 'mais ou menos' : 'muito'} **afastadas**. Procura onde se apertam.`); };
  P.toca(ter, (o, p) => toca(p));
  const repoe = () => { alfinete.visible = false; rp.ve(false); achou = false; poePerfil(false); poeCima(false); diz(); };
  repoe();
  return { toca, poeLinhas, poeCima, poePerfil, poeEq, desafios: [
    { texto: 'Liga as **curvas de nível** e vê o terreno **de cima**, como num mapa.', prepara: () => { repoe(); poeLinhas(false); }, feito: () => linhas && cima, resolve: () => { poeLinhas(true); poeCima(true); }, depois: 'É um mapa topográfico: cada curva une pontos com a **mesma altitude**. As cores são as do mapa hipsométrico.' },
    { texto: 'No mapa, **toca** onde o declive é mais forte.', prepara: () => { repoe(); poeLinhas(true); poeCima(true); }, feito: () => achou, resolve: () => toca(V(-1.6, 0, 0)), depois: 'Do lado **oeste** do monte maior as curvas estão juntas: declive forte. Do outro lado estão afastadas.' },
    { texto: 'Passas a equidistância de 20 m para **10 m**. O que acontece? Experimenta.', pergunta: true, ops: ['O monte fica mais alto', 'Aparecem mais curvas', 'O declive aumenta'], certa: 1, prepara: () => { repoe(); poeEq(20); poeCima(true); }, depois: 'Há **mais curvas**, mas o terreno é o mesmo: só muda o intervalo de altitude entre elas.' },
    { texto: 'Abre o **perfil A–B**. De que lado desce o monte maior mais depressa?', pergunta: true, ops: ['Do lado de A', 'Do lado de B', 'São iguais'], certa: 0, prepara: () => { repoe(); poeLinhas(true); }, depois: 'Do lado de **A**. No perfil a linha é quase a pique; no mapa são as curvas apertadas.' },
  ] };
}

// ═════════════════════════════ 7.º ano: rios e litoral ═════════════════════════════
function litoral(P, ui) {
  P.fundo('#BDEFEA', '#E9FBF6');
  const RIO = curva([[-.35, -3.1], [-.05, -2.2], [-.45, -1.3], [.0, -.4], [-.3, .5], [.05, 1.4], [-.1, 2.3], [-.05, 3.1]], 110), AF1 = curva([[-2.4, -2.1], [-1.5, -1.75], [-.9, -1.5], [-.38, -1.12]], 40), AF2 = curva([[2.2, -1.2], [1.35, -.75], [.7, -.55], [.02, -.2]], 40);
  const costa = x => mist(1.55, 2.35, passo01(.5, 1.5, x)) + .12 * fbm(x * 2, 3, 2, 8), vale = (h, x, z, L, a, b, m0, m1) => { const { d, k } = aLinha(x, z, L); return Math.min(h, mist(a, b, k) + mist(m0, m1, k) * Math.sqrt(d * d + .006)); };
  const f = (x, z) => { let h = .22 + Math.max(0, 1.7 - z) * .34 + .1 * fbm(x * 1.3, z * 1.3, 3, 6) + passo01(.7, 1.9, x) * .38; const r = aLinha(x, z, RIO); h = Math.min(h, mist(.95, -.06, Math.min(1, r.k * 1.18)) + mist(1.15, .12, Math.min(1, r.k * 1.25)) * Math.max(0, Math.sqrt(r.d * r.d + .006) - passo01(.55, .95, r.k) * .38)); h = vale(h, x, z, AF1, 1.75, .75, .8, .8); h = vale(h, x, z, AF2, 1.6, .55, .8, .7); const c = costa(x), arriba = passo01(.55, 1.1, x); return z > c - .9 && r.d > .45 ? mist(mist(Math.min(h, (c - z) * .34), z < c ? h : -.34 - (z - c) * .1, arriba), h, 1 - passo01(c - .9, c - .65, z)) : z > 2.2 ? Math.min(h, -.08 - (z - 2.2) * .3) : h; };
  const pinta = (h, x, z, i) => h < .02 ? '#E9CD8C' : h < .13 && x < .9 ? '#F7E0A0' : i > .5 ? '#8A6448' : h > 1.55 ? '#A97B50' : h > 1.1 ? '#B9B45A' : h > .7 ? '#7DC253' : '#57B458';
  const ter = P.poe(terreno({ x: [-2.8, 2.8], z: [-3, 3.1], n: 180, f, pinta, base: -.75, camadas: [['#A66A3F', .3], ['#7A4A2C', 99]], rug: .9 }));
  P.sombra(-.76);
  const water = P.poe(new T.Mesh(new T.PlaneGeometry(5.58, 6.08), new T.MeshPhysicalMaterial({ color: '#1FA9C9', roughness: .15, clearcoat: .8, transparent: true, opacity: .8 }))); water.rotation.x = -PI / 2; water.position.set(0, 0, .05); water.receiveShadow = true;
  // a água vista de lado, na frente do bloco
  { const q = [], n = 80; for (let i = 0; i < n; i++) { const a = -2.8 + 5.6 * i / n, b = a + 5.6 / n, ya = Math.min(0, f(a, 3.1)), yb = Math.min(0, f(b, 3.1)); q.push(a, 0, 3.105, a, ya, 3.105, b, 0, 3.105, b, 0, 3.105, a, ya, 3.105, b, yb, 3.105); } const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(q, 3)); g.computeVertexNormals(); P.poe(new T.Mesh(g, mat('#1FA9C9', { rug: .15 }))); }
  const rio = P.poe(fita(f, RIO.filter(p => f(...p) > 0), { larg: [.035, .2], sobe: .03, corre: .8 })), afls = [AF1, AF2].map(L => P.poe(fita(f, L, { larg: [.02, .075], sobe: .03, corre: .8 })));
  const poe = (o, x, z, dy = -.02) => { em(o, x, f(x, z) + dy, z); P.poe(o); return o; };
  const coisas = [[-2.3, -.4], [-2.05, -.2], [-2.35, .2], [2.3, .3], [2.0, .55], [2.4, .9], [-1.9, -2.6], [-1.6, -2.75], [1.5, -2.3], [1.85, -2.45], [-2.4, 1], [1.1, -1.7]].map(([x, z], i) => poe(arvore(.34 + (i % 3) * .05, i % 2 ? 'pinheiro' : 'bola', i % 3 ? '#2E9E57' : '#23B26D'), x, z));
  coisas.push(poe(grupo(cilindro(.16, .26, 'branco'), em(cilindro(.15, .22, 'coral'), 0, .26, 0), em(cilindro(.14, .22, 'branco'), 0, .48, 0), em(cilindro(.19, .06, 'tinta'), 0, .7, 0), em(cilindro(.1, .17, 'amareloc', { emis: .7 }), 0, .76, 0), em(cone(.15, .18, 'coral'), 0, .93, 0)), 1.95, 1.9));
  coisas.push(poe(casa(.3, { teto: 'azul' }), -1.45, .85), poe(casa(.3, {}), -1.95, 1.05));
  const boia = P.poe(em(grupo(em(forma([[-.3, .14], [.3, .14], [.18, 0], [-.18, 0]], .2, 'coral', { r: .03 }), 0, 0, -.1), cilindro(.015, .48, 'madeirae'), em(forma([[0, .14], [.24, .14], [0, .42]], .03, 'branco', { r: .008 }), .02, .04, -.015)), 1.3, .02, 2.75));
  let linhas = false, cima = false, chegou = false, nomes = true, vez = 0;
  const rot = (t, x, z, dy = .2) => P.rotulo(t, V(x, Math.max(0, f(x, z)) + dy, z));
  const RS = [rot('montante (mais alto)', -.3, -2.75, .55), rot('jusante', -.55, .75, .45), rot('foz', .0, 2.45, .2), rot('arriba', 1.6, 2.2, .1), rot('praia', -1.3, 1.45, .2), rot('afluente', -1.55, -1.75, .45)];
  const info = ui.info('');
  const GERAL = { para: [0, .35, .1], cabe: [6.4, 6] };
  P.olha({ ...GERAL, az: -16, el: 36, elMin: 8, elMax: 89.3, azMin: -75, azMax: 75 });
  const diz = () => info.poe('Toca no terreno: larga uma **gota de água**.');
  const poeLinhas = v => { linhas = v; ter.curvas({ passo: .18, larg: v ? 1.5 : 0, forte: 1 }); bts.lista[0].classList.toggle('on', v); };
  const poeCima = v => { cima = v; bts.lista[1].classList.toggle('on', v); bts.lista[1].querySelector('span').textContent = v ? 'Em 3D' : 'De cima'; P.olha(v ? { az: 0, el: 89.2, para: [0, .3, .05], cabe: [6.3, 6.6] } : { az: -16, el: 36, ...GERAL }, 1100); coisas.forEach(o => o.visible = !v); RS.forEach((r, i) => r.ve(nomes && !(v && (i === 3 || i === 4)))); };
  const gota = P.poe(esfera(.11, '#BDF0FF', { emis: .35 })); gota.visible = false; let rasto = null;
  /** O caminho de uma gota: desce pelo declive mais forte até a um rio e segue-o até ao mar. */
  const caminho = (x, z) => { const L = [[x, z]]; let rios = [RIO, AF1, AF2]; for (let i = 0; i < 220 && f(x, z) > 0; i++) { const n = rios.map(R => ({ R, ...aLinha(x, z, R) })).sort((a, b) => a.d - b.d)[0]; if (n.d < .1) { let j = Math.ceil(n.k * (n.R.length - 1)); for (; j < n.R.length && f(...n.R[j]) > 0; j++) L.push(n.R[j]); if (n.R !== RIO) { [x, z] = n.R.at(-1); rios = [RIO]; continue; } break; } const e = .06, gx = f(x + e, z) - f(x - e, z), gz = f(x, z + e) - f(x, z - e), m = Math.hypot(gx, gz) || 1; x = limita(x - gx / m * .07, -2.75, 2.75); z = limita(z - gz / m * .07, -2.95, 3.05); L.push([x, z]); } return L; };
  const larga = async (x, z, ms) => {
    if (f(x, z) <= 0) { info.poe('Aí já é mar. Larga a gota em **terra**.'); return; } const eu = ++vez, L = caminho(x, z); chegou = false; if (rasto) P.tira(rasto); rasto = P.poe(fita(f, L.length > 1 ? L : [L[0], L[0]], { larg: [.03, .045], cor: '#E5F9FF', sobe: .07, corre: 1.2 })); const tot = (L.length - 1) * 6; rasto.geometry.setDrawRange(0, 0); gota.visible = true; P.som('agua'); info.poe('A gota corre **para baixo**, atravessando as curvas de nível.');
    await P.anima(ms ?? 1200 + L.length * 30, k => { if (eu !== vez) return; const [a, b] = ponto(L, k); gota.position.set(a, Math.max(0, f(a, b)) + .11, b); rasto.geometry.setDrawRange(0, Math.floor(k * (L.length - 1)) * 6); }, 'linear'); if (eu !== vez) return; chegou = true; P.som('pop'); info.poe(L.at(-1)[1] > 1 ? 'Chegou ao **mar**: desceu até ao rio e foi de montante para jusante.' : 'A gota parou num sítio baixo. Tenta outro ponto.'); void tot;
  };
  const bts = ui.botoes([{ t: 'Curvas', i: 'camadas', f: () => poeLinhas(!linhas) }, { t: 'De cima', i: 'olho', f: () => poeCima(!cima) }, { t: 'Nomes', i: 'etiqueta', on: true, f: e => { nomes = !nomes; e.classList.toggle('on', nomes); RS.forEach(r => r.ve(nomes)); } }]);
  P.toca([ter, water], (o, p) => larga(p.x, p.z));
  const repoe = () => { vez++; chegou = false; gota.visible = false; if (rasto) { P.tira(rasto); rasto = null; } poeCima(false); diz(); };
  P.cada((dt, t) => { rio.anda(dt); afls.forEach(a => a.anda(dt)); rasto?.anda(dt); boia.rotation.z = S(t * 1.6) * .07; boia.position.y = .0 + S(t * 2.1) * .015; });
  repoe(); poeLinhas(false);
  return { larga, poeLinhas, poeCima, f, desafios: [
    { texto: 'Liga as **curvas** e vê **de cima**. Repara nos V junto ao rio.', prepara: () => { repoe(); poeLinhas(false); }, feito: () => linhas && cima, resolve: () => { poeLinhas(true); poeCima(true); }, depois: 'Quando as curvas atravessam um vale, fazem um **V**.' },
    { texto: 'Para onde apontam os **bicos dos V**?', pergunta: true, ops: ['Para as zonas mais altas', 'Para as zonas mais baixas', 'Para o lado'], certa: 0, prepara: () => { repoe(); poeLinhas(true); poeCima(true); }, depois: 'Apontam para **montante**, as zonas mais altas. A água corre no sentido **contrário**, para jusante.' },
    { texto: 'Toca numa zona **alta**, longe do rio, e segue a gota até ao mar.', prepara: () => { repoe(); poeLinhas(true); }, feito: () => chegou && gota.position.z > 1, resolve: () => larga(-1.6, -2.3, 900), depois: 'Toda a água desta encosta vai parar ao mesmo rio: é a **bacia hidrográfica**.' },
    { texto: 'Perto da foz, o declive é pequeno e o vale é largo. O que predomina aí?', pergunta: true, ops: ['Erosão em V fundo', 'Transporte sem depósito', 'Acumulação'], certa: 2, prepara: repoe, depois: 'A **acumulação**: a água perde velocidade e deposita o que trazia. A montante o vale é estreito, em V.' },
  ] };
}
