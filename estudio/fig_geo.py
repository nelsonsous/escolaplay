# Figuras de Geografia (7.º ano) e de relevo, rios e orientação (3.º ano).
import json
from figuras import *
from figuras import _obj_, _bm_, _pai
from contextlib import contextmanager
from mathutils import Vector

LADO = lambda u, v, z: '#C79A6B' if z > -.12 else '#A5764C' if z > -.3 else '#86603F'
FOSCO = dict(rug=.85, coat=0, sss=0)


def suave(a, b, x): t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t)


def dseg(p, L):
    """Distância de p a uma linha de pontos, e a posição (0 a 1) ao longo dela."""
    best = (9e9, 0); n = len(L) - 1
    for i, (a, b) in enumerate(zip(L, L[1:])):
        dx, dy = b[0] - a[0], b[1] - a[1]; t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy or 1))); d = math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)
        if d < best[0]: best = (d, (i + t) / n)
    return best


def liso(L, n=6): return [(q.x, q.y) for q in catmull([(a, b, 0) for a, b in L], n)]


def dpoli(p, P):
    """Distância com sinal a um contorno fechado: positiva por dentro."""
    x, y = p; dentro = False
    for (a, b), (c, d) in zip(P, P[1:] + P[:1]):
        if (b > y) != (d > y) and x < (c - a) * (y - b) / (d - b) + a: dentro = not dentro
    d = dseg(p, P + P[:1])[0]; return d if dentro else -d


def relevo(f, c, L, P, n=190, fundo=-.55, lado=LADO, **k):
    """Terreno com f(x, y) e c(x, y, h) em unidades da cena."""
    return terreno(lambda u, v: f(u * L / 2, v * P / 2), L, P, lambda u, v, h: c(u * L / 2, v * P / 2, h), n=n, fundo=fundo, corlado=lado, **k)


def mar(L, P, z=0, x=0, y=0): caixa(x, y, z - .42, L + .02, P + .02, .42, '#2C9FDB', r=.015, rug=.22, coat=.2, sss=0)


def pedra(x, y, z, r, cor='#9AA3AE', sem=1, esc=(1, 1, .8)): return rocha(x, y, z, r, cor, sem, esc=esc)


# ---------- relevo e rios ----------
@figura('formas-relevo', 'Um bloco de terreno com montanhas, um vale, uma colina, um planalto e uma planície.', fundo='#BFE0FF', elev=30, azim=-8, margem=.06)
def _():
    L, P = 7.6, 4.2
    pico = lambda x, y, a, b, h, r: h * max(0, 1 - math.hypot((x - a) * 1.0, (y - b) * .9) / r) ** 1.25
    rio = liso([(-1.0, 2.2), (-1.25, 1.1), (-.85, .1), (-1.15, -.9), (-.8, -2.2)])
    def plato(x, y): return 1.05 * suave(.0, .34, min(x - 1.45, y + .05) + .06 * ruido(x * 2, y * 2))
    def f(x, y):
        h = .1 + .03 * ruido(x, y)
        h += max(pico(x, y, -2.75, .75, 2.35, 1.55), pico(x, y, -2.1, 1.7, 1.8, 1.3), pico(x, y, -3.55, -.2, 1.45, 1.2)) * (1 + .12 * ruido(x * 2.5, y * 2.5))
        h += .9 * math.exp(-((x - .25) ** 2 / .45 + (y - .4) ** 2 / .4))
        h = max(h, plato(x, y))
        return h - .2 * suave(.3, .08, dseg((x, y), rio)[0])
    def c(x, y, h):
        d = dseg((x, y), rio)[0]
        if d < .13: return '#2FA8E8'
        if x > 1.4 and y > -.1 and h > .16: return mistura('#B9CC55', '#D9C35A', ruido(x * 3, y * 3) + .5) if h > .98 else mistura('#B98455', '#9C6B44', .5 + .5 * math.sin(h * 14))
        if h > 1.85: return '#FFFFFF'
        if h > 1.0: return mistura('#8A6A52', '#A98C6E', ruido(x * 3, y * 3) + .5)
        if x > .2 and y < -.1: return '#B8DB5A' if int((x + y * .4) * 3.2) % 2 else '#D3E36A'
        if h > .25: return mistura('#8ED35F', '#C4E36A', suave(.3, .9, h)) if x > -.6 else mistura('#3F9E4D', '#6CC551', min(1, h))
        return '#7CCB5A'
    relevo(f, c, L, P)
    for x, y in ((-.3, .95), (.7, .95), (.25, 1.2), (.9, .25)): arvore(x, y, .34, f(x, y) - .03)
    casa(2.6, -1.15, .09, .34, rot=-18); casa(3.15, -.75, .09, .3, 'creme', 'azul', rot=12)
    parte('montanha', 'montanha', (-2.75, .55, f(-2.75, .55) + .02), 'Elevação alta de vertentes inclinadas; várias seguidas formam uma serra.')
    parte('vale', 'vale', (-1.0, -.45, f(-1.0, -.45) + .05), 'Terreno baixo entre elevações, muitas vezes com um rio.')
    parte('colina', 'colina', (.25, .35, f(.25, .35) + .03), 'Elevação baixa e arredondada.')
    parte('planalto', 'planalto', (2.7, .95, f(2.7, .95) + .03), 'Terreno quase plano, mas alto.')
    parte('planicie', 'planície', (1.7, -1.15, f(1.7, -1.15) + .03), 'Terreno plano e baixo.')


@figura('rio', 'O caminho de um rio, da nascente na serra até à foz no mar.', fundo='#FFE9C7', elev=47, azim=0, margem=.07)
def _():
    L, P = 7.6, 4.8
    R = liso([(-2.75, 1.45), (-2.0, 1.15), (-1.55, .45), (-.95, .25), (-.35, .7), (.25, .55), (.45, -.15), (.15, -.8), (.7, -1.25), (1.45, -.95), (1.8, -.25), (2.45, -.3), (3.05, -.75), (3.6, -.8)], 8)
    A = liso([(-1.9, -1.9), (-1.6, -1.15), (-.85, -.85), (-.5, -.2), (-.35, .7)], 8)
    costa = lambda y: 2.85 + .22 * math.sin(y * 1.7) + .5 * suave(-.2, 1.8, y)
    larg = lambda t: .075 + .13 * t
    def agua(x, y):
        d, t = dseg((x, y), R); d2, _ = dseg((x, y), A); return min(d - larg(t) * (1 + 1.3 * suave(.9, 1, t)), d2 - .075)
    def f(x, y):
        h = .16 + .05 * ruido(x, y) + 1.75 * suave(1.9, 0, math.hypot(x + 3.15, (y - 1.75) * .9)) * (1 + .3 * ruido(x * 2, y * 2)) + .7 * suave(1.3, 0, math.hypot(x + 1.6, y - 2.3)) + .5 * suave(1.1, 0, math.hypot(x + 3.3, y + .2))
        h -= .17 * suave(.14, -.02, agua(x, y))
        return h - .5 * suave(-.08, .12, x - costa(y))
    def c(x, y, h):
        a = agua(x, y)
        if x > costa(y) - .02: return '#2C9FDB'
        if a < 0: return '#1E8FD6'
        if a < .13 or x > costa(y) - .2: return '#F2D58C'
        if h > 1.45: return '#FFFFFF'
        if h > .75: return mistura('#8A6A52', '#A98C6E', ruido(x * 3, y * 3) + .5)
        return mistura('#6CC551', '#8ED35F', ruido(x * 1.3, y * 1.3) + .5)
    relevo(f, c, L, P, n=240)
    for q in (liso([(3.0, -.77), (3.8, -.8)]),): pass
    esfera(-2.75, 1.45, f(-2.75, 1.45) + .05, .13, '#7FD4FF', rug=.15)
    for x, y in ((-2.6, -.7), (-2.95, -1.2), (-2.4, -1.45), (-.9, 1.6), (-.4, 1.85), (.1, 1.55), (1.2, .7), (1.6, 1.0), (1.05, 1.15), (-.55, -1.7), (0, -1.85), (2.1, -1.6), (-1.55, 1.75), (2.3, 1.2)): arvore(x, y, .36, f(x, y) - .03, 'pinheiro' if x < -.8 else 'bola')
    z = lambda x, y: f(x, y) + .04
    parte('nascente', 'nascente', (-2.75, 1.45, z(-2.75, 1.45) + .14), 'Sítio onde o rio nasce.')
    parte('afluente', 'afluente', (-1.45, -1.05, z(-1.45, -1.05)), 'Rio que entra noutro rio.')
    parte('meandro', 'meandro', (.7, -1.25, z(.7, -1.25)), 'Curva grande do rio, sobretudo em terrenos planos.')
    parte('leito', 'leito', (.4, .3, z(.4, .3)), 'Terreno por onde a água do rio corre.')
    parte('margem', 'margem', (1.97, -.03, z(1.97, -.03)), 'Terra ao lado do rio.')
    parte('foz', 'foz', (3.0, -.72, .1), 'Sítio onde o rio acaba, no mar ou noutro rio.')


@figura('litoral', 'Uma costa vista de cima com várias formas do litoral.', fundo='#FFE9C7', elev=56, azim=0, margem=.06)
def _():
    L, P = 8.2, 5.4
    costa = liso([(-4.6, .1), (-3.6, 0), (-3.05, .15), (-2.75, 1.0), (-2.6, .95), (-2.3, -.05), (-1.9, -.35), (-1.55, -1.45), (-1.3, -1.5), (-.95, -.3), (-.55, .1), (-.1, .6), (.45, .75), (.95, .5), (1.3, -.05), (1.75, -.1), (2.05, -.4), (2.12, -.75), (1.8, -1.05), (1.75, -1.6), (2.3, -1.95), (3.15, -1.8), (3.35, -1.2), (2.8, -.85), (2.5, -.6), (2.55, -.25), (3.0, 0), (3.5, .25), (4.6, .2)], 5) + [(4.6, 3.2), (-4.6, 3.2)]
    ilha = liso([(-.45, -1.55), (-.05, -1.25), (.45, -1.45), (.4, -1.95), (-.1, -2.05), (-.45, -1.55)], 5)[:-1]
    rio = liso([(-2.68, .9), (-2.85, 1.6), (-2.4, 2.1), (-2.65, 3.0)])
    praia = liso([(-.75, -.1), (-.1, .6), (.45, .75), (.95, .5), (1.4, -.1)])
    D = {}
    def d(x, y):
        k = (x, y)
        if k not in D: D[k] = max(dpoli((x, y), costa), dpoli((x, y), ilha))
        return D[k]
    alta = lambda x, y: max(suave(1.0, .45, math.hypot(x + 1.45, (y + 1.0) * .7)), suave(1.1, .6, math.hypot(x - 2.5, y + 1.45)), 1.5 * suave(1.3, .8, math.hypot(x - 3.6, y - .5)), .55 * suave(.7, .45, math.hypot(x, y + 1.65)))
    areia = lambda x, y: suave(.55, .25, dseg((x, y), praia)[0])
    ria = lambda x, y: dseg((x, y), rio)[0] - .11
    def f(x, y):
        s = d(x, y); a = alta(x, y); p = areia(x, y)
        if s < 0: return -.3
        h = .05 + (.2 + .12 * ruido(x, y)) * suave(.05, .45, s) * (1 - p * suave(.5, .2, s)) + a * .65 * suave(0, .09, s)
        return h - .2 * suave(.08, -.02, ria(x, y))
    def c(x, y, h):
        s = d(x, y)
        if s < 0 or ria(x, y) < 0: return '#1E8FD6'
        if areia(x, y) > .5 and s < .36: return '#FFDE8A'
        if alta(x, y) > .4 and s < .12: return mistura('#A9764A', '#C99A68', ruido(x * 5, y * 5) + .5)
        if s < .07 or ria(x, y) < .12: return '#E8CE93'
        return mistura('#5DBA50', '#86CF5A', ruido(x * 1.4, y * 1.4) + .5)
    relevo(f, c, L, P, n=250)
    mar(L, P)
    for x, y in ((-3.6, 1.2), (-3.4, 1.7), (-1.6, 1.6), (-1.1, 2.0), (-.3, 1.9), (1.4, 1.5), (2.0, 1.9), (3.1, 1.3), (-1.45, .6), (3.2, -1.45), (2.3, -1.3)): arvore(x, y, .34, f(x, y) - .03, 'pinheiro')
    casa(.35, 1.35, f(.35, 1.35) - .03, .3); casa(.95, 1.15, f(.95, 1.15) - .03, .26, 'creme', 'azul')
    for x, c_ in ((-.15, 'coral'), (.5, 'azul'), (.85, 'amarelo')):
        y = .5 if x < .7 else .34; cilindro(x, y, f(x, y), .012, .22, 'branco'); cone(x, y, f(x, y) + .18, .14, .09, c_)
    z = lambda x, y: max(0, f(x, y)) + .05
    parte('estuario', 'estuário', (-2.68, .55, .06), 'Foz larga, num só canal, onde se sentem as marés.')
    parte('cabo', 'cabo', (-1.42, -1.22, z(-1.42, -1.22)), 'Terra que avança no mar.')
    parte('ilha', 'ilha', (-.02, -1.62, z(-.02, -1.62)), 'Terra rodeada de água por todos os lados.')
    parte('baia', 'baía', (.3, .1, .05), 'Mar que entra na terra.')
    parte('praia', 'praia', (.45, .62, z(.45, .62)), 'Acumulação de areia ou seixos.')
    parte('peninsula', 'península', (2.55, -1.55, z(2.55, -1.55)), 'Terra quase toda rodeada de água, ligada por uma faixa.')
    parte('arriba', 'arriba', (3.5, .45, z(3.5, .45)), 'Costa alta e íngreme.')


