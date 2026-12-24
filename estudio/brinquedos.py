# Caixa de brinquedos: peças 3D arredondadas, em estilo de vinil, para as imagens do EscolaPlay.
# Corre com o Blender como módulo Python (bpy). z é sempre a BASE da peça, exceto nas esferas (centro).
import bpy, bmesh, math, os, random
from contextlib import contextmanager
from mathutils import Vector, Matrix, noise

FONTES = os.environ.get('FONTES', os.path.join(os.path.dirname(__file__), 'fontes'))
C = dict(  # paleta comum às imagens, aos laboratórios e aos vídeos
    azul='#3D7BFF', azulc='#8FB6FF', azule='#1E3A8A', coral='#FF5D5D', rosa='#F0569E', rosac='#FFB3D1', verde='#23B26D', verdec='#8EE0A8', verdee='#127A4A',
    laranja='#FF9F1C', amarelo='#FFCB3C', amareloc='#FFE58A', violeta='#8A5CF6', violetac='#C7B2FF', turq='#12B5B0', turqc='#8DE5E0', ocre='#C98A2B',
    creme='#FFF1D6', branco='#FFFFFF', gelo='#EAF6FF', cinza='#AEB9C9', cinzae='#5B6B82', preto='#1C2536', tinta='#17324D', madeira='#C98B52', madeirae='#8A5A32',
    relva='#7CCB5A', areia='#F6D99B', agua='#38BDE8', aguae='#1489C2', terra='#A66A3F', tijolo='#D9694A', pele1='#FFD2B0', pele2='#E0A071', pele3='#A9683F', lava='#FF5A1F')
_m, _pai = {}, [None]


def rgb(c):
    if not isinstance(c, str): return tuple(c)[:3]
    c = C.get(c, c).lstrip('#'); v = [int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in v)


def mistura(a, b, t):
    a, b = rgb(a), rgb(b); return tuple(a[i] * (1 - t) + b[i] * t for i in range(3))


def mat(cor='branco', rug=.42, metal=0, coat=.35, sss=.05, transm=0, ior=1.4, emis=0, grad=None, vc=False, grao=0, alfa=1):
    k = (str(cor), rug, metal, coat, sss, transm, ior, emis, str(grad), vc, grao, alfa)
    if k in _m: return _m[k]
    m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; I = b.inputs
    I['Base Color'].default_value = (*rgb(cor), 1); I['Roughness'].default_value = rug; I['Metallic'].default_value = metal
    I['Coat Weight'].default_value = coat; I['Coat Roughness'].default_value = .18; I['IOR'].default_value = ior
    I['Transmission Weight'].default_value = transm; I['Alpha'].default_value = alfa
    if sss and not transm and not metal:
        I['Subsurface Weight'].default_value = sss; I['Subsurface Radius'].default_value = (.25, .15, .1); I['Subsurface Scale'].default_value = .3
    if emis: I['Emission Color'].default_value = (*rgb(cor), 1); I['Emission Strength'].default_value = emis
    if alfa < 1:  # vidro e água: quase invisíveis de frente, mais nítidos nas bordas
        lw = nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .35; pw = nt.nodes.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 2.2; ml = nt.nodes.new('ShaderNodeMath'); ml.operation = 'MULTIPLY_ADD'; ml.inputs[1].default_value = min(.8, .95 - alfa); ml.inputs[2].default_value = alfa
        nt.links.new(lw.outputs['Facing'], pw.inputs[0]); nt.links.new(pw.outputs[0], ml.inputs[0]); nt.links.new(ml.outputs[0], I['Alpha'])
    if grad:
        tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); r = nt.nodes.new('ShaderNodeValToRGB')
        nt.links.new(tc.outputs['Generated'], sp.inputs[0]); nt.links.new(sp.outputs['Z'], r.inputs[0]); nt.links.new(r.outputs[0], I['Base Color'])
        r.color_ramp.elements[0].color = (*rgb(grad[0]), 1); r.color_ramp.elements[1].color = (*rgb(grad[1]), 1)
        for i, c in enumerate(grad[2:]): e = r.color_ramp.elements.new(.5 + i * .1); e.color = (*rgb(c), 1)
        if emis: nt.links.new(r.outputs[0], I['Emission Color'])
    if vc:
        a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Cor'; nt.links.new(a.outputs[0], I['Base Color'])
    if grao:
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 14; n.inputs['Detail'].default_value = 6
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = grao; bp.inputs['Distance'].default_value = .05
        nt.links.new(n.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], I['Normal'])
    _m[k] = m; return m


