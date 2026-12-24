# Figuras de Estudo do Meio do 3.º ano: corpo, seres vivos, materiais, passado e ambiente.
from figuras import *
from figuras import _obj_, _bm_
from pecas import VID
from brinquedos import CORACAO
from personagens import av_coelho, av_raposa

M = dict(rug=.5, coat=.2, sss=0)


def bola_(x, y, z, a, b, c, cor, **k): return esfera(x, y, z, 1, cor, esc=(a, b, c), **k)


def disco(x, y, z, r, cor, e=.08, **k):
    """Disco virado para a câmara."""
    return cilindro(x, y, z, r, e, cor, rot=(90, 0, 0), **k)


def anel(x, y, z, r, e, cor, **k): return toro(x, y, z, r, e, cor, rot=(90, 0, 0), **k)


# ---------- o corpo ----------
def corpo(pele='#FFE0CC', boca_=True, roupa='#FFF0E4'):
    """Boneco de frente, chato, com cara; os órgãos ficam à frente (y < 0)."""
    caixa(0, .4, 0, 2.15, .22, 2.95, roupa, r=.11, **M)
    for d in (1, -1): tubo([(d * .85, .42, 2.66), (d * 1.24, .42, 2.3), (d * 1.34, .42, 1.55), (d * 1.34, .42, .95)], .19, roupa, **M); bola_(d * 1.34, .4, .76, .17, .14, .2, pele)
    caixa(0, .24, 2.85, .5, .14, .4, pele, r=.06)
    bola_(0, .24, 3.75, .72, .18, .74, pele)
    forma([(-.76, 3.85), (-.7, 4.35), (-.25, 4.62), (.3, 4.6), (.72, 4.3), (.78, 3.85), (.55, 4.12), (.1, 4.22), (-.4, 4.1)], .42, '#7A4A2A', r=.14, y=.34, rot=(90, 0, 0), suave=True)
    for d in (1, -1):
        bola_(d * .26, .04, 3.92, .07, .05, .1, 'preto'); bola_(d * .5, .1, 3.62, .11, .04, .08, 'rosac')


@figura('digestivo', 'O sistema digestivo num boneco: o caminho da comida, da boca até ao ânus.', fundo='#CDEBFF', elev=3, margem=.06, tam=(900, 1040))
def _():
    corpo()
    bola_(0, .08, 3.42, .27, .08, .13, '#8E1F2F'); bola_(0, .02, 3.36, .17, .06, .06, 'coral')
    tubo([(0, -.02, 3.4), (0, -.04, 3.0), (0, -.04, 2.6), (.08, -.04, 2.3), (.28, -.05, 2.1)], .085, '#FF8A65', **M)
    forma([(-.95, 2.22), (-.5, 2.34), (.02, 2.26), (.1, 2.04), (-.25, 1.84), (-.66, 1.66), (-.92, 1.8)], .26, '#8B3A2B', r=.11, y=-.02, rot=(90, 0, 0), suave=True, **M)
    tubo([(.26, -.1, 2.14), (.62, -.12, 2.12), (.74, -.12, 1.85), (.52, -.12, 1.62), (.14, -.12, 1.6)], .15, '#F06292', raios=[.8, 1.5, 1.7, 1.2, .6], **M)
    tubo([(-.7, -.02, .62), (-.74, -.04, 1.1), (-.7, -.06, 1.42), (-.3, -.06, 1.46), (.35, -.06, 1.42), (.72, -.04, 1.34), (.72, -.02, .9), (.66, -.02, .55), (.3, -.02, .42), (0, -.04, .3), (0, -.05, .06)], .14, '#A0522D', raios=[1.15, 1.1, 1, 1, 1, 1, 1, 1, .85, .65, .6], **M)
    P = [(.14, 1.6), (-.1, 1.34), (-.45, 1.18), (.45, 1.16), (.47, .99), (-.45, .98), (-.47, .81), (.45, .8), (.45, .63), (-.45, .62), (-.6, .66)]
    tubo([(x, -.16 - .001 * i, z) for i, (x, z) in enumerate(P)], .082, '#FFB4A2', **M)
    anel(0, -.1, .05, .1, .045, '#C2185B')
    parte('boca', 'boca', (.14, -.12, 3.42), 'Aqui mastigas a comida com saliva.')
    parte('faringe', 'faringe', (0, -.14, 3.0), 'Na garganta, entre a boca e o esófago.')
    parte('esofago', 'esófago', (.02, -.14, 2.46), 'Tubo que leva a comida ao estômago.')
    parte('estomago', 'estômago', (.66, -.35, 1.86), 'Mistura a comida até fazer uma papa.')
    parte('figado', 'fígado', (-.62, -.18, 2.05), 'Ajuda a digerir as gorduras.')
    parte('delgado', 'intestino delgado', (.05, -.26, .9), 'Tira o alimento bom para o sangue.')
    parte('grosso', 'intestino grosso', (.74, -.2, 1.05), 'Tira a água e faz as fezes.')
    parte('anus', 'ânus', (0, -.18, .05), 'Por aqui saem as fezes.')


@figura('respiratorio', 'Os órgãos da respiração: o ar entra pelo nariz e chega aos pulmões.', fundo='#D8F3E4', elev=3, margem=.06, tam=(900, 1040))
def _():
    corpo()
    bola_(0, -.02, 3.68, .14, .14, .17, '#F4A582'); 
    for d in (1, -1): bola_(d * .07, -.15, 3.62, .04, .02, .03, '#7A2F2F')
    tubo([(-.14, .06, 3.34), (0, .04, 3.3), (.14, .06, 3.34)], .025, 'preto')
    for d in (1, -1):
        forma([(d * x, z) for x, z in ((.17, 2.38), (.45, 2.5), (.78, 2.2), (.92, 1.6), (.9, 1.12), (.55, 1.3), (.16, 1.22), (.12, 1.8))][::d], .24, '#FF9BB0', r=.11, y=0, rot=(90, 0, 0), suave=True, **M)
        tubo([(0, -.2, 1.98), (d * .26, -.2, 1.78), (d * .5, -.2, 1.62)], .065, '#4FA8E0', **M)
        for a, b in (((.26, 1.78), (.55, 1.95)), ((.4, 1.68), (.42, 1.45))): tubo([(d * a[0], -.2, a[1]), (d * b[0], -.2, b[1])], .035, '#4FA8E0', **M)
    tubo([(0, -.2, 3.0), (0, -.2, 1.98)], .11, '#8FD3F4', **M)
    for i in range(6): anel(0, -.2, 2.1 + i * .16, .11, .03, '#2E86C1') if False else toro(0, -.2, 2.1 + i * .16, .11, .028, '#2E86C1')
    tubo([(-.95, -.02, .72), (-.6, -.1, 1.02), (0, -.12, 1.14), (.6, -.1, 1.02), (.95, -.02, .72)], .09, '#B03A48', **M)
    seta3((1.55, -.3, 3.15), (.27, -.3, 3.62), 'azul', .06, curva=(.95, -.3, 3.2))
    parte('nariz', 'nariz', (-.08, -.17, 3.7), 'Limpa e aquece o ar que entra.')
    parte('traqueia', 'traqueia', (0, -.34, 2.62), 'Tubo que leva o ar aos pulmões.')
    parte('bronquios', 'brônquios', (.3, -.3, 1.75), 'Dois ramos da traqueia, um para cada pulmão.')
    parte('pulmoes', 'pulmões', (-.68, -.22, 1.75), 'Enchem-se de ar quando inspiras.')
    parte('diafragma', 'diafragma', (0, -.24, 1.13), 'Músculo que ajuda a respirar.')


@figura('circulatorio', 'O coração empurra o sangue: artérias a vermelho e veias a azul.', fundo='#FFE7D6', elev=3, margem=.06, tam=(900, 1040))
def _():
    corpo()
    boca('sorriso', .03, 3.45, .2)
    V, A = '#E53935', '#1E63D6'
    for d, c in ((1, V), (-1, A)):
        o = d * .12
        for P in ([(o, 2.0), (d * .2, 2.55), (d * .16, 3.0), (d * .34, 3.3)], [(d * .2, 2.4), (d * .7, 2.55), (d * 1.05, 2.25), (d * 1.18, 1.6), (d * 1.24, 1.05)], [(o, 1.9), (o, 1.35), (d * .3, .95), (d * .42, .55), (d * .46, .1)], [(o, 1.35), (d * .55, 1.3), (d * .7, 1.2)]):
            tubo([(x, -.06 if c == V else -.05, z) for x, z in P], .065, c, **M)
    coracao(.08, -.22, 2.02, .42, '#C62828')
    parte('coracao', 'coração', (.16, -.45, 2.02), 'Músculo que empurra o sangue.')
    parte('arterias', 'artérias', (1.12, -.14, 1.95), 'Levam o sangue do coração ao corpo.')
    parte('veias', 'veias', (-1.12, -.13, 1.95), 'Trazem o sangue de volta ao coração.')


@figura('coracao', 'Um coração com os vasos por onde entra e sai o sangue.', fundo='#DCE8FF', elev=8, margem=.1)
def _():
    V, A = '#E53935', '#1E63D6'
    forma([(a * 1.3, b * 1.3) for a, b in CORACAO], .8, '#D9364C', r=.36, y=.4, z=1.3, rot=(90, 0, 0), suave=True, rug=.3, coat=.5)
    tubo([(.05, .1, 1.9), (.1, .1, 2.65), (.45, .1, 3.05), (.95, .1, 2.85), (1.05, .1, 2.45)], .24, V, **M)
    tubo([(.45, .1, 3.05), (.5, .1, 3.5)], .12, V, **M)
    tubo([(-.7, .15, 1.9), (-.75, .15, 2.6), (-.72, .15, 3.45)], .23, A, **M)
    tubo([(-.6, .1, .7), (-1.15, .1, .45), (-1.3, .1, -.05)], .2, A, **M)
    bola_(-.55, -.05, 1.9, .16, .05, .26, 'rosac')
    parte('coracao', 'coração', (.1, -.45, 1.1), 'Bomba que empurra o sangue.')
    parte('arteria', 'artéria', (1.02, -.14, 2.75), 'Leva o sangue do coração para o corpo.')
    parte('veia', 'veia', (-.74, -.1, 2.95), 'Traz o sangue de volta ao coração.')


