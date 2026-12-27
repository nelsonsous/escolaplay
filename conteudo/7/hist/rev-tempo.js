const friso = (de, ate, passo, marcos, extra = {}) => ({ v: 'friso', de, ate, passo, marcos, ...extra });
const ROMA_PEN = friso(-400, 1200, 200, [[-218, 'Romanos na Península'], [476, 'fim do Império do Ocidente'], [711, 'chegada dos muçulmanos'], [1143, 'Tratado de Zamora']]);
const GRECIA = friso(-800, -400, 100, [[-776, 'primeiros Jogos Olímpicos'], [-594, 'reformas de Sólon'], [-490, 'batalha de Maratona'], [-432, 'Pártenon concluído']]);
const LONGO = friso(-800, 800, 200, [[-753, 'fundação lendária de Roma'], [-218, 'Romanos na Península'], [79, 'erupção do Vesúvio'], [476, 'fim do Império do Ocidente'], [711, 'chegada dos muçulmanos']]);
const AUGUSTO = { v: 'doc', n: 1, titulo: 'Um imperador conta o que fez', texto: '«Por ordem do Senado, reparei em Roma 82 templos dos deuses. Reconstruí também o Capitólio e o teatro de Pompeu, com grandes despesas.»', fonte: 'Augusto, Feitos do Divino Augusto, início do século I d.C., adaptação da EscolaPlay' };
const PLINIO = { v: 'doc', n: 1, titulo: 'Uma nuvem sobre o vulcão', texto: '«Levantou-se do monte uma nuvem com a forma de um pinheiro: um tronco muito alto que, em cima, se abria em ramos.»', fonte: 'Plínio, o Jovem, carta sobre a erupção do ano 79, escrita anos depois, adaptação da EscolaPlay' };
const LAPIDE = { v: 'doc', n: 1, titulo: 'Uma pedra junto a uma estrada', texto: '«Aqui descansa Lúcio, oleiro. Viveu 42 anos. A sua mulher, Júlia, mandou gravar esta pedra.»', fonte: 'Texto da EscolaPlay, inspirado em inscrições romanas' };
const AGUA = { v: 'causas', causas: ['é preciso levar água até à cidade'], facto: 'Os Romanos constroem aquedutos', efeitos: ['as termas e os fontanários recebem água'] };
const NILO = { v: 'causas', causas: ['o Nilo enche todos os anos e deixa lama fértil'], facto: 'Boas colheitas no Egito antigo', efeitos: ['sobram alimentos', 'a população cresce'] };

