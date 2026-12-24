# Objetos soltos do vocabulário de Inglês (3.º e 7.º) e Francês (7.º): casa, ações, rotina, cidade, viagem, família e comparações.
from figuras import *
from figuras import _obj_, _bm_

PAU, ESC, MET = 'madeira', 'madeirae', dict(metal=.8, rug=.3, sss=0)
LUZ = dict(rug=.15, coat=.8)


def obj(id, pt, en, fr, **k): return objeto(id, pt, en, fr, **k)


# ---------- gente ----------
def cabeca(p, pele='pele1', cab=ESC, estilo='curto', vira=0, inc=0, fecha=False, bs='sorriso', oculos=False, bigode=False, barba=False):
    with grupo(*p, (inc, 0, vira)):
        esfera(0, 0, 0, .3, pele)
        if estilo == 'careca':
            for d in (1, -1): esfera(d * .26, .05, .03, .11, cab, esc=(.7, 1.3, 1))
            esfera(0, .22, 0, .14, cab, esc=(1.6, .7, .9))
        else:
            torno([(.315, -.02), (.325, .1), (.24, .27), (.1, .34), (0, .345)], z=-.02, cor=cab, rot=(-16, 0, 0))
        if estilo == 'longo':
            esfera(0, .16, -.1, .27, cab, esc=(1.15, .7, 1.35))
            for d in (1, -1): esfera(d * .27, .04, -.16, .12, cab, esc=(.8, 1, 2))
        if estilo == 'totos':
            for d in (1, -1): esfera(d * .37, .04, -.02, .14, cab, esc=(.9, .9, 1.4)); toro(d * .3, .03, .08, .06, .03, 'coral', rot=(0, 60 * d, 0))
        if estilo == 'rabo': tubo([(0, .26, .16), (0, .45, .05), (0, .42, -.28)], .11, cab, raios=[.8, 1.1, .4])
        if estilo == 'coque': esfera(0, .08, .39, .16, cab)
        if estilo == 'carac':
            for i in range(34):
                a = i * 2.4; h = .08 + .26 * i / 34; r = math.sqrt(max(.1, .34 ** 2 - h * h)); y = r * math.sin(a)
                if not (y < -.14 and h < .24): esfera(r * math.cos(a), y, h, .1, cab, n=20)
        if estilo == 'bebe': tubo([(0, -.02, .28), (.02, -.02, .42), (.11, -.02, .41), (.09, -.02, .35)], .035, cab)
        for d in (1, -1):
            if fecha: tubo([(d * .14, -.268, .02), (d * .095, -.285, -.012), (d * .05, -.278, .02)], .012, 'preto')
            else: esfera(d * .1, -.275, 0, .036, 'preto', esc=(1, .6, 1.25))
            esfera(d * .175, -.24, -.08, .042, 'rosac', esc=(1, .4, .7))
            if oculos: toro(d * .11, -.315, 0, .085, .014, 'tinta', rot=(90, 0, 0))
        if oculos: tubo([(-.03, -.32, .02), (.03, -.32, .02)], .012, 'tinta')
        if bigode:
            for d in (1, -1): esfera(d * .075, -.29, -.09, .07, cab, esc=(1.35, .6, .65), rot=(0, d * 18, 0))
        if barba:
            torno([(0, -.34), (.17, -.31), (.27, -.2), (.29, -.1)], cor=cab, ang=360); esfera(0, -.29, -.13, .055, '#7F1D1D', esc=(1.2, .5, .6))
        elif bs == 'o': esfera(0, -.28, -.11, .05, '#7F1D1D', esc=(1, .5, 1.2))
        elif not bigode: tubo([(-.065, -.29, -.095), (0, -.3, -.128), (.065, -.29, -.095)], .014, 'preto')


def gente(x=0, y=0, z=0, vira=0, s=1, cor='azul', calc='azule', pele='pele1', cab=ESC, estilo='curto', sapato='tinta', anca=(0, 0, .62), peito=(0, 0, 1.12), topo=(0, 0, .33),
          be=((-.36, 0, .84), (-.42, -.03, .6)), bd=((.36, 0, .84), (.42, -.03, .6)), pe=((-.13, 0, .34), (-.15, 0, .08)), pd=((.13, 0, .34), (.15, 0, .08)), saia=None, manga=True, **cara):
    """Boneco articulado, virado para -y. be/bd = (cotovelo, mão); pe/pd = (joelho, pé); vira roda o corpo todo."""
    with grupo(x, y, z, (0, 0, vira), s):
        A, P = Vector(anca), Vector(peito)
        tubo([anca, peito], .19, cor, suave=False, raios=[1.02, .92])
        for d, (j, f) in ((-1, pe), (1, pd)):
            a = A + Vector((d * .1, 0, -.02)); tubo([a, j, f], .095, calc, suave=False); esfera(f[0], f[1] - .05, f[2] - .015, .11, sapato, esc=(1, 1.45, .75))
        for d, (j, m) in ((-1, be), (1, bd)):
            o = P + Vector((d * .2, 0, -.06)); tubo([o, j, m], .072, cor if manga else pele, suave=False); esfera(*m, .09, pele)
        if saia: torno([(.36, -.24), (.33, -.14), (.2, .12), (.17, .18)], A.x, A.y, A.z, saia, suave=False)
        cabeca(tuple(P + Vector(topo)), pele, cab, estilo, **cara)


SENTA = dict(anca=(0, 0, .5), peito=(0, 0, 1.0), pe=((-.16, -.4, .5), (-.17, -.42, .1)), pd=((.16, -.4, .5), (.17, -.42, .1)))


# ---------- mobília (base em z = 0, frente para -y) ----------
def cama(cor='azul', manta='coral', gente_=False):
    for d in (-1, 1):
        for e in (-.55, .55): caixa(d * 1.02, e, 0, .14, .14, .3, ESC, r=.04)
    caixa(0, 0, .22, 2.25, 1.3, .2, PAU); caixa(.02, 0, .4, 2.12, 1.22, .24, 'branco', r=.1); caixa(-1.14, 0, .1, .17, 1.38, 1.15, PAU, r=.08); caixa(1.14, 0, .1, .15, 1.36, .66, PAU, r=.07)
    caixa(-.74, 0, .6, .46, .92, .2, cor, r=.1); caixa(.36, 0, .5, 1.42, 1.28, .2, manta, r=.09); caixa(-.3, 0, .66, .24, 1.29, .08, 'creme', r=.035)


def mesa(l=1.8, p=1.1, a=.9, cor=PAU):
    caixa(0, 0, a - .14, l, p, .14, cor, r=.05)
    for d in (-1, 1):
        for e in (-1, 1): cilindro(d * (l / 2 - .16), e * (p / 2 - .15), 0, .075, a - .1, ESC, r2=.095)


def cadeira(cor='turq'):
    for d in (-1, 1):
        for e in (-1, 1): cilindro(d * .36, e * .33, 0, .06, .66, ESC)
        caixa(d * .36, .33, .6, .11, .11, .95, ESC, r=.045)
    caixa(0, 0, .62, .95, .88, .15, cor, r=.07); caixa(0, .33, 1.18, .92, .13, .42, cor, r=.07)


def sofa(cor='coral'):
    c = mistura(cor, 'branco', .18)
    for d in (-1, 1): cilindro(d * .9, -.3, 0, .09, .16, ESC); cilindro(d * .9, .35, 0, .09, .16, ESC)
    caixa(0, .02, .13, 2.2, 1.0, .35, cor, r=.14); caixa(0, .42, .2, 2.2, .34, 1.0, cor, r=.17)
    for d in (-1, 1): caixa(d * 1.1, -.02, .13, .34, 1.08, .72, cor, r=.16); caixa(d * .47, -.1, .44, .9, .82, .2, c, r=.1)
    caixa(.62, .14, .66, .5, .18, .46, 'amarelo', r=.1, rot=(-12, 8, 0))


def candeeiro(cor='turq'):
    cilindro(0, 0, 0, .42, .1, cor, bis=.04); tubo([(0, 0, .05), (0, 0, 1.2)], .06, 'amarelo', suave=False); torno([(.62, 0), (.6, .03), (.36, .66), (.33, .68)], z=1.0, cor='amareloc', suave=False, emis=.45); esfera(0, 0, 1.05, .2, 'amareloc', emis=2.5)


def portas(l, a, p, cor, z=.14, n=2, pux='amarelo'):
    for i in range(n):
        d = -l / 2 + l / n * (i + .5); caixa(d, -p / 2 - .02, z, l / n - .08, .06, a, cor, r=.03); esfera(d + (l / n * .3) * (1 if i == 0 else -1), -p / 2 - .08, z + a / 2, .06, pux)


def roupeiro():
    for d in (-1, 1): esfera(d * .6, -.15, .06, .09, ESC)
    caixa(0, 0, .1, 1.5, .7, 2.3, PAU); caixa(0, 0, 2.36, 1.66, .82, .14, ESC, r=.05); portas(1.42, 1.65, .7, '#E3AB72', z=.66); caixa(0, -.37, .2, 1.34, .06, .36, '#E3AB72', r=.03); esfera(0, -.43, .38, .06, 'amarelo')
    for d in (-1, 1): caixa(d * .36, -.41, 1.0, .44, .02, 1.05, '#D89A5E', r=.01)


def armario(cor='turq'):
    for d in (-1, 1): esfera(d * .7, -.2, .06, .09, ESC)
    caixa(0, 0, .1, 1.7, .65, 1.15, cor); caixa(0, 0, 1.22, 1.86, .76, .12, PAU, r=.045); portas(1.6, .62, .65, 'turqc', z=.2)
    for d in (-1, 1): caixa(d * .4, -.34, .9, .72, .06, .26, 'turqc', r=.03); esfera(d * .4, -.4, 1.03, .05, 'amarelo')
    for i, c in enumerate(('coral', 'amarelo', 'azul')): torno([(0, 0), (.14, 0), (.2, .12), (.17, .26), (.19, .3)], -.5 + i * .5, 0, 1.34, c)


def frigorifico(cor='gelo'):
    caixa(0, 0, .05, 1.1, .8, 2.2, cor, r=.16); caixa(0, -.405, 1.5, 1.06, .02, .035, 'cinzae', r=.01)
    for z, a in ((1.62, .36), (.8, .56)): caixa(-.36, -.47, z, .09, .09, a, 'cinza', r=.04, **MET)
    for x, z, c in ((.1, 1.0, 'coral'), (.3, .7, 'amarelo'), (.18, 1.9, 'verde')): esfera(x, -.41, z, .09, c, esc=(1, .4, 1))


def fogao():
    caixa(0, 0, .05, 1.35, .9, 1.15, 'branco', r=.08); caixa(0, 0, 1.19, 1.38, .93, .08, 'cinzae', r=.03); caixa(0, .42, 1.2, 1.35, .1, .5, 'branco', r=.04)
    caixa(0, -.46, .2, 1.05, .05, .65, 'cinzae', r=.04); caixa(0, -.49, .3, .8, .03, .42, '#FFB347', r=.02, emis=.35); tubo([(-.4, -.54, .8), (.4, -.54, .8)], .04, 'cinza', **MET)
    for i in range(4): cilindro(-.45 + i * .3, -.45, 1.05, .07, .07, 'coral', rot=(90, 0, 0), bis=.015)
    for d in (-1, 1): toro(d * .33, -.08, 1.29, .2, .035, 'preto')
    torno([(0, 0), (.25, 0), (.29, .05), (.29, .32), (.31, .34)], -.33, -.08, 1.3, 'coral', suave=False); cilindro(-.33, -.08, 1.62, .31, .06, '#C93B3B'); esfera(-.33, -.08, 1.72, .07, 'amarelo')
    for d in (-1, 1): toro(-.33 + d * .33, -.08, 1.52, .07, .025, 'preto')


def banheira(agua=True):
    for d in (-1, 1):
        for e in (-.3, .3): esfera(d * .75, e, .14, .14, 'amarelo', **MET)
    with grupo(0, 0, .18, esc=(1.6, .85, 1)):
        torno([(0, 0), (.5, .02), (.66, .2), (.72, .62), (.78, .66), (.72, .72), (.64, .66), (.6, .4), (0, .36)], cor='branco'); cilindro(0, 0, .52, .62, .08, 'agua', **LUZ)
    for x, y, r in ((-.3, -.1, .19), (0, .1, .24), (.3, -.05, .17), (.1, -.25, .13), (-.55, .1, .13), (.55, .1, .1)): esfera(x, y, .84, r, 'gelo', rug=.1, coat=1)
    tubo([(1.05, .1, .7), (1.05, .1, 1.18), (.78, .05, 1.2), (.76, .05, 1.08)], .065, 'cinza', **MET)
    if agua:  # pato de borracha
        esfera(.5, -.3, .93, .18, 'amarelo', esc=(1.15, .9, .85)); esfera(.4, -.34, 1.15, .13, 'amarelo'); cone(.3, -.38, 1.13, .06, .13, 'laranja', rot=(0, -90, 15)); esfera(.37, -.45, 1.19, .022, 'preto')


def duche():
    caixa(0, 0, 0, 1.5, 1.2, .2, 'branco', r=.08); caixa(0, .55, .15, 1.5, .1, 2.15, 'turqc', r=.04); caixa(-.7, 0, .15, .1, 1.1, 2.15, 'turqc', r=.04)
    for z in (.7, 1.25, 1.8): caixa(0, .49, z, 1.38, .02, .025, 'branco', r=.008)
    tubo([(.1, .5, .8), (.1, .5, 2.0), (.1, .1, 2.1)], .055, 'cinza', **MET); cone(.1, .05, 1.9, .26, .2, 'cinza', **MET)
    for i in range(30): a = i * 2.4; r = .03 + .33 * (i % 7) / 7; z = 1.75 - (i * .137 % 1.3); esfera(.1 + r * math.cos(a), .05 + r * math.sin(a), z, .045, 'azul', esc=(1, 1, 2), n=12, emis=.25)
    caixa(.5, -.3, .2, .24, .16, .1, 'rosa', r=.05)


def televisao(z=0, ecra=True):
    for d in (-1, 1): tubo([(d * .5, 0, z + .3), (d * .75, -.1, z + .04)], .06, 'cinzae')
    caixa(0, 0, z + .25, 2.1, .22, 1.3, 'tinta', r=.08); caixa(0, -.12, z + .34, 1.92, .03, 1.12, '#7DD3FC', r=.02, emis=.55)
    if ecra:
        corte([(-.94, 0), (.94, 0), (.94, .22), (.45, .42), (0, .2), (-.5, .5), (-.94, .2)], .02, '#5CC96B', 0, -.16, z + .36, emis=.3); esfera(.55, -.15, z + 1.17, .17, 'amarelo', esc=(1, .2, 1), emis=.8)


def secretaria(cadeira_=False):
    mesa(2.0, 1.0, 1.0); caixa(.55, 0, .34, .72, .9, .55, PAU); [(caixa(.55, -.47, z, .62, .05, .22, '#E3AB72', r=.02), esfera(.55, -.52, z + .11, .045, 'amarelo')) for z in (.38, .63)]
    with grupo(-.55, .05, 1.0, (0, 0, 0)):
        cilindro(0, .2, 0, .17, .06, 'coral'); tubo([(0, .2, .03), (-.08, .2, .45), (.18, .1, .68)], .03, 'coral', suave=False); cone(.24, .06, .5, .18, .24, 'coral', rot=(0, -25, 0)); esfera(.21, .06, .52, .07, 'amareloc', emis=2)
    livro(.12, -.15, 1.01, .34, 'azul', rot=(0, 0, -8)); cilindro(.72, .15, 1.0, .11, .24, 'turq')
    for i, c in enumerate(('coral', 'amarelo', 'verde')): lapis(.67 + i * .05, .15, 1.05, .22, c, rot=(0, (i - 1) * 14, 0), r=.03)


def lombadas(x0, x1, z, y, a=.46, semente=1):
    random.seed(semente); x = x0
    while x < x1 - .14:
        l = random.uniform(.11, .18); h = random.uniform(.72, 1) * a; caixa(x + l / 2, y, z, l * .93, .36, h, random.choice(('coral', 'azul', 'amarelo', 'verde', 'violeta', 'laranja', 'turq')), r=.025); x += l


def estante():
    caixa(0, .24, 0, 1.6, .1, 2.2, '#E3AB72', r=.02)
    for d in (-1, 1): caixa(d * .8, 0, 0, .13, .6, 2.25, PAU, r=.04)
    for i, z in enumerate((.02, .72, 1.42, 2.14)): caixa(0, 0, z, 1.66, .6, .11, PAU, r=.03)
    for i, z in enumerate((.13, .83, 1.53)): lombadas(-.72, .72 - (.4 if i == 1 else 0), z, -.03, .52, i + 3)
    torno([(0, 0), (.13, 0), (.17, .1), (.12, .22), (.14, .26)], .5, -.05, .83, 'coral'); esfera(.5, -.05, 1.2, .16, 'verde')


def porta(cor='coral', s=1):
    with grupo(0, 0, 0, esc=s):
        caixa(0, .06, 0, 1.35, .2, 2.35, 'creme', r=.05); caixa(0, -.05, 0, 1.08, .12, 2.18, cor, r=.04)
        for z, a in ((1.18, .78), (.2, .76)): caixa(0, -.12, z, .72, .05, a, mistura(cor, 'branco', .22), r=.04)
        esfera(.37, -.2, 1.05, .09, 'amarelo', **MET)


def janela(z=0, cortinas=True):
    caixa(0, .06, z, 1.8, .16, 1.65, 'branco', r=.05); caixa(0, -.03, z + .12, 1.54, .04, 1.4, '#8FD3FF', r=.01, emis=.3)
    esfera(.42, -.05, z + 1.18, .17, 'amarelo', esc=(1, .2, 1), emis=1); corte([(-.77, 0), (.77, 0), (.77, .25), (.3, .5), (-.1, .3), (-.45, .55), (-.77, .3)], .02, 'relva', 0, -.08, z + .12)
    caixa(0, -.09, z + .12, .09, .06, 1.42, 'branco', r=.02); caixa(0, -.09, z + .78, 1.56, .06, .09, 'branco', r=.02); caixa(0, -.12, z - .04, 1.96, .34, .12, PAU, r=.04)
    if cortinas:
        for d in (1, -1):
            for i in range(3): tubo([(d * (.98 - i * .13), -.16, z + 1.72), (d * (1.02 - i * .09), -.16, z + .95), (d * (.98 - i * .12), -.16, z + .2)], .085, 'coral')
        tubo([(-1.15, -.16, z + 1.76), (1.15, -.16, z + 1.76)], .045, ESC, suave=False)


def sanita():
    torno([(0, 0), (.36, 0), (.3, .12), (.26, .34), (.5, .58), (.56, .78), (0, .76)], 0, -.1, 0, 'branco', suave=False); toro(0, -.1, .82, .43, .085, 'turq'); cilindro(0, -.1, .7, .4, .08, 'agua', **LUZ)
    caixa(0, .48, .55, 1.0, .34, .85, 'branco', r=.1); caixa(0, .48, 1.4, 1.08, .42, .12, 'gelo', r=.05); cilindro(0, .48, 1.52, .09, .06, 'cinza', **MET)


def espelho():
    for d in (-1, 1): tubo([(d * .5, .1, .05), (0, .12, .5)], .07, ESC, suave=False)
    cilindro(0, .12, .0, .55, .09, ESC)
    with grupo(0, 0, 1.33, esc=(.74, 1, 1)):
        cilindro(0, .12, 0, .98, .2, PAU, rot=(90, 0, 0), bis=.08); cilindro(0, -.08, 0, .82, .03, '#BFE6FF', rot=(90, 0, 0), rug=.05, coat=1, emis=.15)
        for x, z, l in ((-.3, .28, .5), (-.1, .06, .3)): tubo([(x - l / 3, -.12, z - l / 3), (x + l / 3, -.12, z + l / 3)], .045, 'branco', emis=1)


