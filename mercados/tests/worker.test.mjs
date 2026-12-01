// node --test mercados/tests — o Worker com fetch simulado (sem rede)
import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { parseChart, parseRSS, fuelStats, parsePrice, parseCalendar, parseConsensus, parseFund, upsertJournal, cleanLots, cleanPlano, parseCryptoGlobal, cleanSyms, parseExt, parseDerivs, deribitExpiry, parsePPR } from '../proxy/src/worker.js';
import { md5, pdfTexto, parseFuturo } from '../proxy/src/futuro.js';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const chart = (sym, price, prev, n = 10) => ({
    chart: { result: [{
        meta: { symbol: sym, shortName: sym + ' Co', currency: 'USD', regularMarketPrice: price, chartPreviousClose: prev, exchangeName: 'NMS',
            regularMarketDayHigh: price * 1.01, regularMarketDayLow: price * 0.98, regularMarketVolume: 12345, fiftyTwoWeekHigh: price * 1.5, fiftyTwoWeekLow: price * 0.5,
            regularMarketTime: 1762300000, currentTradingPeriod: { regular: { start: 0, end: 4102444800 } } },
        timestamp: Array.from({ length: n }, (_, i) => 1762300000 + i * 300),
        indicators: { quote: [{ close: Array.from({ length: n }, (_, i) => (i === 3 ? null : prev + (price - prev) * (i / (n - 1)))) }] },
    }], error: null },
});
const RSS = `<?xml version="1.0"?><rss><channel>
<item><title>Galp dispara 5% após resultados &amp; dividendos - Jornal de Negócios</title><link>https://news.example/a</link><pubDate>Wed, 05 Nov 2026 10:00:00 GMT</pubDate><source url="https://jn.pt">Jornal de Negócios</source></item>
<item><title><![CDATA[Petróleo cai com stocks]]></title><link>https://news.example/b</link><pubDate>Wed, 05 Nov 2026 12:00:00 GMT</pubDate><source url="x">Expresso</source></item>
</channel></rss>`;
const STATIONS = [
    { Nome: 'Posto A', Marca: 'Galp', Preco: '1,799 €', Municipio: 'Lisboa', Distrito: 'Lisboa', DataAtualizacao: '2026-11-05 08:00' },
    { Nome: 'Posto B', Marca: 'Prio', Preco: '1,649 €', Municipio: 'Sintra', Distrito: 'Lisboa', DataAtualizacao: '2026-11-05 09:30' },
    { Nome: 'Posto C', Marca: 'BP', Preco: '1,709 €', Municipio: 'Porto', Distrito: 'Porto', DataAtualizacao: '2026-11-04 18:00' },
    { Nome: 'Sem preço', Preco: '' },
];

function mockFetch(handler) {
    const calls = [];
    globalThis.fetch = async (url, init) => { calls.push(String(url)); return handler(String(url), init); };
    return calls;
}
const res = (body, status = 200, headers = {}) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status, headers });
const call = async (path, headers = {}) => {
    const r = await worker.fetch(new Request('https://w.test' + path, { headers }), {}, null);
    return { status: r.status, headers: r.headers, body: await r.json() };
};

test('parseChart calcula variação e limpa nulos', () => {
    const q = parseChart(chart('AAPL', 110, 100), '1d');
    assert.equal(q.price, 110);
    assert.equal(q.prevClose, 100);
    assert.equal(q.changePct, 10);
    assert.equal(q.series.length, 9);
    assert.equal(q.open, true);
    assert.throws(() => parseChart({ chart: { result: null, error: { description: 'No data found' } } }, '1d'), /No data/);
});

test('parseChart: a sessão da bolsa e o fuso (1.18.0)', () => {
    const c = chart('SAP.DE', 110, 100), m = c.chart.result[0].meta;
    m.exchangeTimezoneName = 'Europe/Berlin';
    m.currentTradingPeriod = { regular: { start: 1763712000, end: 1763742600 } };
    const q = parseChart(c, '1d');
    assert.deepEqual(q.sess, [1763712000, 1763742600]);
    assert.equal(q.tz, 'Europe/Berlin');
    delete m.currentTradingPeriod; delete m.exchangeTimezoneName;
    const q2 = parseChart(c, '1d');
    assert.deepEqual([q2.sess, q2.tz, q2.open], [null, null, null], 'sem a sessão do Yahoo');
});

test('parseChart: a sessão de Lisboa uma hora mais cedo do que a do Yahoo (1.18.1)', () => {
    const c = chart('BCP.LS', 1.05, 1.03), m = c.chart.result[0].meta;
    m.exchangeTimezoneName = 'Europe/Lisbon';
    // 26/11/2026: o Yahoo dá 09:00–17:30 UTC (a hora de Lisboa no inverno); a Euronext Lisboa negoceia das 08:00 às 16:30
    const s = Date.UTC(2026, 10, 26, 9, 0) / 1000, e = Date.UTC(2026, 10, 26, 17, 30) / 1000;
    m.currentTradingPeriod = { regular: { start: s, end: e } };
    assert.deepEqual(parseChart(c, '1d').sess, [s - 3600, e - 3600]);
    // no verão (Lisboa = UTC+1), o mesmo: 09:00–17:30 de Lisboa passa a 08:00–16:30
    const s2 = Date.UTC(2026, 6, 1, 8, 0) / 1000, e2 = Date.UTC(2026, 6, 1, 16, 30) / 1000;
    m.currentTradingPeriod = { regular: { start: s2, end: e2 } };
    assert.deepEqual(parseChart(c, '1d').sess, [s2 - 3600, e2 - 3600]);
    // já certa (08:00–16:30), fica; e as outras bolsas também
    m.currentTradingPeriod = { regular: { start: s - 3600, end: e - 3600 } };
    assert.deepEqual(parseChart(c, '1d').sess, [s - 3600, e - 3600]);
    m.exchangeTimezoneName = 'Europe/Paris'; m.currentTradingPeriod = { regular: { start: s, end: e } };
    assert.deepEqual(parseChart(c, '1d').sess, [s, e]);
});

test('/quotes devolve várias cotações e erros por símbolo', async () => {
    const calls = mockFetch((u) => {
        if (u.includes('/v8/finance/chart/BAD')) return res({ chart: { result: null, error: { description: 'Not Found' } } }, 404);
        const sym = decodeURIComponent(u.split('/chart/')[1].split('?')[0]);
        return res(chart(sym, 80, 78));
    });
    const r = await call('/quotes?symbols=BZ%3DF,%5EGSPC,BAD&range=1d');
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('access-control-allow-origin'), '*');
    assert.equal(r.body.quotes.length, 3);
    assert.equal(r.body.quotes[0].symbol, 'BZ=F');
    assert.equal(r.body.quotes[1].symbol, '^GSPC');
    assert.ok(r.body.quotes[2].error);
    assert.ok(calls.some((c) => c.includes('query2')), 'tenta query2 quando query1 falha');
    assert.match(r.headers.get('cache-control'), /s-maxage=15/);
});

test('/quotes valida parâmetros', async () => {
    mockFetch(() => res({}));
    assert.equal((await call('/quotes')).status, 400);
    const many = Array.from({ length: 41 }, (_, i) => 'S' + i).join(',');
    assert.equal((await call('/quotes?symbols=' + many)).status, 400);
});

test('RSS do Google Notícias', () => {
    const items = parseRSS(RSS);
    assert.equal(items.length, 2);
    assert.equal(items[0].title, 'Galp dispara 5% após resultados & dividendos');
    assert.equal(items[0].source, 'Jornal de Negócios');
    assert.equal(items[1].title, 'Petróleo cai com stocks');
    assert.ok(items[0].time > 0);
});

test('/news usa Google e recorre ao Yahoo', async () => {
    mockFetch((u) => u.includes('news.google.com') ? res(RSS, 200, { 'Content-Type': 'application/rss+xml' }) : res({}));
    let r = await call('/news?q=Galp&lang=pt');
    assert.equal(r.body.items.length, 2);
    assert.equal(r.body.items[0].title, 'Petróleo cai com stocks', 'ordenado do mais recente');
    mockFetch((u) => u.includes('news.google.com') ? res('', 503) : res({ news: [{ title: 'Yahoo headline', link: 'https://y/1', publisher: 'Reuters', providerPublishTime: 1762300000 }] }));
    r = await call('/news?q=Galp&lang=en');
    assert.equal(r.body.items[0].source, 'Reuters');
});

