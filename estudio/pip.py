# O Pip articulado dos filmes: corpo, folha, braços, olhos e três bocas em nós à parte, sem luz cozida → estudio/filmes/pip.bin
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from exporta import *
nova('branco'); [bpy.data.objects.remove(o) for o in list(bpy.context.scene.objects)]
with no('corpo'):
    for d in (1, -1): esfera(d * .2, -.05, .07, .15, '#EA9A0B', esc=(1, 1.25, .62))
    torno([(0, .06), (.3, .07), (.47, .22), (.54, .5), (.53, .85), (.46, 1.1), (.3, 1.26), (0, 1.32)], cor=mat(grad=('#F9AE22', '#FFE98F', '#FFD04A'), rug=.45, coat=.35))
    torno([(.02, -.09), (.42, -.09), (.525, -.05), (.54, .02), (.47, .18), (.3, .31), (0, .37)], z=1.17, cor=mat(grad=('#16A34A', '#5EE88B'), rug=.5, coat=.3), rot=(4, 0, 0))
    esfera(-.2, -.4, 1.36, .065, '#BBF7D0', esc=(1, .5, .8)); esfera(.13, -.43, 1.31, .045, '#BBF7D0', esc=(1, .5, .8))
    for d in (1, -1): esfera(d * .35, -.41, .63, .075, '#FF9EC0', esc=(1, .35, .65), rot=(0, 0, d * 32), rug=.8, coat=0)
    with no('folha', 0, 0, 1.5):
        tubo([(0, 0, .02), (.02, 0, .13)], .025, 'verdee')
        with grupo(.02, 0, .11, (0, -30, 0)): esfera(.12, 0, 0, .125, '#5EE88B', esc=(1, .5, .3))
        with grupo(.02, 0, .11, (0, 205, 0)): esfera(.09, 0, 0, .1, '#34D17A', esc=(1, .5, .3))
    for n, d in (('bracoe', 1), ('bracod', -1)):
        with no(n, d * .5, -.02, .72): tubo([(0, 0, 0), (d * .05, 0, -.16), (d * .06, -.02, -.33)], .1, '#FBB724', raios=[.85, 1, 1.12])
    with no('olhos', 0, -.465, .85): olhos(.2, 0, 0, .17)
    with no('olhosf', 0, -.465, .85): olhos(.2, 0, 0, .17, piscar=True)
    for i, b in enumerate(('sorriso', 'riso_grande', 'aberta')):
        with no(f'boca{i}', 0, -.525, .6): boca(b, 0, 0)
R = junta(.3, 3.2); grava(R, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'filmes', 'pip.bin'))
