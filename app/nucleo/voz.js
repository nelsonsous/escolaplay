// Leitura em voz alta: lê em português europeu, inglês e francês e acende cada palavra enquanto lê.
// Usa a voz fluente (viva.js) e, se ela faltar ou o texto for pessoal, a voz do aparelho.
import { esc } from './util.js';
import * as viva from './viva.js';
import { ditos, dito, fracDita, cola, soPonto } from './dizer.js';
import { juizo, soltas, palavras } from './lingua.js';
import { TEXTOS, FORA, DUAS } from '../../conteudo/pt-nas-linguas.js';

const S = globalThis.speechSynthesis;
let vozes = [], turno = 0, ligada = true, ritmo = .95;
const carrega = () => { vozes = S?.getVoices() || []; };
if (S) { carrega(); S.addEventListener?.('voiceschanged', carrega); }
// O iOS só deixa a app falar por iniciativa própria depois de ter falado uma vez dentro de um toque: o primeiro toque diz uma letra sem som.
// O toque ouve-se à ida e à volta: se for ele a ligar a voz, ou a escolher a fluente, já serve.
const noToque = (f, liga = true) => { for (const ida of [true, false]) globalThis[liga ? 'addEventListener' : 'removeEventListener']?.('click', f, ida); };
let surda = null, solto = false, calou = 0, muda = false, falhou = 0, aoCalar = () => {}; // a letra sem som, enquanto se diz; já houve esse toque; quando se mandou calar a voz; ela não respondeu da última vez, em que leitura, e quem o quer saber
const solta = () => { if (!ligada) return; noToque(solta, false); solto = true; if (S.speaking || S.pending) return; const u = surda = new SpeechSynthesisUtterance('a'); u.volume = 0; u.lang = 'pt-PT'; u.onend = u.onerror = () => { if (surda === u) surda = null; }; S.speak(u); };
if (S) noToque(solta);
const destranca = () => { if (!ligada || !viva.escolhida()) return; noToque(destranca, false); viva.solta(); };
noToque(destranca);
export const ligaVoz = (v, r = .95, quem) => { ligada = v; ritmo = r; if (quem) viva.escolhe(quem); if (!v) cala(); };

const COD = { pt: ['pt-PT'], en: ['en-GB', 'en-IE', 'en-US'], fr: ['fr-FR', 'fr-CA'] };
const BOAS = /premium|enhanced|melhorada|aprimorada|siri|catarina|joana|serena|kate|daniel|audrey|aur[ée]lie|thomas/i, MAS = /eloquence|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley|albert|bad news|bells|boing|bubbles|cellos|jester|organ|trinoids|whisper|zarvox/i;
function voz(lg) {
  if (!vozes.length) carrega(); // o Safari pode dar a lista tarde e sem avisar
  for (const c of COD[lg]) { const l = vozes.filter(v => v.lang.replace('_', '-') === c && !MAS.test(v.name)); if (l.length) return l.sort((a, b) => nota(b) - nota(a))[0]; } return null;
}
const nota = v => (/premium/i.test(v.name + v.voiceURI) ? 4 : 0) + (/enhanced|melhorada/i.test(v.name + v.voiceURI) ? 2 : 0) + (BOAS.test(v.name) ? 1 : 0);
export { dito, fracDita, cola };
/** O aparelho tem voz nesta língua? Nos da Apple há sempre uma, mesmo quando a lista de vozes vem vazia: basta dizer a língua. */
const podeDizer = lg => !!S && (!!voz(lg) || !vozes.length || /Apple/.test(globalThis.navigator?.vendor || ''));
/** f corre quando a voz do aparelho deixar de responder. */
export const seCalar = f => { aoCalar = f; };
export const temVoz = lg => viva.pronta() || !muda && podeDizer(lg), temFluente = viva.pronta, temServidor = viva.existe;
/** Se se mandar ler agora, ouve-se alguma voz? */
export const vaiFalar = (lg = 'pt') => ligada && temVoz(lg);

