"""As ferramentas da IA Livre para a atualidade: noticias, pesquisa, Wikipedia, leitura de paginas e cotacoes da bolsa.
So fontes publicas e sem conta: os RSS dos jornais e do Google Noticias, a Wikipedia e o Yahoo Finance. A pesquisa na
web toda vai, por ordem: ao Worker da Cloudflare do ia/pesquisa (que guarda a chave do Tavily), se o
ficheiro ~/.config/onda/pesquisa tiver {"url", "token"} (ou ONDA_IA_PESQUISA_URL e ONDA_IA_PESQUISA_TOKEN); a API do
Brave Search, com a chave em ONDA_IA_BRAVE ou em ~/.config/onda/brave; senao, as noticias e a Wikipedia. Cada funcao devolve
texto curto (o motor le ~50 tokens/s, por isso os resultados vao cortados) e nunca levanta excecoes: um erro volta
como texto, para o modelo o explicar ou tentar outra coisa. Uso a partir da linha de comandos, para testar:
  python3 ia/net.py pesquisa "inflacao portugal"
"""
import concurrent.futures, datetime, email.utils, html, html.parser, json, os, re, sys, urllib.parse, urllib.request
import xml.etree.ElementTree as ET

UA = 'Mozilla/5.0'
UAW = 'IA-Livre/1.0 (assistente local)'   # a Wikipedia pede um nome de cliente
MAX = 3500   # caracteres por resultado (~1000 tokens)

# as ferramentas no formato que o Qwen3.5 conhece (o <tools> do modelo de conversa)
FERRAMENTAS = [
    {'type': 'function', 'function': {
        'name': 'pesquisa', 'description': 'Pesquisa na web. Devolve titulos, enderecos e resumos (depois pode ler-se '
                                           'uma pagina com a ferramenta pagina).',
        'parameters': {'type': 'object', 'properties': {'consulta': {'type': 'string', 'description': 'o que procurar'}},
                       'required': ['consulta']}}},
    {'type': 'function', 'function': {
        'name': 'noticias', 'description': 'Noticias recentes sobre um tema (dos ultimos 7 dias, de muitas fontes); sem tema, '
                                           'as principais. Devolve titulo, fonte, data e, quando ha, o endereco do artigo.',
        'parameters': {'type': 'object', 'properties': {
            'tema': {'type': 'string', 'description': 'tema ou palavras (opcional)'},
            'regiao': {'type': 'string', 'description': 'pt (Portugal, por omissao), us, uk, br, es, fr ou de'}},
            'required': []}}},
    {'type': 'function', 'function': {
        'name': 'wikipedia', 'description': 'O resumo do artigo da Wikipedia sobre um tema (pessoas, paises, empresas, '
                                            'conceitos): para o contexto e os factos de fundo.',
        'parameters': {'type': 'object', 'properties': {
            'tema': {'type': 'string'}, 'lingua': {'type': 'string', 'description': 'pt (por omissao) ou en'}},
            'required': ['tema']}}},
    {'type': 'function', 'function': {
        'name': 'pagina', 'description': 'Le o texto de uma pagina web (um artigo, por exemplo) a partir do endereco.',
        'parameters': {'type': 'object', 'properties': {'url': {'type': 'string', 'description': 'endereco completo'}},
                       'required': ['url']}}},
    {'type': 'function', 'function': {
        'name': 'bolsa', 'description': 'Cotacao atual e dos ultimos dias de acoes, indices, moedas, materias-primas ou '
                                        'cripto. Aceita o simbolo (AAPL, ^GSPC, EURUSD=X, BTC-USD, GALP.LS) ou o nome '
                                        '(Galp, Apple, PSI, petroleo, bitcoin).',
        'parameters': {'type': 'object', 'properties': {
            'simbolo': {'type': 'string', 'description': 'simbolo ou nome'},
            'periodo': {'type': 'string', 'description': '5d (por omissao), 1mo, 6mo, 1y ou 5y'}},
            'required': ['simbolo']}}},
]


def _get(url, tempo=12, cab=None):
    rq = urllib.request.Request(url, headers=dict({'User-Agent': UA, 'Accept-Language': 'pt-PT,pt;q=0.9,en;q=0.8'}, **(cab or {})))
    with urllib.request.urlopen(rq, timeout=tempo) as r:
        dados = r.read(3_000_000)
        cs = r.headers.get_content_charset() or 'utf-8'
    return dados.decode(cs, 'replace')


