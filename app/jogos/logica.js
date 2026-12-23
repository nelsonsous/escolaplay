// Lógica dos jogos, sem ecrã. Tudo o que se sorteia aqui tem solução; no sudoku e no cofre, só uma.
import { baralha, escolhe, num } from '../nucleo/util.js';

const intervalo = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i), entre = (r, a, b) => a + Math.floor(r() * (b - a + 1));

// ——————————————————— sudoku ———————————————————
const CX = { 4: [2, 2], 6: [3, 2], 9: [3, 3] }; // largura e altura de cada quadrado
export const quadrado = (n, i) => { const [w, a] = CX[n], l = Math.floor(i / n), c = i % n; return Math.floor(l / a) * (n / w) + Math.floor(c / w); };
export const medidas = n => CX[n];
const _v = {};
/** Casas que não podem ter o mesmo símbolo que a casa i. */
export const vizinhas = (n, i) => ((_v[n] ||= intervalo(0, n * n - 1).map(i => intervalo(0, n * n - 1).filter(j => j !== i && (Math.floor(i / n) === Math.floor(j / n) || i % n === j % n || quadrado(n, i) === quadrado(n, j))))))[i];
export const candidatos = (g, n, i) => { const u = new Set(vizinhas(n, i).map(j => g[j])); return intervalo(1, n).filter(v => !u.has(v)); };
/** Próxima casa que se descobre só a pensar. como: 'unico' (só cabe um símbolo) ou a zona onde o símbolo só tem um lugar. */
export function passoLogico(g, n) {
  const vaz = intervalo(0, n * n - 1).filter(i => !g[i]), C = new Map(vaz.map(i => [i, candidatos(g, n, i)]));
  for (const [i, c] of C) if (c.length === 1) return { i, v: c[0], como: 'unico' };
  for (const [nome, z] of [['quadrado', i => quadrado(n, i)], ['linha', i => Math.floor(i / n)], ['coluna', i => i % n]]) for (let k = 0; k < n; k++) for (let v = 1; v <= n; v++) { const s = vaz.filter(i => z(i) === k && C.get(i).includes(v)); if (s.length === 1) return { i: s[0], v, como: nome }; }
  return null;
}
/** Resolve sem adivinhar; devolve a grelha cheia ou nada. */
export function resolve(g0, n) { const g = [...g0]; for (;;) { if (g.every(Boolean)) return g; const p = passoLogico(g, n); if (!p) return null; g[p.i] = p.v; } }
export function fazSudoku(r, n, vazias) {
  const [w, a] = CX[n], ordem = (grupos, k) => baralha(intervalo(0, grupos - 1), r).flatMap(b => baralha(intervalo(0, k - 1), r).map(x => b * k + x)), L = ordem(n / a, a), C = ordem(n / w, w), S = baralha(intervalo(1, n), r);
  const sol = L.flatMap(l => C.map(c => S[(w * (l % a) + Math.floor(l / a) + c) % n])), g = [...sol]; let falta = vazias;
  for (const i of baralha(intervalo(0, n * n - 1), r)) { if (!falta) break; const v = g[i]; g[i] = 0; if (resolve(g, n)) falta--; else g[i] = v; }
  return { n, g, sol };
}

