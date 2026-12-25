"""Grava as palavras e as frases em inglês (Kokoro-82M, licença Apache 2.0) e em francês (voz SIWIS do Piper, CC BY 4.0), e ouve cada uma.

    python ferramentas/voz/estrangeiras.py <est.json> <pasta> [--modelos pasta] [--parte 1/1] [--fios n] [--sem-whisper]

est.json é uma lista de { "k": chave, "lg": "en" ou "fr", "t": texto, "seg": 1 se for a segunda voz das conversas }. Na pasta ficam <número>.flac (24 kHz) e indice.json, como no grava.py.
Na pasta dos modelos: kokoro/{model.onnx, tokenizer.json, voices/*.bin}, de onnx-community/Kokoro-82M-v1.0-ONNX, siwis/fr_FR-siwis-medium.onnx e .onnx.json, de rhasspy/piper-voices, parakeet/ e whisper/. A pronúncia vem do espeak (pacote piper-tts).
"""
import argparse, json, os, re, time, unicodedata, difflib
import numpy as np, onnx, onnxruntime as ort, soundfile as sf, librosa
from piper_tts import PiperVoice, SynthesisConfig
from piper_tts.config import PiperConfig
from piper_tts.patch_voice_with_alignment import add_alignment_output
from piper_tts.phonemize_espeak import EspeakPhonemizer
import ouvido

A = argparse.ArgumentParser(); A.add_argument('lista'); A.add_argument('pasta'); A.add_argument('--modelos', default='modelos'); A.add_argument('--parte', default='1/1'); A.add_argument('--fios', type=int, default=os.cpu_count()); A.add_argument('--sem-whisper', action='store_true'); A = A.parse_args()
SR = 24000; FIOS = A.fios; onde = lambda n: os.path.join(A.pasta, n); os.makedirs(A.pasta, exist_ok=True); M = os.path.join(A.modelos, 'kokoro')
# Quem lê, na primeira e na segunda pessoa das conversas. As vozes britânicas do Kokoro dizem «meat» como «mate» e «week» como «wake»; estas leem a mesma pronúncia britânica com as vogais certas.
# A voz francesa do Kokoro troca «s» por «z» e «f» por «v». A segunda pessoa, em francês, é a mesma voz mais grossa.
QUEM = {('en', 0): 'af_heart', ('en', 1): 'am_fenrir', ('fr', 0): 1, ('fr', 1): 1.19}
RITMOS = (.72, .68, .76, .8)  # cada tentativa muda o ritmo: a voz inglesa é sempre igual para o mesmo pedido
SOM, DURA = 600, '/encoder/Clip_output_0'  # um quadro são 600 amostras (25 ms)
CALA = {',': .24, ';': .32, ':': .32}  # o silêncio entre dois bocados, em segundos; depois de um ponto, .4


def carrega():
    """O modelo, com a duração de cada som à saída e também à entrada, para a poder mudar."""
    f = os.path.join(M, 'duracoes.onnx')
    if not os.path.exists(f):
        m = onnx.load(os.path.join(M, 'model.onnx')); ligados = [(x, i) for x in m.graph.node for i, y in enumerate(x.input) if y == DURA]; assert ligados
        for x, i in ligados: x.input[i] = 'dur'
        for lado, n in ((m.graph.input, 'dur'), (m.graph.output, DURA)): lado.append(onnx.helper.make_tensor_value_info(n, onnx.TensorProto.FLOAT, None))
        onnx.save(m, f + f'.{os.getpid()}'); os.replace(f + f'.{os.getpid()}', f)
    o = ort.SessionOptions(); o.intra_op_num_threads = FIOS; return ort.InferenceSession(f, o, providers=['CPUExecutionProvider'])


def siwis():
    f = os.path.join(A.modelos, 'siwis', 'fr_FR-siwis-medium.onnx'); m = onnx.load(f); add_alignment_output(m); o = ort.SessionOptions(); o.intra_op_num_threads = FIOS
    return PiperVoice(config=PiperConfig.from_dict(json.load(open(f + '.json'))), session=ort.InferenceSession(m.SerializeToString(), o, providers=['CPUExecutionProvider']))


K = carrega(); P = siwis(); LETRAS = json.load(open(os.path.join(M, 'tokenizer.json')))['model']['vocab']; ESPEAK = EspeakPhonemizer(); VOZ = {}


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


