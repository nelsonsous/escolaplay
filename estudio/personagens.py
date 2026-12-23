# O Pip e os avatares: imagens com fundo transparente em media/personagens/.
#   python -I estudio/personagens.py [--rascunho] [ids…]
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from brinquedos import *

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def pip_ola(): pip(bra=(28, 150), bs='riso_grande', rot=(0, 0, 8))
def pip_feliz():
    pip(z=.16, bra=(150, 150), bs='riso_grande', piscar=True)
    for x, z, s, c in ((-1.0, 1.75, .13, 'amarelo'), (1.02, 1.9, .16, 'coral'), (-.86, .7, .09, 'azul'), (.98, .75, .1, 'verde')): estrela(x, 0, z, s, c)
def pip_pensa():
    pip(bra=(20, 38), frente=(0, 112), bs='pensa', olhar=(.8, .9), rot=(0, 0, -8))
    for x, z, r in ((.72, 1.62, .05), (.88, 1.8, .08), (1.12, 2.05, .15)): esfera(x, -.05, z, r, 'gelo')
def pip_triste(): pip(bra=(8, 8), bs='triste', olhar=(0, -.9), rot=(6, 0, 6))
def pip_le():
    pip(bra=(6, 6), frente=(58, 58), bs='sorriso', olhar=(0, -1)); livro(0, -.86, .34, .42, 'coral', rot=(38, 0, 0))
def pip_aponta(): pip(bra=(100, 24), bs='aberta', olhar=(1, .1), rot=(0, 0, 14))
def pip_lupa():
    pip(bra=(20, 40), frente=(0, 85), bs='sorriso', olhar=(-.9, 0), rot=(0, 0, 10))
    with grupo(-.72, -.6, .72, (0, -10, 10)): toro(0, 0, .22, .2, .035, 'azul', rot=(90, 0, 0)); cilindro(0, 0, -.32, .04, .34, 'madeirae'); cilindro(0, .012, .22, .19, .02, 'gelo', rot=(90, 0, 0), transm=.9, rug=.02)
def pip_taca():
    pip(bra=(135, 135), bs='riso_grande', piscar=True)
    with grupo(0, -.1, 1.8, esc=.62):
        torno([(0, 0), (.3, 0), (.3, .08), (.08, .16), (.07, .32), (.34, .55), (.42, .95), (.38, .95), (.28, .6), (0, .42)], cor='amarelo', metal=.7, rug=.22, sss=0)
        for d in (1, -1): toro(d * .43, 0, .72, .16, .035, 'amarelo', rot=(90, 0, 0), metal=.7, rug=.22, sss=0)
def pip_dorme():
    pip(bra=(12, 12), bs='pensa', piscar=True, rot=(0, 12, 0))
    for i, (x, z, s) in enumerate(((.72, 1.62, .2), (.95, 1.9, .27), (1.24, 2.24, .36))): texto('z', s * 1.5, 'azulc', x, 0, z)
def pip_escreve():
    pip(bra=(18, 46), frente=(0, 80), bs='sorriso', olhar=(-.6, -.6), rot=(0, 0, 8)); lapis(-.98, -.62, .28, .7, 'coral', rot=(12, 24, 0), r=.075)


