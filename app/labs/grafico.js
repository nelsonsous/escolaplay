// Gráfico de barras: votação no animal preferido. Cada voto é um cubo; a barra mostra a frequência absoluta.
import { em, grupo, caixa, cilindro, esfera, cone, capsula, texto, placa } from '../tres/pecas3.js';

const A = [['cão', 'o cão', 'laranja'], ['gato', 'o gato', 'violeta'], ['coelho', 'o coelho', 'rosa'], ['peixe', 'o peixe', 'turq']];
const olhos = (y, z, d = .12) => [-1, 1].map(l => grupo(em(esfera(.075, 'branco', { n: 14 }), l * d, y, z), em(esfera(.042, 'preto', { n: 12 }), l * d, y, z + .06)));

/** Animais de brinquedo, sentados, virados para a frente. */
function bicho(i) {
  const c = A[i][2];
  if (i === 3) return grupo(em(esfera(.38, c, { esc: [1.15, .95, .8] }), 0, .5, 0), em(cone(.26, .38, c), .72, .5, 0, { rot: [0, 0, 90] }), em(cone(.14, .26, c), 0, .8, 0), olhos(.6, .27, .15), em(esfera(.07, 'coral', { esc: [1.4, .8, .8] }), 0, .4, .32));
  const corpo = grupo(em(esfera(.3, c, { esc: [1, 1.05, .9] }), 0, .3, -.06), [-1, 1].map(l => em(esfera(.11, c, { esc: [1, .8, 1.3] }), l * .17, .08, .2)), em(esfera(.29, c), 0, .76, .02), olhos(.82, .25), em(esfera(.12, 'creme', { esc: [1.2, .8, .8] }), 0, .68, .26), em(esfera(.045, i ? 'rosac' : 'preto', { n: 12 }), 0, .73, .37));
  if (i === 0) corpo.add(...[-1, 1].map(l => em(capsula(.1, .24, 'madeirae'), l * .3, .83, 0, { rot: [0, 0, l * 22] })), em(capsula(.06, .25, c), .28, .34, -.2, { rot: [0, 0, -50] }));
  if (i === 1) corpo.add(...[-1, 1].map(l => em(cone(.12, .24, c), l * .18, .93, .02, { rot: [0, 0, -l * 22] })), em(capsula(.055, .5, c), .34, .4, -.15, { rot: [0, 0, -25] }), ...[-1, 1].map(l => em(caixa(.22, .014, .014, 'tinta'), l * .25, .68, .31, { rot: [0, 0, l * 8] })));
  if (i === 2) corpo.add(...[-1, 1].map(l => grupo(em(capsula(.085, .42, c), l * .15, 1.24, 0, { rot: [0, 0, -l * 12] }), em(capsula(.038, .34, 'rosac'), l * .155, 1.24, .065, { rot: [0, 0, -l * 12] }))), em(esfera(.12, 'branco'), -.24, .24, -.3));
  return corpo;
}

