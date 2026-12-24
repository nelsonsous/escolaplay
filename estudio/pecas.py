# Peças maiores usadas nas capas: balança, relógio, globo, vulcão, frascos, templo, animais…
import json, os
from brinquedos import *
from personagens import bicho, av_raposa, av_coelho, av_gato, av_tartaruga, av_pinguim, av_robo

VID = dict(alfa=.1, rug=.04, coat=0, sss=0, ior=1.45)  # vidro fino: deixa ver a cor do que está dentro


def mab(x, y, z, nx, ny, nz, s, cor, **k):
    o = caixa(x - (nx - 1) * s / 2, y - (ny - 1) * s / 2, z, s * .97, s * .97, s * .97, cor, r=s * .13, **k); o.modifiers['b'].segments = 2
    for n, d in ((nx, (s, 0, 0)), (ny, (0, s, 0)), (nz, (0, 0, s))):
        if n > 1: a = o.modifiers.new('a', 'ARRAY'); a.count = n; a.use_relative_offset = False; a.use_constant_offset = True; a.constant_offset_displace = d
    return o


def placa(x, y, z, t, cor='branco', ct='tinta', l=None, a=.42, tam=.3, rot=(0, 0, 0), poste=False, prof=.1):
    l = l or max(.5, len(t) * tam * .58 + .25)
    with grupo(x, y, z, rot):
        if poste: caixa(0, .03, 0, .09, .09, .55, 'madeirae', r=.03)
        caixa(0, 0, .5 if poste else 0, l, prof, a, cor, r=.07); texto(t, tam, ct, 0, -prof / 2 - .012, (.5 if poste else 0) + a / 2 - tam * .3, prof=.05, r=.008)


def maca(x, y, z, s=1, cor='coral', trinca=False):
    with grupo(x, y, z, esc=s):
        torno([(0, .06), (.14, 0), (.32, .1), (.42, .36), (.37, .6), (.2, .7), (.06, .63), (0, .58)], cor=cor); tubo([(0, 0, .58), (.02, 0, .74), (.06, 0, .82)], .025, 'madeirae')
        with grupo(.05, 0, .74, (0, -24, 0)): esfera(.13, 0, .02, .13, 'verde', esc=(1, .55, .25))
        if trinca: esfera(.44, -.12, .4, .2, 'creme', rug=.8, coat=0)


def bolacha(x, y, z, r=.2, rot=(0, 0, 0)):
    with grupo(x, y, z, rot):
        cilindro(0, 0, 0, r, .08, '#D9A25F', bis=.035, rug=.8, coat=0)
        for i in range(6): a = i * 2.4; esfera(math.cos(a) * r * .55 * (i % 3 + 1) / 2.6, math.sin(a) * r * .55 * (i % 3 + 1) / 2.6, .08, .032, '#5B3218', esc=(1, 1, .7))


def prato(x, y, z, r=.55, cor='branco'): return torno([(0, 0), (r * .55, 0), (r * .62, .03), (r, .1), (r * .98, .125), (r * .6, .06), (0, .05)], x, y, z, cor)


def cupcake(x, y, z=0, s=1, cor='rosac', forma_c='azul'):
    with grupo(x, y, z, esc=s):
        cilindro(0, 0, 0, .17, .22, forma_c, r2=.23, bis=.015, n=20)
        torno([(.23, 0), (.26, .05), (.2, .12), (.2, .16), (.15, .22), (.13, .26), (.06, .33), (0, .36)], z=.2, cor=cor); esfera(0, 0, .58, .06, 'coral')


