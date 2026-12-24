// Modelo de partículas: 90 partículas de água numa caixa, de −20 °C a 120 °C, com o gráfico temperatura-tempo ao vivo.
import { T } from '../tres/motor.js';
import { grupo, em, caixa, esfera, cilindro, cone, toro, mat, vidro, forma } from '../tres/pecas3.js';
import { limita, num } from '../nucleo/util.js';

const N = 90, D = .3, LX = 1.2, LZ = .5, ALTO = 3.05;
// «Q» é o calor dado, em segundos de chama: gelo a aquecer, fusão, água a aquecer, ebulição, vapor (tempos encurtados)
const F0 = 5, F1 = 12, E0 = 21, E1 = 33, FIM = 37;
const temp = q => q < F0 ? -20 + 4 * q : q <= F1 ? 0 : q < E0 ? 100 * (q - F1) / (E0 - F1) : q <= E1 ? 100 : 100 + 20 * (q - E1) / (FIM - E1);
const COR = ['#BDEBFF', '#2D8CF0', '#FF7FA6'];

export default {
  async criar(P, ui) {
    P.fundo('#BBA6FF', '#EFE9FF'); P.chao('#D5C8FF', 2.6).position.y -= 1.24;
    P.olha({ para: [.15, 1.0, 0], cabe: [3.9, 4.7], az: 0, el: 12, elMin: 3, elMax: 45, azMin: -35, azMax: 35 });
    // caixa de vidro
    const c = grupo(); P.poe(c);
    const v = vidro('gelo', .12), vid = caixa(LX * 2 + .1, ALTO + .1, LZ * 2 + .1, v, { r: .07 }); vid.position.y = ALTO / 2; vid.castShadow = false; vid.renderOrder = 3; c.add(vid);
    c.add(em(caixa(LX * 2 + .26, .12, LZ * 2 + .26, '#7E6BD0', { r: .05 }), 0, -.08, 0), em(caixa(LX * 2 + .2, .09, LZ * 2 + .2, '#A996F0', { r: .04 }), 0, ALTO + .08, 0));
    // suporte, bico e chama; para arrefecer, um bloco de gelo
    for (const x of [-LX, LX]) c.add(em(cilindro(.05, 1.1, '#8B95AA'), x, -1.22, 0));
    const bico = grupo(cilindro(.34, .1, 'cinzae'), em(cilindro(.11, .36, '#9AA5BA'), 0, .06, 0), em(toro(.12, .03, 'cinzae'), 0, .42, 0, { rot: [90, 0, 0] })); bico.position.y = -1.22; c.add(bico);
    const fm = (cor, op) => new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false }), lingua = (r, a, m) => { const g = new T.LatheGeometry([[0, 0], [r * .8, a * .08], [r, a * .25], [r * .7, a * .55], [0, a]].map(([x, y]) => new T.Vector2(x, y)), 20); return new T.Mesh(g, m); };
    const chama = grupo([-.28, 0, .28].map((x, i) => { const g = grupo(lingua(.13, i === 1 ? .46 : .34, fm('#FF9F1C', .85)), lingua(.07, i === 1 ? .28 : .2, fm('#FFE58A', .95))); g.position.x = x; g.userData.g = g; return g; })); chama.position.y = -.79; chama.scale.set(1.25, 1.15, 1.25); chama.visible = false; c.add(chama);
    const frio = grupo([[-.55, 0, 14], [0, .03, -8], [.55, 0, 20]].map(([x, y, r]) => em(caixa(.42, .34, .42, mat('#CDEFFF', { alfa: .9, rug: .12 }), { r: .09 }), x, y, .12, { rot: [0, r, r / 3] }))); frio.position.y = -.52; frio.visible = false; c.add(frio);
    // termómetro
    const tm = grupo(em(cilindro(.11, 2.7, mat('branco', { alfa: .45 }), { bis: .08 }), 0, .15, 0), em(esfera(.19, '#FF4D5E'), 0, .14, 0)), col = em(cilindro(.055, 1, '#FF4D5E', { bis: .01 }), 0, .2, 0); tm.add(col); tm.position.set(LX + .42, 0, .2); c.add(tm);
    const yT = t => .2 + (t + 20) / 140 * 2.45; for (const t of [0, 100]) tm.add(em(caixa(.32, .025, .05, 'tinta', { r: .008 }), .02, yT(t), .1));
    const r0 = P.rotulo('0', new T.Vector3(LX + .7, yT(0), .2)), r100 = P.rotulo('100', new T.Vector3(LX + .7, yT(100), .2)), rT = P.rotulo('', new T.Vector3(LX + .42, 3.14, .2), { cls: 'forte' });
    // ——— partículas ———
    const malha = new T.InstancedMesh(new T.SphereGeometry(D / 2 * .98, 20, 14), new T.MeshPhysicalMaterial({ roughness: .28, clearcoat: .8 }), N); malha.frustumCulled = false; malha.castShadow = true; c.add(malha);
    const lugares = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) lugares.push({ x: (i - 2.5) * D, y: D / 2 + j * D, z: (k - 1) * D, o: j * 100 + Math.abs(i - 2.5) * 3 + Math.abs(k - 1) });
    lugares.sort((a, b) => a.o - b.o);
    const al = () => Math.random() - .5, L = lugares.map((l, i) => ({ e: 0, s: i, x: l.x, y: l.y, z: l.z, vx: 0, vy: 0, vz: 0, f: i * 2.39, o: (i * 0.618) % 1 }));
    let Q = 0, modo = 0, tg = 0, pts = [[0, -20]], ultimo = 0;
    const M = new T.Matrix4(), C = new T.Color(), cores = COR.map(x => new T.Color(x));
    const fracs = () => [limita((Q - F0) / (F1 - F0), 0, 1), limita((Q - E0) / (E1 - E0), 0, 1)];
    const contas = () => { const n = [0, 0, 0]; for (const p of L) n[p.e]++; return n; };
    /** Passa partículas de um estado a outro até bater com o calor dado. */
    function acerta() {
      const [f, g] = fracs(), ng = Math.round(g * N), ns = Math.round((1 - f) * N), n = contas();
      // fusão: saem as de cima; solidificação: a mais próxima ocupa o lugar livre
      while (n[0] > ns) { const p = L.filter(x => x.e === 0).reduce((a, b) => b.s > a.s ? b : a); p.e = 1; p.vx = al() * .8; p.vz = al() * .8; p.vy = .3; p.s = -1; n[0]--; n[1]++; }
      while (n[2] > ng) { const l = L.filter(x => x.e === 2), p = l.reduce((a, b) => b.y < a.y ? b : a); p.e = 1; p.vy = -.6; n[2]--; n[1]++; }
      while (n[0] < ns && n[1] > 0) { const s = n[0], q = lugares[s], p = L.filter(x => x.e === 1).reduce((a, b) => (b.x - q.x) ** 2 + (b.y - q.y) ** 2 + (b.z - q.z) ** 2 < (a.x - q.x) ** 2 + (a.y - q.y) ** 2 + (a.z - q.z) ** 2 ? b : a); p.e = 0; p.s = s; n[0]++; n[1]--; }
      while (n[2] < ng && n[1] > 0) { const l = L.filter(x => x.e === 1), p = l.reduce((a, b) => b.y + b.o > a.y + a.o ? b : a); p.e = 2; p.vy = 1.4 + Math.random(); p.vx = al() * 3; p.vz = al() * 2; n[2]++; n[1]--; }
    }
    function mexe(dt, t) {
      const K = temp(Q), agita = limita((K + 20) / 140, 0, 1), vib = .008 + .022 * limita((K + 20) / 20, 0, 1), passos = Math.max(1, Math.ceil(dt / .02)), h = dt / passos;
      for (let n = 0; n < passos; n++) {
        for (const p of L) {
          if (p.e === 0) { const q = lugares[p.s], k = 1 - .002 ** h; p.x += (q.x - p.x) * k; p.y += (q.y - p.y) * k; p.z += (q.z - p.z) * k; continue; }
          if (p.e === 1) { const a = 5 + 9 * agita; p.vx += al() * a * h * 9; p.vz += al() * a * h * 9; p.vy += al() * a * h * 5 - 6 * h; const m = .2 ** h; p.vx *= m; p.vz *= m; p.vy *= m; const s = Math.hypot(p.vx, p.vy, p.vz), max = .5 + agita; if (s > max) { p.vx *= max / s; p.vy *= max / s; p.vz *= max / s; } }
          else { const s = Math.hypot(p.vx, p.vy, p.vz) || 1, alvo = 1.7 + 1.2 * agita, k = 1 + (alvo / s - 1) * h * 3; p.vx *= k; p.vy *= k; p.vz *= k; }
          p.x += p.vx * h; p.y += p.vy * h; p.z += p.vz * h;
        }
        // não se atravessam
        for (let i = 0; i < N; i++) { const a = L[i]; if (a.e === 2) continue; for (let j = i + 1; j < N; j++) { const b = L[j]; if (b.e === 2 || (!a.e && !b.e)) continue; const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d2 = dx * dx + dy * dy + dz * dz; if (d2 >= D * D * .9 || d2 < 1e-8) continue; const d = Math.sqrt(d2), s = (D * .95 - d) / d * .5, wa = !a.e ? 0 : !b.e ? 2 : 1, wb = 2 - wa; a.x -= dx * s * wa; a.y -= dy * s * wa; a.z -= dz * s * wa; b.x += dx * s * wb; b.y += dy * s * wb; b.z += dz * s * wb; } }
        for (const p of L) { if (p.e === 0) continue; const r = D / 2; for (const [k, vk, min, max] of [['x', 'vx', -LX + r, LX - r], ['y', 'vy', r, ALTO - r], ['z', 'vz', -LZ + r, LZ - r]]) { if (p[k] < min) { p[k] = min; p[vk] = Math.abs(p[vk]) * (p.e === 2 ? 1 : .3); } else if (p[k] > max) { p[k] = max; p[vk] = -Math.abs(p[vk]) * (p.e === 2 ? 1 : .3); } } }
      }
      L.forEach((p, i) => { const s = p.e === 0, w = t * 34 + p.f; M.makeTranslation(p.x + (s ? Math.sin(w) * vib : 0), p.y + (s ? Math.sin(w * 1.31 + 2) * vib : 0), p.z + (s ? Math.sin(w * .87 + 4) * vib : 0)); malha.setMatrixAt(i, M); malha.setColorAt(i, C.copy(cores[p.e])); });
      malha.instanceMatrix.needsUpdate = true; malha.instanceColor.needsUpdate = true;
    }
    // ——— painel ———
    const info = ui.info('');
    const desenha = () => { const fim = Math.max(40, Math.ceil(tg / 20) * 20); if (fim !== g._f) { g._f = fim; g.eixos({ x: [0, fim, 'tempo (encurtado)', fim / 4] }); g.guia('g0', { y: 0 }, 'funde 0 °C'); g.guia('g1', { y: 100, esq: true }, 'ferve 100 °C'); } g.linha('t', pts, 'k1', { larg: 3.5 }); g.ponto('p', tg, temp(Q), 'k2'); };
    const diz = () => {
      const K = Math.round(temp(Q)), [ns, nl, ng] = contas(), quem = [ns && `<i style="color:#3C9FD0">●</i> sólido`, nl && `<i style="color:${COR[1]}">●</i> líquido`, ng && `<i style="color:${COR[2]}">●</i> gás`].filter(Boolean);
      const frase = Q > F0 && Q < F1 ? (modo < 0 ? 'solidificação: a temperatura não muda' : 'fusão: a temperatura não muda') : Q > E0 && Q < E1 ? (modo < 0 ? 'condensação: a temperatura não muda' : 'ebulição: a temperatura não muda') : ns === N ? 'arrumadas e juntas, só vibram' : nl === N ? 'juntas, deslizam umas sobre as outras' : ng === N ? 'afastadas, movem-se livremente' : '';
      const x = quem.join('  ') + (frase ? `<br>${frase[0].toUpperCase() + frase.slice(1)}.` : ''); if (info._x !== x) { info._x = x; info.firstChild.innerHTML = x; }
      rT.poe(`${K < 0 ? '−' : ''}${num(Math.abs(K))} °C`); col.scale.y = yT(temp(Q)) - .2;
    };
    const liga = m => { modo = m; chama.visible = m > 0; frio.visible = m < 0; botoes.lista.forEach((b, i) => b.classList.toggle('on', i === [1, -1, 0].indexOf(m))); diz(); };
    const botoes = ui.botoes([{ t: 'Aquecer', i: 'fogo', f: () => liga(1) }, { t: 'Arrefecer', i: 'neve', f: () => liga(-1) }, { t: 'Parar', i: 'pausa', on: true, f: () => liga(0) }]);
    const g = ui.grafico({ x: [0, 40, 'tempo (encurtado)', 10], y: [-20, 120, 'T (°C)', 40], alt: 132, fmtX: v => v ? v + ' s' : '0' });
    const marca = () => { if (tg - ultimo >= .25) { ultimo = tg; pts.push([tg, temp(Q)]); if (pts.length > 600) pts = pts.filter((_, i) => !(i % 2)); } };
    /** Dá (ou tira) calor dt segundos e regista no gráfico. */
    const calor = dq => { while (Math.abs(dq) > 1e-6) { const p = limita(dq, -.25, .25); dq -= p; const q = limita(Q + p, 0, FIM), feito = Math.abs(q - Q); Q = q; if (!feito) break; tg += feito; marca(); } acerta(); desenha(); diz(); };
    const poe = q => { Q = q; tg = 0; ultimo = 0; pts = [[0, temp(q)]]; liga(0); const [f, gv] = fracs(); L.forEach((p, i) => { const l = lugares[i]; Object.assign(p, { e: 0, s: i, x: l.x, y: l.y, z: l.z, vx: 0, vy: 0, vz: 0 }); }); acerta(); for (const p of L) if (p.e === 2) { p.vx = al() * 3; p.vy = al() * 3; p.vz = al() * 2; p.x = al() * 2 * LX; p.y = Math.random() * ALTO; p.z = al() * 2 * LZ; } desenha(); diz(); return f + gv; };
    let relogio = 0, tt = 0; P.cada((dt, t) => { tt = t; if (modo) { relogio += dt; if (relogio > .08) { calor(modo * relogio); relogio = 0; if ((modo > 0 && Q >= FIM) || (modo < 0 && Q <= 0)) liga(0); } } chama.children.forEach((o, i) => { o.scale.set(1, 1 + Math.sin(t * 17 + i * 2) * .14, 1); }); mexe(dt, t); });
    poe(0); mexe(.016, 0);
    const leva = async alvo => { liga(alvo > Q ? 1 : -1); const a = Q; await P.anima(1400, k => calor(a + (alvo - a) * k - Q), 'linear'); calor(alvo - Q); liga(0); };
    return { liga, poe, leva, mexe, desafios: [
      { texto: '**Aquece** o gelo até chegares ao primeiro **patamar** do gráfico.', prepara: () => poe(0), feito: () => Q > F0 + 2 && Q < F1, resolve: () => leva(9), depois: 'Aos **0 °C** o gelo funde. Vês sólido e líquido ao mesmo tempo e a temperatura fica parada até fundir tudo.' },
      { texto: 'Continua a aquecer até ficar **tudo em gás**.', prepara: () => { if (Q < F0 || Q >= E1) poe(9); }, feito: () => Q >= E1, resolve: () => leva(35), depois: 'Aos **100 °C** há um segundo patamar: a ebulição. No gás, as partículas são as mesmas e do mesmo tamanho, mas estão muito afastadas.' },
      { texto: '**Arrefece** até voltar tudo a **sólido**.', prepara: () => poe(FIM), feito: () => Q <= F0, resolve: () => leva(2), depois: 'Primeiro **condensação** (a 100 °C), depois **solidificação** (a 0 °C): o mesmo caminho ao contrário, com os mesmos patamares.' },
      { texto: 'No patamar continuas a aquecer e a temperatura não sobe. Para onde vai a energia?', pergunta: true, ops: ['Perde-se toda para o ar', 'Serve para separar e desarrumar as partículas', 'Serve para aumentar as partículas'], certa: 1, prepara: () => poe(9), depois: 'A energia serve para **desfazer a arrumação** e afastar as partículas. Só quando todas mudam de estado é que a temperatura volta a subir.' }] };
  },
};
