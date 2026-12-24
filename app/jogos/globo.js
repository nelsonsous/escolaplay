// Onde fica?: roda-se um globo 3D e espeta-se um pino. A distância ao sítio é a resposta, e o caminho até lá fica desenhado.
import { h, enche, md, num } from '../nucleo/util.js';
import { btn, ic, estrelas, ouve, pip, redondo } from '../ui/base.js';
import { som } from '../nucleo/som.js';
import { T, canvas } from '../tres/motor.js';
import { abrePalco } from '../tres/palco.js';
import { mat, pino, em, tubo, esfera } from '../tres/pecas3.js';
import { terra, continentes, noGlobo } from '../tres/terra.js';
import { doGlobo, meridiano, paralelo, malha } from '../labs/globo.js';
import { junta } from '../labs/pecas-classicas.js';
import { AREAS, ILHAS, alvoDe, caminho, comenta, distancia, estrelasDe, km, pergunta, sorteia, volta } from './lugares.js';

const R = 1.6, G = Math.PI / 180, W = 2048, X = lo => (lo + 180) / 360 * W, Y = la => (90 - la) / 180 * W / 2;

/** Mapa do globo, com as ilhas pequenas em pontos e, no nível das coordenadas, os números das linhas. */
function mapa(numeros) {
  const tx = terra({ w: W, mar: ['#1E6FD0', '#2F8CF0', '#1E6FD0'] }), x = tx.image.getContext('2d');
  for (const [lo, la] of ILHAS) { x.beginPath(); x.ellipse(X(lo), Y(la), 5.2 / Math.cos(la * G), 5.2, 0, 0, 7); x.fillStyle = '#6DBB63'; x.fill(); x.lineWidth = 2.4; x.strokeStyle = '#BDEBFF'; x.stroke(); }
  if (numeros) { x.font = '800 30px Grand,Bric,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 7; x.strokeStyle = 'rgba(10,35,80,.75)'; x.fillStyle = '#fff'; const diz = (t, lo, la) => { const u = (X(lo) + W) % W; x.strokeText(t, u, Y(la)); x.fillText(t, u, Y(la)); };
    for (let lo = -150; lo < 180; lo += 30) if (lo) diz(`${Math.abs(lo)}° ${lo > 0 ? 'E' : 'O'}`, lo, -5); diz('0°', 6, -5); for (const lo of [-15, 75, 165, -105]) for (const la of [60, 30, -30, -60]) diz(`${Math.abs(la)}° ${la > 0 ? 'N' : 'S'}`, lo, la + 5); }
  tx.needsUpdate = true; return tx;
}
/** Pinta de amarelo a zona certa, por cima do globo. */
function pinta(c, it) {
  const x = c.getContext('2d'); x.clearRect(0, 0, W, W / 2); x.save(); x.fillStyle = '#FFC61A';
  if (it.z) { const A = AREAS[it.z]; if (A.terra) { continentes(x, W); x.clip('evenodd'); } x.beginPath(); for (const o of [0, 360, -360]) { A.pol.forEach(([lo, la], i) => x[i ? 'lineTo' : 'moveTo'](X(lo + o), Y(la))); x.closePath(); } x.fill(); if (A.terra) { x.restore(); x.save(); if (it.z === 'antartida') x.fillRect(0, Y(-73), W, W); } else { x.globalCompositeOperation = 'destination-out'; continentes(x, W); x.fill('evenodd'); if (it.z === 'antartico') x.fillRect(0, Y(-73), W, W); } }
  else if (it.r > 250 && it.p) { const [lo, la] = it.p; for (const o of [0, W, -W]) { x.beginPath(); x.ellipse(X(lo) + o, Y(la), it.r / 111.2 / 360 * W / Math.cos(la * G), it.r / 111.2 / 360 * W, 0, 0, 7); x.fill(); } }
  x.restore();
}
/** Caminho mais curto entre dois sítios, levantado do chão como a viagem de um avião. */
function viagem(a, b) { const u = noGlobo(...a), v = noGlobo(...b), w = Math.acos(Math.min(1, Math.max(-1, u.dot(v)))), n = 48, alto = Math.min(.42, .05 + w * .16); return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, p = w < 1e-4 ? u.clone() : u.clone().multiplyScalar(Math.sin((1 - t) * w) / Math.sin(w)).add(v.clone().multiplyScalar(Math.sin(t * w) / Math.sin(w))); return p.normalize().multiplyScalar(R * (1.008 + alto * Math.sin(Math.PI * t))); }); }

