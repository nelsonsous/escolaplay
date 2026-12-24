# Figuras do céu e da luz: Sistema Solar, Terra e Lua, eclipses, gravidade (FQ 7.º) e luz e orientação (3.º).
from figuras import *
from figuras import _obj_, _bm_

NOITE = '#1B2A56'
V3 = lambda *a: Vector(a).normalized()
ESQ = V3(-1, 0, 0)  # o Sol está à esquerda


# ---------- materiais e céu ----------
def brilho(nome, cor=None, opac=1, redondo=.3):
    """Cor própria, sem depender das luzes: por vértice (cor=None) ou lisa; opac < 1 deixa ver através."""
    m = bpy.data.materials.new(nome); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new
    out = N('ShaderNodeOutputMaterial'); em = N('ShaderNodeEmission'); lw = N('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .5
    pw = N('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 2; L(lw.outputs['Facing'], pw.inputs[0])
    f = N('ShaderNodeMath'); f.operation = 'MULTIPLY_ADD'; f.inputs[1].default_value = -redondo; f.inputs[2].default_value = 1; L(pw.outputs[0], f.inputs[0]); L(f.outputs[0], em.inputs['Strength'])
    if cor is None: a = N('ShaderNodeVertexColor'); a.layer_name = 'Cor'; L(a.outputs[0], em.inputs['Color'])
    else: em.inputs['Color'].default_value = (*rgb(cor), 1)
    if opac >= 1: L(em.outputs[0], out.inputs[0])
    else:
        t = N('ShaderNodeBsdfTransparent'); mx = N('ShaderNodeMixShader'); mx.inputs[0].default_value = opac; L(t.outputs[0], mx.inputs[1]); L(em.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0])
    return m


def sem_sombra(o):
    for f in (o, *o.children_recursive): f.visible_shadow = False
    return o


def ancora(x, y, z):
    """Ponto invisível que entra no enquadramento."""
    esfera(x, y, z, .001, mat('preto'), n=8)


def fundo(o):
    for f in (o, *o.children_recursive): f['fundo'] = 1
    return o


def espaco(elev=0, estrelas=70, semente=3, alvo=(0, 0, 0), l=9, a=7):
    """Céu azul-escuro liso, sem chão nem parede, com estrelas atrás de tudo."""
    s = bpy.context.scene
    for o in [o for o in s.objects if o.get('fundo') and o.type == 'MESH']: bpy.data.objects.remove(o)
    nt = s.world.node_tree; N = nt.nodes.new; L = nt.links.new; out = next(n for n in nt.nodes if n.type == 'OUTPUT_WORLD')
    luz = N('ShaderNodeBackground'); luz.inputs[0].default_value = (*rgb('#8FA3D0'), 1); luz.inputs[1].default_value = .5
    ceu = N('ShaderNodeBackground'); ceu.inputs[0].default_value = (*rgb(NOITE), 1)
    lp = N('ShaderNodeLightPath'); mx = N('ShaderNodeMixShader'); L(lp.outputs['Is Camera Ray'], mx.inputs[0]); L(luz.outputs[0], mx.inputs[1]); L(ceu.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0])
    e = math.radians(elev); tras = Vector((0, math.cos(e), -math.sin(e))); cima = Vector((0, math.sin(e), math.cos(e))); random.seed(semente); m = brilho('estrela', '#DCE6FF', redondo=0)
    for _ in range(estrelas):
        p = Vector(alvo) + tras * 7 + Vector((random.uniform(-l, l), 0, 0)) + cima * random.uniform(-a, a)
        fundo(sem_sombra(esfera(*p, random.uniform(.012, .034), m, n=8)))


# ---------- astros ----------
def malha(pos, r, cor, sub=5, m=None, rot=None):
    """Esfera com cor por vértice; cor(normal no corpo, normal no mundo, ponto no mundo) em linear."""
    R = rot or Matrix.Identity(3); P = Vector(pos)
    def f(bm):
        bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1); lay = bm.loops.layers.color.new('Cor'); K = {}
        for v in bm.verts:
            c = v.co.normalized(); n = R @ c; K[v] = (*cor(c, n, P + n * r), 1); v.co = n * r
        for fc in bm.faces:
            for lp in fc.loops: lp[lay] = K[lp.vert]
    return sem_sombra(_obj_(_bm_(f), m or brilho('astro'), tuple(pos)))


def metade(base, n, s, noite=.07):
    """Cor de um ponto de um astro: dia do lado do Sol, noite do outro, com a passagem suave."""
    d = n.dot(s); t = max(0, min(1, (d + .07) / .14)); t = t * t * (3 - 2 * t); k = .92 + .18 * max(0, d)
    escuro = [base[i] * noite + (.003, .005, .016)[i] for i in range(3)]
    return tuple(escuro[i] * (1 - t) + min(1, base[i] * k) * t for i in range(3))


_mask = []
def chao_terra(c):
    if not _mask:
        from PIL import Image, ImageDraw
        im = Image.new('L', (1440, 720), 0); d = ImageDraw.Draw(im)
        for p in json.load(open(os.environ['TERRA'])): d.polygon([((a + 180) * 4, (90 - b) * 4) for a, b in p[0]], fill=255)
        _mask.append(im.load())
    la, lo = math.degrees(math.asin(max(-1, min(1, c.z)))), math.degrees(math.atan2(c.y, c.x)); t = _mask[0][int((lo + 180) * 4) % 1440, min(719, int((90 - la) * 4))] / 255
    if la > 80 or la < -68 and t: return rgb('#F4FAFF')
    return mistura('#4DB4F7', '#86DB5C', t)


def terra(pos, r, sol=ESQ, rot=None, noite=.09, sub=7, extra=None):
    def cor(c, n, p):
        k = metade(chao_terra(c), n, sol, noite) if sol else chao_terra(c)
        return extra(p, k) if extra else k
    return malha(pos, r, cor, sub, rot=rot)


def lua(pos, r, sol=ESQ, cor='#D5D9E2', noite=.05, sub=7):
    base = rgb(cor); CR = [(V3(*q), t) for q, t in (((-.45, -.8, .35), .24), ((.3, -.9, -.1), .17), ((-.1, -.8, -.55), .2), ((.55, -.6, .55), .14), ((-.75, -.55, -.2), .13), ((.1, -.75, .65), .11), ((.7, -.5, -.5), .16), ((0, .3, 1), .25), ((-.6, .6, .3), .3), ((.7, .7, -.1), .3))]
    def f(c, n, p):
        k = 1 + .12 * ruido(c.x * 3, c.y * 3, c.z * 3, 3)
        for q, t in CR:
            d = (c - q).length / t
            if d < 1.15: k *= 1 - .28 * min(1, max(0, (.85 - d) / .2)) + .16 * max(0, 1 - abs(d - .92) / .18)
        b = tuple(min(1, v * k) for v in base)
        return metade(b, n, sol, noite) if sol else b
    return malha(pos, r, f, sub)


def sol(pos, r, halo=True, sub=5):
    def f(c, n, p): return mistura('#FFD23A', '#FF9414', max(0, min(1, .45 + 1.1 * ruido(c.x * 3.2, c.y * 3.2, c.z * 3.2, 3))))
    o = [malha(pos, r, f, sub, brilho('sol', redondo=.15))]
    if halo: o += [sem_sombra(esfera(*pos, r * k, brilho('halo', '#FFB52E', a, 0))) for k, a in ((1.07, .16), (1.16, .08))]
    return o


GIGANTES = dict(mercurio=((.0, '#BEB8B0'),), venus=((0, '#F3CD7E'),), marte=((0, '#D9784F'),),
    jupiter=('#C99A6B', '#F4E3C6', '#B9764E', '#F7E9CF', '#E3BE90', '#F4E3C6', '#B9764E', '#EAD3AE', '#C99A6B'),
    saturno=('#C9A465', '#F2DCA0', '#DDBB77', '#F7E6B4', '#E5C783', '#F2DCA0', '#C9A465'),
    urano=('#86DCE4', '#9BE7EA', '#86DCE4'), neptuno=('#2E52D8', '#4272F0', '#2E52D8', '#3A64E6'))


