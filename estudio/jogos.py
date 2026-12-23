# Capas dos jogos e caixa de presente, em media/jogos/
#   python -I estudio/jogos.py [--rascunho] [ids…]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pecas import *

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = {}
def jogo(k, f1='#B9D2FF', f2='#DDE9FF', **o):
    def d(f): J[k] = (f, f1, f2, o); return f
    return d


@jogo('memoria', '#FFC1DA', '#FFE2EE', elev=30)
def _():
    cores = ('azul', 'azul', 'azul', 'azul', 'azul', 'azul')
    for i in range(6):
        x, y = -1.02 + (i % 3) * 1.02, -.72 + (i // 3) * 1.22
        if i in (1, 5):
            caixa(x, y, .02, .86, 1.04, .09, 'branco', r=.09)
            (coracao if i == 1 else coracao)(x, y - .02, .17, .27, 'coral', rot=(0, 0, 0))
        elif i == 3:
            with grupo(x, y, .02, rot=(0, -34, 0)):
                caixa(.05, 0, .28, .86, 1.04, .09, cores[i], r=.09); toro(.05, 0, .39, .22, .035, 'branco'); esfera(.05, 0, .38, .09, 'branco', esc=(1, 1, .5))
        else:
            caixa(x, y, .02, .86, 1.04, .09, cores[i], r=.09); toro(x, y, .13, .22, .035, 'branco'); esfera(x, y, .12, .09, 'branco', esc=(1, 1, .5))
    pip(1.62, 1.35, 0, .62, rot=(0, 0, -14), bra=(60, 20), bs='sorriso')

@jogo('alvo', '#BFE3FF', '#E1F2FF', elev=14)
def _():
    with grupo(-.35, .25, 1.28, rot=(0, 0, 8)):
        for i, (r, c) in enumerate(((1.12, 'coral'), (.86, 'branco'), (.6, 'coral'), (.34, 'branco'), (.15, 'amarelo'))): cilindro(0, -.05 * i, 0, r, .2, c, rot=(90, 0, 0), bis=.03, n=96)
        tubo([(.02, -.3, 0), (.42, -1.25, .28)], .04, 'madeira', suave=False)
        for a in (0, 120, 240):
            forma([(0, 0), (.3, .12), (.42, .12), (.2, -.02)], .03, 'azul', r=.01, x=.33, y=-1.04, z=.215, rot=(a, -14, -68))
    for s in (1, -1): caixa(-.35 + s * .62, .45, 0, .12, .12, .62, 'madeira', r=.03, rot=(0, s * 12, 0))
    for i, (t, c) in enumerate((('3', 'verde'), ('×', 'branco'), ('8', 'violeta'))):
        x = .62 + i * .56; caixa(x, -.78, 0, .5, .3, .52, c, r=.08); texto(t, .46, 'tinta' if c == 'branco' else 'branco', x, -.94, .1, prof=.06)

@jogo('cofre', '#FFD99A', '#FFEFD2', elev=13, azim=-10)
def _():
    caixa(0, .35, .1, 2.2, 1.5, 2.0, '#4B6FB8', r=.14)
    for sx in (1, -1): caixa(sx * .8, .35, 0, .3, 1.1, .16, 'tinta', r=.04)
    caixa(0, -.44, .3, 1.82, .14, 1.6, '#6A8FD8', r=.1); caixa(0, -.5, .42, 1.58, .08, 1.36, '#5C80CC', r=.08)
    toro(-.18, -.6, 1.12, .42, .06, 'amarelo', rot=(90, 0, 0)); cilindro(-.18, -.62, 1.12, .36, .12, 'branco', rot=(90, 0, 0), bis=.03, n=96)
    for i in range(12): a = math.radians(i * 30); caixa(-.18 + .29 * math.sin(a), -.69, 1.12 + .29 * math.cos(a) - .03, .03, .02, .06, 'tinta', r=.005, rot=(0, i * 30, 0))
    cilindro(-.18, -.74, 1.12, .13, .16, 'amarelo', rot=(90, 0, 0), bis=.03); caixa(-.18, -.84, 1.12, .05, .03, .1, 'coral', r=.01)
    with grupo(.52, -.62, 1.12):
        for a in (0, 60, 120): tubo([(-.22 * math.cos(math.radians(a)), 0, -.22 * math.sin(math.radians(a))), (.22 * math.cos(math.radians(a)), 0, .22 * math.sin(math.radians(a)))], .032, 'amarelo', suave=False)
        esfera(0, 0, 0, .08, 'amarelo')
    for i, t in enumerate('4?7'): caixa(-.74 + i * .5, -.55, 1.72, .42, .1, .26, 'tinta', r=.04); texto(t, .25, 'amarelo', -.74 + i * .5, -.6, 1.765, prof=.03)
    for x, y, z in ((1.35, -.6, 0), (1.35, -.6, .09), (1.38, -.58, .18), (1.62, -.85, 0), (-1.5, -.7, 0), (-1.48, -.7, .09)): cilindro(x, y, z, .2, .08, 'amarelo', bis=.02)

@jogo('sudoku', '#C9F0D6', '#E6F9EC', elev=42)
def _():
    caixa(0, 0, 0, 2.7, 2.7, .16, 'branco', r=.12)
    for i in (1, 2, 3):
        w = .055 if i == 2 else .025; c = 'tinta' if i == 2 else 'cinza'
        caixa(-1.28 + i * .64, 0, .155, w, 2.5, .025, c, r=.005); caixa(0, -1.28 + i * .64, .155, 2.5, w, .025, c, r=.005)
    g = ['ABCD', 'CD?B', 'B?DC', 'DCBA']
    for l, s in enumerate(g):
        for k, t in enumerate(s):
            x, y = -.96 + k * .64, .96 - l * .64
            if t == 'A': esfera(x, y, .36, .2, 'coral')
            elif t == 'B': caixa(x, y, .17, .36, .36, .36, 'azul', r=.06)
            elif t == 'C': cone(x, y, .17, .22, .44, 'verde')
            elif t == 'D': estrela(x, y, .28, .25, 'amarelo', rot=(0, 0, 0))
    with grupo(1.55, -1.25, 0): esfera(0, 0, .2, .2, 'coral')

@jogo('estimar', '#FFE49B', '#FFF3D0', elev=12)
def _():
    torno([(0, 0), (.82, 0), (.9, .07), (.92, .3), (.92, 1.55), (.84, 1.78), (.66, 1.9), (.66, 2.02), (.6, 2.02), (.6, 1.88), (.78, 1.74), (.86, 1.52), (.86, .3), (.84, .12), (0, .1)], -.45, .2, 0, mat('#DDF1FF', alfa=.2, rug=.05, coat=1, sss=0))
    import random; R = random.Random(4); cores = ('coral', 'azul', 'amarelo', 'verde', 'violeta', 'laranja'); feitas = []
    for n in range(900):
        z = .27 + 1.12 * (n / 900); a, r = R.random() * 6.283, .66 * math.sqrt(R.random()); p = (-.45 + r * math.cos(a), .2 + r * math.sin(a), z)
        if all((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2 > .3 ** 2 for q in feitas): feitas.append(p); esfera(*p, .16, cores[len(feitas) % 6], n=24)
    toro(-.45, .2, 1.98, .66, .07, 'azul')
    texto('?', 1.5, 'coral', 1.12, -.1, .02, prof=.34)
    for x, y, c in ((.45, -1.0, 'verde'), (.86, -.95, 'violeta'), (-1.35, -.95, 'laranja')): esfera(x, y, .16, .16, c)

@jogo('palavra', '#D9CCFF', '#ECE5FF', elev=20)
def _():
    caixa(0, .3, 0, 3.3, .5, .16, 'madeira', r=.06); caixa(0, .12, .12, 3.3, .1, .16, 'madeira', r=.04)
    for i, (t, c) in enumerate(zip('PALA?', ('coral', 'azul', 'verde', 'laranja', 'branco'))):
        x = -1.24 + i * .62
        with grupo(x, .34, .16, rot=(-10, 0, 0)): caixa(0, 0, 0, .56, .16, .66, c, r=.07); texto(t, .52, 'branco' if c != 'branco' else 'coral', 0, -.08, .14, prof=.05)
    for x, y, r, t, c in ((-1.1, -.72, 14, 'V', 'violeta'), (-.1, -.86, -9, 'R', 'turq'), (.95, -.7, 18, 'A', 'amarelo')):
        with grupo(x, y, .02, rot=(0, 0, r)): caixa(0, 0, 0, .6, .6, .17, c, r=.07); texto(t, .5, 'branco', 0, -.16, .17, rot=(0, 0, 0), prof=.05)

@jogo('globo', '#AEE6F2', '#DAF4F9', elev=10)
def _():
    globo(0, .2, 1.32, 1.18, rot=(8, 14, -96), sub=6)
    tubo([(1.3 * math.sin(math.radians(a)), .2, 1.32 - 1.3 * math.cos(math.radians(a))) for a in range(-20, 201, 10)], .05, 'amarelo'); cilindro(0, .2, 0, .62, .1, 'madeira', bis=.03); cilindro(0, .2, .05, .09, .2, 'amarelo')
    for x, y, z, c in ((-.1, -.98, 1.78, 'coral'), (.55, -.78, 1.18, 'amarelo'), (-.62, -.76, 1.0, 'violeta')):
        tubo([(x, y, z), (x, y - .1, z + .34)], .022, 'branco', suave=False); esfera(x, y - .11, z + .42, .115, c)

def presente(aberto):
    caixa(0, 0, 0, 1.5, 1.5, 1.12, 'coral', r=.08)
    for r in (0, 90):
        with grupo(0, 0, 0, rot=(0, 0, r)): caixa(0, 0, -.004, .3, 1.53, 1.135, 'amarelo', r=.05)
    def tampa():
        caixa(0, 0, 0, 1.66, 1.66, .3, 'coral', r=.08)
        for r in (0, 90):
            with grupo(0, 0, 0, rot=(0, 0, r)): caixa(0, 0, -.006, .3, 1.69, .322, 'amarelo', r=.05)
        for s in (1, -1): tubo([(0, 0, .34), (s * .26, 0, .62), (s * .56, 0, .66), (s * .6, 0, .44), (s * .3, 0, .33), (0, 0, .33)], .085, 'amarelo')
        esfera(0, 0, .38, .14, 'amarelo')
    if not aberto:
        with grupo(0, 0, 1.08): tampa()
        return
    caixa(0, 0, 1.0, 1.32, 1.32, .16, 'tinta', r=.05)
    with grupo(.86, .28, 1.62, rot=(0, 38, 12)): tampa()
    for x, y, z, s, c in ((0, -.1, 1.75, .34, 'amarelo'), (-.5, .1, 1.5, .2, 'azul'), (-.35, -.3, 2.15, .17, 'verde'), (.22, .1, 2.35, .2, 'violeta')): estrela(x, y, z, s, c)
    for x, z, c in ((-.7, 1.95, 'coral'), (.5, 1.62, 'azul'), (-.12, 2.6, 'amarelo'), (-.62, 2.42, 'violeta')): esfera(x, -.1, z, .055, c)


if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]; r = '--rascunho' in sys.argv; base = os.path.join(os.environ.get('SAIDA', '/tmp') if r else RAIZ, 'media/jogos'); os.makedirs(base, exist_ok=True); s = bpy.context.scene
    for k, (f, f1, f2, o) in J.items():
        if a and k not in a: continue
        nova(f1, f2); f(); s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = (480, 360) if r else (800, 600); camara((0, 0, .95), 11.5, o.get('elev', 17), o.get('azim', 0)); enquadra(.075); fotografa(os.path.join(base, k + '.webp'), *((480, 360, 10) if r else (800, 600, 56)))
    for k in ('presente', 'presente-aberto'):
        if a and k not in a: continue
        nova('branco', transparente=True, luz=1.05); presente(k.endswith('aberto')); s = bpy.context.scene; s.render.resolution_x = s.render.resolution_y = 384; camara((0, 0, 1.1), 11, 16, 28, 80); enquadra(.03); fotografa(os.path.join(base, k + '.webp'), *((200, 200, 10) if r else (384, 384, 64)))
