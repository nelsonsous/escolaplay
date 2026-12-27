# Figuras de Físico-Química do 7.º ano: material de laboratório, misturas, soluções, estados, massa volúmica, separação e transformações.
from figuras import *
from figuras import _obj_, _bm_

CREME = '#FFEFD2'
BORDA = dict(alfa=.55, rug=.05, coat=.5, sss=0)  # aros e traços do vidro
AGUA, VIN = '#38BDE8', '#B9355E'
VD = dict(VID, alfa=.2)


# ---------- vidro ----------
def aro(r, z, e=.022, cor='#8FC3F0'): toro(0, 0, z, r, e, cor, **BORDA)

def liquido(P, h0, h1, cor, folga=.03, **k):
    """Líquido entre as alturas h0 e h1, encostado ao perfil P por dentro."""
    def raio(h):
        for (a, b), (c, d) in zip(P, P[1:]):
            if b <= h <= d and d > b: return a + (c - a) * (h - b) / (d - b)
        return P[-1][0]
    z0 = max(h0, P[0][1] + .03); L = [(0, z0), (max(raio(z0) - folga, .02), z0)] + [(max(a - folga, .02), b) for a, b in P if z0 < b < h1] + [(max(raio(h1) - folga, .02), h1), (0, h1)]
    k = {**dict(rug=.15, coat=.8, sss=.1), **k}; torno(L, cor=cor, suave=False, **k)

def vaso(P, cor=None, h=0, aros=True, **k):
    torno(P, cor=mat('#C4E2FF', **VD), suave=False); aro(P[-1][0], P[-1][1])
    if aros and P[1][0] > .1: aro(P[1][0], .025, .016)
    if cor: liquido(P, 0, h, cor, **k)

def tracos(r, hs, a0=-125, a1=-90, cor='#2F6FB3'):
    for i, h in enumerate(hs):
        b = a1 if i % 2 == 0 else a0 + (a1 - a0) * .55
        tubo([(r * math.cos(math.radians(a0 + (b - a0) * j / 6)), r * math.sin(math.radians(a0 + (b - a0) * j / 6)), h) for j in range(7)], .012, cor, suave=False)

COPO = [(0, 0), (.45, 0), (.5, .05), (.5, 1.05), (.55, 1.12)]
ERLEN = [(0, 0), (.55, 0), (.6, .06), (.57, .15), (.19, 1.0), (.17, 1.08), (.17, 1.34), (.22, 1.39)]
VOL = [(0, 0), (.34, 0), (.48, .14), (.5, .36), (.4, .6), (.12, .84), (.1, 1.7), (.14, 1.76)]

def gobele(x, y, z=0, s=1, cor=None, h=0, marcas=True, rot=(0, 0, 0), **k):
    with grupo(x, y, z, rot, s):
        vaso(COPO, cor, h, **k); tubo([(-.5, 0, 1.08), (-.62, 0, 1.14)], .03, '#8FC3F0', **BORDA)
        if marcas: tracos(.505, [.25 + .14 * i for i in range(6)])

def erlen(x, y, z=0, s=1, cor=None, h=0):
    with grupo(x, y, z, esc=s): vaso(ERLEN, cor, h)

def balao_vol(x, y, z=0, s=1, cor=None, h=0, rolha=False, rot=(0, 0, 0)):
    with grupo(x, y, z, rot, s):
        vaso(VOL, cor, h); toro(0, 0, 1.36, .105, .016, 'tinta'); [tubo([(d * .105, 0, .84), (d * .1, 0, 1.72)], .014, '#8FC3F0', **BORDA) for d in (1, -1)]
        if rolha: cilindro(0, 0, 1.7, .09, .2, 'coral', r2=.14, bis=.03)

def proveta(x, y, z=0, s=1, camadas=(), alt=1.8, r=.2):
    with grupo(x, y, z, esc=s):
        forma(poli_pts(6, r * 2), .09, '#7FB4E8', r=.025, z=.045)
        P = [(0, .09), (r, .09), (r, alt), (r * 1.25, alt + .07)]; torno(P, cor=mat('#C4E2FF', **VD), suave=False); aro(r * 1.25, alt + .07); aro(r, .11, .016)
        for h0, h1, cor in camadas: liquido(P, h0, h1, cor, .025)
        tracos(r + .004, [.3 + (alt - .5) * i / 8 for i in range(9)])

def funil(x, y, z=0, s=1, papel=False):
    """z é a ponta do tubo."""
    with grupo(x, y, z, esc=s):
        P = [(.06, 0), (.075, .45), (.52, .95), (.55, .98)]; torno(P, cor=mat('gelo', alfa=.2, rug=.04, coat=0, sss=0), suave=False); aro(.55, .98, .028); aro(.062, .01, .014); aro(.078, .45, .012)
        if papel: torno([(0, .46), (.06, .49), (.53, 1.03), (.55, 1.05)], cor='#FDF6E3', suave=False, rug=.95, coat=0, sss=0)

def vareta(a, b, r=.032): tubo([a, b], r, '#7CC0F0', suave=False, alfa=.75, rug=.05, coat=1, sss=0)

def vidro_relogio(x, y, z=0, s=1, po=True):
    with grupo(x, y, z, esc=s):
        torno([(0, .02), (.25, .04), (.45, .11), (.56, .2)], cor=mat('#BFE3FF', alfa=.3, rug=.04, coat=.5, sss=0)); aro(.56, .2, .025)
        if po: torno([(0, .06), (.3, .07), (.22, .14), (.1, .22), (0, .25)], cor='branco', rug=.9)

def pipeta(x, y, z=0, s=1, rot=(0, 0, 0), cor=None):
    with grupo(x, y, z, rot, s):
        P = [(.022, 0), (.05, .35), (.05, .75), (.15, .92), (.15, 1.22), (.05, 1.39), (.05, 2.0), (.065, 2.02)]
        torno(P, cor=mat('#9FD0F5', alfa=.35, rug=.04, coat=.6, sss=0), suave=False); aro(.065, 2.02, .014); toro(0, 0, 1.7, .055, .012, 'tinta')
        if cor: liquido(P, 0, 1.05, cor, .012)

def placa_b(l, p, z, cor='#E9C9A0'): caixa(0, .95, 0, l, p, z, cor, r=.05, rug=.7, coat=.1)

def gota(x, y, z, s=1, cor=AGUA): torno([(0, 0), (.05, .02), (.065, .07), (.035, .14), (0, .2)], x, y, z, cor, esc=s, rug=.1)

def grao(x, y, z, r, cor, sem=1):
    random.seed(sem); esfera(x, y, z, r, cor, esc=(1, 1, .75), rot=(random.uniform(-30, 30), random.uniform(-30, 30), 0), n=16, rug=.7)

def monte(x, y, z, R, H, cor, n=40, g=.035, sem=3, **k):
    torno([(0, 0), (R, 0), (R * .8, H * .35), (R * .4, H * .8), (0, H)], x, y, z, cor, rug=.95, coat=0, sss=0)
    random.seed(sem)
    for i in range(n):
        t = random.random() ** .6; a = i * 2.399; h = 1 - t * t / .8 * .65 if t < .8 else (1 - t) * 1.75; esfera(x + R * t * math.cos(a), y + R * t * math.sin(a), z + H * h + g * .3, g, (cor, mistura(cor, 'preto', .3), mistura(cor, 'branco', .35))[i % 3], n=10, **k)


