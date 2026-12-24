// Abre a app num navegador de testes, com um perfil fictício e sem falar com a internet.
import { createRequire } from 'node:module'; import { serve } from '../ferramentas/servidor.mjs';
const { chromium } = (() => { for (const b of [process.env.PLAYWRIGHT, '/opt/node22/lib/node_modules/', import.meta.url].filter(Boolean)) for (const n of ['playwright', 'playwright-core']) try { return createRequire(b)(n); } catch { /* tenta o seguinte */ } throw new Error('falta o playwright'); })();
export const perfil = (ano, mais = {}) => ({ v: 1, ativo: 'p1', perfis: [{ id: 'p1', nome: 'Teste', ano, avatar: ano === 3 ? 'raposa' : 'coruja', xp: 0, seq: { dias: 0, ultimo: '', max: 0 }, unid: {}, ex: {}, dias: {}, contas: {}, medalhas: {}, escrita: [], def: { som: false, voz: false, calma: false, letra: ano === 3 ? 1 : 0 }, criado: Date.now(), ...mais }] });
/**
 * abre({ ano, tam:[l,a], gl, depressa, dados, voz, micro, area }) → { p (página), erros, url, fecha() }
 * gl: liga o 3D por software. depressa: divide por 40 todas as esperas da app. ano 0: sem perfil, como na primeira vez. voz: finge as vozes do iOS. micro: caminho de um WAV que faz de microfone (sem ele, o microfone é recusado).
 * area: [cima, baixo], o que o entalhe e a barra de baixo tiram ao ecrã com a app instalada (se não se disser, os valores do iPhone ou do iPad).
 */
export async function abre({ ano = 3, tam = [390, 844], gl = false, depressa = false, dados, escala = 1, voz = false, micro = null, area = tam[0] > 500 ? [24, 20] : tam[1] > 700 ? [47, 34] : [20, 0] } = {}) {
  const s = await serve(0), b = await chromium.launch({ args: [...gl ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : [], ...micro ? ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-audio-capture=${micro}%noloop`] : []] });
  const c = await b.newContext({ viewport: { width: tam[0], height: tam[1] }, deviceScaleFactor: escala, hasTouch: true, isMobile: tam[0] < 1000, locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' }), erros = [];
  await c.route(u => u.hostname !== 'localhost', r => r.abort());
  await c.addInitScript(({ d, depressa, voz }) => {
    if (d && !localStorage.escolaplay_3) localStorage.escolaplay_3 = JSON.stringify(d);
    if (depressa) { const st = window.setTimeout; window.setTimeout = (f, ms = 0, ...a) => st(f, ms / 40, ...a); Element.prototype.scrollIntoView = () => {}; }
    if (voz) { const V = [['Joana', 'pt-PT'], ['Samantha', 'en-US'], ['Daniel', 'en-GB'], ['Thomas', 'fr-FR']].map(([name, lang]) => ({ name, lang, localService: true, default: false, voiceURI: name })); window.__dito = []; class U { constructor(t) { this.text = t; } } window.SpeechSynthesisUtterance = U; let vez = 0; Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { speaking: false, pending: false, paused: false, getVoices: () => V, addEventListener() {}, removeEventListener() {}, pause() {}, resume() {}, cancel() { vez++; this.speaking = false; }, speak(u) { const n = ++vez; this.speaking = true; window.__dito.push([u.lang, u.text]); setTimeout(() => u.onstart?.({}), 5); setTimeout(() => { if (n === vez) this.speaking = false; u.onend?.({}); }, 40 + u.text.length * 6); } } }); }
  }, { d: dados || (ano ? perfil(ano) : null), depressa, voz });
  const p = await c.newPage(); p.on('pageerror', e => erros.push('ERRO ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ').trim())); p.on('console', m => m.type() === 'error' && !/ERR_FAILED|404/.test(m.text()) && erros.push('CONSOLA ' + m.text())); p.on('response', r => r.status() === 404 && erros.push('404 ' + r.url().replace(s.url, '')));
  const [top, bottom] = area; await (await c.newCDPSession(p)).send('Emulation.setSafeAreaInsetsOverride', { insets: { top, topMax: top, bottom, bottomMax: bottom } });
  await p.goto(s.url); await p.waitForSelector('#app>.tela', { timeout: 20000 });
  return { p, erros, url: s.url, async fecha() { await b.close(); s.fecha(); } };
}
