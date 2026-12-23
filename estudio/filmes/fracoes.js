// Frações: partes iguais de uma unidade (3.º ano)
import { em, grupo, cilindro, esfera, toro, forma, tubo, vidro, caixa } from '../../app/tres/pecas3.js'; import { cartao, etiqueta } from './pecas-a.js';

const R = 1.85, G = Math.PI / 180, pol = (a, r, y = 0) => [Math.cos(a * G) * r, y, -Math.sin(a * G) * r];
const setor = (r, a0, a1, h, c, o) => { const pts = [[0, 0]]; for (let i = 0; i <= 32; i++) { const a = (a0 + (a1 - a0) * i / 32) * G; pts.push([Math.cos(a) * r, Math.sin(a) * r]); } return em(forma(pts, h, c, { r: .025, ...o }), 0, 0, 0, { rot: [-90, 0, 0] }); };
/** Fatia de pizza entre os ângulos a0 e a1 (90 = atrás, -90 = à frente). a1 - a0 = 360 dá a pizza inteira. */
function fatia(a0, a1) {
  const d = a1 - a0, todo = d >= 360, disco = (r, h, c, y) => em(cilindro(r, h, c, { bis: .02, n: 64, rug: .6 }), 0, y, 0);
  const g = grupo(todo ? [disco(R, .2, '#E8A552', 0), disco(R - .2, .05, '#E4492F', .19), disco(R - .28, .05, '#FFD45E', .23)] : [setor(R, a0, a1, .2, '#E8A552', { rug: .7 }), em(setor(R - .2, a0 + .3, a1 - .3, .05, '#E4492F'), 0, .19, 0, { rot: [-90, 0, 0] }), em(setor(R - .28, a0 + .8, a1 - .8, .05, '#FFD45E'), 0, .23, 0, { rot: [-90, 0, 0] })]);
  const borda = toro(R - .14, .14, '#D98E3F', { arco: todo ? 360 : d - 2.5, rug: .75, n: 72 }); borda.rotation.set(-Math.PI / 2, 0, (a0 + (todo ? 0 : 1.25)) * G); borda.position.y = .24; g.add(borda);
  for (let k = 0; k < 24; k++) { const a = 82.5 - k * 15, rel = ((a - a0) % 360 + 360) % 360; if (rel >= d) continue; const r = k % 2 ? R * .66 : R * .42; g.add(em(cilindro(.15, .06, '#D63A4A', { bis: .02 }), ...pol(a, r, .27))); g.add(em(esfera(.06, '#22A866', { n: 10, esc: [1.5, .5, 1] }), ...pol(a, k % 2 ? R * .34 : R * .68, .29), { rot: [0, a, 0] })); }
  g.meio = (a0 + a1) / 2; return g;
}
const tabua = (r = R + .22) => em(cilindro(r, .2, 'madeira', { bis: .07, rug: .7, n: 64 }), 0, -.2, 0);
const fr = (c, b, cc = 'var(--forte)', cb = 'var(--forte)') => `<span class="frac" style="font-size:1em"><span style="color:${cc}">${c}</span><span style="color:${cb}">${b}</span></span>`;
const grande = (c, b, nome, qc, qb) => `<div style="font-size:150px;line-height:1">${fr(c, b, qc, qb)}</div><div style="font-size:52px;margin-top:14px">${nome}</div>`;

