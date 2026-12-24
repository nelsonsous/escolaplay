# Objetos soltos do vocabulário de Inglês (3.º e 7.º) e Francês (7.º): comida e bebida. Animais em baixo, roupa e figuras no fim.
from figuras import *
from figuras import _obj_, _bm_

FOSCO = dict(rug=.75, coat=.05)


def F(pts, cor, y=0, a=.3, r=.08, x=0, z=0, **k):
    """Forma desenhada de frente (x, z): ocupa de y até y + a."""
    return forma(pts, a, cor, r=r, x=x, y=y + a, z=z, rot=(90, 0, 0), **k)


def folha(x, y, z, s=.2, rot=(0, -25, 0), cor='verde'):
    with grupo(x, y, z, rot): esfera(s, 0, 0, s, cor, esc=(1, .55, .22))


def laco(cx, cz, r, a0, a1, n=12): return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cz + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def copo(x, y, z, liquido, s=1, palha=None, nivel=.72):
    with grupo(x, y, z, esc=s):
        torno([(0, .06), (.33, .08), (.4, nivel), (0, nivel)], cor=liquido, suave=False, rug=.2, coat=.7, sss=.15)
        torno([(0, 0), (.36, 0), (.38, .05), (.47, 1.05)], cor=mat('gelo', **VID), suave=False); toro(0, 0, 1.05, .47, .022, 'branco', rug=.1); toro(0, 0, .03, .355, .03, 'gelo')
        if palha: tubo([(.05, 0, .2), (.3, 0, 1.3), (.55, -.05, 1.45)], .045, palha, suave=False)


def caneca(liquido, cor, z=0, x=0):
    with grupo(x, 0, z):
        torno([(0, 0), (.42, 0), (.5, .08), (.54, .85), (.5, .9), (.45, .84), (.4, .7), (0, .68)], cor=cor, suave=False); cilindro(0, 0, .8, .45, .06, liquido, bis=.01, rug=.6, coat=0, sss=0)
        tubo([(.5, 0, .7), (.82, 0, .66), (.84, 0, .38), (.5, 0, .22)], .085, cor)


def fumo(x, y, z, cor='cinza'):
    for d, h in ((-.18, 0), (.14, .08)): tubo([(x + d, y, z + h), (x + d + .1, y, z + h + .16), (x + d - .05, y, z + h + .32), (x + d + .06, y, z + h + .5)], .032, cor, raios=[.4, 1, 1, .3])


def tigela(cor, liquido=None, r=.95, z=0):
    torno([(0, 0), (r * .42, 0), (r * .45, .08), (r * .82, .25), (r, .62), (r * .94, .66), (r * .76, .38), (0, .25)], z=z, cor=cor)
    if liquido: cilindro(0, 0, z + .42, r * .84, .1, liquido, bis=.02, rug=.2)


def cesta(cor='#C98B52'):
    torno([(0, 0), (.72, 0), (.86, .1), (1.02, .62), (.95, .64), (.8, .3), (0, .25)], cor=cor, **FOSCO)
    for r, h in ((.87, .18), (.95, .42), (1.01, .64)): toro(0, 0, h, r, .055, 'madeirae', rug=.8)


def pao_fatia(x, y, z, s=1, rot=(0, 0, 0)):
    with grupo(x, y, z, rot, s):
        P = [(-.45, 0), (.45, 0), (.45, .6)] + laco(.27, .68, .24, -10, 90, 5) + [(0, .96)] + laco(-.27, .68, .24, 90, 190, 5) + [(-.45, .6)]
        F(P, '#C9812F', y=0, a=.22, r=.05); F([(a * .84, b * .86 + .06) for a, b in P], '#FFE6B0', y=-.012, a=.245, r=.03, rug=.8, coat=0)


# ===================== fruta e legumes =====================
def apple(): maca(0, 0, 0, 1.6, '#F23A3A')
objeto('apple', 'maçã', 'apple', 'la pomme')(apple)


def bananas():
    for i, (dy, dz, ry) in enumerate(((0, 0, 0), (-.2, .2, -7), (-.36, .42, -14))):
        with grupo(0, dy, dz, (0, ry, 0)):
            tubo([(-.95, 0, .72), (-.6, 0, .3), (0, 0, .13), (.6, 0, .3), (.95, 0, .74)], .2, '#FFD93B', raios=[.35, .85, 1, .9, .42]); esfera(-.96, 0, .73, .075, '#5A4020')
            tubo([(.93, 0, .73), (1.05, -dy * .6, .98 - dz * .5)], .07, '#8A7A2A', suave=False)
objeto('banana', 'banana', 'banana', 'la banane', elev=20, azim=-8)(bananas)


def laranja(x=0, y=0, z=0, s=1):
    with grupo(x, y, z, esc=s): esfera(0, 0, .6, .6, '#FF8C00', rug=.55, grao=.5); esfera(0, -.12, 1.17, .06, 'verdee', esc=(1, 1, .5)); folha(0, -.05, 1.2, .24, (15, -28, 10))
def _():
    laranja(-.28, .15, 0, 1.1)
    with grupo(.55, -.55, .42, (90, 0, 14)):
        cilindro(0, 0, -.09, .42, .15, '#FF8C00', bis=.04); cilindro(0, 0, .02, .36, .05, '#FFF1D6', bis=.01)
        for i in range(8): a = i * math.pi / 4; F_ = [(0, 0)] + [(.31 * math.cos(a + b), .31 * math.sin(a + b)) for b in (.07, .28, .5, .71)]; forma(F_, .04, '#FFB22E', r=.012, z=.05)
objeto('orange', 'laranja', 'orange', "l’orange")(_)


def pera(x=0, y=0, z=0, s=1, cor='#C9DB3A'):
    with grupo(x, y, z, esc=s):
        torno([(0, .05), (.25, 0), (.52, .18), (.58, .45), (.45, .72), (.27, .98), (.23, 1.18), (.14, 1.32), (0, 1.36)], cor=cor); tubo([(0, 0, 1.3), (.03, 0, 1.5), (.12, 0, 1.6)], .035, 'madeirae'); folha(.04, 0, 1.46, .22)
objeto('pear', 'pera', 'pear', 'la poire')(lambda: pera())


def morango(x=0, y=0, z=0, s=1, rot=(0, 0, 0)):
    with grupo(x, y, z, rot, s):
        P = [(0, 0), (.2, .08), (.45, .4), (.58, .75), (.5, 1.02), (.25, 1.12), (0, 1.08)]; torno(P, cor='#F0303A')
        C_ = catmull([(a, b, 0) for a, b in P], 7)
        for j, h in enumerate((.22, .42, .62, .82, .98)):
            q = min(C_, key=lambda p: abs(p.y - h)); n = 6 + j
            for i in range(n): a = 2 * math.pi * (i + .5 * (j % 2)) / n; esfera(q.x * math.cos(a), q.x * math.sin(a), h, .03, 'amareloc', esc=(1, 1, 1.4), n=12)
        for i in range(7):
            with grupo(0, 0, 1.12, (0, 0, i * 51)): folha(0, 0, 0, .24, (0, 14, 0))
        tubo([(0, 0, 1.1), (.05, 0, 1.33)], .045, 'verdee')
def _(): morango(); morango(.82, -.35, .3, .62, (0, 52, 0))
objeto('strawberry', 'morango', 'strawberry', 'la fraise', elev=18)(_)


def uvas():
    r = .25
    for j, (n, z) in enumerate(((1, .25), (2, .62), (3, .98), (4, 1.34), (3, 1.68))):
        for i in range(n): x = (i - (n - 1) / 2) * .43; esfera(x, -.06 * (j % 2), z, r, '#8A3FC4' if (i + j) % 2 else '#9B55D6', coat=.7, rug=.25); n > 2 and esfera(x + .18, .3, z + .14, r, '#73309F')
    tubo([(0, 0, 1.8), (.02, 0, 2.1), (.2, 0, 2.22)], .06, 'madeirae'); folha(.05, -.1, 1.98, .42, (30, -10, 0))
objeto('grapes', 'uvas', 'grapes', 'le raisin')(uvas)


def cenoura(x=0, y=0, z=0, s=1, rot=(0, 0, 0)):
    with grupo(x, y, z, rot, s):
        torno([(0, 0), (.08, .06), (.2, .6), (.33, 1.3), (.34, 1.48), (.24, 1.62), (0, 1.66)], cor='#FF8410')
        for h, w in ((.45, .165), (.8, .23), (1.15, .3)): tubo([(w * math.cos(math.radians(a)), w * math.sin(math.radians(a)), h) for a in range(215, 300, 20)], .022, '#C85A08')
        for dx, dz in ((-.38, .55), (0, .72), (.38, .52)): tubo([(0, 0, 1.62), (dx * .5, 0, 1.62 + dz * .6), (dx, 0, 1.62 + dz)], .07, 'verde', raios=[.5, 1.3, .7])
objeto('carrot', 'cenoura', 'carrot', 'la carotte')(lambda: cenoura(0, 0, 0, 1, (0, 32, 0)))


def tomate(x=0, y=0, z=0, s=1):
    with grupo(x, y, z, esc=s):
        esfera(0, 0, .52, .65, '#EE2F2A', esc=(1, 1, .8), coat=.8, rug=.2); tubo([(0, 0, .98), (.04, 0, 1.2)], .06, 'verdee')
        for i in range(5):
            a = i * 72 + 18; tubo([(0, 0, 1.04), (.22 * math.cos(math.radians(a)), .22 * math.sin(math.radians(a)), 1.07), (.42 * math.cos(math.radians(a)), .42 * math.sin(math.radians(a)), .97)], .06, 'verde', raios=[1.2, 1, .25])
objeto('tomato', 'tomate', 'tomato', 'la tomate', elev=24)(lambda: tomate())


def batata(x=0, y=0, z=0, s=1, rot=(0, 0, 0)):
    with grupo(x, y, z, rot, s):
        rocha(0, 0, .46, .72, '#EBC072', 3, esc=(1.25, .85, .7), cor2='#DDAC5A', ang=.08)
        for a, c in ((-.5, .66), (.2, .4), (.55, .7), (-.15, .82), (-.62, .34)): esfera(a, -.55 * math.sqrt(max(.15, 1 - (a / .95) ** 2 - ((c - .46) / .55) ** 2)) - .02, c, .045, '#8A5A28', esc=(1.4, .5, .8))
def _(): batata(); batata(.62, -.62, 0, .66, (0, 0, 35))
objeto('potato', 'batata', 'potato', 'la pomme de terre', elev=22)(_)


def salada():
    tigela('azul', r=1.05)
    for i in range(22):
        a = i * 2.399; q = .8 * math.sqrt((i + .5) / 22); rocha(q * math.cos(a), q * math.sin(a), .66 + .3 * (1 - q), .27, ('#7CCB3A', '#4FAE3C', '#A6DD55')[i % 3], i, esc=(1.2, 1, .55), ang=.45)
    for x, y, z in ((-.45, -.45, .93), (.5, -.25, .96), (.05, .15, 1.15)): esfera(x, y, z, .18, '#EE2F2A', coat=.8, rug=.2)
    for x, y, z, a in ((.1, -.62, .9, 30), (-.45, .1, 1.05, -20)):
        with grupo(x, y, z, (58, a, 0)): cilindro(0, 0, 0, .2, .07, 'verdee', bis=.02); cilindro(0, 0, .02, .155, .065, '#DDF5B0', bis=.01)
objeto('salad', 'salada', 'salad', 'la salade', elev=30)(salada)


def brocolo(x, y, z, s=1):
    with grupo(x, y, z, esc=s):
        cilindro(0, 0, 0, .14, .4, '#9CCB5A', r2=.11)
        for a, b, c, r in ((0, 0, .6, .26), (-.24, 0, .48, .2), (.24, 0, .48, .2), (0, -.22, .48, .2), (0, .22, .5, .2)): rocha(a, b, c, r, '#2F8F3E', int(9 * r + a * 9) % 7, esc=(1, 1, .85), ang=.3)


def legumes():
    cesta(); brocolo(-.05, .3, .42, 1.25); cenoura(-.52, -.15, .15, .85, (-8, -28, 0)); tomate(.42, -.32, .34, .72); batata(.56, .22, .42, .48, (0, -20, 0))
    with grupo(.02, -.5, .48, (0, 62, 10)): tubo([(0, 0, -.4), (0, 0, .42)], .17, '#3E9B46', raios=[.7, 1.1])
objeto('vegetables', 'legumes', 'vegetables', 'les légumes', elev=28, azim=-8)(legumes)


