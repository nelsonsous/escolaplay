// Prova cega: mostra os exercícios de uma unidade sem a solução, para serem resolvidos de raiz, e compara as respostas com a chave.
//   node ferramentas/cega.mjs 3/mat/multiplicar                    → exercícios sem solução
//   node ferramentas/cega.mjs 3/mat/multiplicar respostas.txt      → só o que não bate certo, com a chave e a explicação
// Uma resposta por linha, «número: resposta»:
//   mc «B» · multi «A C» · vf «V» ou «F» · num, reta, pinta «12,5» · relogio «7:45» · escreve «texto // outra forma também certa»
//   lacunas «palavra | palavra» · ordena «3 1 2» · pares «1c 2a 3b» · grupos «1 2 2 1» (o grupo de cada item, pela ordem)
import fs from 'node:fs'; import { corrige, numero } from '../app/nucleo/corrigir.js';
const [alvo, resp] = process.argv.slice(2), R = new URL('..', import.meta.url), U = (await import(new URL(`conteudo/${alvo}.js`, R))).default, L = 'ABCDEFGHIJ', l = 'abcdefghij';
const baralha = (a, s) => { const o = a.map((x, i) => i); let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); for (let i = o.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 13), 1540483477) >>> 0; const j = h % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } if (o.length > 1 && o.every((x, i) => x === i)) o.push(o.shift()); return o; };
const vis = v => v ? ` {imagem: ${JSON.stringify(v)}}` : '';
const mostra = (e, i) => {
  const o = [`${i + 1} [${e.tipo} n${e.n}${e.texto ? ' texto «' + e.texto + '»' : ''}] ${e.ouvir ? `(ouve-se: «${e.ouvir}») ` : ''}${e.q}${vis(e.visual)}`];
  if (e.ops) o.push(e.ops.map((x, k) => `${L[k]}) ${x}`).join('  ')); if (e.unidade) o.push('unidade: ' + e.unidade);
  if (e.tipo === 'reta') o.push(`reta de ${e.min} a ${e.max}, de ${e.passo} em ${e.passo}`); if (e.tipo === 'pinta') o.push(`${e.forma} com ${e.partes} partes`);
  if (e.frase) o.push(e.frase, 'banco: ' + [...e.banco].sort((a, b) => a.localeCompare(b, 'pt')).join(' · '));
  if (e.tipo === 'ordena') o.push(baralha(e.itens, e.q).map((k, n) => `${n + 1}) ${e.itens[k]}`).join('  '));
  if (e.tipo === 'pares') { const b = baralha(e.pares, e.q); o.push(e.pares.map(([a], k) => `${k + 1}) ${a}`).join('  '), b.map((k, n) => `${l[n]}) ${e.pares[k][1]}`).join('  ')); }
  if (e.tipo === 'grupos') o.push('grupos: ' + e.grupos.map((g, k) => `${k + 1}) ${g}`).join('  '), 'itens: ' + baralha(e.itens, e.q).map(k => e.itens[k][0]).join(' · '));
  if (e.dica) o.push('dica: ' + e.dica); return o.join('\n   ');
};
const le = (e, r) => {
  switch (e.tipo) {
    case 'mc': return L.indexOf(r.trim().toUpperCase()[0]); case 'multi': return [...r.toUpperCase().replace(/[^A-J]/g, '')].map(c => L.indexOf(c)); case 'vf': return /^v/i.test(r.trim());
    case 'num': return r; case 'reta': case 'pinta': return numero(r); case 'lacunas': return r.split('|').map(s => s.trim());
    case 'ordena': { const b = baralha(e.itens, e.q); return r.match(/\d+/g).map(n => e.itens[b[n - 1]]); }
    case 'pares': { const b = baralha(e.pares, e.q); return [...r.matchAll(/(\d+)\s*([a-j])/gi)].map(([, n, c]) => [e.pares[n - 1]?.[0], e.pares[b[l.indexOf(c.toLowerCase())]]?.[1]]); }
    case 'grupos': { const b = baralha(e.itens, e.q), g = r.match(/\d+/g).map(Number), o = []; b.forEach((k, n) => { o[k] = g[n] - 1; }); return o; }
  } return r.trim();
};
const chave = e => ({ mc: () => `${L[e.certa]}) ${e.ops[e.certa]}`, multi: () => e.certas.map(k => `${L[k]}) ${e.ops[k]}`).join('  '), ordena: () => e.itens.join(' → '), pares: () => e.pares.map(p => p.join(' = ')).join(' · '), grupos: () => e.itens.map(([t, g]) => `${t}: ${e.grupos[g]}`).join(' · '), escreve: () => e.certas.join(' // '), lacunas: () => e.certas.join(' | '), vf: () => e.certa ? 'V' : 'F' }[e.tipo] || (() => String(e.certa)))();
if (!resp) { for (const [k, t] of Object.entries(U.textos || {})) console.log(`TEXTO «${k}»: ${t.titulo}\n${t.corpo}\n`); U.exercicios.forEach((e, i) => console.log(mostra(e, i))); }
else {
  const M = new Map(fs.readFileSync(resp, 'utf8').split('\n').map(x => /^\s*(\d+)\s*[:.)]\s*(.+)$/.exec(x)).filter(Boolean).map(m => [+m[1], m[2]])); let mal = 0;
  U.exercicios.forEach((e, i) => {
    const r = M.get(i + 1), V = r == null ? [] : e.tipo === 'escreve' ? r.split('//').map(s => s.trim()) : [r], erradas = V.filter(v => { try { return !corrige(e, le(e, v)).ok; } catch { return true; } });
    if (r == null || erradas.length) { mal++; console.log(`${i + 1} [${e.tipo}] ${e.q}${e.frase ? ' | ' + e.frase : ''}\n   resposta: ${r == null ? '(falta)' : erradas.join(' // ')}\n   chave: ${chave(e)}\n   porque: ${e.porque}`); }
  }); console.log(`${alvo}: ${U.exercicios.length} exercícios, ${mal} sem bater certo`);
}
