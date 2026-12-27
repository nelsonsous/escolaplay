# Figuras de Ciências Naturais do 7.º ano: vulcões, placas, sismos, interior da Terra e rochas.
from figuras import *
from figuras import _obj_, _bm_
import json

SOLO = ('#6FBF5A', '#B98A5E', '#A5764C', '#8C6140', '#704B34')  # relva e camadas, de cima para baixo


def camadas(l, p, topo, esp, cores, y=0, furo=None, fundo=None):
    """Blocos empilhados a partir da altura topo, para baixo."""
    z = topo
    for e, c in zip(esp, cores): z -= e; caixa(0, y, z, l, p, e * .985, c, r=.03, rug=.85, coat=0, sss=0)


@figura('vulcao-corte', 'Vulcão cortado ao meio: vê-se o magma a subir desde a câmara magmática até à cratera.', fundo='#BFE0FF', elev=9)
def _():
    L, P = 6.6, 1.9; camadas(L, P, 0, (.16, .42, .46, .5, .56), SOLO, y=P / 2)
    # metade de trás do cone, inteira, e o corte de frente em camadas de lava e cinza
    def f(bm):
        N, K = 60, 26; V = []
        for i in range(N + 1):
            a = math.pi * i / N; l = []
            for j in range(K + 1):
                t = j / K; r = 2.25 * (1 - t) ** 1.45 + .36 * t; h = 2.35 * t; n = ruido(math.cos(a) * 1.6, math.sin(a) * 1.6, h * 1.4, 4); r *= 1 + .13 * n * (1 - t * .6) * math.sin(a); l.append(bm.verts.new((r * math.cos(a), r * math.sin(a), h)))
            V.append(l)
        for i in range(N):
            for j in range(K): bm.faces.new((V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]))
    _obj_(_bm_(f), mat(grad=('#5DB35A', '#5A4038', '#8A6250'), rug=.85, coat=0, sss=0), (0, .02, 0))
    perf = lambda k, h: [(d * ((2.25 * (1 - t) ** 1.45 + .36 * t) * k), h * t) for d, T in ((-1, [i / 14 for i in range(15)]), (1, [1 - i / 14 for i in range(15)])) for t in T]
    for i, (k, c) in enumerate(((1, '#7B5A4A'), (.86, '#C9A57C'), (.72, '#86604C'), (.57, '#D2B189'), (.42, '#8F6853'))): corte([(x, z * (1 - i * .001)) for x, z in perf(k, 2.35)], .1, c, y=-.02 - i * .028, rug=.85, coat=0, sss=0)
    # câmara, chaminé principal e chaminé lateral
    lv = dict(emis=.32, rug=.5, coat=0, sss=0); y = -.2
    esfera(0, y + .14, -1.32, .62, '#F2410E', esc=(1.75, .42, .74), **lv); esfera(-.15, y - .02, -1.24, .4, '#FFA62B', esc=(1.8, .3, .55), emis=.5, coat=0, sss=0)
    tubo([(0, y, -1.1), (.05, y, -.5), (-.04, y, .3), (.02, y, 1.3), (0, y, 2.36)], .15, '#F2410E', raios=[1.6, 1.05, .95, 1, 1.5], **lv)
    tubo([(0, y, .05), (.42, y, .42), (.88, y, .66), (1.3, y, 1.2)], .085, '#F2410E', raios=[1.3, 1, 1, 1.3], **lv)
    with grupo(1.42, .06, .56): torno([(.74, 0), (.5, .22), (.3, .5), (.21, .72), (.13, .68), (0, .64)], cor='#A5603F', suave=False, rug=.85, coat=0, sss=0); esfera(0, -.02, .7, .15, '#F2410E', **lv); tubo([(.14, -.1, .74), (.3, -.22, .5), (.46, -.32, .22)], .055, '#F2410E', raios=[1.3, 1, 1.2], **lv)
    cilindro(0, .12, 2.28, .33, .09, 'lava', emis=3, coat=0, sss=0)
    # escoada de lava pela encosta da esquerda, por cima do corte
    q = [(-(2.25 * (1 - t) ** 1.45 + .36 * t) * 1.0 - .01, 2.35 * t + .03) for t in (1, .88, .74, .58, .42, .27, .13)]; tubo([(x, -.02 + .1 * math.sin(i * 1.3), z) for i, (x, z) in enumerate(q)], .12, '#F2410E', raios=[1.2, .9, 1, 1.1, 1.2, 1.35, 1.6], **lv)
    for i in range(12): a = i * 2.399; esfera(math.cos(a) * (.12 + i * .045), .1 + math.sin(a) * .16, 2.62 + .5 * abs(math.sin(i * 1.3)), .075 - .003 * i, 'laranja', emis=3)
    for i, (a, b, r) in enumerate(((.05, 3.05, .27), (.3, 3.3, .35), (-.15, 3.48, .4), (.42, 3.66, .44), (.02, 3.86, .48), (-.45, 3.8, .36), (.86, 3.86, .36), (1.2, 3.7, .26))): esfera(a, .35, b, r, mistura('cinzae', 'branco', .3 + i * .06), rug=.95, coat=0)
    for x, h, yy in ((-2.95, .62, .5), (-2.6, .5, 1.1), (2.75, .6, .6), (3.0, .46, 1.2), (2.4, .4, .35)): arvore(x, yy, h, 0, 'pinheiro')
    parte('nuvem', 'nuvem de cinzas e gases', (.35, 0, 3.7), 'Gases, vapor de água e cinzas que saem do vulcão.')
    parte('cratera', 'cratera', (.2, -.2, 2.4), 'Abertura no cimo do vulcão, por onde saem os materiais.')
    parte('cone', 'cone vulcânico', (.62, -.2, 1.15), 'Monte formado pela lava e pelas cinzas acumuladas.')
    parte('escoada', 'escoada de lava', (-1.18, -.16, 1.1), 'Lava que escorre pela encosta e arrefece.')
    parte('chamine', 'chaminé principal', (0, -.4, .72), 'Canal por onde o magma sobe até à cratera.')
    parte('secundario', 'cone secundário', (1.42, -.36, .95), 'Cone mais pequeno, alimentado por uma chaminé lateral.')
    parte('camara', 'câmara magmática', (.45, -.5, -1.32), 'Reservatório de magma, em profundidade.')


@figura('terra-corte', 'A Terra com uma fatia retirada: veem-se as camadas do interior.', fundo='#1B2A56', elev=14, azim=0, margem=.06)
def _():
    R = 2.0
    with grupo(0, 0, 2.05, (0, 0, 0)):
        g = globo(0, 0, 0, R, rot=(0, 18, -108), sub=7, rel=.018)
        furo(g, 3 * R, 3 * R, 3 * R, 1.5 * R, -1.5 * R, 1.5 * R)  # tira a fatia virada para a câmara
        CAM = ((R * 1.012, '#7A5233'), (R * .962, '#DB4A2F'), (R * .56, '#FF9A2E'), (R * .31, '#FFE27A'))
        for i, (r, cor) in enumerate(CAM):
            e = .008 + i * .012; k = dict(rug=.6, coat=.1, sss=0, emis=.35 if i > 1 else .12); A = lambda a0, a1: [(0, 0)] + [(r * math.cos(math.radians(a0 + (a1 - a0) * j / 40)), r * math.sin(math.radians(a0 + (a1 - a0) * j / 40))) for j in range(41)]
            forma(A(270, 360), e, cor, r=.002, z=0, **k)                                           # chão do corte
            forma(A(0, 90), e, cor, r=.002, x=0, y=0, z=0, rot=(90, 0, 0), **k)                      # parede da esquerda para trás
            forma(A(90, 180), e, cor, r=.002, x=0, y=0, z=0, rot=(90, 0, 90), **k)
        esfera(0, 0, 0, R * .31, '#FFE27A', emis=.5, coat=.1, sss=0)
    with grupo(0, 0, 2.05):
        parte('crosta', 'crosta', (R * .8, -.02, R * .575), 'Camada exterior, sólida e muito fina.')
        parte('manto', 'manto', (R * .58, -.05, R * .5), 'Camada mais espessa, de rochas muito quentes.')
        parte('nucleo-ext', 'núcleo externo', (R * .32, -.06, R * .32), 'Camada líquida, de ferro e níquel.')
        parte('nucleo-int', 'núcleo interno', (R * .2, -R * .2, R * .1), 'Centro da Terra: ferro e níquel no estado sólido.')
    random.seed(4)
    for _ in range(26): x, z = random.uniform(-4.2, 4.2), random.uniform(-.2, 4.4); esfera(x, 3.2, z, random.uniform(.012, .03), 'branco', emis=3)['fundo'] = 1



# ---------- placas, sismos, vulcões e rochas ----------
BAS, RIG, AST, CONT = '#4E5D78', '#9C6B4E', '#F08A2C', '#D9A066'  # crosta oceânica, manto rígido, astenosfera, crosta continental
MAGMA = dict(emis=.35, rug=.5, coat=0, sss=0)
MATE = dict(rug=.85, coat=0, sss=0)


def liso(x0, x1, f, g, cor, prof=1.8, y=0, n=60, r=.008, **k):
    """Faixa vista de frente entre as curvas g (baixo) e f (cima), com profundidade para trás."""
    X = [x0 + (x1 - x0) * i / n for i in range(n + 1)]; val = lambda h, x: h(x) if callable(h) else h
    return corte([(x, val(g, x)) for x in X] + [(x, val(f, x)) for x in X[::-1]], prof, cor, y=y, r=r, **{**MATE, **k})


def curva(pts):
    """Função z(x) por troços retos entre os pontos dados."""
    def f(x):
        for (a, b), (c, d) in zip(pts, pts[1:]):
            if x <= c: return b + (d - b) * max(x - a, 0) / (c - a)
        return pts[-1][1]
    return f


def larga(x0, z, comp, cor='coral', y=0, l=.34, ang=0):
    """Seta chata e grossa, de frente, a apontar para ang graus."""
    seta(x0, y, z, comp, cor, rot=(90, -ang, 0), e=l, a=.2)


@figura('limite-divergente', 'Duas placas oceânicas a afastarem-se; na dorsal, o magma sobe e forma fundo novo.', fundo='#CDE9FF', elev=17, azim=-9)
def _():
    P = 2.2; topo = lambda x: .05 + .85 * math.exp(-(x / 1.05) ** 2) - .42 * math.exp(-(x / .2) ** 2)
    for d in (-1, 1):
        a, b = sorted((d * .09, d * 3.3))
        base = lambda x: topo(x) - .42
        liso(a, b, topo, base, BAS, P)
        liso(a, b, base, lambda x: -1.05 + .62 * math.exp(-(x / 1.1) ** 2), RIG, P)
        a, b = sorted((d * .09, d * .95))
        liso(a, b, lambda x: topo(x) + .035, lambda x: topo(x) - .1, '#FF8A50', P + .02, y=-.01, emis=.2)  # fundo novo
    liso(-3.3, 3.3, lambda x: -1.05 + .62 * math.exp(-(x / 1.1) ** 2), -2.05, AST, P - .02, y=.01, emis=.12)
    corte([(-.75, -1.3), (-.25, -.6), (-.09, -.1), (-.09, .5), (.09, .5), (.09, -.1), (.25, -.6), (.75, -1.3), (.45, -1.6), (-.45, -1.6)], .1, '#FF3B12', y=-.04, **MAGMA)
    esfera(0, .02, .55, .14, '#FF5A1F', **MAGMA)
    caixa(0, 1.14, -.4, 6.6, 2.12, 1.75, '#4FB8F0', r=.02, alfa=.14, rug=.15, coat=0, sss=0)
    for d in (-1, 1): larga(d * 1.15, 1.55, 1.5, ang=90 - 90 * d, y=0)
    parte('rifte', 'rifte', (0, -.1, .5), 'Vale no centro da dorsal, onde as placas se separam.')
    parte('dorsal', 'dorsal', (-.75, -.08, .5), 'Cadeia de montanhas submarinas onde as placas se afastam.')
    parte('fundo-novo', 'fundo oceânico novo', (.7, -.08, .5), 'Rocha jovem, formada pelo magma que arrefece.')
    parte('magma', 'magma', (0, -.1, -1.1), 'Rocha fundida que sobe e preenche a abertura.')
    parte('placa', 'placa oceânica', (-2.3, -.08, -.55), 'Pedaço rígido da litosfera, no fundo do oceano.')


