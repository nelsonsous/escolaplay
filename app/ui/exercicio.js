// Os 14 tipos de exercício. monta(ex, {disc, mudou, pronto}) devolve
// { el, completo(), resposta(), mostra(res, final), como: a linha que diz o que se faz, falta(): o que falta para poder verificar }
// mostra() pinta o que está certo e errado; se não for final, deixa tentar outra vez sem apagar o que já está bem.
import { h, md, mdJunto, num, plural, baralha, $$ } from '../nucleo/util.js';
import { lingua, marca, fala } from '../nucleo/voz.js';
import { som } from '../nucleo/som.js';
import { numero } from '../nucleo/corrigir.js';
import { ic, toast } from './base.js';
import { visual, mostrador } from './visuais.js';
import { imagem, semVazio } from './figura.js';
import { ehImagem, partesImagem, nomeParte, nomeObjeto, porLeitura } from './figura-base.js';

const soNumeros = l => l.every(x => Number.isFinite(numero(String(x).replace(/[€%°]|[a-zç²³]+$/gi, '')))), LET = 'ABCDEF';
/** Texto (ou imagem, «img:id») de uma opção: marca a língua certa para a voz. */
export const texto = (t, disc, cls = 'tx') => { if (ehImagem(t)) { const { id, leg } = partesImagem(t); return semVazio(h('span.' + cls + '.im', imagem(id), leg ? texto(leg, disc, 'lg') : null), leg ? ' ' : nomeObjeto(id)); } const s = h('span.' + cls, { html: md(typeof t === 'number' ? num(t) : t) }), l = lingua(t, disc); if (l !== 'pt') s.lang = l; else marca(s, disc); return s; };
/** Opções que são letras de uma figura: ficam por ordem e sem outra letra ao lado. */
export const soLetras = l => l.every(x => /^[A-L]$/.test(x));
/** «A: gesso», «B: sal-gema»: também ficam pela ordem das letras. */
const comLetra = l => l.every(x => /^[A-L]: /.test(x));
/** A figura ou as respostas já falam de A e B: outras letras ao lado das respostas só confundiam. */
export const semLetras = ex => !!(ex.visual?.letras && ex.visual.letras.length !== 0) || ex.ops.some(x => /^A[:,]|(^|\s)[B-L](?=[:,.)]|$)|\sA$|^A$/.test(x) || /^[AB] é /.test(x));
const dizer = (t, disc) => { if (ehImagem(t)) return; const l = lingua(t, disc); if (l !== 'pt') fala(String(t).replace(/\*/g, ''), l); };

// ——— fichas que se tocam ou se arrastam ———
function arrasta(raiz, { alvos, pousa, toca }) {
  raiz.addEventListener('pointerdown', e => {
    const f = e.target.closest('.ficha'); if (!f || f.disabled || raiz.dataset.fim || e.button > 0) return; const x0 = e.clientX, y0 = e.clientY; let voa = null, alvo = null;
    const mexe = v => {
      if (!voa) { if (Math.hypot(v.clientX - x0, v.clientY - y0) < 9) return; voa = f.cloneNode(true); voa.classList.add('voa'); voa.style.width = f.offsetWidth + 'px'; document.body.append(voa); f.style.opacity = .3; som('escolhe'); }
      v.preventDefault(); voa.style.left = v.clientX + 'px'; voa.style.top = v.clientY + 'px'; let novo = null, d = 1e9;
      for (const a of alvos(f)) { const r = a.getBoundingClientRect(), m = 14; if (v.clientX > r.left - m && v.clientX < r.right + m && v.clientY > r.top - m && v.clientY < r.bottom + m) { const q = Math.hypot(v.clientX - (r.left + r.right) / 2, v.clientY - (r.top + r.bottom) / 2); if (q < d) { d = q; novo = a; } } }
      if (novo !== alvo) { alvo?.classList.remove('alvo'); novo?.classList.add('alvo'); alvo = novo; }
    };
    const fim = v => { for (const [n, g] of [['pointermove', mexe], ['pointerup', fim], ['pointercancel', fim]]) removeEventListener(n, g); f.style.opacity = ''; alvo?.classList.remove('alvo'); if (voa) { voa.remove(); if (v.type === 'pointerup') pousa(f, alvo); f.dataset.arrastou = 1; setTimeout(() => delete f.dataset.arrastou, 60); } };
    addEventListener('pointermove', mexe, { passive: false }); addEventListener('pointerup', fim); addEventListener('pointercancel', fim);
  });
  raiz.addEventListener('click', e => { const f = e.target.closest('.ficha'); if (f && !f.disabled && !raiz.dataset.fim && !f.dataset.arrastou) toca(f); });
}
const ficha = (t, disc, k) => { const f = h('button.ficha', { type: 'button', dados: { k } }, texto(t, disc)); f.valor = t; return f; };