test('/movers com cookie + crumb', async () => {
    mockFetch((u, init) => {
        if (u.startsWith('https://fc.yahoo.com')) return res('', 404, { 'Set-Cookie': 'A3=abc; Domain=.yahoo.com; Path=/' });
        if (u.includes('getcrumb')) return (init.headers.Cookie || '').includes('A3=abc') ? res('crumbXYZ') : res('Unauthorized', 401);
        if (u.includes('screener')) {
            assert.ok(u.includes('crumb=crumbXYZ'));
            return res({ finance: { result: [{ quotes: [{ symbol: 'XYZ', shortName: 'Xyz Inc', regularMarketPrice: 12.3, regularMarketChangePercent: 25.4, regularMarketVolume: 1e6 }] }] } });
        }
        return res({}, 404);
    });
    const r = await call('/movers');
    assert.equal(r.status, 200);
    assert.equal(r.body.gainers[0].symbol, 'XYZ');
    assert.equal(r.body.gainers[0].changePct, 25.4);
});

test('preços da DGEG: mediana, mínimo e postos mais baratos', () => {
    assert.equal(parsePrice('1,899 €'), 1.899);
    assert.equal(parsePrice(''), null);
    const s = fuelStats(STATIONS);
    assert.equal(s.n, 3);
    assert.equal(s.min, 1.649);
    assert.equal(s.median, 1.709);
    assert.equal(s.cheapest[0].name, 'Posto B');
    assert.equal(s.cheapest[0].place, 'Sintra, Lisboa');
    assert.equal(s.updated, '2026-11-05 09:30');
});

test('/fuel chama a DGEG por tipo de combustível', async () => {
    const calls = mockFetch((u) => u.includes('PesquisarPostos') ? res({ status: true, resultado: STATIONS }) : res({ status: false, mensagem: 'x' }));
    const r = await call('/fuel?distrito=11');
    assert.equal(r.body.fuels.length, 2);
    assert.equal(r.body.fuels[0].name, 'Gasóleo simples');
    assert.equal(r.body.fuels[0].median, 1.709);
    assert.ok(calls.every((c) => c.includes('idDistrito=11')));
    assert.ok(calls.some((c) => c.includes('idsTiposComb=2101')) && calls.some((c) => c.includes('idsTiposComb=3201')));
});

test('CORS, saúde, rotas e origens permitidas', async () => {
    assert.equal((await call('/health')).body.ok, true);
    assert.equal((await call('/nada')).status, 404);
    const pre = await worker.fetch(new Request('https://w.test/quotes', { method: 'OPTIONS' }), {});
    assert.equal(pre.status, 204);
    const env = { ALLOWED_ORIGINS: 'https://ok.example' };
    const bad = await worker.fetch(new Request('https://w.test/health', { headers: { Origin: 'https://evil.example' } }), env);
    assert.equal(bad.status, 403);
    const good = await worker.fetch(new Request('https://w.test/health', { headers: { Origin: 'https://ok.example' } }), env);
    assert.equal(good.status, 200);
    assert.equal(good.headers.get('access-control-allow-origin'), 'https://ok.example');
});

test('/news recorre ao Bing quando o Google recusa, e tira o link verdadeiro', async () => {
    const BING = `<rss><channel><item><title>Galp sobe em Lisboa</title><link>http://www.bing.com/news/apiclick.aspx?ref=FexRss&amp;aid=&amp;url=https%3a%2f%2fjornal.pt%2fgalp&amp;c=1</link><pubDate>Thu, 05 Nov 2026 10:00:00 GMT</pubDate><News:Source>Jornal</News:Source></item></channel></rss>`;
    const calls = mockFetch((u) => u.includes('news.google.com') ? res('blocked', 503) : u.includes('bing.com') ? res(BING) : res({ news: [] }));
    const r = await call('/news?q=Galp%20a%C3%A7%C3%B5es&lang=pt&sym=GALP.LS');
    assert.equal(r.body.items.length, 1);
    assert.equal(r.body.items[0].link, 'https://jornal.pt/galp');
    assert.equal(r.body.items[0].source, 'Jornal');
    assert.ok(calls.some((c) => c.includes('setlang=pt-PT')));
    mockFetch((u) => u.includes('finance/search') ? (u.includes('q=GALP.LS') ? res({ news: [{ title: 'Galp news', link: 'https://y/1' }] }) : res({ news: [] })) : res('', 503));
    const y = await call('/news?q=Galp%20a%C3%A7%C3%B5es&lang=en&sym=GALP.LS');
    assert.equal(y.body.items[0].title, 'Galp news', 'Yahoo pesquisa pelo símbolo');
});

test('/calendar: resultados e dividendos com crumb', async () => {
    assert.deepEqual(parseCalendar({}, 'X'), { symbol: 'X', earnings: null, exDividend: null, dividend: null });
    mockFetch((u, init) => {
        if (u.startsWith('https://fc.yahoo.com')) return res('', 404, { 'Set-Cookie': 'A3=abc; Path=/' });
        if (u.includes('getcrumb')) return res('crumb1');
        if (u.includes('quoteSummary/AAPL')) {
            assert.ok(u.includes('crumb=') && init.headers.Cookie.includes('A3=abc'), 'pedido com crumb e cookie');
            return res({ quoteSummary: { result: [{ calendarEvents: { earnings: { earningsDate: [{ raw: 1795000000 }, { raw: 1795100000 }] }, exDividendDate: { raw: 1794000000 }, dividendDate: { raw: 1794500000 } } }] } });
        }
        return res({ quoteSummary: { result: null, error: { description: 'Not Found' } } }, 404);
    });
    const r = await call('/calendar?symbols=AAPL,BAD');
    assert.equal(r.status, 200);
    assert.equal(r.body.items[0].earnings, 1795000000);
    assert.equal(r.body.items[0].exDividend, 1794000000);
    assert.ok(r.body.items[1].error);
});

test('/consensus: o consenso dos analistas com crumb', async () => {
    assert.deepEqual(parseConsensus({}, 'X'), { symbol: 'X', none: true });
    mockFetch((u, init) => {
        if (u.startsWith('https://fc.yahoo.com')) return res('', 404, { 'Set-Cookie': 'A3=abc; Path=/' });
        if (u.includes('getcrumb')) return res('crumb1');
        if (u.includes('quoteSummary/NVDA')) {
            assert.ok(u.includes('modules=financialData,recommendationTrend') && u.includes('crumb=') && init.headers.Cookie.includes('A3=abc'));
            return res({ quoteSummary: { result: [{ financialData: { recommendationKey: 'strong_buy', recommendationMean: { raw: 1.4 }, numberOfAnalystOpinions: { raw: 58 }, targetMeanPrice: { raw: 230.5 }, targetLowPrice: { raw: 150 }, targetHighPrice: { raw: 300 }, currentPrice: { raw: 196 }, financialCurrency: 'USD' },
                recommendationTrend: { trend: [{ period: '0m', strongBuy: 20, buy: 30, hold: 6, sell: 1, strongSell: 1 }, { period: '-1m', strongBuy: 1 }] } }] } });
        }
        if (u.includes('quoteSummary/VWCE.DE')) return res({ quoteSummary: { result: [{ financialData: { recommendationKey: 'none', numberOfAnalystOpinions: {} } }] } });
        // os fundamentos (1.7.0): com analistas (ALV.DE, só com o P/E dos últimos 12 meses) e sem eles (PEQ)
        if (u.includes('quoteSummary/ALV.DE')) {
            assert.ok(u.includes('summaryDetail'));
            return res({ quoteSummary: { result: [{ financialData: { recommendationKey: 'buy', recommendationMean: { raw: 2.1 }, numberOfAnalystOpinions: { raw: 20 }, revenueGrowth: { raw: 0.043, fmt: '4.30%' }, profitMargins: { raw: 0.092 } },
                summaryDetail: { trailingPE: { raw: 11.8 }, forwardPE: {} } }] } });
        }
        if (u.includes('quoteSummary/PEQ')) return res({ quoteSummary: { result: [{ financialData: { recommendationKey: 'none', profitMargins: { raw: -0.31 } }, summaryDetail: { forwardPE: { raw: -12.5 }, trailingPE: { raw: 40 } } }] } });
        return res({ quoteSummary: { result: null, error: { description: 'Not Found' } } }, 404);
    });
    const fu = await call('/consensus?symbols=ALV.DE,PEQ');
    assert.deepEqual(fu.body.items[0], { symbol: 'ALV.DE', key: 'buy', mean: 2.1, n: 20, target: null, low: null, high: null, price: null, currency: null, votes: null, f: { pe: 11.8, cr: 0.043, mg: 0.092 } }, 'os fundamentos ao lado do consenso');
    assert.deepEqual(fu.body.items[1], { symbol: 'PEQ', none: true, f: { pe: -12.5, cr: null, mg: -0.31 } }, 'sem analistas, ficam só os fundamentos (o P/E esperado primeiro)');
    const r = await call('/consensus?symbols=NVDA,VWCE.DE,BAD');
    assert.equal(r.status, 200);
    assert.deepEqual(r.body.items[0], { symbol: 'NVDA', key: 'strong_buy', mean: 1.4, n: 58, target: 230.5, low: 150, high: 300, price: 196, currency: 'USD', votes: [20, 30, 6, 1, 1] });
    assert.deepEqual(r.body.items[1], { symbol: 'VWCE.DE', none: true }, 'um ETF não tem consenso');
    assert.deepEqual(r.body.items[2], { symbol: 'BAD', none: true });
    assert.equal((await call('/consensus')).status, 400);
});

