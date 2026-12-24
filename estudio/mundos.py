# Os dois mundos do ecrã inicial: a ilha do 3.º ano e os oito planetas do 7.º → media/mundos/<ano>.bin
#   python -I estudio/mundos.py [--rascunho] 3|7        (FONTES, TERRA, SAIDA: ver LEIA-ME.md)
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import brinquedos as BR
for f, i, v in ((BR.esfera, -1, 22), (BR.cilindro, -1, 32), (BR.cone, -1, 28), (BR.torno, -4, 32)):  # peças mais leves: isto corre no telemóvel
    d = list(f.__defaults__); d[i] = v; f.__defaults__ = tuple(d)
from pecas import *
from pecas import _obj_, _bm_
from exporta import no, junta, esconde, coze, grava
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TAU = 2 * math.pi

def luzes(sol, forca, ang, ceu, fceu, extra=()):
    bpy.ops.wm.read_factory_settings(use_empty=True); BR._m.clear(); BR._f.clear(); BR._pai[:] = [None]; s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'
    if os.environ.get('FIOS'): s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ['FIOS'])
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 5; c.diffuse_bounces = 3; c.caustics_reflective = c.caustics_refractive = False; s.view_settings.view_transform = 'Khronos PBR Neutral'; s.view_settings.look = 'None'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; b = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value = (*rgb(ceu), 1); b.inputs[1].default_value = fceu
    for d, e, a, cor in ((sol, forca, ang, '#FFF0DA'), *extra):
        l = bpy.data.lights.new('l', 'SUN'); l.energy = e; l.angle = math.radians(a); l.color = rgb(cor); o = bpy.data.objects.new('l', l); s.collection.objects.link(o); o.rotation_euler = Vector(d).to_track_quat('Z', 'Y').to_euler()

def dens(o, d):
    for x in [o, *o.children_recursive]: x['dens'] = d
    return o

def polar(R, n, aneis, cor, rug=.75, d=.1, x=0, y=0, **k):
    """Malha redonda: aneis(θ, R(θ)) dá a lista [(raio, z)] de dentro para fora; cor(x, y, z) dá a cor."""
    def f(bm):
        lay = bm.loops.layers.float_color.new('Cor'); V = []
        for i in range(n):
            t = TAU * i / n; V.append([bm.verts.new((r * math.cos(t), r * math.sin(t), z)) for r, z in aneis(t, R(t))])
        for i in range(n):
            A, B = V[i], V[(i + 1) % n]
            for j in range(len(A) - 1): bm.faces.new((A[j], A[j + 1], B[j + 1], B[j]))
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.002); K = {v: (*rgb(cor(v.co.x, v.co.y, v.co.z)), 1) for v in bm.verts}
        for fc in bm.faces:
            for lp in fc.loops: lp[lay] = K[lp.vert]
    o = _obj_(_bm_(f), mat('branco', vc=True, sss=0, rug=rug, coat=0, **k), (x, y, 0)); o['dens'] = d; return o

def perto(p, L):
    """Distância de p a uma linha quebrada L e posição (0 a 1) ao longo dela."""
    b = (9e9, 0); tot = 0; C = [0]
    for a, c in zip(L, L[1:]): tot += math.dist(a[:2], c[:2]); C.append(tot)
    for i, (a, c) in enumerate(zip(L, L[1:])):
        dx, dy = c[0] - a[0], c[1] - a[1]; q = dx * dx + dy * dy or 1; t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / q)); e = math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t)
        if e < b[0]: b = (e, (C[i] + (C[i + 1] - C[i]) * t) / tot)
    return b
sua = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a))))

# ————————————————————————————— 3.º ano: a ilha do Pip —————————————————————————————
Z = .42  # altura da relva
raio_r = lambda t: 1 / math.hypot(math.cos(t) / 3.92, math.sin(t) / 3.42) * (1 + .035 * math.sin(3 * t + 1.1) + .03 * math.sin(5 * t + .4) + .012 * math.sin(9 * t))
raio_a = lambda t: raio_r(t) + .5 + .14 * math.sin(2 * t - .9) + .1 * math.sin(4 * t + 2.2) + .28 * max(0, math.cos(t + 1.45)) ** 3
RIO = [(-1.95, .3), (-2.35, -.02), (-2.9, -.12), (-3.4, -.4), (-3.85, -.52), (-4.5, -.55)]
RIO_L = [tuple(v)[:2] for v in catmull([(*p, 0) for p in RIO], 6)]
PRACA, ESTRADA = (.1, -.35), (1.42, 1.1)
ondas = lambda x, y: .05 * ruido(x * .55, y * .55, 3) + .03 * math.sin(x * 1.3 + 1) * math.cos(y * 1.1)
def relva_z(x, y):
    e = math.hypot((x - PRACA[0]) / 1.75, (y - PRACA[1]) / 1.45); plano = sua(.95, 1.35, e); z = Z + ondas(x, y) * plano
    for a, b, r in ((2.05, 1.75, 1.2), (-2.3, -1.6, 1.15), (2.6, -1.25, .75)): k = sua(r, r + .45, math.hypot(x - a, y - b)); z = Z + .02 + (z - Z - .02) * k
    d = perto((x, y), RIO_L)[0]; return z - .16 * (1 - sua(.12, .36, d))

def bloco(x, y, z, s, cor, t=None, rot=0, ct='branco'):
    with grupo(x, y, z, (0, 0, rot)) as g:
        caixa(0, 0, 0, s, s, s, cor, r=s * .11); m = BR.mistura(cor, 'preto', .14)
        if t: caixa(0, -s / 2 - .001, s * .13, s * .74, .014, s * .74, m, r=.006); texto(t, s * .78, ct, 0, -s / 2 - .02, s * .245, prof=.05, r=.008)
    return g

