// Cadeia alimentar: arrastar os seres para os lugares, a começar pela planta, e ver o que muda quando o do meio desaparece.
import { T } from '../tres/motor.js';
import { em, grupo, esfera as bolaBase, cilindro, cone, torno as tornoBase, tubo, toro, forma, mat, arvore, nuvem } from '../tres/pecas3.js';

const S = Math.sin, C = Math.cos, PI = Math.PI;
// menos triângulos nas bolas pequenas e, sobretudo, nas figuras dos grupinhos (det = .5)
let det = 1;
const esfera = (r, c, o = {}) => bolaBase(r, c, { ...o, n: Math.max(8, Math.round((o.n ?? (r < .07 ? 12 : r < .2 ? 18 : 26)) * det)) }), torno = (p, c) => tornoBase(p, c, { n: Math.round(32 * det), suave: det === 1 });
/** Junta uma figura numa só malha com cores por vértice (um desenho por figura do grupinho). */
function junta(o) {
  o.updateMatrixWorld(true); const pos = [], nor = [], col = [];
  o.traverse(m => { if (!m.isMesh) return; const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); g.applyMatrix4(m.matrixWorld); const p = g.attributes.position.array, n = g.attributes.normal.array, c = m.material.color; for (let i = 0; i < p.length; i += 3) { pos.push(p[i], p[i + 1], p[i + 2]); nor.push(n[i], n[i + 1], n[i + 2]); col.push(c.r, c.g, c.b); } g.dispose(); });
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('normal', new T.Float32BufferAttribute(nor, 3)).setAttribute('color', new T.Float32BufferAttribute(col, 3));
}