@figura('limite-convergente', 'Uma placa oceânica mergulha por baixo de uma continental: fossa e vulcões.', fundo='#FFE3C4', elev=16, azim=-8)
def _():
    P = 2.1
    cima = curva([(-3.5, -.05), (-.75, -.05), (-.25, -.5), (.35, -.85), (1.2, -1.4), (2.6, -2.35)])  # topo da placa que mergulha
    meio = lambda x: cima(x) - .34
    baixo = curva([(-3.5, -.9), (-.9, -.9), (-.25, -1.3), (.6, -1.95), (1.6, -2.6), (2.0, -2.6)])
    liso(-3.5, 2.6, cima, meio, BAS, P, n=90)
    liso(-3.5, 2.0, meio, baixo, RIG, P, n=90)
    liso(2.0, 2.6, meio, -2.6, RIG, P, n=12)
    tc = curva([(-.25, -.5), (.35, .12), (.9, .42), (1.5, .55), (2.2, .4), (3.5, .45)])
    bc = lambda x: max(cima(x), -.8)
    liso(-.25, 3.5, lambda x: max(tc(x) - .16, bc(x)), bc, CONT, P, n=90)
    liso(-.25, .9, tc, lambda x: max(tc(x) - .16, bc(x)), '#C08552', P)
    liso(.9, 3.5, tc, lambda x: tc(x) - .16, '#72BC5A', P)
    liso(.35, 3.5, lambda x: max(cima(x), -.8), lambda x: max(cima(x), -1.35), RIG, P, n=70)
    liso(.35, 3.5, lambda x: max(cima(x), -1.35), lambda x: max(cima(x), -2.6), AST, P, n=70, emis=.12)
    liso(-3.5, 2.0, baixo, -2.6, AST, P - .02, y=.01, n=70, emis=.12)
    caixa(-1.72, P / 2 + .03, -.05, 3.5, P, .45, '#4FB8F0', r=.02, alfa=.16, rug=.15, coat=0, sss=0)
    corte([(-.75, -.05), (-.25, -.05), (-.25, -.47)], P, '#4FB8F0', y=.03, alfa=.3, rug=.15, coat=0, sss=0)
    # magma a subir e vulcões
    for x, z, r in ((1.55, -1.25, .24), (1.72, -.85, .17), (1.55, -.48, .14)): esfera(x, -.04, z, r, '#FF3B12', esc=(1, .35, 1.25), **MAGMA)
    tubo([(1.55, -.05, -.45), (1.65, -.05, 0), (1.6, -.05, .55), (1.6, .05, 1.2)], .075, '#FF3B12', **MAGMA)
    for x, y, s in ((1.6, .28, 1), (2.65, 1.2, .8)):
        torno([(.75 * s, 0), (.4 * s, .38 * s), (.15 * s, .78 * s), (.1 * s, .76 * s), (0, .74 * s)], x, y, tc(x) - .04, '#7A5548', suave=False, **MATE)
        cilindro(x, y, tc(x) + .72 * s, .13 * s, .04, 'lava', emis=2)
        for i, (a, b, rr) in enumerate(((0, 1.0, .13), (.12, 1.2, .18), (-.04, 1.44, .22))): esfera(x + a * s, y, tc(x) + b * s, rr * s, mistura('cinzae', 'branco', .45 + .12 * i), rug=.95, coat=0)
    larga(-2.9, .9, 1.35, ang=0); larga(3.4, 1.0, .95, ang=180)
    parte('fossa', 'fossa oceânica', (-.3, -.1, -.3), 'Vale submarino muito fundo, onde a placa começa a mergulhar.')
    parte('oceanica', 'placa oceânica', (-2.3, -.08, -.6), 'Mais densa, mergulha por baixo da outra (subducção).')
    parte('continental', 'placa continental', (2.85, -.08, -.1), 'Menos densa, fica por cima.')
    parte('vulcoes', 'vulcões', (1.22, .15, .92), 'Formam-se por cima da placa que mergulha.')
    parte('magma', 'magma', (1.55, -.15, -1.25), 'Rocha fundida que sobe até aos vulcões.')


@figura('limite-transformante', 'Duas placas a deslizarem lado a lado: a estrada e a vedação ficam partidas pela falha.', fundo='#DCF2D0', elev=38, azim=-13)
def _():
    for d, dy, cor in ((-1, -.5, '#8CCB60'), (1, .5, '#C6CE66')):
        x = d * 1.6; caixa(x, dy, -.22, 3.1, 4.0, .22, cor, r=.02, **MATE); caixa(x, dy, -.72, 3.1, 4.0, .5, CONT, r=.02, **MATE); caixa(x, dy, -1.3, 3.1, 4.0, .58, RIG, r=.02, **MATE)
        caixa(x, dy, .0, 3.1, .72, .04, '#4A5263', r=.01, **MATE)
        for i in range(4): caixa(d * (.35 + i * .75), dy, .035, .36, .08, .02, 'branco', r=.005)
        for i in range(6): caixa(d * (.2 + i * .54), dy - .8, 0, .09, .09, .42, 'creme', r=.02)
        for h in (.16, .32): caixa(x, dy - .8, h, 2.85, .05, .06, 'creme', r=.015)
        larga_y = d * 1.0
        forma([(-.19, -.6), (.19, -.6), (.19, .1), (.42, .1), (0, .65), (-.42, .1), (-.19, .1)], .14, 'coral', x=d * 2.2, y=dy + 1.1, z=.02, rot=(0, 0, 0 if d > 0 else 180))
    caixa(0, 0, -1.3, .12, 3.0, 1.29, '#3A2A24', r=.01, **MATE)
    for x, y in ((-2.7, 1.0), (-2.2, 1.25), (2.6, -1.0), (2.85, 1.9)): arvore(x, y, .75, 0, 'pinheiro')
    casa(-1.3, .9, 0, .55)
    parte('falha', 'falha', (0, -.9, .02), 'Fratura onde os dois blocos deslizam um pelo outro.')
    parte('placa-esq', 'placa da esquerda', (-1.9, -1.9, .02), 'Desliza para um lado, sem se criar nem destruir litosfera.')
    parte('placa-dir', 'placa da direita', (1.5, -.75, .02), 'Desliza no sentido contrário ao da outra placa.')


@figura('colisao-continental', 'Duas placas continentais chocam: as camadas dobram-se e erguem uma cadeia de montanhas.', fundo='#FFE9BF', elev=15, azim=-8)
def _():
    P = 2.0; g = lambda x, w: math.exp(-(x / w) ** 2)
    onda = lambda x: math.cos(x * 4.3) * .2 * g(x, 1.3)
    nivel = lambda k: (lambda x: -.3 * k + 1.75 * g(x, 1.25) * (1 - .27 * k) + onda(x) + (.16 * ruido(x * 1.8, 3) * g(x, 1.3) if k == 0 else 0))
    for k, c in enumerate(('#C9A27A', '#E8C48C', '#B7774F', '#F0D6A0')): liso(-3.4, 3.4, nivel(k), nivel(k + 1), c, P, n=120)
    base = lambda x: -1.2 + nivel(4)(x) + 1.2 - .0
    sut = curva([(-3.4, -2.05), (0, -2.45), (3.4, -2.05)])
    for a, b, c in ((-3.4, -.02, '#A9734F'), (.02, 3.4, '#8E5F45')): liso(a, b, nivel(4), lambda x: -1.95 - .55 * g(x, .9), c, P)
    liso(-3.4, 3.4, lambda x: -1.95 - .55 * g(x, .9), -2.85, AST, P - .02, y=.01, emis=.12)
    liso(-3.4, -1.9, lambda x: nivel(0)(x) + .05, lambda x: nivel(0)(x) - .08, '#72BC5A', P + .02, y=-.01)
    liso(1.9, 3.4, lambda x: nivel(0)(x) + .05, lambda x: nivel(0)(x) - .08, '#72BC5A', P + .02, y=-.01)
    for x in (-.62, 0, .66):  # neve nos cumes
        liso(x - .26, x + .26, lambda u: nivel(0)(u) + .06, lambda u: nivel(0)(u) - .2 + .16 * ((u - x) / .26) ** 2, 'branco', P + .03, y=-.015, n=20)
    for x, y in ((-3.0, .5), (-2.5, 1.3), (2.6, .7), (3.05, 1.4)): arvore(x, y, .5, nivel(0)(x), 'pinheiro')
    larga(-3.5, .95, 1.4, ang=0); larga(3.5, .95, 1.4, ang=180)
    parte('cadeia', 'cadeia montanhosa', (.3, -.08, nivel(0)(.3) - .05), 'Montanhas erguidas pelo choque, como os Himalaias.')
    parte('placa-esq', 'placa continental da esquerda', (-2.3, -.08, -1.6), 'Aproxima-se da outra; nenhuma mergulha facilmente.')
    parte('placa-dir', 'placa continental da direita', (2.3, -.08, -1.6), 'A crosta das duas placas amontoa-se e dobra.')
    parte('dobras', 'camadas dobradas', (-.72, -.08, nivel(2)(-.72) - .14), 'Camadas de rocha curvadas pela compressão.')


@figura('litosfera', 'Corte com crosta continental, crosta oceânica, manto rígido e astenosfera; a barra marca a litosfera.', fundo='#E4DBFF', elev=14, azim=-11)
def _():
    P = 1.8
    tc = curva([(-2.6, .75), (-1.6, .95), (-.9, .8), (-.2, .55), (.45, -.25), (2.8, -.3)])
    bc = curva([(-2.6, -.55), (-1.2, -.7), (-.2, -.35), (.45, -.55), (2.8, -.6)])
    rb = curva([(-2.6, -1.6), (-.6, -1.6), (.8, -1.35), (2.8, -1.35)])
    liso(-2.6, .2, tc, bc, CONT, P); liso(.2, 2.8, tc, bc, BAS, P)
    liso(-2.6, .2, lambda x: tc(x) + .03, lambda x: tc(x) - .14, '#72BC5A', P + .02, y=-.01)
    liso(-2.6, 2.8, bc, rb, RIG, P, n=90)
    liso(-2.6, 2.8, rb, -2.55, AST, P - .02, y=.01, emis=.15)
    caixa(1.55, P / 2 + .03, -.3, 2.5, P, .85, '#4FB8F0', r=.02, alfa=.2, rug=.15, coat=0, sss=0)
    casa(-1.9, .9, tc(-1.9) - .04, .4); arvore(-1.2, .6, .55, tc(-1.2) - .05); arvore(-2.35, .4, .5, tc(-2.35) - .05, 'pinheiro')
    B = '#6B3FD4'; z0, z1 = -1.58, .77
    caixa(-3.05, 0, z0, .14, .14, z1 - z0, B, r=.05)
    for z in (z0, z1 - .12): caixa(-2.88, 0, z, .46, .14, .12, B, r=.04)
    parte('continental', 'crosta continental', (-1.3, -.08, .25), 'Mais espessa, com rochas como o granito.')
    parte('oceanica', 'crosta oceânica', (1.8, -.08, -.45), 'Mais fina e densa, com rochas como o basalto.')
    parte('manto', 'manto rígido', (.3, -.08, -1.05), 'Parte de cima do manto, também sólida e rígida.')
    parte('astenosfera', 'astenosfera', (.9, -.08, -1.95), 'Quase toda sólida, mas deforma-se lentamente.')
    parte('litosfera', 'litosfera', (-3.05, -.1, -.4), 'Camada rígida: crosta e topo do manto.')


