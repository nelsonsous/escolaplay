# Cabeçalhos dos «Problemas passo a passo» de Matemática do 3.º ano: o sítio da história, sem quantidades que pareçam a resposta.
from figuras import *
from figuras import _obj_, _bm_

PELES = ('pele1', 'pele2', 'pele3')
CABELOS = ('#5A3420', '#2A1B14', '#A5552A', 'ocre', '#3A2A22')
CORES = ('coral', 'azul', 'verde', 'amarelo', 'violeta', 'turq', 'rosa', 'laranja')


def cena(id, alt, fundo, elev=17, chao=-.22, **k): return figura(id, alt, fundo=fundo, elev=elev, tam=(1040, 560), margem=.035, chao=chao, **k)


def base(l, p, cor, x=0, y=0, z=0): return caixa(x, y, z - .22, l, p, .22, cor, r=.09, rug=.85, coat=0, sss=0)


def gente(x, y, z=0, s=1, i=0, bc='sorriso', bra=(18, 18), fr=(0, 0), rot=0, cor=None, longo=None):
    pele, cab = PELES[i % 3], CABELOS[i % 5]; cor = cor or CORES[i % 8]; longo = i % 2 == 0 if longo is None else longo
    with grupo(x, y, z, (0, 0, rot), s):
        boneco(0, 0, 0, 1, cor, pele, cab, longo, olhos=False)
        for d in (1, -1): esfera(d * .1, -.278, 1.03, .036, 'preto', esc=(1, .6, 1.25)); esfera(d * .175, -.245, .94, .042, 'rosac', esc=(1, .4, .7))
        boca(bc, -.3, .91, .07)
        for j, d in enumerate((1, -1)):
            with grupo(d * .2, -.02, .66, (-fr[j], -d * bra[j], 0)): tubo([(0, 0, 0), (d * .1, -.02, -.3)], .075, cor); esfera(d * .11, -.025, -.35, .08, pele)


def cesto(x, y, z, r=.6, a=.45, cor='#C98B52'):
    torno([(0, 0), (r * .75, 0), (r, a), (r * .9, a), (0, a * .7)], x, y, z, cor, suave=False, rug=.8)
    for h in (.3, .65): toro(x, y, z + a * h, r * (.75 + .25 * h) + .005, .025, 'madeirae')
    toro(x, y, z + a, r * .96, .06, 'madeirae')


def monte(x, y, z, r, cor, R=.5, camadas=3):
    """Monte de bolas (fruta, ovos, novelos) dentro de um cesto."""
    random.seed(int((x + 9) * 100))
    for k in range(camadas):
        Rk = R - k * r * 1.25; n = max(1, int(3.2 * Rk / r))
        for i in range(n): a = 2 * math.pi * i / n + k; esfera(x + Rk * math.cos(a), y + Rk * math.sin(a), z + k * r * 1.45 + random.uniform(-.02, .02), r, cor, rug=.35)
        esfera(x, y, z + k * r * 1.45 + .03, r, cor, rug=.35)


def banca(x, y, l, toldo, s=1):
    with grupo(x, y, 0, esc=s):
        for d in (-l / 2 + .1, l / 2 - .1): cilindro(d, .5, 0, .07, 2.6, 'madeirae')
        caixa(0, 0, .6, l, 1.0, .16, 'madeira'); [caixa(d, -.3, 0, .14, .14, .62, 'madeirae') for d in (-l / 2 + .2, l / 2 - .2)]
        n = int(l / .42); w = l / n
        for i in range(n): c = toldo if i % 2 else 'branco'; dx = -l / 2 + w * (i + .5); caixa(dx, .15, 2.55, w, 1.0, .1, c, rot=(16, 0, 0)); cilindro(dx, -.36, 2.4, w / 2, .08, c, rot=(100, 0, 0))


def laco(x, y, z, s=1, cor='amarelo'):
    for d in (1, -1): toro(x + d * .11 * s, y, z + .07 * s, .11 * s, .04 * s, cor, rot=(90, d * 30, 0))


def presente(x, y, z, l, cor, fita='amarelo'):
    caixa(x, y, z, l, l, l * .85, cor, r=.05); caixa(x, y, z, l * .18, l * 1.02, l * .86, fita, r=.01); caixa(x, y, z, l * 1.02, l * .18, l * .86, fita, r=.01); laco(x, y, z + l * .86, l * 1.6, fita)


def flor(x, y, z, r, cor, centro='amarelo'):
    for i in range(6): a = i * math.pi / 3; esfera(x + r * math.cos(a), y, z + r * math.sin(a), r * .7, cor, esc=(1, .5, 1))
    esfera(x, y - r * .4, z, r * .62, centro)


def moeda(x, y, z, r=.2, rot=(0, 0, 0)):
    with grupo(x, y, z, rot): cilindro(0, 0, 0, r, .07, '#FFC53D', metal=.55, rug=.3); toro(0, 0, .07, r * .68, r * .09, '#E8A317', metal=.55, rug=.3)


def peixe(x, y, z, s, cor, d=1):
    with grupo(x, y, z, esc=s):
        esfera(0, 0, 0, .25, cor, esc=(1.35, .6, 1)); forma([(0, 0), (-d * .25, .2), (-d * .25, -.2)][::-d], .07, cor, r=.02, x=-d * .28, y=0, z=0, rot=(90, 0, 0))
        esfera(d * .17, -.15, .06, .07, 'branco'); esfera(d * .19, -.2, .06, .037, 'preto')


def galinha(x, y, z, s=1, d=1, cor='branco'):
    with grupo(x, y, z, (0, 0, -d * 20), s):
        for p in (-.12, .12): cilindro(p, 0, 0, .03, .22, 'laranja'); [tubo([(p, 0, .02), (p + a, -.13, .02)], .022, 'laranja') for a in (-.07, .07)]
        esfera(0, 0, .48, .34, cor, esc=(1.15, .95, 1)); esfera(d * .2, -.05, .87, .23, cor)
        for i in range(3): esfera(d * (.12 + i * .08), -.05, 1.1 + .03 * (i == 1), .065, 'coral')
        cone(d * .38, -.12, .86, .07, .17, 'laranja', rot=(0, d * 90, 0), bis=.01); esfera(d * .34, -.14, .76, .05, 'coral', esc=(1, 1, 1.5))
        for dx in (.16, .34): esfera(d * dx, -.235, .93, .033, 'preto')
        esfera(-d * .08, -.28, .46, .18, cor, esc=(1.25, .45, .85))
        for a in (0, .18, .36): esfera(-d * .38, 0, .6 + a * .6, .1, cor, esc=(1.6, .5, .7), rot=(0, d * (25 + a * 80), 0))


def ovo(x, y, z, r=.13, cor='#FFE7C4'): esfera(x, y, z + r * 1.15, r, cor, esc=(1, 1, 1.28), rug=.4)


@cena('cena-feira', 'Uma banca de feira com cestos cheios de maçãs e laranjas.', '#BFE3FF', elev=16)
def _():
    base(7.2, 3.0, '#D9C3A0'); banca(0, .2, 4.6, 'coral')
    for x, c in ((-1.45, '#E8303F'), (0, 'laranja'), (1.45, '#8CC63F')): cesto(x, .05, .76, .66, .34); monte(x, .05, 1.1, .17, c, .43)
    gente(-3.0, -.3, 0, 1.3, 1, 'riso_grande', (30, 120)); gente(3.0, -.3, 0, 1.3, 4, bra=(45, 15))
    for x, c in ((-1.0, 'laranja'), (1.1, '#E8303F')): cesto(x, -.95, 0, .55, .36); monte(x, -.95, .34, .15, c, .36, 2)
    arvore(-3.0, 1.2, 1.4); arvore(3.0, 1.2, 1.6)


