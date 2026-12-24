// Sem internet e versões novas, num browser a sério e numa cópia da app.
//   node testes/offline.mjs [--antiga pasta]   (--antiga: uma versão anterior já instalada, para ver a passagem para esta)
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { serve, RAIZ } from '../ferramentas/servidor.mjs'; import { browser } from './navegador.mjs';
const antiga = process.argv.includes('--antiga') ? process.argv[process.argv.indexOf('--antiga') + 1] : null, T = fs.mkdtempSync(path.join(os.tmpdir(), 'escolaplay-')), D = path.join(T, 'escolaplay'), IMG = 'media/capas/7-cn-sismos.webp'; let maus = 0, pedidos = 0;
const diz = (n, v) => { if (!v) maus++; console.log((v ? 'OK     ' : 'FALHOU ') + n); }, espera = ms => new Promise(r => setTimeout(r, ms));
/** Põe na pasta servida a versão deste projeto: tudo menos as imagens e os vídeos, dos quais bastam alguns. */
function poe() {
  fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D, { recursive: true });
  for (const f of ['index.html', 'manifest.json', 'sw.js', 'ficheiros.json', 'app', 'conteudo', 'lib', 'icons', 'ferramentas']) fs.cpSync(path.join(RAIZ, f), path.join(D, f), { recursive: true });
  for (const f of [...Object.keys(JSON.parse(fs.readFileSync(path.join(RAIZ, 'ficheiros.json'))).app).filter(f => f.startsWith('media/')), IMG]) fs.cpSync(path.join(RAIZ, f), path.join(D, f));
  fs.mkdirSync(path.join(D, 'media/videos'), { recursive: true }); for (const [n, x] of [['teste', 7], ['outro', 9]]) fs.writeFileSync(path.join(D, `media/videos/${n}.mp4`), Buffer.alloc(300000, x)); fs.cpSync(path.join(RAIZ, 'media/videos/sismos.mp4'), path.join(D, 'media/videos/sismos.mp4')); lista();
}
const lista = () => execFileSync(process.execPath, ['ferramentas/ficheiros.mjs'], { cwd: D });