def degraus(n=5, cor=PAU):
    for i in range(n): caixa(-.8 + i * .4, 0, 0, .42, 1.1, .28 * (i + 1), 'creme', r=.03); caixa(-.82 + i * .4, 0, .28 * (i + 1), .46, 1.18, .08, cor, r=.03)
    for i in (0, 2, 4): tubo([(-.8 + i * .4, .5, .28 * (i + 1)), (-.8 + i * .4, .5, .28 * (i + 1) + .65)], .045, 'coral', suave=False)
    tubo([(-.85, .5, .9), (.85, .5, 2.02)], .075, 'coral', suave=False)


for _id, pt, en, fr, f, k in (
        ('bed', 'cama', 'bed', 'le lit', cama, dict(elev=24, azim=-28)), ('table', 'mesa', 'table', 'la table', mesa, dict(elev=22, azim=-28)), ('chair', 'cadeira', 'chair', 'la chaise', cadeira, dict(azim=-30)),
        ('sofa', 'sofá', 'sofa', 'le canapé', sofa, dict(elev=18)), ('lamp', 'candeeiro', 'lamp', 'la lampe', candeeiro, {}), ('wardrobe', 'roupeiro', 'wardrobe', 'l’armoire', roupeiro, {}),
        ('cupboard', 'armário', 'cupboard', 'le placard', armario, {}), ('fridge', 'frigorífico', 'fridge', 'le frigo', frigorifico, {}), ('cooker', 'fogão', 'cooker', 'la cuisinière', fogao, {}),
        ('bath', 'banheira', 'bath', 'la baignoire', banheira, dict(elev=20)), ('shower', 'duche', 'shower', 'la douche', duche, dict(azim=15)), ('tv', 'televisão', 'TV', 'la télé', televisao, dict(azim=-16)),
        ('desk', 'secretária', 'desk', 'le bureau', secretaria, dict(elev=20)), ('bookcase', 'estante', 'bookcase', 'l’étagère', estante, {}), ('door', 'porta', 'door', 'la porte', porta, {}),
        ('window', 'janela', 'window', 'la fenêtre', janela, {}), ('toilet', 'sanita', 'toilet', 'les toilettes', sanita, dict(elev=24, azim=-30)), ('mirror', 'espelho', 'mirror', 'le miroir', espelho, {}),
        ('stairs', 'escadas', 'stairs', 'l’escalier', degraus, {})):
    obj(_id, pt, en, fr, **k)(f)


@obj('clock', 'relógio', 'clock', 'l’horloge')
def _(): relogio(0, 0, 0, 1, 10, 10, 'coral')


# ---------- divisões ----------
def sala_l(parede, chao, l=3.4, p=2.6, a=2.4, xadrez=None):
    caixa(0, 0, -.22, l, p, .22, chao, r=.03)
    if xadrez:
        for i in range(6):
            for j in range(5):
                if (i + j) % 2: caixa(-l / 2 + l / 6 * (i + .5), -p / 2 + p / 5 * (j + .5), -.005, l / 6, p / 5, .015, xadrez, r=.002)
    caixa(0, p / 2 + .07, -.22, l, .16, a, parede, r=.03); caixa(-l / 2 - .07, .07, -.22, .16, p + .16, a, mistura(parede, 'preto', .12), r=.03)


def pos(x, y, z, f, s=1, rot=0, *a):
    with grupo(x, y, z, (0, 0, rot), s): f(*a)


D = dict(azim=24, elev=25)


@obj('kitchen', 'cozinha', 'kitchen', 'la cuisine', **D)
def _():
    sala_l('amareloc', 'creme', xadrez='turq'); pos(-1.1, .85, 0, frigorifico, .85); pos(.02, .85, 0, fogao, .88)
    pos(1.12, .9, 0, armario, .65); pos(.35, -.45, 0, mesa, .62); maca(.15, -.45, .56, .42); maca(.55, -.4, .56, .4, 'verde')


@obj('bathroom', 'casa de banho', 'bathroom', 'la salle de bains', **D)
def _():
    sala_l('turqc', 'gelo', xadrez='azulc'); pos(.45, .75, 0, banheira, .82)
    pos(-1.15, -.35, 0, sanita, .72, 90)
    with grupo(-1.2, .7, 0): torno([(0, 0), (.18, 0), (.12, .6), (.34, .85), (.36, .92), (0, .88)], cor='branco', suave=False); pos(0, .33, 1.0, espelho, .48)


@obj('bedroom', 'quarto', 'bedroom', 'la chambre', **D)
def _():
    sala_l('violetac', PAU); pos(-.15, .5, 0, cama, 1.05); pos(1.2, -.55, 0, candeeiro, .62)
    with grupo(.55, 1.24, 1.05, esc=.55): janela()
    with grupo(-1.66, -.2, 1.2, (0, 0, 90)): caixa(0, 0, 0, .7, .05, .55, 'amarelo'); estrela(0, -.05, .28, .18, 'coral')
    cilindro(.2, -.65, 0, .55, .03, 'coral')


@obj('living-room', 'sala', 'living room', 'le salon', **D)
def _():
    sala_l('#FFC9A8', PAU); pos(-.25, .75, 0, sofa, 1.0); pos(1.3, .8, 0, candeeiro, .9); cilindro(0, -.4, 0, .85, .03, 'turq'); pos(.0, -.4, 0, mesa, .5)
    with grupo(-1.62, -.4, .0, (0, 0, 90), .62): televisao(.55); caixa(0, 0, 0, 1.6, .6, .55, ESC)


@obj('dining-room', 'sala de jantar', 'dining room', 'la salle à manger', **D)
def _():
    sala_l('#BFE3B4', PAU); pos(0, 0, 0, mesa, 1.0); pos(-.3, .8, 0, cadeira, .9); pos(.75, .8, 0, cadeira, .9); pos(-1.2, 0, 0, cadeira, .9, 90); pos(1.2, -.1, 0, cadeira, .9, -90)
    for x in (-.45, .45): prato(x, -.15, .9, .27); esfera(x, -.15, .98, .1, 'laranja', esc=(1.3, 1, .6))
    torno([(0, 0), (.12, 0), (.17, .12), (.07, .3), (.1, .36)], 0, .15, .9, 'azul')
    for x, c in ((-.1, 'coral'), (.08, 'amarelo'), (0, 'rosa')): esfera(x, .15, 1.38 + abs(x), .09, c)
    tubo([(0, 0, 2.4), (0, 0, 1.95)], .025, 'tinta', suave=False); cone(0, 0, 1.72, .36, .26, 'coral'); esfera(0, 0, 1.72, .1, 'amareloc', emis=2)


def flor(x, y, z=0, cor='coral', s=1):
    with grupo(x, y, z, esc=s):
        tubo([(0, 0, 0), (0, 0, .5)], .035, 'verdee'); esfera(.1, 0, .2, .1, 'verde', esc=(1.2, .5, .5))
        for i in range(6): a = i * math.pi / 3; esfera(.15 * math.cos(a), -.02, .6 + .15 * math.sin(a), .11, cor, esc=(1, .55, 1))
        esfera(0, -.09, .6, .09, 'amarelo')


@obj('garden', 'jardim', 'garden', 'le jardin', elev=24)
def _():
    caixa(0, 0, -.3, 3.3, 2.4, .3, 'relva', r=.1)
    for i in range(12): caixa(-1.5 + i * .27, 1.05, 0, .17, .08, .65, 'branco', r=.04)
    caixa(0, 1.11, .4, 3.2, .05, .09, 'branco'); arvore(-.95, .5, 1.6)
    for i, c in enumerate(('coral', 'violeta', 'rosa', 'laranja', 'coral')): flor(.0 + i * .34, .45 - .12 * (i % 2), 0, c, .95 + .2 * (i % 2))
    for i in range(4): cilindro(.15 + .1 * i, -.9 + .28 * i, 0, .17, .04, 'areia')
    with grupo(.95, -.45, 0, esc=.9): caixa(0, 0, 0, .55, .36, .42, 'azul', r=.14); toro(-.02, 0, .46, .17, .04, 'azul', rot=(90, 0, 0)); tubo([(.22, 0, .12), (.6, 0, .48)], .05, 'azul'); cone(.6, 0, .47, .1, .12, 'amarelo', rot=(0, 225, 0))


def carro(cor='coral'):
    for x in (-.75, .75):
        for y in (-.55, .55): cilindro(x, y + (.09 if y < 0 else .09), .36, .36, .22, 'tinta', rot=(90, 0, 0), bis=.07); cilindro(x, y - (.14 if y < 0 else -.1), .36, .16, .05, 'cinza', rot=(90, 0, 0), **MET)
    caixa(0, 0, .3, 2.45, 1.1, .55, cor, r=.24); caixa(-.12, 0, .74, 1.4, 1.0, .58, cor, r=.27)
    for x, l in ((-.48, .52), (.18, .5)): caixa(x, -.49, .88, l, .05, .32, '#BFE6FF', r=.09, **LUZ)
    caixa(.56, 0, .88, .05, .76, .32, '#BFE6FF', r=.02, **LUZ)
    for y in (-.32, .32): esfera(1.2, y, .6, .11, 'amareloc', emis=1.2); esfera(-1.21, y, .6, .08, 'coral', emis=.6)


@obj('garage', 'garagem', 'garage', 'le garage', azim=16, elev=17)
def _():
    caixa(0, .2, -.2, 3.3, 2.5, .2, 'cinza', r=.03); caixa(0, 1.3, 0, 3.0, .2, 2.0, 'creme')
    for d in (-1, 1): caixa(d * 1.5, .55, 0, .24, 1.7, 2.0, 'creme')
    with grupo(0, 1.6, 1.95, (90, 0, 0)): forma([(-1.85, 0), (1.85, 0), (0, .8)], 2.1, 'coral', r=.06)
    for i in range(3): caixa(0, -.24, 1.62 + i * .14, 2.8, .06, .13, 'cinzae', r=.02)
    pos(0, .1, 0, carro, .95, -90, 'azul')


@obj('hall', 'entrada', 'hall', 'l’entrée', **D)
def _():
    sala_l('#FFD9A0', '#C9A06A'); pos(.45, 1.22, 0, porta, .92, 0, 'turq'); caixa(.45, .8, 0, 1.0, .55, .04, 'coral', r=.02)
    with grupo(-1.1, .85, 0):
        cilindro(0, 0, 0, .28, .08, ESC); tubo([(0, 0, 0), (0, 0, 1.75)], .06, ESC, suave=False); esfera(0, 0, 1.8, .09, ESC)
        for d in (1, -1): tubo([(0, 0, 1.55), (d * .28, -.05, 1.7)], .045, ESC)
        torno([(.3, 0), (.2, .5), (.09, .72)], .25, -.12, .9, 'coral', suave=False); esfera(-.26, -.08, 1.74, .18, 'azul', esc=(1, 1, .65))
    for x in (-1.45, -1.15): esfera(x, -.55, .09, .13, 'violeta', esc=(1, 1.6, .7))


# ---------- ações ----------
MENINA = dict(cor='rosa', calc='violeta', cab='#3B2416', estilo='rabo', pele='pele2')
MENINO = dict(cor='azul', calc='azule', cab='#E0A030', pele='pele1')


def agua_(x=0, y=0, z=0, l=2.8, p=1.3, a=.5):
    caixa(x, y, z, l, p, a, 'agua', r=.16, alfa=.55, rug=.08)
    for i, (u, v) in enumerate(((-.9, -.45), (-.2, -.5), (.6, -.4), (1.0, .2), (-1.1, .15), (.2, .4))): tubo([(x + u - .22, y + v, z + a + .01), (x + u, y + v, z + a + .07), (x + u + .22, y + v, z + a + .01)], .035, 'gelo')


@obj('swim', 'nadar', 'swim', 'nager', azim=-12, elev=18)
def _():
    agua_(a=.55); tubo([(-.55, 0, .55), (.2, 0, .68)], .2, 'coral', suave=False)
    cabeca((.55, -.05, .88), 'pele2', '#3B2416', vira=15); toro(.55, -.05, .99, .255, .075, 'amarelo', rot=(-8, 0, 0)); esfera(.55, -.03, 1.08, .24, 'amarelo', esc=(1, 1, .7))
    tubo([(.2, -.2, .7), (.15, -.35, 1.25), (.75, -.4, 1.35), (1.15, -.4, .8)], .08, 'pele2'); esfera(1.15, -.4, .76, .11, 'pele2')
    tubo([(.15, .25, .65), (-.35, .35, .7), (-.8, .35, .5)], .075, 'pele2')
    for x, z, r in ((-.95, .75, .13), (-1.15, .95, .09), (-.8, 1.0, .07), (1.3, .72, .1), (1.45, .92, .06), (1.0, .65, .09)): esfera(x, -.3, z, r, 'gelo', **LUZ)


def riscos(x, z, y=0):
    for i, l in enumerate((.45, .6, .4)): tubo([(x - l, y, z + i * .28), (x, y, z + i * .28)], .03, 'cinza', suave=False)


@obj('run', 'correr', 'run', 'courir', azim=-8)
def _():
    gente(vira=72, cor='coral', calc='azule', cab='#2B1B10', pele='pele3', sapato='amarelo', anca=(0, .02, .75), peito=(0, -.14, 1.24), topo=(0, -.05, .33),
          be=((-.3, .28, 1.04), (-.32, .25, .75)), bd=((.3, -.42, 1.0), (.26, -.66, 1.28)), pe=((-.12, -.5, .66), (-.13, -.55, .2)), pd=((.12, .28, .45), (.13, .75, .62)))
    riscos(-.75, .55)


@obj('jump', 'saltar', 'jump', 'sauter')
def _():
    gente(z=.55, **MENINA, be=((-.48, 0, 1.3), (-.62, -.03, 1.66)), bd=((.48, 0, 1.3), (.62, -.03, 1.66)), pe=((-.36, -.12, .42), (-.3, .22, .24)), pd=((.36, -.12, .42), (.3, .22, .24)), bs='o')
    cilindro(0, 0, 0, .75, .08, 'relva')


def roda(x, z, r=.52, y=0):
    toro(x, y, z, r, .09, 'tinta', rot=(90, 0, 0)); toro(x, y, z, r - .09, .03, 'cinza', rot=(90, 0, 0), **MET); cilindro(x, y + .09, z, .08, .18, 'cinza', rot=(90, 0, 0))
    for i in range(8): a = i * math.pi / 4 + .2; tubo([(x, y, z), (x + (r - .1) * math.cos(a), y, z + (r - .1) * math.sin(a))], .014, 'cinza', suave=False)


def bicicleta(cor='coral'):
    roda(-.82, .61); roda(.82, .61)
    P = lambda a, b: tubo([(a[0], 0, a[1]), (b[0], 0, b[1])], .065, cor, suave=False)
    R, F, B, S, H = (-.82, .61), (.82, .61), (-.1, .58), (-.34, 1.14), (.52, 1.18)
    for a, b in ((R, B), (R, S), (B, S), (B, H), (S, H), (H, F)): P(a, b)
    P(H, (.45, 1.4)); tubo([(.45, -.3, 1.38), (.45, 0, 1.42), (.45, .3, 1.38)], .045, 'tinta'); P(S, (-.38, 1.24)); caixa(-.4, 0, 1.2, .4, .2, .11, 'tinta', r=.05)
    cilindro(-.1, .08, .58, .15, .14, 'amarelo', rot=(90, 0, 0)); tubo([(-.1, -.14, .58), (.08, -.14, .42)], .035, 'cinzae'); caixa(.1, -.22, .38, .2, .14, .07, 'tinta', r=.02)


@obj('ride-a-bike', 'andar de bicicleta', 'ride a bike', 'faire du vélo', azim=-10)
def _():
    bicicleta('coral')
    with grupo(-.1, 0, 0):
        gente(vira=90, cor='amarelo', calc='azul', cab='#3B2416', estilo='longo', pele='pele1', anca=(0, .28, 1.32), peito=(0, -.02, 1.76), topo=(0, -.08, .3),
              be=((-.3, -.22, 1.55), (-.27, -.52, 1.42)), bd=((.3, -.22, 1.55), (.27, -.52, 1.42)), pe=((-.2, -.2, 1.08), (-.2, -.12, .5)), pd=((.2, -.24, .95), (.2, .1, .72)), inc=4)
    toro(0, 0, 0, .001, .001, 'cinza')
    with grupo(-.08, 0, 2.14, (0, 0, 0)): esfera(0, 0, .12, .33, 'turq', esc=(1.1, 1, .62))


def nota_m(x, z, s=1, cor='violeta', y=-.3, dupla=False):
    with grupo(x, y, z, esc=s):
        for dx in (0, .38) if dupla else (0,): esfera(dx, 0, 0, .12, cor, esc=(1.25, .8, .9)); tubo([(dx + .12, 0, .02), (dx + .12, 0, .48)], .035, cor, suave=False)
        tubo([(.12, 0, .48), (.5, 0, .5)] if dupla else [(.12, 0, .48), (.3, 0, .36), (.3, 0, .18)], .06 if dupla else .04, cor, suave=dupla is False)


@obj('sing', 'cantar', 'sing', 'chanter')
def _():
    gente(cor='violeta', calc='violeta', saia='violeta', cab='#B5451B', estilo='longo', sapato='coral', bs='o', inc=-8,
          be=((-.44, -.05, .92), (-.62, -.1, 1.22)), bd=((.34, -.24, .82), (.08, -.4, 1.08)))
    cone(.05, -.43, .92, .03, .28, 'cinzae'); cilindro(.02, -.45, .95, .055, .3, 'tinta', r2=.07, rot=(12, 0, 0)); esfera(.02, -.5, 1.28, .11, 'cinza', **MET)
    nota_m(-1.0, 1.55, .85, 'coral'); nota_m(.68, 1.5, .9, 'azul', dupla=True); nota_m(.85, .85, .7, 'verde')


@obj('dance', 'dançar', 'dance', 'danser', azim=-10)
def _():
    cilindro(0, 0, -.08, .95, .08, 'violeta')
    gente(cor='rosa', calc='pele2', saia='rosa', pele='pele2', cab='#2B1B10', estilo='coque', sapato='coral', peito=(.06, 0, 1.11), be=((-.42, 0, 1.22), (-.62, -.04, 1.55)), bd=((.5, 0, .96), (.86, -.05, 1.1)),
          pe=((-.15, 0, .34), (-.12, 0, .08)), pd=((.45, -.08, .42), (.76, -.1, .32)))
    nota_m(-1.0, .8, .75, 'coral', dupla=True); nota_m(.85, 1.6, .85, 'azul'); nota_m(.45, 1.95, .6, 'verde')


def folha_des(x, y, z, l=1.0, p=.75, rot=(0, 0, 0)):
    with grupo(x, y, z, rot):
        caixa(0, 0, 0, l, p, .035, 'branco', r=.012)
        with grupo(0, 0, .045): esfera(-l * .25, p * .2, 0, .1, 'amarelo', esc=(1, 1, .15)); forma([(0, -.22), (.4, -.22), (.4, .0), (.2, .18), (0, .0)], .012, 'coral', r=.003); tubo([(-.42, -.22, 0), (-.25, -.05, 0), (-.1, -.2, 0), (.0, -.12, 0)], .022, 'verde')


@obj('draw', 'desenhar', 'draw', 'dessiner', elev=26, azim=-15)
def _():
    gente(y=.45, **MENINO, **SENTA, be=((-.42, -.14, .78), (-.3, -.5, .98)), bd=((.42, -.14, .84), (.2, -.48, 1.1)), inc=14)
    pos(0, -.35, 0, mesa, 1.0, 0, 1.75, .85, .9); folha_des(0, -.4, .9, 1.05, .68)
    lapis(.18, -.5, .99, .42, 'coral', rot=(-10, 22, 0), r=.05)
    for i, c in enumerate(('azul', 'verde', 'violeta')): lapis(.64 + i * .1, -.55, .95, .34, c, rot=(-90, 0, 8 * i), r=.04)


