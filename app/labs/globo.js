// Globo de brinquedo. Em «coordenadas» marca-se um ponto e lê-se latitude e longitude; em «climas e biomas» um balão sobe o meridiano 20° E.
import { T } from '../tres/motor.js';
import { em, grupo, esfera, cilindro, toro, mat, pino, texto } from '../tres/pecas3.js';
import { terra, noGlobo } from '../tres/terra.js';
import { monta, junta, bloco, tambor, bola, anel } from './pecas-classicas.js';

const R = 1.6, G = Math.PI / 180, mist = (a, b, k) => a + (b - a) * k, lim = (x, a, b) => Math.min(b, Math.max(a, x)), volta = l => ((l + 180) % 360 + 360) % 360 - 180;
// inverso de noGlobo (o doGlobo de terra.js devolve a longitude com 180° de diferença)
export const doGlobo = v => { const u = v.clone().normalize(); return { lat: Math.asin(lim(u.y, -1, 1)) / G, lon: volta(Math.atan2(u.z, -u.x) / G - 180) }; };
const escreve = (lat, lon) => { const a = Math.round(lat), o = Math.round(lon); return [a ? `${Math.abs(a)}° ${a > 0 ? 'N' : 'S'}` : '0°', !o ? '0°' : Math.abs(o) === 180 ? '180°' : `${Math.abs(o)}° ${o > 0 ? 'E' : 'W'}`]; };

/** Linha sobre a esfera, por pontos [lon, lat]. */
const arco = (pts, e, r = R) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([lo, la]) => noGlobo(lo, la, r))), pts.length * 3, e, 5, false);
export const meridiano = (lon, e, r) => arco(Array.from({ length: 25 }, (_, i) => [lon, -89.9 + i * 179.8 / 24]), e, r);
export const paralelo = (lat, e, r = R) => new T.TorusGeometry(r * Math.cos(lat * G), e, 5, 96).rotateX(Math.PI / 2).translate(0, r * Math.sin(lat * G), 0);
export const malha = (g, c, o) => { const m = new T.Mesh(g, mat(c, { rug: .5, verniz: .3, ...o })); m.receiveShadow = true; return m; };

/** Biomas pintados por cima dos continentes (só aparecem em terra). */
function pintaBiomas(x, w) {
  const k = w / 360, pol = (c, pts) => { x.fillStyle = c; x.strokeStyle = c; x.lineWidth = 3 * k; x.beginPath(); pts.forEach(([lo, la], i) => x[i ? 'lineTo' : 'moveTo']((lo + 180) * k, (90 - la) * k)); x.closePath(); x.fill(); x.stroke(); }, cx = (c, a, b, e, d) => pol(c, [[a, b], [e, b], [e, d], [a, d]]);
  const EQ = '#17803F', SA = '#C7C13F', DE = '#F4CF72', ME = '#D9834A', CA = '#79C552', TA = '#2C7466', TU = '#B3AC8E', GE = '#F6FBFF';
  cx(TU, -180, 66, 180, 80); cx(GE, -180, 80, 180, 90); cx(TA, -180, 56, 180, 68); cx(CA, -180, 33, 180, 56); cx(CA, -180, -56, 180, -30);
  cx(CA, -100, 25, -60, 49); cx(SA, -125, 8, -60, 30); cx(SA, -82, -30, -34, 8); cx(SA, -18, -34, 52, 17); cx(CA, 100, 22, 123, 34); cx(SA, 68, 8, 92, 30); cx(SA, 112, -36, 154, -11);
  // equatorial
  pol(EQ, [[-92, 17], [-77, 9], [-60, 8], [-49, 0], [-52, -7], [-68, -13], [-78, -5], [-80, 4]]); pol(EQ, [[8, 5], [17, 6], [29, 4], [30, -5], [20, -6], [11, -4]]); pol(EQ, [[94, 8], [120, 8], [152, -5], [130, -10], [100, -6]]);
  // desertos quentes e secos
  pol(DE, [[-18, 30], [-6, 32], [10, 31], [25, 31], [35, 30], [39, 21], [30, 16], [15, 17], [0, 17], [-17, 19]]); pol(DE, [[35, 30], [48, 30], [60, 25], [56, 17], [44, 13], [39, 20]]); pol(DE, [[55, 40], [75, 45], [105, 45], [110, 40], [90, 37], [70, 36], [66, 25], [55, 27]]);
  pol(DE, [[115, -20], [138, -19], [143, -28], [132, -32], [116, -29]]); pol(DE, [[-118, 36], [-107, 34], [-102, 26], [-112, 26]]); pol(DE, [[12, -17], [21, -23], [19, -29], [15, -29]]); pol(DE, [[-76, -12], [-68, -18], [-68, -30], [-72, -30]]); pol(DE, [[-72, -40], [-64, -40], [-66, -52], [-72, -52]]);
  // mediterrâneo
  pol(ME, [[-11, 35], [-9, 43], [0, 43], [10, 45], [22, 42], [28, 41], [37, 37], [36, 31], [20, 31], [10, 37], [-9, 31]]); cx(ME, -124, 32, -119, 42); cx(ME, -73, -38, -69, -30); cx(ME, 17, -35, 24, -32); cx(ME, 115, -36, 120, -30);
  cx(GE, -55, 62, -20, 84); cx(TU, 70, 30, 98, 36);
}

