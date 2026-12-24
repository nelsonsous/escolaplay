// Plano do 2.º período: o que há para aprender, por ano e disciplina.
// Carrega no arranque (é leve); as lições e os exercícios de cada unidade vivem em
// conteudo/<ano>/<disciplina>/<unidade>.js e só são lidos quando fazem falta.
//
// u(id, título, resumo, semana, extras) — semana 1..11 do período; extras: {lab, video}
// r(id, título, resumo, extras) — revisão do 1.º período: igual às outras, mas sem semana e fora das metas do 2.º período

const u = (id, titulo, resumo, semana, extras = {}) => ({ id, titulo, resumo, semana, ...extras });
const r = (id, titulo, resumo, extras = {}) => ({ id, titulo, resumo, semana: 0, rev: true, ...extras });

export const PERIODO = {
  inicio: '2027-01-04',
  fim: '2027-03-19',
  pausas: [['2027-02-08', '2027-02-10', 'Carnaval']],
};

export const PLANO = {
  3: [
    { id: 'mat', nome: 'Matemática', unidades: [
      u('numeros', 'Números até 10 000', 'Ler, compor e comparar números grandes com blocos.', 1, { lab: 'blocos' }),
      u('multiplicar', 'Multiplicar é juntar grupos', 'Grupos iguais, filas e colunas.', 1, { lab: 'matrizes', video: 'multiplicar' }),
      u('tabuadas-6-7', 'Tabuadas do 6 e do 7', 'Partir a conta em pedaços fáceis.', 2, { lab: 'matrizes' }),
      u('tabuadas-8-9', 'Tabuadas do 8 e do 9', 'O dobro do dobro e o truque do 10.', 3, { lab: 'matrizes' }),
      u('dividir', 'Dividir: repartir e agrupar', 'Repartir por igual, fazer grupos e ver o que sobra.', 4, { lab: 'partilha', video: 'dividir' }),
      u('fracoes', 'Frações: partes iguais', 'Metades, terços, quartos e outras fatias.', 5, { lab: 'fracoes', video: 'fracoes' }),
      u('horas', 'Horas, minutos e duração', 'Ler o relógio e saber quanto tempo passou.', 6, { lab: 'relogio', video: 'relogio' }),
      u('comparar-fracoes', 'Comparar frações', 'Qual é a fatia maior? E quando são iguais?', 7, { lab: 'fracoes' }),
      u('medidas', 'Comprimento e perímetro', 'Medir, converter e dar a volta à figura.', 8, { lab: 'perimetro' }),
      u('graficos', 'Tabelas e gráficos', 'Contar, organizar e ler gráficos.', 8, { lab: 'grafico' }),
      u('angulos-poligonos', 'Ângulos e polígonos', 'Aberturas, lados e vértices.', 9, { lab: 'angulos' }),
      u('igualdades', 'Sequências e igualdades', 'Descobrir a regra e equilibrar a balança.', 9, { lab: 'balanca' }),
      u('solidos', 'Sólidos e planificações', 'Faces, arestas, vértices e caixas que se abrem.', 10, { lab: 'solidos' }),
      u('problemas', 'Problemas passo a passo', 'Desenhar o problema com barras antes de fazer contas.', 11),
    ], revisoes: [
      r('rev-numeros', 'Números, ordinais e romanos', 'Ler números até aos milhares, pôr por ordem e escrever à romana.'),
      r('rev-contas', 'Somar e subtrair com truques', 'Caminhos curtos para fazer a conta e provar que está certa.'),
      r('rev-calendario', 'O calendário', 'Dias, semanas, meses e anos bissextos.'),
    ] },
    { id: 'port', nome: 'Português', unidades: [
      u('nomes-determinantes', 'Nomes e determinantes', 'O nome das coisas e as palavras que o acompanham.', 1),
      u('adjetivos', 'Adjetivos e graus', 'Dizer como são as pessoas e as coisas.', 2),
      u('verbos', 'Verbos: ontem, hoje e amanhã', 'Presente, pretérito perfeito e futuro.', 3, { video: 'verbos' }),
      u('ortografia', 'Sons que enganam', 'ão ou am, s ou z, x ou ch.', 4),
      u('familia-palavras', 'Famílias de palavras', 'Palavras parentes, sinónimos e antónimos.', 5),
      u('ler-historias', 'Ler e compreender histórias', 'Quem, onde, quando e porquê.', 6),
      u('escrever-historias', 'Escrever uma história', 'Do plano ao texto, uma frase de cada vez.', 7, { lab: 'dados', video: 'historia' }),
      u('ler-informar', 'Textos que informam', 'Notícia, carta, receita e cartaz.', 8),
      u('pontuacao-dialogo', 'Pontuação e diálogo', 'Pausas, perguntas e falas com travessão.', 9),
      u('adverbios-quantificadores', 'Advérbios e quantificadores', 'Como, quando, onde e quantos.', 10),
    ], revisoes: [
      r('rev-silabas', 'Sílabas e acentos', 'Dividir palavras, achar a sílaba mais forte e mudar de linha.'),
      r('rev-poema-bd', 'Poema e banda desenhada', 'Versos, rimas, vinhetas e balões.'),
    ] },
    { id: 'em', nome: 'Estudo do Meio', unidades: [
      u('digestao', 'A viagem da comida', 'O sistema digestivo, da boca ao intestino.', 1, { lab: 'corpo', video: 'digestao' }),
      u('respirar-circular', 'Respirar e circular', 'Pulmões, coração e sangue a trabalhar juntos.', 2, { lab: 'corpo' }),
      u('relevo-rios', 'Serras, vales e rios', 'As formas da terra e o caminho da água.', 4, { lab: 'relevo', video: 'relevo' }),
      u('seres-vivos', 'Seres vivos e ambiente', 'O que precisam para viver e quem come quem.', 5, { lab: 'cadeia' }),
      u('luz-materiais', 'Luz, sombra e materiais', 'O que deixa passar a luz e o que faz sombra.', 7, { lab: 'luz' }),
      u('orientacao', 'Pontos cardeais e mapas', 'Encontrar o norte e ler uma planta.', 8, { lab: 'bussola' }),
      u('passado', 'O passado e a linha do tempo', 'Décadas, séculos e pistas de outros tempos.', 9),
      u('ambiente', 'Cuidar do ambiente', 'O que muda na natureza e o que podemos fazer.', 10),
    ] },
    { id: 'ing', nome: 'Inglês', unidades: [
      u('home', 'At home', 'Divisões da casa, móveis e onde estão as coisas.', 2, { lab: 'casa' }),
      u('family', 'My family', 'Falar da família e descrever pessoas.', 4),
      u('clothes', 'Clothes', 'A roupa, as cores e o que tenho vestido.', 6),
      u('food-farm', 'Food and farm animals', 'Comida, animais da quinta e gostos.', 8),
      u('can-do', 'I can do it!', 'Ações, desportos e o que sei fazer.', 10),
    ] },
  ],

  7: [
    { id: 'mat', nome: 'Matemática', unidades: [
      u('racionais', 'Números racionais', 'Somar, subtrair e multiplicar com sinais, sem tropeçar.', 1),
      u('expressoes', 'Expressões algébricas', 'Letras no lugar de números e como as simplificar.', 2),
      u('equacoes', 'Equações do 1.º grau', 'Manter a balança em equilíbrio até isolar o x.', 3, { lab: 'balanca', video: 'equacoes' }),
      u('funcoes', 'Funções', 'Tabela, gráfico e expressão da mesma história.', 5, { lab: 'funcoes' }),
      u('proporcionalidade', 'Proporcionalidade direta', 'A constante que nunca muda.', 6, { lab: 'funcoes', video: 'proporcional' }),
      u('angulos', 'Ângulos e retas paralelas', 'Uma reta corta duas e aparecem ângulos iguais.', 7, { lab: 'retas' }),
      u('poligonos', 'Polígonos e quadriláteros', 'Soma dos ângulos, propriedades e áreas.', 8, { lab: 'poligonos' }),
      u('semelhanca', 'Figuras semelhantes', 'Mesma forma, outro tamanho: a razão de semelhança.', 9, { lab: 'semelhanca' }),
      u('dados', 'Média, mediana e gráficos', 'Resumir dados e desconfiar de gráficos.', 10),
      u('probabilidades', 'Probabilidades', 'O que a frequência relativa nos diz ao fim de muitas vezes.', 11, { lab: 'lancar' }),
    ], revisoes: [
      r('rev-inteiros', 'Números inteiros', 'Positivos, negativos, parênteses e a ordem das operações.'),
      r('rev-potencias', 'Potências e notação científica', 'Escrever e comparar números enormes sem contar zeros.'),
      r('rev-percentagens', 'Frações e percentagens', 'Parte de um todo, descontos e aumentos.'),
    ] },
    { id: 'cn', nome: 'Ciências Naturais', unidades: [
      u('deriva-placas', 'Dos continentes às placas', 'Wegener, os fundos oceânicos e a tectónica de placas.', 1, { lab: 'placas', video: 'placas' }),
      u('limites-placas', 'Limites, dobras e falhas', 'O que acontece onde as placas se encontram.', 3, { lab: 'placas' }),
      u('vulcanismo', 'Vulcanismo', 'Magma, tipos de erupção e formas de vulcão.', 5, { lab: 'vulcao', video: 'vulcoes' }),
      u('sismos', 'Sismos', 'Hipocentro, epicentro, magnitude e intensidade.', 7, { lab: 'sismo', video: 'sismos' }),
      u('interior-terra', 'O interior da Terra', 'Camadas, pistas e temperaturas até ao núcleo.', 8, { lab: 'interior' }),
      u('rochas', 'Rochas magmáticas e metamórficas', 'Granito, basalto, xisto, mármore e o ciclo das rochas.', 9, { lab: 'rochas' }),
    ], revisoes: [
      r('rev-sedimentares', 'Rochas sedimentares', 'Da rocha partida ao arenito: a história de um grão de areia.', { lab: 'rochas' }),
    ] },
    { id: 'fq', nome: 'Físico-Química', unidades: [
      u('terra-lua', 'Terra e Lua', 'Dia e noite, estações do ano, fases da Lua e eclipses.', 1, { lab: 'lua', video: 'lua' }),
      u('gravidade', 'Gravidade, massa e peso', 'Porque é que pesas menos na Lua.', 2, { lab: 'gravidade' }),
      u('substancias-misturas', 'Substâncias e misturas', 'Pura para um químico não é pura para um anúncio.', 3),
      u('solucoes', 'Soluções e concentração', 'Soluto, solvente e quantos gramas por litro.', 4, { lab: 'solucoes' }),
      u('estados', 'Estados físicos da matéria', 'Partículas, fusão, ebulição e gráficos de aquecimento.', 6, { lab: 'particulas', video: 'particulas' }),
      u('massa-volumica', 'Massa volúmica', 'Porque é que uns corpos flutuam e outros vão ao fundo.', 7, { lab: 'densidade' }),
      u('separacao', 'Separar misturas', 'Escolher a técnica certa para cada mistura.', 8, { lab: 'separacao' }),
      u('transformacoes', 'Transformações físicas e químicas', 'Quando nasce uma substância nova.', 9, { lab: 'quimica' }),
    ], revisoes: [
      r('rev-universo', 'O Universo e as distâncias', 'Estrelas, galáxias, unidades astronómicas e anos-luz.', { lab: 'universo' }),
      r('rev-sistema-solar', 'O Sistema Solar', 'Planetas rochosos e gasosos, e como se movem.', { lab: 'sistema' }),
    ] },
    { id: 'geo', nome: 'Geografia', unidades: [
      u('coordenadas', 'Localizar na Terra', 'Latitude, longitude e mapas.', 1, { lab: 'globo' }),
      u('tempo-clima', 'Estado do tempo e clima', 'Temperatura, precipitação e gráficos termopluviométricos.', 3, { lab: 'clima', video: 'clima' }),
      u('climas-biomas', 'Climas e biomas', 'Da floresta equatorial à tundra.', 5, { lab: 'globo' }),
      u('relevo', 'O relevo da Terra', 'Montanhas, planaltos, planícies e perfis.', 7, { lab: 'relevo' }),
      u('rios-litoral', 'Rios e litoral', 'Bacias hidrográficas, arribas, estuários e deltas.', 9, { lab: 'relevo' }),
    ], revisoes: [
      r('rev-paisagens', 'Paisagens, continentes e oceanos', 'Observar uma paisagem e situá-la no planisfério.'),
    ] },
    { id: 'hist', nome: 'História', unidades: [
      u('atenas', 'Atenas e a democracia', 'Quem decidia, quem ficava de fora e como se votava.', 1, { lab: 'acropole', video: 'atenas' }),
      u('cultura-grega', 'Cultura grega', 'Deuses, teatro, filosofia e jogos.', 3, { lab: 'acropole' }),
      u('roma', 'O Império Romano', 'Como uma cidade governou um mar inteiro.', 5, { lab: 'roma', video: 'roma' }),
      u('romanizacao', 'A romanização', 'Estradas, latim e leis na Península Ibérica.', 7, { lab: 'roma' }),
      u('cristianismo', 'O cristianismo e o fim do império', 'Uma religião nova num império em crise.', 9),
    ], revisoes: [
      r('rev-tempo', 'O tempo na História', 'Séculos, a.C. e d.C., frisos e fontes.'),
    ] },
    { id: 'port', nome: 'Português', unidades: [
      u('texto-narrativo', 'Texto narrativo', 'Narrador, ação, personagens, espaço e tempo.', 1),
      u('funcoes-sintaticas', 'Funções sintáticas', 'O papel de cada grupo na frase.', 2),
      u('texto-poetico', 'Texto poético', 'Versos, rima e recursos expressivos.', 3),
      u('verbos-modos', 'Tempos e modos verbais', 'Do indicativo ao conjuntivo.', 4),
      u('texto-dramatico', 'Texto dramático', 'Atos, cenas, falas e indicações cénicas.', 5),
      u('oracoes', 'Orações', 'Coordenadas, subordinadas e como as distinguir.', 6),
      u('escrita', 'Resumir e dar opinião', 'Escrever com ordem, argumentos e conectores.', 8),
      u('classes-palavras', 'Classes de palavras', 'Arrumar cada palavra na sua gaveta.', 9),
    ], revisoes: [
      r('rev-verbos-passiva', 'Subclasses do verbo e voz passiva', 'O que o verbo pede a seguir e como virar a frase.'),
      r('rev-palavras', 'Formação de palavras e vírgula', 'Prefixos, sufixos, compostos e pausas no sítio certo.'),
      r('rev-textos', 'Textos não literários', 'Notícia, biografia, texto expositivo e de opinião.'),
    ] },
    { id: 'ing', nome: 'Inglês', unidades: [
      u('past-simple', 'Past simple', 'Contar o que aconteceu.', 1),
      u('comparatives', 'Comparatives and superlatives', 'Bigger, better, the best.', 3),
      u('future-plans', 'Plans and predictions', 'Going to, will e planos para o futuro.', 5),
      u('food-health', 'Food and health', 'Some, any, much, many e conselhos com should.', 7),
      u('places', 'Around town', 'Serviços, direções e preposições de lugar.', 9),
    ], revisoes: [
      r('rev-about-me', 'All about me', 'Be, have got, passatempos e perguntas sobre ti.'),
    ] },
    { id: 'fr', nome: 'Francês', unidades: [
      u('famille', 'Ma famille', 'Família, descrição e possessivos.', 1),
      u('quotidien', 'Ma journée', 'As horas, a rotina e os verbos pronominais.', 3),
      u('loisirs', 'Mes loisirs', 'Gostos, tempos livres e negação.', 5),
      u('nourriture', 'À table !', 'Comida, partitivos e pedir num café.', 7),
      u('maison-ville', 'Chez moi et en ville', 'A casa, a cidade e onde fica cada coisa.', 9),
    ], revisoes: [
      r('rev-bonjour', 'Bonjour !', 'Cumprimentar, contar até 30, dias, meses e cores.'),
      r('rev-verbes', 'Être, avoir et -er', 'Os verbos de todos os dias no presente.'),
    ] },
  ],
};

export const DISCIPLINAS = ano => PLANO[ano] || [];
/** Revisões do 1.º período de uma disciplina. */
export const revisoes = (ano, disc) => DISCIPLINAS(ano).find(d => d.id === disc)?.revisoes || [];
export const unidade = (ano, disc, id) => [...DISCIPLINAS(ano).find(d => d.id === disc)?.unidades || [], ...revisoes(ano, disc)].find(x => x.id === id);
/** Unidades do 2.º período; com «rev», também as revisões do 1.º, no fim da lista. */
export const todasUnidades = (ano, rev = false) => {
  const de = k => DISCIPLINAS(ano).flatMap(d => (d[k] || []).map(x => ({ ...x, disc: d.id, discNome: d.nome, ano })));
  return rev ? [...de('unidades'), ...de('revisoes')] : de('unidades');
};
