// Exemplos de app/ui/documentos.js: teste e catálogo para quem escreve o conteúdo.
export default [
  // doc: fonte histórica {n, titulo, texto, fonte, nota}
  { v: 'doc', n: 1, titulo: 'O porto de Atenas', texto: '«A nossa terra dá pouco, mas pelo mar chegam-nos **trigo**, madeira e metais de muitas regiões.»', fonte: 'Texto escrito para treino, inspirado em autores gregos.', nota: 'Metrópole: a cidade que funda uma colónia.' },
  // dialogo: falas [[quem, texto]], lg
  { v: 'dialogo', lg: 'fr', falas: [['Léa', 'Bonjour ! Comment tu t’appelles ?'], ['Noé', 'Je m’appelle Noé. Et toi ?'], ['Léa', 'Moi, c’est Léa. Quel âge as-tu ?'], ['Noé', 'J’ai douze ans.']] },
  // mensagem: {de, para, assunto?, texto, hora?, lg}; com assunto é correio eletrónico, sem assunto é telemóvel
  { v: 'mensagem', de: 'Sam', para: 'Kim', texto: 'Hi! Are you going to the park this afternoon?', hora: '15:20', lg: 'en' },
  { v: 'mensagem', de: 'gil@exemplo.pt', para: 'rita@exemplo.pt', assunto: 'Trabalho de grupo', texto: 'Olá, Rita!\nPodemos juntar-nos na quinta-feira?\n- eu levo as imagens\n- tu levas o texto' },
  // cartao: {titulo, campos [[nome, valor]], avatar, lg}
  { v: 'cartao', titulo: 'Student card', campos: [['Name', 'Ben'], ['Age', '12'], ['From', 'Ireland'], ['Hobbies', 'swimming, chess']], avatar: 'coruja', lg: 'en' },
  // ementa: {titulo, seccoes [[nome, [[prato, preço]]]], lg}
  { v: 'ementa', titulo: 'Le Petit Jardin', seccoes: [['Entrées', [['Soupe de légumes', '4 €'], ['Salade verte', '3,50 €']]], ['Plats', [['Poulet avec des frites', '9 €'], ['Poisson et riz', '10 €']]], ['Desserts', [['Mousse au chocolat', '3 €']]]], lg: 'fr' },
  // horario: {titulo, cab, linhas, lg}; com mais de 3 colunas desliza para o lado
  { v: 'horario', titulo: 'Piscina municipal', cab: ['Dia', 'Abre', 'Fecha'], linhas: [['segunda', '9:00', '20:00'], ['sábado', '10:00', '18:00']] },
  { v: 'horario', titulo: 'Trains', cab: ['Train', 'To', 'Departure', 'Arrival', 'Platform'], linhas: [['A12', 'Northfield', '08:15', '09:05', '2'], ['B7', 'Lake Town', '08:40', '10:00', '1']], lg: 'en' },
  // cartaz: {titulo, quando, onde, texto, preco, cor (0 a 5), lg}
  { v: 'cartaz', titulo: 'Feira do Livro', texto: 'Histórias, jogos e um autor para conversar contigo.', quando: 'sábado, das 10 h às 18 h', onde: 'biblioteca da escola', preco: 'Entrada livre', cor: 4 },
  // noticia: {jornal, data, titulo, lead, corpo, legenda, img (id de media/figuras), lg}
  { v: 'noticia', jornal: 'O Recreio', data: '3 de março', titulo: 'Alunos plantam uma horta', lead: 'O pátio tem agora alfaces, couves e morangos.', corpo: ['A ideia nasceu numa aula de Estudo do Meio.', 'Cada turma rega a horta um dia por semana.'], legenda: 'Um templo grego feito em maqueta.', img: 'templo-grego' },
  // receita: {titulo, ingredientes, passos, lg}
  { v: 'receita', titulo: 'Fruit salad', ingredientes: ['two apples', 'one banana', 'some orange juice'], passos: ['Wash the fruit.', 'Cut it into small pieces.', 'Add the juice and mix.'], lg: 'en' },
  // convite: {para, texto, data, hora, local, de}
  { v: 'convite', para: 'Querida Rita', texto: 'Vem à minha festa de anos!', data: '12 de maio', hora: '15 h', local: 'jardim da minha casa', de: 'Gil' },
  // carta: {local, saudacao, corpo [..], despedida, assinatura}
  { v: 'carta', local: 'Vila das Flores, 4 de junho', saudacao: 'Querida avó,', corpo: ['Escrevo-te para contar que já sei andar de bicicleta sem rodinhas.', 'No domingo vou mostrar-te!'], despedida: 'Um beijinho grande,', assinatura: 'Lia' },
  // bilhete: {titulo, campos, preco, lg} · etiqueta: {nome, preco, antes?}
  { v: 'bilhete', titulo: 'Cinéma Lumière', campos: [['Film', 'Le voyage'], ['Jour', 'samedi'], ['Heure', '14 h 30'], ['Salle', '2']], preco: '6 €', lg: 'fr' },
  { v: 'etiqueta', nome: 'T-shirt', antes: '£10', preco: '£7.50', lg: 'en' },
  // dicionario: {palavra, classe, defs [..], exemplo}
  { v: 'dicionario', palavra: 'banco', classe: 'nome masculino', defs: ['assento comprido para várias pessoas', 'instituição que guarda dinheiro'], exemplo: '«Sentei-me num banco do jardim.»' },
  // resumoCaixa: {sabes [..], aprendes [..]}
  { v: 'resumoCaixa', sabes: ['identificar o sujeito e o predicado'], aprendes: ['o complemento direto', 'o complemento indireto'] },
  // comoSeFaz: {titulo, passos [..]}
  { v: 'comoSeFaz', titulo: 'Descobrir o complemento direto', passos: ['Encontra o **verbo**.', 'Pergunta «o quê?» ou «quem?» depois do verbo.', 'Confirma: troca a resposta por **o, a, os, as**.'] },
  // criterios: {titulo?, linhas [[questão, pontos]], total}
  { v: 'criterios', linhas: [['1.1', '5'], ['1.2', '10'], ['2', '25'], ['3', '60']], total: 100 },
];
