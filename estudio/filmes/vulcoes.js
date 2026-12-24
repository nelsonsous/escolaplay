// Como funciona um vulcão? (7.º ano, Ciências Naturais)
import { T } from '../../app/tres/motor.js'; import { em, grupo, esfera, caixa, cilindro, cone, arvore, casa, nuvem, mat } from '../../app/tres/pecas3.js';
import { terreno, fbm, fita, curva } from '../../app/tres/terreno.js'; import { jorro } from '../../app/tres/jorro.js'; import { setaChata, lim } from './pecas-c.js';

const S = Math.sin, C = Math.cos, mist = (a, b, k) => a + (b - a) * k, RC = .3;

export default { ano: 7, disc: 'cn', poster: 2.8, async filme(P, V) {
  const paisagem = (ceu = '#8FD0FF', baixo = '#FBE3CF') => { V.estudio('#4FA98C', { y: -1.92, longe: 34, perto: 14 }); P.fundo(ceu, baixo); P.cena.fog = null; };
  const rios = [];
  /**
   * Vulcão cortado ao meio (a face cortada está em z = 0 do grupo). A altura, L meia largura, fino = magma fluido.
   * Devolve o grupo, com .alt(x,z), .chamine, .camara, .magma, .topo.
   */
  function vulcao({ L = 2.6, A = 2.1, expo = 1.5, inteiro = false, magmaCor = '#F24A00', arvores = true } = {}) {
    const g = grupo(), alt = (x, z) => { const r = Math.hypot(x, z), a = Math.atan2(z, x), k = Math.max(0, 1 - r / (L * (1 + .1 * fbm(C(a) * 1.4, S(a) * 1.4, 2, 5)))), h = A * k ** expo * 1.12 + .05 * fbm(x * 2.2, z * 2.2, 3, 3) * Math.min(1, k * 4); return r < RC ? Math.min(h, A * .93 - .22 * (1 - (r / RC) ** 2)) : Math.min(h, A * .97 + .02 * fbm(C(a) * 3, S(a) * 3, 2, 8)); };
    const est = [['#6B4A3E', .16], ['#B78766', .1], ['#6B4A3E', .16], ['#B78766', .1], ['#6B4A3E', .16], ['#B78766', .1], ['#8A6A55', .5], ['#75655F', 99]];
    const pinta = (h, x, z, i) => { const k = h / A, n = fbm(x * 2, z * 2, 3, 11); return k + n * .16 > .74 ? '#6A5550' : k + n * .2 > .4 ? '#8A6B58' : i > .42 ? '#9A7B60' : n > .12 ? '#6FB955' : '#7CC75E'; };
    const W = Math.max(L + .4, 2); g.add(terreno({ x: [-W, W], z: [-2.5, inteiro ? 2.2 : 0], n: 130, f: alt, pinta, base: -1.9, camadas: est }));
    const magma = new T.MeshStandardMaterial({ color: magmaCor, emissive: magmaCor, emissiveIntensity: .42, roughness: .5 });
    if (!inteiro) {
      const camara = em(new T.Mesh(new T.SphereGeometry(1, 48, 32), magma), 0, -1.22, .01); camara.scale.set(1.3, .44, .12);
      const topo = alt(0, -.01), chamine = new T.Mesh(new T.CylinderGeometry(.11, .17, topo + 1, 24), magma); em(chamine, 0, (topo - 1) / 2, .01).scale.z = .6;
      const boca = em(new T.Mesh(new T.CircleGeometry(RC * .8, 32, 0, Math.PI), magma), 0, topo + .03, 0); boca.rotation.x = -Math.PI / 2; g.add(camara, chamine, boca); Object.assign(g, { camara, chamine, boca });
    } else { const boca = em(new T.Mesh(new T.CircleGeometry(RC * .8, 32), magma), 0, alt(0, 0) + .03, 0); boca.rotation.x = -Math.PI / 2; g.add(boca); }
    if (arvores) [[-.88, -.2, .46], [-.93, -.55, .55], [.9, -.18, .42], [.95, -.5, .56], [-.6, -.92, .44], [.55, -.95, .46]].forEach(([u, v, s], i) => { const x = u * W, z = v * 2.3; g.add(em(arvore(s, i % 3 ? 'bola' : 'pinheiro', i % 2 ? 'verde' : '#2E9E57'), x, alt(x, z) - .02, z)); });
    Object.assign(g, { alt, magma, A, L }); P.poe(g); return g;
  }
  /** Bolhas de gás dentro do magma: sobem pela chaminé (soltam-se) ou acumulam-se. */
  const bolhas = (g, n, { presas = false, vel = .5 } = {}) => { const top = g.alt(0, -.01), m = mat('#FFF3B0', { emis: .35 }), B = []; for (let i = 0; i < n; i++) { const b = esfera(.055, '#FFF3B0', { n: 12 }); b.material = m; g.add(b); B.push(b); } const e = { k: presas ? 0 : 1, ativo: true }; P.cada((dt, t) => { B.forEach((b, i) => { b.visible = e.ativo; if (presas) { const q = (i * .618) % 1, r = (i * .381) % 1, alto = i < n * e.k; b.visible = e.ativo && alto; if (i % 3) b.position.set((q - .5) * 1.9, -1.22 + (r - .5) * .46 + .025 * S(t * 9 + i), .16); else b.position.set((q - .5) * .1 * 1, -.8 + r * (top + .3), .14); b.position.x += .015 * S(t * 23 + i * 3); b.scale.setScalar(.8 + e.k * .7); } else { const u = (t * vel + i / n) % 1, y = mist(-1.3, top + .2, u); b.position.set((y < -.95 ? ((i * .618) % 1 - .5) * 1.6 * (1 - lim((y + 1.3) / .35)) : 0) + .05 * S(t * 4 + i * 2), y, .16); b.scale.setScalar(.6 + u * .9); } }); }); return e; };
  const fumo = (g, taxa = 5, c = '#E9EAF0') => { const top = g.alt(0, -.05); return jorro(P, { pai: g, n: 40, r: .14, taxa, c, nasce(p) { Object.assign(p, { x: (Math.random() - .5) * .2, z: -.1, y: top + .1, vy: .42, vx: .09 + Math.random() * .08, vida: 2.4, s: .7 + Math.random() * .7 }); } }); };
  /** Rios de lava que descem o cone. */
  const lava = (g, { n = 6, comp = 1.2, larg = .2, corre = .5 } = {}) => { const R = []; for (let i = 0; i < n; i++) { const a = -(.16 + (Math.PI - .32) * i / (n - 1)) + (i && i < n - 1 ? S(i * 7.3) * .14 : 0), l = g.L * comp * (.75 + .25 * Math.abs(S(i * 3.1 + 1))), c = curva(Array.from({ length: 6 }, (_, k) => { const r = RC * .8 + (l - RC) * k / 5, w = a + S(k * 1.7 + i * 2) * .1; return [C(w) * r, S(w) * r]; }), 60), m = fita(g.alt, c, { larg: [.09, larg], cor: '#F24A00', clara: '#FFC23D', sobe: .04, corre, emis: .45 }); m.geometry.setDrawRange(0, 0); g.add(m); R.push(m); rios.push(m); } return (ms) => P.anima(ms, k => R.forEach(r => r.geometry.setDrawRange(0, Math.floor(k * 60) * 6)), 'sai'); };
  P.cada(dt => rios.forEach(r => r.anda(dt)));
  const repuxo = (g, { taxa = 30, vy = 2.4, abre = .7 } = {}) => { const top = g.alt(0, -.05), m = new T.MeshStandardMaterial({ color: '#FF7A00', emissive: '#FF4A00', emissiveIntensity: .6 }); return jorro(P, { pai: g, n: 120, r: .065, taxa, material: m, nasce(p) { const a = Math.random() * 6.28, q = Math.random(); Object.assign(p, { x: 0, z: -.1, y: top + .05, vx: C(a) * q * abre, vz: S(a) * q * abre * .5 - .1, vy: vy * (.7 + Math.random() * .4), g: -4.2, vida: 1.4, s: .6 + Math.random() * .8 }); }, passo(p) { if (p.vy < 0 && p.y < g.alt(p.x, p.z)) p.t = 1; }, escala: k => 1 - k * .4 }); };
  const cinza = (g, H = 2.6, taxa = 80) => { const top = g.alt(0, -.05); return jorro(P, { pai: g, n: 320, r: .2, taxa, nasce(p) { const a = Math.random() * 6.28, r = Math.random() * .15; Object.assign(p, { x: C(a) * r, z: S(a) * r - .15, y: top + .1, vx: C(a) * .14, vz: S(a) * .1 - .03, vy: 2 * (.85 + Math.random() * .3), vida: 3, s: .7 + Math.random() * .7, topo: top + H * (.8 + Math.random() * .2), c: ['#5E5A66', '#7A7682', '#96929E', '#6B6672'][Math.random() * 4 | 0] }); }, passo(p, dt) { if ((p.topo - p.y) / H < .25) { p.vy *= .03 ** dt; const d = Math.hypot(p.x, p.z) || 1; p.vx += p.x / d * dt * 1.2; } p.x += dt * .1; }, escala: k => Math.min(1, .3 + k * 1.8) * (1 - Math.max(0, k - .8) / .2) }); };
  const treme = (g, k, ms) => { const x = g.position.x; return P.anima(ms, q => { g.position.x = x + S(q * ms * .07) * k * (1 - q); }, 'linear'); };
  const pt = (x, y, z = .2) => new T.Vector3(x, y, z);

  // 1 · título
  paisagem(); V.sol([0, 0, 0], 6); V.camara({ para: [-3.05, .3, 0], cabe: [11.2, 6.3], az: 0, el: 16 }); { const g = vulcao({ inteiro: true, L: 2.15 }); fumo(g, 7); P.poe(em(nuvem(.55), -5.2, 2.9, -2.5), em(nuvem(.45), 3.4, 3.1, -2.8)); P.nasce(g, 800); }
  V.som('treme', .3, .5); V.titulo('Como funciona um vulcão?', 'Ciências Naturais'); V.camara({ az: 8 }, 4.2, 'linear'); await V.diz('Um vulcão deixa sair materiais do interior da Terra.', 3.8);

  // 2 · as partes
  let g; await V.corta(() => { paisagem(); V.sol([0, 0, 0], 6); g = vulcao(); V.camara({ para: [0, .2, 0], cabe: [8.8, 4.95], az: 0, el: 12 }); P.rotulo('fora de escala', new T.Vector3(-2.2, -1.6, .2), { cls: 'peq' }); });
  const nome = (t, x, y, c = 'forte') => { V.som('pop'); return P.rotulo(t, pt(x, y), { cls: c }); };
  const f2 = V.diz('Cortado ao meio: na câmara magmática, o magma acumula-se.', 4.5); await V.espera(1.4); nome('câmara magmática', 2.25, -1.25); await f2;
  const f3 = V.diz('Sobe pela chaminé, sai pela cratera e constrói o cone.', 4.8); await V.espera(.5); nome('chaminé', .95, -.1); await V.espera(1.2); nome('cratera', .95, 2.25); await V.espera(1.4); nome('cone', -1.7, 1.25); await f3;

  // 3 · porque sobe
  await V.corta(() => { paisagem(); V.sol([0, 0, 0], 6); g = vulcao(); V.camara({ para: [0, -.15, 0], cabe: [7.4, 4.15], az: 0, el: 10 }); bolhas(g, 22, { vel: .3 }); });
  V.camara({ para: [0, .3, 0] }, 5); V.som('bolha', .5); V.som('bolha', 1.6); V.som('sobe', 2.4);
  { const s = setaChata('branco', 1.15); em(s, -.6, -.1, .25, { rot: [0, 0, 90] }); g.add(s); P.nasce(s, 500, 300); P.cada((dt, t) => { s.position.y = -.1 + .14 * S(t * 3); }); }
  nome('magma e gases', 1.75, -.95); await V.diz('O magma é menos denso do que a rocha, e os gases empurram-no.', 5);

  // 4 · fluido: efusiva
  let poeLava, rp; await V.corta(() => { paisagem(); V.sol([0, 0, 0], 6); g = vulcao({ L: 3.5, A: 1.15, expo: 1.25 }); poeLava = lava(g, { n: 7, comp: 1, larg: .24, corre: .6 }); bolhas(g, 14, { vel: .55 }); V.camara({ para: [0, .15, 0], cabe: [8.4, 4.7], az: 0, el: 20 }); });
  V.camara({ az: 9 }, 12, 'linear'); V.letreiro('Magma <b>fluido</b>', 'meia cima'); const f5 = V.diz('Se o magma é fluido, os gases escapam com facilidade.', 4.4); await f5;
  V.som('fogo'); const rx = repuxo(g, { taxa: 26, vy: 1.9 }); poeLava(3600); const f6 = V.diz('A erupção é efusiva: rios de lava constroem um cone baixo e largo.', 5.6); await V.espera(1.8); nome('escoadas de lava', 2.6, .75); await f6;

  // 5 · viscoso: explosiva
  let bs; await V.corta(() => { rios.length = 0; paisagem(); V.sol([0, 0, 0], 6); g = vulcao({ L: 2.1, A: 2.25, expo: 1.75, magmaCor: '#D63A12' }); bs = bolhas(g, 36, { presas: true }); V.camara({ para: [0, .35, 0], cabe: [8, 4.5], az: 0, el: 12 }); });
  const lv = V.letreiro('Magma <b>viscoso</b>', 'meia cima'); const f7 = V.diz('Se é viscoso, os gases ficam presos e a pressão sobe.', 4.6); V.som('sobe', .8); P.anima(3800, k => { bs.k = k; g.magma.emissiveIntensity = .42 + .5 * k * (.5 + .5 * S(k * 40)); }, 'linear'); await V.espera(2.4); treme(g, .07, 2200); V.som('treme', 0, .7); await f7;
  V.som('estrondo'); lv.sai(); bs.ativo = false; g.magma.emissiveIntensity = .5; cinza(g, 2.7); repuxo(g, { taxa: 45, vy: 3.3, abre: 1.5 }); treme(g, .16, 900); V.camara({ para: [0, 1.55, 0], cabe: [10.4, 6.8] }, 2.2);
  const f8 = V.diz('Até rebentar: a erupção é explosiva, com cinzas e um cone alto.', 5.4); await V.espera(1.6); nome('cinzas', 2.3, 3.9); await f8;

  // 6 · lado a lado
  await V.corta(() => {
    rios.length = 0; paisagem(); V.sol([0, 0, 0], 8); const a = vulcao({ L: 2.7, A: .95, expo: 1.25, arvores: false }), b = vulcao({ L: 1.7, A: 2.2, expo: 1.75, magmaCor: '#D63A12', arvores: false }); a.position.x = -3.25; b.position.x = 2.85;
    lava(a, { n: 6, comp: 1, larg: .22 })(1500); repuxo(a, { taxa: 14, vy: 1.6 }); cinza(b, 1.2, 40);
    V.camara({ para: [.1, .9, 0], cabe: [12.6, 7.1], az: 0, el: 12 }); P.rotulo('**efusiva**: fluido', pt(-3.3, -1.55, .3), { cls: 'forte' }); P.rotulo('**explosiva**: viscoso', pt(2.9, -1.55, .3), { cls: 'forte' });
  });
  V.som('pop'); await V.diz('O magma decide o tipo de erupção e a forma do cone.', 4.4);

  // 7 · Açores
  await V.corta(() => {
    rios.length = 0; V.estudio('#4FA98C', { y: -.9, longe: 34, perto: 14 }); P.fundo('#9BD8FF', '#E8F6FF'); P.cena.fog = null; V.sol([0, 0, 0], 6);
    const chao = (x, z) => { const r = Math.hypot(x, z), agua = Math.hypot(x - 1.35, (z - .6) * 1.3), h = .15 + .9 * Math.exp(-(((x + 2) ** 2 + (z + 1.6) ** 2) / 2.2)) + .7 * Math.exp(-(((x - 2.4) ** 2 + (z + 1.8) ** 2) / 2)) + .05 * fbm(x * 1.5, z * 1.5, 3, 4); return (agua < 1.05 ? Math.min(h, -.02) : h) * lim((3.7 - r) * 2); };
    P.poe(terreno({ redondo: 3.6, n: 120, f: chao, pinta: (h, x, z) => h < .1 ? '#C9A57A' : fbm(x * 1.3, z * 1.3, 3, 9) > .1 ? '#3FAE55' : '#5BC466', base: -.9, camadas: [['#6B4A3E', .3], ['#75655F', 99]] }));
    P.poe(em(cilindro(1.02, .06, '#4FD0D8', { n: 48 }), 1.35, .02, .6, { esc: [1, 1, .78] }));
    for (const [x, z, s] of [[-2.7, .4, .55], [-2.3, 1.3, .45], [2.9, -.2, .55], [2.7, 1.2, .4], [-.7, -2.4, .6], [.7, -2.2, .5]]) P.poe(em(arvore(s, 'bola', '#2E9E57'), x, chao(x, z) - .02, z));
    P.poe(em(casa(.55, { teto: 'coral', corpo: 'branco' }), -2.1, chao(-2.1, -.3), -.3, { rot: [0, 25, 0] }));
    for (const [x, z] of [[-.9, .7], [-.15, -.15], [-.55, -1.05], [1.35, .65]]) { const y = Math.max(.05, chao(x, z)); P.poe(em(cilindro(.27, .07, '#B9A28C', { r2: .2 }), x, y - .02, z)); jorro(P, { n: 34, r: .12, taxa: 9, c: '#FFFFFF', nasce(p) { Object.assign(p, { x: x + (Math.random() - .5) * .18, y: y + .1, z: z + (Math.random() - .5) * .18, vy: .55 + Math.random() * .25, vx: .1, vida: 2, s: .5 + Math.random() * .7 }); } }); }
    V.camara({ para: [0, .55, 0], cabe: [8.2, 4.6], az: -12, el: 26 }); P.rotulo('fumarolas', pt(-.55, 1.7, -.4), { cls: 'forte' }); P.rotulo('Furnas, São Miguel', pt(-1.4, .1, 2.2), { cls: 'forte' });
  }); V.camara({ az: 10 }, 9, 'linear'); V.som('vento', .3, .6);
  await V.diz('Nos Açores, o calor faz sair vapor do solo, mesmo sem erupção.', 5.4); P.rotulo('água quente', pt(1.75, .25, 1.2)); V.som('bolha'); await V.diz('É o vulcanismo secundário, que já produz eletricidade.', 4.4);

  // 8 · pensar
  await V.corta(() => { rios.length = 0; paisagem(); V.sol([0, 0, 0], 6); const v = vulcao({ L: 3.4, A: .95, expo: 1.25, inteiro: true }); lava(v, { n: 7, comp: 1, larg: .22, corre: .15 })(1); V.camara({ para: [0, -.75, 0], cabe: [10, 5.6], az: 0, el: 30 }); });
  await V.pensa('Cone baixo e largo, feito de lava. Como era o magma?', { cls: 'baixo' }); V.som('certo'); const lr = V.letreiro('Era <b>fluido</b>', 'meia'); await V.diz('Fluido: a lava escorreu longe antes de solidificar.', 4); lr.sai();

  // 9 · resumo
  await V.corta(() => { rios.length = 0; paisagem(); V.sol([0, 0, 0], 6); const v = vulcao({ inteiro: true, L: 2.15 }); fumo(v, 7); V.camara({ para: [-3.3, .3, 0], cabe: [11.4, 6.4], az: -6, el: 15 }); V.deriva(1); });
  await V.resumo('Em resumo', ['À superfície, o magma passa a <b>lava</b>.', 'Magma fluido: erupção <b>efusiva</b>.', 'Magma viscoso: erupção <b>explosiva</b>.'], { diz: ['À superfície, o magma passa a chamar-se lava.', 'Magma fluido, erupção efusiva.', 'Magma viscoso, erupção explosiva.'] });
} };
