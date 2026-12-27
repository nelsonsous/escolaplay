// Servidor simples para experimentar a app neste computador: npm start → http://localhost:8080/
import { createServer } from 'node:http'; import { createReadStream, stat } from 'node:fs'; import { join, extname, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
export const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.bin': 'application/octet-stream' };
/** Serve o projeto. porta 0 escolhe uma livre. pasta: outra raiz. ao: chamada a cada pedido (se der false, o pedido fica sem resposta, como numa rede parada). Devolve { url, fecha() }. */
export function serve(porta = 0, pasta = RAIZ, ao) {
  const s = createServer((q, r) => { if (ao?.(q) === false) return;
    let u = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (u.endsWith('/')) u += 'index.html'; const f = join(pasta, u); if (!f.startsWith(pasta) || /\/(node_modules|\.git)\//.test(f)) { r.writeHead(403); return r.end(); }
    stat(f, (e, i) => {
      if (e || !i.isFile()) { r.writeHead(404); return r.end('404'); } const t = { 'Content-Type': TIPO[extname(f)] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' }, g = /bytes=(\d*)-(\d*)/.exec(q.headers.range || '');
      if (g) { const a = +g[1] || 0, b = g[2] ? Math.min(+g[2], i.size - 1) : i.size - 1; r.writeHead(206, { ...t, 'Content-Range': `bytes ${a}-${b}/${i.size}`, 'Content-Length': b - a + 1 }); createReadStream(f, { start: a, end: b }).pipe(r); } else { r.writeHead(200, { ...t, 'Content-Length': i.size }); createReadStream(f).pipe(r); }
    });
  });
  return new Promise(ok => s.listen(porta, () => ok({ url: `http://localhost:${s.address().port}/`, fecha: () => { s.closeAllConnections?.(); s.close(); } })));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) serve(+process.argv[2] || 8080).then(s => console.log('EscolaPlay em ' + s.url + '  (Ctrl+C para parar)'));
