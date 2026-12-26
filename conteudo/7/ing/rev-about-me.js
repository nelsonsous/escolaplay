const fr = (partes, mostra) => ({ v: 'analise', lg: 'en', partes, ...(mostra ? { mostra: true } : {}) });
const owen = { v: 'cartao', lg: 'en', titulo: 'Club card', avatar: 'coruja', campos: [['Name', 'Owen'], ['Age', '12'], ['From', 'Wales'], ['Pet', 'a rabbit'], ['Hobbies', 'drawing, cycling']] };
const priya = { v: 'semana', lg: 'en', dias: ['Monday', 'Tuesday', 'Wednesday'], celas: [['swimming', 'judo', 'the violin']] };
const paises = { v: 'tabela', cab: ['Country', 'Capital'], linhas: [['England', 'London'], ['Scotland', 'Edinburgh'], ['Wales', 'Cardiff'], ['Northern Ireland', 'Belfast']] };
const cabelo = fr([['long', 'length'], ['curly', 'type'], ['brown', 'colour'], ['hair', 'noun']]);
const noah = { v: 'mensagem', lg: 'en', de: 'noah@exemplo.pt', para: 'yara@exemplo.pt', assunto: 'Your new pen friend', texto: 'Hello Yara!\nMy name’s Noah and I’m twelve. I’m from Glasgow, in Scotland. My birthday is on 3rd October.\nI’ve got one sister, Isla. She’s nine. I haven’t got a brother.\nI’m short and I’ve got short straight red hair and blue eyes. I’m quiet but I’m very patient.\nI love playing chess and I go skateboarding on Sundays. I hate doing the washing-up!\nBye,\nNoah' };

