// Problemas passo a passo: os números, o apoio, a conta «por partes» e a escolha do que vem a seguir. Sem ecrã, para se poder testar.
// p.prob = { niv: {tema: 1…4}, hist: {tema: [[modelo, ajudas, nível]… últimos 6]}, u: [últimos modelos], v: [os que custaram], n: quantos resolveu }
// ajudas: soma das etapas em que precisou de ajuda (1 ler, 2 pensar, 4 calcular, 8 responder)
import { MODELOS, TEMAS, ACOES, escreve, hora, dura } from '../../conteudo/problemas.js';
import { dado } from './dado.js';
import { num } from './util.js';

const porId = new Map(MODELOS.map(m => [m.id, m])), TEMPO = ['avancar', 'passar', 'recuar'], MIN = { dois: 2 };
export const LER = 1, PENSAR = 2, CALCULAR = 4, RESPONDER = 8;

/** Parte «Venderam-se [a] maçãs.» em pedaços: texto e números {k}. */
const pedacos = (f, v, t) => f.split(/(\[\w\])/).filter(Boolean).map(x => { const k = x.match(/^\[(\w)\]$/)?.[1]; return k ? { k, s: escreve(v[k], t[k]) } : x; });

/** Faz um problema. O mesmo modelo, nível e semente dão sempre o mesmo. */
export function problema(id, nivel, semente) {
  const m = porId.get(id), n = Math.min(m.niv[1], Math.max(m.niv[0], nivel)), s = dado(`${id}.${n}.${semente}`), t = m.t || {}; let v, i = 0; do v = { ...m.v(n, s) }; while (new Set(Object.values(v)).size < Object.keys(v).length && ++i < 60); // nunca dois números iguais na mesma história
  const dados = Object.keys(v);
  const passos = m.passos.map(([acao, x, y, r, porque, q], i) => { v[r] = ACOES[acao].faz(v[x], v[y]); return { i, acao, x, y, r, porque, q }; }), frases = [...m.conto], nomes = { ...m.n };
  if (nivel > 2 && s.sim(.65)) { const [f, diz, [a, b]] = m.extra, livres = Array.from({ length: b - a + 1 }, (_, i) => a + i).filter(x => !Object.values(v).includes(x)), onde = s.int(1, frases.length); if (livres.length) { v.x = s.um(livres); nomes.x = diz; frases.splice(onde, 0, f); } }
  const [antes, alvo, depois] = m.pergunta.split(/[{}]/), r = passos.at(-1).r;
  return { id, tema: m.tema, cena: m.cena, nivel: n, v, t, nomes, dados, passos, quem: m.quem, frases: frases.map(f => pedacos(f, v, t)), pergunta: { antes, alvo, depois, txt: antes + alvo + depois }, resp: m.resp.map(x => x.replace('#', escreve(v[r], t[r]))), certa: v[r], tipo: t[r] || 'n' };
}

/** A conta de um passo, sem o resultado. */
export function conta(P, { acao, x, y }) {
  const e = k => TEMPO.includes(acao) ? escreve(P.v[k], P.t[k]) : num(P.v[k]);
  return acao === 'passar' ? [e(y), '→', e(x)] : [e(x), ACOES[acao].s, e(y)];
}

/** O desenho de um passo em barras. sabe: já com o resultado no lugar do «?». */
export function desenho(P, { acao, x, y, r }, sabe) {
  const f = k => TEMPO.includes(acao) ? escreve(P.v[k], P.t[k]) : P.v[k], X = f(x), Y = f(y), R = sabe ? f(r) : '?', d = o => ({ v: 'modelo', ...o });
  return d({ juntar: { tipo: 'juntar', partes: [X, Y], total: R }, tirar: { tipo: 'tirar', total: X, tirou: Y, resta: R }, comparar: { tipo: 'comparar', a: X, b: Y, dif: R, quem: P.quem }, completar: { tipo: 'juntar', partes: [Y, R], total: X }, grupos: { tipo: 'grupos', n: X, cada: Y, total: R }, repartir: { tipo: 'grupos', n: Y, cada: R, total: X }, agrupar: { tipo: 'agrupar', n: R, cada: Y, total: X },
    avancar: { tipo: 'tempo', de: X, dura: Y, ate: R }, passar: { tipo: 'tempo', de: Y, dura: R, ate: X }, recuar: { tipo: 'tempo', de: R, dura: Y, ate: X } }[acao]);
}