// ——————————————————— cofre ———————————————————
const alg = x => [...String(Math.abs(x))].map(Number), soma = l => l.reduce((a, b) => a + b, 0), primo = x => { if (x < 2) return false; for (let i = 2; i * i <= x; i++) if (x % i === 0) return false; return true; }, quadradoP = x => Number.isInteger(Math.sqrt(x));
const CASA = { 2: ['das dezenas', 'das unidades'], 3: ['das centenas', 'das dezenas', 'das unidades'], 4: ['dos milhares', 'das centenas', 'das dezenas', 'das unidades'] };
export const COFRE = { 3: [[10, 99, 3, 4], [100, 999, 4, 5], [1000, 9999, 4, 6]], 7: [[10, 99, 3, 4], [100, 999, 4, 5], [-99, 99, 4, 5]] };
/** Todas as pistas verdadeiras para o segredo s. k: tipo (não se repete no mesmo cofre). */
function pistasDe(s, ano, niv, r) {
  const P = [], d = alg(s), n = d.length, N = CASA[n], p = (k, t, f) => { if (f(s)) P.push({ k, t, f }); }, dez = 10 ** (n - 1), nat = ano === 3 || niv < 2;
  const ab = escolhe([1, 2, 3], r) * dez / (n === 2 ? 1 : 2) * (n === 2 ? 10 : 1), ba = Math.ceil(s / (dez / (n > 2 ? 2 : 1))) * (dez / (n > 2 ? 2 : 1));
  if (nat) {
    p('par', 'É um número **par**.', x => x % 2 === 0); p('par', 'É um número **ímpar**.', x => x % 2 !== 0);
    const a = Math.max(10 ** (n - 1), ba - ab), b = ba + escolhe([1, 2], r) * (dez / (n > 2 ? 2 : 1)); p('maior', `É maior do que **${num(a)}**.`, x => x > a); p('menor', `É menor do que **${num(b)}**.`, x => x < b);
    p('soma', `A soma dos algarismos é **${soma(d)}**.`, x => soma(alg(x)) === soma(d));
    for (let i = 0; i < n; i++) p('casa', `O algarismo ${N[i]} é **${d[i]}**.`, x => alg(x)[i] === d[i]);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) {
      p('dobro', `O algarismo ${N[i]} é o **dobro** do ${N[j]}.`, x => { const e = alg(x); return e[j] > 0 && e[i] === 2 * e[j]; }); p('compara', `O algarismo ${N[i]} é **maior** do que o ${N[j]}.`, x => { const e = alg(x); return e[i] > e[j]; });
      p('mais', `O algarismo ${N[i]} tem **mais ${d[i] - d[j]}** do que o ${N[j]}.`, x => { const e = alg(x); return d[i] > d[j] && e[i] - e[j] === d[i] - d[j]; });
    }
    p('iguais', n === 2 ? 'Os dois algarismos são **iguais**.' : 'Os algarismos são **todos diferentes**.', x => { const q = new Set(alg(x)).size; return n === 2 ? q === 1 : q === n; });
    p('cinco', 'Acaba em **0** ou em **5**.', x => x % 5 === 0);
    if (n > 2) { const c = dez, a0 = Math.floor(s / c + .5) * c; p('arred', `Arredondado ${n === 3 ? 'às centenas' : 'aos milhares'} dá **${num(a0)}**.`, x => Math.floor(x / c + .5) * c === a0); }
  }
  if (ano === 3 && n === 2) for (const k of [3, 4, 6, 7, 8, 9]) p('tabuada', `Está na **tabuada do ${k}**.`, x => x % k === 0 && x <= 10 * k);
  if (ano === 7 && nat) {
    for (const k of [3, 4, 6, 7, 8, 9, 11, 12, 15]) { p('mult', `É **múltiplo de ${k}**.`, x => x % k === 0); if (s % k) p('resto', `Dividido por ${k} dá **resto ${s % k}**.`, x => x % k === s % k); }
    p('primo', 'É um número **primo**.', primo); p('quad', 'É um **quadrado perfeito**.', quadradoP); p('cubo', 'É um **cubo perfeito**.', x => Number.isInteger(Math.round(Math.cbrt(x) * 1e9) / 1e9));
    for (const k of [96, 84, 72, 60, 90, 120, 360, 720]) p('div', `É **divisor de ${k}**.`, x => k % x === 0);
    if (n === 3) p('meio', 'O algarismo do meio é a **soma** dos outros dois.', x => { const e = alg(x); return e[1] === e[0] + e[2]; });
  }
  if (!nat) { // inteiros de −99 a 99
    const m = Math.abs(s), t = (Math.floor(s / 10) + escolhe([-2, -1, 0], r)) * 10, u = (Math.floor(s / 10) + escolhe([1, 2, 3], r)) * 10, q = escolhe([20, 30, 40, 50], r);
    p('sinal', 'É um número **negativo**.', x => x < 0); p('sinal', 'É um número **positivo**.', x => x > 0); p('maior', `É maior do que **${num(t)}**.`, x => x > t); p('menor', `É menor do que **${num(u)}**.`, x => x < u);
    for (const k of [3, 4, 5, 6, 7, 8, 9, 11]) p('vabs', `O seu **valor absoluto** é múltiplo de ${k}.`, x => x % k === 0);
    p('sim', `O seu **simétrico** é ${-s > q ? 'maior' : 'menor'} do que ${q}.`, x => -s > q ? -x > q : -x < q); p('soma0', `Somado com ${q} dá um número **${s + q > 0 ? 'positivo' : 'negativo'}**.`, x => s + q > 0 ? x + q > 0 : x + q < 0 && s + q < 0);
    p('quadm', `O seu **quadrado** é ${m * m > 1000 ? 'maior' : 'menor'} do que ${num(1000)}.`, x => m * m > 1000 ? x * x > 1000 : x * x < 1000); p('soma', `A soma dos seus algarismos é **${soma(d)}**.`, x => soma(alg(x)) === soma(d)); p('vpar', `É um número **${m % 2 ? 'ímpar' : 'par'}**.`, x => Math.abs(x % 2) === m % 2);
    p('dobron', `O seu dobro é ${2 * s > -60 ? 'maior' : 'menor'} do que **−60**.`, x => 2 * s > -60 ? 2 * x > -60 : 2 * x < -60 && 2 * s < -60);
  }
  return P;
}
const NUMEROS = ['mult', 'resto', 'primo', 'quad', 'cubo', 'div']; // no 7.º ano estas pistas saem primeiro
export function fazCofre(r, ano, niv) {
  const [a, b, pmin, pmax] = COFRE[ano][niv], U = intervalo(a, b).filter(x => Math.abs(x) >= 10);
  for (;;) {
    const s = escolhe(U, r), T = baralha(pistasDe(s, ano, niv, r), r), forte = x => NUMEROS.includes(x.k); let R = U; if (ano === 7 && niv < 2) T.sort((x, y) => forte(y) - forte(x)); const L = [], usados = new Set();
    for (const p of T) { if (R.length === 1 || L.length === pmax) break; if (usados.has(p.k)) continue; const q = R.filter(p.f); if (q.length > R.length * .8 || (q.length === 1 && L.length < pmin - 1)) continue; L.push(p); usados.add(p.k); R = q; }
    if (R.length !== 1) continue;
    for (let i = L.length - 1; i >= 0; i--) { const M = L.filter((_, j) => j !== i); if (U.filter(x => M.every(p => p.f(x))).length === 1) L.splice(i, 1); } // tira as que não fazem falta
    if (L.length < pmin) continue;
    const largura = p => U.filter(p.f).length; L.sort((x, y) => largura(y) - largura(x)); return { s, pistas: L.map(({ t, f }) => ({ t, f })), n: String(Math.abs(b)).length, sinal: a < 0 };
  }
}