def torre():
    s = .66
    for i, (t, c) in enumerate((('1', 'coral'), ('2', 'amarelo'), ('3', 'verde'))): bloco((i - 1) * s * 1.02, 0, 0, s, c, t, rot=(-3, 2, -2)[i])
    bloco(-.35, .02, s, s, 'azul', '4', 3); bloco(.35, .03, s, s, 'rosa', '5', -4); bloco(0, .03, s * 2, s * 1.02, 'violeta', None, 2)
    with grupo(0, .03, s * 2 + .03, esc=.47): relogio(0, -.62, 0, 1, 10, 10, 'amarelo', campainhas=False)
    with grupo(0, .03, s * 3.02): cone(0, 0, 0, .52, .62, 'turq', bis=.05); cilindro(0, 0, .55, .02, .42, 'branco', bis=.005, n=10); forma([(0, 0), (.3, .1), (0, .2)], .025, 'coral', r=.006, x=.02, y=0, z=.76, rot=(90, 0, 0))
    # régua, dado e sólidos
    with grupo(1.28, -.28, 0, (0, 0, -22)):
        caixa(0, 0, 0, .95, .09, .24, 'amareloc', r=.025); [caixa(-.4 + i * .1, -.047, .24 - (.13 if i % 4 == 0 else .08), .018, .012, .13 if i % 4 == 0 else .08, 'tinta', r=.003) for i in range(9)]
    dado(-1.2, -.42, 0, .38, rot=(0, 0, 24)); esfera(.95, -.72, .17, .17, 'coral'); cone(.55, -.78, 0, .17, .34, 'azul')

def casa_livro():
    caixa(0, 0, 0, 1.3, 1.05, .74, 'creme', r=.05); a = 36; L = 1.02; h = 1.36
    with grupo(0, .5, .72, (90, 0, 0)): forma([(-.6, 0), (.6, 0), (0, .5)], 1.0, 'creme', r=.02)
    for d in (1, -1):
        with grupo(0, 0, h, (0, d * a, 0)): caixa(d * L / 2, 0, -.02, L, 1.42, .06, 'coral', r=.025); caixa(d * (L / 2 - .03), 0, -.21, L - .1, 1.32, .19, 'branco', r=.012); [caixa(d * (L / 2 - .03), -.665, -.19 + i * .036, L - .12, .012, .01, '#CDBFA6', r=.002) for i in range(5)]; caixa(d * L / 2, 0, .035, L - .22, 1.2, .012, '#E8443F', r=.004); texto('Aa' if d < 0 else 'ç', .5, 'amareloc', d * L / 2, -.17, .045, rot=(0, 0, 0), prof=.05, r=.012)
    tubo([(0, -.7, h + .02), (0, .7, h + .02)], .055, '#D8413F', suave=False)
    with grupo(-.22, -.53, 0): caixa(0, 0, 0, .34, .07, .4, 'azul', r=.03); cilindro(0, .035, .38, .17, .07, 'azul', rot=(90, 0, 0), bis=.02, n=24); esfera(.1, -.05, .26, .028, 'amarelo')
    with grupo(.32, -.53, .36): caixa(0, 0, -.13, .34, .06, .32, 'branco', r=.03); caixa(0, -.02, -.1, .27, .05, .26, 'azulc', r=.02); caixa(0, -.045, -.1, .025, .02, .26, 'branco', r=.005); caixa(0, -.045, .015, .27, .02, .025, 'branco', r=.005)
    cilindro(0, -.52, 1.0, .125, .05, 'amareloc', rot=(90, 0, 0), bis=.02, n=24); lapis(.42, .22, 1.95, .55, 'amarelo', rot=(180, 0, 0), r=.115)
    for t, c, x, y, r in (('A', 'coral', .95, -.72, 6), ('B', 'azul', 1.34, -.78, -4), ('C', 'verde', 1.7, -.66, -12)): texto(t, .56, c, x, y, 0, rot=(90, 0, r), prof=.15, r=.03)
    for i, (c, r) in enumerate((('violeta', 8), ('amarelo', -10), ('turq', 4))): livro(.98, .1, i * .13, .5, c, rot=(0, 0, r), aberto=False)

def cabine(x, y, z, s=1, rot=0):
    with grupo(x, y, z, (0, 0, rot), s):
        V = '#E3303A'; caixa(0, 0, 0, .66, .66, .07, '#8E1B22', r=.02); caixa(0, 0, .07, .56, .56, 1.12, V, r=.03); caixa(0, 0, 1.17, .66, .66, .1, V, r=.03); torno([(.3, 0), (.27, .09), (.15, .16), (0, .18)], z=1.26, cor=V)
        for r in (0, 90, -90):
            with grupo(0, 0, 0, (0, 0, r)):
                caixa(0, -.281, .2, .42, .012, .82, '#BFE9FF', r=.004); [caixa(x_, -.29, .2, .022, .02, .82, V, r=.004) for x_ in (-.07, .07)]; [caixa(0, -.29, .2 + i * .164, .42, .02, .022, V, r=.004) for i in range(6)]; caixa(0, -.335, 1.185, .5, .02, .07, 'branco', r=.006)

def autocarro():
    V = '#E3303A'; caixa(0, 0, .1, .92, .36, .62, V, r=.05); caixa(0, 0, .39, .925, .366, .022, 'creme', r=.004)
    for z, h in ((.24, .12), (.5, .12)):
        for d in (1, -1): [caixa(-.33 + i * .165, d * .18, z, .13, .012, h, '#CFF0FF', r=.012) for i in range(5)]
        caixa(.46, 0, z, .012, .28, h + .01, '#CFF0FF', r=.012); caixa(-.46, 0, z, .012, .28, h, '#CFF0FF', r=.012)
    for a in (-.27, .28):
        for d in (1, -1): cilindro(a, d * .19 + .03, .1, .1, .06, 'preto', rot=(90, 0, 0), bis=.02, n=20); cilindro(a, d * .19 + (.036 if d > 0 else .03 - .066 + .06), .1, .045, .066, 'cinza', rot=(90, 0, 0), bis=.01, n=14)
    for d in (1, -1): esfera(.465, d * .12, .17, .03, 'amareloc', emis=.6)

CX, CY, RM, HM = -1.95, 1.72, 1.66, 2.75  # montanha
raio_m = lambda t: RM * (1 + .09 * math.sin(3 * t + .5) + .05 * math.sin(5 * t + 2))
def alt_m(t, q):
    r = raio_m(t); c = .5 + .5 * math.sin(6 * t + 1.2 + 2.5 * q); z = HM * ((1 - q) ** 1.35 * .82 + .18 * (1 - q * q)) * (1 - .16 * c * math.sin(math.pi * q)) if q < 1 else 0
    z += .1 * ruido(CX + r * q * math.cos(t) * 1.6, r * q * math.sin(t) * 1.6, 7) * math.sin(math.pi * q); d = abs(math.remainder(t + math.pi * .5 + .04, TAU)) * r * q  # sulco da cascata
    if .2 < q: z -= .15 * (1 - sua(.1, .25, d)) * sua(.2, .32, q)
    return max(z, -.02) + Z - .06
