// Percurso completo de uma criança na app, com fotografia de cada ecrã: primeira vez, lição, treino, prova, vídeo, revisão, missão, contas, erros, teste, leitura, escrita, progresso, pais, caderno, teste modelo, cartões, álbum, treino infinito, revisões, problemas, mosaico do treino, fala e perfis.
//   node testes/percurso.mjs [3|7] [larguraxaltura] [--fotos pasta] [--so parte]
import { abre, perfil } from './navegador.mjs'; import { mkdirSync } from 'node:fs'; import { join } from 'node:path';
const A = process.argv.slice(2), op = k => { const i = A.indexOf('--' + k); return i < 0 ? null : A[i + 1]; }, ano = +(A.find(a => /^[37]$/.test(a)) || 3), tam = (A.find(a => /^\d+x\d+$/.test(a)) || '390x844').split('x').map(Number), pasta = op('fotos'), so = op('so');
if (pasta) mkdirSync(pasta, { recursive: true });
const U = ano === 3 ? { d: 'mat', u: 'multiplicar', video: 'mat/multiplicar', texto: 'port/ler-narrativa' } : { d: 'fq', u: 'terra-lua', video: 'fq/terra-lua', texto: 'port/contos' };
const falhas = []; let S, n = 0;
const p = () => S.p, foto = async nome => {
  n++; if (pasta) await p().screenshot({ path: join(pasta, `${ano}-${tam[0]}-${String(n).padStart(2, '0')}-${nome}.jpg`), type: 'jpeg', quality: 80 });
  const largo = await p().evaluate(() => { const w = innerWidth; if (document.documentElement.scrollWidth > w + 1) return 'página'; for (const e of document.querySelectorAll('#app .rola, #app .palco-ex, #app .fb, dialog[open]')) if (e.scrollWidth > e.clientWidth + 1) return e.className; return null; }); if (largo) falhas.push(`${nome}: anda para o lado (${largo})`);
};
const diz = (ok, t) => { if (!ok) falhas.push(t); }, pausa = ms => p().waitForTimeout(ms), ha = s => p().locator(s).first().isVisible().catch(() => false), toca = t => p().getByRole('button', { name: t }).first().click({ timeout: 5000 }), rota = async (r, ms = 450) => { await p().evaluate(x => { location.hash = '#/' + x; }, r); await pausa(ms); }, txt = () => p().evaluate(() => document.getElementById('app').innerText);
const passo = async (nome, f) => { if (so && !nome.includes(so)) return; try { await f(); } catch (e) { falhas.push(nome + ': ' + e.message.split('\n')[0]); if (pasta) await p().screenshot({ path: join(pasta, `falha-${ano}-${tam[0]}-${nome.replace(/\W+/g, '_')}.jpg`), type: 'jpeg' }).catch(() => {}); } };
/** Faz uma série de exercícios até ao ecrã de resultado. erra(i): em que perguntas falha à primeira. */
const serie = async (erra = () => false, max = 40) => p().evaluate(async ({ erros, max }) => {
  const { responde, clica } = await import('/testes/resolve.js'), dorme = ms => new Promise(r => setTimeout(r, ms)); let i = 0, feitos = 0;
  for (; i < max; i++) { const t = document.querySelector('#app .tela.leitor'); if (!t) break; const antes = t.ex, r = responde(t, !erros.includes(i)); feitos++; await dorme(r === 'quase' ? 950 : 60); const b = t.querySelector('.fb .btn'); if (b) clica(b); for (let k = 0; k < 40 && t.isConnected && t.ex === antes && !t.querySelector('.rodape .principal'); k++) await dorme(40); await dorme(60); }
  return feitos;
}, { erros: Array.from({ length: max }, (_, i) => i).filter(erra), max });

