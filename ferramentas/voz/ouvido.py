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
TROCAS = [(r'\bs[ée]culo\s+([ivxl]+)\b', lambda m: 'século ' + extenso(romano(m[1]))), (r'\b(\d{1,2})[h:](\d\d)\b', HORA), (r'%', ' por cento'), (r'°\s?c\b', ' graus celsius'), (r'°', ' graus'), (r'€', ' euros'), (r'(?<=\d)[\s.\u00a0](?=\d{3}\b)', ''), (r'(\d),(0*)(\d)', lambda m: m[1] + ' vírgula ' + 'zero ' * len(m[2]) + m[3]),
          (r'(\d+)\.?([ºª])', lambda m: (ORD[int(m[1]) - 1][:-1] + ('o' if m[2] == 'º' else 'a')) if 0 < int(m[1]) < 11 else m[1]), (r'\bkm\b', 'quilómetros'), (r'\bcm\b', 'centímetros'), (r'\bkg\b', 'quilogramas'), (r'(?<=\d)\s?g\b', ' gramas'), (r'(?<=\d)\s?m\b', ' metros'), (r'\s\+\s', ' mais '), (r'\s=\s', ' igual a '), (r'\s[x×]\s', ' vezes '), (r'\be meia\b', 'e trinta'), (r'\be um quarto\b(?! d)', 'e quinze'), (r'\bem (baixo|cima)\b', r'em\1')]
IGUAIS = {'dezesseis': 'dezasseis', 'dezessete': 'dezassete', 'dezenove': 'dezanove', 'quatorze': 'catorze'}


# O que o ouvinte escreve de outra maneira sem se ouvir diferença: letras, algarismos, a grafia do Brasil.
MESMAS = {p: g.split()[0] for g in ('a ha ah', 'b be', 'c ce', 'd de', 'f efe', 'g gue ge', 'h aga', 'i hi', 'j jota', 'k capa', 'l ele', 'm eme', 'n ene newton newtons', 'o oh', 'p pe', 'q que', 'r erre', 's esse', 't te', 'v ve veja', 'w dablio', 'x xis vezes', 'y ipsilon', 'z ze', 'um uma primeiro', 'dois duas segundo', 'tres terceiro', 'quatro quarto', 'cinco quinto', 'seis sexto cesto', 'sete setimo', 'oito oitavo', 'nove nono', 'dez decimo', 'sextos cestos', 'dinis diniz', 'rifte rift', 'abcissa abscissa', 'abcissas abscissas', 'percentagem porcentagem', 'le leia leu', 'cor cores') for p in g.split()}
UNIDADES = [(r'(k|c|d|m)?m(?:²|2|\^2)(?!\d)', ' metros quadrados'), (r'(k|c|d|m)?m(?:³|3|\^3)(?!\d)', ' metros cúbicos')]; PREFIXO = {'k': 'quiló', 'c': 'centí', 'd': 'decí', 'm': 'milí', None: ''}
CURTAS = {'a', 'o', 'e', 'os', 'as'}  # perder uma destas custa metade; trocar um número custa a dobrar
lisa = lambda t: ''.join(c for c in unicodedata.normalize('NFD', t) if not unicodedata.combining(c))
NUMEROS = {lisa(w) for w in U[2:] + D[2:] + C[1:] + ['cem', 'mil']}


def palavras(t):
    t = unicodedata.normalize('NFC', t.lower())
    for a, b in UNIDADES: t = re.sub(r'(?<![^\W\d])' + a, lambda m: ' ' + PREFIXO[m[1]] + b[1:], t)
    t = re.sub(r'²', ' ao quadrado', re.sub(r'³', ' ao cubo', t)).replace('<unk>', ' '); t = re.sub(r'(?<=\d)\s?ml\b', ' mililitros', t); t = re.sub(r'(?<=\d)\s?mm\b', ' milímetros', t); t = re.sub(r'(?<=\d)\s?l\b', ' litros', t)
    for a, b in TROCAS: t = re.sub(a, b, t)
    t = re.sub(r'\biguala\b', 'igual a', re.sub(r'\bpor que\b', 'porque', re.sub(r'(?<=\d)(?=[a-z])', ' ', t.replace('dividido por', 'a dividir por').replace('÷', ' a dividir por '))))
    t = re.sub(r'\d+', lambda m: extenso(int(m[0])) if len(m[0]) < 10 else m[0], t); return [IGUAIS.get(w, w) for w in re.findall(r'\w+', t.replace('-', ' '))]


