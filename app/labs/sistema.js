// O Sistema Solar: os planetas a andar à volta do Sol (tamanhos e distâncias encolhidos), os tamanhos à escala e um cometa.
import { T } from '../tres/motor.js';
import { grupo, esfera, em } from '../tres/pecas3.js';
import { matAstro, halo, estrelas } from './pecas-ceu.js';
import { pele, aneis, largaPeles } from './pecas-planetas.js';
import { num, limita } from '../nucleo/util.js';

const G = Math.PI / 180, V2 = Math.PI * 2, MAX = 12;
// ano: translação em anos da Terra; O: raio da órbita no palco; r: raio do planeta no palco; e: inclinação do eixo; g: velocidade a rodar (só aspeto)
const PL = [
  { id: 'mercurio', nome: 'Mercúrio', n: 1, km: 4879, ano: .241, tr: '88 dias', ro: '59 dias', c: 167, O: 1.1, r: .16, a: 205, e: 0, g: .1, comp: 'pouco maior do que a Lua' },
  { id: 'venus', nome: 'Vénus', n: 2, km: 12104, ano: .615, tr: '225 dias', ro: '243 dias', c: 464, O: 1.6, r: .22, a: 330, e: 3, g: -.06, comp: 'quase do tamanho da Terra' },
  { id: 'terra', nome: 'Terra', n: 3, km: 12756, ano: 1, tr: '365 dias', ro: '24 h', c: 15, O: 2.16, r: .24, a: 250, e: 23.5, g: .8, comp: 'a maior dos quatro rochosos' },
  { id: 'marte', nome: 'Marte', n: 4, km: 6792, ano: 1.881, tr: '687 dias', ro: '24,6 h', c: -65, O: 2.72, r: .19, a: 35, e: 25, g: .78, comp: 'cerca de metade da Terra' },
  { id: 'jupiter', nome: 'Júpiter', n: 5, km: 142984, ano: 11.86, tr: '11,9 anos', ro: '9,9 h', c: -110, O: 4.3, r: .62, a: 215, e: 3, g: 1.1, comp: 'cabem 11 Terras lado a lado', T: 11 },
  { id: 'saturno', nome: 'Saturno', n: 6, km: 120536, ano: 29.46, tr: '29,5 anos', ro: '10,7 h', c: -140, O: 5.95, r: .46, a: 330, e: 26.7, g: 1, comp: 'cabem 9 Terras lado a lado, sem contar os anéis', T: 9 },
  { id: 'urano', nome: 'Úrano', n: 7, km: 51118, ano: 84.01, tr: '84 anos', ro: '17,2 h', c: -195, O: 7.2, r: .36, a: 130, e: 98, g: .7, comp: 'cabem 4 Terras lado a lado', T: 4 },
  { id: 'neptuno', nome: 'Neptuno', n: 8, km: 49528, ano: 164.8, tr: '165 anos', ro: '16,1 h', c: -200, O: 8.15, r: .35, a: 40, e: 28, g: .72, comp: 'quase 4 Terras lado a lado', T: 4 }];
const POR = Object.fromEntries(PL.map(p => [p.id, p])), KT = 1.2 / 71492, fmt = v => num(Math.round(v * 10) / 10);
const LUGAR = { jupiter: [-2.05, 1.1], saturno: [1.35, 1.1], urano: [-1.05, -1.05], neptuno: [1.05, -1.05], terra: [-2.4, -2.25], venus: [-.8, -2.25], marte: [.8, -2.25], mercurio: [2.4, -2.25] };

