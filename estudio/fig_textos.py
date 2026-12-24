# Ilustrações dos textos de leitura e das propostas de escrita (3.º e 7.º anos). Nenhuma dá a resposta às perguntas nem mostra o fim.
from figuras import *
from figuras import _obj_, _bm_
from personagens import av_coelho

F = dict(tam=(1040, 680), margem=.04, chao=-.22)
MENINA = dict(cor='coral', cabelo='madeirae', longo=True)
MENINO = dict(cor='azul', cabelo='#3A2A22')


def luzp(x, y, z, cor='#FFD27A', e=60, r=.2):
    l = bpy.data.lights.new('p', 'POINT'); l.energy = e; l.color = rgb(cor); l.shadow_soft_size = r
    o = bpy.data.objects.new('p', l); bpy.context.scene.collection.objects.link(o); o.location = (x, y, z)


def chao(l, p, cor, x=0, y=0, z=0, **k): return caixa(x, y, z - .22, l, p, .22, cor, r=.09, rug=.85, coat=0, sss=0, **k)


def gente(x, y, z=0, s=1, cor='azul', pele='pele1', cabelo='madeirae', longo=False, rot=0, bc='sorriso', bra=(18, 18), fr=(0, 0), olhar=0, inc=0):
    """Boneco com braços: bra = abertura (0 em baixo, 160 no ar), fr = para a frente."""
    with grupo(x, y, z, (inc, 0, rot), s) as g:
        boneco(0, 0, 0, 1, cor, pele, cabelo, longo, olhos=False)
        for d in (1, -1): esfera(d * .1 + olhar, -.278, 1.03, .036, 'preto', esc=(1, .6, 1.25)); esfera(d * .175, -.245, .94, .042, 'rosac', esc=(1, .4, .7))
        boca(bc, -.3, .91, .07)
        for i, d in enumerate((1, -1)):
            with grupo(d * .2, -.02, .66, (-fr[i], -d * bra[i], 0)): tubo([(0, 0, 0), (d * .1, -.02, -.3)], .075, cor); esfera(d * .11, -.025, -.35, .08, pele)
    return g


def janela(x, y, z, l, a, ceu='#1B2A56', cx='creme', **k):
    """Janela de pé, virada para a câmara; o que se vê lá fora desenha-se depois, à frente do vidro."""
    caixa(x, y, z, l, .1, a, ceu, r=.02, **k)
    for dx in (-l / 2, 0, l / 2): caixa(x + dx, y - .1, z - .05, .09, .14, a + .1, cx, r=.03)
    for dz in (-.05, a / 2, a - .03): caixa(x, y - .1, z + dz, l + .14, .14, .09, cx, r=.03)


def laranja(x, y, z, r=.13): esfera(x, y, z, r, 'laranja', rug=.6); esfera(x, y - .02, z + r * .95, r * .14, 'verdee')
def couve(x, y, z, r=.2): esfera(x, y, z, r, '#7CC46A', rug=.8, coat=0); [esfera(x + d * r * .7, y - .05, z - r * .15, r * .6, '#4FA85A', esc=(.7, .7, 1), rug=.8, coat=0) for d in (1, -1)]


def banca(x, y, z=0, s=1, toldo='coral'):
    with grupo(x, y, z, esc=s):
        for d in (-.9, .9): cilindro(d, .3, 0, .05, 1.9, 'madeirae')
        caixa(0, 0, .55, 2.1, .9, .14, 'madeira'); [caixa(d, -.2, 0, .12, .12, .56, 'madeirae') for d in (-.9, .9)]
        for i in range(7): caixa(-.9 + i * .3, .05, 1.85, .3, .9, .1, toldo if i % 2 else 'branco', rot=(14, 0, 0)); cilindro(-.9 + i * .3, -.4, 1.72, .15, .08, toldo if i % 2 else 'branco', rot=(100, 0, 0))