// ——— os seres, de frente para +Z, com a base em y=0 e cerca de 1 de altura ———
const olhos = (x, y, z, r = .11) => [-1, 1].map(l => grupo(em(esfera(r, 'branco', { rug: .2 }), l * x, y, z), em(esfera(r * .58, 'preto', { rug: .15 }), l * x, y, z + r * .68), em(esfera(r * .2, 'branco', { emis: .6 }), l * x + r * .2, y + r * .2, z + r * 1.2)));
const faces = (x, y, z) => [-1, 1].map(l => em(esfera(.055, '#FF9EC0', { esc: [1, .65, .35] }), l * x, y, z, { rot: [0, l * 34, 0] }));
function bicho(cor, { cor2 = 'branco', escura = cor, orelha = 'redonda', nariz = 'preto' } = {}) {
  const g = grupo(torno([[0, .04], [.22, .05], [.35, .16], [.4, .4], [.41, .62], [.36, .84], [.24, .98], [0, 1.04]], cor), em(esfera(.3, cor2, { esc: [.88, 1, .8] }), 0, .32, .14), [-1, 1].map(l => [em(esfera(.12, escura, { esc: [1, .65, 1.3] }), l * .16, .06, .1), em(tubo([[0, 0, 0], [l * .05, -.12, .02], [l * .06, -.24, .05]], .07, escura), l * .37, .5, .02)]));
  for (const l of [-1, 1]) {
    if (orelha === 'redonda') g.add(em(esfera(.17, cor, { esc: [1, 1, .55] }), l * .3, 1.02, -.02), em(esfera(.1, '#FFC2D4', { esc: [1, 1, .5] }), l * .3, 1.02, .05));
    if (orelha === 'bico') g.add(em(grupo(cone(.15, .36, cor, { bis: .04 }), em(cone(.08, .22, escura, { bis: .02 }), 0, .03, .08)), l * .24, .86, -.02, { rot: [0, 0, -l * 18] }));
    if (orelha === 'coelho') g.add(em(grupo(em(esfera(.11, cor, { esc: [1, 2.7, .6] }), 0, .27, 0), em(esfera(.062, cor2, { esc: [1, 3.2, .5] }), 0, .27, .05)), l * .14, .95, -.02, { rot: [0, 0, -l * 11] }));
  }
  g.add(em(esfera(.125, cor2, { esc: [1.25, .7, .85] }), 0, .5, .35), em(esfera(.04, nariz, { esc: [1.3, .8, .9] }), 0, .56, .45), ...olhos(.15, .7, .33, .11), ...faces(.29, .53, .28)); return g;
}
const SERES = {
  erva: () => em(grupo(em(esfera(.34, '#3FA34D', { esc: [1.1, .3, .9] }), 0, .03, 0), Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, r = .06 + .24 * ((i * .37) % 1), h = .5 + .45 * ((i * .61) % 1); return em(tubo([[0, 0, 0], [C(a) * .03, h * .55, S(a) * .03], [C(a) * .17, h, S(a) * .12]], .038, ['#23B26D', '#5CC46A', '#127A4A'][i % 3]), C(a) * r, 0, S(a) * r); }), [[-.18, .5, .2], [.24, .36, .18]].map(p => em(esfera(.07, 'amarelo'), ...p))), 0, 0, 0, { esc: 1.18 }),
  trigo: () => grupo(em(esfera(.3, '#C98B52', { esc: [1.2, .25, 1] }), 0, .03, 0), Array.from({ length: 7 }, (_, i) => { const x = (i - 3) * .11, z = (i % 3 - 1) * .1, h = .82 + .18 * ((i * .43) % 1), dx = x * .5; return grupo(tubo([[x * .6, 0, z], [x * .8, h * .5, z], [x + dx, h, z]], .022, '#D9A52E'), Array.from({ length: 7 }, (_, k) => em(esfera(.052, '#FFCB3C', { n: 12, esc: [.75, 1.4, .75] }), x + dx + (k % 2 ? .04 : -.04) * (k < 6), h + k * .045, z, { rot: [0, 0, k < 6 ? (k % 2 ? -28 : 28) : 0] }))); })),
  folha: () => { const L = [[0, 0], [.3, .14], [.44, .42], [.36, .7], [.18, .9], [0, 1.02], [-.18, .9], [-.36, .7], [-.44, .42], [-.3, .14]]; return grupo(cilindro(.035, .3, 'madeirae'), em(forma(L, .09, '#35B75A', { suave: true }), 0, .22, -.04), tubo([[0, .2, .065], [.02, .7, .07], [0, 1.08, .065]], .018, '#127A4A'), [.45, .65, .85].flatMap(y => [-1, 1].map(l => tubo([[0, y, .065], [l * .22, y + .16, .065]], .012, '#127A4A')))); },
  coelho: () => { const g = bicho('#F7EDE6', { cor2: '#FFE3EC', orelha: 'coelho', nariz: '#F0569E' }); g.add(em(esfera(.12, 'branco'), 0, .22, -.4)); return g; },
  raposa: () => { const g = bicho('#FF7A2F', { escura: '#3B2A2A', orelha: 'bico' }); g.add(tubo([[.2, .16, -.3], [.55, .28, -.25], [.66, .66, -.1]], .14, '#FF7A2F'), em(esfera(.15, '#FF7A2F'), .6, .42, -.18), em(esfera(.125, 'branco'), .67, .76, -.07)); return g; },
  rato: () => { const g = bicho('#9AA3B5', { cor2: '#E8ECF4', nariz: '#F0569E' }); g.add(tubo([[.1, .1, -.35], [.55, .06, -.2], [.62, .1, .25], [.44, .24, .36]], .035, '#FFB3C7'), ...[-1, 1].map(l => em(esfera(.2, '#9AA3B5', { esc: [1, 1, .4] }), l * .36, .96, -.06)), ...[-1, 1].map(l => em(esfera(.13, '#FFB3C7', { esc: [1, 1, .4] }), l * .36, .96, .0))); g.scale.setScalar(.85); return grupo(g); },
  cobra: () => grupo([[.4, .12, .12], [.31, .12, .33], [.21, .11, .52]].map(([r, e, y]) => em(toro(r, e, '#7FBF3F'), 0, y, 0, { rot: [90, 0, 0] })), tubo([[.1, .55, .1], [.0, .8, .12], [.0, .95, .2]], .11, '#7FBF3F'), em(esfera(.21, '#7FBF3F', { esc: [1.05, .85, 1.05] }), 0, 1.02, .24), ...olhos(.11, 1.11, .37, .085), tubo([[0, .97, .42], [0, .93, .58], [.06, .92, .65]], .015, 'coral'), tubo([[0, .93, .58], [-.06, .92, .65]], .015, 'coral'), [0, 1, 2, 3, 4, 5].map(i => em(esfera(.05, '#FFCB3C', { n: 12, esc: [1, .5, 1] }), C(i * 1.1 + .2) * .47, .22, S(i * 1.1 + .2) * .47))),
  aguia: () => { const asa = l => em(forma([[0, .14], [.36, .24], [.72, .42], [.66, .26], [.74, .2], [.6, .1], [.66, .0], [.46, -.04], [.44, -.16], [0, -.14]].map(([x, y]) => [x * l, y]), .09, '#6E4326'), l * .28, .66, -.12, { rot: [0, l * 14, 0] }); return grupo(em(esfera(.34, '#8A5530', { esc: [1, 1.25, .9] }), 0, .5, 0), asa(-1), asa(1), em(esfera(.25, 'branco'), 0, 1.0, .06), ...olhos(.11, 1.06, .24, .075), em(cone(.1, .26, '#FFB02E', { bis: .02 }), 0, .97, .26, { rot: [112, 0, 0] }), [-1, 1].map(l => [em(cilindro(.04, .16, '#FFB02E'), l * .13, 0, .08), em(esfera(.085, '#FFB02E', { esc: [1, .45, 1.4] }), l * .13, .03, .14)]), em(forma([[-.18, 0], [.18, 0], [.26, -.3], [0, -.24], [-.26, -.3]], .07, 'branco'), 0, .26, -.3)); },
  lagarta: () => grupo(Array.from({ length: 5 }, (_, i) => em(esfera(.18 - i * .006, i % 2 ? '#8ED13F' : '#6CBF34'), -.5 + i * .19, .17 + .09 * S(i * 1.5) ** 2, -.16 + .03 * i)), em(esfera(.26, '#8ED13F'), .46, .38, .08), ...olhos(.1, .46, .3, .085), ...[-1, 1].map(l => tubo([[.46 + l * .08, .6, .08], [.46 + l * .15, .78, .08]], .018, '#127A4A')), ...[-1, 1].map(l => em(esfera(.045, 'amarelo'), .46 + l * .15, .8, .08)), [0, 1, 2, 3].map(i => em(esfera(.055, '#127A4A', { n: 12 }), -.45 + i * .22, .04, .0))),
  passaro: () => grupo(em(esfera(.36, '#3D9BFF', { esc: [1, 1.08, .95] }), 0, .52, 0), em(esfera(.27, '#FFE58A', { esc: [.95, 1, .7] }), 0, .42, .16), [-1, 1].map(l => [em(esfera(.2, '#2668C9', { esc: [.4, 1, .85] }), l * .35, .5, -.02, { rot: [0, 0, l * 22] }), em(cilindro(.025, .18, '#FFB02E'), l * .11, 0, .05), em(esfera(.06, '#FFB02E', { esc: [1, .5, 1.5] }), l * .11, .02, .1)]), ...olhos(.13, .68, .28, .1), em(cone(.09, .2, '#FF9F1C', { bis: .02 }), 0, .55, .34, { rot: [95, 0, 0] }), [-.06, 0, .06].map((x, i) => em(esfera(.05, '#2668C9', { esc: [.7, 2, .7] }), x, .96 - Math.abs(x), 0, { rot: [0, 0, -x * 300] }))),
};
const NOME = { erva: ['erva', 'a erva'], trigo: ['trigo', 'o trigo'], folha: ['folha', 'a folha'], coelho: ['coelho', 'o coelho'], raposa: ['raposa', 'a raposa'], rato: ['rato', 'o rato'], cobra: ['cobra', 'a cobra'], aguia: ['águia', 'a águia'], lagarta: ['lagarta', 'a lagarta'], passaro: ['pássaro', 'o pássaro'] };
const CADEIAS = [['erva', 'coelho', 'raposa'], ['trigo', 'rato', 'cobra', 'aguia'], ['folha', 'lagarta', 'passaro']];
const PL = { erva: 'a **erva**', trigo: 'o **trigo**', folha: 'as **folhas**', coelho: 'os **coelhos**', raposa: 'as **raposas**', rato: 'os **ratos**', cobra: 'as **cobras**', aguia: 'as **águias**', lagarta: 'as **lagartas**', passaro: 'os **pássaros**' };

