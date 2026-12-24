// Física ou química? Cinco experiências numa bancada e uma lupa que mostra as peças de cada substância: ou são as mesmas, ou ligam-se de outra maneira.
import { T } from '../tres/motor.js';
import { grupo, em, caixa, esfera, cilindro, toro, torno, tubo, capsula, mat, vidro } from '../tres/pecas3.js';
import { passo01 } from '../tres/terreno.js';
import { gobele, liquido } from './pecas-fq.js';
import { lupa, cortaNaLupa } from './pecas-lupa.js';
import { limita } from '../nucleo/util.js';

const mist = T.MathUtils.lerp, PI2 = Math.PI * 2, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), sorteio = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
// ——— as peças da lupa: bolas (raio, cor) e a forma de cada substância ———
const BOLA = { O: [.085, '#F04848'], H: [.056, '#FFFFFF'], C: [.088, '#39404E'], S: [.108, '#9B6BF2'] };
const anel = (x, r, n, gira = 0) => Array.from({ length: n }, (_, i) => [i ? 'C' : 'O', x + Math.cos(gira + i * PI2 / n) * r, Math.sin(gira + i * PI2 / n) * r, .62]);
const PECA = {
  agua: [['O', 0, 0], ['H', -.083, -.062], ['H', .083, -.062]], oxigenio: [['O', -.066, 0], ['O', .066, 0]], hidrogenio: [['H', -.043, 0], ['H', .043, 0]], carbono: [['C', 0, 0]], co2: [['O', -.135, 0], ['C', 0, 0], ['O', .135, 0]],
  acucar: [...anel(-.13, .095, 6, .6), ...anel(.12, .082, 5, 2.4), ['O', 0, -.07, .62]],
  acido: [['C', -.14, 0], ['H', -.14, .12], ['H', -.25, -.03], ['H', -.14, -.12], ['C', 0, 0], ['O', .05, .13], ['O', .1, -.09], ['H', .2, -.11]],
  sal: [['C', -.14, 0], ['H', -.14, .12], ['H', -.25, -.03], ['H', -.14, -.12], ['C', 0, 0], ['O', .05, .13], ['O', .1, -.09], ['S', .24, .05]],
  bicarbonato: [['C', 0, 0], ['O', 0, .14], ['O', -.13, -.07], ['O', .13, -.07], ['H', -.23, -.05], ['S', .28, .03]],
};
const EXP = {
  gelo: { n: 'Gelo', d: ['Gelo: água no estado **sólido**.', 'O gelo recebe calor e funde.', 'Agora é água **líquida**. Espreita a lupa.'], fim: '**Física**: é água antes e depois. Só mudou de estado.', subst: ['água', 'água'], fundo: ['#8CC7E6', '#4FAEE0'] },
  acucar: { n: 'Açúcar', d: ['Cubos de açúcar em água.', 'O açúcar espalha-se pela água.', 'O açúcar já não se vê. Procura-o na lupa.'], fim: '**Física**: a água e o açúcar continuam lá, misturados.', subst: ['água + açúcar', 'água + açúcar'], fundo: ['#4FAEE0', '#4FAEE0'] },
  vinagre: { n: 'Vinagre', d: ['Vinagre em baixo, bicarbonato no balão.', 'Liberta-se um gás e o balão enche.', 'Balão cheio de gás. Há peças novas?'], fim: '**Química**: nasceram dióxido de carbono, água e um sal.', subst: ['vinagre + bicarbonato', 'três substâncias novas'], fundo: ['#E0C98A', '#8FC6E4'], co2: 1 },
  carvao: { n: 'Carvão', d: ['Carvão (carbono) num frasco com oxigénio.', 'O carvão arde: dá luz e calor.', 'Quase não há carvão. E o gás, é o mesmo?'], fim: '**Química**: carbono + oxigénio → dióxido de carbono.', subst: ['carbono + oxigénio', 'dióxido de carbono'], fundo: ['#A9B9D6', '#8FA3C6'], co2: 1 },
  agua: { n: 'Água', d: ['Água ligada a uma pilha.', 'Passa corrente e formam-se bolhas.', 'Dois gases: um é o dobro do outro.'], fim: '**Química**: água → hidrogénio + oxigénio.', subst: ['água', 'hidrogénio + oxigénio'], fundo: ['#4FAEE0', '#8FA3C6'] },
};

