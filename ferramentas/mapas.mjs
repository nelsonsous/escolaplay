// Gera app/ui/esquemas/mapas-dados.js: países já projetados, recortados e simplificados (Natural Earth, domínio público, pelo pacote world-atlas).
//   mkdir <pasta> && cd <pasta> && npm i world-atlas topojson-client        (fora do projeto)
//   node ferramentas/mapas.mjs <pasta>
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const pasta = process.argv[2]; if (!pasta) { console.error('Falta a pasta onde estão instalados world-atlas e topojson-client.'); process.exit(1); }
const req = createRequire(resolve(pasta, 'x.js')), { feature } = req('topojson-client');

// Vistas: retângulo em graus que tem de caber, largura do desenho, tolerância (unidades do desenho) e área mínima de uma ilha.
const VISTAS = {
  mundo: { res: '110m', lon: [-180, 180], lat: [-90, 90], w: 360, tol: .3, area: 1 },
  europag: { res: '50m', lon: [-20, 40], lat: [30, 70], cos: .75, w: 300, tol: .5, area: 2.5 },
  europa: { res: '50m', conica: { lon0: 15, lat0: 52, n: .78 }, lon: [-24, 45], lat: [34, 71.5], w: 360, h: 340, tol: .4, area: 2.5 },
  peninsula: { res: '50m', lon: [-10.6, 4.6], lat: [35.4, 44.4], cos: .766, w: 360, tol: .3, area: 1.5 },
  mediterraneo: { res: '50m', lon: [-11, 42], lat: [27, 48], cos: .788, w: 380, tol: .4, area: 2 },
  grecia: { res: '10m', lon: [19.3, 30.2], lat: [34.6, 40.7], cos: .79, w: 380, tol: .5, area: 3 },
  'atlantico-1755': { res: '50m', lon: [-14, -4.6], lat: [32.6, 41], cos: .8, w: 340, tol: .4, area: 1.5 },
};
const ISO = { '032': 'AR', '036': 'AU', '040': 'AT', '056': 'BE', '070': 'BA', '076': 'BR', '100': 'BG', '112': 'BY', '124': 'CA', '132': 'CV', '152': 'CL', '156': 'CN', '170': 'CO', '191': 'HR', '192': 'CU', '196': 'CY', '203': 'CZ', '208': 'DK', '233': 'EE', '246': 'FI', '250': 'FR', '276': 'DE', '300': 'GR', '304': 'GL', '348': 'HU', '352': 'IS', '356': 'IN', '360': 'ID', '364': 'IR', '368': 'IQ', '372': 'IE', '376': 'IL', '380': 'IT', '392': 'JP', '428': 'LV', '440': 'LT', '442': 'LU', '450': 'MG', '484': 'MX', '498': 'MD', '499': 'ME', '504': 'MA', '508': 'MZ', '528': 'NL', '554': 'NZ', '566': 'NG', '578': 'NO', '604': 'PE', '616': 'PL', '620': 'PT', '624': 'GW', '642': 'RO', '643': 'RU', '678': 'ST', '682': 'SA', '688': 'RS', '703': 'SK', '705': 'SI', '710': 'ZA', '724': 'ES', '752': 'SE', '756': 'CH', '792': 'TR', '804': 'UA', '807': 'MK', '818': 'EG', '826': 'GB', '840': 'US', '862': 'VE', '024': 'AO', '008': 'AL', '012': 'DZ', '788': 'TN', '434': 'LY', '626': 'TL', '010': 'AQ' };
const CONT = {
  africa: '834 732 180 706 404 729 148 710 426 716 072 516 686 466 478 204 562 566 120 768 288 384 324 624 430 694 854 140 178 266 226 894 454 508 748 024 108 450 270 788 012 232 504 818 434 231 262 800 646 728 Somaliland',
  europa: '643 578 250 752 112 804 616 040 348 498 642 440 428 233 276 100 300 008 191 756 442 056 528 620 724 372 380 208 826 352 705 246 703 203 070 807 688 499 Kosovo',
  asia: '398 860 360 626 376 422 275 400 784 634 414 368 512 116 764 418 104 704 408 410 496 356 050 064 524 586 004 762 417 795 364 760 051 144 156 158 031 268 608 458 096 392 887 682 196 N._Cyprus 792',
  oceania: '242 598 548 540 090 554 036',
  america: '124 840 032 152 332 214 044 238 304 484 858 076 068 604 170 591 188 558 340 222 320 084 862 328 740 218 630 388 192 600 780',
  antartida: '010 260',
};
const cont = {}; for (const [c, l] of Object.entries(CONT)) for (const id of l.split(' ')) cont[ISO[id] || id] = c;