@obj('climb', 'trepar', 'climb', 'grimper', azim=-12)
def _():
    caixa(0, .45, 0, 2.0, .45, 2.9, '#C9A57C', r=.2)
    for i, (x, z, c) in enumerate(((-.75, .35, 'coral'), (.65, .6, 'azul'), (-.55, 1.05, 'amarelo'), (.75, 1.45, 'verde'), (-.8, 1.95, 'violeta'), (.55, 2.45, 'coral'), (-.3, 2.6, 'azul'), (.15, .2, 'amarelo'))): esfera(x, .2, z, .13, c, esc=(1.3, .9, .9))
    gente(y=-.05, z=.25, vira=180, cor='laranja', calc='verdee', cab='#2B1B10', pele='pele2', anca=(0, 0, .85), peito=(.05, 0, 1.38), be=((.5, -.05, 1.3), (.55, -.15, 1.72)), bd=((-.3, -.05, 1.65), (-.3, -.2, 2.2)),
          pe=((.42, 0, .75), (.55, -.1, .38)), pd=((-.45, -.05, .85), (-.6, -.15, .52)))
    tubo([(0, -.05, 1.1), (.15, -.2, .7), (.05, .1, 0)], .03, 'coral'); toro(0, -.03, 1.12, .2, .045, 'coral')


@obj('read', 'ler', 'read', 'lire', azim=-12)
def _():
    gente(cor='verde', calc='azule', cab='#B5451B', estilo='totos', oculos=True, inc=12, anca=(0, 0, .3), peito=(0, .02, .82), be=((-.42, -.2, .5), (-.36, -.56, .6)), bd=((.42, -.2, .5), (.36, -.56, .6)),
          pe=((-.52, -.3, .16), (.05, -.5, .12)), pd=((.52, -.3, .16), (-.05, -.38, .1)))
    livro(0, -.62, .68, .42, 'coral', rot=(62, 0, 0))
    for i, c in enumerate(('azul', 'amarelo', 'violeta')): caixa(.92, .2, i * .17, .55, .42, .16, c, r=.03, rot=(0, 0, i * 9))


@obj('write', 'escrever', 'write', 'écrire', elev=30, azim=-14)
def _():
    nota(0, 0, 0, 1.7, 2.0, 'branco', linhas=7)
    tubo([(-.45, .5, .13), (-.35, .62, .13), (-.25, .45, .13), (-.12, .6, .13), (0, .45, .13), (.12, .55, .13), (.3, .5, .13)], .028, 'azule'); tubo([(-.45, .25, .13), (-.3, .33, .13), (-.2, .2, .13), (-.05, .3, .13), (.05, .24, .13)], .028, 'azule')
    with grupo(.12, .2, .16, (0, 34, -22)): lapis(0, 0, 0, 1.1, 'amarelo', r=.1)
    with grupo(.5, .02, .55): esfera(0, 0, 0, .25, 'pele2', esc=(1.15, 1, .85)); esfera(-.22, .05, .02, .1, 'pele2'); esfera(-.14, .2, -.02, .1, 'pele2'); tubo([(.1, -.05, 0), (.55, -.45, .0)], .17, 'pele2'); tubo([(.48, -.38, 0), (.9, -.75, 0)], .22, 'azul')


def chapeu_chef(x, y, z, s=1):
    with grupo(x, y, z, esc=s):
        cilindro(0, 0, 0, .22, .22, 'branco'); [esfera(a, b, .3, .17, 'branco') for a, b in ((-.14, 0), (.14, 0), (0, -.1), (0, .1))]; esfera(0, 0, .38, .18, 'branco')


@obj('cook', 'cozinhar', 'cook', 'cuisiner', azim=-12, elev=18)
def _():
    gente(x=-.55, y=.3, z=.25, cor='branco', calc='azule', cab='#2B1B10', pele='pele3', be=((-.36, -.1, .82), (-.2, -.4, .75)), bd=((.42, -.3, .95), (.66, -.55, 1.18)))
    chapeu_chef(-.55, .3, 1.98); caixa(-.55, .09, .72, .34, .06, .55, 'coral')
    caixa(.55, -.2, 0, 1.15, .85, .85, 'branco', r=.08); caixa(.55, -.2, .84, 1.18, .88, .07, 'cinzae', r=.03)
    for i in range(3): cilindro(.25 + i * .3, -.66, .6, .065, .06, 'coral', rot=(90, 0, 0))
    torno([(0, 0), (.3, 0), (.38, .08), (.4, .4), (.43, .42), (.37, .42), (.34, .12), (0, .1)], .65, -.25, .91, 'coral', suave=False)
    cilindro(.65, -.25, 1.18, .35, .07, 'laranja'); [esfera(.65 + a, -.25 + b, 1.27, .08, c) for a, b, c in ((-.15, -.1, 'verde'), (.12, .05, 'coral'), (.05, -.18, 'amarelo'))]
    tubo([(.65, -.55, 1.2), (.75, -.25, 1.6)], .04, PAU, suave=False); [tubo([(a, -.1, 1.55), (a + .08, -.1, 1.72), (a - .04, -.1, 1.88), (a + .04, -.1, 2.04)], .028, 'gelo') for a in (.5, .95)]


@obj('play-football', 'jogar futebol', 'play football', 'jouer au foot', azim=-10)
def _():
    caixa(.15, 0, -.1, 2.4, 1.2, .1, 'relva', r=.05)
    gente(x=-.35, vira=55, cor='coral', calc='branco', pele='pele3', cab='#1A120B', estilo='carac', sapato='tinta', anca=(0, .06, .68), peito=(0, .14, 1.18), be=((-.48, .15, 1.0), (-.66, .0, 1.2)), bd=((.46, .35, .98), (.6, .5, .76)),
          pe=((-.14, .05, .38), (-.16, .1, .08)), pd=((.14, -.35, .5), (.14, -.72, .32)))
    bola(.78, -.35, .08, .3); riscos(.55, .12, -.35)


def raqueta(x, y, z, rot=(0, 0, 0)):
    with grupo(x, y, z, rot):
        tubo([(0, 0, 0), (0, 0, .3)], .055, 'tinta', suave=False); toro(0, 0, .62, .28, .05, 'coral', rot=(90, 0, 0), esc=(1, 1.15, 1))
        for i in range(-2, 3): tubo([(i * .09, 0, .36), (i * .09, 0, .88)], .007, 'branco', suave=False); tubo([(-.25, 0, .62 + i * .09), (.25, 0, .62 + i * .09)], .007, 'branco', suave=False)


@obj('play-tennis', 'jogar ténis', 'play tennis', 'jouer au tennis', azim=-10)
def _():
    caixa(0, 0, -.1, 2.6, 1.2, .1, '#E58A55', r=.05); caixa(0, 0, -.005, 2.3, .06, .012, 'branco', r=.002)
    gente(x=-.25, vira=15, cor='branco', calc='pele1', saia='turq', sapato='branco', cab='#E0A030', estilo='rabo', be=((-.42, -.1, .9), (-.6, -.2, 1.1)), bd=((.46, -.05, 1.0), (.68, -.1, 1.12)),
          pe=((-.25, -.05, .36), (-.35, -.05, .08)), pd=((.25, 0, .36), (.38, .05, .08)))
    toro(-.25, 0, 1.63, .28, .045, 'coral', rot=(-14, 0, 0))
    raqueta(.5, -.12, 1.08, (0, 38, 0)); esfera(1.15, -.2, 1.9, .14, '#D7F23C');


def guitarra(x, y, z, rot=(0, 0, 0), s=1):
    with grupo(x, y, z, rot, s):
        for cz, r in ((0, .42), (.48, .31)): cilindro(0, .09, cz, r, .18, '#E8892B', rot=(90, 0, 0), bis=.06)
        cilindro(0, -.09, .22, .13, .02, '#5B3218', rot=(90, 0, 0)); caixa(0, -.1, -.18, .28, .05, .08, ESC, r=.02); caixa(0, -.05, .7, .15, .1, .85, ESC, r=.03); caixa(0, -.05, 1.52, .24, .11, .28, PAU, r=.05)
        for d in (-.045, 0, .045): tubo([(d, -.13, -.14), (d, -.11, 1.6)], .007, 'branco', suave=False)


@obj('play-the-guitar', 'tocar guitarra', 'play the guitar', 'jouer de la guitare', azim=-10)
def _():
    gente(cor='turq', calc='azule', cab='#2B1B10', estilo='carac', pele='pele2', be=((-.52, -.28, .72), (-.14, -.55, .78)), bd=((.55, -.22, .84), (.6, -.45, 1.18)), pe=((-.2, 0, .34), (-.3, 0, .08)), pd=((.2, 0, .34), (.3, 0, .08)))
    guitarra(-.14, -.34, .72, (0, 62, 0), .9); nota_m(-.95, 1.45, .8, 'coral'); nota_m(-1.05, .95, .65, 'violeta', dupla=True)


@obj('play-the-piano', 'tocar piano', 'play the piano', 'jouer du piano', azim=28, elev=20)
def _():
    caixa(.55, .1, 0, .65, 1.5, 1.75, 'tinta', r=.08); caixa(.55, .1, 1.74, .75, 1.6, .1, 'tinta', r=.04); caixa(.1, .1, .86, .5, 1.5, .14, 'tinta', r=.04)
    for i in range(12): caixa(.06, -.56 + i * .12, 1.0, .4, .108, .06, 'branco', r=.012)
    for i in range(11):
        if i % 7 not in (2, 6): caixa(.14, -.5 + i * .12, 1.05, .24, .065, .07, 'preto', r=.012)
    for y in (-.55, .75): caixa(.05, y, 0, .14, .14, .88, 'tinta')
    cilindro(-.75, 0, 0, .3, .08, ESC); tubo([(-.75, 0, 0), (-.75, 0, .5)], .09, ESC); cilindro(-.75, 0, .48, .34, .14, 'coral')
    gente(x=-.72, vira=90, cor='violeta', calc='azule', saia=None, cab='#3B2416', estilo='coque', anca=(0, 0, .72), peito=(0, -.04, 1.2), be=((-.3, -.24, .98), (-.24, -.6, 1.12)), bd=((.3, -.24, .98), (.24, -.6, 1.12)),
          pe=((-.15, -.42, .7), (-.15, -.45, .14)), pd=((.15, -.42, .7), (.15, -.45, .14)), inc=4)
    nota_m(-.2, 2.05, .8, 'coral'); nota_m(.45, 2.25, .75, 'azul', dupla=True)


@obj('skate', 'andar de skate', 'skate', 'faire du skate', azim=-12)
def _():
    tubo([(-1.05, 0, .42), (-.78, 0, .27), (.78, 0, .27), (1.05, 0, .42)], .08, 'violeta')
    for x in (-.65, .65):
        for y in (-.24, .24): cilindro(x, y + .08, .11, .11, .14, 'amarelo', rot=(90, 0, 0))
        caixa(x, 0, .12, .12, .5, .1, 'cinza', r=.03)
    caixa(0, 0, .25, 1.6, .5, .09, 'violeta', r=.03)
    gente(z=.3, vira=20, cor='verde', calc='tinta', cab='#E0A030', sapato='coral', anca=(0, 0, .54), peito=(0, -.04, 1.03), be=((-.55, 0, .98), (-.85, -.05, 1.12)), bd=((.55, 0, .98), (.85, -.05, .92)),
          pe=((-.42, -.14, .38), (-.48, 0, .1)), pd=((.42, -.14, .38), (.48, 0, .1)))
    toro(0, 0, 0, .001, .001, 'cinza'); esfera(0, -.02, 2.02, .31, 'coral', esc=(1.1, 1.05, .6)); riscos(-1.0, .7)


@obj('ski', 'esquiar', 'ski', 'skier', azim=-18, elev=18)
def _():
    caixa(0, 0, -.25, 2.7, 1.7, .25, 'gelo', r=.12)
    for x in (-.2, .2): tubo([(x, .7, .04), (x, -.75, .04), (x, -.98, .22)], .065, 'coral')
    gente(z=.04, cor='azul', calc='tinta', cab='#B5451B', estilo='longo', sapato='cinzae', anca=(0, .04, .55), peito=(0, -.1, 1.03), be=((-.5, -.05, .82), (-.6, -.3, .92)), bd=((.5, -.05, .82), (.6, -.3, .92)),
          pe=((-.19, -.2, .36), (-.2, 0, .1)), pd=((.19, -.2, .36), (.2, 0, .1)))
    for d in (1, -1): tubo([(d * .6, -.34, 1.02), (d * .82, .35, .06)], .028, 'cinzae', suave=False); toro(d * .78, .2, .22, .09, .025, 'tinta')
    with grupo(0, -.1, 1.36): esfera(0, 0, .24, .29, 'amarelo', esc=(1.08, 1.05, .65)); esfera(0, 0, .47, .1, 'coral')
    arvore(1.05, .55, .9, 0, 'pinheiro', 'verdee')
    for i in range(12): esfera(-1.2 + i * .23, .3, 1.2 + (i * .53 % 1.1), .035, 'gelo', emis=.6)


def cavalete():
    for x, y in ((-.55, -.1), (.55, -.1), (0, .65)): tubo([(x, y, 0), (x * .2, .12, 2.15)], .06, PAU, suave=False)
    caixa(0, -.1, .72, 1.45, .2, .1, ESC); caixa(0, -.08, .82, 1.3, .09, 1.05, 'branco', r=.02)


@obj('paint', 'pintar', 'paint', 'peindre', azim=-14)
def _():
    with grupo(.55, .1, 0):
        cavalete(); esfera(-.32, -.14, 1.58, .2, 'amarelo', esc=(1, .15, 1)); corte([(-.6, 0), (.6, 0), (.6, .25), (.2, .55), (-.15, .25), (-.35, .45), (-.6, .2)], .03, 'verde', 0, -.16, .85); corte([(-.15, 0), (.25, 0), (.25, .28), (.05, .46), (-.15, .28)], .03, 'coral', .15, -.19, .87)
    gente(x=-.75, y=-.2, vira=35, cor='amareloc', calc='azul', cab='#2B1B10', estilo='totos', pele='pele3', be=((-.4, -.1, .84), (-.3, -.42, .86)), bd=((.5, -.15, 1.02), (.62, -.3, 1.35)))
    tubo([(-.14, -.63, 1.33), (.05, -.45, 1.55)], .035, ESC, suave=False); esfera(.07, -.43, 1.58, .08, 'azul', esc=(.8, .8, 1.5))
    with grupo(-.8, -.66, .83, (25, 0, 20)):
        esfera(0, 0, 0, .3, PAU, esc=(1.2, .9, .22)); [esfera(.19 * math.cos(a), .14 * math.sin(a), .07, .07, c, esc=(1, 1, .5)) for a, c in zip((0, 1.3, 2.6, 3.9, 5.1), ('coral', 'amarelo', 'verde', 'azul', 'violeta'))]


def lua(x, y, z, s=.3, cor='amarelo'):
    a = [(s * math.cos(math.radians(t)), s * math.sin(math.radians(t))) for t in range(60, 301, 15)]; b = [(s * .5 + s * .87 * math.cos(math.radians(t)) , s * .87 * math.sin(math.radians(t))) for t in range(265, 94, -17)]
    return forma(a + b, s * .35, cor, r=s * .12, x=x, y=y, z=z, rot=(90, -18, 0))


def dorme(estrelas=True):
    cama('branco', 'azul')
    cabeca((-.66, -.05, .93), 'pele2', '#3B2416', vira=0, inc=-10, fecha=True)
    caixa(.34, -.02, .58, 1.3, 1.18, .28, 'azul', r=.14)
    for x, y in ((.1, -.3), (.6, .1), (.75, -.35), (.25, .2)): esfera(x, y, .86, .07, 'amareloc', esc=(1, 1, .3))


@obj('sleep', 'dormir', 'sleep', 'dormir', elev=24, azim=-14)
def _():
    dorme(); lua(.35, .2, 1.95, .34)
    for x, z, s in ((-.1, 1.65, .09), (.9, 1.75, .12), (.75, 2.2, .07)): estrela(x, .2, z, s)


@obj('fly', 'voar', 'fly', 'voler', azim=-10, elev=12)
def _():
    esfera(0, 0, 1.1, .5, 'azul', esc=(1.15, .9, .95)); esfera(.12, -.12, .98, .4, 'gelo', esc=(1.05, .85, .8)); esfera(.5, -.05, 1.45, .32, 'azul')
    cone(.76, -.08, 1.45, .14, .3, 'laranja', rot=(0, 90, 0)); esfera(.6, -.34, 1.54, .075, 'branco'); esfera(.63, -.4, 1.545, .045, 'preto')
    for y, z, c in ((-.45, 0, '#3D7BFF'), (.45, .12, '#2A5FD0')):
        corte([(0, 0), (.15, .5), (-.15, .95), (-.55, 1.2), (-.5, .85), (-.78, .9), (-.62, .55), (-.82, .5), (-.45, -.05)], .09, c, .12, y - .05 if y < 0 else y, 1.15 + z, r=.035)
    for z in (-.14, .02, .18): tubo([(-.45, 0, 1.08), (-1.0, 0, 1.02 + z * 1.6)], .075, 'azule', raios=[1.2, .8])
    for x, z, s in ((-.75, .2, .55), (.85, .55, .42)): nuvem(x, .4, z, s)


def fones(x, y, z, cor='coral', r=.34):
    with grupo(x, y, z):
        tubo([(r * math.cos(a), 0, r * math.sin(a)) for a in (math.radians(t) for t in range(0, 181, 20))], .045, cor)
        for d in (1, -1): esfera(d * r, -.01, -.02, .13, cor, esc=(.75, 1, 1.15))


@obj('listen-to-music', 'ouvir música', 'listen to music', 'écouter de la musique')
def _():
    gente(cor='laranja', calc='azule', cab='#2B1B10', estilo='carac', pele='pele2', fecha=True, vira=-6, be=((-.42, -.12, .86), (-.3, -.36, .98)), pd=((.2, -.02, .34), (.3, -.08, .1)))
    fones(0, -.04, 1.46, 'turq', .37); caixa(-.3, -.46, .92, .22, .08, .34, 'tinta', r=.04, rot=(0, -15, 0))
    tubo([(-.34, -.2, 1.36), (-.45, -.42, 1.18), (-.3, -.48, .95)], .014, 'tinta'); nota_m(-.95, 1.65, .9, 'coral', dupla=True); nota_m(.75, 1.7, .85, 'violeta'); nota_m(.82, 1.05, .7, 'verde')


def comando(x, y, z, s=1, cor='violeta'):
    with grupo(x, y, z, esc=s):
        caixa(0, 0, -.14, .66, .2, .3, cor, r=.1)
        for d in (1, -1): esfera(d * .3, 0, -.1, .18, cor, esc=(1, .65, 1.15))
        for dx, dz, c in ((.26, .06, 'coral'), (.34, -.03, 'amarelo'), (.18, -.03, 'verde')): esfera(dx, -.13, dz, .045, c)
        caixa(-.24, -.11, -.02, .18, .04, .055, 'branco', r=.01); caixa(-.24, -.11, -.08, .055, .04, .18, 'branco', r=.01)


@obj('play-video-games', 'jogar videojogos', 'play video games', 'jouer aux jeux vidéo', azim=-12)
def _():
    gente(cor='verde', calc='tinta', cab='#E0A030', anca=(0, 0, .28), peito=(0, 0, .8), be=((-.46, -.2, .48), (-.34, -.56, .6)), bd=((.46, -.2, .48), (.34, -.56, .6)), pe=((-.55, -.22, .18), (-.05, -.55, .12)), pd=((.55, -.22, .18), (.05, -.42, .1)), bs='o')
    comando(0, -.66, .66, 1.15); fones(0, -.02, 1.14, 'coral', .34)
    for x, z, c in ((-.95, 1.3, 'amarelo'), (.95, 1.45, 'coral'), (.85, .85, 'azul')): estrela(x, 0, z, .17, c)