export default {
  objetivos: [
    'Consigo apresentar-me e dizer a minha nacionalidade e os meus passatempos.',
    'Sei usar «to be» e «have got» em frases afirmativas, negativas e perguntas.',
    'Sei usar os possessivos e o «’s».',
    'Consigo descrever uma pessoa por fora e por dentro.',
  ],
  licao: [
    { t: 'texto', titulo: 'Who are you?', visual: { v: 'foto', id: 'pip-dialogo', nomes: true, rot: { 'balao-pip': 'How old are you?', 'balao-coelho': 'I’m twelve.' } },
      corpo: 'A idade diz-se com **to be**: *I **am** twelve* (nunca «I have twelve»).\n- **on** + data completa: *on 8th June*\n- **in** + só o mês: *in June*\nOrdinais: 1st first, 2nd second, 3rd third, 21st twenty-first.' },
    { t: 'tabela', titulo: 'Países e nacionalidades', visual: { v: 'cartao', lg: 'en', titulo: 'Student card', avatar: 'raposa', campos: [['Name', 'Ana Luz'], ['From', 'Portugal'], ['Nationality', 'Portuguese']] }, cab: ['Country', 'Nationality'], linhas: [
      ['Portugal · Spain', 'Portuguese · Spanish'], ['France · Brazil', 'French · Brazilian'], ['the USA · China', 'American · Chinese'], ['England (London)', 'English'], ['Scotland (Edinburgh)', 'Scottish'], ['Wales (Cardiff)', 'Welsh'], ['Northern Ireland (Belfast)', 'Northern Irish']] },
    { t: 'exemplo', titulo: 'Hobbies: play, go, do', visual: { v: 'vocab', lg: 'en', ids: ['play-football', 'play-the-piano', 'swim', 'ride-a-bike'] }, passos: [
      '**play** com jogos com bola, jogos e instrumentos: *play football, play chess, play the violin*.',
      '**go** com atividades em -ing: *go swimming, go cycling*.',
      '**do** com artes marciais e ginástica: *do judo, do gymnastics*.',
      'Depois de **like, love, hate**, o verbo leva **-ing**: *I love drawing.*',
      'Atenção: swim → swi**mm**ing; dance → danc**ing** (perde o e).'] },
    { t: 'tabela', titulo: 'To be e have got', visual: fr([['Has', 'auxiliar antes'], ['your dad', 'sujeito'], ['got', 'got depois'], ['a beard?', 'o que tem']], true), cab: ['', 'To be', 'Have got'], linhas: [
      ['Afirmativa', 'I’m, he’s, they’re', 'I’ve got, he’s got'], ['Negativa', 'I’m not, he isn’t', 'I haven’t got, he hasn’t got'], ['Pergunta', '**Is** she…?', '**Have** you **got**…?'], ['Resposta curta', 'Yes, she is.', 'Yes, I have.']] },
    { t: 'compara', titulo: '*’s*: *is*, *has* ou posse?', visual: fr([['Tom’s', 'posse: do Tom'], ['dog', 'o que é dele'], ['’s', 'is'], ['funny', 'como é']], true),
      a: { titulo: 'is ou has', corpo: '*She’s tall.* = She **is** tall.\n*She’s got a bike.* = She **has** got.\nSe vem **got**, é **has**.' },
      b: { titulo: 'posse', corpo: '*Nia’s bag*: a mala da Nia.\nPlural em -s: *my parents’ car*.\nPlural irregular: *the children’s toys*.' } },
    { t: 'tabela', titulo: 'Pronomes e possessivos', visual: { v: 'foto', id: 'familia', lg: 'en' }, cab: ['Pronome', 'Possessivo'], linhas: [
      ['I', 'my'], ['you', 'your'], ['he · she', 'his · her'], ['it (animal, coisa)', 'its'], ['we · they', 'our · their']] },
    { t: 'tabela', titulo: 'Perguntar', visual: { v: 'dialogo', lg: 'en', falas: [['Nia', 'What does «shy» mean?'], ['Teacher', 'It means «tímido».'], ['Nia', 'How do you spell it?']] }, cab: ['Question word', 'Pergunta por'], linhas: [
      ['What · Which', 'o quê · qual (entre opções)'], ['Where · When', 'onde · quando'], ['Who · Whose', 'quem · de quem'], ['Why · How', 'porquê · como'], ['How old · How many', 'idade · quantos']] },
    { t: 'exemplo', titulo: 'Descrever uma pessoa', visual: fr([['long', 'comprimento'], ['curly', 'tipo'], ['brown', 'cor'], ['hair', 'nome']], true), passos: [
      '**What does she look like?** pede a aparência: *tall, short, slim, glasses, freckles*.',
      'No cabelo, primeiro o **comprimento** (long, short) e o **tipo** (straight, wavy, curly).',
      'Depois a **cor** e no fim o nome: *long curly brown **hair**.*',
      '**What is she like?** pede o feitio: *kind, funny, clever, polite*.',
      'Contrários: *shy / outgoing, lazy / hard-working, generous / selfish*.'] },
    { t: 'erro', titulo: 'Erros que tiram pontos', corpo: '- «Do you have got…?» → **Have you got…?**\n- «Yes, I’m.» → **Yes, I am.**\n- «She have got» → **She has got**\n- «I amn’t» → **I’m not**\n- **his** ou **her** depende do dono, não da coisa.\n- Great Britain: England, Scotland e Wales. O **UK** junta Northern Ireland.' },
    { t: 'verifica', q: 'Que resposta curta está certa para «Is Luca twelve?»', visual: { v: 'dialogo', lg: 'en', falas: [['Maya', 'Is Luca twelve?'], ['Noah', '…']] }, ops: ['Yes, he’s.', 'Yes, he is.', 'Yes, he has.'], certa: 1,
      porque: 'A pergunta usa **is**, por isso responde-se com **is**. Na resposta curta afirmativa não se contrai.' },
  ],
  exercicios: [
    { tipo: 'mc', n: 1, voz: 'en', q: 'What nationality is Owen?', visual: owen, ops: ['English', 'Scottish', 'Welsh'], certa: 2,
      porque: 'O cartão diz **From: Wales**. Quem é de Wales é **Welsh**.' },
    { tipo: 'vf', n: 1, voz: 'en', q: 'Observa a imagem. «He plays the piano.»', visual: { v: 'objeto', id: 'play-the-guitar' }, certa: false,
      porque: 'Na imagem, o rapaz toca guitarra: *He plays **the guitar***. Os instrumentos vão com **play**.' },
    { tipo: 'pares', n: 1, voz: 'en', q: 'Liga cada pergunta à resposta.', pares: [['What’s your name?', 'It’s Maya.'], ['How old are you?', 'I’m eleven.'], ['Where are you from?', 'I’m from Spain.'], ['When’s your birthday?', 'It’s in July.']],
      porque: 'A palavra de pergunta diz o que se quer: **what** nome, **how old** idade, **where** lugar, **when** data.' },
    { tipo: 'grupos', n: 1, voz: 'en', q: '*Play*, *go* ou *do*? Junta cada atividade ao seu verbo.', grupos: ['play', 'go', 'do'], itens: [['img:play-football|football', 0], ['img:swim|swimming', 1], ['karate', 2], ['img:play-the-piano|the piano', 0], ['img:ride-a-bike|cycling', 1], ['gymnastics', 2]],
      porque: '**play** com jogos e instrumentos, **go** com -ing e **do** com artes marciais e ginástica.' },
    { tipo: 'escreve', id: 'rmrmpm', n: 1, voz: 'en', q: 'Completa com **um verbo**: «On Tuesday, Priya ___ judo.»', visual: priya, certas: ['does', 'has', 'practises'],
      porque: 'O judo pede **do**. Com *she*, o verbo fica **does**.' },
    { tipo: 'mc', n: 1, voz: 'en', q: 'Observa a imagem. Completa: «She loves ___.»', visual: { v: 'objeto', id: 'ride-a-bike' }, ops: ['riding her bike', 'skating', 'rideing her bike'], certa: 0,
      porque: 'A imagem mostra uma bicicleta. Depois de **love** vem -ing, e *ride* perde o **e**: **riding**.' },
    { tipo: 'pares', n: 1, voz: 'en', q: 'Liga o pronome ao possessivo.', pares: [['I', 'my'], ['he', 'his'], ['she', 'her'], ['we', 'our'], ['they', 'their']],
      porque: 'Cada pronome tem o seu possessivo. **Their** é deles ou delas; **our** é nosso.' },
    { tipo: 'lacunas', n: 2, voz: 'en', q: 'Completa com o verbo to be.', visual: noah, frase: 'Noah ___ from Scotland. Isla ___ his sister. Yara, you ___ his new friend!', certas: ['is', 'is', 'are'], banco: ['is', 'is', 'are', 'am', 'has'],
      porque: 'Com *he* e com um nome só usa-se **is**; com *you* usa-se **are**.' },
    { tipo: 'toca', id: 'xwk59p', n: 2, voz: 'en', q: 'Toca na palavra que torna a frase **negativa**.', visual: fr([['My sister', 'sujeito'], ['hasn’t', 'negação'], ['got', 'got'], ['a bike', 'o que não tem']]), certa: 'p2',
      porque: '**Hasn’t** é *has not*: a negação junta-se ao **has**, antes do **got**.' },
    { tipo: 'mc', n: 2, voz: 'en', q: 'Nesta frase, o que quer dizer **’s**?', visual: fr([['He', 'sujeito'], ['’s', '?'], ['got', 'got'], ['green eyes', 'o que tem']]), ops: ['is', 'has', 'a posse'], certa: 1,
      porque: 'A seguir vem **got**, por isso é **has**: *He has got green eyes*.' },
    { tipo: 'mc', n: 2, voz: 'en', q: 'Qual é a pergunta certa para esta frase?', visual: fr([['They', 'sujeito'], ['have got', 'verbo'], ['a garden.', 'o que têm']]), ops: ['Do they have got a garden?', 'They have got a garden?', 'Have they got a garden?'], certa: 2,
      porque: '**Have** salta para antes do sujeito e **got** fica depois. Nunca se usa *do* com **have got**.' },
    { tipo: 'escreve', id: 'w4nlha', n: 2, voz: 'en', q: 'Olha para o cartão do Owen. «Has he got a pet?» Escreve a **resposta curta**.', visual: owen, certas: ['Yes, he has.', 'Yes, he has'],
      porque: 'O cartão mostra um coelho. A resposta curta repete **has** e usa o pronome **he**, sem *got*.' },
    { tipo: 'legenda', id: '1s9e468', n: 2, voz: 'en', q: 'O que indica cada palavra: o **comprimento**, o **tipo**, a **cor** ou o **nome**?', visual: cabelo, partes: ['p1', 'p2', 'p3', 'p4'],
      porque: 'A ordem é **length, type, colour** e só depois o nome: *long curly brown hair*.' },
    { tipo: 'mc', n: 2, voz: 'en', q: 'Completa a fala de Maya.', visual: { v: 'dialogo', lg: 'en', falas: [['Maya', 'This is Dinis and this is ___ sister, Bia.']] }, ops: ['his', 'her', 'its'], certa: 0,
      porque: 'O dono é o **Dinis**, um rapaz: **his**. O facto de Bia ser rapariga não conta.' },
    { tipo: 'mc', n: 2, voz: 'en', q: 'Que palavra falta na pergunta?', visual: { v: 'dialogo', lg: 'en', falas: [['Luca', '___ bag is this?'], ['Nia', 'It’s Priya’s.']] }, ops: ['Who', 'Whose', 'Where'], certa: 1,
      porque: 'A resposta diz de quem é, por isso pergunta-se com **Whose**. *Who* é só «quem».' },
    { tipo: 'mc', id: '1b7n918', n: 2, voz: 'en', q: 'O carro é dos teus pais. Como se escreve isso **em inglês**?', visual: { v: 'tabela', cab: ['Owner', 'Thing'], linhas: [['my parents', 'car']] }, ops: ['my parent’s car', 'my parents’s car', 'my parents’ car'], certa: 2,
      porque: '**Parents** já é plural e acaba em -s: junta-se só o apóstrofo.' },
    { tipo: 'mc', n: 2, voz: 'en', q: 'Ouve. Quem é descrito?', ouvir: 'He is tall and slim. He has got short black hair and he wears glasses.', visual: { v: 'tabela', cab: ['', 'Height', 'Hair', 'Glasses'], linhas: [['Luca', 'tall', 'short black', 'no'], ['Oscar', 'tall', 'short black', 'yes'], ['Ethan', 'short', 'short black', 'yes']] }, ops: ['Luca', 'Ethan', 'Oscar'], certa: 2,
      porque: 'São precisas as três pistas: **tall**, **short black hair** e **glasses**. Só o Oscar tem as três.' },
    { tipo: 'grupos', id: '1h2yaa8', n: 3, voz: 'en', q: 'O que quer dizer o **’s** em cada frase?', grupos: ['is', 'has', 'posse'], itens: [['He’s my cousin.', 0], ['She’s got a kite.', 1], ['This is Nia’s hat.', 2], ['It’s very cold.', 0], ['Oscar’s got braces.', 1], ['My dad’s car is old.', 2]],
      porque: 'Com **got** é *has*; antes de um nome que pertence a alguém é posse; nos outros casos é *is*.' },
    { tipo: 'escreve', id: 'irdlkc', n: 3, voz: 'en', q: 'Observa o animal. **Completa**: «The ___ is eating its food.»', visual: { v: 'objeto', id: 'rabbit' }, certas: ['rabbit', 'bunny'],
      porque: 'O animal da imagem é um coelho, **rabbit**. **Its** é o possessivo dos animais; *it’s* quer dizer *it is*.' },
    { tipo: 'lacunas', n: 3, voz: 'en', q: 'Completa as perguntas a partir das respostas.', visual: { v: 'dialogo', lg: 'en', falas: [['A', '___ is your name?'], ['B', 'Ethan.'], ['A', '___ are you from?'], ['B', 'Belfast.'], ['A', '___ old are you?'], ['B', 'Eleven.']] }, frase: '___ is your name? ___ are you from? ___ old are you?', certas: ['What', 'Where', 'How'], banco: ['What', 'Where', 'How', 'Who', 'When'],
      porque: '**What** pergunta o nome, **where** o lugar e **how old** a idade.' },
    { tipo: 'mc', n: 3, voz: 'en', q: 'Que pergunta fez o Luca?', visual: { v: 'dialogo', lg: 'en', falas: [['Luca', '…?'], ['Maya', 'She’s very generous, but a bit shy.']] }, ops: ['What does she look like?', 'What is she like?', 'What does she like?'], certa: 1,
      porque: 'A resposta fala do feitio: **What is she like?** *Look like* é a aparência e *does she like* os gostos.' },
    { tipo: 'vf', n: 3, voz: 'en', q: '«Belfast is in Great Britain.»', visual: paises, certa: false,
      porque: 'Belfast é a capital da **Northern Ireland**, que faz parte do **UK**, mas não da Great Britain.' },
    { tipo: 'multi', n: 3, voz: 'en', q: 'Quais são as duas frases certas?', ops: ['She have got a dog.', 'Yes, we are.', 'I have twelve years old.', 'The children’s bags are here.'], certas: [1, 3],
      porque: 'Diz-se *She **has** got* e *I **am** twelve*. Na resposta curta não se contrai, e *children* leva **’s**.' },
    { tipo: 'ordena', n: 2, voz: 'en', q: 'Ordena as palavras para descreveres o cabelo.', itens: ['Nia has got', 'short', 'wavy', 'black', 'hair.'],
      porque: 'Comprimento (**short**), tipo (**wavy**), cor (**black**) e o nome no fim.' },
    { tipo: 'multi', n: 3, voz: 'en', q: 'Observa a família. Quais são as duas frases certas?', visual: { v: 'foto', id: 'familia', nomes: false }, ops: ['The grandfather has got glasses.', 'The father hasn’t got a beard.', 'The mother has got a bag.', 'The baby has got a ball.'], certas: [0, 2],
      porque: 'O avô usa óculos e a mãe traz uma mala. O pai **tem** barba, e a bola é do rapaz do boné.' },
  ],
  caderno: [
    { t: 'A new pen friend', q: 'Lê a mensagem de Noah.', visual: noah, itens: [
      { p: 8, q: '**Classifica** as afirmações como verdadeiras ou falsas e corrige as falsas.', vf: [['Noah is from Scotland.', true], ['His birthday is in August.', false, 'His birthday is in October.'], ['He has got a brother.', false, 'He hasn’t got a brother. He has got a sister.'], ['He has got red hair.', true]],
        r: 'V. F — His birthday is in October. F — He hasn’t got a brother. He has got a sister. V.', c: [[8, 'Quatro certas, com as duas correções bem escritas.'], [6, 'Quatro certas, mas uma correção com erros.'], [4, 'Duas ou três certas.'], [2, 'Uma certa.']], l: 4 },
      { p: 8, q: '**Responde** com frases completas: a) How old is Isla? b) What does Noah look like? c) What does he do on Sundays?', r: 'a) She is nine.\nb) He is short and he has got short straight red hair and blue eyes.\nc) He goes skateboarding.', c: [[8, 'Três respostas completas e certas.'], [6, 'As três ideias certas, com pequenos erros.'], [4, 'Duas respostas certas.'], [2, 'Uma resposta certa.']], l: 5 },
      { p: 6, q: '**Transcreve** dois adjetivos sobre a personalidade de Noah e escreve o que querem dizer.', r: '**quiet** — calado; **patient** — paciente.', c: [[6, 'Dois adjetivos certos, com o significado.'], [4, 'Dois adjetivos, mas só um significado.'], [2, 'Um adjetivo certo.']], l: 2 },
    ] },
    { t: 'Meet Priya', q: 'Este é o cartão de Priya.', visual: { v: 'cartao', lg: 'en', titulo: 'Exchange student', avatar: 'panda', campos: [['Name', 'Priya'], ['Age', '11'], ['From', 'England'], ['Hair', 'black, long, wavy'], ['Eyes', 'brown'], ['Likes', 'dance, read']] }, itens: [
      { p: 8, q: '**Completa** a apresentação em quatro frases: idade, nacionalidade, cabelo e gostos. Começa por «Priya is…».', r: 'Priya is eleven. She is English. She has got long wavy black hair. She likes dancing and reading.', c: [[8, 'Quatro frases certas, com o cabelo na ordem certa e os verbos em -ing.'], [6, 'As quatro ideias, com um erro.'], [4, 'Duas ou três frases certas.'], [2, 'Uma frase certa.']], dica: 'Cabelo: comprimento, tipo, cor.', l: 5 },
      { p: 6, q: '**Completa** as perguntas para estas respostas: a) «I’m eleven.» b) «I’m from England.»', r: 'a) **How old are you?**\nb) **Where are you from?**', c: [[6, 'Duas perguntas certas.'], [3, 'Uma pergunta certa.']], l: 2 },
      { p: 6, q: '**Explica** a diferença entre «What does Priya look like?» e «What is Priya like?» e responde à primeira.', r: 'A primeira pergunta pela **aparência**; a segunda, pelo **feitio**. She has got long wavy black hair and brown eyes.', c: [[6, 'Explica as duas perguntas e responde com a aparência.'], [4, 'Explica as duas, mas não responde.'], [2, 'Explica só uma.']], l: 4 },
    ] },
    { t: 'Grammar workshop', q: 'Parte das frases dadas e escreve sempre a frase toda.', visual: fr([['Dinis', ''], ['has got', ''], ['a new kite.', '']]), itens: [
      { p: 8, q: '**Completa** as transformações da frase da figura: a) negativa; b) pergunta; c) resposta curta afirmativa.', r: 'a) Dinis hasn’t got a new kite.\nb) Has Dinis got a new kite?\nc) Yes, he has.', c: [[8, 'As três certas.'], [5, 'Duas certas.'], [2, 'Uma certa.']], l: 3 },
      { p: 6, q: '**Completa** com possessivos: a) «We love ___ school.» b) «Bia and ___ brother are here.» c) «The cat is in ___ basket.»', r: 'a) our b) her c) its', c: [[6, 'Três certos.'], [4, 'Dois certos.'], [2, 'Um certo.']], l: 2 },
      { p: 6, q: '**Representa** com o possessivo «’s»: a) the bike / Oscar; b) the books / the students; c) the shoes / the men.', r: 'a) Oscar’s bike b) the students’ books c) the men’s shoes', c: [[6, 'Três certos.'], [4, 'Dois certos.'], [2, 'Um certo.']], dica: 'O plural acaba em -s ou é irregular?', l: 3 },
    ] },
    { t: 'About me', q: 'Escreve sobre ti. As imagens dão ideias de passatempos.', visual: { v: 'vocab', lg: 'en', ids: ['play-football', 'play-the-guitar', 'read', 'swim', 'ride-a-bike', 'draw'] }, itens: [
      { p: 12, eu: true, q: '**Descreve-te**: *Write 50 to 70 words about you.* Diz quem és, como és por fora e por dentro e do que gostas. Usa **to be** e **have got**.', r: 'Exemplo: Hello! My name’s Gil and I’m twelve. I’m Portuguese. My birthday is in April. I’m of medium height and I’ve got short straight brown hair and green eyes. I’m friendly and hard-working, but sometimes I’m impatient. I love drawing and I go cycling at the weekend. I’ve got a dog. His name is Bolt.',
        c: [[12, 'Trata os quatro temas, usa bem to be e have got e quase não tem erros.'], [9, 'Trata os quatro temas, com alguns erros.'], [6, 'Faltam um ou dois temas ou há muitos erros.'], [3, 'Só algumas frases soltas.']], l: 8 },
    ] },
  ],
};