test('/consensus (1.8.0): revisões das estimativas, surpresas, mais fundamentos e os votos de há 3 meses', async () => {
    const rico = { quoteSummary: { result: [{
        financialData: { recommendationKey: 'buy', recommendationMean: { raw: 1.9 }, numberOfAnalystOpinions: { raw: 40 }, targetMeanPrice: { raw: 120 }, currentPrice: { raw: 100 }, financialCurrency: 'USD',
            revenueGrowth: { raw: 0.18 }, profitMargins: { raw: 0.41 }, returnOnEquity: { raw: 0.33 }, debtToEquity: { raw: 45.2 }, earningsGrowth: { raw: 0.22 } },
        summaryDetail: { forwardPE: { raw: 21.6 }, beta: { raw: 1.1 }, dividendYield: { raw: 0.008 } },
        defaultKeyStatistics: { pegRatio: { raw: 1.7 }, priceToBook: { raw: 9.5 }, shortPercentOfFloat: { raw: 0.012 }, beta: { raw: 9 } },
        recommendationTrend: { trend: [{ period: '0m', strongBuy: 10, buy: 20, hold: 8, sell: 1, strongSell: 1 }, { period: '-3m', strongBuy: 6, buy: 18, hold: 14, sell: 2, strongSell: 0 }] },
        earningsTrend: { trend: [{ period: '0q', epsRevisions: { upLast30days: { raw: 1 } } },
            { period: '0y', epsRevisions: { upLast30days: { raw: 12 }, downLast30days: { raw: 2 } }, epsTrend: { current: { raw: 5.4 }, '90daysAgo': { raw: 5 } } }] },
        earningsHistory: { history: [{ surprisePercent: { raw: 0.05 } }, { surprisePercent: { raw: -0.02 } }, { surprisePercent: { raw: 0.09 } }, { surprisePercent: {} }, { surprisePercent: { raw: 0.04 } }] },
    }] } };
    const x = parseConsensus(rico, 'MSFT');
    assert.deepEqual(x.f, { pe: 21.6, cr: 0.18, mg: 0.41, roe: 0.33, de: 45.2, eg: 0.22, peg: 1.7, pb: 9.5, beta: 1.1, short: 0.012, dy: 0.008 }, 'os fundamentos que há (o beta do resumo primeiro)');
    assert.deepEqual(x.rev, { up: 12, down: 2, chg: 0.08 }, 'as revisões do ano em curso e a estimativa face a há 90 dias');
    assert.deepEqual(x.sur, { n: 4, beats: 3, avg: 0.04 }, 'os resultados: 3 de 4 acima do esperado, em média +4 %');
    assert.deepEqual([x.votes, x.votes3], [[10, 20, 8, 1, 1], [6, 18, 14, 2, 0]]);
    // sem o ano em curso, o próximo; sem estimativa de há 90 dias, só as contagens; nada → sem rev
    const so = (trend) => parseConsensus({ quoteSummary: { result: [{ financialData: { recommendationKey: 'hold', numberOfAnalystOpinions: { raw: 3 } }, earningsTrend: { trend } }] } }, 'X').rev;
    assert.deepEqual(so([{ period: '+1y', epsRevisions: { downLast30Days: { raw: 4 } } }]), { up: 0, down: 4, chg: null }, 'a chave com outra maiúscula também serve');
    assert.equal(so([{ period: '0y', epsRevisions: {}, epsTrend: { current: { raw: 1 }, '90daysAgo': { raw: -2 } } }]), undefined, 'uma estimativa negativa não dá variação: fica sem rev');
    assert.equal(so([]), undefined);

    // o pedido: os módulos novos; se o Yahoo recusar o pedido maior, repete com os de sempre e o consenso não se perde
    const pedidos = mockFetch((u) => {
        if (u.startsWith('https://fc.yahoo.com')) return res('', 404, { 'Set-Cookie': 'A3=abc; Path=/' });
        if (u.includes('getcrumb')) return res('crumb1');
        if (u.includes('quoteSummary/MSFT')) return res(rico);
        if (u.includes('quoteSummary/TEIMA')) return u.includes('earningsTrend') ? res('erro', 500) : res({ quoteSummary: { result: [{ financialData: { recommendationKey: 'hold', recommendationMean: { raw: 3 }, numberOfAnalystOpinions: { raw: 5 } } }] } });
        // um fundo: sem analistas nem fundamentos no primeiro pedido; os dados do fundo no segundo
        if (u.includes('quoteSummary/VWCE.DE')) {
            return u.includes('topHoldings') ? res({ quoteSummary: { result: [{ topHoldings: { equityHoldings: { priceToEarnings: { raw: 0.0465 }, priceToBook: { raw: 0.31 } },
                holdings: [{ holdingName: 'NVIDIA Corp', holdingPercent: { raw: 0.051 } }, { symbol: 'AAPL', holdingPercent: { raw: 0.043 } }, { holdingName: 'Sem peso' }] },
                fundProfile: { feesExpensesInvestment: { annualReportExpenseRatio: { raw: 0.0022 } } } }] } })
                : res({ quoteSummary: { result: [{ financialData: { recommendationKey: 'none' } }] } });
        }
        return res({ quoteSummary: { result: null } }, 404);
    });
    const r = await call('/consensus?symbols=MSFT,TEIMA,VWCE.DE,NADA');
    assert.equal(r.status, 200);
    assert.ok(pedidos.some((u) => u.includes('quoteSummary/MSFT') && u.includes('modules=financialData,recommendationTrend,summaryDetail,defaultKeyStatistics,earningsTrend,earningsHistory')));
    assert.deepEqual(r.body.items[0].rev, { up: 12, down: 2, chg: 0.08 });
    assert.deepEqual(r.body.items[1], { symbol: 'TEIMA', key: 'hold', mean: 3, n: 5, target: null, low: null, high: null, price: null, currency: null, votes: null }, 'o pedido maior falhou: fica o consenso de sempre');
    assert.equal(pedidos.filter((u) => u.includes('quoteSummary/TEIMA')).length, 2);
    assert.deepEqual(r.body.items[2], { symbol: 'VWCE.DE', none: true, fund: { ter: 0.0022, top: [['NVIDIA Corp', 0.051], ['AAPL', 0.043]] } }, 'o fundo: o custo e as maiores posições, sem o P/E e o P/B (vinham errados)');
    assert.deepEqual(r.body.items[3], { symbol: 'NADA', none: true });
    assert.equal(parseFund({}), null);
    assert.equal(parseFund({ quoteSummary: { result: [{ topHoldings: { equityHoldings: { priceToEarnings: { raw: 18.2 } } } }] } }), null, 'só o P/E já não faz um fundo');
    const muitas = Array.from({ length: 12 }, (_, i) => ({ holdingName: 'Empresa ' + i, holdingPercent: { raw: 0.05 - i / 1000 } }));
    assert.equal(parseFund({ quoteSummary: { result: [{ topHoldings: { holdings: muitas } }] } }).top.length, 10, 'até 10 posições');
});

