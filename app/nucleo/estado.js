// Perfis e progresso. Vive em localStorage['escolaplay_3']; do EscolaPlay antigo só se lê, nunca se escreve.
import { hoje, dias, maisDias, avisa, hash36 } from './util.js';

const CHAVE = 'escolaplay_3', ANTIGA = 'escolaplay_v2';
export const AVATARES = ['raposa', 'gato', 'panda', 'coelho', 'urso', 'coala', 'pinguim', 'coruja', 'dragao', 'unicornio', 'axolote', 'robo', 'tartaruga'];

function le() {
  try { const x = JSON.parse(localStorage.getItem(CHAVE)); if (x?.v === 1 && Array.isArray(x.perfis)) return x; } catch { /* sem dados ou estragados */ }
  return { v: 1, perfis: [], ativo: null };
}
export const E = le();

let t = 0, falhou = false;
function escreve() {
  clearTimeout(t); t = 0;
  try { localStorage.setItem(CHAVE, JSON.stringify(E)); falhou = false; } catch (e) { if (!falhou) avisa('erro-guardar', e); falhou = true; }
}
export function guarda(ja) { if (ja) return escreve(); if (!t) t = setTimeout(escreve, 250); avisa('mudou'); }
if (typeof addEventListener === 'function') {
  addEventListener('pagehide', () => t && escreve());
  document.addEventListener('visibilitychange', () => document.hidden && t && escreve());
}

export const perfil = () => E.perfis.find(p => p.id === E.ativo) || null;
export function ativa(id) { E.ativo = id; guarda(true); avisa('perfil', perfil()); }

export function novoPerfil({ nome, ano, avatar = 'raposa', xp = 0, seq = 0 }) {
  const p = {
    id: 'p' + hash36(nome + Date.now() + Math.random()), nome: String(nome).trim().slice(0, 24), ano: ano === 7 ? 7 : 3, avatar, criado: hoje(), xp,
    seq: { dias: seq, melhor: seq, ultimo: seq ? hoje() : null }, unid: {}, ex: {}, dias: {}, contas: {}, medalhas: {}, escrita: [], missao: null,
    def: { som: true, voz: true, calma: false, letra: ano === 3 ? 1 : 0 },
  };
  E.perfis.push(p); ativa(p.id); return p;
}
export function apagaPerfil(id) { E.perfis = E.perfis.filter(p => p.id !== id); if (E.ativo === id) E.ativo = E.perfis[0]?.id || null; guarda(true); avisa('perfil', perfil()); }

/** Perfis do EscolaPlay antigo (só leitura): nome, ano, XP e sequência. */
export function antigos() {
  try {
    const x = JSON.parse(localStorage.getItem(ANTIGA));
    return (x?.profiles || []).filter(p => p && p.name && !E.perfis.some(q => q.nome === p.name)).map(p => ({ nome: String(p.name).slice(0, 24), ano: Number(p.year) >= 5 ? 7 : 3, xp: Math.max(0, Math.round(+p.xp || 0)), seq: Math.max(0, Math.round(+(p.streak?.count ?? p.streak) || 0)) }));
  } catch { return []; }
}

export const unid = (p, chave) => (p.unid[chave] ||= {});
export const dia = (p, d = hoje()) => (p.dias[d] ||= { min: 0, c: 0, e: 0, xp: 0 });

/** XP + sequência de dias. Um dia de descanso não a parte. */
export function ganha(p, xp) {
  const d = hoje(), D = dia(p, d); p.xp += xp; D.xp += xp;
  if (p.seq.ultimo !== d && D.c + D.e >= 5) {
    const salto = p.seq.ultimo ? dias(p.seq.ultimo, d) : 99;
    p.seq.dias = salto <= 2 ? p.seq.dias + 1 : 1; p.seq.melhor = Math.max(p.seq.melhor, p.seq.dias); p.seq.ultimo = d; avisa('sequencia', p.seq.dias);
  }
  guarda();
}
export const seqViva = p => p.seq.ultimo && dias(p.seq.ultimo, hoje()) <= 2 ? p.seq.dias : 0;
/** Nível: cresce devagar (100, 300, 600, 1000… XP). */
export const nivel = xp => { const n = Math.floor((1 + Math.sqrt(1 + xp / 12.5)) / 2), de = 50 * n * (n - 1), ate = 50 * n * (n + 1); return { n, de, ate, f: (xp - de) / (ate - de) }; };

// Tempo de estudo: conta só com a app à vista e mexida no último minuto e meio.
let mexeu = 0, tique = 0;
export function contaTempo() {
  if (tique) return; const m = () => { mexeu = Date.now(); };
  for (const e of ['pointerdown', 'keydown', 'scroll']) addEventListener(e, m, { passive: true, capture: true });
  tique = setInterval(() => { const p = perfil(); if (p && !document.hidden && Date.now() - mexeu < 90e3) { const D = dia(p); D.min = Math.round((D.min + .25) * 100) / 100; guarda(); } }, 15e3);
}

