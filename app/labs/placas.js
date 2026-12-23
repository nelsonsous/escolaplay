// Placas tectónicas: o globo com as placas e o movimento, e um corte da litosfera (dorsal, subducção, colisão, transformante).
import { T } from '../tres/motor.js';
import { em, grupo, caixa, esfera, cilindro, cone, forma, mat, arvore, casa, nuvem, pino, cor } from '../tres/pecas3.js';
import { terra, noGlobo } from '../tres/terra.js';
import { jorro } from '../tres/jorro.js';
import { limita, num } from '../nucleo/util.js';

const S = Math.sin, C = Math.cos, PI = Math.PI, G = PI / 180, V = (x, y, z = 0) => new T.Vector3(x, y, z), mist = (a, b, k) => a + (b - a) * k;
// ——— placas do globo: cada uma tem vários pontos-semente [lon, lat]; cada sítio pertence à semente mais perto (fronteiras aproximadas) ———
const PLACAS = [
  ['Norte-Americana', '#FF9F1C', [-100, 45, -100, 62, -150, 66, -45, 72, -62, 45, -42, 30, -40, 38, -90, 25, -170, 62, 150, 68, -40, 50, -60, 20]],
  ['Euroasiática', '#8A5CF6', [10, 50, 60, 56, 100, 50, -14, 52, 30, 46, -22, 44.5, -13, 43, 105, 30, 90, 68, -5, 43, 130, 50, 18, 66, 75, 40, 118, 5]],
  ['Africana', '#FFCB3C', [20, 5, 0, 22, 30, -20, -5, -10, 5, -35, -14, 30, 40, -34, -3, -28, -22, 31, -10, 30, 35, 8, 15, 31]],
  ['Sul-Americana', '#23B26D', [-60, -10, -65, -35, -45, -10, -28, -20, -30, -42, -60, 2, -30, 0, -52, -50]],
  ['de Nazca', '#F0569E', [-90, -20, -90, -6, -94, -35, -82, -30]], ['de Cocos', '#12B5B0', [-96, 9]], ['das Caraíbas', '#FF5D5D', [-72, 15, -83, 15]],
  ['do Pacífico', '#3D7BFF', [-150, 0, -170, 30, -128, -35, -160, -45, 170, 10, 160, 32, -140, 28, -122, 10, -125, -12, 180, -20, 168, 45, -155, 48, -126, 34]],
  ['das Filipinas', '#8EE0A8', [134, 18]], ['Arábica', '#D9694A', [48, 22]],
  ['Indo-Australiana', '#C98A2B', [135, -25, 80, -18, 78, 20, 110, -40, 160, -33, 65, 2, 92, 2, 148, -12]],
  ['Antártica', '#AEB9C9', [0, -76, 90, -70, 180, -74, -90, -72, -120, -62, 62, -56, -20, -66, 140, -63, -75, -65]]];
const SETAS = [[-155, 5, 300], [-102, 45, 255], [-58, -14, 280], [20, 6, 45], [72, 55, 100], [132, -25, 12], [78, 20, 25], [62, -71, 40], [-92, -18, 80], [47, 23, 35], [134, 17, 300], [-96, 9, 45], [-74, 15, 90], [-165, -30, 300], [-25, -38, 275], [-5, -30, 55]];
const sem = PLACAS.flatMap(([, , p], i) => Array.from({ length: p.length / 2 }, (_, k) => [noGlobo(p[2 * k], p[2 * k + 1]), i]));
const placaEm = v => { let m = -2, q = 0; for (const [s, i] of sem) { const d = v.x * s.x + v.y * s.y + v.z * s.z; if (d > m) { m = d; q = i; } } return q; };
function texturaPlacas() {
  const w = 1024, h = 512, base = terra({ w }).image, x = base.getContext('2d'), k = 2, gw = w / k, gh = h / k, id = new Uint8Array(gw * gh), img = x.getImageData(0, 0, w, h), d = img.data, cores = PLACAS.map(p => new T.Color().setStyle(p[1], T.LinearSRGBColorSpace));
  for (let j = 0; j < gh; j++) { const lat = 90 - (j + .5) / gh * 180; for (let i = 0; i < gw; i++) { const lon = (i + .5) / gw * 360 - 180; id[j * gw + i] = placaEm(noGlobo(lon + 3 * S(lat * .21 + lon * .05), lat + 2.2 * S(lon * .17 - lat * .09))); } }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const gi = i / k | 0, gj = j / k | 0, a = id[gj * gw + gi], c = cores[a], q = (j * w + i) * 4, fr = a !== id[gj * gw + (gi + 1) % gw] || (gj + 1 < gh && a !== id[(gj + 1) * gw + gi]) || a !== id[gj * gw + (gi + gw - 1) % gw] || (gj > 0 && a !== id[(gj - 1) * gw + gi]); [c.r, c.g, c.b].forEach((v, n) => { d[q + n] = fr ? [150, 20, 40][n] : d[q + n] * .38 + v * 255 * .62; }); }
  x.putImageData(img, 0, 0); const t = new T.CanvasTexture(base); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}