/** Recorte de um anel por um semiplano: eixo 0 (x) ou 1 (y), s = 1 fica com os valores ≥ v, -1 com os ≤ v. */
const meio = (r, eixo, v, s) => { const o = []; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], da = (a[eixo] - v) * s, db = (b[eixo] - v) * s; if (da >= 0) o.push(a); if (da * db < 0) { const k = da / (da - db); o.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); } } return o; };
const recorta = (r, x0, x1, y0, y1) => meio(meio(meio(meio(r, 0, x0, 1), 0, x1, -1), 1, y0, 1), 1, y1, -1);
/** Longitudes seguidas, sem saltos no antimeridiano; um anel que dá a volta a um polo fecha-se por ele. */
function desenrola(r) {
  const o = [r[0].slice()]; let d = 0;
  for (let i = 1; i < r.length; i++) { const a = r[i - 1], b = r[i], s = b[0] - a[0]; if (Math.abs(s) > 180 && !(a[1] < -89 && b[1] < -89)) d -= Math.sign(s) * 360; o.push([b[0] + d, b[1]]); }
  if (Math.abs(o.at(-1)[0] - o[0][0]) > 180) { const p = o.reduce((s, q) => s + q[1], 0) < 0 ? -90 : 90; o.push([o.at(-1)[0], p], [o[0][0], p]); }
  return o;
}
function simplifica(p, tol) {
  if (p.length < 4) return p; const fica = new Uint8Array(p.length); fica[0] = fica[p.length - 1] = 1;
  let f = 0, m = 0; for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[0][0], p[i][1] - p[0][1]); if (d > m) { m = d; f = i; } } fica[f] = 1;
  const pilha = [[0, f], [f, p.length - 1]];
  while (pilha.length) { const [a, b] = pilha.pop(), [ax, ay] = p[a], dx = p[b][0] - ax, dy = p[b][1] - ay, n = dx * dx + dy * dy; let pior = tol, q = 0; for (let i = a + 1; i < b; i++) { const k = n ? Math.max(0, Math.min(1, ((p[i][0] - ax) * dx + (p[i][1] - ay) * dy) / n)) : 0, d = Math.hypot(p[i][0] - ax - k * dx, p[i][1] - ay - k * dy); if (d > pior) { pior = d; q = i; } } if (q) { fica[q] = 1; pilha.push([a, q], [q, b]); } }
  return p.filter((_, i) => fica[i]);
}
const area = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
const num = n => String(n / 10).replace(/^(-?)0\./, '$1.');
/** Caminho compacto, em passos relativos com uma casa decimal. */
function caminho(p) {
  const q = p.map(([x, y]) => [Math.round(x * 10), Math.round(y * 10)]).filter((a, i, l) => !i || a[0] !== l[i - 1][0] || a[1] !== l[i - 1][1]); if (q.length < 3) return '';
  const junta = l => l.map((n, i) => (i && !n.startsWith('-') ? ' ' : '') + n).join('');
  return `M${junta([num(q[0][0]), num(q[0][1])])}l${junta(q.slice(1).flatMap((a, i) => [num(a[0] - q[i][0]), num(a[1] - q[i][1])]))}z`;
}