def montanha():
    def cor(x, y, z):
        q = (z - Z) / HM + .06 * ruido(x * 2.2, y * 2.2, 1); g = ruido(x * 3, y * 3, 5) * .5 + .5
        if q > .66: return mistura('#FFFFFF', '#E3F0FF', g * .6)
        if q > .3: return mistura('#A9958B', '#8B7A72', g)
        return mistura(mistura('#66BC52', '#4FA94A', g), '#A9958B', sua(.24, .3, q))
    polar(raio_m, 132, lambda t, r: [(r * j / 26, alt_m(t, j / 26)) for j in range(27)], cor, d=.105, x=CX, y=CY); return CX, CY, RM, HM

def pinheiro(x, y, h, z, c='#2F9E5B'):
    with grupo(x, y, z, esc=h):
        cilindro(0, 0, -.05, .06, .3, 'madeirae', n=10)
        for i, (r, a) in enumerate(((.33, .44), (.26, .4), (.18, .36))): o = cone(0, 0, .18 + i * .24, r, a, mistura(c, '#B9F07A', i * .13), bis=.04, n=14, rug=.7, coat=.05); o['tri'] = 90
def folhosa(x, y, h, z, c='#4DB64B', c2='#79D05E'):
    with grupo(x, y, z, esc=h):
        cilindro(0, 0, -.05, .07, .5, 'madeirae', r2=.05, n=10)
        for a, b, d, r in ((0, 0, .74, .32), (.2, .04, .6, .21), (-.2, -.05, .63, .22), (.02, -.16, .58, .2)): o = esfera(a, b, d, r, c2 if a > .1 else c, n=16, rug=.7, coat=.05); o['tri'] = 260
def flor(x, y, z, c, h=1):
    with grupo(x, y, z, esc=h):
        o = tubo([(0, 0, -.03), (.01, 0, .14)], .012, 'verdee', suave=False); o['tri'] = 30
        for i in range(5): a = TAU * i / 5; o = esfera(.045 * math.cos(a), .045 * math.sin(a), .15, .036, c, esc=(1, 1, .6), n=8); o['tri'] = 40
        o = esfera(0, 0, .165, .03, 'amarelo', n=8); o['tri'] = 40