export default {
  async criar(P, ui, { unidade }) {
    const lim = unidade === 'limites-placas';
    P.fundo('#C9F3DA', '#8FE0B4');
    // ═══ globo ═══
    const R = 2, globo = P.poe(grupo()), bola = new T.Mesh(new T.SphereGeometry(R, 72, 48), new T.MeshPhysicalMaterial({ map: texturaPlacas(), roughness: .5, clearcoat: .4 })); bola.receiveShadow = true; globo.add(bola);
    const setaG = new T.Shape([[-.19, -.045], [.02, -.045], [.02, -.115], [.2, 0], [.02, .115], [.02, .045], [-.19, .045]].map(([a, b]) => new T.Vector2(a, b))), geoS = new T.ExtrudeGeometry(setaG, { depth: .03, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }), matS = mat('branco');
    const setas = SETAS.map(([lon, lat, h]) => { const n = noGlobo(lon, lat), no = noGlobo(lon, lat + 1).sub(n).normalize(), es = no.clone().cross(n).normalize(), dir = no.clone().multiplyScalar(C(h * G)).addScaledVector(es, S(h * G)), m = new T.Mesh(geoS, matS); m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(dir, n.clone().cross(dir), n)); m.userData = { n, dir }; m.scale.setScalar(1.15); globo.add(m); return m; });
    const marca = (lon, lat, c) => { const n = noGlobo(lon, lat), p = pino(c, .42); p.position.copy(n).multiplyScalar(R); p.quaternion.setFromUnitVectors(V(0, 1), n); globo.add(p); return p; }; marca(-8, 39.6, 'coral'); if (lim) marca(-28, 38.5, 'amarelo');
    const ancora = (lon, lat) => { const o = new T.Object3D(); o.position.copy(noGlobo(lon, lat, R * 1.06)); o.userData.n = noGlobo(lon, lat); globo.add(o); return o; };
    const rg = (t, lon, lat, c) => { const o = ancora(lon, lat); return { o, r: P.rotulo(t, o, c ? { cls: c } : {}).ve(false) }; };
    const RG = { portugal: rg('Portugal', -5, 47, 'forte'), nam: rg('Norte-Americana', -92, 48), eur: rg('Euroasiática', 45, 55), afr: rg('Africana', 17, 4), sam: rg('Sul-Americana', -60, -14), pac: rg('do Pacífico', -150, 0), ind: rg('Indo-Australiana', 130, -27), naz: rg('de Nazca', -92, -22), dor: rg('Dorsal Médio-Atlântica', -22, -18, 'forte') };
    if (lim) RG.aco = rg('Açores', -33, 41, 'forte');
    const toc = P.rotulo('', V(0, 0), { cls: 'forte' }).ve(false); let tocadoN = '', nomes = true, toqueAnc = null;
    // ═══ corte ═══
    let corte = null, marcas = [], rots = [], anim = () => {}, pinoC = null, sPino = -1, chegouFossa = false, tipo = lim ? 'divergente' : 'deriva', sub = 'oc', vista = lim ? 'corte' : 'globo';
    const D = 2.2, X = 3.2;
    const bloco = (pts, c, d = D, z = -D / 2) => { const m = forma(pts, d, c, { r: .025 }); m.position.z = z; corte.add(m); return m; };
    const rot = (t, x, y, c, z = D / 2) => { const r = P.rotulo(t, V(x, y, z), c ? { cls: c } : {}); rots.push(r); return r; };
    const seta3 = (x, y, dir, z = .5) => { const m = forma([[-.42, -.09], [.04, -.09], [.04, -.21], [.42, 0], [.04, .21], [.04, .09], [-.42, .09]], .14, 'branco', { r: .04 }); em(m, x, y, z); if (dir < 0) m.rotation.z = PI; m.userData = { x, dir }; corte.add(m); setasC.push(m); return m; };
    let setasC = [];
    /** Comprimento e ponto ao longo de uma linha [[x,y]…]. */
    const linha = L => { const ac = [0]; for (let i = 1; i < L.length; i++) ac.push(ac[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); return { L, tot: ac.at(-1), em(s) { let i = 1; while (i < L.length - 1 && ac[i] < s) i++; const k = limita((s - ac[i - 1]) / (ac[i] - ac[i - 1] || 1), 0, 1), dx = L[i][0] - L[i - 1][0], dy = L[i][1] - L[i - 1][1]; return { x: mist(L[i - 1][0], L[i][0], k), y: mist(L[i - 1][1], L[i][1], k), a: Math.atan2(dy, dx) }; } }; };
    const desce = (L, d) => L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, s = dx < 0 ? -1 : 1; return [p[0] + dy / m * d * s, p[1] - dx / m * d * s]; });
    /** Placa oceânica: o caminho do fundo (topo), com crosta escura e manto rígido por baixo. */
    const oceano = (topo, fino) => { const c = desce(topo, .2), m = topo.map((p, i) => { const q = desce(topo, .2 + .46)[i], k = fino ? Math.exp(-Math.abs(p[0] - fino) / .5) : 0; return [mist(q[0], c[i][0], k * .85), mist(q[1], c[i][1], k * .85)]; }); bloco([...topo, ...[...c].reverse()], '#2B5C84'); bloco([...c, ...[...m].reverse()], '#8C5A45'); };
    const riscas = (caminho, n = 7) => { const l = linha(caminho); for (let i = 0; i < n; i++) { const m = caixa(.13, .05, D + .03, i % 2 ? '#5E93BD' : '#163F63', { r: .012 }); corte.add(m); marcas.push({ m, l, s0: i / n * l.tot }); } };
    const crista = (xr, lado, fim) => Array.from({ length: 16 }, (_, i) => { const x = mist(xr + lado * .05, fim, (i / 15) ** 1.4), d = Math.abs(x - xr); return [x, -.02 + .36 * Math.exp(-d / .55) - .17 * Math.exp(-((d / .13) ** 2))]; });
    const aste = () => { bloco([[-X, -2.3], [X, -2.3], [X, -.3], [-X, -.3]], '#F59A2A', D - .06, -D / 2 + .01); };
    const agua = pts => { const m = forma(pts, D - .01, '#3FC3F0', { r: 0 }); m.material = new T.MeshPhysicalMaterial({ color: '#3FC3F0', transparent: true, opacity: .34, roughness: .1, depthWrite: false }); m.castShadow = false; m.position.z = -D / 2 + .005; corte.add(m); };
    let conv = [];
    const conveccao = (cx, sentido) => { bloco; for (let i = 0; i < 4; i++) { const m = em(cone(.11, .26, '#FFF1D6', { bis: .02 }), 0, 0, D / 2 + .1); const g = grupo(m); m.position.set(0, -.13, 0); m.scale.setScalar(1.15); corte.add(g); conv.push({ g, cx, sentido, f: i / 4 }); } };
    const magma = (pts, z = D / 2 + .015) => { const m = forma(pts, .02, '#FF4A14', { r: 0, emis: .5 }); em(m, 0, 0, z); corte.add(m); return m; };
    const fumos = [];
    const vulc = (x, y, h = .55, c = '#7A5548') => { corte.add(em(cilindro(h * .85, h, c, { r2: h * .16, bis: .03, rug: .8 }), x, y - .03, .2), em(esfera(h * .15, 'lava', { emis: .8, esc: [1, .5, 1] }), x, y + h - .03, .2)); fumos.push([x, y + h]); };
    const fumo = jorro(P, { n: 36, r: .11, taxa: 0, c: '#E4E6EE', nasce(p) { const f = fumos[Math.random() * fumos.length | 0] || [0, -9]; Object.assign(p, { x: f[0], y: f[1], z: .2, vx: .08 + Math.random() * .1, vy: .35, vida: 1.8, s: .6 + Math.random() * .7 }); } });

    function subduz(xr, xt, direita) {
      // placa da esquerda (com ou sem dorsal) que mergulha em xt, por baixo da da direita
      const topo = xr == null ? [[-X, 0], [-1.6, 0], [xt - .55, 0]] : [...crista(xr, 1, xt - .55)], fundo = [...topo, [xt - .2, -.14], [xt + .2, -.4], [xt + .65, -.85], [xt + 1.05, -1.4], [xt + 1.4, -2.0]];
      oceano(fundo, xr); const sup = [[xt - .2, -.14], [xt + .2, -.4], [xt + .5, -.68]];
      if (direita === 'continente') { bloco([sup[0], [xt + .12, .34], [xt + .6, .52], [X, .56], [X, -.3], [xt + .2, -.4]], '#C9925A'); bloco([sup[1], [X, -.3], [X, -.72], [xt + .55, -.72]], '#8C5A45'); bloco([[xt + .08, .32], [xt + .6, .52], [X, .56], [X, .66], [xt + .6, .64], [xt + .2, .46]], '#6CC551'); vulc(xt + 1.2, .63, .66); vulc(xt + 1.85, .64, .42); [[.45, -.6], [2.15, .55], [2.05, -.7]].forEach(([a, z]) => corte.add(em(arvore(.34, 'pinheiro', '#2E9E57'), xt + a, .6, z))); }
      else { bloco([sup[0], [xt + .2, -.02], [X, 0], [X, -.2], [xt + .2, -.2], sup[1]], '#2B5C84'); bloco([[xt + .2, -.2], [X, -.2], [X, -.7], [xt + .55, -.7], sup[1]], '#8C5A45'); vulc(xt + 1.05, 0, .72); vulc(xt + 1.85, 0, .6); corte.add(em(arvore(.26, 'bola'), xt + 1.45, .02, .5)); }
      magma([[xt + .93, -1.05], [xt + 1.13, -1.02], [xt + 1.24, -.3], [xt + 1.22, direita === 'continente' ? .62 : 0], [xt + 1.14, direita === 'continente' ? .62 : 0], [xt + 1.1, -.3]]); corte.add(em(esfera(.15, '#FF5A1F', { emis: .6, esc: [1.2, .8, .4] }), xt + 1.03, -1.03, D / 2));
      agua(xr == null ? [[-X, .46], [xt + .15, .46], [xt - .2, -.14], ...[...topo].reverse()] : [[xr + .05, .46], [xt + .15, .46], [xt - .2, -.14], ...[...topo].reverse()]);
      if (direita !== 'continente') agua([[xt + .15, .46], [X, .46], [X, 0], [xt + .2, -.02], [xt - .2, -.14]]);
      return fundo;
    }

    function constroi() {
      if (corte) { P.tira(corte); } rots.splice(0).forEach(r => r.tira()); marcas = []; conv = []; setasC = []; fumos.length = 0; fumo.limpa(); pinoC = null; sPino = -1; corte = P.poe(grupo()); anim = () => {};
      if (tipo === 'deriva') {
        aste(); const esq = crista(-1.5, -1, -X); oceano(esq, -1.5); const fundo = subduz(-1.5, .9, 'continente'); agua([[-X, .46], [-1.45, .46], ...crista(-1.5, 1, -1.4).slice(0, 1), ...esq]);
        magma([[-1.62, -.8], [-1.38, -.8], [-1.47, .05], [-1.53, .05]]); corte.add(em(esfera(.2, '#FF5A1F', { emis: .6, esc: [1.6, .6, .5] }), -1.5, -.74, D / 2));
        riscas(esq, 6); riscas(fundo, 10); conveccao(-2.45, 1); conveccao(-.55, -1); seta3(-2.6, .72, -1); seta3(-.4, .72, 1); seta3(2.65, 1.3, -1);
        rot('rifte', -1.5, .75, 'forte'); rot('fossa', .72, .72, 'forte'); rot('litosfera', -2.5, -.3); rot('astenosfera', 1.9, -2.0); rot('crosta oceânica', -.55, -.55);
        const l = linha(fundo); pinoC = pino('amarelo', .85); corte.add(pinoC); pinoC.visible = false;
        anim = dt => { if (sPino < 0) return; const antes = sPino; sPino = Math.min(l.tot - .3, sPino + dt * .3); const q = l.em(sPino); pinoC.visible = true; pinoC.position.set(q.x, q.y, D / 2 + .08); pinoC.rotation.z = q.a; const km = Math.round(sPino * 1000 / 100) * 100, ma = Math.round(sPino * 40 / 5) * 5; if (q.x > .75 && !chegouFossa) { chegouFossa = true; P.som('certo'); } info.poe(`Dorsal a **${num(km)} km** · idade **${num(ma)} milhões de anos**.${chegouFossa ? ' Mergulha no manto!' : ' Cerca de 2,5 cm por ano.'}`); void antes; };
      } else if (tipo === 'divergente') {
        aste(); const e = crista(0, -1, -X), d = crista(0, 1, X); oceano(e, .001); oceano(d, .001); agua([[-X, .46], [X, .46], ...[...d].reverse(), ...e]); magma([[-.13, -.85], [.13, -.85], [.03, .03], [-.03, .03]]); corte.add(em(esfera(.24, '#FF5A1F', { emis: .6, esc: [1.8, .65, .5] }), 0, -.8, D / 2)); riscas(e, 7); riscas(d, 7); conveccao(-1.3, 1); conveccao(1.3, -1); seta3(-1.6, .75, -1); seta3(1.6, .75, 1);
        rot('rifte', 0, .78, 'forte'); rot('dorsal', -.75, .34); rot('magma sobe', .85, -.85); rot('astenosfera', -1.9, -2.0);
      } else if (tipo === 'convergente' && sub !== 'cc') {
        aste(); const fundo = subduz(null, -.35, sub === 'oc' ? 'continente' : 'oceano'); riscas(fundo, 11); conveccao(-1.5, -1); seta3(-1.9, .75, 1); seta3(sub === 'oc' ? 2.4 : 2.3, sub === 'oc' ? 1.55 : 1.05, -1);
        rot('fossa', -.55, .72, 'forte'); rot('subducção', -.45, -1.25, 'forte'); rot(sub === 'oc' ? 'vulcões (Andes)' : 'arco de ilhas (Marianas)', 1.2, sub === 'oc' ? 1.72 : 1.15); rot('oceânica', -2.3, -.2); rot(sub === 'oc' ? 'continental' : 'oceânica', 2.35, -.18);
      } else if (tipo === 'convergente') {
        aste(); const topo = [[-X, .4], [-2, .44], [-1.25, .62], [-.8, 1.15], [-.45, .9], [0, 1.55], [.35, 1.05], [.75, 1.32], [1.2, .68], [2, .46], [X, .4]];
        bloco([...topo, [X, -.3], [.9, -.45], [0, -1.05], [-.9, -.45], [-X, -.3]], '#C9925A'); bloco([[-X, -.3], [-.9, -.45], [0, -1.05], [.9, -.45], [X, -.3], [X, -.72], [1.1, -.85], [0, -1.45], [-1.1, -.85], [-X, -.72]], '#8C5A45');
        // camadas dobradas na face cortada
        for (const [y, c, a] of [[.18, '#8A5A32', 1], [-.08, '#E9B978', .8], [-.34, '#8A5A32', .55]]) { const L = Array.from({ length: 33 }, (_, i) => { const x = -X + 2 * X * i / 32, k = Math.exp(-((x / 1.3) ** 2)); return [x, y + a * k * (.34 + .2 * S(x * 5.2))]; }); magma([...L, ...[...L].reverse().map(([x, y2]) => [x, y2 - .11])]).material = mat(c); }
        for (const [a, b] of [[-.8, 1.15], [0, 1.55], [.75, 1.32]]) corte.add(em(forma([[-.3, -.36], [0, .02], [.3, -.36], [.12, -.26], [0, -.36], [-.13, -.24]], D + .06, 'branco', { r: .02 }), a, b, -D / 2 - .03));
        seta3(-2.3, .95, 1); seta3(2.3, .95, -1); rot('montanhas (Himalaias)', 0, 1.95, 'forte'); rot('dobras', -1.55, .12); rot('nenhuma mergulha', 0, -1.75); rot('continental', -2.3, -.5); rot('continental', 2.3, -.5);
      } else {
        const meio = [grupo(), grupo()]; meio.forEach((g, i) => { const z = i ? 0 : -D / 2, d = D / 2 - .02; for (const [y0, y1, c] of [[-2, -.75, '#F59A2A'], [-.75, -.3, '#8C5A45'], [-.3, -.04, '#C9925A'], [-.04, .1, '#6CC551']]) { const m = forma([[-X + .5, y0], [X - .5, y0], [X - .5, y1], [-X + .5, y1]], d, c, { r: .025 }); m.position.z = z + .01; g.add(m); }
          const zc = z + d / 2; g.add(em(caixa(.42, .03, d, '#5B6B82', { r: .008 }), 0, .115, zc), ...[-.28, .28].map(k => em(caixa(.05, .012, .2, 'branco', { r: .004 }), 0, .137, zc + k)));
          g.add(i ? em(casa(.36, {}), -1.35, .1, zc) : em(casa(.36, { teto: 'azul' }), 1.4, .1, zc - .1)); for (const [x, q] of i ? [[1.1, .2], [2.1, -.2], [-2.2, .15]] : [[-1.1, -.25], [-2.0, .1], [2.2, .1]]) g.add(em(arvore(.45, 'bola', '#2E9E57'), x, .1, zc + q)); corte.add(g); });
        const falha = caixa((X - .5) * 2 + .1, .02, .05, '#E5203A', { r: .005 }); em(falha, 0, .11, 0); corte.add(falha);
        const s1 = seta3(-1.7, .55, -1, -.75), s2 = seta3(1.7, .55, 1, .75); void s1; void s2;
        const rf = rot('falha transformante', -1.9, .25, 'forte', .05), rs = rot('a estrada fica cortada', .3, 1.15, '', 0); void rf; void rs;
        let fase = .55; anim = dt => { fase = (fase + dt / 4.5) % 1; const k = fase < .72 ? 0 : fase < .78 ? (fase - .72) / .06 : 1, volta = fase > .94 ? (fase - .94) / .06 : 0, o = .28 + .28 * k * (1 - volta); meio[1].position.x = o; meio[0].position.x = -o; meio.forEach((g, i) => { g.position.y = k > 0 && k < 1 ? S(fase * 900) * .025 * (i ? 1 : -1) : 0; }); };
      }
      corte.visible = vista === 'corte'; rots.forEach(r => r.ve(vista === 'corte'));
    }

    // ═══ comandos ═══
    const info = ui.info(''); let segV = null, segT = null, segS = null, bts;
    const TXT = { deriva: 'O fundo nasce no **rifte** e afasta-se. Na **fossa** é destruído.', divergente: '**Divergente**: as placas afastam-se. Nasce litosfera nova (distensão).', transformante: '**Transformante**: deslizam lado a lado. A litosfera conserva-se.', oc: '**Oceano e continente**: a oceânica, mais densa, mergulha.', oo: '**Oceano e oceano**: a mais densa mergulha e nascem ilhas.', cc: '**Dois continentes**: a crosta amontoa-se e ergue montanhas.' };
    const enquadra = () => vista === 'globo' ? P.olha({ para: [0, 0, 0], cabe: [4.4, 4.6], az: 72, el: 20, elMin: -55, elMax: 70, azMin: -Infinity, azMax: Infinity }, 600) : P.olha({ para: [0, tipo === 'transformante' ? -.5 : -.35, 0], cabe: tipo === 'transformante' ? [6.4, 4.4] : [6.9, 4.6], az: tipo === 'transformante' ? -24 : -10, el: tipo === 'transformante' ? 42 : 17, elMin: 3, elMax: 70, azMin: -55, azMax: 55 }, 600);
    const aplica = () => {
      globo.visible = vista === 'globo'; corte.visible = vista === 'corte'; rots.forEach(r => r.ve(vista === 'corte')); toc.ve(false); tocadoN = ''; fumo.taxa = vista === 'corte' && fumos.length ? 8 : 0; if (vista !== 'corte') fumo.limpa(); enquadra();
      segV?.poe(vista); segT?.poe(vista === 'corte' ? tipo : ''); if (segS) { segS.style.display = vista === 'corte' && tipo === 'convergente' ? '' : 'none'; segS.poe(sub); } if (bts) { bts.style.display = lim && tipo === 'convergente' && vista === 'corte' ? 'none' : ''; bts.lista[0].style.display = !lim && vista === 'corte' ? '' : 'none'; bts.lista[1].style.display = vista === 'globo' || lim ? '' : 'none'; if (lim) bts.lista[1].querySelector('span').textContent = vista === 'globo' ? 'Ver o corte' : 'Ver no globo'; }
      info.poe(vista === 'globo' ? 'Roda o globo e toca numa **placa**. Fronteiras aproximadas.' : TXT[tipo === 'convergente' ? sub : tipo]);
    };
    const mostra = v => { vista = v; aplica(); };
    const poeTipo = t => { tipo = t; vista = 'corte'; constroi(); aplica(); P.som('pop'); };
    const poeSub = s => { sub = s; poeTipo('convergente'); };
    const lanca = () => { if (tipo !== 'deriva' || vista !== 'corte') { tipo = 'deriva'; vista = 'corte'; constroi(); aplica(); } sPino = 0; chegouFossa = false; P.som('pop'); };
    if (!lim) segV = ui.escolha({ ops: [['globo', 'Globo'], ['corte', 'Corte']], valor: vista, f: mostra });
    else { segT = ui.escolha({ ops: [['divergente', 'Divergente'], ['convergente', 'Convergente'], ['transformante', 'Transform.']], valor: tipo, f: poeTipo }); segS = ui.escolha({ ops: [['oc', 'Oc. e cont.'], ['oo', 'Oc. e oc.'], ['cc', 'Cont. e cont.']], valor: sub, f: poeSub }); }
    bts = ui.botoes([{ t: 'Lançar o pino', i: 'play', f: () => lanca() }, { t: lim ? 'Ver no globo' : 'Nomes', i: lim ? 'globo' : 'olho', on: !lim, f: e => { if (lim) mostra(vista === 'globo' ? 'corte' : 'globo'); else { nomes = !nomes; e.classList.toggle('on', nomes); } } }]);
    const toca = (v) => { const i = placaEm(v); tocadoN = PLACAS[i][0]; if (toqueAnc) globo.remove(toqueAnc); toqueAnc = new T.Object3D(); toqueAnc.position.copy(v).multiplyScalar(R * 1.1); toqueAnc.userData.n = v; globo.add(toqueAnc); toc.onde = toqueAnc; toc.poe(`Placa ${tocadoN}`).ve(true); info.poe(`**Placa ${tocadoN}**.${tocadoN === 'Euroasiática' ? ' Portugal continental está aqui.' : ''}`); };
    P.toca(bola, (o, p) => { P.som('escolhe'); toca(globo.worldToLocal(p.clone()).normalize()); });
    const vd = V(0, 0), w = V(0, 0);
    P.cada((dt, t) => {
      if (vista === 'globo') { setas.forEach((m, i) => { const { n, dir } = m.userData; m.position.copy(n).multiplyScalar(R + .025).addScaledVector(dir, .045 * S(t * 2.4 + i)); });
        P.camara.getWorldDirection(vd).negate(); const ver = o => w.copy(o.userData.n).applyQuaternion(globo.quaternion).dot(vd);
        for (const [k, { o, r }] of Object.entries(RG)) r.ve((nomes || k === 'portugal' || k === 'aco') && ver(o) > (k === 'portugal' || k === 'aco' ? .45 : .6) && !(toqueAnc && tocadoN && o.userData.n.distanceTo(toqueAnc.userData.n) < .5) && (lim ? ['portugal', 'aco', 'nam', 'eur', 'afr'].includes(k) : k !== 'ind' || true)); if (toqueAnc && tocadoN) toc.ve(ver(toqueAnc) > .25); }
      else { for (const k in RG) RG[k].r.ve(false); anim(dt, t);
        for (const q of marcas) { const s = (q.s0 + t * .1) % q.l.tot, p = q.l.em(s), a = p.a > PI / 2 || p.a < -PI / 2 ? p.a + PI : p.a; q.m.position.set(p.x + S(a) * .03, p.y - C(a) * .03, 0); q.m.rotation.z = a; }
        for (const c of conv) { const a = (c.f * PI * 2 + t * .35) * c.sentido; c.g.position.set(c.cx + .68 * C(a), -1.55 + .52 * S(a), D / 2 + .09); c.g.rotation.z = Math.atan2(.52 * C(a) * c.sentido, -.68 * S(a) * c.sentido) - PI / 2; }
        setasC.forEach(m => { m.position.x = m.userData.x + m.userData.dir * (.07 + .07 * S(t * 2.5)); }); }
    });
    constroi(); P.olha({ az: 72, el: 20 }); aplica(); if (vista === 'globo') P.olha({ az: 72 });

    const dorme = ms => P.anima(ms, () => {});
    const reset = (v, t) => { if (t && t !== tipo) { tipo = t; constroi(); } vista = v; aplica(); if (v === 'globo') P.olha({ az: 70, el: 25 }, 600); };
    const tocaLL = (lon, lat) => toca(noGlobo(lon, lat));
    const desafios = lim ? [
      { texto: 'Em que limite **não nasce nem desaparece** litosfera? Mostra-o no corte.', prepara: () => reset('corte', 'divergente'), feito: () => vista === 'corte' && tipo === 'transformante', resolve: () => poeTipo('transformante'), depois: 'No **transformante** as placas só deslizam. Ex.: a falha de Santo André, na Califórnia.' },
      { texto: 'Mostra um limite em que uma placa **mergulha** por baixo de outra.', prepara: () => reset('corte', 'transformante'), feito: () => vista === 'corte' && tipo === 'convergente' && sub !== 'cc', resolve: () => { sub = 'oc'; poeTipo('convergente'); }, depois: 'É a **subducção**, num limite convergente. Mergulha a placa oceânica, que é a mais densa.' },
      { texto: 'Vê os **dois continentes**. Porque é que nenhum mergulha facilmente?', pergunta: true, ops: ['Não se aproximam', 'A crosta continental é pouco densa', 'Não há astenosfera'], certa: 1, prepara: () => { sub = 'cc'; reset('corte', 'transformante'); poeTipo('convergente'); }, depois: 'A crosta continental é **pouco densa** para afundar: amontoa-se e ergue montanhas, como os Himalaias.' },
      { texto: 'Os **Açores** ficam na junção de quantas placas?', pergunta: true, ops: ['Duas', 'Três', 'Quatro'], certa: 1, prepara: () => { mostra('globo'); P.olha({ az: 62, el: 36 }, 700); }, depois: 'Três: **Norte-Americana, Euroasiática e Africana**. Por isso há sismos e vulcões.' },
    ] : [
      { texto: 'No **corte**, lança o pino no rifte e segue-o até à fossa.', prepara: () => reset('globo'), feito: () => chegouFossa, resolve: async () => { lanca(); while (!chegouFossa) { anim(.5); await dorme(60); } }, depois: 'O fundo nasce no **rifte**, afasta-se poucos centímetros por ano e **mergulha** na fossa.' },
      { texto: 'Onde estão as rochas **mais jovens** do fundo do oceano?', pergunta: true, ops: ['Junto à fossa', 'Junto ao rifte', 'No meio da planície'], certa: 1, prepara: () => reset('corte', 'deriva'), depois: 'Junto ao **rifte**, onde nascem. Quanto mais longe da dorsal, mais antigas.' },
      { texto: 'No **globo**, toca na placa onde fica Portugal continental.', prepara: () => { tocadoN = ''; reset('globo'); }, feito: () => vista === 'globo' && tocadoN === 'Euroasiática', resolve: () => { reset('globo'); tocaLL(20, 50); }, depois: 'A **Euroasiática**. Mesmo a sul fica a fronteira com a placa Africana.' },
      { texto: 'O que põe as placas em movimento, segundo a lição?', pergunta: true, ops: ['A rotação dos continentes sozinhos', 'As marés', 'Correntes de convecção no manto'], certa: 2, prepara: () => reset('corte', 'deriva'), depois: 'As **correntes de convecção** ajudam a movê-las: era a força que faltava a Wegener.' },
    ];
    return { toca: tocaLL, mostra, poeTipo, poeSub, lanca, desafios };
  },
};
