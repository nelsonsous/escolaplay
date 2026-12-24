# Capas das unidades: uma pequena cena 3D por unidade, em media/capas/<ano>-<disciplina>-<unidade>.webp
#   python -I estudio/capas.py [--rascunho] [ids…]      (FONTES e TERRA: ver LEIA-ME.md)
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas import *
from pecas import _obj_, _bm_
from figuras import vaga, seta3, corte
from personagens import av_raposa, av_panda

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FUNDO = {'3': dict(mat=('#B9D2FF', '#DDE9FF'), port=('#FFC4BC', '#FFE4DF'), em=('#B5E8C6', '#DDF6E5'), ing=('#FFD993', '#FFEFCF')),
         '7': dict(mat=('#5C8FFF', '#86ADFF'), port=('#FF7E73', '#FFA59D'), cn=('#3CBF82', '#7ADBAB'), fq=('#8F72F2', '#B5A1FA'), geo=('#30BFBA', '#79DAD6'), hist=('#DDA54A', '#EFC987'), ing=('#FFAE3D', '#FFCB80'), fr=('#F571B0', '#FBA5CD'))}
CAPAS = {}
def capa(k, **o):
    def d(f): CAPAS[k] = (f, o); return f
    return d


# ===================== 3.º ano · Matemática =====================
@capa('3/mat/numeros')
def _():
    mab(-1.15, .3, 0, 10, 10, 10, .15, 'verde')
    for i in range(2): mab(.28 + i * .32, .5, 0, 1, 10, 10, .13, 'azul')
    for i in range(3): mab(1.08 + i * .24, .3, 0, 1, 1, 10, .13, 'coral')
    for x, y, z in ((1.0, -.35, 0), (1.24, -.3, 0), (1.12, -.32, .19), (1.5, -.4, 0)): mab(x, y, z, 1, 1, 1, .19, 'amarelo')
    for i, (t, c) in enumerate(zip('1234', ('verde', 'azul', 'coral', 'laranja'))): texto(t, .62, c, -1.15 + i * .62, -1.1, .02, prof=.2)
@capa('3/mat/multiplicar', elev=24)
def _():
    caixa(0, .05, 0, 3.0, 2.0, .1, 'branco', r=.09)
    for i in range(3):
        for j in range(4): cupcake(-1.08 + j * .72, -.55 + i * .62, .1, .92, ('rosac', 'amareloc', 'turqc')[i], ('coral', 'azul', 'violeta')[i])
    caixa(0, 1.45, 0, 2.6, .5, .78, 'azulc', r=.08); texto('3 × 4', .9, 'coral', 0, 1.5, .78, prof=.26)
@capa('3/mat/tabuadas-6-7', elev=28)
def _():
    caixa(-.1, -.1, 0, 2.6, 2.1, .14, 'branco', r=.1)
    for i in range(6):
        for j in range(7): esfera(-1.12 + j * .3 + (.14 if j > 4 else 0), -.92 + i * .32, .24, .125, 'coral' if j < 5 else 'azul')
    caixa(.33, -.1, .12, .045, 2.0, .2, 'amarelo', r=.02); caixa(-.1, 1.3, 0, 2.4, .5, .5, 'azulc', r=.08); texto('6 × 7', .95, 'azule', -.1, 1.35, .5, prof=.28)
@capa('3/mat/tabuadas-8-9')
def _():
    with grupo(-.15, 0, 0, esc=1.12):
        for i in range(8):
            a = math.radians(i * 45 + 22); c, s = math.cos(a), math.sin(a); tubo([(c * .28, s * .28, .5), (c * .72, s * .72, .22), (c * 1.08, s * 1.08, .13), (c * 1.32, s * 1.32, .34)], .13, 'violeta', raios=[1.2, 1, .8, .45])
        torno([(0, .3), (.5, .34), (.6, .62), (.62, 1.0), (.5, 1.35), (.26, 1.56), (0, 1.6)], cor=mat(grad=('#7C4DF0', '#B79BFF'), coat=.4)); olhos(.22, -.52, 1.0, .17); boca('aberta', -.585, .72)
        for d in (1, -1): esfera(d * .42, -.46, .78, .08, 'rosac', esc=(1, .35, .65))
    texto('8', .95, 'azul', -1.75, .6, 0, prof=.28, rot=(90, 0, -12)); texto('9', .95, 'coral', 1.55, .6, 0, prof=.28, rot=(90, 0, 12))
@capa('3/mat/dividir', elev=26)
def _():
    for i, x in enumerate((-1.3, 0, 1.3)):
        prato(x, -.35, 0, .6, ('azulc', 'branco', 'rosac')[i])
        for j in range(4): a = math.radians(45 + 90 * j); bolacha(x + .24 * math.cos(a), -.35 + .24 * math.sin(a), .07, .19)
    caixa(0, .95, .52, 1.0, .24, .2, 'coral', r=.09); esfera(0, .95, 1.02, .16, 'coral'); esfera(0, .95, .22, .16, 'coral')
@capa('3/mat/fracoes', elev=34)
def _():
    cilindro(0, 0, 0, 1.72, .12, 'madeira', bis=.05, n=128, rug=.7); caixa(1.95, -.55, .0, .9, .3, .12, 'madeira', r=.06, rot=(0, 0, -16), rug=.7)
    for i in range(8): fatia(i * 45, i * 45 + 45, 1.4, .13 if i != 6 else .3, .0 if i != 6 else .42)
@capa('3/mat/horas')
def _(): relogio(0, 0, 0, 1.15, 10, 10, 'coral'); estrela(-1.35, -.4, .28, .24, 'amarelo'); estrela(1.42, -.3, .2, .18, 'azul')
@capa('3/mat/comparar-fracoes')
def _():
    for i, (n, c) in enumerate(((1, 'coral'), (2, 'laranja'), (4, 'verde'), (8, 'azul'))):
        L = 3.1
        for j in range(n): caixa(-L / 2 + L / n * (j + .5), .25, 1.62 - i * .52, L / n - .035, .55, .49, c if j % 2 == 0 else mistura(c, 'branco', .28), r=.07)
    for t, x, z, c in (('1', 0, 1.74, 'branco'),): texto(t, .36, c, x, -.045, z, prof=.06, r=.008)
    caixa(-1.17, -.75, 0, .74, .4, .46, 'verde', r=.07); caixa(-.2, -.75, 0, .355, .4, .46, 'azul', r=.07); caixa(.18, -.75, 0, .355, .4, .46, mistura('azul', 'branco', .28), r=.07)
@capa('3/mat/medidas', elev=24)
def _():
    caixa(0, .3, 0, 2.7, 1.8, .1, 'relva', r=.05, rug=.9, coat=0)
    for i in range(10):
        for y in (-.55, 1.15): caixa(-1.3 + i * .289, y, .05, .15, .06, .46 + .04 * (i % 2), 'branco', r=.03)
    for i in range(6):
        for x in (-1.32, 1.32): caixa(x, -.42 + i * .29, .05, .06, .15, .46, 'branco', r=.03)
    for y in (-.55, 1.15): caixa(0, y, .3, 2.65, .03, .06, 'gelo', r=.01)
    for x in (-1.32, 1.32): caixa(x, .3, .3, .03, 1.7, .06, 'gelo', r=.01)
    arvore(-.6, .5, .95, .1); arvore(.55, .75, .7, .1, 'pinheiro')
    for x, y, c in ((.1, .1, 'coral'), (.45, -.1, 'amarelo'), (-.35, -.2, 'rosa'), (.9, .15, 'violeta')): cilindro(x, y, .1, .02, .2, 'verdee', bis=.005); esfera(x, y, .34, .09, c)
    with grupo(0, -1.15, .02, (62, 0, 0)):
        caixa(0, 0, 0, 3.0, .42, .06, 'amarelo', r=.03)
        for i in range(31): caixa(-1.42 + i * .0947, .15 - (.05 if i % 5 == 0 else .02), .055, .012, .16 if i % 5 == 0 else .08, .012, 'tinta', r=.002)
@capa('3/mat/graficos')
def _():
    caixa(0, .1, 0, 3.0, 1.1, .1, 'branco', r=.05)
    for i, (h, c) in enumerate(((1.0, 'coral'), (1.9, 'laranja'), (1.35, 'amarelo'), (.6, 'verde'))): caixa(-1.08 + i * .72, .1, .1, .52, .52, h, c, r=.07)
    maca(-1.08, .1, 1.1, .62); esfera(-.36, .1, 2.23, .23, 'laranja'); tubo([(-.36, .1, 2.44), (-.34, .1, 2.52)], .02, 'verdee')
    with grupo(.36, .1, 1.58, (0, 0, 15)): tubo([(-.28, 0, .24), (-.12, 0, .06), (.12, 0, .06), (.28, 0, .26)], .085, 'amarelo', raios=[.4, 1.1, 1.1, .4])
    with grupo(1.08, .1, .72):
        for a, b, c in ((0, 0, .1), (.11, 0, .22), (-.11, 0, .22), (0, .08, .22), (.17, 0, .35), (0, -.05, .35), (-.17, 0, .35)): esfera(a, b, c, .09, 'violeta')
@capa('3/mat/angulos-poligonos')
def _():
    with grupo(-.25, -.2, 0, (0, 0, -18)):
        caixa(.95, .0, .0, 1.5, .95, .75, 'verde', r=.3); caixa(-.5, 0, 0, 1.9, .82, .34, 'verde', r=.15); caixa(-.5, 0, .28, 1.75, .66, .08, '#FF8FA3', r=.03)
        with grupo(.38, 0, .42, (0, 33, 0)):
            caixa(-.92, 0, 0, 1.95, .82, .34, mistura('verde', 'branco', .12), r=.15); caixa(-.92, 0, -.04, 1.75, .66, .08, '#FF8FA3', r=.03)
            for d in (1, -1):
                esfera(-.08, d * .24, .38, .2, 'verde'); esfera(-.2, d * .24, .42, .13, 'branco', rug=.15); esfera(-.3, d * .24, .43, .06, 'preto', rug=.1)
                esfera(-1.75, d * .15, .32, .07, 'verdee')
                for i in range(5): cone(-.45 - i * .3, d * .3, -.02, .07, .2, 'branco', bis=.02, rot=(180, 0, 0), n=24)
        for d in (1, -1):
            for i in range(5): cone(-.35 - i * .27, d * .3, .3, .07, .18, 'branco', bis=.02, n=24)
        for i in range(4): cone(.55 + i * .3, 0, .68, .13, .22, 'verdee', bis=.03, n=24)
    forma(poli_pts(6, .42), .24, 'laranja', r=.04, x=1.35, y=.95, z=.4, rot=(90, 0, 0)); forma(poli_pts(3, .42), .2, 'coral', r=.04, x=1.5, y=-1.0, z=.24, rot=(78, 0, -10)); forma(poli_pts(5, .38), .2, 'violeta', r=.04, x=-1.75, y=-.95, z=.34, rot=(78, 0, 14))
@capa('3/mat/igualdades')
def _():
    def esq(): mab(-.12, .1, 0, 2, 2, 2, .2, 'coral'); mab(.32, 0, 0, 1, 1, 1, .2, 'amarelo'); mab(.32, -.22, 0, 1, 1, 1, .2, 'amarelo')
    def dir(): mab(-.1, .1, 0, 2, 2, 1, .2, 'verde'); caixa(.26, -.05, 0, .36, .36, .4, 'violeta', r=.06); texto('?', .34, 'branco', .26, -.245, .1, prof=.05, r=.006)
    balanca(0, .1, 0, 1.18, 0, esq, dir, 'azule')
@capa('3/mat/solidos')
def _():
    caixa(-1.15, .35, 0, .95, .95, .95, 'azul', r=.06, rot=(0, 0, 24)); cone(.05, .55, 0, .58, 1.35, 'coral'); esfera(1.2, .35, .56, .56, 'amarelo'); cilindro(-.45, -.7, 0, .36, .85, 'verde'); cilindro(.72, -.72, 0, .62, .82, 'violeta', r2=.01, n=4, bis=.04, rot=(0, 0, 20))
@capa('3/mat/problemas')
def _():
    lampada(0, .55, .55, 1.25)
    for x, z, l, c in ((-.7, .0, 1.5, 'azul'), (.72, .0, 1.3, 'coral')): caixa(x, -.55, z, l, .42, .46, c, r=.08)
    caixa(0, -.55, .5, 2.9, .42, .1, 'branco', r=.03)
    def peca(x, y, z, c, r): forma([(-.35, -.35), (-.1, -.35), (-.13, -.5), (0, -.6), (.13, -.5), (.1, -.35), (.35, -.35), (.35, -.1), (.5, -.13), (.6, 0), (.5, .13), (.35, .1), (.35, .35), (-.35, .35)], .2, c, r=.04, x=x, y=y, z=z, rot=r)
    peca(-1.45, .35, .62, 'amarelo', (90, 14, 10)); peca(1.42, .45, .55, 'verde', (90, -22, -14))


# ===================== 3.º ano · Português =====================
@capa('3/port/nomes-determinantes')
def _():
    with grupo(-.95, .15, 0, (0, 0, 12), .95): av_gato()
    casa(1.0, .35, 0, 1.35, rot=-14); placa(-.95, -.95, 0, 'o gato', 'branco', 'coral', tam=.32); placa(1.0, -.85, 0, 'a casa', 'branco', 'azul', tam=.32)
@capa('3/port/adjetivos')
def _():
    for x, h, c, g in ((-1.25, .72, 'azul', ('#3D7BFF', '#8FB6FF')), (-.1, 1.12, 'laranja', ('#FF8A1C', '#FFC36B')), (1.2, 1.75, 'rosa', ('#F0569E', '#FFA9CD'))):
        with grupo(x, 0, 0):
            torno([(0, 0), (.38, .02), (.5, .16), (.5, .3 + h * .4), (.42, h * .8 + .1), (.24, h + .1), (0, h + .18)], cor=mat(grad=g)); olhos(.17, -.44, h * .72, .14); boca('sorriso', -.5, h * .72 - .24, .11)
            for d in (1, -1): tubo([(d * .16, 0, h + .05), (d * .24, 0, h + .3)], .03, c); esfera(d * .24, 0, h + .34, .08, 'amarelo')
@capa('3/port/verbos')
def _():
    caixa(.75, .3, 0, .16, .16, 2.5, 'madeira', r=.04); cilindro(.75, .3, 0, .4, .1, 'relva')
    for i, (t, c, d) in enumerate((('ontem', 'coral', -1), ('hoje', 'amarelo', 1), ('amanhã', 'azul', 1))):
        z = .85 + i * .58
        with grupo(.75, .2, z, (0, 0, (-1) ** i * 6)):
            p = [(-.75, -.21), (.62, -.21), (.92, 0), (.62, .21), (-.75, .21)]; forma(p if d > 0 else [(-a, b) for a, b in p][::-1], .16, c, r=.03, rot=(90, 0, 0)); texto(t, .33, 'branco' if c != 'amarelo' else 'tinta', -.04 * d, -.17, -.09, prof=.04, r=.006)
    pip(-1.0, -.1, 0, .98, rot=(0, 0, 14), bra=(108, 20), bs='aberta', olhar=(.9, .5))
@capa('3/port/ortografia')
def _():
    for i, (t, c, x, y, z, r) in enumerate((('s', 'coral', -1.25, .1, 0, 10), ('z', 'azul', -.42, .25, 0, -8), ('x', 'verde', .4, .15, 0, 6), ('ch', 'laranja', -.85, .2, .72, -5), ('ão', 'violeta', 0, .2, .72, 9))):
        with grupo(x, y, z, (0, 0, r)): caixa(0, 0, 0, .7, .7, .7, c, r=.08); texto(t, .56 if len(t) < 2 else .44, 'branco', 0, -.36, .2, prof=.05, r=.008)
    with grupo(1.3, -.5, .95, (0, 24, -14)): toro(0, 0, 0, .48, .075, 'azule', rot=(90, 0, 0)); cilindro(0, 0, -1.12, .075, .68, 'coral', bis=.03); cilindro(0, .02, 0, .46, .03, 'gelo', rot=(90, 0, 0), **VID)
@capa('3/port/familia-palavras')
def _():
    tubo([(0, .2, 0), (.04, .2, .6), (0, .2, 1.2)], .2, 'madeirae', raios=[1.5, .9, .7])
    for x, y, z, r in ((0, .3, 1.75, .72), (-.72, .3, 1.5, .5), (.74, .3, 1.52, .52), (.3, .1, 2.15, .45), (-.36, .1, 2.1, .46)): esfera(x, y, z, r, 'verde', rug=.75, coat=.05)
    for t, x, y, z, c in (('A', -.85, -.25, 1.4, 'coral'), ('B', -.1, -.5, 1.72, 'amarelo'), ('C', .75, -.3, 1.45, 'azul'), ('D', .32, -.4, 2.2, 'rosa')): esfera(x, y, z, .24, c); texto(t, .3, 'branco', x, y - .23, z - .1, prof=.04, r=.006)
    for x, y, c in ((-1.3, -.4, 'coral'), (1.25, -.5, 'violeta'), (-.75, -.85, 'amarelo'), (.7, -.95, 'rosa')): tubo([(x, y, 0), (x, y, .3)], .025, 'verdee'); [esfera(x + .1 * math.cos(k * 1.257), y - .02, .36 + .1 * math.sin(k * 1.257), .07, c) for k in range(5)]; esfera(x, y - .06, .36, .06, 'amareloc')
