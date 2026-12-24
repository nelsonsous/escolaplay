# Figuras das lições e dos exercícios (cenas 3D com partes marcadas → media/figuras/<id>.webp)
# e objetos soltos de fundo transparente (→ media/objetos/<id>.webp).
#   python -I estudio/figuras.py [--rascunho] [--dados] [--novas] [--modulo fig_cn] [ids…]
# --rascunho: imagem pequena em $SAIDA/<id>.jpg com os nomes das partes por cima, para conferir.
# --dados: não fotografa, só volta a calcular os pontos e os textos.  --novas: só as que ainda não têm imagem.
# As partes ficam em estudio/partes/<módulo>.json; `node ferramentas/figuras.mjs` junta tudo em conteudo/figuras.js.
import sys, os, json, fcntl, glob, importlib, time, traceback
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
sys.modules.setdefault('figuras', sys.modules[__name__])
from pecas import *
from pecas import _obj_, _bm_
from brinquedos import _pai, _mm
from personagens import bicho

RAIZ = os.path.dirname(AQUI); FIG, OBJ, _partes, _mod = {}, {}, [], [None]


def figura(id, alt, fundo='#CFE3FF', podio=None, elev=17, azim=0, luz=1, tam=(1040, 780), margem=.05, topo=0, chao=None, lente=62, alvo=(0, 0, .95)):
    """@figura('vulcao-corte', 'Vulcão cortado ao meio') por cima da função que monta a cena."""
    def d(f): assert id not in FIG, id; FIG[id] = dict(f=f, mod=_mod[0], alt=alt, fundo=fundo, podio=podio, elev=elev, azim=azim, luz=luz, tam=tam, margem=margem, topo=topo, chao=chao, lente=lente, alvo=alvo); return f
    return d


def objeto(id, pt, en='', fr='', elev=14, azim=-20, luz=1, margem=.04):
    """@objeto('maca', 'maçã', 'apple', 'pomme'): nome em português, inglês e francês (com artigo em francês)."""
    def d(f): assert id not in OBJ, id; OBJ[id] = dict(f=f, mod=_mod[0], nomes=[pt, en, fr], elev=elev, azim=azim, luz=luz, margem=margem); return f
    return d


def parte(chave, nome, pos, d=''):
    """Marca uma parte da figura: chave curta, nome como se escreve no teste, ponto (x, y, z) à vista e uma frase que a explica."""
    o = bpy.data.objects.new('p', None); bpy.context.scene.collection.objects.link(o); o.parent = _pai[-1]; o.location = pos; _partes.append((chave, nome, d, o))


# ---------- peças para cortes e blocos ----------
def furo(peca, l, p, a, x=0, y=0, z=0, rot=(0, 0, 0), bola=0):
    """Tira a uma peça o que estiver dentro de uma caixa (centro x, y, z) ou de uma bola de raio bola."""
    c = bpy.data.objects.new('corta', _bm_(lambda bm: bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=32, radius=bola) if bola else (bmesh.ops.create_cube(bm, size=1), bmesh.ops.scale(bm, vec=(l, p, a), verts=bm.verts))))
    bpy.context.scene.collection.objects.link(c); c.parent = _pai[-1]; c.location = (x, y, z); c.rotation_euler = [math.radians(g) for g in rot]; c.hide_render = True; c['fundo'] = 1
    b = peca.modifiers.new('b', 'BOOLEAN'); b.operation = 'DIFFERENCE'; b.object = c; b.solver = 'EXACT'; return c