S = await abre({ ano: 0, tam, voz: true });
await passo('primeira vez', async () => {
  await pausa(600); await foto('boas-vindas'); await toca('Começar'); await pausa(500); await p().locator('input').fill('Teste'); await foto('nome'); await toca('Continuar'); await pausa(500); await foto('ano'); await p().locator('.anos button').nth(ano === 3 ? 0 : 1).click(); await pausa(500); await p().locator('.avs button').nth(4).click(); await pausa(200); await foto('personagem'); await toca('Entrar'); await pausa(900);
  diz(await ha('.mapa'), 'não chegou ao mapa'); await foto('mapa'); await p().reload(); await p().waitForSelector('.mapa', { timeout: 8000 }); const D = await p().evaluate(() => JSON.parse(localStorage.escolaplay_3)); diz(D.perfis.length === 1 && D.perfis[0].ano === ano, 'perfil não guardado');
});
await S.fecha(); const erros1 = S.erros;

const dia = k => { const x = new Date(); x.setDate(x.getDate() - k); return x.toLocaleDateString('sv'); };
S = await abre({ ano, tam, voz: true, dados: perfil(ano, { xp: 640, seq: { dias: 3, ultimo: dia(1), max: 6 }, dias: { [dia(1)]: { c: 22, e: 5, min: 14, m: 1, s: {} }, [dia(2)]: { c: 18, e: 2, min: 12, m: 1, s: {} } }, def: { som: false, voz: true, calma: false, letra: ano === 3 ? 1 : 0 } }) });
await passo('unidade', async () => { await rota('mapa', 900); await foto('mapa-em-uso'); await rota('d/' + U.d); await foto('disciplina'); await rota(`u/${U.d}/${U.u}`); await foto('unidade'); });
await passo('licao', async () => {
  await rota(`u/${U.d}/${U.u}/licao`); await foto('licao'); for (let k = 0; k < 60 && await ha('.tela.leitor'); k++) await p().evaluate(async () => { const b = document.querySelector('.rodape .btn'); if (b.disabled) for (const o of document.querySelectorAll('.op:not(:disabled)')) { o.click(); if (!document.querySelector('.rodape .btn').disabled) break; } document.querySelector('.rodape .btn').click(); await new Promise(r => setTimeout(r, 60)); });
  await pausa(700); diz(/Lição concluída/.test(await txt()), 'a lição não acabou no ecrã certo'); await foto('licao-fim');
});
await passo('treino', async () => {
  await rota(`u/${U.d}/${U.u}/treino`); await foto('treino'); const t = await p().evaluate(async () => { const { responde } = await import('/testes/resolve.js'); return responde(document.querySelector('.tela.leitor'), false); }); await pausa(400); await foto('treino-errado'); diz(t === 'quase' || t === 'mal', 'erro sem retorno'); await p().locator('.fb .btn').click(); await pausa(950);
  const f = await serie(i => i % 4 === 1); await pausa(900); diz(f >= 8, 'treino com poucas perguntas: ' + f); diz(await ha('.placar'), 'sem resultado do treino'); await foto('treino-resultado');
});
await passo('prova', async () => { await rota(`u/${U.d}/${U.u}/prova`); await foto('prova'); const f = await serie(i => i === 2); await pausa(900); diz(f === 10, 'a prova teve ' + f + ' perguntas'); diz(/Passaste na prova/.test(await txt()), 'com 9 certas não passou'); await foto('prova-resultado'); const e = await p().evaluate(async c => { const { progresso } = await import('/app/nucleo/aprender.js'), { perfil } = await import('/app/nucleo/estado.js'); return progresso(perfil(), c); }, U.d + '/' + U.u); diz(e.prova === 90, 'nota guardada: ' + e.prova); });
await passo('prova reprovada', async () => { await rota(`u/${U.d}/${U.u}/prova/7`); await serie(i => i % 2 === 0); await pausa(700); diz(/Quase lá|Ainda não foi/.test(await txt()), 'com metade certas não diz para rever'); await foto('prova-rever'); });
await passo('contas', async () => { await rota('contas'); await foto('contas'); await rota('contas/misto'); await foto('contas-jogo'); const f = await serie(i => i === 1); await pausa(700); diz(f >= 10, 'contas: ' + f); await foto('contas-fim'); });
await passo('erros', async () => { await rota('treino'); await foto('treino-livre'); await rota('erros'); await foto('erros'); await rota('erros/rever'); if (await ha('.tela.leitor')) { await serie(); await pausa(700); await foto('erros-fim'); } else falhas.push('o caderno de erros não abriu depois de haver erros'); });
await passo('revisao', async () => {
  await p().evaluate(async () => { const { perfil, guarda } = await import('/app/nucleo/estado.js'), q = perfil(); for (const u of Object.values(q.ex)) for (const x of Object.values(u)) x[1] = '2026-01-01'; guarda(true); }); const d = await p().evaluate(async () => { const { devidos } = await import('/app/nucleo/aprender.js'), { perfil } = await import('/app/nucleo/estado.js'); return devidos(perfil()).length; });
  diz(d > 0, 'não há nada para rever depois de passar o tempo'); await rota('revisao'); if (await ha('.tela.leitor')) { await serie(); await pausa(700); await foto('revisao-fim'); } else falhas.push('a revisão não abriu');
});
await passo('teste', async () => { await rota('teste/' + U.d); await foto('teste'); await toca('Começar o teste'); await pausa(500); const f = await serie(i => i % 5 === 0); await pausa(700); diz(f === 12, 'teste com ' + f + ' perguntas'); await foto('teste-fim'); });
await passo('mosaico', async () => {
  await rota('treino'); const k = await p().locator('.tr-p').count(); diz(k === (ano === 3 ? 13 : 12), `o mosaico do treino tem ${k} peças`);
  for (let i = 0; i < k; i++) { await rota('mapa', 60); await rota('treino', 380); const q = p().locator('.tr-p').nth(i), nome = await q.locator('b').innerText(); await q.click(); await pausa(420); if (await p().locator('.tr-p').first().isVisible().catch(() => false) && !await p().locator('.toast').first().isVisible().catch(() => false)) falhas.push(`a peça «${nome}» do treino não faz nada`); }
  await rota('escritas'); await foto('escritas');
});
await passo('fala', async () => {
  await rota('fala'); await foto('fala'); const c = ano === 3 ? 'ing/family' : 'fr/famille'; await rota('fala/' + c, 600); await foto('fala-frase');
  for (let i = 0; i < 9 && !await ha('.fl-fim, .placar'); i++) { for (let j = 0; j < 2; j++) { await p().locator('.fl-mic').click(); await pausa(220); } await p().locator('.fl-seg').last().click(); await pausa(320); }
  diz(/Bem dito/.test(await txt()), 'a fala não chegou ao fim'); await foto('fala-fim'); const n = await p().evaluate(async k => { const { perfil } = await import('/app/nucleo/estado.js'), { ditas } = await import('/app/nucleo/fala.js'); return ditas(perfil(), k); }, c); diz(n === 8, `ficaram ${n} frases ditas em vez de 8`);
});
await passo('missao', async () => {
  await rota('missao', 900); let k = 0; for (; k < 8; k++) {
    if (await ha('.tela.cinema')) { await p().evaluate(async () => { const v = document.querySelector('video'); v.dispatchEvent(new Event('ended')); }); await pausa(500); } else if (await ha('.tela.leitor')) { if (await ha('article.cl')) { for (let j = 0; j < 60 && await ha('article.cl'); j++) await p().evaluate(async () => { const b = document.querySelector('.rodape .btn'); if (b.disabled) for (const o of document.querySelectorAll('.op:not(:disabled)')) { o.click(); if (!document.querySelector('.rodape .btn').disabled) break; } document.querySelector('.rodape .btn').click(); await new Promise(r => setTimeout(r, 50)); }); } else await serie(); await pausa(600); } else if (await ha('.tela.lab')) { await p().evaluate(() => { location.hash = '#/mapa'; }); break; }
    const s = p().getByRole('button', { name: /Passo seguinte/ }).first(); if (await s.isVisible().catch(() => false)) { if (!k) await foto('missao-passo'); await s.click(); await pausa(900); } else break;
  } const m = await p().evaluate(async () => { const { perfil } = await import('/app/nucleo/estado.js'), q = perfil().missao; return q ? [q.feito, q.passos.map(x => x.t).join(' ')] : null; }); diz(m && m[0] > 0, 'a missão não avançou: ' + JSON.stringify(m)); await foto('missao-fim');
});
await passo('video', async () => { await rota('video/' + U.video, 900); await foto('video'); diz(await ha('video'), 'sem vídeo'); });
await passo('leitura', async () => { await rota('ler', 700); await foto('leitura'); await p().locator('.rola .cart').first().click(); await pausa(500); await foto('leitura-texto'); const b = p().getByRole('button', { name: 'Ler por partes' }); await b.click(); await pausa(500); await foto('leitura-partes'); });
await passo('escrita', async () => { await rota('escrita'); await foto('escrita'); await rota('escrita/novo'); await foto('escrita-novo'); });
await passo('explorar', async () => { await rota('explorar', 700); await foto('explorar'); });
await passo('progresso', async () => { await rota('progresso', 1300); await foto('progresso'); await p().locator('.medalhas button').first().click(); await pausa(600); await foto('medalha'); await p().keyboard.press('Escape'); await pausa(300); await rota('pais'); await foto('pais'); await p().evaluate(() => document.querySelector('#app .rola').scrollTo(0, 700)); await pausa(200); await foto('pais-2'); });
await passo('agenda', async () => {
  await rota('agenda'); await foto('agenda'); await p().evaluate(async ({ d, u }) => { const { perfil, guarda } = await import('/app/nucleo/estado.js'), { maisDias, hoje } = await import('/app/nucleo/util.js'), q = perfil(); q.agenda = [{ id: 't1', m: 1, d, dia: maisDias(hoje(), 6), u: [u] }, { id: 't0', m: 1, d, dia: maisDias(hoje(), -2), u: [u] }]; guarda(true); }, U);
  await rota('agenda?2'); diz(await p().locator('.folhinha').count() >= 2, 'os testes marcados não aparecem'); await foto('agenda-cheia'); await rota('agenda/t1'); await foto('teste-marcado'); await rota('agenda/novo'); await foto('marcar-teste'); await rota('pais?2'); diz(/Resultados/.test(await txt()), 'a página dos pais não mostra os testes'); await rota('mapa', 700); await foto('mapa-com-teste');
});
await passo('resumo', async () => { await rota(`resumo/${U.d}/${U.u}`); await foto('resumo'); await toca('Tapar palavras'); await pausa(300); diz(await p().locator('.tapado').count() > 0, 'o resumo não tapa palavras'); await foto('resumo-tapado'); });
await passo('premios', async () => {
  await rota('premios'); await foto('premios'); await toca('Combinar um prémio'); await pausa(500); await toca('Fazer um bolo juntos'); await foto('premio-novo'); await toca('Está combinado'); await pausa(500); diz(/Fazer um bolo juntos/.test(await txt()), 'o prémio não ficou combinado');
  await p().evaluate(async () => { const { perfil, guarda } = await import('/app/nucleo/estado.js'), { vePremios } = await import('/app/nucleo/premios.js'), q = perfil(); q.premios[0].de -= 99; vePremios(q); guarda(true); }); await p().waitForSelector('dialog.folha', { timeout: 6000 }); await pausa(400); await foto('premio-ganho'); await toca('Boa!'); await rota('premios?2'); await toca('Já recebi'); await pausa(500); diz(/Já recebidos/.test(await txt()), 'o prémio recebido não passou para a lista'); await foto('premio-recebido');
});
await passo('jogos', async () => { await rota('jogos', 600); await foto('jogos'); diz(await p().locator('.grelha .capa').count() >= 7, 'faltam jogos'); await rota('jogos/sudoku', 1100); diz(await ha('dialog.folha'), 'as regras não aparecem da primeira vez'); await toca('Vamos a isso'); await pausa(300); await p().evaluate(() => document.querySelector('.tela').jogo.resolve()); await p().waitForSelector('dialog.folha .btn', { timeout: 6000 }); await pausa(400); await foto('jogo-ganho'); await toca('Escolher outro jogo'); });
await passo('caderno', async () => {
  await rota(`u/${U.d}/${U.u}/resolve`, 700); diz(await ha('.tela'), 'o caderno não abriu'); diz(/caderno|Resolve|folha/i.test(await txt()), 'o caderno não diz o que fazer'); await foto('caderno'); await rota('rever'); await foto('rever');
  await rota(`modelo/${U.d}/${U.u}/A`, 700); diz(/100/.test(await txt()), 'o teste modelo não mostra a cotação'); await foto('teste-modelo');
});
await passo('papel', async () => { await rota(`papel/${U.d}/${U.u}`); await p().waitForFunction(() => { const b = [...document.querySelectorAll('.rodape .btn')].at(-1); return /Imprimir/.test(b?.textContent) && !b.disabled; }, null, { timeout: 40000 }).catch(() => diz(false, 'as folhas não ficaram prontas')); diz(await p().locator('.a4-v img').count() > 3, 'faltam folhas em papel'); await foto('papel'); if (ano === 3) { await rota('papel/problemas'); await p().waitForSelector('.a4-v img', { timeout: 20000 }).catch(() => diz(false, 'a folha de problemas não saiu')); await toca('Outros problemas'); await pausa(300); await foto('papel-problemas'); } });
await passo('cartoes', async () => { await rota('cartoes'); await foto('cartoes'); await rota(`cartoes/${U.d}/${U.u}`); diz(await ha('.fc'), 'os cartões não abriram'); await foto('cartao'); await toca('Ver a palavra'); await pausa(800); diz(await ha('.fc-v'), 'o cartão não virou'); await foto('cartao-verso'); });
await passo('album', async () => { await rota('album/' + U.d); diz(await p().locator('.cromo').count() >= 5, 'o álbum está vazio'); await foto('album'); });
await passo('infinito', async () => { await rota('infinito/' + U.d); await foto('infinito-escolha'); await rota(`infinito/${U.d}/${U.u}`, 700); diz(await ha('.tela.leitor'), 'o treino infinito não abriu'); await foto('infinito'); const f = await serie(i => i === 1, 4); diz(f === 4, 'treino infinito parou às ' + f); });
await passo('revisoes', async () => { const r = ano === 3 ? 'mat/rev-numeros' : 'mat/rev-inteiros'; await rota('u/' + r, 700); diz(/1\.º período/.test(await txt()), 'a revisão não diz que é do 1.º período'); await foto('revisao-1p'); await rota(`u/${r}/licao`); diz(await ha('.tela.leitor'), 'a teoria da revisão não abriu'); await foto('revisao-1p-licao'); });
if (ano === 3) await passo('problemas', async () => { await rota('problemas'); await foto('problemas'); await rota('problemas/juntar/treino', 900); diz(await ha('.tela.prob'), 'os problemas não abriram'); await foto('problema'); });
await passo('perfil', async () => { await rota('perfil'); await foto('perfil'); await rota('novo'); await pausa(300); await toca('Começar'); await pausa(400); await p().locator('input').fill('Outra pessoa'); await toca('Continuar'); await pausa(400); await p().locator('.anos button').nth(ano === 3 ? 1 : 0).click(); await pausa(400); await toca('Entrar'); await pausa(900); const D = await p().evaluate(() => JSON.parse(localStorage.escolaplay_3)); diz(D.perfis.length === 2 && D.perfis.find(x => x.id === D.ativo).ano !== ano, 'o segundo perfil não ficou ativo'); await foto('mapa-outro-ano'); });
await S.fecha(); const erros = [...new Set([...erros1, ...S.erros])].filter(e => !/404 media\/videos/.test(e)); console.log(`${ano}.º ano, ${tam.join('×')}: ${n} ecrãs, ${falhas.length} falhas, ${erros.length} erros`); for (const f of [...falhas, ...erros]) console.log('  ' + f); process.exit(falhas.length + erros.length ? 1 : 0);
