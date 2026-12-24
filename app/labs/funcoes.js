// A reta y = kx + b numa placa quadriculada: declive, ordenada na origem e um ponto que se arrasta.
// 7.º ano: funções (f(x), objeto e imagem) e proporcionalidade direta (y : x constante só quando a reta passa na origem).
import { T } from '../tres/motor.js';
import { em, grupo, caixa, esfera, cilindro, cone, forma } from '../tres/pecas3.js';
import { num } from '../nucleo/util.js';
import { vara, v3 } from './pecas-quadro.js';

const N = 5, CY = 6.1, Z = .24; // o quadro vai de −5 a 5; CY é a altura da origem; Z é a face da frente
const r2 = v => Math.round(v * 100) / 100;
/** «2x + 1», «−x», «0,5x − 3», «3». */
export const expr = (k, b) => !k ? num(b) : `${k === 1 ? '' : k === -1 ? '−' : num(k)}*x*${b ? (b > 0 ? ' + ' : ' − ') + num(Math.abs(b)) : ''}`;

function quadriculado() {
  const L = 11.2, px = 1536, u = px / L, cv = document.createElement('canvas'); cv.width = cv.height = px; const c = cv.getContext('2d'), X = v => px / 2 + v * u, Y = v => px / 2 - v * u;
  c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, px, px); c.lineCap = 'round';
  for (let i = -N; i <= N; i++) { c.strokeStyle = '#C8D6F5'; c.lineWidth = 4; c.beginPath(); c.moveTo(X(i), Y(-N - .25)); c.lineTo(X(i), Y(N + .25)); c.moveTo(X(-N - .25), Y(i)); c.lineTo(X(N + .25), Y(i)); c.stroke(); }
  c.fillStyle = '#17324D'; c.font = `800 ${u * .36}px Grand,Bric,Atk,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = '#FFFFFF'; c.lineWidth = 12; c.lineJoin = 'round';
  const t = (s, x, y) => { c.strokeText(s, x, y); c.fillText(s, x, y); };
  for (let i = -N; i <= N; i++) if (i) { t(num(i), X(i), Y(0) + u * .34); t(num(i), X(0) - u * .34, Y(i)); }
  t('0', X(0) - u * .3, Y(0) + u * .34); c.font = `italic 800 ${u * .48}px Grand,Bric,Atk,sans-serif`; t('x', X(N + .22), Y(0) - u * .4); t('y', X(0) + u * .38, Y(N + .24));
  const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; const m = new T.Mesh(new T.PlaneGeometry(L - .08, L - .08), new T.MeshStandardMaterial({ map: tx, roughness: .75, emissive: '#FFFFFF', emissiveMap: tx, emissiveIntensity: .16 })); m.receiveShadow = true; return m;
}

export default {
  async criar(P, ui, { unidade }) {
    const prop = unidade === 'proporcionalidade';
    P.fundo('#D9E2FF', '#A9BEFF'); P.chao('#EDF2FF', 4.6, { a: .4 }); P.olha({ para: [0, CY - .25, 0], cabe: [12, 12.3], az: 0, el: 6, elMin: -2, elMax: 35, azMin: -38, azMax: 38, zoom: [.6, 1.25] });
    const at = (x, y, z = Z) => v3(x, y + CY, z);
    // quadro, pés e eixos
    P.poe(em(caixa(11.5, 11.5, .42, 'azul', { r: .2 }), 0, CY, -.04), em(quadriculado(), 0, CY, .176), [-3, 3].map(x => em(caixa(1.3, .5, 1.3, 'azule', { r: .18 }), x, .2, -.04)));
    const eixo = (deitado) => { const g = grupo(em(cilindro(.045, 2 * N + .5, 'tinta'), 0, -N - .3, 0), em(cone(.15, .36, 'tinta'), 0, N + .12, 0)); g.position.set(0, CY, Z - .02); if (deitado) g.rotation.z = -Math.PI / 2; return g; };
    P.poe(eixo(false), eixo(true));
    // reta, triângulo do declive, pontos
    let k = 1, b = 1, vk = 1, vb = 1, px = 2, ver = true; // vk, vb: o que se desenha (vai atrás de k, b)
    const reta = P.poe(vara('coral', .13)), pontas = [0, 1].map(() => P.poe(esfera(.13, 'coral', { n: 16 })));
    const perna1 = P.poe(vara('laranja', .075)), perna2 = P.poe(vara('laranja', .075)), tri = P.poe(new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#FFCB3C', transparent: true, opacity: .42, side: T.DoubleSide, depthWrite: false })));
    tri.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(9), 3)); tri.frustumCulled = false;
    const orig = P.poe(grupo(esfera(.24, 'verde'), em(esfera(.09, 'branco', { n: 12 }), 0, 0, .2)));
    // o ponto que se arrasta: uma bolinha com olhos
    const bola = P.poe(grupo(esfera(.34, 'violeta'), [-1, 1].map(l => grupo(em(esfera(.1, 'branco', { n: 12 }), l * .12, .09, .29), em(esfera(.052, 'preto', { n: 10 }), l * .12, .09, .38)))));
    const rk1 = P.rotulo('1', v3(0, 0)), rk2 = P.rotulo('', v3(0, 0), { cls: 'forte' }), ro = P.rotulo('', v3(0, 0)), rp = P.rotulo('', v3(0, 0), { cls: 'forte' });
    const info = ui.info(''), f = x => r2(k * x + b);
    /** Valores de x (de meio em meio) em que o ponto cabe no quadro. */
    const validos = () => { const l = []; for (let x = -N; x <= N; x += .5) if (Math.abs(f(x)) <= N) l.push(x); return l; };
    const vistos = new Map();
    function diz() {
      const y = f(px), e = `**${prop ? '*y*' : 'f(*x*)'} = ${expr(k, b)}**`;
      if (!prop) return info.poe(`${e}. Cada vez que *x* aumenta 1, *y* ${k > 0 ? `aumenta ${num(k)}` : k < 0 ? `diminui ${num(-k)}` : 'não muda'}. A bolinha: f(${num(px)}) = **${num(y)}**.`);
      const q = px ? r2(y / px) : null, igual = !b;
      info.poe(`${e}. ${px ? `Na bolinha, *y* : *x* = ${num(y)} : ${px < 0 ? `(${num(px)})` : num(px)} ${Math.abs(q * px - y) < 1e-9 ? '=' : '≈'} **${num(q)}**. ${igual ? (k ? 'É igual em todos os pontos.' : '') : 'Muda de ponto para ponto.'}` : 'Com *x* = 0 não há quociente: arrasta a bolinha.'}`);
    }
    function etiquetas() {
      ro.poe(`(0, ${num(b)})`); ro.onde.copy(at(-1.15, b + (k > 0 ? .25 : -.25)));
      const y = f(px), x0 = Math.abs(k + b) <= N ? 0 : -1, ex = x0 + 1.55, ey = k * x0 + b + k / 2; rp.poe(`(${num(px)}${px % 1 || y % 1 ? ';' : ','} ${num(y)})`); let lado = px > 2.5 ? -1 : 1, lx = px + lado * .95, ly = y + (k * lado > 0 ? -.45 : .5);
      if (k && Math.abs(lx - ex) < 1.7 && Math.abs(ly - ey) < .9) { if (px > -3) { lado = -lado; lx = px + lado * 1.25; ly = y + (k * lado > 0 ? -.3 : .4); } else ly = ey + (y >= ey ? 1 : -1); }
      rp.onde.copy(at(lx, ly));
    }
    function desenha() {
      // troço da reta dentro do quadro
      let a = -N, z = N; if (Math.abs(vk) > 1e-4) { const u = (-N - vb) / vk, w = (N - vb) / vk; a = Math.max(a, Math.min(u, w)); z = Math.min(z, Math.max(u, w)); }
      const A = at(a, vk * a + vb, Z + .07), B = at(z, vk * z + vb, Z + .07); reta.liga(A, B); pontas[0].position.copy(A); pontas[1].position.copy(B);
      const x0 = Math.abs(vk + vb) <= N ? 0 : -1, y0 = vk * x0 + vb, p0 = at(x0, y0, Z + .05), p1 = at(x0 + 1, y0, Z + .05), p2 = at(x0 + 1, y0 + vk, Z + .05), tem = ver && Math.abs(k) > 0;
      perna1.liga(p0, p1); perna2.liga(p1, p2); tri.geometry.attributes.position.array.set([p0, p1, p2].flatMap(p => [p.x, p.y, p.z - .02])); tri.geometry.attributes.position.needsUpdate = true; perna1.visible &&= tem; perna2.visible &&= tem; tri.visible = tem;
      rk1.ve(tem); rk2.ve(tem); rk1.onde.copy(at(x0 + .5, y0 + (vk > 0 ? -.38 : .4))); rk2.poe((k > 0 ? '+' : '') + num(k)); rk2.onde.copy(at(x0 + 1.55, y0 + vk / 2 + (Math.abs(vk) < 1 ? (vk > 0 ? .25 : -.25) : 0)));
      orig.position.copy(at(0, vb, Z + .12)); bola.position.copy(at(px, vk * px + vb, Z + .3));
    }
    const regista = () => { if (px) vistos.set(`${k},${b},${px}`, { k, b, x: px }); };
    function muda() { const l = validos(); if (!l.includes(px)) px = l.reduce((m, x) => Math.abs(x - px) < Math.abs(m - px) ? x : m, l[0] ?? 0); diz(); etiquetas(); }
    function ponto(x, contar = true) { const l = validos(); const n = l.reduce((m, v) => Math.abs(v - x) < Math.abs(m - x) ? v : m, l[0] ?? 0); if (n !== px) P.som('escolhe'); px = n; if (contar) regista(); diz(); etiquetas(); desenha(); }
    const rk = ui.regua({ t: 'Declive', min: -4, max: 4, passo: .5, valor: k, fmt: num, f: v => { k = v; muda(); } }), rb = ui.regua({ t: 'Ordenada na origem', min: -4, max: 4, valor: b, fmt: num, f: v => { b = v; muda(); } });
    const poe = (a, c, x = 2) => { k = a; b = c; px = x; rk.poe(a); rb.poe(c); vistos.clear(); muda(); };
    P.arrasta(bola, { plano: new T.Plane(v3(0, 0, 1), -(Z + .3)), move: (o, w, q) => { const y = q.y - CY; ponto(Math.round((q.x + k * (y - b)) / (1 + k * k) * 2) / 2); } });
    P.toca([reta], (o, p) => ponto(Math.round((p.x + k * (p.y - CY - b)) / (1 + k * k) * 2) / 2));
    P.cada(dt => { const s = 1 - .00002 ** dt; vk += (k - vk) * s; vb += (b - vb) * s; if (Math.abs(k - vk) < .002) vk = k; if (Math.abs(b - vb) < .002) vb = b; desenha(); });
    muda(); desenha();
    const dois = (kk, bb) => { const l = [...vistos.values()].filter(v => v.k === kk && v.b === bb); return l.length >= 2; };

    const desafios = prop ? [
      { texto: 'Faz a reta passar na **origem**, o ponto (0, 0). Não a deixes deitada.', prepara: () => poe(1, 2), feito: () => !b && !!k, resolve: () => poe(1, 0), depois: 'Reta que passa na origem: é **proporcionalidade direta**, *y* = *kx*. Com *x* = 0, *y* = 0.' },
      { texto: 'Arrasta a bolinha para **dois sítios** e compara *y* : *x* em cada um.', prepara: () => { poe(2, 0, 0); }, feito: () => dois(2, 0), resolve: () => { ponto(1); ponto(2); }, depois: 'Dá sempre **2**: é a constante de proporcionalidade. É também o declive da reta.' },
      { texto: 'Sobe a reta **2 unidades**, sem mudar o declive, e volta a comparar **dois pontos**.', prepara: () => poe(2, 0, 0), feito: () => dois(2, 2), resolve: () => { poe(2, 2, 0); ponto(1); ponto(2); }, depois: 'O quociente muda de ponto para ponto. É uma reta, mas **não** passa na origem: não há proporcionalidade direta.' },
      { texto: 'Faz a reta de uma proporcionalidade direta que passe no ponto **(2, 3)**.', prepara: () => poe(-1, 1), feito: () => !b && k === 1.5, resolve: () => poe(1.5, 0), depois: '*k* = 3 : 2 = **1,5**, logo *y* = 1,5*x*. É o preço das maçãs a 1,50 € o quilo.' },
    ] : [
      { texto: 'Torna a reta mais inclinada, sem a subir: faz **f(*x*) = 3*x***.', prepara: () => poe(1, 0), feito: () => k === 3 && !b, resolve: () => poe(3, 0), depois: 'Mudou o número que multiplica *x*, o **declive**: quando *x* aumenta 1, *y* aumenta 3.' },
      { texto: 'Agora sobe a reta **sem a inclinar**, até passar no ponto (0, 3).', prepara: () => poe(2, 0), feito: () => k === 2 && b === 3, resolve: () => poe(2, 3), depois: 'Só mudou o número que se soma, a **ordenada na origem**: f(*x*) = 2*x* + 3. É o valor de *y* quando *x* = 0.' },
      { texto: 'Faz uma reta que **desça** quando *x* aumenta e que passe em (0, 2).', prepara: () => poe(2, -1), feito: () => k < 0 && b === 2, resolve: () => poe(-1, 2), depois: 'Desce porque o **declive é negativo**: por cada 1 para a direita, *y* diminui.' },
      { texto: 'Em f(*x*) = 2*x* + 1, qual é o **objeto** que tem imagem 5?', pergunta: true, ops: ['11', '2', '3'], certa: 1, prepara: () => poe(2, 1, 0), depois: '2*x* + 1 = 5 dá *x* = **2**. Confirma no gráfico: a reta passa em (2, 5). (O 11 é a imagem de 5.)' },
    ];
    return { poe, ponto, bola, desafios };
  },
};