// ——— que língua é? ———
export const lgDe = disc => disc === 'ing' ? 'en' : disc === 'fr' ? 'fr' : 'pt';
export const lingua = (t, disc) => { const l = lgDe(disc), x = String(t).replace(/\*/g, '').replace(/\u00a0/g, ' ').trim(); return l === 'pt' || !/\p{L}/u.test(x) || (l === 'en' ? /^[^\p{L}’']*[b-hj-z][^\p{L}’']*$/iu : /^[^\p{L}’']*[b-hj-xz][^\p{L}’']*$/iu).test(x) || TEXTOS[l].has(x) || !FORA[l].has(x) && juizo(x, l) < 0 ? 'pt' : l; };
/** As partes de uma célula ou de um título que podem estar em línguas diferentes: «être (ser)», «play → played». O que tem asteriscos trata-se à parte. */
const SEP = /([()/→=:;·+,]| [–—-] )/, letras = x => /\p{L}/u.test(x);
export const partesCel = t => t.replace(/\*+[^*]+\*+/g, '/').split(SEP).filter((x, i) => i % 2 === 0 && letras(x)).map(x => x.trim());
const semLg = n => !n.closest('.est, [lang]:not(html)');
/** Nas unidades de línguas, marca o que é estrangeiro: fica tocável e é lido com a voz certa. */
export function marca(el, disc) {
  const lg = lgDe(disc); if (lg === 'pt') return el;
  if (lg === 'fr') { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode, x = n.data.replace(/([\p{L}\d»]) ([?!:;»])(?!\s+\p{Ll}(?!\)))/gu, '$1\u00a0$2'); if (x !== n.data) n.data = x; } } // «Ça va ?» não se parte
  for (const e of el.querySelectorAll('em, strong')) if (!e.closest('.est') && lingua(e.textContent, disc) === lg && /\p{L}/u.test(e.textContent)) { e.classList.add('est'); e.lang = lg; }
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nos = []; while (w.nextNode()) if (w.currentNode.data.includes('«') && semLg(w.currentNode.parentElement)) nos.push(w.currentNode);
  for (const n of nos) { const t = document.createElement('template'); t.innerHTML = esc(n.data).replace(/«(.+?)»/g, (m, x) => lingua(x.replace(/&amp;/g, '&'), disc) === lg ? `«<span class="est" lang="${lg}">${x}</span>»` : m); n.replaceWith(t.content); }
  // Nas tabelas e nos títulos não há marcas: cada célula, ou parte dela, que não esteja na lista do português é estrangeira.
  const est = x => { const s = document.createElement('span'); s.className = 'est'; s.lang = lg; s.textContent = x; return s; };
  for (const c of el.querySelectorAll('.tabela td, .tabela th, h2, h3, h4')) {
    if (!semLg(c)) continue; const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT), nos = []; while (w.nextNode()) if (letras(w.currentNode.data) && semLg(w.currentNode.parentElement)) nos.push(w.currentNode);
    for (const n of nos) { let misto = false; const P = n.data.split(SEP), fora = x => letras(x) && lingua(x.trim(), disc) === lg && !(misto && palavras(x).every(w => DUAS[lg].has(w))), L = P.filter((x, i) => i % 2 === 0 && letras(x)); misto = !L.every(fora); if (!L.some(fora)) continue; const f = document.createDocumentFragment(); for (const x of L.every(fora) ? [n.data] : P) { if (!fora(x) && x !== n.data) { f.append(x); continue; } const [, a, m, b] = /^(\s*)(.*?)(\s*)$/s.exec(x); f.append(a, est(m), b); } n.replaceWith(f); }
  }
  // Frases inteiras na língua da disciplina, sem marca: «Regarde. Qui est-ce ?». Uma frase só com nomes segue a vizinha.
  const v = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), F = []; while (v.nextNode()) if (/\p{L}{2}/u.test(v.currentNode.data) && semLg(v.currentNode.parentElement) && !v.currentNode.parentElement.closest('td, th, h3, h4, svg')) F.push(v.currentNode);
  for (const n of F) {
    const P = n.data.match(/[^.!?:]+[.!?:]*\s*|[.!?:]+\s*/g), J = P.map(x => juizo(x, lg)); if (!J.includes(1) && !P.some(x => soltas(x, lg).length)) continue; J.forEach((j, i) => { if (!j && (J[i - 1] === 1 || J[i + 1] === 1)) J[i] = 1; });
    const f = document.createDocumentFragment(); for (let i = 0; i < P.length; i++) { let x = P[i]; if (J[i] !== 1) { let k = 0; for (const [a, z] of soltas(x, lg)) { f.append(x.slice(k, a), est(x.slice(a, z))); k = z; } f.append(x.slice(k)); continue; } while (J[i + 1] === 1) x += P[++i]; const [, a, m, b] = /^(\s*)([^]*?)(\s*)$/.exec(x); f.append(a, est(m), b); } n.replaceWith(f);
  }
  return el;
}