@figura('arriba-recuo', 'Uma arriba batida pelo mar, com gruta, arco, leixão e plataforma de abrasão.', fundo='#BFE0FF', elev=15, azim=-6, margem=.06, chao=-.55)
def _():
    m = bpy.data.materials.new('estratos'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .85
    g = nt.nodes.new('ShaderNodeNewGeometry'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'
    mr.inputs['From Min'].default_value = -.5; mr.inputs['From Max'].default_value = 2.5
    nt.links.new(g.outputs['Position'], sp.inputs[0]); nt.links.new(sp.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Base Color'])
    E = r.color_ramp.elements; E[0].color = (*rgb('#8F6744'), 1); E[1].position = (.55 + .5) / 3; E[1].color = (*rgb('#C99A68'), 1)
    for z, c in ((1.0, '#A9764A'), (1.45, '#D5AC7A'), (1.95, '#B9855A')): E.new((z + .5) / 3).color = (*rgb(c), 1)
    def rochedo(pts, prof, y=0): corte(pts, prof, m, y=y, r=.03)
    # arriba grande à direita, com a gruta na base
    rochedo([(.55, -.5), (.95, -.5), (.95, .3), (1.02, .8), (1.22, 1.12), (1.52, 1.22), (1.82, 1.1), (2.02, .75), (2.1, .1), (2.1, -.5), (3.8, -.5), (3.8, 2.15), (2.7, 2.25), (1.5, 2.1), (.7, 2.18), (.62, 1.4)], 1.7, y=-.1)
    corte([(.9, -.3), (2.15, -.3), (2.15, 1.3), (.9, 1.3)], .1, '#241812', y=.55, **FOSCO)
    # arco: ponta de rocha com o buraco por baixo
    rochedo([(-1.5, -.5), (-.92, -.5), (-.9, .55), (-.75, 1.05), (-.45, 1.32), (-.12, 1.3), (.12, 1.0), (.2, .55), (.22, -.5), (.75, -.5), (.75, 1.9), (0, 1.72), (-.8, 1.8), (-1.35, 1.55), (-1.5, .7)], .9, y=-.05)
    rochedo([(-3.05, -.5), (-2.3, -.5), (-2.38, .4), (-2.32, 1.0), (-2.45, 1.55), (-2.75, 1.68), (-2.98, 1.4), (-2.9, .8), (-3.1, .2)], .7, y=.0)
    for x0, x1, z, p, y in ((.7, 3.85, 2.14, 1.66, -.06), (-1.3, .72, 1.68, .86, -.01), (-2.93, -2.5, 1.6, .6, .05)): caixa((x0 + x1) / 2, y + p / 2, z, x1 - x0, p, .18, '#6CC551', r=.08, **FOSCO)
    arvore(2.7, .7, .55, 2.3); arvore(3.35, .5, .42, 2.3, 'pinheiro')
    casa(1.7, .65, 2.3, .4)
    # plataforma de abrasão, blocos caídos e mar
    forma([(-.2, -1.45), (1.2, -1.7), (2.9, -1.5), (3.8, -1.65), (3.8, .1), (-.2, .1)], .2, '#B39B83', r=.05, z=-.08, **FOSCO)
    for x, y, r, s in ((2.55, -.35, .28, 2), (2.95, -.6, .17, 3), (.5, -.5, .16, 4), (-2.15, -.35, .2, 5)): pedra(x, y, .12, r, '#B9855A', s)
    caixa(.15, -.3, -.55, 7.5, 3.4, .55, '#2C9FDB', r=.03, rug=.18, coat=.3, sss=0)
    for q in ([(-3.3, -.42, .02), (-2.7, -.52, .03), (-2.0, -.4, .02)], [(-1.55, -.62, .03), (-.9, -.66, .03), (-.3, -.58, .02)], [(-.2, -1.55, .02), (1.2, -1.82, .03), (2.9, -1.62, .02), (3.6, -1.76, .02)]): tubo(q, .05, 'branco', raios=[.2, 1, .8, .2][:len(q)], rug=.9)
    parte('leixao', 'leixão', (-2.66, -.05, 1.15), 'Rochedo isolado no mar, resto da antiga arriba.')
    parte('arco', 'arco', (-.3, -.08, 1.52), 'Passagem aberta pelas ondas através da rocha.')
    parte('gruta', 'gruta', (1.52, -.05, .6), 'Cavidade escavada pelas ondas na base da arriba.')
    parte('arriba', 'arriba', (2.85, -.16, 1.55), 'Costa alta e íngreme.')
    parte('plataforma', 'plataforma de abrasão', (1.9, -1.15, .16), 'Superfície rochosa quase plana deixada pelo recuo da arriba.')


@figura('vales', 'Três cortes de um vale: na secção superior, na média e na inferior.', fundo='#FFE9C7', elev=34, azim=0, margem=.035, tam=(1040, 760))
def _():
    perfis = (lambda x: .18 + 1.75 * min(1, abs(x) / 1.05), lambda x: .2 + 1.0 * suave(.22, 1.2, abs(x)), lambda x: .2 + .55 * suave(.85, 1.22, abs(x)))
    for i, (p, w) in enumerate(zip(perfis, (.13, .2, .2))):
        x0, y0, z0 = (i - 1) * 2.2, (1 - i) * 1.8, (2 - i) * .45  # em degrau: do superior, atrás, ao inferior, à frente
        meio = lambda y, i=i: (.04, .15, .42)[i] * math.sin(y * (2.2, 2.6, 3.2)[i])
        def f(x, y, p=p, w=w, meio=meio): d = abs(x - meio(y)); return p(x - meio(y) * suave(.9, .3, abs(x))) - .12 * suave(w * 1.3, w * .7, d)
        def c(x, y, h, i=i, w=w, meio=meio):
            d = abs(x - meio(y))
            if d < w: return '#1E8FD6'
            if i == 2 and abs(x) < .95: return '#B5DE55' if int((y + 3) * 3.4) % 2 else '#DCE66B'
            if i == 0 and .35 < h < 1.6 and ruido(x * 4, y * 4) > .15: return '#9C8570'
            return mistura('#3F9E4D', '#7CCB5A', ruido(x * 2, y * 2) + .5)
        with grupo(x0, y0, z0):
            relevo(f, c, 2.5, 2.3, n=110, fundo=-.45 - z0)
            for x, y in (((-.8, .5), (.85, -.3)), ((-.95, .3), (.9, .5), (.75, -.6)), ((-1.1, .6), (1.1, -.4)))[i]: arvore(x, y, .34, f(x, y) - .04, 'pinheiro')
            if i == 2: casa(-.6, -.45, .18, .3); casa(.75, .55, .18, .26, 'creme', 'azul')
            if i == 0:
                for x, y in ((meio(-.75) + .02, -.75), (meio(.1) - .05, .1)): pedra(x, y, f(x, y) + .04, .09, sem=3)
    for i, (ch, n, d, y) in enumerate((('superior', 'secção superior', 'Vale estreito e fundo, em V: predomina a erosão.', -.55), ('media', 'secção média', 'Vale mais aberto: predomina o transporte.', -.55), ('inferior', 'secção inferior', 'Vale muito largo e plano: predomina a acumulação.', -.55))):
        parte(ch, n, ((i - 1) * 2.2 + (.04, .15, .42)[i] * math.sin(y * (2.2, 2.6, 3.2)[i]), y + (1 - i) * 1.8, .24 + (2 - i) * .45), d)


@figura('curvas-nivel', 'Um monte colorido por altitude e, à frente, o mapa com as curvas de nível.', fundo='#E6DBFF', elev=40, azim=0, margem=.06, tam=(900, 900))
def _():
    CORES = ('#5DBA50', '#B9D85A', '#F5D35A', '#E8A24A', '#B46F45')
    def nivel(x, y):
        g = lambda k: (1.75 - .32 * k) - math.hypot(x - .24 * k, (y - .0) * 1.3)
        if g(0) < 0: return 0
        a, b = 0, 5.2
        for _ in range(14): m = (a + b) / 2; a, b = (m, b) if g(m) > 0 else (a, m)
        return a
    def cor(x, y, h):
        k = nivel(x, y)
        if k <= 0: return '#F4EBD8'
        if k < .12 or abs(k - round(k)) < .065 and round(k) < 5: return '#4A2E1C'
        return CORES[min(4, int(k))]
    with grupo(0, 1.35, 0): relevo(lambda x, y: .06 + nivel(x, y) * .37, cor, 3.9, 2.9, n=230, fundo=-.1, lado=lambda u, v, z: '#C79A6B')
    with grupo(0, -1.8, 0): relevo(lambda x, y: .03, cor, 3.9, 2.9, n=230, fundo=-.1, lado=lambda u, v, z: '#FFFFFF')
    cilindro(1.14, 1.35, 1.9, .018, .42, 'tinta'); forma([(0, 0), (.3, .09), (0, .18)], .04, 'coral', r=.012, x=1.15, y=1.35, z=2.14, rot=(90, 0, 0))
    parte('cume', 'cume', (1.14, 1.35, 1.93), 'Ponto mais alto do monte.')
    parte('curva', 'curva de nível', (.02 * 2, -1.8 - 1.28 / 1.3 - .0, .05), 'Linha que une pontos com a mesma altitude.')
    parte('ingreme', 'vertente íngreme', (1.5, -1.8, .05), 'Encosta muito inclinada: as curvas ficam muito juntas.')
    parte('suave', 'vertente suave', (-.95, -1.8, .05), 'Encosta pouco inclinada: as curvas ficam afastadas.')


@figura('bacia-hidrografica', 'Um território visto de cima em que toda a água escorre para o mesmo rio.', fundo='#FFE9C7', elev=55, azim=0, margem=.07)
def _():
    L, P = 7.4, 5.6
    borda = liso([(.35, -1.65), (1.6, -1.35), (2.85, -.3), (2.9, 1.1), (1.8, 2.25), (0, 2.45), (-1.9, 2.2), (-2.95, 1.0), (-2.65, -.35), (-1.4, -1.35), (-.35, -1.65)], 7)
    R = liso([(-.3, 1.75), (.2, 1.15), (-.1, .45), (.25, -.3), (-.05, -1.0), (0, -1.7), (0, -2.35)], 7)
    AF = [liso(a, 7) for a in ([(-2.05, .85), (-1.35, .35), (-.75, .5), (-.1, .45)], [(2.1, .9), (1.5, .25), (.8, .25), (.25, -.3)], [(1.5, -.65), (.8, -.65), (-.05, -1.0)], [(-1.3, 1.6), (-1.05, .95), (-.75, .5)])]
    agua = lambda x, y: min([dseg((x, y), R)[0] - (.08 + .09 * dseg((x, y), R)[1])] + [dseg((x, y), a)[0] - .065 for a in AF])
    dentro = lambda x, y: dpoli((x, y), borda + [(0, -1.7)])
    costa = lambda x: -2.12 + .12 * math.sin(x * 2)
    def f(x, y):
        if y < costa(x): return -.3
        b = dseg((x, y), borda)[0]; s = dentro(x, y)
        h = .16 + (.75 + .25 * ruido(x * 2, y * 2)) * suave(.62, 0, b) + .14 * suave(0, 1.3, s) * 0 + .2 * suave(0, 3.5, y + 1.7)
        return (h - .14 * suave(.13, -.02, agua(x, y))) * suave(-.02, .45, y - costa(x)) + .03
    def c(x, y, h):
        if y < costa(x): return '#2C9FDB'
        if agua(x, y) < 0: return '#1479D0'
        if y < costa(x) + .14: return '#F2D58C'
        if dentro(x, y) > 0: return mistura('#8ED35F', '#B5E06A', ruido(x * 1.4, y * 1.4) + .5) if h < .62 else '#B89470'
        return '#8FA98A' if h < .62 else '#A8917C'
    relevo(f, c, L, P, n=240)
    mar(L, P)
    q = [(x, y, f(x, y) + .05) for x, y in borda]
    for i in range(0, len(q) - 2, 4): tubo(q[i:i + 3], .045, '#E5322D', suave=False)
    for x, y in ((-1.9, .1), (-1.6, -.45), (1.9, .0), (1.25, 1.5), (.85, 1.75), (-.55, -.45), (-.8, 1.45), (.95, -1.15), (-3.25, 2.0), (3.2, 2.0), (-3.2, -1.2), (3.2, -1.2)): arvore(x, y, .3, f(x, y) - .03, 'pinheiro')
    z = lambda x, y: f(x, y) + .06
    parte('principal', 'rio principal', (.25, -.3, z(.25, -.3)), 'Rio que recebe os outros e vai até à foz.')
    parte('afluente', 'afluente', (1.5, .25, z(1.5, .25)), 'Rio que desagua noutro rio.')
    parte('subafluente', 'subafluente', (-1.12, 1.2, z(-1.12, 1.2)), 'Rio que desagua num afluente.')
    parte('divisoria', 'linha divisória das águas', (-2.65, -.35, z(-2.65, -.35) + .03), 'Linha pelos pontos altos que separa duas bacias.')
    parte('bacia', 'bacia hidrográfica', (1.7, 1.45, z(1.7, 1.45)), 'Todo o território cujas águas escorrem para a mesma rede.')
    parte('foz', 'foz', (0, -2.1, .1), 'Sítio onde o rio acaba, aqui no mar.')


@figura('leitos', 'Corte de um vale com os três leitos do rio: de estiagem, normal e de cheia.', fundo='#FFF0C2', elev=20, azim=0, margem=.05, chao=-.55)
def _():
    P = [(-3.6, 1.75), (-2.9, 1.65), (-2.2, .95), (-1.45, .85), (-1.0, .8), (-.75, .3), (-.45, .22), (-.3, -.18), (.3, -.18), (.45, .22), (.75, .3), (1.0, .8), (1.45, .85), (2.2, .95), (2.9, 1.65), (3.6, 1.75)]
    def zf(x):
        for (a, b), (c, d) in zip(P, P[1:]):
            if a <= x <= c: return b + (d - b) * (x - a) / (c - a)
        return 1.75
    corte([(-3.6, -.55)] + P + [(3.6, -.55)], 2.0, '#A5764C', y=-1, **FOSCO)
    for (a, b), (c, d) in zip(P, P[1:]):
        m = (a + c) / 2; cor = '#6CC551' if abs(m) > 1.95 else '#A9D86A' if abs(m) > 1.0 else '#D9B980'
        tubo([(a, -1.02, b), (c, -1.02, d)], .055, cor, suave=False, **FOSCO); caixa(m, 0, (b + d) / 2 - .02, math.hypot(c - a, d - b) + .03, 2.0, .06, cor, r=.01, rot=(0, -math.degrees(math.atan2(d - b, c - a)), 0), **FOSCO)
    def agua(z0, z1, cor, dy, **k):
        xs = [i / 60 * 7.2 - 3.6 for i in range(61)] + [a for a, _ in P]; xs = sorted(x for x in set(xs) if abs(x) < 2.4)
        dentro = [x for x in xs if zf(x) < z1]; base = [(x, max(zf(x) + .05, z0)) for x in dentro if max(zf(x) + .05, z0) < z1]
        corte([(base[0][0] - .03, z1)] + base + [(base[-1][0] + .03, z1)], .1, cor, y=dy, r=.008, rug=.2, coat=.3, sss=0, **k)
    agua(-.2, .17, '#0B5FB0', -1.12); agua(.17, .72, '#2C9FDB', -1.12); agua(.72, 1.22, '#9BDCF7', -1.12)
    for z, x, cor in ((.17, .43, '#2C86D0'), (.72, .97, '#55BDEB'), (1.22, 2.45, '#C4ECFB')): caixa(0, 0, z - .012, 2 * x, 1.96, .012, cor, r=.004, alfa=.34, rug=.1, sss=0, coat=0)
    casa(-3.1, .1, 1.68, .48); arvore(3.0, .2, .6, 1.68); arvore(2.45, -.4, .5, 1.2); arvore(-2.45, -.3, .42, 1.2)
    parte('estiagem', 'leito de estiagem', (0, -1.18, .0), 'Época seca: a água ocupa só a parte mais funda.')
    parte('normal', 'leito normal', (0, -1.18, .47), 'Espaço que o rio ocupa habitualmente.')
    parte('cheia', 'leito de cheia', (0, -1.18, .98), 'Com muita chuva, a água alaga os terrenos das margens.')


@figura('ciclo-agua', 'O ciclo da água entre o mar, as nuvens, a montanha e o solo.', fundo='#BFE0FF', elev=13, azim=0, margem=.05)
def _():
    L, P = 7.6, 2.2
    rio = lambda x: -.35 + .22 * math.sin(x * 3)
    def f(x, y):
        if x < -.8: return -.35
        h = .06 + .2 * suave(-.8, -.3, x) + 1.85 * suave(.1, 2.85, x) * (1 - .22 * abs(y - .35)) + .08 * ruido(x * 2, y * 2) * suave(.5, 2, x)
        return h - .09 * suave(.2, .05, abs(y - rio(x))) * suave(2.4, 2.1, x)
    def c(x, y, h):
        if x < -.8: return '#1E8FD6'
        if abs(y - rio(x)) < .12 and x < 2.35: return '#1479D0'
        if x < -.45: return '#F2D58C'
        if h > 1.85: return '#FFFFFF'
        return '#9B8066' if h > 1.3 else mistura('#5DBA50', '#86CF5A', ruido(x * 2, y * 2) + .5)
    relevo(f, c, L, P, n=190, fundo=-.95, lado=lambda u, v, z: '#C79A6B' if z > -.35 else '#A5764C' if z > -.65 else '#86603F')
    caixa(-2.305, 0, -.75, 3.03, P + .02, .75, '#2C9FDB', r=.02, rug=.2, sss=0)
    for x, y in ((.25, .55), (.75, .7), (1.2, .45), (.55, -.8), (1.05, -.75), (1.55, .75), (3.3, -.6)): arvore(x, y, .36, f(x, y) - .05, 'pinheiro')
    esfera(-3.25, .6, 3.7, .42, 'amarelo', emis=1.2)
    for i in range(10): a = i * math.pi / 5; tubo([(-3.25 + .55 * math.cos(a), .6, 3.7 + .55 * math.sin(a)), (-3.25 + .76 * math.cos(a), .6, 3.7 + .76 * math.sin(a))], .04, 'amarelo', suave=False, emis=1)
    nuvem(-.75, 0, 3.35, 1.0); nuvem(1.75, 0, 3.25, 1.15, '#B9C6DA')
    for i in range(18): x, z = 1.15 + (i % 6) * .28, 2.82 - (i // 6) * .26 - (i % 2) * .1; tubo([(x, -.15, z), (x - .06, -.15, z - .14)], .032, '#1E7FE0', suave=False)
    onda = dict(curva=None)
    for x in (-3.1, -2.45, -1.8): seta3((x, -.6, .2), (x + .2, -.6, 1.75), 'coral', .06, curva=(x - .15, -.6, 1.0))
    seta3((-2.35, -.3, 2.3), (-1.55, -.3, 3.05), 'violeta', .06, curva=(-2.2, -.3, 2.95))
    seta3((2.05, -1.0, 1.55), (.25, -1.0, .55), 'laranja', .065, curva=(1.0, -1.0, 1.35))
    for x in (.55, 1.45): seta3((x, -1.17, f(x, -1.1) - .06), (x - .15, -1.17, -.65), 'azule', .065)
    parte('evaporacao', 'evaporação', (-2.5, -.68, 1.25), 'O Sol aquece a água, que passa a vapor e sobe.')
    parte('condensacao', 'condensação', (-.75, -.36, 3.4), 'O vapor arrefece e forma as gotinhas das nuvens.')
    parte('precipitacao', 'precipitação', (1.75, -.18, 2.5), 'A água cai das nuvens como chuva, neve ou granizo.')
    parte('escorrencia', 'escorrência', (1.05, -1.07, 1.27), 'A água corre à superfície até aos rios e ao mar.')
    parte('infiltracao', 'infiltração', (1.37, -1.26, -.35), 'Parte da água entra no solo.')


# ---------- globos ----------
def mundo(R, cor, emis=0):
    """Globo com cor(lat, é_terra)."""
    from PIL import Image, ImageDraw
    im = Image.new('L', (1440, 720), 0); d = ImageDraw.Draw(im)
    for p in json.load(open(os.environ['TERRA'])):
        # o que passa os 180° (Rússia, Fiji) desenha-se seguido, para não riscar o mapa todo; a Antártida fica como está
        q = p[0]; u, v = [], 0
        for k, (a, b) in enumerate(q):
            if k: v += 360 if q[k - 1][0] - a > 180 else -360 if a - q[k - 1][0] > 180 else 0
            u.append((a + v, b))
        if abs(u[-1][0] - u[0][0]) > 180: u, voltas = q, (0,)
        else: voltas = (-360, 0, 360)
        for w in voltas: d.polygon([((a + w + 180) * 4, (90 - b) * 4) for a, b in u], fill=255)
    q = im.load()
    def f(bm):
        bmesh.ops.create_icosphere(bm, subdivisions=7, radius=R); lay = bm.loops.layers.color.new('Cor'); K = {}
        for v in bm.verts:
            c = v.co.normalized(); la, lo = math.degrees(math.asin(max(-1, min(1, c.z)))), math.degrees(math.atan2(c.y, c.x)); t = q[int((lo + 180) * 4) % 1440, min(719, int((90 - la) * 4))] > 127
            v.co = c * R * (1.008 if t else 1); K[v] = (*rgb(cor(la, t)), 1)
        for fc in bm.faces:
            for lp in fc.loops: lp[lay] = K[lp.vert]
    m = mat('branco', vc=True, rug=.5, coat=.2, sss=0, emis=emis)
    if emis: nt = m.node_tree; a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Cor'; nt.links.new(a.outputs[0], nt.nodes['Principled BSDF'].inputs['Emission Color'])
    return _obj_(_bm_(f), m, (0, 0, 0))


def geo(la, lo, r): la, lo = math.radians(la), math.radians(lo); return (r * math.cos(la) * math.cos(lo), r * math.cos(la) * math.sin(lo), r * math.sin(la))


def paralelo(R, la, cor, e=.04): tubo([geo(la, i * 6, R * 1.012) for i in range(60)], e, cor, fechado=True, suave=False, emis=.25, coat=0, sss=0)


def meridiano(R, lo, cor, e=.04, a=-90, b=90): tubo([geo(a + (b - a) * i / 40, lo, R * 1.012) for i in range(41)], e, cor, suave=False, emis=.25, coat=0, sss=0)


def azulterra(la, t): return ('#EAF4FF' if la < -62 else '#6FBF5A') if t else '#3BA9F0'


@figura('globo-linhas', 'O globo terrestre com o Equador, os trópicos, os círculos polares, Greenwich e os polos.', fundo='#1B2A56', elev=0, azim=0, margem=.08, tam=(900, 900), alvo=(0, 0, 2.3))
def _():
    R, LO = 2.0, 10
    with grupo(0, 0, 2.3, (0, 0, -90 - LO)):
        mundo(R, azulterra)
        for la, cor in ((0, '#FF3B30'), (23.4, '#FF9F1C'), (-23.4, '#FFD60A'), (66.6, '#FFFFFF'), (-66.6, '#E25BD6')): paralelo(R, la, cor, .042 if la else .052)
        meridiano(R, 0, '#8A5CF6', .048)
        for s in (1, -1): cilindro(0, 0, s * R if s > 0 else -R - .24, .035, .24, 'branco'); esfera(0, 0, s * (R + .28), .09, 'coral', emis=.4)
        parte('polo-norte', 'Polo Norte', (0, 0, R + .28), 'Ponto mais a norte da Terra, a 90° N.')
        parte('artico', 'círculo polar ártico', geo(66.6, LO + 35, R * 1.04), 'Paralelo a cerca de 66° N.')
        parte('cancer', 'Trópico de Câncer', geo(23.4, LO - 42, R * 1.04), 'Paralelo a cerca de 23° N.')
        parte('equador', 'Equador', geo(0, LO + 32, R * 1.04), 'Paralelo 0°: divide a Terra em hemisfério Norte e Sul.')
        parte('greenwich', 'meridiano de Greenwich', geo(43, 0, R * 1.04), 'Meridiano 0°, que passa em Londres.')
        parte('capricornio', 'Trópico de Capricórnio', geo(-23.4, LO - 30, R * 1.04), 'Paralelo a cerca de 23° S.')
        parte('antartico', 'círculo polar antártico', geo(-66.6, LO + 30, R * 1.04), 'Paralelo a cerca de 66° S.')
        parte('polo-sul', 'Polo Sul', (0, 0, -R - .28), 'Ponto mais a sul da Terra, a 90° S.')
    for i in range(30):
        random.seed(i); x, z = random.uniform(-4, 4), random.uniform(-.2, 4.8); esfera(x, 3.2, z, random.uniform(.012, .028), 'branco', emis=3)['fundo'] = 1


@figura('globo-coordenadas', 'O globo com uma fatia aberta: a latitude e a longitude de um lugar medidas no centro.', fundo='#E6DBFF', elev=27, azim=0, margem=.08, tam=(900, 880), alvo=(0, 0, 2.2))
def _():
    R, LO, LA = 2.0, 75, 48
    with grupo(0, 0, 2.2, (0, 0, -90 - 38)):
        g = mundo(R, azulterra)
        def cunha(bm):
            pts = [(0, 0)] + [(3 * math.cos(math.radians(LO * i / 6)), 3 * math.sin(math.radians(LO * i / 6))) for i in range(7)]
            a = [bm.verts.new((x, y, 0)) for x, y in pts]; b = [bm.verts.new((x, y, 3)) for x, y in pts]; n = len(pts)
            bm.faces.new(a[::-1]); bm.faces.new(b)
            for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
        o = _obj_(_bm_(cunha), mat('creme'), (0, 0, 0)); o.hide_render = True; o['fundo'] = 1; m = g.modifiers.new('b', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = o; m.solver = 'EXACT'
        setor = lambda a1: [(0, 0)] + [(R * math.cos(math.radians(a1 * i / 40)), R * math.sin(math.radians(a1 * i / 40))) for i in range(41)]
        forma(setor(LO), .012, '#FFE9B8', r=.002, z=0, **FOSCO)
        forma(setor(90), .012, '#F6D594', r=.002, y=.016, z=0, rot=(90, 0, 0), **FOSCO)
        with grupo(0, 0, 0, (0, 0, LO)): forma(setor(90), .012, '#FFF3D6', r=.002, y=-.003, z=0, rot=(90, 0, 0), **FOSCO)
        for lo in (0, LO): tubo([(0, 0, .02), geo(0, lo, R)], .028, 'tinta', suave=False)
        tubo([(0, 0, .02), geo(LA, LO, R)], .045, 'coral', suave=False)
        tubo([geo(0, LO * i / 20, R * .62) for i in range(21)], .07, '#1479D0', suave=False, emis=.2)
        tubo([geo(LA * i / 20, LO, R * .62) for i in range(21)], .07, '#E5322D', suave=False, emis=.2)
        esfera(0, 0, 0, .08, 'tinta')
        paralelo(R, 0, '#FF9F1C', .045); meridiano(R, 0, '#8A5CF6', .045)
        esfera(*geo(LA, LO, R * 1.015), .15, 'coral', emis=.3)
        parte('lugar', 'lugar', geo(LA, LO, R * 1.09), 'O ponto de que se querem saber as coordenadas.')
        parte('latitude', 'latitude', geo(LA * .5, LO, R * .65), 'Ângulo entre o Equador e o lugar: Norte ou Sul.')
        parte('longitude', 'longitude', geo(0, LO * .5, R * .65), 'Ângulo desde o meridiano de Greenwich: Este ou Oeste.')
        parte('equador', 'Equador', geo(0, -25, R * 1.05), 'Linha de partida para medir a latitude.')
        parte('greenwich', 'meridiano de Greenwich', geo(58, 0, R * 1.04), 'Linha de partida para medir a longitude.')


@figura('zonas-climaticas', 'O globo dividido nas zonas quente, temperadas e frias.', fundo='#1B2A56', elev=0, azim=0, margem=.08, tam=(900, 900), alvo=(0, 0, 2.3), luz=.6, lente=600)
def _():
    R = 2.0
    def cor(la, t):
        a = abs(la); k = ('#FF7A3D', '#E05A20') if a < 23.4 else ('#7ED957', '#4FAE3A') if a < 66.5 else ('#FFFFFF', '#BFE6F5'); return k[t]
    with grupo(0, 0, 2.3, (0, 0, -90 - 18)):
        mundo(R, cor, emis=.45)
    l = bpy.data.lights.new('baixo', 'AREA'); l.size, l.energy = 4, 220; o = bpy.data.objects.new('baixo', l); bpy.context.scene.collection.objects.link(o); o.location = (0, -5, -2); o.rotation_euler = Vector((0, 5, 3.5)).to_track_quat('-Z', 'Y').to_euler()  # luz de baixo: o sul fica igual ao norte
    with grupo(0, 0, 2.3, (0, 0, -90 - 18)):
        for la in (23.4, -23.4, 66.5, -66.5): paralelo(R, la, 'tinta', .016)
    for ch, n, la, x, d in (('fria-norte', 'zona fria do norte', 74, 0, 'Para lá do círculo polar ártico: frio quase todo o ano.'), ('temperada-norte', 'zona temperada do norte', 45, -.5, 'Entre o Trópico de Câncer e o círculo polar ártico.'), ('quente', 'zona quente', 0, .4, 'Entre os dois trópicos: calor todo o ano.'), ('temperada-sul', 'zona temperada do sul', -45, -.5, 'Entre o Trópico de Capricórnio e o círculo polar antártico.'), ('fria-sul', 'zona fria do sul', -74, 0, 'Para lá do círculo polar antártico: frio quase todo o ano.')):
        z = R * math.sin(math.radians(la)); parte(ch, n, (x, -math.sqrt(max(0, R * R * 1.02 - x * x - z * z)), 2.3 + z), d)


@figura('raios-latitude', 'Dois feixes iguais de raios de Sol: no Equador aquecem uma área pequena, perto do polo uma área grande.', fundo='#1B2A56', elev=0, azim=0, margem=.05, alvo=(0, 0, 2.2))
def _():
    R, Z, G = 2.0, 2.2, 56
    with grupo(1.0, 0, Z, (0, 0, G)):
        with grupo(0, 0, 0, (0, 0, -100 - G)): mundo(R, azulterra); paralelo(R, 0, '#FFFFFF', .02)
        for zc in (0, 1.45):
            sup = lambda y, z, k=1.022: (-k * math.sqrt(max(0, R * R - y * y - z * z)), y * k, z * k)
            def f(bm, zc=zc):
                V = [[bm.verts.new(sup(-.34 + .68 * i / 14, zc - .34 + .68 * j / 14)) for j in range(15)] for i in range(15)]
                for i in range(14):
                    for j in range(14): bm.faces.new((V[i][j], V[i][j + 1], V[i + 1][j + 1], V[i + 1][j]))
            _obj_(_bm_(f), mat('#FF3B30', emis=.6, coat=0, sss=0), (0, 0, 0))
            for y, z in ((-.34, -.34), (.34, -.34), (-.34, .34), (.34, .34), (0, 0)):
                q = sup(y, zc + z); seta3((-4.0, y, zc + z), (q[0] - .05, y, q[2]), '#FFC21A', .033, ponta=2.2, emis=.8)
    g = math.radians(G); gira = lambda x, y, z: (1.0 + x * math.cos(g) - y * math.sin(g), x * math.sin(g) + y * math.cos(g), Z + z)
    esfera(*gira(-4.9, 0, .75), .75, '#FFCB3C', emis=1.1, coat=0, sss=0)
    parte('raios', 'raios solares', gira(-3.3, -.34, .34), 'Os dois feixes levam a mesma energia do Sol.')
    parte('polo', 'perto do polo', gira(-R * 1.03 * math.cos(math.radians(47)), -.0, R * 1.03 * math.sin(math.radians(47))), 'Raios inclinados: a energia espalha-se por mais área e aquece menos.')
    parte('equador', 'no Equador', gira(-R * 1.03, 0, -.18), 'Raios a direito: a energia concentra-se e aquece mais.')


# ---------- biomas e paisagens ----------
def disco(topo, x=0, r=1.75, alto=True):
    cilindro(x, 0, -.42, r - .04, .34, '#A5764C', bis=.06, n=96, **FOSCO); cilindro(x, 0, -.14, r, .14, topo, bis=.05, n=96, **FOSCO)
    if alto: esfera(x, 0, 2.55, .001, 'branco')


@contextmanager
def em(g):
    _pai.append(g)
    try: yield g
    finally: _pai.pop()


def animal(x, y, z, s, rot, cor, perna=.45, pe=None, corpo=(.42, .24, .26), pescoco=.3, ang=50, cab=.17, focinho=None, cauda=True, orelha=True):
    """Quadrúpede de vinil virado para +x; devolve o grupo e a posição da cabeça."""
    with grupo(x, y, z, (0, 0, rot), s) as g:
        a, b, c = corpo; h = perna + c * .7; esfera(0, 0, h, 1, cor, esc=corpo)
        for i in (-1, 1):
            for j in (-1, 1): cilindro(i * a * .6, j * b * .55, 0, .065, h, cor, r2=.085, bis=.02); cilindro(i * a * .6, j * b * .55, 0, .075, .09, pe or mistura(cor, 'preto', .45), bis=.02)
        q = math.radians(ang); cx, cz = a * .7 + pescoco * math.cos(q), h + c * .4 + pescoco * math.sin(q)
        tubo([(a * .6, 0, h + c * .2), (cx, 0, cz)], .11, cor, suave=False, raios=[1.25, .85]); esfera(cx + cab * .25, 0, cz + .03, cab, cor, esc=(1.15, .9, .95))
        esfera(cx + cab * 1.25, 0, cz - cab * .18, cab * .62, focinho or cor, esc=(1.15, .9, .85)); esfera(cx + cab * 1.9, 0, cz - cab * .1, cab * .17, 'preto')
        for j in (-1, 1):
            esfera(cx + cab * .75, j * cab * .72, cz + cab * .42, cab * .16, 'preto')
            if orelha: cone(cx - cab * .2, j * cab * .55, cz + cab * .6, cab * .33, cab * .9, cor, rot=(-j * 22, -8, 0))
        if cauda: tubo([(-a * .9, 0, h + c * .2), (-a - .14, 0, h), (-a - .18, 0, h - .2)], .04, cor)
    return g, (cx, cz)


def ponto(g, p): bpy.context.view_layer.update(); return tuple(g.matrix_world @ Vector(p))


def marca(ch, nome, pos, d): parte(ch, nome, pos, d)


def acacia(x, y, s=1):
    with grupo(x, y, 0, esc=s):
        tubo([(0, 0, 0), (.04, 0, .7), (-.02, 0, 1.1)], .1, 'madeirae', raios=[1.3, .8])
        for dx, dz in ((-.45, 1.6), (.5, 1.5), (0, 1.75)): tubo([(0, 0, .95), (dx * .6, 0, dz - .25), (dx, 0, dz)], .05, 'madeirae')
        for dx, dy, dz, r in ((-.55, 0, 1.68, .48), (.55, .05, 1.6, .46), (0, .05, 1.87, .6), (.05, -.2, 1.68, .42)): esfera(dx, dy, dz, r, '#6E9E2E', esc=(1.15, 1, .34), rug=.8, coat=0)


def tufo(x, y, h=.3, cor='#D9A62E'):
    for i in range(7): a = i * 2.4; cone(x + .06 * math.cos(a), y + .06 * math.sin(a), 0, .035, h * (.7 + .3 * ((i * 3) % 4) / 3), cor, rot=(20 * math.sin(a), 20 * math.cos(a), 0), bis=.008, n=8)


@figura('bioma-equatorial', 'Floresta equatorial: árvores muito altas e densas, um macaco e araras.', fundo='#C9EFC0', elev=16, azim=0, margem=.05, tam=(900, 820), chao=-.42)
def _():
    disco('#2F7D32')
    def alta(x, y, h, c):
        tubo([(x, y, 0), (x + .03, y, h * .5), (x, y, h)], .09, '#7A5030', raios=[1.6, .8])
        for dx, dy, dz, r in ((0, 0, .12, .46), (.34, 0, -.05, .32), (-.34, .02, -.02, .33), (.05, -.2, -.14, .3)): esfera(x + dx, y + dy, h + dz, r, c, rug=.75, coat=.05)
    for x, y, h, c in ((-1.0, .75, 1.65, '#1E7A3C'), (-.1, 1.15, 2.1, '#2B9348'), (.9, .85, 1.8, '#15803D'), (1.35, .1, 1.15, '#38A34F'), (.35, .45, 1.3, '#4CAF50')): alta(x, y, h, c)
    for x, y, r in ((-1.45, .1, .26), (.75, -.05, .2), (-.35, .5, .28), (1.0, -.9, .18)): esfera(x, y, .05, r, '#43A047', rug=.8, coat=0)
    for i in range(9):
        a = i * 40
        with grupo(1.2, -.55, .08, (0, 0, a)): tubo([(0, 0, 0), (.18, 0, .16), (.38, 0, .06)], .05, '#66BB6A', raios=[.6, 1.2, .1])
    # macaco pendurado num ramo
    tubo([(-1.55, -.35, 1.45), (-.9, -.4, 1.52), (-.2, -.35, 1.45)], .06, '#7A5030'); tubo([(-1.55, -.35, 0), (-1.55, -.35, 1.45)], .11, '#7A5030', raios=[1.4, .8])
    mc = '#8D5524'
    esfera(-.8, -.45, .86, .24, mc, esc=(1, .85, 1.15)); esfera(-.8, -.6, .84, .14, '#F1CFA6', esc=(1, .5, 1.2)); esfera(-.8, -.52, 1.2, .2, mc); esfera(-.8, -.66, 1.18, .14, '#F1CFA6', esc=(1.1, .55, .95))
    for i in (-1, 1): esfera(-.8 + i * .2, -.48, 1.24, .08, '#F1CFA6'); esfera(-.8 + i * .06, -.745, 1.22, .03, 'preto'); tubo([(-.8 + i * .14, -.47, .75), (-.8 + i * .3, -.55, .55), (-.8 + i * .2, -.62, .45)], .06, mc)
    tubo([(-.95, -.47, .98), (-1.18, -.45, 1.2), (-1.12, -.4, 1.5)], .06, mc); tubo([(-.65, -.47, .98), (-.42, -.55, .88), (-.3, -.62, 1.0)], .06, mc); tubo([(-.72, -.4, .7), (-.35, -.38, .45), (-.2, -.42, .7), (-.35, -.45, .78)], .04, mc)
    def arara(x, y, z, c1, c2, c3):
        esfera(x, y, z + .2, .17, c1, esc=(1, .9, 1.35)); esfera(x + .04, y - .03, z + .5, .13, c1); esfera(x + .09, y - .12, z + .52, .07, 'branco', esc=(1, .5, 1)); esfera(x + .09, y - .16, z + .53, .025, 'preto')
        cone(x + .15, y - .05, z + .48, .065, .16, '#FFB02E', rot=(0, 125, 0), bis=.015)
        esfera(x - .1, y - .12, z + .2, .12, c2, esc=(.7, .4, 1.4), rot=(0, 20, 0)); esfera(x - .12, y - .15, z + .12, .07, c3, esc=(.7, .5, 1.6), rot=(0, 20, 0))
        tubo([(x - .06, y, z + .05), (x - .18, y, z - .25), (x - .24, y, z - .55)], .055, c2, raios=[1.2, .9, .3])
    tubo([(.0, -.75, .62), (.55, -.8, .7), (1.05, -.75, .66)], .05, '#7A5030'); tubo([(.55, -.78, 0), (.55, -.8, .68)], .06, '#7A5030')
    arara(.3, -.82, .7, '#E53935', '#1E88E5', '#FFC107'); arara(.82, -.82, .72, '#1E88E5', '#FFB300', '#1565C0')
    marca('arvores', 'árvores altas', (-.1, .75, 2.2), 'Muitas árvores altas, sempre verdes: chove todo o ano.')
    marca('macaco', 'macaco', (-.8, -.72, .92), 'Vive nas árvores e agarra-se aos ramos.')
    marca('arara', 'arara', (.3, -1.0, .92), 'Ave muito colorida da floresta equatorial.')


@figura('bioma-savana', 'Savana: ervas altas, acácias, uma zebra, uma girafa e um leão.', fundo='#FFE3A8', elev=16, azim=0, margem=.05, tam=(900, 820), chao=-.42)
def _():
    disco('#E3B64B')
    acacia(-.9, .65, 1.0); acacia(.75, 1.25, .68)
    for x, y in ((-1.45, -.1), (-1.1, -.7), (.1, -1.35), (1.45, -.3), (1.25, .5), (-.2, 1.2), (-1.4, .9), (.25, .15), (-.55, -1.4), (1.1, -1.05)): tufo(x, y, .38, '#B9892B')
    # girafa
    gg, gc = animal(.85, .25, 0, 1.0, -160, '#F2B33D', perna=.75, pe='#6B4423', corpo=(.36, .2, .24), pescoco=1.0, ang=66, cab=.15)
    with em(gg):
        for x, y, z in ((-.2, -.19, 1.02), (.05, -.2, .9), (.18, -.19, 1.08), (-.05, -.18, 1.13), (.36, -.1, 1.34), (.47, -.09, 1.6), (.58, -.08, 1.85)): esfera(x, y if abs(y) > .15 else -.09, z, .07, '#9C5B23', esc=(1, .45, 1))
        for j in (-1, 1): tubo([(gc[0], j * .06, gc[1] + .12), (gc[0], j * .07, gc[1] + .28)], .025, '#6B4423'); esfera(gc[0], j * .07, gc[1] + .3, .045, '#6B4423')
    # zebra
    zg, zc = animal(-.55, -.45, 0, .95, -18, '#F4F4F4', perna=.45, pe='#222222', pescoco=.34, ang=52, focinho='#2B2B2B')
    with em(zg):
        for x in (-.27, -.12, .03, .18): toro(x, 0, .63, .243 * math.sqrt(max(.15, 1 - (x / .43) ** 2)) * 1.0, .024, '#1C1C1C', rot=(0, 90, 0), esc=(1.07, 1, 1))
        for t in (.3, .55, .8): x, z = .29 + (zc[0] - .29) * t, .73 + (zc[1] - .73) * t; toro(x, 0, z, .108, .022, '#1C1C1C', rot=(0, 40, 0))
        tubo([(.25, 0, .86), (zc[0] - .06, 0, zc[1] + .16)], .045, '#1C1C1C', suave=False)
        for i in (-1, 1):
            for j in (-1, 1):
                for z in (.2, .34): toro(i * .252, j * .132, z, .078, .018, '#1C1C1C')
    # leão
    with grupo(.6, -.85, 0, (0, 0, 0)):
        am = '#E59A2E'; esfera(.22, .1, .26, .3, am, esc=(1.35, .9, .85))
        for x in (-.12, .14): tubo([(x, -.05, .2), (x, -.32, .08)], .085, am)
        for i in range(14): a = i * 2 * math.pi / 14; esfera(.0 + .27 * math.cos(a), -.08, .55 + .27 * math.sin(a), .12, '#9A4A18', **FOSCO)
        esfera(0, -.14, .55, .25, am); esfera(0, -.36, .48, .11, '#FFE0AE', esc=(1.3, .8, .9)); esfera(0, -.46, .52, .045, '#5A2A12', esc=(1.3, .8, .8))
        for d in (-1, 1): esfera(d * .09, -.36, .62, .032, 'preto'); esfera(d * .19, -.12, .8, .075, am)
        tubo([(.55, .15, .2), (.8, 0, .1), (.78, -.25, .12)], .035, am); esfera(.78, -.27, .12, .07, '#9A4A18')
    marca('acacia', 'acácia', (-1.3, .35, 1.75), 'Árvore de copa larga e plana, típica da savana.')
    marca('ervas', 'ervas altas', (-1.1, -.74, .3), 'Crescem na estação húmida e secam na estação seca.')
    marca('girafa', 'girafa', ponto(gg, (gc[0] + .1, .14, gc[1])), 'Come folhas no alto das árvores.')
    marca('zebra', 'zebra', ponto(zg, (0, -.27, .62)), 'Vive em manada e come as ervas.')
    marca('leao', 'leão', (.6, -1.33, .5), 'Grande predador da savana.')


@figura('bioma-deserto', 'Deserto quente: dunas de areia, catos, um dromedário e a raposa-do-deserto.', fundo='#BFE4FF', elev=17, azim=0, margem=.05, tam=(900, 820), chao=-.42)
def _():
    disco('#F7CE6B')
    for x, y, a, b, h in ((-.75, .8, .8, .5, .5), (.7, 1.0, .75, .42, .38), (1.1, -.55, .5, .35, .14)): esfera(x, y, -.02, 1, '#F2BC4E', esc=(a, b, h), **FOSCO)
    esfera(-.55, -1.05, -.03, 1, '#EFB441', esc=(.6, .3, .34), **FOSCO); esfera(-1.25, 1.1, 2.0, .28, '#FF9F1C', emis=1.2)
    def cato(x, y, h):
        v = '#2E9B57'; tubo([(x, y, 0), (x, y, h)], .17, v, suave=False, **FOSCO)
        for d, z, t in ((1, h * .42, h * .34), (-1, h * .56, h * .28)): tubo([(x, y, z), (x + d * .36, y, z), (x + d * .36, y, z + t)], .11, v, suave=False, **FOSCO)
        esfera(x, y - .02, h + .18, .08, 'rosa')
    cato(1.0, .2, 1.35); cato(-1.42, -.05, .75)
    cg, cc = animal(-.35, -.05, 0, 1.15, -14, '#C98B4B', perna=.62, pe='#7A5030', corpo=(.45, .23, .25), pescoco=.55, ang=55, cab=.15, focinho='#E5B981')
    with em(cg):
        esfera(-.04, 0, .98, .27, '#C98B4B', esc=(1.2, .82, 1.2))
    with grupo(.72, -.8, 0, (0, 0, 0), 1.12):
        r = '#F1B46A'; esfera(.14, .08, .2, .2, r, esc=(1.3, .9, .95)); esfera(0, -.1, .44, .19, r); esfera(0, -.24, .38, .1, '#FFF1D6', esc=(1, .9, .8)); esfera(0, -.33, .4, .032, 'preto')
        for d in (-1, 1):
            with grupo(d * .15, -.06, .55, (0, d * 30, 0)): cone(0, 0, 0, .12, .4, r, bis=.03); cone(0, -.055, .03, .065, .27, '#FF9EB5', bis=.015)
            esfera(d * .075, -.27, .47, .032, 'preto'); tubo([(d * .08, -.12, .2), (d * .08, -.18, .02)], .05, r)
        tubo([(.35, .1, .18), (.6, 0, .14), (.62, -.2, .2)], .09, r, raios=[.6, 1.2, .5]); esfera(.62, -.21, .2, .06, 'preto')
    for x, y, s in ((-1.2, -.85, 1), (1.4, -.3, 2)): pedra(x, y, .05, .12, '#C79A6B', s)
    marca('cato', 'cato', (1.0, .03, 1.0), 'Guarda água no caule e tem espinhos em vez de folhas.')
    marca('camelo', 'dromedário', ponto(cg, (-.1, -.23, .85)), 'Tem uma bossa com gordura e passa dias sem beber.')
    marca('raposa', 'raposa-do-deserto', (.86, -1.07, .12), 'Orelhas muito grandes, que ajudam a libertar o calor.')
    marca('areia', 'dunas de areia', (-.62, -1.24, .27), 'Montes de areia formados pelo vento; quase não chove.')


@figura('bioma-mediterraneo', 'Floresta mediterrânea: sobreiro, azinheira, oliveira e um coelho.', fundo='#FFE9C7', elev=16, azim=0, margem=.05, tam=(900, 820), chao=-.42)
def _():
    disco('#C9B458')
    def copa(x, y, z, r, c):
        for dx, dy, dz, k in ((0, 0, .12, 1), (.7, 0, -.1, .7), (-.7, .03, -.08, .72), (.05, -.4, -.14, .66), (.3, .1, .45, .6), (-.3, .1, .42, .6)): esfera(x + dx * r, y + dy * r, z + dz * r, k * r, c, rug=.9, coat=0)
    # sobreiro descortiçado em baixo
    tubo([(-.85, .35, 0), (-.83, .35, .72)], .17, '#C4562A', raios=[1.15, 1], suave=False, **FOSCO); tubo([(-.83, .35, .72), (-.85, .35, 1.2)], .19, '#8A7A66', suave=False, **FOSCO)
    for d in (-1, 1): tubo([(-.84, .35, 1.05), (-.84 + d * .4, .35, 1.45)], .09, '#8A7A66')
    copa(-.85, .35, 1.6, .52, '#56702F')
    tubo([(.45, 1.0, 0), (.45, 1.0, .9)], .13, '#6B4423', suave=False); copa(.45, 1.0, 1.3, .52, '#2F5D3A')
    # oliveira de tronco torcido
    for d in (-1, 1): tubo([(1.05 + d * .14, -.25, 0), (1.05 - d * .05, -.25, .3), (1.05 + d * .2, -.25, .75)], .11, '#8C7B6B', raios=[1.3, .7, .7], **FOSCO)
    copa(1.05, -.25, .95, .36, '#9DB58C')
    for i in range(14): a = i * 2.4; esfera(1.05 + .38 * math.cos(a) * (.4 + .6 * (i % 3) / 2), -.25 - .36 - .06 * math.sin(a), .95 + .22 * math.sin(a), .038, '#3D2B56')
    for x, y, r in ((-1.45, -.45, .24), (-.15, .45, .2), (1.4, .5, .22), (.1, -1.45, .15)):
        esfera(x, y, .08, r, '#6F8F3A', **FOSCO)
        for i in range(5): a = i * 1.3; esfera(x + r * .7 * math.cos(a), y - r * .75, .1 + r * .5 * abs(math.sin(a)), .04, 'branco' if x < 0 else '#B28DF0')
    with grupo(-.35, -.9, 0, (0, 0, 0), 1.15):
        c = '#A98E78'; esfera(.14, .06, .22, .22, c, esc=(1.25, .9, 1)); esfera(.44, .08, .28, .09, 'branco'); esfera(-.08, -.08, .45, .18, c); esfera(-.08, -.23, .4, .085, '#F4E6DA', esc=(1.2, .8, .8)); esfera(-.08, -.3, .43, .025, 'rosa')
        for d in (-1, 1):
            with grupo(-.08 + d * .08, -.04, .58, (0, d * 14, 0)): esfera(0, 0, .18, .07, c, esc=(1, .7, 2.9)); esfera(0, -.04, .18, .035, '#FFB7C5', esc=(1, .6, 4))
            esfera(-.08 + d * .09, -.23, .5, .03, 'preto'); esfera(-.08 + d * .1, -.14, .05, .075, c, esc=(1, 1.5, .7))
    for x, y in ((.45, -1.1), (-1.0, -.95), (.55, -.3), (-.1, -.25)): tufo(x, y, .2, '#A99A3C')
    marca('sobreiro', 'sobreiro', (-.84, .16, .45), 'Árvore de onde se tira a cortiça.')
    marca('azinheira', 'azinheira', (.45, .55, 1.55), 'Dá bolotas; tem folhas pequenas e duras.')
    marca('oliveira', 'oliveira', (.95, -.66, 1.05), 'Dá azeitonas e resiste bem ao verão seco.')
    marca('coelho', 'coelho', (-.3, -1.17, .3), 'Abriga-se entre os arbustos da floresta mediterrânea.')


@figura('bioma-caducifolia', 'Floresta caducifólia no outono: carvalhos e faias, um veado e um esquilo.', fundo='#FFD9C2', elev=16, azim=0, margem=.05, tam=(900, 820), chao=-.42)
def _():
    disco('#9DAE4A')
    def arv(x, y, h, cores):
        tubo([(x, y, 0), (x, y, h * .62)], .11 * h / 1.5, '#7A5030', raios=[1.3, .8])
        for d in (-1, 1): tubo([(x, y, h * .4), (x + d * .28, y, h * .7)], .045, '#7A5030')
        for i, (dx, dy, dz, r) in enumerate(((0, 0, .8, .3), (.24, 0, .66, .22), (-.25, .03, .68, .23), (.02, -.16, .64, .2), (.1, .08, 1.0, .18), (-.14, .05, .97, .18))): esfera(x + dx * h, y + dy * h, dz * h, r * h, cores[i % len(cores)], rug=.9, coat=0)
    arv(-.95, .55, 1.65, ('#E8651F', '#F2941F', '#D94A1E')); arv(.15, 1.1, 1.85, ('#F5B81F', '#F29B1F')); arv(1.1, .45, 1.45, ('#C2361F', '#E8651F'))
    # carvalho quase sem folhas
    tubo([(-1.45, -.35, 0), (-1.45, -.35, .6)], .09, '#7A5030', raios=[1.3, .8])
    for dx, dz in ((-.25, .95), (.05, 1.15), (.3, .9)): tubo([(-1.45, -.35, .45), (-1.45 + dx * .5, -.35, dz - .22), (-1.45 + dx, -.35, dz)], .035, '#7A5030'); esfera(-1.45 + dx, -.4, dz, .07, '#E8651F', esc=(1, .4, .6))
    random.seed(7)
    for i in range(55):
        a, r = random.uniform(0, 6.28), math.sqrt(random.random()) * 1.6; esfera(r * math.cos(a), r * math.sin(a), .012, .07, random.choice(('#E8651F', '#F5B81F', '#C2361F', '#8C5A2B')), esc=(1, .7, .2))
    vg, vc = animal(-.35, -.35, 0, 1.0, -22, '#B5713A', perna=.55, corpo=(.4, .2, .23), pescoco=.42, ang=62, cab=.15, focinho='#E5C3A0', cauda=False)
    with em(vg):
        for j in (-1, 1):
            b = (vc[0] - .03, j * .08, vc[1] + .12); tubo([b, (vc[0] - .1, j * .22, vc[1] + .36), (vc[0] - .02, j * .3, vc[1] + .56)], .03, '#F1DFC0')
            tubo([(vc[0] - .09, j * .2, vc[1] + .33), (vc[0] + .12, j * .24, vc[1] + .42)], .025, '#F1DFC0'); tubo([(vc[0] - .08, j * .25, vc[1] + .44), (vc[0] - .25, j * .33, vc[1] + .54)], .025, '#F1DFC0')
        esfera(-.4, 0, .82, .1, '#F4E6DA')
    # esquilo em cima de um tronco
    with grupo(.9, -.85, 0):
        cilindro(0, 0, 0, .25, .25, '#8C5A33', bis=.03); cilindro(0, 0, .25, .22, .012, '#D9AE7A', bis=.004)
        c = '#D2601E'; esfera(0, 0, .43, .17, c, esc=(1, .9, 1.2)); esfera(0, -.12, .41, .11, '#F4D7B5', esc=(1, .5, 1.3)); esfera(-.03, -.07, .7, .15, c)
        for d in (-1, 1): cone(-.03 + d * .09, -.06, .8, .05, .15, c); esfera(-.03 + d * .07, -.2, .73, .028, 'preto'); tubo([(d * .12, -.08, .48), (d * .05, -.19, .46)], .04, c)
        esfera(-.02, -.21, .46, .065, '#8A5A32', esc=(1, 1, 1.2))
        tubo([(.08, .08, .3), (.36, .06, .35), (.4, .04, .7), (.25, .02, .92), (.12, 0, .84)], .12, c, raios=[.6, 1.2, 1.35, 1.0, .5])
    marca('arvores', 'carvalhos e faias', (.15, .7, 1.75), 'No outono as folhas mudam de cor e caem.')
    marca('veado', 'veado', ponto(vg, (0, -.22, .72)), 'Alimenta-se de folhas, ervas e rebentos.')
    marca('esquilo', 'esquilo', (.9, -1.07, .48), 'Guarda bolotas e nozes para o inverno.')
    marca('folhas', 'folhas caídas', (.3, -1.35, .03), 'As árvores caducifólias perdem as folhas no outono.')


@figura('bioma-taiga', 'Taiga: floresta de coníferas com neve, um alce e um urso.', fundo='#C7D3F5', elev=16, azim=0, margem=.05, tam=(900, 820), chao=-.42)
def _():
    disco('#DDE9F2')
    def abeto(x, y, h):
        with grupo(x, y, 0, esc=h):
            cilindro(0, 0, 0, .07, .3, 'madeirae')
            for i, (r, a) in enumerate(((.46, .55), (.38, .5), (.29, .45), (.2, .4))):
                z = .2 + i * .3; cone(0, 0, z, r, a, '#1F5C46', bis=.04); cone(0, 0, z + a * .58, r * .44, a * .44, 'branco', bis=.02)
    for x, y, h in ((-1.2, .5, 1.3), (-.55, 1.1, 1.5), (.25, 1.3, 1.15), (.85, .95, 1.55), (1.35, .15, 1.1), (-1.45, -.35, .8), (.2, .65, .85)): abeto(x, y, h)
    ag, ac = animal(-.5, -.45, 0, 1.05, -20, '#6B4126', perna=.6, pe='#2E1C10', corpo=(.43, .24, .28), pescoco=.3, ang=40, cab=.19, focinho='#8A5A38', cauda=False)
    with em(ag):
        for j in (-1, 1):
            base = (ac[0] - .02, j * .12, ac[1] + .16); tubo([base, (ac[0] - .06, j * .28, ac[1] + .28)], .04, '#D9B77E')
            with grupo(ac[0] - .08, j * .42, ac[1] + .36, (j * 28, 0, 0)):
                esfera(0, 0, 0, .2, '#D9B77E', esc=(.8, 1, .28))
                for k in range(4): x = -.14 + k * .1; tubo([(x, j * .1, 0), (x + .02, j * .2, .14)], .032, '#D9B77E')
        esfera(ac[0] + .14, 0, ac[1] - .24, .07, '#6B4126', esc=(1, 1, 1.6))
    with grupo(.8, -.7, 0, (0, 0, -12), 1.1):
        u = '#8B5A2B'; esfera(.1, .06, .36, .34, u, esc=(1.2, .9, 1))
        for x in (-.18, .36):
            for d in (-.16, .16): cilindro(x, d, 0, .11, .3, u)
        esfera(-.22, -.14, .66, .24, u); esfera(-.25, -.35, .6, .12, '#E5C3A0', esc=(1, .9, .8)); esfera(-.25, -.45, .63, .04, 'preto')
        for d in (-1, 1): esfera(-.22 + d * .17, -.1, .87, .085, u); esfera(-.22 + d * .09, -.34, .72, .03, 'preto')
    for x, y in ((-.95, -1.1), (.25, -1.35), (1.45, -.45)): esfera(x, y, 0, .2, 'branco', esc=(1.3, 1, .4), **FOSCO)
    marca('coniferas', 'coníferas', (.85, .65, 1.8), 'Pinheiros e abetos, com folhas em agulha.')
    marca('alce', 'alce', ponto(ag, (0, -.27, .8)), 'Grande, com hastes largas e achatadas.')
    marca('urso', 'urso', (.95, -1.05, .42), 'Tem pelo espesso para o inverno longo e frio.')


@figura('bioma-tundra', 'Tundra: sem árvores, com musgos e líquenes, uma rena e a raposa-do-ártico.', fundo='#A9C4EE', elev=20, azim=0, margem=.05, tam=(900, 820), chao=-.42)
def _():
    disco('#A8A78F')
    for x, y, a, b in ((-1.0, .85, .6, .4), (.85, .9, .65, .45), (1.15, -.6, .35, .3), (-.2, 1.35, .5, .28)): esfera(x, y, -.02, 1, '#F4F8FF', esc=(a, b, .16), **FOSCO)
    esfera(.1, .45, .0, 1, '#5AA9D6', esc=(.55, .35, .02), rug=.15)
    random.seed(3)
    for cx, cy, c in ((-1.1, -.55, '#6E9B34'), (-.2, -1.2, '#B9C94A'), (.55, -.1, '#C2603A'), (-.85, .2, '#D9E3B0'), (.15, -.55, '#8FAE3E'), (1.3, .2, '#D98A3A'), (.9, -1.15, '#6E9B34'), (-.3, .9, '#C2603A')):
        for i in range(14): esfera(cx + random.uniform(-.25, .25), cy + random.uniform(-.18, .18), .02, random.uniform(.05, .11), c, esc=(1, 1, .6), **FOSCO)
    for x, y, s in ((-1.3, -.05, 1), (.5, -.7, 2), (1.0, .35, 3)): pedra(x, y, .09, .19, '#8C94A0', s); esfera(x - .02, y - .08, .21, .07, '#E5C84A', esc=(1.2, 1, .4))
    rg, rc = animal(-.4, -.15, 0, 1.15, -20, '#8A7364', perna=.48, pe='#3A2C22', corpo=(.42, .23, .25), pescoco=.36, ang=40, cab=.16, focinho='#D8CFC4', cauda=False)
    with em(rg):
        esfera(.35, -.02, .7, .17, '#EDE8E0', esc=(.9, 1, 1.2))
        for j in (-1, 1):
            b = (rc[0] - .04, j * .09, rc[1] + .12); tubo([b, (rc[0] - .3, j * .2, rc[1] + .42), (rc[0] - .12, j * .24, rc[1] + .66), (rc[0] + .16, j * .22, rc[1] + .7)], .032, '#5A3D28')
            tubo([(rc[0] - .22, j * .19, rc[1] + .36), (rc[0] - .46, j * .24, rc[1] + .52)], .026, '#5A3D28'); tubo([(rc[0] + .02, j * .08, rc[1] + .1), (rc[0] + .26, j * .1, rc[1] + .28)], .026, '#5A3D28')
    with grupo(.75, -.85, 0, (0, 0, -15), 1.1):
        r = '#FFFFFF'; esfera(.14, .06, .23, .21, r, esc=(1.35, .9, .95)); esfera(-.1, -.1, .45, .18, r); esfera(-.12, -.26, .4, .085, r, esc=(1, 1.2, .8)); esfera(-.12, -.36, .42, .033, 'preto')
        for d in (-1, 1): cone(-.1 + d * .11, -.06, .56, .065, .15, r); esfera(-.11 + d * .072, -.26, .49, .028, 'preto'); tubo([(d * .09 - .04, -.1, .2), (d * .09 - .04, -.16, .02)], .05, r)
        for x in (.28,): tubo([(x, -.05, .2), (x + .02, -.1, .02)], .05, r)
        tubo([(.38, .08, .24), (.66, .02, .2), (.72, -.2, .24)], .11, '#F1F4FA', raios=[.6, 1.3, .4])
    marca('musgos', 'musgos e líquenes', (-1.15, -.6, .1), 'Plantas muito baixas; não há árvores.')
    marca('rena', 'rena', ponto(rg, (0, -.26, .66)), 'Raspa a neve para comer líquenes.')
    marca('raposa', 'raposa-do-ártico', (.75, -1.12, .35), 'O pelo branco protege do frio e disfarça na neve.')


def faixa(pts, l, cor, z, **k):
    """Fita plana ao longo de uma linha (rios e estradas)."""
    q = liso(pts, 6); A, B = [], []
    for i, (x, y) in enumerate(q):
        a, b = q[max(i - 1, 0)], q[min(i + 1, len(q) - 1)]; dx, dy = b[0] - a[0], b[1] - a[1]; n = math.hypot(dx, dy) or 1; A.append((x - dy / n * l / 2, y + dx / n * l / 2)); B.append((x + dy / n * l / 2, y - dx / n * l / 2))
    forma(A + B[::-1], .03, cor, r=.006, z=z, **{**FOSCO, **k})


def igreja(x, y, z=0, s=1, rot=0):
    with grupo(x, y, z, (0, 0, rot), s):
        caixa(.3, 0, 0, .9, .6, .6, 'branco')
        with grupo(.3, .36, .58, (90, 0, 0)): forma([(-.46, 0), (.46, 0), (0, .36)], .72, '#C9554A', r=.02)
        with grupo(.3, 0, 0, (0, 0, 0)): caixa(0, -.31, 0, .2, .03, .34, 'madeirae', r=.01)
        caixa(-.37, 0, 0, .42, .42, 1.3, 'branco'); cone(-.37, 0, 1.3, .36, .55, '#C9554A', n=4, rot=(0, 0, 45), bis=.02)
        caixa(-.37, 0, 1.78, .05, .05, .34, 'tinta', r=.008); caixa(-.37, 0, 1.96, .2, .05, .05, 'tinta', r=.008)
        caixa(-.37, -.22, .9, .14, .03, .22, 'azulc', r=.01)


def vaca(x, y, s=.4, rot=0):
    with grupo(x, y, 0, (0, 0, rot), s):
        g, c = animal(0, 0, 0, 1, 0, '#F7F7F7', perna=.35, corpo=(.45, .28, .3), pescoco=.22, ang=30, cab=.2, focinho='#FFB7C5')
        with em(g):
            for a, b, r in ((-.2, .62, .15), (.14, .45, .12), (0, .76, .12)): esfera(a, -.22, b, r, '#2B2B2B', esc=(1, .45, 1))


@figura('paisagens', 'Três paisagens lado a lado: natural, rural e urbana.', fundo='#CFE3FF', elev=42, azim=0, margem=.05, tam=(1040, 900), chao=-.42)
def _():
    X = 3.6; N, C, U = (-1.9, -1.45), (1.9, -1.45), (0, 1.85)  # ilhas em triângulo: a cidade atrás, para os prédios não taparem nada
    with grupo(N[0] + X, N[1]):
        # natural: serra, rio e floresta, sem casas
        disco('#5DBA50', -X, 1.7, False)
        for x, y, r, h in ((-.6, .75, .75, 1.55), (.3, .95, .65, 1.25), (1.0, .45, .55, .95)): cone(-X + x, y, 0, r, h, '#8A7460', bis=.05, **FOSCO); cone(-X + x, y, h * .62, r * .4, h * .39, 'branco', bis=.02)
        faixa([(-X - .1, .55), (-X + .35, .05), (-X - .05, -.45), (-X + .4, -.95), (-X + .25, -1.62)], .42, '#2C9FDB', .005, rug=.2)
        for x, y, h in ((-1.3, .1, .8), (-.95, -.2, .9), (-1.3, -.55, .75), (-.75, -.65, .85), (-1.0, -1.0, .65), (-.45, -1.15, .6), (-.6, .1, .65), (.95, -.3, .75), (1.3, -.65, .55), (.85, -.95, .6)): arvore(-X + x, y, h, 0, 'pinheiro')
    with grupo(C[0], C[1]):
        # rural: campos em parcelas, aldeia, trator e gado
        disco('#8ED35F', 0, 1.7, False)
        for x, y, l, p, c, r in ((-.72, -.35, .8, .72, '#E8C14A', '#C99A2E'), (.12, -.35, .8, .72, '#9C6B44', '#3F9E4D'), (-.3, -1.12, 1.2, .6, '#B5DE55', '#5DAA3A'), (.95, -.55, .66, 1.05, '#D9B45A', '#F5E08A')):
            caixa(x, y, 0, l, p, .05, c, r=.015, **FOSCO)
            for i in range(int(l / .17)): caixa(x - l / 2 + .11 + i * .17, y, .045, .055, p * .9, .035, r, r=.012, **FOSCO)
        igreja(-.15, .75, 0, .75)
        for x, y, c, t in ((-1.05, .5, 'creme', 'coral'), (-.75, .95, 'branco', 'madeirae'), (.7, .9, 'creme', 'coral'), (1.05, .4, 'branco', '#C9554A'), (.45, .3, 'creme', 'madeirae')): casa(x, y, 0, .36, c, t, chamine=False)
        arvore(-1.4, .1, .5); arvore(1.35, -.05, .5); arvore(.15, 1.4, .5)
        with grupo(.1, -.4, .08, (0, 0, -12), .8):
            caixa(0, 0, .1, .5, .25, .17, '#E5322D'); caixa(-.12, 0, .26, .22, .25, .23, '#BFE6FF', r=.03); caixa(-.12, 0, .48, .27, .29, .04, '#E5322D', r=.01)
            for x, r in ((-.16, .15), (.19, .09)):
                for d in (-.16, .16): cilindro(x, d + .03, r, r, .06, 'preto', rot=(90, 0, 0)); cilindro(x, d - .035 if d < 0 else d + .035, r, r * .45, .01, 'amarelo', rot=(90, 0, 0))
        vaca(.95, -.55, .34, -20); vaca(-.35, -1.12, .3, 160)
    with grupo(U[0] - X, U[1]):
        # urbana: prédios, ruas, rio com ponte e carros
        disco('#AEB9C9', X, 1.7, False)
        for x, y, l, h, c in ((-1.0, .5, .5, 1.45, '#FF5D5D'), (-.42, .9, .55, 2.0, '#3D7BFF'), (.2, .85, .55, 2.5, '#FF9F1C'), (.82, .72, .55, 1.6, '#8A5CF6'), (1.25, .15, .42, 1.15, '#12B5B0'), (-.35, .2, .5, .85, '#FFCB3C')):
            caixa(X + x, y, 0, l, .44, h, c, r=.04)
            for i in range(int((h - .1) / .32)):
                for d in (-.12, .12): caixa(X + x + d * l / .55, y - .225, .14 + i * .32, .12, .02, .17, '#FFF4C2', r=.008, emis=.35)
        faixa([(X - 1.62, -.72), (X, -.8), (X + 1.62, -.72)], .46, '#2C9FDB', .005, rug=.2)
        faixa([(X - 1.55, -.18), (X, -.2), (X + 1.55, -.18)], .34, '#3A4252', .008)
        faixa([(X + .35, -.2), (X + .35, -1.4)], .36, '#3A4252', .01)
        for i in range(7): caixa(X - 1.2 + i * .4, -.19, .04, .18, .035, .006, 'branco', r=.002)
        caixa(X + .35, -.77, .04, .44, .72, .1, '#9AA3AE', r=.02)
        for d in (-.2, .2):
            caixa(X + .35 + d, -.77, .14, .05, .72, .12, 'branco', r=.012)
        caixa(X + .35, -.77, .135, .3, .72, .008, '#3A4252', r=.002)
        for x, y, c in ((-.8, -.18, 'coral'), (.75, -.2, 'amarelo'), (.35, -.72, 'branco')):
            with grupo(X + x, y, .14 if y < -.5 else .04, (0, 0, 90 if y < -.5 else 0), .75): caixa(0, 0, .06, .55, .26, .17, c, r=.06); caixa(0, 0, .22, .3, .24, .14, c, r=.06); caixa(0, -.125, .25, .22, .01, .08, '#BFE6FF', r=.003); [cilindro(d, -.1, .06, .08, .06, 'preto', rot=(90, 0, 0)) for d in (-.17, .17)]
        for x, y in ((-1.1, -1.15), (-.55, -1.3), (1.05, -1.15), (-1.3, -.45)): arvore(X + x, y, .4)
    em_ = lambda o, x, y, z: (o[0] + x, o[1] + y, z)
    parte('natural', 'paisagem natural', em_(N, -.6, .75, 1.55), 'Só ou quase só elementos da natureza.')
    parte('rural', 'paisagem rural', em_(C, -.52, .68, 1.0), 'Campos cultivados, animais e poucas casas.')
    parte('urbana', 'paisagem urbana', em_(U, .2, .63, 2.5), 'Muitos prédios, ruas e trânsito.')
    parte('rio', 'rio', em_(N, .36, -1.0, .06), 'Curso de água natural.')
    parte('floresta', 'floresta', em_(N, -1.0, -.45, .65), 'Muitas árvores juntas.')
    parte('campos', 'campos cultivados', em_(C, -.95, -.25, .12), 'Terrenos divididos em parcelas, onde se produzem alimentos.')
    parte('predios', 'prédios', em_(U, -1.0, .28, 1.05), 'Edifícios altos, com muitas casas ou escritórios.')
    parte('estrada', 'estrada', em_(U, -.5, -.19, .07), 'Via por onde circulam os carros.')


def cumeeira(x, y, s, rot, cor):
    with grupo(x, y, 0, (0, 0, rot), s): tubo([(0, -.44, 1.29), (0, .44, 1.29)], .045, mistura(cor, 'preto', .35), suave=False)


def aldeia():
    caixa(0, 0, -.18, 5.2, 5.2, .18, '#7CCB5A', r=.05, **FOSCO)
    faixa([(-2.6, -.55), (-1.0, -.35), (.4, -.55), (2.6, -.3)], .5, '#6B7488', .0)
    faixa([(-.2, -.45), (-.35, .5), (-.1, 1.4), (-.3, 2.6)], .38, '#6B7488', .002)
    faixa([(1.05, 2.6), (1.35, 1.3), (1.0, .2), (1.45, -1.0), (1.2, -2.6)], .34, '#2C9FDB', .012, rug=.2)
    caixa(1.3, -.43, .02, .66, .62, .09, '#B7B0A2', r=.02)
    for d in (-.28, .28): caixa(1.3, -.43 + d, .11, .66, .07, .14, '#D8D2C4', r=.015)
    igreja(-1.15, .55, 0, 1.0); tubo([(-1.21, .55, .94), (-.49, .55, .94)], .035, '#8E3A33', suave=False)
    for x, y, s, r, c, t in ((-1.75, -1.25, .62, 8, 'creme', 'coral'), (-.7, -1.4, .6, -6, 'branco', '#C9554A'), (.45, -1.45, .58, 4, 'creme', '#B5452F'), (.5, .4, .6, 90, 'branco', 'coral'), (.4, 1.6, .6, 84, 'creme', '#C9554A'), (-1.2, 1.75, .62, -8, 'branco', 'coral'), (2.1, .55, .58, 90, 'creme', '#B5452F'), (2.05, -1.35, .55, 12, 'branco', 'coral')): casa(x, y, 0, s, c, t, rot=r); cumeeira(x, y, s, r, t)
    for x, y, h in ((-2.25, 1.9, .75), (-2.2, .0, .65), (-2.0, -2.1, .6), (-.05, -2.2, .55), (2.2, 1.7, .75), (1.9, 2.2, .6), (.35, 2.3, .55), (2.25, -.8, .5), (.75, -.95, .45), (-2.2, 1.0, .55)): arvore(x, y, h)


@objeto('aldeia-horizontal', 'aldeia', 'village', 'village', elev=1, azim=0)
def _(): aldeia()


@objeto('aldeia-obliqua', 'aldeia', 'village', 'village', elev=35, azim=-18)
def _(): aldeia()


@objeto('aldeia-vertical', 'aldeia', 'village', 'village', elev=89.9, azim=0)
def _(): aldeia()


# ---------- tempo e orientação ----------
def mostrador(x, z, r, cor, aro, ang):
    with grupo(x, -.95, z, (90, 0, 0)):
        cilindro(0, 0, -.14, r, .26, aro, bis=.05, metal=.5, rug=.3); cilindro(0, 0, .1, r * .82, .04, cor, bis=.01)
        for i in range(9): a = math.radians(215 - i * 31.25); tubo([(r * .64 * math.cos(a), r * .64 * math.sin(a), .145), (r * .76 * math.cos(a), r * .76 * math.sin(a), .145)], .018, 'tinta', suave=False)
        a = math.radians(ang); tubo([(0, 0, .18), (r * .66 * math.cos(a), r * .66 * math.sin(a), .18)], .032, 'coral', suave=False); cilindro(0, 0, .14, .06, .07, 'tinta')


@figura('estacao-meteo', 'Uma estação meteorológica com seis instrumentos.', fundo='#BFE0FF', elev=13, azim=0, margem=.08, tam=(1040, 840))
def _():
    caixa(0, -.15, -.25, 5.6, 2.7, .25, '#7CCB5A', r=.1, **FOSCO)
    poste = lambda x, h: cilindro(x, .55, 0, .075, h, 'cinza', metal=.6, rug=.35)
    # anemómetro
    poste(-1.9, 2.55); esfera(-1.9, .55, 2.6, .13, 'cinzae')
    for i in range(3):
        with grupo(-1.9, .55, 2.6, (0, 0, i * 120 + 20)): tubo([(0, 0, 0), (.62, 0, 0)], .035, 'cinzae'); cortado([(0, -.2), (.13, -.17), (.19, -.07), (.2, 0)], '#FF5D5D', x=.72, ang=360, rot=(90, 0, 0), suave=True)
    # cata-vento
    poste(1.9, 2.55)
    with grupo(1.9, .55, 2.6, (0, 0, -8)):
        tubo([(-.75, 0, 0), (.7, 0, 0)], .045, 'tinta'); cone(.66, 0, 0, .17, .34, 'coral', rot=(0, 90, 0)); forma([(-.45, 0), (-.9, .34), (-.68, 0), (-.9, -.34)], .06, 'coral', r=.012, rot=(90, 0, 0)); esfera(0, 0, 0, .1, 'amarelo')
    for d in (0, 90, 180, 270):
        a = math.radians(d + 20); tubo([(1.9, .55, 2.15), (1.9 + .4 * math.cos(a), .55 + .4 * math.sin(a), 2.15)], .025, 'cinzae'); esfera(1.9 + .42 * math.cos(a), .55 + .42 * math.sin(a), 2.15, .06, 'amarelo')
    # termómetro
    caixa(0, .55, 0, .14, .1, 1.3, 'madeirae'); caixa(0, .52, 1.1, .8, .12, 2.0, 'creme', r=.12)
    tubo([(0, .42, 1.45), (0, .42, 2.9)], .11, 'gelo', suave=False, alfa=.3, rug=.05); tubo([(0, .34, 1.45), (0, .34, 2.35)], .065, '#E5322D', suave=False); esfera(0, .38, 1.4, .19, '#E5322D')
    for i in range(9): caixa(.22, .45, 1.65 + i * .15, .16 if i % 2 == 0 else .1, .02, .028, 'tinta', r=.004)
    # pluviómetro
    with grupo(-1.9, -.85, 0):
        cilindro(0, 0, 0, .34, .12, 'cinzae'); cilindro(0, 0, .12, .27, .42, '#2C9FDB', bis=.01, rug=.1)
        torno([(.3, .1), (.3, 1.02), (.45, 1.25), (.42, 1.26), (.27, 1.04)], cor=mat('gelo', alfa=.22, rug=.04, coat=0, sss=0), suave=False); toro(0, 0, 1.25, .44, .03, 'cinza', metal=.6, rug=.3)
        for i in range(6): caixa(.04, -.31, .24 + i * .14, .18 if i % 2 == 0 else .11, .015, .025, 'tinta', r=.004)
        for x, z in ((-.12, 1.45), (.14, 1.66), (-.02, 1.88)): esfera(x, 0, z, .07, '#2C9FDB'); cone(x, 0, z + .03, .062, .13, '#2C9FDB', bis=.008)
    # barómetro e higrómetro
    caixa(0, -.9, 0, .7, .4, .18, 'madeirae'); mostrador(0, .78, .62, 'creme', '#C9962E', 70)
    caixa(1.9, -.9, 0, .7, .4, .18, 'cinzae'); caixa(1.9, -.86, .14, 1.15, .28, 1.35, '#12B5B0', r=.14); mostrador(1.9, .66, .44, 'branco', 'cinza', 140)
    esfera(1.9, -1.04, 1.24, .11, '#1479D0', esc=(1, .5, 1)); cone(1.9, -1.04, 1.3, .095, .18, '#1479D0', bis=.012)
    parte('anemometro', 'anemómetro', (-1.9, .4, 2.6), 'Mede a velocidade do vento, em km/h.')
    parte('termometro', 'termómetro', (0, .2, 2.0), 'Mede a temperatura, em °C.')
    parte('catavento', 'cata-vento', (1.45, .5, 2.6), 'Indica o rumo, ou seja, de onde sopra o vento.')
    parte('pluviometro', 'pluviómetro', (-1.9, -1.2, .75), 'Mede a precipitação, em milímetros.')
    parte('barometro', 'barómetro', (0, -1.18, .5), 'Mede a pressão atmosférica, em hPa.')
    parte('higrometro', 'higrómetro', (1.9, -1.18, .5), 'Mede a humidade relativa do ar, em %.')


@figura('fatores-clima', 'Do mar à montanha e ao interior: altitude, proximidade do mar e relevo.', fundo='#BFE0FF', elev=26, azim=0, margem=.05)
def _():
    L, P = 8.6, 2.8
    def f(x, y):
        if x < -2.6 + .12 * math.sin(y * 3): return -.3
        m = 2.5 * max(0, 1 - math.hypot((x + .1) / 1.9, (y - .25) / 2.3)) ** 1.0
        return .1 + .08 * suave(-2.6, -2.2, x) + m * (1 + .12 * ruido(x * 2.2, y * 2.2)) + .06 * ruido(x, y)
    def c(x, y, h):
        if x < -2.6 + .12 * math.sin(y * 3): return '#1E8FD6'
        if x < -2.3: return '#F2D58C'
        if h > 1.75 + .12 * ruido(x * 5, y * 5): return '#FFFFFF'
        if h > 1.15: return mistura('#8A6A52', '#A98C6E', ruido(x * 3, y * 3) + .5)
        if x > 2.0: return mistura('#D9C35A', '#C4B44A', ruido(x * 2, y * 2) + .5)
        return mistura('#4FAE4A', '#86CF5A', ruido(x * 2, y * 2) + .5)
    relevo(f, c, L, P, n=220)
    mar(1.75, P, x=-3.43)
    for x, y in ((-1.65, -.5), (-1.45, .15), (-1.2, -.85), (-1.75, .55), (-1.0, -.35)): arvore(x, y, .4, f(x, y) - .05)
    for x, y in ((-2.1, -.55), (-2.05, .25)): casa(x, y, f(x, y) - .02, .3, rot=-10)
    for x, y in ((2.6, -.4), (3.35, .15)): casa(x, y, f(x, y) - .02, .34, 'creme', 'madeirae')
    for x, y in ((3.0, .7), (3.85, -.6)): arvore(x, y, .42, .14, cor='#8C9A3A')
    nuvem(-1.5, .1, 2.2, .8, '#C8D4E6')
    for i in range(8): x = -1.85 + i * .11; z = 1.85 - (i % 2) * .2; tubo([(x, -.1, z), (x - .05, -.1, z - .15)], .028, '#1E7FE0', suave=False)
    esfera(2.7, .8, 2.6, .34, 'amarelo', emis=1.2)
    parte('altitude', 'altitude', (-.1, .05, f(-.1, .05) + .03), 'Ao subir, a temperatura desce: há neve no cimo.')
    parte('mar', 'proximidade do mar', (-2.45, -.95, .22), 'Junto ao mar, as temperaturas são mais suaves.')
    parte('relevo', 'relevo (vertente virada ao mar)', (-1.25, -.2, f(-1.25, -.2) + .12), 'A vertente virada ao mar recebe mais chuva.')
    parte('interior', 'interior', (2.9, -.95, f(2.9, -.95) + .03), 'Longe do mar: verões quentes, invernos frios e menos chuva.')


@figura('bairro', 'Um bairro visto de cima, com a escola ao centro e o norte para cima.', fundo='#FFE9C7', elev=56, azim=0, margem=.04, tam=(1040, 900))
def _():
    D = 2.15
    caixa(0, 0, -.3, 6.75, 6.75, .26, '#7D889C', r=.08, **FOSCO)
    for i in (-1, 0, 1):
        for j in (-1, 0, 1): caixa(i * D, j * D, -.06, 1.84, 1.84, .07, '#BFE08A' if (i, j) in ((1, -1), (0, 0)) else '#E9E2D0', r=.05, **FOSCO)
    for k in (-D / 2, D / 2):
        for t in range(-10, 11):
            caixa(t * .31, k, -.04, .15, .035, .006, 'branco', r=.002); caixa(k, t * .31, -.04, .035, .15, .006, 'branco', r=.002)
    def janelas(y, xs, zs, c='azulc'):
        for x in xs:
            for z in zs: caixa(x, y, z, .2, .04, .22, c, r=.015)
    # escola: amarela com telhado, relógio e bandeira
    with grupo(0, 0, 0):
        caixa(0, .15, 0, 1.5, .75, .7, '#FFCB3C'); caixa(0, .15, .7, 1.6, .85, .14, '#E5622D'); caixa(0, .05, 0, .55, .75, 1.05, '#FFD96B')
        with grupo(0, .43, 1.02, (90, 0, 0)): forma([(-.36, 0), (.36, 0), (0, .36)], .76, '#E5622D', r=.03)
        cilindro(0, -.33, .82, .16, .05, 'branco', rot=(90, 0, 0)); tubo([(0, -.39, .82), (0, -.39, .93)], .018, 'tinta'); tubo([(0, -.39, .82), (.08, -.39, .82)], .018, 'tinta')
        caixa(0, -.34, 0, .26, .04, .42, 'madeirae'); janelas(-.24, (-.54, .54), (.24,))
        cilindro(-.72, -.6, 0, .025, 1.2, 'cinza'); caixa(-.52, -.6, .95, .36, .03, .24, '#23B26D', r=.01)
    # N biblioteca: roxa com um livro aberto em cima
    with grupo(0, D, 0): caixa(0, 0, 0, 1.45, .95, .6, '#8A5CF6'); janelas(-.49, (-.45, 0, .45), (.18,), 'creme'); livro(0, -.05, .66, .66, 'coral', rot=(20, 0, 0))
    # NE piscina
    with grupo(D, D, 0):
        caixa(0, 0, 0, 1.55, 1.3, .14, 'branco'); caixa(0, 0, .03, 1.3, 1.05, .13, '#19B6F0', r=.02, rug=.1, emis=.15)
        for y in (-.18, .18): tubo([(-.6, y, .19), (.6, y, .19)], .028, 'coral')
        toro(.3, -.33, .22, .14, .055, '#FF9F1C')
    # E estação: carris e comboio
    with grupo(D, 0, 0):
        caixa(0, .42, 0, 1.3, .55, .55, '#C9694A'); caixa(0, .42, .55, 1.4, .65, .1, '#5B6B82'); janelas(.13, (-.4, 0, .4), (.15,), 'creme')
        for t in range(9): caixa(-.8 + t * .2, -.42, 0, .08, .55, .04, 'madeirae', r=.01)
        for y in (-.58, -.26): tubo([(-.86, y, .07), (.86, y, .07)], .025, 'cinzae', suave=False)
        caixa(.2, -.42, .14, .85, .34, .34, '#E5322D', r=.08); caixa(-.45, -.42, .14, .38, .34, .46, '#1479D0', r=.08); cilindro(.45, -.42, .45, .08, .22, 'preto'); janelas(-.6, (.05, .35), (.22,), 'gelo')
        for x in (-.45, -.1, .25, .5): cilindro(x, -.56, .14, .09, .05, 'preto', rot=(90, 0, 0))
    # SE parque
    with grupo(D, -D, 0):
        esfera(.05, -.05, .0, 1, '#2C9FDB', esc=(.38, .28, .05), rug=.15)
        for x, y, c in ((-.55, .5, '#23B26D'), (.45, .55, '#4CAF50'), (-.6, -.4, '#2E9B57'), (.62, -.3, '#23B26D'), (0, .6, '#66BB3A')): arvore(x, y, .72, 0, cor=c)
        caixa(.1, -.6, .12, .55, .18, .06, 'madeira'); caixa(.1, -.5, .16, .55, .06, .2, 'madeira')
    # S mercado: bancas com toldos às riscas
    with grupo(0, -D, 0):
        for x, y, c in ((-.43, .3, '#E5322D'), (.43, .3, '#23B26D'), (-.43, -.45, '#3D7BFF'), (.43, -.45, '#FF9F1C')):
            caixa(x, y, 0, .66, .36, .24, 'madeira')
            for i in range(4): esfera(x - .22 + i * .15, y - .08, .3, .075, ('coral', 'amarelo', 'verde', 'laranja')[i])
            for d in (-.3, .3): cilindro(x + d, y + .15, 0, .025, .62, 'cinzae')
            for i in range(5): caixa(x - .28 + i * .14, y, .62, .142, .5, .07, c if i % 2 == 0 else 'branco', r=.015, rot=(12, 0, 0))
    # SW igreja: torre com cruz
    with grupo(-D, -D, 0):
        caixa(.25, .05, 0, .9, .8, .7, 'branco')
        with grupo(.25, .5, .68, (90, 0, 0)): forma([(-.5, 0), (.5, 0), (0, .45)], .9, '#C9554A', r=.03)
        caixa(-.45, -.15, 0, .48, .48, 1.5, 'branco'); cone(-.45, -.15, 1.5, .38, .55, '#C9554A', n=4, rot=(0, 0, 45))
        caixa(-.45, -.15, 1.98, .06, .06, .36, 'tinta', r=.01); caixa(-.45, -.15, 2.17, .24, .06, .06, 'tinta', r=.01)
        esfera(-.45, -.4, 1.15, .11, 'azulc', esc=(1, .3, 1.3)); caixa(.3, -.36, 0, .24, .04, .42, 'madeirae'); cilindro(.3, -.36, .42, .12, .04, 'madeirae', rot=(90, 0, 0))
    # W castelo
    with grupo(-D, 0, 0):
        pd = '#B7B0A2'
        caixa(0, .45, 0, 1.1, .2, .55, pd); caixa(0, -.45, 0, 1.1, .2, .55, pd); caixa(-.55, 0, 0, .2, .9, .55, pd); caixa(.55, 0, 0, .2, .9, .55, pd)
        for x in (-.58, .58):
            for y in (-.48, .48):
                cilindro(x, y, 0, .24, .95, pd)
                for i in range(6): a = i * math.pi / 3; caixa(x + .18 * math.cos(a), y + .18 * math.sin(a), .93, .11, .11, .16, pd, r=.015)
        for x in (-.3, 0, .3):
            for y in (-.45, .45): caixa(x, y, .55, .14, .2, .14, pd, r=.015)
        caixa(0, -.56, 0, .32, .04, .4, 'madeirae'); cilindro(0, 0, 0, .06, 1.35, 'madeirae'); forma([(0, 0), (.42, .13), (0, .26)], .04, 'coral', r=.012, x=.03, y=0, z=1.08, rot=(90, 0, 0))
    # NW hospital: branco com cruz vermelha no telhado
    with grupo(-D, D, 0):
        caixa(0, 0, 0, 1.45, 1.1, .75, 'branco'); janelas(-.57, (-.48, -.2, .2, .48), (.36,)); caixa(0, -.57, 0, .3, .04, .28, 'azul')
        caixa(0, 0, .75, .72, .25, .08, '#E5322D', r=.03); caixa(0, 0, .755, .25, .72, .08, '#E5322D', r=.03)
    for ch, n, i, j, z, dy, d in (('escola', 'escola', 0, 0, 1.0, -.35, 'Fica no centro do bairro.'), ('biblioteca', 'biblioteca', 0, 1, .8, -.15, 'Lugar onde se leem e requisitam livros.'), ('piscina', 'piscina', 1, 1, .2, 0, 'Lugar onde se pode nadar.'), ('estacao', 'estação', 1, 0, .5, -.45, 'É onde param os comboios.'), ('parque', 'parque', 1, -1, .2, -.05, 'Jardim com árvores, lago e banco.'), ('mercado', 'mercado', 0, -1, .7, .3, 'Bancas onde se vendem alimentos.'), ('igreja', 'igreja', -1, -1, .95, -.4, 'Edifício com uma torre alta.'), ('castelo', 'castelo', -1, 0, .7, -.5, 'Fortaleza antiga com torres e muralhas.'), ('hospital', 'hospital', -1, 1, .86, 0, 'Lugar onde se tratam os doentes.')):
        parte(ch, n, (i * D - (.43 if ch == 'mercado' else .45 if ch == 'igreja' else 0), j * D + dy, z), d)


@figura('rosa-ventos', 'Rosa dos ventos com os pontos cardeais e colaterais, com o norte para cima.', fundo='#E6DBFF', elev=68, azim=0, margem=.08, tam=(900, 860))
def _():
    cilindro(0, 0, -.2, 2.3, .2, '#17324D', bis=.05, n=128, rug=.5); cilindro(0, 0, 0, 2.18, .03, '#FFF1D6', bis=.008, n=128, **FOSCO)
    toro(0, 0, .05, 1.35, .035, '#C9962E', metal=.6, rug=.3)
    for i in range(32): a = math.radians(i * 11.25); esfera(2.02 * math.cos(a), 2.02 * math.sin(a), .04, .035, '#C9962E')
    def ponta(ang, r, w, c1, c2, z, alt):
        with grupo(0, 0, z, (0, 0, ang - 90)):
            for s, c in ((-1, c1), (1, c2)):
                def f(bm, s=s):
                    O, T, W, A = (0, 0, alt), (0, r, .02), (s * w, w, .02), (0, 0, 0)
                    v = [bm.verts.new(p) for p in (O, T, W, A, (0, r, 0), (s * w, w, 0))]
                    for q in ((0, 1, 2), (3, 5, 4), (1, 4, 5, 2), (0, 2, 5, 3), (0, 3, 4, 1)): bm.faces.new([v[i] for i in q])
                    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
                o = _obj_(_bm_(f), mat(c, rug=.35, coat=.4, sss=0), (0, 0, 0)); o.data.polygons.foreach_set('use_smooth', [False] * len(o.data.polygons))
    for a in (45, 135, 225, 315): ponta(a, 1.55, .25, '#3D7BFF', '#1E3A8A', .04, .16)
    for a in (0, 90, 180, 270): ponta(a, 2.05, .38, '#FFB02E', '#C46A0E', .07, .3)
    ponta(90, 2.07, .39, '#FF5D5D', '#B3261E', .075, .31)
    esfera(0, 0, .38, .17, '#C9962E', metal=.7, rug=.25)
    for ch, n, a, d in (('n', 'norte', 90, 'Ponto cardeal para onde aponta a bússola.'), ('ne', 'nordeste', 45, 'Colateral entre o norte e o este.'), ('e', 'este', 0, 'Lado onde o Sol nasce.'), ('se', 'sudeste', 315, 'Colateral entre o sul e o este.'), ('s', 'sul', 270, 'Ponto cardeal oposto ao norte.'), ('so', 'sudoeste', 225, 'Colateral entre o sul e o oeste.'), ('o', 'oeste', 180, 'Lado onde o Sol se põe.'), ('no', 'noroeste', 135, 'Colateral entre o norte e o oeste.')):
        r = 1.6 if a % 90 == 0 else 1.22; parte(ch, n, (r * math.cos(math.radians(a)), r * math.sin(math.radians(a)), .2), d)


@figura('bussola-mapa', 'Uma bússola pousada num mapa, com a agulha a apontar para o norte.', fundo='#BFE9E6', elev=52, azim=0, margem=.07, tam=(900, 800))
def _():
    with grupo(0, 0, 0, (0, 0, -7)):
        caixa(0, 0, -.1, 5.0, 4.0, .1, '#F6E8C3', r=.02, **FOSCO)
        def mancha(pts, c, z=0): forma(pts, .012, c, r=.003, z=z, suave=True, **FOSCO)
        mancha([(-2.3, .4), (-1.4, .9), (-.9, 1.75), (-2.0, 1.8)], '#9CCF6A'); mancha([(1.0, -1.8), (2.3, -1.7), (2.35, -.2), (1.6, -.7)], '#9CCF6A'); mancha([(1.2, .9), (2.0, 1.1), (2.1, 1.75), (1.3, 1.6)], '#7FC8EE')
        tubo([(2.0, 1.1, .02), (1.7, .2, .02), (2.1, -.6, .02), (1.7, -1.3, .02), (1.9, -2.0, .02)], .05, '#2C9FDB')
        q = [(-2.4, -1.4), (-1.6, -1.1), (-1.5, -.2), (-2.0, .1), (-1.7, .9)]
        for a, b in zip(catmull([(x, y, .03) for x, y in q], 6)[::2], catmull([(x, y, .03) for x, y in q], 6)[1::2]): tubo([tuple(a), tuple(b)], .035, '#C9443A', suave=False)
        for x, y in ((-1.8, 1.45), (-1.45, 1.35), (1.85, -1.4)): cone(x, y, 0, .16, .34, '#2E8B47')
        for x in (-2.5 / 3, 2.5 / 3): caixa(x, 0, 0, .012, 4.0, .004, '#D8C595', r=.001)
    with grupo(-.1, 0, .0):
        cilindro(0, 0, 0, 1.42, .34, '#C9962E', bis=.08, n=128, metal=.65, rug=.28); cilindro(0, 0, .3, 1.22, .06, '#FFFFFF', bis=.01, n=128, **FOSCO)
        toro(0, 0, .36, 1.29, .07, '#E0B04A', metal=.65, rug=.25); toro(0, 1.62, .15, .2, .055, '#C9962E', metal=.65, rug=.28); cilindro(0, 1.38, .06, .14, .2, '#C9962E', metal=.65, rug=.3)
        for i in range(24):
            a = math.radians(i * 15); r0 = .92 if i % 6 == 0 else 1.04; tubo([(r0 * math.cos(a), r0 * math.sin(a), .37), (1.14 * math.cos(a), 1.14 * math.sin(a), .37)], .03 if i % 6 == 0 else .014, 'tinta', suave=False)
        forma([(-.11, .66), (.11, .66), (0, .9)], .02, '#E5322D', r=.004, z=.37)
        forma([(-.19, 0), (0, .66), (.19, 0)], .07, '#E5322D', r=.012, z=.46); forma([(-.19, 0), (.19, 0), (0, -.66)], .07, '#8D99AE', r=.012, z=.46)
        cilindro(0, 0, .46, .1, .14, '#C9962E', metal=.7, rug=.25)
    parte('norte', 'norte', (-.1, .82, .42), 'A ponta vermelha da agulha aponta sempre para o norte.')
    parte('agulha', 'agulha', (-.1, -.34, .55), 'Íman fininho que roda livremente.')
    parte('mostrador', 'mostrador', (.78, -.45, .4), 'Círculo com as marcas dos pontos cardeais e colaterais.')
    parte('mapa', 'mapa', (-1.85, -.65, .05), 'Desenho de um lugar visto de cima.')
