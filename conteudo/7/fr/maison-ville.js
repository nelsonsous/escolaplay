const casa = { v: 'foto', id: 'casa-divisoes', rot: { kitchen: 'la cuisine', 'living-room': 'le salon', bathroom: 'la salle de bains', bedroom: 'la chambre', garden: 'le jardin', garage: 'le garage' } };
const quarto = { v: 'foto', id: 'quarto-coisas', rot: { bed: 'le lit', cat: 'le chat', lamp: 'la lampe', window: 'la fenêtre', desk: 'le bureau', chair: 'la chaise', bookcase: 'l’étagère' } };
const onde = { v: 'foto', id: 'onde-esta', rot: { in: 'dans', on: 'sur', under: 'sous', behind: 'derrière', 'in-front-of': 'devant', 'next-to': 'à côté de' } };
const fila = (...sitios) => ({ v: 'vila', lg: 'fr', l: 1, c: sitios.length, sitios: Object.fromEntries(sitios.map((s, i) => [s, [0, i]])), nomes: sitios });
const rua = fila('museu', 'farmacia', 'camara', 'estacao');
const cidade = { v: 'vila', lg: 'fr', sitios: { museu: [0, 0], farmacia: [0, 1], camara: [0, 2], estacao: [1, 0], correios: [1, 1], padaria: [1, 2], piscina: [2, 0], cinema: [2, 1], parque: [2, 2] } };

