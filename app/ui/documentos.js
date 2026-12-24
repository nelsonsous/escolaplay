// Documentos e objetos do dia a dia em HTML (diálogos, bilhetes, horários, fontes históricas…). Cada um recebe o visual e devolve um elemento.
// CAMPOS diz ao validador o que não pode faltar. Exemplos de todos: testes/exemplos/documentos.js.
import { h, md, mdBlocos, num } from '../nucleo/util.js';

export const CAMPOS = {
  doc: ['texto'], dialogo: ['falas'], mensagem: ['de', 'texto'], cartao: ['campos'], ementa: ['seccoes'], horario: ['linhas'], cartaz: ['titulo'], noticia: ['titulo', 'corpo'],
  receita: ['titulo', 'ingredientes', 'passos'], convite: ['texto', 'data'], carta: ['saudacao', 'corpo', 'assinatura'], bilhete: ['titulo', 'campos'], etiqueta: ['preco'],
  dicionario: ['palavra', 'defs'], resumoCaixa: ['sabes', 'aprendes'], comoSeFaz: ['passos'], criterios: ['linhas'],
};

/** Folha de um documento; a língua vai para o elemento, para a voz ler bem. */
const folha = (tipo, lg, ...f) => {
  const e = h(`div.doc.doc-${tipo}`, lg && lg !== 'pt' ? { lang: lg } : null, ...f);
  // em francês, o espaço antes de ? ! : ; não pode mudar de linha
  if (lg === 'fr') { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) n.data = n.data.replace(/ ([?!:;»])/g, '\u00a0$1'); }
  return e;
};
const t = (sel, x) => x == null || x === '' ? null : h(sel, { html: md(String(x)) });
const blocos = (sel, x) => x ? h(sel, { html: mdBlocos(x) }) : null;
const lista = (sel, l) => h(sel, l.map(x => t('li', x)));
const tabela = (cab, linhas, n = 0) => h('div.tab-rola', h('table.doc-tab' + (n > 3 ? '.doc-larga' : ''), n > 3 ? { style: `--n:${n}` } : null,
  cab ? h('thead', h('tr', cab.map(c => t('th', c) || h('th')))) : null,
  h('tbody', linhas.map(l => h('tr', l.map(c => t('td', typeof c === 'number' ? num(c) : c) || h('td')))))));
const par = (a, b) => h('div.doc-par', t('span.doc-rot', a), t('span.doc-val', b));
const PALAVRAS = {
  pt: { de: 'De', para: 'Para', assunto: 'Assunto', data: 'Dia', hora: 'Hora', local: 'Local', quando: 'Quando', onde: 'Onde', preco: 'Preço', sabes: 'Já sabes', aprendes: 'Agora aprendes', como: 'Como se faz', ing: 'Ingredientes', prep: 'Preparação', total: 'Total', questao: 'Questão', pontos: 'Pontos' },
  en: { de: 'From', para: 'To', assunto: 'Subject', quando: 'When', onde: 'Where', preco: 'Price', ing: 'Ingredients', prep: 'Method' },
  fr: { de: 'De', para: 'À', assunto: 'Objet', quando: 'Quand', onde: 'Où', preco: 'Prix', ing: 'Ingrédients', prep: 'Préparation' },
};
const P = (lg, k) => PALAVRAS[lg]?.[k] || PALAVRAS.pt[k];

