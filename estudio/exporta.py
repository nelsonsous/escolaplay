# Leva uma cena do estúdio para a app: junta as peças, coze a luz do Cycles nos vértices e grava um .bin compacto.
# Peças dentro de um grupo no('nome') ficam num nó à parte (para se mexerem na app); as outras vão para o nó «fixo».
import json, struct, time, zlib, numpy as np
from brinquedos import *
from brinquedos import _pai

@contextmanager
def no(nome, x=0, y=0, z=0, rot=(0, 0, 0), esc=1, movel=False):
    """Grupo que a app pode mexer. movel: não deixa sombra cozida no chão."""
    with grupo(x, y, z, rot, esc) as g: g['no'] = nome; g['movel'] = movel; yield g

def _tinta(m):
    """Cor de base, brilho e emissão de um material do estúdio, como função da altura relativa (degradês)."""
    nt = m.node_tree; I = nt.nodes['Principled BSDF'].inputs; r = next((n for n in nt.nodes if n.type == 'VALTORGB'), None); vc = any(n.type in ('VERTEX_COLOR', 'ATTRIBUTE') for n in nt.nodes)
    bri = min(1, I['Coat Weight'].default_value * 1.5 + max(0, .5 - I['Roughness'].default_value)) + .5 * I['Metallic'].default_value
    return (lambda t: r.color_ramp.evaluate(t)[:3]) if r else tuple(I['Base Color'].default_value[:3]), vc, min(1, bri), I['Emission Strength'].default_value

def _neutro(c):
    """O mesmo mapeamento de tons da app e do Blender (Khronos PBR Neutral), seguido de sRGB."""
    s, d = .8 - .04, .15; c = np.maximum(c, 0); x = c.min(1, keepdims=True); c = c - np.where(x < .08, x - 6.25 * x * x, .04); p = c.max(1, keepdims=True); q = 1 - s; np_ = 1 - q * q / (p + q - s); g = 1 - 1 / (d * (p - np_) + 1)
    c = np.where(p < s, c, (c * np_ / np.maximum(p, 1e-6)) * (1 - g) + np_ * g); return np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)

_srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)

def _reduz(me, dens, alvo):
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.triangulate(bm, faces=bm.faces)
    for _ in range(6):
        L = [e for e in bm.edges if e.calc_length() > dens]
        if not L: break
        bmesh.ops.subdivide_edges(bm, edges=L, cuts=1, use_grid_fill=False); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3])
    for f in bm.faces: f.smooth = True
    for e in bm.edges: e.smooth = len(e.link_faces) != 2 or e.calc_face_angle(0) < math.radians(42)
    bm.to_mesh(me); bm.free()

