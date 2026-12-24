// Voz do aparelho: lê em português europeu, inglês e francês e acende cada palavra enquanto lê.
import { esc } from './util.js';
import PT from '../../conteudo/pt-nas-linguas.js';

const S = globalThis.speechSynthesis;
let vozes = [], turno = 0, ligada = true, ritmo = .95;
const carrega = () => { vozes = S?.getVoices() || []; };
if (S) { carrega(); S.addEventListener?.('voiceschanged', carrega); }
// O iOS só deixa a app falar por iniciativa própria depois de ter falado uma vez dentro de um toque: o primeiro toque diz uma sílaba sem som.
const solta = () => { if (!ligada) return; removeEventListener('click', solta, true); if (S.speaking || S.pending) return; const u = new SpeechSynthesisUtterance('a'); u.volume = 0; u.rate = 2; S.speak(u); };
if (S) globalThis.addEventListener?.('click', solta, true);
export const ligaVoz = (v, r = .95) => { ligada = v; ritmo = r; if (!v) cala(); };

const COD = { pt: ['pt-PT'], en: ['en-GB', 'en-IE', 'en-US'], fr: ['fr-FR', 'fr-CA'] };
const BOAS = /premium|enhanced|melhorada|aprimorada|siri|catarina|joana|serena|kate|daniel|audrey|aur[ée]lie|thomas/i, MAS = /eloquence|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley|albert|bad news|bells|boing|bubbles|cellos|jester|organ|trinoids|whisper|zarvox/i;
function voz(lg) {
  for (const c of COD[lg]) { const l = vozes.filter(v => v.lang.replace('_', '-') === c && !MAS.test(v.name)); if (l.length) return l.sort((a, b) => nota(b) - nota(a))[0]; } return null;
}
const nota = v => (/premium/i.test(v.name + v.voiceURI) ? 4 : 0) + (/enhanced|melhorada/i.test(v.name + v.voiceURI) ? 2 : 0) + (BOAS.test(v.name) ? 1 : 0);
export const temVoz = lg => !!voz(lg);

// ——— que língua é? ———
export const lgDe = disc => disc === 'ing' ? 'en' : disc === 'fr' ? 'fr' : 'pt';
export const lingua = (t, disc) => { const l = lgDe(disc); return l === 'pt' || PT.has(String(t).replace(/\*/g, '')) || !/\p{L}/u.test(t) ? 'pt' : l; };
/** Nas unidades de línguas, marca o que é estrangeiro: fica tocável e é lido com a voz certa. */
export function marca(el, disc) {
  const lg = lgDe(disc); if (lg === 'pt') return el;
  for (const e of el.querySelectorAll('em, strong')) if (!e.closest('.est') && lingua(e.textContent, disc) === lg && /\p{L}/u.test(e.textContent)) { e.classList.add('est'); e.lang = lg; }
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nos = []; while (w.nextNode()) if (w.currentNode.data.includes('«') && !w.currentNode.parentElement.closest('.est, [lang]')) nos.push(w.currentNode);
  for (const n of nos) { const t = document.createElement('template'); t.innerHTML = esc(n.data).replace(/«(.+?)»/g, (m, x) => lingua(x.replace(/&amp;/g, '&'), disc) === lg ? `«<span class="est" lang="${lg}">${x}</span>»` : m); n.replaceWith(t.content); }
  return el;
}

