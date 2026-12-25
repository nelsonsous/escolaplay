"""O motor da voz gravada: Chatterbox Multilingual para português de Portugal (Resemble AI, licença MIT), a ler muitas frases ao mesmo tempo no processador.

O texto passa a «sons» (tokens de 40 ms) na classe Lote e os sons passam a onda na classe Onda. Num processador que saiba contas em bf16 (Intel com AMX, ARM Neoverse N2) é duas vezes mais rápido; nos outros usa float32.
Importa este ficheiro antes do torch.
"""
import logging, os, platform, unicodedata, warnings
ARM = platform.machine() == 'aarch64' and ' bf16' in open('/proc/cpuinfo').read()
if ARM: os.environ.setdefault('DNNL_DEFAULT_FPMATH_MODE', 'BF16'); os.environ.setdefault('THP_MEM_ALLOC_ENABLE', '1')
warnings.filterwarnings('ignore'); logging.disable(logging.WARNING)
import numpy as np, torch, torch.nn.functional as F
from safetensors.torch import load_file

AQUI = os.path.dirname(os.path.abspath(__file__)); SR = 24000; SILENCIO = 4299; FIM = 6562; INICIO = 6561
BF16 = torch.backends.mkldnn.is_available() and (ARM or getattr(torch.cpu, '_is_amx_tile_supported', lambda: False)()); TIPO = torch.bfloat16 if BF16 else torch.float32
FICHEIROS = {'ResembleAI/Chatterbox-Multilingual-pt-pt': ['t3_pt_pt.safetensors', 's3gen_v3.safetensors', 'grapheme_mtl_merged_expanded_v1.json']}


def norma(t):
    """O texto tal como o modelo o quer: maiúscula no começo, pontuação simples e um sinal no fim."""
    t = ' '.join(t.split()); t = t[0].upper() + t[1:]
    for a, b in (('...', ', '), ('…', ', '), (':', ','), (' - ', ', '), (';', ', '), ('—', '-'), ('–', '-'), (' ,', ','), ('“', '"'), ('”', '"'), ('‘', "'"), ('’', "'")): t = t.replace(a, b)
    t = ' '.join(t.split()); return t if t[-1] in '.!?-,' else t + '.'


class Letras:
    """O texto em letras do modelo, com os espaços à vista."""
    def __init__(s, f):
        from tokenizers import Tokenizer
        s.t = Tokenizer.from_file(f)

    def le(s, t): return s.t.encode('[pt]' + unicodedata.normalize('NFKD', norma(t).lower()).replace(' ', '[SPACE]'))
    def ids(s, t): return [255] + s.le(t).ids + [0]
    def nomes(s, t): return ['[START]'] + s.le(t).tokens + ['[STOP]']


def carrega(pasta):
    """O modelo e a voz (voz.safetensors: o sotaque é o da voz de origem do modelo e o timbre é o da bf_emma do Kokoro, que também é artificial)."""
    from chatterbox.models.s3gen import S3Gen
    from chatterbox.models.t3 import T3
    from chatterbox.models.t3.modules.cond_enc import T3Cond
    from chatterbox.models.t3.modules.t3_config import T3Config
    p = lambda f: os.path.join(pasta, f)
    t3 = T3(T3Config.multilingual() if hasattr(T3Config, 'multilingual') else T3Config(text_tokens_dict_size=2454)); assert not t3.load_state_dict(load_file(p('t3_pt_pt.safetensors')), strict=False).missing_keys
    s3 = S3Gen(); s3.load_state_dict(load_file(p('s3gen_v3.safetensors')), strict=False); t3.eval(); s3.eval()
    v = load_file(os.path.join(AQUI, 'voz.safetensors')); cond = T3Cond(speaker_emb=v['t3.speaker_emb'], clap_emb=None, cond_prompt_speech_tokens=v['t3.cond_prompt_speech_tokens'], cond_prompt_speech_emb=None, emotion_adv=v['t3.emotion_adv'])
    return Lote(t3, cond, Letras(p('grapheme_mtl_merged_expanded_v1.json'))), Onda(s3, {k[4:]: v[k] for k in v if k.startswith('gen.')})


