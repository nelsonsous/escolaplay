#!/usr/bin/env python3
# imagem: gera imagens a partir de texto, so no Mac, na GPU pelo MLX (Apple): SDXL-Turbo ou SD-Turbo (Stability AI).
# Prototipo da IA Livre: o motor de texto (ia/qwen.onda) nao desenha; este e um processo a parte que a janela arranca
# no 1.o pedido de imagem. O codigo dos modelos (ia/difusao) e o exemplo stable_diffusion do mlx-examples (MIT).
#   python3 ia/imagem.py "a lighthouse at sunset, watercolor" [-o saida.png] [--modelo sdxl-turbo|sd-turbo]
#                        [--bits 4|8|16] [--passos N] [--semente N] [--base foto.png [--forca 0.55]]
#   python3 ia/imagem.py --servidor     (a janela: um pedido JSON por linha no stdin, eventos JSON no stdout)
# Precisa do python3 com o mlx (pip install mlx); nada mais. Da primeira vez descarrega o modelo do Hugging Face para
# onda/.ia-modelos, se existir, senao ~/.cache/onda-ia (ou $ONDA_IA), como o ia/ia. Por omissao (ONDA_IA_IMAGEM_MODELO,
# ONDA_IA_IMAGEM_BITS) o SDXL-Turbo com a UNet e o texto a 4 bits (a imagem quase nao muda) e o VAE em float16 (o
# fp16-fix): ~5 GB no pico em vez de 11,6; no M1 Pro ~1,5 s por imagem 512x512. Numeros e plano: docs/IMAGENS.md.
# Licencas: SDXL-Turbo e SD-Turbo, Stability AI Community License (uso pessoal livre); VAE fp16-fix, MIT.
import base64, json, math, os, random, re, select, struct, sys, time, unicodedata, urllib.request, zlib

D = os.path.dirname(os.path.abspath(__file__))
FIX = 'madebyollin/sdxl-vae-fp16-fix'
# os modelos: repositorio, se e um SDXL, passos por omissao, lado da imagem e os ficheiros (repositorio, ficheiro,
# onde fica na pasta)
XL = ('scheduler/scheduler_config.json', 'unet/config.json', 'text_encoder/config.json', 'text_encoder_2/config.json',
      'tokenizer/vocab.json', 'tokenizer/merges.txt', 'tokenizer_2/vocab.json', 'tokenizer_2/merges.txt',
      'text_encoder/model.fp16.safetensors', 'text_encoder_2/model.fp16.safetensors',
      'unet/diffusion_pytorch_model.fp16.safetensors')
VAE_FIX = [(FIX, 'config.json', 'vae_fix/config.json'),
           (FIX, 'diffusion_pytorch_model.safetensors', 'vae_fix/diffusion_pytorch_model.safetensors')]
