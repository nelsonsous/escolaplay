// Corpo de brinquedo, transparente. Digestão: a viagem da maçã. Respirar e circular: pulmões, coração e vasos.
import { T } from '../tres/motor.js';
import { em, grupo, esfera, cilindro, cone, capsula, toro, forma, mat, vidro, cor } from '../tres/pecas3.js';
import { jorro } from '../tres/jorro.js';

const V = (x, y, z = 0) => new T.Vector3(x, y, z), S = Math.sin, C = Math.cos, PI = Math.PI;
const curva = pts => new T.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal');
/** Tubo com raio variável (raios: fatores ao longo do caminho) e pontas redondas. */
function tuboR(pts, r, m, raios = [1, 1], n = 80) {
  const c = curva(pts), g = new T.TubeGeometry(c, n, r, 16, false), p = g.attributes.position, q = V(0, 0), v = V(0, 0), em_ = k => { const x = k * (raios.length - 1), i = Math.min(raios.length - 2, Math.floor(x)); return raios[i] + (raios[i + 1] - raios[i]) * (x - i); };
  for (let i = 0; i <= n; i++) { c.getPointAt(i / n, q); for (let j = 0; j <= 16; j++) { const k = i * 17 + j; v.fromBufferAttribute(p, k).sub(q).multiplyScalar(em_(i / n)).add(q); p.setXYZ(k, v.x, v.y, v.z); } } g.computeVertexNormals();
  const malha = o => { const x = new T.Mesh(o, m); x.castShadow = x.receiveShadow = false; return x; }, G = grupo(malha(g));
  for (const [k, f] of [[0, raios[0]], [1, raios.at(-1)]]) { const b = malha(new T.SphereGeometry(r * f, 16, 12)); b.position.copy(c.getPointAt(k)); G.add(b); }
  return G;
}

/** O boneco de vidro: cabeça, tronco, braços e pernas, com cara. */
function corpinho(P) {
  const pele = vidro('#FF9E73', .13), g = grupo(), v = (o, x, y, z = 0, rot) => { o.castShadow = false; g.add(em(o, x, y, z, { rot })); return o; };
  const tronco = v(new T.Mesh(new T.LatheGeometry([[0, .7], [.6, .72], [.86, 1], [.85, 1.7], [.82, 2.3], [.94, 3.2], [.93, 3.65], [.7, 4], [.3, 4.15], [0, 4.18]].map(([x, y]) => new T.Vector2(x, y)), 48), pele), 0, 0); tronco.scale.z = .66;
  v(new T.Mesh(new T.CylinderGeometry(.26, .3, .42, 32, 1, true), pele), 0, 4.28); v(new T.Mesh(new T.SphereGeometry(.76, 48, 32), pele), 0, 5.06);
  for (const l of [-1, 1]) { v(capsula(.21, 1.6, pele), l * 1.14, 2.78, 0, [0, 0, l * 9]); v(esfera(.23, pele), l * 1.31, 1.72); v(capsula(.29, .5, pele), l * .42, .58); v(esfera(.3, 'azul', { esc: [1.05, .55, 1.45] }), l * .44, .13, .12); }
  // cara e cabelo
  const olhos = [-1, 1].map(l => grupo(esfera(.085, 'preto'), em(esfera(.028, 'branco'), .03, .035, .075))); olhos.forEach((o, i) => v(o, (i ? 1 : -1) * .26, 5.2, .7));
  for (const l of [-1, 1]) v(esfera(.11, 'rosac', { esc: [1, .65, .3] }), l * .45, 4.98, .6, [0, l * 36, 0]);
  const cab = new T.Mesh(new T.SphereGeometry(.8, 48, 24, 0, PI * 2, 0, PI * .34), mat('madeirae', { rug: .7 })); v(cab, 0, 5.07, -.04, [-20, 0, 0]); for (const [x, y, r] of [[-.3, 5.77, .2], [.05, 5.85, .24], [.36, 5.73, .18]]) v(esfera(r, 'madeirae', { rug: .7 }), x, y, .12);
  g.olhos = olhos; P.poe(g); return g;
}

