// Atenas em maqueta: a Acrópole (Pártenon, Propileus, Erecteion, Atena Nice), a Ágora e a Pnyx. Em «cultura grega» vê-se o Pártenon de perto.
import { T } from '../tres/motor.js';
import { em, grupo, mat, texto, vidro, cilindro } from '../tres/pecas3.js';
import { terreno, fbm, fita, curva, passo01 } from '../tres/terreno.js';
import { monta, junta, bloco, tambor, bola, anel, telhado, coluna, colunas, oliveira, cipreste, pessoa, casinha, MARMORE, PEDRA, PEDRA2, TELHA } from './pecas-classicas.js';

const H = 1.5, S = .22, L = 16 * S, W = 7 * S, AC = .56, DEG = .165;

// ——— relevo ———
const raioColina = (x, z) => (((x - 1.25) / 2.75) ** 4 + (z / 2.05) ** 4) ** .25;
function altura(x, z) {
  const r = raioColina(x, z) + .07 * fbm(x * 2.3, z * 2.3, 3, 4) * passo01(1, 1.12, raioColina(x, z)); let h = H * (1 - passo01(1.01, 1.27, r)) * (r > 1.01 ? 1 + .1 * fbm(x * 3, z * 3, 3, 9) : 1);
  if (x < -.9 && x > -3.1 && Math.abs(z) < .85) h = Math.max(h, H * passo01(-3.05, -1.4, x) * (1 - passo01(.42, .85, Math.abs(z)))); // a rampa de subida, a oeste
  const p = Math.hypot(x + 4.1, z - 2.15); h += .55 * (1 - passo01(.95, 1.6, p)); // a colina da Pnyx
  return h;
}
const pinta = (h, x, z, incl) => { const n = fbm(x * 1.7, z * 1.7, 3, 2); if (incl > .22) return n > .12 ? '#C99E6C' : n < -.14 ? '#9C7350' : '#B58A5E'; if (h > H - .12 && raioColina(x, z) < 1.04) return n > .1 ? '#F2DDAE' : '#E9CF9A'; if (h > .3) return '#D8B47E'; return n > .14 ? '#9CC465' : n < -.1 ? '#DCC585' : '#C3CE74'; };