def _mm(cor, kw):
    if isinstance(cor, bpy.types.Material): return cor
    return mat(cor, **{k: kw.pop(k) for k in list(kw) if k in ('rug', 'metal', 'coat', 'sss', 'transm', 'ior', 'emis', 'grad', 'vc', 'grao', 'alfa')})


@contextmanager
def grupo(x=0, y=0, z=0, rot=(0, 0, 0), esc=1):
    o = bpy.data.objects.new('g', None); bpy.context.scene.collection.objects.link(o); o.parent = _pai[-1]
    o.location = (x, y, z); o.rotation_euler = [math.radians(a) for a in rot]; o.scale = (esc,) * 3 if isinstance(esc, (int, float)) else esc
    _pai.append(o)
    try: yield o
    finally: _pai.pop()


def _obj(dados, m, pos, rot=(0, 0, 0), esc=1, bisel=0, seg=4, sub=0, ang=35):
    o = bpy.data.objects.new('o', dados); bpy.context.scene.collection.objects.link(o); o.parent = _pai[-1]
    o.location = pos; o.rotation_euler = [math.radians(a) for a in rot]; o.scale = (esc,) * 3 if isinstance(esc, (int, float)) else esc
    if m: dados.materials.append(m)
    if isinstance(dados, bpy.types.Mesh): dados.polygons.foreach_set('use_smooth', [True] * len(dados.polygons))
    if bisel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bisel; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(ang); b.harden_normals = False
        w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = False
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    return o


def _bm(f):
    me = bpy.data.meshes.new('m'); bm = bmesh.new(); f(bm); bm.to_mesh(me); bm.free(); return me


def caixa(x, y, z, l, p, a, cor='branco', r=.06, rot=(0, 0, 0), **k):
    m = _mm(cor, k)
    def f(bm):
        bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(l, p, a), verts=bm.verts); bmesh.ops.translate(bm, vec=(0, 0, a / 2), verts=bm.verts)
    return _obj(_bm(f), m, (x, y, z), rot, bisel=min(r, .49 * min(l, p, a)), **k)


