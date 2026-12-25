// Service worker do EscolaPlay: guarda a app no aparelho para funcionar sem internet.
// Só trata dos ficheiros desta app; as outras apps do mesmo site (damas, compras, meteo…) passam ao lado.
const V = '3e60f9cc3c'; // versão: escrita por ferramentas/ficheiros.mjs
const aVir = new Map(), C = 'escolaplay-3', B = new URL('./', self.location).pathname, LISTA = B + 'ficheiros.json?v=' + V; let M = null, aLer = null;
const chave = (f, h) => encodeURI(B + f) + '?h=' + h, dig = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 6).map(x => x.toString(16).padStart(2, '0')).join('');

/** Lista dos ficheiros desta versão: { app: { caminho: [resumo, bytes] }, media: {…} }. */
const lista = () => M ? Promise.resolve(M) : aLer ||= (async () => { const c = await caches.open(C); let r = await c.match(LISTA); if (!r) { r = await fetch(LISTA, { cache: 'no-store' }); if (!r.ok) throw new Error('sem lista'); const j = await r.clone().json(); if (j.v !== V) throw new Error('lista de outra versão'); await c.put(LISTA, r.clone()); } const j = await r.json(); j.todos = { ...j.app, ...j.media }; return M = j; })().finally(() => { aLer = null; });

/** Dá o ficheiro guardado; se faltar, vai buscá-lo, confirma que é o certo e guarda-o. null se não for da app. */
async function busca(f) {
  const x = (await lista()).todos[f]; if (!x) return null; const c = await caches.open(C), k = chave(f, x[0]), a = await c.match(k); if (a) return a;
  if (!aVir.has(k)) aVir.set(k, traz(f, c, k, x[0]).finally(() => aVir.delete(k))); return (await aVir.get(k)).clone(); // vários pedidos ao mesmo tempo, uma só descarga
}
async function traz(f, c, k, h) {
  const r = await fetch(k, { cache: 'no-cache' }); if (!r.ok) throw new Error(f + ' ' + r.status); const b = await r.arrayBuffer(); if (await dig(b) !== h) throw new Error(f + ' é de outra versão');
  const n = new Response(b, { headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream', 'Content-Length': String(b.byteLength) } }); await c.put(k, n.clone()).catch(() => {}); return n;
}
const guardado = async f => { const x = (await lista()).todos[f]; return !!x && !!await (await caches.open(C)).match(chave(f, x[0])); };
/** O iPhone pede os vídeos aos bocados: responde só com o bocado pedido. */
async function bocado(r, pede) { const b = await r.blob(), n = b.size, m = /bytes=(\d*)-(\d*)/.exec(pede) || [], a = m[1] ? +m[1] : m[2] ? Math.max(0, n - m[2]) : 0, z = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1, t = r.headers.get('Content-Type'); return a > z ? new Response('', { status: 416, headers: { 'Content-Range': `bytes */${n}` } }) : new Response(b.slice(a, z + 1, t), { status: 206, headers: { 'Content-Type': t, 'Content-Range': `bytes ${a}-${z}/${n}`, 'Content-Length': String(z - a + 1), 'Accept-Ranges': 'bytes' } }); }

self.addEventListener('install', e => e.waitUntil((async () => { const fs = Object.keys((await lista()).app); let i = 0; await Promise.all(Array.from({ length: 6 }, async () => { while (i < fs.length) await busca(fs[i++]); })); await self.skipWaiting(); })()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (/^escolaplay-v\d+$/.test(k)) await caches.delete(k); // caches do EscolaPlay antigo
  const c = await caches.open(C), bons = new Set([LISTA, ...Object.entries((await lista()).todos).map(([f, x]) => chave(f, x[0]))]); for (const r of await c.keys()) { const u = new URL(r.url); if (!bons.has(u.pathname + u.search)) await c.delete(r); } await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== self.location.origin || !u.pathname.startsWith(B) || u.search === '?direto') return; // ?direto: um vídeo que ainda não está guardado toca logo da rede
  const f = decodeURI(u.pathname.slice(B.length)) || 'index.html'; if (!/^(index\.html|manifest\.json|(app|conteudo|lib|media|icons)\/)/.test(f)) return;
  e.respondWith((async () => { try { if (f.startsWith('media/voz/') && q.headers.has('range') && !await guardado(f)) return await fetch(q); /* uma frase da voz gravada, para já: o ficheiro inteiro vem a seguir */ const r = await busca(f); if (r) return q.headers.has('range') ? bocado(r, q.headers.get('range')) : r; } catch { /* sem rede ou versão a mudar: tenta diretamente */ } return fetch(q).catch(() => new Response('', { status: 504, statusText: 'Sem internet' })); })());
});
// A página pergunta o que já está guardado: { tem, total, falta } em bytes e a lista do que falta. fora: o começo dos caminhos que não interessam.
self.addEventListener('message', e => { const p = e.ports[0]; if (!p || e.data?.t !== 'estado') return; e.waitUntil((async () => { const c = await caches.open(C), ha = new Set((await c.keys()).map(r => { const u = new URL(r.url); return u.pathname + u.search; })); let tem = 0, total = 0; const faltam = []; for (const [f, [h, n]] of Object.entries((await lista()).todos)) { if (e.data.fora?.some(x => f.startsWith(x))) continue; total += n; if (ha.has(chave(f, h))) tem += n; else faltam.push([f, n]); } p.postMessage({ tem, total, falta: total - tem, faltam, v: V }); })().catch(() => p.postMessage(null))); });
