"""Grava frases com a voz da app, ouve cada uma, e repete as que não saíram bem.

    python ferramentas/voz/grava.py <frases.json> <pasta> [--modelos pasta] [--tomadas 4] [--parte 1/12] [--minutos 300] [--semente 0] [--wav]

frases.json é uma lista de { "k": chave, "t": o texto já por extenso, "p": ordem (as de número mais baixo gravam-se primeiro), "max": segundos que pode durar (só nos vídeos), "diz": o mesmo texto com mais pausas, para as frases em que a voz tropeça }. Na pasta ficam <chave>.flac (ou .wav, 24 kHz) e indice.json com a nota de cada uma
(0 é sem defeitos), o que se ouviu e o segundo em que começa cada palavra. Se parar a meio, continua onde ia; o ficheiro «falta» diz quantas ficaram por fazer. Os modelos e as versões estão no LEIA-ME.md.
"""
import argparse, ctypes, gc, json, os, re, time, traceback
os.environ.setdefault('LRU_CACHE_CAPACITY', '32'); os.environ.setdefault('ONEDNN_PRIMITIVE_CACHE_CAPACITY', '32')
import motor, ouvido
import numpy as np, librosa, soundfile as sf, torch
from motor import SR

A = argparse.ArgumentParser(); A.add_argument('frases'); A.add_argument('pasta'); A.add_argument('--modelos', default='modelos'); A.add_argument('--tomadas', type=int, default=4); A.add_argument('--parte', default='1/1'); A.add_argument('--minutos', type=float, default=1e9); A.add_argument('--semente', type=int, default=0); A.add_argument('--wav', action='store_true'); A = A.parse_args()
FIOS = int(os.environ.get('FIOS', 0)) or os.cpu_count() or 4; LOTE = int(os.environ.get('LOTE', 16)); RITMO = 13.8  # letras por segundo: é a velocidade de quem explica com calma
torch.set_num_threads(FIOS); t0 = time.time(); os.makedirs(A.pasta, exist_ok=True); onde = lambda n: os.path.join(A.pasta, n)
i, n = map(int, A.parte.split('/')); FRASES = sorted(json.load(open(A.frases)), key=lambda x: (x.get('p', 0), len(x['t']), x['k']))[i - 1::n]; I = json.load(open(onde('indice.json'))) if os.path.exists(onde('indice.json')) else {}


class Ouvinte:
    """O Parakeet ouve tudo; quando não percebe, ouve também o Whisper, e conta o que percebeu melhor."""
    def __init__(s):
        import onnx_asr, onnxruntime as ort
        so = ort.SessionOptions(); so.intra_op_num_threads = FIOS; so.enable_cpu_mem_arena = so.enable_mem_pattern = False; s.p = onnx_asr.load_model('nemo-parakeet-tdt-0.6b-v3', os.path.join(A.modelos, 'parakeet'), quantization='int8', sess_options=so, providers=['CPUExecutionProvider']); s.w = None

    def ouve(s, y, t, segundo):
        z = np.pad(y, (3200, 4800)).astype('float32'); o = s.p.recognize(z, sample_rate=16000); e = ouvido.erros(t, o)
        if e and segundo:
            if s.w is None:
                from faster_whisper import WhisperModel
                s.w = WhisperModel(os.path.join(A.modelos, 'whisper'), device='cpu', compute_type='int8', cpu_threads=FIOS)
            o2 = ' '.join(x.text for x in s.w.transcribe(z, language='pt', beam_size=5, condition_on_previous_text=False)[0]).strip(); e2 = ouvido.erros(t, o2)
            if e2 < e: return e2, o2
        return e, o


def voz(w):
    """Onde começa e acaba a voz, em amostras. Um estalido solto não conta: tem de haver 40 ms seguidos."""
    q = int(SR * .01); e = np.sqrt(np.convolve(w**2, np.ones(q) / q, 'same')[::q] + 1e-12); alto = e > max(e.max() * .02, 1e-4); a = np.where(alto)[0]
    if not len(a): return 0, len(w)
    return max(0, (next((k for k in a if alto[k:k + 4].all()), a[0]) - 4) * q), min(len(w), (next((k for k in a[::-1] if alto[max(0, k - 3):k + 1].all()), a[-1]) + 8) * q)


def tempos(nomes, on, f, corte):
    """O segundo em que começa cada palavra dita, a contar do corte."""
    pal, k = [], 0
    for x in nomes: k += x == '[SPACE]'; pal.append(k)
    on = np.maximum.accumulate(np.array(on or [0])); R = []
    for w in range(k + 1): h = np.where(on >= next((j for j, q in enumerate(pal) if q == w and nomes[j] not in ('[SPACE]', '[pt]', '[START]')), pal.index(w)))[0]; R.append(round(max(0, ((h[0] if len(h) else len(on)) + 2) * .04 * f - corte), 2))
    return R


