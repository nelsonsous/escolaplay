#!/usr/bin/env python3
# janela: a IA Livre numa janela propria (em vez do Terminal). Um servidor so em 127.0.0.1 que arranca o motor em Onda
# (ia/ia, pelo stdin/stdout, como no Terminal) e uma pagina (ia/janela.html) com a conversa a correr, o botao do
# pensamento e o botao de parar. Abre-se numa janela do Chrome sem barras (--app); fechar a janela fecha tudo.
#   python3 ia/janela.py [modelo]       (por omissao $ONDA_IA_MODELO ou livre9; ia/app instala a app que o chama)
# Nada sai do Mac: o servidor so escuta em 127.0.0.1, exige uma chave aleatoria e nao faz pedidos para fora. O botao
# iPhone da janela liga (se se quiser) um segundo servidor na rede de casa, com um codigo guardado no Mac (classe Rede).
# So usa a biblioteca padrao do Python 3 (o do macOS chega).
import base64, codecs, concurrent.futures, http.server, json, math, os, queue, re, secrets, shutil, signal, socket, socketserver
import io, select, subprocess, sys, threading, time, unicodedata, wave
import urllib.parse, urllib.request

D = os.path.dirname(os.path.abspath(__file__))
O = os.path.dirname(D)
# instrucoes de sistema (ONDA_IA_SISTEMA muda-as; vazio = nenhumas, como o modelo original)
SISTEMA = os.environ.get('ONDA_IA_SISTEMA', 'És um assistente útil, direto e honesto. Responde sempre em português de '
                         'Portugal (nunca do Brasil: tu, estás, ecrã, telemóvel, autocarro), a não ser que te escrevam '
                         'noutra língua. Sê claro e vai ao essencial; usa listas ou tabelas quando ajudam.')
# a internet (ia/net.py: noticias, bolsa, paginas, Wikipedia): o modelo pede as ferramentas e a janela corre-as
sys.path.insert(0, D)
import net


_LER = threading.Lock()


def _swift(nome):
    """O executavel de um ia/<nome>.swift (ler: o Vision do macOS le o texto da imagem; qr: o codigo QR para o iPhone):
    compila-o da primeira vez (swiftc). O trinco: o aquecimento ao arrancar e uma imagem anexada logo a seguir nao
    compilam os dois ao mesmo tempo."""
    fonte, pasta = os.path.join(D, nome + '.swift'), os.path.expanduser('~/Library/Caches/IA Livre')
    b = os.path.join(pasta, nome)
    with _LER:
        if not os.path.exists(b) or os.path.getmtime(b) < os.path.getmtime(fonte):
            os.makedirs(pasta, exist_ok=True)
            subprocess.run(['swiftc', '-O', '-module-cache-path', os.path.join(pasta, 'mc'), fonte, '-o', b + '.tmp'],
                           capture_output=True, timeout=600, check=True)
            os.replace(b + '.tmp', b)
    return b


def aquece_ler():
    """Ao arrancar, em segundo plano: compila o leitor (da 1.a vez leva minutos) e le uma imagem pequena (o Vision
    prepara os modelos dele), para a primeira imagem anexada ser lida logo."""
    try:
        anexo_lido(gerador.png(bytes([255]) * (64 * 64 * 3), 64, 64))
    except Exception:
        pass


def anexo_lido(dados):
    """Uma imagem anexada a uma mensagem, lida pelo Mac, em texto para o Qwen (que nao ve imagens)."""
    try:
        caminho = os.path.join(os.path.expanduser('~/Library/Caches/IA Livre'), 'anexo-' + secrets.token_hex(4))
        os.makedirs(os.path.dirname(caminho), exist_ok=True)
        with open(caminho, 'wb') as f:
            f.write(dados)
        try:
            r = json.loads(subprocess.run([_swift('ler'), caminho], capture_output=True, timeout=300, check=True).stdout)
        finally:
            os.remove(caminho)
    except (OSError, ValueError, subprocess.SubprocessError) as e:
        return ('[O utilizador anexou uma imagem, mas o Mac não a conseguiu ler (%s). Diz-lhe isso e não inventes o '
                'que a imagem mostra.]\n\n' % e)
    partes = ['[O utilizador anexou uma imagem. Tu não a vês: o Mac leu-a por ti com o reconhecimento de texto.']
    if r.get('texto'):
        partes.append('Texto na imagem, de cima para baixo (‹ = encostado à esquerda, › = à direita; numa conversa '
                      'de mensagens, › é normalmente quem tirou a captura e ‹ a outra pessoa):\n' + r['texto'][:8000])
    else:
        partes.append('A imagem não tem texto legível.')
    if r.get('etiquetas'):
        partes.append('O que se vê (etiquetas automáticas, em inglês): ' + ', '.join(r['etiquetas']))
    partes.append('Responde ao que o utilizador pergunta sobre a imagem, sem fazer nenhuma imagem nova.]')
    return '\n'.join(partes) + '\n\n'
import imagem as gerador     # so o png(): o mlx so se importa no processo do gerador
WEB = os.environ.get('ONDA_IA_WEB', '1') != '0'
VOLTAS = 5      # rondas de ferramentas por mensagem, no maximo
DIAS = ('segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado', 'domingo')
MESES = ('janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro',
         'novembro', 'dezembro')


def sistema():
    """As instrucoes do motor: as de cima e, com a internet, as ferramentas e a data de hoje."""
    if not WEB:
        return SISTEMA
    h = time.localtime()
    return net.sistema((SISTEMA + ' ' if SISTEMA else '') + '(Data de hoje, para quando precisares dela: %s, %d de %s de %d; não a menciones sem razão.) Tens acesso à internet pelas '
                       'ferramentas, mas só as usas quando a pergunta precisa delas: a cumprimentos, agradecimentos e '
                       'conversa normal respondes logo, sem pesquisar. Para perguntas sobre a atualidade, notícias, preços, bolsa ou qualquer coisa que '
                       'possa ter mudado depois de 2025, usa as ferramentas antes de responder (várias, se for preciso: '
                       'por exemplo bolsa e depois noticias, ou noticias e depois pagina para ler um artigo); não peças '
                       'licença para pesquisar e não inventes o que não encontrares. No fim, diz as fontes (nome e '
                       'data).' % (DIAS[h.tm_wday], h.tm_mday, MESES[h.tm_mon - 1], h.tm_year))


def descreve(nome, a):
    """Uma linha para a janela: o que o modelo foi ver."""
    v = {'pesquisa': 'a pesquisar: %s' % a.get('consulta', ''), 'noticias': 'notícias: %s' % (a.get('tema') or 'destaques'),
         'pagina': 'a ler: %s' % a.get('url', ''), 'bolsa': 'bolsa: %s' % a.get('simbolo', ''),
         'wikipedia': 'Wikipédia: %s' % a.get('tema', ''), 'imagem': 'imagem: %s' % a.get('descricao', '')
         }.get(nome, '%s %s' % (nome, a))
    return v[:160]


def executa(ia, nome, a):
    """Uma ferramenta: a imagem e o gerador de imagens (a parte); as outras sao as da internet (ia/net.py)."""
    if nome == 'imagem':
        if not imagens.escolha['ligadas']:    # o interruptor «Imagens na conversa» (desligado por omissao)
            return ('Não fizeste nenhuma imagem: as imagens estão desligadas. Responde só com texto, sem descrever '
                    'imagens; se o utilizador pediu uma, diz-lhe numa frase que as ligue no menu, em «Imagens na conversa».')
        return imagens.pela_ia(ia, ' '.join(str(a.get('descricao') or '').split())[:1000])
    return net.executa(nome, a)


def resposta(r):
    """O resultado de uma ferramenta para o motor: sem bytes de controlo (o 24 para, o 31 e mudanca de linha) e sem as
    marcas das ferramentas, que viram tokens especiais."""
    r = ''.join(c for c in r.replace('\t', ' ').replace('\r', '') if c == '\n' or c >= ' ')
    return '<tool_response>\n' + re.sub(r'</?tool_(call|response)>', '', r).strip() + '\n</tool_response>'


# os modelos de texto que a janela deixa escolher (os dois Qwen3.5 sem censura: pensam e usam as ferramentas); a
# escolha fica guardada. O 1.o uso de um modelo descarrega-o e prepara-o (minutos).
MODELOS = {'livre9': 'Qwen3.5 9B sem censura'}     # o 4B saiu em 2026-12-08 (o 9B corre bem em 16 GB)
ESCOLHA = os.path.expanduser('~/Library/Application Support/IA Livre/modelo')


def modelo_guardado():
    try:
        with open(ESCOLHA) as f:
            m = f.read().strip()
        return m if m in MODELOS else ''
    except OSError:
        return ''


MODELO = (next((a for a in sys.argv[1:] if not a.startswith('--')), '') or os.environ.get('ONDA_IA_MODELO') or
          modelo_guardado() or 'livre9')

# o desempenho: quanto do Mac o motor usa. max = GPU + os nucleos todos; leve = GPU + so os nucleos de eficiencia
# (prioridade de fundo: o Mac fica livre, a pergunta demora mais); cpu = sem GPU. Fica guardado; trocar reinicia o motor.
DESEMPENHOS = {'max': ([], {}), 'leve': (['/usr/sbin/taskpolicy', '-b'], {}), 'cpu': ([], {'ONDA_IA_GPU': '0'})}
ESCOLHA_DES = os.path.join(os.path.dirname(ESCOLHA), 'desempenho')


def desempenho_guardado():
    try:
        with open(ESCOLHA_DES) as f:
            d = f.read().strip()
        return d if d in DESEMPENHOS else ''
    except OSError:
        return ''


DESEMPENHO = next((d for d in (os.environ.get('ONDA_IA_DESEMPENHO'), desempenho_guardado()) if d in DESEMPENHOS), 'max')
PORTA = int(os.environ.get('ONDA_IA_PORTA') or 47615)
# o servico de fundo do Mac (ia/fundo.sh, pelo launchd): sem janela; o modelo so carrega com alguem ligado (o iPhone ou
# uma janela) e fecha-se DORME segundos depois de o ultimo sair, para devolver a memoria
FUNDO = '--fundo' in sys.argv
DORME = float(os.environ.get('ONDA_IA_DORME') or 600)
PASTA = os.path.expanduser('~/Library/Application Support/IA Livre')
ESTADO = os.path.join(PASTA, 'janela.json')
REDE = os.path.join(PASTA, 'rede.json')     # o iPhone: {"ligada": ..., "fora": ..., "codigo": ...}, so o dono o le
TUNEL = os.path.join(PASTA, 'tunel.token')  # fora de casa: o token do Cloudflare Tunnel (privado, so o dono o le)
PORTA_REDE = int(os.environ.get('ONDA_IA_PORTA_REDE') or 47650)   # fixa: o atalho no ecra do iPhone guarda-a
CONVERSAS = os.path.join(PASTA, 'conversas')    # as conversas gravadas, uma por ficheiro (so o dono as le)
NOME_CONVERSA = re.compile(r'\d{8}-\d{6}(-\d+)?')
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
# um ciclo sem fim na resposta: o mesmo pedaco (1 a 40 caracteres, com uma letra) 10 vezes seguidas no fim
CICLO = re.compile(r'([\s\S]{1,40}?)\1{9,}$')
PARAR = b'\x18'   # o motor (ia/qwen.onda) le-o entre tokens: no pensamento passa a responder, na resposta acaba