def esfera(x, y, z, r, cor='branco', esc=(1, 1, 1), rot=(0, 0, 0), n=40, **k):
    m = _mm(cor, k)
    return _obj(_bm(lambda bm: bmesh.ops.create_uvsphere(bm, u_segments=n, v_segments=n * 2 // 3, radius=r)), m, (x, y, z), rot, esc)


def cilindro(x, y, z, r, a, cor='branco', r2=None, bis=.04, rot=(0, 0, 0), n=64, **k):
    m = _mm(cor, k); r2 = r if r2 is None else r2
    def f(bm):
        bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=max(r2, .001), depth=a); bmesh.ops.translate(bm, vec=(0, 0, a / 2), verts=bm.verts)
    return _obj(_bm(f), m, (x, y, z), rot, bisel=min(bis, .45 * a), **k)


def cone(x, y, z, r, a, cor='branco', bis=.05, rot=(0, 0, 0), n=64, **k): return cilindro(x, y, z, r, a, cor, r2=.02, bis=bis, rot=rot, n=n, **k)


def toro(x, y, z, r, e, cor='branco', rot=(0, 0, 0), esc=1, **k):
    m = _mm(cor, k)
    def f(bm):
        N, M = 64, 20; v = [[bm.verts.new(((r + e * math.cos(b)) * math.cos(a), (r + e * math.cos(b)) * math.sin(a), e * math.sin(b))) for b in (2 * math.pi * j / M for j in range(M))] for a in (2 * math.pi * i / N for i in range(N))]
        for i in range(N):
            for j in range(M): bm.faces.new((v[i][j], v[(i + 1) % N][j], v[(i + 1) % N][(j + 1) % M], v[i][(j + 1) % M]))
    return _obj(_bm(f), m, (x, y, z), rot, esc)


def catmull(p, n=8, fechado=False):
    P = [Vector(q) for q in p]; r = []; N = len(P)
    for i in range(N if fechado else N - 1):
        a, b, c, d = (P[(i + j) % N] if fechado else P[min(max(i + j, 0), N - 1)] for j in (-1, 0, 1, 2))
        for s in range(n):
            t = s / n; r.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not fechado: r.append(P[-1])
    return r


def torno(perfil, x=0, y=0, z=0, cor='branco', suave=True, n=64, rot=(0, 0, 0), esc=1, ang=360, **k):
    """Peça de revolução: perfil [(raio, altura), …] de baixo para cima."""
    m = _mm(cor, k); p = [(q[0], q[1]) for q in (catmull([(a, b, 0) for a, b in perfil], 7) if suave else [Vector((a, b, 0)) for a, b in perfil])]
    def f(bm):
        full = ang >= 360; N = n if full else max(8, int(n * ang / 360)); an = [math.radians(ang) * i / N for i in range(N if full else N + 1)]
        v = [[bm.verts.new((max(r, 0) * math.cos(a), max(r, 0) * math.sin(a), h)) for r, h in p] for a in an]
        for i in range(len(an) if full else len(an) - 1):
            for j in range(len(p) - 1): bm.faces.new((v[i][j], v[(i + 1) % len(an)][j], v[(i + 1) % len(an)][j + 1], v[i][j + 1]))
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0005); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _obj(_bm(f), m, (x, y, z), rot, esc)


def tubo(pts, r, cor='branco', fechado=False, suave=True, raios=None, x=0, y=0, z=0, rot=(0, 0, 0), **k):
    m = _mm(cor, k); q = catmull(pts, 8, fechado) if suave else [Vector(p) for p in pts]
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 6; c.use_fill_caps = True
    s = c.splines.new('POLY'); s.points.add(len(q) - 1); s.use_cyclic_u = fechado; s.use_smooth = True
    for i, p in enumerate(q):
        s.points[i].co = (*p, 1)
        if raios: t = i / (len(q) - 1) * (len(raios) - 1); j = min(int(t), len(raios) - 2); s.points[i].radius = raios[j] + (raios[j + 1] - raios[j]) * (t - j)
    o = _obj(c, m, (x, y, z), rot)
    if not fechado:  # pontas redondas
        for i in (0, -1): rr = r * (raios[i] if raios else 1); e = esfera(*q[i], rr * .999, m, n=20); e.parent = o
    return o


def forma(pts, a, cor='branco', r=.04, x=0, y=0, z=0, rot=(0, 0, 0), esc=1, suave=False, furos=(), **k):
    """Contorno 2D (no plano XY) com espessura e bordos redondos."""
    m = _mm(cor, k); c = bpy.data.curves.new('f', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = max(a / 2 - r, .001); c.bevel_depth = r; c.bevel_resolution = 4; c.offset = -r
    for P in (pts, *furos):
        q = catmull([(*p, 0) for p in P], 8, True) if suave else [Vector((*p, 0)) for p in P]
        s = c.splines.new('POLY'); s.points.add(len(q) - 1); s.use_cyclic_u = True
        for i, p in enumerate(q): s.points[i].co = (p.x, p.y, 0, 1)
    with grupo(x, y, z, rot, esc) as g: o = _obj(c, m, (0, 0, a / 2))
    return g


_f = {}
def texto(s, tam, cor='branco', x=0, y=0, z=0, rot=(90, 0, 0), prof=.16, fonte='grandstander', r=.025, al='CENTER', **k):
    m = _mm(cor, k)
    if fonte not in _f: _f[fonte] = bpy.data.fonts.load(os.path.join(FONTES, fonte + '.ttf'))
    c = bpy.data.curves.new('x', 'FONT'); c.body = s; c.font = _f[fonte]; c.size = tam; c.extrude = max(prof / 2 - r, .002); c.bevel_depth = r; c.bevel_resolution = 3; c.align_x = al; c.offset = -r * .6
    return _obj(c, m, (x, y, z), rot)


def terreno(f, l, p, cor, n=90, fundo=-.5, x=0, y=0, z=0, rot=(0, 0, 0), corlado=None, **k):
    """Bloco de terreno: f(u, v) dá a altura, cor(u, v, h) dá a cor; u e v vão de -1 a 1."""
    ny = max(8, int(n * p / l)); k.setdefault('rug', .8); k.setdefault('coat', 0); m = mat('branco', vc=True, sss=0, **k); cols = []; ml = [None]
    def g(bm):
        lay = bm.loops.layers.color.new('Cor'); V = []; H = {}
        for i in range(n + 1):
            for j in range(ny + 1):
                u, v = i / n * 2 - 1, j / ny * 2 - 1; h = f(u, v); w = bm.verts.new((u * l / 2, v * p / 2, h)); V.append(w); H[w] = (*rgb(cor(u, v, h)), 1)
        q = lambda i, j: V[i * (ny + 1) + j]
        for i in range(n):
            for j in range(ny): bm.faces.new((q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)))
        borda = [q(i, 0) for i in range(n + 1)] + [q(n, j) for j in range(1, ny + 1)] + [q(i, ny) for i in range(n - 1, -1, -1)] + [q(0, j) for j in range(ny - 1, 0, -1)]
        base = [bm.verts.new((w.co.x, w.co.y, fundo)) for w in borda]; K = len(borda)
        for w, b in zip(borda, base): H[b] = (*rgb(corlado(w.co.x / l * 2, w.co.y / p * 2, fundo)), 1) if corlado else H[w]
        lados = []
        for i in range(K): lados.append(bm.faces.new((base[i], base[(i + 1) % K], borda[(i + 1) % K], borda[i])))
        for fc in bm.faces:
            for lp in fc.loops: lp[lay] = H[lp.vert]
        if corlado:
            for fc in lados:
                for lp in fc.loops: lp[lay] = (*rgb(corlado(lp.vert.co.x / l * 2, lp.vert.co.y / p * 2, lp.vert.co.z)), 1)
        bm.faces.new(base[::-1]); bmesh.ops.split_edges(bm, edges=list({e for fc in lados for e in fc.edges}))
    return _obj(_bm(g), m, (x, y, z), rot)


def ruido(x, y, z=0, o=4): return noise.fractal(Vector((x, y, z)), 1, 2, o)


# ---------- peças compostas ----------
def arvore(x, y, h=1, z=0, tipo='bola', cor='verde', cor2=None):
    with grupo(x, y, z, esc=h):
        if tipo == 'pinheiro':
            cilindro(0, 0, 0, .07, .3, 'madeirae')
            for i, (r, a) in enumerate(((.38, .5), (.3, .45), (.21, .4))): cone(0, 0, .22 + i * .27, r, a, mistura(cor, 'branco', i * .08), bis=.05)
        elif tipo == 'palmeira':
            tubo([(0, 0, 0), (.06, 0, .4), (.02, 0, .85)], .06, 'madeira', raios=[1.2, .8])
            for i in range(7):
                a = i * 360 / 7
                with grupo(.02, 0, .86, rot=(0, 0, a)): tubo([(0, 0, 0), (.22, 0, .12), (.42, 0, .02), (.5, 0, -.12)], .06, cor, raios=[.7, 1, .7, .1])
        else:
            cilindro(0, 0, 0, .075, .5, 'madeirae', r2=.055)
            for a, b, c, r in ((0, 0, .75, .33), (.2, .05, .62, .22), (-.2, -.04, .64, .23), (.03, -.16, .6, .2)): esfera(a, b, c, r, cor2 if cor2 and a > .1 else cor, rug=.7, coat=.05)


def nuvem(x, y, z, s=1, cor='branco', rot=(0, 0, 0), **k):
    with grupo(x, y, z, rot, s):
        for a, b, c, r in ((0, 0, 0, .34), (.34, .02, -.06, .26), (-.35, 0, -.05, .27), (.12, -.1, .12, .26), (-.14, .06, .14, .24), (.58, 0, -.13, .16), (-.58, 0, -.13, .17)): esfera(a, b, c, r, cor, rug=.8, coat=0, **k)


def estrela_pts(R=1, r=.48, n=5, f=90): return [((R if i % 2 == 0 else r) * math.cos(math.radians(f + i * 180 / n)), (R if i % 2 == 0 else r) * math.sin(math.radians(f + i * 180 / n))) for i in range(2 * n)]
def estrela(x, y, z, s=.3, cor='amarelo', rot=(90, 0, 0), a=None): return forma(estrela_pts(s, s * .52), a or s * .5, cor, r=s * .13, x=x, y=y, z=z, rot=rot)
def poli_pts(n, R=1, f=90): return [(R * math.cos(math.radians(f + i * 360 / n)), R * math.sin(math.radians(f + i * 360 / n))) for i in range(n)]
CORACAO = [(0, -.95), (-.55, -.42), (-.95, .1), (-.88, .6), (-.45, .82), (0, .5), (.45, .82), (.88, .6), (.95, .1), (.55, -.42)]
def coracao(x, y, z, s=.3, cor='coral', rot=(90, 0, 0)): return forma([(a * s, b * s) for a, b in CORACAO], s * .7, cor, r=s * .28, x=x, y=y, z=z, rot=rot, suave=True)
def seta(x, y, z, c=1, cor='coral', rot=(90, 0, 0), e=.18, a=.16): return forma([(0, -e / 2), (c - e * 1.6, -e / 2), (c - e * 1.6, -e * 1.25), (c, 0), (c - e * 1.6, e * 1.25), (c - e * 1.6, e / 2), (0, e / 2)], a, cor, r=.03, x=x, y=y, z=z, rot=rot)


def casa(x, y, z=0, s=1, corp='creme', cort='coral', rot=0, porta='azul', chamine=True):
    with grupo(x, y, z, (0, 0, rot), s):
        caixa(0, 0, 0, 1, .8, .75, corp, r=.05)
        with grupo(0, .46, .72, (90, 0, 0)): forma([(-.66, 0), (.66, 0), (0, .58)], .92, cort, r=.05)
        caixa(-.2, -.41, 0, .24, .06, .46, porta, r=.03); esfera(-.12, -.45, .23, .022, 'amarelo')
        caixa(.22, -.41, .3, .27, .05, .26, 'branco', r=.02); caixa(.22, -.425, .33, .21, .05, .2, 'azulc', r=.02, rug=.15)
        if chamine: caixa(.3, .1, .95, .16, .16, .42, mistura(cort, 'preto', .25), r=.02)


def livro(x, y, z, s=1, cor='coral', rot=(0, 0, 0), aberto=True, l=.9, a=1.15):
    with grupo(x, y, z, rot, s):
        if aberto:
            for d in (1, -1):
                caixa(d * (l / 2 + .02), 0, 0, l + .06, a + .08, .05, cor, r=.02, rot=(0, -d * 6, 0))
                P = [(0, .05), (d * l * .25, .2), (d * l * .6, .17), (d * l, .12), (d * l, .07), (0, .04)]
                with grupo(0, a / 2, 0, (90, 0, 0)): forma(P if d > 0 else P[::-1], a, 'creme', r=.008)
        else:
            caixa(0, 0, 0, l, a, .06, cor, r=.02); caixa(.03, 0, .05, l - .08, a - .06, .16, 'creme', r=.01); caixa(0, 0, .2, l, a, .06, cor, r=.02); caixa(-l / 2 + .03, 0, 0, .08, a, .26, cor, r=.03)


def lapis(x, y, z, c=1.6, cor='amarelo', rot=(0, 0, 0), r=.11):
    with grupo(x, y, z, rot):
        cone(0, 0, 0, r * .45, r * .8, 'preto', bis=.01, rot=(180, 0, 0)).location.z = r * .55
        cilindro(0, 0, r * .5, r * .42, r * 1.9, '#F3CFA0', r2=r, bis=.004, n=6); cilindro(0, 0, r * 2.35, r, c, cor, bis=.012, n=6)
        cilindro(0, 0, r * 2.35 + c, r * 1.03, r * 1.1, 'cinza', bis=.02, metal=.8, rug=.3); cilindro(0, 0, r * 3.4 + c, r * .98, r * 1.3, 'rosac', bis=.05)


def boneco(x, y, z=0, s=1, cor='azul', pele='pele1', cabelo='madeirae', longo=False, rot=0, olhos=True):
    with grupo(x, y, z, (0, 0, rot), s):
        torno([(0, 0), (.3, 0), (.34, .06), (.3, .35), (.2, .68), (.1, .8), (0, .82)], cor=cor); esfera(0, 0, 1.02, .3, pele)
        torno([(.315, -.02), (.325, .1), (.24, .27), (.1, .34), (0, .345)], z=1.0, cor=cabelo, rot=(-14, 0, 0))
        if longo:
            for d in (1, -1): esfera(d * .27, .06, .84, .12, cabelo, esc=(.8, 1, 2))
        if olhos:
            for d in (1, -1): esfera(d * .1, -.275, 1.02, .034, 'preto', esc=(1, .6, 1.25)); esfera(d * .17, -.245, .94, .04, 'rosac', esc=(1, .4, .7))
            tubo([(-.06, -.293, .92), (0, -.3, .895), (.06, -.293, .92)], .013, 'preto')


def olhos(d, y, z, r, olhar=(0, 0), piscar=False, preto='preto'):
    for s in (1, -1):
        if piscar: tubo([(s * d - r * .7, y - r * .3, z), (s * d, y - r * .45, z + r * .5), (s * d + r * .7, y - r * .3, z)], r * .16, preto); continue
        esfera(s * d, y, z, r, 'branco', esc=(.86, .55, 1.05), rug=.2, coat=1); px, pz = s * d + olhar[0] * r * .35 - s * r * .1, z + olhar[1] * r * .35
        esfera(px, y - r * .33, pz, r * .52, preto, esc=(1, .55, 1.08), rug=.1, coat=1); esfera(px + r * .16, y - r * .6, pz + r * .22, r * .15, 'branco', emis=1.5)


def boca(tipo, y, z, l=.16):
    if tipo == 'sorriso': tubo([(-l, y + .03, z + l * .35), (-l * .5, y, z - l * .05), (0, y - .012, z - l * .18), (l * .5, y, z - l * .05), (l, y + .03, z + l * .35)], .022, 'preto')
    elif tipo == 'triste': tubo([(-l * .8, y + .02, z - l * .3), (0, y - .01, z + l * .15), (l * .8, y + .02, z - l * .3)], .022, 'preto')
    elif tipo == 'riso_grande':  # boca aberta a sorrir, em meia-lua
        forma([(-l * 1.05, l * .3), (-l * .5, l * .2), (l * .5, l * .2), (l * 1.05, l * .3), (l * .85, -l * .35), (l * .4, -l * .78), (-l * .4, -l * .78), (-l * .85, -l * .35)], .07, '#7F1D1D', r=.02, y=y + .05, z=z, rot=(90, 0, 0), suave=True); esfera(0, y - .012, z - l * .48, l * .42, 'coral', esc=(1.15, .3, .5))
    elif tipo == 'pensa': tubo([(-l * .3, y, z), (l * .5, y + .01, z + l * .12)], .022, 'preto')
    else:
        esfera(0, y + .035, z, l * .8, '#7F1D1D', esc=(1, .5, 1 if tipo == 'aberta' else .8)); esfera(0, y - .01, z - l * .38, l * .45, 'coral', esc=(1, .5, .6))


def pip(x=0, y=0, z=0, s=1, rot=(0, 0, 0), bra=(25, 25), bs='sorriso', olhar=(0, 0), piscar=False, frente=(0, 0), folha=True):
    """O Pip: corpo amarelo, gorro verde. bra = ângulos dos braços (0 em baixo, 160 no ar); frente = braços para a frente."""
    with grupo(x, y, z, rot, s) as g:
        for d in (1, -1): esfera(d * .2, -.05, .07, .15, '#EA9A0B', esc=(1, 1.25, .62))
        torno([(0, .06), (.3, .07), (.47, .22), (.54, .5), (.53, .85), (.46, 1.1), (.3, 1.26), (0, 1.32)], cor=mat(grad=('#F9AE22', '#FFE98F', '#FFD04A'), rug=.45, coat=.35, sss=.1))
        for i, d in enumerate((1, -1)):
            with grupo(d * .5, -.02, .72, (-frente[i], -d * bra[i], 0)): tubo([(0, 0, 0), (d * .05, 0, -.16), (d * .06, -.02, -.33)], .1, '#FBB724', raios=[.85, 1, 1.12])
        torno([(.02, -.09), (.42, -.09), (.525, -.05), (.54, .02), (.47, .18), (.3, .31), (0, .37)], z=1.17, cor=mat(grad=('#16A34A', '#5EE88B'), rug=.5, coat=.3, sss=.08), rot=(4, 0, 0))
        esfera(-.2, -.4, 1.36, .065, '#BBF7D0', esc=(1, .5, .8)); esfera(.13, -.43, 1.31, .045, '#BBF7D0', esc=(1, .5, .8))
        if folha:
            tubo([(0, 0, 1.52), (.02, 0, 1.63)], .025, 'verdee')
            with grupo(.02, 0, 1.61, (0, -30, 0)): esfera(.12, 0, 0, .125, '#5EE88B', esc=(1, .5, .3))
            with grupo(.02, 0, 1.61, (0, 205, 0)): esfera(.09, 0, 0, .1, '#34D17A', esc=(1, .5, .3))
        olhos(.2, -.465, .85, .17, olhar, piscar)
        for d in (1, -1): esfera(d * .35, -.41, .63, .075, '#FF9EC0', esc=(1, .35, .65), rot=(0, 0, d * 32), rug=.8, coat=0)
        boca(bs, -.525, .6)
    return g


# ---------- cena, luz e fotografia ----------
def nova(fundo='azulc', podio=None, transparente=False, luz=1, raio=2.35):
    bpy.ops.wm.read_factory_settings(use_empty=True); _m.clear(); _f.clear(); _pai[:] = [None]; s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles
    if os.environ.get('FIOS'): s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ['FIOS'])  # núcleos a usar
    c.device = 'CPU'; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 7; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transmission_bounces = 7; c.transparent_max_bounces = 16; c.caustics_reflective = c.caustics_refractive = False
    c.use_adaptive_sampling = True; c.adaptive_threshold = .08; s.view_settings.view_transform = 'Khronos PBR Neutral'; s.view_settings.look = 'None'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; b = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
    b.inputs[0].default_value = (*mistura('branco', fundo, .25), 1); b.inputs[1].default_value = .55 * luz
    def area(pos, alvo, tam, e, cor='branco'):
        l = bpy.data.lights.new('l', 'AREA'); l.size = tam; l.energy = e; l.color = rgb(cor); o = bpy.data.objects.new('l', l); s.collection.objects.link(o); o.location = pos
        o.rotation_euler = (Vector(alvo) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); return o
    area((-4.5, -5, 7.5), (0, 0, .8), 4.5, 620 * luz, '#FFF4E2'); area((6, -3.5, 3.5), (0, 0, 1), 5, 170 * luz, '#DDEBFF'); area((2.5, 5, 5.5), (0, 0, 1.2), 3.5, 330 * luz, '#FFFFFF')
    s.render.film_transparent = transparente
    if not transparente:  # fundo infinito com curva suave
        h0 = -.2 if podio else 0; P = [(-9, h0), (3.6, h0)] + [(3.6 + 2.6 * math.sin(a), h0 + 2.6 - 2.6 * math.cos(a)) for a in (math.radians(i * 9) for i in range(1, 11))] + [(6.2, 16)]
        def f(bm):
            A = [[bm.verts.new((x, y, h)) for y, h in P] for x in (-22, 22)]
            for j in range(len(P) - 1): bm.faces.new((A[0][j], A[1][j], A[1][j + 1], A[0][j + 1]))
        _obj(_bm(f), mat(fundo, rug=.9, coat=0, sss=0), (0, 0, 0))['fundo'] = 1
    if podio: cilindro(0, 0, -.2, raio, .2, podio, bis=.07, n=128, rug=.55, coat=.15)['fundo'] = 1
    return s


