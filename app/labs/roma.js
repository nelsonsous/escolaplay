// Cidade romana em maqueta: cardo e decúmano, fórum, termas, anfiteatro, casas e o aqueduto que se pode partir. Em «romanização» é uma cidade da Lusitânia, como Conímbriga.
import { T } from '../tres/motor.js';
import { em, grupo, mat } from '../tres/pecas3.js';
import { terreno, fbm, fita, curva, passo01, mar } from '../tres/terreno.js';
import { jorro } from '../tres/jorro.js';
import { monta, junta, bloco, tambor, bola, anel, telhado, vao, coluna, colunas, oliveira, cipreste, pessoa, casinha, MARMORE, PEDRA, PEDRA2, TELHA } from './pecas-classicas.js';

const RIO = 5.45, AGUA = '#2FB4EA';
const altura = (x, z) => {
  let h = 0;
  if (z < -3.15) { h = -.62 * passo01(-3.15, -3.7, z) * passo01(-5.3, -4.6, z); const s = passo01(-4.55, -5.9, z); h += s * (1.25 + .7 * passo01(0, -4, x) + .45 * fbm(x * .9, z * .9, 3, 6)); }
  const r = Math.abs(z - RIO - .12 * Math.sin(x * 1.1)); if (r < .55) h -= .28 * (1 - passo01(.28, .55, r));
  return h;
};
const pinta = (h, x, z, incl) => { const n = fbm(x * 1.6, z * 1.6, 3, 8); if (h < -.15 && z > 4) return '#D9C08A'; if (h > 1.55) return n > 0 ? '#B7AE96' : '#A59C86'; if (incl > .2 && h > .2) return '#8FA75A'; if (x > -3.4 && x < 3.4 && z > -2.9 && z < 3.05) return n > .1 ? '#E9D6A6' : '#E2CC98'; return n > .14 ? '#7FBF52' : n < -.12 ? '#B9CF6A' : '#98C95C'; };

function mosaico() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), q = (a, b, l, cor) => { x.fillStyle = cor; x.fillRect(a, b, l, l); };
  q(0, 0, 256, '#F4E7C8'); for (let i = 0; i < 32; i++) for (let j = 0; j < 32; j++) { const u = i - 15.5, v = j - 15.5, m = Math.max(Math.abs(u), Math.abs(v)), r = Math.hypot(u, v); const k = m > 14 ? '#1F3A5F' : m > 12 ? ((i + j) % 2 ? '#C4533B' : '#F4E7C8') : m > 11 ? '#1F3A5F' : r < 4 ? '#E0A23C' : r < 6 ? '#1F3A5F' : r < 9 ? ((Math.floor(Math.atan2(v, u) * 8 / Math.PI) & 1) ? '#C4533B' : '#4E8C74') : r < 10 ? '#1F3A5F' : null; if (k) q(i * 8, j * 8, 7, k); else q(i * 8, j * 8, 7, (i + j) % 3 ? '#EFDFB8' : '#E2CC9A'); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
const agua = (l, p, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(l, .03, p), mat(AGUA, { rug: .12, verniz: .9, emis: .12 })); m.position.set(x, y, z); return m; };
/** Janela escura em arco, virada para +Z. */
const janela = (m, x, y, z, ry = 0, l = .09, a = .14, c = '#6B5138') => m.p(bloco(l, a - l / 2, .02, .002), c, [x, y, z], ry).p(new T.CylinderGeometry(l / 2, l / 2, .019, 10).rotateX(Math.PI / 2), c, [x, y + a - l / 2, z], ry);