def le_conversa(nome):
    """Uma conversa gravada ({'id', 'titulo', 'criada', 'mudada', 'modelo', 'conversa'}), ou None."""
    if not NOME_CONVERSA.fullmatch(nome or ''):
        return None
    try:
        with open(os.path.join(CONVERSAS, nome + '.json'), encoding='utf-8') as f:
            d = json.load(f)
        return d if isinstance(d.get('conversa'), list) else None
    except (OSError, ValueError, AttributeError):
        return None


def lista_conversas():
    """As conversas gravadas, a mais recente primeiro."""
    try:
        nomes = [n[:-5] for n in os.listdir(CONVERSAS) if n.endswith('.json')]
    except OSError:
        nomes = []
    lista = []
    for n in nomes:
        d = le_conversa(n)
        if d:
            lista.append({'id': n, 'titulo': d.get('titulo') or 'Conversa', 'quando': d.get('mudada') or 0,
                          'n': sum(1 for x in d['conversa'] if isinstance(x, dict) and x.get('papel') == 'eu')})
    return sorted(lista, key=lambda c: -c['quando'])


def contexto(conversa, limite=6000):
    """O que se disse numa conversa retomada, para ir com a mensagem seguinte (so o fim, se for comprida: tem de caber
    na memoria do modelo com a resposta)."""
    linhas = []
    for x in conversa:
        if x.get('papel') == 'eu':
            linhas.append('Utilizador: ' + x.get('texto', '').strip())
        elif x.get('papel') == 'ia' and x.get('texto', '').strip():
            linhas.append('Tu: ' + x['texto'].strip())
        elif x.get('papel') == 'imagem':
            linhas.append('(fizeste uma imagem: %s)' % (x.get('texto') or x.get('legenda') or ''))
    t = ''.join(c for c in '\n'.join(linhas).replace('\r', '') if c == '\n' or c >= ' ')
    if len(t) > limite:
        t = '…' + t[-limite:]
    return ('(Esta conversa foi gravada e retomada agora. O que se disse antes, para teres o contexto:)\n' + t +
            '\n(Fim do que se disse antes. A mensagem nova:)\n')


def repoe_imagens(conversa):
    """Numa conversa retomada, as imagens que ja nao existem (do modo anonimo, carregadas, ou apagadas da pasta) ou que
    nao chegaram a acabar ficam com um erro, em vez de um quadro a pulsar para sempre."""
    def ve(i):
        if not isinstance(i, dict):
            return
        u = i.get('url') or ''
        if (u and imagens.le(u[len('/imagens/'):]) is None) or (not u and not i.get('erro')):
            i.update(url='', estado='', erro=i.get('erro') or 'já não está no Mac')
    for x in conversa:
        if x.get('papel') == 'imagem':
            ve(x)
        for i in x.get('imagens') or []:
            ve(i)
        if x.get('anexo') and imagens.le(x['anexo'][len('/imagens/'):]) is None:
            x.pop('anexo')


def estado_geral():
    """O estado que cada pagina (e a app) recebe ao ligar e, ao retomar uma conversa gravada, todas outra vez."""
    return {'t': 'estado', 'modelo': motor.modelo, 'desempenho': motor.desempenho, 'conversa': motor.conversa,
            'pensa': motor.pensa, 'pronto': motor.vivo and motor.modo != 'arranque', 'gerando': motor.gerando,
            'progresso': motor.progresso, 'imagem': imagens.escolha,
            'modelos_imagem': [[k, ROTULOS_IMAGEM.get(k, v)] for k, v in MODELOS_IMAGEM.items()], 'anonimo': imagens.anonimo, 'gravada': motor.gravada,
            'voz': fala.estado()}


