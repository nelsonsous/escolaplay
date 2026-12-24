// Rochas. Sedimentares: a viagem dos grãos, da montanha ao arenito, com uma lupa. Magmáticas e metamórficas: arrefecer magma e uma prensa com calor.
import { T } from '../tres/motor.js';
import { grupo, em, caixa, cilindro, esfera, arvore, vidro } from '../tres/pecas3.js';
import { terreno, fbm, fita, curva, passo01, comVale } from '../tres/terreno.js';
import { matRocha, grao, TIPOS } from './pecas-rochas.js';
import { lupa, cortaNaLupa } from './pecas-lupa.js';
import { limita, num } from '../nucleo/util.js';

const mist = (a, b, k) => a + (b - a) * k, sorteio = (s = 7) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** Valor entre pontos-chave [[t, valor]…]; o valor pode ser número ou cor. */
const chave = (K, t) => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const [a, A] = K[i], [b, B] = K[i + 1], k = limita((t - a) / (b - a), 0, 1); return typeof A === 'number' ? mist(A, B, k) : new T.Color(A).lerp(new T.Color(B), k); };

export default { async criar(P, ui, { unidade }) { return unidade === 'rochas' ? maquina(P, ui) : viagem(P, ui); } };

// ═════════════════════════════ Sedimentares: a viagem ═════════════════════════════
const ETAPAS = [
  ['Meteorização', 'a rocha parte-se no próprio local. O gelo alarga as fendas.'],
  ['Erosão', 'a chuva e o vento arrancam os pedaços e levam-nos dali.'],
  ['Transporte', 'o rio leva os pedaços. Batem uns nos outros e gastam-se.'],
  ['Sedimentação', 'a água perde força e os pedaços assentam em camadas, os estratos.'],
  ['Compactação', 'o peso das camadas de cima aperta os grãos e a água sai.'],
  ['Cimentação', 'substâncias dissolvidas na água ficam entre os grãos e colam-nos.']];