def estante(x, y, l, s=1):
    random.seed(int(x * 10) + 50)
    with grupo(x, y, 0, esc=s):
        caixa(0, .3, 0, l, .1, 3.0, 'madeirae', r=.02)
        for d in (-l / 2, l / 2): caixa(d, 0, 0, .12, .7, 3.0, 'madeira', r=.03)
        for k in range(4):
            z = .05 + k * .75; caixa(0, 0, z, l, .7, .1, 'madeira', r=.02)
            if k == 3: continue
            px = -l / 2 + .12
            while px < l / 2 - .25:
                w = random.uniform(.11, .2); h = random.uniform(.42, .62); caixa(px + w / 2, -.05, z + .1, w * .94, .48, h, random.choice(CORES), r=.02); px += w


@cena('cena-biblioteca', 'Uma biblioteca com estantes cheias, uma pilha de livros e um leitor.', '#FFE3B8', elev=14)
def _():
    base(7.2, 3.0, '#C98B52'); estante(-2.15, .9, 2.4); estante(2.15, .9, 2.4)
    for i, (c, g) in enumerate(zip(('coral', 'turq', 'amarelo', 'azul', 'verde', 'violeta', 'laranja'), (4, -9, 6, -3, 11, -7, 2))): livro(0, -.25, i * .27, 1.2, c, rot=(0, 0, g), aberto=False)
    livro(0, -.3, 1.93, .75, 'coral', rot=(14, 0, 0))
    gente(-1.45, -.65, 0, 1.25, 2, 'riso_grande', (20, 40), (40, 10)); gente(1.5, -.65, 0, 1.25, 1, bra=(15, 15), fr=(55, 55)); livro(1.5, -1.2, .75, .45, 'azul', rot=(50, 0, 0))


@cena('cena-museu', 'A entrada de um museu com colunas e visitantes a chegar.', '#C7E9D9', elev=13)
def _():
    base(7.2, 3.4, '#C9C2B4'); templo(0, .6, 0, 1.35)
    for i, (x, y) in enumerate(((-2.9, -.7), (-2.3, -1.0), (-.55, -1.15), (.35, -.85), (2.55, -.95), (3.05, -.55))):
        gente(x, y, 0, .95 if i in (1, 3) else 1.15, i, 'riso_grande' if i % 3 == 0 else 'sorriso', (20, 110) if i == 4 else (20, 20))
    arvore(-3.1, .8, 1.5); arvore(3.1, .8, 1.5)


@cena('cena-padaria', 'O balcão de uma padaria com pães e tabuleiros.', '#FFD6C9', elev=21)
def _():
    base(7.0, 3.0, '#C98B52')
    caixa(0, 0, 0, 5.2, 1.3, .95, '#E0A868', r=.08); caixa(0, 0, .93, 5.5, 1.5, .14, 'creme', r=.05)
    for x in (-1.7, 0, 1.7): caixa(x, -.66, .18, 1.4, .05, .6, '#C98B52', r=.03)
    crosta = dict(rug=.7, coat=.1)
    def pao(x, y, z, s=1, c='#D98E3F'):
        with grupo(x, y, z, esc=s):
            esfera(0, 0, .2, .4, c, esc=(1.25, .8, .65), **crosta)
            for d in (-.22, 0, .22): esfera(d, -.02, .43, .09, '#F3C57E', esc=(.55, 2.2, .45), rot=(0, 0, 25), **crosta)
    caixa(-1.65, -.1, 1.07, 1.7, 1.1, .07, 'cinza', r=.03, metal=.6, rug=.35)
    for i in range(3):
        for j in range(2): pao(-2.15 + i * .5, -.3 + j * .4, 1.12, .48, '#E8A24C')
    cesto(1.75, .1, 1.07, .72, .45)
    for k, (x, g) in enumerate(((1.4, -30), (1.65, -10), (1.95, 12), (2.2, 30))): tubo([(x, .1, 1.25), (x + g * .012, .2, 2.35)], .13, '#D98E3F', raios=[.8, 1.15, .8], **crosta)
    pao(0, -.15, 1.05, 1.35); pao(.05, .35, 1.3, .95, '#B96F2C'); pao(.95, -.45, 1.05, .6)
    gente(-.2, .95, .35, 1.55, 3, 'riso_grande', (35, 35), cor='branco', longo=True)
    with grupo(-.2, .93, 2.0): cilindro(0, 0, .0, .28, .25, 'branco'); [esfera(d, 0, .34, .22, 'branco') for d in (-.18, 0, .18)]
    for x in (-3.1, 3.1): cilindro(x, .7, 0, .35, .5, 'turq'); [esfera(x + d, .7, .75 + e, r, 'verde', rug=.8) for d, e, r in ((0, .1, .35), (.2, -.12, .24), (-.2, -.1, .24))]


@cena('cena-comboio', 'Um comboio colorido parado numa estação, com passageiros.', '#FFE9A8', elev=14)
def _():
    base(7.6, 3.0, '#CDBFA8')
    for y in (.45, .95): caixa(0, y, 0, 7.6, .08, .07, 'cinzae', r=.02, metal=.6)
    for i in range(20): caixa(-3.6 + i * .38, .7, 0, .14, .9, .03, 'madeirae', r=.008)
    def rodas(xs, r=.24):
        for x in xs: cilindro(x, .36, r + .05, r, .12, 'preto', rot=(90, 0, 0)); cilindro(x, .25, r + .05, r * .4, .03, 'amarelo', rot=(90, 0, 0))
    with grupo(0, .05, 0):
        # locomotiva
        caixa(2.45, .7, .42, 1.9, .65, .2, 'tinta'); cilindro(1.95, .7, 1.05, .45, 1.2, 'coral', rot=(0, 90, 0)); cilindro(3.15, .7, 1.05, .47, .1, 'amarelo', rot=(0, 90, 0))
        caixa(1.75, .7, .6, .8, .75, 1.35, 'coral', r=.08); caixa(1.75, .7, 1.93, 1.0, .9, .14, 'tinta'); caixa(1.75, .3, 1.2, .48, .05, .48, 'gelo', r=.04)
        cilindro(2.85, .7, 1.4, .13, .42, 'tinta', r2=.19); [esfera(x, .7, z, r, 'branco', rug=.9) for x, z, r in ((2.75, 2.15, .2), (2.4, 2.45, .27), (1.9, 2.6, .32))]
        rodas((1.75, 2.5, 3.05))
        for k, (x, c) in enumerate(((-.05, 'azul'), (-2.15, 'verde'))):
            caixa(x, .7, .45, 1.95, .65, 1.2, c, r=.1); caixa(x, .7, 1.63, 2.05, .75, .14, 'amarelo')
            for j, dx in enumerate((-.55, .05, .65)):
                caixa(x + dx - .05, .36, .98, .48, .05, .52, 'gelo', r=.04)
                with grupo(x + dx - .05, .33, .77, esc=.48): gente(0, 0, 0, 1, k * 3 + j, 'riso_grande')
                caixa(x + dx - .05, .3, .9, .54, .08, .1, 'branco', r=.02)
            rodas((x - .6, x + .6)); caixa(x + 1.02, .7, .65, .2, .1, .1, 'tinta')
    gente(-1.2, -.75, 0, 1.05, 2, bra=(20, 140)); gente(.7, -.8, 0, 1.15, 4); caixa(1.15, -.8, 0, .42, .28, .36, 'laranja', r=.08); toro(1.15, -.8, .4, .11, .025, 'tinta', rot=(90, 0, 0))
    for x in (-3.55, 3.6): cilindro(x, -.6, 0, .05, 1.9, 'tinta'); esfera(x, -.6, 2.0, .2, 'amareloc', emis=1)