def fatia(ang0, ang1, r=1, z=0, desl=0, queijo='amarelo', pepperoni=True, x=0, y=0):
    m = math.radians((ang0 + ang1) / 2); dx, dy = math.cos(m) * desl, math.sin(m) * desl; n = 10; A = [math.radians(ang0 + 1.2 + (ang1 - ang0 - 2.4) * i / n) for i in range(n + 1)]
    with grupo(x + dx, y + dy, z):
        forma([(.02 * math.cos(m), .02 * math.sin(m))] + [(r * .93 * math.cos(a), r * .93 * math.sin(a)) for a in A], .1, '#E8A24A', r=.02); forma([(.06 * math.cos(m), .06 * math.sin(m))] + [(r * .88 * math.cos(a), r * .88 * math.sin(a)) for a in A], .05, queijo, r=.02, z=.08)
        tubo([(r * .93 * math.cos(a), r * .93 * math.sin(a), .1) for a in A], .085, '#D98B3A', rug=.7)
        if pepperoni:
            for q, w in ((.62, .22), (.66, -.24), (.34, 0)): cilindro(r * q * math.cos(m + w), r * q * math.sin(m + w), .125, r * .1, .03, 'coral', bis=.012)
            for q, w in ((.8, .02), (.5, .1)): esfera(r * q * math.cos(m + w), r * q * math.sin(m + w), .14, r * .04, 'verde', esc=(1.4, .8, .5))


def relogio(x, y, z, s=1, h=10, m=10, cor='coral', campainhas=True, rot=(0, 0, 0), numeros=True):
    with grupo(x, y, z, rot, s):
        c = .92 if campainhas else .7
        with grupo(0, 0, c, (90, 0, 0)):
            cilindro(0, 0, -.25, .78, .5, cor, bis=.12, n=96); cilindro(0, 0, .2, .66, .07, 'branco', bis=.02, n=96); toro(0, 0, .25, .69, .06, cor)
            for i in range(12):
                a = math.radians(90 - i * 30)
                if i % 3 or not numeros: esfera(.55 * math.cos(a), .55 * math.sin(a), .275, .028, 'cinzae')
                else: texto(str(i or 12), .24, 'tinta', .5 * math.cos(a), .5 * math.sin(a) - .08, .27, rot=(0, 0, 0), prof=.03, r=.004)
            for ang, l, e, cc in ((90 - (h % 12 + m / 60) * 30, .3, .05, 'tinta'), (90 - m * 6, .46, .035, 'azul')): a = math.radians(ang); tubo([(0, 0, .31), (l * math.cos(a), l * math.sin(a), .31)], e, cc, suave=False)
            cilindro(0, 0, .28, .06, .07, 'amarelo', bis=.02)
        if campainhas:
            for d in (1, -1):
                with grupo(d * .42, 0, 1.6, (0, d * 28, 0)): torno([(.27, 0), (.26, .08), (.17, .2), (0, .25)], cor='amarelo', metal=.6, rug=.25, sss=0); esfera(0, 0, .27, .05, cor)
                tubo([(d * .4, 0, .35), (d * .55, 0, .06)], .07, cor)
            tubo([(-.16, 0, 1.78), (0, 0, 1.95), (.16, 0, 1.78)], .035, 'cinza')


def balanca(x=0, y=0, z=0, s=1, inc=0, esq=None, dir=None, cor='azul'):
    with grupo(x, y, z, esc=s):
        torno([(0, 0), (.62, 0), (.6, .08), (.2, .2), (.09, .34), (.07, 1.7), (.1, 1.8), (0, 1.86)], cor=cor); esfera(0, 0, 1.9, .13, 'amarelo', metal=.4, rug=.3, sss=0); L = 1.35; a = math.radians(inc)
        tubo([(-L * math.cos(a), 0, 1.78 + L * math.sin(a)), (0, 0, 1.82), (L * math.cos(a), 0, 1.78 - L * math.sin(a))], .065, 'amarelo', metal=.4, rug=.3, sss=0)
        for d, f in ((-1, esq), (1, dir)):
            px, pz = d * L * math.cos(a), 1.78 - d * L * math.sin(a); b = pz - 1.02
            for q in (90, 210, 330): w = math.radians(q); tubo([(px, 0, pz), (px + .52 * math.cos(w), .52 * math.sin(w), b + .1)], .012, 'cinzae', suave=False)
            torno([(0, 0), (.35, 0), (.6, .1), (.6, .13), (.34, .05), (0, .05)], px, 0, b, 'branco')
            if f:
                with grupo(px, 0, b + .05): f()


