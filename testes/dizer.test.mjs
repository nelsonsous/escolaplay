// Como se diz em voz alta: sinais, contas, unidades, potências, horas, ordinais e números romanos.
import test from 'node:test';
import assert from 'node:assert/strict'; import fs from 'node:fs';
import { ditos, dito, fracDita, cola } from '../app/nucleo/dizer.js';

const diz = (texto, lg = 'pt') => ditos((texto.match(/\d{1,3}(?:\u00a0\d{3})+\S*|\S+/g) || []).map(t => ({ t, lg }))).filter(Boolean).join(' ');
const casos = (L, lg) => { for (const [t, r] of L) assert.equal(diz(t, lg), r, t); };

test('o ponto de interrogação é «quanto» só nas contas', () => casos([
  ['3 × ? = 12', '3 vezes quanto igual a 12'], ['24 = 4 × ?', '24 igual a 4 vezes quanto'], ['O ? marca o 2846.', 'O ponto de interrogação marca o 2846.'], ['No sítio com ?, o terreno é baixo.', 'No sítio com ponto de interrogação, o terreno é baixo.'],
  ['A palavra com ??', 'A palavra com ponto de interrogação?'], ['O «?» marca o 4527.', 'O ponto de interrogação marca o 4527.'], ['O que vem no lugar do «?»?', 'O que vem no lugar do ponto de interrogação?'], ['7 + «?» = 9', '7 mais quanto igual a 9'], ['?', 'ponto de interrogação'], ['Ponto, ? ou ! no fim?', 'Ponto, ponto de interrogação ou ponto de exclamação no fim?'],
]));
test('os sinais de pontuação sozinhos têm nome', () => casos([
  [':', 'dois pontos'], ['!', 'ponto de exclamação'], ['.', 'ponto final'], [',', 'vírgula'], [';', 'ponto e vírgula'], ['—', 'travessão'], ['…', 'reticências'], ['«»', 'aspas'],
  ['A é o ; B é um ; C é o .', 'A é o ponto e vírgula B é um ponto e vírgula C é o ponto final'], ['— Olha — riu-se o avô —, o meu chapéu!', 'Olha, riu-se o avô, o meu chapéu!'], ['— Já lavaste os dentes?', 'Já lavaste os dentes?'], ['O gato — disse ele — fugiu.', 'O gato, disse ele, fugiu.'],
]));
test('um sinal entre aspas ou parênteses também se diz', () => casos([
  ['(+) e (−) = −', 'mais e menos igual a menos'], ['+(+) e −(−) dão +.', 'mais com mais e menos com menos dão mais.'], ['O «+» junta substâncias e a seta faz de «=».', 'O mais junta substâncias e a seta faz de igual a.'], ['Põe tudo entre «».', 'Põe tudo entre aspas.'], ['o sinal «.» que falta', 'o sinal ponto final que falta'],
  ['«A maçã é ___.»', 'A maçã é espaço.'], ['A palavra é um grupo de …».', 'A palavra é um grupo de espaço.'], ['A diz …, B diz …, C não.', 'A diz, B diz, C não.'], ['a voz passiva: «… foi pintado»', 'a voz passiva: foi pintado'], ['o preço «2 €» e a seta', 'o preço 2 € e a seta'], ['O rótulo «37 %» mostra', 'O rótulo 37 por cento mostra'], ['A: 24 £.', 'A: 24 libras.'],
  ['a seguir × e :, por fim + e −', 'a seguir vezes e a dividir, por fim mais e menos'], ['As aspas « » guardam', 'As aspas guardam'], ['uma prega em arco (∩) sobe', 'uma prega em arco, sobe'],
]));
test('terminações, apóstrofos, datas e preços nas outras línguas', () => {
  casos([['-es', 'E S'], ['es', 'es'], ['je -e, tu -es, ils -ent.', 'je E, tu E S, ils E N T.'], ['-er ou -ez', 'E R ou E Z'], ['le, la, l’, les', 'le, la, L apostrophe, les'], ['de l’', 'de L apostrophe'], ['J’', 'J apostrophe'], ['n’: Je n’aime pas.', 'N apostrophe: Je n’aime pas.'], ['Comment tu t’ ___ ?', 'Comment tu t’ trou?'], ['Ça coûte 1,50 euros.', 'Ça coûte 1 euro 50.'], ['3,50 euros', '3 euros 50'], ['3,50 €', '3 euros 50'], ['Le 9 octobre', 'Le 9 octobre']], 'fr');
  casos([['es', 'E S'], ['+ ied', '+ I E D'], ['-ed', '-ed'], ['’s: is, has', 'apostrophe S: is, has'], ['it’s', 'it’s'], ['£10.', '10 pounds.'], ['£1', '1 pound'], ['It leaves at 18:00.', 'It leaves at 18 hundred.'], ['09:00', '9 o’clock'], ['17:40', '17:40'], ['on 2 August.', 'on the 2nd of August.'], ['on 8th June', 'on the 8th of June'], ['21 May, 23 May, 11 May', 'the 21st of May, the 23rd of May, the 11th of May'], ['Write 40 to 60 words.', 'Write 40 to 60 words.'], ['I may go', 'I may go']], 'en');
  assert.deepEqual(ditos([{ t: 'l’', lg: 'fr' }, { t: 'antes', lg: 'pt' }]), ['L apostrophe', 'antes']);
});
test('dinheiro e sinais nas outras línguas', () => { casos([['2 €', '2 euros'], ['1 €', '1 euro'], ['commencer − er', 'commencer moins er'], ['La personne «?» est grande.', 'La personne point d’interrogation est grande.'], ['Tu t’appelles ?', 'Tu t’appelles?']], 'fr'); casos([['Bike A: 28 £; Bike B: 1 £.', 'Bike A: 28 pounds; Bike B: 1 pound.']], 'en'); });
test('contas: dois pontos, parênteses e sinais', () => casos([
  ['540° : 5', '540 graus a dividir por 5'], ['Qual é a constante y : x?', 'Qual é a constante y a dividir por x?'], ['favoráveis : possíveis', 'favoráveis a dividir por possíveis'], ['r = DE : AB', 'r igual a DE a dividir por AB'], ['× e :', 'vezes e a dividir'],
  ['num mapa à escala 1 : 25\u00a0000?', 'num mapa à escala 1 para 25000?'], ['Escala 1 : 300\u00a0000: 1 cm vale', 'Escala 1 para 300000: 1 centímetro vale'], ['1 : 100 = 0,01', '1 a dividir por 100 igual a 0,01'], ['1 : 4', '1 a dividir por 4'],
  ['Que eu ___ : presente (venha)', 'Que eu espaço, presente, venha'], ['Se eu … hoje : imperfeito', 'Se eu espaço hoje, imperfeito'], ['___ : 4 = 3', 'espaço a dividir por 4 igual a 3'], ['12 : ___ = 4', '12 a dividir por espaço igual a 4'], ['— – travessão · : – dois pontos · ! – ponto de exclamação', 'travessão, dois pontos, ponto de exclamação'], [': dois pontos', 'dois pontos'], ['! ponto de exclamação', 'ponto de exclamação'],
  ['(−18) : 6 = −3', 'menos 18 a dividir por 6 igual a menos 3'], ['(5 + 7) : 2 = 6.', 'abre parênteses 5 mais 7 fecha parênteses a dividir por 2 igual a 6.'], ['10 − (4 − 9 + 2)', '10 menos abre parênteses 4 menos 9 mais 2 fecha parênteses'],
  ['3(x + 2) = 18', '3 abre parênteses x mais 2 fecha parênteses igual a 18'], ['A = (10 + 6) : 2 × 5', 'A igual a abre parênteses 10 mais 6 fecha parênteses a dividir por 2 vezes 5'], ['3 + (−7) = −4.', '3 mais menos 7 igual a menos 4.'], ['−(−5)', 'menos, menos 5'], ['+8', 'mais 8'],
  ['++ e −− dão +. Já +− dá −.', 'mais mais e menos menos dão mais. Já mais menos dá menos.'], ['12 ÷ 3 = 4', '12 a dividir por 3 igual a 4'], ['x/3', 'x a dividir por 3'], ['ρ = m / V', 'ró igual a m a dividir por V'], ['10 / 0,5', '10 a dividir por 0,5'], ['o qual / a qual', 'o qual, a qual'], ['contador/cor', 'contador, cor'],
]));
test('potências, módulos, funções e frações', () => casos([
  ['2³', '2 ao cubo'], ['10⁵', '10 elevado a 5'], ['10²⁶ vezes', '10 elevado a 26 vezes'], ['x² + 1', 'x ao quadrado mais 1'], ['−2²', 'menos 2 ao quadrado'], ['(−2)² × 4', 'menos 2 entre parênteses, ao quadrado vezes 4'], ['−(−2)²', 'menos, menos 2 entre parênteses, ao quadrado'],
  ['|−5| = 5', 'módulo de menos 5 igual a 5'], ['f(x) = 2x + 1', 'f de x igual a 2 x mais 1'], ['f(−1),', 'f de menos 1,'], ['P(A)', 'P de A'], ['1/2', 'um meio'], ['3/4.', 'três quartos.'], ['−1/3', 'menos um terço'], ['508/507 a.C.', '508 ou 507 antes de Cristo.'],
]));
test('unidades: por extenso e no singular quando é uma só', () => casos([
  ['3 cm', '3 centímetros'], ['1 km', '1 quilómetro'], ['7,9 g/cm³.', '7,9 gramas por centímetro cúbico.'], ['0,2 dm³', '0,2 decímetros cúbicos'], ['g/dm³', 'gramas por decímetro cúbico'], ['9,8 N/kg', '9,8 newtons por quilograma'], ['8 m³/s:', '8 metros cúbicos por segundo:'], ['90 km/h', '90 quilómetros por hora'],
  ['em cm² ou m²', 'em centímetros quadrados ou metros quadrados'], ['V em L', 'V em litros'], ['15 ºC.', '15 graus Celsius.'], ['100 °C', '100 graus Celsius'], ['Tem 1 base redonda e 1 bico.', 'Tem uma base redonda e 1 bico.'], ['dá 4/1, que é diferente.', 'dá quatro sobre 1, que é diferente.'], ['Que eu …: presente (venha).', 'Que eu espaço: presente, venha.'], ['1 h 30 min', '1 hora e 30 minutos'], ['1 h = 60 min', '1 hora igual a 60 minutos'], ['66° 33′ N,', '66 graus 33 minutos norte,'], ['250 M.a.', '250 milhões de anos.'], ['1 a.l. = 9,46', '1 ano-luz igual a 9,46'], ['4 a.l. De anos-luz', '4 anos-luz. De anos-luz'],
  ['preço por kg', 'preço por quilograma'], ['3,50 €', '3,50 €'], ['25%', '25%'], ['m = 5 g', 'm igual a 5 gramas'], ['a massa m e o volume V', 'a massa m e o volume V'], ['1 UA = 150', '1 unidade astronómica igual a 150'],
  ['em quilogramas (kg). É', 'em quilogramas. É'], ['Quilograma (kg)', 'Quilograma'], ['do ar, em %.', 'do ar, em percentagem.'], ['Grupo (% estimada)', 'Grupo, percentagem estimada'], ['%', 'percentagem'], ['5 %', '5 por cento'], ['___ %', 'espaço por cento'], ['x %', 'x por cento'],
]));
test('horas, ordinais, séculos, números romanos e género', () => casos([
  ['às 17:30.', 'às 17 e 30.'], ['às 15:00', 'às 15 horas'], ['2:15', 'duas e 15'], ['8:05', '8 e 5'], ['no 7.º ano', 'no sétimo ano'], ['a 1.ª vez', 'a primeira vez'], ['12.º', 'décimo segundo'], ['40.º,', 'quadragésimo,'],
  ['século V a.C.', 'século quinto antes de Cristo.'], ['século XXI.', 'século 21.'], ['XXI', 'X X I'], ['em 500 a.C. quando', 'em 500 antes de Cristo quando'], ['nasceu em 63 a.C. A cidade', 'nasceu em 63 antes de Cristo. A cidade'],
  ['2 caixas', 'duas caixas'], ['1 maçã.', 'uma maçã.'], ['2 dias', '2 dias'], ['2 mapas', '2 mapas'], ['2 vezes.', 'duas vezes.'], ['2 gramas', '2 gramas'], ['2 corações', '2 corações'], ['2 para cada', '2 para cada'], ['2 × 3', '2 vezes 3'], ['5\u00a0000\u00a0000', '5000000'],
]));
test('texto corrido: parênteses são pausas e as marcas de sílabas não se leem', () => casos([
  ['O gato (cat) dorme.', 'O gato, cat, dorme.'], ['três (dezasseis), que', 'três, dezasseis, que'], ['sapa-|to.', 'sapa, to.'], ['sa‿es', 'sa es'], ['_irafa', 'espaço irafa'], ['ho_e', 'ho espaço e'], ['∠a e ∠1', 'ângulo a e ângulo 1'], ['distância Terra–Sol.', 'distância Terra-Sol.'], ['CO₂', 'C O 2'], ['«Olá», disse.', 'Olá, disse.'],
  ['4, 7, 10, … soma-se', '4, 7, 10, e assim por diante soma-se'], ['O João é … alto', 'O João é espaço alto'], ['___ leão', 'espaço leão'], ['a → b · c', 'a, b, c'], ['O 6.º A', 'O sexto A'],
]));
test('letras juntas, sílabas e ordens', () => casos([
  ['Folha escreve-se com lh, e chave com ch.', 'Folha escreve-se com l h, e chave com c h.'], ['y = kx', 'y igual a k x'], ['LAL', 'L A L'], ['pás-sa-ro e car-ro', 'pá-ssa-ro e ca-rro'], ['PÊS-se-go', 'PÊ-sse-go'], ['pôs-se a cantar', 'pôs-se a cantar'], ['és-sudeste', 'és-sudeste'], ['ca-DEEEI-ra! sa-PAAA-to. MÚ-si-ca', 'cadeira! sapato. MÚ-si-ca'],
  ['1 UM = 10 C = 100 D = 1000 U.', 'uma unidade de milhar igual a 10 centenas igual a 100 dezenas igual a 1000 unidades.'], ['UM', 'unidades de milhar'], ['a barra C', 'a barra C'],
]));
test('«um» ou «uma», «dois» ou «duas»', () => casos([
  ['2 laranjas e 1 ananás', 'duas laranjas e 1 ananás'], ['O 2 está nas centenas; o 2 ocupa uma casa.', 'O 2 está nas centenas; o 2 ocupa uma casa.'], ['São 2 das 7 bolas.', 'São duas das 7 bolas.'], ['4 grupos de 2 são 8', '4 grupos de 2 são 8'], ['4 partes iguais e 1 está pintada', '4 partes iguais e uma está pintada'],
]));
test('«20 e 3» não é 23', () => casos([
  ['Parte o 23 em 20 e 3.', 'Parte o 23 em 20, e 3.'], ['300 e 45', '300, e 45'], ['20 e 30', '20 e 30'], ['100 e 5', '100 e 5'], ['Entre 10 e 20', 'Entre 10 e 20'], ['23 e 4', '23 e 4'],
]));
test('numeração romana: um número quando conta alguma coisa, letras quando se está a aprender', () => casos([
  ['Intensidade VIII em Vila da Praia e IV em Vila da Serra.', 'Intensidade 8 em Vila da Praia e 4 em Vila da Serra.'], ['No III nota-se pouco; no XII tudo ruiu.', 'No 3 nota-se pouco; no 12 tudo ruiu.'], ['de I a XII.', 'de 1 a 12.'], ['grau V', 'grau 5'],
  ['O III milénio a.C.', 'O terceiro milénio antes de Cristo.'], ['(século II)', 'século segundo'], ['séculos V e VI', 'séculos quinto e sexto'], ['no século XIX e no XX', 'no século 19 e no 20'],
  ['VI = 6, LX = 60.', 'V I igual a 6, L X igual a 60.'], ['O curto está no X, que é 10.', 'O curto está no X, que é 10.'], ['XXVII?', 'X X V I I?'], ['Vale em V ou em U?', 'Vale em V ou em U?'],
]));
test('nas outras línguas', () => {
  casos([['am / is / are', 'am, is, are'], ["She didn't (did not) play.", "She didn't, did not, play."], ['I ___ happy.', 'I blank happy.'], ['less… than', 'less… than'], ['«shy»', 'shy']], 'en'); casos([['il/elle', 'il, elle'], ['Nous … de l’eau.', 'Nous trou de l’eau.']], 'fr');
});
test('fracDita e dito', () => { assert.equal(fracDita('3', '4'), 'três quartos'); assert.equal(fracDita('7', '12'), 'sete 12 avos'); assert.equal(ditos([{ t: '.', frac: ['3', '4'], lg: 'pt' }])[0], 'três quartos.'); assert.equal(dito('×'), 'vezes'); });
test('cola: só junta a pontuação e as partes da mesma palavra', () => {
  for (const [a, b] of [['Nota', ':'], ['isto', '?'], ['re', 'ler.'], ['cant', 'ava'], ['disse', '-lhe'], ['guarda', '-'], ['guarda-', 'chuva'], ['3', '.º'], ['5', '%'], ['12', ';'], ['Pip', '),'], ['x', '²'], ['?', '?'], ['a.C.', ',']]) assert.ok(cola(a, b), `${a}|${b}`);
  for (const [a, b] of [['3', '+'], ['=', '?'], ['(', 'Pip'], ['a', '-'], ['12', '-'], ['x', '='], ['+', '4'], ['÷', '3'], ['3', 'x']]) assert.ok(!cola(a, b), `${a}|${b}`);
});
test('laboratórios, jogos, figuras, problemas e cartões não deixam sinais por ler', () => {
  const R = new URL('../', import.meta.url), L = d => fs.readdirSync(new URL(d, R)).filter(f => f.endsWith('.js') && !f.startsWith('pecas')).map(f => d + '/' + f), F = [...L('app/labs'), ...L('app/ui/esquemas'), ...L('app/jogos'), ...L('app/ui'), 'app/nucleo/problemas.js', ...['problemas', 'figuras', 'palavras', 'responder', 'fala'].map(x => `conteudo/${x}.js`), ...[3, 7].flatMap(a => fs.readdirSync(new URL(`conteudo/${a}`, R)).filter(d => !/ing|fr/.test(d)).flatMap(d => L(`conteudo/${a}/${d}`)))];
  const SOBRA = /[×÷−=<>≤≥≠≈⇔∥²³¹⁰-⁹₀-₉|_→·‿∠{}[\]()«»“”•ρΔ]|,,|(^|\s)[/:+?!;.,…—–-]+(\s|$)/, maus = []; let n = 0;
  for (const f of F) for (const m of fs.readFileSync(new URL(f, R), 'utf8').matchAll(/'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g)) {
    let t = m[1] ?? m[2]; if (!/\p{L}{2,} \S* ?\p{L}{2,}/u.test(t) || /<\/?[a-z]|function|=>|px|--|\bvar\(|rgba|^[.#]|url\(|\b(const|return)\b/.test(t)) continue; t = t.replace(/\$\{[^}]*\}/g, '5').replace(/\\n/g, '\n').replace(/\\u00a0/g, ' ').replace(/\\(.)/g, '$1');
    for (const bl of t.split('\n')) { const T = bl.replace(/\*+/g, '').replace(/^(- |> )/, '').split(/[ \u00a0]+/).filter(Boolean).map(x => { const k = /^([(«]*)\{(\d+|\?)\/(\d+|\?)\}(.*)$/.exec(x); return { t: k ? k[4] : x, lg: 'pt', frac: k ? [k[2], k[3]] : null }; }), d = ditos(T).filter(Boolean).join(' '); n++; if (SOBRA.test(d)) maus.push(`${f}: ${bl.slice(0, 80)} → ${d.slice(0, 80)}`); }
  }
  assert.ok(n > 15000, String(n)); assert.deepEqual(maus, []);
});
test('abreviaturas por inteiro', () => { for (const [a, b] of [['R.: A biblioteca tem 30 livros.', 'Resposta: A biblioteca tem 30 livros.'], ['a regra dos três R.', 'a regra dos três R.'], ['Data (aprox.)', 'Data, aproximadamente'], ['Ex.: o vale do Rift', 'Exemplo: o vale do Rift'], ['séc. IV', 'século quarto'], ['Foi no séc. V.', 'Foi no século quinto.'], ['Caule 2, folha 0', 'Caule 2, folha 0'], ['Comi 2 folhas, 1 folha.', 'Comi duas folhas, uma folha.'], ['Volume de ρA', 'Volume de ró A'], ['1013 hPa', '1013 hectopascais'], ['Completa: a) O gato mia. b) O cão ladra.', 'Completa: A, O gato mia. B, O cão ladra.'], ['2 × (a + b)', '2 vezes abre parênteses a mais b fecha parênteses']]) assert.equal(diz(a), b); });
test('nas línguas: elisões, pontuação solta e alíneas', () => {
  const l = (s, lg) => ditos(s.split(' ').map(t => ({ t, lg }))).filter(Boolean).join(' ');
  assert.equal(l('Comment tu t’appelles ? Quel âge as-tu ?', 'fr'), 'Comment tu t’appelles? Quel âge as-tu?');
  assert.equal(l('F — He bought a present.', 'en'), 'F, He bought a present.');
  assert.ok(cola('l’', 'athlétisme')); assert.ok(cola('qu’', 'il')); assert.ok(!cola('l’', '(x'));
  assert.deepEqual(ditos([{ t: 'I', lg: 'en' }, { t: 'sing.', lg: 'en' }, { t: ',', lg: 'pt' }, { t: 'You', lg: 'en' }]), ['I', 'sing.', '', 'You']);
  assert.deepEqual(ditos([{ t: 'radical', lg: 'pt' }, { t: 'all', lg: 'fr' }, { t: '-:', lg: 'pt' }, { t: 'nous', lg: 'fr' }]), ['radical', 'all:', '', 'nous']);
  assert.equal(ditos([{ t: 'eleven.»', lg: 'en' }, { t: 'b)', lg: 'pt' }, { t: '«I’m', lg: 'en' }])[1], 'B,');
});
