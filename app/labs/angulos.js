// A boca do crocodilo: abre o maxilar e vê o ângulo passar de agudo a reto, obtuso e raso.
import { T } from '../tres/motor.js';
import { em, grupo, caixa, esfera, cilindro, cone } from '../tres/pecas3.js';
import { limita } from '../nucleo/util.js';

const HY = 1.15, TIPOS = { fechado: ['#AEB9C9', 'Boca fechada: ainda não há abertura.'], agudo: ['#E89B00', '**Agudo**: mais fechado que o reto.'], reto: ['#2F6BF0', '**Reto**: como o canto de uma folha.'], obtuso: ['#8A5CF6', '**Obtuso**: mais aberto que o reto, menos que o raso.'], raso: ['#F0484E', '**Raso**: os lados formam uma linha reta.'] };
const tipo = a => a < 3 ? 'fechado' : a < 87 ? 'agudo' : a <= 93 ? 'reto' : a < 177 ? 'obtuso' : 'raso';

export default {
  async criar(P, ui) {
    P.fundo('#DCE8FF', '#B9CFFF'); P.chao('branco', 3.9, { a: .35 });
    P.olha({ para: [.22, 1.32, 0], cabe: [5.55, 4.4], az: 0, el: 10, elMin: 3, elMax: 40, azMin: -28, azMax: 28 });
    const V = 'verde', VC = '#45CB87', VE = 'verdee', BOCA = '#FF8FA3';
    const dente = (x, y, z, baixo) => { const d = cone(.075, .2, 'branco', { bis: .02 }); d.position.set(x, y, z); if (baixo) d.rotation.x = Math.PI; return d; };
    // maxilar de baixo, dobradiça, corpo, olhos, patas e cauda
    const fixo = grupo(
      em(caixa(2.4, .38, .82, V, { r: .17 }), -1.17, HY - .19, 0), em(caixa(2.05, .05, .6, BOCA, { r: .02 }), -1.24, HY - .018, 0),
      [0, 1, 2, 3, 4].map(i => [-1, 1].map(l => dente(-.55 - i * .38, HY - .04, l * .36))),
      em(cilindro(.18, .98, VE, { bis: .05 }), 0, HY - .18, -.49, { rot: [90, 0, 0] }),
      em(caixa(1.25, .68, 1.22, V, { r: .32 }), .48, .47, 0), em(caixa(1.3, .58, 1.04, V, { r: .27 }), 1.38, .45, 0), em(caixa(1.85, .2, 1.1, '#BDEFC9', { r: .09 }), .9, .26, 0),
      [-1, 1].map(l => [em(esfera(.32, V), .42, .86, l * .66), em(esfera(.23, 'branco', { rug: .15 }), .33, .9, l * .82), em(esfera(.12, 'preto', { rug: .1 }), .25, .91, l * 1.0), em(esfera(.038, 'branco'), .2, .97, l * 1.09)]),
      [.35, 1.6].map(x => [-1, 1].map(l => [em(caixa(.46, .28, .38, V, { r: .13 }), x, .14, l * .62), [-1, 0, 1].map(k => em(esfera(.05, 'branco'), x - .22, .09, l * .62 + k * .11))])),
      em(cone(.33, 1.1, V, { bis: .02 }), 1.82, .44, 0, { rot: [0, 0, -82] }),
      [1.05, 1.4, 1.75].map(x => [-1, 1].map(l => em(cone(.11, .18, VE, { bis: .02 }), x, .7, l * .42))),
      [2.2, 2.5].map((x, i) => em(cone(.11 - i * .02, .21, VE, { bis: .02 }), x, .63 - i * .06, 0)));
    // maxilar de cima: roda à volta da dobradiça
    const cima = em(grupo(
      em(caixa(2.4, .38, .82, VC, { r: .17 }), -1.17, .19, 0), em(caixa(2.05, .05, .6, BOCA, { r: .02 }), -1.24, .018, 0),
      [0, 1, 2, 3, 4].map(i => [-1, 1].map(l => dente(-.74 - i * .38, .04, l * .37, true))),
      [-1, 1].map(l => [em(esfera(.15, VC), -2.08, .38, l * .2), em(esfera(.06, VE), -2.1, .52, l * .2)]),
      [-1.4, -1.05, -.7].map(x => em(cone(.11, .17, VE, { bis: .02 }), x, .36, 0))), 0, HY, 0);
    P.poe(fixo, cima);
    // canas e flores à volta
    const cana = (x, z, a) => grupo(em(cilindro(.035, a, '#3FA463'), x, 0, z), em(cilindro(.085, .36, 'madeirae', { bis: .07 }), x, a - .06, z));
    P.poe(cana(2.75, -1.1, 1.7), cana(3.05, -.8, 1.25), cana(2.45, -1.45, 1.15), cana(-2.9, -1.3, 1.1), cana(-2.6, -1.55, .8));
    [[-2.2, 1.2, 'rosa'], [-.6, 1.9, 'amarelo'], [2.3, 1.3, 'violeta'], [-3, .2, 'coral']].forEach(([x, z, c]) => P.poe(grupo([0, 1, 2, 3, 4].map(i => em(esfera(.085, c, { esc: [1, .5, 1] }), x + Math.cos(i * 1.256) * .11, .05, z + Math.sin(i * 1.256) * .11)), em(esfera(.07, 'branco'), x, .08, z))));
    // o setor colorido entre os dois maxilares
    const cheio = new T.MeshBasicMaterial({ color: '#FFCB3C', transparent: true, opacity: .55, side: T.DoubleSide, depthWrite: false }), orla = new T.MeshBasicMaterial({ color: '#E89B00', side: T.DoubleSide });
    const setor = em(new T.Mesh(new T.BufferGeometry(), cheio), 0, HY, .02), arco = em(new T.Mesh(new T.BufferGeometry(), orla), 0, HY, .03); P.poe(setor, arco);
    // o canto da folha e o quadradinho do ângulo reto
    const folha = grupo(em(caixa(1.55, 1.75, .04, 'branco', { r: .015, rug: .8, verniz: 0 }), -.775, .875, 0), [.3, .6, .9, 1.2, 1.5].map(y => em(caixa(1.42, .022, .01, '#8FB6FF'), -.775, y, .025)), em(caixa(.022, 1.62, .01, 'coral'), -1.3, .875, .028)); P.poe(em(folha, 0, HY, -.22));
    const quad = P.poe(em(grupo(em(caixa(.05, .4, .05, 'tinta', { r: .02 }), -.38, .2, 0), em(caixa(.4, .05, .05, 'tinta', { r: .02 }), -.19, .38, 0)), 0, HY, .46));
    const nome = P.rotulo('', new T.Vector3(-.75, .05, 1), { cls: 'forte' });
    let ang = 30, comFolha = false, agarrado = false, calaNome = false, regua = null; const info = ui.info('');
    function poe(a, daRegua) {
      a = limita(a, 0, 180); if (a >= 87 && a <= 93) a = 90; if (a >= 177) a = 180; if (a < 3) a = 0;
      const antes = tipo(ang), t = tipo(a); ang = a; cima.rotation.z = -a * Math.PI / 180;
      setor.geometry.dispose(); arco.geometry.dispose(); const ini = Math.PI - a * Math.PI / 180, abre = Math.max(.001, a * Math.PI / 180);
      setor.geometry = new T.CircleGeometry(1.3, 64, ini, abre); arco.geometry = new T.RingGeometry(1.27, 1.37, 64, 1, ini, abre); setor.visible = arco.visible = a > 0;
      const [c, frase] = TIPOS[t]; cheio.color.set(c); orla.color.set(c); quad.visible = t === 'reto';
      nome.el.style.background = c; nome.poe(t === 'fechado' ? 'fechado' : `ângulo **${t}**`); nome.ve(!calaNome); info.poe(calaNome ? 'Olha bem para a abertura.' : frase);
      if (antes !== t && t !== 'fechado') { P.som(t === 'reto' ? 'estrela' : 'pop'); }
      if (!daRegua) regua?.poe(Math.round(a));
    }
    const boca = v => { folha.visible = v; bot?.lista[0].classList.toggle('on', v); comFolha = v; };
    const bot = ui.botoes([{ t: 'Canto da folha', i: 'regua', f: () => boca(!comFolha) }, { t: 'Fechar', i: 'refazer', f: () => anima(0) }]);
    regua = ui.regua({ t: 'Abrir a boca', min: 0, max: 180, valor: 30, f: v => { poe(v, true); }, fmt: v => tipo(v) });
    boca(false); poe(30);
    let vez = 0; const anima = (b, ms = 700) => { const a = ang, eu = ++vez; return P.anima(ms, k => { if (eu === vez) poe(a + (b - a) * k); }); };
    let de = 0, ult = 0; const rad = p => Math.atan2(p.y - HY, p.x) * 180 / Math.PI;
    P.arrasta(cima, { plano: 'frente', ini(o, p) { vez++; agarrado = true; ult = rad(p); de = ang; }, move(o, w, p) { let d = ult - rad(p); d = ((d + 540) % 360) - 180; ult = rad(p); de = limita(de + d, 0, 180); poe(de); }, fim() { agarrado = false; } });
    const prepara = (a, nomeOculto = false) => () => { vez++; calaNome = nomeOculto; boca(false); poe(a); }, parado = () => !agarrado;
    const resolve = a => async () => { agarrado = false; await anima(a, 300); };
    return {
      poe, boca,
      desafios: [
        { texto: 'Abre a boca devagar, até o ângulo **deixar de ser agudo**.', prepara: prepara(20), feito: () => ang >= 90, resolve: resolve(90), depois: 'Deixa de ser agudo no **reto**: a boca fica como o canto de uma folha.' },
        { texto: 'Agora faz um ângulo **obtuso** e larga.', prepara: prepara(30), feito: () => parado() && ang > 100 && ang < 170, resolve: resolve(135), depois: 'O **obtuso** é mais aberto que o reto, mas não chega a ser uma linha reta.' },
        { texto: 'Volta a fechar até teres um ângulo **agudo**. Compara com o canto da folha.', prepara: prepara(135), feito: () => parado() && ang >= 10 && ang <= 75, resolve: resolve(45), depois: 'O **agudo** cabe dentro do canto da folha: é mais fechado que o reto.' },
        { texto: 'Se o crocodilo tivesse a boca **mais comprida**, com a mesma abertura, o ângulo…', pergunta: true, ops: ['ficava maior', 'ficava igual', 'ficava menor'], certa: 1, prepara: prepara(45), depois: 'Fica **igual**. O ângulo é a abertura: lados mais compridos não fazem um ângulo maior.' },
      ],
    };
  },
};
