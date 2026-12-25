// Folha para responder no ecrã: a dedo, com o Apple Pencil ou com o teclado. Guarda-se sozinha neste aparelho.
import { h } from '../nucleo/util.js';
import { som } from '../nucleo/som.js';
import { ic } from './base.js';
import { leFolha, guardaFolha } from '../nucleo/folhas.js';

const CORES = [['#1F3F9E', 'Azul'], ['#22303C', 'Preto'], ['#C8322B', 'Vermelho']];
/** rascunho(chave, { quadros, alt }): as posições guardam-se em milésimos da largura, para a folha caber em qualquer ecrã. */
export function rascunho(chave, { quadros = false, alt = 220, ver = false } = {}) {
  let T = [], alto = 0, texto = '', modo = 'mao', cor = 0, borr = false, tr = null, lapis = false, rola = null, L = 0, espera = 0;
  const cv = h('canvas', { 'aria-label': 'Folha para escrever' }), x = cv.getContext('2d'), tx = h('textarea.papel', { 'aria-label': 'Resposta escrita', placeholder: 'Escreve aqui a tua resposta', autocorrect: 'off', autocapitalize: 'sentences', spellcheck: 'false', rows: 4 }), papel = h('div.rk-p' + (quadros ? '.quad' : ''), cv, tx);
  const grava = () => { clearTimeout(espera); espera = 0; guardaFolha(chave, T.length || texto.trim() ? { t: T, h: alto, x: texto, m: modo } : null); }, guarda = () => { clearTimeout(espera); espera = setTimeout(grava, 300); };
  const risca = (t, de = 0) => { const k = L / 1000, p = t.p; x.strokeStyle = CORES[t.c][0]; x.lineWidth = 2.5; x.lineCap = x.lineJoin = 'round'; x.beginPath(); if (p.length === 2) { x.fillStyle = CORES[t.c][0]; x.arc(p[0] * k, p[1] * k, 1.6, 0, 7); return x.fill(); } let i = Math.max(0, de - 4); x.moveTo(i ? (p[i] + p[i + 2]) / 2 * k : p[0] * k, i ? (p[i + 1] + p[i + 3]) / 2 * k : p[1] * k); for (i += i ? 2 : 0; i < p.length - 2; i += 2) x.quadraticCurveTo(p[i] * k, p[i + 1] * k, (p[i] + p[i + 2]) / 2 * k, (p[i + 1] + p[i + 3]) / 2 * k); x.lineTo(p.at(-2) * k, p.at(-1) * k); x.stroke(); };
  const pinta = () => { if (!L) return; const R = Math.min(2, devicePixelRatio || 1); if (!alto) alto = Math.round(alt / L * 1000); const H = alto * L / 1000; papel.style.height = modo === 'mao' ? H + 'px' : ''; cv.width = L * R; cv.height = H * R; x.setTransform(R, 0, 0, R, 0, 0); T.forEach(t => risca(t)); };
  const onde = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 1000), Math.round((e.clientY - r.top) / r.width * 1000)]; };
  const apaga = ([a, b]) => { const d = 16000 / L, n = T.length; T = T.filter(t => { for (let i = 0; i < t.p.length; i += 2) if (Math.hypot(t.p[i] - a, t.p[i + 1] - b) < d) return false; return true; }); if (T.length < n) { pinta(); guarda(); } };
  if (!ver) {
    cv.addEventListener('pointerdown', e => {
      if (e.pointerType === 'pen') lapis = true; if (lapis && e.pointerType === 'touch') { rola = { id: e.pointerId, y: e.clientY, el: cv.closest('.rola, .palco-ex') }; return; } // com o lápis, o dedo serve para andar na página
      if (tr) return; cv.setPointerCapture(e.pointerId); tr = { id: e.pointerId, c: cor, p: [] }; if (borr) apaga(onde(e)); else { tr.p.push(...onde(e)); risca(tr); }
    });
    cv.addEventListener('pointermove', e => {
      if (rola?.id === e.pointerId) { if (rola.el) rola.el.scrollTop -= e.clientY - rola.y; rola.y = e.clientY; return; } if (tr?.id !== e.pointerId) return;
      for (const q of e.getCoalescedEvents?.() || [e]) { const [a, b] = onde(q); if (borr) { apaga([a, b]); continue; } const p = tr.p; if (Math.hypot(a - p.at(-2), b - p.at(-1)) < 3) continue; p.push(a, b); risca(tr, p.length - 2); }
    });
    const larga = e => { if (rola?.id === e.pointerId) rola = null; if (tr?.id !== e.pointerId) return; if (tr.p.length) { T.push({ c: tr.c, p: tr.p }); guarda(); } tr = null; }; for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, larga);
    tx.addEventListener('input', () => { texto = tx.value; tx.style.height = 'auto'; tx.style.height = tx.scrollHeight + 'px'; guarda(); });
  } else tx.readOnly = true;
  const b = (i, r, f) => h('button.rk-i', { type: 'button', 'aria-label': r, onclick: () => { som('toque'); f(); mostra(); } }, ic(i)), cs = CORES.map(([c, n], k) => h('button.rk-i.rk-c', { type: 'button', 'aria-label': n, style: { '--c': c }, onclick: () => { cor = k; borr = false; som('toque'); mostra(); } })), bo = b('borracha', 'Borracha', () => { borr = !borr; }), an = b('desfaz', 'Desfazer', () => { T.pop(); pinta(); guarda(); }), ma = b('baixo', 'Mais espaço', () => { alto += Math.round(120 / L * 1000); pinta(); guarda(); }), te = b('letra', 'Escrever com o teclado', () => { modo = modo === 'mao' ? 'tec' : 'mao'; pinta(); guarda(); if (modo === 'tec') tx.focus(); });
  const mostra = () => { raiz.dataset.modo = modo; cs.forEach((e, k) => e.classList.toggle('on', !borr && k === cor)); bo.classList.toggle('on', borr); te.classList.toggle('on', modo === 'tec'); an.disabled = !T.length; };
  const raiz = h('div.rk', ver ? null : h('div.rk-b', h('span.rk-m', cs, bo, an, ma), te), papel);
  new ResizeObserver(() => { const l = papel.clientWidth; if (l && Math.abs(l - L) > 1) { L = l; pinta(); } }).observe(papel);
  leFolha(chave).then(v => { if (v) { T = v.t || []; alto = v.h || 0; texto = tx.value = v.x || ''; modo = v.m || 'mao'; } raiz.vazia = !v; raiz.dispatchEvent(new CustomEvent('lida')); mostra(); pinta(); }); mostra(); raiz.grava = () => { if (espera) grava(); }; return raiz; // grava(): já, sem esperar pela pausa depois da última tecla
}