// ——— falar ———
/** Cala a voz do aparelho, só se ela estiver a falar. No iOS, mandar calar e falar logo a seguir corta a frase nova na primeira letra; por isso a letra sem som acaba por si, e depois de calar esperam-se 250 ms. */
function calaS() { if (!S || !(surda ? S.pending : S.speaking || S.pending)) return; S.cancel(); surda = null; calou = Date.now(); }
export function cala() { turno++; calaS(); viva.para(); document.querySelectorAll('.pal.on, .frac.on').forEach(e => e.classList.remove('on')); document.querySelectorAll('.a-falar').forEach(e => e.classList.remove('a-falar')); }
const pausa = ms => new Promise(r => setTimeout(r, ms));
const LETRA = 68, palavraEm = (t, k) => /^\S*/.exec(t.slice(k))[0]; // milissegundos por letra, em média
/** Uma tentativa de ler um texto com a voz do aparelho; aoPonto(k) corre quando ela chega à letra k. Dá Infinity se leu tudo, a letra em que ficou se foi cortada e -1 se nem começou. */
const tenta = (txt, v, lg, r, tom, aoComeco, aoPonto) => new Promise(f => {
  const u = new SpeechSynthesisUtterance(txt), pedido = Date.now(); let onde = -1, t0 = 0, tp = 0, id = 0; // onde vai, quando começou e quando avisou a última palavra
  /** Leu tudo? Se a voz avisa palavra a palavra, vê-se onde ficou; no resto, acabar cedo de mais é ter sido cortada. acabou: ela disse que acabou, ou é só silêncio há muito tempo? */
  const leu = acabou => { const p = tp ? onde + palavraEm(txt, onde).length : 0, falta = txt.length - p; return !/[\p{L}\p{N}]/u.test(txt.slice(p)) || (!tp || acabou && falta < 12) && Date.now() - (tp || t0 || pedido) > 80 + (txt.length - (tp ? onde : 0)) * 22 / r; };
  const acaba = x => { clearTimeout(id); u.onstart = u.onend = u.onerror = u.onboundary = null; f(x); }, vigia = ms => { clearTimeout(id); id = setTimeout(() => acaba(t0 && leu() ? Infinity : onde), ms); };
  const comeca = () => { if (t0) return; t0 = Date.now(); onde = 0; vigia(txt.length * LETRA / r * 2.5 + 4000); aoComeco(); };
  if (v) u.voice = v; u.lang = v?.lang || COD[lg][0]; u.rate = r; u.pitch = tom; u.onstart = comeca; u.onend = () => acaba(leu(true) ? Infinity : onde); u.onerror = () => acaba(t0 && leu(true) ? Infinity : onde);
  u.onboundary = e => { if (e.name && e.name !== 'word') return; comeca(); tp = Date.now(); onde = e.charIndex; vigia(palavraEm(txt, onde).replace(/\d/g, '0123456789').length * LETRA / r * 3 + 2500); aoPonto(onde); }; // um número grande leva muito tempo a dizer
  vigia(solto && !muda ? 2500 : 900); S.speak(u); globalThis.__u = u; // o Safari larga a fala se o objeto for recolhido
});
/** Diz uma lista de palavras com a voz do aparelho; aoPalavra(i) corre quando a i-ésima começa. Se o iOS a cortar, continua na palavra em que ela ia, e com a voz que o sistema escolher. Se não houver maneira, segue o mesmo compasso em silêncio. */
async function diz(palavras, lg, meu, aoPalavra, fator = 1, tom = 1) {
  const r = ritmo * fator * (lg === 'pt' ? 1 : .92), ha = podeDizer(lg); let de = 0, mal = 0, tm = []; const larga = () => { tm.forEach(clearTimeout); tm = []; };
  const compasso = () => { let n = 0; for (let i = de; i < palavras.length; i++) { tm.push(setTimeout(() => meu === turno && aoPalavra?.(i), n * LETRA / r)); n += palavras[i].length + 1; } return n * LETRA / r; };
  while (ha && mal < (falhou === meu ? 0 : solto && !muda ? 3 : 1)) {
    const falta = calou + 250 - Date.now(); if (falta > 0) await pausa(falta); if (meu !== turno) return;
    const ini = []; let n = 0, viu = false; for (const p of palavras.slice(de)) { ini.push(n); n += p.length + 1; } const qual = k => { let i = 0; while (i + 1 < ini.length && ini[i + 1] <= k) i++; return de + i; };
    const x = await tenta(palavras.slice(de).join(' '), mal ? null : voz(lg), lg, r, tom, () => tm.push(setTimeout(() => viu || compasso(), 500)), k => { if (!viu) larga(); viu = true; if (meu === turno) aoPalavra?.(qual(k)); });
    larga(); if (meu !== turno) return; if (x === Infinity) { muda = false; return; }
    const k = qual(x); mal = k > de + 3 ? 0 : mal + 1; de = k; calaS(); calou = Date.now(); if (x < 0 && mal > 1) break; S.resume?.();
  }
  if (ha) falhou = meu; if (ha && solto && !muda) { muda = true; aoCalar(); }
  if (aoPalavra) await pausa(300 + compasso());
}
/** Instante (ms) em que começa cada palavra: os que o servidor mediu e, para as que faltarem, à proporção das letras. */
export function compassos(palavras, P) {
  const ini = [], T = palavras.map(() => null), n = palavras.length; let c = 0, j = 0; for (const p of palavras) { ini.push(c); c += p.length + 1; }
  for (const [k, ms] of P) { if (k < 0) break; while (j + 1 < n && ini[j + 1] <= k) j++; T[j] ??= ms; }
  for (let i = 0; i < n; i++) { if (T[i] != null) continue; let b = i; while (b < n && T[b] == null) b++; const [ca, ta] = i ? [ini[i - 1], T[i - 1]] : [0, 0], [cb, tb] = b < n ? [ini[b], T[b]] : [c, P[P.length - 1][1]]; for (; i < b; i++) T[i] = ta + (tb - ta) * (ini[i] - ca) / Math.max(1, cb - ca); }
  return T;
}

