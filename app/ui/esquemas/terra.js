// Geografia e Ciências: mapas, coordenadas, rumos, relevo, placas, interior da Terra, sismos, rochas, rios e climas.
import { C, L, P, R, T, TT, f1, pol, seta, clara, K, rotulada, rotuladas } from '../traco.js';
import { MAPAS, CONTINENTE, projeta } from './mapas-dados.js';

const MAR = '#CDEAF8', TERRA = '#EBDFB6', COSTA = '#7D8A5C', FRONT = '#B3A577';
const CORES = { africa: '#F4C56A', america: '#EE9A80', asia: '#C3B0E3', europa: '#94CE9E', oceania: '#F2A3C4', antartida: '#FBFDFF' };
const n2 = x => Math.round(x * 100) / 100;

/** O mapa de uma vista dentro da caixa (x, y, w, h). op: cores (por continente), destaque (códigos), fronteiras, terra: false, janela [x,y,w,h] no mapa; dentro: svg em unidades do mapa. */
function carta(nome, x, y, w, h, op = {}) {
  const m = MAPAS[nome], j = op.janela || [0, 0, m.w, m.h], k = w / j[2]; let s = R(j[0], j[1], j[2], j[3], 0, MAR);
  if (op.terra !== false) {
    const grupos = {}; for (const c in m.paises) { const cont = c === 'RUa' ? 'asia' : c === 'FRa' ? 'america' : CONTINENTE[c], cor = (op.destaque || []).includes(c.replace(/^(RU|FR)a$/, '$1')) ? '#F08A4B' : op.cores ? CORES[cont] || TERRA : TERRA; grupos[cor] = (grupos[cor] || '') + m.paises[c]; }
    const tudo = Object.values(grupos).join('');
    s += P(tudo, 'none', COSTA, n2(2 / k)) + Object.entries(grupos).map(([cor, d]) => P(d, cor, cor, n2(.5 / k))).join('');
    if (op.fronteiras) s += P(tudo, 'none', FRONT, n2(.8 / k));
  }
  return `<svg x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" viewBox="${j.map(f1).join(' ')}" preserveAspectRatio="none">${s}${op.dentro ? op.dentro(k) : ''}</svg>`;
}
const moldura = (x, y, w, h) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="none" stroke="#8FB6CC" stroke-width="2"/>`;
const marca = (x, y, r = 5) => C(x, y, r, '#E5383B', 'stroke="#fff" stroke-width="2"');
const graus = (v, mais, menos) => `${Math.abs(v)}°${v === 0 || Math.abs(v) === 180 ? '' : v > 0 ? ' ' + mais : ' ' + menos}`;

const CONTS = { africa: [18, 8, 'África'], america: [-62, -10, 'América'], asia: [92, 48, 'Ásia'], europa: [18, 52, 'Europa', 'c'], oceania: [134, -24, 'Oceânia'], antartida: [30, -80, 'Antártida', 'b'] };
const OCEANOS = { atlantico: [-32, 26, 'Oceano Atlântico'], pacifico: [-138, -8, 'Oceano Pacífico'], indico: [80, -28, 'Oceano Índico'], artico: [-20, 82, 'Oceano Glacial Ártico', 'c'], antartico: [-105, -63, 'Oceano Glacial Antártico', 'b'] };
const LINHAS = { equador: ['equador', 0, 'Equador', 'Latitude 0°: separa o hemisfério Norte do hemisfério Sul.', 163, 'b'], cancer: ['cancer', 23.44, 'Trópico de Câncer', 'Paralelo a 23° 27′ N.', -150, 'c'], capricornio: ['capricornio', -23.44, 'Trópico de Capricórnio', 'Paralelo a 23° 27′ S.', -125, 'b'], artico: ['circuloArtico', 66.56, 'Círculo Polar Ártico', 'Paralelo a 66° 33′ N.', 118, 'c'], antartico: ['circuloAntartico', -66.56, 'Círculo Polar Antártico', 'Paralelo a 66° 33′ S.', 95, 'b'], greenwich: ['greenwich', null, 'Meridiano de Greenwich', 'Longitude 0°: separa o hemisfério Ocidental do Oriental.'] };

/** Grelha de meridianos e paralelos de uma vista, em unidades do mapa. */
function quadricula(m, passo, k, cor = '#3F6C8C', op = .35) {
  let d = ''; const lin = f => { d += 'M' + Array.from({ length: 73 }, (_, i) => projeta(m, ...f(i / 72)).map(f1).join(' ')).join('L'); };
  for (let lon = -Math.floor(180 / passo) * passo; lon <= 180; lon += passo) lin(t => [lon, -85 + 170 * t]);
  for (let lat = -Math.floor(90 / passo) * passo; lat <= 90; lat += passo) lin(t => [-180 + 360 * t, lat]);
  return P(d, 'none', cor, n2(1 / k), `opacity="${op}"`);
}

// ——— vila ———
const casa = (cor, telha, extra = '') => R(-17, -8, 34, 24, 2, cor) + P('M-21 -7L0 -22L21 -7Z', telha, telha, 2) + extra;
const porta = c => R(-4.5, 3, 9, 13, 2, c || '#6B4A32'), jan = (x, y) => R(x, y, 7, 7, 1.5, '#BFE3F7');
const colunas = (cor = '#F1EADB') => R(-19, -9, 38, 25, 1, cor) + P('M-22 -8L0 -22L22 -8Z', '#C9B48B', '#C9B48B', 2) + [-13, -4.5, 4.5, 13].map(x => R(x - 2, -6, 4, 19, 1, '#B7A887')).join('') + R(-21, 14, 42, 4, 1, '#B7A887');
const cruz = (x, y, a, c) => R(x - a / 6, y - a / 2, a / 3, a, 1, c) + R(x - a / 2, y - a / 6, a, a / 3, 1, c);
const arv = (x, y, r = 10) => R(x - 2, y + r - 3, 4, 9, 1, '#8A5A32') + C(x, y, r, '#4CAF6A') + C(x - r * .3, y - r * .3, r * .35, '#79C98F');
const SITIOS = {
  escola: ['escola', casa('#FFD36B', '#D9534F', porta() + jan(-13, -3) + jan(6, -3) + L(0, -22, 0, -30, '#555', 2) + P('M0 -30h9l-3 3 3 3H0Z', '#2E9E57'))],
  igreja: ['igreja', R(-6, -6, 26, 22, 1, '#F3EEE2') + P('M-8 -5L7 -16L22 -5Z', '#C4603F') + R(-20, -16, 15, 32, 1, '#FBF7EC') + P('M-22 -15L-12.5 -26L-3 -15Z', '#C4603F') + cruz(-12.5, -31, 9, '#5B4636') + C(-12.5, -7, 4, '#7FB8E0') + porta()],
  mercado: ['mercado', R(-18, -4, 36, 20, 1, '#F6E3C5') + [0, 1, 2, 3, 4, 5].map(i => P(`M${-21 + i * 7} -16h7v12a3.5 3.5 0 0 1-7 0Z`, i % 2 ? '#fff' : '#E5533C')).join('') + R(-21, -19, 42, 4, 2, '#B23A28') + C(-9, 9, 4, '#F4A32C') + C(-1, 9, 4, '#69B34C') + C(7, 9, 4, '#D9413C')],
  parque: ['parque', `<ellipse cx="0" cy="12" rx="24" ry="8" fill="#BFE5A8"/>` + arv(-11, -5, 11) + arv(10, -10, 13) + R(-6, 9, 16, 3, 1, '#8A5A32') + L(-4, 12, -4, 16, '#8A5A32', 2) + L(8, 12, 8, 16, '#8A5A32', 2)],
  hospital: ['hospital', R(-19, -18, 38, 34, 3, '#F4F7FA', 'stroke="#AFC0CC" stroke-width="1.5"') + cruz(0, -7, 16, '#E5383B') + porta('#7FB8E0') + jan(-15, 5) + jan(8, 5)],
  biblioteca: ['biblioteca', casa('#B9D7EA', '#2F6F9F', porta()) + [['#E5533C', -15], ['#F4A32C', -11], ['#2E9E57', -7], ['#7A5BB5', 7], ['#E5533C', 11]].map(([c, x]) => R(x, -3, 3.5, 13, .5, c)).join('')],
  estacao: ['estação', R(-15, -20, 30, 31, 9, '#3D7BBF') + R(-10, -14, 20, 11, 3, '#CDEAF8') + C(-8, 4, 3, '#FFE27A') + C(8, 4, 3, '#FFE27A') + L(-8, 11, -15, 19, '#555', 3) + L(8, 11, 15, 19, '#555', 3) + L(-12, 16, 12, 16, '#555', 2)],
  museu: ['museu', colunas()], camara: ['câmara municipal', colunas('#FFF4D6') + L(0, -22, 0, -31, '#555', 2) + P('M0 -31h11v7H0Z', '#D9413C')],
  piscina: ['piscina', R(-22, -14, 44, 30, 8, '#5EC3EC', 'stroke="#fff" stroke-width="3"') + [-5, 5].map(y => P(`M-16 ${y}q4 -4 8 0t8 0t8 0t8 0`, 'none', '#fff', 2)).join('')],
  estadio: ['estádio', `<ellipse rx="24" ry="17" fill="#B8C4CE"/><ellipse rx="17" ry="11" fill="#5BB450"/><ellipse rx="4" ry="4" fill="none" stroke="#fff" stroke-width="1.5"/>` + L(0, -11, 0, 11, '#fff', 1.5)],
  castelo: ['castelo', R(-15, -7, 30, 23, 0, '#C9C2B4') + [-21, 9].map(x => R(x, -17, 12, 33, 0, '#B5AD9D') + [0, 4.5, 9].map(d => R(x + d, -22, 3, 6, 0, '#B5AD9D')).join('')).join('') + P('M-6 16v-9a6 6 0 0 1 12 0v9Z', '#6B4A32')],
  ponte: ['ponte', R(-24, 3, 48, 15, 3, '#5EC3EC') + P('M-24 10Q0 -26 24 10L17 10Q0 -12 -17 10Z', '#B5835A', '#8A5A32', 2)],
  praca: ['praça', `<ellipse cy="10" rx="22" ry="9" fill="#C9C2B4"/><ellipse cy="8" rx="17" ry="6" fill="#5EC3EC"/>` + R(-3, -10, 6, 18, 2, '#B5AD9D') + P('M0 -11q-14 -10 -15 8M0 -11q14 -10 15 8M0 -11v-10', 'none', '#3FA9D8', 2.5)],
  farmacia: ['farmácia', casa('#F4F7FA', '#2E9E57', cruz(0, -1, 14, '#2E9E57') + porta())],
  cinema: ['cinema', casa('#C9B6E4', '#5B3F94', R(-13, -5, 26, 7, 2, '#FFE27A') + porta())],
  correios: ['correios', casa('#FFDFD6', '#C0392B', R(-10, -5, 20, 12, 1, '#fff', 'stroke="#C0392B" stroke-width="1.5"') + P('M-10 -5L0 3L10 -5', 'none', '#C0392B', 1.5))],
  casa: ['casa', casa('#FCE5B8', '#C4603F', porta() + jan(-13, -2) + jan(6, -2))],
  banco: ['banco', colunas('#E4ECF6') + C(0, -13, 5.5, '#F2B632') + T(0, -9.4, '€', { s: 10, w: 800, c: '#5B3A00' })],
  cafe: ['café', casa('#F6E3C5', '#6B4A32', R(-9, 0, 14, 10, 3, '#fff', 'stroke="#6B4A32" stroke-width="1.5"') + P('M5 2h3a3 3 0 0 1 0 6h-3', 'none', '#6B4A32', 1.5) + L(-12, 13, 8, 13, '#6B4A32', 1.5))],
  padaria: ['padaria', casa('#FFF0D2', '#C98A3D', `<ellipse cx="0" cy="4" rx="13" ry="6.5" fill="#D99A4E" stroke="#8A5A32" stroke-width="1.5"/>` + [-5, 0, 5].map(x => L(x - 1.5, 1, x + 1.5, 7, '#8A5A32', 1.5)).join(''))],
  livraria: ['livraria', casa('#F3E3F7', '#8E44AD', P('M0 0q-6 -4 -13 -2v12q7 -2 13 2q6 -4 13 -2v-12q-7 -2 -13 2Z', '#fff', '#5B3F94', 1.5) + L(0, 0, 0, 12, '#5B3F94', 1.5))],
  restaurante: ['restaurante', casa('#FCE8E4', '#B23A28', C(0, 4, 8, '#fff', 'stroke="#B23A28" stroke-width="1.5"') + L(-13, -3, -13, 12, '#555', 2) + L(13, -3, 13, 12, '#555', 2))],
  esquadra: ['esquadra', casa('#DCE8F7', '#2A4B8D', P('M0 -5L2.9 .9 9.5 1.6 4.6 5.8 6 12.2 0 8.9 -6 12.2 -4.6 5.8 -9.5 1.6 -2.9 .9Z', '#F2B632') + R(-3, -28, 6, 6, 2, '#2F6BFF'))],
  supermercado: ['supermercado', R(-22, -10, 44, 26, 2, '#E6F4EA') + R(-22, -17, 44, 9, 2, '#2E9E57') + P('M-12 -2h4l4 9h11l3 -7h-17', 'none', '#33415C', 2) + C(-2, 11.5, 2.2, '#33415C') + C(6, 11.5, 2.2, '#33415C')],
  hotel: ['hotel', R(-13, -24, 26, 40, 2, '#FFE3AC') + R(-15, -27, 30, 5, 2, '#D99A00') + [-18, -9, 0].map(y => jan(-9, y) + jan(2, y)).join('') + R(-4, 8, 8, 8, 1, '#6B4A32')],
  desporto: ['pavilhão desportivo', P('M-22 16v-14q22 -26 44 0v14Z', '#CFE3FF', '#2F6BFF', 2) + C(0, 4, 8, '#F08A4B', 'stroke="#8A3E12" stroke-width="1.3"') + P('M-8 4h16M0 -4v16M-5.5 -2q5 6 0 12M5.5 -2q-5 6 0 12', 'none', '#8A3E12', 1.3)],
};
/** Nomes dos sítios em inglês e em francês (com artigo). */
const SITIO_EN = { escola: 'school', igreja: 'church', mercado: 'market', parque: 'park', hospital: 'hospital', biblioteca: 'library', estacao: 'train station', museu: 'museum', camara: 'town hall', piscina: 'swimming pool', estadio: 'stadium', castelo: 'castle', ponte: 'bridge', praca: 'square', farmacia: "chemist's", cinema: 'cinema', correios: 'post office', casa: 'house', banco: 'bank', cafe: 'café', padaria: 'bakery', livraria: 'bookshop', restaurante: 'restaurant', esquadra: 'police station', supermercado: 'supermarket', hotel: 'hotel', desporto: 'sports centre' };
const SITIO_FR = { escola: 'l’école', igreja: 'l’église', mercado: 'le marché', parque: 'le parc', hospital: 'l’hôpital', biblioteca: 'la bibliothèque', estacao: 'la gare', museu: 'le musée', camara: 'la mairie', piscina: 'la piscine', estadio: 'le stade', castelo: 'le château', ponte: 'le pont', praca: 'la place', farmacia: 'la pharmacie', cinema: 'le cinéma', correios: 'la poste', casa: 'la maison', banco: 'la banque', cafe: 'le café', padaria: 'la boulangerie', livraria: 'la librairie', restaurante: 'le restaurant', esquadra: 'le commissariat', supermercado: 'le supermarché', hotel: 'l’hôtel', desporto: 'la salle de sport' };

// ——— placas: a mesma partição de app/labs/placas.js (cada sítio pertence à semente mais próxima; fronteiras aproximadas) ———
const PLACAS = [
  ['norteAmericana', 'Placa Norte-Americana', [-105, 48], [-100, 45, -100, 62, -150, 66, -45, 72, -62, 45, -42, 30, -40, 38, -90, 25, -170, 62, 150, 68, -40, 50, -60, 20]],
  ['euroasiatica', 'Placa Euroasiática', [70, 55], [10, 50, 60, 56, 100, 50, -14, 52, 30, 46, -22, 44.5, -13, 43, 105, 30, 90, 68, -5, 43, 130, 50, 18, 66, 75, 40, 118, 5]],
  ['africana', 'Placa Africana', [15, 5], [20, 5, 0, 22, 30, -20, -5, -10, 5, -35, -14, 30, 40, -34, -3, -28, -22, 31, -10, 30, 35, 8, 15, 31]],
  ['sulAmericana', 'Placa Sul-Americana', [-52, -18], [-60, -10, -65, -35, -45, -10, -28, -20, -30, -42, -60, 2, -30, 0, -52, -50]],
  ['nazca', 'Placa de Nazca', [-90, -22], [-90, -20, -90, -6, -94, -35, -82, -30]], ['cocos', 'Placa de Cocos', [-98, 8], [-96, 9]], ['caraibas', 'Placa das Caraíbas', [-75, 16], [-72, 15, -83, 15]],
  ['pacifico', 'Placa do Pacífico', [-145, 2], [-150, 0, -170, 30, -128, -35, -160, -45, 170, 10, 160, 32, -140, 28, -122, 10, -125, -12, 180, -20, 168, 45, -155, 48, -126, 34]],
  ['filipinas', 'Placa das Filipinas', [134, 18], [134, 18]], ['arabica', 'Placa Arábica', [48, 22], [48, 22]],
  ['indoAustraliana', 'Placa Indo-Australiana', [135, -20], [135, -25, 80, -18, 78, 20, 110, -40, 160, -33, 65, 2, 92, 2, 148, -12]],
  ['antartica', 'Placa Antártica', [80, -74], [0, -76, 90, -70, 180, -74, -90, -72, -120, -62, 62, -56, -20, -66, 140, -63, -75, -65]]];
const SETAS = [[-155, 5, 300], [-102, 45, 255], [-58, -14, 280], [20, 6, 45], [72, 55, 100], [132, -25, 12], [78, 20, 25], [62, -71, 40], [-92, -18, 80], [47, 23, 35], [-165, -30, 300]];
const VULCOES = [[-152, 60], [-122, 46], [-99, 19], [-91, 15], [-78, -1], [-71, -23], [-72, -40], [160, 56], [145, 43], [139, 35], [121, 14], [125, 1], [110, -7], [148, -5], [168, -16], [176, -38], [-19, 64], [-28, 38.5], [15, 37.7], [37, -3], [29, -1], [-155, 19.5], [-91, -.5]];
const SISMOS = [[-165, 54], [-135, 58], [-124, 40], [-116, 34], [-72, -33], [-75, -12], [-85, 11], [143, 39], [152, 47], [130, 30], [121, 24], [96, 4], [105, -8], [178, -20], [175, -42], [85, 28], [70, 35], [52, 33], [30, 40], [14, 42], [-12, 36], [-30, 40], [-13, 0], [-15, -30]];
let cacheFronteiras;
function fronteiras() {
  if (cacheFronteiras) return cacheFronteiras;
  const G = Math.PI / 180, v = (lon, lat) => [Math.cos(lat * G) * Math.cos(lon * G), Math.cos(lat * G) * Math.sin(lon * G), Math.sin(lat * G)];
  const sem = PLACAS.flatMap(([, , , p], i) => Array.from({ length: p.length / 2 }, (_, j) => [v(p[2 * j], p[2 * j + 1]), i]));
  const em = (lon, lat) => { const a = v(lon + 3 * Math.sin(lat * .21 + lon * .05), lat + 2.2 * Math.sin(lon * .17 - lat * .09)); let m = -2, q = 0; for (const [s, i] of sem) { const d = a[0] * s[0] + a[1] * s[1] + a[2] * s[2]; if (d > m) { m = d; q = i; } } return q; };
  const p = 1.5, nx = 240, ny = 120, id = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => em(-180 + i * p, 90 - j * p))); let d = '';
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = id[j][i], b = id[j][i + 1], c = id[j + 1][i + 1], e = id[j + 1][i], x = i * p, y = j * p, m = [];
    if (a !== b) m.push([x + p / 2, y]); if (b !== c) m.push([x + p, y + p / 2]); if (c !== e) m.push([x + p / 2, y + p]); if (e !== a) m.push([x, y + p / 2]);
    if (m.length === 2) d += `M${m[0]}L${m[1]}`; else for (const q of m) d += `M${q}L${x + p / 2},${y + p / 2}`;
  }
  return cacheFronteiras = d;
}

/** Curva suave que passa exatamente pelos pontos, sem inventar subidas entre eles. */
function suave(p) {
  const d = p.slice(1).map((b, i) => (b[1] - p[i][1]) / (b[0] - p[i][0])), t = p.map((_, i) => i === 0 ? d[0] : i === p.length - 1 ? d.at(-1) : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]));
  return p.slice(1).map((b, i) => { const a = p[i], h = (b[0] - a[0]) / 3; return `C${f1(a[0] + h)} ${f1(a[1] + t[i] * h)} ${f1(b[0] - h)} ${f1(b[1] - t[i + 1] * h)} ${f1(b[0])} ${f1(b[1])}`; }).join('');
}
const passoBom = x => { const b = 10 ** Math.floor(Math.log10(x)); return [1, 2, 2.5, 5, 10].map(k => k * b).find(v => v >= x); };
/** Regiões com partes já marcadas: chave: [lon, lat, nome, explicação, lado, é um sítio (leva ponto)]. */
const REGIOES = {
  grecia: { nomes: ['atenas', 'esparta', 'troia', 'mileto', 'creta', 'mar-egeu'], alt: 'Mapa da Grécia e da costa da Ásia Menor.', partes: {
    atenas: [23.73, 37.98, 'Atenas', 'Pólis da Ática, berço da democracia.', 'c', 1], esparta: [22.43, 37.07, 'Esparta', 'Pólis guerreira do Peloponeso.', 'b', 1],
    olimpia: [21.63, 37.64, 'Olímpia', 'Aqui se faziam os Jogos Olímpicos.', 'e', 1], corinto: [22.88, 37.91, 'Corinto', 'Pólis comercial, junto ao istmo.', 'c', 1],
    delfos: [22.5, 38.48, 'Delfos', 'Santuário de Apolo, com o oráculo.', 'c', 1], maratona: [23.96, 38.15, 'Maratona', 'Vitória sobre os Persas em 490 a.C.', 'd', 1],
    mileto: [27.28, 37.53, 'Mileto', 'Cidade grega da Ásia Menor, terra de Tales.', 'd', 1], troia: [26.24, 39.96, 'Troia', 'Cidade da guerra contada na Ilíada.', 'd', 1],
    'mar-egeu': [25.2, 38.7, 'Mar Egeu', 'Mar cheio de ilhas, entre a Grécia e a Ásia Menor.'], 'mar-jonico': [20.3, 37.1, 'Mar Jónico', 'Mar a oeste da Grécia.', 'b'],
    creta: [24.9, 35.25, 'Creta', 'A maior ilha grega.', 'c'], 'asia-menor': [28.7, 38.7, 'Ásia Menor', 'Atual Turquia: os gregos fundaram cidades na costa.'] } },
  'atlantico-1755': { nomes: ['epicentro', 'lisboa', 'lagos', 'cadis', 'marrocos'], alt: 'Mapa do sudoeste da Península Ibérica, de Marrocos e do oceano Atlântico.', partes: {
    epicentro: [-10.6, 36.2, 'zona provável do epicentro', 'No mar, a sudoeste do cabo de São Vicente.', 'b'], lisboa: [-9.14, 38.72, 'Lisboa', 'Destruída pelo sismo, pelo tsunami e pelo incêndio.', 'd', 1],
    lagos: [-8.67, 37.1, 'Lagos', 'Cidade algarvia muito atingida pelo tsunami.', 'c', 1], cadis: [-6.29, 36.53, 'Cádis', 'Cidade espanhola atingida pelo tsunami.', 'd', 1], marrocos: [-6.4, 33.6, 'Marrocos', 'O sismo e o tsunami também causaram estragos aqui.'] } },
};

const RELEVO = { montanha: 'montanha', colina: 'colina', planalto: 'planalto', planicie: 'planície', vale: 'vale', serra: 'serra' };

export default {
  /** Mapa do mundo ou de uma região. */
  mapa(v) {
    const { area = 'mundo', pontos, continentes, oceanos, linhas = [], grelha, destaque } = v, reg = REGIOES[area];
    const m = MAPAS[area] || MAPAS.mundo, mundo = m === MAPAS.mundo, w = m.w, topo = mundo ? 30 : 0, h = m.h + 2 * topo, partes = {};
    const em = (lon, lat) => { const [x, y] = projeta(m, lon, lat); return [x, y + topo]; };
    let c = carta(mundo ? 'mundo' : area, 0, topo, w, m.h, { cores: continentes, destaque, fronteiras: !mundo || !!destaque, dentro: k => (grelha ? quadricula(m, grelha, k) : '') + linhas.map(n => { const l = LINHAS[n]; if (!l) return ''; const d = 'M' + Array.from({ length: 73 }, (_, i) => projeta(m, ...(l[1] == null ? [0, -90 + i * 2.5] : [-180 + i * 5, l[1]])).map(f1).join(' ')).join('L'); return P(d, 'none', n === 'equador' || n === 'greenwich' ? '#D63B3B' : '#1F5D85', n2((n === 'equador' || n === 'greenwich' ? 2 : 1.4) / k), n === 'equador' || n === 'greenwich' ? '' : `stroke-dasharray="${n2(5 / k)} ${n2(4 / k)}"`); }).join('') }) + moldura(0, topo, w, m.h);
    for (const [k, [lon, lat, nome, d, lado]] of Object.entries(pontos || {})) { const [x, y] = em(lon, lat); c += marca(x, y); partes[k] = [x, y, nome || k, d || '', lado]; }
    if (reg) {
      // só as partes por omissão e as que o exercício pede, para não se atropelarem
      const pedidas = v.partes || [...reg.nomes, ...[v.nomes, v.letras, v.alvo].flatMap(x => (Array.isArray(x) || typeof x === 'string' ? x : Object.keys(x && x !== true ? x : {})))];
      for (const k of new Set(pedidas)) {
        const p = reg.partes[k]; if (!p) continue; const [lon, lat, nome, d, lado, sitio] = p, [x, y] = em(lon, lat);
        if (k === 'epicentro') c += C(x, y, 40, '#E5383B', 'fill-opacity=".14" stroke="#C0262C" stroke-width="2.5" stroke-dasharray="7 5"');
        if (sitio) c += marca(x, y);
        partes[k] = [x, y, nome, d, lado];
      }
    }
    if (continentes) for (const [k, [lon, lat, nome, lado]] of Object.entries(CONTS)) partes[k] ??= [...em(lon, lat), nome, '', lado];
    if (oceanos) for (const [k, [lon, lat, nome, lado]] of Object.entries(OCEANOS)) partes[k] ??= [...em(lon, lat), nome, '', lado];
    for (const n of linhas) { const l = LINHAS[n]; if (l) partes[l[0]] = l[1] == null ? [...em(0, mundo ? 82 : 50), l[2], l[3], mundo ? 'c' : 'd'] : [...em(mundo ? l[4] : -5, l[1]), l[2], l[3], mundo ? l[5] : undefined]; }
    return { w, h, max: 640, corpo: c, partes, nomes: reg && !v.partes ? reg.nomes : undefined, alt: reg?.alt || { mundo: 'Mapa do mundo.', europa: 'Mapa da Europa.', peninsula: 'Mapa da Península Ibérica.', mediterraneo: 'Mapa da região do Mediterrâneo.' }[area] || 'Mapa.' };
  },
  /** Ler e marcar latitude e longitude: quadrícula com os graus nas margens. */
  coordenadas({ pontos = {}, passo, area = 'mundo', limpo }) {
    const V = { mundo: [-180, 180, -90, 90, 20, 232], europa: [-20, 40, 30, 70, 10, 264], peninsula: [-10, 4, 36, 44, 2, 200], mediterraneo: [-10, 40, 30, 46, 10, 150] }, [a, b, s, n, p0, H] = V[area] || V.mundo;
    const p = passo || p0, nome = area === 'europa' ? 'europag' : area === 'peninsula' || area === 'mediterraneo' ? area : 'mundo', m = MAPAS[nome], x0 = 40, y0 = 8, W = 300, X = lon => x0 + (lon - a) / (b - a) * W, Y = lat => y0 + (n - lat) / (n - s) * H;
    const [ja, jb] = [projeta(m, a, n), projeta(m, b, s)];
    let c = carta(nome, x0, y0, W, H, { janela: [ja[0], ja[1], jb[0] - ja[0], jb[1] - ja[1]], terra: !limpo, fronteiras: nome !== 'mundo' });
    const lons = [], lats = []; for (let v = Math.ceil(a / p) * p; v <= b; v += p) lons.push(v); for (let v = Math.ceil(s / p) * p; v <= n; v += p) lats.push(v);
    // os rótulos alternam em duas linhas quando os meridianos estão juntos
    const gx = W * p / (b - a), gy = H * p / (n - s), cadaX = Math.max(1, Math.ceil(20 / gx)), filas = gx * cadaX < 40 ? 2 : 1, cadaY = Math.max(1, Math.ceil(16 / gy));
    for (const v of lons) { const z = v === 0; c += L(X(v), y0, X(v), y0 + H, z ? '#C0392B' : '#3F6C8C', z ? 2 : 1, z ? '' : 'opacity=".45"'); const i = Math.round(v / p); if (i % cadaX) continue; const fila = filas > 1 && Math.abs(i / cadaX) % 2 ? 1 : 0; if (fila) c += L(X(v), y0 + H + 2, X(v), y0 + H + 18, '#3F6C8C', 1, 'opacity=".6"'); c += T(X(v), y0 + H + 17 + fila * 17, graus(v, 'E', 'W'), { s: 13 }); }
    for (const v of lats) { const z = v === 0; c += L(x0, Y(v), x0 + W, Y(v), z ? '#C0392B' : '#3F6C8C', z ? 2 : 1, z ? '' : 'opacity=".45"'); if (Math.round(v / p) % cadaY === 0) c += T(x0 - 4, Math.min(Y(v) + 4.5, y0 + H), graus(v, 'N', 'S'), { a: 'end', s: 13 }); }
    c += moldura(x0, y0, W, H); const partes = {};
    for (const [k, [lat, lon, rot, d]] of Object.entries(pontos)) { const x = X(lon), y = Y(lat), coord = `${graus(lat, 'N', 'S')}, ${graus(lon, 'E', 'W')}`; c += marca(x, y, 5.5); partes[k] = [x, y, rot || coord, d || '']; }
    return { w: 360, h: y0 + H + 24 + (filas > 1 ? 17 : 0), max: 640, corpo: c, partes, alt: `Mapa com meridianos e paralelos de ${p} em ${p} graus e pontos marcados.` };
  },
  /** Rosa dos ventos com 4, 8 ou 16 rumos. */
  /** Fora da teoria, um N marca o norte (a não ser que seja isso que se pergunta: alvo, letra ou lugar no norte, ou semN: true). */
  rosa(v, op) {
    const { n = 8, semN } = v, r = rotuladas(v, op), comN = !semN && !!op && (op.toca || r !== true && !r.includes('norte'));
    const w = n > 8 ? 360 : 380, h = n > 8 ? 330 : 320, cx = w / 2, cy = h / 2, partes = {};
    const RUMOS = [['norte', 'Norte'], ['nornordeste', 'Nor-nordeste'], ['nordeste', 'Nordeste'], ['estenordeste', 'És-nordeste'], ['este', 'Este'], ['estesudeste', 'És-sudeste'], ['sudeste', 'Sudeste'], ['susudeste', 'Su-sudeste'], ['sul', 'Sul'], ['susudoeste', 'Su-sudoeste'], ['sudoeste', 'Sudoeste'], ['oestesudoeste', 'Oés-sudoeste'], ['oeste', 'Oeste'], ['oestenoroeste', 'Oés-noroeste'], ['noroeste', 'Noroeste'], ['nornoroeste', 'Nor-noroeste']];
    let c = C(cx, cy, 70, 'none', 'stroke="var(--vg)" stroke-width="2"') + C(cx, cy, 52, clara(0, 10));
    const R16 = n >= 16, R1 = 100, R0 = R16 ? 106 : 122;
    if (R16) c = C(cx, cy, R1, 'none', 'stroke="var(--vg)" stroke-width="2"') + c;
    const bico = (g, r, meia, a, b) => { const p = pol(cx, cy, r, g), e = pol(cx, cy, meia, g + 45), d = pol(cx, cy, meia, g - 45); return P(`M${cx} ${cy}L${f1(e[0])} ${f1(e[1])}L${f1(p[0])} ${f1(p[1])}Z`, a, '#33415C', 1.5) + P(`M${cx} ${cy}L${f1(d[0])} ${f1(d[1])}L${f1(p[0])} ${f1(p[1])}Z`, b, '#33415C', 1.5); };
    if (n >= 16) for (let i = 0; i < 8; i++) c += L(cx, cy, ...pol(cx, cy, R1, 67.5 - i * 45), '#8C9AB5', 1.5) + C(...pol(cx, cy, R1, 67.5 - i * 45), 3, '#8C9AB5') + bico(67.5 - i * 45, 66, 12, '#C9D3E3', '#fff');
    if (n >= 8) for (let i = 0; i < 4; i++) c += bico(45 - i * 90, R16 ? 84 : 98, 20, '#F2A93B', '#FFE3AC');
    for (let i = 0; i < 4; i++) c += bico(90 - i * 90, R0, 25, i ? '#33415C' : '#D63B3B', i ? '#E8EDF5' : '#FFD9D6');
    c += C(cx, cy, 9, '#fff', 'stroke="#33415C" stroke-width="2"') + C(cx, cy, 3, '#33415C') + (comN ? T(cx, cy - R0 - 16, 'N', { s: 20, w: 900, c: '#C22F2F' }) : '');
    const cada = n >= 16 ? 1 : n >= 8 ? 2 : 4, SIGLAS = 'N NNE NE ENE E ESE SE SSE S SSW SW WSW W WNW NW NNW'.split(' ');
    for (let i = 0; i < 16; i += cada) { const g = 90 - i * 22.5, r = i % 4 === 0 ? R0 : R16 ? R1 : 98, [x, y] = pol(cx, cy, r, g); partes[RUMOS[i][0]] = [x, y, R16 ? SIGLAS[i] : RUMOS[i][1], R16 ? RUMOS[i][1] + '.' : '', i === 0 ? 'c' : i === 8 ? 'b' : i < 8 ? 'd' : 'e']; }
    return { w, h, max: 520, corpo: c, partes, alt: `Rosa dos ventos com ${n} rumos; o bico vermelho aponta para cima.` };
  },
  /** Planta de uma vila: ruas em quadrícula, sítios em [linha, coluna] a contar de cima e da esquerda (desde 0). ruas: {0: 'Green Street'} dá nome à rua por baixo da linha 0. */
  vila(v, op) {
    const { l = 3, c = 3, sitios = {}, de, caminho, rosa, ruas = {}, lg } = v, fila = l === 1 && c > 3;
    // numa fila: com 2 sítios afastam-se mais; com 4 ou mais há espaço em cima para metade dos nomes
    const w = 360, t = l === 1 && c === 2 ? 160 : Math.min(112, Math.floor(340 / c)), x0 = (w - c * t) / 2, y0 = (rosa ? 62 : 10) + (fila && rotulada(v, op) ? 36 : 0), at = t + 24, desce = i => Object.keys(ruas).filter(r => +r < i).length * 18, H = l * at + desce(l), h = y0 + H + 14, q = t - 14, k = Math.min(1.3, q / 58), partes = {}, nomes = lg === 'en' ? SITIO_EN : lg === 'fr' ? SITIO_FR : {};
    const em = ([i, j]) => [x0 + (j + .5) * t, y0 + i * at + desce(i) + t / 2];
    let s = R(x0, y0, c * t, H, 12, '#C9CED6');
    for (let i = 0; i < l; i++) for (let j = 0; j < c; j++) { const [x, y] = em([i, j]), cheio = Object.values(sitios).some(p => p[0] === i && p[1] === j); s += R(x - q / 2, y - q / 2, q, q + 24, 9, cheio ? '#F1F6E6' : '#DCEBC8'); if (!cheio) s += `<g transform="translate(${f1(x)} ${f1(y)}) scale(${n2(k)})">${arv(-11, 0, 8)}${arv(10, -8, 6)}${arv(9, 11, 5)}</g>`; }
    for (let i = 1; i < l; i++) { const y = y0 + i * at + desce(i - 1) + (ruas[i - 1] ? 9 : 0); s += ruas[i - 1] ? T(w / 2, y + 5, ruas[i - 1], { s: 14, w: 700, c: '#33415C' }) + L(x0 + 8, y, w / 2 - ruas[i - 1].length * 4.4 - 10, y, '#fff', 2, 'stroke-dasharray="6 6"') + L(w / 2 + ruas[i - 1].length * 4.4 + 10, y, x0 + c * t - 8, y, '#fff', 2, 'stroke-dasharray="6 6"') : L(x0 + 8, y, x0 + c * t - 8, y, '#fff', 2, 'stroke-dasharray="6 6"'); }
    for (let j = 1; j < c; j++) for (let i = 0; i < l; i++) { const y = em([i, 0])[1] - t / 2; s += L(x0 + j * t, y + 8, x0 + j * t, y + at - 8, '#fff', 2, 'stroke-dasharray="6 6"'); }
    if (caminho?.length > 1) { const p = caminho.map(em), a = p.at(-2), b = p.at(-1), u = [b[0] - a[0], b[1] - a[1]], d = Math.hypot(...u) || 1, fim = [b[0] - u[0] / d * q * .42, b[1] - u[1] / d * q * .42]; s += P('M' + p.slice(0, -1).map(x => x.map(f1).join(' ')).join('L'), 'none', '#E5383B', 4, 'stroke-dasharray="2 8"') + seta(a[0], a[1], fim[0], fim[1], '#E5383B', 4, 0, 'stroke-dasharray="2 8"'); }
    for (const [n, p] of Object.entries(sitios)) { const [x, y] = em(p), e = SITIOS[n] || SITIOS.casa; if (n === de) s += R(x - q / 2, y - q / 2, q, q + 24, 9, 'none', 'stroke="#E5383B" stroke-width="3.5"'); s += `<g transform="translate(${f1(x)} ${f1(y + 3 * k)}) scale(${n2(k)})">${e[1]}</g>`; const alto = fila && p[1] % 2; partes[n] = [x, y + (alto ? -q * .5 : q * .44), nomes[n] || SITIOS[n]?.[0] || n, '', alto ? 'c' : 'b']; }
    if (rosa) s += C(w - 34, 32, 24, clara(0, 12)) + P(`M${w - 34} 22l7 22-7-5-7 5Z`, '#D63B3B') + T(w - 34, 20, 'N', { s: 14, w: 800 });
    return { w, h, max: 520, corpo: s, partes, largo: fila ? 45 : Math.floor(100 * t / w) - 1, alt: 'Planta de uma vila com ruas em quadrícula e vários edifícios.' };
  },
  /** Perfil topográfico: pontos [km, altitude em m]; marcas {chave: [km, nome, explicação]}. */
  perfil({ pontos, marcas = {}, u = 'km' }) {
    const w = 380, h = 250, x0 = 50, x1 = 366, y0 = 40, y1 = 206, ds = pontos.map(p => p[0]), alt = pontos.map(p => p[1]), a = Math.min(...ds), b = Math.max(...ds);
    const passo = passoBom((Math.max(...alt) - Math.min(0, ...alt) || 100) / 4), baixo = Math.floor(Math.min(0, ...alt) / passo) * passo, alto = Math.ceil(Math.max(...alt) / passo) * passo || passo, px = passoBom((b - a) / 5);
    const X = d => x0 + (d - a) / (b - a) * (x1 - x0), Y = v => y1 - (v - baixo) / (alto - baixo) * (y1 - y0);
    let c = '';
    for (let v = baixo; v <= alto + 1e-6; v += passo) c += L(x0, Y(v), x1, Y(v), 'var(--vg)', 1.5) + T(x0 - 6, Y(v) + 4.5, String(Math.round(v)), { a: 'end', s: 13 });
    for (let d = Math.ceil(a / px) * px; d <= b + 1e-6; d += px) c += L(X(d), y1, X(d), y1 + 5, 'var(--vt)', 1.5) + T(X(d), y1 + 19, String(n2(d)), { s: 13 });
    const pts = pontos.map(([d, v]) => [X(d), Y(v)]), curva = `M${f1(pts[0][0])} ${f1(pts[0][1])}` + suave(pts);
    c += P(curva + `L${x1} ${y1}L${x0} ${y1}Z`, '#D9C08F') + P(curva, 'none', '#5B8C3E', 4) + L(x0, y1, x1, y1) + L(x0, y0 - 8, x0, y1) + T(x0 - 6, y0 - 20, 'altitude (m)', { a: 'middle', s: 13, x: ' dx="28"' }) + T((x0 + x1) / 2, h - 6, `distância (${u})`, { s: 13 });
    const altura = d => { const i = Math.max(1, pontos.findIndex(p => p[0] >= d)), [p, q] = [pontos[i - 1], pontos[i]]; return p[1] + (q[1] - p[1]) * (d - p[0]) / (q[0] - p[0]); };
    const partes = {}; for (const [k, [d, nome, ex]] of Object.entries(marcas)) { const i = pontos.findIndex(p => p[0] === d), v = i >= 0 ? pontos[i][1] : altura(d); c += marca(X(d), Y(v), 4.5); partes[k] = [X(d), Y(v), nome || RELEVO[k] || k, ex || '', 'c']; }
    return { w, h, max: 600, corpo: c, partes, alt: 'Perfil topográfico: altitude em metros ao longo da distância.' };
  },
  /** Mapa de curvas de nível de uma colina, de um vale ou de uma serra. eq é a equidistância em metros. */
  curvas({ forma = 'colina', eq = 100 }) {
    const w = 360, h = 270; let c = R(10, 10, 340, 250, 14, '#F6F1DF'), partes;
    const rot = (x, y, v) => R(x - String(v).length * 4 - 3, y - 8, String(v).length * 8 + 6, 16, 5, '#F6F1DF') + T(x, y + 4.5, String(v), { s: 13 });
    const anel = (cx, cy, rx, ry, f) => 'M' + Array.from({ length: 73 }, (_, i) => { const a = i * Math.PI / 36, q = 1 + f * (.07 * Math.sin(3 * a + 1) + .04 * Math.sin(5 * a)); return `${f1(cx + rx * q * Math.cos(a))} ${f1(cy - ry * q * Math.sin(a))}`; }).join('L') + 'Z';
    const linha = d => P(d, 'none', '#9A6B35', 2);
    if (forma === 'vale') {
      const xr = 165, yi = (i, x) => { const g = x < xr ? 27 : 27 + 22 * Math.min(1, (x - xr) / 80); return 150 + (1.6 - i) * g - 48 * Math.exp(-Math.abs(x - xr) / 38) + (i ? 0 : 0); };
      c += P(`M${xr} 24Q${xr - 9} 90 ${xr + 3} 140T${xr - 4} 252`, 'none', '#3D9BE0', 5);
      for (let i = 0; i < 4; i++) { c += linha('M' + Array.from({ length: 81 }, (_, j) => { const x = 22 + j * 4; return `${x} ${f1(yi(i, x))}`; }).join('L')) + rot(312, yi(i, 312), (i + 1) * eq); }
      partes = { vale: [xr, 215, 'vale', 'As curvas formam um V que aponta para as zonas mais altas; a água corre no fundo.', 'd'], ingreme: [70, (yi(1, 70) + yi(2, 70)) / 2, 'encosta íngreme', 'Curvas muito juntas: declive forte.', 'e'], suave: [270, (yi(1, 270) + yi(2, 270)) / 2, 'encosta suave', 'Curvas afastadas: declive fraco.', 'd'] };
    } else {
      const serra = forma === 'serra', N = serra ? 4 : 5, fora = serra ? [180, 135, 158, 100] : [185, 135, 155, 112], dentro = serra ? [140, 130, 68, 26] : [130, 126, 22, 18];
      const q = (i, j) => fora[j] + (dentro[j] - fora[j]) * i / (N - 1);
      for (let i = 0; i < N; i++) c += linha(anel(q(i, 0), q(i, 1), q(i, 2), q(i, 3), 1 - i / N * .5));
      for (let i = 0; i < N; i++) { const a = -Math.PI / 2 + .5, f = 1 - i / N * .5, k = 1 + f * (.07 * Math.sin(3 * a + 1) + .04 * Math.sin(5 * a)); c += rot(q(i, 0) + q(i, 2) * k * Math.cos(a), q(i, 1) - q(i, 3) * k * Math.sin(a), (i + 1) * eq); }
      const cume = serra ? [[112, 130], [170, 130]] : [[130, 126]]; for (const [x, y] of cume) c += P(`M${x} ${y - 7}l7 12h-14Z`, '#5B3A1A');
      partes = { cume: [cume[0][0], cume[0][1], 'cume', 'O ponto mais alto.', 'c'], ingreme: [(fora[0] - fora[2] + dentro[0] - dentro[2]) / 2, 130, 'encosta íngreme', 'Curvas muito juntas: declive forte.', 'e'], suave: [(fora[0] + fora[2] + dentro[0] + dentro[2]) / 2, 130, 'encosta suave', 'Curvas afastadas: declive fraco.', 'd'] };
    }
    return { w, h, max: 520, corpo: c, partes, alt: 'Mapa de curvas de nível com as altitudes escritas em metros.' };
  },
  /** Mapa das placas tectónicas (fronteiras aproximadas). */
  placas({ setas, vulcoes, sismos, pequenas }) {
    const m = MAPAS.mundo, w = 360, y0 = 34, h = 272, partes = {};
    let c = carta('mundo', 0, y0, w, 180, { dentro: k => P(fronteiras(), 'none', '#C0262C', n2(1.8 / k)) }) + moldura(0, y0, w, 180);
    const em = (lon, lat) => { const [x, y] = projeta(m, lon, lat); return [x, y + y0]; };
    if (sismos) for (const p of SISMOS) { const [x, y] = em(...p); c += C(x, y, 3.2, '#fff', 'stroke="#3B2F8F" stroke-width="1.8"'); }
    if (vulcoes) for (const p of VULCOES) { const [x, y] = em(...p); c += P(`M${f1(x)} ${f1(y - 4.5)}l4.5 8h-9Z`, '#E8590C', '#fff', 1); }
    if (setas) for (const [lon, lat, g] of SETAS) { const [x, y] = em(lon, lat), dx = 10 * Math.sin(g * Math.PI / 180), dy = -10 * Math.cos(g * Math.PI / 180); c += seta(x - dx, y - dy, x + dx, y + dy, '#1F2A44', 2.5); }
    for (const [k, nome, [lon, lat]] of PLACAS) if (pequenas || !['cocos', 'caraibas', 'filipinas', 'arabica'].includes(k)) partes[k] = [...em(lon, lat + (setas ? 9 : 0)), nome.replace('Placa ', ''), nome + '.', ({ nazca: 'b', sulAmericana: 'd', africana: 'd', pacifico: 'c', antartica: 'b', indoAustraliana: 'b' })[k]];
    if (vulcoes || sismos) partes.cinturaFogo = [...em(147, 42), 'Cintura de Fogo do Pacífico', 'À volta do Pacífico há muitos vulcões e sismos.'];
    partes.dorsal = [...em(-17, -32), 'Dorsal Médio-Atlântica', 'Limite divergente no meio do Atlântico.', 'b'];
    const leg = [vulcoes && [P('M0 -4.5l4.5 8h-9Z', '#E8590C'), 'vulcões'], sismos && [C(0, 0, 3.5, '#fff', 'stroke="#3B2F8F" stroke-width="1.8"'), 'sismos']].filter(Boolean);
    c += leg.map(([s, t], i) => `<g transform="translate(${110 + i * 100} ${y0 + 194})">${s}</g>` + T(120 + i * 100, y0 + 199, t, { a: 'start', s: 13 })).join('');
    return { w, h: leg.length ? h : h - 20, max: 660, corpo: c, partes, alt: 'Mapa do mundo com os limites das placas tectónicas.' };
  },
  /** Camadas da Terra à escala das profundidades. modelo: 'quimico', 'fisico' ou 'ambos'. */
  estrutura({ modelo = 'ambos' }, op) {
    const w = 400, h = 440, y0 = 22, H = 400, Y = km => y0 + km / 6371 * H, partes = {}, lc = modelo === 'ambos' ? 56 : 76; let c = '';
    const Q = [['crosta', 0, 50, '#8A5A3B', 'crosta', 'Camada fina de rochas: granito nos continentes, basalto nos oceanos.'], ['manto', 50, 2900, '#E8833A', 'manto', 'Rochas ricas em ferro e magnésio.'], ['nucleo', 2900, 6371, '#F5C84B', 'núcleo', 'Sobretudo ferro e níquel.']];
    const F = [['litosfera', 0, 100, '#8A5A3B', 'litosfera', 'Sólida e rígida: a crosta e o topo do manto.'], ['astenosfera', 100, 350, '#D9482B', 'astenosfera', 'Quase toda sólida, mas deforma-se lentamente.'], ['mesosfera', 350, 2900, '#E8833A', 'mesosfera', 'Por baixo da astenosfera: sólida e mais rígida do que ela.'], ['nucleoExterno', 2900, 5150, '#F5B32F', 'núcleo externo', 'Líquido.'], ['nucleoInterno', 5150, 6371, '#FBE07A', 'núcleo interno', 'Sólido.']];
    const coluna = (lista, x, lado) => { for (const [i, [k, a, b, cor, nome, d]] of lista.entries()) { const ya = Y(a), yb = Math.max(Y(b), ya + 4); c += R(x, ya, lc, yb - ya, 0, cor) + L(x, yb, x + lc, yb, '#fff', 1.5); const longe = op?.toca && i % 2; /* as camadas finas ficam coladas: a tocar, os pontos vão alternando de lado */ partes[k] = [(lado === 'e') !== !!longe ? x + 14 : x + lc - 14, (ya + yb) / 2, nome, d, lado]; } c += R(x, y0, lc, H, 4, 'none', 'stroke="#5B3A1A" stroke-width="1.5"'); };
    const marcas = (lista, x, dir) => { for (const [km, dy] of lista) { const y = Y(km), ty = y + dy, a = dir ? 'start' : 'end'; c += P(`M${x} ${f1(y)}h${dir ? 4 : -4}L${x + (dir ? 12 : -12)} ${f1(ty)}`, 'none', 'var(--v2)', 1.2) + T(x + (dir ? 15 : -15), ty + 4.5, `${km} km`, { a, s: 13 }); } };
    const q = modelo !== 'fisico', f = modelo !== 'quimico', dois = q && f, xq = dois ? 106 : 162, xf = dois ? 232 : 162;
    if (q) { coluna(Q, xq, dois ? 'e' : 'e'); partes.moho = [op?.toca ? xq + lc - 12 : xq + 8, Y(50) + 1, 'Mohorovičić', 'A descontinuidade de Mohorovičić (Moho) separa a crosta do manto.', 'e']; partes.gutenberg = [xq + 8, Y(2900), 'Gutenberg', 'A descontinuidade de Gutenberg, a cerca de 2900 km, separa o manto do núcleo.', 'e']; }
    if (f) coluna(F, xf, 'd');
    if (dois) { marcas([[0, 0], [2900, 0], [6371, 0]], xq + lc, true); marcas([[100, 4], [350, 14], [5150, 0]], xf, false); c += T(xq + lc / 2, 14, 'químico', { s: 14, w: 800 }) + T(xf + lc / 2, 14, 'físico', { s: 14, w: 800 }); }
    else if (q) marcas([[0, 0], [2900, 0], [6371, 0]], xq + lc, true); else marcas([[0, 0], [100, 4], [350, 14], [2900, 0], [5150, 0], [6371, 0]], xf, false);
    return { w, h, max: 460, corpo: c, partes, alt: 'Coluna das camadas da Terra, da superfície ao centro, com as profundidades em quilómetros.' };
  },
  /** Sismograma: p, s e l são os segundos a que chegam as ondas P, S e superficiais. */
  sismograma({ p = 20, s = 55, l = 90 }) {
    const w = 390, h = 260, x0 = 16, x1 = 376, ym = 140, fim = Math.ceil((l + Math.max(40, l * .4)) / 10) * 10, X = t => x0 + t / fim * (x1 - x0), passo = passoBom(fim / 7);
    let c = ''; for (let t = 0; t <= fim; t += passo) c += L(X(t), 64, X(t), 216, 'var(--vg)', 1.5) + T(X(t), 233, String(n2(t)), { s: 13 });
    const amp = t => t < p ? 1 : t < s ? 4 + 13 * Math.exp(-(t - p) / ((s - p) * .7)) : t < l ? 12 + 22 * Math.exp(-(t - s) / ((l - s) * .7)) : 66 * Math.min(1, .45 + (t - l) / 8) * Math.exp(-Math.max(0, t - l - 8) / ((fim - l) * .5));
    let d = `M${x0} ${ym}`; for (let x = x0 + 1.6, i = 0; x <= x1; x += 1.6, i++) { const t = (x - x0) / (x1 - x0) * fim, q = .55 + .45 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .43)); d += `L${f1(x)} ${f1(ym + (i % 2 ? 1 : -1) * amp(t) * q)}`; }
    c += P(d, 'none', '#1F2A44', 1.6) + L(x0, 216, x1, 216) + T((x0 + x1) / 2, 253, 'tempo (s)', { s: 13 });
    for (const t of [p, s, l]) c += L(X(t), 46, X(t), 216, '#D63B3B', 2, 'stroke-dasharray="4 4"');
    const xa = X(l + 14); const partes = { p: [X(p), 46, 'ondas P', 'Primárias: as mais rápidas, chegam primeiro.', 'c'], s: [X(s), 46, 'ondas S', 'Secundárias: chegam depois das P.', 'c'], l: [X(l), 46, 'superficiais', 'Chegam por último e costumam ter maior amplitude.', 'c'], amplitude: [xa, ym - 40, 'amplitude', 'O tamanho da oscilação.', 'd'] };
    return { w, h, max: 640, corpo: c, partes, alt: 'Sismograma: oscilações ao longo do tempo, com três chegadas de ondas marcadas.' };
  },
  /** Escala de intensidade (Macrossísmica Europeia, I a XII): o que se vê em alguns graus. */
  escalas({ graus: g = [2, 5, 8, 11] }) {
    const ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'], w = 360, lin = Math.ceil(g.length / 2), h = lin * 150 + 6, partes = {}; let c = '';
    const DIZ = n => n <= 1 ? 'Não é sentido; só os aparelhos registam.' : n <= 3 ? 'Sentido por poucas pessoas, sobretudo paradas em casa.' : n <= 5 ? 'Sentido por muitos: os candeeiros baloiçam e caem objetos.' : n <= 7 ? 'Assusta: abrem-se fendas nas paredes e caem chaminés.' : n <= 9 ? 'Muitos edifícios ficam com danos graves; alguns caem em parte.' : 'A maior parte das construções é destruída.';
    g.forEach((n, i) => {
      const x = 6 + (i % 2) * 176, y = 4 + Math.floor(i / 2) * 150, f = n <= 1 ? 0 : n <= 3 ? 1 : n <= 5 ? 2 : n <= 7 ? 3 : n <= 9 ? 4 : 5, ch = y + 128;
      let s = R(x, y, 172, 144, 12, clara(f > 3 ? 4 : f > 1 ? 2 : 0, 12)) + T(x + 22, y + 24, ROM[n - 1], { s: 18, w: 800 });
      const hx = x + 86, parede = '#FCE5B8', tel = '#C4603F';
      if (f < 5) {
        const tombo = f === 4;
        s += R(hx - 42, ch - 62, tombo ? 52 : 84, 62, 1, parede) + (tombo ? P(`M${hx + 10} ${ch - 62}l8 14-6 10 10 12-2 26h-10Z`, parede) + P(`M${hx - 50} ${ch - 60}L${hx - 8} ${ch - 96}L${hx + 24} ${ch - 56}L${hx + 12} ${ch - 58}Z`, tel) : P(`M${hx - 50} ${ch - 60}L${hx} ${ch - 96}L${hx + 50} ${ch - 60}Z`, tel));
        s += R(hx - 32, ch - 50, 22, 20, 2, '#BFE3F7') + R(hx - 2, ch - 34, 16, 34, 2, '#8A5A32');
        if (f < 3) s += R(hx + 20, ch - 88, 10, 18, 1, '#A8553A');
        if (f === 1) s += P(`M${hx - 60} ${ch - 40}q-6 8 0 16M${hx + 56} ${ch - 40}q6 8 0 16`, 'none', 'var(--v2)', 2.5);
        if (f === 2) s += L(hx + 25, ch - 58, hx + 34, ch - 40, '#555', 2) + C(hx + 36, ch - 36, 6, '#FFC93C') + P(`M${hx + 22} ${ch - 28}q10 8 22 2M${hx - 62} ${ch - 50}q-7 10 0 20M${hx - 68} ${ch - 56}q-12 16 0 32`, 'none', 'var(--v2)', 2.5) + R(hx + 58, ch - 14, 8, 14, 2, '#5EA3D6', `transform="rotate(70 ${hx + 62} ${ch - 7})"`);
        if (f >= 3) s += P(`M${hx + 24} ${ch - 58}l-8 12 9 8-7 14 6 10M${hx - 38} ${ch - 26}l10 6-4 9 8 11`, 'none', '#3A2A1C', f > 3 ? 3.5 : 2.2) + R(hx + 52, ch - 14, 9, 14, 1, '#A8553A', `transform="rotate(35 ${hx + 56} ${ch - 7})"`) + R(hx + 62, ch - 6, 11, 6, 1, '#A8553A');
        if (tombo) s += [[18, 8], [30, 6], [42, 10], [24, 18]].map(([a, t]) => R(hx + a, ch - t - (a === 24 ? 0 : 0), 12, 8, 1, '#D8B887', `transform="rotate(${a * 3} ${hx + a + 6} ${ch - t + 4})"`)).join('');
      } else s += P(`M${hx - 52} ${ch}L${hx - 34} ${ch - 28}L${hx - 18} ${ch - 14}L${hx} ${ch - 40}L${hx + 20} ${ch - 16}L${hx + 34} ${ch - 26}L${hx + 54} ${ch}Z`, '#D8B887', '#8A6A45', 2) + P(`M${hx - 40} ${ch - 16}l26 -26 14 12Z`, tel) + R(hx - 58, ch - 48, 12, 48, 1, parede) + R(hx + 30, ch - 14, 22, 8, 1, '#8A5A32', `transform="rotate(-24 ${hx + 40} ${ch - 10})"`) + R(hx + 46, ch - 34, 9, 20, 1, '#A8553A', `transform="rotate(30 ${hx + 50} ${ch - 24})"`);
      s += f >= 4 ? P(`M${x + 8} ${ch}h50l6 9 8 -7 6 10 8 -12h${164 - 78}`, 'none', '#5B3A1A', 3) : L(x + 8, ch, x + 164, ch, '#5B3A1A', 3);
      c += s; partes['g' + n] = [x + 140, y + 20, 'grau ' + ROM[n - 1], DIZ(n), 'c'];
    });
    return { w, h, max: 560, corpo: c, partes, alt: 'Desenhos do que acontece em vários graus da escala de intensidade sísmica.' };
  },
  /** Ciclo das rochas. Os processos são as partes; esconde: chaves de materiais a trocar por «?». */
  cicloRochas({ esconde = [] }) {
    const w = 380, h = 380, cx = 190, cy = 190, r = 134, N = [['magma', 'magma', '#F26A3D'], ['magmaticas', 'rochas magmáticas', '#C9BBB4'], ['sedimentos', 'sedimentos', '#F1D58E'], ['sedimentares', 'rochas sedimentares', '#E0B978'], ['metamorficas', 'rochas metamórficas', '#B9C4DA']], partes = {}; let c = '';
    const E = [['arrefecimento', 'arrefecimento', 'O magma arrefece e solidifica.'], ['erosao', 'erosão', 'A rocha altera-se, solta grãos e eles são transportados.'], ['sedimentacao', 'compactação', 'Os sedimentos depositam-se, compactam-se e ligam-se.'], ['metamorfismo', 'metamorfismo', 'A rocha transforma-se no estado sólido, com calor e pressão.'], ['fusao', 'fusão', 'A rocha funde e volta a ser magma.']];
    E.forEach(([k, nome, d], i) => { const a = 90 - i * 72, a1 = a - (i === 0 ? 24 : 21), a2 = a - 72 + (i === 4 ? 24 : 21), p = pol(cx, cy, r, a1), q = pol(cx, cy, r, a2), dentro = i === 1 || i === 3, [mx, my] = pol(cx, cy, r + (dentro ? -7 : 19), a - 36); c += seta(p[0], p[1], q[0], q[1], '#56637A', 4, -16); partes[k] = [mx, my, nome, d, 'debde'[i]]; });
    N.forEach(([k, nome, cor], i) => { const [x, y] = pol(cx, cy, r, 90 - i * 72); c += R(x - 52, y - 26, 104, 52, 14, cor, 'stroke="#fff" stroke-width="3"') + TT(x, y, esconde.includes(k) ? '?' : nome, 12, { s: 14, w: 700, c: '#1F2A44' }); });
    return { w, h, max: 520, corpo: c, partes, alt: 'Ciclo das rochas: materiais ligados por setas em círculo.' };
  },
  /** Bacia hidrográfica vista de cima, da serra ao mar. */
  bacia() {
    const w = 360, h = 330, LADOS = 'M152 290C140 272 120 250 86 226C40 196 30 150 48 104C66 56 122 30 180 22C240 14 312 52 318 110C328 170 280 200 240 248C224 270 214 282 208 290', B = LADOS + 'Z';
    let c = R(8, 8, 344, 314, 16, '#EEF4DC') + P(B, '#D8EBC0') + P('M8 290Q90 280 152 290Q180 296 208 290Q280 280 352 292V306a16 16 0 0 1-16 16H24a16 16 0 0 1-16-16Z', '#9FD6F2') + P(LADOS, 'none', '#8A5A32', 3, 'stroke-dasharray="9 6"');
    for (const [x, y, s] of [[150, 36, 1], [205, 34, .8], [78, 70, .9], [290, 78, 1], [42, 170, .7], [312, 178, .8]]) c += P(`M${x - 18 * s} ${y + 14 * s}L${x} ${y - 12 * s}L${x + 18 * s} ${y + 14 * s}Z`, '#B9A284') + P(`M${x - 6 * s} ${y - 3 * s}L${x} ${y - 12 * s}L${x + 6 * s} ${y - 3 * s}Z`, '#fff');
    const rio = (d, e) => P(d, 'none', '#2F8FD8', e);
    c += rio('M180 56C160 90 204 112 186 146S160 200 182 232S176 272 180 294', 7) + rio('M84 110C110 124 118 156 143 160S160 182 171 204', 4) + rio('M282 116C262 132 246 134 232 154S204 184 179 226', 4) + rio('M82 178C104 176 122 176 143 160', 2.5) + rio('M284 186C262 182 248 170 232 154', 2.5) + C(180, 56, 4.5, '#2F8FD8');
    const partes = { nascente: [180, 56, 'nascente', 'Onde o rio começa.', 'd'], principal: [192, 128, 'rio principal', 'Recebe os afluentes e vai até à foz.', 'd'], afluente: [116, 147, 'afluente', 'Rio que desagua no rio principal.', 'e'], subafluente: [108, 176, 'subafluente', 'Rio que desagua num afluente.', 'b'], cumeada: [317, 140, 'linha de cumeada', 'Une os pontos mais altos e separa duas bacias.', 'e'], bacia: [106, 232, 'bacia hidrográfica', 'Todo o território cujas águas escorrem para a mesma rede.', 'd'], foz: [180, 292, 'foz', 'Onde o rio desagua.', 'd'] };
    return { w, h, max: 520, corpo: c, partes, alt: 'Rede de rios vista de cima, desde as montanhas até ao mar.' };
  },
  /** Zonas climáticas da Terra entre os trópicos e os círculos polares. zonas: false mostra só as linhas. */
  climas({ zonas = true }) {
    const m = MAPAS.mundo, w = 380, y0 = 8, W = 332, H = 232, Y = lat => y0 + (90 - lat) / 180 * H, partes = {};
    const Z = [['friaNorte', 90, 66.56, '#9CC9F5', 'zona fria do Norte', 'fria'], ['temperadaNorte', 66.56, 23.44, '#A9DC8E', 'zona temperada do Norte', 'temperada'], ['quente', 23.44, -23.44, '#FFB36B', 'zona quente', 'quente'], ['temperadaSul', -23.44, -66.56, '#A9DC8E', 'zona temperada do Sul', 'temperada'], ['friaSul', -66.56, -90, '#9CC9F5', 'zona fria do Sul', 'fria']];
    let c = carta('mundo', 6, y0, W, H, { dentro: () => zonas ? Z.map(([, a, b, cor]) => { const ya = projeta(m, 0, a)[1], yb = projeta(m, 0, b)[1]; return R(0, ya, 360, yb - ya, 0, cor, 'opacity=".55"'); }).join('') : '' }) + moldura(6, y0, W, H);
    for (const v of [66.56, 23.44, -23.44, -66.56]) c += L(6, Y(v), 6 + W, Y(v), '#1F4E73', 1.5, 'stroke-dasharray="6 4"');
    c += L(6, Y(0), 6 + W, Y(0), '#C0392B', 2);
    for (const [v, t] of [[66.56, '66°'], [23.44, '23°'], [0, '0°'], [-23.44, '23°'], [-66.56, '66°']]) c += T(6 + W + 5, Y(v) + 4.5, t, { a: 'start', s: 13 });
    for (const [k, a, b, , nome] of Z) partes[k] = [6 + W * ({ friaNorte: .5, quente: .4, friaSul: .5 }[k] || .14), (Y(a) + Y(b)) / 2, nome, '', k === 'temperadaSul' || k === 'friaSul' ? 'b' : 'c'];
    return { w, h: H + 36, max: 640, corpo: c, partes: zonas ? partes : {}, alt: 'Mapa do mundo dividido em faixas pelos trópicos e pelos círculos polares.' };
  },
};
