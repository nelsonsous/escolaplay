// Porque treme o chão? (7.º ano, Ciências Naturais)
import { T } from '../../app/tres/motor.js'; import { em, grupo, esfera, caixa, cilindro, cone, forma, mat, casa, arvore, nuvem, estrela, boneco, capsula, cor } from '../../app/tres/pecas3.js'; import { setaChata, lim } from './pecas-c.js';

const S = Math.sin, C = Math.cos, PI = Math.PI, V3 = (x, y, z = 0) => new T.Vector3(x, y, z);
const FOCO = V3(-1.3, -1.75, 0), D = 2.3, X0 = -3.6, X1 = 3.6, xf = y => FOCO.x + (y - FOCO.y) * .42;
const CAMADAS = [[-2.9, -2.15, '#7B5B52'], [-2.15, -1.35, '#A8705A'], [-1.35, -.65, '#C58B62'], [-.65, -.16, '#9A6A44'], [-.16, .04, '#6CC551']];

export default { ano: 7, disc: 'cn', poster: 2.8, async filme(P, V) {
  const paisagem = (y = -2.91) => { V.estudio('#7FC4E0', { y, longe: 36, perto: 14 }); P.fundo('#A8DCFF', '#EAF6FF'); P.cena.fog = null; };
  /** Bloco cortado em dois por uma falha inclinada. .dobra(k) verga as rochas (k de 0 a 1); .desliza(k) faz o salto na falha; .ondas(t) desenha as ondas. */
  function bloco() {
    const U = { uRp: { value: -9 }, uRs: { value: -9 }, uRl: { value: -9 }, uF: { value: FOCO } };
    const mato = c => { const m = new T.MeshPhysicalMaterial({ color: cor(c), roughness: .75, clearcoat: .15 }); m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = 'varying vec3 vM;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvM = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = 'varying vec3 vM; uniform float uRp,uRs,uRl; uniform vec3 uF;\nfloat anel(float d, float r, float w){ return r < 0. ? 0. : (1. - smoothstep(w * .5, w, abs(d - r))) * exp(-r * .09); }\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float d = distance(vM, uF); float p = anel(d, uRp, .1), q = anel(d, uRs, .17), l = vM.y > -.05 ? anel(distance(vM.xz, vec2(uF.x, 0.)), uRl, .2) : 0.; vec3 c = vec3(1., .86, .05); float k = p; if (q > k) { k = q; c = vec3(.95, .02, .2); } if (l > k) { k = l; c = vec3(.25, .08, .85); } diffuseColor.rgb = mix(diffuseColor.rgb, c, k); totalEmissiveRadiance += c * k * .35; }'); }; return m; };
    const g = grupo(), lados = [grupo(), grupo()], M = []; let kd = 0, ks = 0;
    const dy = (x, y, i) => (i ? 1 : -1) * kd * .34 * Math.exp(-Math.abs(x - xf(y)) / 1.1) + (i ? 0 : ks * .24);
    lados.forEach((l, i) => { for (const [y0, y1, c] of CAMADAS) { const geo = new T.BoxGeometry(1, 1, 1, 40, 1, 1), m = new T.Mesh(geo, mato(c)), a = geo.attributes.position, base = Float32Array.from(a.array); m.castShadow = m.receiveShadow = true; l.add(m); M.push({ a, base, y0, y1, i, geo }); } g.add(l); });
    const molda = () => { for (const { a, base, y0, y1, i, geo } of M) { for (let v = 0; v < a.count; v++) { const u = base[v * 3] + .5, y = base[v * 3 + 1] > 0 ? y1 : y0, x = i ? xf(y) + .02 + (X1 - xf(y) - .02) * u : X0 + (xf(y) - .02 - X0) * u; a.setXYZ(v, x + (i ? 0 : ks * .1), y + dy(x, y, i), base[v * 3 + 2] > 0 ? 0 : -D); } a.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); } };
    molda(); const falha = forma([[xf(-2.9) - .035, -2.9], [xf(-2.9) + .035, -2.9], [xf(.04) + .035, .04], [xf(.04) - .035, .04]], D - .04, '#4A2C2A', { r: 0 }); falha.position.z = -D + .01; g.add(falha);
    const topo = x => .04 + dy(x, .04, x > xf(0) ? 1 : 0), pes = [];
    const poe = (o, x, z) => { g.add(em(o, x, topo(x), z)); pes.push(o); return o; };
    g.casas = [['coral', -2.55, -.8], ['azul', .35, -.95], ['amarelo', 2.55, -.7]].map(([t, x, z]) => poe(casa(.56, { teto: t }), x, z));
    [[-3.15, -1.6], [-1.85, -1.8], [-.55, -1.75], [1.45, -1.8], [1.5, -.35], [3.2, -1.5], [-3.2, -.35]].forEach(([x, z], i) => poe(arvore(.46 + .12 * (i % 2), i % 3 ? 'bola' : 'pinheiro', i % 2 ? '#23B26D' : '#2E9E57'), x, z));
    const assenta = () => pes.forEach(o => { o.position.y = topo(o.position.x) - .01; });
    Object.assign(g, { dobra(k) { kd = k; molda(); assenta(); }, desliza(k) { ks = k; molda(); assenta(); }, ondas(t) { U.uRp.value = t * 1.25; U.uRs.value = t > .05 ? (t - .05) * .72 : -9; U.uRl.value = t * .62; }, topo });
    P.poe(g); return g;
  }
  const abana = (o, a) => { const x = o.position.x, t0 = V.t; return P.cada(() => { const q = a(V.t - t0); o.position.x = x + q * S((V.t - t0) * 24); o.rotation.z = q * S((V.t - t0) * 24) * .8; }); };
  const marcaFoco = b => { const st = em(estrela(.28, 'amarelo'), FOCO.x, FOCO.y, .1); b.add(st); P.nasce(st, 500); P.cada((dt, t) => { st.rotation.z = S(t * 1.6) * .22; }); return st; };
  const marcaEpi = b => { const e = grupo(em(new T.Mesh(new T.TorusGeometry(.24, .055, 10, 36), mat('coral', { emis: .35 })), 0, 0, 0, { rot: [90, 0, 0] }), esfera(.09, 'coral')); e.position.set(FOCO.x, b.topo(FOCO.x) + .06, -.16); b.add(e); P.nasce(e, 500); return e; };
  const prumo = b => { const n = 10, y0 = FOCO.y + .34; for (let i = 0; i < n; i++) { const m = cilindro(.028, .1, 'branco', { n: 8 }); b.add(em(m, FOCO.x, y0 + i * .165, .07)); P.nasce(m, 200, i * 60); } };
  const vista = (o = {}) => V.camara({ para: [0, -.85, 0], cabe: [8.6, 4.85], az: -6, el: 20, ...o });

  // 1 · título
  let b; paisagem(); V.sol([0, -.5, 0], 6); b = bloco(); b.scale.setScalar(.78); b.position.y = .1; P.poe(em(nuvem(.45), -5.4, 2.2, -2.5), em(nuvem(.4), 3, 2.1, -2.8)); V.camara({ para: [-3.2, -.55, 0], cabe: [12.2, 6.86], az: -10, el: 22 });
  V.titulo('Porque treme o chão?', 'Ciências Naturais'); V.camara({ az: -2 }, 4, 'linear'); await V.diz('Às vezes, o chão treme. O que se passa lá em baixo?', 3.8);

  // 2 · acumula e parte
  let sa, sb; await V.corta(() => { paisagem(); V.sol([0, -.5, 0], 6); b = bloco(); vista({ az: 0, el: 14 }); sa = setaChata('coral', 1.15); em(sa, -3.2, -1.1, .2); sb = setaChata('coral', 1.15); em(sb, 2.6, -1.1, .2, { rot: [0, 0, 180] }); b.add(sa, sb); });
  P.nasce(sa, 450); P.nasce(sb, 450, 120); const f2 = V.diz('As placas empurram as rochas, que acumulam energia.', 4.4); V.som('sobe', 1.2); await P.anima(3900, k => { b.dobra(k); sa.position.x = -3.2 + .5 * k; sb.position.x = 2.6 - .5 * k; }); const re = V.letreiro('tensão a <b>acumular</b>', 'meia cima'); await f2;
  const f3 = V.diz('Até que não aguentam: deslizam numa falha e libertam a energia.', 4.6); await V.espera(1.5); re.sai(); V.som('pop'); V.som('treme', .05, .7); P.tira(sa); P.tira(sb); const onda0 = V.t; const off0 = P.cada(() => b.ondas((V.t - onda0) * 1.1)); P.anima(280, k => { b.dobra(1 - k); b.desliza(k); }, 'entra'); b.casas.forEach(c => abana(c, t => .07 * Math.exp(-t * 1.4))); const rf = P.rotulo('falha', V3(xf(-.55) + .55, -.55, .1), { cls: 'forte' }); await f3; off0();

  // 3 · foco e epicentro
  rf.tira(); b.ondas(-9); P.rotulo('fora de escala', V3(2.5, -2.55, .15), { cls: 'peq' }); V.camara({ para: [-.3, -.75, 0], cabe: [7.6, 4.3] }, 2.5); marcaFoco(b); V.som('sino'); const rh = P.rotulo('hipocentro (foco)', V3(FOCO.x + 1.75, FOCO.y, .15), { cls: 'forte' }); await V.diz('Onde começa, em profundidade, é o hipocentro.', 3.8);
  prumo(b); V.som('sobe'); await V.espera(.6); marcaEpi(b); V.som('pop'); const rep = P.rotulo('epicentro', V3(FOCO.x, 1.05, -.16), { cls: 'forte' }); await V.diz('Por cima, à superfície, fica o epicentro.', 3.3);

  // 4 · ondas
  rh.tira(); rep.tira(); V.camara({ para: [0, -.4, 0], cabe: [8.8, 4.95], az: 6, el: 24 }, 2.5);
  const t4 = V.t; const off = P.cada(() => { const t = (V.t - t4) % 5.2; b.ondas(t); }); V.som('pop'); b.casas.forEach((c, i) => { const d = Math.hypot(c.position.x - FOCO.x, 1.8); abana(c, t => { const q = t % 5.2, a = q - d / 1.25, s = q - d / .72; return (a > 0 ? .02 * Math.exp(-a) : 0) + (s > 0 ? .06 / (1 + d * .3) * Math.exp(-s * .9) : 0); }); });
  const lg = V.letreiro('<b style="color:#B28700">●</b> P &nbsp; <b style="color:#D0103A">●</b> S &nbsp; <b style="color:#4A2BC4">●</b> superficiais', 'meia cima'); V.som('voa', .4); V.som('voa', 5.6);
  await V.diz('Saem ondas sísmicas em todas as direções. As P são as mais rápidas.', 5.8); off();

  // 5 · sismógrafo
  await V.corta(() => {
    paisagem(-2.3); V.sol([0, 0, 0], 5); const cv = document.createElement('canvas'); cv.width = 1400; cv.height = 620; const x = cv.getContext('2d'), tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
    const sinal = u => { const e = (a, q) => u > a ? Math.min(1, (u - a) * 30) * Math.exp(-(u - a) * q) : 0; return .006 * S(u * 190) + .2 * S(u * 330) * e(.1, 11) + .5 * S(u * 205) * e(.34, 8) + .93 * S(u * 120) * e(.62, 5); };
    const desenha = k => { x.fillStyle = '#FFFDF4'; x.fillRect(0, 0, 1400, 620); x.strokeStyle = '#E4DCC4'; x.lineWidth = 3; for (let i = 0; i <= 14; i++) { x.beginPath(); x.moveTo(i * 100, 0); x.lineTo(i * 100, 620); x.stroke(); } for (let j = 1; j < 6; j++) { x.beginPath(); x.moveTo(0, j * 103); x.lineTo(1400, j * 103); x.stroke(); }
      x.strokeStyle = '#17324D'; x.lineWidth = 6; x.lineJoin = 'round'; x.beginPath(); for (let i = 0; i <= 1400 * k; i += 2) x[i ? 'lineTo' : 'moveTo'](i, 360 - sinal(i / 1400) * 230); x.stroke();
      x.font = '800 66px Bric,Atk,sans-serif'; x.textAlign = 'center'; for (const [a, t, c] of [[.1, 'P', '#8A6A00'], [.34, 'S', '#C0103A'], [.62, 'superficiais', '#4A2BC4']]) if (k > a + .03) { x.fillStyle = c; x.fillText(t, Math.max(40, a * 1400 + (t.length > 1 ? 190 : 30)), 78); x.fillRect(a * 1400 - 3, 110, 6, 40); } tx.needsUpdate = true; return [1400 * k, 360 - sinal(k) * 230]; };
    const W = 6.6, H = W * 620 / 1400, folha = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: tx, toneMapped: false })); folha.position.z = .09;
    const caixaS = caixa(W + .45, H + .45, .16, '#C98B52', { r: .07 }); const pena = grupo(em(cone(.09, .3, 'coral'), 0, 0, 0, { rot: [180, 0, 0] }), em(esfera(.12, 'coral'), 0, .34, 0));
    P.poe(caixaS, folha, pena, em(caixa(1.2, .5, 1, '#5B6B82', { r: .12 }), -2.2, -H / 2 - .45, 0), em(caixa(1.2, .5, 1, '#5B6B82', { r: .12 }), 2.2, -H / 2 - .45, 0));
    const poe = k => { const [px, py] = desenha(k); pena.position.set((px / 1400 - .5) * W, (.5 - py / 620) * H + .3, .2); }; poe(0); V.camara({ para: [0, .05, 0], cabe: [8.4, 4.75], az: -7, el: 5 }); P.anima(5600, poe, 'linear'); P.rotulo('sismograma', V3(2.45, -H / 2 - .12, .3), { cls: 'forte' });
  }); V.camara({ az: 7 }, 9, 'linear'); for (let i = 0; i < 12; i++) V.som('tic', .8 + i * .55, .4);
  await V.diz('O sismógrafo regista o sismograma: primeiro a P, depois a S e as superficiais.', 6.4);

  // 6 · magnitude e intensidade
  const regiao = () => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const x = cv.getContext('2d'), R = 4.6, k = 512 / R, ex = -2.7, px = 512 + ex * k;
    x.fillStyle = '#8BD06C'; x.fillRect(0, 0, 1024, 1024); for (const [r, c] of [[5.6, '#C9DF6A'], [3.7, '#FFD75A'], [1.9, '#FF9F4A']]) { x.fillStyle = c; x.beginPath(); x.arc(px, 512, r * k, 0, 7); x.fill(); x.strokeStyle = '#FFFFFF'; x.lineWidth = 9; x.stroke(); }
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; const top = new T.Mesh(new T.CircleGeometry(R, 72), new T.MeshStandardMaterial({ map: tx, roughness: .85 })); top.rotation.x = -PI / 2; top.position.y = .01; top.receiveShadow = true;
    P.poe(em(cilindro(R, .5, '#9A6A44', { n: 72 }), 0, -.51, 0), top, em(estrela(.34, 'coral'), ex, .5, 0));
    const aldeia = (x0, z0) => [[0, -.15, 'coral'], [.6, .35, 'azul'], [-.55, .5, 'amarelo']].map(([a, c, t]) => P.poe(em(casa(.46, { teto: t }), x0 + a, 0, z0 + c)));
    const perto = aldeia(-1.55, .1), longe = aldeia(2.45, .1); for (const [a, c] of [[-3.2, -2], [.3, -2.6], [1.2, 2.4], [-1.6, 2.6], [3.5, -1.4], [.6, -1]]) P.poe(em(arvore(.55, 'bola', '#2E9E57'), a, 0, c));
    const anel = new T.Mesh(new T.TorusGeometry(1, .012, 8, 96), new T.MeshBasicMaterial({ color: '#4A2BC4', transparent: true })); anel.rotation.x = -PI / 2; anel.position.set(ex, .06, 0); P.poe(anel);
    const t0 = V.t; P.cada(() => { const q = (V.t - t0) % 2.6, r = .2 + q * 2.6; anel.scale.set(r, r, 1 + 2 / r); anel.material.opacity = .9 * lim(1 - q / 2.4); [[perto, .065], [longe, .016]].forEach(([l, a]) => l.forEach((c, i) => { const s = q - (c.position.x - ex) / 2.6; c.rotation.z = s > 0 ? a * S(s * 26 + i) * Math.exp(-s * 2.6) * 1.8 : 0; })); });
    V.camara({ para: [0, -.15, 0], cabe: [9.6, 5.4], az: 0, el: 40 });
  };
  await V.corta(() => { paisagem(-.52); V.sol([0, 0, 0], 6); regiao(); });
  const lm = V.letreiro('<b>Magnitude</b> 6: a energia', 'meia cima'); P.rotulo('epicentro', V3(-2.9, 1.25, 0)); await V.diz('A magnitude mede a energia libertada: um só valor por sismo.', 4.8);
  lm.poe('<b>Intensidade</b>: os efeitos'); const i1 = P.rotulo('perto: VII', V3(-1.45, 1.45, 0), { cls: 'forte' }), i2 = P.rotulo('longe: III', V3(2.5, 1.45, 0), { cls: 'forte' }); P.rotulo('isossista', V3(.95, 0, 1.55)); V.som('certo');
  await V.diz('A intensidade avalia os efeitos e muda com o lugar.', 4.2);

  // 7 · o que fazer
  let bo, sala, bracos;
  await V.corta(() => {
    paisagem(-.14); V.sol([0, .5, 0], 5); sala = grupo(); P.poe(sala);
    sala.add(em(caixa(6.2, .14, 3, '#E5B77E', { r: .04 }), 0, -.07, 0), em(caixa(6.2, 3, .14, '#FFF1D6', { r: .04 }), 0, 1.5, -1.5), em(caixa(.14, 3, 3, '#FFE3C0', { r: .04 }), -3.1, 1.5, 0));
    sala.add(em(grupo(caixa(1.3, 1.1, .08, 'branco'), em(caixa(1.12, .92, .09, '#8FD3FF'), 0, 0, .01), em(caixa(.06, .92, .11, 'branco'), 0, 0, .01)), -1.75, 1.75, -1.41));
    const mesa = grupo(em(caixa(2.1, .16, 1.3, '#B9783F', { r: .06 }), 0, 1.16, 0), [[-.9, -.52], [.9, -.52], [-.9, .52], [.9, .52]].map(([a, c]) => em(caixa(.15, 1.1, .15, '#8A5A32'), a, .55, c))); em(mesa, 1.15, 0, -.3); sala.add(mesa);
    bo = boneco(1.05, { corpo: 'azul' }); em(bo, -.95, 0, .35); bracos = [-1, 1].map(l => { const m = capsula(.055, .24, 'azul'); em(m, l * .25, .42, .02, { rot: [0, 0, l * 14] }); bo.add(m); return m; }); sala.add(bo);
    const lamp = grupo(em(cilindro(.015, .7, 'tinta'), 0, -.7, 0), em(cone(.28, .26, 'amarelo'), 0, -.95, 0)); em(lamp, -.3, 3, -.6); sala.add(lamp); const t0 = V.t; P.cada(() => { const t = V.t - t0; lamp.rotation.z = .2 * S(t * 3.2) * Math.exp(-t * .12); sala.position.x = t > .6 ? .025 * S(t * 31) * Math.exp(-Math.abs(t - 2.5) * .5) : 0; });
    V.camara({ para: [0, 1.25, 0], cabe: [8, 4.5], az: 14, el: 16 });
  }); V.camara({ az: 2 }, 9, 'linear');
  const passo = V.letreiro('<b class="cx">1</b> Baixar', 'meia cima'); V.som('treme', .4, .35);
  const f7 = V.diz('Se o chão tremer: baixar, proteger e aguardar, longe das janelas.', 5.8); await V.espera(.7); P.vai(bo, { esc: [1.05, .76, 1.05] }, 500); V.som('pop'); await V.espera(1.1);
  passo.poe('<b class="cx">2</b> Proteger'); await P.vai(bo, { pos: [1.15, 0, .05] }, 900); bracos.forEach((m, i) => { const l = i ? 1 : -1; P.vai(m, { pos: [l * .2, .95, .04], rot: [0, 0, l * 55] }, 450); }); await V.espera(1.2); passo.poe('<b class="cx">3</b> Aguardar'); await f7;
  await V.espera(.4);

  // 8 · pensar
  await V.corta(() => { paisagem(-.52); V.sol([0, 0, 0], 6); regiao(); V.camara({ para: [0, -.9, 0], cabe: [10.6, 5.95], el: 40 }); P.rotulo('**A**', V3(-1.45, 1.2, 0), { cls: 'forte' }); P.rotulo('**B**', V3(2.5, 1.2, 0), { cls: 'forte' }); });
  await V.pensa('A aldeia A abana mais do que a B. O que é diferente?', { cls: 'baixo', diz: 'Pensa tu. A aldeia A abana mais do que a B. O que é diferente?' }); V.som('certo'); const lr = V.letreiro('A <b>intensidade</b>', 'meia'); await V.diz('A intensidade. A magnitude é igual: o sismo é um só.', 3.9); lr.sai();

  // 9 · resumo
  await V.corta(() => { paisagem(); V.sol([0, -.5, 0], 6); const c = bloco(); c.scale.setScalar(.57); marcaFoco(c); marcaEpi(c); prumo(c); const t0 = V.t; P.cada(() => c.ondas(((V.t - t0) % 5) * .57)); V.camara({ para: [-4.2, -.55, 0], cabe: [12.6, 7.1], az: -4, el: 22 }); });
  await V.resumo('Em resumo', ['Começa no <b>hipocentro</b>, por baixo do epicentro.', 'Magnitude: <b>energia</b>. Intensidade: <b>efeitos</b>.', '<b>Baixar</b>, proteger e aguardar.'], { diz: ['Começa no hipocentro, por baixo do epicentro.', 'Magnitude é energia, intensidade são efeitos.', 'Durante um sismo: baixar, proteger e aguardar.'] });
} };
