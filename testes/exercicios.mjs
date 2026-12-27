// Um robô responde a todos os exercícios no ecrã: primeiro mal, depois bem. Vê se a app corrige como deve e se tudo cabe no ecrã.
//   node testes/exercicios.mjs [3|7] [largura] [disc/unidade…] [--lista]   (sem nada: os dois anos, a 390; «mat/» é a disciplina toda)
//   --infinito [--vezes n]: em vez dos exercícios da unidade, os do treino infinito, n de cada tipo de pergunta (1 se não se disser)
import { abre } from './navegador.mjs';
const arg = process.argv.slice(2), anos = arg.filter(a => /^[37]$/.test(a)).map(Number), so = arg.filter(a => a.includes('/')), [larg, alt] = (l => [l, l > 1000 ? 820 : l === 844 ? 390 : l > 700 ? 1180 : l < 340 ? 568 : l < 380 ? 667 : 844])(+arg.find(a => +a > 100) || 390), inf = arg.includes('--infinito') ? +(arg[arg.indexOf('--vezes') + 1] || 0) * arg.includes('--vezes') || 1 : 0; let mal = 0;
await Promise.all((anos.length ? anos : [3, 7]).map(async ano => {
  const { p, erros, fecha, teclado } = await abre({ ano, tam: [larg, alt], depressa: true, teclado: true }), T0 = Date.now();
  const R = await p.evaluate(async ({ ano, so, inf, teclado }) => {
    const { joga, DIZ } = await import('/app/ui/jogador.js'), { todasUnidades } = await import('/conteudo/plano.js'), { abre: carrega } = await import('/app/nucleo/aprender.js'), { perfil } = await import('/app/nucleo/estado.js'), { corrige } = await import('/app/nucleo/corrigir.js'), { responde, clica, partidas } = await import('/testes/resolve.js'), { tiposDe, proprios } = await import('/app/nucleo/infinito.js'), { dado } = await import('/app/nucleo/dado.js');
    const app = document.getElementById('app'), pausa = ms => new Promise(r => setTimeout(r, ms * 40)), todos = s => [...app.querySelectorAll(s)], falhas = [], conta = {}, desliza = [], tapa = [], longe = []; let n = 0;
    const cabe = (id, onde) => {
      const w = innerWidth, sai = todos('.palco-ex *').find(e => { if (e.closest('.tab-rola, svg') && !e.matches('svg')) return false; const r = e.getBoundingClientRect(); return r.width && (r.right > w + 1 || r.left < -1); });
      if (sai) falhas.push([id, onde + ': sai do ecrã: ' + sai.className + ' «' + sai.textContent.slice(0, 40) + '»']);
      for (const b of todos('.op, .ficha')) { const t = b.querySelector('.tx')?.getBoundingClientRect(), r = b.getBoundingClientRect(); if (t && (t.right > r.right + 1 || t.left < r.left - 1 || t.bottom > r.bottom + 2)) falhas.push([id, onde + ': texto cortado em ' + b.className + ' «' + b.textContent.slice(0, 40) + '»']); }
      if (onde === 'pergunta') { const P = partidas(app.querySelector('.palco-ex')); if (P.length) falhas.push([id, onde + ': palavra partida ao meio «' + P.join(', ') + '»']); }
      if (onde === 'pergunta') for (const b of todos('.op, .ficha:not(.voa), .tecla')) { const r = b.getBoundingClientRect(); if (r.height && r.height < 43) { falhas.push([id, onde + ': alvo pequeno (' + Math.round(r.height) + ') ' + b.className]); break; } }
    };
    const folhaCabe = (id, onde) => { // a folha com a resposta: título, pontos, altifalante, explicação e botão
      const f = app.querySelector('.fb'), sai = f.scrollWidth > f.clientWidth + 1 || [...f.querySelectorAll('*')].some(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) && !e.closest('.tab-rola'); }); if (sai) falhas.push([id, onde + ': a folha da resposta sai do ecrã']);
      for (const e of f.querySelectorAll('.calc')) if (e.scrollWidth > e.clientWidth + 2) falhas.push([id, onde + ': cálculo da explicação cortado «' + e.textContent.slice(0, 40) + '»']);
    };
    const frases = (id, onde) => { const t = app.querySelector('.fb .tit'), a = t.textContent; for (const x of Object.values(DIZ[ano]).flat()) { t.textContent = x; folhaCabe(id, onde + ' «' + x + '»'); } t.textContent = a; };
    for (const u of todasUnidades(ano, true)) {
      const c = u.disc + '/' + u.id; if (so.length && !so.some(s => s === c || s === u.disc + '/')) continue; const U = await carrega(ano, c), lista = inf ? tiposDe(U, c, ano, await proprios(ano, c)).flatMap(t => Array.from({ length: inf }, (_, k) => ({ ...t.faz(dado(k * 101 + 7)), n: t.n, id: `${c}:${t.id}#${k}`, disc: u.disc }))) : U.exercicios;
      for (const ex of lista) {
        n++; conta[ex.tipo] = (conta[ex.tipo] || 0) + 1; let acabou = null; const tela = joga({ p: perfil(), titulo: '', disc: u.disc, lista: [ex], sair() {}, fim: r => { acabou = r; } }); app.replaceChildren(tela);
        const F = t => falhas.push([ex.id, ex.tipo + ': ' + t]), segue = async ms => { clica(tela.querySelector('.fb .segue')); await pausa(ms); };
        try {
          await Promise.all([...tela.querySelectorAll('img,image')].map(i => (i.tagName === 'IMG' ? i : Object.assign(new Image(), { src: i.getAttribute('href') })).decode().catch(() => {}))); for (let k = 0; k < 200 && tela.querySelector('.sem-im'); k++) await pausa(20); // mede-se com as imagens no sítio
          await new Promise(r => requestAnimationFrame(() => setTimeout(r)));
          cabe(ex.id, 'pergunta'); const rol = tela.querySelector('.palco-ex'), cs = getComputedStyle(rol), alto = rol.firstElementChild.offsetHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom); const tc = tela.querySelector('.ex-num'), fg = ex.visual && tela.querySelector('.visual .fg, .visual svg'); if (tc && fg && getComputedStyle(tc).position === 'sticky' && fg.getBoundingClientRect().bottom > tc.getBoundingClientRect().top + 8) tapa.push(`${c}[${lista.indexOf(ex)}] ${ex.visual.v} ${Math.round(fg.getBoundingClientRect().bottom - tc.getBoundingClientRect().top)}`);
          if (!ex.textoLer && alto > rol.clientHeight + 4) desliza.push(`${c}[${lista.indexOf(ex)}] ${ex.tipo} ${ex.visual ? ex.visual.v + (ex.visual.id ? ':' + ex.visual.id : '') : 'sem'} (${(alto / rol.clientHeight).toFixed(2)})`); if (!tela.querySelector('.rodape .principal').disabled) F('dá para verificar sem responder');
          { // percebe-se logo como e onde se responde: a instrução está lá, e vê-se o sítio ou um botão que leva até ele
            const como = tela.querySelector('.instr'), em = tela.querySelector('.visor em'), ir = tela.querySelector('.ir'), sitio = como?.nextElementSibling || tc, vista = () => { const w = sitio.getBoundingClientRect(), r = rol.getBoundingClientRect(); return (Math.min(w.bottom, r.bottom) - Math.max(w.top, r.top)) / Math.min(60, w.height * .5); };
            if (ex.tipo === 'num' ? !/^Escreve o número/.test(em?.textContent) || !em.getBoundingClientRect().width : !como?.textContent.trim() || como.getBoundingClientRect().height < 24) F('não diz como se responde');
            if (ex.tipo === 'toca') { const P = [...tela.querySelectorAll('.fg-p:not(.inteira)')].map(x => { const r = x.getBoundingClientRect(); return [r.x, r.y]; }), d = Math.min(99, ...P.flatMap((x, i) => P.slice(i + 1).map(y => Math.hypot(x[0] - y[0], x[1] - y[1])))); if (d < 20) F(`pontos muito juntos para um dedo (${Math.round(d)})`); }
            if (ir.hidden && vista() < 1) F('não se vê onde se responde, nem há botão para lá ir (' + vista().toFixed(2) + ')');
            if (!ir.hidden) { longe.push(`${c}[${lista.indexOf(ex)}]`); for (let k = ex.textoLer ? 2 : 1; k-- && !ir.hidden;) { clica(ir); for (let v = 0; v < 40 && !ir.hidden; v++) await pausa(1); } if (vista() < 1 || !ir.hidden) F('o botão «Ir responder» não leva lá'); }
            if (conta[ex.tipo] <= 3) { const b = tela.querySelector('.rodape .principal').getBoundingClientRect(); document.querySelectorAll('.toast').forEach(x => x.remove()); tela.querySelector('.rodape').dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: b.left + 20, clientY: b.top + 20 })); if (!document.querySelector('.toast')?.textContent.trim()) F('o botão cinzento não diz o que falta'); }
          }
          if (tc) { // os números do teclado leem-se por ordem: 789 456 123 0, ou 1 a 5 e 6 a 0
            const d = [...tc.querySelectorAll('.tecla')].map(b => [b.textContent, b.getBoundingClientRect()]).filter(([x]) => /^\d$/.test(x)).sort(([, a], [, b]) => Math.round((a.top - b.top) / 12) || a.left - b.left).map(x => x[0]).join(''); if (!['7894561230', '1234567890'].includes(d)) F('teclas fora de ordem: ' + d);
          }
          if (ex.tipo === 'escreve') { // com o teclado do aparelho aberto, o campo e o botão têm de ficar à vista
            const i = tela.querySelector('.escr'), be = i.parentElement.querySelector('.acentos'); i.focus(); await pausa(170); for (let v = 0, x, y; v < 20; v++) { await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); x = (be || i).getBoundingClientRect(); y = rol.getBoundingClientRect(); if (document.documentElement.classList.contains('teclado') && x.bottom <= y.bottom + 1 && i.getBoundingClientRect().top >= y.top - 1) break; await pausa(60); }
            const lim = innerHeight - teclado, ri = i.getBoundingClientRect(), rr = rol.getBoundingClientRect(), rb = tela.querySelector('.rodape .principal').getBoundingClientRect(); if (rb.bottom > lim + 1) F('botão atrás do teclado do aparelho (' + Math.round(rb.bottom - lim) + ')'); if (ri.bottom > rr.bottom + 1 || ri.top < rr.top - 1) F(`campo escondido com o teclado do aparelho aberto (campo ${Math.round(ri.top)}–${Math.round(ri.bottom)}, janela ${Math.round(rr.top)}–${Math.round(rr.bottom)}, puxado ${Math.round(rol.scrollTop)} de ${rol.scrollHeight}, ${document.activeElement === i ? 'com' : 'sem'} foco)`); if (be && be.getBoundingClientRect().bottom > rr.bottom + 1) F('acentos escondidos com o teclado do aparelho aberto'); i.blur(); await pausa(170);
            if (document.documentElement.classList.contains('teclado')) F('não voltou ao tamanho inteiro');
          }
          const a = responde(tela, false), uma = ex.tipo === 'vf'; if (a === 'ok') { F('aceitou uma resposta errada'); continue; } if (a !== (uma ? 'mal' : 'quase')) F('retorno errado na 1.ª tentativa: ' + a); folhaCabe(ex.id, 'tentativa'); if (n === 1) frases(ex.id, 'tentativa');
          await pausa(24); await segue(1); if (uma && !tela.querySelector('.selo')) F('não voltou a perguntar');
          const b = responde(tela, true); if (b !== 'ok') { F('não aceitou a certa: ' + b); continue; } if (!tela.querySelector('.fb .pq').textContent.trim()) F('sem explicação'); cabe(ex.id, 'certo'); folhaCabe(ex.id, 'certo'); if (n === 1) frases(ex.id, 'certo'); await segue(1);
          if (!acabou) F('não acabou'); else if (acabou.certas !== 0) F('contou como certa à primeira'); if (ex.tipo === 'escreve') for (const s of ex.certas) if (!corrige(ex, s).ok) F('não aceita «' + s + '»');
        } catch (e) { F('rebentou: ' + e.message); }
      }
    }
    return { n, conta, falhas, desliza, tapa, longe };
  }, { ano, so, inf, teclado });
  console.log(`${ano}.º ano, ${larg} de largura: ${R.n} exercícios em ${((Date.now() - T0) / 1000).toFixed(0)} s, ${R.falhas.length} falhas; em ${R.desliza.length} é preciso deslizar, em ${R.longe.length} há um botão para ir responder`, JSON.stringify(R.conta)); if (R.tapa.length) console.log(`  figura atrás do teclado em ${R.tapa.length}: ` + R.tapa.join(' · ')); if (arg.includes('--lista')) console.log('  ' + R.desliza.join('\n  '));
  const por = {}; for (const [id, t] of R.falhas) (por[t.replace(/«.*»|\(\d+\)/g, '').slice(0, 60)] ||= []).push(id + ' ' + t); for (const [k, l] of Object.entries(por)) console.log(`  ${l.length} × ${k}\n     ` + l.slice(0, 6).join('\n     '));
  if (erros.length) console.log([...new Set(erros)].slice(0, 10).join('\n')); mal += R.falhas.length + erros.length; await fecha();
}));
process.exit(mal ? 1 : 0);
