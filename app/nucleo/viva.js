// Voz fluente: pede cada frase ao servidor de voz (pasta tts-proxy), guarda-a no aparelho e toca-a.
// Só recebe textos da própria app: o que é pessoal nunca chega aqui (ver voz.js) e é lido pela voz do aparelho.
const CASA = 'https://escolaplay-tts.mercados-proxy.workers.dev/', GUARDA = 'escolaplay-voz-1', MAX = 3000, SINAL = 'escolaplay-voz-casa', SILENCIO = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YQQAAAAAAA==';
const VOZES = { pt: ['pt-PT-RaquelNeural', 'pt-PT-DuarteNeural'], en: ['en-GB-SoniaNeural', 'en-GB-RyanNeural'], fr: ['fr-FR-DeniseNeural', 'fr-FR-HenriNeural'] }, QUEM = ['raquel', 'duarte'];
let quem = QUEM[0], ha = false, folga = 0, el = null, larga = null; const clips = new Map(); try { ha = localStorage.getItem(SINAL) === CASA; } catch { /* sem memória: pergunta-se outra vez */ }

/** O servidor existe e tem a chave? Pergunta-se até haver um sim, que fica guardado. Até lá ninguém espera por ele: lê logo a voz do aparelho. */
export async function existe() {
  if (!ha && navigator.onLine !== false && await fetch(CASA + '?pronta', { cache: 'no-store' }).then(r => r.ok, () => false)) { ha = true; try { localStorage.setItem(SINAL, CASA); } catch { /* sem memória */ } }
  return ha;
}
export const escolhe = q => { quem = q; if (QUEM.includes(q)) existe(); };
export const escolhida = () => ha && QUEM.includes(quem);
const semRede = () => navigator.onLine === false || Date.now() < folga;
export const pronta = () => escolhida() && !semRede();

/** Dá { src, P } de uma frase em bocados [língua, texto]: P são os tempos das palavras. null se não houver maneira, e então lê a voz do aparelho. outra: a segunda voz, para as conversas. */
export function traz(B, outra = false, lenta = false) {
  const q = new URLSearchParams(), n = +((quem === QUEM[1]) !== outra); for (const [lg, t] of B) { q.append('voice', VOZES[lg][n]); q.append('text', t); } if (lenta) q.append('rate', '-30%'); const u = CASA + '?' + q;
  if (!clips.has(u)) {
    clips.set(u, busca(u).catch(() => null).then(c => { if (!c) clips.delete(u); return c; }));
    if (clips.size > 40) { const [k, c] = clips.entries().next().value; clips.delete(k); c.then(c => c && URL.revokeObjectURL(c.src)); }
  }
  return clips.get(u);
}
async function busca(u) {
  const c = await globalThis.caches?.open(GUARDA).catch(() => null); let r = await c?.match(u, { ignoreVary: true });
  if (!r?.headers.has('X-Palavras')) {
    if (semRede()) return null; const corta = new AbortController(), t = setTimeout(() => corta.abort(), 15000);
    try { r = await fetch(u, { signal: corta.signal }); if (r.ok) { await c?.put(u, r.clone()).catch(() => {}); if (Math.random() < .02) poda(c); } } catch { r = null; } finally { clearTimeout(t); }
    // 400 e 413 são desta frase; o resto é do servidor, e espera-se antes de voltar a tentar
    if (!r?.ok) { if (![400, 413].includes(r?.status)) folga = Date.now() + (r?.status === 429 ? 6e4 : r && r.status !== 502 ? 6e5 : 3e4); return null; }
  }
  const P = JSON.parse(r.headers.get('X-Palavras') || 'null'); return P && { src: URL.createObjectURL(await r.blob()), P };
}
/** Não deixa a coleção crescer sem fim: tira as frases mais antigas. */
async function poda(c) { const L = await c.keys(); if (L.length > MAX) for (const k of L.slice(0, MAX / 5)) await c.delete(k); }

const som = () => { if (!el) { el = new Audio(); el.preload = 'auto'; el.preservesPitch = el.webkitPreservesPitch = true; } return el; };
/** O iOS só deixa tocar por iniciativa da app um elemento que já tenha tocado dentro de um toque: o primeiro toque toca silêncio nele. */
export function solta() { if (larga) return; const e = som(); e.src = SILENCIO; e.play().catch(() => {}); }

/** Toca uma frase; aoTempo(ms) corre enquanto toca. Resolve true no fim, false se não conseguiu ou foi calada, e null se foi o sistema a parar o som (auscultadores tirados, Siri, uma chamada). */
export function toca({ src, P }, ritmo = 1, aoTempo) {
  para(); return new Promise(f => {
    const e = som(), fim = P[P.length - 1][1]; let id = 0;
    const acaba = ok => { if (larga !== cala) return; larga = null; cancelAnimationFrame(id); e.onended = e.onerror = e.onpause = null; e.pause(); f(ok); }, cala = () => acaba(false); larga = cala;
    const anda = () => { if (larga !== cala) return; const t = e.currentTime * 1000; aoTempo?.(t); if (t > fim + 90) return acaba(true); id = requestAnimationFrame(anda); };
    e.onended = () => acaba(true); e.onerror = cala; e.src = src; e.defaultPlaybackRate = e.playbackRate = ritmo;
    e.play().then(() => { if (larga === cala) { e.onpause = () => acaba(e.ended || null); anda(); } }, cala);
  });
}
export const para = () => larga?.();
