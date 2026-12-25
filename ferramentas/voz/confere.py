"""Ouve os ficheiros já montados, tal como a app os vai tocar, e diz o que não bate certo com o texto.

    python ferramentas/voz/confere.py <pasta do lista.mjs> --modelos <pasta> [--voz media/voz] [--ouve .15] [--parte 1/4] [--saida confere.json]

Confere as chaves e os tempos das palavras de todas as frases, e ouve a parte delas que se pedir (as que são só em português).
"""
import argparse, json, os, struct, subprocess, sys, time
import numpy as np, librosa, onnx_asr, onnxruntime as ort
import ouvido

A = argparse.ArgumentParser(); A.add_argument('lista'); A.add_argument('--modelos', required=True); A.add_argument('--voz', default='media/voz'); A.add_argument('--ouve', type=float, default=1); A.add_argument('--parte', default='1/1'); A.add_argument('--saida'); A = A.parse_args(); SR, TR, BYTES = 24000, 576, 96
le = lambda n: json.load(open(os.path.join(A.lista, n))); TEXTO = {x['k']: x['t'] for x in le('pt.json')}; FRASES = {x['k']: x for x in le('frases.json')}; i, n = map(int, A.parte.split('/')); t0 = time.time()
o = ort.SessionOptions(); o.intra_op_num_threads = 1; P = onnx_asr.load_model('nemo-parakeet-tdt-0.6b-v3', os.path.join(A.modelos, 'parakeet'), quantization='int8', sess_options=o)
us = [(a, u, s) for a in ('3', '7') if os.path.exists(f'{A.voz}/{a}.json') for u, s in json.load(open(f'{A.voz}/{a}.json')).items()]; us.sort(key=lambda x: -len(x[2])); mal, total, vistos = [], 0, set()
for a, u, s in us[i - 1::n]:
    b = open(f'{A.voz}/{a}/{u}.mp3', 'rb').read(); pos, F, M = 0, [], []
    for e in s.split(','):
        k, tr, np_ = e.split(' '); tr, np_ = int(tr), int(np_); ch, *t = struct.unpack_from(f'<I{np_}H', b, pos); pos += 4 + 2 * np_; som = b[pos:pos + tr * BYTES]; pos += tr * BYTES; total += 1
        if ch != int(k, 36) % 2**32 or len(som) != tr * BYTES or som[:2] != b'\xff\xf3': raise SystemExit(f'{a}/{u}: a frase {k} não está onde o índice diz')
        x = FRASES.get(k); q = None if not x else 'as palavras não são as mesmas' if len(x['n']) - (sum(1 for p in x.get('P', []) if isinstance(p, str)) - sum(len(w) for w in x.get('Q', []))) != np_ else 'tempos trocados' if any(y < z for z, y in zip(t, t[1:])) or t and t[-1] > tr * 2.4 + 5 else None
        if q: mal.append((9, a + '/' + u, k, q, ''))
        F.append(som); M.append((k, tr, x))
    assert pos == len(b), f'{a}/{u}: sobram {len(b) - pos} bytes'
    w = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'mp3', '-i', '-', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], input=b''.join(F), capture_output=True, check=True).stdout, dtype='<f4'); c = 0
    for k, tr, x in M:
        z = w[c * TR:(c + tr) * TR]; c += tr
        if not x or 'g' not in x or 'P' in x or x['g'] in vistos or int(x['g'], 36) % 1000 >= A.ouve * 1000: continue
        vistos.add(x['g']); t = TEXTO[x['g']]; h = P.recognize(np.pad(librosa.resample(z, orig_sr=SR, target_sr=16000), 4000).astype('float32'), sample_rate=16000); e = ouvido.erros(t, h)
        if e > 1 and e > .15 * len(ouvido.palavras(t)): mal.append((round(e, 1), a + '/' + u, k, t, h))
    print(f'{a}/{u}: {len(M)} frases, {time.time() - t0:.0f} s, por ver {len(mal)}', flush=True)
mal.sort(key=lambda x: -x[0]); print(f'{total} frases, {len(vistos)} ouvidas, {len(mal)} por ver'); [print(*x, sep=' | ') for x in mal[:60]]
if A.saida: json.dump(mal, open(A.saida, 'w'), ensure_ascii=False)
