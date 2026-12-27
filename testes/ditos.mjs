// Ouve «por escrito» tudo o que a voz diria: teoria, exercícios, perguntas geradas, caderno e resoluções. Procura sinais por ler, sinais que a voz salta e frases estrangeiras lidas com voz portuguesa.
//   node testes/ditos.mjs [3|7] [disciplina[/unidade]] [--escreve pasta]
import { abre } from './navegador.mjs'; import { writeFileSync, mkdirSync } from 'node:fs'; import { join } from 'node:path';
const A = process.argv.slice(2), k = A.indexOf('--escreve'), pasta = k < 0 ? null : A.splice(k, 2)[1], anos = A.some(x => /^[37]$/.test(x)) ? A.filter(x => /^[37]$/.test(x)).map(Number) : [3, 7], so = A.filter(x => !/^\d/.test(x));
// Palavras que denunciam uma frase inteira noutra língua
const FR = /^(est|sont|qui|quel|quelle|quels|où|combien|comment|pourquoi|c’est|est-ce|qu’est-ce|fait|une|des|dans|avec|les|aux|elle|elles|nous|vous|il|ils|je|j’ai|sur|chez|ans)$/i, EN = /^(the|is|are|was|were|have|has|does|did|can’t|can't|don't|she|he|they|we|you|with|there|what|where|who|when|how|my|her|his|some|any|to)$/i;
const SOBRA = /[×÷−=<>≤≥≠≈⇔∥²³¹⁰-⁹₀-₉|_→·‿∠{}[\]()«»“”•ρΔ]|(^|\s)[/:+?!;.,…—–-]+(\s|$)/;
let maus = 0; if (pasta) mkdirSync(pasta, { recursive: true });
await Promise.all(anos.map(async ano => {
  const { p, erros, fecha } = await abre({ ano, depressa: true }), T = Date.now();
  const R = await p.evaluate(async ([ano, so]) => {
    const { licao } = await import('/app/ui/licao.js'), { joga } = await import('/app/ui/jogador.js'), { todasUnidades } = await import('/conteudo/plano.js'), { abre: carrega } = await import('/app/nucleo/aprender.js'), { perfil } = await import('/app/nucleo/estado.js'), { palavrasDe, marca } = await import('/app/nucleo/voz.js'), { mdBlocos, md } = await import('/app/nucleo/util.js'), { proprios } = await import('/app/nucleo/infinito.js'), { dado } = await import('/app/nucleo/dado.js'), { grupos } = await import('/app/nucleo/caderno.js');
    const app = document.getElementById('app'), sai = [], poe = (id, els, disc) => { const W = palavrasDe(els), acesas = new Set(W.flatMap(w => w.e)); for (const x of els.flatMap(e => [...e.querySelectorAll('.pal')])) if (!acesas.has(x) && !x.closest('.nao-ler, [hidden]') && (/[^\s«»“”"'()[\]{}—–|/→·•.…,;:!?∩-]/.test(x.textContent) || /^[«“]\?/.test(x.textContent))) sai.push([id, disc, 'SALTA ' + x.textContent]); if (W.length) sai.push([id, disc, W.map((w, i) => (i ? w.novo ? ' ¶ ' : ' ' : '') + (!i && w.lg === 'pt' || i && (w.novo ? 'pt' : W[i - 1].lg) === w.lg ? '' : `[${w.lg}] `) + w.d).join('')]); };
    const solto = (id, h, disc) => { if (!h) return; const c = document.createElement('div'); c.innerHTML = mdBlocos(String(h)); marca(c, disc); app.replaceChildren(c); poe(id, [c], disc); };
    const exercicio = (id, ex, disc) => { const t = joga({ p: perfil(), titulo: '', disc, lista: [ex], sair() {}, fim() {} }); app.replaceChildren(t); poe(`${id} ${ex.tipo}`, [t.querySelector('.pergunta'), t.querySelector('.ops, .fichas, .pares, .lacuna')].filter(Boolean), disc); solto(id + ' porque', ex.porque, disc); if (ex.textoLer) solto(id + ' texto', ex.textoLer.t || ex.textoLer.texto, disc); };
    for (const u of todasUnidades(ano, true)) {
      const c = u.disc + '/' + u.id; if (so.length && !so.some(x => c === x || u.disc === x)) continue; const U = await carrega(ano, c); if (U.licao.length) { const tela = licao({ p: perfil(), U, sair() {}, fim() {}, lab: null }); app.replaceChildren(tela);
      for (let k = 0; k < U.licao.length; k++) { for (let g = 0; g < 12 && /Passo seguinte/.test(tela.querySelector('.rodape .principal').textContent); g++) tela.querySelector('.rodape .principal').click(); const x = U.licao[k]; if (x.t === 'verifica') { const pl = document.createElement('i'); pl.innerHTML = md(x.ops[x.certa]); [...tela.querySelectorAll('.op')].find(b => b.querySelector('.tx').textContent === pl.textContent)?.click(); } poe(`${c} L${k + 1} ${x.t}`, [tela.querySelector('.cl')], u.disc); const b = tela.querySelector('.rodape .principal'); if (b.disabled) break; b.click(); } }
      for (const ex of U.exercicios) exercicio(`${c} ${ex.id}`, ex, u.disc);
      (await proprios(ano, c)).forEach((g, i) => { for (const s of [11, 77]) { try { exercicio(`${c} gerador ${i}`, { id: 'g' + i, ...g.g(dado(s * 100 + i)) }, u.disc); } catch (e) { sai.push([`${c} gerador ${i}`, u.disc, 'ERRO ' + e.message]); } } });
      if (U.caderno) for (const [i, G] of grupos(U).entries()) { solto(`${c} caderno ${i}`, G.q, u.disc); for (const [j, x] of G.itens.entries()) { solto(`${c} caderno ${i}.${j}`, x.q, u.disc); solto(`${c} caderno ${i}.${j} resolução`, x.r, u.disc); } }
    }
    return sai;
  }, [ano, so]);
  if (pasta) writeFileSync(join(pasta, `ditos-${ano}.txt`), R.map(x => x.join('\t')).join('\n'));
  const F = []; for (const [id, disc, t] of R) {
    if (/^SALTA \((mm|cm|dm|km|kg|hPa)\)[.,;]?$/.test(t)) continue; // «quilómetro (km)»: o nome já se disse
    if (/^(ERRO|SALTA) /.test(t)) { F.push([id, t]); continue; }
    for (const bl of t.split(' ¶ ')) for (const [, l, x] of (/^\[(en|fr)\] /.test(bl) ? bl : '[pt] ' + bl).matchAll(/\[(pt|en|fr)\] (.*?)(?= \[(?:pt|en|fr)\]|$)/g)) {
      const s = SOBRA.exec(l === 'pt' ? x : x.replace(/[=+/]/g, '')); if (s) F.push([id, `sinal por ler «${s[0].trim()}»: ${x.slice(Math.max(0, s.index - 30), s.index + 30)}`]);
      if (l === 'pt' && (disc === 'fr' || disc === 'ing')) { const w = x.split(/[\s,.;:!?…]+/).filter(Boolean), n = w.filter(y => (disc === 'fr' ? FR : EN).test(y)).length; if (n >= 2 && n >= w.length * .28) F.push([id, 'estrangeiro com voz portuguesa: ' + x.slice(0, 90)]); }
    }
  }
  maus += F.length + erros.length; console.log(`${ano}.º ano: ${R.length} textos, ${R.reduce((n, x) => n + x[2].length, 0)} letras, ${F.length} falhas, ${erros.length} erros (${((Date.now() - T) / 1000).toFixed(0)} s)`); for (const f of F.slice(0, pasta ? 400 : 40)) console.log('  FALHA', f.join(' | ')); for (const e of erros.slice(0, 5)) console.log('  ERRO', e); await fecha();
}));
process.exitCode = maus ? 1 : 0;