function viagem(P, ui) {
  P.fundo('#A9DCFF', '#EAF7FF'); const al = sorteio(11);
  // ——— a paisagem ———
  const chaoDe = (x, z) => .62 - .5 * passo01(-2.1, 1.3, x) + 2.2 * passo01(-1.95, -2.75, x + .18 * fbm(z * 2.4, 3, 2, 5)) * (1 + .15 * fbm(x * 1.5, z * 1.5, 4, 3)) - 1.12 * passo01(1.25, 2.6, x) + fbm(x * 2.2, z * 2.2, 3, 8) * .06 * passo01(1.6, 1, x);
  const RIO = curva([[-1.95, -.3], [-1.35, .3], [-.55, -.18], [.35, .34], [1.15, .02], [1.75, .06]], 80), f = comVale(chaoDe, RIO, { larg: .36, funda: .11 });
  const solo = P.poe(terreno({ x: [-4.1, 4.1], z: [-1.3, 1.3], n: 170, f, base: -2.35, camadas: [['#C99A66', .16], ['#A97950', .34], ['#8E664A', 99]], pinta: (h, x, z, i) => x > 1.05 ? (h > -.5 ? '#F5DFA6' : '#E3C78D') : h > 2.45 ? '#F7FBFF' : x < -1.75 && (i > .2 || h > 1.6) ? (fbm(x * 4, z * 4, 2, 6) > 0 ? '#B3AAA9' : '#978E90') : fbm(x * 2, z * 2, 2, 7) > .08 ? '#6CC551' : '#84D464' })), rio = P.poe(fita(f, RIO, { larg: [.07, .2], sobe: .035, corre: .9 }));
  const agua = new T.Mesh(new T.BoxGeometry(2.86, 1.02, 2.61), new T.MeshPhysicalMaterial({ color: '#35A9E0', transparent: true, opacity: .4, roughness: .1, depthWrite: false })); agua.position.set(2.68, -.51, 0); agua.renderOrder = 3; P.poe(agua);
  [[-1.2, -.75, .42], [-.7, .8, .36], [.1, -.7, .4], [.75, .95, .3], [-1.55, .95, .34], [.55, -.95, .34]].forEach(([x, z, a], i) => P.poe(em(arvore(a, i % 2 ? 'bola' : 'pinheiro', i % 3 ? '#2E9E57' : '#23B26D'), x, f(x, z) - .02, z)));
  // camadas no fundo do mar: a de baixo é a que endurece
  const EST = [['#DDB26E', .2], ['#C79C66', .17], ['#E8CD93', .18]].map(([c, e]) => { const m = new T.Mesh(new T.BoxGeometry(1.74, 1, 2.63), new T.MeshStandardMaterial({ color: c, roughness: .9 })); m.position.x = 3.24; m.e = e; m.cor0 = new T.Color(c); P.poe(m); return m; });
  // a rocha da montanha e os pedaços que saem dela
  const R0 = new T.Vector3(-2.36, f(-2.36, .1) + .2, .12), g1 = grao(2), MIN = ['#E3B9A2', '#D9D4CF', '#C9C2C0', '#6A6168', '#E6C08A'], pecas = Array.from({ length: 104 }, (_, i) => { const c = i < 14 ? 0 : i < 58 ? 1 : 2, a = al() * 6.283, r = Math.cbrt(al()) * .36, b = al() * 2 - 1; return { c, d: al(), r: [.17, .055, .034][c] * (.8 + al() * .45), p0: new T.Vector3(Math.cos(a) * r * .9, b * .3, Math.sin(a) * r), z: (al() * 2 - 1), p3: [1.95 + al() * .4, 2.45 + al() * .65, 2.95 + al() * 1.05][c], g: new T.Euler(al() * 6, al() * 6, al() * 6), v: al() * 4 - 2, m: MIN[c === 2 ? 4 : Math.floor(al() * 4.4)] }; });
  const G1 = new T.InstancedMesh(g1, new T.MeshStandardMaterial({ roughness: .85, flatShading: true }), pecas.length); G1.castShadow = true; G1.frustumCulled = false; pecas.forEach((p, i) => G1.setColorAt(i, new T.Color(p.m))); P.poe(G1);
  const M = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), E = new T.Vector3(), eu = new T.Euler(), noRio = k => { const x = limita(k, 0, 1) * (RIO.length - 1), i = Math.min(RIO.length - 2, Math.floor(x)), u = x - i; return [mist(RIO[i][0], RIO[i + 1][0], u), mist(RIO[i][1], RIO[i + 1][1], u)]; };
  const sitio = (p, t) => {
    const abre = Math.min(1, t) * .22; V.copy(p.p0).multiplyScalar(1 + abre).add(R0); let s = p.c ? 0 : 1, roda = 0;
    if (t > 1) { const u = limita((t - 1) * 1.7 - p.d * .6, 0, 1), [x, z] = noRio(0), y1 = f(x, z) + p.r * .7; V.set(mist(V.x, x + p.z * .1, u ** .8), 0, mist(V.z, z + p.z * .12, u)); V.y = Math.max(mist(R0.y + p.p0.y, y1, u * u), f(V.x, V.z) + p.r * .7); roda = u * 3; }
    if (t > 2) { const k = limita((t - 2) * 1.32 - p.d * .3, 0, 1), [x, z] = noRio(k), w = mist(.05, .15, k); V.set(x, Math.max(f(x, z), -.06) + p.r * .5, z + p.z * w); roda = 3 + k * 14; s = p.c ? passo01(.12, .6, k) : mist(1, .68, k); }
    if (t > 3) { const u = limita((t - 3) * 1.55 - [0, .22, .5][p.c], 0, 1), z1 = p.z * 1.2; V.set(mist(V.x, p.p3, u), mist(V.y, f(p.p3, z1) + p.r * .6, u ** 1.7), mist(V.z, z1, u)); s = p.c ? 1 : .68; roda = 17 + u; }
    eu.set(p.g.x + roda * p.v * .4, p.g.y + roda * .3, p.g.z - roda); return M.compose(V, Q.setFromEuler(eu), E.setScalar(Math.max(.0001, p.r * s)));
  };
  // ——— a lupa, presa à câmara ———
  const g2 = grao(3), LIN = 10, COL = 9, graos = Array.from({ length: LIN * COL }, (_, n) => ({ j: Math.floor(n / COL), i: n % COL - 4, d: al(), a: al() * 2 - 1, b: al() * 2 - 1, t: .82 + al() * .4, g: new T.Euler(al() * 6, al() * 6, al() * 6), c: ['#E4BE88', '#E9E3DB', '#DDA78E', '#D6A764', '#5C525B'][Math.min(4, Math.floor(al() * 4.5))] }));
  const LP = lupa(P);
  const G2 = new T.InstancedMesh(g2, cortaNaLupa(new T.MeshStandardMaterial({ roughness: .7, flatShading: true })), graos.length); G2.frustumCulled = false; graos.forEach((p, i) => G2.setColorAt(i, new T.Color(p.c)));
  const gotas = Array.from({ length: 9 }, (_, i) => em(esfera(.05, '#9FE0FF', { n: 10 }), (i / 8 - .5) * 1.5, 0, .2)); LP.dentro.add(G2, ...gotas);
  const aro = P.poe(new T.Mesh(new T.TorusGeometry(1, .035, 8, 48), new T.MeshBasicMaterial({ color: '#FF9F1C' }))), nome = P.rotulo('', aro, { cls: 'forte', raio: .4 });
  const K = { esp: [[0, .93], [1, 1.17], [1.6, 1.5], [2.4, 1.72], [3.2, 1.55], [4, 1.17], [5, .95], [6, .95]], tam: [[0, 1.24], [1, 1.1], [2, 1.04], [3, .92], [4, .98], [5, 1.03], [6, .99]], red: [[0, 0], [2, .06], [3, 1], [6, 1]], bal: [[1, 0], [1.6, .05], [2.3, .13], [3.1, .1], [3.8, 0], [6, 0]], cor: [[0, '#6E6870'], [.8, '#C9EDFF'], [1.4, '#D9F0FB'], [2.1, '#7CC9EE'], [3.2, '#4FB3E3'], [5, '#4AA6D6'], [5.8, '#8A5426'], [6, '#8A5426']] };
  const FOCO = [[0, -2.36, 1.95], [1, -2.36, 1.85], [1.6, -2.05, .95], [2, -1.9, .72], [2.5, -.35, .4], [3, 1.6, .05], [3.5, 2.7, -.6], [4, 3.1, -.82], [6, 3.1, -.86]];
  // ——— o tempo da viagem ———
  let t = 0, anda = false, ate = 6, nomes = true, brecha = 0, parou = -1, tr = 0;
  const info = ui.info(''), etapa = () => Math.min(5, Math.floor(t + 1e-6)), diz = () => { const [n, d] = ETAPAS[etapa()]; info.poe(brecha ? 'Pedaços com bicos, ainda no sopé da montanha, colados uns aos outros.' : nomes ? (t > 5.9 ? '**Arenito**: os grãos de areia ficaram colados numa rocha dura.' : `**${n}**: ${d}`) : d[0].toUpperCase() + d.slice(1)); nome.poe(nomes ? n : '?'); };
  const pinta = () => {
    pecas.forEach((p, i) => G1.setMatrixAt(i, sitio(p, t))); G1.instanceMatrix.needsUpdate = true; g1.molda(limita(t - 2, 0, 1));
    let y = -1.06; EST.forEach((m, i) => { const s = m.e * passo01(3.25 + i * .28, 3.75 + i * .28, t) * mist(1, .68, passo01(4, 4.9, t)); m.visible = s > .004; m.scale.y = Math.max(.004, s); m.position.y = y + s / 2; y += s; m.material.color.copy(m.cor0).lerp(new T.Color('#A66A34'), i ? 0 : passo01(5, 5.9, t)); });
    const q = FOCO.map(([a, x]) => [a, x]), w = FOCO.map(([a, , b]) => [a, b]), x = chave(q, t), yy = chave(w, t); aro.position.set(x, yy, t < 3 ? .35 : 1.34); aro.scale.setScalar(t < 3 ? .44 : .4); nome.raio = t < 3 ? .5 : .44; P.olha({ para: [x + .55, yy + .62, 0], sombra: false }); diz();
  };
  const pintaLupa = () => {
    const b = brecha, bal = b ? 0 : chave(K.bal, t); g2.molda(b ? 0 : chave(K.red, t)); LP.fundo.copy(b ? new T.Color('#8A5426') : chave(K.cor, t));
    graos.forEach((p, i) => { const tj = limita(t - (t > 3 && t < 4.3 ? p.j * .06 * limita(4.3 - t, 0, 1) : 0), 0, 6), e = b ? 1.08 : chave(K.esp, tj), s = (b ? 1.3 : chave(K.tam, t)) * .162 * p.t; V.set((p.i + (p.j % 2 ? .5 : 0)) * .3 * e + p.a * .03 * e + Math.sin(tr * 1.7 + p.d * 9) * bal, -1.03 + (p.j + .5) * .262 * e + p.b * .025 * e + Math.cos(tr * 1.3 + p.d * 7) * bal * .8, p.a * .03); eu.set(p.g.x, p.g.y, p.g.z + (bal ? Math.sin(tr + p.d * 6) * bal * 6 : 0)); G2.setMatrixAt(i, M.compose(V, Q.setFromEuler(eu), E.setScalar(s))); }); G2.instanceMatrix.needsUpdate = true;
    const sai = !b && t > 4.03 && t < 4.97; gotas.forEach((g, i) => { g.visible = sai; if (sai) { const k = (tr * .55 + i * .37) % 1; g.position.y = -.75 + k * 1.5; g.scale.setScalar(Math.sin(k * Math.PI) + .01); } });
  };
  const poe = v => { t = limita(v, 0, 6); brecha = 0; pinta(); }, para = () => { anda = false; bAnda.classList.remove('on'); }, liga = (fim = 6) => { if (t >= fim - .02) poe(0); ate = fim; anda = true; bAnda.classList.add('on'); };
  const regua = ui.regua({ t: 'Viagem', min: 0, max: 6, passo: .02, valor: 0, f: v => { para(); poe(v); }, fmt: v => `${Math.min(6, Math.floor(+v + 1e-6) + 1)} de 6` });
  const [bAnda, bAqui] = ui.botoes([{ t: 'Andar', i: 'play', f: () => { anda ? para() : liga(); } }, { t: 'É aqui!', i: 'alvo', f: () => aqui() }]).lista;
  const pede = v => { bAqui.style.display = v ? '' : 'none'; parou = -1; }, aqui = () => { para(); parou = etapa(); som(parou); }; let quer = -1;
  const som = e => { if (quer >= 0 && e !== quer) { P.som('quase'); info.poe(`Ainda não é a ${ETAPAS[quer][0].toLowerCase()}. Aqui, ${ETAPAS[e][1]}`); } };
  P.cada((dt, x) => { tr = x; rio.anda(dt); if (anda) { poe(Math.min(ate, t + dt * .42)); regua.poe(t); if (t >= ate) para(); } pintaLupa(); aro.quaternion.copy(P.camara.quaternion); });
  P.olha({ para: [0, .3, 0], cabe: [4.7, 3.7], az: 0, el: 17, elMin: 5, elMax: 60, azMin: -38, azMax: 38, zoom: [.45, 1.95] }); pede(false); poe(0); pintaLupa();
  const comeca = (v, o = {}) => () => { para(); quer = o.quer ?? -1; nomes = quer < 0 && !o.semNomes; pede(quer >= 0); poe(v); regua.poe(v); if (o.anda) liga(o.anda); diz(); };
  const encontra = n => ({ feito: () => parou === n, resolve: () => { poe(n + .5); regua.poe(n + .5); aqui(); }, aofim: () => { nomes = true; quer = -1; pede(false); diz(); } });
  return {
    poe, get t() { return t; }, desafios: [
      { texto: 'Leva a viagem até à **erosão** e carrega em «É aqui!».', prepara: comeca(0, { quer: 1 }), ...encontra(1), depois: 'Na **meteorização**, a rocha parte-se ali mesmo. Só há **erosão** quando os pedaços são levados dali.' },
      { texto: 'Olha para a lupa enquanto o rio corre. O que muda nos pedaços?', pergunta: true, ops: ['Ficam com mais bicos', 'Ficam mais pequenos e arredondados', 'Ficam colados'], certa: 1, prepara: comeca(1.6, { anda: 3 }), depois: 'Batem uns nos outros e no leito do rio: ficam **mais pequenos** e **arredondados**. Quanto maior a viagem, mais redondos.' },
      { texto: 'O rio chega ao mar e perde força. Que pedaços param primeiro?', pergunta: true, ops: ['Os maiores', 'Os mais pequenos', 'Param todos ao mesmo tempo'], certa: 0, prepara: comeca(2.9, { anda: 4 }), depois: 'Os **maiores e mais pesados**. A areia vai um pouco mais longe e a argila é a última a assentar.' },
      { texto: 'Leva os grãos até à **cimentação** e carrega em «É aqui!».', prepara: comeca(3.6, { quer: 5 }), ...encontra(5), depois: 'Primeiro a **compactação** aperta, depois a **cimentação** cola. As duas juntas chamam-se **diagénese**: a areia já é arenito.' },
      { texto: 'E se os pedaços ficassem no sopé da montanha, ainda com bicos, e depois colassem?', pergunta: true, ops: ['Conglomerado', 'Brecha', 'Argilito'], certa: 1, prepara: comeca(1.9, { semNomes: true }), aofim: () => { brecha = 1; diz(); }, depois: 'Era uma **brecha**: pedaços angulosos, com pouco transporte. No **conglomerado**, os calhaus são redondos, porque viajaram muito.' }],
  };
}