// ——— Pártenon: construído ao meio (z ≥ 0), a outra metade é o espelho ———
function meiaPartenon() {
  const g = grupo(), m = monta(), pos = [], frente = [], lado = [];
  for (let k = 0; k < 3; k++) m.p(bloco(L + .46 - k * .1, .056, W / 2 + .23 - k * .05, .008), MARMORE, [0, k * .055, (W / 2 + .23 - k * .05) / 2]);
  for (let i = 0; i < 17; i++) { lado.push({ n: pos.length, x: -L / 2 + i * S, z: W / 2 }); pos.push([-L / 2 + i * S, DEG, W / 2]); }
  for (const x of [-L / 2, L / 2]) { for (let k = 0; k < 3; k++) { if (x < 0) frente.push({ n: pos.length, x, z: S * (k + .5) }); pos.push([x, DEG, S * (k + .5)]); } }
  frente.push({ n: 0, x: -L / 2, z: W / 2 });
  const y = DEG + AC;
  // arquitrave, friso (tríglifos) e cornija
  m.p(bloco(L + .15, .065, .15, .006), MARMORE, [0, y, W / 2]).p(bloco(L + .15, .075, .13, .004), '#E9C79A', [0, y + .065, W / 2]).p(bloco(L + .24, .038, .21, .008), MARMORE, [0, y + .14, W / 2]);
  for (const x of [-L / 2, L / 2]) m.p(bloco(.15, .065, W / 2, .006), MARMORE, [x, y, W / 4]).p(bloco(.13, .075, W / 2, .004), '#E9C79A', [x, y + .065, W / 4]).p(bloco(.21, .038, W / 2 + .1, .008), MARMORE, [x, y + .14, (W / 2 + .1) / 2]);
  for (let i = 0; i <= 32; i++) m.p(bloco(.036, .075, .02, .003), '#3D6FD0', [-L / 2 + i * S / 2, y + .065, W / 2 + .066]);
  for (const x of [-1, 1]) for (let i = 0; i < 7; i++) m.p(bloco(.02, .075, .036, .003), '#3D6FD0', [x * (L / 2 + .066), y + .065, i * S / 2 + .005]);
  // telhado de duas águas, frontões e esculturas
  const yt = y + .178, hf = .3, meio = (W + .2) / 2, agua = new T.Shape(); agua.moveTo(0, 0); agua.lineTo(meio, 0); agua.lineTo(0, hf); agua.closePath();
  m.p(new T.ExtrudeGeometry(agua, { depth: L + .06, bevelEnabled: false }).rotateY(-Math.PI / 2).translate((L + .06) / 2, 0, 0), '#EBA56C', [0, yt, 0]);
  const incl = Math.atan(hf / meio) * 180 / Math.PI, comp = Math.hypot(meio, hf);
  for (let i = 0; i <= 16; i++) m.p(bloco(.03, .022, comp + .02, .005), '#D98552', [-L / 2 + i * S, yt + hf / 2 - .006, meio / 2], [incl, 0, 0]);
  m.p(bloco(L + .2, .045, .05, .01), MARMORE, [0, yt + hf - .012, .02]);
  for (const x of [-1, 1]) {
    const X = x * (L / 2 + .05); m.p(bloco(.07, .045, comp + .06, .008), MARMORE, [X, yt + hf / 2 - .016, meio / 2], [incl, 0, 0]);
    const t = new T.Shape(); t.moveTo(0, 0); t.lineTo(meio - .12, 0); t.lineTo(0, hf - .06); t.closePath(); m.p(new T.ExtrudeGeometry(t, { depth: .03, bevelEnabled: false }).rotateY(-Math.PI / 2), '#C9553D', [X + x * .016 + .015, yt + .014, 0]);
    for (const [z, h] of [[.06, .17], [.22, .13], [.38, .09], [.53, .05]]) { m.p(tambor(.032, h, .018, 7), MARMORE, [X + x * .045, yt + .014, z]); m.p(bola(.024), MARMORE, [X + x * .045, yt + h + .026, z]); }
    m.p(bola(.04), '#FFCB3C', [X, yt + .03, meio + .01]);
  }
  m.p(bola(.05), '#FFCB3C', [-L / 2 - .05, yt + hf + .03, .02]).p(bola(.05), '#FFCB3C', [L / 2 + .05, yt + hf + .03, .02]);
  // a cela (sala da estátua de Atena) e as colunas do pórtico interior
  m.p(bloco(L - .92, AC, .045, .004), PEDRA2, [0, DEG, W / 2 - .24]);
  for (const x of [-1, 1]) { const X = x * (L / 2 - .46); m.p(bloco(.045, AC, W / 2 - .36, .004), PEDRA2, [X, DEG, .14 + (W / 2 - .36) / 2]).p(bloco(.045, .14, .14, .004), PEDRA2, [X, DEG + AC - .14, .07]).p(bloco(.02, AC - .14, .13, .003), '#8A5A32', [X - x * .05, DEG, .066]); for (const z of [.09, .27, .45]) m.p(coluna('dorica', AC, .045), MARMORE, [x * (L / 2 - .24), DEG, z]); }
  const cols = colunas(pos, { a: AC, r: .068 }); g.add(m.faz(), cols); frente[3].n = 16; lado.forEach(c => c.m = cols); frente.forEach(c => c.m = cols);
  return { g, cols, lado, frente };
}

function propileus() {
  const g = grupo(), m = monta(), pos = [], z = [-.62, -.41, -.2, .2, .41, .62];
  m.p(bloco(.95, .06, 1.6, .01), MARMORE, [0, 0, 0]).p(bloco(.82, .05, 1.48, .01), MARMORE, [0, .06, 0]);
  for (const x of [-.3, .3]) { for (const v of z) pos.push([x, .11, v]); const y = .11 + .62; m.p(bloco(.17, .1, 1.45, .008), MARMORE, [x, y, 0]); for (let i = 0; i <= 14; i++) m.p(bloco(.02, .07, .035, .003), '#3D6FD0', [x + Math.sign(x) * .087, y + .016, -.62 + i * .0886]); }
  m.p(telhado(1.55, .28, .86), '#EBA56C', [0, .84, 0], 90).p(bloco(.92, .03, 1.58, .006), MARMORE, [0, .825, 0]);
  for (const x of [-.431, .431]) m.p(telhado(1.3, .2, .012), '#C9553D', [x, .862, 0], 90);
  for (const v of [-.73, .73]) m.p(bloco(.66, .62, .06, .006), PEDRA2, [0, .11, v]);
  for (const v of [-1.02, 1.02]) { const l = v < 0 ? 1 : .7; m.p(bloco(.52 * l, .5, .46, .012), PEDRA, [-.16, 0, v * (v < 0 ? 1 : .9)]).p(telhado(.56, .14, .58 * l), '#EBA56C', [-.16, .5, v * (v < 0 ? 1 : .9)], 90); }
  g.add(m.faz(), colunas(pos, { a: .62, r: .062 })); return g;
}