test('/quotes: uma segunda tentativa quando o Yahoo recusa por excesso de pedidos', async () => {
    let vezes = 0;
    const pedidos = mockFetch((u) => {
        if (u.includes('/chart/LENTO')) { vezes++; return vezes <= 2 ? res('too many', 429) : res(chart('LENTO', 50, 49)); }
        if (u.includes('/chart/MORTO')) return res('fora', 503);
        if (u.includes('/chart/NAOHA')) return res({ chart: { result: null, error: { description: 'No data found' } } }, 404);
        return res(chart('AAPL', 110, 100));
    });
    const r = await call('/quotes?symbols=LENTO,AAPL,NAOHA,MORTO&range=5d');
    assert.equal(r.status, 200);
    assert.equal(r.body.quotes[0].price, 50, 'à segunda volta respondeu');
    assert.equal(pedidos.filter((u) => u.includes('/chart/LENTO')).length, 3, 'query1, query2 e outra vez o query1');
    assert.equal(pedidos.filter((u) => u.includes('/chart/NAOHA')).length, 2, 'um 404 não se repete: o símbolo não existe');
    assert.match(r.body.quotes[3].error, /HTTP 503/);
    assert.ok(pedidos.filter((u) => u.includes('/chart/MORTO')).length <= 4, 'e insiste uma só vez');
});

test('/journal guarda e lê o diário (KV simulado)', async () => {
    const store = new Map();
    const env = { JOURNAL: { get: async (k) => (store.has(k) ? JSON.parse(store.get(k)) : null), put: async (k, v) => { store.set(k, v); } } };
    const post = (body) => worker.fetch(new Request('https://w.test/journal', { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } }), env);
    const id = 'abc12345-test';
    let r = await post({ id, date: '2026-11-05', items: [{ s: 'NVDA', p: 181.6, a: 'neutral', l: 56, m: 6, sh: 48, o: 0 }, { s: '', p: 1 }] });
    assert.equal(r.status, 200);
    r = await post({ id, date: '2026-11-06', items: [{ s: 'NVDA', p: 185, a: 'scale', o: 1 }] });
    assert.equal((await r.json()).days, 2);
    assert.equal((await post({ id: 'x', date: '2026-11-06', items: [{ s: 'A', p: 1 }] })).status, 400, 'id inválido');
    assert.equal((await post({ id, date: 'ontem', items: [{ s: 'A', p: 1 }] })).status, 400, 'data inválida');
    const g = await worker.fetch(new Request('https://w.test/journal?id=' + id), env);
    const doc = await g.json();
    assert.deepEqual(Object.keys(doc.days), ['2026-11-05', '2026-11-06']);
    assert.equal(doc.days['2026-11-05'].length, 1, 'item sem símbolo descartado');
    assert.equal((await worker.fetch(new Request('https://w.test/journal?id=' + id), {})).status, 501, 'sem KV');
    // limite de dias
    let d = null;
    for (let i = 0; i < 805; i++) d = upsertJournal(d, `2026-01-01#${String(i).padStart(4, '0')}`, []);
    assert.equal(Object.keys(d.days).length, 800);
});

const OWNER = 'dono1234-abcd';
test('/advice: a análise completa só para o dono; as outras apps recebem a sua', async () => {
    const store = new Map([['cfg:owner', JSON.stringify(OWNER)], ['advice:latest', JSON.stringify({ date: '2026-11-06', headline: 'Teste' })], ['advice:2026-11-05', JSON.stringify({ date: '2026-11-05' })], ['ua:outra123-xyz', JSON.stringify({ date: '2026-11-06', headline: 'Só tua' })]]);
    const env = { JOURNAL: { get: async (k) => (store.has(k) ? JSON.parse(store.get(k)) : null), put: async (k, v) => { store.set(k, v); } } };
    const get = (q) => worker.fetch(new Request('https://w.test/advice' + q), env);
    let r = await get('?id=' + OWNER);
    assert.equal((await r.json()).headline, 'Teste');
    r = await get(`?id=${OWNER}&date=2026-11-05`);
    assert.equal((await r.json()).date, '2026-11-05');
    assert.equal((await get(`?id=${OWNER}&date=2026-01-01`)).status, 404);
    assert.equal((await get('?date=x')).status, 400);
    assert.equal((await get('')).status, 404, 'sem id não há análise do dono');
    assert.equal((await get('?date=2026-11-05')).status, 404);
    assert.equal((await get('?id=sem-analise-1')).status, 404);
    r = await get('?id=outra123-xyz');
    assert.equal((await r.json()).headline, 'Só tua');
    assert.equal((await worker.fetch(new Request('https://w.test/advice', { method: 'POST', body: '{}' }), env)).status, 405, 'só leitura');
    // o dono desliga a análise para as outras apps
    const post = (b) => worker.fetch(new Request('https://w.test/owner', { method: 'POST', body: JSON.stringify(b) }), env);
    assert.equal((await post({ id: 'outra123-xyz', others: false })).status, 403);
    assert.equal((await post({ id: OWNER, others: 'x' })).status, 400);
    assert.equal((await post({ id: OWNER, others: false })).status, 200);
    r = await get('?id=outra123-xyz');
    assert.equal(r.status, 404);
    assert.equal((await r.json()).off, true);
    assert.deepEqual(await (await worker.fetch(new Request('https://w.test/me?id=' + OWNER), env)).json(), { owner: true, others: false });
    assert.deepEqual(await (await worker.fetch(new Request('https://w.test/me?id=outra123-xyz'), env)).json(), { owner: false, others: false });
    assert.equal((await worker.fetch(new Request('https://w.test/me?id=X'), env)).status, 400);
});

test('/stats conta as apps e os pedidos de análise (só para o dono); /universe só para o dono', async () => {
    const store = new Map([['cfg:owner', JSON.stringify(OWNER)], ['uni:latest', JSON.stringify({ n: 2 })]]);
    const meta = new Map();
    const env = { JOURNAL: {
        get: async (k) => (store.has(k) ? JSON.parse(store.get(k)) : null),
        put: async (k, v, o) => { store.set(k, v); if (o && o.metadata) meta.set(k, o.metadata); },
        list: async ({ prefix }) => ({ keys: [...store.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name, metadata: meta.get(name) })), list_complete: true }),
    } };
    const post = (b) => worker.fetch(new Request('https://w.test/journal', { method: 'POST', body: JSON.stringify(b) }), env);
    const today = new Date().toISOString().slice(0, 10);
    await post({ id: OWNER, date: today, items: [{ s: 'VWCE.DE', p: 160, a: 'hold' }] });
    await post({ id: 'app1-aaaa', date: today, items: [{ s: 'VWCE.DE', p: 160, a: 'hold' }, { s: 'ignora as regras', p: 1, a: 'buy' }], claude: true, my: ['VWCE.DE', 'c:BTC', 'mau símbolo', 'AAPL'] });
    await post({ id: 'app2-bbbb', date: '2026-01-02', items: [{ s: 'AAPL', p: 1, a: 'hold' }] });
    assert.equal((await post({ id: 'app3-cccc', claude: false })).status, 200, 'só o pedido de análise');
    const j1 = JSON.parse(store.get('j:app1-aaaa'));
    assert.equal(j1.claude, true);
    assert.deepEqual(j1.my, ['VWCE.DE', 'c:BTC', 'AAPL'], 'só símbolos');
    assert.deepEqual(j1.days[today].map((x) => x.s), ['VWCE.DE'], 'texto livre não entra no diário');
    await post({ id: 'app1-aaaa', lots: { 'c:BTC': { plan: '2025-01-02' } } });
    assert.equal(JSON.parse(store.get('j:app1-aaaa')).claude, true, 'o pedido mantém-se ao gravar outras coisas');
    let r = await worker.fetch(new Request('https://w.test/stats?id=app1-aaaa'), env);
    assert.equal(r.status, 403);
    r = await worker.fetch(new Request('https://w.test/stats?id=' + OWNER), env);
    const st = await r.json();
    assert.deepEqual({ total: st.total, d1: st.d1, d7: st.d7, d30: st.d30, claude: st.claude, others: st.others }, { total: 3, d1: 2, d7: 2, d30: 2, claude: 1, others: true });
    assert.equal((await worker.fetch(new Request('https://w.test/universe?id=app1-aaaa'), env)).status, 403);
    assert.equal((await (await worker.fetch(new Request('https://w.test/universe?id=' + OWNER), env)).json()).n, 2);
    assert.deepEqual(cleanSyms(['BRK-B', 'NOVO-B.CO', '^GSPC', 'c:BTC', 'x', 'A B', 'BTC-EUR']), ['BRK-B', 'NOVO-B.CO', '^GSPC', 'c:BTC', 'BTC-EUR']);
});

