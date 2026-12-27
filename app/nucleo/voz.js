// Leitura em voz alta, em português europeu, inglês e francês, a acender cada palavra. Lê a voz gravada (gravada.js); o que não está gravado, como um nome ou uma pergunta feita na hora, lê a voz do aparelho.
import { esc } from './util.js';
import { ditos, dito, fracDita, cola, soPonto } from './dizer.js';
import { juizo, soltas, palavras } from './lingua.js';
import * as gravada from './gravada.js';
import { TEXTOS, FORA, DUAS } from '../../conteudo/pt-nas-linguas.js';

const S = globalThis.speechSynthesis;
let vozes = [], turno = 0, ligada = true, ritmo = .95;
const carrega = () => { vozes = S?.getVoices() || []; };
if (S) { carrega(); S.addEventListener?.('voiceschanged', carrega); }
// O iOS só deixa a app falar por iniciativa própria depois de ter falado uma vez dentro de um toque: o primeiro toque diz uma letra sem som.
// O toque ouve-se à ida e à volta: se for ele a ligar a voz, já serve. Num vídeo não: falar, mesmo sem som, parava-o.
const noToque = (f, liga = true) => { for (const ida of [true, false]) globalThis[liga ? 'addEventListener' : 'removeEventListener']?.('click', f, ida); };
let surda = null, solto = false, calou = 0, muda = false, falhou = 0, aoCalar = () => {}; // a letra sem som, enquanto se diz; já houve esse toque; quando se mandou calar a voz; ela não respondeu da última vez, em que leitura, e quem o quer saber
const solta = e => { if (!ligada || e.target.closest?.('.sala')) return; noToque(solta, false); solto = true; gravada.solta(); if (!S || S.speaking || S.pending) return; const u = surda = new SpeechSynthesisUtterance('a'); u.volume = 0; u.lang = 'pt-PT'; u.onend = u.onerror = () => { if (surda === u) surda = null; }; S.speak(u); };
noToque(solta);
export const ligaVoz = (v, r = .95, ano = 0) => { ligada = v; ritmo = r; if (!v) cala(); else if (ano) gravada.escolhe(ano); };
/** A velocidade escolhida no perfil, para o que já está gravado: 1 é a normal. */
export const andamento = () => ritmo / .95;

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
export const temVoz = lg => gravada.pronta() || !muda && podeDizer(lg);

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
  // Frases inteiras na língua da disciplina, mesmo com um negrito pelo meio: «Regarde. Qui est-ce ?», «Hugo **habite** à Lille.» Uma frase só com nomes segue a vizinha.
  const v = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), blocos = new Map(); while (v.nextNode()) { const n = v.currentNode; let b = n.parentElement; if (b.closest('td, th, svg, [data-dito]')) continue; while (b !== el && /^(SPAN|EM|STRONG|B|I)$/.test(b.tagName) && !b.matches('.frase b')) b = b.parentElement; if (!blocos.has(b)) blocos.set(b, []); blocos.get(b).push(n); }
  for (const N of blocos.values()) {
    // «**mirror**: espelho; **bath**: banheira»: numa lista de vocabulário, o que vem depois dos dois pontos é a tradução.
    const tudo = N.map(n => n.data).join(''), P = tudo.match(/;[^;:]{1,30}:/.test(tudo) ? /[^.!?:;]+[.!?:;]*\s*|[.!?:;]+\s*/g : /[^.!?:]+[.!?:]*\s*|[.!?:]+\s*/g) || [], J = P.map(x => juizo(x, lg)), R = [];
    const traducao = i => i > 0 && J[i - 1] >= 0 && /\p{L}\s*:\s*$/u.test(P[i - 1]) && palavras(P[i - 1]).length < 5;
    J.forEach((j, i) => { if (!j && /\p{L}{2}/u.test(P[i]) && !traducao(i) && (J[i - 1] === 1 || J[i + 1] === 1)) J[i] = 1; });
    let k = 0; P.forEach((x, i) => { if (J[i] === 1) { const a = k + /^\s*/.exec(x)[0].length, z = k + x.trimEnd().length, u = R[R.length - 1]; if (J[i - 1] === 1 && u) u[1] = z; else R.push([a, z]); } else for (const [a, z] of soltas(x, lg)) R.push([k + a, k + z]); k += x.length; });
    k = 0; for (const n of N) { const de = k, x = n.data; k += x.length; const Q = R.map(([a, z]) => [Math.max(a, de) - de, Math.min(z, k) - de]).filter(([a, z]) => letras(x.slice(Math.max(0, a), Math.max(0, z)))); if (!Q.length || !semLg(n.parentElement)) continue; const f = document.createDocumentFragment(); let m = 0; for (const [a, z] of Q) { f.append(x.slice(m, a), est(x.slice(a, z))); m = z; } f.append(x.slice(m)); n.replaceWith(f); }
  }
  return el;
}

