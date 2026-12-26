// Desenha as figuras e confere que os rótulos cabem e não se tapam.
//   node testes/figuras.mjs [filtro…]                 catálogo (imagens 3D, exemplos de esquemas e documentos): com nomes, com letras e com lugares por preencher
//   node testes/figuras.mjs --conteudo [7/cn/…]        todas as figuras usadas nas unidades, tal como aparecem na teoria, nos exercícios, no caderno e nas dúvidas (duvidas/7/cn)
//   node testes/figuras.mjs --geradores 7/mat/equacoes [--vezes 2]   perguntas do treino infinito, com enunciado, figura, resposta e explicação (para rever nas folhas)
//   opções: --fotos pasta (folhas .jpg) · --so nomes|letras|vagas · --largura 354 (326 = iPhone dentro do cartão)
import { mkdirSync, readdirSync, statSync } from 'node:fs';
import { abre } from './navegador.mjs';
const arg = process.argv.slice(2), tira = n => { const i = arg.indexOf(n); return i < 0 ? null : arg.splice(i, 2)[1]; }, tem = n => { const i = arg.indexOf(n); if (i >= 0) arg.splice(i, 1); return i >= 0; };
const conteudo = tem('--conteudo'), ger = tem('--geradores'), vezes = +(tira('--vezes') || 2), pasta = tira('--fotos'), so = tira('--so'), larg = +(tira('--largura') || 354), filtro = arg;
const ficheiros = d => readdirSync(d).flatMap(f => { const p = `${d}/${f}`; return statSync(p).isDirectory() ? ficheiros(p) : /^conteudo\/([37]\/[a-z]+\/[^/]+|duvidas\/[37]\/[a-z]+)\.js$/.test(p) ? [p] : []; });
const unidades = conteudo ? ficheiros('conteudo').filter(f => !filtro.length || filtro.some(x => f.includes(x))) : [];
const { p, erros, fecha } = await abre({ ano: 7, tam: [1180, 1000], escala: pasta ? 1.5 : 1 });
const R = await p.evaluate(async ({ filtro, larg, so, fotos, unidades, ger, vezes }) => {
  const { visual } = await import('/app/ui/visuais.js'), { base, FIGURAS } = await import('/app/ui/figura-base.js'), { MODULOS } = await import('/app/ui/esquemas.js'), falhas = [], quadro = document.createElement('div'); let n = 0;
  document.documentElement.style.cssText = 'height:auto;overflow:auto'; document.body.style.cssText = 'height:auto;overflow:visible;background:#F3F5FC'; quadro.id = 'galeria'; quadro.style.cssText = `display:grid;grid-template-columns:repeat(3,${larg}px);gap:18px 20px;padding:14px;width:max-content;font-size:17px;align-items:start`; document.body.replaceChildren(quadro);
  const pausa = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  // cada tarefa: [nome, visual, opções, vagas a preencher, exercício a mostrar por escrito]
  const T = [];
  if (ger) {
    const { proprios } = await import('/app/nucleo/infinito.js'), { dado } = await import('/app/nucleo/dado.js'), { todasUnidades } = await import('/conteudo/plano.js');
    for (const ano of [3, 7]) for (const u of todasUnidades(ano, true)) { const c = `${ano}/${u.disc}/${u.id}`; if (filtro.length && !filtro.some(f => c.includes(f))) continue; (await proprios(ano, `${u.disc}/${u.id}`)).forEach((g, i) => { for (let k = 0; k < vezes; k++) { const e = g.g(dado(k * 7919 + 13)); T.push([`${c} gerador ${i} (nível ${g.n})`, e.visual, e.tipo === 'toca' ? { toca: true } : e.tipo === 'legenda' ? { vagas: e.partes } : {}, e.tipo === 'legenda' ? e.partes : null, { ...e, disc: u.disc }]); } }); }
  } else if (unidades.length) for (const u of unidades) {
    const U = (await import('/' + u)).default, id = u.slice(9, -3); if (id.startsWith('duvidas')) { for (const [k, L] of Object.entries(U)) L.forEach((x, i) => (x.visual || fotos) && T.push([`${id}/${k}[${i}]`, x.visual, { licao: true }, null, { duvida: x }])); continue; } const poe = (o, v, op = {}, vagas) => { if (v) T.push([`${id} ${o}`, v, op, vagas]); };
    (U.licao || []).forEach((c, i) => { poe(`licao[${i}]`, c.visual, { licao: true }); poe(`licao[${i}].a`, c.a?.visual, { licao: true }); poe(`licao[${i}].b`, c.b?.visual, { licao: true }); });
    (U.exercicios || []).forEach((e, i) => poe(`exercicios[${i}]`, e.visual, e.tipo === 'toca' ? { toca: true } : e.tipo === 'legenda' ? { vagas: e.partes } : {}, e.tipo === 'legenda' ? e.partes : null));
    (U.caderno || []).forEach((g, i) => { poe(`caderno[${i}]`, g.visual); g.itens.forEach((x, j) => { poe(`caderno[${i}].${j + 1}`, x.visual); poe(`caderno[${i}].${j + 1} resolução`, x.rv, { licao: true }); }); });
  } else {
    const ex = (await Promise.all(Object.keys(MODULOS).map(m => import(`/testes/exemplos/${m}.js`).then(x => x.default.map(v => ({ ...v, _m: m })))))).flat(), docs = (await Promise.all(['documentos', 'outros'].map(m => import(`/testes/exemplos/${m}.js`).then(x => x.default.map(v => ({ ...v, _m: m })))))).flat();
    const lista = [...Object.keys(FIGURAS).map(id => ({ v: 'foto', id })), ...ex, ...docs].filter(v => !filtro.length || filtro.some(f => (v.id || v.v).includes(f) || v._m === f));
    for (const v of lista) for (const m of so ? [so] : ['nomes', 'letras', 'vagas']) { const nome = `${v.id || v.v} ${m}`; if (docs.includes(v)) { if (m === 'nomes') T.push([nome, v, { licao: true }]); continue; } const tudo = Object.keys(base(v).partes), ch = v.v === 'verso' && m === 'vagas' ? tudo.filter(k => ['v1', 'e1', 'rima'].includes(k)) : tudo; if (!ch.length && m !== 'nomes') continue; T.push(m === 'nomes' ? [nome, v, { licao: true }] : m === 'letras' ? [nome, { ...v, letras: true }, {}] : [nome, v, { vagas: ch }, ch]); }
  }
  const { md, mdBlocos, num } = await import('/app/nucleo/util.js'), { certaEmTexto } = await import('/app/nucleo/corrigir.js'), { lgDe } = await import('/app/nucleo/voz.js');
  for (const [id, v, op, vagas, ex] of T) {
    n++; let e; try { e = v ? visual(v, op) : document.createElement('div'); } catch (x) { falhas.push(`${id}: ${v?.v} ${v?.id || ''} dá erro: ${x.message}`); continue; }
    const cx = document.createElement('div'); cx.style.width = larg + 'px'; cx.append(e); quadro.append(cx); if (ex?.duvida) { const x = ex.duvida; cx.insertAdjacentHTML('afterbegin', `<div style="font-weight:800;color:#2B4ACB">${md(x.q)}</div><div style="margin:6px 0 8px">${md(x.r)}</div>`); cx.insertAdjacentHTML('beforeend', `<div style="margin-top:8px;color:#556">${md(x.mais)}</div>`); } else if (ex) { cx.insertAdjacentHTML('afterbegin', `<div style="font-weight:700;margin-bottom:8px">${md(ex.q)}${ex.ouvir ? ` <small>[ouve: ${ex.ouvir}]</small>` : ''}${ex.frase ? '<br>' + md(ex.frase) : ''}</div>`); cx.insertAdjacentHTML('beforeend', `<div style="font-size:14px;margin-top:8px">${ex.ops ? `<p>${ex.ops.map(md).join(' · ')}</p>` : ''}<p style="color:#117A49;font-weight:700">${md(certaEmTexto(ex, num, lgDe(ex.disc))).replace(/\n/g, '<br>')}</p><div class="pq">${mdBlocos(ex.porque)}</div></div>`); }
    if (vagas) e.fig.vagas.forEach((x, i) => { x.textContent = e.fig.base.partes[vagas[i]].n; x.classList.add('cheia'); });
    for (const im of e.querySelectorAll('img')) { im.loading = 'eager'; await im.decode().catch(() => falhas.push(`${id}: imagem não abre (${im.getAttribute('src')})`)); }
    await pausa(); if (vagas) e.fig.arruma();
    if (/NaN|undefined/.test(e.innerHTML)) falhas.push(id + ': NaN ou undefined no desenho');
    for (const t of e.matches('.tab-rola') ? [e] : e.querySelectorAll('.tab-rola')) if (t.scrollWidth > t.clientWidth + 3) falhas.push(`${id}: tabela ${t.scrollWidth - t.clientWidth} px mais larga do que o cartão («${t.textContent.slice(0, 40)}»)`);
    if (!e.fig) { const q = cx.getBoundingClientRect(); for (const x of e.querySelectorAll('*')) { const r = x.getBoundingClientRect(); if (r.width && (r.right > q.right + 1 || r.left < q.left - 1) && !x.closest('.tab-rola, svg *')) { falhas.push(`${id}: sai para o lado: ${x.className} «${x.textContent.slice(0, 30)}»`); break; } } }
    else {
      const q = e.querySelector('.fg').getBoundingClientRect(), R = [...e.querySelectorAll('.fg-n, .fg-l, .fg-v')].map(x => ({ r: x.getBoundingClientRect(), t: x.textContent })), A = e.fig.rots.map(r => [q.left + r.x * q.width, q.top + r.y * q.height, r.chave]);
      R.forEach((a, i) => { if (a.r.left < q.left - 1 || a.r.right > q.right + 1 || a.r.top < q.top - 1 || a.r.bottom > q.bottom + 1) falhas.push(`${id}: «${a.t}» sai da figura`); for (const o of R.slice(i + 1)) { const x = Math.min(a.r.right, o.r.right) - Math.max(a.r.left, o.r.left), y = Math.min(a.r.bottom, o.r.bottom) - Math.max(a.r.top, o.r.top); if (x > 1 && y > 1) falhas.push(`${id}: «${a.t}» tapa «${o.t}»`); } for (const [x, y, c] of A) if (x > a.r.left + 1 && x < a.r.right - 1 && y > a.r.top + 1 && y < a.r.bottom - 1) falhas.push(`${id}: «${a.t}» tapa o ponto ${c}`); });
    }
    if (!fotos) cx.remove(); else { const l = document.createElement('p'); l.textContent = id; l.style.cssText = 'font:600 12px system-ui;margin:4px 0 0;color:#667'; cx.append(l); }
  }
  return { n, falhas };
}, { filtro, larg, so, fotos: !!pasta, unidades, ger, vezes });
if (pasta) { mkdirSync(pasta, { recursive: true }); const g = p.locator('#galeria'), bx = await g.boundingBox(); await p.setViewportSize({ width: Math.ceil(bx.width), height: 1000 }); for (let y = 0, i = 1; y < bx.height; y += 1150, i++) await p.screenshot({ path: `${pasta}/galeria-${i}.jpg`, quality: 80, type: 'jpeg', fullPage: true, clip: { x: 0, y, width: Math.ceil(bx.width), height: Math.min(1160, Math.ceil(bx.height - y)) } }); }
console.log(`${R.n} desenhos, ${R.falhas.length} falhas`); if (R.falhas.length) console.log('  ' + R.falhas.join('\n  ')); if (erros.length) console.log([...new Set(erros)].slice(0, 8).join('\n'));
await fecha(); process.exit(R.falhas.length + erros.length ? 1 : 0);