@capa('3/port/ler-historias')
def _():
    livro(0, -.35, 0, 1.55, 'coral', rot=(0, 0, 0))
    with grupo(-.1, .05, .22, esc=.95):
        for x, h in ((-.62, 1.0), (.62, 1.0)): cilindro(x, 0, 0, .2, h, 'violetac', bis=.02); cone(x, 0, h, .27, .5, 'coral'); esfera(x, 0, h + .53, .05, 'amarelo')
        caixa(0, 0, 0, 1.05, .32, .72, 'violetac', r=.03); [caixa(-.42 + i * .21, 0, .7, .12, .32, .14, 'violetac', r=.02) for i in range(5)]; caixa(0, -.16, 0, .3, .04, .42, 'madeirae', r=.02); cilindro(0, .1, .7, .24, .8, 'violetac', bis=.02); cone(0, .1, 1.5, .32, .58, 'azul')
        tubo([(0, .1, 2.05), (0, .1, 2.3)], .015, 'cinza'); forma([(0, 0), (.3, .08), (0, .18)], .03, 'coral', r=.008, x=0, y=.1, z=2.12, rot=(90, 0, 0))
    arvore(-1.15, -.1, .7, .2, 'pinheiro'); arvore(1.1, 0, .72, .2); esfera(1.15, .5, 1.95, .28, 'amareloc', emis=.8); nuvem(-1.25, .4, 1.75, .55)
@capa('3/port/escrever-historias', elev=34)
def _():
    nota(.1, .25, 0, 2.1, 1.6, 'branco', (0, 0, 7)); lapis(.95, -.35, .16, 1.55, 'amarelo', rot=(58, 0, -42))
    for x, y, c, r in ((-1.25, -.5, 'coral', 14), (-.35, -.85, 'azul', -10), (.55, -.95, 'verde', 8)):
        with grupo(x, y, 0, (0, 0, r)): caixa(0, 0, 0, .66, .66, .66, c, r=.1)
    estrela(-1.17, -.86, .34, .19, 'amarelo', rot=(90, 0, 14), a=.05); coracao(-.41, -1.19, .33, .17, 'branco', rot=(90, 0, -10)); forma([(-.2, -.16), (.2, -.16), (.24, .16), (.1, .02), (0, .2), (-.1, .02), (-.24, .16)], .05, 'amarelo', r=.012, x=.6, y=-1.27, z=.33, rot=(90, 0, 8))
@capa('3/port/ler-informar', elev=34)
def _():
    with grupo(-.75, .35, 0, (0, 0, 10)):
        for i in range(4): caixa(0, i * .012, i * .05, 1.7, 1.15, .05, ('gelo', 'branco')[i % 2], r=.015)
        with grupo(0, .02, .2): texto('NOTÍCIAS', .26, 'tinta', 0, .32, .0, rot=(0, 0, 0), prof=.02, r=.003); caixa(-.42, -.12, 0, .7, .62, .015, 'azulc', r=.003); [caixa(.42, .1 - i * .13, 0, .68, .04, .012, 'cinza', r=.003) for i in range(5)]
    with grupo(.95, -.2, 0, (64, 0, -14)): caixa(0, .5, 0, 1.35, .95, .1, 'creme', r=.04); forma([(-.66, .97), (.66, .97), (0, .38)][::-1], .06, 'laranja', r=.02, z=.08); esfera(0, .48, .14, .12, 'coral', esc=(1, 1, .4))
    with grupo(-.75, -1.2, .36, (0, 72, 16), .8): torno([(.1, 0), (.12, .4), (.2, .7), (.46, 1.02), (.5, 1.05)], cor='coral'); cilindro(0, 0, -.16, .13, .2, 'branco'); cilindro(0, 0, .98, .42, .03, 'amarelo'); tubo([(.14, 0, .18), (.42, 0, .2), (.38, 0, .5), (.17, 0, .52)], .04, 'azule')
@capa('3/port/pontuacao-dialogo')
def _():
    balao_fala(-.72, .25, .75, 1.35, 1.15, 'azul', -1); texto('?', 1.1, 'branco', -.72, .06, .98, prof=.12); balao_fala(.8, -.1, .42, 1.25, 1.05, 'coral', 1); texto('!', 1.0, 'branco', .8, -.29, .62, prof=.12)
    esfera(-1.55, -.55, .12, .12, 'amarelo'); esfera(-1.2, -.6, .12, .12, 'amarelo'); esfera(-.85, -.65, .12, .12, 'amarelo'); caixa(.35, .75, .06, .8, .16, .16, 'verde', r=.07)
@capa('3/port/adverbios-quantificadores')
def _():
    with grupo(-1.05, -.1, 0, (0, 0, 20), .92): av_tartaruga()
    with grupo(.85, .1, .75, (0, 22, 0)):
        torno([(.24, 0), (.4, .25), (.44, .7), (.36, 1.15), (.18, 1.5), (0, 1.66)], cor='branco'); torno([(.365, 0), (.3, .22), (.18, .4), (0, .51)], z=1.15, cor='coral'); cilindro(0, -.4, .78, .17, .1, 'azulc', rot=(90, 0, 0), rug=.1); toro(0, -.42, .78, .17, .035, 'azule', rot=(90, 0, 0))
        for i in range(4):
            with grupo(0, 0, 0, (0, 0, 45 + i * 90)): forma([(.3, .5), (.66, .02), (.66, -.2), (.34, .08)][::-1], .08, 'coral', r=.03, y=.04, rot=(90, 0, 0))
        cilindro(0, 0, -.12, .2, .14, 'cinzae'); cone(0, 0, -.12, .19, .62, 'laranja', rot=(180, 0, 0), emis=2); cone(0, 0, -.12, .1, .4, 'amareloc', rot=(180, 0, 0), emis=3)
    nuvem(1.35, .4, .2, .5); nuvem(.5, .5, .15, .42)


# ===================== 3.º ano · Estudo do Meio =====================
@capa('3/em/digestao')
def _():
    tubo([(-.1, 0, 2.7), (-.08, 0, 2.2), (-.02, 0, 1.95)], .11, '#FF9DB0'); tubo([(-.02, 0, 1.98), (.32, 0, 1.75), (.36, 0, 1.3), (.02, 0, 1.0), (-.38, 0, 1.08), (-.55, 0, 1.18)], .3, '#FF7F98', raios=[.45, 1.25, 1.45, 1.35, .75, .45])
    q = [(-.55, 0, 1.18), (-.72, 0, .95), (-.4, -.05, .78), (.4, -.05, .8), (.55, -.05, .62), (.1, -.05, .55), (-.45, -.05, .5), (-.5, -.05, .3), (0, -.05, .28), (.5, -.05, .32), (.62, 0, .12)]; tubo(q, .115, '#FFB36B')
    olhos(.17, -.44, 1.5, .13); 
    with grupo(.06, 0, 0): boca('sorriso', -.45, 1.27, .1)
    maca(-1.35, -.3, 0, 1.25, trinca=True); 
    with grupo(1.3, -.25, .25, (0, 0, 20)): tubo([(0, 0, 0), (.1, 0, .25), (.12, 0, .6)], .13, 'laranja', raios=[.35, .9, 1.3]); [tubo([(.12, 0, .68), (.12 + .12 * d, .0, .98)], .03, 'verde') for d in (-1, 0, 1)]
@capa('3/em/respirar-circular')
def _():
    tubo([(0, 0, 2.75), (0, 0, 2.25), (0, 0, 1.9)], .13, 'branco'); [toro(0, 0, 2.05 + i * .15, .135, .035, 'azulc') for i in range(5)]
    for d in (1, -1):
        tubo([(0, 0, 1.92), (d * .25, 0, 1.72), (d * .5, 0, 1.5)], .08, 'branco')
        torno([(0, 0), (.4, .06), (.52, .3), (.48, .75), (.34, 1.2), (.14, 1.5), (0, 1.55)], x=d * .78, y=.05, z=.35, cor=mat(grad=('#F26C8A', '#FFB0BF')), rot=(0, -d * 7, 0), esc=(1, .72, 1))
    with grupo(.1, -.62, .5, (0, -12, 0)):
        coracao(0, 0, .42, .5, '#E5203A'); tubo([(-.12, .15, .75), (-.1, .15, 1.05), (.12, .15, 1.15), (.3, .15, 1.0)], .085, '#E5203A'); tubo([(.12, .1, .75), (.16, .1, 1.0)], .075, 'azul')
@capa('3/em/relevo-rios', podio=False, elev=27)
def _():
    rio = lambda v: .12 + .34 * math.sin(v * 2.6 + .4)
    def h(u, v):
        m = 1.55 * math.exp(-((u + .28) ** 2 + (v - .62) ** 2) / .1) + 1.0 * math.exp(-((u - .55) ** 2 + (v - .72) ** 2) / .07) + .62 * math.exp(-((u + .8) ** 2 + (v - .25) ** 2) / .06)
        b = .16 + .22 * max(0, (v + .5)) + m * (1 + .32 * ruido(u * 3, v * 3)); d = abs(u - rio(v)); b -= .2 * math.exp(-(d / .06) ** 2) * (1 if v < .55 else 0); c = max(0, min(1, (v + .72 + .1 * math.sin(u * 4)) / .16)); return b * c - .12 * (1 - c)
    def c(u, v, z):
        if v < .55 and abs(u - rio(v)) < .055 and z > -.08: return '#4CC3F5'
        return '#F6E2A8' if z < .1 else '#F7FBFF' if z > 1.15 + .15 * ruido(u * 6, v * 6) else '#9A7B5E' if z > .72 else mistura('#8CD867', '#4FAE4E', min(1, z / .7))
    terreno(h, 3.7, 3.0, c, n=170, fundo=-.42, corlado=lambda u, v, z: '#B07A4C'); caixa(0, -1.2, -.4, 3.68, .58, .42, '#43BDF2', r=.01, transm=.25, rug=.08)
    for x, y, s, t in ((-1.2, -.3, .42, 'bola'), (-.9, -.05, .36, 'pinheiro'), (1.3, .1, .42, 'pinheiro'), (1.05, -.2, .36, 'bola'), (1.5, -.35, .34, 'bola'), (-1.5, .05, .34, 'pinheiro')): arvore(x, y, s, .16, t)
    casa(-.35, -.45, .16, .34, rot=20); casa(.95, -.55, .13, .3, 'branco', 'azul', rot=-20)
@capa('3/em/seres-vivos', elev=20)
def _():
    cilindro(0, 0, 0, 2.15, .12, 'relva', bis=.05, rug=.9, coat=0)
    for a in range(9): t = a * .7; tubo([(-1.4 + .3 * math.cos(t), -.1 + .22 * math.sin(t), .1), (-1.4 + .42 * math.cos(t), -.1 + .3 * math.sin(t), .5 + .12 * (a % 3))], .045, ('verde', '#5CC46A', 'verdee')[a % 3], raios=[1.2, .3])
    with grupo(-.1, .05, .1, (0, 0, 6), .68): av_coelho()
    with grupo(1.35, .25, .1, (0, 0, -12), .88): av_raposa()
    seta(-1.02, -.75, .3, .62, 'amarelo'); seta(.3, -.75, .3, .62, 'amarelo')
@capa('3/em/luz-materiais', luz=.34)
def _():
    caixa(.15, 1.25, 0, 3.3, .14, 2.3, 'creme', r=.04, rug=.9, coat=0)
    with grupo(-.35, -.15, 0, (0, 0, 0), .55): av_coelho()
    with grupo(-1.15, -1.55, .5, (0, 0, -27)):
        with grupo(0, 0, 0, (-84, 0, 0)): cilindro(0, 0, -.75, .17, .85, 'azul', bis=.05); cilindro(0, 0, .1, .17, .3, 'amarelo', r2=.27, bis=.03); cilindro(0, 0, .39, .24, .03, 'amareloc', emis=9); caixa(0, .16, -.3, .1, .06, .18, 'coral', r=.02)
    l = bpy.data.lights.new('s', 'SPOT'); l.energy = 420; l.spot_size = math.radians(74); l.spot_blend = .25; l.shadow_soft_size = .035; l.color = rgb('#FFF0C8'); o = bpy.data.objects.new('s', l); bpy.context.scene.collection.objects.link(o); o.location = (-.92, -1.1, .55); o.rotation_euler = (Vector((.15, 1.25, 1.05)) - o.location).to_track_quat('-Z', 'Y').to_euler()
@capa('3/em/orientacao')
def _():
    with grupo(0, .25, .06, (0, 0, -8)): caixa(0, 0, 0, 3.0, 2.1, .05, 'creme', r=.02); [caixa(x, 0, .05, .03, 2.0, .01, 'azulc', r=.002) for x in (-1, 0, 1)]; [caixa(0, y, .05, 2.9, .03, .01, 'azulc', r=.002) for y in (-.5, .5)]; forma([(-1.3, -.8), (-.6, -.5), (-.4, .3), (-1.1, .8), (-1.4, .4)], .03, 'verdec', r=.01, z=.05, suave=True); tubo([(.4, -.9, .07), (.7, -.2, .07), (1.2, .1, .07), (1.3, .9, .07)], .05, 'agua')
    with grupo(-.15, -.35, .12, (30, 0, 0)):
        cilindro(0, 0, 0, .98, .3, 'laranja', bis=.09, n=96, metal=.25, rug=.3); cilindro(0, 0, .28, .84, .04, 'branco', bis=.01, n=96)
        for t, a, c in (('N', 90, 'coral'), ('E', 0, 'tinta'), ('S', 270, 'tinta'), ('O', 180, 'tinta')): w = math.radians(a); texto(t, .27, c, .62 * math.cos(w), .62 * math.sin(w) - .095, .33, rot=(0, 0, 0), prof=.03, r=.004)
        with grupo(0, 0, .4, (0, 0, 24)): forma([(-.1, 0), (.1, 0), (0, .55)], .06, 'coral', r=.015); forma([(-.1, 0), (0, -.55), (.1, 0)], .06, 'azulc', r=.015); cilindro(0, 0, 0, .07, .1, 'amarelo', bis=.02)
        toro(0, 1.08, .14, .15, .045, 'laranja', metal=.25, rug=.3)
    tubo([(1.25, .75, .1), (1.25, .75, 1.35)], .035, 'cinzae'); forma([(0, 0), (.62, .2), (0, .42)], .05, 'coral', r=.015, x=1.27, y=.77, z=.9, rot=(90, 0, 0))
@capa('3/em/passado')
def _():
    with grupo(-.85, -.1, 0, esc=1.12):
        for z in (0, 1.7): cilindro(0, 0, z, .52, .12, 'madeirae', bis=.04)
        for i in range(3): a = math.radians(90 + i * 120); cilindro(.42 * math.cos(a), .42 * math.sin(a), .1, .045, 1.62, 'madeira', bis=.01)
        torno([(0, .12), (.34, .14), (.4, .4), (.28, .72), (.05, .9), (.28, 1.08), (.4, 1.4), (.34, 1.66), (0, 1.69)], cor=mat('gelo', **VID)); torno([(0, .15), (.3, .17), (.33, .32), (.14, .5), (0, .58)], cor='laranja', rug=.9, coat=0); torno([(0, .93), (.2, 1.06), (.27, 1.18), (0, 1.14)], cor='laranja', rug=.9, coat=0); cilindro(0, 0, .5, .012, .46, 'laranja')
    with grupo(.95, .4, 0, esc=1.05):
        for x in (-.5, .5): cilindro(x, 0, 0, .26, 1.25, 'cinza', bis=.02, rug=.85); [caixa(x + .2 * math.cos(k * 1.047), .2 * math.sin(k * 1.047), 1.22, .13, .13, .16, 'cinza', r=.02, rot=(0, 0, k * 60)) for k in range(6)]
        caixa(0, .05, 0, .8, .3, .9, mistura('cinza', 'branco', .2), r=.02, rug=.85); [caixa(-.3 + k * .2, .05, .88, .11, .3, .14, 'cinza', r=.015) for k in range(4)]; caixa(0, -.12, 0, .34, .06, .5, 'madeirae', r=.03)
        tubo([(.5, 0, 1.3), (.5, 0, 1.95)], .02, 'madeirae'); forma([(0, 0), (.42, .06), (.42, .28), (0, .3)], .03, 'coral', r=.008, x=.5, y=.02, z=1.6, rot=(90, 0, 0))
    with grupo(.3, -.95, .02, (58, 0, 12)): caixa(0, .34, 0, .8, .7, .04, 'branco', r=.015); caixa(0, .4, .035, .68, .5, .015, '#C9A77C', r=.004); esfera(-.1, .38, .05, .11, '#8A6A47', esc=(1, 1, .2)); esfera(.14, .34, .05, .09, '#8A6A47', esc=(1, 1, .2))
@capa('3/em/ambiente')
def _():
    for i, (c, x) in enumerate((('verde', -1.38), ('azul', -.46), ('amarelo', .46), ('coral', 1.38))):
        with grupo(x, .2, 0, (0, 0, 0)):
            caixa(0, 0, .06, .76, .66, 1.05, c, r=.1); caixa(0, 0, 1.08, .84, .74, .17, mistura(c, 'preto', .2), r=.08); caixa(0, -.35, .86, .42, .05, .09, 'preto', r=.03); esfera(-.26, -.2, .07, .08, 'preto'); esfera(.26, -.2, .07, .08, 'preto')
            for k in range(3):
                a = math.radians(90 + k * 120)
                with grupo(.15 * math.cos(a), -.35, .5 + .15 * math.sin(a), (90, 0, 0)): forma([(-.11, -.05), (.03, -.05), (.03, -.1), (.13, 0), (.03, .1), (.03, .05), (-.11, .05)], .04, 'branco', r=.008, rot=(0, 0, k * 120 + 90))
    torno([(0, 0), (.1, 0), (.12, .3), (.1, .42), (.045, .52), (.045, .62)], -1.38, -.72, 0, 'verde', transm=.5, rug=.08); caixa(-.46, -.72, 0, .42, .3, .32, 'madeira', r=.03, rot=(0, 0, 14)); cilindro(.46, -.72, 0, .14, .4, 'cinza', metal=.7, rug=.3, sss=0); cilindro(1.38, -.72, 0, .09, .34, 'preto'); cilindro(1.38, -.72, .32, .05, .06, 'amarelo')
    arvore(0, 1.15, 1.7)


