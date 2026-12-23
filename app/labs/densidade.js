// Tanque e cubos de materiais: cada um flutua com a fração certa submersa (ρ do cubo ÷ ρ do líquido) ou vai ao fundo.
import { T } from '../tres/motor.js';
import { grupo, em, caixa, mat, vidro } from '../tres/pecas3.js';
import { jorro } from '../tres/jorro.js';
import { limita, num } from '../nucleo/util.js';
import { quadro, escreve, redondo } from './pecas-fq.js';

const MAT = [
  { id: 'cortica', n: 'cortiça', N: 'Cortiça', r: .24, m: { rug: .95, verniz: 0 }, c: '#D9A066' },
  { id: 'gelo', n: 'gelo', N: 'Gelo', r: .92, m: { rug: .08, alfa: .8, verniz: 1 }, c: '#DDF6FF' },
  { id: 'aluminio', n: 'alumínio', N: 'Alumínio', r: 2.7, m: { metal: .8, rug: .34 }, c: '#E4E9F0' },
  { id: 'ferro', n: 'ferro', N: 'Ferro', r: 7.9, m: { metal: .75, rug: .42 }, c: '#6C7380' },
  { id: 'cobre', n: 'cobre', N: 'Cobre', r: 8.9, m: { metal: .85, rug: .25 }, c: '#E8874F' },
  { id: 'chumbo', n: 'chumbo', N: 'Chumbo', r: 11.3, m: { metal: .55, rug: .6 }, c: '#7E8BB0' }];
const LIQ = { agua: { n: 'água', na: 'na água', r: 1, c: '#22A7EC', a: .44 }, azeite: { n: 'azeite', na: 'no azeite', r: .92, c: '#D9C93A', a: .46 }, mercurio: { n: 'mercúrio', na: 'no mercúrio', r: 13.6, c: '#BFC6D2', a: .9 } };
const TAM = [8, 27, 64], LADO = [.34, .47, .6], W = 3.9, D = 1.3, H = 2.05, NIVEL = 1.35, PRAT = 2.72, PX = i => (i - 2.5) * .64;
const n = v => v === 1 ? '1,0' : num(Math.round(v * 100) / 100);

