// O que o iPhone e o iPad fazem de maneira diferente. É o primeiro módulo a carregar.

// O iOS 15 não sabe desenhar caixas de cantos redondos em tela.
const tela = globalThis.CanvasRenderingContext2D?.prototype;
if (tela && !tela.roundRect) tela.roundRect = function (x, y, w, a, r = 0) {
  const [p, q = p, s = p, t = q] = [r].flat().map(v => Math.min(v?.x ?? v, w / 2, a / 2)); // cima-esquerda, cima-direita, baixo-direita, baixo-esquerda
  this.moveTo(x + p, y); this.arcTo(x + w, y, x + w, y + a, q); this.arcTo(x + w, y + a, x, y + a, s); this.arcTo(x, y + a, x, y, t); this.arcTo(x, y, x + w, y, p); this.closePath();
};

// Sem isto, o Safari não mostra os botões a afundar quando se carrega neles.
globalThis.document?.addEventListener('touchstart', () => {}, { passive: true });

const CAMPO = 'input:not([type=checkbox]):not([type=range]):not([type=file]),textarea';
/** O teclado do iOS tapa a página em vez de a encolher. Com ele aberto, a app passa a ocupar só a parte que se vê: a pergunta em cima, o campo à vista e o botão logo acima do teclado. */
export function ligaTeclado() {
  const v = window.visualViewport, raiz = document.documentElement; if (!v) return;
  const regua = document.createElement('i'); regua.style.cssText = 'position:fixed;top:0;width:0;height:100dvh;visibility:hidden;pointer-events:none'; document.body.append(regua);
  let tc = 0, espera = 0; const campo = () => { const e = document.activeElement; return e?.matches(CAMPO) ? e : null; };
  const mostra = () => {
    const c = campo(), s = c?.closest('.palco-ex,.rola,.corpo'), ac = c?.nextElementSibling; if (!tc || !s) return; const a = c.getBoundingClientRect(), b = s.getBoundingClientRect();
    const falta = (ac?.matches('.acentos') ? ac.getBoundingClientRect() : a).bottom + 10 - b.bottom; if (falta > 0) s.scrollTop += Math.min(falta, a.top - b.top - 8); else if (a.top < b.top + 8) s.scrollTop -= b.top + 8 - a.top;
  };
  // a figura pode ainda estar a carregar ou a encolher: sempre que o ecrã muda de altura, o campo volta a ficar à vista
  const ro = new ResizeObserver(() => mostra()), vigia = () => { ro.disconnect(); const s = tc && campo()?.closest('.palco-ex,.rola,.corpo'); if (s) for (const e of [s, ...s.children]) ro.observe(e); };
  const mede = () => {
    const falta = Math.round(regua.offsetHeight - v.height * v.scale), novo = campo() && falta > 120 ? falta : 0; if (novo === tc) return;
    tc = novo; raiz.style.setProperty('--tc', tc + 'px'); raiz.classList.toggle('teclado', tc > 0); scrollTo(0, 0); requestAnimationFrame(() => requestAnimationFrame(mostra)); vigia();
  };
  v.addEventListener('resize', mede);
  addEventListener('animationend', e => { if (tc && e.target.contains(campo())) mostra(); }); // o cartão ainda podia estar a entrar
  v.addEventListener('scroll', () => { clearTimeout(espera); if (tc) espera = setTimeout(() => v.offsetTop > 1 && scrollTo(0, 0), 120); });
  addEventListener('focusin', () => setTimeout(() => { mede(); vigia(); mostra(); }, 80)); // passar de um campo para outro com o teclado já aberto
  addEventListener('focusout', () => setTimeout(() => { mede(); if (!tc) scrollTo(0, 0); }, 80)); // o iOS às vezes deixa a página puxada para cima
  addEventListener('scroll', () => { if (scrollY && !campo()) scrollTo(0, 0); }, { passive: true }); // só as listas deslizam, nunca a página inteira
}