@obj('watch-tv', 'ver televisão', 'watch TV', 'regarder la télé', azim=16, elev=22)
def _():
    pos(-.55, .75, 0, televisao, .82, 30, .45); pos(-.55, .75, 0, lambda: caixa(0, 0, 0, 1.6, .6, .4, ESC), 1, 30)
    with grupo(.6, -.5, 0, (0, 0, 205), .72): sofa()
    gente(x=.55, y=-.42, z=.1, vira=205 - 360, s=.85, cor='amarelo', calc='azule', cab='#B5451B', estilo='longo', **SENTA)


@obj('go-shopping', 'ir às compras', 'go shopping', 'faire les courses', azim=-10)
def _():
    gente(x=-.45, vira=40, cor='rosa', calc='violeta', saia='violeta', cab='#3B2416', estilo='longo', be=((-.4, -.2, .85), (-.2, -.5, .95)), bd=((.4, -.2, .85), (.2, -.5, .95)), pe=((-.13, .12, .34), (-.15, .3, .1)), pd=((.13, -.2, .36), (.15, -.3, .08)))
    with grupo(.55, -.2, 0): carrinho(True)


def carrinho(cheio=False, s=1):
    for x in (-.4, .42):
        for y in (-.25, .25): esfera(x, y, .1, .1, 'tinta', esc=(1, .6, 1))
    tubo([(-.6, 0, 1.12), (-.45, 0, .98), (-.34, 0, .28), (.45, 0, .2)], .045, 'cinzae', suave=False)
    for y in (-.3, .3):
        tubo([(-.48, y, 1.0), (.62, y, 1.0), (.48, y, .5), (-.38, y, .5)], .04, 'coral', suave=False, fechado=True)
        for x in (-.22, .02, .26): tubo([(x - .03, y, 1.0), (x, y, .5)], .022, 'coral', suave=False)
    for x, z in ((-.48, 1.0), (.62, 1.0), (.48, .5), (-.38, .5)): tubo([(x, -.3, z), (x, .3, z)], .04, 'coral', suave=False)
    if cheio:
        maca(-.15, 0, .85, .55); maca(.2, -.1, .85, .55, 'verde'); caixa(.36, .1, .7, .24, .22, .62, 'azul'); tubo([(-.3, .1, .8), (-.4, .15, 1.45)], .09, '#E8A84A'); caixa(.02, .12, .7, .26, .2, .7, 'amarelo')


# ---------- rotina ----------
def sol(x, y, z, r=.3):
    esfera(x, y, z, r, 'amarelo', emis=.6)
    for i in range(8): a = i * math.pi / 4; tubo([(x + r * 1.3 * math.cos(a), y, z + r * 1.3 * math.sin(a)), (x + r * 1.75 * math.cos(a), y, z + r * 1.75 * math.sin(a))], r * .13, 'amarelo', emis=.6)


@obj('wake-up', 'acordar', 'wake up', 'se réveiller', elev=20, azim=-14)
def _():
    cama('branco', 'violeta')
    gente(x=-.45, y=-.05, z=.22, cor='amarelo', calc='amarelo', cab='#3B2416', estilo='totos', pele='pele2', anca=(0, 0, .5), peito=(0, 0, .98), be=((-.45, 0, 1.15), (-.66, -.02, 1.55)), bd=((.45, 0, 1.15), (.66, -.02, 1.55)),
          pe=((-.1, -.1, .46), (-.1, -.1, .46)), pd=((.1, -.1, .46), (.1, -.1, .46)), fecha=True, bs='o')
    sol(-1.15, .5, 2.05, .25); relogio(1.3, -.55, .0, .42, 7, 0, 'coral')


@obj('wash', 'lavar-se', 'wash', 'se laver', azim=-10)
def _():
    gente(y=.25, z=.1, cor='turq', calc='azule', cab='#B5451B', estilo='curto', pele='pele1', fecha=True, be=((-.52, -.15, .9), (-.22, -.33, 1.33)), bd=((.52, -.15, .9), (.22, -.33, 1.33)))
    torno([(0, 0), (.2, 0), (.14, .6), (.55, .72), (.62, .9), (.55, .9), (.45, .78), (0, .74)], 0, -.3, 0, 'branco', suave=False); cilindro(0, -.3, .78, .46, .07, 'agua', **LUZ)
    for x, z, r in ((-.22, 1.56, .11), (-.36, 1.4, .09), (.3, 1.55, .1), (.0, 1.68, .08), (.38, 1.35, .07), (-.3, .95, .1), (.25, .92, .12), (.05, .9, .08), (.55, 1.15, .06), (-.55, 1.2, .07)): esfera(x, -.38, z, r, 'gelo', rug=.1, coat=1)


@obj('brush-teeth', 'lavar os dentes', 'brush teeth', 'se brosser les dents', azim=-10, elev=10, margem=.03)
def _():
    torno([(0, 0), (.3, 0), (.34, .06), (.3, .3), (.2, .45), (0, .46)], cor='azul')
    with grupo(0, 0, .95, esc=1.9):
        cabeca((0, 0, 0), 'pele2', '#3B2416', 'curto', bs='nada', bigode=False, barba=False)
        caixa(0, -.29, -.15, .2, .05, .085, 'preto', r=.025); caixa(0, -.317, -.115, .17, .02, .035, 'branco', r=.008)
        tubo([(-.02, -.36, -.125), (.3, -.38, -.15), (.46, -.36, -.22)], .027, 'coral', suave=False); caixa(0, -.36, -.12, .13, .04, .045, 'branco', r=.012); caixa(0, -.36, -.14, .14, .05, .025, 'coral', r=.008)
        for x, z, r in ((-.09, -.14, .045), (-.12, -.19, .03), (.08, -.19, .04), (-.02, -.215, .035)): esfera(x, -.34, z, r, 'gelo', rug=.1, coat=1)
        esfera(.46, -.36, -.22, .09, 'pele2'); tubo([(.46, -.34, -.24), (.42, -.2, -.52)], .075, 'azul')


@obj('get-dressed', 'vestir-se', 'get dressed', 's’habiller', azim=-8)
def _():
    gente(x=-.15, cor='branco', calc='azule', cab='#E0A030', pele='pele1', manga=False, be=((-.4, -.05, 1.3), (-.32, -.1, 1.78)), bd=((.4, -.05, 1.3), (.32, -.1, 1.78)), topo=(0, 0, .3))
    with grupo(-.15, -.05, 1.5):
        forma([(-.32, 0), (.32, 0), (.34, .5), (.6, .36), (.72, .6), (.3, .86), (.13, .86), (0, .76), (-.13, .86), (-.3, .86), (-.72, .6), (-.6, .36), (-.34, .5)], .3, 'coral', r=.07, rot=(90, 0, 0), y=.02, z=.2)
    with grupo(.95, .1, 0):
        cilindro(0, 0, 0, .25, .07, ESC); tubo([(0, 0, 0), (0, 0, 1.4)], .05, ESC, suave=False); tubo([(-.3, 0, 1.3), (0, 0, 1.45), (.3, 0, 1.3)], .04, ESC)
        caixa(0, -.07, .66, .5, .12, .66, 'azul', r=.06); caixa(0, -.14, .66, .025, .02, .45, 'azule', r=.005)


def comida_mesa(cor='amarelo'):
    pos(0, -.35, 0, mesa, 1.0, 0, 1.9, .9, .9, cor)


@obj('have-breakfast', 'tomar o pequeno-almoço', 'have breakfast', 'prendre le petit-déjeuner', elev=22, azim=-12)
def _():
    gente(y=.45, cor='amarelo', calc='azule', cab='#B5451B', estilo='totos', **SENTA, be=((-.45, -.14, .8), (-.34, -.48, 1.0)), bd=((.42, -.2, .92), (.2, -.36, 1.18)), bs='o')
    comida_mesa(PAU)
    torno([(0, 0), (.14, 0), (.28, .14), (.3, .24), (.26, .24), (.22, .14), (0, .1)], -.02, -.48, .9, 'azul', suave=False); cilindro(-.02, -.48, 1.07, .25, .05, 'branco')
    for x, y in ((-.1, -.52), (.05, -.45), (.1, -.55), (-.05, -.4)): toro(x, y, 1.14, .045, .022, '#E8A84A')
    esfera(.24, -.38, 1.22, .07, 'cinza', esc=(1, 1, .6), **MET); tubo([(.24, -.38, 1.22), (.36, -.38, 1.3)], .02, 'cinza', **MET)
    cilindro(.55, -.4, .9, .13, .34, 'laranja', r2=.15); tubo([(.55, -.4, 1.1), (.64, -.4, 1.45)], .022, 'coral', suave=False)
    caixa(-.62, -.45, .9, .28, .24, .6, 'branco'); caixa(-.62, -.45, 1.48, .3, .26, .14, 'azul', r=.05)
    sol(-.95, .55, 1.95, .2)


@obj('go-to-school', 'ir para a escola', 'go to school', 'aller à l’école', azim=-10)
def _():
    with grupo(.75, .75, 0, esc=.85): escola_()
    gente(x=-.75, y=-.35, vira=65, cor='coral', calc='azule', cab='#2B1B10', pele='pele3', estilo='carac', be=((-.32, -.22, .86), (-.34, -.4, .66)), bd=((.32, .24, .86), (.34, .38, .66)), pe=((-.12, .14, .34), (-.14, .36, .12)), pd=((.12, -.26, .38), (.13, -.4, .08)))
    with grupo(-.75, -.35, 0, (0, 0, 65)): caixa(0, .3, .66, .42, .28, .55, 'turq', r=.13); caixa(0, .45, .72, .28, .08, .24, 'amarelo', r=.05)


@obj('do-homework', 'fazer os trabalhos de casa', 'do homework', 'faire les devoirs', elev=26, azim=-12)
def _():
    gente(y=.45, cor='violeta', calc='azule', cab='#3B2416', estilo='longo', pele='pele2', inc=14, **SENTA, be=((-.46, -.14, .8), (-.3, -.5, .98)), bd=((.42, -.14, .84), (.2, -.48, 1.08)))
    comida_mesa(PAU); livro(-.18, -.48, .91, .42, 'azul')
    lapis(.18, -.52, .99, .42, 'amarelo', rot=(-10, 22, 0), r=.045)
    with grupo(.66, -.25, .9):
        cilindro(0, 0, 0, .15, .05, 'coral'); tubo([(0, 0, 0), (.08, 0, .4), (-.12, -.05, .62)], .025, 'coral', suave=False); cone(-.2, -.07, .46, .16, .22, 'coral', rot=(0, 28, 0)); esfera(-.18, -.08, .48, .06, 'amareloc', emis=2)
    for i, c in enumerate(('verde', 'coral')): caixa(-.72, -.3, .9 + i * .11, .42, .34, .1, c, r=.025, rot=(0, 0, i * 12))


def refeicao(cor, comida, ceu):
    gente(y=.45, **cor, **SENTA, be=((-.46, -.1, .82), (-.4, -.48, 1.02)), bd=((.46, -.1, .82), (.4, -.48, 1.02)))
    comida_mesa('turq'); prato(0, -.45, .9, .36); comida()
    for d, m in ((-1, 'garfo'), (1, 'faca')):
        tubo([(d * .4, -.52, 1.04), (d * .42, -.55, 1.45)], .025, 'cinza', suave=False, **MET)
        if m == 'garfo': [tubo([(d * .42 + i * .045, -.55, 1.45), (d * .42 + i * .045, -.55, 1.6)], .015, 'cinza', suave=False, **MET) for i in (-1, 0, 1)]; caixa(d * .42, -.55, 1.43, .12, .03, .04, 'cinza', r=.01, **MET)
        else: caixa(d * .42 + .02, -.55, 1.43, .08, .025, .24, 'cinza', r=.012, **MET)
    cilindro(.66, -.3, .9, .11, .3, 'agua', r2=.13, **LUZ); ceu()


def frango():
    esfera(-.08, -.47, 1.06, .17, '#C9772E', esc=(1.2, .9, .8)); tubo([(.04, -.47, 1.08), (.2, -.47, 1.14)], .035, 'creme'); esfera(.22, -.47, 1.15, .05, 'creme')
    for x, y in ((.12, -.58), (.2, -.46), (.05, -.62)): esfera(x, y, .99, .055, 'verde')


@obj('have-dinner', 'jantar', 'have dinner', 'dîner', elev=22, azim=-12)
def _(): refeicao(dict(cor='coral', calc='azule', cab='#2B1B10', pele='pele3'), frango, lambda: (lua(-.9, .55, 1.95, .24), estrela(-.5, .55, 2.2, .07), estrela(.95, .55, 1.95, .09)))


def massa():
    for i in range(12): a = i * 1.9; toro(.08 * math.cos(a), -.45 + .07 * math.sin(a), 1.0 + i * .011, .11, .022, 'amarelo', rot=(12 * math.sin(i), 10 * math.cos(i), 0))
    esfera(0, -.47, 1.16, .1, 'coral', esc=(1.2, 1, .6))


@obj('have-lunch', 'almoçar', 'have lunch', 'déjeuner', elev=22, azim=-12)
def _(): refeicao(dict(cor='verde', calc='azule', cab='#E0A030', estilo='rabo'), massa, lambda: sol(-.95, .55, 2.0, .24))


@obj('have-a-snack', 'lanchar', 'have a snack', 'goûter', azim=-10)
def _():
    gente(cor='azul', calc='tinta', cab='#B5451B', pele='pele2', be=((-.44, -.15, .82), (-.48, -.36, .9)), bd=((.5, -.12, .86), (.6, -.34, 1.08)))
    maca(.64, -.42, .98, .55, 'coral', True)
    cilindro(-.5, -.42, .9, .12, .3, 'branco'); cilindro(-.5, -.42, 1.18, .1, .03, 'creme'); relogio(1.15, 0, 0, .45, 5, 0, 'amarelo', False)


@obj('go-to-bed', 'ir para a cama', 'go to bed', 'se coucher', elev=18, azim=-10)
def _():
    pos(.35, .25, 0, cama, .95, 0, 'branco', 'azul')
    gente(x=-.75, y=-.65, vira=55, cor='violetac', calc='violetac', cab='#E0A030', sapato='rosa', fecha=True, bs='o', be=((-.36, -.05, .82), (-.3, -.3, .7)), bd=((.4, -.14, .96), (.16, -.34, 1.3)), pe=((-.13, .1, .34), (-.15, .24, .1)), pd=((.13, -.2, .36), (.14, -.28, .08)))
    esfera(-.98, -.95, .66, .2, '#B5723C'); esfera(-.98, -.95, .94, .15, '#B5723C'); [esfera(-.98 + d * .11, -.95, 1.07, .06, '#B5723C') for d in (1, -1)]; [esfera(-.98 + d * .05, -1.09, .96, .022, 'preto') for d in (1, -1)]
    lua(.3, .3, 1.9, .32); estrela(1.0, .3, 1.7, .11); estrela(-.2, .3, 2.1, .08)


@obj('play-cards', 'jogar às cartas', 'play cards', 'jouer aux cartes', elev=12, azim=-8)
def _():
    for i, (a, n) in enumerate(((36, 0), (12, 1), (-12, 2), (-36, 3))):
        with grupo(0, -i * .09, .1, (0, -a, 0)):
            caixa(0, 0, .25, .86, .06, 1.35, 'branco', r=.03)
            c = ('coral', 'preto', 'coral', 'preto')[n]; x, z = -.2, 1.3
            if n == 0: coracao(x, -.06, z, .18, c)
            elif n == 1: esfera(x, -.04, z + .07, .09, c, esc=(1, .25, 1)); [esfera(x + d * .09, -.04, z - .05, .09, c, esc=(1, .25, 1)) for d in (1, -1)]; corte([(-.02, 0), (.02, 0), (.05, -.18), (-.05, -.18)], .02, c, x, -.05, z)
            elif n == 2: corte([(0, .19), (.14, 0), (0, -.19), (-.14, 0)], .03, c, x, -.06, z)
            else: corte([(0, .2), (.17, 0), (.15, -.09), (.04, -.07), (.08, -.19), (-.08, -.19), (-.04, -.07), (-.15, -.09), (-.17, 0)], .03, c, x, -.06, z)
    esfera(.02, -.42, .3, .28, 'pele2', esc=(1.1, .7, 1)); esfera(-.12, -.5, .52, .12, 'pele2', esc=(.8, .7, 1.4)); tubo([(.08, -.35, .2), (.25, -.3, -.25)], .2, 'pele2'); tubo([(.22, -.3, -.2), (.35, -.28, -.55)], .25, 'azul')


def peca(x, y, cor, tipo, z=0):
    base = [(0, 0), (.2, 0), (.2, .07), (.11, .14), (.075, .4)]
    with grupo(x, y, z):
        if tipo == 'rei': torno(base + [(.15, .62), (.09, .68), (.12, .8), (0, .82)], cor=cor, suave=False); caixa(0, 0, .8, .06, .06, .24, cor, r=.015); caixa(0, 0, .9, .18, .06, .06, cor, r=.015)
        elif tipo == 'peao': torno(base[:4] + [(.07, .34), (.12, .38), (0, .4)], cor=cor, suave=False); esfera(0, 0, .48, .12, cor)
        else: torno(base + [(.15, .5), (.15, .68), (.1, .68), (.1, .62), (0, .62)], cor=cor, suave=False)


@obj('play-chess', 'jogar xadrez', 'play chess', 'jouer aux échecs', elev=30, azim=-20)
def _():
    caixa(0, 0, -.2, 2.3, 2.3, .2, ESC, r=.05)
    for i in range(6):
        for j in range(6): caixa(-.875 + i * .35, -.875 + j * .35, 0, .35, .35, .02, 'creme' if (i + j) % 2 else '#8A5A32', r=.004)
    for x, y, c, t in ((-.52, -.35, 'branco', 'rei'), (.17, -.7, 'branco', 'peao'), (.52, -.35, 'branco', 'torre'), (-.17, .52, 'tinta', 'rei'), (.52, .52, 'tinta', 'peao'), (-.7, .52, 'tinta', 'torre'), (.17, 0, 'branco', 'peao')): peca(x, y, c, t, .02)


# ---------- cidade ----------
def predio(cor='creme', telhado='coral', l=2.4, a=1.6, p=1.2, porta_c='azul', janelas=True, tipo='plano', toldo=None):
    caixa(0, 0, -.12, l + .35, p + .5, .12, 'cinza', r=.04); caixa(0, 0, 0, l, p, a, cor, r=.06)
    if tipo == 'bico':
        with grupo(0, p / 2 + .1, a - .03, (90, 0, 0)): forma([(-l / 2 - .15, 0), (l / 2 + .15, 0), (0, .75)], p + .2, telhado, r=.06)
    else: caixa(0, 0, a - .02, l + .16, p + .16, .18, telhado, r=.06)
    caixa(0, -p / 2 - .02, 0, .5, .07, .78, porta_c, r=.04); esfera(.13, -p / 2 - .09, .38, .045, 'amarelo')
    if janelas:
        for d in (1, -1):
            x = d * (l / 2 - .45); caixa(x, -p / 2 - .01, .25, .56, .05, .5, 'branco', r=.03); caixa(x, -p / 2 - .035, .3, .46, .04, .4, '#8FD3FF', r=.02, **LUZ)
    if toldo:
        for i in range(8): x = -l / 2 + l / 8 * (i + .5); c = toldo if i % 2 == 0 else 'branco'; caixa(x, -p / 2 - .22, .9, l / 8, .46, .09, c, r=.02, rot=(22, 0, 0)); esfera(x, -p / 2 - .43, .84, l / 16, c, esc=(1, .25, 1))


def disco(x, y, z, r, cor='branco', aro=None):
    cilindro(x, y + .06, z, r, .14, cor, rot=(90, 0, 0), bis=.03)
    if aro: toro(x, y - .08, z, r, r * .12, aro, rot=(90, 0, 0))


