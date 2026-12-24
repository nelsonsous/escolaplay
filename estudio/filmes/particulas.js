// Sólido, líquido e gás (7.º ano, Físico-Química): o gelo a aquecer visto por dentro, com o gráfico a desenhar-se ao lado.
import { T } from '../../app/tres/motor.js'; import { em, grupo, caixa, cilindro, toro, vidro } from '../../app/tres/pecas3.js';

const N = 72, D = .36, LX = 1.45, LZ = .56, ALTO = 3.7, AZUL = '#2D8CF0', AMAR = '#FFCB3C', AGUA = [[0, -10], [2, 0], [6, 0], [10, 50], [14, 100], [18, 100], [20, 112]];
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), al = () => Math.random() - .5;
const interp = (pts, u) => { for (let i = 1; i < pts.length; i++) if (u <= pts[i][0]) { const [a, ya] = pts[i - 1], [b, yb] = pts[i]; return ya + (yb - ya) * (u - a) / (b - a); } return pts.at(-1)[1]; };

/** Uma caixa de vidro com partículas. u é o minuto do gráfico de aquecimento: até 2 sólido, 2 a 6 funde, 14 a 18 ferve. */
function caixaP(P, x0, y0 = 0) {
  const c = grupo(); c.position.set(x0, y0, 0); P.poe(c);
  const vid = caixa(LX * 2 + .1, ALTO + .1, LZ * 2 + .1, vidro('gelo', .12), { r: .08 }); vid.position.y = ALTO / 2; vid.castShadow = false; vid.renderOrder = 3;
  c.add(vid, em(caixa(LX * 2 + .28, .14, LZ * 2 + .28, '#3B2A86', { r: .06 }), 0, -.09, 0), em(caixa(LX * 2 + .22, .1, LZ * 2 + .22, '#A996F0', { r: .04 }), 0, ALTO + .09, 0));
  const malha = new T.InstancedMesh(new T.SphereGeometry(D / 2 * .97, 24, 16), new T.MeshPhysicalMaterial({ roughness: .28, clearcoat: .8 }), N); malha.frustumCulled = false; malha.castShadow = true; c.add(malha);
  const lug = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) lug.push({ x: (i - 2.5) * D, y: D / 2 + j * D, z: (k - 1) * D, o: j * 100 + Math.abs(i - 2.5) * 3 + Math.abs(k - 1) });
  lug.sort((a, b) => a.o - b.o);
  const L = lug.map((l, i) => ({ e: 0, s: i, x: l.x, y: l.y, z: l.z, vx: 0, vy: 0, vz: 0, f: i * 2.39, o: (i * .618) % 1, marca: l.x === -.5 * D && l.z === D && l.y === D * 1.5 }));
  const M = new T.Matrix4(), C = new T.Color(); let u = 0, temp = -10, marcar = true;
  function acerta() {
    const f = lim((u - 2) / 4), g = lim((u - 14) / 4), ng = Math.round(g * N), ns = Math.round((1 - f) * N), n = [0, 0, 0]; for (const p of L) n[p.e]++;
    while (n[0] > ns) { const p = L.filter(q => q.e === 0).reduce((a, b) => b.s > a.s ? b : a); p.e = 1; p.vx = al() * .8; p.vz = al() * .8; p.vy = .3; n[0]--; n[1]++; }
    while (n[2] < ng && n[1] > 0) { const p = L.filter(q => q.e === 1).reduce((a, b) => b.y + b.o > a.y + a.o ? b : a); p.e = 2; p.vy = 1.4 + Math.random(); p.vx = al() * 3; p.vz = al() * 2; n[2]++; n[1]--; }
  }
  function mexe(dt, t) {
    const agita = lim((temp + 10) / 120), vib = .016 + .02 * lim((temp + 10) / 10), passos = Math.max(1, Math.ceil(dt / .02)), h = dt / passos;
    for (let n = 0; n < passos; n++) {
      for (const p of L) {
        if (p.e === 0) { const q = lug[p.s]; p.x = q.x; p.y = q.y; p.z = q.z; continue; }
        if (p.e === 1) { const a = 5 + 9 * agita; p.vx += al() * a * h * 9; p.vz += al() * a * h * 9; p.vy += al() * a * h * 5 - 6 * h; const m = .2 ** h; p.vx *= m; p.vy *= m; p.vz *= m; const s = Math.hypot(p.vx, p.vy, p.vz), max = .45 + agita * .8; if (s > max) { p.vx *= max / s; p.vy *= max / s; p.vz *= max / s; } }
        else { const s = Math.hypot(p.vx, p.vy, p.vz) || 1, k = 1 + ((1.9 + agita) / s - 1) * h * 3; p.vx *= k; p.vy *= k; p.vz *= k; }
        p.x += p.vx * h; p.y += p.vy * h; p.z += p.vz * h;
      }
      for (let i = 0; i < N; i++) { const a = L[i]; if (a.e === 2) continue; for (let j = i + 1; j < N; j++) { const b = L[j]; if (b.e === 2 || (!a.e && !b.e)) continue; const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d2 = dx * dx + dy * dy + dz * dz; if (d2 >= D * D * .9 || d2 < 1e-8) continue; const d = Math.sqrt(d2), s = (D * .95 - d) / d * .5, wa = !a.e ? 0 : !b.e ? 2 : 1, wb = 2 - wa; a.x -= dx * s * wa; a.y -= dy * s * wa; a.z -= dz * s * wa; b.x += dx * s * wb; b.y += dy * s * wb; b.z += dz * s * wb; } }
      for (const p of L) { if (p.e === 0) continue; const r = D / 2; for (const [k, v, min, max] of [['x', 'vx', -LX + r, LX - r], ['y', 'vy', r, ALTO - r], ['z', 'vz', -LZ + r, LZ - r]]) { if (p[k] < min) { p[k] = min; p[v] = Math.abs(p[v]) * (p.e === 2 ? 1 : .3); } else if (p[k] > max) { p[k] = max; p[v] = -Math.abs(p[v]) * (p.e === 2 ? 1 : .3); } } }
    }
    L.forEach((p, i) => { const s = p.e === 0, w = t * 34 + p.f, m = marcar && p.marca; M.makeTranslation(p.x + (s ? Math.sin(w) * vib : 0), p.y + (s ? Math.sin(w * 1.31 + 2) * vib : 0), p.z + (s ? Math.sin(w * .87 + 4) * vib : 0)); malha.setMatrixAt(i, M); malha.setColorAt(i, C.set(m ? AMAR : AZUL)); });
    malha.instanceMatrix.needsUpdate = true; malha.instanceColor.needsUpdate = true;
  }
  const poe = x => { u = x; temp = interp(AGUA, u); acerta(); };
  mexe(.02, 0); let relogio = 0; P.cada((dt, t) => { if (!c.parent || !dt) return; relogio += dt; mexe(dt, relogio); });
  return { c, poe, get u() { return u; }, get temp() { return temp; }, semMarca() { marcar = false; }, marcada: () => { const p = L.find(q => q.marca), v = new T.Vector3(p.x, p.y, p.z + D / 2); return c.localToWorld(v); }, solta() { for (const p of L) if (p.e === 2) { p.x = al() * 2 * LX; p.y = D + Math.random() * (ALTO - 2 * D); p.z = al() * 2 * LZ; } }, aquece: () => { for (let i = 0; i < 90; i++) mexe(.033, i * .033); } };
}