// respostas do caderno: { id: [fase, dia, nota] }, fica a mais recente
const recente = (a = {}, b = {}) => { const r = { ...a }; for (const [i, x] of Object.entries(b)) if (!r[i] || x[1] > r[i][1] || (x[1] === r[i][1] && x[0] > r[i][0])) r[i] = x; return r; };
/** Junta o mesmo perfil vindo de dois aparelhos sem perder nada. */
export function junta(a, b) {
  const r = structuredClone(a), max = (x, y) => Math.max(x || 0, y || 0);
  r.xp = max(a.xp, b.xp);
  r.seq = (b.seq?.ultimo || '') > (a.seq?.ultimo || '') ? { ...b.seq } : { ...a.seq }; r.seq.melhor = max(a.seq?.melhor, b.seq?.melhor);
  for (const [k, v] of Object.entries(b.unid || {})) {
    const u = (r.unid[k] ||= {}); for (const [c, x] of Object.entries(v)) u[c] = Array.isArray(x) ? [...new Set([...(u[c] || []), ...x])] : typeof x === 'number' ? max(u[c], x) : c === 'cad' ? recente(u[c], x) : u[c] || x;
  }
  for (const [k, v] of Object.entries(b.ex || {})) { const o = (r.ex[k] ||= {}); for (const [i, x] of Object.entries(v)) if (!o[i] || x[1] > o[i][1] || (x[1] === o[i][1] && x[0] > o[i][0])) o[i] = x; }
  for (const [d, v] of Object.entries(b.dias || {})) { const o = (r.dias[d] ||= {}); for (const [c, x] of Object.entries(v)) if (c === 's') { const s = (o.s ||= {}); for (const [m, y] of Object.entries(x)) s[m] = [max(s[m]?.[0], y[0]), max(s[m]?.[1], y[1])]; } else o[c] = max(o[c], x); }
  if (a.cartas || b.cartas) { r.cartas = structuredClone(a.cartas || {}); for (const [k, v] of Object.entries(b.cartas || {})) { const o = (r.cartas[k] ||= {}); for (const [w, x] of Object.entries(v)) if (!o[w] || x[1] > o[w][1] || (x[1] === o[w][1] && x[0] > o[w][0])) o[w] = x; } }
  for (const [k, v] of Object.entries(b.contas || {})) { const o = r.contas[k]; if (!o || v[0] + v[1] > o[0] + o[1]) r.contas[k] = v; }
  if ((b.prob?.n || 0) > (a.prob?.n || 0)) r.prob = structuredClone(b.prob); // problemas passo a passo: fica o aparelho com mais resolvidos
  if (a.fala || b.fala) { r.fala = structuredClone(a.fala || {}); for (const [k, v] of Object.entries(b.fala || {})) { const o = (r.fala[k] ||= { f: {}, c: [0, ''] }); for (const [i, x] of Object.entries(v.f || {})) if (!o.f[i] || x[0] > o.f[i][0] || (x[0] === o.f[i][0] && x[1] > o.f[i][1])) o.f[i] = x; if ((v.c?.[0] || 0) > o.c[0]) o.c = v.c; } } // frases ditas e conversas
  if (a.duv || b.duv) { r.duv = structuredClone(a.duv || {}); for (const [k, v] of Object.entries(b.duv || {})) { const o = (r.duv[k] ||= {}); for (const [i, x] of Object.entries(v)) if (!o[i] || x[1] > o[i][1] || (x[1] === o[i][1] && x[0] > o[i][0])) o[i] = x; } } // dúvidas esclarecidas e por esclarecer
  if (b.perg) { const q = new Map((a.perg || []).map(x => [x.id, x])); for (const x of b.perg) if (!q.get(x.id)?.ok) q.set(x.id, x); r.perg = [...q.values()]; }
  r.voltas = max(a.voltas, b.voltas); r.testes = [...new Map([...(a.testes || []), ...(b.testes || [])].map(t => [t.dia + t.d + t.n, t])).values()].slice(-40);
  if (a.jogos || b.jogos) { r.jogos = { ...a.jogos }; for (const [k, v] of Object.entries(b.jogos || {})) r.jogos[k] = v.map((x, i) => max(x, a.jogos?.[k]?.[i])); } // vitórias por nível
  for (const k of ['agenda', 'premios']) if (a[k] || b[k]) { const q = new Map(); for (const x of [...(a[k] || []), ...(b[k] || [])]) if (!q.has(x.id) || (x.m || 0) > (q.get(x.id).m || 0)) q.set(x.id, x); r[k] = [...q.values()]; } // fica a versão mexida por último (m); as apagadas vão marcadas com x
  for (const [k, v] of Object.entries(b.medalhas || {})) r.medalhas[k] = r.medalhas[k] && r.medalhas[k] < v ? r.medalhas[k] : v;
  return r;
}
/** Limpa o que já não interessa: dias com mais de um ano. */
export function arruma(p) { const lim = maisDias(hoje(), -400); for (const d of Object.keys(p.dias)) if (d < lim) delete p.dias[d]; }