def cruz(x, y, z, s, cor): caixa(x, y, z - s / 2 + 0, s * .34, .09, s, cor, r=.03); caixa(x, y, z - s * .17, s, .085, s * .34, cor, r=.03)


def bandeira(x, y, z, cor='coral', a=.8):
    tubo([(x, y, z), (x, y, z + a)], .03, 'cinzae', suave=False); corte([(0, 0), (.42, .02), (.34, .15), (.42, .3), (0, .28)], .05, cor, x, y - .02, z + a - .3)


def escola_():
    predio('#FFC857', 'coral', 2.5, 1.45, tipo='plano')
    caixa(0, 0, 1.55, .95, 1.0, .6, '#FFC857')
    with grupo(0, .55, 2.12, (90, 0, 0)): forma([(-.62, 0), (.62, 0), (0, .55)], 1.1, 'coral', r=.05)
    relogio(0, -.55, 1.5, .34, 9, 0, 'azul', False); bandeira(.9, 0, 1.6, 'verde', .9)


@obj('school', 'escola', 'school', 'l’école')
def _():
    escola_(); caixa(-.95, -.95, 0, .36, .22, .4, 'turq', r=.1); esfera(.95, -.95, .17, .17, 'laranja')


@obj('hospital', 'hospital', 'hospital', 'l’hôpital')
def _():
    predio('branco', 'azulc', 2.5, 1.75, porta_c='turq'); caixa(0, 0, 1.9, .9, .9, .55, 'branco'); disco(0, -.52, 2.2, .38, 'branco'); cruz(0, -.66, 2.2, .52, 'azul')
    for d in (1, -1): caixa(d * .75, -.62, 1.05, .5, .04, .4, '#8FD3FF', r=.02, **LUZ)
    cilindro(.95, .1, 1.88, .09, .14, 'coral'); esfera(.95, .1, 2.05, .1, 'coral', emis=1.5)


def comboio_loco(x=0, cor='coral'):
    caixa(x, 0, .3, 1.9, .9, .35, 'tinta'); cilindro(x - .25, 0, 1.0, .46, 1.25, cor, rot=(0, 90, 0), bis=.08);
    for d in (-.1, .45): toro(x + d, 0, 1.0, .465, .035, 'amarelo', rot=(0, 90, 0))
    caixa(x - .7, 0, .6, .75, 1.0, 1.15, 'azul', r=.1); caixa(x - .7, 0, 1.73, .95, 1.15, .14, 'amarelo', r=.06); caixa(x - .7, -.5, 1.1, .46, .05, .42, '#BFE6FF', r=.08, **LUZ)
    cilindro(x + .65, 0, 1.35, .12, .4, 'tinta', r2=.2); [esfera(x + .6 - i * .22, 0, 2.02 + i * .2, .17 + i * .05, 'gelo') for i in range(3)]
    cone(x + 1.0, 0, 1.0, .28, .22, 'tinta', rot=(0, 90, 0)); esfera(x + 1.2, 0, 1.0, .12, 'amareloc', emis=1.5)
    for d, r in ((-.7, .34), (.05, .26), (.65, .26)):
        for y in (-.47, .47): cilindro(x + d, y + .07, r, r, .14, 'coral' if cor != 'coral' else 'amarelo', rot=(90, 0, 0), bis=.04); cilindro(x + d, y - .02 if y < 0 else y + .1, r, r * .35, .1, 'tinta', rot=(90, 0, 0))


def carris(x0, x1):
    for i in range(int((x1 - x0) / .35) + 1): caixa(x0 + i * .35, 0, -.14, .16, 1.15, .08, ESC, r=.02)
    for y in (-.45, .45): caixa((x0 + x1) / 2, y, -.08, x1 - x0 + .2, .08, .08, 'cinza', r=.02, **MET)


@obj('train', 'comboio', 'train', 'le train', azim=-28)
def _():
    carris(-2.3, 1.2); comboio_loco(.2)
    caixa(-1.75, 0, .42, 1.25, .95, 1.05, 'verde', r=.16); caixa(-1.75, 0, 1.45, 1.35, 1.05, .12, 'amarelo', r=.05)
    for d in (-.3, .3): caixa(-1.75 + d, -.48, .88, .38, .05, .38, '#BFE6FF', r=.07, **LUZ)
    for d in (-.38, .38):
        for y in (-.47, .47): cilindro(-1.75 + d, y + .07, .24, .24, .14, 'tinta', rot=(90, 0, 0))


@obj('station', 'estação', 'station', 'la gare', azim=-22, elev=16)
def _():
    caixa(0, .2, -.2, 3.4, 2.2, .2, 'cinza', r=.04); caixa(0, .85, 0, 2.6, .7, 1.45, '#E8925A');
    corte([(1.0 * math.cos(math.radians(t)), 1.0 * math.sin(math.radians(t))) for t in range(0, 181, 15)], .7, '#E8925A', 0, .5, 1.42)
    disco(0, .38, 1.82, .38, 'branco', 'tinta'); tubo([(0, .29, 1.82), (0, .29, 2.08)], .03, 'tinta', suave=False); tubo([(0, .29, 1.82), (.19, .29, 1.82)], .035, 'tinta', suave=False)
    for x in (-.85, 0, .85): caixa(x, .48, 0, .45, .06, .95, 'azule', r=.2)
    with grupo(.25, -.55, .1, esc=.55): carris(-2.4, 2.4); comboio_loco(.3)


def pao(x, y, z, s=1):
    with grupo(x, y, z, esc=s):
        esfera(0, 0, 0, .34, '#E09A45', esc=(1.55, .75, .85), rug=.7)
        for d in (-.25, .0, .25): tubo([(d - .08, -.24, .1), (d, -.2, .24), (d + .1, -.08, .27)], .04, 'creme')


@obj('bakery', 'padaria', 'bakery', 'la boulangerie')
def _():
    predio('creme', '#C9772E', 2.4, 1.6, porta_c=ESC, toldo='coral'); disco(0, -.55, 2.15, .6, '#FFF1D6', '#C9772E'); pao(0, -.73, 2.14, .9)
    for x in (-.85, -.65): tubo([(x, -.66, .42), (x + .12, -.66, .85)], .055, '#E09A45')
    for x in (.65, .9): esfera(x, -.68, .4, .11, '#E09A45', esc=(1.3, .8, .8))


@obj('museum', 'museu', 'museum', 'le musée', elev=15, azim=-24)
def _():
    templo(0, 0, 0, 1.0, 5, 3)
    with grupo(0, -1.0, 0): pass
    disco(0, -.9, 2.02, .18, 'amarelo', 'coral')


@obj('library', 'biblioteca', 'library', 'la bibliothèque')
def _():
    predio('#A9C9FF', 'azule', 2.5, 1.55, porta_c=ESC, janelas=False)
    for d in (1, -1):
        x = d * .76; caixa(x, -.6, .18, .82, .04, 1.1, ESC, r=.02); lombadas(x - .38, x + .38, .26, -.6, .4, 5 + d); lombadas(x - .38, x + .38, .78, -.6, .4, 9 + d); caixa(x, -.62, .7, .8, .1, .06, PAU, r=.01)
    livro(0, -.3, 2.0, .72, 'coral', rot=(68, 0, 0))


@obj('park', 'parque', 'park', 'le parc', elev=22)
def _():
    caixa(0, 0, -.3, 3.3, 2.3, .3, 'relva', r=.1); tubo([(.2, -1.0, 0), (.0, -.3, 0), (.6, .3, 0), (.3, .95, 0)], .02, 'areia'); [cilindro(x, y, 0, .2, .03, 'areia') for x, y in ((.2, -.9), (.08, -.55), (.12, -.2), (.35, .08), (.55, .38), (.45, .7))]
    arvore(-1.05, .55, 1.55); arvore(1.25, .65, 1.3, 0, 'bola', 'verdee')
    for d in (-.35, .35): caixa(-.75 + d, -.35, 0, .09, .3, .3, 'tinta', r=.02)
    caixa(-.75, -.35, .3, 1.0, .36, .09, 'laranja'); caixa(-.75, -.17, .48, 1.0, .08, .28, 'laranja')
    cilindro(.95, -.4, 0, .42, .15, 'cinza'); cilindro(.95, -.4, .12, .34, .06, 'agua', **LUZ); tubo([(.95, -.4, .12), (.95, -.4, .5)], .07, 'cinza')
    for i in range(6): a = i * math.pi / 3; tubo([(.95, -.4, .55), (.95 + .15 * math.cos(a), -.4 + .15 * math.sin(a), .68), (.95 + .3 * math.cos(a), -.4 + .3 * math.sin(a), .25)], .028, 'agua', **LUZ)
    flor(.0, .55, 0, 'coral', .6); flor(-.3, -.75, 0, 'violeta', .55)


@obj('supermarket', 'supermercado', 'supermarket', 'le supermarché')
def _():
    predio('branco', 'verde', 2.9, 1.5, porta_c='#8FD3FF', janelas=False)
    for d in (1, -1):
        caixa(d * .9, -.61, .15, .9, .04, .7, '#8FD3FF', r=.02, **LUZ)
        for i, c in enumerate(('coral', 'amarelo', 'verde')): esfera(d * .9 - .25 + i * .25, -.66, .3, .11, c)
    caixa(0, -.45, 1.55, 1.4, .3, .85, 'verde', r=.14)
    with grupo(.02, -.68, 1.62, esc=.66):
        tubo([(-.6, 0, 1.0), (-.42, 0, .98), (-.22, 0, .38), (.45, 0, .38)], .07, 'branco', suave=False); corte([(-.4, .9), (.62, .9), (.46, .5), (-.25, .5)], .1, 'branco', 0, -.04, 0)
        for x in (-.15, .38): esfera(x, 0, .2, .11, 'branco')
    with grupo(-1.15, -1.0, 0, (0, 0, -15), .55): carrinho(True)


@obj('church', 'igreja', 'church', 'l’église', azim=-24)
def _():
    caixa(0, 0, -.12, 2.7, 1.9, .12, 'cinza', r=.04); caixa(.35, .1, 0, 1.6, 1.2, 1.25, 'creme')
    with grupo(.35, .75, 1.22, (90, 0, 0)): forma([(-.92, 0), (.92, 0), (0, .75)], 1.3, 'coral', r=.05)
    caixa(-.72, -.1, 0, .8, .85, 2.2, 'creme')
    cone(-.72, -.1, 2.17, .66, .85, 'coral', n=4, rot=(0, 0, 45), bis=.03); caixa(-.72, -.1, 2.98, .09, .09, .5, 'amarelo', r=.02); caixa(-.72, -.1, 3.22, .32, .09, .09, 'amarelo', r=.02)
    caixa(-.72, -.54, 1.5, .34, .06, .48, 'tinta', r=.15); torno([(.14, 0), (.1, .06), (.07, .2), (0, .24)], -.72, -.6, 1.56, 'amarelo', metal=.6, rug=.3)
    caixa(.35, -.52, 0, .55, .07, .8, ESC, r=.22); disco(.35, -.55, 1.2, .26, '#8A5CF6', 'amarelo')
    for d in (1, -1): caixa(.35 + d * .55, -.51, .25, .22, .06, .55, '#8FD3FF', r=.1, **LUZ)
    caixa(-.72, -.54, 0, .3, .06, .55, ESC, r=.12)


@obj('restaurant', 'restaurante', 'restaurant', 'le restaurant')
def _():
    predio('#FF8A7A', 'tinta', 2.4, 1.6, porta_c=ESC, toldo='verdee'); disco(0, -.55, 2.25, .66, 'amarelo'); disco(0, -.68, 2.25, .36, 'branco', 'azul')
    x = -.48; tubo([(x, -.74, 1.85), (x, -.74, 2.35)], .045, 'tinta', suave=False); caixa(x, -.74, 2.32, .19, .06, .07, 'tinta', r=.02); [tubo([(x + i * .07, -.74, 2.35), (x + i * .07, -.74, 2.62)], .022, 'tinta', suave=False) for i in (-1, 0, 1)]
    tubo([(.48, -.74, 1.85), (.48, -.74, 2.2)], .045, 'tinta', suave=False); corte([(-.05, 0), (.07, 0), (.08, .32), (.02, .46), (-.05, .42)], .06, 'tinta', .48, -.77, 2.18)


def envelope(x, y, z, s=1):
    with grupo(x, y, z, esc=s):
        caixa(0, 0, -.33, 1.0, .1, .66, 'branco', r=.04); tubo([(-.46, -.07, .29), (0, -.07, -.05), (.46, -.07, .29)], .03, 'azule', suave=False)
        for d in (1, -1): tubo([(d * .46, -.07, -.29), (d * .13, -.07, .02)], .02, 'cinza', suave=False)


@obj('post-office', 'correios', 'post office', 'la poste')
def _():
    predio('amareloc', 'coral', 2.4, 1.55, porta_c=ESC); caixa(0, -.45, 1.55, 1.4, .25, .9, 'coral', r=.12); envelope(0, -.62, 2.0, 1.05)
    with grupo(1.2, -.9, 0): cilindro(0, 0, 0, .26, .72, 'coral'); esfera(0, 0, .72, .265, 'coral', esc=(1, 1, .7)); caixa(0, -.25, .56, .3, .05, .07, 'tinta', r=.015); toro(0, 0, .1, .27, .035, 'tinta')


def claquete(x, y, z, s=1):
    with grupo(x, y, z, esc=s):
        caixa(0, 0, 0, 1.0, .14, .6, 'tinta', r=.04)
        for r, zz in ((0, .62), (-16, .8)):
            with grupo(-.5, 0, zz, (0, r, 0)):
                caixa(.5, 0, 0, 1.0, .15, .16, 'tinta', r=.02)
                for i in range(4): corte([(0, 0), (.13, 0), (.22, .14), (.09, .14)], .03, 'branco', .05 + i * .24, -.09, .01, r=.006)


@obj('cinema', 'cinema', 'cinema', 'le cinéma')
def _():
    predio('#8A5CF6', 'amarelo', 2.5, 1.5, porta_c='tinta', janelas=False)
    for d in (1, -1): caixa(d * .75, -.61, .18, .6, .04, .85, 'amareloc', r=.02); esfera(d * .75, -.65, .72, .15, 'coral', esc=(1, .25, 1)); estrela(d * .75, -.65, .36, .12, 'azul')
    for i in range(13): esfera(-1.2 + i * .2, -.7, 1.45, .06, 'amareloc', emis=1.5)
    claquete(-.2, -.45, 1.72, 1.05)
    with grupo(.82, -.4, 2.15): cilindro(0, .06, 0, .42, .12, 'cinza', rot=(90, 0, 0), **MET); [cilindro(.23 * math.cos(a), -.06, .23 * math.sin(a), .1, .03, 'tinta', rot=(90, 0, 0)) for a in (i * 1.2566 + .3 for i in range(5))]


@obj('swimming-pool', 'piscina', 'swimming pool', 'la piscine', elev=32)
def _():
    caixa(0, 0, -.35, 3.0, 2.2, .35, 'creme', r=.1); caixa(0, 0, -.02, 2.55, 1.75, .05, 'aguae', r=.02); caixa(0, 0, .0, 2.45, 1.65, .09, 'agua', r=.04, **LUZ)
    for i in range(12):
        for y in (-.9, .9): caixa(-1.21 + i * .22, y, 0, .2, .14, .12, 'azul' if i % 2 else 'branco', r=.03)
    for i in range(8):
        for x in (-1.3, 1.3): caixa(x, -.75 + i * .215, 0, .14, .2, .12, 'azul' if i % 2 else 'branco', r=.03)
    for x in (.55, .95): tubo([(x, .75, .05), (x, .75, .55), (x, 1.0, .55), (x, 1.0, .05)], .045, 'cinza', **MET)
    toro(-.5, -.15, .18, .34, .14, 'coral'); [esfera(-.5 + .34 * math.cos(a), -.15 + .34 * math.sin(a), .2, .145, 'branco', esc=(1, 1, .9)) for a in (.8, 3.9)]
    esfera(.5, -.35, .26, .2, 'amarelo'); toro(.5, -.35, .26, .2, .03, 'coral', rot=(90, 0, 30))


@obj('town-hall', 'câmara municipal', 'town hall', 'la mairie')
def _():
    predio('creme', '#2E7D9A', 2.8, 1.35, porta_c=ESC)
    caixa(0, .05, 1.45, 1.0, .9, 1.0, 'creme'); caixa(0, .05, 2.42, 1.16, 1.05, .12, '#2E7D9A', r=.04); torno([(.55, 0), (.5, .2), (.3, .42), (.06, .52), (0, .55)], 0, .05, 2.52, '#2E7D9A')
    relogio(0, -.45, 1.5, .5, 10, 10, 'amarelo', False); bandeira(0, .05, 3.0, 'verde', .6); bandeira(-1.2, 0, 1.45, 'coral', .75); bandeira(.85, 0, 1.45, 'azul', .75)
    for d in (1, -1):
        for x in (.36, ): coluna(d * x, -.72, 0, .82, .07, 'branco')
    caixa(0, -.72, .9, 1.0, .3, .12, 'branco', r=.02)


@obj('bank', 'banco', 'bank', 'la banque')
def _():
    caixa(0, 0, -.12, 3.0, 1.9, .12, 'cinza', r=.04); caixa(0, 0, 0, 2.6, 1.3, .14, 'creme', r=.03); caixa(0, .25, .12, 2.2, .7, 1.3, '#BFD3E6')
    for x in (-.95, -.48, .48, .95): coluna(x, -.35, .14, 1.15, .1, 'branco')
    caixa(0, 0, 1.4, 2.6, 1.3, .2, 'creme')
    with grupo(0, .65, 1.58, (90, 0, 0)): forma([(-1.35, 0), (1.35, 0), (0, .85)], 1.3, 'creme', r=.04)
    caixa(0, -.12, .14, .42, .06, .85, ESC)
    disco(0, -.78, 1.9, .42, 'amarelo', '#C98A2B'); tubo([(.14, -.92, 2.06), (.0, -.92, 2.12), (-.13, -.92, 2.0), (-.13, -.92, 1.8), (0, -.92, 1.68), (.14, -.92, 1.74)], .04, '#8A5A12'); [tubo([(-.22, -.92, z), (.06, -.92, z)], .03, '#8A5A12', suave=False) for z in (1.95, 1.85)]
    for i in range(4): cilindro(1.25, -.75, i * .1, .2, .09, 'amarelo', metal=.5, rug=.3, sss=0)


@obj('bookshop', 'livraria', 'bookshop', 'la librairie')
def _():
    predio('#7FD6B0', 'coral', 2.5, 1.6, porta_c=ESC, janelas=False, toldo='azul')
    for d in (1, -1):
        caixa(d * .78, -.61, .08, .8, .05, .75, 'amareloc', r=.02, emis=.25)
        for i, c in enumerate(('coral', 'azul', 'violeta')): caixa(d * .78 - .25 + i * .25, -.68, .12, .2, .1, .34 + .08 * ((i + d) % 3), c, r=.025)
    for i, c in enumerate(('coral', 'azul', 'amarelo')): caixa((i - 1) * .06, -.4, 1.75 + i * .27, 1.1 - i * .1, .5, .26, c, r=.05, rot=(0, (i - 1) * 3, 0)); caixa((i - 1) * .06 + .03, -.66, 1.8 + i * .27, .96 - i * .1, .04, .16, 'creme', r=.01, rot=(0, (i - 1) * 3, 0))


@obj('pharmacy', 'farmácia', 'chemist\'s', 'la pharmacie')
def _():
    predio('branco', 'verde', 2.4, 1.6, porta_c='verde'); caixa(0, -.45, 1.6, 1.0, .25, 1.0, 'branco', r=.15); cruz(0, -.63, 2.1, .82, 'verde')
    with grupo(-1.15, -.9, 0, esc=1): cilindro(0, 0, 0, .17, .42, 'coral'); cilindro(0, 0, .42, .11, .13, 'branco'); cruz(0, -.18, .22, .2, 'branco')
    for x, c in ((.95, 'azul'), (1.25, 'amarelo')): esfera(x, -.85, .11, .11, c, esc=(2, 1, 1))


