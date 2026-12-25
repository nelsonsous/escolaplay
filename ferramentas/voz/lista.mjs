// Prepara o que há para gravar, a partir do que o recolhe.mjs apanhou.
//   node ferramentas/voz/lista.mjs <recolha.json> <pasta>
// Escreve pt.json, para o grava.py, est.json, para o estrangeiras.py, e frases.json, que diz como cada frase da app se faz com essas gravações. Numa frase com duas línguas, a voz portuguesa diz «pato» no lugar das palavras estrangeiras: a montagem corta-o e põe lá a voz da outra língua.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'; import { extenso } from '../extenso.mjs'; import { feminina } from '../../app/nucleo/dizer.js';
const [de, para] = process.argv.slice(2), L = JSON.parse(readFileSync(de, 'utf8')); mkdirSync(para, { recursive: true });
const FIM = /[.,;:!?…]+$/, pontua = t => /[.!?…]["»)]?$/.test(t) ? t : t.replace(/[,;:]$/, '') + '.', pt = new Map(), todas = [], est = new Map(), JUNTA = /^(\p{L}|qu)’$/iu, contaEst = W => W.map((w, i) => i < W.length - 1 && JUNTA.test(w) ? 0 : w.split(/\s+/).length), dizEst = (lg, W, seg, fim = '.') => { const x = W.map((w, i) => i < W.length - 1 && JUNTA.test(w) ? w : w + ' ').join('').trim(), t = x.replace(/[\s.,:;]*$/, '') + (/[?!]$/.test(x) ? '' : /[,:;]$/.test(x) ? ',' : /\.$/.test(x) ? '.' : fim), k = (seg ? '2' : '') + lg + '|' + t; est.set(k, { k, lg, t, ...(seg ? { seg: 1 } : {}) }); return k; };
for (const x of L) {
  const lg = x.lg.split(' '), de = i => lg.length > 1 ? lg[i] : lg[0]; if (lg.length === 1 && lg[0] !== 'pt') { todas.push({ k: x.k, d: Object.keys(x.d), e: dizEst(lg[0], x.W, x.seg), n: contaEst(x.W) }); continue; }
  // P: os bocados seguidos da mesma língua; n: quantas palavras faladas tem cada palavra do ecrã, e Q, o mesmo nos bocados estrangeiros
  const W = [], P = []; x.W.forEach((w, i) => { const l = de(i), a = P[P.length - 1]; if (a?.lg === l) a.W.push(w); else P.push({ lg: l, W: [w] }); });
  let sitio = []; for (const [j, p] of P.entries()) { if (p.lg === 'pt') { p.W.forEach(w => { W.push(w); sitio.push(j); }); continue; } p.k = dizEst(p.lg, p.W, 0, j < P.length - 1 ? ',' : '.'); const c = FIM.exec(p.W[p.W.length - 1])?.[0] || (j < P.length - 1 ? ',' : '.'), a = W[W.length - 1]; if (a && !FIM.test(a)) W[W.length - 1] = a + ','; W.push('pato' + c); sitio.push(j); }
  const R = extenso(W, feminina); if (!R.join('')) continue; const t = pontua(R.filter(Boolean).join(' ')), n = R.map(r => r ? r.split(/\s+/).length : 0);
  // o mesmo texto só se grava uma vez; p: por que ordem se grava (3.º ano, 7.º ano e, no fim, o que se ouve menos)
  const f = t[0].toUpperCase() + t.slice(1), p = Math.min(...Object.entries(x.d).map(([u, d]) => (/caderno|laborat|jogo/.test(d) ? 2 : 0) + (u[0] === '7' ? 1 : 0))), g = pt.get(f); if (!g) pt.set(f, { k: x.k, t: f, p }); else g.p = Math.min(g.p, p);
  todas.push({ k: x.k, d: Object.keys(x.d), g: pt.get(f).k, n, ...(P.length > 1 ? { P: P.map((p, j) => p.k ? p.k : sitio.filter(s => s === j).length), Q: P.filter(p => p.k).map(p => contaEst(p.W)) } : {}) });
}
const V = [...pt.values()], E = [...est.values()], letras = l => l.reduce((s, x) => s + x.t.length, 0); for (const [f, x] of [['pt', V], ['est', E], ['frases', todas]]) writeFileSync(`${para}/${f}.json`, JSON.stringify(x));
console.log(`${todas.filter(x => x.g).length} frases portuguesas (${todas.filter(x => x.P).length} com outra língua) feitas com ${V.length} gravações, ${letras(V)} letras`); for (const p of [0, 1, 2, 3]) console.log(`  ordem ${p}: ${letras(V.filter(x => x.p === p))}`); for (const l of ['en', 'fr']) { const e = E.filter(x => x.lg === l); console.log(`${l}: ${e.length}, ${letras(e)} letras`); }
