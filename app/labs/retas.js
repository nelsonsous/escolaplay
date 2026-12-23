// Duas retas (varas) cortadas por uma secante que se roda com o dedo. Oito ângulos: amplitudes iguais têm a mesma cor.
import { T } from '../tres/motor.js';
import { em, grupo, caixa, esfera, forma } from '../tres/pecas3.js';
import { letreiro, vara, v3 } from './pecas-quadro.js';

const CY = 4, H = 1.8, MEIO = 3.9, R = 1.3, INCLINA = 12, G = Math.PI / 180;
// setores: 0 em cima à direita, 1 em cima à esquerda, 2 em baixo à esquerda, 3 em baixo à direita; cruzamento 0 = reta r, 1 = reta s
const PARES = {
  opostos: { nome: 'Verticalmente opostos', l: [[[0, 0], [0, 2]], [[0, 1], [0, 3]], [[1, 0], [1, 2]], [[1, 1], [1, 3]]] },
  corresp: { nome: 'Correspondentes', l: [0, 1, 2, 3].map(i => [[0, i], [1, i]]) },
  altint: { nome: 'Alternos internos', l: [[[0, 2], [1, 0]], [[0, 3], [1, 1]]] },
  altext: { nome: 'Alternos externos', l: [[[0, 0], [1, 2]], [[0, 1], [1, 3]]] },
};
const geos = new Map();
/** Setor de círculo com amplitude a, a começar no eixo X. */
function setorGeo(a) {
  if (!geos.has(a)) { const n = Math.max(3, Math.round(a / 4)), pts = [[0, 0], ...Array.from({ length: n + 1 }, (_, i) => [Math.cos(a * G * i / n) * R, Math.sin(a * G * i / n) * R])], g = forma(pts, .18, 'coral', { r: .035 }).geometry; g._comum = true; geos.set(a, g); }
  return geos.get(a);
}