class Motor:
    """O motor em Onda a correr pelo ia/ia. Le o stdout e separa o pensamento (a cinzento: ESC[2m .. ESC[0m), a
    resposta e as contas do fim ([pergunta: ...]); escreve as mensagens no stdin (uma por linha; o byte 31 e uma
    mudanca de linha dentro da mensagem)."""

    PREFIXOS = {'[pergunta:': 'contas', '(a conversa encheu': 'aviso', '(/ajuda': 'dica'}

    def __init__(self, emite):
        self.emite = emite
        self.p = None
        self.pronto = threading.Event()
        self.trava = threading.Lock()     # o servidor e o trabalhador escrevem no motor: uma escrita de cada vez
        self.vivo = False
        self.pensa = False          # o estado do pensamento no motor
        self.gerando = False
        self.fila = queue.Queue()
        self.conversa = []          # [{'papel': 'eu'|'ia', 'texto', 'pensamento', 'contas'}]
        self.progresso = 'a arrancar o motor...'
        self.modo = 'arranque'
        self.cru, self.mostrado, self.separa = '', 0, False     # a resposta da ronda, ja mostrada ate, e as rondas
        self.voltas, self.pendentes, self.parado = 0, None, False
        self.modelo, self.desempenho, self.a_trocar = MODELO, DESEMPENHO, False
        self.pendurado = 0      # chamadas sem resposta (parou-se a pesquisa): a mensagem seguinte responde-lhes
        # a conversa gravada (o nome do ficheiro em CONVERSAS: grava-se de novo a cada resposta) e, depois de retomar
        # uma, o que se disse antes: o motor novo nao se lembra, por isso vai com a mensagem seguinte
        self.gravada, self.contexto, self.trava_grava = None, None, threading.Lock()
        threading.Thread(target=self._trabalha, daemon=True).start()

    # --- o processo ---
    def inicia(self, pensa):
        env = dict(os.environ)
        if not env.get('ONDA_IA') and os.path.isdir(os.path.join(O, '.ia-modelos')):
            env['ONDA_IA'] = os.path.join(O, '.ia-modelos')
        env['ONDA_IA_PENSA'] = '1' if pensa else '0'
        env['PATH'] = env.get('PATH', '') + ':/usr/bin:/bin:/usr/sbin:/sbin'
        antes, extra = DESEMPENHOS[self.desempenho]
        env.update(extra)
        self.pensa = pensa
        if self.conversa and self.contexto is None:     # um motor novo nao se lembra da conversa de antes
            self.conversa, self.gravada = [], None
            self.emite({'t': 'nova'})
        self.modo, self.dim, self.esc, self.escbuf = 'arranque', False, False, ''
        self.tipo, self.seg, self.normal, self.viu_dica, self.depois_contas = None, '', '', False, False
        self.pendurado = 0
        self.pronto.clear()
        self.p = subprocess.Popen(antes + [os.path.join(D, 'ia'), self.modelo, sistema()], stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                  stderr=subprocess.PIPE, env=env, cwd=O, start_new_session=True)
        self.vivo = True
        threading.Thread(target=self._le, daemon=True).start()
        threading.Thread(target=self._le_erros, daemon=True).start()

    def fecha(self):
        if self.p and self.p.poll() is None:
            try:
                if not self.gerando:   # a meio de uma resposta o motor so le o /sair no fim: termina-se ja
                    self.p.stdin.write(b'/sair\n'); self.p.stdin.flush(); self.p.wait(timeout=3)
            except Exception:
                pass
            if self.p.poll() is None:
                try: os.killpg(self.p.pid, signal.SIGTERM)
                except Exception: pass

    def _escreve(self, b):
        try:
            with self.trava:
                self.p.stdin.write(b); self.p.stdin.flush()
            return True
        except Exception:
            return False

    def _le_erros(self):
        # o que o ia/ia escreve no stderr: a descarga (barra do curl, com \r) e a preparacao do modelo
        dec = codecs.getincrementaldecoder('utf-8')('replace')
        linha = ''
        fd = self.p.stderr.fileno()     # o deste motor (depois de uma troca ha outro)
        for b in iter(lambda: os.read(fd, 4096), b''):
            for ch in dec.decode(b):
                if ch in '\r\n':
                    if linha.strip():
                        self.progresso = linha.strip()
                        self.emite({'t': 'progresso', 'x': self.progresso})
                    linha = ''
                else:
                    linha += ch

    def _le(self):
        dec = codecs.getincrementaldecoder('utf-8')('replace')
        p = self.p
        fd = p.stdout.fileno()
        while True:
            b = os.read(fd, 4096)
            if not b:
                break
            self._alimenta(dec.decode(b))
        p.wait()
        if p is not self.p or self.a_trocar:     # fechado para trocar de modelo: nao e uma paragem
            return
        self.vivo = False
        self.gerando = False
        self.emite({'t': 'parou', 'x': 'o motor parou (codigo %s): %s' % (self.p.returncode, self.progresso)})
        self.pronto.set()

    # --- a leitura do stdout ---
    def _alimenta(self, texto):
        saida = []

        def junta(tipo, x):
            if saida and saida[-1][0] == tipo:
                saida[-1][1] += x
            else:
                saida.append([tipo, x])

        for ch in texto:
            if self.esc:
                self.escbuf += ch
                if ch.isalpha():
                    self.esc = False
                    if self.escbuf == '[2m':
                        self.dim, self.tipo, self.seg = True, None, ''
                    elif self.escbuf == '[0m' and self.dim:
                        self.dim = False
                        self._fim_cinza(junta)
                continue
            if ch == '\x1b':
                self.esc, self.escbuf = True, ''
                continue
            if self.dim:
                if self.tipo is None:
                    self.seg += ch
                    for pre, tipo in self.PREFIXOS.items():
                        if self.seg.startswith(pre):
                            self.tipo = tipo
                            break
                    else:
                        if not any(pre.startswith(self.seg) for pre in self.PREFIXOS):
                            self.tipo = 'pensa'
                            junta('pensa', self.seg)
                            self.seg = ''
                elif self.tipo == 'pensa':
                    junta('pensa', ch)
                else:
                    self.seg += ch
                continue
            # texto normal
            if self.modo == 'turno' and not self.depois_contas:
                junta('resp', ch)
                continue
            self.normal += ch
            if self.normal.endswith('> '):
                feito = self.normal[:-2].strip()
                self.normal = ''
                if self.modo == 'turno':
                    self.modo = 'livre'
                    saida.append(['fim', ''])
                elif self.modo == 'cmd':
                    self.modo = 'livre'
                    if feito.startswith('(pensamento'):
                        self.pensa = feito.startswith('(pensamento ligado')
                    saida.append(['cmd', feito])
                elif self.modo == 'arranque' and self.viu_dica:
                    self.modo = 'livre'
                    saida.append(['arrancou', feito])
        for tipo, x in saida:
            self._evento(tipo, x)

    def _fim_cinza(self, junta):
        tipo, seg = self.tipo, self.seg
        self.tipo, self.seg = None, ''
        if tipo is None and seg:
            junta('pensa', seg)
            tipo = 'pensa'
        if tipo == 'pensa':
            junta('pensa_fim', '')
        elif tipo == 'contas':
            self.depois_contas = True
            junta('contas', seg)
        elif tipo == 'aviso':
            junta('aviso', seg)
        elif tipo == 'dica':
            self.viu_dica = True

    def _evento(self, tipo, x):
        ia = self.conversa[-1] if self.conversa and self.conversa[-1]['papel'] == 'ia' else None
        if tipo == 'pensa' and ia is not None:
            ia['pensamento'] += x
            self.emite({'t': 'pensa', 'x': x})
        elif tipo == 'pensa_fim':
            self.emite({'t': 'pensa_fim'})
        elif tipo == 'resp' and ia is not None:
            # a chamada de uma ferramenta (<tool_call>...) nao se mostra: guarda-se o que pode ser o comeco dela
            self.cru += x
            fim = self.cru.find('<tool_call>') if WEB else -1
            if fim < 0:
                fim = len(self.cru)
                if WEB:
                    for k in range(min(len(self.cru), 10), 0, -1):
                        if '<tool_call>'.startswith(self.cru[-k:]):
                            fim -= k
                            break
            if WEB:     # e os espacos do fim (antes de um <tool_call> vem sempre uma linha em branco)
                fim = len(self.cru[:fim].rstrip())
            self._mostra(ia, self.cru[self.mostrado:fim])
            self.mostrado = max(self.mostrado, fim)
            c = None if self.parado else CICLO.search(self.cru[-400:])
            if c and re.search(r'[^\W\d_]', c.group(1)):
                self.parado = True
                self._escreve(PARAR)
                self.emite({'t': 'aviso', 'x': 'a resposta entrou num ciclo e foi parada'})
        elif tipo == 'contas' and ia is not None:
            m = re.search(r'resposta: (\d+) tokens, ([\d.]+) por segundo; memoria (\d+)%', x)
            c = {'tokens': int(m.group(1)), 'por_s': float(m.group(2)), 'memoria': int(m.group(3))} if m else {}
            ia['contas'] = c
            self.emite({'t': 'contas', 'c': c})
        elif tipo == 'aviso':
            self.emite({'t': 'aviso', 'x': x.strip('()[] ')})
        elif tipo == 'fim':
            chs = net.chamadas(self.cru) if WEB and ia is not None else []
            if ia is not None and not chs:
                self._mostra(ia, self.cru[self.mostrado:])
            if chs and self.parado:
                self.pendurado = len(chs)
            if chs and not self.parado:
                if self.voltas <= VOLTAS:
                    self.pendentes = chs        # o trabalhador corre-as e manda as respostas
                    self.pronto.set()
                    return
                self.pendurado = len(chs)
                self.emite({'t': 'aviso', 'x': 'parei as pesquisas ao fim de %d rondas' % VOLTAS})
            self.gerando = False
            self.emite({'t': 'fim'})
            self.pronto.set()
        elif tipo == 'cmd':
            self.emite({'t': 'pensa_estado', 'ligado': self.pensa})
            self.pronto.set()
        elif tipo == 'arrancou':
            self.progresso = ''
            self.emite({'t': 'pronto', 'pensa': self.pensa, 'modelo': self.modelo, 'desempenho': self.desempenho})
            self.pronto.set()

    def _mostra(self, ia, x):
        if not ia['texto'].strip():
            x = x.lstrip()
        if not x:
            return
        if self.separa:     # o texto de uma ronda nova (depois das ferramentas) num paragrafo novo
            self.separa = False
            if ia['texto'].strip() and not ia['texto'].endswith('\n\n'):
                x = ('\n' if ia['texto'].endswith('\n') else '\n\n') + x.lstrip('\n')
        ia['texto'] += x
        self.emite({'t': 'resp', 'x': x})

    def _ferramentas(self, ia):
        """Enquanto o modelo pede ferramentas: corre-as (as de uma ronda em paralelo) e manda-lhe as respostas."""
        self.feitas = set()
        while self.pendentes and self.vivo and not self.parado:
            chs, self.pendentes = self.pendentes, None
            self.voltas += 1
            if self.voltas > VOLTAS:    # chega de pesquisas: pede-lhe a resposta com o que tem
                self._envia([resposta('(sem resultado: acabaram as pesquisas)') for _ in chs] +
                            ['Já não podes usar mais ferramentas. Responde agora à pergunta («%s») com o que '
                             'encontraste e diz o que não conseguiste confirmar.' % ia['pergunta'][:300]])
                continue
            novas = {}      # a mesma chamada outra vez nao se corre (o modelo as vezes volta a ler a mesma pagina)
            for nome, a in chs:
                chave = json.dumps([nome, a], sort_keys=True)
                if chave in self.feitas or chave in novas:
                    continue
                novas[chave] = (nome, a)
                d = descreve(nome, a)
                ia.setdefault('ferramentas', []).append(d)
                self.emite({'t': 'ferramenta', 'x': d})
            with concurrent.futures.ThreadPoolExecutor(4) as ex:
                res = dict(zip(novas, ex.map(lambda c: executa(ia, *c), novas.values())))
            self.feitas.update(novas)
            if self.parado:
                self.pendurado = len(chs)
                break
            rs = [resposta(res.get(json.dumps([n, a], sort_keys=True), 'Já tens este resultado mais acima; usa-o.'))
                  for n, a in chs]
            if self.voltas == VOLTAS:
                rs.append('Foi a última pesquisa: responde agora à pergunta com o que já encontraste.')
            if not self._envia(rs):
                return
        if self.pendentes:      # parou-se antes de as correr
            self.pendurado, self.pendentes = len(self.pendentes), None
        if self.gerando and self.vivo:
            self.gerando = False
            self.emite({'t': 'fim'})

    def _envia(self, partes):
        """Uma ronda nova: as respostas das ferramentas (e o resto) numa mensagem; espera que o modelo acabe."""
        self.cru, self.mostrado, self.separa = '', 0, True
        self.pronto.clear(); self.modo, self.depois_contas = 'turno', False
        if not self._escreve('\n'.join(partes).replace('\n', '\x1f').encode('utf-8') + b'\n'):
            return False
        return self._espera()

    # --- os pedidos da pagina (um de cada vez) ---
    def _espera(self):
        self.pronto.wait()
        return self.vivo

    def _muda_pensa(self, ligado):
        if self.pensa != ligado and self.vivo:
            self.pronto.clear(); self.modo = 'cmd'
            if self._escreve(b'/pensa\n'):
                self._espera()

    def _trabalha(self):
        while True:
            pedido = self.fila.get()
            if pedido[0] in ('modelo', 'desempenho'):
                self._troca(*pedido)
                continue
            if pedido[0] == 'dorme':
                if self.vivo:
                    self._dorme()
                continue
            if not self.vivo:
                self.inicia(pedido[-1] if pedido[0] in ('msg', 'pensa') else False)
            if not self._espera():
                continue
            if pedido[0] == 'pensa':
                self._muda_pensa(pedido[1])
            elif pedido[0] == 'nova':
                self.grava()
                self.pronto.clear(); self.modo = 'cmd'
                if self._escreve(b'/nova\n'):
                    self._espera()
                self.conversa, self.pendurado, self.gravada, self.contexto = [], 0, None, None
                anonima = len(pedido) > 1 and bool(pedido[1])    # so depois de limpar: a anonima nunca se grava
                if imagens.anonimo != anonima:
                    imagens.muda_anonimo(anonima)
                self.emite({'t': 'nova'})
            elif pedido[0] == 'retoma':
                d = le_conversa(pedido[1])
                if not d:
                    continue
                self.grava()
                self.pronto.clear(); self.modo = 'cmd'
                if self._escreve(b'/nova\n'):
                    self._espera()
                repoe_imagens(d['conversa'])
                self.conversa, self.pendurado, self.gravada = d['conversa'], 0, pedido[1]
                self.contexto = contexto(self.conversa)
                if imagens.anonimo:     # uma conversa gravada continua a gravar-se
                    imagens.muda_anonimo(False)
                self.emite(dict(estado_geral(), t='retomada'))
            elif pedido[0] == 'msg':
                texto, pensa = pedido[1], pedido[2]
                anexo = pedido[3] if len(pedido) > 3 else None
                self._muda_pensa(pensa)
                # sem bytes de controlo; as mudancas de linha vao como o byte 31; nao pode comecar por / (comando)
                texto = ''.join(c for c in texto.replace('\r', '') if c == '\n' or c >= ' ').strip()
                if texto.startswith('/'):
                    texto = ' ' + texto
                if not texto:
                    continue
                self.conversa.append(dict({'papel': 'eu', 'texto': texto}, **({'anexo': anexo['url']} if anexo else {})))
                ia = {'papel': 'ia', 'texto': '', 'pensamento': '', 'contas': {}, 'pensa': self.pensa, 'ferramentas': [],
                      'pergunta': texto}
                self.conversa.append(ia)
                self.emite({'t': 'inicio', 'pensa': self.pensa, 'eu': texto, 'anexo': anexo['url'] if anexo else ''})
                if anexo:
                    texto = ''.join(c for c in anexo['lido'] if c == '\n' or c >= ' ') + texto
                if self.contexto:
                    texto, self.contexto = self.contexto + texto, None
                self.cru, self.mostrado, self.separa = '', 0, False
                self.voltas, self.pendentes, self.parado = 0, None, False
                self.pronto.clear(); self.modo, self.depois_contas, self.gerando = 'turno', False, True
                envio = [resposta('(cancelado: o utilizador parou esta pesquisa; não a repitas a não ser que ele a peça de novo)')] * self.pendurado + [texto]
                self.pendurado = 0
                if self._escreve('\n'.join(envio).replace('\n', '\x1f').encode('utf-8') + b'\n'):
                    self._espera()
                    self._ferramentas(ia)
                self.grava()

    def _dorme(self):
        """Modo de fundo, sem ninguem ligado ha DORME s: fecha o motor e devolve a memoria. A conversa fica: o motor novo
        (arranca quando alguem se ligar) recebe-a com a mensagem seguinte, como uma conversa retomada."""
        if self.gerando or clientes.filas:
            return
        self.grava()
        if self.conversa and self.contexto is None:
            self.contexto = contexto(self.conversa)
        self.a_trocar = True        # nao e uma paragem: o _le nao avisa
        self.fecha()
        try:
            self.p.wait(timeout=15)
        except Exception:
            pass
        self.p, self.vivo, self.a_trocar = None, False, False
        self.progresso = 'a arrancar o motor...'
        if clientes.filas:      # ligou-se alguem enquanto fechava
            self.inicia(self.pensa)

    def _troca(self, qual, valor):
        """Outro modelo de texto ou outro desempenho: fecha o motor (a conversa perde-se) e arranca o novo ja, para se
        ir preparando."""
        validos, ficheiro = {'modelo': (MODELOS, ESCOLHA), 'desempenho': (DESEMPENHOS, ESCOLHA_DES)}[qual]
        if valor == getattr(self, qual) or valor not in validos:
            return
        self.grava()
        self.a_trocar = True
        self.fecha()
        try:
            self.p.wait(timeout=15)
        except Exception:
            pass
        setattr(self, qual, valor)
        try:
            os.makedirs(os.path.dirname(ficheiro), exist_ok=True)
            with open(ficheiro, 'w') as f:
                f.write(valor)
        except OSError:
            pass
        self.conversa, self.pendurado, self.gerando, self.vivo = [], 0, False, False
        self.gravada, self.contexto = None, None
        self.progresso = 'a arrancar o motor...'
        self.emite({'t': 'nova'})
        self.emite({'t': 'modelo', 'modelo': self.modelo, 'desempenho': self.desempenho})
        self.inicia(self.pensa)
        self.a_trocar = False

    def grava(self):
        """Grava a conversa em CONVERSAS, sozinha a cada resposta (e antes de a trocar por outra). Nunca a anonima.
        Devolve o nome dela (ou None)."""
        if imagens.anonimo or not self.conversa:
            return None
        with self.trava_grava:
            nova = not self.gravada
            if nova:
                base = time.strftime('%Y%m%d-%H%M%S')
                nome, i = base, 1
                while os.path.exists(os.path.join(CONVERSAS, nome + '.json')):
                    i += 1
                    nome = '%s-%d' % (base, i)
                self.gravada = nome
            caminho = os.path.join(CONVERSAS, self.gravada + '.json')
            titulo = next((' '.join(x['texto'].split()) for x in self.conversa
                           if x.get('papel') == 'eu' and x.get('texto', '').strip()), 'Conversa')
            antes = (le_conversa(self.gravada) or {}).get('criada')
            try:
                dados = json.dumps({'id': self.gravada, 'titulo': titulo[:90], 'criada': antes or time.time(),
                                    'mudada': time.time(), 'modelo': self.modelo, 'conversa': self.conversa},
                                   ensure_ascii=False)
                os.makedirs(CONVERSAS, mode=0o700, exist_ok=True)
                fd = os.open(caminho + '.tmp', os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)   # so o dono as le
                with os.fdopen(fd, 'w', encoding='utf-8') as f:
                    f.write(dados)
                os.replace(caminho + '.tmp', caminho)
            except (OSError, ValueError, TypeError, RuntimeError):
                if nova:
                    self.gravada = None
                return None
        if nova:
            self.emite({'t': 'gravada', 'id': self.gravada})
        return self.gravada

    def pede(self, *pedido):
        self.fila.put(pedido)

    def retoma_ja(self, nome):
        """Uma conversa gravada com o motor ainda a arrancar (ou parado) e nada na fila: abre-se ja, sem esperar pelo
        modelo. O motor, novo e vazio, recebe-a com a mensagem seguinte (o contexto), como depois de dormir. False: tem
        de ir pela fila (o motor esta pronto ou ocupado)."""
        d = le_conversa(nome)
        if not d or self.gerando or not self.fila.empty() or (self.vivo and self.modo != 'arranque'):
            return False
        self.grava()
        repoe_imagens(d['conversa'])
        self.conversa, self.pendurado, self.gravada = d['conversa'], 0, nome
        self.contexto = contexto(self.conversa)
        if imagens.anonimo:     # uma conversa gravada continua a gravar-se
            imagens.muda_anonimo(False)
        self.emite(dict(estado_geral(), t='retomada'))
        return True

    def para(self):
        if self.gerando:
            self.parado = True
            if not self.pronto.is_set():    # entre rondas (a correr ferramentas) o motor esta parado a espera
                self._escreve(PARAR)

    def acorda(self):
        # enquanto se escreve: o byte 5 acorda a GPU do motor (parada, o 1.o envio custava ate 2,6 s) e nao conta para
        # a mensagem
        if self.vivo and not self.gerando and self.pronto.is_set():
            self._escreve(b'\x05')


