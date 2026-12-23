// Lançar o dado 1, 10, 100 ou 1000 vezes: as barras mostram a frequência relativa de cada face e aproximam-se de 1/6.
import { T } from '../tres/motor.js';
import { em, grupo, caixa } from '../tres/pecas3.js';
import { dado, rola, viraFace } from '../tres/dado.js';
import { letreiro, vara, v3 } from './pecas-quadro.js';
import { num } from '../nucleo/util.js';

const CORES = ['coral', 'laranja', 'amarelo', 'verde', 'turq', 'violeta'], XB = i => (i - 2.5) * 1.22, BASE = 1.6, ALT = 3.6, ZB = -1.5, ZT = 1.25, PISO = .16;
const pct = (a, b) => num(Math.round(a / b * 1000) / 10);

/** Cubo e pintas, com poucos triângulos, para a chuva de dados. */
function geosDado(l) {
  const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] };
  const N = { 1: [0, 1, 0], 6: [0, -1, 0], 2: [0, 0, 1], 5: [0, 0, -1], 3: [1, 0, 0], 4: [-1, 0, 0] };
  const pintas = T.mergeGeometries([1, 2, 3, 4, 5, 6].flatMap(v => P[v].map(([x, y]) => { const c = new T.CircleGeometry((v === 1 ? .12 : .09) * l, 8); c.translate(x * .25 * l, y * .25 * l, .502 * l); c.applyQuaternion(new T.Quaternion().setFromUnitVectors(v3(0, 0, 1), v3(...N[v]))); return c; })));
  return [new T.RoundedBoxGeometry(l, l, l, 2, l * .14), pintas];
}

