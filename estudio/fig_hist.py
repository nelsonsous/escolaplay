# Figuras de História do 7.º ano: Grécia, Roma, romanização e cristianismo.
from figuras import *
from figuras import _obj_, _bm_

MARMORE, PEDRA, TELHA, BRONZE = '#FFF3DC', '#D9C29C', '#D9694A', '#8F6526'
BARRO, VERNIZ = '#E0813A', '#201A18'


def pedra(x, y, z, l, p, a, cor=PEDRA, r=.02, **k):
    return caixa(x, y, z, l, p, a, cor, r=r, **{'rug': .85, 'coat': 0, 'sss': 0, **k})


def parede(a, b, h, esp=.1, cor=MARMORE, z=0):
    dx, dy = b[0] - a[0], b[1] - a[1]
    return pedra((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z, math.hypot(dx, dy) + esp, esp, h, cor, rot=(0, 0, math.degrees(math.atan2(dy, dx))))


def fuste(x, y, z, h, r, cor=MARMORE, afina=.16, n=16):
    def f(bm):
        M = n * 6; V = []
        for j in range(9):
            t = j / 8; rr = r * (1 - afina * t ** 1.6)
            V.append([bm.verts.new((rr * (1 - .1 * abs(math.sin(a * n / 2))) * math.cos(a), rr * (1 - .1 * abs(math.sin(a * n / 2))) * math.sin(a), h * t)) for a in (2 * math.pi * i / M for i in range(M))])
        for j in range(8):
            for i in range(M): bm.faces.new((V[j][i], V[j][(i + 1) % M], V[j + 1][(i + 1) % M], V[j + 1][i]))
        bm.faces.new(V[-1]); bm.faces.new(V[0][::-1])
    o = _obj_(_bm_(f), mat(cor, rug=.6, coat=.05), (x, y, z))
    for p in o.data.polygons: p.use_smooth = False
    return o


def col(x, y, z, h, r, ordem='dorica', cor=MARMORE, sombra=None):
    """Coluna inteira de altura h (com capitel); a base está em z."""
    s = sombra or cor
    with grupo(x, y, z):
        base = 0
        if ordem != 'dorica':
            pedra(0, 0, 0, r * 2.9, r * 2.9, r * .35, cor); toro(0, 0, r * .55, r * 1.12, r * .24, cor); toro(0, 0, r * .95, r * 1.0, r * .16, cor); base = r * 1.05
        cap = r * dict(dorica=1.15, jonica=1.35, corintia=2.6)[ordem]; topo = h - cap
        fuste(0, 0, base, topo - base, r, cor, n=16 if ordem == 'dorica' else 20)
        if ordem == 'dorica':
            torno([(0, 0), (r * .86, 0), (r * .9, r * .12), (r * 1.45, r * .6), (r * 1.45, r * .68), (0, r * .68)], z=topo, cor=cor, suave=False)
            pedra(0, 0, topo + r * .66, r * 3.1, r * 3.1, r * .49, cor)
        elif ordem == 'jonica':
            cilindro(0, 0, topo, r * .92, r * .4, cor, bis=.01); pedra(0, 0, topo + r * .35, r * 2.5, r * 2.1, r * .72, cor, r=r * .15)
            for d in (1, -1):
                cx, cz = d * r * 1.38, topo + r * .45
                cilindro(cx, r * 1.05, cz, r * .66, r * 2.1, cor, rot=(90, 0, 0), bis=r * .12)
                tubo([(cx + d * (r * .58 * (1 - t / 17)) * math.cos(1.6 - t * .72), -r * 1.1, cz + r * .58 * (1 - t / 17) * math.sin(1.6 - t * .72)) for t in range(15)], r * .085, s)
                esfera(cx, -r * 1.1, cz, r * .13, s)
            pedra(0, 0, topo + r * 1.05, r * 3.3, r * 2.5, r * .3, cor)
        else:
            torno([(0, 0), (r * .92, 0), (r * .95, r * 1.2), (r * 1.15, r * 1.9), (r * 1.6, r * 2.25), (0, r * 2.25)], z=topo, cor=cor)
            toro(0, 0, topo, r * .9, r * .12, s)
            for n, (z0, a, rr, g) in enumerate(((0, r * 1.15, .98, 0), (r * .1, r * 1.85, .9, 22.5))):
                for i in range(8):
                    an = math.radians(i * 45 + g)
                    with grupo(rr * r * math.cos(an), rr * r * math.sin(an), topo + z0, (0, 0, math.degrees(an) - 90)):
                        q = [(0, 0), (.28, .05), (.46, .2), (.3, .28), (.55, .45), (.32, .52), (.42, .72), (.16, .78), (0, .98)]
                        with grupo(0, 0, 0, (90 - (8 if n else 16), 0, 0)): forma([(u * r * 1.05, v * a) for u, v in q] + [(-u * r * 1.05, v * a) for u, v in q[-2:0:-1]], r * .2, s, r=r * .07, z=-r * .1)
                        esfera(0, r * .34, a * .96, r * .17, s, esc=(1.5, 1, .9))
            for d in (1, -1):
                for e in (1, -1):
                    cx, cy = d * r * 1.38, e * r * 1.38
                    tubo([(cx - d * r * .55, cy - e * r * .55, topo + r * 1.5), (cx, cy, topo + r * 2.1), (cx + d * r * .15, cy + e * r * .15, topo + r * 1.9), (cx - d * r * .05, cy - e * r * .05, topo + r * 1.7)], r * .11, s)
            pedra(0, 0, topo + r * 2.2, r * 3.4, r * 3.4, r * .4, cor)


def frontao(x, y, z, l, a, p, cor=MARMORE, fundo='#E7C58C'):
    with grupo(x, y, z):
        with grupo(0, p / 2, 0, (90, 0, 0)): forma([(-l / 2, 0), (l / 2, 0), (0, a)], p, fundo, r=.015)
        for d in (1, -1): caixa(d * l / 4, -p / 2, a / 2 - .02, math.hypot(l / 2, a) + .06, .1, .09, cor, r=.02, rot=(0, math.degrees(math.atan2(a, l / 2)) * d, 0))
        caixa(0, -p / 2, -.02, l + .1, .12, .08, cor, r=.02)


def fachada(x, y, z, s=1, nx=6, ny=8, cor=MARMORE, ordem='dorica', telhado='#C9774F'):
    """Templo rodeado de colunas: nx na frente, ny de lado."""
    with grupo(x, y, z, esc=s):
        d = .38; L, P = (nx - 1) * d, (ny - 1) * d
        for i in range(3): pedra(0, 0, i * .08, L + .8 - i * .16, P + .8 - i * .16, .09, cor)
        for i in range(nx):
            for j in range(ny):
                if i in (0, nx - 1) or j in (0, ny - 1): col(-L / 2 + i * d, -P / 2 + j * d, .25, 1.05, .085, ordem, cor)
        pedra(0, .05, .25, L - .5, P - .6, 1.05, mistura(cor, 'ocre', .25))
        pedra(0, 0, 1.3, L + .34, P + .34, .24, cor)
        with grupo(0, 0, 1.54):
            frontao(0, -(P + .42) / 2 + .1, 0, L + .42, .46, .2, cor)
            for q in (1, -1): caixa(q * (L + .42) / 4, .1, .21, math.hypot((L + .42) / 2, .46) + .04, P + .2, .07, telhado, r=.02, rot=(0, math.degrees(math.atan2(.46, (L + .42) / 2)) * q, 0))


def gente(x, y, z=0, s=.4, cor='azul', pele='pele2', cabelo='madeirae', longo=False, rot=0):
    boneco(x, y, z, s, cor, pele, cabelo, longo, rot)


def oliveira(x, y, z=0, s=.4):
    with grupo(x, y, z, esc=s):
        cilindro(0, 0, 0, .12, .42, 'madeirae', r2=.08)
        for a, b, c, r in ((0, 0, .68, .36), (.26, .05, .56, .24), (-.27, -.04, .58, .25)): esfera(a, b, c, r, '#7C9A5B', rug=.9, coat=0)


def casinha(x, y, z=0, s=.4, cor=MARMORE, rot=0, tcor=TELHA): casa(x, y, z, s, cor, tcor, rot, 'madeirae', False)


def anfora(x, y, z=0, s=1, cor='#C9713F', boca=None):
    with grupo(x, y, z, esc=s):
        torno([(0, 0), (.1, .01), (.09, .06), (.18, .2), (.33, .55), (.34, .78), (.27, .96), (.13, 1.06), (.1, 1.2), (.11, 1.34), (.17, 1.38), (.16, 1.43), (0, 1.43)], cor=cor, rug=.4)
        for d in (1, -1): tubo([(d * .11, 0, 1.33), (d * .3, 0, 1.31), (d * .35, 0, 1.12), (d * .28, 0, .9)], .038, boca or cor)


def barco(x, y, z=0, s=1, rot=0, vela='creme', listas=TELHA, cor='madeira'):
    with grupo(x, y, z, (0, 0, rot), s):
        P = [(-1.0, .55), (-.82, .22), (-.5, .02), (.55, .02), (.85, .2), (1.15, .3), (.9, .36), (-.72, .36), (-.86, .44), (-.92, .66)]
        with grupo(0, .3, 0, (90, 0, 0)): forma(P, .6, cor, r=.1)
        caixa(0, -.29, .2, 1.55, .05, .06, 'madeirae', r=.02); esfera(.74, -.31, .28, .06, 'branco'); esfera(.74, -.36, .28, .03, 'preto')
        cilindro(0, 0, .3, .035, 1.25, 'madeirae', bis=.01); cilindro(-.55, 0, 1.45, .028, 1.1, 'madeirae', rot=(0, 90, 0), bis=.008)
        for i in range(5): caixa(-.4 + i * .2, -.07, .72, .2, .03, .72, (vela, listas)[i % 2], r=.012)


def arco(P, a0, a1, cor, n=40, **k):
    """Perfil fechado (raio, altura) rodado de a0 a a1 graus, com os topos tapados."""
    def f(bm):
        V = [[bm.verts.new((r * math.cos(a), r * math.sin(a), h)) for r, h in P] for a in (math.radians(a0 + (a1 - a0) * i / n) for i in range(n + 1))]
        for i in range(n):
            for j in range(len(P)): bm.faces.new((V[i][j], V[i + 1][j], V[i + 1][(j + 1) % len(P)], V[i][(j + 1) % len(P)]))
        for i in (0, n): bm.faces.new([bm.verts.new(v.co) for v in V[i]])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = _obj_(_bm_(f), mat(cor, **{'rug': .85, 'coat': 0, 'sss': 0, **k}), (0, 0, 0))
    for p in o.data.polygons: p.use_smooth = False
    return o


def toalha(x, y, z, l, p, cor, a=.04): return pedra(x, y, z, l, p, a, cor, r=.012)


# ===================== Atenas =====================
@figura('polis', 'A pólis de Atenas vista de cima: acrópole, ágora, casas, muralhas, campos e o porto.', fundo='#CDE6FF', elev=50, margem=.05)
def _():
    pedra(.75, 0, -.45, 5.9, 4.6, .45, '#A87C55'); pedra(.75, 0, -.06, 5.9, 4.6, .07, '#A9CE74')
    pedra(-3.0, 0, -.45, 1.6, 4.6, .42, '#2EA8E6')
    for y in (-1.7, -.2, .6, 1.5): tubo([(-3.6 + i * .2, y + .05 * math.sin(i * 2), -.02) for i in range(5)], .022, '#BFE9FF')
    # muralhas à volta da cidade
    V = [(-1.45, -1.5), (.85, -1.6), (1.45, -.4), (1.3, 1.6), (-.3, 2.0), (-1.55, 1.3), (-1.55, -.45)]
    for i, (a, b) in enumerate(zip(V, V[1:] + V[:1])):
        if i != 5: parede(a, b, .27, .15, '#E4CFA6')
    for x, y in V: cilindro(x, y, 0, .15, .42, '#D2B583', bis=.03); cilindro(x, y, .41, .17, .06, TELHA, bis=.02)
    # acrópole
    with grupo(-.25, 1.15, 0, esc=.92):
        rocha(0, 0, .12, .78, '#C8AC82', 3, (1.2, .82, .62), '#A98D66', ang=.16); cilindro(0, 0, .46, .72, .13, '#DCC8A2', bis=.04, rug=.9, coat=0)
        fachada(0, 0, .58, .46, 5, 6)
    # ágora
    toalha(-.15, -.4, 0, 1.25, .9, '#F2D9A0')
    for i in range(6): col(-.72 + i * .2, .0, .04, .45, .035)
    pedra(-.22, .0, .48, 1.22, .24, .09, TELHA)
    for x, y, c in ((-.5, -.55, 'coral'), (.2, -.7, 'azul')):
        caixa(x, y, .04, .24, .16, .13, 'madeira', r=.02); forma([(-.17, 0), (.17, 0), (0, .13)], .22, c, r=.012, y=y + .11, x=x, z=.3, rot=(90, 0, 0))
        for d in (1, -1): cilindro(x + d * .13, y, .04, .012, .28, 'madeirae')
    for x, y, c in ((-.2, -.4, 'branco'), (.05, -.28, 'amarelo'), (-.38, -.27, 'azul'), (.33, -.45, 'verde')): gente(x, y, .04, .15, c)
    # casas
    for x, y, r in ((-1.15, -1.1, 0), (-.65, -1.17, 90), (-.1, -1.15, 0), (.45, -1.2, 90), (-1.15, -.55, 90), (-1.15, .0, 0), (.75, -.75, 0), (.8, -.2, 90), (1.0, .35, 0), (.85, .9, 90), (.55, .35, 90), (-1.15, .55, 90), (.35, 1.55, 0)):
        casinha(x, y, 0, .33, rot=r)
    # campos
    for i, (y, c) in enumerate(((-1.55, '#C79A5C'), (-.55, '#E9C65A'), (.45, '#C79A5C'), (1.45, '#E9C65A'))):
        x = 2.65; toalha(x, y, 0, 1.75, .9, c)
        if i % 2: [tubo([(x - .78, y - .32 + j * .16, .06), (x + .78, y - .32 + j * .16, .06)], .035, '#B9902F') for j in range(5)]
        else: [oliveira(x - .6 + a * .4, y - .2 + b * .4, .03, .27) for a in range(4) for b in range(2)]
    casinha(1.75, 1.95, 0, .3); casinha(1.8, -2.0, 0, .3, rot=90)
    # estrada e porto do Pireu
    tubo([(-.6, -.6, .0), (-1.55, .05, .0), (-2.05, -.35, .0)], .08, '#EAD9B5')
    for y in (-.55, -1.25): toalha(-2.55, y, -.04, .75, .2, 'madeira', .1)
    toalha(-2.12, -.9, -.03, .22, 1.1, '#D2B583', .12)
    barco(-2.95, -.9, -.08, .45); barco(-2.9, -1.8, -.08, .45, 15, listas='azul'); barco(-2.95, .25, -.08, .4, -10)
    casinha(-1.95, .15, 0, .27, rot=90); anfora(-2.15, -1.3, .0, .18); anfora(-2.0, -1.45, .0, .18)
    parte('acropole', 'acrópole', (-.25, .72, .95), 'Parte alta e fortificada, com os templos; refúgio nos ataques.')
    parte('agora', 'ágora', (-.55, -.55, .1), 'Praça de comércio, convívio e administração.')
    parte('habitacional', 'zona habitacional', (.85, -.72, .34), 'Casas e oficinas onde vivia a população.')
    parte('muralhas', 'muralhas', (.2, -1.57, .28), 'Protegiam a cidade dos inimigos.')
    parte('rural', 'zona rural', (2.65, -.55, .15), 'Campos e aldeias que abasteciam a cidade.')
    parte('porto', 'porto do Pireu', (-2.55, -.55, .1), 'Onde os navios carregavam e descarregavam mercadorias.')


@figura('acropole', 'A Acrópole de Atenas: Pártenon, Propileus, Erecteion e a estátua de Atena.', fundo='#BFE0FF', elev=30, margem=.08)
def _():
    pedra(0, 0, -1.45, 7.2, 5.2, .2, '#9CC86B')
    for x, y, r, sem, e in ((-1.6, .1, 1.55, 2, (1.1, 1.15, .72)), (.3, .25, 1.8, 5, (1.2, 1.05, .62)), (1.7, -.05, 1.45, 9, (1.0, 1.1, .72))): rocha(x, y, -.75, r, '#EBD9B8', sem, e, '#D3BA92', ang=.14)
    pedra(.05, .05, -.05, 5.5, 3.3, .2, '#E3D2AE', r=.09)
    fachada(1.45, .3, .15, .9, 6, 7)
    # Propileus, à entrada
    with grupo(-2.15, -.55, .15, (0, 0, -68)):
        pedra(0, .02, 0, 1.55, .8, .1)
        for x in (-.6, -.3, .3, .6): col(x, -.28, .1, .85, .07)
        for q in (1, -1): pedra(q * .62, .18, .1, .22, .5, .85, MARMORE)
        pedra(0, -.05, .95, 1.55, .75, .14); frontao(0, -.34, 1.09, 1.55, .3, .2)
    for i in range(7): pedra(-2.72 - i * .17, -.78 - i * .07, .02 - i * .17, .2, .95, .2, '#D9C29C', rot=(0, 0, 22))
    # Erecteion, com as cariátides
    with grupo(-.95, .8, .15, esc=1.35):
        pedra(0, 0, 0, 1.35, .8, .12); pedra(.08, .08, .12, 1.1, .62, .72, '#F1DDB6'); pedra(.08, .08, .84, 1.22, .74, .1); frontao(.08, -.23, .94, 1.22, .26, .2)
        for i in range(5): col(-.38 + i * .23, -.3, .12, .72, .05, 'jonica')
        pedra(-.62, -.33, .12, .5, .36, .26)
        for x in (-.78, -.62, -.46): torno([(0, 0), (.075, 0), (.05, .18), (.062, .27), (.03, .31), (0, .31)], x, -.44, .38, MARMORE); esfera(x, -.44, .74, .055, MARMORE)
        pedra(-.62, -.33, .78, .52, .4, .08)
    # estátua de Atena
    with grupo(-.08, -1.05, .15, (0, 0, -10), 1.25):
        pedra(0, 0, 0, .55, .55, .28, '#E9DCC0')
        torno([(0, 0), (.24, 0), (.2, .25), (.13, .62), (.17, .82), (.07, .95), (0, .96)], z=.28, cor=BRONZE, metal=.6, rug=.35)
        esfera(0, 0, 1.36, .12, BRONZE, metal=.6, rug=.35)
        esfera(0, .01, 1.44, .135, BRONZE, esc=(1, 1, .7), metal=.6, rug=.35); tubo([(0, .12, 1.45), (0, .02, 1.6), (0, -.12, 1.52)], .035, TELHA)
        cilindro(.31, 0, .28, .022, 1.55, BRONZE, metal=.6); cone(.31, 0, 1.82, .055, .16, BRONZE, metal=.6); tubo([(.12, 0, 1.1), (.3, -.02, 1.02)], .045, BRONZE, metal=.6)
        cilindro(-.26, -.06, .75, .21, .06, BRONZE, rot=(90, 0, 20), metal=.6)
    for x, y, c in ((-1.45, -.75, 'branco'), (-1.2, -.95, 'amarelo'), (.0, -1.2, 'coral')): gente(x, y, .15, .22, c)
    for x, y, s in ((-3.0, .9, .65), (-1.2, -2.0, .6), (2.9, -1.4, .7), (1.2, -2.2, .5), (3.1, .9, .55)): oliveira(x, y, -1.25, s)
    parte('partenon', 'Pártenon', (2.05, -.95, 1.15), 'O maior templo da Acrópole, dedicado à deusa Atena.')
    parte('propileus', 'Propileus', (-2.05, -.9, 1.2), 'Entrada monumental da Acrópole.')
    parte('erecteion', 'Erecteion', (-1.1, .25, 1.45), 'Templo com estátuas de mulheres a servir de colunas.')
    parte('atena', 'estátua de Atena', (-.08, -1.24, 1.65), 'Deusa protetora da cidade de Atenas.')
    parte('rocha', 'colina rochosa', (.3, -1.6, -.55), 'Ponto alto da cidade, fácil de defender.')


@figura('templo-grego', 'A fachada de um templo grego: frontão, friso, arquitrave, colunas e degraus.', fundo='#BFE0FF', elev=7, azim=0, margem=.09)
def _():
    azul, verm = '#3F6FB5', '#C0503A'
    for i in range(3): pedra(0, 0, i * .2, 6.3 - i * .36, 2.0 - i * .24, .2, mistura(MARMORE, 'ocre', .18 - i * .06), r=.02)
    X = [-2.45 + i * .98 for i in range(6)]
    pedra(0, .5, .6, 4.6, .3, 2.55, '#C99B68')
    pedra(0, .33, .6, .9, .06, 1.75, '#6E4A2E')
    for x in X: col(x, -.2, .6, 2.55, .22)
    pedra(0, -.02, 3.15, 5.55, .86, .34, MARMORE)
    pedra(0, -.02, 3.49, 5.6, .9, .07, mistura(MARMORE, 'ocre', .4))
    pedra(0, .02, 3.56, 5.5, .8, .46, '#E9C9A0')
    for i in range(11):
        x = -2.55 + i * .51
        if i % 2 == 0:
            pedra(x, -.4, 3.56, .3, .06, .46, azul)
            for d in (-.075, 0, .075): pedra(x + d, -.44, 3.59, .045, .05, .4, mistura(azul, 'branco', .35), r=.008)
        else:
            gente(x - .09, -.42, 3.6, .25, verm, 'pele2'); gente(x + .12, -.42, 3.6, .22, 'creme', 'pele3', rot=-25)
    pedra(0, -.05, 4.02, 5.85, 1.0, .14, MARMORE)
    frontao(0, -.28, 4.18, 5.85, 1.2, .5, MARMORE, '#7FA3D6')
    for x, s, c in ((0, .7, 'amareloc'), (-.55, .55, 'creme'), (.55, .55, 'coral'), (-1.05, .4, 'coral'), (1.05, .4, 'creme')): gente(x, -.56, 4.22, s, c)
    for q in (1, -1):
        esfera(q * 1.65, -.55, 4.34, .14, 'creme', esc=(2, .8, .8)); gente(q * 1.45, -.56, 4.22, .26, 'amarelo')
    esfera(0, -.1, 5.48, .13, 'ocre', esc=(1, 1, 1.4))
    parte('frontao', 'frontão', (-1.55, -.6, 4.55), 'Parte triangular no cimo da fachada, decorada com esculturas.')
    parte('friso', 'friso', (1.53, -.48, 3.8), 'Faixa decorada com relevos, por cima da arquitrave.')
    parte('arquitrave', 'arquitrave', (-1.0, -.47, 3.32), 'Grande viga de pedra apoiada nas colunas.')
    parte('capitel', 'capitel', (2.45, -.55, 3.07), 'Topo da coluna.')
    parte('fuste', 'fuste', (-2.45, -.43, 1.85), 'Corpo comprido da coluna.')
    parte('degraus', 'degraus', (1.5, -.95, .3), 'Base em escada sobre a qual assenta o templo.')


@figura('ordens-gregas', 'Três colunas gregas lado a lado: dórica, jónica e coríntia.', fundo='#A9C9EE', elev=9, azim=0, margem=.08)
def _():
    for x, o in ((-1.65, 'dorica'), (0, 'jonica'), (1.65, 'corintia')):
        pedra(x, 0, 0, 1.45, 1.2, .2, '#C9B48E'); col(x, 0, .2, 2.7 if o == 'dorica' else 2.95 if o == 'jonica' else 3.2, .38, o, MARMORE, '#D09A45')
    parte('dorica', 'ordem dórica', (-1.65, -.62, 2.7), 'Capitel simples e liso: a ordem mais sóbria.')
    parte('jonica', 'ordem jónica', (.53, -.5, 2.9), 'Capitel com duas volutas, como um rolo enrolado.')
    parte('corintia', 'ordem coríntia', (1.65, -.75, 2.9), 'Capitel decorado com folhas de acanto: a mais enfeitada.')


@figura('teatro-grego', 'Um teatro grego ao ar livre: bancadas em semicírculo, orquestra e cena.', fundo='#BFE0FF', elev=36, margem=.08)
def _():
    pedra(0, .35, -.3, 7.4, 6.2, .3, '#A9CE74')
    # bancadas em degraus, em meia-volta
    R0, d, h, N = 1.25, .3, .2, 7
    P = [(R0, 0)]
    for i in range(N): P += [(R0 + i * d, (i + 1) * h), (R0 + (i + 1) * d, (i + 1) * h)]
    P += [(R0 + N * d, 0)]
    for a0, a1 in ((-8, 52), (58, 122), (128, 188)):
        arco(P, a0, a1, '#EBDCB8')
    for a in (55, 125):
        for i in range(N * 2): pedra((R0 + i * d / 2 + .07) * math.cos(math.radians(a)), (R0 + i * d / 2 + .07) * math.sin(math.radians(a)), 0, .16, .2, (i + 1) * h / 2, '#C7B088', rot=(0, 0, a))
    random.seed(3)
    for i in (1, 3, 5):
        for j in range(9):
            a = math.radians(j * 20 + 10 + random.uniform(-4, 4))
            if abs(math.degrees(a) - 55) < 8 or abs(math.degrees(a) - 125) < 8: continue
            r = R0 + i * d + .15; gente(r * math.cos(a), r * math.sin(a), (i + 1) * h, .2, random.choice(('coral', 'azul', 'amarelo', 'branco', 'violeta')), random.choice(('pele1', 'pele2', 'pele3')), longo=random.random() < .4, rot=math.degrees(a) - 90)
    cilindro(0, 0, 0, 1.14, .05, '#E7C27E', bis=.02, rug=.9, coat=0); toro(0, 0, .05, 1.14, .035, '#B8935A'); cilindro(0, .1, .05, .13, .2, MARMORE)
    for x, y, c, m in ((-.55, -.15, 'coral', 'branco'), (.45, .15, 'violeta', 'amareloc'), (.15, -.5, 'azul', 'branco')):
        gente(x, y, .05, .42, c, rot=0); esfera(x, y - .125, .48, .11, m, esc=(1, .35, 1.15))
        for q in (1, -1): esfera(x + q * .038, y - .165, .505, .022, 'preto')
        esfera(x, y - .162, .44, .033, 'preto', esc=(1.3, .5, .8))
    # cena
    with grupo(0, -1.75, 0):
        pedra(0, .25, 0, 2.6, .35, .16, '#D2B583')
        pedra(0, -.15, 0, 3.0, .45, .72, '#F1DDB6')
        for x in (-.8, 0, .8): pedra(x, .09, 0, .28, .04, .46, '#6E4A2E')
        for x in (-1.3, -.42, .42, 1.3): col(x, .14, 0, .72, .06)
        pedra(0, -.1, .72, 3.2, .62, .1, TELHA)
        for x in (-.8, 0, .8): pedra(x, -.39, 0, .3, .04, .46, '#8A5A32')
        for x in (-1.35, -.4, .4, 1.35): col(x, -.45, 0, .72, .07)
    for x, y, s in ((-3.2, -1.6, .65), (3.2, -1.5, .7), (-3.2, 2.6, .7), (3.15, 2.5, .6), (0, 3.15, .6)): oliveira(x, y, 0, s)
    parte('bancadas', 'bancadas', (-2.2, 1.55, 1.25), 'Degraus em semicírculo onde se sentava o público.')
    parte('orquestra', 'orquestra', (-.8, .1, .08), 'Espaço circular onde o coro cantava e dançava.')
    parte('atores', 'atores', (.45, .0, .55), 'Só homens representavam, usando máscaras.')
    parte('cena', 'cena', (1.0, -1.9, .84), 'Construção atrás dos atores, que servia de cenário.')


@figura('casa-grega', 'Uma casa grega sem telhado, vista de cima: pátio, gineceu, androceu e cozinha.', fundo='#F6E3C5', elev=55, azim=0, margem=.08)
def _():
    pedra(0, 0, -.18, 6.2, 4.6, .18, '#B08660')
    h = .55
    for x, y, l, p, c in ((-2.0, 1.2, 2.0, 2.0, '#D9A66B'), (0, 1.2, 2.0, 2.0, '#CDB48C'), (2.0, 1.2, 2.0, 2.0, '#B8C7A0'), (-2.0, -1.0, 2.0, 2.4, '#C9907A'), (0, -1.0, 2.0, 2.4, '#EBD9AE'), (2.0, -1.0, 2.0, 2.4, '#9DB6CF')):
        toalha(x, y, 0, l, p, c, .02)
    W = [((-3, 2.2), (3, 2.2)), ((-3, -2.2), (-3, 2.2)), ((3, -2.2), (3, 2.2)), ((-3, -2.2), (-.45, -2.2)), ((.45, -2.2), (3, -2.2)),
         ((-1, 2.2), (-1, .2)), ((1, 2.2), (1, .2)), ((-3, .2), (-2.3, .2)), ((-1.6, .2), (-.4, .2)), ((.4, .2), (1.6, .2)), ((2.3, .2), (3, .2)),
         ((-1, .2), (-1, -.6)), ((-1, -1.35), (-1, -2.2)), ((1, .2), (1, -.6)), ((1, -1.35), (1, -2.2))]
    for i, (a, b) in enumerate(W): parede(a, b, (h if a[1] > -2.2 or b[1] > -2.2 else .3) - i * .003, .11)
    # gineceu: tear e mulheres
    with grupo(-2.3, 1.75, 0):
        for x in (-.42, .42): cilindro(x, 0, 0, .05, 1.15, 'madeirae')
        cilindro(-.5, 0, 1.08, .055, 1.0, 'madeirae', rot=(0, 90, 0))
        for i in range(11): cilindro(-.35 + i * .07, 0, .18, .014, .9, ('branco', 'coral')[i % 2], bis=.002); esfera(-.35 + i * .07, 0, .18, .035, 'terra')
        caixa(0, 0, .7, .78, .05, .38, 'coral', r=.01)
    gente(-2.15, 1.15, 0, .5, 'amarelo', longo=True, rot=180); gente(-1.45, .65, 0, .42, 'violeta', 'pele3', 'preto', True, -20)
    torno([(0, 0), (.14, 0), (.19, .2), (.16, .22), (0, .2)], -1.4, 1.3, .0, 'madeira')
    for a, b, c in ((-.06, 0, 'branco'), (.06, .03, 'coral'), (0, -.05, 'azul')): esfera(-1.4 + a, 1.3 + b, .22, .075, c)
    # quarto
    with grupo(0, 1.55, 0):
        caixa(0, 0, .14, 1.45, .75, .14, 'madeira', r=.03); caixa(0, 0, .26, 1.38, .68, .14, 'branco', r=.06); caixa(.2, 0, .3, .95, .72, .14, 'azul', r=.06); caixa(-.5, 0, .38, .3, .5, .1, 'amareloc', r=.05)
        for x in (-.64, .64):
            for y in (-.3, .3): cilindro(x, y, 0, .05, .16, 'madeirae')
    caixa(.6, .6, 0, .42, .32, .3, 'madeirae', r=.03)
    # cozinha: lareira e ânforas
    with grupo(1.65, 1.3, 0):
        for i in range(8): a = i * math.pi / 4; rocha(.28 * math.cos(a), .28 * math.sin(a), .07, .12, '#8C8371', i)
        for d, c in ((0, 'laranja'), (.1, 'amarelo'), (-.1, 'coral')): cone(d, 0, .05, .11, .34 - abs(d), c, emis=1.6)
        torno([(0, 0), (.16, .02), (.22, .14), (.19, .26), (.2, .28), (0, .28)], 0, 0, .34, '#3A3230')
    for x, y in ((2.35, 1.85), (2.65, 1.55), (2.65, 1.0)): anfora(x, y, 0, .6)
    # pátio
    cilindro(0, -.75, 0, .3, .26, '#AEB9C9', bis=.04); cilindro(0, -.75, .25, .23, .03, '#38BDE8'); oliveira(-.55, -.3, 0, .62)
    torno([(0, 0), (.1, 0), (.18, .2), (.13, .28), (0, .28)], .6, -.35, 0, '#C9713F')
    # androceu: leitos à volta, mesa e homens
    for x, y, r in ((1.55, -.3, 0), (2.55, -1.0, 90), (1.95, -1.82, 0)):
        with grupo(x, y, 0, (0, 0, r)):
            caixa(0, 0, .12, .85, .38, .14, 'madeira', r=.03); caixa(0, 0, .25, .8, .34, .1, 'coral', r=.04); caixa(-.3, 0, .33, .2, .3, .1, 'amarelo', r=.05)
            for a in (-.36, .36): cilindro(a, 0, 0, .04, .14, 'madeirae')
            gente(.08, 0, .28, .3, ('branco', 'creme')[r > 0], cabelo='preto')
    cilindro(1.75, -1.05, 0, .06, .22, 'madeirae'); cilindro(1.75, -1.05, .22, .28, .05, 'madeira'); anfora(1.7, -1.05, .27, .22)
    # entrada e banho
    pedra(0, -2.2, 0, .9, .28, .06, '#8C8371')
    with grupo(-2.3, -1.45, 0):
        torno([(0, .03), (.32, .05), (.42, .3), (.46, .34), (.4, .35), (.3, .12), (0, .1)], cor='#C9713F', esc=(1.5, .9, 1)); cilindro(0, 0, .2, .46, .03, '#7FD4F5', bis=0).scale = (1.3, .75, 1)
    anfora(-1.35, -.35, 0, .45)
    parte('patio', 'pátio', (.45, -1.15, .06), 'Espaço central, ao ar livre, que dava luz às divisões.')
    parte('gineceu', 'gineceu', (-2.3, 1.7, .9), 'Zona das mulheres, onde fiavam, teciam e cuidavam dos filhos.')
    parte('androceu', 'androceu', (1.75, -1.05, .55), 'Sala dos homens, onde recebiam convidados em banquetes.')
    parte('cozinha', 'cozinha', (2.0, 1.1, .1), 'Onde se preparavam os alimentos, junto à lareira.')
    parte('quarto', 'quarto', (0, 1.45, .42), 'Onde se dormia.')
    parte('banho', 'banho', (-2.3, -1.45, .4), 'Divisão com uma banheira para a higiene.')
    parte('entrada', 'entrada', (0, -2.2, .1), 'Porta que ligava a casa à rua.')


def membro(pts, r, cor, **k): return tubo(pts, r, cor, suave=False, **k)


def atleta(x, z=0, y=0, s=1, pele='pele2', cabelo='preto', tun='branco', anca=(0, .62), ombro=(0, 1.12), cabeca=(0, 1.4), pe1=(-.2, 0), j1=None, pe2=(.2, 0), j2=None, m1=(-.3, .75), c1=None, m2=(.3, .75), c2=None):
    """Boneco com pernas e braços, visto de lado: pontos (x, z) das articulações."""
    with grupo(x, y, z, esc=s):
        P = lambda p, d: (p[0], d, p[1]); meio = lambda a, b: ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        for d, pe, j in ((-.09, pe1, j1), (.09, pe2, j2)):
            membro([P(anca, d), P(j or meio(anca, pe), d), P(pe, d)], .075, pele); esfera(pe[0] + .03, d, pe[1], .085, pele, esc=(1.5, 1, .8))
        tubo([P(anca, 0), P(ombro, 0)], .17, pele, suave=False)
        tubo([P(anca, 0), P(((anca[0] * 2 + ombro[0]) / 3, (anca[1] * 2 + ombro[1]) / 3), 0)], .19, tun, suave=False)
        for d, m, c in ((-.21, m1, c1), (.21, m2, c2)):
            membro([P(ombro, d * .85), P(c or meio(ombro, m), d), P(m, d)], .062, pele); esfera(m[0], d, m[1], .08, pele)
        cx, cz = cabeca; esfera(cx, 0, cz, .23, pele); esfera(cx - .02, .04, cz + .07, .23, cabelo, esc=(1.02, 1, .85))
        for q in (.02, .14): esfera(cx + q, -.215, cz - .01, .028, 'preto')


def pessoa(x, y, z=0, s=1, tun='branco', pele='pele2', cabelo='madeirae', manto=None, mulher=False, rot=0, barba=None, bracos=True, maos=((-.34, -.1, .5), (.34, -.1, .5))):
    """Figura de túnica comprida, com braços."""
    with grupo(x, y, z, (0, 0, rot), s):
        torno([(0, 0), (.3, 0), (.33, .04), (.26, .4), (.19, .72), (.15, .86), (.07, .9), (0, .9)], cor=tun)
        esfera(0, 0, 1.12, .27, pele)
        torno([(.285, -.02), (.295, .1), (.22, .24), (.09, .31), (0, .315)], z=1.1, cor=cabelo, rot=(-14, 0, 0))
        if mulher:
            for d in (1, -1): esfera(d * .23, .07, .98, .11, cabelo, esc=(.8, 1, 1.9))
            esfera(0, .24, 1.2, .13, cabelo)
        for d in (1, -1):
            esfera(d * .09, -.245, 1.12, .032, 'preto', esc=(1, .6, 1.25))
        if barba: esfera(0, -.17, .96, .17, barba, esc=(1.1, .7, 1.05))
        else: tubo([(-.055, -.263, 1.02), (0, -.27, .995), (.055, -.263, 1.02)], .012, 'preto')
        if manto: tubo([(.19, -.05, .84), (.02, -.22, .62), (-.22, -.18, .4), (-.24, .06, .3)], .075, manto)
        if bracos:
            for d, m in zip((-1, 1), maos):
                tubo([(d * .16, 0, .8), ((d * .16 + m[0]) / 2 + d * .07, m[1] / 2, (.8 + m[2]) / 2 - .06), m], .062, tun); esfera(*m, .072, pele)


def saco(x, y, z=0, s=1, cor='#D8B77E'):
    with grupo(x, y, z, esc=s):
        torno([(0, 0), (.22, .01), (.3, .14), (.27, .34), (.12, .48), (.09, .53), (.16, .62), (0, .6)], cor=cor, rug=.9, coat=0); toro(0, 0, .5, .1, .025, 'madeirae')


@figura('assembleia', 'A Eclésia: um orador na tribuna fala aos cidadãos sentados na encosta, com a Acrópole ao fundo.', fundo='#BFE0FF', elev=23, margem=.04)
def _():
    pedra(0, .2, -.4, 7.2, 4.4, .4, '#A9CE74')
    for i in range(4): pedra(-1.0 - i * .72, -.3, 0, .76 + .001 * i, 2.8, .12 + i * .3, mistura('#D9C29C', 'branco', i * .1), r=.05)
    random.seed(8)
    for i in range(4):
        for j in range(4):
            x, y, z = -.95 - i * .72, -1.4 + j * .68 + (i % 2) * .22, .12 + i * .3
            c = random.choice(('branco', 'creme', 'azulc', 'coral', 'amarelo', 'verdec'))
            pessoa(x, y, z - .14, .58, c, random.choice(('pele1', 'pele2', 'pele3')), random.choice(('preto', 'madeirae', 'terra', 'cinza')), manto=mistura(c, 'preto', .2), rot=90 + random.uniform(-12, 8), barba=random.choice((None, 'madeirae', 'cinza')), maos=((-.2, -.3, .5), (.2, -.3, .5)) if (i + j) % 5 else ((-.2, -.3, .5), (.28, -.15, 1.55)))
    pedra(1.55, -.45, 0, 1.55, 1.3, .2, '#C7B088'); pedra(1.55, -.45, .2, 1.2, 1.0, .2, '#D9C29C'); pedra(1.55, -.45, .4, .92, .76, .2, '#E9DCC0')
    pessoa(1.55, -.45, .6, 1.25, 'branco', 'pele2', 'preto', manto='coral', rot=-62, barba='preto', maos=((-.52, -.12, 1.15), (.3, -.2, .55)))
    with grupo(.55, 1.95, 0, esc=1.12):
        rocha(0, 0, .35, 1.15, '#E6D3B0', 4, (1.45, .75, .68), '#CBB08A', ang=.16); cilindro(0, 0, .92, 1.2, .16, '#E3D2AE', bis=.05, rug=.9, coat=0).scale = (1, .55, 1)
        fachada(-.15, 0, 1.06, .62, 6, 5); col(1.0, -.1, 1.06, .6, .06)
    for x, y, s in ((3.05, -1.3, .65), (.1, 1.9, .6), (3.2, .5, .5)): oliveira(x, y, 0, s)
    parte('orador', 'orador', (1.55, -.82, 1.4), 'Cidadão que discursava para defender uma proposta.')
    parte('tribuna', 'tribuna', (1.55, -1.1, .15), 'Lugar elevado de onde se falava à assembleia.')
    parte('cidadaos', 'cidadãos', (-1.67, -1.3, .9), 'Na Eclésia votavam as leis, a paz e a guerra.')
    parte('acropole', 'Acrópole', (.4, 1.3, 1.75), 'Parte alta de Atenas, com os templos.')


@figura('sociedade-ateniense', 'Os grupos da sociedade ateniense: cidadãos, mulheres e filhos, metecos e escravos.', fundo='#FBE3C4', elev=15, margem=.07)
def _():
    for x, c in ((-2.7, '#3D7BFF'), (-.9, '#F0569E'), (.9, '#23B26D'), (2.7, '#8A5CF6')):
        cilindro(x, 0, 0, .83, .3, mistura(c, 'branco', .35), bis=.06, rug=.6); cilindro(x, 0, .3, .77, .07, 'creme', bis=.02)
    z = .37
    # cidadãos
    pessoa(-3.0, .05, z, .95, 'branco', 'pele1', 'madeirae', manto='azul', barba='madeirae'); pessoa(-2.4, -.15, z, .9, 'branco', 'pele3', 'preto', manto='coral', barba='preto', maos=((-.34, -.1, .5), (.4, -.15, 1.25)))
    # mulheres e filhos
    pessoa(-1.2, .1, z, .95, '#F5B431', 'pele2', 'preto', mulher=True, manto='coral'); pessoa(-.62, -.15, z, .62, 'azulc', 'pele2', 'preto'); pessoa(-.85, -.45, z, .48, 'rosac', 'pele1', 'madeirae', mulher=True)
    # metecos: comércio e artesanato
    pessoa(.55, .1, z, .95, '#2E9E86', 'pele3', 'preto', manto='amarelo', barba='preto', maos=((-.3, -.1, .55), (.42, -.28, .78)))
    caixa(1.2, -.25, z, .5, .4, .42, 'madeira', r=.03); anfora(1.08, -.27, z + .42, .25)
    torno([(0, 0), (.09, .01), (.15, .1), (.12, .17), (.14, .19), (0, .18)], 1.34, -.25, z + .42, '#C9713F'); pessoa(1.3, .3, z, .8, 'creme', 'pele1', 'ocre', mulher=True, manto='verde')
    # escravos: trabalho pesado
    pessoa(2.4, -.05, z, .92, '#B7A58C', 'pele2', 'preto', maos=((.06, -.34, .72), (.44, -.2, .82))); saco(2.68, -.36, z + .56, .7)
    pessoa(3.05, .2, z, .9, '#A8977F', 'pele1', 'madeirae', mulher=True, maos=((-.28, -.18, 1.35), (.28, -.18, 1.35))); anfora(3.05, .18, z + 1.26, .42)
    parte('cidadaos', 'cidadãos', (-2.7, -.75, .18), 'Homens livres, filhos de atenienses: só eles tinham direitos políticos.')
    parte('mulheres', 'mulheres e filhos', (-.9, -.75, .18), 'Família dos cidadãos, sem direitos políticos.')
    parte('metecos', 'metecos', (.9, -.75, .18), 'Estrangeiros livres: comerciavam, pagavam impostos e combatiam.')
    parte('escravos', 'escravos', (2.7, -.75, .18), 'Não eram livres nem tinham direitos.')


@figura('comercio-atenas', 'No porto do Pireu: um navio e as mercadorias em terra.', fundo='#BFE0FF', elev=33, margem=.04)
def _():
    pedra(0, 1.3, -.5, 6.6, 2.0, .42, '#2EA8E6')
    for x, y in ((-2.8, 1.6), (-1.0, 2.1), (2.3, 1.8), (1.0, .55), (-2.5, .7)): tubo([(x - .3, y, -.07), (x, y + .06, -.07), (x + .3, y, -.07)], .022, '#BFE9FF')
    pedra(0, -1.05, -.5, 6.6, 2.7, .55, '#D2B583', r=.05)
    for i in range(8): pedra(-2.9 + i * .83, .25, .02, .79, .14, .08, '#B99C6C')
    barco(-.1, 1.15, -.18, 1.75)
    tubo([(1.1, .65, .24), (1.55, .1, .1)], .07, 'madeira', suave=False)
    for x, y, s in ((-2.85, -.55, .72), (-2.45, -.75, .76), (-2.05, -.5, .7), (-2.55, -1.15, .65), (-2.1, -1.1, .6)): anfora(x, y, .05, s)
    for x, y, z, s in ((-1.15, -1.35, .05, .85), (-.65, -1.5, .05, .8), (-.85, -1.0, .05, .9), (-.9, -1.3, .45, .7)): saco(x, y, z, s)
    for i in range(16): a = i * 2.4; esfera(-.35 + .2 * math.cos(a) * (i % 4) / 3, -1.8 + .14 * math.sin(a), .1 + (i % 3) * .02, .055, '#E9B93A', esc=(1, .8, .8))
    with grupo(.85, -1.3, .05):
        pedra(0, 0, 0, 1.0, .75, .08, 'madeira')
        torno([(0, 0), (.14, 0), (.1, .08), (.07, .14), (.28, .3), (.3, .34), (0, .32)], -.25, -.08, .08, VERNIZ, rug=.35)
        torno([(0, 0), (.1, 0), (.2, .14), (.19, .3), (.08, .42), (.11, .52), (0, .52)], .22, .05, .08, '#D9773A'); tubo([(.31, .05, .56), (.45, .05, .45), (.37, .05, .28)], .028, '#D9773A')
        toro(.22, .05, .3, .2, .016, VERNIZ); torno([(0, 0), (.08, 0), (.06, .05), (.13, .14), (0, .13)], .02, -.25, .08, '#D9773A')
    with grupo(2.45, -1.0, .05, (0, 0, 12)):
        for i, (d, h) in enumerate(((-.34, .15), (0, .15), (.34, .15), (-.17, .43), (.17, .43), (0, .71))):
            cilindro(-.65, d, h, .165, 1.3, '#9C6B3F', rot=(0, 90, 0), bis=.03)
            for q in (-.66, .655): cilindro(q, d, h, .13, .012, '#E3B77E', rot=(0, 90, 0), bis=0)
    pessoa(1.6, -.35, .05, .72, 'branco', 'pele3', 'preto', maos=((-.2, -.2, 1.3), (.2, -.2, 1.3))); anfora(1.6, -.38, .9, .38)
    pessoa(-1.45, -.3, .05, .75, '#2E9E86', 'pele2', 'madeirae', manto='creme', barba='madeirae', rot=20)
    parte('navio', 'navio mercante', (.5, .55, .28), 'Levava e trazia mercadorias por mar até ao Pireu.')
    parte('anforas', 'ânforas de azeite e vinho', (-2.55, -1.4, .48), 'Atenas vendia azeite e vinho a outros povos.')
    parte('cereais', 'sacos de cereais', (-.85, -1.55, .35), 'Os solos pobres obrigavam a comprar trigo fora.')
    parte('ceramica', 'cerâmica', (.9, -1.45, .42), 'Vasos pintados que Atenas exportava.')
    parte('madeira', 'madeira', (2.3, -1.45, .45), 'Vinha de fora, para construir casas e navios.')


@figura('pentatlo', 'As cinco provas do pentatlo: corrida, salto em comprimento, luta, lançamento do disco e do dardo.', fundo='#CDE6FF', elev=30, margem=.05)
def _():
    pedra(0, .2, -.25, 7.2, 4.3, .25, '#E7C27E', r=.08); pedra(0, 2.55, -.25, 7.2, .4, .42, '#8CC46A')
    y = 1.35
    atleta(-2.45, .02, y, 1.2, 'pele3', tun='branco', anca=(0, .75), ombro=(.22, 1.18), cabeca=(.34, 1.45), pe1=(-.68, .34), j1=(-.34, .36), pe2=(.45, .06), j2=(.42, .55), m1=(.62, 1.0), c1=(.42, .86), m2=(-.34, 1.3), c2=(-.18, .98))
    for i in range(3): tubo([(-3.55, y, .6 + i * .38), (-3.2, y, .6 + i * .38)], .028, 'branco')
    atleta(0, .45, y, 1.2, 'pele1', 'madeirae', 'coral', anca=(-.12, .62), ombro=(.1, 1.08), cabeca=(.2, 1.36), pe1=(.6, .42), j1=(.3, .72), pe2=(.52, .28), j2=(.22, .56), m1=(.7, 1.12), m2=(.68, 1.28))
    for mz, my in ((1.8, -.25), (1.99, .25)): tubo([(.7, y + my, mz), (.95, y + my, mz)], .085, 'cinzae', suave=False)
    pedra(.9, y, 0, 1.1, .9, .04, '#C99B55')
    atleta(2.45, .02, y, 1.2, 'pele2', tun='azul', anca=(0, .66), ombro=(-.14, 1.14), cabeca=(-.1, 1.43), pe1=(-.42, 0), pe2=(.45, 0), j2=(.28, .38), m1=(.62, 1.32), m2=(-.55, 1.68), c2=(-.56, 1.3))
    tubo([(1.45, y + .25, 1.94), (3.6, y + .25, 2.29)], .033, 'madeirae', suave=False); c = cone(0, 0, 0, .08, .24, 'cinzae'); c.location = (3.58, y + .25, 2.287); c.rotation_euler = (0, math.radians(80.8), 0)
    y = -1.1
    atleta(-1.75, .02, y, 1.3, 'pele2', tun='amarelo', anca=(0, .5), ombro=(.3, .86), cabeca=(.48, 1.08), pe1=(-.18, 0), j1=(.2, .28), pe2=(.34, 0), j2=(.42, .3), m1=(-.55, 1.2), c1=(-.14, 1.1), m2=(.28, .36))
    cilindro(-2.47, y - .36, 1.58, .3, .08, 'ocre', rot=(90, 0, 0), bis=.03, metal=.6, rug=.3)
    atleta(1.05, .02, y, 1.3, 'pele3', tun='verde', anca=(-.1, .6), ombro=(.3, .98), cabeca=(.34, 1.28), pe1=(-.55, 0), pe2=(.02, 0), j2=(.14, .34), m1=(.86, .9), c1=(.6, .76), m2=(.8, 1.05), c2=(.56, 1.2))
    atleta(2.41, .02, y + .02, 1.3, 'pele1', 'madeirae', 'violeta', anca=(.1, .6), ombro=(-.3, .98), cabeca=(-.3, 1.28), pe1=(.55, 0), pe2=(-.02, 0), j2=(-.14, .34), m1=(-.82, .84), c1=(-.6, .72), m2=(-.8, 1.02), c2=(-.54, 1.18))
    parte('corrida', 'corrida', (-2.45, 1.0, 1.15), 'Prova de velocidade no estádio.')
    parte('salto', 'salto em comprimento', (.0, 1.1, 1.65), 'Os atletas levavam pesos nas mãos para ganhar balanço.')
    parte('dardo', 'lançamento do dardo', (3.0, 1.6, 2.2), 'Atirava-se uma lança leve o mais longe possível.')
    parte('disco', 'lançamento do disco', (-2.47, -1.5, 1.58), 'Atirava-se um disco pesado o mais longe possível.')
    parte('luta', 'luta', (1.75, -1.4, 1.1), 'Combate corpo a corpo, para derrubar o adversário.')


@figura('deuses-gregos', 'Seis deuses gregos com os seus símbolos: Zeus, Posídon, Atena, Apolo, Afrodite e Dioniso.', fundo='#C9D8FF', elev=14, margem=.07)
def _():
    for x in (-2.75, -.55, 1.65): pedra(x, .7, 0, 1.05, .8, 1.75, '#E9DCC0'); pedra(x + 1.1, -.45, 0, 1.05, .8, .3, '#E9DCC0')
    B, F = 1.75, .3; OURO = dict(metal=.55, rug=.3)
    # Zeus
    with grupo(-0.65, -0.3, 0):
        pessoa(-2.1, 1.0, B, 1.15, 'branco', 'pele2', '#E8E8EE', manto='violeta', barba='#E8E8EE', maos=((-.5, -.12, 1.15), (.34, -.1, .55)))
        forma([(.06, .55), (-.2, -.02), (-.02, -.02), (-.14, -.5), (.24, .1), (.04, .1), (.24, .55)], .14, 'amarelo', r=.02, x=-2.75, y=.82, z=B + 1.72, rot=(90, 0, 0), emis=.8)
    # Posídon
    with grupo(-0.55, -0.3, 0):
        pessoa(0, 1.0, B, 1.15, '#12A5B0', 'pele2', 'azule', barba='azule', maos=((-.48, -.14, .85), (.34, -.1, .55)))
        cilindro(-.56, .83, B, .04, 2.05, 'ocre', **OURO)
        tubo([(-.86, .83, B + 2.4), (-.84, .83, B + 2.06), (-.56, .83, B + 1.96), (-.28, .83, B + 2.06), (-.26, .83, B + 2.4)], .045, 'ocre', suave=False, **OURO); cilindro(-.56, .83, B + 2.0, .045, .45, 'ocre', **OURO)
        for q in (-.86, -.56, -.26): cone(q, .83, B + 2.38, .09, .2, 'ocre', **OURO)
    # Atena
    with grupo(-0.45, -0.3, 0):
        pessoa(2.1, 1.0, B, 1.12, 'creme', 'pele1', 'madeirae', mulher=True, manto='coral', maos=((-.42, -.16, .7), (.48, -.1, .85)))
        esfera(2.1, 1.02, B + 1.45, .33, 'ocre', esc=(1, 1, .7), **OURO); tubo([(2.1, 1.24, B + 1.48), (2.1, 1.05, B + 1.82), (2.1, .72, B + 1.66)], .08, 'coral')
        cilindro(2.66, .88, B, .033, 2.1, 'madeirae'); cone(2.66, .88, B + 2.08, .09, .26, 'cinza', metal=.7)
        cilindro(1.58, .72, B + .68, .36, .09, 'ocre', rot=(90, 0, 0), bis=.04, **OURO); esfera(1.58, .62, B + .68, .1, 'coral')
    # Apolo
    with grupo(0.45, 0.1, 0):
        pessoa(-2.1, -.55, F, 1.1, '#F5B431', 'pele1', 'ocre', maos=((-.3, -.3, .62), (.36, -.3, .66)))
        for i in range(9): a = math.radians(i * 30 - 30); esfera(-2.1 + .29 * math.cos(a), -.56 - .02, F + 1.32 + .13 * math.sin(a) + .05, .07, 'verde', esc=(1.3, .6, .7), rot=(0, -math.degrees(a) - 40, 0))
        with grupo(-1.66, -1.02, F + .5):
            esfera(0, 0, .1, .2, 'terra', esc=(1.15, .5, .85))
            for q in (1, -1): tubo([(q * .15, 0, .14), (q * .3, 0, .36), (q * .24, 0, .62), (q * .3, 0, .74)], .045, 'ocre', **OURO)
            tubo([(-.24, 0, .64), (.24, 0, .64)], .03, 'ocre', suave=False, **OURO)
            for q in (-.09, -.03, .03, .09): cilindro(q, -.06, .12, .008, .52, 'branco', bis=0)
    # Afrodite
    with grupo(0.55, 0.1, 0):
        pessoa(0, -.55, F, 1.1, '#F48FC0', 'pele2', 'ocre', mulher=True, maos=((-.3, -.3, .6), (.3, -.3, .6)))
        with grupo(0, -.98, F + .62):
            for i in range(9): a = math.radians(20 + i * 17.5); tubo([(0, 0, 0), (.4 * math.cos(a), 0, .4 * math.sin(a))], .06, ('#FFB3D1', '#FF8DB8')[i % 2], suave=False)
            esfera(0, 0, .02, .09, '#FF8DB8', esc=(1.6, .9, .8))
    # Dioniso
    with grupo(0.65, 0.1, 0):
        pessoa(2.1, -.55, F, 1.1, '#7A3FA0', 'pele2', 'preto', barba='preto', maos=((-.36, -.28, .7), (.46, -.1, .8)))
        for i in range(10): a = math.radians(i * 36); esfera(2.1 + .29 * math.cos(a), -.55 + .29 * math.sin(a), F + 1.55, .1, 'verde', esc=(1, 1, .45), rot=(0, 0, i * 36))
        for k, n in enumerate((4, 4, 3, 2, 1)):
            for i in range(n): esfera(1.62 + (i - (n - 1) / 2) * .14, -.95 - (i % 2) * .03, F + .9 - k * .12, .09, '#6B2D8F', rug=.2)
        esfera(1.62, -.95, F + 1.02, .12, 'verde', esc=(1.5, .5, .7))
        cilindro(2.62, -.66, F, .03, 1.7, 'madeirae'); cone(2.62, -.66, F + 1.65, .14, .34, '#6B8E3A')
    parte('zeus', 'Zeus', (-2.75, .12, 2.3), 'Rei dos deuses, senhor do céu e do raio.')
    parte('posidon', 'Posídon', (-.55, .12, 2.3), 'Deus do mar, com o seu tridente.')
    parte('atena', 'Atena', (1.77, .12, 2.3), 'Deusa da sabedoria e protetora de Atenas.')
    parte('apolo', 'Apolo', (-1.65, -.87, 1.07), 'Deus das artes e da luz, com a sua lira.')
    parte('afrodite', 'Afrodite', (.55, -.87, 1.07), 'Deusa do amor e da beleza.')
    parte('dioniso', 'Dioniso', (2.75, -.87, 1.07), 'Deus do vinho e do teatro, com as uvas.')


def _seg(p, a, b, ra, rb=None):
    ax, az = a; bx, bz = b; dx, dz = bx - ax, bz - az; t = max(0, min(1, ((p[0] - ax) * dx + (p[1] - az) * dz) / (dx * dx + dz * dz or 1)))
    return math.hypot(p[0] - ax - t * dx, p[1] - az - t * dz) - (ra + ((rb if rb is not None else ra) - ra) * t)


def pintura(u, v):
    """Guerreiro pintado (u ao longo da barriga, v em altura): (dentro da figura, linha de pormenor)."""
    p = (u, v); S = ((-.05, .5), (-.02, .3)), ((-.02, .3), (-.2, .26)), ((-.2, .26), (-.27, .05)), ((-.02, .3), (.14, .22)), ((.14, .22), (.2, .05))
    d = [_seg(p, a, b, .055, .038) for a, b in S]
    d += [_seg(p, (-.27, .05), (-.18, .05), .03), _seg(p, (.2, .05), (.29, .05), .03), _seg(p, (-.05, .48), (-.01, .76), .085, .105)]
    d += [math.hypot(u - .02, v - .93) - .095, _seg(p, (-.14, 1.04), (.08, 1.09), .026), _seg(p, (-.14, 1.04), (-.18, .88), .02), _seg(p, (.0, .72), (.25, .84), .035), _seg(p, (-.42, .9), (.62, .93), .013), _seg(p, (.55, .92), (.66, .932), .045, .002)]
    escudo = math.hypot(u + .19, v - .63); d.append(escudo - .2)
    linha = abs(escudo - .14) < .012 or escudo < .04 or abs(v - .49) < .012 and abs(u + .03) < .08 or math.hypot(u - .055, v - .935) < .022
    return min(d) < 0, linha and min(d) < 0


def vaso(x, fundo, figura_, linha):
    P = [(0, 0), (.3, .0), (.32, .07), (.22, .12), (.3, .25), (.6, .65), (.76, 1.1), (.74, 1.45), (.55, 1.78), (.3, 1.95), (.26, 2.2), (.3, 2.4), (.42, 2.48), (.4, 2.55), (0, 2.55)]
    Q = catmull([(a, b, 0) for a, b in P[1:-1]], 14); Q = [(0, 0)] + [(q.x, q.y) for q in Q] + [(0, 2.55)]
    fino = []
    for (a, b), (c, d) in zip(Q, Q[1:]):
        n = max(1, int(math.hypot(c - a, d - b) / .011)); fino += [(a + (c - a) * i / n, b + (d - b) * i / n) for i in range(n)]
    fino.append(Q[-1]); N = 420; m = mat('branco', vc=True, rug=.3, coat=.5, sss=0)
    def f(bm):
        lay = bm.loops.layers.color.new('Cor'); V = [[bm.verts.new((max(r, .001) * math.sin(2 * math.pi * i / N), -max(r, .001) * math.cos(2 * math.pi * i / N), h)) for r, h in fino] for i in range(N)]
        def cor(i, j):
            r, h = fino[j]; a = (i / N * 2 * math.pi + math.pi) % (2 * math.pi) - math.pi; u, v = a * max(r, .5), (h - .5) / 1.0
            if h < .16 or h > 2.38: return VERNIZ
            if .34 < h < .46: return figura_ if abs((a * 14 / math.pi) % 1 - .5) < .22 and .365 < h < .435 else fundo
            if 1.66 < h < 1.73 or .27 < h < .3: return figura_
            if h > 2.0 or h < .27: return VERNIZ
            d, l = pintura(u * .92, v * .92)
            return linha if l else figura_ if d else fundo
        C_ = [[(*rgb(cor(i, j)), 1) for j in range(len(fino))] for i in range(N)]
        for i in range(N):
            k = (i + 1) % N
            for j in range(len(fino) - 1):
                fc = bm.faces.new((V[i][j], V[k][j], V[k][j + 1], V[i][j + 1]))
                for lp, c in zip(fc.loops, (C_[i][j], C_[k][j], C_[k][j + 1], C_[i][j + 1])): lp[lay] = c
    with grupo(x, 0, 0):
        _obj_(_bm_(f), m, (0, 0, 0))
        for d in (1, -1): tubo([(d * .27, 0, 2.34), (d * .66, 0, 2.3), (d * .74, 0, 1.95), (d * .62, 0, 1.62)], .075, VERNIZ, rug=.3, coat=.5)


@figura('vasos-gregos', 'Duas ânforas gregas pintadas: uma de figuras negras e outra de figuras vermelhas.', fundo='#BFE3DD', elev=8, azim=0, margem=.09)
def _():
    vaso(-1.05, BARRO, VERNIZ, BARRO); vaso(1.05, VERNIZ, BARRO, VERNIZ)
    parte('negras', 'figuras negras', (-1.05, -.77, 1.35), 'Figuras pintadas a preto sobre o barro alaranjado.')
    parte('vermelhas', 'figuras vermelhas', (1.05, -.77, 1.35), 'Fundo pintado a preto; as figuras ficam da cor do barro.')
    parte('asa', 'asa', (1.77, -.05, 2.08), 'Pega da ânfora, para a transportar.')


# ===================== Roma =====================
def arcada(x, y, z, n, vao, pilar, prof, cor=PEDRA, topo=.14, rot=0, larg=.16):
    """n arcos de volta perfeita seguidos, a começar em x; devolve (largura, altura)."""
    passo = vao + larg; R = vao / 2; H = pilar + R + topo
    with grupo(x, y, z, (0, 0, rot)):
        for i in range(n + 1): pedra(i * passo, 0, 0, larg, prof, pilar, cor, r=.012); pedra(i * passo, 0, pilar - .05, larg + .06, prof + .05, .06, mistura(cor, 'preto', .08), r=.008)
        for i in range(n):
            cx = i * passo + passo / 2
            corte([(cx - passo / 2, pilar)] + [(cx - R * math.cos(math.pi * k / 24), pilar + R * math.sin(math.pi * k / 24)) for k in range(25)] + [(cx + passo / 2, pilar), (cx + passo / 2, H), (cx - passo / 2, H)], prof, cor, y=-prof / 2, r=.006, rug=.85, coat=0, sss=0)
    return n * passo, H


@figura('cidade-romana', 'Uma cidade romana vista de cima: fórum, templo, anfiteatro, teatro, termas, aqueduto e muralha.', fundo='#CDE6FF', elev=48, margem=.05)
def _():
    pedra(0, 0, -.4, 7.2, 5.0, .4, '#A87C55'); pedra(0, 0, -.06, 7.2, 5.0, .07, '#A9CE74')
    V = [(-2.9, -2.1), (2.9, -2.1), (2.9, 1.85), (-2.9, 1.85)]
    for a, b in ((V[0], (-.4, -2.1)), ((.4, -2.1), V[1]), (V[1], V[2]), (V[2], V[3]), (V[3], V[0])): parede(a, b, .34, .16, '#E4CFA6')
    for x, y in V + [(-.45, -2.1), (.45, -2.1)]: cilindro(x, y, 0, .19, .52, '#D2B583', bis=.03); cilindro(x, y, .51, .21, .07, TELHA, bis=.02)
    toalha(0, -.12, 0, .36, 3.9, '#D8CCB4', .025); toalha(0, -.15, .0, 5.7, .34, '#D8CCB4', .028)
    # fórum com o templo
    toalha(0, .75, 0, 2.0, 1.55, '#F2E2BC', .05)
    for x in (-.93, .93):
        for i in range(6): col(x, .1 + i * .26, .05, .5, .04)
        pedra(x, .75, .55, .24, 1.45, .09, TELHA)
    with grupo(0, 1.05, .05):
        pedra(0, 0, 0, .85, .95, .22)
        for i in range(3): pedra(0, -.53 - i * .08, 0, .45, .09, .17 - i * .055)
        for x in (-.32, -.11, .11, .32): col(x, -.37, .22, .62, .045, 'corintia')
        pedra(0, .12, .22, .66, .66, .62, '#F1DDB6'); pedra(0, 0, .84, .84, .96, .08); frontao(0, -.42, .92, .84, .24, .1)
        for q in (1, -1): caixa(q * .21, .05, 1.03, .5, .86, .05, TELHA, r=.01, rot=(0, q * 29, 0))
    cilindro(0, .35, .05, .09, .3, MARMORE); gente(0, .35, .33, .22, 'coral')
    # anfiteatro
    with grupo(1.85, -1.1, 0, esc=(1.18, .9, 1)):
        for i, r in enumerate((.72, .6, .48)): torno([(r - .13, 0), (r, 0), (r, .48 - i * .14), (r - .13, .48 - i * .14)], cor=mistura('#F0D7AC', 'ocre', .13 * i), suave=False)
        cilindro(0, 0, 0, .36, .05, '#E3BE7C', bis=.01)
        for k in range(18): a = k * math.pi / 9; esfera(.722 * math.cos(a), .722 * math.sin(a), .18, .065, '#7A5A3C', esc=(1, 1, 1.7))
        gente(-.12, 0, .05, .2, 'azul'); gente(.14, .02, .05, .2, 'coral')
    # teatro
    with grupo(-1.95, -1.3, 0):
        for i in range(4): r = .42 + i * .15; arco([(r, 0), (r + .15, 0), (r + .15, .13 + i * .13), (r, .13 + i * .13)], 0, 180, mistura('#F0D7AC', 'branco', (i % 2) * .3), n=40)
        cilindro(0, 0, 0, .4, .04, '#E3BE7C', bis=.01); pedra(0, -.2, 0, 2.05, .24, .62, '#F1DDB6'); pedra(0, -.2, .62, 2.12, .3, .07, TELHA)
    # termas
    with grupo(-1.85, .7, 0):
        pedra(-.3, .2, 0, .95, 1.0, .52, '#F1DDB6'); pedra(-.3, .2, .52, 1.02, 1.07, .06, '#D2B583')
        torno([(.4, 0), (.38, .14), (.28, .3), (.12, .39), (0, .4)], -.3, .2, .58, '#D9694A')
        toalha(.55, -.1, 0, .7, 1.0, '#F5EAD6', .16); toalha(.55, -.1, .1, .5, .8, '#38BDE8', .08)
        for x in (.2, .9):
            for y in (-.55, -.25, .05, .35): col(x, y, .16, .42, .035)
    # aqueduto
    arcada(1.05, 1.35, 0, 8, .27, .52, .18, '#D9C29C', .1, larg=.09)
    pedra(2.55, 1.35, .74, 3.1, .22, .05, '#38BDE8')
    # casas
    for x, y, r in ((-.75, -.75, 0), (.6, -.75, 90), (-.75, -1.35, 90), (.6, -1.35, 0), (-.7, -1.8, 0), (-2.45, -.35, 0), (-1.85, -.35, 90), (-1.2, -.4, 0), (1.4, .2, 90), (2.0, .25, 0), (2.5, .2, 90), (1.45, .75, 0), (2.25, .75, 90), (-.85, -.3, 90)): casinha(x, y, 0, .34, rot=r)
    for x, y, s in ((-3.3, 2.2, .55), (-2.4, 2.25, .45), (-1.0, 2.25, .5), (3.3, -2.0, .5), (3.3, .4, .5), (-3.3, -.9, .5)): oliveira(x, y, 0, s)
    parte('forum', 'fórum', (-.55, .4, .1), 'Praça central da cidade, com templos, tribunais e negócios.')
    parte('templo', 'templo', (0, .55, 1.0), 'Edifício dedicado ao culto dos deuses.')
    parte('anfiteatro', 'anfiteatro', (1.85, -1.75, .4), 'Arena rodeada de bancadas, para os combates de gladiadores.')
    parte('teatro', 'teatro', (-2.45, -.85, .45), 'Bancadas em semicírculo para assistir a peças.')
    parte('termas', 'termas', (-2.15, .72, 1.0), 'Banhos públicos e local de convívio.')
    parte('aqueduto', 'aqueduto', (2.2, 1.24, .72), 'Levava água até à cidade.')
    parte('muralha', 'muralha', (1.4, -2.19, .3), 'Protegia a cidade dos inimigos.')


@figura('domus', 'Uma casa romana rica sem telhado, vista de cima: átrio, implúvio, tablino, peristilo, triclínio e cubículo.', fundo='#F6E3C5', elev=55, azim=0, margem=.07)
def _():
    h, verm = .5, '#E9C9A0'
    pedra(0, 0, -.18, 7.0, 4.4, .18, '#B08660')
    toalha(-1.95, 0, 0, 2.9, 4.2, '#E6B98A', .02); toalha(.05, 0, 0, 1.1, 4.2, '#C9907A', .021); toalha(1.95, 0, 0, 2.9, 4.2, '#D8CCB4', .022)
    W = [((-3.4, 2.1), (3.4, 2.1)), ((-3.4, -2.1), (-3.4, 2.1)), ((3.4, -2.1), (3.4, 2.1)), ((-3.4, -2.1), (-2.35, -2.1)), ((-1.55, -2.1), (3.4, -2.1)),
         ((-3.4, .9), (-2.75, .9)), ((-3.4, -.6), (-2.75, -.6)), ((-2.75, .9), (-2.75, .55)), ((-2.75, -.05), (-2.75, -.6)), ((-2.75, -.6), (-2.75, -1.0)),
         ((-.5, -2.1), (-.5, -.55)), ((-.5, .55), (-.5, 2.1)), ((.6, -2.1), (.6, -.55)), ((.6, .55), (.6, 2.1)), ((-.5, .55), (-.15, .55)), ((.25, .55), (.6, .55))]
    for i, (a, b) in enumerate(W): parede(a, b, (h if not a[1] == b[1] == -2.1 else .25) - i * .003, .11, verm)
    # átrio e implúvio
    pedra(-1.65, 0, 0, 1.3, 1.1, .1, MARMORE); toalha(-1.65, 0, .06, 1.05, .85, '#38BDE8', .06)
    for x in (-2.35, -.95):
        for y in (-.65, .65): col(x, y, 0, .9, .07)
    # cubículo
    caixa(-3.07, -.05, .1, .5, .95, .14, 'madeira', r=.03); caixa(-3.07, -.05, .22, .45, .9, .12, 'branco', r=.05); caixa(-3.07, -.2, .26, .47, .6, .12, 'coral', r=.05); caixa(-3.07, .25, .32, .35, .24, .09, 'amareloc', r=.04)
    # tablino: mesa, cadeira, rolos, o dono da casa
    caixa(.05, 1.25, 0, .65, .4, .34, 'madeirae', r=.03); [cilindro(.05 + d, 1.25, .38, .045, .3, 'creme', rot=(90, 0, 0), bis=.01) for d in (-.15, .02)]
    pessoa(.05, 1.68, 0, .58, 'branco', 'pele2', 'preto', manto='coral'); anfora(-.3, 1.85, 0, .4)
    # triclínio
    for x, y, r in ((-3.0, 1.5, 90), (-2.0, 1.85, 0), (-1.0, 1.5, 90)):
        with grupo(x, y, 0, (0, 0, r)):
            caixa(0, 0, 0, .8, .34, .2, 'madeira', r=.03); caixa(0, 0, .19, .76, .32, .1, 'violeta', r=.04); caixa(-.28, 0, .27, .18, .28, .1, 'amarelo', r=.05); gente(.08, 0, .2, .3, 'branco')
    cilindro(-2.0, 1.35, 0, .06, .25, 'madeirae'); cilindro(-2.0, 1.35, .25, .28, .05, 'madeira')
    for a, c in ((0, 'coral'), (2.1, 'verde'), (4.2, 'amarelo')): esfera(-2.0 + .13 * math.cos(a), 1.35 + .13 * math.sin(a), .36, .07, c)
    parede((-3.4, .9), (-3.0, .9), h * .9, .1, verm)
    # peristilo: jardim rodeado de colunas
    toalha(2.0, 0, .02, 1.6, 2.7, '#7CCB5A', .04); toalha(2.0, 0, .05, .3, 2.7, '#E3D2AE', .03)
    cilindro(2.0, .0, .04, .34, .2, '#AEB9C9'); cilindro(2.0, 0, .23, .27, .03, '#38BDE8'); cilindro(2.0, 0, .2, .05, .3, MARMORE)
    for x in (1.0, 1.5, 2.0, 2.5, 3.0):
        for y in (-1.6, 1.6): col(x, y, 0, .75, .06)
    for y in (-1.07, -.53, 0, .53, 1.07):
        for x in (1.0, 3.0): col(x, y, 0, .75, .06)
    for x, y in ((1.5, .8), (2.5, .8), (1.5, -.8), (2.5, -.8)): esfera(x, y, .15, .18, '#4C9A54', rug=.9, coat=0); [esfera(x + d, y - .12, .25, .045, 'coral') for d in (-.08, .09)]
    # entrada
    pedra(-1.95, -2.15, 0, .8, .3, .06, '#8C8371'); gente(-1.95, -1.65, 0, .38, 'azul')
    parte('entrada', 'entrada', (-1.95, -2.15, .1), 'Porta que dava para a rua.')
    parte('atrio', 'átrio', (-1.15, -.95, .05), 'Sala de entrada, com uma abertura no teto.')
    parte('impluvio', 'implúvio', (-1.65, 0, .14), 'Tanque que recolhia a água da chuva.')
    parte('tablino', 'tablino', (.05, 1.25, .45), 'Sala onde o dono da casa recebia e tratava de negócios.')
    parte('triclinio', 'triclínio', (-2.0, 1.35, .4), 'Sala de jantar, onde se comia reclinado.')
    parte('cubiculo', 'cubículo', (-3.07, -.2, .4), 'Quarto de dormir.')
    parte('peristilo', 'peristilo', (2.0, -.85, .1), 'Jardim interior rodeado de colunas.')


def marco(x, y, z=0, s=1):
    with grupo(x, y, z, esc=s):
        pedra(0, 0, 0, .46, .46, .14, '#C9B48E'); cilindro(0, 0, .12, .18, .9, '#EFE3CB', bis=.02, rug=.8); esfera(0, 0, 1.02, .18, '#EFE3CB', esc=(1, 1, .5), rug=.8)
        for k, w in enumerate((.18, .22, .14)): pedra(0, -.182, .78 - k * .12, w, .02, .04, '#8C7A5A', r=.004)


@figura('estrada-romana', 'Corte de uma estrada romana: as camadas de baixo para cima e um marco miliário.', fundo='#BFE0FF', elev=30, azim=-24, margem=.08)
def _():
    random.seed(6)
    pedra(0, .2, -.75, 5.2, 4.3, .4, '#A87C55')
    for x in (-2.15, 2.15):
        pedra(x, .2, -.35, .9, 4.3, .95, '#B08660'); pedra(x, .2, .58, .9, 4.3, .09, '#8CC46A')
    F = [-1.9, -.95, .0, .95, 2.35]
    # 1: pedras grandes
    pedra(0, .22, -.35, 3.4, 4.25, .12, '#8F785C')
    for i in range(7):
        for j in range(9): rocha(-1.45 + i * .48 + (j % 2) * .1, -1.75 + j * .46, -.14, .25, '#A9A196', i * 9 + j, (1, 1, .75), '#857D72', ang=.18)
    # 2: pedra pequena e cal
    pedra(0, (F[1] + F[4]) / 2, 0, 3.4, F[4] - F[1], .25, '#D8C3A0', r=.015)
    for _i in range(150):
        x, z = random.uniform(-1.62, 1.62), random.uniform(.03, .2); esfera(x, F[1] - .005, z, random.uniform(.04, .065), random.choice(('#8C8371', '#AEA594', '#9C6B4A')), esc=(1.2, .5, .85), n=12, rug=.9)
    for _i in range(90): esfera(random.uniform(-1.62, 1.62), random.uniform(F[1] + .03, F[2] - .02), .25, random.uniform(.04, .065), random.choice(('#8C8371', '#AEA594', '#9C6B4A')), esc=(1.2, 1.1, .6), n=12, rug=.9)
    # 3: areia e cascalho
    pedra(0, (F[2] + F[4]) / 2, .26, 3.4, F[4] - F[2], .21, '#EFC66F', r=.015)
    for _i in range(260): esfera(random.uniform(-1.66, 1.66), random.uniform(F[2] + .03, F[3] - .02), .475, random.uniform(.022, .038), random.choice(('#B98A45', '#FBE2A0', '#8C7454')), n=8, rug=.9)
    for _i in range(70): esfera(random.uniform(-1.66, 1.66), F[2] - .004, random.uniform(.29, .44), .028, '#B98A45', n=8, rug=.9)
    # 4: lajes
    for j in range(3):
        x = -1.7
        while x < 1.65:
            w = min(random.uniform(.55, .85), 1.7 - x); pedra(x + w / 2, F[3] + .24 + j * .47, .48, w - .04, .43, .19 + random.uniform(-.012, .012), mistura('#8E98A8', 'branco', random.random() * .3), r=.06); x += w
    for x in (-1.78, 1.78): pedra(x, (F[3] + F[4]) / 2, .48, .14, F[4] - F[3], .28, '#C9B48E')
    marco(2.15, .35, .66, 1.1)
    pessoa(-2.2, 1.0, .66, .55, 'coral', 'pele2', 'preto', rot=40)
    for x, y, s in ((-2.3, 2.0, .65), (2.3, 2.05, .7), (2.3, -1.4, .5)): oliveira(x, y, .66, s)
    parte('grandes', 'pedras grandes', (-.5, -1.5, .06), 'Camada do fundo, que dava firmeza à estrada.')
    parte('miudas', 'pedra miúda e cal', (.55, -.6, .3), 'Camada por cima das pedras grandes, para as ligar.')
    parte('cascalho', 'areia e cascalho', (-.45, .45, .52), 'Camada que alisava o piso para receber as lajes.')
    parte('lajes', 'lajes de pedra', (.4, 1.45, .7), 'Pedras planas da superfície, onde se circulava.')
    parte('marco', 'marco miliário', (2.15, .14, 1.45), 'Pedra que indicava as distâncias ao longo da estrada.')


@figura('aqueduto', 'Um aqueduto leva a água da montanha até à cidade, sobre pilares e arcos.', fundo='#BFE0FF', elev=13, azim=-14, margem=.07)
def _():
    pedra(.1, 0, -.4, 8.0, 3.0, .4, '#A87C55'); pedra(.1, 0, -.06, 8.0, 3.0, .07, '#A9CE74')
    rocha(-3.15, .35, .55, 1.25, '#C6D9A2', 4, (.85, .9, 1.45), '#A9C084', ang=.22); rocha(-3.4, .2, 1.7, .55, '#C3BBAA', 2, (1, .9, 1), '#A39B8A')
    rocha(-2.3, -.6, .1, .55, '#C6D9A2', 7, (1, 1, .8), '#A9C084')
    L, H = arcada(-2.3, 0, 0, 7, .5, 1.25, .42, '#E3CBA0', .18, larg=.17)
    fim = -2.3 + L
    for y in (-.19, .19): pedra((-2.75 + fim) / 2, y, H, fim + 2.75, .09, .2, '#D2B583', r=.015)
    pedra((-2.75 + fim) / 2, 0, H, fim + 2.75, .3, .11, '#2EA8E6', r=.01, rug=.2)
    tubo([(-2.75, 0, H + .1), (-2.95, -.15, H + .3), (-3.05, -.45, H + .25)], .09, '#38BDE8', raios=[1, 1.2, 1.6]); esfera(-3.05, -.55, H + .2, .2, '#8FD8FF', esc=(1.6, 1, .6))
    for x in (-1.4, .0, 1.4): tubo([(x - .25, -.24, H + .14), (x + .1, -.24, H + .14)], .022, '#BFE9FF'); cone(x + .12, -.24, H + .14, .055, .14, '#BFE9FF', rot=(0, 90, 0))
    # cidade: fonte e casas
    pedra(fim + .25, 0, 0, .55, .6, H + .2, '#E3CBA0')
    cilindro(3.0, -.85, 0, .5, .28, '#D9C29C'); cilindro(3.0, -.85, .27, .41, .03, '#38BDE8')
    tubo([(fim + .3, -.3, 1.0), (fim + .38, -.55, .95), (fim + .45, -.75, .35)], .055, '#38BDE8')
    for x, y, s, r in ((3.45, .65, .7, 0), (2.7, 1.05, .6, 90), (3.7, -.2, .55, 90)): casinha(x, y, 0, s, rot=r)
    pessoa(2.2, -1.0, 0, .55, 'coral', 'pele2', 'preto', mulher=True)
    for x, y, s in ((-1.6, 1.0, .65), (.3, 1.15, .7), (1.2, -1.1, .45), (-2.6, -1.2, .5)): oliveira(x, y, 0, s)
    parte('nascente', 'nascente', (-3.05, -.6, H + .25), 'Na montanha, onde se ia buscar a água.')
    parte('canal', 'canal', (-.6, -.24, H + .18), 'Conduta no topo, onde a água corria, ligeiramente inclinada.')
    parte('arcos', 'arcos', (-.29, -.23, 1.55), 'Arcos de volta perfeita que sustentavam o canal.')
    parte('pilares', 'pilares', (.38, -.23, .65), 'Apoios de pedra que aguentavam o peso.')
    parte('cidade', 'cidade', (3.45, .3, .45), 'Recebia a água para fontes, termas e casas.')


def aduelas(R, e, prof, z, n=11, cor='#E3CBA0', fecho='#E8845A', x=0, y=0):
    for i in range(n):
        a0, a1 = math.pi * i / n + .008, math.pi * (i + 1) / n - .008; f = 1.14 if i == n // 2 else 1
        corte([(x + R * math.cos(a0), z + R * math.sin(a0)), (x + (R + e) * f * math.cos(a0), z + (R + e) * f * math.sin(a0)), (x + (R + e) * f * math.cos(a1), z + (R + e) * f * math.sin(a1)), (x + R * math.cos(a1), z + R * math.sin(a1))], prof, fecho if i == n // 2 else mistura(cor, 'ocre', (i % 2) * .2), y=y - prof / 2, rug=.85, coat=0, sss=0)


@figura('arco-abobada', 'As formas da construção romana: arco de volta perfeita, abóbada de berço e cúpula.', fundo='#F6E3C5', elev=20, azim=-18, margem=.07)
def _():
    cor = '#E3CBA0'
    for x in (-2.75, 0, 2.75): pedra(x, 0, 0, 2.35, 2.0, .16, '#C9B48E')
    # arco
    for d in (1, -1):
        for k in range(4): pedra(-2.75 + d * .74, 0, .16 + k * .25, .38, .46, .24, mistura(cor, 'ocre', (k % 2) * .2))
    aduelas(.55, .38, .46, 1.16, x=-2.75)
    # abóbada de berço: arco prolongado em profundidade
    for d in (1, -1): pedra(d * .78, 0, .16, .34, 1.7, 1.0, cor)
    for k in range(5): aduelas(.61, .34, .33, 1.16, 9, mistura(cor, 'ocre', .08 * (k % 2)), mistura(cor, 'ocre', .15), y=-.68 + k * .34)
    # cúpula sobre um tambor
    cilindro(2.75, 0, .16, 1.0, .9, cor, bis=.03, rug=.85); cilindro(2.75, 0, 1.04, 1.08, .12, '#C9B48E', bis=.02)
    torno([(1.0 * math.cos(a), math.sin(a)) for a in (math.radians(i * 7.5) for i in range(11))] + [(.2, .97), (0, .93)], 2.75, 0, 1.14, '#D9774A', suave=False)
    toro(2.75, 0, 2.11, .24, .05, '#C9B48E'); cilindro(2.75, 0, 2.085, .2, .02, '#3A2A20', bis=0)
    for i in range(12): a = math.radians(i * 30 + 15); tubo([(2.75 + 1.005 * math.cos(b) * math.cos(a), 1.005 * math.cos(b) * math.sin(a), 1.14 + 1.005 * math.sin(b)) for b in (math.radians(k * 9) for k in range(9))], .022, '#B9583A')
    for d in (-.55, 0, .55):
        for q, f in ((0, 1),): caixa(2.75 + d, -math.sqrt(1 - d * d) + .03, .16, .24, .1, .42, '#7A5A3C', r=.02); cilindro(2.75 + d, -math.sqrt(1 - d * d) + .08, .58, .12, .1, '#7A5A3C', rot=(90, 0, 0), bis=.005)
    parte('arco', 'arco de volta perfeita', (-3.3, -.3, 1.6), 'Arco em semicírculo, que reparte o peso pelos apoios.')
    parte('fecho', 'pedra de fecho', (-2.75, -.3, 2.1), 'Pedra do topo, que trava o arco.')
    parte('abobada', 'abóbada de berço', (-.3, -.88, 1.85), 'Teto curvo formado por um arco prolongado.')
    parte('cupula', 'cúpula', (2.45, -.8, 1.75), 'Cobertura em forma de meia esfera.')


@figura('legionario', 'Um legionário romano com elmo, couraça, escudo, gládio, pilo e sandálias.', fundo='#CFE3FF', elev=10, azim=0, margem=.08)
def _():
    pele, ferro, couro = 'pele2', '#AEB9C9', '#7A4A28'; M = dict(metal=.75, rug=.3)
    cilindro(0, 0, -.18, 1.6, .18, '#D9C29C', bis=.05)
    for d in (1, -1):
        tubo([(d * .24, 0, 1.05), (d * .28, 0, .1)], .15, pele, suave=False)
        esfera(d * .29, -.1, .09, .18, pele, esc=(1, 1.4, .55)); caixa(d * .29, -.12, 0, .38, .56, .07, couro, r=.03)
        for z in (.2, .38, .54): toro(d * (.28 - z * .02), 0, z, .158, .028, couro)
        tubo([(d * .29, -.36, .07), (d * .28, -.17, .2)], .028, couro, suave=False)
    torno([(0, .82), (.58, .82), (.52, 1.1), (.42, 1.4), (0, 1.4)], cor='#C0392B')
    for i in range(9): a = math.radians(-160 + i * 17.5); caixa(.47 * math.cos(a), .47 * math.sin(a), 1.0, .11, .06, .4, couro, r=.02, rot=(0, 0, math.degrees(a) + 90))
    torno([(0, 1.3), (.43, 1.3), (.46, 1.65), (.55, 2.05), (.34, 2.2), (0, 2.22)], cor=ferro, **M)
    for z, r in ((1.45, .448), (1.6, .462), (1.75, .485), (1.9, .515)): toro(0, 0, z, r, .028, '#5B6B82', **M)
    toro(0, 0, 1.36, .445, .05, couro)
    for d in (1, -1):
        for k in range(3): toro(d * (.44 + k * .07), 0, 2.04 - k * .08, .17, .05, ferro, rot=(0, d * 40, 0), **M)
    esfera(0, 0, 2.6, .42, pele)
    for d in (1, -1): esfera(d * .14, -.385, 2.6, .048, 'preto', esc=(1, .6, 1.2)); tubo([(d * .34, -.2, 2.76), (d * .36, -.24, 2.52), (d * .24, -.33, 2.34)], .085, ferro, **M)
    tubo([(-.11, -.395, 2.43), (0, -.41, 2.4), (.11, -.395, 2.43)], .018, 'preto')
    torno([(.47, 0), (.46, .18), (.34, .36), (.14, .45), (0, .46)], 0, .02, 2.7, ferro, **M); toro(0, .02, 2.72, .47, .05, 'ocre', **M); esfera(0, .02, 3.19, .09, 'ocre', **M); caixa(0, .42, 2.52, .62, .24, .07, ferro, r=.03, **M)
    # braços
    tubo([(-.55, 0, 1.98), (-.78, -.08, 1.6), (-.98, -.3, 1.55)], .12, pele); esfera(-.98, -.3, 1.55, .14, pele)
    tubo([(.55, 0, 1.98), (.78, 0, 1.6), (.74, -.25, 1.35)], .12, pele)
    for d in (1, -1): tubo([(d * .53, 0, 2.02), (d * .66, -.03, 1.8)], .15, '#C0392B', suave=False)
    # pilo
    cilindro(-1.02, -.34, .02, .045, 2.6, 'madeira'); cilindro(-1.02, -.34, 2.6, .075, .2, ferro, **M); cilindro(-1.02, -.34, 2.8, .025, .75, ferro, **M); cone(-1.02, -.34, 3.52, .075, .22, ferro, **M)
    # gládio, à direita do soldado
    with grupo(-.56, -.36, 1.25, (0, 22, 0)):
        caixa(0, 0, -.78, .2, .09, .72, couro, r=.04); cone(0, 0, -.76, .1, .16, 'ocre', rot=(180, 0, 0), **M); caixa(0, 0, -.07, .34, .13, .09, 'ocre', r=.03, **M); cilindro(0, 0, .0, .055, .25, 'creme'); esfera(0, 0, .3, .095, 'ocre', **M)
    tubo([(-.5, -.3, 1.25), (0, -.5, 1.38), (.45, -.2, 1.5)], .03, couro)
    # escudo retangular e curvo
    with grupo(.92, .25, .28):
        A = [math.radians(-90 + q) for q in range(-42, 43, 6)]; R = .85
        for r0, r1, z0, z1, c, k in ((R - .08, R, 0, 1.75, 'ocre', M), (R - .06, R + .015, .09, 1.66, '#B32B25', {})):
            arco([(r0, z0), (r1, z0), (r1, z1), (r0, z1)], -130 if c == 'ocre' else -127, -50 if c == 'ocre' else -53, c, n=24, rug=.45, **({'metal': .6} if c == 'ocre' else {}))
        esfera(0, -R - .03, .875, .17, 'ocre', esc=(1, .7, 1), **M)
        for d in (1, -1):
            for e in (1, -1): tubo([(d * .14, -R - .03, .875 + e * .1), (d * .34, -R * .96, .875 + e * .36), (d * .42, -R * .93, .875 + e * .62)], .045, 'amarelo', raios=[1.2, 1, .3])
            cone(0, -R - .03, .875 + d * .2, .07, .42, 'amarelo', rot=(0 if d > 0 else 180, 0, 0))
    parte('elmo', 'elmo', (.12, -.35, 3.0), 'Capacete de metal que protegia a cabeça e a cara.')
    parte('couraca', 'couraça', (-.15, -.54, 1.82), 'Armadura de lâminas de metal que protegia o tronco.')
    parte('escudo', 'escudo', (.92, -.68, 1.55), 'Grande e curvo, protegia quase todo o corpo.')
    parte('gladio', 'gládio', (-.75, -.45, .82), 'Espada curta usada no combate de perto.')
    parte('pilo', 'pilo', (-1.02, -.4, 3.1), 'Lança de arremesso, com ponta de ferro comprida.')
    parte('sandalias', 'sandálias', (-.29, -.38, .12), 'Calçado de couro resistente, para longas marchas.')


@figura('sociedade-romana', 'A sociedade romana em pirâmide: imperador, senadores, cavaleiros, plebe, libertos e escravos.', fundo='#FBE3C4', elev=21, azim=0, margem=.05)
def _():
    cores = ('#8A5CF6', '#7FAF7A', '#D9694A', '#3D7BFF', '#B9813A'); larg = (6.5, 5.3, 4.1, 2.9, 1.5); H, D = .78, .5
    for i, l in enumerate(larg):
        pedra(0, (-1.1 + i * D + 1.7) / 2, i * H, l, 2.8 - i * D, H - .04, ('#E4C79A', '#EDD9B4')[i % 2], r=.04)
        pedra(0, -1.1 + i * D + D / 2, (i + 1) * H - .06, l - .06, D, .05, mistura(cores[i], 'branco', .3))
    random.seed(2); P = random.choice
    def social(i, xs, tun, s=.6, **k):
        for j, x in enumerate(xs): pessoa(x, -1.1 + (i - 1) * D + .24 if i else -1.4, i * H - .01, s, tun, P(('pele1', 'pele2', 'pele3')), P(('preto', 'madeirae', 'terra')), **{a: (b(j) if callable(b) else b) for a, b in k.items()})
    social(0, (-2.35, -1.45, -.55, .35, 1.25, 2.15), '#A8977F', mulher=lambda j: j % 2 == 1, maos=((-.2, -.3, .65), (.2, -.3, .65)))
    for x in (-2.35, -.55, 1.25): saco(x, -1.66, 0, .5)
    social(1, (-2.0, -.7, .7, 2.0), '#5FA66A', mulher=lambda j: j % 2 == 0)
    social(2, (-1.65, -.55, .55, 1.65), '#C98B52', mulher=lambda j: j == 1)
    anfora(-1.1, -.55, 2 * H, .32); saco(1.1, -.55, 2 * H, .42)
    social(3, (-1.15, 0, 1.15), 'branco', manto='ocre')
    for x in (-.6, .6): cilindro(x, -.02, 3 * H + .28, .16, .07, 'amarelo', rot=(90, 0, 0), metal=.7)
    social(4, (-.55, .55), 'branco', manto='#7A1F6B')
    social(5, (0,), '#7A1F6B', .72, manto='amarelo')
    y = -1.1 + 4 * D + .24
    for i in range(10): a = math.radians(-15 + i * 23); esfera(.21 * math.cos(a), y - .02, 5 * H + .86 + .1 * math.sin(a), .05, 'amarelo', esc=(1.4, .8, .8), rot=(0, -math.degrees(a) - 45, 0))
    for i, (ch, x, d) in enumerate((('escravos', 2.15, 'Sem liberdade, eram considerados propriedade.'), ('libertos', 2.0, 'Antigos escravos a quem foi dada a liberdade.'), ('plebe', 1.65, 'A maioria dos homens livres: artesãos e agricultores.'), ('cavaleiros', 1.15, 'Ricos, ligados aos negócios e à administração.'), ('senadores', .55, 'Famílias mais ricas, com os altos cargos.'), ('imperador', 0, 'Governava o império; estava no topo.'))):
        parte(ch, ch, (x, (-1.1 + (i - 1) * D + .24 if i else -1.4) - .22, i * H + .25), d)


@figura('vestigios-romanos', 'Vestígios romanos que se veem em Portugal: ponte, templo, mosaico, estrada, marco miliário e ânfora.', fundo='#CDE6FF', elev=30, margem=.06)
def _():
    pedra(0, 0, -.45, 6.8, 4.6, .45, '#A87C55'); pedra(-2.05, 0, -.06, 2.7, 4.6, .07, '#A9CE74'); pedra(2.05, 0, -.06, 2.7, 4.6, .07, '#A9CE74')
    pedra(0, 0, -.05, 1.4, 4.6, .065, '#2EA8E6')
    for x, y in ((-.2, 1.4), (.2, .7), (-.1, -1.35)): tubo([(x - .25, y, .03), (x, y + .05, .03), (x + .25, y, .03)], .022, '#BFE9FF')
    # ponte sobre o rio, com três arcos
    L, H = arcada(-.97, -.45, 0, 3, .54, .4, .58, '#C9B48E', .12, larg=.11)
    pedra(0, -.45, H, 2.3, .58, .05, '#8E98A8')
    for y in (-.74, -.16): pedra(0, y, H, 2.3, .08, .17, '#B99C6C')
    for q in (1, -1): pedra(q * 1.3, -.45, 0, .5, .58, H * .55, '#B99C6C')
    # templo de colunas coríntias sobre um pódio
    with grupo(-2.05, 1.1, 0):
        pedra(0, 0, 0, 1.9, 1.35, .5, '#C3B49A', r=.04)
        for i in range(6): col(-.75 + i * .3, .45, .5, 1.15, .07, 'corintia', '#E9E2D0')
        for y in (.15, -.15, -.45):
            for x in (-.75, .75): col(x, y, .5, 1.15 if x < 0 else 1.15, .07, 'corintia', '#E9E2D0')
        pedra(0, .45, 1.65, 1.8, .26, .15, '#E9E2D0')
        for x in (-.75, .75): pedra(x, -.02, 1.647, .24, .9, .15, '#E9E2D0')
    # mosaico
    with grupo(2.05, 1.1, 0):
        pedra(0, 0, 0, 2.1, 1.7, .07, '#8C7454')
        random.seed(7)
        for i in range(17):
            for j in range(13):
                u, v = (i - 8) / 8, (j - 6) / 6; d = math.hypot(u * 1.15, v)
                c = '#1F3A68' if max(abs(u), abs(v)) > .86 else '#F3E3BE' if d > .72 else '#B5432F' if d > .5 else '#E9A93A' if d > .25 or abs(u) < .07 or abs(v) < .1 else '#2E8B7A'
                pedra((i - 8) * .115, (j - 6) * .12, .06, .102, .106, .05 + random.random() * .008, c, r=.008)
    # estrada de lajes e marco miliário
    random.seed(5)
    for i in range(7):
        for j in range(3): pedra(-3.15 + i * .29 + (j % 2) * .07, -.7 + j * .25, 0, .27, .23, .08 + random.random() * .015, mistura('#8E98A8', '#8C8371', random.random()), r=.035)
    marco(-1.55, -1.45, 0, 1.0)
    # ânforas
    anfora(2.15, -1.3, 0, .9)
    with grupo(2.8, -1.5, .28, (0, 82, 20)): anfora(0, 0, -.6, .85)
    for x, y, s in ((-3.0, -1.6, .55), (3.0, .0, .6), (-.95, 1.85, .6), (1.0, 1.95, .55), (3.05, -1.9, .45)): oliveira(x, y, 0, s)
    parte('ponte', 'ponte', (.32, -.76, .7), 'Permitia atravessar rios, como a ponte de Trajano em Chaves.')
    parte('templo', 'templo', (-2.55, .42, .28), 'Edifício religioso, como o templo romano de Évora.')
    parte('mosaico', 'mosaico', (2.05, .65, .14), 'Desenho feito com pedrinhas, como em Conímbriga.')
    parte('estrada', 'estrada', (-2.75, -.45, .12), 'Via calcetada que ligava as cidades.')
    parte('marco', 'marco miliário', (-1.55, -1.65, .7), 'Indicava as distâncias ao longo das estradas.')
    parte('anfora', 'ânfora', (2.15, -1.6, .7), 'Vaso de barro para transportar azeite, vinho ou molhos de peixe.')


def disco_terra(r0, r1, z, a, cor, sem, amp=.16, n=120):
    """Anel de terra de contorno irregular (r0 e r1 são elipses: (rx, ry))."""
    def pts(r, s, k): return [((r[0] + k * ruido(math.cos(t) * 2.2 + s, math.sin(t) * 2.2, s)) * math.cos(t), (r[1] + k * ruido(math.cos(t) * 2.2 + s, math.sin(t) * 2.2, s)) * math.sin(t)) for t in (2 * math.pi * i / n for i in range(n))]
    forma(pts(r1, sem + 5, amp), a, cor, r=.03, z=z, furos=(pts(r0, sem, amp * 1.6)[::-1],), rug=.85, coat=0, sss=0)


@figura('mare-nostrum', 'O mar Mediterrâneo rodeado de terras romanas, com navios de carga e cidades.', fundo='#FBE9C8', elev=52, margem=.09)
def _():
    cilindro(0, 0, -.3, 1, .28, '#1F95D8', bis=.01, n=128, rug=.25).scale = (3.0, 2.0, 1)
    disco_terra((2.25, 1.3), (3.35, 2.3), -.3, .46, '#A9CE74', 2)
    for x, y, r in ((-1.2, -.1, 0), (.3, .55, 25), (1.25, -.35, 200), (-.1, -.65, 170)):
        barco(x, y, -.04, .42, r, 'creme', TELHA)
    for x, y in ((-.55, .2), (.75, .05), (-.9, -.55), (.9, .7)): tubo([(x - .18, y, -.01), (x, y + .045, -.01), (x + .18, y, -.01)], .018, '#BFE9FF')
    for cx, cy in ((-2.75, .25), (0, 1.75), (2.75, .2), (-.2, -1.72)):
        with grupo(cx, cy, .16):
            fachada(0, 0, 0, .25, 4, 4); casinha(-.45, -.05, 0, .25); casinha(.43, .05, 0, .25, rot=90); casinha(.15, -.3, 0, .2)
    for x, y, s in ((-2.2, 1.5, .4), (-1.45, 1.8, .35), (1.5, 1.75, .4), (2.3, 1.45, .35), (-2.3, -1.3, .4), (1.6, -1.65, .4), (2.4, -1.15, .3), (-1.4, -1.75, .3)): oliveira(x, y, .14, s)
    parte('mar', 'mare nostrum', (.15, .3, 0), '«O nosso mar»: o nome romano do Mediterrâneo.')
    parte('navio', 'navio de carga', (-1.2, -.25, .2), 'Levava cereais, azeite e vinho entre os portos.')
    parte('cidade', 'cidade portuária', (2.75, -.1, .28), 'Cidade junto ao mar, com porto e comércio.')
    parte('terras', 'terras do império', (1.9, -1.25, .17), 'Todas as margens do mar eram dominadas por Roma.')


# ===================== Cristianismo =====================
@figura('simbolos-cristaos', 'Símbolos dos primeiros cristãos numa parede de catacumba: peixe, âncora, pomba e monograma de Cristo.', fundo='#4A3B33', elev=7, azim=0, margem=.13, luz=1.2)
def _():
    random.seed(9); pedra(0, .35, -.2, 6.4, .5, 4.3, '#8F7058', r=.05)
    for i in range(46):
        x, z = random.uniform(-3.1, 3.1), random.uniform(0, 3.95); rocha(x, .15, z, random.uniform(.12, .25), '#8F7058', i, (1.4, .5, 1), '#765A45')
    for i, x in enumerate((-1.5, 1.5)):
        for z in (.1, 2.05):
            pedra(x, .02, z, 2.6, .3, 1.75, '#E9D6B0', r=.12)
    y, c = -.24, '#8C3B2A'
    def T(p, r=.085, raios=None, cor=c, suave=True): tubo([(a, y, b) for a, b in p], r, cor, raios=raios, suave=suave)
    # peixe
    cx, cz = -1.5, 2.95
    T([(cx + .95, cz - .42), (cx + .35, cz + .02), (cx - .2, cz + .42), (cx - .85, cz + .02)]); T([(cx + .95, cz + .42), (cx + .35, cz - .02), (cx - .2, cz - .42), (cx - .85, cz - .02)]); esfera(cx - .48, y, cz + .06, .085, c)
    # âncora
    cx, cz = 1.5, 2.9
    T([(cx, cz + .42), (cx, cz - .58)], suave=False); T([(cx - .38, cz + .26), (cx + .38, cz + .26)], suave=False); toro(cx, y, cz + .59, .15, .075, c, rot=(90, 0, 0))
    T([(cx - .62, cz - .18), (cx - .45, cz - .48), (cx, cz - .62), (cx + .45, cz - .48), (cx + .62, cz - .18)])
    for d in (1, -1): T([(cx + d * .44, cz - .22), (cx + d * .63, cz - .14), (cx + d * .68, cz - .36)], .07, suave=False)
    # pomba com ramo de oliveira
    cx, cz = -1.45, .98; p = '#FFFDF5'
    with grupo(cx, y, cz):
        forma([(-.9, .28), (-.42, .12), (-.2, .08), (.18, .14), (.3, .4), (.52, .48), (.68, .36), (.66, .24), (.55, .2), (.5, -.08), (.3, -.3), (-.1, -.38), (-.45, -.2), (-.95, -.14), (-.6, .02)], .16, p, r=.05, rot=(90, 0, 0), y=.08)
        forma([(-.28, .02), (-.55, .66), (-.18, .5), (-.02, .66), (.18, .3), (.22, -.04), (0, -.14)], .16, '#E6DCC8', r=.04, rot=(90, 0, 0), y=-.02)
        esfera(.5, -.12, .34, .045, 'preto'); cone(0, 0, 0, .06, .16, 'laranja', rot=(0, 100, 0)).location = (.66, -.02, .31)
        tubo([(.72, -.08, .27), (.88, -.08, .1), (.94, -.08, -.2)], .022, '#4C7A3A')
        for a, b, r in ((.83, .0, 40), (1.0, .07, -30), (.87, -.14, 40), (1.04, -.11, -35)): esfera(a, -.08, b, .09, '#5C9A45', esc=(1.4, .35, .55), rot=(0, r, 0))
    # monograma de Cristo (chi-ró)
    cx, cz = 1.5, .98
    toro(cx, y + .02, cz, .72, .05, '#B9813A', rot=(90, 0, 0))
    T([(cx, cz - .6), (cx, cz + .6)], suave=False); T([(cx - .42, cz - .42), (cx + .42, cz + .42)], suave=False); T([(cx - .42, cz + .42), (cx + .42, cz - .42)], suave=False)
    T([(cx, cz + .6), (cx + .22, cz + .6), (cx + .32, cz + .45), (cx + .22, cz + .3), (cx, cz + .3)], .075)
    parte('peixe', 'peixe', (-.55, -.33, 2.55), 'Sinal secreto para os cristãos se reconhecerem.')
    parte('ancora', 'âncora', (1.5, -.33, 2.35), 'Símbolo da esperança e da firmeza na fé.')
    parte('pomba', 'pomba', (-1.75, -.3, .75), 'Com um ramo de oliveira, representa a paz.')
    parte('monograma', 'monograma de Cristo', (1.05, -.3, .55), 'Junta as duas primeiras letras gregas da palavra Cristo.')


# ===================== Objetos soltos =====================
@objeto('coluna-dorica', 'coluna dórica', 'Doric column', 'une colonne dorique')
def _(): pedra(0, 0, -.12, .9, .9, .14, MARMORE); col(0, 0, 0, 2.1, .25, 'dorica', MARMORE, '#D09A45')
@objeto('coluna-jonica', 'coluna jónica', 'Ionic column', 'une colonne ionique')
def _(): col(0, 0, 0, 2.3, .23, 'jonica', MARMORE, '#D09A45')
@objeto('coluna-corintia', 'coluna coríntia', 'Corinthian column', 'une colonne corinthienne')
def _(): col(0, 0, 0, 2.4, .23, 'corintia', MARMORE, '#D09A45')


@objeto('anfora', 'ânfora', 'amphora', 'une amphore')
def _():
    anfora(0, 0, 0, 1.2)
    for z, r in ((.62, .385), (1.08, .395)): toro(0, 0, z, r, .022, VERNIZ)
    for i in range(14): a = i * math.pi / 7; esfera(.405 * math.cos(a), .405 * math.sin(a), .85, .07, VERNIZ, esc=(.6, .6, 1.5))


@objeto('elmo-grego', 'elmo grego', 'Greek helmet', 'un casque grec', azim=-22)
def _():
    k = dict(metal=.7, rug=.32)
    torno([(.5, 0), (.47, .18), (.5, .55), (.47, .85), (.34, 1.06), (.14, 1.17), (0, 1.19)], cor='ocre', **k)
    for d in (1, -1):
        esfera(d * .19, -.455, .6, .15, VERNIZ, esc=(1.15, .5, .62), rot=(0, d * -14, 0))
        tubo([(d * .02, -.505, .72), (d * .2, -.5, .76), (d * .4, -.36, .68)], .035, 'ocre', **k)
    forma([(-.09, .05), (.09, .05), (.16, .55), (-.16, .55)], .07, VERNIZ, r=.02, y=-.46, rot=(90, 0, 0)); caixa(0, -.52, .38, .1, .07, .36, 'ocre', r=.03, **k)
    toro(0, 0, .02, .5, .03, 'ocre', **k)
    pts = [(0, .42 * math.cos(a) * 1.25, 1.1 + .42 * math.sin(a)) for a in (math.radians(i * 15) for i in range(13))]
    tubo(pts, .07, 'ocre', **k)
    for i in range(17):
        a = math.radians(5 + i * 11); esfera(0, .62 * math.cos(a), 1.12 + .56 * math.sin(a), .13, '#C0392B', esc=(.6, 1, 1.1), rug=.8)
    for i in range(5): esfera(0, .64 + i * .03, 1.05 - i * .14, .12 - i * .008, '#C0392B', esc=(.6, 1, 1.2), rug=.8)


@objeto('coroa-louros', 'coroa de louros', 'laurel wreath', 'une couronne de laurier', elev=8, azim=0)
def _():
    for d in (1, -1):
        A = [math.radians(-90 + d * i * 16) for i in range(10)]
        tubo([(.85 * math.cos(a), 0, .9 + .85 * math.sin(a)) for a in A], .035, '#6B5A2A')
        for i, a in enumerate(A[1:]):
            for q, rr in ((1, 1.0), (-1, .71)):
                r = .85 + q * .11; esfera(r * math.cos(a), -.02, .9 + r * math.sin(a), .17, ('#4C9A44', '#6FB54E')[(i + (q > 0)) % 2], esc=(1.45, .3, .55), rot=(0, -math.degrees(a) - d * 90 + q * d * 32, 0))
    for d in (1, -1): tubo([(0, -.05, .05), (d * .14, -.08, -.16), (d * .3, -.06, -.3)], .05, '#C0392B', raios=[1, 1.2, .6])
    esfera(0, -.06, .05, .09, '#C0392B')


def mocho(x=0, y=0, z=0, s=1, c='#9C6B3F', claro='#E9CFA0', olho='amarelo', bico='laranja'):
    with grupo(x, y, z, esc=s):
        torno([(0, .08), (.3, .12), (.44, .35), (.43, .66), (.38, .92), (.34, 1.15), (.22, 1.3), (0, 1.34)], cor=c)
        esfera(0, -.27, .48, .3, claro, esc=(1, .6, 1.2))
        for d in (1, -1):
            esfera(d * .17, -.3, 1.0, .19, claro, esc=(1, .55, 1)); esfera(d * .17, -.39, 1.0, .12, olho, esc=(1, .55, 1)); esfera(d * .17, -.455, 1.0, .06, 'preto')
            cone(d * .25, 0, 1.2, .11, .28, c, rot=(0, d * 22, 0))
            esfera(d * .4, .02, .56, .2, mistura(c, 'preto', .2), esc=(.55, .9, 1.7), rot=(0, d * -12, 0))
            for q in (-.07, 0, .07): esfera(d * .17 + q, -.2, .07, .055, bico, esc=(.8, 1.8, .9))
        cone(0, -.45, .91, .07, .16, bico, rot=(180, 0, 0)).location = (0, -.43, .93)
        for i, j in ((-1, 0), (1, 0), (0, 1), (-.5, -1), (.5, -1)): tubo([(i * .09 - .04, -.45, .5 + j * .12), (i * .09, -.47, .47 + j * .12), (i * .09 + .04, -.45, .5 + j * .12)], .013, c)


@objeto('mocho', 'mocho', 'owl', 'un hibou', azim=-14)
def _(): mocho()


@objeto('moeda-atenas', 'moeda de Atenas', 'Athenian coin', 'une pièce athénienne', elev=6, azim=0)
def _():
    k = dict(metal=.75, rug=.34); p = '#D5DAE2'; s = '#AEB6C4'
    cilindro(0, .1, 1, 1.0, .2, p, rot=(90, 0, 0), bis=.06, n=96, **k)
    for i in range(44): a = i * math.pi / 22; esfera(.87 * math.cos(a), -.11, 1 + .87 * math.sin(a), .032, s, n=12, **k)
    with grupo(0, -.1, .42, (0, 0, 0), (.82, .3, .82)): mocho(0, 0, 0, 1, s, p, s, s)
    tubo([(-.72, -.13, .85), (-.55, -.13, 1.2), (-.52, -.13, 1.55)], .022, s, **k)
    for a, b, r in ((-.72, 1.1, -40), (-.45, 1.2, 40), (-.66, 1.38, -40), (-.4, 1.5, 40)): esfera(a, -.13, b, .1, s, esc=(1.35, .3, .55), rot=(0, r, 0), **k)


@objeto('papiro', 'papiro', 'papyrus', 'un papyrus', elev=38, azim=-12)
def _():
    caixa(0, 0, 0, 1.5, 1.3, .04, '#EBD49C', r=.01)
    for x in (-.82, .82):
        cilindro(x, .68, .13, .13, 1.36, '#D9BD7C', rot=(90, 0, 0), bis=.02)
        for y in (.82, -.82): cilindro(x, y, .13, .06, .14, 'madeirae', rot=(90, 0, 0), bis=.02); esfera(x, y - (.15 if y < 0 else 0), .13, .09, 'madeirae')
    random.seed(3)
    for i in range(8):
        x = -.55
        while x < .5:
            w = random.uniform(.08, .2); caixa(x + w / 2, .48 - i * .135, .04, w, .045, .012, '#5A3A28', r=.004); x += w + .05


@objeto('gladio', 'gládio', 'gladius', 'un glaive', elev=8, azim=-8)
def _():
    with grupo(0, 0, 1.1, (0, 40, 0)):
        k = dict(metal=.8, rug=.25)
        forma([(-.17, 0), (.17, 0), (.15, .55), (.17, 1.15), (0, 1.55), (-.17, 1.15), (-.15, .55)], .08, '#C6CFDB', r=.025, rot=(90, 0, 0), y=.04, **k); caixa(0, -.045, .05, .025, .02, 1.15, '#8E98A8', r=.006, **k)
        caixa(0, 0, -.12, .52, .2, .14, 'ocre', r=.05, **k); cilindro(0, 0, -.52, .085, .4, 'creme')
        for i in range(4): toro(0, 0, -.45 + i * .09, .087, .018, '#C9B48E')
        esfera(0, 0, -.62, .15, 'madeirae', esc=(1.1, 1, .9)); esfera(0, 0, -.77, .05, 'ocre', **k)


@objeto('escudo-romano', 'escudo romano', 'Roman shield', 'un bouclier romain', azim=-18)
def _():
    k = dict(metal=.6, rug=.45)
    arco([(.99, 0), (1.07, 0), (1.07, 1.95), (.99, 1.95)], -135, -45, 'ocre', n=32, **k)
    arco([(1.01, .1), (1.085, .1), (1.085, 1.85), (1.01, 1.85)], -131, -49, '#B32B25', n=32, rug=.45)
    esfera(0, -1.09, .975, .2, 'ocre', esc=(1, .7, 1), **k)
    for d in (1, -1):
        for e in (1, -1): tubo([(d * .17, -1.09, .975 + e * .11), (d * .42, -1.02, .975 + e * .4), (d * .55, -.95, .975 + e * .7)], .05, 'amarelo', raios=[1.2, 1, .3])
        cone(0, -1.09, .975 + d * .22, .08, .5, 'amarelo', rot=(0 if d > 0 else 180, 0, 0))


@objeto('mosaico', 'mosaico', 'mosaic', 'une mosaïque', elev=50, azim=-18)
def _():
    pedra(0, 0, 0, 1.95, 1.95, .14, '#8C7454'); random.seed(2)
    for i in range(13):
        for j in range(13):
            u, v = (i - 6) / 6, (j - 6) / 6; d = math.hypot(u, v); a = math.atan2(v, u)
            c = '#1F3A68' if max(abs(u), abs(v)) > .9 else '#F3E3BE' if d > .78 else '#B5432F' if d > .62 else '#E9A93A' if d < .18 else '#2E8B7A' if d < .34 + .24 * abs(math.cos(2 * a)) ** 3 else '#F3E3BE'
            pedra((i - 6) * .141, (j - 6) * .141, .13, .126, .126, .07 + random.random() * .012, c, r=.012)


@objeto('lucerna', 'lucerna', 'oil lamp', 'une lampe à huile', elev=22, azim=-25)
def _():
    c = '#C9713F'
    torno([(0, 0), (.42, 0), (.5, .06), (.66, .24), (.6, .42), (.3, .48), (.22, .42), (0, .4)], cor=c)
    tubo([(.4, 0, .25), (.8, 0, .28), (1.02, 0, .32)], .2, c, raios=[1.2, .85, .85])
    cilindro(1.04, 0, .42, .07, .08, VERNIZ); cone(1.04, 0, .48, .11, .4, 'laranja', emis=3); cone(1.04, 0, .5, .055, .22, 'amarelo', emis=5)
    tubo([(-.55, 0, .36), (-.88, 0, .5), (-.9, 0, .2), (-.6, 0, .16)], .075, c)
    toro(0, 0, .47, .27, .035, mistura(c, 'preto', .2))
    for i in range(12): a = i * math.pi / 6; esfera(.45 * math.cos(a), .45 * math.sin(a), .46, .045, mistura(c, 'preto', .2))


@objeto('mascara-teatro', 'máscara de teatro', 'theatre mask', 'un masque de théâtre', elev=6, azim=-12)
def _():
    c = '#F1DDB6'
    torno([(0, 0), (.3, .06), (.55, .35), (.66, .8), (.64, 1.2), (.5, 1.5), (.25, 1.66), (0, 1.7)], cor=c, esc=(1, .55, 1))
    for d in (1, -1):
        esfera(d * .25, -.33, 1.02, .15, VERNIZ, esc=(1.1, .5, .85))
        tubo([(d * .08, -.4, 1.2), (d * .26, -.4, 1.34), (d * .46, -.33, 1.24)], .055, '#8A5A32')
    forma([(-.38, .52), (-.2, .44), (0, .41), (.2, .44), (.38, .52), (.3, .26), (0, .14), (-.3, .26)], .14, VERNIZ, r=.04, y=-.3, rot=(90, 0, 0), suave=True)
    tubo([(x, -.4, z) for x, z in ((-.38, .52), (0, .42), (.38, .52), (.29, .25), (0, .14), (-.29, .25))], .045, '#C0503A', fechado=True)
    torno([(0, 0), (.06, .03), (.045, .25), (0, .36)], 0, -.37, .68, c)
    for i in range(13): a = math.radians(-6 + i * 16); esfera(.66 * math.cos(a), -.05, 1.02 + .66 * math.sin(a), .15, '#8A5A32', rug=.7)
    for d in (1, -1):
        for k in range(3): esfera(d * (.66 + .02 * k), 0, .8 - k * .2, .12, '#8A5A32')


@objeto('trirreme', 'trirreme', 'trireme', 'une trière', elev=12, azim=-12)
def _():
    with grupo(0, .25, 0, (90, 0, 0)): forma([(-1.6, 1.05), (-1.3, .5), (-1.0, .2), (1.2, .2), (1.45, .32), (2.0, .3), (1.45, .5), (1.35, .72), (1.2, .55), (-1.0, .55), (-1.25, .72), (-1.38, 1.0)], .5, 'madeira', r=.09)
    cone(0, 0, 0, .1, .35, 'ocre', rot=(0, 90, 0), metal=.7).location = (1.92, 0, .32)
    caixa(0, -.27, .46, 2.3, .06, .08, TELHA, r=.02)
    esfera(1.25, -.28, .45, .09, 'branco'); esfera(1.26, -.35, .45, .045, 'preto')
    for k, z in enumerate((.42, .33, .24)):
        for i in range(8): x = -.95 + i * .27 + k * .09; tubo([(x, -.28, z), (x - .25 - k * .04, -.5 - k * .1, -.12)], .022, 'madeirae', suave=False); esfera(x - .25 - k * .04, -.5 - k * .1, -.12, .05, 'creme', esc=(.7, .5, 1.6), rot=(0, 30, 0))
    cilindro(.05, 0, .55, .045, 1.35, 'madeirae'); cilindro(-.6, 0, 1.82, .035, 1.3, 'madeirae', rot=(0, 90, 0))
    for i in range(6): caixa(-.45 + i * .2, -.07, .95, .2, .04, .86, ('creme', TELHA)[i % 2], r=.012)


@figura('fontes-historicas', 'Uma mesa de museu com fontes históricas: ânfora, moeda, pedra com inscrição, rolo de papiro, mosaico e estátua.', fundo='#CFE3FF', elev=30, azim=0, margem=.11)
def _():
    pedra(0, 0, -.3, 6.4, 3.9, .24, 'madeira', r=.08); pedra(0, 0, -.07, 6.0, 3.5, .07, '#2F6F73', r=.03)
    for x in (-2.9, 2.9):
        for y in (-1.65, 1.65): pedra(x, y, -1.0, .24, .24, .72, 'madeirae')
    # ânfora
    cilindro(-2.0, .7, 0, .42, .12, '#E9DCC0'); anfora(-2.0, .7, .1, 1.15)
    for z in (.72, 1.12): toro(-2.0, .7, z, .385, .022, VERNIZ)
    # estátua de mármore
    pedra(0, .95, 0, .75, .65, .42, '#C9B48E'); pessoa(0, .95, .42, 1.2, '#F4F1EA', '#F4F1EA', '#E4E0D6', manto='#D9D5CA', maos=((-.34, -.14, .55), (.42, -.18, 1.0)))
    for d in (1, -1): esfera(d * .108, .95 - .3, .42 + 1.344, .03, '#8E8A80', esc=(1, .6, 1.2))
    # pedra com inscrição: traços que lembram escrita
    random.seed(11)
    with grupo(2.0, .8, 0, (0, 0, -8)):
        pedra(0, 0, 0, 1.3, .55, .14, '#8F8A80'); pedra(0, 0, .12, 1.1, .3, 1.35, '#BDB6A8', r=.05); cilindro(0, .15, 1.47, .55, .3, '#BDB6A8', rot=(90, 0, 0), bis=.04, rug=.85)
        for i in range(7):
            x = -.43
            while x < .4:
                z = 1.47 - i * .17
                for q in range(random.randint(1, 3)):
                    a = random.choice((0, 0, 90, 45, -45)); caixa(x + q * .012, -.17, z + random.uniform(-.02, .02), .022, .025, .1, '#4A443A', r=.004, rot=(0, a, 0)) if a in (0,) else caixa(x + q * .012 - .03 * (a == 90), -.17, z + .04, .022, .025, .085, '#4A443A', r=.004, rot=(0, a, 0))
                x += random.uniform(.1, .14)
    # moeda num suporte
    pedra(-2.1, -.95, 0, .9, .6, .14, '#7A1F2B')
    with grupo(-2.1, -.95, .1, esc=.6):
        k = dict(metal=.75, rug=.34)
        cilindro(0, .1, 1, 1.0, .2, '#D5DAE2', rot=(90, 0, 0), bis=.06, n=96, **k)
        for i in range(36): a = i * math.pi / 18; esfera(.86 * math.cos(a), -.11, 1 + .86 * math.sin(a), .045, '#AEB6C4', n=12, **k)
        with grupo(0, -.1, .42, esc=(.82, .3, .82)): mocho(0, 0, 0, 1, '#AEB6C4', '#D5DAE2', '#AEB6C4', '#AEB6C4')
    # mosaico com um peixe
    with grupo(0, -.8, .05, (14, 0, 0)):
        pedra(0, 0, 0, 1.62, 1.26, .08, '#8C7454')
        for i in range(21):
            for j in range(15):
                u, v = (i - 10) * .072, (j - 7) * .077
                c = '#1F3A68' if abs(i - 10) == 10 or abs(j - 7) == 7 else '#D9532F' if ((u + .14) / .45) ** 2 + (v / .33) ** 2 < 1 or .2 < u < .58 and abs(v) < (u - .2) * .95 else '#BFE3F0'
                if abs(u + .4) < .07 and abs(v - .08) < .07: c = '#1C2536'
                pedra(u, v, .07, .064, .069, .05, c, r=.006)
    # rolo de papiro meio aberto
    with grupo(2.05, -.9, 0, (0, 0, 10)):
        caixa(0, 0, .03, 1.15, 1.05, .035, '#EBD49C', r=.008)
        for x in (-.62, .62):
            cilindro(x, .54, .15, .13, 1.08, '#D9BD7C', rot=(90, 0, 0), bis=.02)
            for y in (.66, -.66): cilindro(x, y + .06, .15, .055, .12, 'madeirae', rot=(90, 0, 0), bis=.02)
        for i in range(6):
            x = -.42
            while x < .36:
                w = random.uniform(.06, .15); caixa(x + w / 2, .36 - i * .145, .066, w, .05, .012, '#4A2E20', r=.004); x += w + .045
    parte('anfora', 'ânfora', (-2.0, .28, .9), 'Fonte material: mostra o que se guardava e transportava.')
    parte('moeda', 'moeda', (-2.1, -1.06, .7), 'Fonte material: mostra os símbolos e o comércio de um povo.')
    parte('inscricao', 'pedra com inscrição', (2.0, .6, .85), 'Fonte escrita: pode registar leis, nomes e datas.')
    parte('papiro', 'rolo de papiro', (2.05, -.9, .09), 'Fonte escrita: conta acontecimentos, leis ou ideias.')
    parte('mosaico', 'mosaico', (.1, -.85, .2), 'Fonte iconográfica: as imagens mostram animais, pessoas e costumes.')
    parte('estatua', 'estátua', (0, .6, 1.0), 'Fonte iconográfica: mostra como se vestiam e quem homenageavam.')
