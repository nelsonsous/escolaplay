// Service worker do EscolaPlay: guarda a app no aparelho para funcionar sem internet.
// Só trata dos ficheiros desta app; as outras apps do mesmo site (damas, compras, meteo…) passam ao lado.
const V = '1a5d47c1c2'; // versão: escrita por ferramentas/ficheiros.mjs
const aVir = new Map(), aPor = new Set(), C = 'escolaplay-3', B = new URL('./', self.location).pathname, LISTA = B + 'ficheiros.json?v=' + V; let M = null, aLer = null;
const chave = (f, h) => encodeURI(B + f) + '?h=' + h, dig = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 6).map(x => x.toString(16).padStart(2, '0')).join('');

/** Lista dos ficheiros desta versão: { app: { caminho: [resumo, bytes] }, media: {…} }. */
const lista = () => M ? Promise.resolve(M) : aLer ||= (async () => { const c = await caches.open(C); let r = await c.match(LISTA); if (!r) { r = await fetch(LISTA, { cache: 'no-store' }); if (!r.ok) throw new Error('sem lista'); const j = await r.clone().json(); if (j.v !== V) throw new Error('lista de outra versão'); await c.put(LISTA, r.clone()); } const j = await r.json(); j.todos = { ...j.app, ...j.media }; return M = j; })().finally(() => { aLer = null; });