/** Suporte e chama por baixo da caixa. */
function lume(P, x, y) {
  const g = grupo(); g.position.set(x, y, 0); P.poe(g);
  for (const s of [-1, 1]) g.add(em(cilindro(.06, 1.05, '#C9CFDD'), s * LX, -1.2, 0));
  g.add(em(grupo(cilindro(.36, .12, 'cinzae'), em(cilindro(.12, .36, '#C9CFDD'), 0, .08, 0), em(toro(.13, .035, 'cinzae'), 0, .45, 0, { rot: [90, 0, 0] })), 0, -1.2, 0));
  const lingua = (r, a, cor) => new T.Mesh(new T.LatheGeometry([[0, 0], [r * .8, a * .08], [r, a * .25], [r * .7, a * .55], [0, a]].map(([p, q]) => new T.Vector2(p, q)), 20), new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: .92, depthWrite: false }));
  const ch = [-.32, 0, .32].map((dx, i) => { const f = grupo(lingua(.15, i === 1 ? .55 : .4, '#FF8A1C'), lingua(.08, i === 1 ? .34 : .24, '#FFE58A')); f.position.set(dx, -.72, 0); f.visible = false; g.add(f); return f; });
  let t = 0; P.cada(dt => { t += dt; ch.forEach((f, i) => f.scale.y = 1 + .14 * Math.sin(t * 17 + i * 2)); });
  return on => ch.forEach(f => { f.visible = on; });
}