export default {
  async criar(P, ui, { unidade }) {
    P.fundo('#CFF5DC', '#A8EBC0'); P.chao('#F2FFF6', 2.3);
    return unidade === 'digestao' ? digestao(P, ui) : respirar(P, ui);
  },
};

// ═════════════════════════════ digestão ═════════════════════════════
function digestao(P, ui) {
  P.olha({ para: [0, 3.05, 0], cabe: [3.5, 6.15], az: 0, el: 5, elMin: -5, elMax: 30, azMin: -35, azMax: 35 });
  const corpo = corpinho(P);
  const unico = c => { const m = mat(c, { unico: true, rug: .35 }); m.transparent = true; return m; };
  const M = [unico('#C2334F'), unico('#E8607F'), unico('#FF9DB0'), unico('#FF7390'), unico('#FFAE57'), unico('#A877E0'), unico('#8A5CC0')];
  // boca: cavidade, dentes e língua
  const boca = grupo(em(new T.Mesh(new T.SphereGeometry(.3, 32, 20), M[0]), 0, 0, 0, { esc: [1.05, .66, .8] }), Array.from({ length: 6 }, (_, i) => { const x = -.19 + i * .076, z = .25 - x * x * 1.6; return [em(esfera(.04, 'branco', { esc: [.85, 1.2, .7] }), x, .1, z), em(esfera(.038, 'branco', { esc: [.85, 1.1, .7] }), x, -.11, z - .02)]; }), em(esfera(.16, '#FF8FA3', { esc: [1, .3, 1] }), 0, -.1, .08)); em(boca, 0, 4.73, .5, { esc: .78 });
  const faringe = tuboR([[0, 4.68, .2], [0, 4.48, .02], [0, 4.14, 0]], .14, M[1], [1.1, 1, .7], 20);
  const esofago = tuboR([[0, 4.14, 0], [0, 3.65, 0], [0, 3.32, 0], [.05, 3.14, 0]], .095, M[2]);
  const PE = [[.03, 3.18, 0], [.33, 3.05, 0], [.43, 2.73, 0], [.24, 2.46, 0], [-.1, 2.42, 0], [-.38, 2.4, 0]], estomago = tuboR(PE, .25, M[3], [.45, 1.2, 1.35, 1.15, .75, .4]);
  const PD = [[-.38, 2.4, 0], [-.46, 2.18, -.1], [-.4, 1.86, -.05], [0, 1.9, .06], [.38, 1.82, 0], [.4, 1.66, 0], [0, 1.66, .08], [-.38, 1.62, 0], [-.4, 1.46, 0], [0, 1.45, .08], [.38, 1.42, 0], [.4, 1.25, 0], [0, 1.2, .06], [-.36, 1.17, 0], [-.54, 1.16, 0]], delgado = tuboR(PD, .083, M[4], [1, 1], 240);
  const PG = [[-.6, 1.03, 0], [-.63, 1.55, 0], [-.59, 2.02, 0], [-.3, 2.08, .08], [.2, 2.06, .08], [.58, 2.08, 0], [.63, 1.6, 0], [.57, 1.08, 0], [.32, .93, 0], [0, .9, 0], [0, .72, 0]], grosso = tuboR(PG, .145, M[5], [1.05, 1.12, 1, 1.08, 1, 1.05, 1, .9, .75, .65], 160);
  const anus = grupo(em(new T.Mesh(new T.TorusGeometry(.1, .055, 12, 32), M[6]), 0, 0, 0, { rot: [70, 0, 0] })); em(anus, 0, .68, .03);
  const vaso = tuboR([[-.84, 1.05, .1], [-.88, 1.8, .15], [-.82, 2.7, .2], [-.45, 3.05, .2]], .055, mat('#E5203A'));
  corpo.add(boca, faringe, esofago, estomago, delgado, grosso, anus, vaso);
  const ORG = [
    ['boca', 'Boca', boca, 'Os **dentes** cortam e esmagam. A **saliva** molha a maçã.', V(0, 4.73, .5), [.95, 4.8]],
    ['faringe', 'Faringe', faringe, 'Engoles. A comida passa pela **faringe**, na garganta.', V(0, 4.4, .08), [-.98, 4.38]],
    ['esofago', 'Esófago', esofago, 'Os músculos do **esófago** empurram a comida para baixo.', V(0, 3.62, .06), [.92, 3.75]],
    ['estomago', 'Estômago', estomago, 'Mexe-se com o **suco** e fica uma **papa**.', V(.3, 2.68, .06), [1.05, 3.12]],
    ['delgado', 'Intestino delgado', delgado, 'Os **nutrientes** passam para o **sangue**.', V(.02, 1.5, .1), [-.9, 1.3]],
    ['grosso', 'Intestino grosso', grosso, 'O corpo aproveita **água**. O resto forma as **fezes**.', V(.66, 1.55, .08), [.98, 1.95]],
    ['anus', 'Ânus', anus, 'As **fezes** saem pelo **ânus**. A viagem acabou.', V(0, .68, .1), [.78, .6]],
  ];
  // o que viaja: maçã → bocados → papa → fezes
  const maca = grupo(esfera(.25, '#F0413F', { esc: [1.05, .95, 1] }), em(cilindro(.022, .16, 'madeirae'), 0, .19, 0, { rot: [0, 0, -12] }), em(esfera(.09, 'verde', { esc: [1.3, .35, .7] }), .1, .31, 0, { rot: [0, 0, 24] }));
  const monte = (cores, r, n, achata = 1) => grupo(Array.from({ length: n }, (_, i) => { const a = i * 2.4, d = .1 * Math.sqrt(i / n); return em(esfera(r * (.8 + .35 * S(i * 3.7) ** 2), cores[i % cores.length], { n: 12, rug: .6 }), C(a) * d, S(a) * d * achata, S(i * 5) * .03); }));
  const bocados = monte(['#F0413F', '#FFE9BE', '#F0413F', '#FFD98A'], .066, 7), papa = monte(['#E7A355', '#F2C078', '#D88C45'], .072, 11, .65), fezes = monte(['#7A4A26', '#8F5A30'], .065, 7, 1.3), comida = grupo(maca, bocados, papa, fezes); P.poe(comida);
  const FORA = V(0, 4.55, 1.6), CAMINHO = [
    [FORA, V(0, 4.75, 1), V(0, 4.73, .5)], [V(0, 4.73, .5), V(0, 4.52, .12), V(0, 4.36, .04)], [V(0, 4.36, .04), V(0, 3.9, 0), V(0, 3.5, 0)],
    [V(0, 3.5, 0), V(.05, 3.18, 0), V(.34, 2.98, 0), V(.38, 2.68, 0)], [V(.38, 2.68, 0), ...PE.slice(3).map(p => V(...p)), ...PD.slice(1, 10).map(p => V(...p))],
    [V(...PD[9]), ...PD.slice(10).map(p => V(...p)), ...PG.slice(0, 7).map(p => V(...p))], [V(...PG[6]), ...PG.slice(7).map(p => V(...p)), V(0, .66, .05)]];
  const veste = k => { [maca, bocados, papa, fezes].forEach((o, i) => o.visible = i === (k < 0 ? 0 : k < 3 ? 1 : k < 5 ? 2 : 3)); }, escala = k => [1, .95, .75, 1.5, .8, 1.15, .9][k] ?? 1;
  const nutr = jorro(P, { n: 60, r: .045, taxa: 0, material: mat('amarelo', { emis: .45 }), nasce(p) { const q = V(...PD[2 + Math.random() * 11 | 0]); Object.assign(p, { x: q.x, y: q.y, z: .14, x0: q.x, y0: q.y, x1: -.87 + Math.random() * .04, y1: 1.2 + Math.random() * .7, vida: 1.5, s: .8 + Math.random() * .5 }); }, passo(p) { const k = p.t; p.x = p.x0 + (p.x1 - p.x0) * k; p.y = p.y0 + (p.y1 - p.y0) * k + S(k * PI) * .12; } });
  const gotas = jorro(P, { n: 30, r: .04, taxa: 0, c: 'agua', nasce(p) { const q = V(...PG[Math.random() * 7 | 0]), l = Math.sign(q.x) || 1; Object.assign(p, { x: q.x, y: q.y, z: .18, vx: l * .28, vy: (Math.random() - .3) * .2, vida: 1.1, s: .8 + Math.random() * .6 }); } });
  const sobe = jorro(P, { n: 24, r: .04, taxa: 0, material: mat('amarelo', { emis: .45 }), nasce(p) { Object.assign(p, { k: 0, vida: 1.6, s: 1 }); }, passo(p) { const q = curva([[-.84, 1.05, .1], [-.88, 1.8, .15], [-.82, 2.7, .2], [-.45, 3.05, .2]]).getPointAt(Math.min(1, p.t)); p.x = q.x; p.y = q.y; p.z = q.z + .06; } });

  let k = -1, ocupado = false, nomes = false, tocado = '';
  const info = ui.info(''), atual = P.rotulo('', V(0, 0), { cls: 'forte' }).ve(false), rots = ORG.map(o => P.rotulo(o[1], V(o[5][0], o[5][1], .2)).ve(false)), sang = P.rotulo('sangue', V(-.9, 2.55, .3)).ve(false);
  const mostra = i => { M.forEach((m, j) => { const alvo = j === i || (i === 6 && j === 6); m.opacity = alvo ? (j === 6 ? 1 : .34) : 1; m.depthWrite = !alvo || j === 6; }); if (i >= 0) { const o = ORG[i]; atual.onde.set(o[5][0], o[5][1], .25); atual.poe(o[1]).ve(true); info.poe(o[3]); } else atual.ve(false); rots.forEach((r, j) => r.ve(nomes && j !== i)); sang.ve(i === 4); nutr.taxa = i === 4 ? 14 : 0; sobe.taxa = i === 4 ? 6 : 0; gotas.taxa = i === 5 ? 9 : 0; };
  const repoe = () => { ocupado = false; k = -1; tocado = ''; veste(-1); comida.position.copy(FORA); comida.scale.setScalar(1); comida.visible = true; mostra(-1); info.poe('Dás uma dentada numa maçã. Carrega em **Próximo órgão**.'); bt(); };
  const avanca = async (ms = 1500) => {
    if (ocupado) return; if (k >= 6) { repoe(); return; } ocupado = true; const n = k + 1, c = new T.CatmullRomCurve3(CAMINHO[n], false, 'centripetal'), s0 = comida.scale.x, s1 = escala(n); mostra(-1); info.poe('…'); const eu = ++vez;
    await P.anima(ms, x => { if (eu !== vez) return; comida.position.copy(c.getPointAt(x)); comida.scale.setScalar(s0 + (s1 - s0) * x); if (x > .55) veste(n); if (n === 0) corpo.olhos.forEach(o => o.scale.y = x > .7 ? .25 : 1); }, 'suave'); if (eu !== vez) return;
    corpo.olhos.forEach(o => o.scale.y = 1); k = n; ocupado = false; P.som('pop'); mostra(k); bt();
  };
  let vez = 0; const bts = ui.botoes([{ t: 'Próximo órgão', i: 'seguir', f: () => avanca() }, { t: 'Nomes', i: 'olho', f: e => { nomes = !nomes; e.classList.toggle('on', nomes); mostra(ocupado ? -1 : k); if (k < 0) repoe(), rots.forEach(r => r.ve(nomes)); } }]);
  const bt = () => { bts.lista[0].querySelector('span').textContent = k >= 6 ? 'Outra maçã' : 'Próximo órgão'; };
  const toca = id => { const i = ORG.findIndex(o => o[0] === id); tocado = id; if (!ocupado) { mostra(i); info.poe(ORG[i][3]); } };
  P.toca(ORG.map(o => o[2]), o => { P.som('escolhe'); toca(ORG.find(x => x[2] === o)[0]); });
  P.cada((dt, t) => { const s = 1 + .03 * S(t * 5) * (k === 3 ? 1 : 0); estomago.scale.set(s, 1 / s, 1); estomago.position.set((1 - s) * .2, (1 - 1 / s) * 2.7, 0); if (k === 3 && !ocupado) { comida.position.set(.38 + S(t * 3) * .07, 2.68 + C(t * 2.3) * .06, 0); comida.rotation.z = t * 1.4; } else comida.rotation.z = 0; if (k < 0 && !ocupado) comida.position.y = FORA.y + S(t * 2) * .05; if (k === 0 && !ocupado) comida.position.y = 4.73 + Math.abs(S(t * 7)) * .035; });
  repoe(); const ate = async n => { if (k > n) repoe(); while (k < n) { if (ocupado) await P.anima(100, () => {}); else await avanca(350); } };
  const recomeca = () => { vez++; repoe(); };
  return { avanca, ate, toca, repoe, desafios: [
    { texto: 'Leva a maçã até ao **estômago**. Carrega em «Próximo órgão».', prepara: recomeca, feito: () => k >= 3, resolve: () => ate(3), depois: 'Antes do estômago, passou pela **boca**, pela **faringe** e pelo **esófago**.' },
    { texto: 'Onde passam os nutrientes para o sangue? **Toca** nesse órgão.', prepara: () => { tocado = ''; }, feito: () => tocado === 'delgado', resolve: () => toca('delgado'), depois: 'No **intestino delgado**. É fino e muito comprido.' },
    { texto: 'Agora toca no órgão que forma as **fezes**.', prepara: () => { tocado = ''; }, feito: () => tocado === 'grosso', resolve: () => toca('grosso'), depois: 'É o **intestino grosso**. É mais largo e mais curto. Aproveita a água.' },
    { texto: 'Qual dos dois intestinos é mais **comprido**?', pergunta: true, ops: ['O grosso', 'O delgado', 'São iguais'], certa: 1, depois: 'O **delgado**. Está muito enrolado para caber na barriga.' },
  ] };
}

