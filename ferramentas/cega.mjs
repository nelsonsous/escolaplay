// Prova cega: mostra os exercícios de uma unidade sem a solução, para serem resolvidos de raiz, e compara as respostas com a chave.
//   node ferramentas/cega.mjs 3/mat/multiplicar                    → exercícios sem solução
//   node ferramentas/cega.mjs 3/mat/multiplicar respostas.txt      → só o que não bate certo, com a chave e a explicação
//   … --so 1,4,9     só esses números          … --infinito 7     uma pergunta de cada gerador do treino infinito (7 é a semente: a mesma para ver e para conferir)
//   node ferramentas/cega.mjs 3/mat/multiplicar --ler → teoria e caderno em texto corrido, para rever
// Uma resposta por linha, «número: resposta»:
//   mc «B» · multi «A C» · vf «V» ou «F» · num, reta, pinta «12,5» · relogio «7:45» · escreve «texto // outra forma também certa»
//   lacunas «palavra | palavra» · ordena «3 1 2» · pares «1c 2a 3b» · grupos «1 2 2 1» (o grupo de cada item, pela ordem)
//   toca «o nome da parte» · legenda não se responde (os nomes veem-se na lista)
import fs from 'node:fs'; import { corrige, numero } from '../app/nucleo/corrigir.js'; import { base, ehFigura, DE_OBJETOS, nomeObjeto, semImagem } from '../app/ui/figura-base.js';
const A = process.argv.slice(2), op = (k, v) => { const i = A.indexOf('--' + k); return i < 0 ? null : v ? A.splice(i, 2)[1] : A.splice(i, 1)[0]; }, so = op('so', true)?.split(',').map(Number), semente = op('infinito', true), ler = op('ler'), [alvo, resp] = A, R = new URL('..', import.meta.url), U = (await import(new URL(`conteudo/${alvo}.js`, R))).default, L = 'ABCDEFGHIJ', l = 'abcdefghij';
if (semente) { const [ano, d, id] = alvo.split('/'), { GERADORES } = await import(new URL('conteudo/geradores.js', R)), { dado } = await import(new URL('app/nucleo/dado.js', R)); U.exercicios = ((await GERADORES[`${ano}-${d}`]?.())?.default[id] || []).map((g, i) => ({ ...g.g(dado(semente * 7919 + i * 31)), n: g.n })); }
const baralha = (a, s) => { const o = a.map((x, i) => i); let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); for (let i = o.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 13), 1540483477) >>> 0; const j = h % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } if (o.length > 1 && o.every((x, i) => x === i)) o.push(o.shift()); return o; };
const partes = v => v && ehFigura(v) && !DE_OBJETOS.includes(v.v) ? base(v)?.partes || {} : {}, semTags = t => String(t).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
/** O que se vê na figura, por palavras: legenda, textos do esquema, nomes à vista, letras e «?». */
const vis = (v, teoria) => {
  if (!v) return ''; if (Array.isArray(v)) return v.map(x => vis(x, teoria)).join(''); if (!ehFigura(v)) return `\n   {${JSON.stringify(v)}}`;
  if (DE_OBJETOS.includes(v.v)) { const ids = v.ids || v.lista?.map(x => x[0]) || [v.id]; return `\n   {objetos: ${ids.map((k, i) => `${v.letras ? L[i] + ' = ' : ''}${v.rot?.[k] ?? nomeObjeto(k, v.lg)}${v.lista ? ' ×' + (v.lista[i][1] ?? 1) : ''}`).join(', ')}}`; }
  const b = base(v), P = b.partes, k = Object.keys(P), le = !v.letras ? [] : v.letras === true ? k.map((x, i) => [x, L[i]]) : Array.isArray(v.letras) ? v.letras.map((x, i) => [x, L[i]]) : Object.entries(v.letras), nomes = v.nomes === true ? k : Array.isArray(v.nomes) ? v.nomes : teoria && v.nomes !== false && !v.letras && !v.alvo ? k : [], tx = [...new Set([...(b.corpo || '').matchAll(/<text[^>]*>(.*?)<\/text>/g)].map(m => semTags(m[1])).filter(Boolean))];
  const { v: _, id, letras, alvo, nomes: __, lg, rot, so: ___, ...dados } = v, d = v.v === 'foto' ? '{}' : JSON.stringify(dados);
  return `\n   {figura ${v.id || v.v}: ${b.alt}${d !== '{}' ? ' | desenhada com: ' + d : ''}${tx.length ? ' | escrito: ' + tx.join(' · ').slice(0, 420) : ''}${nomes.length ? ' | nomes: ' + nomes.map(x => P[x]?.n + (teoria && P[x]?.d ? ` (${P[x].d})` : '')).join(' · ') : ''}${le.length ? ' | letras: ' + le.map(([x, l]) => `${l} = ${P[x]?.n}`).join(', ') : ''}${v.alvo ? ' | «?» = ' + [v.alvo].flat().map(x => P[x]?.n).join(', ') : ''}}`;
};
const mostra = (e, i) => {
  const o = [`${i + 1} [${e.tipo} n${e.n}${e.texto ? ' texto «' + e.texto + '»' : ''}] ${e.ouvir ? `(ouve-se: «${e.ouvir}») ` : ''}${e.q}${vis(e.visual)}`];
  if (e.ops) o.push(e.ops.map((x, k) => `${L[k]}) ${semImagem(x, e.visual?.lg)}`).join('  ')); if (e.tipo === 'toca') o.push('pontos: ' + Object.values(partes(e.visual)).map(p => p.n).join(' · ')); if (e.tipo === 'legenda') o.push('nomes a levar: ' + [...e.partes.map(k => partes(e.visual)[k]?.n), ...(e.banco || [])].join(' · ')); if (e.unidade) o.push('unidade: ' + e.unidade);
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
    case 'toca': return Object.entries(partes(e.visual)).find(([k, p]) => k === r.trim() || p.n.toLowerCase() === r.trim().toLowerCase())?.[0]; case 'legenda': return e.partes.map(k => partes(e.visual)[k]?.n);
  } return r.trim();
};
const chave = e => ({ mc: () => `${L[e.certa]}) ${e.ops[e.certa]}`, multi: () => e.certas.map(k => `${L[k]}) ${e.ops[k]}`).join('  '), ordena: () => e.itens.join(' → '), pares: () => e.pares.map(p => p.join(' = ')).join(' · '), grupos: () => e.itens.map(([t, g]) => `${t}: ${e.grupos[g]}`).join(' · '), escreve: () => e.certas.join(' // '), lacunas: () => e.certas.join(' | '), vf: () => e.certa ? 'V' : 'F' }[e.tipo] || (() => String(e.certa)))();
if (ler) {
  const junta = (o, fora = []) => Object.entries(o).filter(([k, x]) => !['t', 'visual', 'titulo', 'l', ...fora].includes(k) && x != null).map(([k, x]) => `${k}: ${typeof x === 'string' ? x : JSON.stringify(x)}`).join('\n   ');
  console.log(`# ${U.titulo || alvo}`); U.licao.forEach((c, i) => console.log(`T${i + 1} [${c.t}] ${c.titulo || ''}${vis(c.visual, true)}\n   ${junta(c)}`));
  for (const [k, t] of Object.entries(U.textos || {})) console.log(`TEXTO «${k}»: ${t.titulo}\n${t.corpo}`); for (const [k, g] of (U.glossario || []).entries()) console.log(`G${k + 1} ${JSON.stringify(g)}`);
  U.caderno.forEach((g, i) => { console.log(`C${i + 1} ${g.t}: ${g.q || ''}${vis(g.visual)}`); g.itens.forEach((x, j) => console.log(`  ${i + 1}.${j + 1} (${x.p} p) ${x.q}${vis(x.visual)}\n   ${junta(x, ['p', 'q'])}`)); });
} else if (!resp) { for (const [k, t] of Object.entries(U.textos || {})) console.log(`TEXTO «${k}»: ${t.titulo}\n${t.corpo}\n`); U.exercicios.forEach((e, i) => { if (!so || so.includes(i + 1)) console.log(mostra(e, i)); }); }
else {
  const M = new Map(fs.readFileSync(resp, 'utf8').split('\n').map(x => /^\s*(\d+)\s*[:.)]\s*(.+)$/.exec(x)).filter(Boolean).map(m => [+m[1], m[2]])); let mal = 0;
  U.exercicios.forEach((e, i) => {
    if (so && !so.includes(i + 1)) return; const r = M.get(i + 1) ?? (e.tipo === 'legenda' ? '-' : null), V = r == null ? [] : e.tipo === 'escreve' ? r.split('//').map(s => s.trim()) : [r], erradas = V.filter(v => { try { return !corrige(e, le(e, v)).ok; } catch { return true; } });
    if (r == null || erradas.length) { mal++; console.log(`${i + 1} [${e.tipo}] ${e.q}${e.frase ? ' | ' + e.frase : ''}\n   resposta: ${r == null ? '(falta)' : erradas.join(' // ')}\n   chave: ${chave(e)}\n   porque: ${e.porque}`); }
  }); console.log(`${alvo}: ${so?.length || U.exercicios.length} exercícios, ${mal} sem bater certo`);
}