def ilha():
    luzes((-.55, -.62, 1.0), 3.0, 9, '#CFEAFF', .9, (((.7, -.5, .6), .5, 40, '#FFFFFF'),))
    # mar (só para a luz que salta para a ilha), areia e relva
    m = _obj_(_bm_(lambda bm: bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=30)), mat('#2BB7CB', rug=.3, coat=0, sss=0), (0, 0, -.02)); m['fundo'] = 1
    polar(raio_a, 170, lambda t, r: [(raio_r(t) - .5, .17), (raio_r(t) - .1, .17), ((raio_r(t) + r) / 2 - .05, .15), (r - .26, .1), (r - .1, .045), (r, -.02), (r + .16, -.12), (r + .4, -.3)], lambda x, y, z: mistura('#FFE3A8', '#F7D08A', .5 + .5 * ruido(x * 2, y * 2, 2)) if z > .03 else '#E9C98B', d=.15)
    def anel(t, r):
        e = .1; P = [(r * f, relva_z(r * f * math.cos(t), r * f * math.sin(t))) for f in (0, .06, .13, .2, .27, .34, .41, .48, .55, .62, .69, .76, .83, .89, .94)]; x, y = (r - e) * math.cos(t), (r - e) * math.sin(t); z = relva_z(x, y); return P + [(r - e, z), (r - e * .45, z - .02), (r - e * .1, z - .06), (r, z - .12), (r + .02, .1)]
    def crel(x, y, z):
        g = .5 + .5 * ruido(x * .9, y * .9, 4); b = mistura('#7CCB5E', '#5FB750', g); d = perto((x, y), RIO_L)[0]; b = mistura('#E9CF96', b, sua(.2, .3, d)); return b if z > .3 or d < .4 else mistura('#4FA644', b, .3)
    polar(raio_r, 170, anel, crel, d=.115); cx, cy, R0, H = montanha()
    # estrada à volta da praça, praça e caminhos
    px, py = PRACA; ex, ey = ESTRADA; n = 72
    def faixa(L, l, z, cor, a=.035, fechada=True, d=.12):
        Q = [Vector((*p, 0)) for p in L]; N = len(Q); A, B = [], []
        for i in range(N): t = (Q[(i + 1) % N if fechada else min(i + 1, N - 1)] - Q[(i - 1) if fechada else max(i - 1, 0)]).normalized(); k = Vector((-t.y, t.x, 0)) * l / 2; A.append(Q[i] + k); B.append(Q[i] - k)
        def f(bm):
            V = [[bm.verts.new((p.x, p.y, max(z, relva_z(p.x, p.y) + .012) - q)) for p, q in ((a_, a), (a_.lerp(b_, .06), 0), (b_.lerp(a_, .06), 0), (b_, a))] for a_, b_ in zip(A, B)]
            for i in range(N if fechada else N - 1):
                for j in range(3): bm.faces.new((V[i][j], V[(i + 1) % N][j], V[(i + 1) % N][j + 1], V[i][j + 1]))
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        o = _obj_(_bm_(f), mat(cor, rug=.8, coat=0, sss=0), (0, 0, 0)); o['dens'] = d; return o
    EL = [(px + ex * math.cos(TAU * i / n), py + ey * math.sin(TAU * i / n)) for i in range(n)]; faixa(EL, .52, Z + .03, '#8A97AD'); 
    for i in range(0, n, 4): a = TAU * (i + .5) / n; faixa([(px + ex * math.cos(a + k), py + ey * math.sin(a + k)) for k in (-.045, 0, .045)], .035, Z + .042, 'branco', a=.012, fechada=False)
    o = polar(lambda t: .72, 60, lambda t, r: [(r * f, Z + .05) for f in (0, .3, .6, .86)] + [(r * .97, Z + .04), (r, Z + .0)], lambda x, y, z: '#F8E3B6' if math.hypot(x, y) < .56 else '#EFC98B', x=px, y=py)
    for L in ([(1.05, .5), (1.4, .8), (1.75, 1.0)], [(-1.1, -.95), (-1.55, -1.25), (-2.1, -1.95)], [(1.25, -.9), (1.75, -1.15), (2.3, -1.6)], [(.15, -1.4), (.22, -2.1), (.32, -2.95), (.32, -3.3)], [(-.95, .35), (-1.15, .62), (-1.3, .9)]): faixa(catmull([(*p, 0) for p in L], 6) and [tuple(v)[:2] for v in catmull([(*p, 0) for p in L], 6)], .3, Z + .012, '#F3D79E', fechada=False)
    with grupo(2.05, 1.62, Z, (0, 0, -9), .9): torre()
    with grupo(-2.3, -1.62, Z, (0, 0, 10)): casa_livro()
    cabine(2.78, -1.12, Z, 1.0, 14)
    for i, (x_, y_, c) in enumerate(((0, 0, 'coral'), (0, 1, 'amarelo'), (-.5, 2, 'verdec'), (.5, 2, 'azulc'), (0, 3, 'rosac'), (-.5, 4, 'laranja'), (.5, 4, 'violetac'), (0, 5, 'turqc'))):  # jogo da macaca
        a_, b_ = .98 + x_ * .25, -2.86 + y_ * .235; caixa(a_, b_, relva_z(a_, b_) - .01, .22, .21, .035, c, r=.012); texto(str(i + 1), .19, 'tinta', a_, b_ - .06, relva_z(a_, b_) + .02, rot=(0, 0, 0), prof=.02, r=.003)
    with grupo(1.95, -1.95, Z, (0, 0, -8)):  # bandeirinhas
        for x_ in (-.62, .62): cilindro(x_, 0, -.05, .025, .82, 'branco', n=10, bis=.01); esfera(x_, 0, .79, .045, 'amarelo', n=10)
        tubo([(-.62, 0, .74), (0, 0, .56), (.62, 0, .74)], .01, 'branco')
        for i in range(6): t = (i + .5) / 6; x_ = -.62 + 1.24 * t; z_ = .74 - .18 * (1 - (2 * t - 1) ** 2); forma([(-.075, 0), (.075, 0), (0, -.17)], .02, ('coral', 'branco', 'azul')[i % 3], r=.006, x=x_, y=0, z=z_, rot=(90, 0, 0))
    # vida à volta da montanha
    for x_, y_, h in ((-3.25, 1.0, .95), (-3.45, .55, .75), (-3.05, .55, .6), (-.62, 1.35, .85), (-.35, 1.85, 1.0), (-.95, .95, .62), (-.75, 2.35, .95), (.05, 2.35, .8), (.45, 2.75, .95), (-3.35, 1.75, .9), (.55, 1.55, .6)): pinheiro(x_, y_, h, relva_z(x_, y_), random.Random(x_ * 9).choice(('#2F9E5B', '#268B57', '#3DAA57')))
    for x_, y_, h in ((3.35, .55, .9), (3.45, 1.35, 1.0), (-3.2, -2.05, .7), (-3.35, -1.35, .85), (1.72, -2.35, .62), (3.3, -.15, .65), (1.0, 2.55, .8), (3.05, 2.05, .8), (-3.45, -.95, .55)): folhosa(x_, y_, h, relva_z(x_, y_))
    with grupo(-1.12, .98, relva_z(-1.12, .98), (0, 0, 12), .5): av_raposa()
    with grupo(-2.85, .42, relva_z(-2.85, .42), (0, 0, -16), .42): av_coelho()
    rnd = random.Random(4)
    for _ in range(60):
        t, q = rnd.random() * TAU, rnd.random() ** .5; r = raio_r(t) * .93 * q; x_, y_ = r * math.cos(t), r * math.sin(t)
        if abs(math.hypot((x_ - px) / 1.8, (y_ - py) / 1.5)) < 1.08 or math.hypot(x_ - cx, y_ - cy) < R0 or perto((x_, y_), RIO_L)[0] < .3 or any(math.hypot(x_ - a, y_ - b) < c for a, b, c in ((2.05, 1.72, 1.1), (-2.3, -1.62, 1.1), (2.75, -1.15, .5))): continue
        flor(x_, y_, relva_z(x_, y_), rnd.choice(('coral', 'branco', 'rosac', 'violetac', 'amareloc')), .9 + rnd.random() * .5)
    for x_, y_, s, c in ((-3.62, -.15, .13, 'cinza'), (-3.3, -.72, .1, '#C3CCD8'), (-2.55, .2, .12, 'cinza'), (-1.62, .1, .1, '#C3CCD8'), (3.9, -1.35, .14, 'cinza'), (-1.2, 3.55, .16, 'cinza'), (4.25, .9, .12, '#C3CCD8')): o = rocha(x_, y_, (relva_z(x_, y_) if math.hypot(x_ / 3.9, y_ / 3.4) < .95 else .15) + s * .3, s * 1.5, c, sem=int(x_ * 7) + 40); o['tri'] = 160
    # ponte sobre o rio
    with grupo(-3.0, -.16, Z + .02, (0, 0, 12)):
        for i in range(7): t = i / 6 * 2 - 1; caixa(0, t * .36, .1 * (1 - t * t), .4, .1, .035, '#C98B52' if i % 2 else '#B97A43', r=.01)
        for d in (1, -1): tubo([(d * .19, -.4, .12), (d * .19, 0, .25), (d * .19, .4, .12)], .022, '#8A5A32'); [cilindro(d * .19, t * .38, 0, .022, .16, '#8A5A32', n=8, bis=.004) for t in (-1, 1)]
    # praia: cais, palmeiras, chapéu de sol, balde, estrela-do-mar
    with grupo(.34, -3.35, 0, (0, 0, -3)):
        for i in range(11): caixa(0, -i * .15, .19, .56, .125, .05, '#D29A5F' if i % 2 else '#C48A4E', r=.012)
        for y_ in (-.15, -.8, -1.45): [cilindro(d * .27, y_, -.4, .045, .78, '#8A5A32', n=10, bis=.01) for d in (1, -1)]
    for x_, y_, h, r in ((4.12, -.35, 1.15, 200), (4.0, .3, .9, 20), (-4.12, -1.15, 1.0, 40), (1.75, -3.1, 1.05, 90)):
        with grupo(x_, y_, .12, (0, 6 if x_ > 0 else -6, r), h):
            o = tubo([(0, 0, 0), (.1, 0, .45), (.04, 0, .98)], .06, '#B9814C', raios=[1.25, .75]); o['tri'] = 160
            for i in range(7):
                with grupo(.04, 0, .98, (0, 0, i * 360 / 7)): o = tubo([(0, 0, 0), (.22, 0, .13), (.45, 0, .02), (.56, 0, -.16)], .07, '#3FAE55' if i % 2 else '#5CC463', raios=[.6, 1.1, .8, .1]); o.scale = (1, 1, .5); o['tri'] = 90
            [esfera(.04 + .07 * math.cos(a), .07 * math.sin(a), .93, .05, '#8A5A32', n=10) for a in (0, 2.1, 4.2)]
    with grupo(-2.05, -3.3, .13, (6, -10, 0), .86):
        cilindro(0, 0, -.05, .022, .95, 'branco', n=10, bis=.004)
        for i in range(8): torno([(.52, .0), (.4, .13), (.2, .22), (0, .25)], z=.72, cor='coral' if i % 2 else 'branco', ang=45, rot=(0, 0, i * 45), n=40)
    caixa(-1.42, -3.5, .13, .34, .6, .025, 'azul', r=.01, rot=(6, 0, 24)); caixa(-1.42, -3.5, .136, .12, .6, .025, 'branco', r=.01, rot=(6, 0, 24)); esfera(-.72, -3.52, .23, .12, 'amarelo'); toro(-.72, -3.52, .23, .115, .012, 'coral', rot=(70, 20, 0)); estrela(1.12, -3.35, .16, .13, 'laranja', rot=(4, 0, 20), a=.05)
    with grupo(-3.35, -2.35, .13, (0, 0, 18), .9): cilindro(0, 0, 0, .19, .17, '#F3CB82', r2=.16, n=20, rug=.9); cilindro(0, 0, .17, .11, .13, '#F3CB82', r2=.09, n=16, rug=.9); [cilindro(.19 * math.cos(a), .19 * math.sin(a), 0, .06, .2, '#F3CB82', r2=.05, n=10, rug=.9) for a in (.3, 1.9, 3.4, 5)]; cilindro(0, 0, .3, .008, .2, 'branco', n=6); forma([(0, 0), (.13, .045), (0, .09)], .015, 'coral', r=.004, x=0, y=0, z=.4, rot=(90, 0, 0))
    # nós que se mexem
    with no('pip', px, py + .02, Z + .05, (0, 0, 0), .82):
        with grupo() as g: pip(bra=(28, 150), bs='riso_grande')
        for c in list(g.children_recursive):
            if c.type == 'EMPTY' and abs(c.location.z - .72) < .001 and abs(c.location.x - (-.5)) < .001: c['no'] = 'braco'; c['movel'] = False
    with no('autocarro', px + ex, py, Z + .04, (0, 0, 90), .8, movel=True): autocarro()
    with no('barco', -3.35, -4.0, 0, (0, 0, 25), 1, movel=True):
        torno([(0, 0), (.24, .02), (.36, .14), (.42, .3), (.36, .3), (.3, .16), (0, .12)], cor='coral', esc=(1.35, .72, 1), z=-.06); cilindro(.02, 0, 0, .025, 1.35, 'madeira', n=10, bis=.005)
        forma([(0, 0), (.62, .02), (0, .92)], .04, 'branco', r=.015, x=.08, y=0, z=.36, rot=(90, 0, 0)); forma([(0, 0), (-.4, .04), (0, .66)], .04, 'amarelo', r=.015, x=-.03, y=0, z=.36, rot=(90, 0, 0)); forma([(0, 0), (.2, .06), (0, .12)], .02, 'azul', r=.005, x=.03, y=0, z=1.3, rot=(90, 0, 0))
    with no('baleia', 3.45, -4.1, -.05, (0, 0, 200), .85, movel=True):
        torno([(0, -.75), (.12, -.66), (.24, -.4), (.4, 0), (.43, .3), (.34, .55), (0, .68)], cor='#3D7BFF', rot=(0, 90, 0), z=.12); esfera(.22, 0, 0, .4, '#CFE3FF', esc=(1.05, .93, .82)); [esfera(.42, d * .33, .22, .05, 'preto', n=12) for d in (1, -1)]; [esfera(.44, d * .36, .245, .016, 'branco', n=8) for d in (1, -1)]
        tubo([(-.55, 0, .16), (-.85, 0, .3), (-.98, 0, .5)], .12, '#3D7BFF', raios=[1.1, .7, .4]); [esfera(-1.02, d * .17, .54, .17, '#3D7BFF', esc=(.75, 1.15, .35), rot=(d * -18, -30, d * 24)) for d in (1, -1)]; [esfera(.1, d * .45, .0, .16, '#2F66DD', esc=(.8, 1.2, .3), rot=(d * 25, 0, d * -30)) for d in (1, -1)]
    for i, (x_, y_, z_, s) in enumerate(((-3.6, 2.6, 3.1, .95), (3.7, 2.7, 3.5, .8), (.6, 3.4, 3.7, .62))):
        with no(f'nuvem{i + 1}', x_, y_, z_, (0, 0, 0), s, movel=True):
            for a, b, c, r in ((0, 0, 0, .34), (.36, .02, -.07, .25), (-.36, 0, -.06, .26), (.12, -.1, .1, .26), (-.14, .06, .12, .24), (.62, 0, -.14, .15), (-.62, 0, -.14, .16)): o = esfera(a, b, c, r, 'branco', rug=.9, coat=0, n=18); o['tri'] = 300
    # cascata e rio: a app desenha a água ao longo destes pontos (x, y para cima, z, largura)
    A = []
    for i in range(9):
        q = .27 + .73 * i / 8; w = -math.pi / 2 - .04; r = raio_m(w) * q; A.append((cx + r * math.cos(w), max(alt_m(w, q) + .045, Z - .03), -(cy + r * math.sin(w)), .15 + .2 * q))
    A[-1] = (A[-1][0], Z - .05, A[-1][2], .46)
    for i, (x_, y_) in enumerate(RIO_L[1:]): q = i / (len(RIO_L) - 2); A.append((x_, (Z - .055) * (1 - sua(.78, .93, q)) + .02 * sua(.78, .93, q) - .05 * sua(.93, 1, q), -y_, .44 - .1 * sua(0, .3, q) + .22 * sua(.7, 1, q)))
    costa = [round(raio_a(TAU * i / 96), 3) for i in range(96)]
    return dict(agua=[[round(v, 3) for v in a] for a in A], costa=costa, praca=[px, Z + .05, -py], estrada=[px, Z + .04, -py, ex, ey], sitios=dict(mat=[2.05, 3.55, -1.62], port=[-2.3, 2.55, 1.62], em=[-1.95, 3.45, -1.72], ing=[2.8, 2.35, 1.12]))