def bicho(cor, cor2='branco', cor3=None, orelha='redonda', focinho=True, bra=(24, 24), nariz='preto', bs='sorriso', grad=None, barriga=True, olho=.155, zo=.86, extra=None):
    """Figura de vinil: o mesmo corpo do Pip com outra pele."""
    corpo = mat(grad=grad, rug=.45, coat=.35, sss=.08) if grad else cor
    for d in (1, -1): esfera(d * .21, -.06, .07, .16, cor3 or cor, esc=(1, 1.25, .62))
    torno([(0, .06), (.3, .07), (.48, .22), (.55, .5), (.56, .85), (.5, 1.14), (.33, 1.34), (0, 1.42)], cor=corpo)
    if barriga: esfera(0, -.1, .42, .43, cor2, esc=(.86, 1.02, .8))
    for i, d in enumerate((1, -1)):
        with grupo(d * .5, -.02, .66, (0, -d * bra[i], 0)): tubo([(0, 0, 0), (d * .05, 0, -.15), (d * .06, -.02, -.3)], .1, cor3 or cor, raios=[.85, 1, 1.12])
    for d in (1, -1):
        if orelha == 'redonda': esfera(d * .38, .02, 1.36, .17, cor3 or cor, esc=(1, .6, 1)); esfera(d * .38, -.06, 1.36, .1, cor2, esc=(1, .5, 1))
        if orelha == 'bico':
            with grupo(d * .33, .02, 1.2, (0, d * 16, 0)):
                cone(0, 0, 0, .2, .46, cor, bis=.05, n=32); cone(0, -.09, .03, .11, .3, cor3 or cor2, bis=.03, n=32)
        if orelha == 'coelho':
            with grupo(d * .2, .03, 1.3, (0, d * 9, 0)): esfera(0, 0, .36, .15, cor, esc=(1, .6, 2.7)); esfera(0, -.06, .36, .085, cor2, esc=(1, .5, 3.4))
    if focinho: esfera(0, -.47, .66, .17, cor2, esc=(1.25, .7, .85)); esfera(0, -.6, .73, .05, nariz, esc=(1.3, .7, .9), rug=.15); boca(bs, -.585, .625, .08)
    olhos(.21, -.46, zo, olho)
    for d in (1, -1): esfera(d * .39, -.42, .68, .07, '#FF9EC0', esc=(1, .35, .65), rot=(0, 0, d * 34), rug=.8, coat=0)
    if extra: extra()


def av_raposa():
    bicho('#FF7A2F', 'branco', '#3B2A2A', 'bico')
    tubo([(.3, .4, .25), (.75, .45, .4), (.92, .4, .85)], .2, '#FF7A2F', raios=[.5, 1.15, .7]); esfera(.93, .4, .98, .13, 'branco')
def av_gato():
    bicho('#8C93A8', 'branco', '#F7A9C0', 'bico'); tubo([(.3, .4, .2), (.8, .4, .3), (.86, .38, .9), (.7, .36, 1.15)], .08, '#8C93A8')
    for d in (1, -1):
        for i in (0, 1): tubo([(d * .2, -.58, .66 - i * .06), (d * .5, -.55, .7 - i * .1)], .008, 'preto')
def av_panda():
    bicho('branco', 'branco', '#2B3245', 'redonda', barriga=False)
    for d in (1, -1): esfera(d * .23, -.43, .84, .2, '#2B3245', esc=(.9, .45, 1.15), rot=(0, d * 20, 0))
    esfera(0, .02, .3, .52, 'branco')
def av_coelho(): bicho('#F7EDE6', '#FFC2D4', orelha='coelho', nariz='#F0569E', barriga=False); esfera(0, .52, .32, .16, 'branco')
def av_urso(): bicho('#A8683A', '#F1CFA6', orelha='redonda')
def av_coala():
    bicho('#9FB0C6', '#EEF3F9', orelha='x', focinho=False)
    for d in (1, -1): esfera(d * .5, .02, 1.28, .26, '#9FB0C6', esc=(1, .55, 1)); esfera(d * .5, -.08, 1.28, .17, '#F7C9D8', esc=(1, .5, 1))
    esfera(0, -.55, .74, .1, 'preto', esc=(.95, .7, 1.35), rug=.2); boca('sorriso', -.55, .52, .1)
def av_pinguim():
    bicho('#2F3E63', 'branco', '#FFB02E', orelha='x', focinho=False, bra=(18, 18)); esfera(0, -.24, .8, .4, 'branco', esc=(1, .8, .75)); olhos(.19, -.52, .88, .13)
    cone(0, -.56, .72, .1, .24, '#FFB02E', rot=(100, 0, 0), bis=.03, n=32)
def av_coruja():
    bicho('#7B5BD6', '#D9CBFF', '#FFB02E', 'bico', focinho=False)
    for d in (1, -1): esfera(d * .22, -.42, .9, .24, '#EFE8FF', esc=(1, .4, 1)); 
    olhos(.22, -.52, .9, .17); cone(0, -.54, .74, .075, .17, '#FFB02E', rot=(130, 0, 0), bis=.02, n=32)
    for i in range(3):
        for j in range(3 - i % 2): esfera((j - (2 - i % 2) / 2) * .19, -.51 + i * .02, .32 + i * .13, .06, '#A98BF0', esc=(1, .4, .7))