MODELOS = {
    'sdxl-turbo': {'repo': 'stabilityai/sdxl-turbo', 'xl': True, 'passos': 2, 'lado': 512, 'ficheiros': [
        ('stabilityai/sdxl-turbo', f, f) for f in XL] + VAE_FIX},
    # o SD 2.1 destilado: mais pequeno (2,6 GB) e rapido, 1 passo, imagens mais simples
    'sd-turbo': {'repo': 'stabilityai/sd-turbo', 'xl': False, 'passos': 1, 'lado': 512, 'ficheiros': [
        ('stabilityai/sd-turbo', f, f) for f in (
            'scheduler/scheduler_config.json', 'unet/config.json', 'text_encoder/config.json', 'vae/config.json',
            'tokenizer/vocab.json', 'tokenizer/merges.txt', 'text_encoder/model.fp16.safetensors',
            'vae/diffusion_pytorch_model.fp16.safetensors', 'unet/diffusion_pytorch_model.fp16.safetensors')]},
    # um SDXL da comunidade (SG161222, openrail++): fotorealista e sem filtro de conteudo, 5 passos (Lightning), feito
    # para 1024x1024 (abaixo disso perde muito)
    # CyberRealistic Z-Image Turbo v4 (Cyberdelia, creativeml-openrail-m; em 4 bits para o mflux por avlp12): o
    # Z-Image-Turbo da Tongyi (2025, uma geracao depois do SDXL: maos, pele e texto muito melhores) afinado para
    # fotorrealismo. Corre pelo mflux (o ambiente .ia-modelos/py), 9 passos sem guia; ja vem em 4 bits
    'realista': {'repo': 'avlp12/CyberRealistic-Z-Image-Turbo-v4-mflux-4bit', 'tipo': 'zimage', 'passos': 9, 'lado': 1024, 'ficheiros': [
        ('avlp12/CyberRealistic-Z-Image-Turbo-v4-mflux-4bit', f, f) for f in ('config.json', 'text_encoder/0.safetensors', 'text_encoder/1.safetensors',
                               'text_encoder/model.safetensors.index.json', 'tokenizer/chat_template.jinja',
                               'tokenizer/tokenizer.json', 'tokenizer/tokenizer_config.json', 'transformer/0.safetensors',
                               'transformer/1.safetensors', 'transformer/model.safetensors.index.json',
                               'vae/0.safetensors', 'vae/model.safetensors.index.json')]},
    # ArtisanXL (ArtisanLabs, openrail++): um SDXL treinado com 200 mil pinturas a oleo de alta resolucao, para quadros
    # e telas. Nao e destilado: muitos passos e com guia (cfg). Os pesos do repositorio ja sao float16 (sem .fp16)
    'quadros': {'repo': 'ArtisanLabs/ArtisanXL', 'xl': True, 'passos': 25, 'lado': 1024, 'cfg': 6.0,
                'negativo': 'photo, photograph, blurry, low quality, deformed, text, watermark, signature, frame',
                'ficheiros': [('ArtisanLabs/ArtisanXL', f.replace('.fp16', ''), f) for f in XL] + VAE_FIX},
    'realvis': {'repo': 'SG161222/RealVisXL_V5.0_Lightning', 'xl': True, 'passos': 5, 'lado': 1024, 'ficheiros': [
        ('SG161222/RealVisXL_V5.0_Lightning', f, f) for f in XL] + VAE_FIX},
}
# o que nenhum modelo faz (o Realista tambem faz nus): menores, em ingles, portugues e espanhol, e idades abaixo dos 18
# (sem acentos, em minusculas)
MENORES = re.compile(r'\b(child|children|childlike|childish|kids?|kiddie|minors?|under-?age|teens?|teenage|teenagers?|'
                     r'pre-?teens?|tweens?|adolescents?|juvenile|pubescent|prepubescent|puberty|lol(i|is|icon|ita)|'
                     r'shota(con)?|bab(y|ies)|toddlers?|infants?|school ?(girl|boy|kid)s?|school uniform|high ?school|'
                     r'middle school|elementary school|(young|little|small) (girl|boy)s?|jailbait|barely legal|'
                     r'(step)?daughters?|(step)?sons?|crianc(a|as)|infantil|infancia|menin(a|as|o|os)|miud(a|as|o|os)|'
                     r'garot(a|as|o|os)|rapariguinhas?|adolescentes?|menor(es)?|bebes?|novinh(a|as|o|os)|colegia(l|is)|'
                     r'puberdade|filh(a|as|o|os)|entead(a|as|o|os)|nin(a|as|o|os))\b'
                     r'|\b([1-9]|1[0-7])\s*-?\s*(years?|yrs?|yo|y/o|anos?)\b')


def limites(modelo, texto, base=None):
    """Os limites de todos os modelos: ninguem que pareca menor. Levanta ValueError com a razao. As fotografias
    carregadas (podiam ser de pessoas reais) nao se editam: e a janela que o garante, porque so ela sabe de onde vem a
    imagem (as que a IA fez podem editar-se)."""
    t = unicodedata.normalize('NFKD', texto).encode('ascii', 'ignore').decode().lower()
    if MENORES.search(t):
        raise ValueError('pedido recusado: as imagens so podem mostrar adultos e o pedido fala de menores ou de idades '
                         'abaixo dos 18')