def _corta(t, n=MAX):
    t = re.sub(r'[ \t]+', ' ', t).strip()
    return t if len(t) <= n else t[:n].rsplit(' ', 1)[0] + ' [...]'


# --- pesquisa: o Worker (ia/pesquisa), o Brave Search (com chave); sem nenhum, as noticias e a Wikipedia ---
def _worker():
    """O endereco e o token do Worker da pesquisa, ou (None, None)."""
    url, tok = os.environ.get('ONDA_IA_PESQUISA_URL', ''), os.environ.get('ONDA_IA_PESQUISA_TOKEN', '')
    f = os.path.expanduser('~/.config/onda/pesquisa')
    if not url and os.path.exists(f):
        try:
            c = json.load(open(f))
            url, tok = c.get('url', ''), c.get('token', '')
        except Exception:
            pass
    return (url.rstrip('/'), tok) if url and tok else (None, None)


def _pelo_worker(url, tok, consulta, n):
    try:
        j = json.loads(_get(url + '/pesquisa?' + urllib.parse.urlencode({'q': consulta, 'n': n}), tempo=20,
                            cab={'Authorization': 'Bearer ' + tok, 'Accept': 'application/json'}))
    except urllib.error.HTTPError as e:
        try:
            j = json.loads(e.read().decode('utf-8', 'replace'))
        except Exception:
            j = {'erro': 'o Worker respondeu %s' % e.code}
    except Exception as e:
        j = {'erro': str(e)}
    if j.get('erro'):
        return 'erro na pesquisa: %s' % j['erro']
    # o Tavily devolve bocados da pagina com titulos em markdown e quebras de linha: uma linha so, sem os #
    limpo = lambda t: re.sub(r'\s+', ' ', re.sub(r'(^|\s)#+\s', ' ', t or '')).strip()
    res = ['- %s%s | %s\n  %s' % (limpo(r.get('titulo')), ' (%s)' % r['idade'] if r.get('idade') else '', r.get('url', ''),
                                  _corta(limpo(r.get('resumo')), 400)) for r in j.get('resultados', [])[:n]]
    return _corta('\n'.join(res)) if res else 'sem resultados para: %s' % consulta


def _chave():
    k = os.environ.get('ONDA_IA_BRAVE', '')
    f = os.path.expanduser('~/.config/onda/brave')
    if not k and os.path.exists(f):
        k = open(f).read().strip()
    return k


def pesquisa(consulta, n=8):
    url, tok = _worker()
    if url:
        return _pelo_worker(url, tok, consulta, n)
    k = _chave()
    if not k:
        return ('(pesquisa geral sem chave: noticias e Wikipedia)\n' + noticias(consulta, n=8) + '\n\n' +
                wikipedia(consulta))
    try:
        j = json.loads(_get('https://api.search.brave.com/res/v1/web/search?' +
                            urllib.parse.urlencode({'q': consulta, 'count': n}),
                            cab={'X-Subscription-Token': k, 'Accept': 'application/json'}))
    except Exception as e:
        return 'erro na pesquisa: %s' % e
    lim = lambda x: html.unescape(re.sub(r'<[^>]+>', '', x or '')).strip()
    res = ['- %s (%s)\n  %s\n  %s' % (lim(r.get('title')), r.get('age', ''), r.get('url'), lim(r.get('description')))
           for r in (j.get('web') or {}).get('results', [])[:n]]
    return _corta('\n'.join(res)) if res else 'sem resultados para: %s' % consulta


# --- wikipedia: o resumo do artigo mais proximo ---
def wikipedia(tema, lingua='pt'):
    lingua = 'en' if (lingua or '').lower().startswith('en') else 'pt'
    try:
        j = json.loads(_get('https://%s.wikipedia.org/w/api.php?' % lingua + urllib.parse.urlencode(
            {'action': 'query', 'list': 'search', 'srsearch': tema, 'srlimit': 1, 'format': 'json'}), cab={'User-Agent': UAW}))
        hits = j['query']['search']
        if not hits:
            return 'a Wikipedia (%s) nao tem nada sobre: %s' % (lingua, tema)
        t = hits[0]['title']
        r = json.loads(_get('https://%s.wikipedia.org/api/rest_v1/page/summary/' % lingua +
                            urllib.parse.quote(t.replace(' ', '_')), cab={'User-Agent': UAW}))
        return _corta('Wikipedia: %s\n%s\n%s' % (r.get('title', t), r.get('extract', ''),
                                                   (r.get('content_urls') or {}).get('desktop', {}).get('page', '')), 2500)
    except Exception as e:
        return 'erro na Wikipedia: %s' % e


