// Faz os laboratórios 3D até ao fim: resolve cada desafio, escolhe as respostas certas e mede rótulos, painel e peso da cena.
//   node testes/labs.mjs [3|7] [larguraxaltura] [disc/unidade…] [--parte i/n] [--fotos pasta]
import { abre } from './navegador.mjs'; import { mkdirSync } from 'node:fs'; import { join } from 'node:path'; import { DISCIPLINAS, todasUnidades } from '../conteudo/plano.js';
const A = process.argv.slice(2), op = k => { const i = A.indexOf('--' + k); return i < 0 ? null : A.splice(i, 2)[1]; }, pasta = op('fotos'), [pi, pn] = (op('parte') || '1/1').split('/').map(Number), anos = A.filter(a => /^[37]$/.test(a)).map(Number), tam = (A.find(a => /^\d+x\d+$/.test(a)) || '390x844').split('x').map(Number), so = A.filter(a => /^[a-z]+\/./.test(a));
const lista = (anos.length ? anos : [3, 7]).flatMap(ano => todasUnidades(ano, true).filter(u => u.lab).map(u => [ano, `${u.disc}/${u.id}`, u.lab])).filter(([, u]) => !so.length || so.includes(u)).filter((_, i) => i % pn === pi - 1); let maus = 0, S = null, doAno = 0; if (pasta) mkdirSync(pasta, { recursive: true });
for (const [ano, uni, lab] of lista) {
  if (ano !== doAno) { await S?.fecha(); S = await abre({ ano, tam, gl: true }); doAno = ano; } S.erros.length = 0; await S.p.evaluate(u => { location.hash = '#/lab/' + u; }, uni); await S.p.waitForSelector('.lab[data-pronto], .lab[data-erro]', { timeout: 40000 }).catch(() => {});
  const passo = i => S.p.evaluate(async i => {
    const e = document.querySelector('.lab'), L = e?.laboratorio, dorme = ms => new Promise(r => setTimeout(r, ms)), mau = [], aviso = []; if (!L) return { fim: true, mau: ['não abriu: ' + e?.dataset.erro], aviso };
    const mede = q => {
      const r = [...e.querySelectorAll('.rotulo')].filter(x => x.offsetWidth && getComputedStyle(x).visibility !== 'hidden' && +getComputedStyle(x).opacity > .3 && x.textContent.trim()).map(x => [x.textContent.trim(), x.getBoundingClientRect()]);
      for (let a = 0; a < r.length; a++) { const [t, A] = r[a]; if (A.left < -2 || A.right > innerWidth + 2) aviso.push(`${q}: «${t}» sai do ecrã`); for (let b = a + 1; b < r.length; b++) { const [t2, B] = r[b], w = Math.min(A.right, B.right) - Math.max(A.left, B.left), h = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top); if (w > 4 && h > 4 && w * h > .18 * Math.min(A.width * A.height, B.width * B.height)) aviso.push(`${q}: «${t}» por cima de «${t2}»`); } }
    };
    const n = L.desafios.length, d = L.desafios[i]; if (!i && (n < 3 || n > 5)) mau.push(`tem ${n} desafios`); await dorme(500); mede(i ? 'desafio ' + (i + 1) : 'ao abrir');
    if (!d.pergunta) { if (!d.resolve) return { fim: true, mau: [`${i + 1}: falta resolve()`], aviso }; if (d.feito()) mau.push(`${i + 1}: já estava feito antes de começar`); await d.resolve(); } else { const o = [...e.querySelectorAll('.desafio .chip')]; if (o.length !== d.ops.length) mau.push(`${i + 1}: opções no ecrã ${o.length} ≠ ${d.ops.length}`); o[d.certa]?.click(); }
    let t = 0; while (!e.querySelector('.desafio.feito') && t++ < 480) await dorme(250); /* sem placa gráfica pode haver menos de 2 imagens por segundo, e cada uma só anda 50 ms */ if (!e.querySelector('.desafio.feito')) return { fim: true, mau: [...mau, `${i + 1}: resolve() não chegou a feito()`], aviso }; mede(`fim do desafio ${i + 1}`);
    let tri = 0, obj = 0; e.P3?.cena.traverse(o => { if (o.isMesh && o.visible) { const g = o.geometry; tri += (g.index ? g.index.count : g.attributes.position?.count || 0) / 3 * (o.count || 1); obj++; } });
    return { fim: i === n - 1, mau, aviso, tri: Math.round(tri), obj };
  }, i).catch(x => ({ fim: true, mau: ['EXCEÇÃO ' + x.message.split('\n')[0]], aviso: [] }));
  const mau = [], aviso = new Set(); let tri = 0, obj = 0, i = 0, r;
  do { r = await passo(i); mau.push(...r.mau); r.aviso.forEach(x => aviso.add(x)); tri = Math.max(tri, r.tri || 0); obj = Math.max(obj, r.obj || 0); if (pasta) await S.p.screenshot({ path: join(pasta, `${ano}-${lab}-${uni.replace('/', '-')}-${tam[0]}-${i + 1}.jpg`), type: 'jpeg', quality: 78 }); if (!r.mau.length || !r.fim) await S.p.evaluate(() => document.querySelector('.desafio.feito .btn')?.click()); await S.p.waitForTimeout(200); i++; } while (!r.fim && i < 9);
  if (!mau.length) { await S.p.waitForTimeout(500); if (!/concluído/.test(await S.p.evaluate(() => document.querySelector('.lab .desafio')?.innerText || ''))) mau.push('não acabou'); } if (tri > 150000 || obj > 150) aviso.add(`cena pesada: ${tri} triângulos, ${obj} objetos`);
  await S.p.evaluate(() => { location.hash = '#/explorar'; }); await S.p.waitForTimeout(400); mau.push(...new Set(S.erros)); if (mau.length) maus++; console.log(`${mau.length ? 'FALHOU' : 'OK'} ${ano}/${uni} (${lab}) ${tri} triângulos, ${obj} objetos${[...mau, ...[...aviso].map(x => 'aviso: ' + x)].slice(0, 12).map(x => '\n   ' + x).join('')}`);
}
await S?.fecha(); console.log(`${lista.length} laboratórios, ${maus} com falhas`); process.exit(maus ? 1 : 0);
