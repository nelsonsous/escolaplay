// Dentro do navegador: responde ao exercício que está no ecrã, bem ou mal, como uma criança faria (tocar, arrastar, escrever).
import { nomeParte, porLeitura } from '/app/ui/figura-base.js';
SVGElement.prototype.setPointerCapture = () => {};
/** As palavras que ficaram partidas ao meio, em duas linhas e sem hífen. */
export function partidas(raiz) {
  const R = [], r = document.createRange(), w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  for (let t; t = w.nextNode();) if (!t.parentElement.closest('svg, [hidden]')) for (const m of t.data.matchAll(/[\p{L}\d]{3,}/gu)) { r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length); const l = [...r.getClientRects()].filter(x => x.width > 0); if (l.length > 1 && Math.abs(l[0].top - l[l.length - 1].top) > 4) R.push(m[0]); }
  return R;
}
let app = document;
const todos = s => [...app.querySelectorAll(s)];
export const clica = e => e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
const ponto = (e, tipo, x, y) => e.dispatchEvent(new PointerEvent(tipo, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, buttons: tipo === 'pointerup' ? 0 : 1, isPrimary: true }));

function escreveNumero(v) {
  const nomes = { ',': 'Vírgula', '−': 'Menos', '/': 'Barra de fração' };
  for (const k of String(v).replace('.', ',').replace('-', '−')) {
    const b = todos('.tecla').find(x => x.getAttribute('aria-label') === nomes[k] || x.textContent === k);
    if (!b) throw new Error('falta a tecla ' + k);
    clica(b);
  }
}

const RESP = {
  mc: (ex, ok) => clica(todos('.op').find(b => (b.i === ex.certa) === ok && !b.disabled)),
  multi(ex, ok) {
    const bs = todos('.op'), sim = bs.filter(b => ex.certas.includes(b.i)), nao = bs.find(b => !ex.certas.includes(b.i));
    for (const b of bs) if (b.getAttribute('aria-pressed') === 'true') clica(b);
    (ok ? sim : [nao, ...sim].slice(0, sim.length)).forEach(clica); // a conta tem de bater: errar é trocar uma
  },
  vf: (ex, ok) => clica(todos('.op').find(b => (b.v === ex.certa) === ok)),
  num: (ex, ok) => escreveNumero(ok ? ex.certa : Math.abs(ex.certa) + 1),
  escreve(ex, ok) { const i = app.querySelector('.escr'); i.value = ok ? ex.certas[0] : 'zzz'; i.dispatchEvent(new Event('input', { bubbles: true })); },
  lacunas(ex, ok) {
    const c = ok ? ex.certas : ex.banco.filter(x => x !== ex.certas[0]).slice(0, ex.certas.length), vagas = todos('.vaga');
    c.forEach((t, i) => {
      if (vagas[i].classList.contains('ok')) return;
      const f = todos('.fichas .ficha').find(x => x.valor === t && !x.disabled && !x.classList.contains('usada'));
      if (!f) throw new Error('falta a ficha ' + t);
      clica(vagas[i]); clica(f);
    });
  },
  ordena(ex, ok) {
    for (const f of todos('.ord .ficha')) clica(f);
    for (const t of ok ? ex.itens : [...ex.itens].reverse()) { const f = todos('.fichas .ficha').find(x => x.valor === t); if (!f) throw new Error('falta a ficha ' + t); clica(f); }
  },
  pares(ex, ok) {
    const l = ok ? ex.pares : ex.pares.map(([a], i) => [a, ex.pares[(i + 1) % ex.pares.length][1]]);
    for (const [a, b] of l) {
      const x = todos('.op.esq').find(e => e.valor === a && !e.disabled); if (!x) continue; clica(x);
      const y = todos('.op.drt').find(e => e.valor === b && !e.disabled) || todos('.op.drt').find(e => !e.disabled && !e.classList.contains('lig-ok')); if (!y) throw new Error('falta o par ' + b); clica(y);
    }
  },
  grupos(ex, ok) {
    const cx = todos('.caixa');
    for (const f of todos('.fichas .ficha')) { if (f.disabled) continue; if (!f.classList.contains('sel')) clica(f); const g = ex.itens[f.i][1]; clica(cx[ok ? g : (g + 1) % cx.length]); }
  },
  pinta(ex, ok) {
    const s = todos('svg.pinta path, svg.pinta rect'), quer = ok ? ex.certa : ex.certa === 1 ? 2 : 1;
    s.filter(e => e.getAttribute('fill') === 'var(--k2)').forEach(clica); s.slice(0, quer).forEach(clica);
  },
  reta(ex, ok) {
    const s = app.querySelector('.palco-ex svg.mexe'), r = s.getBoundingClientRect(), v = ok ? ex.certa : ex.certa === ex.min ? ex.max : ex.min, x = r.left + (20 + (v - ex.min) / (ex.max - ex.min) * 300) / 340 * r.width, y = r.top + r.height / 2;
    ponto(s, 'pointerdown', x, y); ponto(s, 'pointerup', x, y);
  },
  relogio(ex, ok) {
    const s = app.querySelector('.palco-ex svg.mexe'), r = s.getBoundingClientRect(), k = r.width / 200, em = (a, d) => [r.left + r.width / 2 + Math.sin(a * Math.PI / 180) * d * k, r.top + r.height / 2 - Math.cos(a * Math.PI / 180) * d * k];
    let [H, M] = ex.certa.split(':').map(Number); if (!ok) H = H % 12 + 1; H %= 12;
    const ang = g => +/rotate\(([\d.]+)/.exec(s.querySelector(g).getAttribute('transform'))[1], leva = (g, d, a) => { ponto(s, 'pointerdown', ...em(ang(g), d)); ponto(s, 'pointermove', ...em(a, d)); ponto(s, 'pointerup', ...em(a, d)); };
    leva('.gm', 74, M * 6); leva('.gh', 36, H * 30 + M / 2);
  },
  toca(ex, ok) { const f = app.querySelector('.v-fig').fig, r = f.rots.find(x => x.tipo === 'p' && (x.chave === ex.certa) === ok); clica(r.el); },
  legenda(ex, ok) {
    const n = porLeitura(ex.visual, ex.partes).map(k => nomeParte(ex.visual, k)), c = ok ? n : [...n.slice(1), n[0]], v = todos('.fg-v');
    c.forEach((t, i) => { if (v[i].classList.contains('ok')) return; const f = todos('.fichas .ficha').find(x => x.valor === t && !x.classList.contains('usada')); if (!f) throw new Error('falta a ficha ' + t); if (v[i].classList.contains('cheia')) clica(v[i]); clica(v[i]); clica(f); });
  },
};
/** Preenche a resposta (certa ou errada) sem carregar em «Verificar». */
export function preenche(raiz, ex, certo) { app = raiz; RESP[ex.tipo](ex, certo); }
/** Responde e carrega em «Verificar» ou «Responder». Devolve o tipo de retorno: ok, mal, quase ou null (na prova). */
export function responde(tela, certo) { preenche(tela, tela.ex, certo); const b = tela.querySelector('.rodape .principal'); if (b.disabled) throw new Error('não deixa verificar: ' + tela.ex.tipo + ' ' + tela.ex.id); clica(b); return ['ok', 'mal', 'quase'].find(c => tela.querySelector('.fb.' + c)) || null; }
