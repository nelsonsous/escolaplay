// Sons curtos feitos na hora (sem ficheiros). Só tocam depois do primeiro toque, como o iOS exige.
let ctx = null, saida = null, ligado = true;
export const ligaSom = v => { ligado = v; };
function abre() {
  if (ctx) return ctx; const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return null;
  ctx = new A(); const c = ctx.createDynamicsCompressor(); saida = ctx.createGain(); saida.gain.value = .5; saida.connect(c).connect(ctx.destination); return ctx;
}
/** Enquanto a voz do aparelho fala, não se mexe na saída de som: no iOS, isso pode cortá-la. */
export function acorda() { const c = abre(); if (globalThis.speechSynthesis?.speaking) return; if (c?.state === 'suspended' || c?.state === 'interrupted') c.resume().catch(() => {}); }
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
/** Sopro de ruído filtrado: água, vento, trovão. pts: [[quando, volume]…]; f0→f1 é a frequência do filtro. */
let _r = null;
function ruido(tipo, f0, f1, dur, pts, q = .8) {
  if (!_r) { _r = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = _r.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime; s.buffer = _r; s.loop = true; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0001, t); pts.forEach(([k, v]) => g.gain.linearRampToValueAtTime(Math.max(.0001, v), t + k * dur)); g.gain.linearRampToValueAtTime(.0001, t + dur); s.connect(f).connect(g).connect(saida); s.start(t); s.stop(t + dur + .05);
}
Object.assign(SONS, {
  estrondo: () => { ruido('lowpass', 420, 60, 3.2, [[.05, .9], [.35, .55], [.7, .3]]); nota(55, 0, 1.6, .6); }, agua: () => { ruido('bandpass', 900, 2600, .45, [[.08, .5], [.4, .18]], 1.2); nota(420, .05, .16, .16); nota(620, .12, .14, .12); }, sopro: () => ruido('bandpass', 380, 760, 1.1, [[.4, .22]], .7), chia: () => ruido('highpass', 3200, 5200, .7, [[.1, .14], [.6, .06]]),
  tic: () => nota(1960, 0, .035, .14), bate: () => { nota(62, 0, .2, .7); nota(52, .17, .22, .5); }, madeira: () => { nota(310, 0, .07, .35); nota(205, .012, .09, .3); }, metal: () => { nota(1244, 0, .9, .16); nota(1865, .01, .7, .1); }, sobe: () => [0, 1, 2, 3].forEach(i => nota(N.do * 2 ** (i / 6), i * .05, .16, .2)), desce: () => [3, 2, 1, 0].forEach((i, k) => nota(N.do * 2 ** (i / 6), k * .05, .16, .2)),
});
export function som(nome) { if (!ligado || !abre()) return; acorda(); try { SONS[nome]?.(); } catch { /* sem áudio, sem drama */ } }
