// O Universo e as distâncias: seis escalas encaixadas, da Lua às galáxias, com a luz a servir de régua.
import { T } from '../tres/motor.js';
import { grupo } from '../tres/pecas3.js';
import { passo01 } from '../tres/terreno.js';
import { halo, estrelas } from './pecas-ceu.js';
import { pele, largaPeles } from './pecas-planetas.js';
import { num, limita } from '../nucleo/util.js';

const B = 26, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), sorteio = (s = 9) => () => (s = (s * 16807) % 2147483647) / 2147483647, PI2 = Math.PI * 2;
let _p = null; const bolinha = () => { if (_p) return _p; const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(.35, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); _p = new T.CanvasTexture(c); return _p; };
/** Nuvem de pontos luminosos. l: [x, y, z, cor]… */
const pontos = (l, size) => { const P = new Float32Array(l.length * 3), C = new Float32Array(l.length * 3), c = new T.Color(); l.forEach(([x, y, z, k], i) => { P.set([x, y, z], i * 3); c.set(k); C.set([c.r, c.g, c.b], i * 3); }); const o = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(P, 3)).setAttribute('color', new T.BufferAttribute(C, 3)), new T.PointsMaterial({ size, map: bolinha(), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); o.frustumCulled = false; return o; };
/** Galáxia em espiral no plano XZ, com braços e um núcleo amarelo. */
const espiral = (n, R, size, sem = 5, quente = '#FFE2A8', frio = '#9CC4FF') => { const al = sorteio(sem), q = new T.Color(quente), f = new T.Color(frio), l = []; for (let i = 0; i < n; i++) { const nuc = i < n * .22, r = nuc ? R * .2 * al() ** 1.6 : R * (.12 + .88 * al() ** .75), b = Math.floor(al() * 4), larg = (al() + al() - 1) * (.55 - .22 * r / R), a = nuc ? al() * PI2 : b * PI2 / 4 + Math.log(r / R + .12) * 2.7 + larg * (b % 2 ? 1.3 : .8), c = q.clone().lerp(f, nuc ? 0 : Math.min(1, r / R * 1.25)).multiplyScalar(nuc ? .8 : .5 + al() * .8); if (!nuc && al() < .035) c.set('#FF7FA8'); l.push([Math.cos(a) * r, (al() + al() - 1) * (nuc ? R * .07 : R * .018), Math.sin(a) * r, '#' + c.getHexString()]); } return pontos(l, size); };
const roda = (R, op = .4, c = '#FFFFFF') => { const m = new T.Mesh(new T.RingGeometry(R - .011, R + .011, 128), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op, side: T.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; return m; };
const astro = (r, m) => new T.Mesh(new T.SphereGeometry(r, 32, 22), m), liso = c => new T.MeshBasicMaterial({ color: c }), luzinha = (tam, cor, r, c) => grupo(halo(tam, cor), astro(r, liso(c)));
const em = (o, p) => { o.position.copy(p); return o; };

const NIV = [
  ['Terra e Lua', '384 000 km. A luz demora **1,3 segundos** de uma à outra.'],
  ['Sistema Solar', 'Neptuno está a 30 UA do Sol. A luz demora **4 horas**.'],
  ['Estrelas vizinhas', 'a mais próxima do Sol está a **4,2 anos-luz**.'],
  ['Via Láctea', '**100 000 anos-luz** de ponta a ponta. Tem milhares de milhões de estrelas.'],
  ['Grupo Local', 'a Via Láctea, Andrómeda (a **2,5 milhões** de anos-luz) e dezenas de outras.'],
  ['Universo', 'cada ponto é uma galáxia, e o espaço entre elas continua a crescer.']];

export default {
  async criar(P, ui) {
    P.fundo('#1E1B4F', '#060514'); P.luz({ ambiente: .35, ceu: .5 }); P.poe(estrelas(500));
    // ——— as seis escalas; porta: onde cada uma cabe dentro da seguinte ———
    const T1 = V(Math.cos(2.3) * 1.15, 0, Math.sin(2.3) * 1.15), SOL3 = V(Math.cos(.9) * 1.66, 0, Math.sin(.9) * 1.66), VL = V(-1.5, 0, .75), AND = V(1.25, .35, -.75), NOS = V(.35, .1, .3), porta = [T1, V(), SOL3, VL, NOS], LUA = V(Math.cos(.7) * 2.6, 0, Math.sin(.7) * 2.6), al = sorteio(21);
    const n0 = grupo(astro(.62, new T.MeshStandardMaterial({ map: pele('terra'), roughness: .7 })), em(astro(.17, new T.MeshStandardMaterial({ map: pele('mercurio'), roughness: .9 })), LUA), roda(2.6, .5));
    const PLA = [['#A79C92', .75, .045, 1], ['#EBC67E', .95, .065, 4], ['#4AA3F0', 1.15, .068, 2.3], ['#E0703F', 1.36, .055, 5.4], ['#E3BE93', 1.9, .15, .4], ['#F0D79E', 2.36, .125, 3.4], ['#9BE0E7', 2.77, .09, 1.6], ['#4A84F2', 3.15, .09, 5.7]], NEP = V(Math.cos(5.7) * 3.15, 0, Math.sin(5.7) * 3.15);
    const n1 = grupo(astro(.27, new T.MeshBasicMaterial({ map: pele('sol') })), halo(1.5), PLA.map(([c, R, r, a]) => [em(astro(r, new T.MeshStandardMaterial({ color: c, roughness: .8 })), V(Math.cos(a) * R, 0, Math.sin(a) * R)), roda(R, .3)]));
    const AL = .31, PROX = V(-.62, .35, .8).normalize().multiplyScalar(4.2 * AL), SIR = V(.93, .12, -.42).normalize().multiplyScalar(8.6 * AL), OUT = [[6, '255,120,90', '#FF8A66'], [7.9, '255,120,90', '#FF8A66'], [8.3, '255,140,90', '#FF9B70'], [10.5, '255,190,120', '#FFC98A'], [9.7, '255,120,90', '#FF8A66'], [11.4, '255,215,140', '#FFE0A0'], [10.9, '255,120,90', '#FF8A66'], [8.7, '255,120,90', '#FF8A66'], [11.9, '255,225,160', '#FFE9B8']];
    const n2 = grupo(luzinha(.95, '255,215,110', .1, '#FFE58A'), em(luzinha(.6, '255,110,80', .06, '#FF8466'), PROX), em(luzinha(1.25, '150,195,255', .12, '#E6F0FF'), SIR), OUT.map(([d, h, c], i) => em(luzinha(.5, h, .05, c), V(Math.cos(i * 2.4 + .6), (al() - .5) * 1.1, Math.sin(i * 2.4 + .6)).normalize().multiplyScalar(d * AL))), roda(5 * AL, .28), roda(10 * AL, .28));
    const n3 = grupo(espiral(8600, 3.2, .074, 5), halo(1.7, '255,225,160'), em(halo(.42, '255,240,120'), SOL3)), par = (n, R, s, t, sem, q, f) => { const g = grupo(espiral(n, R, s, sem, q, f), halo(R * .75, '255,225,170')); g.rotation.set(...t); return g; };
    const n4 = grupo(em(par(1500, .72, .032, [.35, 0, .2], 5), VL), em(par(1900, .98, .032, [.95, .3, .35], 8, '#FFE9C4', '#B9CCFF'), AND), em(par(600, .36, .028, [.7, 0, -.5], 12, '#E9F0FF', '#9CC4FF'), V(1.95, -.35, .55)), Array.from({ length: 16 }, (_, i) => { const c = i % 2 ? VL : AND; return em(halo(.1 + al() * .16, '215,225,255'), V(c.x + (al() - .5) * 2.4, (al() - .5) * 1.3, c.z + (al() - .5) * 2.2)); }));
    const no = Array.from({ length: 84 }, () => V(al() * 2 - 1, al() * 2 - 1, al() * 2 - 1).normalize().multiplyScalar(3.1 * Math.cbrt(al()))), fios = []; no.forEach((a, i) => { no.map((b, j) => [a.distanceTo(b), j]).sort((x, y) => x[0] - y[0]).slice(1, 4).forEach(([d, j]) => { const torto = V(al() - .5, al() - .5, al() - .5).multiplyScalar(d * .55); for (let k = 0; k < 24 + d * 26; k++) { const u = al(), e = .07 + .2 * al() * u * (1 - u) * 4, p = a.clone().lerp(no[j], u).addScaledVector(torto, 4 * u * (1 - u) * .5); fios.push([p.x + (al() - .5) * e, p.y + (al() - .5) * e, p.z + (al() - .5) * e, ['#A9A2FF', '#8FB6FF', '#FFD9F0', '#6E63D9'][Math.floor(al() * 4)]]); } }); for (let k = 0; k < 22; k++) { const e = .24 * al(); fios.push([a.x + (al() - .5) * e, a.y + (al() - .5) * e, a.z + (al() - .5) * e, '#FFE7B8']); } });
    const n5 = grupo(pontos(fios, .05), em(halo(.34, '255,240,120'), NOS)), G = [n0, n1, n2, n3, n4, n5]; G.forEach(g => { g.mats = []; g.traverse(o => { if (o.material) { const m = o.material; m.userData.o = m.opacity; m.userData.s = m.size; m.transparent = true; g.mats.push(m); } }); P.poe(g); });

    // ——— estado ———
    let s = 0, nomes = true, letras = false, parou = -1, quer = -1, sel = null, vez = 0, onda = null;
    const info = ui.info(''), R = (n, t, p, o = {}) => ({ n, r: P.rotulo(t, p, o) });
    const rot = [R(0, 'Terra', V(), { raio: .62 }), R(0, 'Lua', LUA, { raio: .17 }), R(1, 'Sol', V(), { raio: .27 }), R(1, 'Terra', T1, { raio: .07 }), R(1, 'Neptuno', NEP, { raio: .09 }), R(2, 'Sol', V(), { raio: .12 }), R(2, 'Próxima Centauri: 4,2 a.l.', PROX, { raio: .08 }), R(2, 'Sírius: 8,6 a.l.', SIR, { raio: .14 }), R(3, 'Sol', SOL3, { raio: .1, cls: 'forte' }), R(3, 'centro da galáxia', V(), { raio: .25 }), R(4, 'Via Láctea', VL, { raio: .5 }), R(4, 'Andrómeda', AND, { raio: .6 }), R(5, 'a nossa galáxia está aqui', NOS, { raio: .1, cls: 'forte' })];
    // sítios para o desafio do Sol e a onda de luz
    const SIT = [['A', V()], ['B', SOL3], ['C', V(-2.9, 0, 2.35)]].map(([l, p]) => { const g = grupo(new T.Mesh(new T.TorusGeometry(.2, .03, 8, 40), new T.MeshBasicMaterial({ color: '#FFE58A' })), new T.Mesh(new T.SphereGeometry(.42, 12, 8), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }))); g.children[0].rotation.x = -Math.PI / 2; g.position.copy(p); g.l = l; g.visible = false; P.poe(g); g.r = P.rotulo(l, g, { cls: 'forte', raio: .24 }).ve(false); return g; });
    const LUZ = [[V(), 2.6, 1.3, x => `${num(x.toFixed(1) * 1)} segundos`], [V(), 3.15, 4, x => `${num(x.toFixed(1) * 1)} horas`], [V(), 4.2 * AL, 4.2, x => `${num(x.toFixed(1) * 1)} anos`], [SOL3, 1.66, 26000, x => `${num(Math.round(x / 500) * 500)} anos`], [VL, VL.distanceTo(AND), 2.5, x => `${num(x.toFixed(1) * 1)} milhões de anos`], [NOS, 3, 13.8, x => `${num(x.toFixed(1) * 1)} mil milhões de anos`]], anel = P.poe(roda(1, .9, '#FFE58A')), rl = P.rotulo('', V(), { cls: 'forte', raio: .14 }).ve(false); anel.visible = false;
    const nivel = () => limita(Math.round(s), 0, 5), diz = () => { const n = nivel(); info.poe(!nomes ? 'Que lugar é este? Afasta-te ou aproxima-te com a régua.' : `**${NIV[n][0]}**: ${NIV[n][1]}`); };
    const poe = v => {
      s = limita(v, 0, 5); const i = Math.min(4, Math.floor(s)), u = s - i, p = porta[i], w = passo01(0, 1, u);
      G.forEach((g, n) => { if (n !== i && n !== i + 1) { g.visible = false; return; } const k = n === i ? 1 - passo01(.5, .92, u) : passo01(.06, .5, u), e = n === i ? B ** -u : B ** (1 - u); g.visible = k > .01; g.scale.setScalar(e); g.position.copy(p).multiplyScalar(n === i ? w : w - e); g.mats.forEach(m => { m.opacity = m.userData.o * k; if (m.userData.s) m.size = m.userData.s * Math.max(e, .16); }); });
      rot.forEach(x => x.r.ve(nomes && !letras && !onda && Math.abs(s - x.n) < .16)); SIT.forEach(g => { g.visible = letras && Math.abs(s - 3) < .1; g.r.ve(g.visible); }); diz();
    };
    const vai = (n, ms) => { const a = s, eu = ++vez; if (onda) apaga(); return P.anima(ms ?? 700 + 900 * Math.abs(n - a) ** .7, k => { if (eu === vez) { poe(a + (n - a) * k); regua.poe(Math.round(s * 100) / 100); } }); };
    const apaga = () => { onda = null; anel.visible = false; rl.ve(false); poe(s); };
    const regua = ui.regua({ t: 'Afastar', min: 0, max: 5, passo: .01, valor: 0, f: v => { vez++; if (onda) apaga(); poe(v); }, fmt: v => `${Math.round(v) + 1} de 6` });
    const [bLuz, bMenos, bMais, bAqui] = ui.botoes([{ t: 'Luz', i: 'raio', f: () => solta() }, { i: 'menos', rot: 'Mais perto', f: () => vai(Math.max(0, Math.ceil(s - .01) - 1)) }, { i: 'mais', rot: 'Mais longe', f: () => vai(Math.min(5, Math.floor(s + .01) + 1)) }, { t: 'É aqui!', i: 'alvo', f: () => aqui() }]).lista;
    const solta = () => { const n = nivel(), eu = ++vez, a = s; P.anima(Math.abs(a - n) > .02 ? 300 : 1, k => { if (eu === vez) poe(a + (n - a) * k); }).then(() => { if (eu !== vez) return; regua.poe(n); onda = { n, k: 0 }; poe(n); }); };
    const aqui = () => { parou = nivel(); if (quer >= 0 && parou !== quer) { P.som('quase'); info.poe(parou < quer ? 'Ainda não: afasta-te mais.' : 'Passaste: aqui já há muitas galáxias.'); } };
    P.toca(SIT.map(g => g.children[1]), o => { const g = SIT.find(x => x.children[1] === o); sel = g.l; if (sel !== 'B') { P.som('quase'); info.poe(sel === 'A' ? 'Aí é o **centro** da galáxia. O Sol não está lá.' : 'Aí já é **fora** da Via Láctea.'); } });
    P.cada((dt, t) => {
      n0.children[0].rotation.y += dt * .3; n1.children[0].rotation.y += dt * .1; SIT.forEach((g, i) => g.children[0].scale.setScalar(1 + .08 * Math.sin(t * 4 + i)));
      if (onda) { const [c, D, v, f] = LUZ[onda.n]; onda.k += dt / 2.4; const k = Math.min(1, onda.k); anel.visible = true; anel.position.copy(c); anel.scale.setScalar(Math.max(.01, D * k)); anel.material.opacity = .95 - .3 * k; rl.onde = V(c.x, 0, c.z + D * k); rl.poe(`luz: ${f(v * k)}`); rl.ve(true); if (onda.k > 1.7) apaga(); }
    });
    P.olha({ para: [0, 0, .15], cabe: [7.3, 5.9], az: 0, el: 42, elMin: 8, elMax: 88, zoom: [.45, 1.4] }); bAqui.style.display = 'none'; poe(0);
    const comeca = (n, o = {}) => () => { quer = o.quer ?? -1; parou = -1; sel = null; nomes = quer < 0 && !o.semNomes; letras = !!o.letras; bAqui.style.display = quer >= 0 ? '' : 'none'; poe(s); vai(n); }, solto = () => { nomes = true; quer = -1; letras = false; bAqui.style.display = 'none'; poe(s); };
    return {
      poe, vai, solta, get s() { return s; }, desafios: [
        { texto: 'Afasta-te até veres **uma galáxia inteira** e carrega em «É aqui!».', prepara: comeca(0, { quer: 3 }), feito: () => parou === 3, resolve: () => { vez++; poe(3); regua.poe(3); aqui(); }, aofim: solto, depois: 'É a **Via Láctea**, a nossa galáxia: uma espiral com milhares de milhões de estrelas presas pela gravidade.' },
        { texto: 'No Sistema Solar, que unidade dá os números mais cómodos?', pergunta: true, ops: ['Quilómetro', 'Unidade astronómica', 'Ano-luz'], certa: 1, prepara: comeca(1), depois: 'Neptuno está a 30 **UA**. Em quilómetros seriam 4 500 000 000 e em anos-luz só 0,0005.' },
        { texto: 'A luz de Próxima Centauri demora 4,2 anos a chegar cá. A que distância está?', pergunta: true, ops: ['4,2 UA', '4,2 anos-luz', '4,2 milhões de km'], certa: 1, prepara: comeca(2), depois: 'O **ano-luz** mede distância: é o que a luz percorre num ano. E vemos essa estrela como ela era há 4,2 anos.' },
        { texto: 'Onde está o **Sol** na Via Láctea? Toca em A, B ou C.', prepara: comeca(3, { letras: true, semNomes: true }), feito: () => sel === 'B', resolve: () => { sel = 'B'; }, aofim: solto, depois: 'Num **braço** da espiral, a cerca de 26 000 anos-luz do centro. Nem o Sol nem a Terra estão no centro da galáxia.' },
        { texto: 'Aproxima-te e afasta-te. Qual é a ordem certa, do mais pequeno ao maior?', pergunta: true, ops: ['Via Láctea, Sistema Solar, Grupo Local', 'Sistema Solar, Via Láctea, Grupo Local', 'Sistema Solar, Grupo Local, Via Láctea'], certa: 1, prepara: comeca(4), depois: 'A nossa morada: Terra, Sistema Solar, **Via Láctea**, **Grupo Local**, Universo. Cada um cabe dentro do seguinte.' }],
      destruir: () => { largaPeles(); _p?.dispose(); _p = null; },
    };
  },
};
