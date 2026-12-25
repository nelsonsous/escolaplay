// «Onde fica?»: os lugares, as zonas do mundo e as contas de distância. Sem ecrã, para se poder testar.
import { emTerra } from '../tres/terra.js';

const G = Math.PI / 180;
export const volta = l => ((l + 180) % 360 + 360) % 360 - 180;
/** Distância em km entre dois pontos [lon, lat]. */
export const km = ([a, b], [c, d]) => 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(Math.sin((d - b) * G / 2) ** 2 + Math.cos(b * G) * Math.cos(d * G) * Math.sin((c - a) * G / 2) ** 2)));

/** Continentes (terra) e oceanos (mar). pol: contorno largo em [lon, lat]; a costa faz o resto. c: onde fica a etiqueta. */
export const AREAS = {
  europa: { a: 'a', n: 'Europa', terra: true, c: [18, 51], pol: [[-32, 35.95], [-5.6, 35.95], [-2, 36.6], [10, 38], [11.4, 37], [15, 35.5], [20, 34], [24, 34], [28, 35.6], [27.2, 37], [26.2, 39], [26.3, 40.1], [27.5, 40.7], [29.1, 41.2], [31, 42], [38, 43.6], [40, 43.4], [43, 42.8], [47.5, 41.5], [49, 42], [49.5, 46], [52, 48], [54, 51], [61, 51.5], [60, 55], [59.5, 58], [60, 62], [66, 67], [68, 69.5], [70, 77.5], [66, 82], [10, 82], [-10, 72], [-26, 67.5], [-32, 60]] },
  africa: { a: 'a', n: 'África', terra: true, c: [20, 8], pol: [[-32, 35.95], [-5.6, 35.95], [-2, 36.6], [10, 38], [11.4, 37], [15, 35.5], [20, 34], [32.3, 32], [32.55, 30], [33.2, 28.8], [34, 27.5], [36.5, 24], [38.5, 20], [41.2, 16], [43, 12.9], [43.4, 12.5], [44, 11.8], [52, 13], [60, 0], [60, -30], [35, -38], [10, -38], [-5, 0], [-28, 5]] },
  asia: { a: 'a', n: 'Ásia', terra: true, c: [92, 46], pol: [[28, 34], [32.3, 32], [32.55, 30], [33.2, 28.8], [34, 27.5], [36.5, 24], [38.5, 20], [41.2, 16], [43, 12.9], [43.4, 12.5], [44, 11.8], [52, 11], [62, 5], [68, -3], [95, -12], [125, -11], [129, -9], [130, -6], [130.5, 0], [133, 4], [145, 12], [150, 32], [160, 48], [168, 54.5], [180, 58], [190.5, 63], [191.2, 66], [190, 73], [150, 80], [100, 84], [66, 82], [70, 77.5], [68, 69.5], [66, 67], [60, 62], [59.5, 58], [60, 55], [61, 51.5], [54, 51], [52, 48], [49.5, 46], [49, 42], [47.5, 41.5], [43, 42.8], [40, 43.4], [38, 43.6], [31, 42], [29.1, 41.2], [27.5, 40.7], [26.3, 40.1], [26.2, 39], [27.2, 37], [28, 35.6]] },
  america: { a: 'a', n: 'América', terra: true, c: [-88, 18], pol: [[-168.8, 66], [-169.5, 62], [-190, 50], [-130, 45], [-125, 30], [-115, 15], [-95, 5], [-93, -3], [-85, -10], [-78, -40], [-80, -58], [-58, -58], [-30, -10], [-32, 0], [-50, 20], [-50, 45], [-40, 58], [-32, 60], [-26, 67.5], [-10, 72], [-8, 84.5], [-130, 84.5], [-160, 74]] },
  oceania: { a: 'a', n: 'Oceânia', terra: true, c: [138, -22], pol: [[112, -10.5], [129, -10.5], [130, -6], [130.5, 0], [133, 4], [150, 12], [180, 15], [215, -5], [215, -28], [190, -52], [165, -54], [140, -48], [110, -40], [106, -20]] },
  antartida: { a: 'a', n: 'Antártida', terra: true, c: [60, -80], pol: [[-180, -60], [180, -60], [180, -90], [-180, -90]] },
  atlantico: { a: 'o', n: 'oceano Atlântico', c: [-34, 24], pol: [[-70, 48], [-82, 32], [-98, 30], [-98, 18], [-92, 17], [-84, 12], [-83, 9.2], [-79.7, 9.2], [-77, 8], [-60, 0], [-45, -15], [-58, -35], [-67, -50], [-68, -55.5], [-67, -60], [20, -60], [20, -34], [15, -15], [12, 0], [5, 10], [-10, 15], [-8, 32], [-5.6, 35.95], [-5, 40], [0, 47], [5, 52], [9, 55], [8, 59], [15, 66.5], [-30, 66.5], [-42, 62], [-55, 64], [-64, 60]] },
  pacifico: { a: 'o', n: 'oceano Pacífico', c: [-160, 6], pol: [[147, -60], [147, -43], [146, -38], [145, -20], [142.5, -11], [132, -9], [127, -8.6], [117, -8.5], [106, -6], [104, -3], [104, 1.5], [103, 1.4], [100, 6], [100, 14], [106, 20], [110, 22], [120, 30], [117, 39], [125, 41], [128, 40], [130, 43], [135, 54], [141, 60], [156, 63], [180, 66], [190.5, 66], [195, 65], [203, 60], [222, 60], [236, 49], [238, 36], [250, 24], [262, 17], [276, 9.5], [279.5, 8.7], [281, 7], [281, 0], [285, -15], [288, -40], [291, -55.5], [293, -60]] },
  indico: { a: 'o', n: 'oceano Índico', c: [80, -18], pol: [[20, -60], [20, -34], [30, -28], [38, -5], [45, 3], [50, 11], [52, 16], [58, 22], [60, 26], [67, 26], [75, 20], [78, 10], [80, 14], [88, 23], [94, 18], [97, 10], [99, 4], [104, -5], [115, -8.6], [125, -9.4], [129, -13], [129, -20], [130, -32], [140, -37.5], [146, -39], [147, -43.5], [147, -60]] },
  artico: { a: 'o', n: 'oceano Glacial Ártico', c: [-170, 80], pol: [[-180, 66.5], [180, 66.5], [180, 90], [-180, 90]] },
  antartico: { a: 'o', n: 'oceano Glacial Antártico', c: [-30, -64], pol: [[-180, -60], [180, -60], [180, -90], [-180, -90]] },
};
/** Ilhas pequenas de mais para o mapa: desenham-se como pontos. */
export const ILHAS = [[-31.2, 39.4], [-28.2, 38.6], [-25.5, 37.8], [-17, 32.75], [-17.9, 28.6], [-16.5, 28.2], [-14, 28.6], [-25, 17], [-22.9, 16.2], [-23.6, 15.1], [6.6, .2], [7.4, 1.6], [57.6, -20.3], [55.5, -21.1], [55.5, -4.6], [43.5, -11.8], [-155.5, 19.6], [-156.4, 20.8], [-158, 21.5], [-149.5, -17.6], [178, -17.8], [-91, -.6]];

