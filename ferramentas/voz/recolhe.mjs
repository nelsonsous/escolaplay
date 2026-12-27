// Recolhe tudo o que a app lê em voz alta. Abre os ecrãs no navegador de testes com a leitura trocada por um bloco de notas, e toca em todos os botões «Ouvir».
//   node ferramentas/voz/recolhe.mjs <ficheiro.json> [3|7] [disciplina[/unidade]…]
// Escreve [{ k: chave, lg: a língua, ou a de cada palavra, seg: é a segunda voz?, W: palavras ditas, d: { "<ano>/<unidade>": de onde vem } }], por ordem de aparição. As perguntas feitas na hora (treino infinito, contas, problemas) ficam em "<ano>/<unidade>.inf", "<ano>/contas/<tema>" e "3/problemas/<modelo>", as palavras soltas de um texto em "<ano>/<unidade>.ler" e as dúvidas em "<ano>/<unidade>.duv". Fica de fora o que só a criança escreve: o nome e os textos dela.
import { readFileSync, writeFileSync } from 'node:fs'; import { abre } from '../../testes/navegador.mjs';
const [saida, ...A] = process.argv.slice(2), anos = A.some(x => /^[37]$/.test(x)) ? A.filter(x => /^[37]$/.test(x)).map(Number) : [3, 7], so = A.filter(x => !/^\d/.test(x)), NOME = 'Zzzyx';
/** Troca a voz por um bloco de notas: quem manda ler deixa lá as palavras. */
/** O ecrã dos problemas abre no modelo, no nível e nos números que se quiserem. */
const escolhe = c => c.route(/app\/nucleo\/problemas\.js/, async r => { const x = await r.fetch(), t = await x.text(), a = 'export function problema(id, nivel, semente) {'; if (t.split(a).length !== 2) throw new Error('o problemas.js mudou'); await r.fulfill({ response: x, body: t.replace(a, a + ' if (globalThis.__problema) [id, nivel, semente] = globalThis.__problema;') }); });
const espia = c => escolhe(c) && c.route(/app\/nucleo\/voz\.js/, async r => {
  const x = await r.fetch(); let t = await x.text(); const troca = (a, b) => { if (t.split(a).length !== 2) throw new Error('o voz.js mudou: ' + a); t = t.replace(a, a + b); };
  troca("export async function fala(texto, lg = 'pt', fator = 1) {", ' (globalThis.__lido ||= []).push([simples(texto, lg), 1]); return true;'); troca('export async function leElementos(els, botao, fator = 1, tom = 1) {', ' (globalThis.__lido ||= []).push([palavrasDe(els), tom]); return true;'); await r.fulfill({ response: x, body: t });
});
/** Frases fixas que só existem dentro do código dos ecrãs. */
const fonte = f => readFileSync(new URL('../../app/' + f, import.meta.url), 'utf8'), FIXAS = { estrategias: [...fonte('ui/jogador.js').match(/const ESTRATEGIA = \{(.+)\};/)[1].matchAll(/: '([^']+)'/g)].map(x => x[1]), problemas: [...new Set([...fonte('ecras/problemas.js').matchAll(/'(\p{Lu}[^']{6,}[.?!:]\**) ?'/gu)].map(x => x[1]))].filter(x => !/^(Peça-lhe|Façam|Queres parar)/.test(x)) };
const T0 = Date.now(), TUDO = new Map();
const partes = await Promise.all(anos.map(async ano => {
  const { p, erros, fecha } = await abre({ ano, depressa: true, antes: espia }); await p.evaluate(n => { const x = JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /"perfis"/.test(localStorage.getItem(k))))); if (!x) throw new Error(n); }, NOME);
  const R = await p.evaluate(async ([ano, so, NOME, estrategias, problemas]) => {
    const M = f => import(f), { licao } = await M('/app/ui/licao.js'), { joga, textoLongo, DIZ } = await M('/app/ui/jogador.js'), { todasUnidades } = await M('/conteudo/plano.js'), { abre: carrega } = await M('/app/nucleo/aprender.js'), { perfil } = await M('/app/nucleo/estado.js'), V = await M('/app/nucleo/voz.js'), { md, mdBlocos, num, h } = await M('/app/nucleo/util.js'), { certaEmTexto } = await M('/app/nucleo/corrigir.js'), { frases, chave } = await M('/app/nucleo/frases.js'), { daUnidade } = await M('/app/nucleo/palavras.js'), { falaDe, temFala } = await M('/app/nucleo/fala.js'), { tiposDe, proprios, GRAVADAS } = await M('/app/nucleo/infinito.js'), { dado } = await M('/app/nucleo/dado.js'), { avulsa } = await M('/app/ecras/treino.js'), { visual } = await M('/app/ui/visuais.js');
    const app = document.getElementById('app'), dorme = ms => new Promise(r => setTimeout(r, ms)), S = [], vistas = new Set(); let un = '', de = ''; perfil().nome = NOME;
    /** Guarda o que ficou no bloco de notas, frase a frase. */
    const guarda = () => { for (const [W, tom] of globalThis.__lido || []) for (const f of frases(W)) { const d = f.map(w => w.d); if (d.some(x => x.includes(NOME)) || !/[\p{L}\p{N}]/u.test(d.join(''))) continue; const k = chave(f, tom !== 1), id = un + '|' + k; if (vistas.has(id)) continue; vistas.add(id); S.push([k, f.map(w => w.lg), tom !== 1, d, un, de]); } globalThis.__lido = []; };
    /** Toca em todos os botões de ouvir e em todas as palavras estrangeiras que estão à vista. */
    const toca = async (e, d) => { de = d; for (const b of e.querySelectorAll('.ouve')) { b.classList.remove('a-falar'); b.click(); } for (const x of e.querySelectorAll('.est[lang]')) if (!x.closest('button, svg')) V.fala(x.textContent, x.lang.slice(0, 2)); guarda(); for (const b of e.querySelectorAll('.fg-n, button.voc')) { b.click(); await 0; } guarda(); };
    const caixa = (html, disc, cls = 'div') => { const e = h(cls, { html }); V.marca(e, disc); app.replaceChildren(e); return e; }, le = (els, d) => { de = d; V.leElementos(els); guarda(); };
    const rota = async (r, espera) => { app.replaceChildren(); location.hash = '#/' + r; for (let i = 0; i < 200; i++) { await dorme(40); const e = app.querySelector(espera); if (e) { await dorme(40); return app; } } throw new Error('não abriu ' + r); };
    const exercicio = async (ex, disc, inf) => {
      const t = joga({ p: perfil(), titulo: '', disc, lista: [ex], infinito: inf ? { proxima: () => ex, serie: 0 } : null, sair() {}, fim() {} }); app.replaceChildren(t); await toca(t, 'pergunta'); const I = t.querySelector('.instr'), aqui = un; if (I) { un = `${ano}/geral`; le([I], 'instrução'); for (const v of ex.tipo === 'legenda' ? t.querySelectorAll('.fg-v') : []) { v.click(); le([I], 'instrução'); } un = aqui; } if (V.lgDe(disc) !== 'pt') for (const x of [ex.ops, ex.banco, ex.itens, ex.pares, ex.grupos].flat(4).flatMap(x => x && typeof x === 'object' ? Object.values(x).flat(2) : [x])) if (typeof x === 'string' && !/^(img|obj|fig):/.test(x)) { const l = V.lingua(x, disc); if (l !== 'pt') V.fala(x.replace(/\*/g, ''), l); }
      if (ex.ouvir) { de = 'ouvir'; V.fala(ex.ouvir, ex.voz || V.lingua(ex.ouvir, disc)); } guarda(); const lg = V.lgDe(disc); dispatchEvent(new Event('sai'));
      if (ex.porque) le([caixa('Resposta: ' + mdBlocos(certaEmTexto(ex, num, lg)).replace(/^<p>|<\/p>$/g, ''), disc, 'div.cert')], 'resposta'); if (ex.porque) await toca(app, 'resposta'); for (const [q, d] of [[ex.porque, 'porque'], [ex.dica, 'dica']]) if (q) { const e = caixa(mdBlocos(q), disc, 'div.pq'); le([e], d); toca(e, d); }
    };
    for (const u of todasUnidades(ano, true)) {
      const c = u.disc + '/' + u.id; if (so.length && !so.some(x => c === x || u.disc === x)) continue; un = `${ano}/${c}`; const U = await carrega(ano, c), disc = u.disc;
      if (U.licao.length) {
        const tela = licao({ p: { ...perfil(), unid: {} }, U, sair() {}, fim() {}, lab: null }); app.replaceChildren(tela);
        for (let k = 0; k < U.licao.length; k++) {
          const pe = () => tela.querySelector('.rodape .btn:last-child'); for (let g = 0; g < 14 && /Passo seguinte/.test(pe().textContent); g++) pe().click(); const x = U.licao[k]; await toca(tela, 'lição');
          if (x.t === 'verifica') { const certo = h('i', { html: md(x.ops[x.certa]) }).textContent; for (const b of tela.querySelectorAll('.op')) if (b.querySelector('.tx')?.textContent === certo) { b.click(); break; } if (pe().disabled) for (const b of tela.querySelectorAll('.op')) if (pe().disabled) b.click(); await toca(tela, 'lição'); }
          if (pe().disabled) throw new Error(`${c}: lição presa no cartão ${k + 1}`); pe().click();
        }
      }
      for (const [k, t] of Object.entries(U.textos || {})) { await toca(await rota(`ler/${c}/${k}`, '.leitura'), 'texto'); const e = textoLongo(t, u.disc); app.replaceChildren(e); await toca(e, 'texto'); un += '.ler'; de = 'palavra'; const nos = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), W = new Set(); while (nos.nextNode()) for (const w of nos.currentNode.data.match(/[\p{L}’'-]+/gu) || []) W.add(avulsa(w)); for (const w of W) V.fala(w, V.lgDe(disc)); guarda(); un = `${ano}/${c}`; }
      for (const ex of U.exercicios) await exercicio(ex, disc);
      un = `${ano}/${c}.inf`; for (const t of tiposDe(U, c, ano, await proprios(ano, c))) for (let s = 1; s <= GRAVADAS; s++) await exercicio(t.faz(dado(s)), disc, true); un = `${ano}/${c}`;
      if (U.caderno?.length) { const N = perfil(); await rota('u/' + c + '/resolve', '.caderno'); for (let g = 0; g < 60; g++) { app.querySelectorAll('.cad-r').forEach(e => { e.hidden = false; }); await toca(app, 'caderno'); for (const b of app.querySelectorAll('.lig.aj')) { b.click(); await dorme(5); const d = document.querySelector('dialog[open]'); if (d) { await toca(d, 'caderno'); d.close(); } } const b = app.querySelector('.rodape .principal'); if (!/Folha seguinte/.test(b?.textContent)) break; b.click(); await dorme(5); } void N; }
      await toca(await rota('u/' + c, '.objs, .tela'), 'unidade'); if (U.licao.length) await toca(await rota('resumo/' + c, '.resumo'), 'resumo');
      un = `${ano}/${c}.duv`; for (const x of (await M(`/conteudo/duvidas/${ano}/${disc}.js`)).default[u.id] || []) { for (const [t, c] of [[md(x.q), 'h3'], [mdBlocos(x.r)], [mdBlocos(x.mais || '')]]) if (t) le([caixa(t, disc, c)], 'dúvida'); if (x.visual) { const q = document.createElement('article'); q.dataset.disc = disc; q.append(visual(x.visual, { licao: true })); app.replaceChildren(q); await 0; await toca(app, 'dúvida'); } } un = `${ano}/${c}`;
      de = 'cartões'; for (const x of daUnidade(ano, c)) { V.fala(x.w, x.lg); if (ano === 3) le([caixa(md(x.c), x.disc, 'p')], de); } guarda();
      if (temFala(ano, c)) { const F = falaDe(ano, c), fl = (t, tom) => { const [a, b] = t.split('…'); app.replaceChildren(h('span', { lang: F.lg }, a, b == null ? null : [h('span.nao-ler', NOME), b])); V.leElementos([app.firstChild], null, 1, tom); }; de = 'fala'; for (const x of F.frases) { fl(x.w, 1); for (const w of app.querySelectorAll('.pal')) V.leElementos([w]); } for (const l of F.conversa.l) for (const o of l.o) { fl(o[0], 1); fl(o[0], 1.18); } guarda(); }
    }
    // o que é igual em todas as unidades
    if (so.length && !so.includes('problemas')) return S; un = `${ano}/geral`; const D = DIZ[ano], diz = (L, q) => { for (const x of L) le([caixa(md(x), 'mat', 'p')], q); }, { JUNTA, CRESCE } = await M('/app/ecras/escrita.js');
    diz([...D.ok, ...D.outra, ...D.fim, D.volta, 'Quase! Vê os acentos.', 'As letras estão certas. Falta um acento ou a cedilha.', 'Assim está bem?', 'Conseguiste!'], 'retorno'); diz(estrategias, 'retorno'); diz([...JUNTA[ano].map(x => x[3]), ...CRESCE[ano].map(x => x[2])], 'escrita');
    const { temas, gravadas } = await M('/app/nucleo/contas.js'); for (const t of temas(ano)) { un = `${ano}/contas/${t.id}`; for (const ex of gravadas(t)) await exercicio(ex, 'mat'); } un = `${ano}/geral`;
    if (ano === 3) {
      const { TEMAS } = await M('/conteudo/problemas.js'), G = await M('/app/jogos/lugares.js'), Z = Object.values(G.AREAS), LL = G.LUGARES[3].flat(), L0 = LL.filter(x => x.z), L1 = LL.filter(x => !x.z), EM = { a: 'na ', o: 'no ' };
      await toca(await rota('problemas', '.prob-como'), 'problemas'); for (const x of TEMAS) await toca(await rota('problemas/' + x.id, '.prob-caso'), 'problemas'); diz(problemas, 'problemas');
      diz([...L0, ...L1].map(G.pergunta), 'globo'); diz(L0.flatMap(x => [`É mesmo ${x.a} **${x.n}**. ${x.dica}`, `${x.a.toUpperCase()} **${x.n}** ficou ${x.a === 'a' ? 'pintada' : 'pintado'} de amarelo. ${x.dica}`]), 'globo'); diz(Z.map(x => `Tocaste ${EM[x.a]}${x.n}.`), 'globo'); diz(L1.map(x => `Mesmo em cima! ${x.dica}`), 'globo'); const km = new Set(); for (let d = 5; d < 20100; d += 5) km.add(G.comenta(L1[0], 0, 0, d, 3, num).split('. ')[0] + '.'); diz([...km, ...['norte', 'este', 'sul', 'oeste'].map(x => `Era mais para **${x}**.`)], 'globo');
      const { problemas: ecra } = await M('/app/ecras/problemas.js'), { problema, falas, FALA, GRAVADAS: N } = await M('/app/nucleo/problemas.js'), { MODELOS } = await M('/conteudo/problemas.js'); diz([FALA.marcada(1), FALA.marcada(2)], 'problemas');
      for (const m of MODELOS) for (let n = m.niv[0]; n <= m.niv[1]; n++) for (let s = 1; s <= N; s++) {
        un = '3/problemas/' + m.id; globalThis.__problema = [m.id, n, s]; const t = ecra(m.tema, 'treino'), P = t.P; app.replaceChildren(t); if (P.id !== m.id) throw new Error('outro problema: ' + P.id); de = 'história'; t.querySelector('.conto .ouve').click(); guarda();
        diz(falas(P), 'balão'); const c = t.querySelector('.prob-c'); c.hidden = false; de = 'pergunta'; if (P.passos.length > 1) P.passos.forEach((x, i) => { c.replaceChildren(h('p.prob-sub', h('b', `${i + 1}.ª pergunta`), i ? P.pergunta.txt : x.q)); V.leElementos([c.firstChild]); }); guarda(); t.destroi();
      }
    }
    return S;
  }, [ano, so, NOME, FIXAS.estrategias, FIXAS.problemas]);
  await fecha(); if (erros.length) console.log(`${ano}.º ano, erros da página:`, erros.slice(0, 5)); return R;
}));
/** Os laboratórios precisam do 3D: cada um abre-se e entrega os desafios que tem. */
const labs = await Promise.all(anos.flatMap(ano => [0, 1].map(async parte => {
  const { p, fecha } = await abre({ ano, gl: true, depressa: true, antes: espia }), R = await p.evaluate(async ([ano, so, parte]) => {
    const M = f => import(f), { todasUnidades } = await M('/conteudo/plano.js'), V = await M('/app/nucleo/voz.js'), { md, h } = await M('/app/nucleo/util.js'), { frases, chave } = await M('/app/nucleo/frases.js'), dorme = ms => new Promise(r => setTimeout(r, ms)), S = [];
    const us = todasUnidades(ano, true).filter(u => u.lab && (!so.length || so.some(x => x === u.disc + '/' + u.id || x === u.disc))).filter((_, i) => i % 2 === parte);
    for (const u of us) {
      const un = `${ano}/${u.disc}/${u.id}`; location.hash = `#/lab/${u.disc}/${u.id}`; let e; for (let i = 0; i < 600 && !(e = document.querySelector('.lab[data-pronto], .lab[data-erro]')); i++) await dorme(50); if (!e?.laboratorio) throw new Error('não abriu o laboratório ' + un); globalThis.__lido = [];
      const caixa = e.querySelector('.desafio'), le = t => { const q = V.marca(h('p', { html: md(t) }), u.disc); caixa.append(q); V.leElementos([q]); q.remove(); }; for (const x of e.laboratorio.desafios) { le(x.texto); le(x.depois || 'Conseguiste!'); for (const o of x.ops || []) for (const b of [h('i', { html: md(o) })]) for (const y of b.querySelectorAll('.est[lang]')) V.fala(y.textContent, y.lang.slice(0, 2)); }
      if (u.lab === 'casa') { const { SALAS } = await M('/app/labs/casa.js'), cod = await (await fetch('/app/labs/casa.js')).text(), vistos = new Set(); for (const s of Object.values(SALAS)) V.fala(s.en, 'en'); e.P3.cena.traverse(o => { const { nome, sala, zona } = o.userData || {}; if (nome && sala && !zona && !vistos.has(nome + sala)) { vistos.add(nome + sala); V.fala(`${nome}. The ${nome} is in the ${SALAS[sala].en}.`, 'en'); } }); for (const [, l] of cod.matchAll(/en: '((?:in|on|under|next to) the [^']+)'/g)) V.fala(`cat. The cat is ${l}.`, 'en'); }
      if (u.lab === 'dados') { const { QUEM, ONDE, PROBLEMA } = await M('/app/labs/pecas-dados.js'); for (const a of QUEM) for (const b of ONDE) V.fala(`Era uma vez ${a.t} que vivia ${b.t}.`, 'pt'); for (const c of PROBLEMA) V.fala(`De repente, ${c.t}.`, 'pt'); }
      for (const [W, tom] of globalThis.__lido) for (const f of frases(W)) S.push([chave(f, tom !== 1), f.map(w => w.lg), false, f.map(w => w.d), un, 'laboratório']); location.hash = '#/explorar'; for (let i = 0; i < 100 && document.querySelector('.lab'); i++) await dorme(30);
    }
    return S;
  }, [ano, so, parte]); await fecha(); return R;
})));
for (const [k, L, seg, W, un, de] of [...partes, ...labs].flat()) { const t = W.join(' '), a = TUDO.get(k), lg = L.every(x => x === L[0]) ? L[0] : L.join(' '); if (!a) TUDO.set(k, { k, lg, ...(seg ? { seg: 1 } : {}), W, d: { [un]: de } }); else { if (a.lg !== lg || a.W.join(' ').replace(/\.$/, '') !== t.replace(/\.$/, '')) throw new Error(`duas frases com a mesma chave: «${t}» e «${a.W.join(' ')}»`); a.d[un] ||= de; } }
const L = [...TUDO.values()]; writeFileSync(saida, JSON.stringify(L)); const conta = q => { const x = L.filter(q); return `${x.length} frases, ${x.reduce((n, f) => n + f.W.join(' ').length, 0)} letras`; };
for (const lg of ['pt', 'en', 'fr']) console.log(lg, conta(x => x.lg === lg)); console.log('com duas línguas', conta(x => / /.test(x.lg)));
/** O que a app lê e ainda não está em media/voz/: essas leituras fá-las a voz do aparelho. */
const J = Object.fromEntries(anos.map(a => { try { return [a, new Set(Object.values(JSON.parse(readFileSync(new URL(`../../media/voz/${a}.json`, import.meta.url), 'utf8'))).flatMap(s => s.split(',').map(x => x.split(' ').filter((_, i) => i !== 1).join(' '))))]; } catch { return [a, new Set()]; } })), falta = L.filter(x => Object.keys(x.d).some(u => !J[u[0]].has(`${x.k} ${x.W.length}`)));
console.log(`por gravar: ${falta.length} frases`); for (const x of falta.slice(0, 12)) console.log(`  ${Object.keys(x.d)[0]}: ${x.W.join(' ').slice(0, 90)}`); console.log(`em ${Math.round((Date.now() - T0) / 1000)} s`);
