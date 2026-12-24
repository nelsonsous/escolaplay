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
  if (v.v === 'foto') { const f = FIGURAS[v.id]; if (!f) return null; b = { w: f.w, h: f.h, alt: f.alt, largo: f.largo, img: `media/figuras/${v.id}.webp`, partes: Object.fromEntries(f.partes.map(([k, n, x, y, d, l]) => [k, { n, x, y, d, l }])) }; }
  else { const f = ESQUEMAS[v.v]; if (!f) return null; const c = { ...v }, e = f(c, op); b = { ...e, nomes: v.nomes ?? c.nomes, partes: Object.fromEntries(Object.entries(e.partes || {}).map(([k, [x, y, n, d, l]]) => [k, { n, x: x / e.w, y: y / e.h, d, l }])) }; }
  if (v.so) b.partes = Object.fromEntries(Object.entries(b.partes).filter(([k]) => v.so.includes(k)));
  for (const [k, p] of Object.entries(b.partes)) { if (v.lg && OBJETOS[k]) p.n = nomeObjeto(k, v.lg); if (v.rot?.[k] != null) p.n = v.rot[k]; }
  return b;
}
export const nomeParte = (v, chave) => v.rot?.[chave] ?? base(v)?.partes[chave]?.n ?? chave;

/** Opção com imagem: «img:apple» ou «img:apple|texto por baixo». */
export const ehImagem = t => typeof t === 'string' && t.startsWith('img:');
export const partesImagem = t => { const [id, leg] = t.slice(4).split('|'); return { id, leg }; };
/** O que se lê ou escreve em vez da imagem. */
export const semImagem = (t, lg = 'pt') => { if (!ehImagem(t)) return t; const { id, leg } = partesImagem(t); return leg || nomeObjeto(id, lg); };
export { FIGURAS, OBJETOS, ESQUEMAS };
