// Onde estão os geradores do treino infinito (conteudo/geradores/GUIA.md). Cada ficheiro: export default { '<unidade>': [{ n: nível 1 a 3, g: s => exercício }, …] }
export const GERADORES = {
  '3-mat': () => import('./geradores/3-mat.js'), '3-port': () => import('./geradores/3-port.js'), '3-em': () => import('./geradores/3-em.js'), '3-ing': () => import('./geradores/3-ing.js'),
  '7-mat': () => import('./geradores/7-mat.js'), '7-cn': () => import('./geradores/7-cn.js'), '7-fq': () => import('./geradores/7-fq.js'), '7-geo': () => import('./geradores/7-geo.js'), '7-hist': () => import('./geradores/7-hist.js'),
  '7-port': () => import('./geradores/7-port.js'), '7-ing': () => import('./geradores/7-ing.js'), '7-fr': () => import('./geradores/7-fr.js'),
};