# ===================== 3.º ano · Inglês =====================
@capa('3/ing/home')
def _():
    caixa(0, .5, 0, 3.0, .1, 1.85, 'creme', r=.02); caixa(0, .05, 0, 3.0, 1.0, .09, 'madeira', r=.02); caixa(0, .05, .92, 3.0, 1.0, .08, 'madeira', r=.02)
    for x, c in ((-1.5, 'azulc'), (0, 'branco'), (1.5, 'azulc')): caixa(x, .05, 0, .09, 1.0, 1.85, c, r=.02)
    for x, z, c in ((-.75, .09, '#FFD8B8'), (.75, .09, '#CDEBFF'), (-.75, 1.0, '#E6DBFF'), (.75, 1.0, '#FFE1EC')): caixa(x, .43, z, 1.4, .04, .82, c, r=.01)
    with grupo(0, .55, 1.84, (90, 0, 0)): forma([(-1.75, 0), (1.75, 0), (0, 1.0)], 1.15, 'coral', r=.05)
    caixa(-.95, .15, .09, .72, .36, .2, 'verde', r=.07); caixa(-.95, .32, .09, .72, .12, .44, 'verde', r=.05); cilindro(-.3, .1, .09, .15, .22, 'madeirae'); cilindro(-.3, .1, .31, .02, .2, 'cinza'); cilindro(-.3, .1, .48, .14, .16, 'amareloc', r2=.08, emis=1.2)
    caixa(.45, .2, .09, .3, .36, .4, 'branco', r=.03); caixa(.78, .2, .09, .3, .36, .4, 'cinza', r=.03); caixa(1.2, .2, .09, .34, .38, .72, 'gelo', r=.05)
    caixa(-.95, .1, 1.0, .85, .5, .16, 'madeira', r=.03); caixa(-.95, .1, 1.14, .82, .48, .13, 'azul', r=.05); caixa(-1.24, .1, 1.24, .22, .36, .09, 'branco', r=.04)
    caixa(.85, .1, 1.0, .85, .42, .26, 'branco', r=.12); caixa(.85, .1, 1.2, .72, .3, .05, 'agua', r=.02); [esfera(.65 + i * .16, .05, 1.27, .06, 'branco') for i in range(3)]
@capa('3/ing/family')
def _():
    boneco(-1.5, .25, 0, 1.0, 'verde', 'pele1', 'cinza'); boneco(-.72, .3, 0, 1.18, 'azul', 'pele1', 'madeirae'); boneco(.12, .3, 0, 1.12, 'coral', 'pele2', '#4A2B18', longo=True); boneco(.88, .1, 0, .82, 'amarelo', 'pele1', '#4A2B18', longo=True); boneco(1.5, 0, 0, .62, 'violeta', 'pele2', 'madeirae'); coracao(0, .45, 2.05, .36)
@capa('3/ing/clothes')
def _():
    for x in (-1.75, 1.75): cilindro(x, .35, 0, .07, 2.35, 'madeira', bis=.02); cilindro(x, .35, 0, .28, .1, 'branco')
    tubo([(-1.75, .35, 2.25), (0, .35, 2.08), (1.75, .35, 2.25)], .02, 'cinzae')
    forma([(-.36, -.62), (.36, -.62), (.36, .2), (.62, .02), (.78, .3), (.4, .62), (.16, .62), (0, .5), (-.16, .62), (-.4, .62), (-.78, .3), (-.62, .02), (-.36, .2)], .16, 'coral', r=.06, x=-.85, y=.43, z=1.52, rot=(90, 0, 0)); estrela(-.85, .3, 1.5, .2, 'amarelo', a=.06)
    forma([(-.36, .62), (-.42, -.62), (-.08, -.62), (0, .12), (.08, -.62), (.42, -.62), (.36, .62)], .16, 'azul', r=.05, x=.62, y=.43, z=1.46, rot=(90, 0, 0)); forma([(-.1, .35), (.12, .35), (.12, -.12), (.32, -.2), (.32, -.36), (-.06, -.36), (-.12, -.2)][::-1], .12, 'verde', r=.05, x=1.35, y=.4, z=1.76, rot=(90, 0, 0))
    for x in (-1.15, -.55, .36, .88, 1.35): caixa(x, .35, 2.02, .06, .1, .2, 'amarelo', r=.015)
    with grupo(-.55, -.6, 0): torno([(0, .02), (.62, .02), (.6, .07), (.36, .1), (.35, .32), (.22, .46), (0, .48)], cor='amarelo'); toro(0, 0, .14, .355, .04, 'coral')
    for x, r in ((.55, 8), (1.0, -6)):
        with grupo(x, -.65, 0, (0, 0, r)): caixa(0, 0, 0, .3, .8, .1, 'branco', r=.05); caixa(0, -.05, .08, .28, .72, .16, 'violeta', r=.08); caixa(0, .2, .15, .28, .32, .24, 'violeta', r=.08); [caixa(0, -.12 + k * .1, .235, .2, .025, .02, 'branco', r=.006) for k in range(3)]
@capa('3/ing/food-farm')
def _():
    with grupo(-.75, .1, 0, (0, 0, 10), 1.0):
        def ex():
            for x, z, s in ((-.38, .95, .17), (.34, 1.18, .14), (.42, .5, .15)): esfera(x, -.33, z, s, 'preto', esc=(1, .45, 1.1))
            for d in (1, -1): cone(d * .22, 0, 1.28, .07, .22, 'creme', bis=.02, n=24, rot=(0, d * 20, 0)); esfera(d * .55, 0, 1.2, .16, 'preto', esc=(1.2, .5, .6), rot=(0, d * 15, 0))
        bicho('branco', '#FFC2CF', 'cinzae', 'x', nariz='#C9607A', barriga=False, extra=ex)
    with grupo(.9, .5, 0, esc=1.15): caixa(0, 0, 0, 1.25, .9, .85, 'tijolo', r=.03); forma([(-.72, 0), (.72, 0), (.5, .45), (0, .72), (-.5, .45)], 1.0, 'tinta', r=.03, y=.5, z=.82, rot=(90, 0, 0)); caixa(0, -.45, 0, .5, .05, .6, 'branco', r=.01); caixa(0, -.47, .03, .42, .05, .54, 'tijolo', r=.01); caixa(0, -.5, .29, .6, .03, .05, 'branco', r=.005, rot=(0, 48, 0))
    torno([(0, 0), (.19, 0), (.2, .05), (.2, .5), (.1, .68), (.1, .8), (.13, .82)], .55, -.75, 0, 'branco'); cilindro(.55, -.75, .8, .115, .08, 'azul'); maca(1.15, -.8, 0, .8); 
    with grupo(-.0, -.95, .0): torno([(0, 0), (.13, .03), (.17, .16), (.11, .34), (0, .42)], cor='creme')
@capa('3/ing/can-do')
def _():
    with grupo(-.35, 0, .02): caixa(0, 0, .22, 2.1, .52, .09, 'coral', r=.04); [cilindro(x, y, .13, .13, .1, 'amarelo', rot=(90, 0, 0), bis=.03) for x in (-.7, .7) for y in (-.18, .3)]; pip(0, .02, .31, .98, bra=(82, 82), bs='aberta', olhar=(.6, 0), rot=(0, 0, 10))
    bola(1.42, -.45, 0, .42); estrela(1.3, .5, 1.6, .24, 'amarelo'); estrela(-1.7, .4, 1.35, .18, 'azul')


# ===================== 7.º ano · Matemática =====================
@capa('7/mat/racionais')
def _():
    with grupo(-1.35, .25, 0):
        torno([(0, 0), (.3, .03), (.4, .3), (.3, .56), (.19, .7), (.19, 2.35), (.1, 2.52), (0, 2.55)], cor=mat('gelo', **VID)); esfera(0, 0, .3, .29, 'coral', rug=.2); cilindro(0, 0, .3, .1, 1.35, 'coral', bis=.02); [caixa(.24, -.08, .8 + i * .19, .16 if i % 2 else .24, .04, .03, 'branco', r=.008) for i in range(8)]
    caixa(.5, 0, .2, 3.0, .16, .1, 'branco', r=.04)
    for i in range(-3, 4):
        x = .5 + i * .44; caixa(x, 0, .12, .05, .2, .26, 'tinta' if i else 'amarelo', r=.015)
        if i: caixa(x, .02, .34, .34, .34, abs(i) * .34, 'coral' if i > 0 else 'azule', r=.05)
    texto('−', .6, 'azule', -.4, -.85, .06, prof=.2); texto('+', .6, 'coral', 1.4, -.85, .06, prof=.2); esfera(.5, -.75, .16, .16, 'amarelo')
@capa('7/mat/expressoes')
def _():
    for x, r in ((-1.45, 6), (-.72, -7)):
        with grupo(x, .2, 0, (0, 0, r)): caixa(0, 0, 0, .66, .66, .66, 'violeta', r=.08); texto('x', .56, 'branco', 0, -.345, .18, prof=.05, r=.008, fonte='bricolage-grotesque')
    texto('+', .8, 'branco', .02, .1, .1, prof=.2); [caixa(.55 + i * .42, .15, 0, .36, .36, .36, 'amarelo', r=.05) for i in range(3)]; caixa(.97, .15, .38, .36, .36, .36, 'coral', r=.05)
    texto('2x + 3', .85, 'branco', 0, 1.15, .95, prof=.24, fonte='bricolage-grotesque'); caixa(-1.05, -.75, 0, .9, .34, .2, 'turq', r=.05); caixa(.35, -.8, 0, .34, .34, .2, 'coral', r=.05); caixa(.75, -.8, 0, .34, .34, .2, 'coral', r=.05)
@capa('7/mat/equacoes')
def _():
    def cx(x, y, z, s=.38):
        caixa(x, y, z, s, s, s, 'violeta', r=.05); texto('x', s * .85, 'branco', x, y - s / 2 - .012, z + s * .27, prof=.04, r=.006, fonte='bricolage-grotesque')
    def esq(): cx(-.22, -.1, 0); cx(.2, -.1, 0); cilindro(-.05, .2, 0, .13, .22, 'amarelo', bis=.03); cilindro(.24, .22, 0, .13, .22, 'amarelo', bis=.03)
    def dir(): [cilindro(x, y, z, .13, .22, 'amarelo', bis=.03) for x, y, z in ((-.25, -.12, 0), (.03, -.18, 0), (.29, -.08, 0), (-.12, .15, 0), (.17, .18, 0), (-.1, -.05, .23), (.14, 0, .23))]
    balanca(0, .1, 0, 1.2, 0, esq, dir, 'azule')
@capa('7/mat/funcoes')
def _():
    caixa(0, .15, .25, 1.7, 1.1, 1.15, 'azule', r=.16); torno([(.14, 0), (.16, .16), (.42, .5), (.46, .5), (.2, .12), (.19, 0)], -.4, .15, 1.38, 'amarelo'); texto('f(x)', .52, 'branco', 0, -.43, .72, prof=.08, r=.01, fonte='bricolage-grotesque')
    engrenagem(.62, .15, 1.62, .34, 9, 'coral', .16, (90, 0, 0)); engrenagem(.2, .3, 1.78, .24, 8, 'turq', .16, (90, 0, 0), .2)
    tubo([(.8, .1, .55), (1.25, .05, .5), (1.4, -.1, .2)], .17, 'turq'); caixa(1.5, -.35, 0, .9, .9, .1, 'branco', r=.04); [caixa(1.32 + i * .26, -.4 + (i % 2) * .2, .1, .24, .24, .24, 'coral', r=.04) for i in range(3)]
    esfera(-.4, .1, 2.18, .17, 'coral'); esfera(-.95, -.5, .15, .15, 'coral'); esfera(-1.35, -.35, .15, .15, 'coral'); [cilindro(x, y, 0, .1, .27, 'cinzae') for x in (-.65, .65) for y in (-.2, .5)]
    for i in range(3): esfera(-.55 + i * .22, -.42, .5, .055, ('verde', 'amarelo', 'coral')[i], emis=.6)
@capa('7/mat/proporcionalidade')
def _():
    for i, (x, s) in enumerate(((-1.3, .62), (-.2, .86), (1.15, 1.12))):
        with grupo(x, .35, 0, esc=s): torno([(0, 0), (.36, 0), (.46, 1.2), (.49, 1.2), (.4, -.0)][:4], cor=mat('gelo', **VID), suave=False); torno([(0, .04), (.33, .04), (.41, .95), (0, .95)], cor='laranja', suave=False, rug=.2, emis=.3); tubo([(.1, 0, .3), (.32, 0, 1.65)], .035, 'coral')
        for k in range(i + 1):
            px = x + (k - i / 2) * .36; esfera(px, -.6, .17, .17, 'laranja', rug=.6); esfera(px, -.6, .335, .03, 'verdee')
@capa('7/mat/angulos')
def _():
    with grupo(0, .25, 1.25):
        for z in (-.55, .55): tubo([(-1.9, 0, z), (1.9, 0, z)], .085, 'branco', suave=False)
        t = math.radians(58); tubo([(-1.15 * math.cos(t) * 1.25, 0, -1.15 * math.sin(t) * 1.25), (1.15 * math.cos(t) * 1.25, 0, 1.15 * math.sin(t) * 1.25)], .085, 'azule', suave=False)
        for z in (-.55, .55):
            cx = z / math.tan(t)
            for a0, a1, c in ((0, 58, 'amarelo'), (58, 180, 'coral')): n = 14; forma([(.07, .05) if a0 == 0 else (0, .1)] + [(.44 * math.cos(math.radians(a0 + 6 + (a1 - a0 - 12) * i / n)), .44 * math.sin(math.radians(a0 + 6 + (a1 - a0 - 12) * i / n))) for i in range(n + 1)], .1, c, r=.02, x=cx, y=.05, z=z, rot=(90, 0, 0))
    with grupo(-.2, -.95, .02, (48, 0, 0)):
        P = [(math.cos(math.radians(a)) * .95, math.sin(math.radians(a)) * .95) for a in range(0, 181, 6)]; Q = [(math.cos(math.radians(a)) * .5, math.sin(math.radians(a)) * .5) for a in range(180, -1, -6)]; forma(P + [(-.95, -.12), (.95, -.12)], .07, 'turqc', r=.02, transm=.35, rug=.15); [caixa(.82 * math.cos(math.radians(a)), .82 * math.sin(math.radians(a)), .07, .16, .018, .012, 'tinta', r=.002, rot=(0, 0, a)) for a in range(0, 181, 15)]
@capa('7/mat/poligonos', elev=30)
def _():
    K = (('amarelo', .35), ('laranja', .7), ('amareloc', .5), ('laranja', .3), ('amarelo', .85), ('amareloc', .4), ('laranja', .55))
    for i, (c, h) in enumerate(K): a = math.radians(i * 60 + 30); d = 0 if i == 6 else .86; forma(poli_pts(6, .47), h, c, r=.05, x=d * math.cos(a), y=.25 + d * math.sin(a))
    forma(poli_pts(5, .42), .2, 'coral', r=.04, x=-1.55, y=-.55, z=.36, rot=(76, 0, 14)); forma(poli_pts(3, .48), .2, 'violeta', r=.04, x=1.55, y=-.55, z=.28, rot=(76, 0, -14)); forma(poli_pts(4, .42, 45), .2, 'turq', r=.04, x=0, y=-1.15, z=.3, rot=(76, 0, 0))
@capa('7/mat/semelhanca')
def _():
    for x, s in ((-1.45, .55), (-.5, .95), (1.05, 1.5)): casa(x, .1, 0, s, 'branco', 'coral', porta='azule')
@capa('7/mat/dados')
def _():
    with grupo(-.75, .35, 1.0, (0, 0, 0)):
        for a0, a1, c, e in ((0, 150, 'coral', 0), (150, 240, 'amarelo', .1), (240, 310, 'turq', 0), (310, 360, 'violeta', 0)):
            m = math.radians((a0 + a1) / 2); n = 20; A = [math.radians(a0 + 1.5 + (a1 - a0 - 3) * i / n) for i in range(n + 1)]; forma([(.95 * math.cos(a), .95 * math.sin(a)) for a in A] + [(.5 * math.cos(a), .5 * math.sin(a)) for a in A[::-1]], .34, c, r=.04, x=e * math.cos(m), y=.17, z=e * math.sin(m), rot=(90, 0, 0))
    for i, (h, c) in enumerate(((.55, 'amarelo'), (.95, 'coral'), (1.4, 'turq'), (1.95, 'violeta'))): caixa(.55 + i * .4, -.1, 0, .3, .3, h, c, r=.05)
    tubo([(.55, -.38, .75), (.95, -.38, 1.1), (1.35, -.38, 1.6), (1.75, -.38, 2.2)], .035, 'branco', suave=False); [esfera(.55 + i * .4, -.38, z, .075, 'branco') for i, z in enumerate((.75, 1.1, 1.6, 2.2))]
@capa('7/mat/probabilidades')
def _():
    dado(-.75, 0, 0, 1.05, 'branco', 'coral', (0, 0, 24), (5, 1, 3)); dado(.75, .35, .12, .95, 'coral', 'branco', (24, 14, -20), (6, 2, 4)); [cilindro(1.5, -.45, i * .1, .28, .09, 'amarelo', metal=.6, rug=.25, sss=0, bis=.02) for i in range(4)]
    with grupo(.35, -.95, .3, (78, 0, 10)): cilindro(0, 0, 0, .3, .07, 'amarelo', metal=.6, rug=.25, sss=0, bis=.02); estrela(0, 0, .06, .16, 'amareloc', rot=(0, 0, 0), a=.03)