/** Terra à vista. A sul de 73° S o globo está todo pintado de gelo: conta como Antártida. */
const terra = (lon, lat) => lat < -73 || emTerra(lon, lat);
const noPol = (p, x, y) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) d = !d; return d; };
const naZona = (A, lon, lat) => [0, 360, -360].some(o => noPol(A.pol, lon + o, Math.max(-89.9, Math.min(89.9, lat))));
export const dentro = (A, lon, lat) => naZona(A, lon, lat) && terra(lon, lat) === !!A.terra;
/** Em que continente ou oceano caiu o dedo (ou null, nos mares pequenos). */
export const zonaDe = (lon, lat) => { const t = terra(lon, lat); return Object.values(AREAS).find(A => !!A.terra === t && naZona(A, lon, lat)) || null; };
const malha = new Map();
function pontosDe(A) { if (!malha.has(A)) { const l = []; for (let la = -88; la <= 88; la += 2.5) for (let lo = -180; lo < 180; lo += 2.5 / Math.max(.2, Math.cos(la * G))) if (dentro(A, lo, la)) l.push([lo, la]); malha.set(A, l); } return malha.get(A); }

/** Distância em km ao lugar: 0 quando se acerta lá dentro ou a menos de 150 km da costa. */
export function distancia(it, lon, lat) {
  const q = [lon, lat]; let d;
  if (it.z) { const A = AREAS[it.z]; if (dentro(A, lon, lat)) return 0; for (const r of [.7, 1.4]) for (let k = 0; k < 360; k += 30) if (dentro(A, lon + r * Math.sin(k * G) / Math.max(.15, Math.cos(lat * G)), lat + r * Math.cos(k * G))) return 0; d = Math.max(160, Math.min(...pontosDe(A).map(p => km(p, q))) - 140); }
  else d = Math.min(...caminho(it).map(p => km(p, q))) - (it.r || 0);
  return Math.max(0, d);
}
/** Pontos de um rio ou de uma cordilheira, de 1 em 1 grau; de um lugar, só ele. */
export function caminho(it) { if (!it.l) return [it.p]; const s = []; it.l.forEach((b, i) => { if (!i) return s.push(b); const a = it.l[i - 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let k = 1; k <= n; k++) s.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }); return s; }
/** O sítio certo mais perto de onde se tocou. */
export const alvoDe = (it, q) => it.z ? AREAS[it.z].c : it.l && q ? caminho(it).reduce((m, p) => km(p, q) < km(m, q) ? p : m) : it.l ? it.l[Math.floor(it.l.length / 2)] : it.p;
export const estrelasDe = (ano, d, zona) => { const L = zona ? [0, 300, 1200] : ano === 3 ? [500, 1200, 2600] : [350, 900, 2000]; return d <= L[0] ? 3 : d <= L[1] ? 2 : d <= L[2] ? 1 : 0; };

