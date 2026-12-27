// De que é feita cada figura com partes marcadas. Sem DOM: serve a app, o validador e os testes.
//   {v:'foto', id}            imagem 3D de conteudo/figuras.js
//   {v:'<esquema>', …}        desenho em SVG de esquemas.js
//   {v:'objeto', id} · {v:'objetos', lista:[[id, quantos]…]} · {v:'vocab', ids:[…]}   objetos 3D soltos
// Em todas: lg ('en', 'fr') muda a língua dos nomes; rot:{chave:'texto'} troca um nome; so:['a', 'b'] fica só com essas partes.
import { FIGURAS, OBJETOS } from '../../conteudo/figuras.js';
import { ESQUEMAS } from './esquemas.js';

const LG = { pt: 0, en: 1, fr: 2 };
export const DE_OBJETOS = ['objeto', 'objetos', 'vocab'];
export const ehFigura = v => v.v === 'foto' || !!ESQUEMAS[v.v] || DE_OBJETOS.includes(v.v);
/** Nome de um objeto na língua pedida («pt» se faltar). */
export const nomeObjeto = (id, lg = 'pt') => OBJETOS[id]?.[LG[lg] || 0] || OBJETOS[id]?.[0] || id;

/** {w, h, alt, img | corpo, partes: {chave: {n, x, y, d}}} com x e y de 0 a 1; null se não existir. O esquema pode escolher (v.nomes ??= …) os nomes que a teoria mostra. */
export function base(v, op) {
  let b;
  if (v.v === 'foto') { const f = FIGURAS[v.id]; if (!f) return null; b = { w: f.w, h: f.h, alt: f.alt, largo: f.largo, grupos: f.grupos, pede: f.pede, img: `media/figuras/${v.id}.webp`, partes: Object.fromEntries(f.partes.map(([k, n, x, y, d, l, t]) => [k, { n, x: op?.toca && t ? t[0] : x, y: op?.toca && t ? t[1] : y, d, l }])) }; }
  else { const f = ESQUEMAS[v.v]; if (!f) return null; const c = { ...v }, e = f(c, op), ret = r => r && [r[0] / e.w, r[1] / e.h, r[2] / e.w, r[3] / e.h]; b = { ...e, nomes: v.nomes ?? c.nomes, partes: Object.fromEntries(Object.entries(e.partes || {}).map(([k, [x, y, n, d, l, r, mais]]) => [k, { n, x: x / e.w, y: y / e.h, d, l, r: ret(r), mais: mais?.map(ret) }])) }; }
  if (v.so) b.partes = Object.fromEntries(Object.entries(b.partes).filter(([k]) => v.so.includes(k)));
  for (const [k, p] of Object.entries(b.partes)) { if (v.lg && OBJETOS[k]) p.n = nomeObjeto(k, v.lg); if (v.rot?.[k] != null) p.n = v.rot[k]; }
  return b;
}
export const nomeParte = (v, chave) => v.rot?.[chave] ?? base(v)?.partes[chave]?.n ?? chave;
/** As partes por ordem de leitura: de cima para baixo e, na mesma fila, da esquerda para a direita. */
export function porLeitura(v, chaves) {
  const b = base(v, { vagas: chaves }); if (!b || chaves.some(k => !b.partes[k])) return chaves;
  const l = chaves.map(k => [k, b.partes[k].x, b.partes[k].y]).sort((p, q) => p[2] - q[2]), filas = []; for (const p of l) { const f = filas.at(-1); f && p[2] - f[0][2] < .07 ? f.push(p) : filas.push([p]); }
  return filas.flatMap(f => f.sort((p, q) => p[1] - q[1]).map(p => p[0]));
}

/** Opção com imagem: «img:apple» ou «img:apple|texto por baixo». */
export const ehImagem = t => typeof t === 'string' && t.startsWith('img:');
export const partesImagem = t => { const [id, leg] = t.slice(4).split('|'); return { id, leg }; };
/** O que se lê ou escreve em vez da imagem. */
export const semImagem = (t, lg = 'pt') => { if (!ehImagem(t)) return t; const { id, leg } = partesImagem(t); return leg || nomeObjeto(id, lg); };
/** As imagens de que um exercício, um cartão ou uma lista deles precisa (as palavras que são nomes de objetos também contam: pedir uma a mais não faz mal). */
export function imagensDe(x, s = new Set()) {
  if (typeof x === 'string') { const id = ehImagem(x) ? partesImagem(x).id : x; if (Array.isArray(OBJETOS[id])) s.add(`media/objetos/${id}.webp`); else if (FIGURAS[id]?.partes) s.add(`media/figuras/${id}.webp`); }
  else if (x && typeof x === 'object') for (const v of Object.values(x)) imagensDe(v, s); return s;
}
export { FIGURAS, OBJETOS, ESQUEMAS };