@cena('cena-horta', 'Uma horta com canteiros de cenouras e um cesto.', '#BFE3FF', elev=24)
def _():
    base(7.0, 3.4, 'relva')
    def cenoura(x, y, z, s=1, rot=(0, 0, 0)):
        with grupo(x, y, z, rot, s):
            torno([(0, -.55), (.06, -.45), (.17, -.1), (.19, .02), (.1, .08), (0, .09)], cor='#FF8A1F', rug=.55)
            for a, b in ((-.16, .3), (0, .42), (.16, .3), (.05, .28)): tubo([(0, 0, .05), (a * .5, 0, b * .7), (a, 0, b)], .045, 'verde', raios=[.5, 1.2, .5])
    for k, y in enumerate((-.35, .65)):
        caixa(.7, y, 0, 4.6, .7, .24, 'terra', r=.12, rug=1, coat=0)
        for i in range(8): cenoura(-1.2 + i * .55 + .1 * k, y, .38, 1.05)
    cesto(-2.55, -.35, 0, .75, .55)
    for i, (x, y, g) in enumerate(((-2.85, -.35, -35), (-2.55, -.45, -5), (-2.25, -.3, 30), (-2.7, -.15, -15), (-2.4, -.1, 18))): cenoura(x, y, .72, 1.35, (0, g, 0))
    gente(3.05, -.5, 0, 1.35, 3, 'riso_grande', (30, 75), (10, 50))
    with grupo(-3.0, .9, 0): cilindro(0, 0, 0, .28, .45, 'azul'); tubo([(.22, 0, .1), (.6, 0, .45)], .06, 'azul'); toro(0, 0, .5, .2, .035, 'azule', rot=(90, 0, 0))
    for i in range(13): x = -3.2 + i * .54; caixa(x, 1.5, 0, .14, .08, .75, 'branco', r=.04)
    caixa(0, 1.55, .4, 6.8, .05, .1, 'branco')


@cena('cena-cromos', 'Uma caderneta de cromos aberta, com estrelas e bichos, ao lado de uma saqueta.', '#D9CBFF', elev=48)
def _():
    base(7.0, 3.8, '#B9A2F0')
    def cromo(x, y, z, k, g=0):
        with grupo(x, y, z, (0, 0, g)):
            caixa(0, 0, 0, .72, .84, .035, 'branco', r=.012); caixa(0, 0, .03, .62, .74, .014, ('azulc', 'amareloc', 'verdec', 'rosac', 'turqc', 'violetac')[k % 6], r=.004)
            t = k % 4
            if t == 0: forma(estrela_pts(.25, .13), .08, 'amarelo' if k % 6 != 1 else 'laranja', r=.02, z=.04)
            else:
                c = ('#F08A3C', '#8C93A8', '#F7EDE6')[t - 1]
                esfera(0, -.03, .06, .2, c, esc=(1, 1, .35))
                for d in (1, -1):
                    if t == 3: esfera(d * .09, .21, .06, .065, c, esc=(1, 2.4, .4))
                    else: cone(d * .13, .11, .06, .09, .16, c, rot=(-90, d * 28, 0), bis=.01) if t == 1 else esfera(d * .16, .13, .06, .09, c, esc=(1, 1, .4))
                    esfera(d * .07, -.01, .13, .03, 'preto')
                esfera(0, -.09, .13, .035, 'rosa', esc=(1.2, 1, .8))
    with grupo(-.55, 0, 0):
        for d in (1, -1):
            caixa(d * 1.3, 0, 0, 2.55, 2.75, .1, 'coral', r=.04); caixa(d * 1.27, 0, .09, 2.4, 2.6, .05, 'creme', r=.015)
            for i in range(3):
                for j in range(3):
                    x, y = d * 1.27 + (i - 1) * .77, (1 - j) * .85
                    if (i * 2 + j + (d > 0)) % 5 == 3: caixa(x, y, .14, .66, .78, .008, '#E5D3B0', r=.003)
                    else: cromo(x, y, .14, i + 3 * j + (d > 0) * 2)
        caixa(0, 0, .08, .08, 2.7, .1, 'tijolo', r=.03)
    with grupo(2.75, -.25, 0, (0, 0, -14)):
        caixa(0, 0, 0, 1.15, 1.55, .16, 'azul', r=.07)
        for y in (-.77, .77): caixa(0, y, .02, 1.15, .14, .09, 'cinza', r=.02, metal=.7, rug=.3)
        forma(estrela_pts(.36, .19), .1, 'amarelo', r=.03, z=.17)
    cromo(2.35, 1.2, .01, 5, 24); cromo(-3.35, -1.2, .01, 2, -22); cromo(2.3, -1.45, .01, 4, 12)


@cena('cena-tampinhas', 'Um garrafão transparente cheio de tampinhas de várias cores.', '#C8EEF5', elev=17)
def _():
    base(7.0, 3.0, '#E8C08A'); random.seed(7)
    def tampa(x, y, z, c, rot):
        with grupo(x, y, z, rot):
            cilindro(0, 0, -.06, .19, .13, c, bis=.025, n=20); toro(0, 0, .07, .11, .022, mistura(c, 'branco', .35))
    torno([(0, 0), (1.35, 0), (1.45, .12), (1.45, 2.3), (1.1, 2.7), (.5, 2.92), (.48, 3.15), (.55, 3.2), (.55, 3.28), (.45, 3.28)], cor='#BFE9FF', alfa=.1, rug=.04, coat=0, sss=0, suave=False)
    for z in (.7, 1.5, 2.3): toro(0, 0, z, 1.455, .025, 'gelo', alfa=.45)
    toro(0, 0, 3.26, .5, .06, 'azul'); torno([(1.1, 2.7), (.5, 2.92), (.49, 3.24)], cor='#4FB4E8', alfa=.55, rug=.05, coat=0, sss=0)
    for k in range(11):
        z = .12 + k * .19; R = 1.24 if k < 9 else 1.0
        for i in range(int(R * 17)):
            a = i * 2 * math.pi / int(R * 17) + k * .4; tampa(R * math.cos(a), R * math.sin(a), z, random.choice(CORES), (random.uniform(45, 115), 0, math.degrees(a) + 90))
        for i in range(9): a = random.uniform(0, 6.3); q = random.uniform(0, R - .35); tampa(q * math.cos(a), q * math.sin(a), z + .05, random.choice(CORES), (random.uniform(-50, 50), random.uniform(-50, 50), 0))
    for i in range(34):
        x = random.choice((-1, 1)) * random.uniform(1.75, 3.2); tampa(x, random.uniform(-1.1, .7), .07, random.choice(CORES), (random.uniform(-8, 8), random.uniform(-8, 8), 0))
    gente(-2.55, .5, 0, 1.35, 1, 'riso_grande', (20, 120)); gente(2.55, .5, 0, 1.35, 2, bra=(120, 20))