# ————————————————————————————— 7.º ano: os oito planetas —————————————————————————————
def bola_cor(cor, rel=lambda v: 0, r=1, sub=4, **k):
    """Planeta: cor(v) e relevo rel(v) em função da direção v (vetor unitário)."""
    def f(bm):
        bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1); lay = bm.loops.layers.float_color.new('Cor'); K = {}
        for v in bm.verts: n = v.co.normalized(); K[v] = (*rgb(cor(n)), 1); v.co = n * r * (1 + rel(n))
        for fc in bm.faces:
            for lp in fc.loops: lp[lay] = K[lp.vert]
    o = _obj_(_bm_(f), mat('branco', vc=True, sss=0, rug=.45, coat=.35, **k), (0, 0, 0)); o['tri'] = 99999; return o
@contextmanager
def pousa(lat, lon, r=1, s=1, giro=0):
    """Grupo pousado no planeta: z para fora. lon 0 = virado para a câmara; positivo = direita."""
    a, b = math.radians(lat), math.radians(lon); d = Vector((math.cos(a) * math.sin(b), -math.cos(a) * math.cos(b), math.sin(a))); q = Vector((0, 0, 1)).rotation_difference(d) @ __import__('mathutils').Quaternion((0, 0, 1), math.radians(giro))
    with grupo(*(d * r), esc=s) as g: g.rotation_mode = 'QUATERNION'; g.rotation_quaternion = q; yield g
