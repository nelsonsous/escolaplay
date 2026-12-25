// Como Roma governou um mar inteiro (7.º ano, História): o mapa a pintar-se, o exército e as estradas, a cidade, o que ficou.
import { T } from '../../app/tres/motor.js'; import { em, grupo, esfera, cilindro, caixa, texto, mat } from '../../app/tres/pecas3.js'; import { continentes } from '../../app/tres/terra.js';
import { monta, bloco, tambor, vao, oliveira, cipreste, MARMORE, PEDRA, TELHA } from '../../app/labs/pecas-classicas.js';
import { temploRomano, forum, anfiteatro } from './pecas-d.js';

// ——— mapa em relevo (simplificado: as fronteiras são aproximadas) ———
const LON = [-13, 49], LAT = [23, 58], ESC = .21, KX = .743, W = 2816, H = Math.round(W * (LAT[1] - LAT[0]) / ((LON[1] - LON[0]) * KX)), ROMA = [12.5, 41.9];
const LARG = (LON[1] - LON[0]) * KX * ESC, ALT = (LAT[1] - LAT[0]) * ESC;
const no = (lon, lat, y = .16) => new T.Vector3((lon - (LON[0] + LON[1]) / 2) * KX * ESC, y, -(lat - (LAT[0] + LAT[1]) / 2) * ESC);
const ITALIA = [[7, 43.8], [7, 46], [10, 46.8], [13.8, 46.5], [13.8, 45], [12.6, 44], [14.5, 42.4], [16.5, 41.8], [19, 40], [17.2, 38.8], [16, 37.8], [15.4, 39.8], [13, 40.8], [11, 42], [10, 43.6], [8.6, 44.3]];
const AUGUSTO = [[-10, 44], [-2, 43.8], [-5.2, 48.8], [1, 50.2], [4, 52], [7, 51], [8, 47.6], [13, 47.3], [16, 45.8], [19, 43.8], [22, 42.5], [26, 41.8], [29, 41.2], [33, 42.2], [36, 41.5], [36, 39], [38, 37.6], [39.5, 36], [37, 32], [35.8, 29.8], [33, 29.5], [33.5, 24], [29, 24.5], [28.5, 30], [25, 31], [20, 29.8], [16, 30.2], [11, 32], [8, 33.5], [8, 37.4], [1, 37.8], [-2, 36.4], [-5.6, 35.9], [-10, 36]];
const TRAJANO = [[-10, 44], [-2, 43.8], [-5.2, 48.8], [-6, 50], [-5.6, 52], [-5, 54.8], [-1.6, 55.4], [1.8, 53], [4, 52], [7, 51], [9, 49.2], [13, 48.6], [17, 48], [19, 47.5], [19.2, 46], [21, 46.2], [22.5, 47.8], [25.5, 47.8], [27, 46], [29.8, 45.4], [28.8, 43.6], [29, 41.6], [33, 42.3], [38, 41.2], [42, 41.8], [46, 40.8], [48.5, 39], [45, 37], [46, 34], [49, 30.5], [47, 29.8], [43, 33], [39.5, 33], [38, 30], [36.5, 28], [34.5, 28], [33.5, 28], [33.8, 24], [29, 24.5], [28.5, 30], [25, 31], [20, 29.8], [16, 30.2], [11, 32], [8, 34], [2, 34], [-3, 33], [-7, 33], [-10, 36]];
const PORTUGAL = [[-8.9, 41.9], [-8.2, 42.1], [-6.6, 41.9], [-6.2, 41.5], [-6.9, 41], [-6.9, 39.7], [-7.5, 39.6], [-7, 39], [-7.3, 38.4], [-7, 38], [-7.4, 37.2], [-9, 37], [-8.8, 38.4], [-9.5, 38.8], [-8.9, 40.2], [-8.7, 41.2]];
const SERRAS = [[7, 45.8, 3, 1, .3], [11.5, 46.6, 3, 1, .3], [1, 42.7, 2.6, .7, .2], [-4, 32.2, 5, 1.2, .24], [2, 35, 5, .8, .14], [13.4, 42.4, 1.2, 2, .18], [24, 46.5, 3, 1.6, .2], [22, 42, 3, 2, .18], [33, 37.3, 5, 1, .22], [43, 42.6, 4, .9, .34], [-4.5, 40.5, 4, 1.2, .14], [43, 38, 4, 3, .22]];