# ===================== 7.º ano · Ciências Naturais =====================
AFR = [(-17, 15), (-16, 21), (-9, 31), (-6, 36), (10, 37), (11, 34), (20, 31), (32, 31), (35, 28), (37, 21), (43, 12), (51, 12), (48, 5), (41, -2), (40, -11), (35, -20), (35, -24), (32, -29), (27, -34), (18, -34), (15, -27), (12, -17), (13, -8), (9, -1), (9, 4), (5, 6), (-4, 5), (-8, 4), (-13, 9)]
AMS = [(-77, 8), (-72, 12), (-62, 10), (-52, 5), (-50, 0), (-44, -2), (-35, -6), (-39, -13), (-40, -21), (-48, -26), (-53, -33), (-58, -38), (-65, -42), (-66, -47), (-69, -52), (-74, -52), (-75, -46), (-73, -37), (-71, -28), (-70, -18), (-76, -14), (-81, -5), (-80, 1)]
@capa('7/cn/deriva-placas', podio=False, elev=44)
def _():
    cilindro(0, .1, 0, 2.15, .22, '#2E9BE6', bis=.08, n=128, rug=.25); e = .034
    forma([((x + 2) * e, (y + 2) * e) for x, y in AFR][::-1], .34, '#FFC24B', r=.05, x=.42, y=.1, z=.2); forma([((x + 56) * e, (y + 18) * e) for x, y in AMS][::-1], .34, '#FF7A5C', r=.05, x=-1.0, y=-.2, z=.2, rot=(0, 0, 4))
    seta(-1.32, -1.35, .62, .62, 'branco', rot=(70, 0, 180)); seta(.75, -1.42, .42, .62, 'branco', rot=(70, 0, 0)); tubo([(-.3, 1.75, .24), (-.22, .9, .24), (-.42, .15, .24), (-.3, -.7, .24), (-.38, -1.55, .24)], .05, 'lava', emis=2)
@capa('7/cn/limites-placas', podio=False)
def _():
    def corte(p, c, y=.75, a=1.6, r=.02, **k): return forma(p, a, c, r=r, y=y, rot=(90, 0, 0), **k)
    corte([(-2, 0), (2, 0), (2, .75), (-2, .75)], '#FF8A3D'); corte([(-2, .78), (-.35, .78), (.35, .42), (.85, -.05), (1.05, .12), (.5, .66), (-.1, 1.02), (-2, 1.02)], '#3D5A80', .77, 1.64); corte([(-.02, 1.05), (.42, .82), (2, .78), (2, 1.3), (1.5, 1.34), (1.2, 1.5), (.98, 1.85), (.86, 1.85), (.62, 1.42), (.3, 1.22)], '#8C6A4F', .77, 1.64); corte([(-2, 1.04), (-.12, 1.04), (.18, 1.2), (-2, 1.2)], '#4CC3F5', .75, 1.6, transm=.3)
    tubo([(.92, -.88, .3), (.88, -.88, .9), (.92, -.88, 1.8)], .05, 'lava', emis=2.5); [esfera(.92 + a, .05, 2.0 + b, r, 'cinza', rug=.95, coat=0) for a, b, r in ((0, 0, .15), (.14, .2, .2), (-.08, .36, .22), (.2, .5, .24))]
    seta(-1.75, -.95, 1.42, .75, 'branco'); seta(1.9, -.95, 1.62, .55, 'branco', rot=(90, 180, 0)); [arvore(x, y, .3, 1.3, 'pinheiro') for x, y in ((1.75, .2), (1.6, -.35), (1.85, -.15))]
@capa('7/cn/vulcanismo')
def _(): vulcao(0, .1, 0, 1.05); arvore(-1.6, -.7, .5, 0, 'pinheiro'); arvore(1.6, -.75, .55, 0, 'pinheiro'); arvore(1.3, -1.05, .4, 0, 'pinheiro')
@capa('7/cn/sismos', podio=False)
def _():
    caixa(-1.05, 0, -.1, 2.0, 1.9, .55, 'relva', r=.05, rug=.9, coat=0); caixa(1.08, 0, -.38, 2.0, 1.9, .55, 'relva', r=.05, rug=.9, coat=0); caixa(-1.05, 0, -.42, 1.98, 1.88, .36, 'terra', r=.03); caixa(1.08, 0, -.7, 1.98, 1.88, .36, 'terra', r=.03)
    with grupo(-1.05, .2, .45, (0, 5, 0)): casa(0, 0, 0, 1.0, rot=12)
    with grupo(1.1, .25, .14, (0, -11, 0)): casa(0, 0, 0, .9, 'branco', 'azul', rot=-10)
    with grupo(0, -1.05, 1.0): tubo([(-1.9 + i * .1, 0, .0 + .62 * math.exp(-((i - 21) / 6.5) ** 2) * math.sin(i * 1.55)) for i in range(39)], .045, 'coral', emis=.7)
    for r in (.5, .85, 1.2): tubo([(r * math.cos(math.radians(a)) + .02, -.98, -.25 + r * math.sin(math.radians(a)) * .45) for a in range(200, 341, 14)], .03, 'amarelo', emis=.8)
@capa('7/cn/interior-terra')
def _():
    def cunha(o, a0=0, a1=90):
        """Tira à esfera a fatia entre dois azimutes (corte limpo pelos dois planos)."""
        bm = bmesh.new(); bm.from_mesh(o.data); lay = bm.verts.layers.float_color
        for a in (a0, a1): n = Vector((-math.sin(math.radians(a)), math.cos(math.radians(a)), 0)); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=n)
        fora = [f for f in bm.faces if a0 < math.degrees(math.atan2(f.calc_center_median().y, f.calc_center_median().x)) % 360 < a1]; bmesh.ops.delete(bm, geom=fora, context='FACES'); bm.to_mesh(o.data); bm.free()
    with grupo(0, .1, 1.45, (0, 0, 228)):
        cunha(globo(0, 0, 0, 1.44, sub=6, rel=.02))
        for i, (r, c, e) in enumerate(((1.45, '#7A5B45', 0), (1.36, '#E8502E', .25), (1.02, '#FF8A2B', .45), (.74, '#FFC22E', .7))):
            P = [(r * math.sin(math.radians(k)), -r * math.cos(math.radians(k))) for k in range(0, 181, 4)]
            for az in (0, 90): forma(P, .02 + .02 * i, mat(c, emis=e, rug=.6), r=.004, rot=(90, 0, az), x=.0 if az == 0 else .01 + .02 * i, y=.01 + .02 * i if az == 0 else 0)
        esfera(0, 0, 0, .42, '#FFF3B0', emis=1.5)
@capa('7/cn/rochas')
def _():
    rocha(-1.15, .15, .5, .72, '#C9BDB3', 2, cor2='#5E5A60'); rocha(.25, .65, .42, .62, '#3A3F4A', 5, cor2='#23262E'); rocha(1.3, .1, .4, .56, '#F1EEF2', 9, cor2='#B8B2C4', rug=.3, coat=.5); rocha(-.35, -.8, .22, .36, '#B5654A', 12, esc=(1.3, 1, .6), cor2='#8A4633')
    for x, y, h, r, i in ((.55, -.6, .95, .16, 6), (.75, -.5, .7, .13, 22), (.4, -.48, .62, .12, -20), (.68, -.75, .5, .11, 30)):
        with grupo(x, y, 0, (0, i, 0)): cilindro(0, 0, 0, r, h * .72, '#A678F5', bis=.01, n=6, transm=.45, rug=.08); cilindro(0, 0, h * .72, r, h * .28, '#C5A5FF', r2=.01, bis=.004, n=6, transm=.45, rug=.08)
    with grupo(1.65, -.75, .08, (0, 78, 28)): cilindro(0, 0, -.7, .055, 1.25, 'madeira', bis=.02); caixa(0, 0, .5, .62, .15, .17, 'cinzae', r=.03, metal=.7, rug=.35)


# ===================== 7.º ano · Físico-Química =====================
def lua(x, y, z, r, cor='#CDD3DE'):
    m = mat('branco', vc=True, rug=.9, coat=0, sss=0); random.seed(4); CR = [(Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))).normalized(), random.uniform(.12, .36)) for _ in range(34)]
    def f(bm):
        bmesh.ops.create_icosphere(bm, subdivisions=6, radius=1); lay = bm.loops.layers.color.new('Cor'); H = {}
        for v in bm.verts:
            n = v.co.normalized(); h = 0
            for c, s in CR:
                d = (n - c).length / s
                if d < 1.25: h += (-.055 * (1 - d * d) if d < 1 else 0) + .02 * math.exp(-((d - 1) / .12) ** 2)
            v.co = n * r * (1 + h * .9); H[v] = h
        for fc in bm.faces:
            for lp in fc.loops: lp[lay] = (*mistura(cor, '#7F889B', max(0, min(1, -H[lp.vert] * 17))), 1)
    return _obj_(_bm_(f), m, (x, y, z))
@capa('7/fq/terra-lua', podio=False)
def _():
    with grupo(-.55, 0, 1.2): globo(0, 0, 0, 1.05, rot=(0, 23, -100)); 
    toro(-.55, 0, 1.2, 2.05, .018, 'branco', rot=(76, 0, 0), emis=.6); lua(1.38, -.45, 1.55, .36); esfera(1.7, 1.6, 2.85, .55, 'amarelo', emis=3)
    for x, z, s in ((-2.1, 2.6, .1), (.6, 2.75, .08), (2.4, .7, .09), (-2.3, .5, .07), (.9, .1, .06)): estrela(x, .6, z, s, 'amareloc', a=.05)
@capa('7/fq/gravidade', podio=False, chao=-.12)
def _():
    lua(0, .3, -2.15, 2.6)['fundo'] = 1; pip(-.35, -.15, .38, .92, bra=(120, 30), bs='aberta', olhar=(.9, .8), folha=False); esfera(-.35, -.17, 1.35, .86, 'gelo', **VID); toro(-.35, -.15, .72, .56, .075, 'branco')
    maca(1.0, -.3, 1.55, .72); [tubo([(1.0 + d, -.3, 2.3), (1.0 + d, -.3, 2.62)], .022, 'branco') for d in (-.18, 0, .18)]; tubo([(-1.5, .1, .28), (-1.5, .1, 1.7)], .03, 'cinza'); forma([(0, 0), (.62, 0), (.62, .4), (0, .4)], .04, 'coral', r=.015, x=-1.48, y=.12, z=1.28, rot=(90, 0, 0)); globo(1.75, 2.2, 2.6, .5, sub=5, rot=(0, 20, -90))
@capa('7/fq/substancias-misturas')
def _():
    with grupo(-1.0, .15, 0):
        torno([(0, 0), (.55, 0), (.6, .06), (.6, 1.25), (.5, 1.4), (.5, 1.52)], cor=mat('gelo', **VID)); random.seed(3)
        for i in range(70): a, r = random.uniform(0, 6.28), .46 * random.random() ** .5; esfera(r * math.cos(a), r * math.sin(a), .12 + i * .0155, .095, ('coral', 'amarelo', 'verde', 'violeta')[i % 4], n=20)
        cilindro(0, 0, 1.5, .54, .14, 'madeira', bis=.04)
    frasco(.55, .35, 0, 1.25, 'turq', .72, 'erlen'); frasco(1.4, -.1, 0, 1.0, 'violeta', .6, 'copo')
    with grupo(.25, -.85, .36, (82, 0, 0)): forma(poli_pts(4, .4), .07, 'coral', r=.02); forma(poli_pts(4, .32), .06, 'branco', r=.015, z=.03); texto('!', .4, 'preto', 0, -.14, .1, rot=(0, 0, 0), prof=.02, r=.003)
@capa('7/fq/solucoes')
def _():
    for i, (c, s) in enumerate((('#CDEBFF', .95), ('#8CCBFF', 1.02), ('#3D8BFF', 1.1), ('#1A46C2', 1.18))): frasco(-1.5 + i * 1.0, .1 + .12 * (i % 2), 0, s, c, .66, 'erlen')
    with grupo(-.35, -.95, .06, (0, 0, 20)): esfera(-.42, 0, .06, .17, 'cinza', esc=(1.3, 1, .4), metal=.8, rug=.25, sss=0); tubo([(-.28, 0, .07), (.55, 0, .12)], .03, 'cinza', metal=.8, rug=.25); [esfera(-.42 + .1 * math.cos(k * 2.4), .08 * math.sin(k * 2.4), .13, .04, 'azul') for k in range(6)]
    [mab(.75 + i * .19, -.95 + (i % 2) * .1, 0, 1, 1, 1, .15, 'branco') for i in range(3)]
@capa('7/fq/estados')
def _():
    for x, y, r, s in ((-1.3, .2, 14, .72), (-.95, -.55, -12, .5)):
        with grupo(x, y, 0, (0, 0, r)): caixa(0, 0, 0, s, s, s, '#CFF0FF', r=s * .12, alfa=.5, rug=.1, coat=.4, sss=0); esfera(s * .12, -s * .1, 0, s * .1, 'branco', alfa=.5, sss=0); esfera(-s * .18, 0, s * .15, s * .06, 'branco', alfa=.5, sss=0)
    with grupo(.0, .1, 0): torno([(0, 0), (.4, 0), (.44, .05), (.5, 1.05), (.53, 1.05)], cor=mat('gelo', **VID), suave=False); torno([(0, .04), (.38, .04), (.45, .8), (0, .8)], cor='#4CC3F5', suave=False, rug=.06)
    torno([(0, 0), (.16, .02), (.25, .2), (.2, .42), (.07, .7), (0, .85)], .32, -.8, .0, '#4CC3F5', transm=.3, rug=.05)
    nuvem(1.32, .15, 1.35, 1.05); [tubo([(1.05 + i * .27, .1, .15), (1.12 + i * .27, .1, .4), (1.0 + i * .27, .1, .62), (1.08 + i * .27, .1, .88)], .045, 'branco', raios=[.5, 1, 1, .4]) for i in range(3)]
@capa('7/fq/massa-volumica')
def _():
    caixa(0, .1, 0, 3.1, 1.5, 1.75, 'gelo', r=.05, **VID); caixa(0, .1, .04, 3.0, 1.4, 1.2, '#7FDBFF', r=.02, rug=.05, coat=0, sss=0, alfa=.34)
    with grupo(-1.0, -.1, .92, (0, 6, 12)): caixa(0, 0, 0, .55, .55, .55, 'madeira', r=.05)
    with grupo(-.05, .1, .72, (0, -5, -14)): caixa(0, 0, 0, .56, .56, .56, '#E3F7FF', r=.07)
    caixa(.75, -.1, .05, .52, .52, .52, 'cinzae', r=.04, metal=.8, rug=.3, sss=0, rot=(0, 0, 20)); caixa(1.15, .35, .05, .46, .46, .46, 'amarelo', r=.04, metal=.8, rug=.25, sss=0, rot=(0, 0, -10)); esfera(.2, -.2, 1.32, .2, 'coral')
@capa('7/fq/separacao')
def _():
    caixa(-.75, .35, 0, 1.0, .75, .1, 'cinzae', r=.04); cilindro(-1.05, .4, .08, .05, 2.5, 'cinza', metal=.7, rug=.3, sss=0); tubo([(-1.05, .4, 1.85), (-.35, .35, 1.85)], .045, 'cinza', metal=.7, rug=.3); toro(0, .3, 1.85, .38, .04, 'cinza', metal=.7, rug=.3)
    torno([(.05, 0), (.06, .5), (.5, 1.1), (.53, 1.1)], 0, .3, 1.2, mat('gelo', **VID), suave=False); torno([(0, .62), (.42, 1.12), (.45, 1.12), (.02, .56)], 0, .3, 1.2, 'branco', suave=False, rug=.95, coat=0); torno([(0, .66), (.3, 1.0), (0, 1.0)], 0, .3, 1.2, '#A9744A', suave=False)
    frasco(0, .3, 0, 1.0, '#6FD0F7', .5, 'copo'); torno([(0, 0), (.05, .03), (.06, .08), (0, .2)], 0, .3, 1.0, '#6FD0F7'); frasco(1.25, .0, 0, 1.05, '#A9744A', .55, 'copo'); [esfera(1.25 + .2 * math.cos(i * 2.4), .2 * math.sin(i * 2.4), .5, .08, '#7A4F2E') for i in range(6)]
@capa('7/fq/transformacoes')
def _():
    frasco(.95, .1, 0, 1.35, 'coral', .6, 'erlen'); [esfera(.95 + a, .1, b, r, '#FFC2BC', rug=.4) for a, b, r in ((0, 1.55, .19), (.16, 1.7, .16), (-.17, 1.68, .17), (.02, 1.86, .2), (.3, 1.5, .12), (-.3, 1.45, .13), (.36, 1.25, .1), (-.36, 1.2, .1))]
    with grupo(-1.05, .15, 0): prato(0, 0, 0, .5, 'cinza'); torno([(0, 0), (.24, 0), (.24, .92), (.18, .98), (0, .95)], z=.05, cor='creme', suave=False, sss=.3); tubo([(0, 0, .98), (.01, 0, 1.12)], .018, 'preto'); torno([(0, 0), (.12, .08), (.16, .22), (.1, .42), (0, .66)], z=1.06, cor='laranja', emis=3.2); torno([(0, 0), (.06, .06), (.08, .14), (0, .32)], z=1.08, y=-.09, cor='amareloc', emis=5)
    with grupo(-.05, -.85, .08, (0, 84, 18)): cilindro(0, 0, -.6, .06, 1.0, '#B4572A', bis=.01, rug=.95, coat=0); cilindro(0, 0, .4, .15, .07, '#C9692F', bis=.02, rug=.95, coat=0); cone(0, 0, -.6, .06, .2, '#B4572A', rot=(180, 0, 0), bis=.005)


# ===================== 7.º ano · Geografia =====================
@capa('7/geo/coordenadas')
def _():
    torno([(0, 0), (.72, 0), (.7, .08), (.2, .18), (.1, .3), (.1, .5), (0, .5)], cor='madeirae'); R = 1.12
    with grupo(0, 0, 1.68, (0, 23, 0)):
        with grupo(0, 0, 0, (0, 0, -75)):
            globo(0, 0, 0, R, sub=6)
            for la in (-60, -30, 0, 30, 60): r = (R + .032) * math.cos(math.radians(la)); toro(0, 0, (R + .032) * math.sin(math.radians(la)), r, .014 if la else .026, 'branco' if la else 'coral')
            for lo in range(0, 180, 30): toro(0, 0, 0, R + .03, .012, 'branco', rot=(90, 0, lo))
            d = Vector((math.cos(math.radians(39)) * math.cos(math.radians(-9)), math.cos(math.radians(39)) * math.sin(math.radians(-9)), math.sin(math.radians(39)))); e = d.to_track_quat('Z', 'Y').to_euler()
            with grupo(*(d * R), [math.degrees(a) for a in e]): cone(0, 0, .02, .1, .34, 'coral', rot=(180, 0, 0)).location.z = .36; esfera(0, 0, .43, .16, 'coral'); esfera(0, 0, .53, .07, 'branco')
        toro(0, 0, 0, R + .2, .045, 'amarelo', rot=(90, 0, 0), metal=.4, rug=.3); [esfera(0, 0, s * (R + .2), .07, 'amarelo') for s in (1, -1)]