/** Zonas ao longo do meridiano 20° E, do equador ao polo Norte. */
const Z = [
  { de: 0, c: '#17803F', b: 'Floresta equatorial', k: 'equatorial', t: 'Quente todo o ano. Chove muito em todos os meses.' },
  { de: 6, c: '#C7C13F', b: 'Savana', k: 'tropical', t: 'Quente todo o ano. Uma estação húmida e uma seca.' },
  { de: 17, c: '#F4CF72', b: 'Deserto', k: 'desértico quente', t: 'Muito calor de dia. Quase não chove.' },
  { de: 32, c: '#D9834A', b: 'Floresta mediterrânea', k: 'mediterrâneo', t: 'Verão quente e seco. Inverno suave e com chuva.' },
  { de: 44, c: '#79C552', b: 'Floresta caducifólia', k: 'temperado', t: 'Mais fresco. Chuva ou neve durante o ano.' },
  { de: 57, c: '#2C7466', b: 'Taiga', k: 'subpolar', t: 'Inverno longo e muito frio. Verão curto.' },
  { de: 68, c: '#B3AC8E', b: 'Tundra', k: 'polar', t: 'Frio quase todo o ano. Pouca precipitação, sem árvores.' },
  { de: 80, c: '#F6FBFF', b: 'Gelo permanente', k: 'polar', t: 'Gelado o ano todo. Quase não há plantas.' }];
const zona = la => Z.reduce((r, z, i) => la >= z.de ? i : r, 0);

