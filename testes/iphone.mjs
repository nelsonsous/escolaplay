/**
 * O som do iPhone a fingir, para pôr na página antes da app (c.addInitScript(iphone, {…})). Regras, tal como o Safari do iOS as aplica:
 * - a voz do aparelho leva `letra` ms por letra, avisa palavra a palavra e só fala por iniciativa da app depois de um toque;
 * - quando começa a falar, pára os vídeos que tenham som (WebKit, erro 218815); com `mau`, pára também os que não têm;
 * - um vídeo com som, ao arrancar, cala a voz e pára os outros sons; sem um toque, só arranca se estiver sem som.
 * media: o vídeo e o áudio passam a ser relógios, porque o Chromium dos testes não toca H.264 e assim o tempo pode correr depressa. dur: segundos de um vídeo, pelo nome.
 * muda: a voz aceita os pedidos e nunca começa. semVozes: o aparelho não tem vozes.
 * window.__som conta o que se passou: as frases (de quem, em que segundo do vídeo, se foram até ao fim), os vídeos parados pelo sistema e os conflitos.
 */
export function iphone({ letra = 68, atraso = 150, mau = false, media = true, dur = {}, muda = false, semVozes = false } = {}) {
  const X = window.__som = { letra, atraso, mau, muda, frases: [], conflitos: 0, paragens: 0, presos: 0 }, agora = () => performance.now(); let gesto = -1e9, vez = 0, fala = null, tm = [], podeFalar = false;
  for (const t of ['pointerup', 'click']) addEventListener(t, e => { if (e.isTrusted) gesto = agora(); }, true); const toque = () => agora() - gesto < 1000, video = () => document.querySelector('video');
  // ——— a voz do aparelho ———
  const V = semVozes ? [] : [['Joana', 'pt-PT'], ['Daniel', 'en-GB'], ['Thomas', 'fr-FR']].map(([name, lang]) => ({ name, lang, localService: true, default: false, voiceURI: name })), larga = () => { tm.forEach(clearTimeout); tm = []; const u = fala; fala = null; S.speaking = false; return u; };
  window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; this.rate = 1; } };
  const S = { speaking: false, pending: false, paused: false, getVoices: () => V, addEventListener() {}, removeEventListener() {}, pause() {}, resume() {},
    cancel() { vez++; const u = larga(); if (u) setTimeout(() => u.onerror?.({ error: 'canceled' }), 5); },
    speak(u) {
      if (!podeFalar && !toque()) return; podeFalar = true; const n = ++vez; larga(); fala = u; S.speaking = true; if (X.muda && u.text) return; if (!u.text) { tm.push(setTimeout(() => { larga(); u.onend?.({}); }, 20)); return; }
      const ms = X.letra / u.rate, f = { t: u.text, de: 'aparelho', cena: null, inteira: false }; X.frases.push(f);
      tm.push(setTimeout(() => { f.cena = video()?.currentTime; u.onstart?.({}); for (const v of document.querySelectorAll('video')) if (!v.paused && (!v.muted || X.mau)) { X.paragens++; v.pause(); } }, X.atraso));
      for (const m of u.text.matchAll(/\S+/g)) tm.push(setTimeout(() => u.onboundary?.({ name: 'word', charIndex: m.index, charLength: m[0].length }), X.atraso + m.index * ms));
      tm.push(setTimeout(() => { if (n !== vez) return; larga(); f.inteira = true; f.fim = video()?.currentTime; u.onend?.({}); }, X.atraso + u.text.length * ms));
    } }; Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: S });
  X.fala = () => !!fala?.text;
  if (!media) return;
  // ——— vídeo e áudio de relógio ———
  const P = HTMLMediaElement.prototype, M = new WeakMap(), toca = new Set(), avisa = (e, t) => setTimeout(() => e.dispatchEvent(new Event(t)));
  const de = e => { if (!M.has(e)) M.set(e, { t: 0, base: 0, parado: true, ritmo: 1, mudo: false, fim: false, solto: false, id: 0 }); return M.get(e); }, som = e => e.tagName === 'VIDEO' && !de(e).mudo, dura = e => e.tagName === 'VIDEO' ? dur[(e.src || '').split('/').pop().replace(/\.mp4.*$/, '')] || 90 : 1e6;
  const pos = e => { const x = de(e); return Math.min(dura(e), x.parado ? x.t : x.t + (agora() - x.base) / 1000 * x.ritmo); }, marca = e => { const x = de(e); x.t = pos(e); x.base = agora(); };
  const pára = (e, fim, calado) => { const x = de(e); if (x.parado) return; marca(e); x.parado = true; if (x.frase) x.frase = void (x.frase.ate = Math.round(x.t * 1000)); toca.delete(e); clearInterval(x.id); if (!calado) avisa(e, 'pause'); if (fim) { x.fim = true; avisa(e, 'timeupdate'); avisa(e, 'ended'); } };
  const src = Object.getOwnPropertyDescriptor(P, 'src'); Object.defineProperty(P, 'src', { configurable: true, get() { return de(this).src ?? src.get.call(this); }, set(v) { if (this.tagName === 'AUDIO') { pára(this, false, true); de(this).src = v; } else src.set.call(this, v); } }); // o áudio não chega a carregar-se
  Object.defineProperties(P, {
    currentTime: { configurable: true, get() { return pos(this); }, set(v) { const x = de(this); marca(this); x.t = Math.max(0, Math.min(dura(this), v)); x.fim = false; avisa(this, 'timeupdate'); } }, duration: { configurable: true, get() { return dura(this); } }, paused: { configurable: true, get() { return de(this).parado; } }, ended: { configurable: true, get() { return de(this).fim; } },
    muted: { configurable: true, get() { return de(this).mudo; }, set(v) { de(this).mudo = !!v; if (!v && !de(this).parado && this.tagName === 'VIDEO' && !toque()) pára(this); } }, playbackRate: { configurable: true, get() { return de(this).ritmo; }, set(v) { marca(this); de(this).ritmo = v; } }, readyState: { configurable: true, get: () => 4 }, error: { configurable: true, get: () => null },
  });
  P.load = function () {}; P.pause = function () { pára(this); };
  P.play = function () {
    const x = de(this); if (!x.solto && !x.mudo && !toque()) { X.presos++; return Promise.reject(new DOMException('sem toque', 'NotAllowedError')); } if (toque() || !x.mudo) x.solto = true; if (!x.parado) return Promise.resolve(); if (x.fim) { x.fim = false; x.t = 0; }
    if (som(this)) { for (const o of [...toca]) if (o !== this) pára(o); if (fala?.text) { X.conflitos++; const u = larga(); vez++; setTimeout(() => u.onend?.({}), 5); } }
    if (this.tagName === 'AUDIO' && this.src.startsWith('blob:')) { x.t = 0; X.frases.push(x.frase = { de: 'servidor', cena: video()?.currentTime, ate: 0 }); }
    x.base = agora(); x.parado = false; toca.add(this); avisa(this, 'playing'); x.id = setInterval(() => { if (pos(this) >= dura(this)) pára(this, true); else this.dispatchEvent(new Event('timeupdate')); }, 250); return Promise.resolve();
  };
}
