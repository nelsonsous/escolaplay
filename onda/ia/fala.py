# A voz da IA Livre no modo conversa do iPhone: o tiny-voca PT-PT 2.1.1, voz F07 (feminina, inventada, norma de Lisboa;
# Apache-2.0, https://huggingface.co/joserui/tiny-voca-pt-pt). Corre no CPU em ~0,1 s por frase.
# Corre com o Python do ambiente do tiny-voca (ONDA_IA_VOZ, por omissao ~/Library/Application Support/IA Livre/tiny-voca:
# venv/, codigo/ e pesos/). O janela.py arranca-o quando o iPhone pede a primeira frase e fala com ele por linhas JSON:
# entra {"texto": "..."}, sai {"wav": "<base64 de um WAV de 16 bits>"} ou {"erro": "..."}. Sai sozinho ao fim de
# ONDA_IA_VOZ_ESPERA s (600) sem pedidos.
import base64, io, json, os, select, sys, wave

os.environ.setdefault('TINY_VOCA_FRONTEND', 'pt')
VOZ = os.environ.get('ONDA_IA_VOZ_NOME') or 'F07'
ESPERA = int(os.environ.get('ONDA_IA_VOZ_ESPERA') or 600)


def wav(amostras, taxa):
    """float32 (ja abaixo de 1) -> bytes de um WAV mono de 16 bits."""
    import numpy as np
    b = io.BytesIO()
    with wave.open(b, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(taxa)
        w.writeframes((np.clip(amostras, -1, 1) * 32767).astype('<i2').tobytes())
    return b.getvalue()


def main(pesos):
    import torch
    from tiny_voca.infer import NothingToPronounce, limit_peak, load_model, speak_text
    torch.set_num_threads(4)
    modelo = load_model(pesos, 'cpu')
    taxa = modelo.config.sample_rate
    print(json.dumps({'pronta': True, 'voz': VOZ}), flush=True)
    while True:
        if not select.select([sys.stdin], [], [], ESPERA)[0]:
            return      # parado: devolve a memoria
        linha = sys.stdin.readline()
        if not linha:
            return
        try:
            texto = str(json.loads(linha).get('texto', ''))[:2000]
            with torch.inference_mode():
                onda, _ = speak_text(modelo, texto, VOZ, peak=None)
            r = {'wav': base64.b64encode(wav(limit_peak(onda).numpy(), taxa)).decode()}
        except NothingToPronounce:
            r = {'erro': 'nada para dizer'}
        except Exception as e:      # uma frase que falha nao para a voz
            r = {'erro': '%s: %s' % (type(e).__name__, e)}
        print(json.dumps(r), flush=True)


if __name__ == '__main__':
    main(sys.argv[1])