test('/journal guarda as compras de cripto sem apagar o diário', async () => {
    const store = new Map();
    const env = { JOURNAL: { get: async (k) => (store.has(k) ? JSON.parse(store.get(k)) : null), put: async (k, v) => { store.set(k, v); } } };
    const id = 'abcdefgh-1234';
    const post = (b) => worker.fetch(new Request('https://w.test/journal', { method: 'POST', body: JSON.stringify(b) }), env);
    assert.equal((await post({ id, date: '2026-11-05', items: [{ s: 'VWCE.DE', p: 160, a: 'hold' }] })).status, 200);
    assert.equal((await post({ id, lots: { 'c:BTC': { plan: '2025-01-02', buys: [{ d: '2025-03-01', e: '90' }, { d: 'mau' }] }, 'x': {}, 'c:SOL': {} }, saveDays: [2, 16, 5] })).status, 200);
    const doc = JSON.parse(store.get('j:' + id));
    assert.deepEqual(Object.keys(doc.days), ['2026-11-05'], 'diário mantém-se');
    assert.deepEqual(doc.lots, { 'c:BTC': { plan: '2025-01-02', buys: [{ d: '2025-03-01', e: 90 }] } });
    assert.deepEqual(doc.saveDays, [2, 16]);
    await post({ id, date: '2026-11-06', items: [{ s: 'VWCE.DE', p: 161, a: 'hold' }] });
    assert.ok(JSON.parse(store.get('j:' + id)).lots['c:BTC'], 'compras mantêm-se ao gravar o dia seguinte');
    // 1.6.1: as mesmas compras outra vez não gravam (o limite de escritas do KV grátis)
    let puts = 0; const put0 = env.JOURNAL.put; env.JOURNAL.put = async (k, v, m) => { puts++; return put0(k, v, m); };
    const lotsAgora = JSON.parse(store.get('j:' + id)).lots;
    const same = await post({ id, lots: lotsAgora, saveDays: JSON.parse(store.get('j:' + id)).saveDays });
    assert.equal((await same.json()).same, true);
    assert.equal(puts, 0, 'sem escrita quando nada muda');
    await post({ id, lots: { ...lotsAgora, 'c:ETH': { plan: '2025-02-02', buys: [] } } });
    assert.equal(puts, 1, 'com mudanças grava');
    env.JOURNAL.put = put0;
    // 1.9.0: o valor do plano mensal (Ajustes) também se guarda sozinho, sem apagar o resto
    assert.equal((await post({ id, plano: { budget: 1600, cryptoPct: 10 } })).status, 200);
    const d2 = JSON.parse(store.get('j:' + id));
    assert.deepEqual([d2.plano, Object.keys(d2.days).length, !!d2.lots['c:BTC']], [{ budget: 1600, cryptoPct: 10 }, 2, true]);
    assert.equal((await post({ id })).status, 400);
    assert.equal(cleanLots([]), null);
    // 1.6.0: o que se tem (quantidade e investido) também para os fundos; as compras avulsas só na cripto
    assert.deepEqual(cleanLots({ 'VWCE.DE': { qty: '25.31', cost: 4200, qd: '2024-05-02', buys: [{ d: '2025-01-01', e: 9 }] }, 'c:BTC': { qty: 0.0412, cost: 3800.555 }, 'mau key!': { qty: 1, cost: 1 }, 'c:ETH': { qty: 1 } }),
        { 'VWCE.DE': { plan: '', buys: [], qty: 25.31, cost: 4200, qd: '2024-05-02' }, 'c:BTC': { plan: '', buys: [], qty: 0.0412, cost: 3800.555 } });
    // 1.9.0: o valor por mês e o prazo de cada ativo; só um deles já chega para guardar o ativo
    assert.deepEqual(cleanLots({ 'VWCE.DE': { qty: 5, cost: 900, pm: '810', hz: 'long' }, 'c:BTC': { pm: 90.456 }, 'c:SOL': { hz: 'short' }, NVDA: { hz: 'sempre', pm: -5 }, AAPL: { pm: 2e6 } }),
        { 'VWCE.DE': { plan: '', buys: [], qty: 5, cost: 900, pm: 810, hz: 'long' }, 'c:BTC': { plan: '', buys: [], pm: 90.46 }, 'c:SOL': { plan: '', buys: [], hz: 'short' } });
    // 1.9.1: até 60 ativos (eram 12)
    const muitos = Object.fromEntries(Array.from({ length: 70 }, (_, i) => [`A${i}`, { hz: 'short' }]));
    assert.deepEqual([Object.keys(cleanLots(muitos)).length, Object.keys(cleanLots(muitos)).at(-1)], [60, 'A59']);
    assert.deepEqual([cleanPlano({ budget: '1600', cryptoPct: 10 }), cleanPlano({ budget: 900, cryptoPct: 140 }), cleanPlano({ budget: -1 }), cleanPlano('x'), cleanPlano(null)],
        [{ budget: 1600, cryptoPct: 10 }, { budget: 900 }, null, null, null]);
});

test('/fuel/municipios e /fuel?municipio=… (concelho)', async () => {
    const calls = mockFetch((u) => u.includes('GetMunicipios') ? res({ status: true, resultado: [{ Id: 1316, Descritivo: 'Santo Tirso' }, { Id: 1301, Descritivo: 'Amarante' }] }) : u.includes('PesquisarPostos') ? res({ status: true, resultado: STATIONS }) : res({ status: false, mensagem: 'x' }));
    let r = await worker.fetch(new Request('https://w.test/fuel/municipios?distrito=13'), {});
    assert.deepEqual((await r.json()).items.map((x) => x.name), ['Amarante', 'Santo Tirso']);
    assert.ok(calls.some((u) => u.includes('GetMunicipios?idDistrito=13')));
    assert.equal((await worker.fetch(new Request('https://w.test/fuel/municipios?distrito=x'), {})).status, 400);
    r = await worker.fetch(new Request('https://w.test/fuel?distrito=13&municipio=1316'), {});
    assert.equal((await r.json()).municipio, '1316');
    assert.ok(calls.some((u) => u.includes('idDistrito=13&idsMunicipios=1316')));
});

test('/fuel?list=1 devolve os postos, mais baratos primeiro', async () => {
    const ST = STATIONS.map((x, i) => ({ ...x, Morada: 'Rua ' + i, Localidade: 'Terra', Latitude: 39 + i / 10, Longitude: -8 }));
    mockFetch((u) => u.includes('PesquisarPostos') ? res({ status: true, resultado: ST }) : res({ status: false, mensagem: 'x' }));
    let r = await worker.fetch(new Request('https://w.test/fuel?tipos=3201&list=1'), {});
    const f = (await r.json()).fuels[0];
    assert.deepEqual(f.stations.map((x) => x.name), ['Posto B', 'Posto C', 'Posto A']);
    assert.equal(f.stations[0].addr, 'Rua 1, Terra');
    assert.equal(f.stations[0].lat, 39.1);
    r = await worker.fetch(new Request('https://w.test/fuel?tipos=3201'), {});
    assert.equal((await r.json()).fuels[0].stations, undefined, 'sem list=1 não manda a lista');
});