# --- noticias: o RSS do Google Noticias (junta muitas fontes, com data) ---
REGIOES = {'pt': ('pt-PT', 'PT', 'PT:pt-150'), 'br': ('pt-BR', 'BR', 'BR:pt-419'), 'us': ('en-US', 'US', 'US:en'),
           'uk': ('en-GB', 'GB', 'GB:en'), 'es': ('es', 'ES', 'ES:es'), 'fr': ('fr', 'FR', 'FR:fr'),
           'de': ('de', 'DE', 'DE:de')}


JORNAIS = {'Publico': 'https://feeds.feedburner.com/PublicoRSS', 'Observador': 'https://observador.pt/feed/',
           'ECO': 'https://eco.sapo.pt/feed/', 'RTP': 'https://www.rtp.pt/noticias/rss',
           'Jornal de Negocios': 'https://www.jornaldenegocios.pt/rss',
           'BBC': 'https://feeds.bbci.co.uk/news/world/rss.xml', 'BBC Business': 'https://feeds.bbci.co.uk/news/business/rss.xml',
           'CNBC': 'https://www.cnbc.com/id/100003114/device/rss/rss.html', 'Al Jazeera': 'https://www.aljazeera.com/xml/rss/all.xml'}


def _jornal(nome, url):
    try:
        raiz = ET.fromstring(_get(url, 8))
    except Exception:
        return []
    res = []
    for it in raiz.iter('item'):
        d = it.findtext('pubDate') or ''
        try:
            d = email.utils.parsedate_to_datetime(d)
        except Exception:
            d = None
        desc = html.unescape(re.sub(r'<[^>]+>', ' ', it.findtext('description') or ''))
        res.append((d, nome, (it.findtext('title') or '').strip(), re.sub(r'\s+', ' ', desc).strip()[:220],
                    (it.findtext('link') or '').strip()))
    return res


def _palavras(t):
    return [w for w in re.findall(r'\w+', t.lower()) if len(w) > 2]