export default {
  async criar(P, ui) {
    P.fundo('#BBA6FF', '#EFE9FF'); P.chao('#D5C8FF', 3).position.y -= .06;
    P.olha({ para: [0, 1.64, 0], cabe: [4.42, 4], az: 0, el: 13, elMin: 4, elMax: 45, azMin: -32, azMax: 32 });
    await document.fonts?.load?.('800 40px Grand').catch(() => {});
    // tanque de vidro
    const parede = vidro('gelo', .13), painel = (l, a, p, x, y, z) => { const m = em(caixa(l, a, p, parede, { r: .02 }), x, y, z); m.castShadow = false; m.renderOrder = 3; P.poe(m); };
    painel(W, H, .05, 0, H / 2, -D / 2); painel(W, H, .05, 0, H / 2, D / 2); painel(.05, H, D, -W / 2, H / 2, 0); painel(.05, H, D, W / 2, H / 2, 0);
    const aro = mat('#8F7BE0'); for (const [l, p, x, z] of [[W + .1, .09, 0, -D / 2], [W + .1, .09, 0, D / 2], [.09, D, -W / 2, 0], [.09, D, W / 2, 0]]) P.poe(em(caixa(l, .08, p, aro, { r: .03 }), x, H, z), em(caixa(l, .1, p, aro, { r: .03 }), x, .02, z));
    const lm = new T.MeshPhysicalMaterial({ color: '#38BDE8', transparent: true, opacity: .34, roughness: .08, clearcoat: 1, depthWrite: false }), sm = new T.MeshPhysicalMaterial({ color: '#8FDcff', transparent: true, opacity: .42, roughness: .05, clearcoat: 1, depthWrite: false }), corpo = new T.Mesh(new T.BoxGeometry(W - .1, 1, D - .1), lm), sup = new T.Mesh(new T.PlaneGeometry(W - .1, D - .1, 60, 8), sm); sup.rotation.x = -Math.PI / 2; corpo.renderOrder = 1; sup.renderOrder = 2; P.poe(corpo, sup);
    // prateleira
    P.poe(em(caixa(4.06, .12, .72, 'madeira', { r: .05 }), 0, PRAT - .06, -.25));
    const tabuleta = quadro(3.96, .3, (c, w, h) => { MAT.forEach((m, i) => { const x = (PX(i) / 3.96 + .5) * w, l = w * .155; c.fillStyle = '#fff'; redondo(c, x - l / 2, 4, l, h - 8, 16); escreve(c, m.n, x, h / 2 + 2, m.n.length > 6 ? 31 : 35, '#17324D'); }); }, { px: 240 }); tabuleta.position.set(0, PRAT - .28, .13); tabuleta.renderOrder = 6; P.poe(tabuleta);
    // cubos
    const riscos = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#D9A066'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 700; i++) { x.fillStyle = ['#A96F3E', '#EDC08A', '#8A5530'][i % 3]; x.beginPath(); x.ellipse((i * 97.3) % 256, (i * 53.7 + i * i * .13) % 256, 2 + i % 5, 1.5 + i % 3, i, 0, 7); x.fill(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
    let tam = 1, liq = 'agua', ult = null;
    const cubos = MAT.map((m, i) => {
      const material = mat(m.c, { ...m.m, unico: true }); if (m.id === 'cortica') { material.map = riscos; material.color.set('#FFFFFF'); }
      const g = grupo(), c = caixa(1, 1, 1, material, { r: .09 }); g.add(c); P.poe(g); const q = { m, i, g, c, dentro: false, y: 0, v: 0, fase: i * 1.7 }; g.userData.q = q; return q;
    });
    const gotas = jorro(P, { n: 90, r: .045, taxa: 0, material: mat('#BDEBFF', { alfa: .85, unico: true }), nasce: p => { const a = Math.random() * 6.28, r = .2 + Math.random() * .1; Object.assign(p, { x: gotas.x + Math.cos(a) * r, z: Math.sin(a) * r, y: gotas.y, vx: Math.cos(a) * .7, vz: Math.sin(a) * .5, vy: 1.2 + Math.random() * 1.4, g: -6, vida: .7, s: .5 + Math.random() }); } });
    const L = () => LIQ[liq], lado = () => LADO[tam], flutua = q => q.m.r < L().r, igual = q => q.m.r === L().r;
    let nivel = NIVEL;
    const subm = q => { const a = lado(), baixo = q.g.position.y - a / 2; return limita((nivel - baixo) / a, 0, 1); };
    const casa = q => new T.Vector3(PX(q.i), PRAT + lado() / 2, -.2), destino = q => flutua(q) ? nivel + lado() * (.5 - q.m.r / L().r) : igual(q) ? .08 + (nivel - .08) / 2 : .08 + lado() / 2;
    const info = ui.info(''); info.firstChild.style.whiteSpace = 'pre-line';
    const diz = () => {
      const l = L(); if (!ult) return info.poe(`Arrasta (ou toca) um cubo para o tanque ${liq === 'agua' ? 'com água' : liq === 'azeite' ? 'com azeite' : 'com mercúrio (tóxico: aqui só no ecrã)'}.\nρ do líquido = **${n(l.r)} g/cm³**`);
      const V = TAM[tam], m = Math.round(ult.m.r * V * 10) / 10;
      info.poe(`**${ult.m.N}**, ${V} cm³: ρ = ${n(m)} g : ${V} cm³ = **${n(ult.m.r)} g/cm³**\n${igual(ult) ? `Igual ao do ${l.n} (${n(l.r)}): fica a meio, sem subir nem descer.` : flutua(ult) ? `Flutua ${l.na} (${n(l.r)}): ${Math.round(ult.m.r / l.r * 100)} % submerso.` : `Vai ao fundo: é mais que ${n(l.r)} (${l.n}).`}`);
    };
    const poeTam = () => { for (const q of cubos) { q.c.scale.setScalar(lado()); if (!q.dentro && !q.mao) q.g.position.copy(casa(q)); q.v = 0; } };
    const mete = q => { if (q.dentro) return; q.dentro = true; q.molhou = false; q.v = 0; q.g.position.x = PX(q.i); q.g.position.z = 0; q.g.position.y = Math.max(H + .35, Math.min(q.g.position.y, PRAT)); ult = q; diz(); };
    const tira = q => { q.dentro = false; if (ult === q) ult = null; P.vai(q.g, { pos: casa(q), rot: [0, 0, 0], salto: .5 }, 450); diz(); };
    const esvazia = () => { for (const q of cubos) { q.dentro = false; q.g._vai?.(); q.g.position.copy(casa(q)); q.g.rotation.set(0, 0, 0); } ult = null; diz(); };
    const tamanho = ui.escolha({ ops: [[0, '8 cm³'], [1, '27 cm³'], [2, '64 cm³']], valor: 1, f: v => { tam = v; poeTam(); diz(); } });
    const liquidoE = ui.escolha({ ops: [['agua', 'Água'], ['azeite', 'Azeite'], ['mercurio', 'Mercúrio']], valor: 'agua', f: v => poeLiq(v) });
    function poeLiq(v) { liq = v; liquidoE.poe(v); const l = L(); lm.color.set(l.c); lm.opacity = l.a; lm.metalness = v === 'mercurio' ? .75 : 0; lm.roughness = v === 'mercurio' ? .18 : .08; sm.color.set(l.c).offsetHSL(0, 0, .1); sm.opacity = Math.min(.95, l.a + .08); sm.metalness = lm.metalness; gotas.mesh.material.color.set(l.c).offsetHSL(0, 0, .18); diz(); }
    P.arrasta(cubos.map(q => q.g), {
      plano: 'frente', ini: g => { const q = g.userData.q; q.mao = true; q.era = q.dentro; q.dentro = false; },
      move: (g, w) => { g.position.set(limita(w.x, -W / 2 + .35, W / 2 - .35), limita(w.y, .3, 3.5), g.userData.q.era ? 0 : .35); g.rotation.set(0, 0, 0); },
      fim: (g, p, parado) => { const q = g.userData.q; q.mao = false; if (parado) { q.era ? tira(q) : mete(q); } else if (g.position.y < H + .35) { g.position.y = Math.max(g.position.y, .08 + lado() / 2); q.dentro = false; const y = g.position.y; mete(q); g.position.y = y; q.molhou = y < nivel; } else tira(q); },
    });
    const base = sup.geometry.attributes.position.array.slice(); let ondas = 0;
    const fisica = (dt, t) => {
      let vol = 0; for (const q of cubos) if (q.dentro) vol += lado() ** 3 * subm(q); nivel += (NIVEL + vol / ((W - .1) * (D - .1)) - nivel) * (1 - .02 ** dt);
      for (let k = Math.ceil(dt / .016), h = dt / k; k > 0; k--) for (const q of cubos) {
        if (!q.dentro) continue; const p = q.g.position, s = subm(q), rl = L().r, a = lado();
        // peso para baixo, impulsão para cima (conforme a parte submersa) e atrito do líquido
        const acel = -9 * (1 - s * rl / q.m.r); q.v += limita(acel, -9, 14) * h; if (s > 0) q.v *= (liq === 'mercurio' ? .004 : .03) ** (h * (.35 + s)); p.y += q.v * h;
        if ((flutua(q) || igual(q)) && s > 0 && (s < 1 || q.v > -.12) && Math.abs(q.v) < .6) { p.y += (destino(q) - p.y) * Math.min(1, h * 3); q.v *= .05 ** h; }
        if (!q.molhou && s > 0) { q.molhou = true; gotas.x = p.x; gotas.y = nivel; gotas.emite(liq === 'mercurio' ? 8 : 18); ondas = 1; P.som('pop'); }
        if (p.y < .08 + a / 2) { if (q.v < -.6) P.som('bate'); p.y = .08 + a / 2; q.v = 0; }
        q.g.rotation.z = flutua(q) && s > 0 ? Math.sin(t * 1.6 + q.fase) * .025 : 0;
      }
      ondas *= .25 ** dt; const h = nivel - .08; corpo.scale.y = h; corpo.position.y = .08 + h / 2; sup.position.y = nivel + .002; const A = sup.geometry.attributes.position;
      for (let i = 0; i < A.count; i++) A.setZ(i, Math.sin(base[i * 3] * 5 - t * 4) * (.008 + .05 * ondas) * Math.cos(base[i * 3 + 1] * 3 + t)); A.needsUpdate = true;
    };
    P.cada(fisica); poeTam(); poeLiq('agua');
    const poeT = v => { tam = v; tamanho.poe(v); poeTam(); diz(); };
    const reinicia = () => { esvazia(); poeT(1); poeLiq('agua'); };
    const assente = q => q.dentro && !q.mao && q.molhou && Math.abs(q.v) < .25;
    const corre = () => P.anima(1800, () => {});
    return { mete: i => mete(cubos[i]), poeT, poeLiq, fisica, cubos, desafios: [
      { texto: 'Põe na água um cubo que **flutue** e outro que **vá ao fundo**.', prepara: reinicia, feito: () => liq === 'agua' && cubos.some(q => assente(q) && flutua(q)) && cubos.some(q => assente(q) && !flutua(q)), resolve: async () => { mete(cubos[0]); mete(cubos[3]); await corre(); }, depois: 'Flutua quem tem **ρ menor que 1,0 g/cm³**, a da água: cortiça (0,24) e gelo (0,92). Os metais são mais densos e vão ao fundo.' },
      { texto: 'O cubo de **gelo** de 8 cm³ flutua. E o de 64 cm³? Experimenta.', pergunta: true, ops: ['Vai ao fundo, pesa mais', 'Flutua igual: 92 % submerso', 'Flutua com mais de fora, é maior'], certa: 1, prepara: () => { reinicia(); poeT(0); mete(cubos[1]); }, depois: 'O grande tem 8 vezes mais massa e 8 vezes mais volume: **ρ não muda**, é uma característica do material.' },
      { texto: 'Consegues pôr o cubo de **ferro** a flutuar?', prepara: reinicia, feito: () => liq === 'mercurio' && assente(cubos[3]), resolve: async () => { poeLiq('mercurio'); mete(cubos[3]); await corre(); }, depois: 'No **mercúrio** (13,6 g/cm³) o ferro (7,9) flutua. O que conta é comparar o ρ do cubo com o ρ do líquido.' },
      { texto: 'Um cubo misterioso de 27 cm³ tem 73 g. De que material é?', pergunta: true, ops: ['Gelo', 'Alumínio', 'Ferro'], certa: 1, prepara: reinicia, depois: 'ρ = 73 : 27 = **2,7 g/cm³**, o valor do **alumínio**. A massa volúmica serve para identificar materiais.' }] };
  },
};