def pilha(x, y, n, k):
    random.seed(k)
    for i in range(n): livro(x + random.uniform(-.06, .06), y, i * .27, .95, CORES[(i + k) % 8], rot=(0, 0, random.uniform(-10, 10)), aberto=False)


@cena('cena-leitura', 'Duas crianças, cada uma ao lado da sua pilha de livros; uma pilha é mais alta.', '#FFD0DF', elev=13)
def _():
    base(6.6, 2.6, '#E79AB5'); pilha(-.75, 0, 11, 1); pilha(.95, 0, 7, 4)
    gente(-2.2, -.2, 0, 1.75, 2, 'riso_grande', (30, 80), longo=True); gente(2.45, -.2, 0, 1.75, 1, 'riso_grande', (80, 30), longo=False)


@cena('cena-girassois', 'Dois girassóis de alturas diferentes num jardim.', '#AEDCFF', elev=10)
def _():
    base(6.4, 2.4, 'relva')
    def girassol(x, h, r):
        tubo([(x, 0, 0), (x + .08, 0, h * .5), (x, 0, h)], .11, 'verde', raios=[1.2, 1, .9])
        for z, d in ((h * .3, 1), (h * .55, -1)): esfera(x + d * .42, 0, z + .12, .34, 'verde', esc=(1.35, .25, .6), rot=(0, -d * 25, 0))
        for i in range(16):
            a = i * math.pi / 8; esfera(x + r * math.cos(a), -.12 + .04 * (i % 2), h + r * math.sin(a), r * .36, '#FFC61A' if i % 2 else '#FFD83D', esc=(1.7, .35, .75), rot=(0, -math.degrees(a), 0))
        esfera(x, -.18, h, r * .74, '#7A4A22', esc=(1, .42, 1), rug=.9)
        for i in range(30): a = i * 2.4; q = r * .6 * (i / 30) ** .5; esfera(x + q * math.cos(a), -.18 - r * .3 * (1 - (q / (r * .74)) ** 2) ** .5, h + q * math.sin(a), r * .055, '#4E2D12')
        for d in (1, -1): esfera(x + d * r * .26, -.18 - r * .34, h + r * .12, r * .085, 'preto')
        tubo([(x - r * .24, -.18 - r * .33, h - r * .14), (x, -.18 - r * .35, h - r * .27), (x + r * .24, -.18 - r * .33, h - r * .14)], r * .035, 'preto')
    girassol(-1.05, 3.0, .68); girassol(1.2, 1.85, .6)
    gente(-2.6, -.4, 0, 1.15, 4, 'aberta', (20, 130)); gente(2.6, -.4, 0, 1.15, 2, bra=(60, 20))
    for x, y in ((-.3, -.7), (.35, -.4), (-1.9, .4), (2.0, .5), (.1, .6)): flor(x, y, .22, .09, 'branco'); cilindro(x, y + .03, 0, .02, .2, 'verdee')
    nuvem(2.5, .9, 3.2, .65)


@cena('cena-estadio', 'Um estádio com relvado, balizas, jogadores e bancadas cheias de gente.', '#1E3A6E', elev=27, luz=.9)
def _():
    base(7.8, 4.0, '#59B94A')
    for i in range(10): caixa(-3.35 + i * .745, -.35, 0, .37, 3.0, .006, '#6CCB5A', r=.001)
    y = -.35
    for x, yy, l, p in ((0, 1.1, 7.0, .05), (0, -1.8, 7.0, .05), (-3.5, y, .05, 2.95), (3.5, y, .05, 2.95), (0, y, .05, 2.95)): caixa(x, yy, .01, l, p, .01, 'branco', r=.003)
    toro(0, y, .015, .65, .025, 'branco')
    for d in (1, -1):
        x = d * 3.3
        for yy in (-.85, .15): cilindro(x, yy, 0, .055, .95, 'branco')
        tubo([(x, -.85, .95), (x, .15, .95)], .055, 'branco', suave=False)
        for i in range(6): yy = -.85 + i * .2; tubo([(x, yy, .95), (x + d * .4, yy, .02)], .01, 'branco', suave=False)
        for k in (.35, .7): tubo([(x + d * .4 * k, -.85, .95 * (1 - k)), (x + d * .4 * k, .15, .95 * (1 - k))], .01, 'branco', suave=False)
    for k in range(3):
        caixa(0, 1.55 + k * .42, 0, 7.8, .42, .35 + k * .45, ('azulc', 'gelo', 'azulc')[k], r=.03)
        for i in range(22):
            x = -3.65 + i * .347 + .08 * (k % 2); z = .35 + k * .45; j = i * 3 + k
            esfera(x, 1.55 + k * .42, z + .16, .15, CORES[j % 8], esc=(1, 1, 1.15)); esfera(x, 1.5 + k * .42, z + .42, .13, PELES[j % 3]); esfera(x, 1.53 + k * .42, z + .48, .13, CABELOS[j % 5])
    for i, (x, yy, c) in enumerate(((-1.7, -.3, 'coral'), (-.95, -1.2, 'coral'), (1.1, .25, 'amarelo'), (1.9, -.9, 'amarelo'))): gente(x, yy, 0, .8, i, 'riso_grande', (60, 20) if i % 2 else (20, 60), cor=c)
    bola(.1, -1.0, 0, .24)
    for d in (1, -1):
        cilindro(d * 3.8, 1.6, 0, .08, 3.0, 'cinza'); caixa(d * 3.8, 1.5, 2.9, .75, .15, .45, 'tinta')
        for i in range(3): esfera(d * 3.8 - .22 + i * .22, 1.4, 3.12, .09, '#FFF7C2', emis=4)


@cena('cena-ovos', 'Caixas de ovos abertas, todas iguais, numa mesa.', '#FFF0C2', elev=42)
def _():
    base(7.2, 3.8, '#C98B52')
    def cx(x, y, g=0):
        with grupo(x, y, 0, (0, 0, g)):
            caixa(0, 0, 0, 1.75, 1.15, .32, '#B9C4CF', r=.1, rug=.95, coat=0)
            for i in range(3):
                for j in range(2): px, py = -.55 + i * .55, -.27 + j * .54; toro(px, py, .33, .22, .06, '#A9B5C2', rug=.95, coat=0); ovo(px, py, .2, .2, '#FFD9A8' if (i + j) % 3 else '#FFF1DC')
            with grupo(0, .6, .28, (-20, 0, 0)): caixa(0, .06, 0, 1.75, .14, .95, '#B9C4CF', r=.07, rug=.95, coat=0); esfera(0, -.02, .5, .26, 'amarelo', esc=(1.2, .15, 1))
    for i, x in enumerate((-2.25, 0, 2.25)): cx(x, .75, (i - 1) * -5); cx(x, -.85, (i - 1) * 6)


@cena('cena-jarras', 'Jarras iguais com flores, em cima de uma mesa.', '#D4F2D0', elev=15)
def _():
    base(7.0, 2.8, '#C98B52')
    caixa(0, 0, .55, 6.4, 1.4, .14, '#E0A868', r=.05); [cilindro(x, y, 0, .09, .57, 'madeirae') for x in (-2.95, 2.95) for y in (-.5, .5)]
    for k, x in enumerate((-2.2, 0, 2.2)):
        with grupo(x, 0, .68, esc=1 if k != 1 else 1.02):
            torno([(0, 0), (.38, 0), (.55, .35), (.45, .75), (.3, .98), (.38, 1.15), (.3, 1.15), (0, 1.0)], cor='#3D7BFF', rug=.18)
            for z in (.28, .72): toro(0, 0, z, .53 - abs(z - .4) * .25, .028, 'branco')
            for i, (dx, dz, c) in enumerate(((-.55, 1.85, 'coral'), (.02, 2.25, 'amarelo'), (.55, 1.9, 'rosa'), (-.25, 1.55, 'violeta'), (.3, 1.55, 'laranja'))):
                tubo([(0, 0, 1.0), (dx * .6, -.05 * i, 1.4), (dx, -.05 * i, dz)], .035, 'verdee'); flor(dx, -.05 * i - .04, dz, .17, c, 'amarelo' if c != 'amarelo' else 'laranja')
            for d in (1, -1): esfera(d * .3, -.1, 1.3, .18, 'verde', esc=(1.4, .3, .6), rot=(0, -d * 35, 0))


