// Exemplos de app/ui/esquemas/fisica.js: servem de teste e de catálogo para quem escreve o conteúdo.
export default [
  // proveta: cap, nivel, u, menisco; ou antes e depois (mede o volume de um objeto). Partes: nivel, base; antes, depois, objeto.
  { v: 'proveta' }, { v: 'proveta', cap: 50, nivel: 23 }, { v: 'proveta', cap: 250, nivel: 180, menisco: false }, { v: 'proveta', antes: 40, depois: 55 },
  // dinamometro: max, valor, div (menor divisão), em N. Partes: escala, mola, objeto.
  { v: 'dinamometro' }, { v: 'dinamometro', max: 5, valor: 3.3, div: .1 }, { v: 'dinamometro', max: 50, valor: 37, div: 1 },
  // balancaDigital: g (texto do visor), obj 'maca'|'pedra'|'bloco'|'copo'|'moedas'. Partes: objeto, prato, visor.
  { v: 'balancaDigital' }, { v: 'balancaDigital', g: '54,0', obj: 'pedra' }, { v: 'balancaDigital', g: '1250,5', obj: 'copo' },
  // aquecimento: ini, pf, pe, fim (°C), substancia:false = mistura. Partes: solido, fusao, liquido, ebulicao, gasoso (letras: true dá A a E).
  { v: 'aquecimento', letras: true }, { v: 'aquecimento', ini: -130, pf: -114, pe: 78, fim: 100 }, { v: 'aquecimento', substancia: false },
  // corpusculos: lista de 'solido','liquido','gasoso','substancia','homogenea','heterogenea','antes','depois'.
  { v: 'corpusculos' }, { v: 'corpusculos', lista: ['substancia', 'homogenea', 'heterogenea'] }, { v: 'corpusculos', lista: ['antes', 'depois'] },
  // pesoPlanetas: m (kg), astros 'Terra','Lua','Marte','Júpiter'. Partes: terra, lua, marte, jupiter (o nome é o peso em N).
  { v: 'pesoPlanetas' }, { v: 'pesoPlanetas', m: 6, astros: ['Lua', 'Marte', 'Terra', 'Júpiter'] },
  // vetores: forcas [[N, 'N'|'S'|'E'|'O'|graus]], escala (N por quadrícula). Partes: f1, f2…
  { v: 'vetores' }, { v: 'vetores', forcas: [[50, 'S']], escala: 10 }, { v: 'vetores', forcas: [[20, 'E'], [30, 'E'], [40, 'N']], escala: 10 },
  // grafMV: retas [[nome, g/cm³]], vmax (cm³). Partes: cada reta.
  { v: 'grafMV' }, { v: 'grafMV', retas: [['A', 7.9], ['B', 2.7], ['C', 1]], vmax: 20, letras: true },
  // densidades: liquido (g/cm³), obj [[nome, g/cm³]]. Partes: cada objeto.
  { v: 'densidades' }, { v: 'densidades', obj: [['A', .24], ['B', .92], ['C', 1], ['D', 2.7]] },
  // etiqueta: nome, c, perigos. Partes: nome, concentracao e cada perigo.
  { v: 'etiqueta' }, { v: 'etiqueta', nome: 'Ácido clorídrico', c: '37 %', perigos: ['corrosivo', 'irritante'] },
  // pictogramas: lista de 'inflamavel','comburente','toxico','corrosivo','irritante','ambiente','gas','explosivo'.
  { v: 'pictogramas' }, { v: 'pictogramas', lista: ['inflamavel', 'corrosivo', 'toxico', 'ambiente'] },
  // fluxo: passos (texto das caixas), esconde (índices com «?»). Partes: p1, p2…
  { v: 'fluxo', passos: ['separação magnética', 'dissolução', 'filtração', 'evaporação do solvente'] }, { v: 'fluxo', passos: ['peneiração', 'dissolução', 'filtração'], esconde: [1] },
  // equacaoPalavras: r e p. Partes: reagentes, seta, produtos.
  { v: 'equacaoPalavras' }, { v: 'equacaoPalavras', r: ['bicarbonato de sódio', 'ácido acético'], p: ['acetato de sódio', 'água', 'dióxido de carbono'] },
  // graficoSombra: datas ('21 de junho', '21 de dezembro', '20 de março', '22 de setembro'), horas [de, a]. Partes: junho, dezembro…, minimo.
  { v: 'graficoSombra' }, { v: 'graficoSombra', datas: ['20 de março'], horas: [9, 15] },
  // orbita: planetas; regua força a régua; valores:false esconde as UA nas órbitas. Partes: sol e cada planeta.
  { v: 'orbita' }, { v: 'orbita', planetas: ['Mercúrio', 'Vénus', 'Terra', 'Marte'] }, { v: 'orbita', planetas: ['Terra', 'Júpiter', 'Saturno', 'Úrano', 'Neptuno'] },
];
