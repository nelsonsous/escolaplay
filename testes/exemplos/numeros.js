// Exemplos de app/ui/esquemas/numeros.js: servem de teste e de catálogo para quem escreve o conteúdo.
export default [
  // saltos: calcular na reta. ini; saltos [[quanto, texto]]; esconde: paragens (0 = início) ou 's1'… (valor do salto)
  { v: 'saltos', ini: 268, saltos: [[2, '+2'], [30, '+30'], [3, '+3']] },
  { v: 'saltos', ini: 56, saltos: [[200, '+200'], [-2, '−2']], esconde: [2] },
  { v: 'saltos', ini: 85, saltos: [[-30, '−30'], [-2, '−2']], esconde: ['s2', 1] },
  // horas: true → valores em minutos, escritos em h:mm
  { v: 'saltos', ini: 895, horas: true, saltos: [[60, '+1 h'], [5, '+5 min'], [10, '+10 min']], esconde: [2, 3] }, { v: 'saltos', ini: 1095, horas: true, saltos: [[-60, '−1 h'], [-15, '−15 min'], [-15, '−15 min']] }, { v: 'saltos', ini: 940, horas: true, saltos: [[20, '+20 min'], [25, '+25 min']], esconde: ['s1', 's2'] },
  // grupos: multiplicar e dividir. n grupos com k em cada; resto; obj: 'bola' | 'maca' | 'estrela'
  { v: 'grupos', n: 3, k: 4 }, { v: 'grupos', n: 5, k: 7, obj: 'maca', resto: 3 }, { v: 'grupos', n: 8, k: 6, obj: 'estrela' }, { v: 'grupos', n: 10, k: 10 },
  // parede: frações equivalentes e comparar. linhas; pinta [[partes, quantas]]
  { v: 'parede', pinta: [[4, 3], [8, 6]] }, { v: 'parede', linhas: [1, 2, 3, 6, 12] },
  // cem: tabuadas e padrões. pinta; esconde
  { v: 'cem', pinta: [6, 12, 18, 24, 30, 36, 42, 48, 54, 60] }, { v: 'cem', pinta: [9, 18, 27], esconde: [36, 45, 100] },
  // regua: medir comprimentos. de, ate (cm, pode ter décimas), max (cm), obj: 'lapis' | 'folha' | 'borracha'
  { v: 'regua', de: 0, ate: 7.5 }, { v: 'regua', de: 2, ate: 9.3, max: 12, obj: 'folha' }, { v: 'regua', de: 1, ate: 4, max: 6, obj: 'borracha' }, { v: 'regua', de: 0, ate: 17, max: 20 },
  // duracao: quanto tempo passou. de, ate 'HH:MM'; barra: true (com ou sem de/ate)
  { v: 'duracao', de: '15:40', ate: '16:25' }, { v: 'duracao', de: '14:45', ate: '17:15', barra: true }, { v: 'duracao', barra: true },
  // digital: ler horas digitais. h 'HH:MM'
  { v: 'digital', h: '07:35' }, { v: 'digital', h: '18:45' },
  // calendario: mes; inicio (1 = segunda … 7 = domingo) = dia da semana do dia 1; dias; marca; esconde
  { v: 'calendario', mes: 'fevereiro', inicio: 7, dias: 28, marca: [14], esconde: [20] }, { v: 'calendario', mes: 'outubro', inicio: 4, dias: 31, marca: [5, 28] }, { v: 'calendario', mes: 'agosto', inicio: 6, dias: 31 },
  // jarro: capacidade. cap; nivel; passo (de quanto em quanto há número); u
  { v: 'jarro', nivel: 350 }, { v: 'jarro', cap: 2, nivel: 1.5, passo: 0.5, u: 'l' }, { v: 'jarro', cap: 500, nivel: 275, passo: 50 },
  // pesos: massa. Cozinha {g, max}; dois pratos {esq, dir} (números = pesos em g, textos = embrulhos)
  { v: 'pesos', g: 750 }, { v: 'pesos', g: 350, max: 1000 }, { v: 'pesos', g: 3200, max: 5000 }, { v: 'pesos', esq: ['?'], dir: [500, 200, 50] }, { v: 'pesos', esq: ['?', 100], dir: [1000, 500, 200, 100] },
  // quadriculado: perímetro e área. l × c quadrículas; forma (vértices) ou celas (quadrículas); unidade
  { v: 'quadriculado', l: 5, c: 8, forma: [[1, 1], [7, 1], [7, 4], [1, 4]], unidade: '1 cm' }, { v: 'quadriculado', l: 6, c: 7, forma: [[1, 1], [6, 1], [6, 3], [3, 3], [3, 5], [1, 5]], unidade: '1 cm' }, { v: 'quadriculado', l: 5, c: 6, celas: [[1, 1], [2, 1], [3, 1], [2, 2], [2, 3], [3, 3], [4, 3]] },
  // ordens: valor de posição. n; ate ('UM','C','D'); esconde
  { v: 'ordens', n: 3407 }, { v: 'ordens', n: 58, ate: 'C' }, { v: 'ordens', n: 4572, esconde: ['D'] },
  // conta: algoritmo em pé. op '+', '−', '×' (b com 1 algarismo); vao: transportes; resultado: false = por fazer
  { v: 'conta', op: '+', a: 368, b: 245, vao: true }, { v: 'conta', op: '−', a: 603, b: 245, vao: true }, { v: 'conta', op: '×', a: 247, b: 6, vao: true }, { v: 'conta', op: '+', a: 1245, b: 368, resultado: false },
  // modelo: problemas em barras; '?' é o que se procura. juntar {partes,total} · tirar {total,tirou,resta} · comparar {a,b,dif,quem,juntos}: juntos põe a chaveta dos dois · grupos {n,cada,total} · dois-passos {partes,tirou,resta} · resto {total,partes,fracoes}: a 2.ª fração é do que sobrou · agrupar {total,cada,n} · tempo {de,dura,ate}
  { v: 'modelo', tipo: 'agrupar', total: 30, cada: 6, n: '?' }, { v: 'modelo', tipo: 'agrupar', total: 70, cada: 10, n: 7 }, { v: 'modelo', tipo: 'tempo', de: '9:30', dura: '45 min', ate: '?' }, { v: 'modelo', tipo: 'tempo', de: '?', dura: '1 h 30 min', ate: '18:15' }, { v: 'modelo', tipo: 'tempo', de: '15:40', dura: '?', ate: '16:25' },
  { v: 'modelo', tipo: 'juntar', partes: [1245, 368], total: '?' }, { v: 'modelo', tipo: 'juntar', partes: [35, '?'], total: 120 }, { v: 'modelo', tipo: 'tirar', total: 240, tirou: 35, resta: '?' },
  { v: 'modelo', tipo: 'comparar', a: 132, b: 108, dif: '?', quem: ['Rita', 'Tomás'] }, { v: 'modelo', tipo: 'grupos', n: 6, cada: '?', total: 48 }, { v: 'modelo', tipo: 'grupos', n: 8, cada: 125, total: '?' }, { v: 'modelo', tipo: 'dois-passos', partes: [450, 375], tirou: 690, resta: '?' },
  { v: 'modelo', tipo: 'resto', total: 48, partes: [12, 12, 24], fracoes: ['1/4', '1/3'] }, { v: 'modelo', tipo: 'comparar', a: '?', b: 16, dif: 16, juntos: '?', quem: ['Matilde', 'Dinis'] },
  // sequencia: padrões. termos (quantos em cada figura); forma 'quadrados' | 'pontos' | 'fosforos'; ate
  { v: 'sequencia', termos: [1, 3, 5], ate: 4 }, { v: 'sequencia', termos: [4, 7, 10], forma: 'fosforos', ate: 4 }, { v: 'sequencia', termos: [1, 3, 6, 10], forma: 'pontos', ate: 5 }, { v: 'sequencia', termos: [3, 5, 7], forma: 'fosforos' }, { v: 'sequencia', termos: [3, 5, 7], forma: 'fosforos', pede: 8 }, { v: 'sequencia', termos: [1, 3, 5], forma: 'pontos', pede: 6 },
  // planificacao: s 'cubo' | 'paralelepipedo' | 'prisma' | 'piramide' | 'cilindro' | 'cone'; dobras
  { v: 'planificacao', s: 'cubo' }, { v: 'planificacao', s: 'paralelepipedo' }, { v: 'planificacao', s: 'prisma' }, { v: 'planificacao', s: 'piramide' }, { v: 'planificacao', s: 'cilindro' }, { v: 'planificacao', s: 'cone', dobras: false },
  // angulos3: classificar ângulos. graus
  { v: 'angulos3' }, { v: 'angulos3', graus: [150, 45, 90] },
  // padrao: sequências que se repetem. elos (objetos, formas «triangulo azul» ou cores; '?' é o que falta); grupo (quantos em cada repetição)
  { v: 'padrao', elos: ['sol', 'lua', 'lua', 'sol', 'lua', 'lua', 'sol', '?'], grupo: 3 }, { v: 'padrao', elos: ['triangulo azul', 'circulo vermelho', 'triangulo azul', 'circulo vermelho', '?'] },
];