@cena('cena-cadeiras', 'Filas de cadeiras viradas para um palco com cortinas.', '#E4D6FF', elev=30)
def _():
    base(7.2, 5.0, '#B77F4C', y=-.2)
    caixa(0, 1.7, 0, 6.6, 1.2, .55, '#8A5A32', r=.05); caixa(0, 2.3, .5, 5.6, .1, 1.8, '#5E8FD6', r=.02)
    for d in (1, -1):
        for i in range(4): cilindro(d * (3.15 - i * .23), 1.8 + (i % 2) * .12, .5, .17, 2.0, '#C81E3A', rug=.75, coat=0)
    for i in range(18): cilindro(-3.1 + i * .365, 1.75, 2.35 - .09 * (i % 2), .21, .4, '#A8172F', rug=.75, coat=0)
    estrela(0, 2.2, 1.55, .45, 'amarelo'); [estrela(d, 2.2, 1.2, .2, 'amareloc') for d in (-1.1, 1.1)]
    for k, y in enumerate((.45, -.55, -1.55)):
        for i in range(8):
            x = -2.9 + i * .77 + (.0 if i < 4 else .41)
            x = -2.95 + i * .8 + (.3 if i > 3 else 0)
            caixa(x, y, .35, .55, .5, .1, 'coral'); caixa(x, y - .24, .4, .55, .1, .55, 'coral', r=.05)
            for dx in (-.2, .2):
                for dy in (-.18, .18): cilindro(x + dx, y + dy, 0, .035, .37, 'tinta')


@cena('cena-cinema', 'Uma sala de cinema com o ecrã, um balde de pipocas e bilhetes.', '#24184A', elev=14, luz=.75)
def _():
    base(7.4, 3.0, '#7A2E4E')
    caixa(.3, 1.1, .85, 4.9, .15, 2.5, 'tinta', r=.06); caixa(.3, 1.0, .98, 4.6, .05, 2.24, '#9FD6FF', r=.02, emis=.55)
    esfera(1.7, .93, 2.7, .3, 'amarelo', esc=(1, .2, 1), emis=1)
    for x, a, c in ((-.7, 1.1, '#3F9E55'), (.9, 1.45, '#2F8A4A'), (2.0, .85, '#3F9E55')): forma([(-1.0, 0), (1.0, 0), (0, a)], .06, c, r=.01, x=x, y=.95, z=1.0, rot=(90, 0, 0))
    for d in (-2.75, 3.35):
        for i in range(3): cilindro(d + (i - 1) * .2, 1.0 + .1 * (i % 2), 0, .15, 3.6, '#C81E3A', rug=.75, coat=0)
    def pipocas(x, y, z=0, s=1):
        random.seed(3)
        with grupo(x, y, z, esc=s):
            for i in range(14): a0 = i * 360 / 14; torno([(.45, 0), (.72, 1.3)], cor='coral' if i % 2 else 'branco', suave=False, ang=360 / 14, rot=(0, 0, a0))
            cilindro(0, 0, 0, .45, .05, 'coral'); toro(0, 0, 1.3, .72, .045, 'coral'); cilindro(0, 0, 1.1, .68, .1, 'amareloc')
            for i in range(90):
                a = i * 2.4; q = .68 * ((i % 30) / 30) ** .5; px, py, pz = q * math.cos(a), q * math.sin(a), 1.33 + (.68 - q) * .75 + random.uniform(-.04, .1)
                for d in range(3): esfera(px + random.uniform(-.06, .06), py + random.uniform(-.06, .06), pz + random.uniform(-.04, .06), .095, ('#FFF2C4', '#FFE08A', '#FFFBEA')[d], rug=.8, n=14)
    pipocas(-2.05, -.55, 0, 1.15)
    def bilhete(x, y, z, g, c):
        with grupo(x, y, z, (0, g, 0)):
            forma([(-.65, -.33), (.65, -.33), (.65, -.1), (.55, 0), (.65, .1), (.65, .33), (-.65, .33), (-.65, .1), (-.55, 0), (-.65, -.1)], .08, c, r=.012, rot=(90, 0, 0))
            forma(estrela_pts(.17, .09), .05, 'coral', r=.01, x=-.12, y=-.06, rot=(90, 0, 0)); [caixa(.27, -.05, -.24 + i * .17, .035, .02, .1, 'coral', r=.005) for i in range(3)]
    bilhete(2.1, -.8, .45, -12, 'amarelo'); bilhete(2.4, -.65, .95, 16, 'amareloc')
    with grupo(1.0, -.9, 0): cilindro(0, 0, 0, .24, .75, 'azul', r2=.32); cilindro(0, 0, .74, .34, .07, 'branco'); tubo([(0, 0, .7), (.1, 0, 1.2), (.32, 0, 1.3)], .045, 'coral')
    for i in range(16): x, y = random.uniform(-1.3, .5), random.uniform(-1.25, -.55); esfera(x, y, .08, .09, '#FFF2C4', rug=.8, n=14)
    for x, i in ((-.45, 0), (.4, 1)): esfera(x, .0, .85, .3, CABELOS[i]); caixa(x, -.3, 0, .72, .18, .72, '#C81E3A', r=.09)


@cena('cena-berlindes', 'Berlindes coloridos a serem repartidos por saquinhos iguais.', '#BDEBE4', elev=30)
def _():
    base(7.2, 3.6, '#E8C08A'); random.seed(5)
    def berlinde(x, y, z, c, r=.17): esfera(x, y, z + r, r, c, rug=.05, coat=1); esfera(x - r * .3, y - r * .8, z + r * 1.4, r * .2, 'branco', emis=1)
    def saco(x, y, c):
        torno([(0, 0), (.48, 0), (.62, .2), (.56, .55), (.34, .78), (.46, 1.0), (.38, .98), (.27, .8), (0, .72)], x, y, 0, c, rug=.85, coat=0)
        toro(x, y, .79, .345, .04, 'amarelo'); laco(x, y - .38, .72, .9, 'amarelo')
        for i in range(5): a = i * 1.26; berlinde(x + .18 * math.cos(a), y + .18 * math.sin(a), .76 + .04 * (i % 2), CORES[(i + int(x * 3 + 9)) % 8], .14)
    for x in (-2.35, 0, 2.35): saco(x, .75, '#B07CD8')
    cores = ('coral', 'azul', 'verde', 'amarelo', 'turq', 'rosa')
    for i in range(46):
        x, y = random.uniform(-1.7, 1.7), random.uniform(-1.45, -.25); berlinde(x, y, 0, cores[i % 6], random.uniform(.13, .18))
    gente(-2.75, -.7, 0, 1.3, 1, 'riso_grande', (20, 20), (20, 75), rot=20); gente(2.75, -.7, 0, 1.3, 2, bra=(20, 20), fr=(75, 20), rot=-20)


