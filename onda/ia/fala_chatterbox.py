# «A minha voz» no modo conversa do iPhone: o Chatterbox Multilingual pt-PT (Resemble AI, MIT; afinado para o portugues
# de Portugal) a falar com a voz de uma gravacao do proprio Nelson. A gravacao faz-se na janela do Mac e fica so no Mac
# (nunca a voz de outra pessoa). O audio leva a marca de agua inaudivel da Resemble (Perth), que o identifica como voz
# sintetica. Corre com o Python do ambiente do Chatterbox (ONDA_IA_CHATTERBOX, por omissao ~/Library/Application
# Support/IA Livre/chatterbox: venv/, codigo/ e modelos/) e fala como o fala.py, por linhas JSON: entra
# {"texto": "..."}, sai {"wav": "<base64 de um WAV de 16 bits>"} ou {"erro": "..."}. Sai sozinho ao fim de
# ONDA_IA_VOZ_ESPERA s (600) sem pedidos.
import base64, json, os, re, select, sys

from fala import ESPERA, wav

PASTA = os.environ.get('ONDA_IA_CHATTERBOX') or os.path.expanduser('~/Library/Application Support/IA Livre/chatterbox')


def carrega(referencia):
    """O modelo (na GPU, se houver) com a voz tirada da gravacao."""
    import torch
    sys.path.insert(0, os.path.join(PASTA, 'codigo'))
    from chatterbox.src.chatterbox.tts import ChatterboxTTS
    disp = 'mps' if torch.backends.mps.is_available() else 'cpu'
    modelo = ChatterboxTTS.from_local(os.path.join(PASTA, 'modelos'), disp)
    modelo.prepare_conditionals(referencia, exaggeration=0.5)
    if disp == 'mps':   # o T3 em float16: metade da memoria (4,4 GB em vez de ~6) e menos swap ao lado do motor da IA
        modelo.t3.half()
        for k, v in vars(modelo.conds.t3).items():
            if torch.is_tensor(v) and v.is_floating_point():
                setattr(modelo.conds.t3, k, v.half())
    return modelo


def diz(modelo, texto):
    """float32 a modelo.sr (24 kHz): frase a frase (ate 300 letras cada), com uma pausa curta entre elas."""
    import numpy as np
    import torch
    partes = []
    for frase in [f.strip() for f in re.split(r'(?<=[.!?;:])\s+', texto) if f.strip()]:
        with torch.inference_mode():
            onda = modelo.generate(frase[:300], language_id='pt', exaggeration=0.5, cfg_weight=0.5, temperature=0.8)
        partes += [onda.squeeze(0).float().cpu().numpy(), np.zeros(modelo.sr // 5, dtype=np.float32)]
    if not partes:
        return None
    audio = np.concatenate(partes)
    pico = float(np.abs(audio).max()) or 1.0
    return audio * min(1.0, 0.95 / pico)


def main(referencia):
    saida = os.fdopen(os.dup(1), 'w')   # as linhas JSON; o que a biblioteca escrever no stdout vai para o stderr
    os.dup2(2, 1)
    sys.stdout = sys.stderr
    modelo = carrega(referencia)
    diz(modelo, 'Olá.')       # aquece a GPU (a primeira frase paga as compilacoes)
    print(json.dumps({'pronta': True, 'voz': 'minha'}), file=saida, flush=True)
    while True:
        if not select.select([sys.stdin], [], [], ESPERA)[0]:
            return      # parado: devolve a memoria
        linha = sys.stdin.readline()
        if not linha:
            return
        try:
            audio = diz(modelo, str(json.loads(linha).get('texto', ''))[:2000])
            r = {'wav': base64.b64encode(wav(audio, modelo.sr)).decode()} if audio is not None else {'erro': 'nada para dizer'}
        except Exception as e:      # uma frase que falha nao para a voz
            r = {'erro': '%s: %s' % (type(e).__name__, e)}
        print(json.dumps(r), file=saida, flush=True)


if __name__ == '__main__':
    main(sys.argv[1])