function cariatide(m, x, y, z) {
  const saia = new T.CylinderGeometry(.038, .058, .2, 24, 1), p = saia.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .16 * Math.sin(a * 8); p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k); } saia.computeVertexNormals(); saia.translate(0, .1, 0);
  m.p(saia, MARMORE, [x, y, z]).p(tambor(.04, .11, .048, 8), MARMORE, [x, y + .19, z]).p(bola(.034), MARMORE, [x, y + .33, z]).p(bola(.038), PEDRA2, [x, y + .337, z - .012], 0, [1, 1.05, .9]).p(tambor(.026, .035, .042, 8), MARMORE, [x, y + .36, z]).p(bloco(.1, .022, .1, .004), MARMORE, [x, y + .394, z]);
  for (const l of [-1, 1]) m.p(tambor(.016, .14, .02, 6), MARMORE, [x + l * .055, y + .15, z], [0, 0, l * 7]);
}
function erecteion() {
  const g = grupo(), m = monta(), jon = [];
  m.p(bloco(1.45, .07, .82, .01), MARMORE, [0, 0, 0]).p(bloco(1.12, .6, .56, .012), PEDRA, [.02, .07, 0]).p(bloco(1.22, .08, .66, .008), MARMORE, [.02, .67, 0]).p(telhado(.7, .2, 1.2), '#EBA56C', [.02, .75, 0], 90);
  for (let i = 0; i < 4; i++) jon.push([.68, .07, -.24 + i * .16]); // pórtico leste
  m.p(bloco(.2, .09, .62, .006), MARMORE, [.67, .67, 0]);
  for (let i = 0; i < 3; i++) jon.push([-.55 + i * .24, .07, -.45]); // pórtico norte
  m.p(bloco(.66, .08, .26, .008), MARMORE, [-.31, .67, -.4]).p(telhado(.3, .12, .7), '#EBA56C', [-.31, .75, -.42], 90);
  // tribuna das cariátides, virada a sul (para o Pártenon)
  m.p(bloco(.66, .24, .34, .01), PEDRA2, [-.25, .0, .46]).p(bloco(.72, .035, .39, .006), MARMORE, [-.25, .24, .46]);
  for (let i = 0; i < 4; i++) cariatide(m, -.52 + i * .18, .275, .58); for (const x of [-.52, .02]) cariatide(m, x, .275, .4);
  m.p(bloco(.72, .045, .4, .006), MARMORE, [-.25, .691, .46]).p(bloco(.76, .035, .44, .01), PEDRA2, [-.25, .736, .46]);
  for (const x of [-.3, .05, .34]) m.p(bloco(.1, .25, .012, .002), '#5B6B82', [x, .1, -.281]);
  g.add(m.faz(), colunas(jon, { ordem: 'jonica', a: .6, r: .042 })); return g;
}
function nike() {
  const g = grupo(), m = monta(), pos = [];
  m.p(bloco(.68, .5, .52, .02), '#D9BC8B', [0, -.44, 0]).p(bloco(.6, .05, .44, .008), MARMORE, [0, .06, 0]).p(bloco(.3, .34, .26, .006), PEDRA, [0, .11, 0]).p(bloco(.56, .07, .36, .006), MARMORE, [0, .45, 0]).p(telhado(.38, .13, .58), '#EBA56C', [0, .52, 0], 90);
  for (const x of [-.22, .22]) for (let i = 0; i < 4; i++) pos.push([x, .11, -.13 + i * .087]);
  g.add(m.faz(), colunas(pos, { ordem: 'jonica', a: .34, r: .026 })); return g;
}
function agora() {
  const g = grupo(), m = monta(), pos = [];
  m.p(bloco(2.7, .05, 2.25, .012), '#EAD3A2', [0, 0, 0]);
  for (let i = -5; i <= 5; i++) for (let j = -4; j <= 4; j++) if ((i + j) & 1) m.p(bloco(.21, .006, .21, .002), '#DFC28E', [i * .23, .05, j * .23]);
  // duas stoas (galerias com colunas)
  const stoa = (x, z, comp, ry) => { const c = Math.cos(ry * Math.PI / 180), s = Math.sin(ry * Math.PI / 180), no = (u, v, y = 0) => [x + c * u + s * v, y, z - s * u + c * v]; m.p(bloco(comp, .48, .06, .004), PEDRA, no(0, -.17, .05), ry).p(bloco(comp + .06, .06, .46, .008), MARMORE, no(0, 0, .53), ry); const a = new T.Shape(); a.moveTo(-.27, 0); a.lineTo(.27, 0); a.lineTo(-.14, .17); a.closePath(); m.p(new T.ExtrudeGeometry(a, { depth: comp + .08, bevelEnabled: false }).rotateY(-Math.PI / 2).translate((comp + .08) / 2, 0, 0), TELHA, no(0, 0, .59), ry); const n = Math.round(comp / .2); for (let i = 0; i <= n; i++) pos.push(no(-comp / 2 + .06 + i * (comp - .12) / n, .15, .05)); };
  stoa(.2, -.92, 1.9, 0); stoa(-1.14, .12, 1.5, 90);
  // Buleutério (onde reunia a Bulé) e a Tolo, redonda
  m.p(bloco(.66, .42, .56, .008), PEDRA, [.95, .05, -.3]).p(telhado(.62, .2, .74), TELHA, [.95, .47, -.3], 90).p(bloco(.12, .24, .01, .002), '#8A5A32', [.95, .05, -.015]);
  m.p(tambor(.27, .36, .27, 20), PEDRA, [.9, .05, .42]).p(tambor(.34, .2, .02, 20), TELHA, [.9, .41, .42]).p(bola(.035), '#FFCB3C', [.9, .63, .42]);
  // altar, bancas de mercado e gente
  m.p(bloco(.28, .14, .18, .008), MARMORE, [-.1, .05, -.2]).p(bola(.06), '#FF9F1C', [-.1, .24, -.2], 0, [1, 1.4, 1]);
  for (const [x, z, c] of [[-.55, .55, '#FF5D5D'], [-.05, .72, '#3D7BFF'], [.42, .8, '#FFCB3C']]) { m.p(bloco(.3, .13, .18, .008), '#C98B52', [x, .05, z]); for (const l of [-1, 1]) m.p(tambor(.01, .34, .01, 5), '#8A5A32', [x + l * .14, .05, z - .08]); m.p(bloco(.36, .025, .26, .006), c, [x, .39, z], [12, 0, 0]); for (let i = -2; i <= 2; i++) m.p(bola(.028), ['#D9534A', '#7CC75E', '#FF9F1C'][(i + 6) % 3], [x + i * .05, .2, z + .02]); }
  [[-.5, -.35, '#FFFFFF'], [-.32, -.25, '#3D7BFF'], [.3, .1, '#F0569E'], [.45, .2, '#FFF1D6'], [-.62, .28, '#23B26D'], [.12, .48, '#8A5CF6'], [.5, -.45, '#FF9F1C']].forEach(([x, z, c], i) => pessoa(m, x, .05, z, c, 1, i * 60));
  oliveira(m, -.75, .05, -.45, .9); oliveira(m, .45, .05, .45, .8);
  g.add(m.faz(), colunas(pos, { a: .48, r: .035 })); return g;
}
function pnyx() {
  const g = grupo(), m = monta();
  for (let k = 0; k < 3; k++) { const r = .95 - k * .24; m.p(new T.CylinderGeometry(r, r, .075, 36, 1, false, -Math.PI * .08, Math.PI * 1.16).translate(0, .037, 0), k % 2 ? '#C9A576' : '#E3C793', [0, k * .004 + (2 - k) * .06, 0]); }
  // a tribuna (bema), talhada na rocha, de onde se discursava
  m.p(bloco(.56, .14, .26, .015), '#A98760', [0, 0, -.2]).p(bloco(.3, .1, .18, .012), '#8F6F4E', [0, .14, -.23]); pessoa(m, 0, .24, -.23, '#FFFFFF', 1.5); m.p(tambor(.016, .14, .016, 6), '#F2B98F', [.11, .5, -.21], [0, 0, -50]);
  const cores = ['#FFFFFF', '#FFF1D6', '#3D7BFF', '#FF9F1C', '#23B26D', '#F0569E', '#8FB6FF']; let n = 0;
  for (const [r, q, y] of [[.36, 6, .11], [.6, 10, .075], [.83, 13, .02]]) for (let i = 0; i < q; i++) { const a = .06 + i / (q - 1) * (Math.PI - .12); pessoa(m, Math.cos(a) * r, y, Math.sin(a) * r, cores[n++ % 7], .85, 180); }
  g.add(m.faz()); return g;
}