@capa('7/geo/tempo-clima')
def _():
    esfera(-1.15, .5, 2.15, .48, 'amarelo', emis=.9)
    for i in range(10): a = i * math.pi / 5; tubo([(-1.15 + .62 * math.cos(a), .5, 2.15 + .62 * math.sin(a)), (-1.15 + .8 * math.cos(a), .5, 2.15 + .8 * math.sin(a))], .055, 'amarelo')
    nuvem(.55, .2, 2.0, 1.25, 'cinza' if 0 else 'gelo'); [torno([(0, 0), (.06, .04), (.075, .1), (.03, .22), (0, .28)], x, .1, z, 'agua', rug=.1) for x, z in ((.0, 1.25), (.36, 1.0), (.72, 1.28), (1.08, 1.05), (.54, .68), (.18, .78))]
    casa(-.55, -.1, 0, .85, 'branco', 'coral', rot=12); arvore(1.15, .1, .75, 0, 'pinheiro')
    with grupo(-1.6, -.35, 0): torno([(0, 0), (.15, .02), (.2, .16), (.14, .3), (.09, .36), (.09, 1.25), (0, 1.32)], cor=mat('gelo', **VID)); esfera(0, 0, .16, .14, 'coral'); cilindro(0, 0, .2, .045, .65, 'coral')
@capa('7/geo/climas-biomas', podio=False, elev=28)
def _():
    for a, c in ((45, '#F2D08A'), (135, '#4FAE4E'), (225, '#8FD9A8'), (315, '#F3FAFF')):
        n = 16; A = [math.radians(a - 44 + 88 * i / n) for i in range(n + 1)]; m = math.radians(a); forma([(.05 * math.cos(m), .05 * math.sin(m))] + [(2.0 * math.cos(t), 2.0 * math.sin(t)) for t in A], .32, c, r=.05)
    with grupo(.85, .8, .3): torno([(.13, 0), (.15, .4), (.13, .85), (0, 1.0)], cor='verde'); tubo([(.1, 0, .42), (.34, 0, .45), (.36, 0, .75)], .075, 'verde'); tubo([(-.1, 0, .3), (-.3, 0, .34), (-.32, 0, .6)], .07, 'verde'); esfera(.62, .3, .05, .3, '#E3B768', esc=(1.5, 1, .5), rug=.9, coat=0)
    with grupo(-.95, .85, .3): arvore(0, 0, 1.25, 0, 'palmeira'); arvore(.4, -.35, .75, 0, 'bola', 'verdee'); arvore(-.48, .1, .8, 0, 'bola', 'verdee')
    for x, y, h in ((-1.25, -.55, .75), (-.7, -.5, .95), (-.95, -1.05, .7)): arvore(x, y, h, .3, 'pinheiro', 'verdee')
    with grupo(1.0, -.62, .3, (0, 0, 10), .55): av_pinguim()
    rocha(.5, -1.15, .38, .3, '#DDF3FF', 3, (1.2, 1, 1), 'branco', rug=.2)
@capa('7/geo/relevo', podio=False, elev=26)
def _():
    for i, c in enumerate(('#2F9E62', '#5CBB5A', '#9BCB57', '#E8CF6A', '#D99A4E', '#A86B42', '#F7F3EE')):
        P = []; f = 1 - i / 7.6
        for k in range(48): t = k * 2 * math.pi / 48; n = ruido(math.cos(t) * 1.1 + i * .13, math.sin(t) * 1.1, 2.2, 3); r = 2.05 * f * (1 + .24 * n); P.append((r * math.cos(t) * 1.05 + i * .045, r * math.sin(t) * .82 + i * .05))
        forma(P, .27, c, r=.045, z=i * .255, suave=False)
    tubo([(.3, .3, 1.75), (.3, .3, 2.5)], .03, 'cinzae'); forma([(0, 0), (.5, .17), (0, .34)], .05, 'coral', r=.015, x=.32, y=.32, z=2.12, rot=(90, 0, 0))
@capa('7/geo/rios-litoral', podio=False, elev=27)
def _():
    def h(u, v):
        costa = .08 + .16 * math.sin(v * 3.1) + .06 * math.sin(v * 7); t = max(0, min(1, (costa - u) / (.1 if v > -.1 else .5))); a = .95 if v > -.1 else .22; b = -.32 + (a + .32 + .12 * ruido(u * 3, v * 3)) * (t * t * (3 - 2 * t))
        d = abs(v + .52 + .1 * math.sin(u * 5)); return b - (.3 * math.exp(-(d / .07) ** 2) if u < .3 else 0)
    terreno(h, 3.8, 2.9, lambda u, v, z: '#F4DFA6' if z < .26 and v < 0 or z < .12 else '#A9795A' if z < .74 and v > -.12 and u > -.2 else '#74C365', n=170, fundo=-.6, corlado=lambda u, v, z: '#9C6B48'); caixa(0, 0, -.58, 3.78, 2.88, .62, '#3FB9F2', r=.01, transm=.3, rug=.07)
    with grupo(-.35, .85, .92): [cilindro(0, 0, i * .22, .2 - i * .018, .22, ('branco', 'coral')[i % 2], r2=.2 - (i + 1) * .018, bis=.005) for i in range(5)]; cilindro(0, 0, 1.1, .17, .06, 'tinta'); cilindro(0, 0, 1.16, .1, .18, 'amareloc', emis=3); cone(0, 0, 1.34, .16, .2, 'coral')
    with grupo(1.25, -.55, .04, (0, 0, 25), .8): forma([(-.42, .14), (.42, .14), (.26, -.12), (-.28, -.12)][::-1], .3, 'coral', r=.04, y=.15, z=.1, rot=(90, 0, 0)); cilindro(0, 0, .2, .02, .82, 'madeirae'); forma([(.04, .1), (.42, .12), (.04, .74)], .03, 'branco', r=.008, z=.22, rot=(90, 0, 0)); forma([(-.04, .14), (-.04, .66), (-.3, .14)], .03, 'amarelo', r=.008, z=.22, rot=(90, 0, 0))
    [arvore(x, y, s, z, 'pinheiro') for x, y, s, z in ((-1.4, 1.0, .5, .9), (-1.1, .65, .42, .9), (-1.6, .5, .4, .9))]


# ===================== 7.º ano · História =====================
@capa('7/hist/atenas', podio=False)
def _():
    rocha(0, .35, -1.0, 2.0, '#CBB393', 8, (1.25, .95, .58), '#A88C68', ang=.2); cilindro(0, .3, -.1, 1.9, .16, '#D8C3A0', bis=.06, rug=.9, coat=0); templo(0, .35, .06, 1.02, 6, 4, '#FFF3DC', True, '#E8C98F'); [arvore(x, y, s, .06, 'bola', '#7FA65A') for x, y, s in ((-1.55, -.45, .42), (1.55, -.4, .45), (1.7, .25, .36))]
@capa('7/hist/cultura-grega')
def _():
    with grupo(-.85, .1, 0, esc=1.35):
        torno([(0, 0), (.2, 0), (.22, .05), (.12, .12), (.3, .42), (.38, .72), (.32, 1.0), (.14, 1.18), (.12, 1.42), (.2, 1.5), (.18, 1.52)], cor='tijolo')
        for z, r, c in ((.44, .315, 'preto'), (.52, .345, 'preto'), (.92, .355, 'preto'), (1.0, .33, 'preto')): toro(0, 0, z, r, .016, c)
        for i in range(12): a = i * math.pi / 6; esfera(.375 * math.cos(a), .375 * math.sin(a), .72, .06, 'preto', esc=(.5, .5, 1.5), rot=(0, 0, math.degrees(a)))
        for d in (1, -1): tubo([(d * .13, 0, 1.38), (d * .36, 0, 1.3), (d * .36, 0, 1.0), (d * .33, 0, .92)], .035, 'preto')
    with grupo(.75, -.05, .95, (4, 0, -10)):
        torno([(0, -.52), (.22, -.48), (.42, -.25), (.5, .1), (.46, .42), (.28, .6), (0, .66)], cor='#F6E3B8', esc=(1, .42, 1))
        for d in (1, -1): esfera(d * .19, -.2, .16, .11, 'preto', esc=(1.1, .3, .7)); tubo([(d * .08, -.24, .34), (d * .2, -.23, .4), (d * .34, -.17, .33)], .03, '#B98B4B')
        esfera(0, -.21, -.2, .19, 'preto', esc=(1.15, .3, .62)); torno([(0, 0), (.06, .02), (.05, .2), (0, .3)], 0, -.23, -.04, '#EBD19A'); [esfera(-.4 + i * .1, -.06 - .14 * math.sin(i * math.pi / 8), .58 + .06 * math.sin(i * math.pi / 8), .1, '#B98B4B') for i in range(9)]
        cilindro(0, .05, -.95, .05, .5, 'madeirae'); cilindro(0, .05, -.97, .26, .07, 'madeirae')
    coluna(1.55, .75, 0, 1.75, .19, 'creme', 'jonica'); [esfera(.1 + .5 * math.cos(math.radians(a)), -1.0, .08 + 0 * a, .085, 'verde', esc=(1.5, .7, .5), rot=(0, 0, a + 60)).__setattr__('location', (.1 + .5 * math.cos(math.radians(a)), -.95 + .28 * math.sin(math.radians(a)), .08)) for a in range(-60, 241, 20)]
@capa('7/hist/roma', podio=False, elev=30)
def _():
    cilindro(0, .1, -.1, 2.1, .14, '#DCC294', bis=.05, rug=.9, coat=0, n=128); c = '#F0D7AC'
    for n, (z, R, A) in enumerate(((.04, 1.6, .55), (.68, 1.57, .52), (1.28, 1.54, .5))):
        for i in range(28):
            a = math.radians(i * 360 / 28 + 6); 
            if n == 2 and 200 < math.degrees(a) % 360 < 318 or n == 1 and 236 < math.degrees(a) % 360 < 300: continue
            caixa(R * math.cos(a), .1 + R * .86 * math.sin(a), z, .3, .15, A, c, r=.02, rot=(0, 0, math.degrees(math.atan2(math.sin(a) / .86, math.cos(a))))); forma([(-.21, 0), (.21, 0), (.21, .12), (-.21, .12)], .3, mistura(c, 'branco', .2), r=.015, x=R * math.cos(a) * 1.0, y=.1 + R * .86 * math.sin(a), z=z + A - .02, rot=(90, 0, math.degrees(math.atan2(math.sin(a) / .86, math.cos(a))) + 90)).location = (R * math.cos(a) + .14 * math.cos(a), .1 + R * .86 * math.sin(a) + .14 * math.sin(a), z + A - .04)
    for i, r in enumerate((1.3, 1.08, .86)): torno([(r - .2, 0), (r, 0), (r, .52 - i * .16), (r - .2, .52 - i * .16)], 0, .1, .04, mistura(c, 'ocre', .12 * i), suave=False, esc=(1, .86, 1), n=96)
    torno([(0, 0), (.66, 0), (.66, .06), (0, .06)], 0, .1, .04, '#E3BE7C', suave=False, esc=(1, .86, 1))
@capa('7/hist/romanizacao', podio=False, elev=26)
def _():
    caixa(0, .3, -.12, 3.7, 2.7, .16, '#9CC86B', r=.05, rug=.9, coat=0)
    with grupo(-.55, .65, 0):
        caixa(0, 0, 0, 1.9, 1.15, .55, '#CDB48C', r=.03); [coluna(-.75 + i * .375, y, .55, 1.0, .085, '#F5EAD6', 'corintia') for i in range(5) for y in ((-.42, .42) if i < 5 else ())]; caixa(0, -.42, 1.84, 1.85, .28, .14, '#F5EAD6', r=.02); caixa(0, .42, 1.84, 1.85, .28, .14, '#F5EAD6', r=.02)
        for i in range(4): caixa(.0, -.62 - i * .1, 0, .9, .12, .44 - i * .11, '#DCC7A2', r=.015)
    random.seed(5)
    for i in range(15):
        for j in range(3): caixa(1.5 - i * .06 - j * .24 + random.uniform(-.015, .015) + .2, -1.0 + i * .19, .02, .21, .17, .07, mistura('cinza', '#8C8371', random.random() * .7), r=.03, rot=(0, 0, 18 + random.uniform(-5, 5)))
    cilindro(1.62, -.25, 0, .13, .72, '#EFE3CB', bis=.04); texto('VII', .16, 'terra', 1.62, -.385, .42, prof=.02, r=.003); [arvore(x, y, s, 0, 'bola', '#7FA65A') for x, y, s in ((-1.6, -.45, .5), (.75, 1.35, .6), (-1.65, 1.3, .55))]
@capa('7/hist/cristianismo')
def _():
    with grupo(-.75, .4, 0, esc=1.05):
        caixa(0, .1, 0, 1.25, 1.3, .85, '#F4E6CB', r=.03); forma([(-.72, 0), (.72, 0), (0, .5)], 1.36, 'tijolo', r=.03, y=.78, z=.84, rot=(90, 0, 0)); caixa(-.92, -.1, 0, .46, .46, 1.65, '#EAD7B2', r=.03); cilindro(-.92, -.1, 1.64, .38, .4, 'tijolo', r2=.01, n=4, rot=(0, 0, 45), bis=.02); caixa(-.92, -.1, 2.05, .035, .035, .3, 'amarelo', r=.008); caixa(-.92, -.1, 2.2, .18, .035, .035, 'amarelo', r=.008)
        with grupo(0, -.56, 0): caixa(0, 0, 0, .34, .06, .4, 'madeirae', r=.02); cilindro(0, .03, .4, .17, .06, 'madeirae', rot=(90, 0, 0), bis=.01); cilindro(0, .02, .98, .15, .05, 'azul', rot=(90, 0, 0), bis=.01)
    with grupo(.95, -.45, .05, (28, 0, -10)):
        caixa(0, 0, 0, 1.0, 1.15, .04, 'creme', r=.01); [cilindro(-.62, y, .06, .1, 1.24, '#E9D2A2', rot=(0, 90, 0), bis=.02) for y in (.6, -.6)]; [cilindro(x, y, .06, .055, .16, 'madeirae', rot=(0, 90, 0), bis=.02) for y in (.6, -.6) for x in (-.76, .6)]
        [caixa(0, .4 - i * .13, .04, .75 - .12 * (i % 3), .035, .012, 'terra', r=.003) for i in range(7)]
    with grupo(.35, .75, 0, esc=.95): torno([(0, 0), (.24, 0), (.2, .08), (.1, .14), (.1, .3), (.34, .42), (.36, .5), (0, .56)], cor='ocre', metal=.5, rug=.35); torno([(0, 0), (.09, .06), (.12, .17), (.07, .32), (0, .48)], 0, 0, .55, 'laranja', emis=3.4)


# ===================== 7.º ano · Português =====================
@capa('7/port/texto-narrativo')
def _():
    livro(0, -.2, 0, 1.6, 'azule'); random.seed(2)
    for j in range(3): tubo([(-1.15 + i * .23, -.35 + j * .32, .36 + .07 * math.sin(i * 1.6 + j)) for i in range(11)], .1, ('#4CC3F5', '#2E9BE6', '#7BD6FA')[j], rug=.15)
    with grupo(-.1, 0, .5, (0, -7, 8), 1.05):
        forma([(-.62, .3), (.68, .34), (.44, -.06), (-.4, -.06)][::-1], .42, 'madeira', r=.05, y=.21, rot=(90, 0, 0)); cilindro(-.02, 0, .25, .035, 1.5, 'madeirae'); forma([(-.45, 0), (.45, 0), (.38, .72), (-.38, .72)], .04, 'branco', r=.012, y=-.06, z=.55, rot=(90, 0, 0), suave=False); forma([(0, 0), (.36, .1), (0, .2)], .03, 'coral', r=.008, z=1.58, rot=(90, 0, 0)); forma([(-.12, -.12), (.12, -.12), (.12, .12), (-.12, .12)], .02, 'coral', r=.004, y=-.1, z=.92, rot=(90, 45, 0))
    esfera(1.05, .55, 1.85, .28, 'amareloc', emis=1.0); nuvem(-1.1, .5, 1.75, .55)
@capa('7/port/funcoes-sintaticas')
def _():
    tubo([(-2.1, -.2, .04), (2.1, -.2, .04)], .03, 'cinza', suave=False); tubo([(-2.1, .3, .04), (2.1, .3, .04)], .03, 'cinza', suave=False); [caixa(-2.0 + i * .31, .05, 0, .12, .72, .04, 'madeirae', r=.01) for i in range(14)]
    with grupo(1.25, .05, .1):
        caixa(0, 0, .16, 1.0, .5, .16, 'tinta', r=.04); cilindro(-.05, 0, .52, .24, .58, 'azule', rot=(0, 90, 0), bis=.04); caixa(-.28, 0, .28, .42, .5, .72, 'azule', r=.05); caixa(-.28, 0, 1.0, .54, .62, .08, 'amarelo', r=.03); cilindro(.38, 0, .7, .07, .3, 'tinta', r2=.12); [esfera(.45 - i * .14, 0, 1.18 + i * .16, .1 + i * .035, 'branco', rug=.9, coat=0) for i in range(3)]
        [cilindro(x, y, .14, .15, .07, 'amarelo', rot=(90, 0, 0), bis=.02) for x in (-.3, .3) for y in (-.2, .29)]; caixa(-.28, -.25, .66, .24, .03, .2, 'azulc', r=.02)
    for i, (t, c) in enumerate((('S', 'amarelo'), ('V', 'turq'), ('CD', 'violeta'))):
        with grupo(.18 - i * .98, .05, .1): caixa(0, 0, .16, .84, .52, .62, c, r=.07); texto(t, .42, 'tinta' if c == 'amarelo' else 'branco', 0, -.275, .32, prof=.04, r=.006, fonte='bricolage-grotesque'); [cilindro(x, y, .14, .14, .07, 'tinta', rot=(90, 0, 0), bis=.02) for x in (-.26, .26) for y in (-.2, .29)]; caixa(.49, 0, .24, .16, .08, .06, 'cinzae', r=.01)