export default {
  async criar(P, ui) {
    P.fundo('#CFF5DC', '#A8EBC0');
    P.poe(em(cilindro(3.75, .3, 'branco', { bis: .14, n: 72 }), 0, -.42, 0), em(cilindro(3.5, .2, 'relva', { bis: .05, n: 72, rug: .9, verniz: 0 }), 0, -.2, 0));
    P.poe(em(arvore(1.5, 'bola'), -2.6, 0, -2), em(arvore(1.15, 'pinheiro', '#2E9E57'), -1.65, 0, -2.75), em(arvore(1.35, 'bola', '#3FBF6A'), 2.6, 0, -1.95), em(arvore(.9, 'pinheiro', '#2E9E57'), 1.75, 0, -2.8));
    for (let i = 0; i < 26; i++) { const a = i * 2.39, r = 2.5 + .85 * ((i * .37) % 1), x = C(a) * r, z = S(a) * r; if (z > .7 && z < 2.6) continue; P.poe(i % 3 ? em(cone(.06, .22, '#3FA34D'), x, -.01, z) : grupo(em(esfera(.07, i % 2 ? 'amarelo' : 'branco'), x, .05, z), em(esfera(.028, 'laranja', { n: 8 }), x, .12, z))); }
    const nuv = [[-2.4, 2.7, -2.6, .42], [2.2, 3.05, -2.8, .5]].map(([x, y, z, s]) => P.poe(em(nuvem(s), x, y, z)));
    // prateleira
    const prat = P.poe(grupo(em(cilindro(.1, .28, 'madeirae'), 0, 0, 0), em(cilindro(.1, .28, 'madeirae'), 0, 0, 0))), tabua = P.poe(forma([[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]], .16, 'madeira', { r: .04 }));
    let ci = 0, cadeia = CADEIAS[0], n = 3, postos = 0, figs = [], lugares = [], setas = [], rots = [], multidao = [], sumiu = false, feito = [];
    const info = ui.info(''), sel = ui.escolha({ ops: [[0, 'Prado'], [1, 'Campo'], [2, 'Árvore']], valor: 0, f: i => monta(i) });
    const bts = ui.botoes([{ t: 'Tirar o do meio', i: 'errado', f: () => some() }, { i: 'refazer', rot: 'Recomeçar', f: () => monta(ci) }]), bSome = bts.lista[0];
    const posL = i => n === 3 ? [(i - 1) * 1.95, i === 1 ? -2 : -.05] : [(i - 1.5) * 1.45, i % 2 ? -2.05 : -.05], casaF = k => [(k - (n - 1) / 2) * (n === 3 ? 1.55 : 1.22), 2];
    const limpa = () => { [...figs, ...lugares, ...setas, ...multidao.flat()].forEach(o => P.tira(o)); rots.forEach(r => r.tira()); figs = []; solta.splice(0).reverse().forEach(f => f()); lugares = []; setas = []; rots = []; multidao = []; };
    let vez = 0; const solta = [];
    function monta(i) {
      ci = i; cadeia = CADEIAS[i]; n = cadeia.length; postos = 0; sumiu = false; vez++; limpa(); sel.poe(i); bSome.disabled = true;
      const w = n === 3 ? 4.9 : 5.2; tabua.scale.set(w, 1.05, 1); tabua.rotation.x = -PI / 2; tabua.position.set(0, .22, 2); prat.children[0].position.x = -w / 2 + .25; prat.children[1].position.x = w / 2 - .25; prat.position.z = 2; enquadra(true);
      for (let k = 0; k < n; k++) { const [x, z] = posL(k), l = P.poe(grupo(em(cilindro(.6, .05, '#A6E07F', { bis: .02 }), 0, 0, 0), em(toro(.62, .045, 'branco'), 0, .06, 0, { rot: [90, 0, 0] }))); em(l, x, 0, z); lugares.push(l); }
      for (let k = 0; k < n - 1; k++) { const [a, b] = [posL(k), posL(k + 1)], s = forma([[-.36, -.09], [.02, -.09], [.02, -.23], [.36, 0], [.02, .23], [.02, .09], [-.36, .09]], .14, 'amarelo', { r: .04 }), g = grupo(em(s, 0, 0, 0, { rot: [-90, 0, 0] })); em(g, (a[0] + b[0]) / 2, .02, (a[1] + b[1]) / 2, { rot: [0, Math.atan2(-(b[1] - a[1]), b[0] - a[0]) * 180 / PI, 0] }); g.scale.setScalar(n === 4 ? .95 : 1.25); g.visible = false; setas.push(P.poe(g)); }
      const ordem = n === 3 ? [2, 0, 1] : [2, 0, 3, 1];
      ordem.forEach((c, k) => { const id = cadeia[c], f = SERES[id](), o = grupo(f); o.userData = { id, k, casa: casaF(k), lugar: -1 }; const e = n === 4 ? .85 : 1; o.userData.e = e; o.scale.setScalar(e); o.position.set(o.userData.casa[0], .38, o.userData.casa[1]); figs.push(P.poe(o)); solta.push(P.arrasta(o, arrastar)); P.nasce(o, 350, k * 90); const r = P.rotulo(NOME[id][0], o, { dy: -.24 }); o.userData.rot = r; rots.push(r); });
      rots.push(P.rotulo('começa aqui', new T.Vector3(posL(0)[0], .25, posL(0)[1]), { cls: 'forte' }));
      info.poe('Arrasta (ou toca) os seres para os lugares.');
    }
    const comecaR = () => rots.find(r => r.el.textContent === 'começa aqui');
    const volta = o => P.vai(o, { pos: [o.userData.casa[0], .38, o.userData.casa[1]], salto: .5 }, 450);
    async function poe(o) {
      const k = postos++, [x, z] = posL(k); o.userData.lugar = k; comecaR()?.ve(false); P.som('pop'); const ant = k && NOME[cadeia[k - 1]][1], dep = NOME[o.userData.id][1]; info.poe(k === 0 ? `Boa! **${NOME[o.userData.id][0]}** faz o seu alimento: é o **produtor**.` : `${ant[0].toUpperCase() + ant.slice(1)} **é comid${ant[0]}** pel${dep}.`);
      if (k) { const s = setas[k - 1]; s.visible = true; P.nasce(s, 400); if (n === 3 || k === 1) { const p = s.position; rots.push(P.rotulo('é comido por', new T.Vector3(p.x + (k === 1 ? -.1 : .1), .05, p.z + .62))); } }
      const eu = vez; await P.vai(o, { pos: [x, .06, z], salto: .5 }, 400); if (eu === vez && k === n - 1) completa();
    }
    function tenta(o, lugar) {
      if (o.userData.lugar >= 0) return false;
      if (lugar === postos && cadeia[postos] === o.userData.id) { poe(o); return true; }
      P.som('quase'); info.poe(!postos ? 'Começa pela **planta**: é ela que faz o alimento.' : lugar !== postos ? 'Vai por ordem: enche primeiro o lugar a seguir.' : `Ainda não. Quem come **${NOME[cadeia[postos - 1]][1]}** nesta cadeia?`);
      const eu = vez, b = o.position.clone(); P.anima(500, k => { if (eu === vez) o.rotation.y = S(k * PI * 5) * .5 * (1 - k); }, 'linear').then(() => { if (eu === vez) { o.position.copy(b); volta(o); } }); return false;
    }
    function completa() {
      enquadra(false);
      bSome.disabled = false; feito[ci] = true; P.som('certo'); const eu = vez; figs.forEach(o => { P.anima(500, k => { if (eu === vez) o.position.y = .06 + S(k * PI) * .45; }); }); info.poe('A cadeia está completa. A seta lê-se **«é comido por»**.'); figs.forEach(o => o.userData.rot.ve(true));
      cadeia.forEach((id, k) => { const [x, z] = posL(k); det = .42; const gm = junta(SERES[id]()); det = 1; const mm = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .42, clearcoat: .45, clearcoatRoughness: .3, envMapIntensity: .75 }); multidao[k] = Array.from({ length: 8 }, (_, j) => { const c = new T.Mesh(gm, mm); c.castShadow = false; const a = [-1, 1, -.45, .45, -1.3, 1.3, -.8, .8][j], f = [0, 0, 1, 1, .6, .6, 1.4, 1.4][j]; c.position.set(x + a * (n === 3 ? .62 : .48), 0, z - .55 - f * .34); c.scale.setScalar(n === 3 ? .42 : .34); c.visible = j < 3; P.poe(c); if (j < 3) P.nasce(c, 350, 500 + j * 80); return c; }); });
    }
    function enquadra(com) { tabua.visible = prat.visible = com; P.olha(com ? { para: [0, .45, .18], cabe: [5.4, 4.4], el: 34 } : { para: [0, .4, -1], cabe: [n === 3 ? 5.4 : 6.5, 3.8], el: 46 }, vez ? 700 : 0); }
    const escala = () => n === 3 ? .42 : .34;
    async function some() {
      if (sumiu || !multidao[1]) return; sumiu = true; bSome.disabled = true; const eu = vez, meio = figs.find(o => o.userData.lugar === 1); P.som('sopro'); meio.userData.rot.ve(false);
      await Promise.all([P.vai(meio, { esc: .001, rot: [0, 360, 0] }, 700), ...multidao[1].map(c => P.vai(c, { esc: .001 }, 500))]); if (eu !== vez) return; meio.visible = false; multidao[1].forEach(c => c.visible = false);
      info.poe(`Sem ${PL[cadeia[1]]}: ${PL[cadeia[0]]} ${/^as|^os/.test(PL[cadeia[0]]) ? 'aumentam' : 'aumenta'} e ${PL[cadeia[2]]}${n === 4 ? ` e ${PL[cadeia[3]]}` : ''} diminuem.`);
      multidao[0].forEach((c, j) => { if (j >= 3) { c.visible = true; P.nasce(c, 400, (j - 3) * 120); } });
      for (let k = 2; k < n; k++) multidao[k].slice(1, 3).forEach((c, j) => P.vai(c, { esc: .001 }, 700 + j * 200).then(() => { if (eu === vez) c.visible = false; }));
      for (let k = 0; k < n; k++) if (k !== 1) { const [x, z] = posL(k); rots.push(P.rotulo(k ? 'diminui' : 'aumenta', new T.Vector3(x, 1.55, z - .3), { cls: 'forte' })); }
      rots.forEach(r => { if (r.el.textContent === 'é comido por') r.ve(false); });
    }
    const arrastar = { plano: 'chao', levanta: .45, pode: o => o.userData.lugar < 0, fim: (o, p, semMexer) => { if (semMexer) { tenta(o, postos); return; } let l = -1, d = 1.15; for (let k = 0; k < n; k++) { const [x, z] = posL(k), q = Math.hypot(o.position.x - x, o.position.z - z); if (q < d) { d = q; l = k; } } if (l < 0) volta(o); else tenta(o, l); } };
    P.olha({ para: [0, .45, .18], cabe: [5.4, 4.4], az: 0, el: 34, elMin: 18, elMax: 68, azMin: -30, azMax: 30 });
    P.cada((dt, t) => { nuv.forEach((o, i) => o.position.x += S(t * .25 + i * 3) * .001); figs.forEach((o, i) => { if (o.userData.lugar >= 0 && !(sumiu && o.userData.lugar === 1)) o.children[0].scale.y = 1 + .025 * S(t * 2.4 + i * 2); }); lugares.forEach((l, k) => l.scale.setScalar(k === postos ? 1.05 + .06 * S(t * 4) : 1)); });
    monta(0);
    const dorme = ms => P.anima(ms, () => {}), enche = async i => { if (ci !== i || postos < n || sumiu) { monta(i); await dorme(100); while (postos < n) { tenta(figs.find(o => o.userData.id === cadeia[postos]), postos); await dorme(450); } } while (!multidao.length) await dorme(100); };
    return { monta: i => monta(i), tenta, some, enche, get figs() { return figs; }, posL, escala, desafios: [
      { texto: 'Monta a cadeia do prado. Começa por quem **faz o alimento**.', prepara: () => monta(0), feito: () => ci === 0 && postos === n, resolve: () => enche(0), depois: 'A erva é o **produtor**. O coelho e a raposa são **consumidores**.' },
      { texto: 'Agora o campo de trigo. São **quatro** seres!', prepara: () => monta(1), feito: () => ci === 1 && postos === n, resolve: () => enche(1), depois: 'Trigo, rato, cobra, águia. Cada seta diz **«é comido por»**.' },
      { texto: 'Se os **coelhos** desaparecerem, o que acontece? Podes experimentar.', pergunta: true, ops: ['Mais erva, menos raposas', 'Menos erva, mais raposas', 'Nada muda'], certa: 0, prepara: () => { enche(0); }, depois: 'A erva **aumenta**, porque ninguém a come tanto. As raposas **diminuem**, porque têm menos comida.' },
      { texto: 'Escolhe uma cadeia, monta-a e faz desaparecer o **do meio**.', prepara: () => monta(2), feito: () => sumiu, resolve: async () => { await enche(2); await some(); }, depois: 'Quando um elo desaparece, os outros **também mudam**.' },
    ] };
  },
};
