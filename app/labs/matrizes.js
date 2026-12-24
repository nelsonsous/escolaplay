// Matrizes: um tabuleiro de cubos em filas e colunas. Rodar troca a conta; nas tabuadas há um corte entre colunas.
import { em, grupo, caixa, cilindro, texto } from '../tres/pecas3.js';

const FILA = ['#FF5D5D', '#FFB81C', '#22B06A', '#3D7BFF', '#8A5CF6'];

export default {
  async criar(P, ui, { unidade }) {
    const T = P.T, s = .52, TAB = unidade?.startsWith('tabuadas');
    P.fundo('#DCE8FF', '#B9CFFF'); P.olha({ az: 0, el: 50, elMin: 25, elMax: 80, azMin: -40, azMax: 40 });
    let L = TAB ? 6 : 3, C = TAB ? 7 : 5, corte = 0, rodou = 0, vez = 0, rodando = false;
    // o tabuleiro redondo (raio 1, esticado à medida)
    const base = P.poe(em(cilindro(1, .3, 'branco', { bis: .1, n: 80 }), 0, -.3, 0)), aro = P.poe(em(cilindro(1.06, .2, 'azulc', { bis: .08, n: 80 }), 0, -.42, 0));
    const mesa = P.poe(grupo()), mc = new T.MeshPhysicalMaterial({ color: '#fff', roughness: .38, clearcoat: .5, clearcoatRoughness: .3, envMapIntensity: .75 }), cubos = new T.InstancedMesh(new T.RoundedBoxGeometry(.43, .43, .43, 2, .1), mc, 100), aux = new T.Object3D(), c1 = new T.Color(), c2 = new T.Color(); cubos.castShadow = cubos.receiveShadow = true; cubos.frustumCulled = false; mesa.add(cubos);
    const lamina = grupo(caixa(.09, .74, 1, 'amarelo', { r: .03 }), em(cilindro(.17, .12, 'amarelo'), 0, .36, 0)), pega = new T.Mesh(new T.BoxGeometry(.5, 1.1, 1), new T.MeshBasicMaterial({ visible: false })); lamina.add(pega); if (TAB) mesa.add(lamina);
    const xDe = (i, k = corte, g = 1) => (i - (C - 1) / 2) * s + (k ? (i < k ? -.18 : .18) * g : 0), zDe = j => (j - (L - 1) / 2) * s;
    const escala = Array(100).fill(1), pos = () => { let n = 0; for (let j = 0; j < L; j++) for (let i = 0; i < C; i++, n++) { aux.position.set(xDe(i), .22, zDe(j)); aux.scale.setScalar(Math.max(.001, escala[n])); aux.updateMatrix(); cubos.setMatrixAt(n, aux.matrix); } cubos.count = n; cubos.instanceMatrix.needsUpdate = true; };
    const corDe = (i, j, porColuna) => TAB ? (corte && i >= corte ? '#3D7BFF' : '#FF5D5D') : FILA[(porColuna ? i : j) % 5];
    function pinta(mistura = 1, porColuna = false) { let n = 0; for (let j = 0; j < L; j++) for (let i = 0; i < C; i++, n++) { c1.set(corDe(i, j, porColuna)); c2.set(corDe(i, j, false)); cubos.setColorAt(n, c1.lerp(c2, mistura)); } cubos.instanceColor.needsUpdate = true; }
    // a conta em letras grandes, atrás do tabuleiro
    let letreiro = null, dito = '';
    const conta = () => TAB ? [C, L] : [L, C];
    const info = ui.info(''), ra = P.rotulo('', new T.Vector3(), { cls: 'forte' }), rb = P.rotulo('', new T.Vector3(), { cls: 'forte' }), rf = P.rotulo('', new T.Vector3()), rc = P.rotulo('', new T.Vector3());
    const R = () => Math.max(1.9, Math.hypot(L, C) * s / 2 + (TAB ? .55 : .3));
    function mostra(anima = 350) {
      const r = R(), [a, b] = conta(), t = `${a} × ${b}`;
      P.vai(base, { esc: [r, 1, r] }, anima); P.vai(aro, { esc: [r, 1, r] }, anima); P.olha({ para: [0, .35, -r * .2], cabe: [r * 2.2, r * 2.15] }, anima);
      if (t !== dito) { dito = t; P.tira(letreiro); const h = Math.min(2.1, r * .62); letreiro = grupo(em(caixa(r * 1.15, h * .42, .42, 'azulc', { r: .14 }), 0, h * .21, 0), em(texto(t, h, TAB ? 'azule' : 'coral', { a: h * .2 }), 0, h * .4, 0)); P.poe(em(letreiro, 0, 0, -r + .12)); P.nasce(letreiro, 300); }
      else letreiro.position.z = -r + .12;
      const z = zDe(L - 1) + .62; rf.onde.set(-(xDe(C - 1) + .8), .2, -.25); rc.onde.set(0, .2, z);
      const cortado = TAB && corte > 0; ra.ve(cortado); rb.ve(cortado); rf.ve(!cortado); rc.ve(!cortado); rf.poe(`**${L}** ${L === 1 ? 'fila' : 'filas'}`); rc.poe(`**${C}** ${C === 1 ? 'coluna' : 'colunas'}`);
      if (cortado) { ra.onde.set((xDe(0) + xDe(corte - 1)) / 2 - .15, .2, z); rb.onde.set((xDe(corte) + xDe(C - 1)) / 2 + .15, .2, z + .5); ra.poe(`${corte} × ${L} = ${corte * L}`); rb.poe(`${C - corte} × ${L} = ${(C - corte) * L}`); }
      if (TAB) { lamina.position.set(corte ? (xDe(corte - 1) + xDe(corte)) / 2 : xDe(C - 1) + .42, .32, 0); lamina.children[0].scale.z = pega.scale.z = L * s + .35; }
      info.poe(cortado ? `${corte} × ${L} + ${C - corte} × ${L} = ${corte * L} + ${(C - corte) * L} = **${C * L}**` : TAB ? `**${C} ${C === 1 ? 'coluna' : 'colunas'} de ${L}**: ${C} × ${L} = **${C * L}**` : `**${L} ${L === 1 ? 'fila' : 'filas'} de ${C}**: ${L} × ${C} = **${L * C}**`);
    }
    function nasce() { const v = ++vez, n = L * C; escala.fill(0, 0, 100); P.anima(650, k => { if (v !== vez) return; for (let m = 0; m < n; m++) { const d = (Math.floor(m / C) + m % C) / (L + C), x = Math.min(1, Math.max(0, (k - d * .6) / .4)); escala[m] = x + Math.sin(x * Math.PI) * .22; } pos(); }, 'linear'); }
    function poe(l, c, k = 0, anima = 300) { L = l; C = c; corte = k >= c ? 0 : k; mesa.rotation.y = 0; rodando = false; vez++; escala.fill(1); r1.poe(L); r2.poe(C); r3?.poe(corte); pinta(); pos(); mostra(anima); }
    function cortar(k) { k = Math.max(0, Math.min(C - 1, k)); if (k === corte) return; corte = k; r3.poe(k); P.som('tic'); pinta(); pos(); mostra(150); }
    async function rodar() {
      if (rodando) return; rodando = true; const v = ++vez; escala.fill(1); corte = 0; r3?.poe(0); pinta(); pos(); mostra(150); lamina.visible = false; P.som('sopro'); await P.anima(750, k => { if (v === vez) mesa.rotation.y = -k * Math.PI / 2; }); if (v !== vez) { lamina.visible = true; return; }
      [L, C] = [C, L]; mesa.rotation.y = 0; rodou++; r1.poe(L); r2.poe(C); r3?.poe(corte); pos(); pinta(0, true); mostra(250); lamina.visible = true; await P.anima(450, k => { if (v === vez) pinta(k, !TAB); }); if (v === vez) rodando = false;
    }
    ui.botoes([{ t: 'Rodar o tabuleiro', i: 'rodar', f: rodar }]);
    const muda = () => { poe(r1v, r2v, corte, 250); nasce(); }; let r1v = L, r2v = C;
    const r1 = ui.regua({ t: 'Filas', min: 1, max: 10, valor: L, f: v => { r1v = v; r2v = C; muda(); } }), r2 = ui.regua({ t: 'Colunas', min: 1, max: 10, valor: C, f: v => { r1v = L; r2v = v; muda(); } });
    const r3 = TAB ? ui.regua({ t: 'Corte', min: 0, max: 9, valor: 0, f: v => { cortar(v); r3.poe(corte); }, fmt: v => v ? `${v} | ${C - v}` : 'não' }) : null;
    // nas tabuadas há três réguas: aperta-se um pouco o painel para caberem
    if (TAB) { for (const r of [r1, r2, r3]) r.querySelector('input').style.height = '28px'; info.style.minHeight = '0'; info.style.padding = '7px 12px'; ui.sitio.style.gap = '6px'; }
    if (TAB) P.arrasta(lamina, { plano: new T.Plane(new T.Vector3(0, 1, 0), -.6), move(o, w) { if (rodando) return; const k = Math.round(w.x / s + C / 2); cortar(k >= C || k < 0 ? 0 : k); } });
    poe(L, C, 0, 0); nasce();
    const est = () => ({ L, C, corte }), esta = (l, c, k) => !rodando && L === l && C === c && (k == null || corte === k);
    const monta = (l, c) => () => { rodou = 0; poe(l, c); nasce(); };
    const D = {
      multiplicar: [
        { texto: 'Monta **3 filas de 5** cubos. Usa as duas réguas.', prepara: monta(2, 2), feito: () => esta(3, 5), resolve: () => poe(3, 5), depois: '3 filas de 5 são 5 + 5 + 5. Escreve-se **3 × 5 = 15**.' },
        { texto: 'Roda o tabuleiro e conta **5 filas de 3**. O total mudou?', prepara: monta(3, 5), feito: () => rodou > 0 && esta(5, 3), async resolve() { await rodar(); }, depois: 'Não mudou! **5 × 3 = 15**, como 3 × 5. Os cubos são os mesmos.' },
        { texto: 'Há 4 cestos com 3 maçãs. Cada fila é um cesto. Que conta serve?', prepara: monta(4, 3), pergunta: true, ops: ['4 + 3', '4 × 3', '4 − 3'], certa: 1, depois: '4 grupos iguais de 3: 3 + 3 + 3 + 3 = **4 × 3 = 12**.' },
        { texto: 'Escolhe tu: monta um tabuleiro com **24** cubos.', prepara: monta(3, 5), feito: () => !rodando && L * C === 24, resolve: () => poe(4, 6), depois: 'Muito bem! 3 × 8, 4 × 6, 6 × 4 e 8 × 3 dão todos **24**.' }],
      'tabuadas-6-7': [
        { texto: 'Monta **7 colunas de 6** cubos. Põe o corte depois da **5.ª** coluna.', prepara: monta(4, 5), feito: () => esta(6, 7, 5), resolve: () => { poe(6, 7); cortar(5); }, depois: 'Aparecem **5 × 6 = 30** e **2 × 6 = 12**. Juntas: 30 + 12 = 42.' },
        { texto: 'Agora tens **6 colunas de 8**. Corta de forma a usar a tabuada do 5.', prepara: monta(8, 6), feito: () => esta(8, 6, 5), resolve: () => cortar(5), depois: '5 × 8 = 40 e mais uma coluna de 8: 40 + 8 = **48**.' },
        { texto: '5 × 8 = 40 e 2 × 8 = 16. Quanto é **7 × 8**?', prepara: () => { monta(8, 7)(); cortar(5); }, pergunta: true, ops: ['48', '54', '56'], certa: 2, depois: 'Juntas as duas partes: 40 + 16 = **56**.' },
        { texto: 'Escolhe tu: corta de forma a ficarem os **dois lados iguais**.', prepara: monta(7, 6), feito: () => !rodando && corte > 0 && corte * 2 === C, resolve: () => cortar(C / 2 | 0), depois: 'Dois lados iguais: é uma conta a dobrar. Ajuda a saber a tabuada!' }],
      'tabuadas-8-9': [
        { texto: 'Monta **10 colunas de 7** cubos. Põe o corte antes da última coluna.', prepara: monta(4, 6), feito: () => esta(7, 10, 9), resolve: () => { poe(7, 10); cortar(9); }, depois: 'Ficam **63** de um lado e **7** do outro. Por isso 9 × 7 = 70 − 7 = 63.' },
        { texto: 'Agora tens **8 colunas de 6**. Corta mesmo ao meio.', prepara: monta(6, 8), feito: () => esta(6, 8, 4), resolve: () => cortar(4), depois: '4 × 6 = 24. O dobro de 24 é 48: **8 × 6 = 48**.' },
        { texto: '10 × 8 = 80. Vês uma coluna cortada. Quanto é **9 × 8**?', prepara: () => { monta(8, 10)(); cortar(9); }, pergunta: true, ops: ['79', '72', '70'], certa: 1, depois: 'Tiras um grupo de 8 inteiro: 80 − 8 = **72**.' },
        { texto: 'Escolhe tu: mostra o truque do 9 com **outro** número de filas (sem ser 7).', prepara: monta(5, 8), feito: () => !rodando && C === 10 && corte === 9 && L !== 7, resolve: () => { poe(4, 10); cortar(9); }, depois: 'É sempre igual: 10 grupos, menos 1 grupo, são **9 grupos**.' }],
    };
    return { poe, cortar, rodar, est, lamina, desafios: D[unidade] || D.multiplicar, destruir() { vez++; } };
  },
};