// ——— bichos e cenas pequenas (uma por bioma) ———
function bicho(m, x, z, { c, s = 1, ry = 25, perna = .2, pesc = .14, riscas, cornos, bossa, focinho = c, rabo } = {}) {
  const g = ry * G, f = [Math.cos(g), -Math.sin(g)], l = [Math.sin(g), Math.cos(g)], p = (u, y, v = 0) => [x + (f[0] * u + l[0] * v) * s, y * s, z + (f[1] * u + l[1] * v) * s];
  for (const u of [-.13, .13]) for (const v of [-.07, .07]) m.p(tambor(.032, perna + .05, .036, 6), c, p(u, 0, v), 0, s);
  m.p(bola(.14, 2), c, p(0, perna + .11), ry, [s * 1.55, s, s * .95]); m.p(tambor(.055, pesc + .06, .048, 8), c, p(.16, perna + .1), [0, ry, -28], s); const hx = .17 + (pesc + .04) * .47, hy = perna + .11 + (pesc + .04) * .9;
  m.p(bola(.085, 2), c, p(hx + .02, hy), ry, [s * 1.15, s, s]); m.p(bola(.048), focinho, p(hx + .11, hy - .02), ry, s);
  for (const v of [-1, 1]) { m.p(bola(.016), '#1C2536', p(hx + .07, hy + .03, v * .062), 0, s); m.p(bola(.03), c, p(hx - .02, hy + .085, v * .055), ry, [s * .6, s * 1.3, s * .6]); }
  if (riscas) for (const u of [-.12, -.04, .04, .12]) m.p(anel(.135, .012, 360, 16), riscas, p(u, perna + .11), [0, ry + 90, 0], [s * .97 * (1 - Math.abs(u)), s * 1.02 * (1 - Math.abs(u)), s]);
  if (cornos) for (const v of [-1, 1]) { m.p(tambor(.014, .17, .012, 5), cornos, p(hx - .01, hy + .05, v * .04), [v * 28, ry, 0], s); m.p(tambor(.011, .09, .009, 5), cornos, p(hx - .01, hy + .14, v * .08), [v * 20, ry, -45], s); }
  if (bossa) m.p(bola(.1), c, p(-.02, perna + .23), ry, s);
  if (rabo) m.p(bola(.07), rabo, p(-.24, perna + .14), ry, [s * 1.6, s * .8, s * .8]);
}
function cena(i) {
  const m = monta(), z = Z[i], chao = ['#2E9E4F', '#D8C555', '#F6D27A', '#C9B45E', '#8ACB5A', '#8DBB8A', '#B9B08C', '#F4FAFF'][i];
  m.p(tambor(1.16, .22, 1.2, 48), chao, [0, -.22, 0]); m.p(tambor(1.02, .2, 1.14, 48), '#A66A3F', [0, -.42, 0]);
  const tronco = (x, zz, h, c = '#8A5A32', r = .06) => m.p(tambor(r, h, r * .7, 7), c, [x, 0, zz]), copa = (x, y, zz, r, c, e = 1) => m.p(bola(r, 2), c, [x, y, zz], 0, [1, e, 1]), tufo = (x, zz, c) => { for (let k = -1; k <= 1; k++) m.p(tambor(.028, .14 - Math.abs(k) * .03, .002, 5), c, [x + k * .04, 0, zz], [0, 0, -k * 22]); }, pinheiro = (x, zz, s) => { tronco(x, zz, .2 * s); for (let k = 0; k < 3; k++) { m.p(tambor((.27 - k * .06) * s, .28 * s, .01, 10), '#1F6B52', [x, (.14 + k * .17) * s, zz]); m.p(tambor((.11 - k * .025) * s, .09 * s, .004, 10), '#F4FAFF', [x, (.34 + k * .17) * s, zz]); } };
  if (i === 0) {
    for (const [x, zz, h] of [[-.7, -.25, .95], [-.15, -.62, 1.15], [.55, -.45, 1], [.85, .1, .6], [-.85, .35, .55]]) { tronco(x, zz, h); copa(x, h + .08, zz, .27, '#17803F', .8); copa(x + .17, h - .06, zz + .06, .17, '#2FA85A'); copa(x - .16, h - .03, zz - .02, .18, '#0F6E37'); }
    for (const [x, zz] of [[-.45, .55], [.45, .6], [.1, -.2], [-.3, -.1]]) for (let k = 0; k < 5; k++) m.p(bola(.1), '#3DB865', [x + Math.cos(k * 1.26) * .08, .07, zz + Math.sin(k * 1.26) * .08], [0, -k * 72, 28], [1.4, .18, .5]);
    // macaco e arara
    m.p(bola(.14, 2), '#8A5A32', [0, .17, .35], 0, [1, 1.15, .9]); m.p(bola(.12, 2), '#8A5A32', [0, .41, .36]); m.p(bola(.085, 2), '#F2C79A', [0, .39, .43], 0, [1, .95, .7]); for (const l of [-1, 1]) { m.p(bola(.045), '#F2C79A', [l * .12, .43, .35]); m.p(bola(.017), '#1C2536', [l * .035, .42, .49]); m.p(tambor(.03, .2, .03, 6), '#8A5A32', [l * .11, .06, .4], [0, 0, l * 35]); }
    m.p(anel(.11, .025, 280), '#8A5A32', [.17, .14, .25]); m.p(bola(.1, 2), '#E8342F', [.5, .3, .35], 0, [.85, 1.25, .85]); m.p(bola(.08, 2), '#E8342F', [.5, .48, .37]); m.p(tambor(.035, .08, .002, 7), '#FFCB3C', [.5, .47, .45], [105, 0, 0]); m.p(bola(.075), '#2F6BFF', [.57, .29, .33], 0, [.5, 1.2, 1]); m.p(tambor(.06, .28, .005, 7), '#FFCB3C', [.47, .27, .28], [-150, 0, 0]); m.p(tambor(.03, .2, .03, 6), '#8A5A32', [.5, 0, .35]);
  } else if (i === 1) {
    tronco(-.65, -.3, .7); m.p(tambor(.03, .3, .02, 6), '#8A5A32', [-.65, .5, -.3], [0, 0, 40]); copa(-.65, .84, -.3, .42, '#6E9A33', .34); copa(-.88, .71, -.28, .2, '#85B040', .34); tronco(.72, -.5, .48); copa(.72, .56, -.5, .3, '#6E9A33', .34);
    bicho(m, -.18, .22, { c: '#FFFFFF', riscas: '#1C2536', focinho: '#1C2536', s: 1.15, ry: 20 }); bicho(m, .55, .05, { c: '#F2B33D', focinho: '#FFF1D6', perna: .13, pesc: .06, ry: 205, s: .9 }); m.p(bola(.13, 2), '#B5651D', [.34, .36, .09], 0, [.7, 1, 1]);
    for (const [x, zz] of [[-.8, .35], [.3, .65], [-.45, .65], [.85, .35], [0, -.6], [.35, -.3], [-.3, -.55]]) tufo(x, zz, '#A8942E');
  } else if (i === 2) {
    for (const [x, zz, s] of [[-.55, -.4, 1.25], [.75, -.25, .75], [.9, .35, .5]]) m.p(bola(.45 * s, 2), '#F0BF5E', [x, -.04, zz], 0, [1.4, .45, 1]);
    const cato = (x, zz, s) => { m.p(tambor(.09, .75, .085, 10), '#2F9E57', [x, 0, zz], 0, s); m.p(bola(.085, 2), '#2F9E57', [x, .75 * s, zz], 0, s); for (const [l, y] of [[-1, .32], [1, .46]]) { m.p(tambor(.05, .18, .05, 8), '#2F9E57', [x, y * s, zz], [0, 0, -l * 90], s); m.p(tambor(.05, .22, .048, 8), '#2F9E57', [x + l * .18 * s, y * s, zz], 0, s); m.p(bola(.05), '#2F9E57', [x + l * .18 * s, (y + .22) * s, zz], 0, s); } };
    cato(-.72, .05, 1); cato(.62, -.55, .7); bicho(m, .12, .25, { c: '#D89A4E', bossa: true, perna: .28, pesc: .26, s: 1.1, ry: 15 });
    m.p(bola(.2, 2), '#FFCB3C', [.55, 1.15, -.6]); for (let k = 0; k < 8; k++) m.p(tambor(.025, .11, .025, 6), '#FFB81C', [.55 + Math.cos(k * .785) * .26, 1.15 + Math.sin(k * .785) * .26, -.6], [0, 0, k * 45 - 90]);
  } else if (i === 3) {
    for (const [x, zz, s] of [[-.65, -.3, 1.1], [.6, -.45, .9]]) { tronco(x, zz, .42 * s, '#B5763F', .09 * s); m.p(tambor(.095 * s, .2 * s, .08 * s, 8), '#C7522F', [x, .05, zz]); copa(x, .6 * s, zz, .36 * s, '#4E7F3A', .7); copa(x + .24 * s, .5 * s, zz + .08, .2 * s, '#5E9143'); copa(x - .25 * s, .52 * s, zz, .21 * s, '#457033'); }
    for (const [x, zz] of [[-.1, -.65], [.8, .2], [-.82, .3]]) { tronco(x, zz, .2, '#8A5A32', .045); copa(x, .3, zz, .17, '#8FA86A', .85); copa(x + .1, .25, zz, .11, '#A3B97C'); }
    bicho(m, 0, .2, { c: '#F4F0E6', focinho: '#5B4636', perna: .1, pesc: .04, s: .85, ry: -10 }); for (const [x, zz] of [[.45, .55], [-.4, .6], [.3, -.15]]) tufo(x, zz, '#8A8A3A'); for (const [x, zz] of [[-.35, -.05], [.55, .25]]) copa(x, .05, zz, .12, '#A78BD0', .7);
  } else if (i === 4) {
    for (const [x, zz, s, c] of [[-.65, -.35, 1, '#3FA34D'], [0, -.65, 1.15, '#F29C2B'], [.68, -.3, .95, '#D8552F'], [.9, .25, .55, '#E9B52F']]) { tronco(x, zz, .5 * s); copa(x, .7 * s, zz, .3 * s, c); copa(x + .2 * s, .56 * s, zz + .05, .19 * s, c); copa(x - .2 * s, .58 * s, zz, .2 * s, c); }
    bicho(m, -.15, .22, { c: '#B5763F', focinho: '#3E2A1C', cornos: '#8A5A32', perna: .24, s: 1 });
    m.p(bola(.07, 2), '#D9722E', [.55, .1, .5], 0, [1, 1.2, 1]); m.p(bola(.05, 2), '#D9722E', [.59, .21, .52]); m.p(bola(.08, 2), '#E98A3E', [.46, .18, .48], 0, [.7, 1.6, .7]); for (let k = 0; k < 14; k++) m.p(bola(.04), k % 2 ? '#F29C2B' : '#D8552F', [Math.cos(k * 2.4) * (.3 + k % 5 * .15), .008, .25 + Math.sin(k * 2.4) * (.2 + k % 4 * .12)], 0, [1, .2, 1]);
  } else if (i === 5) {
    for (const [x, zz, s] of [[-.75, -.2, 1.15], [-.3, -.65, 1.35], [.25, -.55, 1.05], [.75, -.3, 1.25], [.9, .3, .7], [-.9, .35, .6]]) pinheiro(x, zz, s);
    bicho(m, -.05, .28, { c: '#6B4A35', focinho: '#A9805F', cornos: '#E8D3A8', perna: .3, s: 1.05, ry: 15 }); for (const [x, zz] of [[.5, .5], [-.55, .2]]) copa(x, 0, zz, .2, '#F4FAFF', .25);
  } else if (i === 6) {
    for (let k = 0; k < 16; k++) { const x = Math.cos(k * 2.4) * (.2 + k % 6 * .15), zz = Math.sin(k * 2.4) * (.2 + k % 5 * .15); copa(x, .005, zz, .09 + k % 3 * .03, ['#8FA95A', '#C9C27A', '#7F9A6A', '#B5855A'][k % 4], .3); }
    for (const [x, zz, s] of [[-.7, -.35, .24], [.7, -.45, .18], [.8, .3, .13]]) m.p(bola(s), '#8C8A86', [x, s * .4, zz], k(x), [1.3, .8, 1]);
    bicho(m, -.15, .15, { c: '#A98A6A', focinho: '#F4F0E6', cornos: '#E8D3A8', perna: .22, rabo: '#F4F0E6', s: 1.15, ry: 20 }); for (const [x, zz] of [[.4, -.2], [-.5, .55]]) tufo(x, zz, '#9A9A55');
  } else {
    for (const [x, zz, s] of [[-.65, -.35, .4], [-.3, -.6, .26], [.7, -.3, .32], [.8, .3, .18]]) { m.p(tambor(s, s * 1.5, s * .25, 5), '#BFE6FF', [x, -.02, zz], x * 70); m.p(tambor(s * .6, s * .5, .01, 5), '#FFFFFF', [x, s * 1.4, zz], x * 70); }
    bicho(m, -.05, .25, { c: '#FFFFFF', focinho: '#C9D6E6', perna: .12, pesc: .05, rabo: '#FFFFFF', ry: 15, s: 1.1 }); for (const [x, zz] of [[.45, .55], [-.55, .25], [.3, -.15]]) copa(x, 0, zz, .22, '#FFFFFF', .3);
  }
  const g = m.faz(); g.userData.z = z; return g;
}
function k(x) { return x * 40; }