const RAD = Math.PI / 180;
/** Projeção de uma vista: parâmetros que o desenho usa para pôr pontos e linhas no sítio. */
function ajusta(V) {
  if (V.conica) {
    const { lon0, lat0, n } = V.conica, cru = (lon, lat) => { const r = 1 / Math.tan(lat0 * RAD) + (lat0 - lat) * RAD, a = n * (lon - lon0) * RAD; return [r * Math.sin(a), r * Math.cos(a)]; };
    const b = [cru(lon0, V.lat[0])[1], cru(lon0, V.lat[1])[1]], k = V.h / (b[0] - b[1] + .02);
    return { w: V.w, h: V.h, p: { c: [lon0, lat0, n], k: +k.toFixed(2), x: V.w / 2 - 4, y: +(-(b[1] - .03) * k).toFixed(2) } };
  }
  const k = V.w / ((V.lon[1] - V.lon[0]) * (V.cos || 1));
  return { w: V.w, h: Math.round((V.lat[1] - V.lat[0]) * k), p: { lon: V.lon[0], lat: V.lat[1], kx: +(k * (V.cos || 1)).toFixed(4), ky: +k.toFixed(4) } };
}
const PROJETA = `(m, lon, lat) => { const p = m.p; if (!p.c) return [(lon - p.lon) * p.kx, (p.lat - lat) * p.ky]; const [a, b, n] = p.c, r = 1 / Math.tan(b * Math.PI / 180) + (b - lat) * Math.PI / 180, g = n * (lon - a) * Math.PI / 180; return [p.x + p.k * r * Math.sin(g), p.y + p.k * r * Math.cos(g)]; }`;
const projeta = eval(PROJETA);

const saida = {};
for (const [nome, V] of Object.entries(VISTAS)) {
  const topo = req(`world-atlas/countries-${V.res}.json`), M = ajusta(V), paises = {};
  const junta = (cod, anel) => {
    // primeiro em graus (janela larga), depois no desenho, onde se recorta rente
    for (const d of [-360, 0, 360]) {
      let r = recorta(anel.map(([x, y]) => [x + d, y]), V.conica ? -60 : V.lon[0], V.conica ? 90 : V.lon[1], V.conica ? 20 : V.lat[0], V.conica ? 85 : V.lat[1]); if (r.length < 3) continue;
      if (V.conica) r = r.flatMap((a, i) => { const b = r[(i + 1) % r.length], n = Math.ceil(Math.abs(b[0] - a[0]) / 3) || 1; return Array.from({ length: n }, (_, j) => [a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); });
      let q = r.map(([x, y]) => projeta(M, x, y)); if (nome !== 'mundo') q = recorta(q, -3, M.w + 3, -3, M.h + 3); if (q.length < 3) continue;
      q = simplifica([...q, q[0]], V.tol).slice(0, -1); if (area(q) < V.area && !(nome === 'mundo' && cod === 'CV')) continue;
      const c = caminho(q); if (c) paises[cod] = (paises[cod] || '') + c;
    }
  };
  for (const f of feature(topo, topo.objects.countries).features) {
    const g = f.geometry; if (!g) continue;
    const id = f.id ?? f.properties.name.replace(/ /g, '_'), cod = ISO[id] || id;
    for (const pol of g.type === 'Polygon' ? [g.coordinates] : g.coordinates) {
      // só o contorno de fora; os buracos (Lesoto, São Marino) ficam por baixo do país que os enche
      const anel = desenrola(pol[0].slice(0, -1));
      if (cod === 'RU' && nome === 'mundo') { const r = anel.map(([x, y]) => [x < 0 ? x + 360 : x, y]); for (const [c, s] of [['RU', -1], ['RUa', 1]]) { const m = meio(r, 0, 60, s); if (m.length > 2) junta(c, m); } continue; }
      const x = anel.reduce((s, q) => s + q[0], 0) / anel.length;
      junta(cod === 'FR' && x < -30 ? 'FRa' : cod, anel);
    }
  }
  saida[nome] = { ...M, paises };
}
cont.RUa = 'asia'; cont.FRa = 'america';
const usados = Object.keys(saida.mundo.paises), falta = usados.filter(c => !cont[c]); if (falta.length) console.warn('Sem continente:', falta.join(' '));
const texto = `// Gerado por ferramentas/mapas.mjs (Natural Earth, domínio público). Não editar à mão.
export const projeta = ${PROJETA};
export const CONTINENTE = ${JSON.stringify(Object.fromEntries(usados.map(c => [c, cont[c]])))};
export const MAPAS = ${JSON.stringify(saida)};
`;
writeFileSync(new URL('../app/ui/esquemas/mapas-dados.js', import.meta.url), texto);
console.log(Math.round(texto.length / 1024) + ' KB', Object.entries(saida).map(([k, m]) => `${k} ${m.w}×${m.h} ${Math.round(JSON.stringify(m.paises).length / 1024)}KB ${Object.keys(m.paises).length}`).join(' · '));
