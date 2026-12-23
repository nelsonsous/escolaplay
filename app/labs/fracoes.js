// Frações. Unidade «fracoes»: pizza cortada em partes iguais. Unidade «comparar-fracoes»: duas tabletes para comparar.
import { em, grupo, caixa, cilindro, esfera, toro, forma, texto } from '../tres/pecas3.js';

const UM = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito'], PARTE = { 2: 'meio', 3: 'terço', 4: 'quarto', 6: 'sexto', 8: 'oitavo' }, PARTES = [2, 3, 4, 6, 8];
const extenso = (k, n) => `${UM[k]} ${PARTE[n]}${k > 1 ? 's' : ''}`;

/** Fração em letras 3D: numerador, traço e denominador. */
function fracao3(P, cor, tam = 1.15) {
  const g = grupo(em(caixa(tam * .8, tam * .11, tam * .22, cor, { r: tam * .05 }), 0, tam * .72, 0)); let a = null, b = null, v = '';
  g.rotation.x = -.85; // virada para quem olha de cima
  g.poe = (k, n) => { if (v === k + '/' + n) return; v = k + '/' + n; P.tira(a); P.tira(b); a = em(texto(k, tam, cor, { a: tam * .2 }), 0, tam * .9, 0); b = em(texto(n, tam, cor, { a: tam * .2 }), 0, 0, 0); g.add(a, b); P.nasce(a, 250); };
  return g;
}