/** O que a história tem, para quem escolheu outra ação. */
export const PISTAS = {
  juntar: 'Há duas partes na história. Queres saber o todo.', tirar: 'Há um todo na história e uma parte que sai.', comparar: 'Há duas quantidades na história. Queres a diferença entre elas.', completar: 'Sabes até onde se quer chegar e o que já há. Queres o que falta.',
  grupos: 'Há grupos na história, todos com a mesma quantidade.', repartir: 'Há um total na história, para dividir em partes iguais.', agrupar: 'Sabes o total e quantos vão em cada grupo. Queres saber quantos grupos dá.',
  avancar: 'Sabes a hora em que começa e a duração. Queres a hora em que acaba.', passar: 'Sabes as duas horas. Queres o tempo entre elas.', recuar: 'Sabes a hora em que acaba e a duração. Queres a hora em que começa.',
};
const OUTRA = { juntar: 'tirar', tirar: 'juntar', comparar: 'juntar', completar: 'juntar', grupos: 'juntar', repartir: 'grupos', agrupar: 'grupos', avancar: 'recuar', recuar: 'avancar', passar: 'avancar' }, ORDEM = ['+', '−', '×', '÷'];
/** Ações para escolher: duas no nível 1, depois todas. Ficam sempre pela mesma ordem, e nunca há duas com a mesma conta. */
export function opcoes({ acao }, nivel) {
  if (nivel < 2) return [acao, OUTRA[acao]].sort((a, b) => TEMPO.includes(acao) ? TEMPO.indexOf(a) - TEMPO.indexOf(b) : ORDEM.indexOf(ACOES[a].s) - ORDEM.indexOf(ACOES[b].s));
  return TEMPO.includes(acao) ? TEMPO : ORDEM.map(s => ACOES[acao].s === s ? acao : ['juntar', 'tirar', 'grupos', 'repartir'].find(a => ACOES[a].s === s));
}