@figura('dobras', 'Camadas de rocha apertadas dos dois lados e dobradas em onda.', fundo='#FFDFD3', elev=17, azim=-10)
def _():
    P = 2.0; z = lambda k: (lambda x: -.42 * k + .62 * math.sin(x * math.pi / 2.1))
    for k, c in enumerate(('#72BC5A', '#E8C48C', '#B7774F', '#F4DCA8', '#8E5F45')):
        liso(-3.15, 3.15, z(k) if k else (lambda x: z(0)(x)), z(k + 1) if k else (lambda x: z(0)(x) - .17), c, P, n=110)
    liso(-3.15, 3.15, lambda x: z(0)(x) - .17, z(1), '#C99563', P, n=110)
    liso(-3.15, 3.15, z(5), -3.0, '#70503F', P, n=110)
    larga(-4.6, -.9, 1.25, ang=0); larga(4.6, -.9, 1.25, ang=180)
    parte('anticlinal', 'anticlinal', (1.05, -.08, z(2)(1.05) - .2), 'Dobra em forma de arco (∩).')
    parte('sinclinal', 'sinclinal', (-1.05, -.08, z(2)(-1.05) - .2), 'Dobra em forma de vale (U).')
    parte('compressao', 'compressão', (-4.0, -.12, -.9), 'Forças que apertam as rochas dos dois lados.')


@figura('falhas', 'Três blocos partidos: falha normal, falha inversa e desligamento.', fundo='#D5E8FF', elev=22, azim=-7, margem=.025, tam=(1040, 600))
def _():
    P, W, K, D = 1.3, 1.05, .34, .46; CAM = ('#8E5F45', '#E8C48C', '#B7774F', '#F4DCA8', '#72BC5A'); Z = (0, .75, 1.45, 2.15, 2.85, 3.1); H = Z[-1]
    for x0, s in ((-2.75, -1), (0, 1)):  # normal (o teto desce) e inversa (o teto sobe)
        for i, c in enumerate(CAM):
            a, b = Z[i], Z[i + 1]
            corte([(-W, a), (K * (a - H / 2), a), (K * (b - H / 2), b), (-W, b)], P, c, x=x0 + s * K * D, z=s * D, r=.008, **MATE)
            corte([(K * (a - H / 2), a), (W, a), (W, b), (K * (b - H / 2), b)], P, c, x=x0, r=.008, **MATE)
        tubo([(x0 - K * H / 2, -.03, 0), (x0 + K * H / 2, -.03, H)], .035, 'tinta', suave=False)
        for d, lado in ((s, -1), (-s, 1)):  # setas: teto à esquerda, muro à direita
            m = Vector((x0 + lado * .44, -.14, H / 2 + (s * D / 2 if lado < 0 else 0))); v = Vector((K, 0, 1)).normalized() * .72 * d
            seta3(m - v, m + v, '#E11D48', .11)
    x0, D2 = 2.75, .45  # desligamento: o bloco da direita avança e o da esquerda recua
    for d in (-1, 1):
        y = P / 2 - d * D2
        for i, c in enumerate(CAM): caixa(x0 + d * W / 2, y, Z[i], W, P, Z[i + 1] - Z[i], c, r=.008, **MATE)
        caixa(x0 + d * W / 2, y - .42, H, W, .26, .03, '#4A5263', r=.008, **MATE)
        for k in (.25, .72): caixa(x0 + d * k, y - .42, H + .025, .2, .05, .015, 'branco', r=.004)
        forma([(-.17, -.55), (.17, -.55), (.17, .08), (.4, .08), (0, .62), (-.4, .08), (-.17, .08)], .2, '#E11D48', x=x0 + d * .55, y=y + .2, z=H + .03, rot=(0, 0, 0 if d < 0 else 180))
    parte('normal', 'falha normal', (-2.75 + K * .75, -.12, H / 2 + .75), 'O teto desce: as rochas foram puxadas.')
    parte('inversa', 'falha inversa', (K * .85, -.12, H / 2 + .85), 'O teto sobe: as rochas foram apertadas.')
    parte('desligamento', 'desligamento', (2.8, -D2 - .06, 1.6), 'Os blocos deslizam na horizontal, um ao lado do outro.')
    parte('teto', 'teto', (-3.65, -.08, .55), 'Bloco que fica por cima do plano de falha.')
    parte('muro', 'muro', (-2.0, -.08, .55), 'Bloco que fica por baixo do plano de falha.')


@figura('sismo-corte', 'Corte do terreno durante um sismo: as ondas saem do foco e chegam às casas.', fundo='#FFF0C9', elev=21, azim=-9)
def _():
    P, L = 2.2, 3.3; falha = lambda z: .7 * (z + 1.8)
    for i, (a, b, c) in enumerate(((0, -.2, '#72BC5A'), (-.2, -.95, '#D9A066'), (-.95, -1.75, '#C08552'), (-1.75, -2.55, '#A5704A'), (-2.55, -3.1, '#8C6140'))):
        corte([(-L, b), (falha(b), b), (falha(a), a), (-L, a)], P, c, r=.008, **MATE); corte([(falha(b), b), (L, b), (L, a), (falha(a), a)], P, c, r=.008, **MATE)
    tubo([(falha(-3.1), -.03, -3.08), (falha(0), -.03, 0), (falha(0), P, .01)], .035, '#3A2A24', suave=False)
    F = (0, -1.8)
    for k, r in enumerate((.42, .8, 1.18, 1.56, 1.94)):
        q = [(F[0] + r * math.cos(t / 90 * math.pi), F[1] + r * math.sin(t / 90 * math.pi)) for t in range(181)]; troco = []
        for x, z in q + [(9, 9)]:
            if -3.07 < z < -.06 and abs(x) < L: troco.append((x, -.05, z))
            elif len(troco) > 2: tubo(troco, .04 - .004 * k, 'branco', suave=False, emis=.5); troco = []
            else: troco = []
    for i in range(7): esfera(F[0], -.05, F[1] + .3 + i * .23, .035, 'tinta')
    forma(estrela_pts(.27, .13, 8), .14, '#E11D48', x=0, y=-.1, z=F[1], rot=(90, 0, 0), r=.02)
    for r in (.3, .55): toro(0, .75, .02, r, .028, '#E11D48')
    cone(0, .75, .02, .001, .01, 'coral'); cilindro(0, .75, .0, .03, .5, 'branco'); cone(0, .75, .78, .2, .34, '#E11D48', rot=(180, 0, 0)); esfera(0, .75, .82, .2, '#E11D48')
    casa(-2.3, .9, 0, .62, rot=-6); casa(1.95, .7, 0, .62, corp='gelo', cort='azul', rot=8); casa(-1.2, 1.55, 0, .5, cort='laranja', rot=5)
    arvore(2.95, 1.3, .7); arvore(-3.0, .4, .65, 0, 'pinheiro')
    parte('hipocentro', 'hipocentro (foco)', (0, -.2, F[1]), 'Ponto em profundidade onde o sismo começa.')
    parte('epicentro', 'epicentro', (0, .5, .86), 'Ponto da superfície na vertical do hipocentro.')
    parte('falha', 'falha', (falha(-.55), -.08, -.55), 'Fratura onde a rocha partiu e libertou energia.')
    parte('ondas', 'ondas sísmicas', (-1.1, -.1, F[1] - 1.1), 'Vibrações que levam a energia em todas as direções.')