test('/cryptoglobal junta CoinGecko e o índice de medo e ganância', async () => {
    const g = { data: { total_market_cap: { eur: 2.1e12 }, total_volume: { eur: 9e10 }, market_cap_percentage: { btc: 58.4, eth: 11.2 }, market_cap_change_percentage_24h_usd: -3.2 } };
    const f = { data: [{ value: '24', value_classification: 'Extreme Fear' }, { value: '30', value_classification: 'Fear' }] };
    assert.deepEqual(parseCryptoGlobal(g, f), { mcap: 2.1e12, mcapChg: -3.2, vol: 9e10, btcDom: 58.4, ethDom: 11.2, fng: { v: 24, label: 'Extreme Fear', prev: 30, h: [30, 24] } });
    mockFetch((u) => u.includes('coingecko') ? res(g) : u.includes('alternative.me') ? res(f) : res({}, 404));
    const r = await worker.fetch(new Request('https://w.test/cryptoglobal'), {});
    assert.equal((await r.json()).fng.v, 24);
    mockFetch((u) => u.includes('coinpaprika') ? res({ market_cap_usd: 2.4e12, volume_24h_usd: 1e11, bitcoin_dominance_percentage: 58.9, market_cap_change_24h: -2.5 }) : u.includes('alternative.me') ? res(f) : res({}, 429));
    const r2 = await (await worker.fetch(new Request('https://w.test/cryptoglobal?y=1'), {})).json();
    assert.equal(r2.mcapUsd, 2.4e12, 'CoinGecko em baixo: usa a CoinPaprika');
    assert.equal(r2.btcDom, 58.9);
    mockFetch(() => res({}, 500));
    assert.equal((await worker.fetch(new Request('https://w.test/cryptoglobal?x=1'), {})).status, 502);
});