@capa('7/port/texto-poetico')
def _():
    with grupo(-.55, .1, 0):
        torno([(0, 0), (.46, 0), (.52, .1), (.48, .42), (.3, .58), (.2, .64), (.2, .76), (.27, .8)], cor=mat('#223A7A', alfa=.8, rug=.05, sss=0)); 
        with grupo(.05, 0, .6, (0, 24, 0)):
            tubo([(0, 0, -.2), (.02, 0, .7), (.12, 0, 1.6), (.3, 0, 2.1)], .022, 'branco'); P = [(.0, .45), (.2, .62), (.36, 1.0), (.44, 1.5), (.42, 1.95), (.32, 2.25), (.16, 1.98), (.02, 1.6), (-.1, 1.15), (-.1, .75)]; forma(P, .035, 'coral', r=.012, y=.02, rot=(90, 0, 0), suave=True)
    with grupo(.85, -.1, 0): tubo([(0, 0, 0), (.05, 0, .5), (0, 0, 1.0)], .035, 'verdee'); [esfera(.05 + d * .16, 0, .45 + .12 * d, .16, 'verde', esc=(1.2, .5, .35), rot=(0, -d * 25, 0)) for d in (1, -1)]; [torno([(0, 0), (.14 + i * .05, .05), (.2 + i * .05, .2), (.17 + i * .055, .36 - i * .03)], 0, 0, 1.0 - i * .02, ('#C2183C', '#E5304F', '#FF5D74')[i]) for i in range(3)]
    esfera(1.15, .9, 2.05, .36, 'amareloc', emis=.9); esfera(1.32, .62, 2.12, .32, mat('#FFA59D', rug=.9, coat=0)); [estrela(x, .8, z, s, 'amareloc', a=.05) for x, z, s in ((.35, 2.3, .1), (-1.5, 2.0, .12), (-1.25, 1.3, .08))]
    with grupo(.1, -.9, .02, (0, 0, -6)): caixa(0, 0, 0, 1.5, .62, .03, 'creme', r=.01); [caixa(-.1 - .08 * (i % 2), .18 - i * .12, .03, .95 - .18 * (i % 2), .03, .01, 'terra', r=.002) for i in range(4)]
@capa('7/port/verbos-modos')
def _():
    engrenagem(-.85, .35, 1.0, .92, 14, 'violeta', .3); engrenagem(.72, .3, .78, .68, 11, 'amarelo', .3, giro=.14); engrenagem(.55, .32, 2.0, .5, 9, 'turq', .3, giro=.2); cilindro(-.85, .2, 1.0, .26, .36, 'branco', rot=(90, 0, 0), bis=.04); cilindro(.72, .15, .78, .19, .36, 'branco', rot=(90, 0, 0), bis=.04); cilindro(.55, .17, 2.0, .15, .36, 'branco', rot=(90, 0, 0), bis=.04)
    relogio(1.6, -.35, 0, .52, 10, 10, 'coral', numeros=False); caixa(-.35, -.75, 0, 1.4, .42, .34, 'azule', r=.07); [(tubo([(-.8 + i * .45, -.75, .3), (-.8 + i * .45 + (-1) ** i * .1, -.75, .68)], .035, 'cinza'), esfera(-.8 + i * .45 + (-1) ** i * .1, -.75, .72, .09, c)) for i, c in enumerate(('coral', 'amarelo', 'turq'))]
@capa('7/port/texto-dramatico')
def _():
    caixa(0, .3, 0, 3.4, 1.6, .24, 'madeira', r=.04); caixa(0, 1.0, .24, 3.2, .08, 1.95, 'azule', r=.02)
    for d in (1, -1):
        for i in range(5): cilindro(d * (1.52 - i * .15), .3 + .06 * (i % 2), .24, .1, 2.0, '#D7263D', bis=.01, rug=.85, coat=0)
    for i in range(12): torno([(0, -.24), (.12, -.2), (.17, 0), (.15, .14)], -1.5 + i * .273, .16, 2.12, '#D7263D', rug=.85, coat=0)
    caixa(0, .25, 2.2, 3.5, .4, .2, 'amarelo', r=.05, metal=.3, rug=.35)
    for x, c, b, r in ((-.45, 'amarelo', 1, 10), (.48, 'azulc', -1, -10)):
        with grupo(x, -.05, 1.18, (0, r, 0)):
            torno([(0, -.5), (.24, -.44), (.4, -.12), (.42, .2), (.32, .36), (0, .42)], cor=c, esc=(1, .4, 1)); [esfera(d * .16, -.155, .1, .085, 'preto', esc=(1.2, .3, .8)) for d in (1, -1)]; tubo([(-.17, -.13, -.18 + .07 * b), (0, -.165, -.18 - .07 * b), (.17, -.13, -.18 + .07 * b)], .035, 'preto')
    [estrela(x, .85, z, .1, 'amareloc', a=.04) for x, z in ((-.22, 1.7), (.3, 1.6), (.02, .7), (.72, .6), (-.74, .62))]
@capa('7/port/oracoes')
def _():
    for x, c, t in ((-1.4, 'azule', 'A'), (1.4, 'violeta', 'B')): caixa(x, .15, 0, .95, .95, 1.15, c, r=.1); texto(t, .7, 'branco', x, -.345, .34, prof=.07, r=.01, fonte='bricolage-grotesque')
    n = 16; forma([(-.98, .85), (-.98, 1.08), (.98, 1.08), (.98, .85), (.78, .85)] + [(.78 * math.cos(math.pi * i / n), .05 + .72 * math.sin(math.pi * i / n)) for i in range(n + 1)] + [(-.78, .85)] if 0 else [(-.95, 1.1), (.95, 1.1), (.95, .5)] + [(.8 * math.cos(math.pi * i / n), .28 + .6 * math.sin(math.pi * i / n)) for i in range(n + 1)] + [(-.95, .5)], .6, 'amarelo', r=.04, y=.45, rot=(90, 0, 0)); texto('porque', .4, 'branco', 0, .1, 1.18, prof=.14, fonte='bricolage-grotesque', r=.012)
    with grupo(-1.4, .15, 1.15, esc=.42): bicho('#FF7A2F', 'branco', '#3B2A2A', 'bico')
    with grupo(1.4, .15, 1.15, esc=.42): bicho('#2FBF8F', '#F9F0B8', '#1E8F6A', 'redonda')
    tubo([(-1.0 + i * .2, -.55, .12 + .04 * math.sin(i * 1.7)) for i in range(11)], .16, '#4CC3F5', rug=.12)
@capa('7/port/escrita', elev=36)
def _():
    nota(-.25, .1, 0, 2.2, 1.7, 'branco', (0, 0, 8), 7); [toro(-1.24 + .02 * i, -.55 + i * .2, .06, .09, .022, 'cinza', rot=(90, 0, 12), metal=.8, rug=.3) for i in range(8)]
    lapis(.45, -.3, .14, 1.6, 'azule', rot=(54, 0, -36)); rocha(1.45, -.75, .24, .26, 'branco', 7, (1, 1, .9), 'cinza', ang=.6)
    with grupo(1.5, .65, 0): torno([(0, 0), (.32, 0), (.36, .08), (.36, .62), (.31, .62), (.3, .1), (0, .1)], cor='amarelo'); toro(.42, 0, .34, .17, .045, 'amarelo', rot=(90, 0, 0)); cilindro(0, 0, .5, .3, .02, '#5B3218', bis=.004); [tubo([(-.08 + i * .16, 0, .7), (-.02 + i * .16, 0, .85), (-.1 + i * .16, 0, 1.0), (-.04 + i * .16, 0, 1.18)], .025, 'branco', raios=[.5, 1, 1, .3]) for i in range(2)]