def frutas():
    cesta(); pera(.0, .28, .3, .9); maca(-.52, -.08, .32, 1.05); laranja(.52, -.05, .3, .68)
    with grupo(.04, -.55, .58, (0, -10, 0)): tubo([(-.62, 0, .3), (-.3, 0, .06), (.2, 0, .02), (.66, 0, .26)], .14, '#FFD93B', raios=[.45, 1, 1, .45]); esfera(.68, 0, .27, .055, '#5A4020')
objeto('fruit', 'fruta', 'fruit', 'les fruits', elev=24, azim=-8)(frutas)


# ===================== pão, laticínios e ovo =====================
def pao():
    caixa(-.1, 0, 0, 1.7, .95, .6, '#D98B33', r=.3, **FOSCO); esfera(-.1, 0, .5, .5, '#D98B33', esc=(1.66, .95, .85), **FOSCO)
    for x in (-.55, -.1, .35): tubo([(x - .14, -.36, .72), (x + .03, -.1, .86), (x + .16, .2, .83)], .06, '#FFE1A0', raios=[.3, 1.1, .3])
    pao_fatia(.95, -.65, 0, .85, (0, 0, -22))
objeto('bread', 'pão', 'bread', 'le pain', elev=18)(pao)


def baguete(x=0, y=0, z=0, s=1, rot=(0, 0, 0)):
    with grupo(x, y, z, rot, s):
        tubo([(-1.45, 0, .27), (-.7, 0, .28), (0, 0, .3), (.7, 0, .28), (1.45, 0, .27)], .27, '#E09A3E', raios=[.55, 1, 1.05, 1, .55], **FOSCO)
        for x_ in (-.85, -.35, .15, .65): tubo([(x_ - .1, -.19, .46), (x_ + .08, -.08, .57), (x_ + .3, .1, .55)], .065, '#FFE6B0', raios=[.3, 1.2, .3])
objeto('baguette', 'baguete', 'baguette', 'la baguette', elev=24, azim=-8)(lambda: baguete(0, 0, 0, 1, (0, -34, 0)))


def _():
    for a, r in ((155, .17), (25, .17), (137, .25), (43, .25), (115, .32), (65, .32), (90, .38)):
        x, y = .95 * math.cos(math.radians(a)), .95 * math.sin(math.radians(a))
        with grupo(x, y, .32, (0, 0, a - 90)): esfera(0, 0, 0, r, '#EE9F34', esc=(.82, 1.25, .95), **FOSCO); toro(.55 * r, 0, 0, r * .86, .032, '#B86A1C', rot=(0, 90, 0), esc=(1.2, 1, 1))
    for d in (1, -1): tubo([(d * .88, .37, .31), (d * 1.03, .13, .28), (d * 1.06, -.12, .24)], .11, '#D9862A', raios=[1.1, .8, .25], **FOSCO)
objeto('croissant', 'croissant', 'croissant', 'le croissant', elev=38, azim=0)(_)


def queijo():
    P = [(-1, -.45), (.95, -.62), (.8, .6)]
    forma(P, .72, '#FFCB2E', r=.07);
    for x, y, r in ((-.1, -.32, .14), (.42, -.12, .2), (.5, .28, .11), (-.45, -.34, .08)): esfera(x, y, .72, r, '#E89A0C', esc=(1, 1, .2))
    for x, z, r in ((-.55, .28, .13), (.05, .46, .17), (.5, .2, .12)): y = -.45 - (x + 1) / 1.95 * .17; esfera(x, y, z, r, '#E89A0C', esc=(1, .22, 1))
objeto('cheese', 'queijo', 'cheese', 'le fromage', elev=30, azim=-10)(queijo)


def ovo(x=0, y=0, z=0, s=1, cor='#F2C293'):
    with grupo(x, y, z, esc=s): torno([(0, 0), (.3, .06), (.48, .35), (.5, .6), (.4, .95), (.22, 1.17), (0, 1.24)], cor=cor, rug=.4)
def _():
    ovo(-.35, .15, 0, 1.15); ovo(.55, -.3, 0, .9, '#FFF3E2')
objeto('egg', 'ovo', 'egg', "l’œuf")(_)


def pacote_leite(x=0, y=0, z=0, s=1):
    with grupo(x, y, z, esc=s):
        caixa(0, 0, 0, .9, .8, 1.35, 'branco', r=.07)
        with grupo(0, .4, 1.33, (90, 0, 0)): forma([(-.44, 0), (.44, 0), (.38, .36), (-.38, .36)], .8, 'azul', r=.04)
        caixa(0, 0, 1.66, .76, .1, .14, 'azul', r=.03)
        # manchas de vaca na frente e de lado
        for x_, z_, a, b in ((-.2, 1.05, .19, .14), (.22, .62, .22, .2), (-.24, .25, .2, .13)): rocha(x_, -.39, z_, 1, 'tinta', int(z_ * 7), esc=(a, .03, b), ang=.35)


def leite(): pacote_leite(-.35, .15); copo(.55, -.35, 0, '#FFFFFF', .95)
objeto('milk', 'leite', 'milk', 'le lait')(leite)


def manteiga():
    prato(0, 0, 0, 1.25, 'azulc'); caixa(-.18, 0, .08, 1.15, .7, .5, '#FFE36A', r=.07, rot=(0, 0, 8), rug=.3)
    caixa(.62, .11, .1, .28, .72, .46, '#FFE36A', r=.05, rot=(0, -16, 8), rug=.3); caixa(-.52, -.05, .07, .48, .74, .535, 'cinza', r=.05, rot=(0, 0, 8), metal=.55, rug=.35)
    tubo([(.25, -.75, .14), (.9, -.55, .16)], .05, 'cinza', metal=.8, rug=.25); tubo([(.85, -.57, .16), (1.25, -.45, .18)], .09, 'coral')
objeto('butter', 'manteiga', 'butter', 'le beurre', elev=30)(manteiga)


def iogurte():
    torno([(0, 0), (.42, 0), (.46, .05), (.62, 1.05), (.68, 1.08), (.66, 1.14), (.58, 1.12), (0, 1.1)], cor='branco', suave=False)
    torno([(.474, .25), (.565, .75)], cor='rosa', suave=False); morango(.55, -.55, 0, .52, (0, 8, 0))
    torno([(.57, 1.1), (.42, 1.18), (.24, 1.19), (.12, 1.28), (0, 1.3)], cor='#FFFDF7', rug=.3)
    with grupo(.18, 0, 1.12, (0, 32, 0)): tubo([(0, 0, 0), (0, 0, .85)], .06, 'azul', suave=False); esfera(0, 0, .95, .17, 'azul', esc=(.8, .35, 1.1))
objeto('yogurt', 'iogurte', 'yogurt', 'le yaourt', elev=20)(iogurte)


# ===================== bebidas =====================
def agua():
    with grupo(-.3, .1, 0):
        torno([(0, .06), (.4, .05), (.42, .5), (.36, .72), (.42, .95), (.4, 1.3), (0, 1.3)], cor='#4FC3F7', suave=False, rug=.1, coat=.8)
        torno([(0, 0), (.42, 0), (.47, .08), (.47, .5), (.41, .72), (.47, .92), (.47, 1.35), (.2, 1.72), (.16, 1.9)], cor=mat('gelo', **VID), suave=False); cilindro(0, 0, 1.86, .2, .18, 'azul', bis=.04)
        for h in (.3, 1.12): toro(0, 0, h, .47, .022, 'branco', rug=.1)
    copo(.6, -.35, 0, '#A9E4FF', .9)
    with grupo(.55, -.3, 1.25): esfera(0, 0, .14, .15, '#2AA8F2', rug=.1, coat=1); cone(0, 0, .2, .13, .24, '#2AA8F2', bis=.02, rug=.1); esfera(-.05, -.13, .16, .035, 'branco', emis=.8)
objeto('water', 'água', 'water', "l’eau")(agua)


def sumo():
    copo(0, 0, 0, '#FF9500', 1.3, 'verde', nivel=.82)
    with grupo(-.6, -.12, 1.3, (90, -12, 0)):
        cilindro(0, 0, -.06, .34, .1, '#FF8C00', bis=.02); cilindro(0, 0, .03, .29, .025, '#FFF1D6', bis=.005)
        for i in range(8): a = i * math.pi / 4; forma([(0, 0)] + [(.25 * math.cos(a + b), .25 * math.sin(a + b)) for b in (.07, .4, .71)], .02, '#FFB22E', r=.008, z=.05)
    laranja(.82, -.3, 0, .58)
objeto('juice', 'sumo', 'juice', 'le jus', elev=18, azim=-10)(sumo)


def cha():
    prato(0, 0, 0, 1.05, 'turq')
    with grupo(0, 0, .09):
        torno([(0, 0), (.32, 0), (.38, .06), (.68, .6), (.74, .66), (.66, .66), (.55, .48), (0, .45)], cor='branco', suave=False); cilindro(0, 0, .48, .62, .1, '#C9701E', bis=.01, rug=.4, coat=0)
        toro(0, 0, .42, .54, .045, 'turq'); tubo([(.62, 0, .55), (.95, 0, .52), (.9, 0, .25), (.45, 0, .18)], .07, 'branco')
    tubo([(-.15, -.2, .68), (-.55, -.5, .76), (-.82, -.78, .62), (-.9, -.84, .48)], .016, 'cinzae'); F([(-1.08, .1), (-.72, .1), (-.72, .46), (-.9, .56), (-1.08, .46)], 'verde', y=-.9, a=.06, r=.02); folha(-.97, -.94, .24, .08, (0, -35, 0), 'amareloc'); fumo(0, 0, .85)
objeto('tea', 'chá', 'tea', 'le thé', elev=26, azim=-10)(cha)


def grao(x, y, z, rz=0):
    with grupo(x, y, z, (0, 0, rz)): esfera(0, 0, .09, .17, '#6B3A1C', esc=(1.3, .9, .6)); tubo([(-.18, -.02, .185), (-.06, .02, .2), (.06, -.02, .2), (.18, .02, .185)], .018, '#2E1708')


def cafe():
    caneca('#3A1E0C', 'coral'); fumo(0, 0, .98)
    for x, y, a in ((-.72, -.45, 30), (-.42, -.68, -40), (.55, -.62, 15)): grao(x, y, 0, a)
objeto('coffee', 'café', 'coffee', 'le café', elev=26, azim=-10)(cafe)


def _():
    caneca('#7A4522', 'azul')
    for x, y, z in ((-.2, -.15, .92), (.14, .05, .94), (-.02, .2, .92), (.2, -.2, .88)): caixa(x, y, z - .08, .2, .2, .18, 'branco' if x < 0 else 'rosac', r=.07, rot=(12, 8, x * 90))
    fumo(0, 0, 1.15)
    with grupo(-.72, -.55, 0, (0, 0, 18)):
        caixa(0, 0, 0, .66, .32, .16, '#5A2E14', r=.04)
        for i in (-1, 0, 1): caixa(i * .205, 0, .14, .17, .25, .08, '#6E3B1C', r=.03)
objeto('hot-chocolate', 'chocolate quente', 'hot chocolate', 'le chocolat chaud', elev=28, azim=-10)(_)


def _():
    copo(.35, -.15, 0, '#5A1F12', 1.15, 'coral', nivel=.85)
    for x, y, z in ((.2, -.55, .25), (.5, -.57, .55), (.3, -.6, .78), (.55, -.55, .2), (.15, -.58, .52)): esfera(x, y, z, .04, '#FFD9B0', rug=.1)
    for x, z in ((.2, .98), (.48, 1.02)): caixa(x, -.18, z - .08, .24, .24, .22, 'gelo', r=.05, rot=(15, 20, 30), alfa=.55, rug=.05)
    with grupo(-.55, .15, 0):
        torno([(0, .02), (.34, 0), (.42, .08), (.42, 1.18), (.34, 1.28), (0, 1.26)], cor='coral', suave=False, metal=.35, rug=.28)
        cilindro(0, 0, 1.25, .34, .05, 'cinza', metal=.8, rug=.3); toro(.03, -.08, 1.31, .09, .022, 'branco', metal=.8)
        for x, z, r in ((-.1, .85, .1), (.12, .6, .15), (-.12, .34, .08), (.12, 1.0, .06)): esfera(x, -math.sqrt(.42 ** 2 - x * x) - .005, z, r, 'branco', esc=(1, .25, 1))
objeto('fizzy-drink', 'refrigerante', 'fizzy drink', 'le soda', elev=18)(_)