def soa(w):
    """Como a palavra soa, por alto: «húmido» e «úmido», «subducção» e «subdução», «hora» e «ora», «registo» e o «registro» do Brasil ficam iguais."""
    w = lisa(w.replace('ç', 'ss')); w = {'ima': 'iman', 'riba': 'arriba', 'su': 'sul', 'play': 'plei', 'bahia': 'baia'}.get(w, w)
    for a, b in (('^h|(?<=regist)r|(?<=[gk])h', ''), ('y', 'i'), ('(?<=[aeiou])s(?=[aeiou])', 'z'), ('c(?=[ei])', 'ss'), ('qu(?=[ei])|ck?(?!h)', 'k'), ('k(?=t|ss)|p(?=[tç])', ''), ('^ex(?=[tpk])', 'es'), ('z$', 's'), (r'(.)\1', r'\1')): w = re.sub(a, b, w)
    return w


def mesma(x, y):
    """Dita, é a mesma palavra? As vogais do fim quase não se ouvem, e o ouvinte põe os verbos à moda do Brasil: «observe» por «observa»."""
    if (len(x) > 2 < len(y) or {x, y} == {'su', 'sul'}) and soa(x) == soa(y): return True
    x, y = lisa(x), lisa(y)
    if x == y or MESMAS.get(x, x) == MESMAS.get(y, y): return True
    if re.fullmatch(r'\w*(entos|metros|litros|gramas|graus|cubicos|quadrados|minutos|horas|parenteses|duzentas)', x + 's' if not x.endswith('s') else x) and x.rstrip('s')[:-1] == y.rstrip('s')[:-1]: return True
    r = lambda w: re.sub(r'(?:qu(?=e$)|c(?=[ao]$))', 'k', re.sub(r'gu(?=e$)', 'g', w)); x, y = r(x), r(y)
    return min(len(x), len(y)) > 3 and re.sub('[aeo]$', '', x) == re.sub('[aeo]$', '', y)


def distancia(a, b, igual=lambda x, y: x == y, custo=lambda x: 1, troca=lambda x, y: 1):
    d = [0]
    for y in b: d.append(d[-1] + custo(y))
    for x in a:
        p, d[0] = d[0], d[0] + custo(x)
        for j, y in enumerate(b, 1): p, d[j] = d[j], min(d[j] + custo(x), d[j - 1] + custo(y), p + (0 if igual(x, y) else troca(x, y)))
    return d[-1]


def erros(texto, ouvido):
    """Quantas palavras não se ouviram como estão escritas. Palavras coladas ou separadas não contam, nem as letras que o ouvinte junta: «C2» por «cê dois», «ABBA» por «á bê bê á»."""
    solto = re.sub(r'\b(?=[A-Z\d]*[A-Z])[A-Z\d]{2,}\b', lambda m: ' '.join(re.findall(r'[A-Z]|\d+', m[0])), ouvido); solto = re.sub(r'(?<=\d)(?=[a-z][2-9]?\b)', ' ', solto)
    return min(conta(texto, o) for o in {ouvido, solto})