@capa('7/port/classes-palavras')
def _():
    caixa(0, .4, 0, 2.7, .9, 2.3, 'madeira', r=.06); K = ('coral', 'amarelo', 'turq', 'violeta', 'verde', 'azule', 'laranja', 'rosa', 'azul')
    for i, c in enumerate(K):
        x, z = -.85 + (i % 3) * .85, 1.57 - (i // 3) * .72; o = .5 if i == 4 else .16 if i in (0, 8) else 0; caixa(x, .02 - o / 2, z, .78, .3 + o, .62, c, r=.045); esfera(x, -.17 - o, z + .3, .055, 'branco')
        if i == 4: caixa(x, -.17, z + .5, .62, .46, .14, 'preto', r=.02)
    for t, x, y, z, c, r in (('A', -.18, -.25, 1.5, 'branco', 12), ('b', .16, -.35, 1.62, 'amareloc', -14), ('?', .02, -.3, 1.95, 'coral', 6)): texto(t, .42, c, x, y, z, rot=(90, r, 0), prof=.14)


# ===================== 7.º ano · Inglês =====================
@capa('7/ing/past-simple')
def _():
    with grupo(-.6, .2, 0, (0, 0, 14)):
        caixa(0, 0, 0, 1.1, 1.0, .14, '#8E1224', r=.03); caixa(0, 0, .12, 1.0, .9, 2.1, '#E0243C', r=.05); caixa(0, 0, 2.2, 1.12, 1.02, .26, '#E0243C', r=.06); torno([(0, .24), (.3, .2), (.55, .06), (.56, 0)], z=2.44, cor='#E0243C', esc=(1, .92, 1))
        caixa(0, -.5, 2.24, .9, .04, .16, 'creme', r=.01); texto('TELEPHONE', .13, 'preto', 0, -.525, 2.275, prof=.01, r=.002)
        for i in range(3):
            for j in range(5): caixa(-.27 + i * .27, -.46, .42 + j * .33, .22, .04, .27, '#CFEFFF', r=.015, rug=.1); caixa(.5, -.27 + i * .27, .42 + j * .33, .04, .22, .27, '#CFEFFF', r=.015, rug=.1)
    with grupo(1.05, -.35, .05): relogio(0, 0, 0, .82, 7, 5, 'azule', False); toro(0, 0, 1.28, .12, .03, 'amarelo', rot=(90, 0, 0)); [toro(.1 + i * .13, .0, 1.42 + .05 * math.sin(i), .07, .018, 'amarelo', rot=(90 if i % 2 else 20, 0, 0)) for i in range(5)]
@capa('7/ing/comparatives')
def _():
    for x, h, c, t in ((0, 1.05, 'amarelo', '1'), (-1.15, .7, 'azul', '2'), (1.15, .42, 'coral', '3')): caixa(x, .2, 0, 1.1, 1.0, h, c, r=.07); texto(t, .52 if h > .5 else .36, 'branco', x, -.325, h / 2 - .17 if h > .5 else .09, prof=.06, r=.01, fonte='bricolage-grotesque')
    with grupo(0, .2, 1.05, esc=.82): av_raposa()
    with grupo(-1.15, .2, .7, esc=.68): av_coelho()
    with grupo(1.15, .2, .42, esc=.56): av_tartaruga()
@capa('7/ing/future-plans')
def _():
    with grupo(-.55, 0, .1, (0, 0, 12)):
        caixa(0, 0, 0, 1.7, .62, 1.2, 'coral', r=.13); caixa(0, 0, .55, 1.74, .66, .08, mistura('coral', 'preto', .25), r=.03); tubo([(-.3, 0, 1.18), (-.28, 0, 1.4), (.28, 0, 1.4), (.3, 0, 1.18)], .055, 'tinta'); [caixa(x, 0, 0, .13, .66, 1.24, 'amarelo', r=.03) for x in (-.55, .55)]; estrela(0, -.33, .32, .17, 'branco', a=.04); cilindro(.02, -.32, .92, .14, .04, 'turq', rot=(90, 0, 0)); [esfera(x, y, -.03, .08, 'preto') for x in (-.6, .6) for y in (-.2, .2)]
    with grupo(1.0, .35, 1.9, (0, -18, 24), .92):
        torno([(0, -.85), (.1, -.8), (.2, -.4), (.23, .1), (.2, .5), (.1, .72), (0, .78)], cor='branco', rot=(0, 90, 0)); forma([(-.12, 0), (.2, 0), (-.1, 1.0), (-.3, 1.0)], .06, 'azul', r=.02); forma([(-.12, 0), (-.3, -1.0), (-.1, -1.0), (.2, 0)], .06, 'azul', r=.02); forma([(-.8, .1), (-.5, .1), (-.72, .5), (-.88, .5)], .05, 'coral', r=.015, y=.025, rot=(90, 0, 0)); forma([(-.8, -.32), (-.65, -.32), (-.52, 0), (-.65, .32), (-.8, .32)], .04, 'azul', r=.012, z=.05); [esfera(-.3 + i * .16, -.2, .07, .035, 'azule') for i in range(5)]
    nuvem(.2, .5, 2.35, .42); nuvem(1.5, .1, 1.0, .5); [esfera(.1 - i * .2, .25, 1.72 - i * .05 - .0 * i, .045 - i * .006, 'branco') for i in range(4)]
@capa('7/ing/food-health', elev=26)
def _():
    torno([(0, 0), (.4, 0), (.5, .06), (.95, .5), (1.0, .56), (.92, .54), (.45, .12), (0, .1)], -.45, .15, 0, 'azul'); random.seed(8)
    for i in range(16): a, r = i * 2.4, .16 * i ** .5; esfera(-.45 + r * math.cos(a), .15 + r * math.sin(a), .5 + .08 * math.sin(i * 2), .19, ('#7BD15A', '#5CBB5A', '#9BE07A')[i % 3], esc=(1.2, 1, .5), rot=(random.uniform(-30, 30), random.uniform(-30, 30), i * 50), rug=.6)
    for x, y, z in ((-.75, -.15, .66), (-.2, -.25, .68), (-.4, .35, .74)): esfera(x, y, z, .15, 'coral', rug=.2)
    [cilindro(x, y, z, .15, .05, '#D9F5B0', bis=.015, rot=(r, 10, 0)) for x, y, z, r in ((-.5, -.4, .6, 40), (-.05, .1, .72, 14), (-.85, .2, .68, 20))]
    maca(1.2, -.35, 0, .95); 
    with grupo(1.2, .6, 0): torno([(0, 0), (.26, 0), (.28, .06), (.28, 1.1), (.13, 1.32), (.13, 1.45)], cor=mat('#BFEAFF', alfa=.45, rug=.05, sss=0)); cilindro(0, 0, 1.45, .15, .16, 'azul'); torno([(.29, 0), (.292, .4)], z=.4, cor='branco', suave=False)
    with grupo(.35, -.95, .1, (0, 82, 24)): torno([(0, -.55), (.07, -.4), (.13, .1), (.12, .3), (0, .36)], cor='laranja'); [tubo([(0, 0, .34), (.12 * d, .05 * d, .62)], .035, 'verde') for d in (-1, 0, 1)]
@capa('7/ing/places', elev=24)
def _():
    caixa(0, -.55, 0, 3.9, .8, .05, 'cinzae', r=.02, rug=.9, coat=0); [caixa(-1.6 + i * .64, -.55, .05, .34, .06, .01, 'branco', r=.002) for i in range(6)]
    for x, h, c, t in ((-1.35, 1.5, 'creme', 'coral'), (-.3, 1.9, 'azulc', 'azule'), (.75, 1.35, 'rosac', 'violeta')):
        caixa(x, .4, 0, .95, .8, h, c, r=.04); caixa(x, .4, h - .02, 1.03, .88, .1, t, r=.03); caixa(x, -.02, .06, .72, .05, .5, '#CFEFFF', r=.02, rug=.1); [caixa(x - .36 + i * .18, -.14, .66, .17, .34, .06, ('branco', t)[i % 2], r=.02, rot=(22, 0, 0)) for i in range(5)]
        [caixa(x + d * .24, 0, .95 + k * .42, .24, .05, .26, '#CFEFFF', r=.02, rug=.1) for d in (1, -1) for k in range(int((h - .9) / .42))]
    with grupo(-1.0, -.8, .08, esc=.82): caixa(0, 0, 0, 1.45, .5, .95, '#E0243C', r=.09); [caixa(-.52 + i * .26, -.25, z, .21, .03, .2, '#CFEFFF', r=.02, rug=.1) for i in range(5) for z in (.26, .64)]; [cilindro(x, y, .02, .13, .07, 'preto', rot=(90, 0, 0), bis=.02) for x in (-.45, .45) for y in (-.21, .28)]; caixa(0, -.255, .5, 1.3, .02, .07, 'amarelo', r=.006)
    with grupo(1.55, -.05, 0): cilindro(0, 0, 0, .045, 1.05, 'preto'); caixa(0, 0, 1.0, .24, .2, .62, 'preto', r=.05); [esfera(0, -.1, 1.5 - i * .19, .075, c, emis=1.4) for i, c in enumerate(('coral', 'amarelo', 'verde'))]
    arvore(1.7, .7, .9)


# ===================== 7.º ano · Francês =====================
def boina(x, y, z, s, c):
    with grupo(x, y, z, (0, 10, 0), s): esfera(0, 0, 0, .36, c, esc=(1.1, 1.05, .38), rug=.9, coat=0); cilindro(0, 0, .1, .03, .09, c)
@capa('7/fr/famille')
def _():
    boneco(-1.2, .25, 0, 1.2, 'azule', 'pele1', 'madeirae'); boina(-1.2, .25, 1.6, 1.15, 'coral'); boneco(-.2, .3, 0, 1.12, 'coral', 'pele1', '#6B3F1F', longo=True); boina(-.2, .3, 1.5, 1.05, 'azule'); boneco(.68, .05, 0, .82, 'amarelo', 'pele2', '#4A2B18', longo=True); boneco(1.38, -.05, 0, .66, 'turq', 'pele1', 'madeirae'); boina(1.38, -.05, .9, .7, 'violeta')
    [coracao(x, .3, z, s, 'branco') for x, z, s in ((.75, 1.75, .26), (1.2, 1.5, .15), (.3, 2.05, .16))]
@capa('7/fr/quotidien')
def _():
    relogio(-.7, .1, 0, 1.08, 7, 30, 'amarelo')
    with grupo(.95, .1, 0): torno([(0, 0), (.32, 0), (.34, .05), (.36, .72), (.32, .72), (.3, .08), (0, .08)], cor='turq'); [(tubo([(a, 0, .1), (a * 2.1, 0, 1.25)], .035, c), caixa(a * 2.15, -.02, 1.15, .1, .12, .34, 'branco', r=.03, rot=(0, a * 60, 0))) for a, c in ((-.12, 'coral'), (.13, 'azul'))]
    with grupo(1.45, -.6, .09, (0, 0, 20)): torno([(0, -.4), (.1, -.38), (.14, 0), (.15, .3), (.0, .3)], cor='branco', rot=(0, 90, 0), esc=(1, 1, 1)); cilindro(-.38, 0, 0, .075, .14, 'coral', rot=(0, -90, 0))
    esfera(-1.75, .7, 2.05, .3, 'amarelo', emis=1); esfera(1.35, .8, 2.1, .3, 'gelo', emis=.6); esfera(1.5, .55, 2.17, .26, mat('#F571B0', rug=.9, coat=0))
@capa('7/fr/loisirs')
def _():
    bola(-1.2, .1, 0, .5)
    with grupo(.35, .35, 0): tubo([(-.52, 0, .72), (-.5, 0, 1.3), (0, 0, 1.62), (.5, 0, 1.3), (.52, 0, .72)], .06, 'azule'); [cilindro(d * .56, 0, .62, .27, .2, 'azul', rot=(0, d * 90, 0), bis=.06) for d in (1, -1)]; [cilindro(d * .44, 0, .62, .23, .1, 'preto', rot=(0, d * 90, 0), bis=.04) for d in (1, -1)]
    with grupo(1.35, -.3, .02, (24, 0, -16)):
        forma([(-.5, .22), (0, .3), (.5, .22), (.66, -.22), (.5, -.36), (.3, -.12), (-.3, -.12), (-.5, -.36), (-.66, -.22)][::-1], .2, 'violeta', r=.07, suave=True); [esfera(x, y, .2, .055, c) for x, y, c in ((.36, .1, 'coral'), (.46, 0, 'amarelo'), (.26, 0, 'verde'), (.36, -.1, 'azul'))]; caixa(-.36, 0, .17, .26, .08, .06, 'preto', r=.02); caixa(-.36, 0, .17, .08, .26, .06, 'preto', r=.02)
    with grupo(-.35, -.85, .02): caixa(0, 0, .16, 1.35, .38, .06, 'coral', r=.028); [cilindro(x, y, .09, .09, .07, 'amarelo', rot=(90, 0, 0), bis=.02) for x in (-.45, .45) for y in (-.12, .2)]
    for x, z in ((-.5, 1.75), (1.35, 1.6)): esfera(x, .3, z, .11, 'branco', esc=(1.25, .8, .9)); caixa(x + .1, .3, z, .04, .04, .5, 'branco', r=.01); caixa(x + .2, .3, z + .4, .22, .05, .1, 'branco', r=.02, rot=(0, 18, 0))
@capa('7/fr/nourriture', elev=28)
def _():
    with grupo(-.25, .5, .2, (0, 0, 8)): torno([(0, -1.5), (.12, -1.42), (.21, -1.0), (.22, 1.0), (.12, 1.42), (0, 1.5)], cor='#E3A352', rot=(0, 90, 0), rug=.6); [esfera(-1.0 + i * .5, -.03, .17, .2, '#F6D9A0', esc=(.42, .8, .3), rot=(0, 0, 38), rug=.9) for i in range(5)]
    with grupo(-.95, -.5, .2, (0, 0, -8)):
        for i in range(7): t = (i - 3) / 3; a = t * 1.15; r = .3 * (1 - .62 * abs(t) ** 1.4); esfera(.62 * math.sin(a), -.62 * math.cos(a) + .55, r * .62, r, '#E0913A', esc=(.72, 1.05, .85), rot=(0, 0, math.degrees(a)), rug=.45)
    with grupo(.72, -.55, 0, (0, 0, 24)): forma([(0, 0), (1.05, -.36), (1.05, .36)], .48, '#FFD24A', r=.04); [esfera(x, y, z, r, '#E8B424', n=20) for x, y, z, r in ((.55, -.19, .28, .08), (.8, -.27, .14, .1), (.9, -.3, .36, .06), (.6, .05, .47, .09), (.85, .12, .47, .07))]
    for i, c in enumerate(('#FF9EC0', '#A7E8C3', '#C7B2FF')): cilindro(.05, -1.0, i * .21, .19, .08, c, bis=.035); cilindro(.05, -1.0, .075 + i * .21, .165, .05, 'creme', bis=.01); cilindro(.05, -1.0, .115 + i * .21, .19, .08, c, bis=.035)
@capa('7/fr/maison-ville')
def _():
    with grupo(-.55, .25, 0):
        for sx in (1, -1):
            for sy in (1, -1): tubo([(sx * .72, sy * .6, 0), (sx * .46, sy * .4, .55), (sx * .3, sy * .27, 1.0), (sx * .16, sy * .15, 1.75), (sx * .05, sy * .05, 2.75)], .075, '#7C86B8', raios=[1.6, 1.2, 1, .8, .5])
        for z, w in ((.62, 1.08), (1.12, .74), (2.0, .34)): caixa(0, 0, z, w, w * .88, .1, '#99A3D3', r=.02)
        for z0, w0, z1, w1 in ((1.22, .27, 1.98, .13), (2.1, .12, 2.7, .05)):
            for k in range(4): z = z0 + (z1 - z0) * k / 4; y = z0 + (z1 - z0) * (k + 1) / 4; a = w0 + (w1 - w0) * k / 4; b = w0 + (w1 - w0) * (k + 1) / 4; tubo([(-a, -a, z), (b, -b, y)], .02, '#99A3D3', suave=False); tubo([(a, -a, z), (-b, -b, y)], .02, '#99A3D3', suave=False)
        forma([(-.5, .02)] + [(.5 * math.cos(math.pi - math.pi * i / 12), .5 * math.sin(math.pi * i / 12)) for i in range(13)] + [(.42 * math.cos(math.pi * i / 12), .42 * math.sin(math.pi * i / 12)) for i in range(13)], .06, '#99A3D3', r=.01, y=-.44, z=.12, rot=(90, 0, 0)); cilindro(0, 0, 2.72, .02, .3, '#7C86B8')
    with grupo(1.1, .15, 0): caixa(0, 0, 0, 1.15, .85, .95, 'creme', r=.03); forma([(-.62, 0), (.62, 0), (.42, .48), (-.42, .48)], .92, 'azule', r=.03, y=.46, z=.94, rot=(90, 0, 0)); [caixa(x, -.43, z, .22, .05, .3, 'azulc', r=.02) for x in (-.33, .33) for z in (.55,)]; caixa(0, -.43, 0, .28, .05, .48, 'coral', r=.03); [caixa(x, -.42, 1.06, .2, .1, .24, 'creme', r=.03) for x in (-.24, .24)]; caixa(-.33, -.44, .05, .26, .06, .34, 'azulc', r=.02); caixa(.33, -.44, .05, .26, .06, .34, 'azulc', r=.02)
    arvore(-1.6, -.35, .62); arvore(1.7, -.65, .5)


# ===================== Revisões do 1.º período =====================
def rotulo3(t, tam, cor, x, y, z, **k): return texto(t, tam, cor, x, y, z, prof=k.pop('prof', .04), r=k.pop('r', .006), **k)
def cruz(a, w): return [(a, -w), (a, w), (w, w), (w, a), (-w, a), (-w, w), (-a, w), (-a, -w), (-w, -w), (-w, -a), (w, -a), (w, -w)]
@capa('3/mat/rev-numeros')
def _():
    for x, h, c, t, cx, b in ((-1.16, .72, 'azul', '2.º', 'branco', av_gato), (0, 1.08, 'amarelo', '1.º', 'tinta', av_tartaruga), (1.16, .5, 'coral', '3.º', 'branco', av_coelho)):
        caixa(x, .1, 0, 1.1, .95, h, c, r=.07); rotulo3(t, .4, cx, x, -.39, h / 2 - .13)
        with grupo(x, .1, h, esc=.54): b()
@capa('3/mat/rev-contas')
def _():
    with grupo(-.95, .35, .86, (0, 0, 8)): forma(cruz(.72, .27), .4, 'coral', r=.08, y=.2, rot=(90, 0, 0)); olhos(.16, -.22, .1, .13); boca('sorriso', -.22, -.14, .13)
    with grupo(.92, .35, .86, (0, 0, -8)): caixa(0, 0, -.28, 1.5, .4, .56, 'azul', r=.12); olhos(.2, -.22, .07, .13); boca('sorriso', -.22, -.14, .13)
    caixa(0, -.85, 0, 3.4, .42, .12, 'branco', r=.04); [caixa(-1.5 + i * .3, -.85, .12, .035, .3, .02, 'tinta', r=.004) for i in range(11)]
    for a, b, h, c in ((-1.5, -.3, .5, 'verde'), (-.3, .6, .42, 'laranja'), (.6, 1.5, .42, 'violeta')): seta3((a, -.85, .16), (b, -.85, .16), c, .04, 2.4, ((a + b) / 2, -.85, .16 + h))
@capa('3/mat/rev-calendario')
def _():
    with grupo(-.2, .4, .06, (-11, 0, 7)):
        caixa(0, 0, 0, 2.6, .12, 2.1, 'branco', r=.08); caixa(0, -.02, 1.58, 2.6, .13, .56, 'coral', r=.08); rotulo3('JANEIRO', .32, 'branco', 0, -.1, 1.7)
        [toro(-1.0 + i * .4, 0, 2.14, .1, .025, 'cinzae', rot=(0, 90, 0)) for i in range(6)]
        for j in range(5):
            for i in range(7):
                if j * 7 + i > 3 and j * 7 + i < 35: caixa(-1.02 + i * .34, -.07, 1.3 - j * .29, .27, .05, .22, 'amarelo' if (i, j) == (2, 2) else 'rosac' if i > 4 else 'azulc', r=.03)
        estrela(-.34, -.16, .84, .15, 'coral', a=.06)
    placa(.15, -.95, 0, '365 dias', 'azul', 'branco', tam=.34, a=.48); arvore(1.62, -.1, .95, 0, 'bola', '#F0A13C'); esfera(-1.62, -.5, .26, .26, 'amarelo', emis=.6)
@capa('3/port/rev-silabas')
def _():
    for x, t, c, h in ((-1.32, 'jo', 'azul', .8), (-.44, 'a', 'verde', .8), (.44, 'ni', 'coral', 1.2), (1.32, 'nha', 'violeta', .8)): caixa(x, .05, 0, .82, .8, h, c, r=.1); rotulo3(t, .52 if len(t) < 3 else .4, 'branco', x, -.37, h / 2 - .14)
    with grupo(.44, .05, 1.2, (0, 0, 38)):
        esfera(0, 0, .22, .5, '#E8324A', esc=(1.12, .92, .74), rug=.25)
        for a, b, r in ((.18, 40, .1), (.18, -40, .1), (-.16, 48, .085), (-.16, -48, .085), (.4, 24, .07), (.4, -24, .07)): s = math.sin(math.radians(b)); w = max(0, 1 - (a / .56) ** 2) ** .5; esfera(a, .46 * s * w, .22 + .37 * math.cos(math.radians(b)) * w, r, 'preto', esc=(1, 1, .5), rot=(-b, a * 60, 0), n=24)
        esfera(-.52, 0, .24, .25, 'preto', rug=.3)
        for d in (1, -1): esfera(-.69, d * .12, .34, .085, 'branco', rug=.15); esfera(-.755, d * .13, .345, .045, 'preto', rug=.1); tubo([(-.56, d * .08, .44), (-.66, d * .16, .66), (-.78, d * .2, .72)], .018, 'preto'); esfera(-.78, d * .2, .72, .04, 'preto')
    [estrela(x, .3, z, s, 'amarelo') for x, z, s in ((-1.3, 1.45, .2), (-.5, 1.85, .14), (1.55, 1.55, .17))]
@capa('3/port/rev-poema-bd')
def _():
    with grupo(-.98, .1, 0, (0, 0, 14), .74): av_raposa()
    with grupo(.98, .1, 0, (0, 0, -14), .74): av_panda()
    balao_fala(-.85, .3, 1.95, 1.4, .66, 'branco', -1); rotulo3('luar', .4, 'coral', -.85, .13, 2.16); balao_fala(.85, .3, 2.1, 1.4, .66, 'amareloc', 1); rotulo3('mar', .4, 'azul', .85, .13, 2.31)
@capa('7/mat/rev-inteiros')
def _():
    for n in range(-3, 4): h = .4 + (n + 3) * .24; caixa(n * .52, .1, 0, .5, .95, h, 'azul' if n < 0 else 'branco' if n == 0 else 'coral', r=.05); rotulo3(('−' if n < 0 else '+' if n > 0 else '') + str(abs(n)), .27, 'tinta' if n == 0 else 'branco', n * .52, -.41, h - .31)
    with grupo(-1.05, .75, .75, esc=1.05): cilindro(0, 0, 0, .19, 1.75, mat('gelo', **VID), bis=.1); esfera(0, 0, -.06, .3, 'coral', rug=.15); cilindro(0, 0, 0, .1, 1.0, 'coral'); [caixa(.0, -.19, .3 + i * .22, .2 if i % 2 else .13, .02, .025, 'tinta', r=.004) for i in range(6)]
    pip(1.56, .1, 1.84, .4, bra=(145, 30), bs='aberta')
@capa('7/mat/rev-potencias')
def _():
    texto('10', 2.15, 'coral', -.42, .55, .02, prof=.5); texto('6', 1.15, 'amarelo', .92, .55, 1.12, prof=.4)
    mab(-1.72, -.75, 0, 1, 1, 1, .1, 'violeta'); mab(-1.0, -.75, 0, 10, 1, 1, .1, 'verde'); mab(.22, -.75, 0, 10, 10, 1, .1, 'turq'); mab(1.55, -.6, 0, 10, 10, 10, .1, 'azule')
@capa('7/mat/rev-percentagens', elev=31)
def _():
    caixa(-.55, -.1, 0, 2.3, 2.3, .1, 'branco', r=.05)
    for i in range(10):
        for j in range(10): on = i < 5 and j < 5; caixa(-1.54 + i * .22, -1.09 + j * .22, .1, .19, .19, .34 if on else .07, 'coral' if on else 'azulc', r=.025)
    texto('%', 1.5, 'amarelo', 1.38, .55, 0, prof=.36, rot=(90, 0, -10))
    with grupo(1.42, -.85, .36, (70, 0, -10)): forma([(-.68, -.27), (.42, -.27), (.72, 0), (.42, .27), (-.68, .27)], .09, 'violeta', r=.03); cilindro(.5, 0, .09, .06, .02, 'branco', bis=.005); texto('−25 %', .3, 'branco', -.15, -.1, .1, rot=(0, 0, 0), prof=.03, r=.005)
@capa('7/cn/rev-sedimentares')
def _():
    X = [-1.5 + i * .1 for i in range(31)]; o = lambda x, k: .05 * math.sin(x * 2.1 + k * .6) + .03 * math.sin(x * 5 + k); z = 0
    for k, (h, c) in enumerate(((.4, '#7E5238'), (.42, '#DDB071'), (.34, '#B9743F'), (.5, '#F1DBA8'), (.3, '#A0693F'))):
        a = [(x, 0 if k == 0 else z + o(x, k)) for x in X]; z += h; b = [(x, z + o(x, k + 1)) for x in X]; corte(a + b[::-1], 1.35, c, 0, -.5, 0, .012, rug=.95, coat=0)
    corte([(x, z + o(x, 5)) for x in X] + [(x, z + .13 + o(x, 5)) for x in X][::-1], 1.35, 'relva', 0, -.5, 0, .02, rug=.95, coat=0); arvore(-.95, .3, .6, z + .1); arvore(-.5, .45, .42, z + .1, 'pinheiro')
    G = [math.radians(g) for g in range(0, 961, 15)]; q = lambda a: .045 * math.exp(.142 * a); tubo([(-.55 + q(a) * math.cos(a), -.54, 1.0 + q(a) * math.sin(a)) for a in G], 1, '#FFF3D6', raios=[max(.02, q(a) * .3) for a in G], rug=.7)
    with grupo(.75, -.53, .5): [esfera(.2 * math.sin(math.radians(g)), 0, .2 * math.cos(math.radians(g)), .1, '#FFE6D0', esc=(.42, .6, 2.1), rot=(0, g, 0), rug=.7, n=20) for g in range(-60, 61, 20)]
    with grupo(1.35, -1.0, .1, (0, 80, 24)): cilindro(0, 0, -.75, .06, 1.35, 'madeira', bis=.02); caixa(0, 0, .55, .7, .17, .19, 'cinzae', r=.03, metal=.7, rug=.35)
@capa('7/fq/rev-universo')
def _():
    from mathutils import Matrix
    random.seed(11)
    with grupo(.15, .75, 1.75, (58, -16, 0)):
        esfera(0, 0, 0, .3, '#FFF0C4', esc=(1, 1, .6), emis=1.6); cilindro(0, 0, -.012, 1.5, .02, '#D9CBFF', alfa=.2, emis=.35, bis=.008)
        for c, n, s in (('#FFFFFF', 260, .026), ('#A9C6FF', 200, .034), ('#FFB3E3', 110, .036), ('#FFE08A', 80, .034)):
            def f(bm):
                for i in range(n): t = random.random() ** .75; a = (i % 2) * math.pi + t * 5.2; r = .26 + 1.22 * t; e = .05 + .09 * t; bmesh.ops.create_icosphere(bm, subdivisions=2, radius=s * random.uniform(.6, 1.3), matrix=Matrix.Translation((r * math.cos(a) + random.gauss(0, e), r * math.sin(a) + random.gauss(0, e), random.gauss(0, .035))))
            _obj_(_bm_(f), mat(c, emis=1.1), (0, 0, 0))
    pip(-1.05, -.55, 0, .62, rot=(0, 0, 24), bra=(70, 24), bs='aberta', olhar=(.8, .8))
    with grupo(-.1, -.6, .82, (0, 50, 0)): cilindro(0, 0, -.45, .1, .6, 'azule', bis=.02); cilindro(0, 0, .1, .15, .62, 'branco', bis=.02); cilindro(0, 0, .68, .18, .1, 'amarelo', bis=.02); cilindro(0, 0, -.56, .07, .14, 'tinta', bis=.01)
    [tubo([(-.1, -.6, .78), (-.1 + .42 * math.cos(a), -.6 + .34 * math.sin(a), .03)], .03, 'madeirae') for a in (.5, 2.6, 4.7)]
@capa('7/fq/rev-sistema-solar', podio=False, elev=30)
def _():
    R = (.72, .96, 1.22, 1.5, 1.92, 2.38, 2.76, 3.08)
    with grupo(0, 0, 1.2, (0, 7, 0)):
        esfera(0, 0, 0, .5, '#FFC21A', emis=2.2); [toro(0, 0, 0, r, .009, 'branco', emis=.5) for r in R]
        for r, g, t, c in zip(R, (215, 330, 250, 25, 300, 200, 160, 20), (.075, .115, .125, .095, .33, .27, .18, .18), ('#A8A5A0', '#E8B765', '#3BA9F0', '#D9583B', '#E0B384', '#EFD08A', '#8FE3E8', '#3D62E0')):
            x, y = r * math.cos(math.radians(g)), r * math.sin(math.radians(g)); esfera(x, y, 0, t, c, rug=.5)
            if t == .125: [esfera(x + a * t, y - .72 * t, b * t, t * .42, '#6CC551', esc=(1, .55, .8), n=20) for a, b in ((-.3, .35), (.4, -.1))]
            if t == .33: [toro(x, y, h * t, t * (1 - h * h) ** .5 - .012, .024, k) for h, k in ((.42, '#B9784C'), (.08, '#F3DCC0'), (-.3, '#B9784C'), (-.62, '#C98F62'))]; esfera(x + .13, y - .27, -.1, .06, '#C2502E', esc=(1.5, .5, .8))
            if t == .27:
                with grupo(x, y, 0, (18, -14, 0)): [toro(0, 0, 0, t * k, .032, q, esc=(1, 1, .25)) for k, q in ((1.42, '#D9B676'), (1.66, '#F3DFB0'), (1.9, '#CDA865'))]
    [estrela(x, 1.6, z, s, 'amareloc', a=.05) for x, z, s in ((-2.7, 2.6, .11), (-1.2, 3.0, .08), (1.5, 2.9, .1), (2.8, 2.5, .08), (-2.9, .2, .08), (2.6, .0, .1))]
@capa('7/geo/rev-paisagens', podio=False, elev=26)
def _():
    caixa(-.98, 0, -.32, 1.92, 2.3, .32, 'relva', r=.05, rug=.9, coat=0); caixa(.98, 0, -.32, 1.92, 2.3, .32, '#C4CAD6', r=.05)
    for x, y, r, h in ((-1.35, .55, .62, 1.6), (-.62, .7, .5, 1.15)): cone(x, y, -.02, r, h, '#8A8C9C', n=7, bis=.03, rug=.9); cone(x, y, h * .66, r * .37, h * .36, 'branco', n=7, bis=.02, rug=.9)
    tubo([(-.98, .32, .0), (-.75, -.05, .0), (-1.2, -.42, .0), (-.92, -.8, .0), (-1.0, -1.12, .0)], .1, '#3FB4F2', rug=.1); [arvore(x, y, h, 0, t) for x, y, h, t in ((-1.7, -.25, .62, 'pinheiro'), (-1.62, -.8, .5, 'pinheiro'), (-.35, -.25, .58, 'bola'), (-.42, -.8, .46, 'bola'))]
    for x, y, h, c in ((.42, .62, 1.35, 'azul'), (.98, .72, 2.05, 'coral'), (1.54, .6, 1.0, 'amarelo')):
        caixa(x, y, 0, .48, .48, h, c, r=.03); [caixa(x + d * .11, y - .245, .14 + k * .24, .12, .03, .13, 'branco', r=.01) for k in range(int((h - .1) / .24)) for d in (1, -1)]
    caixa(.98, -.18, 0, 1.92, .5, .025, '#48506A', r=.005); [caixa(.24 + i * .37, -.18, .025, .2, .045, .008, 'branco', r=.002) for i in range(5)]
    with grupo(1.2, -.2, .03): caixa(0, 0, .07, .56, .28, .15, 'coral', r=.05); caixa(-.02, 0, .2, .32, .24, .13, 'gelo', r=.05); [cilindro(a, b, .08, .075, .05, 'tinta', rot=(90, 0, 0), bis=.015) for a in (-.17, .17) for b in (-.12, .17)]
    casa(.6, -.8, 0, .5, 'creme', 'coral', 0); casa(1.4, -.78, 0, .5, 'azulc', 'violeta', 0, 'coral')
@capa('7/hist/rev-tempo')
def _():
    with grupo(0, .25, 0, esc=1.12):
        cilindro(0, 0, 0, .66, .13, 'madeira', bis=.04); cilindro(0, 0, 2.1, .66, .13, 'madeira', bis=.04); [cilindro(.55 * math.cos(a), .55 * math.sin(a), .12, .045, 2.0, 'madeirae') for a in (.35, 1.57, 2.8, 4.2, 5.2)]
        torno([(0, .14), (.4, .15), (.46, .5), (.3, .86), (.055, 1.12), (.3, 1.38), (.46, 1.74), (.4, 2.09), (0, 2.1)], cor=mat('gelo', **VID)); torno([(0, .16), (.38, .17), (.42, .42), (.2, .62), (0, .74)], cor='#F2BC4C', rug=.95, coat=0); torno([(0, 1.14), (.27, 1.4), (.36, 1.6), (0, 1.54)], cor='#F2BC4C', rug=.95, coat=0); tubo([(0, 0, .7), (0, 0, 1.16)], .02, '#F2BC4C', suave=False)
    cilindro(-1.38, .3, 0, .82, 1.02, '#EFCB86', r2=.01, n=4, bis=.02, rot=(0, 0, 45), rug=.95, coat=0); coluna(1.4, .3, 0, 1.6, .17, '#FFF6E4')
    for x, c, t in ((-.86, 'azul', 'a.C.'), (.86, 'coral', 'd.C.')): caixa(x, -.92, 0, 1.68, .3, .34, c, r=.05); rotulo3(t, .27, 'branco', x, -1.09, .09)
    caixa(0, -.92, 0, .06, .34, .5, 'branco', r=.02)
@capa('7/port/rev-verbos-passiva')
def _():
    boneco(-1.25, .1, 0, 1.3, 'azule', 'pele1', 'madeirae'); bola(1.25, .05, 0, .56)
    seta3((-.72, .1, 1.75), (1.05, .1, 1.35), 'amarelo', .075, 2.4, (.35, .1, 2.35)); seta3((.6, -.1, .32), (-.72, -.1, .42), 'turq', .075, 2.4, (-.05, -.1, .78))
    placa(-1.0, -.95, 0, 'ativa', 'amarelo', 'tinta', 1.55, .5, .36); placa(1.0, -.95, 0, 'passiva', 'turq', 'branco', 1.55, .5, .36)
@capa('7/port/rev-palavras')
def _():
    def peca(x, z, w, c, t, cx='branco', esq=True, dir=True, y=.2):
        p = [(-w / 2, 0), (w / 2, 0)] + ([(w / 2, .26), (w / 2 + .15, .21), (w / 2 + .21, .37), (w / 2 + .15, .53), (w / 2, .48)] if dir else []) + [(w / 2, .74), (-w / 2, .74)] + ([(-w / 2, .48), (-w / 2 + .15, .53), (-w / 2 + .21, .37), (-w / 2 + .15, .21), (-w / 2, .26)] if esq else [])
        forma(p, .34, c, r=.035, x=x, y=y + .17, z=z, rot=(90, 0, 0)); rotulo3(t, .36, cx, x + (.08 if esq else 0), y - .185, z + .25)
    peca(-1.36, .02, .86, 'coral', 'des', esq=False); peca(-.18, .02, 1.3, 'azule', 'leal'); peca(1.24, .02, 1.34, 'amarelo', 'dade', 'tinta', dir=False)
    peca(-1.42, .98, .74, 'coral', 'in', esq=False); peca(-.26, .98, 1.38, 'violeta', 'feliz'); peca(1.24, 1.12, 1.4, 'amarelo', 'mente', 'tinta', dir=False)
    lapis(-1.5, -.95, .14, 1.4, 'turq', (0, 90, 12)); lapis(.35, -1.0, .12, 1.15, 'violeta', (0, 90, -8))
@capa('7/port/rev-textos')
def _():
    with grupo(-.62, .3, .04, (-9, 0, 10)):
        caixa(0, 0, 0, 1.9, .08, 2.35, 'branco', r=.03); rotulo3('NOTÍCIAS', .33, 'tinta', 0, -.05, 1.94, prof=.03, r=.004); caixa(0, -.045, 1.82, 1.66, .02, .035, 'coral', r=.004)
        caixa(-.4, -.045, .98, .82, .03, .7, 'azulc', r=.02); forma([(-.36, 0), (.36, 0), (.12, .4), (0, .27), (-.12, .46)], .04, 'verde', r=.01, x=-.4, y=-.04, z=1.0, rot=(90, 0, 0)); esfera(-.15, -.06, 1.5, .08, 'amarelo', esc=(1, .4, 1))
        [caixa(.5, -.045, 1.6 - i * .13, .72 - .14 * (i % 3 == 2), .02, .045, 'cinza', r=.004) for i in range(5)]; [caixa(-.4 + d * .9, -.045, .8 - i * .13, .76 - .16 * (i % 3 == 1), .02, .045, 'cinza', r=.004) for d in (0, 1) for i in range(5)]
    with grupo(1.05, .15, 0, (0, 0, -18)): caixa(0, 0, 0, 1.05, .3, 1.45, 'coral', r=.05); caixa(.04, .0, .05, 1.0, .22, 1.35, 'creme', r=.02); cilindro(0, -.15, .85, .32, .04, 'amareloc', rot=(90, 0, 0)); esfera(0, -.2, .9, .15, 'pele1', esc=(1, .4, 1)); torno([(0, 0), (.2, 0), (.18, .1), (.08, .18), (0, .18)], 0, -.19, .58, 'azule', esc=(1, .4, 1)); esfera(0, -.17, .97, .16, 'madeirae', esc=(1, .35, .75)); rotulo3('vida', .24, 'branco', 0, -.16, .2)
    with grupo(.3, -.95, .56, (74, 0, 26), .92): toro(0, .55, 0, .38, .06, 'azule'); cilindro(0, .55, -.02, .37, .03, 'gelo', **VID); caixa(0, -.25, -.06, .13, .75, .12, 'amarelo', r=.05)
@capa('7/ing/rev-about-me')
def _():
    with grupo(-.42, .35, .1, (-9, 0, 9)):
        caixa(0, 0, 0, 2.7, .12, 1.85, 'branco', r=.1); caixa(0, -.02, 1.38, 2.7, .13, .48, 'azule', r=.09); rotulo3('ABOUT ME', .31, 'branco', 0, -.1, 1.5)
        caixa(-.8, -.05, .22, .86, .06, 1.02, 'azulc', r=.04); torno([(0, 0), (.32, 0), (.3, .14), (.12, .3), (0, .3)], -.8, -.09, .24, 'coral', esc=(1, .4, 1)); esfera(-.8, -.13, .76, .22, 'pele1', esc=(1, .5, 1)); esfera(-.8, -.09, .87, .235, 'madeirae', esc=(1.02, .5, .72)); [esfera(-.8 + d * .075, -.235, .74, .024, 'preto', n=16) for d in (1, -1)]; tubo([(-.86, -.235, .66), (-.8, -.24, .64), (-.74, -.235, .66)], .011, 'preto')
        for i, c in enumerate(('coral', 'amarelo', 'verde', 'violeta')): esfera(-.12, -.07, 1.14 - i * .26, .07, c, esc=(1, .5, 1)); caixa(.56 - .12 * (i % 2), -.065, 1.11 - i * .26, 1.1 - .24 * (i % 2), .03, .07, 'cinza', r=.01)
    balao_fala(1.3, .2, 1.45, 1.1, .72, 'coral', -1); rotulo3('Hi!', .46, 'branco', 1.3, .03, 1.65)
    bola(1.35, -.45, 0, .36); [cilindro(.55 + i * .3, -.85, .02, .11, .08, 'violeta', rot=(0, 20, 0)) for i in range(2)]; [tubo([(.64 + i * .3, -.85, .1), (.64 + i * .3, -.85, .62)], .03, 'violeta', suave=False) for i in range(2)]; caixa(.79, -.85, .56, .36, .07, .1, 'violeta', r=.02)
@capa('7/fr/rev-bonjour')
def _():
    boneco(-.82, .15, 0, 1.3, 'azule', 'pele1', 'madeirae', longo=True, rot=14); boina(-.82, .15, 1.74, 1.25, 'coral'); boneco(.82, .15, 0, 1.3, 'coral', 'pele2', '#4A2B18', rot=-14); boina(.82, .15, 1.74, 1.25, 'azule')
    balao_fala(-1.0, .3, 2.2, 1.85, .62, 'branco', -1); rotulo3('Bonjour !', .34, 'azule', -1.0, .13, 2.38); balao_fala(1.05, .3, 2.2, 1.5, .62, 'amareloc', 1); rotulo3('Salut !', .34, 'coral', 1.05, .13, 2.38)
    for x, t, c in ((-1.0, 'un', 'violeta'), (0, 'deux', 'turq'), (1.0, 'trois', 'laranja')): caixa(x, -.92, 0, .92, .4, .5, c, r=.07); rotulo3(t, .32, 'branco', x, -1.14, .15)
@capa('7/fr/rev-verbes')
def _():
    caixa(-.98, .1, 0, 1.6, .8, 1.3, 'azule', r=.1); texto('parl', .7, 'branco', -.98, -.32, .44, prof=.08, r=.012)
    with grupo(.86, .1, .78):
        for k, (t, c) in enumerate((('ons', 'amarelo'), ('es', 'turq'), ('e', 'violeta'), ('ent', 'laranja'), ('e', 'verde'), ('ez', 'coral'))):
            with grupo(0, 0, 0, (-k * 60, 0, 0)): caixa(0, -.6, -.36, 1.2, .1, .72, c, r=.04); texto(t, .52, 'tinta' if c == 'amarelo' else 'branco', 0, -.67, -.14, prof=.06, r=.01)
        for d in (1, -1): cilindro(d * .66 - .05, 0, 0, .66, .1, 'cinzae', rot=(0, 90, 0), bis=.03)
        cilindro(.7, 0, 0, .1, .26, 'tinta', rot=(0, 90, 0)); esfera(1.02, 0, 0, .17, 'coral')
    [caixa(.86 + d * .68, .1, 0, .12, .5, .5, 'madeirae', r=.03) for d in (1, -1)]
    placa(-1.35, .25, 1.3, 'être', 'branco', 'coral', .8, .44, .3); placa(-.5, .25, 1.3, 'avoir', 'branco', 'azul', .85, .44, .3)


@capa('icone', podio=False, chao=-.42, elev=6)
def _():
    globo(0, .25, -1.02, 1.55, rot=(0, 18, -96), sub=6)['fundo'] = 1; pip(-.02, -.05, .42, 1.0, bra=(145, 30), bs='aberta', rot=(0, 0, 4))
    for x, z, s, c in ((-1.15, 1.75, .2, 'amarelo'), (1.12, 1.95, .24, 'coral'), (1.2, .95, .13, 'branco'), (-1.2, .85, .13, 'verde')): estrela(x, .2, z, s, c)


if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]; r = '--rascunho' in sys.argv; base = os.environ.get('SAIDA', '/tmp') if r else RAIZ
    for k, (f, o) in CAPAS.items():
        if a and not any(k == x or x.endswith('/') and k.startswith(x) for x in a): continue
        if k == 'icone': F = ('#25B7C9', None)
        else: F = FUNDO[k[0]][k.split('/')[1]]
        if not r and os.environ.get('SO_NOVAS') and os.path.exists(os.path.join(base, 'media/capas', k.replace('/', '-') + '.webp')): continue
        try:
            nova(F[0], F[1] if o.get('podio', True) else None, luz=o.get('luz', 1)); f(); L, A = ((480, 360) if r else (800, 600)) if k != 'icone' else ((256, 256) if r else (1024, 1024))
            bpy.context.scene.render.resolution_x, bpy.context.scene.render.resolution_y = L, A; o.get('podio', True) or assenta(o.get('chao')); camara((0, 0, .95), 11.5, o.get('elev', 17)); enquadra(.075 if k != 'icone' else .05); r and escondidos(k); cam = os.path.join(base, 'media/capas', k.replace('/', '-') + '.webp')
            if '--sem' not in sys.argv:
                with vaga(): fotografa(cam, L, A, 10 if r else 28)
        except Exception as e: import traceback; print('FALHOU', k, repr(e)); traceback.print_exc(limit=-2)