class Lote:
    """Do texto aos sons. Vê também onde a voz vai no texto: serve para saber quando acabou de ler e a que instante diz cada palavra."""
    CABECAS = [(12, 15), (13, 11), (9, 2)]  # as que seguem o texto com o dedo

    def __init__(s, t3, cond, letras):
        s.t3, s.letras, s.cam = t3, letras, []; T = t3.tfmr
        guarda = (lambda w: torch.ops.mkldnn._reorder_linear_weight(w.detach().to(torch.bfloat16).contiguous(), 32)) if BF16 else (lambda w: w.detach().float().contiguous())
        for l in T.layers:
            a, m = l.self_attn, l.mlp; s.cam.append([guarda(w.weight) for w in (a.q_proj, a.k_proj, a.v_proj, a.o_proj, m.gate_proj, m.up_proj, m.down_proj)] + [l.input_layernorm.weight.detach().float(), l.post_attention_layernorm.weight.detach().float()])
            if BF16:
                for w in (a.q_proj, a.k_proj, a.v_proj, a.o_proj, m.gate_proj, m.up_proj, m.down_proj): w.weight.data = torch.empty(0)
        s.norma, s.rot, s.cabeca = T.norm.weight.detach().float(), T.rotary_emb, t3.speech_head.weight.detach().float()
        with torch.inference_mode(): s.cond = t3.prepare_conditioning(cond).float()

    @staticmethod
    def linear(x, w): return torch.ops.mkldnn._linear_pointwise(x, w, None, 'none', [], '') if BF16 else F.linear(x, w)

    @staticmethod
    def rms(x, w): y = x.float(); return (y * torch.rsqrt(y.pow(2).mean(-1, keepdim=True) + 1e-5) * w).to(TIPO)

    def passo(s, h, pos, ini, masc):
        """Uma passagem pelo modelo; h: frases × sons × 1024. Escreve na memória a partir de ini."""
        B, q, _ = h.shape; N = B // 2; cos, sin = s.rot(h.float(), pos); cos, sin = cos[:, None].float(), sin[:, None].float(); fim = ini + q; at = []; L = s.linear
        def roda(x): x = x.float(); a, b = x[..., :32], x[..., 32:]; return (x * cos + torch.cat((-b, a), -1) * sin).to(TIPO)
        def corta(x): return x.view(B, q, 16, 64).transpose(1, 2)
        for i, c in enumerate(s.cam):
            x = s.rms(h, c[7]); Q = roda(corta(L(x, c[0]))); s.K[i][:, :, ini:fim] = roda(corta(L(x, c[1]))); s.V[i][:, :, ini:fim] = corta(L(x, c[2])); k, v = s.K[i][:, :, :fim], s.V[i][:, :, :fim]
            for a, b in s.CABECAS:
                if a == i: at.append(((Q[:N, b, -1:].float() @ k[:N, b].float().transpose(1, 2)) / 8).masked_fill(~masc[:N, 0, -1:, :fim], -1e9).softmax(-1)[:, 0])
            h = h + L(F.scaled_dot_product_attention(Q, k, v, attn_mask=masc[:, :, :, :fim]).transpose(1, 2).reshape(B, q, 1024), c[3])
            x = s.rms(h, c[8]); h = h + L(F.silu(L(x, c[4])) * L(x, c[5]), c[6])
        u = h[:, -1].float(); u = u * torch.rsqrt(u.pow(2).mean(-1, keepdim=True) + 1e-5) * s.norma; return u @ s.cabeca.T, torch.stack(at).mean(0)

    @torch.inference_mode()
    def gera(s, textos, semente=0, cfg=.5, temp=.8, rep=2.0, minp=.05):
        """Devolve, por frase: os sons, a letra em que ia em cada som, e como acabou ('fim' é o normal)."""
        t3, N = s.t3, len(textos); acaso = torch.Generator().manual_seed(semente); X = [torch.tensor(s.letras.ids(t)) for t in textos]
        S = [len(x) for x in X]; M, C = max(S), s.cond.shape[1]; pre = C + M + 2; B = 2 * N; lim = [int(25 * (len(t) / 8 + 2)) for t in textos]
        emb = torch.zeros(B, pre, 1024); ok = torch.zeros(B, pre, dtype=torch.bool); pos = torch.zeros(B, pre, dtype=torch.long); bos = t3.speech_emb.weight[INICIO] + t3.speech_pos_emb.emb.weight[0]
        for n, x in enumerate(X):
            p = M - len(x); pe = t3.text_pos_emb.emb.weight[:len(x)]
            for r, e in ((n, t3.text_emb.weight[x] + pe), (N + n, pe)): emb[r, p:p + C] = s.cond[0]; emb[r, p + C:p + C + len(x)] = e; emb[r, -2:] = bos; ok[r, p:] = True; pos[r, p:] = torch.arange(pre - p)
        tot = pre + max(lim) + 1; s.K, s.V = [[torch.zeros(B, 16, tot, 64, dtype=TIPO) for _ in s.cam] for _ in 'KV']; tudo = torch.ones(B, tot, dtype=torch.bool); tudo[:, :pre] = ok
        m0 = torch.tril(torch.ones(pre, pre, dtype=torch.bool))[None, None] & ok[:, None, None, :] | torch.eye(pre, dtype=torch.bool)[None, None]
        lg, at = s.passo(emb.to(TIPO), pos, 0, m0); usou = torch.zeros(N, lg.shape[1], dtype=torch.bool); usou[:, INICIO] = True
        sons, onde, como = [[] for _ in X], [[] for _ in X], [''] * N; vivo = [True] * N; letra = [0] * N; leu = [None] * N; ultimo = [None] * N
        for i in range(max(lim)):
            l = lg[:N] + cfg * (lg[:N] - lg[N:]); A = at.numpy()
            for n in range(N):
                if not vivo[n]: continue
                a = A[n, M - S[n] + C:M + C].copy(); a[i + 1:] = 0; aqui = int(a.argmax())
                if -4 < aqui - letra[n] < 7: letra[n] = aqui
                if leu[n] is None and letra[n] >= S[n] - 3: leu[n] = i
                if aqui < S[n] - 3 and S[n] > 5: l[n, FIM] = -2**15
                if a[-4:].sum() >= .4: ultimo[n] = i
                if leu[n] is not None: # depois de ler tudo, o que vier a seguir é inventado
                    if ultimo[n] is None: como[n] = 'perdeu-se' if i - leu[n] >= 12 else ''
                    elif i - ultimo[n] >= 5: como[n] = 'fim'
                if como[n]: l[n] = -2**15; l[n, FIM] = 2**15
                onde[n].append(letra[n])
            l = torch.where(usou, torch.where(l < 0, l * rep, l / rep), l) / temp; p = l.softmax(-1); x = torch.multinomial(p.masked_fill(p < minp * p.max(-1, keepdim=True).values, 0), 1, generator=acaso)[:, 0]
            for n in range(N):
                if vivo[n]:
                    if x[n] == FIM or i + 1 >= lim[n]: vivo[n] = False; como[n] = como[n] or ('fim' if x[n] == FIM else 'comprida')
                    else: sons[n].append(int(x[n])); usou[n, x[n]] = True
            if not any(vivo): break
            e = t3.speech_emb.weight[x] + t3.speech_pos_emb.emb.weight[i + 1]; lg, at = s.passo(torch.cat([e, e])[:, None].to(TIPO), pos[:, -1:] + 1 + i, pre + i, tudo[:, None, None, :pre + i + 1])
        s.K = s.V = None; return [((a[:u + 5], o[:u + 5]) if u is not None else (a, o)) + (c,) for a, o, c, u in zip(sons, onde, como, ultimo)]


