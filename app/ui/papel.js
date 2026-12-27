// Do ecrã para o papel. O Safari não deixa fotografar HTML, por isso pinta-se numa tela o que o browser já arrumou: fundos, contornos,
// imagens, desenhos SVG e letras. As folhas pintadas juntam-se num PDF, que o iPhone e o iPad imprimem ou guardam.
//   const bs = await arruma(blocos, casa) · const fs = emFolhas(bs, altura) · const tela = await pinta(folha) · pdf([{ bytes, w, h }], título)

/** A4 a 96 pontos por polegada; pinta-se ao dobro para as letras saírem nítidas na impressora. */
export const A4 = { w: 794, h: 1123, nitidez: 2 };

const px = x => parseFloat(x) || 0;
/** Uma cor que não se vê: transparente ou com opacidade zero. */
const nada = c => !c || c === 'transparent' || /^rgba\([^)]*,\s*0\)$|\/\s*0\)$/.test(c);
/** Os cantos redondos de uma caixa, nunca maiores do que ela. */
function cantos(cs, q) {
  const r = ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map(k => { const v = cs[`border${k}Radius`].split(' ')[0]; return v.endsWith('%') ? px(v) / 100 * q.width : px(v); });
  const f = Math.min(1, q.width / (r[0] + r[1] || 1), q.width / (r[3] + r[2] || 1), q.height / (r[0] + r[3] || 1), q.height / (r[1] + r[2] || 1)); return r.map(x => x * f);
}
/** Sombras sem desfoque: na app são elas que fazem os contornos. */
const sombras = t => !t || t === 'none' ? [] : t.split(/,(?![^(]*\))/).map(s => {
  const cor = (/[a-z]+\([^)]*\)|#[0-9a-f]+/i.exec(s) || ['#000'])[0], [x, y, b = 0, e = 0] = (s.replace(cor, '').match(/-?[\d.]+px/g) || []).map(px); return { cor, x, y, b, e, dentro: /inset/.test(s) };
}).filter(s => !s.b && !nada(s.cor));
const mais = (r, d) => r.map(x => x ? Math.max(0, x + d) : 0);

/** Fundo, contornos e anéis de uma caixa. */
function caixa(g, cs, q) {
  const { left: x, top: y, width: w, height: a } = q; if (w < .5 || a < .5) return; const r = cantos(cs, q), S = sombras(cs.boxShadow);
  const entre = (fora, dentro) => { g.beginPath(); g.roundRect(...fora); g.roundRect(...dentro); g.fill('evenodd'); };
  for (const s of S.filter(s => !s.dentro).reverse()) { g.fillStyle = s.cor; entre([x + s.x - s.e, y + s.y - s.e, w + 2 * s.e, a + 2 * s.e, mais(r, s.e)], [x, y, w, a, r]); }
  if (!nada(cs.backgroundColor)) { g.fillStyle = cs.backgroundColor; g.beginPath(); g.roundRect(x, y, w, a, r); g.fill(); }
  for (const s of S.filter(s => s.dentro).reverse()) { g.save(); g.beginPath(); g.roundRect(x, y, w, a, r); g.clip(); g.fillStyle = s.cor; entre([x - 1, y - 1, w + 2, a + 2, 0], [x + s.x + s.e, y + s.y + s.e, Math.max(0, w - 2 * s.e), Math.max(0, a - 2 * s.e), mais(r, -s.e)]); g.restore(); }
  const B = ['Top', 'Right', 'Bottom', 'Left'].map(k => ({ w: cs[`border${k}Style`] === 'none' ? 0 : px(cs[`border${k}Width`]), c: cs[`border${k}Color`], e: cs[`border${k}Style`] })); if (B.every(b => !b.w || nada(b.c))) return;
  const traco = b => { g.strokeStyle = b.c; g.lineWidth = b.e === 'double' ? b.w / 3 : b.w; g.lineCap = b.e === 'dotted' ? 'round' : 'butt'; g.setLineDash(b.e === 'dashed' ? [b.w * 3, b.w * 2.2] : b.e === 'dotted' ? [.1, b.w * 2.1] : []); };
  if (B.every(b => b.w === B[0].w && b.c === B[0].c)) { traco(B[0]); g.beginPath(); g.roundRect(x + B[0].w / 2, y + B[0].w / 2, w - B[0].w, a - B[0].w, mais(r, -B[0].w / 2)); g.stroke(); }
  else B.forEach((b, i) => { if (!b.w || nada(b.c)) return; traco(b); for (const d of b.e === 'double' ? [b.w / 6, b.w * 5 / 6] : [b.w / 2]) { g.beginPath(); i % 2 ? (g.moveTo(i === 1 ? x + w - d : x + d, y), g.lineTo(i === 1 ? x + w - d : x + d, y + a)) : (g.moveTo(x, i ? y + a - d : y + d), g.lineTo(x + w, i ? y + a - d : y + d)); g.stroke(); } });
  g.setLineDash([]);
}