// ——— falar ———
/** Cala a voz do aparelho, só se ela estiver a falar. No iOS, mandar calar e falar logo a seguir corta a frase nova na primeira letra; por isso a letra sem som acaba por si, e depois de calar esperam-se 250 ms. */
function calaS() { if (!S || !(surda ? S.pending : S.speaking || S.pending)) return; S.cancel(); surda = null; calou = Date.now(); }
export function cala() { turno++; gravada.para(); calaS(); document.querySelectorAll('.pal.on, .frac.on').forEach(e => e.classList.remove('on')); document.querySelectorAll('.a-falar').forEach(e => e.classList.remove('a-falar')); }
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
// Uma palavra a ler é { d: o que se diz, lg, novo: começa um bloco?, e: os elementos que acendem }.
/** Lê as palavras por ordem: com a voz gravada, se tiver as frases todas; se não, com a do aparelho, bloco a bloco, cada língua com a sua voz. */
async function le(W, meu, acende, fator, tom) {
  const g = await gravada.le(W, tom !== 1, andamento() * fator, () => meu === turno, acende && (w => acende(w.e))); if (meu !== turno) return false; if (g === false) cala(); if (g !== null) return g;
  const B = []; for (const w of W) { const b = B[B.length - 1]; if (!b || w.novo || b[0].lg !== w.lg) B.push([w]); else b.push(w); }
  for (const b of B) { if (meu !== turno) return false; await diz(b.map(w => w.d), b[0].lg, meu, acende && (i => acende(b[i].e)), fator, tom); if (meu === turno && acende) await pausa(120); }
  return meu === turno;
}

