// Dividir: repartir bolachas pelos pratos, uma a cada prato, e ver as que sobram. Também dá para fazer grupos.
import { em, grupo, bolacha, prato, caixa, podio } from '../tres/pecas3.js';
import { plural } from '../nucleo/util.js';

export default {
  async criar(P, ui) {
    P.fundo('#DCE8FF', '#B9CFFF'); P.chao('branco', 5, { a: .4 }); P.olha({ para: [0, .1, .75], cabe: [7.9, 5.4], az: 0, el: 38, elMin: 18, elMax: 80, azMin: -50, azMax: 50 });
    let total = 12, nP = 3, mexe = 0, ronda = 0; const bols = [], pratos = [], cores = ['azulc', 'rosac', 'verdec', 'amareloc', 'violetac', 'turqc'], E = { usado: 0 };
    // o tabuleiro onde as bolachas esperam
    P.poe(em(caixa(6.5, .12, 2, 'madeira', { r: .06, rug: .7 }), 0, .06, 2.35));
    const naMesa = () => bols.length === total ? bols.filter(b => b.userData.p < 0).length : null, espera = i => { const f = i < 9 ? 0 : 1, n = Math.min(9, (naMesa() ?? total) - f * 9); return [((i % 9) - (n - 1) / 2) * .66, .12, 1.95 + f * .78]; };
    const sitio = k => { const c = k % 6, a = c * Math.PI / 3 + .3, z = Math.floor(k / 6); return k % 6 === 0 && k < 1 ? [0, 0] : [Math.cos(a) * .52, Math.sin(a) * .52, z]; };
    const noPrato = (p, k) => { const x = pratos[p].position, [a, b, z = 0] = k === 0 ? [0, 0] : sitio(k); return [x.x + a, .13 + (z + (k >= 6 ? 1 : 0)) * .09, x.z + b]; };
    const conta = p => bols.filter(b => b.userData.p === p).length, sobram = () => bols.filter(b => b.userData.p < 0).length, iguais = () => new Set(pratos.map((_, i) => conta(i))).size === 1;
    const info = ui.info(''), rots = [];
    const mostra = () => { rots.forEach((r, i) => r.poe(`**${conta(i)}**`)); const s = sobram(), c = conta(0); info.poe(iguais() && s < nP && c > 0 ? `**${total} ÷ ${nP} = ${c}**${s ? ` e sobr${s === 1 ? 'a' : 'am'} **${s}**` : ' e não sobra nenhuma'}.` : `No tabuleiro: **${plural(s, 'bolacha', 'bolachas')}**.${iguais() ? '' : ' Os pratos ainda não estão iguais.'}`); };
    const arruma = (ms = 350) => { for (let p = -1; p < nP; p++) bols.filter(b => b.userData.p === p).forEach((b, k) => P.vai(b, { pos: p < 0 ? espera(k) : noPrato(p, k), salto: .25 }, ms)); mostra(); };
    async function monta(t, n) {
      total = t; nP = n; ronda = 0; mexe++; bols.splice(0).forEach(b => P.tira(b)); pratos.splice(0).forEach(p => P.tira(p)); rots.splice(0).forEach(r => r.tira());
      const r = n < 4 ? .98 : .8, larg = r * 2.1, fila = Math.min(n, n > 4 ? 3 : 4); for (let i = 0; i < n; i++) { const f = Math.floor(i / fila), q = Math.min(fila, n - f * fila), p = em(prato(r, cores[i % 6]), (i % fila - (q - 1) / 2) * larg, .01, n > 4 ? -1.7 + f * 1.8 : -.5); pratos.push(P.poe(p)); P.nasce(p, 350, i * 60); rots.push(P.rotulo('**0**', p, { dy: .1, dx: 0, cls: 'forte' })); rots[i].onde = new P.T.Vector3(p.position.x + r * .72, .3, p.position.z - r * .72); }
      for (let i = 0; i < t; i++) { const b = em(bolacha(.27), ...espera(i)); b.rotation.y = i * 1.7; b.userData.p = -1; bols.push(P.poe(b)); P.nasce(b, 300, 200 + i * 25); } mostra(); liga();
    }
    let solta = null; const liga = () => { solta?.(); solta = P.arrasta(bols, { levanta: .5, fim(b, p) { let m = -1, d = 1.25; pratos.forEach((x, i) => { const e = Math.hypot(x.position.x - p.x, x.position.z - p.z); if (e < d) { d = e; m = i; } }); if (m >= 0 && m !== b.userData.p) P.som('pop'); b.userData.p = m; arruma(); } }); };
    /** Dá uma bolacha a cada prato, se chegar para todos. */
    async function volta() { const l = bols.filter(b => b.userData.p < 0); if (l.length < nP) { P.som('quase'); return false; } E.usado++; const v = mexe; for (let i = 0; i < nP; i++) { if (v !== mexe) return false; const b = l[i]; b.userData.p = i; P.som('pop'); P.vai(b, { pos: noPrato(i, conta(i) - 1), salto: 1 }, 420); await P.anima(130, () => {}); mostra(); } await P.anima(320, () => {}); if (v !== mexe) return false; arruma(300); return true; }
    ui.botoes([{ t: 'Dar uma a cada prato', i: 'mais', f: volta }, { rot: 'Recolher as bolachas', i: 'refazer', f: () => { bols.forEach(b => { b.userData.p = -1; }); arruma(); } }]);
    const r1 = ui.regua({ t: 'Bolachas', min: 6, max: 18, valor: 12, f: v => monta(v, nP) }), r2 = ui.regua({ t: 'Pratos', min: 2, max: 6, valor: 3, f: v => monta(total, v) });
    const poe = (t, n) => { r1.poe(t); r2.poe(n); return monta(t, n); }, feito = (t, n) => total === t && nP === n && iguais() && sobram() < n; await poe(12, 3); const tudo = async () => { while (await volta()); };
    return {
      desafios: [
        { texto: 'Reparte **12** bolachas por **3** pratos. Arrasta-as ou dá uma a cada prato, até acabarem.', prepara: () => poe(12, 3), feito: () => feito(12, 3), resolve: tudo, depois: 'Cada prato tem **4** e não sobra nenhuma. 12 ÷ 3 = 4, porque 3 × 4 = 12.' },
        { texto: 'Agora são **14** bolachas para **4** pratos. Todos os pratos têm de ficar iguais.', prepara: () => poe(14, 4), feito: () => feito(14, 4), resolve: tudo, depois: 'Ficam **3** em cada prato e sobram **2**. As 2 não chegam para dar mais uma a cada prato.' },
        { texto: 'Quantas bolachas estão nos pratos, sem contar as que sobraram?', pergunta: true, ops: ['14', '12', '3'], certa: 1, depois: '4 pratos com 3 bolachas são **12**. Mais as 2 que sobraram dá 14: 4 × 3 + 2 = 14.' },
        { texto: 'Escolhe tu: encontra uma divisão com **resto 1**. Muda as bolachas e os pratos.', feito: () => iguais() && conta(0) > 0 && sobram() === 1, resolve: async () => { await poe(13, 4); await tudo(); }, depois: 'Muito bem! O resto é sempre mais pequeno do que o número de pratos.' }],
      destruir() { mexe++; }, bols, pratos,
    };
  },
};
