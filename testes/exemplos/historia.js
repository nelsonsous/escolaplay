// Exemplos de app/ui/esquemas/historia.js: teste e catálogo para quem escreve o conteúdo.
export default [
  // friso: cronologia à escala. de/ate (negativo = a.C.), passo, marcos [[ano, texto]], epocas [[de, ate, texto]], esconde ['m2']
  { v: 'friso', de: -800, ate: 200, passo: 100, marcos: [[-753, 'Fundação de Roma'], [-509, 'República'], [-27, 'Augusto imperador'], [117, 'Máxima extensão']] },
  { v: 'friso', de: -600, ate: -300, passo: 50, marcos: [[-508, 'Clístenes: democracia'], [-480, 'Salamina'], [-461, 'Péricles'], [-447, 'Pártenon'], [-429, 'Morre Péricles']], epocas: [[-500, -400, 'séc. V a.C.']], esconde: ['m3'] },
  { v: 'friso', de: 0, ate: 500, passo: 100, marcos: [[313, 'Édito de Milão'], [380, 'Religião oficial'], [395, 'Divisão do império'], [476, 'Queda do Ocidente']] },
  // seculos: régua para converter anos em séculos. anos [..], esconde: true tira os números romanos; numa legenda põem-se nos lugares ao lado dos anos
  { v: 'seculos', anos: [753, -27, 476] }, { v: 'seculos', anos: [-508, -429], esconde: true }, { v: 'seculos', anos: [1143, 1500, 1974] },
  // linhaVida (3.º ano): de, ate, hoje, marcos [[ano, texto]]
  { v: 'linhaVida', de: 1950, ate: 2040, hoje: 2026, marcos: [[1958, 'nasceu a avó'], [1985, 'nasceu o pai'], [2018, 'nasceu o Gil']] },
  { v: 'linhaVida', de: 1900, ate: 2040, marcos: [[1910, 'República'], [1974, '25 de Abril']] },
  // democracia: instituições de Atenas (partes: cidadaos, eclesia, bule, estrategos, magistrados, helieia)
  { v: 'democracia' },
  // instituicoes: caixas [[chave, nome, o que faz]], setas [[de, para, texto]]
  { v: 'instituicoes', caixas: [['comicios', 'comícios', 'assembleias de cidadãos'], ['magistrados', 'magistrados', 'governam durante um ano'], ['senado', 'senado', 'aconselha e controla as finanças']], setas: [[0, 1, 'elegem'], [2, 1, 'aconselha']] },
  { v: 'instituicoes', caixas: [['imperador', 'imperador', 'chefia o exército, a religião e as leis'], ['senado', 'senado', 'perde poder'], ['provincias', 'províncias', 'pagam impostos']], setas: [[0, 1, 'controla'], [0, 2, 'governa']] },
  // piramide: niveis [[nome, quem são]] do topo para a base, esconde ['n2']
  { v: 'piramide', niveis: [['ordem senatorial', 'grandes proprietários'], ['ordem equestre', 'comerciantes e banqueiros'], ['plebe', 'camponeses, artesãos e pequenos comerciantes'], ['escravos', 'sem liberdade nem direitos']] },
  { v: 'piramide', niveis: [['cidadãos', 'direitos políticos'], ['metecos', 'estrangeiros livres'], ['escravos', 'sem direitos']], esconde: ['n2'] },
  // quemVota: total e pinta (cidadãos)
  { v: 'quemVota', total: 100, pinta: 11 }, { v: 'quemVota', total: 20, pinta: 3 },
  // comparaCol: t [título A, título B], a [..], b [..], esconde ['b2']
  { v: 'comparaCol', t: ['Atenas', 'Esparta'], a: ['democracia', 'educação do corpo e da mente', 'comércio marítimo'], b: ['oligarquia, com dois reis', 'educação militar', 'agricultura'] },
  { v: 'comparaCol', t: ['politeísmo', 'monoteísmo'], a: ['vários deuses', 'religião romana'], b: ['um só Deus', 'cristianismo'], esconde: ['b2'] },
  // causas: causas [..], facto, efeitos [..], esconde ['c1', 'facto', 'e2']
  { v: 'causas', causas: ['solos pobres e montanhosos', 'proximidade do mar'], facto: 'Os atenienses viraram-se para o mar', efeitos: ['comércio marítimo', 'fundação de colónias'] },
  { v: 'causas', causas: ['conquista romana'], facto: 'Romanização', efeitos: ['latim', 'estradas e pontes'], esconde: ['e1'] },
  // expansao: etapas [[data, território]] da primeira para a última
  { v: 'expansao', etapas: [['séc. VIII a.C.', 'cidade de Roma'], ['séc. III a.C.', 'Península Itálica'], ['ano 117', 'todo o mar Mediterrâneo']] },
];
