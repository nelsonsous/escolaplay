// Sismo: a rocha parte no foco, as ondas P, S e superficiais chegam às casas e o sismógrafo regista.
import { T } from '../tres/motor.js';
import { em, grupo, esfera, cilindro, forma, mat, casa, arvore, nuvem, estrela, cor } from '../tres/pecas3.js';
import { limita, num } from '../nucleo/util.js';

const S = Math.sin, C = Math.cos, PI = Math.PI, V = (x, y, z = 0) => new T.Vector3(x, y, z);
const FOCO = V(-1.9, -1.75, 0), EPI = V(-1.9, 0, 0), VP = 1.2, VS = .69, VL = .6, FIM = 11;
const CASAS = [['A', -.95, -.75, 'coral', 'vermelha'], ['B', .75, -.95, 'azul', 'azul'], ['C', 2.75, -.7, 'amarelo', 'amarela']];

export default {
  async criar(P, ui) {
    P.fundo('#C9F3DA', '#8FE0B4'); P.sombra(-2.91);
    const U = { uRp: { value: -9 }, uRs: { value: -9 }, uRl: { value: -9 }, uF: { value: FOCO }, uE: { value: EPI } };
    /** Material do bloco que desenha as ondas: arcos na face cortada e anéis à superfície. */
    const comOndas = c => { const m = new T.MeshPhysicalMaterial({ color: cor(c), roughness: .75, clearcoat: .15 }); m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = 'varying vec3 vM;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvM = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = 'varying vec3 vM; uniform float uRp,uRs,uRl; uniform vec3 uF,uE;\nfloat anel(float d, float r, float w){ return r < 0. ? 0. : (1. - smoothstep(w * .5, w, abs(d - r))) * exp(-r * .09); }\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float d = distance(vM, uF); float p = anel(d, uRp, .09), q = anel(d, uRs, .15), l = vM.y > -.05 ? anel(distance(vM.xz, uE.xz), uRl, .17) : 0.; vec3 c = vec3(1., .86, .05); float k = p; if (q > k) { k = q; c = vec3(.95, .02, .2); } if (l > k) { k = l; c = vec3(.25, .08, .85); } diffuseColor.rgb = mix(diffuseColor.rgb, c, k); totalEmissiveRadiance += c * k * .35; }'); }; return m; };
    // ——— bloco cortado em dois pela falha (inclinada) ———
    const xf = y => FOCO.x + (y - FOCO.y) * .42, D = 2.3, X0 = -3.3, X1 = 3.6, chao = P.poe(grupo()), lados = [grupo(), grupo()], tocaveis = [];
    const camadas = [[-2.9, -2.15, '#7B5B52'], [-2.15, -1.35, '#A8705A'], [-1.35, -.65, '#C58B62'], [-.65, -.16, '#9A6A44'], [-.16, .04, '#6CC551']];
    lados.forEach((g, i) => { const sobe = i ? .09 : 0; for (const [y0, y1, c] of camadas) { const pts = i ? [[xf(y0) + .025, y0], [X1, y0], [X1, y1], [xf(y1) + .025, y1]] : [[X0, y0], [xf(y0) - .025, y0], [xf(y1) - .025, y1], [X0, y1]]; const m = forma(pts, D, c, { r: .02 }); m.material = comOndas(c); m.position.set(0, sobe, -D); g.add(m); tocaveis.push(m); } chao.add(g); });
    const falha = forma([[xf(-2.9) - .035, -2.9], [xf(-2.9) + .035, -2.9], [xf(.06) + .035, .06], [xf(.06) - .035, .06]], D - .04, '#4A2C2A', { r: 0 }); falha.position.z = -D + .01; chao.add(falha);
    const topoY = x => x > xf(0) ? .13 : .04;
    const foco = P.poe(em(estrela(.24, 'amarelo'), FOCO.x, FOCO.y, .07)), brilho = P.poe(em(new T.Mesh(new T.SphereGeometry(.16, 24, 16), new T.MeshBasicMaterial({ color: '#FFF2A0', transparent: true, opacity: .55 })), FOCO.x, FOCO.y, .03));
    const prumo = grupo(Array.from({ length: 9 }, (_, i) => em(cilindro(.022, .1, 'branco', { n: 8 }), FOCO.x, FOCO.y + .27 + i * .165, .045))); P.poe(prumo);
    const epi = P.poe(grupo(em(new T.Mesh(new T.TorusGeometry(.17, .04, 10, 32), mat('coral', { emis: .3 })), 0, 0, 0, { rot: [90, 0, 0] }), esfera(.07, 'coral'))); epi.position.set(EPI.x, topoY(EPI.x) + .02, -.12);
    // casas, árvores, nuvens
    const casas = CASAS.map(([n, x, z, t]) => { const g = grupo(casa(.52, { teto: t })); g.position.set(x, topoY(x), z); P.poe(g); tocaveis.push(g); return g; });
    const arvs = [[-2.9, -1.4], [-2.6, -.55], [-.3, -1.8], [1.75, -1.9], [1.65, -.4], [3.25, -1.7], [-1.6, -2], [.1, -.3]].map(([x, z], i) => P.poe(em(arvore(.42 + .12 * (i % 2), i % 3 ? 'bola' : 'pinheiro', i % 2 ? '#23B26D' : '#2E9E57'), x, topoY(x) - .02, z)));
    const nuv = [[-2.4, 1.9, -1.8, .34], [1.9, 2.2, -2.1, .42]].map(([x, y, z, s]) => P.poe(em(nuvem(s), x, y, z)));
    // etiquetas
    const R = (t, x, y, z, c) => P.rotulo(t, V(x, y, z), c ? { cls: c } : {});
    const rC = CASAS.map(([n], i) => R(`casa ${n}`, casas[i].position.x, casas[i].position.y + .92, casas[i].position.z)), rFoco = R('foco (hipocentro)', FOCO.x + .1, FOCO.y - .6, .1), rEpi = R('epicentro', EPI.x - .25, .72, -.1), rFalha = R('falha', xf(-.55) + .5, -.55, .1), rp = R('P', 0, 0, 0, 'forte').ve(false), rs = R('S', 0, 0, 0, 'forte').ve(false);
    let sel = 0, M = 6, t = -1, pts = [], visto = false, achouEpi = false, escondeEpi = false, maximo = 0, pressa = 1;
    const dist = i => casas[i].userData.d ??= FOCO.distanceTo(V(CASAS[i][1], 0, CASAS[i][2])), sup = i => Math.hypot(CASAS[i][1] - EPI.x, CASAS[i][2] - EPI.z);
    const forca = () => 10 ** ((M - 6) * .24);
    /** O que a casa i sente no instante x: P fracas, S fortes, superficiais as maiores. */
    const onda = (i, x) => { const a = forca() * 1.9 / (.8 + dist(i) * .55), p = x - dist(i) / VP, s = x - dist(i) / VS, l = x - Math.max(sup(i) / VL, dist(i) / VS + .7), env = (k, q) => Math.min(1, k * 7) * Math.exp(-k * q); return a * ((p > 0 ? .2 * S(p * 27) * env(p, 1.3) : 0) + (s > 0 ? .55 * S(s * 17) * env(s, 1) : 0) + (l > 0 ? .75 * S(l * 10) * env(l, .75) : 0)); };
    const g = ui.grafico({ x: [0, FIM, 'tempo (s), em câmara lenta', 2], y: [-1.4, 1.4, 'sismograma da casa A', 1.4], alt: 122, fmtY: () => '' });
    const escolhe = i => { sel = i; rC.forEach((r, k) => r.el.classList.toggle('forte', k === i)); bts.lista.slice(1).forEach((b, k) => b.classList.toggle('on', k === i)); g.eixos({ y: [-1.4, 1.4, `sismograma da casa ${CASAS[i][0]}`, 1.4] }); redesenha(); };
    const redesenha = () => { pts = []; g.tira('s'); g.tira('p'); g.tira('q'); if (t < 0) { g.linha('s', [[0, 0], [FIM, 0]], 'k1'); return; } for (let x = 0; x <= Math.min(t, FIM); x += .03) pts.push([x, limita(onda(sel, x), -1.4, 1.4)]); g.linha('s', pts, 'k1', { larg: 1.8 }); if (t > dist(sel) / VP) g.guia('p', { x: dist(sel) / VP }, 'P'); if (t > dist(sel) / VS) g.guia('q', { x: dist(sel) / VS }, 'S'); };
    const sismo = () => { t = 0; pts = []; visto = false; maximo = 0; P.som('estrondo'); redesenha(); };
    const bts = ui.botoes([{ t: 'Provocar sismo', i: 'raio', f: sismo }, ...CASAS.map(([n], i) => ({ t: n, on: !i, f: () => escolhe(i) }))]);
    ui.regua({ t: 'Magnitude', min: 4, max: 8, passo: .5, valor: 6, f: v => { M = v; if (t > FIM) redesenha(); }, fmt: v => num(v) });
    const toca = p => { const d = Math.hypot(p.x - EPI.x, p.z - EPI.z); if (p.y > -.1 && d < .55) { achouEpi = true; escondeEpi = false; P.som('certo'); } else if (Math.hypot(p.x - FOCO.x, p.y - FOCO.y) < .5) { escondeEpi = false; P.som('quase'); } else if (escondeEpi) P.som('quase'); };
    P.toca([...tocaveis, epi, foco], (o, p) => { const i = casas.indexOf(o); if (i >= 0) { P.som('escolhe'); escolhe(i); } else toca(p); });
    P.olha({ para: [.1, -.75, -.8], cabe: [7.1, 5], az: -8, el: 29, elMin: 8, elMax: 65, azMin: -45, azMax: 45 });
    const poeRot = (r, raio, ang) => { const x = FOCO.x + raio * C(ang), y = FOCO.y + raio * S(ang), ok = t >= 0 && raio > .3 && x < X1 && y > -2.85 && y < -.1; r.ve(ok); if (ok) r.onde.set(x, y, .08); };
    P.cada((dt, agora) => {
      dt = Math.max(0, dt) * pressa;
      if (t >= 0 && t <= FIM + 1) { const antes = t; t += dt; U.uRp.value = t * VP; U.uRs.value = Math.max(-9, (t - .02) * VS); U.uRl.value = t * VL;
        if (antes <= FIM) { const x = Math.min(t, FIM); for (let q = pts.length ? pts.at(-1)[0] + .03 : 0; q <= x; q += .03) pts.push([q, limita(onda(sel, q), -1.4, 1.4)]); if (pts.length) g.linha('s', pts, 'k1', { larg: 1.8 }); }
        const tp = dist(sel) / VP, ts = dist(sel) / VS; if (antes <= tp && t > tp) g.guia('p', { x: tp }, 'P'); if (antes <= ts && t > ts) g.guia('q', { x: ts }, 'S'); if (t > dist(2) / VS) visto = true; }
      casas.forEach((c, i) => { const a = t >= 0 && t <= FIM ? onda(i, t) : 0; c.position.x = CASAS[i][1] + a * .13; c.rotation.z = a * .11; c.position.y = topoY(CASAS[i][1]) + Math.abs(a) * .03; });
      arvs.forEach((o, i) => { const d = FOCO.distanceTo(o.position), a = t >= 0 && t > d / VS && t < d / VS + 3 ? S((t - d / VS) * 15) * Math.exp(-(t - d / VS)) * forca() / (1 + d * .4) : 0; o.rotation.z = a * .2; });
      poeRot(rp, t * VP, .42); poeRot(rs, t * VS, -.08);
      brilho.scale.setScalar(1 + .25 * S(agora * 4) + (t >= 0 && t < .8 ? (1 - t / .8) * 2.5 : 0)); foco.rotation.z = S(agora * 1.3) * .2;
      nuv.forEach((o, i) => o.position.x += S(agora * .3 + i * 2) * .001);
      rEpi.ve(!escondeEpi); rFoco.ve(!escondeEpi); epi.visible = prumo.visible = !escondeEpi;
    });
    const limpa = () => { t = -1; U.uRp.value = U.uRs.value = U.uRl.value = -9; visto = false; achouEpi = false; escondeEpi = false; redesenha(); };
    escolhe(0);
    return { sismo, toca, escolhe, desafios: [
      { texto: 'Carrega em **Provocar sismo**. Que casa é atingida primeiro?', pergunta: true, ops: ['Casa A', 'Casa B', 'Casa C'], certa: 0, prepara: limpa, depois: 'A casa **A**, a mais perto do foco. As ondas saem do foco em todas as direções.' },
      { texto: 'Toca na casa C, provoca outro e olha para o sismograma. Que onda chega **primeiro**?', pergunta: true, ops: ['P', 'S', 'Superficial'], certa: 0, prepara: () => { limpa(); escolhe(2); }, depois: 'A **P**, a mais rápida. Depois a S e, por fim, as superficiais, que costumam ser as maiores.' },
      { texto: 'As casas mais **afastadas** abanam…', pergunta: true, ops: ['mais', 'menos', 'o mesmo'], certa: 1, prepara: limpa, depois: '**Menos**: a energia espalha-se pelo caminho. E o intervalo entre a P e a S é **maior**.' },
      { texto: 'Toca no **epicentro** do sismo.', prepara: () => { limpa(); escondeEpi = true; }, feito: () => achouEpi, resolve: () => toca(V(EPI.x, .1, -.2)), depois: 'O epicentro está à superfície, **na vertical** do foco. O foco fica em profundidade.' },
    ] };
  },
};
