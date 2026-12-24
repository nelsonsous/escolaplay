# As 17 medalhas (media/medalhas/) e o ícone da app (icons/icon-*.png).
#   python -I estudio/medalhas.py [--rascunho] [ids… | icone]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas import *

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M = {}
def medalha(k, aro='amarelo', fundo='branco', fita_c='coral', bicos=18):
    def d(f): M[k] = (f, aro, fundo, fita_c, bicos); return f
    return d
Y = -.13  # frente do disco: os desenhos assentam aqui
def f2(pts, a, cor, x=0, z=0, y=Y, **k): return forma(pts, a, cor, x=x, y=y, z=1 + z, rot=(90, 0, 0), **k)
def arco(r, a0, a1, e, cor, z=0, x=0, y=Y - .06, n=24): return tubo([(x + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), y, 1 + z + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)], e, cor, suave=False)
CLARO = dict(amarelo='#FFE48A', prata='#EEF3FA', bronze='#F2B98A', violeta='#C7B2FF', azul='#A9C4FF')
def base(aro, fundo, fita_c, bicos):
    c = dict(prata='#C6D0DF', bronze='#D98B52').get(aro, aro); met = dict(rug=.28, coat=.7, metal=.25)
    for s, y in ((1, .2), (-1, .13)):
        f2([(s * -.66, 1.2), (s * -.14, 1.2), (s * .24, .5), (s * -.28, .5)], .06, fita_c, y=y, r=.02); f2([(s * -.47, 1.2), (s * -.33, 1.2), (s * .05, .5), (s * -.09, .5)], .075, 'branco', y=y, r=.01)
    n = bicos * 8; f2([((1.02 + .045 * math.cos(bicos * t)) * math.cos(t), (1.02 + .045 * math.cos(bicos * t)) * math.sin(t)) for t in (2 * math.pi * i / n for i in range(n))], .24, mat(c, **met), y=.12, r=.06)
    cilindro(0, -.06, 1, .84, .07, mat(fundo, rug=.5, coat=.3), rot=(90, 0, 0), bis=.02, n=96); toro(0, -.13, 1, .85, .055, mat(CLARO.get(aro, aro), **met), rot=(90, 0, 0))

@medalha('primeira', 'bronze', '#D3F5DD', 'verde')
def _():
    f2([(-.42, -.46), (.42, -.46), (.3, -.3), (0, -.24), (-.3, -.3)], .14, 'madeira', suave=True); tubo([(0, Y - .07, .74), (.02, Y - .08, 1.0), (0, Y - .07, 1.2)], .045, 'verdee')
    for s, x, z, r in ((1, .24, .28, .3), (-1, -.22, .2, .26)): esfera(x, Y - .08, 1 + z, r, '#3BD070' if s > 0 else '#23B26D', esc=(1, .3, .52), rot=(0, s * -32, 0))
@medalha('missao', 'bronze', '#FFE9CF', 'azul')
def _():
    cilindro(-.3, Y - .06, .46, .035, 1.08, 'cinzae'); esfera(-.3, Y - .06, 1.56, .06, 'amarelo'); f2([(-.27, .5), (-.05, .55), (.16, .47), (.46, .54), (.46, .1), (.18, .03), (-.05, .1), (-.27, .05)], .1, 'coral', suave=False, r=.035)
@medalha('missoes', 'prata', '#DCE8FF', 'coral')
def _():
    for r, c, y in ((.58, 'coral', 0), (.42, 'branco', -.05), (.26, 'coral', -.1), (.11, 'amarelo', -.15)): cilindro(0, Y + y, 1, r, .07, c, rot=(90, 0, 0), bis=.02)
    seta(.52, Y - .5, 1.46, .72, 'azul', rot=(0, 41, 160), e=.12, a=.08)