def anel(pos, r0, r1, rot=(-20, 14, 0)):
    R = Matrix.Rotation(math.radians(rot[1]), 3, 'Y') @ Matrix.Rotation(math.radians(rot[0]), 3, 'X')
    for a, b, c in ((1, 1.28, '#B99B66'), (1.3, 1.62, '#F3DFA8'), (1.68, 1.82, '#CDB07A')):
        def f(bm, a=a * r0, b=b * r0):
            V = [[bm.verts.new(R @ Vector((q * math.cos(2 * math.pi * i / 96), q * math.sin(2 * math.pi * i / 96), 0))) for q in (a, b)] for i in range(96)]
            for i in range(96): bm.faces.new((V[i][0], V[i][1], V[(i + 1) % 96][1], V[(i + 1) % 96][0]))
        sem_sombra(_obj_(_bm_(f), brilho('anel', c, redondo=0), tuple(pos)))


def planeta(nome, pos, r, s):
    s = Vector(s).normalized()
    if nome == 'terra': return terra(pos, r, s, Matrix.Rotation(math.radians(-18), 3, 'Y') @ Matrix.Rotation(math.radians(-70), 3, 'Z'), sub=6)
    if nome in ('mercurio', 'marte', 'venus'):
        base = rgb(GIGANTES[nome][0][1]); forca, esc = dict(mercurio=(.45, 4), marte=(.35, 2.4), venus=(.2, 2))[nome]
        def f(c, n, p):
            k = 1 + forca * ruido(c.x * esc, c.y * esc, c.z * (esc * (3 if nome == 'venus' else 1)), 3)
            b = tuple(min(1, max(0, v * k)) for v in base)
            if nome == 'marte' and c.z > .9: b = rgb('#F4FAFF')
            return metade(b, n, s, .09)
        return malha(pos, r, f, 6)
    faixas = GIGANTES[nome]; R = Matrix.Rotation(math.radians(14 if nome == 'saturno' else 4), 3, 'Y') @ Matrix.Rotation(math.radians(-14), 3, 'X')
    def f(c, n, p):
        t = (c.z + 1) / 2 * (len(faixas) - 1) + .18 * ruido(c.x * 4, c.y * 4, c.z * 4, 2); i = max(0, min(len(faixas) - 2, int(t))); q = max(0, min(1, (t - i - .5) * 3 + .5))
        b = mistura(faixas[i], faixas[i + 1], q)
        if nome == 'jupiter' and (Vector((c.x * 1, c.y, c.z * 1.9)) - Vector((.25, -.9, -.6))).length < .34: b = mistura(b, '#C4533A', min(1, (.34 - (Vector((c.x, c.y, c.z * 1.9)) - Vector((.25, -.9, -.6))).length) * 14))
        return metade(b, n, s, .09)
    malha(pos, r, f, 6, rot=R)
    if nome == 'saturno': anel(pos, r * 1.18, r * 2)


PLANETAS = (('mercurio', 'Mercúrio', 'O mais pequeno e o mais perto do Sol.'), ('venus', 'Vénus', 'O mais quente; quase do tamanho da Terra.'),
    ('terra', 'Terra', 'O nosso planeta, com água líquida.'), ('marte', 'Marte', 'O planeta vermelho, depois da Terra.'),
    ('jupiter', 'Júpiter', 'O maior planeta do Sistema Solar.'), ('saturno', 'Saturno', 'Gigante com grandes anéis.'),
    ('urano', 'Úrano', 'Gigante gasoso azul-esverdeado, muito frio.'), ('neptuno', 'Neptuno', 'O planeta mais afastado do Sol.'))


# ---------- objetos soltos ----------
for _id, _nome, _ in PLANETAS:
    def _f(i=_id): planeta(i, (0, 0, .5), .5, (-.55, -.75, .35))
    objeto(_id, _nome, elev=0, azim=0)(_f)

for _id, _nome, _s in (('lua-nova-vista', 'lua nova', (0, 1, 0)), ('lua-crescente-vista', 'quarto crescente', (1, 0, 0)), ('lua-cheia-vista', 'lua cheia', (0, -1, 0)), ('lua-minguante-vista', 'quarto minguante', (-1, 0, 0))):
    def _f(s=_s): lua((0, 0, .5), .5, Vector(s), noite=.13)
    objeto(_id, _nome, elev=0, azim=0)(_f)


# ---------- Sistema Solar ----------
@figura('sistema-solar', 'O Sol à esquerda e os oito planetas por ordem, com a cintura de asteroides entre Marte e Júpiter.', fundo=NOITE, elev=0, lente=110, margem=.015, tam=(1040, 720))
def _():
    espaco(0, 90, 5, (6, 0, 3.5), 9, 6)
    S = Vector((-.5, 0, -.3))
    # nome: (x, z, raio)
    P = dict(mercurio=(1.75, .75, .21), venus=(2.0, 2.3, .31), terra=(3.35, 1.35, .33), marte=(3.6, 3.15, .23), jupiter=(6.25, 2.6, 1.02), saturno=(7.3, 5.35, .7), urano=(9.8, 3.7, .52), neptuno=(10.35, 6.2, .5))
    CINTURA = math.dist((4.75, 2.3), (S.x, S.z))
    for o in sol(tuple(S), 1.5): fundo(o)
    orb = brilho('orbita', '#6F86C4', redondo=0)
    for n, (x, z, r) in P.items():
        d = math.dist((x, z), (S.x, S.z)); A = [math.radians(-12 + 104 * i / 60) for i in range(61)]
        fundo(sem_sombra(tubo([(S.x + d * math.cos(a), .12, S.z + d * math.sin(a)) for a in A], .011, orb, suave=False)))
        planeta(n, (x, 0, z), r, (S - Vector((x, 0, z))).normalized() + Vector((0, -.75, 0)))
    random.seed(8); pedra = [brilho('pedra', c, redondo=.6) for c in ('#B7A390', '#8F7F72', '#D0BFA8')]
    for i in range(170):
        a = math.radians(random.uniform(-8, 84)); d = CINTURA + random.gauss(0, .14)
        fundo(sem_sombra(esfera(S.x + d * math.cos(a), random.uniform(-.1, .1), S.z + d * math.sin(a), random.uniform(.022, .06), pedra[i % 3], esc=(1.3, 1, .8), n=10)))
    ancora(-.3, 0, -.3); ancora(11.9, 0, 6.85)
    for n, nome, d in PLANETAS:
        x, z, r = P[n]; parte(n, nome, (x, -r - .05, z), d)
    a = math.atan2(2.3 - S.z, 4.75 - S.x) - math.radians(2)
    parte('cintura', 'cintura de asteroides', (S.x + CINTURA * math.cos(a), -.25, S.z + CINTURA * math.sin(a)), 'Muitos asteroides rochosos entre Marte e Júpiter.')


@figura('planetas-rochosos-gasosos', 'Dois grupos de planetas: quatro rochosos, pequenos, e quatro gasosos, muito maiores.', fundo=NOITE, elev=0, lente=110, margem=.03, tam=(1040, 660))
def _():
    espaco(0, 50, 9, (0, 0, 0), 7, 4.5)
    for x, l, c in ((-3.55, 3.1, '#6B4A55'), (1.75, 6.9, '#2F5A7E')):
        sem_sombra(forma([(-l / 2 + .5, -2.6), (l / 2 - .5, -2.6), (l / 2, -2.1), (l / 2, 2.1), (l / 2 - .5, 2.6), (-l / 2 + .5, 2.6), (-l / 2, 2.1), (-l / 2, -2.1)], .1, brilho('painel', c, .55, 0), r=.01, x=x, y=1.5, rot=(90, 0, 0)))
    s = (-.6, -.75, .3)
    for n, x, z, r in (('mercurio', -4.25, 1.1, .24), ('venus', -2.85, 1.1, .5), ('terra', -4.2, -.95, .53), ('marte', -2.75, -.95, .33),
                       ('jupiter', -.15, .95, 1.32), ('saturno', 3.25, 1.05, .9), ('urano', .5, -1.45, .8), ('neptuno', 3.2, -1.35, .78)): planeta(n, (x, 0, z), r, s)
    parte('rochosos', 'planetas rochosos', (-3.55, -.3, .15), 'Mercúrio, Vénus, Terra e Marte: pequenos, de rocha.')
    parte('gasosos', 'planetas gasosos', (1.85, -.3, -.15), 'Júpiter, Saturno, Úrano e Neptuno: gigantes de gás.')


