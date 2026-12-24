// Cartões de palavras: repetição espaçada, correção do que se escreve, junção de cópias e imagens 3D dos objetos.
import test from 'node:test'; import assert from 'node:assert/strict';
const guardado = {}; globalThis.localStorage = { getItem: k => guardado[k] ?? null, setItem: (k, v) => { guardado[k] = v; }, removeItem: k => { delete guardado[k]; } };
const { E, novoPerfil, junta } = await import('../app/nucleo/estado.js');
const { daUnidade, fase, sabidas, registaCarta, cartasDevidas, confereEscrita, letrasCertas, objetoDe } = await import('../app/nucleo/palavras.js');
const { hoje, maisDias } = await import('../app/nucleo/util.js'), { OBJETOS } = await import('../conteudo/figuras.js'), W = (await import('../conteudo/palavras.js')).default;
const perfil = ano => { const p = novoPerfil({ nome: 'Teste', ano, avatar: 'pip' }); return p; };

test('um cartão sabido sobe uma fase por dia e um falhado volta a zero', () => {
  const p = perfil(3), x = daUnidade(3, 'mat/numeros')[0], c = 'mat/numeros';
  assert.equal(fase(p, x), undefined); assert.equal(registaCarta(p, x, true), 2); assert.equal(fase(p, x), 1);
  assert.equal(registaCarta(p, x, true), 0, 'no mesmo dia não dá mais pontos'); assert.equal(fase(p, x), 1, 'nem sobe outra vez');
  p.cartas[c][x.w][1] = maisDias(hoje(), -1); registaCarta(p, x, true); assert.equal(fase(p, x), 2); assert.equal(sabidas(p, c), 1);
  p.cartas[c][x.w][1] = maisDias(hoje(), -3); registaCarta(p, x, false); assert.equal(fase(p, x), 0); assert.equal(sabidas(p, c), 0);
});
test('os cartões voltam quando chega o dia, os mais atrasados primeiro', () => {
  const p = perfil(7), [a, b, c] = daUnidade(7, 'cn/vulcanismo'), d = hoje(); p.cartas = { 'cn/vulcanismo': { [a.w]: [1, maisDias(d, -1)], [b.w]: [2, maisDias(d, -1)], [c.w]: [1, maisDias(d, -9)] } };
  assert.deepEqual(cartasDevidas(p).map(x => x.w), [c.w, a.w]);
});
test('a escrita aceita maiúsculas e o artigo em falta, e distingue o acento da palavra errada', () => {
  const fr = daUnidade(7, 'fr/maison-ville').find(x => x.art === 'la '), pt = { w: 'erupção', nu: 'erupção', art: '' };
  assert.equal(confereEscrita(fr, fr.w.toUpperCase()), 'certo'); assert.equal(confereEscrita(fr, fr.nu), 'certo'); assert.equal(confereEscrita(fr, 'le ' + fr.nu), 'mal');
  assert.equal(confereEscrita(pt, 'erupcao'), 'acento'); assert.equal(confereEscrita(pt, 'eropção'), 'mal');
  assert.equal(letrasCertas('kitchen', 'kichen').every(([, ok]) => ok), true); assert.deepEqual(letrasCertas('bed', 'bad').map(x => x[1]), [true, false, true]);
});
test('ao juntar duas cópias fica o registo mais recente de cada palavra', () => {
  const a = perfil(3), b = structuredClone(a), h = hoje(), o = maisDias(h, -4); a.cartas = { 'ing/home': { bed: [3, o], table: [1, h] } }; b.cartas = { 'ing/home': { bed: [0, h], chair: [2, o] }, 'mat/numeros': { dezena: [1, o] } };
  assert.deepEqual(junta(a, b).cartas, { 'ing/home': { bed: [0, h], table: [1, h], chair: [2, o] }, 'mat/numeros': { dezena: [1, o] } });
});
test('cada palavra encontra o seu objeto 3D, com ou sem artigo', () => {
  for (const [id, [pt, en, fr]] of Object.entries(OBJETOS)) { if (en) assert.ok(objetoDe({ w: en, lg: 'en' }), id + ': ' + en); if (fr) assert.ok(objetoDe({ w: fr, lg: 'fr' }), id + ': ' + fr); assert.ok(objetoDe({ w: pt, lg: 'pt' }), id + ': ' + pt); }
  assert.equal(objetoDe({ w: 'palavra que não existe', lg: 'pt' }), null);
  assert.ok(Object.keys(W).length >= 89);
});
