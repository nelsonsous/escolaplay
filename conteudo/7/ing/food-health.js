const lunch = { v: 'noticia', lg: 'en', jornal: 'School Magazine', data: 'March', titulo: 'Healthy lunches', lead: 'Tomás used to buy crisps and a fizzy drink for lunch almost every day.', corpo: [
  "He often felt tired in the afternoon and couldn't concentrate. Last month, the school nurse gave him some simple advice: \"You should eat some vegetables, and you should drink a lot of water. You shouldn't skip breakfast.\"",
  "Now Tomás takes a box from home, usually with some rice or pasta, a little chicken or fish, some salad and a piece of fruit. He doesn't eat many sweets, but he still has some chocolate on Fridays. He says he has much more energy, and he enjoys cooking with his father at the weekend."] };
const menu = { v: 'ementa', lg: 'en', titulo: 'School canteen', seccoes: [['Main dishes', [['chicken and rice', '£3'], ['a bowl of vegetable soup', '£1.50']]], ['Extras', [['an apple', '50p'], ['a glass of orange juice', '£1']]]] };

export default {
  objetivos: [
    'Sei distinguir nomes contáveis de incontáveis.',
    'Consigo usar some, any, much, many e a lot of.',
    'Consigo dar conselhos com should e shouldn\'t.',
  ],
  licao: [
    { t: 'tabela', titulo: 'Comida e bebida', visual: menu, cab: ['English', 'Português'], linhas: [
      ['fruit', 'fruta'], ['vegetables', 'legumes'], ['rice', 'arroz'], ['bread', 'pão'], ['cheese', 'queijo'], ['butter', 'manteiga'], ['fizzy drink', 'refrigerante'], ['sweets', 'doces'], ['crisps', 'batatas fritas de pacote'], ['breakfast', 'pequeno-almoço']] },
    { t: 'compara', titulo: 'Contável ou incontável?', visual: { v: 'tabela', cab: ['Countable', 'Uncountable'], linhas: [['one egg, two eggs', 'some water'], ['an apple, three apples', 'some rice']] },
      a: { titulo: 'Countable', corpo: 'Dá para contar um a um. Tem plural e aceita *a / an*.\n*an egg, two apples, some carrots*' },
      b: { titulo: 'Uncountable', corpo: 'Não se conta diretamente. Não tem plural nem leva *a*.\n*water, rice, bread, milk, money, advice*' } },
    { t: 'texto', titulo: 'some e any', visual: { v: 'dialogo', lg: 'en', falas: [['Ana', 'Is there any milk?'], ['Dad', "No, there isn't any milk. But there is some juice."], ['Ana', 'Can I have some, please?']] },
      corpo: '**some**: frases afirmativas.\n*There is some milk.*\n**any**: negativas e perguntas.\n*There isn\'t any milk.*\n*Are there any eggs?*\nAo oferecer ou pedir usa-se **some**: *Would you like some juice?*' },
    { t: 'tabela', titulo: 'Quantidades', visual: { v: 'frase', partes: [['How many', 'contáveis'], ['eggs?', 'plural'], ['How much', 'incontáveis'], ['milk?', 'sem plural']] }, cab: ['Expressão', 'Com', 'Exemplo'], linhas: [
      ['many', 'contáveis', 'How many apples?'], ['much', 'incontáveis', 'How much water?'], ['a lot of', 'os dois', 'a lot of fruit'], ['a few', 'contáveis', 'a few nuts'], ['a little', 'incontáveis', 'a little oil']] },
    { t: 'truque', titulo: 'Conta a embalagem', visual: { v: 'receita', lg: 'en', titulo: 'Simple soup', ingredientes: ['two carrots', 'a glass of milk', 'a slice of bread'], passos: ['Cut the carrots.', 'Cook them in water.', 'Add the milk and mix.'] },
      corpo: 'Para contar um incontável, conta o que o contém:\n*a **glass of** water*\n*a **slice of** bread*\n*a **bowl of** soup*\n*a **bar of** chocolate*\n*a **tin of** sardines*' },
    { t: 'exemplo', titulo: 'Dar um conselho', visual: { v: 'analise', partes: [['You', 'sujeito'], ['should', 'conselho'], ['sleep', 'verbo base'], ['more.', 'quanto']], mostra: true }, passos: [
      'Problema: *I always feel tired.*', 'Conselho positivo: *You **should** sleep more.*', 'Conselho negativo: *You **shouldn\'t** drink a lot of fizzy drinks.*', 'Depois de **should** vem a base, sem *to*, e é igual para todas as pessoas.'] },
    { t: 'exemplo', titulo: 'Ler uma lista de compras', visual: { v: 'tabela', cab: ['Food', 'In the fridge'], linhas: [['eggs', '6'], ['cheese', 'a lot'], ['tomatoes', 'none']] }, passos: [
      'Há ovos? *Yes, there are **some** eggs.*', 'Há queijo? *There is **a lot of** cheese.*', 'Há tomates? *There aren\'t **any** tomatoes.*', 'Conselho: *We **should** buy some tomatoes.*'] },
    { t: 'verifica', q: 'Que expressão completa: «How ___ sugar do you want?»', visual: { v: 'dialogo', lg: 'en', falas: [['Gran', 'Tea? How ___ sugar do you want?'], ['Ben', 'Just a little, please.']] }, ops: ['many', 'much', 'a few'], certa: 1,
      porque: '**Sugar** é incontável, por isso pergunta-se **how much**.' },
    { t: 'erro', titulo: 'an advice, two breads', corpo: '**Bread** e **advice** são incontáveis em inglês.\nDiz *some bread* ou *two slices of bread*, *some advice* ou *a piece of advice*.' },
  ],
  exercicios: [
    { tipo: 'grupos', n: 1, voz: 'en', q: 'Contável ou incontável?', grupos: ['Countable', 'Uncountable'], itens: [['egg', 0], ['water', 1], ['banana', 0], ['rice', 1], ['carrot', 0], ['milk', 1]],
      porque: 'Experimenta pôr um número antes: *two eggs* resulta, *two rices* não.' },
    { tipo: 'mc', n: 1, voz: 'en', q: 'Completa: «There isn\'t ___ butter in the fridge.»', visual: { v: 'tabela', cab: ['In the fridge', ''], linhas: [['milk', 'yes'], ['eggs', 'yes'], ['butter', 'no']] }, ops: ['any', 'some', 'many'], certa: 0,
      porque: 'A frase é negativa (**isn\'t**): usa-se **any**. *Many* não serve porque *butter* é incontável.' },
    { tipo: 'vf', n: 1, voz: 'en', q: 'Ouve. A pessoa diz que muito sal faz bem.', ouvir: "You shouldn't eat a lot of salt.", certa: false,
      porque: 'Ouve a negativa **shouldn\'t**: é um conselho para **não** comer muito sal.' },
    { tipo: 'pares', n: 1, voz: 'en', q: 'Liga a porção ao alimento.', pares: [['a slice of', 'bread'], ['a glass of', 'water'], ['a bar of', 'chocolate'], ['a bowl of', 'soup'], ['a tin of', 'sardines']],
      porque: 'Cada expressão é a porção habitual: pão às fatias, chocolate em tablete, sardinhas em lata.' },
    { tipo: 'escreve', n: 1, voz: 'en', q: 'Completa: «How ___ oranges are there?»', visual: { v: 'receita', lg: 'en', titulo: 'Orange juice', ingredientes: ['… oranges', 'a little sugar'], passos: ['Cut the oranges.', 'Squeeze them.'] }, certas: ['many'],
      porque: '**Oranges** é contável e está no plural: **how many**.' },
    { tipo: 'toca', n: 1, voz: 'en', q: 'Toca na palavra que mostra que é um conselho.', visual: { v: 'analise', lg: 'en', partes: [['Tomás', 'subject'], ['should', 'modal'], ['drink', 'verb'], ['water.', 'what']] }, certa: 'p2',
      porque: '**Should** serve para aconselhar. A seguir vem o verbo na forma base: *drink*.' },
    { tipo: 'mc', n: 2, voz: 'en', q: 'Olha para a tabela. O que é preciso comprar?', visual: { v: 'tabela', cab: ['Food', 'In the fridge'], linhas: [['eggs', '6'], ['cheese', 'a lot'], ['tomatoes', 'none']] }, ops: ['Eggs', 'Tomatoes', 'Cheese'], certa: 1,
      porque: 'Só falta o que diz **none** (nenhum): *There aren\'t any tomatoes.*' },
    { tipo: 'mc', n: 2, voz: 'en', q: 'Ofereces uma bebida a uma visita. Que pergunta soa natural?', visual: menu, ops: ['Would you like any juice some?', 'Would you like some juice?', 'Would you like a juices?'], certa: 1,
      porque: 'Numa **oferta** espera-se um sim, por isso usa-se **some**, mesmo sendo pergunta.' },
    { tipo: 'lacunas', n: 2, voz: 'en', q: 'Completa a frase de acordo com a receita.', visual: { v: 'receita', lg: 'en', titulo: 'Salad', ingredientes: ['3 or 4 nuts', 'one spoon of oil', 'no salt'], passos: ['Mix everything.'] }, frase: 'I eat ___ few nuts and use a ___ oil, but I don\'t add ___ salt.', certas: ['a', 'little', 'any'], banco: ['a', 'little', 'any', 'many', 'few'],
      porque: '*Nuts* é contável: **a few**. *Oil* é incontável: **a little**. Negativa sem sal nenhum: **any**.' },
    { tipo: 'mc', n: 2, voz: 'en', q: 'Qual é o melhor conselho?', visual: { v: 'dialogo', lg: 'en', falas: [['Mia', "I've got a terrible headache."], ['Gil', 'What did you do today?'], ['Mia', 'I looked at a screen for five hours.']] }, ops: ['You should play more video games.', "You shouldn't drink any water.", 'You should take a break.'], certa: 2,
      porque: 'O problema é o tempo ao ecrã. **Take a break** (fazer uma pausa) responde a isso.' },
    { tipo: 'mc', n: 2, voz: 'en', q: 'Como se sentia Tomás antes de mudar o almoço?', visual: lunch, ops: ['Full of energy', 'Tired in the afternoon', 'Hungry at night'], certa: 1,
      porque: 'O texto diz «He often felt tired in the afternoon and couldn\'t concentrate».' },
    { tipo: 'vf', n: 2, voz: 'en', q: '«Tomás never eats chocolate now.»', visual: lunch, certa: false,
      porque: 'Ele ainda come: «he still has some chocolate on Fridays».' },
    { tipo: 'multi', n: 3, voz: 'en', q: 'Quais são os dois conselhos que a enfermeira deu?', visual: lunch, ops: ['Eat some vegetables.', 'Stop eating bread.', "Don't skip breakfast.", 'Cook every evening.'], certas: [0, 2],
      porque: 'Lê só o que está entre aspas. Cozinhar aparece no texto, mas não é um conselho da enfermeira.' },
    { tipo: 'ordena', n: 3, voz: 'en', q: 'Ordena as palavras para fazer uma pergunta.', itens: ['How much', 'water', 'should', 'you', 'drink', 'every day?'],
      porque: 'Primeiro a quantidade com o nome, depois **should** antes do sujeito e o verbo na base.' },
    { tipo: 'escreve', n: 3, voz: 'en', q: 'Dá um conselho: «You ___ skip breakfast. It is a bad idea.»', visual: { v: 'frase', partes: [['You', 'sujeito'], ['___', 'conselho'], ['skip', 'verbo base'], ['breakfast.', 'o quê']] }, certas: ["shouldn't", 'should not', 'should never'],
      porque: '**It is a bad idea** pede um conselho negativo: **shouldn\'t** + base.' },
    { tipo: 'multi', n: 3, voz: 'en', q: 'Quais são as duas frases certas?', ops: ['She gave me some good advice.', 'I need two breads.', 'There are a lot of vegetables.', 'How many money have you got?'], certas: [0, 2],
      porque: '*Advice*, *bread* e *money* são incontáveis: não têm plural nem levam *many*. *A lot of* serve com plurais.' },
    { tipo: 'grupos', n: 3, voz: 'en', q: '**How much** ou **How many**?', grupos: ['How much', 'How many'], itens: [['pasta', 0], ['sandwiches', 1], ['fruit juice', 0], ['potatoes', 1], ['money', 0], ['glasses of milk', 1]],
      porque: 'Olha para a palavra que se conta: em *glasses of milk* contam-se os **copos**, não o leite.' },
  ],
  caderno: [
    { t: "Yara's kitchen", q: 'A tabela mostra o que há em casa de Yara.', visual: { v: 'tabela', cab: ['Food', 'How much?'], linhas: [['apples', '5'], ['milk', 'a lot'], ['bread', 'none'], ['eggs', 'none'], ['orange juice', 'a little']] }, itens: [
      { p: 8, q: '**Completa** com **some** ou **any**: a) There are ___ apples. b) There isn\'t ___ bread. c) There aren\'t ___ eggs. d) There is ___ orange juice.', r: 'a) some; b) any; c) any; d) some.', c: [[8, 'As quatro certas.'], [6, 'Três certas.'], [4, 'Duas certas.'], [2, 'Uma certa.']], l: 4 },
      { p: 6, q: '**Completa** as perguntas e responde: a) How ___ apples are there? b) How ___ milk is there?', r: "a) How **many** apples are there? **There are five.**\nb) How **much** milk is there? **There is a lot (of milk).**", c: [[6, 'Many e much certos e as duas respostas certas.'], [4, 'Many e much certos, sem as respostas ou com erros nelas.'], [2, 'Só uma das perguntas certa.']], l: 4 },
      { p: 6, q: '**Responde** com respostas curtas: a) Are there any eggs? b) Is there any milk?', r: "a) No, there aren't.\nb) Yes, there is.", c: [[6, 'As duas respostas curtas certas.'], [3, 'Só uma certa, ou só «yes» e «no».']], l: 2 },
    ] },
    { t: "Ben's message", q: 'Ben pede ajuda a uma amiga. Lê a mensagem.', visual: { v: 'mensagem', lg: 'en', de: 'ben@exemplo.pt', para: 'sofia@exemplo.pt', assunto: 'I feel tired', texto: "Hi Sofia!\nI always feel tired at school. I usually go to bed at midnight because I play games on my phone. In the morning I don't eat any breakfast. At lunch I have a few crisps and a can of cola. I don't drink much water and I never do any sport.\nWhat should I do?\nBen" }, itens: [
      { p: 8, q: '**Responde** com frases completas: a) Why does Ben go to bed so late? b) What does he have for lunch?', r: 'a) Ben goes to bed late because he plays games on his phone.\nb) He has a few crisps and a can of cola for lunch.', c: [[8, 'Duas respostas completas, na 3.ª pessoa (goes, plays, has).'], [6, 'As ideias certas, com pequenos erros.'], [4, 'Só uma resposta certa.'], [2, 'Só palavras soltas, mas com a ideia certa.']], l: 3 },
      { p: 6, q: '**Transcreve** um nome contável e dois incontáveis da mensagem (comida ou bebida).', r: 'Contável: **crisps** (ou a **can** of cola). Incontáveis: dois de **water**, **cola**, **breakfast**.', c: [[6, 'Um contável e dois incontáveis certos.'], [4, 'Dois certos.'], [2, 'Um certo.']], l: 2 },
      { p: 9, q: '**Representa** três conselhos para Ben, com **should** ou **shouldn\'t**.', r: 'You should go to bed earlier.\nYou shouldn\'t play games on your phone at night.\nYou should eat breakfast. (ou: You should drink more water. / You should do some sport.)', c: [[9, 'Três conselhos adequados, com should ou shouldn\'t + verbo base.'], [6, 'Dois conselhos certos.'], [3, 'Um conselho certo.']], l: 4 },
    ] },
    { t: 'A healthy day', q: 'Este é o menu da cantina. Escreve sobre os teus hábitos.', visual: menu, itens: [
      { p: 6, q: 'Queres um sumo. **Completa** o pedido e diz o preço: «Can I have ___ orange juice, please?»', r: 'Can I have **a glass of** (ou **some**) orange juice, please?\nIt is one pound (£1).', c: [[6, 'Pedido completo e preço certo.'], [3, 'Só o pedido ou só o preço.']], l: 2 },
      { p: 12, q: '**Descreve** os teus hábitos: *Write 40 to 60 words about what you eat and drink and give some advice.* Usa **some**, **any** ou **a lot of**, **should** e **because**.', r: "Exemplo: For breakfast I usually have some bread with cheese and a glass of milk. At lunch I eat a lot of vegetables, but I don't eat any fish. I sometimes have a few sweets. I should drink more water because it is good for me. You shouldn't skip breakfast!",
        c: [[12, 'Fala do que come e bebe, usa as quantidades e should certos, liga as ideias e quase não tem erros (40 a 60 palavras).'], [9, 'Cumpre quase tudo, com alguns erros nas quantidades ou na ortografia.'], [6, 'Texto curto, sem conselho ou com vários erros.'], [3, 'Só frases soltas ou listas de alimentos.']], dica: 'Antes de cada alimento pergunta: conta-se ou não?', l: 8 },
    ] },
  ],
};
