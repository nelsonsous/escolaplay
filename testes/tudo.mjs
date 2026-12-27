// Regressão completa: o validador, os testes e todos os robôs, vários ao mesmo tempo. Uma linha por tarefa; o relatório de cada uma fica numa pasta.
//   node testes/tudo.mjs [filtro…] [--junto n] [--pasta p] [--parte 1/4] [--lista]     (ex.: node testes/tudo.mjs lab caderno)
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { RAIZ } from '../ferramentas/servidor.mjs';
const A = process.argv.slice(2), op = k => { const i = A.indexOf('--' + k); return i < 0 ? null : A.splice(i, 2)[1]; }, lista = A.includes('--lista') && A.splice(A.indexOf('--lista'), 1), junto = +op('junto') || Math.max(2, os.cpus().length), pasta = op('pasta') || fs.mkdtempSync(path.join(os.tmpdir(), 'regressao-')), [parte, partes] = (op('parte') || '1/1').split('/').map(Number);
const testes = fs.readdirSync(path.join(RAIZ, 'testes')).filter(f => f.endsWith('.test.mjs')).map(f => 'testes/' + f), D = [[3, 'mat/'], [3, 'port/ em/ ing/'], [7, 'mat/'], [7, 'cn/ fq/'], [7, 'geo/ hist/'], [7, 'port/'], [7, 'ing/ fr/']];
// [nome, ficheiro, argumentos]: as mais demoradas primeiro, para acabarem todas mais ou menos ao mesmo tempo
const T = [
  ...['390x844', '1180x820', '820x1180', '320x568', '844x390'].flatMap(t => [1, 2, 3, 4].map(i => [`laboratórios ${t} ${i}/4`, 'testes/labs.mjs', `${t} --parte ${i}/4`])),
  ...[[3, '390x844'], [7, '390x844'], [3, '320x568'], [7, '320x568'], [3, '844x390'], [7, '844x390'], [3, '820x1180'], [7, '1180x820']].map(([a, t]) => [`percurso ${a}.º ${t}`, 'testes/percurso.mjs', `${a} ${t}`]),
  ...[390, 375, 320, 844, 820, 1180].flatMap(l => D.map(([a, d]) => [`exercícios ${a}.º ${d} ${l}`, 'testes/exercicios.mjs', `${a} ${l} ${d}`])),
  ...D.map(([a, d]) => [`treino infinito ${a}.º ${d}`, 'testes/exercicios.mjs', `${a} 390 ${d} --infinito`]),
  ...[390, 320, 844, 820, 1180].flatMap(l => [3, 7].map(a => [`caderno ${a}.º ${l}`, 'testes/caderno.mjs', `${a} ${l}`])),
  ...[390, 320, 844, 820, 1180].flatMap(l => [3, 7].map(a => [`lições ${a}.º ${l}`, 'testes/licoes.mjs', `${a} ${l}`])),
  ...[390, 375, 320, 844, 820, 1180].flatMap(l => [3, 7].map(a => [`dúvidas ${a}.º ${l}`, 'testes/duvidas.mjs', `${a} ${l}`])),
  ...[[3, '390x844'], [7, '390x844'], [3, '320x568'], [7, '320x568'], [3, '844x390'], [7, '844x390'], [3, '820x1180'], [7, '1180x820']].map(([a, t]) => [`jogos ${a}.º ${t}`, 'testes/jogos.mjs', `${a} ${t}`]),
  ...['390x844', '320x568', '1180x820'].map(t => [`problemas ${t}`, 'testes/problemas.mjs', t]),
  ...[[3, '390x844'], [7, '390x844'], [3, '320x568'], [7, '844x390'], [3, '820x1180'], [7, '1180x820']].map(([a, t]) => [`fala ${a}.º ${t}`, 'testes/fala.mjs', `${a} ${t}`]),
  ...['390x844', '320x568', '1180x820'].map(t => [`voz ${t}`, 'testes/voz.mjs', t]), ...['390x844', '1180x820'].map(t => [`voz gravada ${t}`, 'testes/gravada.mjs', t]),
  ['vídeos', 'testes/videos.mjs', ''], ['vídeos deitado', 'testes/videos.mjs', '844x390 lua pausa saltos'], ['vídeos no iPad', 'testes/videos.mjs', '1180x820 roma pausa saltos'],
  ...[['3', 1], ['7', 1], ['7', 2]].map(([a, i]) => [`papel ${a}.º ${i}`, 'testes/papel.mjs', a === '3' ? '3' : `7 --parte ${i}/2`]), ['papel testes modelo', 'testes/papel.mjs', '--modelo'], ['papel problemas', 'testes/papel.mjs', '3 --problemas'],
  ['figuras nas unidades 3', 'testes/figuras.mjs', '--conteudo 3/'], ['figuras nas unidades 7', 'testes/figuras.mjs', '--conteudo 7/'], ['figuras catálogo', 'testes/figuras.mjs', ''],
  ...[['3', '390x844'], ['7', '430x932'], ['3', '320x568'], ['7', '844x390'], ['3', '820x1180'], ['7', '1180x820']].map(([a, t]) => [`mapa ${a}.º ${t}`, 'testes/mapa.mjs', `${a} ${t}`]),
  ...[[3, '390x844'], [7, '390x844'], [3, '320x568'], [7, '320x568'], [3, '820x1180'], [7, '844x390']].flatMap(([a, t]) => [1, 2].map(i => [`imagens que não chegam ${a}.º ${t} ${i}/2`, 'testes/imagens.mjs', `${a} ${t} --parte ${i}/2`])),
  ...['390x844', '320x568', '844x390', '820x1180', '1180x820'].map(t => [`opinião da IA ${t}`, 'testes/opiniao.mjs', t]), ['opinião da IA escondida', 'testes/opiniao.mjs', '--escondida'], ['teclado do aparelho 3.º', 'testes/teclado.mjs', '3'], ['teclado do aparelho 7.º', 'testes/teclado.mjs', '7'], ['sem internet', 'testes/offline.mjs', ''], ['leitura por escrito 3.º', 'testes/ditos.mjs', '3'], ['leitura por escrito 7.º', 'testes/ditos.mjs', '7'], ['testes de unidade', '--test', testes.join(' ')], ['validador', 'ferramentas/validar.mjs', ''], ['português', 'ferramentas/linguas.mjs', ''],
].filter(([n, f, a]) => !A.length || A.some(x => `${n} ${f} ${a}`.includes(x))).filter((_, i) => i % partes === parte - 1);
if (lista) { console.log(T.map(([n, f, a]) => `${n.padEnd(34)} node ${f} ${a}`).join('\n')); process.exit(); }
fs.mkdirSync(pasta, { recursive: true }); const t0 = Date.now(), maus = []; let i = 0, feitas = 0; console.log(`${T.length} tarefas, ${junto} ao mesmo tempo; relatórios em ${pasta}`);
const corre = ([n, f, a]) => new Promise(ok => { const t = Date.now(), p = spawn(process.execPath, [f, ...a.split(' ').filter(Boolean)], { cwd: RAIZ }); let tx = ''; p.stdout.on('data', d => { tx += d; }); p.stderr.on('data', d => { tx += d; }); const lim = setTimeout(() => p.kill(), 25 * 60e3);
  p.on('close', c => { clearTimeout(lim); fs.writeFileSync(path.join(pasta, n.replace(/[^\p{L}\d]+/gu, '-') + '.txt'), tx); const mau = c !== 0 || /^\s*(FALHOU|ERROS?\b)/m.test(tx); if (mau) maus.push(n); const fim = tx.trim().split('\n').filter(l => /falha|erros|certo|# fail|português|folhas/i.test(l)).pop() || ''; console.log(`${mau ? 'FALHOU' : 'OK    '} ${String(++feitas).padStart(2)}/${T.length} ${n} (${Math.round((Date.now() - t) / 1000)} s) ${fim.trim().slice(0, 110)}`); ok(); }); });
await Promise.all(Array.from({ length: junto }, async () => { while (i < T.length) await corre(T[i++]); }));
console.log(maus.length ? `${maus.length} com falhas: ${maus.join(', ')}` : `Tudo certo: ${T.length} tarefas em ${Math.round((Date.now() - t0) / 60e3)} min`); process.exitCode = maus.length ? 1 : 0;
