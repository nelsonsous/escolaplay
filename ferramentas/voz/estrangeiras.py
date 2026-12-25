"""Grava as palavras e as frases em inglês e em francês, com a voz Kokoro-82M (licença Apache 2.0), e ouve cada uma.

    python ferramentas/voz/estrangeiras.py <est.json> <pasta> [--modelos pasta] [--parte 1/1] [--fios n] [--sem-whisper]

est.json é uma lista de { "k": chave, "lg": "en" ou "fr", "t": texto, "seg": 1 se for a segunda voz das conversas }. Na pasta ficam <número>.flac (24 kHz) e indice.json, como no grava.py.
Na pasta dos modelos: kokoro/{model.onnx, tokenizer.json, voices/*.bin}, de onnx-community/Kokoro-82M-v1.0-ONNX, parakeet/ e whisper/. A pronúncia vem do espeak (pacote piper-tts).
"""
import argparse, json, os, re, time, unicodedata, difflib
import numpy as np, onnx, onnxruntime as ort, soundfile as sf, librosa
from piper_tts.phonemize_espeak import EspeakPhonemizer
import ouvido

A = argparse.ArgumentParser(); A.add_argument('lista'); A.add_argument('pasta'); A.add_argument('--modelos', default='modelos'); A.add_argument('--parte', default='1/1'); A.add_argument('--fios', type=int, default=os.cpu_count()); A.add_argument('--sem-whisper', action='store_true'); A = A.parse_args()
SR = 24000; FIOS = A.fios; onde = lambda n: os.path.join(A.pasta, n); os.makedirs(A.pasta, exist_ok=True); M = os.path.join(A.modelos, 'kokoro')
# Quem lê: a inglesa é a do timbre da voz portuguesa. Em francês só há uma voz boa; a segunda pessoa das conversas é a mesma, mais grave.
QUEM = {('en', 0): ('bf_emma', 0), ('en', 1): ('bm_george', 0), ('fr', 0): ('ff_siwis', 0), ('fr', 1): ('ff_siwis', -3)}
RITMOS = (.9, .84, .96, .78)  # cada tentativa muda a velocidade: a voz é sempre igual para o mesmo pedido


def carrega():
    """O modelo, com mais uma saída: quanto dura cada som."""
    f = os.path.join(M, 'com-tempos.onnx')
    if not os.path.exists(f): m = onnx.load(os.path.join(M, 'model.onnx')); m.graph.output.append(onnx.helper.make_tensor_value_info('/encoder/Clip_output_0', onnx.TensorProto.FLOAT, None)); onnx.save(m, f)
    o = ort.SessionOptions(); o.intra_op_num_threads = FIOS; return ort.InferenceSession(f, o, providers=['CPUExecutionProvider'])


K = carrega(); LETRAS = json.load(open(os.path.join(M, 'tokenizer.json')))['model']['vocab']; ESPEAK = EspeakPhonemizer(); VOZ = {}


def fones(t, lg):
    if lg == 'en':  # o que o espeak soletra ou diz à inglesa
        for a, b in (('(?<!\\w)-est\\b', '-esst'), ('\\bInês\\b', 'Inesh'), ('\\bDinis\\b', 'Dineesh'), ('\\bTomás\\b', 'Toomash'), ('\\bGonçalo\\b', 'Gonsahloo')): t = re.sub(a, b, t)
    r = unicodedata.normalize('NFC', ' '.join(''.join(x) for x in ESPEAK.phonemize({'en': 'en-gb-x-rp', 'fr': 'fr'}[lg], t))).replace('ʲ', '')
    if lg == 'en':
        for a, b in (('r', 'ɹ'), ('dˈɪniːʃ', 'dɪnˈiːʃ'), ('tˈuːmæʃ', 'tuːmˈæʃ'), ('ɡˈɒnsɑːlˌuː', 'ɡɒnsˈɑːluː')): r = r.replace(a, b)
    return ''.join(c for c in r if c in LETRAS)


def limpa(s): return re.sub(r'[^\w̃ɑ-ʯ]|[ˈˌː]', '', s)


def comecos(t, lg, f, dur):
    """O segundo em que começa cada palavra de t. O espeak junta palavras («of the»): encontram-se comparando com cada palavra dita sozinha."""
    W = t.split(); ac = np.r_[0, np.cumsum(dur)]; pos = [i for i, c in enumerate(f) if limpa(c)]; tudo = ''.join(f[i] for i in pos); so = [limpa(fones(w, lg)) for w in W]; junto = ''.join(so); par = {}
    for a, b, n in difflib.SequenceMatcher(None, junto, tudo, autojunk=False).get_matching_blocks():
        for i in range(n): par[a + i] = b + i
    R, k = [], 0
    for s in so: j = next((par[i] for i in range(k, len(junto)) if i in par), len(pos) - 1); R.append(float(ac[pos[j] + 1]) if pos else 0.); k += len(s)
    return np.maximum.accumulate(R).tolist()