# ---------- Terra: dia, noite e estações ----------
def raios(x0, x1, zs, y=0, r=.055):
    m = brilho('raio', '#FFD23A', redondo=.1)
    for z in zs: sem_sombra(seta3((x0, y, z), (x1, y, z), m, r))


@figura('dia-noite', 'A Terra com o eixo inclinado: os raios do Sol iluminam metade e a outra fica às escuras.', fundo=NOITE, elev=0, lente=110, margem=.02)
def _():
    espaco(0, 60, 11, (0, 0, 0), 7, 5)
    for o in sol((-7.3, 1, 0), 2.5): fundo(o)
    incl = Matrix.Rotation(math.radians(-23.5), 3, 'Y'); terra((0, 0, 0), 2, ESQ, incl @ Matrix.Rotation(math.radians(-115), 3, 'Z'), noite=.15)
    e = incl @ Vector((0, 0, 1)); sem_sombra(tubo([tuple(e * -2.75), tuple(e * 2.75)], .045, brilho('eixo', '#FFFFFF', redondo=0), suave=False))
    raios(-4.4, -2.45, (-1.35, -.45, .45, 1.35))
    ancora(-5.3, 0, 0); ancora(2.3, 0, 0)
    parte('dia', 'dia', (-1.15, -1.6, .1), 'Metade virada para o Sol, com luz.')
    parte('noite', 'noite', (1.15, -1.6, -.15), 'Metade do lado contrário ao Sol, às escuras.')
    parte('eixo', 'eixo da Terra', tuple(e * 2.6), 'Linha imaginária, inclinada, à volta da qual a Terra roda.')
    parte('raios', 'raios do Sol', (-3.6, -.05, 1.35), 'Luz que vem do Sol e ilumina metade da Terra.')


@figura('terra-polo-norte', 'A Terra vista de cima do Polo Norte, com a luz do Sol à esquerda e quatro lugares no equador.', fundo=NOITE, elev=0, lente=130, margem=.03, tam=(1040, 800))
def _():
    espaco(0, 55, 12, (0, 0, 0), 7, 5)
    R = 2.0; terra((0, 0, 0), R, ESQ, Matrix.Rotation(math.radians(90), 3, 'X') @ Matrix.Rotation(math.radians(20), 3, 'Z'), noite=.13)
    raios(-4.9, -3.1, (-1.5, -.5, .5, 1.5))
    rot = brilho('rot', '#FF5D5D', redondo=.1); A = [math.radians(a) for a in range(20, 301, 14)]
    pts = [(1.2 * math.cos(a), -2.15, 1.2 * math.sin(a)) for a in A]; sem_sombra(tubo(pts[:-1], .075, rot))
    d = Vector((-math.sin(A[-1]), 0, math.cos(A[-1]))); sem_sombra(seta3(pts[-2], tuple(Vector(pts[-2]) + d * .5), rot, .075))
    sem_sombra(esfera(0, -2.1, 0, .11, brilho('polo', '#FFFFFF', redondo=0)))
    pin = brilho('pino', '#FFCB3C', redondo=.35); aro = brilho('aro', '#17324D', redondo=0)
    for k, a in enumerate((90, 180, 270, 0)):
        c, s = math.cos(math.radians(a)) * (R + .06), math.sin(math.radians(a)) * (R + .06)
        sem_sombra(esfera(c, -.3, s, .2, pin)); sem_sombra(toro(c, -.3, s, .23, .045, aro, rot=(90, 0, 0)))
    ancora(0, 0, 2.55); ancora(0, 0, -2.55); ancora(3.9, 0, 0)
    parte('nascer', 'nascer do Sol', (0, -.6, R + .06), 'Lugar que está a passar da noite para o dia.')
    parte('meio-dia', 'meio-dia', (-R - .06, -.6, 0), 'Lugar virado de frente para o Sol.')
    parte('por-sol', 'pôr do Sol', (0, -.6, -R - .06), 'Lugar que está a passar do dia para a noite.')
    parte('meia-noite', 'meia-noite', (R + .06, -.6, 0), 'Lugar do lado contrário ao Sol.')
    parte('rotacao', 'sentido da rotação', (1.2 * math.cos(math.radians(48)), -2.3, 1.2 * math.sin(math.radians(48))), 'Visto do Polo Norte, contrário aos ponteiros do relógio.')
    parte('polo', 'Polo Norte', (0, -2.3, 0), 'Ponto da Terra por onde passa o eixo, a norte.')


@figura('estacoes', 'A Terra em quatro posições à volta do Sol, com o eixo sempre inclinado para o mesmo lado.', fundo=NOITE, elev=38, lente=100, margem=.085, alvo=(0, 0, 0))
def _():
    espaco(38, 70, 13, (0, 0, 0), 9, 7)
    a, b = 4.5, 3.7; sol((0, 0, 0), 1.05)
    orb = brilho('orbita', '#8EA6E0', redondo=0); P = lambda g: (a * math.cos(math.radians(g)), b * math.sin(math.radians(g)), 0)
    sem_sombra(tubo([P(g) for g in range(0, 360, 6)], .025, orb, fechado=True))
    seta = brilho('seta', '#FFFFFF', redondo=.2)
    for g in (45, 135, 225, 315): sem_sombra(seta3(P(g - 9), P(g + 9), seta, .06, curva=P(g)))
    incl = Matrix.Rotation(math.radians(23.5), 3, 'Y'); e = incl @ Vector((0, 0, 1)); eixo = brilho('eixo', '#FFFFFF', redondo=0); eq = brilho('equador', '#FF5D5D', redondo=0)
    for ch, nome, g, d in (('marco', 'equinócio de março', 90, 'Por volta de 20 de março começa a primavera no norte.'), ('junho', 'solstício de junho', 180, 'Por volta de 21 de junho: verão no hemisfério norte.'),
                           ('setembro', 'equinócio de setembro', 270, 'Por volta de 22 de setembro começa o outono no norte.'), ('dezembro', 'solstício de dezembro', 0, 'Por volta de 21 de dezembro: inverno no hemisfério norte.')):
        p = Vector(P(g)); terra(tuple(p), .8, (-p).normalized(), incl @ Matrix.Rotation(math.radians(-70), 3, 'Z'), noite=.13, sub=6)
        sem_sombra(tubo([tuple(p - e * 1.3), tuple(p + e * 1.3)], .035, eixo, suave=False))
        sem_sombra(tubo([tuple(p + incl @ Vector((.81 * math.cos(t / 40 * 2 * math.pi), .81 * math.sin(t / 40 * 2 * math.pi), 0))) for t in range(40)], .014, eq, fechado=True, suave=False))
        parte(ch, nome, tuple(p + Vector((0, -.72, .42))), d)


# ---------- a Lua e os eclipses ----------
@figura('fases-lua', 'A Lua em quatro posições à volta da Terra, com a luz do Sol a chegar da esquerda.', fundo=NOITE, elev=0, lente=130, margem=.03, tam=(1040, 780))
def _():
    espaco(0, 65, 14, (0, 0, 0), 8, 6)
    D = 2.55; terra((0, 0, 0), .85, ESQ, Matrix.Rotation(math.radians(90), 3, 'X'), noite=.13, sub=6)
    orb = brilho('orbita', '#8EA6E0', redondo=0); seta = brilho('seta', '#FFFFFF', redondo=.2); P = lambda g: (D * math.cos(math.radians(g)), .5, D * math.sin(math.radians(g)))
    sem_sombra(tubo([P(g) for g in range(0, 360, 6)], .02, orb, fechado=True))
    for g in (45, 135, 225, 315): sem_sombra(seta3(P(g - 8), P(g + 8), seta, .055, curva=P(g)))
    raios(-5.6, -4.0, (-1.7, -.57, .57, 1.7)); ancora(4.4, 0, 0)
    for ch, nome, g, d in (('nova', 'lua nova', 180, 'Lua entre o Sol e a Terra: não se vê.'), ('crescente', 'quarto crescente', 270, 'Vê-se a metade direita iluminada, como um D.'),
                           ('cheia', 'lua cheia', 0, 'Terra entre o Sol e a Lua: disco todo iluminado.'), ('minguante', 'quarto minguante', 90, 'Vê-se a metade esquerda iluminada, como um C.')):
        x, _y, z = P(g); lua((x, 0, z), .55, noite=.1); parte(ch, nome, (x, -.6, z), d)
    parte('terra', 'Terra', (0, -.9, 0), 'O planeta à volta do qual a Lua anda.')
    parte('sol', 'luz do Sol', (-4.9, -.1, .57), 'Chega de um só lado e ilumina metade da Lua.')


