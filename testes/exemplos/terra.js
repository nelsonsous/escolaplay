// Exemplos de app/ui/esquemas/terra.js: servem de teste e de catálogo para quem escreve o conteúdo.
export default [
  // mapa: area 'mundo'|'europa'|'peninsula'|'mediterraneo'; pontos {chave:[lon, lat, 'nome', 'explicação', lado]}; continentes e oceanos (partes africa, america… atlantico, pacifico, indico, artico, antartico);
  // linhas ['equador','cancer','capricornio','artico','antartico','greenwich'] (partes equador… circuloArtico, circuloAntartico, greenwich); grelha (graus); destaque: códigos de país ['PT','ES','BR'].
  { v: 'mapa', continentes: true }, { v: 'mapa', oceanos: true }, { v: 'mapa', linhas: ['equador', 'cancer', 'capricornio', 'artico', 'antartico', 'greenwich'], grelha: 30 },
  { v: 'mapa', area: 'europa', destaque: ['PT', 'ES'], pontos: { A: [-9.1, 38.7, 'Lisboa'], B: [2.35, 48.85, 'Paris'], C: [12.5, 41.9, 'Roma'] } },
  { v: 'mapa', area: 'peninsula', destaque: ['PT'], pontos: { lisboa: [-9.14, 38.72, 'Lisboa'], porto: [-8.61, 41.15, 'Porto'], madrid: [-3.7, 40.4, 'Madrid'] } },
  // regiões com partes prontas (saem só as por omissão; `partes: [...]` escolhe outras):
  // grecia: atenas esparta olimpia corinto delfos maratona mileto troia mar-egeu mar-jonico creta asia-menor · atlantico-1755: epicentro lisboa lagos cadis marrocos
  { v: 'mapa', area: 'grecia' }, { v: 'mapa', area: 'grecia', partes: ['olimpia', 'corinto', 'delfos', 'maratona', 'mar-jonico', 'asia-menor'] }, { v: 'mapa', area: 'atlantico-1755' },
  { v: 'mapa', area: 'mediterraneo', pontos: { roma: [12.5, 41.9, 'Roma'], atenas: [23.7, 38, 'Atenas'], cartago: [10.2, 36.85, 'Cartago'], alexandria: [29.9, 31.2, 'Alexandria'] } },
  // coordenadas: pontos {chave:[lat, lon, 'nome'?]}; passo em graus (20 no mundo); area 'europa'|'peninsula'|'mediterraneo'; limpo: só a quadrícula.
  { v: 'coordenadas', pontos: { A: [40, -100], B: [-20, 40], C: [60, 100] }, letras: ['A', 'B', 'C'] },
  { v: 'coordenadas', limpo: true, passo: 30, pontos: { A: [30, -90], B: [0, -60], C: [-30, 120], D: [60, 90] }, letras: true },
  { v: 'coordenadas', area: 'europa', pontos: { A: [40, -10], B: [50, 10] }, letras: true },
  // rosa: n = 4, 8 ou 16 rumos (partes norte, nordeste, … nornordeste, …). Nos exercícios tem sempre o N; semN: true tira-o quando é o norte que se pede.
  { v: 'rosa', n: 4 }, { v: 'rosa' }, { v: 'rosa', n: 16 },
  // vila: l×c quarteirões; sitios {nome:[linha, coluna]} (escola, igreja, mercado, parque, hospital, biblioteca, estacao, museu, camara, piscina, estadio, castelo, ponte, praca, farmacia, cinema, correios, casa);
  // de: sítio de partida; caminho [[l,c]…]; rosa: mostra o Norte. lg muda a língua dos nomes com rot.
  { v: 'vila', rosa: true, de: 'escola', sitios: { escola: [1, 1], biblioteca: [0, 1], piscina: [0, 2], estacao: [1, 2], parque: [2, 2], mercado: [2, 1], igreja: [2, 0], castelo: [1, 0], hospital: [0, 0] } },
  { v: 'vila', sitios: { museu: [0, 0], camara: [0, 2], praca: [1, 1], estadio: [2, 2], correios: [2, 0] }, caminho: [[2, 0], [1, 0], [1, 1], [0, 1], [0, 2]] },
  { v: 'vila', l: 2, c: 4, sitios: { farmacia: [0, 0], cinema: [0, 1], ponte: [1, 2], casa: [1, 3] } },
  // perfil: pontos [distância, altitude em m]; marcas {chave:[distância, nome?, explicação?]} (nomes prontos: montanha, colina, planalto, planicie, vale, serra); u: unidade da distância.
  { v: 'perfil', pontos: [[0, 0], [10, 50], [20, 60], [35, 900], [45, 300], [55, 800], [70, 820], [85, 100], [100, 0]], marcas: { planicie: [10], montanha: [35], vale: [45], planalto: [70] } },
  { v: 'perfil', pontos: [[0, 1200], [2, 1900], [4, 1100], [6, 1500]], marcas: { A: [2], B: [4] }, letras: true },
  // curvas: forma 'colina'|'vale'|'serra'; eq = equidistância (m). Partes: cume ou vale, ingreme, suave.
  { v: 'curvas' }, { v: 'curvas', forma: 'vale', eq: 50 }, { v: 'curvas', forma: 'serra', eq: 200 },
  // placas: setas, vulcoes, sismos; pequenas acrescenta Cocos, Caraíbas, Filipinas e Arábica.
  { v: 'placas', nomes: ['norteAmericana', 'euroasiatica', 'africana', 'sulAmericana', 'pacifico', 'nazca'] }, { v: 'placas', setas: true, letras: ['euroasiatica', 'africana', 'pacifico', 'indoAustraliana'] }, { v: 'placas', vulcoes: true, sismos: true, nomes: ['cinturaFogo', 'dorsal'] },
  // estrutura: modelo 'quimico'|'fisico'|'ambos'.
  { v: 'estrutura', modelo: 'quimico' }, { v: 'estrutura', modelo: 'fisico' }, { v: 'estrutura' },
  // sismograma: p, s, l = segundos de chegada.
  { v: 'sismograma' }, { v: 'sismograma', p: 10, s: 25, l: 40 },
  // escalas: graus da escala de intensidade (1 a 12), em pares.
  { v: 'escalas' }, { v: 'escalas', graus: [3, 6, 9, 12] },
  // cicloRochas: partes são os processos; esconde troca materiais por «?».
  { v: 'cicloRochas' }, { v: 'cicloRochas', esconde: ['magma', 'sedimentos'] },
  // bacia: rede hidrográfica vista de cima.
  { v: 'bacia' },
  // climas: zonas quente, temperadas e frias (zonas:false só as linhas).
  { v: 'climas' }, { v: 'climas', zonas: false },
];