export default {
  async criar(P, ui) {
    const T = P.T, X = [-2.1, -.7, .7, 2.1], BASE = 1.35, H = .37, MAX = 10, ZB = -.55;
    P.fundo('#DCE8FF', '#B9CFFF'); P.chao('branco', 4.8, { a: .35 }); P.olha({ para: [-.15, 2.45, 0], cabe: [6.6, 7.4], az: 0, el: 9, elMin: 3, elMax: 35, azMin: -28, azMax: 28 });
    // o estrado das barras, a parede com as linhas e o eixo dos números
    P.poe(em(caixa(5.9, BASE, 1, 'azulc', { r: .12 }), .05, BASE / 2, ZB - .05), em(caixa(6.5, MAX * H + .65, .14, 'branco', { r: .06, rug: .8 }), -.15, BASE + (MAX * H + .65) / 2 - .1, ZB - .66));
    for (let v = 0; v <= MAX; v++) P.poe(em(caixa(5.75, v ? .018 : .05, .02, v ? 'cinza' : 'tinta', { r: .006 }), .1, BASE + v * H, ZB - .58), em(texto(v, v % 5 ? .28 : .36, 'tinta', { a: .03 }), -3.1, BASE + v * H - .1, ZB - .55));
    const bichos = X.map((x, i) => { const g = bicho(i), p = grupo(em(cilindro(.55, .22, A[i][2], { bis: .07 }), 0, -.22, 0), g); p.position.set(x, .23, .75); g.scale.setScalar(.92); g.i = i; P.poe(p); P.poe(em(placa(A[i][0], { l: 1.22, a: .4, fundo: A[i][2], cor: 'branco', tam: .68 }), x, .19, 1.5, { rot: [-30, 0, 0] })); return p; });
    let v = [0, 0, 0, 0], barras = [[], [], [], []], ordem = [], ronda = 0; const nums = [null, null, null, null], info = ui.info('');
    const total = () => v.reduce((a, b) => a + b, 0);
    function numero(i) { P.tira(nums[i]?.m); nums[i] = { m: P.poe(em(texto(v[i], .5, A[i][2], { a: .14 }), X[i], BASE + v[i] * H + .07, ZB)) }; P.nasce(nums[i].m, 250); }
    function mostra() {
      const n = total(), m = Math.max(...v), modas = A.filter((_, i) => v[i] === m).map(a => a[1]);
      info.poe(!n ? 'Ainda não há votos. **Toca num animal** para votar.' : `**${n} ${n === 1 ? 'voto' : 'votos'}** ao todo. ${modas.length > 1 ? 'Há empate no primeiro lugar.' : `A moda é **${modas[0]}**.`}`);
    }
    const cubo = (i, k) => em(caixa(.82, H - .025, .5, A[i][2], { r: .07 }), X[i], BASE + k * H + H / 2, ZB);
    function vota(i, atraso = 0) {
      if (v[i] >= MAX) { P.som('quase'); return; } const c = cubo(i, v[i]), y = c.position.y; barras[i].push(c); v[i]++; ordem.push(i); P.poe(c); c.position.y = y + 1.4; const r = ronda;
      P.anima(380 + atraso, k => { const x = Math.max(0, (k * (380 + atraso) - atraso) / 380); c.position.y = y + 1.4 * (1 - x * x); c.visible = k * (380 + atraso) >= atraso; }, 'linear').then(() => { if (r === ronda && !atraso) P.som('pop'); });
      numero(i); P.anima(360, k => { bichos[i].children[1].position.y = Math.sin(k * Math.PI) * .28; }, 'linear'); mostra();
    }
    function tira(i = ordem[ordem.length - 1]) { if (i == null || !v[i]) { P.som('quase'); return; } ordem.splice(ordem.lastIndexOf(i), 1); v[i]--; P.tira(barras[i].pop()); P.som('solta'); numero(i); mostra(); }
    function poe(q) { ronda++; barras.forEach(b => b.splice(0).forEach(c => P.tira(c))); v = [0, 0, 0, 0]; ordem = []; q.forEach((n, i) => { for (let k = 0; k < n; k++) vota(i, k * 60 + i * 80); }); v.forEach((_, i) => numero(i)); mostra(); }
    P.toca(bichos, o => vota(bichos.indexOf(o)));
    ui.botoes([{ t: 'Tirar o último voto', i: 'menos', f: () => tira() }, { t: 'Recomeçar', i: 'refazer', f: () => poe([0, 0, 0, 0]) }]);
    poe([0, 0, 0, 0]);
    return {
      vota, tira, poe, bichos,
      desafios: [
        { texto: 'Vota em **três animais** diferentes. Toca neles e vê as barras crescer.', prepara: () => poe([0, 0, 0, 0]), feito: () => v.filter(n => n > 0).length >= 3, resolve() { vota(0); vota(1); vota(1); vota(2); }, depois: 'Cada voto é um cubo. A altura da barra mostra a **frequência absoluta**.' },
        { texto: 'Qual é a barra mais alta? Quantos votos tem a mais do que a do cão?', prepara: () => poe([3, 7, 2, 1]), pergunta: true, ops: ['A do gato: mais 4', 'A do cão: mais 4', 'A do gato: mais 7'], certa: 0, depois: 'O gato tem 7 e o cão tem 3. **7 − 3 = 4**. O gato é a **moda**.' },
        { texto: 'Lê o gráfico. Quantos votos há **ao todo**?', prepara: () => poe([5, 2, 6, 3]), pergunta: true, ops: ['6', '14', '16'], certa: 2, depois: 'Somas as quatro barras: 5 + 2 + 6 + 3 = **16** votos.' },
        { texto: 'Constrói este gráfico: cão **2**, gato **5**, coelho **4** e peixe **0**.', prepara: () => poe([0, 0, 0, 0]), feito: () => v.join() === '2,5,4,0', resolve() { [2, 5, 4].forEach((n, i) => { for (let k = 0; k < n; k++) vota(i); }); }, depois: 'Boa! O peixe tem **0** votos: não há cubos, mas continua no gráfico.' },
      ],
      destruir() { ronda++; },
    };
  },
};
