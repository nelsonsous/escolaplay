// A viagem de uma maçã: a digestão (3.º ano, Estudo do Meio). Corpo de brinquedo adaptado de app/labs/corpo.js.
import { em, grupo, caixa, esfera, cilindro, capsula, forma, tubo, mat, vidro } from '../../app/tres/pecas3.js'; import { jorro } from '../../app/tres/jorro.js';
const PI = Math.PI, S = Math.sin, C = Math.cos;
const NOMES = ['Boca', 'Esófago', 'Estômago', 'Intestino delgado', 'Intestino grosso'];
/** O mapa pequeno do canto: o sítio i fica aceso e a bolinha da maçã está lá. */
function mapa(i) {
  const org = [['M84 62q26 18 52 0q-26 -12 -52 0', '#C2334F', 1], ['M110 74V178', '#FF7390', 0], ['M110 178c42 -12 54 40 18 50c-16 5 -30 -2 -48 4', '#FF8A5C', 0], ['M80 234c-20 22 52 6 60 18s-64 8 -58 24s66 0 58 16s-44 6 -46 18', '#FF9F1C', 0], ['M76 326V246q0 -14 18 -10q30 8 58 0q10 0 8 12v66q-4 14 -46 14v30', '#8A5CF6', 0]];
  const P = [[110, 62], [110, 126], [126, 204], [112, 270], [160, 276]][i];
  return `<svg viewBox="0 0 220 390" width="220" height="390"><circle cx="110" cy="56" r="50" fill="#FFE1CC"/><path d="M50 122q60 -26 120 0q14 90 4 188q-4 66 -64 66t-64 -66q-10 -98 4 -188" fill="#FFE1CC"/><g fill="#17324D"><circle cx="92" cy="40" r="5"/><circle cx="128" cy="40" r="5"/></g>${org.map(([d, c, f], j) => `<path d="${d}" fill="${f ? c : 'none'}" stroke="${c}" stroke-width="${j === i ? 17 : 11}" opacity="${j === i ? 1 : .3}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}<circle cx="${P[0]}" cy="${P[1]}" r="15" fill="#F0413F" stroke="#fff" stroke-width="5"/></svg>`;
}
/** Tubo com raio variável e pontas redondas. */
function tuboR(T, pts, r, m, raios = [1, 1], n = 80) {
  const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'centripetal'), g = new T.TubeGeometry(c, n, r, 16, false), p = g.attributes.position, q = new T.Vector3(), v = new T.Vector3(), f = k => { const x = k * (raios.length - 1), i = Math.min(raios.length - 2, Math.floor(x)); return raios[i] + (raios[i + 1] - raios[i]) * (x - i); };
  for (let i = 0; i <= n; i++) { c.getPointAt(i / n, q); for (let j = 0; j <= 16; j++) { const k = i * 17 + j; v.fromBufferAttribute(p, k).sub(q).multiplyScalar(f(i / n)).add(q); p.setXYZ(k, v.x, v.y, v.z); } } g.computeVertexNormals();
  const G = grupo(new T.Mesh(g, m)); for (const [k, e] of [[0, raios[0]], [1, raios.at(-1)]]) { const b = new T.Mesh(new T.SphereGeometry(r * e, 16, 12), m); b.position.copy(c.getPointAt(k)); G.add(b); } return G;
}
const maca = (r = .25) => grupo(esfera(r, '#F0413F', { esc: [1.05, .95, 1] }), em(cilindro(r * .09, r * .64, '#8A5A32'), 0, r * .76, 0, { rot: [0, 0, -12] }), em(esfera(r * .36, '#23B26D', { esc: [1.3, .35, .7] }), r * .4, r * 1.24, 0, { rot: [0, 0, 24] }));
/** Um montinho de bocados. */
const monte = (cores, r, n, raio = .1) => grupo(Array.from({ length: n }, (_, i) => { const a = i * 2.4, d = raio * Math.sqrt(i / n); return em(esfera(r * (.8 + .35 * S(i * 3.7) ** 2), cores[i % cores.length], { n: 14, rug: .6 }), C(a) * d, S(a) * d * .75, S(i * 5) * raio * .35); }));

