// Joga todos os jogos em todos os níveis até à vitória e vê se tudo cabe no ecrã e se se lê.
//   node testes/jogos.mjs [3|7] [larguraxaltura] [--fotos pasta] [--so jogo] [--vezes n]
import { abre, perfil } from './navegador.mjs'; import { mkdirSync } from 'node:fs'; import { join } from 'node:path';
const A = process.argv.slice(2), op = k => { const i = A.indexOf('--' + k); return i < 0 ? null : A[i + 1]; }, ano = +(A.find(a => /^[37]$/.test(a)) || 3), tam = (A.find(a => /^\d+x\d+$/.test(a)) || '390x844').split('x').map(Number), pasta = op('fotos'), so = op('so'), vezes = +op('vezes') || 1;
if (pasta) mkdirSync(pasta, { recursive: true }); const falhas = [];
const GL = !so || so === 'globo'; // o globo precisa de 3D por software
const S = await abre({ ano, tam, gl: GL, voz: true, escala: +op('escala') || 1, dados: perfil(ano, { regras: { sudoku: 1, cofre: 1, alvo: 1, olho: 1, palavra: 1, memoria: 1, globo: 1 } }) }), p = S.p, diz = (ok, t) => { if (!ok) falhas.push(t); };
const vai = r => p.evaluate(x => { location.hash = '#/' + x; }, r), foto = async n => { if (pasta) await p.screenshot({ path: join(pasta, `${ano}-${n}-${tam[0]}.jpg`), type: 'jpeg', quality: 84 }); };
/** Texto cortado, botões fora do ecrã, coisas que saem para o lado ou alvos pequenos. */
const inspeciona = onde => p.evaluate(async onde => {
  await new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f))); // a letra das cartas acerta-se ao desenhar: num computador muito ocupado, isso ainda podia faltar
  const f = [], v = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden', t = document.querySelector('#app .tela.jogo'); if (!t) return [onde + ': sem jogo'];
  for (const r of [document.documentElement, t.querySelector('.rola')]) if (r.scrollWidth > r.clientWidth + 1) f.push('sai para o lado: ' + (r.className || 'página'));
  for (const e of t.querySelectorAll('button, .nota-j, .tx, .frente, .pista-g, h2')) if (v(e)) {
    if (e.scrollWidth > e.clientWidth + 2 && e.textContent.trim() && getComputedStyle(e).overflow !== 'visible' || e.matches('.frente, .btn, .chip') && (e.scrollHeight > e.clientHeight + 3 || e.scrollWidth > e.clientWidth + 2)) f.push('texto cortado: ' + e.textContent.trim().slice(0, 40));
    const r = e.getBoundingClientRect(); if (r.left < -1 || r.right > innerWidth + 1) f.push('fora do ecrã: ' + (e.textContent.trim() || e.getAttribute('aria-label') || e.className).slice(0, 40));
    if (e.matches('button') && !e.matches('.risca *, .casa, .slot') && Math.min(r.width, r.height) < 40) f.push(`alvo pequeno (${Math.round(r.width)}×${Math.round(r.height)}): ` + (e.textContent.trim() || e.className).slice(0, 30));
    if (e.matches('button') && !e.textContent.trim() && !e.getAttribute('aria-label')) f.push('botão sem nome: ' + e.className);
  }
  return [...new Set(f)].map(x => onde + ': ' + x);
}, onde);
await vai('jogos'); await p.waitForTimeout(500); await foto('jogos'); const lista = await p.evaluate(async () => (await import('/app/ecras/jogos.js')).JOGOS.map(j => j.id));
for (const id of lista) if (!so || so === id) for (let niv = 0; niv < 3; niv++) for (let k = 0; k < vezes; k++) {
  const onde = `${id}/${niv}`; try {
    await vai('jogos'); await p.waitForTimeout(60); await vai(`jogos/${id}/${niv}`); await p.waitForSelector('.tela.jogo', { timeout: 30000 }); if (id === 'globo') { await p.evaluate(() => document.querySelector('.tela.jogo').jogo.pronto); await p.waitForTimeout(700); } await p.waitForTimeout(k ? 80 : 420); if (!k) { falhas.push(...await inspeciona(onde)); await foto(`${id}-${niv}`); }
    await p.evaluate(() => { document.querySelector('.tela.jogo').jogo.resolve(); }); await p.waitForSelector('dialog.folha .btn', { timeout: 30000 }); if (!k) { await p.waitForTimeout(500); await foto(`${id}-${niv}-fim`); } const t = await p.locator('dialog.folha').innerText(); diz(!/undefined|NaN|\[object/.test(t), onde + ': texto estranho no fim: ' + t.slice(0, 80)); await p.evaluate(() => document.querySelectorAll('dialog').forEach(d => d.close()));
  } catch (e) { falhas.push(onde + ': ' + e.message.split('\n')[0]); await foto(`falha-${id}-${niv}`); await p.evaluate(() => document.querySelectorAll('dialog').forEach(d => d.close())); }
}
const D = await p.evaluate(async () => { const m = await import('/app/nucleo/estado.js'); m.guarda(true); return JSON.parse(localStorage.escolaplay_3).perfis[0]; }); if (!so) { diz(Object.keys(D.jogos || {}).length === lista.length, 'vitórias não guardadas'); for (const [k, v] of Object.entries(D.jogos || {})) diz(v.every(x => x >= vezes), k + ': níveis ganhos ' + v); }
await S.fecha(); falhas.push(...new Set(S.erros)); console.log(`${ano}.º ano, ${tam.join('×')}: ${lista.length} jogos, ${falhas.length} falhas, ${D.xp} pontos`); console.log(falhas.join('\n')); process.exit(falhas.length ? 1 : 0);