// ——— lugares: artigo, nome, onde (z zona, p ponto, l linha, r raio em km) e a dica que ajuda a achar ———
const z = (id, dica) => ({ z: id, a: AREAS[id].a, n: AREAS[id].n, dica }), L = (a, n, onde, dica) => ({ a, n, dica, ...onde });
const HIMALAIAS = [[73.5, 35], [78, 31.5], [84, 28.5], [92, 27.8], [96, 28.8]], NILO = [[33, .5], [31.6, 4], [31.3, 9.5], [32.5, 15.6], [33.9, 19.5], [31, 22], [32.7, 25.5], [31.2, 30.5]], AMAZONAS = [[-73.3, -3.8], [-65, -3], [-60, -3.2], [-55, -2.2], [-50.5, -.5]];
const DO_POLO = [z('artico', 'Fica à volta do polo Norte.'), z('antartico', 'Fica à volta da Antártida.')];

export const LUGARES = {
  3: [
    [z('europa', 'É o nosso continente. Portugal fica na ponta oeste.'), z('africa', 'Fica a sul da Europa. O equador passa a meio.'), z('asia', 'É o maior continente. Fica a este da Europa.'), z('america', 'Fica do outro lado do Atlântico. Vai quase de um polo ao outro.'), z('oceania', 'É o continente da Austrália e de muitas ilhas.'), z('antartida', 'Fica no polo Sul e está coberta de gelo.'),
      z('atlantico', 'É o mar das praias de Portugal. Fica entre a Europa e a América.'), z('pacifico', 'É o maior oceano. Fica entre a América e a Ásia.'), z('indico', 'Fica entre a África, a Ásia e a Austrália.')],
    [...DO_POLO, L('', 'Portugal', { p: [-8.2, 39.6], r: 200 }, 'Fica na ponta oeste da Europa, junto ao Atlântico.'), L('o', 'Brasil', { p: [-53, -10], r: 1300 }, 'Fica na América do Sul. Também lá se fala português.'), L('', 'Angola', { p: [17.5, -12.3], r: 550 }, 'Fica no sul de África, do lado do Atlântico. Também lá se fala português.'), L('', 'Moçambique', { l: [[39, -12.5], [37, -15.5], [35.2, -19], [33.5, -22.5], [32.7, -25]], r: 250 }, 'Fica no sul de África, do lado do Índico. Também lá se fala português.'),
      L('a', 'China', { p: [104, 35], r: 1200 }, 'Fica do lado este da Ásia. É um país enorme.'), L('a', 'Índia', { p: [79, 22], r: 900 }, 'Fica no sul da Ásia. Entra pelo oceano Índico em forma de bico.'), L('os', 'Estados Unidos', { p: [-98, 39.5], r: 1100 }, 'Ficam na América do Norte, entre o Atlântico e o Pacífico.'), L('a', 'Austrália', { p: [134, -25], r: 1400 }, 'É o maior país da Oceânia. Tem mar a toda a volta.'),
      L('o', 'Egito', { p: [30, 27], r: 450 }, 'Fica no norte de África. É a terra das pirâmides.'), L('a', 'Gronelândia', { p: [-41, 72], r: 700 }, 'É a maior ilha do mundo. Está quase toda coberta de gelo.'), L('o', 'polo Norte', { p: [0, 90] }, 'É o ponto mais a norte da Terra. À volta só há mar gelado.'), L('o', 'polo Sul', { p: [0, -90] }, 'Fica no meio da Antártida.')],
    [L('', 'Cabo Verde', { p: [-23.8, 15.8], r: 150 }, 'São ilhas no Atlântico, a oeste de África. Também lá se fala português.'), L('', 'São Tomé e Príncipe', { p: [6.8, .6], r: 120 }, 'São duas ilhas mesmo ao pé do equador, a oeste de África.'), L('', 'Timor-Leste', { p: [125.9, -8.8], r: 150 }, 'É metade de uma ilha, entre a Ásia e a Austrália. Também lá se fala português.'), L('a', 'Guiné-Bissau', { p: [-15, 12], r: 120 }, 'Fica do lado oeste de África. Também lá se fala português.'), L('', 'Madagáscar', { p: [46.7, -19.4], r: 500 }, 'É uma ilha grande, ao lado de Moçambique.'),
      L('o', 'Japão', { p: [138, 36.5], r: 400 }, 'São ilhas do lado este da Ásia, no Pacífico.'), L('a', 'Islândia', { p: [-18.7, 64.9], r: 200 }, 'É uma ilha com vulcões, no norte do Atlântico.'), L('a', 'Itália', { p: [12.6, 42.8], r: 350 }, 'Fica no sul da Europa e tem a forma de uma bota.'), L('os', 'Açores', { p: [-27.9, 38.5], r: 250 }, 'São nove ilhas portuguesas no meio do Atlântico.'), L('a', 'ilha da Madeira', { p: [-17, 32.75], r: 100 }, 'É portuguesa. Fica no Atlântico, em frente a África.'),
      L('o', 'deserto do Sara', { p: [10, 23.5], r: 1300 }, 'É o maior deserto quente do mundo. Ocupa quase todo o norte de África.'), L('a', 'floresta da Amazónia', { p: [-62, -4], r: 900 }, 'É a maior floresta tropical do mundo. Fica na América do Sul.'), L('os', 'Himalaias', { l: HIMALAIAS, r: 200 }, 'São as montanhas mais altas do mundo. Ficam na Ásia, a norte da Índia.'), L('o', 'rio Nilo', { l: NILO, r: 120 }, 'Atravessa o deserto e acaba no mar Mediterrâneo, no Egito.'), L('o', 'rio Amazonas', { l: AMAZONAS, r: 150 }, 'Atravessa o Brasil e acaba no Atlântico.')],
  ],
  7: [
    [L('', 'Lisboa', { p: [-9.1, 38.7] }, 'Fica na costa oeste da Península Ibérica.'), L('', 'Atenas', { p: [23.7, 38] }, 'Fica no sul da Grécia, junto ao mar Egeu.'), L('', 'Roma', { p: [12.5, 41.9] }, 'Fica a meio da península Itálica, do lado oeste.'), L('', 'Londres', { p: [-.1, 51.5] }, 'Fica no sul da Grã-Bretanha, quase em cima do meridiano de Greenwich.'), L('o', 'Cairo', { p: [31.2, 30] }, 'Fica no norte do Egito, onde começa o delta do Nilo.'), L('', 'Nova Iorque', { p: [-74, 40.7] }, 'Fica na costa este dos Estados Unidos, quase à latitude de Portugal.'), L('o', 'Rio de Janeiro', { p: [-43.2, -22.9] }, 'Fica na costa do Brasil, quase em cima do trópico de Capricórnio.'),
      L('', 'Tóquio', { p: [139.7, 35.7] }, 'Fica no Japão, do lado do Pacífico.'), L('', 'Sydney', { p: [151.2, -33.9] }, 'Fica na costa sudeste da Austrália.'), L('', 'Pequim', { p: [116.4, 39.9] }, 'Fica no nordeste da China, quase à latitude de Portugal.'), L('a', 'Cidade do Cabo', { p: [18.4, -33.9] }, 'Fica na ponta sul de África, perto do cabo da Boa Esperança.'), L('', 'Luanda', { p: [13.2, -8.8] }, 'Fica na costa de Angola, no Atlântico.'), L('', 'Maputo', { p: [32.6, -26] }, 'Fica no sul de Moçambique, junto ao Índico.'), L('', 'Nova Deli', { p: [77.2, 28.6] }, 'Fica no norte da Índia.'),
      L('', 'Moscovo', { p: [37.6, 55.8] }, 'Fica na parte europeia da Rússia.'), L('', 'Buenos Aires', { p: [-58.4, -34.6] }, 'Fica na Argentina, junto ao rio da Prata.'), L('a', 'Cidade do México', { p: [-99.1, 19.4] }, 'Fica a sul dos Estados Unidos, no planalto Mexicano.'), L('', 'Díli', { p: [125.6, -8.6] }, 'Fica em Timor-Leste, entre a Ásia e a Austrália.'), L('', 'Macau', { p: [113.5, 22.2] }, 'Fica na costa sul da China.'), L('', 'Goa', { p: [73.9, 15.4] }, 'Fica na costa oeste da Índia.')],
    [L('os', 'Himalaias', { l: HIMALAIAS, r: 150 }, 'A cordilheira mais alta. Nasceu do choque da placa Indiana com a Euroasiática.'), L('os', 'Andes', { l: [[-72.5, 9], [-75.5, 4], [-78.5, -1], [-78, -9], [-72.5, -15], [-68, -21], [-69.5, -30], [-71, -38], [-73, -48], [-71, -54]], r: 150 }, 'A placa de Nazca mergulha por baixo da Sul-Americana e levanta a cordilheira.'), L('as', 'Montanhas Rochosas', { l: [[-125, 58], [-118, 52], [-114, 47], [-110, 43], [-106, 39], [-105.5, 35.5]], r: 200 }, 'Ficam no oeste da América do Norte, quase de norte a sul.'),
      L('os', 'Alpes', { l: [[6.5, 44.3], [7, 45.9], [10, 46.6], [13, 47], [15, 47.3]], r: 100 }, 'Ficam no centro da Europa, entre a França, a Itália, a Suíça e a Áustria.'), L('os', 'Urais', { l: [[59, 51], [58.5, 55], [59.5, 60], [62, 65], [66, 68]], r: 120 }, 'Fazem de fronteira entre a Europa e a Ásia.'), L('o', 'deserto do Sara', { p: [10, 23.5], r: 1300 }, 'Fica no norte de África, atravessado pelo trópico de Câncer.'), L('o', 'deserto de Gobi', { p: [103, 43], r: 450 }, 'Fica entre a China e a Mongólia, longe do mar.'), L('o', 'deserto do Kalahari', { p: [22, -23.5], r: 400 }, 'Fica no sul de África, atravessado pelo trópico de Capricórnio.'), L('o', 'deserto do Atacama', { p: [-69.3, -23.5], r: 250 }, 'Fica no norte do Chile, entre os Andes e o Pacífico.'),
      L('a', 'floresta da Amazónia', { p: [-62, -4], r: 900 }, 'Fica à volta do equador, na América do Sul.'), L('a', 'foz do Nilo', { p: [31.2, 31.3], r: 100 }, 'É um delta no norte do Egito, no mar Mediterrâneo.'), L('a', 'foz do Amazonas', { p: [-50, .3], r: 200 }, 'Fica no norte do Brasil, quase em cima do equador.'), L('a', 'fossa das Marianas', { l: [[147.6, 19], [147.3, 15.5], [145, 12.6], [142.2, 11.3]], r: 150 }, 'Fica no Pacífico, a este das Filipinas. É o sítio mais fundo dos oceanos.'), L('a', 'dorsal médio-atlântica', { l: [[-17, 66], [-31, 58], [-30, 50], [-29, 40], [-37, 32], [-45, 22], [-43, 12], [-32, 1], [-15, -1], [-12, -10], [-14, -25], [-14, -40], [-5, -52]], r: 250 }, 'Corre pelo meio do Atlântico. É aí que nasce fundo oceânico novo.'),
      L('a', 'Islândia', { p: [-18.7, 64.9], r: 200 }, 'É uma parte da dorsal médio-atlântica que saiu da água.'), L('o', 'monte Fuji', { p: [138.7, 35.4], r: 120 }, 'Fica no Japão, no Anel de Fogo do Pacífico.'), L('o', 'Etna', { p: [15, 37.8], r: 100 }, 'Fica na Sicília, a ilha junto à ponta da «bota» de Itália.'), L('o', 'Vesúvio', { p: [14.4, 40.8], r: 100 }, 'Fica perto de Nápoles, no sul de Itália.'), L('o', 'Vale do Rifte', { l: [[42, 11], [39, 8], [36.5, 3], [36, -1], [35.5, -4], [34, -9]], r: 200 }, 'Fica no lado este de África: aí a placa está a abrir-se em duas.'), L('o', 'estreito de Gibraltar', { p: [-5.6, 35.95], r: 60 }, 'É o que separa a Europa da África e liga o Atlântico ao Mediterrâneo.'),
      L('o', 'mar Mediterrâneo', { l: [[-4, 36], [3, 38.5], [8, 39.5], [12, 38], [18, 36], [25, 34], [33, 33.5]], r: 250 }, 'Fica entre a Europa, a África e a Ásia. Os Romanos chamavam-lhe «o nosso mar».')],
    // latitude, longitude, o que lá há
    [[40, -10, 'No mar, em frente à costa de Portugal.'], [30, 30, 'No Egito, a oeste do Cairo.'], [0, 0, 'No golfo da Guiné: é aí que o equador cruza o meridiano de Greenwich.'], [40, -75, 'Em Filadélfia, nos Estados Unidos.'], [35, 140, 'No Japão, perto de Tóquio.'], [-35, 150, 'No sudeste da Austrália, perto de Sydney.'], [-25, -45, 'No Atlântico, junto à costa de São Paulo, no Brasil.'], [-10, 15, 'No norte de Angola.'], [55, 40, 'Na Rússia, perto de Moscovo.'], [30, 90, 'No planalto do Tibete, a norte dos Himalaias.'], [65, -20, 'Na Islândia.'], [-20, -70, 'No norte do Chile, no deserto do Atacama.'], [-35, 20, 'Mesmo na ponta sul de África.'], [20, -155, 'No Havai, no meio do Pacífico.'],
      [40, 115, 'Na China, perto de Pequim.'], [-20, 45, 'Em Madagáscar.'], [60, -150, 'No Alasca.'], [50, 0, 'No canal da Mancha, entre a Inglaterra e a França.'], [-10, 40, 'Na costa da Tanzânia, a norte de Moçambique.'], [5, -75, 'Na Colômbia, nos Andes.'], [20, -100, 'No México, perto da capital.'], [60, 30, 'Em São Petersburgo, na Rússia.'], [0, 30, 'No centro de África, em cima do equador.'], [0, 110, 'Na ilha de Bornéu, em cima do equador.'], [-30, -60, 'No norte da Argentina.'], [-25, 135, 'No centro da Austrália.'], [15, -25, 'Junto a Cabo Verde.'], [-20, 35, 'Na Beira, em Moçambique.'], [-10, 125, 'No mar, a sul de Timor.']].map(([la, lo, dica]) => ({ co: true, a: '', n: escreve(la, lo), p: [lo, la], dica })),
  ],
};