CH = [(0, -.55), (-.34, -.46), (-.48, -.16), (-.36, .14), (-.24, .0), (-.12, .34), (.06, .62), (.14, .3), (.3, .12), (.44, -.12), (.36, -.44)]
@medalha('sequencia', 'prata', '#FFF0D2', 'laranja')
def _(): f2(CH, .16, '#FF7A1F', suave=True, r=.06); f2([(a * .52, b * .5 - .22) for a, b in CH], .1, 'amarelo', y=Y - .14, suave=True, r=.04)
@medalha('sequencia15', 'amarelo', '#E6DDFF', 'violeta')
def _(): f2([(a * 1.12, b * 1.08) for a, b in CH], .16, '#7C4DFF', suave=True, r=.06); f2([(a * .78, b * .74 - .12) for a, b in CH], .1, '#F0569E', y=Y - .12, suave=True, r=.04); estrela(0, Y - .2, .82, .2, 'amarelo')
@medalha('estrelas', 'prata', '#2C4FB8', 'amarelo')
def _(): estrela(0, Y, 1.0, .52, 'amarelo', a=.2); [estrela(x, Y, z, s, 'branco', a=.08) for x, z, s in ((-.56, 1.4, .1), (.58, 1.36, .13), (.54, .58, .09), (-.55, .62, .11))]
@medalha('constelacao', 'amarelo', '#17265C', 'azul')
def _():
    P = [(-.52, .22), (-.2, .4), (.06, .12), (.42, .3), (.5, -.16), (.1, -.42), (-.34, -.3)]
    for i, (a, b) in enumerate(P): c, d = P[(i + 1) % 7] if i < 6 else P[2]; tubo([(a, Y - .05, 1 + b), (c, Y - .05, 1 + d)], .018, '#9DB6FF', suave=False)
    for i, (a, b) in enumerate(P): estrela(a, Y - .03, 1 + b, .17 if i in (2, 4) else .125, 'amarelo' if i % 2 == 0 else 'branco', a=.1)
@medalha('cem', 'prata', '#D8F6EF', 'turq')
def _(): texto('100', .74, '#0B8F8A', 0, Y - .09, .76, prof=.18); estrela(0, Y, 1.5, .11, 'amarelo', a=.08); arco(.62, 214, 326, .035, '#0B8F8A')
@medalha('quinhentas', 'amarelo', '#FFDFE9', 'rosa')
def _(): texto('500', .72, '#D62E77', 0, Y - .09, .77, prof=.18); [estrela(x, Y, z, .11, 'amarelo', a=.08) for x, z in ((-.24, 1.49), (0, 1.54), (.24, 1.49))]; arco(.62, 214, 326, .035, '#D62E77')
@medalha('prova', 'amarelo', '#D9ECFF', 'azul')
def _():
    caixa(0, Y - .05, .5, .74, .09, .98, 'branco', r=.03); [caixa(-.04 + dx, Y - .1, z, l, .02, .045, '#B9C7DA', r=.008) for z, l, dx in ((1.3, .5, 0), (1.18, .42, -.04), (1.06, .5, 0))]
    tubo([(-.24, Y - .16, .84), (-.06, Y - .16, .66), (.34, Y - .16, 1.08)], .075, 'verde', suave=False)
@medalha('curiosa', 'prata', '#E9E0FF', 'violeta')
def _():
    with grupo(0, Y - .38, 1.0, (35, 0, 0)):
        with grupo(0, 0, 0, (0, 0, 45)): caixa(0, 0, -.31, .62, .62, .62, '#8A5CF6', r=.06); caixa(0, -.315, -.2, .4, .03, .4, '#C7B2FF', r=.015); caixa(-.315, 0, -.2, .03, .4, .4, '#FFCB3C', r=.015); cilindro(0, 0, .3, .2, .03, '#FF5D5D', bis=.01)
@medalha('cinema', 'prata', '#FFE1DD', 'preto')
def _():
    caixa(0, Y - .07, .56, .98, .13, .6, '#26324A', r=.05); f2([(-.13, -.33), (-.13, .05), (.2, -.14)], .06, 'amarelo', y=Y - .13, r=.02)
    with grupo(-.49, Y - .07, 1.19, (0, -9, 0)): caixa(.49, 0, 0, .98, .13, .18, '#26324A', r=.03); [caixa(.14 + i * .235, -.068, .02, .1, .02, .14, 'branco', r=.008, rot=(0, 22, 0)) for i in range(4)]
@medalha('contas', 'bronze', '#FFF3CC', 'laranja')
def _():
    for t, x, z, c in (('+', -.27, .27, 'azul'), ('−', .27, .27, 'coral'), ('×', -.27, -.27, 'verde'), ('÷', .27, -.27, 'violeta')): caixa(x, Y - .05, 1 + z - .235, .47, .1, .47, c, r=.06); texto(t, .46, 'branco', x, Y - .12, 1 + z - .155, prof=.06)
