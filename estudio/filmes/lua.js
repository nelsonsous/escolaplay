// Porque muda a Lua de forma? (7.º ano, Físico-Química)
import { T } from '../../app/tres/motor.js'; import { em, grupo, esfera, casa, arvore, cone } from '../../app/tres/pecas3.js'; import { matAstro, geoLua, halo, estrelas } from '../../app/labs/pecas-ceu.js'; import { terra, noGlobo } from '../../app/tres/terra.js';
const TAU = Math.PI * 2, CICLO = 29.5, R = 3.2;
/** A fase vista de Portugal, desenhada numa tela (d = dia do ciclo). */
function fase(cv, d) {
  const x = cv.getContext('2d'), m = cv.width / 2, r = m - 14, f = d / CICLO * TAU, k = Math.cos(f), manchas = c => { x.fillStyle = c; for (const [a, b, s] of [[-.35, -.3, .25], [.2, -.45, .16], [.28, .15, .28], [-.25, .35, .18], [-.5, .05, .12], [.05, .55, .1]]) { x.beginPath(); x.arc(m + a * r, m + b * r, s * r, 0, 7); x.fill(); } };
  x.clearRect(0, 0, m * 2, m * 2); x.fillStyle = '#12123A'; x.beginPath(); x.arc(m, m, m, 0, 7); x.fill(); x.fillStyle = '#2F3161'; x.beginPath(); x.arc(m, m, r, 0, 7); x.fill(); manchas('#282A56');
  x.save(); x.translate(m, m); if (d > CICLO / 2) x.scale(-1, 1); x.beginPath(); x.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); x.ellipse(0, 0, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, k > 0); x.closePath(); x.restore(); x.save(); x.clip(); x.fillStyle = '#F7F3E3'; x.fillRect(0, 0, m * 2, m * 2); manchas('#D5D2C8'); x.restore();
}
export default { ano: 7, disc: 'fq', poster: 2.8, async filme(P, V) {
  const tx = terra({ w: 2048 }), astroLua = (r, k = 1) => new T.Mesh(geoLua(r, 7, k), matAstro({ vc: true, noite: .07 })), ceuN = (a = '#2A2466', b = '#0C0A2A') => { P.fundo(a, b); P.luz({ forca: .55, cor: '#9FB2FF', ambiente: .22, ceu: .45 }); P.poe(estrelas(900)); };
  const aSol = l => l.material.uniforms.sol.value, daTerra = (l, d) => { const a = d / CICLO * TAU; aSol(l).set(Math.sin(a), 0, -Math.cos(a)); };

  // 1 · título
  ceuN(); V.camara({ para: [0, 0, 0], cabe: [8, 4.5], az: 0, el: 2 }); const L0 = astroLua(1.75, .45); L0.position.set(2.05, 0, 0); P.poe(L0); aSol(L0).set(.62, .25, .74).normalize(); P.cada((dt, t) => { L0.rotation.y = t * .09; }); V.camara({ cabe: [7.3, 4.1] }, 5, 'linear');
  V.titulo('Porque muda a Lua de forma?', 'Físico-Química', 'claro'); await V.diz('A Lua não muda de forma. Muda a parte que vemos iluminada.', 4.4);

  // 2 · noite após noite
  let L;
  const aldeia = () => { ceuN('#312B78', '#141036'); const v = '#24305F'; P.poe(em(esfera(9, v, { rug: 1, verniz: 0 }), -4.5, -8.9, -2.5), em(esfera(7, '#2B3870', { rug: 1, verniz: 0 }), 5, -7.2, -4), em(esfera(12, '#1D2750', { rug: 1, verniz: 0 }), 1, -12, 1.5)); [[-3.4, .02, -1.6, .5, 20], [-2.4, -.12, -1.1, .42, -10], [3.5, -.42, -1.2, .46, 12]].forEach(([x, y, z, s, a]) => { const c = casa(s, { corpo: '#8E9BD6', teto: '#5A4E9E', porta: '#FFD36B' }); em(c, x, y, z, { rot: [0, a, 0] }); P.poe(c, em(esfera(.05, '#FFD97A', { emis: 1.4 }), x + .02, y + s * .55, z + s * .52)); }); [[-4.6, -.02, -1.4, 1.1], [2.5, -.3, -1.4, .95], [4.7, -.4, -1, 1.2], [-1.4, -.3, -.8, .8]].forEach(([x, y, z, h], i) => P.poe(em(arvore(h, i % 2 ? 'bola' : 'pinheiro', '#2F5C78'), x, y, z))); L = astroLua(1.32, .5); L.position.set(0, 2.55, -4); const h = halo(5.6, '190,200,255'); h.material.opacity = 0; h.position.set(0, 2.55, -4.6); L.halo = h; P.poe(L, h); };
  await V.corta(() => { aldeia(); $l(0); V.camara({ para: [0, 1.15, 0], cabe: [8.4, 4.8], az: 0, el: 3 }); }); function $l(d) { daTerra(L, d); L.halo.material.opacity = .55 * (1 - Math.cos(d / CICLO * TAU)) / 2; }
  const cd = V.letreiro('Dia <b>0</b>', 'meia'), f2 = V.diz('Noite após noite, parece mudar. Ao fim de 29 dias e meio, tudo recomeça.', 7.2); let ult = -1; await P.anima(6900, k => { const d = k * CICLO; $l(d); const n = Math.floor(d); if (n !== ult) { ult = n; cd.e.innerHTML = `Dia <b>${n}</b>`; if (n % 2 === 0) V.som('tic', 0, .5); } }, 'linear'); await f2;

  // 3 · no espaço
  let lua, orb, raios, ter, rT, rS; const poe = d => { const a = d / CICLO * TAU; lua.position.set(Math.cos(a) * R, 0, -Math.sin(a) * R); lua.rotation.y = a; };
  const espaco = () => { ceuN(); P.luz({ ambiente: .2, forca: .2 }); ter = new T.Mesh(new T.SphereGeometry(.92, 64, 48), matAstro({ map: tx })); aSol(ter).set(1, 0, 0); const e = grupo(ter); e.rotation.x = .3; ter.rotation.y = 2.4; lua = astroLua(.46); aSol(lua).set(1, 0, 0); orb = new T.Mesh(new T.TorusGeometry(R, .013, 8, 180), new T.MeshBasicMaterial({ color: '#C9CEFF', transparent: true, opacity: .55 })); orb.rotation.x = -Math.PI / 2; const s = em(grupo(esfera(1.5, '#FFD23F', { emis: 1, rug: .9, verniz: 0 }), halo(6.6)), 7.6, 0, 0); raios = []; for (const z of [-2.4, -1.2, 0, 1.2, 2.4]) for (let i = 0; i < 3; i++) { const m = new T.Mesh(new T.CapsuleGeometry(.03, .5, 4, 8), new T.MeshBasicMaterial({ color: '#FFDD7A', transparent: true, depthWrite: false })); m.rotation.z = Math.PI / 2; m.f = i / 3 + Math.abs(z) * .11; m.position.z = z; raios.push(m); } P.cada((dt, t) => { ter.rotation.y += dt * .35; for (const m of raios) { const k = (m.f + t * .22) % 1; m.position.x = 6 - k * 4.6; m.material.opacity = .8 * Math.sin(Math.PI * k); } }); P.poe(e, lua, orb, s, ...raios); };
  await V.corta(() => { espaco(); poe(5); V.camara({ para: [1.5, 0, 0], cabe: [11.8, 6.5], az: 0, el: 34 }); rS = P.rotulo('Sol (fora de escala)', new T.Vector3(5.4, -2.3, 0)); rT = P.rotulo('Terra', new T.Vector3(0, -1.3, 0)); }); V.camara({ az: -12, el: 28 }, 9, 'linear'); P.anima(4600, k => poe(5 + k * 5), 'linear');
  await V.diz('A Lua não tem luz própria. O Sol ilumina sempre metade dela.', 4.8);

  // 4 · as quatro fases, com a vista da Terra ao lado
  const jan = V.html('<canvas width="440" height="440" style="width:216px;height:216px"></canvas><p style="font:700 34px/1.15 Atk;color:#fff">Vista de<br>Portugal</p>', 'v'), cv = jan.firstChild; jan.style.cssText += 'left:40px;top:28px;display:flex;gap:22px;align-items:center'; fase(cv, 10); V.entra(jan, 500, { x: -80, y: 0 }); V.som('pop');
  const vai = async (a, b, ms) => { V.som('voa'); await P.anima(ms, k => { const d = (a + (b - a) * k) % CICLO; poe(d); fase(cv, d); }); }; V.camara({ para: [.7, .55, 0], az: 0, el: 42 }, 2.6); rT.tira(); rS.tira(); let rf; const nome = async (t, d) => { rf?.tira(); rf = P.rotulo(`**${t}**`, lua, { cls: 'forte', dy: .85 }); V.som('certo'); };
  const f4 = V.diz('Ao dar a volta à Terra, mostra-nos partes diferentes dessa metade.', 4.6); await vai(10, CICLO, 3600); await f4;
  nome('Lua nova'); await V.diz('Entre a Terra e o Sol, é Lua nova. A metade iluminada está virada para o outro lado.', 5.8);
  const ir = async (a, b, t, frase, s) => { rf.tira(); await vai(a, b, 1700); nome(t); await V.diz(frase, s); };
  await ir(0, CICLO / 4, 'Quarto crescente', 'Uma semana depois, vemos a metade direita. É o quarto crescente.', 4.8);
  await ir(CICLO / 4, CICLO / 2, 'Lua cheia', 'Do lado oposto ao Sol, vemos o disco inteiro. É a Lua cheia.', 4.6);
  await ir(CICLO / 2, CICLO * .75, 'Quarto minguante', 'Por fim, vemos a metade esquerda. É o quarto minguante.', 4.4);

  // 5 · eclipses
  let g; await V.corta(() => { espaco(); g = grupo(); P.poe(g); g.add(orb, lua); poe(CICLO / 2); V.camara({ para: [0, 0, 0], cabe: [10.4, 5.6], az: 0, el: 7 }); raios.forEach(m => { m.visible = false; }); const som = new T.Mesh(new T.CylinderGeometry(.92, .62, 5.4, 40, 1, true), new T.MeshBasicMaterial({ color: '#05041A', transparent: true, opacity: .55, side: T.DoubleSide, depthWrite: false })); som.rotation.z = Math.PI / 2; som.position.x = -2.7; P.poe(som); P.rotulo('sombra da Terra', new T.Vector3(-1.9, -1.35, 0)); });
  await V.diz('Então, porque não há um eclipse em todas as Luas cheias?', 4); const f5 = V.diz('Porque a órbita da Lua está inclinada cerca de 5 graus. Quase sempre, a Lua passa por cima ou por baixo da sombra.', 7.4); V.som('sobe'); await P.anima(2200, k => { g.rotation.z = -.36 * k; }); P.rotulo('inclinação exagerada', lua, { dy: .95 }); await f5;

  // 6 · pensar
  await V.corta(() => { aldeia(); $l(CICLO * .75); V.camara({ para: [0, 1.2, 0], cabe: [8.6, 4.9], az: 0, el: 3 }); });
  await V.pensa('Só vês iluminada a metade esquerda. Que fase é?', { cls: 'baixo' }); V.som('certo'); const q = V.letreiro('<b>Quarto minguante</b>: parece um C', 'meia'); await V.diz('É o quarto minguante. No nosso hemisfério, parece um C.', 4.2); q.sai();

  // 7 · resumo
  await V.corta(() => { P.fundo('#2A2466', '#0C0A2A'); P.poe(estrelas(900)); const l = astroLua(1.6, .45); l.position.set(2.5, 0, 0); aSol(l).set(.2, .1, 1).normalize(); P.poe(l); P.cada((dt, t) => { l.rotation.y = t * .1; }); V.camara({ para: [0, 0, 0], cabe: [8, 4.5], az: 0, el: 2 }); });
  const e = await V.resumo('<span style="color:#fff">Em resumo</span>', ['O Sol ilumina sempre <b>metade</b> da Lua.', 'A fase depende da <b>posição</b> da Lua.', 'O ciclo demora cerca de <b>29,5 dias</b>.']); await V.espera(.8);
} };
