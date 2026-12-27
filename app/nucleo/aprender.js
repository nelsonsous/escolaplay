// O cérebro do estudo: abre unidades, espaça a revisão, mede o progresso e monta a missão do dia.
import { PLANO, PERIODO, DISCIPLINAS, unidade, todasUnidades } from '../../conteudo/plano.js';
import { hoje, dias, maisDias, hash36, sorte, baralha } from './util.js';
import { dia, ganha, guarda } from './estado.js';

/** Dias até voltar a perguntar, depois de 1, 2, 3… acertos à primeira. */
export const ESPERA = [1, 3, 7, 16, 35];

const abertas = new Map();
/** Lê uma unidade («mat/fracoes») e dá a cada exercício um id que não muda se a ordem mudar. Quando se melhora o texto de uma pergunta, o id antigo fica escrito nela, para não se perder o que já foi feito. */
export function abre(ano, chave) {
  const k = ano + '/' + chave;
  if (!abertas.has(k)) {
    const [disc, id] = chave.split('/'), p = import(`../../conteudo/${ano}/${disc}/${id}.js`).then(m => {
      const u = m.default, visto = {};
      const exercicios = u.exercicios.map(e => { let h = e.id; if (!h) { h = hash36(e.tipo + '|' + e.q + '|' + (e.frase || e.ouvir || e.visual?.alvo || '')); if (visto[h]) h += visto[h]++; else visto[h] = 1; } return { ...e, id: h, unid: chave, textoLer: e.texto ? u.textos?.[e.texto] : null }; });
      return { ...unidade(ano, disc, id), ...u, chave, disc, ano, exercicios };
    });
    p.catch(() => abertas.delete(k)); abertas.set(k, p);
  }
  return abertas.get(k);
}

// ——— registo e revisão espaçada ———
// p.ex[unidade][id] = [fase, dia, certoÀPrimeira]; fase 0 = por aprender
export function regista(p, ex, ok, tentativas = 1) {
  const d = hoje(), D = dia(p), boa = ok && tentativas === 1, m = ex.disc || (ex.unid ? ex.unid.split('/')[0] : 'mat');
  if (ex.unid) {
    const o = (p.ex[ex.unid] ||= {}), a = o[ex.id] || [0, '', 1]; if (boa && o[ex.id] && !a[2]) p.voltas = (p.voltas || 0) + 1;
    o[ex.id] = [boa ? (a[1] === d && a[0] > 0 ? a[0] : Math.min(ESPERA.length, a[0] + 1)) : ok ? 1 : 0, d, boa ? 1 : 0];
  }
  if (ex.facto) { const c = (p.contas[ex.facto] ||= [0, 0]); c[boa ? 0 : 1]++; }
  boa ? D.c++ : D.e++; const s = ((D.s ||= {})[m] ||= [0, 0]); s[boa ? 0 : 1]++;
  const xp = boa ? 10 : ok ? 5 : 2; ganha(p, xp); return xp;
}
/** Exercícios à espera de revisão, os mais atrasados primeiro. */
export function devidos(p, d = hoje()) {
  const r = [];
  for (const [unid, o] of Object.entries(p.ex)) for (const [id, [f, q]] of Object.entries(o)) { const falta = f ? dias(maisDias(q, ESPERA[f - 1]), d) : dias(q, d) - 1; if (falta >= 0) r.push({ unid, id, atraso: falta + (f ? 0 : 3) }); }
  return r.sort((a, b) => b.atraso - a.atraso);
}
/** Caderno de erros: o que não saiu à primeira da última vez. */
export const erros = p => Object.entries(p.ex).flatMap(([unid, o]) => Object.entries(o).filter(([, e]) => !e[2]).map(([id, e]) => ({ unid, id, dia: e[1] }))).sort((a, b) => a.dia < b.dia ? 1 : -1);

/** Troca [{unid,id}] pelos exercícios completos (ignora os que já não existem). */
export async function busca(p, lista) {
  const us = Object.fromEntries(await Promise.all([...new Set(lista.map(x => x.unid))].map(async k => [k, await abre(p.ano, k).catch(() => null)])));
  return lista.map(x => us[x.unid]?.exercicios.find(e => e.id === x.id)).filter(Boolean);
}

// ——— progresso ———
/** Quatro passos, quatro estrelas: teoria lida, dez exercícios sabidos, caderno todo resolvido e prova com 80 % ou mais. */
export const MAXE = 4;
export function progresso(p, chave) {
  const u = p.unid[chave] || {}, sei = Object.values(p.ex[chave] || {}).filter(e => e[0] > 0).length, prova = u.prova || 0, lic = u.lic ? 1 : 0, res = u.res || 0;
  return { lic, sei, res, prova, estrelas: lic + (sei >= 10) + (res >= 1) + (prova >= 80), m: Math.round(20 * lic + 30 * Math.min(1, sei / 10) + 20 * res + .3 * prova), mexida: lic || sei > 0 || res > 0 || prova > 0 || !!u.vid || !!u.lab || u.pos > 0 };
}
export function porDisciplina(p) {
  return DISCIPLINAS(p.ano).map(d => { const l = d.unidades.map(u => progresso(p, d.id + '/' + u.id)); return { ...d, m: Math.round(l.reduce((s, x) => s + x.m, 0) / l.length), estrelas: l.reduce((s, x) => s + x.estrelas, 0), max: l.length * MAXE }; });
}
export const totalEstrelas = p => todasUnidades(p.ano, true).reduce((s, u) => s + progresso(p, u.disc + '/' + u.id).estrelas, 0);

