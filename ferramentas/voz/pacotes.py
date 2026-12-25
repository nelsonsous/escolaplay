"""Junta as gravações em ficheiros de som, um por unidade, e escreve o índice de cada ano. É o que o app/nucleo/gravada.js toca.

    python ferramentas/voz/pacotes.py <pasta do lista.mjs> --pt <gravações em português…> --est <gravações estrangeiras…> [--saida media/voz] [--so 3/mat/numeros]

Cada frase fica assim no .mp3: 4 bytes tirados da sua chave, para conferir; 2 bytes por palavra, com os centésimos de segundo em que começa; e as tramas do som, todas de 96 bytes (24 ms).
No índice: { "<unidade>": "chave tramas palavras,chave tramas palavras,…" }, pela ordem em que estão no ficheiro. As frases que faltam ficam em <pasta>/faltam.json.
"""
import argparse, collections, json, multiprocessing, os, struct, subprocess
import numpy as np, soundfile as sf

A = argparse.ArgumentParser(); A.add_argument('lista'); A.add_argument('--pt', nargs='+', required=True); A.add_argument('--est', nargs='+', required=True); A.add_argument('--saida', default='media/voz'); A.add_argument('--so', nargs='*'); A.add_argument('--nota', type=float, default=1e9); A.add_argument('--fios', type=int, default=os.cpu_count()); A = A.parse_args()
SR = 24000; TR = 576; BYTES = 96; FORCA = .155; MUITAS = 3  # amostras e bytes de cada trama; força média da voz; uma frase em mais unidades do que isto vai para o ficheiro «geral»
le = lambda n: json.load(open(os.path.join(A.lista, n)))


def junta(pastas, chave):
    """A melhor gravação de cada texto, entre todas as pastas."""
    R = {}
    for p in pastas:
        for k, v in json.load(open(os.path.join(p, 'indice.json'))).items():
            f = os.path.join(p, v.get('f') if isinstance(v.get('f'), str) else ''.join(c if c.isalnum() or c == '_' else '_' for c in k) + '.flac'); q = chave(k, v)
            if (q not in R or v['nota'] < R[q][1]['nota']) and os.path.exists(f): R[q] = (f, v)
    return R


PT = junta(A.pt, lambda k, v: v['t']); EST = junta(A.est, lambda k, v: k); TEXTO = {x['k']: x['t'] for x in le('pt.json')}; FRASES = le('frases.json')
som = lambda f: sf.read(f, dtype='float32')[0]
volume = lambda w: w * (FORCA / (np.sqrt(np.mean(w[np.abs(w) > np.abs(w).max() * .05]**2)) + 1e-9))


def limita(w, teto=.84):
    """Baixa só os picos, com 4 ms de aviso, para a voz soar mais alta sem se cortar."""
    if not len(w) or np.abs(w).max() <= teto: return w
    q = 96; m = np.pad(np.abs(w), (0, -len(w) % q)).reshape(-1, q).max(1); m = np.maximum.reduce([m, np.r_[m[1:], 0], np.r_[0, m[:-1]]]); g = np.minimum(1, teto / np.maximum(m, 1e-6))
    for i in range(1, len(g)): g[i] = min(g[i], g[i - 1] + .02)  # volta devagar
    return np.clip(w * np.interp(np.arange(len(w)), np.arange(len(g)) * q + q / 2, g), -teto, teto)


def calmo(w, a, b):
    """O ponto mais silencioso entre a e b, em segundos."""
    a, b = max(0, int(a * SR)), min(len(w), int(b * SR)); q = SR // 50
    if b - a < q: return max(0, min(len(w), a))
    e = np.convolve(w[a:b]**2, np.ones(q), 'valid'); return a + int(np.argmin(e)) + q // 2