manchas = lambda a, b, e=1.6, s=0, l=.08: (lambda v: mistura(a, b, sua(l - .06, l + .06, ruido(v.x * e, v.y * e, v.z * e + s))))
crateras = lambda L: (lambda v: sum((-.045 * (1 - sua(.55, 1, v.angle(Vector(c)) / r)) + .022 * max(0, 1 - abs(v.angle(Vector(c)) / r - 1) * 4)) for *c, r in L if v.angle(Vector(c)) < r * 1.3))

def p_mat():
    bola_cor(manchas('#4C86FF', '#6FA2FF', 1.3, 2), crateras([(-.6, -.75, .1, .22), (.55, -.8, -.25, .27), (-.15, -.9, -.5, .16)]))
    with grupo(0, 0, -.02, (20, -14, 0)):
        def f(bm):
            for z in (0, .05): pass
            V = [[bm.verts.new((r * math.cos(a), r * math.sin(a), z)) for r, z in ((1.36, -.025), (1.36, .025), (1.66, .025), (1.66, -.025))] for a in (TAU * i / 96 for i in range(96))]
            for i in range(96):
                for j in range(4): bm.faces.new((V[i][j], V[(i + 1) % 96][j], V[(i + 1) % 96][(j + 1) % 4], V[i][(j + 1) % 4]))
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        o = _obj_(_bm_(f), mat('#FFD75A', rug=.4), (0, 0, 0)); o['tri'] = 99999
        for i in range(48):
            a = TAU * i / 48; l = .15 if i % 4 == 0 else .085
            with grupo(0, 0, 0, (0, 0, math.degrees(a))): caixa(1.66 - l / 2, 0, .02, l, .018, .014, 'tinta', r=.003)
    with pousa(74, -20, giro=8): bloco(0, 0, -.03, .46, 'coral', None); cone(0, 0, .42, .27, .42, 'amarelo')
    with pousa(52, 48): esfera(0, 0, .2, .22, 'verde')
    with pousa(50, -58): texto('+', .95, 'branco', 0, 0, -.2, rot=(90, 0, 0), prof=.2, r=.03)
    with pousa(18, 8, 1.0, 1): texto('7', .8, 'branco', 0, -.28, -.05, rot=(0, 0, 0), prof=.18, r=.03)

def p_port():
    bola_cor(manchas('#FF6F63', '#FF8D7C', 1.4, 5), crateras([(.5, -.8, -.3, .24), (-.4, -.8, -.45, .2)]))
    with pousa(78, 0): 
        with grupo(0, .02, .1, (30, 0, 0)): livro(0, 0, 0, .84, 'azule', aberto=True); [caixa(d * .36, -.32 + i * .13, .15, .36 - .1 * (i == 0), .025, .012, '#B9AE9A', r=.003, rot=(0, d * 6, 0)) for d in (1, -1) for i in range(6)]
    with pousa(46, 62): cilindro(0, 0, -.03, .17, .26, 'tinta', r2=.12, bis=.04); tubo([(0, 0, .15), (.03, 0, .5), (.12, 0, .95)], .018, 'branco'); forma([(0, 0), (.13, .16), (.15, .42), (.05, .68), (-.07, .42), (-.09, .16)], .03, 'branco', r=.012, x=.04, y=0, z=.36, rot=(90, -8, 0), suave=True)
    for t, la, lo, c, g in (('ç', 20, -46, 'amareloc', 0), ('ã', 2, -2, 'branco', 0), ('é', 16, 44, 'amareloc', 0)):
        with pousa(la, lo): texto(t, .78, c, 0, -.22, -.05, rot=(0, 0, g), prof=.16, r=.02)