def bocados(t):
    """Corta uma lista («am, is, are»), uma alínea («A, …») ou uma legenda («être: …»), que a voz não sabe separar bem. Uma frase com vírgulas fica inteira."""
    P = re.findall(r'\S.*?[,;:.!?…]+(?=\s|$)|\S.*?$', t)
    if all(len(p.split()) < 4 for p in P): return P
    R = [P[0]]
    for p in P[1:]:
        a = R[-1]
        if re.search(r'[:.!?…]$', a) or len(R) == 1 and re.fullmatch(r'[A-Ha-h],', a): R.append(p)
        else: R[-1] = a + ' ' + p
    return R


def diz(t, lg, seg, ritmo):
    """O som e o segundo em que começa cada palavra."""
    w, pal = [], []; n = 0
    for p in bocados(t):
        s, x = bocado(p, lg, seg, ritmo); a, b = pontas(s); s = s[a:b].copy(); u = SR // 60; s[-u:] *= np.linspace(1, 0, u); pal += [max(0, y - a / SR) + n / SR for y in x]; c = np.zeros(int(CALA.get(p[-1], .4) * SR), 'float32'); w += [s, c]; n += len(s) + len(c)
    return np.concatenate(w[:-1]), pal


def bocado(t, lg, seg, ritmo):
    """Só o miolo é mais lento: se as pontas também crescem, ouve-se um «ã» antes de «Socks» e depois de «box»."""
    if lg == 'fr': return frances(t, QUEM[lg, seg], ritmo)
    quem = QUEM[lg, seg]; f = fones(t, lg).strip()[:507] + ' '; i = [LETRAS[c] for c in f]
    if quem not in VOZ: VOZ[quem] = np.fromfile(os.path.join(M, 'voices', quem + '.bin'), 'float32').reshape(-1, 1, 256)
    x = {'input_ids': np.array([[0] + i + [0]], dtype='int64'), 'style': VOZ[quem][min(len(i), 509)], 'speed': np.ones(1, dtype='float32')}; so = ort.RunOptions(); so.only_execute_path_to_fetches = True
    d = K.run([DURA], {**x, 'dur': np.ones((1, len(i) + 2), dtype='float32')}, so)[0]; v = np.round(d.reshape(-1)); ult = max((j for j, c in enumerate(f) if limpa(c)), default=0) + 1
    v[1:ult] = np.maximum(1, np.diff(np.r_[0, np.round(np.cumsum(v[1:ult] / ritmo))]))
    w = K.run(['waveform'], {**x, 'dur': v.reshape(d.shape).astype('float32')})[0].squeeze()
    ini = max(0, int(v[0]) - 4) * SOM; w = w[ini:].copy(); w[:SR // 100] *= np.linspace(0, 1, SR // 100)  # o som chega três quadros antes do tempo que o modelo lhe dá
    pal = [max(0, p - (3 * SOM + ini) / SR) for p in comecos(t, lg, f, v * SOM / SR)]
    return w, pal


def frances(t, grossa, ritmo):
    """Para engrossar a voz, lê mais depressa e toca-se mais devagar."""
    w, f, d, sr = [], [], [], P.config.sample_rate / grossa
    for c in P.synthesize(t, SynthesisConfig(length_scale=.875 / ritmo / grossa, noise_scale=.4, noise_w_scale=.5), include_alignments=True):
        w.append(c.audio_float_array); f += [x.phoneme for x in c.phoneme_alignments]; d += [x.num_samples / sr for x in c.phoneme_alignments]
    return librosa.resample(np.concatenate(w), orig_sr=sr, target_sr=SR), comecos(t, 'fr', f[1:], d)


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


UNI = {'en': 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(), 'fr': 'zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf'.split()}
DEZ = {'en': 'twenty thirty forty fifty sixty seventy eighty ninety'.split(), 'fr': 'vingt trente quarante cinquante soixante soixante quatre-vingt quatre-vingt'.split()}
# quando o reconhecedor escreve em russo o que ouviu num clipe curto
RUSSO = dict(zip('абвгдеёжзийклмнопрстуфхцчшщъыьэюя', 'a b v g d é o j z i y c l m n o p r s t ou f h ts tch ch ch  i  é you ya'.split(' ')))


def numero(n, lg):
    if n > 99: return str(n)
    if n < 20: return UNI[lg][n]
    d, u = n // 10, n % 10
    if lg == 'fr' and d in (7, 9): u += 10
    return DEZ[lg][d - 2] + (' ' + ('et ' if lg == 'fr' and u in (1, 11) and d < 8 else '') + UNI[lg][u] if u else '')


ORDEM = dict(one='first', two='second', three='third', five='fifth', eight='eighth', nine='ninth', twelve='twelfth', twenty='twentieth', thirty='thirtieth')


def palavras(t, lg):
    t = unicodedata.normalize('NFC', t.lower()).replace('’', "'"); t = ''.join(RUSSO.get(c, c) for c in t)
    if lg == 'fr': t = re.sub(r'(\d+) ?h ?(\d\d)?\b', r'\1 heures \2', re.sub(r'\b1er\b', 'premier', t)); t = re.sub(r'heures? et demie?\b', 'heures trente', re.sub(r'heures? et quart\b', 'heures quinze', t))
    if lg == 'en': t = re.sub(r'(\d+)(?:st|nd|rd|th)\b', lambda m: re.sub(r'\w+$', lambda u: ORDEM.get(u[0], u[0] + 'th'), numero(int(m[1]), lg)), t)
    t = re.sub(r'\d+', lambda m: ' ' + numero(int(m[0]), lg) + ' ', re.sub(r'(\d)[:.](\d\d)', r'\1 \2', t)); return re.findall(r"\w+", t.replace('-', ' '))


def erros(t, o, lg):
    """Palavras ouvidas de outra maneira. Conta como igual o que se diz da mesma forma («two» e «too», «joue» e «joues»)."""
    a, b = palavras(t, lg), palavras(o, lg); fa, fb = (limpa(fones(' '.join(x), lg)) for x in (a, b))
    if ''.join(a) == ''.join(b) or fa == fb: return 0
    return max(1, min(ouvido.distancia([limpa(fones(x, lg)) for x in a], [limpa(fones(x, lg)) for x in b]), -(-ouvido.distancia(fa, fb) * 2 // 5)))


def pontas(w):
    q = SR // 100; e = np.sqrt(np.convolve(w**2, np.ones(q) / q, 'same')[::q] + 1e-12); a = np.where(e > max(e.max() * .02, 1e-4))[0]; return (max(0, (a[0] - 4) * q), min(len(w), (a[-1] + 8) * q)) if len(a) else (0, len(w))


if __name__ == '__main__':
    L = json.load(open(A.lista)); i, n = map(int, A.parte.split('/')); L = sorted(L, key=lambda x: x['k'])[i - 1::n]; I = json.load(open(onde('indice.json'))) if os.path.exists(onde('indice.json')) else {}; O = Ouvinte(); t0 = time.time(); print(f'{len(L)} frases', flush=True)
    for q, x in enumerate(L):
        if x['k'] in I: continue
        t, lg, seg = x['t'], x['lg'], x.get('seg', 0); melhor = None
        for ritmo in RITMOS:
            w, pal = diz(t, lg, seg, ritmo); a, b = pontas(w); d = (b - a) / SR; e, o = O.ouve(librosa.resample(w, orig_sr=SR, target_sr=16000), t, lg); nota = e + .1 * abs(ritmo - RITMOS[0])
            if melhor is None or nota < melhor[0]: melhor = (nota, w[a:b], [round(max(0, p - a / SR), 2) for p in pal], d, o, ritmo, e)
            if not e: break
        nota, w, pal, d, o, ritmo, e = melhor; w = w * (.1 / (np.sqrt(np.mean(w[np.abs(w) > np.abs(w).max() * .05]**2)) + 1e-9)); w = w * min(1, .89 / np.abs(w).max()); u = SR // 125; w[:u] *= np.linspace(0, 1, u); w[-u * 3:] *= np.linspace(1, 0, u * 3)
        f = f'{lg}{seg}-{len(I) + 1:05d}-{i}.flac'; sf.write(onde(f), w, SR, subtype='PCM_16'); I[x['k']] = dict(t=t, lg=lg, f=f, nota=e, ouvi=o, dur=round(d, 2), ritmo=ritmo, pal=pal)
        if q % 100 == 99 or q == len(L) - 1: json.dump(I, open(onde('indice.json~'), 'w'), ensure_ascii=False); os.replace(onde('indice.json~'), onde('indice.json')); print(f'  {q + 1}/{len(L)}, {time.time() - t0:.0f} s, certas {sum(not v["nota"] for v in I.values())}', flush=True)
