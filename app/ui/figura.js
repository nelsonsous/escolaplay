// Figuras com partes marcadas. Na teoria levam os nomes (toca-se para ouvir e saber mais); nos exercícios, letras, «?», pontos ou espaços por preencher.
//   letras: ['cratera', 'cone'] (A, B…) ou {cratera: 'B'} · alvo: 'cratera' · nomes: ['cone'] ou false · tudo o resto em figura-base.js
import { h, calmo } from '../nucleo/util.js';
import { fala, lingua } from '../nucleo/voz.js'; import { juizo } from '../nucleo/lingua.js';
import { som } from '../nucleo/som.js';
import { base, ehFigura, nomeObjeto, DE_OBJETOS, imagensDe } from './figura-base.js';
import { ic } from './base.js';

const ABC = 'ABCDEFGHIJKL', LG = { en: 'en', fr: 'fr' }, LADO = { c: [0, -1], b: [0, 1], e: [-1, 0], d: [1, 0] };
const objeto = (id, alt = '') => h('img', { src: `media/objetos/${id}.webp`, alt, width: 400, height: 400, decoding: 'async', draggable: 'false' });
export const imagem = (id, lg) => objeto(id, nomeObjeto(id, lg));
let vem = [];
/** Vai buscar as imagens dos exercícios ou dos cartões que se seguem: por ordem e duas de cada vez, para não atrasar a que está à vista. */
export function adianta(x) { const l = vem = [...imagensDe(x)], outra = () => { if (vem === l && l.length) Object.assign(new Image(), { onload: outra, onerror: outra, src: l.shift() }); }; outra(); outra(); }
/**
 * Uma imagem que demora ou que não vem nunca deixa o sítio vazio: numa resposta fica lá o nome dela; numa figura, um aviso. Quando falha pede-se outra vez e, quando chega, toma o seu lugar.
 * A cada mudança sai o sinal «imagem» (0: estão todas; 1: vêm a caminho; 2: falharam), para quem a mostra deixar passar à frente.
 */
export function semVazio(raiz, nome) {
  const falta = new Set(raiz.querySelectorAll('img,image')); let n = 0, aviso = null; if (nome) raiz.dataset.nome = nome;
  const poe = k => {
    if (k === n) return; n = k; raiz.classList.toggle('sem-im', k > 0); aviso?.remove(); aviso = k && !nome ? h('div.av-im.nao-ler', h('p', k > 1 ? 'A imagem ainda não chegou. Vê se tens internet.' : 'A imagem está a chegar…')) : null; if (aviso) raiz.append(aviso);
    raiz.dispatchEvent(new CustomEvent('imagem', { bubbles: true, detail: k }));
  };
  for (const i of falta) { // das que estão dentro de um desenho nem todos os Safari avisam se chegaram: pergunta-se por outra igual
    const u = i.getAttribute('src') || i.getAttribute('href'), q = i.tagName === 'IMG' ? i : new Image(); let v = 0, t; const insiste = ms => { clearTimeout(t); t = setTimeout(() => { if (!raiz.isConnected || !falta.has(i)) return; q.src = `${u}?${++v}`; insiste(20000); }, ms); };
    q.addEventListener('load', () => { clearTimeout(t); falta.delete(i); if (v && q !== i) i.setAttribute('href', `${u}?${v}`); if (!falta.size) poe(0); }); q.addEventListener('error', () => { poe(2); insiste(4000); }); if (q !== i) q.src = u; insiste(20000);
  }
  if (falta.size) for (const [ms, k] of [[1000, 1], [8000, 2]]) setTimeout(() => { if (raiz.isConnected && falta.size) poe(Math.max(k, n)); }, ms); return raiz;
}

/** Letras pedidas, como {chave: letra}. */
export const asLetras = (v, b) => !v.letras ? {} : v.letras === true ? Object.fromEntries(Object.keys(b.partes).map((k, i) => [k, ABC[i]])) : Array.isArray(v.letras) ? Object.fromEntries(v.letras.map((k, i) => [k, ABC[i]])) : v.letras;