@cena('cena-bolachas', 'Um tabuleiro de bolachas acabadas de fazer e pratos iguais.', '#FFDDB0', elev=36)
def _():
    base(7.4, 3.6, '#C98B52')
    caixa(0, .55, 0, 4.0, 2.0, .1, 'cinzae', r=.04, metal=.7, rug=.35)
    for x, y, l, p in ((0, 1.53, 4.0, .1), (0, -.43, 4.0, .1), (-1.96, .55, .1, 2.0), (1.96, .55, .1, 2.0)): caixa(x, y, .08, l, p, .14, 'cinza', r=.04, metal=.7, rug=.3)
    for i in range(7):
        for j in range(3): bolacha(-1.62 + i * .54, -.03 + j * .58, .12 + .0, .24, rot=(0, 0, i * 47 + j * 80))
    for k, x in enumerate((-2.4, 0, 2.4)):
        prato(x, -1.15, 0, .72, 'turq')
        for i, (dx, dy) in enumerate(((-.2, .0), (.2, .05))): bolacha(x + dx, -1.15 + dy, .07 + i * .02, .24, rot=(0, 0, k * 40 + i * 90))
    with grupo(-2.95, .7, 0):
        torno([(0, 0), (.36, 0), (.42, .15), (.42, 1.0), (.3, 1.12), (.3, 1.2), (0, 1.2)], cor='gelo', alfa=.3, rug=.05, coat=0, sss=0); cilindro(0, 0, .06, .38, .85, 'branco'); cilindro(0, 0, 1.18, .33, .16, 'coral')
    with grupo(2.9, .7, 0, (0, 0, 30)):
        esfera(0, 0, .3, .34, 'coral', esc=(1.3, 1, .9)); esfera(.42, 0, .42, .2, 'coral'); tubo([(-.3, 0, .35), (-.75, 0, .5)], .08, 'madeirae'); toro(.62, 0, .42, .09, .02, 'branco', rot=(0, 90, 0))


@cena('cena-autocarro', 'Um autocarro amarelo com crianças à janela.', '#C5E6FF', elev=11)
def _():
    base(7.4, 2.8, 'relva'); caixa(0, -.2, 0, 7.4, 1.8, .03, '#4A556B', r=.008)
    for i in range(7): caixa(-3.2 + i * 1.07, -.95, .03, .5, .12, .008, 'branco', r=.002)
    am = '#FFC21A'
    caixa(-.15, 0, .5, 5.2, 1.3, 1.75, am, r=.25); caixa(2.6, 0, .5, .7, 1.25, .95, am, r=.2); caixa(-.15, 0, 2.2, 4.9, 1.15, .16, 'branco', r=.07)
    caixa(-.15, -.66, .92, 5.2, .03, .14, 'tinta', r=.008)
    for i in range(5):
        x = -2.2 + i * .9; caixa(x, -.66, 1.3, .74, .04, .72, 'azulc', r=.09, rug=.15)
        with grupo(x, -.72, .92, esc=.72): gente(0, 0, 0, 1, i + 1, 'riso_grande', (20, 135) if i % 2 == 0 else (20, 20))
        caixa(x, -.74, 1.2, .82, .1, .12, am, r=.03)
    caixa(2.29, -.66, .62, .34, .04, 1.35, 'azulc', r=.06, rug=.15); gente(2.55, -.55, 1.02, .62, 6)
    for x in (-1.9, 1.85): cilindro(x, -.5, .48, .48, .32, 'preto', rot=(90, 0, 0)); cilindro(x, -.82, .48, .22, .05, 'cinza', rot=(90, 0, 0), metal=.6)
    esfera(2.95, -.45, .85, .11, 'amareloc', emis=1.5); caixa(3.0, 0, .48, .12, 1.3, .2, 'cinza', r=.04)
    for x, h in ((-3.35, 1.4), (3.5, 1.1), (-2.2, 1.0), (1.0, 1.15)): arvore(x, 1.0 if abs(x) < 3 else .7, h if abs(x) > 3 else h * 2.0, 0)
    nuvem(-2.3, 1.2, 3.3, .7); esfera(2.6, 1.2, 3.2, .35, 'amarelo', emis=1)


@cena('cena-fabrica', 'Uma fábrica com um tapete rolante cheio de pacotes.', '#D5DEEA', elev=19)
def _():
    base(7.6, 3.0, '#8C9AB0')
    caixa(0, 0, .65, 5.6, 1.0, .25, 'tinta', r=.1)
    for x in (-2.8, 2.8): cilindro(x, .5, .775, .2, 1.0, 'cinza', rot=(90, 0, 0), metal=.7, rug=.3)
    for i in range(18): caixa(-2.6 + i * .306, 0, .89, .05, .98, .02, 'cinzae', r=.005)
    for x in (-2.2, -.7, .8, 2.3): caixa(x, .1, 0, .2, .6, .65, 'cinza', r=.03, metal=.5)
    for x in (-2.4 + i * .5 for i in range(11)): cilindro(x, -.48, .72, .07, .06, 'amarelo', rot=(90, 0, 0))
    for i, x in enumerate((-2.1, -1.15, -.2, .75, 1.7, 2.55)):
        c = ('coral', 'turq', 'amarelo')[i % 3]; caixa(x, 0, .91, .62, .62, .68, c, r=.07); caixa(x, -.315, 1.1, .4, .02, .3, 'branco', r=.04); estrela(x, -.335, 1.25, .12, c)
    caixa(-3.4, .1, 0, 1.1, 1.3, 2.4, 'azul', r=.1); caixa(-2.87, .1, .9, .1, .9, .85, 'preto', r=.03); engrenagem(-3.4, -.6, 1.85, .38, 9, 'amarelo')
    for i, (x, z) in enumerate(((3.55, 0), (3.55, .55), (3.5, 1.1))): caixa(x, -.2, z, .62, .62, .54, '#C99A62', r=.04, rot=(0, 0, (i - 1) * 7)); caixa(x, -.52, z + .2, .14, .03, .34, '#F1D9A8', r=.008)
    engrenagem(1.6, 1.3, 2.3, .62, 12, 'laranja'); engrenagem(2.55, 1.3, 1.75, .42, 9, 'turq', giro=.2)
    tubo([(-3.3, .6, 2.35), (-3.3, .9, 3.05), (.4, .9, 3.05), (.4, .9, 2.5)], .13, 'cinza', suave=False, metal=.6, rug=.35)
    caixa(-.9, 1.05, 0, 1.1, .6, .95, 'cinzae'); gente(-.9, .95, .95, 1.4, 2, 'riso_grande', (30, 120), cor='verde', longo=False); torno([(.45, 0), (.43, .1), (.3, .28), (0, .36)], -.9, .95, 2.52, 'amarelo')