export default { ano: 3, disc: 'mat', poster: 2.6, async filme(P, V) {
  const mesa = (c = '#FFD08A') => { V.estudio(c, { y: -.21 }); V.enfeites(['mais', 'bola', 'anel', 'estrela'], { c: '#FFF1D6', z: -7 }); V.sol([0, 0, 0], 5); };
  const pizza = (x, z, cortes, esc = 1) => { const b = grupo(tabua()), f = cortes.map(([a0, a1]) => fatia(a0, a1)); b.add(...f); b.position.set(x, 0, z); b.scale.setScalar(esc); P.poe(b); b.f = f; return b; };
  const n4 = [[0, 90], [-90, 0], [180, 270], [90, 180]], afasta = (g, d, y = 0, ms = 500) => P.vai(g, { pos: pol(g.meio, d, y) }, ms, 'mola');
  const salta = (g, n) => { V.som('nota:' + n); const p = g.position.clone(); return P.anima(420, k => { g.position.y = p.y + .55 * Math.sin(Math.PI * k); }, 'linear'); };
  /** A roda que corta: um traço de lado a lado em cada ângulo. */
  const corta = async (x, angs) => { const roda = grupo(em(cilindro(.36, .08, 'cinza', { metal: .6, rug: .25 }), 0, 0, -.04, { rot: [90, 0, 0] }), em(caixa(.16, .8, .14, 'azul', { r: .06 }), 0, .46, .09)); P.poe(roda); for (const a of angs) { const de = pol(a, R + .2, .6), ate = pol(a + 180, R + .2, .6); roda.rotation.y = a * G; V.som('passa'); await P.anima(520, k => { roda.position.set(x + de[0] + (ate[0] - de[0]) * k, .6, de[2] + (ate[2] - de[2]) * k); }, 'suave'); } P.tira(roda); };

  // 1 · título
  mesa(); V.camara({ para: [-2.4, 0, 0], cabe: [10, 5.6], az: 0, el: 46 }); const p0 = pizza(0, 0, [[0, 360]]); P.nasce(p0, 700, 100); V.camara({ az: 8 }, 4, 'linear');
  V.titulo('Frações: partes iguais', 'Matemática'); await V.diz('Uma fração é uma parte de um todo.', 3.3);

  // 2 · cortar em quatro
  let A; await V.corta(() => { mesa(); V.camara({ para: [1.75, 0, 0], cabe: [8.2, 4.7], az: 0, el: 55 }); A = pizza(0, 0, [[0, 360]]); });
  await V.diz('Esta pizza inteira é a unidade.', 2.6);
  let f = V.diz('Cortamos em quatro partes iguais.', 2.9); await corta(0, [0, 90]); P.tira(A); A = pizza(0, 0, n4); A.f.forEach(g => afasta(g, .1)); V.som('pop'); await f;

  // 3 · um quarto
  afasta(A.f[1], .75, .25); V.som('voa'); const c = cartao(V, grande(1, 4, 'um quarto'), { l: 380, d: 40 });
  await V.diz('Uma fatia é um quarto.', 2.5);
  c.poe(grande(1, 4, '4 partes iguais', '#C4CEDB'), 'certo'); f = V.diz('O número de baixo conta as partes iguais.', 3.4); await V.espera(.4); for (const [j, i] of [0, 1, 2, 3].entries()) { salta(A.f[i], j * 2); await V.espera(.45); } await f;
  c.poe(grande(1, 4, '1 escolhida', undefined, '#C4CEDB'), 'certo'); f = V.diz('O de cima conta as que escolhemos.', 3); await V.espera(.6); salta(A.f[1], 4); await f;

  // 4 · dois quartos é o mesmo que metade
  P.vai(A.f[0], { pos: [.85, 0, -.02] }, 600, 'mola'); P.vai(A.f[1], { pos: [.85, 0, .02] }, 600, 'mola'); V.som('voa'); c.poe(grande(2, 4, 'dois quartos'));
  await V.diz('Duas fatias são dois quartos.', 2.7);
  const meia = grupo(setor(R, -90, 90, .08, '#8A5CF6')); meia.children[0].material = vidro('#8A5CF6', .42); meia.add(tubo([...Array.from({ length: 25 }, (_, i) => pol(-90 + i * 7.5, R, .06)), pol(90, R * .5, .06), [0, .06, 0], pol(-90, R * .5, .06)], .045, '#6B3FE0', { fechado: true, n: 160 }));
  meia.position.set(-.1, .5, 0); meia.rotation.y = Math.PI; P.poe(meia); P.nasce(meia, 400); V.som('pop'); 
  f = V.diz('E tapam exatamente metade da pizza!', 3.6); await V.espera(.9); await P.vai(meia, { pos: [.85, .36, 0], rot: [0, 0, 0], salto: 1.1 }, 1100, 'suave'); V.som('plim'); const rm = etiqueta(P, '**metade**', new P.T.Vector3(2.3, .5, 1.9), { cls: 'forte' }); await c.poe(`<div style="font-size:92px;white-space:nowrap">${fr(2, 4)} = ${fr(1, 2)}</div>`, 'certo'); await f;
  rm.tira(); c.sai();

  // 5 · partes desiguais
  let B; await V.corta(() => { mesa('#FFC2BC'); V.camara({ para: [0, 0, .55], cabe: [7.4, 5], az: 0, el: 58 }); B = pizza(0, 0, [[-45, 90], [-90, -45], [150, 270], [90, 150]]); B.f.forEach(g => g.position.set(...pol(g.meio, .16))); });
  f = V.diz('E estas? São quatro, mas não são iguais.', 3.4); for (const [j, i] of [0, 1, 2, 3].entries()) { await V.espera(.4); salta(B.f[i], [7, 0, 5, 2][j]); } await f;
  const nq = V.letreiro('Não são quartos'); await V.diz('Por isso, não são quartos.', 2.4);

  // 6 · mais partes, fatias mais pequenas
  let tres; await V.corta(() => { mesa('#A9E5C1'); V.camara({ para: [0, 0, -.3], cabe: [9.6, 5.4], az: 0, el: 52 }); tres = [2, 4, 8].map((n, i) => { const p = pizza((i - 1) * 3.15, 0, Array.from({ length: n }, (_, j) => [-90 - 180 / n + j * 360 / n, -90 + 180 / n + j * 360 / n]), .7); P.nasce(p, 450, i * 250); V.som('pop', i * .25); return p; }); });
  f = V.diz('Corta em duas, em quatro e em oito.', 3.4); await V.espera(1.1); for (const [i, n] of [2, 4, 8].entries()) { afasta(tres[i].f[0], .7, .35); V.som('nota:' + i * 3); const lt = V.letreiro(`${fr(1, n)} ${['um meio', 'um quarto', 'um oitavo'][i]}`, 'cima meia'); Object.assign(lt.e.style, { left: 640 + (i - 1) * 420 + 'px', fontSize: '44px', padding: '14px 28px' }); await V.espera(.65); } await f;
  await V.diz('Quanto mais partes, mais pequena é cada fatia.', 3.6);

  // 7 · pensa tu
  let D, pr; await V.corta(() => { mesa('#9DBDFF'); V.camara({ para: [0, -.1, .75], cabe: [9, 5.7], az: 0, el: 52 }); D = pizza(-2.3, 0, n4); D.f.forEach(g => g.position.set(...pol(g.meio, .08))); pr = grupo(em(cilindro(R + .25, .14, 'branco', { bis: .06, n: 64 }), 0, -.2, 0), em(cilindro(R + .08, .1, '#D9E6FF', { bis: .05, n: 64 }), 0, -.11, 0)); em(pr, 2.3, 0, 0); P.poe(pr); });
  const vao = [0, 1, 3]; await V.espera(.2); for (const i of vao) { const g = D.f[i]; P.vai(g, { pos: [4.6 + pol(g.meio, .08)[0], .02, pol(g.meio, .08)[2]], salto: 1.6 }, 650); V.som('pop', .5); await V.espera(.25); }
  await V.pensa('Que fração da pizza está no prato?', { cls: 'baixo', s: 2.8, diz: 'Pensa tu. Que fração da pizza está no prato?' });
  for (const [j, i] of vao.entries()) { salta(D.f[i], j * 2); await V.espera(.35); }
  V.letreiro(`${fr(3, 4)} três quartos`); V.som('certo'); await V.diz('Três das quatro partes: três quartos.', 3);

  // 8 · resumo
  let pp; await V.corta(async () => { V.estudio('#9DBDFF'); V.enfeites(['estrela', 'bola'], { c: '#DCE8FF' }); V.sol([0, 0, 0], 4); V.camara({ para: [-1.5, .95, 0], cabe: [5.6, 3.1], az: 0, el: 10 }); pp = await V.pip({ pos: [.35, 0, 0], az: -14 }); }); pp.festa();
  await V.resumo('Já sabes!', ['As partes têm de ser <b>iguais</b>.', 'Em baixo, as partes iguais.<br>Em cima, as <b>escolhidas</b>.', 'Mais partes, fatias <b>mais pequenas</b>.'], { diz: ['As partes têm de ser iguais.', 'Em baixo, as partes. Em cima, as escolhidas.', 'Mais partes, fatias mais pequenas.'] }); pp.acena(4); await V.espera(.6);
} };