function balao() {
  const g = grupo(), m = monta();
  m.p(bloco(.16, .1, .16, .025), '#C98B52', [0, .06, 0]); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.p(tambor(.006, .2, .006, 4), '#5B6B82', [x * .065, .15, z * .065], [z * 14, 0, -x * 14]);
  m.p(bola(.05, 2), '#F2B98F', [0, .2, .02]); for (const l of [-1, 1]) m.p(bola(.009), '#1C2536', [l * .018, .21, .066]); m.p(tambor(.075, .012, .075, 14), '#FFF1D6', [0, .235, .02]); m.p(tambor(.045, .045, .035, 14), '#FFF1D6', [0, .24, .02]);
  g.add(m.faz()); const gomo = new T.SphereGeometry(.24, 4, 18, 0, Math.PI / 4); for (let i = 0; i < 8; i++) { const x = new T.Mesh(gomo, mat(i % 2 ? '#FFCB3C' : '#FF5D5D')); x.rotation.y = i * Math.PI / 4; x.position.y = .55; x.scale.y = 1.1; x.castShadow = true; g.add(x); }
  g.add(em(cilindro(.06, .1, '#FF5D5D', { r2: .12 }), 0, .26, 0)); return g;
}

export default {
  async criar(P, ui, { unidade }) {
    const climas = unidade === 'climas-biomas';
    P.fundo('#2FD3CB', '#C9F4EF'); P.luz({ ambiente: .5 });
    const eixo = P.poe(grupo()), roda = eixo.add(grupo()) && eixo.children[0];
    const tx = climas ? terra({ w: 2048, faixas: [[90, '#F6FBFF'], [-90, '#F6FBFF']], manchas: [], por: (x, w) => { x.fillStyle = '#79C552'; x.fillRect(0, 0, w, w / 2); pintaBiomas(x, w); } }) : terra({ w: 2048, mar: ['#1E6FD0', '#2F8CF0', '#1E6FD0'] });
    if (!climas) { const x = tx.image.getContext('2d'); x.font = '800 30px Grand,Bric,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 7; x.strokeStyle = 'rgba(10,35,80,.75)'; x.fillStyle = '#fff'; const diz = (t, lo, la) => { const u = ((lo + 180) / 360 * 2048 + 2048) % 2048, v = (90 - la) / 180 * 1024; x.strokeText(t, u, v); x.fillText(t, u, v); };
      for (let lo = -150; lo < 180; lo += 30) if (lo) diz(`${Math.abs(lo)}° ${lo > 0 ? 'E' : 'W'}`, lo, -6); diz('0°', 7, -6); for (const lo of [15, 105, -165, -75]) for (const la of [60, 30, -30, -60]) diz(`${Math.abs(la)}° ${la > 0 ? 'N' : 'S'}`, lo, la + 5); }
    const globo = new T.Mesh(new T.SphereGeometry(R, 72, 48), new T.MeshPhysicalMaterial({ map: tx, roughness: .45, clearcoat: .55, clearcoatRoughness: .25, envMapIntensity: .7 })); globo.receiveShadow = true; globo.castShadow = true; roda.add(globo);
    const linhas = []; for (let lo = -150; lo <= 180; lo += 30) if (lo && lo !== 180) linhas.push(meridiano(lo, .0065, R * 1.002)); for (const la of [-60, -30, 30, 60]) linhas.push(paralelo(la, .0065, R * 1.002)); if (climas) linhas.push(paralelo(0, .012, R * 1.002));
    roda.add(malha(junta(linhas), '#FFFFFF', { emis: .25 }));
    if (!climas) roda.add(malha(junta([paralelo(0, .028, R * 1.004)]), '#FF4747', { emis: .2 }), malha(junta([meridiano(0, .028, R * 1.006)]), '#FFCB3C', { emis: .25 }), malha(junta([meridiano(180, .016, R * 1.004)]), '#8A5CF6', { emis: .2 }));
    for (const l of [1, -1]) roda.add(em(esfera(.07, l > 0 ? '#FF4747' : '#FFFFFF'), 0, l * R, 0));

    let yaw = -90, pitch = 12, giro = 0;
    const aplica = () => { roda.rotation.y = yaw * G; eixo.rotation.x = pitch * G; eixo.updateMatrixWorld(true); }, vira = (lon, p, ms = 600) => { const eu = ++giro, y0 = yaw, y1 = y0 + volta(-90 - lon - y0), p0 = pitch; if (!ms) { yaw = y1; pitch = p; aplica(); return; } return P.anima(ms, q => { if (eu !== giro) return; yaw = mist(y0, y1, q); pitch = mist(p0, p, q); aplica(); }); };
    const ancora = (lon, lat, r = R * 1.02) => { const o = new T.Object3D(); o.position.copy(noGlobo(lon, lat, r)); roda.add(o); return o; }, W = new T.Vector3(), N = new T.Vector3();
    const aVista = o => { o.getWorldPosition(W); N.copy(W).normalize(); return N.dot(W.subVectors(P.camara.position, W).normalize()) > .22; };
    return climas ? climatico(P, ui, { eixo, roda, vira, ancora, aVista }) : coordenadas(P, ui, { eixo, roda, vira, ancora, aVista, globo });
  },
};

