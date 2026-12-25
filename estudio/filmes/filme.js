// Oficina dos filmes: abre um filme e desenha-o imagem a imagem, sempre igual. Quem filma é ferramentas/filmar.mjs.
const semente = n => () => { n |= 0; n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; Math.random = semente(11);
const { abrePalco } = await import('../../app/tres/palco.js'), { passoA, suspende, T } = await import('../../app/tres/motor.js'), { carrega } = await import('../../app/tres/mundo.js'), pc = await import('../../app/tres/pecas3.js'), { banda } = await import('./banda.js');
const q = new URLSearchParams(location.search), F = (await import(`./${q.get('f')}.js`)).default, FPS = +q.get('fps') || 24, $ = id => document.getElementById(id), html = (s, cls, pai = $('letras')) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = s; pai.append(d); return d; };
document.documentElement.dataset.ano = F.ano; document.documentElement.dataset.disc = F.disc; await Promise.all(['800 60px Grand', '800 60px Bric', '700 30px Atk', '500 30px Atk'].map(f => document.fonts.load(f, 'aãç×1')));
const P = await abrePalco($('cena'), $('sobre')); let t = 0, i = 0, pend = 0, fim = false, erro = null; const legendas = [], marcas = [], fixos = new Set(P.cena.children), rots = new Set(), rotulo = P.rotulo; P.rotulo = (...a) => { const r = rotulo(...a), tira = r.tira; rots.add(r); r.tira = () => { rots.delete(r); tira(); }; return r; };
let cam = { para: [0, 1, 0], cabe: [8, 5], az: 20, el: 20 }, vista = cam, nc = 0, deriva = 0; // cam: para onde vai a câmara; vista: onde está agora
const V = {
  T, P, get t() { return t; },
  /** Espera s segundos de filme. */
  espera: s => P.anima(s * 1000, () => {}, 'linear'),
  /** Carrega qualquer coisa sem que o tempo do filme avance. */
  async carrega(p) { pend++; try { return await p; } finally { pend--; } },
  falando: 0,
  /** Frase da narração, que é também a legenda. Devolve uma promessa que acaba quando a frase acaba. s: duração, se não servir a estimada. */
  diz(texto, s) { const d = s || Math.max(2.2, .9 + texto.replace(/[*_]/g, '').length / 14); legendas.push([+t.toFixed(2), +(t + d).toFixed(2), texto]); V.falando = t + d - .25; return V.espera(d + .15); },
  som(n, atraso = 0, v = 1) { marcas.push([+(t + atraso).toFixed(3), n, v]); },
  /** Câmara: { para:[x,y,z], cabe:[larg,alt], az, el } em s segundos. Um pedido novo interrompe o anterior. */
  camara(o, s = 0, curva = 'suave') { const a = { ...vista }, b = { ...cam, ...o }, meu = ++nc; cam = b; const m = (x, y, k) => Array.isArray(x) ? x.map((v, j) => v + (y[j] - v) * k) : x + (y - x) * k, poe = k => { if (meu !== nc) return; vista = { para: m(a.para, b.para, k), cabe: m(a.cabe, b.cabe, k), az: m(a.az, b.az, k), el: m(a.el, b.el, k) }; P.olha({ ...vista, az: vista.az + deriva, sombra: false }); }; if (!s) return poe(1), Promise.resolve(); return P.anima(s * 1000, poe, curva); },
  /** Zona com sombras: raio em redor do ponto. Chamar uma vez por cenário. */
  sol(para = [0, 0, 0], raio = 7, de = [-.55, 1.15, .7]) { const s = P.sol.shadow.camera; Object.assign(s, { left: -raio, right: raio, top: raio, bottom: -raio, near: .5, far: raio * 6 }); s.updateProjectionMatrix(); P.sol.target.position.set(...para); P.sol.position.set(...para).add(new T.Vector3(...de).multiplyScalar(raio * 1.6)); },
  /**
   * Cenário de estúdio: chão e fundo da mesma cor, sem linha do horizonte. o: { claro: cor da luz no fundo, longe: onde o chão se apaga, y }.
   * Fundos que funcionam: 3.º ano '#9DBDFF' azul, '#FFC2BC' coral, '#A9E5C1' verde, '#FFD9A0' laranja; 7.º ano mais fundos: '#5C78E8', '#7C5CE0', '#1F8F86', '#2C3566' (escuro).
   */
  estudio(c = '#9DBDFF', { y = 0, longe = 26, perto = 9, brilho = .5 } = {}) { P.fundo(c, c); P.cena.fog = new T.Fog(c, perto, longe); const m = new T.Mesh(new T.CircleGeometry(70, 48).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: c, roughness: .92, envMapIntensity: .8 })); m.position.y = y; m.receiveShadow = true; P.poe(m); $('luz').style.background = `radial-gradient(ellipse 62% 58% at 50% 42%,rgba(255,255,255,${brilho * .5}),rgba(255,255,255,0))`; return m; },
  /** Formas soltas ao fundo, a rodar devagar. tipos: mais, vezes, bola, anel, cubo, estrela, ou qualquer texto curto. */
  enfeites(tipos = ['mais', 'bola', 'anel', 'vezes'], { n = 12, c = 'branco', z = -5.5, l = 15, a = 6.5 } = {}) {
    const E = { emis: .5 }, F = { bola: () => pc.esfera(.24, c, E), anel: () => pc.toro(.24, .075, c, E), cubo: () => pc.caixa(.4, .4, .4, c, E), estrela: () => { const e = pc.estrela(.32, c); e.traverse(m => { if (m.isMesh) m.material = pc.mat(c, E); }); return e; }, mais: () => pc.grupo(pc.caixa(.6, .17, .17, c, E), pc.caixa(.17, .6, .17, c, E)), vezes: () => { const g = F.mais(); g.children.forEach(m => { m.rotation.z = Math.PI / 4; }); return g; } };
    for (let j = 0; j < n; j++) { const k = tipos[j % tipos.length], m = (F[k] || (() => pc.texto(k, .6, c, E)))(), g = new T.Group(), f = j * 1.9; g.add(m); g.position.set(-l / 2 + l * ((j * .618) % 1), .4 + a * ((j * .381 + .2) % 1), z - 2.5 * ((j * .77) % 1)); g.traverse(o => { o.castShadow = false; }); P.poe(g); const y0 = g.position.y, r = .8 + .5 * ((j * .29) % 1); g.scale.setScalar(r); P.cada((dt, tt) => { if (!g.parent) return; g.position.y = y0 + .18 * Math.sin(tt * .7 + f); g.rotation.set(.35 * Math.sin(tt * .5 + f), .5 * Math.sin(tt * .37 + f), .3 * Math.sin(tt * .43 + f * 2)); }); }
  },
  /** O Pip em 3D (altura ~1,7). Pestaneja, respira e mexe a boca enquanto há fala. */
  async pip(o = {}) {
    const { N } = await V.carrega(carrega(0, 'pip.bin')), g = new T.Group(), c = N.corpo; for (const m of Object.values(N)) { m.material = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .42, clearcoat: .45, clearcoatRoughness: .25 }); m.geometry.setAttribute('color', m.geometry.attributes.cor.clone()); const a = m.geometry.attributes.color, x = new T.Color(), fl = new Float32Array(a.count * 3); for (let j = 0; j < a.count; j++) { x.setRGB(a.getX(j), a.getY(j), a.getZ(j)).convertSRGBToLinear(); fl.set([x.r, x.g, x.b], j * 3); } m.geometry.setAttribute('color', new T.BufferAttribute(fl, 3)); m.castShadow = m.receiveShadow = true; }
    g.add(c); g.position.set(...(o.pos || [0, 0, 0])); g.rotation.y = (o.az || 0) * Math.PI / 180; g.scale.setScalar(o.esc || 1); P.poe(g); let be = .5, bd = .5, alto = 0, alegre = false, pisca = 1.6, on = true; const B = [N.boca0, N.boca1, N.boca2], poeB = q => B.forEach((m, j) => { m.visible = j === q; }), Z = Math.PI / 180;
    N.olhosf.visible = false; poeB(1); P.cada((dt, tt) => { if (!g.parent) return; pisca -= dt; if (pisca < -.13) pisca = 1.8 + 2.4 * Math.random(); const f = pisca < 0; N.olhos.visible = !alegre && !f; N.olhosf.visible = alegre || f; const fala = tt < V.falando; poeB(fala ? [1, 2, 1, 0, 2, 1, 2][Math.floor(tt * 7.3) % 7] : alegre ? 1 : 0); const r = Math.sin(tt * 2.3); c.scale.set(1 + .008 * r - alto * .04, 1 - .01 * r + alto * .06, 1 + .008 * r - alto * .04); c.position.y = alto * .5; c.rotation.z = .02 * Math.sin(tt * 1.7) + (fala ? .025 * Math.sin(tt * 5.1) : 0); N.folha.rotation.z = .12 * Math.sin(tt * 3.1) + alto * .5; N.bracoe.rotation.z = -be + .05 * r * -1 - (be > 0 ? 0 : 0); N.bracod.rotation.z = bd + .05 * r; });
    const mexe = (e, d, ms = 300) => { const a = be, b = bd; return P.anima(ms, k => { be = a + (e - a) * k; bd = b + (d - b) * k; }, 'mola'); };
    be = bd = 0; return Object.assign(g, {
      /** Braços em graus: 0 em baixo, 150 no ar (esquerdo e direito de quem vê: d fica à esquerda do ecrã). */
      bracos: (e, d, ms) => mexe(-e * Z, -d * Z, ms), alegre(v = true) { alegre = v; },
      async acena(vezes = 3) { await mexe(-2.5, bd, 260); for (let j = 0; j < vezes; j++) { await mexe(-2.95, bd, 170); await mexe(-2.2, bd, 170); } await mexe(-.1, bd, 280); },
      async salta(n = 1) { for (let j = 0; j < n; j++) { V.som('mola', .05); await P.anima(440, k => { alto = Math.sin(Math.PI * k); }, 'linear'); } alto = 0; },
      async festa() { alegre = true; mexe(-2.6, -2.6, 240); await g.salta(2); await V.espera(.5); alegre = false; mexe(-.1, -.1, 300); },
    });
  },
  /** Movimento lento de câmara (graus por segundo) enquanto não se pede outro. */
  deriva(v) { V._d?.(); V._d = P.cada(dt => { deriva += v * dt; P.olha({ az: vista.az + deriva, sombra: false }); }); },
  entra(e, ms = 450, o = {}) { const { y = 40, x = 0, base = '' } = o; e._b = base; return P.anima(ms, k => { e.style.opacity = Math.min(1, k * 1.6); e.style.transform = `${base} translate(${x * (1 - k)}px,${y * (1 - k)}px) scale(${.86 + .14 * k})`; }, 'mola'); },
  sai(e, ms = 260) { return P.anima(ms, k => { e.style.opacity = 1 - k; e.style.transform = `${e._b || ''} translateY(${-24 * k}px) scale(${1 - .06 * k})`; if (k === 1) e.remove(); }, 'entra'); },
  /** Título de abertura, à esquerda. */
  titulo(tx, sub = '', cls = '') { const e = html(`${sub ? `<small>${sub}</small>` : ''}<h1>${tx}</h1>`, 'v v-tit ' + cls); V.entra(e, 700, { base: 'translateY(-50%)', y: 0, x: -70 }); V.som('abre'); return { e, sai: () => V.sai(e) }; },
  /** Letreiro grande. cls: cima, meia, peq. poe(html) troca o texto com um salto. */
  letreiro(tx, cls = '') { const e = html(tx, 'v v-let ' + cls); V.entra(e, 420, { base: 'translateX(-50%)', y: cls.includes('cima') ? -40 : 40 }); V.som('pop'); return { e, poe(x, s = 'pop') { e.innerHTML = x; V.som(s); return P.anima(380, k => { e.style.transform = `translateX(-50%) scale(${1 + .09 * Math.sin(Math.PI * Math.min(1, k)) * (1 - k * .3)})`; }, 'linear'); }, sai: () => V.sai(e) }; },
  /** Pausa para pensar: pergunta com três pontos que se enchem. cls: 'baixo' para deixar ver a cena. */
  async pensa(tx, { s = 3.4, cls = '', diz } = {}) { const e = html(`<div><small>Pensa tu</small><h2>${tx}</h2></div><div class="pt"><i></i><i></i><i></i></div>`, 'v v-perg ' + cls); V.som('pergunta'); V.entra(e, 420, { base: cls.includes('baixo') ? 'translateX(-50%)' : 'translate(-50%,-50%)' }); await V.diz(diz || tx.replace(/<[^>]+>/g, '')); for (const p of e.querySelectorAll('.pt i')) { p.className = 'on'; V.som('tic'); await V.espera(s / 3); } await V.sai(e); },
  /** Resumo final: até três ideias. pip: imagem do Pip (3.º ano). */
  async resumo(tit, linhas, { pip, diz } = {}) { const e = html(`<h2>${tit}</h2>` + linhas.map((l, j) => `<p style="opacity:0"><i>${j + 1}</i><span>${l}</span></p>`).join(''), 'v v-fim'); if (pip) { const g = document.createElement('img'); g.src = `../../media/personagens/${pip}.webp`; g.className = 'v v-pip'; await V.carrega(g.decode()); $('letras').append(g); V.entra(g, 700, { y: 160 }); } V.entra(e, 420, { base: 'translateY(-50%)' }); const ps = [...e.querySelectorAll('p')]; for (let j = 0; j < ps.length; j++) { V.som('pop'); P.anima(420, k => { ps[j].style.opacity = Math.min(1, k * 2); ps[j].style.transform = `translateX(${-60 * (1 - k)}px)`; }, 'mola'); await V.diz(diz?.[j] || linhas[j].replace(/<[^>]+>/g, '')); } return e; },
  /** Muda de cenário por trás de uma íris da cor da disciplina. */
  async corta(monta) { const s = $('iris').style; V.som('passa'); await P.anima(330, k => { s.clipPath = `circle(${k * 76}% at 50% 50%)`; }, 'entra'); V.limpa(); await monta?.(); await P.anima(420, k => { s.clipPath = k >= 1 ? 'circle(0 at 50% 50%)' : `path(evenodd,"M0 0H1280V720H0Z M${640 - 760 * k} 360a${760 * k} ${760 * k} 0 1 0 ${1520 * k} 0a${760 * k} ${760 * k} 0 1 0 ${-1520 * k} 0Z")`; }, 'sai'); },
  limpa() { [...rots].forEach(r => r.tira()); $('letras').replaceChildren(); $('luz').style.background = ''; P.cena.fog = null; P.luz({ forca: 2.35, cor: '#FFF9F0', ceu: .3, ambiente: .46 }); $('vinheta').style.opacity = 1; V._d?.(); V._d = null; deriva = 0; for (const o of [...P.cena.children]) if (!fixos.has(o)) P.tira(o); },
  html, fixos,
};
P.comeca(); suspende(); V.sol();
const macro = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });
const corre = F.filme(P, V).then(() => { fim = true; }, e => { erro = e; fim = true; });
/** Avança uma imagem. desenha: false só faz contas. */
async function passo(desenha) { do await macro(); while (pend); if (erro) throw erro; if (fim) return false; P.mostra = desenha; passoA(1 / FPS, t); t = ++i / FPS; await macro(); return true; }
window.filme = {
  async simula() { while (await passo(false)); if (erro) throw erro; return { n: i, dur: i / FPS, legendas, marcas, poster: F.poster ?? 2 }; },
  async ate(k) { while (i < k && await passo(false)); return i; }, passo: () => passo(true), get i() { return i; },
  async som(dur) { return banda(dur, marcas, F); },
};
document.documentElement.dataset.pronto = '1';