@figura('dentes', 'Uma boca a sorrir, com os dentes de cima e de baixo.', fundo='#D5F0FF', elev=2, margem=.08)
def _():
    def arco(rx, rz, z0, a0, a1, n=30): return [(rx * math.cos(math.radians(a0 + (a1 - a0) * i / n)), z0 + rz * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
    forma(arco(2.3, 1.85, 1.8, 0, 359, 60), .4, '#E86B7A', r=.18, y=.4, rot=(90, 0, 0))
    forma(arco(1.95, 1.5, 1.8, 0, 359, 60), .1, '#6E1423', r=.04, y=.16, rot=(90, 0, 0))
    bola_(0, .05, .85, 1.0, .12, .5, '#FF6F7D')
    B = '#FFFDF5'
    for s, z0 in ((1, 2.92), (-1, .68)):  # de cima e de baixo
        for d in (1, -1):
            def dente(x, pts, y=-.05, x_=0): forma([(a, b * s) for a, b in pts][::s], .26, B, r=.07, x=d * x, y=y, z=z0 - s * .0, rot=(90, 0, 0), rug=.2, coat=.6)
            for x, dz in ((.18, 0), (.52, -.03)): dente(x, [(-.16, .2), (.16, .2), (.155, -.4 - dz), (-.155, -.4 - dz)])
            with_z = -.05 * s
            dente(.87, [(-.16, .18), (.16, .18), (.15, -.2), (0, -.52), (-.15, -.2)])
            for x, q in ((1.24, .17), (1.6, .34)): 
                forma([(a, (b - q) * s) for a, b in [(-.17, .2), (.17, .2), (.17, -.3), (.09, -.38), (0, -.28), (-.09, -.38), (-.17, -.3)]][::s], .26, B, r=.07, x=d * x, y=-.05, z=z0, rot=(90, 0, 0), rug=.2, coat=.6)
    parte('incisivos', 'incisivos', (-.18, -.22, 2.65), 'Dentes da frente: cortam a comida.')
    parte('caninos', 'caninos', (.87, -.22, 2.55), 'Dentes pontiagudos: rasgam a comida.')
    parte('molares', 'molares', (-1.4, -.22, 2.45), 'Dentes largos: esmagam a comida.')
    parte('lingua', 'língua', (0, -.12, 1.05), 'Mistura a comida com a saliva.')


# ---------- plantas e animais ----------
def folha(x, y, z, ang, s=1, cor='#2E9E4F'):
    with grupo(x, y, z, (0, -ang, 0), s):
        forma([(0, 0), (.2, .2), (.5, .2), (.8, 0), (.5, -.2), (.2, -.2)], .07, cor, r=.03, z=0, rot=(70, 0, 0), suave=True, **M)


def florinha(x, y, z, s=1, cor='amarelo'):
    for i in range(5): a = i * 2 * math.pi / 5 + .3; disco(x + math.cos(a) * .15 * s, y, z + math.sin(a) * .15 * s, .11 * s, cor, .05, bis=.02)
    disco(x, y - .05, z, .09 * s, 'laranja', .06)


@figura('planta', 'Um tomateiro em terra cortada: raiz, caule, folhas, flor e fruto.', fundo='#CDEBFF', elev=5, margem=.07, tam=(900, 1000))
def _():
    caixa(0, .5, -1.9, 3.6, 1.0, 1.9, '#8C6140', r=.08, **M); caixa(0, .5, 0, 3.6, 1.0, .12, 'relva', r=.04, **M)
    for x, z, r in ((-1.4, -.4, .09), (1.35, -1.3, .13), (-1.1, -1.5, .1), (1.1, -.45, .07)): bola_(x, -.02, z, r * 1.3, .05, r, '#B98A5E')
    R = '#FFF0CF'
    tubo([(0, -.05, .05), (.02, -.06, -.7), (-.05, -.06, -1.55)], .09, R, raios=[1.2, .8, .2])
    for d, z, l in ((1, -.25, .9), (-1, -.3, 1.0), (1, -.75, .65), (-1, -.85, .6)): tubo([(0, -.05, z), (d * l * .5, -.06, z - .12), (d * l, -.06, z - .5)], .045, R, raios=[1.2, .8, .25])
    tubo([(0, 0, .05), (.05, 0, .8), (-.04, 0, 1.7), (.02, 0, 2.55)], .1, '#4CAF50', raios=[1.2, 1, .9, .7], **M)
    for p in ([(0, .7), (-.55, .95)], [(0, 1.5), (.6, 1.85)], [(0, 1.95), (-.6, 2.15)]): tubo([(p[0][0], 0, p[0][1]), (p[1][0], 0, p[1][1])], .045, '#4CAF50', **M)
    folha(-.5, 0, .93, 165, 1.15); folha(.55, 0, 1.82, 30, 1.0); folha(-.55, 0, 2.12, 150, .9); folha(0, 0, 2.5, 60, .7)
    tubo([(0, 0, 1.05), (.55, -.05, 1.25), (.8, -.1, 1.05)], .035, '#4CAF50')
    bola_(.82, -.15, .74, .33, .3, .3, '#E53935', rug=.25, coat=.6)
    for a in range(5): tubo([(.82, -.2, 1.02), (.82 + .2 * math.cos(a * 1.26), -.3, 1.02 + .07 * math.sin(a * 1.26))], .03, 'verdee')
    tubo([(0, 0, 2.3), (.5, -.05, 2.6)], .035, '#4CAF50'); florinha(.62, -.1, 2.68, 1.35)
    parte('raiz', 'raiz', (.02, -.16, -.9), 'Segura a planta e bebe água.')
    parte('caule', 'caule', (.03, -.11, .45), 'Leva a água até às folhas.')
    parte('folha', 'folha', (-.95, -.1, 1.05), 'Faz o alimento da planta.')
    parte('flor', 'flor', (.62, -.2, 2.68), 'Dá origem ao fruto.')
    parte('fruto', 'fruto', (.95, -.45, .72), 'Guarda as sementes.')


def semente(x, y, z, rot=0, s=1):
    with grupo(x, y, z, (0, rot, 0), s): bola_(0, 0, 0, .22, .13, .14, '#A8573A', rug=.3, coat=.5); tubo([(-.06, -.13, .02), (.06, -.13, .02)], .022, 'creme')


@figura('feijoeiro', 'Quatro momentos do feijoeiro: semente, raiz, caule e folhas.', fundo='#FFF0C9', elev=6, margem=.06, tam=(1040, 960))
def _():
    R = '#FFF8E8'; y = -.68
    for x, z in ((-1.35, 2.9), (1.35, 2.9), (-1.35, 0), (1.35, 0)):
        torno([(0, 0), (.6, 0), (.66, .08), (.7, 1.2), (.74, 1.24)], x, 0, z, mat('gelo', **VID), suave=False)
        cilindro(x, .05, z + .03, .6, .78, '#8C6140', r2=.63, **M); toro(x, 0, z + 1.23, .72, .025, 'azulc')
    semente(-1.35, y, 3.35, 20, 1.6)
    semente(1.35, y, 3.55, 70, 1.5); tubo([(1.4, y, 3.38), (1.46, y - .02, 3.22), (1.3, y - .02, 3.0)], .065, R)
    semente(-1.35, y, .65, 90, 1.4); tubo([(-1.35, y, .5), (-1.3, y, .28), (-1.4, y, .06)], .055, R)
    for d in (1, -1): tubo([(-1.33, y, .32), (-1.33 + d * .28, y, .15)], .035, R)
    tubo([(-1.35, y, .75), (-1.38, -.5, 1.15), (-1.42, -.2, 1.65), (-1.15, -.2, 1.95), (-1.0, -.2, 1.72)], .095, '#66BB6A')
    tubo([(1.35, -.55, .65), (1.35, -.55, .3), (1.22, y, .06)], .055, R)
    for d in (1, -1): tubo([(1.35, y, .45), (1.35 + d * .38, y, .2)], .038, R)
    tubo([(1.35, -.55, .65), (1.39, -.3, 1.1), (1.32, 0, 1.6), (1.35, 0, 2.25)], .085, '#43A047')
    for z, s in ((1.62, .95), (2.22, .8)): folha(1.35, 0, z, 20, s); folha(1.35, 0, z, 160, s)
    seta3((-.42, -.5, 3.55), (.42, -.5, 3.55), 'coral', .08); seta3((.75, -.6, 2.72), (-.75, -.6, 2.05), 'coral', .08); seta3((-.42, -.5, .65), (.42, -.5, .65), 'coral', .08)
    parte('semente', 'semente', (-1.35, -.9, 3.4), 'Recebe água, ar e calor.')
    parte('raiz', 'sai uma raiz', (1.42, -.75, 3.15), 'A casca abre e nasce a raiz.')
    parte('caule', 'o caule cresce', (-1.4, -.3, 1.55), 'O caule sobe para a luz.')
    parte('folhas', 'abrem-se as folhas', (1.0, -.1, 1.73), 'Agora a planta precisa de luz.')


def erva(x, y, z=0, s=1):
    random.seed(int(x * 10) + 40)
    with grupo(x, y, z, esc=s):
        for i in range(34):
            a, r = i * 2.4, .1 + .55 * (i / 34) ** .5; px, py = math.cos(a) * r, math.sin(a) * r * .6; h = random.uniform(.55, 1.05)
            tubo([(px, py, 0), (px * 1.15, py, h * .6), (px * 1.45, py, h)], .06, ('#3FA84A', '#7CCB5A', '#2E8B3D')[i % 3], raios=[1.2, .9, .15])


@figura('cadeia-alimentar', 'Uma cadeia alimentar: a erva é comida pelo coelho, o coelho pela raposa.', fundo='#BFDFFF', elev=10, margem=.07, tam=(1100, 620))
def _():
    erva(-2.8, 0, 0, 1.2)
    with grupo(0, 0, 0, esc=.95): av_coelho()
    with grupo(2.8, 0, 0, esc=1.1): av_raposa()
    for x in (-1.4, 1.35): seta3((x - .48, -.3, 1.25), (x + .5, -.3, 1.25), 'coral', .11)
    parte('erva', 'erva', (-2.8, -.5, .4), 'Produtor: faz o seu próprio alimento.')
    parte('coelho', 'coelho', (0, -.55, .35), 'Consumidor: come a erva.')
    parte('raposa', 'raposa', (2.8, -.65, .45), 'Consumidor: come o coelho.')
    parte('seta', '«é comido por»', (-1.4, -.42, 1.25), 'A seta vai da comida para quem come.')


def peixe(x, y, z, s=1, cor='laranja', triste=False):
    with grupo(x, y, z, esc=s):
        bola_(0, 0, 0, .6, .26, .4, cor, rug=.3, coat=.5)
        forma([(.45, 0), (.95, .36), (.85, 0), (.95, -.36)], .1, cor, r=.04, y=.05, rot=(90, 0, 0))
        forma([(-.1, .34), (.3, .62), (.35, .3)], .08, cor, r=.03, y=.04, rot=(90, 0, 0))
        with grupo(.08, -.27, -.08, (0, 25, 0)): bola_(.1, 0, 0, .2, .04, .12, mistura(cor, 'preto', .2))
        esfera(-.3, -.22, .09, .12, 'branco'); esfera(-.32, -.32, .09 - (.03 if triste else 0), .062, 'preto')
        tubo([(-.55, -.14, -.14 if triste else -.05), (-.44, -.2, -.07 if triste else -.13), (-.33, -.24, -.14 if triste else -.06)], .02, 'preto')


def pato(x, y, z, s=1, cor='amarelo'):
    with grupo(x, y, z, esc=s):
        bola_(.1, 0, .35, .55, .4, .34, cor); tubo([(.55, 0, .45), (.82, 0, .66)], .13, cor, raios=[1, .2])
        esfera(-.32, -.05, .86, .29, cor); bola_(-.66, -.08, .8, .18, .13, .07, 'laranja'); esfera(-.42, -.3, .94, .05, 'preto')
        bola_(.2, -.37, .38, .3, .08, .19, mistura(cor, 'laranja', .35))


def urso(x, y, z, s=1):
    with grupo(x, y, z, esc=s): bicho('#FDFDF8', '#E8F0FA', orelha='redonda', nariz='preto')


@figura('adaptados', 'Quatro seres vivos, cada um adaptado ao sítio onde vive.', fundo='#F4ECFF', elev=12, margem=.05, tam=(1040, 900))
def _():
    def base(x, z, cor): caixa(x, .1, z, 2.7, 1.3, .25, cor, r=.1, **M)
    # peixe na água
    base(-1.55, 2.3, 'areia'); caixa(-1.55, .5, 2.55, 2.6, .2, 1.65, 'agua', r=.1, rug=.2); peixe(-1.55, -.05, 3.35, 1.1)
    for x, z, r in ((-2.45, 3.75, .09), (-2.3, 4.0, .06)): esfera(x, 0, z, r, 'gelo')
    for x in (-2.6, -.5): tubo([(x, .1, 2.5), (x + .12, .1, 2.9), (x - .05, .1, 3.3)], .07, 'verde', raios=[1.2, .3])
    # pato no lago
    base(1.55, 2.3, '#4FB7E8'); pato(1.6, -.1, 2.6, 1.15)
    with grupo(1.35, -.62, 2.56, (0, 0, 0)):
        forma([(0, .1), (-.34, -.26), (-.14, -.2), (0, -.34), (.14, -.2), (.34, -.26)], .07, 'laranja', r=.02, z=.04)
    for r in (.75, 1.0): toro(1.7, .1, 2.56, r, .018, 'gelo', esc=(1.1, .5, 1))
    # cato no deserto
    base(-1.55, -.25, '#F2C46D'); cilindro(-1.55, 0, 0, .3, 1.55, '#2E9E4F', bis=.28, **M)
    for d, z in ((1, .65), (-1, .45)): tubo([(-1.55, 0, z), (-1.55 + d * .55, 0, z + .02), (-1.55 + d * .58, 0, z + .65)], .17, '#2E9E4F', **M)
    for i in range(14): a = i * 2.4; tubo([(-1.55 + .29 * math.sin(i), -.28, .2 + i * .09), (-1.55 + .38 * math.sin(i), -.36, .22 + i * .09)], .012, 'creme')
    florinha(-1.55, -.1, 1.62, .8, 'rosa')
    disco(-2.6, .7, 1.55, .26, 'amarelo', emis=1)
    # urso-polar no gelo
    base(1.55, -.25, '#DDF4FF'); urso(1.55, 0, 0, 1.05)
    for x, z, s in ((.55, 0, .3), (2.55, 0, .42)): cone(x, .4, z, s, s * 1.8, '#B9E6FF', n=6)
    parte('peixe', 'peixe', (-1.4, -.33, 3.3), 'Respira com guelras e nada com barbatanas.')
    parte('pato', 'pato', (1.85, -.6, 3.1), 'Tem membranas entre os dedos para nadar.')
    parte('cato', 'cato', (-1.55, -.32, .95), 'Guarda água no caule.')
    parte('urso', 'urso-polar', (1.55, -.65, .5), 'Pelo e gordura protegem-no do frio.')


def galinha(x, y, z, s=1):
    with grupo(x, y, z, esc=s):
        for d in (-.18, .22): tubo([(d, -.1, .35), (d, -.12, .03)], .045, 'laranja'); tubo([(d - .18, -.2, .03), (d, -.1, .04), (d + .12, -.25, .03)], .035, 'laranja')
        bola_(.05, 0, .7, .62, .45, .48, '#FDFAF2'); esfera(-.42, -.05, 1.3, .32, '#FDFAF2')
        for i in range(3): bola_(.5 + i * .08, .02, .95 + i * .14, .32, .08, .12, '#F1E6D0', rot=(0, -35 - i * 14, 0))
        for i, (a, b) in enumerate(((0, .66), (.2, .62), (.38, .7), (.12, .48), (.3, .5))): bola_(a, -.45, b, .17, .06, .09, '#EBDDC0', rot=(0, 25, 0))
        for i in range(3): esfera(-.52 + i * .12, -.05, 1.62 + (.04 if i == 1 else 0), .09, 'coral')
        cone(-.72, -.08, 1.27, .1, .24, 'laranja', rot=(0, -90, 0)); bola_(-.66, -.1, 1.1, .07, .05, .12, 'coral'); esfera(-.52, -.33, 1.37, .055, 'preto')


def ovelha(x, y, z, s=1):
    with grupo(x, y, z, esc=s):
        for a, b in ((-.35, -.2), (.4, -.2), (-.2, .2), (.55, .2)): cilindro(a, b, 0, .09, .5, '#4A4A55', bis=.04)
        for i in range(46):
            a, h = i * 2.399, 1 - 2 * (i + .5) / 46; q = math.sqrt(1 - h * h); esfera(.1 + .55 * q * math.cos(a), .34 * q * math.sin(a), .82 + .34 * h, .2, '#FFF7E8', rug=.9, coat=0, n=20)
        bola_(.1, 0, .82, .6, .38, .4, '#FFF7E8', rug=.9, coat=0)
        bola_(-.66, -.2, 1.05, .25, .24, .31, '#5A5560')
        for d in (1, -1): bola_(-.66 + d * .29, -.16, 1.15, .16, .06, .08, '#5A5560', rot=(0, d * 25, 0)); esfera(-.66 + d * .09, -.43, 1.12, .055, 'branco'); esfera(-.66 + d * .09, -.48, 1.12, .03, 'preto')
        for i in range(3): esfera(-.78 + i * .13, -.2, 1.36, .13, '#FFF7E8', rug=.9)


def ra(x, y, z, s=1):
    with grupo(x, y, z, esc=s):
        V = '#4CBB4C'; g = dict(rug=.12, coat=.9, sss=0)
        bola_(0, 0, .42, .5, .4, .36, V, **g); bola_(0, -.26, .34, .34, .16, .24, '#D7F5A8', **g)
        for d in (1, -1):
            bola_(d * .48, .05, .22, .3, .3, .2, V, **g); tubo([(d * .28, -.3, .36), (d * .36, -.46, .05)], .08, V, **g)
            for q in (-.12, 0, .12): tubo([(d * .36, -.46, .05), (d * .36 + q, -.64, .03)], .035, V, **g); tubo([(d * .5, -.1, .06), (d * .72 + q, -.34, .03)], .04, V, **g)
            esfera(d * .24, -.18, .78, .17, V, **g); esfera(d * .24, -.32, .8, .1, 'branco'); esfera(d * .24, -.41, .8, .055, 'preto')
        tubo([(-.24, -.37, .53), (0, -.44, .46), (.24, -.37, .53)], .022, 'preto')


def peixe_escamas(x, y, z, s=1):
    peixe(x, y, z, s, '#3D9BE9')
    with grupo(x, y, z, esc=s):
        for i, n in enumerate((3, 4, 3, 2)):
            for j in range(n):
                a, b = -.02 + i * .14, (j - (n - 1) / 2) * .15; yy = -.26 * math.sqrt(max(.05, 1 - (a / .6) ** 2 - (b / .4) ** 2))
                tubo([(a - .04, yy, b + .07), (a + .05, yy - .02, b), (a - .04, yy, b - .07)], .016, '#BFE3FF')


@figura('revestimentos', 'Quatro animais com revestimentos diferentes: penas, pelo, escamas e pele nua.', fundo='#FFF0C9', elev=10, margem=.06, tam=(1040, 860))
def _():
    for x, z, c in ((-1.5, 2.15, 'relva'), (1.5, 2.15, 'relva'), (-1.5, 0, 'agua'), (1.5, 0, 'relva')): caixa(x, .1, z - .2, 2.6, 1.2, .2, c, r=.09, **M)
    galinha(-1.4, 0, 2.15, 1.05); ovelha(1.45, 0, 2.15, 1.05); peixe_escamas(-1.6, -.1, .72, 1.45); ra(1.5, 0, 0, 1.35)
    parte('penas', 'penas', (-1.2, -.55, 2.82), 'A galinha tem o corpo coberto de penas.')
    parte('pelo', 'pelo', (1.75, -.52, 2.95), 'A ovelha tem pelo: chama-se lã.')
    parte('escamas', 'escamas', (-1.4, -.52, .72), 'O peixe tem o corpo coberto de escamas.')
    parte('pele-nua', 'pele nua', (1.82, -.56, .55), 'A rã tem a pele lisa e húmida.')


# ---------- materiais e objetos ----------
def colher(x=0, y=0, z=0, s=1):
    with grupo(x, y, z, (0, 18, 0), s):
        caixa(0, 0, 0, .18, .14, 1.15, '#C98B52', r=.07, **M); bola_(0, 0, 1.36, .28, .11, .36, '#C98B52', **M); bola_(0, -.09, 1.38, .19, .04, .26, '#8A5A32')


def copo(x=0, y=0, z=0, s=1):
    with grupo(x, y, z, esc=s):
        torno([(0, 0), (.33, 0), (.37, .04), (.46, 1.05), (.49, 1.08)], cor=mat('#9FD8FF', alfa=.22, rug=.03, coat=0, sss=0), suave=False)
        for r, h in ((.47, 1.07), (.36, .05)): toro(0, 0, h, r, .028, '#7FC4F0')
        tubo([(-.27, -.29, .2), (-.33, -.32, .9)], .025, 'branco', emis=1)


def tacho(x=0, y=0, z=0, s=1):
    k = dict(metal=.85, rug=.22, sss=0)
    with grupo(x, y, z, esc=s):
        cilindro(0, 0, 0, .62, .6, '#C3CDDA', bis=.07, **k); toro(0, 0, .6, .6, .035, '#E4EAF2', **k); cilindro(0, 0, .6, .6, .07, '#AEB9C9', **k); esfera(0, 0, .72, .11, 'preto')
        for d in (1, -1): tubo([(d * .58, 0, .46), (d * .88, 0, .46), (d * .88, 0, .3), (d * .6, 0, .3)], .06, 'preto')


def brinquedo(x=0, y=0, z=0, s=1):
    """Camião de plástico."""
    k = dict(rug=.2, coat=.8, sss=0)
    with grupo(x, y, z, esc=s):
        caixa(.2, 0, .24, .85, .55, .48, 'amarelo', r=.09, **k); caixa(-.43, 0, .24, .42, .55, .72, 'coral', r=.14, **k); caixa(-.47, -.27, .62, .24, .04, .22, 'azulc', r=.02)
        for a in (-.42, .42): disco(a, -.28, .24, .22, 'azule', .16, bis=.05); disco(a, -.44, .24, .09, 'branco', .04)


def camisola(x=0, y=0, z=0, s=1, cor='violeta'):
    with grupo(x, y, z, esc=s):
        forma([(-.45, 0), (.45, 0), (.45, .72), (.68, .52), (.92, .72), (.52, 1.18), (.2, 1.25), (0, 1.12), (-.2, 1.25), (-.52, 1.18), (-.92, .72), (-.68, .52), (-.45, .72)], .24, cor, r=.09, rot=(90, 0, 0), rug=.95, coat=0)
        for h in (.12, .22): tubo([(-.38, -.25, h), (.38, -.25, h)], .025, 'violetac', rug=.95)
        for a in (-.22, .0, .22):
            for h in (.45, .66): tubo([(a - .07, -.25, h + .06), (a, -.26, h - .04), (a + .07, -.25, h + .06)], .02, 'violetac', rug=.95)


@figura('materiais', 'Seis objetos feitos de materiais diferentes.', fundo='#DCE8FF', elev=13, margem=.06, tam=(1040, 820))
def _():
    for h in (0, 1.85): caixa(0, .15, h - .14, 5.2, 1.1, .14, '#F0C48A', r=.04, **M)
    colher(-1.95, 0, 1.85, .95); copo(0, 0, 1.85, 1.15); tacho(1.75, 0, 1.85, .92)
    brinquedo(-1.75, 0, 0, 1.05); camisola(0, 0, 0, 1.05); livro(1.75, -.05, .55, .72, 'verde', rot=(62, 0, 0))
    parte('madeira', 'madeira', (-1.78, -.16, 2.45), 'A colher: é dura e opaca.')
    parte('vidro', 'vidro', (.2, -.45, 2.4), 'O copo: é transparente.')
    parte('metal', 'metal', (1.75, -.6, 2.15), 'O tacho: aguenta o calor.')
    parte('plastico', 'plástico', (-1.55, -.32, .65), 'O camião: é leve e colorido.')
    parte('la', 'lã', (0, -.3, .6), 'A camisola: aquece o corpo.')
    parte('papel', 'papel', (2.05, -.2, .62), 'O livro: as folhas são de papel.')


@figura('agua-estados', 'A água nos três estados: gelo, água líquida e vapor num frasco fechado.', fundo='#CDEBFF', elev=7, margem=.07, tam=(1040, 900))
def _():
    g = mat('#CFF3FF', alfa=.6, rug=.05, coat=1, sss=0)
    for x, y, z, r in ((-2.35, 0, 0, 12), (-1.7, -.1, 0, -15), (-2.05, -.02, .62, 5)): caixa(x, y, z, .62, .6, .6, '#BDEBFF', r=.1, rot=(0, 0, r), rug=.08, coat=1)
    torno([(0, 0), (.5, 0), (.55, .05), (.66, 1.3), (.69, 1.33)], 2.0, 0, 0, mat('gelo', **VID), suave=False); torno([(0, .04), (.5, .04), (.6, .85), (0, .86)], 2.0, 0, 0, '#2FA8E8', suave=False, rug=.1, coat=.8); toro(2.0, 0, 1.32, .68, .025, 'azulc')
    # frasco fechado com poucas bolinhas, muito afastadas: o vapor não se vê
    torno([(0, 0), (.85, 0), (.95, .1), (.95, 1.4), (.85, 1.52), (.6, 1.6)], -.1, 0, 2.7, mat('gelo', **VID), suave=False)
    for r, h in ((.94, 2.8), (.94, 4.1)): toro(-.1, 0, h, r, .02, '#4FA8E0')
    cilindro(-.1, 0, 4.28, .64, .2, 'cinzae', bis=.05)
    bolinha = mat('#5CC8FF', alfa=.75, rug=.1, coat=1, sss=0, emis=.25)
    for x, z in ((-.7, 3.05), (.05, 2.92), (.55, 3.25), (-.3, 3.45), (-.75, 3.9), (.12, 3.85), (.6, 3.82), (-.25, 4.14), (.2, 3.4)): esfera(x, -.1 if (x, z) == (-.3, 3.45) else .1, z, .1, bolinha)
    V, F = 'coral', 'azul'
    seta3((-1.15, -.3, .72), (1.05, -.3, .72), V, .085, curva=(-.05, -.3, 1.05))     # fusão
    seta3((1.05, -.3, .18), (-1.15, -.3, .18), F, .085, curva=(-.05, -.3, -.15))     # solidificação
    seta3((2.55, -.2, 1.65), (1.15, -.2, 3.65), V, .085, curva=(2.35, -.2, 3.0))     # evaporação
    seta3((.75, -.2, 2.95), (1.5, -.2, 1.65), F, .085, curva=(.95, -.2, 2.2))        # condensação
    parte('gelo', 'gelo', (-2.05, -.35, .9), 'Água no estado sólido.')
    parte('agua', 'água líquida', (2.0, -.62, .45), 'Toma a forma do copo.')
    parte('vapor', 'vapor de água', (-.31, -1.02, 3.55), 'É invisível. As bolinhas só o representam.')
    parte('fusao', 'fusão', (-.05, -.38, .9), 'Com calor, o gelo derrete.')
    parte('solidificacao', 'solidificação', (-.05, -.38, .01), 'Com frio, a água vira gelo.')
    parte('evaporacao', 'evaporação', (2.25, -.28, 2.9), 'Com calor, a água passa a vapor.')
    parte('condensacao', 'condensação', (.98, -.28, 2.3), 'Com frio, o vapor faz gotas.')


# ---------- antes e hoje ----------
def pernas(cor, x, y, l=.42):
    for d in (-.13, .13): tubo([(x + d, y, l), (x + d, y, .04)], .085, cor)


def pessoa(x, y, cor, cabelo, longo, cesto=False, tele=False, pele='pele1'):
    pernas('#4A4A60', x, y)
    boneco(x, y, .36, .9, cor, pele, cabelo, longo)
    if cesto:
        with grupo(x - .5, y - .15, .45):
            torno([(0, 0), (.22, 0), (.3, .26), (.32, .3)], cor='#C98B52', suave=False, rug=.9); tubo([(-.28, 0, .28), (0, 0, .55), (.28, 0, .28)], .03, '#8A5A32')
            for a in (-.12, .1): esfera(a, -.05, .33, .12, 'coral' if a < 0 else 'verde')
        tubo([(x - .2, y - .1, 1.0), (x - .45, y - .15, .98)], .06, cor)
    if tele:
        tubo([(x + .2, y - .1, .95), (x + .42, y - .3, .9), (x + .28, y - .42, 1.12)], .065, cor)
        caixa(x + .26, y - .48, 1.04, .22, .06, .38, 'preto', r=.03); caixa(x + .26, y - .515, 1.08, .17, .02, .28, 'turqc', r=.005, emis=.8)


def roda(x, y, z, r, cor='madeirae'):
    anel(x, y, z, r, .055, cor)
    for i in range(6): a = i * math.pi / 6; tubo([(x - r * math.cos(a), y, z - r * math.sin(a)), (x + r * math.cos(a), y, z + r * math.sin(a))], .028, cor, suave=False)
    disco(x, y - .03, z, .09, 'cinzae')


def carroca(x=0, y=0, z=0, s=1):
    with grupo(x, y, z, esc=s):
        g = '#9C948C'
        for a, b in ((-1.15, -.12), (-.98, .18), (-.6, -.12), (-.43, .18)): tubo([(a, b, .65), (a, b, .04)], .07, g); cilindro(a, b, 0, .085, .09, 'preto')
        bola_(-.78, 0, .75, .52, .28, .3, g); tubo([(-1.15, 0, .85), (-1.4, 0, 1.25)], .17, g); bola_(-1.52, -.02, 1.3, .3, .18, .18, g, rot=(0, -28, 0)); bola_(-1.74, -.05, 1.18, .14, .15, .13, '#E8E2DA')
        for d in (-.07, .13): bola_(-1.34 + d, d * .5, 1.72, .065, .05, .27, g, rot=(0, 18 + d * 60, 0))
        esfera(-1.55, -.18, 1.38, .042, 'preto'); tubo([(-.3, 0, .8), (-.2, 0, .9)], .05, g, raios=[1, .4])
        for b in (-.3, .3): tubo([(-.55, b, .72), (.3, b, .68)], .035, 'madeirae', suave=False)
        caixa(.85, 0, .55, 1.25, .72, .12, 'madeira', r=.03)
        for b in (-.33, .33): caixa(.85, b, .66, 1.25, .09, .3, '#B87A42', r=.02)
        caixa(1.45, 0, .66, .09, .72, .3, '#B87A42', r=.02)
        for a, b in ((.6, 0), (1.05, .05), (.85, -.05)): esfera(a, b, .95, .26, '#E8D29A', rug=.95)
        for b in (-.45, .45): roda(.95, b, .48, .42)


def automovel(x=0, y=0, z=0, s=1, cor='coral'):
    with grupo(x, y, z, esc=s):
        caixa(0, 0, .28, 2.3, .9, .48, cor, r=.2, rug=.2, coat=.8); caixa(.1, 0, .68, 1.35, .82, .55, cor, r=.26, rug=.2, coat=.8)
        for a, l in ((-.22, .48), (.4, .5)): caixa(a, -.42, .78, l, .04, .32, 'gelo', r=.07, rug=.05)
        for a in (-.7, .72): disco(a, -.36, .3, .3, 'preto', .2, bis=.08); disco(a, -.57, .3, .13, 'cinza', .05, metal=.7)
        bola_(-1.14, -.25, .56, .06, .14, .09, 'amareloc', emis=1); bola_(1.14, -.25, .56, .05, .12, .09, 'laranja')


def igreja(x, y):
    with grupo(x, y, 0):
        caixa(.25, .1, 0, 1.45, .8, 1.3, '#FFF6E4', r=.04)
        with grupo(.25, .55, 1.28, (90, 0, 0)): forma([(-.86, 0), (.86, 0), (0, .66)], .92, 'tijolo', r=.04)
        caixa(-.75, -.1, 0, .66, .66, 2.3, '#FFF6E4', r=.04); cone(-.75, -.1, 2.28, .52, .85, 'tijolo', n=4, rot=(0, 0, 45))
        tubo([(-.75, -.1, 3.1), (-.75, -.1, 3.45)], .035, 'cinzae'); tubo([(-.89, -.1, 3.33), (-.61, -.1, 3.33)], .035, 'cinzae', suave=False)
        disco(-.75, -.43, 1.8, .2, 'azule'); caixa(-.75, -.44, 1.2, .2, .04, .36, 'azule', r=.09)
        caixa(.35, -.31, 0, .46, .06, .75, '#8A5A32', r=.2); disco(.35, -.3, 1.02, .17, 'azulc')


def praca(antiga):
    # chão
    if antiga:
        caixa(0, 0, -.3, 9.4, 4.6, .28, '#A89A86', r=.03, **M); random.seed(7)
        for i in range(19):
            for j in range(9):
                x, y = -4.45 + i * .49 + (j % 2) * .2, -2.05 + j * .5
                if x < 4.55: bola_(x, y, -.04, .2, .2, .07, mistura('#CBBDA6', '#8E8272', random.random()), rug=.9, n=16)
    else:
        caixa(0, 0, -.3, 9.4, 4.6, .3, '#59616F', r=.03, **M)
        for i in range(6): caixa(.6, -2.0 + i * .5, .0, 1.25, .28, .012, 'branco', r=.004)
        caixa(0, 1.2, .0, 9.4, 2.0, .04, '#D9D2C5', r=.01)
    # iguais nas duas: monte, igreja e árvore (maior hoje)
    for x, y, R, h, c in ((-1.7, 2.12, 2.9, 3.35, '#86C46A'), (2.2, 2.2, 2.4, 2.2, '#9BD07E')): torno([(R, 0), (R * .82, h * .42), (R * .5, h * .8), (R * .22, h * .97), (0, h)], x, y, -.02, c, esc=(1, .09, 1), **M)
    igreja(.25, 1.45)
    arvore(1.85, .65, 1.75 if antiga else 2.5, 0, 'bola', '#2F8A45')
    # loja
    with grupo(-3.25, 1.0, 0):
        cor = '#F2B84B' if antiga else '#F4F7FB'; caixa(0, 0, 0, 2.0, .9, 2.0, cor, r=.06)
        with grupo(0, .5, 1.96, (90, 0, 0)): forma([(-1.12, 0), (1.12, 0), (.85, .5), (-.85, .5)] if antiga else [(-1.05, 0), (1.05, 0), (1.05, .14), (-1.05, .14)], 1.0, 'tijolo' if antiga else 'cinzae', r=.04)
        caixa(.55, -.46, 0, .5, .06, 1.05, 'madeirae' if antiga else '#9FD8FF', r=.03, rug=.2); caixa(-.35, -.46, .35, 1.0, .06, .75, '#BFE6FF', r=.04, rug=.1)
        if antiga:
            for i in range(8): caixa(-.87 + i * .25, -.66, 1.22, .25, .5, .09, 'coral' if i % 2 == 0 else 'branco', r=.02, rot=(14, 0, 0))
            for a, c in ((-.7, 'coral'), (-.15, 'laranja')):
                caixa(a, -.82, 0, .48, .42, .34, 'madeira', r=.03)
                for i in range(6): esfera(a - .13 + .13 * (i % 3), -.9 + .16 * (i // 3), .4, .085, c)
        else:
            for l, a in ((.66, .22), (.22, .66)): caixa(0, -.55, 1.62 - a / 2, l, .12, a, '#19A85B', r=.04, emis=.5)
    # candeeiro
    if antiga:
        cilindro(-1.45, -.3, 0, .2, .18, '#2F3B45'); cilindro(-1.45, -.3, 0, .075, 1.85, '#2F3B45')
        caixa(-1.45, -.3, 1.85, .36, .36, .42, '#FFD873', r=.04, emis=1.2); cone(-1.45, -.3, 2.27, .34, .28, '#2F3B45', n=4, rot=(0, 0, 45)); esfera(-1.45, -.3, 2.56, .06, '#2F3B45')
    else:
        tubo([(-1.45, -.3, 0), (-1.45, -.3, 2.4), (-1.3, -.3, 2.72), (-.85, -.3, 2.75)], .065, '#AEB9C9', metal=.6); caixa(-.75, -.3, 2.66, .46, .26, .14, 'cinzae', r=.06); caixa(-.75, -.3, 2.62, .34, .2, .05, 'amareloc', r=.01, emis=2)
    # transporte
    if antiga: carroca(2.75, -.85, 0, 1.0)
    else:
        automovel(2.75, -.85, 0, 1.08)
        cilindro(1.52, -.2, 0, .055, 1.6, 'cinzae'); caixa(1.52, -.2, 1.5, .34, .28, .86, 'preto', r=.09)
        for i, c in enumerate(('coral', 'amarelo', '#3BE37A')): disco(1.52, -.33, 2.18 - i * .25, .095, c, .05, emis=1.6 if i == 2 else .15)
    # pessoa
    if antiga: pessoa(-.95, -1.25, '#8C5A7A', '#3A2A20', True, cesto=True)
    else: pessoa(-.95, -1.25, 'turq', '#3A2A20', True, tele=True)
    P = (('loja', 'mercearia' if antiga else 'farmácia', (-3.25, .2, 1.0), 'Vendia comida e outras coisas.' if antiga else 'Vende medicamentos.'),
         ('luz', 'candeeiro a gás' if antiga else 'candeeiro elétrico', (-1.45, -.52, 2.05) if antiga else (-.75, -.45, 2.72), 'Alguém o acendia à noite.' if antiga else 'Acende-se sozinho com eletricidade.'),
         ('transporte', 'carroça' if antiga else 'automóvel', (3.45, -1.35, .9) if antiga else (2.75, -1.45, .7), 'Um burro puxava a carroça.' if antiga else 'Tem motor e leva pessoas.'),
         ('pessoa', 'pessoa com cesto' if antiga else 'pessoa ao telemóvel', (-.95, -1.6, 1.0), 'Levava as compras num cesto.' if antiga else 'Fala com quem está longe.'),
         ('chao', 'chão de pedra' if antiga else 'passadeira', (.55, -1.7, .08), 'A rua era de pedras.' if antiga else 'Por aqui se atravessa a rua.'),
         ('igreja', 'igreja', (.55, 1.0, 1.35), 'Ficou igual: é uma semelhança.'),
         ('arvore', 'árvore', (1.85, .1, 1.4) if antiga else (1.95, -.15, 2.1), 'É a mesma: cresceu com o tempo.'),
         ('monte', 'monte', (-2.0, 1.8, 2.85), 'Ficou igual: é uma semelhança.'))
    for p in P: parte(*p)


@figura('praca-antiga', 'A praça há cerca de 70 anos.', fundo='#CDEBFF', elev=16, margem=.03, tam=(1100, 800))
def _(): praca(True)


@figura('praca-hoje', 'A mesma praça nos dias de hoje.', fundo='#CDEBFF', elev=16, margem=.03, tam=(1100, 800))
def _(): praca(False)


def candeeiro_petroleo(x=0, y=0, z=0, s=1):
    k = dict(metal=.75, rug=.3, sss=0)
    with grupo(x, y, z, esc=s):
        torno([(0, 0), (.4, 0), (.38, .08), (.14, .18), (.34, .34), (.36, .5), (.18, .66), (.16, .74)], cor='#D9A23B', **k)
        torno([(.15, .74), (.27, .95), (.25, 1.1), (.13, 1.35), (.14, 1.55)], cor=mat('#BFE6FF', alfa=.2, rug=.03, coat=0, sss=0))
        toro(0, 0, 1.55, .14, .02, 'azulc'); toro(0, 0, .75, .17, .04, '#D9A23B', **k)
        bola_(0, 0, .95, .085, .085, .19, 'laranja', emis=3); bola_(0, -.04, .9, .05, .05, .1, 'amareloc', emis=4)
        tubo([(.3, 0, .42), (.55, 0, .55), (.5, 0, .8), (.22, 0, .7)], .045, '#D9A23B', **k)


def ferro_carvao(x=0, y=0, z=0, s=1):
    k = dict(metal=.7, rug=.35, sss=0)
    with grupo(x, y, z, esc=s):
        P = [(-.75, 0), (-.25, .34), (.55, .34), (.55, -.34), (-.25, -.34)]
        forma(P, .12, '#2F3742', r=.03, z=0, **k); forma(P, .42, '#4A5566', r=.05, z=.11, **k)
        for i in range(4): disco(-.18 + i * .2, -.34, .3, .05, 'laranja', .03, emis=2)
        forma(P, .09, '#2F3742', r=.03, z=.52, **k)
        tubo([(-.3, 0, .58), (-.3, 0, .88), (.05, 0, .94), (.4, 0, .88), (.4, 0, .58)], .045, '#2F3742', **k); tubo([(-.16, 0, .93), (.28, 0, .93)], .09, '#B5743C')
        cilindro(-.48, 0, .55, .09, .3, '#2F3742', **k)


def telefone_disco(x=0, y=0, z=0, s=1, cor='#C0392B'):
    k = dict(rug=.2, coat=.8, sss=0)
    with grupo(x, y, z, esc=s):
        forma([(-.62, 0), (.62, 0), (.42, .55), (-.42, .55)], .7, cor, r=.1, y=.35, rot=(90, 0, 0), **k)
        with grupo(0, -.4, .28, (-12, 0, 0)):
            disco(0, 0, 0, .27, 'branco', .08)
            for i in range(9): a = math.radians(70 + i * 33); disco(.175 * math.cos(a), -.085, .175 * math.sin(a), .045, 'tinta', .03)
            disco(0, -.085, 0, .07, 'cinza', .04, metal=.7)
        for d in (-.3, .3): caixa(d, 0, .5, .14, .22, .22, cor, r=.05, **k)
        tubo([(-.55, 0, .72), (-.4, 0, .86), (.4, 0, .86), (.55, 0, .72)], .1, cor, **k)
        for d in (-1, 1): bola_(d * .58, 0, .72, .19, .2, .15, cor, **k)
        tubo([(-.66, 0, .66), (-.82, -.1, .4), (-.66, -.2, .12), (-.55, -.1, .1)], .025, 'preto')


def cantaro(x=0, y=0, z=0, s=1):
    with grupo(x, y, z, esc=s):
        torno([(0, 0), (.24, 0), (.3, .05), (.46, .38), (.44, .66), (.26, .9), (.16, .98), (.15, 1.14), (.22, 1.24), (.17, 1.25), (0, 1.2)], cor='#C8682F', rug=.75, coat=.05)
        for d in (1, -1): tubo([(d * .15, 0, 1.12), (d * .42, 0, 1.08), (d * .4, 0, .76)], .055, '#C8682F', rug=.75)
        for h, r in ((.4, .462), (.62, .448)): toro(0, 0, h, r, .02, '#F4D7A8')


def foice(x=0, y=0, z=0, s=1):
    with grupo(x, y, z, esc=s):
        caixa(0, 0, 0, .17, .15, .5, '#B5743C', r=.07); toro(0, 0, .5, .09, .025, 'cinzae')
        P = [(.0, .5), (.04, .75)] + [(-.02 + .5 * math.cos(math.radians(a)), 1.1 + .48 * math.sin(math.radians(a))) for a in (-30, 0, 30, 60, 90, 120, 150)]
        tubo([(a, 0, b) for a, b in P], .075, '#B8C2D0', raios=[.6, .8, 1.2, 1.3, 1.25, 1.1, .9, .6, .15], metal=.85, rug=.25)


def enxada(x=0, y=0, z=0, s=1):
    with grupo(x, y, z, esc=s):
        tubo([(.25, 0, 0), (-.1, 0, 1.75)], .065, '#C98B52', suave=False)
        with grupo(-.1, 0, 1.75, (0, -11, 0)):
            caixa(0, 0, -.1, .22, .2, .2, '#4A5566', r=.05, metal=.6)
            forma([(-.08, .06), (-.55, .02), (-.62, -.5), (-.34, -.52), (-.08, -.12)], .12, '#8894A8', r=.03, rot=(90, 0, 0), metal=.75, rug=.3)


@figura('objetos-antigos', 'Seis objetos antigos arrumados em duas prateleiras.', fundo='#FFF0C9', elev=11, margem=.05, tam=(1040, 900))
def _():
    for h in (0, 2.25): caixa(0, .15, h - .16, 5.6, 1.15, .16, '#B87A42', r=.04, **M)
    candeeiro_petroleo(-1.95, 0, 2.25, 1.1); ferro_carvao(.05, -.05, 2.25, 1.1); telefone_disco(1.9, 0, 2.25, 1.05)
    cantaro(-1.95, 0, 0, 1.3); foice(.05, -.1, 0, 1.15); enxada(2.2, .1, 0, 1.0)
    parte('candeeiro', 'candeeiro a petróleo', (-1.95, -.32, 2.75), 'Dava luz quando não havia eletricidade.')
    parte('ferro', 'ferro a carvão', (.1, -.5, 2.55), 'Passava a roupa com brasas lá dentro.')
    parte('telefone', 'telefone de disco', (1.9, -.55, 2.55), 'Rodava-se o disco para ligar.')
    parte('cantaro', 'cântaro', (-1.95, -.6, .65), 'Levava água da fonte para casa.')
    parte('foice', 'foice', (.3, -.2, 1.72), 'Cortava o trigo e a erva.')
    parte('enxada', 'enxada', (1.75, -.05, 1.3), 'Cavava a terra.')


def castelo(x=0, y=0, z=0, s=1):
    c = '#C9C3B5'
    with grupo(x, y, z, esc=s):
        caixa(0, .1, 0, 1.4, .6, .9, c, r=.04, **M)
        for i in range(5): caixa(-.56 + i * .28, -.12, .9, .16, .16, .2, c, r=.02)
        for d in (-.8, .8):
            cilindro(d, 0, 0, .34, 1.4, '#D8D2C4', **M)
            for i in range(6): a = i * math.pi / 3; caixa(d + .27 * math.cos(a), .27 * math.sin(a), 1.4, .15, .15, .2, c, r=.02)
            caixa(d, -.34, .8, .1, .04, .26, 'tinta', r=.04)
        caixa(0, -.22, 0, .42, .06, .55, '#8A5A32', r=.19)


def anfora(x=0, y=0, z=0, s=1):
    with grupo(x, y, z, esc=s):
        torno([(0, 0), (.09, 0), (.16, .2), (.4, .65), (.36, .95), (.14, 1.2), (.12, 1.45), (.2, 1.55), (0, 1.5)], cor='#D2793F', rug=.75, coat=.05)
        cilindro(0, 0, 0, .2, .12, '#8A5A32')
        for d in (1, -1): tubo([(d * .12, 0, 1.45), (d * .38, 0, 1.36), (d * .34, 0, .98)], .05, '#D2793F', rug=.75)
        for h, r in ((.68, .41), (.92, .37)): toro(0, 0, h, r, .025, '#3A2A20')


@figura('pistas-passado', 'Pistas do passado: um castelo, uma fotografia, uma carta, uma ânfora e uma avó a contar.', fundo='#E9DDFB', elev=13, margem=.05, tam=(1100, 800))
def _():
    castelo(-.3, 1.0, 0, 1.45)
    # fotografia antiga
    with grupo(-2.4, -.1, .0, (-8, 0, 8)):
        caixa(0, 0, 0, 1.35, .1, 1.5, '#FFF8E8', r=.03); caixa(0, -.06, .28, 1.1, .02, 1.05, '#C9A57C', r=.004)
        for a, h, r in ((-.25, .92, .15), (.25, .82, .13)): disco(a, -.08, h, r, '#6B4A2F', .02); forma([(-r * 1.6, 0), (r * 1.6, 0), (r, r * 2.2), (-r, r * 2.2)], .02, '#6B4A2F', r=.005, x=a, y=-.08, z=.3, rot=(90, 0, 0))
    anfora(1.95, -.1, 0, 1.05)
    # carta
    with grupo(-.75, -1.05, .03, (0, 0, -10)):
        caixa(0, 0, 0, 1.15, .75, .08, '#FFF1C9', r=.02); tubo([(-.55, .35, .1), (0, -.03, .11), (.55, .35, .1)], .022, '#B98A4E', suave=False); cilindro(0, -.04, .08, .14, .07, 'coral', bis=.03)
    for i, (a, b) in enumerate(((.45, -1.05), (.68, -1.2), (.82, -.95))): cilindro(a, b, i * .04, .2, .08, '#E2B23C', metal=.8, rug=.3, sss=0, bis=.03); toro(a, b, i * .04 + .08, .13, .018, '#F7D774', metal=.8)
    # avó a contar
    with grupo(3.05, -.25, 0):
        boneco(0, 0, 0, 1.45, '#7B5BA6', 'pele1', '#D5DAE2')
        esfera(0, .08, 1.93, .2, '#D5DAE2')
        for d in (1, -1): anel(d * .15, -.43, 1.48, .1, .018, 'tinta')
        tubo([(-.05, -.43, 1.5), (.05, -.43, 1.5)], .014, 'tinta')
    parte('monumento', 'monumento', (-.3, .4, .95), 'O castelo mostra como se vivia.')
    parte('fotografia', 'fotografia antiga', (-2.4, -.25, .85), 'Mostra pessoas e roupas de antes.')
    parte('carta', 'carta', (-.75, -1.1, .15), 'Conta coisas escritas há muito tempo.')
    parte('moeda', 'moeda antiga', (.68, -1.25, .15), 'É um objeto do passado.')
    parte('anfora', 'ânfora', (1.95, -.55, .7), 'Objeto de barro que guardava azeite ou vinho.')
    parte('testemunho', 'testemunho', (3.05, -.75, .65), 'A avó conta o que viveu.')


# ---------- ambiente ----------
def garrafa(x=0, y=0, z=0, s=1, cor='#2FA862', vidro=True, rot=(0, 0, 0)):
    with grupo(x, y, z, rot, s):
        if vidro:
            torno([(0, 0), (.27, 0), (.31, .05), (.31, .75), (.27, .9), (.11, 1.1), (.11, 1.4), (.14, 1.45), (0, 1.45)], cor=mat(cor, rug=.04, coat=1, sss=0, alfa=.8), suave=False)
        else:
            torno([(0, 0), (.27, 0), (.31, .1), (.27, .28), (.31, .4), (.27, .55), (.31, .68), (.31, .9), (.12, 1.15), (.11, 1.25), (0, 1.25)], cor=mat('#A8DCFF', rug=.1, coat=.8, sss=0, alfa=.55), suave=False)
            cilindro(0, 0, 1.24, .14, .13, 'azul'); cilindro(0, 0, .42, .315, .3, 'azul', bis=.01)
        tubo([(-.19, -.25, .15), (-.19, -.25, .7)], .022, 'branco', emis=1)


def lata(x=0, y=0, z=0, s=1, rot=(0, 0, 0)):
    with grupo(x, y, z, rot, s):
        k = dict(metal=.85, rug=.25, sss=0)
        cilindro(0, 0, 0, .34, .08, 'cinza', **k); cilindro(0, 0, .06, .33, .72, 'coral', bis=.01, rug=.25, coat=.6); cilindro(0, 0, .76, .34, .09, 'cinza', **k); toro(0, -.05, .86, .09, .025, 'cinzae', metal=.8)


def jornal(x=0, y=0, z=0, s=1, rot=(0, 0, 0)):
    with grupo(x, y, z, rot, s):
        caixa(0, 0, 0, 1.0, .12, 1.2, '#EDEDE6', r=.02, coat=0, rug=.9); caixa(0, -.07, .95, .8, .02, .14, 'tinta', r=.004); caixa(-.22, -.07, .5, .36, .02, .36, 'cinza', r=.004)
        for i in range(8): h = .14 + i * .095; caixa(.22 if h > .45 and h < .88 else 0, -.07, h, .36 if h > .45 and h < .88 else .8, .02, .032, 'cinzae', r=.003)


def caixa_cartao(x=0, y=0, z=0, s=1):
    c, e = '#C9955C', '#A87640'
    with grupo(x, y, z, esc=s):
        caixa(0, 0, 0, 1.05, .75, .75, c, r=.02, coat=0, rug=.9)
        for d in (1, -1): caixa(d * .74, 0, .72, .48, .75, .035, '#D9A86C', r=.008, rot=(0, -d * 22 if d > 0 else 22, 0))
        caixa(0, .39, .72, 1.05, .035, .4, '#D9A86C', r=.008, rot=(-22, 0, 0)); caixa(0, -.38, .0, .16, .012, .75, e, r=.003)


def casca(x=0, y=0, z=0, s=1):
    with grupo(x, y, z, esc=s):
        for a, l in ((200, .9), (270, .75), (345, .85), (80, .7)):
            c, q = math.cos(math.radians(a)), math.sin(math.radians(a))
            tubo([(0, 0, .42), (.3 * c * l, .3 * q * l, .34), (.6 * c * l, .6 * q * l, .08), (.95 * c * l, .95 * q * l, .06)], .14, '#FFD234', raios=[1, 1.25, 1, .15], rug=.55)
        tubo([(0, 0, .42), (0, 0, .66)], .09, '#FFD234', raios=[1.3, .8]); tubo([(0, 0, .64), (.02, 0, .78)], .06, '#6B4A2F')


def pilha(x=0, y=0, z=0, s=1, rot=(0, 0, 0)):
    with grupo(x, y, z, rot, s):
        cilindro(0, 0, 0, .27, .7, '#2F3B52', rug=.25, coat=.7); cilindro(0, 0, .68, .272, .34, '#FF9F1C', rug=.25, coat=.7); cilindro(0, 0, 1.01, .1, .12, 'cinza', metal=.9, rug=.25)
        for l, a in ((.17, .055), (.055, .17)): caixa(0, -.27, .85 - a / 2, l, .02, a, 'branco', r=.004)


def saco(x=0, y=0, z=0, s=1, cor='#F2F6FA'):
    """Saco de asas, com as asas no próprio plástico."""
    with grupo(x, y, z, esc=s):
        forma([(-.4, 0), (.4, 0), (.58, .3), (.52, .78), (.42, 1.18), (.26, 1.18), (.22, .8), (0, .72), (-.22, .8), (-.26, 1.18), (-.42, 1.18), (-.52, .78), (-.58, .3)], .34, cor, r=.07, rot=(90, 0, 0), rug=.15, coat=.9)
        for d in (1, -1): tubo([(d * .1, -.19, .12), (d * .3, -.19, .4), (d * .34, -.19, .66)], .014, mistura(cor, 'preto', .18))


def ecoponto(x, cor):
    with grupo(x, 0, 0):
        caixa(0, 0, 0, 1.15, .9, 1.55, cor, r=.14, rug=.3, coat=.5); caixa(0, 0, 1.52, 1.26, 1.0, .22, mistura(cor, 'preto', .25), r=.09)
        caixa(0, -.455, 1.05, .66, .04, .17, 'preto', r=.07)


@figura('ecopontos', 'Os ecopontos e o que vai para cada um.', fundo='#E3F4D7', elev=15, margem=.04, tam=(1100, 700))
def _():
    X = (-3.0, -1.5, 0, 1.5, 3.0)
    for x, c in zip(X, ('#1F9D55', '#FFC928', '#2563EB', '#8B5A34', '#E53935')): ecoponto(x, c)
    y = -1.05
    garrafa(-3.0, y, 0, .8); lata(-1.72, y, 0, .7); garrafa(-1.25, y, 0, .75, vidro=False); jornal(-.2, y, 0, .68, (-8, 0, 8)); caixa_cartao(.3, y - .1, 0, .46); casca(1.5, y, 0, .75); pilha(2.8, y, 0, .72); pilha(3.22, y - .05, 0, .72)
    parte('verde', 'verde', (-3.0, -.47, 1.4), 'Ecoponto do vidro: garrafas e frascos.')
    parte('amarelo', 'amarelo', (-1.5, -.47, 1.4), 'Ecoponto do plástico e do metal.')
    parte('azul', 'azul', (0, -.47, 1.4), 'Ecoponto do papel e do cartão.')
    parte('castanho', 'castanho', (1.5, -.47, 1.4), 'Contentor dos restos de comida.')
    parte('vermelho', 'vermelho', (3.0, -.47, 1.4), 'Pilhão: é para as pilhas usadas.')


def rio(sujo):
    ag = '#8A8F5A' if sujo else '#3FB6EC'; rel = '#A8A266' if sujo else '#6CC65A'
    caixa(0, 1.9, -.5, 9, 1.9, .5, rel, r=.08, **M); caixa(0, -1.95, -.5, 9, 1.0, .5, rel, r=.08, **M)
    caixa(0, -.25, -.55, 9, 2.4, .4, ag, r=.04, rug=.15, coat=.8, sss=0)
    for x, y in ((-2.9, .3), (-.6, -.9), (1.7, .35), (3.4, -.6)): tubo([(x, y, -.14), (x + .3, y + .06, -.14), (x + .6, y, -.14)], .025, mistura(ag, 'branco', .5))
    for x, h in ((-3.7, 1.7), (-2.5, 1.35), (3.5, 1.6)):
        if sujo: cilindro(x, 1.9, 0, .09 * h, .7 * h, '#6B5A48'); [tubo([(x, 1.9, .5 * h), (x + d * .35, 1.9, (.8 + .1 * d) * h)], .045, '#6B5A48') for d in (1, -1)]
        else: arvore(x, 1.9, h, 0, 'bola', '#3C9D4E')
    peixe(-1.3, -.55, -.02, .85, '#C7B98A' if sujo else 'laranja', sujo)
    if not sujo:
        peixe(1.2, -.2, -.02, .65, 'coral'); pato(2.6, .35, -.22, .75)
        pessoa(-.4, 2.0, 'coral', '#3A2A20', True); pessoa(.6, 2.0, 'azul', '#8A5A32', False)
        for x, c in ((-3.2, 'rosa'), (-1.8, 'amarelo'), (1.9, 'branco'), (2.9, 'rosa')): florinha(x, -2.0, .28, .9, c); tubo([(x, -2.0, 0), (x, -2.0, .2)], .03, 'verdee')
        disco(3.6, 3.0, 2.9, .45, 'amarelo', emis=1); nuvem(-1.5, 2.8, 2.9, .9)
    else:
        caixa(.3, 2.2, 0, 1.9, .9, 1.1, '#9A8F86', r=.05)
        for x, h in ((-.2, 2.3), (.75, 1.9)):
            cilindro(x, 2.2, 1.0, .2, h - 1.0, 'tijolo'); 
            for i, (a, b, r) in enumerate(((0, .25, .25), (.28, .55, .33), (.7, .8, .42))): esfera(x + a, 2.2, h + b, r, mistura('#4A4A52', 'branco', i * .12), rug=.95, coat=0)
        anel(2.35, .93, -.18, .3, .09, '#6D7480'); disco(2.35, 1.0, -.18, .26, 'preto', .05)
        tubo([(2.35, .82, -.18), (2.35, .55, -.25), (2.4, .2, -.16)], .17, '#5C6B2E', raios=[.8, 1, 1.8], rug=.3)
        saco(2.6, -1.9, 0, .8, '#3A3F4A'); lata(1.1, -.6, -.3, .75, (0, 70, 0)); garrafa(.2, .25, -.05, .75, vidro=False, rot=(0, 78, 0)); pilha(-2.9, -1.9, .2, .7, (0, 80, 0)); casca(-1.6, -2.0, 0, .75); caixa_cartao(.5, -2.0, 0, .55); saco(-2.9, .1, -.3, .55)
    y = -.75
    if sujo:
        for c in (('fumo', 'fumo', (1.0, 1.75, 2.72), 'Polui o ar.'), ('esgoto', 'esgoto', (2.38, -.06, .08), 'Água suja que vai para o rio.'), ('lixo', 'lixo', (2.6, -2.15, .5), 'Suja a terra e a água.'), ('peixe', 'peixe doente', (-1.25, -.82, -.02), 'Sofre com a água suja.'), ('arvores', 'árvores secas', (-3.7, 1.82, .75), 'Sem folhas, não dão abrigo.')): parte(*c)
    else:
        for c in (('agua', 'água limpa', (.2, -.9, -.1), 'Os animais podem viver nela.'), ('peixe', 'peixe', (-1.25, -.82, -.02), 'Está saudável na água limpa.'), ('arvores', 'árvores', (-3.7, 1.2, 1.3), 'Dão abrigo, alimento e ar puro.'), ('pessoas', 'pessoas a passear', (-.4, 1.65, .9), 'Cuidam do rio e não sujam.'), ('pato', 'pato', (2.65, .0, .1), 'Vive e come no rio.')): parte(*c)


@figura('rio-limpo', 'Um rio limpo, com peixes, árvores e pessoas a passear.', fundo='#CDEBFF', elev=27, margem=.03, tam=(1100, 760))
def _(): rio(False)


@figura('rio-poluido', 'O mesmo rio poluído: fumo, lixo e esgoto.', fundo='#D8D5C8', elev=27, margem=.03, tam=(1100, 760))
def _(): rio(True)


@figura('tres-rs', 'Três maneiras de fazer menos lixo: reduzir, reutilizar e reciclar.', fundo='#D8F3E4', elev=12, margem=.05, tam=(1100, 660))
def _():
    for x in (-2.7, 0, 2.7): cilindro(x, 0, -.18, 1.25, .18, 'branco', bis=.06, **M)
    # reduzir: um saco de pano em vez de sacos de plástico
    saco(-3.15, -.15, 0, 1.15, '#D9A86C'); coracao(-3.15, -.42, .42, .22, 'verde'); maca(-3.28, .05, .8, .75); maca(-2.98, .05, .84, .75, 'verde')
    saco(-2.0, .1, 0, .7, '#CFE4F7'); tubo([(-2.4, -.4, .12), (-1.6, -.4, .92)], .07, '#E53935'); tubo([(-1.6, -.4, .12), (-2.4, -.4, .92)], .07, '#E53935')
    # reutilizar: frasco com lápis
    torno([(0, 0), (.45, 0), (.52, .08), (.52, .8), (.42, .92), (.42, 1.02)], 0, 0, 0, mat('#7FD0F5', alfa=.3, rug=.03, coat=1, sss=0), suave=False); toro(0, 0, 1.02, .43, .05, '#4FA8E0'); toro(0, 0, .04, .5, .035, '#4FA8E0')
    for x, a, c in ((-.2, -12, 'coral'), (0, 2, 'amarelo'), (.2, 13, 'verde')): lapis(x, 0, .05, 1.1, c, (0, a, 0), .11)
    # reciclar: garrafa para o ecoponto
    with grupo(3.1, .25, 0, esc=.95): ecoponto(0, '#1F9D55')
    garrafa(1.95, -.3, .9, .85, rot=(0, 40, 0)); seta3((1.9, -.5, 2.05), (3.0, -.5, 2.05), 'coral', .08, curva=(2.45, -.5, 2.6))
    parte('reduzir', 'reduzir', (-3.15, -.5, .65), 'Um saco de pano evita sacos novos.')
    parte('reutilizar', 'reutilizar', (0, -.55, .45), 'O frasco serve agora para lápis.')
    parte('reciclar', 'reciclar', (3.1, -.22, .75), 'O vidro transforma-se em vidro novo.')


@figura('poupar-casa', 'Quatro formas de poupar água e energia em casa.', fundo='#FFE7D6', elev=10, margem=.05, tam=(1040, 860))
def _():
    k = dict(metal=.85, rug=.18, sss=0)
    for x, z in ((-1.55, 2.4), (1.55, 2.4), (-1.55, 0), (1.55, 0)): caixa(x, .55, z, 2.8, .2, 2.2, '#FFF8EE', r=.1, **M); caixa(x, .1, z - .12, 2.8, 1.1, .14, '#E5B98A', r=.04, **M)
    # torneira fechada
    cilindro(-2.0, .15, 2.4, .14, .7, 'cinza', **k); tubo([(-2.0, .15, 3.05), (-1.9, .1, 3.5), (-1.35, -.1, 3.55), (-1.15, -.2, 3.25)], .13, 'cinza', **k); cilindro(-2.0, .15, 3.1, .1, .5, 'cinza', **k); caixa(-2.0, .15, 3.56, .6, .14, .12, 'azul', r=.05)
    torno([(0, 0), (.45, 0), (.72, .35), (.75, .42), (.62, .38), (0, .2)], -1.2, -.2, 2.4, 'branco')
    # duche
    tubo([(.8, .4, 2.4), (.8, .35, 4.15), (1.2, .1, 4.25), (1.65, -.1, 4.1)], .07, 'cinza', **k); cone(1.72, -.15, 3.85, .42, .32, 'cinza', **k)
    for a in (-.22, 0, .22):
        for j in range(3): bola_(1.72 + a * (1 + j * .35), -.15, 3.62 - j * .32 - abs(a) * .3, .045, .045, .1, '#38BDE8')
    boneco(1.7, -.1, 2.4, .72, 'turq', 'pele2', '#2A1E16'); pass
    # luz apagada
    tubo([(-2.2, .3, 2.15), (-2.2, .3, 1.65)], .03, 'preto'); bola_(-2.2, .3, 1.15, .36, .34, .4, '#C3CCD8', rug=.1, coat=1); cilindro(-2.2, .3, 1.45, .17, .2, 'cinzae', metal=.8, rug=.3); toro(-2.2, .3, 1.5, .175, .025, 'cinzae'); toro(-2.2, .3, 1.58, .175, .025, 'cinzae')
    caixa(-.95, .4, .55, .55, .1, .75, 'branco', r=.05); caixa(-.95, .32, .72, .24, .08, .4, 'cinza', r=.05, rot=(14, 0, 0))
    disco(-1.75, .42, 1.7, .22, 'amarelo', .05); disco(-1.66, .38, 1.76, .19, '#FFF8EE', .05)
    # televisão desligada
    caixa(1.55, .1, .25, 2.0, .2, 1.25, 'preto', r=.08); caixa(1.55, -.01, .36, 1.78, .03, 1.03, '#27303F', r=.02, rug=.08); tubo([(1.1, -.04, 1.1), (1.55, -.04, 1.3)], .025, 'cinzae'); caixa(1.55, .1, 0, .7, .4, .08, 'cinzae', r=.03); tubo([(1.55, .1, .05), (1.55, .1, .3)], .08, 'cinzae'); esfera(2.35, -.03, .31, .04, 'coral', emis=2)
    parte('torneira', 'torneira fechada', (-1.75, -.22, 3.5), 'Fecha-a enquanto lavas os dentes.')
    parte('duche', 'duche curto', (1.72, -.5, 3.9), 'Gasta menos água que o banho.')
    parte('luz', 'luz apagada', (-2.2, -.05, 1.2), 'Apaga a luz quando sais.')
    parte('televisao', 'televisão desligada', (1.55, -.1, .85), 'Desliga o que não estás a usar.')


def fogo(x, y, z, s=1):
    with grupo(x, y, z, esc=s):
        for a, h, r, c in ((-.2, .55, .17, '#FF7A1F'), (.2, .65, .18, '#FF7A1F'), (0, .95, .24, '#FF5A1F'), (0, .55, .15, '#FFD234')):
            torno([(0, 0), (r, r * .8), (r * .7, h * .6), (0, h)], a, -.12 if c == '#FFD234' else 0, 0, c, emis=1.3)


@figura('fogo-floresta', 'O que pode pegar fogo à floresta e o que fazer.', fundo='#FFF0C9', elev=18, margem=.05, tam=(1100, 760))
def _():
    caixa(0, .3, -.35, 7.4, 3.2, .35, '#7CCB5A', r=.1, **M)
    for x, y, h in ((-3.0, 1.2, 2.0), (-1.9, 1.6, 1.6), (-.7, 1.3, 2.2), (.5, 1.7, 1.5), (3.1, 1.4, 2.0)): arvore(x, y, h, 0, 'pinheiro', '#2E8B57')
    # fósforos
    caixa(-2.65, -.55, 0, .85, .55, .22, 'azul', r=.04); caixa(-2.65, -.55, .06, .9, .56, .1, '#8A5A32', r=.02)
    for a, b, r in ((-2.2, -1.05, 20), (-2.95, -1.1, -35), (-2.55, -.95, 75)):
        with grupo(a, b, .06, (0, 0, r)): tubo([(-.35, 0, 0), (.3, 0, 0)], .045, '#F0D29A', suave=False); bola_(.36, 0, 0, .12, .08, .08, 'coral')
    # fogueira
    for i in range(8): a = i * math.pi / 4; rocha(-.75 + .55 * math.cos(a), -.55 + .4 * math.sin(a), .06, .14, 'cinza', i)
    for r in (30, -30, 90): 
        with grupo(-.75, -.55, .1, (0, 0, r)): tubo([(-.42, 0, 0), (.42, 0, .06)], .09, '#8A5A32')
    fogo(-.75, -.55, .12, 1.0)
    # vidro ao sol
    garrafa(.95, -.7, .2, .9, rot=(0, 75, 0))
    disco(1.9, 1.2, 3.1, .34, 'amarelo', emis=1.2)
    # sinal: proibido fazer fogo
    cilindro(2.55, -.3, 0, .09, 1.2, 'cinzae'); disco(2.55, -.3, 1.75, .72, 'branco', .1); anel(2.55, -.4, 1.75, .66, .09, '#E53935'); forma([(a * .46, b * .46) for a, b in ((0, -.8), (.55, -.62), (.72, -.1), (.55, .5), (.32, .1), (.08, .95), (-.28, .25), (-.55, .55), (-.72, -.12), (-.52, -.65))], .05, '#FF7A1F', r=.015, x=2.55, y=-.42, z=1.73, rot=(90, 0, 0)); tubo([(2.1, -.6, 2.2), (3.0, -.6, 1.3)], .075, '#E53935', suave=False)
    parte('fosforos', 'fósforos', (-2.65, -.85, .2), 'Não brinques com fósforos.')
    parte('fogueira', 'fogueira', (-.75, -.75, .6), 'Nunca faças fogueiras no mato.')
    parte('vidro', 'lixo de vidro', (1.25, -.85, .35), 'Ao sol, pode ajudar a pegar fogo.')
    parte('sinal', 'proibido fazer fogo', (2.55, -.55, 2.25), 'Sinal de cuidado: aqui não há lume.')


# ---------- objetos soltos ----------
@objeto('garrafa-vidro', 'garrafa de vidro', 'glass bottle', 'une bouteille en verre')
def _(): garrafa()


@objeto('garrafa-plastico', 'garrafa de plástico', 'plastic bottle', 'une bouteille en plastique')
def _(): garrafa(vidro=False)


@objeto('lata', 'lata', 'can', 'une canette', elev=24)
def _(): lata()


@objeto('jornal', 'jornal', 'newspaper', 'un journal')
def _(): jornal()


@objeto('caixa-cartao', 'caixa de cartão', 'cardboard box', 'un carton', elev=24)
def _(): caixa_cartao()


@objeto('casca-banana', 'casca de banana', 'banana peel', 'une peau de banane', elev=24)
def _(): casca()


@objeto('pilha', 'pilha', 'battery', 'une pile')
def _(): pilha()


@objeto('saco-plastico', 'saco de plástico', 'plastic bag', 'un sac en plastique')
def _(): saco(cor='#CFE4F7')


@objeto('colher-pau', 'colher de pau', 'wooden spoon', 'une cuillère en bois')
def _(): colher()


@objeto('tacho', 'tacho', 'pot', 'une casserole', elev=20)
def _(): tacho()


@objeto('camisola', 'camisola', 'sweater', 'un pull')
def _(): camisola()


@objeto('candeeiro-petroleo', 'candeeiro a petróleo', 'oil lamp', 'une lampe à pétrole')
def _(): candeeiro_petroleo()


@objeto('ferro-carvao', 'ferro a carvão', 'charcoal iron', 'un fer à charbon', elev=20)
def _(): ferro_carvao()


@objeto('telefone-disco', 'telefone de disco', 'rotary phone', 'un téléphone à cadran', elev=20)
def _(): telefone_disco()


@objeto('cantaro', 'cântaro', 'water jug', 'une cruche')
def _(): cantaro()


@objeto('telemovel', 'telemóvel', 'mobile phone', 'un portable')
def _():
    caixa(0, 0, 0, .7, .1, 1.35, 'preto', r=.1); caixa(0, -.055, .08, .6, .02, 1.18, 'turqc', r=.008, emis=.3); disco(0, -.062, 1.19, .03, 'preto', .02)
    for i in range(12): caixa(-.18 + (i % 3) * .18, -.07, .9 - (i // 3) * .21, .12, .015, .12, ('coral', 'amarelo', 'azul', 'verde', 'violeta', 'laranja')[i % 6], r=.004)


@objeto('computador', 'computador', 'computer', 'un ordinateur', elev=22)
def _():
    caixa(0, 0, 0, 1.6, 1.0, .08, 'cinza', r=.03); caixa(0, -.3, .08, .45, .25, .01, '#8E99AB', r=.004)
    for i in range(30): caixa(-.63 + (i % 10) * .14, .28 - (i // 10) * .14, .08, .11, .11, .025, 'tinta', r=.01)
    with grupo(0, .5, .06, (-10, 0, 0)): caixa(0, 0, 0, 1.6, .08, 1.05, 'cinza', r=.04); caixa(0, -.045, .08, 1.45, .02, .9, 'azulc', r=.008, emis=.3); nuvem(0, -.08, .52, .5)


@objeto('carroca', 'carroça', 'cart', 'une charrette', azim=-10)
def _(): carroca()


@objeto('automovel', 'automóvel', 'car', 'une voiture')
def _(): automovel()