function temploRomano() {
  const g = grupo(), m = monta(), pos = [];
  m.p(bloco(1.15, .26, 1.2, .012), PEDRA2, [0, 0, 0]); for (let i = 0; i < 4; i++) m.p(bloco(.6, .26 - i * .065, .09, .004), MARMORE, [0, 0, .62 + i * .085]);
  for (const x of [-.45, -.15, .15, .45]) pos.push([x, .26, .46]); for (const x of [-.45, .45]) pos.push([x, .26, .16]);
  m.p(bloco(.92, .62, .68, .012), PEDRA, [0, .26, -.2]).p(bloco(.2, .36, .02, .004), '#8A5A32', [0, .26, .145]);
  m.p(bloco(1.08, .12, 1.12, .006), MARMORE, [0, .88, .02]).p(telhado(1.16, .32, 1.14), TELHA, [0, 1.0, .02]).p(telhado(.94, .23, .02), '#FFF0D2', [0, 1.012, .6]).p(bola(.055), '#FFCB3C', [0, 1.34, .57]).p(bola(.06), '#FFCB3C', [0, 1.13, .615], 0, [1, 1, .4]);
  g.add(m.faz(), colunas(pos, { ordem: 'corintia', a: .62, r: .05 })); return g;
}
function forum() {
  const g = grupo(), m = monta();
  m.p(bloco(2.75, .05, 2.4, .01), '#F1E2BC', [0, 0, 0]); for (let i = -6; i <= 6; i++) for (let j = -5; j <= 5; j++) if ((i + j) & 1) m.p(bloco(.2, .008, .2, .002), '#DDBF8A', [i * .21, .048, j * .21]);
  m.p(bloco(2.75, .26, .08, .004), PEDRA2, [0, 0, 1.2]).p(bloco(.5, .27, .09, .004), '#E9D6A6', [-.3, 0, 1.2]); // muro do recinto
  // estátua do imperador e repuxo
  m.p(bloco(.24, .28, .24, .008), MARMORE, [-.28, .05, .42]).p(tambor(.07, .24, .035, 10), '#B9803A', [-.28, .33, .42]).p(bola(.048), '#B9803A', [-.28, .62, .42]).p(tambor(.016, .16, .016, 6), '#B9803A', [-.21, .48, .42], [0, 0, -55]);
  [[-.7, .1, '#FFFFFF'], [-.5, -.1, '#FF5D5D'], [.2, .05, '#FFF1D6'], [.45, .45, '#8A5CF6'], [-.1, .85, '#3D7BFF'], [.3, -.25, '#23B26D']].forEach(([x, z, c], i) => pessoa(m, x, .05, z, c, .85, i * 70));
  g.add(m.faz()); return g;
}
function basilica() {
  const g = grupo(), m = monta(), pos = [];
  m.p(bloco(.56, .5, 1.6, .012), PEDRA, [0, 0, 0]).p(telhado(.66, .17, 1.68), TELHA, [0, .5, 0]).p(bloco(.3, .2, 1.3, .006), PEDRA, [0, .6, 0]).p(telhado(.42, .14, 1.36), TELHA, [0, .8, 0]);
  for (let i = 0; i < 6; i++) { const z = -.65 + i * .26; janela(m, -.283, .14, z, 90, .12, .24); janela(m, -.153, .66, z, 90, .07, .11); pos.push([-.42, 0, z - .03]); }
  m.p(bloco(.22, .05, 1.6, .006), MARMORE, [-.4, .42, 0]); g.add(m.faz(), colunas(pos, { a: .42, r: .032 })); return g;
}
function curia() {
  const g = grupo(), m = monta();
  m.p(bloco(.72, .66, .76, .012), '#F6D5B0', [0, 0, 0]).p(bloco(.8, .07, .84, .008), MARMORE, [0, .66, 0]).p(telhado(.86, .25, .9), TELHA, [0, .72, 0], 90).p(bloco(.02, .36, .2, .004), '#8A5A32', [.365, 0, 0]);
  for (const z of [-.24, 0, .24]) janela(m, .365, .42, z, 90, .09, .15); for (const x of [-.2, .2]) janela(m, x, .3, .385, 0, .1, .2);
  for (let i = 0; i < 2; i++) m.p(bloco(.1, .06 - i * .03, .42, .004), MARMORE, [.42 + i * .08, 0, 0]);
  g.add(m.faz()); return g;
}
function termas() {
  const g = grupo(), m = monta(), pos = [];
  m.p(bloco(2.45, .06, 2.15, .01), '#E8D3A8', [0, 0, 0]);
  // sala quente com cúpula, salas abobadadas e chaminé da fornalha
  m.p(bloco(.9, .6, .9, .012), PEDRA, [-.68, 0, -.55]).p(new T.SphereGeometry(.4, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#E98A5E', [-.68, .6, -.55]).p(tambor(.07, .08, .07, 10), MARMORE, [-.68, .97, -.55]).p(bloco(.98, .06, .98, .006), MARMORE, [-.68, .58, -.55]);
  const abobada = (x, z, l, c, ry) => m.p(bloco(l, .4, c, .01), PEDRA, [x, 0, z], ry).p(new T.CylinderGeometry(l / 2, l / 2, c + .04, 16, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).scale(1, .62, 1), '#E98A5E', [x, .4, z], ry);
  abobada(.34, -.64, .56, .8, 0); abobada(.95, -.64, .56, .8, 0); abobada(-.78, .34, .6, .86, 0);
  for (const x of [.34, .95]) janela(m, x, .12, -.235, 0, .18, .28); for (const z of [-.75, -.45]) janela(m, -.222, .16, z, 90, .11, .2); janela(m, -.78, .1, .775, 0, .2, .3);
  m.p(bloco(.16, .9, .16, .008), '#D9694A', [-1.1, 0, -.95]).p(bloco(.2, .06, .2, .004), '#8A5A32', [-1.1, .9, -.95]);
  // tanque ao ar livre com colunas em volta
  m.p(bloco(1.5, .09, .08, .004), MARMORE, [.3, .05, .02]).p(bloco(1.5, .09, .08, .004), MARMORE, [.3, .05, .82]).p(bloco(.08, .09, .8, .004), MARMORE, [-.41, .05, .42]).p(bloco(.08, .09, .8, .004), MARMORE, [1.01, .05, .42]).p(bloco(1.36, .012, .74, .002), '#CDB98F', [.3, .058, .42]);
  for (let i = 0; i < 7; i++) pos.push([-.4 + i * .235, .06, .97]); m.p(bloco(1.62, .08, .14, .006), MARMORE, [.3, .46, .97]); g.add(m.faz(), colunas(pos, { a: .4, r: .03 }));
  const nada = monta(); pessoa(nada, .05, -.05, .35, '#FFF1D6', .85); pessoa(nada, .65, -.05, .55, '#FFF1D6', .85, 30); const banhistas = nada.faz(); g.add(banhistas);
  const tanque = agua(1.34, .72, .3, .1, .42); g.add(tanque); g.userData = { tanque, banhistas }; return g;
}
function domus(tx) {
  const g = grupo(), m = monta(), pos = [];
  m.p(bloco(1.9, .05, 1.9, .008), '#E8D3A8', [0, 0, 0]);
  const ala = (x, z, l, p, ry, h) => { m.p(bloco(l, h, p, .008), '#FFE6C4', [x, 0, z], ry).p(bloco(l + .02, .08, p + .02, .004), '#C4533B', [x, 0, z], ry).p(telhado(p + .14, .17, l + .1), TELHA, [x, h, z], ry + 90); };
  ala(0, -.72, 1.8, .4, 0, .52); ala(-.72, .1, 1.2, .36, 90, .36); ala(.72, .1, 1.2, .36, 90, .36); ala(-.55, .76, .68, .3, 0, .28); ala(.55, .76, .68, .3, 0, .28);
  for (const x of [-.6, -.3, .3, .6]) janela(m, x, .22, .912, 0, .07, .12); m.p(bloco(.2, .24, .02, .004), '#8A5A32', [0, .05, -.515]);
  for (const [x, z] of [[-.45, -.45], [-.15, -.45], [.15, -.45], [.45, -.45], [-.45, -.1], [.45, -.1], [-.45, .25], [.45, .25], [-.45, .6], [-.15, .6], [.15, .6], [.45, .6]]) pos.push([x, .05, z]);
  // jardim do peristilo: canteiros e repuxos
  m.p(bloco(.58, .07, .05, .003), MARMORE, [0, .05, -.04]).p(bloco(.58, .07, .05, .003), MARMORE, [0, .05, .42]).p(bloco(.05, .07, .42, .003), MARMORE, [-.265, .05, .19]).p(bloco(.05, .07, .42, .003), MARMORE, [.265, .05, .19]);
  for (const [x, z] of [[-.33, -.32], [.33, -.32], [-.33, .5], [.33, .5]]) m.p(bola(.075), '#3F9A4E', [x, .11, z]).p(bola(.025), '#F0569E', [x + .03, .18, z + .02]);
  const piso = new T.Mesh(new T.PlaneGeometry(.94, 1.12), new T.MeshStandardMaterial({ map: tx, roughness: .6 })); piso.rotation.x = -Math.PI / 2; piso.position.set(0, .053, .08); piso.receiveShadow = true;
  const tanque = agua(.48, .41, 0, .09, .19); g.add(m.faz(), piso, tanque, colunas(pos, { a: .27, r: .022, cor: '#FFFDF5' })); g.userData = { tanque }; return g;
}
function insulae() {
  const g = grupo(), m = monta();
  const predio = (x, z, l, p, andares, c, lojas) => { const h = .25 * andares; m.p(bloco(l, h, p, .012), c, [x, 0, z]).p(telhado(p + .1, .18, l + .08), TELHA, [x, h, z], 90); for (let a = 0; a < andares; a++) { if (a) m.p(bloco(l + .03, .025, p + .03, .003), PEDRA2, [x, a * .25, z]); const n = Math.round(l / .2); for (let i = 0; i < n; i++) { const u = x - l / 2 + (i + .5) * l / n; if (a || !lojas) janela(m, u, a * .25 + .07, z + p / 2 + .004, 0, .075, .13, '#5B6B82'); else janela(m, u, .02, z + p / 2 + .004, 0, .14, .19); janela(m, u, a * .25 + .07, z - p / 2 - .004, 0, .075, .13, '#5B6B82'); } for (const v of [-p * .22, p * .22]) for (const s of [-1, 1]) janela(m, x + s * (l / 2 + .004), a * .25 + .07, z + v, 90, .075, .13, '#5B6B82'); } };
  predio(-.55, -.42, .82, .56, 4, '#F4B98A', false); predio(.55, -.42, .78, .56, 3, '#FFE0A8', false); predio(.58, .48, .72, .52, 4, '#F0A58C', true); predio(-.52, .48, .9, .52, 3, '#FCEBC4', true);
  for (const [x, c] of [[-.8, '#FF5D5D'], [-.5, '#FFCB3C'], [-.22, '#3D7BFF'], [.42, '#23B26D'], [.74, '#FF9F1C']]) m.p(bloco(.24, .018, .15, .004), c, [x, .22, .8], [18, 0, 0]);
  for (const [x, z, c] of [[-.65, .92, '#FFFFFF'], [-.3, .95, '#8A5CF6'], [.55, .92, '#3D7BFF']]) pessoa(m, x, 0, z, c, .8);
  g.add(m.faz()); return g;
}
function anfiteatro() {
  const g = grupo(), m = monta(), RX = 1.22, RZ = .94;
  const perfil = [[.62, .04], [.62, .13], [.72, .13], [.72, .22], [.82, .22], [.82, .31], [.92, .31], [.92, .4], [1.02, .4], [1.02, .5], [1.1, .5]].reverse().map(([x, y]) => new T.Vector2(x, y));
  m.p(T.toCreasedNormals(new T.LatheGeometry(perfil, 40), .5), '#E3C28E', [0, 0, 0], 0, [1, 1, RZ / RX]);
  m.p(new T.CylinderGeometry(.62, .62, .05, 40), '#F2CF7E', [0, .025, 0], 0, [1, 1, RZ / RX]);
  const N = 26; for (let i = 0; i < N; i++) { const a = (i + .5) / N * Math.PI * 2, x = Math.cos(a) * RX * .97, z = Math.sin(a) * RZ * .97, ry = -Math.atan2(Math.cos(a) * RZ, -Math.sin(a) * RX) * 180 / Math.PI, w = Math.hypot(Math.sin(a) * RX, Math.cos(a) * RZ) * Math.PI * 2 / N * 1.04; for (let k = 0; k < 2; k++) m.p(vao(), k ? '#F6E3BA' : '#EFD6A4', [x, k * .3, z], ry, [w, .3, .13]); m.p(bloco(.05, .08, .08, .003), '#F6E3BA', [x, .6, z], ry); }
  pessoa(m, -.14, .05, .02, '#8A5CF6', .8); pessoa(m, .16, .05, .06, '#C4533B', .8); m.p(tambor(.04, .012, .04, 10), '#AEB9C9', [-.07, .17, .06], [90, 0, 0]).p(tambor(.008, .18, .002, 5), '#AEB9C9', [.1, .13, .07], [0, 0, 45]);
  const cores = ['#FFFFFF', '#FF5D5D', '#3D7BFF', '#FFCB3C', '#23B26D']; for (let i = 0; i < 46; i++) { const a = i * 2.39996, r = .67 + (i % 4) * .1; m.p(bola(.033), cores[i % 5], [Math.cos(a) * r, .17 + (i % 4) * .09, Math.sin(a) * r * RZ / RX]); }
  g.add(m.faz({ duplo: true })); return g;
}
function teatro() {
  const g = grupo(), m = monta(), pos = [];
  const perfil = [[.36, .02], [.36, .1], [.5, .1], [.5, .2], [.64, .2], [.64, .3], [.78, .3], [.78, .4], [.92, .4], [.92, .5], [1.06, .5], [1.06, 0]].reverse().map(([x, y]) => new T.Vector2(x, y));
  m.p(T.toCreasedNormals(new T.LatheGeometry(perfil, 24, -Math.PI / 2, Math.PI), .5), '#E3C28E', [0, 0, 0]); // bancadas, abertas para norte
  m.p(new T.CylinderGeometry(.36, .36, .04, 24), '#F1E2BC', [0, .02, 0]).p(bloco(1.7, .16, .32, .008), '#C98B52', [0, 0, -.42]).p(bloco(1.9, .62, .12, .008), PEDRA, [0, 0, -.64]).p(bloco(2, .06, .2, .006), MARMORE, [0, .62, -.62]).p(telhado(.26, .1, 2), TELHA, [0, .68, -.62], 90);
  for (const x of [-.55, 0, .55]) janela(m, x, .16, -.575, 0, .16, .3); for (let i = 0; i < 6; i++) pos.push([-.82 + i * .328, .16, -.52]);
  pessoa(m, -.2, .16, -.38, '#8A5CF6', 1); pessoa(m, .22, .16, -.4, '#FF5D5D', 1); for (const x of [-.2, .22]) m.p(bola(.04), '#FFF1D6', [x, .42, -.34], 0, [1, 1.2, .5]);
  g.add(m.faz({ duplo: true }), colunas(pos, { ordem: 'jonica', a: .46, r: .028 })); return g;
}
/** Povoado anterior aos Romanos: casas redondas de pedra com telhado de colmo. */
function povoado() {
  const g = grupo(), m = monta();
  for (const [x, z, s] of [[-.6, -.25, 1], [.15, -.45, .85], [.7, .15, 1.05], [-.15, .35, .9], [-.85, .5, .7]]) m.p(tambor(.27, .24, .26, 14), '#A89A84', [x, 0, z], 0, s).p(tambor(.34, .3, .02, 14), '#D8AE52', [x, .23 * s, z], 0, s).p(bloco(.09, .15, .02, .002), '#5B3420', [x, 0, z + .265 * s], 0, s);
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; if (i !== 6) m.p(bloco(.24, .1 + (i % 3) * .02, .09, .02), '#948874', [Math.cos(a) * 1.18, 0, Math.sin(a) * .82], -Math.atan2(Math.cos(a) * .82, -Math.sin(a) * 1.18) * 180 / Math.PI); }
  pessoa(m, .2, 0, .15, '#8A5A32', .9); pessoa(m, -.45, 0, .2, '#6E7F3A', .9); oliveira(m, .95, 0, -.35, .9); g.add(m.faz()); return g;
}

const INFO = {
  forum: ['Fórum', 'A **praça central**, junto ao cruzamento do cardo com o decúmano: religião, justiça, política e negócios.', 'A nova **praça central**: templo, tribunal e governo num só sítio, com leis escritas em **latim**.'],
  templo: ['Templo', 'Aqui prestava-se **culto** aos deuses e ao imperador. Fica no topo do fórum, num pódio alto.', 'Trouxe os **deuses romanos** e o culto do imperador, que se juntaram a cultos locais.'],
  basilica: ['Basílica', 'Grande sala coberta para o **tribunal** e os negócios.', 'O **tribunal**: os conflitos passaram a resolver-se pelo **direito romano**.'],
  curia: ['Cúria', 'Onde reunia o **conselho** que governava a cidade.', 'O conselho da cidade: um **município** com governo local, à maneira romana.'],
  termas: ['Termas', '**Banhos públicos**, com água fria, morna e quente. Também se ia lá conviver.', '**Banhos públicos**: lavar-se e conviver todos os dias era um hábito novo.'],
  anfiteatro: ['Anfiteatro', 'Bancadas em toda a volta: aqui viam-se os **combates de gladiadores**.', '**Espetáculos** à romana: gladiadores, com bancadas em toda a volta.'],
  teatro: ['Teatro', 'Meio círculo de bancadas virado para o palco: **peças** e música.', ''],
  povoado: ['Povoado antigo', '', 'Antes dos Romanos: casas pequenas de **pedra e colmo**, num povoado com muro. A cidade trouxe ruas em grelha.'],
  domus: ['Domus', '**Casa de família rica**: pátio com colunas, mosaicos e tanque.', 'Casa de gente rica, com **mosaicos** e um pátio com **repuxos**, como em Conímbriga.'],
  insulae: ['Insulae', '**Prédios** de vários andares onde vivia a plebe, com lojas no rés do chão.', 'Casas em **ruas alinhadas**, com lojas. Aqui usava-se **moeda** romana.'],
  muralha: ['Muralha e portas', 'Protegia a cidade. As ruas principais saíam pelas **portas**.', 'Protegia a cidade. Pelas **portas** passavam as estradas que ligavam ao resto do império.'],
  aqueduto: ['Aqueduto', 'Traz água da serra só com a **gravidade**: desce sempre um pouco. Os arcos mantêm a inclinação.', 'Trouxe **água corrente** de uma nascente para termas e fontes. Em Conímbriga vinha de Alcabideque.'],
  cardo: ['Cardo', 'A rua principal de **norte a sul**.', 'A rua principal de **norte a sul**: a cidade era planeada.'],
  decumano: ['Decúmano', 'A rua principal de **este a oeste**.', 'A rua principal de **este a oeste**: a cidade era planeada.'],
  ponte: ['Estrada e ponte', 'As estradas pavimentadas levavam legiões, notícias e mercadorias.', 'Por aqui chegavam **legiões, colonos e mercadorias**. A ponte de Trajano, em Chaves, ainda se atravessa.'],
};

export default {
  async criar(P, ui, { unidade }) {
    const lus = unidade === 'romanizacao';
    P.fundo('#FFB84D', '#FFE7BC'); P.luz({ forca: 2.15 });
    const geral = { para: [-.1, 0, .25], cabe: [9.7, 11.4], az: -12, el: 50 };
    P.olha({ ...geral, elMin: 12, elMax: 78, azMin: -80, azMax: 60, zoom: [.45, 1.25], sombra: .8 });
    P.poe(terreno({ x: [-5, 5], z: [-6.3, 6.5], n: 108, f: altura, pinta, base: -1.15, camadas: [['#B98352', .3], ['#96633C', 99]] }));
    const rio = P.poe(fita(() => -.14, curva(Array.from({ length: 9 }, (_, i) => { const x = -5 + i * 1.25; return [x, RIO + .12 * Math.sin(x * 1.1)]; }), 80), { larg: [.36, .36], corre: .25 }));

    // ——— ruas, muralha, ponte ———
    const rua = (x0, z0, x1, z1) => { const g = grupo(), m = monta(), l = Math.hypot(x1 - x0, z1 - z0), ns = z1 !== z0; m.p(bloco(ns ? .52 : l, .035, ns ? l : .52, .004), '#B9AE9B', [(x0 + x1) / 2, -.005, (z0 + z1) / 2]); for (let i = 0; i < l / .17; i++) for (let j = -1; j <= 1; j++) { const u = (i + .5 + (j & 1) * .35) * .17, v = j * .15; if (u < l) m.p(bloco(ns ? .13 : .145, .012, ns ? .145 : .13, .002), (i + j) % 3 ? '#D6CDBB' : '#C9BFAB', [ns ? x0 + v : x0 + u, .03, ns ? z0 + u : z0 + v]); } g.add(m.faz()); return g; };
    const cardo = P.poe(rua(0, -2.95, 0, 3.05)), decumano = P.poe(rua(-3.5, 0, 3.5, 0));
    const estrada = rua(0, 3.05, 0, 6.45), pm = monta(); estrada.position.y = 0;
    for (const z of [RIO - .28, RIO + .28]) for (const x of [-.33, .33]) pm.p(vao(), '#E3CB9C', [x, -.3, z], 90, [.56, .34, .1]);
    pm.p(bloco(.78, .06, 1.25, .006), '#E3CB9C', [0, .02, RIO]); for (const x of [-.36, .36]) pm.p(bloco(.07, .13, 1.25, .006), '#F1DDB2', [x, .08, RIO]);
    pm.p(tambor(.075, .34, .07, 12), MARMORE, [.48, 0, 4.55]).p(bola(.072), MARMORE, [.48, .34, 4.55]); pessoa(pm, -.1, .05, 4.1, '#C4533B', 1); pessoa(pm, .12, .05, 4.5, '#C4533B', 1); for (const [x, z] of [[-.1, 4.1], [.12, 4.5]]) pm.p(bloco(.09, .11, .025, .003), '#FFCB3C', [x - .08, .1, z + .02]);
    const ponte = P.poe(grupo(estrada, pm.faz()));
    const muralha = P.poe(grupo()), mm = monta(), X = 3.5, ZN = -2.98, ZS = 3.08, DENTE = (x, z, ry) => mm.p(bloco(.11, .09, .17, .006), '#E8CD9C', [x, .34, z], ry);
    const pano = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), ry = x1 !== x0 ? 0 : 90; mm.p(bloco(l, .34, .15, .008), '#D9BC88', [(x0 + x1) / 2, 0, (z0 + z1) / 2], ry); for (let u = .12; u < l - .06; u += .24) DENTE(x0 + (x1 - x0) * u / l, z0 + (z1 - z0) * u / l, ry); }, torre = (x, z) => { mm.p(tambor(.19, .55, .18, 10), '#D3B27E', [x, 0, z]).p(tambor(.24, .22, .01, 10), TELHA, [x, .55, z]); };
    pano(-X, ZN, -2.6, ZN); pano(-1.95, ZN, -.42, ZN); pano(.42, ZN, X, ZN); pano(-X, ZS, -.42, ZS); pano(.42, ZS, X, ZS); pano(-X, ZN, -X, -.42); pano(-X, .42, -X, ZS); pano(X, ZN, X, -.42); pano(X, .42, X, ZS);
    for (const x of [-X, X]) for (const z of [ZN, ZS]) torre(x, z); for (const l of [-.42, .42]) { torre(l, ZN); torre(l, ZS); torre(-X, l); torre(X, l); }
    for (const [x, z, ry] of [[0, ZN, 0], [0, ZS, 0], [-X, 0, 90], [X, 0, 90]]) mm.p(vao(), '#E8CD9C', [x, 0, z], ry, [.78, .6, .2]).p(bloco(.84, .07, .24, .006), TELHA, [x, .6, z], ry);
    muralha.add(mm.faz());

    // ——— edifícios ———
    const tx = mosaico(), E = { forum: em(forum(), 1.76, 0, -1.55), templo: em(temploRomano(), 1.76, .05, -2.15), basilica: em(basilica(), 2.82, .05, -1.25), curia: em(curia(), .76, .05, -1.2), termas: em(termas(), -1.75, 0, -1.53), domus: em(domus(tx), -1.75, 0, 1.55, { esc: 1.12 }), insulae: em(insulae(), 1.82, 0, 1.55, { esc: 1.1 }), anfiteatro: em(anfiteatro(), 2.55, 0, 4.15), [lus ? 'povoado' : 'teatro']: em(lus ? povoado() : teatro(), -2.55, 0, 4.2) };
    P.poe(Object.values(E));

    // ——— aqueduto: da nascente na serra até às termas ———
    const A = new T.Vector2(-3.35, -5.75), B = new T.Vector2(-2.25, -2.3), comp = A.distanceTo(B), dir = B.clone().sub(A).normalize(), ang = Math.atan2(-dir.y, dir.x), NV = 11, lv = comp / NV, y0 = altura(A.x, A.y) + .12, y1 = 1.02;
    const yc = k => y0 + (y1 - y0) * k, fracao = (x, z) => Math.max(0, Math.min(1, ((x - A.x) * dir.x + (z - A.y) * dir.y) / comp)), PARTE = [5, 6];
    const aq = P.poe(grupo()), solidos = [], caidos = [], arcoM = mat('#F3DDB0', { rug: .6, verniz: .2 }), arcoG = vao(), bordoG = junta([new T.BoxGeometry(1, .09, .045).translate(0, .045, .105), new T.BoxGeometry(1, .09, .045).translate(0, .045, -.105), new T.BoxGeometry(1, .05, .26).translate(0, -.025, 0)]);
    for (let i = 0; i < NV; i++) {
      const k = (i + .5) / NV, x = A.x + dir.x * comp * k, z = A.y + dir.y * comp * k, chao = Math.min(altura(x, z), altura(x - dir.x * lv / 2, z - dir.y * lv / 2), altura(x + dir.x * lv / 2, z + dir.y * lv / 2)) - .03, h = yc(k) - .05 - chao; if (h < .08) continue;
      const n = Math.max(1, Math.min(3, Math.round(h / .56))), alvo = PARTE.includes(i) ? grupo() : null, M = new T.Matrix4(), Q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), ang);
      for (let j = 0; j < n; j++) { const p = new T.Vector3(x, chao + j * h / n, z), s = new T.Vector3(lv + .004, h / n, .26 - j * .02); if (alvo) { const q = new T.Mesh(arcoG, arcoM); q.position.copy(p); q.quaternion.copy(Q); q.scale.copy(s); q.castShadow = q.receiveShadow = true; alvo.add(q); } else solidos.push(M.compose(p, Q, s).clone()); }
      const topo = new T.Mesh(bordoG, arcoM); topo.position.set(x, yc(k), z); topo.rotation.set(0, ang, Math.atan2(y1 - y0, comp), 'YXZ'); topo.scale.x = lv * 1.02; topo.castShadow = true; (alvo || aq).add(topo); if (alvo) { aq.add(alvo); caidos.push({ g: alvo, x, z, h }); }
    }
    const inst = new T.InstancedMesh(arcoG, arcoM, solidos.length); solidos.forEach((m, i) => inst.setMatrixAt(i, m)); inst.castShadow = inst.receiveShadow = true; inst.computeBoundingSphere(); aq.add(inst);
    const am = monta(); am.p(bloco(.56, 1.12, .5, .02), PEDRA, [-2.22, 0, -2.2]).p(telhado(.66, .2, .6), TELHA, [-2.22, 1.12, -2.2]); janela(am, -2.22, .18, -1.94, 0, .2, .34);
    am.p(bola(.3), '#9D9482', [A.x - .1, y0 - .15, A.y - .12], 0, [1.2, .8, 1]).p(bola(.2), '#8C8371', [A.x + .28, y0 - .2, A.y - .02]).p(bola(.19), '#8C8371', [A.x - .38, y0 - .22, A.y + .08]);
    aq.add(am.faz(), agua(.34, .3, A.x + .02, y0 + .02, A.y + .05));
    const ponto = k => [A.x + dir.x * comp * k, A.y + dir.y * comp * k], fy = (x, z) => yc(fracao(x, z)), troco = (a, b) => curva(Array.from({ length: 6 }, (_, i) => ponto(a + (b - a) * i / 5)), 24), kp = PARTE[0] / NV, kq = (PARTE.at(-1) + 1) / NV;
    const opA = { larg: [.082, .082], sobe: .05, corre: .9, cor: AGUA, emis: .15 }, a1 = fita(fy, troco(.01, kp), opA), a2 = fita(fy, troco(kp, .97), opA); aq.add(a1, a2); const n2 = a2.geometry.index.count;

    // ——— repuxos, vapor, gente e árvores ———
    const fontes = [], fonte = (x, y, z) => { const m = monta(); m.p(tambor(.19, .1, .21, 16), MARMORE, [x, y, z]).p(tambor(.03, .2, .025, 8), MARMORE, [x, y + .05, z]).p(tambor(.04, .03, .09, 12), MARMORE, [x, y + .24, z]); P.poe(m.faz()); const w = P.poe(new T.Mesh(new T.CylinderGeometry(.17, .17, .025, 16), mat(AGUA, { rug: .12, emis: .12 }))); w.position.set(x, y + .095, z); fontes.push(w); return [x, y + .3, z]; };
    const gota = (p, forca, abre, n, taxa) => jorro(P, { n, r: .026, taxa, material: mat('#8FDBFF', { rug: .1, emis: .35, unico: true }), nasce(q) { const a = Math.random() * 6.28; Object.assign(q, { x: p[0], y: p[1], z: p[2], vx: Math.cos(a) * abre, vz: Math.sin(a) * abre, vy: forca * (.85 + Math.random() * .3), g: -3.2, vida: forca * .62 + .12, s: .7 + Math.random() * .6 }); }, escala: k => 1 - k * .4 });
    const jatos = [gota(fonte(-.52, 0, .52), .7, .17, 34, 44), gota(fonte(1.62, .05, -.92), .7, .17, 34, 44), gota([-1.86, .2, 1.74], .75, .12, 24, 30), gota([-1.64, .2, 1.74], .75, .12, 24, 30)];
    const vapor = jorro(P, { n: 30, r: .11, taxa: 7, c: '#FFFFFF', nasce(q) { const f = Math.random() < .6; Object.assign(q, { x: (f ? -2.43 : -2.85) + (Math.random() - .5) * .14, y: f ? 1.06 : 1, z: (f ? -2.08 : -2.48) + (Math.random() - .5) * .14, vy: .32, vx: .08, vida: 2.4, s: .55 + Math.random() * .6 }); } });
    const q0 = ponto(kp), cascata = jorro(P, { n: 70, r: .055, taxa: 0, material: mat('#7FD6FF', { rug: .1, emis: .35, unico: true }), nasce(q) { Object.assign(q, { x: q0[0] + (Math.random() - .5) * .1, y: yc(kp) + .07, z: q0[1] + (Math.random() - .5) * .1, vx: dir.x * (.25 + Math.random() * .2), vz: dir.y * (.25 + Math.random() * .2), vy: .1, g: -3, vida: .95, s: .6 + Math.random() * .7 }); }, escala: k => 1 - k * .3 }); cascata.ligado = false;
    const em_ = monta(); caidos.forEach((c, i) => { for (let j = 0; j < 9; j++) { const u = (j % 3 - 1) * .17, w = (Math.floor(j / 3) - 1) * .2; em_.p(bloco(.17 - (j % 2) * .04, .11, .14, .01), j % 2 ? '#F3DDB0' : '#DFC28E', [c.x + u + i * .05, altura(c.x + u, c.z + w) - .02 + (j === 4 ? .08 : 0), c.z + w], [j * 17 % 25, j * 47, j * 29 % 30]); } }); const entulho = P.poe(em_.faz()); entulho.visible = false;
    const v = monta(), oli = (x, z, s = 1, c = false) => (c ? cipreste : oliveira)(v, x, altura(x, z) - .03, z, s);
    for (let i = 0; i < 70; i++) { const x = -4.7 + (Math.sin(i * 12.9) * .5 + .5) * 9.4, z = -6.1 + (Math.sin(i * 7.3 + 2) * .5 + .5) * 2.5; if (Math.abs((x - A.x) * -dir.y + (z - A.y) * dir.x) > .42) oli(x, z, .9 + (i % 4) * .15, i % 3 === 0); }
    [[-4.5, -2.4], [-4.2, -1.3], [-4.55, .4], [-4.15, 1.5], [-4.5, 2.6], [4.1, -2.5], [4.5, -1.2], [4.15, .9], [4.5, 2], [4.2, 2.8], [-4.55, 3.5], [-4.4, 6.1], [-3.2, 6.15], [3.9, 6.1], [4.6, 3.6], [-1.1, 6.15], [1.3, 6.1], [-1, 3.5], [.9, 3.45], [-4.4, -3.4], [3.9, -3.5], [2.6, -3.4], [1, -3.55]].forEach(([x, z], i) => oli(x, z, 1 + (i % 3) * .15, i % 4 === 1));
    for (const [x, z, r] of [[4.15, -.4, 70], [-4.25, -.55, 100], [-.95, 4.6, 80], [.95, 4.35, -75]]) casinha(v, x, 0, z, r);
    [[.08, -1.9, '#FFFFFF'], [-.1, -.8, '#3D7BFF'], [.1, 1.2, '#FF5D5D'], [-.08, 2.3, '#FFF1D6'], [-2.6, .08, '#23B26D'], [-1.1, -.08, '#8A5CF6'], [1.3, .1, '#FFFFFF'], [2.7, -.08, '#FF9F1C']].forEach(([x, z, c], i) => pessoa(v, x, .03, z, c, .85, i * 50));
    P.poe(v.faz());

    // ——— tocar ———
    const sitios = { ...E, muralha, aqueduto: aq, cardo, decumano, ponte }, ZOOM = { forum: [[1.7, .4, -1.5], [3.3, 3], -14, 45], templo: [[1.76, .7, -2], [2, 2], -18, 26], basilica: [[2.7, .4, -1.25], [2.4, 2.2], -46, 36], curia: [[.8, .4, -1.2], [1.8, 1.8], 46, 34], termas: [[-1.75, .35, -1.45], [3, 2.6], 10, 42], domus: [[-1.75, .15, 1.55], [2.5, 2.5], -8, 54], insulae: [[1.82, .4, 1.6], [2.8, 2.4], -18, 32], anfiteatro: [[2.55, .25, 4.15], [2.9, 2.5], -14, 48], teatro: [[-2.55, .3, 4.1], [2.7, 2.3], 14, 46], povoado: [[-2.55, .2, 4.2], [2.9, 2.4], 0, 44], muralha: [[0, .3, 3], [3, 2.2], -18, 30], aqueduto: [[-2.8, .6, -4], [3.6, 3.4], -52, 24], cardo: [[0, 0, .2], [3.6, 6.4], 0, 66], decumano: [[0, 0, 0], [7.3, 3.4], 0, 62], ponte: [[0, .1, 5.1], [3, 2.8], -40, 36] };
    const nomes = lus ? ['forum', 'termas', 'anfiteatro', 'domus', 'aqueduto', 'ponte'] : ['forum', 'cardo', 'decumano', 'termas', 'anfiteatro', 'aqueduto'];
    const alto = { forum: [1.3, .75, -.85], termas: [-1.9, 1.1, -1.4], anfiteatro: [2.55, 1.05, 4.15], domus: [-1.75, .95, 1.4], aqueduto: [-2.8, 1.8, -4.1], ponte: [.1, .55, RIO], cardo: [0, .25, 2.2], decumano: [-2.7, .25, 0] };
    const rot = Object.fromEntries(nomes.map(k => [k, P.rotulo(k === 'domus' ? 'Casa rica' : k === 'ponte' ? 'Estrada e ponte' : INFO[k][0], new T.Vector3(...alto[k]), { cls: k === 'forum' ? 'forte' : '' })]));
    const rz = P.rotulo('', new T.Vector3(), { cls: 'forte' }).ve(false);
    let sel = null, partido = false; const visto = new Set();
    const inicio = lus ? 'Uma cidade da **Lusitânia**, como **Conímbriga** (desenho simplificado). Toca num edifício.' : 'Uma **cidade romana** vista do ar. Toca numa rua ou num edifício.';
    const info = ui.info(inicio), texto = k => { let t = INFO[k][lus ? 2 : 1]; if (partido && k === 'termas') t = 'Sem água: tanques **secos** e fornalha apagada. Ninguém toma banho.'; if (partido && k === 'aqueduto') t = '**Partido!** A água cai no vale e não chega à cidade: fontes e termas secam.'; if (partido && k === 'domus') t = 'Os repuxos pararam: o tanque do pátio está **seco**.'; return `**${INFO[k][0]}**. ${t}`; };
    function ver(k, ms = 900) {
      sel = k; if (!k) { info.poe(partido ? 'O aqueduto está **partido**: repara nas fontes e nas termas.' : inicio); P.olha(geral, ms); Object.values(rot).forEach(r => r.ve(true)); rz.ve(false); return; }
      visto.add(k); info.poe(texto(k)); const [para, cabe, az, el] = ZOOM[k]; P.olha({ para, cabe, az, el }, ms); Object.values(rot).forEach(r => r.ve(false));
      rz.onde.set(para[0], para[1] + (k === 'aqueduto' ? 1.3 : ['cardo', 'decumano', 'muralha', 'povoado', 'domus'].includes(k) ? .55 : 1), para[2]); rz.poe(INFO[k][0]).ve(true);
    }
    const toque = k => { P.som('pop'); ver(k); };
    P.toca(Object.values(sitios), o => toque(Object.keys(sitios).find(k => sitios[k] === o)));

    // ——— partir e reparar ———
    let vez = 0;
    async function parte(on, ms = 1600) {
      const eu = ++vez; partido = on; bts.lista[0].querySelector('span').textContent = on ? 'Reparar o aqueduto' : 'Partir o aqueduto';
      const liga = x => { jatos.forEach(j => { j.ligado = x; }); vapor.ligado = x; };
      const seca = q => { const c = (m, y0_, y1_) => { m.position.y = y0_ + (y1_ - y0_) * q; m.visible = q < .97; }; c(E.termas.userData.tanque, .1, .055); c(E.domus.userData.tanque, .09, .04); fontes.forEach((w, i) => c(w, i ? .145 : .095, i ? .06 : .01)); E.termas.userData.banhistas.visible = q < .5; a2.geometry.setDrawRange(0, Math.floor((1 - q) * n2 / 6) * 6); a2.visible = q < .99; };
      const cai = q => { entulho.visible = q > .6; caidos.forEach((c, i) => { c.g.position.y = -c.h * .8 * q; c.g.position.x = (i ? .12 : -.1) * q; c.g.position.z = (i ? -.06 : .1) * q; c.g.visible = q < .97; }); };
      if (on) { toque('aqueduto'); info.poe(texto('aqueduto')); P.som('estrondo'); await P.anima(ms * .45, k => { if (eu === vez) cai(k); }, 'entra'); if (eu !== vez) return; cascata.taxa = 46; cascata.ligado = true; await P.anima(ms * .6, () => {}); if (eu !== vez) return; liga(false); await P.anima(ms, k => { if (eu === vez) seca(k); }); }
      else { cascata.ligado = false; cascata.limpa(); await P.anima(ms * .5, k => { if (eu === vez) cai(1 - k); }); if (eu !== vez) return; await P.anima(ms * .7, k => { if (eu === vez) seca(1 - k); }); if (eu !== vez) return; liga(true); P.som('agua'); info.poe('Reparado: a água volta a **descer da serra** até às termas e fontes.'); }
    }
    const bts = ui.botoes([{ t: 'Partir o aqueduto', i: 'gota', f: () => parte(!partido) }, { t: 'Ver tudo', i: 'ampliar', f: () => ver(null) }]);
    P.cada(dt => { rio.anda(dt); a1.anda(dt); a2.anda(dt); });

    const zera = () => { visto.clear(); if (partido) parte(false, 500); ver(null, 700); }, secou = () => partido && !E.termas.userData.tanque.visible;
    const NOVOS = ['forum', 'templo', 'basilica', 'curia', 'termas', 'anfiteatro', 'domus', 'aqueduto', 'ponte'];
    const desafios = lus ? [
      { texto: 'Visita **três coisas** que um Lusitano não conhecia antes dos Romanos. Toca em cada uma.', prepara: zera, feito: () => NOVOS.filter(k => visto.has(k)).length >= 3, resolve: () => { toque('forum'); toque('termas'); toque('domus'); }, depois: 'Fórum, termas, mosaicos, água corrente: são marcas da **romanização**, a adoção do modo de vida romano.' },
      { texto: 'Por onde chegavam **legiões, colonos e mercadorias**? Procura e toca.', prepara: zera, feito: () => sel === 'ponte', resolve: () => toque('ponte'), depois: 'Pelas **estradas** e pontes, que são agentes da romanização: com elas chegavam também o latim e a moeda.' },
      { texto: '**Parte o aqueduto** e vê que vida deixava de ser possível.', prepara: zera, feito: secou, resolve: () => parte(true, 500), depois: 'Sem aqueduto não há **termas** nem **repuxos**. A água corrente era um dos sinais da vida à romana.' },
      { texto: 'Como aconteceu a romanização?', pergunta: true, ops: ['Num só dia, logo após a conquista', 'Devagar, e mais depressa nas cidades e no Sul', 'Igual e ao mesmo tempo em todo o lado'], certa: 1, prepara: zera, depois: 'Foi **lenta** e desigual. Os povos misturaram costumes antigos com os novos.' },
    ] : [
      { texto: 'Encontra o **fórum** e toca nele.', prepara: zera, feito: () => sel === 'forum', resolve: () => toque('forum'), depois: 'O fórum era o coração da cidade: **templo**, **basílica** e **cúria** em volta de uma praça.' },
      { texto: 'Onde fica o fórum em relação às ruas principais?', pergunta: true, ops: ['Fora das muralhas', 'Junto ao cruzamento do cardo com o decúmano', 'No alto da serra'], certa: 1, prepara: () => ver(null), depois: 'Junto ao **cruzamento** do cardo (norte a sul) com o decúmano (este a oeste). De qualquer porta se chegava lá.' },
      { texto: 'Onde se viam os **combates de gladiadores**? Toca no edifício.', prepara: zera, feito: () => sel === 'anfiteatro', resolve: () => toque('anfiteatro'), depois: 'No **anfiteatro**, com bancadas em toda a volta. O teatro tem só meio círculo.' },
      { texto: 'E se o **aqueduto** se partisse? Experimenta.', prepara: zera, feito: secou, resolve: () => parte(true, 500), depois: 'A cidade ficava sem **água corrente**: fontes secas, termas fechadas. A água vinha sozinha, a descer da serra.' },
    ];
    return { ver: toque, parte, desafios };
  },
};