def globo(x, y, z, r=1, terra='#6CC551', mar='#3BA9F0', rot=(0, 0, 0), sub=6, rel=.03, liso=False, gelo=True):
    global _T
    try: _T
    except NameError:
        from PIL import Image, ImageDraw
        P = json.load(open(os.environ['TERRA'])); im = Image.new('L', (1440, 720), 0); d = ImageDraw.Draw(im)
        for p in P: d.polygon([((a + 180) * 4, (90 - b) * 4) for a, b in p[0]], fill=255)
        _T = im
    q = _T.load(); T, M, G = rgb(terra), rgb(mar), rgb('#F4FAFF')
    def f(bm):
        bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r); lay = bm.loops.layers.color.new('Cor'); K = {}
        for v in bm.verts:
            c = v.co.normalized(); la, lo = math.degrees(math.asin(max(-1, min(1, c.z)))), math.degrees(math.atan2(c.y, c.x)); t = q[int((lo + 180) * 4) % 1440, min(719, int((90 - la) * 4))] / 255
            v.co = c * r * (1 + rel * t); K[v] = (*(G if gelo and (la > 76 or la < -66) and t else mistura(M, T, t)), 1)
        for fc in bm.faces:
            for lp in fc.loops: lp[lay] = K[lp.vert]
    return _obj_(_bm_(f), mat('branco', vc=True, rug=.45, coat=.3, sss=0), (x, y, z), rot)


from brinquedos import _obj as _obj_, _bm as _bm_


def rocha(x, y, z, r=.5, cor='cinza', sem=1, esc=(1, 1, .8), cor2=None, ang=.35, **k):
    m = mat('branco', vc=True, sss=0, **{'rug': .75, 'coat': .05, **k})
    def f(bm):
        bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1); lay = bm.loops.layers.color.new('Cor')
        for v in bm.verts: n = ruido(v.co.x * 1.1 + sem * 7, v.co.y * 1.1, v.co.z * 1.1, 3); v.co *= r * (1 + ang * n); v.co.x *= esc[0]; v.co.y *= esc[1]; v.co.z *= esc[2]
        for fc in bm.faces:
            for lp in fc.loops: t = ruido(lp.vert.co.x * 9 / r * .5 + sem, lp.vert.co.y * 9 / r * .5, lp.vert.co.z * 9 / r * .5, 2); lp[lay] = (*mistura(cor, cor2 or mistura(cor, 'preto', .25), max(0, min(1, t * 1.6 + .4))), 1)
    return _obj_(_bm_(f), m, (x, y, z), esc=1)


def frasco(x, y, z, s=1, cor='azul', nivel=.6, tipo='erlen', bolhas=False, rolha=False):
    """Frasco de vidro com líquido (erlen, copo, tubo, balao)."""
    P = {'erlen': [(0, 0), (.42, 0), (.46, .05), (.44, .12), (.17, .82), (.15, .9), (.15, 1.12), (.19, 1.16)], 'copo': [(0, 0), (.33, 0), (.37, .04), (.37, .9), (.41, .95)], 'tubo': [(0, 0), (.09, .02), (.13, .1), (.13, .95), (.16, .98)], 'balao': [(0, 0), (.22, .02), (.42, .2), (.46, .42), (.38, .64), (.17, .82), (.13, .9), (.13, 1.2), (.17, 1.24)]}[tipo]
    alt = P[-1][1] * nivel; L = [(max(a - .035, 0), b + (.03 if i == 0 else 0)) for i, (a, b) in enumerate(P) if b < alt]
    for (a, b), (c, d) in zip(P, P[1:]):
        if b < alt <= d: L.append((a + (c - a) * (alt - b) / (d - b) - .035, alt))
    with grupo(x, y, z, esc=s):
        torno(P, cor=mat('gelo', **VID), suave=False); torno(L + [(0, alt)], cor=cor, suave=False, rug=.15, coat=.8, sss=.1)
        if bolhas:
            for i in range(7): esfera(math.sin(i * 2.1) * .1, math.cos(i * 1.7) * .1, alt + .05 + i * .1, .035 + .015 * (i % 3), 'branco', transm=.4, rug=.1)
        if rolha: cilindro(0, 0, P[-1][1] - .08, P[-1][0] * .8, .22, 'madeira', bis=.03)