def cortado(perfil, cor='branco', x=0, y=0, z=0, ang=180, corcorte=None, n=64, rot=(0, 0, 0), suave=False, **k):
    """Sólido de revolução cortado: perfil fechado [(raio, altura)…]; a face do corte (virada para a câmara) leva a cor corcorte."""
    m = _mm(cor, dict(k)); m2 = _mm(corcorte or cor, dict(k)); p = [(q[0], q[1]) for q in (catmull([(a, b, 0) for a, b in perfil], 6) if suave else [Vector((a, b, 0)) for a, b in perfil])]
    if p[0][0] > .001: p = [(0, p[0][1])] + p
    if p[-1][0] > .001: p = p + [(0, p[-1][1])]
    def f(bm):
        N = max(8, int(n * ang / 360)); A = [math.radians(90 - ang / 2 + ang * i / N) for i in range(N + 1)]; V = [[bm.verts.new((r * math.cos(a), r * math.sin(a), h)) for r, h in p] for a in A]
        for i in range(N):
            for j in range(len(p) - 1): bm.faces.new((V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]))
        for i in (0, N):
            W = [bm.verts.new(v.co) for v in V[i]]; fc = bm.faces.new(W); fc.material_index = 1
        bmesh.ops.dissolve_degenerate(bm, dist=.0005, edges=bm.edges); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = _obj_(_bm_(f), m, (x, y, z), rot); o.data.materials.append(m2)
    for pl in o.data.polygons: pl.use_smooth = pl.material_index == 0
    return o


def corte(pts, prof, cor, x=0, y=0, z=0, r=.015, **k):
    """Forma desenhada de frente (pontos x, z) com profundidade para trás: boa para camadas do solo e do relevo."""
    return forma(pts, prof, cor, r=r, x=x, y=y + prof, z=z, rot=(90, 0, 0), **k)


def seta3(a, b, cor='coral', r=.05, ponta=2.6, curva=None, **k):
    """Seta redonda de a até b; curva = ponto do meio, para setas em arco."""
    A, B = Vector(a), Vector(b); P = [A, Vector(curva), B] if curva else [A, B]; q = catmull(P, 12) if curva else P; dr = (q[-1] - q[-2]).normalized(); L = r * ponta * 1.7; fim = B - dr * L; q = [p for p in q if (B - p).length > L] + [fim]
    tubo([tuple(p) for p in q], r, cor, suave=False, **k); c = cone(0, 0, 0, r * ponta, L, cor, bis=r * .25, n=32, **k); c.location = fim; c.rotation_mode = 'QUATERNION'; c.rotation_quaternion = dr.to_track_quat('Z', 'Y'); return c


# ---------- fotografia ----------
def afasta():
    """Puxa a parede do fundo para longe, para a luz de trás não a marcar."""
    for o in bpy.context.scene.objects:
        if o.get('fundo') and o.type == 'MESH' and len(o.data.vertices) == 26:
            o.scale = (2, 2.6, 1.6); I = o.data.materials[0].node_tree.nodes['Principled BSDF'].inputs; I['Emission Color'].default_value = I['Base Color'].default_value; I['Emission Strength'].default_value = .3


class vaga:
    """No máximo duas fotografias ao mesmo tempo, mesmo com vários estúdios abertos."""
    def __enter__(s):
        while True:
            for i in range(int(os.environ.get('VAGAS', 2))):
                s.f = open(f'/tmp/estudio-vaga-{i}', 'w')
                try: fcntl.flock(s.f, fcntl.LOCK_EX | fcntl.LOCK_NB); return s
                except OSError: s.f.close()
            time.sleep(.4)
    def __exit__(s, *a): s.f.close()


def pontos(id):
    from bpy_extras.object_utils import world_to_camera_view as vista
    s = bpy.context.scene; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); c = s.camera.matrix_world.translation; r = []
    for ch, nome, d, o in _partes:
        p = o.matrix_world.translation.copy(); q = vista(s, s.camera, p); v = p - c; h = c.copy(); hit = True
        for _ in range(8):  # salta peças que não se fotografam (as que só servem para cortar)
            hit, h, _n, _i, ob, _m = s.ray_cast(dg, h + v.normalized() * .001, v.normalized(), distance=v.length + .5)
            if not hit or not ob.hide_render: break
        if hit and (h - c).length < v.length - .12: print('PARTE TAPADA', id, ch, f'({v.length - (h - c).length:.2f} atrás de outra peça)')
        if not (.02 < q.x < .98 and .02 < q.y < .98): print('PARTE FORA', id, ch, round(q.x, 2), round(q.y, 2))
        r.append([ch, nome, round(q.x, 4), round(1 - q.y, 4), d])
    return r