const SITIOS = {
  partenon: { n: 'Pártenon', t: 'Templo de **Atena**, protetora da cidade. Era um lugar de **culto**.', onde: [1.55, H + .95, .72], cabe: [4.3, 3], az: -52, el: 24, ac: 1 },
  erecteion: { n: 'Erecteion', t: 'Templo de **Atena** e **Posídon**. As colunas em forma de mulher são as **cariátides**.', onde: [.95, H + .45, -1.05], cabe: [2.1, 1.8], az: -20, el: 23, ac: 1 },
  propileus: { n: 'Propileus', t: 'A **entrada** monumental da Acrópole, o recinto sagrado.', onde: [-1.15, H + .65, 0], cabe: [3, 2.3], az: -74, el: 17, ac: 1 },
  nike: { n: 'Atena Nice', t: 'Pequeno templo de **Atena Vitoriosa** (*nike* quer dizer vitória). Lugar de **culto**.', onde: [-1.25, H + .35, 1.38], cabe: [1.8, 1.7], az: -55, el: 15, ac: 1 },
  agora: { n: 'Ágora', t: 'A **praça pública**: mercado, conversa e edifícios do governo, como o da **Bulé**.', onde: [-4.15, .4, -1.85], cabe: [3.3, 2.8], az: -62, el: 38 },
  pnyx: { n: 'Pnyx', t: 'A colina onde reunia a **Eclésia**: os cidadãos ouviam os oradores e **votavam as leis**.', onde: [-4.1, .8, 2.15], cabe: [2.6, 2.4], az: -84, el: 40 },
};