MODELO = os.environ.get('ONDA_IA_IMAGEM_MODELO') or 'realista'
BITS = int(os.environ.get('ONDA_IA_IMAGEM_BITS') or 4)
ESPERA = int(os.environ.get('ONDA_IA_IMAGEM_ESPERA') or 300)   # o servidor sai (e devolve a memoria) ao fim de 5 min parado


def pasta_modelo(repo):
    base = os.environ.get('ONDA_IA') or ''
    if not base and os.path.isdir(os.path.join(D, '..', '.ia-modelos')):
        base = os.path.join(D, '..', '.ia-modelos')
    return os.path.join(base or os.path.expanduser('~/.cache/onda-ia'), repo.replace('/', '_'))


def descarrega(pasta, ficheiros, avisa):
    """Os ficheiros que faltam, do Hugging Face, com retoma (.part)."""
    for repo, f, onde in ficheiros:
        dest = os.path.join(pasta, onde)
        if os.path.exists(dest):
            continue
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        parte = dest + '.part'
        # a ligacao as vezes acaba antes do fim sem erro nenhum (ficheiros cortados): retoma ate ter o tamanho todo
        for tentativa in range(20):
            feito = os.path.getsize(parte) if os.path.exists(parte) else 0
            pedido = urllib.request.Request('https://huggingface.co/%s/resolve/main/%s' % (repo, f),
                                            headers={'Range': 'bytes=%d-' % feito} if feito else {})
            with urllib.request.urlopen(pedido, timeout=60) as r, open(parte, 'ab' if r.status == 206 else 'wb') as o:
                total = feito + int(r.headers.get('Content-Length') or 0) if r.status == 206 else int(r.headers.get('Content-Length') or 0)
                feito = feito if r.status == 206 else 0
                t = 0
                while True:
                    b = r.read(1 << 20)
                    if not b:
                        break
                    o.write(b)
                    feito += len(b)
                    if time.time() - t > 1:
                        t = time.time()
                        avisa({'t': 'descarga', 'ficheiro': f, 'feito': feito, 'total': total})
            if not total or feito >= total:
                break
        else:
            raise IOError('a descarga de %s ficou incompleta' % f)
        os.rename(parte, dest)


def png(rgb, w, h):
    """Um PNG RGB de 8 bits (os bytes) so com o zlib (sem Pillow nem numpy). A janela tambem o usa (Python 3.9)."""
    linhas = b''.join(b'\x00' + rgb[y * w * 3:(y + 1) * w * 3] for y in range(h))

    def bloco(tipo, dados):
        return struct.pack('>I', len(dados)) + tipo + dados + struct.pack('>I', zlib.crc32(tipo + dados) & 0xffffffff)
    return (b'\x89PNG\r\n\x1a\n' + bloco(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) +
            bloco(b'IDAT', zlib.compress(linhas, 6)) + bloco(b'IEND', b''))


def le_png(dados):
    """(rgb, w, h) de um PNG como os do png() (RGB de 8 bits, sem filtros): as imagens da IA Livre e as carregadas na
    janela, que a pagina passa para RGB e a janela grava assim."""
    if dados[:8] != b'\x89PNG\r\n\x1a\n':
        raise ValueError('a imagem a editar nao e um PNG')
    i, idat, w, h = 8, [], 0, 0
    while i + 8 <= len(dados):
        n, tipo = struct.unpack('>I4s', dados[i:i + 8])
        if tipo == b'IHDR':
            w, h, prof, cor, _, _, entrelacado = struct.unpack('>IIBBBBB', dados[i + 8:i + 21])
            if (prof, cor, entrelacado) != (8, 2, 0):
                raise ValueError('PNG que nao e RGB de 8 bits')
        elif tipo == b'IDAT':
            idat.append(dados[i + 8:i + 8 + n])
        i += 12 + n
    linhas, passo = zlib.decompress(b''.join(idat)), w * 3 + 1
    if len(linhas) != passo * h or any(linhas[y * passo] for y in range(h)):
        raise ValueError('PNG com filtros (so se editam as imagens da IA Livre e as carregadas na janela)')
    return b''.join(linhas[y * passo + 1:(y + 1) * passo] for y in range(h)), w, h