def feixe(x0, r0, x1, r1, cor, opac, n=64):
    """Tronco de cone deitado no eixo x, translúcido (sombra e penumbra)."""
    def f(bm):
        V = [[bm.verts.new((x, r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n))) for x, r in ((x0, r0), (x1, max(r1, .002)))] for i in range(n)]
        for i in range(n): bm.faces.new((V[i][0], V[i][1], V[(i + 1) % n][1], V[(i + 1) % n][0]))
    return sem_sombra(_obj_(_bm_(f), brilho('feixe', cor, opac, 0), (0, 0, 0)))


def linhas(pares, cor='#FFD23A'):
    m = brilho('linha', cor, redondo=0)
    for a, b in pares: sem_sombra(tubo([a, b], .016, m, suave=False))


@figura('eclipse-sol', 'Sol, Lua e Terra em linha: a sombra e a penumbra da Lua caem na Terra.', fundo=NOITE, elev=0, azim=-16, lente=110, margem=.07, tam=(1040, 620), alvo=(0, 0, 0))
def _():
    espaco(0, 70, 15, (0, 0, 0), 11, 6)
    Rs, Rm, Rt, xs, xt = 1.6, .54, 1.55, -5.0, 3.35; xc = xt - Rt; d = -xs
    um = lambda x: Rm - (Rs - Rm) * x / d; pen = lambda x: Rm + (Rs + Rm) * x / d; apice = Rm * d / (Rs - Rm)
    sol((xs, 0, 0), Rs); lua((0, 0, 0), Rm, noite=.1)
    def marca(p, k):
        q = math.hypot(p.y, p.z); t = max(0, min(1, (pen(xc) + .06 - q) / .12)); f = 1 - t * (.35 + .25 * max(0, 1 - q / pen(xc)))
        if q < .2: f = .06
        return tuple(v * f for v in k)
    terra((xt, 0, 0), Rt, ESQ, Matrix.Rotation(math.radians(-145), 3, 'Z'), noite=.12, extra=marca)
    x1 = xc + .6; x2 = min(apice, x1)
    plano = lambda pts, cor, op, y: sem_sombra(_obj_(_bm_(lambda bm: bm.faces.new([bm.verts.new((x, y, z)) for x, z in pts])), brilho('cone', cor, op, 0), (0, 0, 0)))
    plano([(0, -Rm), (x1, -pen(x1)), (x1, pen(x1)), (0, Rm)], '#9AA6D0', .45, .02); plano([(0, -Rm), (x2, -um(x2)), (x2, um(x2)), (0, Rm)], '#01020A', .92, 0)
    linhas([((xs, -.02, s * Rs), (0, -.02, s * Rm)) for s in (1, -1)])
    parte('sol', 'Sol', (xs, -Rs * 1.18, 0), 'Estrela que dá a luz.')
    parte('lua', 'Lua', (-.25, -Rm, -.2), 'Fica no meio e tapa a luz do Sol.')
    parte('terra', 'Terra', (xt + .5, -1.3, -.5), 'Onde cai a sombra da Lua.')
    parte('sombra', 'sombra', (1.25, -.05, 0), 'Zona sem luz do Sol: aí o eclipse é total.')
    parte('penumbra', 'penumbra', (1.1, -.05, pen(1.1) * .7), 'Zona com alguma luz: aí o eclipse é parcial.')


@figura('eclipse-lua', 'Sol, Terra e Lua em linha: a Lua, avermelhada, está dentro da sombra da Terra.', fundo=NOITE, elev=0, azim=-12, lente=110, margem=.05, tam=(1040, 600), alvo=(0, 0, 0))
def _():
    espaco(0, 70, 16, (0, 0, 0), 11, 6)
    Rs, Rt, Rm, d, xl = 1.6, 1.05, .5, 4.6, 3.7
    um = lambda x: Rt - (Rs - Rt) * x / d
    sol((-d, 0, 0), Rs); terra((0, 0, 0), Rt, ESQ, Matrix.Rotation(math.radians(-115), 3, 'Z'), noite=.14, sub=6)
    lua((xl, 0, 0), Rm, None, cor='#F0764A')
    sem_sombra(_obj_(_bm_(lambda bm: bm.faces.new([bm.verts.new((x, .6, z)) for x, z in ((0, -Rt), (xl + 1.1, -um(xl + 1.1)), (xl + 1.1, um(xl + 1.1)), (0, Rt))])), brilho('cone', '#02040C', .7, 0), (0, 0, 0)))
    linhas([((-d, -.02, s * Rs), (0, -.02, s * Rt)) for s in (1, -1)])
    linhas([((0, 0, s * Rt), (xl + 1.1, 0, s * um(xl + 1.1))) for s in (1, -1)], '#7E90C8')
    parte('sol', 'Sol', (-d, -Rs * 1.18, 0), 'Estrela que dá a luz.')
    parte('terra', 'Terra', (-.2, -Rt - .05, .2), 'Fica no meio e tapa a luz que ia para a Lua.')
    parte('lua', 'Lua', (xl, -Rm - .05, .15), 'Dentro da sombra da Terra fica avermelhada.')
    parte('sombra', 'sombra', (1.9, -um(1.9) - .04, .05), 'Zona atrás da Terra onde não chega a luz direta.')


# ---------- sombras e relógio de sol ----------
def chapa(pts, z, cor, a=.012):
    return sem_sombra(forma(pts, a, mat(cor, rug=.95, coat=0, sss=0), r=.004, z=z))


def faixa(ang, l, w0, w1, z, cor, ox=0, oy=0):
    """Sombra no chão a partir de (ox, oy): ângulo medido do norte para este."""
    a = math.radians(ang); d, n = (math.sin(a), math.cos(a)), (math.cos(a), -math.sin(a))
    P = [(-w0, 0), (w0, 0), (w1, l - w1), (w1 * .6, l - w1 * .3), (0, l), (-w1 * .6, l - w1 * .3), (-w1, l - w1)]
    return chapa([(ox + n[0] * p + d[0] * q, oy + n[1] * p + d[1] * q) for p, q in P], z, cor)


def rosa(x, y, z, s):
    for k in range(4):
        a = k * 90
        with grupo(x, y, z + .002 * k, (0, 0, -a), s): chapa([(-.17, 0), (0, -.03), (.17, 0), (0, .85)], .02, 'coral' if k == 0 else 'branco', .03)
    sem_sombra(cilindro(x, y, z, .14 * s, .1, 'tinta'))


def sol_bola(x, y, z, r, raio=True):
    sol((x, y, z), r, sub=4)
    if raio:
        m = brilho('raio', '#FFB21F', redondo=0)
        for i in range(10):
            a = i * math.pi / 5; c, s = math.cos(a), math.sin(a); sem_sombra(tubo([(x + r * 1.35 * c, y, z + r * 1.35 * s), (x + r * 1.75 * c, y, z + r * 1.75 * s)], r * .09, m, suave=False))


@figura('sombras-dia', 'Uma vara num relvado com as sombras da manhã, do meio-dia e da tarde; o Sol de cada hora em arco.', fundo='#CBE6FF', elev=40, azim=-24, lente=80, margem=.05)
def _():
    sem_sombra(cilindro(0, 0, -.3, 3.3, .3, '#7CCB5A', bis=.09, n=128, rug=.9, coat=0, sss=0))
    sem_sombra(cilindro(0, 0, -.01, .2, .1, 'cinza'))
    sem_sombra(cilindro(0, 0, 0, .085, 1.75, '#D9694A')); sem_sombra(esfera(0, 0, 1.76, .12, 'amarelo'))
    for ang, l in ((-80, 2.7), (0, 1.05), (80, 2.7)): faixa(ang, l, .1, .2, .004 + ang * .00001, '#1F4A33')
    rosa(-2.05, -1.75, .012, .8)
    A = [(3.2 * math.cos(t), -1.5 * math.sin(t), 3.0 * math.sin(t) + .55) for t in (math.pi * i / 30 for i in range(31))]
    for i in range(1, 30, 2): sem_sombra(esfera(*A[i], .035, brilho('p', '#F2A20C', redondo=0), n=10))
    sol_bola(3.2, 0, .55, .27); sol_bola(0, -1.5, 3.55, .34); sol_bola(-3.2, 0, .55, .27)
    parte('gnomon', 'gnómon', (0, -.14, 1.55), 'Vara vertical que faz a sombra.')
    a = math.radians(80)
    parte('manha', 'sombra da manhã', (-2.0 * math.sin(a), 2.0 * math.cos(a), .03), 'Comprida, para oeste: o Sol está a este.')
    parte('meio-dia', 'sombra do meio-dia', (0, .85, .03), 'A mais curta, para norte: o Sol está alto.')
    parte('tarde', 'sombra da tarde', (2.0 * math.sin(a), 2.0 * math.cos(a), .03), 'Comprida, para este: o Sol está a oeste.')