const b = await browser(), c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT' }), erros = new Set(); if (antiga) fs.cpSync(antiga, D, { recursive: true }); else poe();
const s = await serve(0, T, () => pedidos++), U = s.url + 'escolaplay/'; await c.route(u => !u.href.startsWith(s.url), r => r.abort());
const pagina = async () => { const p = await c.newPage(); p.on('pageerror', e => erros.add(e.message)); return p; }, mandado = p => p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 40000 }), texto = p => p.evaluate(() => (document.querySelector('.tela')?.innerText || '').slice(0, 60).replace(/\n/g, ' '));
const estado = p => p.evaluate(() => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = e => r(e.data); navigator.serviceWorker.controller?.postMessage({ t: 'estado' }, [c.port2]); setTimeout(() => r(null), 4000); })), ate = async (f, ms = 12000) => { for (const t = Date.now(); Date.now() - t < ms; await espera(200)) { const v = await f().catch(() => null); if (v) return v; } return null; };
try {
  let p = await pagina();
  if (antiga) { await p.goto(U); await mandado(p); await espera(1500); await p.close(); poe(); p = await pagina(); await p.goto(U + '?sw'); diz('a versão antiga dá lugar à nova na primeira abertura', await ate(() => p.$('script[type=module]'))); }
  await p.goto(U + 'ficheiros.json'); await p.evaluate(async () => { const m = await import('/escolaplay/app/nucleo/estado.js'); m.novoPerfil({ nome: 'Teste', ano: 7 }); await new Promise(r => setTimeout(r, 600)); });
  await p.goto(U + '?sw'); await p.waitForSelector('#app>.tela', { timeout: 15000 }); await mandado(p); let e = await ate(async () => { const e = await estado(p); return e && e.faltam.every(f => f[0].startsWith('media/')) && e; }, 30000);
  diz(`arranque guardado (${((e?.tem || 0) / 1e6).toFixed(1)} MB)`, e); if (antiga) diz('memória da versão antiga limpa', await ate(async () => (await p.evaluate(() => caches.keys())).join() === 'escolaplay-3'));
  await c.setOffline(true); await p.reload(); await p.waitForSelector('#app>.tela', { timeout: 15000 }).catch(() => {}); diz('abre sem internet: ' + await texto(p), await p.$('#app>.tela'));
  await p.evaluate(() => { location.hash = '#/u/cn/sismos/licao'; }); diz('lição sem internet', await ate(() => p.evaluate(() => /placas/i.test(document.querySelector('.leitor')?.innerText || ''))));
  diz('imagem por guardar não parte a página (504)', await p.evaluate(async f => (await fetch(f)).status, IMG) === 504); await c.setOffline(false);
  const v = await p.evaluate(async () => { const v = async h => { const r = await fetch('media/videos/teste.mp4', { headers: { Range: h } }); return [r.status, r.headers.get('content-range'), (await r.arrayBuffer()).byteLength].join(); }; return [await v('bytes=0-1'), await v('bytes=100-'), await v('bytes=-50'), await v('bytes=99999999-')]; });
  diz('vídeo aos bocados, como o iPhone pede', v[0] === '206,bytes 0-1/300000,2' && v[1].endsWith(',299900') && v[2].endsWith(',50') && v[3].startsWith('416'));
  pedidos = 0; await p.evaluate(() => Promise.all(['bytes=0-1', 'bytes=100-', 'bytes=-50'].map(async h => (await fetch('media/videos/outro.mp4', { headers: { Range: h } })).arrayBuffer()))); diz(`três pedidos ao mesmo tempo, uma descarga (${pedidos})`, pedidos === 1);
  const fonte = async () => { await p.evaluate(() => { location.hash = '#/mapa'; }); await espera(400); await p.evaluate(() => { location.hash = '#/video/cn/sismos'; }); return ate(() => p.evaluate(() => document.querySelector('.cinema video')?.getAttribute('src'))); }, f1 = await fonte(), g1 = (await estado(p)).faltam.some(f => /sismos\.mp4/.test(f[0])); await p.evaluate(async () => { await (await fetch('media/videos/sismos.mp4')).arrayBuffer(); }); const f2 = await fonte(); diz(`vídeo: da primeira vez toca da rede, depois do aparelho (${f1}, ${f2})`, f1 === 'media/videos/sismos.mp4?direto' && g1 && f2 === 'media/videos/sismos.mp4');
  await p.evaluate(() => { location.hash = '#/perfil'; }); const bt = p.getByRole('button', { name: /Descarregar tudo/ }); await bt.click({ timeout: 6000 }).catch(() => {}); e = await ate(async () => { const e = await estado(p); return e && !e.faltam.length && e; }, 30000); diz('«Descarregar tudo» guarda o que falta', e);
  await c.setOffline(true); diz('imagem guardada aparece sem internet', await p.evaluate(async f => (await fetch(f)).status, IMG) === 200); await c.setOffline(false);
  fs.appendFileSync(path.join(D, 'app/tema.js'), '\n// mudança de teste\n'); lista(); pedidos = 0; await p.evaluate(async () => { window.__antes = navigator.serviceWorker.controller; await (await navigator.serviceWorker.getRegistration()).update(); });
  await ate(() => p.evaluate(() => navigator.serviceWorker.controller !== window.__antes)); const e2 = await ate(async () => { const x = await estado(p); return x && x.v !== e?.v && x; }); await espera(800); // espera pela troca sem perguntar nada à versão antiga: cada pergunta acorda-a, e o navegador só troca quando ela está parada
  diz(`versão nova entra e só vai buscar o que mudou (${pedidos} pedidos)`, e2 && !e2.faltam.length && pedidos < 9); await p.evaluate(() => { location.hash = '#/mapa'; }); diz('a página passa sozinha para a versão nova', await ate(async () => (await p.evaluate(async () => (await (await fetch('app/tema.js')).text())))?.includes('mudança de teste')));
} catch (e) { diz('robô: ' + e.message.split('\n')[0], false); }
if (erros.size) { maus++; console.log('ERROS ' + [...erros].slice(0, 4).join(' | ')); } await b.close(); s.fecha(); fs.rmSync(T, { recursive: true, force: true }); console.log(maus ? maus + ' falhas' : 'tudo certo'); process.exitCode = maus ? 1 : 0;