# ---------- material e misturas ----------
@figura('material-lab', 'Oito peças de material de laboratório, numa bancada com dois níveis.', fundo=CREME, elev=20, margem=.07)
def _():
    placa_b(6.4, 1.2, 1.15, '#34507F'); caixa(0, -.72, -.03, 6.4, 2.1, .05, '#34507F', r=.02, rug=.8, coat=.05) # azul-escuro: o vidro sem líquido vê-se bem
    gobele(-2.25, .95, 1.15, .95, AGUA, .65); erlen(-.75, .95, 1.15, .98, '#23B26D', .55); proveta(.6, .95, 1.15, .9, [(0, 1.1, VIN)]); balao_vol(2.1, .95, 1.15, .95, '#FF9F1C', .55)
    x = -2.3; cilindro(x - .72, -.55, 0, .26, .09, 'cinzae'); cilindro(x - .72, -.55, 0, .04, .95, 'cinza', metal=.8, rug=.3); tubo([(x - .72, -.55, .85), (x - .2, -.55, .85)], .035, 'cinza', metal=.8, rug=.3); toro(x, -.55, .85, .2, .04, 'cinza', metal=.8, rug=.3); funil(x, -.55, .2, .85)
    vareta((-1.35, -.95, .04), (-.35, .05, .04), .05); vidro_relogio(.7, -.5, 0, 1.0); pipeta(1.55, -.75, .16, 1.0, rot=(0, 72, 28))
    parte('gobele', 'gobelé', (-2.25, .48, 1.55), 'Copo de vidro para dissolver, misturar e aquecer líquidos.')
    parte('erlen', 'balão de Erlenmeyer', (-.75, .47, 1.5), 'Balão cónico: dá para agitar sem entornar.')
    parte('proveta', 'proveta', (.6, .74, 2.3), 'Tubo graduado que mede volumes de líquidos.')
    parte('balao-vol', 'balão volumétrico', (2.1, .5, 1.5), 'Tem um traço: serve para preparar soluções.')
    parte('funil', 'funil', (-2.3, -.85, .92), 'Ajuda a passar líquidos e a filtrar.')
    parte('vareta', 'vareta', (-.95, -.56, .07), 'Haste de vidro para mexer.')
    parte('relogio', 'vidro de relógio', (.7, -.62, .27), 'Vidro pouco fundo onde se pesa ou guarda um sólido.')
    parte('pipeta', 'pipeta', (2.45, -.45, .5), 'Mede e transfere pequenos volumes com rigor.')


@figura('misturas', 'Três gobelés: água com areia, leite e água com corante.', fundo='#C9DCF5', elev=23, margem=.08)
def _():
    gobele(-1.45, 0, 0, 1.05, '#9FE0FA', .85, marcas=False, alfa=.28); random.seed(5)
    cilindro(-1.45, 0, .05, .49, .2, '#C98A2B', bis=.04, rug=.95, coat=0)
    for i in range(46): t = ((i % 12 + .5) / 12) ** .5; a = i * 2.399; grao(-1.45 + .43 * t * math.cos(a), .43 * t * math.sin(a), .28 + .16 * (1 - t), .085, ('#8C5A22', '#E8B45C', '#5E4326')[i % 3], i)
    gobele(0, 0, 0, 1.05, '#FFFFFF', .85, marcas=False, folga=.012, emis=.22, coat=.2, sss=0)
    gobele(1.45, 0, 0, 1.05, '#F77FB0', .85, marcas=False)
    parte('heterogenea', 'mistura heterogénea', (-1.45, -.53, .3), 'Distinguem-se os componentes a olho nu: água e areia.')
    parte('coloidal', 'mistura coloidal', (0, -.54, .55), 'Parece homogénea, mas ao microscópio não é: leite.')
    parte('homogenea', 'mistura homogénea', (1.45, -.54, .55), 'Um só aspeto: não se distinguem os componentes.')


def colher(x, y, z, rot):
    with grupo(x, y, z, rot):
        torno([(0, 0), (.22, .02), (.34, .1), (.36, .15)], cor='cinza', metal=.85, rug=.25); tubo([(.34, 0, .13), (.75, 0, .2), (1.15, 0, .2)], .055, 'cinza', metal=.85, rug=.25, raios=[.7, .8, 1.5])
        monte(0, 0, .1, .28, .22, '#FFFFFF', 30, .035)

@figura('soluto-solvente', 'Uma colher com açúcar, um gobelé com água e um gobelé com a solução.', fundo=CREME, elev=22, margem=.08)
def _():
    colher(-1.9, -.1, .55, (0, -8, 180)); cilindro(-1.9, -.1, 0, .3, .55, 'madeira', bis=.06)
    gobele(-.25, 0, 0, 1.1, AGUA, .75); gobele(1.75, 0, 0, 1.1, '#6FCDF0', .82)
    for s, x in (('+', -1.08), ('=', .75)):
        if s == '+': caixa(x, 0, .52, .34, .1, .1, 'coral'); caixa(x, 0, .4, .1, .1, .34, 'coral')
        else: caixa(x, 0, .46, .34, .1, .09, 'coral'); caixa(x, 0, .66, .34, .1, .09, 'coral')
    parte('soluto', 'soluto', (-1.9, -.32, .78), 'É o que se dissolve: aqui, o açúcar.')
    parte('solvente', 'solvente', (-.25, -.55, .45), 'É o que dissolve: aqui, a água.')
    parte('solucao', 'solução', (1.75, -.55, .45), 'Mistura homogénea do soluto no solvente.')


@figura('concentracoes', 'Três gobelés com o mesmo volume e o mesmo corante, cada vez mais escuros.', fundo=CREME, elev=15, margem=.08)
def _():
    for x, cor, ch, nome, d in ((-1.5, '#FFC4DC', 'diluida', 'mais diluída', 'Pouco soluto para o volume de solução.'), (0, '#F0569E', 'intermedia', 'intermédia', 'Mesmo volume, com mais soluto do que a diluída.'), (1.5, '#8E0F52', 'concentrada', 'mais concentrada', 'Muito soluto para o volume de solução.')):
        gobele(x, 0, 0, 1.1, cor, .8); parte(ch, nome, (x, -.57, .45), d)


def balanca_dig(x, y, z=0, s=1, desce=0, cor='#5B6B82'):
    with grupo(x, y, z, esc=s):
        caixa(0, 0, 0, 1.15, 1.0, .3, cor, r=.08); caixa(0, -.5, .07, .55, .04, .15, '#BFF5D0', r=.02, emis=.35)
        cilindro(0, 0, .3, .12, .14 - desce, 'cinza', metal=.7, rug=.3); cilindro(0, 0, .44 - desce, .52, .09, '#DDE5EF', metal=.6, rug=.3, bis=.03)