export function escreve(lat, lon) { const a = Math.round(lat), o = Math.round(volta(lon)); return `${Math.abs(a)}°${a ? a > 0 ? ' N' : ' S' : ''}, ${Math.abs(o)}°${o && Math.abs(o) !== 180 ? o > 0 ? ' E' : ' O' : ''}`; }
const junta = (it, m) => (m[it.a] ?? '') + it.n, EM = { a: 'na ', o: 'no ', as: 'nas ', os: 'nos ', '': 'em ' };
export const pergunta = it => it.co ? `Espeta o pino em **${it.n}**.` : `Onde fica${it.a.length > 1 ? 'm' : ''} ${it.a ? it.a + ' ' : ''}**${it.n}**?`;
const arred = (d, ano) => { const p = d < 100 ? 10 : d < 1000 ? 50 : ano === 3 ? 500 : 100; return Math.max(p, Math.round(d / p) * p); };
/** Para onde devia ter ido: 4 direções no 3.º ano, 8 no 7.º. */
export function rumo([lo, la], [LO, LA], ano) { const x = volta(LO - lo) * Math.cos((la + LA) / 2 * G), y = LA - la, a = Math.atan2(x, y) / G, n = ano === 3 ? 4 : 8; return (n === 4 ? ['norte', 'este', 'sul', 'oeste'] : ['norte', 'nordeste', 'este', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'])[(Math.round(a / (360 / n)) + n) % n]; }

/** O que se diz depois de cada resposta. */
export function comenta(it, lon, lat, d, ano, num = String) {
  const q = [lon, lat];
  if (it.z) { const Z = zonaDe(lon, lat), A = AREAS[it.z]; if (!d) return `É mesmo ${it.a} **${it.n}**. ${it.dica}`; const nome = `${it.a.toUpperCase()} **${it.n}**`; return `${Z && Z !== A ? `Tocaste ${EM[Z.a]}${Z.n}. ` : ''}${nome} ficou ${it.a === 'a' ? 'pintada' : 'pintado'} de amarelo. ${it.dica}`; }
  if (it.co) {
    const dy = it.p[1] - Math.round(lat), dx = volta(it.p[0] - Math.round(lon)), f = [[dy, 'norte', 'sul'], [dx, 'este', 'oeste']].filter(([v]) => Math.abs(v) >= 2).map(([v, a, b]) => `${Math.abs(v)}° para ${v > 0 ? a : b}`);
    return `Tocaste em **${escreve(lat, lon)}**. ${f.length ? `Faltava andar ${f.join(' e ')}.` : 'Não se podia pedir mais.'} O ponto certo fica ${it.dica[0].toLowerCase() + it.dica.slice(1)}`;
  }
  const co = ano === 7 && !it.l && !it.r ? ` Coordenadas: ${escreve(it.p[1], it.p[0])}.` : ''; if (!d) return `Mesmo em cima! ${it.dica}${co}`; const a = arred(d, ano), n = Math.round(a / 300);
  return `Ficaste a **${num(a)} km**${ano === 3 && n > 1 ? `: são ${num(n)} viagens de Lisboa ao Porto` : ''}. ${d > 250 ? `Era mais para **${rumo(q, alvoDe(it, q), ano)}**. ` : ''}${it.dica}${co}`;
}

let vistos = [];
/** Seis lugares ao acaso, sem repetir os dos últimos jogos. No nível fácil do 3.º ano há sempre dois oceanos. */
export function sorteia(rnd, ano, nivel, n = 6) {
  const T = LUGARES[ano][nivel], tira = (l, k) => { const c = [...l]; const s = []; while (s.length < k && c.length) s.push(c.splice(Math.floor(rnd() * c.length), 1)[0]); return s; };
  let r; if (ano === 3 && nivel === 0) { const mar = tira(T.filter(t => !AREAS[t.z].terra), 2); r = tira([...mar, ...tira(T.filter(t => AREAS[t.z].terra), n - 2)], n); }
  else { const novos = T.filter(t => !vistos.includes(t.n)); r = tira(novos, n); if (r.length < n) r.push(...tira(T.filter(t => !r.includes(t)), n - r.length)); }
  vistos = [...vistos, ...r.map(t => t.n)].slice(-Math.max(n, T.length - n)); return r;
}