@figura('relogio-sol', 'Um relógio de sol: a sombra do gnómon aponta a hora no mostrador.', fundo='#FFE9C4', elev=42, azim=-34, lente=80, margem=.05)
def _():
    sem_sombra(cilindro(0, 0, -.55, 1.5, .4, '#B9AE9C', r2=1.3, rug=.9, coat=0))
    sem_sombra(cilindro(0, 0, -.16, 2.3, .22, '#C9A66E', bis=.07, n=128, rug=.8, coat=0))
    cilindro(0, 0, .02, 2.02, .06, '#F7E2B4', bis=.02, n=128, rug=.8, coat=0)
    oy, z, f = -.55, .084, math.radians(39)
    for h in range(-6, 7):
        t = math.atan2(math.sin(f) * math.sin(math.radians(15 * h)), math.cos(math.radians(15 * h))); d = (math.sin(t), math.cos(t))
        b = oy * d[1]; L = -b + math.sqrt(b * b - oy * oy + 1.85 ** 2)
        sem_sombra(tubo([(d[0] * (L - .42), oy + d[1] * (L - .42), z), (d[0] * L, oy + d[1] * L, z)], .04 if h % 3 == 0 else .025, 'tinta', suave=False))
    t = math.atan(math.sin(f) * math.tan(math.radians(-45))); d = (math.sin(t), math.cos(t))
    chapa([(0, oy), (d[0] * 1.95, oy + d[1] * 1.95), (.02, oy + 1.55)], .09, '#4A4F63')
    with grupo(0, oy, .08, (0, 0, 0)):
        with grupo(-.05, 0, 0, (90, 0, 90)): sem_sombra(forma([(0, 0), (1.55, 0), (1.55, 1.55 * math.tan(f))], .1, mat('#E08A1E', metal=.5, rug=.3), r=.02))
    parte('gnomon', 'gnómon', (-.13, oy + 1.3, .08 + .85), 'Ponteiro do relógio de sol, que faz a sombra.')
    parte('sombra', 'sombra', (d[0] * 1.15 + .02, oy + d[1] * 1.15 + .12, .13), 'Fica do lado contrário ao Sol e indica a hora.')
    parte('mostrador', 'mostrador', (1.05, -.8, .1), 'Disco com os traços das horas.')


# ---------- massa, peso e gravidade ----------
def dinamometro(x, z):
    """Pendurado num suporte: mola com escala e a maçã no gancho."""
    caixa(x + .55, 0, 0, 1.6, .9, .14, 'cinzae'); caixa(x + 1.1, 0, .1, .16, .16, z + .1, 'cinza', metal=.6, rug=.35); caixa(x + .55, 0, z + .14, 1.28, .16, .14, 'cinza', metal=.6, rug=.35)
    toro(x, 0, z + .02, .12, .035, 'tinta', rot=(90, 0, 0))
    caixa(x, 0, z - 1.3, .46, .22, 1.22, 'amarelo', r=.09); caixa(x, -.115, z - 1.21, .26, .03, 1.04, 'branco', r=.015)
    for i in range(9): caixa(x - (.035 if i % 2 else 0), -.14, z - 1.12 + i * .11, .2 if i % 2 == 0 else .13, .02, .022, 'tinta', r=.004)
    caixa(x, -.155, z - .72, .34, .03, .055, 'coral', r=.01)
    tubo([(x, 0, z - 1.28), (x, 0, z - 1.55), (x + .09, 0, z - 1.62), (x, 0, z - 1.72), (x - .07, 0, z - 1.64)], .03, 'tinta')


@figura('massa-peso', 'A mesma maçã numa balança de pratos, que mede a massa, e num dinamómetro, que mede o peso.', fundo='#FFE3D3', elev=8, margem=.05)
def _():
    def peso():
        cilindro(0, 0, 0, .25, .34, '#D9A93A', bis=.05, metal=.7, rug=.3); cilindro(0, 0, .33, .08, .1, '#D9A93A', metal=.7, rug=.3); esfera(0, 0, .46, .1, '#D9A93A', metal=.7, rug=.3)
    balanca(-1.45, 0, 0, 1.05, 0, lambda: maca(0, 0, 0, .75), peso)
    dinamometro(1.85, 2.75); maca(1.85, 0, .42, .75)
    parte('balanca', 'balança', (-1.45, -.45, .4), 'Mede a massa, em quilogramas (kg).')
    parte('dinamometro', 'dinamómetro', (1.66, -.2, 1.7), 'Mede o peso, em newtons (N).')


@figura('peso-centro', 'Quatro crianças à volta da Terra: o peso de cada uma aponta para o centro da Terra.', fundo=NOITE, elev=0, lente=140, margem=.03, tam=(900, 800))
def _():
    espaco(0, 55, 17, (0, 0, 0), 6, 5)
    R = 1.75; terra((0, 0, 0), R, None, Matrix.Rotation(math.radians(-70), 3, 'Z'))
    seta = brilho('seta', '#FF4D5E', redondo=.25)
    for ang, cor, pele, cab, longo in ((0, 'amarelo', 'pele1', 'madeirae', True), (90, 'violeta', 'pele3', 'preto', False), (180, 'rosa', 'pele2', 'preto', True), (270, 'turq', 'pele1', 'laranja', False)):
        a = math.radians(ang); s, c = math.sin(a), math.cos(a)
        with grupo(R * s * .99, 0, R * c * .99, (0, ang, 0)): boneco(0, 0, 0, .82, cor, pele, cab, longo)
        sem_sombra(seta3(((R + .3) * s, -1.95, (R + .3) * c), (.3 * s, -1.95, .3 * c), seta, .085))
    sem_sombra(esfera(0, -1.95, 0, .16, brilho('centro', '#FFFFFF', redondo=.1)))
    parte('peso', 'peso', (0, -2.1, 1.2), 'Força que puxa cada corpo para o centro da Terra.')
    parte('centro', 'centro da Terra', (0, -2.15, 0), 'Para onde apontam todos os pesos.')


def astronauta(x, z, s=1):
    with grupo(x, 0, z, esc=s):
        for d in (1, -1):
            caixa(d * .19, 0, 0, .28, .4, .16, 'cinzae', r=.07); cilindro(d * .18, 0, .1, .14, .42, 'branco')
            tubo([(d * .28, 0, 1.0), (d * .55, -.02, .82), (d * .6, -.04, .56)], .115, 'branco'); esfera(d * .61, -.05, .47, .13, 'laranja')
        caixa(0, .24, .55, .68, .32, .72, 'cinza', r=.12); caixa(0, 0, .46, .66, .46, .72, 'branco', r=.19); caixa(0, -.245, .72, .3, .04, .22, 'azul', r=.02)
        esfera(0, 0, 1.52, .42, 'branco'); esfera(0, -.17, 1.52, .31, '#24406E', esc=(1, .85, .85), rug=.08, coat=1); esfera(-.11, -.43, 1.62, .06, 'branco', emis=1.2)