export default {
  async criar(P, ui) {
    P.fundo('#D9E2FF', '#A9BEFF'); P.chao('#EDF2FF', 4.4, { a: .4 }); P.olha({ para: [0, CY - .55, 0], cabe: [9.3, 8.4], az: 0, el: 8, elMin: 0, elMax: 35, azMin: -35, azMax: 35, zoom: [.65, 1.3] });
    let th = 65, incl = 0, vIncl = 0, paralelas = true, modo = null, iPar = -1, escolhidos = [], sujo = true;
    const material = c => P.mat(c, { unico: true });
    // as duas retas e os seus apoios
    const retas = [0, 1].map(() => P.poe(vara('branco', .12))), pontas = [0, 1].map(() => [0, 1].map(() => P.poe(esfera(.12, 'branco', { n: 16 })))), nomes = ['r', 's'].map(n => P.poe(letreiro(n, { h: .62, frente: true })));
    P.poe(em(caixa(1.5, .42, 1.1, 'azule', { r: .15 }), 0, .2, -.35), em(caixa(.3, 6.2, .2, 'azulc', { r: .08 }), 0, 3.2, -.55));
    const sec = P.poe(vara('azule', .13)), punho = P.poe(grupo(esfera(.34, 'verde'), em(esfera(.12, 'branco', { n: 12 }), 0, 0, .27))), cauda = P.poe(esfera(.14, 'azule', { n: 16 }));
    const centro = i => { const y = i ? -H : H; return v3(y / Math.tan(th * G), CY + y); }; // a secante passa sempre em (0, CY)
    const setores = [0, 1].flatMap(c => [0, 1, 2, 3].map(i => { const m = new T.Mesh(setorGeo(90), material('coral')); m.castShadow = m.receiveShadow = true; const t = letreiro('', { h: .5, frente: true }); P.poe(m, t); return { c, i, m, t, z: 0, q: 0 }; }));
    const info = ui.info('');
    const amp = (c, i) => { const a = th - (c ? incl : 0); return i % 2 ? 180 - a : a; };
    const corDe = (c, i) => { const a = amp(c, i), ar = th, br = 180 - th; if (a === 90 && (!c || incl === 0)) return 'coral'; if (a === ar || a === br) return a < 90 ? 'coral' : a > 90 ? 'amarelo' : 'coral'; return a < 90 ? 'turq' : 'violetac'; };
    const sel = (c, i) => escolhidos.some(([a, b]) => a === c && b === i);
    function texto() {
      const e = escolhidos, base = paralelas ? '*r* e *s* são paralelas' : '*r* e *s* **não** são paralelas';
      if (modo && iPar >= 0) { const [[c1, i1], [c2, i2]] = PARES[modo].l[iPar], a = amp(c1, i1), b = amp(c2, i2); return `${PARES[modo].nome}: **${a}°** e **${b}°**, ${a === b ? 'iguais' : 'diferentes'}${a !== b ? ` (${base})` : ''}.`; }
      if (e.length === 1) return `Escolheste um ângulo de **${amp(...e[0])}°**. Toca noutro.`;
      if (e.length === 2) { const n = nomeDe(e); return `${amp(...e[0])}° e ${amp(...e[1])}°: **${n ? PARES[n].nome.toLowerCase() : 'nenhum dos quatro pares'}**.`; }
      const d = [...new Set(setores.map(s => amp(s.c, s.i)))].sort((a, b) => a - b); return `${base}. ${d.length > 1 ? `Amplitudes: **${d.map(a => a + '°').join(', ')}**.` : 'Os oito ângulos medem **90°**.'}`;
    }
    const igualPar = (a, b) => a.length === 2 && b.every(([c, i]) => a.some(([x, y]) => x === c && y === i));
    const nomeDe = e => Object.keys(PARES).find(n => PARES[n].l.some(p => igualPar(e, p)));
    function desenha() {
      const u = v3(Math.cos(th * G), Math.sin(th * G)), A = centro(0), B = centro(1), longe = R + .55;
      const topo = A.clone().addScaledVector(u, longe), fundo = B.clone().addScaledVector(u, -longe); sec.liga(fundo.clone().setZ(.1), topo.clone().setZ(.1)); punho.position.copy(topo).setZ(.2); cauda.position.copy(fundo).setZ(.1);
      [A, B].forEach((c, i) => { const t = Math.tan((i ? vIncl : 0) * G), a = v3(-MEIO, c.y + (-MEIO - c.x) * t, .08), b = v3(MEIO, c.y + (MEIO - c.x) * t, .08); retas[i].liga(a, b); pontas[i][0].position.copy(a); pontas[i][1].position.copy(b); const e = c.x < -.05 ? b : a; nomes[i].position.set(e.x * .965, e.y + .45, .2); });
      for (const s of setores) {
        const base = s.c ? Math.round(vIncl) : 0, a = [base, th, base + 180, th + 180][s.i], tam = s.i % 2 ? 180 - (th - base) : th - base, c = s.c ? B : A, meio = (a + tam / 2) * G, ativo = sel(s.c, s.i), apaga = escolhidos.length === 2 && !ativo;
        s.m.geometry = setorGeo(Math.round(tam)); s.m.material.color.set(P.cor(corDe(s.c, s.i))); if (apaga) s.m.material.color.lerp(new T.Color('#FFFFFF'), .7);
        s.m.position.set(c.x + Math.cos(meio) * s.q * .16, c.y + Math.sin(meio) * s.q * .16, -.2 + s.q * .4); s.m.rotation.z = a * G; s.m.scale.setScalar(1 + s.q * .12);
        const d = R * (tam < 50 ? .93 : tam < 75 ? .78 : .63) * (1 + s.q * .2); s.t.poe(amp(s.c, s.i) + '°'); s.t.position.set(c.x + Math.cos(meio) * d, c.y + Math.sin(meio) * d, .2 + s.q * .4);
      }
      info.poe(texto());
    }
    const marca = l => { escolhidos = l; sujo = true; };
    function roda(a) { const n = Math.round(Math.max(35, Math.min(145, a))), v = Math.abs(n - 90) <= 2 ? 90 : n; if (v !== th) { if (v % 5 === 0) P.som('escolhe'); th = v; sujo = true; } }
    const paraAngulo = q => { let a = Math.atan2(q.y - CY, q.x) / G; if (a < 0) a += 180; roda(a); };
    P.arrasta([punho, sec, cauda], { plano: new T.Plane(v3(0, 0, 1), 0), move: (o, w, q) => paraAngulo(q) });
    P.toca(setores.map(s => s.m), o => { const s = setores.find(z => z.m === o); modo = null; iPar = -1; bts.forEach(e => e.classList.remove('on')); if (sel(s.c, s.i)) marca(escolhidos.filter(([c, i]) => c !== s.c || i !== s.i)); else marca([...(escolhidos.length === 2 ? [] : escolhidos), [s.c, s.i]]); P.som('pop'); });
    function mostra(n) { iPar = modo === n ? (iPar + 1) % PARES[n].l.length : 0; modo = n; bts.forEach((e, i) => e.classList.toggle('on', Object.keys(PARES)[i] === n)); marca(PARES[n].l[iPar].map(x => [...x])); }
    const limpa = () => { modo = null; iPar = -1; bts.forEach(e => e.classList.remove('on')); marca([]); };
    const bot = ui.botoes([...Object.entries(PARES).map(([id, p]) => ({ t: p.nome, f: () => mostra(id) })), { t: 'Paralelas', i: 'olho', on: true, f: () => par(!paralelas) }]), bts = bot.lista.slice(0, 4), bp = bot.lista[4];
    function par(v) { if (v === paralelas) return; paralelas = v; incl = v ? 0 : INCLINA; bp.classList.toggle('on', v); sujo = true; const a = vIncl; P.anima(500, k => { vIncl = a + (incl - a) * k; sujo = true; }); }
    const poe = (a, p = true) => { th = a; par(p); limpa(); };
    P.cada(dt => { for (const s of setores) { const q = sel(s.c, s.i) && escolhidos.length ? 1 : 0; if (Math.abs(q - s.q) > .002) { s.q += (q - s.q) * (1 - .0001 ** dt); sujo = true; } } if (sujo) { sujo = false; desenha(); } });
    desenha();

    return { roda, poe, mostra, punho, setores, desafios: [
      { texto: 'Roda a secante (puxa a bola verde) até um ângulo medir **70°**.', prepara: () => poe(115), feito: () => paralelas && (th === 70 || th === 110), resolve: () => roda(70), depois: 'Há só duas amplitudes: **70°** e **110°**. Somam 180°, porque juntos fazem um ângulo raso.' },
      { texto: 'Há uma posição em que os **oito** ângulos ficam todos iguais. Encontra-a.', prepara: () => poe(55), feito: () => paralelas && th === 90, resolve: () => roda(90), depois: 'Com a secante **perpendicular** às paralelas, os oito ângulos medem 90°. Ficam todos da mesma cor.' },
      { texto: 'Toca em dois ângulos **alternos internos**.', prepara: () => poe(65), feito: () => !modo && nomeDe(escolhidos) === 'altint', resolve: () => marca([[0, 2], [1, 0]]), depois: 'Estão **entre** as paralelas, em lados **opostos** da secante. Medem o mesmo porque *r* e *s* são paralelas.' },
      { texto: 'Toca em **Correspondentes**: as amplitudes são diferentes. O que concluis?', pergunta: true, ops: ['*r* e *s* não são paralelas', '*r* e *s* são paralelas', '*r* e *s* são perpendiculares'], certa: 0, prepara: () => poe(65, false), depois: '**Critério de paralelismo**: as retas são paralelas quando os correspondentes são iguais. Se são diferentes, *r* e *s* acabam por se encontrar.' },
    ] };
  },
};