# ===================== pratos =====================
def frango():
    prato(0, 0, 0, 1.25, 'azul'); m = dict(rug=.3, coat=.7)
    esfera(.12, .06, .52, .58, '#C9701E', esc=(1.3, 1, .82), **m); esfera(.35, -.12, .72, .3, '#D9842A', esc=(1.4, 1, .8), **m)
    for d in (-1, 1):
        tubo([(-.1, d * .5, .36), (-.55, d * .55, .5), (-.85, d * .34, .78)], .24, '#B86015', raios=[1.3, .9, .4], **m); tubo([(-.82, d * .36, .74), (-1.0, d * .26, .96)], .07, 'creme', suave=False)
        for e in (-.06, .06): esfera(-1.02, d * .25 + e, .99, .085, 'creme')
    for i, (x, y) in enumerate(((.95, -.35), (.55, -.72), (-.2, -.8), (1.0, .2))): rocha(x, y, .17, .15, '#5DB33A' if i % 2 == 0 else '#EE4A2A', i, ang=.3)
objeto('chicken', 'frango', 'chicken', 'le poulet', elev=30, azim=-8)(frango)


def peixe_prato():
    prato(0, 0, 0, 1.3, 'branco'); toro(0, 0, .12, 1.14, .035, 'azul')
    with grupo(-.1, .05, .26):
        esfera(0, 0, 0, .46, '#7FA9C9', esc=(1.85, 1, .42), metal=.35, rug=.3); esfera(0, -.05, -.03, .45, '#E8EEF4', esc=(1.75, 1.02, .36))
        forma([(.72, 0), (1.18, .36), (1.04, 0), (1.18, -.36)], .12, '#5E8CB0', r=.04, z=-.05)
        esfera(-.6, -.08, .19, .075, 'branco'); esfera(-.61, -.09, .25, .04, 'preto'); tubo([(-.34, -.34, .1), (-.27, -.08, .2), (-.34, .2, .15)], .022, '#4A7597'); tubo([(-.83, -.1, .05), (-.68, -.2, .08)], .022, '#4A7597')
    with grupo(.45, -.7, .2, (0, 0, -15)): forma(laco(0, 0, .34, 0, 180, 10), .12, '#FFD93B', r=.04); forma(laco(0, .03, .25, 0, 180, 10), .135, '#FFF2A0', r=.02)
    folha(-.72, -.6, .18, .22, (0, 0, 40)); folha(-.6, -.62, .17, .2, (0, 0, -15))
objeto('fish-food', 'peixe', 'fish', 'le poisson', elev=40, azim=0)(peixe_prato)


def carne():
    prato(0, 0, 0, 1.25, 'cinzae')
    P = [(-.9, -.1), (-.7, -.58), (-.05, -.68), (.55, -.52), (.95, -.08), (.82, .45), (.25, .62), (-.15, .38), (-.6, .5), (-.88, .3)]
    forma(P, .3, '#F6E2CB', r=.1, z=.08, suave=True); forma([(a * .86, b * .82) for a, b in P], .32, '#C9453F', r=.08, z=.1, suave=True)
    toro(.34, .1, .43, .17, .06, '#FFF3E0', esc=(1, 1, .6)); cilindro(.34, .1, .37, .12, .055, '#E8B9A0', bis=.02)
    for a in ([(-.66, -.18), (-.4, -.02), (-.18, -.1)], [(-.3, -.46), (0, -.3), (.2, -.36)], [(.42, -.26), (.62, -.1)]): tubo([(x, y, .43) for x, y in a], .028, '#F6E2CB', raios=[.4, 1, .4] if len(a) > 2 else [1, .4])
objeto('meat', 'carne', 'meat', 'la viande', elev=46, azim=0)(carne)


def fiambre():
    prato(0, 0, 0, 1.25, 'azulc')
    for i, (x, y, a) in enumerate(((-.3, .2, 10), (.12, -.02, -14), (.3, -.32, 22))):
        with grupo(x, y, .09 + i * .09, (0, 0, a)):
            P = [(math.cos(t) * (.74 + .04 * math.sin(3 * t)), math.sin(t) * .56) for t in (i_ * math.pi / 12 for i_ in range(24))]
            forma(P, .07, '#E4677A', r=.025); forma([(u * .9, v * .86) for u, v in P], .08, '#FFA3AE', r=.02)
            for u, v, r in ((-.3, .1, .12), (.2, -.12, .09), (.28, .18, .06)): esfera(u, v, .075, r, '#FFC4CB', esc=(1.4, .8, .12))
objeto('ham', 'fiambre', 'ham', 'le jambon', elev=44, azim=0)(fiambre)


def arroz():
    tigela('coral', r=1.0); esfera(0, 0, .58, .82, '#FFFDF5', esc=(1, 1, .55), rug=.8, coat=0); random.seed(3)
    for _ in range(230):
        a = random.uniform(0, 6.28); q = math.sqrt(random.random()) * .9; h = .58 + .45 * math.sqrt(max(0, 1 - (q * .8 / .82) ** 2)) + .02
        esfera(q * .84 * math.cos(a), q * .84 * math.sin(a), h, .05, '#FFFFFF', esc=(1.9, .8, .7), rot=(0, 0, random.uniform(0, 180)), n=10, rug=.5)
    for d in (0, .2): tubo([(.15 + d, -.45 + d * .4, 1.02), (1.3 + d * .5, -.6 + d, 1.55)], .04, 'madeira', suave=False, raios=[.7, 1.2])
objeto('rice', 'arroz', 'rice', 'le riz', elev=28)(arroz)


def massa():
    tigela('azul', r=1.05); random.seed(5); esfera(0, 0, .55, .8, '#F2B833', esc=(1, 1, .4))
    for i in range(17):
        a0 = random.uniform(0, 360); rr = random.uniform(.2, .62); cx, cy = random.uniform(-.25, .25), random.uniform(-.25, .25); h = .66 + i * .022
        tubo([(cx + rr * math.cos(math.radians(a0 + k * 45)), cy + rr * math.sin(math.radians(a0 + k * 45)), h + .06 * math.sin(k * 2 + i)) for k in range(6)], .045, '#FFD356' if i % 2 else '#FFC93C')
    esfera(.02, -.05, 1.04, .36, '#D93A22', esc=(1.2, 1.1, .45), rug=.25)
    for x, y in ((-.12, -.15), (.22, .02), (-.02, .2)): esfera(x, y, 1.17, .12, '#8A4A28', rug=.7)
    folha(.02, -.12, 1.27, .15, (0, -10, 30)); folha(.02, -.12, 1.27, .13, (0, -10, 150))
objeto('pasta', 'massa', 'pasta', 'les pâtes', elev=32)(massa)


def sopa():
    prato(0, 0, 0, 1.25, 'azulc')
    tigela('branco', '#F2821E', r=.95, z=.07); toro(0, 0, .5, .94, .04, 'coral')
    for d in (1, -1): tubo([(d * .92, 0, .63), (d * 1.18, 0, .6), (d * .93, 0, .42)], .07, 'branco')
    for i, (x, y) in enumerate(((-.3, -.15), (.25, -.3), (.1, .25), (-.15, .3), (.42, .1))):
        if i % 2: caixa(x, y, .56, .16, .16, .09, '#FF9F1C' if i == 1 else 'verde', r=.03, rot=(0, 0, i * 30))
        else: folha(x, y, .6, .1, (0, 0, i * 50))
    toro(-.02, -.02, .59, .2, .025, 'creme'); fumo(0, .1, .85)
    with grupo(1.0, -.75, .1): tubo([(0, 0, .05), (.35, .35, .2)], .055, 'cinza', metal=.8, rug=.25); esfera(-.08, -.08, .06, .17, 'cinza', esc=(1, 1.3, .35), rot=(0, 0, -45), metal=.8, rug=.25)
objeto('soup', 'sopa', 'soup', 'la soupe', elev=28, azim=-8)(sopa)


def pizza():
    for i in range(1, 6): fatia(i * 60 - 90 - 30, i * 60 - 90 + 30, 1.15, 0, .02)
    fatia(-120, -60, 1.15, .12, .34)
objeto('pizza', 'pizza', 'pizza', 'la pizza', elev=44, azim=0)(pizza)


def sandes():
    T = lambda s: [(-1.05 * s, 0), (1.05 * s, 0), (.0, 1.3 * s)]
    def camada(z, a, cor, s=1, **k): forma([(x, y - .6) for x, y in T(s)], a, cor, r=min(.05, a * .4), z=z, **k)
    camada(0, .22, '#C9812F'); camada(.03, .2, '#FFE6B0', .95)
    for i in range(9): esfera(-.92 + i * .23, -.62, .27, .17, '#6FCB3A', esc=(1, .8, .32), rot=(0, 20 * (i % 2), 0))
    camada(.29, .09, '#EE3A2E', .98); camada(.38, .09, '#FFCB2E', 1.04)
    for x, s in ((-.45, 1), (.35, 1.2)): forma([(x - .16 * s, -.62), (x + .16 * s, -.62), (x, -.86)], .05, '#FFCB2E', r=.012, z=.38)
    camada(.47, .09, '#FF9AA8', .96); camada(.58, .24, '#C9812F'); camada(.62, .22, '#FFE6B0', .9)
objeto('sandwich', 'sandes', 'sandwich', 'le sandwich', elev=22, azim=-12)(sandes)


def bolo():
    prato(0, 0, 0, 1.3, 'azulc'); cilindro(0, 0, .08, .95, .35, '#F2B45A', bis=.05); cilindro(0, 0, .42, .97, .1, '#F0303A', bis=.03); cilindro(0, 0, .5, .95, .35, '#F2B45A', bis=.05); cilindro(0, 0, .83, .98, .16, 'rosac', bis=.07)
    for i in range(16): a = i * math.pi / 8; h = .12 + .12 * (i * 7 % 3) / 2; tubo([(.95 * math.cos(a), .95 * math.sin(a), .9), (.97 * math.cos(a), .97 * math.sin(a), .9 - h)], .07, 'rosac', suave=False)
    for i in range(7): a = i * 2 * math.pi / 7; esfera(.7 * math.cos(a), .7 * math.sin(a), 1.02, .11, 'branco')
    morango(0, 0, .96, .42)
objeto('cake', 'bolo', 'cake', 'le gâteau', elev=24)(bolo)


def gelado():
    cone(0, 0, 0, .46, 1.25, '#E0A04A', bis=.02, rot=(180, 0, 0), rug=.8, coat=0).location.z = 1.25
    for s in (1, -1):
        for f in (-.6, 0, .6): tubo([((.46 * t) * math.sin(f + s * (1 - t) * 1.6), -(.46 * t) * math.cos(f + s * (1 - t) * 1.6) - .006, 1.25 * t) for t in (i / 10 for i in range(2, 11))], .016, '#A8691F', suave=False)
    for x, z, r, c in ((0, 1.47, .52, '#FF8FB8'), (0, 2.15, .44, '#FFF0C0')):
        esfera(x, 0, z, r, c, rug=.5)
        for i in range(12): a = i * math.pi / 6; esfera(x + r * .85 * math.cos(a), r * .85 * math.sin(a), z - r * .42 - .03 * (i % 3), r * .2, c, rug=.5)
    esfera(0, 0, 2.62, .15, '#E8202E', rug=.15, coat=1); tubo([(0, 0, 2.72), (.12, 0, 2.95)], .022, 'madeirae')
objeto('ice-cream', 'gelado', 'ice cream', 'la glace')(gelado)


def chocolate():
    with grupo(0, 0, .0, (0, -14, 0)):
        caixa(0, 0, 0, 1.3, .2, 1.9, '#5A2E14', r=.04)
        for i in (-1, 1):
            for j in range(4): caixa(i * .31, -.11, .08 + j * .455, .54, .14, .4, '#7A4222', r=.06, rug=.3)
        caixa(0, -.05, -.02, 1.4, .46, .98, 'violeta', r=.05)
        caixa(0, -.05, .9, 1.41, .47, .12, 'cinza', r=.02, metal=.7, rug=.3); caixa(0, -.29, .28, .9, .04, .4, 'amarelo', r=.015); coracao(0, -.3, .48, .14, 'coral')
objeto('chocolate', 'chocolate', 'chocolate', 'le chocolat', elev=16)(chocolate)


def frasco_doce(cor, tampa='amarelo', nivel=1.0):
    torno([(0, .06), (.6, .06), (.66, .14), (.66, nivel), (0, nivel)], cor=cor, suave=False, rug=.12, coat=.9)
    torno([(0, 0), (.62, 0), (.72, .1), (.72, .95), (.56, 1.15), (.56, 1.28)], cor=mat('gelo', **VID), suave=False); cilindro(0, 0, 1.24, .6, .2, tampa, bis=.05)