export default { ano: 3, disc: 'em', poster: 2.6, async filme(P, V) {
  const { T } = V, v = (x, y, z = 0) => new T.Vector3(x, y, z), verde = () => V.estudio('#A9E5C1', { y: -3.4 });
  const linha = pts => new T.CatmullRomCurve3(pts.map(p => v(...p)), false, 'centripetal');
  /** O corpo de vidro com os órgãos; devolve os órgãos. */
  const corpo = () => {
    V.estudio('#A9E5C1', { y: -.05 });
    const pele = vidro('#FF9E73', .16), g = grupo(), p = (o, x, y, z = 0, rot) => { o.castShadow = false; g.add(em(o, x, y, z, { rot })); return o; };
    p(new T.Mesh(new T.LatheGeometry([[0, .7], [.6, .72], [.86, 1], [.85, 1.7], [.82, 2.3], [.94, 3.2], [.93, 3.65], [.7, 4], [.3, 4.15], [0, 4.18]].map(([x, y]) => new T.Vector2(x, y)), 48), pele), 0, 0).scale.z = .66;
    p(new T.Mesh(new T.CylinderGeometry(.26, .3, .42, 32, 1, true), pele), 0, 4.28); p(new T.Mesh(new T.SphereGeometry(.76, 48, 32), pele), 0, 5.06);
    for (const l of [-1, 1]) { p(capsula(.21, 1.6, pele), l * 1.14, 2.78, 0, [0, 0, l * 9]); p(esfera(.23, pele), l * 1.31, 1.72); p(capsula(.29, .5, pele), l * .42, .58); p(esfera(.3, 'azul', { esc: [1.05, .55, 1.45] }), l * .44, .13, .12); p(grupo(esfera(.085, 'preto'), em(esfera(.028, 'branco'), .03, .035, .075)), l * .26, 5.22, .7); p(esfera(.11, 'rosac', { esc: [1, .65, .3] }), l * .45, 5, .6, [0, l * 36, 0]); }
    p(new T.Mesh(new T.SphereGeometry(.8, 48, 24, 0, PI * 2, 0, PI * .34), mat('madeirae', { rug: .7 })), 0, 5.07, -.04, [-20, 0, 0]); for (const [x, y, r] of [[-.3, 5.77, .2], [.05, 5.85, .24], [.36, 5.73, .18]]) p(esfera(r, 'madeirae', { rug: .7 }), x, y, .12);
    const M = c => mat(c, { rug: .35, unico: true });
    const boca = grupo(em(esfera(.26, '#C2334F', { esc: [1.1, .6, .6] }), 0, 4.73, .62), [-.13, 0, .13].map(x => em(esfera(.055, 'branco', { esc: [1, .8, .7] }), x, 4.81, .77)));
    const eso = tuboR(T, [[0, 4.55, .3], [0, 4.2, .02], [0, 3.65, 0], [0, 3.32, 0], [.05, 3.14, 0]], .1, M('#FF7390'));
    const est = tuboR(T, [[.03, 3.18, 0], [.33, 3.05, 0], [.43, 2.73, 0], [.24, 2.46, 0], [-.1, 2.42, 0], [-.38, 2.4, 0]], .25, M('#FF8A5C'), [.45, 1.2, 1.35, 1.15, .75, .4]);
    const del = tuboR(T, [[-.38, 2.4, 0], [-.46, 2.18, -.1], [-.4, 1.86, -.05], [0, 1.9, .06], [.38, 1.82, 0], [.4, 1.66, 0], [0, 1.66, .08], [-.38, 1.62, 0], [-.4, 1.46, 0], [0, 1.45, .08], [.38, 1.42, 0], [.4, 1.25, 0], [0, 1.2, .06], [-.36, 1.17, 0], [-.54, 1.16, 0]], .083, M('#FF9F1C'), [1, 1], 240);
    const gro = tuboR(T, [[-.6, 1.03, 0], [-.63, 1.55, 0], [-.59, 2.02, 0], [-.3, 2.08, .08], [.2, 2.06, .08], [.58, 2.08, 0], [.63, 1.6, 0], [.57, 1.08, 0], [.32, .93, 0], [0, .9, 0], [0, .72, 0]], .14, M('#8A5CF6'), [1.05, 1.12, 1, 1.08, 1, 1.05, 1, .9, .75, .65], 160);
    const org = [boca, eso, est, del, gro]; g.add(...org); g.traverse(o => { if (o.material !== pele && o.isMesh) o.castShadow = false; }); P.poe(g); V.sol([0, 1, 0], 6);
    return org;
  };
  const AT = [v(0, 4.73, .95), v(0, 3.7, .5), v(.3, 2.72, .5), v(0, 1.55, .5), v(.63, 1.55, .5)];
  /** Plano por dentro: fundo, mapa no canto, nome do órgão. */
  const dentro = (i, el = 6) => { verde(); V.sol([0, 0, 0], 4.5, [-.35, .6, 1]); V.camara({ para: [-.62, -.05, 0], cabe: [7.4, 4.15], az: 0, el }); const c = V.html(mapa(i) + `<p style="font:800 40px/1.08 var(--titulo);color:var(--forte);margin-top:6px">${NOMES[i].replace(' ', '<br>')}</p>`, 'v v-cartao'); c.style.cssText += 'left:36px;top:36px;width:272px;padding:16px 10px 20px;text-align:center'; V.entra(c, 420, { x: -60, y: 0 }); V.som('pop'); };

  // 1 · título
  let org = corpo(); V.camara({ para: [-1.75, 3.62, 0], cabe: [8.8, 5.7], az: 10, el: 6 }); V.deriva(-1.2);
  const m0 = maca(.34); P.poe(em(m0, 2.1, 4.3, .9)); P.nasce(m0, 600, 300); P.cada((dt, t) => { m0.rotation.z = .12 * S(t * 2); }); const tit = V.titulo('A viagem de uma maçã', 'Estudo do Meio'); await V.diz('Para onde vai a maçã que comes?', 3.4);
  const f0 = V.diz('Vai fazer uma viagem por dentro do corpo.', 3.6); tit.sai(); V.camara({ para: [0, 3.62, 0], cabe: [8.8, 5.7], az: 0 }, 1.6); await V.espera(.9); V.som('voa'); await P.vai(m0, { pos: [0, 4.73, 1], salto: .5 }, 1100); V.som('pousa'); await P.vai(m0, { esc: .3 }, 500); await f0;

  // 2 · a boca
  let cima, baixo, peda, inteira;
  await V.corta(() => {
    dentro(0, 4); P.poe(em(esfera(1.9, '#A52A48', { esc: [1.4, 1, .25], rug: .8, verniz: 0 }), 0, 0, -.9));
    const labio = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * PI * 2; labio.push([2.6 * C(a), 1.86 * S(a), .1]); } labio.pop(); P.poe(tubo(labio, .24, '#FF6B81', { fechado: true }));
    const dentes = (s, gr) => { for (let i = -3; i <= 3; i++) { const x = i * .52, y = s * (1.3 - .045 * i * i); gr.add(em(caixa(.45, .6 - Math.abs(i) * .03, .4, 'branco', { r: .15 }), x, y - s * .14, -.1 - i * i * .03)); gr.add(em(esfera(.34, '#FF8FA3', { esc: [1, .8, .7] }), x, y + s * .22, -.2 - i * i * .03)); } };
    cima = grupo(); dentes(1, cima); baixo = grupo(); dentes(-1, baixo); baixo.add(em(esfera(1, '#FF5C7A', { esc: [1.5, .3, .6] }), 0, -.98, -.45)); baixo.position.y = -.12; cima.position.y = .1; P.poe(cima, baixo);
    inteira = maca(.6); P.poe(em(inteira, 0, -.1, .15)); peda = monte(['#F0413F', '#FFE9BE', '#FFD98A', '#FFE9BE'], .17, 16, .75); peda.visible = false; P.poe(em(peda, 0, -.1, .15));
  });
  const trinca = async () => { V.som('raspa'); await Promise.all([P.vai(cima, { pos: [0, -.42, 0] }, 190, 'entra'), P.vai(baixo, { pos: [0, .42, 0] }, 190, 'entra')]); V.som('clique'); await V.espera(.06); P.vai(cima, { pos: [0, .1, 0] }, 260, 'sai'); await P.vai(baixo, { pos: [0, -.12, 0] }, 260, 'sai'); };
  let f = V.diz('Na boca, os dentes trituram a maçã.', 3.8); await V.espera(.6); await trinca(); inteira.visible = false; peda.visible = true; peda.scale.set(.75, 1, .8); P.vai(peda, { esc: 1 }, 300, 'mola'); await trinca(); P.vai(peda, { esc: [1.2, .75, 1] }, 200); await trinca(); await f;
  const saliva = jorro(P, { n: 60, r: .07, c: '#7FD8FF', taxa: 22, nasce(p) { const lado = Math.random() < .5 ? -1 : 1; Object.assign(p, { x: lado * (1.2 + Math.random() * .4), y: .75, z: .25, vx: -lado * (.9 + Math.random() * .7), vy: .2, g: -2.6, vida: .85, s: .7 + Math.random() * .6 }); } }); V.som('agua');
  f = V.diz('A saliva molha a comida e amolece-a.', 3.6); P.vai(peda, { esc: [1.05, .7, 1] }, 1600); await V.espera(1.1); await trinca(); await f; saliva.ligado = false;

  // 3 · o esófago
  let pare, bolo;
  await V.corta(() => {
    dentro(1); P.poe(em(forma([[-1.35, -3.4], [1.35, -3.4], [1.35, 3.4], [-1.35, 3.4]], .2, '#B73C58', { r: .08 }), 0, 0, -.9));
    pare = []; for (const s of [-1, 1]) for (let i = 0; i < 17; i++) { const o = esfera(.42, i % 2 ? '#FF7390' : '#FF89A2', { esc: [1.1, .72, .9] }); em(o, s * 1.3, -2.8 + i * .35, -.15); o.s = s; pare.push(o); P.poe(o); }
    bolo = monte(['#F0413F', '#FFE9BE', '#FFD98A'], .2, 14, .42); P.poe(em(bolo, 0, 2.4, .1));
    P.cada(() => { for (const o of pare) { const d = o.position.y - (bolo.position.y + .75); o.position.x = o.s * (1.3 - .72 * Math.exp(-d * d / .16) + .14 * Math.exp(-((o.position.y - bolo.position.y) ** 2) / .2)); } });
  });
  f = V.diz('Passa pela faringe e o esófago empurra-a para baixo.', 4.4); const rf0 = P.rotulo('faringe', v(2.15, 1.55, 0), { cls: 'forte' }); await V.espera(.5); for (const y of [1.25, .1, -1.05, -2.4]) { V.som('bolha'); await P.vai(bolo, { pos: [0, y, .1] }, 760); await V.espera(.08); } await f; rf0.tira();

  // 4 · o estômago
  let boc, papa, suco;
  await V.corta(() => {
    dentro(2);
    const c = linha([[-.55, 1.75], [-.05, 1.2], [.75, 1.55], [1.75, 1], [1.9, -.15], [1.2, -1.15], [-.1, -1.45], [-1.3, -1.05], [-1.55, -.55], [-.9, -.4], [-.75, .25], [-.95, 1.55]]); c.closed = true;
    const pts = c.getSpacedPoints(90).slice(0, 90); P.poe(em(forma(pts.map(p => [p.x, p.y]), .2, '#C9486A', { r: .06 }), 0, 0, -.75), tubo(pts.map(p => v(p.x, p.y, -.35)), .2, '#FF8A8A', { fechado: true, n: 180 }));
    P.poe(tubo([v(-.75, 2.9, -.45), v(-.78, 2.1, -.45), v(-.73, 1.45, -.45)], .28, '#FF7390'), tubo([v(-1.4, -.85, -.45), v(-2, -1.1, -.45), v(-2.15, -1.7, -.45)], .26, '#FF9F1C'));
    suco = forma([[-1.3, -.55], [-.75, -.28], [-.2, -.42], [.45, -.22], [1.1, -.4], [1.7, -.2], [1.55, -.65], [1.1, -1.05], [-.1, -1.3], [-1.15, -.95]], .08, '#FFC93C', { r: .03, suave: true }); P.poe(em(suco, 0, 0, -.52));
    boc = monte(['#F0413F', '#FFE9BE', '#F0413F', '#FFD98A'], .22, 13, .7); P.poe(em(boc, -.6, 1.7, -.1)); papa = monte(['#F0A24E', '#F7C27A', '#E8913F'], .2, 40, 1.05); papa.visible = false; P.poe(em(papa, .25, -.65, -.15));
  });
  f = V.diz('No estômago, mistura-se com o suco e fica uma papa.', 4.8); V.som('desce'); await P.vai(boc, { pos: [.25, -.45, -.1] }, 800, 'entra'); V.som('agua');
  const bolhas = jorro(P, { n: 30, r: .06, c: '#FFF1B0', taxa: 12, nasce(p) { Object.assign(p, { x: -.8 + Math.random() * 2, y: -1, z: .05, vy: .5 + Math.random() * .4, vida: 1, s: .5 + Math.random() * .8 }); } });
  await P.anima(1700, k => { boc.rotation.z = k * PI * 2.5; boc.position.x = .25 + .35 * S(k * PI * 5); boc.scale.setScalar(1 - .25 * k); }, 'linear'); papa.visible = true; papa.scale.setScalar(.4); boc.visible = false; V.som('bolha'); P.vai(papa, { esc: [1.1, .62, .8] }, 600, 'mola'); await P.anima(1300, k => { papa.position.x = .25 + .14 * S(k * PI * 4); papa.rotation.z = .1 * S(k * PI * 4); }, 'linear'); await f; bolhas.ligado = false;

  // 5 · o intestino delgado
  let pp, rn, rs;
  await V.corta(() => {
    dentro(3);
    const parede = (y, s) => { for (let i = 0; i < 30; i++) { const x = -2.45 + i * .169; P.poe(em(capsula(.085, .14, '#FF9D6E'), x, y - s * .16, -.1 + .05 * S(i * 3))); } P.poe(em(capsula(.17, 4.9, '#FF8A5C'), 0, y, -.15, { rot: [0, 0, 90] })); };
    P.poe(em(caixa(4.9, 1.5, .2, '#FFD6B8', { r: .1 }), 0, .72, -.55)); parede(1.5, 1); parede(-.02, -1);
    P.poe(em(capsula(.42, 4.7, '#E5203A'), 0, -.95, -.3, { rot: [0, 0, 90] }));
    pp = monte(['#F0A24E', '#F7C27A', '#E8913F'], .14, 30, .55); P.poe(em(pp, -1.9, .75, 0));
    const cel = Array.from({ length: 11 }, (_, i) => { const o = esfera(.14, '#A8001E', { esc: [1.2, .75, .5] }); P.poe(em(o, 0, -.95, .12)); return o; }); P.cada((dt, t) => cel.forEach((o, i) => { o.position.x = -2.3 + ((i * .42 + t * .7) % 4.6); o.position.y = -.95 + .1 * S(i * 2.3); }));
  });
  const nutr = jorro(P, { n: 80, r: .085, taxa: 0, material: mat('amarelo', { emis: .5 }), nasce(p) { Object.assign(p, { x0: pp.position.x + (Math.random() - .5) * .8, dx: .8 + Math.random() * .7, z0: .3, vida: 1.9, s: .8 + Math.random() * .4 }); p.x = p.x0; p.y = .6; p.z = .3; }, passo(p) { const k = p.t, d = Math.min(1, k * 1.7); p.x = p.x0 + p.dx * k; p.y = .62 - 1.55 * d * d * (3 - 2 * d) + .08 * S(k * 9); } });
  f = V.diz('No intestino delgado, os nutrientes passam para o sangue.', 4.8); P.vai(pp, { pos: [1.3, .75, 0], esc: .7 }, 7600, 'linear'); await V.espera(1.2); nutr.taxa = 16; V.som('plim'); rn = P.rotulo('nutrientes', v(1.75, .72, .4), { cls: 'forte' }); await V.espera(1.6); rs = P.rotulo('sangue', v(1.9, -1.55, .2), { cls: 'forte' }); V.som('pop'); await f;
  await V.diz('O sangue leva os nutrientes a todo o corpo.', 3.6); nutr.taxa = 0;

  // 6 · o intestino grosso
  let res;
  await V.corta(() => {
    dentro(4);
    P.poe(em(caixa(4.9, 2, .2, '#D9C7FF', { r: .1 }), 0, 0, -.65)); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) P.poe(em(esfera(.42, i % 2 ? '#8A5CF6' : '#9B72FA', { esc: [.85, .8, .8] }), -2.25 + i * .56, s * 1.15, -.2));
    res = monte(['#B0793F', '#9C6632', '#BD8A4C'], .23, 26, .8); P.poe(em(res, -1.5, 0, 0));
  });
  const gotas = jorro(P, { n: 60, r: .09, c: '#37B6F0', taxa: 0, nasce(p) { const s = Math.random() < .5 ? -1 : 1; Object.assign(p, { x: res.position.x + (Math.random() - .5) * 1.1, y: s * .3, z: .45, vy: s * (.9 + Math.random() * .5), vida: 1.35, s: .8 + Math.random() * .5 }); } });
  f = V.diz('No intestino grosso, o corpo aproveita a água.', 4.2); P.vai(res, { pos: [0, 0, 0], esc: .8 }, 3800); await V.espera(.8); gotas.taxa = 16; V.som('agua'); const ra = P.rotulo('água', v(1.35, .85, .5), { cls: 'forte' }); await f; gotas.taxa = 0;
  f = V.diz('O resto sai do corpo: são as fezes.', 3.6); ra.tira(); const rf = P.rotulo('fezes', res, { cls: 'forte', dy: .75 }); await V.espera(1.1); V.som('voa'); await P.vai(res, { pos: [3.9, 0, 0] }, 1700, 'entra'); rf.tira(); await f;

  // 7 · pensar
  await V.corta(() => { org = corpo(); V.camara({ para: [0, 1.5, 0], cabe: [8.4, 4.75], az: 0, el: 4 }); ['A', 'B', 'C'].forEach((t, i) => { const [at, x, y] = [[AT[2], 1.75, 2.85], [AT[3], -1.75, 1.75], [AT[4], 1.75, 1.35]][i]; P.rotulo(`**${t}**: ${['estômago', 'intestino delgado', 'intestino grosso'][i]}`, v(x + (x > 0 ? .35 : -.75), y, .5), { cls: 'forte' }); P.poe(tubo([v(x > 0 ? at.x + .15 : at.x - .35, at.y, .6), v(x > 0 ? x - .3 : x, y, .6)], .02, 'tinta', { n: 4 })); }); });
  await V.pensa('Onde passam os nutrientes para o sangue?', { cls: 'baixo', diz: 'Pensa tu. Onde passam os nutrientes para o sangue?' });
  V.som('certo'); const q = V.letreiro('No <b>intestino delgado</b>', 'meia'); const d = org[3]; P.anima(2200, k => { const s = 1 + .14 * Math.abs(S(k * PI * 3)) * (1 - k * .5); d.scale.set(s, s, 1); d.position.set(0, 1.55 * (1 - s), 0); }, 'linear'); await V.diz('No intestino delgado. É fino e muito comprido.', 4); q.sai();

  // 8 · resumo
  let pr; await V.corta(async () => { V.estudio('#A9E5C1'); V.enfeites(['estrela', 'bola'], { c: '#DDF5E7' }); V.sol([0, 0, 0], 4); V.camara({ para: [-1.6, .95, 0], cabe: [5.8, 3.25], az: 0, el: 10 }); pr = await V.pip({ pos: [.45, 0, 0], az: -14 }); const mm = maca(.24); P.poe(em(mm, -.3, .23, .5)); P.nasce(mm, 500, 200); }); pr.festa();
  await V.resumo('Já sabes!', ['A digestão começa na <b>boca</b>.', 'No <b>intestino delgado</b>, os nutrientes passam para o sangue.', 'No <b>intestino grosso</b>, aproveita-se a água.'], { diz: ['A digestão começa na boca.', 'No intestino delgado, os nutrientes passam para o sangue.', 'No intestino grosso, o corpo aproveita a água.'] }); pr.acena(3); await V.espera(1);
} };
