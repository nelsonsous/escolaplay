// Exercícios para resolver por escrito, com resolução e critérios. Quem resolve compara e dá-se os pontos; o que não ficou bem volta uns dias depois.
// U.caderno = [{ t, q?, visual?, texto?, itens: [{ p: pontos, q, r: resolução, c?: [[pontos, critério]…], dica?, l?: linhas, ops?, certa?, vf?: [[frase, true|false, correção?]…], visual?, rv?: figura da resolução }] }]
// p.unid[chave].cad[id] = [fase, dia, nota 0 a 1]; p.unid[chave].res = parte já resolvida, 0 a 1
import { hoje, dias, maisDias, hash36, sorte, baralha } from './util.js';
import { dia, ganha, guarda, unid } from './estado.js';
import { ESPERA, abre } from './aprender.js';

const feitas = new WeakMap();
/** Os grupos de uma unidade, com cada pergunta numerada (1.1, 1.2…) e com um id que não muda se a ordem mudar. */
export function grupos(U) {
  if (!feitas.has(U)) {
    const visto = {};
    feitas.set(U, (U.caderno || []).map((G, g) => ({ ...G, unid: U.chave, g, textoLer: G.texto ? U.textos?.[G.texto] : null, itens: G.itens.map((x, i) => {
      let id = hash36('cad|' + G.t + '|' + x.q); if (visto[id]) id += visto[id]++; else visto[id] = 1; return { ...x, id, unid: U.chave, num: `${g + 1}.${i + 1}`, disc: U.disc };
    }) })));
  }
  return feitas.get(U);
}
export const perguntas = U => grupos(U).flatMap(G => G.itens);
export const estadoDe = (p, x) => p.unid[x.unid]?.cad?.[x.id] || null;
/** Os níveis de pontos de uma pergunta, do máximo ao zero: [[parte de 0 a 1, texto]…]. */
export function niveis(x) {
  const c = x.c?.length ? x.c.map(([n, t]) => [n / x.p, t]) : [[1, 'Está tudo: as mesmas ideias da resolução, mesmo com outras palavras.'], [.5, 'Falta uma parte ou há um engano pequeno.']];
  return [...c, [0, x.c?.length ? 'Não está certo ou não respondi.' : 'Ainda não consegui.']];
}

/** Guarda a nota que a criança se deu. Só a primeira vez de cada dia dá pontos: conta o esforço de escrever, não a nota. */
export function marca(p, U, x, nota) {
  const G = unid(p, x.unid), C = (G.cad ||= {}), a = C[x.id], d = hoje(), novo = !a || a[1] !== d;
  C[x.id] = [nota >= 1 ? (novo ? Math.min(ESPERA.length, (a?.[0] || 0) + 1) : Math.max(1, a[0])) : 0, d, nota];
  const T = perguntas(U); G.res = Math.max(G.res || 0, Math.round(T.filter(y => C[y.id]).length / T.length * 1000) / 1000);
  if (novo) { const D = dia(p); D.r = (D.r || 0) + 1; ganha(p, 15); } else guarda();
}
/** Perguntas escritas à espera de nova tentativa: as que falharam ao fim de 2 dias, as certas cada vez mais tarde. */
export function porRever(p, d = hoje()) {
  const l = []; for (const [u, G] of Object.entries(p.unid)) for (const [id, [f, q, n]] of Object.entries(G.cad || {})) { const falta = dias(maisDias(q, f ? ESPERA[Math.min(ESPERA.length - 1, f)] : 2), d); if (falta >= 0) l.push({ unid: u, id, atraso: falta + (n < 1 ? 5 : 0) }); }
  return l.sort((a, b) => b.atraso - a.atraso);
}
/** Troca [{unid,id}] por folhas com o enunciado do grupo e só essas perguntas. */
export async function folhasDe(p, lista) {
  const us = new Map(); for (const x of lista) if (!us.has(x.unid)) us.set(x.unid, await abre(p.ano, x.unid).catch(() => null));
  const F = []; for (const x of lista) { const U = us.get(x.unid), G = U && grupos(U).find(g => g.itens.some(i => i.id === x.id)); if (!G) continue; const f = F.find(y => y.unid === G.unid && y.g === G.g); const it = G.itens.find(i => i.id === x.id); f ? f.itens.push(it) : F.push({ ...G, U, itens: [it] }); }
  return F;
}

// ——— teste modelo ———
/** Reparte 100 pontos pelas perguntas, na proporção do que valem, em números inteiros. */
export function cotacoes(pesos, total = 100) {
  const s = pesos.reduce((a, b) => a + b, 0), v = pesos.map(x => x * total / s), r = v.map(x => Math.max(1, Math.floor(x))); let falta = total - r.reduce((a, b) => a + b, 0);
  const o = v.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]); for (let k = 0; falta !== 0 && k < 1000; k++) { const i = o[k % o.length][1]; if (falta > 0) { r[i]++; falta--; } else if (r[i] > 1) { r[i]--; falta++; } } return r;
}
const ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
/**
 * Junta grupos das unidades num teste de 100 pontos. As versões A e B trazem grupos diferentes sempre que os há.
 * quantas: número de perguntas que se procura (o teste acaba no fim de um grupo).
 */
export async function montaModelo(p, chaves, versao = 'A', quantas = p.ano === 3 ? 12 : 18) {
  const Us = (await Promise.all(chaves.map(c => abre(p.ano, c)))).filter(U => U.caderno?.length); if (!Us.length) return null;
  const ordem = Us.map(U => { const g = grupos(U), r = baralha(g.map((_, i) => i), sorte(U.chave + 'modelo')), k = versao === 'A' ? 0 : Math.ceil(g.length / 2); return [...r.slice(k), ...r.slice(0, k)].map(i => g[i]); });
  const F = []; let n = 0; for (let v = 0; ordem.some(o => o.length > v) && n < quantas; v++) for (let u = 0; u < Us.length; u++) { const G = ordem[u][v]; if (!G || (n >= quantas && v)) continue; F.push({ ...G, U: Us[u], k: u }); n += G.itens.length; }
  F.sort((a, b) => a.k - b.k || a.g - b.g); const cot = cotacoes(F.flatMap(G => G.itens.map(x => x.p))); let i = 0;
  return { versao, chaves, folhas: F.map((G, g) => ({ ...G, rom: ROM[g] || String(g + 1), itens: G.itens.map((x, k) => ({ ...x, num: `${k + 1}.`, vale: cot[i++] })) })), perguntas: n };
}