def junta(dens=.16, detalhe=1.0):
    """Substitui as peças por uma malha por nó, com a cor em «Cor» e o brilho em «Bri». Devolve {nó: objeto}."""
    s = bpy.context.scene; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); G, info, L = {}, {}, []; t0 = time.time()
    def dono(o):
        while o is not None and not o.get('no'): o = o.parent
        return o
    for o in list(s.objects):  # 1.º: tira a malha final de cada peça
        if o.type not in ('MESH', 'CURVE', 'FONT') or o.get('fundo') or o.hide_render: continue
        g = dono(o); n = g['no'] if g else 'fixo'; me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
        if not me or not len(me.polygons): continue
        info.setdefault(n, dict(piv=tuple((g.matrix_world.translation if g else Vector((0, 0, 0)))), pai=(lambda p: p['no'] if p else None)(dono(g.parent) if g and g.parent else None), movel=bool(g and g.get('movel')))); L.append((n, me, o.matrix_world.copy(), o.get('tri'), o.get('dens')))
    for o in list(s.objects):
        if (o.type in ('MESH', 'CURVE', 'FONT') and not o.get('fundo')) or o.type == 'EMPTY': bpy.data.objects.remove(o)
    print(f'PEÇAS {len(L)} em {time.time() - t0:.0f} s', flush=True)
    for n, me, MW, tri, dd in L:  # 2.º: simplifica, dá densidade para a luz e pinta
        esc = max(abs(v) for v in MW.to_scale()); co = np.empty(len(me.vertices) * 3, 'f'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); z0, z1 = co[:, 2].min(), co[:, 2].max(); tam = float(np.linalg.norm((co.max(0) - co.min(0)))) * esc
        nt = sum(len(p.vertices) - 2 for p in me.polygons); alvo = tri or max(24, min(1500, 62 * detalhe * (1 + tam * 3.2) ** 1.12))
        if nt > alvo * 1.15 and not dd:
            t = bpy.data.objects.new('t', me); s.collection.objects.link(t); d = t.modifiers.new('d', 'DECIMATE'); d.ratio = alvo / nt; dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(t.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); bpy.data.objects.remove(t)
        me.transform(MW); MW.determinant() < 0 and me.flip_normals(); _reduz(me, dd or max(dens * .7, min(dens * 1.7, tam * .34)), alvo)
        mats = [m for m in me.materials] or [mat('branco')]; T = [_tinta(m) for m in mats]; N = len(me.loops); vi = np.empty(N, 'i'); me.loops.foreach_get('vertex_index', vi); mi = np.empty(len(me.polygons), 'i'); me.polygons.foreach_get('material_index', mi); li = np.repeat(mi, 3)
        w = np.empty(len(me.vertices) * 3, 'f'); me.vertices.foreach_get('co', w); w = w.reshape(-1, 3); M = np.array(MW.inverted()); zl = (w @ M[2, :3] + M[2, 3] - z0) / max(1e-6, z1 - z0); cor = np.ones((N, 4), 'f'); bri = np.zeros((N, 4), 'f'); antiga = me.color_attributes.get('Cor')
        if antiga is not None: A = np.empty(len(antiga.data) * 4, 'f'); antiga.data.foreach_get('color', A); A = A.reshape(-1, 4); A = A if antiga.domain == 'CORNER' else A[vi]
        for k, (c, vc, b, e) in enumerate(T):
            q = li == k
            if not q.any(): continue
            if vc and antiga is not None: cor[q, :3] = A[q, :3]
            elif callable(c): tab = np.array([c(i / 32) for i in range(33)], 'f'); x = np.clip(zl[vi[q]], 0, 1) * 32; i0 = np.minimum(x.astype(int), 31); f = (x - i0)[:, None]; cor[q, :3] = tab[i0] * (1 - f) + tab[i0 + 1] * f
            else: cor[q, :3] = c
            bri[q, 0] = b; bri[q, 1] = e
        for a in list(me.color_attributes): me.color_attributes.remove(a)
        for nome, v in (('Cor', cor), ('Bri', bri)): a = me.color_attributes.new(nome, 'FLOAT_COLOR', 'CORNER'); a.data.foreach_set('color', v.ravel())
        me.materials.clear(); G.setdefault(n, []).append(me)
    print(f'MALHAS {sum(len(m.polygons) for q in G.values() for m in q)} triângulos em {time.time() - t0:.0f} s', flush=True)
    m = bpy.data.materials.new('coze'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = 1; b.inputs['Specular IOR Level'].default_value = 0
    a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Cor'; nt.links.new(a.outputs[0], b.inputs['Base Color']); e = nt.nodes.new('ShaderNodeVertexColor'); e.layer_name = 'Bri'; sp = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(e.outputs[0], sp.inputs[0]); nt.links.new(a.outputs[0], b.inputs['Emission Color']); nt.links.new(sp.outputs[1], b.inputs['Emission Strength']); R = {}
    for n, L in G.items():
        obs = []
        for me in L: o = bpy.data.objects.new(n, me); s.collection.objects.link(o); obs.append(o)
        bpy.ops.object.select_all(action='DESELECT')
        for o in obs: o.select_set(True)
        bpy.context.view_layer.objects.active = obs[0]
        if len(obs) > 1: bpy.ops.object.join()
        o = bpy.context.view_layer.objects.active; o.data.materials.clear(); o.data.materials.append(m); o.data.polygons.foreach_set('material_index', [0] * len(o.data.polygons)); o.name = n; R[n] = (o, info[n])
        if info[n]['movel']: o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
    return R

def esconde(R, vistas, livres=()):
    """Separa o que a câmara nunca vê (fica só a fazer sombra). vistas: [(azimute, elevação)…]. Nós em livres podem rodar: só perdem o que está virado para baixo."""
    from mathutils.bvhtree import BVHTree
    t0 = time.time(); D = [Vector((math.sin(math.radians(a)) * math.cos(math.radians(e)), -math.cos(math.radians(a)) * math.cos(math.radians(e)), math.sin(math.radians(e)))) for a, e in vistas]; V, F, n0 = [], [], 0
    for n, (o, inf) in R.items():
        if inf['movel']: continue
        me = o.data; V += [v.co.copy() for v in me.vertices]; F += [tuple(i + n0 for i in p.vertices) for p in me.polygons]; n0 = len(V)
    T = BVHTree.FromPolygons(V, F, all_triangles=True); antes = depois = 0
    for n, (o, inf) in list(R.items()):
        me = o.data; fora = []; livre = inf['movel'] or n in livres
        for p in me.polygons:
            nn = p.normal
            if livre:
                if nn.z < -.62: fora.append(p.index)
                continue
            c = p.center; pts = None; ve = False
            for d in D:
                if nn.dot(d) < -.08: continue
                pts = pts or [c, *(me.vertices[i].co.lerp(c, .12) for i in p.vertices)]
                if any(T.ray_cast(q + nn * .004 + d * .004, d, 40)[0] is None for q in pts): ve = True; break
            if not ve: fora.append(p.index)
        antes += len(me.polygons); depois += len(me.polygons) - len(fora)
        if not fora: continue
        s = set(fora); r = o.copy(); r.data = me.copy(); r.name = n + '_oculto'; bpy.context.scene.collection.objects.link(r)
        for ob, tira in ((o, True), (r, False)):
            bm = bmesh.new(); bm.from_mesh(ob.data); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[f for f in bm.faces if (f.index in s) == tira], context='FACES'); bm.to_mesh(ob.data); bm.free()
    print(f'À VISTA {depois} de {antes} triângulos em {time.time() - t0:.0f} s', flush=True)

