// Testes dos lugares do jogo «Onde fica?»: node --test testes/lugares.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { emTerra } from '../app/tres/terra.js';
import * as L from '../app/jogos/lugares.js';
const zona = (lon, lat) => L.zonaDe(lon, lat)?.n;

test('cada pedaço de terra é de um só continente e o mar aberto de um só oceano', () => {
  const sem = [], dois = []; let t = 0, m = 0, semMar = 0;
  for (let la = -88; la <= 84; la += 2) for (let lo = -179; lo < 180; lo += 2) { const T = la < -73 || emTerra(lo, la), z = Object.values(L.AREAS).filter(A => L.dentro(A, lo, la)).map(A => A.n); T ? t++ : m++; if (z.length > 1) dois.push(`${lo},${la}: ${z}`); if (!z.length) T ? sem.push(`${lo},${la}`) : semMar++; }
  assert.deepEqual(dois, []); assert.deepEqual(sem, []); assert.ok(semMar / m < .05, `mar sem nome: ${(semMar / m * 100).toFixed(1)} %`);
});
test('os sítios conhecidos caem no continente e no oceano certos', () => {
  for (const [n, ...p] of [['Europa', [-8, 39.6], [-3.7, 40.4], [25, 62], [12.5, 42], [37.6, 55.7], [-19, 65], [22, 39.5], [15, 78.5], [-2, 53]], ['África', [31, 27], [17, -12], [47, -19], [3, 36], [-6, 32], [39, 8], [20, -33], [33, 26]], ['Ásia', [100, 60], [79, 22], [45, 24], [34, 29], [33, 39], [138, 36.5], [110, 0], [175, 67], [-173, 66], [102, 0], [35.3, 32]], ['América', [-100, 40], [-60, -10], [-40, 72], [-150, 65], [-80, 22], [-70, -50], [-100, 20]], ['Oceânia', [135, -25], [143, -6], [172, -43], [176, -39], [147, -42]], ['Antártida', [0, -80], [100, -75], [-80, -78]],
    ['oceano Atlântico', [-30, 40], [-20, 0], [-12, 38], [-40, 25], [-75, 15], [-90, 25], [0, -40], [-10, 60]], ['oceano Pacífico', [-150, 0], [170, 30], [-90, -30], [150, 10], [-130, 40], [115, 15], [160, -30], [-100, 5]], ['oceano Índico', [75, -20], [60, 10], [88, 10], [100, -30], [45, -30]], ['oceano Glacial Ártico', [0, 85], [-150, 75], [60, 82]], ['oceano Glacial Antártico', [0, -64], [-150, -65]]]) for (const [lo, la] of p) assert.equal(zona(lo, la), n, `${lo},${la}`);
});
test('lugares: nomes, dicas e distâncias fazem sentido', () => {
  for (const ano of [3, 7]) L.LUGARES[ano].forEach((T, niv) => {
    assert.equal(new Set(T.map(t => t.n)).size, T.length); assert.ok(T.length >= 9);
    for (const t of T) {
      assert.ok(t.dica.length > 8 && t.dica.length < 96 && /[.!?]$/.test(t.dica), t.n + ': ' + t.dica); if (ano === 3) assert.ok(t.dica.length < 84, t.n); const c = L.alvoDe(t); assert.equal(L.distancia(t, ...c), 0, t.n + ' longe de si próprio'); assert.equal(L.estrelasDe(ano, L.distancia(t, ...c)), 3);
      const longe = [L.volta(c[0] + 180), -c[1]]; assert.ok(L.distancia(t, ...longe) > 2000, t.n); assert.equal(L.estrelasDe(ano, L.distancia(t, ...longe)), 0, t.n); for (const q of [c, longe]) { const x = L.comenta(t, ...q, L.distancia(t, ...q), ano); assert.ok(!/undefined|NaN|null|  /.test(x) && x.length < 240, x); } assert.ok(!/undefined/.test(L.pergunta(t)));
    }
  });
});
test('distâncias, rumos e coordenadas', () => {
  const lx = [-9.1, 38.7]; assert.ok(Math.abs(L.km(lx, [-74, 40.7]) - 5420) < 60); assert.ok(Math.abs(L.km(lx, [-8.6, 41.15]) - 275) < 12); assert.ok(Math.abs(L.km([0, 90], [0, -90]) - 20015) < 5);
  assert.equal(L.rumo(lx, [-8.6, 50], 3), 'norte'); assert.equal(L.rumo(lx, [30, 38], 3), 'este'); assert.equal(L.rumo(lx, [-60, 10], 7), 'sudoeste'); assert.equal(L.rumo([170, 0], [-170, 0], 7), 'este'); assert.equal(L.escreve(0, 0), '0°, 0°'); assert.equal(L.escreve(-20, 180), '20° S, 180°'); assert.equal(L.escreve(39.6, -8.7), '40° N, 9° O');
  const lisboa = L.LUGARES[7][0][0]; assert.match(L.comenta(lisboa, -74, 40.7, L.distancia(lisboa, -74, 40.7), 7), /5400 km.*este.*39° N, 9° O/);
});
test('numa zona, só tem três estrelas quem acerta lá dentro ou na costa', () => {
  const af = L.LUGARES[3][0].find(t => t.z === 'africa'), e = (lo, la) => L.estrelasDe(3, L.distancia(af, lo, la), af.z); assert.equal(e(20, 0), 3); assert.equal(e(-18.5, 15), 3); assert.equal(e(-4, 40), 1); assert.equal(e(42, 22), 1); assert.equal(e(50, 24), 0); assert.equal(e(-60, 0), 0);
});
test('sorteio: seis diferentes, e dois oceanos no nível fácil do 3.º ano', () => {
  for (const ano of [3, 7]) for (let niv = 0; niv < 3; niv++) for (let k = 0; k < 20; k++) { const r = L.sorteia(Math.random, ano, niv); assert.equal(new Set(r.map(x => x.n)).size, 6); if (ano === 3 && !niv) assert.equal(r.filter(x => !L.AREAS[x.z].terra).length, 2); }
});