@figura('gravidade-lua', 'O mesmo astronauta na Terra e na Lua: na Lua o peso é cerca de seis vezes menor.', fundo=NOITE, elev=0, lente=130, margem=.08, tam=(1040, 800))
def _():
    espaco(0, 60, 18, (0, 0, 0), 7, 5.5)
    terra((-2.1, 0, -1.6), 1.75, V3(-.3, -.8, .55), Matrix.Rotation(math.radians(-70), 3, 'Z'), noite=.3)
    lua((2.1, 0, -.9), 1.05, V3(-.3, -.8, .55), noite=.3)
    seta = brilho('seta', '#FF4D5E', redondo=.25)
    for x, z, l in ((-2.1, .13, 2.4), (2.1, .13, .4)):
        astronauta(x, z); sem_sombra(seta3((x, -2.0, z + .75), (x, -2.0, z + .75 - l), seta, .068))
    parte('peso-terra', 'peso na Terra', (-2.1, -2.15, -.75), 'Seta grande: a Terra atrai com muita força.')
    parte('peso-lua', 'peso na Lua', (2.1, -2.15, .66), 'Seta pequena: cerca de seis vezes menor.')
    parte('terra', 'Terra', (-3.05, -1.3, -2.35), 'Astro maior: o peso é maior.')
    parte('lua', 'Lua', (2.65, -.8, -1.4), 'Astro menor: o peso é menor, a massa é igual.')


@figura('mares-lua', 'A Terra com a água do mar puxada para o lado da Lua e para o lado contrário.', fundo=NOITE, elev=0, lente=130, margem=.04, tam=(1040, 620))
def _():
    espaco(0, 60, 19, (1.5, 0, 0), 9, 5)
    R = 1.35; terra((0, 0, 0), R, None, Matrix.Rotation(math.radians(-70), 3, 'Z'))
    sem_sombra(esfera(0, 0, 0, 1, brilho('mar', '#62D4FF', .3, -.6), esc=(2.2, 1.48, 1.48), n=96))
    sem_sombra(tubo([(2.2 * math.cos(a), 0, 1.48 * math.sin(a)) for a in (math.pi * i / 45 for i in range(90))], .03, brilho('borda', '#BFEFFF', redondo=0), fechado=True, suave=False))
    lua((5.0, 0, 0), .52, V3(-.3, -1, .25), noite=.25)
    m = brilho('seta', '#FFFFFF', redondo=.2)
    sem_sombra(seta3((4.2, 0, 0), (2.75, 0, 0), m, .06))
    parte('preia', 'preia-mar', (1.8, -1.0, 0), 'Maré alta: a água sobe, virada para a Lua e no lado oposto.')
    parte('baixa', 'baixa-mar', (0, -1.0, 1.4), 'Maré baixa: nos lados, a água desce.')
    parte('lua', 'Lua', (5.0, -.6, 0), 'A sua atração faz subir e descer o mar.')


@figura('via-lactea', 'A Via Láctea vista de cima, com o Sistema Solar num dos braços.', fundo=NOITE, elev=0, lente=130, margem=.02, tam=(1040, 820))
def _():
    espaco(0, 45, 20, (0, 0, 0), 9, 7)
    random.seed(6); CORES = [rgb(c) for c in ('#FFFFFF', '#BFD3FF', '#8FB6FF', '#FFE9B0', '#C7B2FF')]
    def braco(k, t):
        r = .8 + 3.2 * t; a = k * math.pi / 2 + 3.6 * math.log(r / .8) / 1.15
        return r, a
    def pontos_f(bm):
        lay = bm.loops.layers.color.new('Cor')
        def p(x, z, s, c, y=0):
            g = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=s, matrix=Matrix.Translation((x, y, z)))
            for v in g['verts']:
                for lp in v.link_loops: lp[lay] = (*c, 1)
        for k in range(4):
            for i in range(900):
                t = random.random() ** .9; r, a = braco(k, t); r += random.gauss(0, .14); a += random.gauss(0, .07)
                p(r * math.cos(a), r * math.sin(a), random.uniform(.012, .04) * (1.25 - t * .5), CORES[random.choice((0, 1, 2, 2, 4))], random.uniform(-.1, .1))
        for i in range(650):
            r = random.random() ** .7 * 4.1; a = random.uniform(0, 7); p(r * math.cos(a), r * math.sin(a), random.uniform(.008, .022), CORES[random.choice((1, 2, 4))], random.uniform(-.1, .1))
        for i in range(700):
            r = abs(random.gauss(0, .42)); a = random.uniform(0, 7); p(r * math.cos(a), r * math.sin(a), random.uniform(.02, .055), CORES[3 if i % 3 else 0], random.uniform(-.3, .3))
    sem_sombra(_obj_(_bm_(pontos_f), brilho('estrelas', redondo=0), (0, 0, 0)))
    nev = brilho('nevoa', '#7D8FE8', .055, 0)
    for k in range(4):
        for i in range(34):
            r, a = braco(k, i / 33); sem_sombra(esfera(r * math.cos(a), .25 + k * .01 + i * .001, r * math.sin(a), .42 * (1.15 - i / 66), nev, esc=(1, .1, 1), n=20))
    for s, a in ((.95, .1), (.7, .18), (.46, .4), (.27, 1)): sem_sombra(esfera(0, -.05, 0, s, brilho('nucleo', '#FFE7A3', a, -.2)))
    r, a = braco(3, .42); x, z = r * math.cos(a), r * math.sin(a)
    sem_sombra(esfera(x, -.4, z, .1, brilho('sol', '#FFD21F', redondo=0))); sem_sombra(toro(x, -.4, z, .25, .045, brilho('marca', '#FF5D5D', redondo=0), rot=(90, 0, 0)))
    ancora(-4.1, 0, 0); ancora(4.1, 0, 0); ancora(0, 0, 4.0); ancora(0, 0, -4.0)
    parte('nucleo', 'núcleo', (0, -1.2, 0), 'Centro da galáxia, com muitas estrelas juntas.')
    r2, a2 = braco(1, .6); parte('braco', 'braço', (r2 * math.cos(a2), -.4, r2 * math.sin(a2)), 'Faixa em espiral cheia de estrelas, gás e poeiras.')
    parte('sistema-solar', 'Sistema Solar', (x, -.55, z), 'Fica num braço, longe do centro da Via Láctea.')


# ---------- luz e orientação (3.º ano) ----------
@figura('fontes-luz', 'Quatro fontes de luz: o Sol, um pirilampo, uma vela e uma lâmpada.', fundo=NOITE, elev=8, margem=.09, tam=(960, 820), alvo=(0, 0, 0))
def _():
    espaco(8, 40, 21, (0, 0, 0), 6, 5)
    sol_bola(-1.55, 0, 1.45, .7)
    with grupo(1.55, 0, 1.3, (0, -12, 0), 1.35):  # pirilampo
        esfera(.28, 0, -.08, .34, brilho('luz', '#E8FF5A', redondo=.1), esc=(1.15, 1, .9))
        for k, a in ((1.3, .14), (1.7, .07)): sem_sombra(esfera(.3, 0, -.08, .34 * k, brilho('halo', '#D9FF4A', a, 0)))
        esfera(-.1, 0, .02, .26, '#5A4632', esc=(1.25, 1, .9)); esfera(-.48, -.03, .08, .2, '#3B2E22')
        for d in (1, -1):
            esfera(-.56, d * .1 - .12, .14, .07, 'branco'); esfera(-.58, d * .1 - .17, .14, .035, 'preto')
            tubo([(-.55, d * .08, .25), (-.68, d * .14, .48), (-.82, d * .16, .5)], .018, '#C7B2FF')
        for d, a in ((-1, -35), (1, 20)):
            with grupo(.02 + d * .05, .12, .25, (0, a, 0)): esfera(.05, 0, .28, .3, mat('gelo', alfa=.55, rug=.2), esc=(.55, .2, 1.15))
    with grupo(-1.55, 0, -1.85, esc=1.15):  # vela
        cilindro(0, 0, -.06, .55, .12, 'ocre', metal=.5, rug=.35); cilindro(0, 0, 0, .25, 1.05, 'creme', rug=.7); tubo([(0, 0, 1.04), (.02, 0, 1.18)], .022, 'preto')
        torno([(0, 0), (.13, .08), (.17, .2), (.11, .36), (.03, .52), (0, .58)], z=1.14, cor=brilho('chama', '#FF9F1C', redondo=.1))
        sem_sombra(esfera(0, -.13, 1.34, .08, brilho('chama2', '#FFF07A', redondo=0), esc=(1, .6, 1.6)))
        sem_sombra(esfera(0, 0, 1.42, .42, brilho('halo', '#FFC24A', .1, 0), esc=(.9, .9, 1.15)))
    with grupo(1.55, 0, -1.95, esc=1.35):
        lampada(0, 0, 0, 1, 1.5); sem_sombra(esfera(0, 0, 1.0, .68, brilho('halo', '#FFE58A', .11, 0)))
    ancora(-2.6, 0, 2.6); ancora(2.6, 0, -2.0)
    parte('sol', 'Sol', (-1.55, -.75, 1.45), 'Estrela: é uma fonte de luz natural.')
    parte('pirilampo', 'pirilampo', (1.95, -.9, 1.15), 'Animal que faz luz: fonte natural.')
    parte('vela', 'vela', (-1.55, -.35, -1.25), 'Feita pelas pessoas: fonte de luz artificial.')
    parte('lampada', 'lâmpada', (1.55, -1.1, -.95), 'Feita pelas pessoas: fonte de luz artificial.')


