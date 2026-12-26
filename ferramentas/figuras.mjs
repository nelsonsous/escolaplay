// Junta estudio/partes/*.json em conteudo/figuras.js e confere: imagem existe, chaves únicas, pontos separados, textos curtos.
//   node ferramentas/figuras.mjs                    junta e confere
//   node ferramentas/figuras.mjs --ver cn mapa …    catálogo para quem escreve: imagens de um grupo (cn, ceu, fq, geo, hist, em, obja, objb, textos), esquemas de um módulo
//                                                   (numeros, algebra, terra, fisica, historia, linguas, ceu, documentos) ou qualquer figura pelo nome; mostra as chaves das partes
import fs from 'node:fs';
import path from 'node:path';
const RAIZ = path.resolve(import.meta.dirname, '..'), P = path.join(RAIZ, 'estudio/partes'), F = {}, O = {}; let erros = 0;
// acertos à mão: lado preferido de um nome quando o sítio automático não serve ('c' cima, 'b' baixo, 'e' esquerda, 'd' direita); {l: lado, p: [x, y], t: [x, y]} muda também o ponto (p)
// ou só o sítio onde se toca nos exercícios (t), para a marca não tapar o que interessa; largo: largura máxima dos nomes (% da figura)
// para o treino infinito — $grupos: [[partes], …], as que se podem perguntar juntas (numa figura com coisas de espécies diferentes); $toca e $nome: como se pergunta, quando «toca no ponto certo» não serve
const LADOS = JSON.parse(fs.readFileSync(path.join(RAIZ, 'estudio/lados.json'), 'utf8'));
const erro = (...a) => { erros++; console.log('ERRO', ...a); }, aviso = (...a) => process.argv.includes('--ver') || console.log('aviso', ...a), ha = p => fs.existsSync(path.join(RAIZ, p));
for (const f of fs.existsSync(P) ? fs.readdirSync(P).filter(f => f.endsWith('.json')).sort() : []) {
  const J = JSON.parse(fs.readFileSync(path.join(P, f), 'utf8'));
  for (const [id, v] of Object.entries(J.figuras || {})) {
    if (F[id]) erro(id, 'repetida em', f); if (!ha(`media/figuras/${id}.webp`)) { aviso(id, 'sem imagem: fica de fora'); continue; }
    for (const [c, a] of Object.entries(LADOS[id] || {})) { if (c === 'largo') { v.largo = a; continue; } if (c === '$grupos') { v.grupos = a; for (const k of a.flat()) if (!v.partes.some(p => p[0] === k)) erro(id, 'grupo com uma parte que não existe:', k); continue; } if (c === '$toca' || c === '$nome') { (v.pede ||= {})[c.slice(1)] = a; continue; } const q = v.partes.find(p => p[0] === c), o = typeof a === 'string' ? { l: a } : a; if (!q) { erro(id, 'acerto de uma parte que não existe:', c); continue; } q[4] ||= ''; if (o.l) q[5] = o.l; if (o.p) [q[2], q[3]] = o.p; if (o.t) { q[5] ||= ''; q[6] = o.t; } }
    const k = v.partes.map(p => p[0]); if (new Set(k).size < k.length) erro(id, 'chaves repetidas'); if (!v.alt) erro(id, 'sem descrição');
    for (const [c, n, x, y, d] of v.partes) { if (!/^[a-z0-9-]+$/.test(c)) erro(id, 'chave', c); if (!n || n.length > 32) erro(id, c, 'nome comprido', n); if (x < .02 || x > .98 || y < .02 || y > .98) erro(id, c, 'ponto fora', x, y); if (d && d.split(' ').length > 18) aviso(id, c, 'explicação comprida'); if (!d) aviso(id, c, 'sem explicação'); }
    v.partes.forEach((a, i) => v.partes.slice(i + 1).forEach(b => { const q = Math.hypot(a[2] - b[2], (a[3] - b[3]) * v.h / v.w); if (q < .07) aviso(id, `${a[0]} e ${b[0]} muito juntos (${Math.round(q * 100)} %)`); }));
    F[id] = v;
  }
  for (const [id, v] of Object.entries(J.objetos || {})) { if (O[id]) erro(id, 'objeto repetido'); if (!ha(`media/objetos/${id}.webp`)) { aviso(id, 'objeto sem imagem: fica de fora'); continue; } O[id] = v; }
}
if (process.argv[2] === '--ver') {
  const Q = process.argv.slice(3), quer = (...n) => !Q.length || Q.some(q => n.some(x => x === q || (q.length > 3 && x.includes(q)))), { base } = await import('../app/ui/figura-base.js'), { MODULOS } = await import('../app/ui/esquemas.js');
  const chaves = P => Object.entries(P).map(([k, p]) => p.n && p.n !== k ? `${k} «${p.n}»` : k).join(', '), js = v => JSON.stringify(v).replace(/"([a-zA-Z_]\w*)":/g, '$1:').replace(/"/g, "'");
  for (const f of fs.readdirSync(P).filter(f => f.endsWith('.json')).sort()) {
    const g = f.replace(/^fig_|\.json$/g, ''), J = JSON.parse(fs.readFileSync(path.join(P, f), 'utf8')), fi = Object.keys(J.figuras || {}).filter(id => F[id] && quer(g, id)).sort(), ob = Object.keys(J.objetos || {}).filter(id => O[id] && quer(g, id)).sort();
    if (fi.length) { console.log(`\n== Imagens 3D · ${g}   {v:'foto', id:'…'}`); for (const id of fi) console.log(`${id} — ${F[id].alt}\n    ${chaves(Object.fromEntries(F[id].partes.map(p => [p[0], { n: p[1] }]))) || 'sem partes'}`); }
    if (ob.length) console.log(`\n== Objetos 3D · ${g}   {v:'objeto', id} · {v:'objetos', lista:[[id, n]]} · {v:'vocab', ids:[…], lg} · opções 'img:<id>'\n` + ob.map(id => `${id} (${O[id].join(' / ')})`).join(' · '));
  }
  for (const m of [...Object.keys(MODULOS), 'documentos', 'outros']) {
    const src = fs.readFileSync(path.join(RAIZ, `testes/exemplos/${m}.js`), 'utf8'), ex = (await import(`../testes/exemplos/${m}.js`)).default, nomes = [...new Set(ex.map(v => v.v))].filter(n => quer(m, n)); if (!nomes.length) continue;
    const com = {}; let atual = null; for (const l of src.split('\n')) { const t = /^\s*\/\/ (.*)/.exec(l); if (t) { const n = /^([a-zA-Z0-9]+)\b/.exec(t[1]); if (n && ex.some(v => v.v === n[1])) { atual = n[1]; com[atual] = t[1]; } else if (atual) com[atual] += ' ' + t[1]; } else if (l.trim()) atual = null; }
    console.log(`\n== ${m === 'documentos' ? 'Documentos' : m === 'outros' ? 'Outros desenhos' : 'Esquemas · ' + m}`);
    for (const n of nomes) { console.log(com[n] || n); for (const v of ex.filter(v => v.v === n).slice(0, 2)) { const b = ['documentos', 'outros'].includes(m) ? null : base(v), k = b && chaves(b.partes); console.log(`    ${js(v).slice(0, 330)}${k ? `\n      partes: ${k}` : ''}`); } }
  }
  process.exit(0);
}
const linha = (k, v) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`, ord = o => Object.keys(o).sort().map(k => linha(k, o[k])).join(',\n');
for (const id of Object.keys(LADOS)) if (!F[id]) erro(id, 'acerto de uma figura que não existe');
fs.writeFileSync(path.join(RAIZ, 'conteudo/figuras.js'), `// Feito por ferramentas/figuras.mjs a partir de estudio/partes: não mexer à mão.\n// FIGURAS[id] = {w, h, alt, partes: [[chave, nome, x, y, explicação, lado, onde se toca]], grupos?, pede?} (x e y de 0 a 1); OBJETOS[id] = [português, inglês, francês].\nexport const FIGURAS = {\n${ord(F)}\n};\nexport const OBJETOS = {\n${ord(O)}\n};\n`);
console.log(`${Object.keys(F).length} figuras, ${Object.values(F).reduce((s, v) => s + v.partes.length, 0)} partes, ${Object.keys(O).length} objetos, ${erros} erros`); process.exitCode = erros ? 1 : 0;