@figura('preparar-solucao', 'Cinco momentos: pesar, dissolver, transferir, completar até ao traço e agitar.', fundo=CREME, elev=21, margem=.06)
def _():
    caixa(0, .95, 2.3, 6.0, 1.3, .14, 'madeira', r=.04, rug=.7)
    # 1 pesar, 2 dissolver, 3 transferir (em cima) · 4 completar, 5 agitar (em baixo)
    balanca_dig(-2.1, .95, 2.44); vidro_relogio(-2.1, .95, 2.97, .8)
    gobele(0, .95, 2.44, 1.0, '#8FD3F4', .65); vareta((-.15, .85, 2.54), (.55, .8, 3.99))
    balao_vol(2.25, .95, 2.44, .95, '#8FD3F4', .3); funil(2.25, .95, 3.74, .62)
    gobele(1.42, .95, 4.36, .55, '#8FD3F4', .5, marcas=False, rot=(0, 112, 0)); tubo([(2.0, .95, 4.36), (2.15, .95, 4.19), (2.22, .95, 3.89)], .035, '#5FBFEC')
    balao_vol(-1.05, -.6, 0, 1.0, '#8FD3F4', 1.22); pipeta(-1.05, -.6, 1.85, .55, cor='#5FBFEC'); gota(-1.05, -.6, 1.55, .9)
    balao_vol(1.35, -.6, .2, 1.0, '#8FD3F4', 1.36, rolha=True, rot=(0, 34, 0))
    for d in (1, -1):
        c = (1.75, -.6, 1.15); P = lambda a: (c[0] + d * 1.05 * math.cos(math.radians(a)), -.6, c[2] + d * 1.05 * math.sin(math.radians(a)))
        seta3(P(-30), P(30), 'coral', .045, curva=P(0))
    parte('pesar', 'pesar', (-2.1, .42, 2.59), 'Pesa o soluto na balança.')
    parte('dissolver', 'dissolver', (0, .45, 2.84), 'Dissolve o soluto num gobelé com pouca água.')
    parte('transferir', 'transferir', (2.25, .5, 2.79), 'Passa para um balão volumétrico.')
    parte('completar', 'completar até ao traço', (-1.05, -1.1, .4), 'Junta água até ao traço do balão.')
    parte('agitar', 'agitar', (1.55, -1.1, .65), 'Tapa o balão e agita para ficar homogénea.')


# ---------- estados e massa volúmica ----------
def cubo_gelo(x, y, z, s=.55, rz=0):
    caixa(x, y, z, s, s, s, mat('#CDEFFF', rug=.08, coat=.8, alfa=.8), r=s * .22, rot=(0, 0, rz)); esfera(x - s * .15, y - s * .5, z + s * .7, s * .07, 'branco', emis=.8)

def vapor(x, y, z, s=1):
    for dx, h in ((-.22, 0), (.05, .1), (.28, -.02)):
        tubo([(x + (dx + .09 * math.sin(i * 1.9)) * s, y, z + (h + i * .19) * s) for i in range(5)], .05 * s, 'branco', raios=[.5, 1, 1.3, 1.4, .6], rug=.9, coat=0, emis=.15)

@figura('mudancas-estado', 'Gelo, água líquida e vapor de água, com setas para as mudanças de estado.', fundo='#C9DCF5', elev=10, margem=.07)
def _():
    E = 2.9
    prato(-E, 0, 0, .75, '#7FA8E8'); cubo_gelo(-E - .24, .05, .08, .55, 12); cubo_gelo(-E + .3, -.02, .08, .5, -18); cubo_gelo(-E, .02, .63, .48, 30)
    gobele(0, 0, 0, 1.15, AGUA, .75)
    nuvem(E, 0, .65, 1.05, '#FFFFFF', emis=.25); vapor(E - .05, -.1, 1.15, 1.25)
    for s, z, cor in ((1, 1.05, 'coral'), (-1, .25, 'azul')):
        for x in (-E / 2, E / 2): seta3((x - s * .62, -.1, z), (x + s * .62, -.1, z), cor, .085)
    seta3((-E, 0, 1.45), (E - .25, 0, 2.5), 'violeta', .085, curva=(-.1, 0, 3.2))
    parte('solido', 'sólido', (-E, -.45, .3), 'Gelo: partículas arrumadas e muito juntas.')
    parte('liquido', 'líquido', (0, -.6, .5), 'Água: partículas juntas, mas desarrumadas.')
    parte('gas', 'gás', (E, -.45, .65), 'Vapor de água: partículas muito afastadas.')
    parte('fusao', 'fusão', (-E / 2, -.2, 1.05), 'Passagem de sólido a líquido.')
    parte('solidificacao', 'solidificação', (-E / 2, -.2, .25), 'Passagem de líquido a sólido.')
    parte('vaporizacao', 'vaporização', (E / 2, -.2, 1.05), 'Passagem de líquido a gás.')
    parte('condensacao', 'condensação', (E / 2, -.2, .25), 'Passagem de gás a líquido.')
    parte('sublimacao', 'sublimação', (-.1, -.1, 2.8), 'Passagem direta de sólido a gás.')


def termometro(x, y, z, a=1.8, rot=(0, 0, 0), nivel=.6):
    with grupo(x, y, z, rot):
        cilindro(0, 0, .1, .075, a, mat('#FFFFFF', alfa=.55, rug=.05, coat=.6, sss=0), bis=.05); esfera(0, 0, .12, .13, '#E5342B', rug=.2)
        cilindro(0, -.055, .12, .035, a * nivel, '#E5342B', bis=.01)
        for i in range(8): caixa(.04, -.075, .45 + i * (a - .5) / 8, .07, .012, .022, 'tinta', r=.004)

def placa_aq(x, y, z=0, s=1):
    with grupo(x, y, z, esc=s):
        caixa(0, 0, 0, 1.6, 1.4, .42, '#5B6B82', r=.12); cilindro(0, 0, .42, .66, .08, '#FF7A2E', emis=.6, bis=.02)
        for d in (-.4, .1): cilindro(d, -.72, .21, .11, .1, 'branco', rot=(90, 0, 0))
        esfera(.52, -.71, .22, .06, 'coral', emis=2)

@figura('aquecer-agua', 'Água a ferver num gobelé sobre uma placa de aquecimento, com um termómetro.', fundo='#FFEFD2', elev=13, margem=.08)
def _():
    placa_aq(0, 0); gobele(0, 0, .5, 1.45, '#6FD0F5', .92, alfa=.3, marcas=False)
    random.seed(8)
    for i in range(22): x, z = random.uniform(-.55, .45), random.uniform(.68, 1.75); esfera(x, -random.uniform(.05, .45), z, .035 + .05 * (z - .6) / 1.2 * random.random() + .02, 'branco', emis=.35, rug=.2)
    termometro(.28, -.15, .75, 2.3, rot=(0, 16, 0), nivel=.85); vapor(-.2, 0, 2.25, 1.35)
    parte('vapor', 'vapor de água', (-.48, -.05, 2.75), 'Água no estado gasoso, que sai do gobelé.')
    parte('termometro', 'termómetro', (.83, -.25, 2.7), 'Mede a temperatura: a água ferve a 100 °C.')
    parte('gobele', 'gobelé', (-.73, -.2, 1.85), 'Aguenta o calor e serve para aquecer líquidos.')
    parte('bolhas', 'bolhas', (-.25, -.72, 1.05), 'Na ebulição, o gás forma-se em todo o líquido.')
    parte('placa', 'placa de aquecimento', (-.45, -.71, .2), 'Fornece calor à água.')


@figura('coluna-densidade', 'Uma proveta larga com três camadas: azeite, água e mel, uma rolha a boiar e uma moeda no fundo.', fundo='#DCD3F7', elev=14, margem=.06)
def _():
    R = .62; P = [(0, .12), (R, .12), (R, 3.0), (R * 1.14, 3.1)]
    forma(poli_pts(6, R * 1.6), .12, '#7FB4E8', r=.03, z=.06); torno(P, cor=mat('#C4E2FF', **VD), suave=False); aro(R * 1.14, 3.1, .03); aro(R, .15)
    k = dict(alfa=.82, folga=.02, emis=.18, coat=.3, sss=0)
    liquido(P, .15, .95, '#FF9D00', **{**k, 'alfa': .6, 'emis': .4}); liquido(P, .96, 1.75, '#2FA8F0', **k); liquido(P, 1.76, 2.55, '#C9D411', **k)
    cilindro(.08, -.1, 2.47, .25, .28, '#C08552', bis=.04, rot=(8, -6, 0), grao=.5)
    cilindro(-.02, -.34, .24, .24, .08, '#FFD24A', metal=.6, rug=.25, emis=.55, rot=(28, 0, 0))
    parte('rolha', 'rolha de cortiça', (.08, -.66, 2.62), 'É menos densa do que os líquidos: flutua.')
    parte('azeite', 'azeite', (-.2, -.63, 2.15), 'Menos denso do que a água: fica por cima.')
    parte('agua', 'água', (.2, -.6, 1.35), 'Fica entre o azeite e o mel.')
    parte('mel', 'mel', (-.25, -.59, .65), 'Mais denso do que a água: fica em baixo.')
    parte('moeda', 'moeda', (.02, -.63, .3), 'Muito densa: vai ao fundo.')