@cena('cena-filme', 'Uma sala com televisão, um sofá e um relógio de parede.', '#FFD3C2', elev=16)
def _():
    base(7.4, 3.0, '#C98B52')
    caixa(-1.85, .7, 0, 2.6, .8, .65, 'madeirae', r=.06); caixa(-1.85, .7, .65, .7, .4, .12, 'tinta')
    caixa(-1.85, .75, .75, 2.55, .18, 1.55, 'tinta', r=.07); caixa(-1.85, .65, .86, 2.35, .03, 1.33, '#8FD6FF', r=.02, emis=.5)
    esfera(-1.1, .6, 1.9, .2, 'amarelo', esc=(1, .2, 1), emis=1)
    forma([(-1.15, 0), (1.15, 0), (1.15, .25), (.4, .55), (-.3, .2), (-1.15, .45)], .03, 'verde', r=.005, x=-1.85, y=.62, z=.87, rot=(90, 0, 0))
    with grupo(-2.2, .56, 1.1, esc=.55): av_raposa_mini()
    with grupo(1.75, .0, 0, (0, 0, -14)):
        caixa(0, .1, .1, 2.6, 1.05, .45, 'verde', r=.18); caixa(0, .55, .3, 2.6, .35, 1.15, 'verde', r=.16)
        for d in (1, -1): caixa(d * 1.4, .1, .1, .36, 1.15, .85, 'verdee', r=.15)
        gente(-.55, -.05, .4, 1.05, 2, 'riso_grande', (20, 20), (60, 60)); gente(.55, -.05, .4, 1.0, 1, 'aberta', (20, 120))
        with grupo(0, -.45, .55): cilindro(0, 0, 0, .2, .3, 'coral', r2=.3); [esfera(.18 * math.cos(i), .18 * math.sin(i), .33 + .06 * (i % 2), .09, '#FFF2C4', n=14) for i in range(9)]
    relogio(.25, .9, 2.25, .52, 10, 10, 'azul', campainhas=False, numeros=False)
    with grupo(3.5, .8, 0): cilindro(0, 0, 0, .25, .4, 'turq'); [esfera(x, 0, z, r, 'verde', rug=.8) for x, z, r in ((0, .75, .3), (.18, .55, .2), (-.18, .58, .2))]


def av_raposa_mini():
    esfera(0, 0, 0, .3, '#FF7A2F', esc=(1, .3, .9))
    for d in (1, -1): cone(d * .19, 0, .16, .12, .26, '#FF7A2F', rot=(0, d * 22, 0), bis=.02); esfera(d * .1, -.1, .04, .04, 'preto')
    esfera(0, -.09, -.1, .13, 'branco', esc=(1.3, .4, .8)); esfera(0, -.15, -.07, .04, 'preto')


