// Um robô passa por todas as lições, cartão a cartão, e vê se tudo cabe no ecrã e se as perguntas de verificação funcionam.
//   node testes/licoes.mjs [3|7] [largura] [--lista]   (--lista: diz em que cartões é preciso deslizar)
import { abre } from './navegador.mjs';
const anos = process.argv.slice(2).filter(a => /^[37]$/.test(a)).map(Number), larg = +process.argv.slice(2).find(a => +a > 100) || 390, alt = larg > 1000 ? 820 : larg === 844 ? 390 : larg > 700 ? 1180 : larg < 340 ? 568 : 844; let mal = 0;
await Promise.all((anos.length ? anos : [3, 7]).map(async ano => {
  const { p, erros, fecha } = await abre({ ano, tam: [larg, alt], depressa: true });
  const R = await p.evaluate(async ({ ano }) => {
    const { licao } = await import('/app/ui/licao.js'), { todasUnidades } = await import('/conteudo/plano.js'), { abre: carrega } = await import('/app/nucleo/aprender.js'), { perfil } = await import('/app/nucleo/estado.js'), app = document.getElementById('app'), falhas = [], w = innerWidth, desliza = []; let n = 0, alto = 0;
    for (const u of todasUnidades(ano, true)) {
      const c = u.disc + '/' + u.id, U = await carrega(ano, c); let fim = false; const tela = licao({ p: perfil(), U, sair() {}, fim: () => { fim = true; }, lab: u.lab ? () => {} : null }); app.replaceChildren(tela);
      for (let k = 0; k < U.licao.length; k++) { n++; const F = t => falhas.push(`${c} cartão ${k + 1} (${U.licao[k].t}): ${t}`), x = U.licao[k];
        for (let g = 0; g < 12 && /Passo seguinte/.test(tela.querySelector('.rodape .principal').textContent); g++) tela.querySelector('.rodape .principal').click();
        if (x.t === 'verifica') { const bs = [...tela.querySelectorAll('.op')], certo = x.ops[x.certa]; if (!tela.querySelector('.rodape .principal').disabled) F('deixa continuar sem responder'); const liso = s => s.replace(/\u00a0/g, ' '), t = b => liso(b.querySelector('.tx').textContent), pl = document.createElement('i'); const { md } = await import('/app/nucleo/util.js'); pl.innerHTML = md(certo); const e = bs.find(b => t(b) !== liso(pl.textContent)), ok = bs.find(b => t(b) === liso(pl.textContent)); e?.click(); if (e && !e.classList.contains('mal')) F('não marca a errada'); if (!ok) { F('não encontro a certa'); break; } ok.click(); if (!ok.classList.contains('ok')) F('não aceita a certa'); }
        const rol = tela.querySelector('.palco-ex'); if (rol.scrollWidth > rol.clientWidth + 1) F('anda para o lado'); alto = Math.max(alto, rol.scrollHeight / rol.clientHeight); if (rol.scrollHeight > rol.clientHeight + 4) desliza.push(`${c} ${k + 1} (${(rol.scrollHeight / rol.clientHeight).toFixed(2)})`); if (rol.scrollHeight / Math.max(rol.clientHeight, 600) > 2.6) F('muito comprido: ' + (rol.scrollHeight / rol.clientHeight).toFixed(1) + ' ecrãs');
        const cru = /(^|\n)> \S.{0,30}|\*\*.{0,20}|undefined|NaN|\[object/.exec(rol.innerText); if (cru) F('texto por traduzir: «' + cru[0].trim() + '»');
        for (const e of tela.querySelectorAll('.palco-ex *, .rodape *')) { if (e.closest('.tab-rola') || (e.closest('svg') && e.tagName !== 'svg')) continue; const r = e.getBoundingClientRect(); if (r.width && (r.right > w + 1 || r.left < -1)) { F('sai do ecrã: ' + e.className + ' «' + e.textContent.slice(0, 40) + '»'); break; } }
        const b = tela.querySelector('.rodape .principal'); if (b.disabled) { F('botão preso'); break; } b.click();
      } if (!fim) falhas.push(c + ': a lição não acabou');
    } return { n, falhas, alto, desliza };
  }, { ano });
  console.log(`${ano}.º ano, ${larg} de largura: ${R.n} cartões, ${R.falhas.length} falhas, o mais comprido tem ${R.alto.toFixed(1)} ecrãs; em ${R.desliza.length} é preciso deslizar`); if (process.argv.includes('--lista')) console.log('  ' + R.desliza.join('\n  ')); console.log(R.falhas.slice(0, 40).map(x => '  ' + x).join('\n')); if (erros.length) console.log([...new Set(erros)].slice(0, 10).join('\n')); mal += R.falhas.length + erros.length; await fecha();
}));
process.exit(mal ? 1 : 0);