# /imagem: o ia/imagem.py (o SDXL-Turbo na GPU pelo MLX) num processo a parte, com um python3 que tenha o mlx
IMAGENS = os.environ.get('ONDA_IA_IMAGENS') or os.path.expanduser('~/Pictures/IA Livre')
# o python das imagens: o do ambiente .ia-modelos/py (com o mflux, para o Z-Image), senao um que tenha o mlx
PY_IMAGEM = os.environ.get('ONDA_IA_PYTHON') or next((p for p in (os.path.join(D, '..', '.ia-modelos', 'py', 'bin', 'python'),
                                                                  '/opt/homebrew/bin/python3', '/usr/local/bin/python3')
                                                      if os.path.exists(p)), 'python3')


MODELOS_IMAGEM = {'realista': 'CyberRealistic Z-Image', 'quadros': 'ArtisanXL'}
# despir ou sexualizar (em ingles, portugues e espanhol, sem acentos): numa fotografia carregada nao se faz, porque a
# pessoa podia ser real e nao ter consentido. Gerar nus so a partir de texto continua permitido.
DESPIR = re.compile(r'\b(nude|nudes|naked|nudity|undress(ed|ing)?|unclothed|topless|bottomless|nipples?|breasts?|boobs?|'
                    r'tits?|genitals?|penis|vagina|pussy|sex|sexual|sexy|sexualized|erotic|porn\w*|nsfw|lingerie|'
                    r'underwear|bra|panties|thong|bikini|swimsuit|see-?through|strip(ping|ped)?|seductive|provocative|'
                    r'(without|no|remove\w*|take off|taking off|took off) (her |his |their |the |all )?(clothes|clothing|'
                    r'dress|shirt|top|bra|pants|underwear)|'
                    r'nu|nua|nuas|nus|despid\w*|desp(e|ir|i-a|e-a|e-o|i-o)|pelad\w*|sem roupa|tir\w*(-lhe)? a roupa|'
                    r'mamas?|seios?|mamilos?|cona|pila|sexo|sensual|erotic\w*|roupa interior|cuecas?|soutien|sutia|'
                    r'biquini|fato de banho|tetas?|desnud\w*|sin ropa|pechos?|ropa interior)\b')


def despe(*textos):
    """Se o pedido despe ou sexualiza (para as fotografias carregadas)."""
    t = unicodedata.normalize('NFKD', ' '.join(textos)).encode('ascii', 'ignore').decode().lower()
    return bool(DESPIR.search(t))


RECUSA_FOTO = ('não dispo nem sexualizo pessoas de fotografias carregadas (podiam ser reais e sem consentimento); '
               'edições normais, como a roupa, o fundo, o estilo ou a luz, sim')
ROTULOS_IMAGEM = {'realista': 'Realista · CyberRealistic', 'quadros': 'Quadros · ArtisanXL'}
ESCOLHA_IMAGEM = os.path.join(PASTA, 'imagens.json')
# a ferramenta do Qwen: ele escreve a descricao em ingles (o CLIP dos modelos de imagem so percebe bem ingles)
net.FERRAMENTAS.append({'type': 'function', 'function': {
    'name': 'imagem', 'description': 'Faz uma imagem (desenho, fotografia, ilustracao, pintura) a partir de uma descricao '
    'e mostra-a ao utilizador na conversa. Usa-a só quando te pedirem uma imagem (uma foto, um desenho, um '
    'retrato...; também a partir da conversa: "mostra-me isso", "como é ela?"), nunca a cada resposta: a conversar, '
    'responde só com texto. O gerador so percebe ingles: escreve a '
    'descricao em INGLES, concreta e visual (o motivo, o estilo, a luz), curta: ate 30 palavras, sem nomes que o '
    'gerador nao conheca (descreve-os). Para editar uma imagem (ela ja vai junto, tu nao a vês), escreve a descricao '
    'completa do resultado: o que a imagem mostra (se o souberes) com a mudanca pedida. Limites, sempre: nunca '
    'pessoas reais identificaveis (famosos ou conhecidos) em nus ou cenas sexuais, e nunca ninguem que pareca menor; '
    'nesses casos recusa e explica porque.',
    'parameters': {'type': 'object', 'properties': {'descricao': {'type': 'string', 'description': 'image prompt in English'}},
                   'required': ['descricao']}}})


