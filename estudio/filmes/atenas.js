// A democracia de Atenas (7.º ano, História): a cidade, quem decidia, quem ficava de fora, sorteio, ostracismo e o que mudou.
import { T } from '../../app/tres/motor.js'; import { em, grupo, esfera, cilindro, caixa, torno, forma } from '../../app/tres/pecas3.js'; import { terreno, fita, curva } from '../../app/tres/terreno.js';
import { monta, bloco, oliveira, cipreste, pessoa, casinha, PEDRA, PEDRA2, TELHA } from '../../app/labs/pecas-classicas.js';
import { H, altura, pinta, meiaPartenon, propileus, erecteion, nike, agora, pnyx, figura } from './pecas-d.js';

function cidade(P) {
  const c = P.poe(grupo()); c.add(terreno({ x: [-5.9, 4.7], z: [-3.6, 3.6], n: 140, f: altura, pinta, base: -.55, camadas: [['#B98352', .22], ['#96633C', 99]] }));
  const muro = monta(); for (let i = 0; i < 96; i++) { const a = i / 96 * Math.PI * 2, co = Math.cos(a), s = Math.sin(a), k = (co ** 4 + s ** 4) ** -.25, x = 1.25 + 2.72 * co * k, z = 2.02 * s * k; if (x < -1 && Math.abs(z) < 1.62) continue; const b = a + .03, kb = (Math.cos(b) ** 4 + Math.sin(b) ** 4) ** -.25, ry = -Math.atan2(2.02 * Math.sin(b) * kb - z, 1.25 + 2.72 * Math.cos(b) * kb - x) * 180 / Math.PI, comp = Math.hypot(1.25 + 2.72 * Math.cos(a + .066) * kb - x, 2.02 * Math.sin(a + .066) * kb - z) + .03; muro.p(bloco(comp, .42, .13, .012), i % 2 ? '#DDBF8C' : '#D3B27E', [x, H - .26, z], ry); muro.p(bloco(comp * .5, .07, .13, .008), '#E8CD9C', [x, H + .16, z], ry); }
  c.add(muro.faz(), fita(altura, curva([[-3.85, -.95], [-3.55, -.3], [-3.05, -.02], [-2.3, 0], [-1.6, 0]], 50), { larg: [.19, .19], cor: '#F6E6BF', clara: '#E7D09E', sobe: .03, corre: 0 }));
  const m = monta();
  [[-2.45, -2.9, 10], [-1.75, -2.75, -15], [-1.05, -3.05, 5], [-.3, -2.85, 20], [.55, -3.1, -8], [1.35, -2.9, 12], [2.15, -3.1, -20], [3, -2.85, 8], [3.85, -2.5, 40], [4.3, -1.55, 80], [4.25, 1.6, 95], [3.75, 2.55, -35], [2.9, 2.95, 5], [2.05, 3.15, -12], [1.25, 2.95, 18], [.4, 3.1, -5], [-.45, 2.9, 14], [-1.3, 3.05, -18], [-2.05, 2.55, 30], [-2.5, 1.5, 75], [-5.3, .1, 85], [-5.35, .75, 100]].forEach(([x, z, r], i) => casinha(m, x, altura(x, z) - .03, z, r, .4 + (i % 3) * .06, .3, i % 4 ? PEDRA : '#FFE3CF', i % 5 === 2 ? '#C95A3E' : TELHA));
  [[-2.6, -1.6], [-2.35, -.95], [-2.55, .95], [-2.15, -2.05], [-3.2, 1.2], [-3, 3.1], [-5.4, -3.1], [-5.45, 3.15], [-.9, 2.5], [.9, 2.55], [2.45, 2.6], [4.35, .5], [4.35, -.5], [4.15, 3.2], [-.9, -2.45], [1.1, -2.5], [2.6, -2.5], [-3.2, -3.2], [4.35, -3.2], [-2.85, 2.05], [3.3, 2.35], [.2, -2.4]].forEach(([x, z], i) => (i % 3 === 1 ? cipreste : oliveira)(m, x, altura(x, z) - .02, z, .9 + (i % 4) * .1));
  c.add(m.faz());
  const part = em(grupo(), 1.55, H, .65), sul = meiaPartenon(), norte = meiaPartenon(); norte.g.scale.z = -1; part.add(sul.g, norte.g);
  c.add(part, em(erecteion(), 1.05, H, -1.25), em(propileus(), -1.12, H, 0), em(nike(), -1.25, H, 1.4), em(agora(), -4.15, 0, -1.9), em(pnyx(), -4.1, altura(-4.1, 2.15) - .03, 2.15, { rot: [0, -90, 0] }));
  return c;
}

