// Ajudas pequenas: DOM, texto, datas e sorteios.

/** h('button.bt.grande', {onclick, 'aria-label': …}, filhos…) cria um elemento. */
export function h(sel, props, ...filhos) {
  const [tag, ...cls] = sel.split('.'), e = document.createElement(tag || 'div');
  if (cls.length) e.className = cls.join(' ');
  if (props != null && (typeof props !== 'object' || props.nodeType || Array.isArray(props))) { filhos.unshift(props); props = null; }
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'style' && typeof v === 'object') for (const [p, x] of Object.entries(v)) e.style.setProperty(p, x);
    else if (k === 'dados') Object.assign(e.dataset, v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...filhos.flat(Infinity).filter(x => x != null && x !== false));
  return e;
}
/** Troca o conteúdo de um elemento; aceita listas e ignora vazios. */
export const enche = (e, ...f) => { e.replaceChildren(...f.flat(Infinity).filter(x => x != null && x !== false)); return e; };
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const espera = ms => new Promise(r => setTimeout(r, ms));
export const limita = (x, a, b) => Math.min(b, Math.max(a, x));

export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// «7 × 5» e «2x + 3» não se partem no fim da linha; uma conta comprida só se parte antes de um sinal
const N_CONTA = '(?:\\d[\\d.,\u00a0]*[a-z]?|[a-z]|\\{[\\d?]+/[\\d?]+\\})[²³]?', CONTA = new RegExp(`(^|[^\\p{L}\\d])(${N_CONTA}(?: [×÷+−] ${N_CONTA})+)(?!\\p{L})`, 'gu');
/** Texto numa linha: **negrito**, *itálico* e {3/4} em pé. */
export const md = t => esc(t)
  .replace(CONTA, (m, a, c) => a + (c.length < 8 ? c.replace(/ /g, '\u00a0') : c.replace(/ ([×÷+−]) /g, ' $1\u00a0'))).replace(/ ([=≈]) (?=(?:\*\*|<b>|<strong>)?[\d−])/g, ' $1\u00a0').replace(/(^|[\s(«*])(\p{L}) (?=[=≈]\u00a0)/gu, '$1$2\u00a0')
  .replace(/(\d) (?=(?:[€%º°]|°C|[mcdk]?m[²³]?|[mk]?g|t|[mcd]?[lL]|h|min|s|N|UA|UM|[UDCM]|[ad]\.C\.)(?![\p{L}\d]))/gu, '$1\u00a0').replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0').replace(/(\d[\d.,\u00a0]*) : (?=(\d[\d.,\u00a0]*))/g, (m, a, b) => a + (a.length > 2 && a.length + b.length > 8 ? ' :' : '\u00a0:') + '\u00a0').replace(/(\d°) (?=[NSEOW](?!\p{L}))/gu, '$1\u00a0').replace(/-\|/g, '-<span class="risco">|</span>') // «5 cm», «100 000» e «1 : 50» também não
  .replace(/[\p{L}-]+-(?:se|me|te|nos|vos|lhes?|[ln]?[oa]s?)(?![\p{L}-])[.,;:!?»)]*/gu, '<span class="nq">$&</span>').replace(/(^|[\s(«*])(-\p{L}+(?:[ \u00a0]?[?!:;»]+)?)/gu, '$1<span class="nq">$2</span>') // «ajuda-te» e «-eza» não se partem no fim da linha
  .replace(/\{(\d+|\?)\/(\d+|\?)\}/g, '<span class="frac" role="img" aria-label="$1/$2"><span>$1</span><span>$2</span></span>')
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
/** O mesmo, para perguntas e frases: «5 maçãs» e «o Rui» também não ficam cada um na sua linha. */
export const mdJunto = t => md(String(t).replace(/(^|[\s(«*])([OAÀÉEIoaàéey]|\d+) (?=[\p{L}«*])/gu, '$1$2\u00a0'));
/** «2x + 3 = 11 | tira 3»: uma linha de cálculo, alinhada pelo sinal, com a nota ao lado. */
const passoC = l => { const [c, n] = l.split(' | '), m = /^(.*?)(?:^|\s)([=≈⇔→<>≤≥])\s+(.*)$/.exec(c.trim()); return (m ? `<span class="e">${md(m[1])}</span><span class="i">${md(m[2])}</span><span class="d">${md(m[3])}</span>` : `<span class="t">${md(c.trim())}</span>`) + (n ? `<small>${md(n.trim())}</small>` : ''); };
/** Texto com parágrafos, listas («- ») e cálculos («> »). */
export function mdBlocos(t) {
  let s = '', em = ''; const abre = { '- ': '<ul>', '> ': '<div class="calc">' }, fecha = { '- ': '</ul>', '> ': '</div>' };
  for (const l of String(t).split('\n')) {
    const k = abre[l.slice(0, 2)] ? l.slice(0, 2) : '';
    if (k !== em) { s += (fecha[em] || '') + (abre[k] || ''); em = k; }
    if (l.trim()) s += k === '- ' ? `<li>${md(l.slice(2))}</li>` : k ? passoC(l.slice(2)) : `<p>${md(l)}</p>`;
  }
  s += fecha[em] || ''; return s.includes('"calc"') ? s.replace(/<div class="calc">(.*?)<\/div>/g, (m, x) => maior(x, 'e') + maior(x, 'd') > 19 ? m.replace('calc', 'calc lo') : m) : s;
}
/** As letras do bocado mais comprido que não se parte, na parte esquerda (e) ou direita (d) de um cálculo. */
const maior = (x, k) => Math.max(0, ...[...x.matchAll(new RegExp(`<span class="${k}">(.*?)</span>(?=<span class="i">|<small>|<span class="[et]">|$)`, 'g'))].flatMap(m => m[1].replace(/<[^>]+>/g, '').split(' ')).map(p => p.length));
/** Número à portuguesa: vírgula decimal e espaço nos milhares a partir de 10 000. */
export function num(n) {
  if (typeof n !== 'number') return String(n);
  const [i, d] = String(Math.abs(n)).split('.'), m = i.length > 4 ? i.replace(/\B(?=(\d{3})+$)/g, '\u00a0') : i;
  return (n < 0 ? '−' : '') + m + (d ? ',' + d : '');
}
export const plural = (n, um, varios) => `${num(n)} ${n === 1 ? um : varios}`;

// ——— datas (sempre no fuso do aparelho, em 'AAAA-MM-DD') ———
let _dia = null;
export const fingeDia = d => { _dia = d; };
export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const hoje = () => _dia || iso(new Date());
export const data = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d, 12); };
export const dias = (a, b) => Math.round((data(b) - data(a)) / 864e5);
export const maisDias = (s, n) => { const d = data(s); d.setDate(d.getDate() + n); return iso(d); };
export const diaCurto = s => data(s).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short' }).replace('.', '');

// ——— sorteios repetíveis ———
export function hash(s) { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }
export const hash36 = s => hash(s).toString(36);
export function sorte(semente) {
  let a = typeof semente === 'string' ? hash(semente) : semente >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export function baralha(l, r = Math.random) { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export const escolhe = (l, r = Math.random) => l[Math.floor(r() * l.length)];

// ——— avisos entre módulos ———
const ouv = {};
export const quando = (nome, f) => { (ouv[nome] ||= new Set()).add(f); return () => ouv[nome].delete(f); };
export const avisa = (nome, x) => { for (const f of ouv[nome] || []) try { f(x); } catch (e) { console.error(e); } };

export const calmo = () => document.documentElement.classList.contains('calma') || matchMedia('(prefers-reduced-motion: reduce)').matches;
