// Exemplos de app/ui/esquemas/ceu.js: servem de teste e de catálogo para quem escreve o conteúdo.
export default [
  { v: 'diaNoite' }, { v: 'diaNoite', sol: 'dir', seta: false },
  { v: 'fasesLua' }, { v: 'fasesLua', sol: 'dir' },
  { v: 'luaVista', lista: ['nova', 'crescente', 'cheia', 'minguante'] }, { v: 'luaVista', lista: ['fina-crescente', 'gibosa-crescente', 'gibosa-minguante', 'fina-minguante'] },
  { v: 'eclipse', tipo: 'sol' }, { v: 'eclipse', tipo: 'lua' },
];