def av_dragao():
    bicho('#2FBF8F', '#F9F0B8', '#1E8F6A', 'x')
    for d in (1, -1):
        with grupo(d * .26, .02, 1.3, (0, d * 22, 0)): cone(0, 0, 0, .09, .34, '#FFD166', bis=.03, n=32)
        with grupo(d * .42, .35, .72, (0, 0, d * -24)): forma([(0, 0), (d * .62, .42), (d * .5, .08), (d * .62, -.12), (d * .36, -.1), (d * .3, -.3), (d * .1, -.18)][::int(d)], .07, '#FF8A5C', r=.03, rot=(90, 0, 0))
    for i in range(4): cone(0, .1 + i * .13, 1.36 - i * .16, .09, .18, '#FF8A5C', bis=.02, n=24, rot=(-20 - i * 18, 0, 0))
def av_unicornio():
    bicho('#FFFFFF', '#FBE9FF', '#E9C8FF', 'bico', nariz='#F0569E'); cone(0, -.2, 1.34, .1, .52, '#FFD166', bis=.03, n=32, rot=(12, 0, 0), metal=.3, rug=.25)
    for i, c in enumerate(('#FF7BAC', '#FFC145', '#6FD6FF', '#A98BF0', '#7BE0A0')): tubo([(-.02 + i * .03, -.12 + i * .1, 1.42 - i * .02), (.28 + i * .06, .02 + i * .1, 1.3), (.5 + i * .02, .1 + i * .08, .9 - i * .05)], .085, c, raios=[.8, 1.1, .4])
def av_axolote():
    bicho('#FFA6C1', '#FFD9E5', '#FF7FA6', 'x', focinho=False, zo=.92)
    boca('sorriso', -.56, .74, .15)
    for d in (1, -1):
        for a in (-16, 14, 44):
            with grupo(d * .47, .04, 1.05, (0, -d * a, 0)): tubo([(0, 0, 0), (d * .2, 0, .03), (d * .4, 0, .1)], .06, '#F0569E', raios=[1.1, 1, .5])
def av_robo():
    for d in (1, -1): cilindro(d * .22, -.02, 0, .14, .16, 'cinzae', bis=.04)
    caixa(0, 0, .14, .86, .66, .6, '#7FB7FF', r=.14); caixa(0, 0, .78, 1.02, .78, .66, '#A9D0FF', r=.18); caixa(0, -.36, .88, .8, .1, .44, '#152238', r=.12, rug=.15)
    for d in (1, -1): esfera(d * .19, -.41, 1.12, .085, '#7CFFCB', esc=(1, .4, 1.2), emis=2.2); cilindro(d * .5, 0, 1.02, .13, .1, '#FF9F1C', rot=(0, d * 90, 0), bis=.03); tubo([(d * .44, 0, .6), (d * .6, 0, .45), (d * .62, -.04, .26)], .07, 'cinza'); esfera(d * .62, -.04, .22, .1, '#FF9F1C')
    tubo([(-.1, -.415, .98), (0, -.42, .955), (.1, -.415, .98)], .018, '#7CFFCB', emis=2.2); cilindro(0, 0, 1.42, .025, .2, 'cinza'); esfera(0, 0, 1.68, .085, 'coral', emis=.6)
    for i, c in enumerate(('coral', 'amarelo', 'verde')): esfera(-.18 + i * .18, -.34, .46, .055, c)
def av_tartaruga():
    bicho('#8FD16A', '#F4F0C4', '#6DB24B', 'x', focinho=False); boca('sorriso', -.55, .64, .13); esfera(0, .22, .6, .58, '#B4703C', esc=(1, .75, .95))
    for a in range(5): esfera(.36 * math.cos(a * 1.256), .56, .62 + .33 * math.sin(a * 1.256), .13, '#D99A5B', esc=(1, .6, 1))


TUDO = {k[3:] if k.startswith('av_') else k.replace('_', '-'): v for k, v in list(globals().items()) if (k.startswith('pip_') or k.startswith('av_')) and callable(v)}
if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]; r = '--rascunho' in sys.argv
    for k, f in TUDO.items():
        if a and k not in a: continue
        nova('branco', transparente=True, luz=1.05); f(); camara((0, 0, .98), 11, 8, 0, 90); bpy.context.scene.render.resolution_x = bpy.context.scene.render.resolution_y = 480; enquadra(.03)
        fotografa(os.path.join(RAIZ if not r else os.environ.get('SAIDA', '/tmp'), 'media/personagens', k + '.webp'), *((260, 260, 12) if r else (480, 480, 64)))
