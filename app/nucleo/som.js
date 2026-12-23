// Sons curtos feitos na hora (sem ficheiros). Só tocam depois do primeiro toque, como o iOS exige.
let ctx = null, saida = null, ligado = true;
export const ligaSom = v => { ligado = v; };
function abre() {
  if (ctx) return ctx; const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return null;
  ctx = new A(); const c = ctx.createDynamicsCompressor(); saida = ctx.createGain(); saida.gain.value = .5; saida.connect(c).connect(ctx.destination); return ctx;
}
export function acorda() { const c = abre(); if (c?.state === 'suspended' || c?.state === 'interrupted') c.resume().catch(() => {}); }
/** Nota de marimba: fundamental + 4.º harmónico, com ataque seco. */
function nota(f, quando = 0, dur = .5, vol = .5, tipo = 'sine') {
  const t = ctx.currentTime + quando;
  for (const [m, v, d] of [[1, 1, 1], [4, .22, .28], [9.2, .06, .1]]) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dur * d); o.connect(g).connect(saida); o.start(t); o.stop(t + dur * d + .05);
  }
}
const N = { do: 523.25, re: 587.33, mi: 659.25, sol: 783.99, la: 880, do2: 1046.5, mi2: 1318.5, sol2: 1568 };
const SONS = {
  toque: () => nota(N.la, 0, .09, .16), escolhe: () => nota(N.mi, 0, .16, .22), solta: () => nota(N.do, 0, .16, .24),
  certo: () => { nota(N.sol, 0, .35, .4); nota(N.do2, .09, .6, .45); }, quase: () => { nota(N.mi, 0, .3, .3); nota(N.re, .12, .45, .3); },
  errado: () => { nota(196, 0, .35, .35); nota(174.6, .13, .5, .3); }, estrela: () => [N.do2, N.mi2, N.sol2].forEach((f, i) => nota(f, i * .08, .7, .3)),
  fim: () => [N.do, N.mi, N.sol, N.do2, N.sol, N.do2].forEach((f, i) => nota(f, [0, .11, .22, .33, .5, .62][i], i > 4 ? 1.1 : .5, .4)), pop: () => nota(1174, 0, .12, .28), salto: () => { nota(N.do, 0, .12, .2); nota(N.sol, .06, .2, .2); },
};
export function som(nome) { if (!ligado || !abre()) return; acorda(); try { SONS[nome]?.(); } catch { /* sem áudio, sem drama */ } }
