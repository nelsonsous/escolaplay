// A clareira: quatro marcos, um em cada ponto cardeal, e uma bússola cuja agulha aponta sempre para norte.
import { T } from '../tres/motor.js';
import { em, grupo, caixa, esfera, cilindro, cone, toro, forma, texto, nuvem, boneco, mat } from '../tres/pecas3.js';

const G = Math.PI / 180, dobra = a => ((a % 360) + 540) % 360 - 180;
const RUMOS = ['norte', 'nordeste', 'este', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'];
const MARCOS = [{ id: 'montanha', n: 'a montanha', h: 0, p: 'norte' }, { id: 'moinho', n: 'o moinho', h: 90, p: 'este' }, { id: 'tenda', n: 'a tenda', h: 180, p: 'sul' }, { id: 'arvore', n: 'a árvore', h: 270, p: 'oeste' }];

export default {
  async criar(P, ui) {
    P.olha({ para: [0, .1, 0], cabe: [7.3, 8], az: -150, el: 44, elMin: 36, elMax: 64, zoom: [.8, 1.25] });
    // o chão: relva e quatro caminhos
    P.poe(em(cilindro(4.7, .5, 'terra', { bis: .12, n: 72 }), 0, -.55, 0), em(cilindro(4.62, .12, 'relva', { bis: .05, n: 72, rug: .8, verniz: 0 }), 0, -.11, 0));
    P.poe(em(caixa(.5, .02, 5.2, 'areia', { r: .008 }), 0, .014, 0), em(caixa(5.2, .02, .5, 'areia', { r: .008 }), 0, .018, 0), em(cilindro(.8, .03, 'areia'), 0, 0, 0));
    // norte: montanha com neve
    const montanha = grupo(cone(1.3, 2.1, '#8C9BB5', { n: 9, bis: .04 }), em(cone(.53, .86, 'branco', { n: 9, bis: .02 }), 0, 1.27, 0), em(cone(.8, 1.25, '#A7B4C9', { n: 8, bis: .03 }), .85, 0, .2));
    // este: moinho
    const pas = grupo([0, 1, 2, 3].map(i => grupo(em(caixa(.08, 1, .05, 'madeirae'), 0, .5, 0), em(caixa(.3, .72, .04, 'branco'), .15, .62, 0))).map((g, i) => (g.rotation.z = i * Math.PI / 2, g)), em(esfera(.11, 'amarelo'), 0, 0, .05));
    const moinho = grupo(cilindro(.66, 1.55, 'creme', { r2: .44 }), em(cone(.6, .62, 'coral', { bis: .03 }), 0, 1.53, 0), em(caixa(.3, .48, .08, 'azul', { r: .03 }), 0, .25, .6), em(pas, 0, 1.45, .68));
    // sul: tenda
    const tenda = grupo(cone(1.02, 1.6, 'laranja', { n: 8, bis: .03 }), em(forma([[-.34, 0], [.34, 0], [0, .88]], .07, '#7A3E10', { r: .01 }), 0, .01, .86, { rot: [-30, 0, 0] }), [-1, 1].map(l => em(cilindro(.028, .55, 'madeirae'), l * .03, 1.42, 0, { rot: [0, 0, l * 22] })), em(forma([[0, 0], [.42, .13], [0, .28]], .04, 'violeta', { r: .01 }), -.18, 1.72, 0), em(caixa(.34, .22, .3, 'azul'), 1.15, .11, .55));
    // oeste: macieira
    const arv = grupo(cilindro(.24, .9, 'madeira', { r2: .17 }), [[0, 1.45, 0, .72], [.55, 1.15, .1, .46], [-.55, 1.18, -.05, .48], [.1, 1.95, -.05, .46]].map(([x, y, z, r]) => em(esfera(r, 'verde', { n: 24 }), x, y, z)), [[.3, 1.7, .62], [-.45, 1.45, .48], [.75, 1.1, .46], [-.1, 1.15, .68], [-.8, 1.05, .35], [.45, 2.1, .3], [0, 1.6, -.74], [-.5, 1.9, -.2], [.9, 1.35, -.15]].map(([x, y, z]) => em(esfera(.11, 'coral', { n: 12 }), x, y, z)));
    const objs = { montanha, moinho, tenda, arvore: arv };
    for (const m of MARCOS) { const o = objs[m.id], a = m.h * G; o.position.set(Math.sin(a) * 2.9, 0, -Math.cos(a) * 2.9); o.rotation.y = -a; o.scale.setScalar(m.id === 'arvore' ? .9 : 1); o.userData.marco = m; P.poe(o); }
    // arbustos, pedras, flores e nuvens
    for (let i = 0; i < 20; i++) { const a = (i * 18 + 9) * G, r = 4 + (i % 3) * .14; if (i % 5 < 3) P.poe(em(grupo(em(esfera(.24, '#4FBF63', { n: 14 }), 0, .15, 0), em(esfera(.17, '#4FBF63', { n: 12 }), .24, .09, .05)), Math.sin(a) * r, 0, -Math.cos(a) * r)); else P.poe(em(esfera(.17, 'cinza', { n: 12, esc: [1.2, .7, 1] }), Math.sin(a) * r, .06, -Math.cos(a) * r)); }
    [[38, 2.2, 'rosa'], [55, 2.9, 'amarelo'], [130, 2.4, 'branco'], [220, 2.2, 'violeta'], [240, 3, 'amarelo'], [315, 2.3, 'coral'], [330, 3.1, 'branco']].forEach(([g, r, c]) => P.poe(em(grupo([0, 1, 2].map(i => em(esfera(.07, c, { n: 8 }), Math.cos(i * 2.1) * .14, .06, Math.sin(i * 2.1) * .14))), Math.sin(g * G) * r, 0, -Math.cos(g * G) * r)));
    for (const [a, r, y] of [[30, 6, 3.2], [150, 6.4, 3.6], [255, 6.2, 3.1], [320, 6.6, 3.8]]) P.poe(em(nuvem(.55), Math.sin(a * G) * r, y, -Math.cos(a * G) * r));
    // o explorador, visto de costas
    const expl = grupo(boneco(1, { corpo: 'azul' }), em(cilindro(.33, .045, 'ocre'), 0, .96, 0), em(esfera(.2, 'ocre', { esc: [1, .75, 1] }), 0, 1.01, 0), em(toro(.19, .03, 'coral'), 0, 1.0, 0, { rot: [90, 0, 0] }), em(caixa(.34, .36, .2, 'coral', { r: .08 }), 0, .4, -.27), em(caixa(.26, .13, .06, 'amarelo', { r: .03 }), 0, .34, -.39), [-1, 1].map(l => em(caixa(.16, .1, .24, 'tinta', { r: .04 }), l * .13, .05, .06)));
    expl.scale.setScalar(1.35); P.poe(expl);
    // o sol
    const sol = grupo(esfera(.36, 'amarelo', { emis: .85 }), Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return em(caixa(.07, .22, .07, 'laranja', { emis: .6 }), Math.cos(a) * .55, Math.sin(a) * .55, 0, { rot: [0, 0, a / G - 90] }); })); sol.traverse(o => { o.castShadow = o.receiveShadow = false; }); P.poe(sol);
    // a bússola, presa à câmara
    const agulha = grupo(forma([[-.13, 0], [.13, 0], [0, .62]], .07, 'coral', { r: .015 }), forma([[-.13, 0], [0, -.62], [.13, 0]], .07, 'azulc', { r: .015 }));
    const rosa = grupo([['N', 0, 'coral'], ['E', 90, 'tinta'], ['S', 180, 'tinta'], ['O', 270, 'tinta']].map(([t, a, c]) => { const l = texto(t, .34, c, { a: .05 }), g = grupo(em(l, 0, -.13, 0)); g.position.set(Math.sin(a * G) * .74, Math.cos(a * G) * .74, .07); g.userData.letra = true; return g; }), Array.from({ length: 4 }, (_, i) => { const a = (45 + i * 90) * G; return em(esfera(.035, 'cinza', { n: 10 }), Math.sin(a) * .76, Math.cos(a) * .76, .07); }), em(agulha, 0, 0, .1));
    const busso = grupo(em(cilindro(1.14, .2, 'laranja', { bis: .08, n: 56 }), 0, 0, -.2, { rot: [90, 0, 0] }), em(cilindro(.98, .05, 'branco', { bis: .015, n: 56, emis: .18 }), 0, 0, -.02, { rot: [90, 0, 0] }), em(toro(1.05, .08, 'laranja'), 0, 0, .03), rosa, em(cilindro(.09, .08, 'amarelo'), 0, 0, .14, { rot: [90, 0, 0] }), em(forma([[-.14, 0], [.14, 0], [0, -.2]], .08, 'tinta', { r: .015 }), 0, 1.2, .02));
    busso.traverse(o => { o.castShadow = false; o.receiveShadow = false; }); P.camara.add(busso);

    let a = -150, rumo = 150, pend = null, ag = 150, va = 0, parado = 0, nomes = false, tocou = null, hora = .5;
    const info = ui.info('');
    const rots = MARCOS.map(m => { const o = objs[m.id], r = P.rotulo(`**${m.p[0].toUpperCase() + m.p.slice(1)}**`, new T.Vector3(o.position.x * .84, m.id === 'arvore' ? 2.5 : 2.3, o.position.z * .84)); return r.ve(false); }), nomeM = P.rotulo('', new T.Vector3(), { cls: 'forte' }).ve(false);
    const diz = () => { if (!nomes) return info.poe('Arrasta para te virares. A agulha vermelha aponta para o **norte**.'); const i = Math.round(((rumo + 360) % 360) / 45) % 8; info.poe(`À tua frente: **${RUMOS[i]}**. À tua direita: **${RUMOS[(i + 2) % 8]}**.`); };
    const roda = (para, ms = 700) => { const alvo = a + dobra(-para - a); pend = alvo; P.olha({ az: alvo }, ms); };
    const vira = l => { const base = pend ?? a, alvo = Math.round(base / 90) * 90 - l * 90; pend = alvo; P.olha({ az: alvo }, 600); P.som('escolhe'); };
    function ceu(t) {
      hora = t; const br = (90 + 180 * t) * G, alt = Math.sin(Math.PI * t); sol.position.set(Math.sin(br) * 4.4, .55 + alt * 4.5, -Math.cos(br) * 4.4);
      P.luz({ de: [Math.sin(br) * 7, 5 + alt * 6, -Math.cos(br) * 7], cor: alt < .45 ? '#FFE0B5' : '#FFF9F0' });
      if (t < .3) P.fundo('#FFE7C2', '#C4EFD0'); else if (t > .7) P.fundo('#FFC39A', '#C9E4C0'); else P.fundo('#D6F6E4', '#A4E6BC');
    }
    const bot = ui.botoes([{ t: 'Esquerda', f: () => vira(-1) }, { t: 'Direita', f: () => vira(1) }, { t: 'Nomes', i: 'olho', f: () => poeNomes(!nomes) }]);
    const poeNomes = v => { nomes = v; bot.lista[2].classList.toggle('on', v); rots.forEach(r => r.ve(v)); diz(); };
    const rsol = ui.regua({ t: 'Sol', min: 0, max: 10, valor: 5, f: v => { ceu(v / 10); info.poe(v < 3 ? 'De manhã, o Sol está do lado **este**: é aí que nasce.' : v > 7 ? 'Ao fim do dia, o Sol está do lado **oeste**: é aí que se põe.' : 'Ao meio-dia, o Sol está do lado **sul**.'); }, fmt: v => v < 3 ? 'manhã' : v > 7 ? 'tarde' : 'meio-dia' });
    function toca(o) {
      const m = o.userData.marco; tocou = m.id; nomeM.onde.set(o.position.x, 1.9, o.position.z); nomeM.poe(m.n).ve(true); info.poe(`Essa é **${m.n}**.`.replace('Essa é **o ', 'Esse é **o ')); P.som('pop');
      const s = o.scale.clone(); P.anima(320, k => o.scale.copy(s).multiplyScalar(1 + Math.sin(Math.PI * k) * .08));
    }
    P.toca(Object.values(objs), toca);
    // arrastar no ecrã roda a câmara, e virar a câmara é virar o explorador
    const tmp = new T.Vector3();
    P.cada((dt, t) => {
      const c = P.camara, novo = Math.atan2(c.position.x, c.position.z) / G, d = dobra(novo - a); a += d; rumo = dobra(-a); parado = Math.abs(d) < .6 ? parado + dt : 0;
      if (pend != null && Math.abs(a - pend) < 1) pend = null;
      rots.forEach((r, i) => r.ve(nomes && Math.abs(dobra(rumo - MARCOS[i].h)) < 135)); // o que está atrás de quem olha fica tapado pela bússola
      expl.rotation.y = Math.PI - rumo * G; sol.visible = sol.position.x * c.position.x + sol.position.z * c.position.z < 14; // o sol atrás de quem olha não se vê pas.rotation.z = -t * 1.3;
      // a agulha tem inércia: passa um pouco do sítio e volta
      const passo = Math.min(dt, .1) / 3; for (let i = 0; i < 3; i++) { va += (dobra(rumo - ag) * 38 - va * 6.5) * passo; ag += va * passo; }
      rosa.rotation.z = ag * G; rosa.children.forEach(o => { if (o.userData.letra) o.rotation.z = -ag * G; });
      // a bússola fica em baixo, no ecrã
      const D = 3; tmp.set(1, 0, .5).applyMatrix4(c.projectionMatrixInverse); const mx = Math.abs(tmp.x * D / tmp.z); tmp.set(0, 1, .5).applyMatrix4(c.projectionMatrixInverse); const cima = tmp.y * D / -tmp.z; tmp.set(0, -1, .5).applyMatrix4(c.projectionMatrixInverse); const baixo = tmp.y * D / -tmp.z;
      const r = Math.min(mx * .34, (cima - baixo) * .13); busso.scale.setScalar(r); busso.position.set(0, baixo + r * 1.32, -D); busso.rotation.x = -.45;
      if (nomes && Math.abs(d) > .1) diz();
    });
    ceu(.5); poeNomes(false);
    const inicio = para => () => { tocou = null; parado = 0; nomeM.ve(false); poeNomes(false); roda(para, 500); };
    const olha = h => parado > .7 && Math.abs(dobra(rumo - h)) < 14;
    const espera = async h => { roda(h, 300); await P.anima(400, () => {}); parado = 1; };
    return {
      roda, vira, poeNomes, ceu, toca: id => toca(objs[id]), get rumo() { return rumo; },
      desafios: [
        { texto: 'Vira-te para o **norte**. Segue a agulha vermelha da bússola.', prepara: inicio(150), feito: () => olha(0), resolve: () => espera(0), depois: 'Agora o **norte** está à tua frente. A agulha aponta sempre para lá.' },
        { texto: 'Que marco fica a **este**? Toca nele ou vira-te para ele.', prepara: inicio(0), feito: () => tocou === 'moinho' || olha(90), resolve: () => toca(moinho), depois: 'O **moinho** fica a este. Com o norte à frente, o este está à tua direita.' },
        { texto: 'E que marco fica a **oeste**?', prepara: inicio(0), feito: () => tocou === 'arvore' || olha(270), resolve: () => toca(arv), depois: 'A **árvore** fica a oeste. É onde o Sol se põe.' },
        { texto: 'Estás de **costas para o norte**. O que tens à tua **direita**?', pergunta: true, ops: ['O moinho', 'A árvore', 'A montanha'], certa: 1, prepara: inicio(0), depois: 'De costas para o norte, olhas para sul. À direita fica o **oeste**: a árvore.' },
      ],
    };
  },
};