// ——————————————————————— coordenadas ———————————————————————
function coordenadas(P, ui, { eixo, roda, vira, ancora, aVista, globo }) {
  P.olha({ para: [0, -.22, 0], cabe: [4.05, 4.75], az: 0, el: 9, elMin: -55, elMax: 62, zoom: [.5, 1.25] });
  const ouro = '#F2B72E'; P.poe(toro(R + .17, .055, ouro, { n: 96 }));
  const y0 = -R - .17; P.poe(em(cilindro(.09, .42, ouro), 0, y0 - .4, 0), em(cilindro(.95, .2, '#9A6234', { r2: .5, bis: .06 }), 0, y0 - .56, 0)); const ch = P.chao('#A9EDE6', 2.05); ch.position.y += y0 - .56;
  let lat = 20, lon = 30, posto = false, sohEste = 0, outros = false, passou = false;
  const pin = pino('coral', .6); pin.visible = false; roda.add(pin);
  const guiaM = new T.Mesh(new T.TorusGeometry(R * 1.008, .013, 5, 72, Math.PI).rotateZ(-Math.PI / 2), mat('#FF9F1C', { emis: .55, unico: true })), guiaP = new T.Mesh(new T.TorusGeometry(1, .013, 5, 96).rotateX(Math.PI / 2), mat('#FF9F1C', { emis: .55, unico: true })); roda.add(guiaM, guiaP); guiaM.visible = guiaP.visible = false;
  const info = ui.info('Toca no globo para espetares um pino. Arrasta-o para o mudares de sítio.');
  const mostra = (extra = '') => { const [a, o] = escreve(lat, lon); info.poe(`Latitude **${a}**, longitude **${o}**.${extra ? ' ' + extra : ''}`); };
  function poe(lo, la) {
    lat = lim(Math.round(la), -90, 90); lon = Math.round(volta(lo)); if (lon === -180) lon = 180; posto = true; pin.visible = guiaM.visible = guiaP.visible = true;
    const n = noGlobo(lon, lat, 1); pin.position.copy(n).multiplyScalar(R); pin.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), n);
    guiaM.rotation.y = lon * G; const c = Math.max(.02, Math.cos(lat * G)); guiaP.scale.set(R * 1.008 * c, 1, R * 1.008 * c); guiaP.position.y = R * 1.008 * Math.sin(lat * G); mostra();
  }
  const segue = (ms = 500) => { P.olha({ az: 0, el: 9 }); return vira(lon, lim(lat * .85, -55, 55), ms); };
  function anda(dn, de) {
    if (!posto) poe(0, 0); const a = lon; if (dn) { outros = true; poe(lon, lat + dn); if (Math.abs(lat) === 90) mostra('Chegaste ao polo.'); } else { let n = volta(lon + de); if (n === -180) n = 180; const cruzou = de > 0 && a > 90 && n < 0, cruzouO = de < 0 && a < -90 && n > 0; poe(n, lat); if (de > 0) sohEste += de; else outros = true; if (cruzou) { passou = true; mostra('Passaste os 180°: agora é **Oeste**.'); P.som('sobe'); } else if (cruzouO) mostra('Passaste os 180°: agora é **Este**.'); }
    segue(420);
  }
  const passo = (dn, de) => () => anda(dn, de);
  ui.botoes([{ t: '10° N', f: passo(10, 0) }, { t: '10° S', f: passo(-10, 0) }, { t: '10° W', f: passo(0, -10) }, { t: '10° E', f: passo(0, 10) }]);
  const deMundo = p => doGlobo(roda.worldToLocal(p.clone()));
  P.toca([globo], (o, p) => { const g = deMundo(p); poe(g.lon, g.lat); outros = true; P.som('pop'); });
  const esf = new T.Sphere(new T.Vector3(), R), raio = new T.Ray();
  P.arrasta([pin], { plano: 'frente', move(o, w, q) { raio.origin.copy(P.camara.position); raio.direction.subVectors(q, raio.origin).normalize(); const h = raio.intersectSphere(esf, new T.Vector3()); if (h) { const g = deMundo(h); poe(g.lon, g.lat); outros = true; } }, fim(o, p, parado) { if (!parado) segue(600); } });
  // etiquetas que acompanham o globo
  const eq = ancora(0, 0), gr = ancora(0, -22), an = ancora(180, 24), pn = ancora(0, 90, R * 1.12), ps = ancora(0, -90, R * 1.12);
  const rot = [[eq, P.rotulo('Equador', eq)], [gr, P.rotulo('Greenwich 0°', gr)], [an, P.rotulo('180°', an)], [pn, P.rotulo('Polo Norte', pn, { dy: .06 })], [ps, P.rotulo('Polo Sul', ps)]];
  P.cada(() => { const c = doGlobo(roda.worldToLocal(P.camara.position.clone())); eq.position.copy(noGlobo(volta(c.lon - 38), 0, R * 1.02)); for (const [o, r] of rot) r.ve(aVista(o) && !(o === ps && c.lat > -8)); });
  vira(-10, 24, 0);
  const zera = (lo, la) => { sohEste = 0; outros = false; passou = false; if (lo != null) { poe(lo, la); segue(); } };
  const limpa = () => { posto = false; pin.visible = guiaM.visible = guiaP.visible = false; info.poe('Toca no globo para espetares um pino. Arrasta-o para o mudares de sítio.'); zera(); };
  return { poe, anda, estado: () => ({ lat, lon, posto }), pin, desafios: [
    { texto: 'Espeta o pino em **Lisboa**: cerca de **39° N, 9° W**. Toca no globo e acerta com os botões.', prepara() { limpa(); P.olha({ az: 0, el: 9 }); vira(-25, 25); }, feito: () => posto && Math.abs(lat - 39) <= 4 && Math.abs(lon + 9) <= 4, resolve: () => { poe(-9, 39); segue(); }, depois: 'Lisboa está a **norte** do equador (39° N) e a **oeste** de Greenwich (9° O). Escreve-se primeiro a latitude.' },
    { texto: 'Desloca o ponto **só para Este**, três vezes ou mais. Repara nos dois números.', prepara: () => zera(10, 20), feito: () => sohEste >= 30 && !outros, resolve: () => { zera(10, 20); anda(0, 10); anda(0, 10); anda(0, 10); }, depois: 'Só mudou a **longitude**. Andaste ao longo do mesmo paralelo, sempre à mesma distância do equador: a latitude ficou igual.' },
    { texto: 'Continua para Este até **passares os 180°**. O que acontece à longitude?', prepara: () => zera(150, 20), feito: () => passou, resolve: () => { zera(150, 20); for (let i = 0; i < 4; i++) anda(0, 10); }, depois: 'Depois de 180° vem 170° **W**: do outro lado do mundo, Este e Oeste encontram-se. A longitude nunca passa dos 180°.' },
    { texto: 'Dois lugares estão no **mesmo paralelo**. O que têm de certeza igual?', pergunta: true, ops: ['A longitude', 'A latitude', 'As duas'], certa: 1, depois: 'A **latitude**: todos os pontos de um paralelo estão à mesma distância do equador.' }] };
}

