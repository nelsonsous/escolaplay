// Teatro de sombras: uma lanterna, um coelho num carril e uma parede. A sombra mede-se numa régua.
import { T } from '../tres/motor.js';
import { em, grupo, caixa, esfera, cilindro, cone, toro, forma, texto, mat } from '../tres/pecas3.js';
import { limita, num } from '../nucleo/util.js';

// 1 unidade = 10 cm. A lâmpada está na altura dos pés do coelho: assim a sombra começa sempre no zero da régua.
const LX = -3, PX = 3, H = .72, ALT = 1, DP = (PX - LX) * 10;
const sombraCm = d => ALT * 10 * DP / d;
const MAT = { opaco: { s: 1, t: '**Opaco**: a luz não passa. A sombra é escura.' }, translucido: { s: .46, t: '**Translúcido**: passa alguma luz. A sombra é fraca.' }, transparente: { s: .1, t: '**Transparente**: a luz passa quase toda. Quase não há sombra.' } };

export default {
  async criar(P, ui) {
    P.fundo('#3F6B55', '#1D3C30'); P.luz({ forca: .34, ambiente: .2, ceu: .22, cor: '#CFE0FF' }); P.sol.castShadow = false;
    P.chao('#7FA58C', 5.4, { a: .35 });
    P.olha({ para: [.12, 1.75, 0], cabe: [7.9, 5], az: -38, el: 17, elMin: 8, elMax: 45, azMin: -70, azMax: -8 });
    // a parede
    P.poe(em(caixa(.16, 4.35, 4.2, 'creme', { r: .04, rug: .95, verniz: 0 }), PX + .085, 2.15, 0), em(caixa(.4, .14, 4.4, 'madeirae', { r: .04 }), PX + .08, .07, 0));
    // a mesa com o carril
    P.poe(em(caixa(6.1, .14, .8, 'madeira', { r: .05 }), -.3, .2, 0), em(caixa(5.2, .05, .09, 'cinzae'), -.2, .29, -.2), em(caixa(5.2, .05, .09, 'cinzae'), -.2, .29, .2), [-3, 2.4].map(x => em(caixa(.2, .14, .6, 'madeirae'), x, .07, 0)));
    // a lanterna
    const lanterna = grupo(em(cilindro(.19, .72, 'azul', { bis: .05 }), -.98, 0, 0, { rot: [0, 0, -90] }), em(cilindro(.19, .28, 'amarelo', { r2: .3, bis: .03 }), -.3, 0, 0, { rot: [0, 0, -90] }), em(cilindro(.27, .03, 'amareloc', { emis: 1.4, bis: .008 }), -.03, 0, 0, { rot: [0, 0, -90] }), em(caixa(.18, .07, .1, 'coral'), -.66, .2, 0));
    lanterna.traverse(o => { o.castShadow = false; }); P.poe(em(lanterna, LX, H, 0), em(cilindro(.12, H - .42, 'cinzae'), LX - .55, .27, 0));
    // o foco: uma só luz, num ponto, para a sombra ter o tamanho certo
    const foco = new T.SpotLight('#FFF1C9', 2.5, 0, Math.atan(2.25 / (PX - LX)), .22, 0); foco.position.set(LX, H, 0); foco.target.position.set(PX, H + 1.15, 0); foco.castShadow = true; foco.shadow.mapSize.set(1024, 1024); foco.shadow.camera.near = .4; foco.shadow.camera.far = 9; foco.shadow.bias = -.0005; foco.shadow.radius = 2; P.poe(foco, foco.target);
    const feixe = new T.Mesh(new T.CylinderGeometry(2.2, .1, 6, 48, 1, true), new T.MeshBasicMaterial({ color: '#FFE9A8', transparent: true, opacity: .075, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })), dir = new T.Vector3(PX - LX, 1.15, 0); feixe.scale.y = dir.length() / 6; feixe.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().normalize()); feixe.position.set(LX, H, 0).addScaledVector(dir, .5); P.poe(feixe);
    // o coelho: um recorte de frente para a lanterna, com 10 cm de altura
    const elipse = (cx, cy, rx, ry, a = 0) => Array.from({ length: 28 }, (_, i) => { const t = i / 28 * Math.PI * 2, x = Math.cos(t) * rx, y = Math.sin(t) * ry; return [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]; });
    const partes = [elipse(0, .22, .26, .22), elipse(0, .5, .2, .17), elipse(-.1, .8, .075, .2, .2), elipse(.1, .8, .075, .2, -.2), elipse(-.17, .05, .12, .05), elipse(.17, .05, .12, .05)];
    const corpo = partes.map((p, i) => { const m = forma(p, .09 + i * .004, 'branco', { r: .025, unico: true }); m.position.z = -.045 - i * .002; return m; }), cara = grupo([-1, 1].map(l => [em(esfera(.028, 'preto', { n: 12 }), l * .07, .53, .06), em(elipseMalha(l), 0, 0, 0)]), em(esfera(.026, 'rosa', { n: 12 }), 0, .47, .065), em(esfera(.045, 'coral', { n: 12 }), 0, .34, .06, { esc: [2.2, .7, .5] }));
    function elipseMalha(l) { return forma(elipse(l * .108, .815, .032, .13, -l * .2), .02, 'rosac', { r: .006 }).translateZ(.05); }
    cara.traverse(o => { o.castShadow = false; }); const coelho = grupo(grupo(corpo, cara)); coelho.children[0].rotation.y = -Math.PI / 2; // a cara fica virada para a lanterna
    coelho.position.set(0, H, 0); const base = grupo(em(cilindro(.22, H - .31, 'madeirae'), 0, -(H - .31), 0)); base.traverse(o => { o.castShadow = false; }); coelho.add(base); P.poe(coelho);
    // a régua na parede: zero em baixo, marcas de 1 em 1 cm e números de 5 em 5
    const RZ = 1.3, regua = grupo(em(caixa(.04, 3.55, .42, 'amarelo', { r: .012 }), 0, 1.66, 0)); for (let c = 0; c <= 32; c++) regua.add(em(caixa(.012, .018, c % 5 ? .09 : .18, 'tinta', { r: .004 }), -.027, c / 10, -.21 + (c % 5 ? .045 : .09))); for (let c = 0; c <= 30; c += 5) { const t = texto(String(c), .2, 'tinta', { a: .012 }); t.rotation.y = -Math.PI / 2; t.position.set(-.03, c / 10 - .065, .08); regua.add(t); }
    regua.traverse(o => { o.castShadow = false; }); P.poe(em(regua, PX - .03, H, RZ));
    const risco = () => { const m = new T.Mesh(new T.BoxGeometry(.015, .02, 1.75), mat('coral', { emis: .8 })); return m; }, topo = risco(), pe = risco(), barra = new T.Mesh(new T.BoxGeometry(.02, 1, .06), mat('coral', { emis: .8 })); P.poe(topo, pe, barra);
    const medida = P.rotulo('', new T.Vector3(PX, H, RZ), { cls: 'forte' }), perto = P.rotulo('', new T.Vector3(0, .02, .7));
    let d = 36, qual = 'opaco';
    const info = ui.info('');
    function diz() { info.poe(`Sombra: **${num(Math.round(sombraCm(d)))} cm**. O coelho mede 10 cm.`); }
    function poe(v, daRegua) {
      d = limita(v, 20, 50); coelho.position.x = LX + d / 10; const s = sombraCm(d) / 10; topo.position.set(PX - .03, H + s, RZ - .9); pe.position.set(PX - .03, H, RZ - .9); barra.position.set(PX - .075, H + s / 2, RZ - .24); barra.scale.y = s; topo.visible = pe.visible = barra.visible = medida.esconde !== true;
      medida.onde.set(PX - .1, H + s + .24, RZ - .6); medida.poe(`**${num(Math.round(s * 10))} cm**`); perto.onde.set(coelho.position.x, .02, .75); perto.poe(`a ${num(Math.round(d))} cm da lanterna`); diz(); if (!daRegua) rd.poe(Math.round(d));
    }
    function material(m) {
      qual = m; escolha.poe(m); foco.shadow.intensity = MAT[m].s;
      for (const o of corpo) { const x = o.material; x.color.set(m === 'opaco' ? '#FFF4E6' : m === 'translucido' ? '#FFFFFF' : '#CDEBFF'); x.transparent = m !== 'opaco'; x.opacity = m === 'opaco' ? 1 : m === 'translucido' ? .68 : .2; x.depthWrite = m === 'opaco'; x.roughness = m === 'transparente' ? .05 : .5; x.needsUpdate = true; o.castShadow = true; }
    }
    const escolha = ui.escolha({ t: '', ops: [['opaco', 'opaco'], ['translucido', 'translúcido'], ['transparente', 'transparente']], valor: 'opaco', f: m => { material(m); info.poe(MAT[m].t); } });
    const rd = ui.regua({ t: 'Distância', min: 20, max: 50, valor: 36, f: v => poe(v, true), fmt: v => `${v} cm` });
    let agarrado = false;
    P.arrasta(coelho, { plano: 'chao', ini() { agarrado = true; }, move(o, w) { poe((w.x - LX) * 10); }, fim() { agarrado = false; poe(Math.round(d)); } });
    material('opaco'); poe(36);
    const anda = async (para, ms = 500) => { const de = d; await P.anima(ms, k => poe(de + (para - de) * k)); }, parado = () => !agarrado;
    const prepara = (v, m = 'opaco') => () => { agarrado = false; material(m); poe(v); };
    return {
      poe, material,
      desafios: [
        { texto: 'Faz a sombra **crescer** até passar os **20 cm**. Arrasta o coelho.', prepara: prepara(40), feito: () => parado() && sombraCm(d) > 20.4, resolve: () => anda(26), depois: 'Perto da lanterna, o coelho trava mais luz. A sombra **cresce**.' },
        { texto: 'Agora **encolhe** a sombra até menos de **15 cm**.', prepara: prepara(25), feito: () => parado() && sombraCm(d) < 14.6, resolve: () => anda(45), depois: 'Longe da lanterna, perto da parede, a sombra fica quase do tamanho do coelho.' },
        { texto: 'Experimenta os três materiais. Qual faz a sombra **mais escura**?', pergunta: true, ops: ['opaco', 'translúcido', 'transparente'], certa: 0, prepara: prepara(30), depois: 'O **opaco**: não deixa passar a luz. O translúcido deixa passar alguma e o transparente quase toda.' },
        { texto: 'Escolhe tu o sítio: faz uma sombra de **30 cm**, bem **escura**.', prepara: prepara(40, 'transparente'), feito: () => parado() && qual === 'opaco' && Math.round(sombraCm(d)) === 30, resolve: async () => { material('opaco'); await anda(20); }, depois: 'A 20 cm da lanterna, a sombra mede **30 cm**: três vezes o coelho. E com material opaco fica bem escura.' },
      ],
    };
  },
};