function mapa(P) {
  const px = (lon, lat) => [(lon - LON[0]) / (LON[1] - LON[0]) * W, (LAT[1] - lat) / (LAT[1] - LAT[0]) * H];
  const costa = (x, w, h) => { const sx = w / ((LON[1] - LON[0]) * 10), sy = h / ((LAT[1] - LAT[0]) * 10); x.save(); x.setTransform(sx, 0, 0, sy, -(LON[0] + 180) * 10 * sx, -(90 - LAT[1]) * 10 * sy); continentes(x, 3600); x.restore(); };
  const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: w < 600 })]; };
  // base: mar, terra e sombra das serras
  const [base, b] = tela(W, H); b.fillStyle = '#3B9BE0'; b.fillRect(0, 0, W, H); b.lineJoin = 'round'; for (const [l, a] of [[34, .35], [16, .6]]) { costa(b, W, H); b.strokeStyle = `rgba(150,220,250,${a})`; b.lineWidth = l; b.stroke(); }
  const [chao, c] = tela(W, H); { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#A9C77E'); g.addColorStop(.5, '#C6CF84'); g.addColorStop(.72, '#E6D193'); g.addColorStop(1, '#EFD899'); c.fillStyle = g; c.fillRect(0, 0, W, H); for (const [lo, la, rx, ry] of SERRAS) { const [x, y] = px(lo, la); c.save(); c.translate(x, y); c.scale(rx * W / 62 / 1.6, ry * H / 35 / 1.3); const m = c.createRadialGradient(0, 0, 0, 0, 0, 1); m.addColorStop(0, 'rgba(150,120,80,.65)'); m.addColorStop(1, 'rgba(150,120,80,0)'); c.fillStyle = m; c.fillRect(-1, -1, 2, 2); c.restore(); } }
  b.save(); costa(b, W, H); b.clip('evenodd'); b.drawImage(chao, 0, 0); b.restore(); costa(b, W, H); b.strokeStyle = '#7A8F55'; b.lineWidth = 3; b.stroke();
  const [cv, x] = tela(W, H), tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
  const linha = (l, k = 1) => { x.beginPath(); l.forEach(([lo, la], i) => x[i ? 'lineTo' : 'moveTo'](...px(lo, la))); x.closePath(); };
  /** feito: polígonos já pintados; novo: o que está a chegar, com raio k (0 a 1) a partir de Roma. */
  function pinta({ feito = [], novo, k = 1, portugal = false } = {}) {
    x.drawImage(base, 0, 0); x.save(); costa(x, W, H); x.clip('evenodd'); x.fillStyle = '#D8463F';
    for (const p of feito) { linha(p); x.fill(); }
    if (novo) { x.save(); x.beginPath(); x.arc(...px(...ROMA), 1 + k * k * W * .75, 0, 7); x.clip(); linha(novo); x.fill(); x.restore(); }
    x.restore(); if (portugal) { linha(PORTUGAL); x.fillStyle = 'rgba(255,255,255,.35)'; x.fill(); x.strokeStyle = '#FFFFFF'; x.lineWidth = 7; x.stroke(); }
    tx.needsUpdate = true;
  }
  // relevo
  const nx = 300, ny = Math.round(nx * ALT / LARG), [mc, m] = tela(nx + 1, ny + 1); m.fillStyle = '#000'; m.fillRect(0, 0, nx + 1, ny + 1); m.filter = 'blur(1px)'; costa(m, nx + 1, ny + 1); m.fillStyle = '#FFF'; m.fill('evenodd'); const D = m.getImageData(0, 0, nx + 1, ny + 1).data;
  const g = new T.PlaneGeometry(LARG, ALT, nx, ny); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const k = j * (nx + 1) + i, t = D[k * 4] / 255, lo = LON[0] + (LON[1] - LON[0]) * i / nx, la = LAT[1] - (LAT[1] - LAT[0]) * j / ny; let s = 0; for (const [a, b2, rx, ry, h] of SERRAS) s += h * Math.exp(-(((lo - a) / rx * 1.7) ** 2 + ((la - b2) / ry * 1.7) ** 2)); p.setY(k, t * (.1 + s * (.75 + .25 * Math.sin(lo * 4.1) * Math.sin(la * 5.3)))); }
  g.computeVertexNormals();
  const malha = new T.Mesh(g, new T.MeshStandardMaterial({ map: tx, roughness: .78, envMapIntensity: .6 })); malha.receiveShadow = malha.castShadow = true;
  const gr = grupo(malha, em(caixa(LARG + .3, .3, ALT + .3, '#1E5A8C', { r: .08 }), 0, -.17, 0)); P.poe(gr); pinta();
  return { gr, pinta };
}
const marco = (P, lon, lat, c = '#FFCB3C', s = 1) => { const g = grupo(em(cilindro(.018, .3, 'tinta'), 0, 0, 0), em(esfera(.085, c), 0, .34, 0)); g.position.copy(no(lon, lat, .1)); g.scale.setScalar(s); P.poe(g); P.nasce(g, 420); return g; };

