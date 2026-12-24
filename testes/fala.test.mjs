// Conteúdo da «Fala» e a parte do gravador que não precisa de microfone.
import test from 'node:test'; import assert from 'node:assert/strict';
globalThis.localStorage ??= { getItem: () => null, setItem() {} };
const { default: FALA, SONS } = await import('../conteudo/fala.js'), { OBJETOS } = await import('../conteudo/figuras.js'), { DISCIPLINAS } = await import('../conteudo/plano.js'), { AVATARES, junta, novoPerfil } = await import('../app/nucleo/estado.js');
const { falaDe, dica, imagens, regista, registaConversa, ditas, conversas } = await import('../app/nucleo/fala.js'), { escuta, resume } = await import('../app/nucleo/gravador.js');
const chaves = [3, 7].flatMap(ano => DISCIPLINAS(ano).filter(d => ['ing', 'fr'].includes(d.id)).flatMap(d => [...d.unidades, ...d.revisoes || []].map(u => [ano, d.id + '/' + u.id])));
const simples = s => s.toLowerCase().replace(/[\u00a0]/g, ' ');

test('todas as unidades de línguas têm oito frases e uma conversa', () => {
  assert.deepEqual(Object.keys(FALA).sort(), chaves.map(([a, c]) => `${a}/${c}`).sort());
  for (const [ano, c] of chaves) { const U = falaDe(ano, c); assert.equal(U.frases.length, 8, c); assert.equal(new Set(U.frases.map(x => x.w)).size, 8, c + ': frases repetidas'); assert.ok(U.conversa.l.length >= 6, c); }
});
test('cada frase tem tradução, dica com uma palavra da frase e imagem que existe', () => {
  for (const [ano, c] of chaves) for (const [i, [w, pt, d, o]] of FALA[`${ano}/${c}`].f.entries()) {
    const onde = `${ano}/${c} ${i + 1}`, lg = c.startsWith('fr') ? 'fr' : 'en', [k, p] = d.split(':'); assert.ok(pt && /[.!?]$/.test(pt) && /[.!?]$/.test(w), onde); assert.ok(SONS[lg][k], `${onde}: dica ${k}`); assert.ok(dica(d, lg) && !/undefined/.test(dica(d, lg)), onde); if (p) assert.ok(simples(w).includes(simples(p)), `${onde}: «${p}» não está na frase`);
    for (const x of imagens(o)) assert.ok(OBJETOS[x.id], `${onde}: falta a imagem ${x.id}`); assert.ok(w.split(' ').length <= (ano === 3 ? 8 : 10), `${onde}: comprida`); if (lg === 'fr') assert.ok(!/ [?!:;]/.test(w), `${onde}: espaço que pode partir a linha`); assert.ok(!/'/.test(w), `${onde}: apóstrofo direito`);
  }
});
test('as conversas alternam, acabam em quem estuda e cada fala tem tradução', () => {
  for (const [k, U] of Object.entries(FALA)) { assert.ok(AVATARES.includes(U.c.quem), k); U.c.l.forEach((l, i) => { assert.equal(l.eu, i % 2 === 1, `${k} fala ${i + 1}`); for (const o of l.o) assert.ok(o.length === 2 && o[0] && o[1], `${k} fala ${i + 1}: ${o}`); }); assert.ok(U.c.l.at(-1).eu, k); }
});
test('as imagens com várias, lado a lado e negativas', () => {
  assert.deepEqual(imagens('cat+table'), [{ id: 'cat', nao: false }, { id: 'table', nao: false }]); assert.equal(imagens('duck*3').length, 3); assert.deepEqual(imagens('-swim'), [{ id: 'swim', nao: true }]); assert.deepEqual(imagens('draw+-dance').map(x => x.nao), [false, true]);
});
test('a escuta para depois do silêncio e não confunde ruído com voz', () => {
  const corre = (f, op) => { const E = escuta(op); let n = 0; while (!E.poe(f(n * .05)) && n < 1000) n++; return { E, t: (n + 1) * .05 }; };
  const fala = corre(t => t > .6 && t < 2 ? .12 : .004); assert.ok(fala.E.ouviu); assert.ok(fala.t > 3 && fala.t < 3.6, `parou aos ${fala.t}`); assert.ok(fala.E.de > 200 && fala.E.de < 650, `começa em ${fala.E.de}`); assert.ok(fala.E.ate > 1900 && fala.E.ate < 2500, `acaba em ${fala.E.ate}`);
  const pausa = corre(t => (t > .5 && t < 1.2) || (t > 2 && t < 2.8) ? .1 : .004); assert.ok(pausa.t > 3.9, 'uma pausa curta não corta a frase'); const mudo = corre(() => .004); assert.ok(!mudo.E.ouviu && mudo.t <= 6.01); const barulho = corre(() => .03); assert.ok(!barulho.E.ouviu, 'ruído constante não é voz'); const cego = corre(() => null, { limite: 3000 }); assert.ok(cego.E.ouviu && cego.t <= 3.01, 'sem medida para no limite');
  const b = resume(fala.E.barras, fala.E.de, fala.E.ate); assert.equal(b.length, 34); assert.ok(Math.max(...b) === 1 && Math.min(...b) >= .08);
});
test('o registo conta o esforço uma vez por dia e nunca perde ao juntar aparelhos', () => {
  const p = novoPerfil({ nome: 'Teste', ano: 7 }), c = 'fr/famille'; assert.equal(regista(p, c, 0), 2); assert.equal(regista(p, c, 0), 0); assert.equal(regista(p, c, 0, 2), 3); assert.equal(regista(p, c, 0, 1), 0); assert.equal(ditas(p, c), 1); assert.equal(ditas(p, c, 2), 1); assert.equal(registaConversa(p, c), 10); assert.equal(registaConversa(p, c), 0); assert.equal(conversas(p, c), 2); assert.equal(p.xp, 15);
  const q = structuredClone(p); q.fala[c].f[3] = [1, '2027-01-05']; q.fala['ing/places'] = { f: { 1: [2, '2027-01-06'] }, c: [4, '2027-01-06'] }; const r = junta(p, q); assert.equal(ditas(r, c), 2); assert.equal(conversas(r, 'ing/places'), 4); assert.equal(ditas(junta(q, p), c, 2), 1);
});