export default {
  async criar(P, ui) {
    P.fundo('#2B2470', '#0B0828'); P.luz({ ambiente: .3, ceu: .5 }); P.poe(estrelas());
    const bola = new T.SphereGeometry(1, 48, 32), cor = c => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .32, side: T.DoubleSide, depthWrite: false });
    const solido = (rep = 0) => { let t = pele('sol'); if (rep) { t = t.clone(); t.wrapS = t.wrapT = T.MirroredRepeatWrapping; t.repeat.set(rep, rep / 2); t.needsUpdate = true; } return new T.MeshBasicMaterial({ map: t }); };
    /** Um planeta com o eixo inclinado; .luz(v) diz-lhe para que lado está o Sol. */
    const planeta = (p, r) => {
      const m = matAstro({ map: pele(p.id), noite: .14 }), corpo = new T.Mesh(bola, m), eixo = grupo(corpo), g = grupo(eixo), mats = [m]; corpo.scale.setScalar(r); eixo.rotation.z = -p.e * G; corpo.rotation.y = p.a;
      if (p.id === 'saturno') { const a = aneis(r); eixo.add(a); mats.push(a.material); } if (p.id === 'urano') { const a = new T.Mesh(new T.TorusGeometry(r * 1.9, r * .018, 6, 96), new T.MeshBasicMaterial({ color: '#BFEFF5', transparent: true, opacity: .5 })); a.rotation.x = Math.PI / 2; eixo.add(a); }
      return Object.assign(g, { p, r, corpo, luz: v => mats.forEach(x => x.uniforms.sol.value.copy(v)) });
    };
    const alvoDe = (r, min) => new T.Mesh(new T.SphereGeometry(Math.max(min, r * 1.15), 12, 8), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })), aros = [.05, .012].map(e => new T.Mesh(new T.TorusGeometry(1, e, 8, 96), new T.MeshBasicMaterial({ color: '#FFE58A' }))), aro = grupo(aros);

    // ——— à volta do Sol ———
    const ceu = P.poe(grupo()), sol = grupo(new T.Mesh(bola, solido()), halo(3.1)); sol.children[0].scale.setScalar(.64); ceu.add(sol);
    const orb = PL.map(p => { const o = new T.Mesh(new T.RingGeometry(p.O - (p.n < 5 ? .011 : .02), p.O + (p.n < 5 ? .011 : .02), 160, 1), cor('#FFFFFF')); o.rotation.x = -Math.PI / 2; const g = planeta(p, p.r); g.add(g.pega = alvoDe(p.r, .37)); g.orbita = o; ceu.add(o, g); return g; });
    const N = 300, pedra = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshLambertMaterial({ color: '#C9B79C' }), N), cintura = grupo(pedra), m4 = new T.Matrix4(), q4 = new T.Quaternion(), e4 = new T.Euler(); let sm = 5; const al = () => (sm = (sm * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < N; i++) { const a = al() * V2, r = 3.14 + (al() + al()) * .21, t = .014 + al() ** 3 * .05; m4.compose(new T.Vector3(Math.cos(a) * r, (al() - .5) * .16, Math.sin(a) * r), q4.setFromEuler(e4.set(al() * 6, al() * 6, 0)), new T.Vector3(t, t * (.6 + al() * .5), t)); pedra.setMatrixAt(i, m4); } ceu.add(cintura);
    // o cometa: anda depressa perto do Sol e a cauda aponta sempre para o lado contrário
    const cauda = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'), I = x.createImageData(256, 64); for (let j = 0, k = 0; j < 64; j++) for (let i = 0; i < 256; i++, k += 4) { const u = i / 255, larg = .1 + .85 * u ** .8, d = Math.abs((j - 31.5) / 32) / larg; I.data[k] = 190 + 65 * (1 - u); I.data[k + 1] = 232; I.data[k + 2] = 255; I.data[k + 3] = 235 * Math.max(0, 1 - d * d) * (1 - u) ** 1.5; } x.putImageData(I, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const g = new T.PlaneGeometry(1, 1); g.translate(.5, 0, 0); const m = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }), a = new T.Mesh(g, m), b = new T.Mesh(g, m); a.rotation.x = -Math.PI / 2; return grupo(a, b); })();
    const cometa = grupo(esfera(.085, '#E9F6FF', { emis: .5 }), halo(.62, '190,235,255'), cauda), CA = 2.2, CE = .64; cometa.visible = false; ceu.add(cometa); let tc = 0;
    const poeCometa = () => { const M = ((tc / 11) % 1) * V2; let E = M; for (let i = 0; i < 7; i++) E -= (E - CE * Math.sin(E) - M) / (1 - CE * Math.cos(E)); const x = CA * (Math.cos(E) - CE), z = CA * Math.sqrt(1 - CE * CE) * Math.sin(E), w = -1.93, X = x * Math.cos(w) - z * Math.sin(w), Z = x * Math.sin(w) + z * Math.cos(w), r = Math.hypot(X, Z), L = limita(2.6 / r, .35, 2.3); cometa.position.set(X, .12, Z); cauda.rotation.y = -Math.atan2(Z, X); cauda.scale.set(L, 1, 1); cauda.children.forEach(c => c.scale.set(1, .2 + L * .26, 1)); };

    // ——— tamanhos à escala ———
    const esc = P.poe(grupo()); esc.visible = false; const RS = 696000 * KT, grande = new T.Mesh(new T.SphereGeometry(RS, 160, 80), solido(9)); grande.position.set(0, RS + 3.02, -1.5); grande.rotation.x = Math.PI / 2; const brilho = halo(15, '255,180,70'); brilho.position.set(0, 4.4, -3); esc.add(brilho, grande);
    const LUZ = new T.Vector3(-.25, .86, .55).normalize(), fila = PL.map(p => { const g = planeta(p, p.km / 2 * KT), [x, y] = LUGAR[p.id]; g.position.set(x, y, 0); if (p.id === 'saturno') g.rotation.x = 12 * G; if (p.id === 'urano') g.children[0].rotation.z = -82 * G; g.luz(LUZ); g.add(g.pega = alvoDe(g.r, .42)); esc.add(g); return g; });
    const mMini = matAstro({ map: pele('terra'), noite: .5 }), mini = grupo(...Array.from({ length: 11 }, () => new T.Mesh(bola, mMini))); mMini.uniforms.sol.value.copy(LUZ); Object.assign(mMini, { transparent: true, depthTest: false }); mini.visible = false; mini.children.forEach(m => { m.renderOrder = 5; }); esc.add(mini);
    ceu.add(aro);

    // ——— estado ———
    let modo = 'perto', anos = 0, anda = false, cometaOn = false, nomes = true, sel = null, pos = [], voltas = 0;
    const info = ui.info(''); info.firstChild.style.whiteSpace = 'pre-line';
    const larg = g => g.p.id === 'saturno' ? g.r * 1.45 : g.r, rot = [P.rotulo('Sol', sol, { raio: .64 }), P.rotulo('cintura de asteroides', new T.Vector3(-1.9, .1, 2.9)), ...orb.map(g => P.rotulo(g.p.nome, g, { raio: larg(g) }))], rT = [P.rotulo('Sol: só a ponta!', new T.Vector3(0, 3.35, 1)), ...fila.map(g => P.rotulo(g.p.nome, g, { raio: g.r * 1.04 }))], rSel = P.rotulo('', orb[0], { cls: 'forte' }).ve(false);
    const olha = ms => P.olha(modo === 'perto' ? { para: [0, 0, .12], cabe: [6.9, 6.3], az: 0, el: 54, elMin: 16, elMax: 88, azMin: -Infinity, azMax: Infinity, zoom: [.5, 1.5] } : modo === 'todos' ? { para: [0, 0, .3], cabe: [17.6, 15], az: 0, el: 60, elMin: 16, elMax: 88, azMin: -Infinity, azMax: Infinity, zoom: [.4, 1.3] } : { para: [0, .42, 0], cabe: [7.5, 6.9], az: 0, el: 4, elMin: -8, elMax: 22, azMin: -22, azMax: 22, zoom: [.35, 1.15] }, ms);
    const poeAnos = v => { anos = v; orb.forEach(g => { const a = g.p.a * G + V2 * v / g.p.ano; g.position.set(Math.cos(a) * g.p.O, 0, -Math.sin(a) * g.p.O); g.luz(g.position.clone().negate().normalize()); }); cintura.rotation.y = V2 * v / 4.6; };
    const cartao = p => modo === 'tamanhos' ? `**${p.nome}**: ${num(p.km)} km de diâmetro, ${p.comp}.` : `**${p.nome}** (${p.n}.º): ${p.n < 5 ? 'rochoso' : 'gasoso'}, média ${num(p.c)} °C.\nTranslação ${p.tr}, rotação ${p.ro}.`;
    const diz = () => info.poe(sel ? cartao(POR[sel]) : modo === 'tamanhos' ? 'Tamanhos à escala; as distâncias não. Toca num planeta.' : cometaOn ? 'O **cometa** é gelo e poeira. Ganha cauda ao chegar perto do Sol.' : anos < .05 ? 'Toca num planeta ou faz passar os anos.\n(Distâncias e tamanhos encolhidos.)' : `**${fmt(anos)} ${fmt(anos) === '1' ? 'ano' : 'anos'}** da Terra. Voltas ao Sol:\n${(modo === 'perto' ? ['mercurio', 'venus', 'marte'] : ['terra', 'jupiter', 'saturno']).map(k => `${POR[k].nome} ${fmt(anos / POR[k].ano)}`).join('; ')}.`);
    const poeNomes = () => { const o = modo !== 'tamanhos'; rot.forEach((r, i) => r.ve(o && nomes && (!i || (modo === 'perto' ? i < 6 : i > 5)) && !(sel && i > 1 && PL[i - 2].id === sel))); rT.forEach((r, i) => r.ve(!o && (!i || nomes) && !(sel && i && PL[i - 1].id === sel))); bNomes.classList.toggle('on', nomes); };
    // as Terras ficam à frente do planeta, mas encolhidas na conta certa para se verem do tamanho que têm ao lado dele
    const poeMini = g => { const C = P.camara.position, f = 1 - (g.r + .16) / C.distanceTo(g.position); mini.position.copy(g.position).sub(C).multiplyScalar(f).add(C); mini.scale.setScalar(f); };
    const marca = id => {
      sel = id; const o = modo !== 'tamanhos', g = id && (o ? orb : fila).find(x => x.p.id === id); aro.visible = !!g; rSel.ve(!!g); mini.visible = false; if (g) { (o ? ceu : esc).add(aro); rSel.onde = g; rSel.raio = o ? larg(g) * 1.3 : g.r * 1.04; rSel.poe(g.p.nome); aro.userData.g = g; aros[0].visible = g.r < .5; aros[1].visible = g.r >= .5; }
      if (g && !o && g.p.T) { const n = g.p.T, r = fila[2].r, eu = ++voltas; mini.visible = true; mini.children.forEach((m, i) => { m.visible = i < n; m.position.set((i - (n - 1) / 2) * r * 2.02, 0, 0); }); poeMini(g); mini.children.slice(0, n).forEach((m, i) => { m.scale.setScalar(.001); P.anima(260 + i * 90, k => { if (eu === voltas) m.scale.setScalar(Math.max(.001, r * limita((k * (260 + i * 90) - i * 90) / 260, 0, 1))); }, 'linear'); }); }
      poeNomes(); diz();
    };
    const para = () => { anda = false; bAnda.classList.remove('on'); }, liga = () => { if (anos >= MAX - .05) { poeAnos(0); regua.poe(0); } anda = true; bAnda.classList.add('on'); if (sel) marca(null); };
    const muda = (m, ms = 900) => { modo = m; const o = m !== 'tamanhos'; ceu.visible = o; esc.visible = !o; orb.forEach(g => { g.visible = g.orbita.visible = m === 'todos' || g.p.n < 5; g.pega.scale.setScalar(m === 'todos' ? (g.p.n < 5 ? 1.1 : .95 / Math.max(.37, g.r * 1.15)) : 1); }); regua.style.display = o ? '' : 'none'; bAnda.style.display = bCom.style.display = o ? '' : 'none'; escolhe.poe(m); if (!o) para(); marca(null); olha(ms); };
    const poeCom = v => { cometaOn = v; cometa.visible = v; bCom.classList.toggle('on', v); if (v) { tc = 8; if (modo !== 'perto') muda('perto'); else marca(null); } diz(); };
    const escolhe = ui.escolha({ ops: [['perto', 'Perto do Sol'], ['todos', 'Todos'], ['tamanhos', 'Tamanhos']], valor: 'perto', f: m => { if (cometaOn && m !== 'perto') poeCom(false); muda(m); } });
    const regua = ui.regua({ t: 'Anos da Terra', min: 0, max: MAX, passo: .1, valor: 0, f: v => { para(); if (sel) marca(null); poeAnos(v); diz(); }, fmt: fmt });
    const [bAnda, bCom, bNomes] = ui.botoes([{ t: 'Andar', i: 'play', f: () => { anda ? para() : liga(); diz(); } }, { t: 'Cometa', i: 'brilho', f: () => poeCom(!cometaOn) }, { t: 'Nomes', i: 'olho', on: true, f: () => { nomes = !nomes; poeNomes(); } }]).lista;
    P.toca([...orb, ...fila].map(g => g.pega), o => { const g = [...orb, ...fila].find(x => x.pega === o); marca(sel === g.p.id ? null : g.p.id); });
    P.cada((dt, t) => {
      if (anda) { const v = Math.min(MAX, anos + dt * (modo === 'perto' ? .22 : .9)); poeAnos(v); regua.poe(Math.round(v * 10) / 10); diz(); if (v >= MAX) para(); }
      for (const g of modo === 'tamanhos' ? fila : orb) g.corpo.rotation.y += dt * g.p.g * .45; sol.children[0].rotation.y += dt * .06; if (cometaOn) { tc += dt; poeCometa(); }
      if (mini.visible) poeMini(aro.userData.g);
      if (aro.visible) { const g = aro.userData.g, o = modo !== 'tamanhos'; aro.position.copy(g.position); aro.scale.setScalar((o ? g.r * (g.p.id === 'saturno' ? 2.45 : 1.35) + .05 : g.r * 1.12 + .06) * (1 + Math.sin(t * 4) * .03)); aro.rotation.x = o ? -Math.PI / 2 : 0; }
    });
    poeAnos(0); poeCometa(); muda('perto', 0);
    const comeca = (m, o = {}) => () => { if (cometaOn && !o.cometa) poeCom(false); para(); nomes = o.nomes ?? true; muda(m, 700); poeAnos(o.anos ?? anos); regua.poe(Math.round(anos * 10) / 10); if (o.cometa) poeCom(true); poeNomes(); diz(); };
    return {
      marca, muda, poeAnos, poeCom, get estado() { return { modo, anos, sel, cometaOn }; }, desafios: [
        { texto: 'Os nomes estão escondidos. Toca em **Marte**. (Meu Vizinho Tem **M**uitos Jogos…)', prepara: comeca('perto', { nomes: false, anos: 0 }), feito: () => sel === 'marte', resolve: () => marca('marte'), depois: 'Marte é o **quarto** a contar do Sol e o último dos rochosos. Logo a seguir fica a cintura de asteroides.' },
        { texto: 'Faz passar **12 anos** da Terra. Que planeta dá só **uma** volta ao Sol?', pergunta: true, ops: ['Marte', 'Júpiter', 'Saturno'], certa: 1, prepara: comeca('todos', { anos: 0 }), depois: 'É **Júpiter**: 11,9 anos por volta. Mercúrio já deu quase 50 voltas e Saturno nem meia. Quanto **mais longe do Sol**, maior é a translação.' },
        { texto: 'Segue o **cometa**. Para onde aponta a cauda?', pergunta: true, ops: ['Para o Sol', 'Para trás, como o fumo de um comboio', 'Para o lado contrário ao Sol'], certa: 2, prepara: comeca('perto', { cometa: true, nomes: false, anos: 0 }), depois: 'Aponta sempre para o lado **contrário ao Sol**. Quando o cometa se afasta, a cauda até vai à frente dele.' },
        { texto: 'Estes tamanhos estão à escala. Toca no **maior dos rochosos**.', prepara: comeca('tamanhos', { nomes: false }), feito: () => modo === 'tamanhos' && sel === 'terra', resolve: () => marca('terra'), depois: 'É a **Terra**, e mesmo assim parece um berlinde ao pé dos gasosos: cabem 11 no diâmetro de Júpiter.' },
        { texto: 'Mercúrio é o mais perto do Sol. É também o **mais quente**?', pergunta: true, ops: ['Sim, porque está mais perto', 'Não: é Vénus', 'Não: é Júpiter'], certa: 1, prepara: comeca('perto', { anos: 0 }), depois: 'O mais quente é **Vénus**, com cerca de 464 °C. A atmosfera densa causa um **efeito de estufa** muito forte. Em Mercúrio, a média é 167 °C.' }],
      destruir: largaPeles,
    };
  },
};
