const casa = { v: 'mensagem', lg: 'en', de: 'goncalo@exemplo.pt', para: 'dinis@exemplo.pt', assunto: 'How to get to my house', texto: "Hello Dinis! I'm so happy you're coming on Saturday.\nLeave the train station and turn right. Go straight on until you see the post office. Turn left there, into Green Street. Walk past the library and the chemist's. Then cross the road at the traffic lights.\nMy building is opposite the park, between a bakery and a small bank. It has got a blue door. It takes about ten minutes on foot.\nGonçalo" };
const onde = { v: 'foto', id: 'onde-esta', lg: 'en', rot: { in: 'in', on: 'on', under: 'under', behind: 'behind', 'in-front-of': 'in front of', 'next-to': 'next to' } };
const rua = (nome, sitios) => ({ v: 'vila', lg: 'en', l: 2, c: 3, ruas: { 0: nome }, sitios, nomes: Object.keys(sitios) });
const planta = rua('Green Street', { banco: [0, 0], biblioteca: [0, 1], cafe: [0, 2], escola: [1, 0], parque: [1, 1], padaria: [1, 2] });
const cidade = { v: 'vila', lg: 'en', sitios: { farmacia: [0, 0], correios: [0, 1], biblioteca: [0, 2], padaria: [1, 0], esquadra: [1, 1], camara: [1, 2], livraria: [2, 0], banco: [2, 1], igreja: [2, 2] } };
const rosa = { v: 'rosa', n: 4, rot: { norte: 'N', este: 'E', sul: 'S', oeste: 'W' }, nomes: ['norte', 'este', 'sul', 'oeste'] };