def coluna(x, y, z, a=1.4, r=.11, cor='creme', capitel='dorica'):
    with grupo(x, y, z):
        pts = []; n = 16
        for i in range(n * 4): t = i / (n * 4) * 2 * math.pi; rr = r * (1 - .07 * abs(math.sin(t * n / 2))); pts.append((rr * math.cos(t), rr * math.sin(t)))
        forma(pts, a, cor, r=.004); cilindro(0, 0, -.001, r * 1.3, .06, cor, bis=.02)
        if capitel == 'dorica': cilindro(0, 0, a - .02, r * 1.05, .08, cor, r2=r * 1.45, bis=.015); caixa(0, 0, a + .05, r * 3.1, r * 3.1, .07, cor, r=.015)
        else:
            torno([(r, 0), (r * 1.15, .08), (r * 1.6, .22), (r * 1.7, .24)], z=a, cor=cor)
            for i in range(8): w = i * math.pi / 4; esfera(r * 1.35 * math.cos(w), r * 1.35 * math.sin(w), a + .12, .05, cor, esc=(.7, .7, 1.5))
            caixa(0, 0, a + .22, r * 3.4, r * 3.4, .07, cor, r=.015)


def templo(x, y, z, s=1, nx=6, ny=4, cor='creme', telhado=True, tcor='#E9D2A2'):
    with grupo(x, y, z, esc=s):
        L, P = (nx - 1) * .42, (ny - 1) * .42
        for i in range(3): caixa(0, 0, i * .1, L + .85 - i * .14, P + .85 - i * .14, .11, cor, r=.02)
        for i in range(nx):
            for j in range(ny):
                if i in (0, nx - 1) or j in (0, ny - 1): coluna(-L / 2 + i * .42, -P / 2 + j * .42, .3, 1.15, .1, cor)
        if telhado:
            caixa(0, 0, .3, L - .55, P - .5, 1.15, mistura(cor, 'ocre', .15), r=.02); caixa(0, 0, 1.57, L + .5, P + .5, .2, cor, r=.02); caixa(0, 0, 1.76, L + .62, P + .62, .06, cor, r=.015)
            with grupo(0, (P + .6) / 2, 1.82, (90, 0, 0)): forma([(-L / 2 - .3, 0), (L / 2 + .3, 0), (0, .52)], P + .6, tcor, r=.02)


def dado(x, y, z, s=.7, cor='branco', cp='tinta', rot=(0, 0, 0), faces=(5, 3, 6)):
    G = {1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (1, 1), (-1, 1), (1, -1)], 5: [(-1, -1), (1, 1), (-1, 1), (1, -1), (0, 0)], 6: [(-1, -1), (-1, 0), (-1, 1), (1, -1), (1, 0), (1, 1)]}
    with grupo(x, y, z + s / 2, rot):
        caixa(0, 0, -s / 2, s, s, s, cor, r=s * .16)
        for (n, f) in zip(faces, ('t', 'f', 'd')):
            for a, b in G[n]:
                a, b, h = a * s * .25, b * s * .25, s * .497; p = dict(t=(a, b, h), f=(a, -h, b), d=(h, a, b))[f]; esfera(*p, s * .085, cp, esc=dict(t=(1, 1, .25), f=(1, .25, 1), d=(.25, 1, 1))[f], n=20)


def balao_fala(x, y, z, l, a, cor, lado=-1, prof=.3):
    with grupo(x, y, z): caixa(0, 0, 0, l, prof, a, cor, r=.14); forma([(0, .12), (lado * .34, .12), (lado * .3, -.28)][::-1 if lado > 0 else 1], prof * .8, cor, r=.03, x=lado * l * .16, y=prof * .4, z=0, rot=(90, 0, 0))


def lampada(x, y, z, s=1, luz=1.4):
    with grupo(x, y, z, esc=s):
        torno([(.17, 0), (.2, .12), (.36, .4), (.42, .66), (.33, .95), (.15, 1.08), (0, 1.1)], z=.3, cor='amareloc', emis=luz * .5, rug=.2); cilindro(0, 0, .08, .17, .26, 'cinza', metal=.8, rug=.3, sss=0, bis=.03)
        for i in range(3): toro(0, 0, .13 + i * .075, .17, .022, 'cinzae')
        esfera(0, 0, .06, .1, 'cinzae', esc=(1, 1, .6))