def diz(t, lg, seg, vel):
    quem, meios = QUEM[lg, seg]; f = fones(t, lg)[:508]; i = [LETRAS[c] for c in f]
    if quem not in VOZ: VOZ[quem] = np.fromfile(os.path.join(M, 'voices', quem + '.bin'), 'float32').reshape(-1, 1, 256)
    w, d = K.run(['waveform', '/encoder/Clip_output_0'], {'input_ids': np.array([[0] + i + [0]], dtype='int64'), 'style': VOZ[quem][min(len(i), 509)], 'speed': np.array([vel], dtype='float32')})
    w = w.squeeze(); pal = comecos(t, lg, f, np.round(d.reshape(-1)) * 600 / SR)
    if meios: w = librosa.effects.pitch_shift(w, sr=SR, n_steps=meios)
    return w, pal


class Ouvinte:
    def __init__(s):
        import onnx_asr; o = ort.SessionOptions(); o.intra_op_num_threads = FIOS; s.p = onnx_asr.load_model('nemo-parakeet-tdt-0.6b-v3', os.path.join(A.modelos, 'parakeet'), quantization='int8', sess_options=o); s.w = None

    def ouve(s, y, t, lg):
        o = s.p.recognize(np.pad(y, 4000).astype('float32'), sample_rate=16000); e = erros(t, o, lg)
        if e and not A.sem_whisper:
            if s.w is None: from faster_whisper import WhisperModel; s.w = WhisperModel(os.path.join(A.modelos, 'whisper'), device='cpu', compute_type='int8', cpu_threads=FIOS)
            o2 = ' '.join(z.text for z in s.w.transcribe(np.pad(y, 4000).astype('float32'), language=lg, beam_size=1, without_timestamps=True)[0]).strip(); e2 = erros(t, o2, lg)
            if e2 <= e: return e2, o2
        return e, o


NUM = {'en': 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(), 'fr': 'zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf vingt'.split()}


def palavras(t, lg):
    t = re.sub(r'\d+', lambda m: NUM[lg][int(m[0])] if int(m[0]) < 21 else m[0], unicodedata.normalize('NFC', t.lower()).replace('’', "'")); return re.findall(r"\w+", t.replace('-', ' '))


def erros(t, o, lg):
    """Palavras ouvidas de outra maneira. Conta como igual o que se diz da mesma forma («two» e «too», «joue» e «joues»)."""
    a, b = palavras(t, lg), palavras(o, lg)
    if ''.join(a) == ''.join(b) or limpa(fones(' '.join(a), lg)) == limpa(fones(' '.join(b), lg)): return 0
    return ouvido.distancia([limpa(fones(x, lg)) for x in a], [limpa(fones(x, lg)) for x in b]) or 1


def pontas(w):
    q = SR // 100; e = np.sqrt(np.convolve(w**2, np.ones(q) / q, 'same')[::q] + 1e-12); a = np.where(e > max(e.max() * .02, 1e-4))[0]; return (max(0, (a[0] - 4) * q), min(len(w), (a[-1] + 8) * q)) if len(a) else (0, len(w))


if __name__ == '__main__':
    L = json.load(open(A.lista)); i, n = map(int, A.parte.split('/')); L = sorted(L, key=lambda x: x['k'])[i - 1::n]; I = json.load(open(onde('indice.json'))) if os.path.exists(onde('indice.json')) else {}; O = Ouvinte(); t0 = time.time(); print(f'{len(L)} frases', flush=True)
    for q, x in enumerate(L):
        if x['k'] in I: continue
        t, lg, seg = x['t'], x['lg'], x.get('seg', 0); melhor = None
        for vel in RITMOS:
            w, pal = diz(t, lg, seg, vel); a, b = pontas(w); d = (b - a) / SR; e, o = O.ouve(librosa.resample(w, orig_sr=SR, target_sr=16000), t, lg); nota = e + .1 * abs(vel - RITMOS[0])
            if melhor is None or nota < melhor[0]: melhor = (nota, w[a:b], [round(max(0, p - a / SR), 2) for p in pal], d, o, vel, e)
            if not e: break
        nota, w, pal, d, o, vel, e = melhor; w = w * (.1 / (np.sqrt(np.mean(w[np.abs(w) > np.abs(w).max() * .05]**2)) + 1e-9)); w = w * min(1, .89 / np.abs(w).max()); u = SR // 125; w[:u] *= np.linspace(0, 1, u); w[-u * 3:] *= np.linspace(1, 0, u * 3)
        f = f'{lg}{seg}-{len(I) + 1:05d}-{i}.flac'; sf.write(onde(f), w, SR, subtype='PCM_16'); I[x['k']] = dict(t=t, lg=lg, f=f, nota=e, ouvi=o, dur=round(d, 2), vel=vel, pal=pal)
        if q % 100 == 99 or q == len(L) - 1: json.dump(I, open(onde('indice.json~'), 'w'), ensure_ascii=False); os.replace(onde('indice.json~'), onde('indice.json')); print(f'  {q + 1}/{len(L)}, {time.time() - t0:.0f} s, certas {sum(not v["nota"] for v in I.values())}', flush=True)