@figura('cubos-iguais', 'Três cubos do mesmo tamanho em três balanças: cortiça, alumínio e ferro.', fundo='#FFEFD2', elev=16, margem=.07)
def _():
    for x, ch, nome, d, desce, k in ((-1.65, 'cortica', 'cortiça', 'Pouca massa em cada centímetro cúbico.', 0, dict(cor='#D19A5E', rug=.95, coat=0, grao=.9)),
                                     (0, 'aluminio', 'alumínio', 'Mais massa do que a cortiça no mesmo volume.', .055, dict(cor='#D5DCE6', metal=.8, rug=.32)),
                                     (1.65, 'ferro', 'ferro', 'O que tem mais massa em cada centímetro cúbico.', .11, dict(cor='#5A6270', metal=.85, rug=.45))):
        balanca_dig(x, 0, 0, 1.2, desce); z = (.53 - desce) * 1.2; caixa(x, 0, z, .75, .75, .75, k.pop('cor'), r=.05, **k)
        if ch == 'cortica':
            random.seed(2)
            for i in range(26): esfera(x + random.uniform(-.32, .32), -.378, z + random.uniform(.06, .69), random.uniform(.015, .035), '#8A5A32', esc=(1, .25, .8), n=10)
        parte(ch, nome, (x, -.39, z + .4), d)


def pedra(x, y, z, r=.3): rocha(x, y, z, r, '#7D8597', sem=4, esc=(1, .9, .85))

@figura('volume-pedra', 'Duas provetas iguais, antes e depois de mergulhar uma pedra: o nível da água sobe.', fundo='#FFEFD2', elev=10, margem=.08)
def _():
    R = .55; P = [(0, .12), (R, .12), (R, 2.7), (R * 1.14, 2.8)]
    for x, h in ((-1.25, 1.35), (1.25, 2.05)):
        with grupo(x, 0, 0):
            forma(poli_pts(6, R * 1.6), .12, '#7FB4E8', r=.03, z=.06); torno(P, cor=mat('#C4E2FF', **VD), suave=False); aro(R * 1.14, 2.8, .03); aro(R, .15)
            liquido(P, .15, h, '#38BDE8', alfa=.4); aro(R - .01, h, .018, '#1D6FD0'); tracos(R + .006, [.4 + .2 * i for i in range(11)], -140, -105, '#1F4E89')
    pedra(1.25, -.05, .45, .36)
    for i in range(6): caixa(-.55 + i * .22, -.35, 1.34, .12, .03, .04, 'tinta', r=.008)
    seta3((.55, -.35, 1.4), (.55, -.35, 2.05), 'coral', .06)
    parte('inicial', 'nível inicial', (-1.25, -R, 1.35), 'Volume da água antes de meter a pedra.')
    parte('final', 'nível final', (1.25, -R, 2.05), 'Volume da água mais o volume da pedra.')
    parte('pedra', 'pedra', (1.3, -.6, .5), 'O volume dela é a diferença entre os dois níveis.')


# ---------- separação ----------
METAL = dict(metal=.75, rug=.32)

def suporte(x, y, zs=(), alt=3.0, dx=1.0):
    """Suporte universal; em cada altura de zs, uma garra que chega até x + dx."""
    caixa(x, y, 0, 1.0, .85, .14, '#3E4A61', r=.04); cilindro(x, y, .1, .055, alt, 'cinza', **METAL)
    for z, r in zs:
        ex = x + dx - math.copysign(r, dx) if r else x + dx; caixa(x, y, z - .08, .2, .2, .16, '#3E4A61', r=.03); tubo([(x, y, z), (ex, y if not r else 0, z)], .04, 'cinza', suave=False, **METAL)
        if r: toro(x + dx, 0, z, r, .04, 'cinza', **METAL)

@figura('filtracao', 'Montagem de filtração: funil com papel de filtro num suporte, vareta, resíduo e filtrado.', fundo='#FFEFD2', elev=19, margem=.06)
def _():
    suporte(-1.6, .35, ((1.95, .3),), 3.0, 1.6)
    funil(0, 0, 1.3, 1.25, papel=True); random.seed(6)
    for i in range(60): t = (i / 60) ** .5; a = i * 2.399; grao(.5 * t * math.cos(a), .5 * t * math.sin(a), 2.17 + .3 * t ** 2 + .1 * (1 - t), .08, ('#8C5A22', '#B07B35', '#6B4A28')[i % 3], i)
    gobele(0, 0, 0, 1.15, '#7FD4F7', .45); gota(0, 0, .95, 1.1); gota(0, 0, .65, .8)
    vareta((.1, -.1, 2.25), (1.05, -.1, 3.55), .045)
    gobele(1.55, -.1, 2.85, .8, '#B98A4E', .65, marcas=False, rot=(0, -58, 0))
    tubo([(.93, -.1, 3.4), (.6, -.1, 3.0), (.3, -.1, 2.5)], .05, '#A97A40', raios=[1.2, .9, .8])
    parte('vareta', 'vareta', (.52, -.2, 2.86), 'Guia o líquido para dentro do funil.')
    parte('funil', 'funil', (0, -.14, 1.55), 'Segura o papel de filtro.')
    parte('papel', 'papel de filtro', (.55, -.45, 2.45), 'Deixa passar o líquido e retém os sólidos.')
    parte('residuo', 'resíduo', (-.2, -.12, 2.58), 'Sólido que fica retido no papel de filtro.')
    parte('filtrado', 'filtrado', (0, -.62, .25), 'Líquido que atravessou o filtro.')
    parte('suporte', 'suporte universal', (-1.6, .28, 1.0), 'Segura o material na montagem.')


AMPOLA = [(.08, 0), (.08, .45), (.11, .55), (.3, .85), (.55, 1.4), (.6, 1.75), (.5, 2.08), (.2, 2.3), (.15, 2.35), (.15, 2.55), (.19, 2.6)]

@figura('decantacao', 'Ampola de decantação com dois líquidos em camadas, presa num suporte.', fundo='#DCD3F7', elev=12, margem=.06)
def _():
    z = 1.35; suporte(-1.7, .35, ((z + 1.5, .6),), 4.0, 1.7)
    with grupo(0, 0, z):
        torno(AMPOLA, cor=mat('#C4E2FF', **VD), suave=False); aro(.19, 2.6, .025); cilindro(0, 0, 2.5, .13, .24, 'coral', r2=.19, bis=.03)
        liquido(AMPOLA, .08, 1.32, '#1D9BF0', .015, alfa=.85, emis=.15); liquido(AMPOLA, 1.33, 1.95, '#D9C70A', .03, alfa=.85, emis=.2)
        cilindro(-.17, 0, .27, .12, .34, '#5B6B82', rot=(0, 90, 0)); caixa(.25, 0, .09, .11, .11, .38, 'coral', r=.04)
    gobele(0, 0, 0, 1.0, '#1D9BF0', .3, alfa=.7); gota(0, 0, 1.0, 1.0); gota(0, 0, .65, .7)
    parte('ampola', 'ampola de decantação', (.35, -.3, z + 2.15), 'Separa líquidos que não se misturam.')
    parte('menos-denso', 'líquido menos denso', (-.15, -.6, z + 1.65), 'Fica em cima: aqui, o azeite.')
    parte('mais-denso', 'líquido mais denso', (.1, -.5, z + 1.05), 'Fica em baixo e sai primeiro: aqui, a água.')
    parte('torneira', 'torneira', (.25, -.13, z + .28), 'Abre-se para deixar sair o líquido de baixo.')


