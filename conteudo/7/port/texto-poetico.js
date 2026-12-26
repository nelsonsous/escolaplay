const J1 = ['A chuva bate à janela,', 'dedos finos a tocar;', 'acendo uma luz amarela', 'e fico a vê-la dançar.'];
const J2 = ['A rua dorme calada,', 'o candeeiro é um farol,', 'e eu, na manta enrolada,', 'sou um gato à espera de sol.'];
const M1 = ['Vem o mar, velho contador,', 'contar o que viu no fundo:', 'cidades de coral e cor,', 'barcos, segredos do mundo.'];
const M2 = ['Vem como um cão a correr,', 'vem lamber os meus sapatos,', 'vem para me oferecer', 'mil conchas, mil búzios, mil retratos.'];
const poema = (versos, o = {}) => ({ v: 'verso', versos, nomes: false, ...o });
export default {
  objetivos: [
    'Sei classificar estrofes e esquemas de rima.',
    'Consigo contar as sílabas métricas de um verso.',
    'Sei identificar recursos expressivos e explicar o efeito que produzem.',
  ],
  textos: {
    bicicleta: { titulo: 'A bicicleta do meu avô', corpo: 'A velha bicicleta ri\nquando a tiro do quintal\ne range: «Ai, quanto eu vi\npor essas estradas, afinal!»\n\nVai comigo monte acima,\nvai comigo até ao rio,\né um cavalo que anima\no meu domingo vazio.' },
    janela: { titulo: 'Janela de inverno', corpo: 'A chuva bate à janela,\ndedos finos a tocar;\nacendo uma luz amarela\ne fico a vê-la dançar.\n\nA rua dorme calada,\no candeeiro é um farol,\ne eu, na manta enrolada,\nsou um gato à espera de sol.' },
    mar: { titulo: 'O que o mar me diz', corpo: 'Vem o mar, velho contador,\ncontar o que viu no fundo:\ncidades de coral e cor,\nbarcos, segredos do mundo.\n\nVem como um cão a correr,\nvem lamber os meus sapatos,\nvem para me oferecer\nmil conchas, mil búzios, mil retratos.' },
  },
  licao: [
    { t: 'tabela', titulo: 'Versos e estrofes', visual: { v: 'verso', versos: [...J1, '', ...J2] }, cab: ['Estrofe', 'Versos'], linhas: [
      ['Monóstico', '1'], ['Dístico', '2'], ['Terceto', '3'], ['Quadra', '4'], ['Quintilha', '5'], ['Sextilha', '6']] },
    { t: 'tabela', titulo: 'Tipos de rima', visual: { v: 'verso', versos: J1, rima: ['a', 'b', 'a', 'b'] }, cab: ['Rima', 'Esquema', 'Como é'], linhas: [
      ['Emparelhada', 'AABB', 'versos seguidos rimam'], ['Cruzada', 'ABAB', 'rimam alternadamente'], ['Interpolada', 'ABBA', 'os dois A rimam entre si, com outros versos pelo meio']] },
    { t: 'exemplo', titulo: 'Contar sílabas métricas', visual: { v: 'silabas', p: ['A', 'ca', 'sa es', 'tá', 'ca', 'la', 'da'], t: 5, nomes: false }, passos: [
      'Verso: «A casa está calada.»',
      'Divide pelo ouvido. Quando uma vogal no fim de uma palavra se junta à vogal seguinte, contam como uma só: ca-**sa‿es**-tá.',
      'Para de contar na **última sílaba tónica**: ca-LA-da.',
      'A | ca | sa‿es | tá | ca | **la** (da): são **6** sílabas métricas.'] },
    { t: 'texto', titulo: 'Quem fala no poema', visual: { v: 'foto', id: 'texto-janela' },
      corpo: 'O **sujeito poético** é a voz que se exprime no poema. Não é necessariamente o poeta: um homem pode escrever com a voz de uma menina ou até de uma árvore.\nNum teste, escreve «o sujeito poético sente…» e justifica com palavras do poema.' },
    { t: 'tabela', titulo: 'Recursos expressivos', visual: { v: 'foto', id: 'texto-mar' }, cab: ['Recurso', 'Exemplo'], linhas: [
      ['Comparação', 'O riso é **como** um sino'], ['Metáfora', 'O riso é um sino'], ['Personificação', 'O vento resmunga'],
      ['Anáfora', '**Vem** o sol, **vem** a flor'], ['Enumeração', 'livros, lápis, mapas'], ['Hipérbole', 'Chorei rios'],
      ['Aliteração', '**F**ofas **f**olhas **f**ogem'], ['Adjetivação', 'noite **fria, funda, quieta**']] },
    { t: 'compara', titulo: 'Comparação ou metáfora?', visual: { v: 'verso', versos: ['A lua é como um queijo.', 'A lua é um queijo.'] },
      a: { titulo: 'Comparação', corpo: 'Liga duas realidades com uma palavra comparativa: *como*, *tal como*, *parece*. «Os teus olhos são **como** estrelas.»' },
      b: { titulo: 'Metáfora', corpo: 'Junta as duas sem palavra comparativa: «Os teus olhos **são estrelas**.» Explica sempre o que têm em comum: aqui, o brilho.' } },
    { t: 'truque', titulo: 'Explicar o efeito de um recurso', visual: { v: 'comoSeFaz', titulo: 'Três passos', passos: ['**Nomeia** o recurso.', '**Transcreve** as palavras onde está, entre «».', '**Explica** o que faz imaginar ou sentir.'] },
      corpo: 'Dizer só o nome do recurso vale poucos pontos. O efeito é o que o poema ganha com ele: uma imagem, um som, uma emoção, uma ideia reforçada.' },
    { t: 'verifica', q: 'Que recurso há em «O relógio bocejou na parede»?', ops: ['Comparação', 'Personificação', 'Enumeração'], certa: 1,
      porque: 'Bocejar é um ato humano (ou animal), atribuído a um objeto. Sugere lentidão e aborrecimento.' },
  ],
  exercicios: [
    { tipo: 'mc', n: 1, q: 'Como se chama cada estrofe deste poema?', visual: poema([...J1, '', ...J2]), ops: ['Terceto', 'Quintilha', 'Quadra'], certa: 2,
      porque: 'Conta os versos de cada bloco: são quatro, por isso é uma quadra. O terceto tem três e a quintilha cinco.' },
    { tipo: 'pares', n: 1, q: 'Liga cada estrofe ao número de versos.', pares: [['Dístico', '2 versos'], ['Terceto', '3 versos'], ['Quintilha', '5 versos'], ['Sextilha', '6 versos']],
      porque: 'O nome dá a pista: «di» é dois, «ter» três, «quint» cinco e «sext» seis.' },
    { tipo: 'mc', n: 1, q: 'Qual é o esquema rimático desta estrofe?', visual: poema(J1), ops: ['ABAB', 'AABB', 'ABBA'], certa: 0,
      porque: '«Janela» rima com «amarela» (A) e «tocar» com «dançar» (B). As rimas alternam, por isso a rima é cruzada.' },
    { tipo: 'vf', n: 1, q: 'O sujeito poético é sempre a mesma pessoa que o poeta.', certa: false,
      porque: 'O sujeito poético é a voz criada no poema. O poeta pode inventar uma voz muito diferente da sua.' },
    { tipo: 'escreve', id: 'qg6po8', n: 1, q: 'Que **recurso expressivo** há no 2.º verso?', visual: poema(J2), certas: ['metáfora', 'uma metáfora'],
      porque: 'Identifica o candeeiro com um farol sem usar «como». Sugere que é a única luz que orienta na rua escura.' },
    { tipo: 'mc', id: '83aeu5', n: 2, q: 'Que **recurso** há na repetição de «vem» no início dos versos?', visual: poema(M2), ops: ['Aliteração', 'Anáfora', 'Hipérbole', 'Comparação'], certa: 1,
      porque: 'Anáfora é repetir a mesma palavra no começo de versos ou frases. Aqui imita o vaivém insistente das ondas.' },
    { tipo: 'num', id: '1elvaep', n: 2, q: 'Quantas **sílabas métricas** tem o verso «O barco vai no mar»?', certa: 6, dica: 'Conta até à última sílaba tónica.',
      porque: 'O | bar | co | vai | no | mar: são seis. A última palavra tem uma só sílaba, que é tónica, e não há vogais para juntar.' },
    { tipo: 'num', id: '1fkoetx', n: 2, q: 'Quantas **sílabas métricas** tem o verso «Vejo o mar da minha rua»?', certa: 7, dica: 'Há duas vogais que se juntam. E onde paras de contar?',
      porque: 'Ve | jo‿o | mar | da | mi | nha | ru(a): sete. O «o» final de «vejo» junta-se ao artigo e conta-se só até «ru».' },
    { tipo: 'grupos', n: 2, q: 'Separa as comparações das metáforas.', grupos: ['Comparação', 'Metáfora'], itens: [['Corre como o vento.', 0], ['A tua voz é mel.', 1], ['As nuvens parecem algodão.', 0], ['O tempo é um ladrão.', 1], ['Dormia tal como uma pedra.', 0], ['A cidade é um formigueiro.', 1]],
      porque: 'Procura a palavra de ligação: «como», «tal como» e «parecem» indicam comparação. Sem ela, a identificação direta é metáfora.' },
    { tipo: 'pares', n: 2, q: 'Liga cada verso ao recurso expressivo.', pares: [['Esperei mil anos por ti.', 'hipérbole'], ['As árvores segredam.', 'personificação'], ['O rato roeu a rolha.', 'aliteração'], ['Trouxe pão, figos, queijo, nozes.', 'enumeração']],
      porque: 'Exagero é hipérbole; ação humana numa árvore é personificação; repetição do som «r» é aliteração; lista de elementos é enumeração.' },
    { tipo: 'lacunas', id: 'hhnn69', n: 2, q: 'Completa a frase sobre a estrofe, a rima e o **recurso expressivo**.', visual: poema(M1), frase: 'A estrofe é uma ___, a rima é ___ e ao mar, que conta histórias, atribui-se uma ___.', certas: ['quadra', 'cruzada', 'personificação'], banco: ['quadra', 'cruzada', 'personificação', 'emparelhada', 'quintilha'],
      porque: 'São quatro versos; «contador/cor» e «fundo/mundo» alternam; contar histórias é uma ação humana atribuída ao mar.' },
    { tipo: 'multi', n: 3, q: 'Que dois recursos encontras no último verso?', visual: poema(M2), ops: ['Enumeração', 'Comparação', 'Hipérbole', 'Personificação'], certas: [0, 2],
      porque: 'Há uma lista de elementos (enumeração) e a quantidade «mil» é um exagero expressivo (hipérbole). Não há palavra comparativa nem ação humana.' },
    { tipo: 'mc', n: 3, q: 'No último verso, o que sugere o sujeito poético?', visual: poema(J2), ops: ['Que tem um animal em casa', 'Que está aconchegado e deseja bom tempo', 'Que quer sair à chuva', 'Que tem medo do candeeiro'], certa: 1,
      porque: 'A metáfora aproxima o sujeito de um gato: quieto, enrolado na manta, à espera de calor. Não se deve ler à letra.' },
    { tipo: 'mc', id: '17k7xtu', n: 3, q: 'Nestes versos de Luís de Camões, como é definido o **amor**?', visual: poema(['Amor é fogo que arde sem se ver,', 'é ferida que dói, e não se sente;']), ops: ['Com duas comparações', 'Com duas enumerações', 'Com duas metáforas'], certa: 2,
      porque: 'O amor é apresentado como sendo fogo e ferida, sem «como». São metáforas, com ideias contrárias que mostram como o amor é difícil de explicar.' },
    { tipo: 'vf', n: 3, q: 'Nestes versos de Luís de Camões há anáfora da forma verbal «é».', visual: poema(['é um contentamento descontente,', 'é dor que desatina sem doer;']), certa: true,
      porque: 'Os dois versos começam pela mesma palavra. A repetição vai acumulando definições, cada uma mais surpreendente.' },
    { tipo: 'mc', n: 3, q: 'Como é a rima desta quadra?', visual: poema(['No jardim cresce uma flor', 'que se abre pela manhã,', 'mais vermelha que a romã,', 'sem ter medo do calor.']), ops: ['Interpolada no 1.º e 4.º, emparelhada no meio', 'Cruzada em todos os versos', 'Emparelhada no 1.º e 4.º, cruzada no meio'], certa: 0,
      porque: 'É o esquema ABBA: os versos A estão separados por outros (interpolada) e os versos B vêm seguidos (emparelhada).' },
    { tipo: 'toca', n: 2, q: 'Toca no verso onde há uma personificação.', visual: poema(['Há um banco no jardim,', 'o vento conta segredos,', 'há folhas junto de mim', 'e sol por entre os meus dedos.']), certa: 'v2',
      porque: 'Contar segredos é uma ação humana, atribuída ao vento. Os outros versos descrevem o que está no jardim sem lhe dar ações humanas.' },
    { tipo: 'toca', n: 2, q: 'Toca na estrofe que é um terceto.', visual: poema(['A noite chegou', 'devagar, sem ruído.', '', 'Acendo a lareira,', 'o gato adormece,', 'a chaleira canta.', '', 'Lá fora há geada,', 'cá dentro há calor,', 'a casa fechada', 'cheira a cobertor.'], { so: ['e1', 'e2', 'e3'] }), certa: 'e2',
      porque: 'Conta os versos de cada bloco: dois formam um dístico, três um terceto e quatro uma quadra. O terceto é o do meio.' },
  ],
  caderno: [
    { t: 'A bicicleta do meu avô', q: 'Lê o poema.', texto: 'bicicleta', itens: [
      { p: 6, q: '**Classifica** as estrofes e a rima da primeira, indicando o esquema rimático.', r: 'São duas **quadras**. A rima da primeira é **cruzada**, com o esquema ABAB («ri»/«vi», «quintal»/«afinal»).', c: [[6, 'Quadras, rima cruzada e ABAB.'], [4, 'Duas das três coisas.'], [2, 'Só uma.']], l: 3 },
      { p: 8, q: '**Identifica** o recurso expressivo de «A velha bicicleta ri» e **explica** o seu efeito.', r: 'É uma **personificação**: a bicicleta ri, como uma pessoa. Assim parece viva e alegre por sair do quintal, quase uma companheira.', c: [[8, 'Nomeia a personificação e explica o efeito (parece viva, alegre, companheira).'], [4, 'Só nomeia o recurso ou só explica o efeito.']], l: 3 },
      { p: 8, q: '**Explica** a metáfora «é um cavalo que anima / o meu domingo vazio».', r: 'A bicicleta é apresentada como um cavalo porque leva o sujeito poético a passear por montes e rios. A metáfora mostra a força e a aventura que ela traz a um domingo que seria aborrecido.', c: [[8, 'Diz o que a bicicleta e o cavalo têm em comum e o que muda no domingo.'], [4, 'Explica só uma das duas ideias.']], dica: 'O que faz um cavalo? E a bicicleta?', l: 4 },
      { p: 6, q: '**Identifica** o recurso na repetição de «vai comigo» e **diz** o que ele reforça.', r: 'É uma **anáfora**. Reforça a ideia de companhia: a bicicleta está sempre com o sujeito poético.', c: [[6, 'Anáfora e a ideia de companhia ou insistência.'], [3, 'Só o nome do recurso.']], l: 3 },
    ] },
    { t: 'Por dentro de um poema', q: 'As letras assinalam um verso e duas estrofes.', visual: poema(['O vento leva a folha', 'por cima do telhado.', '', 'A tarde fica fria,', 'o céu muda de cor,', 'eu fecho o meu caderno.'], { so: ['v1', 'e1', 'e2'], letras: ['e2', 'v1', 'e1'] }), itens: [
      { p: 6, q: '**Classifica** as estrofes assinaladas com as letras A e C.', r: 'A é um **terceto** (três versos); C é um **dístico** (dois versos).', c: [[6, 'As duas certas.'], [3, 'Só uma certa.']], l: 2 },
      { p: 8, q: '**Calcula** o número de sílabas métricas do verso B e **mostra** a divisão.', r: '> O | ven | to | le | va‿a | fo | (lha)\nO verso tem **6** sílabas métricas: o «a» de «leva» junta-se ao artigo e conta-se até à última sílaba tónica.', c: [[8, 'Seis sílabas, com a junção «va‿a» e a paragem em «fo».'], [4, 'Divide o verso, mas falha a junção ou a paragem.'], [2, 'Só o número certo, sem divisão.']], l: 3 },
    ] },
    { t: 'Dois mares', q: 'Lê os dois versos.', visual: poema(['O mar é como um lençol azul.', 'O mar é um lençol azul.']), itens: [
      { p: 8, q: '**Compara** os dois versos quanto ao recurso expressivo.', r: 'No primeiro há uma **comparação**, porque tem a palavra «como». No segundo há uma **metáfora**, porque o mar é identificado diretamente com o lençol.', c: [[8, 'Os dois recursos, cada um justificado.'], [5, 'Os dois recursos sem justificação.'], [2, 'Só um recurso certo.']], l: 4 },
      { p: 6, q: '**Explica** o que o mar e o lençol têm em comum nesta imagem.', r: 'O mar parece uma superfície grande, lisa e calma, que se estende como um lençol estendido numa cama.', c: [[6, 'Refere pelo menos uma semelhança clara (grande, liso, calmo, ondula).'], [3, 'Refere só a cor, que já está no verso.']], l: 3 },
    ] },
  ],
};
