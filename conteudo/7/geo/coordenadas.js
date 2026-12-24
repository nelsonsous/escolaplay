const PARALELOS = ['equador', 'cancer', 'capricornio', 'artico', 'antartico'];
const grade = (pontos, extra) => ({ v: 'coordenadas', passo: 30, pontos, ...extra });
const QUATRO = grade({ A: [30, 60], B: [-30, 60], C: [30, -60], D: [-30, -60] });
const VILA = { v: 'vila', rosa: true, de: 'escola', sitios: { escola: [1, 1], museu: [0, 2], mercado: [2, 0], parque: [2, 2], igreja: [0, 0] } };
const BAIRRO = { v: 'vila', rosa: true, de: 'escola', sitios: { escola: [1, 1], biblioteca: [0, 1], hospital: [0, 0], mercado: [2, 1], museu: [1, 2], igreja: [2, 0] } };

export default {
  objetivos: [
    'Sei identificar o equador, o meridiano de Greenwich, os paralelos e os meridianos.',
    'Consigo localizar um lugar através da latitude e da longitude.',
    'Sei usar a rosa dos ventos para indicar direções.',
    'Consigo calcular distâncias reais com a escala de um mapa.',
  ],
  licao: [
    { t: 'texto', titulo: 'Duas linhas de partida', visual: { v: 'mapa', linhas: ['equador', 'greenwich'], grelha: 30 },
      corpo: 'Numa esfera não há cantos, por isso escolheram-se duas linhas de referência.\nO **equador** divide a Terra em hemisfério Norte e hemisfério Sul.\nO **meridiano de Greenwich**, que passa em Londres, e o seu oposto (180°) dividem-na em hemisfério Ocidental (Oeste) e Oriental (Este).' },
    { t: 'compara', titulo: 'Paralelos e meridianos', visual: { v: 'mapa', linhas: PARALELOS },
      a: { titulo: 'Paralelos', corpo: 'Círculos **paralelos ao equador**, menores junto aos polos. Medem a **latitude**. De norte para sul: Círculo Polar Ártico (66° 33′ N), Trópico de Câncer (23° 27′ N), equador, Trópico de Capricórnio, Círculo Polar Antártico.' },
      b: { titulo: 'Meridianos', corpo: 'Semicírculos que vão **de polo a polo**. Têm todos o mesmo comprimento. Medem a **longitude**.' } },
    { t: 'tabela', titulo: 'As coordenadas geográficas', visual: grade({ A: [60, -90], B: [-30, 120] }), cab: ['Coordenada', 'Distância angular a', 'Valores'], linhas: [
      ['Latitude', 'equador', '0° a 90°, Norte ou Sul'], ['Longitude', 'meridiano de Greenwich', '0° a 180°, Este ou Oeste']] },
    { t: 'exemplo', titulo: 'Ler um ponto no mapa', visual: grade({ A: [-30, -60] }, { letras: true }), passos: [
      'O ponto A está abaixo do equador: a latitude é **Sul**.',
      'Segue o paralelo até à margem esquerda: **30° S**.',
      'Está à esquerda de Greenwich: a longitude é **Oeste**. Desce pelo meridiano: **60° W**.',
      'Primeiro a latitude: **30° S, 60° W**. Na linha do equador escreve-se só 0°.'] },
    { t: 'texto', titulo: 'A rosa dos ventos', visual: { v: 'rosa' },
      corpo: '**Cardeais**: Norte (N), Sul (S), Este (E), Oeste (W, do inglês *west*; em alguns mapas vês O).\n**Colaterais**, a meio de dois cardeais: Nordeste (NE), Sudeste (SE), Sudoeste (SW), Noroeste (NW).\nNuma viagem, o **rumo** é a direção que se segue: latitude a descer vai para Sul, longitude Oeste a crescer vai para Oeste.' },
    { t: 'exemplo', titulo: 'Em que direção fica?', visual: VILA, passos: [
      'Pergunta: a partir da escola, em que direção fica o museu?',
      'Põe-te na **escola**, o ponto de partida, com o Norte para cima.',
      'O museu está para cima (Norte) e para a direita (Este).',
      'Junta os dois nomes: fica a **Nordeste**.'] },
    { t: 'tabela', titulo: 'A escala de um mapa', visual: { v: 'tabela', cab: ['Escala', '1 cm no mapa vale'], linhas: [['1 : 5 000', '50 m'], ['1 : 100 000', '1 km'], ['1 : 2 000 000', '20 km']] }, cab: ['Tipo', 'Como se lê'], linhas: [
      ['Numérica', '1 : 100 000, a realidade foi reduzida 100 000 vezes'], ['Gráfica', 'um segmento dividido, com a distância real escrita'], ['Maior escala', 'denominador menor: menos área, mais pormenor']] },
    { t: 'exemplo', titulo: 'Calcular distâncias', passos: [
      'Escala **1 : 300 000**: 1 cm vale 300 000 cm.',
      'Passa a quilómetros, dividindo por 100 000: 1 cm vale **3 km**.',
      'Do mapa para a realidade, **multiplica**: 4 cm são 4 × 3 = 12 km.',
      'Da realidade para o mapa, **divide**: 15 km são 15 : 3 = 5 cm.'] },
    { t: 'explora', titulo: 'Marca um ponto no globo', corpo: 'No laboratório, marca um ponto e lê as coordenadas. Depois desloca-o só para Este. Qual dos dois valores muda? E o que acontece à longitude quando passas os 180°?' },
    { t: 'verifica', q: 'Que coordenadas tem o ponto A?', visual: grade({ A: [60, -30] }, { letras: true }), ops: ['30° N, 60° W', '60° N, 30° W', '60° S, 30° E'], certa: 1,
      porque: 'A está a Norte do equador, no paralelo 60, e a Oeste de Greenwich, no meridiano 30. A latitude escreve-se primeiro.' },
  ],
  exercicios: [
    { tipo: 'mc', n: 1, q: 'Que linha está assinalada com «?»', visual: { v: 'mapa', linhas: ['equador', 'greenwich'], alvo: 'equador' }, ops: ['O meridiano de Greenwich', 'O equador', 'O Trópico de Câncer'], certa: 1,
      porque: 'É a linha horizontal a meio caminho dos polos, que divide Norte e Sul. Greenwich é a linha vertical.' },
    { tipo: 'grupos', n: 1, q: 'É característica dos paralelos ou dos meridianos?', grupos: ['Paralelos', 'Meridianos'], itens: [['vão de polo a polo', 1], ['o equador é um deles', 0], ['servem para medir a latitude', 0], ['Greenwich é um deles', 1], ['diminuem junto aos polos', 0], ['têm todos o mesmo comprimento', 1]],
      porque: 'Os paralelos são círculos deitados, como o equador, e medem latitude. Os meridianos unem os polos e medem longitude.' },
    { tipo: 'vf', n: 1, q: 'Neste mapa, poderia haver um ponto com latitude 120° N.', visual: grade({}), certa: false,
      porque: 'A latitude vai de 0° no equador a 90° nos polos. Só a longitude chega até 180°.' },
    { tipo: 'toca', n: 1, q: 'Toca no Sudoeste.', visual: { v: 'rosa' }, certa: 'sudoeste',
      porque: 'O Sudoeste fica a meio do Sul e do Oeste, em baixo e à esquerda quando o Norte está para cima.' },
    { tipo: 'legenda', n: 1, q: 'Arrasta cada ponto cardeal para o seu lugar.', visual: { v: 'rosa', n: 4 }, partes: ['este', 'norte', 'oeste', 'sul'],
      porque: 'Com o Norte para cima, o Sul fica em baixo, o Este à direita, onde o Sol nasce, e o Oeste à esquerda.' },
    { tipo: 'escreve', n: 1, q: 'Que rumo está assinalado com «?»', visual: { v: 'rosa', alvo: 'sudeste' }, certas: ['sudeste', 'SE', 'su-este'],
      porque: 'Fica a meio do Sul e do Este, por isso junta os dois nomes: Sudeste.' },
    { tipo: 'mc', n: 2, q: 'Quais são as coordenadas do ponto A?', visual: grade({ A: [30, -90] }, { letras: true }), ops: ['30° N, 90° W', '90° N, 30° W', '30° S, 90° E'], certa: 0,
      porque: 'A está a Norte do equador (30° N) e a Oeste de Greenwich (90° W). A latitude diz-se sempre primeiro.' },
    { tipo: 'toca', n: 2, q: 'Toca no ponto que fica a 30° S, 60° W.', visual: { ...QUATRO, rot: { A: 'A', B: 'B', C: 'C', D: 'D' } }, certa: 'D',
      porque: 'Sul fica abaixo do equador e Oeste à esquerda de Greenwich: é o ponto em baixo, à esquerda.' },
    { tipo: 'num', n: 3, q: 'Quantos graus de latitude separam os pontos A e B?', visual: grade({ A: [60, 90], B: [-30, 90] }, { letras: true }), certa: 90,
      porque: 'A está a 60° N e B a 30° S. Como estão em hemisférios diferentes, somam-se: 60 + 30 = 90 graus.' },
    { tipo: 'mc', n: 2, q: 'Uma cidade fica a 23° S e 43° W. Em que hemisférios está?', ops: ['Sul e Oriental', 'Norte e Ocidental', 'Sul e Ocidental', 'Norte e Oriental'], certa: 2,
      porque: 'O S da latitude indica o hemisfério Sul e o O da longitude indica o Ocidental. São as coordenadas aproximadas do Rio de Janeiro.' },
    { tipo: 'mc', n: 2, q: 'Qual destes lugares está mais longe do equador?', visual: { v: 'tabela', cab: ['Lugar', 'Latitude', 'Longitude'], linhas: [['A', '35° S', '10° E'], ['B', '20° N', '150° W'], ['C', '28° N', '80° E']] }, ops: ['Lugar A', 'Lugar B', 'Lugar C'], certa: 0,
      porque: 'A distância ao equador é dada pelo número da latitude, seja Norte ou Sul: 35° é o maior. A longitude não conta.' },
    { tipo: 'mc', n: 2, q: 'Estás na escola. Em que direção fica o mercado?', visual: { ...VILA, nomes: ['escola', 'mercado'] }, ops: ['Nordeste', 'Noroeste', 'Sudoeste'], certa: 2,
      porque: 'Partindo da escola, o mercado está para baixo (Sul) e para a esquerda (Oeste): Sudoeste.' },
    { tipo: 'toca', n: 3, q: 'Sais da escola, andas um quarteirão para Norte e depois um para Oeste. Toca no sítio onde chegas.', visual: VILA, certa: 'igreja',
      porque: 'Norte é para cima e Oeste para a esquerda, a partir da escola, assinalada a vermelho. Chegas ao edifício a Noroeste.' },
    { tipo: 'num', n: 2, q: 'O gráfico relaciona a distância no mapa com a distância real. Quantos quilómetros representa 1 cm?', visual: { v: 'linha', titulo: 'Escala de um mapa', x: 'no mapa (cm)', y: 'real (km)', pontos: [[0, 0], [1, 5], [2, 10], [3, 15], [4, 20]] }, certa: 5, unidade: 'km',
      porque: 'Lê o valor da linha por cima de 1 cm: 5 km. É a escala 1 : 500 000.' },
    { tipo: 'num', n: 2, q: 'Num mapa à escala 1 : 100 000, duas aldeias distam 7 cm. Qual é a distância real?', certa: 7, unidade: 'km',
      porque: 'À escala 1 : 100 000, cada centímetro vale 100 000 cm, isto é, 1 km. Logo, 7 cm são 7 km.' },
    { tipo: 'lacunas', n: 2, q: 'Completa as definições.', frase: 'A latitude mede-se a partir do ___ e a longitude a partir do meridiano de ___.', certas: ['equador', 'Greenwich'], banco: ['equador', 'Greenwich', 'trópico', 'Lisboa'],
      porque: 'São as duas linhas de referência, onde o valor é 0°: o equador para a latitude e Greenwich para a longitude.' },
    { tipo: 'multi', n: 2, q: 'Quais são as duas coordenadas possíveis de um lugar na Terra?', ops: ['45° N, 170° E', '95° N, 20° W', '10° S, 190° E', '0°, 30° W'], certas: [0, 3],
      porque: 'A latitude não passa dos 90° e a longitude não passa dos 180°. Um lugar no equador tem latitude 0°, sem N nem S.' },
    { tipo: 'ordena', n: 2, q: 'Ordena os paralelos de Norte para Sul.', visual: { v: 'mapa', linhas: PARALELOS, nomes: false }, itens: ['Círculo Polar Ártico', 'Trópico de Câncer', 'Equador', 'Trópico de Capricórnio', 'Círculo Polar Antártico'],
      porque: 'Do topo para baixo: Ártico (66° 33′ N), Câncer (23° 27′ N), equador, Capricórnio (23° 27′ S) e Antártico (66° 33′ S).' },
    { tipo: 'mc', n: 3, q: 'Queres ver as ruas de um bairro com muito pormenor. Que mapa escolhes?', visual: { v: 'tabela', cab: ['Mapa', 'Escala'], linhas: [['A', '1 : 10 000 000'], ['B', '1 : 250 000'], ['C', '1 : 5 000']] }, ops: ['O mapa A', 'O mapa B', 'O mapa C'], certa: 2,
      porque: 'Quanto menor é o denominador, maior é a escala: reduz-se menos, cabe menos área e vê-se mais pormenor.' },
    { tipo: 'num', n: 3, q: 'Duas localidades distam 15 km. Quantos centímetros as separam num mapa à escala 1 : 300 000?', certa: 5, unidade: 'cm',
      porque: '1 cm no mapa vale 3 km (300 000 cm). Agora faz o caminho inverso: 15 km a dividir por 3 km dá 5 cm.' },
  ],
  caderno: [
    { t: 'Quatro pontos no planisfério', q: 'O mapa tem meridianos e paralelos de 30 em 30 graus e quatro pontos.', visual: grade({ A: [60, -120], B: [-30, -60], C: [0, 30], D: [-30, 150] }, { letras: ['A', 'B', 'C', 'D'] }), itens: [
      { p: 8, q: '**Indica** as coordenadas dos pontos A e D.', r: 'A: 60° N, 120° W.\nD: 30° S, 150° E.', c: [[8, 'As duas certas, com a latitude primeiro e com N/S e E/W.'], [4, 'Só uma certa.'], [2, 'Números certos, mas sem os hemisférios ou trocados de ordem.']], l: 2 },
      { p: 5, q: '**Identifica** o ponto que está no equador e **indica** a sua longitude.', r: 'É o ponto C, com 30° E de longitude (latitude 0°).', c: [[5, 'Diz C e 30° E.'], [2, 'Só uma das duas respostas.']], l: 2 },
      { p: 7, q: '**Compara** a localização de B e de D.', r: 'B e D têm a mesma latitude, 30° S, por isso estão ambos no hemisfério Sul e à mesma distância do equador. B fica no hemisfério Ocidental (60° W) e D no Oriental (150° E).', c: [[7, 'Diz o que é igual (latitude) e o que é diferente (longitude ou hemisfério).'], [4, 'Só a semelhança ou só a diferença.']], l: 4 },
    ] },
    { t: 'Orientar-se no bairro', q: 'A planta mostra um bairro. A escola está assinalada a vermelho e o Norte está para cima.', visual: { ...BAIRRO, nomes: ['escola', 'biblioteca', 'hospital', 'mercado', 'museu', 'igreja'] }, itens: [
      { p: 6, q: '**Indica** a direção da biblioteca, do mercado e do museu, a partir da escola.', r: 'Biblioteca: Norte. Mercado: Sul. Museu: Este.', c: [[6, 'Três certas.'], [4, 'Duas certas.'], [2, 'Uma certa.']], l: 3 },
      { p: 6, q: '**Indica** a direção do hospital e da igreja, a partir da escola.', r: 'Hospital: Noroeste. Igreja: Sudoeste.', c: [[6, 'As duas certas.'], [3, 'Só uma certa.']], dica: 'Ficam entre dois pontos cardeais.', l: 2 },
      { p: 6, q: '**Descreve** um caminho da igreja até ao museu, com os rumos e o número de quarteirões.', r: 'Andar dois quarteirões para Este e depois um para Norte (ou primeiro um para Norte e depois dois para Este).', c: [[6, 'Rumos e número de quarteirões certos.'], [3, 'Rumos certos, mas sem os números ou com um número errado.']], l: 3 },
    ] },
    { t: 'Medir num mapa', q: 'Um mapa tem a escala 1 : 3 000 000. A tabela mostra o que se mediu nele entre três cidades.', visual: { v: 'tabela', cab: ['Percurso', 'No mapa', 'Real'], linhas: [['A a B', '4 cm', '?'], ['B a C', '?', '90 km']] }, itens: [
      { p: 8, q: '**Calcula** a distância real entre A e B.', r: '> 1 cm = 3 000 000 cm = 30 km\n> 4 × 30 = 120\n**R.:** A distância real é de 120 km.', c: [[8, 'Converte a escala, multiplica e usa a unidade.'], [5, 'Raciocínio certo, com um erro de conta ou de unidade.'], [2, 'Só converte a escala.']], l: 4 },
      { p: 6, q: '**Calcula** a distância no mapa entre B e C.', r: '> 90 : 30 = 3\n**R.:** No mapa são 3 cm.', c: [[6, 'Conta certa, com a unidade.'], [3, 'Falha a conta ou a unidade.']], l: 3 },
      { p: 7, q: '**Compara** este mapa com um à escala 1 : 500 000: qual mostra mais pormenor? **Justifica**.', r: 'O mapa 1 : 500 000 mostra mais pormenor, porque tem o denominador menor, ou seja, maior escala: 1 cm vale só 5 km.', c: [[7, 'Escolhe 1 : 500 000 e justifica com o denominador ou com o valor de 1 cm.'], [3, 'Escolhe bem, sem justificar.']], l: 3 },
    ] },
  ],
};
