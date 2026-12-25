"""O ouvido da voz gravada: confere o que se ouviu com o que se devia dizer, e se os «s» soam a Portugal."""
import re, unicodedata
import numpy as np

U = 'zero um dois três quatro cinco seis sete oito nove dez onze doze treze catorze quinze dezasseis dezassete dezoito dezanove'.split(); D = '_ _ vinte trinta quarenta cinquenta sessenta setenta oitenta noventa'.split(); C = '_ cento duzentos trezentos quatrocentos quinhentos seiscentos setecentos oitocentos novecentos'.split()


def extenso(n):
    if n < 20: return U[n]
    if n < 100: return D[n // 10] + (' e ' + U[n % 10] if n % 10 else '')
    if n == 100: return 'cem'
    if n < 1000: return C[n // 100] + (' e ' + extenso(n % 100) if n % 100 else '')
    for p, um, muitos in ((10**6, 'um milhão', ' milhões'), (1000, 'mil', ' mil')):
        if n >= p: m, r = divmod(n, p); return (um if m == 1 else extenso(m) + muitos) + ((' e ' if r <= 100 or r % 100 == 0 else ' ') + extenso(r) if r else '')


ROM = {'i': 1, 'v': 5, 'x': 10, 'l': 50, 'c': 100}
romano = lambda t: sum(ROM[c] if ROM[c] >= ROM.get(t[i + 1:i + 2], 0) else -ROM[c] for i, c in enumerate(t))
HORA = lambda m: re.sub('um$', 'uma', extenso(int(m[1]))).replace('dois', 'duas') + (' e ' + extenso(int(m[2])) if int(m[2]) else ' horas')
ORD = 'primeiro segundo terceiro quarto quinto sexto sétimo oitavo nono décimo'.split()
# O ouvinte escreve números, siglas e unidades; aqui ficam por extenso dos dois lados.
TROCAS = [(r'\bs[ée]culo\s+([ivxl]+)\b', lambda m: 'século ' + extenso(romano(m[1]))), (r'\ba\.?\s?c\.?(?=\W|$)', 'antes de cristo'), (r'\bd\.?\s?c\.(?=\W|$)', 'depois de cristo'), (r'\b(\d{1,2})[h:](\d\d)\b', HORA), (r'%', ' por cento'), (r'°\s?c\b', ' graus celsius'), (r'°', ' graus'), (r'€', ' euros'), (r'(?<=\d)[\s.\u00a0](?=\d{3}\b)', ''), (r'(\d),(\d)', r'\1 vírgula \2'),
          (r'(\d+)\.?([ºª])', lambda m: (ORD[int(m[1]) - 1][:-1] + ('o' if m[2] == 'º' else 'a')) if 0 < int(m[1]) < 11 else m[1]), (r'\bkm\b', 'quilómetros'), (r'\bcm\b', 'centímetros'), (r'\bkg\b', 'quilogramas'), (r'(?<=\d)\s?g\b', ' gramas'), (r'(?<=\d)\s?m\b', ' metros'), (r'\s\+\s', ' mais '), (r'\s=\s', ' igual a '), (r'\s[x×]\s', ' vezes '), (r'\be meia\b', 'e trinta'), (r'\be um quarto\b(?! d)', 'e quinze'), (r'\bem (baixo|cima)\b', r'em\1')]
IGUAIS = {'dezesseis': 'dezasseis', 'dezessete': 'dezassete', 'dezenove': 'dezanove', 'quatorze': 'catorze'}


# O que o ouvinte escreve de outra maneira sem se ouvir diferença: letras, algarismos, a grafia do Brasil.
MESMAS = {p: g.split()[0] for g in ('a ha ah', 'b be', 'c ce', 'd de', 'f efe', 'g gue ge', 'h aga', 'i hi', 'j jota', 'k capa', 'l ele', 'm eme', 'n ene newton newtons', 'o oh', 'p pe', 'q que', 'r erre', 's esse', 't te', 'v ve veja', 'w dablio', 'x xis vezes', 'y ipsilon', 'z ze', 'um uma primeiro', 'dois duas segundo', 'tres terceiro', 'quatro quarto', 'cinco quinto', 'seis sexto cesto', 'sete setimo', 'oito oitavo', 'nove nono', 'dez decimo', 'sextos cestos', 'dinis diniz', 'rifte rift', 'abcissa abscissa', 'abcissas abscissas', 'percentagem porcentagem', 'le leia leu', 'cor cores') for p in g.split()}
UNIDADES = [(r'(k|c|d|m)?m(?:²|2|\^2)(?!\d)', ' metros quadrados'), (r'(k|c|d|m)?m(?:³|3|\^3)(?!\d)', ' metros cúbicos')]; PREFIXO = {'k': 'quiló', 'c': 'centí', 'd': 'decí', 'm': 'milí', None: ''}
CURTAS = {'a', 'o', 'e', 'os', 'as'}  # perder uma destas custa metade
lisa = lambda t: ''.join(c for c in unicodedata.normalize('NFD', t) if not unicodedata.combining(c))


def palavras(t):
    t = unicodedata.normalize('NFC', t.lower())
    for a, b in UNIDADES: t = re.sub(r'(?<![^\W\d])' + a, lambda m: ' ' + PREFIXO[m[1]] + b[1:], t)
    t = re.sub(r'²', ' ao quadrado', re.sub(r'³', ' ao cubo', t)).replace('<unk>', ' '); t = re.sub(r'(?<=\d)\s?ml\b', ' mililitros', t); t = re.sub(r'(?<=\d)\s?mm\b', ' milímetros', t); t = re.sub(r'(?<=\d)\s?l\b', ' litros', t)
    for a, b in TROCAS: t = re.sub(a, b, t)
    t = re.sub(r'\biguala\b', 'igual a', re.sub(r'\bpor que\b', 'porque', re.sub(r'(?<=\d)(?=[a-z])', ' ', t.replace('dividido por', 'a dividir por').replace('÷', ' a dividir por '))))
    t = re.sub(r'\d+', lambda m: extenso(int(m[0])) if len(m[0]) < 10 else m[0], t); return [IGUAIS.get(w, w) for w in re.findall(r'\w+', t.replace('-', ' '))]


def mesma(x, y):
    """Dita, é a mesma palavra? As vogais do fim quase não se ouvem, e o ouvinte põe os verbos à moda do Brasil: «observe» por «observa»."""
    x, y = lisa(x), lisa(y)
    if x == y or MESMAS.get(x, x) == MESMAS.get(y, y): return True
    if re.fullmatch(r'\w*(entos|metros|litros|gramas|graus|cubicos|quadrados|minutos|horas|parenteses|duzentas)', x + 's' if not x.endswith('s') else x) and x.rstrip('s')[:-1] == y.rstrip('s')[:-1]: return True
    r = lambda w: re.sub(r'(?:qu(?=e$)|c(?=[ao]$))', 'k', re.sub(r'gu(?=e$)', 'g', w)); x, y = r(x), r(y)
    return min(len(x), len(y)) > 3 and re.sub('[aeo]$', '', x) == re.sub('[aeo]$', '', y)


def distancia(a, b, igual=lambda x, y: x == y, custo=lambda x: 1):
    d = [0]
    for y in b: d.append(d[-1] + custo(y))
    for x in a:
        p, d[0] = d[0], d[0] + custo(x)
        for j, y in enumerate(b, 1): p, d[j] = d[j], min(d[j] + custo(x), d[j - 1] + custo(y), p + (not igual(x, y)))
    return d[-1]


def erros(texto, ouvido):
    """Quantas palavras não se ouviram como estão escritas. Palavras coladas ou separadas não contam."""
    if re.search('dez (ao|elevado)', texto): ouvido = re.sub(r'\b10\^?([2-9])\b', lambda m: 'dez ' + {'2': 'ao quadrado', '3': 'ao cubo'}.get(m[1], 'elevado a ' + m[1]), ouvido)
    if 'ao quadrado' in texto: ouvido = re.sub(r'\b([a-zà-ú])\^?2\b', r'\1 ao quadrado', ouvido, flags=re.I)
    if 'ao cubo' in texto: ouvido = re.sub(r'\b([a-zà-ú])\^?3\b', r'\1 ao cubo', ouvido, flags=re.I)
    a, b = palavras(texto), palavras(ouvido); return 0 if lisa(''.join(a)) == lisa(''.join(b)) else distancia(a, b, mesma, lambda x: .5 if lisa(x) in CURTAS else 1)


# ——— o sotaque ———
# Em Portugal, o «s» do fim da sílaba antes de pausa ou de consoante surda soa «ch». Mede-se a altura do ruído: o «ch» desta voz anda pelos 4803 Hz e o «ss» pelos 6664.
CH, SS = 4803., 6664.


def s_finais(nomes):
    """Os lugares, na lista de letras do modelo, dos «s» e «z» que em Portugal soam «ch»."""
    J = [(c, i) for i, k in enumerate(nomes) for c in {'[SPACE]': ' ', '[pt]': '', '[START]': '', '[STOP]': ''}.get(k, k)]; s = ''.join(c for c, _ in J)
    return [J[m.start()][1] for m in re.finditer(r'[sz](?=(?:[.,!?"]|$| ?(?:p|t|c(?![eií])|q|f|k)))', s) if m.start() and s[m.start() - 1] not in 'sz']


def sotaque(y, onde, nomes):
    """y: a voz a 16 kHz, sem abrandar; onde: a letra em que ia em cada som de 40 ms. 0 é «ch» (Portugal), 1 é «ss»; None se a frase não tiver nenhum."""
    import librosa
    on = np.array(onde); n = np.abs(librosa.stft(y, n_fft=320, hop_length=80, window='hann'))**2; f = np.fft.rfftfreq(320, 1 / 16000); lo, hi = n[f < 800].sum(0), n[f > 2000].sum(0); R = []; g = np.fft.rfftfreq(1024, 1 / 16000); m = (g > 1000) & (g < 7900)
    for i in s_finais(nomes):
        q = np.where(on == i)[0]; q = q if len(q) else np.where((on >= i - 1) & (on <= i + 1))[0]
        if not len(q): continue
        a, b = max(0, q[0] * 8), min(len(hi), (q[-1] + 6) * 8); ruido = np.r_[False, (hi[a:b] > 3 * lo[a:b]) & (hi[a:b] > hi.max() * .01), False]; muda = np.flatnonzero(np.diff(ruido.astype(int))).reshape(-1, 2)
        if not len(muda) or (muda[:, 1] - muda[:, 0]).max() < 7: continue
        u, v = max(muda, key=lambda x: x[1] - x[0]); z = y[(a + u) * 80:(a + v) * 80]; P = np.abs(np.fft.rfft(z * np.hanning(len(z)), 1024))**2; R.append(((P[m] * g[m]).sum() / P[m].sum() - CH) / (SS - CH))
    return float(np.median(R)) if R else None
