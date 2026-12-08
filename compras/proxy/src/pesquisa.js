// A pesquisa na web da IA Livre (onda/ia/net.py), que vive neste conector para usar a mesma conta e o mesmo padrão
// de segredos. Vai ao Tavily (tavily.com: 1000 pesquisas por mês grátis) com a chave do segredo TAVILY_KEY; só
// responde a quem traz o segredo PESQUISA_TOKEN (o Mac guarda-o em ~/.config/onda/pesquisa). Não grava as pesquisas.
//   GET /pesquisa?q=…&n=8  ->  { fonte: 'tavily', resultados: [{ titulo, url, resumo, idade }] }
import { Erro } from './casa.js';

export async function pesquisaWeb(url, env) {
    if (!env.TAVILY_KEY) throw new Erro(503, 'pesquisa desligada (falta o segredo TAVILY_KEY)');
    const q = String(url.searchParams.get('q') ?? '').trim().slice(0, 400);
    if (!q) throw new Erro(400, 'falta a pesquisa (q)');
    const n = Math.min(10, Math.max(1, parseInt(url.searchParams.get('n'), 10) || 8));
    let r;
    try {
        r = await fetch('https://api.tavily.com/search', {
            method: 'POST', signal: AbortSignal.timeout(15000),
            headers: { 'content-type': 'application/json', authorization: `Bearer ${env.TAVILY_KEY}` },
            body: JSON.stringify({ query: q, max_results: n, search_depth: 'basic', topic: 'general' }),
        });
    } catch { throw new Erro(502, 'o Tavily não respondeu'); }
    if (!r.ok) throw new Erro(502, `o Tavily respondeu ${r.status}: ${(await r.text()).slice(0, 200)}`);
    const j = await r.json();
    return {
        fonte: 'tavily',
        resultados: (j.results || []).slice(0, n).map((x) => ({
            titulo: x.title || '', url: x.url || '', resumo: x.content || '', idade: x.published_date || '',
        })),
    };
}