// ═════════════════════════════ respirar e circular ═════════════════════════════
function respirar(P, ui) {
  P.olha({ para: [0, 3.02, 0], cabe: [3.6, 6.2], az: 0, el: 5, elMin: -5, elMax: 30, azMin: -35, azMax: 35 });
  const corpo = corpinho(P), rosa = mat('#F67C98', { rug: .4 });
  const pulmao = l => { const g = grupo(), m = new T.Mesh(new T.LatheGeometry(curva([[0, 0, 0], [.27, .02, 0], [.38, .2, 0], [.36, .55, 0], [.25, .88, 0], [.11, 1.08, 0], [0, 1.12, 0]]).getPoints(40).map(v => new T.Vector2(Math.max(0, v.x), v.y)), 40), rosa); m.scale.z = .6; m.position.y = -.56; m.castShadow = true; g.add(m); em(g, l * .47, 3.14, -.05, { rot: [0, 0, l * 6], esc: 1.08 }); return g; };
  const pulmoes = [pulmao(-1), pulmao(1)], tubo = (pts, r, m) => tuboR(pts, r, m, [1, 1], 60);
  const traq = tubo([[0, 4.5, .06], [0, 4.1, .12], [0, 3.66, .18]], .1, mat('branco')), aneis = Array.from({ length: 5 }, (_, i) => em(toro(.105, .027, 'azulc'), 0, 3.76 + i * .15, .17 - i * .022, { rot: [90, 0, 0] })), bronq = [-1, 1].map(l => tubo([[0, 3.68, .18], [l * .18, 3.5, .2], [l * .4, 3.3, .2]], .065, mat('branco')));
  const hs = Array.from({ length: 40 }, (_, i) => { const t = i / 40 * PI * 2; return [.4 * S(t) ** 3, .0245 * (13 * C(t) - 5 * C(2 * t) - 2 * C(3 * t) - C(4 * t)) + .06]; });
  const coracao = grupo(em(forma(hs, .3, '#E5203A', { r: .13 }), 0, 0, -.15)); em(coracao, .12, 2.82, .4, { rot: [0, 0, 14] });
  corpo.add(...pulmoes, traq, ...aneis, ...bronq, coracao);
  // vasos: artérias (vermelho) saem do coração; veias (azul) voltam. O desenho do caminho é o mesmo para os glóbulos.
  const ART = [[[.1, 3, .42], [.14, 3.45, .42], [-.22, 3.75, .3], [-.24, 4.3, .12], [-.58, 4.92, -.05]], [[.1, 3, .42], [.34, 3.35, .38], [.72, 3.55, .15], [1.08, 3.1, .08], [1.22, 2.4, .08], [1.28, 1.85, .1]], [[.1, 2.6, .42], [.1, 2.2, .3], [.14, 1.5, .25], [.34, .95, .22], [.46, .6, .18], [.48, .28, .16]]];
  const VEI = [[[.58, 4.92, -.05], [.24, 4.3, .12], [.26, 3.72, .3], [-.05, 3.3, .44], [.0, 2.98, .46]], [[-1.28, 1.85, .1], [-1.22, 2.4, .08], [-1.08, 3.1, .08], [-.72, 3.55, .15], [-.3, 3.3, .42], [.0, 2.98, .46]], [[-.48, .28, .16], [-.46, .6, .18], [-.34, .95, .22], [-.14, 1.5, .25], [-.1, 2.2, .3], [0, 2.62, .44]]];
  const mA = mat('#F0475A'), mV = mat('#3D7BFF'), arts = ART.map(p => tubo(p, .042, mA)), veias = VEI.map(p => tubo(p, .042, mV)); corpo.add(...arts, ...veias);
  const cur = [...ART, ...VEI].map(curva), comp = cur.map(c => c.getLength()), nG = comp.map(c => Math.round(c / .24)), tot = nG.reduce((a, b) => a + b), glob = new T.InstancedMesh(new T.SphereGeometry(.05, 12, 8), mat('branco', { unico: true, rug: .3 }), tot), M4 = new T.Matrix4(), Q = new T.Quaternion(), Sc = V(1, 1, 1), q = V(0, 0), Co = new T.Color();
  { let i = 0; nG.forEach((n, j) => { for (let a = 0; a < n; a++) glob.setColorAt(i++, Co.set(j < 3 ? '#B0001E' : '#16329E')); }); } glob.frustumCulled = false; corpo.add(glob);
  // ar: bolinhas do nariz até aos pulmões
  const ar = [-1, 1].map(l => curva([[l * .03, 4.95, 1.15], [l * .03, 4.93, .7], [0, 4.55, .2], [0, 4.1, .24], [0, 3.66, .3], [l * .24, 3.45, .3], [l * .46, 3.15, .3]])), nAr = 16, arM = new T.InstancedMesh(new T.SphereGeometry(.052, 10, 8), mat('branco', { unico: true, emis: .25 }), nAr); arM.frustumCulled = false; for (let i = 0; i < nAr; i++) arM.setColorAt(i, Co.set('#7FD0FF')); corpo.add(arM);
  corpo.add(em(esfera(.1, '#F2A57E', { esc: [1, .85, .8] }), 0, 4.98, .76));

  const MODOS = [['Descansar', 90, 20, 'descanso'], ['Andar', 110, 25, 'andar'], ['Correr', 150, 35, 'correr']];
  let modo = 0, fr = 0, fc = 0, batidas = 0, ultimas = null, respiros = 0, dist = 0, tocado = '', nomes = true, insp = true;
  const info = ui.info(''), seg = ui.escolha({ ops: MODOS.map((m, i) => [i, m[0]]), valor: 0, f: i => muda(i) });
  ui.botoes([{ t: 'Nomes', i: 'olho', on: true, f: e => { nomes = !nomes; e.classList.toggle('on', nomes); rots.forEach(r => r.ve(nomes)); } }]);
  const R = (t, x, y, c) => P.rotulo(t, V(x, y, .5), c ? { cls: 'forte' } : {}), rots = [R('traqueia', -.82, 4.3), R('pulmão', -1.02, 3.5), R('coração', .98, 2.62), R('artéria', .72, 1.75), R('veia', -.72, 1.75)], estado = P.rotulo('', V(.98, 4.4, .5), { cls: 'forte' });
  const diz = () => info.poe(`**${MODOS[modo][1]}** batidas por minuto. ${ultimas == null ? 'A contar…' : `Numa respiração: **${ultimas} batidas**.`}`);
  const muda = i => { modo = i; seg.poe(i); batidas = 0; ultimas = null; respiros = 0; fr = 0; fc = 0; diz(); };
  const toca = id => { tocado = id; info.poe({ veia: '**Veias** (azul): trazem o sangue **de volta** ao coração.', arteria: '**Artérias** (vermelho): levam o sangue do coração para o corpo.', coracao: 'O **coração** é um músculo que empurra o sangue.', pulmao: 'Nos **pulmões**, o sangue recebe oxigénio.' }[id]); };
  P.toca([...veias, ...arts, coracao, ...pulmoes], o => { P.som('escolhe'); toca(veias.includes(o) ? 'veia' : arts.includes(o) ? 'arteria' : o === coracao ? 'coracao' : 'pulmao'); });
  let pressa = 1;
  P.cada((dt, t) => {
    dt = Math.max(0, dt) * pressa; const [, bpm, rpm] = MODOS[modo], fr0 = fr, fc0 = fc; fr += dt * rpm / 60; fc += dt * bpm / 60;
    if (Math.floor(fc) > Math.floor(fc0)) batidas++; if (Math.floor(fr) > Math.floor(fr0)) { ultimas = batidas; batidas = 0; respiros++; diz(); }
    const u = fr % 1, cheio = .5 - .5 * C(u * PI * 2); insp = u < .5; pulmoes.forEach((p, i) => { const s = .86 + .2 * cheio; p.scale.set(s * 1.08, (.9 + .14 * cheio) * 1.08, s); });
    const b = fc % 1, pulso = Math.exp(-((b - .12) ** 2) / .006) + .5 * Math.exp(-((b - .36) ** 2) / .006); coracao.scale.setScalar(1 + .13 * pulso);
    dist += dt * bpm / 60 * (.12 + pulso * .25); let n = 0; cur.forEach((c, j) => { for (let a = 0; a < nG[j]; a++) { c.getPointAt((a / nG[j] + dist / comp[j]) % 1, q); q.z += .03; glob.setMatrixAt(n++, M4.compose(q, Q, Sc)); } }); glob.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < nAr; i++) { const l = i % 2, k0 = Math.floor(i / 2) / (nAr / 2), k = insp ? (k0 * .5 + u * 1.6) : (1.3 - k0 * .5 - (u - .5) * 1.6), v = k >= 0 && k <= 1; if (v) ar[l].getPointAt(k, q); arM.setMatrixAt(i, M4.compose(q, Q, Sc.setScalar(v ? 1 : 0))); arM.setColorAt(i, Co.set(insp ? '#35B4FF' : '#8D97A8')); Sc.setScalar(1); } arM.instanceMatrix.needsUpdate = true; arM.instanceColor.needsUpdate = true;
    estado.poe(insp ? 'o ar entra' : 'o ar sai'); corpo.position.y = modo ? Math.abs(S(t * (modo === 2 ? 9 : 5))) * (modo === 2 ? .09 : .04) : 0;
  });
  diz();
  const espera = async ok => { pressa = 8; let n = 0; while (!ok() && n++ < 100) await P.anima(100, () => {}); pressa = 1; };
  return { muda, toca, desafios: [
    { texto: 'Põe o corpo a **correr**. Vê o que muda no coração e nos pulmões.', prepara: () => muda(0), feito: () => modo === 2 && respiros >= 2, resolve: async () => { muda(2); await espera(() => respiros >= 2); }, depois: 'O coração bate mais depressa e respiras mais vezes. Os músculos precisam de mais **oxigénio**.' },
    { texto: 'A **descansar**: quantas vezes bate o coração enquanto os pulmões enchem uma vez?', pergunta: true, ops: ['Uma vez', '4 ou 5 vezes', '20 vezes'], certa: 1, prepara: () => muda(0), depois: 'Cerca de **4 ou 5 batidas** em cada respiração.' },
    { texto: 'Toca num vaso que traz o sangue **de volta** ao coração.', prepara: () => { tocado = ''; }, feito: () => tocado === 'veia', resolve: () => toca('veia'), depois: 'São as **veias**. Aqui são azuis só para as distinguires.' },
    { texto: 'Que ar tem mais **dióxido de carbono**?', pergunta: true, ops: ['O ar que entra', 'O ar que sai'], certa: 1, depois: 'O ar que **sai**. Nos pulmões, o sangue larga o dióxido de carbono.' },
  ] };
}