export function cria({ ano, nivel, ganhou }) {
  const itens = sorteia(Math.random, ano, nivel), cimo = h('div.rondas'), q = h('h2.perg-o'), sobre = h('div.sobre-g'), espera = h('div.carrega', h('div.roda')), palco = h('div.palco-g', { role: 'application', 'aria-label': 'Globo: arrasta para rodar, toca para espetar o pino' }, sobre, espera), nota = h('div.nota-gl', { 'aria-live': 'polite' });
  const pista = h('button.btn.claro.so-i', { type: 'button', 'aria-label': 'Pista', onclick: () => daPista() }, ic('dica')), b = btn('Já está', () => segue(), { cls: 'toda' }), zoom = h('div.zoom-g', [['mais', 'Aproximar', .72], ['menos', 'Afastar', 1.39]].map(([i, r, f]) => redondo(i, r, () => { perto = Math.min(1.1, Math.max(.34, perto * f)); P?.olha({ cabe: [3.62 * perto, 3.62 * perto] }, 260); })));
  let P = null, morto = false, i = -1, it = null, onde = null, respondeu = false, comPista = false, perto = 1, globo, capa, tinta, meu, certo, sitio, linha = null, rot = []; const est = []; palco.append(zoom);
  const pintaCimo = () => enche(cimo, itens.map((_, k) => h('span' + (k < i ? '.f' : k === i ? '.a' : ''), k < est.length ? h('b', { 'aria-label': `${est[k]} estrelas` }, est[k], ic('estrela')) : k + 1)));
  /** Roda a câmara até ter o sítio à frente, pelo lado mais curto. */
  const vira = ([lo, la], ms = 700) => { const a = P.angulo.az; P.olha({ az: a + volta(lo + 90 - a), el: Math.max(-56, Math.min(62, la * .9)) }, ms); };
  const espeta = (p, [lo, la]) => { const n = noGlobo(lo, la); p.position.copy(n).multiplyScalar(R); p.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), n); p.visible = true; };
  const tiraRot = () => { rot.forEach(r => r.tira()); rot = []; }, limpaVez = () => { tiraRot(); if (linha) { P.tira(linha); linha = null; } if (meu) meu.visible = certo.visible = false; if (tinta) tinta.opacity = 0; };
  const poe = (lo, la) => { if (respondeu) return; onde = [volta(lo), la]; espeta(meu, onde); P.nasce(meu, 260); som('pop'); b.disabled = false; enche(nota, h('p.sec', 'Podes tocar noutro sítio para mudares o pino.')); };
  function outra() {
    i++; respondeu = comPista = false; onde = null; it = itens[i]; enche(q, h('span', { html: md(pergunta(it)) }), ano === 3 ? ouve(() => [q.firstChild]) : null); enche(nota, h('p.sec', i ? 'Roda o globo e toca no sítio certo.' : 'Arrasta para rodares o globo. Toca para espetares o pino.')); b.querySelector('span').textContent = 'Já está'; b.disabled = true; pista.hidden = false; pintaCimo();
    if (P) { limpaVez(); vira([0, 22], i ? 800 : 0); }
  }
  function daPista() { if (respondeu || comPista || !P) return; comPista = true; som('tic'); pista.hidden = true; enche(nota, h('p', it.co ? 'Primeiro a latitude: sobe ou desce a partir do equador. Depois a longitude: anda para este ou para oeste de Greenwich.' : it.dica)); if (!it.co) { const [lo, la] = alvoDe(it); vira([lo + (Math.random() < .5 ? 22 : -22), la * .5]); } }
  function segue() {
    if (!respondeu) { if (!onde) return; respondeu = true; revela(); return; } if (i < itens.length - 1) return outra();
    const t = est.reduce((x, y) => x + y, 0), de = itens.length * 3; b.disabled = true; ganhou({ texto: `Conseguiste **${t} de ${de}** estrelas.`, estrelas: t >= de * .7 ? 3 : t >= de * .4 ? 2 : 1 });
  }
  function revela() {
    const d = distancia(it, ...onde), e0 = estrelasDe(ano, d, it.z), e = comPista ? Math.min(2, e0) : e0, alvo = alvoDe(it, onde), nome = it.co ? it.n : it.n[0].toUpperCase() + it.n.slice(1); est.push(e); som(e > 1 ? 'certo' : e ? 'estrela' : 'quase'); pista.hidden = true;
    enche(nota, h('div.linha', { style: 'justify-content:center' }, estrelas(e, 3), h('b', ['Ficou longe', 'Bom caminho', 'Muito perto!', 'Que pontaria!'][e0]), ano === 3 ? ouve(() => [nota.querySelector('p')]) : null), h('p', { html: md(comenta(it, ...onde, d, ano, num)) })); b.querySelector('span').textContent = i < itens.length - 1 ? 'Seguinte' : 'Ver resultado'; pintaCimo();
    if (it.z || it.r > 250 && it.p) { pinta(capa, it); tinta.map.needsUpdate = true; P.anima(500, k => { tinta.opacity = k * .92; }); }
    if (it.l) { linha = P.poe(tubo(caminho(it).map(([lo, la]) => noGlobo(lo, la, R * 1.006)), .026, 'amarelo', { emis: .35 })); }
    if (!it.z) { espeta(certo, alvo); P.nasce(certo, 420, 380); if (km(onde, alvo) > 260 && d > 60) { const v = P.poe(tubo(viagem(onde, alvo), .013, 'branco', { emis: .4 })), n = v.geometry.index.count; if (linha) linha.add(v); else linha = v; v.geometry.setDrawRange(0, 0); P.anima(800, k => v.geometry.setDrawRange(0, Math.floor(n * k / 6) * 6)); } }
    sitio.position.copy(noGlobo(...(it.z ? AREAS[it.z].c : alvo), R * 1.03)); rot.push(P.rotulo(nome, sitio, { cls: 'forte', dy: it.z ? .3 : .5 })); vira(it.z || km(onde, alvo) > 7000 ? alvo : [alvo[0] + volta(onde[0] - alvo[0]) * .4, (alvo[1] + onde[1]) / 2], 800);
  }
  const pronto = (async () => {
    try {
      P = await abrePalco(palco, sobre); if (morto) return P.fecha(); canvas().style.background = 'none'; P.luz({ ambiente: .5 }); P.olha({ para: [0, 0, 0], cabe: [3.62, 3.62], az: 90, el: 20, elMin: -58, elMax: 66, zoom: [.34, 1.1] });
      globo = P.poe(new T.Mesh(new T.SphereGeometry(R, 72, 48), new T.MeshPhysicalMaterial({ map: mapa(ano === 7 && nivel === 2), roughness: .45, clearcoat: .55, clearcoatRoughness: .25, envMapIntensity: .7 })));
      capa = document.createElement('canvas'); capa.width = W; capa.height = W / 2; const tx = new T.CanvasTexture(capa); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; tinta = new T.MeshPhysicalMaterial({ map: tx, transparent: true, opacity: 0, roughness: .5, clearcoat: .4, emissive: '#7A5200', emissiveIntensity: .12 }); P.poe(new T.Mesh(new T.SphereGeometry(R * 1.0035, 72, 48), tinta)).raycast = () => {};
      const L = []; if (ano === 7) { for (let lo = -150; lo < 180; lo += 30) if (lo) L.push(meridiano(lo, .0042, R * 1.002)); for (const la of [-60, -30, 30, 60]) L.push(paralelo(la, .0042, R * 1.002)); P.poe(malha(junta(L), '#FFFFFF', { emis: .2 }), malha(meridiano(0, .009, R * 1.004), '#FFCB3C', { emis: .25 })); } P.poe(malha(paralelo(0, .011, R * 1.004), '#FF4747', { emis: .2 }));
      meu = P.poe(pino('coral', .42)); certo = P.poe(pino('verde', .5)); sitio = P.poe(new T.Object3D()); meu.visible = certo.visible = false;
      const eq = P.poe(new T.Object3D()), re = P.rotulo('Equador', eq, { cls: 'fino' }), C = new T.Vector3(), N = new T.Vector3(), D = new T.Vector3(), U = new T.Vector3(), frente = o => { N.copy(o.position).normalize(); return N.dot(C.copy(P.camara.position).sub(o.position).normalize()) > .2; };
      // a luz anda com a câmara: o lado que se vê está sempre iluminado
      P.cada(() => { const c = P.camara.position; P.camara.matrixWorld.extractBasis(D, U, N); P.sol.position.copy(N).multiplyScalar(8).addScaledVector(U, 7).addScaledVector(D, -5); P.sol.target.position.set(0, 0, 0); const g = doGlobo(c); eq.position.copy(noGlobo(volta(g.lon - 30), 0, R * 1.01)); re.ve(frente(eq) && perto > .6 && !respondeu); rot.forEach(r => r.ve(frente(sitio))); });
      P.toca([globo], (o, p) => { const g = doGlobo(p); poe(g.lon, g.lat); }); P.comeca(); espera.remove(); vira([0, 22], 0);
    } catch (x) { console.error(x); enche(espera, ano === 3 ? pip('triste', 'pip-g') : ic('aviso'), h('b', 'O globo não abriu.'), h('p.sec', 'O 3D pode estar desligado neste aparelho. Fecha a app, abre-a outra vez e tenta de novo.')); palco.dataset.erro = String(x.message || x); }
  })();
  outra();
  const responde = async (dlon = 0, dlat = 0) => { await pronto; const c = alvoDe(it); let [lo, la] = [volta(c[0] + dlon), Math.max(-90, Math.min(90, c[1] + dlat))]; poe(lo, la); b.click(); };
  return { fixo: true, el: h('div.globo-j', cimo, h('div.perg-g', q), palco, nota), pe: [pista, b], pronto, responde, poe, get item() { return it; }, resolve: async () => { await pronto; for (let k = 0; k < itens.length; k++) { await responde(); b.click(); } }, destroi: () => { morto = true; if (P) P.fecha(); } };
}
