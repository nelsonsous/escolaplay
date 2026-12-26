// Um cartão da lição, encolhido: serve o resumo, as folhas em papel e as dúvidas.
import { h, md, mdBlocos } from '../nucleo/util.js';
import { marca } from '../nucleo/voz.js';
import { ic, ouve } from './base.js';
import { visual } from './visuais.js';

const ROT = { truque: ['dica', 'Truque'], erro: ['quase', 'Cuidado'], exemplo: ['lapis', 'Exemplo'], compara: ['c_balanca', 'Não confundas'] };

/** Devolve nada para os cartões que só fazem sentido na lição (verifica e explora). */
export function pedaco(c, disc) {
  if (c.t === 'verifica' || c.t === 'explora') return null;
  const e = h('article.res.' + c.t, h('div.cab', h('h3', { html: md(c.titulo) }), ouve(() => [e])), ROT[c.t] ? h('span.rot', ic(ROT[c.t][0]), ROT[c.t][1]) : null);
  if (c.t === 'compara') e.append(h('div.duo', [c.a, c.b].map((x, k) => h('div', { style: { '--c': `var(--k${k + 1})` } }, h('h4', { html: md(x.titulo) }), h('div.corpo', { html: mdBlocos(x.corpo) }), x.visual ? visual(x.visual, { licao: true }) : null))));
  else if (c.t === 'tabela') e.append(...[c.visual ? visual(c.visual, { licao: true }) : null, h('div', visual({ v: 'tabela', cab: c.cab, linhas: c.linhas }))].filter(Boolean));
  else if (c.t === 'exemplo') e.append(...[c.visual ? visual(c.visual, { licao: true }) : null, h('ol.passos-p', c.passos.map(x => h('li', { html: mdBlocos(x) })))].filter(Boolean));
  else e.append(...[h('div.corpo', { html: mdBlocos(c.corpo) }), c.visual ? visual(c.visual, { licao: true }) : null].filter(Boolean));
  marca(e, disc); return e;
}