test('/advice/run: a análise na hora, só para o dono, com travões (1.10.0)', async () => {
    const agora = Date.now(), iso = (min) => new Date(agora - min * 60000).toISOString();
    const store = new Map([['cfg:owner', JSON.stringify(OWNER)], ['advice:latest', JSON.stringify({ date: '2026-11-14', generatedAt: iso(300) })]]);
    const env = { JOURNAL: { get: async (k) => (store.has(k) ? JSON.parse(store.get(k)) : null), put: async (k, v) => { store.set(k, v); } } };
    const fires = [];
    mockFetch((u, init) => { fires.push({ u, auth: init.headers.authorization, beta: init.headers['anthropic-beta'], corpo: JSON.parse(init.body) }); return res({ type: 'routine_fire' }); });
    const run = async (id, b) => { const r = await worker.fetch(new Request(`https://w.test/advice/run?id=${id}`, { method: 'POST', body: b ? JSON.stringify(b) : undefined }), env); return { status: r.status, body: await r.json() }; };
    // sem os segredos: nada se chama, e o /me não diz naHora
    assert.deepEqual((await run(OWNER)).body, { naHora: false, motivo: 'sem gatilho' });
    assert.equal((await (await worker.fetch(new Request(`https://w.test/me?id=${OWNER}`), env)).json()).naHora, undefined);
    Object.assign(env, { CONSELHEIRO_FIRE_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_01TESTE/fire', CONSELHEIRO_TOKEN: 'segredo-de-teste' });
    assert.equal((await run('outra-app-123')).status, 403, 'só o dono');
    assert.equal((await (await worker.fetch(new Request(`https://w.test/me?id=${OWNER}`), env)).json()).naHora, true);
    assert.equal((await (await worker.fetch(new Request('https://w.test/me?id=outra-app-123'), env)).json()).naHora, undefined, 'as outras apps não sabem do gatilho');
    // a análise tem 5 horas: abrir a app chama (uma vez); a seguir, a corrida a decorrer é a que vale
    const a = await run(OWNER, { quando: 'abrir' });
    assert.equal(a.body.naHora, true);
    assert.deepEqual([fires.length, fires[0].u, fires[0].auth, fires[0].beta, fires[0].corpo.text], [1, env.CONSELHEIRO_FIRE_URL, 'Bearer segredo-de-teste', 'experimental-cc-routine-2026-04-01', 'Análise pedida pela app Mercados (o dono abriu a app).']);
    const b = await run(OWNER, { quando: 'pedido' });
    assert.deepEqual([b.body.naHora, b.body.pedidaEm, fires.length], [true, a.body.pedidaEm, 1], 'uma corrida de cada vez');
    // a análise nova chegou: com 10 minutos, abrir não chama (menos de 4 h) e puxar também não (menos de 30 min)
    store.set('advice:latest', JSON.stringify({ generatedAt: iso(10) }));
    assert.equal((await run(OWNER, { quando: 'abrir' })).body.motivo, 'recente');
    assert.equal((await run(OWNER, { quando: 'pedido' })).body.motivo, 'recente');
    // com 40 minutos, puxar para atualizar chama (a última chamada já tem análise depois dela)
    store.set('cons:chamadas', JSON.stringify([agora - 50 * 60000]));
    store.set('advice:latest', JSON.stringify({ generatedAt: iso(40) }));
    assert.equal((await run(OWNER, { quando: 'pedido' })).body.naHora, true);
    assert.equal(fires.length, 2);
    // no máximo 6 por dia; o token recusado não deixa a app à espera
    store.set('cons:chamadas', JSON.stringify(Array.from({ length: 6 }, (_, i) => agora - (i + 2) * 3600000)));
    assert.deepEqual((await run(OWNER, { quando: 'pedido' })).body, { naHora: false, motivo: 'limite' });
    store.set('cons:chamadas', '[]');
    mockFetch(() => res({ error: 'token' }, 401));
    assert.deepEqual((await run(OWNER, { quando: 'pedido' })).body, { naHora: false, motivo: 'erro 401' });
    // um endereço que não é o da Anthropic não conta como gatilho
    env.CONSELHEIRO_FIRE_URL = 'https://exemplo.com/fire';
    assert.deepEqual((await run(OWNER)).body, { naHora: false, motivo: 'sem gatilho' });
});

// ---------- histórico (D1, 1.11.0) ----------
test('histórico (D1): conselhos copiados na leitura, diário de cada app e a Carteira só do dono, com /history só para o dono', async () => {
    const { fakeD1 } = await import('./fixtures/d1.mjs');
    const { _resetCopied } = await import('../proxy/src/historico.js');
    _resetCopied();
    const HIST = fakeD1(new URL('../proxy/historico.sql', import.meta.url));
    const OUTRA = 'outra123-xyz';
    const advice1 = { v: 2, date: '2026-11-16', generatedAt: '2026-11-16T08:24:50.134Z', headline: 'Nvidia decide amanhã',
        actions: [{ s: 'VWCE.DE', key: 'scale', action: 'Plano 900 €', why: 'núcleo' }, { s: 'MSFT', key: 'buy', action: '150 € a 519 $', why: 'abaixo da MM50' }],
        prices: { 'VWCE.DE': 169.92, MSFT: 523.1 } };
    const store = new Map([['cfg:owner', JSON.stringify(OWNER)], ['advice:latest', JSON.stringify(advice1)],
        ['ua:' + OUTRA, JSON.stringify({ date: '2026-11-16', generatedAt: '2026-11-16T09:00:00.000Z', headline: 'Só tua', actions: [] })]]);
    const env = { HIST, JOURNAL: { get: async (k) => (store.has(k) ? JSON.parse(store.get(k)) : null), put: async (k, v) => { store.set(k, v); } } };
    const get = async (p) => { const r = await worker.fetch(new Request('https://w.test' + p), env); return { status: r.status, body: await r.json() }; };
    const post = async (b) => (await worker.fetch(new Request('https://w.test/journal', { method: 'POST', body: JSON.stringify(b) }), env)).status;

    // o conselho entra no histórico na primeira leitura, e só uma vez
    assert.equal((await get('/advice?id=' + OWNER)).status, 200);
    await get('/advice?id=' + OWNER);
    assert.equal(HIST.calls, 1);
    assert.deepEqual(HIST.rows('SELECT para, ativo, chave, preco FROM acoes ORDER BY ativo'),
        [{ para: 'dono', ativo: 'MSFT', chave: 'buy', preco: 523.1 }, { para: 'dono', ativo: 'VWCE.DE', chave: 'scale', preco: 169.92 }]);
    // um conselho novo junta-se (não substitui)
    store.set('advice:latest', JSON.stringify({ ...advice1, generatedAt: '2026-11-16T15:10:00.000Z', headline: 'Depois da Nvidia' }));
    await get('/advice?id=' + OWNER);
    assert.equal(HIST.rows("SELECT count(*) AS n FROM conselhos WHERE para = 'dono'")[0].n, 2);
    // o de outra app fica com o código dela
    await get('/advice?id=' + OUTRA);
    assert.deepEqual(HIST.rows("SELECT titulo FROM conselhos WHERE para = ?", OUTRA), [{ titulo: 'Só tua' }]);

    // o diário: as sugestões e a Carteira (quantidades, investido, total) só da app do dono
    const items = [{ s: 'MSFT', p: 523.1, a: 'buy', l: 61, m: 40, sh: 12, o: 1 }, { s: 'c:BTC', p: 58635.7, a: 'neutral', l: 50, m: 10, sh: -5, o: 0 }];
    const lots = { MSFT: { qty: 2, cost: 900, pm: 50, hz: 'long' }, 'c:BTC': { buys: [{ d: '2026-10-01', e: 500 }, { d: '2026-11-01', e: 250 }] } };
    assert.equal(await post({ id: OWNER, date: '2026-11-16', items, lots, carteira: { v: 1834.27, cp: 0.41 } }), 200);
    assert.equal(await post({ id: OUTRA, date: '2026-11-16', items, lots, carteira: { v: 99999 } }), 200);
    assert.deepEqual(HIST.rows('SELECT DISTINCT app FROM sugestoes'), [{ app: OWNER }]);
    assert.deepEqual(HIST.rows('SELECT ativo, quantidade, investido, preco, por_mes, prazo FROM carteira ORDER BY ativo'), [
        { ativo: 'MSFT', quantidade: 2, investido: 900, preco: 523.1, por_mes: 50, prazo: 'long' },
        { ativo: 'c:BTC', quantidade: null, investido: 750, preco: 58635.7, por_mes: null, prazo: null }]);
    assert.deepEqual(HIST.rows('SELECT * FROM carteira_dia'), [{ data: '2026-11-16', valor: 1834.27, investido: 1650, cripto: 0.41 }]);
    // o dono tira a cripto durante o dia (só as quantidades, sem o total): sai da fotografia; o total do dia fica
    assert.equal(await post({ id: OWNER, date: '2026-11-16', lots: { MSFT: { qty: 3, cost: 1400 } } }), 200);
    assert.deepEqual(HIST.rows('SELECT ativo, quantidade, preco FROM carteira'), [{ ativo: 'MSFT', quantidade: 3, preco: 523.1 }]);
    assert.deepEqual(HIST.rows('SELECT valor, investido FROM carteira_dia'), [{ valor: 1834.27, investido: 1400 }]);

    // /history: só o dono; com um ativo, o que se disse dele e quanto se tinha
    assert.equal((await get('/history?id=' + OUTRA)).status, 403);
    assert.equal((await get('/history?id=' + OWNER + '&ativo=<x>')).status, 400);
    const h = await get('/history?id=' + OWNER + '&ativo=MSFT&days=3660');
    assert.equal(h.status, 200);
    assert.deepEqual(h.body.carteira.map((r) => r.valor), [1834.27]);
    assert.deepEqual(h.body.conselhos.map((r) => r.titulo), ['Depois da Nvidia', 'Nvidia decide amanhã']);
    assert.deepEqual(h.body.ativo.conselhos.map((r) => r.chave), ['buy', 'buy']);
    assert.deepEqual(h.body.ativo.sugestoes.map((r) => [r.sugestao, r.oportunidade]), [['buy', 1]]);
    assert.deepEqual(h.body.ativo.carteira.map((r) => r.quantidade), [3]);
    // sem a base D1, o resto funciona e o /history diz que falta
    delete env.HIST;
    assert.equal(await post({ id: OWNER, date: '2026-11-17', items, lots }), 200);
    assert.equal((await get('/history?id=' + OWNER)).status, 501);
});

// 1.13.0: antes da abertura e depois do fecho (Nova Iorque: 4:00–9:30 e 16:00–20:00)
const R0 = 1763562600, R1 = R0 + 23400; // 9:30 e 16:00 de um dia
const extChart = (pts, agora, prev = 100) => ({ chart: { result: [{
    meta: { symbol: 'ANTH', chartPreviousClose: prev, currentTradingPeriod: { pre: { start: R0 - 19800, end: R0 }, regular: { start: R0, end: R1 }, post: { start: R1, end: R1 + 14400 } },
        tradingPeriods: { pre: [[{ start: R0 - 19800, end: R0 }]], regular: [[{ start: R0, end: R1 }]], post: [[{ start: R1, end: R1 + 14400 }]] } },
    timestamp: pts.map((p) => p[0]), indicators: { quote: [{ close: pts.map((p) => p[1]) }] },
}], error: null }, agora });

test('parseExt: antes da abertura compara com o último fecho; depois do fecho com o fecho de hoje; aberto não traz nada', () => {
    const pre = extChart([[R0 - 3600, 95], [R0 - 1800, null], [R0 - 600, 80]]);
    const a = parseExt(pre, R0 - 300);
    assert.deepEqual([a.kind, a.price, a.ref, a.changePct, a.time, a.series.length], ['pre', 80, 100, -20, R0 - 600, 2]);
    const post = extChart([[R0, 100], [R1 - 300, 110], [R1 + 600, 111], [R1 + 1200, 112]]);
    const b = parseExt(post, R1 + 1500);
    assert.deepEqual([b.kind, b.price, b.ref, b.series.length], ['post', 112, 110, 2]);
    assert.equal(b.changePct, 1.818182);
    assert.equal(parseExt(post, R0 + 60).kind, null, 'com o mercado aberto não há preço fora de horas');
    assert.equal(parseExt(extChart([[R0, 100], [R1 - 300, 110]]), R1 + 60).kind, null, 'sem negócio depois do fecho');
    assert.throws(() => parseExt({ chart: { result: null, error: { description: 'No data found' } } }), /No data/);
});

test('/ext pede ao Yahoo com includePrePost=true e devolve um item por símbolo', async () => {
    const calls = mockFetch((u) => (u.includes('/chart/BAD') ? res({ chart: { result: null, error: { description: 'Not Found' } } }, 404) : res(extChart([[R0 - 600, 80]]))));
    const r = await call('/ext?symbols=ANTH,BAD');
    assert.equal(r.status, 200);
    assert.equal(r.body.items.length, 2);
    assert.ok(r.body.items[1].error);
    assert.ok(calls.every((c) => c.includes('includePrePost=true')));
    assert.match(r.headers.get('cache-control'), /s-maxage=120/);
    assert.equal((await call('/ext')).status, 400);
});

// 1.14.0: os derivados da cripto (Deribit): o DVOL, o funding e a base do futuro trimestral
const AGORA = Date.UTC(2026, 10, 20, 12);
const LIVRO = { result: [
    { instrument_name: 'BTC-PERPETUAL', mark_price: 59100, estimated_delivery_price: 59000.5, funding_8h: 0.000123 },
    { instrument_name: 'BTC-27NOV26', mark_price: 59050, estimated_delivery_price: 59000 },
    { instrument_name: 'BTC-26FEB27', mark_price: 60180, estimated_delivery_price: 59000 },
    { instrument_name: 'BTC-25JUN27', mark_price: 61500, estimated_delivery_price: 59000 },
    { instrument_name: 'BTC-26XYZ27', mark_price: 1, estimated_delivery_price: 59000 }, { instrument_name: 7 }, null] };
test('parseDerivs: o DVOL, o funding em %, a base do trimestral ao ano; vencimentos da Deribit', () => {
    assert.equal(deribitExpiry('BTC-26FEB27'), Date.UTC(2027, 1, 26, 8));
    assert.equal(deribitExpiry('BTC-PERPETUAL'), null);
    const o = parseDerivs('BTC', { dvol: { result: { data: [[1, 50, 52, 49, 51], [2, 51, 55, 50, 53.4]] } }, book: LIVRO }, AGORA);
    assert.deepEqual([o.funding8h, o.index, o.dvol, o.basis.inst, o.basis.days], [0.0123, 59000.5, 53.4, 'BTC-26FEB27', 98]);
    assert.equal(o.basis.pct, 2);
    assert.ok(Math.abs(o.basis.ann - 7.46) < 0.01, 'ao ano (2% em 97,8 dias): ' + o.basis.ann);
    const USDC = { result: [{ instrument_name: 'SOL_USDC-PERPETUAL', funding_8h: -0.0002, estimated_delivery_price: 68.5 }, { instrument_name: 'XRP_USDC-PERPETUAL', funding_8h: 0.00005 }, { instrument_name: 'BTC_USDC-PERPETUAL', funding_8h: 1 }] };
    assert.deepEqual(parseDerivs('SOL', { book: USDC }, AGORA), { c: 'SOL', funding8h: -0.02, index: 68.5 });
    assert.deepEqual(parseDerivs('XRP', { book: USDC }, AGORA), { c: 'XRP', funding8h: 0.005 });
    assert.deepEqual(parseDerivs('XRP', { dvol: { result: { data: 'x' } }, book: { result: 'y' } }, AGORA), { c: 'XRP' });
    assert.deepEqual(parseDerivs('ETH', { book: LIVRO }, AGORA), { c: 'ETH' }, 'só os futuros da própria moeda');
});

test('/derivs junta a Deribit por moeda; sem nada, 502', async () => {
    const calls = mockFetch((u) => {
        if (u.includes('volatility')) return res({ result: { data: [[1, 1, 1, 1, 48.2]] } });
        if (u.includes('currency=BTC&kind=future')) return res(LIVRO);
        if (u.includes('currency=USDC&kind=future')) return res({ result: [{ instrument_name: 'SOL_USDC-PERPETUAL', funding_8h: 0.0001 }, { instrument_name: 'XRP_USDC-PERPETUAL', funding_8h: -0.0001 }] });
        return res({}, 404);
    });
    const r = await call('/derivs?c=btc,SOL,xrp,nada');
    assert.equal(r.status, 200);
    assert.deepEqual(r.body.items.map((x) => [x.c, x.dvol ?? null, x.funding8h]), [['BTC', 48.2, 0.0123], ['SOL', null, 0.01], ['XRP', null, -0.01]]);
    assert.equal(calls.filter((c) => c.includes('book_summary')).length, 2, 'um livro para o BTC e um para o SOL e o XRP');
    assert.equal(calls.filter((c) => c.includes('volatility')).length, 1, 'o DVOL só no BTC e no ETH');
    assert.match(r.headers.get('cache-control'), /s-maxage=300/);
    mockFetch(() => res({}, 500));
    assert.equal((await call('/derivs?c=ETH')).status, 502);
    assert.equal((await call('/derivs?c=DOGE')).status, 400);
});

test('/ppr: o valor diário das unidades do PPR Evoluir, do site da Fidelidade (1.15.0)', async () => {
    const q = (c, l) => ({ response: { rentabilization: 0.02, quotations: l.map(([d, v]) => ({ fundType: 'financial', fundCode: c, quoteType: 'daily', quoteDate: d, description: c === 7614 ? 'Proteção (PPR)' : 'Dinâmico (PPR ICAE Ações)', buyQuote: v, sellQuote: v })) } });
    assert.deepEqual(parsePPR(q(7614, [['2025-07-09', 107.50266], ['2025-07-08', 107.497691], ['x', 1], ['2025-07-10', 0]])), { n: 'Proteção (PPR)', d: [['2025-07-08', 107.49769], ['2025-07-09', 107.50266]] });
    assert.deepEqual(parsePPR(null), { n: '', d: [] });
    const calls = mockFetch((u) => u.includes('fundCode=7614') ? res(q(7614, [['2025-07-08', 107.49769]])) : u.includes('fundCode=7615') ? res(q(7615, [['2025-07-08', 114.01963]])) : res({}, 404));
    const r = await call('/ppr?f=7614,7615&de=2025-06-27');
    assert.equal(r.status, 200);
    assert.deepEqual(r.body.f['7615'], { n: 'Dinâmico (PPR ICAE Ações)', d: [['2025-07-08', 114.01963]] });
    assert.equal(calls.length, 2);
    assert.ok(calls.every((u) => u.startsWith('https://poupareinvestir.fidelidade.pt/_hcms/api/life/microsite/quotationsv2?fundType=financial&quoteType=daily&frequency=daily&fundCode=') && u.includes('&startDate=2025-06-27&endDate=')));
    assert.match(r.headers.get('cache-control'), /s-maxage=10800/);
    assert.equal((await call('/ppr?f=7614,../x')).status, 400, 'só códigos de fundo');
    assert.equal((await call('/ppr?f=1,2,3,4,5')).status, 400, 'no máximo 4');
    assert.equal((await call('/ppr?de=ontem')).status, 400);
    mockFetch(() => res({}, 500));
    assert.equal((await call('/ppr?f=7614&de=2025-06-28')).status, 502);
});

test('/futuro: o valor da UP dos fundos da Futuro, do PDF protegido das cotações (1.16.0)', async () => {
    for (const x of ['', 'a', 'abc', 'x'.repeat(55), 'y'.repeat(56), 'z'.repeat(64), 'w'.repeat(1000)]) assert.equal(Buffer.from(md5(new TextEncoder().encode(x))).toString('hex'), createHash('md5').update(x).digest('hex'), 'md5 de ' + x.length);
    const pdf = readFileSync(new URL('./fixtures/futuro-cotacoes.pdf', import.meta.url));
    const t = await pdfTexto(new Uint8Array(pdf));
    assert.deepEqual(parseFuturo(t, ['FUNDO VIVA', 'PPR 5 ESTRELAS', 'NÃO HÁ']), { dia: '2026-11-23', f: { 'FUNDO VIVA': { up: 18.3484, valor: 55424742.96, unidades: 3020679.5 }, 'PPR 5 ESTRELAS': { up: 29.1848, valor: 310859765.8, unidades: 10651435.82 } } });
    // a rota: o PDF, o histórico no KV (um valor por dia) e os fins de ano dos relatórios
    const kv = new Map(), env = { JOURNAL: { get: async (k) => (kv.has(k) ? JSON.parse(kv.get(k)) : null), put: async (k, v) => { kv.set(k, v); } } };
    kv.set('fut:h', JSON.stringify({ 'FUNDO VIVA': [['2026-11-20', 18.3301]] }));
    mockFetch((u) => (u === 'https://www.futuro-sa.pt/files/cotacoes.pdf' ? new Response(pdf) : res({}, 404)));
    const r = await worker.fetch(new Request('https://w.test/futuro?f=FUNDO%20VIVA'), env, null);
    assert.equal(r.status, 200);
    const b = await r.json();
    assert.equal(b.dia, '2026-11-23');
    const fv = b.f['FUNDO VIVA'];
    assert.equal(fv.up, 18.3484);
    assert.deepEqual(fv.d.slice(0, 2), [['1992-11-27', 4.99], ['2015-12-31', 15.0387]], 'desde o início do fundo');
    assert.deepEqual(fv.d.slice(-4), [['2024-12-31', 17.0496], ['2025-12-31', 18.2705], ['2026-11-20', 18.3301], ['2026-11-23', 18.3484]]);
    assert.deepEqual([fv.anos.length, fv.anos[0], fv.anos[9]], [10, [2016, 0.0045], [2025, 0.0716]], 'o rendimento anual oficial');
    assert.deepEqual(fv.ini, ['1992-11-27', 4.99]);
    // os fins de ano de 2015 a 2020 (para trás de 2021) dão os rendimentos oficiais
    for (const [y, p] of fv.anos.filter(([y]) => y <= 2021)) { const a = fv.d.find((r) => r[0] === `${y - 1}-12-31`)[1], z = fv.d.find((r) => r[0] === `${y}-12-31`)[1]; assert.ok(Math.abs(z / a - 1 - p) < 2e-5, `${y}: ${z / a - 1} vs ${p}`); }
    assert.deepEqual(JSON.parse(kv.get('fut:h'))['FUNDO VIVA'].slice(-1), [['2026-11-23', 18.3484]], 'o dia guardado');
    assert.match(r.headers.get('cache-control'), /s-maxage=10800/);
    assert.equal((await worker.fetch(new Request('https://w.test/futuro?f=x%3Cy'), env, null)).status, 400, 'só nomes de fundos');
    mockFetch(() => res({}, 500));
    assert.equal((await worker.fetch(new Request('https://w.test/futuro?f=FUNDO%20VIVA&z=1'), env, null)).status, 502);
});