// Uma palavra a ler é { d: o que se diz, lg, meu: é texto pessoal?, novo: começa um bloco?, e: os elementos que acendem }.
const reparte = (W, corta) => W.reduce((R, w, i) => { i && !corta(W[i - 1], w) ? R[R.length - 1].push(w) : R.push([w]); return R; }, []), junta = W => W.map(w => w.d).join(' ');
/** Um pedido em bocados [língua, texto], para cada língua ter a sua voz. */
export const bocados = W => reparte(W, (a, b) => a.lg !== b.lg).map(x => [x[0].lg, junta(x)]);
/** Reparte as palavras em pedidos: junta os blocos curtos (menos esperas e leitura mais ligada) e corta os compridos no fim de uma frase. O primeiro é mais curto, para começar depressa. */
export function pedacos(W) {
  const R = [], fim = w => /[.!?:;…]["»)]?$/.test(w.d); let a = null, n = 0, vozes = 0;
  for (const w of W) {
    let u = a?.[a.length - 1]; if (u && w.novo && !fim(u) && !u.d.endsWith(',')) u.d += '.';
    if (u && (u.meu !== w.meu || n + w.d.length > 600 || vozes >= 40 && u.lg !== w.lg || n > (R.length > 1 ? 260 : 130) && (w.novo || fim(u)))) a = u = null;
    if (!a) { R.push(a = []); n = vozes = 0; } if (u?.lg !== w.lg) vozes++; a.push({ ...w }); n += w.d.length + 1;
  }
  return R;
}
const pede = (g, fator, tom) => viva.traz(bocados(g), tom !== 1, fator < .9);
let parada = 0; // a leitura que o sistema interrompeu
let pressa = 0; // com a rede lenta, espera-se uma vez; no minuto seguinte, a voz do aparelho entra logo
/** Lê um pedido com a voz fluente. false: não chegou a tempo, e quem chamou usa a do aparelho. */
async function fluente(g, meu, acende, fator, tom) {
  const c = await Promise.race([pede(g, fator, tom), pausa(Date.now() < pressa ? 700 : 3500).then(() => 0)]); if (c === 0) pressa = Date.now() + 6e4; if (meu !== turno) return true; if (!c) return false;
  const T = acende && compassos(g.map(w => w.d), c.P); let i = -1;
  const r = await viva.toca(c, ritmo / .95, T && (t => { let k = i; while (k + 1 < T.length && T[k + 1] <= t + 40) k++; if (k !== i && meu === turno) acende(g[i = k].e); }));
  if (r === null && meu === turno) { parada = meu; cala(); } return r !== false || meu !== turno;
}
/** Lê as palavras com a melhor voz que houver. Se a fluente falhar, a do aparelho leva o resto até ao fim, para não andar a trocar. */
async function le(W, meu, acende, fator, tom) {
  let boa = viva.escolhida(); const P = boa ? pedacos(W) : [W];
  for (let k = 0; k < P.length; k++) {
    if (meu !== turno) return false; const g = P[k], seg = P[k + 1], usa = boa && !g[0]?.meu; if (usa) pede(g, fator, tom).then(c => c && meu === turno && seg && !seg[0].meu && pede(seg, fator, tom));
    if (usa && (boa = await fluente(g, meu, acende, fator, tom))) { if (meu === turno && acende && seg) await pausa(240); continue; }
    for (const b of reparte(g, (x, y) => y.novo || x.lg !== y.lg)) { if (meu !== turno) return false; await diz(b.map(w => w.d), b[0].lg, meu, acende && (i => acende(b[i].e)), fator, tom); if (meu === turno && acende) await pausa(120); }
  }
  return meu === turno;
}

// ——— o que fica no aparelho ———
let nomes = () => []; /** Quem dá os nomes dos perfis: um bloco que tenha um deles nunca sai do aparelho. O que se escreve na app leva data-meu. */
export const reserva = f => { nomes = f; };
/** Este texto, tal como está no ecrã, tem o nome de alguém? Do nome só contam as letras e os algarismos: os emojis e os parênteses mudam ao serem lidos. */
function temNome(t) {
  const N = nomes().map(n => n?.match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*/gu)?.join('[^\\p{L}\\p{N}]+')).filter(n => n?.length > 1);
  return N.length > 0 && new RegExp(`(^|[^\\p{L}])(${N.join('|')})($|[^\\p{L}])`, 'iu').test(t);
}