def coze(R, amostras=256):
    s = bpy.context.scene; s.cycles.samples = amostras; s.cycles.use_adaptive_sampling = False; s.cycles.use_denoising = False; s.cycles.diffuse_bounces = 3; s.cycles.max_bounces = 4
    for n, (o, _) in R.items():
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; a = o.data.color_attributes.new('Luz', 'FLOAT_COLOR', 'CORNER'); o.data.color_attributes.active_color = o.data.color_attributes['Luz']; o.data.color_attributes.render_color_index = 0
        t0 = time.time(); bpy.ops.object.bake(type='COMBINED', pass_filter={'DIRECT', 'INDIRECT', 'DIFFUSE', 'EMIT'}, target='VERTEX_COLORS'); print(f'LUZ {n} {time.time() - t0:.0f} s', flush=True)

def _arruma(luz, cor, tri, minimo=.17, voltas=30, alisa=2):
    """Vértices enterrados noutras peças ficam pretos: herdam a luz dos vizinhos. Depois alisa um pouco o grão."""
    n = len(luz); E = luz / np.maximum(cor, .03); a = np.concatenate([tri[:, [0, 1]], tri[:, [1, 2]], tri[:, [2, 0]]]); a = np.concatenate([a, a[:, ::-1]]); L = E @ [.2126, .7152, .0722]; ok = L > minimo
    def viz(peso): w = peso[a[:, 1]]; t = np.bincount(a[:, 0], weights=w, minlength=n); return np.stack([np.bincount(a[:, 0], weights=w * E[a[:, 1], i], minlength=n) for i in range(3)], 1), t
    for _ in range(voltas):
        if ok.all(): break
        S, t = viz(ok.astype(float)); novo = ~ok & (t > 0)
        if not novo.any(): break
        E[novo] = S[novo] / t[novo, None] * .97; ok |= novo
    for _ in range(alisa): S, t = viz(np.ones(n)); q = t > 0; E[q] = .5 * E[q] + .5 * S[q] / t[q, None]
    return E * np.maximum(cor, .03)