/** O que está desenhado numa fotografia: os contornos (quanto muda a cor de um ponto para o outro) e, com menos peso, tudo o que não é fundo. Quadriculado pequeno e já somado: a conta de qualquer retângulo sai em quatro parcelas. */
const MAPAS = new Map();
function detalhe(im) {
  const k = im.getAttribute('src'); if (MAPAS.has(k)) return MAPAS.get(k); if (!im.naturalWidth) return null;
  const w = 104, a = Math.round(w * im.naturalHeight / im.naturalWidth), t = h('canvas', { width: w, height: a }), c = t.getContext('2d', { willReadFrequently: true }); let d; try { c.drawImage(im, 0, 0, w, a); d = c.getImageData(0, 0, w, a).data; } catch { return null; }
  const S = new Float32Array((w + 1) * (a + 1)), dif = (i, j) => Math.max(Math.abs(d[i] - d[j]), Math.abs(d[i + 1] - d[j + 1]), Math.abs(d[i + 2] - d[j + 2]));
  const canto = (x, y) => [0, 1, 2].map(k => { let s = 0; for (let j = 0; j < 9; j++) s += d[((y + (j / 3 | 0)) * w + x + j % 3) * 4 + k]; return s / 9; }), [A, B, C, D] = [canto(1, 1), canto(w - 4, 1), canto(1, a - 4), canto(w - 4, a - 4)], liso = (p, q) => p.every((n, k) => Math.abs(n - q[k]) < 40), fundo = liso(A, B) && liso(C, D); // cenas que enchem a imagem toda não têm fundo
  const longe = (i, y) => fundo ? Math.min(1, Math.max(0, Math.max(...[0, 1, 2].map(k => Math.abs(d[i + k] - (A[k] + B[k] + (C[k] + D[k] - A[k] - B[k]) * y / a) / 2))) - 26) / 34) : 0;
  for (let y = 0; y < a; y++) for (let x = 0, s = 0; x < w; x++) { const i = (y * w + x) * 4; s += Math.min(1, Math.max(0, Math.max(dif(i, x < w - 1 ? i + 4 : i), dif(i, y < a - 1 ? i + w * 4 : i)) - 5) / 26) + longe(i, y) * .4; S[(y + 1) * (w + 1) + x + 1] = s + S[y * (w + 1) + x + 1]; }
  const m = (q, W, H) => { const x0 = Math.floor(q.x / W * w), x1 = Math.min(w, Math.ceil((q.x + q.w) / W * w)), y0 = Math.floor(q.y / H * a), y1 = Math.min(a, Math.ceil((q.y + q.h) / H * a)); return (S[y1 * (w + 1) + x1] - S[y0 * (w + 1) + x1] - S[y1 * (w + 1) + x0] + S[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0) || 1); };
  MAPAS.set(k, m); return m;
}
/** Faz caber a pergunta inteira no ecrã (com o teclado, se houver): caixas mais baixas, figura mais pequena sem descer abaixo do tamanho em que ainda se lê e, no telemóvel, só as fichas que cabem (as outras vêm com «Ver mais»). */
export function encolhe(rol, zona) {
  const f = [zona?.querySelector('.fg') || zona?.querySelector('svg')].find(e => e?.getClientRects().length); if (!rol.clientHeight || rol.querySelector('.textao')) return; // sem figura à vista (a imagem ainda não chegou), conta como se não houvesse
  const cs = getComputedStyle(rol), sobra = () => rol.firstElementChild.offsetHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) - rol.clientHeight, teclado = rol.querySelector('.ex-num'), mexe = rol.querySelector('.mexe.rl'), caixas = rol.querySelector('.caixas'), monte = rol.querySelector('.monte');
  const limpa = () => { if (f) f.style.width = f.style.height = ''; if (mexe) mexe.style.maxWidth = '300px'; }, largura = q => { f.style.width = q + 'px'; if (f.matches('svg')) f.style.height = 'auto'; }; limpa(); teclado?.classList.remove('tc-2'); caixas?.classList.remove('baixas');
  let falta = sobra(); if (falta > 3 && caixas) { caixas.classList.add('baixas'); falta = sobra(); } if (!f && teclado && falta > 3) teclado.classList.add('tc-2');
  const r = f?.getBoundingClientRect(), w = r?.width >= 100 ? r.width : 0, a = r?.height, svg = f && (f.matches('svg') ? f : f.querySelector('svg.fg-i')), esc = svg?.getScreenCTM()?.a || 1, letra = Math.min(99, ...[...(svg?.querySelectorAll('text') || [])].map(t => parseFloat(getComputedStyle(t).fontSize) * esc));
  const rot = f?.querySelectorAll('.fg-n,.fg-l,.fg-q,.fg-v').length, min = w && Math.min(w, Math.max(letra < 99 ? w * 10.8 / letra : 0, rot > 2 ? 300 : rot ? 220 : 0, (!teclado ? 150 : rol.clientHeight < 540 ? 122 : 175) * w / a)), cabe = () => w * (a - falta - 2) / a;
  if (monte && !monte.dataset.visto) { // só ao abrir: uma ficha que já se viu não volta a esconder-se
    monte.dataset.visto = 1;
    if (falta > 3 && rol.clientWidth < 740) { if (w) largura(Math.max(min, Math.min(.65 * w, 190 * w / a))); let k = monte.querySelectorAll('.ficha').length; while (sobra() > 3 && k > 2) monte.mostra(--k); limpa(); falta = sobra(); }
  }
  if (!w || falta < 3) return;
  if (teclado && cabe() < min) { teclado.classList.add('tc-2'); falta = sobra(); if (falta < 3) return; }
  const quer = Math.max(min, cabe(), teclado || cabe() >= min ? 0 : Math.min(w, 190 * w / a)); largura(quer); // se nem assim cabe, fica de tamanho médio e desliza-se
  if (falta - sobra() < (a - quer * a / w) * .6) return limpa(); // ao lado das opções (iPad deitado) não adianta
  if (mexe && sobra() > 3) mexe.style.maxWidth = Math.max(210, mexe.getBoundingClientRect().width - sobra() - 2) + 'px';
}
export function figura(v, op = {}) {
  if (DE_OBJETOS.includes(v.v)) return objetos(v, op);
  const b = base(v, op), raiz = h('div.visual.v-fig' + (b?.img ? '.foto' : '')); if (!b) return raiz;
  const quadro = h('div.fg.nao-ler', { style: `aspect-ratio:${b.w}/${b.h};--fr:${(b.w / b.h).toFixed(3)};--fw:${b.max || (b.img ? 620 : Math.round(b.w * 1.5))}px${b.largo ? `;--rl:${b.largo}%` : ''}` }), linhas = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), letras = asLetras(v, b), alvos = [v.alvo || []].flat(), chaves = Object.keys(b.partes), rots = [], lg = LG[v.lg];
  const foto = b.img && h('img.fg-i', { src: b.img, alt: b.alt, width: b.w, height: b.h, decoding: 'async', draggable: 'false' }); if (foto) quadro.append(foto); else quadro.innerHTML = `<svg class="fg-i" viewBox="0 0 ${b.w} ${b.h}" role="img" aria-label="${b.alt.replace(/"/g, '&quot;')}">${b.corpo}</svg>`;
  linhas.setAttribute('class', 'fg-s'); linhas.setAttribute('aria-hidden', 'true'); quadro.append(linhas); raiz.append(quadro);
  const poe = (chave, el, tipo, ret) => { const p = b.partes[chave]; if (!p) return; const r = { chave, el, tipo, x: p.x, y: p.y, l: LADO[p.l], r: tipo === 'p' && ret }; rots.push(r); quadro.append(el); return r; };

  if (op.vagas) op.vagas.forEach((k, i) => poe(k, h('button.fg-v', { type: 'button', 'aria-label': `Lugar ${i + 1}` }), 'v'));
  else if (op.toca) { const vistos = Array.isArray(v.nomes) ? v.nomes : []; for (const k of vistos) poe(k, h('span.fg-n', { lang: lg || null }, b.partes[k]?.n), 'n'); // com o nome à vista servem de referência e não se tocam
    chaves.filter(k => !vistos.includes(k)).flatMap((k, i) => [b.partes[k].r, ...(b.partes[k].mais || [])].map(r => [k, i, r, r ? r[2] * r[3] : 0])).sort((a, b) => b[3] - a[3]).forEach(([k, i, r]) => { poe(k, h('button.fg-p' + (r ? '.inteira' : ''), { // as peças grandes ficam por baixo das que têm dentro
    type: 'button', 'aria-label': `${r ? 'Parte' : 'Ponto'} ${i + 1}`, style: r ? ['left', 'top', 'width', 'height'].map((n, j) => `${n}:${(r[j] * 100).toFixed(2)}%`).join(';') : null }), 'p', r); }); }
  else {
    for (const k of alvos) poe(k, h('span.fg-q', '?'), 'q');
    for (const [k, l] of Object.entries(letras)) if (!alvos.includes(k)) poe(k, h('span.fg-l', l), 'l');
    const naLicao = op.licao && !v.letras && !v.alvo, nomes = v.nomes === true ? chaves : Array.isArray(v.nomes) ? v.nomes : v.nomes === false || !naLicao || b.nomes === false ? [] : b.nomes || chaves;
    if (nomes.length) {
      const leg = h('p.fg-d.nao-ler', { hidden: true }), mais = nomes.some(k => b.partes[k]?.d) && op.licao;
      for (const k of nomes) { const p = b.partes[k]; if (!p || letras[k] || alvos.includes(k)) continue; const e = h('button.fg-n', { type: 'button', lang: lg || null, onclick: () => { som('toque'); conta(p); for (const r of rots) r.el.classList.toggle('on', r.el === e); if (p.d && op.licao) { leg.hidden = false; leg.replaceChildren(h('b', { lang: lg || null }, p.n), ' ', p.d); } arruma(); } }, p.n); poe(k, e, 'n'); }
      if (mais) { leg.hidden = false; leg.append(ic('tocar'), 'Toca num nome para saberes mais.'); }
      raiz.append(leg);
    }
  }
  let W = 0; const diz = (t, l) => fala(t, l || lingua(t, raiz.closest('[data-disc]')?.dataset.disc)), conta = async p => { if (await diz(p.n, lg) && p.d && op.licao) { const l = lingua(p.d, raiz.closest('[data-disc]')?.dataset.disc); fala(p.d, l !== 'pt' && juizo(p.d, l) === 1 ? l : 'pt'); } };
  // um rótulo de duas linhas fica só com a largura do texto
  const justo = r => { if (!'nv'.includes(r.tipo)) return; const e = r.el; e.style.width = ''; if (e.offsetHeight < 32 || vazia(r)) return; const g = document.createRange(); g.selectNodeContents(e); const w = Math.ceil(g.getBoundingClientRect().width), f = e.offsetWidth - e.clientWidth + 2 * parseFloat(getComputedStyle(e).paddingLeft); if (w && w + f + 2 < e.offsetWidth) e.style.width = w + f + 2 + 'px'; };
  function arruma() { const r = quadro.getBoundingClientRect(); if (r.width < 40) return; W = r.width; const escrito = [...quadro.querySelectorAll('svg.fg-i text')].map(t => { const q = t.getBoundingClientRect(); return { x: q.left - r.left, y: q.top - r.top + q.height * .16, w: q.width, h: q.height * .68 }; }); const poe = peq => { quadro.classList.toggle('peq', peq); rots.forEach(justo); return coloca(rots, r.width, r.height, linhas, escrito, foto && detalhe(foto)); }, a = poe(false); if (a > 60 && poe(true) > a * .7) poe(false); }
  if (!b.img && !rots.length) apara(quadro, b);
  if (foto && rots.length && !(foto.complete && foto.naturalWidth)) { const chega = () => { quadro.classList.remove('espera'); W = 0; arruma(); }; quadro.classList.add('espera'); foto.addEventListener('load', chega, { once: true }); foto.addEventListener('error', chega, { once: true }); }
  if (rots.length) new ResizeObserver(() => { if (Math.abs(quadro.getBoundingClientRect().width - W) > .5) arruma(); }).observe(quadro);

  let tocada = null; // com várias peças iguais (três balões), só esta fica marcada
  raiz.fig = {
    base: b, rots, arruma, vagas: rots.filter(r => r.tipo === 'v').map(r => r.el),
    /** Depois de responder: as letras e o «?» passam a nomes. */
    revela() {
      let n = 0; for (const r of rots) { if (!'lq'.includes(r.tipo)) continue; const l = r.tipo === 'l' ? r.el.textContent : '', e = h('span.fg-n' + (r.tipo === 'q' ? '.ok' : ''), { lang: lg || null }, l ? h('b', l) : null, b.partes[r.chave].n); r.el.replaceWith(e); r.el = e; r.tipo = 'n'; n++; } if (n) arruma();
    },
    /** cb(chave): toca-se num ponto ou perto dele. */
    aoTocar(cb) {
      quadro.addEventListener('click', e => { if (e.target.closest('.fg-n')) return; const q = quadro.getBoundingClientRect(), x = e.clientX - q.left, y = e.clientY - q.top; let m = null, d = 1e9; for (const r of rots) { if (r.tipo !== 'p') continue; const [a, b, c, e] = r.r || [r.x, r.y, 0, 0], k = Math.hypot(Math.max(0, a * q.width - x, x - (a + c) * q.width), Math.max(0, b * q.height - y, y - (b + e) * q.height)); if (k < d) { d = k; m = r; } } const direto = e.target.closest('.fg-p'); if (direto) m = rots.find(r => r.el === direto); if (direto || d < 58) { tocada = m; cb(m.chave); } });
    },
    /** {chave: 'sel' | 'ok' | 'mal' | 'era'}; com nome=true escreve o nome ao lado. */
    estado(o, nome) {
      for (const r of [...rots]) { if (r.tipo !== 'p') continue; const outra = tocada?.chave === r.chave && tocada !== r; r.el.className = (r.r ? 'fg-p inteira ' : 'fg-p ') + (!outra && o[r.chave] || (nome ? 'fora' : '')); r.el.replaceChildren(...(outra ? [] : ['ok', 'era'].includes(o[r.chave]) ? [ic('visto')] : o[r.chave] === 'mal' ? [ic('fechar')] : [])); if (nome) r.el.disabled = true; }
      if (nome) { for (const k of Object.keys(o)) if (!rots.some(r => r.chave === k && r.tipo === 'n')) { const r = poe(k, h('span.fg-n.' + o[k], { lang: lg || null }, b.partes[k].n), 'n'), q = b.partes[k].r; if (q && tocada?.chave === k) { r.x += tocada.r[0] - q[0]; r.y += tocada.r[1] - q[1]; } } arruma(); }
    },
  };
  return raiz;
}