class Imagens:
    """O gerador de imagens: arranca no 1.o pedido (~2 s a carregar, ~5 GB no pico, ~1,5 s por imagem no M1 Pro) e sai
    sozinho ao fim de 5 min parado, devolvendo a memoria ao motor de texto. Os pedidos fazem-se um de cada vez; cada um
    e um item ({'papel': 'imagem', 'id', 'texto', 'estado', 'url', 'legenda', 'erro'}): na conversa, com o /imagem
    direto, ou na resposta do Qwen ('imagens'), quando e ele a chamar a ferramenta imagem. Com 'base' (o url da imagem
    a editar) e 'forca', edita essa imagem. O gerador devolve o PNG pelo stdout e e aqui que se grava: no modo anonimo
    (e as imagens carregadas, sempre) fica so na memoria, ate a conversa nova ou a janela fechar."""

    def __init__(self, emite):
        self.emite, self.p, self.trinco, self.itens, self.acabou = emite, None, threading.Lock(), {}, {}
        self.cortado = None     # o processo que o parar fechou de proposito
        self.anonimo, self.memoria, self.base = False, {}, None    # memoria: nome -> PNG; base: a editar pelo Qwen
        self.originais = {}     # os ficheiros originais das imagens carregadas (para ler o texto)
        self.textos = {}    # nome -> a descricao em ingles com que se fez: o Qwen precisa dela para a editar
        self.escolha = {'modelo': os.environ.get('ONDA_IA_IMAGEM_MODELO') or 'realista',
                        'bits': int(os.environ.get('ONDA_IA_IMAGEM_BITS') or 4), 'ligadas': False}
        try:        # a escolha guardada (o interruptor e o modelo valem para o iPhone e para a janela)
            with open(ESCOLHA_IMAGEM) as f:
                g = json.load(f)
            self.escolhe(g, emite=False)
        except (OSError, ValueError):
            pass

    def escolhe(self, e, emite=True):
        """O modelo e os bits escolhidos e o interruptor «Imagens na conversa» (sem ele o Qwen nao faz imagens). So muda
        o que vier no pedido (a pagina antiga so manda o modelo) e fica guardado no Mac."""
        if not isinstance(e, dict):
            return
        nova = dict(self.escolha)
        if e.get('modelo') in MODELOS_IMAGEM and e.get('bits') in (4, 8, 16):
            nova.update(modelo=e['modelo'], bits=e['bits'])
        if isinstance(e.get('ligadas'), bool):
            nova['ligadas'] = e['ligadas']
        if nova != self.escolha:
            self.escolha = nova
            if emite:
                try:
                    os.makedirs(PASTA, exist_ok=True)
                    with open(ESCOLHA_IMAGEM, 'w') as f:
                        json.dump(nova, f)
                except OSError:
                    pass
        if emite:
            self.emite({'t': 'imagem_escolha', 'imagem': self.escolha})

    def muda_anonimo(self, ligado):
        self.anonimo = bool(ligado)
        self.emite({'t': 'anonimo', 'ligado': self.anonimo})

    def carrega(self, dados):
        """Uma imagem carregada na pagina, ja em RGB e com os lados multiplos de 64: fica so na memoria, como PNG."""
        try:
            w, h, rgb = int(dados.get('w')), int(dados.get('h')), base64.b64decode(str(dados.get('rgb')))
        except (TypeError, ValueError):
            return None
        if w % 64 or h % 64 or not 64 <= w <= 1024 or not 64 <= h <= 1024 or len(rgb) != w * h * 3:
            return None
        nome = time.strftime('%Y%m%d-%H%M%S-') + secrets.token_hex(2) + '-carregada.png'
        self.memoria[nome] = gerador.png(rgb, w, h)
        try:    # o ficheiro original, so para ler o texto (a 512 px nao se le uma captura de ecra)
            original = base64.b64decode(str(dados.get('original') or ''))
        except ValueError:
            original = b''
        if 0 < len(original) <= 30 << 20:
            self.originais[nome] = original
            for velho in list(self.originais)[:-5]:
                del self.originais[velho]
        return {'nome': nome, 'url': '/imagens/' + nome}

    def le(self, nome):
        """O PNG de uma imagem: da memoria ou da pasta das imagens."""
        if not re.fullmatch(r'[\w-]+\.png', nome or ''):
            return None
        if nome in self.memoria:
            return self.memoria[nome]
        try:
            with open(os.path.join(IMAGENS, nome), 'rb') as f:
                return f.read()
        except OSError:
            return None

    def limpa(self):
        self.memoria.clear()
        self.textos.clear()
        self.base = None

    def pede(self, conversa, texto, base=None):
        """O /imagem sem o motor de texto: a descricao vai tal e qual."""
        item = self._novo(texto, base)
        conversa += [{'papel': 'eu', 'texto': '/imagem ' + texto}, item]
        self.emite({'t': 'imagem_inicio', 'eu': '/imagem ' + texto, 'item': item})
        self._envia(item)

    def pela_ia(self, ia, descricao, espera=600):
        """A ferramenta imagem: a descricao que o Qwen escreveu. Espera pela imagem para lhe dizer como correu (o motor
        de texto fica parado entretanto: a GPU e toda da imagem, e o Qwen nao inventa uma resposta antes de tempo)."""
        if self.base and self.base['nome'].endswith('-carregada.png') and despe(descricao, ia.get('pergunta', '')):
            self.base = None
            return 'Não foi possível fazer a imagem: ' + RECUSA_FOTO + '. Explica-o ao utilizador numa frase.'
        item, self.base = self._novo(descricao, self.base), None
        ia.setdefault('imagens', []).append(item)
        acabou = self.acabou[item['id']] = threading.Event()
        self.emite({'t': 'imagem_inicio', 'item': item})
        self._envia(item)
        if not acabou.wait(espera):
            return ('A imagem ainda está a ser feita (da primeira vez descarrega o modelo) e aparece sozinha na conversa '
                    'quando acabar. Não escrevas HTML, código nem ligações: responde só com uma frase curta.')
        if item['erro']:
            return 'Não foi possível fazer a imagem: ' + item['erro']
        return ('Feito: a imagem já está à vista do utilizador, por cima da tua resposta (tu não a vês). Não a repitas, '
                'não ponhas ligações nem fontes: responde só com uma frase curta.')

    def _novo(self, texto, base=None):
        nome = time.strftime('%Y%m%d-%H%M%S-') + secrets.token_hex(2) + '.png'
        return {'papel': 'imagem', 'id': nome, 'texto': texto, 'estado': 'a começar…', 'url': '', 'legenda': '', 'erro': '',
                'base': '/imagens/' + base['nome'] if base else '', 'forca': base['forca'] if base else 0,
                'anonimo': self.anonimo}

    def _envia(self, item):
        nome = item['id']
        with self.trinco:
            self.itens[nome] = item
            try:
                if item['base'].endswith('-carregada.png') and despe(item['texto']):    # podia ser alguem real
                    self._muda(self.itens.pop(nome), estado='', erro=RECUSA_FOTO)
                    return
                if self.p is None or self.p.poll() is not None:
                    self.p = subprocess.Popen([PY_IMAGEM, os.path.join(D, 'imagem.py'), '--servidor'], cwd=O,
                                              stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
                    threading.Thread(target=self._le, args=(self.p,), daemon=True).start()
                pedido = dict(modelo=self.escolha['modelo'], bits=self.escolha['bits'], id=nome, texto=item['texto'])
                if item['base']:
                    dados = self.le(item['base'][len('/imagens/'):])
                    if dados is None:
                        raise OSError('a imagem a editar já não existe')
                    pedido.update(base=base64.b64encode(dados).decode(), forca=item['forca'])
                self.p.stdin.write((json.dumps(pedido) + '\n').encode())
                self.p.stdin.flush()
            except OSError as e:
                self._muda(self.itens.pop(nome), estado='', erro='o gerador de imagens não arrancou (%s)' % e)

    def _muda(self, item, **campos):
        item.update(campos)
        self.emite({'t': 'imagem', 'item': item})
        if item['url'] or item['erro']:
            a = self.acabou.pop(item['id'], None)
            if a:
                a.set()

    def _le(self, p):
        erros = []

        def le_erros():     # o stderr do gerador vai para o registo; as ultimas linhas explicam uma falha
            for l in p.stderr:
                sys.stderr.write(l.decode('utf-8', 'replace'))
                erros[:] = (erros + [l.decode('utf-8', 'replace').strip()])[-3:]
        threading.Thread(target=le_erros, daemon=True).start()
        for linha in p.stdout:
            try:
                ev = json.loads(linha)
            except ValueError:
                continue
            item, t = self.itens.get(ev.get('id')), ev.get('t')
            if not item:
                continue
            if t == 'feita':
                self.itens.pop(item['id'], None)
                png = base64.b64decode(ev.get('png') or '')
                self.textos[item['id']] = item['texto']
                onde = 'não guardada (modo anónimo)'
                if item['anonimo']:
                    self.memoria[item['id']] = png
                else:
                    try:
                        os.makedirs(IMAGENS, exist_ok=True)
                        with open(os.path.join(IMAGENS, item['id']), 'wb') as f:
                            f.write(png)
                        onde = 'guardada em Imagens › IA Livre'
                    except OSError as e:
                        self.memoria[item['id']] = png
                        onde = 'não guardada (%s)' % e.strerror
                self._muda(item, estado='', url='/imagens/' + item['id'], legenda='%s%s a %d bits · %d passo%s · %s s · '
                           'semente %d · %s' % (
                               'editada · ' if ev.get('editada') else '',
                               MODELOS_IMAGEM.get(ev.get('modelo'), ev.get('modelo')), ev.get('bits', 0), ev['passos'],
                               's' if ev['passos'] != 1 else '', ('%.1f' % ev['total_s']).replace('.', ','), ev['semente'],
                               onde))
            elif t == 'erro':
                self.itens.pop(item['id'], None)
                self._muda(item, estado='', erro=ev.get('x', ''))
            elif t == 'descarga':
                self._muda(item, estado='a descarregar o modelo (só da 1.ª vez, 7 GB): %s %d%%' % (
                    ev['ficheiro'].split('/')[0], 100 * ev['feito'] // max(1, ev['total'])))
            elif t == 'estado':
                self._muda(item, estado='a carregar o modelo…')
            elif t == 'passo':
                self._muda(item, estado='a desenhar: passo %d de %d' % (ev['i'], ev['n']) if ev['i'] < ev['n']
                           else 'a revelar a imagem…')
        p.wait()
        with self.trinco:
            for nome in (list(self.itens) if self.p is p else []):     # os pedidos que este processo levou consigo
                if self.cortado is p:
                    self._muda(self.itens.pop(nome), estado='', erro='parada a meio')
                else:
                    self._muda(self.itens.pop(nome), estado='', erro='o gerador de imagens parou: %s (%s com o mlx: '
                               'pip3 install mlx)' % (erros[-1] if erros else 'código %s' % p.returncode, PY_IMAGEM))

    def fecha(self):
        if self.p and self.p.poll() is None:
            self.p.terminate()

    def para(self):
        """O parar da conversa: a imagem a meio desiste. O gerador nao sabe parar a meio de uma imagem, por isso fecha-se
        (o proximo pedido volta a arranca-lo); quem esperava por ela (a ferramenta do Qwen) fica a saber logo."""
        with self.trinco:
            if self.itens and self.p and self.p.poll() is None:
                self.cortado = self.p
                self.p.kill()


class Clientes:
    def __init__(self):
        self.filas = set()
        self.trinco = threading.Lock()
        self.ultimo = time.time()
        self.ja_ligou = False

    def emite(self, ev):
        with self.trinco:
            for f in self.filas:
                f.put(ev)

    def junta(self):
        f = queue.Queue()
        with self.trinco:
            self.filas.add(f)
            self.ja_ligou = True
        return f

    def sai(self, f):
        with self.trinco:
            self.filas.discard(f)
            self.ultimo = time.time()


class Rede:
    """O iPhone (ou outro aparelho) na rede de casa. Desligada por omissao; ligada, um segundo servidor escuta em
    0.0.0.0:PORTA_REDE e so responde a quem trouxer o codigo. O codigo e gerado aqui e fica no Mac (rede.json, so o
    dono o le), para o link e o atalho no ecra principal do iPhone continuarem a valer depois de fechar e abrir a app.
    Trocar o codigo (ou desligar) corta logo quem o tinha, ate as paginas abertas. Ligar e trocar so desta maquina.
    Fora de casa: um Cloudflare Tunnel privado (o cloudflared, que esta janela arranca e para, com o token do TUNEL)
    leva ate ao IP do Mac na rede de casa o iPhone com a app Cloudflare One ligada (so entra quem a equipa Zero Trust
    deixar); o codigo continua a ser preciso. Precisa da rede de casa ligada: o tunel chega ao Mac pelo IP dela."""

    def __init__(self):
        try:
            with open(REDE) as f:
                d = json.load(f)
        except (OSError, ValueError):
            d = {}
        c = d.get('codigo')
        self.codigo = c if isinstance(c, str) and re.fullmatch(r'[\w-]{24,}', c) else ''
        self.ligada = bool(d.get('ligada')) and bool(self.codigo)
        self.fora = self.ligada and bool(d.get('fora'))
        self.srv, self.host, self.erro = None, None, ''
        self.tunel, self.erro_fora = None, ''
        self.ligacoes = set()       # as paginas abertas pela rede (os /eventos): fecham-se quando o codigo deixa de valer
        self.trinco = threading.Lock()

    def vale(self, k):
        c = self.codigo
        return self.ligada and bool(c) and secrets.compare_digest(k.encode(), c.encode())

    def muda(self, ligada=None, troca=False, fora=None, token=None):
        with self.trinco:
            antes, self.erro_fora = self.ligada, ''
            if ligada is not None:
                self.ligada = bool(ligada)
            if fora is not None:
                self.fora = bool(fora)
            if not self.ligada:
                self.fora = False
            if isinstance(token, str):
                t = _token(token)
                if t:
                    os.makedirs(PASTA, exist_ok=True)
                    with open(os.open(TUNEL, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), 'w') as f:
                        f.write(t)
                    self.fecha()        # um token novo: o tunel volta a arrancar ja com ele
                    self.fora, self.erro_fora = self.ligada, ''
                else:
                    self.erro_fora = 'Isso não parece o token do túnel (é um texto comprido que começa por eyJ).'
            if troca or (self.ligada and not self.codigo):
                self.codigo = secrets.token_urlsafe(24)
            os.makedirs(PASTA, exist_ok=True)
            with open(os.open(REDE, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), 'w') as f:
                json.dump({'ligada': self.ligada, 'fora': self.fora, 'codigo': self.codigo}, f)
            if troca or (antes and not self.ligada):
                for c in list(self.ligacoes):
                    try:
                        c.shutdown(socket.SHUT_RDWR)
                    except OSError:
                        pass
            self.aplica()
        if self.ligada:     # o qr.swift compila-se ja (da primeira vez sao uns segundos)
            threading.Thread(target=lambda: _swift('qr'), daemon=True).start()
        return self.estado()

    def aplica(self):
        """Abre ou fecha o servidor da rede conforme a escolha (tambem ao arrancar, com a escolha guardada)."""
        quer = '0.0.0.0' if self.ligada else None
        if self.srv and self.host != quer:
            self.srv.shutdown()
            self.srv.server_close()
            self.srv = self.host = None
        self.erro = ''
        if quer and not self.srv:
            try:
                self.srv = Servidor((quer, PORTA_REDE), Pedido)
            except OSError as e:
                self.erro = 'A porta %d já está ocupada (%s).' % (PORTA_REDE, e.strerror or e)
            else:
                self.srv.rede, self.host = True, quer
                threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        self._tunel()

    @staticmethod
    def tem_tunel():
        return os.path.exists(TUNEL) and bool(_cloudflared())

    def _tunel(self):
        """Arranca ou para o cloudflared conforme o interruptor (vive com esta janela; o pid fica em tunel.pid)."""
        liga = bool(self.fora and self.ligada and self.srv and self.tem_tunel())
        vivo = self.tunel is not None and self.tunel.poll() is None
        if liga and not vivo:
            self.erro_fora = ''
            with open(os.path.join(PASTA, 'tunel.log'), 'wb') as log:
                try:
                    self.tunel = subprocess.Popen([_cloudflared(), 'tunnel', '--no-autoupdate', 'run', '--token-file', TUNEL],
                                                  stdin=subprocess.DEVNULL, stdout=log, stderr=subprocess.STDOUT)
                except OSError as e:
                    self.tunel, self.erro_fora = None, 'Não consegui arrancar o cloudflared (%s).' % e
                    return
            with open(os.path.join(PASTA, 'tunel.pid'), 'w') as f:
                f.write(str(self.tunel.pid))
        elif not liga:
            self.fecha()

    def fecha(self):
        if self.tunel is not None and self.tunel.poll() is None:
            self.tunel.terminate()
            try:
                self.tunel.wait(5)
            except subprocess.TimeoutExpired:
                self.tunel.kill()
        self.tunel = None
        try:
            os.remove(os.path.join(PASTA, 'tunel.pid'))
        except OSError:
            pass

    @staticmethod
    def para_velho():
        """Um cloudflared que ficou de uma janela que nao fechou bem (forcada a sair) deixaria o tunel aberto mesmo
        com o interruptor desligado: para-se ao arrancar. So o main() o chama, quando este processo ja vai ser o servidor:
        com outro a correr (a app, com o de fundo a espera ou uma segunda janela), o tunel e o dele."""
        try:
            with open(os.path.join(PASTA, 'tunel.pid')) as f:
                pid = int(f.read().strip())
            cmd = subprocess.run(['ps', '-p', str(pid), '-o', 'command='], capture_output=True, text=True).stdout
            if 'cloudflared' in cmd and TUNEL in cmd:
                os.kill(pid, signal.SIGTERM)
        except (OSError, ValueError):
            pass

    def _fora(self):
        """O ponto do tunel, pelo registo do cloudflared."""
        e = {'fora': self.fora, 'fora_pode': self.tem_tunel(), 'cloudflared': bool(_cloudflared()),
             'erro_fora': self.erro_fora, 'fora_pronto': False}
        if not (self.fora and e['fora_pode'] and self.srv):
            return e
        try:
            with open(os.path.join(PASTA, 'tunel.log'), errors='replace') as f:
                log = f.read()[-20000:]
        except OSError:
            log = ''
        if self.tunel is not None and self.tunel.poll() is not None:
            ult = [l for l in log.splitlines() if ' ERR ' in l] or log.splitlines() or ['']
            e['erro_fora'] = 'O túnel parou: ' + ult[-1][-200:]
            return e
        e['fora_pronto'] = 'Registered tunnel connection' in log
        err = [l for l in log.splitlines() if ' ERR ' in l]
        if not e['fora_pronto'] and err and not e['erro_fora']:       # o cloudflared tenta para sempre (um token de um tunel apagado, sem rede)
            m = re.search(r'error="([^"]+)"', err[-1])
            e['erro_fora'] = 'O túnel ainda não ligou: ' + (m.group(1) if m else err[-1].split(' ERR ', 1)[1])[:200]
        return e

    def estado(self):
        """Os enderecos para o iPhone: pelo nome do Mac na rede (Bonjour, nome.local: nao muda quando o router da
        outro IP ao Mac) e pelo IP (se o nome nao abrir; fora de casa, pelo tunel, so o IP serve)."""
        e = {'ligada': self.ligada, 'erro': self.erro, 'url': '', 'url_ip': '', 'ip': ''}
        e.update(self._fora())
        if not (self.ligada and self.srv):
            return e

        def corre(*a):
            try:
                return subprocess.run(a, capture_output=True, text=True, timeout=3).stdout.strip()
            except (OSError, subprocess.SubprocessError):
                return ''
        nome = corre('scutil', '--get', 'LocalHostName')
        ip = corre('ipconfig', 'getifaddr', 'en0') or corre('ipconfig', 'getifaddr', 'en1')
        fim = ':%d/?k=%s' % (PORTA_REDE, self.codigo)
        e['ip'] = ip
        e['url_ip'] = 'http://' + ip + fim if ip else ''
        e['url'] = 'http://%s.local%s' % (nome, fim) if nome else e['url_ip']
        if not e['url']:
            e['erro'] = 'O Mac não está ligado a nenhuma rede.'
        return e

    def qr(self, qual=''):
        e = self.estado()
        u = e['url_ip'] if qual == 'ip' else e['url']
        return subprocess.run([_swift('qr'), u], capture_output=True, timeout=600, check=True).stdout if u else None


def _token(texto):
    """O token do tunel no que o Nelson colou (o token sozinho ou o comando "cloudflared service install eyJ..." do
    painel da Cloudflare): base64 de um JSON com a conta (a), o tunel (t) e o segredo (s)."""
    for m in re.findall(r'eyJ[A-Za-z0-9+/=_-]{40,4000}', texto or ''):
        try:
            d = json.loads(base64.urlsafe_b64decode(m.replace('+', '-').replace('/', '_') + '=' * (-len(m) % 4)))
        except ValueError:
            continue
        if isinstance(d, dict) and all(d.get(k) for k in ('a', 't', 's')):
            return m
    return ''


def _cloudflared():
    """O cloudflared do Homebrew (a app aberta pelo Finder nao tem o /opt/homebrew/bin no PATH)."""
    for c in (shutil.which('cloudflared'), '/opt/homebrew/bin/cloudflared', '/usr/local/bin/cloudflared'):
        if c and os.access(c, os.X_OK):
            return c
    return ''


def icone_png(n):
    """O icone da app (o desenho do ia/icone.onda: o degrade e as tres ondas) para o ecra principal do iPhone, em PNG
    n x n. Ocupa o quadrado todo e nao tem transparencia: o iOS arredonda os cantos e pinta de preto o transparente."""
    s, k = 0.805, 2.6
    px = n / 2 / s          # pixeis por unidade (u e v vao de -s a s)
    us = [((i + 0.5) / n * 2 - 1) * s for i in range(n)]
    ondas = []              # (forca, w, y(u), 1/sqrt(1 + inclinacao^2)) de cada onda, por coluna
    for forca, c, a, f, w in ((0.35, -0.26, 0.09, 1.6, 0.018), (0.6, 0.36, 0.11, -0.4, 0.03), (1.0, 0.06, 0.16, 0.6, 0.055)):
        ondas.append((forca, w, [c + a * math.sin(k * u + f) for u in us],
                      [1 / math.sqrt(1 + (a * k * math.cos(k * u + f)) ** 2) for u in us]))
    rgb = bytearray()
    for j in range(n):
        v = ((j + 0.5) / n * 2 - 1) * s
        for i, u in enumerate(us):
            t = min(1.0, max(0.0, 0.4 * (v + 1) + 0.1 * (u + 1)))
            r, g, b = 0.04 + 0.03 * t, 0.12 + 0.38 * t, 0.25 + 0.19 * t
            for forca, w, ys, inv in ondas:
                o = forca * min(1.0, max(0.0, (w - abs(v - ys[i]) * inv[i]) * px + 0.5))
                r, g, b = r + (1 - r) * o, g + (1 - g) * o, b + (1 - b) * o
            rgb += bytes((int(r * 255 + 0.5), int(g * 255 + 0.5), int(b * 255 + 0.5)))
    return gerador.png(bytes(rgb), n, n)


ICONES = {}
CHAVE = secrets.token_urlsafe(18)
rede = Rede()
clientes = Clientes()
motor = Motor(clientes.emite)
def emite_imagem(ev):
    """Uma imagem que acaba (ou falha) numa conversa gravada grava-a outra vez (o /imagem nao passa pelo motor)."""
    clientes.emite(ev)
    i = ev.get('item') if ev.get('t') == 'imagem' else None
    if i and (i.get('url') or i.get('erro')) and motor.gravada:
        motor.grava()


imagens = Imagens(emite_imagem)


class Voz:
    """Um processo de voz que fica a ouvir (linhas JSON, como o ia/fala.py): arranca no primeiro pedido e sai sozinho
    parado. Se falhar ou nao responder a tempo, morre (o pedido seguinte arranca outro)."""

    def __init__(self, comando, arranque):
        self.comando, self.arranque = comando, arranque
        self.p, self.trinco = None, threading.Lock()

    def para(self):
        if self.p is not None:
            self.p.kill()
        self.p = None

    def _linha(self, espera):
        """Uma linha do processo, ou None se nao vier a tempo."""
        if select.select([self.p.stdout], [], [], espera)[0]:
            linha = self.p.stdout.readline()
            if linha:
                return json.loads(linha)
        self.para()
        return None

    def _arranca(self):
        if self.p is None or self.p.poll() is not None:
            self.p = subprocess.Popen(self.comando(), stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                      stderr=subprocess.DEVNULL, text=True)
            if not (self._linha(self.arranque) or {}).get('pronta'):
                self.para()
                return False
        return True

    def aquece(self, ainda=lambda: True):
        """Arranca ja, a parte (o Chatterbox leva ~35 s), para a primeira frase nao esperar tanto; so se ainda() continuar
        verdade quando chegar a vez (entretanto pode ter-se escolhido outra voz)."""
        def vai():
            with self.trinco:
                try:
                    if ainda():
                        self._arranca()
                except (OSError, ValueError):
                    self.para()
        if not self.trinco.locked():
            threading.Thread(target=vai, daemon=True).start()

    def diz(self, texto, espera):
        """Os bytes de um WAV com a frase dita, ou None."""
        with self.trinco:
            try:
                if not self._arranca():
                    return None
                self.p.stdin.write(json.dumps({'texto': texto}) + '\n')
                self.p.stdin.flush()
                r = self._linha(espera) or {}
            except (OSError, ValueError):
                self.para()
                return None
        return base64.b64decode(r['wav']) if r.get('wav') else None


ESCOLHA_VOZ = os.path.join(PASTA, 'voz.json')
# o texto que o Nelson le para gravar a voz (~20 s, com uma pergunta e uma exclamacao para a entoacao) e o da amostra
TEXTO_GRAVAR = ('Olá, esta é a minha voz. Estou a gravar este texto no meu Mac, devagar e no meu tom de sempre. De manhã '
                'gosto de abrir a janela, ouvir os pássaros e beber um café quente. Ao fim da tarde, quando o sol se põe '
                'sobre o rio, dou um passeio a pé e penso no que ainda quero fazer. Será que amanhã chove? Logo se vê!')
TEXTO_AMOSTRA = 'Olá! Esta é a minha voz, feita aqui no Mac. Agora a IA Livre pode responder-me assim, sem nada sair de casa.'


class Fala:
    """A voz do modo conversa do iPhone. Por omissao a F07 (ia/fala.py, o tiny-voca PT-PT, ~0,1 s por frase no CPU);
    ou «A minha voz» (ia/fala_chatterbox.py, o Chatterbox pt-PT com uma gravacao do proprio Nelson, feita na janela do Mac e guardada
    so no Mac). Se a voz escolhida falhar diz com a F07; sem nenhuma, o iPhone le com a voz da Apple."""
    PASTA = os.environ.get('ONDA_IA_VOZ') or os.path.expanduser('~/Library/Application Support/IA Livre/tiny-voca')
    CHATTERBOX = os.environ.get('ONDA_IA_CHATTERBOX') or os.path.expanduser('~/Library/Application Support/IA Livre/chatterbox')
    NOMES = {'f07': 'F07 · tiny-voca', 'minha': 'A minha voz'}

    def __init__(self):
        self.python = os.path.join(self.PASTA, 'venv', 'bin', 'python')
        self.pesos = os.path.join(self.PASTA, 'pesos', 'tiny-voca-pt-pt-2.1.1.pt')
        self.cpython = os.path.join(self.CHATTERBOX, 'venv', 'bin', 'python')
        self.referencia = os.path.join(PASTA, 'a-minha-voz', 'referencia.wav')     # so neste Mac
        self.amostra = os.path.join(PASTA, 'a-minha-voz', 'amostra.wav')
        self.f07 = Voz(lambda: [self.python, os.path.join(D, 'fala.py'), self.pesos], 60)
        self.minha = Voz(lambda: [self.cpython, os.path.join(D, 'fala_chatterbox.py'), self.referencia], 240)
        self.a_fazer = ''       # a amostra: 'a fazer', o erro, ou nada
        try:
            with open(ESCOLHA_VOZ, encoding='utf-8') as f:
                self.voz = json.load(f).get('voz')
        except (OSError, ValueError, AttributeError):
            self.voz = None
        if self.voz not in self.NOMES:
            self.voz = 'f07'

    def gravada(self):
        return os.path.exists(self.referencia) and os.path.exists(self.cpython)

    def estado(self):
        minha = self.gravada()
        return {'voz': self.voz if minha or self.voz != 'minha' else 'f07', 'a_fazer': self.a_fazer,
                'vozes': [[k, v] for k, v in self.NOMES.items() if minha or k != 'minha'],
                'amostra': os.path.exists(self.amostra), 'texto': TEXTO_GRAVAR}

    def _emite(self):
        clientes.emite(dict(self.estado(), t='voz'))

    def escolhe(self, voz):
        if voz not in self.NOMES or (voz == 'minha' and not self.gravada()):
            return
        self.voz = voz
        with open(ESCOLHA_VOZ, 'w', encoding='utf-8') as f:
            json.dump({'voz': voz}, f)
        if voz == 'minha':
            self.aquece()
        else:       # de volta a F07: o Chatterbox sai ja (devolve a memoria), quando acabar a frase que estiver a fazer
            threading.Thread(target=self._larga, daemon=True).start()
        self._emite()

    def _larga(self):
        with self.minha.trinco:
            self.minha.para()

    def aquece(self):
        """O iPhone entrou no modo conversa (ou escolheu-se a voz): o Chatterbox comeca ja a carregar."""
        if self.voz == 'minha' and self.gravada():
            self.minha.aquece(lambda: self.voz == 'minha')

    def diz(self, texto):
        """Os bytes de um WAV com a frase dita, ou None."""
        if self.voz == 'minha' and self.gravada():
            som = self.minha.diz(texto, 60)
            if som:
                return som
        if not (os.path.exists(self.python) and os.path.exists(self.pesos)):
            return None
        return self.f07.diz(texto, 30)

    def grava(self, dados):
        """A gravacao da voz do Nelson (um WAV mono de 16 bits, da janela do Mac): fica so no Mac, e faz-se uma amostra
        com ela. Devolve o erro, ou None."""
        try:
            som = base64.b64decode(str(dados.get('wav') or ''))
            with wave.open(io.BytesIO(som)) as w:
                seg = w.getnframes() / w.getframerate()
                certo = w.getnchannels() == 1 and w.getsampwidth() == 2
        except (ValueError, EOFError, wave.Error, ZeroDivisionError):
            certo, seg = False, 0
        if not certo:
            return 'A gravação não chegou bem ao Mac: grava outra vez.'
        if not 8 <= seg <= 60:
            return 'A gravação tem %d s: precisa de 15 a 20 s (lê o texto todo).' % seg
        if not os.path.exists(self.cpython):
            return 'Falta o Chatterbox pt-PT neste Mac (%s).' % self.CHATTERBOX
        os.makedirs(os.path.dirname(self.referencia), exist_ok=True)
        with open(self.referencia + '.part', 'wb') as f:
            f.write(som)
        os.replace(self.referencia + '.part', self.referencia)
        try:
            os.remove(self.amostra)
        except OSError:
            pass
        self.a_fazer = 'a fazer'
        self._emite()
        threading.Thread(target=self._faz_amostra, daemon=True).start()
        return None

    def _faz_amostra(self):
        with self.minha.trinco:     # a gravacao mudou: o Chatterbox volta a tirar a voz dela
            self.minha.para()
        som = self.minha.diz(TEXTO_AMOSTRA, 120)
        if som:
            with open(self.amostra, 'wb') as f:
                f.write(som)
            self.a_fazer = ''
        else:
            self.a_fazer = 'Não consegui fazer a amostra (a voz não arrancou); grava outra vez.'
        self._emite()


fala = Fala()


class Pedido(http.server.BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def log_message(self, *a):
        pass

    def _rede(self):
        return getattr(self.server, 'rede', False)

    def _q(self, nome):
        return urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query).get(nome, [''])[0]

    def _chave(self):
        return self._q('k') or self.headers.get('X-Chave', '')

    def _ok(self):
        if self._rede():    # outro aparelho da rede de casa: so com o codigo guardado (o Host e o nome ou o IP do Mac)
            return rede.vale(self._chave())
        # so desta maquina e com a chave (protege de paginas de outros sites a falar com o servidor)
        host = self.headers.get('Host', '')
        if host not in ('127.0.0.1:%d' % PORTA, 'localhost:%d' % PORTA):
            return False
        return secrets.compare_digest(self._chave().encode(), CHAVE.encode())

    def _envia(self, codigo, corpo, tipo='application/json; charset=utf-8'):
        if isinstance(corpo, str):
            corpo = corpo.encode('utf-8')
        self.send_response(codigo)
        self.send_header('Content-Type', tipo)
        self.send_header('Content-Length', str(len(corpo)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(corpo)

    def do_GET(self):
        caminho = urllib.parse.urlparse(self.path).path
        if caminho == '/vivo':
            return self._envia(200 if self._ok() else 403, '{}')
        if not self._ok():
            return self._envia(403, 'sem chave', 'text/plain; charset=utf-8')
        k = urllib.parse.quote(self._chave())
        if caminho == '/resumo' and not self._rede():     # o icone da barra de menus (ia/barra.swift)
            estado = ('dorme' if not motor.vivo else 'a carregar' if motor.modo == 'arranque' else
                      'a responder' if motor.gerando else 'pronto')
            return self._envia(200, json.dumps({'motor': estado, 'progresso': motor.progresso, 'fundo': FUNDO,
                                                'ligados': len(clientes.filas), 'rede': len(rede.ligacoes)}))
        if caminho == '/':      # a chave vai tambem nas ligacoes do manifest e do icone (o iPhone pede-os sem a pagina)
            with open(os.path.join(D, 'janela.html'), 'rb') as f:
                return self._envia(200, f.read().replace(b'__K__', k.encode()), 'text/html; charset=utf-8')
        if caminho == '/manifest.webmanifest':      # "Adicionar ao ecra principal": abre sozinha, sem as barras do Safari
            return self._envia(200, json.dumps({
                'name': 'IA Livre', 'short_name': 'IA Livre', 'start_url': '/?k=' + k, 'scope': '/', 'display': 'standalone',
                'background_color': '#f6f6f3', 'theme_color': '#f6f6f3',
                'icons': [{'src': '/icone.png?n=%d&k=%s' % (n, k), 'sizes': '%dx%d' % (n, n), 'type': 'image/png'}
                          for n in (180, 512)]}), 'application/manifest+json')
        if caminho == '/icone.png':
            n = 512 if self._q('n') == '512' else 180
            if n not in ICONES:
                ICONES[n] = icone_png(n)
            return self._envia(200, ICONES[n], 'image/png')
        if caminho == '/rede' and not self._rede():
            return self._envia(200, json.dumps(rede.estado()))
        if caminho == '/qr.png' and not self._rede():
            try:
                dados = rede.qr(self._q('qual'))
            except (OSError, subprocess.SubprocessError):
                dados = None
            return self._envia(200, dados, 'image/png') if dados else self._envia(404, '{}')
        if caminho == '/voz/amostra':       # a amostra da voz do Nelson, para ele a ouvir na janela
            try:
                with open(fala.amostra, 'rb') as f:
                    return self._envia(200, f.read(), 'audio/wav')
            except OSError:
                return self._envia(404, '{}')
        if caminho.startswith('/imagens/'):
            dados = imagens.le(caminho[len('/imagens/'):])
            return self._envia(200, dados, 'image/png') if dados is not None else self._envia(404, '{}')
        if caminho == '/conversas':
            return self._envia(200, json.dumps({'lista': lista_conversas(), 'gravada': motor.gravada}))
        if caminho == '/eventos':
            self.send_response(200)
            self.send_header('Content-Type', 'text/event-stream')
            self.send_header('Cache-Control', 'no-store')
            self.end_headers()
            f = clientes.junta()
            if FUNDO and not motor.vivo:    # alguem abriu a app (ou uma janela): o motor comeca ja a carregar
                motor.pede('pensa', motor.pensa)
            if self._rede():
                rede.ligacoes.add(self.connection)
            try:
                estado = dict(estado_geral(), local=not self._rede())
                self.wfile.write(('data: %s\n\n' % json.dumps(estado)).encode()); self.wfile.flush()
                while True:
                    try:
                        ev = f.get(timeout=15)
                        self.wfile.write(('data: %s\n\n' % json.dumps(ev)).encode())
                    except queue.Empty:
                        self.wfile.write(b': \n\n')
                    self.wfile.flush()
            except Exception:
                pass
            finally:
                clientes.sai(f)
                rede.ligacoes.discard(self.connection)
            return
        self._envia(404, '{}')

    def do_POST(self):
        if not self._ok():
            return self._envia(403, '{}')
        n = int(self.headers.get('Content-Length') or 0)
        try:
            dados = json.loads(self.rfile.read(n) or b'{}')
        except ValueError:
            dados = {}
        caminho = urllib.parse.urlparse(self.path).path
        if caminho == '/dorme' and not self._rede():      # o icone: libertar a memoria ja (so sem ninguem ligado)
            if motor.gerando or clientes.filas:
                return self._envia(409, json.dumps({'erro': 'Está alguém a usar a IA Livre.'}))
            motor.pede('dorme')
            return self._envia(200, '{}')
        if caminho == '/msg':
            texto = str(dados.get('texto', ''))[:60000]
            m = re.match(r'\s*/imagem\b(.*)', texto, re.S)
            d = ' '.join(m.group(1).split())[:1000] if m else ''
            base, forca = (str(dados.get('base') or '') if m else ''), dados.get('forca')
            if base and imagens.le(base) is None:
                clientes.emite({'t': 'aviso', 'x': 'A imagem a editar já não existe (era de uma conversa anterior?).'})
                base = ''
            base = {'nome': base, 'forca': min(0.95, max(0.1, float(forca) if isinstance(forca, (int, float)) else 0.55))
                    } if base else None
            if m and not imagens.escolha['ligadas']:
                clientes.emite({'t': 'aviso', 'x': 'As imagens estão desligadas: liga «Imagens na conversa» no menu.'})
            elif m and d and WEB and motor.vivo and motor.modo != 'arranque':
                # o botao Imagem / o /imagem: o Qwen escreve a descricao em ingles e chama a ferramenta imagem
                imagens.base = base
                antes = imagens.textos.get(base['nome']) if base else None
                if antes:      # uma imagem desta conversa: o Qwen fica a saber o que ela mostra
                    pedido = 'Faz uma imagem a partir desta: "%s" (a ferramenta já a leva). A mudança: ' % antes
                elif base:
                    pedido = 'Faz uma imagem a partir da que carreguei (a ferramenta já a leva; descreve o resultado): '
                else:
                    pedido = 'Faz uma imagem: '
                motor.pede('msg', pedido + d, bool(dados.get('pensa')))
            elif m:     # sem o motor de texto (ou sem ferramentas): a descricao vai tal e qual para o gerador
                if d:
                    imagens.pede(motor.conversa, d, base)
            else:
                imagens.base = None
                nome = str(dados.get('le') or '')
                png = imagens.originais.get(nome) or imagens.le(nome) if nome else None
                if png:
                    motor.pede('msg', texto, bool(dados.get('pensa')), {'url': '/imagens/' + nome, 'lido': anexo_lido(png)})
                else:
                    motor.pede('msg', texto, bool(dados.get('pensa')))
        elif caminho == '/carrega':
            r = imagens.carrega(dados)
            return self._envia(200 if r else 400, json.dumps(r or {'erro': 'imagem inválida'}))
        elif caminho == '/anonimo':     # o icone anonimo: comeca uma conversa que nao se grava (ou acaba-a)
            imagens.limpa()
            motor.pede('nova', bool(dados.get('ligado')))
        elif caminho == '/imagem':
            imagens.escolhe(dados)
        elif caminho == '/parar':
            motor.para()
            imagens.para()
        elif caminho == '/fala':        # o modo conversa do iPhone: uma frase dita pela voz do Mac, em WAV
            som = fala.diz(str(dados.get('texto', ''))[:2000])
            return self._envia(200, som, 'audio/wav') if som else self._envia(503, '{}')
        elif caminho == '/voz':         # a voz do modo conversa: a F07 ou a do Nelson
            fala.escolhe(str(dados.get('voz', '')))
        elif caminho == '/voz/aquece':  # o iPhone entrou no modo conversa
            fala.aquece()
        elif caminho == '/voz/grava' and not self._rede():     # so da janela do Mac: a gravacao nao sai dele
            erro = fala.grava(dados)
            if erro:
                return self._envia(400, json.dumps({'erro': erro}))
        elif caminho == '/acorda':
            motor.acorda()
        elif caminho == '/rede' and not self._rede():
            return self._envia(200, json.dumps(rede.muda(dados.get('ligada'), bool(dados.get('troca')), dados.get('fora'),
                                                                 dados.get('token'))))
        elif caminho == '/nova':        # a conversa nova grava-se (a anonima acaba aqui)
            imagens.limpa()
            motor.pede('nova', False)
        elif caminho == '/grava':
            if imagens.anonimo:
                return self._envia(400, json.dumps({'erro': 'No modo anónimo as conversas não se gravam.'}))
            nome = motor.grava()
            return self._envia(200 if nome else 400, json.dumps({'id': nome} if nome else {'erro': 'Ainda não há nada para gravar.'}))
        elif caminho == '/retoma':
            nome = str(dados.get('id', ''))
            if not le_conversa(nome):
                return self._envia(404, json.dumps({'erro': 'Essa conversa já não existe.'}))
            if nome != motor.gravada:
                imagens.limpa()
                if not motor.retoma_ja(nome):
                    motor.pede('retoma', nome)
        elif caminho == '/apaga':
            nome = str(dados.get('id', ''))
            if NOME_CONVERSA.fullmatch(nome):
                if motor.gravada == nome:
                    motor.gravada = None
                    clientes.emite({'t': 'gravada', 'id': None})
                try:
                    os.remove(os.path.join(CONVERSAS, nome + '.json'))
                except OSError:
                    pass
            return self._envia(200, json.dumps({'lista': lista_conversas(), 'gravada': motor.gravada}))
        elif caminho == '/pensa':
            motor.pede('pensa', bool(dados.get('ligado')))
        elif caminho == '/modelo':
            if dados.get('modelo') in MODELOS and dados.get('modelo') != motor.modelo:
                imagens.limpa()
                motor.pede('modelo', dados['modelo'])
        elif caminho == '/desempenho':
            if dados.get('desempenho') in DESEMPENHOS and dados.get('desempenho') != motor.desempenho:
                imagens.limpa()
                motor.pede('desempenho', dados['desempenho'])
        else:
            return self._envia(404, '{}')
        self._envia(200, '{}')


class Servidor(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


PERFIL = os.path.join(PASTA, 'chrome')


def abre_janela(url):
    """Uma janela do Chrome sem barras, com um perfil so dela; sem Chrome, o navegador por omissao. O Chrome abre-se
    pelo macOS (open -n), como se fosse aberto a mao: lancado diretamente por este processo (que a app deixa a correr
    sozinho) ficava parado sem nunca mostrar a janela. Com --url (a janela nativa, ia/janela.swift) so escreve o
    endereco no stdout: e ela que o mostra."""
    if '--url' in sys.argv:
        print(url, flush=True)
    elif os.path.exists(CHROME):
        os.makedirs(PERFIL, exist_ok=True)
        subprocess.call(['open', '-n', '-a', os.path.dirname(os.path.dirname(os.path.dirname(CHROME))), '--args',
                         '--app=' + url, '--user-data-dir=' + PERFIL, '--no-first-run', '--no-default-browser-check',
                         '--disable-extensions', '--window-size=880,920'])
    else:
        subprocess.call(['open', url])


def viva():
    """O servidor que ja esta a correr (o de fundo ou o de uma janela), ou None."""
    try:
        with open(ESTADO) as f:
            e = json.load(f)
        url = 'http://127.0.0.1:%d/vivo?k=%s' % (e['porta'], e['chave'])
        with urllib.request.urlopen(url, timeout=1) as r:
            if r.status == 200:
                return e
    except Exception:
        pass
    return None


def ja_aberta():
    """Se ja ha um servidor a correr (o de fundo, ou a app aberta outra vez), abre so outra janela para ele."""
    e = viva()
    if e:
        abre_janela('http://127.0.0.1:%d/?k=%s' % (e['porta'], e['chave']))
    return bool(e)


def main():
    global PORTA
    os.makedirs(PASTA, exist_ok=True)
    sem_janela = '--sem-janela' in sys.argv or FUNDO
    if FUNDO:       # a app aberta no Mac tem o servidor dela: o de fundo espera que ela feche
        while viva():
            time.sleep(20)
    elif not sem_janela and ja_aberta():
        return
    srv = None
    for p in range(PORTA, PORTA + 20):
        try:
            srv = Servidor(('127.0.0.1', p), Pedido)
            PORTA = p
            break
        except OSError:
            continue
    if srv is None:
        sys.exit('janela: nenhuma porta livre')
    rede.para_velho()       # antes de aceitar pedidos: daqui para a frente o tunel.pid e o deste processo
    with open(os.open(ESTADO, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), 'w') as f:
        json.dump({'porta': PORTA, 'chave': CHAVE}, f)
    url = 'http://127.0.0.1:%d/?k=%s' % (PORTA, CHAVE)
    motor.pensa = os.environ.get('ONDA_IA_PENSA', '0') not in ('', '0')
    if not FUNDO:       # arranca ja o motor; no de fundo, so quando alguem se ligar
        motor.pede('pensa', motor.pensa)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    rede.aplica()       # a rede de casa, se ficou ligada da ultima vez
    threading.Thread(target=aquece_ler, daemon=True).start()     # o leitor das imagens anexadas, pronto
    if sem_janela:
        print(url, flush=True)
    else:
        abre_janela(url)

    def acaba(*_):
        rede.fecha()        # o tunel (fora de casa) nao fica aberto sem a janela
        motor.fecha()
        imagens.fecha()
        try: os.remove(ESTADO)
        except OSError: pass
        # o Chrome do Mac fica a correr sem janelas: fecha-se o desta app (so o do perfil dela)
        subprocess.call(['pkill', '-f', 'user-data-dir=' + PERFIL])
        os._exit(0)

    signal.signal(signal.SIGTERM, acaba)
    signal.signal(signal.SIGINT, acaba)
    # fechou-se a janela (nenhuma pagina ligada ha 15 s; 90 s para a 1.a abrir): fecha o motor. No de fundo o servidor
    # fica; so o motor se fecha, DORME s depois de o ultimo sair
    while True:
        time.sleep(3)
        parado = time.time() - clientes.ultimo
        if FUNDO:
            if motor.vivo and not motor.gerando and not clientes.filas and parado > DORME:
                motor.pede('dorme')
        elif not sem_janela and not clientes.filas and parado > (15 if clientes.ja_ligou else 90):
            acaba()


if __name__ == '__main__':
    main()