// ═════════════════════════════ Magmáticas e metamórficas: a máquina ═════════════════════════════
const mistura = (a, b, s) => { const A = TIPOS[a], B = TIPOS[b], o = {}; for (const k of ['a', 'o', 'b', 'v', 'f', 'l', 't', 'n', 'r']) o[k] = mist(A[k], B[k], s); o.e = A.e * (B.e / A.e) ** s; o.w = A.w.map((x, i) => mist(x, B.w[i], s)); o.c = A.c.map((x, i) => '#' + new T.Color(x).lerp(new T.Color(B.c[i]), s).getHexString()); return o; };
const FALA = {
  granito: '**Granito**: cristais grandes, de várias cores.', argilito: '**Argilito**: rocha sedimentar de grão muito fino.', calcario: '**Calcário**: rocha sedimentar que faz bolhas com ácido.', arenito: '**Arenito**: grãos de areia colados.',
  xisto: '**Xisto**: os minerais alinharam-se em folhas. É a **foliação**.', gnaisse: '**Gnaisse**: bandas claras e escuras.', marmore: '**Mármore**: os grãos do calcário cresceram e encaixaram.', quartzito: '**Quartzito**: os grãos de areia ficaram soldados. Muito duro.', corneana: 'Só com calor, a argila **coze** e endurece, mas não faz camadas.' };