export const DOCS = {
  doc: ({ n, titulo, texto, fonte, nota, lg }) => folha('fonte', lg,
    n != null || titulo ? h('p.doc-cab', n != null ? h('b.doc-num', `Doc. ${n}`) : null, t('span.doc-titulo', titulo)) : null,
    blocos('div.doc-texto', texto), t('p.doc-origem', fonte), t('p.doc-nota', nota)),
  dialogo: ({ falas, titulo, lg }) => {
    const quem = [...new Set(falas.map(f => f[0]))];
    return folha('conversa', lg, t('p.doc-titulo', titulo), falas.map(([q, x]) => { const i = quem.indexOf(q); return h(`div.doc-fala.doc-lado${i % 2}`, t('span.doc-quem', q), t('p.doc-balao', x)); }));
  },
  mensagem: ({ de, para, assunto, texto, hora, lg }) => assunto
    ? folha('correio', lg, h('div.doc-campos', par(P(lg, 'de') + ':', de), para ? par(P(lg, 'para') + ':', para) : null, par(P(lg, 'assunto') + ':', assunto)), blocos('div.doc-texto', texto))
    : folha('telemovel', lg, h('div.doc-topo', h('span.doc-inicial', { 'aria-hidden': 'true' }, [...String(de)][0]), t('b', de)), h('div.doc-ecra', blocos('div.doc-balao', texto), h('p.doc-hora', hora ? String(hora) : null, para ? h('span', `${P(lg, 'para')}: ${para}`) : null))),
  cartao: ({ titulo, campos, avatar, lg }) => folha('cartao', lg, t('p.doc-faixa', titulo),
    h('div.doc-ficha', avatar ? h('img.doc-foto', { src: `media/personagens/${avatar}.webp`, alt: '', width: 120, height: 120, loading: 'lazy' }) : null,
      h('div.doc-campos', campos.map(([a, b]) => par(a, b))))),
  ementa: ({ titulo, seccoes, lg }) => folha('ementa', lg, t('p.doc-titulo', titulo),
    seccoes.map(([nome, itens]) => h('div.doc-seccao', t('p.doc-sec', nome), h('ul', itens.map(([a, b]) => h('li', t('span', a), h('i', { 'aria-hidden': 'true' }), t('b', b))))))),
  horario: ({ titulo, cab, linhas, lg }) => folha('horario', lg, t('p.doc-faixa', titulo), tabela(cab, linhas, (cab || linhas[0]).length)),
  cartaz: ({ titulo, quando, onde, texto, preco, cor, lg }) => {
    const e = folha('cartaz', lg, t('p.doc-titulo', titulo), t('p.doc-texto', texto),
      h('div.doc-campos', quando ? par(P(lg, 'quando'), quando) : null, onde ? par(P(lg, 'onde'), onde) : null), t('p.doc-preco', preco));
    if (cor != null) e.style.setProperty('--doc-cor', typeof cor === 'number' ? `var(--k${cor % 6 + 1})` : cor);
    return e;
  },
  noticia: ({ jornal, titulo, lead, corpo, legenda, img, data, lg }) => folha('noticia', lg,
    jornal || data ? h('p.doc-jornal', t('b', jornal), t('span', data)) : null, t('p.doc-titulo', titulo), t('p.doc-lead', lead),
    img ? h('figure', h('img', { src: `media/figuras/${img}.webp`, alt: legenda || '', loading: 'lazy' }), t('figcaption', legenda)) : null,
    blocos('div.doc-texto', [corpo].flat().join('\n')), img ? null : t('p.doc-origem', legenda)),
  receita: ({ titulo, ingredientes, passos, lg }) => folha('receita', lg, t('p.doc-titulo', titulo),
    t('p.doc-sec', P(lg, 'ing')), lista('ul.doc-ing', ingredientes), t('p.doc-sec', P(lg, 'prep')), lista('ol.doc-passos', passos)),
  convite: ({ para, texto, data, hora, local, de, lg }) => folha('convite', lg, t('p.doc-titulo', para), blocos('div.doc-texto', texto),
    h('div.doc-campos', data ? par(P('pt', 'data'), data) : null, hora ? par(P('pt', 'hora'), hora) : null, local ? par(P('pt', 'local'), local) : null), t('p.doc-assina', de)),
  carta: ({ local, saudacao, corpo, despedida, assinatura, lg }) => folha('carta', lg, t('p.doc-local', local), t('p.doc-saudacao', saudacao),
    [corpo].flat().map(x => t('p.doc-paragrafo', x)), t('p.doc-despedida', despedida), t('p.doc-assina', assinatura)),
  bilhete: ({ titulo, campos, preco, lg }) => folha('bilhete', lg,
    h('div.doc-corpo', t('p.doc-titulo', titulo), h('div.doc-campos', campos.map(([a, b]) => par(a, b)))),
    preco ? h('div.doc-talao', t('span.doc-rot', P(lg, 'preco')), t('b', preco)) : null),
  etiqueta: ({ nome, preco, antes, lg }) => folha('etiqueta', lg, t('p.doc-titulo', nome), antes ? h('s', antes) : null, t('p.doc-preco', preco)),
  dicionario: ({ palavra, classe, defs, exemplo, lg }) => folha('dicionario', lg,
    h('p.doc-entrada', t('b', palavra), t('i', classe)), lista('ol', [defs].flat()), t('p.doc-exemplo', exemplo)),
  resumoCaixa: ({ sabes, aprendes }) => folha('resumo', null,
    [['sabes', sabes, '✓'], ['aprendes', aprendes, '★']].map(([k, l, m]) => h(`div.doc-${k}`, h('p.doc-sec', h('span', { 'aria-hidden': 'true' }, m), ' ', P('pt', k)), lista('ul', l)))),
  comoSeFaz: ({ titulo, passos, lg }) => folha('como', lg,
    h('p.doc-faixa', t('span.doc-sec', P('pt', 'como')), t('span.doc-titulo', titulo)), lista('ol.doc-passos', passos)),
  criterios: ({ titulo, linhas, total }) => folha('criterios', null, t('p.doc-faixa', titulo || 'Cotações'),
    tabela([P('pt', 'questao'), P('pt', 'pontos')], [...linhas, ...(total != null ? [[`**${P('pt', 'total')}**`, `**${total}**`]] : [])])),
};