def pato(w, p, k):
    """Onde começa e onde acaba um «pato» na voz, em amostras. p e k: os segundos, por alto, em que ele e a palavra seguinte começam.
    Reconhece-se pelo som: um «pa» forte e aberto, o silêncio do «t» e um «to» fraco, que às vezes se cola à palavra seguinte."""
    q = SR // 100; n = len(w) // q; e = 20 * np.log10(np.sqrt(np.mean(w[:n * q].reshape(-1, q)**2, 1) + 1e-12) / FORCA); R = []
    for a, b in np.flatnonzero(np.diff(np.r_[False, e > -26, False].astype(int))).reshape(-1, 2).tolist():  # um corte de 10 ms no meio de um som não o parte
        if R and a - R[-1][1] < 2: R[-1][1] = b
        else: R.append([a, b])

    def aberto(a, b):
        z = w[a * q:b * q]; s = np.abs(np.fft.rfft(z * np.hanning(len(z)), 4096))**2; f = np.fft.rfftfreq(4096, 1 / SR); return s[(f > 600) & (f < 1300)].sum() > 5 * s[(f > 150) & (f < 450)].sum()

    c = [i for i, (a, b) in enumerate(R[:-1]) if 9 <= b - a <= 25 and (e[a:b] > -10).sum() >= 6 and 4 <= R[i + 1][0] - b <= 18 and p * 100 - 15 <= a <= p * 100 + 40 and aberto(a, b)]
    if not c: return calmo(w, p - .22, p + .04), calmo(w, k - .22, k + .04)
    i = min(c, key=lambda i: abs(R[i][0] - p * 100 - 5)); a = R[i][0]; ini = calmo(w, max(0, a - 8) / 100, a / 100 + .01) if a > 4 else 0
    a, b = R[i + 1]; s = R[i + 2][0] if i + 2 < len(R) else n
    return ini, calmo(w, b / 100, min(s, b + 12) / 100) if b - a < 24 and s - b >= 3 else calmo(w, a / 100 + .03, a / 100 + .11)


def aparada(w, lado, maximo):
    """Encurta o silêncio de uma ponta: fica no máximo com tantos segundos."""
    q = SR // 100; e = np.sqrt(np.convolve(w**2, np.ones(q) / q, 'same')[::q] + 1e-12) if len(w) else np.zeros(1); a = np.where(e > max(e.max() * .03, 2e-4))[0]
    if not len(a): return w[:0], 0
    if lado == 'fim': return w[:min(len(w), int((a[-1] + 1) * q + maximo * SR))], 0
    c = max(0, int(a[0] * q - maximo * SR)); return w[c:], c / SR


def tempos(pal, n):
    """Quando começa cada palavra do ecrã, que pode ter várias faladas: «£10» são duas."""
    return [pal[min(i, len(pal) - 1)] for i in np.r_[0, np.cumsum(n)][:-1]]


def faz(x):
    """O som de uma frase da app e o segundo em que começa cada palavra do ecrã; None se faltar uma gravação."""
    if 'e' in x:
        if x['e'] not in EST: return None
        f, v = EST[x['e']]; return volume(som(f)), tempos(v['pal'], x['n'])
    g = PT.get(TEXTO[x['g']])
    if not g or g[1]['nota'] > A.nota: return None
    w, v = som(g[0]), g[1]; w = volume(w); ini = np.r_[0, np.cumsum(x['n'])]; pal = v['pal'] + [len(w) / SR]
    if 'P' not in x: return w, [pal[min(i, len(pal) - 1)] for i in ini[:-1]]
    if any(isinstance(p, str) and p not in EST for p in x['P']): return None
    # duas línguas: tira cada «pato» e põe lá a voz estrangeira. s: palavra do ecrã na frase portuguesa, em que cada bocado estrangeiro vale uma
    s, B, T, t, de, Q = 0, [], [], 0., 0, iter(x['Q'])
    def mete(z, tempos): nonlocal t; B.append(z); T.extend(t + q for q in tempos); t += len(z) / SR
    for j, p in enumerate(x['P']):
        if not isinstance(p, str):
            a = de; ult = j == len(x['P']) - 1; i = ini[s + p]; b, de = (len(w), 0) if ult else pato(w, pal[i], pal[i + 1]); z = w[a:b]; corta = 0.
            if j: z = z * np.minimum(1, np.arange(len(z)) / (SR * .03)); z, corta = aparada(z, 'ini', .05)  # começa devagar, para não se ouvir o que sobra do «to»
            if not ult: z, _ = aparada(z, 'fim', .13)
            mete(z, [max(0, pal[i] - a / SR - corta) for i in ini[s:s + p]]); s += p; continue
        f, e = EST[p]; z = volume(som(f)); z, corta = aparada(z, 'ini', .03); z, _ = aparada(z, 'fim', .12 if j < len(x['P']) - 1 else .2); de = de if j else pato(w, pal[ini[s]], pal[ini[s] + 1])[1]; s += 1; mete(z, [max(0, q - corta) for q in tempos(e['pal'], next(Q))])
    return np.concatenate(B), T


