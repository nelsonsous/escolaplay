// Peças partilhadas pelos filmes de História: maquetas de Atenas e da cidade romana (adaptadas de app/labs/acropole.js e roma.js).
import { T } from '../../app/tres/motor.js'; import { grupo, mat } from '../../app/tres/pecas3.js'; import { fbm, passo01 } from '../../app/tres/terreno.js';
import { monta, bloco, tambor, bola, telhado, vao, coluna, colunas, oliveira, pessoa, MARMORE, PEDRA, PEDRA2, TELHA } from '../../app/labs/pecas-classicas.js';

// ——— Atenas ———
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
  const cores = ['#FFFFFF', '#FFF1D6', '#8FB6FF', '#F3E3C3', '#FFFFFF', '#E6D2AE', '#6F9CF5']; let n = 0; // na assembleia só há cidadãos: túnicas claras
  for (const [r, q, y] of [[.36, 6, .11], [.6, 10, .075], [.83, 13, .02]]) for (let i = 0; i < q; i++) { const a = .06 + i / (q - 1) * (Math.PI - .12); pessoa(m, Math.cos(a) * r, y, Math.sin(a) * r, cores[n++ % 7], .85, 180); }
  g.add(m.faz()); return g;
}

// ——— Roma ———
const AGUA = '#2FB4EA';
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
export { H, altura, pinta, meiaPartenon, propileus, erecteion, nike, agora, pnyx, temploRomano, forum, anfiteatro };

// ——— gente com braços (para os planos de perto) ———
import { em, torno, esfera, capsula, cilindro } from '../../app/tres/pecas3.js';
const PELES = ['pele1', 'pele2', 'pele1', 'pele3'];
/** Uma figura de ~1,1 de altura. quem: 'cidadao' (túnica branca, barba), 'mulher' (vestido comprido, carrapito), 'meteco' (chapéu de viagem), 'escravo' (túnica curta). .braco(k) levanta o braço direito (0 a 1). */
export function figura(quem = 'cidadao', i = 0) {
  const pele = PELES[i % 4], c = { cidadao: '#FFFFFF', mulher: '#F0569E', meteco: '#1F9E77', escravo: '#8A6A50' }[quem], curta = quem === 'escravo', g = grupo(), b = curta ? .22 : 0;
  if (curta) for (const l of [-1, 1]) g.add(em(capsula(.055, .18, pele), l * .09, .13, 0));
  g.add(torno([[0, b], [quem === 'mulher' ? .27 : .22, b], [quem === 'mulher' ? .24 : .2, b + .06], [.15, .5], [.13, .62], [0, .66]], c), em(esfera(.18, pele), 0, .82, 0));
  g.add(em(esfera(.19, i % 3 ? '#5B3420' : '#2E1E14', { esc: [1, .78, 1] }), 0, .9, -.035));
  for (const l of [-1, 1]) g.add(em(esfera(.025, 'preto', { n: 10 }), l * .065, .83, .166));
  if (quem === 'cidadao') g.add(em(esfera(.1, i % 3 ? '#5B3420' : '#2E1E14', { esc: [1.1, .75, .7] }), 0, .73, .11), em(cilindro(.156, .06, '#3D7BFF'), 0, .46, 0));
  if (quem === 'mulher') g.add(em(esfera(.1, i % 3 ? '#5B3420' : '#2E1E14'), 0, 1.01, -.1));
  if (quem === 'meteco') g.add(em(cilindro(.27, .035, '#D9A441'), 0, .955, 0), em(cilindro(.13, .11, '#D9A441'), 0, .97, 0));
  const braco = l => { const p = grupo(em(capsula(.06, .34, pele), 0, -.2, 0)); p.position.set(l * .21, .64, 0); p.rotation.z = l * .22; g.add(p); return p; };
  braco(-1); const d = braco(1); g.braco = k => { d.rotation.z = .22 + k * 2.75; };
  return g;
}