// ——————————————————————— climas e biomas ———————————————————————
function climatico(P, ui, { roda, vira, ancora, aVista }) {
  P.olha({ para: [0, -1.14, 0], cabe: [3.45, 6.35], az: 0, el: 15, elMin: -5, elMax: 50, zoom: [.55, 1.25] });
  // o caminho no meridiano 20° E, com a cor de cada bioma
  Z.forEach((z, i) => { const b = i < Z.length - 1 ? Z[i + 1].de : 90, pts = Array.from({ length: 8 }, (_, j) => [20, z.de + (b - z.de) * j / 7]); roda.add(malha(arco(pts, .05, R * 1.01), z.c, { emis: .15 })); roda.add(em(esfera(.05, '#FFFFFF'), ...noGlobo(20, z.de, R * 1.035).toArray())); });
  const bal = balao(); bal.scale.setScalar(.78); roda.add(bal);
  const base = P.poe(grupo()); base.position.set(0, -3.2, .5);
  const cenas = Z.map((_, i) => { const c = cena(i); c.visible = false; base.add(c); return c; });
  let lat = 0, zi = -1, seguidas = 0; const vistos = new Set();
  const info = ui.info(''), fmt = v => v ? `${v}° N` : 'equador';
  function vai(v, ms = 250) {
    lat = lim(Math.round(v), 0, 90); const i = zona(lat), z = Z[i];
    const n = noGlobo(20, lat, 1); bal.position.copy(n).multiplyScalar(R * 1.02); const norte = noGlobo(20, lat + 90, 1); bal.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), n.clone().lerp(norte, .25).normalize());
    vira(20, lat - 26, ms); info.poe(`**${z.b}** (clima ${z.k})\n${z.t}`.replace('\n', '. '));
    if (i !== zi) { zi = i; cenas.forEach((c, j) => { c.visible = j === i; }); base.scale.setScalar(1); P.anima(380, q => { cenas[i].scale.setScalar(.86 + .14 * q); }, 'mola'); P.som('pop'); }
    if (i === seguidas) seguidas++; vistos.add(i);
  }
  const reg = ui.regua({ t: 'Latitude', min: 0, max: 90, valor: 0, f: v => vai(v), fmt });
  const poe = v => { reg.poe(v); vai(v, 0); };
  const eq = ancora(-12, 0), pn = ancora(0, 90, R * 1.12), rq = P.rotulo('Equador', eq), rp = P.rotulo('Polo Norte', pn, { dx: -.55, dy: .05 });
  P.cada((dt, t) => { rq.ve(aVista(eq)); rp.ve(aVista(pn) && lat < 72); cenas[zi].rotation.y = Math.sin(t * .35) * .22; });
  vai(0, 0); seguidas = 1;
  const corre = async a => { for (const v of a) { poe(v); await P.anima(120, () => {}); } };
  return { poe, desafios: [
    { texto: 'Sobe com o balão até chegares ao **deserto**.', prepara() { poe(0); }, feito: () => zi === 2, resolve: () => poe(22), depois: 'Cerca dos 20° a 30° N fica o **Sara**. Quase não chove: vivem lá camelos e plantas que guardam água, como os catos noutros desertos.' },
    { texto: 'Parte do **equador** e vai até ao **polo Norte**, devagar. Por que ordem aparecem os biomas?', prepara() { poe(0); seguidas = 1; }, feito: () => seguidas === Z.length, resolve: () => corre(Z.map(z => z.de + 1)), depois: 'Equatorial, savana, deserto, mediterrânea, caducifólia, taiga, tundra e gelo. A **temperatura média vai descendo** e a chuva varia.' },
    { texto: 'Encontra o bioma onde vivem **alces e ursos**, entre árvores com folhas em agulha.', prepara() { poe(20); }, feito: () => zi === 5, resolve: () => poe(62), depois: 'É a **taiga**, do clima subpolar. As agulhas perdem pouca água e a forma em cone deixa a neve escorregar.' },
    { texto: 'Porque é que há biomas tão diferentes ao longo deste caminho?', pergunta: true, ops: ['Porque mudam a temperatura e a chuva', 'Porque muda a longitude', 'Porque o solo é sempre igual'], certa: 0, depois: 'Cada bioma está adaptado a um **clima**: ao calor e à chuva que há. A latitude manda muito na temperatura.' }] };
}
