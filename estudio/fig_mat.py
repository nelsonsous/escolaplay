# Figuras de Matemática do 3.º e do 7.º ano: sólidos, frações, medidas, ângulos, balanças, polígonos e dados.
from figuras import *
from figuras import _obj_, _bm_
from personagens import av_raposa, av_coelho, av_pinguim, av_tartaruga, av_panda, av_urso, av_gato, av_axolote

LISO = dict(rug=.6, coat=.15, sss=0)


def chapa(pts, cor, z=0, a=.25, r=.03, **k):
    """Peça deitada no chão: pontos (x, y)."""
    return forma(pts, a, cor, r=r, z=z, **k)


def plano(pts, cor, x=0, z=0, y=0, a=.16, r=.025, **k):
    """Peça em pé, de frente: pontos (x, z)."""
    return forma(pts, a, cor, r=r, x=x, y=y, z=z, rot=(90, 0, 0), **k)


def arco(cx, cz, r0, r1, a0, a1, n=24):
    A = [math.radians(a0 + (a1 - a0) * i / n) for i in range(n + 1)]
    return [(cx + r1 * math.cos(a), cz + r1 * math.sin(a)) for a in A] + [(cx + r0 * math.cos(a), cz + r0 * math.sin(a)) for a in A[::-1]]