@figura('destilacao', 'Montagem de destilação simples: balão sobre a manta, termómetro, condensador e destilado.', fundo='#FFEFD2', elev=13, margem=.06)
def _():
    X = -1.9
    torno([(0, 0), (.85, 0), (.92, .12), (.82, .8), (.66, .86), (.6, .7), (0, .6)], X, 0, 0, '#3E78C9', suave=False); esfera(X + .45, -.76, .3, .1, 'amarelo', emis=.6)
    B = [(0, .62), (.4, .68), (.68, .95), (.74, 1.25), (.62, 1.6), (.36, 1.82), (.17, 1.92), (.15, 2.7), (.19, 2.74)]
    with grupo(X, 0, 0):
        vaso(B, aros=False); liquido(B, .65, 1.25, '#46B8EE', .03, alfa=.7)
        cilindro(0, 0, 2.66, .16, .2, 'coral', r2=.2, bis=.03); termometro(0, 0, 2.15, 1.5, nivel=.7)
        for i in range(6): esfera(.33 * math.cos(i * 2.4), -.55, .85 + .07 * i, .045, 'branco', emis=.5)
    a, b = Vector((X + .12, 0, 2.45)), Vector((1.55, 0, 1.35)); d = (b - a).normalized(); ang = math.degrees(math.atan2(d.x, d.z)); P = lambda t: a + (b - a) * t
    vareta(tuple(a), tuple(b), .06)
    o = P(.22); L = (b - a).length * .62
    with grupo(o.x, 0, o.z, (0, ang, 0)):
        torno([(.09, 0), (.24, .1), (.24, L - .1), (.09, L)], cor=mat('#8FD0FF', alfa=.35, rug=.04, coat=.6, sss=0), suave=False); aro(.24, .1); aro(.24, L - .1)
        cilindro(0, 0, .05, .085, L - .1, '#7FCBFF', alfa=.3, rug=.1)
    for t, s in ((.3, -1), (.76, 1)):
        q = P(t); tubo([(q.x, 0, q.z + s * .2), (q.x, 0, q.z + s * .55)], .07, '#46B8EE', suave=False)
    tubo([tuple(b), (1.75, 0, 1.2), (1.8, 0, .95)], .06, '#7CC0F0', alfa=.75, rug=.05)
    gobele(1.8, 0, 0, .75, '#7FD4F7', .45, marcas=False); gota(1.8, 0, .68, .9); gota(1.8, 0, .46, .7)
    parte('balao', 'balão de destilação', (X - .5, -.52, 1.45), 'Contém a solução que se vai ferver.')
    parte('manta', 'manta de aquecimento', (X - .2, -.9, .35), 'Aquece o balão de forma suave.')
    parte('termometro', 'termómetro', (X, -.13, 3.3), 'Indica a temperatura do vapor.')
    q = P(.53); parte('condensador', 'condensador', (q.x, -.26, q.z), 'Arrefece o vapor, que volta a líquido.')
    parte('destilado', 'destilado', (1.8, -.4, .2), 'Líquido obtido depois de o vapor condensar.')


def cristal(x, y, z, r, sem):
    random.seed(sem); caixa(x, y, z, r, r * .8, r * random.uniform(.9, 1.6), '#1E63E9', r=.012, rot=(random.uniform(-25, 25), random.uniform(-25, 25), random.uniform(0, 90)), rug=.08, coat=1, emis=.1)

@figura('cristalizacao', 'Cristalizador com solução: a água evapora devagar e formam-se cristais.', fundo='#FFEFD2', elev=30, margem=.07)
def _():
    P = [(0, 0), (1.45, 0), (1.52, .07), (1.52, .75), (1.6, .8)]
    torno(P, cor=mat('#C4E2FF', **VD), suave=False); aro(1.6, .8, .035); aro(1.52, .04, .025)
    liquido(P, 0, .32, '#8FD6F8', alfa=.35)
    for i in range(34): t = ((i + .5) / 34) ** .5; a = i * 2.399; cristal(1.2 * t * math.cos(a), 1.2 * t * math.sin(a), .06, .14 + .1 * (1 - t) + .03 * (i % 3), i)
    for x, y, z in ((-.75, .2, .75), (.1, .4, .95), (.85, .1, .7)): vapor(x, y, z, 1.05)
    parte('cristalizador', 'cristalizador', (-1.25, -.9, .45), 'Recipiente largo e baixo, que facilita a evaporação.')
    parte('evaporacao', 'água a evaporar', (.25, .4, 1.55), 'O solvente passa lentamente a vapor.')
    parte('cristais', 'cristais', (.15, -.3, .35), 'O sólido dissolvido fica, em cristais.')


def limalha(x, y, z, sem, c=.11):
    random.seed(sem); caixa(x, y, z, c, c * .22, c * .22, '#343B49', r=.004, rot=(random.uniform(-50, 50), random.uniform(-70, 70), random.uniform(0, 180)), metal=.6, rug=.4)

@figura('separacao-magnetica', 'Um íman a retirar a limalha de ferro que estava misturada com areia.', fundo='#C9DCF5', elev=20, margem=.07)
def _():
    monte(0, 0, 0, 1.7, .75, '#EDC069', 260, .05)
    random.seed(9); Q = [(random.random() ** .6, random.uniform(0, 6.28)) for _ in range(90)]
    for i, (t, a) in enumerate(Q): limalha(1.6 * t * math.cos(a), 1.6 * t * math.sin(a), .75 * (1 - t) + .07, i, .14)
    with grupo(.15, 0, 2.0, (0, -8, 0)):
        U = lambda a: (.62 * math.cos(math.radians(a)), 0, .75 + .62 * math.sin(math.radians(a)))
        tubo([(.62, 0, .3)] + [U(i * 15) for i in range(13)] + [(-.62, 0, .3)], .22, '#E5342B', suave=False)
        for d in (1, -1): cilindro(d * .62, 0, -.05, .23, .38, '#DDE3EC', metal=.8, rug=.25)
        random.seed(12)
        for i in range(120):
            d = 1 if i % 2 else -1; h = random.random(); limalha(d * .62 + random.uniform(-.2, .2) * (1 - h * .6), random.uniform(-.2, .2) * (1 - h * .6), -.08 - h * .42, i + 100, .15)
    for i in range(14): random.seed(i + 40); limalha(random.choice((-.5, .75)) + random.uniform(-.2, .2), random.uniform(-.2, .2), random.uniform(.9, 1.45), i + 300, .13)
    parte('iman', 'íman', (-.55, -.24, 3.1), 'Atrai o ferro, mas não atrai a areia.')
    parte('limalha', 'limalha de ferro', (-.5, -.3, 1.7), 'Pedacinhos de ferro, atraídos pelo íman.')
    parte('areia', 'areia', (.85, -1.1, .25), 'Não é atraída pelo íman: fica.')