# ---------- 3.º ano: histórias ----------
@figura('texto-chapeu', 'Num dia de vento, uma menina corre atrás de um chapéu que foge pelo mercado.', fundo='#BFE3FF', elev=13, **F)
def _():
    chao(7, 2.8, '#D9C3A0')
    banca(-2.2, .6, 0, 1, 'verde')
    for i in range(4):
        for j in range(3 - i // 2): laranja(-2.85 + i * .3 + j * .13, .35, .82 + j * .2)
    for i in range(3): couve(-1.85 + i * .34, .5, .88, .17)
    with grupo(-.25, -.35, .05, (0, 12, 0)): gente(0, 0, 0, 1.3, bra=(55, 110), bc='aberta', olhar=.04, **MENINA)
    with grupo(1.9, -.2, 2.05, (8, 24, 0)):
        cilindro(0, 0, 0, .62, .07, '#8A5A32', rug=.8); torno([(.37, .06), (.35, .36), (.24, .46), (0, .44)], cor='#8A5A32', rug=.8); toro(0, 0, .13, .365, .045, '#4A2F1C')
    for z0, x0 in ((2.45, .55), (2.02, .35), (1.55, .75)): tubo([(x0, -.2, z0), (x0 + .4, -.2, z0 + .08), (x0 + .75, -.2, z0 + .02)], .025, 'branco', raios=[.2, 1, .5])
    for i, (x, z) in enumerate(((.9, .75), (2.45, 1.15), (-.9, 2.35), (2.9, 2.6), (1.55, .25), (-1.2, 1.75))): esfera(x, -.3, z, .11, ('laranja', 'verde', 'amarelo')[i % 3], esc=(1.4, .25, .8), rot=(0, i * 47, 0))
    casa(2.6, .85, 0, 1.15, 'creme', 'coral'); arvore(1.3, 1.0, 1.25, 0)


@figura('texto-bolo-3', 'Um menino olha espantado para um bolo de laranja a que falta uma fatia.', fundo='#FFE3B8', elev=20, **F)
def _():
    chao(5.6, 2.8, '#C98B52')
    janela(-1.55, 1.2, .9, 1.5, 1.5, '#9FD6FF')
    caixa(.35, -.1, .82, 2.7, 1.5, .14, '#E0A868', r=.06)
    for dx in (-.85, 1.55): [cilindro(dx, -.1 + dy, 0, .08, .84, 'madeirae') for dy in (-.55, .55)]
    prato(.45, -.2, .96, .88, 'branco')
    k = dict(rug=.7, coat=.05); perf = [(0, 0), (.62, 0), (.62, .46), (0, .46)]
    with grupo(.45, -.2, 1.03):
        for a0 in range(0, 300, 60):
            with grupo(0, 0, 0, (0, 0, a0 + 295)):
                P = [(0, 0)] + [(.62 * math.cos(math.radians(t)), .62 * math.sin(math.radians(t))) for t in range(0, 61, 6)]
                forma(P, .46, '#FFC45C', r=.015, **k); forma(P, .1, '#FF8F1F', r=.03, z=.46); esfera(.42, .25, .6, .075, 'laranja', esc=(1, 1, .6))
    for i in range(9): esfera(-.55 + .12 * math.sin(i * 2.4) + i * .035, -.65 + .1 * math.cos(i * 3.1), .99, .025 + .012 * (i % 3), '#E8A84A', rug=.9)
    gente(-1.6, -.45, 0, 1.45, bc='aberta', bra=(95, 95), fr=(35, 35), olhar=.05, **MENINO)
    cilindro(2.3, .55, 0, .3, .5, 'turq'); [couve(2.3, .55, .62, .2)]


@figura('texto-garrafa', 'Uma menina segura uma garrafa com um papel enrolado, na praia ao pôr do sol.', fundo='#FFC48A', elev=15, **F)
def _():
    chao(6.4, 2.0, 'areia', y=-.5)
    caixa(0, 1.15, -.22, 6.4, 1.4, .2, 'agua', r=.05, rug=.15)
    for y, c in ((.52, 'branco'), (1.0, 'turqc')): tubo([(-3.1 + i * .5, y + .09 * (i % 2), 0) for i in range(13)], .06, c)
    esfera(1.7, 2.1, .55, .75, '#FFD24A', emis=1.6)
    gente(-1.3, -.55, 0, 1.55, cor='turq', pele='pele2', cabelo='#3A2A22', longo=True, bra=(22, 22), fr=(85, 85), bc='sorriso', olhar=.05)
    with grupo(-1.85, -1.2, .65, (0, 80, 0), 1.0):
        torno([(0, 0), (.27, .02), (.29, .1), (.29, .75), (.11, .98), (.11, 1.22), (.135, 1.26), (0, 1.26)], cor='#3FC79A', alfa=.4, rug=.05, coat=0, sss=0)
        cilindro(0, 0, .14, .13, .55, 'creme', rot=(0, 0, 0)); toro(0, 0, .42, .135, .022, 'coral'); cilindro(0, 0, 1.22, .1, .17, 'madeira')
    with grupo(2.1, -.6, 0): esfera(0, 0, .06, .2, 'coral', esc=(1.3, 1, .3)); [esfera(.26 * math.cos(a), .2 * math.sin(a), .05, .07, 'coral', esc=(1, 1, .4)) for a in (0, 1.25, 2.5, 3.8, 5)]
    for x, y, c in ((.9, -1.1, 'rosac'), (-2.6, -.1, 'branco'), (2.8, -.05, 'creme')): esfera(x, y, .06, .15, c, esc=(1.2, 1, .45))
    arvore(-2.7, .1, 2.0, 0, 'palmeira', 'verdee')


@figura('texto-sotao', 'Num sótão à noite, entre caixas, um balde mexe-se sozinho.', fundo='#141F42', elev=13, luz=.45, **F)
def _():
    chao(6.4, 2.6, '#7A5236')
    for i in range(7): caixa(-2.75 + i * .92, 0, .001, .03, 2.55, .012, '#4A2F1C', r=.004)
    for d in (1, -1): tubo([(d * 3.2, .9, .5), (0, .9, 3.5)], .12, '#5A3A26')
    caixa(0, .95, 2.45, 2.1, .14, .16, '#5A3A26')
    for x, y, z, l in ((-2.1, .45, 0, .95), (-2.0, .45, .8, .62), (2.25, .6, 0, .8), (1.55, .8, 0, .6)):
        caixa(x, y, z, l, l * .8, l * .84, '#C99A62', r=.04, rot=(0, 0, 8 if z else -4)); caixa(x, y - l * .41, z + l * .35, l * .18, .03, l * .5, '#F1D9A8', r=.008)
    with grupo(-.05, -.2, .1, (0, -15, 0)):
        torno([(0, 0), (.45, 0), (.6, .85), (.66, .9), (.64, .96), (0, .96)][::-1], cor='#C9D6E8', suave=False, metal=.55, rug=.32)
        for z in (.3, .62): toro(0, 0, .96 - z, .6 - z * .16, .028, '#8494AE', metal=.6, rug=.35)
        tubo([(-.66, 0, .08), (-.75, -.35, -.02), (0, -.68, .02), (.75, -.35, -.02), (.66, 0, .08)], .028, 'cinzae')
    for x, z, s in ((-.95, .55, 1), (1.0, .8, -1)):
        for i in range(3): tubo([(x - s * .12 * i, -.3, z - .25 - i * .06), (x - s * (.12 * i + .14), -.3, z + .05), (x - s * .12 * i, -.3, z + .35 + i * .06)], .022, 'amareloc', emis=1.2)
    cilindro(0, 1.3, 2.3, .62, .1, '#24427A', rot=(90, 0, 0), emis=.5); toro(0, 1.19, 2.3, .63, .06, '#8A5A32', rot=(90, 0, 0))
    esfera(.2, 1.14, 2.45, .2, '#FFF3C4', emis=2.5); esfera(.31, 1.11, 2.52, .17, '#24427A', emis=.5)
    for x, z in ((-.3, 2.5), (-.15, 1.98), (.25, 2.0)): estrela(x, 1.15, z, .06, 'amareloc')
    luzp(-1.0, -1.7, 1.3, '#FFC861', 90, .25); luzp(.2, .7, 2.2, '#8FB6FF', 40)
    cilindro(2.7, -.5, 0, .04, .5, '#5A3A26')


# ---------- 3.º ano: textos para informar ----------
@figura('texto-noticia', 'Um parque junto a um ribeiro com árvores acabadas de plantar, uma pá e um regador.', fundo='#BFE3FF', elev=19, **F)
def _():
    chao(6.6, 3.2, 'relva')
    caixa(0, .95, -.1, 6.62, .65, .12, 'agua', r=.02, rug=.12)
    def nova_arv(x, y, h):
        esfera(x, y, .0, .4, 'terra', esc=(1, 1, .28), rug=1, coat=0); tubo([(x, y, 0), (x + .03, y, h * .55), (x, y, h)], .05, 'madeirae')
        for a, c, r in ((0, h + .12, .26), (-.2, h - .08, .17), (.2, h - .02, .18)): esfera(x + a, y, c, r, 'verde', rug=.75, coat=0)
    nova_arv(-1.9, -.1, 1.15); nova_arv(.05, -.45, 1.4); nova_arv(1.8, .1, 1.05)
    with grupo(-.95, -.9, .0, (0, 16, 0)):
        cilindro(0, 0, .4, .055, .95, 'madeira'); caixa(0, 0, 0, .38, .08, .44, 'cinza', r=.09, metal=.7, rug=.3); tubo([(-.16, 0, 1.36), (.16, 0, 1.36)], .055, 'coral')
    with grupo(1.15, -.85, 0, (0, 0, 12)):
        cilindro(0, 0, 0, .34, .55, 'azul', r2=.3, bis=.08); tubo([(.28, 0, .15), (.7, 0, .55)], .07, 'azul'); cone(.7, 0, .55, .15, .18, 'azul', rot=(0, -130, 0)); tubo([(-.25, 0, .5), (-.55, 0, .45), (-.45, 0, .15), (-.3, 0, .12)], .045, 'azul'); toro(0, 0, .56, .2, .04, 'azule')
    arvore(-2.8, 1.45, 1.5); arvore(2.75, 1.45, 1.8); arvore(1.3, 1.5, 1.1)
    for x, y in ((-2.5, -.9), (2.6, -.7), (.8, .2), (-1.0, .3)):
        for i in range(5): a = i * 1.256; esfera(x + .09 * math.cos(a), y + .09 * math.sin(a), .07, .06, 'branco', esc=(1, 1, .5))
        esfera(x, y, .09, .05, 'amarelo')
    nuvem(-1.9, 1.6, 2.6, .8); nuvem(1.6, 1.6, 2.9, .6)


@figura('texto-carta', 'Numa manhã de geada, uma menina escreve uma carta à mesa, junto à janela.', fundo='#CFE6FF', elev=21, **F)
def _():
    chao(5.8, 2.8, '#B77F4C')
    janela(1.35, 1.0, .9, 2.2, 1.75, '#9CCBF2')
    for x, h in ((.75, .5), (1.9, .65)): arvore(x, .9, h, .95, 'pinheiro', '#8FB9C9')
    caixa(1.35, .84, .9, 2.1, .1, .14, 'branco', r=.06)
    for i in range(26): esfera(.35 + (i * .77) % 2.0, .83, 1.1 + (i * .53) % 1.45, .028, 'branco', emis=.8)
    caixa(-.35, -.25, .78, 3.3, 1.4, .13, '#E0A868', r=.05); [cilindro(x, y, 0, .08, .8, 'madeirae') for x in (-1.8, 1.1) for y in (-.8, .3)]
    gente(-1.2, .45, .2, 1.6, cor='violeta', cabelo='#A5552A', longo=True, bra=(12, 25), fr=(50, 60), olhar=.03)
    nota(-.55, -.45, .92, .85, 1.0, 'branco', (0, 0, -8), 6, 'azulc', None)
    lapis(-.02, -.62, 1.08, .55, 'coral', rot=(0, 62, -20), r=.055)
    with grupo(.65, -.4, .93, (0, 0, 14)):
        caixa(0, 0, 0, .72, .5, .05, 'creme', r=.015); tubo([(-.34, .23, .055), (0, -.02, .055), (.34, .23, .055)], .012, 'ocre'); caixa(.23, -.12, .05, .15, .17, .012, 'coral', r=.004)
    cilindro(-1.75, -.55, .91, .17, .32, 'coral'); toro(-1.95, -.55, 1.07, .09, .028, 'coral', rot=(90, 0, 0))
    with grupo(-2.45, .7, 0): cilindro(0, 0, 0, .25, .4, 'turq'); [esfera(x, 0, z, r, 'verdee', rug=.8) for x, z, r in ((0, .75, .3), (.18, .55, .2), (-.18, .58, .2))]


@figura('texto-receita', 'Uma bancada de cozinha com fruta, iogurte e espetadas de fruta.', fundo='#CDEFD9', elev=30, **F)
def _():
    chao(5.8, 3.0, '#E8C08A')
    prato(.35, -.4, 0, 1.25, 'branco')
    for k, (x, y, g) in enumerate(((-.05, -.65, 24), (.45, -.2, 14))):
        with grupo(x, y, .28, (0, 0, g)):
            tubo([(-1.1, 0, 0), (1.15, 0, 0)], .028, 'madeira', suave=False)
            for i, t in enumerate(('m', 'b', 'u', 'a', 'm') if k else ('b', 'm', 'a', 'u', 'b')):
                px = -.68 + i * .36
                if t == 'm': cone(px - .16, 0, 0, .19, .34, '#E8303F', bis=.09, rot=(0, -90, 0)).location.x = px + .16; esfera(px - .17, 0, 0, .09, 'verde', esc=(.5, 1.4, 1.4))
                elif t == 'b': cilindro(px - .09, 0, 0, .19, .18, '#FFF0B0', bis=.05, rot=(0, 90, 0))
                elif t == 'u': esfera(px, 0, 0, .17, '#8A4FC0', rug=.25)
                else: caixa(px, 0, -.16, .28, .32, .32, '#F4F6C0', r=.07); caixa(px, 0, .15, .29, .33, .05, 'coral', r=.02)
    for i in range(3):
        with grupo(-2.2 + i * .12, .35 + i * .12, .15 + i * .09, (0, 0, -20 + i * 18)): tubo([(-.55, 0, .1), (-.2, -.12, 0), (.25, -.12, 0), (.6, .02, .14)], .14, 'amarelo', raios=[.45, 1.05, 1, .35]); esfera(.62, .025, .15, .05, 'madeirae')
    maca(2.2, .5, 0, 1.15, 'coral')
    for i, (x, z) in enumerate(((0, 0), (.24, 0), (-.24, 0), (.12, .2), (-.12, .2), (0, .4), (.36, .2))): esfera(2.15 + x, -.55, .16 + z, .15, '#7FC24A', rug=.25)
    with grupo(-.7, .8, 0): cilindro(0, 0, 0, .34, .6, 'branco', r2=.4); toro(0, 0, .6, .4, .035, 'azul'); cilindro(0, 0, .58, .37, .03, 'creme'); cilindro(0, -.01, .2, .375, .2, 'azulc', r2=.39)
    with grupo(.95, .8, 0): torno([(0, 0), (.3, 0), (.62, .42), (.66, .46), (.6, .45), (0, .2)], cor='turq'); [esfera(x, y, .42, .19, '#E8303F') for x, y in ((-.2, 0), (.2, -.05), (0, .2))]


@figura('texto-convite', 'Pilhas de livros, um livro aberto, bandeirinhas e balões de festa.', fundo='#E4D6FF', elev=16, **F)
def _():
    chao(6.0, 2.6, '#B9A2F0')
    for x, y, cs in ((-1.95, .1, ('coral', 'turq', 'amarelo', 'azul', 'verde')), (1.95, .25, ('violeta', 'laranja', 'rosa'))):
        for i, c in enumerate(cs): livro(x, y, i * .27, .95, c, rot=(0, 0, (i % 3 - 1) * 11), aberto=False)
    livro(0, -.35, .75, 1.05, 'coral', rot=(52, 0, 0)); caixa(0, .05, 0, .8, .5, .5, 'madeira')
    for x, z, s, c in ((-.55, 1.75, .17, 'amarelo'), (.15, 2.15, .24, 'laranja'), (.75, 1.7, .13, 'coral')): estrela(x, -.3, z, s, c)
    for x, z, c in ((-2.65, 2.35, 'coral'), (-2.05, 2.75, 'azul'), (2.55, 2.45, 'verde'), (2.05, 2.0, 'amarelo')):
        esfera(x, .5, z, .34, c, esc=(1, 1, 1.2), rug=.2); cone(x, .5, z - .52, .08, .12, c); tubo([(x, .5, z - .5), (x + .1, .5, z - .9), (x * .9, .4, .6)], .009, 'tinta')
    P = [(-1.6 + i * .32, .75, 3.0 - .42 * math.sin(math.pi * i / 10)) for i in range(11)]; tubo(P, .015, 'tinta')
    for i, p in enumerate(P[1:-1]): forma([(-.13, 0), (.13, 0), (0, -.32)], .05, ('coral', 'amarelo', 'turq')[i % 3], r=.015, x=p[0], y=p[1], z=p[2], rot=(90, 0, 0))


# ---------- 7.º ano: português ----------
@figura('texto-farol', 'Uma chave grande e ferrugenta numa lata de bolachas; pela janela vê-se um farol no mar bravo.', fundo='#3B4A6B', elev=16, luz=.7, **F)
def _():
    chao(6.0, 2.6, '#8A5A32')
    janela(.55, 1.05, .55, 3.4, 2.3, '#33456E', 'creme', emis=.25)
    for z, c in ((.8, '#1F6E8E'), (1.05, '#2A86A6')): tubo([(-1.0 + i * .26, .9 - (z < 1) * .06, z + .13 * (i % 2)) for i in range(13)], .14, c, emis=.2)
    for i, (r, c) in enumerate(((.24, 'branco'), (.215, 'coral'), (.19, 'branco'), (.165, 'coral'))): cilindro(1.5, .88, 1.12 + i * .24, r, .25, c, r2=r - .025, emis=.15)
    cilindro(1.5, .88, 2.1, .13, .2, 'amarelo', emis=3); cone(1.5, .88, 2.3, .19, .18, 'coral')
    tubo([(1.35, .84, 2.2), (.0, .84, 2.55)], .09, '#FFE89A', raios=[.3, 1.4], emis=1, alfa=.5)
    for i in range(34): x, z = -1.0 + (i * .83) % 3.1, .75 + (i * .47) % 1.9; tubo([(x, .8, z), (x - .07, .8, z - .2)], .008, 'gelo', suave=False, emis=.6)
    with grupo(-1.55, -.35, 0):
        torno([(0, 0), (.72, 0), (.74, .42), (.68, .42), (.66, .08), (0, .08)], cor='azul', suave=False, metal=.3, rug=.3); toro(0, 0, .2, .73, .035, 'amarelo'); cilindro(0, 0, .06, .66, .03, 'gelo')
        for x, y in ((-.28, .15), (.25, .2), (.3, -.25)): bolacha(x, y, .1, .24, rot=(8, -6, 0))
    with grupo(.55, -.8, .47, (0, -4, 0), 1.2):
        k = dict(metal=.75, rug=.55, grao=.25); toro(-.85, 0, 0, .31, .09, '#A8582A', rot=(90, 0, 0), **k); tubo([(-.55, 0, 0), (.95, 0, 0)], .09, '#B4642F', suave=False, **k); toro(-.45, 0, 0, .1, .045, '#8A4520', rot=(0, 90, 0), **k)
        for x, a in ((.62, .42), (.87, .3)): caixa(x, 0, -a, .15, .13, a, '#A8582A', r=.03, **k)
    luzp(-2.4, -1.2, 1.8, '#FFC861', 70)


@figura('texto-mercado', 'Uma banca de fruta e legumes no mercado, ao nascer do sol; um rapaz passa de cabeça baixa.', fundo='#FFCF9E', elev=14, **F)
def _():
    chao(6.8, 2.8, '#BFAFA0')
    esfera(-2.4, 2.4, 1.3, .65, '#FFD24A', emis=1.5)
    banca(.55, .1, 0, 1.25, 'coral')
    for j, (x0, f) in enumerate(((-.45, 'm'), (.55, 'c'), (1.55, 'l'))):
        caixa(x0, -.15, .86, .85, .65, .22, 'madeirae', r=.03)
        for i in range(6):
            x, y, z = x0 - .24 + (i % 3) * .24, -.3 + (i // 3) * .25, 1.12 + (i // 3) * .08
            if f == 'c': couve(x, y, z, .12)
            elif f == 'l': laranja(x, y, z, .13)
            else: esfera(x, y, z, .13, 'coral' if i % 2 else 'verde', rug=.35)
    with grupo(2.55, -.3, 0, (0, 0, -12), (1.55, 1.4, 1.3)):
        gente(0, 0, 0, 1, cor='verdee', cabelo='#8A8A8A', bra=(40, 40), bc='sorriso'); esfera(0, -.03, 1.36, .14, '#8A8A8A')
        for i in range(5): torno([(.355 - .012, .03), (.34, .1), (.285, .4), (.215, .66)], cor='coral' if i % 2 else 'branco', ang=17, rot=(0, 0, -132 + i * 17))
    caixa(-.45, -.9, 0, .75, .6, .34, 'madeira', r=.04); [esfera(-.65 + i % 3 * .2, -1.0 + i // 3 * .22, .4, .13, 'laranja') for i in range(5)]
    with grupo(-1.95, -.45, 0, (10, 0, 0)): gente(0, 0, 0, 1.3, cor='azule', pele='pele2', cabelo='#3A2A22', bc='pensa', bra=(4, 4))
    casa(-2.9, .9, 0, 1.2, 'creme', 'tijolo')


@figura('texto-bolo-7', 'Um palco com cortinas vermelhas, um foco de luz e um prato vazio com migalhas sobre uma mesa.', fundo='#2A1E4A', elev=13, luz=.7, **F)
def _():
    chao(6.2, 2.4, '#A8713F')
    for d in (1, -1):
        for i in range(5): cilindro(d * (2.9 - i * .24), .35 + (i % 2) * .12, 0, .17, 3.1, '#C81E3A', rug=.75, coat=0)
    for i in range(15): x = -2.8 + i * .4; cilindro(x, .3, 2.95 - .1 * (i % 2), .23, .45, '#A8172F', rug=.75, coat=0)
    caixa(0, .42, 3.3, 6.2, .3, .25, '#E0A42E', metal=.5, rug=.35)
    caixa(0, -.1, .85, 1.9, 1.0, .12, '#E0A868'); [cilindro(x, y, 0, .065, .86, 'madeirae') for x in (-.8, .8) for y in (-.45, .25)]
    prato(0, -.2, .97, .62, 'branco')
    for i in range(16): a = i * 2.4; r = .08 + (i % 5) * .07; esfera(r * math.cos(a), -.2 + r * math.sin(a) * .7, 1.08, .028 + .012 * (i % 3), '#6B3A1F', rug=.9)
    for x, bc, c in ((-1.65, 'sorriso', '#FFE58A'), (1.65, 'triste', '#C7B2FF')):
        with grupo(x, -.55, .65, (0, -12 if x < 0 else 12, 0)):
            esfera(0, 0, 0, .42, c, esc=(.85, .35, 1.1))
            for d in (1, -1): esfera(d * .14, -.15, .1, .075, 'tinta', esc=(1, .5, 1.3))
            boca(bc, -.17, -.17, .16)
    l = bpy.data.lights.new('s', 'SPOT'); l.energy = 500; l.color = rgb('#FFF0C0'); l.spot_size = math.radians(34); l.spot_blend = .35
    o = bpy.data.objects.new('s', l); bpy.context.scene.collection.objects.link(o); o.location = (0, -2.6, 4.2); o.rotation_euler = (Vector((0, -.1, .7)) - o.location).to_track_quat('-Z', 'Y').to_euler()


@figura('texto-janela', 'Numa noite de chuva, alguém enrolado numa manta olha pela janela, junto a um candeeiro amarelo.', fundo='#1D2A52', elev=11, luz=.45, **F)
def _():
    chao(5.8, 2.4, '#6B4A3A')
    janela(.2, .9, .55, 3.0, 2.45, '#1B3566', 'creme', emis=.35)
    cilindro(1.0, .76, .6, .04, 1.3, '#0E1830'); esfera(1.0, .74, 1.95, .17, '#FFD873', emis=4)
    casa(-.55, .8, .6, .62, '#2E4677', '#22365E', chamine=False)
    for i in range(46): x, z = -1.2 + (i * .79) % 2.75, .8 + (i * .41) % 2.05; tubo([(x, .68, z), (x - .06, .68, z - .17)], .011, '#BFE0FF', suave=False, emis=1.2)
    with grupo(-.55, -.3, 0, (0, 0, 0), 1.25):
        torno([(0, 0), (.62, 0), (.58, .2), (.4, .6), (.26, .85), (0, .9)], cor='#C9437A', rug=.9)
        for z, r in ((.22, .575), (.48, .45)): toro(0, 0, z, r, .035, 'rosac', rug=.9)
        esfera(0, 0, 1.08, .32, 'pele1'); esfera(0, -.03, 1.1, .34, '#5A3420', esc=(1, .98, 1)); [esfera(d * .25, .02, .93, .14, '#5A3420', esc=(.9, 1, 1.8)) for d in (1, -1)]
    with grupo(1.95, -.35, 0):
        caixa(0, 0, 0, .8, .7, .62, 'madeira'); cilindro(0, 0, .62, .2, .07, 'ocre'); cilindro(0, 0, .68, .045, .5, 'ocre')
        cilindro(0, 0, 1.08, .46, .55, '#FFD34A', r2=.25, emis=1.3)
    luzp(1.9, -.9, 1.4, '#FFC861', 70, .3); luzp(1.0, .3, 2.0, '#FFD873', 14)
    livro(-2.1, -.35, 0, .7, 'turq', rot=(0, 0, 20), aberto=False)


@figura('texto-mar', 'O mar chega à praia ao fim da tarde e traz conchas e búzios até junto de um par de sapatos.', fundo='#FFB98A', elev=20, **F)
def _():
    chao(6.4, 2.0, 'areia', y=-.6)
    caixa(0, 1.15, -.22, 6.4, 1.5, .2, '#1C7FB5', r=.05, rug=.12)
    esfera(1.5, 2.2, .7, .8, '#FFD24A', emis=1.6)
    for y, r, c in ((1.45, .14, '#2896C8'), (.95, .17, '#38BDE8')): tubo([(-3.05 + i * .42, y, .02 + .13 * (i % 2)) for i in range(16)], r, c, rug=.15)
    with grupo(-1.6, .55, 0):
        tubo([(-1.2, 0, 0), (-.45, 0, .65), (.3, -.05, 1.05), (.85, -.1, .85), (.75, -.12, .5)], .3, '#38BDE8', raios=[.6, 1.15, 1, .7, .15], rug=.15)
        for x, z, r in ((.3, 1.33, .17), (.65, 1.2, .15), (.95, .97, .13), (.92, .65, .1), (-.05, 1.25, .13)): esfera(x, -.15, z, r, 'branco', rug=.7)
    tubo([(-3.1 + i * .39, .28 + .11 * math.sin(i * 1.7), .02) for i in range(17)], .055, 'branco')
    def concha(x, y, s, c, g):
        with grupo(x, y, .03, (0, 0, g), s):
            for i in range(7): a = math.radians(30 + i * 20); tubo([(0, 0, .05), (.42 * math.cos(a), .42 * math.sin(a), .06)], .065, c if i % 2 else mistura(c, 'branco', .35), raios=[.4, 1.15])
            esfera(0, 0, .05, .09, c)
    def buzio(x, y, s, c, g):
        with grupo(x, y, .18 * s, (0, 0, g), s):
            for i, r in enumerate((.2, .16, .12, .085, .055)): esfera(sum((.2, .16, .12, .085, .055)[:i]) * .95, 0, -i * .025, r, c if i % 2 else mistura(c, 'branco', .3))
            esfera(-.1, -.1, -.04, .1, 'rosac', esc=(1, .6, .8))
    concha(-1.5, -.8, 1.15, 'coral', -15); concha(.35, -.35, .8, 'rosa', 25); concha(2.4, -.55, 1, 'violetac', 5); buzio(-2.6, -.4, 1.1, 'ocre', 20); buzio(1.25, -1.15, .95, 'laranja', -30)
    for x, y, g in ((-.45, -1.1, 62), (.2, -.85, 74)):
        with grupo(x, y, 0, (0, 0, g), 1.15):
            caixa(0, 0, 0, .36, .66, .12, 'branco', r=.05); esfera(0, -.06, .16, .2, 'coral', esc=(.95, 1.5, .75)); toro(0, .14, .27, .13, .04, 'branco', esc=(1, 1.1, 1)); tubo([(-.08, -.18, .33), (.08, -.12, .33)], .018, 'branco')


@figura('texto-sobreiro', 'Um sobreiro num montado ao fim do dia: o tronco sem casca, cor de tijolo, e pranchas de cortiça ao lado.', fundo='#FFE0A8', elev=12, **F)
def _():
    chao(6.6, 3.0, '#C9B45A')
    esfera(2.6, 2.4, 2.0, .55, '#FFC23A', emis=1.6)
    k = dict(rug=.95, coat=0, sss=0)
    tubo([(0, 0, 0), (.05, 0, .7), (-.02, 0, 1.35)], .34, '#A8461F', raios=[1.25, 1], rug=.75, coat=0)
    tubo([(-.02, 0, 1.3), (-.45, 0, 1.75), (-1.0, 0, 2.05)], .22, '#8C7A66', raios=[1.3, .8], grao=1, **k)
    tubo([(-.02, 0, 1.3), (.4, 0, 1.8), (.9, 0, 2.15)], .22, '#8C7A66', raios=[1.3, .8], grao=1, **k)
    tubo([(-.02, 0, 1.3), (0, .1, 2.2)], .2, '#8C7A66', grao=1, **k); toro(-.02, 0, 1.36, .34, .08, '#8C7A66', **k)
    for i, (x, y, z, r) in enumerate(((-1.55, 0, 2.35, .55), (-.9, -.25, 2.55, .65), (0, -.2, 2.85, .75), (.9, -.2, 2.65, .66), (1.55, 0, 2.4, .52), (-.45, .3, 3.0, .6), (.55, .3, 3.05, .55), (.1, .5, 2.4, .6))): esfera(x, y, z, r, ('#3F7D3A', '#4C8F3F', '#35702F')[i % 3], esc=(1.1, .9, .8), rug=.95, coat=0, sss=0)
    for i, (x, g) in enumerate(((1.45, 8), (1.7, -5), (1.55, 3))):
        with grupo(x, -.55, i * .2, (0, 0, g)): caixa(0, 0, 0, 1.0, .55, .18, '#9C8468', r=.07, grao=1, **k); caixa(0, -.279, .05, .96, .02, .08, '#D9A26A', r=.008)
    for x, y, h in ((-2.7, 1.2, .75), (2.5, 1.3, .6), (-1.8, 1.4, .45)): arvore(x, y, h, 0, cor='#4C8F3F')
    for i in range(30): x, y = -3 + (i * 1.37) % 6, -1.3 + (i * .61) % 1.6; cone(x, y, 0, .06, .22 + (i % 3) * .05, '#A8A03A')


@figura('texto-towns', 'De um lado uma cidade com prédios e carros; do outro uma aldeia com casas, árvores e um rio.', fundo='#BFE3FF', elev=19, **F)
def _():
    chao(3.2, 2.8, '#9AA6BA', x=-1.75); chao(3.2, 2.8, 'relva', x=1.75)
    for x, y, a, c in ((-2.9, .7, 2.2, 'violeta'), (-2.0, .9, 2.8, 'azul'), (-1.1, .65, 1.9, 'coral'), (-.55, 1.05, 1.4, 'turq')):
        caixa(x, y, 0, .75, .6, a, c, r=.06)
        for j in range(int(a / .42)):
            for d in (-.17, .17): caixa(x + d, y - .31, .2 + j * .42, .2, .04, .22, 'amareloc', r=.02, emis=.5)
    caixa(-1.75, -.55, 0, 3.0, .65, .02, '#4A556B', r=.005)
    for x, c in ((-2.5, 'amarelo'), (-1.05, 'coral')):
        caixa(x, -.6, .14, .85, .45, .24, c, r=.1); caixa(x - .03, -.6, .36, .48, .42, .24, c, r=.11); caixa(x - .03, -.82, .4, .36, .03, .15, 'gelo', r=.02)
        for d in (-.26, .26): cilindro(x + d, -.8, .14, .13, .1, 'preto', rot=(90, 0, 0))
    tubo([(.55, 1.35, .0), (.9, .4, .0), (.65, -.4, .0), (1.0, -1.3, .0)], .22, 'agua', rug=.1)
    casa(1.9, .5, 0, 1.05, 'creme', 'tijolo'); casa(2.85, -.45, 0, .7, '#FFF7E6', 'verde', rot=-18)
    for x, y, h in ((.35, .9, .9), (2.95, 1.0, 1.25), (1.2, 1.15, 1.0), (1.55, -.75, .75)): arvore(x, y, h, 0)
    nuvem(1.6, 1.5, 2.6, .7); nuvem(-2.4, 1.6, 3.2, .55, '#C9D2E0')


@figura('texto-lunch', 'Uma lancheira com arroz, frango, salada e fruta, ao lado de uma garrafa de água.', fundo='#CDEFD9', elev=38, **F)
def _():
    chao(5.6, 3.0, '#E8C08A')
    with grupo(-.3, -.1, 0):
        caixa(0, 0, 0, 3.0, 1.9, .14, 'azul', r=.06)
        for x, y, l, p in ((0, .93, 3.0, .12), (0, -.93, 3.0, .12), (-1.46, 0, .12, 1.9), (1.46, 0, .12, 1.9), (.15, 0, .1, 1.8), (.82, 0, 1.3, .1)): caixa(x, y, .1, l, p, .34, 'azul', r=.045)
        esfera(-.68, 0, .2, .68, 'creme', esc=(1.0, 1.1, .34), rug=.9)
        for i in range(60): a = i * 2.4; r = .6 * ((i % 11) / 11) ** .5; esfera(-.68 + r * math.cos(a), r * math.sin(a), .4 - r * r * .25, .06, 'branco', esc=(1.5, .7, .7), rot=(0, 0, i * 37), n=12)
        for x, y, g in ((-.85, -.2, 20), (-.55, .2, -30), (-.4, -.35, 60)): caixa(x, y, .36, .42, .26, .18, '#C9772E', r=.1, rot=(0, 0, g), grao=.4)
        for x, y in ((.55, .45), (1.1, .52), (.85, .25)): esfera(x, y, .26, .3, '#6CC551', esc=(1, .8, .4), rug=.8)
        for x, y in ((.5, .25), (1.15, .3), (.85, .6)): esfera(x, y, .42, .14, '#E8303F', rug=.25)
        for x in (.62, 1.05): cilindro(x, .5, .42, .15, .06, '#C8F0A0')
        for i in range(5): a = i * 72; esfera(.55 + .2 * (i % 3), -.5 + .15 * (i % 2), .26, .2, 'laranja', esc=(1.25, .6, .8), rot=(0, 0, a))
        for x, y in ((1.15, -.55), (1.2, -.3), (.95, -.62)): esfera(x, y, .28, .15, '#8A4FC0', rug=.25)
    maca(-2.35, -.55, 0, 1.3, 'coral')
    with grupo(2.15, .3, 0):
        torno([(0, 0), (.3, 0), (.33, .08), (.33, .95), (.16, 1.2), (.16, 1.34), (0, 1.34)], cor='#9FDBF5', alfa=.3, rug=.05, coat=0, sss=0); cilindro(0, 0, .05, .29, .82, 'agua', alfa=.7); cilindro(0, 0, 1.32, .18, .16, 'azul')
    caixa(-2.3, .55, 0, .6, .7, .03, 'coral', r=.01, rot=(0, 0, 14)); caixa(-2.28, .55, .03, .07, .65, .05, 'cinza', r=.02, rot=(0, 0, 14), metal=.8)


@figura('texto-trip', 'Uma mala de viagem aberta a ser arrumada, com roupa, uma máquina fotográfica e um postal de um castelo.', fundo='#BFE6F2', elev=26, **F)
def _():
    chao(6.0, 3.0, '#B77F4C')
    with grupo(-.4, .0, 0):
        caixa(0, 0, 0, 2.8, 1.6, .5, 'coral', r=.16); caixa(0, 0, .46, 2.56, 1.38, .05, '#7F2F3A', r=.02)
        with grupo(0, .78, .45, (-12, 0, 0)): caixa(0, 0, 0, 2.8, .24, 1.6, 'coral', r=.11); caixa(0, -.13, .14, 2.45, .03, 1.3, '#FFD9B0', r=.01)
        for x, y, c, g in ((-.72, .15, 'azul', 0), (.05, .2, 'amarelo', 6), (.75, .1, 'verde', -5)): caixa(x, y, .5, .74, .8, .14, c, r=.07, rot=(0, 0, g)); caixa(x, y - .05, .63, .6, .6, .1, mistura(c, 'branco', .25), r=.05, rot=(0, 0, g))
        for x in (-.55, -.25): tubo([(x, -.45, .6), (x + .05, -.3, .72), (x + .3, -.3, .72)], .11, 'rosac')
        for x in (-.8, .8): caixa(x, -.82, .1, .18, .06, .36, 'amarelo', r=.02)
    with grupo(1.9, -.55, 0, (0, 0, -14)):
        caixa(0, 0, 0, .85, .42, .55, 'tinta', r=.09); caixa(0, 0, .52, .36, .34, .14, 'cinza', r=.04, metal=.6); cilindro(.05, -.19, .27, .2, .17, 'cinza', rot=(90, 0, 0), metal=.6); cilindro(.05, -.33, .27, .13, .06, 'azule', rot=(90, 0, 0), rug=.05); esfera(-.28, -.22, .43, .05, 'coral')
    with grupo(-2.45, -.35, .02, (-8, 0, 14), 1.1):
        caixa(0, 0, 0, 1.15, .07, .85, 'branco', r=.02); caixa(0, -.04, .07, 1.01, .02, .71, '#8FD0FF', r=.005); caixa(0, -.055, .07, 1.0, .02, .2, 'verde', r=.005)
        for x, a in ((-.24, .34), (0, .24), (.24, .34)): caixa(x, -.065, .24, .2, .02, a, 'cinza', r=.008); [caixa(x + d, -.065, .23 + a, .06, .02, .08, 'cinza', r=.005) for d in (-.07, .07)]
    with grupo(2.2, .65, 0): cilindro(0, 0, 0, .3, .06, 'amarelo'); toro(0, 0, .09, .2, .05, 'amarelo'); cilindro(0, 0, .06, .18, .05, 'gelo')
    with grupo(-2.3, .85, 0):
        for x, g in ((0, 0), (.3, 8)): esfera(x, 0, .1, .2, 'azule', esc=(.8, 1.5, .5), rot=(0, 0, g))


@figura('texto-museum', 'Num sábado de chuva, duas crianças com guarda-chuvas chegam a um museu.', fundo='#9FB3CF', elev=13, luz=.75, **F)
def _():
    chao(6.6, 2.8, '#8C9AB0')
    templo(.55, .75, 0, .9)
    def guarda_chuva(x, y, z, c):
        torno([(0, .34), (.3, .3), (.55, .16), (.66, 0), (.6, .0), (0, .2)][::-1], x, y, z, c, ang=360); cilindro(x, y, z - .65, .022, .98, 'tinta'); esfera(x, y, z + .37, .045, 'tinta')
    for x, c, gc, k in ((-2.15, 'coral', 'amarelo', MENINA), (-.95, 'azul', 'verde', MENINO)):
        gente(x, -.8, 0, 1.15, cor=k['cor'], cabelo=k['cabelo'], longo=k.get('longo', False), bra=(20, 60) if x < -1.5 else (60, 20), fr=(10, 10)); guarda_chuva(x + (-.3 if x < -1.5 else .3), -.8, 1.75, gc)
    for x, y in ((-2.7, .1), (.3, -1.0), (1.9, -.75)): cilindro(x, y, 0, .35, .012, 'agua', rug=.05)
    for i in range(70): x, z = -3.1 + (i * 1.13) % 6.2, .4 + (i * .71) % 2.8; tubo([(x, -1.15, z), (x - .06, -1.15, z - .17)], .011, '#DDF0FF', suave=False, emis=.6)
    for x, z, s in ((-2.2, 3.3, .8), (.4, 3.5, 1.0), (2.5, 3.2, .75)): nuvem(x, .6, z, s, '#6E7F9C')


@figura('texto-town', 'Um comboio chega a uma pequena estação; um rapaz com mochila sai e olha à volta.', fundo='#BFE3FF', elev=15, **F)
def _():
    chao(7.0, 2.8, '#CDBFA8')
    for y in (.55, 1.05): caixa(0, y, 0, 7.0, .08, .06, 'cinzae', r=.02, metal=.6)
    for i in range(18): caixa(-3.3 + i * .39, .8, 0, .14, .9, .03, 'madeirae', r=.008)
    with grupo(-1.5, .8, .08):
        caixa(0, 0, .2, 3.0, .7, 1.05, 'verde', r=.18); caixa(0, 0, 1.2, 2.8, .6, .16, 'verdee', r=.07); caixa(0, -.36, .45, 3.0, .02, .12, 'amarelo', r=.005)
        for x in (-1.05, -.45, .15, .75): caixa(x, -.36, .68, .4, .03, .4, 'gelo', r=.05, rug=.1)
        for x in (-1.1, -.5, .6, 1.2): cilindro(x, -.33, .17, .18, .1, 'preto', rot=(90, 0, 0))
    with grupo(2.2, .1, 0):
        for x in (-.8, .8): cilindro(x, -.2, 0, .06, 1.5, 'tinta')
        caixa(0, .1, 1.45, 2.1, 1.1, .2, 'coral', r=.07)
        caixa(0, .35, .34, 1.1, .4, .12, 'madeira'); [caixa(x, .35, 0, .1, .3, .35, 'madeirae') for x in (-.4, .4)]
    relogio(1.3, -.35, 1.95, .34, 10, 10, 'tinta', campainhas=False)
    with grupo(.55, -.65, 0, (0, 0, -10)):
        gente(0, 0, 0, 1.45, cor='laranja', cabelo='#3A2A22', bra=(30, 110), bc='riso_grande')
        caixa(-.05, .42, .45, .55, .35, .6, 'azule', r=.14); caixa(-.05, .6, .6, .4, .12, .3, 'azul', r=.05)
    for x, y, h in ((-3.1, -.6, .8), (3.2, .9, 1.3), (-2.4, 1.3, 1.0)): arvore(x, y, h, 0)


@figura('texto-leo', 'Um rapaz mostra uma moldura com um desenho de coração, ao lado do cão.', fundo='#FFD9C2', elev=13, **F)
def _():
    chao(5.2, 2.6, '#C98B52')
    gente(-.55, .1, 0, 1.75, cor='verde', cabelo='#5A3420', bra=(30, 30), fr=(65, 65), bc='riso_grande')
    with grupo(-.55, -.85, .55, (0, -5, 0)):
        caixa(0, 0, 0, 1.15, .12, .9, 'madeirae', r=.05); caixa(0, -.07, .1, .9, .03, .7, 'creme', r=.01); coracao(0, -.1, .47, .24, 'coral')
    with grupo(1.35, -.3, 0, (0, 0, -18), 1.15): bicho('#E3A04F', '#FFF1D6', '#8A5A32', 'x', bs='riso_grande'); [esfera(d * .55, -.02, 1.0, .2, '#8A5A32', esc=(.75, .6, 1.9), rot=(0, -d * 22, 0)) for d in (1, -1)]; tubo([(.35, .35, .3), (.75, .4, .55), (.8, .4, .85)], .1, '#E3A04F')
    cilindro(2.0, -.85, 0, .24, .13, 'azul', r2=.19); toro(-1.95, -.7, .09, .22, .085, 'coral')
    janela(1.45, 1.15, 1.35, 1.2, 1.1, '#9FD6FF')
    with grupo(-2.15, .7, 0): cilindro(0, 0, 0, .26, .42, 'turq'); [esfera(x, 0, z, r, 'verdee', rug=.8) for x, z, r in ((0, .75, .3), (.18, .55, .2), (-.18, .58, .2))]


@figura('texto-amina', 'Uma rapariga com auscultadores escreve uma mensagem no tablet, rodeada de notas de música.', fundo='#E4D6FF', elev=16, **F)
def _():
    chao(5.4, 2.8, '#B9A2F0')
    with grupo(-.7, 0, 0):
        gente(0, 0, 0, 1.8, cor='turq', pele='pele3', cabelo='#2A1B14', longo=True, bra=(28, 28), fr=(62, 62), olhar=.03)
        tubo([(-.6, .05, 1.85), (-.48, .05, 2.33), (0, .05, 2.5), (.48, .05, 2.33), (.6, .05, 1.85)], .06, 'tinta')
        for d in (1, -1): esfera(d * .6, -.02, 1.82, .2, 'coral', esc=(.6, 1, 1.2))
    with grupo(-.7, -1.0, .72, (-18, 0, 0)): caixa(0, 0, 0, 1.15, .09, .8, 'tinta', r=.06); caixa(0, -.05, .07, 1.0, .02, .66, 'gelo', r=.01, emis=.5); [caixa(-.1 + .05 * (i % 2), -.065, .55 - i * .13, .65 - .1 * (i % 3), .012, .055, 'azul', r=.004) for i in range(4)]
    def nota_m(x, z, s, c):
        with grupo(x, -.2, z, (0, 10, 0), s): esfera(0, 0, 0, .16, c, esc=(1.25, .8, .9)); tubo([(.16, 0, 0), (.16, 0, .65)], .04, c, suave=False); tubo([(.16, 0, .65), (.34, 0, .52), (.4, 0, .32)], .05, c)
    for x, z, s, c in ((.75, 1.5, 1, 'coral'), (1.45, 2.05, 1.25, 'azul'), (-2.15, 1.8, .9, 'amarelo'), (2.15, 1.35, .85, 'verde')): nota_m(x, z, s, c)
    with grupo(1.6, -.4, 0): caixa(0, 0, 0, .8, .6, .5, 'violeta', r=.08); [cilindro(d, -.3, .25, .14, .05, 'tinta', rot=(90, 0, 0)) for d in (-.2, .2)]
    with grupo(-2.2, -.3, 0): cilindro(0, 0, 0, .24, .4, 'coral'); [esfera(x, 0, z, r, 'verde', rug=.8) for x, z, r in ((0, .7, .28), (.17, .52, .18), (-.17, .55, .18))]


@figura('texto-lucas', 'Um prédio com um rapaz à varanda e um gato à janela, numa rua do bairro.', fundo='#BFE3FF', elev=13, **F)
def _():
    chao(6.0, 2.8, '#AEB9C9')
    caixa(0, .65, 0, 2.6, 1.1, 3.0, '#FFD98A', r=.07); caixa(0, .65, 2.98, 2.8, 1.25, .18, 'tijolo', r=.06)
    for x, z in ((-.7, 2.0), (.7, 2.0), (-.7, .95), (.7, .95)): caixa(x, .09, z, .78, .08, .72, 'branco', r=.02); caixa(x, .05, z + .07, .64, .05, .58, '#5E8FD6', r=.01, rug=.15)
    caixa(0, .08, 0, .6, .08, .85, 'verdee', r=.04); esfera(.18, .02, .42, .04, 'amarelo')
    caixa(.7, -.12, 1.88, 1.0, .45, .1, 'cinzae'); gente(.7, -.12, 1.9, .7, cor='coral', cabelo='#3A2A22', bra=(20, 140), bc='riso_grande')
    for i in range(6): caixa(.23 + i * .19, -.34, 1.98, .045, .045, .34, 'tinta', r=.012)
    caixa(.7, -.34, 2.3, 1.05, .07, .06, 'tinta', r=.02)
    with grupo(-.7, -.1, 1.02, (0, 0, 0), .42): bicho('#8C93A8', 'branco', '#F7A9C0', 'bico'); tubo([(.3, .4, .2), (.8, .3, .3), (.86, .2, .9)], .09, '#8C93A8')
    caixa(-.7, -.02, .9, .9, .25, .1, 'branco')
    casa(-2.3, .6, 0, 1.1, '#FFF7E6', 'coral', chamine=False); casa(2.3, .65, 0, 1.15, '#E2F4E4', 'azul')
    for x, y, h in ((-1.55, -.7, .8), (1.7, -.65, .9), (2.85, -.3, .65)): arvore(x, y, h, 0)
    cilindro(-2.6, -.75, 0, .045, 1.3, 'tinta'); esfera(-2.6, -.75, 1.4, .16, 'amareloc', emis=1)


@figura('texto-cafe', 'Uma esplanada de café com toldo, uma mesa posta para dois e um empregado com uma bandeja.', fundo='#FFE0B8', elev=15, **F)
def _():
    chao(6.0, 2.8, '#D9C3A0')
    caixa(-.6, 1.25, 0, 3.8, .25, 2.5, '#4A8F8A', r=.06)
    for i in range(9): c = 'coral' if i % 2 else 'branco'; caixa(-2.25 + i * .41, .85, 2.35, .41, .75, .08, c, rot=(22, 0, 0)); cilindro(-2.25 + i * .41, .5, 2.22, .205, .07, c, rot=(92, 0, 0))
    for x in (-1.7, .5): caixa(x, 1.1, .95, 1.0, .06, .85, 'amareloc', r=.03, emis=.5); caixa(x, 1.05, .95, .06, .06, .85, 'branco', r=.015)
    cilindro(-.6, -.35, 0, .42, .07, 'tinta'); cilindro(-.6, -.35, 0, .08, .9, 'tinta'); cilindro(-.6, -.35, .88, .95, .09, 'branco')
    with grupo(-.6, -.35, .97): caixa(0, .15, 0, .28, .12, .06, 'madeira'); caixa(0, .15, .05, .42, .06, .55, 'verdee', r=.03); cilindro(-.45, -.25, 0, .2, .03, 'branco'); cilindro(.45, -.2, 0, .2, .03, 'branco'); cilindro(.45, -.2, .03, .11, .22, 'azulc', alfa=.45)
    for d in (-1, 1):
        with grupo(-.6 + d * 1.35, -.35, 0, (0, 0, -d * 90)):
            caixa(0, 0, .5, .6, .6, .09, 'turq'); [caixa(x, y, 0, .07, .07, .52, 'tinta', r=.02) for x in (-.23, .23) for y in (-.23, .23)]; caixa(0, .27, .55, .6, .08, .75, 'turq')
    with grupo(1.95, .0, 0):
        gente(0, 0, 0, 1.6, cor='tinta', cabelo='#5A3420', bra=(20, 85), fr=(0, 15), bc='riso_grande'); caixa(0, -.49, .25, .55, .08, .6, 'branco', r=.04)
        cilindro(-.85, -.15, 1.13, .42, .05, 'cinza', metal=.7, rug=.3)
    arvore(2.95, .9, 1.0, 0)


@figura('texto-nina', 'De manhã, o sol entra pela janela e uma menina espreguiça-se sentada na cama.', fundo='#FFD6C9', elev=18, **F)
def _():
    chao(5.8, 2.8, '#C98B52')
    janela(1.45, 1.2, .9, 1.7, 1.6, '#FFDFA0', emis=.4)
    esfera(1.45, 1.1, 1.15, .34, 'amarelo', emis=2)
    with grupo(-.75, .1, 0):
        caixa(0, 0, .15, 2.8, 1.45, .35, 'madeirae', r=.08); [caixa(x, y, 0, .14, .14, .2, 'madeirae') for x in (-1.3, 1.3) for y in (-.62, .62)]
        caixa(-1.42, 0, .1, .16, 1.5, 1.25, 'madeira', r=.07); caixa(0, 0, .45, 2.65, 1.35, .22, 'branco', r=.1); caixa(-1.0, 0, .66, .55, 1.0, .18, 'gelo', r=.09)
        caixa(.45, -.03, .58, 1.8, 1.45, .2, 'violeta', r=.09)
        gente(-.45, .05, .55, 1.35, cor='amarelo', cabelo='#A5552A', longo=True, bra=(150, 150), bc='aberta')
    with grupo(1.45, -.3, 0):
        caixa(0, 0, 0, .75, .65, .7, 'turq'); esfera(0, -.33, .42, .05, 'amarelo'); cilindro(-.15, 0, .7, .15, .3, 'coral'); tubo([(-.17, 0, .9), (-.2, 0, 1.4)], .035, 'azul'); caixa(-.2, -.04, 1.34, .08, .08, .14, 'branco', r=.02)
    for x, g in ((1.5, 20), (1.85, -5)): esfera(x, -1.0, .1, .17, 'rosa', esc=(.9, 1.5, .6), rot=(0, 0, g))


# ---------- propostas de escrita ----------
W = 2.35  # largura de cada quadro das histórias


def quadros(ceus, chaos):
    """Três quadros lado a lado; devolve os centros."""
    X = (-W - .12, 0, W + .12)
    for n, (x, c, ch) in enumerate(zip(X, ceus, chaos), 1):
        caixa(x, .85, 0, W, .12, 3.3, c, r=.05, rug=.9, coat=0, sss=0); chao(W, 1.9, ch, x=x, y=.0)
        cilindro(x, .25, 3.0, .3, .08, 'branco', rot=(90, 0, 0)); toro(x, .17, 3.0, .3, .035, 'tinta', rot=(90, 0, 0)); texto(str(n), .46, 'tinta', x, .13, 2.84, prof=.05, r=.012)
    for x, (ch, nome) in zip(X, (('inicio', 'princípio'), ('meio', 'meio'), ('fim', 'fim'))): parte(ch, nome, (x, -.95, -.11), {'inicio': 'Como a história começa.', 'meio': 'O que acontece a seguir.', 'fim': 'Como a história acaba.'}[ch])
    return X


def par(x, z=0, y=-.25, dx=.55, a={}, b={}, s=.95):
    """A menina e o menino das histórias."""
    gente(x - dx, y, z, s, **MENINA, **a); gente(x + dx, y, z, s, **MENINO, **b)


def cesto(x, y, z, s=1):
    with grupo(x, y, z, esc=s):
        cilindro(0, 0, 0, .24, .3, '#C98B52', r2=.32); toro(0, 0, .3, .32, .04, 'madeirae'); toro(0, 0, .3, .28, .03, 'madeirae', rot=(90, 0, 0)); esfera(-.1, 0, .34, .14, 'coral'); cilindro(.12, 0, .26, .07, .3, 'ocre', rot=(0, 25, 0))


def manta(x, y, z=0):
    for i in range(4):
        for j in range(3): caixa(x - .66 + i * .44, y - .34 + j * .34, z, .44, .34, .04, 'coral' if (i + j) % 2 else 'branco', r=.008)


@figura('historia-piquenique', 'Três quadros: duas crianças levam um cesto ao parque, fazem um piquenique e abrigam-se da chuva.', fundo='#FFF1D6', elev=13, **F)
def _():
    A, B, C = quadros(('#A9DCFF', '#A9DCFF', '#8DA0BE'), ('relva', 'relva', '#6FAF62'))
    esfera(A - .7, .72, 2.7, .28, 'amarelo', emis=1.5); arvore(A + .6, .45, 1.5); par(A, dx=.55, a=dict(bra=(20, 40), bc='riso_grande'), b=dict(bra=(40, 20))); cesto(A, -.5, .25, .9)
    esfera(B + .7, .72, 2.7, .28, 'amarelo', emis=1.5); arvore(B - .65, .45, 1.5); manta(B, -.45); par(B, y=.15, dx=.7, a=dict(bra=(25, 25), fr=(35, 50), bc='riso_grande'), b=dict(fr=(50, 35))); cesto(B, -.2, .04, .75); maca(B - .25, -.65, .04, .4); bolacha(B + .25, -.65, .05, .16)
    arvore(C, .45, 2.5); nuvem(C - .6, .55, 2.95, .65, '#64748F'); nuvem(C + .65, .6, 2.8, .55, '#64748F')
    for i in range(34):
        x, z = C - 1.05 + (i * .61) % 2.1, .2 + (i * .77) % 2.4
        if abs(x - C) > .5 or z > 2.2: tubo([(x, -.75, z), (x - .05, -.75, z - .15)], .012, 'gelo', suave=False, emis=.8)
    par(C, dx=.42, a=dict(bc='riso_grande', bra=(150, 140)), b=dict(bc='riso_grande', bra=(140, 150))); cesto(C, -.65, 0, .85)
    for i in range(5):
        for j in range(3):
            u = i - 2; caixa(C + u * .36, -.45 + j * .24, 1.55 - .045 * u * u, .37, .24, .06, 'coral' if (i + j) % 2 else 'branco', r=.012, rot=(0, u * 9, 0))


def barco(x, y, z, s=1):
    with grupo(x, y, z, esc=s):
        with grupo(0, .16, 0, (90, 0, 0)): forma([(-.55, .24), (.55, .24), (.32, 0), (-.32, 0)], .32, 'branco', r=.015); forma([(-.3, .22), (.3, .22), (0, .72)], .06, '#F4F7FF', r=.01, z=.13)
        tubo([(0, -.02, .7), (0, -.02, .9)], .014, 'madeirae'); forma([(0, 0), (.24, .07), (0, .15)], .03, 'coral', r=.005, x=0, y=-.02, z=.77, rot=(90, 0, 0))


@figura('historia-barco', 'Três quadros: duas crianças fazem um barco de papel, põem-no no lago e um sapo embarca.', fundo='#FFF1D6', elev=16, **F)
def _():
    A, B, C = quadros(('#FFE3B8', '#A9DCFF', '#A9DCFF'), ('#C98B52', 'relva', 'relva'))
    caixa(A, -.35, .55, 1.6, .8, .1, '#E0A868'); [cilindro(A + d, y, 0, .055, .56, 'madeirae') for d in (-.68, .68) for y in (-.65, -.05)]
    janela(A, .75, 1.75, 1.1, .95, '#9FD6FF'); par(A, y=.25, z=.12, dx=.55, a=dict(fr=(40, 75), bc='riso_grande'), b=dict(fr=(75, 40))); barco(A, -.45, .66, .8)
    for X in (B, C):
        caixa(X, -.4, 0, 2.1, .95, .05, '#38BDE8', r=.02, rug=.1); arvore(X - .75, .55, 1.0); arvore(X + .8, .6, .75)
        for d, y in ((-.85, -.7), (.85, -.2)): cilindro(X + d, y, .05, .15, .02, 'verde')
    par(B, y=.28, dx=.6, a=dict(bra=(20, 20), fr=(20, 80), bc='riso_grande'), b=dict(bra=(20, 140), bc='riso_grande')); barco(B, -.45, .05, 1.05)
    par(C, y=.28, dx=.66, a=dict(bra=(130, 130), bc='aberta'), b=dict(bra=(130, 130), bc='riso_grande')); barco(C, -.5, .05, 1.15)
    with grupo(C + .34, -.8, .3, (0, 0, -8), 1.35):
        esfera(0, 0, .14, .2, '#3FAE3F', esc=(1.15, .9, .85))
        for d in (1, -1): esfera(d * .11, -.05, .31, .09, '#3FAE3F'); esfera(d * .11, -.13, .32, .045, 'branco'); esfera(d * .11, -.17, .32, .024, 'preto')
        tubo([(-.09, -.19, .14), (0, -.2, .11), (.09, -.19, .14)], .012, 'preto')


def boneco_neve(x, y, n=3, s=1):
    with grupo(x, y, 0, esc=s):
        for z, r in ((.36, .4), (.92, .3), (1.34, .22))[:n]: esfera(0, 0, z, r, 'branco', rug=.8, coat=0)
        if n == 3:
            for d in (1, -1): esfera(d * .08, -.2, 1.4, .03, 'preto')
            cone(0, -.2, 1.33, .05, .24, 'laranja', rot=(90, 0, 0), bis=.008); toro(0, 0, 1.15, .2, .055, 'coral'); cilindro(0, 0, 1.51, .25, .04, 'tinta'); cilindro(0, 0, 1.53, .16, .25, 'tinta')
            for d in (1, -1): tubo([(d * .26, 0, .95), (d * .55, 0, 1.15), (d * .66, 0, 1.33)], .028, 'madeirae')


@figura('historia-neve', 'Três quadros: duas crianças rolam bolas de neve, empilham-nas e festejam o boneco de neve.', fundo='#FFF1D6', elev=13, **F)
def _():
    A, B, C = quadros(('#9CC6F0', '#9CC6F0', '#9CC6F0'), ('#EEF6FF',) * 3)
    for X in (A, B, C):
        arvore(X - .8, .55, .9, 0, 'pinheiro', 'verdee'); arvore(X + .85, .6, .7, 0, 'pinheiro', 'verdee')
        for i in range(22): esfera(X - 1.0 + (i * .47) % 2.0, .7, .9 + (i * .71) % 2.25, .028, 'branco', emis=.9)
    par(A, dx=.68, a=dict(fr=(45, 45), bc='riso_grande', inc=12), b=dict(fr=(45, 45), inc=12)); esfera(A - .3, -.65, .22, .23, 'branco', rug=.8); esfera(A + .32, -.65, .27, .29, 'branco', rug=.8)
    boneco_neve(B, -.15, 2); par(B, dx=.72, a=dict(bra=(20, 20), fr=(10, 20), bc='riso_grande'), b=dict(fr=(70, 70))); esfera(B + .34, -.6, .72, .22, 'branco', rug=.8)
    boneco_neve(C, -.1, 3, 1.1); par(C, dx=.76, a=dict(bra=(30, 145), bc='riso_grande'), b=dict(bra=(145, 30), bc='riso_grande'))


def cara(x, y, z, humor, pele, cabelo, longo=False):
    r = .6; preto = 'preto'
    with grupo(x, y, z):
        esfera(0, 0, 0, r, pele)
        torno([(.6, -.06), (.645, .2), (.48, .52), (.2, .65), (0, .66)], z=.07, cor=cabelo, rot=(-29, 0, 0))
        if longo:
            for d in (1, -1): esfera(d * .56, .1, -.34, .23, cabelo, esc=(.8, 1, 1.9))
        ey = -.545
        def traco(p, e=.032, c=preto): tubo([(a, b, h) for a, b, h in p], e, c)
        for d in (1, -1):
            if humor in ('feliz', 'triste', 'zangado', 'assustado', 'surpreendido'):
                g = .1 if humor in ('assustado', 'surpreendido') else .08
                esfera(d * .21, ey + .02, .04, g, 'branco', esc=(1, .55, 1.1)); esfera(d * .21, ey - .035, .03, g * (.4 if humor == 'assustado' else .58), preto, esc=(1, .6, 1.1))
            else: traco([(d * .31, ey, .05), (d * .21, ey - .03, .02), (d * .11, ey, .05)])
            i, e = dict(feliz=(.27, .27), triste=(.31, .21), zangado=(.17, .3), assustado=(.36, .27), surpreendido=(.34, .34), cansado=(.18, .17))[humor]
            traco([(d * .09, ey + .02, i), (d * .33, ey + .05, e)], .034, '#2A1B14')
            esfera(d * .36, -.46, -.14, .075, '#FF8FB4' if humor != 'assustado' else '#9FC4F0', esc=(1, .35, .65), rot=(0, 0, d * 34))
        if humor == 'feliz': boca('riso_grande', -.62, -.22, .2)
        elif humor == 'triste': boca('triste', -.59, -.3, .18); esfera(-.3, -.56, -.13, .07, '#4FC3F7', esc=(.8, .7, 1.3), rug=.1)
        elif humor == 'zangado': traco([(-.18, -.55, -.33), (-.09, -.585, -.24), (.09, -.585, -.24), (.18, -.55, -.33)], .034)
        elif humor == 'assustado': traco([(-.2, -.55, -.28), (-.1, -.59, -.22), (0, -.59, -.29), (.1, -.59, -.22), (.2, -.55, -.28)], .03)
        elif humor == 'surpreendido': esfera(0, -.55, -.29, .12, '#7F1D1D', esc=(.9, .55, 1.15))
        else: esfera(0, -.55, -.29, .085, '#7F1D1D', esc=(1.3, .55, .7)); [esfera(d * .21, ey + .05, -.07, .1, mistura(pele, '#7B5B9A', .4), esc=(1.1, .3, .3)) for d in (1, -1)]


@figura('emocoes', 'Seis caras: feliz, triste, zangado, assustado, surpreendido e cansado.', fundo='#E4D6FF', elev=6, tam=(1040, 680), margem=.04, chao=-1)
def _():
    T = (('feliz', 'pele1', '#A5552A', True, 'amareloc', 'Sorri e está contente.'), ('triste', 'pele2', '#2A1B14', False, 'azulc', 'Tem a boca para baixo e uma lágrima.'), ('zangado', 'pele1', '#3A2A22', False, 'coral', 'Franze as sobrancelhas, irritado.'),
         ('assustado', 'pele3', '#2A1B14', True, 'violetac', 'Tem medo de alguma coisa.'), ('surpreendido', 'pele1', 'ocre', False, 'turqc', 'Fica de boca aberta com o que vê.'), ('cansado', 'pele2', '#5A3420', True, '#C9D2E0', 'Tem os olhos fechados e precisa de dormir.'))
    for i, (h, pele, cab, lg, cor, d) in enumerate(T):
        x, z = (i % 3 - 1) * 2.05, 1.8 * (1 - i // 3)
        cilindro(x, .75, z, .93, .1, cor, rot=(90, 0, 0)); cara(x, 0, z, h, pele, cab, lg); parte(h, h, (x, -.52, z - .46), d)


@figura('pip-dialogo', 'O Pip e um coelho a conversar, cada um com um balão de fala vazio.', fundo='#BFE3FF', elev=8, **F)
def _():
    chao(5.4, 2.2, 'relva')
    pip(-1.35, 0, 0, 1.05, rot=(0, 0, 18), bra=(20, 75), bs='aberta', olhar=(.8, 0))
    with grupo(1.35, 0, 0, (0, 0, -18), 1.02): av_coelho(); boca('sorriso', -.6, .57, .08)
    for d in (-1, 1): balao_fala(d * 1.3, .1, 2.35, 2.0, 1.05, 'branco', lado=d)
    arvore(-2.45, .7, .9); arvore(2.45, .7, 1.1)
    for x, y, c in ((-.4, -.7, 'rosa'), (.35, -.4, 'amarelo'), (.05, .5, 'violeta')): cilindro(x, y, 0, .014, .18, 'verdee'); esfera(x, y, .2, .08, c, esc=(1, 1, .7))
    parte('balao-pip', 'balão do Pip', (-1.3, -.1, 2.87), 'Aqui escreve-se o que o Pip diz.'); parte('balao-coelho', 'balão do coelho', (1.3, -.1, 2.87), 'Aqui escreve-se o que o coelho diz.')


@figura('cartaz-feira', 'Um cartaz vazio num cavalete, com lugar para o título, a imagem, a data e o local.', fundo='#FFE3B8', elev=8, **F)
def _():
    chao(5.6, 2.0, '#C98B52')
    for d in (1, -1): tubo([(d * 1.55, .1, 0), (d * .65, .35, 3.55)], .075, 'madeirae', suave=False)
    tubo([(0, 1.0, 0), (0, .4, 3.4)], .065, 'madeirae', suave=False)
    caixa(0, -.02, .62, 3.0, .12, 2.95, 'branco', r=.04); caixa(0, -.12, .5, 3.2, .24, .13, 'madeira', r=.04)
    y = -.1
    caixa(0, y, 2.95, 2.6, .05, .45, 'coral', r=.02)
    caixa(0, y, 1.55, 2.6, .04, 1.25, 'gelo', r=.02)
    esfera(-.75, y - .02, 2.45, .2, 'amarelo', esc=(1, .25, 1))
    for x, a, c in ((-.45, .65, '#4FB56A'), (.45, .9, '#2F9E5B')): forma([(-.7, 0), (.7, 0), (0, a)], .05, c, r=.01, x=x, y=y - .03, z=1.58, rot=(90, 0, 0))
    for x, c in ((-.68, 'amareloc'), (.68, 'turqc')): caixa(x, y, .82, 1.24, .04, .58, c, r=.02)
    caixa(-1.02, y - .04, .93, .34, .04, .32, 'branco', r=.02); caixa(-1.02, y - .06, 1.17, .34, .04, .1, 'coral', r=.01)
    for i in range(6): caixa(-1.11 + i % 3 * .09, y - .065, 1.0 + i // 3 * .08, .05, .01, .045, 'tinta', r=.004)
    esfera(.32, y - .05, 1.19, .13, 'coral', esc=(1, .4, 1)); cone(.32, y - .05, .91, .02, .01, 'coral'); forma([(0, 0), (.12, .24), (-.12, .24)], .06, 'coral', r=.008, x=.32, y=y - .03, z=.92, rot=(90, 0, 0)); esfera(.32, y - .11, 1.2, .045, 'branco')
    for x, c in ((-2.45, 'azul'), (2.45, 'verde')): esfera(x, .4, 2.6, .32, c, esc=(1, 1, 1.2), rug=.2); tubo([(x, .4, 2.22), (x * .93, .4, 1.3), (x, .4, .05)], .01, 'tinta')
    parte('titulo', 'título', (.5, -.2, 3.17), 'Diz, em poucas palavras, de que é o cartaz.'); parte('imagem', 'imagem', (.45, -.22, 2.1), 'Desenho ou fotografia que chama a atenção.')
    parte('data', 'data', (-.42, -.18, 1.1), 'Quando acontece: o dia e a hora.'); parte('local', 'local', (.95, -.18, 1.1), 'Onde acontece.')


def linhas(x, z, l, n=1, y=-.1, cor='#7F8FB0', e=.075, passo=.17, ult=.6):
    for i in range(n): w = l * (ult if n > 1 and i == n - 1 else 1); caixa(x - (l - w) / 2, y, z - i * passo, w, .03, e, cor, r=.012)


@figura('carta-partes', 'Uma folha de carta com linhas no lugar do texto: local e data, saudação, corpo, despedida e assinatura.', fundo='#FFD9C2', elev=5, **F)
def _():
    caixa(0, 0, 0, 3.6, .14, 4.1, '#FFFDF6', r=.05)
    linhas(.8, 3.65, 1.4); linhas(-.9, 3.12, 1.2, cor='#D9694A')
    linhas(0, 2.62, 3.0, 6, ult=.55)
    linhas(.55, 1.2, 1.3, cor='#3B9C74')
    tubo([(.45 + i * .11, -.1, .55 + .13 * math.sin(i * 1.7) + .03 * (i % 3)) for i in range(12)], .03, 'azule')
    lapis(2.25, -.3, .3, 1.9, 'coral', rot=(0, 14, 0), r=.13)
    with grupo(-2.3, -.3, 0, (0, 0, 12)): caixa(0, 0, 0, .95, .12, .65, 'creme', r=.02); tubo([(-.45, -.08, .62), (0, -.08, .28), (.45, -.08, .62)], .014, 'ocre', suave=False); caixa(.25, -.07, .08, .2, .03, .22, 'coral', r=.004)
    for ch, n, p, d in (('local-data', 'local e data', (.6, -.14, 3.69), 'Onde e quando a carta foi escrita.'), ('saudacao', 'saudação', (-1.0, -.14, 3.16), 'Cumprimento a quem recebe a carta.'), ('corpo', 'corpo', (-.2, -.14, 2.32), 'A mensagem: aquilo que se quer contar.'),
                        ('despedida', 'despedida', (.4, -.14, 1.24), 'Palavras de adeus, no final.'), ('assinatura', 'assinatura', (.95, -.14, .58), 'O nome de quem escreveu a carta.')): parte(ch, n, p, d)


@figura('noticia-partes', 'Uma página de jornal com linhas no lugar do texto: título, imagem, legenda, primeiro parágrafo e corpo da notícia.', fundo='#CFE3FF', elev=5, **F)
def _():
    caixa(0, 0, 0, 4.0, .14, 4.1, '#FBF7EC', r=.04)
    linhas(0, 3.68, 3.5, e=.28, cor='tinta'); linhas(-.3, 3.34, 2.9, e=.2, cor='tinta')
    caixa(0, -.09, 1.95, 3.5, .03, 1.18, '#9FD6FF', r=.015)
    esfera(-1.2, -.11, 2.82, .17, 'amarelo', esc=(1, .25, 1)); caixa(0, -.11, 1.96, 3.46, .03, .2, 'relva', r=.008)
    for x, h in ((-.25, .62), (.55, .75), (1.25, .55)): arvore(x, -.16, h, 2.08)
    linhas(-.45, 1.8, 2.6, e=.055, cor='#8A93A8')
    linhas(0, 1.48, 3.5, 3, e=.11, passo=.19, ult=.75, cor='#4A5A7A')
    for x in (-.91, .91): linhas(x, .82, 1.68, 5, e=.06, passo=.15, ult=.7)
    for ch, n, p, d in (('titulo', 'título', (.9, -.13, 3.82), 'Diz o assunto em poucas palavras.'), ('imagem', 'imagem', (-.75, -.16, 2.5), 'Fotografia que mostra o acontecimento.'), ('legenda', 'legenda', (-1.3, -.13, 1.83), 'Frase curta que explica a imagem.'),
                        ('lead', 'primeiro parágrafo', (.6, -.13, 1.35), 'Resume quem, o quê, quando e onde.'), ('corpo', 'corpo da notícia', (.8, -.13, .52), 'Conta o resto, com mais pormenores.')): parte(ch, n, p, d)


@figura('palco-teatro', 'Um palco de teatro com cortina, cenário, uma personagem, um adereço e a plateia.', fundo='#3A2A5E', elev=17, **F)
def _():
    chao(5.4, 2.0, '#B77F4C', y=.2)
    caixa(0, 1.05, 0, 5.0, .15, 2.9, '#A9DCFF', r=.02, rug=.9, coat=0)
    esfera(-1.0, .94, 2.2, .3, 'amarelo', esc=(1, .25, 1), emis=.6)
    for x, h in ((-1.3, 1.5), (-.55, 1.1)): arvore(x, .75, h)
    casa(1.45, .75, 0, .95, 'creme', 'tijolo')
    for d in (1, -1):
        for i in range(4): cilindro(d * (2.95 - i * .22), -.15 + (i % 2) * .12, 0, .17, 3.0, '#C81E3A', rug=.75, coat=0)
    for i in range(17): cilindro(-2.88 + i * .36, -.2, 2.85 - .09 * (i % 2), .21, .45, '#A8172F', rug=.75, coat=0)
    caixa(0, -.05, 3.2, 6.3, .35, .25, '#E0A42E', metal=.5, rug=.35)
    gente(-.35, -.2, 0, 1.15, cor='violeta', cabelo='#3A2A22', bra=(35, 115), bc='aberta')
    with grupo(-.35, -.2, 1.55): torno([(.2, 0), (.23, .08), (.23, .16)], cor='amarelo', metal=.6, rug=.3, suave=False); [cone(.2 * math.cos(a), .2 * math.sin(a), .14, .07, .16, 'amarelo', metal=.6, rug=.3, bis=.005) for a in (i * math.pi / 3 for i in range(6))]
    with grupo(.8, -.35, 0):
        caixa(0, 0, 0, .75, .5, .38, 'madeira', r=.04); cilindro(-.375, 0, .38, .25, .75, '#A5642F', rot=(0, 90, 0))
        for x in (-.25, .25): caixa(x, -.26, 0, .08, .02, .5, 'amarelo', r=.006)
        caixa(0, -.27, .28, .14, .03, .16, 'amarelo', r=.02)
    caixa(0, -.95, -.6, 6.3, .15, .4, '#5A2038', r=.04)
    for i in range(7):
        x = -2.4 + i * .8
        caixa(x, -1.45, -.62, .62, .14, .65, '#7A1F3A', r=.07); torno([(.3, 0), (.29, .14), (.17, .3), (0, .33)], x, -1.62, -.42, ('azul', 'verde', 'laranja', 'turq')[i % 4]); esfera(x, -1.62, .12, .2, 'pele1'); esfera(x, -1.66, .14, .215, ('#3A2A22', '#A5552A', '#2A1B14', 'ocre')[i % 4])
    parte('cortina', 'cortina', (-2.5, -.45, 1.8), 'Pano que abre no início e fecha no fim.'); parte('cenario', 'cenário', (.55, .9, 2.1), 'Tudo o que mostra onde a cena se passa.')
    parte('personagem', 'personagem', (-.35, -.6, .75), 'Quem age e fala na peça, representado por um ator.'); parte('adereco', 'adereço', (1.0, -.66, .5), 'Objeto que os atores usam em cena.')
    parte('plateia', 'plateia', (1.6, -1.83, .14), 'Quem assiste ao espetáculo, sentado em frente do palco.')


@figura('familia-palavras', 'Uma árvore com a raiz à vista e cinco ramos com tabuletas vazias.', fundo='#CFEFFF', elev=8, tam=(1040, 680), margem=.04, chao=-1.4)
def _():
    caixa(0, .15, -1.35, 5.8, 1.2, 1.35, '#B98A5E', r=.08, rug=.95, coat=0); caixa(0, .15, -.06, 5.82, 1.22, .14, 'relva', r=.05, rug=.9, coat=0)
    k = dict(rug=.85, coat=0, sss=0)
    tubo([(0, 0, 0), (0, 0, 1.5)], .3, '#8A5A32', raios=[1.3, .85], **k)
    for pts, r in (([(0, 0, .05), (-.4, -.45, -.3), (-1.2, -.5, -.6), (-1.6, -.5, -1.05)], .13), ([(0, 0, .05), (.4, -.45, -.35), (1.1, -.5, -.55), (1.7, -.5, -1.0)], .13), ([(0, 0, 0), (0, -.5, -.35), (.1, -.5, -1.1)], .15), ([(-.5, -.48, -.42), (-.6, -.5, -1.1)], .06), ([(.55, -.48, -.45), (.75, -.5, -1.15)], .06)):
        tubo(pts, r, '#D9A870', raios=[1.3] + [1] * (len(pts) - 2) + [.35], **k)
    P = ((-2.15, 1.65), (-1.45, 2.85), (0, 3.45), (1.45, 2.85), (2.15, 1.65))
    for x, z in P:
        tubo([(0, 0, 1.25), (x * .4, 0, 1.3 + (z - 1.3) * .6), (x, 0, z)], .1, '#8A5A32', raios=[1.4, 1, .6], **k)
        for dx, dz in ((-.42, .22), (.42, .22), (0, .42)): esfera(x + dx, .25, z + dz, .3, '#4C9F48', esc=(1, .7, .85), rug=.95, coat=0)
    for x, z in P: caixa(x, -.3, z - .28, 1.15, .1, .55, 'creme', r=.07); [esfera(x + d * .47, -.36, z, .035, 'madeirae') for d in (1, -1)]
    parte('raiz', 'raiz', (.02, -.68, -.62), 'A palavra de onde nascem todas as outras da família.'); parte('ramo', 'ramo', (-.78, -.12, 2.02), 'Cada ramo leva uma palavra da mesma família.')