def guarda(mod, tipo, id, v):
    os.makedirs(os.path.join(AQUI, 'partes'), exist_ok=True); cam = os.path.join(AQUI, 'partes', mod + '.json')
    with open(cam, 'a+') as f:
        fcntl.flock(f, fcntl.LOCK_EX); f.seek(0); t = f.read(); J = json.loads(t) if t.strip() else {}; J.setdefault(tipo, {})[id] = v; f.seek(0); f.truncate()
        f.write('{\n' + ',\n'.join(f'"{a}": {{\n' + ',\n'.join(f'  "{k}": ' + json.dumps(J[a][k], ensure_ascii=False) for k in sorted(J[a])) + '\n}' for a in sorted(J)) + '\n}\n')


def anota(cam, P):
    from PIL import Image, ImageDraw, ImageFont
    im = Image.open(cam).convert('RGB'); d = ImageDraw.Draw(im); W, H = im.size; F = ImageFont.truetype(os.path.join(FONTES, 'atkinson-hyperlegible-next.ttf'), 15)
    for ch, nome, x, y, _ in P: d.ellipse([x * W - 5, y * H - 5, x * W + 5, y * H + 5], fill='#E11', outline='#fff', width=2); b = d.textbbox((x * W + 9, y * H - 9), nome, font=F); d.rectangle([b[0] - 2, b[1] - 1, b[2] + 2, b[3] + 2], fill='#fff'); d.text((x * W + 9, y * H - 9), nome, font=F, fill='#111')
    im.save(cam, quality=88)


def corre(argv):
    a = [x for x in argv if not x.startswith('--')]; r, so, novas = '--rascunho' in argv, '--dados' in argv, '--novas' in argv; mods = sorted(os.path.basename(p)[:-3] for p in glob.glob(os.path.join(AQUI, 'fig_*.py')))
    if '--modulo' in argv: m = argv[argv.index('--modulo') + 1]; a.remove(m); mods = [m]
    for m in mods: _mod[0] = m; importlib.import_module(m)
    os.environ.setdefault('FIOS', '2'); saida = os.environ.get('SAIDA', '/tmp'); falta = [x for x in a if x not in FIG and x not in OBJ]
    if falta: print('NÃO EXISTE', *falta)
    for id, o in [*FIG.items(), *OBJ.items()]:
        fig = 'alt' in o; cam = os.path.join(RAIZ, 'media/figuras' if fig else 'media/objetos', id + '.webp')
        if a and id not in a or novas and os.path.exists(cam): continue
        try:
            t = time.time(); _partes.clear()
            if fig:
                nova(o['fundo'], o['podio'], luz=o['luz']); afasta(); o['f'](); L, A = o['tam']; bpy.context.scene.render.resolution_x, bpy.context.scene.render.resolution_y = L, A; o['podio'] or assenta(o['chao']); camara(o['alvo'], 11.5, o['elev'], o['azim'], o['lente']); enquadra(o['margem'], o['topo']); P = pontos(id)
            else:
                nova('branco', None, transparente=True, luz=o['luz']); o['f'](); L = A = 400; bpy.context.scene.render.resolution_x = bpy.context.scene.render.resolution_y = L; camara((0, 0, .5), 11.5, o['elev'], o['azim']); enquadra(o['margem']); P = []
            if r:
                k = .5 if fig else .6; tmp = os.path.join(saida, id + '.webp')
                with vaga(): fotografa(tmp, int(L * k), int(A * k), 14, 90)
                from PIL import Image
                im = Image.open(tmp); jpg = tmp[:-5] + '.jpg'
                if im.mode == 'RGBA': f = Image.new('RGB', im.size, '#E9EFF5'); f.paste(im, mask=im.split()[3]); im = f
                im.convert('RGB').save(jpg, quality=90); os.remove(tmp); P and anota(jpg, P); print('RASCUNHO', jpg, f'{time.time() - t:.0f} s')
            else:
                if not so:
                    with vaga(): fotografa(cam, L, A, 26 if fig else 32, 84)
                if fig: guarda(o['mod'], 'figuras', id, dict(w=L, h=A, alt=o['alt'], partes=P))
                else: guarda(o['mod'], 'objetos', id, o['nomes'])
                print('FEITO', id, f'{time.time() - t:.0f} s', '' if so else f'{os.path.getsize(cam) // 1024} KB')
        except Exception as e: print('FALHOU', id, repr(e)); traceback.print_exc(limit=-3)


if __name__ == '__main__': corre(sys.argv[1:])
