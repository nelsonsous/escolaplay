import test from 'node:test'; import assert from 'node:assert/strict';
import { juizo, soltas } from '../app/nucleo/lingua.js'; import { lingua, partesCel } from '../app/nucleo/voz.js';

test('uma frase é da língua da disciplina, do português ou não se sabe', () => {
  for (const f of ['Qui est-ce ?', 'Quelle heure est-il ?', 'La boulangerie est entre la poste et l’école.', 'Regarde la semaine de Léa.', 'Où est le chat ?']) assert.equal(juizo(f, 'fr'), 1, f);
  for (const f of ['How many chairs are there?', 'Inês can swim.', 'He went to Braga to visit his uncle.', 'Where is the cat?', 'I like milk, but I don’t like eggs.']) assert.equal(juizo(f, 'en'), 1, f);
  for (const f of ['Escolhe a letra.', 'Ele não canta muito bem.', 'Observa a imagem.', 'à esquerda', 'Tira deux a trente.', 'veste-se, il s’habille', 'Cumprimenta', 'Ouviste une poire.', 'sujeito']) assert.equal(juizo(f, 'fr'), -1, f);
  for (const f of ['Sapatos brancos e meias verdes', 'O nome ganha s.', 'Escreve', 'fala aqui do futuro, não do agora.', 'O verbo to be passa para a frente.', 'posse', 'Ouviste more expensive.', 'Barba']) assert.equal(juizo(f, 'en'), -1, f);
  for (const f of ['Hugo', 'Emma, Hugo']) assert.equal(juizo(f, 'fr'), 0, f); assert.equal(juizo('boulangerie', 'fr'), 1);
  for (const f of ['Play, go ou do?', 'some e any', 'opposite ou in front of?']) assert.equal(juizo(f, 'en'), -1, f); assert.equal(juizo('un ou une ?', 'fr'), 1); // o «ou» também é francês, inglês não é
});
test('nas frases portuguesas marcam-se só as palavras estrangeiras', () => {
  const m = (f, l) => { let k = 0, s = ''; for (const [a, z] of soltas(f, l)) { s += f.slice(k, a) + '[' + f.slice(a, z) + ']'; k = z; } return s + f.slice(k); };
  assert.equal(m('Lit, canapé e armoire são móveis.', 'fr'), '[Lit, canapé] e [armoire] são móveis.');
  assert.equal(m('Em casa: la salle de bains, la chambre.', 'fr'), 'Em casa: [la salle de bains], [la chambre].');
  assert.equal(m('Comment dit-on o irmão dela?', 'fr'), '[Comment dit-on] o irmão dela?');
  assert.equal(m('terminação de il', 'fr'), 'terminação de [il]');
  assert.equal(m('Kim: 15 years; Leo: 7 years.', 'en'), 'Kim: [15 years]; Leo: [7 years].');
  assert.equal(m('the park e the café estão em Green Street.', 'en'), '[the park] e [the café] estão em [Green Street].');
  assert.equal(m('O verbo to be passa para antes do sujeito.', 'en'), 'O verbo [to be] passa para antes do sujeito.');
  assert.equal(m('Do mais baixo para o mais alto', 'en'), 'Do mais baixo para o mais alto');
  assert.equal(m('Todo o nome leva artigo: le, la, l’, les, un, une, des, du.', 'fr'), 'Todo o nome leva artigo: [le, la, l’, les, un, une, des, du].');
  assert.equal(m('Os adjetivos em -if fazem o feminino em -ive.', 'fr'), 'Os adjetivos em [-if] fazem o feminino em [-ive].');
  assert.equal(m('despede-te e veste-se', 'fr'), 'despede-te e veste-se');
  assert.equal(m('Forma: am, is, are + going to + verbo base.', 'en'), 'Forma: [am, is, are] + [going to] + verbo base.');
  assert.equal(m('Os regulares só acrescentam -ed e o p dobra antes de + ed.', 'en'), 'Os regulares só acrescentam [-ed] e o p dobra antes de + [ed].');
  assert.equal(m('Consigo responder com Do you like…? e dar conselhos com shouldn\'t.', 'en'), 'Consigo responder com [Do you like]…? e dar conselhos com [shouldn\'t].');
  assert.equal(m('Resposta: a can of cola', 'en'), 'Resposta: a [can of cola]'); assert.equal(m('Resposta: Wednesday.', 'en'), 'Resposta: [Wednesday].');
  assert.equal(m('Forma: am / is / are + verbo com -ing, com uma referência ao futuro.', 'en'), 'Forma: [am / is / are] + verbo com [-ing], com uma referência ao futuro.'); assert.equal(m('aux échecs (à + les)', 'fr'), '[aux échecs] (à + [les])');
});
test('textos curtos: opções, cabeçalhos e palavras em destaque', () => {
  const pt = [['Responde', 'ing'], ['Transcreve', 'fr'], ['casaco', 'ing'], ['sujeito', 'fr'], ['Baixa, ruiva, olhos verdes', 'fr'], ['entre… e…', 'ing'], ['s', 'ing'], ['+ y', 'ing'], ['**15**', 'fr'], ['Rui', 'ing'], ['The cat', 'mat'], ['A fruteira', 'ing']], fora = [['cow', 'ing'], ['bed', 'ing'], ['table', 'ing'], ['black T-shirt', 'ing'], ['go straight on', 'ing'], ['Bike B', 'ing'], ['a', 'ing'], ['Tom se couche.', 'fr'], ['Tom joue ___.', 'fr'], ['la mère', 'fr'], ['j’', 'fr'], ['gentil', 'fr'], ['Ça va ?', 'fr'], ['y', 'fr'], ['de piano', 'fr']];
  for (const [t, d] of pt) assert.equal(lingua(t, d), 'pt', t); for (const [t, d] of fora) assert.equal(lingua(t, d), d === 'ing' ? 'en' : 'fr', t);
  assert.deepEqual(partesCel('la chambre (quarto)'), ['la chambre', 'quarto']);
});