def setor(cx, cy, r, a0, a1, n=24): return [(cx, cy)] + [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


# ---------- sólidos ----------
def piramide(x, y, l, a, cor, rot=20):
    with grupo(x, y, 0, (0, 0, rot)): cilindro(0, 0, 0, l * .707, a, cor, r2=.01, n=4, bis=.025, rot=(0, 0, 45))


def prisma(x, y, l, c, cor, rot=35, **k):
    """Prisma triangular deitado, com um topo triangular virado para a câmara."""
    with grupo(x, y, 0, (0, 0, rot)): corte([(-l / 2, 0), (l / 2, 0), (0, l * .866)], c, cor, y=-c / 2, r=.025, **k)


@figura('solidos-dia-a-dia', 'Sete objetos numa mesa: lata, chapéu de festa, pirâmide de brincar, caixa de chocolates triangular, dado, bola e caixa de sapatos.', fundo='#CFE3FF', elev=43, margem=.07)
def _():
    caixa(0, 0, -.16, 6.2, 4.0, .16, '#D9A066', r=.06, **LISO)
    x, y = -2.3, .95  # lata
    cilindro(x, y, 0, .45, 1.15, '#C9D2DE', metal=.7, rug=.3, sss=0, bis=.03); cilindro(x, y, .14, .462, .85, 'coral', bis=.008); cilindro(x, y, .42, .466, .3, 'creme', bis=.008)
    for z in (.02, 1.11): toro(x, y, z + .02, .43, .028, '#C9D2DE', metal=.7, rug=.3)
    x, y = -.8, 1.1  # chapéu
    cone(x, y, 0, .6, 1.5, 'violeta', bis=.02)
    for z in (.28, .68, 1.06): toro(x, y, z, .6 * (1 - z / 1.5) + .017, .045, 'amarelo')
    esfera(x, y, 1.52, .11, 'rosa')
    piramide(.75, 1.05, 1.15, 1.2, 'turq')
    prisma(2.3, .9, .85, 1.35, 'ocre', rot=38)
    with grupo(2.3, .9, 0, (0, 0, 38)):
        for s in (-1, 1): plano([(s * .29, .15), (s * .18, .34), (s * .02, .06), (s * .2, .06)], 'creme', y=-.69, a=.04, r=.008)
    dado(-1.6, -1.15, 0, .8, 'branco', 'tinta', (0, 0, 28), (5, 4, 6))
    bola(-.05, -1.2, 0, .48)
    with grupo(1.6, -1.15, 0, (0, 0, -22)): caixa(0, 0, 0, 1.45, .82, .46, 'azul', r=.02); caixa(0, 0, .42, 1.53, .9, .17, 'azule', r=.025)
    parte('cilindro', 'cilindro', (-2.3, .45, .6), 'A lata tem duas bases redondas iguais.')
    parte('cubo', 'cubo', (-1.6, -1.2, .82), 'O dado tem seis faces quadradas iguais.')
    parte('esfera', 'esfera', (-.05, -1.7, .5), 'A bola é toda redonda e rola para qualquer lado.')
    parte('cone', 'cone', (-.8, .65, .5), 'O chapéu de festa tem uma base redonda e uma ponta.')
    parte('paralelepipedo', 'paralelepípedo', (1.6, -1.2, .6), 'A caixa de sapatos tem seis faces retangulares.')
    with grupo(2.3, .9, 0, (0, 0, 38)): parte('prisma', 'prisma triangular', (0, -.72, .3), 'A caixa de chocolates tem duas bases em triângulo.')
    with grupo(.75, 1.05, 0, (0, 0, 20)): parte('piramide', 'pirâmide', (0, -.34, .48), 'Tem uma base e faces em triângulo que se juntam.')


@figura('solidos-blocos', 'Sete blocos de madeira separados: cilindro, cone, pirâmide, prisma triangular, cubo, esfera e paralelepípedo.', fundo='#DDF6E5', elev=43, margem=.07)
def _():
    A, B, C_ = '#E3AA66', '#B9773F', '#F2CD92'; m = dict(rug=.55, coat=.2, grao=.06)
    cilindro(-2.3, .95, 0, .48, 1.15, B, bis=.035, **m); cone(-.8, 1.1, 0, .6, 1.4, A, bis=.025, **m); piramide(.75, 1.05, 1.15, 1.2, C_); prisma(2.3, .9, .95, 1.3, B, rot=38, **m)
    with grupo(-1.6, -1.15, 0, (0, 0, 28)): caixa(0, 0, 0, .85, .85, .85, A, r=.035, **m)
    esfera(-.05, -1.2, .5, .5, C_, **m)
    with grupo(1.6, -1.15, 0, (0, 0, -22)): caixa(0, 0, 0, 1.55, .8, .6, A, r=.035, **m)
    parte('cilindro', 'cilindro', (-2.3, .45, .6), 'Duas bases redondas iguais e uma superfície curva.')
    parte('cubo', 'cubo', (-1.6, -1.2, .87), 'Seis faces quadradas iguais.')
    parte('esfera', 'esfera', (-.05, -1.7, .55), 'É redonda por todos os lados e não tem faces.')
    parte('cone', 'cone', (-.8, .65, .5), 'Uma base redonda, uma superfície curva e um vértice.')
    parte('paralelepipedo', 'paralelepípedo', (1.6, -1.2, .62), 'Seis faces retangulares, iguais duas a duas.')
    with grupo(2.3, .9, 0, (0, 0, 38)): parte('prisma', 'prisma triangular', (0, -.68, .35), 'Duas bases em triângulo e três faces retangulares.')
    with grupo(.75, 1.05, 0, (0, 0, 20)): parte('piramide', 'pirâmide', (0, -.34, .48), 'Uma base e faces em triângulo que se juntam num ponto.')


@figura('faces-arestas-vertices', 'Um cubo claro com uma face pintada a amarelo, uma aresta a vermelho e um vértice assinalado a azul.', fundo='#E6DDFF', elev=26, margem=.09)
def _():
    s = 2.0; h = s / 2
    with grupo(0, 0, 0, (0, 0, 32)):
        caixa(0, 0, 0, s, s, s, '#F6F8FC', r=.015, **LISO)
        V = [(a * h, b * h, c * s) for a in (-1, 1) for b in (-1, 1) for c in (0, 1)]
        for i, p in enumerate(V):
            for q in V[i + 1:]:
                if sum(abs(u - v) > .1 for u, v in zip(p, q)) == 1: tubo([p, q], .022, 'cinzae', suave=False)
        plano([(-h + .07, .07), (h - .07, .07), (h - .07, s - .07), (-h + .07, s - .07)], 'amarelo', y=-h, a=.03, r=.008)
        tubo([(h, -h, 0), (h, -h, s)], .085, 'coral', suave=False)
        esfera(-h, -h, s, .17, 'azul')
        parte('face', 'face', (0, -h - .06, h), 'Cada superfície plana do cubo; são seis.')
        parte('aresta', 'aresta', (h + .06, -h - .08, h), 'Segmento onde duas faces se encontram; o cubo tem doze.')
        parte('vertice', 'vértice', (-h, -h - .18, s), 'Ponto onde se juntam três arestas; são oito.')


@figura('material-mab', 'Material de base dez: um cubo do milhar, uma placa da centena, uma barra da dezena e um cubinho da unidade.', fundo='#FFEFCF', elev=21, azim=-14, margem=.07)
def _():
    s = .17
    mab(-1.85, .2, 0, 10, 10, 10, s, 'verde'); mab(.15, 0, 0, 10, 1, 10, s, 'azul'); mab(1.55, 0, 0, 1, 1, 10, s, 'coral'); mab(2.3, 0, 0, 1, 1, 1, s, 'amarelo')
    parte('milhar', 'milhar', (-1.85, -.67, .85), 'Cubo grande: 10 placas, ou seja, 1000 unidades.')
    parte('centena', 'centena', (.15, -.1, .85), 'Placa: 10 barras, ou seja, 100 unidades.')
    parte('dezena', 'dezena', (1.55, -.1, .85), 'Barra: 10 cubinhos, ou seja, 10 unidades.')
    parte('unidade', 'unidade', (2.3, -.1, .09), 'Cubinho: a peça mais pequena, vale 1.')


# ---------- frações ----------
@figura('pizza-oitavos', 'Pizza cortada em 8 fatias iguais: 3 fatias foram puxadas para fora e 5 ficam juntas.', fundo='#FFDFD3', elev=55)
def _():
    cilindro(0, 0, -.12, 1.62, .12, 'madeira', bis=.05, n=128, rug=.7)
    for i in range(8): fatia(i * 45, i * 45 + 45, 1.4, .0, .62 if i in (5, 6, 7) else .02)
    d = lambda a, r: (r * math.cos(math.radians(a)), r * math.sin(math.radians(a)), .25)
    parte('parte-tomada', 'parte tomada', d(292, 1.45), 'As 3 fatias afastadas são três oitavos da pizza.')
    parte('parte-que-fica', 'parte que fica', d(112, .75), 'As 5 fatias juntas são cinco oitavos da pizza.')


@figura('chocolate-quartos', 'Tablete de chocolate com 4 filas iguais de 3 quadrados: 1 fila está separada das outras 3.', fundo='#CFE3FF', elev=52, azim=-6)
def _():
    for i in range(4):
        y = .9 - i * .6 - (.55 if i == 3 else 0)
        caixa(0, y, 0, 2.55, .59, .18, '#6B3A1F', r=.025, rug=.35)
        for j in range(3): caixa(-.83 + j * .83, y, .15, .72, .47, .14, '#8A5030', r=.07, rug=.3)
    parte('parte-tomada', 'parte tomada', (0, -1.45, .3), 'A fila separada é um quarto da tablete.')
    parte('parte-que-fica', 'parte que fica', (0, .3, .3), 'As 3 filas juntas são três quartos da tablete.')


@figura('bolo-sextos', 'Bolo redondo cortado em 6 fatias iguais, cada uma com uma cereja: 4 estão no prato e 2 fora dele.', fundo='#FBE0EC', elev=45)
def _():
    torno([(0, 0), (1.2, 0), (1.42, .1), (1.38, .13), (1.15, .07), (0, .07)], cor='azulc')
    for i in range(6):
        a0 = i * 60; m = math.radians(a0 + 30); fora = i in (4, 5); d = 1.25 if fora else .02; z = 0 if fora else .08; c, s = math.cos(m), math.sin(m)
        with grupo(d * c, d * s, z):
            for r, h, a, cor in ((1.1, 0, .25, '#E9B56A'), (1.09, .24, .09, '#FFF6E6'), (1.1, .32, .2, '#E9B56A'), (1.12, .51, .11, 'rosa')): chapa(setor(0, 0, r, a0 + 1, a0 + 59), cor, h, a, .012)
            esfera(.75 * c, .75 * s, .72, .11, '#D11A3A', rug=.2)
    parte('parte-tomada', 'parte tomada', (1.75 * math.cos(math.radians(270)), 1.75 * math.sin(math.radians(270)), .65), 'As 2 fatias fora do prato são dois sextos do bolo.')
    parte('parte-que-fica', 'parte que fica', (-.05, .65, .72), 'As 4 fatias no prato são quatro sextos do bolo.')


# ---------- multiplicar e dividir ----------
@figura('grupos-iguais', 'Quatro pratos iguais, cada um com 3 bolinhos.', fundo='#DDE9FF', elev=46)
def _():
    for x, y in ((-.95, .85), (.95, .85), (-.95, -.85), (.95, -.85)):
        prato(x, y, 0, .85)
        for k, (a, b) in enumerate(((-.3, -.2), (.3, -.2), (0, .29))): cupcake(x + a, y + b, .07, 1.05, 'rosac', 'azul')


@figura('filas-colunas', 'Tabuleiro com 3 filas de 5 bolinhos; uma fila e uma coluna têm uma faixa de cor por baixo.', fundo='#FFEFCF', elev=50)
def _():
    caixa(0, 0, 0, 4.5, 3.1, .12, '#C9D2DE', r=.06, **LISO)
    caixa(0, -.75, .12, 4.3, .58, .03, 'coral', r=.012); caixa(1.44, 0, .125, .58, 2.95, .03, 'azul', r=.012)
    for i in range(3):
        for j in range(5): cupcake(-1.44 + j * .72, -.75 + i * .75, .15, 1.05, 'amareloc', 'violeta')
    parte('fila', 'fila', (-1.99, -.75, .17), 'Uma fila vai de um lado ao outro, deitada.')
    parte('coluna', 'coluna', (1.44, 1.32, .17), 'Uma coluna vai de trás para a frente.')


@figura('repartir', 'Três pratos, cada um com 4 bolachas: 12 bolachas repartidas em partes iguais.', fundo='#E3F6EA', elev=48)
def _():
    for i, x in enumerate((-1.85, 0, 1.85)):
        prato(x, 0, 0, .85, ('azulc', 'branco', 'rosac')[i])
        for j in range(4): a = math.radians(45 + 90 * j); bolacha(x + .38 * math.cos(a), .38 * math.sin(a), .07, .23)


# ---------- horas e medidas ----------
def mostrador(x, z, R, cor='coral'):
    with grupo(x, 0, z, (90, 0, 0)):
        cilindro(0, 0, -.3, R * 1.12, .3, cor, bis=.08, n=128); cilindro(0, 0, -.02, R, .06, 'branco', bis=.01, n=128); toro(0, 0, .03, R * 1.04, R * .07, cor)


def relogio_10h10(nums, tam):
    R = 1.6; z = 1.8; mostrador(0, z, R); h, m = math.radians(90 - (10 + 10 / 60) * 30), math.radians(30)
    with grupo(0, 0, z, (90, 0, 0)):
        for i in range(60):
            a = math.radians(90 - i * 6); g = i % 5 == 0; l = .15 if g else .075; r = R * .93 - l / 2
            caixa(r * math.cos(a), r * math.sin(a), .03, l, .045 if g else .018, .025, 'tinta', r=.004, rot=(0, 0, 90 - i * 6))
        for i, s in enumerate(nums, 1): a = math.radians(90 - i * 30); texto(s, tam, 'tinta', R * .73 * math.cos(a), R * .73 * math.sin(a) - tam * .35, .05, rot=(0, 0, 0), prof=.04, r=.005)
        tubo([(0, 0, .1), (R * .41 * math.cos(h), R * .41 * math.sin(h), .1)], .07, 'tinta', suave=False); tubo([(0, 0, .17), (R * .6 * math.cos(m), R * .6 * math.sin(m), .17)], .037, 'azul', suave=False)
        cilindro(0, 0, .06, .1, .17, 'amarelo', bis=.02)
    return lambda k, ang, f=1: (R * f * math.cos(math.radians(ang)), k, z + R * f * math.sin(math.radians(ang)))


@figura('relogio-parede', 'Relógio de parede a marcar 10 horas e 10 minutos, com os números de 1 a 12 e os 60 traços dos minutos.', fundo='#D5E8FF', elev=0, tam=(900, 840), chao=-3, margem=.06)
def _():
    P = relogio_10h10([str(i) for i in range(1, 13)], .27)
    parte('ponteiro-horas', 'ponteiro das horas', P(-.19, 145, .27), 'O ponteiro curto mostra as horas.')
    parte('ponteiro-minutos', 'ponteiro dos minutos', P(-.23, 30, .42), 'O ponteiro comprido mostra os minutos.')
    parte('mostrador', 'mostrador', P(-.1, 270, .4), 'Parte do relógio com os números e os traços.')


@figura('relogio-romano', 'Relógio de parede com os números romanos de I a XII, a marcar 10 horas e 10 minutos.', fundo='#FFEFCF', elev=0, tam=(900, 840), chao=-3, margem=.06)
def _():
    P = relogio_10h10(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'], .25)
    parte('curto', 'ponteiro das horas', P(-.19, 145, .27), 'O ponteiro curto mostra as horas.')
    parte('comprido', 'ponteiro dos minutos', P(-.23, 30, .42), 'O ponteiro comprido mostra os minutos.')
    for k, ang, v in (('iv', -30, 4), ('vi', 270, 6), ('ix', 180, 9), ('xii', 90, 12)):
        parte(k, k.upper(), P(-.12, ang, .53), f'Em numeração romana, {k.upper()} é o número {v}.')


@figura('corrida-ordinais', 'Oito animais em fila numa pista, todos virados para a meta, à direita: raposa, coelho, pinguim, tartaruga, panda, urso, gato e axolote, da meta para trás.', fundo='#CFE9FF', elev=16, margem=.04, tam=(1200, 520))
def _():
    caixa(0, 0, -.14, 10.6, 1.7, .14, '#D9694A', r=.04, **LISO)
    for y in (-.72, .72): caixa(0, y, 0, 10.4, .06, .012, 'branco', r=.003)
    xm = 4.75
    for i in range(3):
        for j in range(10): caixa(xm - .16 + i * .16, -.72 + j * .16, 0, .16, .16, .02, 'preto' if (i + j) % 2 else 'branco', r=.003)
    for y in (-.8, .8): cilindro(xm, y, 0, .06, 2.1, 'cinzae', bis=.02)
    for i in range(10):
        for j in range(3): caixa(xm, -.72 + i * .16, 1.55 + j * .16, .08, .16, .16, 'preto' if (i + j) % 2 else 'branco', r=.004)
    for i, (nome, f) in enumerate((('raposa', av_raposa), ('coelho', av_coelho), ('pinguim', av_pinguim), ('tartaruga', av_tartaruga), ('panda', av_panda), ('urso', av_urso), ('gato', av_gato), ('axolote', av_axolote))):
        x = 3.75 - i * 1.19
        with grupo(x, 0, 0, (0, 0, 46), .9): f()
        parte(f'p{i + 1}', nome, (x + .2, -.55, .45), ('Vai em 1.º lugar: está mais perto da meta.' if i == 0 else 'Vai em 8.º lugar: é o último.' if i == 7 else f'Vai em {i + 1}.º lugar: é o {i + 1}.º a contar da meta.'))


@figura('angulos-objetos', 'Uma tesoura aberta, um esquadro, um leque aberto e uma régua articulada esticada, cada um com o seu ângulo marcado.', fundo='#FFF0C9', elev=4, chao=-4, margem=.07)
def _():
    V = '#6B3FD4'
    x, z = -1.8, 3.0  # tesoura: 40 graus
    for s in (-1, 1):
        a = math.radians(90 + s * 20); u = (math.cos(a), math.sin(a)); n = (-u[1], u[0])
        plano([(x - .02 * n[0], z - .02 * n[1]), (x - s * .02 + u[0] * 1.5, z + u[1] * 1.5), (x + s * n[0] * .2 + u[0] * .2, z + s * n[1] * .2 + u[1] * .2), (x + s * n[0] * .15, z + s * n[1] * .15)], '#C9D2DE', y=s * .03, a=.07, r=.015, metal=.7, rug=.3, sss=0)
        e = (x - u[0] * .65, z - u[1] * .65); tubo([(x, s * .03, z), (e[0], s * .03, e[1])], .08, 'coral', suave=False)
        with grupo(e[0] - u[0] * .28, s * .03, e[1] - u[1] * .28, (90, 0, 0)): toro(0, 0, 0, .28, .09, 'coral')
    esfera(x, -.14, z, .09, 'amarelo', metal=.5, rug=.3, sss=0); plano(arco(x, z, .68, .76, 70, 110), V, y=-.12, a=.05, r=.012)
    x, z = 1.0, 2.35  # esquadro: 90 graus
    plano([(x, z), (x + 1.9, z), (x, z + 1.75)], 'turq', a=.16, furos=[[(x + .38, z + .36), (x + .38, z + .95), (x + 1.02, z + .36)]])
    for i in range(3, 8): caixa(x + i * .2, -.165, z + .02, .025, .02, .17 if i % 2 == 0 else .1, 'branco', r=.004)
    plano([(x + .08, z + .26), (x + .26, z + .26), (x + .26, z + .08), (x + .32, z + .08), (x + .32, z + .32), (x + .08, z + .32)], V, y=-.16, a=.05, r=.008)
    x, z = -1.8, .15  # leque: 120 graus
    for i in range(8): plano(arco(x, z, .55, 1.62, 30 + i * 15, 45 + i * 15, 6), ('rosa', 'rosac')[i % 2], y=(i % 2) * .03, a=.07, r=.012)
    for i in range(9):
        a = math.radians(30 + i * 15); g = i in (0, 8); tubo([(x, -.06, z), (x + (1.64 if g else 1.55) * math.cos(a), -.06, z + (1.64 if g else 1.55) * math.sin(a))], .055 if g else .018, 'madeirae', suave=False)
    esfera(x, -.12, z, .09, 'amarelo'); plano(arco(x, z, .3, .39, 33, 147), V, y=-.1, a=.05, r=.012)
    x, z = 2.0, .65  # régua articulada: 180 graus
    for s in (-1, 1):
        plano([(x, z - .14), (x + s * 1.4, z - .14), (x + s * 1.4, z + .14), (x, z + .14)][::s], 'amarelo', y=s * .03, a=.09)
        for i in range(2, 14): caixa(x + s * i * .1, s * .03 - .095, z + .13 - (.13 if i % 5 == 0 else .08), .018, .014, .13 if i % 5 == 0 else .08, 'tinta', r=.002)
    esfera(x, -.09, z, .09, 'coral'); plano(arco(x, z, .34, .42, 4, 176), V, y=-.11, a=.05, r=.012)
    parte('agudo', 'agudo', (-1.8, -.16, 3.72), 'A tesoura faz um ângulo menor do que um reto.')
    parte('reto', 'reto', (1.29, -.22, 2.64), 'O canto do esquadro mede 90 graus.')
    parte('obtuso', 'obtuso', (-1.8, -.14, .5), 'O leque abre mais do que um reto, menos que um raso.')
    parte('raso', 'raso', (2.0, -.15, 1.03), 'A régua esticada faz 180 graus, numa linha direita.')


def ananas(x, y, z, s=1):
    with grupo(x, y, z, esc=s):
        esfera(0, 0, .42, .34, '#F2A81D', esc=(1, 1, 1.28), rug=.6)
        for i in range(6):
            t = -.3 + i * .12; r = .34 * math.sqrt(max(0, 1 - (t / .435) ** 2))
            for j in range(12): a = (j + (i % 2) * .5) * math.pi / 6; esfera(r * math.cos(a), r * math.sin(a), .42 + t, .055, '#D98612', rug=.7, n=14)
        for n, inc, c, h in ((7, 48, .36, .8), (6, 27, .45, .82), (3, 9, .5, .84)):
            for j in range(n):
                with grupo(0, 0, h, (0, 0, j * 360 / n + inc)): tubo([(.03, 0, 0), (c * math.sin(math.radians(inc)) * .75, 0, c * .6), (c * math.sin(math.radians(inc)) * 1.3, 0, c)], .07, '#23955A', raios=[1.1, .8, .1])


def pratos(inc, esq, dir, cor='azule'):
    """Balança de pratos por cima (nada tapa o que está neles); inc > 0 desce o da esquerda."""
    L, r, z0 = 1.6, 1.0, .75; a = math.radians(inc)
    caixa(0, 0, 0, 2.3, .9, .22, cor, r=.09); torno([(.3, .2), (.14, .4), (.11, z0), (0, z0 + .06)], cor=cor)
    tubo([(-L * math.cos(a), 0, z0 - L * math.sin(a)), (L * math.cos(a), 0, z0 + L * math.sin(a))], .085, 'amarelo', suave=False, metal=.4, rug=.3, sss=0)
    n = math.radians(90 + inc); tubo([(0, -.12, z0), (.55 * math.cos(n), -.12, z0 - .55 * math.sin(n))], .03, 'coral', suave=False); esfera(0, -.12, z0, .11, 'amarelo', metal=.4, rug=.3, sss=0)
    for d, f in ((-1, esq), (1, dir)):
        x, z = d * L * math.cos(a), z0 + d * L * math.sin(a)
        cilindro(x, 0, z, .07, .4, cor, bis=.02); torno([(0, 0), (.3, 0), (r, .1), (r - .02, .15), (r - .12, .11), (0, .11)], x, 0, z + .38, '#C9D2DE', suave=False, metal=.6, rug=.3, sss=0)
        with grupo(x, 0, z + .49): f()


def macas3():
    for x, y in ((-.52, -.08), (0, .2), (.52, -.08)): maca(x, y, 0, .68)


@figura('balanca-fruta', 'Balança de dois pratos em equilíbrio: 1 ananás num prato e 3 maçãs no outro.', fundo='#DDF6E5', elev=22)
def _():
    pratos(0, lambda: ananas(0, 0, 0, 1.05), macas3)
    parte('prato-esquerdo', 'prato esquerdo', (-1.6, -1.0, 1.28), 'Aqui está 1 ananás.')
    parte('prato-direito', 'prato direito', (1.6, -1.0, 1.28), 'Aqui estão 3 maçãs, que pesam o mesmo que o ananás.')


@figura('balanca-inclinada', 'Balança inclinada: o prato com 1 ananás está em baixo e o prato com 1 maçã está em cima.', fundo='#FFE4DF', elev=18)
def _():
    pratos(14, lambda: ananas(0, 0, 0, 1.05), lambda: maca(0, 0, 0, .8))
    a = math.radians(14); dx, dz = 1.6 * math.cos(a), 1.6 * math.sin(a)
    parte('mais-pesado', 'mais pesado', (-dx, -1.0, 1.28 - dz), 'O prato que desce tem mais massa.')
    parte('mais-leve', 'mais leve', (dx, -1.0, 1.28 + dz), 'O prato que sobe tem menos massa.')


@figura('medidas-objetos', 'Uma fita métrica, uma balança de cozinha, um jarro graduado com água e um cronómetro.', fundo='#E6DDFF', elev=34, margem=.07)
def _():
    x, y = -1.0, 1.35  # balança de cozinha
    caixa(x, y, 0, 1.5, 1.0, .85, 'coral', r=.18)
    with grupo(x, y - .5, .43, (90, 0, 0)):
        cilindro(0, 0, 0, .34, .06, 'branco', bis=.01)
        for i in range(12): a = math.radians(i * 30); caixa(.26 * math.cos(a), .26 * math.sin(a), .06, .08, .02, .012, 'tinta', r=.002, rot=(0, 0, i * 30))
        tubo([(0, 0, .09), (.13, .18, .09)], .025, 'coral', suave=False); esfera(0, 0, .09, .045, 'tinta')
    cilindro(x, y, .83, .12, .2, 'cinza', metal=.6, rug=.3, sss=0); torno([(0, 0), (.6, 0), (.85, .16), (.82, .2), (.58, .06), (0, .05)], x, y, 1.0, '#C9D2DE', metal=.6, rug=.3, sss=0)
    x, y = 1.7, 1.35  # jarro
    torno([(0, 0), (.55, 0), (.6, .05), (.62, 1.55), (.68, 1.66)], x, y, 0, mat('gelo', **VID), suave=False); toro(x, y, 1.66, .68, .03, 'gelo'); cilindro(x, y, .05, .55, .95, 'agua', bis=.02, rug=.15, sss=.1)
    tubo([(x + .6, y, 1.35), (x + 1.02, y, 1.2), (x + 1.0, y, .55), (x + .6, y, .35)], .08, 'azule')
    for i in range(1, 8): l = .4 if i % 2 == 0 else .22; caixa(x - .25 + l / 2, y - .63, .05 + i * .19, l, .03, .035, 'branco' if i < 5 else 'tinta', r=.006)
    x, y = -1.9, -1.1  # fita métrica
    with grupo(x - .35, y, .55, (90, 0, 0)): cilindro(0, 0, -.2, .55, .4, 'amarelo', bis=.12); cilindro(0, 0, .18, .22, .05, 'tinta', bis=.012)
    caixa(x + .55, y - .1, .02, 1.6, .34, .04, 'amareloc', r=.008); caixa(x + 1.37, y - .1, 0, .08, .4, .14, 'cinzae', r=.02)
    for i in range(1, 16): l = .2 if i % 5 == 0 else .11; caixa(x - .1 + i * .092, y - .27 + l / 2, .06, .018, l, .01, 'tinta', r=.002)
    x, y = .85, -1.15  # cronómetro
    with grupo(x, y, .7, (90, 0, 0)):
        cilindro(0, 0, -.2, .68, .35, 'azul', bis=.1); cilindro(0, 0, .13, .56, .05, 'branco', bis=.008); toro(0, 0, .17, .58, .05, 'azul')
        for i in range(12): a = math.radians(i * 30); caixa(.45 * math.cos(a), .45 * math.sin(a), .18, .12 if i % 3 == 0 else .07, .028, .015, 'tinta', r=.003, rot=(0, 0, i * 30))
        tubo([(0, 0, .22), (.24, .3, .22)], .03, 'coral', suave=False); esfera(0, 0, .22, .06, 'tinta')
    cilindro(x, y, 1.34, .1, .2, 'cinza', metal=.7, rug=.3, sss=0); cilindro(x, y, 1.52, .18, .12, 'coral', bis=.03)
    for d in (-1, 1): cilindro(x + d * .45, y, 1.2, .07, .2, 'cinza', metal=.7, rug=.3, sss=0, rot=(0, d * 38, 0))
    parte('comprimento', 'comprimento', (-1.55, -1.25, .1), 'A fita métrica mede comprimentos, em metros e centímetros.')
    parte('massa', 'massa', (-1.0, .83, .43), 'A balança mede a massa, em quilogramas e gramas.')
    parte('capacidade', 'capacidade', (1.45, .7, .6), 'O jarro graduado mede a capacidade, em litros.')
    parte('tempo', 'tempo', (.85, -1.4, .5), 'O cronómetro mede o tempo, em minutos e segundos.')


@figura('frascos-capacidade', 'Três recipientes iguais com marcas: um com água até à 4.ª marca (1 litro), um até à 2.ª (meio litro) e um até à 1.ª (um quarto).', fundo='#FFEFCF', elev=9, margem=.07)
def _():
    R, u = .62, .5
    for x, n in ((-1.75, 4), (0, 2), (1.75, 1)):
        torno([(0, 0), (R, 0), (R + .03, .05), (R + .03, u * 4 + .3)], x, 0, 0, mat('gelo', **VID), suave=False); toro(x, 0, u * 4 + .3, R + .03, .03, 'azulc')
        cilindro(x, 0, .04, R - .04, u * n - .04, 'agua', bis=.015, rug=.15, sss=.1)
        for i in range(1, 5): toro(x, 0, u * i, R + .035, .014, 'tinta')
    parte('litro', 'um litro', (-1.75, -R, 1.75), 'A água chega à 4.ª marca: 1 litro.')
    parte('meio-litro', 'meio litro', (0, -R, .75), 'A água chega à 2.ª marca: metade de 1 litro.')
    parte('quarto-litro', 'um quarto de litro', (1.75, -R, .27), 'A água chega à 1.ª marca: um quarto de litro.')


@figura('saco-bolas', 'Taça transparente com 7 bolas separadas: 5 vermelhas e 2 azuis.', fundo='#FFF0C9', elev=48)
def _():
    torno([(0, 0), (1.15, 0), (1.42, .12), (1.52, .55)], cor=mat('gelo', **VID), suave=False); toro(0, 0, .55, 1.52, .04, 'azulc'); toro(0, 0, .03, 1.18, .025, 'azulc')
    P = [(0, 0)] + [(.82 * math.cos(math.radians(a)), .82 * math.sin(math.radians(a))) for a in range(0, 360, 60)]
    for i, (x, y) in enumerate(P): esfera(x, y, .41, .36, 'azul' if i in (3, 5) else '#E5282D', rug=.2)
    parte('vermelhas', 'bolas vermelhas', (P[4][0], P[4][1] - .05, .77), 'São 5 das 7 bolas.')
    parte('azuis', 'bolas azuis', (P[5][0], P[5][1], .77), 'São 2 das 7 bolas.')


@figura('sequencia-blocos', 'Quatro torres de cubos, da esquerda para a direita com 1, 3, 5 e 7 cubos.', fundo='#DDE9FF', elev=13, azim=-12)
def _():
    s = .48
    for i, (n, c) in enumerate(zip((1, 3, 5, 7), ('coral', 'laranja', 'verde', 'azul'))):
        x = -1.65 + i * 1.1
        for j in range(n): caixa(x, 0, j * s, s * .98, s * .98, s * .95, c, r=.07)
        parte(f't{i + 1}', f'{i + 1}.ª torre', (x, -s / 2 - .02, n * s - s / 2), f'Tem {n} cubo{"s" if n > 1 else ""}.')


# ---------- objetos soltos (pictogramas, sequências e contagens) ----------
FR = dict(elev=6, azim=0)


@objeto('livro', 'livro', 'book', 'un livre', elev=10, azim=18)
def _():
    caixa(.03, 0, .04, .7, .2, .92, 'creme', r=.02); caixa(0, -.12, 0, .76, .06, 1.0, 'coral', r=.02); caixa(0, .12, 0, .76, .06, 1.0, 'coral', r=.02); caixa(-.36, 0, 0, .1, .3, 1.0, '#D93A3A', r=.04)
    caixa(.06, -.16, .62, .46, .03, .18, 'branco', r=.012)


@objeto('flor', 'flor', 'flower', 'une fleur', **FR)
def _():
    tubo([(0, 0, 0), (.02, 0, .35), (0, 0, .65)], .05, 'verdee'); esfera(.18, 0, .22, .18, 'verde', esc=(1, .3, .45), rot=(0, -35, 0))
    for i in range(6): a = math.radians(i * 60 + 30); esfera(.27 * math.cos(a), 0, .85 + .27 * math.sin(a), .2, 'rosa', esc=(1, .45, 1))
    esfera(0, -.08, .85, .17, 'amarelo', esc=(1, .6, 1))


@objeto('bola', 'bola', 'ball', 'une balle', **FR)
def _():
    esfera(0, 0, .5, .5, '#E5282D', rug=.25); toro(0, 0, .5, .495, .045, 'branco', rot=(18, -20, 0))


@objeto('estrela', 'estrela', 'star', 'une étoile', **FR)
def _(): estrela(0, 0, .5, .6, 'amarelo', a=.24)


@objeto('sol', 'sol', 'sun', 'le soleil', **FR)
def _():
    esfera(0, 0, .5, .32, 'laranja', esc=(1, .5, 1))
    for i in range(8): a = math.radians(i * 45); tubo([(.43 * math.cos(a), 0, .5 + .43 * math.sin(a)), (.62 * math.cos(a), 0, .5 + .62 * math.sin(a))], .065, 'laranja', suave=False)


@objeto('lua', 'lua', 'moon', 'la lune', **FR)
def _():
    A = [math.radians(70 + 220 * i / 30) for i in range(31)]; fora = [(.55 * math.cos(a), .55 * math.sin(a)) for a in A]
    (x0, z0), (x1, z1) = fora[0], fora[-1]; cx = x0 + .3; r = math.hypot(x0 - cx, z0); b = math.atan2(z0, x0 - cx)
    dentro = [(cx + r * math.cos(t), r * math.sin(t)) for t in (2 * math.pi - b - (2 * math.pi - 2 * b) * i / 24 for i in range(1, 24))]
    plano(fora + dentro, '#6C7BE8', z=.55, a=.22, r=.018)


@objeto('lapis', 'lápis', 'pencil', 'un crayon', **FR)
def _():
    with grupo(0, 0, .5, (0, 45, 0)):
        cilindro(0, 0, -.5, .13, .9, 'verde', n=6, bis=.015); cilindro(0, 0, .4, .13, .26, '#F2CD92', r2=.045, bis=.005, n=24); cone(0, 0, .655, .047, .11, 'tinta', bis=.005)
        cilindro(0, 0, -.6, .135, .11, '#C9D2DE', metal=.6, rug=.3, sss=0, bis=.008); cilindro(0, 0, -.74, .13, .15, 'rosa', bis=.05)


@objeto('balao', 'balão', 'balloon', 'un ballon de baudruche', **FR)
def _():
    esfera(0, 0, .78, .4, 'violeta', esc=(1, 1, 1.18), rug=.2); cone(0, 0, .24, .09, .12, 'violeta', bis=.015); tubo([(0, 0, .25), (-.08, 0, .1), (.07, 0, -.08), (-.02, 0, -.25)], .018, 'cinzae')


@objeto('cubo', 'cubo', 'cube', 'un cube', elev=24, azim=-30)
def _(): caixa(0, 0, 0, .8, .8, .8, 'azul', r=.06)


@objeto('berlinde', 'berlinde', 'marble', 'une bille', **FR)
def _():
    esfera(0, 0, .5, .5, '#12B5B0', rug=.06, coat=1)
    for d, c in ((0, 'branco'), (.2, 'amarelo')): tubo([(-.34, -.33, .34 + d), (-.1, -.49, .42 + d), (.14, -.47, .5 + d), (.34, -.33, .56 + d)], .045, c, raios=[.1, 1, 1, .1])
    esfera(-.2, -.43, .72, .07, 'branco', emis=.8)


@objeto('dado', 'dado', 'die', 'un dé', elev=20, azim=-24)
def _(): dado(0, 0, 0, .85, 'coral', 'branco', (0, 0, 0), (3, 5, 6))


@objeto('pessoa', 'pessoa', 'person', 'une personne', **FR)
def _():
    esfera(0, 0, 1.04, .2, 'azul'); caixa(0, 0, .38, .46, .24, .44, 'azul', r=.12)
    for d in (-1, 1): tubo([(d * .12, 0, .45), (d * .14, 0, .08)], .09, 'azul', suave=False); tubo([(d * .24, 0, .72), (d * .36, 0, .4)], .065, 'azul', suave=False)


# ---------- 7.º ano ----------
def peso(x, y, n, r, h):
    cilindro(x, y, 0, r, h, 'amarelo', bis=.04, metal=.35, rug=.3, sss=0); cilindro(x, y, h - .02, .05, .1, 'ocre', bis=.012); esfera(x, y, h + .12, .085, 'ocre')
    texto(str(n), min(r * 1.6, h * .8), 'tinta', x, y - r - .015, h * .22, prof=.05, r=.006)


@figura('balanca-equacao', 'Balança em equilíbrio: num prato 2 caixas x e 1 peso de 3; no outro os pesos 5, 5 e 1.', fundo='#D5E8FF', elev=19)
def _():
    def cx(x, y):
        caixa(x, y, 0, .54, .54, .54, 'violeta', r=.05); texto('x', .5, 'branco', x, y - .282, .14, prof=.05, r=.008, fonte='bricolage-grotesque')
    def esq(): cx(-.52, -.05); cx(.08, -.05); peso(.66, -.05, 3, .24, .4)
    def dir(): peso(-.52, -.05, 5, .29, .52); peso(.13, -.05, 5, .29, .52); peso(.68, -.05, 1, .18, .3)
    pratos(0, esq, dir)
    parte('membro-1', '1.º membro', (-1.6, -1.0, 1.28), 'Tudo o que está à esquerda do igual: 2x + 3.')
    parte('membro-2', '2.º membro', (1.6, -1.0, 1.28), 'Tudo o que está à direita do igual: 11.')
    parte('incognita', 'incógnita', (-2.12, -.34, 1.8), 'O valor desconhecido da caixa, representado por x.')


@figura('maquina-funcao', 'Máquina de uma função: um bloco 3 entra no funil, o visor mostra ×2 +1 e sai um bloco 7.', fundo='#FFDFD3', elev=17, azim=-6, margem=.07)
def _():
    caixa(0, .1, .25, 2.3, 1.3, 1.65, 'azule', r=.2)
    for x in (-.85, .85): cilindro(x, .1, 0, .2, .3, 'cinzae')
    torno([(.22, 0), (.24, .2), (.62, .72), (.66, .74), (.58, .74), (.18, .18), (0, .18)], -.6, .1, 1.88, 'amarelo', suave=False)
    caixa(0, -.57, .75, 1.85, .08, .8, 'branco', r=.04); texto('×2 +1', .52, 'tinta', 0, -.64, .97, prof=.04, r=.006, fonte='bricolage-grotesque')
    for i, c in enumerate(('verde', 'amarelo', 'coral')): esfera(-.35 + i * .35, -.56, .5, .09, c, emis=.4)
    tubo([(1.05, .1, .75), (1.45, 0, .7), (1.65, -.1, .52)], .24, 'turq'); caixa(2.0, -.2, 0, 1.0, .8, .12, 'branco', r=.04)
    def bloco(x, y, z, t, c): caixa(x, y, z, .58, .5, .58, c, r=.08); texto(t, .46, 'branco', x, y - .262, z + .13, prof=.05, r=.008)
    bloco(-.6, .1, 2.82, '3', 'coral'); bloco(2.05, -.25, .12, '7', 'verde')
    parte('objeto', 'objeto', (-.89, -.2, 3.25), 'O número que entra na máquina: o 3.')
    parte('regra', 'regra', (.75, -.66, 1.4), 'O que a máquina faz: multiplica por 2 e soma 1.')
    parte('imagem', 'imagem', (2.28, -.53, .64), 'O número que sai: a imagem de 3 é 7.')


@figura('estrada-paralelas', 'Vista de cima: duas ruas paralelas cortadas por uma terceira, com um par de ângulos correspondentes a amarelo e um par de alternos internos a vermelho.', fundo='#CDEBB8', elev=88, margem=.05, tam=(1040, 840), chao=-.1)
def _():
    T, W, H = 58, .56, 1.15; cot = 1 / math.tan(math.radians(T)); A = '#5B6677'
    chapa([(-3.2, -2.5), (3.2, -2.5), (3.2, 2.5), (-3.2, 2.5)], '#7CCB5A', -.08, .08, .02, **LISO)
    for y in (-H, H): chapa([(-3.1, y - W / 2), (3.1, y - W / 2), (3.1, y + W / 2), (-3.1, y + W / 2)], A, .0, .03, .008, **LISO)
    d = W / 2 / math.sin(math.radians(T)); Y = 2.3
    chapa([(-Y * cot - d, -Y), (-Y * cot + d, -Y), (Y * cot + d, Y), (Y * cot - d, Y)], A, .003, .03, .008, **LISO)
    for y in (-H, H): tubo([(-3.05, y, .045), (3.05, y, .045)], .022, 'branco', suave=False)
    tubo([(-Y * cot * .98, -Y * .98, .048), (Y * cot * .98, Y * .98, .048)], .022, 'branco', suave=False)
    for y, a0, a1, c in ((H, T, 180, '#FFCB3C'), (-H, T, 180, '#FFCB3C'), (H, 180, 180 + T, '#FF4D4D'), (-H, 0, T, '#FF4D4D')): chapa(setor(y * cot, y, .62, a0 + 2, a1 - 2), c, .06, .04, .01)
    m = lambda y, a, r=.42: (y * cot + r * math.cos(math.radians(a)), y + r * math.sin(math.radians(a)), .12)
    parte('transversal', 'transversal', (2.0 * cot, 2.0, .1), 'Reta que corta as duas paralelas.')
    parte('paralela-1', 'reta paralela r', (-2.4, H, .1), 'Nunca se encontra com a outra rua.')
    parte('paralela-2', 'reta paralela s', (2.4, -H, .1), 'Tem a mesma direção que a reta r.')
    parte('correspondentes', 'ângulos correspondentes', m(H, 120), 'Estão na mesma posição nos dois cruzamentos; são iguais.')
    parte('alternos-internos', 'ângulos alternos internos', m(-H, 29), 'Entre as paralelas, em lados opostos da transversal; são iguais.')


@figura('sombra-arvore', 'Uma árvore e uma estaca ao sol: a árvore é 3 vezes mais alta que a estaca e a sua sombra é 3 vezes mais comprida.', fundo='#FFF0C9', elev=24, lente=110, margem=.06)
def _():
    k = 1.125; H = 2.4; h = H / 1.08; S = '#3F6B45'; xa, xe = -2.6, .7
    caixa(-.9, 0, -.2, 5.6, 2.2, .2, '#9AD47A', r=.04, **LISO)
    arvore(xa, 0, h, 0, cor='#2E9E55'); caixa(xe, 0, 0, .18, .18, H / 3, 'madeirae', r=.02)
    chapa([(xa, -.07), (xa + k * .6 * h, -.07), (xa + k * .6 * h, .07), (xa, .07)], S, .001, .006, .002, **LISO)
    for i, (a, c, r) in enumerate(((0, .75, .33), (.2, .62, .22), (-.2, .64, .23), (.03, .6, .2))):
        cx = xa + k * c * h + a * h; rx = min(k * r * h, xa + k * H - cx)
        chapa([(cx + rx * math.cos(t * math.pi / 24), r * h * math.sin(t * math.pi / 24)) for t in range(48)], S, .002 + i * .001, .006, .002, **LISO)
    chapa([(xe, -.09), (xe + k * H / 3, -.09), (xe + k * H / 3, .09), (xe, .09)], S, .002, .01, .003, **LISO)
    parte('arvore', 'árvore', (xa - .25, -.6, .78 * h), 'É 3 vezes mais alta do que a estaca.')
    parte('estaca', 'estaca', (xe, -.11, .55), 'Tem uma altura fácil de medir.')
    parte('sombra-arvore', 'sombra da árvore', (xa + k * H * .78, -.1, .02), 'É 3 vezes mais comprida do que a sombra da estaca.')
    parte('sombra-estaca', 'sombra da estaca', (xe + k * H / 3 * .7, -.07, .02), 'Cresce na mesma proporção que a da árvore.')


def foto(x, z, sx, sz):
    """A mesma paisagem com moldura, esticada sx na largura e sz na altura (original 1,4 × 1)."""
    def p(pts, cor, y, a=.04, r=.006): plano([(x + u * sx, z + v * sz) for u, v in pts], cor, y=y, a=a, r=r, **LISO)
    R = lambda a, b, c, d: [(a, b), (c, b), (c, d), (a, d)]
    p(R(-.7, 0, .7, 1.0), 'madeirae', .04, .1, .02); p(R(-.62, .08, .62, .92), '#9FD8FF', -.04); p(R(-.62, .08, .62, .32), '#6CC551', -.06)
    p([(-.36, .24), (-.02, .24), (-.02, .52), (-.36, .52)], 'creme', -.08); p([(-.43, .5), (.05, .5), (-.19, .73)], 'coral', -.1); p(R(-.24, .24, -.14, .41), 'azule', -.11)
    p([(.3 + .14 * math.cos(t / 16 * math.pi), .66 + .14 * math.sin(t / 16 * math.pi)) for t in range(32)], 'amarelo', -.08)


@figura('fotos-semelhantes', 'Três molduras com a mesma paisagem: a original, uma ampliação com o dobro da largura e da altura e uma esticada só na largura.', fundo='#E6DDFF', elev=2, chao=-4)
def _():
    foto(-1.6, 0, 2, 2); foto(1.3, 1.25, 1, 1); foto(1.3, -.15, 2, 1)
    parte('original', 'original', (.82, -.15, 1.9), 'A figura de partida.')
    parte('ampliacao', 'ampliação', (-2.6, -.15, 1.65), 'Semelhante à original: largura e altura multiplicadas por 2.')
    parte('deformada', 'não semelhante', (.3, -.15, .55), 'Só a largura duplicou, por isso a forma mudou.')


def deitada(pts, x, y, cor): chapa([(x + a, y + b) for a, b in pts], cor, 0, .26, .045, **LISO)


@figura('poligonos-convexos', 'Cinco peças: um triângulo, um quadrilátero, um pentágono, um hexágono e um octógono.', fundo='#DDF6E5', elev=74, lente=90)
def _():
    for ch, nome, n, x, y, pts, c in (('triangulo', 'triângulo', 3, -1.9, .85, poli_pts(3, .95), 'coral'), ('quadrilatero', 'quadrilátero', 4, 0, .85, [(-.85, -.6), (.8, -.7), (.55, .65), (-.55, .5)], 'laranja'),
                                  ('pentagono', 'pentágono', 5, 1.9, .85, poli_pts(5, .85), 'verde'), ('hexagono', 'hexágono', 6, -.95, -.9, poli_pts(6, .82, 0), 'azul'), ('octogono', 'octógono', 8, .95, -.9, poli_pts(8, .82, 22.5), 'violeta')):
        deitada(pts, x, y, c); parte(ch, nome, (x, y, .28), f'Polígono convexo com {n} lados e {n} vértices.')


@figura('azulejos-hexagono', 'Pavimento com 1 hexágono no centro, 6 quadrados nos seus lados e 6 triângulos entre os quadrados; um vértice está assinalado.', fundo='#FFEFCF', elev=86, margem=.06, tam=(900, 840))
def _():
    a = 1.0; V = [Vector((a * math.cos(math.radians(60 * i)), a * math.sin(math.radians(60 * i)), 0)) for i in range(6)]
    def az(P, c):
        m = sum(P, Vector((0, 0, 0))) / len(P); chapa([((m + (p - m) * (1 - .035 / (p - m).length)).x, (m + (p - m) * (1 - .035 / (p - m).length)).y) for p in P], c, 0, .14, .02, **LISO)
    n = [Vector((math.cos(math.radians(60 * i + 30)), math.sin(math.radians(60 * i + 30)), 0)) * a for i in range(6)]
    az(V, '#FFCB3C')
    for i in range(6): p, q = V[i], V[(i + 1) % 6]; az([p, p + n[i], q + n[i], q], '#3D7BFF'); az([p, p + n[i - 1], p + n[i]], '#FF5D5D')
    esfera(V[1].x, V[1].y, .15, .1, 'branco'); toro(V[1].x, V[1].y, .17, .14, .035, 'tinta')
    parte('vertice', 'vértice', (V[1].x, V[1].y, .28), 'À volta deste ponto: 60° + 90° + 120° + 90° = 360°.')
    parte('hexagono', 'hexágono', (0, -.1, .16), 'Cada ângulo interno mede 120°.')
    q = (V[3] + V[4]) / 2 + n[3] / 2; parte('quadrado', 'quadrado', (q.x, q.y, .16), 'Cada ângulo interno mede 90°.')
    t = V[5] + (n[4] + n[5]) / 3; parte('triangulo', 'triângulo', (t.x, t.y, .16), 'Triângulo equilátero: cada ângulo mede 60°.')


@figura('quadrilateros-familia', 'Seis peças: quadrado, retângulo, losango, paralelogramo, trapézio e papagaio.', fundo='#DDE9FF', elev=83, lente=110)
def _():
    for ch, nome, x, y, pts, c, d in (
            ('quadrado', 'quadrado', -2.1, .9, [(-.6, -.6), (.6, -.6), (.6, .6), (-.6, .6)], 'coral', 'Quatro lados iguais e quatro ângulos retos.'),
            ('retangulo', 'retângulo', 0, .9, [(-.85, -.5), (.85, -.5), (.85, .5), (-.85, .5)], 'laranja', 'Quatro ângulos retos e lados opostos iguais.'),
            ('losango', 'losango', 2.1, .9, [(-.9, 0), (0, -.6), (.9, 0), (0, .6)], 'verde', 'Quatro lados iguais; os ângulos opostos são iguais.'),
            ('paralelogramo', 'paralelogramo', -2.1, -.9, [(-.95, -.52), (.55, -.52), (.95, .52), (-.55, .52)], 'azul', 'Lados opostos paralelos e iguais.'),
            ('trapezio', 'trapézio', 0, -.9, [(-.9, -.55), (.9, -.55), (.45, .55), (-.45, .55)], 'violeta', 'Tem dois lados paralelos: as bases.'),
            ('papagaio', 'papagaio', 2.1, -.9, [(0, -.8), (.65, .25), (0, .65), (-.65, .25)], 'turq', 'Dois pares de lados seguidos iguais.')):
        deitada(pts, x, y, c); parte(ch, nome, (x, y, .28), d)


@figura('dados-lancados', 'Dois dados lançados: um com a face 5 para cima e outro com a face 3 para cima.', fundo='#E3F6EA', elev=62, azim=0)
def _():
    dado(-1.0, 0, 0, 1.3, 'coral', 'branco', (0, 0, 16), (5, 4, 6)); dado(1.0, 0, 0, 1.3, 'azul', 'branco', (0, 0, -14), (3, 2, 1))


@figura('roleta-oito', 'Roleta com 8 setores iguais: 4 azuis, 3 amarelos e 1 vermelho, com um ponteiro em cima.', fundo='#FFE4DF', elev=5, tam=(900, 840))
def _():
    R = 1.5; z = 2.0; K = ('#3D7BFF', '#FFCB3C', '#3D7BFF', '#FFCB3C', '#3D7BFF', '#FFCB3C', '#3D7BFF', '#FF3B3B')
    with grupo(0, 0, z, (90, 0, 0)): cilindro(0, 0, -.22, R + .14, .22, 'tinta', bis=.05, n=128)
    for i, c in enumerate(K): plano(setor(0, z, R, 67.5 + i * 45 + .7, 112.5 + i * 45 - .7), c, y=-.04, a=.1, r=.012)
    esfera(0, -.12, z, .17, 'branco')
    plano([(-.22, z + R + .35), (0, z + R - .25), (.22, z + R + .35)], 'tinta', y=-.22, a=.12, r=.03)
    caixa(0, .2, 0, .3, .2, z - .2, 'cinzae', r=.05); caixa(0, .1, 0, 1.6, .8, .2, 'tinta', r=.08)


@figura('moedas-duas', 'Duas fichas: uma com uma cara desenhada (face) e outra com uma coroa.', fundo='#CFE3FF', elev=8, margem=.08)
def _():
    for x in (-1.2, 1.2):
        with grupo(x, 0, 1.0, (90, 0, 0)): cilindro(0, 0, -.15, 1.0, .3, '#12B5B0', bis=.07, n=128); toro(0, 0, .16, .84, .055, '#8DE5E0')
    for d in (-1, 1): esfera(-1.2 + d * .24, -.18, 1.18, .09, 'tinta', esc=(1, .5, 1.3))
    tubo([(-1.6, -.19, .84), (-1.44, -.19, .63), (-1.2, -.19, .55), (-.96, -.19, .63), (-.8, -.19, .84)], .05, 'tinta')
    plano([(.65, .6), (1.75, .6), (1.85, 1.45), (1.48, 1.08), (1.2, 1.58), (.92, 1.08), (.55, 1.45)], 'amarelo', y=-.19, a=.1)
    for u, v in ((.55, 1.48), (1.2, 1.62), (1.85, 1.48)): esfera(u, -.22, v, .085, 'amarelo')
    for u, c in ((.9, 'coral'), (1.2, 'branco'), (1.5, 'coral')): esfera(u, -.26, .77, .075, c)
    parte('face', 'face', (-1.2, -.2, .95), 'O lado da moeda a que se chama face, ou cara.')
    parte('coroa', 'coroa', (1.2, -.28, 1.0), 'O outro lado da moeda.')


@figura('grafico-blocos', 'Gráfico de barras feito de cubos: da esquerda para a direita 3, 5, 2 e 4 cubos.', fundo='#FFEFCF', elev=13, azim=-10)
def _():
    s = .55; caixa(0, 0, -.14, 4.8, 1.0, .14, 'branco', r=.05)
    for i, (n, c) in enumerate(zip((3, 5, 2, 4), ('coral', 'laranja', 'verde', 'azul'))):
        x = -1.65 + i * 1.1
        for j in range(n): caixa(x, 0, j * s, s * 1.1, s, s * .95, c, r=.07)
        parte(f'b{i + 1}', f'{i + 1}.ª barra', (x, -s / 2 - .02, n * s - s / 2), f'Tem {n} cubos.')


@figura('receita-panquecas', 'Ingredientes para 4 pessoas: 2 ovos, 1 pacote de farinha, 1 garrafa de leite e, num prato, 4 panquecas.', fundo='#D5E8FF', elev=34, margem=.07)
def _():
    x = -1.3  # farinha
    caixa(x, .75, 0, 1.0, .65, 1.35, '#E8C48C', r=.1, **LISO); caixa(x, .75, 1.3, 1.02, .2, .25, '#D9AD6E', r=.04, **LISO); caixa(x, .41, .28, .76, .05, .76, 'branco', r=.02)
    tubo([(x, .37, .38), (x, .37, .94)], .022, 'ocre', suave=False)
    for i in range(3):
        for s in (-1, 1): esfera(x + s * .09, .37, .58 + i * .15, .08, 'ocre', esc=(.6, .3, 1.2), rot=(0, s * 35, 0))
    x = .35  # leite
    torno([(0, 0), (.4, 0), (.43, .06), (.43, 1.15), (.19, 1.5), (.19, 1.75), (0, 1.75)], x, .8, 0, '#F7FAFF', suave=False, rug=.12, coat=.8, sss=0); cilindro(x, .8, 1.73, .22, .14, 'azul'); cilindro(x, .8, .42, .436, .42, 'azulc', bis=.008)
    for i, dx in enumerate((-2.0, -1.35)):  # ovos
        esfera(dx, -.6, .3, .25, ('#F3D3A8', '#E9BE8C')[i], esc=(1, 1, 1.3), rug=.5); toro(dx, -.6, .05, .17, .055, 'azul')
    prato(1.05, -.5, 0, 1.25)
    for px, py in ((-.45, -.42), (.45, -.42), (-.45, .42), (.45, .42)):
        cilindro(1.05 + px, -.5 + py, .1, .4, .11, '#E9A94B', bis=.05, rug=.7); cilindro(1.05 + px, -.5 + py, .19, .3, .03, '#C87E2C', bis=.012, rug=.6); caixa(1.05 + px, -.5 + py, .21, .17, .17, .07, 'amareloc', r=.02, rot=(0, 0, 20))
    parte('ovos', 'ovos', (-2.0, -.85, .35), 'São 2 ovos para 4 pessoas.')
    parte('farinha', 'farinha', (-1.3, .38, 1.15), 'É 1 pacote de farinha para 4 pessoas.')
    parte('leite', 'leite', (.35, .36, 1.05), 'É 1 garrafa de leite para 4 pessoas.')
    parte('panquecas', 'panquecas', (1.5, -.92, .24), 'São 4 panquecas, uma para cada pessoa.')


@figura('termometro-negativos', 'Termómetro de −10 a 10, com traços de 1 em 1, o zero destacado e o líquido em −4.', fundo='#D5E8FF', elev=2, tam=(800, 940), chao=-.1, margem=.04)
def _():
    u = .17; Z = lambda t: 2.75 + t * u
    plano([(-.85, .0), (.85, .0), (.85, 4.85), (-.85, 4.85)], 'branco', y=.1, a=.16, r=.07, **LISO)
    tubo([(-.18, -.1, .55), (-.18, -.1, Z(10) + .25)], .12, mat('gelo', **VID), suave=False)
    for s in (-1, 1): tubo([(-.18 + s * .13, -.08, .75), (-.18 + s * .13, -.08, Z(10) + .25)], .014, 'cinzae', suave=False)
    esfera(-.18, -.14, .55, .28, '#E5282D', rug=.2); cilindro(-.18, -.14, .55, .095, Z(-4) - .55, '#E5282D', bis=.008, rug=.25)
    caixa(.2, -.07, Z(0) - .15, 1.2, .03, .3, 'amarelo', r=.012)
    for t in range(-10, 11):
        g = t % 5 == 0; l = .3 if g else .17; caixa(.0 + l / 2, -.09, Z(t) - .016, l, .03, .032 if g else .024, 'tinta', r=.004)
        if g: texto(str(t).replace('-', '−'), .25, 'tinta', .58, -.09, Z(t) - .08, prof=.03, r=.005)
    parte('zero', 'zero', (-.62, -.12, Z(0)), 'Separa os números negativos dos positivos.')
    parte('valor', 'temperatura', (-.18, -.25, Z(-4) - .02), 'O topo do líquido mostra a temperatura.')
    parte('negativos', 'números negativos', (.55, -.12, Z(-7.5)), 'Abaixo de zero; escrevem-se com o sinal menos.')
    parte('positivos', 'números positivos', (.55, -.12, Z(7.5)), 'Acima de zero.')