export default {
  objetivos: [
    'Sei o nome de lugares e serviços de uma cidade.',
    'Consigo dizer onde fica um lugar com preposições.',
    'Consigo pedir e dar indicações.',
  ],
  licao: [
    { t: 'tabela', titulo: 'Lugares e serviços', visual: { v: 'vocab', ids: ['library', 'bookshop', 'bakery', 'post-office', 'police-station', 'town-hall'], lg: 'en', nomes: true }, cab: ['English', 'Português'], linhas: [
      ["chemist's", 'farmácia'], ['post office', 'correios'], ['library', 'biblioteca'], ['bakery', 'padaria'], ['police station', 'esquadra'], ['town hall', 'câmara municipal'], ['bookshop', 'livraria'], ['bank', 'banco'], ['church', 'igreja'], ['bridge', 'ponte'], ['traffic lights', 'semáforo']] },
    { t: 'texto', titulo: 'Numa planta', visual: cidade,
      corpo: '*The library is next to the post office.*\n*The police station is in the middle of the town.*' },
    { t: 'tabela', titulo: 'Onde fica?', visual: onde, cab: ['Preposição', 'Significado'], linhas: [
      ['in', 'dentro de'], ['on', 'em cima de'], ['under', 'debaixo de'], ['next to / beside', 'ao lado de'], ['between… and…', 'entre… e…'], ['opposite / across from', 'em frente, do outro lado'], ['behind', 'atrás de'], ['in front of', 'à frente de'], ['on the corner', 'na esquina']] },
    { t: 'compara', titulo: 'opposite ou in front of?', visual: planta,
      a: { titulo: 'opposite', corpo: 'Frente a frente, com a rua no meio.\n*The bank is opposite the school.*' },
      b: { titulo: 'in front of', corpo: 'Mesmo à frente, do mesmo lado.\n*The car is in front of the bank.*' } },
    { t: 'texto', titulo: 'next to e between', visual: planta,
      corpo: 'A Green Street passa pelo meio desta planta.\n*The library is **between** the bank **and** the café.*\n*The park is **next to** the school.*\n*The bakery is **opposite** the café.*' },
    { t: 'texto', titulo: 'Pedir indicações', visual: { v: 'dialogo', lg: 'en', falas: [['Mia', 'Excuse me, how do I get to the station?'], ['Man', 'Go straight on and turn left.'], ['Mia', 'Thank you very much.']] },
      corpo: 'Começa com delicadeza:\n- **Excuse me**, where is the library?\n- Is there a chemist\'s **near here**?\n- **How do I get to** the station?' },
    { t: 'exemplo', titulo: 'Dar indicações', visual: { v: 'cadeia', elos: ['go straight on', 'turn left', 'cross the road', "it's on your right"] }, passos: [
      '**Go straight on** até ao cruzamento.', '**Turn left** (ou **right**) no semáforo (**at** the traffic lights).', '**Take the second turning on the right**: vira na segunda rua à direita.', 'Diz onde está: *It\'s **on your left**, opposite the park.*'] },
    { t: 'texto', titulo: '*Left* e *right*', visual: rosa,
      corpo: '**left**: esquerda. **right**: direita.\nDepende para onde olhas. Virado para **N**, a tua esquerda é **W** e a direita é **E**.\nSe deres meia-volta, os lados trocam.' },
    { t: 'verifica', q: 'Que palavra completa: «The library is ___ the bank and the café»?', visual: planta, ops: ['opposite', 'between', 'behind'], certa: 1,
      porque: 'A biblioteca está no meio, com dois pontos de referência ligados por **and**: **between… and…**.' },
    { t: 'erro', titulo: 'library não é livraria', visual: { v: 'vocab', ids: ['library', 'bookshop'], lg: 'en', nomes: true }, corpo: '**Library** é a biblioteca: emprestam livros.\n**Bookshop** é a livraria: vendem livros.' },
  ],
  exercicios: [
    { tipo: 'pares', n: 1, voz: 'en', q: 'Liga cada lugar ao que lá fazes.', pares: [["chemist's", 'buy medicine'], ['library', 'borrow books'], ['bakery', 'buy bread'], ['post office', 'send a parcel'], ['bank', 'change money']],
      porque: 'Liga cada verbo ao serviço: **borrow** é pedir emprestado e **parcel** é uma encomenda.' },
    { tipo: 'mc', n: 1, voz: 'en', q: 'Onde podes comprar um romance (**a novel**)?', ops: ['At a library', 'At a bookshop', 'At a bakery'], certa: 1,
      porque: '**Buy** é comprar, por isso é a livraria, **bookshop**. A *library* só empresta.' },
    { tipo: 'vf', n: 1, voz: 'en', q: 'Estás virado para **N**. «If you turn left, you go W.»', visual: rosa, certa: true,
      porque: '**Left** é esquerda. Virado para o Norte, à tua esquerda fica o Oeste (**W**).' },
    { tipo: 'escreve', id: 'wsx260', n: 1, voz: 'en', q: 'Olha para o gato e **completa**: «The cat is ___ the box.»', visual: { v: 'preposicoes', pos: 'behind' }, certas: ['behind'],
      porque: '**Behind** é atrás de. Ao contrário de *in front of*, não leva *of*.' },
    { tipo: 'toca', n: 1, voz: 'en', q: 'Toca na figura que mostra **next to**.', visual: onde, certa: 'next-to',
      porque: '**Next to** quer dizer ao lado: o gato e a caixa estão lado a lado.' },
    { tipo: 'mc', n: 1, voz: 'en', q: 'Ouve. De que lugar se fala?', ouvir: 'police station', ops: ['Police station', 'Petrol station', 'Bus station'], certa: 0,
      porque: '**Station** repete-se nas três: a diferença está na primeira palavra, **police**.' },
    { tipo: 'mc', n: 2, voz: 'en', q: 'Observa a planta. Que frase está certa?', visual: planta, ops: ['The library is opposite the park.', 'The library is behind the bank.', 'The library is next to the park.'], certa: 0,
      porque: 'A biblioteca e o parque estão frente a frente, com a rua no meio: **opposite**.' },
    { tipo: 'ordena', n: 2, voz: 'en', q: 'Ordena as palavras para perguntares com delicadeza.', itens: ['Excuse me,', 'how', 'do I', 'get to', 'the station?'],
      porque: 'Primeiro chama-se a atenção com **Excuse me**, depois vem **how do I get to** e o destino.' },
    { tipo: 'lacunas', n: 2, voz: 'en', q: 'Completa as indicações.', visual: { v: 'cadeia', elos: ['straight', 'traffic lights: right', 'bank: left side'] }, frase: 'Go straight ___, then turn right ___ the traffic lights. The bank is ___ your left.', certas: ['on', 'at', 'on'], banco: ['on', 'at', 'on', 'in', 'to'],
      porque: 'São expressões fixas: **go straight on**, **at** the traffic lights (num ponto) e **on** your left.' },
    { tipo: 'mc', n: 2, voz: 'en', q: 'O que deve Dinis fazer quando sair da estação?', visual: casa, ops: ['Turn left', 'Turn right', 'Cross the road'], certa: 1,
      porque: 'A primeira instrução é «Leave the train station and turn right». Virar à esquerda só vem nos correios.' },
    { tipo: 'vf', n: 2, voz: 'en', q: "«Gonçalo's building is opposite the park.»", visual: casa, certa: true,
      porque: 'O email diz «My building is opposite the park, between a bakery and a small bank».' },
    { tipo: 'multi', id: 'ydwiso', n: 3, voz: 'en', q: 'Quais são os **dois lugares** por onde Dinis passa em Green Street?', visual: casa, ops: ['The library', 'The post office', "The chemist's", 'The bakery'], certas: [0, 2],
      porque: 'Green Street começa depois dos correios. A padaria está junto à casa, do outro lado da estrada.' },
    { tipo: 'legenda', id: 'rixl15', n: 2, voz: 'en', q: 'Onde está o gato? Dá a cada número a **preposição** certa.', visual: onde, partes: ['behind', 'in-front-of', 'under', 'next-to'], banco: ['between'],
      porque: '**Behind** é atrás, **in front of** à frente, **under** debaixo e **next to** ao lado.' },
    { tipo: 'mc', id: '1qhvg1u', n: 2, voz: 'en', q: 'Ouve e olha para a planta. **Que lugar** é? «It’s opposite the bank.»', ouvir: "It's opposite the bank.", visual: planta, ops: ['the park', 'the library', 'the school'], certa: 2,
      porque: 'Frente ao banco, do outro lado da rua, está a escola: **school**.' },
    { tipo: 'escreve', id: '1ub1ktc', n: 3, voz: 'en', q: 'Olha para a planta: o café está **em frente** à padaria. Completa: «The café is ___ the bakery.»', visual: planta, certas: ['opposite', 'across from', 'facing'],
      porque: 'Frente a frente, com a rua no meio, é **opposite** (ou *across from*). *In front of* seria do mesmo lado.' },
    { tipo: 'ordena', n: 3, voz: 'en', q: 'Ouve e ordena as indicações.', ouvir: 'First, go straight on. Then turn right at the bank. After that, cross the bridge. Finally, you will see the library on your left.', itens: ['Go straight on.', 'Turn right at the bank.', 'Cross the bridge.', 'Find the library on your left.'],
      porque: 'Os conectores **first**, **then**, **after that** e **finally** mostram a ordem do caminho.' },
    { tipo: 'mc', id: '4xkew9', n: 3, voz: 'en', q: 'Estás virado para **N** e o café fica à tua esquerda. Dás meia-volta. Onde fica o café **agora**?', visual: rosa, ops: ['On your left', 'Behind you', 'On your right'], certa: 2,
      porque: 'O café continua a Oeste. Virado para Sul, o Oeste fica à tua direita: **on your right**.' },
    { tipo: 'grupos', id: '1avq3nf', n: 3, voz: 'en', q: 'Cada frase serve para **pedir** ou para **dar** indicações?', grupos: ['Asking', 'Giving'], itens: [['Is there a bank near here?', 0], ['Go past the school.', 1], ['Where is the post office, please?', 0], ["It's on your right.", 1], ['Could you tell me the way to the museum?', 0], ['Take the first turning.', 1]],
      porque: 'Quem pede usa perguntas. Quem dá usa o imperativo (*go, take*) ou diz onde fica (*It\'s…*).' },
    { tipo: 'mc', n: 1, voz: 'en', q: 'Observa a imagem. Que lugar é este?', visual: { v: 'objeto', id: 'hospital', lg: 'en' }, ops: ['Hospital', 'Chemist\'s', 'Town hall'], certa: 0, porque: 'A cruz vermelha marca o **hospital**.' },
    { tipo: 'escreve', id: '15cl935', n: 2, voz: 'en', q: 'Observa a imagem. **Completa**: «I need some stamps. I\'m going to the ___.»', visual: { v: 'objeto', id: 'post-office', lg: 'en' }, certas: ['post office'], porque: 'O envelope e o marco do correio mostram os correios: **post office**.' },
    { tipo: 'legenda', id: '23wemw', n: 2, voz: 'en', q: 'Observa o bairro visto de cima. Que **nome** tem cada lugar marcado?', visual: { v: 'foto', id: 'bairro', lg: 'en', rot: { escola: 'school', biblioteca: 'library', piscina: 'swimming pool', estacao: 'station', parque: 'park', mercado: 'market', igreja: 'church', castelo: 'castle', hospital: 'hospital' } }, partes: ['hospital', 'piscina', 'castelo', 'mercado'], banco: ['library'], porque: 'O **hospital** tem a cruz, a **swimming pool** água, o **castle** torres e o **market** toldos.' },
    { tipo: 'mc', n: 3, voz: 'en', q: 'Observa o bairro. Que frase está certa?', visual: { v: 'foto', id: 'bairro', lg: 'en', rot: { escola: 'school', biblioteca: 'library', piscina: 'swimming pool', estacao: 'station', parque: 'park', mercado: 'market', igreja: 'church', castelo: 'castle', hospital: 'hospital' }, nomes: false }, ops: ['The library is between the castle and the station.', 'The school is between the castle and the station.', 'The park is next to the castle.'], certa: 1, porque: 'A escola está no meio, entre o castelo e a estação: **between… and…**.' },
  ],
  caderno: [
    { t: 'The new square', q: 'Observa a planta. Os lugares de cima e de baixo estão frente a frente, com a King Street no meio.', visual: rua('King Street', { farmacia: [0, 0], livraria: [0, 1], padaria: [0, 2], correios: [1, 0], museu: [1, 1], cinema: [1, 2] }), itens: [
      { p: 8, q: '**Completa** as frases: a) The bookshop is ___ the chemist\'s ___ the bakery. b) The museum is ___ the bookshop.', r: 'a) The bookshop is **between** the chemist\'s **and** the bakery.\nb) The museum is **opposite** (across from) the bookshop.', c: [[8, 'As três palavras certas.'], [5, 'Duas palavras certas.'], [2, 'Uma palavra certa.']], l: 2 },
      { p: 8, q: '**Responde** com frases completas: a) Where is the cinema? b) Is there a post office in the square?', r: "a) The cinema is **next to** the museum. / The cinema is **opposite** the bakery.\nb) **Yes, there is.** It is next to the museum (opposite the chemist's).", c: [[8, 'Duas respostas completas e de acordo com a planta.'], [6, 'As ideias certas, com pequenos erros.'], [4, 'Só uma resposta certa.']], l: 3 },
      { p: 6, q: 'Estás nos correios e queres ir à padaria. **Completa** a pergunta delicada: «Excuse me, how…»', r: 'Excuse me, how **do I get to** the bakery?', c: [[6, 'Pergunta completa e na ordem certa.'], [3, 'Percebe-se, mas falta uma palavra ou a ordem está trocada.']], l: 2 },
    ] },
    { t: 'A message from Yara', q: 'Lê a mensagem de Yara.', visual: { v: 'mensagem', lg: 'en', de: 'yara@exemplo.pt', para: 'gil@exemplo.pt', assunto: 'The sports centre', texto: "Hi Gil!\nThe sports centre is easy to find. Get off the bus at the town hall. Go straight on and take the first turning on the left. Walk past the church. The sports centre is on your right, next to the police station. Don't cross the bridge!\nSee you at four,\nYara" }, itens: [
      { p: 8, q: '**Classifica** as afirmações como verdadeiras ou falsas e corrige as falsas.', vf: [['Gil should get off the bus at the church.', false, 'Gil should get off the bus at the town hall.'], ['Gil takes the first turning on the left.', true], ['The sports centre is on the left.', false, 'The sports centre is on the right.'], ['The police station is next to the sports centre.', true]],
        r: 'F — Gil should get off the bus at the town hall. V. F — The sports centre is on the right. V.', c: [[8, 'Quatro certas, com as duas correções bem escritas.'], [6, 'Quatro certas, mas uma correção com erros.'], [4, 'Duas ou três certas.'], [2, 'Uma certa.']], l: 4 },
      { p: 6, q: '**Transcreve** da mensagem três instruções no imperativo.', r: 'Três de: «Get off the bus», «Go straight on», «take the first turning on the left», «Walk past the church», «Don\'t cross the bridge».', c: [[6, 'Três instruções certas.'], [4, 'Duas certas.'], [2, 'Uma certa.']], l: 3 },
      { p: 8, q: '**Responde** com frases completas: a) Where should Gil get off the bus? b) What is next to the sports centre?', r: 'a) Gil should get off the bus **at the town hall**.\nb) The police station is next to the sports centre.', c: [[8, 'Duas respostas completas e certas.'], [6, 'As ideias certas, com pequenos erros.'], [4, 'Só uma resposta certa.']], l: 3 },
    ] },
    { t: 'Show the way', q: 'Um amigo inglês vai visitar-te. A sequência pode ajudar a organizar as indicações.', visual: { v: 'cadeia', elos: ['start', 'go straight on', 'turn', 'walk past…', 'arrive'] }, itens: [
      { p: 6, q: '**Completa** com o contrário: a) «Turn left.» → «Turn ___.» b) «The shop is behind the house.» → «The shop is ___ the house.»', r: 'a) Turn **right**.\nb) The shop is **in front of** the house.', c: [[6, 'As duas certas.'], [3, 'Só uma certa.']], l: 2 },
      { p: 12, eu: true, q: '**Descreve** um caminho: *Write 40 to 60 words explaining how to get from your school to a place you like.* Usa **first**, **then**, **finally** e duas preposições de lugar.', r: "Exemplo: Leave the school and turn left. First, go straight on until you see the church. Then take the second turning on the right and walk past the bank. Cross the road at the traffic lights. Finally, you will see the park on your left. It is next to the library, opposite a small café.",
        c: [[12, 'O caminho percebe-se do princípio ao fim, usa imperativo, conectores e duas preposições, quase sem erros (40 a 60 palavras).'], [9, 'Cumpre quase tudo, com alguns erros.'], [6, 'Texto curto ou sem conectores, com vários erros.'], [3, 'Só expressões soltas.']], dica: 'Nas indicações o verbo começa a frase: Go, Turn, Cross.', l: 8 },
    ] },
    { t: 'Around the school', q: 'Observa o bairro visto de cima. A escola está no centro.', visual: { v: 'foto', id: 'bairro', lg: 'en', rot: { escola: 'school', biblioteca: 'library', piscina: 'swimming pool', estacao: 'station', parque: 'park', mercado: 'market', igreja: 'church', castelo: 'castle', hospital: 'hospital' }, nomes: false }, itens: [{ p: 8, q: '**Responde** com frases completas: a) Where is the school? b) Is there a museum?', r: 'a) The school is between the castle and the station. (ou: between the library and the market)\nb) No, there isn\'t.', c: [[8, 'Duas respostas completas e certas.'], [6, 'As ideias certas, com pequenos erros.'], [4, 'Só uma resposta certa.']], l: 3 }, { p: 6, q: '**Completa**: «The market is ___ the church ___ the park.»', r: 'The market is **between** the church **and** the park.', c: [[6, 'As duas palavras certas.'], [3, 'Só uma certa.']], l: 1 }] },
  ],
};