const letra = (g, cs) => { g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; g.textBaseline = 'alphabetic'; };
/** As letras de um nó de texto, palavra a palavra, no sítio exato em que o browser as pôs. */
function texto(g, n, cs) {
  if (!n.data.trim()) return; letra(g, cs); g.textAlign = 'left'; g.fillStyle = cs.color; const m = g.measureText('x'), sobe = m.fontBoundingBoxAscent, desce = m.fontBoundingBoxDescent, r = document.createRange(), T = parseFloat(cs.fontSize);
  let risco = ''; for (let e = n.parentElement, k = 0; e && k < 5; e = e.parentElement, k++) { const c = getComputedStyle(e); risco += c.textDecorationLine || ''; if (!c.display.startsWith('inline')) break; }
  const caso = cs.textTransform === 'uppercase' ? t => t.toLocaleUpperCase('pt') : t => t, poe = (t, q) => { const y = q.top + (q.height - sobe - desce) / 2 + sobe; g.fillText(caso(t), q.left, y); for (const [k, d] of [['underline', .13], ['line-through', -.28]]) if (risco.includes(k)) g.fillRect(q.left, y + T * d, q.width, Math.max(1, T * .07)); };
  for (const p of n.data.matchAll(/\S+/g)) {
    r.setStart(n, p.index); r.setEnd(n, p.index + p[0].length); const l = [...r.getClientRects()].filter(q => q.width > .01); if (!l.length) continue;
    if (l.every(q => Math.abs(q.top - l[0].top) < 2)) { poe(p[0], { left: l[0].left, top: l[0].top, height: l[0].height, width: l.at(-1).right - l[0].left }); continue; }
    for (let i = p.index; i < p.index + p[0].length; i++) { r.setStart(n, i); r.setEnd(n, i + 1); const q = r.getClientRects()[0]; if (q) poe(n.data[i], q); } // palavra partida em duas linhas
  }
}

