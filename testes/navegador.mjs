// Abre a app num navegador de testes, com um perfil fictício e sem falar com a internet.
import { createRequire } from 'node:module'; import { serve } from '../ferramentas/servidor.mjs';
const { chromium } = (() => { for (const b of [process.env.PLAYWRIGHT, '/opt/node22/lib/node_modules/', import.meta.url].filter(Boolean)) for (const n of ['playwright', 'playwright-core']) try { return createRequire(b)(n); } catch { /* tenta o seguinte */ } throw new Error('falta o playwright'); })();
export const browser = op => chromium.launch(op);
export const perfil = (ano, mais = {}) => ({ v: 1, ativo: 'p1', perfis: [{ id: 'p1', nome: 'Teste', ano, avatar: ano === 3 ? 'raposa' : 'coruja', xp: 0, seq: { dias: 0, ultimo: '', max: 0 }, unid: {}, ex: {}, dias: {}, contas: {}, medalhas: {}, escrita: [], def: { som: false, voz: false, calma: false, letra: ano === 3 ? 1 : 0 }, criado: Date.now(), ...mais }] });
/**
 * abre({ ano, tam:[l,a], gl, depressa, dados, voz, micro, area }) → { p (página), erros, url, fecha() }
 * gl: liga o 3D por software. depressa: divide por 40 todas as esperas da app. ano 0: sem perfil, como na primeira vez. voz: finge as vozes do iOS ('ios': também a regra de só falar depois de um toque). micro: caminho de um WAV que faz de microfone (sem ele, o microfone é recusado).
 * teclado: altura do teclado do iOS (true: a do aparelho), que tapa a página quando se toca num campo de texto. Com IOS15=1 no ambiente, a app perde o que o iOS 15 não tem.
 * antes: recebe o contexto do navegador antes de a página abrir, para lhe juntar guiões. gravada: deixa ouvir a voz gravada; sem isto, lê tudo a voz do aparelho, que os robôs sabem escutar.
 * area: [cima, baixo, lados], o que o entalhe e a barra de baixo tiram ao ecrã com a app instalada (se não se disser, os valores do iPhone, de pé ou deitado, ou do iPad).
 */
export async function abre({ ano = 3, tam = [390, 844], gl = false, depressa = false, dados, escala = 1, voz = false, micro = null, teclado = 0, antes, gravada = false, area = tam[1] < 500 ? [0, 21, 47] : tam[0] > 500 ? [24, 20] : tam[1] > 700 ? [47, 34] : [20, 0] } = {}) {
  const s = await serve(0), b = await chromium.launch({ args: [...gl ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : [], ...micro ? ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-audio-capture=${micro}%noloop`] : []] });
  const c = await b.newContext({ viewport: { width: tam[0], height: tam[1] }, deviceScaleFactor: escala, hasTouch: true, isMobile: tam[0] < 1000, locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' }), erros = [];
  await c.route(u => u.hostname !== 'localhost' || !gravada && u.pathname.startsWith('/media/voz/'), r => r.abort());
  if (process.env.IOS15) await c.route(u => u.hostname === 'localhost' && /\.(js|css)$/.test(u.pathname), async r => { const x = await r.fetch(); await r.fulfill({ response: x, body: (await x.text()).replace(/color-mix\(/g, 'color-mixx(').replace(/@container|container-type/g, m => m + 'x').replace(/(\d)cqw/g, '$1cqx') }); });
  if (teclado === true) teclado = tam[1] < 500 ? 209 : tam[0] > 1000 ? 430 : tam[0] > 700 ? 380 : tam[1] > 700 ? 381 : tam[1] > 600 ? 304 : 297;
  await c.addInitScript(({ d, depressa, voz, teclado, ios15 }) => {
    if (ios15) { for (const [o, l] of [[CanvasRenderingContext2D.prototype, ['roundRect']], [Path2D.prototype, ['roundRect']], [Array.prototype, ['findLast', 'findLastIndex', 'toSorted', 'toReversed', 'toSpliced', 'with']], [Object, ['groupBy']], [Promise, ['withResolvers']], [window, ['navigation', 'requestIdleCallback']]]) for (const n of l) delete o[n]; }
    if (teclado) {
      const V = new EventTarget(), campo = () => !!document.activeElement?.matches?.('input:not([type=checkbox]):not([type=range]):not([type=file]),textarea'); let on = false; Object.defineProperties(V, { height: { get: () => innerHeight - (on ? teclado : 0) }, width: { get: () => innerWidth }, offsetTop: { value: 0 }, offsetLeft: { value: 0 }, scale: { value: 1 } });
      Object.defineProperty(window, 'visualViewport', { configurable: true, value: V }); const st = window.setTimeout, ve = () => st(() => { if (campo() !== on) { on = !on; V.dispatchEvent(new Event('resize')); } }, 30); addEventListener('focusin', ve, true); addEventListener('focusout', ve, true);
    }
    if (d && !localStorage.escolaplay_3) localStorage.escolaplay_3 = JSON.stringify(d);
    if (depressa) { const st = window.setTimeout; window.setTimeout = (f, ms = 0, ...a) => st(f, ms / 40, ...a); Element.prototype.scrollIntoView = () => {}; }
    let gesto = -1e9; if (voz === 'ios') addEventListener('click', e => { if (e.isTrusted) gesto = performance.now(); }, true); // o que o robô faz por código não conta como toque
    if (voz) { const V = [['Joana', 'pt-PT'], ['Samantha', 'en-US'], ['Daniel', 'en-GB'], ['Thomas', 'fr-FR']].map(([name, lang]) => ({ name, lang, localService: true, default: false, voiceURI: name })); window.__dito = []; class U { constructor(t) { this.text = t; } } window.SpeechSynthesisUtterance = U; let vez = 0; Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { speaking: false, pending: false, paused: false, getVoices: () => V, addEventListener() {}, removeEventListener() {}, pause() {}, resume() {}, cancel() { vez++; this.speaking = false; }, speak(u) { if (!this.solta && voz === 'ios' && performance.now() - gesto > 1000) return; this.solta = true; const n = ++vez; this.speaking = true; if (u.text && u.volume !== 0) window.__dito.push([u.lang, u.text]); setTimeout(() => u.onstart?.({}), 5); setTimeout(() => { if (n === vez) { this.speaking = false; for (const m of u.text.matchAll(/\S+/g)) u.onboundary?.({ name: 'word', charIndex: m.index }); } u.onend?.({}); }, 40 + u.text.length * 6); } } }); }
  }, { d: dados || (ano ? perfil(ano) : null), depressa, voz, teclado, ios15: !!process.env.IOS15 });
  await antes?.(c); const p = await c.newPage(); p.on('pageerror', e => erros.push('ERRO ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ').trim())); p.on('console', m => m.type() === 'error' && !/ERR_FAILED|404/.test(m.text()) && erros.push('CONSOLA ' + m.text())); p.on('response', r => r.status() === 404 && erros.push('404 ' + r.url().replace(s.url, '')));
  const [top, bottom, lado = 0] = area; await (await c.newCDPSession(p)).send('Emulation.setSafeAreaInsetsOverride', { insets: { top, topMax: top, bottom, bottomMax: bottom, left: lado, leftMax: lado, right: lado, rightMax: lado } });
  await p.goto(s.url); await p.waitForSelector('#app>.tela', { timeout: 20000 });
  await p.evaluate(() => Promise.all([...document.fonts].map(f => f.load().catch(() => {})))); // mede-se sempre com as letras da app, e não com as do computador enquanto elas não chegam
  return { p, erros, url: s.url, teclado, async fecha() { await b.close(); s.fecha(); } };
}