@obj('police-station', 'esquadra', 'police station', 'le commissariat')
def _():
    predio('#9FB8E8', 'azule', 2.5, 1.55, porta_c='azule'); caixa(0, -.45, 1.55, 1.1, .25, .9, 'azule', r=.14)
    disco(0, -.62, 2.0, .36, 'amarelo'); estrela(0, -.72, 2.0, .3, 'branco')
    caixa(0, .0, 1.7, .5, .3, .9, 'azule'); esfera(-.14, 0, 2.66, .15, 'azul', emis=1.5); esfera(.14, 0, 2.66, .15, 'coral', emis=1.5)
    with grupo(.95, -1.05, 0, esc=.5): carro('branco'); caixa(0, -.57, .5, 2.0, .03, .16, 'azul', r=.01); esfera(-.15, 0, 1.4, .16, 'azul', emis=1.2)


@obj('beach', 'praia', 'beach', 'la plage', elev=24)
def _():
    caixa(0, -.25, -.35, 3.3, 1.8, .35, 'areia', r=.1); caixa(0, .95, -.35, 3.3, .8, .32, 'agua', r=.1, **LUZ)
    for x in (-1.1, -.1, .9): tubo([(x - .3, .6, .0), (x, .6, .08), (x + .3, .6, .0)], .05, 'gelo')
    tubo([(-.7, -.1, 0), (-.58, -.1, 1.5)], .045, 'cinza', suave=False)
    with grupo(-.56, -.1, 1.42, (0, 8, 0)):
        for i in range(8):
            a0, a1 = i * math.pi / 4, (i + 1) * math.pi / 4
            def f(bm, a0=a0, a1=a1):
                L = [[bm.verts.new((r * math.cos(a0 + (a1 - a0) * j / 6), r * math.sin(a0 + (a1 - a0) * j / 6), h)) for j in range(7)] for r, h in ((.95, 0), (.62, .3), (.04, .46))]
                for k in range(2):
                    for j in range(6): bm.faces.new((L[k][j], L[k][j + 1], L[k + 1][j + 1], L[k + 1][j]))
            _obj_(_bm_(f), mat('coral' if i % 2 else 'branco'), (0, 0, 0))
        esfera(0, 0, .5, .07, 'coral')
    torno([(0, 0), (.22, 0), (.29, .34), (.31, .35), (.26, .35)], .65, -.55, 0, 'azul', suave=False); cilindro(.65, -.55, .28, .24, .07, 'areia'); toro(.65, -.55, .37, .28, .025, 'amarelo', rot=(90, 0, 0))
    estrela(.1, -.85, .06, .2, 'laranja', rot=(0, 0, 0)); esfera(1.15, -.1, .24, .24, 'coral'); toro(1.15, -.1, .24, .24, .04, 'branco', rot=(70, 0, 0)); toro(1.15, -.1, .24, .24, .04, 'amarelo', rot=(90, 0, 70))
    sol(1.2, .9, 1.55, .26)


def ameias(x, y, z, r, n=8, cor='#C9CFDB'):
    for i in range(n): a = i * 2 * math.pi / n; caixa(x + r * math.cos(a), y + r * math.sin(a), z, .15, .15, .18, cor, r=.02, rot=(0, 0, math.degrees(a)))


@obj('castle', 'castelo', 'castle', 'le château', elev=16)
def _():
    cilindro(0, 0, -.2, 1.85, .2, 'relva'); c = '#C9CFDB'
    caixa(0, .1, 0, 2.0, .9, 1.15, c)
    for i in range(7): caixa(-.82 + i * .27, -.3, 1.13, .16, .14, .18, c, r=.02)
    for x in (-1.1, 1.1): cilindro(x, -.2, 0, .42, 1.65, c); ameias(x, -.2, 1.62, .36); cone(x, -.2, 1.78, .38, .7, 'coral'); bandeira(x, -.2, 2.35, 'amarelo', .45); caixa(x, -.63, .85, .15, .05, .34, 'tinta', r=.06)
    caixa(0, .35, 0, .8, .6, 1.95, c); cone(0, .35, 1.93, .6, .75, 'azul'); bandeira(0, .35, 2.55, 'coral', .5); caixa(0, .02, 1.35, .22, .05, .36, 'tinta', r=.09)
    caixa(0, -.37, 0, .6, .07, .8, ESC, r=.26)
    for x in (-.13, .13): tubo([(x, -.43, .02), (x, -.43, .72)], .012, 'tinta', suave=False)


@obj('bridge', 'ponte', 'bridge', 'le pont', elev=20, azim=-18)
def _():
    caixa(0, 0, -.35, 3.4, 1.9, .22, 'agua', r=.06, **LUZ)
    for x in (-1.7, 1.7): caixa(x, 0, -.35, .7, 1.9, .65, 'relva', r=.08)
    n = 24; A = lambda u: .3 + .72 * (1 - (u / 1.5) ** 2)
    P = [(-1.5 + 3 * i / n, A(-1.5 + 3 * i / n)) for i in range(n + 1)]
    corte(P + [(1.5, -.2)] + [(1.05 * math.cos(math.radians(t)), -.2 + .85 * math.sin(math.radians(t))) for t in range(0, 181, 12)] + [(-1.5, -.2)], .9, '#D9694A', 0, -.45, 0)
    tubo([(x, -.45, z + .04) for x, z in P], .07, 'creme');
    for y in (-.45, .45):
        for i in range(0, n + 1, 4): tubo([(P[i][0], y, P[i][1]), (P[i][0], y, P[i][1] + .36)], .04, 'creme', suave=False)
        tubo([(x, y, z + .38) for x, z in P], .065, 'creme')
    arvore(-1.85, .5, .75, .3); arvore(1.85, .4, .65, .3, 'pinheiro')


@obj('bus-stop', 'paragem de autocarro', 'bus stop', 'l’arrêt de bus', azim=-16)
def _():
    caixa(0, 0, -.14, 3.0, 1.5, .14, 'cinza', r=.04)
    for x in (-1.0, .45): tubo([(x, .45, 0), (x, .45, 1.8)], .06, 'tinta', suave=False)
    caixa(-.28, .5, .55, 1.4, .05, 1.0, 'gelo', r=.02, alfa=.3); caixa(-.28, .2, 1.8, 1.8, .9, .14, 'coral', r=.06); caixa(-.28, .2, .4, 1.3, .35, .1, PAU)
    for x in (-.8, .25): caixa(x, .2, 0, .08, .25, .4, 'tinta', r=.02)
    tubo([(1.15, -.2, 0), (1.15, -.2, 1.75)], .065, 'cinzae', suave=False); disco(1.15, -.26, 2.05, .5, 'azul', 'branco')
    with grupo(1.15, -.4, 1.82, esc=.3): caixa(0, 0, .3, 2.0, .2, 1.15, 'branco', r=.2); [caixa(x, -.12, .78, .46, .05, .46, 'azul', r=.06) for x in (-.62, 0, .62)]; [esfera(x, -.05, .28, .24, 'branco') for x in (-.6, .6)]


def girafa(x=0, y=0, z=0, s=1, cabeca_so=False):
    with grupo(x, y, z, esc=s):
        cor, m = '#FFC43D', '#A9541C'
        if not cabeca_so:
            esfera(0, 0, 1.15, .5, cor, esc=(1.25, .75, .85))
            for x_, y_ in ((-.4, -.2), (.4, -.2), (-.4, .22), (.4, .22)): tubo([(x_, y_, 1.1), (x_, y_, .12)], .11, cor, suave=False); cilindro(x_, y_, 0, .13, .14, m)
            tubo([(-.6, 0, 1.25), (-.85, 0, .95), (-.82, 0, .7)], .035, cor); esfera(-.82, 0, .64, .09, m)
            for a, c, r in ((-.3, 1.25, .13), (.05, 1.02, .15), (.35, 1.3, .11), (-.1, 1.45, .1), (-.5, 1.02, .08)): esfera(a, -.34 if abs(a) < .4 else -.26, c, r, m, esc=(1, .45, 1))
        tubo([(.42, 0, 1.25), (.78, 0, 2.05), (.95, 0, 2.55)], .19, cor, raios=[1.3, .95, .85])
        for a, c in ((.58, 1.58), (.73, 1.95), (.87, 2.3)): esfera(a, -.17, c, .09, m, esc=(1, .45, 1.2))
        esfera(1.04, 0, 2.7, .27, cor); esfera(1.26, -.03, 2.58, .19, 'creme', esc=(1.2, .9, .85))
        for d in (1, -1): tubo([(.98 + d * .1, d * .06, 2.9), (.96 + d * .14, d * .08, 3.14)], .035, cor); esfera(.96 + d * .14, d * .08, 3.17, .07, m); esfera(.82 + (0 if d < 0 else .32), d * .26, 2.83, .09, cor, esc=(1.3, .5, .8))
        esfera(1.06, -.25, 2.76, .055, 'preto'); esfera(1.42, -.17, 2.62, .025, 'preto'); tubo([(1.18, -.18, 2.5), (1.34, -.18, 2.49)], .014, 'preto')


@obj('zoo', 'jardim zoológico', 'zoo', 'le zoo', azim=-12)
def _():
    caixa(0, .2, -.14, 3.2, 1.8, .14, 'relva', r=.05)
    for x in (-1.25, 1.25): caixa(x, -.2, 0, .38, .38, 1.7, '#A9683F', r=.08); esfera(x, -.2, 1.85, .2, 'amarelo')
    tubo([(-1.25, -.2, 1.65), (-.7, -.2, 2.15), (0, -.2, 2.32), (.7, -.2, 2.15), (1.25, -.2, 1.65)], .14, 'verde')
    for x, z in ((-.9, 2.0), (-.25, 2.34), (.5, 2.3), (.95, 1.98)): esfera(x, -.25, z, .15, 'verdee')
    for i in range(5):
        x = -.62 + i * .31
        if i != 2: tubo([(x, -.2, 0), (x, -.2, .7)], .04, 'tinta', suave=False)
    for d in (1, -1): tubo([(d * .31, -.2, .55), (d * 1.1, -.2, .55)], .035, 'tinta', suave=False)
    girafa(-.35, .5, 0, .72)
    with grupo(.72, .25, 0, esc=.5): leao()


def leao():
    torno([(0, 0), (.4, .05), (.46, .3), (.34, .75), (0, .8)], cor='#F2A93B')
    for i in range(14): a = i * 2 * math.pi / 14; esfera(.44 * math.cos(a), .05, 1.05 + .44 * math.sin(a), .18, '#A9541C')
    esfera(0, -.05, 1.05, .42, '#F2A93B'); olhos_(.15, -.45, 1.15); esfera(0, -.45, .95, .15, 'creme', esc=(1.3, .7, .85)); esfera(0, -.57, 1.0, .055, 'preto', esc=(1.3, .7, .9))
    for d in (1, -1): esfera(d * .32, -.05, 1.47, .13, '#F2A93B')


def olhos_(d, y, z, r=.06):
    for s in (1, -1): esfera(s * d, y, z, r, 'preto', esc=(1, .6, 1.2)); esfera(s * d + .015, y - r * .6, z + r * .4, r * .28, 'branco', emis=1)


@obj('traffic-lights', 'semáforo', 'traffic lights', 'les feux de circulation')
def _():
    cilindro(0, 0, 0, .4, .14, 'cinza'); cilindro(0, 0, .1, .1, .9, 'cinzae'); caixa(0, 0, .95, .8, .5, 1.95, 'tinta', r=.18)
    for z, c in ((2.5, 'coral'), (1.93, 'amarelo'), (1.36, '#2FE07A')): esfera(0, -.24, z, .22, c, esc=(1, .5, 1), emis=1.1); toro(0, -.27, z + .02, .25, .045, 'cinzae', rot=(90, 0, 0))


@obj('shop', 'loja', 'shop', 'le magasin')
def _():
    predio('#FFB3D1', 'violeta', 2.3, 1.6, porta_c='violeta', janelas=False, toldo='violeta')
    for d in (1, -1): caixa(d * .72, -.61, .1, .72, .05, .72, 'amareloc', r=.02, emis=.2)
    corte([(-.22, 0), (.22, 0), (.18, .3), (.32, .24), (.36, .38), (.12, .52), (-.12, .52), (-.36, .38), (-.32, .24), (-.18, .3)], .1, 'azul', -.72, -.72, .16)
    esfera(.72, -.68, .36, .2, 'coral'); toro(.72, -.68, .36, .2, .03, 'branco', rot=(70, 0, 0))
    with grupo(0, -.45, 2.05): caixa(0, 0, -.35, .9, .3, .75, 'amarelo', r=.1); tubo([(-.22, 0, .38), (-.18, 0, .68), (.18, 0, .68), (.22, 0, .38)], .05, 'tinta'); coracao(0, -.2, 0, .24, 'coral')


@obj('cafe', 'café', 'café', 'le café')
def _():
    predio('#D9A066', ESC, 2.3, 1.55, porta_c='verdee', toldo='coral')
    with grupo(0, -.45, 1.75):
        torno([(0, 0), (.3, 0), (.42, .2), (.46, .62), (.4, .62), (0, .56)], cor='branco', suave=False); toro(.5, 0, .34, .16, .06, 'branco', rot=(90, 0, 0)); cilindro(0, 0, .55, .38, .06, '#7A4A24'); prato(0, 0, -.06, .62, 'coral')
        for d in (-.14, .14): tubo([(d, -.05, .72), (d + .09, -.05, .9), (d - .05, -.05, 1.06), (d + .04, -.05, 1.2)], .035, 'gelo')
    with grupo(1.2, -1.0, 0, esc=.55): cilindro(0, 0, .75, .55, .08, 'turq'); tubo([(0, 0, 0), (0, 0, .75)], .07, 'cinzae'); cilindro(0, 0, 0, .3, .05, 'cinzae'); torno([(0, 0), (.13, 0), (.16, .25), (0, .24)], 0, 0, .83, 'branco')


def casinha(x, y, z, s, corp, tel, rot=0): casa(x, y, z, s, corp, tel, rot)


@obj('village', 'aldeia', 'village', 'le village', elev=24)
def _():
    cilindro(0, 0, -.25, 1.85, .25, 'relva')
    casinha(-.95, -.25, 0, .85, 'creme', 'coral', 12); casinha(.9, -.35, 0, .8, 'branco', '#C9772E', -14); casinha(.55, .85, 0, .75, 'amareloc', 'coral', -5)
    caixa(-.45, .7, 0, .45, .45, 1.45, 'branco'); cone(-.45, .7, 1.42, .4, .55, 'coral', n=4, rot=(0, 0, 45)); caixa(-.45, .46, 1.05, .15, .04, .22, 'tinta', r=.06)
    for x, y, h in ((-1.45, .5, .8), (1.5, .35, .7), (-.1, -1.1, .55), (.05, .2, .55)): arvore(x, y, h)


def torre(x, y, a, cor, l=.62):
    caixa(x, y, 0, l, l, a, cor, r=.05); caixa(x, y, a, l * .6, l * .6, .14, mistura(cor, 'preto', .25), r=.03)
    for k in range(int((a - .25) / .3)):
        for d in (-.14, .14): caixa(x + d * l / .62, y - l / 2 - .005, .18 + k * .3, .17 * l / .62, .03, .18, 'amareloc', r=.01, emis=.2)


@obj('city', 'cidade', 'city', 'la ville', elev=20)
def _():
    caixa(0, 0, -.2, 3.1, 1.9, .2, 'cinzae', r=.05); caixa(0, -.68, 0, 3.0, .04, .012, 'branco', r=.004)
    torre(-1.05, .35, 2.0, 'azul'); torre(-.3, .55, 2.85, 'turq', .7); torre(.45, .3, 2.3, 'violeta'); torre(1.15, .45, 1.6, 'coral'); torre(-.7, -.25, 1.05, '#FFC857'); torre(.8, -.25, .85, 'creme')
    with grupo(.02, -.62, 0, esc=.32): carro('coral')


def rio_():
    caixa(0, 0, -.3, 3.2, 2.4, .3, 'relva', r=.1)
    P = [(-.35, -1.18), (.3, -.55), (-.35, .1), (.35, .7), (.05, 1.18)]; q = catmull([(a, b, .0) for a, b in P], 8)
    for i, p in enumerate(q): cilindro(p.x, p.y, -.02 + (i % 5) * .001, .36, .06, 'agua', bis=.01, **LUZ)
    for x, y in ((-.15, -.8), (.0, -.2), (.05, .45), (.12, .95)): tubo([(x - .15, y, .08), (x, y + .05, .09), (x + .15, y, .08)], .022, 'gelo')


@obj('river', 'rio', 'river', 'la rivière', elev=34, azim=-12)
def _():
    rio_(); arvore(-1.15, .5, 1.1); arvore(1.15, -.15, .95); arvore(1.05, .75, .75, 0, 'pinheiro'); rocha(-.95, -.55, .1, .22); flor(.95, -.8, 0, 'coral', .55)


# ---------- transportes e viagem ----------
@obj('bus', 'autocarro', 'bus', 'le bus', azim=-30)
def _():
    for x in (-.85, .85):
        for y in (-.5, .5): cilindro(x, y + .1, .33, .33, .24, 'tinta', rot=(90, 0, 0), bis=.07); cilindro(x, y - .12 if y < 0 else y + .12, .33, .14, .05, 'cinza', rot=(90, 0, 0))
    caixa(0, 0, .28, 2.8, 1.1, 1.45, 'amarelo', r=.25); caixa(0, 0, .75, 2.82, 1.12, .12, 'coral', r=.03)
    for x in (-.95, -.4, .15): caixa(x, -.54, .98, .46, .05, .52, '#BFE6FF', r=.08, **LUZ)
    caixa(.85, -.55, .36, .5, .05, 1.14, 'tinta', r=.05); [caixa(.85 + d * .115, -.58, .48, .19, .04, .94, '#BFE6FF', r=.03, **LUZ) for d in (1, -1)]
    caixa(1.39, 0, .92, .05, .86, .62, '#BFE6FF', r=.02, **LUZ)
    for y in (-.33, .33): esfera(1.38, y, .58, .11, 'amareloc', emis=1.2)


@obj('car', 'carro', 'car', 'la voiture', azim=-28, elev=18)
def _(): carro()


@obj('plane', 'avião', 'plane', 'l’avion', azim=-18, elev=16)
def _():
    with grupo(0, 0, 1.0, (0, -8, 8)):
        esfera(0, 0, 0, .46, 'branco', esc=(3.0, 1, 1)); esfera(1.05, 0, .06, .3, '#BFE6FF', esc=(1.2, 1.15, .8), **LUZ)
        for d in (1, -1):
            forma([(.4, 0), (-.25, 0), (-.7, d * 1.35), (-.35, d * 1.35)][::d], .12, 'coral', r=.04, z=-.1)
            forma([(-.95, 0), (-1.35, 0), (-1.55, d * .6), (-1.35, d * .6)][::d], .09, 'coral', r=.03, z=.05)
            cilindro(-.25, d * .68, -.28, .17, .48, 'azul', rot=(0, 90, 0))
        corte([(-.85, 0), (-1.3, 0), (-1.55, .85), (-1.25, .85)], .1, 'coral', 0, -.05, .1)
        for x in (-.7, -.35, .0, .35): esfera(x, -.45, .1, .1, 'azul', esc=(1, .35, 1), **LUZ)
    nuvem(-.9, .6, .2, .55); nuvem(1.2, .7, 1.7, .4)