def lanterna(x, y, z, cor='azul'):
    """Deitada, a apontar para trás (+y)."""
    with grupo(x, y, z, (-90, 0, 0)):
        cilindro(0, 0, 0, .12, .42, cor); cilindro(0, 0, .4, .12, .2, cor, r2=.2); cilindro(0, 0, .59, .17, .03, brilho('vidro', '#FFF3A8', redondo=0))


@figura('luz-passa', 'Três placas com um boneco atrás de cada: transparente, translúcida e opaca.', fundo='#D5E8FF', elev=10, margem=.04, tam=(1040, 660))
def _():
    for x, tipo in ((-2.25, 'transparente'), (0, 'translucido'), (2.25, 'opaco')):
        boneco(x, .85, 0, 1.55, 'coral', 'pele2', 'preto')
        W, z0, H = 1.55, .1, 1.72
        if tipo == 'transparente': sem_sombra(caixa(x, 0, z0, W, .06, H, mat('gelo', alfa=.07, rug=.03, coat=0, sss=0), r=.01))
        elif tipo == 'translucido': sem_sombra(caixa(x, 0, z0, W, .03, H, mat('#F4F8FA', transm=1, rug=.48, ior=1.45, coat=0), r=.004))
        else: sem_sombra(caixa(x, 0, z0, W, .09, H, '#B07440', r=.02, rug=.8, coat=0))
        for d in (1, -1): caixa(x + d * (W / 2 + .03), 0, 0, .1, .16, H + .16, 'madeirae', r=.03); caixa(x + d * (W / 2 + .03), 0, 0, .18, .55, .1, 'madeirae', r=.03)
        caixa(x, 0, z0 - .07, W + .1, .12, .08, 'madeirae', r=.02); sem_sombra(caixa(x, 0, z0 + H, W + .1, .12, .08, 'madeirae', r=.02))
        with grupo(x + .25, -1.0, .2, (0, 0, 38)): lanterna(0, -.3, 0, 'azul')
    parte('transparente', 'transparente', (-2.6, -.1, .95), 'A luz passa e vê-se bem através dele.')
    parte('translucido', 'translúcido', (-.35, -.1, .95), 'Passa alguma luz, mas vê-se mal.')
    parte('opaco', 'opaco', (2.25, -.12, .95), 'A luz não passa: não se vê o que está atrás.')


@figura('sombra', 'Uma lâmpada ilumina uma estrela de cartão e a sombra aparece na parede, maior.', fundo='#3A4A78', elev=12, azim=-38, margem=.05, tam=(1040, 760))
def _():
    lx, wx, zc = -2.6, 2.0, 1.45; k = (wx - lx) / -lx; P = estrela_pts(.6, .3)
    sem_sombra(caixa(wx + .15, 0, 0, .3, 3.2, 3.1, '#F4E9D2', r=.05, rug=.95, coat=0))
    sem_sombra(caixa(-.3, 0, -.16, 5.1, 3.2, .16, '#C98B52', r=.04, rug=.8, coat=0))
    sem_sombra(forma([(u * k, v * k) for u, v in P], .01, mat('#3E3A55', rug=1, coat=0, sss=0), r=.003, x=wx - .012, z=zc, rot=(90, 0, 90)))
    with grupo(lx, 0, 0):
        cilindro(0, 0, 0, .38, .12, 'azul'); cilindro(0, 0, .1, .07, zc - .42, 'cinza', metal=.6, rug=.3); cilindro(0, 0, zc - .36, .17, .2, 'cinza', metal=.6, rug=.3)
        sem_sombra(esfera(0, 0, zc, .24, brilho('luz', '#FFEA7A', redondo=.1))); sem_sombra(esfera(0, 0, zc, .38, brilho('halo', '#FFE066', .2, 0)))
    sem_sombra(forma(P, .1, '#FF5D5D', r=.025, z=zc, rot=(90, 0, 90)))
    cilindro(0, 0, 0, .3, .1, 'madeirae'); sem_sombra(cilindro(0, 0, .08, .045, zc - .34, 'madeirae'))
    m = brilho('raio', '#FFD23A', redondo=0)
    for u, v in (P[0], P[4], P[6]): sem_sombra(tubo([(lx, 0, zc), (wx - .03, u * k, zc + v * k)], .012, m, suave=False))
    parte('lampada', 'lâmpada', (lx, -.3, zc), 'Fonte de luz: a luz anda em linha reta.')
    parte('objeto', 'objeto opaco', (0, -.05, zc), 'Não deixa passar a luz.')
    parte('sombra', 'sombra', (wx - .05, -.33, zc - .42), 'Zona escura onde a luz não chega.')


@figura('orientar-sol', 'Um menino de costas, de braços abertos, com o braço direito para o Sol que nasce.', fundo='#FFDDB8', elev=44, lente=75, margem=.03, tam=(1040, 720))
def _():
    sem_sombra(cilindro(0, 0, -.3, 3.15, .3, '#7CCB5A', bis=.09, n=128, rug=.9, coat=0, sss=0))
    for a in range(4):
        with grupo(0, 0, .006 + a * .002, (0, 0, -90 * a)): chapa([(-.14, .55), (.14, .55), (.14, 2.1), (.38, 2.1), (0, 2.75), (-.38, 2.1), (-.14, 2.1)], 0, 'coral' if a == 0 else 'creme', .02)
    with grupo(0, 0, 0, esc=.85):
        torno([(0, 0), (.36, 0), (.4, .08), (.36, .45), (.26, .9), (.13, 1.05), (0, 1.08)], cor='azul'); esfera(0, 0, 1.4, .36, 'pele2')
        esfera(0, -.03, 1.49, .375, 'madeirae', esc=(1, 1, .86))
        for d in (1, -1): esfera(d * .36, 0, 1.36, .085, 'pele2')
        caixa(0, -.36, .35, .44, .22, .52, 'coral', r=.09)
    for d in (1, -1):
        tubo([(d * .17, 0, .76), (d * .55, 0, .79), (d * .94, 0, .81)], .095, 'azul'); esfera(d * 1.05, 0, .81, .11, 'pele2')
    sol_bola(3.55, .6, .6, .55)
    parte('este', 'este (nascente)', (2.2, 0, .03), 'Lado onde o Sol nasce: aponta o braço direito.')
    parte('oeste', 'oeste (poente)', (-2.2, 0, .03), 'Lado onde o Sol se põe: braço esquerdo.')
    parte('norte', 'norte', (0, 2.3, .03), 'Fica à tua frente.')
    parte('sul', 'sul', (0, -2.3, .03), 'Fica atrás de ti.')


