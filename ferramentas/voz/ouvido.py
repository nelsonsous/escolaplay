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


def palavras(t):
    t = unicodedata.normalize('NFC', t.lower())
    for a, b in TROCAS: t = re.sub(a, b, t)
    t = re.sub(r'\d+', lambda m: extenso(int(m[0])) if len(m[0]) < 10 else m[0], t); return [IGUAIS.get(w, w) for w in re.findall(r'\w+', t.replace('-', ' '))]


def distancia(a, b):
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(b, 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (x != y))
    return d[-1]


def erros(texto, ouvido):
    """Quantas palavras não se ouviram como estão escritas. Palavras coladas ou separadas não contam."""
    a, b = palavras(texto), palavras(ouvido); return 0 if ''.join(a) == ''.join(b) else distancia(a, b)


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