// ——— calendário ———
/** Semana do período: 0 antes de começar, 1 a 11 durante, 12 depois. */
export function semana(d = hoje()) { const n = dias(PERIODO.inicio, d); return n < 0 ? 0 : d > PERIODO.fim ? 12 : Math.floor(n / 7) + 1; }
export { PERIODO, PLANO };

// ——— testes marcados ———
// p.agenda = [{ id, m: quando se mexeu, d: 'mat', dia: 'AAAA-MM-DD', u: ['fracoes'], nota?, x?: apagado, base?: { dia, n } }]
/** Os testes que ainda vêm aí, o mais próximo primeiro. */
export const proximosTestes = (p, d = hoje()) => (p.agenda || []).filter(t => !t.x && t.dia >= d).sort((a, b) => a.dia < b.dia ? -1 : a.dia > b.dia ? 1 : 0);
/** Testes já feitos (até há duas semanas) sem resultado escrito. */
export const semNota = (p, d = hoje()) => (p.agenda || []).filter(t => !t.x && t.nota == null && t.dia < d && t.dia >= maisDias(d, -14));
/** Quanto da matéria do teste já está segura (0 a 100). */
export const prontidao = (p, t) => t.u.length ? Math.round(t.u.reduce((s, u) => s + progresso(p, t.d + '/' + u).m, 0) / t.u.length) : 0;
/** O que falta estudar: primeiro aprender e treinar cada unidade, depois as provas de todas. */
export function faltaPara(p, t) {
  const l = [], g = t.u.filter(u => unidade(p.ano, t.d, u)).map(u => [t.d + '/' + u, progresso(p, t.d + '/' + u)]);
  for (const [c, x] of g) { if (!x.lic) l.push({ t: 'licao', c }); if (x.sei < 10) l.push({ t: 'treino', c }); if (x.res < 1) l.push({ t: 'resolve', c }); }
  for (const [c, x] of g) if (x.prova < 80) l.push({ t: 'prova', c }); return l;
}
/**
 * Reparte o que falta pelos dias até ao teste. A antevéspera fica para um teste de treino e a véspera para o resumo.
 * Refaz-se sempre a partir do que já está feito; t.base guarda quantas tarefas havia de manhã, para o dia ter fim.
 */
export function planoTeste(p, t, d = hoje()) {
  const n = dias(d, t.dia), l = faltaPara(p, t); if (t.base?.dia !== d) t.base = { dia: d, n: l.length };
  const uteis = n >= 3 ? n - 2 : 1, feitas = Math.max(0, t.base.n - l.length), cota = Math.min(3, Math.ceil(t.base.n / uteis)), D = Array.from({ length: Math.max(1, n) }, (_, i) => ({ dia: maisDias(d, i), l: [] }));
  D[0].l.push(...l.splice(0, Math.max(0, cota - feitas)));
  for (let i = 1; i < uteis; i++) D[i].l.push(...l.splice(0, Math.min(3, Math.ceil(l.length / (uteis - i)))));
  if (n >= 2) D[Math.max(0, n - (n >= 3 ? 2 : 1))].l.push({ t: 'teste' }); D.at(-1).l.push({ t: 'resumo' });
  return { n, dias: D, feitas, apertado: l.length };
}

const RODA = { 3: ['mat', 'port', 'em', 'mat', 'port', 'ing'], 7: ['mat', 'cn', 'port', 'fq', 'hist', 'mat', 'ing', 'geo', 'port', 'fr'] };
/** Próximo passo de uma unidade: teoria ('video', 'licao', 'lab'), exercícios ('treino'), caderno ('resolve') e 'prova'. */
export function passo(p, u) {
  const c = u.disc + '/' + u.id, g = progresso(p, c), x = p.unid[c] || {};
  if (!g.lic) return u.video && !x.vid ? 'video' : 'licao';
  if (u.lab && !x.lab?.length) return 'lab'; return g.sei < 10 ? 'treino' : g.res < 1 ? 'resolve' : g.prova < 80 ? 'prova' : null;
}
/** A unidade em que vale a pena pegar hoje. Roda as disciplinas e respeita a semana do período. */
export function foco(p, d = hoje(), saltar = []) {
  const s = Math.max(1, semana(d)), abertas = todasUnidades(p.ano, true).filter(u => progresso(p, u.disc + '/' + u.id).estrelas < MAXE && !saltar.includes(u.disc + '/' + u.id)), us = abertas.filter(u => !u.rev), R = RODA[p.ano], n = Math.abs(dias(PERIODO.inicio, d));
  for (const t of proximosTestes(p, d)) { const k = dias(d, t.dia); if (k < 1 || k > 10) continue; const x = faltaPara(p, t).map(y => abertas.find(u => u.disc + '/' + u.id === y.c)).find(Boolean); if (x) return x; } // há teste à porta: essa matéria primeiro
  const agora = us.filter(u => u.semana <= s), lista = agora.length ? agora : us;
  for (let i = 0; i < R.length; i++) {
    const l = lista.filter(u => u.disc === R[(n + i) % R.length]).sort((a, b) => a.semana - b.semana);
    if (l.length) return l.find(u => progresso(p, u.disc + '/' + u.id).mexida) || l[0];
  }
  return lista[0] || null;
}

