// Microfone: grava uma frase curta, mede o volume e devolve o som. Nada sai do aparelho; quem chama apaga o som com larga().
const TIPOS = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'], PASSO = 50;
export const temMicro = () => !!(globalThis.MediaRecorder && navigator.mediaDevices?.getUserMedia);
/** No iPhone, gravar e ouvir são modos diferentes: sem isto o som fica baixo depois de gravar. */
const sessao = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch { /* só no Safari */ } };

/**
 * Decide quando a frase acabou. poe(v) recebe o volume (0 a 1) de 50 em 50 ms e diz se já se pode parar.
 * Aprende o ruído da sala nos primeiros instantes e só conta como voz o que fica bem acima dele.
 */
export function escuta({ silencio = 1300, limite = 9000, espera = 6000 } = {}) {
  let n = 0, ruido = null, cima = 0, ultima = 0, de = null; const barras = [];
  return {
    barras, get ouviu() { return de != null; }, get de() { return Math.max(0, (de ?? 0) - 200); }, get ate() { return Math.min(n * PASSO, ultima + 350); },
    poe(v) {
      n++; const t = n * PASSO; if (v == null) { barras.push(.3); de ??= 0; ultima = t; return t >= limite; } // sem medida de volume: para-se à mão ou no limite
      barras.push(v); if (n <= 4) { ruido = ruido == null ? v : Math.min(ruido, v); return false; }
      const voz = v > Math.max(.014, Math.min(.06, ruido * 2.6)); if (!voz && de == null) ruido = ruido * .9 + v * .1; cima = voz ? cima + 1 : 0;
      if (cima >= 2) { de ??= t - 2 * PASSO; ultima = t; }
      return t >= limite || (de == null ? t >= espera : t - ultima >= silencio);
    },
  };
}
/** Junta as medidas em k barras de 0,08 a 1, só do bocado onde há voz. */
export function resume(barras, de, ate, k = 34) {
  const b = barras.slice(Math.floor(de / PASSO), Math.max(Math.floor(de / PASSO) + 1, Math.ceil(ate / PASSO))), m = Math.max(.02, ...b);
  return Array.from({ length: k }, (_, i) => { const x = b.slice(Math.floor(i * b.length / k), Math.max(Math.floor(i * b.length / k) + 1, Math.floor((i + 1) * b.length / k))); return Math.round(Math.max(.08, Math.min(1, (Math.max(0, ...x) / m) ** .7)) * 100) / 100; });
}

let G = null;
/**
 * grava({ aoComecar, aoNivel, limite }) → { para(), larga(), feito }
 * feito: promessa com { url, de, ate, barras, ouviu }, ou null se for largada. Falha com 'negado', 'falta' ou 'falhou'.
 */
