// Bancada de separação: limalha de ferro, areia e sal num gobelé. Cada técnica aproveita uma diferença.
import { T } from '../tres/motor.js';
import { grupo, em, caixa, esfera, cilindro, toro, torno, tubo, mat, vidro } from '../tres/pecas3.js';
import { jorro } from '../tres/jorro.js';
import { gobele, quadro, escreve, redondo } from './pecas-fq.js';

const R = .82, ALTO = 1.75, AREIA = '#E4AE55', SAL = '#FFFFFF', FERRO = '#3B404B', AGUA = '#9FDCF8', SALGADA = '#7CCBEF';
const FR = [['ferro', 'ferro'], ['areia', 'areia'], ['sal', 'sal'], ['agua', 'água']], FX = i => (i - 1.5) * .82;

export default {
  async criar(P, ui) {
    P.fundo('#BBA6FF', '#EFE9FF'); P.chao('#D5C8FF', 3).position.y -= .01;
    const perto = { para: [0, .9, .5], cabe: [3.9, 3.6] }, longe = { para: [0, 1.9, .3], cabe: [3.9, 5.4] };
    P.olha({ ...perto, az: 0, el: 30, elMin: 12, elMax: 50, azMin: -30, azMax: 30 });
    await document.fonts?.load?.('800 40px Grand').catch(() => {});
    const metal = mat('#AEB8C9', { metal: .8, rug: .3 });
    const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), S = new T.Vector3();
    let sem = 5; const al = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
    /** Monte de grãos dentro de um recipiente; ordem de baixo para cima. */
    function graos(n, geo, material, raio, y0, alto) {
      const m = new T.InstancedMesh(geo, material, n); m.frustumCulled = false; m.castShadow = true;
      m.casa = Array.from({ length: n }, () => { const a = al() * 6.283, r = Math.sqrt(al()) * raio, y = y0 + al() * alto * (1 - (r / raio) ** 2 * .6); return { p: new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), e: [al() * 6, al() * 6, al() * 6], s: .7 + al() * .6, k: al() }; });
      m.poe = (i, p, s) => { const g = m.casa[i]; Q.setFromEuler(E.set(...g.e)); m.setMatrixAt(i, M.compose(p, Q, S.setScalar(s ?? g.s))); m.instanceMatrix.needsUpdate = true; };
      m.arruma = (esc = 1) => { m.casa.forEach((g, i) => m.poe(i, g.p, g.s * esc)); m.visible = esc > 0; }; m.arruma(); return m;
    }
    const gAreia = () => new T.IcosahedronGeometry(.062, 0), gSal = () => new T.BoxGeometry(.085, .085, .085), gFerro = () => new T.BoxGeometry(.15, .034, .034);
    const mAreia = mat(AREIA, { rug: .9, verniz: 0 }), mSal = mat(SAL, { rug: .25, emis: .12 }), mFerro = mat(FERRO, { metal: .7, rug: .35 });
    // gobelé com a mistura
    const b1 = gobele(R, ALTO, { marcas: 4 }), casa = new T.Vector3(0, 0, 0); P.poe(b1);
    const areia = graos(330, gAreia(), mAreia, R * .84, .1, .5), sal = graos(90, gSal(), mSal, R * .82, .2, .5), ferro = graos(80, gFerro(), mFerro, R * .82, .24, .5); b1.add(areia, sal, ferro);
    const b2 = gobele(.66, 1.25, { marcas: 4 }); b2.visible = false; P.poe(b2);
    // frascos
    const frascos = FR.map(([id, n], i) => {
      const g = grupo(); g.position.set(FX(i), 0, 1.78); P.poe(g);
      const vd = cilindro(.34, .62, vidro('gelo', .22), { bis: .06 }); vd.renderOrder = 3; g.add(vd, em(toro(.34, .022, mat('branco', { alfa: .8 })), 0, .62, 0, { rot: [90, 0, 0] }));
      const rot = quadro(.6, .2, (c, w, h) => { c.fillStyle = '#fff'; redondo(c, 2, 2, w - 4, h - 4, 14); escreve(c, n, w / 2, h / 2 + 2, h * .72, '#6B3FE0'); }, { px: 300 }); rot.position.set(0, .17, .375); rot.renderOrder = 6; g.add(rot);
      let cheio; if (id === 'agua') { cheio = cilindro(.31, .42, mat(AGUA, { alfa: .8 })); cheio.position.y = .04; } else { cheio = graos(id === 'areia' ? 130 : 60, id === 'areia' ? gAreia() : id === 'sal' ? gSal() : gFerro(), id === 'areia' ? mAreia : id === 'sal' ? mSal : mFerro, .27, .07, .3); }
      cheio.visible = false; g.add(cheio); const f = { id, g, cheio, tem: false }; return f;
    });
    const F = Object.fromEntries(frascos.map(f => [f.id, f]));
    // limalha que fica presa na areia, quando se filtra antes de usar o íman
    const sujo = graos(34, gFerro(), mFerro, .26, .34, .1); sujo.visible = false; F.areia.g.add(sujo);
    // ——— aparelhos ———
    const iman = grupo(), arco = toro(.34, .13, '#F0454F', { arco: 180 }); arco.position.y = .42; iman.add(arco); for (const x of [-.34, .34]) iman.add(em(cilindro(.13, .26, '#F0454F'), x, .17, 0), em(cilindro(.133, .17, metal), x, 0, 0)); iman.visible = false; P.poe(iman);
    const funil = grupo(), v2 = vidro('gelo', .26), corpoF = torno([[.09, 0], [.1, .45], [.66, 1.05], [.7, 1.07]], v2, { suave: false, n: 48 }), papel = torno([[.03, .46], [.6, 1.1], [.63, 1.1]], mat('#FFFDF4', { alfa: .72, duplo: true, rug: .9 }), { suave: false, n: 40 }); corpoF.renderOrder = 5; papel.renderOrder = 4; papel.castShadow = false;
    const retido = graos(170, gAreia(), mAreia, .34, .62, .2); retido.casa.forEach(g => { const r = Math.hypot(g.p.x, g.p.z); g.p.y = .56 + r * .95 + al() * .09; }); retido.arruma(0);
    funil.add(corpoF, papel, retido, em(toro(.42, .04, metal), 0, .78, 0, { rot: [90, 0, 0] }), tubo([[-.42, .78, 0], [-1.05, .78, 0]], .045, metal), em(cilindro(.05, 3.05, metal), -1.05, -1.3, -.02), em(caixa(.6, .1, .55, 'cinzae'), -1.05, -1.27, 0)); funil.position.set(0, 1.3, 0); funil.visible = false; P.poe(funil);
    const peneira = grupo(toro(.7, .07, 'madeira', { n: 40 }), ...[-.45, -.15, .15, .45].flatMap(x => { const l = 2 * Math.sqrt(.49 - x * x); return [em(caixa(.022, l, .022, metal), x, 0, 0), em(caixa(l, .022, .022, metal), 0, x, 0)]; })); peneira.rotation.x = Math.PI / 2; const pen = grupo(peneira, em(cilindro(.07, .5, 'madeira'), .7, 0, 0, { rot: [0, 0, -90] })); pen.visible = false; P.poe(pen);
    const bico = grupo(cilindro(.3, .08, 'cinzae'), em(cilindro(.09, .22, '#9AA5BA'), 0, .05, 0)), chama = grupo(em(esfera(.11, '#FF9F1C', { emis: .9, esc: [1, 1.7, 1] }), 0, .16, 0), em(esfera(.06, '#FFE58A', { emis: 1, esc: [1, 1.6, 1] }), 0, .12, .07)); chama.position.y = .27; chama.scale.setScalar(1.8); const tripe = grupo(em(toro(.62, .045, metal), 0, .66, 0, { rot: [90, 0, 0] }), ...[0, 1, 2].map(i => em(cilindro(.035, .66, metal), Math.cos(i * 2.1 + 1) * .62, 0, Math.sin(i * 2.1 + 1) * .62))), lume = grupo(bico, chama, tripe); lume.visible = false; P.poe(lume);
    const jarro = grupo(torno([[0, 0], [.28, 0], [.34, .08], [.34, .56], [.28, .66], [.34, .74]], vidro('gelo', .3), { suave: false }), em(cilindro(.3, .4, mat(AGUA, { alfa: .8 })), 0, .03, 0), em(toro(.18, .045, 'violeta', { arco: 200 }), .35, .4, 0, { rot: [0, 0, -100] })); jarro.visible = false; P.poe(jarro);
    const condensador = grupo(tubo([[0, 2.75, 0], [.05, 3.2, 0], [.55, 3.3, 0], [1.3, 2.3, 0], [1.42, 1.55, 0]], .075, vidro('gelo', .45)), tubo([[.62, 3.2, 0], [1.22, 2.42, 0]], .17, vidro('#8FD4FA', .4)), em(cilindro(.5, .14, 'madeira'), 0, 2.62, 0)); condensador.visible = false; P.poe(condensador);
    const fio = new T.Mesh(new T.CylinderGeometry(.04, .055, 1, 10), mat(AGUA, { alfa: .85 })); fio.visible = false; fio.renderOrder = 2; P.poe(fio);
    const liga = (de, ate) => { fio.visible = true; V.subVectors(ate, de); fio.position.copy(de).addScaledVector(V, .5); fio.scale.y = V.length(); fio.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), V.normalize()); };
    const vapor = jorro(P, { n: 40, r: .09, taxa: 0, material: mat('branco', { alfa: .5, unico: true, rug: 1 }), nasce: p => Object.assign(p, { x: (Math.random() - .5) * .9, z: (Math.random() - .5) * .9, y: vapor.y, vy: .7 + Math.random() * .3, vida: 1.5, s: .7 + Math.random() }) });
    const chuva = jorro(P, { n: 80, geo: new T.IcosahedronGeometry(.05, 0), c: 'branco', taxa: 0, nasce: p => { const a = Math.random() * 6.28, r = Math.random() * .55; Object.assign(p, { x: Math.cos(a) * r, z: Math.sin(a) * r, y: 2.3, vy: -1, g: -3, vida: .65, s: .7 + Math.random() * .6, c: [AREIA, AREIA, SAL, '#5B6172'][Math.random() * 4 | 0] }); } });
    // ——— estado ———
    let e, ocupado = false, nada = 0, ult = '';
    const info = ui.info('');
    const temSolido = () => e.ferro || e.areia || e.sal;
    const nomes = () => [e.ferro && 'limalha de ferro', e.areia && 'areia', e.sal && 'sal', e.agua && 'água'].filter(Boolean);
    const lista = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l.at(-1) : l[0] || 'nada';
    const diz = t => { if (t) ult = t; const n = nomes(); info.poe(ult || `No gobelé: **${lista(n)}**. Que diferença podes aproveitar?`); };
    const cor = () => e.sal && e.agua ? SALGADA : AGUA;
    const assenta = () => {
      areia.arruma(e.areia ? 1 : 0); ferro.arruma(e.ferro ? 1 : 0); sal.arruma(e.sal && !e.agua ? 1 : 0); b1.position.copy(casa); b1.rotation.set(0, 0, 0); b1.visible = true; b1.enche(e.agua ? .62 : 0).pinta(cor(), e.sal ? .36 : .3);
    };
    const repoe = () => {
      e = { ferro: true, areia: true, sal: true, agua: false }; nada = 0; ult = ''; for (const f of frascos) { f.tem = false; f.cheio.visible = false; f.g.scale.setScalar(1); } sujo.visible = false; F.ferro.suja = false; assenta(); diz();
    };
    const enche = (id, ms = 500) => { const f = F[id]; f.tem = true; f.cheio.visible = true; if (f.cheio.arruma) f.cheio.arruma(); P.som('certo'); P.anima(ms, k => f.g.scale.setScalar(1 + .18 * Math.sin(Math.PI * k)), 'linear'); };
    const semEfeito = t => { nada++; P.som('quase'); diz(`**Não separou nada.** ${t}`); };
    const roda = (o, a) => { o.rotation.z = a; };
    // ——— técnicas ———
    const TEC = {
      async iman() {
        const doFrasco = !e.ferro && sujo.visible;
        if (!e.ferro && !doFrasco) return semEfeito(temSolido() || e.agua ? `O íman só atrai o ferro, e ${F.ferro.tem ? 'já não há ferro na mistura' : 'aqui não há'}.` : 'Já não há nada para atrair.');
        diz('O íman atrai o **ferro**: aproveita o magnetismo.'); const src = doFrasco ? sujo : ferro, base = doFrasco ? F.areia.g.position : casa, alvo = F.ferro.g.position;
        iman.visible = true; const cima = new T.Vector3(base.x, 2.6, base.z), baixo = new T.Vector3(base.x, doFrasco ? .75 : .98, base.z);
        await P.anima(600, k => iman.position.lerpVectors(cima, baixo, k));
        const presos = src.casa.map((g, i) => new T.Vector3((i % 2 ? .34 : -.34) + (g.k - .5) * .28, -.04 - (i % 5) * .03, ((i * 7) % 9 - 4) * .03));
        await P.anima(750, k => src.casa.forEach((g, i) => { const q = Math.min(1, Math.max(0, k * 1.7 - g.k * .7)); V.copy(iman.position).add(presos[i]).sub(base); src.poe(i, V.lerpVectors(g.p, V.clone(), q)); }), 'linear');
        const de = iman.position.clone(), a = new T.Vector3(alvo.x, .9, alvo.z);
        await P.anima(850, k => { iman.position.lerpVectors(de, a, k); iman.position.y += Math.sin(Math.PI * k) * 1.2; src.casa.forEach((g, i) => src.poe(i, V.copy(iman.position).add(presos[i]).sub(base))); });
        await P.anima(350, k => src.casa.forEach((g, i) => { V.copy(a).add(presos[i]); V.y -= k * .7; src.poe(i, V.sub(base)); }), 'entra');
        src.visible = false; if (doFrasco) F.ferro.suja = false; else e.ferro = false; enche('ferro'); const l = iman.position.clone(); await P.anima(300, k => { iman.position.y = l.y + k * 2.4; }); iman.visible = false; assenta(); diz();
      },
      async peneirar() {
        if (!temSolido()) return semEfeito('Não há sólidos para peneirar.');
        if (e.agua) return semEfeito('A peneira é para sólidos secos, e aqui há água.');
        diz('A peneirar…'); P.olha(longe, 500); pen.visible = true; chuva.taxa = 70;
        await P.anima(1700, k => pen.position.set(Math.sin(k * 40) * .12, 2.45, 0), 'linear'); chuva.taxa = 0; await P.anima(550, () => {}); pen.visible = false; P.olha(perto, 500);
        semEfeito('Os grãos têm **tamanhos parecidos**: passam todos pela rede.');
      },
      async agua() {
        if (e.agua) return semEfeito('A mistura já tem água.');
        if (!temSolido()) return semEfeito('O gobelé está vazio: juntar água não separa.');
        diz('A juntar água e a agitar…'); jarro.visible = true; const de = new T.Vector3(2.1, 2.9, 0), a = new T.Vector3(1.05, 2.25, 0);
        await P.anima(450, k => { jarro.position.lerpVectors(de, a, k); roda(jarro, 1.25 * k); }); P.som('pop'); const tinhaSal = e.sal; e.agua = true;
        await P.anima(1200, k => { b1.enche(.62 * k).pinta(cor(), .4); liga(new T.Vector3(.36, 2.36, 0), new T.Vector3(.3, b1.topo(), 0)); if (tinhaSal) sal.arruma(Math.max(0, 1 - k * 1.15)); areia.rotation.y = ferro.rotation.y = Math.sin(k * 9) * .5 * (1 - k); }, 'linear'); fio.visible = false;
        await P.anima(350, k => { jarro.position.lerpVectors(a, de, k); roda(jarro, 1.25 * (1 - k)); }); jarro.visible = false; assenta();
        diz(tinhaSal ? `O **sal dissolveu-se** (deixou de se ver). ${e.areia ? 'A areia não se dissolve.' : ''}` : 'Juntaste água.');
      },
      async filtrar() {
        if (!e.agua) return semEfeito(temSolido() ? 'A mistura está **seca**: sem um líquido, nada atravessa o filtro.' : 'Não há nada para filtrar.');
        if (!e.areia && !e.ferro) return semEfeito(e.sal ? 'O sal está **dissolvido**: atravessa o filtro junto com a água.' : 'Só há água: não há nada para reter.');
        diz('O filtro retém o que **não se dissolveu**.'); P.olha(longe, 700); funil.visible = true; retido.arruma(0); const n0 = b1.nivel, alta = new T.Vector3(1.35, 2.75, 0);
        await P.anima(700, k => b1.position.lerpVectors(casa, alta, k)); b2.position.copy(casa); b2.visible = true; b2.enche(0).pinta(cor(), e.sal ? .5 : .38);
        await P.anima(350, k => roda(b1, 1.05 * k)); const temA = e.areia;
        await P.anima(2600, k => {
          b1.enche(n0 * (1 - k)); b2.enche(n0 * 1.1 * Math.max(0, k * 1.15 - .15)).pinta(cor(), e.sal ? .5 : .38);
          if (temA) { areia.casa.forEach((g, i) => areia.poe(i, g.p, g.k < k ? 0 : g.s)); retido.casa.forEach((g, i) => retido.poe(i, g.p, g.k < k ? g.s : 0)); retido.visible = true; }
          ferro.casa.forEach((g, i) => ferro.poe(i, g.p, e.ferro && g.k >= k ? g.s : 0));
          V.set(-Math.cos(1.05) * R * 1.05, Math.sin(-1.05) * -R * 0, 0); const boca = b1.localToWorld(new T.Vector3(R * -1.05, ALTO, 0)); if (k < .96) liga(boca, new T.Vector3(-.1, 2.15, 0)); else fio.visible = false;
        }, 'linear'); fio.visible = false;
        await P.anima(600, k => liga(new T.Vector3(0, 1.32, 0), new T.Vector3(0, b2.topo(), 0)), 'linear'); fio.visible = false;
        await P.anima(400, k => roda(b1, 1.05 * (1 - k))); b1.visible = false;
        const comFerro = e.ferro; e.ferro = false; if (temA) { e.areia = false; enche('areia'); } if (comFerro) { sujo.visible = true; sujo.arruma(); F.areia.tem = true; F.ferro.suja = true; P.som('pop'); }
        await P.anima(500, () => {}); funil.visible = false; b2.visible = false; assenta(); P.olha(perto, 600);
        diz(comFerro ? `No filtro ficou ${temA ? 'a **areia com a limalha** juntas: o íman ainda as separa' : 'a **limalha**'}.` : `**Resíduo:** areia. **Filtrado:** ${e.sal ? 'água salgada' : 'água'}.`);
        if (comFerro && !temA) { sujo.visible = false; F.ferro.suja = false; F.areia.tem = false; enche('ferro'); }
      },
      async decantar() {
        if (!e.agua) return semEfeito(temSolido() ? 'Decantar precisa de um **líquido** onde o sólido assente.' : 'Não há nada para decantar.');
        if (!e.areia && !e.ferro) return semEfeito(e.sal ? 'O sal está dissolvido: **não assenta** no fundo.' : 'Só há água: não há nada no fundo.');
        diz('O sólido assentou: verte-se o líquido com cuidado.'); P.olha(longe, 700); const n0 = b1.nivel, alta = new T.Vector3(.95, 1.95, 0), recebe = new T.Vector3(-.7, 0, 0);
        await P.anima(650, k => b1.position.lerpVectors(casa, alta, k)); b2.position.copy(recebe); b2.visible = true; b2.enche(0).pinta(cor(), e.sal ? .5 : .38);
        await P.anima(400, k => roda(b1, .9 * k));
        await P.anima(1900, k => { b1.enche(n0 * (1 - k * .92)); b2.enche(n0 * 1.2 * k).pinta(cor(), e.sal ? .5 : .38); liga(b1.localToWorld(new T.Vector3(-R * 1.05, ALTO, 0)), new T.Vector3(recebe.x, b2.topo(), 0)); }, 'linear'); fio.visible = false;
        await P.anima(400, k => roda(b1, .9 * (1 - k)));
        // o sólido vai para o frasco da areia e o líquido volta ao gobelé
        const comFerro = e.ferro, temA = e.areia; e.ferro = false; e.areia = false; if (temA) enche('areia'); if (comFerro) { if (temA) { sujo.visible = true; sujo.arruma(); F.ferro.suja = true; } else enche('ferro'); }
        areia.arruma(0); ferro.arruma(0); await P.anima(600, k => { b1.position.lerpVectors(alta, casa, k); }); b2.visible = false; assenta(); P.olha(perto, 600);
        diz(comFerro && temA ? 'Ficaram **areia e limalha** juntas no frasco: o íman ainda as separa.' : `Decantado: o sólido ficou de um lado e ${e.sal ? 'a água salgada' : 'a água'} do outro.`);
      },
      async evaporar(destila) {
        if (!e.agua) return semEfeito('Não há água para evaporar.');
        diz(destila ? 'A água ferve, o vapor **condensa** no tubo frio e cai no outro copo.' : 'A água ferve e vai para o ar.'); P.olha(longe, 700); const sobe = new T.Vector3(destila ? -.55 : 0, .72, 0), n0 = b1.nivel, rec = new T.Vector3(.87, 0, 0);
        await P.anima(600, k => b1.position.lerpVectors(casa, sobe, k)); lume.position.set(sobe.x, 0, 0); lume.visible = true;
        if (destila) { condensador.position.set(sobe.x, 0, 0); condensador.visible = true; b2.position.copy(rec); b2.scale.setScalar(.9); b2.visible = true; b2.enche(0).pinta(AGUA, .4); }
        const temSal = e.sal; P.som('chia');
        await P.anima(3200, k => { b1.enche(n0 * (1 - k)).pinta(cor(), .5); vapor.y = .72 + b1.topo(); vapor.taxa = destila || k > .93 ? 0 : 16; chama.scale.y = 1.8 + Math.sin(k * 90) * .25; if (temSal) sal.arruma(Math.max(0, k * 1.5 - .5)); if (destila) { b2.enche(n0 * 1.1 * Math.max(0, k * 1.2 - .2)).pinta(AGUA, .4); if (k > .15 && k < .97) liga(new T.Vector3(sobe.x + 1.42, 1.55, 0), new T.Vector3(sobe.x + 1.42, b2.topo(), 0)); else fio.visible = false; } }, 'linear'); vapor.taxa = 0; fio.visible = false;
        lume.visible = false; condensador.visible = false; e.agua = false;
        if (destila) enche('agua');
        const solidos = e.areia || e.ferro;
        if (temSal && !solidos) { e.sal = false; const a = F.sal.g.position; await P.anima(800, k => { sal.casa.forEach((g, i) => { const q = Math.min(1, Math.max(0, k * 1.6 - g.k * .6)); V.set(a.x, .3, a.z).sub(b1.position); V.lerpVectors(g.p, V.clone(), q); V.y += Math.sin(Math.PI * q) * 1.3; sal.poe(i, V); }); }, 'linear'); enche('sal'); }
        await P.anima(500, k => b1.position.lerpVectors(sobe, casa, k)); b2.visible = false; b2.scale.setScalar(1); assenta(); P.olha(perto, 600);
        diz(temSal && solidos ? `Só perdeste ${destila ? 'a água para o outro copo' : 'a água'}: o **sal ficou misturado** com o resto outra vez.` : temSal ? `Ficaram **cristais de sal**. ${destila ? 'E recuperaste a água.' : 'A água perdeu-se no ar.'}` : destila ? 'Ficaste com a água destilada.' : 'A água evaporou-se toda.');
      },
      destilar() { return TEC.evaporar(true); },
    };
    const usa = async id => { if (ocupado) return; ocupado = true; botoes.lista.forEach(b => { b.disabled = true; }); try { await TEC[id](); } finally { ocupado = false; botoes.lista.forEach(b => { b.disabled = false; }); } };
    const botoes = ui.botoes([['iman', 'Íman'], ['peneirar', 'Peneirar'], ['agua', 'Juntar água'], ['filtrar', 'Filtrar'], ['decantar', 'Decantar'], ['evaporar', 'Evaporar'], ['destilar', 'Destilar']].map(([id, t]) => ({ t, on: false, f: () => usa(id) })).concat({ i: 'refazer', rot: 'Recomeçar com a mistura', f: () => { if (!ocupado) repoe(); } }));
    botoes.style.gap = '7px'; repoe();
    /** Recomeça, esperando que a técnica em curso acabe. */
    const limpa = async () => { while (ocupado) await P.anima(100, () => {}); repoe(); };
    const faz = async (...l) => { while (ocupado) await P.anima(100, () => {}); for (const id of l) await usa(id); };
    const limpo = () => F.ferro.tem && F.areia.tem && F.sal.tem && !F.ferro.suja;
    return { usa, repoe, estado: () => e, desafios: [
      { texto: 'No gobelé há areia, sal e limalha de ferro. Tira primeiro **a limalha**.', prepara: limpa, feito: () => !ocupado && F.ferro.tem, resolve: () => faz('iman'), depois: 'O ferro é atraído pelo íman e a areia e o sal não: é a **separação magnética**.' },
      { texto: 'Separa **tudo**: ferro, areia e sal, cada um no seu frasco.', prepara: limpa, feito: () => !ocupado && limpo(), resolve: () => faz('iman', 'agua', 'filtrar', 'evaporar'), depois: 'Uma ordem que resulta: íman, juntar água, **filtrar** (sai a areia) e **evaporar** (fica o sal).' },
      { texto: 'Escolhe uma técnica que, neste momento, **não separe nada**.', prepara: limpa, feito: () => !ocupado && nada > 0, resolve: () => faz('peneirar'), depois: 'Cada técnica aproveita uma **diferença**: tamanho, magnetismo, solubilidade… Sem essa diferença (ou sem líquido), não separa.' },
      { texto: 'Porque é que se junta **água** antes de filtrar?', pergunta: true, ops: ['Para dissolver o sal, mas não a areia', 'Para dissolver a areia', 'Para o sal ficar retido no filtro'], certa: 0, prepara: limpa, depois: 'Com o sal **dissolvido**, ele atravessa o filtro com a água e a areia fica retida. Secos, os dois ficavam juntos.' }] };
  },
};
