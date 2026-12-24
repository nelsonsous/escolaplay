// Um robô resolve o caderno de todas as unidades e um teste modelo por disciplina: abre as ajudas e as resoluções, dá-se pontos e vê se tudo cabe no ecrã.
//   node testes/caderno.mjs [3|7] [largura] [disc/unidade…]
import { abre } from './navegador.mjs';
const A = process.argv.slice(2), anos = A.filter(a => /^[37]$/.test(a)).map(Number), larg = +A.find(a => +a > 100) || 390, alt = larg > 1000 ? 820 : larg === 844 ? 390 : larg > 700 ? 1180 : larg < 340 ? 568 : 844, so = A.filter(a => a.includes('/')); let mal = 0;
await Promise.all((anos.length ? anos : [3, 7]).map(async ano => {
  const { p, erros, fecha } = await abre({ ano, tam: [larg, alt], depressa: true });
  const R = await p.evaluate(async ({ ano, so }) => {
    const { todasUnidades, PLANO } = await import('/conteudo/plano.js'), { abre: carrega, progresso } = await import('/app/nucleo/aprender.js'), { perfil } = await import('/app/nucleo/estado.js'), RS = await import('/app/ecras/resolve.js'), { guardaFolha } = await import('/app/nucleo/folhas.js'), app = document.getElementById('app'), falhas = [], w = innerWidth, espera = ms => new Promise(r => setTimeout(r, ms * 40)), ate = async f => { for (let i = 0; i < 300 && !f(); i++) await espera(10); return !!f(); }; let n = 0, folhas = 0, testes = 0;
    let tela; app.addEventListener('troca', e => { e.stopPropagation(); tela = e.detail; app.replaceChildren(tela); }, true); const poe = t => { tela = t; app.replaceChildren(t); };
    const ve = (F, raiz) => { const rol = raiz.querySelector('.palco-ex') || raiz.querySelector('.rola'); if (rol.scrollWidth > rol.clientWidth + 1) F('anda para o lado');
      for (const e of rol.querySelectorAll('*')) { if (e.closest('.tab-rola') || (e.closest('svg') && e.tagName !== 'svg')) continue; const r = e.getBoundingClientRect(); if (r.width && (r.right > w + 1 || r.left < -1)) { F('sai do ecrã: ' + e.className + ' «' + e.textContent.slice(0, 40) + '»'); break; } }
      if (/NaN|undefined|\*\*|\[object/.test(rol.innerText)) F('texto estranho: ' + /.{0,20}(NaN|undefined|\*\*|\[object).{0,20}/.exec(rol.innerText)[0]);
      for (const e of rol.querySelectorAll('.calc')) if (e.scrollWidth > e.clientWidth + 2) F('cálculo não cabe: ' + e.textContent.slice(0, 40)); };
    const principal = () => tela.querySelector('.rodape .principal'), janela = re => [...document.querySelectorAll('dialog[open]')].find(d => re.test(d.textContent)); // uma medalha nova pode abrir por cima: fecha-se como a criança a fecha
    const medalhas = async () => { for (let d; (d = janela(/^Medalha nova/)); await espera(2)) [...d.querySelectorAll('.btn')].at(-1).click(); };
    for (const u of todasUnidades(ano, true)) { const c = u.disc + '/' + u.id, U = await carrega(ano, c); if (!U.caderno || (so.length && !so.includes(c))) continue; poe(await RS.resolve(u.disc, u.id));
      for (let g = 0; g < U.caderno.length; g++) { const F = t => falhas.push(`${c} folha ${g + 1}: ${t}`), qs = [...tela.querySelectorAll('.cad-p')]; folhas++; await espera(3); if (qs.length !== U.caderno[g].itens.length) { F('faltam perguntas'); break; } ve(F, tela);
        for (const [i, q] of qs.entries()) { n++; if (!q.querySelector('.cad-r').hidden) F('a resolução está à vista antes de responder'); q.querySelector('.es').click(); q.querySelector('.ver').click(); if (q.querySelector('.cad-r').hidden) F('a resolução não abre'); const bs = [...q.querySelectorAll('.cad-nt')]; if (bs.length < 2) F('sem critérios'); bs[i % bs.length].click(); if (!q.dataset.estado) F('não guarda os pontos'); }
        await espera(2); ve(t => F('com resolução, ' + t), tela); if (principal().disabled) F('não deixa seguir'); principal().click(); }
      if (!await ate(() => /Caderno em dia|Nova estrela/.test(tela.textContent))) falhas.push(c + ': o caderno não acabou'); ve(t => falhas.push(c + ' no fim: ' + t), tela); if (progresso(perfil(), c).res !== 1) falhas.push(c + ': a estrela do caderno não conta'); }
    for (const D of PLANO[ano]) { const com = []; for (const u of [...D.unidades, ...D.revisoes || []]) if ((await carrega(ano, D.id + '/' + u.id)).caderno && (!so.length || so.includes(D.id + '/' + u.id))) com.push(u.id); if (!com.length) continue; testes++;
      for (const v of ['A', 'B']) { const F = t => falhas.push(`teste modelo ${D.id} ${v}: ${t}`), t = (await medalhas(), await RS.modelo(D.id, com.slice(0, 3).join('+'), v)); if (!t) { F('não abre'); continue; } poe(t); ve(F, tela); [...tela.querySelectorAll('.btn')].find(b => /Começar/.test(b.textContent)).click(); let k = 0;
        for (; k < 14 && !/Entregar/.test(principal().textContent); k++) { ve(F, tela); if (tela.querySelector('.ver, .aj')) F('dá ajudas durante o teste'); principal().click(); await espera(1); } ve(F, tela); principal().click(); await ate(() => janela(/^Entregar/)); janela(/^Entregar/).querySelector('.btn:not(.claro)').click(); if (!await ate(() => tela.querySelector('.cad-r:not([hidden])'))) { F('não passa à correção'); continue; }
        for (k = 0; k < 14; k++) { if (!principal().disabled) F('deixa seguir sem pontos'); for (const q of tela.querySelectorAll('.cad-p')) q.querySelector('.cad-nt').click(); ve(F, tela); const ult = /resultado/.test(principal().textContent); principal().click(); await espera(1); if (ult) break; }
        await ate(() => !perfil().modelo); await espera(3); await medalhas(); ve(F, tela); const x = perfil().testes?.at(-1); if (!x?.m || x.n !== 100) F('com tudo certo deu ' + x?.n); if (!/100/.test(tela.textContent) || perfil().modelo) F('não mostra o resultado'); } }
    return { n, folhas, testes, falhas };
  }, { ano, so });
  console.log(`${ano}.º ano, ${larg} de largura: ${R.n} perguntas em ${R.folhas} folhas, ${R.testes} testes modelo em duas versões, ${R.falhas.length} falhas`); console.log(R.falhas.slice(0, 40).map(x => '  ' + x).join('\n')); if (erros.length) console.log([...new Set(erros)].slice(0, 10).join('\n')); mal += R.falhas.length + erros.length; await fecha();
}));
process.exit(mal ? 1 : 0);