@obj('boat', 'barco', 'boat', 'le bateau', azim=-14)
def _():
    caixa(0, 0, -.15, 3.0, 1.4, .3, 'agua', r=.14, **LUZ)
    corte([(-1.2, .7), (1.35, .7), (.85, 0), (-.85, 0)], .85, 'coral', 0, -.42, .08, r=.12); caixa(0, 0, .74, 2.35, .92, .1, 'creme', r=.03)
    tubo([(0, 0, .7), (0, 0, 2.6)], .055, ESC, suave=False)
    corte([(.08, 0), (1.15, 0), (.08, 1.7)], .08, 'branco', 0, -.04, .92); corte([(-.08, 0), (-.85, .05), (-.08, 1.35)], .08, 'amarelo', 0, -.04, .95); bandeira(0, 0, 2.35, 'azul', .45)
    for x in (-.55, 0, .55): disco(x, -.45, .44, .13, '#BFE6FF', 'branco')
    for x in (-1.25, .1, 1.3): tubo([(x - .22, -.72, .14), (x, -.72, .26), (x + .22, -.72, .14)], .055, 'gelo')


@obj('bicycle', 'bicicleta', 'bicycle', 'le vélo', azim=-10)
def _(): bicicleta('turq')


@obj('suitcase', 'mala', 'suitcase', 'la valise')
def _():
    caixa(0, 0, .14, 1.9, .65, 1.35, 'coral', r=.18)
    for d in (-.55, .55): caixa(d, 0, .12, .19, .7, 1.39, ESC, r=.04); caixa(d, -.37, .9, .26, .04, .16, 'amarelo', r=.02); cilindro(d, .08, .07, .11, .18, 'tinta', rot=(90, 0, 0))
    tubo([(-.3, 0, 1.45), (-.27, 0, 1.78), (.27, 0, 1.78), (.3, 0, 1.45)], .08, 'tinta')
    estrela(0, -.35, 1.05, .2, 'amarelo'); disco(.0, -.3, .52, .2, 'turq'); caixa(.82, -.36, .45, .22, .03, .3, 'branco', r=.02, rot=(0, 20, 0))


@obj('ticket', 'bilhete', 'ticket', 'le billet', elev=8, azim=-12)
def _():
    def arco(cx, cy, r, a0, a1): return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / 6)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / 6))) for i in range(7)]
    P = [(-1.2, -.65), (1.2, -.65)] + arco(1.2, 0, .2, 270, 90) + [(1.2, .65), (-1.2, .65)] + arco(-1.2, 0, .2, 90, -90)
    with grupo(0, 0, .9, (0, -12, 0)):
        corte(P, .1, 'amarelo', 0, 0, 0, r=.025)
        for i in range(7): caixa(.45, -.02, -.55 + i * .17, .035, .03, .1, 'laranja', r=.008)
        caixa(-.35, -.03, .22, 1.1, .03, .16, 'branco', r=.03); caixa(-.45, -.03, -.05, .9, .03, .1, 'branco', r=.02); caixa(-.35, -.03, -.38, 1.1, .03, .22, 'coral', r=.04)
        estrela(.85, -.06, .02, .24, 'coral')


@obj('passport', 'passaporte', 'passport', 'le passeport', elev=12)
def _():
    caixa(.06, .06, .02, 1.45, .2, 1.95, 'creme', r=.03); caixa(0, -.1, 0, 1.5, .1, 2.0, '#8E1F3A', r=.04); caixa(0, .2, 0, 1.5, .08, 2.0, '#8E1F3A', r=.03); caixa(-.73, .05, 0, .09, .34, 2.0, '#8E1F3A', r=.04)
    o = dict(metal=.55, rug=.3, sss=0); z = 1.15
    for e in ((1, 1, 1), (.5, 1, 1)): toro(0, -.17, z, .42, .032, 'amarelo', rot=(90, 0, 0), esc=(e[0], 1, 1), **o)
    for d, l in ((0, .42), (.21, .36), (-.21, .36)): tubo([(-l, -.17, z + d), (l, -.17, z + d)], .026, 'amarelo', suave=False, **o)
    caixa(0, -.16, 1.72, .8, .02, .09, 'amarelo', r=.008, **o); caixa(0, -.16, .4, .6, .02, .08, 'amarelo', r=.008, **o)


@obj('camera', 'máquina fotográfica', 'camera', 'l’appareil photo')
def _():
    caixa(0, 0, .1, 2.0, .65, 1.2, 'turq', r=.2); caixa(0, -.01, .55, 2.03, .68, .5, 'tinta', r=.05); caixa(-.15, 0, 1.25, .75, .5, .3, 'turq', r=.08); cilindro(.65, 0, 1.28, .17, .16, 'coral')
    cilindro(0, -.28, .72, .56, .25, 'cinza', rot=(90, 0, 0), **MET); cilindro(0, -.45, .72, .43, .2, 'tinta', rot=(90, 0, 0)); cilindro(0, -.63, .72, .3, .06, '#2C5AA8', rot=(90, 0, 0), rug=.05, coat=1); esfera(.1, -.72, .83, .08, 'branco', emis=1)
    caixa(-.72, -.36, .98, .34, .05, .18, 'amareloc', r=.03, emis=.4); caixa(-.15, -.27, 1.34, .36, .05, .15, '#BFE6FF', r=.03)


@obj('tent', 'tenda', 'tent', 'la tente', azim=-28, elev=18)
def _():
    caixa(0, 0, -.14, 3.2, 2.3, .14, 'relva', r=.06)
    with grupo(0, .85, 0, (90, 0, 0)): forma([(-1.15, 0), (1.15, 0), (0, 1.6)], 1.7, 'laranja', r=.06)
    corte([(-.6, 0), (.6, 0), (0, .95)], .04, 'tinta', 0, -.9, .02)
    for d in (1, -1): corte([(0, .02), (d * .66, .02), (0, 1.02)][::d], .05, 'amarelo', d * .0 + d * .12, -.95, .0)
    for d in (1, -1): tubo([(0, -.86, 1.55), (d * 1.45, -1.1, .02)], .016, 'cinzae', suave=False); tubo([(d * 1.45, -1.1, -.02), (d * 1.4, -1.07, .18)], .04, ESC)
    esfera(0, -.86, 1.6, .08, 'coral'); arvore(-1.35, .6, 1.1, 0, 'pinheiro')


# ---------- família ----------
def chao_(c): cilindro(0, 0, -.1, .7, .1, c)


ADULTO = dict(anca=(0, 0, .8), peito=(0, 0, 1.34), pe=((-.13, 0, .44), (-.15, 0, .08)), pd=((.13, 0, .44), (.15, 0, .08)), be=((-.36, 0, 1.03), (-.42, -.04, .76)), bd=((.36, 0, 1.03), (.42, -.04, .76)))


def mae(x=0, s=1): gente(x=x, s=s, cor='coral', calc='pele1', saia='coral', sapato='coral', cab='#5A2E12', estilo='longo', **{**ADULTO, 'bd': ((.46, -.05, 1.05), (.34, -.3, 1.0))}); caixa(x + .42 * s, -.28 * s, .72 * s, .3 * s, .16 * s, .3 * s, 'violeta', r=.08); tubo([(x + .32 * s, -.3 * s, 1.0 * s), (x + .42 * s, -.3 * s, 1.14 * s), (x + .52 * s, -.3 * s, 1.0 * s)], .025 * s, 'violeta')
def pai(x=0, s=1): gente(x=x, s=s * 1.06, cor='azul', calc='tinta', cab='#2B1B10', barba=True, sapato=ESC, **ADULTO); caixa(x, -.21 * s, .93 * s, .11 * s, .05, .38 * s, 'coral', r=.03)


def avo_m(x=0, s=1):
    gente(x=x, s=s * .95, cor='violeta', calc='pele1', saia='violeta', sapato='tinta', cab='#C9CED8', estilo='coque', oculos=True, **{**ADULTO, 'bd': ((.42, -.08, 1.02), (.55, -.15, .84))})
    tubo([(x + .6 * s, -.14, .02), (x + .55 * s, -.14, .82 * s), (x + .46 * s, -.14, .92 * s), (x + .4 * s, -.14, .82 * s)], .04 * s, ESC)
    toro(x, 0, 1.25 * s, .17 * s, .03, 'branco')


def avo_h(x=0, s=1):
    gente(x=x, s=s, cor='#5E8C61', calc='#6B5A4A', cab='#D5D9E0', estilo='careca', oculos=True, bigode=True, sapato=ESC, **{**ADULTO, 'bd': ((.42, -.08, 1.02), (.55, -.15, .86))})
    tubo([(x + .62 * s, -.14, .02), (x + .56 * s, -.14, .84 * s), (x + .47 * s, -.14, .96 * s), (x + .4 * s, -.14, .86 * s)], .045 * s, ESC)


def irma(x=0, s=1): gente(x=x, s=s * .82, cor='amarelo', calc='pele2', saia='rosa', pele='pele2', sapato='rosa', cab='#3B2416', estilo='totos')
def irmao(x=0, s=1):
    gente(x=x, s=s * .82, cor='verde', calc='azule', cab='#3B2416', pele='pele2', sapato='coral', bd=((.44, -.05, .86), (.46, -.2, .72)))
    with grupo(x, 0, 0, esc=s * .82): esfera(0, .02, 1.68, .31, 'coral', esc=(1.05, 1.05, .62)); caixa(0, -.33, 1.66, .36, .28, .06, 'coral', r=.028)
    bola(x + .55 * s, -.3 * s, 0, .2 * s)


def bebe(x=0, s=1):
    gente(x=x, s=s * .85, cor='turqc', calc='turqc', sapato='turqc', cab='#E0A030', estilo='bebe', anca=(0, 0, .26), peito=(0, 0, .6), topo=(0, -.02, .34), be=((-.38, -.1, .46), (-.46, -.22, .32)), bd=((.36, -.2, .56), (.28, -.38, .72)),
          pe=((-.3, -.3, .14), (-.42, -.55, .12)), pd=((.3, -.3, .14), (.42, -.55, .12)), bs='nada')
    with grupo(x, 0, 0, esc=s * .85): toro(0, -.315, .83, .075, .035, 'coral', rot=(90, 0, 0)); esfera(0, -.3, .83, .05, 'amarelo')


for _id, pt, en, fr, f, extra in (('mother', 'mãe', 'mother', 'la mère', mae, None), ('father', 'pai', 'father', 'le père', pai, None), ('sister', 'irmã', 'sister', 'la sœur', irma, None), ('brother', 'irmão', 'brother', 'le frère', irmao, None),
                                  ('grandmother', 'avó', 'grandmother', 'la grand-mère', avo_m, None), ('grandfather', 'avô', 'grandfather', 'le grand-père', avo_h, None), ('baby', 'bebé', 'baby', 'le bébé', bebe, None)):
    obj(_id, pt, en, fr, azim=-12)(f)


@obj('uncle', 'tio', 'uncle', 'l’oncle', azim=-12)
def _():
    gente(cor='laranja', calc='#3F5C8C', cab='#B5451B', estilo='carac', pele='pele1', bigode=True, sapato='tinta', **{**ADULTO, 'bd': ((.45, -.1, 1.1), (.4, -.3, 1.16))})
    caixa(.44, -.34, 1.14, .36, .3, .34, 'turq', r=.05); caixa(.44, -.34, 1.14, .07, .33, .35, 'amarelo', r=.01); [esfera(.44 + d * .08, -.34, 1.53, .075, 'amarelo', esc=(1.2, .8, .8)) for d in (1, -1)]


@obj('aunt', 'tia', 'aunt', 'la tante', azim=-12)
def _():
    gente(cor='turq', calc='azule', cab='#1A120B', estilo='carac', pele='pele3', oculos=True, sapato='amarelo', **{**ADULTO, 'bd': ((.45, -.1, 1.1), (.34, -.3, 1.16))})
    for x, z, c in ((.3, 1.62, 'coral'), (.46, 1.56, 'amarelo'), (.38, 1.74, 'rosa')): tubo([(.34, -.3, 1.1), (x, -.3, z)], .022, 'verdee'); esfera(x, -.33, z, .11, c)


@obj('cousin', 'primo ou prima', 'cousin', 'le cousin', azim=-12)
def _():
    gente(x=-.45, s=.8, cor='violeta', calc='azule', cab='#E0A030', pele='pele1', bd=((.36, 0, .86), (.45, -.05, .68)))
    gente(x=.45, s=.8, cor='laranja', calc='pele3', saia='verde', cab='#1A120B', estilo='rabo', pele='pele3', be=((-.36, 0, .86), (-.45, -.05, .68)))
    coracao(0, -.1, 1.75, .2)


@obj('son', 'filho', 'son', 'le fils', azim=-12)
def _():
    pai(-.35); gente(x=.5, s=.72, cor='coral', calc='azule', cab='#2B1B10', be=((-.45, -.05, .9), (-.6, -.1, 1.02)))
    seta3((1.15, -.1, 2.0), (.65, -.1, 1.45), 'amarelo', .07)


@obj('daughter', 'filha', 'daughter', 'la fille', azim=-12)
def _():
    mae(-.45); gente(x=.55, s=.72, cor='amarelo', calc='pele1', saia='azul', cab='#5A2E12', estilo='totos', be=((-.45, -.05, .9), (-.6, -.1, 1.02)))
    seta3((1.2, -.1, 2.0), (.7, -.1, 1.45), 'amarelo', .07)


# ---------- animais e natureza ----------
@obj('elephant', 'elefante', 'elephant', 'l’éléphant', azim=-14)
def _():
    c = '#8FA3C8'
    esfera(-.45, .1, 1.05, .72, c, esc=(1.2, .9, .95))
    for x, y in ((-.9, -.25), (-.9, .4), (.05, -.25), (.05, .4)): cilindro(x, y, 0, .22, .9, c, bis=.08); [esfera(x + d, y - .2, .08, .055, 'creme') for d in (-.09, .09)]
    esfera(.45, -.1, 1.45, .55, c)
    for d in (1, -1):
        with grupo(.45 + d * .62, .05, 1.52, (0, d * 8, -d * 18)): esfera(0, 0, 0, .46, c, esc=(.85, .24, 1.15)); esfera(0, -.07, 0, .34, 'rosac', esc=(.82, .2, 1.1))
    tubo([(.45, -.55, 1.38), (.5, -.82, .9), (.6, -.9, .45), (.88, -.9, .42), (.98, -.88, .68)], .17, c, raios=[1.25, .95, .75, .62, .55])
    for d in (1, -1): tubo([(.45 + d * .24, -.5, 1.18), (.45 + d * .3, -.75, .92), (.45 + d * .36, -.86, 1.02)], .07, 'creme', raios=[1, .85, .35])
    for x in (.24, .66): esfera(x, -.6, 1.6, .07, 'preto', esc=(1, .6, 1.2)); esfera(x + .02, -.65, 1.63, .022, 'branco', emis=1)
    tubo([(-1.3, .1, 1.2), (-1.5, .1, .85), (-1.48, .1, .6)], .045, c); esfera(-1.48, .1, .54, .09, 'cinzae')


@obj('mouse', 'rato', 'mouse', 'la souris', azim=-14)
def _():
    c = '#A8AFBD'
    esfera(-.2, .05, .55, .55, c, esc=(1.25, .9, .95)); esfera(.45, -.1, .75, .42, c); esfera(.82, -.18, .65, .22, c, esc=(1.3, .9, .85)); esfera(1.1, -.2, .68, .09, 'rosa')
    for d, y in ((.2, -.32), (.62, .25)): esfera(d, y, 1.25, .3, c, esc=(1, .4, 1)); esfera(d, y - .11, 1.25, .2, 'rosac', esc=(1, .3, 1))
    for x, y in ((.5, -.49), (.82, -.34)): esfera(x, y, .88, .07, 'preto'); esfera(x + .02, y - .06, .91, .022, 'branco', emis=1)
    for z in (.66, .56): tubo([(.95, -.33, .64), (1.35, -.45, z + .08)], .008, 'tinta'); tubo([(.9, -.34, .6), (1.2, -.6, z - .06)], .008, 'tinta')
    for x in (-.4, .25): esfera(x, -.42, .1, .13, 'rosac', esc=(1.4, 1, .65))
    tubo([(-.85, .05, .4), (-1.25, -.1, .15), (-1.15, -.5, .08), (-.65, -.65, .08), (-.3, -.75, .2)], .05, 'rosa', raios=[1.3, 1, .9, .8, .6])
    corte([(0, 0), (.75, 0), (.75, .5)], .42, 'amarelo', .95, -.75, 0, r=.05); [esfera(x, -.76, z, r, '#E8A200', esc=(1, .25, 1)) for x, z, r in ((1.45, .13, .08), (1.62, .28, .05), (1.25, .08, .04))]


@obj('giraffe', 'girafa', 'giraffe', 'la girafe', azim=-10)
def _(): girafa()


@obj('snail', 'caracol', 'snail', 'l’escargot', azim=-10)
def _():
    c = '#8ED16F'
    tubo([(-1.05, 0, .1), (-.5, 0, .2), (.4, 0, .22), (.75, 0, .4), (.85, 0, .9)], .22, c, raios=[.25, .9, 1.1, 1.05, 1.1])
    esfera(.9, -.02, 1.05, .34, c)
    for d in (1, -1): tubo([(.9 + d * .12, -.05, 1.3), (.9 + d * .32, -.08, 1.75)], .05, c); esfera(.9 + d * .34, -.09, 1.82, .13, 'branco'); esfera(.9 + d * .34, -.2, 1.82, .07, 'preto')
    tubo([(.78, -.32, 1.0), (.92, -.36, .92), (1.06, -.32, 1.0)], .022, 'preto'); esfera(.68, -.28, 1.05, .07, 'rosac', esc=(1, .4, .7))
    esfera(-.25, .05, .85, .66, '#F2913D', esc=(1, .62, 1))
    P = []
    for i in range(70): t = i / 69; a = math.pi * 1.1 + t * 4.4 * math.pi; r = .56 * (1 - t * .9); x, z = r * math.cos(a), r * math.sin(a); P.append((-.25 + x, .05 - .41 * math.sqrt(max(0, 1 - (r / .68) ** 2)), .85 + z))
    tubo(P, .06, '#B4551C')


@obj('cheetah', 'chita', 'cheetah', 'le guépard', azim=-8)
def _():
    c = '#F7B82E'
    tubo([(-.7, 0, 1.0), (.0, 0, .95), (.55, 0, 1.1)], .3, c, raios=[1, .85, 1.12])
    for y, x0, j, f in ((-.2, .55, (1.0, .6), (1.45, .25)), (.22, .45, (.45, .5), (.7, .06)), (-.2, -.65, (-1.2, .65), (-1.55, .28)), (.22, -.55, (-.45, .55), (-.75, .08))):
        tubo([(x0, y, 1.0), (j[0], y, j[1]), (f[0], y, f[1])], .1, c, raios=[1.5, 1, .9]); esfera(f[0] + .05, y - .02, f[1], .11, c, esc=(1.3, 1, .7))
    tubo([(-.9, 0, 1.1), (-1.45, 0, 1.15), (-1.8, 0, 1.55)], .085, c); esfera(-1.82, 0, 1.6, .12, 'branco')
    for x, z in ((-1.4, 1.14), (-1.65, 1.33)): toro(x, 0, z, .085, .035, 'tinta', rot=(0, 60, 0))
    tubo([(.55, 0, 1.15), (.85, 0, 1.45)], .2, c, suave=False); esfera(1.02, -.05, 1.58, .33, c)
    for d, y in ((-.2, -.15), (.16, .15)): esfera(.98 + d, y, 1.9, .11, c); esfera(.98 + d, y - .07, 1.89, .06, 'tinta', esc=(1, .5, 1))
    esfera(1.22, -.2, 1.47, .15, 'creme', esc=(1.2, .9, .85)); esfera(1.36, -.3, 1.52, .055, 'preto')
    for x, y in ((1.0, -.36), (1.24, -.3)): esfera(x, y, 1.68, .055, 'preto'); tubo([(x + .02, y - .01, 1.63), (x + .1, y, 1.5), (x + .12, y + .01, 1.4)], .018, 'preto')
    for x, z, y in ((-.6, 1.15, -.28), (-.35, .9, -.27), (-.1, 1.1, -.255), (.15, .92, -.255), (.35, 1.18, -.29), (.6, 1.0, -.33), (-.75, .92, -.27), (-.3, 1.2, -.24), (.1, 1.18, -.23), (.55, 1.3, -.27), (.95, 1.82, -.29)): esfera(x, y, z, .055, 'tinta', esc=(1, .45, 1))
    riscos(-1.3, .5)