const curtas = ex => ex.ops.length % 2 === 0 && ex.ops.every(x => String(x).length <= 13);
/** As opções: imagens em quadros, letras lado a lado, respostas curtas em duas colunas, as outras uma por linha. */
const opcoes = (ex, bs, mais = '') => h('div.ops' + mais + (ex.ops.every(ehImagem) ? '.quadros' : soLetras(ex.ops) ? '.de-letras' : ''), { role: 'group', dados: curtas(ex) ? { dois: 1 } : {} }, bs);
/** Em ecrãs estreitos, nenhuma palavra se parte ao meio: as respostas curtas só ficam em duas colunas se couberem, e os pares usam letra mais pequena se for preciso. */
export function arruma(rol) {
  const sai = e => [...e.querySelectorAll('.tx')].some(t => t.scrollWidth > t.clientWidth + 1), o = rol.querySelector('.ops[data-dois]:not(.quadros,.de-letras)'), P = rol.querySelector('.pares');
  if (o) { o.classList.add('dois'); if (sai(o)) o.classList.remove('dois'); } if (P) for (const l of [1, .88, .8, .72]) { P.classList.toggle('miudos', l < 1); P.style.setProperty('--l', l); if (!sai(P)) break; }
}

const T = {
  mc(ex, o) {
    const fim = ex.ops.map(x => /\s([A-L])$/.exec(x)?.[1]), nomes = fim.every(Boolean) && new Set(fim).size === fim.length, bola = !soLetras(ex.ops) && !nomes && semLetras(ex); // «Amostra B» leva a sua letra, e não outra
    const letras = soLetras(ex.ops), idx = nomes ? ex.ops.map((_, i) => i).sort((a, b) => fim[a] < fim[b] ? -1 : 1) : letras || comLetra(ex.ops) || soNumeros(ex.ops) || ex.ops.some(x => /^(nenhum|todas|ambas)/i.test(x)) ? ex.ops.map((_, i) => i) : baralha(ex.ops.map((_, i) => i)); let sel = null;
    const bs = idx.map((i, k) => h('button.op', { type: 'button', 'aria-pressed': 'false', onclick: () => { sel = i; for (const b of bs) { const s = b.i === i; b.classList.toggle('sel', s); b.setAttribute('aria-pressed', String(s)); } som('escolhe'); dizer(ex.ops[i], o.disc); o.mudou(); } }, h('span.let.nao-ler' + (bola ? '.bola' : ''), letras || bola ? null : nomes ? fim[i] : LET[k]), texto(ex.ops[i], o.disc))); bs.forEach((b, k) => b.i = idx[k]);
    return { el: opcoes(ex, bs), completo: () => sel !== null, resposta: () => sel, mostra(r, fim) {
      for (const b of bs) { b.classList.remove('sel'); if (b.i === sel) { b.classList.add(r.ok ? 'ok' : 'mal'); b.disabled = true; if (!r.ok) b.querySelector('.let').replaceChildren(ic('fechar')); else b.querySelector('.let').replaceChildren(ic('visto')); } if (fim) { b.disabled = true; if (!r.ok && b.i === ex.certa) { b.classList.add('era'); b.querySelector('.let').replaceChildren(ic('visto')); } else if (b.i !== sel) b.classList.add('apagada'); } } sel = null;
    } };
  },
  multi(ex, o) {
    const idx = soNumeros(ex.ops) || soLetras(ex.ops) || comLetra(ex.ops) ? ex.ops.map((_, i) => i) : baralha(ex.ops.map((_, i) => i)), sel = new Set();
    const bs = idx.map(i => { const b = h('button.op', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (!sel.has(i) && sel.size === ex.certas.length) return toast(`São só ${ex.certas.length}. Tira uma primeiro.`, 'tocar'); sel.has(i) ? sel.delete(i) : sel.add(i); const s = sel.has(i); b.classList.toggle('sel', s); b.setAttribute('aria-pressed', String(s)); b.querySelector('.let').replaceChildren(s ? ic('visto') : ''); som('escolhe'); if (s) dizer(ex.ops[i], o.disc); o.mudou(); } }, h('span.let.nao-ler'), texto(ex.ops[i], o.disc)); b.i = i; return b; });
    return { el: opcoes(ex, bs, '.varias'), completo: () => sel.size === ex.certas.length, resposta: () => [...sel], mostra(r, fim) {
      if (!r.ok && !fim) return; for (const b of bs) { b.disabled = true; b.classList.remove('sel'); const c = ex.certas.includes(b.i), s = sel.has(b.i); b.classList.add(c ? (s ? 'ok' : 'era') : s ? 'mal' : 'apagada'); if (c || s) b.querySelector('.let').replaceChildren(ic(c ? 'visto' : 'fechar')); }
    } };
  },
  vf(ex, o) {
    let sel = null; const bs = [[true, 'Verdadeiro', 'certo'], [false, 'Falso', 'errado']].map(([v, t, i]) => { const b = h('button.op.vf', { type: 'button', 'aria-pressed': 'false', onclick: () => { sel = v; bs.forEach(x => { x.classList.toggle('sel', x.v === v); x.setAttribute('aria-pressed', String(x.v === v)); }); som('escolhe'); o.mudou(); } }, ic(i), t); b.v = v; return b; });
    return { el: h('div.ops.dois', bs), completo: () => sel !== null, resposta: () => sel, umaVez: true, mostra(r) { for (const b of bs) { b.disabled = true; b.classList.remove('sel'); b.classList.add(b.v === ex.certa ? (r.ok ? 'ok' : 'era') : b.v === sel ? 'mal' : 'apagada'); } } };
  },
  num(ex, o) {
    let v = '', fim = false; const s = h('span'), longa = /^\p{L}{4}/u.test(ex.unidade || '') && !['ing', 'fr'].includes(o.disc), vis = h('div.visor.nao-ler' + (longa ? '.longa' : ''), { role: 'status', 'aria-label': 'Resposta' }, s, h('i'), h('em', 'Escreve o número' + (longa ? ' de ' + ex.unidade : '')), ex.unidade ? h('span.uni', ex.unidade) : null), pinta = () => { s.textContent = v.replace('-', '−'); vis.classList.toggle('tem', !!v); vis.classList.remove('mal'); o.mudou(); };
    const poe = k => { if (fim) return; if (k === '⌫') v = v.slice(0, -1); else if (k === '−') v = v.startsWith('-') ? v.slice(1) : '-' + v; else if (k === ',') { if (!v.split('/').at(-1).includes(',')) v += /\d$/.test(v) ? ',' : '0,'; } else if (k === '/') { if (/\d$/.test(v) && !v.includes('/')) v += '/'; } else if (v.replace(/\D/g, '').length < 9) v += k; som('toque'); pinta(); };
    const ks = o.ano === 7 ? ['7', '8', '9', '⌫', '4', '5', '6', '−', '1', '2', '3', ',', '0', '/'] : ['7', '8', '9', '4', '5', '6', '1', '2', '3', ',', '0', '⌫'], nomes = { '⌫': 'Apagar', '−': 'Menos', ',': 'Vírgula', '/': 'Barra de fração' };
    const duas = o.ano === 7 ? '12345−⌫67890,/' : '12345⌫67890,'; // ordem das teclas quando a figura precisa do espaço e o teclado fica em duas filas
    const tc = h('div.teclas.nao-ler' + (o.ano === 7 ? '.t7' : ''), ks.map(k => h('button.tecla' + (/\d/.test(k) ? '' : '.fraca'), { type: 'button', 'aria-label': nomes[k] || k, onclick: () => poe(k), style: '--o:' + duas.indexOf(k) }, k === '⌫' ? ic('apagar') : k)));
    return { el: h('div.ex-num', vis, tc), completo: () => /\d/.test(v), resposta: () => v, tecla(e) { const k = { '.': ',', Backspace: '⌫', '-': '−' }[e.key] || e.key; if (ks.includes(k)) { poe(k); return true; } }, mostra(r, f) { fim = f; vis.classList.add(r.ok ? 'ok' : 'mal'); if (f) tc.hidden = true; else v = ''; } };
  },
  escreve(ex, o) {
    const lg = lingua(ex.certas[0], o.disc) === 'pt' ? (ex.voz && !/\p{L}/u.test(ex.certas[0]) ? ex.voz : 'pt') : lingua(ex.certas[0], o.disc), i = h('input.escr', { type: 'text', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'none', spellcheck: 'false', enterkeyhint: 'done', lang: lg, 'aria-label': 'A tua resposta', placeholder: 'Escreve aqui', maxlength: 60, oninput: () => { i.classList.remove('mal', 'quase'); o.mudou(); }, onkeydown: e => { if (e.key === 'Enter') { i.blur(); o.pronto(); } } });
    const ac = { pt: 'áàâãçéêíóôõú', fr: 'éèêàâçùîôœ’', en: '’-' }[lg], poe = c => { const a = i.selectionStart ?? i.value.length; i.setRangeText(c, a, i.selectionEnd ?? a, 'end'); i.focus(); i.dispatchEvent(new Event('input')); };
    const bar = h('div.acentos.nao-ler', [...ac].map(c => h('button', { type: 'button', 'aria-label': c, onpointerdown: e => e.preventDefault(), onclick: () => poe(c) }, c)));
    return { el: h('div', i, bar), completo: () => i.value.trim().length > 0, resposta: () => i.value, mostra(r, f) { i.classList.add(r.ok ? 'ok' : 'mal'); if (f) { i.disabled = true; bar.hidden = true; } i.blur(); } };
  },
  lacunas(ex, o) {
    const B = baralha(ex.banco), vagas = [], el = h('div'), fr = h('p.lacuna'), pool = h('div.fichas'), usa = new Map(), lg = lingua(ex.frase.replace(/___/g, ' '), o.disc), dela = lg === 'pt' ? null : { lang: lg }; let ativa = null;
    ex.frase.split('___').forEach((t, i, l) => { const cola = i && /^(?:-?\p{L}+)?(?: [?!:;]+|[.,;:!?»)]+)?/u.exec(t)[0]; if (cola) { let u = fr.lastChild; if (!u.matches('.nq')) { const n = h('span.nq', dela); u.replaceWith(n); n.append(u); u = n; } u.append(cola.replace(' ', '\u00a0')); t = t.slice(cola.length); } const fim = i < l.length - 1 && (/((?:(?:[^\s\p{L}]{1,8}|\p{L}[²³]?) ){0,4}[^\s\p{L}]*[=≈<>+−×÷:(«]) ?$/u.exec(t) || /(\S{1,14})$/.exec(t)); if (fim) t = t.slice(0, fim.index); const s = h('span', { html: mdJunto(t).replace(/\n/g, '<span class="par"></span>') }); if (lingua(t, o.disc) !== 'pt') s.lang = lingua(t, o.disc); fr.append(s); if (i < l.length - 1) { const v = h('button.vaga', { type: 'button', 'aria-label': `Espaço ${i + 1}`, onclick: () => { if (el.dataset.fim || v.classList.contains('ok')) return; if (usa.has(v)) { tira(v); o.mudou(); } marcaVaga(v); } }); if (lg !== 'pt') v.lang = lg; vagas.push(v); fr.append(fim ? h('span.nq', dela, h('span', { html: md(fim[1]) + (/ $/.test(fim[0]) ? ' ' : '') }), v) : v); } });
    const fs = B.map((t, i) => ficha(t, o.disc, i)), marcaVaga = v => { ativa = v; vagas.forEach(x => x.classList.toggle('alvo', x === v)); }, livre = () => vagas.find(v => !usa.has(v)) || null;
    const tira = v => { const f = usa.get(v); if (!f) return; f.classList.remove('usada'); f.disabled = false; usa.delete(v); v.textContent = ''; v.classList.remove('cheia', 'mal'); };
    const poe = (f, v) => { if (!v || v.classList.contains('ok')) return; tira(v); usa.set(v, f); f.classList.add('usada'); v.replaceChildren(...[...f.querySelector('.tx').cloneNode(true).childNodes]); v.classList.add('cheia'); som('solta'); dizer(f.valor, o.disc); marcaVaga(vagas.length > 1 ? livre() : null); o.mudou(); };
    pool.append(...fs); el.append(fr, pool); arrasta(el, { alvos: () => vagas, pousa: poe, toca: f => poe(f, ativa && !ativa.classList.contains('ok') ? ativa : livre() || (vagas.length === 1 ? vagas[0] : null)) }); if (vagas.length > 1) marcaVaga(vagas[0]);
    return { el, completo: () => usa.size === vagas.length, resposta: () => vagas.map(v => usa.get(v)?.valor ?? ''), mostra(r, f) { marcaVaga(null); vagas.forEach((v, i) => { const c = r.partes[i]; v.classList.remove('cheia'); v.classList.add(c ? 'ok' : 'mal'); }); if (f) { el.dataset.fim = 1; pool.hidden = true; } else setTimeout(() => { vagas.forEach((v, i) => r.partes[i] || tira(v)); marcaVaga(livre()); o.mudou(); }, 700); } };
  },
  ordena(ex, o) {
    const curta = Math.max(...ex.itens.map(x => String(x).length)) <= 13, el = h('div'), alvo = h('div.ord' + (curta ? '.curta' : ''), { 'data-vazio': 'A tua ordem aparece aqui.' }), pool = h('div.fichas' + (curta ? '' : '.pilhada')), dentro = []; let l = baralha(ex.itens); if (l.length > 1 && l.every((x, i) => x === ex.itens[i])) l = [...l.slice(1), l[0]];
    const fs = l.map((t, i) => { const f = ficha(t, o.disc, i); if (!curta) f.style.cssText = 'width:100%;touch-action:pan-y'; return f; }); pool.append(...fs); if (!curta) pool.style.cssText = 'flex-direction:column;flex-wrap:nowrap';
    const conta = () => { dentro.forEach((f, i) => { let n = f.querySelector('.n'); if (!n) f.prepend(n = h('span.n.nao-ler')); n.textContent = i + 1; }); }, mete = (f, em = dentro.length) => { const k = dentro.indexOf(f); if (k >= 0) { dentro.splice(k, 1); if (k < em) em--; } dentro.splice(em, 0, f); alvo.replaceChildren(...dentro); conta(); som('solta'); o.mudou(); }, tira = f => { const k = dentro.indexOf(f); if (k < 0) return; dentro.splice(k, 1); f.querySelector('.n')?.remove(); f.classList.remove('mal', 'ok'); pool.append(f); conta(); o.mudou(); };
    el.append(alvo, pool); arrasta(el, { alvos: f => [...dentro.filter(x => x !== f), alvo], toca: f => dentro.includes(f) ? (som('toque'), tira(f)) : (mete(f), dizer(f.valor, o.disc)), pousa: (f, a) => { if (!a) return tira(f); a === alvo ? mete(f) : mete(f, dentro.indexOf(a)); } });
    return { el, completo: () => dentro.length === ex.itens.length, resposta: () => dentro.map(f => f.valor), mostra(r, fim) { dentro.forEach((f, i) => f.classList.add(r.partes[i] ? 'ok' : 'mal')); if (fim) { el.dataset.fim = 1; } else setTimeout(() => { [...dentro].forEach(f => f.classList.contains('mal') && tira(f)); dentro.forEach(f => f.classList.remove('ok')); }, 900); } };
  },
  pares(ex, o) {
    const E = soLetras(ex.pares.map(p => p[0])) ? ex.pares.map(p => p[0]).sort() : baralha(ex.pares.map(p => p[0])), D = baralha([...new Set(ex.pares.map(p => p[1]))]), lig = new Map(), feitos = new Set(); let a = null; const cores = i => `var(--k${(i % 6) + 1})`;
    const bt = (t, lado) => { const b = h('button.op.' + lado, { type: 'button', onclick: () => toca(b) }, texto(t, o.disc)); b.valor = t; b.lado = lado; return b; }, es = E.map(t => bt(t, 'esq')), ds = D.map(t => bt(t, 'drt')), todos = [...es, ...ds];
    const pinta = () => { todos.forEach(b => { b.classList.toggle('sel', b === a); if (!feitos.has(b)) { b.classList.remove('lig-ok'); b.querySelector('.n')?.remove(); } }); es.forEach((b, i) => { if (!lig.has(b) || feitos.has(b)) return; for (const x of [b, lig.get(b)]) { x.classList.add('lig-ok'); x.style.setProperty('--pc', cores(i)); x.querySelector('.n')?.remove(); x.append(h('span.n.nao-ler', i + 1)); } }); };
    const toca = b => { if (feitos.has(b)) return; som('escolhe'); dizer(b.valor, o.disc); if (!a || a.lado === b.lado) { a = a === b ? null : b; } else { const [e, d] = a.lado === 'esq' ? [a, b] : [b, a]; for (const [x, y] of lig) if (x === e || (y === d && D.length === E.length)) lig.delete(x); lig.set(e, d); a = null; som('solta'); } pinta(); o.mudou(); };
    const g = h('div.pares'); for (let i = 0; i < Math.max(es.length, ds.length); i++) g.append(es[i] || h('span'), ds[i] || h('span'));
    return { el: g, completo: () => lig.size === es.length, resposta: () => es.map(e => [e.valor, lig.get(e)?.valor]), mostra(r, f) { const m = new Map(ex.pares); for (const [e, d] of [...lig]) { const c = m.get(e.valor) === d.valor; for (const x of [e, d]) { x.classList.add(c ? 'ok' : 'mal'); if (c || f) x.disabled = true; } if (c) { feitos.add(e); feitos.add(d); } } if (f) todos.forEach(b => b.disabled = true); else setTimeout(() => { for (const [e, d] of [...lig]) if (!feitos.has(e)) { lig.delete(e); [e, d].forEach(x => x.classList.remove('mal')); } pinta(); o.mudou(); }, 900); } };
  },
  grupos(ex, o) {
    const el = h('div'), resto = h('button.resto.nao-ler', { type: 'button', 'aria-label': 'Ver todas as fichas', onclick: () => pool.mostra(99) }), pool = h('div.fichas.monte'), onde = new Map(); let sel = null, quantas = 99; const conta = () => { let n = 0; pool.querySelectorAll('.ficha').forEach((f, i) => { f.vista ||= i < quantas; f.classList.toggle('fora', !f.vista); if (!f.vista) n++; }); resto.textContent = `Ver mais ${n} ${n === 1 ? 'ficha' : 'fichas'}`; resto.classList.toggle('nada', !n); }, fs = baralha(ex.itens.map((x, i) => i)).map(i => { const f = ficha(ex.itens[i][0], o.disc, i); f.i = i; return f; });
    const cx = ex.grupos.map((t, g) => { const c = h('button.caixa', { type: 'button', onclick: e => { if (!e.target.closest('.ficha') && sel) poe(sel, c); } }, h('h3', { html: md(t) }), h('div.dentro')); c.g = g; const l = lingua(t, o.disc); if (l !== 'pt') c.firstChild.lang = l; return c; });
    const marcaSel = f => { sel = f; fs.forEach(x => x.classList.toggle('sel', x === f)); }, poe = (f, c) => { if (!c) { onde.delete(f); pool.prepend(f); } else { onde.set(f, c.g); c.querySelector('.dentro').append(f); som('solta'); } conta(); f.classList.remove('mal'); marcaSel(null); if (c && !el.dataset.fim) { const p = pool.querySelector('.ficha'); if (p) marcaSel(p); } o.mudou(); };
    pool.append(...fs, resto); pool.mostra = k => { quantas = k; fs.forEach(f => f.vista = false); conta(); }; conta(); el.append(h('div.caixas' + (cx.length > 2 ? '.cx3' : ''), cx), pool); marcaSel(fs[0]); arrasta(el, { alvos: () => cx, pousa: (f, c) => poe(f, c), toca: f => { som('escolhe'); if (sel === f && onde.has(f)) return poe(f, null); marcaSel(sel === f ? null : f); dizer(f.valor, o.disc); } });
    return { el, completo: () => onde.size === fs.length, resposta: () => ex.itens.map((_, i) => onde.get(fs.find(f => f.i === i))), mostra(r, f) { marcaSel(null); fs.forEach(x => x.classList.add(r.partes[x.i] ? 'ok' : 'mal')); fs.forEach(x => { if (r.partes[x.i] || f) x.disabled = true; }); if (f) el.dataset.fim = 1; else setTimeout(() => { fs.forEach(x => r.partes[x.i] || poe(x, null)); const p = pool.querySelector('.ficha'); if (p) marcaSel(p); }, 900); }, certo() { fs.forEach(f => { cx[ex.itens[f.i][1]].querySelector('.dentro').append(f); }); } };
  },
  pinta(ex, o) {
    const v = visual({ v: 'fracao', forma: ex.forma, partes: ex.partes, pintadas: 0 }), s = v.querySelector('svg'), p = [...s.querySelectorAll('path, rect')], on = new Set(); s.classList.add('pinta', 'mexe'); let fim = false;
    p.forEach((e, i) => { e.setAttribute('role', 'button'); e.setAttribute('aria-label', 'Parte ' + (i + 1)); e.addEventListener('click', () => { if (fim) return; on.has(i) ? on.delete(i) : on.add(i); e.setAttribute('fill', on.has(i) ? 'var(--k2)' : 'var(--vf)'); som('escolhe'); o.mudou(); }); });
    return { el: v, completo: () => on.size > 0, resposta: () => on.size, mostra(r, f) { fim = f; if (f && !r.ok) p.forEach((e, i) => e.setAttribute('fill', i < ex.certa ? 'var(--bom)' : 'var(--vf)')); } };
  },
  reta(ex, o) {
    const v = visual({ v: 'reta', min: ex.min, max: ex.max, passo: ex.passo }), s = v.querySelector('svg'), X = q => 20 + (q - ex.min) / (ex.max - ex.min) * 300, g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); let val = null, fim = false; s.setAttribute('viewBox', '0 -14 340 108'); s.classList.add('mexe'); g.innerHTML = '<path d="M0 50c-5 -11 -14 -16 -14 -28a14 14 0 0 1 28 0c0 12 -9 17 -14 28z" fill="var(--k2)"/><circle cy="21" r="5.5" fill="#fff"/>'; g.style.display = 'none'; s.append(g);
    const poe = e => { if (fim) return; const r = s.getBoundingClientRect(), q = (e.clientX - r.left) / r.width * 340, n = Math.round(((q - 20) / 300 * (ex.max - ex.min)) / ex.passo), novo = Math.round((ex.min + Math.max(0, Math.min(Math.round((ex.max - ex.min) / ex.passo), n)) * ex.passo) * 1e6) / 1e6; if (novo !== val) { val = novo; som('escolhe'); g.style.display = ''; g.setAttribute('transform', `translate(${X(val)} 0)`); g.firstChild.setAttribute('fill', 'var(--k2)'); o.mudou(); } };
    s.addEventListener('pointerdown', e => { s.setPointerCapture(e.pointerId); poe(e); }); s.addEventListener('pointermove', e => e.buttons && poe(e));
    return { el: v, completo: () => val !== null, resposta: () => val, tecla(e) { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && !fim) { const r = s.getBoundingClientRect(), q = X(Math.max(ex.min, Math.min(ex.max, (val ?? ex.min) + d * ex.passo))); poe({ clientX: r.left + q / 340 * r.width }); return true; } }, mostra(r, f) { fim = f; g.firstChild.setAttribute('fill', r.ok ? 'var(--bom)' : 'var(--mau)'); if (f && !r.ok) { const c = g.cloneNode(true); c.setAttribute('transform', `translate(${X(ex.certa)} 0)`); c.firstChild.setAttribute('fill', 'var(--bom)'); s.append(c); } } };
  },
  relogio(ex, o) {
    let [H, M] = ex.certa === '10:10' ? [8, 20] : [10, 10], mexeu = false, fim = false; const d = h('div.visual.nao-ler', { html: `<svg class="vis mexe rl" viewBox="0 0 200 200" style="max-width:300px" role="img" aria-label="Relógio: arrasta os ponteiros">${mostrador()}<g class="gh"><line x1="100" y1="106" x2="100" y2="62" stroke="#17324D" stroke-width="9" stroke-linecap="round"/><circle cx="100" cy="70" r="14" fill="transparent"/></g><g class="gm"><line x1="100" y1="108" x2="100" y2="42" stroke="var(--k2)" stroke-width="6" stroke-linecap="round"/></g><circle cx="100" cy="100" r="7.5" fill="#17324D"/></svg>` }), s = d.firstChild, gh = s.querySelector('.gh'), gm = s.querySelector('.gm');
    const roda = () => { gh.setAttribute('transform', `rotate(${(H % 12) * 30 + M / 2} 100 100)`); gm.setAttribute('transform', `rotate(${M * 6} 100 100)`); }; roda(); let qual = null; const pol = e => { const r = s.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 200 - 100, y = (e.clientY - r.top) / r.height * 200 - 100; return [(Math.atan2(x, -y) * 180 / Math.PI + 360) % 360, Math.hypot(x, y)]; }, dif = (a, b) => Math.abs((a - b + 540) % 360 - 180);
    const mexe = e => { const [a] = pol(e); if (qual === 'm') { const m = Math.round(a / 30) * 5 % 60; if (m !== M) { M = m; som('toque'); } } else { const n = Math.round((a - M / 2 + 360) / 30) % 12 || 12; if (n !== H) { H = n; som('toque'); } } mexeu = true; roda(); o.mudou(); };
    s.addEventListener('pointerdown', e => { if (fim) return; const [a, r] = pol(e), dm = dif(a, M * 6), dh = dif(a, (H % 12) * 30 + M / 2); qual = r > 54 ? 'm' : r < 46 && dh < dm + 12 ? 'h' : dm <= dh ? 'm' : 'h'; if (dm < 12 && dh > 25) qual = 'm'; if (dh < 12 && dm > 25) qual = 'h'; s.setPointerCapture(e.pointerId); if (Math.min(dm, dh) > 20) mexe(e); }); s.addEventListener('pointermove', e => qual && !fim && mexe(e)); s.addEventListener('pointerup', () => { qual = null; });
    return { el: d, completo: () => mexeu, resposta: () => `${H}:${String(M).padStart(2, '0')}`, mostra(r, f) { fim = f; if (f && !r.ok) { [H, M] = ex.certa.split(':').map(Number); roda(); gm.firstElementChild.setAttribute('stroke', 'var(--bom)'); } } };
  },
  toca(ex, o) {
    const v = visual(ex.visual, { toca: true }), f = v.fig; let sel = null, fim = false; f.aoTocar(k => { if (fim) return; sel = k; f.estado({ [k]: 'sel' }); som('escolhe'); o.mudou(); });
    return { el: h('div.na-fig', v), completo: () => sel !== null, resposta: () => sel, mostra(r, final) {
      if (final) { fim = true; f.estado(r.ok ? { [sel]: 'ok' } : { [sel]: 'mal', [ex.certa]: 'era' }, true); } else { f.estado({ [sel]: 'mal' }); sel = null; }
    } };
  },
  legenda(ex, o) {
    const ordem = porLeitura(ex.visual, ex.partes), v = visual(ex.visual, { vagas: ordem }), vagas = v.fig.vagas, usa = new Map(), nome = k => nomeParte(ex.visual, k), pool = h('div.fichas'), el = h('div.na-fig', v, pool); let ativa = null, vez = null;
    const marcaVaga = x => { ativa = x; vagas.forEach(y => y.classList.toggle('alvo', x === y)); if (x) vez?.(vagas.indexOf(x) + 1); }, livre = () => vagas.find(x => !usa.has(x)) || null, vazia = (x, i = vagas.indexOf(x)) => { x.textContent = i + 1; x.classList.remove('cheia', 'mal'); };
    const tira = x => { const f = usa.get(x); if (!f) return; f.classList.remove('usada'); usa.delete(x); vazia(x); }, poe = (f, x) => { if (!x || x.classList.contains('ok') || f.classList.contains('usada')) return; tira(x); usa.set(x, f); f.classList.add('usada'); x.replaceChildren(...f.querySelector('.tx').cloneNode(true).childNodes); x.classList.add('cheia'); som('solta'); dizer(f.valor, o.disc); marcaVaga(livre()); v.fig.arruma(); o.mudou(); };
    vagas.forEach((x, i) => { vazia(x, i); x.addEventListener('click', () => { if (el.dataset.fim || x.classList.contains('ok')) return; if (usa.has(x)) { tira(x); som('toque'); v.fig.arruma(); o.mudou(); } marcaVaga(x); }); });
    pool.append(...baralha([...ex.partes.map(nome), ...(ex.banco || [])]).map((t, i) => ficha(t, o.disc, i))); arrasta(el, { alvos: () => vagas, pousa: poe, toca: f => poe(f, ativa && !ativa.classList.contains('ok') ? ativa : livre()) }); marcaVaga(vagas[0]);
    return { el, aoMudarVez: f => { vez = f; }, completo: () => usa.size === vagas.length, resposta: () => ex.partes.map(k => usa.get(vagas[ordem.indexOf(k)])?.valor ?? ''), mostra(r, f) {
      const certa = i => r.partes[ex.partes.indexOf(ordem[i])]; marcaVaga(null); vagas.forEach((x, i) => { x.classList.remove('cheia'); x.classList.add(certa(i) ? 'ok' : 'mal'); });
      if (f) { el.dataset.fim = 1; pool.hidden = true; vagas.forEach((x, i) => { if (!certa(i)) { x.textContent = nome(ordem[i]); x.classList.replace('mal', 'era'); } }); v.fig.arruma(); } else setTimeout(() => { vagas.forEach((x, i) => certa(i) || tira(x)); marcaVaga(livre()); v.fig.arruma(); o.mudou(); }, 900);
    } };
  },
};
/** Tipos que desenham a própria figura: o leitor não a mostra outra vez. */
export const COM_FIGURA = ['toca', 'legenda'];
// ——— onde e como se responde: uma linha com o mesmo aspeto em todos os tipos, mesmo por cima do sítio onde se toca ———
const contaP = t => t.trim().split(/\s+/).length, sobra = (n, um, varios) => n > 0 ? ` ${n === 1 ? 'Sobra' : 'Sobram'} ${n} ${n === 1 ? um : varios}.` : '';
export const COMO = {
  mc: ex => `Toca na **${ex.ops.every(ehImagem) ? 'imagem' : soLetras(ex.ops) ? 'letra' : 'resposta'}** certa.`,
  multi: ex => `Toca nas **${ex.certas.length} ${ex.ops.every(ehImagem) ? 'imagens' : soLetras(ex.ops) ? 'letras' : 'respostas'}** certas.`,
  vf: () => 'Esta frase é **verdadeira** ou **falsa**?',
  escreve(ex, d) { const n = Math.min(...ex.certas.map(contaP)), m = contaP(ex.certas[0]), l = lingua(ex.certas[0], d); return `Toca na caixa e escreve ${m === n && /\p{L}{2}/u.test(ex.certas[0]) ? `**${m} ${m > 1 ? 'palavras' : 'palavra'}**` : 'a **resposta**'}${{ en: ' em inglês', fr: ' em francês' }[l] || ''}.`; },
  lacunas(ex) { const [o, um, varios] = ex.banco.every(b => /^[−-]?\d[\d\s.,/]*$/.test(b)) ? ['no número que', 'número', 'números'] : ex.banco.every(b => /^\p{L}[\p{L}'’-]*$/u.test(b)) ? ['na palavra que', 'palavra', 'palavras'] : ['no que', 'ficha', 'fichas']; return `Toca ${o} falta no **espaço marcado**.` + sobra(ex.banco.length - ex.certas.length, um, varios); },
  ordena: () => 'Toca pela **ordem certa**, do primeiro ao último.',
  pares: () => 'Toca num da **esquerda** e depois no par dele, à **direita**.',
  grupos: () => 'Toca numa ficha e depois na **caixa** dela.',
  pinta: () => 'Toca nas **partes** para as pintar.',
  reta: () => 'Toca no **sítio certo** da reta.',
  relogio: ex => ex.visual ? 'Arrasta os ponteiros **deste** relógio.' : 'Arrasta os **ponteiros** do relógio.',
  toca: ({ visual: v }) => ({ analise: 'Toca na **parte** certa da frase.', palavraFamilia: 'Toca na **parte** certa da palavra.', silabas: 'Toca na **sílaba** certa.', bd: 'Toca na **parte** certa da banda desenhada.', verso: 'Toca na **parte** certa do poema.', mediana: 'Toca na **caixa** certa.', equacaoPalavras: 'Toca na **parte** certa do esquema.', democracia: 'Toca na **caixa** certa do esquema.', instituicoes: 'Toca na **caixa** certa do esquema.', conta: 'Toca na **parte** certa da conta.' })[v.v] || (v.quadros ? 'Toca no **quadrado** certo.' : 'Toca no **ponto** certo da figura.'),
  legenda: (ex, d, n = 1) => `Toca ${d === 'port' ? 'na ficha' : 'no nome'} que vai no **${n}**.` + sobra(ex.banco?.length || 0, ...d === 'port' ? ['ficha', 'fichas'] : ['nome', 'nomes']), // em gramática, «nome» é uma classe de palavras
};
/** O que falta para o botão «Verificar» acordar. */
const FALTA = {
  num: () => 'Escreve o número com as teclas.', multi(q, ex) { const n = q('.op.sel'); return n ? `Falta escolher mais ${ex.certas.length - n}.` : `Falta escolher ${ex.certas.length}.`; }, lacunas: q => `Falta encher ${plural(q('.vaga:not(.cheia):not(.ok)'), 'espaço', 'espaços')}.`, ordena: q => `Falta pôr ${plural(q('.fichas .ficha'), 'ficha', 'fichas')} na ordem.`,
  pares: q => `Falta ligar ${plural(q('.esq:not(.lig-ok):not(.ok)'), 'par', 'pares')}.`, grupos: q => `Falta arrumar ${plural(q('.monte .ficha'), 'ficha', 'fichas')}.`, legenda: q => `Falta pôr ${plural(q('.fg-v:not(.cheia):not(.ok)'), 'nome', 'nomes')}.`,
};
export function monta(ex, o) {
  const a = T[ex.tipo](ex, o), t = COMO[ex.tipo]?.(ex, o.disc); a.falta = () => FALTA[ex.tipo]?.(s => a.el.querySelectorAll(s).length, ex) || t.replace(/\*/g, ''); if (!t) return a;
  a.como = h('button.instr', { type: 'button', 'aria-label': 'Como se responde: ' + t.replace(/\*/g, '') }, ic(ex.tipo === 'escreve' ? 'lapis' : 'tocar'), h('span', { html: md(t) }));
  a.aoMudarVez?.(n => { const s = COMO[ex.tipo](ex, o.disc, n); a.como.lastChild.innerHTML = md(s); a.como.setAttribute('aria-label', 'Como se responde: ' + s.replace(/\*/g, '')); });
  if (a.el.matches('.na-fig')) a.el.prepend(a.como); else a.el = h('div', a.como, a.el); return a;
}
export const TIPOS = Object.keys(T);
export { $$ };