function pizza(P, ui) {
  const R = 1.85, A = [-1.3, 0, -1.3], B = [1.3, 0, 1.45];
  P.fundo('#DCE8FF', '#B9CFFF'); P.chao('branco', 5.2, { a: .3 }).position.y = -.5; P.olha({ para: [0, .1, .05], cabe: [7.1, 6.3], az: 0, el: 55, elMin: 30, elMax: 85, azMin: -30, azMax: 30 });
  // a tábua, com pega, e o prato
  P.poe(em(cilindro(R + .2, .2, 'madeira', { bis: .07, rug: .7 }), A[0], -.2, A[2]), em(caixa(1.2, .18, .5, 'madeira', { r: .08, rug: .7 }), A[0] - R * .72, -.11, A[2] - R * .82, { rot: [0, 48, 0] }));
  P.poe(em(cilindro(R + .22, .14, 'azulc', { bis: .06 }), B[0], -.22, B[2]), em(cilindro(R + .06, .1, '#D9E6FF', { bis: .05 }), B[0], -.11, B[2]));
  const rad = g => g * Math.PI / 180, sector = (r, a0, a1, h, c, o) => { const pts = [[0, 0]]; for (let i = 0; i <= 24; i++) { const a = rad(a0 + (a1 - a0) * i / 24); pts.push([Math.cos(a) * r, Math.sin(a) * r]); } return em(forma(pts, h, c, { r: .025, ...o }), 0, 0, 0, { rot: [-90, 0, 0] }); };
  const pol = (a, r, y) => [Math.cos(rad(a)) * r, y, -Math.sin(rad(a)) * r];
  let n = 4, fatias = [], vez = 0, cortando = false, semear = 0;
  function fatia(i) {
    const da = 360 / n, a0 = 90 - (i + 1) * da, a1 = a0 + da, g = grupo(sector(R, a0, a1, .2, '#E8A552', { rug: .7 }), em(sector(R - .2, a0 + .3, a1 - .3, .05, '#E4492F'), 0, .19, 0, { rot: [-90, 0, 0] }), em(sector(R - .28, a0 + .8, a1 - .8, .05, '#FFD45E'), 0, .23, 0, { rot: [-90, 0, 0] }));
    const borda = toro(R - .14, .14, '#D98E3F', { arco: da - 2.5, rug: .75 }); borda.rotation.set(-Math.PI / 2, 0, rad(a0 + 1.25)); borda.position.y = .24; g.add(borda);
    // 24 ingredientes para a pizza toda: cada fatia leva exatamente a sua parte
    for (let k = 0; k < 24 / n; k++) { const m = i * 24 / n + k, a = 90 - (m + .5) * 15, r = m % 2 ? R * .66 : R * .42; g.add(em(cilindro(.15, .06, '#D63A4A', { bis: .02 }), ...pol(a, r, .27))); g.add(em(esfera(.06, '#22A866', { n: 10, esc: [1.5, .5, 1] }), ...pol(a, m % 2 ? R * .34 : R * .68, .29), { rot: [0, a, 0] })); }
    g.meio = (a0 + a1) / 2; g.no = false; return g;
  }
  const casa = (g, noPrato) => { const c = noPrato ? B : A, d = pol(g.meio, .06, 0); return [c[0] + d[0], (noPrato ? .02 : 0), c[2] + d[2]]; };
  const grande = fracao3(P, 'coral', 1.3); P.poe(em(grande, 2.05, 0, -1.75));
  const nome = P.rotulo('', new P.T.Vector3(2.05, .05, -.95), { cls: 'forte' }), info = ui.info(''), k = () => fatias.filter(g => g.no).length;
  function mostra() { const q = k(); grande.poe(q, n); nome.poe(q ? (q === n ? 'a pizza inteira' : extenso(q, n)) : 'nada no prato'); info.poe(q === n ? `No prato: **{${n}/${n}}**, a unidade inteira.` : q ? `No prato: **{${q}/${n}}**, ${extenso(q, n)}. Cada fatia é {1/${n}}.` : `A pizza tem **${n} partes iguais**. Cada fatia é {1/${n}}. Toca numa.`); }
  // a roda que corta
  const roda = grupo(em(cilindro(.34, .08, 'cinza', { metal: .6, rug: .25 }), 0, 0, -.04, { rot: [90, 0, 0] }), em(esfera(.08, 'azul'), 0, 0, .06), em(caixa(.16, .75, .12, 'azul', { r: .06 }), 0, .42, .09)); roda.visible = false; P.poe(roda);
  async function corta(nn, animado = true) {
    const v = ++vez; n = nn; fatias.forEach(g => P.tira(g)); fatias = Array.from({ length: n }, (_, i) => P.poe(fatia(i))); ligar(); esc.poe(n); mostra(); cortando = animado;
    if (!animado) { roda.visible = false; return fatias.forEach(g => g.position.set(...casa(g))); }
    fatias.forEach(g => g.position.set(A[0], 0, A[2])); roda.visible = true;
    for (let i = 0; i < n; i++) { const a = 90 - i * 360 / n, p = pol(a, R + .25, .55), o = pol(a, .05, .55); roda.position.set(A[0] + p[0], .55, A[2] + p[2]); roda.rotation.y = rad(a); P.som('tic'); await P.anima(Math.max(130, 700 / n), t => { if (v === vez) roda.position.set(A[0] + p[0] + (o[0] - p[0]) * t, .55, A[2] + p[2] + (o[2] - p[2]) * t); }); if (v !== vez) return; }
    roda.visible = false; fatias.forEach(g => P.vai(g, { pos: casa(g) }, 260, 'mola')); cortando = false;
  }
  function move(g, no = !g.no) { if (cortando || g.no === no) return; g.no = no; P.som('pop'); P.vai(g, { pos: casa(g, no), salto: 1.3 }, 480); mostra(); }
  let solta = null; const ligar = () => { solta?.(); solta = P.toca(fatias, g => move(g)); };
  const esc = ui.escolha({ t: 'Cortar a pizza em partes iguais', ops: PARTES.map(x => [x, String(x)]), valor: n, f: v => corta(v) });
  ui.botoes([{ t: 'Devolver as fatias', i: 'refazer', f: () => fatias.forEach(g => move(g, false)) }]);
  corta(4, false);
  const poe = q => fatias.forEach((g, i) => move(g, i < q)), monta = nn => () => corta(nn, false);
  return {
    corta, move: (i, v) => move(fatias[i], v), get fatias() { return fatias; },
    desafios: [
      { texto: 'Corta a pizza em **4** partes iguais. Põe **{1/4}** no prato.', prepara: monta(2), feito: () => !cortando && n === 4 && k() === 1, async resolve() { await corta(4); poe(1); }, depois: '**Um quarto**: 1 das 4 partes iguais.' },
      { texto: 'Agora corta em **8**. Põe **{3/8}** no prato.', prepara: monta(4), feito: () => !cortando && n === 8 && k() === 3, async resolve() { await corta(8); poe(3); }, depois: '**Três oitavos**: o 8 são as partes iguais, o 3 são as que escolheste.' },
      { texto: 'Corta em 2, em 4 e em 8. Com mais partes, cada fatia fica…', prepara: monta(2), pergunta: true, ops: ['maior', 'mais pequena', 'do mesmo tamanho'], certa: 1, depois: 'A pizza é a mesma. Com mais partes, cada fatia é **mais pequena**.' },
      { texto: 'Escolhe tu o corte. Põe a **pizza inteira** no prato, fatia a fatia.', prepara: monta(6), feito: () => !cortando && k() === n, resolve: () => poe(n), depois: 'Todas as partes juntas são **uma unidade**. Os dois números são iguais.' }],
    destruir() { vez++; },
  };
}

