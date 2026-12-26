const fr = (partes, mostra) => ({ v: 'analise', lg: 'fr', partes, ...(mostra ? { mostra: true } : {}) });
const dlg = falas => ({ v: 'dialogo', lg: 'fr', falas });
const cal = (mes, inicio, dias, marca) => ({ v: 'calendario', lg: 'fr', mes, inicio, dias, marca });
const nino = { v: 'cartao', lg: 'fr', titulo: 'Carte du club', avatar: 'panda', campos: [['Prénom', 'Nino'], ['Âge', '11'], ['Ville', 'Nantes'], ['Couleur', 'vert']] };
const cores = { v: 'padrao', elos: ['circulo azul', 'circulo vermelho', 'circulo verde', 'circulo amarelo', 'circulo roxo'] };
const semana = { v: 'semana', lg: 'fr', dias: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'], celas: [['maths', 'sport', 'dessin', 'musique', 'anglais']] };
const msg = { v: 'mensagem', lg: 'fr', de: 'Zoé', para: 'Samir', hora: '18:05', texto: 'Salut, Samir ! Mon anniversaire, c’est le vingt-trois juillet. J’ai douze ans. Ma couleur préférée, c’est le jaune. Et toi ? À bientôt !' };

export default {
  objetivos: [
    'Consigo cumprimentar e apresentar-me em francês, com «tu» ou «vous».',
    'Sei contar de 0 a 31 e dizer a minha idade.',
    'Sei os dias, os meses, as estações e dizer a data.',
    'Sei o nome das cores.',
  ],
  licao: [
    { t: 'tabela', titulo: 'Cumprimentar', visual: { v: 'foto', id: 'pip-dialogo', nomes: true, rot: { 'balao-pip': 'Salut ! Ça va ?', 'balao-coelho': 'Ça va, merci !' } }, cab: ['Francês', 'Quando se usa'], linhas: [
      ['Bonjour', 'bom dia, boa tarde'], ['Salut', 'olá, entre amigos'], ['Bonsoir', 'boa noite, ao chegar'], ['Bonne nuit', 'boa noite, ao ir dormir'], ['Au revoir · À bientôt', 'adeus · até breve'], ['Ça va ?', 'tudo bem?']] },
    { t: 'compara', titulo: '*Tu* ou *vous*?', visual: { v: 'foto', id: 'familia', nomes: false },
      a: { titulo: 'tu', corpo: 'Uma pessoa próxima: um amigo, alguém da família, uma criança.\n*Tu as quel âge ?*' },
      b: { titulo: 'vous', corpo: 'Um adulto que não conheces, a professora. Ou **várias** pessoas, mesmo amigas.\n*Vous avez quel âge ?*' } },
    { t: 'texto', titulo: 'Apresentar-se e dizer a idade', visual: fr([['J’ai', 'tenho (avoir)'], ['douze', '12'], ['ans.', 'anos']], true),
      corpo: '- *Comment tu t’appelles ? Je m’appelle Nino.*\n- *Où habites-tu ? J’habite à Nantes.*\n- *Quel âge as-tu ? J’ai douze ans.*\nA idade **tem-se**, como em português: usa-se **avoir**, e a palavra **ans** não se esquece.\n**je** passa a **j’** antes de vogal ou h: *j’ai, j’habite*. Mas: *je suis, je m’appelle*.' },
    { t: 'exemplo', titulo: 'Contar de 0 a 31', visual: { v: 'saltos', ini: 20, saltos: [[2, '+2']] }, passos: [
      'Decora: *zéro, un, deux, trois, quatre, cinq, six, sept, huit, neuf, dix*.',
      'Decora também: *onze, douze, treize, quatorze, quinze, seize*.',
      '17 a 19 são **dix** e a unidade: *dix-sept, dix-huit, dix-neuf*.',
      '20 é *vingt*; 21 é *vingt **et** un*; depois *vingt-deux … vingt-neuf*.',
      '30 é **trente** e 31 é *trente et un*.'] },
    { t: 'tabela', titulo: 'Les jours', visual: semana, cab: ['Français', 'Português'], linhas: [
      ['lundi · mardi', 'segunda · terça'], ['mercredi · jeudi', 'quarta · quinta'], ['vendredi', 'sexta'], ['samedi · dimanche', 'sábado · domingo']] },
    { t: 'tabela', titulo: 'Les mois et les saisons', visual: cal('avril', 1, 30, []), cab: ['Saison', 'Exemplos de meses'], linhas: [
      ['le printemps', 'mars, avril, mai'], ['l’été', 'juin, juillet, août'], ['l’automne', 'septembre, octobre, novembre'], ['l’hiver', 'décembre, janvier, février']] },
    { t: 'exemplo', titulo: 'Dizer a data', visual: cal('mars', 6, 31, [12]), passos: [
      'Começa com **le**, depois o número e o mês: *le douze mars*.',
      'Só o dia 1 é diferente: *le **premier** mars*.',
      'Com o dia da semana: *C’est mercredi, le douze mars.*',
      'Aniversário: *Mon anniversaire, c’est le douze mars.* Só o mês: **en** *mars*.'] },
    { t: 'tabela', titulo: 'Les couleurs', visual: { ...cores, rot: { e1: 'bleu', e2: 'rouge', e3: 'vert', e4: 'jaune', e5: 'violet' }, nomes: ['e1', 'e2', 'e3', 'e4', 'e5'] }, cab: ['Français', 'Português'], linhas: [
      ['bleu · rouge', 'azul · vermelho'], ['vert · jaune', 'verde · amarelo'], ['blanc · noir', 'branco · preto'], ['gris · marron', 'cinzento · castanho'], ['rose · orange', 'cor-de-rosa · laranja'], ['violet · mauve', 'violeta · lilás']] },
    { t: 'erro', titulo: 'Erros que tiram pontos', corpo: '- «Je ai» → **J’ai**\n- «Je suis douze ans» → **J’ai douze ans**\n- «blue» é inglês: **bleu**\n- «vingt un» → **vingt et un**\n- *juin* é junho, *juillet* é julho\n- Dias e meses com letra pequena: *lundi, mai*\n- *l’été, l’hiver* (nunca «le été»)' },
    { t: 'verifica', q: 'Vais dormir. O que dizes?', visual: dlg([['Maman', 'Il est tard !'], ['Toi', '…']]), ops: ['Bonsoir !', 'Bonne nuit !', 'Bonjour !'], certa: 1,
      porque: '**Bonne nuit** é a despedida de quem vai dormir. *Bonsoir* cumprimenta à noite, quando se chega.' },
  ],
  exercicios: [
    { tipo: 'pares', n: 1, voz: 'fr', q: 'Liga cada expressão ao que quer dizer.', pares: [['Salut !', 'olá (amigos)'], ['Au revoir !', 'adeus'], ['Bonne nuit !', 'vou dormir'], ['Ça va ?', 'tudo bem?']],
      porque: '**Salut** usa-se entre amigos e **bonne nuit** só quando alguém se vai deitar.' },
    { tipo: 'mc', n: 1, voz: 'fr', q: 'São nove da manhã. Completa a fala.', visual: dlg([['Élève', '___, monsieur !'], ['Professeur', 'Bonjour, Samir !']]), ops: ['Bonjour', 'Salut', 'Bonne nuit'], certa: 0,
      porque: 'De dia e a um professor diz-se **Bonjour**. *Salut* é para amigos.' },
    { tipo: 'grupos', n: 2, q: 'Como tratas cada um: **tu** ou **vous**?', grupos: ['tu', 'vous'], itens: [['o teu primo', 0], ['a diretora', 1], ['uma colega de carteira', 0], ['um senhor na rua', 1], ['dois amigos juntos', 1], ['o teu irmão', 0]],
      porque: '**Tu** é para uma pessoa próxima. **Vous** é para quem não conheces bem e para várias pessoas.' },
    { tipo: 'lacunas', n: 1, voz: 'fr', q: 'Completa com **Je** ou **J’**.', visual: nino, frase: '___ m’appelle Nino. ___ ai onze ans. ___ habite à Nantes.', certas: ['Je', 'J’', 'J’'], banco: ['Je', 'J’', 'J’', 'Tu', 'Il'],
      porque: 'Antes de vogal ou h usa-se **J’**: *J’ai, J’habite*. Antes de *m’appelle* fica **Je**.' },
    { tipo: 'escreve', id: '55iq9c', n: 1, voz: 'fr', q: 'Completa a idade **por extenso**: «Nino a ___ ans.»', visual: nino, certas: ['onze'],
      porque: 'O cartão diz 11: **onze**. A idade diz-se com *avoir*: *Nino **a** onze ans*.' },
    { tipo: 'mc', n: 1, voz: 'fr', q: 'Combien de chaises ?', visual: { v: 'objetos', lista: [['chair', 6]] }, ops: ['six', 'seize', 'dix'], certa: 0,
      porque: 'São 6 cadeiras: **six**. *Seize* é 16 e *dix* é 10.' },
    { tipo: 'pares', n: 1, voz: 'fr', q: 'Liga cada imagem à sua cor.', pares: [['img:livro', 'rouge'], ['img:estrela', 'jaune'], ['img:balao', 'violet'], ['img:tree', 'vert']],
      porque: 'O livro é **rouge** (vermelho), a estrela **jaune** (amarela), o balão **violet** e a árvore **vert**.' },
    { tipo: 'escreve', n: 2, voz: 'fr', q: 'Escreve em francês o número a que se chega.', visual: { v: 'saltos', ini: 15, saltos: [[6, '+6']], esconde: [1] }, certas: ['vingt et un', 'vingt-et-un'],
      porque: '15 + 6 = 21. O 21 leva **et**: *vingt et un*.' },
    { tipo: 'escreve', id: '1bneqoy', n: 2, voz: 'fr', q: 'Combien de crayons ? Conta e escreve o número **em francês**.', visual: { v: 'objetos', lista: [['lapis', 12]] }, certas: ['douze'],
      porque: 'São 12 lápis: **douze**. Não confundas com *deux* (2).' },
    { tipo: 'mc', n: 2, voz: 'fr', q: 'Le 9 octobre, c’est quel jour ?', visual: cal('octobre', 3, 31, [9]), ops: ['mardi', 'jeudi', 'mercredi', 'vendredi'], certa: 1,
      porque: 'No calendário, o 9 está na coluna da quinta-feira: em francês, **jeudi**.' },
    { tipo: 'ordena', id: '1ywizxz', n: 1, voz: 'fr', q: 'Ordena os dias, a começar na **terça-feira**.', itens: ['mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
      porque: 'Depois de **mardi** vêm *mercredi, jeudi, vendredi* e *samedi*.' },
    { tipo: 'ordena', n: 2, voz: 'fr', q: 'Ordena os meses pela ordem do ano.', itens: ['février', 'avril', 'juin', 'juillet', 'octobre'],
      porque: '*Février* é o 2.º, *avril* o 4.º, *juin* o 6.º, *juillet* o 7.º e *octobre* o 10.º.' },
    { tipo: 'grupos', n: 2, q: 'Em Portugal, em que estação fica cada mês?', grupos: ['l’hiver', 'le printemps', 'l’été', 'l’automne'], itens: [['janvier', 0], ['avril', 1], ['août', 2], ['novembre', 3], ['février', 0], ['juillet', 2]],
      porque: 'Inverno: *janvier, février*; primavera: *avril*; verão: *juillet, août*; outono: *novembre*.' },
    { tipo: 'mc', n: 2, voz: 'fr', q: 'Como se diz a data assinalada?', visual: cal('mai', 4, 31, [1]), ops: ['le un mai', 'le mai premier', 'le premier mai'], certa: 2,
      porque: 'Só o primeiro dia do mês usa **premier**. O número vem antes do mês.' },
    { tipo: 'escreve', id: 'krognj', n: 3, voz: 'fr', q: 'Escreve em francês a **data assinalada**: «le», o número e o mês.', visual: cal('septembre', 1, 30, [28]), certas: ['le vingt-huit septembre', 'le 28 septembre'],
      porque: '**le** + número + mês: *le vingt-huit septembre*, tudo com letra pequena.' },
    { tipo: 'toca', n: 1, voz: 'fr', q: 'Toca no círculo **jaune**.', visual: cores, certa: 'e4',
      porque: '**Jaune** é amarelo. *Vert* é verde e *bleu* é azul.' },
    { tipo: 'legenda', id: 'dq5rpv', n: 2, voz: 'fr', q: 'Dá a cada círculo o **nome da sua cor**.', visual: { ...cores, rot: { e1: 'bleu', e2: 'rouge', e3: 'vert', e4: 'jaune', e5: 'violet' } }, partes: ['e1', 'e2', 'e3', 'e4', 'e5'], banco: ['noir'],
      porque: '**Bleu** é azul, **rouge** vermelho, **vert** verde, **jaune** amarelo e **violet** violeta. *Noir* é preto.' },
    { tipo: 'vf', n: 2, voz: 'fr', q: 'A frase da Lina está bem escrita.', visual: dlg([['Lina', 'Salut ! Je suis douze ans.']]), certa: false,
      porque: 'A idade diz-se com **avoir**: *J’**ai** douze ans*. *Je suis* quer dizer «eu sou».' },
    { tipo: 'mc', n: 2, voz: 'fr', q: 'Completa a pergunta feita a uma senhora.', visual: dlg([['Samir', 'Bonjour, madame. Comment ___ ?'], ['La dame', 'Je m’appelle Claire Dubois.']]), ops: ['vous appelez-vous', 'tu t’appelles', 'il s’appelle'], certa: 0,
      porque: 'A uma senhora que não se conhece fala-se por **vous**: *Comment vous appelez-vous ?*' },
    { tipo: 'mc', n: 2, voz: 'fr', q: 'Ouve. Quando é o aniversário?', ouvir: 'Mon anniversaire, c’est le vingt-deux août.', ops: ['22 de agosto', '12 de agosto', '22 de abril'], certa: 0,
      porque: '**Vingt-deux** é 22 (*douze* seria 12) e **août** é agosto (*avril* é abril).' },
    { tipo: 'num', n: 3, voz: 'fr', q: 'Ouve e escreve o número em algarismos.', ouvir: 'seize, et encore dix : ça fait vingt-six', certa: 26,
      porque: 'O resultado dito no fim é **vingt-six**: 26. *Seize* é 16 e *dix* é 10.' },
    { tipo: 'multi', n: 3, voz: 'fr', q: 'Lê a mensagem. Quais são as duas frases certas?', visual: msg, ops: ['Zoé a onze ans.', 'L’anniversaire de Zoé est en été.', 'Sa couleur préférée est le jaune.', 'Zoé est née le treize juillet.'], certas: [1, 2],
      porque: '*Juillet* é no **été** e a cor é **jaune**. Zoé tem *douze* anos e o dia é *vingt-trois*.' },
    { tipo: 'lacunas', n: 3, voz: 'fr', q: 'Completa as perguntas.', visual: dlg([['A', 'Comment tu t’___ ?'], ['B', 'Je m’appelle Noé.'], ['A', 'Quel âge ___-tu ?'], ['B', 'Douze ans.'], ['A', 'Où ___-tu ?'], ['B', 'À Lyon.']]), frase: 'Comment tu t’___ ? Quel âge ___-tu ? Où ___-tu ?', certas: ['appelles', 'as', 'habites'], banco: ['appelles', 'as', 'habites', 'es', 'appelle'],
      porque: 'Com **tu** o verbo acaba em -s: *appelles, habites*. A idade usa *avoir*: **as-tu**.' },
    { tipo: 'mc', id: '1v9ch8p', n: 3, voz: 'fr', q: 'Hoje é **mardi**. Que dia é **depois de amanhã**?', visual: semana, ops: ['mercredi', 'jeudi', 'vendredi'], certa: 1,
      porque: 'Amanhã é *mercredi* e depois de amanhã é **jeudi**.' },
    { tipo: 'escreve', n: 3, voz: 'fr', q: 'Tira **deux** a **trente**. Escreve o resultado em francês.', visual: { v: 'saltos', ini: 30, saltos: [[-2, '−2']], esconde: [1] }, certas: ['vingt-huit'],
      porque: '30 − 2 = 28: *vingt* mais *huit*, ligados por hífen.' },
    { tipo: 'vf', id: 'qjj8y1', n: 1, voz: 'fr', q: 'Observa a imagem. **Nesta altura diz-se «Bonne nuit !»**', visual: { v: 'objeto', id: 'sleep' }, certa: true,
      porque: 'É de noite e a criança vai dormir: **Bonne nuit**. *Bonsoir* é para cumprimentar quem chega.' },
  ],
  caderno: [
    { t: 'Deux nouveaux amis', q: 'Lê o diálogo entre Samir e Zoé.', visual: dlg([['Samir', 'Salut ! Je m’appelle Samir. Et toi ?'], ['Zoé', 'Moi, c’est Zoé. J’ai douze ans.'], ['Samir', 'Moi, j’ai treize ans. J’habite à Lille.'], ['Zoé', 'J’habite à Dijon. Mon anniversaire, c’est le trois mai.'], ['Samir', 'Ma couleur préférée, c’est le rouge.']]), itens: [
      { p: 6, q: '**Transcreve** do diálogo a expressão que serve para cumprimentar e a que diz a idade de Zoé.', r: '«Salut !» e «J’ai douze ans.»', c: [[6, 'As duas expressões copiadas entre aspas.'], [3, 'Só uma certa, ou por palavras tuas.']], l: 2 },
      { p: 8, q: '**Responde** em francês, com frases completas: a) Quel âge a Samir ? b) Où habite Zoé ? c) Quand est l’anniversaire de Zoé ?', r: 'a) Samir a treize ans.\nb) Zoé habite à Dijon.\nc) C’est le trois mai.', c: [[8, 'Três frases completas e certas.'], [6, 'As três ideias certas, com pequenos erros.'], [4, 'Duas respostas certas.'], [2, 'Uma resposta certa.']], l: 4 },
      { p: 6, q: '**Explica**, em português, como mudaria a pergunta «Comment tu t’appelles ?» se fosse feita a um adulto.', r: 'Usa-se **vous**, o tratamento de respeito: *Comment vous appelez-vous ?*', c: [[6, 'Fala em «vous» e escreve a pergunta certa.'], [3, 'Fala em «vous», mas não escreve a pergunta.']], l: 3 },
    ] },
    { t: 'Le calendrier', q: 'No calendário há três dias assinalados.', visual: cal('décembre', 1, 31, [1, 17, 25]), itens: [
      { p: 6, q: '**Completa** em francês as três datas assinaladas, por extenso.', r: 'le premier décembre; le dix-sept décembre; le vingt-cinq décembre.', c: [[6, 'Três datas certas.'], [4, 'Duas certas.'], [2, 'Uma certa.']], l: 3 },
      { p: 6, q: '**Identifica** em francês o dia da semana de cada uma dessas datas.', r: '1: lundi. 17: mercredi. 25: jeudi.', c: [[6, 'Três dias certos.'], [4, 'Dois certos.'], [2, 'Um certo.']], l: 3 },
      { p: 6, q: '**Indica** em francês o mês que vem a seguir a este e a sua estação.', r: 'O mês seguinte é **janvier**, que fica no inverno: **l’hiver**.', c: [[6, 'Mês e estação certos, com o artigo.'], [3, 'Só um certo.']], l: 2 },
      { p: 4, q: '**Explica** porque se diz «le premier décembre», mas «le dix-sept décembre».', r: 'Só o dia 1 usa o ordinal **premier**; os outros dias usam o número normal.', c: [[4, 'Diz que só o primeiro dia do mês usa «premier».'], [2, 'Diz só que «premier» quer dizer primeiro.']], l: 3 },
    ] },
    { t: 'La fiche de Lina', q: 'Esta é a ficha de Lina.', visual: { v: 'cartao', lg: 'fr', titulo: 'Fiche', avatar: 'raposa', campos: [['Prénom', 'Lina'], ['Âge', '14'], ['Ville', 'Toulouse'], ['Anniversaire', '30/06'], ['Couleurs', 'preto e branco']] }, itens: [
      { p: 8, q: '**Completa** a apresentação com quatro frases, depois de «Elle s’appelle Lina.»: idade, cidade, aniversário e cores.', r: 'Elle s’appelle Lina. Elle a quatorze ans. Elle habite à Toulouse. Son anniversaire, c’est le trente juin. Elle aime le noir et le blanc.', c: [[8, 'Quatro frases certas, com os números por extenso.'], [6, 'As quatro ideias, com um ou dois erros.'], [4, 'Duas ou três frases certas.'], [2, 'Uma frase certa.']], l: 5 },
      { p: 6, q: '**Completa** três perguntas para fazeres a Lina, com «tu»: o nome, a idade e a cidade.', r: 'Comment tu t’appelles ? Quel âge as-tu ? Où habites-tu ?', c: [[6, 'Três perguntas certas.'], [4, 'Duas certas.'], [2, 'Uma certa.']], l: 3 },
      { p: 12, eu: true, q: '**Descreve-te**: *Écris 5 à 7 phrases.* Cumprimenta, diz o nome, a idade, a cidade, o aniversário e a cor preferida, e despede-te.', r: 'Exemplo: Salut ! Je m’appelle Gil. J’ai douze ans. J’habite à Nantes. Mon anniversaire, c’est le cinq avril. Ma couleur préférée, c’est le vert. Au revoir !',
        c: [[12, 'Cumprimento, despedida e cinco informações, quase sem erros.'], [9, 'Tudo o que se pede, com alguns erros.'], [6, 'Faltam uma ou duas informações ou há muitos erros.'], [3, 'Só algumas frases soltas.']], l: 8 },
    ] },
    { t: 'En classe', q: 'Observa o material que está na imagem.', visual: { v: 'objetos', lista: [['livro', 13], ['balao', 2]] }, itens: [
      { p: 4, q: '**Completa** em francês, com números por extenso: «Il y a ___ livres et ___ ballons.»', r: 'Il y a **treize** livres et **deux** ballons.', c: [[4, 'Os dois números certos.'], [2, 'Só um certo.']], l: 2 },
      { p: 4, q: '**Identifica** em francês a cor dos livros e a cor dos balões.', r: 'Livres: **rouge**. Ballons: **violet**.', c: [[4, 'As duas cores certas.'], [2, 'Só uma cor certa.']], l: 2 },
    ] },
  ],
};
