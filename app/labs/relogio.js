// Relógio: os ponteiros arrastam-se e andam ligados. O céu, o sol e a lua mudam com a hora.
import { em, grupo, caixa, cilindro, esfera, cone, toro, texto, estrela, nuvem } from '../tres/pecas3.js';

const HORA = ['doze', 'uma', 'duas', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze'], MIN = { 5: 'cinco', 10: 'dez', 20: 'vinte', 25: 'vinte e cinco' };
/** A hora por extenso, como na lição: «quatro e um quarto», «cinco menos um quarto». */
export function extenso(t) {
  t = ((Math.round(t / 5) * 5) % 1440 + 1440) % 1440; const h24 = Math.floor(t / 60), m = t % 60, menos = m > 30, h = (h24 + (menos ? 1 : 0)) % 24;
  const nome = h === 0 ? 'meia-noite' : h === 12 ? 'meio-dia' : HORA[h % 12], k = menos ? 60 - m : m;
  const resto = !m ? (h % 12 ? ' em ponto' : '') : k === 15 ? (menos ? ' menos um quarto' : ' e um quarto') : k === 30 ? ' e meia' : menos ? ' menos ' + MIN[k] : ' e ' + MIN[k];
  const per = h % 12 === 0 ? '' : h < 6 ? ' da madrugada' : h < 12 ? ' da manhã' : h < 20 ? ' da tarde' : ' da noite';
  return nome + resto + per;
}
const digital = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

export default {
  async criar(P, ui) {
    const T = P.T, CY = 2.9, R = 2.05, G = Math.PI / 180;
    P.chao('branco', 4.6, { a: .35 }); P.olha({ para: [0, 2.95, 0], cabe: [5.8, 7.5], az: 0, el: 8, elMin: 0, elMax: 35, azMin: -30, azMax: 30 });
    // a caixa do despertador
    const disco = (r, e, c, z) => em(cilindro(r, e, c, { bis: Math.min(.12, e * .4), n: 72 }), 0, CY, z, { rot: [90, 0, 0] });
    P.poe(disco(R + .28, .8, 'coral', -.62), disco(R, .1, 'branco', .14), em(toro(R + .08, .17, 'coral', { n: 80 }), 0, CY, .22));
    for (const l of [-1, 1]) P.poe(em(cilindro(.17, .8, 'coral'), l * 1.5, 0, -.2, { rot: [0, 0, l * 22] }), em(esfera(.2, 'coral'), l * 1.5, .1, -.2), em(esfera(.62, 'amarelo', { esc: [1, .75, 1] }), l * 1.45, CY + 2.12, -.2, { rot: [0, 0, -l * 34] }), em(esfera(.13, 'coral'), l * 1.7, CY + 2.62, -.2));
    P.poe(em(toro(.42, .07, 'cinza', { arco: 180, metal: .5 }), 0, CY + 2.3, -.2));
    const z = .25;
    for (let h = 1; h <= 12; h++) { const a = h * 30 * G; P.poe(em(texto(h, h % 3 ? .42 : .55, 'tinta', { a: .06 }), Math.sin(a) * R * .74, CY + Math.cos(a) * R * .74 - (h % 3 ? .11 : .145), z + .02)); }
    const marcas = new T.InstancedMesh(new T.BoxGeometry(.028, .1, .04), P.mat('cinzae'), 60), aux = new T.Object3D();
    for (let i = 0; i < 60; i++) { const a = i * 6 * G, g = i % 5 === 0; aux.position.set(Math.sin(a) * R * .92, CY + Math.cos(a) * R * .92, z); aux.rotation.z = -a; aux.scale.set(g ? 2.4 : 1, g ? 1.6 : 1, 1); aux.updateMatrix(); marcas.setMatrixAt(i, aux.matrix); } P.poe(marcas);
    // os ponteiros, cada um com a sua zona para o dedo (mais larga do que o desenho)
    const invis = new T.MeshBasicMaterial({ visible: false });
    function ponteiro(comp, larg, cor, zz, de, ate) { const g = grupo(em(caixa(larg, comp + .25, .08, cor, { r: larg * .45 }), 0, (comp - .25) / 2, 0), em(cone(larg * 1.25, larg * 1.9, cor), 0, comp - .1, 0)); const alvo = new T.Mesh(new T.BoxGeometry(.55, ate - de, .12), invis); alvo.position.y = (ate + de) / 2; g.add(alvo); g.position.set(0, CY, zz); return P.poe(g); }
    const curto = ponteiro(1.02, .2, 'tinta', z + .14, .2, 1.2), comprido = ponteiro(1.65, .13, 'azul', z + .27, 1.22, 1.95);
    P.poe(em(cilindro(.17, .2, 'amarelo'), 0, CY, z + .2, { rot: [90, 0, 0] }));
    // o mostrador digital
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 200; const cx = cv.getContext('2d'), tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace;
    const ecra = new T.Mesh(new T.PlaneGeometry(1.9, .74), new T.MeshBasicMaterial({ map: tx, toneMapped: false })); P.poe(em(caixa(2.15, .98, .4, 'azul', { r: .18 }), 0, .5, 1.25), em(ecra, 0, .5, 1.456));
    // céu: sol, lua, estrelas e nuvens
    const sol = grupo(esfera(.42, 'amarelo', { emis: .5 }), Array.from({ length: 8 }, (_, i) => em(caixa(.09, .24, .09, 'amarelo', { r: .04, emis: .5 }), Math.sin(i * Math.PI / 4) * .62, Math.cos(i * Math.PI / 4) * .62, 0, { rot: [0, 0, -i * 45] })));
    const lua = grupo(esfera(.4, '#F4F1D8', { emis: .4 }), [[-.14, .12, .09], [.12, -.14, .11], [.17, .16, .06]].map(([x, y, r]) => em(esfera(r, '#D9D4B4', { emis: .3 }), x, y, .31, { esc: [1, 1, .35] })));
    const astros = [[-2.45, 1.7], [-2.6, 3.9], [2.55, 2.2], [2.7, 4.2], [-1.5, 5.9], [1.45, 6.05], [-2.9, 5.6], [2.9, 5.5]].map(([x, y], i) => em(estrela(.14 + (i % 3) * .035, 'amareloc'), x, y, -1.4));
    const nuvens = [em(nuvem(.8), -2.45, 1.35, -.9), em(nuvem(.65), 2.5, 1.9, -1.2)];
    P.poe(sol, lua, astros, nuvens);
    const CEUS = [[0, '#27346E', '#5568A8'], [360, '#FFD1B8', '#C6D8FF'], [480, '#CFE2FF', '#B9CFFF'], [1020, '#CFE2FF', '#B9CFFF'], [1140, '#FFC39B', '#B7A8E8'], [1260, '#27346E', '#5568A8'], [1440, '#27346E', '#5568A8']];
    const mistura = (a, b, k) => '#' + new T.Color(a).lerp(new T.Color(b), k).getHexString();
    let t = 900, vez = 0, mexeu = false;
    const info = ui.info(''); let bt = null;
    function mostra() {
      const d = ((t % 1440) + 1440) % 1440, m = d % 60; t = d;
      comprido.rotation.z = -m * 6 * G; curto.rotation.z = -(d % 720) * .5 * G;
      const i = CEUS.findIndex(c => c[0] > d), [a, b] = [CEUS[i - 1], CEUS[i]], k = (d - a[0]) / (b[0] - a[0]); P.fundo(mistura(a[1], b[1], k), mistura(a[2], b[2], k));
      // o sol vai das 6 às 20; a lua faz o resto da volta
      const dia = d >= 360 && d < 1200, f = dia ? (d - 360) / 840 : ((d - 1200 + 1440) % 1440) / 600, astro = dia ? sol : lua; sol.visible = dia; lua.visible = !dia;
      astro.position.set(-Math.cos(Math.PI * f) * 2.5, 4.6 + Math.sin(Math.PI * f) * 1.65, -1.3); const noite = d < 390 || d >= 1170; astros.forEach(e => { e.visible = noite; }); nuvens.forEach(n => { n.visible = !noite; });
      cx.fillStyle = '#132A4A'; cx.fillRect(0, 0, 512, 200); cx.fillStyle = '#8DF5E4'; cx.font = '800 138px Grand,Bric,sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(digital(d), 256, 108); tx.needsUpdate = true;
      const ex = extenso(d); info.poe(`**${digital(Math.round(d / 5) * 5 % 1440)}**: ${ex}.`);
      if (bt) bt.querySelector('span').textContent = d < 720 ? 'Passar para a tarde' : 'Passar para a manhã';
    }
    const poe = v => { vez++; t = v; mexeu = false; mostra(); };
    async function anda(d) { const v = ++vez, t0 = Math.round(t / 5) * 5; mexeu = true; await P.anima(Math.min(900, 300 + Math.abs(d) * 3), k => { if (v === vez) { t = t0 + d * k; mostra(); } }); if (v === vez) { t = (t0 + d + 1440) % 1440; mostra(); P.som('tic'); } }
    // arrastar: segue o ângulo do dedo pelo caminho mais curto, por isso passar no 12 não dá saltos
    let ultimo = t;
    for (const [p, volta] of [[comprido, 60], [curto, 720]]) P.arrasta(p, { plano: new T.Plane(new T.Vector3(0, 0, 1), -(z + .2)), ini() { vez++; ultimo = Math.round(t); }, move(o, w, q) {
      let a = Math.atan2(q.x, q.y - CY) / (2 * Math.PI); a = (a + 1) % 1; let d = a * volta - (((t % volta) + volta) % volta); d -= Math.round(d / volta) * volta; t += d; mexeu = true; if (Math.round(t / 5) !== ultimo) { ultimo = Math.round(t / 5); P.som('tic'); } mostra();
    }, fim() { t = Math.round(t / 5) * 5; mostra(); } });
    const bs = ui.botoes([{ t: '+5 min', f: () => anda(5) }, { t: '+15 min', f: () => anda(15) }, { t: '+1 h', f: () => anda(60) }, { t: 'Passar para a tarde', i: 'sol', f: () => { vez++; t = (Math.round(t / 5) * 5 + 720) % 1440; mexeu = true; mostra(); } }]); bt = bs.lista[3];
    ui.sitio.prepend(info); mostra();
    const meio = () => t % 720;
    return {
      poe, anda, comprido, curto, get t() { return t; },
      desafios: [
        { texto: 'Marca **três e meia**. Arrasta o ponteiro comprido e olha para o curto.', prepara: () => poe(840), feito: () => mexeu && Math.abs(meio() - 210) < .1, resolve: () => anda(90), depois: 'O ponteiro curto não está em cima do 3. Está **a meio**, entre o 3 e o 4.' },
        { texto: 'Agora marca **cinco menos um quarto**.', prepara: () => poe(960), feito: () => mexeu && Math.abs(meio() - 285) < .1, resolve: () => anda(45), depois: 'São **4:45** (16:45 da tarde). O comprido está no 9: falta um quarto de hora para as 5.' },
        { texto: 'O treino começa às **14:40** e acaba às **16:15**. Faz andar o relógio até ao fim.', prepara: () => poe(880), feito: () => mexeu && Math.abs(t - 975) < .1, resolve: async () => { await anda(20); await anda(60); await anda(15); }, depois: '20 minutos até às 15:00, mais 1 hora, mais 15 minutos: **1 hora e 35 minutos**.' },
        { texto: 'O ponteiro comprido está no **9**. Quantos minutos marca?', prepara: () => poe(465), pergunta: true, ops: ['9', '45', '90'], certa: 1, depois: 'Cada número vale 5 minutos para o comprido. 9 × 5 = **45** minutos.' },
      ],
      destruir() { vez++; },
    };
  },
};