export function grava({ aoComecar, aoNivel, limite } = {}) {
  G?.larga(); const E = escuta({ limite }); let fluxo, mr, ctx, tique, morto = false, parou = false, conta, recusa;
  const feito = new Promise((s, n) => { conta = s; recusa = n; });
  const fecha = () => { clearInterval(tique); fluxo?.getTracks().forEach(t => t.stop()); ctx?.close?.().catch(() => {}); sessao('auto'); if (G === eu) G = null; };
  const eu = { feito, para() { if (parou || morto) return; if (mr?.state !== 'recording') return eu.larga(); parou = true; clearInterval(tique); mr.stop(); }, larga() { if (morto) return; morto = true; const m = mr; if (m?.state === 'recording') { m.onstop = null; m.stop(); } fecha(); conta(null); } };
  G = eu;
  (async () => {
    try {
      if (!temMicro()) throw Object.assign(new Error('sem microfone'), { name: 'NotFoundError' });
      sessao('play-and-record'); fluxo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); if (morto) return fecha();
      const tipo = TIPOS.find(t => MediaRecorder.isTypeSupported?.(t)), pedacos = []; mr = new MediaRecorder(fluxo, tipo ? { mimeType: tipo } : undefined);
      mr.ondataavailable = e => e.data?.size && pedacos.push(e.data); mr.onerror = () => { morto = true; fecha(); recusa(new Error('falhou')); };
      mr.onstop = () => { fecha(); if (morto) return; const de = E.de, ate = E.ate; conta({ url: URL.createObjectURL(new Blob(pedacos, { type: mr.mimeType || tipo || 'audio/mp4' })), de, ate, ouviu: E.ouviu, barras: resume(E.barras, de, ate) }); };
      const A = globalThis.AudioContext || globalThis.webkitAudioContext; ctx = new A(); await Promise.race([ctx.resume?.().catch(() => {}), new Promise(r => setTimeout(r, 400))]); if (morto) return fecha();
      const an = ctx.createAnalyser(), d = new Float32Array(an.fftSize = 1024); ctx.createMediaStreamSource(fluxo).connect(an);
      mr.start(); aoComecar?.();
      tique = setInterval(() => { let v = null; if (ctx.state === 'running') { an.getFloatTimeDomainData(d); let s = 0; for (const x of d) s += x * x; v = Math.sqrt(s / d.length); } aoNivel?.(v == null ? .3 : Math.min(1, (v * 7) ** .6), E.ouviu); if (E.poe(v)) eu.para(); }, PASSO);
    } catch (x) { if (morto) return; morto = true; fecha(); recusa(new Error(/NotAllowed|Security/.test(x.name) ? 'negado' : /NotFound|Devices|Overconstrained/.test(x.name) ? 'falta' : 'falhou')); }
  })();
  return eu;
}

// ——— ouvir o que se gravou ———
/** Um décimo de segundo de silêncio, em WAV. */
function vazio() {
  const n = 800, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), t = (o, s) => [...s].forEach((c, i) => { b[o + i] = c.charCodeAt(0); });
  t(0, 'RIFF'); v.setUint32(4, 36 + n, true); t(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); t(36, 'data'); v.setUint32(40, n, true); return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}
let som = null, livre = false, vezT = 0;
/** O Safari só deixa tocar sozinho um som que já tocou num toque: prepara-se no primeiro toque do ecrã. */
export function prepara() { if (livre || !som?.paused && som) return; som ||= new Audio(); som.src = vazio(); som.play()?.then(() => { livre = true; }, () => {}); }
export function calaGravado() { vezT++; if (som && !som.paused) som.pause(); }
/** Toca uma gravação, do sítio onde a voz começa até onde acaba. aoTempo(f) recebe de 0 a 1. Devolve true se chegou ao fim e null se foi o sistema a parar o som. */
export function toca(g, aoTempo) {
  calaGravado(); const meu = ++vezT; som ||= new Audio(); const a = som;
  return new Promise(fim => {
    let q, pos = 0, feito = false; const acaba = ok => { if (feito) return; feito = true; cancelAnimationFrame(q); clearTimeout(guarda); a.onended = a.onerror = a.onloadedmetadata = null; if (meu === vezT) a.pause(); aoTempo?.(ok ? 1 : 0); fim(ok); }, dur = Math.max(300, g.ate - g.de), guarda = setTimeout(() => acaba(meu === vezT), g.ate + 4000);
    const passo = () => { if (meu !== vezT) return acaba(false); if (a.paused && !a.ended) return acaba(null); const t = a.currentTime * 1000; if (t >= g.ate) return acaba(true); pos = Math.max(pos, (t - g.de) / dur); aoTempo?.(Math.max(0, Math.min(1, pos))); q = requestAnimationFrame(passo); };
    a.onended = () => acaba(meu === vezT); a.onerror = () => acaba(false); a.onloadedmetadata = () => { if (g.de > 60) try { a.currentTime = g.de / 1000; } catch { /* sem índice: toca do início */ } };
    a.src = g.url; a.play().then(() => { livre = true; passo(); }, () => acaba(false));
  });
}
export const larga = g => { if (g?.url) URL.revokeObjectURL(g.url); };