export default {
  async criar(P, ui) {
    P.fundo('#D9E2FF', '#A9BEFF'); P.chao('#EDF2FF', 5.2, { a: .4 }); P.olha({ para: [0, 2.6, 0], cabe: [8, 7.8], az: 0, el: 20, elMin: 8, elMax: 55, azMin: -35, azMax: 35, zoom: [.65, 1.3] });
    // bandeja de madeira à frente
    P.poe(em(caixa(7.6, .16, 2.7, 'verdee', { r: .06 }), 0, .08, ZT), [-1, 1].map(l => em(caixa(7.9, .42, .2, 'madeira', { r: .08 }), 0, .21, ZT + l * 1.42)), [-1, 1].map(l => em(caixa(.2, .42, 3, 'madeira', { r: .08 }), l * 3.85, .21, ZT)));
    // degrau das barras, com um dado de cada face
    P.poe(em(caixa(7.7, BASE, 1.2, 'azul', { r: .14 }), 0, BASE / 2, ZB));
    CORES.forEach((c, i) => { const d = dado({ l: .66, pintas: 'tinta' }); d.quaternion.setFromAxisAngle(v3(1, 0, 0), Math.PI / 2).multiply(viraFace(i + 1, 0)); P.poe(em(d, XB(i), BASE - .48, ZB + .72)); });
    const barras = CORES.map((c, i) => { const b = P.poe(caixa(.78, 1, .7, c, { r: .06 })); b.position.set(XB(i), BASE, ZB); return b; });
    const valores = CORES.map((c, i) => { const t = P.poe(letreiro('0%', { h: .42, fundo: 'branco', frente: true })); return t; });
    const linha = Array.from({ length: 16 }, () => P.poe(vara('tinta', .035)));
    const rl = P.rotulo('linha: {1/6} ≈ 16,7 %', v3(0, BASE + ALT + .75, ZB));
    const info = ui.info('');
    // dados a rolar e chuva
    let grandes = [], chuva = null;
    const [gc, gp] = geosDado(.3), MAX = 108;
    const nuvem = [new T.InstancedMesh(gc, P.mat('branco'), MAX), new T.InstancedMesh(gp, P.mat('tinta'), MAX)]; nuvem.forEach(m => { m.count = 0; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; P.poe(m); });
    const cont = [0, 0, 0, 0, 0, 0], visto = [0, 0, 0, 0, 0, 0], h = [0, 0, 0, 0, 0, 0]; let escala = .4, ocupado = false, vez = 0, bts = [];
    const total = l => l.reduce((a, b) => a + b, 0), face = () => 1 + Math.floor(Math.random() * 6);
    function diz() {
      const n = total(visto);
      if (!n) return info.poe('Ainda não há lançamentos. Cada face tem probabilidade {1/6}.');
      info.poe(`**${num(n)}** ${n === 1 ? 'lançamento' : 'lançamentos'}. O 6 saiu **${num(visto[5])}** ${visto[5] === 1 ? 'vez' : 'vezes'}: ${num(visto[5])}\u00a0:\u00a0${num(n)}\u00a0${Number.isInteger(visto[5] / n * 1000) ? '=' : '≈'}\u00a0**${pct(visto[5], n)}\u00a0%**.`);
    }
    function desenha() {
      const n = total(visto);
      barras.forEach((b, i) => { const a = Math.max(.02, h[i] * ALT); b.scale.y = a; b.position.y = BASE + a / 2; b.visible = h[i] > .001; valores[i].poe(`${n ? Math.round(visto[i] / n * 100) : 0}%`).position.set(XB(i), BASE + a + .3, ZB + .1); });
      const y = BASE + ALT / 6 / escala; linha.forEach((v, i) => { const x = -3.85 + i * .49; v.liga(v3(x, y, ZB + .42), v3(x + .28, y, ZB + .42)); });
    }
    function limpa() { grandes.splice(0).forEach(d => P.tira(d)); nuvem.forEach(m => { m.count = 0; }); chuva = null; }
    function zera() { vez++; ocupado = false; liga(); cont.fill(0); visto.fill(0); limpa(); diz(); }
    const liga = () => bts.forEach(b => { b.disabled = ocupado; });
    const soma = r => { visto[r - 1]++; diz(); };
    async function lanca(m) {
      if (ocupado) return; ocupado = true; liga(); const eu = ++vez, res = Array.from({ length: m }, face); res.forEach(r => cont[r - 1]++); limpa();
      if (m <= 10) {
        P.som('tic');
        await Promise.all(res.map(async (r, i) => {
          const d = dado({ l: m === 1 ? 1 : .66 }); grandes.push(d); P.poe(d); const x = m === 1 ? .3 : (i % 5 - 2) * 1.3 + (i < 5 ? -.2 : .2), z = m === 1 ? ZT : ZT + (i < 5 ? -.6 : .65); d.visible = false;
          await P.anima(i * 90, () => {}); if (eu !== vez) return; d.visible = true; await rola(P, d, r, { de: [-3.2 + (i % 3) * .3, 2.6, ZT + .2], para: [x, z], chao: PISO, ms: 1000, giro: (Math.random() - .5) * .5 }); if (eu !== vez) return; soma(r);
        }));
      } else {
        // os primeiros dados caem na bandeja; a contagem acompanha a chuva
        const q = Math.min(MAX, m), col = 18, pecas = Array.from({ length: q }, (_, i) => { const j = (i * 37) % 108; return { x: (j % col - (col - 1) / 2) * .4 + (Math.random() - .5) * .07, z: ZT + (Math.floor(j / col) - 2.5) * .41 + (Math.random() - .5) * .05, y: PISO + .15, t: i / q * .7, q: viraFace(res[i], (Math.random() - .5) * .7), eixo: v3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize() }; });
        const aux = new T.Object3D(), qa = new T.Quaternion(); let feitos = 0; chuva = pecas; nuvem.forEach(o => { o.count = q; }); P.som('agua');
        await P.anima(m === 100 ? 1700 : 2400, k => {
          if (eu !== vez) return;
          pecas.forEach((p, i) => { const u = Math.max(0, Math.min(1, (k - p.t) / .3)); aux.position.set(p.x, p.y + (1 - u * u) * 3.4, p.z); aux.quaternion.copy(qa.setFromAxisAngle(p.eixo, (1 - u) * 9)).multiply(p.q); aux.scale.setScalar(u > 0 ? 1 : .001); aux.updateMatrix(); nuvem.forEach(o => o.setMatrixAt(i, aux.matrix)); });
          nuvem.forEach(o => { o.instanceMatrix.needsUpdate = true; });
          const ate = Math.floor(Math.min(1, k / .95) * m); if (ate > feitos) { for (; feitos < ate; feitos++) visto[res[feitos] - 1]++; diz(); }
        }, 'linear');
      }
      if (eu !== vez) return; for (let i = 0; i < 6; i++) visto[i] = cont[i]; diz(); ocupado = false; liga();
    }
    const bot = ui.botoes([...[1, 10, 100, 1000].map((m, i) => ({ t: i ? num(m) : 'Lançar 1', f: () => lanca(m) })), { rot: 'Recomeçar', i: 'refazer', f: () => zera() }]); bts = bot.lista.slice(0, 4);
    P.cada(dt => { const n = total(visto), f = visto.map(v => n ? v / n : 0), mx = Math.max(...f), alvo = mx <= .34 ? .34 : mx <= .5 ? .5 : 1; const s = 1 - .0005 ** dt; escala += (alvo - escala) * s; f.forEach((v, i) => { h[i] += (Math.min(1, v / escala) - h[i]) * s; }); desenha(); });
    diz(); desenha();
    const sem = m => { for (let i = 0; i < m; i++) cont[face() - 1]++; for (let i = 0; i < 6; i++) visto[i] = cont[i]; diz(); };
    const tres = () => { zera(); cont[5] = visto[5] = 3; [-1.3, 0, 1.3].forEach((x, i) => { const d = dado({ l: .8 }); d.quaternion.copy(viraFace(6, i * .2 - .2)); grandes.push(d); P.poe(em(d, x, PISO + .4, ZT)); }); diz(); };

    return { lanca, zera, desafios: [
      { texto: 'Lança o dado **10 vezes** e olha para as barras.', prepara: zera, feito: () => !ocupado && total(cont) >= 10, resolve: () => lanca(10), depois: 'Só com 10 lançamentos, as barras costumam ficar muito diferentes umas das outras. É o acaso.' },
      { texto: 'Agora junta **várias centenas**: chega pelo menos aos 500.', prepara: () => { if (total(cont) >= 100) zera(); }, feito: () => !ocupado && total(cont) >= 500, resolve: async () => { while (total(cont) < 500) await lanca(1000); }, depois: 'Com muitos lançamentos, as barras ficam **mais parecidas** e juntam-se à linha.' },
      { texto: 'De que valor se aproxima a frequência relativa do **6**?', pergunta: true, ops: ['50 %', '{1/6}, cerca de 16,7 %', '6 %'], certa: 1, prepara: () => { if (total(cont) < 1000) sem(1000); }, depois: 'Há 6 faces igualmente prováveis: a probabilidade do 6 é {1/6}. Com muitos ensaios, a frequência relativa **aproxima-se** dela.' },
      { texto: 'Saíram **três 6 seguidos**. Qual é a probabilidade de sair 6 no lançamento seguinte?', pergunta: true, ops: ['Menor do que {1/6}', '{1/6}, a mesma', 'Maior do que {1/6}'], certa: 1, prepara: tres, depois: 'O dado **não tem memória**: cada lançamento começa do zero, com {1/6} para cada face.' },
    ] };
  },
};