// ——— a conta «por partes» ———
// Cada linha: a (texto antes do espaço), b (depois), r (o que se escreve), k (n número, h hora, m minutos, H horas, d duração), rev (o que aparece na reta), d (o que se pede, no balão)
const vez = (i, n) => i ? i === n - 1 ? 'Por fim, ' : 'Agora, ' : 'Vamos por partes. Primeiro, ', SETA = 'O desenho ajuda. Onde vai parar a seta?';
const casas = n => String(n).split('').map((d, i, l) => d * 10 ** (l.length - 1 - i)).filter(Boolean);
function parcelas(x, y, mais) {
  const c = casas(y); if (c.length > 1) return c; const u = 10 ** (String(y).length - 1), k = y / u, f = mais ? 10 - x % 10 : x % 10;
  return u === 1 ? (f && f < y && f < 10 ? [f, y - f] : [y]) : k === 1 ? [y] : k < 4 ? Array(k).fill(u) : k === 4 ? [2 * u, 2 * u] : k === 5 ? [3 * u, 2 * u] : [5 * u, (k - 5) * u];
}
function porCasas(x, y, s) {
  const d = s === '+' ? 1 : -1, c = parcelas(x, y, d > 0); let a = x;
  return { linhas: c.map((k, i) => { const r = a + d * k, l = { a: `${num(a)} ${s} ${num(k)} =`, r, rev: [i + 1], d: c.length > 1 ? `${vez(i, c.length)}${d > 0 ? 'junta' : 'tira'} ${num(k)}.` : SETA }; a = r; return l; }), reta: { ini: x, saltos: c.map(k => [d * k, s + num(k)]), esconde: c.map((_, i) => i + 1) } };
}
function ate(x, y) {
  const p = [y]; for (const u of [10, 100, 1000]) { const a = p.at(-1), b = Math.ceil(a / u) * u; if (b > a && b < x) p.push(b); } if (p.at(-1) < x) p.push(x);
  const g = p.slice(1).map((b, i) => b - p[i]), linhas = g.map((r, i) => ({ a: `${num(p[i])} +`, b: `= ${num(p[i + 1])}`, r, rev: ['s' + (i + 1)], d: i ? `E de ${num(p[i])} até ${num(p[i + 1])}?` : `Quanto falta de ${num(p[0])} até ${num(p[1])}?` })); if (g.length > 1) linhas.push({ a: `${g.map(num).join(' + ')} =`, r: x - y, rev: [], d: 'Agora junta os saltos.' });
  return { linhas, reta: { ini: y, saltos: g.map(r => [r, '+' + num(r)]), esconde: g.map((_, i) => 's' + (i + 1)) } };
}
function vezes(g, k) {
  if (g < 6) return { linhas: Array.from({ length: g - 1 }, (_, i) => ({ a: `${i + 2} × ${k} =`, r: (i + 2) * k, rev: [i + 2], d: `${i ? '' : 'Um grupo já está. '}E\u00a0${i + 2} grupos?` })), reta: { ini: 0, saltos: Array(g).fill([k, '+' + k]), esconde: Array.from({ length: g - 1 }, (_, i) => i + 2) } };
  const a = 5 * k, b = (g - 5) * k; return { linhas: [{ a: `5 × ${k} =`, r: a, rev: [1], d: 'Vamos por partes. Primeiro, 5 grupos.' }, { a: `${g - 5} × ${k} =`, r: b, rev: [], d: g > 6 ? `Agora, os outros ${g - 5} grupos.` : 'Agora, o grupo que falta.' }, { a: `${a} + ${b} =`, r: a + b, rev: [2], d: 'Junta as duas partes.' }], reta: { ini: 0, saltos: [[a, `5 × ${k}`], [b, `${g - 5} × ${k}`]], esconde: [1, 2] } };
}
function divide(D, d, grupos) {
  const q = D / d, um = i => `${grupos ? `${i} grupos` : `${i} para cada um`}: ${(i - 1) * d} + ${d} =`;
  if (q < 6) return { linhas: [...Array.from({ length: q - 1 }, (_, i) => ({ a: um(i + 2), r: (i + 2) * d, rev: [i + 2], d: grupos ? 'Faz mais um grupo.' : 'Dá mais um a cada um.' })), { a: `Chegaste a ${D}. ${D} ÷ ${d} =`, r: q, rev: [], d: 'Conta os saltos. Quantos foram?', ja: 'Conta os saltos. Quantos foram?' }], reta: { ini: 0, saltos: Array(q).fill([d, '+' + d]), esconde: Array.from({ length: q - 1 }, (_, i) => i + 2) } };
  const a = 5 * d, b = D - a; return { linhas: [{ a: `5 × ${d} =`, r: a, rev: [1], d: `Vamos por partes. Primeiro, 5 vezes ${d}.` }, { a: `${D} − ${a} =`, r: b, rev: [], d: 'Quanto falta dividir?' }, { a: `${b} ÷ ${d} =`, r: q - 5, rev: [], d: 'Divide o que falta.' }, { a: `5 + ${q - 5} =`, r: q, rev: [], d: 'Junta as duas partes.' }], reta: { ini: 0, saltos: [[a, `5 × ${d}`], [b, `? × ${d}`]], esconde: [1] } };
}
function relogio(t, d, s) {
  const mais = s === '+' ? 1 : -1, H = d - d % 60, M = d % 60, passos = []; let a = t; if (H) { passos.push(H); a += mais * H; }
  const f = mais > 0 ? (60 - a % 60) % 60 : a % 60; if (M) f && M > f ? passos.push(f, M - f) : passos.push(M); a = t;
  return { linhas: passos.map((k, i) => { const r = a + mais * k, l = { a: `${hora(a)} ${s} ${dura(k)} =`, r, k: 'h', rev: [i + 1], d: passos.length > 1 ? `${vez(i, passos.length)}${mais > 0 ? 'junta' : 'tira'} ${dura(k)}.` : SETA }; a = r; return l; }), reta: { ini: t, horas: true, saltos: passos.map(k => [mais * k, s + dura(k)]), esconde: passos.map((_, i) => i + 1) } };
}
function entre(a, b) {
  const p = [a], c = Math.ceil(a / 60) * 60, f = Math.floor(b / 60) * 60, meia = Math.floor(a / 60) * 60 + 30;
  if ((b - a) % 60 === 0) for (let x = a + 60; x < b; x += 60) p.push(x); // horas inteiras: de hora em hora, sem parar na meia hora
  else { if (c > a && c < b) p.push(c); if (f > p.at(-1) && f < b) p.push(f); if (p.length === 1 && a < meia && meia < b) p.push(meia); }
  p.push(b);
  const g = p.slice(1).map((x, i) => x - p[i]), linhas = g.map((r, i) => ({ a: `Das ${hora(p[i])} às ${hora(p[i + 1])}:`, r: r % 60 ? r : r / 60, k: r % 60 ? r > 60 ? 'd' : 'm' : 'H', rev: ['s' + (i + 1)], d: g.length < 2 ? 'Quanto tempo dura este salto?' : i ? `E das ${hora(p[i])} às ${hora(p[i + 1])}?` : `Vamos por partes. Primeiro, até às ${hora(p[1])}.`, ja: `Até às ${hora(p[i])} já está. E daí às ${hora(p[i + 1])}?` })); if (g.length > 1) linhas.push({ a: `${g.map(dura).join(' + ')} =`, r: (b - a) % 60 ? b - a : (b - a) / 60, k: (b - a) % 60 ? b - a > 59 ? 'd' : 'm' : 'H', rev: [], d: 'Agora junta os tempos.' });
  return { linhas, reta: { ini: a, horas: true, saltos: g.map(r => [r, '+' + dura(r)]), esconde: g.map((_, i) => 's' + (i + 1)) } };
}
/** Um caminho mais curto para a conta de um passo: linhas para completar e a reta que se vai enchendo. */
export function partes(P, { acao, x, y }) {
  const X = P.v[x], Y = P.v[y], o = { juntar: () => porCasas(X, Y, '+'), tirar: () => porCasas(X, Y, '−'), comparar: () => porCasas(X, Y, '−'), completar: () => ate(X, Y), grupos: () => vezes(X, Y), repartir: () => divide(X, Y), agrupar: () => divide(X, Y, true), avancar: () => relogio(X, Y, '+'), recuar: () => relogio(X, Y, '−'), passar: () => entre(Y, X) }[acao]();
  o.linhas.forEach(l => { l.k ||= 'n'; l.b ||= ''; }); o.reta.v = 'saltos'; return o;
}
/** Como se escreve a resposta de um passo: n número, h hora, d duração com horas, m só minutos; e a unidade. */
export const forma = (P, { r }) => { const t = P.t[r]; return { k: t === 'h' ? 'h' : t === 'd' ? P.v[r] > 59 ? 'd' : 'm' : 'n', uni: t === 'e' ? '€' : t === 'c' ? 'cm' : '' }; };