def engrenagem(x, y, z, R=.5, n=10, cor='laranja', a=.2, rot=(90, 0, 0), giro=0):
    p = []
    for i in range(n):
        for k, f in ((0, .82), (.22, .82), (.3, 1), (.7, 1), (.78, .82)): t = 2 * math.pi * (i + k) / n + giro; p.append((R * f * math.cos(t), R * f * math.sin(t)))
    return forma(p, a, cor, r=.025, x=x, y=y, z=z, rot=rot, furos=[[(R * .28 * math.cos(-t * math.pi / 12), R * .28 * math.sin(-t * math.pi / 12)) for t in range(24)]])


def nota(x, y, z, l, p, cor='branco', rot=(0, 0, 0), linhas=5, cl='azulc', margem='coral'):
    with grupo(x, y, z, rot):
        caixa(0, 0, 0, l, p, .1, cor, r=.04)
        for i in range(linhas): caixa(.05, p / 2 - (i + 1) * p / (linhas + 1), .1, l * .74, .035, .012, cl, r=.004)
        if margem: caixa(-l * .37, 0, .1, .02, p * .92, .012, margem, r=.004)


def fita(pts, cor, l=.3, r=.03): return tubo(pts, r, cor)
def bola(x, y, z, r=.4):
    esfera(x, y, z + r, r, 'branco'); G = (1 + 5 ** .5) / 2
    for v in [(0, s * 1, t * G) for s in (1, -1) for t in (1, -1)] + [(s * 1, t * G, 0) for s in (1, -1) for t in (1, -1)] + [(s * G, 0, t * 1) for s in (1, -1) for t in (1, -1)]:
        d = Vector(v).normalized(); o = cilindro(0, 0, 0, r * .3, .04, 'tinta', bis=.012, n=5); o.location = (x + d.x * r * .945, y + d.y * r * .945, z + r + d.z * r * .945); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()


def vulcao(x, y, z, s=1, lava=True, fumo=True, cor='#7A5548'):
    with grupo(x, y, z, esc=s):
        def f(bm):
            N, P = 96, 26; V = []
            for i in range(N):
                a = 2 * math.pi * i / N; l = []
                for j in range(P + 1):
                    t = j / P; r = 1.55 * (1 - t) ** 1.55 + .3 * t + .02; h = 1.7 * t; n = ruido(math.cos(a) * 1.6, math.sin(a) * 1.6, h * 1.4, 4); r *= 1 + .16 * n * (1 - t * .6); l.append(bm.verts.new((r * math.cos(a), r * math.sin(a), h)))
                V.append(l)
            for i in range(N):
                for j in range(P): bm.faces.new((V[i][j], V[(i + 1) % N][j], V[(i + 1) % N][j + 1], V[i][j + 1]))
        _obj_(_bm_(f), mat(grad=('#5DB35A', '#5A4038', '#8A6250'), rug=.85, coat=0, sss=0), (0, 0, 0)); cilindro(0, 0, 1.6, .28, .06, 'lava', emis=4)
        if lava:
            for a, l in ((-100, 1), (-62, .72), (-140, .6), (-20, .5)):
                w = math.radians(a); q = [(1.55 * (1 - t) ** 1.55 + .33 * t + .03, 1.7 * t) for t in (1, .86, .7, .5, .3, .12)][:max(3, int(6 * l + .5))]; tubo([(r * math.cos(w + .09 * math.sin(i * 2)), r * math.sin(w + .09 * math.sin(i * 2)), h) for i, (r, h) in enumerate(q)], .085, 'lava', emis=2.6, raios=[1, .8, 1, .7, 1.2])
            for i in range(9): a = i * 2.399; esfera(math.cos(a) * (.14 + i * .045), math.sin(a) * (.14 + i * .045), 1.9 + .55 * math.sin(i * 1.3) ** 2, .075 - .004 * i, 'laranja', emis=3)
        if fumo:
            for i, (a, b, r) in enumerate(((0, 2.3, .26), (.2, 2.62, .34), (-.16, 2.85, .4), (.3, 3.05, .44), (-.02, 3.3, .5), (-.45, 3.2, .36), (.62, 3.35, .34))): esfera(a, .1, b, r, mistura('cinzae', 'branco', .25 + i * .07), rug=.95, coat=0)