@figura('erupcoes', 'Dois vulcões lado a lado: um deita rios de lava, o outro explode em cinzas.', fundo='#BFE0FF', elev=12)
def _():
    caixa(0, .2, -.6, 8.2, 3.2, .6, '#8C6140', r=.05, **MATE); caixa(0, .2, -.06, 8.2, 3.2, .1, '#72BC5A', r=.04, **MATE)
    lv = dict(emis=.4, rug=.5, coat=0, sss=0)
    # efusiva: cone baixo e largo
    ex = -1.95; perf = [(1.95, 0), (1.5, .25), (.95, .52), (.45, .7), (.28, .72), (.2, .64), (0, .62)]
    torno(perf, ex, .2, 0, '#5A4A48', suave=False, **MATE)
    cilindro(ex, .2, .65, .22, .06, 'lava', emis=2)
    for a, comp in ((-90, 2.3), (-140, 2.05), (-42, 2.15), (178, 1.8), (10, 1.7)):
        c, q = math.radians(a), []
        for r in (.2, .45, .95, 1.5, 1.95, comp):
            if r > comp: continue
            h = curva([(0, .72), (.28, .75), (.45, .73), (.95, .55), (1.5, .29), (1.95, .05), (2.6, .05)])(r); w = .1 * math.sin(r * 5 + a)
            q.append((ex + r * math.cos(c) - w * math.sin(c), .2 + r * math.sin(c) + w * math.cos(c), h))
        tubo(q, .09, '#FF4A14', raios=[1.2, .9, 1, 1.2, 1.7][:len(q)], **lv)
    for i in range(14): a = i * 2.399; esfera(ex + math.cos(a) * (.04 + i * .018), .2 + math.sin(a) * .1, .8 + .55 * abs(math.sin(i * 1.7)), .075 - .002 * i, '#FF4A14', emis=1.2)
    # explosiva: cone alto e coluna de cinzas
    bx = 2.2
    torno([(1.45, 0), (.95, .5), (.55, 1.15), (.32, 1.75), (.27, 1.8), (.16, 1.66), (0, 1.66)], bx, .2, 0, '#8A6250', suave=False, **MATE)
    cilindro(bx, .2, 1.68, .2, .06, 'lava', emis=3)
    for i, (a, h, r) in enumerate(((0, 1.98, .24), (.06, 2.3, .34), (-.1, 2.66, .43), (.12, 3.02, .5), (-.05, 3.42, .55), (-.55, 3.55, .45), (.55, 3.6, .48), (-.05, 3.88, .5), (-.98, 3.62, .32), (1.02, 3.68, .34))):
        esfera(bx + a, .25 + .06 * math.sin(i * 2), h, r, mistura('cinzae', 'cinza', (i % 4) * .22), rug=.95, coat=0, sss=0)
    for a, b, r in ((-.95, 2.35, .11), (.9, 2.55, .13), (-1.3, 1.6, .09), (1.3, 1.75, .1), (-.6, 2.85, .08)): rocha(bx + a, .1, b, r, '#3B2F2C', sem=int(b * 10), emis=0)
    for i in range(22): esfera(bx + .5 + (i % 6) * .2 + .05 * math.sin(i), .1, 2.0 + (i // 6) * .33 + .12 * math.sin(i * 3), .028, 'cinzae')
    arvore(-3.85, -.7, .55, 0, 'pinheiro'); arvore(3.85, -.6, .55, 0, 'pinheiro'); arvore(.15, 1.3, .6, 0, 'pinheiro')
    parte('efusiva', 'erupção efusiva', (ex - .7, -.45, .5), 'Calma: a lava é fluida e o cone fica baixo e largo.')
    parte('escoada', 'escoada de lava', (ex, -1.6, .2), 'Rio de lava que desce pela encosta.')
    parte('explosiva', 'erupção explosiva', (bx, -.7, .75), 'Violenta: a lava é viscosa e o cone fica alto.')
    parte('cinzas', 'coluna de cinzas', (bx - .05, -.35, 3.4), 'Cinzas e gases atirados muito alto.')


@figura('vulcanismo-secundario', 'Sem erupção, o calor do interior nota-se num géiser, em fumarolas e numa nascente termal.', fundo='#CFEFF2', elev=19)
def _():
    caixa(0, .1, -.75, 7.6, 2.8, .7, '#8C6140', r=.06, **MATE); caixa(0, .1, -.1, 7.6, 2.8, .14, '#B9C77A', r=.05, **MATE)
    # géiser
    x = -2.4
    for i, (r, c) in enumerate(((.95, '#D9C7A8'), (.7, '#E8D9BC'), (.45, '#F4E9D0'))): cilindro(x, .2, .03 + i * .12, r, .14, c, bis=.06, **MATE)
    cilindro(x, .2, .38, .25, .02, 'turq')
    tubo([(x, .2, .35), (x + .02, .2, 1.3), (x, .2, 2.35)], .15, '#BDEBFF', raios=[.8, 1, 1.5], emis=.25, rug=.25)
    for a, h, r in ((0, 2.55, .32), (-.3, 2.42, .2), (.3, 2.45, .2), (-.5, 2.15, .12), (.5, 2.1, .12), (-.55, 1.75, .075), (.58, 1.7, .075), (0, 2.85, .18), (-.6, 1.3, .05), (.62, 1.25, .05)): esfera(x + a, .2, h, r, '#E3F6FF', emis=.3, rug=.6, coat=0)
    # fumarola
    for i, (a, b, r) in enumerate(((-.55, .3, .42), (.5, .35, .38), (-.1, .75, .45), (-.6, -.3, .24), (.62, -.2, .26), (.05, -.45, .17))): rocha(a, b, .12, r, '#7C6A60', sem=i + 2, esc=(1, 1, .65))
    cilindro(0, .15, .03, .5, .06, '#E9C83C', **MATE); cilindro(0, .15, .07, .2, .04, '#3A2A24', **MATE)
    for a, b, r in ((0, .42, .17), (.14, .72, .24), (-.06, 1.08, .3), (.22, 1.45, .34), (.02, 1.85, .28)): esfera(a, .15, b, r, '#F2F2EE', rug=.95, coat=0, alfa=.8)
    for a, b in ((-.6, .65), (.52, .6)): esfera(a, .1, b, .12, '#F2F2EE', rug=.95, coat=0); esfera(a + .06, .1, b + .22, .16, '#F2F2EE', rug=.95, coat=0, alfa=.8)
    # nascente termal com uma menina a tomar banho
    x = 2.4; cilindro(x, .05, .03, .98, .08, '#2FC4CE', rug=.15)
    for i in range(16): a = i * 2 * math.pi / 16; rocha(x + 1.05 * math.cos(a), .05 + 1.02 * math.sin(a), .1, .2, '#B9AFA2', sem=i, esc=(1, 1, .7))
    boneco(x + .18, .05, -.42, .85, 'coral', 'pele2', 'preto', longo=True)
    for a, b, h in ((-.5, .2, .35), (.65, -.1, .45), (-.15, .6, .75)):
        tubo([(x + a, b, h), (x + a + .12, b, h + .22), (x + a - .08, b, h + .44), (x + a + .05, b, h + .66)], .04, 'branco', raios=[.5, 1, 1, .4], emis=.4)
    parte('geiser', 'géiser', (-2.4, -.02, 1.5), 'Jatos intermitentes de água quente e vapor.')
    parte('fumarola', 'fumarola', (.2, -.2, 1.45), 'Libertação de vapor de água e outros gases.')
    parte('termal', 'nascente termal', (1.95, -.55, .14), 'Água quente que brota do solo.')


@figura('piroclastos', 'Três montes de materiais de um vulcão, do mais pequeno ao maior, com um lápis ao lado.', fundo='#FFE0B8', elev=37, azim=-4, tam=(1040, 560), margem=.025)
def _():
    random.seed(7)
    with grupo(-2.35, .2, 0, esc=1.25):
        torno([(.82, 0), (.6, .12), (.3, .34), (.08, .46), (0, .47)], 0, 0, 0, '#9A9690', rug=.95, coat=0, sss=0)
        for i in range(420):
            a, t = random.uniform(0, 6.283), random.random() ** .55; r = t * .98
            esfera(r * math.cos(a), r * math.sin(a), max(.46 * (1 - r / .82), 0) + .015, random.uniform(.016, .032), mistura('#6F6B66', '#C9C5BE', random.random()), n=8, rug=.95, coat=0)
    i = 0
    with grupo(.05, .2, 0, esc=1.3):
      for z, n, R in ((.1, 16, .72), (.1, 9, .38), (.27, 10, .46), (.3, 3, .14), (.44, 5, .24), (.58, 1, 0)):
        for k in range(n):
            a = k * 6.283 / n + z * 9; i += 1; rocha(R * math.cos(a), R * math.sin(a), z, random.uniform(.11, .15), ('#7A4A3A', '#94604A', '#5E4038')[i % 3], sem=i)
    for x, y, z, r, rz in ((1.8, -.05, .34, .4, 20), (2.9, .3, .34, .39, -35), (2.3, .25, .9, .36, 8)):
        with grupo(2.5 + (x - 2.3) * 1.15, y, z * 1.3, (0, 0, rz), 1.3):
            rocha(0, 0, 0, r, '#8A5F52', sem=int(r * 100), esc=(1.35, .95, .9), ang=.18, cor2=mistura('#8A5F52', 'preto', .35))
            for d in (1, -1): cone(d * r * 1.05, 0, 0, r * .5, r * .65, '#77493F', bis=.08, rot=(0, d * 90, 0), **MATE)
    lapis(-1.45, -1.85, .16, c=2.3, rot=(0, 90, 0), r=.16)
    parte('cinzas', 'cinzas', (-2.35, -.15, .48), 'Os piroclastos mais finos; o vento leva-os longe.')
    parte('lapilli', 'lapilli', (.05, -.3, .56), 'Fragmentos do tamanho de grãos e pedrinhas.')
    parte('bombas', 'bombas vulcânicas', (2.5, -.2, 1.38), 'Os piroclastos maiores.')


def amostra(x, y, z, l, p, a, mats, qual, sem=1, red=.25, rel=.07, n=110, rz=0, degrau=True):
    """Amostra de rocha talhada: bloco irregular; qual(x, y, z) diz que material tem cada face."""
    def f(bm):
        bmesh.ops.create_cube(bm, size=2); bmesh.ops.subdivide_edges(bm, edges=list(bm.edges), cuts=n, use_grid_fill=True)
        for v in bm.verts:
            c = v.co.copy(); c *= (1 - red) + red * 1.45 / max(c.length, .1); m = 1 + rel * ruido(c.x * 1.3 + sem * 5, c.y * 1.3, c.z * 1.3, 3) * ((2.2 if c.y > -.8 else .7) if degrau else .7 + 1.5 * min(max((c.y + .8) / .7, 0), 1))
            v.co = (c.x * l / 2 * m, c.y * p / 2 * m, (c.z * m + 1) * a / 2)
        for fc in bm.faces: q = fc.calc_center_median(); fc.material_index = qual(q.x, q.y, q.z - a / 2)
    o = _obj_(_bm_(f), mats[0], (x, y, z), (0, 0, rz))
    for m in mats[1:]: o.data.materials.append(m)
    return o


def graos(d, pesos, sem, dim, fixos=(), torto=.35):
    """Mosaico de cristais com cerca de d de largura; devolve a função qual(x, y, z) → material."""
    from mathutils.kdtree import KDTree
    R = random.Random(sem); P = []; M = []; nx, ny, nz = (int(v / d) + 2 for v in dim)
    for i in range(nx):
        for j in range(ny):
            for k in range(nz):
                p = Vector(((i + R.random() * .85) * d - nx * d / 2, (j + R.random() * .85) * d - ny * d / 2, (k + R.random() * .85) * d - nz * d / 2))
                if any((p - Vector(q)).length < d * 1.1 for q, _ in fixos): continue
                P.append(p); M.append(R.choices(range(len(pesos)), pesos)[0])
    for q, m in fixos: P.append(Vector(q)); M.append(m)
    T = KDTree(len(P))
    for i, p in enumerate(P): T.insert(p, i)
    T.balance()
    def f(x, y, z):
        e = Vector((ruido(x * 3 / d * .4, y * 3 / d * .4, z * 3 / d * .4, 2), ruido(y * 1.2 / d + 9, z * 1.2 / d, x * 1.2 / d, 2), ruido(z * 1.2 / d + 4, x * 1.2 / d, y * 1.2 / d, 2))) * d * torto
        return M[T.find(Vector((x, y, z)) + e)[1]]
    return f


def pedras(*cores, **k): return [mat(c, **{'rug': .7, 'coat': .05, 'sss': 0, **k}) for c in cores]


GRANITO = lambda: pedras('#EDE3D6', '#E3A993') + pedras('#8E99A6', rug=.12, coat=.8) + pedras('#17161A', rug=.18, metal=.55, coat=.8)  # feldspato claro e rosado, quartzo, mica




# ---------- texturas lisas (imagem de 2048 px projetada em caixa sobre a amostra) ----------
import numpy as np
N_TEX = 2048


def _hex(c): return np.array([int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)], 'f4')


def _ruido2(X, Z, escala, sem, oitavas=3):
    R = np.random.default_rng(sem); v = 0
    for o in range(oitavas):
        T = R.uniform(-1, 1, (256, 256)).astype('f4'); u, w = X * escala * 2 ** o, Z * escala * 2 ** o; i, j = np.floor(u).astype(int), np.floor(w).astype(int)
        a, b = u - i, w - j; a, b = a * a * (3 - 2 * a), b * b * (3 - 2 * b); q = lambda di, dj: T[(i + di) % 256, (j + dj) % 256]
        v = v + ((q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b) / 2 ** o
    return v


def cristais(X, Z, d, pesos, sem, torto=.3, fixos=()):
    """Mosaico de Voronoi distorcido: devolve o mineral de cada ponto; fixos = [(x, z, mineral)]."""
    R = np.random.default_rng(sem); U = (X + _ruido2(X, Z, .8 / d, sem + 1) * d * torto) / d; W = (Z + _ruido2(X, Z, .8 / d, sem + 2) * d * torto) / d
    T = R.uniform(.08, .92, (256, 256, 2)).astype('f4'); M = R.choice(len(pesos), (256, 256), p=np.array(pesos) / sum(pesos))
    i, j = np.floor(U).astype(int), np.floor(W).astype(int); melhor = np.full(U.shape, 1e9, 'f4'); res = np.zeros(U.shape, int)
    for di in (-1, 0, 1):
        for dj in (-1, 0, 1):
            a, b = (i + di) % 256, (j + dj) % 256; q = (i + di + T[a, b, 0] - U) ** 2 + (j + dj + T[a, b, 1] - W) ** 2; m = q < melhor; melhor = np.where(m, q, melhor); res = np.where(m, M[a, b], res)
    for x, z, m in fixos: res = np.where((U * d - x) ** 2 + (W * d - z) ** 2 < (d * .62) ** 2, m, res)
    return res


def lamina(S, pinta, rug=.6, coat=.15):
    """Material com a imagem pinta(X, Z) → (cor, rugosidade, metal), que cobre um quadrado de lado S."""
    t = ((np.arange(N_TEX, dtype='f4') + .5) / N_TEX - .5) * S; X, Z = np.meshgrid(t, t); cor, r, met = pinta(X, Z)
    m = bpy.data.materials.new('lamina'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .15
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / S,) * 3; mp.inputs['Location'].default_value = (.5,) * 3; nt.links.new(tc.outputs['Object'], mp.inputs[0])
    def imagem(dados, espaco):
        im = bpy.data.images.new('i', N_TEX, N_TEX, alpha=True); im.colorspace_settings.name = espaco; px = np.ones((N_TEX, N_TEX, 4), 'f4'); px[..., :3] = dados; im.pixels.foreach_set(px.ravel()); im.pack()
        n = nt.nodes.new('ShaderNodeTexImage'); n.image = im; n.projection = 'BOX'; n.projection_blend = .4; nt.links.new(mp.outputs[0], n.inputs[0]); return n
    nt.links.new(imagem(cor, 'sRGB').outputs[0], b.inputs['Base Color'])
    sp = nt.nodes.new('ShaderNodeSeparateColor'); orm = imagem(np.stack([np.broadcast_to(np.asarray(v, 'f4'), X.shape) for v in (r, met, 0)], -1), 'Non-Color')
    nt.links.new(orm.outputs[0], sp.inputs[0]); nt.links.new(sp.outputs[0], b.inputs['Roughness']); nt.links.new(sp.outputs[1], b.inputs['Metallic'])
    if rug is None: b.inputs['Coat Weight'].default_value = .5
    return m


def mineral(cores, rugs, mets, d, pesos, sem, **k):
    def f(X, Z):
        i = cristais(X, Z, d, pesos, sem, **k); tom = 1 + .05 * _ruido2(X, Z, 2.5 / d, sem + 7, 2)
        return np.clip(np.stack([_hex(c) for c in cores])[i] * tom[..., None], 0, 1), np.array(rugs, 'f4')[i], np.array(mets, 'f4')[i]
    return f


def granito_tex(S, d, sem, pesos=(36, 24, 25, 15), **k):  # feldspato claro e rosado, quartzo, mica
    return lamina(S, mineral(('#EFE6DA', '#E5AC96', '#97A1AD', '#1B1A1F'), (.6, .6, .12, .2), (0, 0, 0, .55), d, pesos, sem, **k), coat=.3)


def talhada(x, y, z, l, p, a, m, sem, rz=0, **k): return amostra(x, y, z, l, p, a, [m], lambda *q: 0, sem=sem, rz=rz, degrau=False, **k)


def prateleira(z, l, x=0, p=1.5): caixa(x, .1, z - .16, l, p, .16, 'madeira', r=.04, rug=.6, coat=.1)


@figura('granito-basalto', 'Duas rochas magmáticas lado a lado: uma clara com cristais à vista, outra escura sem eles.', fundo='#D8E6D2', elev=11, tam=(1040, 640), margem=.055)
def _():
    prateleira(0, 6.2)
    talhada(-1.5, 0, .08, 2.7, 1.2, 2.9, granito_tex(6.8, .23, 3), 3, rz=-5)
    talhada(1.5, 0, .13, 2.7, 1.2, 2.9, lamina(6.8, mineral(('#2E3138', '#3B4048', '#17181C'), (.55, .5, .4), (0, 0, 0), .045, (60, 32, 8), 4), coat=.1), 4, rz=6, rel=.09)
    parte('granito', 'granito', (-1.5, -.8, 1.6), 'Clara, com cristais visíveis; o magma arrefeceu devagar, em profundidade.')
    parte('basalto', 'basalto', (1.5, -.8, 1.6), 'Escura, de grão muito fino; a lava arrefeceu depressa.')


@figura('granito-minerais', 'Superfície de granito vista de perto, com três minerais diferentes.', fundo='#F4E3D3', elev=2, margem=.04)
def _():
    l, a = 5.6, 3.9
    fix = [(-1.6, .53, 2), (.2, -.52, 1), (1.6, .58, 3)]
    amostra(0, 0, 0, l, 1.1, a, [granito_tex(9, .5, 11, pesos=(30, 26, 28, 16), torto=.28, fixos=[(x, z + a / 2, m) for x, z, m in fix])], lambda *q: 0, sem=2, red=.14, rel=.035, n=220, degrau=False)
    parte('quartzo', 'quartzo', (-1.6, -.66, a / 2 + .53), 'Cinzento, translúcido, com aspeto de vidro.')
    parte('feldspato', 'feldspato', (.2, -.66, a / 2 - .52), 'Branco ou rosado, sem transparência.')
    parte('mica', 'mica', (1.6, -.66, a / 2 + .58), 'Palhetas pretas e brilhantes.')


@figura('rochas-metamorficas', 'Quatro amostras de rochas metamórficas em duas prateleiras.', fundo='#E6DAF2', elev=12)
def _():
    l, p, a = 2.3, 1.1, 1.45
    for z in (0, 2.05): prateleira(z, 5.9)
    # xisto: folhas finas
    for i in range(10): amostra(-1.45 + .14 * ruido(i * .9, 2), 0, 2.05 + i * .145, l * (.98 - .14 * abs(ruido(i * 1.7, 5))), p * (.95 + .08 * math.sin(i * 2)), .15, pedras(('#5E7078', '#7D9098', '#4C5A66')[i % 3], rug=.25, metal=.35, coat=.5), lambda *q: 0, sem=i + 3, red=.18, rel=.09, n=30)
    def gnaisse(X, Z):
        o = Z + .16 * np.sin(X * 3.2) + .05 * _ruido2(X, Z, 3, 8); i = np.array((0, 1, 2, 1, 0, 0, 1))[((o + 4) / .16 + .25 * _ruido2(X, Z, 9, 12, 2)).astype(int) % 7]
        return np.stack([_hex(c) for c in ('#E9DED0', '#3D3A40', '#C9A18C')])[i] * (1 + .07 * _ruido2(X, Z, 22, 13, 2))[..., None], .5, 0
    S_M = 3.8
    def marmore(X, Z):
        u = (X * .62 + Z * .78) * 1.6 + .34 * _ruido2(X, Z, 1.6, 5, 3); v = np.abs(u - np.floor(u) - .5) + .025 * np.maximum(_ruido2(X, Z, 1.7, 31), -.4)  # veios em diagonal
        cor = np.tile(_hex('#F7F6F2'), X.shape + (1,))
        for lim, c in ((.085, '#DCDEE2'), (.028, '#8E97A5')): t = np.clip((lim - v) / .012 + .5, 0, 1)[..., None]; cor = cor * (1 - t) + _hex(c) * t
        return cor, .18, 0
    talhada(1.45, 0, 2.05, l, p, a, lamina(3.8, gnaisse), 8)
    talhada(-1.45, 0, 0, l, p, a, lamina(S_M, marmore, coat=.6), 5)
    talhada(1.45, 0, 0, l, p, a, lamina(3.8, mineral(('#EBCFB4', '#F6E3CD', '#D4AE93'), (.2, .2, .2), (0, 0, 0), .11, (40, 40, 20), 21), coat=.6), 6)
    for ch, nome, x, z, d in (('xisto', 'xisto', -1.45, 2.05, 'Parte-se em folhas finas; vem de rochas argilosas.'), ('gnaisse', 'gnaisse', 1.45, 2.05, 'Tem bandas claras e escuras; pode vir do granito.'), ('marmore', 'mármore', -1.45, 0, 'Vem do calcário; não tem foliação.'), ('quartzito', 'quartzito', 1.45, 0, 'Vem do arenito; é muito duro e não tem foliação.')): parte(ch, nome, (x, -.68, z + .75), d)


def calhau(x, z, r, cor, sem, ang=0, ch=.75):
    """Seixo achatado, à vista na face de uma rocha."""
    with grupo(x, -.55, z, (0, ang, 0)): rocha(0, 0, 0, r, cor, sem=sem, esc=(1.25, .45, ch), ang=.1, rug=.35, coat=.4)


@figura('rochas-detriticas', 'Quatro rochas cortadas, feitas de fragmentos de tamanhos e formas diferentes.', fundo='#FBE7B8', elev=12)
def _():
    l, p, a = 2.4, 1.1, 1.5
    for z in (0, 2.1): prateleira(z, 6.0)
    onda = lambda x, y, z: z + .035 * math.sin(x * 4) + .025 * ruido(x * 4, y * 4, z * 4)
    amostra(-1.5, 0, 2.1, l, p, a, pedras('#A9765F', '#C39A7E', '#8C5E4E'), lambda x, y, z: (0, 1, 0, 2)[int((onda(x, y, z) + 2) / .085) % 4], sem=3, n=170, rel=.04)
    amostra(1.5, 0, 2.1, l, p, a, pedras('#E2B76A', '#F2D597', '#B98945', '#FBEBC4'), graos(.085, (38, 32, 18, 12), 31, (l * 1.2, p * 1.2, a * 1.2), torto=.15), sem=4, n=170)
    matriz = lambda s: graos(.09, (50, 30, 20), s, (l * 1.2, p * 1.2, a * 1.2))
    cores = ('#8E99A6', '#B5654A', '#F1E4CF', '#5E5A66', '#C9925A', '#7E9C86')
    for x, c, sem in ((-1.5, ('#D9B98B', '#C4A071', '#E8CFA5'), 41), (1.5, ('#C9A184', '#B38A70', '#DBB89C'), 42)):
        amostra(x, 0, 0, l, p, a, pedras(*c), matriz(sem), sem=sem, n=110, rel=.04)
    for i, (x, z, r) in enumerate(((-.7, .45, .27), (-.05, .35, .22), (.55, .5, .3), (-.45, .95, .24), (.2, .9, .28), (.75, 1.05, .17), (-.82, 1.12, .15), (-.1, 1.3, .14), (.42, 1.22, .12), (.02, .65, .1), (-.72, .78, .11), (.85, .25, .13))): calhau(-1.5 + x, z, r * 1.2, cores[i % 6], i + 1, ang=(i * 37) % 60 - 30)
    R = random.Random(9)
    for i, (x, z, r) in enumerate(((-.68, .45, .32), (-.02, .38, .24), (.6, .52, .35), (-.45, 1.0, .28), (.18, .95, .3), (.78, 1.1, .2), (-.84, 1.18, .16), (-.08, 1.34, .15), (.42, 1.3, .13), (.08, .66, .11), (-.78, .76, .12), (.84, .22, .14))):
        r *= 1.15; N = R.choice((3, 4, 4, 5)); g0 = R.uniform(0, 6.3); P = [(r * R.uniform(.7, 1.25) * math.cos(g0 + j * 6.283 / N), r * R.uniform(.7, 1.25) * math.sin(g0 + j * 6.283 / N)) for j in range(N)]
        forma(P, .2, cores[i % 6], r=.008, x=1.5 + x, y=-.5, z=z, rot=(90, 0, 0), rug=.5, coat=.2)
    for ch, nome, x, z, px, d in (('argilito', 'argilito', -1.5, 2.1, 0, 'Argilas: grãos que não se veem, em camadas finas.'), ('arenito', 'arenito', 1.5, 2.1, 0, 'Areias compactadas e cimentadas.'), ('conglomerado', 'conglomerado', -1.5, 0, .2, 'Balastros arredondados e cimentados.'), ('brecha', 'brecha', 1.5, 0, .18, 'Balastros angulosos e cimentados.')): parte(ch, nome, (x + px, -.72, z + (.9 if z == 0 else .75)), d)


def concha(x, z, r, ang, cor='#FFF3DE'):
    with grupo(x, -.55, z, (0, ang, 0)):
        forma([(0, -r * .7)] + [(r * math.cos(a) * (1 + .07 * (i % 2)), r * math.sin(a) * (1 + .07 * (i % 2)) - r * .25) for i, a in enumerate(math.radians(10 + 160 * j / 16) for j in range(17))], .16, cor, r=.02, rot=(90, 0, 0))
        for j in range(5): a = math.radians(35 + j * 27.5); tubo([(0, -.17, -r * .6), (r * .88 * math.cos(a), -.17, r * .88 * math.sin(a) - r * .25)], .014, '#C9925A', suave=False)


@figura('rochas-bio-quimio', 'Cinco rochas: umas feitas de restos de seres vivos, outras por precipitação.', fundo='#CFEBDD', elev=15, margem=.05)
def _():
    l, p, a = 2.1, 1.1, 1.45
    for z, w, x in ((2.05, 8.0, 0), (0, 5.4, 0)): prateleira(z, w, x)
    # calcário conquífero
    amostra(-2.6, 0, 2.05, l, p, a, pedras('#D8C39A', '#E6D5AF', '#C4AD83'), graos(.09, (50, 30, 20), 51, (l * 1.2, p * 1.2, a * 1.2)), sem=2, rel=.05)
    for x, z, r, g in ((-.5, .45, .33, -20), (.35, .38, .28, 35), (.05, .95, .36, 8), (-.62, 1.08, .22, 50), (.66, .98, .24, -55)): concha(-2.6 + x, 2.05 + z, r * 1.15, g)
    # carvão
    amostra(0, 0, 2.05, l, p, a * .95, pedras('#111115', '#1C1C22', '#2A2A33', rug=.12, metal=.45, coat=1), graos(.3, (45, 35, 20), 61, (l * 1.2, p * 1.2, a * 1.2), torto=.1), sem=9, red=.15, rel=.14)
    # travertino: bandas com buracos
    furos = lambda x, y, z: ruido(x * 5.5, y * 5.5, z * 11, 2)
    amostra(2.6, 0, 2.05, l, p, a, pedras('#EBD7B0', '#D8B988', '#8A6A48', '#F5E8CC'), lambda x, y, z: 2 if furos(x, y, z) > .42 else (0, 1, 0, 3)[int((z + .05 * math.sin(x * 4) + 2) / .17) % 4], sem=7, n=150, rel=.09)
    # sal-gema: cubos
    sal = dict(rug=.08, coat=1, transm=.55, ior=1.45, sss=0)
    for x, y, z, s, g in ((-.42, .05, 0, .82, 8), (.42, -.05, 0, .76, -14), (.0, .2, .72, .72, 25), (-.62, -.4, 0, .38, -30), (.7, -.35, 0, .34, 20), (.5, .15, .7, .38, -8)): caixa(-1.35 + x, y, z, s, s, s, '#FFD9CE', r=.035, rot=(0, 0, g), **sal)
    # gesso: cristais alongados e claros
    g = dict(rug=.2, coat=.8, transm=.25, sss=0)
    for x, h, inc, r in ((-.55, 1.05, -38, .2), (-.18, 1.45, -12, .25), (.2, 1.3, 14, .23), (.55, .95, 36, .2), (0, .9, 0, .2)):
        with grupo(1.35 + x * .5, -.1 * (h < 1), .12, (0, inc, 0)): cilindro(0, 0, 0, r, h, '#F4F1EA', r2=r * .92, n=6, bis=.015, **g); cone(0, 0, h, r * .92, r * .9, '#F4F1EA', n=6, bis=.01, **g)
    rocha(1.35, .05, .14, .62, '#B8AB98', sem=4, esc=(1.35, .9, .4))
    for ch, nome, x, z, d in (('calcario', 'calcário conquífero', -2.6, 2.05, 'Biogénica: feito de conchas, com fósseis visíveis.'), ('carvao', 'carvão', 0, 2.05, 'Biogénica: vem de plantas soterradas há milhões de anos.'), ('travertino', 'travertino', 2.6, 2.05, 'Quimiogénica: calcite que precipita em nascentes e grutas.')): parte(ch, nome, (x + (.12 if x < 0 else 0), -.72, z + .68), d)
    parte('salgema', 'sal-gema', (-1.35, -.45, .55), 'Quimiogénica: halite que fica quando a água evapora.')
    parte('gesso', 'gesso', (1.3, -.3, 1.05), 'Quimiogénica: sulfato de cálcio que precipita da água.')


@figura('gelo-fendas', 'A mesma rocha em três momentos: com água na fenda, com gelo e já partida.', fundo='#D4ECFA', elev=9, tam=(1040, 560), margem=.025)
def _():
    H = 1.65  # rochas esticadas na vertical, para encherem a imagem
    P, cor, k = 1.3, '#A7958A', dict(r=.06, rug=.85, coat=0, sss=0, grao=.5)
    def rochedo(x, w, f=.62):  # w = meia largura da fenda no topo
        corte([(-1.05, 0), (0, 0), (0, f), (-w, 1.6), (-.55, 1.72), (-.9, 1.4), (-1.12, .7)], P, cor, x=x, **k)
        corte([(1.05, 0), (0, 0), (0, f), (w, 1.6), (.6, 1.66), (1.0, 1.25), (1.14, .6)], P, cor, x=x, **k)
    with grupo(esc=(1, 1, H)):
        rochedo(-2.9, .2); corte([(-.155, 1.42), (0, .66), (.155, 1.42)], .1, '#1E9BE0', x=-2.9, y=-.08, rug=.1, alfa=.95)
    for i, (a, z) in enumerate(((-.24, 3.55), (.2, 3.15), (.02, 4.05))): torno([(0, -.21), (.16, -.1), (.145, .045), (0, .3)], -2.9 + a, -.05, z, '#1E9BE0', rug=.15)
    with grupo(esc=(1, 1, H)):
        rochedo(0, .37); corte([(-.37, 1.55), (-.18, 1.1), (0, .62), (.18, 1.1), (.37, 1.55), (.3, 1.9), (.08, 1.8), (-.1, 2.0), (-.32, 1.82)], .35, '#A5ECFF', y=-.09, r=.06, rug=.05, emis=.35, coat=1)
    for d in (-1, 1): larga(d * .14, 2.15, .75, cor='coral', ang=90 - 90 * d, y=-.28, l=.18)
    for x, z in ((-.65, 3.45), (.6, 3.7), (0, 4.1)):
        for g in (0, 60, 120): tubo([(x - .25 * math.cos(math.radians(g)), 0, z - .25 * math.sin(math.radians(g))), (x + .25 * math.cos(math.radians(g)), 0, z + .25 * math.sin(math.radians(g)))], .045, 'branco', suave=False, emis=.4)
    for d, g, dx in ((-1, -15, -.28), (1, 17, .3)):
        with grupo(2.9 + dx + d * .05, 0, .07, (0, g, 0), (1, 1, H)):
            pts = [(-1.05, 0), (-.06, 0), (.02, .55), (-.12, 1.05), (-.05, 1.6), (-.55, 1.72), (-.9, 1.4), (-1.12, .7)] if d < 0 else [(1.05, 0), (.06, 0), (.12, .55), (-.02, 1.05), (.07, 1.6), (.6, 1.66), (1.0, 1.25), (1.14, .6)]
            corte(pts, P, cor, **k)
    for i, (x, r) in enumerate(((2.75, .2), (3.15, .14), (2.95, .11))): rocha(x, -.5, r * .7, r, cor, sem=i)
    for x in (-1.45, 1.45): seta3((x - .25, 0, 3.45), (x + .3, 0, 3.45), 'tinta', .085)
    parte('agua', 'água', (-2.9, -.14, 2.0), 'A água da chuva entra nas fendas da rocha.')
    parte('gelo', 'gelo', (0, -.16, 2.7), 'A água congela, aumenta de volume e alarga a fenda.')
    parte('partida', 'rocha partida', (3.55, -.1, 1.2), 'Depois de muitas vezes, a rocha acaba por partir.')


def crianca(x, y, cor, pele, cabelo, anca, ombro, cab, joelhos, pes, maos, longo=False):
    """Criança articulada: pontos (x, z) relativos para anca, ombros, cabeça, joelhos, pés e mãos."""
    v = lambda q, d=0: (x + q[0], y + d, q[1])
    for i, d in enumerate((-.17, .17)):
        tubo([v(anca, d * .8), v(joelhos[i], d), v(pes[i], d)], .11, '#34508A', suave=False); esfera(*v(joelhos[i], d), .11, '#34508A'); esfera(*v(pes[i], d), .13, 'tinta', esc=(1.35, 1, .8))
    tubo([v(anca), v(ombro)], .25, cor, raios=[.85, 1.05])
    for d, (cot, mao) in zip((-.3, .3), maos):
        tubo([v(ombro, d * .7), v(cot, d), v(mao, d * .8)], .075, cor, suave=False); esfera(*v(cot, d), .075, cor); esfera(*v(mao, d * .8), .095, pele)
    cx, cz = cab; esfera(x + cx, y, cz, .3, pele); esfera(x + cx - .03, y + .05, cz + .06, .31, cabelo, esc=(1, 1, .93))
    if longo: esfera(x + cx - .25, y + .1, cz - .13, .13, cabelo, esc=(.8, 1, 1.7))
    for d in (-.08, .14): esfera(x + cx + d, y - .285, cz - .03, .032, 'preto', esc=(1, .6, 1.2))
    tubo([(x + cx - .02, y - .295, cz - .13), (x + cx + .04, y - .3, cz - .15), (x + cx + .1, y - .29, cz - .125)], .012, 'preto')


@figura('proteger-sismo', 'Três momentos durante um sismo: baixar, proteger e aguardar debaixo de uma mesa.', fundo='#FFE1CC', elev=21, tam=(1040, 560), margem=.02)
def _():
    def mesa(x):
        caixa(x, 0, 1.6, 1.95, 1.2, .16, 'madeira', r=.05)
        for a in (-.85, .85):
            for b in (-.46, .46): caixa(x + a, b, 0, .14, .14, 1.61, 'madeirae', r=.035)
    for x, c in ((-2.85, '#FFD166'), (0, '#8EC9F5'), (2.4, '#9BDDA5')): caixa(x, -.25, -.14, 2.9 if x < 0 else 2.3, 2.7, .14, c, r=.05)
    # 1: baixar, ao lado da mesa
    mesa(-2.4)
    crianca(-3.8, -.35, 'coral', 'pele2', 'preto', (-.12, .62), (.12, 1.15), (.2, 1.5), ((.38, .5), (.2, .12)), ((.14, .1), (-.35, .1)), (((.42, 1.0), (.6, 1.12)), ((.4, .85), (.55, .9))), longo=True)
    seta3((-3.8, -.4, 2.8), (-3.8, -.4, 2.0), 'coral', .13)
    # 2: proteger a cabeça, debaixo da mesa
    mesa(0)
    crianca(-.15, -.3, 'azul', 'pele1', 'madeirae', (-.25, .42), (.16, .78), (.42, 1.08), ((.2, .14), (.3, .14)), ((-.45, .12), (-.4, .12)), (((.62, .85), (.34, 1.4)), ((.15, 1.15), (.5, 1.39))))
    # 3: aguardar, agarrada à perna da mesa
    mesa(2.4)
    crianca(2.3, -.3, 'violeta', 'pele3', 'preto', (-.3, .4), (.05, .8), (.25, 1.14), ((.15, .14), (.28, .14)), ((-.52, .12), (-.46, .12)), (((.55, .7), (.95, .9)), ((-.02, 1.2), (.2, 1.4))), longo=True)
    parte('baixar', 'baixar', (-3.75, -.65, .85), 'Baixa-te logo, antes que o abanão te faça cair.')
    parte('proteger', 'proteger', (.02, -.62, .62), 'Mete-te debaixo de uma mesa forte e protege a cabeça.')
    parte('aguardar', 'aguardar', (3.2, -.55, .9), 'Agarra-te e espera até o chão parar de tremer.')


@figura('sismografo', 'Um sismógrafo: a massa suspensa quase não se mexe e a agulha desenha no rolo de papel.', fundo='#DDE4F5', elev=15, azim=-16)
def _():
    R, Zc = .95, 1.3; caixa(.2, 0, -.28, 6.6, 2.9, .28, '#8A5A32', r=.07)
    cilindro(-2.55, 0, Zc, R, 3.9, '#FFFDF5', rot=(0, 90, 0), rug=.8, coat=0, sss=0, n=96)
    for x in (-2.75, 1.35): cilindro(x, 0, Zc, R + .08, .2, 'cinzae', rot=(0, 90, 0), metal=.6, rug=.35)
    for x in (-2.85, 1.65): caixa(x, 0, 0, .18, .5, Zc, 'cinza', r=.04, metal=.5); esfera(x, 0, Zc, .14, 'cinzae', metal=.6)
    amp = curva([(-2.3, .0), (-1.7, 0), (-1.55, .13), (-.95, .08), (-.75, .28), (-.2, .2), (.0, .52), (.5, .45), (.9, .06), (1.05, 0)])
    T = []
    for i in range(241):
        x = -2.3 + 3.35 * i / 240; h = amp(x) * math.sin(i * 1.15) * (.75 + .25 * math.sin(i * .37)); fi = math.radians(-4) + h / R
        T.append((x, -(R + .022) * math.cos(fi), Zc + (R + .022) * math.sin(fi)))
    tubo(T, .022, '#1E3A8A', suave=False)
    # suporte, mola, massa e agulha
    caixa(2.75, .55, 0, .28, .28, 3.45, 'azul', r=.06); caixa(2.55, -.1, 3.3, .3, 1.55, .22, 'azul', r=.05)
    M = (2.45, -.75); tubo([(M[0] + .13 * math.cos(i * .8), M[1] + .13 * math.sin(i * .8), 3.3 - i * .011) for i in range(120)], .025, 'cinza', suave=False, metal=.8, rug=.3)
    cilindro(M[0], M[1], 1.05, .47, .9, '#E5A526', metal=.75, rug=.25, bis=.1); toro(M[0], M[1], 1.97, .1, .035, 'cinzae', rot=(90, 0, 0))
    tip = T[-1]; tubo([(M[0] - .4, M[1] - .05, 1.45), (1.6, -1.12, 1.33), (tip[0], tip[1] - .03, tip[2])], .042, '#E11D48', suave=False); cone(tip[0], tip[1] - .03, tip[2], .075, .12, 'tinta', rot=(-90, 0, 0))
    parte('rolo', 'rolo de papel', (-1.6, -.55, Zc + .8), 'Roda devagar para o registo não se sobrepor.')
    parte('sismograma', 'sismograma', (-.3, -R - .05, Zc - .12), 'O registo das vibrações do sismo.')
    parte('agulha', 'agulha', (1.6, -1.17, 1.33), 'Risca o papel e desenha as oscilações.')
    parte('massa', 'massa suspensa', (M[0], M[1] - .49, 1.7), 'Por ser pesada e estar solta, quase não se mexe.')


@figura('ciclo-rochas', 'Paisagem cortada: as setas mostram como umas rochas se transformam noutras.', fundo='#CDE9FF', elev=9, margem=.04)
def _():
    P = 1.6
    s = curva([(-4, .5), (-3.2, .8), (-2.35, 2.35), (-2.15, 2.35), (-1.2, .8), (-.2, .5), (.9, .05), (1.6, -.55), (4, -.8)])
    sed = lambda x: s(x) - (.32 if x > 1.0 else .16)
    liso(-4, 4, s, sed, '#72BC5A', P, n=100)
    liso(.55, 4, lambda x: s(x) + .012, sed, '#FFD23F', P + .02, y=-.01, n=70)  # sedimentos soltos
    for k, c in enumerate(('#E8C48C', '#C9975F', '#F1D8A4', '#B9824F')):  # rochas sedimentares
        liso(-.3, 4, lambda x, k=k: min(sed(x), -.05 - .06 * x) - .3 * k, lambda x, k=k: min(sed(x), -.05 - .06 * x) - .3 * (k + 1), c, P + .004 * k, y=-.004, n=60)
    met = lambda k: (lambda x: -1.45 - .3 * k + .13 * math.sin(x * 4.2))
    for k, c in enumerate(('#8F7BB5', '#5F5478', '#A996C9', '#6B5F88')): liso(-.6, 4, met(k) if k else (lambda x: max(met(0)(x), min(-1.25, sed(x) - 1.2))), met(k + 1), c, P + .02, y=-.012, n=90)
    liso(-4, -.3, sed, -3.0, '#A8785A', P, n=60); liso(-.3, 4, lambda x: met(4)(x), -3.0, '#A8785A', P - .01, y=.005, n=60)
    liso(-.6, -.3, lambda x: sed(x), met(4), '#A8785A', P + .001, y=-.002, n=8)
    # rochas magmáticas: intrusão e cone; magma em baixo
    granito_m = GRANITO()
    corte([(-3.15, -1.0), (-3.2, -.4), (-2.8, .05), (-2.0, .15), (-1.35, -.2), (-1.3, -.8), (-1.8, -1.15), (-2.6, -1.2)], .1, '#E3A993', y=-.05, **MATE)
    R = random.Random(5)
    for i in range(46): esfera(-2.25 + R.uniform(-.82, .82), -.06, -.52 + R.uniform(-.52, .52), R.uniform(.05, .09), granito_m[i % 4], esc=(1, .25, 1), n=8)
    corte([(-3.2, .78), (-2.35, 2.36), (-2.15, 2.36), (-1.2, .78), (-1.6, .65), (-2.8, .65)], P + .03, '#4A4550', y=-.015, **MATE)
    tubo([(-2.25, -.05, -1.95), (-2.3, -.07, -1.1), (-2.22, -.07, .1), (-2.25, -.07, 2.28)], .1, '#FF4A14', **MAGMA)
    cilindro(-2.25, .2, 2.33, .14, .05, 'lava', emis=3)
    esfera(-2.25, 0, -2.35, .62, '#FF4A14', esc=(2.0, .25, .8), **MAGMA); esfera(-2.4, -.12, -2.3, .34, '#FFA62B', esc=(2.0, .2, .65), emis=.6, coat=0, sss=0)
    for i, (a, h, r) in enumerate(((0, 2.62, .14), (.14, 2.85, .19), (-.04, 3.1, .23))): esfera(-2.25 + a, .2, h, r, mistura('cinzae', 'branco', .5 + .1 * i), rug=.95, coat=0)
    corte([(1.05, -.05), (4, -.05), (4, -.78), (1.65, -.55)], P, '#4FB8F0', y=.02, alfa=.3, rug=.15, coat=0, sss=0)
    S = dict(r=.085, ponta=2.5, emis=.55, rug=.5); b = 'branco'
    seta3((-1.75, -.2, -1.95), (-1.6, -.2, -.95), b, curva=(-1.35, -.2, -1.45), **S)
    seta3((-1.55, -.2, 1.85), (1.95, -.2, .25), 'coral', curva=(.7, -.2, 2.5), **S)
    seta3((3.5, -.2, -.6), (3.5, -.2, -1.3), b, **S)
    seta3((1.9, -.2, -1.0), (1.1, -.2, -1.75), b, curva=(1.75, -.2, -1.65), **S)
    seta3((.3, -.2, -2.3), (-.8, -.2, -2.55), b, curva=(-.2, -.2, -2.6), **S)
    parte('magma', 'magma', (-2.95, -.2, -2.35), 'Rocha fundida; ao arrefecer, forma rochas magmáticas.')
    parte('magmaticas', 'rochas magmáticas', (-2.7, -.2, -.6), 'Formam-se quando o magma arrefece e solidifica.')
    parte('sedimentos', 'sedimentos', (2.35, -.1, s(2.35) - .1), 'Fragmentos soltos, depositados no fundo.')
    parte('sedimentares', 'rochas sedimentares', (.35, -.1, -.55), 'Sedimentos compactados e cimentados, em camadas.')
    parte('metamorficas', 'rochas metamórficas', (3.3, -.1, -2.0), 'Transformadas no estado sólido por calor e pressão.')


@figura('montanha-mar', 'Da montanha ao mar: a rocha parte-se, os pedaços são levados e acumulam-se em camadas.', fundo='#D6EEFF', elev=19, azim=-6)
def _():
    P = 2.4
    s = curva([(-4, 1.7), (-3.45, 2.45), (-2.9, 2.0), (-2.2, 1.35), (-1.4, .55), (-.6, .3), (.8, .12), (1.3, -.3), (2.2, -.75), (4, -.95)])
    liso(-4, -1.9, s, -.35, '#9A8D86', P, n=50)
    liso(-1.9, 1.1, s, lambda x: s(x) - .18, '#72BC5A', P, n=60); liso(-1.9, 1.1, lambda x: s(x) - .18, -.35, '#C99563', P, n=60)
    liso(1.1, 4, s, lambda x: s(x) - .2, '#FFD23F', P, n=60)
    liso(1.1, 4, lambda x: s(x) - .2, -.35, '#C99563', P - .002, y=.002)
    for k, (a, b, c) in enumerate(((-.35, -1.3, '#E8C48C'), (-1.3, -1.6, '#B9824F'), (-1.6, -1.85, '#F1D8A4'), (-1.85, -2.05, '#8E5F45'), (-2.05, -2.4, '#6F4A38'))):
        liso(-4, 4, lambda x, a=a, k=k: min(a, s(x) - .2) if k == 0 else a, b, c, P - .004, y=.004, n=60)
    liso(-1.9, 2.1, lambda x: s(x) + .035, lambda x: s(x) - .05, '#2FA8E8', .75, y=.35, n=80, rug=.15)  # rio
    corte([(.75, .08), (4, .08), (4, -.93), (2.2, -.73), (1.3, -.28)], P, '#4FB8F0', y=.03, alfa=.24, rug=.15, coat=0, sss=0)
    # meteorização: rocha rachada no cimo, com chuva
    for d in (-1, 1): rocha(-3.45 + d * .27, .2, 2.66, .34, '#B5A49A', sem=3 + d, esc=(.8, 1, 1.15), ang=.22)
    for i, (a, b, r) in enumerate(((0, 0, .3), (.3, -.04, .22), (-.3, -.04, .23), (.05, .12, .24))): esfera(-3.1 + a, .2, 3.85 + b, r, mistura('cinza', 'branco', .5), rug=.9, coat=0)
    for a, h in ((-.3, 3.35), (.02, 3.2), (.32, 3.38), (.55, 3.15)): torno([(0, -.09), (.07, -.045), (.065, .02), (0, .13)], -3.1 + a, .1, h, '#1E9BE0', rug=.15)
    for i, (x, r) in enumerate(((-2.75, .26), (-2.3, .22), (-1.9, .19))): rocha(x, -.02, s(x) + r * .75, r, '#B5A49A', sem=i + 8)
    seta3((-2.55, -.3, 2.55), (-1.6, -.3, 1.6), 'coral', .075, curva=(-1.9, -.3, 2.4))
    for i, x in enumerate((-1.35, -.85, -.35, .15, .65)): r = .15 - .022 * i; rocha(x, .55, s(x) + .06, r, '#B3A49B', sem=i + 20, ang=.15)
    R = random.Random(3)
    for i in range(34): x = R.uniform(1.1, 2.9); esfera(x, -.03, R.uniform(s(x) + .06, .02), R.uniform(.028, .045), '#B9824F', n=8)
    for x in (2.55, 3.5): seta3((x, -.1, -.95), (x, -.1, -1.8), 'branco', .07, emis=.4)
    for x, y in ((-1.45, 1.7), (-.7, 1.9), (.2, 1.75)): arvore(x, y, .65, s(x) - .02, 'pinheiro')
    parte('meteorizacao', 'meteorização', (-3.72, -.15, 2.72), 'A rocha altera-se e parte-se, no próprio local.')
    parte('erosao', 'erosão', (-2.3, -.27, s(-2.3) + .18), 'Os materiais soltos são arrancados e levados dali.')
    parte('transporte', 'transporte', (-.35, .42, s(-.35) + .18), 'A água leva os pedaços, cada vez mais pequenos.')
    parte('sedimentacao', 'sedimentação', (1.9, -.08, -.22), 'A água perde energia e os sedimentos depositam-se.')
    parte('diagenese', 'diagénese', (3.02, -.08, -1.45), 'Compactação e cimentação transformam os sedimentos em rocha.')


@figura('fundo-oceanico', 'O fundo do oceano cortado, do continente até à fossa junto a ilhas vulcânicas.', fundo='#DFF1FF', elev=13, tam=(1040, 560), margem=.05)
def _():
    P, W = 2.4, .25  # W = nível do mar
    s = curva([(-5, .85), (-4.3, .75), (-3.75, .25), (-3.45, -.2), (-2.35, -.45), (-1.55, -2.05), (-.65, -2.1), (.1, -1.75), (.7, -.62), (1.0, -1.35), (1.3, -.62), (1.9, -1.75), (2.55, -2.1), (2.75, -2.1),
               (3.2, -3.15), (3.55, -1.9), (4.0, .7), (4.2, .75), (4.5, -.35), (4.8, .55), (4.95, .55), (5.3, -.7)])
    base = -3.9
    def faixa(a, b, cor, e=.22, **k): liso(a, b, s, lambda x: s(x) - e, cor, P, n=40, **k)
    liso(-5, -1.55, lambda x: s(x) - .2, base, '#C99563', P, n=80)  # crosta continental
    liso(-1.55, 5.3, lambda x: s(x) - .2, lambda x: min(s(x) - .2, -2.55) - .45 * (x > 2.9 and x < 3.5), '#8D5B52', P, n=140)
    liso(-1.55, 5.3, lambda x: min(s(x) - .2, -2.55) - .45 * (x > 2.9 and x < 3.5), base, '#6E4A3C', P - .002, y=.002, n=140)
    faixa(-5, -3.95, '#72BC5A'); faixa(-3.95, -3.3, '#FFD96A'); faixa(-3.3, -1.55, '#EBC98A'); faixa(-1.55, -.55, '#F3E3B8'); faixa(-.55, 2.45, '#B0554A'); faixa(2.45, 3.55, '#F3E3B8'); faixa(3.55, 5.3, '#8A5A4A')
    corte([(.82, -1.1), (1.0, -1.5), (1.18, -1.1), (1.06, -2.4), (1.3, -3.0), (.7, -3.0), (.94, -2.4)], .08, '#FF4A14', y=-.04, **MAGMA)
    agua = dict(y=.03, alfa=.2, rug=.15, coat=0, sss=0)
    for a, b in ((-3.75, 3.9), (4.34, 4.7), (5.07, 5.3)): liso(a, b, W, lambda x: min(s(x), W), '#4FB8F5', P, n=120, **agua)
    for x, y, h in ((4.2, 1.5, 3.1), (4.85, 1.0, 2.6), (3.95, 2.0, 2.3)):  # arco de ilhas
        torno([(h * .36, 0), (h * .17, h * .6), (.12, h), (0, h - .05)], x, y, -2.2, '#7A5548', suave=False, **MATE)
    for x, z in ((4.1, .75), (4.88, .55)):
        cilindro(x, .05, z - .06, .09, .08, 'lava', emis=2)
        for i, (a, h, r) in enumerate(((0, .25, .1), (.08, .45, .14), (-.02, .7, .17))): esfera(x + a, .1, z + h, r, mistura('cinzae', 'branco', .55 + .1 * i), rug=.95, coat=0)
    casa(-4.55, .8, s(-4.55) - .05, .42); arvore(-4.1, 1.5, .65, s(-4.1) - .05); arvore(-4.85, 1.7, .6, .8, 'pinheiro')
    parte('plataforma', 'plataforma continental', (-3.05, -.08, s(-3.05) - .12), 'Parte submersa do continente, pouco inclinada.')
    parte('talude', 'talude continental', (-2.12, -.08, s(-2.12) - .1), 'Descida acentuada até ao fundo do oceano.')
    parte('planicie', 'planície abissal', (-1.1, -.08, -2.55), 'Fundo extenso e quase plano.')
    parte('dorsal', 'dorsal oceânica', (1.9, -.08, s(1.9) - .2), 'Longa cadeia de montanhas submarinas.')
    parte('rifte', 'rifte', (1.0, -.1, -1.42), 'Vale central da dorsal, onde sai magma.')
    parte('fossa', 'fossa oceânica', (3.2, -.08, -3.12), 'Depressão estreita e muito profunda.')
    parte('ilhas', 'ilhas vulcânicas', (4.1, -.08, .45), 'Arco de vulcões que se forma junto a uma fossa.')


def contornos():
    """América do Sul e África tiradas de terra.json; a América rodada para encaixar. Unidades: 14° = 1."""
    J = json.load(open(os.environ['TERRA']))
    def asia(a, b): return b > 29.9 - (a - 32.4) * 1.62 if a < 43.6 else b > 12.3
    af = [(a, b) for a, b in J[90][0] if -20 < a < 52 and -36 < b < 37.4 and not (a < 0 and b > 35.93) and not (a > 11.8 and b > 33.3) and not (a > 32.3 and asia(a, b))]
    am = [(a, b) for a, b in J[94][0] if a > -82 and b < 12.6 and (b - 8.8) - (a + 77.4) * 1.85 < 0]
    c, sn = math.cos(math.radians(49.5)), math.sin(math.radians(49.5))
    A = [((a - 8) / 14, (b - 4.3) / 14) for a, b in af]
    B = [(((a + 35) * c - (b + 5.5) * sn) / 14 - .29, ((a + 35) * sn + (b + 5.5) * c) / 14 - .03) for a, b in am]
    c, sn = math.cos(math.radians(-22)), math.sin(math.radians(-22))  # endireita o conjunto
    return [[(x * c - y * sn, x * sn + y * c) for x, y in P] for P in (B, A)]


def costa(P, y, lado):
    """x onde o contorno cruza a altura y: o mais à direita (lado=1) ou à esquerda (lado=-1)."""
    X = [a + (c - a) * (y - b) / (d - b) for (a, b), (c, d) in zip(P, P[1:] + P[:1]) if (b - y) * (d - y) < 0]
    return max(X) if lado > 0 else min(X)


def fossil(x, y, z, s=1, ang=0):
    """Mesossauro numa laje clara."""
    o = '#3B2A20'
    with grupo(x, y, z, (0, 0, ang), s):
        cilindro(0, 0, 0, .5, .07, '#F2E6CC', bis=.03, **MATE)
        tubo([(-.42, -.09, .1), (-.27, .05, .1), (-.1, 0, .1), (.08, -.02, .1), (.18, .04, .1)], .025, o, raios=[.3, .8, 1.3, 1.2, .9])
        esfera(.24, .075, .1, .06, o, esc=(1.2, .8, .5)); tubo([(.27, .09, .1), (.42, .17, .1)], .018, o)
        for a, d in ((-.12, 1), (.1, 1), (-.12, -1), (.1, -1)): tubo([(a, 0, .1), (a + .04, d * .13, .1), (a - .05, d * .22, .1)], .018, o, suave=False)
        for a in (-.07, -.01, .05): tubo([(a, -.09, .1), (a + .02, 0, .1), (a, .08, .1)], .011, o)


@figura('encaixe-continentes', 'América do Sul e África lado a lado, como peças de um puzzle, com pistas iguais nas duas.', fundo='#CDE9FF', elev=68, tam=(1040, 780), margem=.03)
def _():
    B, A = contornos(); xs = [p[0] for p in A + B]; ys = [p[1] for p in A + B]; H = .34
    caixa((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, -.2, max(xs) - min(xs) + .7, max(ys) - min(ys) + .6, .2, '#3FA9E8', r=.08, rug=.3, coat=.3, sss=0)
    for P, cor in ((B, '#8CCB5A'), (A, '#F2C45A')): forma(P, H, cor, r=.02, rug=.7, coat=.05, sss=0)
    for y0, cor in ((-.7, '#B5478F'), (-1.35, '#D9553B')):  # faixas de rochas que continuam
        for P, lado, d in ((A, -1, 1), (B, 1, -1)):
            Y = [y0 + .3 * i / 8 for i in range(9)]; X = [costa(P, y, lado) + d * .025 for y in Y]
            forma([(x, y) for x, y in zip(X, Y)] + [(X[i] + d * 1.05, Y[i] + .03 * math.sin(i)) for i in range(8, -1, -1)], .04, cor, r=.006, z=H - .012, rug=.7, coat=0, sss=0)
    y = -1.95; fa, fb = costa(A, y, -1) + .65, costa(B, y, 1) - .65
    fossil(fa, y, H, 1, 12); fossil(fb, y, H, 1, 12)
    parte('america-sul', 'América do Sul', (costa(B, -.65, 1) - 2.1, -.65, H + .02), 'Continente que já esteve unido a África.')
    parte('africa', 'África', (1.5, .75, H + .02), 'A sua costa oeste encaixa na América do Sul.')
    parte('rochas', 'rochas iguais', (costa(A, -.55, -1) + .6, -.55, H + .05), 'Rochas da mesma idade continuam de um continente para o outro.')
    parte('fossil', 'fósseis iguais', (fa, y, H + .14), 'O mesossauro aparece fossilizado nos dois continentes.')


@figura('origem-sedimentares', 'Da montanha ao mar: como se formam as rochas sedimentares.', fundo='#D6EEFF', elev=7, azim=-3, tam=(1040, 620), margem=.04)
def _():
    P = 1.9
    s = curva([(-5, 1.5), (-4.4, 2.4), (-3.8, 1.95), (-2.6, .95), (-2.05, .8), (.5, .48), (1.4, .18), (2.0, -.3), (3.0, -.6), (5, -.75)])
    liso(-5, -2.3, s, -.35, '#B4A69C', P, n=50)  # montanha
    liso(-2.3, 1.4, lambda x: s(x) - .5, -.35, '#C99563', P, n=60)
    liso(-2.3, 1.4, s, lambda x: s(x) - .5, '#2FA8E8', P + .004, y=-.004, n=60, rug=.15)  # rio, visto de lado
    liso(1.4, 5, s, -.35, '#C99563', P, n=60)
    for k, c in enumerate(('#FFD23F', '#E3A94F')):  # sedimentos a assentar
        liso(1.4, 5, lambda x, k=k: s(x) - .14 * k, lambda x, k=k: s(x) - .14 * (k + 1), c, P + .008 + .002 * k, y=-.008, n=60)
    Z = (-.35, -.83, -1.27, -1.65, -1.98, -2.25, -2.5)  # estratos: os de baixo mais apertados
    for i, c in enumerate(('#F0D9A8', '#C98F52', '#E9C27E', '#A86D45', '#C99A6A', '#70483A')): liso(-5, 5, Z[i], Z[i + 1], c, P + .001 * i, y=-.001, n=8)
    liso(1.4, 5, .08, lambda x: min(s(x), .08), '#4FB8F0', P, y=.03, n=80, alfa=.3, rug=.15, coat=0, sss=0)
    pedra = '#D8CBC0'
    # meteorização: a rocha racha no cimo
    for d in (-1, 1): rocha(-4.4 + d * .3, .1, 2.65, .37, pedra, sem=3 + d, esc=(.8, 1, 1.2), ang=.22)
    for i, (a, b, r) in enumerate(((0, 0, .3), (.32, -.04, .22), (-.3, -.04, .23), (.05, .12, .24))): esfera(-3.5 + a, .15, 3.45 + b, r, mistura('cinza', 'branco', .5), rug=.9, coat=0)
    for a, h in ((-.3, 3.02), (.02, 2.88), (.32, 3.04), (.55, 2.8)): torno([(0, -.1), (.08, -.05), (.072, .022), (0, .14)], -3.5 + a, .1, h, '#1E9BE0', rug=.15)
    # erosão: pedaços angulosos a cair
    for i, (x, r) in enumerate(((-3.55, .3), (-2.95, .27))): rocha(x, -.05, s(x) + r * .8, r, pedra, sem=i + 8, ang=.5)
    seta3((-3.35, -.1, 2.55), (-2.4, -.1, 1.55), 'coral', .095, curva=(-2.55, -.1, 2.4))
    # transporte: calhaus grandes junto à montanha, depois areia e, ao longe, argila
    R = random.Random(8)
    for i, (x, r) in enumerate(((-2.0, .29), (-1.42, .23), (-.95, .17))): rocha(x, -.08, s(x) - .25, r, pedra, sem=i + 20, esc=(1.1, .65, .85), ang=.1)
    for i in range(22): x = -.62 + (i // 2) * .1 + .05 * (i % 2); esfera(x, -.07, s(x) - .15 - .2 * (i % 2) + R.uniform(-.04, .04), .072, '#FFD23F', n=10)
    for i in range(60): x = R.uniform(.62, 1.45); esfera(x, -.06, s(x) - R.uniform(.06, .44), .027, '#8A5A36', n=8)
    seta3((-1.0, -.2, s(-1.0) + .42), (.75, -.2, s(.75) + .42), 'tinta', .075)
    # deposição: grãos finos a cair no fundo do mar
    for i in range(46): x = R.uniform(1.6, 4.6); esfera(x, -.05, R.uniform(s(x) + .07, -.02), R.uniform(.025, .04), '#8A5A36', n=8)
    for x in (2.85, 4.45): seta3((x, -.12, -.98), (x, -.12, -1.85), 'branco', .095, emis=.45)  # o peso aperta
    # fóssil: uma amonite
    q = [(.9 + (.05 + .019 * i) * math.cos(i * .42), -.07, -1.46 + (.05 + .019 * i) * math.sin(i * .42)) for i in range(20)]
    esfera(.9, -.02, -1.46, .46, '#5A3A2A', esc=(1, .1, 1)); tubo(q, .058, '#FFF3DE', raios=[.4, 1.4])
    for x, y in ((-1.3, 1.4), (-.35, 1.5), (.55, 1.3)): arvore(x, y, .65, s(x) - .02, 'pinheiro')
    parte('meteorizacao', 'meteorização', (-4.75, -.15, 2.7), 'A rocha altera-se e parte-se no próprio local.')
    parte('erosao', 'erosão', (-2.95, -.3, s(-2.95) + .22), 'Os fragmentos são arrancados e levados dali.')
    parte('transporte', 'transporte', (-.85, -.24, s(-.85) + .42), 'O rio leva calhaus, areia e argila, cada vez mais finos.')
    parte('deposicao', 'deposição', (2.3, -.08, s(2.3) - .1), 'A água perde força e os sedimentos assentam (sedimentação).')
    parte('estratos', 'estratos', (-3.4, -.08, -1.05), 'Camadas de sedimentos; as de baixo são as mais antigas.')
    parte('fossil', 'fóssil', (1.2, -.12, -1.46), 'Resto de um ser vivo guardado num estrato.')
    parte('diagenese', 'diagénese', (3.6, -.08, -2.1), 'Compactação e cimentação transformam os sedimentos em rocha.')
