// Os continentes mexem-se? (7.º ano, Ciências Naturais)
import { T } from '../../app/tres/motor.js'; import D from '../../app/tres/terra-dados.js'; import { terra, noGlobo } from '../../app/tres/terra.js';
import { em, grupo, esfera, caixa, forma, cone, cilindro, capsula, tubo, arvore, casa, mat, cor } from '../../app/tres/pecas3.js'; import { setaChata, rad, lim } from './pecas-c.js';

const R = 2.3, EIXO = noGlobo(-30.6, 44), JUNTO = rad(57); // rotação de Bullard que encosta a América do Sul a África
const anel = i => { const r = D[i][0], o = []; for (let k = 0; k < r.length; k += 2) o.push([r[k] / 10, r[k + 1] / 10]); return o; };
const AMSUL = anel(94).filter(([x, y]) => y <= 13 && x >= -82 && !(y > 6.5 && x < -77.3)), AFRICA = anel(90).slice(463, 801);
/** Pedaço de casca esférica com o contorno pts [[lon,lat]…], de raio r0 a r1. q: rotação inversa opcional. */
function casca(pts, r0, r1, c) {
  const v = pts.map(([x, y]) => new T.Vector2(x, y)), P = [];
  // a tampa de uma extrusão dá os triângulos do contorno
  const eg = new T.ExtrudeGeometry(new T.Shape(v), { depth: 1, bevelEnabled: false }), ep = eg.attributes.position, tampa = [], ix = eg.index;
  for (let i = 0, n = ix ? ix.count : ep.count; i < n; i += 3) { const q = [0, 1, 2].map(k => ix ? ix.getX(i + k) : i + k); if (q.every(j => ep.getZ(j) > .99)) tampa.push(q.map(j => new T.Vector2(ep.getX(j), ep.getY(j)))); }
  eg.dispose(); let area = 0; v.forEach((p, i) => { const q = v[(i + 1) % v.length]; area += p.x * q.y - q.x * p.y; }); if (area > 0) v.reverse();
  const poe = (a, r) => { const p = noGlobo(a.x, a.y, r); P.push(p.x, p.y, p.z); };
  const tri = (a, b, d) => { const l = [a.distanceTo(b), b.distanceTo(d), d.distanceTo(a)], m = Math.max(...l); if (m < 5) { for (const q of [a, b, d]) poe(q, r1); return; } if (l[0] === m) { const x = a.clone().lerp(b, .5); tri(a, x, d); tri(x, b, d); } else if (l[1] === m) { const x = b.clone().lerp(d, .5); tri(a, b, x); tri(a, x, d); } else { const x = d.clone().lerp(a, .5); tri(a, b, x); tri(x, b, d); } };
  for (const [A, B, C] of tampa) tri(A, B, C);
  for (let i = 0; i < v.length; i++) { const a = v[i], b = v[(i + 1) % v.length], n = Math.ceil(a.distanceTo(b) / 5) || 1; for (let k = 0; k < n; k++) { const x = a.clone().lerp(b, k / n), y = a.clone().lerp(b, (k + 1) / n); poe(x, r1); poe(x, r0); poe(y, r0); poe(x, r1); poe(y, r0); poe(y, r1); } }
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshPhysicalMaterial({ color: cor(c), roughness: .6, clearcoat: .25, side: T.DoubleSide })); m.castShadow = m.receiveShadow = true; return m;
}