def mel():
    frasco_doce('#FFAE0F'); caixa(0, -.72, .3, .62, .04, .52, 'creme', r=.02)
    for x, z in ((-.13, .5), (.13, .5), (0, .71), (0, .29)):
        with grupo(x * .95, -.75, z + .06, (90, 0, 0)): forma(poli_pts(6, .125), .04, '#F29A00', r=.012)
    with grupo(.95, -.45, 0, (0, 24, 0)):
        tubo([(0, 0, .5), (0, 0, 1.55)], .06, 'madeira', suave=False); esfera(0, 0, .3, .2, '#E0A04A', esc=(1, 1, 1.4))
        for h, r in ((.14, .17), (.3, .215), (.46, .17)): toro(0, 0, h, r, .04, 'madeira')
        esfera(0, 0, .02, .09, '#FFAE0F', rug=.1, coat=1)
objeto('honey', 'mel', 'honey', 'le miel', elev=18, azim=-10)(mel)


def doce():
    frasco_doce('#C81E3A', 'coral')
    esfera(0, 0, 1.4, .66, 'branco', esc=(1, 1, .32))
    for i in range(14): a = i * math.pi / 7; esfera(.62 * math.cos(a), .62 * math.sin(a), 1.32 - .05 * (i % 2), .14, '#FF5D5D' if i % 2 else 'branco', esc=(1, 1, .9))
    for x, y in ((0, -.2), (-.3, .1), (.3, .05), (.05, .3)): esfera(x, y, 1.58, .1, '#FF5D5D', esc=(1, 1, .3))
    toro(0, 0, 1.24, .6, .035, 'ocre'); caixa(0, -.72, .25, .8, .05, .65, 'creme', r=.02); morango(0, -.78, .32, .46)
objeto('jam', 'doce', 'jam', 'la confiture', elev=20, azim=-10)(doce)


def azeitona(x, y, z, cor='#6B8E23'): esfera(x, y, z, .15, cor, esc=(1.25, 1, 1), rug=.2, coat=.8)


def azeite():
    torno([(0, .06), (.45, .06), (.49, .14), (.49, 1.05), (.3, 1.3), (0, 1.32)], cor='#E8C21A', suave=False, rug=.1, coat=.9)
    torno([(0, 0), (.48, 0), (.55, .08), (.55, 1.1), (.18, 1.55), (.16, 1.95), (.19, 2.0)], cor=mat('gelo', **VID), suave=False); cilindro(0, 0, 1.96, .17, .22, 'verdee', bis=.04)
    caixa(0, -.55, .35, .62, .05, .55, 'creme', r=.02); azeitona(-.1, -.59, .58); azeitona(.14, -.59, .68, '#3F5A1E'); folha(-.05, -.62, .8, .14, (0, -20, 0))
    tubo([(.55, -.45, .06), (1.0, -.5, .25), (1.3, -.5, .55)], .035, 'madeirae')
    azeitona(.82, -.62, .15); azeitona(1.13, -.55, .25, '#3F5A1E'); folha(1.02, -.48, .32, .22, (0, -55, 0)); folha(1.22, -.52, .48, .2, (0, -10, 0))
objeto('oil', 'azeite', 'oil', "l’huile", elev=18, azim=-10)(azeite)


def acucar():
    tigela('turq', r=.95)
    for x, y, z, a in ((-.34, -.2, .35, 20), (.3, -.25, .36, -15), (0, .25, .4, 40), (-.02, -.05, .66, -32), (.36, .25, .5, 10), (-.4, .25, .5, -10)): caixa(x, y, z, .38, .38, .34, '#FFFDF8', r=.05, rot=(6, -5, a), rug=.9, grao=.6)
    for x, y, a in ((.95, -.65, 25), (.55, -.9, -20)): caixa(x, y, 0, .36, .36, .32, '#FFFDF8', r=.05, rot=(0, 0, a), rug=.9, grao=.6)
    with grupo(-.55, -.1, .85, (0, -36, 0)): tubo([(0, 0, 0), (-.75, 0, 0)], .05, 'cinza', suave=False, metal=.8, rug=.25); esfera(.04, 0, 0, .2, 'cinza', esc=(1.3, 1, .45), metal=.8, rug=.25)
objeto('sugar', 'açúcar', 'sugar', 'le sucre', elev=30)(acucar)


def sal():
    with grupo(-.15, 0, 0):
        torno([(0, .05), (.44, .05), (.36, 1.02), (0, 1.02)], cor='#FFFFFF', suave=False, rug=.9, coat=0)
        torno([(0, 0), (.48, 0), (.52, .08), (.4, 1.2)], cor=mat('gelo', **VID), suave=False)
        for h, r in ((.04, .5), (1.2, .4)): toro(0, 0, h, r, .035, 'gelo', rug=.1)
        cilindro(0, 0, 1.2, .43, .26, 'cinza', bis=.04, metal=.7, rug=.3); esfera(0, 0, 1.45, .42, 'cinza', esc=(1, 1, .55), metal=.7, rug=.3)
        for i in range(7): a = i * 6.28 / 6; q = .2 if i < 6 else 0; esfera(q * math.cos(a), q * math.sin(a), 1.45 + .23 * math.sqrt(1 - (q / .42) ** 2), .045, 'preto', esc=(1, 1, .4))
    random.seed(6); esfera(.68, -.4, 0, .36, '#FFFFFF', esc=(1, .8, .4), rug=.9, grao=.8)
    for _ in range(45): esfera(.68 + random.gauss(0, .24), -.4 + random.gauss(0, .14), .03, .032, '#FFFFFF', n=10)
objeto('salt', 'sal', 'salt', 'le sel', elev=24, azim=-10)(sal)


def batata_palha(x, y, z, rot):
    with grupo(x, y, z, rot):
        o = esfera(0, 0, 0, .34, '#FFCF4A', esc=(1, .78, .1), rug=.45)
        for i in range(3): tubo([(-.22, -.08 + i * .09, .035), (0, -.04 + i * .09, .055), (.22, -.08 + i * .09, .035)], .012, '#E8A21C')


def _():
    F([(-.75, 0), (.75, 0), (.66, .25), (.72, 1.35), (-.72, 1.35), (-.66, .25)], 'azul', y=-.05, a=.42, r=.16)
    for i in range(9): caixa(-.64 + i * .16, .15, 1.32, .12, .08, .14, 'cinza', r=.02, metal=.7)
    for x, z, a, b in ((-.3, 1.45, 60, -20), (.22, 1.52, 75, 25), (-.02, 1.66, 80, 0), (.45, 1.38, 62, 50)): batata_palha(x, .14, z, (a, b, 0))
    esfera(0, -.1, .72, .44, 'amarelo', esc=(1, .12, .8)); batata_palha(0, -.2, .72, (78, 18, 0))
    batata_palha(-.78, -.5, .1, (15, 8, 20)); batata_palha(.68, -.55, .12, (20, -12, -30)); batata_palha(.3, -.75, .07, (8, 0, 60))
objeto('crisps', 'batatas fritas de pacote', 'crisps', 'les chips', elev=18, azim=-10)(_)