def acaba(v):
    """O mesmo volume para todas, e as pontas suaves."""
    v = v * (.1 / (np.sqrt(np.mean(v[np.abs(v) > np.abs(v).max() * .05]**2)) + 1e-9)); v = v * min(1, .89 / np.abs(v).max()); u = int(SR * .008); v[:u] *= np.linspace(0, 1, u); v[-u * 3:] *= np.linspace(1, 0, u * 3); return v


def julga(x, w, f, on, como, tom):
    """Ouve uma gravação, dá-lhe uma nota e guarda-a se for melhor do que a que havia."""
    t, k, velha = x['t'], x['k'], I.get(x['k']); nomes = L.letras.nomes(x.get('diz', t)); y = librosa.resample(w, orig_sr=SR, target_sr=16000); e, o = ouvinte.ouve(y, t, tom > 0 or len(t) < 14)
    s = ouvido.sotaque(librosa.effects.time_stretch(y, rate=f) if f != 1 else y, on, nomes); a, b = voz(w); d = (b - a) / SR; pal = tempos(nomes, on, f, a / SR)
    nota = e + .7 * ouvido.colados(w[a:b], t, pal) + 1.5 * (s is not None and s > .55) + 2 * bool(x.get('max') and d > x['max']) + 3 * (como != 'fim') + (len(t) / d < 8 and d > 1.5) + (len(t) > 12) * (.6 * (len(t) / d > 17) + .6 * (len(t) / d > 18.5)); vez = (velha['n'] if velha else 0) + 1
    if velha and nota >= velha['nota']: velha['n'] = vez; return
    sf.write(onde(re.sub(r'\W', '_', k) + ('.wav' if A.wav else '.flac')), acaba(w[a:b]), SR, subtype='PCM_16')
    I[k] = dict(t=t, nota=round(nota, 1), ouvi=o, sot=None if s is None else round(s, 2), dur=round(d, 2), f=round(f, 2), fim=como, pal=pal, n=vez)


def falta(n):
    with open(onde('falta'), 'w') as f: f.write(str(n))


L, O = motor.carrega(A.modelos); ouvinte = Ouvinte(); solta = ctypes.CDLL('libc.so.6').malloc_trim; print(f'{len(FRASES)} frases; modelos prontos em {time.time() - t0:.0f} s ({"bf16" if motor.BF16 else "float32"}, {FIOS} fios)', flush=True)
for tom in range(A.tomadas):
    fila = [x for x in FRASES if x['k'] not in I or I[x['k']]['nota'] and I[x['k']]['n'] <= tom]; print(f'tomada {tom + 1}: {len(fila)} frases ({time.time() - t0:.0f} s)', flush=True)
    for q in range(0, len(fila), LOTE):
        if time.time() - t0 > A.minutos * 60: falta(len(fila) - q); print(f'acabou o tempo; faltam {len(fila) - q}', flush=True); raise SystemExit
        X = fila[q:q + LOTE]; R = L.gera([x.get('diz', x['t']) for x in X], semente=A.semente + 1000 * tom + q + 7, cfg=(.5, .35)[tom % 2])  # nas repetições muda também o peso do texto: o que falhou com um passa muitas vezes com o outro
        for h in range(0, len(X), 8):
            P = X[h:h + 8]
            def estica(j, d): f = min(1.25, max(1., len(P[j]['t']) / max(.3, d) / RITMO)); return max(.93, min(f, (P[j]['max'] - .02) / max(.3, d))) if P[j].get('max') else f
            for x, (w, f), (sons, on, como) in zip(P, O.faz([r[0] for r in R[h:h + 8]], estica), R[h:h + 8]):
                try: julga(x, w, f, on, como, tom)
                except Exception: traceback.print_exc()  # uma frase que corra mal não pára as outras
        json.dump(I, open(onde('indice.json~'), 'w'), ensure_ascii=False); os.replace(onde('indice.json~'), onde('indice.json')); gc.collect(); solta(0)
        if q // LOTE % 5 == 4: print(f'   {q + len(X)}/{len(fila)}, {time.time() - t0:.0f} s', flush=True)
    z = [I[x['k']] for x in FRASES if x['k'] in I]; print(f'  sem defeitos {sum(not v["nota"] for v in z)}/{len(z)}; {sum(v["dur"] for v in z) / 60:.1f} min de voz', flush=True)
falta(0)