const TRACO = ['fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-dashoffset', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'stop-color', 'stop-opacity'];
/** Um desenho SVG passa a imagem, com as cores já resolvidas e sem letras: essas pintam-se depois, com o tipo de letra da app. */
async function imagemDe(s, k) {
  const q = s.getBoundingClientRect(); if (q.width < 1 || q.height < 1) return null; const c = s.cloneNode(true), de = [...s.querySelectorAll('*')], para = [...c.querySelectorAll('*')], fora = [];
  de.forEach((e, i) => { const x = para[i], cs = getComputedStyle(e); if (e.localName === 'text' || cs.display === 'none' || cs.visibility === 'hidden') { fora.push(x); return; } x.removeAttribute('class'); x.setAttribute('style', TRACO.map(p => `${p}:${cs.getPropertyValue(p)}`).join(';')); });
  fora.forEach(x => x.remove()); const cs = getComputedStyle(s); c.removeAttribute('class'); c.setAttribute('style', TRACO.slice(0, 10).map(p => `${p}:${cs.getPropertyValue(p)}`).join(';') + `;color:${cs.color}`); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', q.width * k); c.setAttribute('height', q.height * k);
  if (!c.childElementCount) return null; const i = new Image(); await new Promise(r => { i.onload = r; i.onerror = () => { console.error('desenho por pintar', s.getAttribute('aria-label')); r(); }; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c)); }); return i.naturalWidth ? i : null;
}
function desenho(g, s, img) {
  const q = s.getBoundingClientRect(); if (img) g.drawImage(img, q.left, q.top, q.width, q.height);
  for (const t of s.querySelectorAll('text')) {
    const cs = getComputedStyle(t), m = t.getCTM(); if (!m || cs.display === 'none' || cs.visibility === 'hidden' || !t.textContent.trim()) continue; g.save(); g.transform(1, 0, 0, 1, q.left, q.top); g.transform(m.a, m.b, m.c, m.d, m.e, m.f); g.globalAlpha *= px(cs.opacity) * px(cs.fillOpacity); letra(g, cs); g.textAlign = { middle: 'center', end: 'right' }[cs.textAnchor] || 'left';
    const x = +t.getAttribute('x') || 0, y = +t.getAttribute('y') || 0; if (cs.stroke !== 'none' && px(cs.strokeWidth)) { g.strokeStyle = cs.stroke; g.lineWidth = px(cs.strokeWidth); g.lineJoin = 'round'; g.strokeText(t.textContent, x, y); } g.fillStyle = cs.fill; g.fillText(t.textContent, x, y); g.restore();
  }
}
/** Linhas ou quadrados para responder: data-papel="linhas|quadros", data-passo em pontos. */
function espaco(g, e, q) {
  const p = +e.dataset.passo, quad = e.dataset.papel === 'quadros'; g.save(); g.beginPath(); g.strokeStyle = quad ? '#BCD3E6' : '#9DB4C8'; g.lineWidth = quad ? .8 : 1;
  if (quad) { const n = Math.floor(q.width / p), m = Math.round(q.height / p), x0 = q.left + (q.width - n * p) / 2; for (let i = 0; i <= n; i++) { g.moveTo(x0 + i * p, q.top); g.lineTo(x0 + i * p, q.top + m * p); } for (let i = 0; i <= m; i++) { g.moveTo(x0, q.top + i * p); g.lineTo(x0 + n * p, q.top + i * p); } }
  else for (let y = q.top + p; y <= q.bottom + 1; y += p) { g.moveTo(q.left, y - 1); g.lineTo(q.right, y - 1); } g.stroke(); g.restore();
}
/** Os enfeites ::before e ::after com lugar marcado (números em círculos, fios). */
function enfeite(g, e, qual) {
  const cs = getComputedStyle(e, qual); if (!cs.content || ['none', 'normal'].includes(cs.content) || cs.position !== 'absolute' || cs.display === 'none') return; const q = e.getBoundingClientRect(), b = getComputedStyle(e), w = px(cs.width), a = px(cs.height), x = q.left + px(b.borderLeftWidth) + px(cs.left) + px(cs.marginLeft), y = q.top + px(b.borderTopWidth) + px(cs.top) + px(cs.marginTop); caixa(g, cs, { left: x, top: y, width: w, height: a });
  if (/counter\(/.test(cs.content)) { letra(g, cs); g.fillStyle = cs.color; g.textAlign = 'center'; const m = g.measureText('0'); g.fillText([...e.parentElement.children].indexOf(e) + 1, x + w / 2, y + a / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); }
}
/** A bola ou o número de uma linha de lista. */
function marcaLista(g, e, cs) {
  if (cs.display !== 'list-item' || cs.listStyleType === 'none') return; const an = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), r = document.createRange(); let l; while (!l && an.nextNode()) { if (!an.currentNode.data.trim()) continue; r.selectNodeContents(an.currentNode); l = [...r.getClientRects()].find(q => q.width > 1); } const q = e.getBoundingClientRect(); if (!l) return; const T = px(cs.fontSize); g.fillStyle = getComputedStyle(e, '::marker').color || cs.color;
  if (/decimal/.test(cs.listStyleType)) { letra(g, cs); g.font = `800 ${cs.fontSize} ${cs.fontFamily}`; g.textAlign = 'right'; const m = g.measureText('x'); g.fillText([...e.parentElement.children].indexOf(e) + 1 + '.', q.left - T * .4, l.top + (l.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent); }
  else { g.beginPath(); g.arc(q.left - T * .62, l.top + l.height / 2, T * .17, 0, 7); g.fill(); }
}
function retrato(g, e, cs) {
  if (!e.naturalWidth) return; const q = e.getBoundingClientRect(), x = q.left + px(cs.paddingLeft), y = q.top + px(cs.paddingTop), w = q.width - px(cs.paddingLeft) - px(cs.paddingRight), a = q.height - px(cs.paddingTop) - px(cs.paddingBottom), W = e.naturalWidth, A = e.naturalHeight; g.save(); g.beginPath(); g.roundRect(q.left, q.top, q.width, q.height, cantos(cs, q)); g.clip();
  if (cs.objectFit === 'cover') { const f = Math.max(w / W, a / A); g.drawImage(e, (W - w / f) / 2, (A - a / f) / 2, w / f, a / f, x, y, w, a); } else { const f = cs.objectFit === 'contain' ? Math.min(w / W, a / A) : 0; f ? g.drawImage(e, x + (w - W * f) / 2, y + (a - A * f) / 2, W * f, A * f) : g.drawImage(e, x, y, w, a); } g.restore();
}

/** Pinta um elemento já arrumado no ecrã. Devolve a tela. */
export async function pinta(raiz, k = A4.nitidez) {
  const R = raiz.getBoundingClientRect(), tela = document.createElement('canvas'), ds = [...raiz.querySelectorAll('svg')], im = new Map(await Promise.all(ds.map(async s => [s, await imagemDe(s, k)]))); tela.width = Math.round(R.width * k); tela.height = Math.round(R.height * k);
  const g = tela.getContext('2d'); g.imageSmoothingQuality = 'high'; g.fillStyle = '#fff'; g.fillRect(0, 0, tela.width, tela.height); g.scale(k, k); g.translate(-R.left, -R.top);
  (function anda(e) {
    const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return; g.save(); g.globalAlpha *= px(cs.opacity);
    const qs = cs.display === 'inline' ? [...e.getClientRects()] : [e.getBoundingClientRect()]; if (cs.display !== 'contents') for (const q of qs) caixa(g, cs, q);
    if (e.localName === 'img') retrato(g, e, cs); else if (e.localName === 'svg') desenho(g, e, im.get(e)); else if (e.localName === 'canvas') { const q = qs[0]; g.drawImage(e, q.left, q.top, q.width, q.height); }
    else {
      if (e.dataset.papel) espaco(g, e, qs[0]); if (cs.overflowX !== 'visible' && qs[0] && cantos(cs, qs[0]).some(Boolean)) { const q = qs[0]; g.beginPath(); g.roundRect(q.left, q.top, q.width, q.height, cantos(cs, q)); g.clip(); }
      marcaLista(g, e, cs); enfeite(g, e, '::before'); for (const f of e.childNodes) if (f.nodeType === 3) texto(g, f, cs); else if (f.nodeType === 1) anda(f); enfeite(g, e, '::after');
    }
    g.restore();
  })(raiz); return tela;
}

const quadro = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
/** Põe os blocos na casa (fora do ecrã), espera pelas letras, imagens e figuras, e mede-os: [{ el, a }]. Não se imprime uma folha a que faltam imagens. */
export async function mede(blocos, casa) {
  for (const i of blocos.flatMap(b => [...b.querySelectorAll('img')])) i.loading = 'eager'; casa.append(...blocos); await document.fonts.ready;
  await Promise.all([...casa.querySelectorAll('img,image')].map(i => (i.tagName === 'IMG' ? i : Object.assign(new Image(), { src: i.getAttribute('href') })).decode().catch(() => { console.error('imagem por carregar', i.src); })));
  for (let n = 0; n < 60 && casa.querySelector('.sem-im'); n++) await new Promise(r => setTimeout(r, 100)); if (casa.querySelector('.sem-im')) throw new Error('Faltam imagens. Vê se tens internet, volta atrás e tenta outra vez.', { cause: 'imagens' }); return remede(blocos);
}
/** Um desenho com letras miúdas, ou com nomes que não cabem, ganha a largura precisa para se ler na folha, até à largura da coluna. */
function legivel(e) {
  e.style.width = e.style.maxHeight = ''; const s = e.matches('svg') ? e : e.querySelector('svg.fg-i'), k = s?.getScreenCTM()?.a, cabe = e.parentElement.getBoundingClientRect().width, N = [...e.querySelectorAll('.fg-n')]; let w = e.getBoundingClientRect().width; if (!w) return;
  const alarga = v => { w = Math.min(cabe, v); e.style.width = w + 'px'; e.style.maxHeight = 'none'; if (e === s) e.style.maxWidth = '100%'; }, m = k ? Math.min(99, ...[...s.querySelectorAll('text')].map(t => px(getComputedStyle(t).fontSize) * k)) : 99;
  if (m < 8.5) alarga(w * 8.5 / m); if (!N.length) return; if (w < N.length * 32) alarga(N.length * 32); for (const n of N) n.style.width = ''; while (w < cabe - 1 && N.some(n => n.offsetWidth > w * .47)) alarga(w * 1.12); e.parentElement.fig?.arruma();
}
/** Volta a medir, depois de mudar o tamanho das letras ou das figuras (que arrumam os nomes no quadro seguinte). */
export async function remede(blocos) { await quadro(); blocos.forEach(b => b.querySelectorAll('.fg,.visual>svg.vis').forEach(legivel)); await quadro(); await quadro(); return blocos.map(el => { const cs = getComputedStyle(el); return { el, a: el.getBoundingClientRect().height + px(cs.marginTop) + px(cs.marginBottom) }; }); }

const soma = l => l.reduce((t, b) => t + b.a, 0);
/** Duas colunas em mosaico, para cartões que se leem sozinhos: vão para a coluna mais curta e, antes de abrir outra folha, tapam os buracos das anteriores. */
export function emMosaico(B, altura) {
  const F = [[[], []]]; for (let i = 0; i < B.length;) { let j = i; while (B[j].el.dataset.junto && j + 1 < B.length) j++; const l = B.slice(i, j + 1), cabe = (f, n) => f.filter(c => !c.length || soma(c) + soma(l) <= altura(n)).sort((x, y) => soma(x) - soma(y))[0]; let c = cabe(F.at(-1), F.length - 1); for (let n = 0; !c && n < F.length - 1; n++) c = cabe(F[n], n); if (!c) { F.push([[], []]); c = F.at(-1)[0]; } c.push(...l); i = j + 1; } return F;
}

/** Reparte blocos medidos por folhas: [[blocos]…]; altura(i) é o espaço da folha i. Um bloco com data-junto não fica sozinho no fundo da folha. */
export function emFolhas(B, altura) {
  const F = [[]]; let n = 0; for (let i = 0; i < B.length;) { let j = i, a = B[i].a; while (B[j].el.dataset.junto && j + 1 < B.length) a += B[++j].a; if (n && n + a > altura(F.length - 1)) { F.push([]); n = 0; } F.at(-1).push(...B.slice(i, j + 1)); n += a; i = j + 1; } return F;
}
/** O mesmo em duas colunas, pela ordem de leitura; a última folha fica com as colunas parecidas: [[esquerda, direita]…]. */
export function emColunas(B, altura) {
  const C = emFolhas(B, i => altura(i >> 1)); const F = []; for (let i = 0; i < C.length; i += 2) F.push([C[i], C[i + 1] || []]);
  const u = F.pop(), l = u.flat(); let m = 1e9, k = l.length; for (let i = 1; i <= l.length; i++) { if (l[i - 1].el.dataset.junto) continue; const v = Math.max(soma(l.slice(0, i)), soma(l.slice(i))); if (v < m) { m = v; k = i; } } F.push([l.slice(0, k), l.slice(k)]); return F;
}

/** Junta imagens JPEG num PDF em A4, uma por folha. */
export function pdf(folhas, titulo) {
  const enc = new TextEncoder(), partes = [], onde = []; let n = 0; const poe = x => { const b = typeof x === 'string' ? enc.encode(x) : x; partes.push(b); n += b.length; }, obj = (i, ...x) => { onde[i] = n; poe(`${i} 0 obj\n`); x.forEach(poe); poe('\nendobj\n'); };
  const N = folhas.length, hex = [...titulo].map(c => c.codePointAt(0).toString(16).padStart(4, '0')).join(''); poe('%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n'); obj(1, '<< /Type /Catalog /Pages 2 0 R >>'); obj(2, `<< /Type /Pages /Count ${N} /Kids [${folhas.map((_, i) => `${4 + i * 3} 0 R`).join(' ')}] >>`); obj(3, `<< /Title <feff${hex}> /Creator (EscolaPlay) >>`);
  folhas.forEach((f, i) => { const p = 4 + i * 3, c = 'q 595.28 0 0 841.89 0 0 cm /I Do Q'; obj(p, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Contents ${p + 1} 0 R /Resources << /XObject << /I ${p + 2} 0 R >> >> >>`); obj(p + 1, `<< /Length ${c.length} >>\nstream\n${c}\nendstream`); obj(p + 2, `<< /Type /XObject /Subtype /Image /Width ${f.w} /Height ${f.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${f.bytes.length} >>\nstream\n`, f.bytes, '\nendstream'); });
  const x = n, T = 4 + N * 3; poe(`xref\n0 ${T}\n0000000000 65535 f \n${onde.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${T} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${x}\n%%EOF\n`); return new Blob(partes, { type: 'application/pdf' });
}
/** A tela em JPEG: { bytes, w, h, url }. A tela fica vazia, para o iPhone não guardar várias ao mesmo tempo. */
export async function jpeg(tela, q = .88) { const b = await new Promise(r => tela.toBlob(r, 'image/jpeg', q)), f = { bytes: new Uint8Array(await b.arrayBuffer()), w: tela.width, h: tela.height, url: URL.createObjectURL(b) }; tela.width = tela.height = 0; return f; }