/** Sem nomes nem letras por cima, corta o espaço que o esquema guardava para eles e centra o desenho. */
function apara(quadro, b) {
  const s = quadro.querySelector('.fg-i'), casa = h('div', { style: 'position:absolute;left:-2000px;top:0;width:360px;visibility:hidden' }); document.body.append(casa); casa.append(s); const g = s.getBBox(); quadro.prepend(s); casa.remove(); if (!g.width || !g.height) return;
  const y = Math.max(0, g.y - 8), a = Math.min(b.h, g.y + g.height + 8) - y, d = g.x + g.width / 2 - b.w / 2, x = Math.abs(d) > b.w * .06 ? d : 0; if (a > b.h - 10 && !x) return;
  s.setAttribute('viewBox', `${x.toFixed(1)} ${y.toFixed(1)} ${b.w} ${a.toFixed(1)}`); quadro.style.aspectRatio = `${b.w}/${a.toFixed(1)}`; quadro.style.setProperty('--fr', (b.w / a).toFixed(3));
}

/** Arruma os rótulos à volta dos pontos: perto, sem se taparem uns aos outros, nem aos pontos, nem ao que já está escrito no desenho, e puxados para fora. */
const vazia = r => r.tipo === 'v' && !/cheia|ok|mal|era/.test(r.el.className);
const DIR = [0, 180, 270, 90, 315, 225, 45, 135, 20, 160, 340, 200, 290, 250, 70, 110].map(g => [Math.cos(g * Math.PI / 180), Math.sin(g * Math.PI / 180)]);
export function coloca(rots, W, H, svg, escrito = [], foto = null) {
  const M = 3, L = rots.map(r => { const m = r.tipo === 'p'; return { ...r, r, ax: r.x * W, ay: r.y * H, w: m ? 0 : r.el.offsetWidth, h: m ? 0 : r.el.offsetHeight, fixo: m, q: null }; }), livres = L.filter(l => !l.fixo), cx = L.reduce((s, l) => s + l.ax, 0) / L.length, cy = L.reduce((s, l) => s + l.ay, 0) / L.length;
  const toca = (a, b, f) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + f) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + f);
  const borda = (l, q) => [Math.min(q.x + l.w, Math.max(q.x, l.ax)), Math.min(q.y + l.h, Math.max(q.y, l.ay))];
  const cruza = (x1, y1, x2, y2, q) => { for (let i = 1; i < 8; i++) { const x = x1 + (x2 - x1) * i / 8, y = y1 + (y2 - y1) * i / 8; if (x > q.x - 2 && x < q.x + q.w + 2 && y > q.y - 2 && y < q.y + q.h + 2) return true; } return false; };
  const lado = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), corta = (a, b, c, d) => lado(a, b, c) * lado(a, b, d) < 0 && lado(c, d, a) * lado(c, d, b) < 0;
  function custo(l, q, so) {
    const [bx, by] = borda(l, q), d = Math.hypot(bx - l.ax, by - l.ay), fx = l.ax - cx, fy = l.ay - cy, f = Math.hypot(fx, fy) || 1, dx = q.x + l.w / 2 - l.ax, dy = q.y + l.h / 2 - l.ay, n = Math.hypot(dx, dy) || 1; let c = so ? (l.l && (l.l[0] * dx + l.l[1] * dy) / n < .2 ? 70 : 0) : d * .55 + (1 - (l.l ? l.l[0] * dx + l.l[1] * dy : (fx * dx + fy * dy) / f) / n) * (l.l ? 40 : 13);
    for (const o of L) { if (Math.abs(o.ax - Math.min(q.x + l.w, Math.max(q.x, o.ax))) < 6 && Math.abs(o.ay - Math.min(q.y + l.h, Math.max(q.y, o.ay))) < 6) c += 420; if (o === l || !o.q) continue; const t = toca(q, { ...o.q, w: o.w, h: o.h }, 5); if (t) c += 500 + t * 6; if (cruza(l.ax, l.ay, bx, by, { ...o.q, w: o.w, h: o.h })) c += 220; const p = borda(o, o.q); if (cruza(o.ax, o.ay, p[0], p[1], { ...q, w: l.w, h: l.h })) c += 220; if (corta([l.ax, l.ay], [bx, by], [o.ax, o.ay], p)) c += 160; }
    for (const o of escrito) { const t = toca(q, o, 0); if (t > 3) c += 70 + t * .9; }
    if (foto && !so) c += foto({ ...q, w: l.w, h: l.h }, W, H) * 130;
    return c;
  }
  const redondo = l => 'lq'.includes(l.tipo) || vazia(l), cand = l => { const r = []; for (const [x, y] of DIR) for (const d of redondo(l) ? [9, 18, 30, 46, 66, 90] : [10, 20, 34, 52, 74, 100, 132, 170]) { const px = l.ax + x * (d + l.w / 2) - l.w / 2, py = l.ay + y * (d + l.h / 2) - l.h / 2; r.push({ x: Math.min(W - l.w - M, Math.max(M, px)), y: Math.min(H - l.h - M, Math.max(M, py)), w: l.w, h: l.h }); } return r; };
  // parte do sítio onde já estava (os nomes não saltam ao tocar), com a largura de agora; se a figura mudou de tamanho, recomeça
  for (const l of livres) { l.c = cand(l); const a = l.r.q; if (a && a.W === W && a.H === H) l.q = { x: Math.min(W - l.w - M, Math.max(M, a.x)), y: Math.min(H - l.h - M, Math.max(M, a.y)), w: l.w, h: l.h }; }
  const por = f => [...livres].sort((a, b) => f(a) - f(b)), resolve = ord => { for (let volta = 0; volta < 7; volta++) { let mudou = false; for (const l of ord) { let m = l.q, k = m ? custo(l, m) - .01 : 1e9; for (const q of l.c) { const c = custo(l, q); if (c < k) { k = c; m = q; } } if (m !== l.q) { l.q = m; mudou = true; } } if (!mudou) break; } return livres.reduce((t, l) => t + custo(l, l.q), 0); };
  let total = resolve(por(l => l.ay));
  // se ainda ficou um nome por cima de um ponto ou de outro nome, recomeça por outra ordem e guarda a melhor arrumação
  for (const f of [l => -l.ay, l => l.ax, l => -l.ax]) { if (!livres.some(l => custo(l, l.q) >= 420)) break; const antes = livres.map(l => l.q); for (const l of livres) l.q = null; const t = resolve(por(f)); if (t < total) total = t; else livres.forEach((l, i) => { l.q = antes[i]; }); }
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); let s = '';
  for (const l of L) { if (l.fixo) { if (!l.r.r) { l.el.style.left = l.ax + 'px'; l.el.style.top = l.ay + 'px'; } continue; } l.el.style.left = l.q.x + 'px'; l.el.style.top = l.q.y + 'px'; const [bx, by] = borda(l, l.q), p = L.some(o => o.fixo && o.chave === l.chave); if (p && Math.hypot(bx - l.ax, by - l.ay) < 24) continue; s += `<path d="M${l.ax} ${l.ay}L${bx} ${by}" class="h"/><path d="M${l.ax} ${l.ay}L${bx} ${by}"/>${p ? '' : `<circle cx="${l.ax}" cy="${l.ay}" r="4.2"/>`}`; l.r.q = { x: l.q.x, y: l.q.y, W, H }; }
  svg.innerHTML = s; return livres.reduce((t, l) => t + custo(l, l.q, true), 0);
}