def p_cn():
    n = 26; perfil = [(math.cos(a), math.sin(a)) for a in (-math.pi / 2 + math.pi * i / n for i in range(n + 1))]; ini, L = -118, (('#7A4A2B', 1.0), ('#E8602C', .93), ('#FFA12B', .6), ('#FFE98A', .32))
    def crosta(bm):
        lay = bm.loops.layers.float_color.new('Cor'); an = [math.radians(ini + 90) + math.radians(270) * i / 54 for i in range(55)]; V = [[bm.verts.new((r * math.cos(a), r * math.sin(a), z)) for r, z in perfil] for a in an]
        for i in range(54):
            for j in range(n): bm.faces.new((V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]))
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.001); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        for fc in bm.faces:
            for lp in fc.loops: v = lp.vert.co.normalized(); lp[lay] = (*rgb(mistura('#2E9BE0', '#58C46A', sua(0, .1, ruido(v.x * 1.5 + 3, v.y * 1.5, v.z * 1.5)))) , 1)
    o = _obj_(_bm_(crosta), mat('branco', vc=True, sss=0, rug=.45, coat=.35), (0, 0, 0)); o['tri'] = 99999
    for d in (ini, ini + 90):  # as duas faces do corte
        with grupo(0, 0, 0, (0, 0, d)):
            for i, (c, r) in enumerate(L): forma([(0, -r)] + [(r * math.cos(a), r * math.sin(a)) for a in (-math.pi / 2 + math.pi * j / 30 for j in range(1, 30))] + [(0, r)], .02, mat(c, rug=.7, coat=.05, emis=.25 if i > 0 else 0), r=.004, x=0, y=(1 if d == ini else -1) * i * .006 + .01, z=0, rot=(90, 0, 0))
    esfera(0, 0, 0, .3, mat('#FFF0A0', emis=.5, rug=.6, coat=0), n=24)
    with pousa(82, -160, .98, 1.0):
        torno([(.62, -.06), (.44, .1), (.3, .3), (.19, .5), (.13, .52), (.09, .46), (0, .44)], cor=mat(grad=('#5FB750', '#8A5A44', '#6B4636'), rug=.8, coat=0)); [tubo([(.1 * math.cos(a), .1 * math.sin(a), .5), (.24 * math.cos(a), .24 * math.sin(a), .36), (.4 * math.cos(a + .2), .4 * math.sin(a + .2), .14)], .05, mat('lava', emis=.5), raios=[1, 1, .7]) for a in (-1.2, -2.4, .5)]; esfera(0, 0, .5, .1, mat('lava', emis=.6), esc=(1, 1, .5)); [esfera(x, 0, z, r, '#E9EDF7', rug=.9, coat=0) for x, z, r in ((.02, .78, .13), (.12, .98, .17), (-.05, 1.12, .14))]

def p_fq():
    bola_cor(manchas('#8A66F5', '#A284FA', 1.4, 9), crateras([(-.55, -.75, -.2, .23), (.35, -.85, -.35, .19), (.75, -.5, .3, .18)]))
    with pousa(80, 0):
        torno([(0, 0), (.42, 0), (.46, .05), (.41, .16), (.33, .34)], cor='#3ED598', suave=False, rug=.15, coat=.8); torno([(.335, .33), (.2, .66), (.15, .74), (.15, .96), (.2, 1.0), (.17, 1.02), (.12, .96), (.12, .74), (.17, .64), (.3, .33)], cor='#F4F6FF', suave=False, rug=.1, coat=1); [esfera(x, -.02, z, r, '#A8F5CF', rug=.1) for x, z, r in ((.03, 1.14, .09), (-.07, 1.32, .065), (.08, 1.46, .05))]; [esfera(x, y, .36, r, '#8FF0C4', rug=.1) for x, y, r in ((-.12, -.18, .055), (.1, -.2, .04), (.02, -.24, .03))]
    for i, (rx, ry, c) in enumerate(((68, 12, '#FFD75A'), (64, -48, '#5BE3D0'), (70, 66, '#FF8FB8'))):
        with grupo(0, 0, -.05, (90 - rx, ry, 0)): o = toro(0, 0, 0, 1.42, .017, c); o['tri'] = 900; a = (3.9, 5.4, 4.4)[i]; esfera(1.42 * math.cos(a), 1.42 * math.sin(a), 0, .1, c)

def p_geo():
    o = globo(0, 0, 0, 1.0, rot=(24, 0, -92), rel=.035, sub=5); o['tri'] = 9000
    with pousa(38, -6, 1.0, 1.0): torno([(0, 0), (.02, .02), (.1, .22), (.2, .42), (.235, .58), (.2, .73), (.11, .82), (0, .85)], cor='#FF3B4E', rug=.2, coat=1, rot=(8, 0, 0)); cilindro(0, -.19, .56, .1, .1, 'branco', rot=(98, 0, 0), bis=.02)
    for x, y, z, s in ((-.78, -.72, .52, .36), (.72, -.8, -.38, .3), (.5, -.55, .86, .26)): nuvem(x, y, z, s)

def p_hist():
    bola_cor(lambda v: mistura('#EDC06C', '#DDA750', .5 + .5 * math.sin(v.z * 16 + 3 * ruido(v.x * 2, v.y * 2, v.z * 2))), lambda v: .012 * math.sin(v.z * 16 + 3 * ruido(v.x * 2, v.y * 2, v.z * 2)))
    with pousa(84, 0, .97): templo(0, 0, 0, .44, nx=5, ny=4)
    with pousa(28, 50, .98): coluna(0, 0, 0, .5, .1); 
    with pousa(12, -42, .99): torno([(0, 0), (.09, 0), (.1, .03), (.2, .2), (.22, .34), (.12, .48), (.09, .52), (.09, .6), (.14, .64), (0, .64)], cor='tijolo'); [tubo([(d * .1, 0, .58), (d * .24, 0, .54), (d * .2, 0, .4)], .022, 'tijolo') for d in (1, -1)]; toro(0, 0, .3, .212, .018, 'tinta')