@obj('tortoise', 'tartaruga', 'tortoise', 'la tortue', azim=-14, elev=18)
def _():
    c = '#A8D65C'
    for x, y in ((-.65, -.4), (.55, -.4), (-.65, .45), (.55, .45)): cilindro(x, y, 0, .2, .45, c, bis=.08)
    torno([(0, .26), (.95, .28), (1.0, .42), (.8, .85), (.4, 1.15), (0, 1.22)], cor='#2E8B57', esc=(1.05, .85, 1)); toro(0, 0, .36, .97, .09, '#C9A04B', esc=(1.05, .85, 1))
    for x, y, z in ((0, 0, 1.2), (-.45, -.38, .96), (.42, -.4, .96), (0, -.68, .72), (-.72, -.3, .72), (.72, -.3, .72)): esfera(x, y, z, .21, '#C9A04B', esc=(1, 1, .32), rot=(math.degrees(math.atan2(-y, 1.0)) * 1.3, math.degrees(math.atan2(x, 1.0)) * 1.3, 0), n=12)
    tubo([(.8, -.1, .45), (1.15, -.15, .65), (1.25, -.18, .85)], .17, c); esfera(1.3, -.2, .98, .32, c); olhos_(0, -.5, 1.06, .0)
    for x in (1.22, 1.46): esfera(x, -.48, 1.08, .06, 'preto'); esfera(x + .015, -.53, 1.11, .02, 'branco', emis=1)
    tubo([(1.2, -.49, .88), (1.34, -.52, .83), (1.48, -.47, .9)], .018, 'preto'); cone(-1.0, 0, .38, .1, .3, c, rot=(0, -90, 0))


def monte(R, H, cores, neve=False, agudo=1.0, sem=0):
    def f(bm):
        N, K = 64, 20; V = []
        for i in range(N):
            a = 2 * math.pi * i / N; l = []
            for j in range(K + 1):
                t = j / K; r = R * (1 - t) ** agudo * (1 + .22 * ruido(math.cos(a) * 1.5 + sem, math.sin(a) * 1.5, t * 3, 3) * (1 if neve else .35)) + .001; h = H * (t if neve else math.sin(t * math.pi / 2)); l.append(bm.verts.new((r * math.cos(a), r * math.sin(a), h)))
            V.append(l)
        for i in range(N):
            for j in range(K): bm.faces.new((V[i][j], V[(i + 1) % N][j], V[(i + 1) % N][j + 1], V[i][j + 1]))
    o = _obj_(_bm_(f), mat(grad=cores, rug=.85, coat=0, sss=0), (0, 0, 0)); return o


@obj('mountain', 'montanha', 'mountain', 'la montagne')
def _():
    cilindro(0, 0, -.2, 1.75, .2, 'relva')
    monte(1.4, 2.6, ('#6B7A93', '#8593AD'), True, 1.15, 1)
    def f(bm):
        N = 48; T = bm.verts.new((0, 0, 2.63)); B = []; M = []
        for i in range(N):
            a = 2 * math.pi * i / N; h = 1.72 + (.22 if i % 6 < 3 else -.02); t = h / 2.6; r = 1.4 * (1 - t) ** 1.15 * (1 + .22 * ruido(math.cos(a) * 1.5 + 1, math.sin(a) * 1.5, t * 3, 3)) + .045; B.append(bm.verts.new((r * math.cos(a), r * math.sin(a), h)))
        for i in range(N): bm.faces.new((B[i], B[(i + 1) % N], T))
    _obj_(_bm_(f), mat('gelo', rug=.6), (0, 0, 0))
    for x, y in ((-1.3, -.7), (1.25, -.65), (.6, -1.25), (-.55, -1.3)): arvore(x, y, .45, 0, 'pinheiro')


@obj('hill', 'colina', 'hill', 'la colline', elev=16)
def _():
    cilindro(0, 0, -.2, 1.85, .2, 'relva')
    with grupo(0, .1, 0): monte(1.65, 1.05, ('#4FA646', '#9AD96A'), False, .62)
    arvore(.05, .1, .7, 1.0); casa(-1.05, -.95, 0, .42)
    for x, y, c in ((.6, -1.2, 'coral'), (.95, -.95, 'amarelo'), (.25, -1.45, 'violeta')): flor(x, y, 0, c, .45)
    sol(1.3, .6, 1.75, .22)


@obj('tree', 'árvore', 'tree', 'l’arbre')
def _():
    cilindro(0, 0, -.12, .9, .12, 'relva'); arvore(0, 0, 2.2)


@obj('flower', 'flor', 'flower', 'la fleur', azim=-10)
def _():
    cilindro(0, 0, -.1, .55, .1, 'relva'); flor(0, 0, 0, 'coral', 2.2); flor(-.45, .15, 0, 'violeta', 1.3); flor(.48, .1, 0, 'rosa', 1.55)


def gato(x=0, y=0, z=0, s=1, cor='#FF9F1C'):
    with grupo(x, y, z, esc=s):
        bicho(cor, '#FFF1D6', None, 'bico')
        tubo([(.3, .35, .2), (.82, .25, .25), (.9, .15, .85), (.68, .1, 1.05)], .085, cor)
        for d in (1, -1):
            for i in (0, 1): tubo([(d * .2, -.58, .66 - i * .06), (d * .52, -.55, .7 - i * .11)], .009, 'preto')
        for a in (-.16, 0, .16): tubo([(a, -.34, 1.3), (a * 1.15, -.2, 1.41)], .03, '#C96A0A')


# ---------- figuras ----------
@figura('casa-divisoes', 'Casa de bonecas aberta de frente: quatro divisões em dois andares, a garagem e o jardim.', fundo='#BFE3FF', elev=8, margem=.05)
def _():
    caixa(.55, .1, -.35, 7.7, 2.4, .25, 'relva', r=.06)
    def divisao(x, z, parede, chao):
        caixa(x, .85, z, 2.2, .14, 1.75, parede, r=.01); caixa(x, .15, z, 2.2, 1.5, .1, chao, r=.01)
    divisao(-1.15, 0, 'amareloc', '#D9B48A'); divisao(1.15, 0, '#FFC9A8', PAU); divisao(-1.15, 1.85, 'turqc', 'gelo'); divisao(1.15, 1.85, 'violetac', PAU)
    for x in (-2.32, 0, 2.32): caixa(x, .15, -.1, .14, 1.55, 3.7, 'branco', r=.03)
    for z in (-.1, 1.75, 3.6): caixa(0, .15, z, 4.78, 1.58, .14, 'branco', r=.04)
    with grupo(0, .95, 3.72, (90, 0, 0)): forma([(-2.65, 0), (2.65, 0), (0, 1.25)], 1.65, 'coral', r=.07)
    # cozinha, sala, casa de banho e quarto
    pos(-1.85, .5, .1, frigorifico, .57); pos(-1.05, .5, .1, fogao, .6); pos(-.45, .25, .1, mesa, .45)
    maca(-.45, .25, .5, .3)
    pos(.9, .45, .1, sofa, .62); pos(1.95, .45, .1, candeeiro, .6); cilindro(1.0, -.15, .1, .55, .025, 'turq')
    pos(-1.3, .35, 1.95, banheira, .6); pos(-.35, .15, 1.95, sanita, .5, -35)
    pos(1.0, .3, 1.95, cama, .66)
    with grupo(1.75, .76, 2.55, esc=.4): janela()
    # garagem e jardim
    with grupo(3.55, .25, -.1):
        caixa(0, .7, 0, 2.1, .14, 1.55, 'creme'); [caixa(d * 1.02, .15, 0, .14, 1.25, 1.55, 'creme', r=.02) for d in (-1, 1)]; caixa(0, .15, 1.53, 2.3, 1.45, .18, 'coral', r=.06)
        pos(0, -.1, .0, carro, .66, 0, 'azul')
    with grupo(-3.0, .1, -.1):
        arvore(-.05, .55, 1.6); [flor(x, -.45, 0, c, .75) for x, c in ((-.3, 'coral'), (.05, 'violeta'), (.4, 'rosa'))]
        for i in range(5): caixa(-.48 + i * .24, .95, 0, .15, .07, .6, 'branco', r=.04)
        caixa(0, 1.0, .35, 1.15, .04, .08, 'branco')
    parte('kitchen', 'cozinha', (-1.05, -.05, 1.2), 'Onde se preparam as refeições.')
    parte('living-room', 'sala', (1.0, .1, 1.15), 'Onde a família descansa e conversa.')
    parte('bathroom', 'casa de banho', (-1.45, -.15, 2.95), 'Onde tomamos banho e lavamos os dentes.')
    parte('bedroom', 'quarto', (.9, -.1, 3.05), 'Onde dormimos.')
    parte('garden', 'jardim', (-3.1, -.3, .95), 'Espaço ao ar livre com plantas, junto à casa.')
    parte('garage', 'garagem', (3.55, -.4, 1.15), 'Onde se guarda o carro.')


@figura('quarto-coisas', 'Quarto com cama, secretária, cadeira, candeeiro, estante, janela e um gato debaixo da cama.', fundo='#FFE3C4', elev=17, azim=0, margem=.05)
def _():
    caixa(0, 0, -.25, 6.4, 3.2, .25, '#D9A86C', r=.04); caixa(0, 1.68, -.25, 6.4, .18, 3.5, 'violetac', r=.03)
    # cama alta, para o gato se ver por baixo
    with grupo(-1.55, .25, 0):
        for d in (-1.05, 1.05):
            for e in (-.55, .55): caixa(d, e, 0, .15, .15, .95, ESC, r=.04)
        caixa(0, 0, .8, 2.3, 1.3, .18, PAU); caixa(0, 0, .95, 2.18, 1.22, .24, 'branco', r=.1); caixa(-1.15, 0, .7, .17, 1.38, 1.1, PAU, r=.08); caixa(1.15, 0, .7, .15, 1.36, .65, PAU, r=.07)
        caixa(-.74, 0, 1.15, .46, .92, .2, 'azul', r=.1); caixa(.36, 0, 1.07, 1.42, 1.28, .18, 'coral', r=.08)
    gato(-1.45, -.3, 0, .5)
    with grupo(.1, 1.55, 1.5, esc=.75): janela()
    pos(.65, .7, 0, secretaria, .8); pos(.45, -.15, 0, cadeira, .72, 180)
    pos(2.35, 1.2, 0, estante, .95)
    pos(-2.95, -.3, 0, candeeiro, .95)
    parte('bed', 'cama', (-1.2, -.42, 1.3), 'Onde dormimos.')
    parte('cat', 'gato', (-1.45, -.6, .45), 'Está debaixo da cama.')
    parte('lamp', 'candeeiro', (-2.95, -.75, 1.35), 'Dá luz quando está escuro.')
    parte('window', 'janela', (-.22, 1.42, 2.15), 'Por ela entra a luz do dia.')
    parte('desk', 'secretária', (1.12, .45, .9), 'Mesa onde se estuda e desenha.')
    parte('chair', 'cadeira', (.45, -.55, .85), 'Onde nos sentamos.')
    parte('bookcase', 'estante', (2.35, .85, 1.75), 'Móvel com prateleiras para os livros.')


def caixote(a=.9, aberta=False, cor='#D9A25F'):
    L, P = 1.0, .8
    caixa(0, P / 2, 0, L, .07, a, mistura(cor, 'preto', .15), r=.02); caixa(0, 0, 0, L, P, .08, cor, r=.02)
    for d in (-1, 1): caixa(d * L / 2, 0, 0, .08, P + .05, a, cor, r=.025)
    caixa(0, -P / 2, 0, L, .07, a, cor, r=.02)
    if not aberta: caixa(0, 0, a - .02, L + .1, P + .1, .1, mistura(cor, 'branco', .2), r=.03)
    for d in (-1, 1): caixa(d * L / 2, -P / 2 - .01, 0, .13, .08, a, ESC, r=.02)


@figura('onde-esta', 'Seis cenas com um gato e uma caixa: dentro, em cima, debaixo, atrás, à frente e ao lado.', fundo='#DDF3E4', elev=15, azim=-12, margem=.08, tam=(1040, 780))
def _():
    def base(i): x, z = (i % 3 - 1) * 2.7, 2.7 if i < 3 else 0; return x, z
    for i in range(6): x, z = base(i); caixa(x, 0, z - .18, 2.35, 1.8, .18, 'creme', r=.07)
    x, z = base(0)
    with grupo(x, 0, z): caixote(.75, True)
    gato(x, .02, z + .27, .62)
    x, z = base(1)
    with grupo(x, 0, z): caixote(.7)
    gato(x, 0, z + .76, .55)
    x, z = base(2)
    with grupo(x, .0, z + 1.17, (202, 0, 0)): caixote(.7, True)  # caixa virada ao contrário, levantada à frente, em cima do gato
    gato(x, -.12, z, .55)
    x, z = base(3)
    with grupo(x, -.3, z): caixote(.78)
    gato(x, .5, z, .82)
    x, z = base(4)
    with grupo(x, .3, z): caixote(.8)
    gato(x + .05, -.55, z, .55)
    x, z = base(5)
    with grupo(x - .48, 0, z, esc=.85): caixote(.8)
    gato(x + .55, -.1, z, .58)
    for ch, nome, i, p, d in (('in', 'dentro de', 0, (0, -.45, .55), 'O gato está dentro da caixa.'), ('on', 'em cima de', 1, (0, -.45, 1.45), 'O gato está em cima da caixa.'), ('under', 'debaixo de', 2, (0, -.55, .45), 'O gato está debaixo da caixa.'),
                             ('behind', 'atrás de', 3, (0, .1, 1.05), 'O gato está atrás da caixa.'), ('in-front-of', 'à frente de', 4, (.05, -.95, .5), 'O gato está à frente da caixa.'), ('next-to', 'ao lado de', 5, (.55, -.5, .55), 'O gato está ao lado da caixa.')):
        x, z = base(i); parte(ch, nome, (x + p[0], p[1], z + p[2]), d)


@figura('familia', 'Árvore da família em três níveis: avós, pais e três filhos, ligados por ramos.', fundo='#E4F0FF', elev=7, azim=0, margem=.05, tam=(1040, 900))
def _():
    def nivel(z, x0, x1): caixa((x0 + x1) / 2, 0, z - .22, x1 - x0, 1.1, .22, 'relva', r=.1)
    nivel(5.0, -1.45, 1.45); nivel(2.45, -1.6, 1.6); nivel(0, -2.6, 2.6)
    ramo = lambda P: tubo([(x, .25, z) for x, z in P], .11, '#8A5A32', suave=False)
    ramo(((0, 5.3), (0, 4.45))); ramo(((0, 2.75), (0, 1.95))); ramo(((-1.7, 1.95), (1.7, 1.95)))
    ramo(((0, 4.45), (0, 4.2))); [ramo(((x, 1.95), (x, 1.55))) for x in (-1.7, 0, 1.7)]
    with grupo(0, 0, 5.0): avo_h(-.7, .95); avo_m(.6, .95)
    with grupo(0, 0, 2.45): pai(-.85, .95); mae(.75, .95)
    irmao(-1.85); irma(0); bebe(1.75, 1.05)
    ramo(((-.85, 4.45), (.0, 4.45)))
    ramo(((0, 4.45), (-.0, 4.3)))
    for ch, nome, p, d in (('grandfather', 'avô', (-.7, -.35, 5.85), 'É o pai do pai ou da mãe.'), ('grandmother', 'avó', (.57, -.45, 5.75), 'É a mãe do pai ou da mãe.'), ('father', 'pai', (-.85, -.35, 3.4), 'Homem que tem filhos.'),
                           ('mother', 'mãe', (.75, -.4, 3.25), 'Mulher que tem filhos.'), ('brother', 'irmão', (-1.85, -.3, .75), 'Rapaz filho dos mesmos pais.'), ('sister', 'irmã', (0, -.35, .75), 'Rapariga filha dos mesmos pais.'), ('baby', 'bebé', (1.75, -.4, .5), 'Criança muito pequena.')):
        parte(ch, nome, p, d)


@figura('rotina-dia', 'O mesmo menino em quatro momentos: de manhã, ao meio-dia, à tarde e à noite.', fundo='#E9E4FF', elev=10, azim=0, margem=.05)
def _():
    eu = dict(cab='#3B2416', pele='pele2')
    def painel(i, ceu, chao):
        x, z = (i % 2) * 3.55 - 1.775, 0 if i > 1 else 2.95
        caixa(x, .75, z, 3.3, .14, 2.65, ceu, r=.12); caixa(x, .05, z - .2, 3.3, 1.55, .2, chao, r=.07); return x, z
    x, z = painel(0, '#FFD9A8', PAU)  # manhã: espreguiça-se ao acordar
    sol(x - 1.05, .55, z + 1.75, .26)
    pos(x + .45, .25, z, cama, .72, 0, 'branco', 'violeta')
    gente(x=x - .7, y=-.3, z=z, s=.95, cor='amarelo', calc='amarelo', sapato='coral', fecha=True, bs='o', be=((-.42, 0, 1.3), (-.55, -.02, 1.72)), bd=((.42, 0, 1.3), (.55, -.02, 1.72)), **eu)
    x, z = painel(1, '#8FD3FF', 'creme')  # meio-dia: almoça
    sol(x, .55, z + 2.2, .26)
    gente(x=x, y=.3, z=z, cor='azul', calc='azule', **eu, **SENTA, be=((-.46, -.1, .82), (-.38, -.45, .98)), bd=((.46, -.1, .82), (.38, -.45, .98)))
    with grupo(x, -.35, z): mesa(1.7, .7, .82, 'turq'); prato(0, 0, .82, .34); esfera(0, 0, .93, .17, 'laranja', esc=(1.2, 1, .6)); cilindro(.55, 0, .82, .1, .28, 'agua', r2=.12, **LUZ)
    x, z = painel(2, '#FFB38A', 'relva')  # tarde: joga à bola
    sol(x + 1.1, .55, z + 1.15, .3); arvore(x - 1.1, .35, 1.25, z)
    gente(x=x - .2, y=-.1, z=z, vira=45, cor='coral', calc='branco', **eu, anca=(0, .05, .66), peito=(0, .12, 1.15), be=((-.48, .15, .98), (-.66, .0, 1.18)), bd=((.46, .3, .95), (.6, .45, .75)), pd=((.14, -.32, .48), (.14, -.68, .3)))
    bola(x + .85, -.4, z, .25)
    x, z = painel(3, '#1E2F66', PAU)  # noite: dorme
    lua(x + .95, .55, z + 2.05, .32); [estrela(x + a, .58, z + b, s) for a, b, s in ((-1.1, 2.15, .11), (-.45, 1.7, .08), (.2, 2.3, .09), (1.25, 1.35, .07))]
    pos(x - .05, .0, z, dorme, .98)
    for ch, nome, i, p, d in (('morning', 'manhã', 0, (-.7, -.6, 1.3), 'Acordar e começar o dia.'), ('noon', 'meio-dia', 1, (0, -.7, 1.0), 'O sol vai alto: é hora de almoçar.'), ('afternoon', 'tarde', 2, (-.2, -.45, 1.0), 'Depois do almoço: brincar e estudar.'), ('night', 'noite', 3, (-.7, -.45, 1.0), 'Está escuro: é hora de dormir.')):
        x, z = (i % 2) * 3.55 - 1.775, 0 if i > 1 else 2.95; parte(ch, nome, (x + p[0], p[1], z + p[2]), d)