/** A conta ao contrário, para confirmar o resultado. */
export function prova(P, { acao, x, y, r }) {
  const e = k => num(P.v[k]), t = k => escreve(P.v[k], P.t[k]);
  return { juntar: () => `${e(r)} − ${e(y)} = ${e(x)}`, tirar: () => `${e(r)} + ${e(y)} = ${e(x)}`, comparar: () => `${e(y)} + ${e(r)} = ${e(x)}`, completar: () => `${e(y)} + ${e(r)} = ${e(x)}`, grupos: () => `${e(r)} ÷ ${e(x)} = ${e(y)}`, repartir: () => `${e(y)} × ${e(r)} = ${e(x)}`, agrupar: () => `${e(r)} × ${e(y)} = ${e(x)}`,
    avancar: () => `Das ${t(x)} às ${t(r)} ${passam(P.v[y])}.`, passar: () => `${t(y)} + ${t(r)} = ${t(x)}`, recuar: () => `${t(r)} + ${t(y)} = ${t(x)}` }[acao]();
}
const passam = d => (d === 60 ? 'passa ' : 'passam ') + dura(d);

// ——— o que o Pip diz ———
const val = (P, k) => `**${escreve(P.v[k], P.t[k])}**`;
/** As frases do balão que mudam com o problema. O ecrã diz uma de cada vez; para a voz gravada são precisas todas (falas). */
export const FALA = {
  marcada: n => `A pergunta já está marcada. Toca ${n > 1 ? 'nos **números** que faltam' : 'no **número** que falta'}.`,
  destaca: (P, k) => `Este número diz-te: **${P.nomes[k]}**. Toca nele.`,
  amais: P => `Esse número diz ${P.nomes.x}. A pergunta não precisa dele.`,
  numero: (P, k, n) => `${val(P, k)} é: ${P.nomes[k]}. Falta ${n > 1 ? 'mais do que um número' : 'um número'}.`,
  falta: P => `Para essa ainda te falta um número: ${P.nomes.s}. Descobre-o primeiro.`,
  escondida: P => `Ainda não sabes isto: **${P.nomes.s}**. Que pergunta o descobre?`,
  outraVez: x => `${PISTAS[x.acao]} Vê outra vez.`,
  comeca: (P, k) => `Começa por ${val(P, k)}.`,
  resultado: (P, x, mais) => `${val(P, x.r)}: ${P.nomes[mais ? 's' : 'r']}.${mais ? ' Este número novo ajuda-te na pergunta que falta.' : ''}`,
  acoes: P => P.passos.map((y, i) => `${P.passos.length > 1 ? `${i + 1}.º ` : ''}**${ACOES[y.acao].n}**: ${P.nomes[y.r]}.`).join(' '),
  contas: P => `Contas: **${P.passos.map(y => conta(P, y).join(' ')).join('**. Depois, **')}**.`,
};
/** Tudo o que o balão pode dizer num problema. */
export const falas = P => [...P.dados.flatMap(k => [FALA.destaca(P, k), FALA.numero(P, k, 1), FALA.numero(P, k, 2)]), P.nomes.x && FALA.amais(P), P.nomes.s && FALA.falta(P), P.nomes.s && FALA.escondida(P), FALA.acoes(P), FALA.contas(P),
  ...P.passos.flatMap((x, i) => [x.porque, PISTAS[x.acao], FALA.outraVez(x), FALA.comeca(P, x.x), FALA.comeca(P, x.y), FALA.resultado(P, x, i < P.passos.length - 1), ...partes(P, x).linhas.flatMap(l => [l.d, l.ja])])].filter(Boolean);