function maquina(P, ui) {
  P.fundo('#6B4A7E', '#241A38'); P.luz({ ambiente: .52, ceu: .4 }); P.chao('#4A3E63', 3.5, { a: .4 });
  const m = matRocha('granito'), cubo = new T.Mesh(new T.RoundedBoxGeometry(2.2, 2.2, 2.2, 5, .14), m), brasa = new T.PointLight('#FF7A2A', 0, 9, 1.6); cubo.castShadow = cubo.receiveShadow = true; brasa.position.set(0, .5, 2.6); P.poe(cubo, brasa);
  // o cadinho, a terra à volta (devagar) e a chuva (depressa)
  const cad = P.poe(grupo(em(caixa(2.62, .18, 2.62, '#3A3352'), 0, .02, 0), [[0, -1.24, 2.5, .07], [0, 1.24, 2.5, .07], [-1.24, 0, .07, 2.5], [1.24, 0, .07, 2.5]].map(([x, z, l, p]) => { const v = new T.Mesh(new T.BoxGeometry(l, 2.5, p), vidro('gelo', .1)); v.position.set(x, 1.32, z); return v; })));
  const terra = P.poe(grupo([-1, 1].map(s => [em(caixa(1.1, 1.5, 2.4, '#7B533A', { rug: .95, verniz: 0 }), s * 1.88, .75, -.55), em(caixa(1.1, 1.25, 2.4, '#97694A', { rug: .95, verniz: 0 }), s * 1.88, 2.1, -.55)]), em(caixa(2.7, 2.75, .5, '#6A4631', { rug: .95, verniz: 0 }), 0, 1.36, -1.55), em(caixa(4.9, .34, 2.45, 'relva', { rug: .9, verniz: 0 }), 0, 2.94, -.55), em(arvore(.75, 'pinheiro'), -1.7, 3.1, -.5), em(arvore(.6, 'bola'), 1.6, 3.1, -.3), em(arvore(.5, 'pinheiro'), .5, 3.1, -.9)));
  const NG = 46, chuva = new T.InstancedMesh(new T.CapsuleGeometry(.022, .2, 3, 6), new T.MeshBasicMaterial({ color: '#A9E4FF', transparent: true, opacity: .8 }), NG), gota = Array.from({ length: NG }, (_, i) => [((i * .618) % 1 - .5) * 3.4, (i * .377) % 1, ((i * .781) % 1 - .5) * 3]), M = new T.Matrix4(); chuva.frustumCulled = false; P.poe(chuva);
  // a prensa com placas quentes
  const quente = new T.MeshStandardMaterial({ color: '#4B4660', emissive: '#FF5A1F', emissiveIntensity: 0, roughness: .5 }), chapa = (l, a, y) => { const c = new T.Mesh(new T.RoundedBoxGeometry(l, a, l, 3, .05), quente); c.position.y = y; c.castShadow = true; return c; };
  const embolo = grupo(chapa(2.5, .2, .1), em(cilindro(.34, 1.7, '#C9D2E0', { metal: .5 }), 0, .2, 0)), prensa = P.poe(grupo(em(caixa(4.3, .3, 3, '#5B6B9A'), 0, -.1, 0), chapa(2.6, .16, .13), [[-1.75, -1.1], [1.75, -1.1], [-1.75, 1.1], [1.75, 1.1]].map(([x, z]) => em(cilindro(.11, 3.9, '#C9D2E0', { metal: .5 }), x, .1, z)), em(caixa(4.3, .42, 3, '#5B6B9A'), 0, 4, 0), embolo));

  // ——— estado ———
  let modo = 'magma', claro = true, vel = 5, fase = 'magma', base = 'argilito', rocha = 'granito', temp = 20, pres = 0, fundida = false, vez = 0, g = 0, q = 1, mexe = 0; const FUSAO = { granito: 800, argilito: 850 };
  const info = ui.info(''), poeG = v => { g = v; m.cresce(v); }, poeQ = v => { q = v; m.calor(v); brasa.intensity = v * 7; };
  const altura = () => { const p = modo === 'calor' ? pres : 0, e = 1 - .017 * p; cubo.scale.set(1 + .006 * p, e, 1 + .006 * p); cubo.position.y = (modo === 'calor' ? .21 : .12) + 1.1 * e; embolo.position.y = .21 + 2.2 * e + (p ? 0 : .55); quente.emissiveIntensity = temp / 1200 * 1.5; };
  const s01 = v => passo01(1.5, 8, v), par = () => claro ? ['granito', 'riolito'] : ['gabro', 'basalto'], ritmo = v => v <= 3 ? 'devagar' : v >= 7 ? 'depressa' : 'a meio';
  const ambienteDe = () => { const d = modo === 'magma' && vel <= 3; if (d) terra.visible = true; P.vai(terra, { pos: [0, d ? 0 : -3.9, 0] }, 700).then(() => { terra.visible = modo === 'magma' && vel <= 3; }); chuva.visible = modo === 'magma' && vel >= 7; };
  const diz = () => {
    if (modo === 'magma') return info.poe(fase === 'magma' ? `Magma ${claro ? 'claro' : 'escuro'}, muito quente. ${vel <= 3 ? 'No fundo da crosta, arrefece devagar.' : vel >= 7 ? 'À superfície, arrefece depressa.' : 'Escolhe o arrefecimento.'}` : fase === 'arrefece' ? 'A arrefecer: nascem cristais e crescem até se tocarem.' : vel <= 3 ? `**${claro ? 'Granito' : 'Gabro'}**: cristais grandes, veem-se a olho nu. Rocha **plutónica**.` : vel >= 7 ? `**${claro ? 'Riólito' : 'Basalto'}**: cristais minúsculos. Rocha **vulcânica**.` : 'Cristais médios. Experimenta mais devagar e mais depressa.');
    info.poe(fundida ? '**Fundiu!** Já não é metamorfismo: agora é **magma**.' : rocha !== base ? FALA[rocha] : FALA[base] + (temp < 250 ? ' Falta calor.' : FUSAO[base] && temp > FUSAO[base] - 90 ? ' Está quase a fundir!' : base === 'granito' || base === 'argilito' ? ' Falta pressão.' : ' Falta calor.'));
  };
  const funde = (ms = 900) => { const eu = ++vez, g0 = g, q0 = q; fase = 'magma'; if (!ms) { poeG(0); poeQ(1); } else P.anima(ms, k => { if (eu === vez) { poeG(g0 * (1 - k)); poeQ(mist(q0, 1, k)); } }); bGo.children[1].textContent = 'Arrefecer'; diz(); };
  const arrefece = () => { const eu = ++vez, [a, b] = par(); m.poe(mistura(a, b, s01(vel))); fase = 'arrefece'; poeG(0); diz(); return P.anima(mist(4600, 1100, vel / 10), k => { if (eu !== vez) return; poeG(k); poeQ((1 - k) ** 1.3); if (k >= 1) { fase = 'rocha'; bGo.children[1].textContent = 'Fundir outra vez'; diz(); } }, 'linear'); };
  const reage = () => {
    altura(); const qa = limita((temp - 420) / 780, 0, 1);
    if (fundida) { if (temp < 700) { fundida = false; base = rocha = 'granito'; escR.poe('granito'); const eu = ++vez; m.poe('granito'); P.anima(1500, k => { if (eu === vez) { poeG(k); poeQ(mist(q, limita((temp - 420) / 780, 0, 1), k)); } }, 'linear'); } else poeQ(.55 + .45 * qa); return diz(); }
    if (FUSAO[base] && temp >= FUSAO[base]) { fundida = true; const eu = ++vez, q0 = q; P.anima(900, k => { if (eu === vez) { poeG(1 - k); poeQ(mist(q0, .75, k)); } }); return diz(); }
    let r = rocha; if (base === 'argilito') { if (temp >= 600 && pres >= 6) r = 'gnaisse'; else if (temp >= 350 && pres >= 3) r = rocha === 'gnaisse' ? r : 'xisto'; else if (temp >= 450 && rocha === 'argilito') r = 'corneana'; } else if (base === 'granito' && temp >= 500 && pres >= 4) r = 'gnaisse'; else if (base === 'calcario' && temp >= 400) r = 'marmore'; else if (base === 'arenito' && temp >= 450) r = 'quartzito';
    poeQ(qa * .8); if (r !== rocha) { rocha = r; m.poe(r, P, 1900); P.som('certo'); } diz();
  };
  const poeBase = b => { base = rocha = b; escR.poe(b); fundida = false; vez++; m.poe(b); poeG(1); temp = 20; pres = 0; rT.poe(20); rP.poe(0); reage(); };
  const poeVel = v => { vel = v; if (fase !== 'magma') funde(500); ambienteDe(); diz(); }, poeMagma = c => { claro = c; escM.poe(c ? 'claro' : 'escuro'); funde(400); };
  const muda = d => { modo = d; escD.poe(d); const x = d === 'magma'; cad.visible = x; prensa.visible = !x; [escM, rV, bs].forEach(e => { e.style.display = x ? '' : 'none'; }); [escR, rT, rP].forEach(e => { e.style.display = x ? 'none' : ''; }); if (x) { temp = 20; funde(0); altura(); } else poeBase(base); ambienteDe(); diz(); };
  const escD = ui.escolha({ ops: [['magma', 'Arrefecer magma'], ['calor', 'Calor e pressão']], valor: 'magma', f: muda });
  const escM = ui.escolha({ ops: [['claro', 'Magma claro'], ['escuro', 'Magma escuro']], valor: 'claro', f: v => poeMagma(v === 'claro') }), rV = ui.regua({ t: 'Arrefecer', min: 0, max: 10, passo: 1, valor: 5, f: poeVel, fmt: ritmo }), bs = ui.botoes([{ t: 'Arrefecer', i: 'neve', f: () => { fase === 'magma' ? arrefece() : funde(); } }]), bGo = bs.lista[0];
  const escR = ui.escolha({ ops: [['argilito', 'Argilito'], ['calcario', 'Calcário'], ['arenito', 'Arenito'], ['granito', 'Granito']], valor: base, f: poeBase }), rT = ui.regua({ t: 'Temperatura', min: 20, max: 1000, passo: 10, valor: 20, f: v => { temp = v; reage(); }, fmt: v => `${num(+v)} °C` }), rP = ui.regua({ t: 'Pressão', min: 0, max: 10, passo: 1, valor: 0, f: v => { pres = v; reage(); }, fmt: v => v < 3 ? 'baixa' : v < 7 ? 'média' : 'alta' });
  P.cada((dt, t) => { mexe += dt; m.anda(mexe); if (chuva.visible) { gota.forEach(([x, k, z], i) => { const y = 4.6 - ((mexe * 1.5 + k * 4.4) % 4.4); M.makeTranslation(x, y, z); if (y < 2.4 && Math.abs(x) < 1.2 && Math.abs(z) < 1.2) M.makeScale(0, 0, 0); chuva.setMatrixAt(i, M); }); chuva.instanceMatrix.needsUpdate = true; } });
  terra.position.y = -3.9; terra.visible = false; P.olha({ para: [0, 1.95, 0], cabe: [5, 5.3], az: 24, el: 15, elMin: 3, elMax: 55, azMin: -70, azMax: 70, zoom: [.5, 1.3] }); muda('magma');
  const vaiVel = v => { rV.poe(v); poeVel(v); }, forno = (b, t, p) => { rT.poe(t); rP.poe(p); temp = t; pres = p; reage(); };
  return {
    muda, poeBase, forno, vaiVel, arrefece, poeMagma, get estado() { return { modo, fase, vel, claro, base, rocha, temp, pres, fundida }; }, desafios: [
      { texto: 'Arrefece o magma de modo a veres os cristais **a olho nu**.', prepara: () => { muda('magma'); poeMagma(true); vaiVel(5); }, feito: () => modo === 'magma' && fase === 'rocha' && vel <= 3, resolve: () => { vaiVel(1); arrefece(); }, depois: 'Em **profundidade**, o magma arrefece **devagar** e os cristais têm tempo de crescer. É uma rocha **plutónica**, como o granito.' },
      { texto: 'Este magma é escuro. Faz com ele **basalto**, uma rocha vulcânica.', prepara: () => { muda('magma'); poeMagma(false); vaiVel(5); }, feito: () => modo === 'magma' && fase === 'rocha' && vel >= 7 && !claro, resolve: () => { vaiVel(9); arrefece(); }, depois: 'À **superfície**, a lava arrefece **depressa** e os cristais ficam minúsculos. Os buracos são bolhas de gás presas.' },
      { texto: 'Transforma o argilito em **xisto**, sem o fundires.', prepara: () => { muda('calor'); poeBase('argilito'); }, feito: () => modo === 'calor' && rocha === 'xisto' && !fundida, resolve: () => forno('argilito', 480, 5), depois: 'Calor e pressão, sempre no **estado sólido**: é metamorfismo **regional**. A pressão alinhou os minerais em folhas.' },
      { texto: 'Faz **mármore**. Que rocha vais escolher?', prepara: () => { muda('calor'); poeBase('granito'); }, feito: () => modo === 'calor' && rocha === 'marmore', resolve: () => { poeBase('calcario'); forno('calcario', 600, 0); }, depois: 'O mármore vem do **calcário**. Bastou o calor, como junto a uma intrusão de magma: metamorfismo **de contacto**.' },
      { texto: 'Aquece o granito até **fundir**. Quando arrefecer, que tipo de rocha nasce?', pergunta: true, ops: ['Metamórfica', 'Sedimentar', 'Magmática'], certa: 2, prepara: () => { muda('calor'); poeBase('granito'); }, depois: 'Se fundiu, passou a **magma**, e o magma que arrefece dá uma rocha **magmática**. No metamorfismo nunca há fusão.' }],
  };
}