export default {
  async criar(P, ui, { unidade }) {
    const cultura = unidade === 'cultura-grega';
    P.fundo('#FFB84D', '#FFE7BC'); P.luz({ forca: 2.2 });
    const cidade = P.poe(grupo()), terra = terreno({ x: [-5.9, 4.7], z: [-3.6, 3.6], n: 140, f: altura, pinta, base: -.55, camadas: [['#B98352', .22], ['#96633C', 99]] }); cidade.add(terra);
    // muralha à volta do planalto, aberta na entrada
    const muro = monta(); for (let i = 0; i < 96; i++) { const a = i / 96 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = (c ** 4 + s ** 4) ** -.25, x = 1.25 + 2.72 * c * k, z = 2.02 * s * k; if (x < -1 && Math.abs(z) < 1.62) continue; const b = a + .03, kb = (Math.cos(b) ** 4 + Math.sin(b) ** 4) ** -.25, ry = -Math.atan2(2.02 * Math.sin(b) * kb - z, 1.25 + 2.72 * Math.cos(b) * kb - x) * 180 / Math.PI, comp = Math.hypot(1.25 + 2.72 * Math.cos(a + .066) * kb - x, 2.02 * Math.sin(a + .066) * kb - z) + .03; muro.p(bloco(comp, .42, .13, .012), i % 2 ? '#DDBF8C' : '#D3B27E', [x, H - .26, z], ry); muro.p(bloco(comp * .5, .07, .13, .008), '#E8CD9C', [x, H + .16, z], ry); }
    cidade.add(muro.faz());
    // caminho das Panateneias, casas e árvores
    const via = fita(altura, curva([[-3.85, -.95], [-3.55, -.3], [-3.05, -.02], [-2.3, 0], [-1.6, 0]], 50), { larg: [.19, .19], cor: '#F6E6BF', clara: '#E7D09E', sobe: .03, corre: 0 }); cidade.add(via);
    const m = monta(), posto = (x, z, f) => f(x, altura(x, z), z);
    [[-2.45, -2.9, 10], [-1.75, -2.75, -15], [-1.05, -3.05, 5], [-.3, -2.85, 20], [.55, -3.1, -8], [1.35, -2.9, 12], [2.15, -3.1, -20], [3, -2.85, 8], [3.85, -2.5, 40], [4.3, -1.55, 80], [4.25, 1.6, 95], [3.75, 2.55, -35], [2.9, 2.95, 5], [2.05, 3.15, -12], [1.25, 2.95, 18], [.4, 3.1, -5], [-.45, 2.9, 14], [-1.3, 3.05, -18], [-2.05, 2.55, 30], [-2.5, 1.5, 75], [-5.3, .1, 85], [-5.35, .75, 100]].forEach(([x, z, r], i) => posto(x, z, (a, y, b) => casinha(m, a, y - .03, b, r, .4 + (i % 3) * .06, .3, i % 4 ? PEDRA : '#FFE3CF', i % 5 === 2 ? '#C95A3E' : TELHA)));
    [[-2.6, -1.6], [-2.35, -.95], [-2.55, .95], [-2.15, -2.05], [-3.2, 1.2], [-3, 3.1], [-5.4, -3.1], [-5.45, 3.15], [-.9, 2.5], [.9, 2.55], [2.45, 2.6], [4.35, .5], [4.35, -.5], [4.15, 3.2], [-.9, -2.45], [1.1, -2.5], [2.6, -2.5], [-3.2, -3.2], [4.35, -3.2], [-2.85, 2.05], [3.3, 2.35], [.2, -2.4]].forEach(([x, z], i) => posto(x, z, (a, y, b) => (i % 3 === 1 ? cipreste : oliveira)(m, a, y - .02, b, .9 + (i % 4) * .1)));
    for (const [x, z, c] of [[-2.7, -.12, '#FFFFFF'], [-2.35, .08, '#3D7BFF'], [-2.05, -.06, '#FF5D5D']]) pessoa(m, x, altura(x, z) + .02, z, c, .85);
    cidade.add(m.faz());

    // edifícios
    const edif = {}, part = grupo(); em(part, 1.55, H, .65); const sul = meiaPartenon(), norte = meiaPartenon(); norte.g.scale.z = -1; part.add(sul.g, norte.g);
    edif.partenon = part; edif.erecteion = em(erecteion(), 1.05, H, -1.25); edif.propileus = em(propileus(), -1.12, H, 0); edif.nike = em(nike(), -1.25, H + .0, 1.4); edif.agora = em(agora(), -4.15, 0, -1.9); edif.pnyx = em(pnyx(), -4.1, altura(-4.1, 2.15) - .03, 2.15, { rot: [0, -90, 0] });
    cidade.add(...Object.values(edif));
    // estátua de Atena Promacos, com a lança dourada
    const est = monta(); est.p(bloco(.3, .2, .3, .012), PEDRA2, [0, 0, 0]).p(tambor(.09, .36, .045, 10), '#B9803A', [0, .2, 0]).p(bola(.055), '#B9803A', [0, .62, 0]).p(bola(.06), '#FFCB3C', [0, .655, -.005], 0, [1, .7, 1]).p(tambor(.011, .72, .011, 6), '#FFCB3C', [.11, .24, 0]).p(tambor(.028, .09, .002, 6), '#FFCB3C', [.11, .96, 0]).p(tambor(.09, .025, .09, 14), '#FFCB3C', [-.1, .4, 0], [0, 0, 90]); const estatua = em(est.faz(), .0, H, -.28); cidade.add(estatua);

    if (cultura) edif.propileus.visible = edif.nike.visible = estatua.visible = false; // o Pártenon fica à vista
    return cultura ? culturaGrega(P, ui, { cidade, part, sul, norte }) : atenas(P, ui, { cidade, edif, via });
  },
};