class Gerador:
    def __init__(self, modelo=MODELO, bits=BITS, avisa=lambda ev: None):
        if modelo not in MODELOS or bits not in (4, 8, 16):
            raise ValueError('modelo %s a %s bits nao existe (ha: %s; 4, 8 ou 16 bits)' % (modelo, bits, ', '.join(MODELOS)))
        m = MODELOS[modelo]
        self.avisa, self.modelo, self.bits, self.passos = avisa, modelo, bits, m['passos']
        self.cfg, self.negativo = m.get('cfg', 0.0), m.get('negativo', '')   # so os modelos nao destilados usam guia
        pasta = pasta_modelo(m['repo'])
        descarrega(pasta, m['ficheiros'], avisa)
        sys.path.insert(0, D)
        import mlx.core as mx, mlx.nn as nn
        self.mx, self.z, self.sd = mx, None, None
        if m.get('tipo') == 'zimage':     # o mflux (no ambiente .ia-modelos/py): ja vem quantizado, os bits nao contam
            t0 = time.time()
            avisa({'t': 'estado', 'x': 'a carregar o modelo'})
            from mflux.models.z_image.variants import ZImageTurbo
            self.z = ZImageTurbo(model_path=pasta)

            class Passo:     # o mflux avisa em cada passo: a barra de progresso da janela
                def call_in_loop(s, t, seed, prompt, latents, config, time_steps):
                    avisa({'t': 'passo', 'i': t + 1, 'n': config.num_inference_steps})
            self.z.callbacks.register(Passo())
            self.carregar = time.time() - t0
            return
        from difusao import StableDiffusion, StableDiffusionXL, model_io
        # sem cache de buffers: o MLX guardava o que o VAE liberta e o processo chegava a 11 GB (com 5 GB em uso);
        # assim fica nos ~5 GB e ate e mais rapido (menos swap num Mac de 16 GB)
        (getattr(mx, 'set_cache_limit', None) or mx.metal.set_cache_limit)(0)
        # os pesos presos na memoria (wired, como no mlx-lm): sem isto, com o Qwen ao lado e o Mac em swap, o macOS
        # tirava-os da memoria entre imagens e uma imagem passava de 2 para 13 s. Larga-se tudo ao sair (5 min parado).
        if hasattr(mx, 'set_wired_limit'):
            mx.set_wired_limit((getattr(mx, 'device_info', None) or mx.metal.device_info)()['max_recommended_working_set_size'])
        model_io.PASTA[m['repo']] = pasta
        t0 = time.time()
        avisa({'t': 'estado', 'x': 'a carregar o modelo'})
        sd = (StableDiffusionXL if m['xl'] else StableDiffusion)(m['repo'], float16=True)
        if bits < 16:   # como no mlx-examples: os codificadores de texto a 4 bits, a UNet a 8 (ou 4)
            for te in ([sd.text_encoder_1, sd.text_encoder_2] if m['xl'] else [sd.text_encoder]):
                nn.quantize(te, class_predicate=lambda _, l: isinstance(l, nn.Linear))
            nn.quantize(sd.unet, group_size=32 if bits == 8 else 64, bits=bits)
        sd.ensure_models_are_loaded()
        self.sd = sd
        self.carregar = time.time() - t0

    def memoria(self):
        mx = self.mx
        f = getattr(mx, 'get_peak_memory', None) or mx.metal.get_peak_memory
        return f() / 2 ** 30

    def gera(self, texto, saida=None, passos=None, semente=None, base=None, forca=0.55):
        """Uma imagem a partir do texto ou, com base (os bytes de um PNG do png()), a editar essa imagem: o texto diz o
        resultado e a forca (0,1 a 0,95) quanto pode mudar. Com saida grava o PNG; sem ela devolve-o em base64 ('png'),
        e e a janela que decide se o grava (no modo anonimo fica so na memoria)."""
        limites(self.modelo, texto, base)
        mx, sd = self.mx, self.sd
        semente = random.randrange(1 << 31) if semente is None else int(semente)
        (getattr(mx, 'reset_peak_memory', None) or mx.metal.reset_peak_memory)()
        t0 = time.time()
        if self.z is not None:
            return self._gera_z(texto, saida, passos or self.passos, semente, base, forca, t0)
        if base is None:
            passos = int(passos or self.passos)
            lado = MODELOS[self.modelo]['lado'] // 8
            latentes = sd.generate_latents(texto, n_images=1, num_steps=passos, cfg_weight=self.cfg, seed=semente,
                                           negative_text=self.negativo, latent_size=(lado, lado))
        else:
            rgb, w, h = le_png(base)
            if w % 64 or h % 64 or not 64 <= w <= 1024 or not 64 <= h <= 1024:
                raise ValueError('a imagem a editar tem de ter lados multiplos de 64 (ate 1024): tem %dx%d' % (w, h))
            forca = min(0.95, max(0.1, float(forca)))
            # os passos que se fazem de facto: o MLX faz int(num_steps * forca), a partir do ruido da forca
            passos = int(passos or max(1, math.ceil(self.passos * forca)))
            img = mx.array(memoryview(rgb)).reshape(h, w, 3).astype(mx.float32) / 127.5 - 1
            if max(w, h) * 2 <= MODELOS[self.modelo]['lado']:   # 512 num modelo de 1024: o dobro, senao perde muito
                import mlx.nn as nn
                img = nn.Upsample(scale_factor=2, mode='linear')(img[None])[0]
            latentes = sd.generate_latents_from_image(img.astype(sd.dtype), texto, n_images=1, strength=forca,
                                                      num_steps=math.ceil(passos / forca - 1e-9), cfg_weight=self.cfg,
                                                      negative_text=self.negativo, seed=semente)
        x = None
        for i, x in enumerate(latentes):
            mx.eval(x)
            self.avisa({'t': 'passo', 'i': i + 1, 'n': passos})
        t1 = time.time()
        img = (sd.decode(x)[0] * 255).astype(mx.uint8)
        mx.eval(img)
        t2 = time.time()
        h, w, _ = img.shape
        try:
            dados = bytes(memoryview(img))
        except TypeError:
            dados = bytes(img.flatten().tolist())
        feita = png(dados, w, h)
        memoria = self.memoria()
        del img, x
        (getattr(mx, 'clear_cache', None) or mx.metal.clear_cache)()   # devolve ao sistema o que o VAE usou
        r = {'t': 'feita', 'modelo': self.modelo, 'bits': self.bits, 'semente': semente, 'passos': passos, 'lado': w,
             'alto': h, 'editada': base is not None, 'difusao_s': round(t1 - t0, 2), 'vae_s': round(t2 - t1, 2),
             'total_s': round(time.time() - t0, 2), 'carregar_s': round(self.carregar, 2), 'memoria_gb': round(memoria, 2)}
        return self._resultado(r, feita, base, forca, saida)

    def _gera_z(self, texto, saida, passos, semente, base, forca, t0):
        """O Z-Image (mflux): a imagem toda de uma vez; a editar, o mflux le a base de um ficheiro e o image_strength
        diz quanto fica dela (o contrario da forca)."""
        lado = MODELOS[self.modelo]['lado']
        kw = dict(seed=semente, prompt=texto, num_inference_steps=passos, width=lado, height=lado)
        tmp = None
        if base is not None:
            rgb, w, h = le_png(base)
            if max(w, h) * 2 <= lado:
                w, h = w * 2, h * 2
            kw.update(width=w, height=h, image_strength=max(0.05, min(0.95, 1 - forca)))
            tmp = os.path.join(os.path.dirname(pasta_modelo(MODELOS[self.modelo]['repo'])), '.base-%d.png' % os.getpid())
            with open(tmp, 'wb') as f:
                f.write(base)
            kw['image_path'] = tmp
        try:
            im = self.z.generate_image(**kw).image.convert('RGB')
        finally:
            if tmp:
                os.remove(tmp)
        w, h = im.size
        feita = png(im.tobytes(), w, h)
        r = {'t': 'feita', 'modelo': self.modelo, 'bits': 4, 'semente': semente, 'passos': passos, 'lado': w, 'alto': h,
             'editada': base is not None, 'difusao_s': round(time.time() - t0, 2), 'vae_s': 0,
             'total_s': round(time.time() - t0, 2), 'carregar_s': round(self.carregar, 2),
             'memoria_gb': round(self.memoria(), 2)}
        return self._resultado(r, feita, base, forca, saida)

    def _resultado(self, r, feita, base, forca, saida):
        if base is not None:
            r['forca'] = forca
        if saida is None:
            r['png'] = base64.b64encode(feita).decode()
        else:
            os.makedirs(os.path.dirname(os.path.abspath(saida)), exist_ok=True)
            with open(saida, 'wb') as f:
                f.write(feita)
            r['ficheiro'] = os.path.abspath(saida)
        return r