/** Gráfico temperatura-tempo desenhado em SVG, num cartão. */
function grafico(V, pts, { left, top, w = 560, h = 470, tmax = 20, y = [-20, 125], marcas = [0, 100], titulo }) {
  const e = V.html('', 'v v-cartao'); e.style.cssText += `left:${left}px;top:${top}px;width:${w}px;height:${h}px;padding:0;box-sizing:border-box`;
  const x0 = 100, x1 = w - 30, y0 = h - 66, y1 = 104, X = m => x0 + (x1 - x0) * m / tmax, Y = v => y0 - (y0 - y1) * (v - y[0]) / (y[1] - y[0]), tx = 'font-family:var(--titulo);font-weight:800;fill:#17324D';
  const grau = v => `${v < 0 ? '−' : ''}${Math.abs(Math.round(v))} °C`;
  e.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${marcas.map(v => `<path d="M${x0} ${Y(v)}H${x1}" stroke="#C8D6F5" stroke-width="4" stroke-dasharray="10 10"/><text x="${x0 - 12}" y="${Y(v) + 11}" text-anchor="end" style="${tx};font-size:31px">${v}°</text>`).join('')}<path d="M${x0} ${y1 - 16}V${y0}H${x1}" fill="none" stroke="#17324D" stroke-width="5"/><text x="${x1}" y="${h - 22}" text-anchor="end" style="${tx};font-size:32px">tempo</text><text x="28" y="60" style="${tx};font-size:34px">${titulo}</text><path class="pat" fill="none" stroke="#FFCB3C" stroke-width="26" stroke-linecap="round" opacity=".75"/><path class="l" fill="none" stroke="#6B3FE0" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><circle class="p" r="13" fill="#FF5D5D" stroke="#fff" stroke-width="5"/><text class="t" x="${w - 28}" y="66" text-anchor="end" style="${tx};font-size:50px;fill:#C62B3B"></text></svg>`;
  let ab; const q = s => e.querySelector(s), l = q('.l'), p = q('.p'), t = q('.t'), pat = q('.pat'); V.entra(e, 450); V.som('pop');
  return { e, poe(u) { const v = interp(pts, u), l2 = [...pts.filter(a => a[0] < u), [u, v]]; l.setAttribute('d', l2.map((a, i) => `${i ? 'L' : 'M'}${X(a[0])} ${Y(a[1])}`).join('')); p.setAttribute('cx', X(u)); p.setAttribute('cy', Y(v)); t.textContent = grau(v); if (ab) { const [a, b] = ab, f = Math.max(a, Math.min(b, u)); pat.setAttribute('d', `M${X(a)} ${Y(interp(pts, a))}L${X(f)} ${Y(interp(pts, f))}`); pat.style.display = u > a ? '' : 'none'; } }, sem() { t.textContent = ''; p.style.display = 'none'; }, patamar(a, b, u = b) { ab = [a, b]; this.poe(u); V.som('plim'); } };
}

export default { ano: 7, disc: 'fq', poster: 3, async filme(P, V) {
  const estudio = () => { V.estudio('#7C5CE0', { y: -1.25, perto: 16, longe: 36 }); V.sol([0, 1, 0], 7); };

  // 1 · título
  estudio(); V.camara({ para: [-2.45, 1.6, 0], cabe: [10.2, 5.74], az: 10, el: 12 }); let A = caixaP(P, 0, 0); A.semMarca(); lume(P, 0, 0); V.camara({ az: -4 }, 5.5, 'linear');
  V.titulo('Sólido, líquido, gás', 'Físico-Química', 'claro'); await V.diz('O gelo, a água líquida e o vapor são feitos das mesmas partículas.', 4.8);

  // 2 · sólido
  let G, fogo, rot; const nome = (t, s = 'certo') => { rot.poe(`**${t}**`); V.som(s); };
  await V.corta(() => { estudio(); A = caixaP(P, -3.15, 0); fogo = lume(P, -3.15, 0); V.camara({ para: [0, 1.45, 0], cabe: [12.8, 7.2], az: 0, el: 8 }); rot = P.rotulo('**gelo: sólido**', new T.Vector3(-3.15, ALTO + .55, 0), { cls: 'forte' }); });
  const f2 = V.diz('No gelo, as partículas estão arrumadas e muito juntas. Só vibram no lugar.', 5.8);
  await V.espera(2.6); const am = P.rotulo('segue a amarela', A.marcada().add(new T.Vector3(.1, 1.35, 0))); V.som('pop'); await f2; am.tira();

  /** Aquece da posição atual até ao minuto u, em s segundos. */
  const ate = (u, s) => { const a = A.u; return P.anima(s * 1000, k => { const v = a + (u - a) * k; A.poe(v); G.poe(v); }, 'linear'); };
  const passo = async (frase, u, s) => { const f = V.diz(frase, s); await ate(u, s - .5); await f; };
  G = grafico(V, AGUA, { left: 660, top: 92, titulo: 'Aquecer gelo' }); G.poe(0); fogo(true); V.som('fogo');
  await passo('Aquecemos o gelo. A temperatura sobe e o gráfico regista-a.', 2, 4.6);
  V.som('agua'); nome('fusão', 'pop'); G.patamar(2, 6, A.u);
  await passo('Aos zero graus começa a fusão, e a temperatura deixa de subir: é um patamar.', 3.8, 5.8);
  await passo('A energia que continua a entrar serve para desfazer a arrumação das partículas.', 6, 5.8);
  nome('líquido');
  await passo('No líquido continuam juntas, mas deslizam umas sobre as outras. A temperatura volta a subir.', 13.6, 7);
  await ate(14, .3); V.som('bolha'); nome('ebulição', 'pop'); G.patamar(14, 18, A.u);
  await passo('Aos cem graus é a ebulição. Novo patamar: a energia serve para afastar as partículas.', 17.4, 6.4);
  nome('gás'); await passo('No gás, ficam muito afastadas e movem-se livremente, em todas as direções.', 19.6, 5.6);

  // 3 · o que não muda
  let tres; await V.corta(() => { estudio(); V.camara({ para: [0, 1.5, 0], cabe: [12.8, 7.2], az: 0, el: 10 }); tres = [[-4, 0, 'sólido'], [0, 10, 'líquido'], [4, 19, 'gás']].map(([x, u, n]) => { const c = caixaP(P, x, 0); c.poe(u); c.solta(); c.aquece(); P.rotulo(`**${n}**`, new T.Vector3(x, ALTO + .55, 0), { cls: 'forte' }); return c; }); });
  V.camara({ az: 9 }, 7, 'linear'); await V.diz('São sempre as mesmas partículas, do mesmo tamanho. Muda a distância e o movimento.', 6.2);

  // 4 · pensar
  const SOL = [[0, 20], [2, 50], [4, 80], [6, 80], [8, 80], [10, 110]]; let H;
  await V.corta(() => { estudio(); V.camara({ para: [0, 1.5, 0], cabe: [12.8, 7.2], az: 0, el: 10 }); H = grafico(V, SOL, { left: 290, top: 30, w: 700, h: 470, tmax: 10, y: [0, 125], marcas: [20, 50, 80, 110], titulo: 'Aquecer um sólido' }); H.poe(10); H.sem(); });
  await V.pensa('A que temperatura funde este sólido?', { cls: 'baixo' });
  H.patamar(4, 8, 10); H.sem(); V.som('certo'); const l = V.letreiro('Funde a <b>80 °C</b>'); await V.diz('Aos oitenta graus: é aí que o gráfico faz o patamar.', 3.8); l.sai();

  // 5 · resumo
  await V.corta(() => { estudio(); V.camara({ para: [-3.4, 1.45, 0], cabe: [10.6, 5.96], az: -8, el: 10 }); const c = caixaP(P, 0, 0); c.poe(19); c.semMarca(); c.solta(); c.aquece(); });
  await V.resumo('<span style="color:#fff">Em resumo</span>', ['O estado depende da <b>arrumação</b> e do movimento das partículas.', 'Numa mudança de estado, a água fica a uma <b>temperatura fixa</b>.', 'As partículas são <b>sempre as mesmas</b>.'], { diz: ['O estado depende da arrumação e do movimento das partículas.', 'Enquanto a água muda de estado, a temperatura não muda.', 'As partículas são sempre as mesmas.'] }); await V.espera(.6);
} };