// ——————————————————————— Atenas ———————————————————————
function atenas(P, ui, { edif }) {
  const geral = { para: [-.95, .45, -.3], cabe: [8.1, 7.8], az: -70, el: 45 };
  P.olha({ ...geral, elMin: 8, elMax: 70, azMin: -150, azMax: 20, zoom: [.5, 1.3], sombra: .95 });
  const visto = new Set(); let sel = null;
  const inicio = 'Sobe à **Acrópole**, o ponto alto de Atenas. Toca num edifício.';
  const info = ui.info(inicio), alto = { partenon: [1.55, H + 1.45, .65], erecteion: [1.05, H + 1.12, -1.33], propileus: [-1.25, H + 1.4, -.1], nike: [-1.35, H + .72, 1.62], agora: [-4.2, .95, -2.2], pnyx: [-4.15, 1.45, 2.15] };
  const rot = Object.fromEntries(Object.entries(SITIOS).map(([k, s]) => [k, P.rotulo(s.n, new T.Vector3(...alto[k]), { cls: k === 'partenon' ? 'forte' : '' })]));
  function ver(k, ms = 900) {
    sel = k; edif.partenon.visible = k !== 'erecteion'; if (!k) { info.poe(inicio); P.olha(geral, ms); Object.values(rot).forEach(r => r.ve(true)); return; }
    const s = SITIOS[k]; visto.add(k); info.poe(`**${s.n}**. ${s.t}`); P.olha({ para: s.onde, cabe: s.cabe, az: s.az, el: s.el }, ms); Object.entries(rot).forEach(([j, r]) => r.ve(j === k));
  }
  const toque = k => { const g = edif[k]; P.anima(380, q => { g.scale.setScalar(1 + .06 * Math.sin(Math.PI * q)); }); P.som('pop'); ver(k); };
  P.toca(Object.values(edif), o => toque(Object.keys(edif).find(k => edif[k] === o)));
  ui.botoes([{ t: 'Ver a cidade toda', i: 'ampliar', f: () => ver(null) }]);
  const acro = () => [...visto].filter(k => SITIOS[k].ac).length, zera = () => { visto.clear(); ver(null, 600); };
  return { ver: toque, edif, desafios: [
    { texto: 'Visita **três edifícios** da Acrópole, no cimo da colina: toca em cada um.', prepara: zera, feito: () => acro() >= 3, resolve: () => { toque('partenon'); toque('erecteion'); toque('propileus'); }, depois: 'No alto ficavam os templos: o **Pártenon**, o **Erecteion** e o de **Atena Nice**, com os **Propileus** à entrada.' },
    { texto: 'O Pártenon e o Erecteion eram sobretudo locais de…', pergunta: true, ops: ['Governo', 'Culto', 'Comércio'], certa: 1, prepara: () => ver(null), depois: 'De **culto**: eram templos, casas dos deuses. O governo fazia-se cá em baixo, na ágora e na Pnyx.' },
    { texto: 'Onde se reunia a assembleia dos cidadãos, a **Eclésia**? Procura e toca.', prepara: zera, feito: () => sel === 'pnyx', resolve: () => toque('pnyx'), depois: 'Na **Pnyx**, uma colina em frente da Acrópole. Milhares de cidadãos ouviam os oradores e votavam de braço no ar.' },
    { texto: 'Quem podia votar nessa assembleia?', pergunta: true, ops: ['Todos os habitantes', 'Cidadãos: homens com mais de 18 anos', 'Só os 10 estrategos'], certa: 1, depois: 'Só os **cidadãos**: homens adultos, filhos de atenienses. Mulheres, metecos e escravos ficavam de fora.' }] };
}