// ——— do texto às palavras ———
const parte = t => t.match(/\d{1,3}(?:[\u00a0\u202f ]\d{3})+(?:,\d+)?\S*|\S+/g) || [];
/** As palavras de um texto simples. Num estrangeirismo com explicação, «cat (gato)», o que está entre parênteses é português. */
function simples(texto, lg) {
  const t = String(texto), m = lg !== 'pt' && /^(.+?)\s*(\(.+\))$/.exec(t), T = (m ? [[m[1], lg], [m[2], 'pt']] : [[t, lg]]).flatMap(([x, l]) => parte(x).map(t => ({ t, lg: l })));
  const meu = temNome(t); return ditos(T).map((d, i) => ({ d, lg: T[i].lg, meu, novo: !i, e: [] })).filter(w => w.d);
}
export async function fala(texto, lg = 'pt', fator = 1) { if (!ligada) return false; cala(); const meu = turno; await pausa(60); return le(simples(texto, lg), meu, null, fator, 1); }
/** Pede já o que se vai ler a seguir (um texto simples da app), para não haver espera. */
export function aquece(t, lg = 'pt', tom = 1) { if (!ligada || !t || !viva.escolhida()) return; const g = pedacos(simples(t, lg))[0]; if (g && !g[0].meu) pede(g, 1, tom); }
/** Parte o texto de um elemento em palavras <span class="pal"> (só uma vez). */
function prepara(el) {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => n.data.trim() && !n.parentElement.closest('.pal, .frac, svg, [aria-hidden="true"], .nao-ler') ? 1 : 2 }), nos = []; while (w.nextNode()) nos.push(w.currentNode);
  for (const n of nos) { const f = document.createDocumentFragment(); let k = 0; for (const m of n.data.matchAll(/\d{1,3}(?:[\u00a0\u202f ]\d{3})+(?:,\d+)?[^\s]*|\S+/g)) { f.append(n.data.slice(k, m.index)); const s = document.createElement('span'); s.className = 'pal'; s.textContent = m[0]; f.append(s); k = m.index + m[0].length; } f.append(n.data.slice(k)); n.replaceWith(f); }
}
const corrido = e => /^inline/.test(getComputedStyle(e).display);
/** O carácter que está mesmo antes desta palavra; '' no início de um bloco. Sem espaço, como em **Nota**: ou **re**ler, é tudo a mesma palavra. */
function antesDe(p) {
  for (let a = p; ;) {
    while (!a.previousSibling) { a = a.parentElement; if (!a || getComputedStyle(a).display !== 'inline') return ''; }
    a = a.previousSibling; if (a.nodeType === 1 && (a.matches('br, img, svg, button, input') || getComputedStyle(a).display !== 'inline')) return ''; if (a.textContent) return a.textContent.slice(-1);
  }
}
/** Esta palavra continua a anterior? A pontuação junta-se sempre; o resto, só na mesma língua. Em francês há um espaço (inseparável) antes de ? ! : ; */
function continua(u, t, lg, p) {
  if ((lg === u.lg || soPonto(t)) && cola(u.frac ? '0' : u.t, t)) { const c = antesDe(p); if (/\S/.test(c)) return true; }
  return /^[?!:;»]+$/.test(t) && /\p{L}[\p{L}\d.»”’)]$/u.test(u.t) && /[\u00a0\u202f]/.test(antesDe(p));
}
/** As palavras a ler de um ou vários elementos, por ordem. */
export function palavrasDe(els) {
  const W = [];
  for (const el of [els].flat().filter(Boolean)) {
    prepara(el); const casas = new Map(); let bloco = null, T = [];
    const fecha = () => { let novo = true; const nome = temNome(T.map(x => x.t).join(' ')); ditos(T).forEach((d, i) => { if (d) { const { lg, meu, e } = T[i]; W.push({ d, lg, meu: meu || nome, novo, e }); novo = false; } }); T = []; };
    for (const p of el.matches('.pal, .frac') ? [el] : el.querySelectorAll('.pal, .frac')) {
      if (p.closest('.nao-ler, [hidden]')) continue; const l = p.closest('[lang]')?.lang.slice(0, 2), lg = COD[l] ? l : 'pt', frac = p.classList.contains('frac') && [p.firstChild.textContent, p.lastChild.textContent], t = frac ? '' : p.textContent, pai = p.parentElement;
      if (!casas.has(pai)) { let b = pai; while (b && b !== el && corrido(b)) b = b.parentElement; casas.set(pai, b); } const b = casas.get(pai), u = T[T.length - 1];
      if (b !== bloco) { fecha(); bloco = b; } else if (u && !frac && continua(u, t, lg, p)) { u.t += t; u.e.push(p); continue; }
      T.push({ t, lg, frac, meu: !!p.closest('[data-meu]'), e: [p] });
    }
    fecha();
  }
  return W;
}
/** Lê um ou vários elementos por ordem, acendendo as palavras. fator: velocidade; tom: diferente de 1, fala a segunda voz (as personagens das conversas). Dá true no fim, false se foi calada e null se foi o sistema a interromper. */
export async function leElementos(els, botao, fator = 1, tom = 1) {
  if (!ligada) return false; cala(); const meu = turno; botao?.classList.add('a-falar'); await pausa(60); if (meu !== turno) return false; let acesas = [];
  const acende = E => { acesas.forEach(e => e.classList.remove('on')); (acesas = E).forEach(e => e.classList.add('on')); };
  if (!await le(palavrasDe(els), meu, acende, fator, tom)) return parada === meu ? null : false; acende([]); botao?.classList.remove('a-falar'); return true;
}
export const aFalar = () => !!document.querySelector('.a-falar');