def grava(R, ficheiro, extra=None):
    """Formato: [n.º de bytes do JSON (uint32)] JSON, depois, por nó: posições uint16×3, normais int8×3, cor uint8×3, brilho uint8, índices uint16/32. Tudo em deflate-raw. Sem coze() antes, vai a cor das peças sem luz."""
    nos, partes, tot = [], [], [0, 0]
    for n, (o, inf) in R.items():
        me = o.data; N = len(me.loops); vi = np.empty(N, 'i'); me.loops.foreach_get('vertex_index', vi); P = np.empty(len(me.vertices) * 3, 'f'); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3)[vi] - np.array(inf['piv'], 'f'); nn = np.empty(N * 3, 'f'); me.corner_normals.foreach_get('vector', nn); nn = nn.reshape(-1, 3)
        L = np.empty(N * 4, 'f'); crua = 'Luz' not in me.color_attributes; me.color_attributes['Cor' if crua else 'Luz'].data.foreach_get('color', L); L = L.reshape(-1, 4)[:, :3]; B = np.empty(N * 4, 'f'); me.color_attributes['Bri'].data.foreach_get('color', B); B = B.reshape(-1, 4)[:, 0]; C0 = np.empty(N * 4, 'f'); me.color_attributes['Cor'].data.foreach_get('color', C0); C0 = C0.reshape(-1, 4)[:, :3]
        P = P[:, [0, 2, 1]] * [1, 1, -1]; nn = nn[:, [0, 2, 1]] * [1, 1, -1]  # eixos da app: Y para cima
        mi, ma = P.min(0), P.max(0); pq = np.round((P - mi) / np.maximum(ma - mi, 1e-6) * 65535).astype(np.uint32); nq = np.round(nn * 127).astype(np.int32); chave = np.concatenate([vi[:, None], np.round(nn * 9).astype(int), np.round(C0 * 40).astype(int)], 1); _, prim, inv = np.unique(chave, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); K = len(prim); q = np.bincount(inv, minlength=K)[:, None]
        media = np.stack([np.bincount(inv, weights=L[:, i], minlength=K) for i in range(3)], 1) / q; idx = inv.reshape(-1, 3); media = media if crua else _arruma(media, C0[prim], idx); cor = np.clip(np.round((_srgb if crua else _neutro)(media) * 255), 0, 255).astype(np.uint8); nn2 = np.stack([np.bincount(inv, weights=nn[:, i], minlength=K) for i in range(3)], 1); nn2 /= np.maximum(np.linalg.norm(nn2, axis=1, keepdims=True), 1e-6)
        idx = idx[(idx[:, 0] != idx[:, 1]) & (idx[:, 1] != idx[:, 2]) & (idx[:, 0] != idx[:, 2])]; ordem = np.full(K, -1); f = idx.ravel(); u, pr = np.unique(f, return_index=True); seq = u[np.argsort(pr)]; ordem[seq] = np.arange(len(seq)); f = ordem[f]; prim = prim[seq]; K = len(seq)  # vértices pela ordem de uso
        larg = 4 if K > 65535 else 2; nos.append(dict(n=n, v=K, i=len(f), b=larg, min=[round(float(x), 5) for x in mi], max=[round(float(x), 5) for x in ma], piv=[round(float(x), 5) for x in (inf['piv'][0], inf['piv'][2], -inf['piv'][1])], **({'pai': inf['pai']} if inf['pai'] else {}))); tot[0] += K; tot[1] += len(f) // 3
        dif = np.diff(pq[prim].astype(np.int64), axis=0, prepend=np.zeros((1, 3), np.int64)) & 0xFFFF  # diferenças entre vértices seguidos: comprime muito melhor
        di = np.diff(f.astype(np.int64), prepend=0) & (0xFFFFFFFF if larg == 4 else 0xFFFF); partes += [dif.astype('<u2').T.tobytes(), np.round(nn2[seq] * 127).astype(np.int8).T.tobytes(), cor[seq].T.tobytes(), np.clip(np.round(B[prim] * 255), 0, 255).astype(np.uint8).tobytes(), di.astype('<u4' if larg == 4 else '<u2').tobytes()]
    j = json.dumps(dict(nos=nos, **(extra or {})), separators=(',', ':'), ensure_ascii=False).encode(); z = zlib.compressobj(9, zlib.DEFLATED, -15); d = z.compress(struct.pack('<I', len(j)) + j + b''.join(partes)) + z.flush(); os.makedirs(os.path.dirname(ficheiro), exist_ok=True); open(ficheiro, 'wb').write(d)
    print(f'GRAVADO {ficheiro}: {len(d) / 1e6:.2f} MB, {tot[0]} vértices, {tot[1]} triângulos,', ', '.join(f"{n['n']} {n['i'] // 3}" for n in nos))