// ——— nível, apoio e escolha ———
export const nivelDe = (p, t) => Math.max(MIN[t] || 1, p.prob?.niv?.[t] || 1);
/** O apoio de cada etapa: o nível do tema, menos um onde a ajuda foi precisa duas vezes nos últimos cinco. */
export function apoioDe(p, t, nivel = nivelDe(p, t)) {
  const l = (p.prob?.hist?.[t] || []).slice(-5), f = b => Math.max(1, nivel - (l.filter(e => e[1] & b).length > 1 ? 1 : 0));
  return { ler: f(LER), pensar: f(PENSAR), calcular: f(CALCULAR), responder: f(RESPONDER) };
}
/** Guarda um problema resolvido. Devolve +1 se o tema subiu de nível, −1 se desceu, 0 se ficou. */
export function anota(p, P, ajudas) {
  const b = (p.prob ||= { niv: {}, hist: {}, u: [], v: [], n: 0 }), l = (b.hist[P.tema] ||= []), n = nivelDe(p, P.tema), custou = !!(ajudas & (PENSAR | CALCULAR));
  l.push([P.id, ajudas, P.nivel]); if (l.length > 6) l.shift(); b.n++; b.u = [...b.u.filter(x => x !== P.id), P.id].slice(-6); b.v = b.v.filter(x => x !== P.id); if (custou) b.v = [...b.v, P.id].slice(-6);
  const dois = l.filter(e => e[2] === n).slice(-2), so = f => dois.length === 2 && dois.every(f); let d = 0;
  if (n < 4 && so(e => !(e[1] & ~RESPONDER))) d = 1; else if (n > (MIN[P.tema] || 1) && so(e => (e[1] & PENSAR) && (e[1] & CALCULAR))) d = -1;
  if (d) { b.niv[P.tema] = n + d; b.hist[P.tema] = l.map(([i, a]) => [i, d > 0 ? 0 : a, 0]); } return d;
}
/** Quantas histórias de cada modelo e nível têm a voz gravada. Com a voz ligada, os números saem dessas, à vez. */
export const GRAVADAS = 4;
export const semente = (p, s) => p.def?.voz === false ? s.int(1, 1e9) : 1 + (p.prob?.n || 0) % GRAVADAS;
/** Dois passos: só depois de ganhar mão nas contas de um passo. */
export const podeDois = p => ['juntar', 'tirar', 'comparar'].some(t => nivelDe(p, t) > 2) || nivelDe(p, 'dois') > 2 || !!p.prob?.hist?.dois?.length;
const aoAcaso = (s, l, peso) => { const w = l.map(peso), T = w.reduce((a, b) => a + b, 0); let x = s() * T; return l[w.findIndex(k => (x -= k) < 0)] || l.at(-1); };
/** Escolhe o próximo problema: { id, nivel }. feitos: os desta sessão; leve: um pouco mais fácil. */
export function escolhe(p, s, { tema, feitos = [], dois = false, leve = false } = {}) {
  const b = { hist: {}, u: [], v: [], ...p.prob }, jaTema = new Set(feitos.map(i => porId.get(i).tema));
  const ajuda = t => { const l = b.hist[t] || []; return l.length ? l.filter(e => e[1] & (PENSAR | CALCULAR)).length / l.length : 0; };
  const t = tema || (dois ? 'dois' : aoAcaso(s, TEMAS.filter(x => x.id !== 'dois'), x => (x.novo ? 2 : 1) * (b.hist[x.id]?.length ? 1 : 1.3) * (1 + 1.5 * ajuda(x.id)) * (jaTema.has(x.id) ? .1 : 1)).id), nivel = Math.max(MIN[t] || 1, nivelDe(p, t) - (leve ? 1 : 0));
  const serve = MODELOS.filter(m => m.tema === t && m.niv[0] <= nivel && m.niv[1] >= nivel), novos = serve.filter(m => !feitos.includes(m.id)), cenas = new Set(feitos.map(i => porId.get(i).cena));
  return { id: aoAcaso(s, novos.length ? novos : serve, m => (b.v.includes(m.id) ? 2.5 : b.u.includes(m.id) ? .15 : 1) * (cenas.has(m.cena) ? .2 : 1)).id, nivel };
}