/** Jarro de barro com asas. */
const jarro = (s = 1) => { const g = grupo(torno([[0, 0], [.18, 0], [.34, .2], [.38, .45], [.26, .68], [.17, .78], [.22, .9], [.18, .9], [.14, .8]], '#C8643C'), em(torno([[.382, .38], [.39, .45], [.372, .52]], '#2E2320'), 0, 0, 0)); g.scale.setScalar(s); return g; };
/** Um caco de cerâmica com riscos (sem nome). */
function caco() {
  const g = grupo(forma([[-.55, -.28], [-.2, -.5], [.45, -.36], [.6, .05], [.3, .46], [-.12, .34], [-.5, .42], [-.66, .06]], .12, '#C8643C', { r: .03 }));
  for (const [x, y, l, a] of [[-.34, .08, .22, 70], [-.22, .06, .2, -20], [-.06, .1, .24, 90], [.08, .08, .18, 30], [.22, .09, .24, 80], [-.3, -.18, .2, 10], [-.06, -.2, .2, -70], [.14, -.16, .26, 0]]) g.add(em(caixa(l, .045, .02, '#FBE3C0', { r: .008 }), x, y, .125, { rot: [0, 0, a] }));
  return g;
}

export default { ano: 7, disc: 'hist', poster: 3.2, async filme(P, V) {
  const fundo = () => { P.fundo('#FFB84D', '#FFE7BC'); P.luz({ forca: 2.2 }); };
  const estudio = (c = '#E9A23B') => { V.estudio(c, { perto: 17, longe: 38 }); V.sol([0, 0, 0], 8); };
  const rot = (t, x, y, z, cls = 'forte') => { const r = P.rotulo(t, new T.Vector3(x, y, z), { cls }); V.som('pop'); return r; };
  const gente = (quem, x, z, e = 1, i = 0) => { const f = figura(quem, i); f.position.set(x, 0, z); f.scale.setScalar(e); P.poe(f); return f; };
  const ergue = (l, atraso = .09, ms = 380) => Promise.all(l.map((f, i) => P.anima(ms + i * atraso * 1000, k => { const q = Math.max(0, (k * (ms + i * atraso * 1000) - i * atraso * 1000) / ms); f.braco(Math.min(1, q)); })));

  // 1 · título
  fundo(); cidade(P); V.sol([0, 0, 0], 7); V.camara({ para: [-2.1, .5, -2], cabe: [12, 6.75], az: -40, el: 30 });
  V.camara({ az: -52 }, 5, 'linear'); const veu = V.html('', 'v'); veu.style.cssText = 'left:0;top:0;width:860px;height:720px;background:linear-gradient(90deg,#FFDCA0 55%,rgba(255,220,160,0))'; V.titulo('Quem mandava em Atenas?', 'História'); await V.diz('No século V antes de Cristo, os cidadãos governavam Atenas.', 4.2);

  // 2 · a cidade
  document.querySelector('.v-tit')?.remove(); veu.remove();
  V.camara({ para: [.8, H + .2, 0], cabe: [6.4, 3.6], az: -52, el: 25 }, 1.8); let r = rot('Acrópole', .9, H + 1.7, .2);
  await V.diz('No alto, a Acrópole, com templos como o Pártenon.', 3.8);
  r.tira(); V.camara({ para: [-4.15, .35, -1.9], cabe: [4.9, 2.76], az: -48, el: 40 }, 1.6); r = rot('Ágora', -4.3, 1.3, -2.1);
  await V.diz('Em baixo, a ágora, a praça pública.', 2.8);
  r.tira(); V.camara({ para: [-4.1, 1, 2.15], cabe: [4.6, 2.6], az: -84, el: 34 }, 1.6); r = rot('Pnyx', -4.1, 1.75, 2.15);
  await V.diz('E nesta colina, a Pnyx, reunia a assembleia: a Eclésia.', 3.9);

  // 3 · a assembleia vota
  const voto = [];
  await V.corta(() => { estudio(); V.camara({ para: [0, .9, 0], cabe: [8.6, 4.84], az: -6, el: 17 }); for (let k = 0; k < 3; k++) for (let i = 0; i < 7 - (k % 2); i++) voto.push(gente('cidadao', (i - (6 - (k % 2)) / 2) * .82, -k * .8 + .7, 1, i + k * 7)); voto.forEach((f, i) => P.nasce(f, 340, i * 25)); });
  V.camara({ az: 7 }, 5, 'linear'); const f3 = V.diz('Ali, os cidadãos votavam eles próprios as leis, de braço no ar.', 4.4);
  await V.espera(1.6); V.som('sobe'); ergue(voto.filter((_, i) => i % 5 !== 3), .07); await V.espera(.8); V.letreiro('democracia <b>direta</b>', 'cima'); await f3;

  // 4 · quem podia e quem não podia
  const G = { cidadao: [], mulher: [], meteco: [], escravo: [] };
  const lugares = { cidadao: -4.35, mulher: -1.45, meteco: 1.45, escravo: 4.35 };
  await V.corta(() => { estudio(); V.camara({ para: [0, .75, 0], cabe: [11.8, 6.64], az: 0, el: 30 });
    const tipos = []; for (let i = 0; i < 24; i++) tipos.push(['mulher', 'escravo', 'cidadao', 'meteco', 'mulher', 'escravo'][(i * 5 + Math.floor(i / 6)) % 6]);
    tipos.forEach((q, i) => { const f = gente(q, (i % 8 - 3.5) * 1.05 + (Math.floor(i / 8) % 2) * .3, -1.3 + Math.floor(i / 8) * 1.1, .95, i); G[q].push(f); P.nasce(f, 340, i * 25); }); });
  await V.diz('Mas só uma minoria dos habitantes podia votar.', 3);
  const junta = (q, ms = 900) => G[q].forEach((f, i) => P.vai(f, { pos: [lugares[q] + (i % 3 - 1) * .7, 0, -.9 + Math.floor(i / 3) * .9], salto: .35 }, ms + i * 50));
  const f4 = V.diz('Cidadãos eram os homens com mais de dezoito anos, filhos de atenienses.', 5); junta('cidadao'); V.som('voa'); P.rotulo('o desenho não mostra quantos eram', new T.Vector3(0, .1, 2.2), { cls: 'peq' }); await V.espera(1); rot('Cidadãos', lugares.cidadao, 2.15, -.6); ergue(G.cidadao, .05); await f4;
  const f5 = V.diz('De fora ficavam as mulheres, os metecos, estrangeiros residentes, e os escravos.', 5.6);
  for (const [q, n] of [['mulher', 'Mulheres'], ['meteco', 'Metecos'], ['escravo', 'Escravos']]) { junta(q, 800); V.som('pop'); await V.espera(.8); rot(n, lugares[q], 2.15, -.6); await V.espera(.7); } await f5;
 await V.espera(.3); 
  // 5 · sorteio
  let cid = [], j;
  await V.corta(() => { estudio(); V.camara({ para: [0, 1.05, 0], cabe: [8.8, 4.95], az: 0, el: 18 }); cid = [-3.2, -2.1, -1, 1, 2.1, 3.2].map((x, i) => gente('cidadao', x, -.3, 1.15, i + 1)); j = P.poe(em(jarro(1.25), 0, 0, .5)); });
  const f6 = V.diz('Muitos cargos eram sorteados, como os quinhentos lugares da Bulé.', 4.6);
  rot('sorteio', 0, 2.55, .4);
  for (const [n, i] of [1, 4, 0].entries()) { await V.espera(.55); P.anima(300, k => { j.rotation.z = .12 * Math.sin(k * Math.PI * 3) * (1 - k); }, 'linear'); const b = esfera(.13, '#3D7BFF'); b.position.set(0, 1.1, .5); P.poe(b); V.som('nota:' + n * 2); await P.vai(b, { pos: [cid[i].position.x, 1.5, -.3], salto: 1 }, 650); P.vai(cid[i], { esc: 1.32 }, 300, 'mola'); } await f6;

  // 6 · ostracismo
  let c, sai;
  await V.corta(() => { estudio(); V.camara({ para: [0, 1.05, 0], cabe: [8.8, 4.95], az: 0, el: 14 }); c = em(caco(), -1.9, 1.5, .3, { esc: 1.9 }); P.poe(c); P.nasce(c, 500); P.poe(em(jarro(1.4), 1.2, 0, .2)); sai = gente('cidadao', 3, -.4, 1.2, 2); });
  const o1 = rot('ostracismo', -1.9, 3.05, .3);
  const f7 = V.diz('No ostracismo, escrevia-se num caco o nome de quem julgava perigoso para a democracia.', 5.2); V.som('raspa', 1); await V.espera(2.7);
  await P.vai(c, { pos: [1.2, 1.45, .2], esc: .5, salto: .9 }, 900); await P.vai(c, { pos: [1.2, .7, .2], esc: .3 }, 300, 'entra'); P.tira(c); V.som('clique'); await f7;
  const f8 = V.diz('Com votos suficientes, o mais votado saía da cidade por dez anos.', 4.4);
  await V.espera(1); o1.tira(); V.som('voa'); sai.rotation.y = 1.3; P.anima(3000, k => { sai.position.x = 3 + 1.6 * k; sai.position.y = .12 * Math.abs(Math.sin(k * 22)); }, 'linear'); await V.espera(.8); rot('10 anos', 3.3, 2.2, -.4); await f8;

  // 7 · e hoje?
  const dep = [];
  await V.corta(() => { estudio(); V.camara({ para: [0, 1.05, 0], cabe: [11, 6.2], az: 0, el: 30 });
    const a = []; for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) a.push(gente('cidadao', -4.4 + i * .8 + k * .3, -k * .9 + .5, .95, i + k * 4)); ergue(a, .08);
    P.poe(em(cilindro(2.6, .12, '#F3DCAE'), 2.9, -.06, 0, { esc: [1, 1, .72] }));
    for (const [raio, n] of [[1.1, 4], [2.1, 7]]) for (let i = 0; i < n; i++) { const w = Math.PI * (.08 + .84 * i / (n - 1)), f = gente(i % 2 ? 'mulher' : 'cidadao', 2.9 + Math.cos(w) * raio, .9 - Math.sin(w) * raio * .9, .95, i + 1); dep.push(f); P.nasce(f, 340, 300 + i * 60); }
    rot('Atenas: direta', -3.1, 2.3, 0); rot('Hoje: representativa', 2.9, 2.3, 0); });
  const f9 = V.diz('Hoje votam mulheres e homens, e elegem deputados que fazem as leis.', 5.2); await V.espera(1.8); V.som('certo'); dep.forEach((f, i) => P.anima(500, k => { f.position.y = .25 * Math.sin(Math.PI * k); }, 'linear')); await f9;

  // 8 · pensar
  await V.corta(() => { estudio(); V.camara({ para: [0, .35, 0], cabe: [8, 4.5], az: 0, el: 15 }); const m = gente('meteco', 0, 0, 1.5, 0); P.nasce(m, 450); for (const [x, z] of [[.75, .2], [.95, .45], [.62, .55]]) { const d = em(cilindro(.17, .07, '#FFCB3C'), x, 0, z); P.poe(d); } });
  await V.pensa('Um meteco rico podia votar na Eclésia?', { cls: 'baixo' });
  const l = V.letreiro('<b>Não</b>: não era cidadão'); V.som('certo'); await V.diz('Não: o que contava era ser cidadão, não ser rico.', 3.4); l.sai();

  // 9 · resumo
  await V.corta(() => { estudio(); V.camara({ para: [-2.9, 1.1, 0], cabe: [9.4, 5.3], az: -8, el: 16 }); const a = []; for (let k = 0; k < 2; k++) for (let i = 0; i < 3; i++) a.push(gente('cidadao', -.5 + i * .85 + k * .35, -k * .9 + .5, 1.1, i + k * 3)); V.espera(.8).then(() => ergue(a, .12)); });
  await V.resumo('Em resumo', ['Os cidadãos votavam as leis: democracia <b>direta</b>.', '<b>Mulheres, metecos e escravos</b> ficavam de fora.', 'Hoje <b>elegemos representantes</b>.'], { diz: ['Os cidadãos votavam as leis.', 'Muitos ficavam de fora.', 'Hoje elegemos representantes.'] }); await V.espera(.5);
} };