@figura('peneiracao', 'Uma peneira a separar grãos grandes, que ficam na rede, de grãos finos, que passam.', fundo='#FFEFD2', elev=30, margem=.07)
def _():
    monte(0, 0, 0, 1.15, .7, '#EDC069', 150, .045)
    with grupo(0, 0, 1.95):
        torno([(1.3, 0), (1.45, 0), (1.45, .5), (1.3, .5), (1.3, 0)], cor='#C98B52', suave=False); toro(0, 0, .5, 1.375, .08, 'madeirae'); toro(0, 0, .02, 1.375, .08, 'madeirae')
        for i in range(-6, 7):
            v = i * .2; h = math.sqrt(1.32 ** 2 - v * v); tubo([(v, -h, .06), (v, h, .06)], .014, '#6B7890', suave=False, **METAL); tubo([(-h, v, .06), (h, v, .06)], .014, '#6B7890', suave=False, **METAL)
        for i in range(17): t = ((i + .5) / 17) ** .5; a = i * 2.399; grao(t * math.cos(a), t * math.sin(a), .24, .2 + .04 * (i % 3), ('#8C6A4A', '#A98460', '#75624F')[i % 3], i)
    random.seed(3)
    for i in range(130): a = random.uniform(0, 6.28); t = random.random() ** .5 * .75; esfera(t * math.cos(a), t * math.sin(a), random.uniform(.55, 1.95), random.uniform(.022, .04), '#E3AD4C', n=8)
    for d in (1, -1): seta3((d * 1.35, 0, 2.85), (d * 2.05, 0, 2.85), 'coral', .06)
    seta3((-1.35, 0, 2.85), (-2.05, 0, 2.85), 'coral', .06)
    parte('peneira', 'peneira', (-1.2, -.82, 2.2), 'Rede que só deixa passar os grãos pequenos.')
    parte('grandes', 'grãos grandes', (.2, -.45, 2.45), 'Ficam retidos na peneira.')
    parte('finos', 'grãos finos', (0, -.9, .35), 'Passam pela rede e caem.')


@figura('cromatografia', 'Cromatografia em papel: o solvente sobe pelo papel e separa as cores de uma tinta.', fundo='#DCD3F7', elev=10, margem=.07)
def _():
    P = [(0, 0), (.95, 0), (1.02, .08), (1.02, 2.5), (1.1, 2.6)]
    vaso(P, aros=True); liquido(P, 0, .45, '#7FD4F7', alfa=.4)
    vareta((-1.45, 0, 2.66), (1.45, 0, 2.66), .06)
    caixa(0, 0, .22, 1.0, .03, 2.44, 'branco', r=.006, emis=.12, rug=.9, coat=0); toro(0, 0, 2.66, .09, .03, 'branco', rot=(0, 90, 0), esc=(1, 1, 1))
    caixa(0, -.022, .65, .86, .006, .018, 'cinza', r=.002)
    for z, c, e in ((.66, '#2B2B3A', .09), (1.05, '#F5C400', .14), (1.55, '#E8357E', .16), (2.08, '#1E7BE0', .17)): esfera(0, -.02, z, e, c, esc=(1.1, .08, .85), rug=.9, coat=0)
    parte('papel', 'papel', (-.33, -1.06, 2.04), 'É por ele que o solvente sobe.')
    parte('solvente', 'solvente', (.6, -.86, .25), 'Sobe pelo papel e arrasta os corantes.')
    parte('corantes', 'corantes separados', (.07, -1.06, 1.73), 'Cada corante sobe até uma altura diferente.')
    parte('tinta', 'ponto de tinta', (0, -1.06, .84), 'Sítio onde se pôs a tinta no início.')


# ---------- transformações e objetos ----------
def chama(x, y, z, s=1):
    torno([(0, 0), (.13, .08), (.16, .2), (.09, .42), (0, .66)], x, y, z, '#FF8A14', esc=s, emis=1.1, alfa=.75)
    torno([(0, .03), (.07, .09), (.085, .18), (.04, .3), (0, .4)], x, y - .11 * s, z, '#FFE45C', esc=s, emis=1.6)

def gelo_derreter(x=0, y=0, z=0):
    with grupo(x, y, z):
        forma([(-.78, -.1), (-.4, -.5), (.15, -.4), (.7, -.55), (.85, 0), (.45, .4), (-.2, .45), (-.6, .3)], .05, '#48BDF0', r=.02, suave=True, z=.025, rug=.05, coat=1)
        cubo_gelo(-.2, .08, .04, .65, 18); cubo_gelo(.36, -.12, .04, .4, -20); gota(-.45, -.3, .3, 1.0, '#48BDF0')

def papel_rasgado(x=0, y=0, z=0):
    Z = [(0, 0), (.12, .2), (-.06, .4), (.1, .6), (-.08, .8), (.09, 1.0), (-.04, 1.18), (.04, 1.35)]
    with grupo(x, y, z):
        for d, ang in ((-1, 10), (1, -10)):
            with grupo(d * .2, 0, .02, (0, ang, 0)):
                pts = [(d * .62, 0)] + Z + [(d * .62, 1.35)]; forma(pts if d > 0 else pts[::-1], .05, '#FFFDF5', r=.008, rot=(90, 0, 0), rug=.9, coat=0, emis=.1)
                for i in range(5): caixa(d * .37, -.062, .25 + i * .21, .34, .014, .045, '#5B8DEF', r=.003)

def acucar(x=0, y=0, z=0):
    with grupo(x, y, z):
        gobele(0, 0, 0, 1.15, '#7FD4F7', .75, marcas=False, alfa=.3)
        for a, b, c, t in ((-.15, -.2, .08, .22), (.18, 0, .06, .2), (.02, -.25, .3, .15), (.05, -.1, 1.6, .24)): caixa(a, b, c, t, t, t, 'branco', r=.02, rot=(10, 20, 30), emis=.25, grao=.6)
        for i in range(14): esfera(.3 * math.cos(i * 2.4), -.3 + .1 * math.sin(i), .12 + .045 * i, .022, 'branco', emis=.6)

def vela(x=0, y=0, z=0):
    with grupo(x, y, z):
        torno([(0, 0), (.5, .02), (.62, .1), (.56, .12), (0, .08)], cor='#E9B93C', metal=.7, rug=.3)
        cilindro(0, 0, .08, .24, .85, '#FF6F6F', bis=.05); tubo([(0, 0, .9), (0, 0, 1.04)], .022, 'preto')
        for a, h in ((-1.9, .65), (-1.0, .78)): tubo([(.245 * math.cos(a), .245 * math.sin(a), .92), (.25 * math.cos(a), .25 * math.sin(a), h)], .045, '#FF6F6F', raios=[.8, 1.2])
        chama(0, 0, 1.03, 1.0)

def prego(x=0, y=0, z=0):
    with grupo(x, y, z, (0, -22, 0)):
        k = dict(metal=.45, rug=.75, coat=0)
        cilindro(-.7, 0, .42, .12, 1.3, '#9A4A22', rot=(0, 90, 0), **k); cone(.6, 0, .42, .12, .32, '#9A4A22', rot=(0, 90, 0), **k); cilindro(-.82, 0, .42, .3, .13, '#8C4320', rot=(0, 90, 0), **k)
        random.seed(5)
        for i in range(45):
            t = random.uniform(-.65, .6); a = random.uniform(-3.14, .3); esfera(t, .115 * math.cos(a), .42 + .115 * math.sin(a), random.uniform(.025, .055), ('#D96C1F', '#6B2E12', '#F08A2C')[i % 3], esc=(1.3, .7, .7), n=10, rug=.95, coat=0)

