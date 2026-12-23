"""Tira o corte ao zero da Atkinson Hyperlegible Next (OFL 1.1, permite alterações).

Um zero cortado confunde-se com o Ø (conjunto vazio) e não é o zero que se aprende a escrever na escola.
O contorno de fora fica igual; as duas metades de dentro passam a uma oval só, em todas as grossuras da letra variável.
Corre-se uma vez:  python -I estudio/zero_simples.py
"""
import os
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates
from fontTools.varLib.iup import iup_delta
from fontTools.varLib.models import supportScalar

PASTA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app', 'letras')


def caixa(p):
    xs, ys = [x for x, _ in p], [y for _, y in p]
    return min(xs), min(ys), max(xs), max(ys)


def oval(fora, dentro):
    """O contorno de fora encolhido até à caixa dos dois buracos, percorrido ao contrário."""
    a, b = caixa(fora), caixa(dentro)
    f = lambda p: (b[0] + (p[0] - a[0]) * (b[2] - b[0]) / (a[2] - a[0]), b[1] + (p[1] - a[1]) * (b[3] - b[1]) / (a[3] - a[1]))
    return [f(p) for p in reversed(fora)]


def sem_corte(t, nome):
    glifo, gvar = t['glyf'][nome], t['gvar'].variations[nome]
    pts, fins, marcas = glifo.getCoordinates(t['glyf'])
    if len(fins) != 3:
        return False
    n0, pts, marcas = fins[0] + 1, list(pts), list(marcas)
    fant = list(t['glyf']._getPhantomPoints(nome, t['hmtx'].metrics))
    cheio = [iup_delta(list(v.coordinates), pts + fant, fins + [len(pts) + i for i in range(4)]) if None in v.coordinates else list(v.coordinates) for v in gvar]
    def em(loc):
        o = [list(p) for p in pts]
        for v, d in zip(gvar, cheio):
            k = supportScalar(loc, v.axes)
            if k:
                for i in range(len(pts)):
                    o[i][0] += k * d[i][0]; o[i][1] += k * d[i][1]
        return [tuple(p) for p in o]
    base = oval(pts[:n0], pts[n0:])
    # deltas novos da oval, por ordem crescente de distância ao centro (as regiões de fora somam-se às de dentro)
    feitos = []
    for v, d in sorted(zip(gvar, cheio), key=lambda q: sum(abs(a[1]) for a in q[0].axes.values())):
        loc = {e: a[1] for e, a in v.axes.items()}; q = em(loc); alvo = oval(q[:n0], q[n0:])
        jaz = [(sum(supportScalar(loc, w.axes) * dd[i][0] for w, dd in feitos), sum(supportScalar(loc, w.axes) * dd[i][1] for w, dd in feitos)) for i in range(n0)]
        novo = [(alvo[i][0] - base[i][0] - jaz[i][0], alvo[i][1] - base[i][1] - jaz[i][1]) for i in range(n0)]
        feitos.append((v, novo)); v.coordinates = [(round(x), round(y)) for x, y in d[:n0] + novo + d[len(pts):]]
    glifo.coordinates = GlyphCoordinates([(round(x), round(y)) for x, y in pts[:n0] + base])
    glifo.flags = type(glifo.flags)(marcas[:n0] + marcas[:n0][::-1]); glifo.endPtsOfContours = [n0 - 1, 2 * n0 - 1]; glifo.numberOfContours = 2
    if hasattr(glifo, 'program'):
        glifo.program.fromBytecode(b'')
    glifo.recalcBounds(t['glyf'])
    return True


for f in ('atkinson-hyperlegible-next-latin.woff2', 'atkinson-hyperlegible-next-latin-i.woff2'):
    c = os.path.join(PASTA, f); t = TTFont(c); t['gvar'].ensureDecompiled(); feitos = [n for n in t.getGlyphOrder() if n.split('.')[0] == 'zero' and sem_corte(t, n)]
    if feitos:
        for r in t['name'].names:
            if r.nameID in (1, 3, 4, 6, 16):
                r.string = r.toUnicode().replace('Atkinson Hyperlegible Next', 'EscolaPlay Texto').replace('AtkinsonHyperlegibleNext', 'EscolaPlayTexto')
        t.flavor = 'woff2'; t.save(c)
    print(f, 'alterado:' if feitos else 'já estava', *feitos)