// ——————————————————— alvo ———————————————————
/** Faz uma conta com as regras do jogo; devolve nada quando não é permitida. */
export function opera(a, op, b, negativos) { const v = op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : b && a % b === 0 ? a / b : null; return v == null || (!negativos && v < 0) || Math.abs(v) > 9999 ? null : v + 0; }
export const ALVO = {
  3: [{ q: 3, de: [1, 10], ops: '+−', t: [6, 30], min: 2 }, { q: 4, de: [2, 10], ops: '+−×', t: [12, 60], min: 2 }, { q: 4, de: [2, 12], ops: '+−×', t: [30, 100], min: 3 }],
  7: [{ q: 4, de: [2, 12], ops: '+−×÷', t: [20, 100], min: 3 }, { q: 4, de: [-9, 9], ops: '+−×', t: [-60, 60], min: 3, neg: 1 }, { q: 5, de: [2, 15], ops: '+−×÷', t: [100, 500], min: 4 }],
};
export function fazAlvo(r, ano, niv) {
  const C = ALVO[ano][niv];
  for (;;) {
    const nums = Array.from({ length: C.q }, () => { let x; do x = entre(r, ...C.de); while (!x || Math.abs(x) === 1); return x; }); if (new Set(nums).size < C.q || (C.neg && nums.filter(x => x < 0).length < 2)) continue;
    let L = [...nums]; const passos = [], usa = new Set(); let mau = false;
    for (let k = 0; k < C.min; k++) { const [a, b, ...resto] = baralha(L, r), op = escolhe([...C.ops], r), v = opera(a, op, b, C.neg); if (v == null || v === a || v === b || (v === 0)) { mau = true; break; } passos.push({ a, op, b, v }); usa.add(op); L = [...resto, v]; if (k < C.min - 1 && !resto.length) { mau = true; break; } }
    if (mau) continue; const alvo = passos.at(-1).v; if (alvo < C.t[0] || alvo > C.t[1] || nums.includes(alvo) || (C.ops.includes('×') && !usa.has('×') && !usa.has('÷'))) continue;
    if (passos.some((p, i) => i < passos.length - 1 && !passos.slice(i + 1).some(q => q.a === p.v || q.b === p.v))) continue; // todas as contas têm de servir para alguma coisa
    if (C.neg && alvo > 0 && r() < .6) continue;
    if (nums.some((a, i) => nums.some((b, j) => i !== j && [...C.ops].some(op => opera(a, op, b, C.neg) === alvo)))) continue; // uma só conta seria fácil de mais
    return { nums, alvo, passos, ops: [...C.ops], neg: !!C.neg };
  }
}