def ovo(x=0, y=0, z=0):
    with grupo(x, y, z):
        torno([(0, 0), (.7, 0), (.85, .22), (.9, .24), (.8, .22), (.66, .07), (0, .06)], cor='#3A4356', metal=.6, rug=.35); tubo([(.82, 0, .19), (1.45, 0, .25)], .075, '#5A3A26')
        forma([(-.55, -.1), (-.35, -.45), (.1, -.38), (.45, -.45), (.55, 0), (.35, .42), (-.1, .32), (-.45, .4)], .07, '#FFFFFF', r=.03, suave=True, z=.1, emis=.15, rug=.25)
        esfera(0, -.03, .13, .24, '#FFAE0D', esc=(1, 1, .7), rug=.15, coat=1, emis=.15)

def fosforo(x=0, y=0, z=0):
    with grupo(x, y, z, (0, 16, 0)): caixa(0, 0, 0, .13, .13, 1.35, '#E7BE82', r=.02); esfera(0, 0, 1.4, .13, '#7A2418', esc=(1, 1, 1.35), rug=.8); chama(0, -.02, 1.48, 1.5)

def maca_meia(castanha=False):
    q = [(0, 1.02), (.2, 1.1), (.46, 1.02), (.6, .72), (.52, .3), (.3, .04), (.14, 0), (0, .08)]
    pts = q + [(-a, b) for a, b in q[::-1][1:-1]]
    corte(pts, .28, '#E5342B', suave=True, r=.05)
    corte([(a * .86, .08 + b * .86) for a, b in pts], .05, '#D9A45C' if castanha else '#FFF3C9', y=-.03, suave=True, r=.01)
    if castanha:
        for a, b, e in ((-.22, .72, .11), (.2, .42, .13), (-.12, .28, .08), (.24, .8, .08)): esfera(a, -.035, b, e, '#A8702F', esc=(1, .1, .8), rug=.8, coat=0)
    for d in (1, -1): esfera(d * .09, -.045, .55, .06, '#5A3218', esc=(.7, .35, 1.2), rot=(0, d * 30, 0))
    tubo([(0, .1, .98), (.05, .1, 1.3)], .035, '#6B4020')

def copo(x=0, y=0, z=0, camadas=((0, .95, '#7FD4F7'),), s=1, **k):
    P = [(0, 0), (.4, 0), (.44, .05), (.54, 1.3), (.57, 1.33)]
    with grupo(x, y, z, esc=s):
        vaso(P)
        for h0, h1, cor in camadas: liquido(P, h0, h1, cor, **k)


@figura('sinais-reacao', 'Quatro sinais de reação: mudança de cor, bolhas de gás, formação de um sólido e chama.', fundo='#DCD3F7', elev=17, margem=.07)
def _():
    caixa(0, .9, 1.95, 5.6, 1.2, .14, 'madeira', r=.04, rug=.7)
    T = [(0, 0), (.16, .03), (.24, .2), (.24, 1.4), (.29, 1.47)]
    for x, c in ((-2.15, '#8A3FE0'), (-.85, '#FF5FA2')):
        with grupo(x, .9, 2.09): vaso(T, c, .85, aros=False, alfa=.85, emis=.15)
    seta3((-1.75, .9, 2.65), (-1.2, .9, 2.65), 'tinta', .055)
    gobele(1.5, .9, 2.09, 1.15, '#8FDCF5', .8, marcas=False, alfa=.35)
    random.seed(7)
    for i in range(34): esfera(1.5 + random.uniform(-.42, .42), .9 - random.uniform(.2, .5), 2.2 + random.uniform(0, 1.0), random.uniform(.035, .085), 'branco', emis=.5, rug=.2)
    gobele(-1.5, -.6, 0, 1.15, '#9FE0FA', .9, marcas=False, alfa=.28)
    torno([(0, .05), (.5, .05), (.45, .2), (.2, .3), (0, .33)], -1.5, -.6, 0, '#FFC400', rug=.95, emis=.15)
    for i in range(22): esfera(-1.5 + .4 * math.cos(i * 2.4) * ((i % 5 + 2) / 6), -.6 + .35 * math.sin(i * 2.4), .35 + .025 * i, .045, '#FFC400', n=10, emis=.2)
    with grupo(1.5, -.6, 0):
        for a in (25, -25, 70): cilindro(-.6 * math.cos(math.radians(a)), -.6 * math.sin(math.radians(a)), .13, .13, 1.2, '#8A5A32', rot=(0, 90, a), bis=.04)
        chama(0, -.1, .2, 2.0); chama(-.3, .05, .2, 1.3); chama(.32, .05, .2, 1.45)
    parte('cor', 'mudança de cor', (-.85, .66, 2.55), 'Uma cor nova pode indicar uma substância nova.')
    parte('gas', 'libertação de gás', (1.5, .3, 2.7), 'As bolhas mostram que se está a formar um gás.')
    parte('solido', 'formação de um sólido', (-1.5, -1.17, .2), 'Aparece um precipitado, que assenta no fundo.')
    parte('chama', 'libertação de calor e luz', (1.5, -.8, .95), 'A chama mostra que se liberta energia.')


@figura('fisicas-quimicas', 'Seis transformações: em cima gelo, papel e açúcar; em baixo vela, prego e ovo.', fundo='#FFEFD2', elev=19, margem=.07)
def _():
    caixa(0, .9, 2.05, 6.6, 1.3, .14, 'madeira', r=.04, rug=.7)
    gelo_derreter(-2.2, .9, 2.19); papel_rasgado(0, .9, 2.19); acucar(2.2, .9, 2.19)
    vela(-2.2, -.5, 0); prego(0, -.5, 0); ovo(2.0, -.5, 0)
    parte('gelo', 'gelo a fundir', (-2.4, .48, 2.5), 'Física: muda o estado, a água é a mesma.')
    parte('papel', 'papel rasgado', (.45, .84, 3.0), 'Física: muda o tamanho, continua a ser papel.')
    parte('acucar', 'açúcar a dissolver', (2.2, .28, 2.65), 'Física: o açúcar continua lá, dissolvido.')
    parte('vela', 'vela a arder', (-2.2, -.76, .55), 'Química: formam-se substâncias novas ao arder.')
    parte('prego', 'prego enferrujado', (.1, -.66, .48), 'Química: forma-se ferrugem, uma substância nova.')
    parte('ovo', 'ovo a fritar', (2.0, -.78, .3), 'Química: a clara muda e não volta atrás.')


@figura('vinagre-bicarbonato', 'Um frasco com vinagre e bicarbonato: o gás que se liberta enche um balão.', fundo='#FFEFD2', elev=12, margem=.07)
def _():
    s = 1.35
    erlen(0, 0, 0, s, '#E8C468', .5)
    random.seed(4)
    for i in range(26): esfera(random.uniform(-.4, .4), -random.uniform(.35, .55), random.uniform(.1, .8), random.uniform(.03, .065), 'branco', emis=.5, rug=.2)
    torno([(.24, 1.7), (.27, 1.95), (.2, 2.15), (.45, 2.4), (.78, 2.8), (.8, 3.15), (.55, 3.5), (0, 3.65)], cor='#F0569E', rug=.15, coat=1); toro(0, 0, 1.75, .25, .04, '#C73A7E')
    monte(1.7, -.2, .1, .42, .35, '#FFFFFF', 40, .04); prato(1.7, -.2, 0, .7, '#7FA8E8')
    parte('vinagre', 'vinagre', (-.45, -.65, .3), 'Um dos reagentes: é um ácido.')
    parte('gas', 'dióxido de carbono', (-.2, -.75, 2.95), 'Gás que se forma e enche o balão.')
    parte('balao', 'balão', (.65, -.4, 2.6), 'Guarda o gás libertado.')
    parte('bicarbonato', 'bicarbonato de sódio', (1.7, -.55, .25), 'O outro reagente: um pó branco.')