# ---------- o Universo (revisões) ----------
@figura('astros-tipos', 'Seis astros: uma estrela, um planeta, um satélite natural, um planeta anão, um asteroide e um cometa.', fundo=NOITE, elev=0, lente=130, margem=.09, tam=(1040, 760))
def _():
    espaco(0, 60, 22, (0, 0, 0), 8, 6)
    E = Vector((-3.0, 0, 1.45)); luz = lambda x, z: ((E - Vector((x, 0, z))).normalized() + Vector((0, -.8, 0))).normalized()
    sol_bola(*E, .78)
    planeta('saturno', (.1, 0, 1.45), .6, luz(.1, 1.45))
    lua((3.0, 0, 1.45), .55, luz(3.0, 1.45), noite=.12)
    s = luz(-3.0, -1.35)
    def pl(c, n, p):
        b = mistura('#F0CFA6', '#C08A6C', max(0, min(1, .5 + 1.4 * ruido(c.x * 2.5, c.y * 2.5, c.z * 2.5, 3))))
        if (c - V3(-.2, -.95, -.15)).length < .48: b = rgb('#FFF4E4')
        return metade(b, n, s, .1)
    malha((-3.0, 0, -1.35), .43, pl, 6)
    def pedra(bm):
        bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1); lay = bm.loops.layers.color.new('Cor'); R = Matrix.Rotation(math.radians(22), 3, 'Y')
        CR = [(V3(*q), w) for q, w in (((-.45, -.85, .2), .42), ((.4, -.9, -.1), .34), ((.05, -.7, .7), .28))]
        for v in bm.verts:
            c = v.co.normalized(); k = 1 + .55 * ruido(c.x * 1.3 + 9, c.y * 1.3, c.z * 1.3, 3)
            for q, w in CR: k -= .16 * max(0, 1 - ((c - q).length / w) ** 2)
            v.co = R @ Vector((c.x * .82, c.y * .5, c.z * .47)) * k
        bm.normal_update(); K = {}
        for v in bm.verts:
            c = v.co.normalized(); escuro = any((V3(*(R.inverted() @ v.co)) - q).length < w * .75 for q, w in CR)
            K[v] = (*metade(rgb('#8E7D6C' if escuro else '#C4B29C'), v.normal, luz(0, -1.35), .14), 1)
        for fc in bm.faces:
            fc.smooth = False
            for lp in fc.loops: lp[lay] = K[lp.vert]
    sem_sombra(_obj_(_bm_(pedra), brilho('asteroide'), (0, 0, -1.35)))
    C0 = Vector((2.4, 0, -.95)); d = (C0 - E).normalized(); n = Vector((-d.z, 0, d.x))
    for desvio, l, w, op, cor in ((0, 2.0, .34, .2, '#8FD8FF'), (.03, 1.7, .2, .32, '#BDE9FF'), (.3, 1.55, .17, .22, '#FFE7B8')):
        v = (d + n * desvio).normalized()
        def f(bm, v=v, l=l, w=w):
            m = Vector((-v.z, 0, v.x)); V = [[bm.verts.new(C0 + v * (l * t) + m * (math.cos(a) * (.1 + w * t) * (1 - t ** 4 * .7)) + Vector((0, math.sin(a) * (.1 + w * t) * (1 - t ** 4 * .7), 0))) for a in (2 * math.pi * i / 32 for i in range(32))] for t in (j / 16 for j in range(17))]
            for j in range(16):
                for i in range(32): bm.faces.new((V[j][i], V[j][(i + 1) % 32], V[j + 1][(i + 1) % 32], V[j + 1][i]))
        sem_sombra(_obj_(_bm_(f), brilho('cauda', cor, op, 0), (0, 0, 0)))
    sem_sombra(rocha(*C0, .2, '#EAF8FF', 2, (1, 1, .9), emis=.6))
    sem_sombra(esfera(*C0, .32, brilho('coma', '#CDEFFF', .3, 0)))
    parte('estrela', 'estrela', (-3.0, -.9, 1.45), 'Tem luz própria: é uma bola de gás muito quente.')
    parte('planeta', 'planeta', (.1, -.65, 1.45), 'Gira à volta de uma estrela e não tem luz própria.')
    parte('satelite', 'satélite natural', (3.0, -.6, 1.45), 'Gira à volta de um planeta, como a Lua.')
    parte('anao', 'planeta anão', (-3.0, -.5, -1.35), 'Quase redondo, mas partilha a órbita com outros astros.')
    parte('asteroide', 'asteroide', (0, -.9, -1.35), 'Rocha de forma irregular que gira à volta do Sol.')
    parte('cometa', 'cometa', (C0.x, -.4, C0.z), 'Gelo e poeiras; a cauda aponta para longe da estrela.')


@figura('modelos-universo', 'Duas maquetas: numa a Terra está no centro, na outra o Sol está no centro.', fundo='#E4DBFF', elev=30, lente=90, margem=.085, tam=(1040, 660))
def _():
    def terra_bola(x, y, z, r): sem_sombra(terra((x, y, z), r, V3(-.4, -.8, .4), Matrix.Rotation(math.radians(-70), 3, 'Z'), noite=.35, sub=5))
    def bola(x, y, z, r, cor): caixa(x, y, .5, .03, .03, z - .5, 'cinzae', r=.005); esfera(x, y, z, r, cor, rug=.5)
    def sol_m(x, y, z, r): caixa(x, y, .5, .04, .04, z - .5, 'cinzae', r=.005); sol((x, y, z), r, sub=4)
    Z = .92
    for X, raios_o in ((-2.05, (.48, .78, 1.08, 1.38, 1.68)), (2.05, (.62, .94, 1.3, 1.66))):
        cilindro(X, 0, -.95, 1.15, .18, 'madeira', bis=.05); cilindro(X, 0, -.79, .34, 1.17, 'madeira'); cilindro(X, 0, .36, 1.86, .14, '#2E3F78', bis=.04, n=128)
        for r in raios_o: toro(X, 0, .52, r, .012, '#BFD0FF')
    em = lambda X, r, g: (X + r * math.cos(math.radians(g)), r * math.sin(math.radians(g)))
    terra_bola(-2.05, 0, Z, .38)
    bola(*em(-2.05, .48, 215), Z - .15, .14, '#D5D9E2'); bola(*em(-2.05, .78, 130), Z - .12, .11, '#A9A39B'); bola(*em(-2.05, 1.08, 320), Z - .1, .15, '#F3B54E'); sol_m(*em(-2.05, 1.38, 40), Z, .28); bola(*em(-2.05, 1.68, 160), Z - .1, .14, '#E0613A')
    sol_m(2.05, 0, Z + .05, .42)
    bola(*em(2.05, .62, 40), Z - .18, .11, '#A9A39B'); bola(*em(2.05, .94, 150), Z - .14, .15, '#F3B54E'); x, y = em(2.05, 1.3, 300); caixa(x, y, .5, .03, .03, Z - .55, 'cinzae', r=.005); terra_bola(x, y, Z - .1, .23); bola(x + .33, y, Z - .08, .085, '#D5D9E2'); bola(*em(2.05, 1.66, 20), Z - .1, .14, '#E0613A')
    parte('geocentrico', 'modelo geocêntrico', (-2.05, -1.88, .42), 'A Terra no centro, imóvel: Ptolomeu defendia-o.')
    parte('heliocentrico', 'modelo heliocêntrico', (2.05, -1.88, .42), 'O Sol no centro: Copérnico propô-lo em 1543.')
    parte('terra-centro', 'Terra no centro', (-2.05, -.36, Z), 'Aqui o Sol e os planetas andam à volta da Terra.')
    parte('sol-centro', 'Sol no centro', (2.05, -.46, Z + .05), 'Aqui a Terra é um planeta que anda à volta do Sol.')


@figura('estrelas-cores', 'Três estrelas de cores diferentes. A cor depende da temperatura à superfície; o tamanho não se tira da cor.', fundo=NOITE, elev=0, lente=120, margem=.05, tam=(1040, 620))
def _():
    espaco(0, 60, 23, (0, 0, 0), 9, 5)
    for x, r, c0, c1, halo, k in ((-3.0, 1.0, '#E8401F', '#B81E12', '#FF5A36', (1.1, 1.22)), (0, .72, '#FFE14A', '#FFB81C', '#FFD23A', (1.14, 1.34)), (3.0, .9, '#D6ECFF', '#62A8FF', '#5FA8FF', (1.14, 1.34, 1.58))):
        def f(c, n, p, c0=c0, c1=c1): return mistura(c0, c1, max(0, min(1, .45 + 1.1 * ruido(c.x * 3.2, c.y * 3.2, c.z * 3.2, 3))))
        malha((x, 0, 0), r, f, 5, brilho('estrela-cor', redondo=.2))
        for i, q in enumerate(k): sem_sombra(esfera(x, 0, 0, r * q, brilho('halo', halo, .2 / (i + 1), 0)))
    parte('vermelha', 'estrela vermelha', (-3.0, -1.3, 0), 'A mais fria: cerca de 3000 °C à superfície.')
    parte('amarela', 'estrela amarela', (0, -1.0, 0), 'Como o Sol: cerca de 5500 °C à superfície.')
    parte('azul', 'estrela azul', (3.0, -1.5, 0), 'A mais quente: mais de 20 000 °C à superfície.')
