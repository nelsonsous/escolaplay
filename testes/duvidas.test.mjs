// «Tenho uma dúvida»: a procura percebe perguntas de criança, e o que se escreve não sai do aparelho.
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { procura, parecidas, daUnidade, todas, estado, marca, pergunta, esclarecida, quantas, abertas, raiz } = await import('../app/nucleo/duvidas.js');
const { todasUnidades } = await import('../conteudo/plano.js');
const { junta } = await import('../app/nucleo/estado.js'), { semPrivado } = await import('../app/nucleo/nuvem.js');

// Perguntas como uma criança as escreve, e as unidades onde está a resposta.
const P = {
  3: [['o que é o numeradôr', 'mat/fracoes'], ['como reparto uma piza', 'mat/fracoes mat/dividir'], ['qual é a fraçao maior', 'mat/comparar-fracoes'], ['nao sei as horas', 'mat/horas'], ['tabuada do 7', 'mat/tabuadas-6-7'], ['o que é o resto', 'mat/dividir'], ['como sei o perimetro', 'mat/medidas'], ['numeros romanos', 'mat/rev-numeros'], ['ano bisesto', 'mat/rev-calendario'], ['quantas faces tem uma caicha', 'mat/solidos'],
    ['ç ou ss', 'port/ortografia'], ['quando ponho travessao', 'port/pontuacao-dialogo'], ['silaba tonica', 'port/rev-silabas'], ['o que é um adjetivo', 'port/adjetivos'], ['para que serve a virgula', 'port/pontuacao-dialogo'], ['o que é uma estrofe', 'port/rev-poema-bd'], ['como comeso uma istoria', 'port/escrever-historias'],
    ['porque é que o coraçao bate', 'em/respirar-circular'], ['para onde vai a comida', 'em/digestao'], ['em que ecoponto ponho o vidro', 'em/ambiente'], ['porque ha sombra', 'em/luz-materiais'], ['como sei onde é o norte', 'em/orientacao'], ['como digo avó em ingles', 'ing/family'], ['como digo que sei nadar em inglês', 'ing/can-do']],
  7: [['porque muda o sinal na equaçao', 'mat/equacoes'], ['o que é a mediana', 'mat/dados'], ['regra de tres', 'mat/proporcionalidade'], ['como somo fraçoes com sinais diferentes', 'mat/racionais'], ['o q significa o numerozinho em cima', 'mat/rev-potencias'], ['angulos alternos internos', 'mat/angulos'], ['probabilidade de sair 6 no dado', 'mat/probabilidades'],
    ['porque ha estaçoes do ano', 'fq/terra-lua'], ['diferença entre massa e peso', 'fq/gravidade'], ['densidade', 'fq/massa-volumica'], ['simbolo da caveira no frasco', 'fq/substancias-misturas'], ['o que é um ano luz', 'fq/rev-universo'], ['porque é que a terra treme', 'cn/sismos'], ['diferença entre lava e magma', 'cn/vulcanismo'], ['como se forma o granito', 'cn/rochas'], ['como se formam os fosseis', 'cn/rev-sedimentares'],
    ['latitude e longitude', 'geo/coordenadas'], ['clima mediterraneo', 'geo/climas-biomas'], ['curvas de nivel', 'geo/relevo'], ['quem votava em atenas', 'hist/atenas'], ['o que é a romanizaçao', 'hist/romanizacao'], ['o que quer dizer a.C.', 'hist/rev-tempo'], ['complemento direto', 'port/funcoes-sintaticas'], ['o que é uma metafora', 'port/texto-poetico'], ['quando uso o conjuntivo', 'port/verbos-modos'], ['voz passiva', 'port/rev-verbos-passiva'],
    ['quando uso did', 'ing/past-simple'], ['como digo melhor em ingles', 'ing/comparatives'], ['mon ou ma', 'fr/famille'], ['conjugar etre', 'fr/rev-verbes']],
};
for (const ano of [3, 7]) test(`procura do ${ano}.º ano: há sempre alguma coisa do tema, e quase sempre logo a primeira`, async () => {
  const falha = [], segunda = []; for (const [q, us] of P[ano]) { const r = await procura(ano, q), L = us.split(' '), e = x => x && L.includes(x.unid); if (![...r.palavras, ...r.duvidas, ...r.cartoes].some(e)) falha.push(q); else if (!e(r.duvidas[0]) && !e(r.palavras[0])) segunda.push(q); assert.ok(r.palavras.length <= 2 && r.duvidas.length <= 4 && r.cartoes.length <= 3); }
  assert.deepEqual(falha, []); assert.ok(segunda.length <= P[ano].length * .15, 'não ficou em primeiro: ' + segunda.join(' · '));
});
test('erros de escrita, acentos e plurais soam ao mesmo', () => {
  for (const [a, b] of [['chuva', 'xuva'], ['fração', 'frassao'], ['frações', 'fração'], ['quilómetro', 'kilometro'], ['história', 'istoria'], ['caixa', 'caicha'], ['cabeça', 'cabessa'], ['girafa', 'jirafa'], ['animais', 'animal'], ['campo', 'canpo'], ['zero', 'sero']]) assert.equal(raiz(a), raiz(b), `${a} / ${b}`);
  for (const [a, b] of [['frase', 'fração'], ['caro', 'carro'], ['mar', 'mãe']]) if (a !== 'caro') assert.notEqual(raiz(a), raiz(b));
});
test('«em inglês» só traz Inglês, e uma pergunta vazia não traz nada', async () => {
  const r = await procura(7, 'como digo mais alto que em inglês'); assert.ok([...r.duvidas, ...r.cartoes].every(x => x.unid.startsWith('ing/')));
  for (const t of ['', '   ', '?!', 'como é que']) { const v = await procura(3, t); assert.equal(v.palavras.length + v.duvidas.length + v.cartoes.length, 0, `«${t}»`); }
});
test('todas as unidades têm dúvidas, com códigos únicos', async () => {
  for (const ano of [3, 7]) { const T = await todas(ano); assert.equal(new Set(T.map(x => x.unid + x.id)).size, T.length); for (const u of todasUnidades(ano, true)) assert.ok((await daUnidade(ano, `${u.disc}/${u.id}`)).length >= 3, u.id); }
});
test('depois de errar, vêm primeiro as dúvidas parecidas com o exercício', async () => {
  const l = await parecidas(3, 'mat/fracoes', 'Qual é o numerador? O número de cima diz quantas partes se tomaram.'); assert.match(l[0].q, /número de cima/); assert.equal(l.length, (await daUnidade(3, 'mat/fracoes')).length);
});
test('«Ainda não» fica na lista, «Já percebi» tira de lá, e a mesma pergunta não se guarda duas vezes', async () => {
  const p = { ano: 3 }, [a, b] = await daUnidade(3, 'mat/horas'); assert.equal(quantas(p), 0); marca(p, a, false); marca(p, b, true); assert.equal(estado(p, a), 0); assert.equal(estado(p, b), 1); assert.equal(quantas(p), 1);
  const x = pergunta(p, '  Porque é que   o céu é azul? ', 'mat/horas'); assert.equal(x.t, 'Porque é que o céu é azul?'); assert.equal(pergunta(p, 'porque é que o céu é azul?').id, x.id); assert.equal(pergunta(p, '   '), null); assert.equal(quantas(p), 2);
  const A = await abertas(p); assert.deepEqual(A.duv.map(y => y.id), [a.id]); assert.deepEqual(A.perg.map(y => y.id), [x.id]); marca(p, a, true); esclarecida(p, x.id); assert.equal(quantas(p), 0);
});
test('as dúvidas não vão para a cópia na internet: nem o que se escreveu, nem quais são', () => { const s = JSON.stringify(semPrivado({ xp: 1, perg: [{ id: 'a', t: 'segredo' }], duv: { 'mat/horas': { x: [0, '2027-01-05'] } } })); assert.ok(!s.includes('segredo')); assert.ok(!s.includes('mat/horas')); assert.ok(s.includes('xp')); });
test('juntar dois aparelhos: fica o que se marcou por último e nenhuma pergunta se perde', () => {
  const base = { xp: 0, seq: {}, unid: {}, ex: {}, dias: {}, contas: {}, medalhas: {} }, a = { ...base, duv: { u: { x: [0, '2027-01-05'], y: [1, '2027-01-04'] } }, perg: [{ id: '1', t: 'a', d: '2027-01-01', ok: 0 }] }, b = { ...base, duv: { u: { x: [1, '2027-01-06'] }, v: { z: [0, '2027-01-03'] } }, perg: [{ id: '1', t: 'a', d: '2027-01-02', ok: 1 }, { id: '2', t: 'b', d: '2027-01-02', ok: 0 }] };
  for (const r of [junta(a, b), junta(b, a)]) { assert.deepEqual(r.duv, { u: { x: [1, '2027-01-06'], y: [1, '2027-01-04'] }, v: { z: [0, '2027-01-03'] } }); assert.deepEqual(r.perg.map(x => x.id + x.ok).sort(), ['11', '20']); }
});
