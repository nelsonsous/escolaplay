// Exemplos de app/ui/esquemas/algebra.js: servem de teste e de catálogo para quem escreve o conteúdo.
export default [
  // cartesiano: coordenadas e funções. x, y [min,max]; passo; pontos {A:[x,y]}; retas [[m,b]]; segmentos [[x1,y1,x2,y2]]; eixos ['t (h)','d (km)']
  { v: 'cartesiano', pontos: { A: [2, 3], B: [-3, 2], C: [-2, -4], D: [4, -1] } }, { v: 'cartesiano', retas: [[2, 0], [-1, 2]] }, { v: 'cartesiano', x: [0, 6], y: [0, 180], passo: [1, 30], eixos: ['t (h)', 'd (km)'], segmentos: [[0, 0, 2, 120], [2, 120, 3, 120], [3, 120, 5, 180]] }, { v: 'cartesiano', x: [0, 8], y: [0, 10], passo: 1, pontos: { P: [2, 4], Q: [5, 10] }, retas: [[2, 0]] },
  // reta7: racionais. min, max, passo; pontos {A:-1.5}; distancia [a,b]
  { v: 'reta7', min: -7, max: 7, pontos: { A: -6, B: -3, C: 2, D: 5 } }, { v: 'reta7', min: -2, max: 2, passo: 0.25, pontos: { A: -0.75, B: 0.5, C: 1.25 } }, { v: 'reta7', min: -5, max: 5, pontos: { P: -3, Q: 4 }, distancia: ['P', 'Q'] }, { v: 'reta7', min: -20, max: 20 },
  // correspondencia: funções. de, para; liga [[i,j]]; f
  { v: 'correspondencia', de: [1, 2, 3], para: [3, 5, 7], liga: [[0, 0], [1, 1], [2, 2]], f: 'f' }, { v: 'correspondencia', de: [-2, 0, 2, 3], para: [4, 0, 9], liga: [[0, 0], [1, 1], [2, 0], [3, 2]] },
  // maquina: máquina de funções. ent, sai (null = «?»); passos
  { v: 'maquina', ent: 4, passos: ['× 3', '+ 2'] }, { v: 'maquina', passos: ['× 5'], sai: 35 }, { v: 'maquina', ent: -2, passos: ['× 2', '− 1', ': 5'], sai: -1 },
  // azulejos: expressões. x, u (negativos com riscas); b: segundo grupo {x,u}
  { v: 'azulejos', x: 3, u: -2 }, { v: 'azulejos', x: 2, u: 4, b: { x: -1, u: -3 } }, { v: 'azulejos', x: -2, u: 7 },
  // areaLetras: propriedade distributiva. lados [[partes da largura], altura]; areas: false tira os «?»
  { v: 'areaLetras' }, { v: 'areaLetras', lados: [['x', '2'], ['x', '5']] }, { v: 'areaLetras', lados: [['a', 'b'], 'c'], areas: false },
  // semelhantes: semelhança. a (lados [AB,BC,CA] ou [largura,altura]); k; mostra {AB:'3 cm', DE:'?', A:'37°'}; forma
  { v: 'semelhantes', mostra: { AB: '3 cm', BC: '4 cm', CA: '5 cm', DE: '4,5 cm', EF: '?' } }, { v: 'semelhantes', a: [6, 4], k: 0.5, mostra: { AB: '6 m', BC: '4 m', EF: '3 m', FG: '?' } }, { v: 'semelhantes', a: [5, 6, 5], k: 2, mostra: { A: '53°', D: '?', AB: '5', DE: '10' } },
  // secante: ângulos em paralelas. graus (ângulo a1); mostra [1,…] ou {3:'x'}; paralelas
  { v: 'secante' }, { v: 'secante', graus: 110, mostra: { 1: '110°', 7: 'x' } }, { v: 'secante', graus: 60, mostra: { 4: '?', 5: null }, paralelas: false },
  // vertices: ângulos a, b, c, d. tipo 'opostos' | 'suplementares' | 'complementares'; graus (ângulo a); mostra
  { v: 'vertices' }, { v: 'vertices', tipo: 'suplementares', graus: 125 }, { v: 'vertices', tipo: 'complementares', graus: 35 },
  // externo: ângulos de polígonos. lados; mostra 'internos' | 'externos'; triangulos
  { v: 'externo' }, { v: 'externo', lados: 6, mostra: 'externos' }, { v: 'externo', lados: 7, triangulos: true },
  // quadrilateros: classificação. lista
  { v: 'quadrilateros' }, { v: 'quadrilateros', lista: ['retangulo', 'losango'] },
  // areaFig: áreas. forma 'paralelogramo' | 'triangulo' | 'trapezio' | 'losango'; b, h, B; u
  { v: 'areaFig' }, { v: 'areaFig', forma: 'triangulo', b: 8, h: 5 }, { v: 'areaFig', forma: 'trapezio', b: 4, B: 9, h: 5 }, { v: 'areaFig', forma: 'losango', b: 6, h: 8 },
  // roleta: probabilidades. setores [[cor, quantos]]
  { v: 'roleta' }, { v: 'roleta', setores: [['azul', 2], ['vermelho', 3], ['verde', 2], ['amarelo', 1]] },
  // urna: probabilidades. bolas [[cor, quantas]]
  { v: 'urna' }, { v: 'urna', bolas: [['vermelha', 5], ['verde', 4], ['azul', 3]] },
  // arvore: experiências compostas. niveis
  { v: 'arvore' }, { v: 'arvore', niveis: [['sopa', 'salada'], ['peixe', 'carne', 'massa'], ['fruta', 'doce']] },
  // escala01: probabilidade de 0 a 1. pontos
  { v: 'escala01', pontos: { A: 0, B: 0.25, C: 0.5, D: 0.9 } }, { v: 'escala01', pontos: { A: 0.75, B: 0.8 } },
  // mediana: estatística. valores (por qualquer ordem); mostra: false não assinala o do meio (quando se pergunta a mediana)
  { v: 'mediana' }, { v: 'mediana', valores: [7, 3, 9, 4, 6], mostra: false }, { v: 'mediana', valores: [12, 4, 9, 7, 15, 10] }, { v: 'mediana', valores: [1, 2, 2, 3, 4, 4, 5, 6, 7, 8, 9] },
  // potencias: notação científica. n (coeficiente), e; completa: true escreve os zeros
  { v: 'potencias' }, { v: 'potencias', n: '1,205', e: 11 }, { v: 'potencias', n: '7,05', e: 4, completa: true },
  // ordensGrandeza: de, ate (expoentes); marcos [[expoente, texto]]
  { v: 'ordensGrandeza', marcos: [[-3, 'grão de areia'], [0, 'uma pessoa'], [3, 'um quilómetro'], [7, 'diâmetro da Terra']] },
  // barraPercentagem: total; p; parte (por baixo de p, «?»)
  { v: 'barraPercentagem' }, { v: 'barraPercentagem', total: 25, p: 48, parte: 12 }, { v: 'barraPercentagem', total: '?', p: 75, parte: 45 },
  // escalaMapa: escala (1 : escala); cm entre A e B
  { v: 'escalaMapa' }, { v: 'escalaMapa', escala: 2000000, cm: 7.5 },
  // dados: probabilidades. faces (uma por dado)
  { v: 'dados' }, { v: 'dados', faces: [6] }, { v: 'dados', faces: [1, 2, 3, 4, 5, 6] },
];