export default {
  objetivos: [
    'Sei contar o tempo em décadas, séculos e milénios, antes e depois de Cristo.',
    'Consigo calcular quantos anos passaram entre duas datas e ler um friso.',
    'Sei distinguir fontes escritas, materiais e iconográficas e interpretar um documento.',
    'Consigo separar as causas das consequências de um acontecimento.',
  ],
  licao: [
    { t: 'texto', titulo: 'Décadas, séculos e milénios', visual: { v: 'seculos', anos: [2026] },
      corpo: 'Para medir tempos longos juntamos anos:\n- **década**: 10 anos\n- **século**: 100 anos\n- **milénio**: 1000 anos\nOs séculos escrevem-se em numeração romana. O século I vai do ano 1 ao ano 100. O século XXI começou em 2001.' },
    { t: 'texto', titulo: 'Antes e depois de Cristo', visual: friso(-100, 100, 50, [[-44, 'morte de Júlio César'], [79, 'erupção do Vesúvio']]),
      corpo: 'Contamos os anos a partir do nascimento de Jesus Cristo.\n- **a.C.** (antes de Cristo): os anos contam para trás. **Quanto maior o número, mais antigo.**\n- **d.C.** (depois de Cristo): os anos contam para a frente.\n**Não há ano zero:** depois do ano 1 a.C. vem logo o ano 1 d.C.' },
    { t: 'exemplo', titulo: 'De ano para século', visual: { v: 'seculos', anos: [476, 1500, 1501] }, passos: [
      'Ano 476. Tapa os **dois últimos algarismos**: fica 4. Soma 1: é o **século V**.', 'Ano 1501: ficam 15, e 15 + 1 = 16. É o **século XVI**.', '**Exceção:** se o ano acaba em **00**, não somes 1. O ano 1500 é do **século XV**, e o 2000 ainda é do século XX.', 'Antes de Cristo faz-se igual: 139 a.C. é do **século II a.C.**'] },
    { t: 'compara', titulo: 'Quantos anos passaram?', visual: friso(-40, 20, 10, [[-27, 'Augusto imperador'], [14, 'morte de Augusto']]),
      a: { titulo: 'Na mesma era', corpo: 'Do número maior **tira** o menor.\nDos Jogos (776 a.C.) a Salamina (480 a.C.):\n> 776 − 480 = 296 anos' },
      b: { titulo: 'De a.C. para d.C.', corpo: '**Soma** os dois números e **tira 1**, porque não há ano zero.\nAugusto governou de 27 a.C. a 14 d.C.:\n> 27 + 14 − 1 = 40 anos' } },
    { t: 'texto', titulo: 'Ler um friso cronológico', visual: ROMA_PEN,
      corpo: 'Um **friso cronológico** mostra os acontecimentos por ordem numa linha.\n- à **esquerda** fica o mais antigo\n- os intervalos da linha têm todos o mesmo número de anos\n- a distância entre marcas mostra o tempo que passou\nPara completar um friso, localiza primeiro a data e só depois escreve o nome.' },
    { t: 'tabela', titulo: 'As fontes da História', visual: { v: 'foto', id: 'fontes-historicas' }, cab: ['Fonte', 'Exemplos'], linhas: [
      ['**Escrita**', 'cartas, leis, livros, inscrições'], ['**Material**', 'ruínas, ferramentas, cerâmica, ossos, moedas'], ['**Iconográfica** (imagens)', 'pinturas, mosaicos, fotografias'],
      ['Atenção', 'a mesma peça pode ser de vários tipos: uma estátua é material e também iconográfica']] },
    { t: 'exemplo', titulo: 'Interpretar um documento', visual: LAPIDE, passos: [
      '**O que é?** Uma inscrição numa pedra: é fonte escrita e também material.', '**Quem e quando?** Foi a mulher que a mandou gravar, no tempo dos Romanos.', '**O que diz?** Que Lúcio era oleiro e viveu 42 anos.', '**O que prova?** Que havia quem vivesse de fazer cerâmica e quisesse ser lembrado. Não prova como era a vida de todos.'] },
    { t: 'texto', titulo: 'Causas e consequências', visual: { v: 'causas', causas: ['o Vesúvio entra em erupção no ano 79'], facto: 'Pompeia fica soterrada em cinza', efeitos: ['a cidade é abandonada', 'hoje os arqueólogos estudam-na'] },
      corpo: 'A **causa** vem antes e explica porque é que uma coisa aconteceu. A **consequência** vem depois: é o que resultou dela.\nQuase sempre há mais do que uma causa e mais do que uma consequência.\nPergunta «**porquê?**» para achar a causa e «**e depois?**» para achar a consequência.' },
    { t: 'erro', titulo: 'Erros que tiram pontos',
      corpo: '- Achar que 500 a.C. é mais recente do que 200 a.C.\n- Somar 1 num ano acabado em 00.\n- Passar de a.C. para d.C. sem tirar o ano zero, que não existe.\n- Escrever o século sem **a.C.** quando a data é antiga.\n- Transcrever sem aspas, ou mudar as palavras do documento.' },
    { t: 'verifica', q: 'Em que século fica o ano 1800?', visual: { v: 'seculos', anos: [1800], esconde: true }, ops: ['Século XVII', 'Século XVIII', 'Século XIX'], certa: 1,
      porque: 'O ano acaba em 00, por isso não se soma 1: 1800 é o último ano do século XVIII. O século XIX começa em 1801.' },
  ],
  exercicios: [
    { tipo: 'pares', n: 1, q: 'Liga cada palavra ao número de anos.', pares: [['década', '10 anos'], ['século', '100 anos'], ['milénio', '1000 anos']],
      porque: 'Uma década tem dez anos, um século tem dez décadas e um milénio tem dez séculos.' },
    { tipo: 'toca', n: 1, q: 'Toca no acontecimento mais antigo deste friso.', visual: GRECIA, certa: 'm1',
      porque: 'Antes de Cristo, o número maior é o mais antigo. 776 é maior do que 594, 490 e 432.' },
    { tipo: 'num', id: '1k20rau', n: 1, q: 'Em que **século** fica o ano 711? Escreve o número em algarismos.', visual: { v: 'seculos', anos: [711], esconde: true }, certa: 8,
      porque: 'Tapa os dois últimos algarismos: ficam 7. Como o ano não acaba em 00, soma 1: século VIII.' },
    { tipo: 'vf', n: 1, q: 'O ano 476 pertence ao século IV.', visual: { v: 'seculos', anos: [476], esconde: true }, certa: false,
      porque: 'Pertence ao século V, que vai de 401 a 500. Ficar só com o 4 e não somar 1 é o erro mais comum.' },
    { tipo: 'grupos', id: '1njava8', n: 1, q: 'Arruma cada fonte pelo que **mais dá a conhecer**: um texto, o próprio objeto ou uma imagem.', visual: { v: 'foto', id: 'fontes-historicas' }, grupos: ['Escrita', 'Material', 'Iconográfica'], itens: [['o rolo de papiro', 0], ['a pedra com inscrição', 0], ['uma carta', 0], ['a ânfora sem pinturas', 1], ['uma espada de ferro', 1], ['o mosaico do peixe', 2], ['uma fotografia antiga', 2]],
      porque: 'As escritas leem-se, as materiais são objetos e construções, e as iconográficas mostram imagens.' },
    { tipo: 'legenda', n: 1, q: 'Coloca o nome de cada fonte no seu lugar.', visual: { v: 'foto', id: 'fontes-historicas', letras: ['papiro', 'moeda', 'mosaico', 'inscricao'] }, partes: ['papiro', 'moeda', 'mosaico', 'inscricao'],
      porque: 'O papiro enrola-se, a moeda é um disco de metal, o mosaico faz-se de pedrinhas e a inscrição grava-se na pedra.' },
    { tipo: 'multi', id: 'eh679j', n: 2, q: 'Que **duas** letras assinalam fontes escritas?', visual: { v: 'foto', id: 'fontes-historicas', letras: ['anfora', 'inscricao', 'mosaico', 'papiro', 'estatua'] }, ops: ['A', 'B', 'C', 'D', 'E'], certas: [1, 3],
      porque: 'A pedra gravada (B) e o rolo de papiro (D) têm texto para ler. As outras peças não têm palavras.' },
    { tipo: 'mc', id: '122cx19', n: 1, q: 'Os arqueólogos encontraram estas ânforas. Que **tipo de fonte** são?', visual: { v: 'foto', id: 'vasos-gregos' }, ops: ['Fontes escritas', 'Fontes materiais', 'Fontes orais'], certa: 1,
      porque: 'Um objeto feito e usado por pessoas é uma fonte material. As pinturas que as decoram dão também informação em imagens.' },
    { tipo: 'num', id: '1pb00wl', n: 2, q: 'Em que **século** fica o ano 1500? Escreve o número em algarismos.', visual: { v: 'seculos', anos: [1500], esconde: true }, certa: 15,
      porque: 'O ano acaba em 00: os algarismos que sobram, 15, já dão o século. Não se soma 1.' },
    { tipo: 'legenda', id: 'vu8b1f', n: 2, q: 'Em que **século** fica cada ano?', visual: { v: 'seculos', anos: [-753, -44, 476], esconde: true }, partes: ['a1', 'a2', 'a3'], banco: ['séc. IV'],
      porque: '753 a.C. é do século VIII a.C., 44 a.C. é do século I a.C. e 476 é do século V.' },
    { tipo: 'toca', id: 'wa4ed8', n: 2, q: 'Toca no acontecimento que se deu no **século VIII** depois de Cristo.', visual: ROMA_PEN, certa: 'm3',
      porque: 'O século VIII vai de 701 a 800. Só a chegada dos muçulmanos, em 711, fica nesse intervalo.' },
    { tipo: 'num', id: '1yhn7n8', n: 2, q: '**Quantos anos** passaram entre os primeiros Jogos Olímpicos e a batalha de Maratona?', visual: friso(-800, -400, 100, [[-776, 'primeiros Jogos Olímpicos'], [-490, 'batalha de Maratona']]), certa: 286, unidade: 'anos',
      porque: 'As duas datas são antes de Cristo, por isso subtrai-se o número menor ao maior: 776 − 490 = 286.' },
    { tipo: 'ordena', id: '11ldjd5', n: 2, q: 'Ordena os acontecimentos, do mais antigo para o mais recente.', itens: ['753 a.C.: fundação lendária de Roma', '218 a.C.: Romanos na Península', '79: erupção do Vesúvio', '711: chegada dos muçulmanos', '1143: Tratado de Zamora'],
      porque: 'Primeiro as datas a.C., do número maior para o menor; depois as datas d.C., do menor para o maior.' },
    { tipo: 'legenda', n: 2, q: 'Completa o friso: coloca cada acontecimento na sua data.', visual: friso(200, 1200, 200, [[476, 'fim do Império do Ocidente'], [711, 'chegada dos muçulmanos'], [1143, 'Tratado de Zamora']], { esconde: ['m1', 'm3'] }), partes: ['m1', 'm3'], banco: ['fundação de Roma'],
      porque: 'O Império do Ocidente acabou em 476, antes da chegada dos muçulmanos. O Tratado de Zamora, de 1143, é muito posterior.' },
    { tipo: 'num', id: 'ggmdi7', n: 2, q: 'A grande pirâmide do Egito foi construída por volta de 2500 a.C. Em que **milénio** a.C.? Escreve em algarismos.', visual: friso(-3000, 0, 500, [[-2500, 'grande pirâmide']]), certa: 3,
      porque: 'O III milénio a.C. vai do ano 3000 ao ano 2001 a.C. O ano 2500 fica dentro desse intervalo.' },
    { tipo: 'toca', id: 'j8qvjw', n: 2, q: 'Os marcos miliários romanos tinham letras gravadas. Toca no objeto que é fonte **material** e também **escrita**.', visual: { v: 'foto', id: 'estrada-romana' }, certa: 'marco',
      porque: 'O marco miliário é um objeto de pedra, por isso é material, e a sua inscrição pode ler-se, por isso é também escrita.' },
    { tipo: 'mc', id: 'ovr1oe', n: 2, q: 'Em que **século** se deu a erupção que o autor descreve?', visual: PLINIO, ops: ['Século II', 'Século VII', 'Século I'], certa: 2,
      porque: 'A erupção é do ano 79, que fica no século I. A carta foi escrita mais tarde, mas a pergunta é sobre a erupção.' },
    { tipo: 'ordena', n: 2, q: 'Ordena os passos para interpretar um documento.', itens: ['Ver o que é: o tipo de fonte', 'Ver quem o fez e quando', 'Perceber o que diz', 'Concluir o que prova'],
      porque: 'Primeiro identifica-se a fonte e o autor; só depois de perceber o que diz se pode concluir o que prova.' },
    { tipo: 'mc', n: 2, q: 'Que consequência cabe no «?»', visual: { v: 'causas', causas: ['conquista romana da Península'], facto: 'Os povos passam a viver sob o domínio de Roma', efeitos: ['?'], esconde: ['e1'] }, ops: ['Fundação da cidade de Roma', 'O latim passa a falar-se na Península', 'Primeiros Jogos Olímpicos'], certa: 1,
      porque: 'Uma consequência vem depois da causa. A fundação de Roma e os primeiros Jogos aconteceram muito antes da conquista.' },
    { tipo: 'mc', n: 2, q: 'Que causa cabe no «?»', visual: { v: 'causas', causas: ['?'], facto: 'Surge a escrita', efeitos: ['passam a existir fontes escritas'], esconde: ['c1'] }, ops: ['A necessidade de registar colheitas e impostos', 'A invenção da fotografia', 'A queda do Império Romano do Ocidente'], certa: 0,
      porque: 'A causa vem antes. A fotografia e o fim do império surgiram milhares de anos depois das primeiras formas de escrita.' },
    { tipo: 'vf', n: 3, q: 'Do ano 10 a.C. ao ano 10 d.C. passaram 20 anos.', visual: friso(-20, 20, 10, [[-10, 'ano 10 a.C.'], [10, 'ano 10 d.C.']]), certa: false,
      porque: 'Passaram 19. Somam-se os dois números e tira-se 1, porque entre o ano 1 a.C. e o ano 1 d.C. não há ano zero.' },
    { tipo: 'num', id: 'e3obgn', n: 3, q: '**Quantos anos** passaram entre a morte de Júlio César e a erupção do Vesúvio? Lembra-te: não houve ano zero.', visual: friso(-100, 100, 50, [[-44, 'morte de Júlio César'], [79, 'erupção do Vesúvio']]), certa: 122, unidade: 'anos',
      porque: 'As datas estão em eras diferentes: 44 + 79 = 123. Como não há ano zero, tira-se 1: 122 anos.' },
    { tipo: 'multi', id: 'xkaksy', n: 3, q: 'Uma moeda antiga de metal tem o rosto de um imperador e uma inscrição. De que **três tipos** de fonte dá informação?', ops: ['Material', 'Escrita', 'Iconográfica', 'Oral'], certas: [0, 1, 2],
      porque: 'É um objeto (material), tem palavras (escrita) e tem um retrato (iconográfica). Não regista a voz de ninguém.' },
    { tipo: 'mc', id: '1hh0mer', n: 3, q: 'O que prova este documento com **mais segurança**?', visual: PLINIO, ops: ['Que todos os habitantes fugiram a tempo', 'Que alguém descreveu a nuvem que saiu do monte', 'Que o autor desenhou o vulcão em erupção'], certa: 1,
      porque: 'O texto descreve a forma da nuvem. Não fala de quem fugiu e não é um desenho: é uma descrição com palavras.' },
    { tipo: 'lacunas', n: 3, q: 'Completa sobre o esquema.', visual: AGUA, frase: 'A necessidade de água na cidade é uma ___ dos aquedutos; a água que chega às termas é uma ___ deles.', certas: ['causa', 'consequência'], banco: ['causa', 'consequência', 'fonte', 'década'],
      porque: 'A necessidade vem antes e explica a construção. A água nas termas vem depois, porque o aqueduto já existe.' },
  ],
  caderno: [
    { t: 'Um friso de muitos séculos', q: 'Observa o friso cronológico.', visual: LONGO, itens: [
      { p: 4, q: '**Identifica** o acontecimento mais antigo e o mais recente do friso.', r: 'O mais antigo é a fundação lendária de Roma (753 a.C.); o mais recente é a chegada dos muçulmanos (711).', c: [[4, 'Os dois certos.'], [2, 'Só um certo.']], l: 2 },
      { p: 6, q: '**Indica** o século de 753 a.C. e o de 711 e **explica** como chegaste lá.', r: 'Tapo os dois últimos algarismos e somo 1.\n> 753 a.C.: 7 + 1 = 8 | século VIII a.C.\n> 711: 7 + 1 = 8 | século VIII', c: [[6, 'Os dois séculos, com «a.C.» no primeiro, e a regra explicada.'], [4, 'Os dois séculos certos, sem explicação.'], [2, 'Só um século certo, ou falta «a.C.».']], l: 4 },
      { p: 6, q: '**Calcula** quantos anos passaram entre a fundação lendária de Roma e o fim do Império do Ocidente.', r: '> 753 + 476 = 1229\n> 1229 − 1 = 1228 | não há ano zero\n**R.:** Passaram 1228 anos.', c: [[6, '1228 anos, com os cálculos.'], [4, 'Soma as datas, mas não tira 1 (1229).'], [1, 'Só identifica as duas datas.']], dica: 'As duas datas estão do mesmo lado do nascimento de Cristo?', l: 4 },
      { p: 4, q: '**Justifica** a afirmação: «753 é um número maior do que 218, e 753 a.C. é mais antigo».', r: 'Antes de Cristo os anos contam para trás, até chegar ao ano 1 a.C. Por isso, quanto maior é o número, mais longe fica do nascimento de Cristo e mais antigo é o ano.', c: [[4, 'Diz que a.C. conta para trás e liga o número maior ao mais antigo.'], [2, 'Só uma das duas ideias.']], l: 3 },
    ] },
    { t: 'Uma mesa de museu', q: 'A figura mostra uma mesa de museu. As letras assinalam cinco fontes históricas.', visual: { v: 'foto', id: 'fontes-historicas', letras: ['mosaico', 'inscricao', 'estatua', 'papiro', 'anfora'] }, itens: [
      { p: 4, q: '**Classifica** a fonte C quanto ao tipo. Indica dois tipos.', r: 'É uma fonte **material**, porque é um objeto, e também **iconográfica**, porque é a imagem de uma pessoa.', c: [[4, 'Os dois tipos.'], [2, 'Só um tipo.']], l: 2 },
      { p: 6, q: '**Identifica** as duas fontes escritas e explica o que um historiador pode aprender com elas.', r: 'São a B, uma pedra com inscrição, e a D, um rolo de papiro. Lendo os textos, o historiador pode conhecer nomes, datas, leis ou o que as pessoas pensavam.', c: [[6, 'As duas fontes e o que se aprende com os textos.'], [4, 'As duas fontes, sem explicar.'], [2, 'Só uma fonte.']], l: 4 },
      { p: 6, q: '**Compara** as fontes A e D.', r: 'As duas dão informação sobre o passado. A A é um mosaico, uma fonte iconográfica, que se observa; a D é um papiro, uma fonte escrita, que se lê.', c: [[6, 'Diz uma semelhança e uma diferença.'], [3, 'Só a semelhança ou só a diferença.']], l: 4 },
    ] },
    { t: 'Ler o que um imperador escreveu', q: 'Lê o documento com atenção.', visual: AUGUSTO, itens: [
      { p: 6, q: '**Identifica** o tipo de fonte, o autor e a época do texto.', r: 'É uma fonte escrita, da autoria de Augusto, do início do século I d.C.', c: [[6, 'Tipo, autor e época.'], [4, 'Dois dos três.'], [2, 'Só um.']], l: 3 },
      { p: 4, q: '**Transcreve** a expressão que mostra que Augusto não decidiu sozinho reparar os templos.', r: '«Por ordem do Senado».', c: [[4, 'Copiada tal e qual, entre aspas.'], [2, 'A ideia certa, por outras palavras ou sem aspas.']], l: 1 },
      { p: 5, q: '**Explica** o que podemos concluir deste documento sobre Augusto.', r: 'Augusto quis mostrar que cuidou da cidade de Roma e dos deuses, mandando reparar templos e edifícios com grandes despesas.', c: [[5, 'Refere o cuidado com a cidade ou os deuses, com um exemplo do texto.'], [3, 'Só resume o texto, sem concluir.']], l: 3 },
      { p: 5, q: '**Justifica** porque é que o historiador não deve usar só este texto para conhecer o seu governo.', r: 'Foi o próprio Augusto que o escreveu, para mostrar o que fez de bom. Pode ter deixado de fora o que não lhe interessava. É preciso comparar com outras fontes.', c: [[5, 'Diz que o autor fala de si próprio e que é preciso comparar fontes.'], [3, 'Só uma das duas ideias.']], dica: 'Quem é que está a falar de quem?', l: 4 },
    ] },
    { t: 'O rio do Egito', q: 'Um autor grego do século V a.C., Heródoto, escreveu que o Egito era um presente do rio. Observa o esquema.', visual: NILO, itens: [
      { p: 4, q: '**Identifica** no esquema a causa das boas colheitas e uma consequência delas.', r: 'Causa: a cheia anual do Nilo deixa lama fértil. Consequência: sobram alimentos (ou a população cresce).', c: [[4, 'A causa e uma consequência.'], [2, 'Só uma das duas.']], l: 2 },
      { p: 6, q: '**Explica** a ideia de que o Egito era um presente do rio.', r: 'O Egito tem um clima muito seco. Era a cheia do Nilo que deixava lama fértil e água nos campos, o que permitia cultivar e viver ali.', c: [[6, 'Liga a cheia e a lama fértil à agricultura e à vida no Egito.'], [3, 'Diz só que o rio era importante, ou só fala da cheia.']], l: 4 },
      { p: 4, q: '**Indica** em que ano começou e em que ano acabou o século em que Heródoto escreveu.', r: 'O século V a.C. começou no ano 500 a.C. e acabou no ano 401 a.C.', c: [[4, 'Os dois anos, por esta ordem, com a.C.'], [2, 'Só um ano certo, ou anos trocados.']], dica: 'Antes de Cristo, os anos contam para trás.', l: 2 },
    ] },
  ],
};