export default { ano: 7, disc: 'cn', poster: 2.6, async filme(P, V) {
  const fundo = () => { V.estudio('#1F6F8E', { y: -3.4 }); };
  /** Globo só com o mar, a grelha, a América do Sul e África. */
  const globo = (junto = 0) => {
    const g = grupo(), mar = esfera(R, '#2A86CF', { n: 96, rug: .45 }); g.add(mar);
    const lm = new T.LineBasicMaterial({ color: '#8FD0F5', transparent: true, opacity: .35 }), linha = p => g.add(new T.Line(new T.BufferGeometry().setFromPoints(p), lm));
    for (let lat = -60; lat <= 60; lat += 30) linha(Array.from({ length: 121 }, (_, i) => noGlobo(i * 3, lat, R * 1.002))); for (let lon = 0; lon < 360; lon += 30) linha(Array.from({ length: 61 }, (_, i) => noGlobo(lon, -90 + i * 3, R * 1.002)));
    const af = grupo(casca(AFRICA, R, R + .09, '#FFB52E')), sa = grupo(casca(AMSUL, R, R + .09, '#4FC96A')); g.add(af, sa); g.af = af; g.sa = sa;
    g.junta = k => sa.quaternion.setFromAxisAngle(EIXO, JUNTO * k); g.junta(junto); P.poe(g); return g;
  };
  const olhaPara = (g, lon, lat) => new T.Quaternion().setFromEuler(new T.Euler(rad(lat), rad(-(lon + 90)), 0, 'XYZ'));
  const ancora = (g, lon, lat, r = R + .2) => { const o = new T.Object3D(); o.position.copy(noGlobo(lon, lat, r)); g.add(o); return o; };

  // 1 · título
  fundo(); V.sol([0, 0, 0], 5); V.camara({ para: [-2.6, 0, 0], cabe: [10, 5.6], az: 0, el: 6 });
  const t0 = new T.Mesh(new T.SphereGeometry(R, 96, 64), new T.MeshPhysicalMaterial({ map: terra({ w: 2048 }), roughness: .5, clearcoat: .35 })), g0 = grupo(t0); t0.rotation.y = rad(-(-45 + 90)); g0.rotation.x = rad(8); P.poe(g0); P.cada((dt, t) => { if (t0.parent) t0.rotation.y += dt * .16; }); P.nasce(g0, 700);
  V.titulo('Os continentes mexem-se?', 'Ciências Naturais', 'claro'); await V.diz('Os continentes parecem parados. Mas mexem-se, muito devagar.', 4.2);

  // 2 · encaixam
  let g, rs, ra, rp;
  await V.corta(() => { fundo(); V.sol([0, 0, 0], 5); g = globo(0); g.quaternion.copy(olhaPara(g, -20, -12)); V.camara({ para: [0, -.05, 0], cabe: [9, 5.1], az: 0, el: 4 }); rs = P.rotulo('América do Sul', ancora(g.sa, -66, -8), { cls: 'forte' }); ra = P.rotulo('África', ancora(g.af, 22, 6), { cls: 'forte' }); });
  const f2 = V.diz('A América do Sul e a África encaixam, como um puzzle.', 5); await V.espera(1.9); rs.tira(); ra.tira(); V.som('voa'); P.vai(g, { rot: [0, 0, 0] }, 1); const q0 = g.quaternion.clone(); const vira = (lon, lat, ms) => { const a = g.quaternion.clone(), b = olhaPara(g, lon, lat); return P.anima(ms, k => g.quaternion.slerpQuaternions(a, b, k)); }; g.quaternion.copy(olhaPara(g, -20, -12)); vira(2, -14, 2600); await P.anima(2600, k => g.junta(k)); V.som('pousa'); await f2;

  // 3 · Pangeia
  V.camara({ cabe: [7.4, 4.2] }, 4); rp = P.rotulo('pedaço da Pangeia', ancora(g, 14, 22), { cls: 'forte' }); await V.diz('Faziam parte da Pangeia, que há uns duzentos milhões de anos começou a partir-se.', 6.2); rp.tira();

  // 4 · provas: fósseis (as peças ficam presas a cada continente)
  const paraSA = new T.Quaternion().setFromAxisAngle(EIXO, -JUNTO);
  const poeEm = (lado, lon, lat, obj, alt = .1) => { const n = noGlobo(lon, lat), c = grupo(obj); c.position.copy(n).multiplyScalar(R + alt); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), n); if (lado === 'sa') { c.position.applyQuaternion(paraSA); c.quaternion.premultiply(paraSA); g.sa.add(c); } else g.af.add(c); P.nasce(c, 450); return c; };
  // o Mesosaurus visto de cima: cauda comprida, corpo esguio, focinho fino e patas em forma de remo, com o esqueleto a claro
  const lagarto = () => { const c = '#6E2A1C', osso = '#F6DDB8', L = [[-.43, .004], [-.34, .014], [-.22, .028], [-.12, .046], [-.02, .062], [.07, .054], [.13, .026], [.17, .03], [.21, .037], [.25, .026], [.31, .012], [.38, .006]], eixo = x => x < .1 ? .055 * Math.sin((x - .1) * 8.5) : 0;
    const lado = l => L.map(([x, w]) => [x, eixo(x) + l * w]), corpo = em(forma([...lado(-1), ...lado(1).reverse()], .045, c, { suave: true }), 0, .035, 0, { rot: [-90, 0, 0] }), z = x => -eixo(x);
    const pata = (x, l) => em(esfera(.034, c, { esc: [1.7, .42, .72] }), x - .03, .035, z(x) + l * .092, { rot: [0, l * 48, 0] });
    return grupo(corpo, [[.055, 1], [.055, -1], [-.1, 1], [-.1, -1]].map(([x, l]) => pata(x, l)), tubo(Array.from({ length: 12 }, (_, k) => { const x = -.38 + k * .05; return [x, .084, z(x)]; }), .0075, osso), [-.07, -.04, -.01, .02, .05].map(x => em(caixa(.011, .012, .085 - Math.abs(x + .01) * .5, osso), x, .082, z(x))), [1, -1].map(l => em(esfera(.011, osso), .215, .08, l * .02))); };
  const folha = () => grupo(em(forma([[0, -.17], [.09, -.06], [.08, .09], [0, .18], [-.08, .09], [-.09, -.06]], .035, '#0F6B35', { suave: true }), 0, .02, 0, { rot: [-90, 0, 0] }), em(caixa(.016, .016, .36, '#CFF2B0'), 0, .045, 0));
  V.camara({ para: [0, -.2, 0], cabe: [6.2, 3.5] }, 2); vira(12, -18, 1800);
  const f4 = V.diz('Wegener reuniu provas. Há fósseis iguais, como o réptil Mesosaurus.', 5.6); await V.espera(1.4); V.som('pop'); for (const [lado, lon] of [['af', 17.5], ['sa', 6.5]]) { poeEm(lado, lon, -21, grupo(em(lagarto(), 0, 0, 0, { rot: [0, 65, 0] }))); poeEm(lado, lon + 1.5, -29, grupo(em(folha(), 0, 0, 0, { esc: .75 }))); }
  const rm = P.rotulo('Mesosaurus', ancora(g, 29, -20)), rg = P.rotulo('planta Glossopteris', ancora(g, 32, -31)); await f4;
  // 5 · rochas e glaciares
  rm.tira(); rg.tira(); const f5 = V.diz('E há rochas que continuam, e marcas de glaciares em zonas hoje quentes.', 5.6); await V.espera(.6); V.som('pop'); const faixa = (pts, lado, c = '#B8452F') => { const m = casca(pts, R + .09, R + .125, c); if (lado === 'sa') { m.quaternion.copy(paraSA); g.sa.add(m); } else g.af.add(m); }; faixa([[11.6, -5], [24, -5], [24, -9], [12.2, -9]], 'af'); faixa([[2, -5], [11.6, -5], [12.2, -9], [2, -9]], 'sa'); const rr = P.rotulo('mesmas rochas', ancora(g, 31, -6)); await V.espera(1.9); V.som('sino'); faixa([[13.2, -13], [19, -12], [22, -15], [18, -17], [14, -16]], 'af', '#EAF8FF'); faixa([[6, -13], [13.2, -13], [14, -16], [9, -17], [5, -15]], 'sa', '#EAF8FF'); const rge = P.rotulo('marcas de gelo', ancora(g, 30, -14)); await f5;

  // 6 · o motor em falta
  rr.tira(); rge.tira(); V.camara({ para: [0, -.1, 0], cabe: [9, 5.1] }, 2); vira(-20, -12, 2200); V.som('voa'); P.anima(2600, k => g.junta(1 - k)); const l = V.letreiro('Que força os move?', 'meia'); await V.diz('Mas faltava explicar que força os movia.', 3.8);

  // 7 · corte: convecção e dorsal
  const PROF = 2.2, X = 3.5, perfil = x => { const d = Math.abs(x); return .34 * Math.exp(-d / .6) - .17 * Math.exp(-((d / .14) ** 2)); };
  const bloco = (g, pts, c, d = PROF, z = -d / 2) => { const m = forma(pts, d, c, { r: .025 }); m.position.z = z; g.add(m); return m; };
  const astenosfera = g => bloco(g, [[-X, -2.4], [X, -2.4], [X, -.62], [-X, -.62]], '#F59A2A', PROF - .08);
  const agua = (g, pts) => { const m = forma(pts, PROF - .02, '#3FC3F0', { r: 0 }); m.material = new T.MeshPhysicalMaterial({ color: '#7FDBFF', transparent: true, opacity: .26, roughness: .1, depthWrite: false }); m.castShadow = false; m.position.z = -PROF / 2 + .01; g.add(m); };
  const magma = (g, pts) => { const m = forma(pts, .04, '#FF4A14', { r: 0, emis: .6 }); m.position.z = PROF / 2 - .02; g.add(m); return m; };
  const nasceSeta = (g, x, y, z, ang, c = 'branco', s = .9) => { const m = setaChata(c, s); em(m, x, y, z, { rot: [0, 0, ang] }); g.add(m); P.nasce(m, 450); const bx = x, by = y, a = rad(ang); P.cada((dt, t) => { const q = .08 * Math.sin(t * 3); m.position.x = bx + Math.cos(a) * q; m.position.y = by + Math.sin(a) * q; }); return m; };
  let corte, mostraConv, mostraRifte;
  const dorsal = () => {
    corte = P.poe(grupo()); astenosfera(corte); const xs = Array.from({ length: 57 }, (_, i) => -X + i * X / 28), topo = xs.map(x => [x, perfil(x)]);
    bloco(corte, [...topo, [X, -.3], [.3, -.3], [0, -.05], [-.3, -.3], [-X, -.3]], '#35607F'); bloco(corte, [[-X, -.3], [-.3, -.3], [-.12, -.62], [-X, -.62]], '#8C5A45'); bloco(corte, [[X, -.3], [.3, -.3], [.12, -.62], [X, -.62]], '#8C5A45');
    agua(corte, [[-X, .55], [X, .55], ...[...topo].reverse()]); magma(corte, [[-.34, -1.05], [.34, -1.05], [.06, .1], [-.06, .1]]); corte.add(em(esfera(.42, '#FF5A1F', { emis: .6, esc: [1.5, .55, .25] }), 0, -.98, PROF / 2));
    // fundo do mar em faixas que nascem no rifte e se afastam: laranja é novo, azul-escuro é antigo
    const N = 12, W = X / N, novo = new T.Color('#FFB22E'), medio = new T.Color('#D1495B'), velho = new T.Color('#26486B'), faixas = [];
    for (let s = -1; s < 2; s += 2) for (let i = 0; i < N; i++) { const m = caixa(W * .94, .09, PROF + .04, '#fff', { r: .02 }); m.material = new T.MeshPhysicalMaterial({ roughness: .5, clearcoat: .3 }); corte.add(m); faixas.push({ m, s, x0: i * W }); }
    P.cada((dt, t) => { for (const f of faixas) { const d = (f.x0 + t * .12) % X, x = f.s * Math.max(.08, d); f.m.position.set(x, perfil(x) - .01, 0); f.m.rotation.z = Math.atan((perfil(x + .05) - perfil(x - .05)) / .1); const k = d / X; k < .45 ? f.m.material.color.lerpColors(novo, medio, k / .45) : f.m.material.color.lerpColors(medio, velho, lim((k - .45) / .4)); f.m.scale.x = lim(Math.min(d / .25, (X - d) / .2), .05, 1); } });
    mostraConv = () => { const q = new T.Color('#FFF3A0'), fr = new T.Color('#A52A1C'); for (const s of [-1, 1]) { const cx = s * 1.55, cy = -1.45, anelC = tubo(Array.from({ length: 24 }, (_, i) => [cx + 1.15 * Math.cos(i / 24 * Math.PI * 2), cy + .58 * Math.sin(i / 24 * Math.PI * 2), PROF / 2 - .02]), .045, '#FFD27A', { fechado: true, n: 96 }); corte.add(anelC); for (let i = 0; i < 7; i++) { const c = em(cone(.13, .3, '#fff'), 0, -.15, 0), h = grupo(c); c.material = new T.MeshPhysicalMaterial({ roughness: .45, emissiveIntensity: .25 }); corte.add(h); P.cada((dt, t) => { const a = i / 7 * Math.PI * 2 + s * -t * .75 + (s < 0 ? .4 : 0), x = cx + 1.15 * Math.cos(a), y = cy + .58 * Math.sin(a), dx = -1.15 * Math.sin(a) * -s, dy = .58 * Math.cos(a) * -s; h.position.set(x, y, PROF / 2 + .08); h.rotation.z = Math.atan2(dy, dx) - Math.PI / 2; const k = lim(.5 + .42 * (y - cy) / .58 - .42 * s * (x - cx) / 1.15); c.material.color.lerpColors(fr, q, k); c.material.emissive.copy(c.material.color); }); P.nasce(h, 400, i * 60); } } };
    mostraRifte = () => { nasceSeta(corte, -1.6, .66, .9, 180, 'branco', .85); nasceSeta(corte, 1.6, .66, .9, 0, 'branco', .85); };
  };
  const vistaBloco = () => V.camara({ para: [0, -.62, 0], cabe: [8.2, 4.7], az: -6, el: 17 });
  let r1, r2;
  await V.corta(() => { V.estudio('#1F6F8E', { y: -2.42 }); V.sol([0, -.5, 0], 5); dorsal(); vistaBloco(); r1 = P.rotulo('astenosfera', new T.Vector3(2.6, -1.95, 1.15)); r2 = P.rotulo('litosfera', new T.Vector3(-2.75, -.42, 1.15)); P.rotulo('fora de escala', new T.Vector3(-2.6, -2.15, 1.15), { cls: 'peq' }); }); V.camara({ az: 6 }, 16, 'linear');
  const f7 = V.diz('O manto move-se: o quente sobe, arrefece e volta a descer.', 5.2); await V.espera(.8); V.som('sobe'); mostraConv(); const rc = P.rotulo('corrente de convecção', new T.Vector3(1.55, -1.45, 1.2), { cls: 'forte' }); await f7;
  rc.tira(); r1.tira(); const r3 = P.rotulo('rifte', new T.Vector3(0, .75, 1.1), { cls: 'forte' }), f8 = V.diz('No rifte nasce fundo novo, que se afasta para os dois lados.', 5.2); V.som('fogo', .2); await V.espera(2.4); mostraRifte(); V.som('voa'); const l8 = V.letreiro('<b>Divergente</b>: afastam-se', 'meia cima'); await f8;

  // 8 · convergente
  const fossaBloco = () => {
    const c = P.poe(grupo()); astenosfera(c); const xt = -.1, topo = [[-X, 0], [xt - .6, 0]], fundoL = [...topo, [xt - .2, -.14], [xt + .2, -.4], [xt + .65, -.85], [xt + 1.05, -1.4], [xt + 1.4, -2]];
    const desce = (L, d) => L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1; return [p[0] + dy / m * d, p[1] - dx / m * d]; }), c1 = desce(fundoL, .26), c2 = desce(fundoL, .62);
    bloco(c, [...fundoL, ...[...c1].reverse()], '#35607F'); bloco(c, [...c1, ...[...c2].reverse()], '#8C5A45');
    bloco(c, [[xt - .2, -.14], [xt + .15, .36], [xt + .7, .54], [X, .56], [X, -.3], [xt + .2, -.4]], '#C9925A'); bloco(c, [[xt + .2, -.4], [X, -.3], [X, -.62], [xt + .5, -.68]], '#8C5A45'); bloco(c, [[xt + .1, .33], [xt + .7, .54], [X, .56], [X, .68], [xt + .65, .66], [xt + .2, .46]], '#6CC551');
    c.add(em(cilindro(.75, .7, '#7A5548', { r2: .13, bis: .03 }), xt + 1.6, .62, .1), em(esfera(.12, 'lava', { emis: .9, esc: [1, .5, 1] }), xt + 1.6, 1.32, .1)); for (const [x, z] of [[.9, -.6], [2.5, .5], [2.9, -.5]]) c.add(em(arvore(.42, 'pinheiro', '#2E9E57'), xt + x, .66, z));
    magma(c, [[xt + 1.3, -1.1], [xt + 1.55, -1.1], [xt + 1.64, -.3], [xt + 1.63, .66], [xt + 1.55, .66], [xt + 1.5, -.3]]); agua(c, [[-X, .46], [xt + .18, .46], [xt - .2, -.14], [xt - .6, 0], [-X, 0]]);
    const ac = [0]; for (let i = 1; i < fundoL.length; i++) ac.push(ac[i - 1] + Math.hypot(fundoL[i][0] - fundoL[i - 1][0], fundoL[i][1] - fundoL[i - 1][1])); const tot = ac.at(-1), ao = u => { let i = 1; while (i < fundoL.length - 1 && ac[i] < u) i++; const [ax, ay] = fundoL[i - 1], [bx, by] = fundoL[i], k = lim((u - ac[i - 1]) / (ac[i] - ac[i - 1])); return [ax + (bx - ax) * k, ay + (by - ay) * k, Math.atan2(by - ay, bx - ax)]; };
    for (let i = 0; i < 16; i++) { const m = caixa(.2, .09, PROF + .04, i % 2 ? '#5E93BD' : '#1F466B', { r: .02 }); c.add(m); P.cada((dt, t) => { const u = (i / 16 * tot + t * .28) % tot, [x, y, a] = ao(u); m.position.set(x, y - .02, 0); m.rotation.z = a; m.scale.x = lim(Math.min(u, tot - u) * 3, .05, 1); }); }
    nasceSeta(c, -2, .8, .4, 0); nasceSeta(c, 2.9, 1.35, .9, 180);
  };
  let r4;
  await V.corta(() => { V.estudio('#1F6F8E', { y: -2.42 }); V.sol([0, -.5, 0], 5); fossaBloco(); V.camara({ para: [0, -.08, 0], cabe: [8.8, 5], az: -6, el: 16 }); r4 = P.rotulo('fossa', new T.Vector3(-.3, .78, 1.1), { cls: 'forte' }); }); V.camara({ az: 4 }, 7, 'linear');
  V.letreiro('<b>Convergente</b>: aproximam-se', 'meia cima'); await V.diz('Aqui aproximam-se: a placa oceânica, mais densa, mergulha e é destruída.', 6.4);

  // 9 · transformante
  await V.corta(() => {
    V.estudio('#1F6F8E', { y: -2.1 }); V.sol([0, -.5, 0], 5); const meio = [grupo(), grupo()];
    meio.forEach((g, i) => { const d = 1.45, zc = i ? d / 2 + .02 : -d / 2 - .02; for (const [y0, y1, c] of [[-2.05, -.85, '#F59A2A'], [-.85, -.34, '#8C5A45'], [-.34, -.04, '#C9925A'], [-.04, .12, '#6CC551']]) { const m = forma([[-2.9, y0], [2.9, y0], [2.9, y1], [-2.9, y1]], d, c, { r: .025 }); m.position.z = zc - d / 2; g.add(m); }
      g.add(em(caixa(.5, .03, d, '#5B6B82', { r: .008 }), 0, .135, zc), ...[-.45, 0, .45].map(k => em(caixa(.06, .012, .24, 'branco', { r: .004 }), 0, .158, zc + k))); g.add(i ? em(casa(.48), -1.5, .12, zc) : em(casa(.48, { teto: 'azul' }), 1.5, .12, zc)); for (const [x, z] of i ? [[1.4, .25], [2.4, -.3], [-2.4, .2]] : [[-1.4, -.2], [-2.3, .25], [2.4, .2]]) g.add(em(arvore(.6, 'bola', '#2E9E57'), x, .12, zc + z)); P.poe(g); });
    P.poe(em(caixa(5.9, .03, .07, '#E5203A', { r: .005 }), 0, .13, 0));
    nasceSeta(meio[0], -1.9, .85, -.7, 180); nasceSeta(meio[1], 1.9, .85, .7, 0); const t0 = V.t; P.cada(() => { const k = lim((V.t - t0 - 1.6) / .5); meio[1].position.x = .12 + .5 * k; meio[0].position.x = -.12 - .5 * k; const s = k > 0 && k < 1 ? Math.sin(V.t * 70) * .03 : 0; meio[0].position.y = s; meio[1].position.y = -s; });
    V.camara({ para: [0, -.55, 0], cabe: [8.2, 4.7], az: -24, el: 40 }); P.rotulo('falha', new T.Vector3(-2.2, .2, .05), { cls: 'forte' });
  }); V.camara({ az: -12 }, 7, 'linear'); V.som('treme', 1.6, .5);
  V.letreiro('<b>Transformante</b>: deslizam', 'meia cima'); await V.diz('E aqui deslizam lado a lado. A litosfera não nasce nem desaparece.', 6.2);

  // 10 · pensar
  const marcas = [];
  await V.corta(() => { V.estudio('#1F6F8E', { y: -2.42 }); V.sol([0, -.5, 0], 5); dorsal(); V.camara({ para: [0, -1.05, 0], cabe: [8.4, 4.9], az: 0, el: 20 }); for (const [t, x] of [['A', -2.8], ['B', .0], ['C', 1.7]]) marcas.push(P.rotulo(`**${t}**`, new T.Vector3(x, .7, .8), { cls: 'forte' })); });
  await V.pensa('Onde estão as rochas mais jovens: em A, B ou C?', { cls: 'baixo', diz: 'Pensa tu. Onde estão as rochas mais jovens?' });
  V.som('certo'); marcas[0].tira(); marcas[2].tira(); const lr = V.letreiro('<b>B</b>: junto ao rifte', 'meia'); await V.diz('Junto ao rifte. Quanto mais longe, mais antigas.', 3.8); lr.sai();

  // 11 · resumo
  await V.corta(() => { fundo(); V.sol([0, 0, 0], 5); const s = globo(0); s.quaternion.copy(olhaPara(s, -20, -12)); s.position.x = .3; V.camara({ para: [-2.7, 0, 0], cabe: [10.4, 5.85], az: 0, el: 4 }); const a = s.quaternion.clone(), b = olhaPara(s, 0, -14); P.anima(9000, k => { s.quaternion.slerpQuaternions(a, b, k); }); P.anima(5000, k => s.junta(k)); });
  await V.resumo('<span style="color:#fff">Em resumo</span>', ['Os continentes já estiveram <b>juntos</b>.', 'A <b>convecção</b> no manto ajuda a mover as placas.', 'Há <b>três tipos</b> de limite entre placas.'], { diz: ['Os continentes já estiveram juntos.', 'A convecção no manto ajuda a mover as placas.', 'Há três tipos de limite entre placas.'] }); await V.espera(.5);
} };