// ——— como se diz ———
const U = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze'], D = { 2: 'meio', 3: 'terço', 4: 'quarto', 5: 'quinto', 6: 'sexto', 7: 'sétimo', 8: 'oitavo', 9: 'nono', 10: 'décimo', 100: 'centésimo', 1000: 'milésimo' };
export const fracDita = (a, b) => D[b] ? `${U[a] || a} ${D[b]}${+a === 1 ? '' : 's'}` : `${U[a] || a} ${b} avos`;
const SOLTAS = { '×': 'vezes', '÷': 'a dividir por', '−': 'menos', '–': 'menos', '-': 'menos', '+': 'mais', '=': 'igual a', '<': 'menor que', '>': 'maior que', '≤': 'menor ou igual a', '≥': 'maior ou igual a', '≠': 'diferente de', '≈': 'mais ou menos', '→': ',', '·': ',', '___': 'espaço', '…': 'espaço', '?': 'quanto', ':': 'a dividir por', '∥': 'paralela a' };
export function dito(p, lg = 'pt') {
  if (lg !== 'pt') return p.replace(/[→·]/g, ',').replace(/_{2,}|…/g, lg === 'en' ? ' blank ' : ' trou ');
  if (SOLTAS[p]) return SOLTAS[p];
  return p.replace(/(\d)[\u00a0\u202f ](?=\d{3})/g, '$1').replace(/a\.\s?C\./, 'antes de Cristo').replace(/d\.\s?C\./, 'depois de Cristo').replace(/_{2,}/g, 'espaço').replace(/^\(?[−–](?=\d|[a-z]$)/, 'menos ').replace(/(\d+)\/(\d+)/, (m, a, b) => fracDita(a, b)).replace(/°C/, ' graus Celsius').replace(/°/, ' graus').replace(/km\/h/, 'quilómetros por hora').replace(/g\/cm³/, 'gramas por centímetro cúbico').replace(/m²/, 'metros quadrados').replace(/cm³/, 'centímetros cúbicos').replace(/m³/, 'metros cúbicos').replace(/([a-z])²/, '$1 ao quadrado').replace(/([a-z])³/, '$1 ao cubo').replace(/[«»"()]/g, '');
}

// ——— falar ———
export function cala() { turno++; S?.cancel(); document.querySelectorAll('.pal.on').forEach(e => e.classList.remove('on')); document.querySelectorAll('.a-falar').forEach(e => e.classList.remove('a-falar')); }
const pausa = ms => new Promise(r => setTimeout(r, ms));
/** Diz uma lista de palavras; aoPalavra(i) corre quando a i-ésima começa. Sem voz, segue o mesmo compasso em silêncio. */
function diz(palavras, lg, meu, aoPalavra, fator = 1, tom = 1) {
  return new Promise(fim => {
    const v = voz(lg), txt = palavras.join(' '), ini = []; let n = 0; for (const p of palavras) { ini.push(n); n += p.length + 1; }
    const r = ritmo * fator * (lg === 'pt' ? 1 : .92), total = 300 + txt.length * 68 / r; let feito = false, viu = false, tm = [], acaba = () => { if (!feito) { feito = true; tm.forEach(clearTimeout); fim(); } };
    const compasso = () => palavras.forEach((_, i) => tm.push(setTimeout(() => meu === turno && !viu && aoPalavra?.(i), ini[i] / Math.max(1, txt.length) * (total - 300))));
    if (!S || !v) { if (aoPalavra) { compasso(); tm.push(setTimeout(acaba, total)); } else acaba(); return; }
    const u = new SpeechSynthesisUtterance(txt); u.voice = v; u.lang = v.lang; u.rate = r; u.pitch = tom;
    u.onstart = () => { tm.push(setTimeout(() => !viu && compasso(), 500)); }; u.onend = u.onerror = acaba;
    u.onboundary = e => { if (e.name && e.name !== 'word') return; viu = true; let i = 0; while (i + 1 < ini.length && ini[i + 1] <= e.charIndex) i++; if (meu === turno) aoPalavra?.(i); };
    tm.push(setTimeout(acaba, total * 2.5 + 4000)); S.speak(u); globalThis.__u = u; // o Safari larga a fala se o objeto for recolhido
  });
}
const parte = t => t.match(/\d{1,3}(?:[\u00a0\u202f ]\d{3})+(?:,\d+)?\S*|\S+/g) || [];
export async function fala(texto, lg = 'pt', fator = 1) {
  if (!ligada) return false; cala(); const meu = turno; await pausa(60);
  const m = lg !== 'pt' && /^(.+?)\s*\((.+)\)$/.exec(texto), partes = m ? [[m[1], lg], [m[2], 'pt']] : [[texto, lg]];
  for (const [t, l] of partes) { if (meu !== turno) return false; await diz(parte(t).map(p => dito(p, l)).filter(p => p.trim()), l, meu, null, fator); } return meu === turno;
}
/** Parte o texto de um elemento em palavras <span class="pal"> (só uma vez). */
function prepara(el) {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => n.data.trim() && !n.parentElement.closest('.pal, .frac, svg, [aria-hidden="true"], .nao-ler') ? 1 : 2 }), nos = []; while (w.nextNode()) nos.push(w.currentNode);
  for (const n of nos) { const f = document.createDocumentFragment(); let k = 0; for (const m of n.data.matchAll(/\d{1,3}(?:[\u00a0\u202f ]\d{3})+(?:,\d+)?[^\s]*|\S+/g)) { f.append(n.data.slice(k, m.index)); const s = document.createElement('span'); s.className = 'pal'; s.textContent = m[0]; f.append(s); k = m.index + m[0].length; } f.append(n.data.slice(k)); n.replaceWith(f); }
}
/** Lê um ou vários elementos por ordem, acendendo as palavras. fator: velocidade; tom: altura da voz (as personagens falam mais fino). */
export async function leElementos(els, botao, fator = 1, tom = 1) {
  if (!ligada) return false; cala(); const meu = turno; botao?.classList.add('a-falar'); await pausa(60);
  for (const el of [els].flat().filter(Boolean)) {
    prepara(el); const grupos = [];
    for (const p of el.querySelectorAll('.pal, .frac')) {
      if (p.closest('.nao-ler, [hidden]')) continue; const lg = p.closest('[lang]')?.lang.slice(0, 2) || 'pt', bloco = p.closest('p, li, h1, h2, h3, button, td, th, .bloco') || el; let g = grupos.at(-1);
      const d = p.classList.contains('frac') ? fracDita(p.firstChild.textContent, p.lastChild.textContent) : dito(p.textContent, COD[lg] ? lg : 'pt');
      if (!g || g.lg !== lg || g.bloco !== bloco) grupos.push(g = { lg: COD[lg] ? lg : 'pt', bloco, els: [], ditos: [] }); if (d.trim()) { g.els.push(p); g.ditos.push(d); }
    }
    for (const g of grupos) {
      if (meu !== turno) return false; if (!g.els.length) continue;
      await diz(g.ditos, g.lg, meu, i => { el.querySelectorAll('.pal.on, .frac.on').forEach(e => e.classList.remove('on')); g.els[i]?.classList.add('on'); }, fator, tom); if (meu === turno) await pausa(120);
    }
    if (meu !== turno) return false; el.querySelectorAll('.on').forEach(e => e.classList.contains('pal') || e.classList.contains('frac') ? e.classList.remove('on') : 0);
  }
  botao?.classList.remove('a-falar'); return true;
}
export const aFalar = () => !!document.querySelector('.a-falar');