def p_ing():
    bola_cor(manchas('#FFB23E', '#FFC767', 1.4, 12), crateras([(.1, -.9, -.4, .22), (-.65, -.65, -.3, .18)]))
    with pousa(86, 0, .97, .92):
        caixa(0, 0, 0, .5, .5, .1, '#D9B780', r=.02); caixa(0, 0, .08, .4, .4, .92, '#F0D29A', r=.03); [caixa(x, -.2, .16, .045, .03, .78, '#D9B780', r=.01) for x in (-.15, -.05, .05, .15)]; caixa(0, 0, .98, .5, .5, .42, '#F0D29A', r=.03); caixa(0, 0, 1.38, .54, .54, .06, '#C9A46A', r=.015); cone(0, 0, 1.43, .3, .5, '#3F7F78', n=4, bis=.01).rotation_euler.z = math.pi / 4; cilindro(0, 0, 1.88, .015, .18, 'amarelo', n=8, bis=.003)
        for r in (0, 90):
            with grupo(0, 0, 1.19, (0, 0, r)): cilindro(0, -.25, 0, .175, .03, 'branco', rot=(90, 0, 0), bis=.008, n=36); toro(0, -.275, 0, .175, .016, 'tinta', rot=(90, 0, 0)); [caixa(dx, -.288, dz, l, .012, .022, 'tinta', r=.004, rot=(0, a, 0)) for dx, dz, l, a in ((-.035, .02, .09, 30), (.045, .03, .13, -30))]
    with pousa(36, -46, 1.0, .72, giro=30): autocarro()
    with pousa(34, 48, .98, .5, giro=-20): cabine(0, 0, 0, 1)

def p_fr():
    bola_cor(manchas('#F576B4', '#FA96C6', 1.4, 15), crateras([(-.3, -.85, -.4, .22), (.65, -.7, -.15, .2)]))
    with pousa(86, 0, .95, .5):
        for sx in (1, -1):
            for sy in (1, -1): tubo([(sx * .7, sy * .6, 0), (sx * .46, sy * .4, .6), (sx * .28, sy * .25, 1.1), (sx * .13, sy * .13, 1.9), (sx * .04, sy * .04, 2.9)], .085, '#8E9AD0', raios=[1.7, 1.3, 1, .8, .5])
        for z, w in ((.62, 1.1), (1.15, .74), (2.0, .36)): caixa(0, 0, z, w, w * .9, .1, '#A9B4E2', r=.02)
        for z0, w0, z1, w1 in ((1.25, .27, 1.98, .13),):
            for k in range(3): z = z0 + (z1 - z0) * k / 3; y = z0 + (z1 - z0) * (k + 1) / 3; a = w0 + (w1 - w0) * k / 3; b = w0 + (w1 - w0) * (k + 1) / 3; tubo([(-a, -a, z), (b, -b, y)], .024, '#A9B4E2', suave=False); tubo([(a, -a, z), (-b, -b, y)], .024, '#A9B4E2', suave=False)
        tubo([(.5 * math.cos(math.pi * i / 12), -.48, .06 + .5 * math.sin(math.pi * i / 12)) for i in range(13)], .045, '#A9B4E2', suave=False); cilindro(0, 0, 2.85, .025, .35, '#8E9AD0', n=8)
    with pousa(26, -40, 1.02, .5, giro=20):
        for i in range(7): t = (i - 3) / 3; a = t * 1.15; r = .3 * (1 - .62 * abs(t) ** 1.4); esfera(.62 * math.sin(a), -.62 * math.cos(a) + .4, r * .62, r, '#E0913A', esc=(.72, 1.05, .85), rot=(0, 0, math.degrees(a)), rug=.45)
    with grupo(.98, -.35, .78, esc=.52):
        for i in range(12): torno([(0, -.62), (.12, -.55), (.42, -.18), (.52, .16), (.4, .46), (.18, .6), (0, .63)], cor=('azul', 'branco', 'coral')[i % 3], ang=30, rot=(0, 0, i * 30), n=48)
        caixa(0, 0, -.98, .22, .22, .18, 'madeira', r=.03); [tubo([(d * .09, e * .09, -.8), (d * .16, e * .16, -.5)], .012, 'madeirae', suave=False) for d in (1, -1) for e in (1, -1)]

def foguetao():
    torno([(0, -.5), (.13, -.48), (.2, -.3), (.24, 0), (.2, .32), (.1, .56), (0, .66)], cor='branco'); torno([(.17, .4), (.1, .56), (.05, .64), (0, .67)], cor='coral', esc=1.03); cilindro(0, -.2, .1, .1, .06, 'azul', rot=(90, 0, 0), bis=.02); toro(0, -.235, .1, .1, .022, 'amarelo', rot=(90, 0, 0)); cilindro(0, 0, -.6, .1, .14, 'cinzae', r2=.12, bis=.02)
    for i in range(3):
        with grupo(0, 0, 0, (0, 0, 90 + i * 120)): forma([(.17, -.1), (.42, -.42), (.4, -.62), (.13, -.44)][::-1], .05, 'coral', r=.02, rot=(90, 0, 0), y=.025)

def planetas():
    luzes((-.55, -.9, .8), 3.7, 9, '#9FB0FF', .8, (((.9, .5, .3), 1.9, 10, '#B7A2FF'), ((.4, -.7, -.7), .55, 40, '#8FC4FF')))
    for i, (k, f) in enumerate((('mat', p_mat), ('port', p_port), ('cn', p_cn), ('fq', p_fq), ('geo', p_geo), ('hist', p_hist), ('ing', p_ing), ('fr', p_fr))):
        with no('p-' + k, (i % 4) * 5 - 7.5, 0, -(i // 4) * 5): f()
    with no('foguetao', 0, 0, 5): foguetao()
    return {}

MUNDOS = {'3': (ilha, .16), '7': (planetas, .15)}
VISTAS = [(a, e) for e in (24, 38, 58) for a in (0, -28, 28)]; LIVRES = dict(zip('37', (('pip', 'braco'), ('foguetao',))))
VISTAS7 = [(a, e) for e in (-6, 12, 32) for a in (0, -38, 38)]
if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]; r = '--rascunho' in sys.argv; sa = os.environ.get('SAIDA', '/tmp')
    for k in a or MUNDOS:
        f, d = MUNDOS[k]; ex = f(); s = bpy.context.scene
        if r: s.render.resolution_x, s.render.resolution_y = (900, 760) if k == '3' else (1100, 620); camara(*(((0, .15, .55), 24, 38, 0, 85) if k == '3' else ((0, 0, -2.4), 40, 9, 0, 72))); fotografa(os.path.join(sa, f'mundo{k}.webp'), s.render.resolution_x, s.render.resolution_y, 14)
        else: R = junta(d); esconde(R, VISTAS if k == '3' else VISTAS7, LIVRES[k]); coze(R, int(os.environ.get('AMOSTRAS', 256))); grava(R, os.path.join(RAIZ if '--ensaio' not in sys.argv else sa, 'media/mundos', k + '.bin'), ex)