@cena('cena-piscina', 'Uma piscina com pistas e uma criança a nadar.', '#FFE6A6', elev=36)
def _():
    base(7.6, 4.2, '#F6D9A8')
    caixa(0, 0, 0, 6.4, 3.0, .1, '#2BB7E8', r=.02, rug=.08)
    for x, y, l, p in ((0, 1.6, 6.8, .24), (0, -1.6, 6.8, .24), (-3.3, 0, .24, 3.4), (3.3, 0, .24, 3.4)): caixa(x, y, 0, l, p, .24, 'branco', r=.07)
    for y in (-.5, .5):
        for i in range(30): cilindro(-3.1 + i * .214, y, .14, .085, .18, ('coral', 'branco')[(i // 3) % 2], rot=(0, 90, 0), n=20)
    for k in range(12): x, y = -2.8 + (k * 1.7) % 5.6, (-1.0, 0, 1.0)[k % 3]; tubo([(x, y + .28, .11), (x + .2, y + .33, .11), (x + .4, y + .28, .11)], .022, 'gelo')
    with grupo(.35, -.05, .2, (-22, 0, 0), 1.55):
        esfera(0, 0, .2, .28, 'pele2'); torno([(.275, -.02), (.29, .08), (.21, .2), (0, .25)], z=.28, cor='coral', rot=(-32, 0, 0))
        for d in (1, -1): toro(d * .1, -.265, .27, .065, .022, 'azule', rot=(90, 0, 0)); esfera(d * .1, -.262, .27, .03, 'preto'); esfera(d * .17, -.23, .14, .04, 'rosa', esc=(1, .4, .7))
        boca('riso_grande', -.28, .1, .08)
        tubo([(.25, 0, .02), (.6, -.05, .28), (.9, -.05, .02)], .08, 'pele2'); tubo([(-.25, 0, .02), (-.6, -.2, .02)], .08, 'pele2')
    for x, z, r in ((-.55, .2, .14), (-.8, .15, .11), (-1.0, .12, .08), (1.8, .18, .09)): esfera(x, -.1, z, r, 'branco')
    toro(-2.1, -1.05, .2, .32, .13, 'amarelo'); bola(2.3, .9, .08, .3)
    for i, x in enumerate((-2.1, 0, 2.1)): caixa(x, 1.88, 0, .55, .35, .42, 'azul'); 
    for x in (-3.0, -2.6):  tubo([(x, -1.15, .1), (x, -1.45, .7), (x, -1.75, .7), (x, -1.8, .1)], .045, 'cinza', metal=.8, rug=.25)
    with grupo(-3.25, 1.85, 0): cilindro(0, 0, 0, .05, 1.6, 'branco'); [torno([(0, .45), (.85, 0)], 0, 0, 1.15, c, suave=False, ang=45, rot=(0, 0, i * 45)) for i, c in enumerate(('coral', 'branco') * 4)]
    gente(3.25, 1.75, 0, 1.0, 4, 'riso_grande', (20, 140))


@cena('cena-aniversario', 'Uma festa de anos com um bolo com velas, balões e presentes.', '#FFC9E6', elev=15)
def _():
    base(7.2, 3.0, '#B9A2F0')
    cilindro(0, 0, 0, .35, .75, 'violeta'); cilindro(0, 0, .73, 1.75, .12, 'branco')
    k = dict(rug=.6, coat=.1)
    cilindro(0, 0, .85, 1.25, .65, '#FFD58A', bis=.1, **k); cilindro(0, 0, 1.48, 1.28, .13, 'rosa', bis=.05)
    cilindro(0, 0, 1.6, .82, .55, '#FFD58A', bis=.09, **k); cilindro(0, 0, 2.13, .85, .12, 'rosa', bis=.05)
    for r, z, n in ((1.27, 1.52, 26), (.84, 2.17, 18)):
        for i in range(n): a = i * 2 * math.pi / n; esfera(r * math.cos(a), r * math.sin(a), z - .06 * (i % 2), .11, 'rosa', esc=(1, 1, 1.4))
    for i in range(14): a = i * 2.4; esfera(1.27 * math.cos(a), 1.27 * math.sin(a), 1.05 + .08 * (i % 3), .07, CORES[i % 8])
    random.seed(2)
    for i, (x, y) in enumerate(((-.55, .1), (-.3, -.4), (-.05, .35), (.15, -.15), (.4, .25), (.55, -.3), (-.2, .0), (.3, -.55), (-.5, -.2))):
        h = .42 + .1 * (i % 3); cilindro(x, y, 2.24, .045, h, CORES[(i + 1) % 8], bis=.01); esfera(x, y, 2.24 + h + .11, .065, '#FFB02E', esc=(1, 1, 1.7), emis=3)
    for x, z, c in ((-3.0, 2.7, 'coral'), (-2.35, 3.1, 'azul'), (-2.25, 2.25, 'amarelo'), (3.0, 2.7, 'verde'), (2.35, 3.1, 'violeta'), (2.25, 2.25, 'turq')):
        esfera(x, .7, z, .4, c, esc=(1, 1, 1.2), rug=.2); cone(x, .7, z - .62, .09, .14, c); tubo([(x, .7, z - .6), (x * 1.04, .7, z - 1.2), (x * .98, .7, .1)], .01, 'tinta')
    presente(-2.35, -.55, 0, .9, 'azul'); presente(-1.65, -1.0, 0, .55, 'verde', 'branco'); presente(2.3, -.6, 0, .8, 'coral'); presente(2.95, -.2, 0, .55, 'turq', 'branco'); presente(2.3, -.6, .71, .45, 'violeta')


@cena('cena-mealheiro', 'Um porquinho mealheiro com moedas à volta.', '#C9F0C0', elev=18)
def _():
    base(7.0, 3.2, '#E8C08A'); p = '#FF8FB4'
    for x in (-.8, .65):
        for y in (-.5, .55): cilindro(x, y, 0, .26, .6, p, r2=.3)
    esfera(-.05, 0, 1.45, 1.2, p, esc=(1.25, 1.02, 1.0), rug=.3)
    with grupo(1.2, -.55, 1.55, (0, 0, 24)):
        esfera(0, 0, 0, .65, p, rug=.3)
        cilindro(.1, -.55, -.12, .34, .28, '#FFA9C8', rot=(90, 0, 0), bis=.08)
        for d in (-.12, .12): esfera(.1 + d, -.84, -.12, .06, '#B0426A', esc=(.8, .5, 1.3))
        for d in (-.24, .32): esfera(d + .02, -.59, .24, .085, 'preto'); esfera(d + .045, -.665, .27, .028, 'branco', emis=1.5)
        for d in (-1, 1): cone(d * .4, 0, .4, .25, .46, p, rot=(0, d * 30, 0), bis=.08)
    caixa(-.25, 0, 2.6, .75, .17, .06, '#8A2F55', r=.02); moeda(-.25, .03, 2.95, .34, (90, 0, 0))
    tubo([(-1.5, 0, 1.6), (-1.85, -.1, 1.75), (-1.95, -.1, 1.5), (-1.75, -.1, 1.45), (-1.8, -.1, 1.75), (-2.05, -.1, 1.9)], .06, p)
    for x, y, n in ((-2.75, .2, 7), (-2.15, -.65, 4), (2.55, .1, 9), (3.0, -.7, 3), (1.9, .9, 5)):
        for i in range(n): moeda(x + .03 * (i % 2), y, i * .1, .36)
    for x, y, g in ((-1.3, -1.15, 8), (-.45, -1.3, -6), (.45, -1.2, 10), (1.85, -1.1, -9), (-3.1, -.9, 5)): moeda(x, y, .02, .34, (g, g, 0))


@cena('cena-aquario', 'Um aquário grande com muitos peixes coloridos.', '#2C4A8C', elev=9)
def _():
    base(7.2, 2.6, '#C98B52')
    caixa(0, .65, .3, 6.0, .1, 3.0, '#59C3EE', r=.02, emis=.35)
    caixa(0, 0, .28, 6.2, 1.5, .1, 'tinta'); caixa(0, 0, 3.3, 6.2, 1.5, .18, 'tinta'); caixa(0, 0, 0, 5.8, 1.4, .3, 'madeirae')
    for x in (-3.05, 3.05):
        for y in (-.7, .7): caixa(x, y, .3, .1, .1, 3.05, 'tinta', r=.02)
    caixa(0, 0, .36, 6.0, 1.3, .22, 'areia', r=.08)
    random.seed(9)
    for i in range(70): esfera(random.uniform(-2.9, 2.9), random.uniform(-.6, .4), .58, random.uniform(.04, .09), random.choice(('creme', 'ocre', 'cinza', 'rosac')), n=14)
    for x, h, c in ((-2.6, 1.6, 'verde'), (-2.25, 1.0, 'verdee'), (2.4, 1.9, 'verde'), (2.75, 1.2, 'verdee'), (.2, .7, 'verdee')): tubo([(x, .3, .55), (x + .18, .3, .55 + h * .35), (x - .12, .3, .55 + h * .7), (x + .08, .3, .55 + h)], .09, c, raios=[1.2, 1, .8, .2])
    for a, b in ((0, .9), (-.28, .7), (.3, .65)): tubo([(-1.1, .2, .55), (-1.1 + a, .2, .55 + b * .6), (-1.1 + a * 1.3, .2, .55 + b)], .09, 'coral')
    for x, z, s, c, d in ((-1.9, 2.4, 1.35, 'laranja', 1), (-.55, 1.75, 1.1, 'amarelo', 1), (.85, 2.65, 1.2, 'coral', -1), (1.6, 1.55, 1.45, '#B06CF0', -1), (-.3, 2.8, .75, 'rosa', 1), (-1.9, 1.25, .8, '#3BD16F', -1), (.55, 1.05, .8, 'laranja', 1), (2.35, 2.55, .85, 'amarelo', 1)):
        peixe(x, -.3, z, s, c, d)
    for x, z in ((-1.2, 2.85), (-1.05, 3.05), (1.95, 2.9), (.15, 2.2), (2.15, 3.1)): esfera(x, -.5, z, .06, 'gelo', alfa=.6)
    for x, y, l, c in ((0, -.72, 6.0, 'gelo'),): tubo([(-2.9, -.72, 2.2), (-2.9, -.72, 3.1), (-2.2, -.72, 3.2)], .025, 'branco', alfa=.7)


@cena('cena-quinta-ovos', 'Um galinheiro com galinhas e um cesto de ovos.', '#BFE3FF', elev=17)
def _():
    base(7.4, 3.2, 'relva')
    with grupo(-1.9, .8, 0):
        for x in (-.8, .8): [cilindro(x, y, 0, .09, .4, 'madeirae') for y in (-.4, .4)]
        caixa(0, 0, .35, 2.0, 1.1, 1.3, 'tijolo', r=.07)
        with grupo(0, .7, 1.6, (90, 0, 0)): forma([(-1.25, 0), (1.25, 0), (0, .95)], 1.4, '#8A5A32', r=.06)
        cilindro(0, -.54, .95, .38, .06, '#3A2418', rot=(90, 0, 0)); caixa(0, -.57, .45, .76, .05, .5, '#3A2418', r=.02)
        with grupo(0, -.85, 0, (-0, 0, 0)):
            caixa(0, -.1, .2, .7, .9, .07, 'madeira', rot=(24, 0, 0)); [caixa(0, -.45 + i * .22, .05 + i * .1, .7, .06, .05, 'madeirae') for i in range(3)]
        galinha(0, -.55, .62, .65, 1, 'creme')
    galinha(-.35, -.55, 0, 1.15, 1); galinha(3.05, -.35, 0, 1.25, -1, '#E8A45C'); galinha(-3.1, -.75, 0, .95, 1, '#E8A45C')
    cesto(1.45, -.45, 0, .85, .55)
    random.seed(4)
    for k, (R, n) in enumerate(((.55, 11), (.32, 7), (0, 1))):
        for i in range(n): a = i * 2 * math.pi / n + k; ovo(1.45 + R * math.cos(a), -.45 + R * math.sin(a), .42 + k * .17, .16)
    for x in [-3.3 + i * .55 for i in range(13)]: caixa(x, 1.55, 0, .14, .08, .85, 'madeira', r=.04)
    caixa(0, 1.6, .5, 7.0, .05, .1, 'madeira')
    for i in range(14): x, y = -.9 + (i * .53) % 1.9 if i % 2 else 2.1 + (i * .31) % 1.3, -1.3 + (i * .17) % .5; esfera(x, y, .03, .035, 'amarelo', n=12)
    ovo(.4, -1.1, 0, .14); esfera(2.9, 1.2, 2.6, .36, 'amarelo', emis=1); nuvem(.9, 1.4, 2.7, .7)
