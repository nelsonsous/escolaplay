// Exemplos de app/ui/esquemas/linguas.js: teste e catálogo para quem escreve o conteúdo.
export default [
  // analise: partes [[texto, função, {dentro:[[texto, função]]}]] (chaves p1, p2, p2a…), mostra: true escreve as funções, lg
  { v: 'analise', partes: [['A Marta', 'sujeito'], ['leu um livro', 'predicado']] },
  { v: 'analise', partes: [['O avô do Rui', 'sujeito'], ['deu', 'verbo'], ['um relógio', 'complemento direto'], ['ao neto', 'complemento indireto'], ['no domingo', 'modificador']] },
  { v: 'analise', partes: [['Os alunos', 'sujeito'], ['entregaram o trabalho à professora', 'predicado', { dentro: [['entregaram', 'verbo'], ['o trabalho', 'complemento direto'], ['à professora', 'complemento indireto']] }]] },
  { v: 'analise', partes: [['She', 'subject'], ['is reading', 'verb'], ['a book', 'object']], mostra: true, lg: 'en' },
  // tempos: marcos [[zona, texto, tempo verbal?, 'dura'?]], lg 'pt'|'en'|'fr'
  { v: 'tempos', marcos: [['passado', 'tinha saído', 'mais-que-perfeito'], ['passado', 'cheguei', 'pretérito perfeito']] },
  { v: 'tempos', marcos: [['passado', 'eu lia', 'imperfeito', 'dura'], ['passado', 'o telefone tocou', 'perfeito'], ['presente', 'leio', 'presente'], ['futuro', 'lerei', 'futuro']] },
  { v: 'tempos', lg: 'en', marcos: [['passado', 'I played', 'Past Simple'], ['futuro', 'I am going to play', 'going to']] },
  { v: 'tempos', lg: 'fr', marcos: [['presente', 'je mange'], ['futuro', 'je vais manger']] },
  // silabas: p (lista de sílabas), t (índice da tónica; sem t ficam iguais)
  { v: 'silabas', p: ['ca', 'der', 'no'], t: 1 }, { v: 'silabas', p: ['pás', 'sa', 'ro'], t: 0 }, { v: 'silabas', p: ['bor', 'bo', 'le', 'ta'] },
  // palavraFamilia: r (radical), pref [..], suf [..]
  { v: 'palavraFamilia', r: 'flor', suf: ['ista', 'eira', 'ido'] }, { v: 'palavraFamilia', r: 'feliz', pref: ['in'], suf: ['mente', 'ardo'] },
  // narrativa: simples: true (princípio, meio, fim) · quadros: true (os três quadrados do plano da história, 3.º ano) · mostra: true escreve os nomes dos momentos no desenho (quando se pergunta em qual deles entra alguma coisa)
  { v: 'narrativa' }, { v: 'narrativa', simples: true }, { v: 'narrativa', quadros: true }, { v: 'narrativa', mostra: true }, { v: 'narrativa', simples: true, mostra: true }, { v: 'narrativa', quadros: true, mostra: true },
  // narrador: tipo 'participante' | 'nao' (sem tipo, os dois)
  { v: 'narrador' }, { v: 'narrador', tipo: 'participante' }, { v: 'narrador', tipo: 'nao' },
  // verso: versos ('' separa estrofes), rima (uma letra por verso), lg
  { v: 'verso', versos: ['O gato dorme ao sol,', 'enrolado no tapete;', 'sonha com um caracol', 'e com um belo sorvete.'], rima: ['a', 'b', 'a', 'b'] },
  { v: 'verso', versos: ['A chuva bate no telhado', 'e conta histórias devagar.', '', 'Eu fico muito sossegado,', 'com o meu livro, a escutar.'], rima: ['a', 'b', 'a', 'b'] },
  // comparativo: lista [[nome, valor, rótulo?]], u, forma 'pessoa' | 'caixa'
  { v: 'comparativo', lista: [['Tom', 150], ['Ana', 165]], u: 'cm' },
  { v: 'comparativo', lista: [['Leo', 130, 'short'], ['Mia', 150, 'taller'], ['Sam', 175, 'the tallest']], u: 'cm' },
  { v: 'comparativo', forma: 'caixa', lista: [['A', 2], ['B', 5]], u: 'kg' },
  // preposicoes: pos 'in' | 'on' | 'under' | 'behind' | 'infront' | 'nextto' | 'between'
  { v: 'preposicoes', pos: 'in' }, { v: 'preposicoes', pos: 'on' }, { v: 'preposicoes', pos: 'under' }, { v: 'preposicoes', pos: 'behind' },
  { v: 'preposicoes', pos: 'infront' }, { v: 'preposicoes', pos: 'nextto' }, { v: 'preposicoes', pos: 'between' },
  // arvoreFamilia: pessoas {avo, ava, avo2, ava2, pai, mae, tio, tia, eu, irmao, irma, primo, prima: [nome, 'm'|'f']}, lg
  { v: 'arvoreFamilia', lg: 'en', pessoas: { avo: ['Jack', 'm'], ava: ['Rose', 'f'], pai: ['Paul', 'm'], mae: ['Kate', 'f'], eu: ['Ben', 'm'], irma: ['Lucy', 'f'] } },
  { v: 'arvoreFamilia', lg: 'fr', pessoas: { avo: ['Louis', 'm'], ava: ['Claire', 'f'], avo2: ['Henri', 'm'], ava2: ['Anne', 'f'], tia: ['Julie', 'f'], tio: ['Marc', 'm'], pai: ['Paul', 'm'], mae: ['Lise', 'f'], prima: ['Zoé', 'f'], primo: ['Théo', 'm'], eu: ['Emma', 'f'], irmao: ['Hugo', 'm'], irma: ['Chloé', 'f'] } },
  // semana: dias (até 5), horas, celas[linha][coluna], lg
  { v: 'semana', lg: 'fr', dias: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'], horas: ['9 h', '11 h', '14 h'], celas: [['maths', 'anglais', 'sport', 'français', 'musique'], ['histoire', 'maths', 'dessin', 'sciences', 'maths'], ['sport', '', '', 'informatique', '?']] },
  { v: 'semana', lg: 'en', dias: ['Monday', 'Tuesday', 'Wednesday'], celas: [['swimming', 'English', 'football'], ['piano', '', 'art']] },
  // bd: vinhetas [{fala:[esq, dir], tipo:[…], cena, legenda, ono}]
  { v: 'bd', vinhetas: [{ legenda: 'No sábado de manhã…', cena: 'parque', fala: ['Apanha a bola!'] }, { cena: 'parque', fala: ['', 'Eu vou!'], tipo: ['fala', 'grito'] }, { cena: 'praia', ono: 'SPLASH!' }, { cena: 'casa', fala: ['Que banho!', 'Quero uma toalha.'], tipo: ['fala', 'pensa'] }] },
  { v: 'bd', vinhetas: [{ cena: 'rua', fala: ['Bom dia!', 'Olá!'] }, { cena: 'casa', ono: 'TOC TOC', legenda: 'Mais tarde.' }] },
];