@figura('puro-agua', 'Duas garrafas: água destilada e água mineral, esta com pontos coloridos que são sais.', fundo='#C9DCF5', elev=12, margem=.07)
def _():
    P = [(0, 0), (.6, 0), (.68, .08), (.68, 1.7), (.55, 2.05), (.24, 2.35), (.22, 2.65), (.25, 2.67)]
    for x, tampa in ((-1.15, 'branco'), (1.15, '#23B26D')):
        with grupo(x, 0, 0): vaso(P, '#A5E3FA', 1.85, alfa=.25); cilindro(0, 0, 2.62, .27, .24, tampa, bis=.04)
    random.seed(11)
    for i in range(34): a = i * 2.399; t = .52 * ((i % 7 + 1) / 7) ** .5; esfera(1.15 + t * math.cos(a), t * math.sin(a), .14 + 1.62 * i / 34, .065, ('#FF5D5D', '#FF9F1C', '#8A5CF6', '#23B26D')[i % 4], n=12, emis=.3)
    parte('destilada', 'água destilada', (-1.15, -.7, 1.0), 'Substância: só tem água.')
    parte('mineral', 'água mineral', (1.15, -.7, 1.0), 'Mistura homogénea: água com sais dissolvidos.')
    parte('sais', 'sais minerais', (1.55, -.56, 1.55), 'Estão dissolvidos; os pontos só servem para os imaginar.')


@objeto('gelo-derreter', 'gelo a derreter', 'melting ice', 'de la glace qui fond')
def _(): gelo_derreter()
@objeto('papel-rasgado', 'papel rasgado', 'torn paper', 'un papier déchiré')
def _(): papel_rasgado()
@objeto('vela-acesa', 'vela acesa', 'lit candle', 'une bougie allumée')
def _(): vela()
@objeto('prego-ferrugem', 'prego enferrujado', 'rusty nail', 'un clou rouillé')
def _(): prego()
@objeto('ovo-estrelado', 'ovo estrelado', 'fried egg', 'un œuf au plat', elev=38)
def _(): ovo()
@objeto('fosforo-aceso', 'fósforo aceso', 'lit match', 'une allumette allumée')
def _(): fosforo()

@objeto('macas-cortadas', 'maçã cortada', 'cut apple', 'une pomme coupée')
def _():
    with grupo(-.65, 0, 0, (0, 0, 8)): maca_meia()
    with grupo(.65, 0, 0, (0, 0, -8)): maca_meia(True)

@objeto('copo-leite', 'copo de leite', 'glass of milk', 'un verre de lait')
def _(): copo(camadas=((0, 1.05, '#FFFFFF'),), folga=.012, emis=.25, coat=.2, sss=0)
@objeto('copo-agua-azeite', 'copo de água com azeite', 'glass of water and oil', 'un verre d’eau et d’huile')
def _(): copo(camadas=((0, .72, '#38BDE8'), (.73, 1.1, '#E3C708')), alfa=.85, emis=.2)
@objeto('copo-agua-sal', 'copo de água salgada', 'glass of salt water', 'un verre d’eau salée')
def _():
    copo(camadas=((0, 1.05, '#8FD6F8'),), alfa=.55)
    with grupo(.95, -.2, 0): cilindro(0, 0, 0, .27, .55, '#D8E8F8', bis=.06, rug=.1); cilindro(0, 0, .53, .29, .2, 'cinza', bis=.08, **METAL); [esfera(a, b, .73, .03, 'tinta') for a, b in ((0, -.08), (.1, .04), (-.1, .04))]

@objeto('granito-bloco', 'bloco de granito', 'granite block', 'un bloc de granite')
def _():
    caixa(0, 0, 0, 1.5, .9, 1.0, '#B9AFA8', r=.12, rug=.6); random.seed(6)
    for i in range(230):
        c = ('#2F2F36', '#F4F1EC', '#D08C7A', '#6E6A70')[i % 4]; e = random.uniform(.03, .08); f = i % 3
        x, z = random.uniform(-.66, .66), random.uniform(.09, .9); y = random.uniform(-.36, .36)
        esfera(*((x, -.445, z) if f == 0 else (x, y, .995) if f == 1 else (.745, y, z)), e, c, esc=((1, .15, .8), (1, .8, .15), (.15, 1, .8))[f], rot=(0, 0, 0), n=10, rug=.4)

@objeto('barra-ouro', 'barra de ouro', 'gold bar', 'un lingot d’or', elev=24)
def _():
    o = dict(metal=.9, rug=.22, coat=.5)
    def f(bm):
        V = [bm.verts.new((sx * l, sy * p, z)) for z, l, p in ((0, .9, .48), (.5, .7, .33)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        for i in range(4): j = (i + 1) % 4; bm.faces.new((V[i], V[j], V[j + 4], V[i + 4]))
        bm.faces.new(V[4:]); bm.faces.new(V[3::-1])
    b = _obj_(_bm_(f), mat('#FFC21A', **o), (0, 0, 0)); m = b.modifiers.new('b', 'BEVEL'); m.width = .05; m.segments = 4
    for p in b.data.polygons: p.use_smooth = False

@objeto('salada', 'salada', 'salad', 'une salade', elev=34)
def _():
    torno([(0, 0), (.5, .02), (.95, .45), (1.02, .62), (.93, .62), (.85, .45), (.45, .1), (0, .1)], cor='#5AA9E6')
    random.seed(2)
    for i in range(34): a = i * 2.399; t = .72 * ((i + .5) / 34) ** .5; esfera(t * math.cos(a), t * math.sin(a), .5 + .2 * (1 - t), .27, ('#58B84A', '#8BD65C', '#3F9C3A')[i % 3], esc=(1, .8, .32), rot=(random.uniform(-35, 35), random.uniform(-35, 35), i * 50), n=16, grao=.8)
    for a, b in ((-.42, -.3), (.35, -.42), (.15, .2)): esfera(a, b, .86, .19, '#E8352B', coat=1, rug=.15)
    for a, b in ((-.1, -.45), (.52, .02), (-.45, .2)): cilindro(a, b, .72, .2, .07, '#2F7D32', rot=(22, 10, 0)); cilindro(a, b, .745, .165, .07, '#D5F0A8', rot=(22, 10, 0))
    for i in range(5): tubo([(.3 * math.cos(i), .3 * math.sin(i * 2), .82), (.5 * math.cos(i + .6), .45 * math.sin(i * 2 + .7), .86)], .035, '#FF8C1A', suave=False)

@objeto('ar-balao', 'balão cheio de ar', 'balloon', 'un ballon')
def _():
    torno([(0, .35), (.2, .45), (.62, .95), (.75, 1.45), (.58, 1.95), (0, 2.2)], cor='#F04F5F', rug=.12, coat=1); cone(0, 0, .25, .14, .16, '#D93A4A'); toro(0, 0, .26, .11, .035, '#D93A4A')
    tubo([(0, 0, .25), (.1, 0, -.05), (-.08, 0, -.35), (.05, 0, -.65)], .018, 'tinta')

@objeto('alianca', 'aliança de ouro', 'gold ring', 'une alliance en or', elev=28)
def _(): toro(0, 0, .72, .62, .11, '#FFC21A', rot=(72, 0, 12), metal=.9, rug=.18, coat=.5)
