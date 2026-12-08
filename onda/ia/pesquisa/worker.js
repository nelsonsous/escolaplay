// A pesquisa na web da IA Livre (onda/ia/net.py), num Cloudflare Worker: guarda a chave da API de pesquisa (Tavily ou
// Brave) e so responde a quem traz o token do Mac. Nao guarda nem regista as pesquisas.
//
//   GET /pesquisa?q=...&n=8   com  Authorization: Bearer <TOKEN>
//   -> {"fonte": "tavily", "resultados": [{"titulo", "url", "resumo", "idade"}]}  ou  {"erro": "..."}
//
// Segredos (npx wrangler secret put NOME --config ia/pesquisa/wrangler.toml):
//   TOKEN       o mesmo que esta em ~/.config/onda/pesquisa no Mac ({"url", "token"})
//   TAVILY_KEY  (tavily.com, 1000 pesquisas/mes sem cartao)  ou  BRAVE_KEY (brave.com/search/api)

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname !== '/pesquisa') return json({ erro: 'nada aqui' }, 404);
    if (!env.TOKEN) return json({ erro: 'pesquisa desligada (falta o segredo TOKEN)' }, 503);
    if (!(await igual(req.headers.get('authorization') || '', 'Bearer ' + env.TOKEN))) return json({ erro: 'sem acesso' }, 401);
    const q = (url.searchParams.get('q') || '').trim().slice(0, 400);
    const n = Math.min(10, Math.max(1, parseInt(url.searchParams.get('n'), 10) || 8));
    if (!q) return json({ erro: 'falta a pesquisa (q)' }, 400);
    try {
      if (env.TAVILY_KEY) return json({ fonte: 'tavily', resultados: await tavily(q, n, env.TAVILY_KEY) });
      if (env.BRAVE_KEY) return json({ fonte: 'brave', resultados: await brave(q, n, env.BRAVE_KEY) });
      return json({ erro: 'o Worker nao tem chave de pesquisa (TAVILY_KEY ou BRAVE_KEY)' }, 503);
    } catch (e) {
      return json({ erro: String((e && e.message) || e) }, 502);
    }
  },
};

async function tavily(q, n, chave) {
  const r = await fetch('https://api.tavily.com/search', {
    method: 'POST', signal: AbortSignal.timeout(15000),
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + chave },
    body: JSON.stringify({ query: q, max_results: n, search_depth: 'basic', topic: 'general' }),
  });
  if (!r.ok) throw new Error('o Tavily respondeu ' + r.status + ': ' + (await r.text()).slice(0, 200));
  const j = await r.json();
  return (j.results || []).slice(0, n).map((x) => ({
    titulo: x.title || '', url: x.url || '', resumo: x.content || '', idade: x.published_date || '',
  }));
}

async function brave(q, n, chave) {
  const r = await fetch('https://api.search.brave.com/res/v1/web/search?' + new URLSearchParams({ q, count: String(n) }), {
    signal: AbortSignal.timeout(15000), headers: { Accept: 'application/json', 'X-Subscription-Token': chave },
  });
  if (!r.ok) throw new Error('o Brave respondeu ' + r.status + ': ' + (await r.text()).slice(0, 200));
  const j = await r.json();
  return ((j.web && j.web.results) || []).slice(0, n).map((x) => ({
    titulo: x.title || '', url: x.url || '', resumo: x.description || '', idade: x.age || '',
  }));
}

// compara o token sem deixar adivinhar pelo tempo de resposta (os hashes tem sempre o mesmo tamanho)
async function igual(a, b) {
  const h = async (s) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  return crypto.subtle.timingSafeEqual(await h(a), await h(b));
}

function json(o, estado = 200) {
  return new Response(JSON.stringify(o), {
    status: estado, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}
