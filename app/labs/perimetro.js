// Perímetro: um jardim em quadrados de 1 m. A joaninha dá a volta e a vedação nasce metro a metro.
import { em, grupo, caixa, cilindro, esfera, tubo, arvore, nuvem } from '../tres/pecas3.js';

export default {
  async criar(P, ui) {
    const T = P.T, U = .72; let L = 4, W = 2, feito = false, andando = false, vez = 0, antes = null;
    P.fundo('#DCE8FF', '#B9CFFF'); P.chao('branco', 5.6, { a: .3 }).position.y = -.45; P.olha({ para: [0, .1, .2], cabe: [8.2, 6.6], az: 0, el: 48, elMin: 30, elMax: 85, azMin: -40, azMax: 40 });
    // o terreno em quadrados de 1 m
    P.poe(em(caixa(U * 8 + 1.3, .34, U * 8 + 1.3, '#E9C58F', { r: .14, rug: .8 }), 0, -.27, 0));
    const chao = new T.InstancedMesh(new T.BoxGeometry(U - .02, .08, U - .02), new T.MeshStandardMaterial({ color: '#fff', roughness: .9 }), 100), aux = new T.Object3D(), c = new T.Color(); chao.count = 64; chao.receiveShadow = true; chao.frustumCulled = false; P.poe(chao);
    // o canto do jardim fica sempre numa linha da quadrícula
    const xi = l => -Math.ceil(l / 2) * U, zi = w => -Math.ceil(w / 2) * U;
    function pintaChao() { let n = 0; const i0 = 4 + Math.round(xi(L) / U), j0 = 4 + Math.round(zi(W) / U); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++, n++) { const dentro = i >= i0 && i < i0 + L && j >= j0 && j < j0 + W, par = (i + j) % 2; aux.position.set((i - 3.5) * U, dentro ? -.04 : -.07, (j - 3.5) * U); aux.updateMatrix(); chao.setMatrixAt(n, aux.matrix); chao.setColorAt(n, c.set(dentro ? (par ? '#63C24A' : '#7FD35F') : (par ? '#F3DDB4' : '#EED3A2'))); } chao.instanceMatrix.needsUpdate = chao.instanceColor.needsUpdate = true; }
    const flores = P.poe(grupo()), cerca = P.poe(grupo()), velho = P.poe(grupo());
    const flor = k => grupo(em(cilindro(.022, .2, 'verdee'), 0, 0, 0), em(esfera(.085, ['rosa', 'amarelo', 'violeta', 'coral', 'branco'][k % 5], { n: 12, esc: [1, .65, 1] }), 0, .22, 0), em(esfera(.035, 'amarelo', { n: 8 }), 0, .28, 0));
    function plantar() { flores.children.slice().forEach(o => P.tira(o)); let k = 0; for (let j = 0; j < W; j++) for (let i = 0; i < L; i++, k++) { if ((i * 3 + j * 5) % 4 === 1) continue; const f = em(flor(k), xi(L) + (i + .5) * U + ((k * 37) % 7 - 3) * .04, 0, zi(W) + (j + .5) * U + ((k * 53) % 7 - 3) * .04); flores.add(f); } }
    // decoração nos cantos do terreno
    P.poe(em(arvore(1.6, 'bola'), -3.35, -.1, -3.3), em(arvore(1.3, 'pinheiro', 'verdee'), 3.35, -.1, -3.3), em(nuvem(.7), -1.5, 1.5, -4), em(nuvem(.55), 1.7, 1.9, -4));
    // o ponto do caminho a d metros do canto da frente à esquerda (dá a volta)
    const ponto = (d, fora = 0, l = L, w = W) => { const x0 = xi(l) - fora, x1 = xi(l) + l * U + fora, z0 = zi(w) - fora, z1 = zi(w) + w * U + fora, p = ((d % (2 * (l + w))) + 2 * (l + w)) % (2 * (l + w)); const lado = p < l ? 0 : p < l + w ? 1 : p < 2 * l + w ? 2 : 3, q = [p / l, (p - l) / w, (p - l - w) / l, (p - 2 * l - w) / w][lado]; const A = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], a = A[lado], b = A[(lado + 1) % 4]; return { x: a[0] + (b[0] - a[0]) * q, z: a[1] + (b[1] - a[1]) * q, dir: Math.atan2(b[0] - a[0], b[1] - a[1]) }; };
    function troco(d) { const a = ponto(d), b = ponto(d + 1), g = new T.Group(), comp = Math.hypot(b.x - a.x, b.z - a.z), ry = Math.atan2(-(b.z - a.z), b.x - a.x); for (const y of [.17, .33]) { const r = em(caixa(comp, .07, .05, 'branco', { r: .02 }), 0, y, 0); g.add(r); } g.add(em(caixa(.13, .5, .06, 'branco', { r: .03 }), 0, .25, 0)); g.position.set((a.x + b.x) / 2, 0, (a.z + b.z) / 2); g.rotation.y = ry; const poste = em(caixa(.14, .58, .14, 'madeira', { r: .05 }), b.x, .29, b.z); return [g, poste]; }
    // a joaninha
    const joana = grupo(em(esfera(.22, 'coral', { esc: [1, .72, 1.2] }), 0, .14, 0), em(esfera(.12, 'preto'), 0, .15, .28), [-1, 1].map(l => [em(esfera(.035, 'branco', { n: 10 }), l * .055, .2, .38), em(esfera(.018, 'preto', { n: 8 }), l * .055, .2, .41), em(tubo([[l * .04, .22, .3], [l * .1, .38, .36]], .012, 'preto'), 0, 0, 0)]), [[-.1, .06], [.1, .08], [-.08, -.13], [.09, -.14]].map(([x, z]) => em(esfera(.048, 'preto', { n: 10, esc: [1, .45, 1] }), x, .29, z)), em(caixa(.014, .02, .48, 'preto', { r: .005 }), 0, .3, -.02)); P.poe(joana); joana.scale.setScalar(1.2);
    const poeJoana = d => { const p = ponto(d, .42); joana.position.set(p.x, -.02, p.z); joana.rotation.y = p.dir; };
    const lados = [0, 1, 2, 3].map(() => P.rotulo('', new T.Vector3(), { cls: 'forte' })), cont = P.rotulo('', joana, { dy: 1 }), info = ui.info('');
    const antigo = () => { velho.children.slice().forEach(o => P.tira(o)); if (!antes || (antes[0] === L && antes[1] === W)) return; const [l, w] = antes; for (let d = 0; d < 2 * (l + w); d++) for (const k of [.12, .62]) { const a = ponto(d + k, 0, l, w), b = ponto(d + k + .26, 0, l, w); velho.add(em(caixa(Math.hypot(b.x - a.x, b.z - a.z), .04, .07, 'violeta', { r: .015 }), (a.x + b.x) / 2, .025, (a.z + b.z) / 2, { rot: [0, Math.atan2(-(b.z - a.z), b.x - a.x) * 180 / Math.PI, 0] })); } };
    function mostra() {
      const q = 2 * (L + W), meio = [L / 2, L + W / 2, L * 1.5 + W, 2 * L + W * 1.5];
      meio.forEach((d, i) => { const p = ponto(d, i === 0 ? .75 : .42); lados[i].onde.set(p.x, .1, p.z); lados[i].poe(`${i % 2 ? W : L} m`); });
      const ant = antes && (antes[0] !== L || antes[1] !== W) ? ` A tracejado: ${antes[0]} por ${antes[1]} (${2 * (antes[0] + antes[1])} m).` : '';
      info.poe((feito ? `${L} + ${W} + ${L} + ${W} = **${q} m** de vedação.` : `Jardim de **${L} m** por **${W} m**. Toca em «Dar a volta».`) + ant);
    }
    function poe(l, w) { vez++; andando = false; if (feito) antes = [L, W]; L = l; W = w; feito = false; cerca.children.slice().forEach(o => P.tira(o)); r1.poe(l); r2.poe(w); pintaChao(); plantar(); antigo(); poeJoana(0); cont.ve(false); mostra(); }
    async function volta() {
      if (andando) return false; const v = ++vez, q = 2 * (L + W); andando = true; feito = false; cerca.children.slice().forEach(o => P.tira(o)); mostra(); poeJoana(0); cont.ve(true); cont.poe('**0 m**');
      for (let d = 0; d < q; d++) { await P.anima(Math.max(230, 420 - q * 7), k => { if (v === vez) { poeJoana(d + k); joana.position.y = Math.abs(Math.sin(k * Math.PI * 2)) * .05; } }, 'linear'); if (v !== vez) return false; const [g, p] = troco(d); cerca.add(g, p); P.nasce(g, 260); P.nasce(p, 260); P.som('tic'); cont.poe(`**${d + 1} m**`); }
      andando = false; feito = true; P.som('estrela'); mostra(); return true;
    }
    ui.botoes([{ t: 'Dar a volta', i: 'andar', f: volta }]);
    const r1 = ui.regua({ t: 'Comprimento', min: 1, max: 8, valor: L, f: v => { poe(v, W); }, fmt: v => v + ' m' }), r2 = ui.regua({ t: 'Largura', min: 1, max: 8, valor: W, f: v => { poe(L, v); }, fmt: v => v + ' m' });
    poe(4, 2);
    const zera = (l, w) => () => { feito = false; antes = null; poe(l, w); }, cercado = () => feito && !andando;
    return {
      poe, volta,
      desafios: [
        { texto: 'Cerca um jardim de **4 m por 2 m**. Escolhe as medidas e dá a volta.', prepara: zera(3, 3), feito: () => cercado() && Math.max(L, W) === 4 && Math.min(L, W) === 2, async resolve() { poe(4, 2); await volta(); }, depois: '4 + 2 + 4 + 2 = **12 m**. A toda a volta: é o **perímetro**.' },
        { texto: 'Cerca **outro** jardim que também gaste **12 m** de vedação.', prepara: () => { poe(4, 2); }, feito: () => cercado() && L + W === 6 && Math.max(L, W) !== 4, async resolve() { if (!feito) { poe(4, 2); feito = true; } poe(3, 3); await volta(); }, depois: 'Também gasta 12 m! A forma mudou, mas a volta é igual. 5 por 1 também serve.' },
        { texto: 'Um jardim tem **5 m por 3 m**. Quantos metros de vedação precisa?', prepara: zera(5, 3), pergunta: true, ops: ['8 m', '15 m', '16 m'], certa: 2, depois: 'Soma os **4 lados**: 5 + 3 + 5 + 3 = 16 m. 8 m é só meia volta.' },
        { texto: 'Escolhe tu: cerca um jardim **quadrado**.', prepara: zera(5, 2), feito: () => cercado() && L === W, async resolve() { poe(3, 3); await volta(); }, depois: 'No quadrado os **4 lados** são iguais: somas o mesmo lado 4 vezes.' },
      ],
      destruir() { vez++; },
    };
  },
};