// ——— escolhas de exercícios ———
/** Treino: primeiro o que ainda não viu, do fácil para o difícil, sem repetir o mesmo tipo de seguida. */
export function paraTreino(p, U, n = 8) {
  const o = p.ex[U.chave] || {}, r = sorte(U.chave + hoje() + Object.keys(o).length), peso = e => { const x = o[e.id]; return !x ? 0 : x[0] === 0 ? -1 : x[0] + (x[1] === hoje() ? 5 : 0); };
  return separaTipos(baralha(U.exercicios, r).sort((a, b) => peso(a) - peso(b) || a.n - b.n).slice(0, n).sort((a, b) => a.n - b.n));
}
export function paraProva(U, tentativa = 0) {
  const r = sorte(U.chave + 'prova' + tentativa), de = k => baralha(U.exercicios.filter(e => e.n === k), r), A = de(1), B = de(2), C = de(3), l = [...A.splice(0, 2), ...B.splice(0, 4), ...C.splice(0, 4)];
  while (l.length < 10 && (A.length || B.length || C.length)) l.push((B.length ? B : C.length ? C : A).pop());
  return separaTipos(l.sort((a, b) => a.n - b.n));
}
function separaTipos(l) {
  const a = [...l];
  for (let i = 1; i < a.length; i++) if (a[i].tipo === a[i - 1].tipo) { const j = a.findIndex((x, k) => k > i && x.tipo !== a[i - 1].tipo && x.n - a[i].n <= 1); if (j > 0) a.splice(i, 0, a.splice(j, 1)[0]); }
  return a;
}
/** Teste de treino: mistura de várias unidades, mais níveis 2 e 3. */
export async function paraTeste(p, chaves, n = 12, semente = Date.now()) {
  const r = sorte(semente), us = await Promise.all(chaves.map(c => abre(p.ano, c))), filas = us.map(U => baralha(U.exercicios.filter(e => e.n > 1), r)), l = [];
  for (let i = 0; l.length < n && filas.some(f => f.length); i++) { const f = filas[i % filas.length]; if (f.length) l.push(f.pop()); }
  if (l.length < n) l.push(...baralha(us.flatMap(U => U.exercicios.filter(e => e.n === 1)), r).slice(0, n - l.length)); // pouca matéria: completa com perguntas de base
  return l.sort((a, b) => a.n - b.n);
}

// ——— missão do dia (10 a 12 minutos) ———
export function missao(p) {
  const d = hoje(); if (p.missao?.dia === d) return p.missao;
  const passos = [], dev = devidos(p, d), f = foco(p, d), vistos = {}, rev = [];
  for (const x of dev) { if ((vistos[x.unid] = (vistos[x.unid] || 0) + 1) <= 3) rev.push(x); if (rev.length === 5) break; }
  if (rev.length < 5) { const jaTem = new Set(rev.map(x => x.unid + x.id)); for (const x of baralha(Object.entries(p.ex).flatMap(([unid, o]) => Object.keys(o).map(id => ({ unid, id }))), sorte(d + p.id))) { if (rev.length >= 5) break; if (!jaTem.has(x.unid + x.id)) rev.push(x); } }
  if (rev.length >= 3) passos.push({ t: 'revisao', l: rev.map(({ unid, id }) => ({ unid, id })) });
  if (f) { const c = f.disc + '/' + f.id, q = passo(p, f); if (['video', 'licao', 'lab'].includes(q)) passos.push({ t: q, u: c }); if (q === 'video') passos.push({ t: 'licao', u: c }); passos.push({ t: q === 'prova' || q === 'resolve' ? q : 'treino', u: c }); }
  passos.push({ t: 'contas' });
  p.missao = { dia: d, passos, feito: 0 }; guarda(); return p.missao;
}
/** Avança a missão se o passo feito era o que estava à espera. */
export function missaoFez(p, t, u) {
  const m = p.missao; if (!m || m.dia !== hoje() || m.feito >= m.passos.length) return false;
  const x = m.passos[m.feito]; if (x.t !== t || (x.u && u && x.u !== u)) return false;
  m.feito++; if (m.feito === m.passos.length) { dia(p).m = 1; ganha(p, 50); } guarda(); return true;
}