class Onda:
    """Dos sons à onda, várias frases de cada vez, com a marca inaudível que diz que a voz foi feita por computador."""
    def __init__(s, s3, voz, passos=6):
        import perth
        s.s3, s.passos, s.marca = s3, passos, perth.PerthImplicitWatermarker(); n = min(125, voz['prompt_token'].shape[1])
        s.voz = dict(prompt_token=voz['prompt_token'][:, -n:], prompt_token_len=torch.tensor([n]), prompt_feat=voz['prompt_feat'][:, -2 * n:], prompt_feat_len=None, embedding=voz['embedding'])

    @torch.inference_mode()
    def faz(s, sons, estica):
        """estica(i, segundos) diz quanto a frase i se deve abrandar. Devolve [(onda, quanto se abrandou)]."""
        x, lim = [SILENCIO] * 3, []
        for t in sons: t = [k for k in t if k < 6561]; lim.append((len(x), len(x) + len(t))); x += t + [SILENCIO] * 8
        with torch.autocast('cpu', dtype=torch.bfloat16, enabled=BF16): mel = s.s3.flow_inference(torch.tensor(x)[None], ref_dict=dict(s.voz), n_cfm_timesteps=s.passos, finalize=True).float()
        M, R, p = [], [], 0
        for i, (a, b) in enumerate(lim):
            z = mel[:, :, 2 * (a - 2):2 * (b + 4)]; f = estica(i, (b - a) * .04); k = round(z.shape[2] * f); M.append(F.interpolate(z, size=k, mode='linear', align_corners=False) if k != z.shape[2] else z); R.append((p, p + k, f)); p += k
        w = s.s3.hift_inference(torch.cat(M, 2), None)[0]; w = np.asarray(s.marca.apply_watermark(w[0].float().numpy(), sample_rate=SR)); return [(w[a * 480:b * 480].copy(), f) for a, b, f in R]