def jornais(tema='', n=8):
    """Os artigos dos RSS dos jornais (com endereco direto), os mais recentes primeiro; com tema, os que o mencionam."""
    with concurrent.futures.ThreadPoolExecutor(len(JORNAIS)) as ex:
        itens = [x for l in ex.map(lambda kv: _jornal(*kv), JORNAIS.items()) for x in l]
    p = _palavras(tema)
    if p:
        conta = lambda x: sum(w in (x[2] + ' ' + x[3]).lower() for w in p)
        itens = [x for x in itens if conta(x) >= (len(p) if len(p) <= 2 else (len(p) + 1) // 2)]
    itens.sort(key=lambda x: x[0].timestamp() if x[0] else 0, reverse=True)
    return ['- %s (%s, %s) %s\n  %s' % (t, f, d.strftime('%d/%m %H:%M') if d else '', u, ds)
            for d, f, t, ds, u in itens[:n]]


def noticias(tema='', regiao='pt', n=12):
    hl, gl, ceid = REGIOES.get((regiao or 'pt').lower()[:2], REGIOES['pt'])
    q = {'hl': hl, 'gl': gl, 'ceid': ceid}
    if tema:
        q['q'] = tema + ' when:7d'
        url = 'https://news.google.com/rss/search?' + urllib.parse.urlencode(q)
    else:
        url = 'https://news.google.com/rss?' + urllib.parse.urlencode(q)
    try:
        raiz = ET.fromstring(_get(url))
    except Exception as e:
        raiz = ET.fromstring('<rss/>')
    res = []
    for it in raiz.iter('item'):
        tit = (it.findtext('title') or '').strip()
        fonte = (it.findtext('source') or '').strip()
        data = it.findtext('pubDate') or ''
        try:
            data = datetime.datetime.strptime(data[:25], '%a, %d %b %Y %H:%M:%S').strftime('%d/%m %H:%M')
        except ValueError:
            pass
        if fonte and tit.endswith(' - ' + fonte):
            tit = tit[:-len(fonte) - 3]
        res.append('- %s (%s, %s)' % (tit, fonte, data))
        if len(res) >= n:
            break
    j = jornais(tema, 6)
    t = ('Google Noticias:\n' + '\n'.join(res) if res else '') + ('\n\nNos jornais (com endereco):\n' + '\n'.join(j) if j else '')
    return _corta(t) if t else 'sem noticias' + (' sobre: ' + tema if tema else '')


# --- uma pagina: o texto dos paragrafos e titulos, sem menus nem scripts ---
class _Texto(html.parser.HTMLParser):
    SALTA = {'script', 'style', 'nav', 'header', 'footer', 'aside', 'form', 'noscript', 'svg', 'button', 'iframe'}
    BLOCO = {'p', 'h1', 'h2', 'h3', 'h4', 'li', 'blockquote', 'td', 'th', 'pre', 'tr', 'br', 'div', 'article', 'section'}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.partes, self.fundo, self.titulo, self.no_titulo = [], 0, '', False

    def handle_starttag(self, tag, a):
        if tag in self.SALTA:
            self.fundo += 1
        elif tag == 'title':
            self.no_titulo = True
        elif tag in self.BLOCO:
            self.partes.append('\n')

    def handle_endtag(self, tag):
        if tag in self.SALTA and self.fundo:
            self.fundo -= 1
        elif tag == 'title':
            self.no_titulo = False

    def handle_data(self, d):
        if self.no_titulo:
            self.titulo += d
        elif not self.fundo:
            self.partes.append(d)


def pagina(url, n=MAX):
    if not re.match(r'https?://', url or ''):
        return 'endereco invalido: %s' % url
    try:
        h = _get(url, 15)
    except Exception as e:
        return 'erro a abrir %s: %s' % (url, e)
    p = _Texto()
    try:
        p.feed(h)
    except Exception:
        pass
    linhas = [re.sub(r'\s+', ' ', l).strip() for l in ''.join(p.partes).split('\n')]
    linhas = [l for l in linhas if len(l) > 40 or (l and l[-1] in '.:?!')]   # sem os restos de menus
    return _corta(('# ' + p.titulo.strip() + '\n' if p.titulo.strip() else '') + '\n'.join(linhas), n) or 'pagina sem texto'


# --- bolsa: Yahoo Finance (acoes, indices, moedas, materias-primas, cripto) ---
NOMES = {'psi': 'PSI20.LS', 'psi20': 'PSI20.LS', 'psi 20': 'PSI20.LS', 's&p 500': '^GSPC', 'sp500': '^GSPC',
         's&p': '^GSPC', 'nasdaq': '^IXIC', 'dow jones': '^DJI', 'dow': '^DJI', 'dax': '^GDAXI', 'cac': '^FCHI',
         'ftse': '^FTSE', 'ibex': '^IBEX', 'nikkei': '^N225', 'euro stoxx': '^STOXX50E', 'stoxx 50': '^STOXX50E',
         'vix': '^VIX', 'petroleo': 'BZ=F', 'brent': 'BZ=F', 'wti': 'CL=F', 'ouro': 'GC=F', 'prata': 'SI=F',
         'gas natural': 'NG=F', 'cobre': 'HG=F', 'bitcoin': 'BTC-USD', 'btc': 'BTC-USD', 'ethereum': 'ETH-USD',
         'eth': 'ETH-USD', 'euro dolar': 'EURUSD=X', 'eur/usd': 'EURUSD=X', 'eurusd': 'EURUSD=X',
         'dolar': 'EURUSD=X', 'libra': 'EURGBP=X', 'euribor': '^IRX'}


def _simbolo(nome):
    k = (nome or '').strip().lower()
    if k in NOMES:
        return NOMES[k]
    if re.fullmatch(r'[\^A-Za-z0-9.=\-]{1,15}', nome or '') and (nome.isupper() or any(c in nome for c in '^.=-')):
        return nome
    try:
        j = json.loads(_get('https://query1.finance.yahoo.com/v1/finance/search?' +
                            urllib.parse.urlencode({'q': nome, 'quotesCount': 5, 'newsCount': 0})))
        q = [x for x in j.get('quotes', []) if x.get('symbol')]
        return q[0]['symbol'] if q else nome
    except Exception:
        return nome


def bolsa(simbolo, periodo='5d'):
    s = _simbolo(simbolo)
    periodo = periodo if periodo in ('1d', '5d', '1mo', '3mo', '6mo', '1y', '5y') else '5d'
    iv = {'1d': '30m', '5d': '1d', '1mo': '1d', '3mo': '1wk', '6mo': '1wk', '1y': '1mo', '5y': '1mo'}[periodo]
    try:
        j = json.loads(_get('https://query1.finance.yahoo.com/v8/finance/chart/%s?%s' % (
            urllib.parse.quote(s), urllib.parse.urlencode({'range': periodo, 'interval': iv}))))
        r = j['chart']['result'][0]
    except Exception as e:
        return 'sem cotacao para %s (%s): %s' % (simbolo, s, e)
    m = r['meta']
    preco, ant = m.get('regularMarketPrice'), m.get('chartPreviousClose') or m.get('previousClose')
    var = ' (%+.2f%% desde o fecho anterior do periodo)' % ((preco / ant - 1) * 100) if preco and ant else ''
    quando = datetime.datetime.fromtimestamp(m.get('regularMarketTime', 0)).strftime('%d/%m/%Y %H:%M')
    linhas = ['%s (%s, %s, %s): %s %s%s, as %s' % (m.get('longName') or m.get('shortName') or s, s,
              m.get('fullExchangeName', ''), m.get('instrumentType', ''), preco, m.get('currency', ''), var, quando)]
    fechos = (r.get('indicators', {}).get('quote') or [{}])[0].get('close') or []
    for t, c in list(zip(r.get('timestamp') or [], fechos))[-12:]:
        if c is not None:
            linhas.append('  %s: %.6g' % (datetime.datetime.fromtimestamp(t).strftime('%d/%m/%Y'), c))
    if m.get('fiftyTwoWeekHigh'):
        linhas.append('  52 semanas: min %s, max %s' % (m.get('fiftyTwoWeekLow'), m.get('fiftyTwoWeekHigh')))
    return '\n'.join(linhas)


def executa(nome, args):
    f = {'pesquisa': pesquisa, 'noticias': noticias, 'pagina': pagina, 'bolsa': bolsa, 'wikipedia': wikipedia}.get(nome)
    if not f:
        return 'ferramenta desconhecida: %s' % nome
    try:
        return f(**{k: v for k, v in (args or {}).items() if k in f.__code__.co_varnames})
    except Exception as e:
        return 'erro em %s: %s' % (nome, e)


def sistema(extra=''):
    """O inicio das instrucoes de sistema com as ferramentas, exatamente como o modelo de conversa do Qwen3.5 o faz."""
    t = '# Tools\n\nYou have access to the following functions:\n\n<tools>'
    for f in FERRAMENTAS:
        t += '\n' + json.dumps(f, ensure_ascii=False)
    t += ('\n</tools>\n\nIf you choose to call a function ONLY reply in the following format with NO suffix:\n\n'
          '<tool_call>\n<function=example_function_name>\n<parameter=example_parameter_1>\nvalue_1\n</parameter>\n'
          '<parameter=example_parameter_2>\nThis is the value for the second parameter\nthat can span\nmultiple lines\n'
          '</parameter>\n</function>\n</tool_call>\n\n<IMPORTANT>\nReminder:\n- Function calls MUST follow the specified '
          'format: an inner <function=...></function> block must be nested within <tool_call></tool_call> XML tags\n'
          '- Required parameters MUST be specified\n- You may provide optional reasoning for your function call in '
          'natural language BEFORE the function call, but NOT after\n- If there is no function call available, answer '
          'the question like normal with your current knowledge and do not tell the user about function calls\n'
          '</IMPORTANT>')
    return t + ('\n\n' + extra if extra else '')


def chamadas(texto):
    """As chamadas <tool_call> de uma resposta: [(nome, {parametro: valor})]."""
    res = []
    for b in re.findall(r'<tool_call>(.*?)</tool_call>', texto, re.S):
        f = re.search(r'<function=([^>\s]+)>(.*?)</function>', b, re.S)
        if f:
            args = {k: v.strip('\n') for k, v in re.findall(r'<parameter=([^>\s]+)>\n?(.*?)\n?</parameter>', f.group(2), re.S)}
            res.append((f.group(1), args))
    return res


if __name__ == '__main__':
    print(executa(sys.argv[1], dict(zip({'pesquisa': ['consulta'], 'noticias': ['tema', 'regiao'], 'pagina': ['url'],
                                         'wikipedia': ['tema', 'lingua'],
                                         'bolsa': ['simbolo', 'periodo']}.get(sys.argv[1], []), sys.argv[2:]))))
