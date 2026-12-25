"""Prova de velocidade do gravador: onde se gasta o tempo e que contas são mais rápidas nesta máquina. python tempo.py <modelos> <f32|bf16> [fios]"""
import os, sys, time, json
os.environ.setdefault('LRU_CACHE_CAPACITY', '32'); os.environ.setdefault('ONEDNN_PRIMITIVE_CACHE_CAPACITY', '32')
import numpy as np, torch, librosa, motor, ouvido
M, TIPO, FIOS = sys.argv[1], sys.argv[2], int((sys.argv + ['4'])[3]) if len(sys.argv) > 3 else os.cpu_count()
motor.AMX = TIPO == 'bf16'; motor.TIPO = torch.bfloat16 if motor.AMX else torch.float32; torch.set_num_threads(FIOS)
F = json.load(open(os.path.join(motor.AQUI, 'prova.json'))); F = sorted(F, key=lambda x: len(x['t']))[14:30]; L, O = motor.carrega(M); T = {}
def conta(o, n):
    f = getattr(o, n)
    def g(*a, **k): t = time.time(); r = f(*a, **k); T[n] = T.get(n, 0) + time.time() - t; return r
    setattr(o, n, g)
conta(O.s3, 'flow_inference'); conta(O.s3, 'hift_inference')
import onnx_asr, onnxruntime as ort
so = ort.SessionOptions(); so.intra_op_num_threads = FIOS; P = onnx_asr.load_model('nemo-parakeet-tdt-0.6b-v3', os.path.join(M, 'parakeet'), quantization='int8', sess_options=so, providers=['CPUExecutionProvider'])
for volta in range(2):
    T.clear(); t = time.time(); R = L.gera([x['t'] for x in F], semente=7 + volta); T['sons'] = time.time() - t; passos = max(len(r[0]) for r in R)
    W = []; t = time.time()
    for h in (0, 8): W += O.faz([r[0] for r in R[h:h + 8]], lambda i, d: 1.)
    T['onda'] = time.time() - t; Y = [librosa.resample(w, orig_sr=24000, target_sr=16000) for w, _ in W]; t = time.time(); mal = [ouvido.erros(x['t'], P.recognize(np.pad(y, 4000).astype('float32'), sample_rate=16000)) for x, y in zip(F, Y)]; T['ouve'] = time.time() - t
    n = sum(len(x['t']) for x in F); s = T['sons'] + T['onda'] + T['ouve']; print(TIPO, FIOS, 'fios', os.environ.get('DNNL_DEFAULT_FPMATH_MODE', ''), f'| {n} letras em {s:.0f} s = {n / s:.1f} letras/s | {passos} passos |', ' '.join(f'{k} {v:.1f}' for k, v in T.items()), '| erros', sum(mal), flush=True)