function barras(P, ui) {
  const W = 6.2, X0 = -3.1, Z = [-1.75, .1], ZC = 2.05, CHEIO = ['verde', 'azul'], VAZIO = ['#DDF3E5', '#DCE7FF'], NOME = ['de cima', 'de baixo'];
  P.fundo('#DCE8FF', '#B9CFFF'); P.chao('branco', 5.6, { a: .3 }).position.y = -.34; P.olha({ para: [0, .3, .15], cabe: [7, 6], az: 0, el: 54, elMin: 30, elMax: 85, azMin: -25, azMax: 25 });
  const B = [0, 1].map(i => { const g = grupo(em(caixa(W + .2, .16, 1.65, 'madeira', { r: .07, rug: .7 }), 0, .08, 0)); g.position.set(X0 + W / 2, 0, Z[i]); g.n = i ? 8 : 4; g.k = 0; g.p = []; g.fr = fracao3(P, i ? 'azul' : 'verdee', 1.05); P.poe(em(g.fr, i ? 1.35 : -1.35, .05, ZC + .45)); return P.poe(g); });
  let junto = false; const info = ui.info(''), sinal = P.poe(em(grupo(), 0, .65, ZC, { rot: [-48, 0, 0] })), guias = [0, 1].map(() => P.poe(caixa(.07, .08, 1, 'amarelo', { r: .03 }))); let dito = '';
  const val = i => B[i].k / B[i].n;
  function mostra() {
    const s = Math.abs(val(0) - val(1)) < 1e-9 ? '=' : val(0) > val(1) ? '>' : '<', f = i => `{${B[i].k}/${B[i].n}}`;
    B.forEach(g => g.fr.poe(g.k, g.n));
    // à frente lê-se a comparação: a de cima (verde), o sinal, a de baixo (azul)
    if (s !== dito) { dito = s; sinal.children.slice().forEach(o => P.tira(o)); const t = grupo([1, -1].map(l => em(caixa(.82, .18, .22, 'coral', { r: .08 }), 0, l * (s === '=' ? .17 : .25), 0, { rot: [0, 0, s === '=' ? 0 : l * (s === '<' ? 33 : -33)] }))); sinal.add(t); P.nasce(t, 260); }
    info.poe(`${f(0)} **${s}** ${f(1)}${s === '=' ? (B[0].k ? ': tapam o mesmo comprimento.' : '. Toca nas partes para as pintar.') : `: a barra ${NOME[s === '>' ? 0 : 1]} tem mais pintado.`}`);
    guias.forEach((g, i) => { g.visible = junto && B[i].k > 0 && !(i && s === '='); g.position.set(X0 + W * val(i), .66, Z[1] - .83); g.scale.z = 3.3; });
  }
  function parte(i, j) { const g = B[i], l = W / g.n, m = grupo(em(caixa(l - .07, .3, 1.45, VAZIO[i], { r: .09 }), 0, .31, 0), em(caixa(Math.max(.2, l - .3), .14, 1.1, VAZIO[i], { r: .06 }), 0, .48, 0)); m.position.x = -W / 2 + l * (j + .5); m.j = j; m.i = i; return m; }
  const pinta = i => B[i].p.forEach((m, j) => m.children.forEach(c => { c.material = P.mat(j < B[i].k ? CHEIO[i] : VAZIO[i]); }));
  function corta(i, n, k = 0) { const g = B[i]; g.p.forEach(m => P.tira(m)); g.n = n; g.k = k; g.p = Array.from({ length: n }, (_, j) => { const m = parte(i, j); g.add(m); P.nasce(m, 280, j * 35); return m; }); pinta(i); liga(); escs[i].poe(n); mostra(); }
  function pintar(i, k) { B[i].k = k; P.som('pop'); pinta(i); B[i].p.forEach((m, j) => { if (j < k) P.anima(260, t => { m.position.y = Math.sin(t * Math.PI) * .18; }); }); mostra(); }
  let solta = null; const liga = () => { solta?.(); solta = P.toca(B.flatMap(g => g.p), m => pintar(m.i, B[m.i].k === m.j + 1 ? m.j : m.j + 1)); };
  async function encostar(v = !junto) { junto = v; bot.lista[0].classList.toggle('on', v); P.som('solta'); guias.forEach(g => { g.visible = false; }); await P.vai(B[0], { pos: [B[0].position.x, 0, v ? Z[1] - 1.67 : Z[0]], salto: .4 }, 550); mostra(); }
  const escs = [0, 1].map(i => ui.escolha({ t: i ? 'Baixo' : 'Cima', ops: PARTES.map(x => [x, String(x)]), valor: B[i].n, f: v => corta(i, v) }));
  const bot = ui.botoes([{ t: 'Encostar as barras', i: 'junta', f: () => encostar() }]);
  // as duas escolhas numa linha cada, para o painel caber no telemóvel
  escs.forEach(e => { Object.assign(e.style, { gridTemplateColumns: '3.2em 1fr', alignItems: 'center' }); e.querySelectorAll('button').forEach(b => { b.style.minHeight = '36px'; b.style.padding = '4px 8px'; }); }); ui.sitio.style.gap = '7px'; info.style.minHeight = '0'; info.style.padding = '6px 12px';
  const poe = (a, ka, b, kb) => () => { corta(0, a, ka); corta(1, b, kb); if (junto) encostar(false); };
  const esta = (i, k, n) => B[i].k === k && B[i].n === n;
  poe(4, 0, 8, 0)();
  return {
    poe: (...a) => poe(...a)(), pintar, encostar, B,
    desafios: [
      { texto: 'Em baixo, corta em 4 e pinta **{1/4}**. Em cima, corta em 8. Quantos oitavos tapam o mesmo?', prepara: poe(3, 0, 2, 0), feito: () => esta(0, 2, 8) && esta(1, 1, 4), async resolve() { poe(8, 0, 4, 0)(); pintar(1, 1); pintar(0, 2); await encostar(true); }, depois: '**{2/8}** tapam exatamente **{1/4}**. São frações equivalentes.' },
      { texto: 'Pinta **{1/3}** em cima e **{1/6}** em baixo. Qual é maior?', prepara: poe(2, 0, 4, 0), feito: () => esta(0, 1, 3) && esta(1, 1, 6), resolve() { poe(3, 1, 6, 1)(); }, depois: '**{1/3}** é maior. Com menos cortes, cada fatia é maior.' },
      { texto: 'Qual é maior: {3/8} ou {1/2}?', prepara: poe(8, 3, 2, 1), pergunta: true, ops: ['{3/8}', '{1/2}', 'São iguais'], certa: 1, depois: 'Metade de 8 partes são 4. {3/8} só tem 3: é **menor** do que {1/2}.' },
      { texto: 'Escolhe tu: encontra outras duas frações **iguais**, com cortes diferentes.', prepara: poe(6, 0, 3, 0), feito: () => B[0].n !== B[1].n && B[0].k > 0 && B[0].k < B[0].n && Math.abs(val(0) - val(1)) < 1e-9 && !(esta(0, 2, 8) && esta(1, 1, 4)), resolve() { poe(6, 2, 3, 1)(); }, depois: 'Muito bem! Cortes diferentes, o mesmo comprimento: **frações equivalentes**.' }],
  };
}

export default {
  async criar(P, ui, { unidade }) { return unidade === 'comparar-fracoes' ? barras(P, ui) : pizza(P, ui); },
};