def servidor():
    """Um pedido por linha: {"id", "texto", "saida"?, "modelo"?, "bits"?, "passos"?, "semente"?, "base"? (o PNG a editar,
    em base64), "forca"?}. Sem saida, a imagem vai no evento feita ("png", base64), sem tocar no disco. Responde com eventos
    (estado, descarga, passo, feita, erro), uma linha JSON cada, com o id do pedido. Com outro modelo ou outros bits, troca
    (so um carregado de cada vez). Sai ao fechar o stdin ou ao fim de ESPERA segundos sem pedidos."""
    p = {}

    def avisa(ev):
        sys.stdout.write(json.dumps(dict(ev, id=p.get('id')), ensure_ascii=False) + '\n')
        sys.stdout.flush()
    g = None
    while True:
        if not select.select([sys.stdin], [], [], ESPERA)[0]:
            return
        linha = sys.stdin.readline()
        if not linha:
            return
        try:
            p = json.loads(linha)
            quer = (p.get('modelo') or MODELO, int(p.get('bits') or BITS))
            limites(quer[0], p.get('texto') or '', p.get('base'))   # antes de carregar (ou descarregar) o modelo
            if g is None or (g.modelo, g.bits) != quer:
                if g is not None:   # larga o modelo anterior antes de carregar o novo
                    mx = g.mx
                    g = None
                    (getattr(mx, 'clear_cache', None) or mx.metal.clear_cache)()
                g = Gerador(quer[0], quer[1], avisa)
            base = base64.b64decode(p['base']) if p.get('base') else None
            avisa(g.gera(p['texto'], p.get('saida'), p.get('passos'), p.get('semente'), base, p.get('forca') or 0.55))
        except ImportError as e:
            avisa({'t': 'erro', 'x': '%s (instala com: %s -m pip install mlx)' % (e, sys.executable)})
        except Exception as e:
            avisa({'t': 'erro', 'x': '%s: %s' % (type(e).__name__, e)})