def conta(texto, ouvido):
    if re.search('dez (ao|elevado)', texto): ouvido = re.sub(r'\b10\^?([2-9])\b', lambda m: 'dez ' + {'2': 'ao quadrado', '3': 'ao cubo'}.get(m[1], 'elevado a ' + m[1]), ouvido)
    for q, c in ('antes', 'a'), ('depois', 'd'):  # «a C» só é «antes de Cristo» quando a frase o diz
        if q + ' de Cristo' in texto: ouvido = re.sub(rf'\b{c}\.?\s?c\.?(?=\W|$)', q + ' de Cristo', ouvido, flags=re.I)
    if 'ao quadrado' in texto: ouvido = re.sub(r'\b([a-zà-ú])\^?2\b', r'\1 ao quadrado', ouvido, flags=re.I)
    if 'menos' in texto: ouvido = re.sub(r'(?<=\w) ?[-−] ?(?=\d)', ' menos ', ouvido)
    if 'ao cubo' in texto: ouvido = re.sub(r'\b([a-zà-ú])\^?3\b', r'\1 ao cubo', ouvido, flags=re.I)
    a, b = palavras(texto), palavras(ouvido); return 0 if any(f(''.join(a)) == f(''.join(b)) for f in (lisa, soa)) else distancia(a, b, mesma, lambda x: .5 if lisa(x) in CURTAS else 2 if lisa(x) in NUMEROS else 1, lambda x, y: 1 + (lisa(x) in NUMEROS and lisa(y) in NUMEROS))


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


# ——— «pato», a palavra que marca o lugar da outra língua ———
SR, FORCA = 24000, .155  # força média da voz
volume = lambda w: w * (FORCA / (np.sqrt(np.mean(w[np.abs(w) > np.abs(w).max() * .05]**2)) + 1e-9))


def calmo(w, a, b):
    """O ponto mais silencioso entre a e b, em segundos."""
    a, b = max(0, int(a * SR)), min(len(w), int(b * SR)); q = SR // 50
    if b - a < q: return max(0, min(len(w), a))
    e = np.convolve(w[a:b]**2, np.ones(q), 'valid'); return a + int(np.argmin(e)) + q // 2


def pato(w, p, k):
    """Onde começa e onde acaba um «pato» na voz, em amostras, e se sai inteiro, sem se colar à palavra seguinte. p e k: os segundos, por alto, em que ele e a palavra seguinte começam.
    Reconhece-se pelo som: um «pa» forte e aberto, o silêncio do «t» e um «to» fraco, que às vezes se cola à palavra seguinte."""
    q = SR // 100; n = len(w) // q; e = 20 * np.log10(np.sqrt(np.mean(w[:n * q].reshape(-1, q)**2, 1) + 1e-12) / FORCA); R = []
    for a, b in np.flatnonzero(np.diff(np.r_[False, e > -26, False].astype(int))).reshape(-1, 2).tolist():  # um corte de 10 ms no meio de um som não o parte
        if R and a - R[-1][1] < 2: R[-1][1] = b
        else: R.append([a, b])

    def aberto(a, b):
        z = w[a * q:b * q]; s = np.abs(np.fft.rfft(z * np.hanning(len(z)), 4096))**2; f = np.fft.rfftfreq(4096, 1 / SR); return s[(f > 600) & (f < 1300)].sum() > 5 * s[(f > 150) & (f < 450)].sum()

    c = [i for i, (a, b) in enumerate(R[:-1]) if 9 <= b - a <= 25 and (e[a:b] > -10).sum() >= 6 and 4 <= R[i + 1][0] - b <= 18 and p * 100 - 15 <= a <= p * 100 + 40 and aberto(a, b)]
    if not c: return calmo(w, p - .22, p + .04), calmo(w, k - .22, k + .04), False
    i = min(c, key=lambda i: abs(R[i][0] - p * 100 - 5)); a = R[i][0]; ini = calmo(w, max(0, a - 8) / 100, a / 100 + .01) if a > 4 else 0
    a, b = R[i + 1]; s = R[i + 2][0] if i + 2 < len(R) else n
    limpo = b - a < 24 and s - b >= 3; return ini, calmo(w, b / 100, min(s, b + 12) / 100) if limpo else calmo(w, a / 100 + .03, a / 100 + .11), limpo


def colados(w, t, pal):
    """Quantos «pato» da frase t não se conseguem tirar inteiros. pal: o segundo em que começa cada palavra."""
    w = volume(w); pal = pal + [len(w) / SR]; return sum(not pato(w, pal[i], pal[i + 1])[2] for i, x in enumerate(t.split()) if x.lower().strip('.,;:!?…') == 'pato' and i + 1 < len(pal))