@medalha('teimosia', 'amarelo', '#D8F5E2', 'verde')
def _():
    arco(.42, 60, 370, .095, '#12A15A', y=Y - .09); a = math.radians(372); f2([(-.2, 0), (.2, 0), (0, .3)], .15, '#12A15A', x=.42 * math.cos(a), z=.42 * math.sin(a) + .0, r=.04, y=Y - .015); estrela(0, Y - .02, 1.0, .2, 'amarelo', a=.12)
@medalha('escrita', 'amarelo', '#DDE7FF', 'turq')
def _():
    tubo([(-.52, Y - .03, .62), (-.3, Y - .03, .72), (-.1, Y - .03, .56), (.12, Y - .03, .68), (.4, Y - .03, .58)], .028, 'azule'); lapis(-.3, Y - .13, .78, 1.05, 'amarelo', rot=(0, 48, 0), r=.115)
@medalha('caderno', 'prata', '#FFE9CF', 'coral')
def _():
    with grupo(-.06, Y - .06, 1.0, (0, -8, 0)):
        caixa(.02, .02, -.5, .8, .1, 1.0, '#D9543A', r=.05); caixa(.06, -.05, -.45, .7, .05, .9, 'branco', r=.02); caixa(-.23, -.08, -.45, .012, .02, .9, '#F08A7A', r=.004)
        for i in range(6): caixa(.12, -.08, .3 - i * .13, .5, .012, .022, '#9DB6E8', r=.004)
        for i in range(7): toro(-.36, -.03, .4 - i * .133, .062, .018, mat('#C6D0DF', rug=.28, metal=.4), rot=(0, 0, 0))
        tubo([(-.08, -.11, .34), (.04, -.11, .39), (.12, -.11, .32), (.26, -.11, .38)], .022, 'azule'); tubo([(-.08, -.11, .08), (.0, -.11, .0), (.16, -.11, .2)], .035, 'verde', suave=False)
    lapis(.36, Y - .2, .72, .92, 'amarelo', rot=(0, 24, 0), r=.09)
@medalha('arcoiris', 'amarelo', '#DFF1FF', 'rosa')
def _():
    for i, c in enumerate(('coral', 'laranja', 'amarelo', 'verde', 'azul', 'violeta')): arco(.6 - i * .082, 0, 180, .043, c, z=-.16)
    for x in (-.4, .4): nuvem(x, Y - .1, .8, .33)

def icone():
    nova('#18B4C8', luz=1.12); cilindro(0, 1.6, .98, 1.28, .1, mat('#8FEAF0', rug=.9, coat=0), rot=(90, 0, 0), bis=.04, n=128)
    pip(0, 0, 0, 1.0, bra=(148, 32), bs='riso_grande', rot=(0, 0, 3)); estrela(-.78, .1, 1.5, .24, 'amarelo'); estrela(.86, .2, .62, .15, 'branco')
    s = bpy.context.scene; s.render.resolution_x = s.render.resolution_y = 1024; camara((0, 0, .9), 9.1, 5, 0, 150)
if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]; r = '--rascunho' in sys.argv; base_ = os.environ.get('SAIDA', '/tmp') if r else RAIZ
    for k, (f, *b) in M.items():
        if a and k not in a: continue
        nova('branco', transparente=True, luz=1.05); base(*b); f(); bpy.context.scene.render.resolution_x = bpy.context.scene.render.resolution_y = 384; camara((0, 0, 1.1), 11, 5, -13, 90); enquadra(.02); fotografa(os.path.join(base_, 'media/medalhas', k + '.webp'), *((220, 220, 10) if r else (384, 384, 56)))
    if not a or 'icone' in a:
        icone(); p = os.path.join(base_ if r else os.environ.get('SAIDA', '/tmp'), 'icone.webp'); fotografa(p, *((300, 300, 12) if r else (1024, 1024, 72)), qualidade=98)
        if not r:
            from PIL import Image
            for n in (180, 192, 512): Image.open(p).convert('RGB').resize((n, n), Image.LANCZOS).save(os.path.join(RAIZ, 'icons', f'icon-{n}.png'), optimize=True)
