// A pesquisa na web da IA Livre (GET /pesquisa, proxy/src/pesquisa.js) com o fetch simulado.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../proxy/src/worker.js';

const ORIGIN = 'https://compras.example.workers.dev';
const TOKEN = 'segredo-da-pesquisa-' + 'x'.repeat(32);
let env, pedidos, resposta;
beforeEach(() => {
    env = { PESQUISA_TOKEN: TOKEN, TAVILY_KEY: 'tvly-teste' };
    pedidos = [];
    resposta = () => Response.json({ results: [
        { title: 'Um', url: 'https://um.example/', content: 'o primeiro', published_date: '2026-12-01' },
        { title: 'Dois', url: 'https://dois.example/', content: 'o segundo' },
    ] });
    globalThis.fetch = async (u, init = {}) => { pedidos.push({ url: String(u), init }); return resposta(); };
});
const pesquisa = (q, token = TOKEN) => worker.fetch(new Request(ORIGIN + '/pesquisa' + (q == null ? '' : '?q=' + encodeURIComponent(q) + '&n=2'),
    token ? { headers: { authorization: 'Bearer ' + token } } : {}), env, { waitUntil() {} });

test('sem o token, ou com outro, a pesquisa recusa e não vai à rede', async () => {
    assert.equal((await pesquisa('tempo', null)).status, 401);
    assert.equal((await pesquisa('tempo', 'outro')).status, 401);
    assert.equal((await pesquisa('tempo', TOKEN + 'x')).status, 401);
    assert.equal(pedidos.length, 0);
});

test('sem PESQUISA_TOKEN ou sem TAVILY_KEY no Worker a pesquisa fica desligada', async () => {
    env = { TAVILY_KEY: 'tvly-teste' };
    assert.equal((await pesquisa('tempo')).status, 503);
    env = { PESQUISA_TOKEN: TOKEN };
    assert.equal((await pesquisa('tempo')).status, 503);
    assert.equal(pedidos.length, 0);
});

test('sem o que procurar responde 400', async () => {
    assert.equal((await pesquisa(null)).status, 400);
    assert.equal((await pesquisa('  ')).status, 400);
});

test('pergunta ao Tavily com a chave e devolve os resultados limpos', async () => {
    const r = await pesquisa('notícias de hoje');
    assert.equal(r.status, 200);
    assert.deepEqual(await r.json(), { fonte: 'tavily', resultados: [
        { titulo: 'Um', url: 'https://um.example/', resumo: 'o primeiro', idade: '2026-12-01' },
        { titulo: 'Dois', url: 'https://dois.example/', resumo: 'o segundo', idade: '' },
    ] });
    assert.equal(pedidos.length, 1);
    assert.equal(pedidos[0].url, 'https://api.tavily.com/search');
    assert.equal(pedidos[0].init.headers.authorization, 'Bearer tvly-teste');
    assert.deepEqual(JSON.parse(pedidos[0].init.body), { query: 'notícias de hoje', max_results: 2, search_depth: 'basic', topic: 'general' });
});

test('um erro do Tavily volta como 502 com a razão', async () => {
    resposta = () => new Response('{"detail":{"error":"Unauthorized"}}', { status: 401 });
    const r = await pesquisa('tempo');
    assert.equal(r.status, 502);
    assert.match((await r.json()).erro, /Tavily respondeu 401/);
});