function objetos(v, op) {
  const lg = LG[v.lg] || 'pt';
  if (v.v === 'objeto') return h('div.visual.v-obj.nao-ler', objeto(v.id, op.licao ? nomeObjeto(v.id, v.lg) : 'imagem'));
  if (v.v === 'objetos') return h('div.visual.v-objs.nao-ler', v.lista.flatMap(([id, n]) => Array.from({ length: n }, () => objeto(id, op.licao ? nomeObjeto(id, v.lg) : 'imagem'))));
  const nomes = v.nomes ?? !!op.licao, letras = v.letras ? Object.fromEntries((v.letras === true ? v.ids : v.letras).map((k, i) => [k, ABC[i]])) : {};
  return h('div.visual.v-voc' + (op.licao ? '' : '.nao-ler'), v.ids.map(id => { const n = v.rot?.[id] ?? nomeObjeto(id, v.lg), e = h(op.licao ? 'button.voc' : 'div.voc', op.licao ? { type: 'button', onclick: () => { som('toque'); fala(n, lg); if (!calmo()) { e.classList.remove('salta-v'); void e.offsetWidth; e.classList.add('salta-v'); } } } : null, objeto(id), letras[id] ? h('span.fg-l', letras[id]) : null, nomes && !letras[id] ? h('b', { lang: v.lg || null }, n) : null, nomes && v.pt && v.lg ? h('small', nomeObjeto(id)) : null); return nomes && !letras[id] ? semVazio(e, !v.lg || v.pt ? ' ' : nomeObjeto(id)) : e; }));
}
export { ehFigura };