export default {
  objetivos: [
    'Sei nomear as divisões da casa, os móveis e os lugares da cidade.',
    'Consigo dizer onde está uma coisa com «il y a» e preposições.',
    'Sei usar «aller au», «à la», «à l’» e «aux».',
    'Consigo compreender e dar indicações simples na rua.',
  ],
  textos: {
    lucas: { titulo: 'Le quartier de Lucas', corpo: 'J’habite dans un petit appartement. Il y a une cuisine, un salon, une salle de bains et deux chambres. Dans ma chambre, il y a un lit, une armoire et un bureau. Mon chat dort souvent sous le bureau. Dans ma rue, il y a une boulangerie à côté de la pharmacie. Le cinéma est devant la gare. Le samedi, je vais à la bibliothèque avec ma sœur. La bibliothèque est entre la poste et l’école.' },
  },
  licao: [
    { t: 'texto', titulo: 'La maison', visual: casa,
      corpo: 'Toca em cada nome e repete.\n**la cuisine** cozinha · **le salon** sala · **la chambre** quarto · **la salle de bains** casa de banho · **le jardin** jardim · **le garage** garagem\n*Dans la maison, il y a une cuisine.*' },
    { t: 'texto', titulo: 'Dans ma chambre', visual: quarto,
      corpo: '**le lit** cama · **le bureau** secretária · **la chaise** cadeira · **la lampe** candeeiro · **l’étagère** estante · **la fenêtre** janela · **le chat** gato\n*Dans ma chambre, il y a un lit.*' },
    { t: 'texto', titulo: 'Les meubles', visual: { v: 'vocab', ids: ['sofa', 'fridge', 'table', 'shower', 'mirror', 'wardrobe'], lg: 'fr', pt: true },
      corpo: 'Toca em cada imagem. Aprende a palavra com o artigo: *le*, *la* ou *l’* (antes de vogal ou h mudo).' },
    { t: 'tabela', titulo: 'En ville', visual: cidade, cab: ['Francês', 'Português'], linhas: [
      ['la gare', 'a estação'], ['la mairie', 'a câmara municipal'], ['la boulangerie', 'a padaria'], ['la poste', 'os correios'], ['la bibliothèque', 'a biblioteca'], ['la pharmacie, l’école', 'a farmácia, a escola'], ['le parc, le musée', 'o parque, o museu'], ['la piscine, l’hôpital', 'a piscina, o hospital']] },
    { t: 'texto', titulo: 'Où est le chat ?', visual: onde,
      corpo: '**dans** dentro · **sur** em cima · **sous** debaixo · **derrière** atrás · **devant** à frente · **à côté de** ao lado · **entre** entre duas coisas\n*Le chat est sous la boîte.* (O gato está debaixo da caixa.)' },
    { t: 'texto', titulo: 'Il y a', visual: { v: 'objetos', lista: [['bed', 1], ['chair', 2]] },
      corpo: '**Il y a** quer dizer «há» e nunca muda: *Il y a un lit. Il y a deux chaises.*\nNa negativa: *Il n’y a **pas de** télé.*\nPara perguntar: *Qu’est-ce qu’il y a dans ta chambre ?*\nCom *à côté de*: *de + le* dá **du**: *à côté **du** parc*.' },
    { t: 'tabela', titulo: 'Aller + lugar', visual: { v: 'analise', lg: 'fr', mostra: true, partes: [['Je vais', 'verbo aller'], ['au', 'à + le'], ['cinéma', 'masculino']] }, cab: ['Regra', 'Exemplo'], linhas: [
      ['à + le = au', 'Je vais au cinéma.'], ['à la (feminino)', 'Tu vas à la piscine.'], ['à l’ (vogal ou h mudo)', 'Il va à l’hôpital.'], ['à + les = aux', 'Nous allons aux toilettes.']] },
    { t: 'truque', titulo: 'O verbo aller', visual: { v: 'analise', lg: 'fr', mostra: true, partes: [['Nous', 'quem'], ['allons', 'verbo aller'], ['à la', 'feminino'], ['gare', 'lugar']] },
      corpo: '**je vais, tu vas, il va, nous allons, vous allez, ils vont**\nTruque: só *nous* e *vous* começam por **all-**, como o infinitivo. Os outros começam por **v**.\nAntes de escolher *au* ou *à la*, descobre o género do lugar.' },
    { t: 'tabela', titulo: 'Dar indicações', visual: { v: 'cadeia', elos: ['tout droit', 'à gauche', 'à droite'] }, cab: ['Francês', 'Português'], linhas: [
      ['Allez tout droit.', 'Siga em frente.'], ['Tournez à gauche.', 'Vire à esquerda.'], ['Tournez à droite.', 'Vire à direita.'],
      ['Prenez la première rue.', 'Siga pela primeira rua.'], ['Traversez la place.', 'Atravesse a praça.'], ['d’abord, ensuite, après, enfin', 'primeiro, a seguir, depois, por fim']] },
    { t: 'verifica', q: 'Completa: «Je vais ___ école.»', ops: ['au', 'à la', 'à l’'], certa: 2,
      porque: '«École» é feminino, mas começa por vogal. Antes de vogal usa-se sempre «à l’».' },
  ],
  exercicios: [
    { tipo: 'legenda', id: 'rixl15', n: 1, voz: 'fr', q: 'Onde está o gato? Dá a cada número a **preposição** certa.', visual: onde, partes: ['on', 'under', 'in', 'behind'], banco: ['entre'],
      porque: '«Sur» é em cima, «sous» é debaixo, «dans» é dentro e «derrière» é atrás.' },
    { tipo: 'grupos', n: 1, voz: 'fr', q: 'Separa: coisas da casa e lugares da cidade.', grupos: ['À la maison', 'En ville'], itens: [['le lit', 0], ['la gare', 1], ['le canapé', 0], ['la mairie', 1], ['l’armoire', 0], ['la boulangerie', 1]],
      porque: 'Lit, canapé e armoire são móveis. Gare é a estação, mairie a câmara municipal e boulangerie a padaria.' },
    { tipo: 'mc', n: 1, voz: 'fr', q: 'Où est-ce qu’on achète du pain ? Escolhe a letra.', visual: { v: 'vocab', ids: ['pharmacy', 'library', 'bakery'], letras: true }, ops: ['A', 'B', 'C'], certa: 2,
      porque: 'O pão compra-se na «boulangerie», a padaria (C). A é a farmácia e B a biblioteca.' },
    { tipo: 'toca', n: 1, voz: 'fr', ouvir: 'Le chat est sous la boîte.', q: 'Ouve e toca na figura certa.', visual: onde, certa: 'under',
      porque: '«Sous» quer dizer debaixo de. O gato tem a caixa por cima.' },
    { tipo: 'toca', n: 1, voz: 'fr', q: 'Toca na **cuisine**.', visual: casa, certa: 'kitchen',
      porque: '«La cuisine» é a cozinha, onde estão o fogão e o frigorífico.' },
    { tipo: 'vf', n: 1, voz: 'fr', q: 'Le chat est derrière la boîte.', visual: { v: 'preposicoes', pos: 'infront' }, certa: false,
      porque: 'O gato está à frente da caixa: «devant». «Derrière» é atrás, quando a caixa o tapa em parte.' },
    { tipo: 'lacunas', n: 1, voz: 'fr', visual: fila('cinema', 'piscina'), q: 'Completa com a forma certa de «à».', frase: 'Je vais ___ cinéma et Léa va ___ piscine.', certas: ['au', 'à la'], banco: ['au', 'à la', 'à l’', 'aux'],
      porque: '«Cinéma» é masculino, por isso «au». «Piscine» é feminino, por isso «à la».' },
    { tipo: 'mc', n: 2, voz: 'fr', texto: 'lucas', q: 'Où dort souvent le chat de Lucas ?', ops: ['Sous le bureau', 'Sur le lit', 'Dans l’armoire'], certa: 0,
      porque: 'O texto diz «Mon chat dort souvent sous le bureau», ou seja, debaixo da secretária.' },
    { tipo: 'vf', n: 2, voz: 'fr', visual: { v: 'foto', id: 'texto-lucas' }, texto: 'lucas', q: 'La boulangerie est entre la poste et l’école.', certa: false,
      porque: 'Entre os correios e a escola está a biblioteca. A padaria fica ao lado da farmácia.' },
    { tipo: 'multi', id: '1iitii3', n: 2, voz: 'fr', q: 'Regarde. Quais são as **duas coisas** que há neste quarto?', visual: quarto, ops: ['un lit', 'un canapé', 'une chaise', 'un frigo'], certas: [0, 2],
      porque: 'Na figura há cama («un lit») e cadeira («une chaise»). Não há sofá nem frigorífico.' },
    { tipo: 'escreve', n: 2, voz: 'fr', q: 'Completa com o verbo «aller»: «Nous … à la gare.»', certas: ['allons', 'nous allons'],
      porque: 'Com «nous», «aller» mantém o radical all-: nous allons. Com «je», «tu» e «il» começa por v.' },
    { tipo: 'mc', n: 2, voz: 'fr', q: 'Regarde. Qual é a frase certa?', visual: { v: 'objetos', lista: [['chair', 3]] }, ops: ['Il y a trois chaises.', 'Il y ont trois chaises.', 'Il y sont trois chaises.'], certa: 0,
      porque: '«Il y a» não muda, mesmo que se fale de várias coisas. O verbo não passa para o plural.' },
    { tipo: 'ordena', n: 2, voz: 'fr', ouvir: 'D’abord, allez tout droit. Ensuite, tournez à gauche. Après, traversez la place. Enfin, tournez à droite.', q: 'Ouve o caminho e ordena as indicações.', itens: ['Allez tout droit.', 'Tournez à gauche.', 'Traversez la place.', 'Tournez à droite.'],
      porque: 'Presta atenção aos marcadores d’abord, ensuite, après e enfin: cada um anuncia um passo.' },
    { tipo: 'escreve', id: 'i0dui6', n: 2, voz: 'fr', visual: { v: 'objetos', lista: [['sofa', 1], ['lamp', 1]] }, q: 'Completa **na negativa**: «Il y a une télé.» → «Il n’y a pas …»', certas: ['de télé'],
      porque: 'Depois de «pas», os artigos «un», «une» e «des» passam a «de».' },
    { tipo: 'mc', id: '5616bg', n: 2, voz: 'fr', q: 'Esta é a rua. Qu’est-ce qu’il y a **entre** le musée et la mairie ?', visual: rua, ops: ['La gare', 'La pharmacie', 'Le musée'], certa: 1,
      porque: '«Entre» quer dizer no meio de dois. Entre o museu (1) e a câmara (3) está a farmácia (2).' },
    { tipo: 'legenda', id: '1jghrah', n: 2, voz: 'fr', q: 'Que **nome** tem cada coisa marcada no quarto?', visual: quarto, partes: ['bed', 'desk', 'lamp', 'window'], banco: ['la porte'],
      porque: '«Lit» é cama, «bureau» secretária, «lampe» candeeiro e «fenêtre» janela.' },
    { tipo: 'lacunas', n: 3, voz: 'fr', visual: fila('parque', 'correios'), q: 'Completa as frases.', frase: 'La poste est à côté ___ parc et nous allons ___ Champs-Élysées.', certas: ['du', 'aux'], banco: ['du', 'aux', 'au', 'de la'],
      porque: '«De + le» junta-se em «du» e «à + les» em «aux». «Champs-Élysées» é um nome no plural.' },
    { tipo: 'ordena', id: 'wghz8j', n: 3, voz: 'fr', q: 'Olha para a figura e ordena a frase sobre o gato.', visual: { v: 'preposicoes', pos: 'behind' }, itens: ['Il y a', 'un chat', 'derrière', 'la boîte'],
      porque: 'Primeiro «il y a», depois o que há e só no fim o lugar, começando pela preposição.' },
    { tipo: 'multi', n: 3, voz: 'fr', q: 'Quais são as duas frases corretas?', ops: ['Tu vas à l’hôpital.', 'Elle va à le parc.', 'Ils vont aux magasins.', 'Vous allez à la musée.'], certas: [0, 2],
      porque: '«À le» junta-se sempre em «au», e «musée», apesar de acabar em -ée, é masculino: «au musée».' },
  ],
  caderno: [
    { t: 'La maison de Yanis', q: 'As letras assinalam quatro partes da casa do Yanis.', visual: { ...casa, letras: ['bedroom', 'kitchen', 'bathroom', 'garden'] }, itens: [
      { p: 8, q: '**Identifica** A, B, C e D. Escreve em francês, com artigo.', r: 'A — la chambre; B — la cuisine; C — la salle de bains; D — le jardin.', rv: { ...casa, nomes: ['bedroom', 'kitchen', 'bathroom', 'garden'] },
        c: [[8, 'As quatro certas, com o artigo.'], [6, 'Três certas, ou as quatro com pequenos erros.'], [4, 'Duas certas.'], [2, 'Uma certa.']], l: 4 },
      { p: 8, q: '**Completa** com «il y a» e o nome da divisão: «Dans la cuisine, ___ un frigo. Je dors dans la ___.»', r: 'Dans la cuisine, **il y a** un frigo. Je dors dans la **chambre**.',
        c: [[8, 'Os dois espaços certos.'], [4, 'Só um espaço certo.']], l: 2 },
      { p: 8, q: '**Completa** na negativa: «Dans la salle de bains, il y a une télé ? Non, il n’y a ___ télé.»', r: 'Non, il n’y a **pas de** télé.\nNa negativa, «une» passa a «de».',
        c: [[8, 'Escrevi «pas de».'], [4, 'Escrevi «pas une».']], l: 1 },
    ] },
    { t: 'La rue de Sofia', q: 'Esta é a rua onde mora a Sofia. Os lugares estão por ordem.', visual: fila('correios', 'padaria', 'cinema', 'escola'), itens: [
      { p: 6, q: 'Où est la boulangerie ? **Responde** com «entre».', r: 'La boulangerie est **entre la poste et le cinéma**.', c: [[6, 'Frase completa, com «entre … et …» e os dois lugares certos.'], [3, 'Só os dois lugares, sem frase completa.']], l: 2 },
      { p: 8, q: '**Completa** com «au», «à la» ou «à l’»: «Sofia va ___ cinéma, puis ___ poste et ___ école.»', r: 'Sofia va **au** cinéma, puis **à la** poste et **à l’**école.',
        c: [[8, 'As três certas.'], [5, 'Duas certas.'], [2, 'Uma certa.']], l: 3 },
      { p: 6, q: '**Explica** porque se diz «à l’école» e não «à la école».', r: '«École» começa por vogal. Antes de vogal (ou h mudo) usa-se «à l’», para não juntar duas vogais.',
        c: [[6, 'Refere que «école» começa por vogal.'], [2, 'Diz só que se usa «à l’».']], l: 2 },
    ] },
    { t: 'Pour aller chez Sam', q: 'Lê a mensagem e responde.', visual: { v: 'mensagem', lg: 'fr', de: 'Sam', para: 'Lina', texto: 'Salut Lina ! D’abord, va tout droit. Ensuite, tourne à gauche. Ma maison est à côté du parc. Dans ma chambre, il y a un lit et un bureau. Mon chat est sur le lit.' }, itens: [
      { p: 6, q: '**Transcreve** a frase que diz onde fica a casa de Sam.', r: '**Ma maison est à côté du parc.**', c: [[6, 'Frase completa e bem copiada.'], [3, 'Copiei só «à côté du parc».']], l: 2 },
      { p: 6, q: '**Responde** em francês: «Où est le chat de Sam ?»', r: '**Le chat est sur le lit.**', c: [[6, 'Frase completa, com «sur le lit».'], [3, 'Só «sur le lit».']], l: 2 },
      { p: 12, eu: true, q: '**Escreve** de 25 a 40 palavras sobre o teu quarto: o que há, o que não há e onde está uma coisa.', r: 'Por exemplo: Dans ma chambre, il y a un lit, un bureau et une chaise. Il n’y a pas de télé. La lampe est sur le bureau. Mon sac est sous la chaise. J’aime ma chambre.',
        c: [[12, 'Usa «il y a», uma negação com «pas de» e uma preposição; artigos quase sempre certos.'], [9, 'As três partes, com alguns erros que não impedem de perceber.'], [6, 'Falta uma das três partes.'], [3, 'Só palavras soltas ou uma frase certa.']], dica: 'Começa por «Dans ma chambre, il y a…».', l: 6 },
    ] },
  ],
};