// ——————————————————————— cultura grega ———————————————————————
function culturaGrega(P, ui, { cidade, part, sul, norte }) {
  const perto = { para: [1.18, H + .42, .8], cabe: [4.35, 2.9], az: -46, el: 22 };
  P.olha({ ...perto, elMin: 4, elMax: 75, azMin: -140, azMax: 50, zoom: [.5, 1.35], sombra: 1.2 });
  const frente = [...norte.frente.map(c => ({ ...c, z: -c.z })), ...sul.frente].sort((a, b) => a.z - b.z), lado = sul.lado;
  const branco = new T.Color('#FFFFFF'), aceso = new T.Color('#FF6B4A');
  const acende = (c, on) => { c.m.setColorAt(c.n, on ? aceso : branco); c.m.instanceColor.needsUpdate = true; };
  const nums = grupo(); part.add(nums);
  const numero = (c, n, eLado) => { const t = texto(String(n), .17, '#D62F2F', { a: .045 }); if (eLado) em(t, c.x, .07, W / 2 + .29, { rot: [-38, 0, 0] }); else em(t, -L / 2 - .42, .02, c.z); if (!eLado) { t.rotation.order = 'YXZ'; t.rotation.set(-38 * Math.PI / 180, -Math.PI / 2, 0); } nums.add(t); P.nasce(t, 220); };
  let cont = { fachada: new Set(), lado: new Set() }, vez = 0, simetria = false, modo = 'templo', tocou = null;
  const info = ui.info('O **Pártenon**, templo de Atena. Toca numa coluna para a contares.');
  const limpaNums = () => { [...nums.children].forEach(t => nums.remove(t)); [...frente, ...lado].forEach(c => acende(c, false)); cont = { fachada: new Set(), lado: new Set() }; };
  const nome = k => k === 'fachada' ? 'Na fachada' : 'No lado';
  function conta1(k, i) { const s = cont[k]; if (s.has(i)) return; s.add(i); const c = (k === 'lado' ? lado : frente)[i]; acende(c, true); numero(c, s.size, k === 'lado'); P.som('tic'); const total = k === 'lado' ? 17 : 8; info.poe(s.size === total ? `${nome(k)}: **${total} colunas** (as dos cantos contam).` : `${nome(k)}: **${s.size}**…`); }
  async function conta(k) {
    const eu = ++vez; mostraModo('templo'); if (simetria) poeSimetria(false); limpaNums(); P.olha(k === 'lado' ? { para: [1.55, H + .35, 1.25], cabe: [4.35, 2.6], az: -10, el: 44 } : { para: [-.25, H + .4, .65], cabe: [2.5, 2.4], az: -76, el: 24 }, 900);
    const total = k === 'lado' ? 17 : 8; for (let i = 0; i < total; i++) { await P.anima(k === 'lado' ? 200 : 300, () => {}); if (eu !== vez) return; conta1(k, i); }
  }
  // tocar numa coluna do templo
  P.toca([sul.cols, norte.cols], (o, p, a) => { if (modo !== 'templo') return; const n = a.instanceId, ehSul = o === sul.cols; let k = 'fachada', i = frente.findIndex(c => c.m === o && c.n === n); if (ehSul && n < 17 && cont.fachada.size === 0) { k = 'lado'; i = n; } else if (i < 0) { k = 'lado'; i = lado.findIndex(c => c.m === o && c.n === n); } if (i < 0) return; vez++; conta1(k, i); });
  // as três ordens, lado a lado
  const ordens = P.poe(grupo()); ordens.visible = false;
  const O = [['dorica', 'Dórica', 'Capitel **simples e liso**, sem base: a ordem **dórica**, a mais sóbria.'], ['jonica', 'Jónica', 'Capitel com duas **volutas**, como um rolo enrolado: a ordem **jónica**.'], ['corintia', 'Coríntia', 'Capitel com **folhas de acanto**: a ordem **coríntia**, a mais enfeitada.']];
  const pecas = O.map(([o], i) => { const g = grupo(), c = new T.Mesh(coluna(o, 2.35, .2, true), mat(MARMORE, { rug: .45, verniz: .35 })); c.castShadow = c.receiveShadow = true; c.position.y = .26; g.add(c, cilindro(.46, .12, '#E6C48E', { bis: .03 }), em(cilindro(.38, .14, '#F6E0B4', { bis: .03 }), 0, .12, 0)); g.position.x = (i - 1) * 1.02; ordens.add(g); return g; });
  ordens.add(em(cilindro(2.1, .24, '#FFD58F', { bis: .08, n: 72 }), 0, -.24, 0));
  const rot = O.map(([, n], i) => P.rotulo(n, new T.Vector3((i - 1) * 1.02, 2.95, 0)).ve(false)); let comNomes = true;
  function mostraModo(m) {
    if (m === modo) return; modo = m; const o = m === 'ordens'; ordens.visible = o; cidade.visible = !o; rot.forEach(r => r.ve(o && comNomes));
    if (o) { P.olha({ para: [0, 1.38, 0], cabe: [3.15, 3.55], az: 0, el: 9 }); info.poe('Três ordens. Compara os **capitéis**, no topo. Toca numa coluna.'); pecas.forEach((g, i) => P.nasce(g, 420, i * 90)); }
    else { P.olha(perto); info.poe('O **Pártenon**, templo de Atena. Toca numa coluna para a contares.'); }
  }
  P.toca(pecas, o => { const i = pecas.indexOf(o); tocou = O[i][0]; info.poe(O[i][2]); rot.forEach((r, j) => r.ve(j === i || comNomes)); P.anima(420, k => { o.rotation.y = k * Math.PI * 2; }); P.som('pop'); });
  // plano de simetria
  const plano = new T.Mesh(new T.PlaneGeometry(L + 1, 1.75), vidro('#7FD8FF', .3)); plano.position.set(0, .75, 0); part.add(plano); plano.visible = false;
  const bordo = new T.Mesh(junta([new T.BoxGeometry(L + 1, .025, .025).translate(0, 1.625, 0), new T.BoxGeometry(.025, 1.75, .025).translate(-(L + 1) / 2, .75, 0), new T.BoxGeometry(.025, 1.75, .025).translate((L + 1) / 2, .75, 0)]), mat('#1489C2', { emis: .4 })); part.add(bordo); bordo.visible = false;
  let gira = 0;
  async function poeSimetria(on) {
    simetria = on; bsim.classList.toggle('on', on); plano.visible = bordo.visible = on; const eu = ++gira;
    if (!on) { sul.g.visible = true; sul.g.scale.z = 1; return; }
    vez++; limpaNums(); mostraModo('templo'); P.olha({ para: [1.45, H + .55, .7], cabe: [4.4, 3.3], az: -72, el: 24 }, 900); sul.g.visible = false; info.poe('Metade do templo, cortada por um **plano**. Agora o espelho…');
    await P.anima(1000, () => {}); if (eu !== gira) return; sul.g.visible = true; P.som('sobe');
    await P.anima(1600, k => { if (eu !== gira) return; const z = -1 + 2 * k; sul.g.scale.z = Math.abs(z) < .02 ? .02 : z; }); if (eu === gira) { sul.g.scale.z = 1; info.poe('A metade espelhada encaixa: o Pártenon é **simétrico**. Os Gregos procuravam equilíbrio e proporção.'); }
  }
  const bts = ui.botoes([{ t: 'Fachada', f: () => conta('fachada') }, { t: 'Lado', f: () => conta('lado') }, { t: 'Ordens', f: () => { vez++; if (simetria) poeSimetria(false); limpaNums(); mostraModo(modo === 'ordens' ? 'templo' : 'ordens'); } }, { t: 'Simetria', f: () => poeSimetria(!simetria) }]), bsim = bts.lista[3];
  const templo = () => { vez++; comNomes = true; tocou = null; if (simetria) poeSimetria(false); limpaNums(); mostraModo('templo'); P.olha(perto, 700); };
  return { conta, poeSimetria, mostraModo, pecas, desafios: [
    { texto: 'Conta as colunas da **fachada** do Pártenon, com o botão ou tocando em cada uma.', prepara: templo, feito: () => cont.fachada.size === 8, resolve: () => conta('fachada'), depois: 'São **8** colunas na fachada. Muitos templos gregos tinham só 6: o Pártenon era dos grandes.' },
    { texto: 'Agora conta as de um **lado** (o comprido).', prepara: templo, feito: () => cont.lado.size === 17, resolve: () => conta('lado'), depois: 'São **17**. As dos cantos contam na fachada e no lado. Um a mais que o dobro de 8: era a regra das proporções.' },
    { texto: 'Compara os capitéis e toca na coluna **jónica**.', prepara() { templo(); comNomes = false; mostraModo('ordens'); }, feito: () => tocou === 'jonica', resolve: () => { tocou = 'jonica'; info.poe(O[1][2]); }, depois: 'A **jónica** tem volutas. As colunas exteriores do Pártenon são **dóricas**, de capitel liso.' },
    { texto: 'Liga a **simetria**: o que faz o plano ao edifício?', prepara: templo, feito: () => simetria && sul.g.visible && sul.g.scale.z === 1, resolve: () => poeSimetria(true), depois: 'Divide o templo em duas metades iguais, como um espelho. Essa **harmonia** era o ideal de beleza dos Gregos.' }] };
}