export default {
  async criar(P, ui) {
    P.fundo('#C3CEFF', '#F3F4FF'); P.chao('#D4DAFA', 3).position.y -= .01; const al = sorteio(23), M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), X = new T.Vector3(), Z = V(0, 0, 1), metal = mat('#AEB8C9', { metal: .8, rug: .3 });
    /** Bolinhas que se repetem: f(i, t) dá [x, y, z, tamanho] ou nada. */
    const bolinhas = (n, r, c, pai, f, geo) => { const m = new T.InstancedMesh(geo || new T.IcosahedronGeometry(r, 1), typeof c === 'string' ? mat(c, { alfa: .8, unico: true }) : c, n); m.frustumCulled = false; m.renderOrder = 2; pai.add(m); return t => { for (let i = 0; i < n; i++) { const p = f(i, t); m.setMatrixAt(i, p ? M.compose(X.set(p[0], p[1], p[2]), Q.identity(), S.setScalar(p[3])) : M.makeScale(0, 0, 0)); } m.instanceMatrix.needsUpdate = true; }; };
    const A = Array.from({ length: 90 }, () => [al(), al(), al(), al()]), sobe = (i, t, v = .8) => (A[i][3] + t * v * (.7 + A[i][2] * .6)) % 1, activo = k => k > .001 && k < .995;
    // ——— as cinco experiências ———
    const G = {};
    { // gelo numa placa quente
      const b = em(gobele(.82, 1.3), 0, .32, 0), quente = new T.MeshStandardMaterial({ color: '#4B5164', emissive: '#FF4A12', emissiveIntensity: 0, roughness: .5 }), mg = new T.MeshPhysicalMaterial({ color: '#E3F6FF', roughness: .12, transparent: true, opacity: .8, clearcoat: 1 });
      const cb = [[-.3, .24, .18, 0], [.3, .24, .06, .12], [-.02, .24, -.38, .2], [.02, .66, .04, .05]].map(([x, y, z, u], i) => { const m = new T.Mesh(new T.RoundedBoxGeometry(.44, .44, .44, 3, .07), mg); m.position.set(x, y, z); m.rotation.y = i * .7; m.d = { y, u }; m.castShadow = true; b.add(m); return m; });
      G.gelo = { g: grupo(em(caixa(2.15, .24, 1.75, '#7D88A3', { r: .09 }), 0, .13, 0), em(new T.Mesh(new T.CylinderGeometry(.86, .86, .06, 48), quente), 0, .27, 0), em(esfera(.07, 'coral'), .82, .14, .88), b), poe(k) { b.enche(.02 + .4 * k).pinta('#6FC3EE', .7); quente.emissiveIntensity = passo01(0, .06, k) * (1 - passo01(.96, 1, k)); cb.forEach(m => { const s = 1 - passo01(m.d.u, m.d.u + .78, k); m.visible = s > .02; m.scale.setScalar(Math.max(.02, s)); m.position.y = Math.max(m.d.y * mist(1, .5, k) * Math.max(s, .4), b.topo() - .1 * s); }); } };
    }
    { // açúcar em água, com colher
      const b = gobele(.86, 1.5).enche(.66).pinta('#8FD4F5', .6), ms = mat('#FFFFFF', { rug: .8, verniz: 0 }), cb = [[-.24, .24, .16, 0], [.2, .24, -.12, .08], [-.02, .58, .02, .03]].map(([x, y, z, u], i) => { const m = em(caixa(.34, .34, .34, ms, { r: .03 }), x, y, z, { rot: [0, i * 35, 0] }); m.u = u; m.y0 = y; m.castShadow = true; b.add(m); return m; });
      let kk = 0; const gr = bolinhas(90, 0, ms, b, (i, t) => { const [a, r, h, d] = A[i], v = passo01(d * .45, .25 + d * .45, kk), s = v * (1 - passo01(.5 + d * .35, .68 + d * .32, kk)); if (s < .02) return; const an = a * PI2 + t * (1.1 + r), rr = mist(.2, .16 + .6 * r, v); return [Math.cos(an) * rr, .14 + h * .8 * v, Math.sin(an) * rr, s]; }, new T.BoxGeometry(.05, .05, .05));
      const colher = grupo(em(capsula(.032, 1.7, metal), 0, 1.02, 0), em(esfera(.13, metal, { esc: [1, 1.35, .4] }), 0, .1, 0)); colher.rotation.z = -.3; const roda = grupo(em(colher, -.12, .14, 0)); b.add(roda);
      G.acucar = { g: b, poe(k) { kk = k; cb.forEach(m => { const s = 1 - passo01(m.u, m.u + .62, k); m.visible = s > .02; m.scale.setScalar(Math.max(.02, s)); m.position.y = Math.max(.07 + .17 * s, m.y0 * mist(1, .45, passo01(0, .5, k))); }); }, cada(dt, t) { gr(t); if (activo(kk)) roda.rotation.y -= dt * 3; } };
    }
    { // vinagre, bicarbonato e balão
      const v = vidro('gelo', .2), fr = torno([[0, 0], [.8, 0], [.85, .06], [.82, .16], [.27, 1.08], [.25, 1.4], [.3, 1.44]], v, { suave: false, n: 56 }); fr.renderOrder = 3; const lq = torno([[0, .03], [.79, .03], [.81, .1], [.79, .18], [.6, .52], [0, .52]], liquido('#F2DFA6', .78), { suave: false, n: 56 }), bal = new T.Mesh(new T.SphereGeometry(1, 40, 28), new T.MeshPhysicalMaterial({ color: '#FF5D7A', roughness: .28, clearcoat: 1, transparent: true, opacity: .93 })), gola = cilindro(.27, .16, '#E8425F', { r2: .22 }), pivo = em(grupo(gola, bal), 0, 1.38, 0), espuma = em(new T.Mesh(new T.CylinderGeometry(.58, .6, .1, 40), mat('#FFF8E6', { rug: .9 })), 0, .55, 0); let kk = 0;
      const g = grupo(lq, fr, pivo, espuma, em(toro(.28, .025, mat('branco', { alfa: .8 })), 0, 1.42, 0, { rot: [90, 0, 0] })), po = bolinhas(60, 0, mat('#FFFFFF', { rug: .9, verniz: 0 }), g, i => { const [a, r, , d] = A[i], q = passo01(.1 + d * .16, .24 + d * .16, kk); if (q <= 0 || q >= 1) return; return [Math.cos(a * PI2) * r * .16, mist(1.5, .5, q * q), Math.sin(a * PI2) * r * .16, 1]; }, new T.BoxGeometry(.045, .045, .045)), bo = bolinhas(60, .045, '#FFFFFF', g, (i, t) => { if (kk < .24 || kk > .97 || i / 60 > passo01(.2, .4, kk) * (1 - passo01(.75, 1, kk)) + .06) return; const [a, r] = A[i], y = sobe(i, t, 1.1); return [Math.cos(a * PI2) * r * .62, .08 + y * .46, Math.sin(a * PI2) * r * .62, .6 + r * .7]; });
      G.vinagre = { g, poe(k) { kk = k; const ch = passo01(.24, .95, k), r = mist(.22, .56, ch ** .6); pivo.rotation.z = mist(-2.3, 0, passo01(0, .13, k)); bal.scale.set(r, r * 1.12, r); bal.position.y = .12 + r * 1.02; const e = passo01(.24, .34, k) * (1 - passo01(.8, 1, k)); espuma.visible = e > .02; espuma.scale.y = Math.max(.02, e * 1.6); espuma.position.y = .52 + e * .08; }, cada(dt, t) { po(t); bo(t); } };
    }
    { // carvão a arder em oxigénio
      const b = gobele(.84, 1.62, { marcas: 0 }).enche(0), mc = new T.MeshStandardMaterial({ color: '#2B2E38', roughness: .95, emissive: '#FF5A10', emissiveIntensity: 0, flatShading: true }), br = em(new T.Mesh(new T.IcosahedronGeometry(.34, 1), mc), 0, .72, 0), luz = em(new T.PointLight('#FF8A2A', 0, 4, 1.4), 0, .95, .3), pos = br.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { const h = 1 + .22 * Math.sin(pos.getX(i) * 19 + pos.getY(i) * 13 + pos.getZ(i) * 17); pos.setXYZ(i, pos.getX(i) * h, pos.getY(i) * h, pos.getZ(i) * h); } br.geometry.computeVertexNormals(); br.castShadow = true; let kk = 0;
      b.add(em(cilindro(.92, .07, '#8C97B2', { bis: .02 }), 0, 1.62, 0), em(cilindro(.13, .12, '#5D6780', { bis: .02 }), 0, 1.69, 0), tubo([[0, 1.72, 0], [.02, 1.2, 0], [.36, 1, 0], [.4, .62, 0], [.16, .47, 0]], .022, metal), em(torno([[0, 0], [.2, .01], [.3, .1], [.27, .1], [.18, .04], [0, .04]], metal), 0, .44, 0), br, luz);
      const fa = bolinhas(46, .024, new T.MeshBasicMaterial({ color: '#FFC45A' }), b, (i, t) => { if (i / 46 > passo01(.02, .12, kk) * (1 - passo01(.88, 1, kk))) return; const [a, r, v] = A[i], y = sobe(i, t, .9), R = .1 + y * (.22 + r * .38); return [Math.cos(a * PI2 + y) * R, .82 + y * (.45 + v * .3), Math.sin(a * PI2 + y) * R, 1.3 * (1 - y)]; });
      G.carvao = { g: b, poe(k) { kk = k; const f = passo01(.01, .12, k) * (1 - passo01(.88, 1, k)); mc.emissiveIntensity = f * 1.5; luz.intensity = f * 2.6; const s = mist(1, .3, passo01(.1, .96, k)); br.scale.setScalar(s); br.position.y = .5 + .24 * s; }, cada(dt, t) { fa(t); if (activo(kk)) mc.emissiveIntensity *= 1 + .06 * Math.sin(t * 17); } };
    }
    { // eletrólise: dois tubos virados e uma pilha
      const b = em(gobele(1, .92, { marcas: 0 }), -.05, 0, 0).enche(.86).pinta('#6FC3EE', .55), H = 1.36, tubos = [[-.44, 1], [.4, .5]].map(([x, f]) => { const t = em(torno([[.21, 0], [.21, H - .16], [.17, H - .05], [.08, H], [0, H]], vidro('gelo', .26), { suave: false }), x, .3, 0), ag = cilindro(.185, 1, liquido('#6FC3EE', .85), { bis: .004 }), el = em(cilindro(.05, .3, '#4B5164'), x, .08, 0); t.renderOrder = 3; ag.position.set(x, .32, 0); ag.renderOrder = 1; b.add(t, ag, el); return { x, f, ag }; }); let kk = 0;
      const pilha = em(grupo(caixa(.86, .42, .4, '#39404E', { r: .06 }), em(caixa(.3, .425, .405, '#FF9F1C', { r: .06 }), .285, 0, 0), em(cilindro(.07, .1, metal), -.26, .2, 0), em(cilindro(.07, .1, metal), .26, .2, 0)), -.05, .22, 1.34), fios = [tubo([[-.31, .5, 1.34], [-.62, .7, 1.2], [-.95, .4, .9], [-.72, .06, .62], [-.49, .08, .1]], .028, '#3D7BFF'), tubo([[.21, .5, 1.34], [.55, .72, 1.2], [.9, .4, .9], [.66, .06, .62], [.35, .08, .1]], .028, '#FF5D5D')];
      const bo = bolinhas(56, .028, '#FFFFFF', b, (i, t) => { if (!activo(kk)) return; const q = tubos[i % 3 ? 0 : 1], [a, r] = A[i], y = sobe(i, t, .75); return [q.x + Math.cos(a * PI2) * r * .13, .36 + y * Math.max(.05, q.ag.scale.y - .06), Math.sin(a * PI2) * r * .13, .7 + r * .7]; });
      G.agua = { g: grupo(b, pilha, fios), poe(k) { kk = k; tubos.forEach(q => { q.ag.scale.y = H - .08 - .98 * k * q.f; }); }, cada(dt, t) { bo(t); } };
    }
    Object.values(G).forEach(e => { e.g.position.x -= .52; e.g.visible = false; P.poe(e.g); });
    // ——— água de cal ———
    const cal = liquido('#CDEBF5', .5), tuboCal = em(grupo(em(caixa(.62, .16, .5, '#B98A5E', { r: .05 }), 0, .08, 0), em(cilindro(.17, .5, cal, { bis: .05 }), 0, .14, 0), Object.assign(torno([[0, .1], [.12, .11], [.19, .18], [.19, .92], [.22, .94]], vidro('gelo', .26), { suave: false }), { renderOrder: 3 })), 1.12, 0, .88); P.poe(tuboCal); let testa = -1, turvo = 0;
    const bc = bolinhas(12, .03, '#FFFFFF', tuboCal, (i, t) => testa >= 0 && testa < 1 ? [(A[i][0] - .5) * .16, .18 + sobe(i, t, 1.3) * .42, (A[i][1] - .5) * .16, 1] : null), mang = P.poe(tubo([[-.4, 1.9, 0], [.3, 2.02, .3], [.95, 1.75, .75], [1.12, 1.2, .88], [1.12, .3, .88]], .035, '#F2C14E')); mang.visible = false;
    // ——— a lupa ———
    const L = lupa(P), bolas = new T.InstancedMesh(new T.IcosahedronGeometry(1, 2), cortaNaLupa(new T.MeshStandardMaterial({ roughness: .35 })), 130); bolas.frustumCulled = false; L.dentro.add(bolas);
    const girassol = (n, R = .84, y0 = -1, y1 = 1) => { const l = []; for (let m = n; l.length < n; m++) { l.length = 0; for (let i = 0; i < m; i++) { const r = R * Math.sqrt((i + .5) / m), a = i * 2.39996 + .4, y = Math.sin(a) * r; if (y >= y0 && y <= y1) l.push([Math.cos(a) * r, y]); } } return l.slice(0, n); }, colmeia = (n, d, y0 = 0) => { const l = []; for (let j = -5; j < 6; j++) for (let i = -5; i < 6; i++) l.push([(i + (j & 1) / 2) * d, y0 + j * d * .87]); return l.sort((a, b) => Math.hypot(a[0], a[1] - y0) - Math.hypot(b[0], b[1] - y0) || a[1] - b[1] || a[0] - b[0]).slice(0, n); };
    /** Peça num sítio; m: quanto se mexe (sólido .01, líquido .04, gás .1). */
    const pecas = (tipo, l, m, certo) => l.map(([x, y]) => ({ tipo, x, y, m, a: certo ? 0 : al() * PI2, f: al() * PI2, g: al() * PI2, v: m > .07 ? .8 + al() * .7 : 1.6 + al(), gira: m > .07 ? (al() - .5) * 1.6 : 0 }));
    /** Liga cada bola de antes à sua bola de depois. n: quantas peças de cada lado fazem uma reação. */
    const receita = (antes, depois, na, nd) => { const l = [], R = antes[0].length / na[0]; for (let u = 0; u < R; u++) { const de = antes.flatMap((g, i) => g.slice(u * na[i], (u + 1) * na[i])), para = depois.flatMap((g, i) => g.slice(u * nd[i], (u + 1) * nd[i])), livre = para.flatMap(p => PECA[p.tipo].map(b => [p, b])), u0 = .1 + .68 * (R > 1 ? u / (R - 1) : 0); de.forEach(p => PECA[p.tipo].forEach(b => { const i = livre.findIndex(x => x[1][0] === b[0]), [p2, b2] = livre.splice(i, 1)[0]; l.push({ p, b, p2, b2, u0, z: (al() - .5) * .1 }); })); } return l; };
    const REC = {
      gelo: () => receita([pecas('agua', colmeia(29, .315), .008, true)], [pecas('agua', girassol(29, .9), .035)], [1], [1]),
      acucar: () => { const s = pecas('acucar', [[-.4, -.42], [.08, -.42], [-.16, -.66], [.32, -.66], [-.16, -.18]], .006, true), a = pecas('agua', girassol(17, .86, -.02), .035); return [...receita([s], [pecas('acucar', [[-.52, .32], [.46, .4], [-.2, -.6], [.5, -.42], [-.02, .02]], .03)], [1], [1]), ...receita([a], [pecas('agua', [[-.1, .72], [.16, .6], [-.3, .62], [-.72, .02], [-.42, -.02], [.36, .06], [.7, .1], [.24, -.24], [-.5, -.28], [-.74, -.3], [.16, -.76], [.06, -.42], [-.52, -.62], [.62, -.72], [.76, .5], [.06, .3], [-.78, .42]], .035)], [1], [1])]; },
      vinagre: () => receita([pecas('acido', girassol(5, .8, -.05), .03), pecas('bicarbonato', girassol(5, .8, -1, .05), .02)], [pecas('sal', girassol(5, .8, -1, -.1), .03), pecas('agua', [[-.05, -.05], [.5, -.02], [-.55, 0], [.25, -.45], [-.3, -.75]], .04), pecas('co2', girassol(5, .82, .2), .09)], [1, 1], [1, 1, 1]),
      carvao: () => receita([pecas('carbono', colmeia(8, .19, -.5), .004, true), pecas('oxigenio', girassol(8, .84, -.12), .09)], [pecas('co2', girassol(8, .8), .09)], [1, 1], [1]),
      agua: () => receita([pecas('agua', girassol(14, .82), .035)], [pecas('hidrogenio', girassol(21, .84).filter((_, i) => i % 3), .1), pecas('oxigenio', girassol(21, .84).filter((_, i) => !(i % 3)), .09)], [2], [2, 1]),
    };
    let at = [], cA = new T.Color(), cB = new T.Color();
    const armaLupa = () => { at = REC[exp](); bolas.count = at.length; at.forEach((a, i) => bolas.setColorAt(i, cA.set(BOLA[a.b[0]][1]))); bolas.instanceColor.needsUpdate = true; cA.set(EXP[exp].fundo[0]); cB.set(EXP[exp].fundo[1]); };
    const lugar = (p, b, t, o) => { const a = p.a + p.gira * t + p.m * 7 * Math.sin(t * p.v * .8 + p.f) * (p.gira ? 0 : 1), c = Math.cos(a), s = Math.sin(a); o.set(p.x + p.m * Math.sin(t * p.v + p.f) + b[1] * c - b[2] * s, p.y + p.m * Math.cos(t * p.v * 1.17 + p.g) + b[1] * s + b[2] * c, 0); return o; }, X2 = V();
    const pintaLupa = t => { at.forEach((a, i) => { const u = passo01(a.u0, a.u0 + .2, k); lugar(a.p, a.b, t, X).lerp(lugar(a.p2, a.b2, t, X2), u); X.z = a.z + Math.sin(u * Math.PI) * .12; bolas.setMatrixAt(i, M.compose(X, Q.identity(), S.setScalar(BOLA[a.b[0]][0] * (a.b[3] || 1)))); }); bolas.instanceMatrix.needsUpdate = true; L.fundo.copy(cA).lerp(cB, passo01(.1, .9, k)); };
    // ——— comandos ———
    let exp = 'gelo', k = 0, anda = false, revela = false; const nomeL = P.rotulo('', L, { raio: .1 }); P.rotulo('água de cal', V(1.12, -.02, 1.1), { raio: .02 });
    const info = ui.info(''), diz = () => { nomeL.poe(k < .995 ? k < .02 ? EXP[exp].subst[0] : '…' : revela ? EXP[exp].subst[1] : '?'); info.poe(testa >= 1 ? turvo > .5 ? 'A água de cal ficou **turva**: há dióxido de carbono.' : 'A água de cal continua transparente: não há dióxido de carbono.' : k > .995 ? revela ? EXP[exp].fim : EXP[exp].d[2] : EXP[exp].d[k < .02 ? 0 : 1]); };
    const ops = ui.escolha({ ops: Object.entries(EXP).map(([id, e]) => [id, e.n]), valor: exp, f: id => muda(id) }), regua = ui.regua({ t: 'Experiência', min: 0, max: 1, passo: .01, valor: 0, f: v => { para(); poe(v); }, fmt: v => v < .02 ? 'antes' : v > .995 ? 'depois' : 'a meio' });
    const [bAnda] = ui.botoes([{ t: 'Começar', i: 'play', f: () => { if (anda) return para(); if (k > .995) poe(0); anda = true; bAnda.classList.add('on'); } }, { t: 'Água de cal', i: 'gota', f: () => experimenta() }]).lista;
    const para = () => { anda = false; bAnda.classList.remove('on'); }, limpa = () => { testa = -1; turvo = 0; mang.visible = false; cal.color.set('#CDEBF5'); cal.opacity = .5; };
    const poe = v => { if (v < .995 && testa >= 0) limpa(); k = limita(v, 0, 1); G[exp].poe(k); regua.poe(k); diz(); }, muda = id => { para(); limpa(); exp = id; ops.poe(id); Object.entries(G).forEach(([i, e]) => { e.g.visible = i === id; }); armaLupa(); poe(0); };
    const experimenta = () => { if (k < .995) { P.som('quase'); return info.poe('Primeiro leva a experiência até ao fim.'); } limpa(); testa = 0; mang.visible = true; };
    P.cada((dt, t) => {
      if (anda) { const n = k + dt / 6; if (n >= 1) para(); poe(n); }
      if (testa >= 0 && testa < 1) { testa = Math.min(1, testa + dt / 1.8); if (EXP[exp].co2) { turvo = testa; cal.color.set('#CDEBF5').lerp(cB.clone().set('#FFFFFF'), turvo); cal.opacity = mist(.5, .97, turvo); } if (testa >= 1) diz(); }
      bc(t); G[exp].cada?.(dt, t); pintaLupa(t); nomeL.raio = L.scale.x * 1.1;
    });
    P.olha({ para: [.05, 1.12, .1], cabe: [3.55, 3.5], az: 0, el: 13, elMin: 4, elMax: 42, azMin: -35, azMax: 35, zoom: [.6, 1.3] }); muda('gelo');
    const comeca = id => () => { revela = false; muda(id); }, solto = () => { revela = true; if (k < .995) { anda = true; bAnda.classList.add('on'); } diz(); };
    return {
      muda, poe, experimenta, desafios: [
        { texto: 'Derrete o gelo. O que acontece às peças que a lupa mostra?', pergunta: true, ops: ['Passam a ser outras', 'Só ficam mais soltas', 'Desaparecem'], certa: 1, prepara: comeca('gelo'), aofim: solto, depois: 'É uma transformação **física**: antes e depois há só água. Mudou o estado, não a substância.' },
        { texto: 'Faz as **cinco** experiências. Em quantas nascem peças novas?', pergunta: true, ops: ['Duas', 'Três', 'Quatro'], certa: 1, prepara: comeca('acucar'), aofim: solto, depois: 'No **vinagre**, no **carvão** e na **água** com corrente elétrica: nascem substâncias novas, são transformações **químicas**. As outras duas são físicas.' },
        { texto: 'Enche o balão e testa o gás com **água de cal**.', prepara: comeca('vinagre'), feito: () => exp === 'vinagre' && turvo >= 1, resolve: () => { muda('vinagre'); poe(1); experimenta(); testa = turvo = 1; cal.color.set('#FFFFFF'); cal.opacity = .97; diz(); }, aofim: solto, depois: 'A água de cal ficou **turva**: o gás é **dióxido de carbono**, uma substância que não estava lá no início.' },
        { texto: 'Queima o carvão. Quais são os **reagentes**?', pergunta: true, ops: ['Só carbono', 'Dióxido de carbono', 'Carbono e oxigénio'], certa: 2, prepara: comeca('carvao'), aofim: solto, depois: 'Carbono + oxigénio → **dióxido de carbono**. Os reagentes gastam-se e dão origem ao produto.' },
        { texto: 'Passa corrente elétrica pela água. Porque é que isto é químico e ferver não?', pergunta: true, ops: ['Há bolhas', 'Gasta-se água', 'Nascem substâncias novas'], certa: 2, prepara: comeca('agua'), aofim: solto, depois: 'Aqui formam-se **hidrogénio** e **oxigénio**. Quando a água ferve, as bolhas são vapor de água: a mesma substância.' }],
    };
  },
};