/** Legionário: capacete, penacho, escudo vermelho e lança. */
function legiao(n) {
  const g = grupo(), m = monta();
  for (const l of [-1, 1]) m.p(tambor(.045, .24, .045, 8), '#F2B98F', [l * .07, 0, 0]);
  m.p(tambor(.19, .3, .13, 10), '#B9483A', [0, .2, 0]).p(tambor(.15, .22, .14, 10), '#AEB9C9', [0, .42, 0]).p(new T.SphereGeometry(.12, 14, 10), '#F2B98F', [0, .74, 0]).p(new T.SphereGeometry(.135, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#C9A23C', [0, .77, 0]).p(bloco(.05, .11, .24, .015), '#D63A3A', [0, .88, 0]);
  m.p(bloco(.07, .46, .3, .03), '#C62B3B', [-.22, .2, .04]).p(new T.SphereGeometry(.055, 10, 8), '#FFCB3C', [-.265, .43, .04]).p(tambor(.016, 1.05, .016, 6), '#8A5A32', [.21, .1, .02]).p(tambor(.04, .13, .002, 6), '#AEB9C9', [.21, 1.15, .02]);
  g.add(m.faz()); g.fase = n * 1.7; return g;
}
/** Um aqueduto de arcos com a água em cima. */
function aqueduto(n = 7) { const m = monta(); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * .6; m.p(vao(), i % 2 ? '#F0D9AA' : '#E8CD9C', [x, 0, 0], 0, [.6, .62, .26]).p(vao(), '#F6E3BA', [x, .66, 0], 0, [.6, .34, .24]).p(bloco(.6, .05, .32, .004), MARMORE, [x, .62, 0]); } m.p(bloco(.6 * n, .09, .06, .004), MARMORE, [0, 1.0, .12]).p(bloco(.6 * n, .09, .06, .004), MARMORE, [0, 1.0, -.12]).p(bloco(.6 * n, .04, .18, .002), '#2FB4EA', [0, 1.02, 0]); return m.faz(); }

export default { ano: 7, disc: 'hist', poster: 3.2, async filme(P, V) {
  const noite = () => { P.fundo('#33407A', '#1C2350'); V.sol([0, 0, 0], 7); };
  const estudio = (c = '#E9A23B') => { V.estudio(c, { perto: 17, longe: 38 }); V.sol([0, 0, 0], 8); };
  const rot = (t, p, cls = 'forte') => { const r = P.rotulo(t, p, { cls }); V.som('pop'); return r; };
  const nota = () => { const e = V.html('mapa simplificado', 'v'); e.style.cssText = 'right:28px;bottom:20px;font:700 30px Atk;color:#fff;background:rgba(10,15,50,.6);border-radius:99px;padding:6px 20px'; };

  // 1 · título
  noite(); let M = mapa(P); V.camara({ para: [-2.5, 0, .1], cabe: [12.6, 7.1], az: -6, el: 56 }); const ro = marco(P, ...ROMA, '#FFCB3C', 1.3); V.camara({ az: 3 }, 5, 'linear');
  const veu = V.html('', 'v'); veu.style.cssText = 'left:0;top:0;width:800px;height:720px;background:linear-gradient(90deg,#222A5C 52%,rgba(34,42,92,0))';
  V.titulo('Como se governa um mar inteiro?', 'História', 'claro'); await V.diz('Roma começou por ser uma cidade na Península Itálica.', 3.9);

  // 2 · o mapa a pintar-se
  V.sai(veu); document.querySelector('.v-tit')?.remove(); V.camara({ para: [-.1, 0, .12], cabe: [10.4, 5.85], az: 0, el: 60 }, 1.6); nota();
  const data = V.html('', 'v v-cartao'); data.style.cssText += 'left:30px;top:24px;padding:14px 30px 16px;font:800 58px/1.05 var(--titulo);color:#17324D';
  const poeData = (a, b) => { data.innerHTML = `${a}<div style="font:700 32px/1.2 Atk;color:#8C5A0A">${b}</div>`; V.som('plim'); };
  const rr = rot('Roma', no(12.5, 39.6, .3));
  const pinta = async (feito, novo, s) => { V.som('sobe'); await P.anima(s * 1000, k => M.pinta({ feito, novo, k }), 'linear'); };
  V.entra(data, 420); poeData('753 a.C.', 'fundação lendária'); await V.diz('Diz a lenda que nasceu em 753 antes de Cristo.', 4.3);
  const f2 = V.diz('Com a República, a partir de 509, foi conquistando tudo em redor.', 4.8); poeData('509 a.C.', 'início da República'); rr.tira(); ro.visible = false; await V.espera(1); poeData('República', 'conquistas em redor'); await pinta([], ITALIA, 1.1); await pinta([ITALIA], AUGUSTO, 2.5); await f2;
  const f3 = V.diz('Em 27 antes de Cristo, Augusto tornou-se imperador.', 4); poeData('27 a.C.', 'Augusto, imperador'); ro.visible = true; P.nasce(ro, 520); V.som('pop', .1); await f3; ro.visible = false;
  const f4 = V.diz('Com Trajano, em 117, o império atingiu a maior extensão.', 4.4); poeData('117', 'com Trajano'); await pinta([AUGUSTO], TRAJANO, 2.2); await f4;
  const mn = rot('*mare nostrum*', no(17.5, 34.6, .3)); await V.diz('Chamaram ao Mediterrâneo mare nostrum, o nosso mar.', 4);

  // 3 · exército e estradas
  const leg = [];
  await V.corta(() => {
    estudio('#8DBB5A'); V.camara({ para: [0, .7, 0], cabe: [7.6, 4.28], az: -34, el: 22 });
    const m = monta(); m.p(bloco(26, .05, 1.9, .004), '#B9AE9B', [0, 0, 0]); for (let i = -40; i <= 40; i++) for (let j = -2; j <= 2; j++) m.p(bloco(.27, .03, .32, .006), (i + j) % 3 ? '#DCD3C0' : '#C9BFAB', [i * .3 + (j & 1) * .14, .045, j * .36]); for (const l of [-1, 1]) m.p(bloco(26, .12, .14, .01), '#A89E8A', [0, 0, l * 1.02]);
    for (let i = -9; i <= 9; i++) (i % 2 ? cipreste : oliveira)(m, i * 1.15, 0, i % 3 ? -1.9 : -2.5, 1.6); m.p(tambor(.12, .55, .11, 12), MARMORE, [1.4, 0, 1.35]).p(new T.SphereGeometry(.12, 14, 10), MARMORE, [1.4, .55, 1.35]); P.poe(m.faz());
    for (let i = 0; i < 12; i++) { const s = legiao(i); s.position.set(-4.6 + Math.floor(i / 2) * .85, .06, i % 2 ? .38 : -.38); s.rotation.y = Math.PI / 2; s.scale.setScalar(1.05); P.poe(s); leg.push(s); }
  });
  P.cada((dt, t) => { for (const s of leg) { if (!s.parent) return; s.position.x += dt * .45; s.position.y = .06 + .05 * Math.abs(Math.sin(t * 6 + s.fase)); } });
  const f5 = V.diz('Para o governar, havia legiões, um exército profissional.', 4); await V.espera(.8); rot('legiões', new T.Vector3(-.6, 1.95, 0)); V.som('tambor'); await f5;
  V.camara({ az: -52, el: 34 }, 3.2); const f6 = V.diz('E estradas pavimentadas, para tropas, notícias e mercadorias.', 4.4); await V.espera(.6); rot('estrada', new T.Vector3(2.6, .25, .55)); await f6;

  // 4 · a cidade
  let fo, aq, an;
  await V.corta(() => {
    estudio(); V.camara({ para: [-3.6, .5, .2], cabe: [4.6, 2.6], az: -18, el: 30 });
    fo = grupo(em(forum(), 0, 0, 0), em(temploRomano(), 0, .05, -.6)); em(fo, -3.6, 0, 0); aq = em(aqueduto(), 0, 0, -.3); an = em(anfiteatro(), 3.7, 0, 0); P.poe(fo, aq, an);
    for (const [g, k] of [[fo, 0], [aq, 1], [an, 2]]) P.nasce(g, 600, k * 200);
  });
  let r = rot('fórum', new T.Vector3(-3.6, 1.9, -.4)); await V.diz('Nas cidades, o fórum era a praça central.', 3.2);
  r.tira(); V.camara({ para: [0, .6, -.3], cabe: [5, 2.8], az: 14 }, 1.4); await V.espera(1); r = rot('aqueduto', new T.Vector3(0, 1.55, -.3)); V.som('agua', .4); await V.diz('O aqueduto trazia água só com a força da gravidade.', 3.2);
  r.tira(); V.camara({ para: [3.7, .35, 0], cabe: [4.5, 2.55], az: -10, el: 40 }, 1.4); await V.espera(1); r = rot('anfiteatro', new T.Vector3(3.7, 1.25, -.5)); await V.diz('No anfiteatro havia combates de gladiadores.', 2.6); r.tira();

  // 5 · o que unia
  await V.corta(() => {
    estudio(); V.camara({ para: [0, 1.05, 0], cabe: [8.8, 4.95], az: 0, el: 13 });
    const lingua = grupo(em(caixa(2.45, 1.7, .16, '#F6E3BA'), 0, 1.02, 0), em(texto('MARE', .62, '#5B3420', { a: .02 }), 0, 1.13, .1), em(texto('NOSTRUM', .48, '#5B3420', { a: .02 }), 0, .52, .1));
    const lei = grupo([-.42, .42].map((x, i) => grupo(em(caixa(.8, 1.75, .16, '#C9A576'), x, 1.02, 0), [0, 1, 2, 3, 4].map(j => em(caixa(.54, .06, .03, '#6B5138', { r: .01 }), x, 1.45 - j * .22, .09)))), [-.42, .42].map(x => em(texto('LEX', .24, '#6B5138', { a: .03 }), x, 1.6, .1)));
    const moeda = grupo(em(cilindro(.78, .14, '#E8B93A'), 0, .95, -.07, { rot: [90, 0, 0] }), em(cilindro(.62, .05, '#FFCB3C'), 0, .95, .05, { rot: [90, 0, 0] }), em(esfera(.26, '#D9A52A', { esc: [1, 1.15, .4] }), 0, 1.02, .1), em(caixa(.4, .14, .07, '#D9A52A'), 0, .72, .1));
    [[lingua, -2.85, 'latim'], [lei, 0, 'direito'], [moeda, 2.85, 'moeda']].forEach(([g, x, n], i) => { g.position.x = x; P.poe(g); P.nasce(g, 550, i * 650 + 200); V.som('nota:' + i * 3, i * .65 + .3); P.rotulo(`**${n}**`, new T.Vector3(x, 2.35, 0), { cls: 'forte' }); });
  });
  V.camara({ az: 8 }, 5.6, 'linear'); await V.diz('O latim, o direito e a moeda aproximavam povos muito diferentes.', 4.8);

  // 6 · em Portugal
  await V.corta(() => { noite(); M = mapa(P); M.pinta({ feito: [TRAJANO], portugal: true }); const c = no(-6.3, 39.6, 0); V.camara({ para: [c.x, c.y, c.z], cabe: [4.1, 2.3], az: 0, el: 62 }); nota(); });
  const f9 = V.diz('E ficou até hoje: o português vem do latim e o direito inspirou leis.', 5.2);
  await V.espera(.7); for (const [n, lo, la] of [['Évora', -7.9, 38.57], ['Chaves', -7.47, 41.74], ['Conímbriga', -8.49, 40.1]]) { const g = marco(P, lo, la, '#FFCB3C', .6); P.rotulo(`**${n}**`, g.position.clone().add(new T.Vector3(n === 'Conímbriga' ? -.48 : .44, .2, 0)), { cls: 'forte' }); V.som('pop'); await V.espera(.9); } await f9; await V.espera(.4);

  // 7 · pensar
  await V.corta(() => { noite(); M = mapa(P); M.pinta({ feito: [TRAJANO] }); V.camara({ para: [0, 0, .6], cabe: [10.4, 5.85], az: 0, el: 60 }); nota(); });
  await V.pensa('Porque é que os Romanos diziam «o nosso mar»?', { cls: 'baixo' });
  const l = V.letreiro('Mandavam nas <b>terras à volta</b>'); V.som('certo'); await V.diz('Porque dominavam as terras à sua volta.', 3); l.sai();

  // 8 · resumo
  await V.corta(() => { estudio(); V.camara({ para: [-3, .85, 0], cabe: [9.2, 5.2], az: -16, el: 24 }); P.poe(em(temploRomano(), .5, 0, -.2, { esc: 1.5 })); for (const [x, z] of [[-.45, 1.05], [.1, 1.25], [.65, 1.3], [1.2, 1.15]]) { const s = legiao(0); s.position.set(x, 0, z); P.poe(s); } });
  V.deriva(1.2);
  await V.resumo('Em resumo', ['<b>Exército</b> e <b>estradas</b> seguravam o império.', '<b>Latim</b>, <b>direito</b> e <b>moeda</b> uniam os povos.', 'Parte disto <b>ficou até hoje</b>.'], { diz: ['Exército e estradas seguravam o império.', 'Latim, direito e moeda uniam os povos.', 'Parte disto ficou até hoje.'] }); await V.espera(.5);
} };
