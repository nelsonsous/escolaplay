// Peças partilhadas pelos filmes dividir, frações, relógio e equações.
/** Cartão branco ao lado da cena: l largura, d distância à direita, t altura do centro. poe(html) troca o texto com um salto. */
export function cartao(V, h, { l = 440, d = 50, t = 360, x = 90 } = {}) {
  const e = V.html(h, 'v v-cartao'); Object.assign(e.style, { right: d + 'px', top: t + 'px', width: l + 'px', textAlign: 'center', font: '800 64px/1.2 var(--titulo)' });
  V.entra(e, 450, { base: 'translateY(-50%)', x, y: 0 }); V.som('pop');
  return { e, poe(n, s = 'pop') { e.innerHTML = n; s && V.som(s); return V.P.anima(360, k => { e.style.transform = `translateY(-50%) scale(${1 + .07 * Math.sin(Math.PI * Math.min(1, k))})`; }, 'linear'); }, sai: () => V.sai(e) };
}
/** Palavra na cor da disciplina. */
export const azul = t => `<span style="color:var(--forte)">${t}</span>`;
/** P.rotulo que surge devagar: criado a meio de uma cena, o motor só o põe no sítio na imagem seguinte. */
export function etiqueta(P, ...a) { const r = P.rotulo(...a); r.el.style.opacity = 0; P.anima(220, k => { r.el.style.opacity = Math.min(1, k); }, 'linear'); return r; }