/** Dá o ficheiro guardado; se faltar, vai buscá-lo, confirma que é o certo e guarda-o. null se não for da app. */
async function busca(f) {
  const x = (await lista()).todos[f]; if (!x) return null; const c = await caches.open(C), k = chave(f, x[0]), a = await c.match(k); if (a) return a;
  if (!aVir.has(k)) aVir.set(k, traz(f, c, k, x[0]).finally(() => aVir.delete(k))); return (await aVir.get(k)).clone(); // vários pedidos ao mesmo tempo, uma só descarga
}
const imagem = f => f.endsWith('.webp');
let cheio = false; // já não cabe mais nada no aparelho
/** Uma imagem que fica 15 s sem receber nada desiste, para se poder pedir outra vez (o iPhone esperaria sem fim), e quando chega aparece logo, sem esperar que o aparelho a escreva. */
async function traz(f, c, k, h) {
  const a = new AbortController(), im = imagem(f), ps = []; let t, r, b; const prazo = () => { clearTimeout(t); if (im) t = setTimeout(() => a.abort(), 15e3); };
  try { prazo(); r = await fetch(k, { cache: 'no-cache', signal: a.signal }); if (!r.ok) throw new Error(f + ' ' + r.status); if (im) { const l = r.body.getReader(); for (let x; prazo(), !(x = await l.read()).done;) ps.push(x.value); b = await new Blob(ps).arrayBuffer(); } else b = await r.arrayBuffer(); } finally { clearTimeout(t); } if (await dig(b) !== h) throw new Error(f + ' é de outra versão');
  const n = new Response(b, { headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream', 'Content-Length': String(b.byteLength) } }), p = c.put(k, n.clone()).catch(() => { cheio = true; }).finally(() => aPor.delete(p)); aPor.add(p); if (!imagem(f)) await p; return n;
}
const guardados = async c => new Set((await c.keys()).map(r => { const u = new URL(r.url); return u.pathname + u.search; }));
/** As imagens das lições e dos exercícios vêm todas para o aparelho logo a seguir ao arranque, por trás, para nunca faltarem sem internet. Primeiro as das perguntas. Se a rede falhar, tenta-se mais tarde. */
let vez = 0; // a partir de quando se pode tentar
async function imagens() {
  if (Date.now() < vez) return; vez = Infinity; let mal = 0;
  try {
    await new Promise(r => setTimeout(r, 2500)); const c = await caches.open(C), ha = await guardados(c), fs = Object.entries((await lista()).media).filter(([f, [h]]) => imagem(f) && !ha.has(chave(f, h))).map(x => x[0]), das = f => /\/(objetos|figuras)\//.test(f); fs.sort((a, b) => das(b) - das(a)); let i = 0;
    await Promise.all([1, 2, 3].map(async () => { while (i < fs.length && mal < 3 && !cheio) await busca(fs[i++]).catch(() => { mal++; }); })); await Promise.all(aPor);
  } catch { mal++; } if (mal) vez = Date.now() + 2e4;
}
const guardado = async f => { const x = (await lista()).todos[f]; return !!x && !!await (await caches.open(C)).match(chave(f, x[0])); };
/** O iPhone pede os vídeos aos bocados: responde só com o bocado pedido. */
async function bocado(r, pede) { const b = await r.blob(), n = b.size, m = /bytes=(\d*)-(\d*)/.exec(pede) || [], a = m[1] ? +m[1] : m[2] ? Math.max(0, n - m[2]) : 0, z = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1, t = r.headers.get('Content-Type'); return a > z ? new Response('', { status: 416, headers: { 'Content-Range': `bytes */${n}` } }) : new Response(b.slice(a, z + 1, t), { status: 206, headers: { 'Content-Type': t, 'Content-Range': `bytes ${a}-${z}/${n}`, 'Content-Length': String(z - a + 1), 'Accept-Ranges': 'bytes' } }); }

self.addEventListener('install', e => e.waitUntil((async () => { const fs = Object.keys((await lista()).app); let i = 0; await Promise.all(Array.from({ length: 6 }, async () => { while (i < fs.length) await busca(fs[i++]); })); await Promise.all(aPor); await self.skipWaiting(); })()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (/^escolaplay-v\d+$/.test(k)) await caches.delete(k); // caches do EscolaPlay antigo
  const c = await caches.open(C), bons = new Set([LISTA, ...Object.entries((await lista()).todos).map(([f, x]) => chave(f, x[0]))]); for (const r of await c.keys()) { const u = new URL(r.url); if (!bons.has(u.pathname + u.search)) await c.delete(r); } await self.clients.claim();
})()));
const semRede = () => new Response('', { status: 504, statusText: 'Sem internet' });
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== self.location.origin || !u.pathname.startsWith(B) || u.search === '?direto') return; // ?direto: um vídeo que ainda não está guardado toca logo da rede
  const f = decodeURI(u.pathname.slice(B.length)) || 'index.html'; if (!/^(index\.html|manifest\.json|(app|conteudo|lib|media|icons)\/)/.test(f)) return;
  const p = (async () => { try { if (f.startsWith('media/voz/') && q.headers.has('range') && !await guardado(f)) return await fetch(q); /* uma frase da voz gravada, para já: o ficheiro inteiro vem a seguir */ const r = await busca(f); if (r) return q.headers.has('range') ? bocado(r, q.headers.get('range')) : r; } catch (x) { if (x.name === 'AbortError') return semRede(); /* sem rede ou versão a mudar: tenta diretamente */ } return fetch(q).catch(semRede); })();
  e.respondWith(p); e.waitUntil(p.then(() => Promise.all([...aPor, imagens()])));
});
// A página pergunta o que já está guardado: { tem, total, falta } em bytes e a lista do que falta. fora: o começo dos caminhos que não interessam.
self.addEventListener('message', e => { if (e.data?.t === 'imagens') return e.waitUntil(imagens()); const p = e.ports[0]; if (!p || e.data?.t !== 'estado') return; e.waitUntil((async () => { const ha = await guardados(await caches.open(C)); let tem = 0, total = 0; const faltam = []; for (const [f, [h, n]] of Object.entries((await lista()).todos)) { if (e.data.fora?.some(x => f.startsWith(x))) continue; total += n; if (ha.has(chave(f, h))) tem += n; else faltam.push([f, n]); } p.postMessage({ tem, total, falta: total - tem, faltam, v: V }); })().catch(() => p.postMessage(null))); });