// ——————————————————— a olho ———————————————————
const fr = (a, b) => ({ t: `{${a}/${b}}`, v: a / b });
/** Rondas para pôr um número na reta. { t: texto, v: valor, a, b: pontas, marcas: ajudas depois de responder } */
export function rondasReta(r, ano, niv, n = 6) {
  const de = (a, b, f) => ({ a, b, f }), T = {
    3: [[de(0, 100, () => entre(r, 4, 96)), de(0, 20, () => entre(r, 2, 18))], [de(0, 1000, () => entre(r, 5, 95) * 10), de(0, 1, () => escolhe([fr(1, 2), fr(1, 4), fr(3, 4), fr(1, 3), fr(2, 3), fr(1, 5), fr(4, 5), fr(1, 10)], r))], [de(0, 10000, () => entre(r, 5, 95) * 100), de(0, 1000, () => entre(r, 21, 979)), de(0, 2, () => escolhe([fr(1, 2), fr(3, 2), fr(5, 4), fr(3, 4), fr(4, 3)], r))]],
    7: [[de(-10, 10, () => escolhe([-8, -7, -6, -4, -3, -2, 3, 4, 6, 7, 9, -9], r)), de(-100, 100, () => entre(r, -19, 19) * 5)], [de(0, 1, () => escolhe([fr(3, 8), fr(5, 6), fr(2, 7), fr(7, 10), { t: '0,15', v: .15 }, { t: '62 %', v: .62 }, { t: '0,9', v: .9 }, { t: '8 %', v: .08 }, fr(4, 9), { t: '0,35', v: .35 }], r)), de(-5, 5, () => escolhe([-4.5, -2.5, 1.5, 3.5, -.5, -3.25, 2.75], r))], [de(-2, 2, () => escolhe([{ t: '−{5/4}', v: -1.25 }, { t: '−0,8', v: -.8 }, { t: '{7/4}', v: 1.75 }, { t: '−{1/3}', v: -1 / 3 }, { t: '{5/3}', v: 5 / 3 }, { t: '−1,6', v: -1.6 }, { t: '0,45', v: .45 }], r)), de(0, 100, () => escolhe([{ t: '2⁵', v: 32 }, { t: '7²', v: 49 }, { t: '3⁴', v: 81 }, { t: '4³', v: 64 }, { t: '5²', v: 25 }, { t: '√900', v: 30 }, { t: '8²', v: 64 }], r))]],
  }[ano][niv], L = [], vistos = new Set();
  for (let i = 0; L.length < n && i < 400; i++) { const c = T[L.length % T.length], x = c.f(), y = typeof x === 'number' ? { t: num(x), v: x } : x, k = y.t + c.b; if (vistos.has(k) || Math.abs((y.v - c.a) / (c.b - c.a) - .5) < .02 && r() < .8) continue; vistos.add(k); L.push({ ...y, a: c.a, b: c.b }); }
  return L;
}
/** Quantidade para estimar e os lugares das bolas (0 a 1), sem se tocarem. */
export function bolas(r, n) { const P = [], d = .74 / Math.sqrt(n); let m = d; for (let i = 0; P.length < n; i++) { if (i % 400 === 399) m *= .94; const p = [.05 + r() * .9, .05 + r() * .9]; if (P.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > m)) P.push(p); } return { P, d: m }; }
/** 3 estrelas até 4 % de erro, 2 até 9 %, 1 até 18 %. */
export const pontaria = erro => erro <= .04 ? 3 : erro <= .09 ? 2 : erro <= .18 ? 1 : 0;

// ——————————————————— palavra escondida ———————————————————
const TROCA = { s: 'zçx', ç: 's', z: 'sx', x: 'zs', c: 'sq', q: 'c', g: 'j', j: 'g', o: 'u', u: 'o', e: 'i', i: 'e', b: 'v', v: 'b', m: 'n', n: 'm', r: 'l', l: 'r', t: 'd', d: 't', p: 'b', f: 'v', á: 'a', à: 'á', ã: 'a', â: 'a', é: 'e', ê: 'e', í: 'i', ó: 'o', ô: 'o', õ: 'o', ú: 'u' };
/** Letras da palavra, baralhadas, com «extra» letras a mais das que se costumam trocar. */
export function letras(r, palavra, extra = 0) {
  const p = [...palavra.toLowerCase()], mais = []; for (const c of baralha(p, r)) { if (mais.length >= extra) break; const t = TROCA[c]; if (t) { const x = escolhe([...t], r); if (!p.includes(x) && !mais.includes(x)) mais.push(x); } }
  let l; const todas = [...p, ...mais]; do l = baralha(todas, r); while (todas.length > 2 && new Set(todas).size > 1 && l.slice(0, p.length).join('') === p.join('')); return l;
}
