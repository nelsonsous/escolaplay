// Blocos (material multibase): milhares, centenas, dezenas e unidades. 10 iguais juntam-se num maior; tocar num bloco desfá-lo em 10.
import { em, grupo, caixa, texto, placa } from '../tres/pecas3.js';

export default {
  async criar(P, ui) {
    const T = P.T, S = .17, X = [-2.95, -.983, .983, 2.95], NOMES = ['milhares', 'centenas', 'dezenas', 'unidades'], CORES = ['#22A866', '#3D7BFF', '#FF5D5D', '#FFB81C'], CLARAS = ['#C9F0DA', '#D3E2FF', '#FFDADA', '#FFEDBB'], VAL = [1000, 100, 10, 1], DIM = [[10, 10, 10], [10, 1, 10], [10, 1, 1], [1, 1, 1]].map(d => d.map(n => n * S)), MAX = [9, 19, 19, 19];
    P.fundo('#DCE8FF', '#B9CFFF'); P.chao('branco', 6.6, { a: .3 }).position.y = -.75; P.olha({ para: [0, .8, -.9], cabe: [9.3, 6.6], az: 0, el: 42, elMin: 15, elMax: 70, azMin: -35, azMax: 35 });
    // a mesa, as quatro colunas e os nomes
    P.poe(em(caixa(8.3, .4, 7, 'madeira', { r: .14, rug: .7 }), 0, -.21, -1.35));
    X.forEach((x, c) => { P.poe(em(caixa(1.9, .05, 6.8, CLARAS[c], { r: .02, rug: .7 }), x, -.02, -1.35), em(placa(NOMES[c], { l: 1.86, a: .52, fundo: CORES[c], cor: c === 3 ? 'tinta' : 'branco', tam: .66 }), x, -.14, 2.2)); });
    P.poe(em(caixa(8.3, 1.7, .5, 'azulc', { r: .14 }), 0, .83, -4.55));
    // os blocos: o mesmo desenho de quadradinhos em todos, cada quadradinho é uma unidade
    const mats = CORES.map(c => { const cv = document.createElement('canvas'); cv.width = cv.height = 640; const g = cv.getContext('2d'); g.fillStyle = c; g.fillRect(0, 0, 640, 640); for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) { const x = i * 64, y = j * 64; g.fillStyle = 'rgba(255,255,255,.26)'; g.fillRect(x + 6, y + 6, 52, 9); g.fillRect(x + 6, y + 6, 9, 52); g.strokeStyle = 'rgba(10,20,50,.42)'; g.lineWidth = 7; g.strokeRect(x, y, 64, 64); } const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; const m = new T.MeshPhysicalMaterial({ map: t, roughness: .42, clearcoat: .45, clearcoatRoughness: .3, envMapIntensity: .75 }); m._comum = true; return m; });
    const geos = DIM.map(([l, a, p]) => { const g = new T.RoundedBoxGeometry(l - .012, a - .012, p - .012, 2, .022), v = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv; for (let i = 0; i < v.count; i++) { const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)), nz = Math.abs(n.getZ(i)), x = v.getX(i) + l / 2, y = v.getY(i) + a / 2, z = v.getZ(i) + p / 2, [u, w] = nx > ny && nx > nz ? [z, y] : ny > nz ? [x, z] : [x, y]; uv.setXY(i, u / (10 * S), w / (10 * S)); } g._comum = true; return g; });
    const col = [[], [], [], []], soltas = []; // soltas: as 10 que estão a voar para se juntarem
     let vez = 0, ocupado = false; const E = { juntou: [0, 0, 0, 0], desfez: [0, 0, 0, 0] };
    const lugar = (c, i) => c === 3 ? [X[c] + (i % 5 - 2) * .27, S / 2, 1.55 - Math.floor(i / 5) * .36] : c === 2 ? [X[c], S / 2 + Math.floor(i / 10) * .2, 1.6 - (i % 10) * .25] : c === 1 ? [X[c], S / 2 + (i % 10) * .205, .85 - Math.floor(i / 10) * 1.9] : [X[c], .85 + Math.floor(i / 3) * 1.72, .85 - (i % 3) * 1.82];
    const peca = (c, pos) => { const m = new T.Mesh(geos[c], mats[c]); m.castShadow = m.receiveShadow = true; m.position.set(...pos); m.c = c; return P.poe(m); };
    const arruma = (c, ms = 300) => col[c].forEach((b, i) => P.vai(b, { pos: lugar(c, i), rot: [0, 0, 0], esc: 1 }, ms));
    // os algarismos grandes, um por coluna
    const algs = [null, null, null, null], n = () => col.map(l => l.length), total = () => n().reduce((s, q, c) => s + q * VAL[c], 0), info = ui.info('');
    function mostra() {
      const q = n(), prim = q.findIndex(x => x);
      q.forEach((v, c) => { const t = v || (prim >= 0 && c > prim) || (prim < 0 && c === 3) ? String(v) : ''; if (algs[c]?.t === t) return; P.tira(algs[c]?.m); algs[c] = { t, m: null }; if (!t) return; const m = em(texto(t, t.length > 1 ? 1.45 : 2.05, CORES[c], { a: .34 }), X[c], 1.68, -4.45); algs[c].m = P.poe(m); P.nasce(m, 300); });
      const partes = q.map((v, c) => v * VAL[c]).filter(Boolean), muitos = q.some((v, c) => c && v > 9);
      info.poe(!partes.length ? 'A mesa está vazia. O número é **0**.' : `${partes.length > 1 ? partes.join(' + ') + ' = ' : ''}**${total()}**${muitos ? '. Há 10 iguais: junta-os!' : ''}`);
    }
    function por(q) { vez++; ocupado = false; soltas.splice(0).forEach(b => P.tira(b)); q.forEach((v, c) => { col[c].splice(0).forEach(b => P.tira(b)); for (let i = 0; i < v; i++) { const b = peca(c, lugar(c, i)); col[c].push(b); P.nasce(b, 300, i * 25); } }); E.juntou.fill(0); E.desfez.fill(0); mostra(); }
    function junta1(c) {
      if (col[c].length >= MAX[c]) { P.som('quase'); info.poe(c ? `Já há muitas ${NOMES[c]}. Toca em «Juntar 10».` : 'Na mesa só cabem 9 milhares.'); return false; }
      const p = lugar(c, col[c].length), b = peca(c, [p[0], p[1] + 2.2, p[2]]); col[c].push(b); P.vai(b, { pos: p }, 330, 'entra'); P.som('pop'); mostra(); return true;
    }
    async function juntar() {
      if (ocupado) return false; const c = [3, 2, 1].find(c => col[c].length > 9 && col[c - 1].length < MAX[c - 1]); if (c == null) { P.som('quase'); info.poe(`**${total()}**. Para juntar precisas de 10 peças iguais.`); return false; }
      ocupado = true; const v = vez, dez = col[c].splice(col[c].length - 10); soltas.push(...dez); const centro = [X[c], [0, 2.9, 1.7, 1.5][c], [0, .5, .6, 1.3][c]];
      dez.forEach((b, k) => { const p = [...centro]; p[c === 3 ? 0 : c === 2 ? 2 : 1] += (k - 4.5) * (S + .09); P.vai(b, { pos: p, salto: .5 }, 520); }); arruma(c); P.som('sobe'); await P.anima(680, () => {}); if (v !== vez) return false;
      dez.forEach((b, k) => { const p = [...centro]; p[c === 3 ? 0 : c === 2 ? 2 : 1] += (k - 4.5) * S; P.vai(b, { pos: p }, 260, 'entra'); }); await P.anima(420, () => {}); if (v !== vez) return false;
      soltas.splice(0).forEach(b => P.tira(b)); const g = peca(c - 1, centro); col[c - 1].push(g); P.som('estrela'); await P.anima(320, k => g.scale.setScalar(1 + Math.sin(Math.PI * k) * .18)); if (v !== vez) return false;
      await P.vai(g, { pos: lugar(c - 1, col[c - 1].indexOf(g)), salto: 1.3 }, 620); if (v !== vez) return false; E.juntou[c]++; ocupado = false; mostra(); return true;
    }
    async function desfaz(b) {
      const c = b.c; if (ocupado || c > 2) return false; if (col[c + 1].length + 10 > MAX[c + 1]) { P.som('quase'); info.poe(`Não há espaço nas ${NOMES[c + 1]}. Junta 10 primeiro.`); return false; }
      ocupado = true; const v = vez, o = b.position.toArray(); col[c].splice(col[c].indexOf(b), 1); P.tira(b); const eixo = c === 2 ? 0 : c === 1 ? 2 : 1;
      const novos = Array.from({ length: 10 }, (_, k) => { const p = [...o]; p[eixo] += (k - 4.5) * S; const x = peca(c + 1, p); col[c + 1].push(x); return x; }); arruma(c); mostra(); P.som('pop');
      novos.forEach((x, k) => { const p = [...o]; p[eixo] += (k - 4.5) * (S + .1); p[1] += .45; P.vai(x, { pos: p }, 260, 'sai'); }); await P.anima(520, () => {}); if (v !== vez) return false;
      for (const x of novos) { if (v !== vez) return false; P.vai(x, { pos: lugar(c + 1, col[c + 1].indexOf(x)), salto: 1.1 }, 520); P.som('salto'); await P.anima(75, () => {}); } await P.anima(500, () => {}); if (v !== vez) return false; E.desfez[c]++; ocupado = false; mostra(); return true;
    }
    const tocaveis = () => col.slice(0, 3).flat();
    let solta = null; const liga = () => { solta?.(); solta = P.toca(tocaveis(), o => desfaz(o)); };
    P.cada(() => { const l = tocaveis(), s = l.map(b => b.id).join(); if (s !== liga.s) { liga.s = s; liga(); } });
    const mais = c => () => { if (!ocupado) junta1(c); };
    ui.botoes([{ t: '+1', f: mais(3) }, { t: '+10', f: mais(2) }, { t: '+100', f: mais(1) }, { t: '+1000', f: mais(0) }, { t: 'Juntar 10', i: 'junta', f: juntar }, { rot: 'Recomeçar', i: 'refazer', f: () => por([0, 0, 0, 0]) }]);
    por([1, 2, 3, 4]);
    const igual = (...q) => !ocupado && n().every((v, c) => v === q[c]);
    return {
      col, juntar, desfaz, por,
      desafios: [
        { texto: 'Põe **10 placas** na mesa: toca em **+100**. Depois junta-as. Que bloco aparece?', prepara: () => por([0, 0, 0, 0]), feito: () => !ocupado && E.juntou[1] > 0, async resolve() { while (col[1].length < 10) junta1(1); await juntar(); }, depois: 'Aparece um **cubo grande**: um milhar. 10 centenas são 1000.' },
        { texto: 'Desfaz uma barra: toca nela. Quantas unidades saem?', prepara: () => por([0, 0, 3, 0]), feito: () => !ocupado && E.desfez[2] > 0, async resolve() { await desfaz(col[2][col[2].length - 1]); }, depois: 'Saem **10** unidades. 1 dezena são 10 unidades, e o número não mudou.' },
        { texto: 'Monta o número **1305** com os blocos. Cuidado com o zero!', prepara: () => por([0, 0, 0, 0]), feito: () => igual(1, 3, 0, 5), resolve() { [1, 3, 0, 5].forEach((v, c) => { for (let i = 0; i < v; i++) junta1(c); }); }, depois: '1000 + 300 + 5 = **1305**. Há 0 dezenas: o zero guarda o lugar.' },
        { texto: 'Há 2 placas e 4 barras. Quantas **dezenas** há ao todo?', prepara: () => por([0, 2, 4, 0]), pergunta: true, ops: ['4', '24', '240'], certa: 1, depois: 'Cada placa tem 10 dezenas. 10 + 10 + 4 = **24** dezenas. Toca numa placa e vê.' },
      ],
      destruir() { vez++; },
    };
  },
};
