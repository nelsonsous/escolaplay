// O teclado do iPhone e do iPad tapa a página. Este robô toca em cada campo de texto da app com um teclado a fingir e vê se o campo e o botão ficam à vista, e se no fim tudo volta ao sítio.
// (Os exercícios de escrever são vistos um a um em exercicios.mjs.)
//   node testes/teclado.mjs [3|7] [--fotos pasta]
import { abre, perfil } from './navegador.mjs'; import { mkdirSync } from 'node:fs'; import { join } from 'node:path';
const A = process.argv.slice(2), i = A.indexOf('--fotos'), pasta = i < 0 ? null : A.splice(i, 2)[1], anos = A.filter(a => /^[37]$/.test(a)).map(Number), falhas = []; let vistos = 0; if (pasta) mkdirSync(pasta, { recursive: true });
const ECRAS = ano => [
  ['cartões', `cartoes/${ano === 3 ? 'ing/home' : 'fr/famille'}`, ['Escrever']],
  ['caderno', `u/${ano === 3 ? 'em/digestao' : 'hist/atenas'}/resolve`, ['Responder aqui', 'Escrever com o teclado']],
  ['juntar frases', 'escrita/junta', []], ['plano do texto', 'escrita/novo', []], ['texto', 'escrita/novo?2', ['Começar a escrever']],
  ['dúvidas', 'duvidas', []], ['dúvida na lição', `u/${ano === 3 ? 'mat/fracoes' : 'mat/equacoes'}/licao`, ['Tenho uma dúvida']],
  ['prémio', 'premios', ['Combinar um prémio']], ['mudar o nome', 'perfil', ['Mudar o nome']], ['nome novo', 'novo', ['Começar']],
];
for (const ano of anos.length ? anos : [3, 7]) await Promise.all([[390, 844], [375, 667], [320, 568], [844, 390], [820, 1180], [1180, 820]].map(async tam => {
  const { p, erros, fecha, teclado } = await abre({ ano, tam, teclado: true, dados: perfil(ano, { xp: 300, def: { som: false, voz: false, calma: true, letra: ano === 3 ? 1 : 0 } }) }), pausa = ms => p.waitForTimeout(ms);
  for (const [nome, rota, toques] of ECRAS(ano)) try {
    await p.evaluate(r => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); location.hash = '#/' + r; }, rota); await pausa(600); for (const t of toques) { await p.getByRole('button', { name: t }).first().click({ timeout: 30000 }); await pausa(450); }
    const n = await p.evaluate(() => { window.__c = [...document.querySelectorAll('dialog[open] input, dialog[open] textarea, #app input, #app textarea')].filter(e => !/checkbox|range|file/.test(e.type) && e.offsetParent && (!document.querySelector('dialog[open]') || e.closest('dialog'))).slice(0, 4); return window.__c.length; }); if (!n) { falhas.push(`${ano} ${tam[0]} ${nome}: não tem campo de texto`); continue; }
    for (let k = 0; k < n; k++) {
      await p.evaluate(k => window.__c[k].focus({ preventScroll: true }), k); await pausa(330); vistos++;
      const mede = () => p.evaluate(({ k, tc }) => { const e = window.__c[k], lim = innerHeight - tc, r = e.getBoundingClientRect(), s = e.closest('.palco-ex,.rola,.corpo,.fc-l') || e.closest('.tela'), q = s.getBoundingClientRect(), b = [...(e.closest('dialog') || document.querySelector('#app .rodape') || document.createElement('i')).querySelectorAll('.btn')].filter(x => x.offsetParent && x.closest('.rodape')).at(-1)?.getBoundingClientRect(), v = []; if (q.bottom > lim + 1) v.push(`a página continua atrás do teclado (${Math.round(q.bottom - lim)})`); if (r.top < q.top - 1 || Math.min(r.bottom, r.top + 90) > q.bottom - (s.matches('.fc-l') ? 6 : -1)) v.push('o campo não se vê'); if (b && b.bottom > lim + 1) v.push('o botão não se vê'); if (parseFloat(getComputedStyle(e).fontSize) < 16) v.push('letra com menos de 16 px: o Safari aumenta a página'); if (q.height < 90) v.push(`só sobram ${Math.round(q.height)} px`); return v; }, { k, tc: teclado }); let m = await mede(); for (let v = 0; v < 10 && m.length; v++) { await pausa(120); m = await mede(); } // com a máquina cheia, a página demora a ajustar-se
      falhas.push(...m.map(t => `${ano} ${tam[0]} ${nome} [${k}]: ${t}`));
      if (pasta && !k) { await p.evaluate(tc => { const d = document.createElement('div'); d.id = 'tec'; d.style.cssText = `position:fixed;left:0;right:0;bottom:0;height:${tc}px;background:#CDD1D8;z-index:9999;display:grid;place-items:center;font:600 20px system-ui;color:#667`; d.textContent = 'teclado'; (document.querySelector('dialog[open]') || document.body).append(d); }, teclado); await p.screenshot({ path: join(pasta, `${ano}-${tam[0]}-${nome.replace(/\W+/g, '_')}.jpg`), type: 'jpeg', quality: 80 }); await p.evaluate(() => document.querySelector('#tec').remove()); }
    }
    await p.evaluate(() => document.activeElement.blur()); await pausa(200); if (await p.evaluate(() => document.documentElement.classList.contains('teclado') || document.querySelector('#app').offsetHeight !== innerHeight)) falhas.push(`${ano} ${tam[0]} ${nome}: não voltou ao tamanho inteiro`);
  } catch (e) { falhas.push(`${ano} ${tam[0]} ${nome}: ${e.message.split('\n')[0]}`); }
  falhas.push(...erros); await fecha();
}));
console.log(`${vistos} campos de texto com o teclado aberto, ${falhas.length} falhas`); if (falhas.length) console.log('  ' + falhas.join('\n  ')); process.exit(falhas.length ? 1 : 0);