def camara(alvo=(0, 0, 1), dist=11.5, elev=17, azim=0, lente=62):
    s = bpy.context.scene; c = bpy.data.cameras.new('c'); c.lens = lente; o = bpy.data.objects.new('c', c); s.collection.objects.link(o); s.camera = o
    e, a = math.radians(elev), math.radians(azim); p = Vector(alvo) + Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * dist
    o.location = p; o.rotation_euler = (Vector(alvo) - p).to_track_quat('-Z', 'Y').to_euler(); return o


def assenta(chao=None):
    """Sem pódio: desce o fundo até à base da peça mais baixa (ou até à altura indicada)."""
    s = bpy.context.scene; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); z = 9
    for o in s.objects:
        if o.type in ('MESH', 'CURVE', 'FONT') and not o.get('fundo') and not o.hide_render: z = min([z] + [(o.matrix_world @ Vector(c)).z for c in o.evaluated_get(dg).bound_box])
    for o in s.objects:
        if o.get('fundo') and o.type == 'MESH' and not o.hide_render: o.location.z += z if chao is None else chao
    bpy.context.view_layer.update()


def enquadra(margem=.05, topo=0):
    """Ajusta distância e desvio da câmara para que todas as peças (menos fundo e pódio) encham a imagem."""
    from bpy_extras.object_utils import world_to_camera_view as vista
    s = bpy.context.scene; cam = s.camera; dg = bpy.context.evaluated_depsgraph_get(); pts = []
    for o in s.objects:
        if o.type in ('MESH', 'CURVE', 'FONT') and not o.get('fundo') and not o.hide_render:
            e = o.evaluated_get(dg); me = e.to_mesh(); passo = max(1, len(me.vertices) // 160) if me else 1
            if me: pts += [o.matrix_world @ me.vertices[i].co for i in range(0, len(me.vertices), passo)]; e.to_mesh_clear()
    eixo = cam.matrix_world.to_quaternion() @ Vector((0, 0, 1)); prop = s.render.resolution_y / s.render.resolution_x
    for _ in range(6):
        bpy.context.view_layer.update(); q = [vista(s, cam, p) for p in pts]; u0, u1 = min(p.x for p in q), max(p.x for p in q); v0, v1 = min(p.y for p in q), max(p.y for p in q)
        cam.location += eixo * ((cam.location - Vector((0, 0, 1))).length * (max(u1 - u0, (v1 - v0)) / (1 - 2 * margem) - 1) * .9)
        cam.data.shift_x += ((u0 + u1) / 2 - .5) * (1 if prop <= 1 else 1 / prop); cam.data.shift_y += ((v0 + v1) / 2 - .5 + topo) * (prop if prop <= 1 else 1)


def escondidos(nome, minimo=.22):
    """Avisa que peças ficam tapadas por outras (raios da câmara até aos vértices)."""
    s = bpy.context.scene; dg = bpy.context.evaluated_depsgraph_get(); c = s.camera.matrix_world.translation; G = {}
    for o in s.objects:
        if o.type not in ('MESH', 'CURVE', 'FONT') or o.get('fundo'): continue
        t = o
        while t.parent and o.type != 'FONT': t = t.parent
        e = o.evaluated_get(dg); me = e.to_mesh(); V = [o.matrix_world @ v.co for v in me.vertices] if me else []; e.to_mesh_clear(); random.seed(1); V = random.sample(V, min(60, len(V))); g = G.setdefault(t, [0, 0])
        for v in V:
            d = v - c; h, p, *_ = s.ray_cast(dg, c, d.normalized(), distance=d.length + 1); g[1] += 1; g[0] += (not h) or (p - c).length > d.length - .03
    for t, (a, b) in G.items():
        if b and a / b < (minimo if t.type != 'FONT' else .34): print('TAPADO', nome, t.data.body if t.type == 'FONT' else t.type, [round(x, 2) for x in t.matrix_world.translation], f'{a / b:.0%}')


def fotografa(cam, larg=800, alt=600, amostras=48, qualidade=84):
    s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = larg, alt; s.render.resolution_percentage = 100; s.cycles.samples = amostras
    i = s.render.image_settings; i.file_format = 'WEBP'; i.quality = qualidade; i.color_mode = 'RGBA' if s.render.film_transparent else 'RGB'
    os.makedirs(os.path.dirname(cam), exist_ok=True); s.render.filepath = cam; bpy.ops.render.render(write_still=True)
