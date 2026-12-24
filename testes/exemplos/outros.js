// Exemplos dos desenhos simples (app/ui/visuais.js), sem partes marcadas.
export default [
  // barras: titulo; eixo (nome do eixo); dados [[nome, valor]]
  { v: 'barras', titulo: 'Fruta do lanche', eixo: 'alunos', dados: [['Maçã', 8], ['Banana', 5], ['Pera', 3]] },
  // linha: x e y (nomes dos eixos); pontos [[x, y]]
  { v: 'linha', titulo: 'Temperatura', x: 'hora', y: '°C', pontos: [[8, 6], [10, 9], [12, 14], [14, 15]] },
  // circular: dados [[nome, percentagem]]
  { v: 'circular', titulo: 'Transportes (%)', dados: [['A pé', 40], ['Autocarro da escola', 35], ['Carro', 25]] },
  // picto: valor de cada símbolo; nome; obj (objeto 3D ou true)
  { v: 'picto', valor: 2, nome: 'livros', obj: 'livro', dados: [['Rita', 6], ['Dinis', 5], ['Yara', 8]] },
  // fracao: forma 'barra' | 'circulo'; partes; pintadas; larguras (partes desiguais)
  { v: 'fracao', forma: 'circulo', partes: 8, pintadas: 3 }, { v: 'fracao', forma: 'barra', partes: 3, pintadas: 1, larguras: [2, 1, 1] },
  // fracoes: lista [[pintadas, partes]] para comparar
  { v: 'fracoes', forma: 'barra', lista: [[1, 2], [2, 4], [3, 4]] },
  // matriz: l (linhas), c (colunas); por 'colunas'; corte
  { v: 'matriz', l: 3, c: 5 }, { v: 'matriz', l: 3, c: 5, por: 'colunas' }, { v: 'matriz', l: 7, c: 6, corte: 5 },
  // mab: material de base dez. n
  { v: 'mab', n: 1234 },
  // reta: min, max, passo; marcas; salto
  { v: 'reta', min: 0, max: 100, passo: 10, marcas: [30, 75] },
  // relogio: h, m
  { v: 'relogio', h: 10, m: 40 }, { v: 'relogio', h: 12, m: 15 },
  // barra: total; partes [[nome, valor]]
  { v: 'barra', total: 24, partes: [['azuis', 9], ['verdes', '?']] },
  // balanca: esq, dir; pende 'esq' | 'dir'
  { v: 'balanca', esq: '2x + 1', dir: '7' }, { v: 'balanca', esq: 'x + 5', dir: 'x + 2', pende: 'esq' }, { v: 'balanca', esq: '4 × 3', dir: '15', pende: 'dir' },
  // solido: s
  { v: 'solido', s: 'cubo' }, { v: 'solido', s: 'piramide' }, { v: 'solido', s: 'cilindro' },
];