def mp3(w):
    r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '32k', '-reservoir', '0', '-compression_level', '0', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], input=w.astype('<f4').tobytes(), capture_output=True, check=True).stdout
    assert len(r) % BYTES == 0 and all(r[i] == 255 and r[i + 1] == 243 for i in range(0, len(r), BYTES)), 'as tramas não são todas iguais'; return r


def unidade(u, X):
    """Escreve o ficheiro de uma unidade; devolve a sua linha do índice, os bytes, os segundos e as frases que faltam."""
    W, M, t, faltam = [np.zeros(TR * 4, 'float32')], [], 4, []
    for x in X:
        r = faz(x)
        if r is None: faltam.append(x['k']); continue
        w, T = r; n = -(-len(w) // TR); W += [np.pad(limita(w), (0, n * TR - len(w))), np.zeros(TR * 5, 'float32')]; M.append((x['k'], t, n, T)); t += n + 5
    if not M: return None, 0, 0, faltam
    s = mp3(np.concatenate(W)); P = bytearray(); L = []
    for k, f0, n, T in M:  # o MP3 atrasa o som 1105 amostras: uma trama e 22 ms
        c = s[(f0 + 1) * BYTES:(f0 + n + 3) * BYTES]; P += struct.pack(f'<I{len(T)}H', int(k, 36) % 2**32, *(min(65535, round((q + .022) * 100)) for q in T)) + c; L.append(f'{k} {len(c) // BYTES} {len(T)}')
    f = os.path.join(A.saida, u + '.mp3'); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'wb').write(P); return ','.join(L), len(P), t * TR / SR, faltam


if __name__ == '__main__':
    ONDE = collections.defaultdict(list)
    for x in FRASES:
        anos = collections.defaultdict(set)
        for u in x['d']: a, r = u.split('/', 1); anos[a].add(r)
        for a, us in anos.items():
            for u in (['geral'] if 'geral' in us or len(us) > MUITAS else sorted(us)): ONDE[f'{a}/{u}'].append(x)
    INDICE = collections.defaultdict(dict); faltam = set(); bytes_ = seg = 0; us = [u for u in ONDE if not A.so or u in A.so]
    with multiprocessing.get_context('fork').Pool(A.fios) as P:
        for u, (l, b, s, f) in zip(us, P.starmap(unidade, [(u, ONDE[u]) for u in us], 1)):
            faltam |= set(f); bytes_ += b; seg += s
            if l: a, r = u.split('/', 1); INDICE[a][r] = l; print(f'{u}: {l.count(",") + 1} frases, {b / 1e6:.2f} MB, {s / 60:.1f} min' + (f', faltam {len(f)}' if f else ''))
    for a, i in INDICE.items(): json.dump(i, open(os.path.join(A.saida, a + '.json'), 'w'), separators=(',', ':'))
    json.dump(sorted(faltam), open(os.path.join(A.lista, 'faltam.json'), 'w')); print(f'{bytes_ / 1e6:.1f} MB, {seg / 3600:.1f} h; faltam {len(faltam)} frases')