def fritas():
    random.seed(8)
    for i in range(26):
        x = -.55 + (i % 9) * .137 + random.uniform(-.04, .04); caixa(x, -.12 + (i // 9) * .18, .55, .13, .13, random.uniform(.9, 1.35) - abs(x) * .35, '#FFD03A', r=.03, rot=(random.uniform(-6, 6), x * 22 + random.uniform(-6, 6), 0), rug=.55)
    F([(-.52, 0), (.52, 0), (.78, 1.02), (.45, .86), (0, .8), (-.45, .86), (-.78, 1.02)], 'coral', y=-.3, a=.66, r=.07)
    estrela(0, -.33, .42, .2, 'amarelo', a=.06)
objeto('chips', 'batatas fritas', 'chips', 'les frites', elev=18, azim=-10)(fritas)


def rebucado(x, y, z, cor, c2, s=1, rot=(0, 0, 0)):
    with grupo(x, y, z, rot, s):
        esfera(0, 0, 0, .34, cor, esc=(1.25, 1, 1), coat=1, rug=.15); toro(0, 0, 0, .28, .07, c2, rot=(0, 90, 0), esc=1.02)
        for d in (1, -1):
            cone(0, 0, 0, .26, .36, cor, bis=.02, rot=(0, -d * 90, 0)).location.x = d * .72


def doces():
    rebucado(-.35, .2, 1.0, 'coral', 'branco', 1, (0, -20, 15)); rebucado(.45, -.35, .34, 'violeta', 'amarelo', .85, (0, 8, -20))
    with grupo(.55, .35, 0):
        tubo([(0, 0, .0), (0, 0, 1.2)], .06, 'branco', suave=False)
        with grupo(0, 0, 1.55, (90, 0, 0)):
            cilindro(0, 0, -.1, .5, .2, 'rosa', bis=.08); tubo([((.04 + .4 * i / 60) * math.cos(i * .36), (.04 + .4 * i / 60) * math.sin(i * .36), .11) for i in range(61)], .045, 'branco')
    for x, y, c in ((-.75, -.4, 'verde'), (-.3, -.6, 'amarelo')): esfera(x, y, .24, .26, c, esc=(1, 1, .9), rug=.35, coat=.8)
objeto('sweets', 'doces', 'sweets', 'les bonbons', elev=20, azim=-10)(doces)


def nozes():
    tigela('#8A5A32', r=1.0)
    def noz(x, y, z, a):
        with grupo(x, y, z, (10, a, a * 2)):
            rocha(0, 0, 0, .27, '#C9924E', int(a) % 9, esc=(1, .95, 1.05), ang=.16); toro(0, 0, 0, .265, .022, '#8A5A28', rot=(90, 0, 0))
    def amendoa(x, y, z, a):
        with grupo(x, y, z, (0, a, a)): esfera(0, 0, 0, .2, '#A9602A', esc=(1.35, .65, .9), rug=.6, grao=.7); cone(.18, 0, 0, .11, .17, '#A9602A', bis=.02, rot=(0, 90, 0))
    for x, y, z, a in ((-.4, .1, .6, 10), (.25, .3, .62, 60), (.45, -.2, .6, -30), (0, .02, .85, 35)): noz(x, y, z, a)
    for x, y, z, a in ((-.2, -.45, .66, 20), (.15, -.5, .7, -35), (-.55, -.25, .66, 70), (-.15, .42, .75, -10), (.55, .15, .74, 40)): amendoa(x, y, z, a)
    noz(.95, -.75, .27, 15); amendoa(.45, -1.0, .14, -20)
objeto('nuts', 'frutos secos', 'nuts', 'les noix', elev=34, azim=-8)(nozes)


def sardinha(x, y, z, d=1):
    with grupo(x, y, z, (0, 0, 0 if d > 0 else 180)):
        esfera(0, 0, 0, .17, '#8FB4CC', esc=(3.6, 1, .7), metal=.55, rug=.25); forma([(.5, 0), (.82, .17), (.74, 0), (.82, -.17)], .06, '#5E8CB0', r=.02, z=-.02); esfera(-.42, -.06, .09, .04, 'preto'); tubo([(-.3, 0, .12), (.45, 0, .08)], .02, '#3D6A8C')


def sardinhas():
    L = [(-.9, -.72), (.9, -.72), (1.12, -.5), (1.12, .5), (.9, .72), (-.9, .72), (-1.12, .5), (-1.12, -.5)]; I = [(a * .9, b * .85) for a, b in L]
    forma(L, .12, 'cinza', r=.04, metal=.6, rug=.3); forma(L, .42, 'coral', r=.04, furos=[I[::-1]]); forma(L, .06, 'cinza', r=.02, z=.4, furos=[I[::-1]], metal=.7, rug=.25); forma(I, .05, '#E8B820', r=.01, z=.11, rug=.1)
    for i, y in enumerate((-.37, 0, .37)): sardinha(-.05 if i != 1 else .05, y, .32, 1 if i != 1 else -1)
    with grupo(0, .88, .46, (-24, 0, 0)):
        caixa(0, .06, -.04, 1.8, .06, .55, 'cinza', r=.03, metal=.7, rug=.25); toro(0, .03, .62, .15, .035, 'cinza', rot=(90, 0, 0), metal=.8)
objeto('sardines', 'sardinhas', 'sardines', 'les sardines', elev=44, azim=-10)(sardinhas)


# ===================== animais, trator e celeiro =====================
def patas(cor, casco, xs=(-.45, .55), y=.26, h=.7, r=.14):
    for x in xs:
        for q in (-y, y): cilindro(x, q, .06, r, h, cor, bis=.05); cilindro(x, q, 0, r * 1.08, .17, casco, bis=.04)


def cara(x, y, z, d=.17, r=.075, faces=True):
    for s in (1, -1):
        esfera(x + s * d, y, z, r, 'preto', esc=(.9, .6, 1.2), rug=.15, coat=1); esfera(x + s * d + r * .25, y - r * .65, z + r * .4, r * .28, 'branco', emis=1)
        if faces: esfera(x + s * d * 1.7, y + .05, z - r * 2.1, r * .85, '#FF9EC0', esc=(1, .3, .65), rug=.8, coat=0)


def pendente(pts, r, cor, raios): tubo(pts, r, cor, raios=raios)


def vaca():
    patas('branco', '#3B2F2A'); esfera(.08, .02, 1.0, .6, 'branco', esc=(1.55, .95, .95))
    for p, e, n in (((-.05, -.51, 1.18), (.27, .09, .22), 1), ((.65, -.38, .95), (.22, .14, .25), 2), ((.45, .0, 1.5), (.33, .3, .1), 3), ((-.45, -.4, .82), (.15, .12, .17), 4)): rocha(*p, 1, '#2A2A33', n, esc=e, ang=.3)
    esfera(.42, -.05, .48, .24, 'rosac', esc=(1.1, 1, .8))
    for x, y in ((.3, -.18), (.54, -.18)): cilindro(x, y, .22, .05, .14, 'rosac', bis=.02)
    pendente([(.98, 0, 1.2), (1.2, 0, .95), (1.18, 0, .55)], .04, 'branco', [1, 1, .8]); esfera(1.18, 0, .5, .1, '#2A2A33', esc=(1, 1, 1.5))
    with grupo(-.82, -.28, 1.5, (0, 0, -8)):
        esfera(0, 0, 0, .46, 'branco', esc=(.98, .92, 1)); rocha(.24, -.27, .16, 1, '#2A2A33', 5, esc=(.17, .1, .2), ang=.25); esfera(0, -.27, -.26, .32, '#FFB3C1', esc=(1.2, .85, .8))
        for s in (1, -1): esfera(s * .1, -.56, -.22, .045, '#B5546A', esc=(1, .6, 1.2)); esfera(s * .52, .02, .12, .19, '#2A2A33' if s > 0 else 'branco', esc=(1.35, .5, .72), rot=(0, s * 12, 0)); tubo([(s * .22, 0, .38), (s * .34, 0, .56), (s * .3, 0, .68)], .075, '#E8C98A', raios=[1.2, .8, .4])
        cara(0, -.43, .07, faces=False)
objeto('cow', 'vaca', 'cow', 'la vache')(vaca)


def porco():
    rosa = '#FF9DB4'; patas(rosa, '#C25572', xs=(-.35, .55), h=.45, r=.17); esfera(.12, .03, .8, .66, rosa, esc=(1.35, 1, .95))
    tubo([(.95 + .11 * math.sin(t * .9), .12 * math.cos(t * .9) - .1, .95 + t * .035) for t in range(14)], .04, rosa)
    with grupo(-.62, -.38, 1.08, (0, 0, -8)):
        esfera(0, 0, 0, .52, rosa); cilindro(0, -.44, -.1, .25, .2, '#FF7F9E', bis=.07, rot=(90, 0, 0))
        for s in (1, -1):
            esfera(s * .1, -.65, -.1, .055, '#8E2F4C', esc=(.9, .5, 1.3))
            with grupo(s * .34, -.02, .36, (15, s * 32, 0)): cone(0, 0, 0, .2, .4, rosa, bis=.06); cone(0, -.08, .02, .11, .28, '#FF6F92', bis=.03)
        cara(0, -.47, .17, d=.18)
objeto('pig', 'porco', 'pig', 'le cochon')(porco)


def ovelha():
    patas('#3F3A44', '#2A2630', xs=(-.35, .5), h=.6, r=.11); la = dict(rug=.95, coat=0, sss=.15)
    for i in range(60):
        z = 1 - 2 * (i + .5) / 60; q = math.sqrt(1 - z * z); a = i * 2.39996
        esfera(.15 + .78 * q * math.cos(a), .46 * q * math.sin(a), 1.0 + .43 * z, .24, '#FFFBF0', n=20, **la)
    esfera(.15, 0, 1.0, .52, '#FFFBF0', esc=(1.55, .95, .9), **la); esfera(1.05, 0, 1.15, .17, '#FFFBF0', **la)
    with grupo(-.7, -.42, 1.27, (0, 0, -8)):
        esfera(0, 0, -.06, .34, '#4A434F', esc=(.95, .9, 1.15))
        for s in (1, -1): esfera(s * .42, .04, .02, .15, '#4A434F', esc=(1.6, .5, .7), rot=(0, s * 22, 0))
        for a, c, r in ((0, .34, .2), (-.19, .27, .15), (.19, .27, .15)): esfera(a, -.04, c, r, '#FFFBF0', **la)
        for s in (1, -1): esfera(s * .13, -.3, .05, .1, 'branco', esc=(.9, .5, 1.1)); esfera(s * .13, -.355, .04, .055, 'preto', esc=(1, .6, 1.15), rug=.1)
        esfera(0, -.33, -.2, .075, '#FF9EB5', esc=(1.3, .5, .8))
objeto('sheep', 'ovelha', 'sheep', 'le mouton')(ovelha)


def equino(pelo, crina, focinho, orelha, cauda=True, malha=True):
    patas(pelo, '#2E211B', xs=(-.4, .6), h=.95, r=.13); esfera(.15, .03, 1.2, .5, pelo, esc=(1.6, .92, .95))
    tubo([(-.35, 0, 1.25), (-.62, -.08, 1.6), (-.78, -.18, 1.98)], .27, pelo, raios=[1.25, .95, .85])
    tubo([(-.32, .05, 1.66), (-.5, .02, 1.98), (-.7, -.08, 2.32)], .14, crina, raios=[.6, 1.1, .9])
    if cauda: tubo([(.9, 0, 1.45), (1.22, 0, 1.28), (1.3, 0, .8), (1.22, 0, .42)], .15, crina, raios=[.5, 1, 1.15, .4])
    else: tubo([(.9, 0, 1.4), (1.15, 0, 1.1), (1.18, 0, .72)], .045, pelo); esfera(1.18, 0, .62, .11, crina, esc=(1, 1, 1.7))
    with grupo(-.86, -.3, 2.1, (0, 0, -20)):
        esfera(0, 0, .02, .34, pelo, esc=(1, .95, 1.05)); tubo([(0, -.05, 0), (-.04, -.36, -.3)], .24, pelo, suave=False, raios=[1.05, .95]); esfera(-.05, -.42, -.36, .27, focinho, esc=(1.08, .9, .88))
        for s in (1, -1):
            esfera(-.05 + s * .11, -.65, -.34, .045, '#3A1E14', esc=(1, .5, 1.3))
            with grupo(s * .2, .06, .27, (0, s * 18, 0)): esfera(0, 0, orelha, .11, pelo, esc=(1, .65, orelha / .11 + .15)); esfera(0, -.055, orelha, .065, '#F2A6A0', esc=(1, .5, orelha / .09))
        if malha: esfera(0, -.3, .1, .09, 'branco', esc=(.8, .35, 2), rot=(-32, 0, 0))
        cara(0, -.29, .11, d=.2, r=.065, faces=False)
        for a, c in ((-.08, .36), (.07, .38), (0, .3)): esfera(a, -.1, c, .11, crina, esc=(1, .8, 1.1))


objeto('horse', 'cavalo', 'horse', 'le cheval')(lambda: equino('#C26B2C', '#3B231A', '#E8B98C', .2))
objeto('donkey', 'burro', 'donkey', "l’âne")(lambda: equino('#8E93A3', '#3D3F4C', '#F0E9E2', .34, False, False))


def cabra():
    pelo = '#E9D3AE'; patas(pelo, '#4A362A', xs=(-.32, .5), h=.7, r=.11); esfera(.12, .03, 1.0, .46, pelo, esc=(1.55, .9, .95)); rocha(.3, -.34, 1.08, 1, '#B07A48', 2, esc=(.34, .14, .25), ang=.25)
    tubo([(.8, 0, 1.2), (1.0, 0, 1.45), (1.02, 0, 1.62)], .1, pelo, raios=[1, .9, .3]); tubo([(-.35, 0, 1.1), (-.68, -.18, 1.5)], .2, pelo, suave=False)
    with grupo(-.76, -.3, 1.66, (0, 0, -12)):
        esfera(0, 0, 0, .34, pelo); esfera(0, -.24, -.18, .23, '#FFF1D6', esc=(1.05, 1, .85)); esfera(0, -.46, -.13, .055, '#6B3F2A', esc=(1.4, .6, .8))
        cone(0, -.3, -.35, .12, .42, '#FFF8EA', bis=.03, rot=(180, 0, 0))
        for s in (1, -1):
            tubo([(s * .14, 0, .28), (s * .24, .06, .62), (s * .4, .22, .78), (s * .56, .36, .72)], .085, '#8A6A45', raios=[1.2, 1, .7, .25]); esfera(s * .45, .02, .0, .14, pelo, esc=(1.7, .5, .65), rot=(0, s * 15, 0))
        cara(0, -.31, .07, d=.15, r=.065, faces=False)
objeto('goat', 'cabra', 'goat', 'la chèvre')(cabra)


def cao():
    pelo = '#D99A54'
    def orelhas():
        for s in (1, -1): tubo([(s * .32, -.05, 1.34), (s * .62, -.1, 1.22), (s * .68, -.14, .86)], .17, '#7A4A28', raios=[.7, 1.05, .95])
        toro(0, -.02, .5, .53, .055, 'coral', rot=(8, 0, 0)); esfera(0, -.58, .44, .09, 'amarelo', metal=.5, rug=.3); esfera(.24, -.45, .98, .17, '#7A4A28', esc=(1, .4, 1.1))
    bicho(pelo, '#FFF1D6', orelha=None, bs='aberta', extra=orelhas); tubo([(.35, .35, .2), (.7, .3, .4), (.82, .2, .75)], .11, pelo, raios=[1.2, .9, .5])
objeto('dog', 'cão', 'dog', 'le chien', elev=10, azim=-12)(cao)


def gato():
    av_gato()
    for s in (1, -1):
        for dz in (.06, -.05): tubo([(s * .2, -.6, .66), (s * .62, -.52, .66 + dz)], .009, 'preto', suave=False)
objeto('cat', 'gato', 'cat', 'le chat', elev=10, azim=-12)(gato)
objeto('rabbit', 'coelho', 'rabbit', 'le lapin', elev=10, azim=-12)(lambda: av_coelho())


def ave(corpo, asa, bico, pata, x=0, y=0, z=0, s=1, pesc=True):
    """Corpo de ave virado para a esquerda, com a cabeça voltada para a câmara."""
    with grupo(x, y, z, esc=s):
        for d in (-.2, .2):
            cilindro(.08, d, .05, .05, .35, pata, bis=.01); 
            for a in (-35, 0, 35): tubo([(.08, d, .05), (.08 - .26 * math.cos(math.radians(a)), d + .26 * math.sin(math.radians(a)), .04)], .045, pata, suave=False)
        esfera(.15, 0, .82, .56, corpo, esc=(1.2, .92, .9)); esfera(.32, -.45, .86, .3, asa, esc=(1.35, .4, .8), rot=(0, -10, 0))
        if pesc: tubo([(-.22, -.04, .95), (-.45, -.14, 1.45)], .24, corpo, suave=False, raios=[1.25, 1])
        esfera(-.48, -.18, 1.55, .36, corpo); cara(-.48, -.5, 1.62, d=.13, r=.062, faces=False)


def galinha():
    for a, c, h in ((-28, '#8A3B1C', 1.0), (0, '#C2571F', 1.15), (28, '#8A3B1C', .92)): tubo([(.6, 0, .9), (1.0, a * .006, h + .2), (1.12, a * .009, h + .55)], .15, c, raios=[1.2, 1, .25])
    ave('#D9752E', '#A84E1E', 'amarelo', '#F2A20C')
    cone(-.48, -.52, 1.44, .11, .26, 'amarelo', bis=.02, rot=(100, 0, 0))
    for dx, h, r in ((-.17, 1.86, .11), (0, 1.95, .13), (.17, 1.87, .11)): esfera(-.48 + dx, -.2, h, r, '#EE2F2A')
    for s in (1, -1): esfera(-.48 + s * .05, -.5, 1.27, .075, '#EE2F2A', esc=(1, .7, 1.6))
objeto('hen', 'galinha', 'hen', 'la poule')(galinha)


def pato(agua=False):
    ave('#FFFFFF', '#E3EAF2', 'laranja', '#FF8A10'); tubo([(.72, 0, .95), (1.02, 0, 1.2)], .17, '#FFFFFF', suave=False, raios=[1.2, .2])
    esfera(-.48, -.6, 1.46, .17, '#FF9A10', esc=(1.35, 1.3, .48)); tubo([(-.66, -.63, 1.45), (-.48, -.8, 1.44), (-.3, -.63, 1.45)], .012, '#C96A00')
objeto('duck', 'pato', 'duck', 'le canard')(pato)


def pinto():
    am = '#FFD92E'; esfera(0, 0, .66, .52, am, rug=.8, coat=0, sss=.2); esfera(0, -.1, 1.3, .42, am, rug=.8, coat=0, sss=.2)
    for s in (1, -1): esfera(s * .5, -.02, .7, .22, '#FFC20E', esc=(.65, .9, 1.25), rot=(0, -s * 28, 0))
    cara(0, -.49, 1.4, d=.16, r=.07); cone(0, -.45, 1.24, .12, .24, '#FF8A10', bis=.02, rot=(95, 0, 0))
    for a, b in ((0, 1.76), (-.09, 1.71), (.09, 1.72)): tubo([(a * .4, -.1, 1.66), (a * 1.6, -.1, b + .1)], .035, am, raios=[1, .3])
    for s in (-.2, .2):
        for a in (-35, 0, 35): tubo([(s, -.1, .12), (s + .24 * math.sin(math.radians(a)), -.1 - .34 * math.cos(math.radians(a)), .04)], .045, '#FF8A10', suave=False)
objeto('chick', 'pintainho', 'chick', 'le poussin', elev=14, azim=-14)(pinto)


def roda(x, y, r, e=.34, jante='amarelo'):
    with grupo(x, y, r, (90, 0, 0)):
        cilindro(0, 0, -e / 2, r, e, '#2B3345', bis=.12, rug=.7); cilindro(0, 0, -e / 2 - .03, r * .55, e + .06, jante, bis=.04); cilindro(0, 0, -e / 2 - .07, r * .18, e + .14, 'cinzae', bis=.02)
        for i in range(14): a = i * 2 * math.pi / 14; caixa(r * .97 * math.cos(a), r * .97 * math.sin(a), -e / 2, .1, r * .2, e, '#2B3345', r=.03, rot=(0, 0, i * 360 / 14 + 20))


def trator():
    for y in (-.6, .6): roda(.6, y, .72); roda(-1.0, y * .85, .4, .28)
    caixa(-.55, 0, .52, 1.25, .66, .55, '#23A455', r=.14); caixa(.45, 0, .55, 1.05, .8, .45, '#23A455', r=.1)
    for i in range(3): caixa(-1.19, 0, .62 + i * .13, .05, .46, .05, 'amarelo', r=.015)
    for x in (.05, .92):
        for y in (-.36, .36): caixa(x, y, .95, .09, .09, 1.0, '#23A455', r=.03)
    caixa(.48, 0, 1.92, 1.15, .98, .16, 'amarelo', r=.07); caixa(.48, 0, 1.0, .84, .7, .9, mat('gelo', **VID), r=.04); caixa(.7, 0, 1.0, .25, .45, .55, 'preto', r=.08)
    toro(.25, 0, 1.45, .2, .035, 'preto', rot=(0, 55, 0)); cilindro(-.72, 0, 1.0, .075, .8, 'cinzae', bis=.02); cilindro(-.72, 0, 1.75, .11, .14, 'preto', bis=.02); esfera(-1.17, -.2, .93, .09, 'amareloc', emis=1)
objeto('tractor', 'trator', 'tractor', 'le tracteur', elev=14, azim=-24)(trator)


def celeiro():
    verm = '#D93B32'; P = [(-1.1, 0), (1.1, 0), (1.1, 1.15), (.72, 1.72), (0, 2.02), (-.72, 1.72), (-1.1, 1.15)]
    F(P, verm, y=-.6, a=1.4, r=.04)
    T = [(-1.27, 1.1), (-.84, 1.8), (0, 2.16), (.84, 1.8), (1.27, 1.1)]
    for (a, b), (c, d) in zip(T, T[1:]): caixa((a + c) / 2, .1, (b + d) / 2 - .07, math.hypot(c - a, d - b) + .09, 1.62, .14, '#6B3F35', r=.05, rot=(0, -math.degrees(math.atan2(d - b, c - a)), 0))
    def risca(a, b): tubo([(a[0], -.66, a[1]), (b[0], -.66, b[1])], .045, 'branco', suave=False)
    caixa(0, -.62, .03, 1.1, .05, 1.0, '#A82A24', r=.02)
    for a, b in (((-.55, .05), (.55, .05)), ((-.55, 1.03), (.55, 1.03)), ((-.55, .05), (-.55, 1.03)), ((.55, .05), (.55, 1.03)), ((0, .05), (0, 1.03)), ((-.55, .05), (0, 1.03)), ((0, .05), (-.55, 1.03)), ((0, .05), (.55, 1.03)), ((.55, .05), (0, 1.03))): risca(a, b)
    caixa(0, -.62, 1.28, .46, .05, .4, '#FFC23A', r=.02)
    for a, b in (((-.25, 1.28), (.25, 1.28)), ((-.25, 1.68), (.25, 1.68)), ((-.25, 1.28), (-.25, 1.68)), ((.25, 1.28), (.25, 1.68))): risca(a, b)
objeto('barn', 'celeiro', 'barn', 'la grange', elev=12, azim=-22)(celeiro)


# ===================== roupa =====================
def costura(pts, cor='branco', y=-.02, r=.022, suave=False): tubo([(x, y, z) for x, z in pts], r, cor, suave=suave)
def botao(x, z, y=-.03, r=.075, cor='branco'): cilindro(x, y + .03, z, r, .06, cor, bis=.02, rot=(90, 0, 0))


def tshirt(cor='#12B5B0'):
    F([(-.55, 0), (.55, 0), (.56, 1.15), (.82, .95), (1.12, 1.4), (.72, 1.74), (.36, 1.86), (.22, 1.66), (0, 1.58), (-.22, 1.66), (-.36, 1.86), (-.72, 1.74), (-1.12, 1.4), (-.82, .95), (-.56, 1.15)], cor, a=.26)
    costura([(-.34, 1.85), (-.22, 1.66), (0, 1.58), (.22, 1.66), (.34, 1.85)], r=.05)
    for a, b in (((-1.06, 1.36), (-.78, 1.02)), ((1.06, 1.36), (.78, 1.02))): costura([a, b])
    estrela(0, -.03, 1.0, .3, 'amarelo', a=.07)
objeto('t-shirt', 't-shirt', 'T-shirt', 'le t-shirt', elev=8, azim=-12)(lambda: tshirt())


def calcas(cor='#3566C4'):
    F([(-.72, 0), (-.18, 0), (0, 1.28), (.18, 0), (.72, 0), (.62, 2.15), (-.62, 2.15)], cor, a=.3)
    caixa(0, -.02, 1.93, 1.27, .08, .2, '#24478C', r=.03); botao(0, 2.02, -.08, .065, 'amarelo'); costura([(0, 1.9), (0, 1.3)], 'amarelo', r=.018)
    for s in (1, -1): costura([(s * .58, 1.62), (s * .36, 1.68), (s * .24, 1.92)], 'amarelo', suave=True, r=.018); costura([(s * .69, .14), (s * .21, .14)], 'amarelo', r=.018)
objeto('trousers', 'calças', 'trousers', 'le pantalon', elev=8, azim=-12)(lambda: calcas())


def calcoes(cor='#FF8A1F'):
    F([(-.9, 0), (-.14, 0), (0, .42), (.14, 0), (.9, 0), (.72, 1.3), (-.72, 1.3)], cor, a=.32)
    caixa(0, -.02, 1.08, 1.47, .08, .22, '#E06A0A', r=.04)
    for s in (1, -1): tubo([(0, -.09, 1.18), (s * .17, -.11, .98), (s * .14, -.1, .72)], .032, 'branco'); costura([(s * .9, .2), (s * .17, .2)], r=.04)
objeto('shorts', 'calções', 'shorts', 'le short', elev=8, azim=-12)(lambda: calcoes())


def saia(cor='#F0569E'):
    F([(-1.05, .08), (-.7, -.02), (-.35, .1), (0, -.02), (.35, .1), (.7, -.02), (1.05, .08), (.55, 1.4), (-.55, 1.4)], cor, a=.3)
    caixa(0, -.01, 1.28, 1.16, .36, .22, '#C22F78', r=.05).location.y = .15
    for a, b in ((-.3, -.7), (0, 0), (.3, .7)): costura([(a, 1.24), (b, .14)], '#C22F78', r=.035)
objeto('skirt', 'saia', 'skirt', 'la jupe', elev=8, azim=-12)(lambda: saia())


def vestido(cor='#EE3340'):
    F([(-1.0, 0), (1.0, 0), (.38, 1.3), (.5, 1.66), (.82, 1.62), (.72, 1.96), (.42, 2.14), (.24, 2.12), (0, 1.9), (-.24, 2.12), (-.42, 2.14), (-.72, 1.96), (-.82, 1.62), (-.5, 1.66), (-.38, 1.3)], cor, a=.3)
    caixa(0, -.03, 1.22, .8, .08, .17, 'branco', r=.03); botao(0, 1.3, -.09, .09, 'amarelo'); costura([(-.23, 2.11), (0, 1.9), (.23, 2.11)], r=.035)
    for x, z in ((-.55, .28), (0, .22), (.55, .28), (-.28, .62), (.28, .62), (0, .95), (-.18, 1.62), (.18, 1.62)): esfera(x, -.01, z, .085, 'branco', esc=(1, .3, 1))
objeto('dress', 'vestido', 'dress', 'la robe', elev=8, azim=-12)(lambda: vestido())


def mangas(cor, punho, y=0):
    for s in (1, -1):
        F([(s * .5, 1.82), (s * .86, 1.66), (s * 1.22, .42), (s * .86, .3), (s * .5, 1.2)][::s], cor, y=y + .02, a=.26)
        tubo([(s * 1.22, y + .14, .42), (s * .86, y + .14, .3)], .16, punho, suave=False)


def camisola(cor='#8A5CF6'):
    mangas(cor, '#6337C9'); F([(-.62, .18), (.62, .18), (.62, 1.75), (.3, 1.92), (0, 1.78), (-.3, 1.92), (-.62, 1.75)], cor, a=.3)
    caixa(0, -.0, .05, 1.28, .34, .26, '#6337C9', r=.09).location.y = .15
    for i in range(11): costura([(-.55 + i * .11, .1), (-.55 + i * .11, .28)], cor, y=-.035, r=.018)
    tubo([(-.32, .06, 1.9), (-.2, -.02, 1.76), (0, -.03, 1.7), (.2, -.02, 1.76), (.32, .06, 1.9)], .095, '#6337C9')
    for z, c in ((1.22, 'amarelo'), (.92, 'branco')): costura([(-.56 + i * .14, z + (.13 if i % 2 else 0)) for i in range(9)], c, r=.05)
objeto('jumper', 'camisola', 'jumper', 'le pull', elev=8, azim=-12)(lambda: camisola())


def blusao(cor='#23A455'):
    esc = '#137A3E'; mangas(cor, esc); F([(-.66, .3), (.66, .3), (.64, 1.8), (.3, 2.0), (-.3, 2.0), (-.64, 1.8)], cor, a=.3)
    F([(-.28, 2.0), (.28, 2.0), (0, 1.35)], 'branco', y=-.03, a=.05, r=.012)
    for s in (1, -1):
        F([(s * .03, 1.36), (s * .24, 2.06), (s * .42, 2.0), (s * .46, 1.62)][::s], esc, y=-.09, a=.08, r=.025); costura([(s * .5, .86), (s * .24, .62)], 'preto', y=-.02, r=.028)
    caixa(0, -.0, .2, 1.36, .36, .22, esc, r=.08).location.y = .15
    costura([(0, .24), (0, 1.36)], 'cinza', y=-.04, r=.035); caixa(0, -.09, 1.02, .09, .05, .24, 'cinza', r=.02, metal=.8, rug=.25)
objeto('jacket', 'casaco', 'jacket', 'le blouson', elev=8, azim=-12)(lambda: blusao())


def sobretudo(cor='#E0A020'):
    esc = '#A86E0C'
    with grupo(0, 0, .7): mangas(cor, esc)
    F([(-.82, 0), (.82, 0), (.58, 1.45), (.62, 2.5), (.3, 2.72), (-.3, 2.72), (-.62, 2.5), (-.58, 1.45)], cor, a=.3)
    for s in (1, -1):
        F([(s * .02, 1.95), (s * .26, 2.8), (s * .52, 2.66), (s * .34, 2.4), (s * .52, 2.3)][::s], esc, y=-.09, a=.09, r=.025); costura([(s * .5, .92), (s * .26, .8)], esc, r=.04)
        for z in (1.75, 1.05, .65): botao(s * .2, z, -.05, .09, '#4A2E12')
    costura([(.06, .04), (.06, 1.95)], esc, r=.018); caixa(0, -.03, 1.33, 1.2, .08, .2, '#4A2E12', r=.03); caixa(0, -.09, 1.32, .26, .05, .24, 'amarelo', r=.03, metal=.7, rug=.3)
objeto('coat', 'sobretudo', 'coat', 'le manteau', elev=8, azim=-12)(lambda: sobretudo())


def meia(x, y, z, cor='branco', c2='coral', ry=0):
    with grupo(x, y, z, (0, ry, 0)):
        F([(-.05, 0), (.3, -.02), (.42, .2), (.4, .55), (.44, 1.6), (-.14, 1.6), (-.12, .72), (-.6, .46), (-.68, .2), (-.5, .02)], cor, a=.3, r=.12)
        for h, c in ((1.36, c2), (1.12, c2)): caixa(.15, .15, h, .6, .33, .12, c, r=.04)
        F([(-.66, .2), (-.5, .02), (-.3, .01), (-.34, .44), (-.6, .42)], c2, y=-.012, a=.325, r=.05)
def meias(): meia(.42, .35, .28, ry=8); meia(-.2, -.1, 0, ry=-4)
objeto('socks', 'meias', 'socks', 'les chaussettes', elev=10, azim=-10)(meias)


def par(f): f(.3, .55, 0); f(-.2, -.5, 0)


def calcado(cor, sola, h, colar, x, y, z):
    with grupo(x, y, z):
        P = [(1.0 * math.cos(math.radians(a)), (.42 + .04 * -math.cos(math.radians(a))) * math.sin(math.radians(a))) for a in range(0, 360, 15)]
        forma(P, h, sola, r=min(.09, h * .45))
        esfera(-.4, 0, h + .14, .4, cor, esc=(1.4, .95, .65)); esfera(.02, 0, h + .2, .34, cor, esc=(1.4, 1.05, .95)); esfera(.46, 0, h + .3, .42, cor, esc=(1.12, .93, 1))
        toro(.52, 0, h + .66, .24, .065, colar, esc=(1.15, 1, 1)); esfera(.52, 0, h + .66, .23, '#3A2418', esc=(1.15, 1, .22))


def sapato(x, y, z):
    calcado('#8A4A24', '#2E1A10', .14, '#B06A38', x, y, z)
    with grupo(x, y, z):
        tubo([(-.08, -.36, .42), (-.1, -.2, .66), (-.1, 0, .71), (-.1, .2, .66), (-.08, .36, .42)], .07, '#5A2E14'); esfera(-.09, -.34, .54, .07, 'amarelo', metal=.6, rug=.3)
objeto('shoes', 'sapatos', 'shoes', 'les chaussures', elev=26, azim=-22)(lambda: par(sapato))


def sapatilha(x, y, z):
    calcado('#FFFFFF', 'turq', .26, 'coral', x, y, z)
    with grupo(x, y, z):
        for a, h in ((-.2, .78), (0, .82), (.18, .84)): tubo([(a, -.24, h - .1), (a, 0, h + .02), (a, .24, h - .1)], .045, 'coral')
        tubo([(-.6, -.39, .42), (-.15, -.41, .42), (.3, -.41, .6), (.7, -.36, .74)], .06, 'coral', raios=[.4, 1.2, 1.1, .6])
objeto('trainers', 'sapatilhas', 'trainers', 'les baskets', elev=26, azim=-22)(lambda: par(sapatilha))


def bota(x, y, z):
    with grupo(x, y, z):
        F([(-.85, .12), (.5, .12), (.55, 1.6), (-.18, 1.6), (-.18, .72), (-.55, .66), (-.86, .5)], '#EE3340', a=.6, r=.2)
        F([(-.92, 0), (.58, 0), (.58, .2), (-.92, .2)], '#5A1620', y=-.04, a=.68, r=.05)
        caixa(.18, .3, 1.5, .84, .7, .17, 'amarelo', r=.06); esfera(.18, .3, 1.66, .27, '#7A1822', esc=(1.15, 1, .18))
objeto('boots', 'botas', 'boots', 'les bottes', elev=16, azim=-18)(lambda: par(bota))


def chapeu():
    torno([(0, .1), (.7, .12), (1.3, .02), (1.36, .08), (1.28, .13), (.7, .24), (.66, .7), (.55, .92), (0, .96)], cor='#F4C96B', rug=.7, grao=.3); torno([(.715, .23), (.69, .5)], cor='coral', suave=False)
    for s in (1, -1): F([(0, .36), (s * .34, .52), (s * .32, .18)][::s], 'coral', y=-.78, a=.09, r=.035)
    esfera(0, -.78, .36, .09, 'coral')
objeto('hat', 'chapéu', 'hat', 'le chapeau', elev=20, azim=-10)(chapeu)


def bone():
    with grupo(0, 0, 0, (0, 0, 52)):
        torno([(.86, 0), (.85, .3), (.7, .62), (.42, .82), (0, .9)], cor='#2F6BF0'); cilindro(0, 0, -.02, .84, .06, '#1E3A8A', bis=.01); esfera(0, 0, .9, .09, 'coral')
        P = [(.82 * math.cos(math.radians(a)), .82 * math.sin(math.radians(a))) for a in range(215, 330, 10)] + [(.66, -1.2), (.34, -1.55), (0, -1.66), (-.34, -1.55), (-.66, -1.2)]
        forma(P, .12, 'coral', r=.045, z=.02)
        for a in (-55, 0, 55): tubo([(r * math.sin(math.radians(a)), -r * math.cos(math.radians(a)), h) for r, h in ((.87, .08), (.82, .42), (.66, .68), (.36, .86), (0, .91))], .018, '#1E3A8A')
        esfera(0, -.8, .38, .2, 'branco', esc=(1.1, .3, 1))
objeto('cap', 'boné', 'cap', 'la casquette', elev=20, azim=-8)(bone)


def cachecol():
    cor, c2 = '#EE3340', '#FFF1D6'
    for i, h in enumerate((1.5, 1.72)): tubo([(.66 * math.cos(math.radians(a)), .42 * math.sin(math.radians(a)), h + .1 * math.sin(math.radians(a + i * 90))) for a in range(0, 360, 30)], .2, cor if i == 0 else '#F5555F', fechado=True)
    for x, dx, baixo, y in ((-.12, -.26, .16, -.54), (.3, .2, .5, -.46)):
        with grupo(x, y, 1.5, (0, -math.degrees(math.atan2(dx, 1.5 - baixo)), 0)):
            L = 1.5 - baixo; caixa(0, 0, -L, .46, .17, L, cor, r=.07)
            for k in (.16, .34): caixa(0, 0, -L + k, .47, .18, .09, c2, r=.02)
            for j in range(5): tubo([(-.18 + j * .09, 0, -L + .02), (-.19 + j * .095, 0, -L - .2)], .028, cor, suave=False)
objeto('scarf', 'cachecol', 'scarf', "l’écharpe", elev=16, azim=-10)(cachecol)


def luva(x, z, s, ry):
    with grupo(x, 0, z, (0, ry, 0)):
        F([(-.34, .2), (.34, .2), (.4, .95), (-.4, .95)], '#2F6BF0', a=.28, r=.12)
        for i, (a, h) in enumerate(((-.29, 1.46), (-.097, 1.62), (.097, 1.66), (.29, 1.5))): tubo([(s * a, .14, .85), (s * a * 1.15, .14, h)], .098, '#2F6BF0', suave=False)
        tubo([(-s * .28, .14, .5), (-s * .56, .14, .82), (-s * .62, .14, 1.12)], .125, '#2F6BF0')
        caixa(0, .14, 0, .72, .34, .28, 'amarelo', r=.08)
objeto('gloves', 'luvas', 'gloves', 'les gants', elev=8, azim=-8)(lambda: (luva(-.58, .1, 1, -12), luva(.58, .1, -1, 12)))


def pijama():
    cor, esc = '#7FB2FF', '#2F5FC4'
    with grupo(-.55, 0, .72, (0, -4, 0), .9):
        mangas(cor, esc); F([(-.62, .1), (.62, .1), (.62, 1.75), (.3, 1.92), (-.3, 1.92), (-.62, 1.75)], cor, a=.3)
        for s in (1, -1): F([(0, 1.45), (s * .24, 1.98), (s * .46, 1.8)][::s], 'branco', y=-.07, a=.07, r=.02)
        for h in (1.2, .8, .4): botao(0, h, -.04, .085, 'amarelo')
        for x, h in ((-.36, .95), (.34, 1.2), (.3, .42), (-.32, .35)): estrela(x, -.02, h, .13, 'amarelo', a=.05)
    with grupo(.72, -.45, 0, (0, 7, 0), .82):
        F([(-.66, 0), (-.14, 0), (0, 1.05), (.14, 0), (.66, 0), (.58, 1.75), (-.58, 1.75)], cor, a=.3)
        caixa(0, -.02, 1.55, 1.18, .08, .2, esc, r=.03)
        for s in (1, -1): caixa(s * .4, .15, .02, .56, .34, .16, esc, r=.05); tubo([(0, -.09, 1.62), (s * .16, -.1, 1.36)], .03, 'branco')
        for x, h in ((-.36, 1.15), (.36, .85), (-.42, .5), (.4, .42), (.32, 1.3)): estrela(x, -.02, h, .12, 'amarelo', a=.05)
objeto('pyjamas', 'pijama', 'pyjamas', 'le pyjama', elev=8, azim=-10)(pijama)


def guarda_chuva():
    n = 8; cores = ('#EE3340', '#FFCB3C')
    def pt(a, t): return (1.45 * math.sin(t) * math.cos(a), 1.45 * math.sin(t) * math.sin(a), 1.2 + .95 * math.cos(t))
    for i in range(n):
        a0, a1 = i * 2 * math.pi / n, (i + 1) * 2 * math.pi / n
        def f(bm):
            V = [[bm.verts.new(pt(a0 + (a1 - a0) * j / 8, max(.02, 1.4 * k / 10 - (.11 * math.sin(math.pi * j / 8) if k == 10 else 0)))) for j in range(9)] for k in range(11)]
            for k in range(10):
                for j in range(8): bm.faces.new((V[k][j], V[k + 1][j], V[k + 1][j + 1], V[k][j + 1]))
        _obj_(_bm_(f), mat(cores[i % 2], rug=.35), (0, 0, 0))
        tubo([pt(a0, 1.4 * k / 8 + .02) for k in range(9)], .022, 'tinta'); esfera(*pt(a0, 1.42), .05, 'tinta')
    cilindro(0, 0, 2.12, .05, .24, 'tinta', bis=.02)
    tubo([(0, 0, 2.1), (0, 0, .25), (.02, 0, .08), (.18, 0, .0), (.34, 0, .08), (.36, 0, .25)], .065, 'tinta')
    tubo([(0, 0, .42), (0, 0, .2), (.03, 0, .07), (.18, 0, .0), (.33, 0, .07), (.36, 0, .25)], .11, '#8A5A32')
objeto('umbrella', 'guarda-chuva', 'umbrella', 'le parapluie', elev=14, azim=-8)(guarda_chuva)


def oculos():
    for s in (1, -1):
        q = [(s * .62 + .48 * math.cos(math.radians(a)), 0, .5 + .42 * math.sin(math.radians(a))) for a in range(0, 360, 30)]
        tubo(q, .085, '#8A5CF6', fechado=True); cilindro(s * .62, .03, .5, .44, .02, mat('gelo', **VID), bis=.001, rot=(90, 0, 0)); tubo([(s * .86, -.03, .68), (s * .72, -.03, .77)], .025, 'branco', suave=False)
        tubo([(s * 1.08, 0, .66), (s * 1.22, .25, .68), (s * 1.18, 1.15, .66), (s * 1.12, 1.45, .36)], .07, '#8A5CF6')
    tubo([(-.17, 0, .62), (0, -.03, .76), (.17, 0, .62)], .065, '#8A5CF6')
objeto('glasses', 'óculos', 'glasses', 'les lunettes', elev=18, azim=-18)(oculos)


# ===================== figuras =====================
def por(f, x, y, z=0, s=1, rz=0):
    with grupo(x, y, z, (0, 0, rz), s): f()


@figura('quinta', 'Uma quinta com o celeiro e os animais: vaca, porco, ovelha, cavalo, pato no lago e galinha.', fundo='#BFE3FF', elev=24, margem=.07)
def _():
    caixa(0, .2, -.4, 10.2, 6.4, .4, 'relva', r=.15, rug=.9, coat=0, sss=0)
    por(celeiro, -2.7, 2.2, 0, 1.3, 8)
    for i in range(9):
        x = -.6 + i * .66; caixa(x, 3.0, 0, .14, .14, .8, 'madeira', r=.04)
    for h in (.35, .62): caixa(2.04, 3.02, h, 5.5, .08, .1, 'madeira', r=.02)
    cilindro(3.0, -1.35, 0, 1.45, .05, 'agua', bis=.02, rug=.1, coat=.8)
    por(lambda: equino('#C26B2C', '#3B231A', '#E8B98C', .2), 2.9, 1.5, 0, 1.0)
    por(vaca, .2, 1.3, 0, 1.0, 6)
    por(ovelha, -3.45, -.5, 0, .95, 8)
    por(porco, -1.05, -1.2, 0, .95, 8)
    por(galinha, 1.0, -1.9, 0, .8, 10)
    por(pato, 3.1, -1.4, -.1, .85)
    for x, y in ((4.5, 2.4), (-4.5, .9)): arvore(x, y, 1.5, 0)
    parte('barn', 'celeiro', (-2.7, 1.32, 1.75), 'Casa grande onde se guardam a palha e os animais.')
    parte('cow', 'vaca', (.1, .72, 1.05), 'Animal da quinta que nos dá leite.')
    parte('horse', 'cavalo', (3.2, 1.03, 1.2), 'Animal que corre muito e que se pode montar.')
    parte('sheep', 'ovelha', (-3.25, -1.0, .95), 'Animal que nos dá lã.')
    parte('pig', 'porco', (-.95, -1.85, .75), 'Animal cor-de-rosa, de focinho redondo e cauda enrolada.')
    parte('duck', 'pato', (3.22, -1.86, .65), 'Ave que nada no lago.')
    parte('hen', 'galinha', (1.12, -2.36, .7), 'Ave que põe ovos.')


def garfo():
    caixa(0, -.5, 0, .2, 1.3, .1, 'cinza', r=.05, metal=.9, rug=.22); caixa(0, .3, 0, .46, .36, .09, 'cinza', r=.05, metal=.9, rug=.22)
    for i in range(4): caixa(-.174 + i * .116, .72, 0, .07, .6, .08, 'cinza', r=.03, metal=.9, rug=.22)
def faca():
    caixa(0, -.62, 0, .22, 1.05, .14, 'coral', r=.07)
    forma([(-.12, -.12), (.14, -.12), (.17, .6), (.08, .98), (-.04, 1.05), (-.12, .95)], .08, 'cinza', r=.025, metal=.9, rug=.22)
def colher():
    caixa(0, -.4, 0, .18, 1.5, .1, 'cinza', r=.05, metal=.9, rug=.22); esfera(0, .66, .07, .3, 'cinza', esc=(.95, 1.35, .25), metal=.9, rug=.22); esfera(0, .66, .12, .22, 'cinzae', esc=(.95, 1.35, .12), metal=.9, rug=.25)


@figura('mesa-posta', 'Uma mesa posta vista de cima: prato, copo, talheres e guardanapo.', fundo='#FFE7C2', elev=58, margem=.08)
def _():
    caixa(0, 0, -.14, 6.6, 4.1, .14, '#5B8DEF', r=.06, rug=.9, coat=0, sss=0)
    prato(0, -.2, 0, 1.3, 'branco'); toro(0, -.2, .27, 1.16, .045, 'coral')
    copo(1.5, 1.25, 0, '#4FC3F7', 1.05)
    with grupo(-2.6, -.2, 0, (0, 0, 5)): caixa(0, 0, 0, .85, 1.7, .13, 'amarelo', r=.05, rug=.9, coat=0); caixa(.02, .02, .12, .6, 1.68, .06, '#FFE58A', r=.02, rug=.9, coat=0)
    por(garfo, -1.72, -.25); por(faca, 1.68, -.25); por(colher, 2.35, -.25)
    parte('plate', 'prato', (.55, -.6, .13), 'Onde se põe a comida.')
    parte('glass', 'copo', (1.5, .8, .8), 'Serve para beber.')
    parte('fork', 'garfo', (-1.72, -.55, .14), 'Talher com dentes, à esquerda do prato.')
    parte('knife', 'faca', (1.68, .1, .12), 'Talher para cortar, à direita do prato.')
    parte('spoon', 'colher', (2.35, .42, .2), 'Talher para comer sopa.')
    parte('napkin', 'guardanapo', (-2.6, .1, .2), 'Serve para limpar a boca e as mãos.')


@figura('pequeno-almoco', 'A mesa do pequeno-almoço: pão, manteiga, leite, sumo, maçã e ovo.', fundo='#FFDDB8', elev=30, margem=.08)
def _():
    caixa(0, 0, -.3, 9.4, 5.4, .3, '#C98B52', r=.12, rug=.6)
    por(pao, -2.7, 1.1, 0, 1.05)
    por(lambda: pacote_leite(), -.35, 1.3, 0, 1.25); copo(.72, .9, 0, '#FFFFFF', .95)
    por(sumo, 2.75, 1.0, 0, .9)
    por(manteiga, -2.4, -1.25, 0, .9)
    por(apple, .2, -1.2, 0, .85)
    torno([(0, 0), (.45, 0), (.4, .1), (.16, .22), (.18, .4), (.5, .75), (.45, .77), (0, .6)], 2.5, -1.2, 0, 'turq'); ovo(2.5, -1.2, .55, .78)
    parte('bread', 'pão', (-2.85, .6, .75), 'Faz-se com farinha e coze no forno.')
    parte('milk', 'leite', (-.35, .78, .9), 'Bebida branca que vem da vaca.')
    parte('juice', 'sumo', (2.75, .5, .7), 'Bebida feita com fruta, como a laranja.')
    parte('butter', 'manteiga', (-2.55, -1.6, .55), 'Barra-se no pão e faz-se a partir do leite.')
    parte('apple', 'maçã', (.2, -1.7, .48), 'Fruta redonda, vermelha ou verde.')
    parte('egg', 'ovo', (2.5, -1.6, 1.1), 'É posto pela galinha.')


def mola(x, z): caixa(x, -.1, z - .12, .13, .2, .42, '#C98B52', r=.04); toro(x, -.21, z + .05, .065, .02, 'cinzae', rot=(90, 0, 0))


@figura('estendal', 'Um estendal com roupa: t-shirt, saia, calças, vestido, meias e camisola.', fundo='#CDEBFF', elev=7, margem=.07)
def _():
    caixa(0, .2, -.3, 9.6, 2.2, .3, 'relva', r=.12, rug=.9, coat=0, sss=0)
    for x in (-4.3, 4.3): cilindro(x, .25, 0, .13, 6.0, 'madeira', bis=.05); esfera(x, .25, 6.05, .19, 'madeirae')
    for h in (5.6, 2.75): tubo([(-4.3, .15, h + .08), (0, .15, h - .04), (4.3, .15, h + .08)], .035, 'tinta')
    def pendura(f, x, topo, alt, s, larg):
        por(f, x, 0, topo - alt * s, s)
        for d in (-1, 1): mola(x + d * larg, topo - .02)
    pendura(tshirt, -2.75, 5.55, 1.84, 1.1, .7)
    pendura(saia, 0, 5.52, 1.48, 1.15, .5)
    pendura(calcas, 2.75, 5.55, 2.13, 1.08, .52)
    pendura(vestido, -2.75, 2.72, 2.12, 1.08, .6)
    with grupo(0, 0, 2.7 - 1.6 * 1.15, (0, 0, 0), 1.15): meia(-.3, 0, 0, ry=0); meia(.72, 0, 0, ry=0)
    for x in (-.32, .85): mola(x, 2.68)
    pendura(camisola, 2.75, 2.72, 1.9, 1.05, .5)
    parte('t-shirt', 't-shirt', (-2.75, -.1, 4.4), 'Peça de roupa de mangas curtas.')
    parte('skirt', 'saia', (0, -.1, 4.5), 'Veste-se à cintura e não tem pernas.')
    parte('trousers', 'calças', (2.4, -.1, 4.0), 'Vestem-se nas pernas e chegam aos pés.')
    parte('dress', 'vestido', (-2.75, -.1, 1.1), 'Cobre o tronco e continua como uma saia.')
    parte('socks', 'meias', (.1, -.1, 1.7), 'Calçam-se nos pés, antes dos sapatos.')
    parte('jumper', 'camisola', (2.75, -.1, 1.5), 'Agasalho de malha, de mangas compridas.')


@figura('prato-saudavel', 'Um prato saudável dividido em partes: legumes, fruta, hidratos de carbono e proteínas, com água ao lado.', fundo='#DDF3D0', elev=56, margem=.08)
def _():
    R = 2.25
    cilindro(0, 0, -.1, R * .92, .12, 'branco', r2=R, bis=.04, n=128); toro(0, 0, .05, R, .09, 'azul')
    def sector(a0, a1, cor): forma([(0, 0)] + [(2.08 * math.cos(math.radians(a0 + (a1 - a0) * i / 30)), 2.08 * math.sin(math.radians(a0 + (a1 - a0) * i / 30))) for i in range(31)], .05, cor, r=.012, z=.02)
    sector(90, 200, '#BFE8A8'); sector(200, 270, '#FFD3DD'); sector(270, 360, '#FFF0B8'); sector(0, 90, '#FFD6B5')
    for a in (90, 200, 270, 360): tubo([(0, 0, .09), (2.1 * math.cos(math.radians(a)), 2.1 * math.sin(math.radians(a)), .09)], .035, 'branco', suave=False)
    por(lambda: brocolo(0, 0, 0, 1), -.75, 1.25, .05, .95); por(lambda: cenoura(0, 0, 0, 1, (0, 90, 0)), -1.85, .5, .38, .75, 20); por(tomate, -.65, .25, .05, .55); por(tomate, -1.45, -.35, .05, .5)
    for x, y in ((-.55, -.55), (-1.05, .85), (-1.55, 1.0)): rocha(x, y, .27, .3, '#5DBB3A', int(x * 7) % 9, esc=(1.2, 1, .6), ang=.4)
    por(apple, -1.25, -.95, .05, .62); por(laranja, -.42, -.85, .05, .5)
    with grupo(-.72, -1.55, .05, (0, 0, -20)): tubo([(-.6, .2, .14), (-.3, -.05, .14), (.1, -.1, .14), (.55, .12, .16)], .14, '#FFD93B', raios=[.45, 1, 1, .45]); esfera(.57, .13, .17, .055, '#5A4020')
    por(lambda: (baguete(0, 0, 0, .5, (0, 0, -35))), 1.35, -.65, .05)
    esfera(.65, -1.25, .12, .55, '#FFFDF5', esc=(1, 1, .5), rug=.8); random.seed(2)
    for _ in range(60): a = random.uniform(0, 6.28); q = math.sqrt(random.random()) * .5; esfera(.65 + q * math.cos(a), -1.25 + q * math.sin(a), .14 + .27 * math.sqrt(max(0, 1 - (q / .55) ** 2)), .045, 'branco', esc=(1.8, .8, .7), rot=(0, 0, a * 90), n=10)
    with grupo(.85, 1.1, .3, (0, 0, 20)):
        esfera(0, 0, 0, .38, '#E8956A', esc=(1.8, 1, .55)); forma([(.6, 0), (1.0, .32), (.9, 0), (1.0, -.32)], .14, '#D9764C', r=.04, z=-.06); esfera(-.42, -.14, .17, .06, 'preto')
    ovo(1.55, .4, .05, .55)
    copo(2.75, 1.35, -.1, '#4FC3F7', 1.15)
    parte('vegetables', 'legumes', (-.75, 1.0, .85), 'São a maior parte do prato.')
    parte('fruit', 'fruta', (-1.25, -1.38, .48), 'Fornece vitaminas e fibras.')
    parte('carbohydrates', 'hidratos de carbono', (.65, -1.3, .45), 'Pão, arroz e massa: dão energia.')
    parte('protein', 'proteínas', (.95, 1.1, .55), 'Peixe, carne e ovos: ajudam a crescer.')
    parte('water', 'água', (2.75, .85, .8), 'É a melhor bebida para acompanhar as refeições.')