// ——— do texto às palavras ———
const parte = t => t.match(/\d{1,3}(?:[\u00a0\u202f ]\d{3})+(?:,\d+)?\S*|\S+/g) || [];
/** As palavras de um texto simples. Num estrangeirismo com explicação, «cat (gato)», o que está entre parênteses é português, a não ser que se veja que não. */
function simples(texto, lg) {
  const t = String(texto), m = lg !== 'pt' && /^(.+?)\s*(\(.+\))$/.exec(t), T = (m ? [[m[1], lg], [m[2], juizo(m[2], lg) === 1 ? lg : 'pt']] : [[t, lg]]).flatMap(([x, l]) => parte(x).map(t => ({ t, lg: l })));
  return ditos(T).map((d, i) => ({ d, lg: T[i].lg, novo: !i, e: [] })).filter(w => w.d);
}
export async function fala(texto, lg = 'pt', fator = 1) { if (!ligada) return false; cala(); const meu = turno; await pausa(60); return le(simples(texto, lg), meu, null, fator, 1); }
/** Parte o texto de um elemento em palavras <span class="pal"> (só uma vez). */
function prepara(el) {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => n.data.trim() && !n.parentElement.closest('.pal, .frac, svg, [aria-hidden="true"], .nao-ler') ? 1 : 2 }), nos = []; while (w.nextNode()) nos.push(w.currentNode);
  for (const n of nos) { const f = document.createDocumentFragment(); let k = 0; for (const m of n.data.matchAll(/\d{1,3}(?:[\u00a0\u202f ]\d{3})+(?:,\d+)?[^\s]*|\S+/g)) { f.append(n.data.slice(k, m.index)); const s = document.createElement('span'); s.className = 'pal'; s.textContent = m[0]; f.append(s); k = m.index + m[0].length; } f.append(n.data.slice(k)); n.replaceWith(f); }
}
const corrido = e => /^inline/.test(getComputedStyle(e).display);
/** O carácter que está mesmo antes desta palavra; '' no início de um bloco. Os números tocáveis dos problemas (.dado) são texto corrido. Sem espaço, como em **Nota**: ou **re**ler, é tudo a mesma palavra. */
function antesDe(p) {
  for (let a = p; ;) {
    while (!a.previousSibling) { a = a.parentElement; if (!a || getComputedStyle(a).display !== 'inline') return ''; }
    a = a.previousSibling; if (a.nodeType === 1 && a.matches('.vaga')) return '_'; if (a.nodeType === 1 && !a.matches('.frac, .dado') && (a.matches('br, img, svg, button, input') || getComputedStyle(a).display !== 'inline')) return ''; if (a.textContent) return a.textContent.slice(-1);
  }
}
/** Esta palavra continua a anterior? A pontuação junta-se sempre; o resto, só na mesma língua. Em francês há um espaço (inseparável) antes de ? ! : ; */
function continua(u, t, lg, p) {
  if ((lg === u.lg || soPonto(t)) && cola(u.frac || u.vaga ? '0' : u.t, t)) { const c = antesDe(p); if (/\S/.test(c)) return true; }
  return /^[?!:;»]+$/.test(t) && /\p{L}[\p{L}\d.»”’)]$/u.test(u.t) && /[\u00a0\u202f]/.test(antesDe(p));
}
/** As palavras a ler de um ou vários elementos, por ordem. data-dito: o que se diz em vez do que está escrito («F» é «falso»). */
export function palavrasDe(els) {
  const W = [];
  for (const el of [els].flat().filter(Boolean)) {
    prepara(el); const casas = new Map(); let bloco = null, T = [], corte = false;
    const fecha = () => { let novo = true; ditos(T).forEach((d, i) => { if (d) { W.push({ d, lg: T[i].lg, novo, e: T[i].e }); novo = false; } }); T = []; };
    // .vaga: um espaço por preencher também se diz
    for (const p of el.matches('.pal, .frac') ? [el] : el.querySelectorAll('.pal, .frac, .vaga')) {
      const vaga = p.matches('.vaga'); if (p.closest('.nao-ler, [hidden]') || vaga && p.textContent) continue; const l = p.closest('[lang]')?.lang.slice(0, 2), lg = COD[l] ? l : 'pt', frac = p.classList.contains('frac') && [p.firstChild.textContent, p.lastChild.textContent], pai = p.parentElement; let t = frac ? '' : vaga ? '___' : pai.dataset.dito || p.textContent;
      if (!casas.has(pai)) { let b = pai; while (b && b !== el && corrido(b)) b = b.parentElement; casas.set(pai, b); } const b = casas.get(pai), u = T[T.length - 1];
      if (pai.matches('.risco')) { if (u) u.t = u.t.replace(/-?$/, ','); corte = true; continue; } if (corte) { t = t.replace(/^-/, ''); corte = false; } // «sapa-|to» lê-se «sapa, to»
      if (b !== bloco) { fecha(); bloco = b; } else if (u && !frac && continua(u, t, lg, p)) { u.t += t; u.e.push(p); continue; }
      T.push({ t, lg, frac, vaga, e: [p] });
    }
    fecha();
  }
  return W;
}
/** Lê um ou vários elementos por ordem, acendendo as palavras. fator: velocidade; tom: diferente de 1, fala a segunda voz (as personagens das conversas). Dá true no fim e false se foi calada. */
export async function leElementos(els, botao, fator = 1, tom = 1) {
  if (!ligada) return false; cala(); const meu = turno; botao?.classList.add('a-falar'); await pausa(60); if (meu !== turno) return false; let acesas = [];
  const acende = E => { acesas.forEach(e => e.classList.remove('on')); (acesas = E).forEach(e => e.classList.add('on')); };
  if (!await le(palavrasDe(els), meu, acende, fator, tom)) return false; acende([]); botao?.classList.remove('a-falar'); return true;
}
export const aFalar = () => !!document.querySelector('.a-falar');
