// Leitura em voz alta: o instante de cada palavra e a divisão do texto em pedidos à voz fluente.
import test from 'node:test';
import assert from 'node:assert/strict';
import { compassos, pedacos, bocados, aquece, reserva, temServidor } from '../app/nucleo/voz.js';

/** Um bloco de texto (um parágrafo, uma opção…) como lista de palavras. */
const g = (texto, mais = {}) => texto.split(' ').map((d, i) => ({ d, lg: 'pt', meu: false, novo: !i, e: [d + i], ...mais })), frase = P => P.map(w => w.d).join(' ');

test('compassos: usa os instantes medidos e reparte os que faltam', () => {
  assert.deepEqual(compassos(['O', 'gato', 'bebe'], [[0, 100], [2, 400], [7, 700], [-1, 1000]]), [100, 400, 700]);
  assert.deepEqual(compassos(['Custa', '12', '€', 'e', 'meio'], [[0, 100], [11, 1100], [13, 1300], [-1, 1500]]).map(Math.round), [100, 645, 918, 1100, 1300]); // as do meio, à proporção das letras
  const T = compassos(['Olá', 'a', 'todos'], [[0, 100], [-1, 1200]]); assert.equal(T[0], 100); assert.ok(T[0] < T[1] && T[1] < T[2] && T[2] < 1200);
  assert.deepEqual(compassos(['17:30', 'horas'], [[0, 100], [3, 300], [6, 800], [-1, 1200]]), [100, 800]); // um número lido em duas partes acende uma vez
});

test('pedacos: junta blocos curtos, com uma paragem entre eles', () => {
  const P = pedacos([...g('Quanto é 3 vezes 4?'), ...g('doze'), ...g('quinze'), ...g('vinte')]); assert.equal(P.length, 1); assert.equal(frase(P[0]), 'Quanto é 3 vezes 4? doze. quinze. vinte'); assert.equal(P[0].length, 8);
});

test('pedacos: uma frase com duas línguas vai num só pedido, e os textos pessoais ficam à parte', () => {
  const P = pedacos([...g('Em inglês diz-se'), ...g('bedroom', { lg: 'en', novo: false }), ...g('A tua frase:'), ...g('eu gosto de gatos', { meu: true }), ...g('Boa!')]);
  assert.deepEqual(P.map(x => [x[0].meu, bocados(x)]), [[false, [['pt', 'Em inglês diz-se'], ['en', 'bedroom.'], ['pt', 'A tua frase:']]], [true, [['pt', 'eu gosto de gatos.']]], [false, [['pt', 'Boa!']]]]);
});

test('pedacos: o primeiro é curto para começar depressa e nenhum passa dos limites do servidor', () => {
  const f = 'Esta é uma frase com algumas palavras para ler. ', P = pedacos(g(f.repeat(40).trim())); assert.ok(P.length > 4); assert.ok(frase(P[0]).length < 220, 'primeiro: ' + frase(P[0]).length);
  for (const x of P) { assert.ok(frase(x).length <= 620, String(frase(x).length)); assert.match(frase(x), /\.$/); } assert.equal(P.map(frase).join(' '), f.repeat(40).trim()); assert.equal(P.flat().length, 360);
  const sem = pedacos(g('palavra '.repeat(200).trim())); for (const x of sem) assert.ok(frase(x).length <= 620); assert.equal(sem.flat().length, 200);
  const lista = pedacos(Array.from({ length: 60 }, (_, i) => [...g('o', { novo: !i }), ...g('cat', { lg: 'en', novo: false })]).flat()); for (const x of lista) assert.ok(bocados(x).length <= 40, 'vozes: ' + bocados(x).length); assert.equal(lista.flat().length, 120);
});

test('pedacos: não estraga as palavras de quem chamou', () => { const W = g('sem ponto'), antes = JSON.stringify(W); pedacos([...W, ...g('outro')]); assert.equal(JSON.stringify(W), antes); assert.deepEqual(pedacos([]), []); });

test('só se pede alguma coisa ao servidor depois de ele dizer que está pronto, e isso pergunta-se até haver um sim', async () => {
  const viva = await import('../app/nucleo/viva.js'), f = globalThis.fetch, pedidos = []; let pronto = false; globalThis.fetch = async u => { pedidos.push(new URL(u).search); return new Response('', { status: pronto ? 200 : 503 }); };
  try {
    assert.equal(await temServidor(), false); aquece('A casa é grande.'); await new Promise(r => setTimeout(r, 5)); assert.deepEqual(pedidos, ['?pronta']); assert.equal(viva.escolhida(), false);
    pronto = true; assert.equal(await temServidor(), true); assert.equal(viva.escolhida(), true); assert.equal(await temServidor(), true); assert.deepEqual(pedidos, ['?pronta', '?pronta']);
  } finally { globalThis.fetch = f; }
});

test('o nome de um perfil nunca vai ao servidor, mesmo com emojis, parênteses ou outros sinais', async () => {
  const pedidos = [], f = globalThis.fetch, espera = () => new Promise(r => setTimeout(r, 5));
  globalThis.fetch = async u => { pedidos.push(new URL(u).searchParams.getAll('text').join(' ')); return new Response('', { status: 400 }); };
  try {
    reserva(() => ['Bia ❤️', 'Leo 🦁', 'Rui (Bé)', 'Ana-Rita', 'Zé*', 'Eva  Sol', '🦄', '(.*)', 'A', '', undefined]);
    for (const [t, lg] of [['My name is Bia ❤️.', 'en'], ['My name is Bia.', 'en'], ['Hi, Leo 🦁!', 'en'], ['Je m’appelle Rui (Bé).', 'fr'], ['A ANA-RITA ganhou.', 'pt'], ['O Zé* chegou.', 'pt'], ['Olá, Eva Sol!', 'pt']]) { aquece(t, lg); await espera(); assert.deepEqual(pedidos, [], t); }
    for (const [t, lg] of [['The cat is black.', 'en'], ['A Leonor viu um ruivo.', 'pt'], ['A casa é grande.', 'pt']]) { aquece(t, lg); await espera(); } assert.equal(pedidos.length, 3, pedidos.join(' | '));
  } finally { globalThis.fetch = f; reserva(() => []); }
});

test('uma frase guardada sem os tempos das palavras volta a pedir-se ao servidor', async () => {
  const viva = await import('../app/nucleo/viva.js'), antes = [globalThis.fetch, globalThis.caches], som = new Uint8Array(9); let pedidos = 0, guardadas = 0;
  globalThis.fetch = async () => { pedidos++; return new Response(som, { headers: { 'X-Palavras': '[[0,100],[-1,900]]' } }); };
  globalThis.caches = { open: async () => ({ match: async () => new Response(som), put: async () => { guardadas++; }, keys: async () => [] }) };
  try { const c = await viva.traz([['pt', 'Uma frase guardada sem tempos.']]); assert.deepEqual(c?.P, [[0, 100], [-1, 900]]); assert.deepEqual([pedidos, guardadas], [1, 1]); } finally { [globalThis.fetch, globalThis.caches] = antes; }
});