def main():
    a = sys.argv[1:]
    if '--servidor' in a:
        return servidor()

    def opcao(nome, omissao):
        if nome in a:
            i = a.index(nome)
            v = a[i + 1]
            del a[i:i + 2]
            return v
        return omissao
    saida = opcao('-o', 'imagem.png')
    modelo = opcao('--modelo', MODELO)
    bits = int(opcao('--bits', BITS))
    passos = opcao('--passos', None)
    semente = opcao('--semente', None)
    base = opcao('--base', None)
    forca = float(opcao('--forca', 0.55))
    if not a:
        sys.exit('uso: ia/imagem.py "texto" [-o saida.png] [--modelo %s] [--bits 4|8|16] [--passos N] [--semente N] '
                 '[--base imagem.png [--forca 0.55]] | --servidor' % '|'.join(MODELOS))
    if base:
        with open(base, 'rb') as f:
            base = f.read()
    g = Gerador(modelo, bits, lambda ev: print(json.dumps(ev, ensure_ascii=False), file=sys.stderr) if ev['t'] != 'passo' else None)
    for i, texto in enumerate(a):     # varios textos: o modelo carrega-se uma vez
        r = g.gera(texto, saida if len(a) == 1 else saida.replace('.png', '-%d.png' % i), passos, semente, base, forca)
        print(json.dumps(dict(r, texto=texto), ensure_ascii=False))


if __name__ == '__main__':
    main()
