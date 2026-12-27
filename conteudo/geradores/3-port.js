// Treino infinito: geradores de 3-port (ver GUIA.md).
// Tudo sai de bancos revistos; cada unidade tem o seu bloco.
import { passos } from '../../app/nucleo/dado.js';

/* ---------- ajudas e bancos comuns ---------- */
const lista = x => x.split(' ');
const linhas = x => x.trim().split('\n').map(l => l.trim().split('|'));
const Maius = x => x[0].toUpperCase() + x.slice(1);
const RAPAZES = lista('Rui Dinis Tomás Gonçalo Vasco'), RAPARIGAS = lista('Yara Inês Leonor Matilde Ana');
/** Uma criança sorteada: nome, «o Rui»/«a Yara», e o género. */
const crianca = (s, f = s.sim()) => { const n = s.um(f ? RAPARIGAS : RAPAZES); return { n, f, o: (f ? 'a ' : 'o ') + n, do: (f ? 'da ' : 'do ') + n }; };
const duas = s => s.varios([...RAPAZES, ...RAPARIGAS], 2);
const quem = x => (RAPARIGAS.includes(x) ? 'a ' : 'o ') + x, dele = x => (RAPARIGAS.includes(x) ? 'da ' : 'do ') + x;
const frase = (partes, mais) => ({ v: 'analise', partes, ...mais });
const doc = (texto, titulo = 'Texto') => ({ v: 'doc', titulo, texto, fonte: 'Texto da EscolaPlay' });
const recado = (de, para, texto) => ({ v: 'mensagem', de, para, texto });
const tempos = (...m) => ({ v: 'tempos', marcos: m });
const cadeia = (...elos) => ({ v: 'cadeia', elos });
const ABC = ['A', 'B', 'C', 'D'];
/** Pergunta «que letra marca…?» sobre uma frase em blocos; i = bloco pedido. */
const letra = (s, partes, i, q, porque) => {
  const l = s.baralha([i, ...s.varios(partes.map((_, k) => k).filter(k => k !== i), Math.min(2, partes.length - 1))]);
  return { tipo: 'mc', q, visual: frase(partes, { letras: l.map(k => 'p' + (k + 1)) }), ops: ABC.slice(0, l.length), certa: l.indexOf(i), porque };
};

/* ---------- nomes e determinantes ---------- */
// singular|plural|género
const NOMES = linhas(`gato|gatos|m
gata|gatas|f
cão|cães|m
pão|pães|m
leão|leões|m
balão|balões|m
avião|aviões|m
coração|corações|m
irmão|irmãos|m
mão|mãos|f
animal|animais|m
jornal|jornais|m
anel|anéis|m
papel|papéis|m
funil|funis|m
chapéu|chapéus|m
flor|flores|f
mar|mares|m
colher|colheres|f
luz|luzes|f
nariz|narizes|m
ponte|pontes|f
dente|dentes|m
pente|pentes|m
mapa|mapas|m
sofá|sofás|m
árvore|árvores|f
porta|portas|f
janela|janelas|f
bola|bolas|f
mochila|mochilas|f
cadeira|cadeiras|f
estrela|estrelas|f
régua|réguas|f
borracha|borrachas|f
sapato|sapatos|m
barco|barcos|m
copo|copos|m
prato|pratos|m
garrafa|garrafas|f
caderno|cadernos|m
chave|chaves|f
ninho|ninhos|m
folha|folhas|f
coelho|coelhos|m
galinha|galinhas|f
rã|rãs|f
peixe|peixes|m`);
const DET = {
  'artigo definido': { m: ['o', 'os'], f: ['a', 'as'] }, 'artigo indefinido': { m: ['um', 'uns'], f: ['uma', 'umas'] },
  este: { m: ['este', 'estes'], f: ['esta', 'estas'] }, esse: { m: ['esse', 'esses'], f: ['essa', 'essas'] }, aquele: { m: ['aquele', 'aqueles'], f: ['aquela', 'aquelas'] },
  meu: { m: ['meu', 'meus'], f: ['minha', 'minhas'] }, nosso: { m: ['nosso', 'nossos'], f: ['nossa', 'nossas'] },
};
const COLETIVOS = [['peixes', 'cardume'], ['ovelhas', 'rebanho'], ['abelhas', 'enxame'], ['lobos', 'alcateia'], ['cães', 'matilha'], ['aves', 'bando'], ['ilhas', 'arquipélago'], ['pinheiros', 'pinhal'], ['barcos', 'frota'], ['alunos', 'turma']];
const CIDADES = lista('Lisboa Porto Braga Coimbra Évora Faro Viseu Beja Guarda Leiria Aveiro Setúbal');
const LUGARES = lista('escola praia piscina feira quinta biblioteca serra aldeia horta festa');
const PALPAVEIS = 'gato cão pão balão avião anel chapéu flor colher pente mapa bola mochila cadeira estrela régua borracha sapato barco copo prato garrafa caderno chave folha coelho peixe'.split(' ');
const COISAS = lista('livro chapéu lanche caderno casaco mapa boné estojo balde mochila bola garrafa toalha lápis');
const VIVOS = linhas(`gatos|m
gatas|f
meninos|m
meninas|f
alunos|m
alunas|f
patos|m
galinhas|f
coelhos|m
ovelhas|f
rãs|f
cavalos|m
cadelas|f
pombos|m`);
const ACOES = [['dormem cedo', 'dorme cedo'], ['chegaram agora', 'chegou agora'], ['comem muito', 'come muito'], ['estão no jardim', 'está no jardim'], ['fazem barulho', 'faz barulho'], ['descansam à sombra', 'descansa à sombra'], ['bebem água', 'bebe água'], ['vão para casa', 'vai para casa']];

const nomesDeterminantes = [
  { n: 1, g(s) {
    const c = s.um(CIDADES), p = crianca(s), [a, b] = s.varios(COISAS, 2), l = s.um(['escola', 'praia', 'quinta', 'serra', 'aldeia', 'piscina']), d = p.n;
    return { tipo: 'grupos', q: 'Lê o recado. Arruma os nomes: comuns ou próprios?', visual: recado(d, 'avó', `Vou a ${c} em visita.\nNa mala há ${a} e ${b}.\nDepois passo pela ${l}.`), grupos: ['Comum', 'Próprio'],
      itens: s.baralha([[a, 0], [b, 0], [l, 0], [c, 1], [d, 1]]), porque: `Pergunta: serve para muitos ou é só de um? «${c}» e «${d}» são nomes próprios, com maiúscula. Os outros são comuns.` };
  } },
  { n: 1, g(s) {
    const [x, ...r] = s.varios(COLETIVOS, 3), m = s.int(0, 3), porque = `${Maius(x[1])} é uma só palavra para muitos: ${x[0]}. Já ${r[0][1]} junta ${r[0][0]}.`;
    if (m === 0) return { ...s.mc(x[1], r.map(y => y[1])), q: `Que nome se dá a um grupo de ${x[0]}?`, visual: cadeia(`muitos: ${x[0]}`, 'um …'), porque };
    if (m === 1) return { ...s.mc(x[0], r.map(y => y[0])), q: `O que junta ${/pinhal|rebanho|cardume|enxame|bando|arquipélago/.test(x[1]) ? 'um' : 'uma'} ${x[1]}?`, visual: cadeia(x[1], 'muitos…'), porque };
    const l = s.varios(COLETIVOS, 4); return { tipo: 'pares', q: 'Liga cada nome coletivo ao que ele junta.', pares: l.map(y => [y[1], y[0]]), porque: `Um nome coletivo diz um grupo com uma só palavra: ${l[0][1]} é um grupo de ${l[0][0]}.` };
  } },
  { n: 1, g(s) {
    const [sing, pl, g] = s.um(NOMES), num = s.int(0, 1), dono = crianca(s), w = num ? pl : sing, certo = DET['artigo definido'][g][num];
    return { tipo: 'escreve', q: 'Escreve o artigo definido que falta no espaço.', certas: [Maius(certo)], visual: frase([['___', 'determinante'], [w, 'nome'], [`${num ? 'são' : 'é'} ${dono.do}.`, 'de quem']]),
      porque: `«${Maius(w)}» é ${g === 'm' ? 'masculino' : 'feminino'} e está no ${num ? 'plural' : 'singular'}. Diz em voz alta: «${certo} ${w}».` };
  } },
  { n: 2, g(s) {
    const tipo = s.um(['possessivo', 'demonstrativo', 'nome próprio', 'nome comum', 'artigo']), p = crianca(s), [w, , g] = s.um(NOMES.filter(x => PALPAVEIS.includes(x[0]))), dem = DET[s.um(['este', 'esse', 'aquele'])][g][0], pos = DET[s.um(['meu', 'nosso'])][g][0];
    const v = s.um(['viu', 'levou', 'guardou', 'pintou', 'procurou', 'desenhou']), [w2, , g2] = s.um(NOMES.filter(x => x[0] !== w && PALPAVEIS.includes(x[0]))), art = DET['artigo definido'][g2][0];
    const posse = DET[pos.startsWith('noss') ? 'nosso' : 'meu'][g2][0];
    const partes = [[p.n, 'nome próprio'], [v, 'verbo'], [art, 'artigo'], ...(tipo === 'artigo' ? [] : [[posse, 'possessivo']]), [w2, 'nome comum'], ...(tipo === 'nome comum' ? [['ontem.', 'quando']] : [['e', 'liga'], [dem, 'demonstrativo'], [w + '.', 'nome comum']])];
    const i = partes.findIndex(x => x[1] === tipo);
    const dica = { possessivo: 'O possessivo diz de quem é.', demonstrativo: 'O demonstrativo mostra onde está.', 'nome próprio': 'O nome próprio é só de um e tem maiúscula.', 'nome comum': 'O nome comum serve para muitos.', artigo: 'Os artigos são o, a, os, as, um, uma.' }[tipo];
    return letra(s, partes, i, `Que letra marca o ${tipo === 'possessivo' || tipo === 'demonstrativo' ? 'determinante ' : ''}${tipo}?`, `${dica} Aqui é «${partes[i][0].replace('.', '')}».`);
  } },
  { n: 2, g(s) {
    const [sing, pl, g] = s.um(NOMES), t = s.um(['artigo definido', 'artigo indefinido', 'este', 'esse', 'aquele', 'meu', 'nosso']), [d, dp] = DET[t][g], certa = `${dp} ${pl}`;
    return { tipo: 'escreve', q: 'Escreve no plural as duas palavras dos blocos.', visual: frase([[d, 'determinante'], [sing, 'nome']]), certas: [certa], porque: `Mudam as duas: «${d}» passa a «${dp}» e «${sing}» passa a «${pl}». Diz em voz alta: «${certa}».` };
  } },
  { n: 2, g(s) {
    const m = s.varios(NOMES.filter(x => x[2] === 'm' && !['gato'].includes(x[0])), 3), f = s.varios(NOMES.filter(x => x[2] === 'f' && x[0] !== 'gata'), 3);
    return { tipo: 'grupos', q: 'Arruma os nomes pelo género.', grupos: ['Masculino', 'Feminino'], itens: s.baralha([...m.map(x => [x[0], 0]), ...f.map(x => [x[0], 1])]), porque: `Experimenta dizer «o» ou «a» antes: o ${m[0][0]}, a ${f[0][0]}. A última letra pode enganar.` };
  } },
  { n: 2, g(s) {
    const [w, , g] = s.um(NOMES.filter(x => ['chapéu', 'mapa', 'anel', 'caderno', 'copo', 'livro', 'jornal', 'bola', 'mochila', 'garrafa', 'chave', 'régua', 'borracha', 'colher', 'flor', 'folha', 'prato', 'pente', 'balão', 'sapato'].includes(x[0]))), onde = s.int(0, 2), [a, b] = duas(s), t = ['este', 'esse', 'aquele'][onde];
    const q = [`${Maius(quem(a))} tem na mão uma coisa sua. Que palavra falta?`, `${Maius(quem(a))} fala do que está na mão ${dele(b)}. Que palavra falta?`, `${Maius(quem(a))} aponta para longe dos dois. Que palavra falta?`][onde];
    const falas = [[[b, 'De quem é isso que tens na mão?'], [a, `___ ${w} é meu.`]], [[b, `Olha o que tenho na mão.`], [a, `___ ${w} é muito bonit${g === 'm' ? 'o' : 'a'}.`]], [[b, 'O que estás a apontar, ali ao fundo?'], [a, `___ ${w} lá ao longe é bonit${g === 'm' ? 'o' : 'a'}.`]]][onde];
    return { ...s.mc(Maius(DET[t][g][0]), ['este', 'esse', 'aquele'].map(x => Maius(DET[x][g][0]))), q, visual: { v: 'dialogo', falas },
      porque: `Pergunta: está perto de quem? «Este» é junto de quem fala, «esse» junto de quem ouve e «aquele» longe dos dois.` };
  } },
  { n: 3, g(s) {
    const [, pl, g] = s.um(NOMES.filter(x => ['gato', 'gata', 'irmão', 'coelho', 'galinha', 'cão'].includes(x[0]))), [w, , g2] = s.um(NOMES.filter(x => ['bola', 'mochila', 'sapato', 'chapéu', 'chave', 'ninho', 'flor', 'balão', 'copo', 'folha', 'mapa'].includes(x[0])));
    const v = s.um(['levaram', 'viram', 'encontraram', 'esconderam', 'cheiraram', 'puxaram']), a = Maius(DET['artigo definido'][g][1]), b = DET['artigo indefinido'][g2][0];
    const banco = s.baralha([a, b, g === 'm' ? 'As' : 'Os', g2 === 'm' ? 'uma' : 'um']);
    return { tipo: 'lacunas', q: 'Completa com os determinantes certos.', frase: `___ ${pl} ${v} ___ ${w}.`, certas: [a, b], banco, porque: `«${Maius(pl)}» é ${g === 'm' ? 'masculino' : 'feminino'} plural: «${a}». «${Maius(w)}» é ${g2 === 'm' ? 'masculino' : 'feminino'} singular: «${b}».` };
  } },
  { n: 3, g(s) {
    const [n, g] = s.um(VIVOS), [pl, si] = s.um(ACOES), t = s.um(['artigo definido', 'este', 'aquele', 'meu', 'nosso']), o = g === 'm' ? 'f' : 'm', pos = ['meu', 'nosso'].includes(t), d = (x, k = 1) => Maius((pos ? art(x, k) + ' ' : '') + DET[t][x][k]);
    return { ...s.mc(`${d(g)} ${n} ${pl}.`, [`${d(o)} ${n} ${pl}.`, `${d(g)} ${n} ${si}.`, `${d(g, 0)} ${n} ${pl}.`]), q: 'Que frase está toda bem escrita?', visual: cadeia('determinante', 'nome', 'verbo'),
      porque: `Tudo tem de combinar: «${n}» é ${g === 'm' ? 'masculino' : 'feminino'} plural, por isso «${d(g)}» e «${pl.split(' ')[0]}».` };
  } },
];

/* ---------- adjetivos ---------- */
// m|f|mp|fp
const forma = r => r.endsWith('o') ? [r, r.slice(0, -1) + 'a', r + 's', r.slice(0, -1) + 'as'] : [r, r, r + 's', r + 's'];
const ADJ_BICHO = [...lista('preto branco castanho pequeno calmo curioso rápido lento meigo contente alegre bonito quieto elegante').map(forma), ['feliz', 'feliz', 'felizes', 'felizes'], ['veloz', 'veloz', 'velozes', 'velozes']];
const ADJ_COISA = [...lista('vermelho amarelo branco preto novo velho limpo sujo pequeno bonito grande verde').map(forma), ['azul', 'azul', 'azuis', 'azuis']];
const BICHOS = linhas(`gato|gatos|m
gata|gatas|f
cão|cães|m
cadela|cadelas|f
cavalo|cavalos|m
ovelha|ovelhas|f
coelho|coelhos|m
galinha|galinhas|f
pato|patos|m
rã|rãs|f
tartaruga|tartarugas|f
pombo|pombos|m`);
const OBJS = linhas(`mochila|mochilas|f
bola|bolas|f
camisola|camisolas|f
manta|mantas|f
casa|casas|f
janela|janelas|f
mesa|mesas|f
bicicleta|bicicletas|f
sapato|sapatos|m
livro|livros|m
copo|copos|m
chapéu|chapéus|m
caderno|cadernos|m
casaco|casacos|m
barco|barcos|m
balde|baldes|m`);
const idx = (g, num) => (g === 'f' ? 1 : 0) + num * 2;
const art = (g, num) => DET['artigo definido'][g][num];
/** Nome com artigo e adjetivo, de um animal ou de uma coisa. */
const par = s => { const bicho = s.sim(); return [s.um(bicho ? BICHOS : OBJS), s.um(bicho ? ADJ_BICHO : ADJ_COISA)]; };
const MUITO = linhas(`alto|altíssimo
baixo|baixíssimo
caro|caríssimo
cara|caríssima
lento|lentíssimo
lenta|lentíssima
lindo|lindíssimo
linda|lindíssima
bonito|bonitíssimo
calmo|calmíssimo
rápido|rapidíssimo
rápida|rapidíssima
pequeno|pequeníssimo
pequena|pequeníssima
novo|novíssimo
sujo|sujíssimo
limpa|limpíssima
claro|claríssimo
duro|duríssimo
leve|levíssimo
forte|fortíssimo
quente|quentíssimo
curto|curtíssimo
alta|altíssima`);
const COMPARA = lista('alto leve rápido pequeno calmo forte bonito curioso doce novo pesado comprido');

const adjetivos = [
  { n: 1, g(s) {
    const [[w, , g], a] = par(s), v = s.um(['é', 'está', 'parece', 'continua']), ad = a[idx(g, 0)];
    const visual = frase([[Maius(art(g, 0)) + ' ' + w, 'nome'], [v, 'verbo'], [ad + '.', 'adjetivo']]);
    return { tipo: 'toca', q: 'Toca no adjetivo.', visual, certa: 'p3', porque: `Pergunta: como ${v} ${art(g, 0)} ${w}? A resposta é «${ad}»: é o adjetivo.` };
  } },
  { n: 1, g(s) {
    const [[w, pl, g], x] = par(s), a = x[0].endsWith('o') ? x : forma(s.um(['preto', 'branco', 'pequeno', 'bonito'])), num = s.int(0, 1), nome = num ? pl : w, ad = a[idx(g, num)];
    const ops = a;
    return { ...s.mc(ad, ops), q: 'Que palavra falta no espaço?', visual: frase([[Maius(art(g, num)) + ' ' + nome, 'nome'], [num ? 'são' : 'é', 'verbo'], ['___.', 'adjetivo']]),
      porque: `«${Maius(nome)}» é ${g === 'm' ? 'masculino' : 'feminino'} ${num ? 'plural' : 'singular'}. O adjetivo combina: «${ad}».` };
  } },
  { n: 1, g(s) {
    const a = s.um(ADJ_BICHO.filter(x => x[0].endsWith('o'))), [m, f] = s.um([['gato', 'gata'], ['cão', 'cadela'], ['pato', 'pata'], ['coelho', 'coelha'], ['menino', 'menina'], ['pombo', 'pomba']]), mp = m === 'cão' ? 'cães' : m + 's';
    return { tipo: 'pares', q: 'Liga cada nome ao adjetivo que combina.', pares: s.baralha([[`o ${m}`, a[0]], [`a ${f}`, a[1]], [`os ${mp}`, a[2]], [`as ${f}s`, a[3]]]),
      porque: `Vê o género e o número: «${a[1]}» vai com «a ${f}» e «${a[2]}» vai com «os ${mp}».` };
  } },
  { n: 2, g(s) {
    const l = s.varios(COMPARA, 3), l2 = s.varios(COMPARA.filter(x => !l.includes(x)), 3);
    const itens = [[`mais ${l[0]} do que`, 0], [`tão ${l[1]} como`, 1], [`menos ${l[2]} do que`, 2], [`mais ${l2[0]} do que`, 0], [`tão ${l2[1]} como`, 1], [`menos ${l2[2]} do que`, 2]];
    return { tipo: 'grupos', q: 'Arruma as expressões pelo comparativo.', grupos: ['Superioridade', 'Igualdade', 'Inferioridade'], itens: s.baralha(itens), porque: 'Olha para a primeira palavra: «mais» é superioridade, «tão» é igualdade e «menos» é inferioridade.' };
  } },
  { n: 2, g(s) {
    const [a, b] = duas(s), f = RAPARIGAS.includes(a), o = x => (RAPARIGAS.includes(x) ? 'a ' : 'o ') + x, h = s.int(115, 150), dif = s.um([-18, -12, -9, -7, 0, 0, 0, 6, 8, 11, 15]), alt = f ? 'alta' : 'alto';
    const k = dif > 0 ? 0 : dif ? 2 : 1, tx = [`mais ${alt} do que`, `tão ${alt} como`, `menos ${alt} do que`][k];
    return { tipo: 'mc', q: `«${Maius(o(a))} é ${tx} ${o(b)}.» Em que **grau** está o adjetivo?`, visual: { v: 'comparativo', lista: [[a, h + dif], [b, h]], u: 'cm' }, ops: ['superioridade', 'igualdade', 'inferioridade'], certa: k,
      porque: `A palavra «${tx.split(' ')[0]}» mostra o grau: ${quem(a)} mede ${h + dif} cm e ${quem(b)} mede ${h} cm.` };
  } },
  { n: 2, g(s) {
    const [a, f] = s.um(MUITO);
    return { tipo: 'escreve', q: `Diz «muito ${a}» numa só palavra.`, visual: cadeia(a, `muito ${a}`, '?'), certas: [f], porque: `É o superlativo absoluto: tira a última vogal e junta «${f.endsWith('a') ? 'íssima' : 'íssimo'}». Fica «${f}».` };
  } },
  { n: 2, g(s) {
    const [n1, g1] = s.um([['barco', 'm'], ['cão', 'm'], ['castelo', 'm'], ['cavalo', 'm'], ['quarto', 'm'], ['gato', 'm'], ['casa', 'f'], ['mochila', 'f'], ['bicicleta', 'f'], ['tartaruga', 'f']]);
    const [n2, g2, lst] = s.um([['fita', 'f', ['vermelha', 'azul', 'branca', 'verde', 'amarela']], ['laço', 'm', ['vermelho', 'azul', 'branco', 'verde', 'amarelo']], ['sino', 'm', ['pequeno', 'novo', 'velho']]]);
    const pre = s.um(['velho', 'pequeno', 'grande', 'bonito']), p = g1 === 'f' ? forma(pre)[1] : pre, pos = s.um(g1 === 'f' ? ['castanha', 'branca', 'preta', 'amarela'] : ['castanho', 'branco', 'preto', 'amarelo']);
    const usa = [s.sim(.6), s.sim(.6), s.sim(.6)]; if (!usa.some(Boolean)) usa[0] = true; const cor = s.um(lst.filter(x => x !== pre && x.slice(0, 4) !== pos.slice(0, 4))), l = [usa[0] && p, usa[1] && pos, usa[2] && cor].filter(Boolean); // o mesmo adjetivo nunca aparece duas vezes
    const q = `${g1 === 'f' ? 'A' : 'O'} ${usa[0] ? p + ' ' : ''}${n1}${usa[1] ? ' ' + pos : ''}`, o = `${g2 === 'f' ? 'uma' : 'um'} ${n2}${usa[2] ? ' ' + cor : ''}.`;
    return { tipo: 'num', q: 'Quantos adjetivos há nesta frase?', visual: frase([[q, 'quem'], ['tem', 'verbo'], [o, 'o que tem']]), certa: l.length, porque: `Pergunta «como é?» a cada nome. ${l.length > 1 ? 'Os adjetivos são' : 'O adjetivo é'}: ${l.map(x => `«${x}»`).join(', ')}.` };
  } },
  { n: 3, g(s) {
    const [a, b] = duas(s), o = x => (RAPARIGAS.includes(x) ? 'a ' : 'o ') + x, alt = x => RAPARIGAS.includes(x) ? 'alta' : 'alto';
    const h = s.int(118, 145), d = s.int(4, 14), [A, B] = s.sim() ? [a, b] : [b, a], c = (x, t, y) => `${Maius(o(x))} é ${t === 'tão' ? 'tão' : t} ${alt(x)} ${t === 'tão' ? 'como' : 'do que'} ${o(y)}.`;
    return { ...s.mc(c(B, 'menos', A), [c(B, 'mais', A), c(A, 'tão', B), c(A, 'menos', B)], 3), q: 'Olha para as alturas. Que frase é verdadeira?', visual: { v: 'comparativo', lista: [[a, a === A ? h + d : h], [b, b === A ? h + d : h]], u: 'cm' },
      porque: `${Maius(quem(A))} é quem mede mais: ${h + d} cm. Começando por ${quem(B)}, dizemos «menos ${alt(B)} do que».` };
  } },
  { n: 3, g(s) {
    const meninas = s.sim(), l = s.varios(meninas ? RAPARIGAS : RAPAZES, 3), h = s.varios([121, 126, 129, 133, 137, 141, 146, 150], 3), mais = s.sim(), alvo = h.indexOf(mais ? Math.max(...h) : Math.min(...h)), n = l[alvo], a = meninas ? 'a' : 'o', adj = 'alt' + a;
    const grau = mais ? `${a} mais` : `${a} menos`;
    return { tipo: 'lacunas', q: 'Faz o superlativo relativo.', visual: { v: 'comparativo', lista: l.map((x, i) => [x, h[i]]), u: 'cm' }, frase: `${meninas ? 'A' : 'O'} ${n} é ___ ${adj} ___ grupo.`, certas: [grau, 'do'], banco: s.baralha([grau, 'do', 'muito', 'do que']),
      porque: `No superlativo relativo comparamos com um grupo: «${grau} ${adj} do grupo».` };
  } },
  { n: 3, g(s) {
    const [n, g] = s.um([['filme', 'm'], ['livro', 'm'], ['jogo', 'm'], ['passeio', 'm'], ['desenho', 'm'], ['bolo', 'm'], ['festa', 'f'], ['história', 'f'], ['canção', 'f'], ['aula', 'f'], ['visita', 'f']]);
    const a = s.um(['divertido', 'bonito', 'comprido', 'esperado', 'animado', 'engraçado']), [fim] = s.um([['do ano.'], ['da escola.'], ['da semana.'], ['do mês.']]);
    return { tipo: 'ordena', q: 'Constrói a frase com o superlativo relativo.', itens: [g === 'm' ? 'Este' : 'Esta', `é ${art(g, 0)} ${n}`, `mais ${g === 'm' ? a : forma(a)[1]}`, fim],
      porque: `Começa na palavra com maiúscula e acaba no ponto. «${art(g, 0)} ${n} mais… ${fim.replace('.', '')}» compara com um grupo.` };
  } },
];

/* ---------- verbos ---------- */
// infinitivo|resto da frase
const VERBOS = linhas(`cantar|uma canção
saltar|à corda
pintar|um quadro
nadar|na piscina
jogar|à bola
brincar|no parque
desenhar|uma casa
estudar|a lição
andar|de bicicleta
falar|com a avó
dançar|na festa
lavar|as mãos
contar|uma história
plantar|uma flor
arrumar|o quarto
ajudar|o avô
visitar|o museu
regar|as plantas
comer|uma maçã
beber|água
correr|no jardim
escrever|um recado
receber|uma carta
aprender|um jogo
partir|cedo
abrir|a janela
dividir|o bolo
assistir|ao teatro`);
const PESSOAS = ['eu', 'tu', 'ele', 'nós', 'eles'];
const FIM = {
  pres: { ar: ['o', 'as', 'a', 'amos', 'am'], er: ['o', 'es', 'e', 'emos', 'em'], ir: ['o', 'es', 'e', 'imos', 'em'] },
  pass: { ar: ['ei', 'aste', 'ou', 'ámos', 'aram'], er: ['i', 'este', 'eu', 'emos', 'eram'], ir: ['i', 'iste', 'iu', 'imos', 'iram'] },
};
const conj = (inf, t, p) => {
  if (t === 'fut') return inf + ['ei', 'ás', 'á', 'emos', 'ão'][p];
  let r = inf.slice(0, -2); const c = inf.slice(-2);
  if (t === 'pass' && p === 0 && c === 'ar') r = r.replace(/c$/, 'qu').replace(/g$/, 'gu').replace(/ç$/, 'c');
  return r + FIM[t][c][p];
};
const TEMPO = { pass: ['Ontem', 'passado'], pres: ['Hoje', 'presente'], fut: ['Amanhã', 'futuro'] };
const IRR = {
  ser: { pres: lista('sou és é somos são'), pass: lista('fui foste foi fomos foram'), fut: lista('serei serás será seremos serão') },
  estar: { pres: lista('estou estás está estamos estão'), pass: lista('estive estiveste esteve estivemos estiveram'), fut: lista('estarei estarás estará estaremos estarão') },
  ter: { pres: lista('tenho tens tem temos têm'), pass: lista('tive tiveste teve tivemos tiveram'), fut: lista('terei terás terá teremos terão') },
  ir: { pres: lista('vou vais vai vamos vão'), pass: lista('fui foste foi fomos foram'), fut: lista('irei irás irá iremos irão') },
};
const PLURAIS = ['os meninos', 'as meninas', 'os primos', 'as primas', 'os alunos', 'os avós', 'os amigos', 'as vizinhas'];

const verbos = [
  { n: 1, g(s) {
    const [inf] = s.um(VERBOS), t = s.um(['pres', 'pass']), p = s.int(1, 4), f = conj(inf, t, p);
    return { ...s.mc(inf, [conj(inf, 'pres', 0), conj(inf, 'pass', 2), conj(inf, 'fut', 2)], 3), q: `Qual é o infinitivo de «${f}»?`, visual: cadeia(f, 'eu vou…', '?'), porque: `Diz «eu vou ${inf}». O infinitivo é o nome do verbo e acaba em «${inf.slice(-2)}».` };
  } },
  { n: 1, g(s) {
    const g = ['ar', 'er', 'ir'].map(c => s.varios(VERBOS.filter(v => v[0].endsWith(c)), 2).map(v => v[0]));
    return { tipo: 'grupos', q: 'Arruma os verbos pela conjugação.', grupos: ['1.ª (-ar)', '2.ª (-er)', '3.ª (-ir)'], itens: s.baralha(g.flatMap((l, i) => l.map(v => [v, i]))), porque: `Olha para o fim: «${g[0][0]}» acaba em «ar», «${g[1][0]}» em «er» e «${g[2][0]}» em «ir».` };
  } },
  { n: 1, g(s) {
    const [inf, c] = s.um(VERBOS), t = s.um(['pres', 'fut']), p = [0, 1, 3, 4];
    return { tipo: 'pares', q: `Liga quem faz a ação à forma de «${inf}» (${TEMPO[t][1]}).`, visual: cadeia(TEMPO[t][0].toLowerCase(), inf, c), pares: s.baralha(p.map(i => [Maius(PESSOAS[i]), conj(inf, t, i)])),
      porque: `Cada pessoa pede a sua forma: eu ${conj(inf, t, 0)}, tu ${conj(inf, t, 1)}, nós ${conj(inf, t, 3)}, eles ${conj(inf, t, 4)}.` };
  } },
  { n: 2, g(s) {
    const [inf, c] = s.um(VERBOS), t = s.um(['pres', 'pass', 'fut']), p = s.int(0, 4), quem = p === 2 ? crianca(s).o : p === 4 ? s.um(PLURAIS) : PESSOAS[p], f = conj(inf, t, p);
    return { tipo: 'escreve', q: `Completa com o verbo «${inf}». Escreve só o verbo.`, visual: frase([[TEMPO[t][0], 'quando'], [quem, 'quem'], ['___', 'verbo'], [c + '.', 'o quê']]), certas: [f],
      porque: `«${TEMPO[t][0]}» pede o ${TEMPO[t][1]}. Pergunta quem faz: «${quem}». A forma é «${f}».` };
  } },
  { n: 2, g(s) {
    const [inf, c] = s.um(VERBOS), p = s.um([0, 1]), l = ['pass', 'pres', 'fut'].map(t => conj(inf, t, p)), outro = p ? 0 : 1;
    return { tipo: 'lacunas', q: `Completa com o verbo «${inf}».`, visual: tempos(['passado', 'ontem'], ['presente', 'hoje'], ['futuro', 'amanhã']), frase: `Ontem ${PESSOAS[p]} ___. Hoje ${PESSOAS[p]} ___. Amanhã ${PESSOAS[p]} ___.`, certas: l,
      banco: s.baralha([...l, conj(inf, 'pass', outro), conj(inf, 'fut', outro)]), porque: `Com «${PESSOAS[p]}»: ontem «${l[0]}», hoje «${l[1]}» e amanhã «${l[2]}».` };
  } },
  { n: 2, g(s) {
    const v = s.varios(VERBOS.filter(x => !/er$/.test(x[0]) || true), 2).map(x => x[0]), T = ['pass', 'pres', 'fut'];
    const itens = v.flatMap(inf => T.map((t, i) => [conj(inf, t, 4), i]));
    return { tipo: 'grupos', q: 'Arruma as formas pelo tempo.', grupos: ['Passado', 'Presente', 'Futuro'], itens: s.baralha(itens), porque: `«${itens[0][0]}» já passou. «${itens[2][0]}» acaba em «ão» e é futuro. «${itens[1][0]}» é do presente.` };
  } },
  { n: 2, g(s) {
    const v = s.um(Object.keys(IRR)), t = s.um(['pres', 'pass', 'fut']), p = s.int(0, 4), quem = p === 2 ? crianca(s).o : p === 4 ? s.um(PLURAIS) : PESSOAS[p], base = s.um(['pres', 'pass', 'fut'].filter(x => x !== t)), f = IRR[v][t][p];
    const marco = x => [TEMPO[x][1], `${TEMPO[x][0].toLowerCase()}: ${quem} ${x === t ? '___' : IRR[v][x][p]}`], ord = ['pass', 'pres', 'fut'].filter(x => x === t || x === base);
    return { tipo: 'escreve', q: `Completa com o verbo «${v}». Escreve só o verbo.`, visual: tempos(...ord.map(marco)), certas: [f], porque: `«${TEMPO[t][0]}» pede o ${TEMPO[t][1]}. Com «${quem}», o verbo «${v}» fica «${f}».` };
  } },
  { n: 3, g(s) {
    const [inf, c] = s.um(VERBOS), quem = s.sim() ? 'eles' : s.um(PLURAIS), f = s.sim(), t = f ? 'fut' : 'pass', o = f ? 'pass' : 'fut', fr = (a, b) => `${TEMPO[a][0]} ${quem} ${conj(inf, b, 4)} ${c}.`;
    return { ...s.mc(fr(t, t), [fr(t, o), fr(o, t), fr(t, 'pres').replace(conj(inf, 'pres', 4), conj(inf, t, 2))], 3), q: 'Que frase está certa?', visual: tempos(['passado', 'ontem'], ['futuro', 'amanhã']),
      porque: `«${TEMPO[t][0]}» pede o ${TEMPO[t][1]}. Com várias pessoas, a forma é «${conj(inf, t, 4)}».` };
  } },
  { n: 3, g(s) {
    const [inf] = s.um(VERBOS), quem = s.um(PLURAIS), fut = s.sim(), de = fut ? 'pass' : 'fut', para = fut ? 'fut' : 'pass', a = conj(inf, de, 4), f = conj(inf, para, 4);
    const m = fut ? [['passado', `${quem} ${a}`], ['futuro', `${quem} ___`]] : [['passado', `${quem} ___`], ['futuro', `${quem} ${a}`]];
    return { tipo: 'escreve', q: `Passa o verbo para o ${TEMPO[para][1]}. Escreve só o verbo.`, visual: tempos(...m), certas: [f],
      porque: `São várias pessoas. ${fut ? 'O futuro acaba em «ão»' : 'O passado acaba em «am»'}: ${f}. Já «${a}» é do ${TEMPO[de][1]}.` };
  } },
];

/* ---------- ortografia ---------- */
// palavra em sílabas|letras em causa|erros possíveis|regra
const R = {
  m: 'Antes de «p» e de «b» escreve-se sempre «m».', ch: 'Este som escreve-se aqui com «ch».', x: 'Este som escreve-se aqui com «x».', lh: 'Ouve bem: é «lh», como em «folha».', nh: 'Ouve bem: é «nh», como em «ninho».',
  ss: 'Entre duas vogais, o som forte de «s» escreve-se «ss».', cc: 'Escreve-se com «ç», que só aparece antes de a, o, u.', rr: 'Entre vogais, o «r» forte escreve-se «rr».', r: 'Entre vogais, um «r» sozinho é fraco.',
  s: 'Entre duas vogais, o «s» soa como «z».', z: 'Aqui o som «z» escreve-se com «z».', g: 'Aqui o som escreve-se com «g».', j: 'Aqui o som escreve-se com «j».',
};
const ORTO = linhas(`cam-po|m|n|m
bom-ba|m|n|m
lâm-pa-da|m|n|m
tam-bor|m|n|m
tem-po|m|n|m
pom-bo|m|n|m
bom-bei-ro|m|n|m
com-boi-o|m|n|m
lim-par|m|n|m
sem-pre|m|n|m
ram-pa|m|n|m
em-pa-da|m|n|m
um-bi-go|m|n|m
som-bra|m|n|m
om-bro|m|n|m
am-bu-lân-cia|m|n|m
em-bru-lho|m|n|m
cam-pai-nha|m|n|m
cha-ve|ch|x|ch
chu-va|ch|x|ch
cha-péu|ch|x|ch
cho-co-la-te|ch|x|ch
mo-chi-la|ch|x|ch
bi-cho|ch|x|ch
chei-ro|ch|x|ch
chi-ne-lo|ch|x|ch
pei-xe|x|ch|x
cai-xa|x|ch|x
bru-xa|x|ch|x
li-xo|x|ch|x
ro-xo|x|ch|x
fai-xa|x|ch|x
amei-xa|x|ch|x
xa-ro-pe|x|ch|x
xa-drez|x|ch|x
fo-lha|lh|nh|lh
co-e-lho|lh|li,nh|lh
a-be-lha|lh|li,nh|lh
o-ve-lha|lh|li,nh|lh
a-gu-lha|lh|li,nh|lh
pa-lha|lh|-|lh
jo-e-lho|lh|li,nh|lh
to-a-lha|lh|li,nh|lh
o-re-lha|lh|li,nh|lh
ni-nho|nh|lh,ni|nh
ga-li-nha|nh|lh,ni|nh
ba-nho|nh|ni|nh
ra-i-nha|nh|lh,ni|nh
so-nho|nh|ni|nh
cas-ta-nha|nh|lh,ni|nh
mon-ta-nha|nh|lh,ni|nh
a-ra-nha|nh|lh,ni|nh
co-zi-nha|nh|lh,ni|nh
pás-sa-ro|ss|s,ç|ss
os-so|ss|s|ss
pas-sei-o|ss|s,ç|ss
tos-se|ss|ç|ss
clas-se|ss|s,ç|ss
as-sa-do|ss|ç|ss
ca-be-ça|ç|ss,s|cc
la-ço|ç|s|cc
pra-ça|ç|ss|cc
ta-ça|ç|ss|cc
ma-çã|ç|ss,s|cc
a-çú-car|ç|ss|cc
ca-ro-ço|ç|ss|cc
car-ro|rr|-|rr
ter-ra|rr|r|rr
ser-ra|rr|r|rr
bur-ro|rr|r|rr
gar-ra-fa|rr|r|rr
fer-ro|rr|-|rr
fa-rol|r|rr|r
pe-ra|r|-|r
co-ro-a|r|-|r
ga-ro-to|r|-|r
me-sa|s|z|s
ro-sa|s|z|s
ca-sa-co|s|z|s
blu-sa|s|z|s
va-so|s|-|s
ca-sa|s|z|s
ze-bra|z|s|z
a-zul|z|s|z
de-ze-na|z|s|z
a-mi-za-de|z|s|z
ge-la-do|g|j|g
gi-ra-fa|g|j|g
gen-te|g|j|g
re-ló-gio|g|j|g
pá-gi-na|g|j|g
ja-ne-la|j|g|j
ho-je|j|g|j
jar-dim|j|g|j
la-ran-ja|j|g|j
ce-re-ja|j|g|j`);
const inteira = w => w.replace(/-/g, '');
const tira = (w, g) => inteira(w).replace(g, '___');
const erra = (w, g, x) => inteira(w).replace(g, x);
const EZA = linhas(`belo|beleza
triste|tristeza
rico|riqueza
pobre|pobreza
limpo|limpeza
firme|firmeza
claro|clareza
fraco|fraqueza
grande|grandeza
certo|certeza
esperto|esperteza
delicado|delicadeza
gentil|gentileza
puro|pureza
duro|dureza
leve|leveza
magro|magreza
esquisito|esquisiteza
mole|moleza
natural|naturalidade`).filter(x => x[1].endsWith('eza') && x[0] !== 'esquisito');
const DIM = linhas(`casa|casinha
mesa|mesinha
rosa|rosinha
vaso|vasinho
blusa|blusinha
princesa|princesinha
asa|asinha
camisola|camisolinha
folha|folhinha
coelho|coelhinho
peixe|peixinho
toalha|toalhinha
caixa|caixinha
chave|chavinha
bicho|bichinho
carro|carrinho
pássaro|passarinho
janela|janelinha`);

const ortografia = [
  { n: 1, g(s) {
    const [w, g, x, r] = s.um(ORTO.filter(o => o[2] !== '-')), l = w.split('-'), i = l.findIndex(p => p.includes(g[0])), bl = l.map((p, k) => k === i && p.includes(g) ? p.replace(g, '_') : p);
    const vis = bl.join('').includes('_') ? { v: 'silabas', p: bl } : { v: 'silabas', p: l.map(p => p.replace(g[0], '_')) }, certo = inteira(w), maus = x.split(',').map(y => erra(w, g, y));
    return { ...s.mc(certo, maus, 3), q: 'Falta uma parte na palavra. Qual está bem escrita?', visual: vis, porque: `${R[r]} Diz as sílabas: ${w}.` };
  } },
  { n: 1, g(s) {
    const [w, , , r] = s.um(ORTO), l = w.split('-');
    return { tipo: 'escreve', q: 'Ouve e escreve a palavra. Cada bloco é uma sílaba.', visual: { v: 'silabas', p: l.map((x, i) => i ? '?' : x[0] + '…') }, ouvir: inteira(w), certas: [inteira(w)], porque: `${R[r]} Sílaba a sílaba: ${w}.` };
  } },
  { n: 1, g(s) {
    const [a, b] = s.varios(ORTO.filter(x => ['ch', 'x', 'lh', 'nh'].includes(x[1])), 2), banco = s.baralha([a[1], b[1], ...s.varios(['ch', 'x', 'lh', 'nh'].filter(y => y !== a[1] && y !== b[1]), 2)]);
    return { tipo: 'lacunas', q: 'Completa as palavras.', frase: `${Maius(tira(a[0], a[1]))} e ${tira(b[0], b[1])}.`, certas: [a[1], b[1]], banco,
      porque: `Escreve-se «${inteira(a[0])}» e «${inteira(b[0])}». ${R[a[3]]}` };
  } },
  { n: 2, g(s) {
    const g = s.varios(ORTO.filter(x => x[1] === 'g'), 3), j = s.varios(ORTO.filter(x => x[1] === 'j'), 3), r = s.sim();
    if (r) { const f = s.varios([...ORTO.filter(x => x[1] === 'rr').map(x => inteira(x[0])), 'rato', 'rosa', 'rua', 'rei', 'roda'], 3), w = s.varios([...ORTO.filter(x => x[1] === 'r').map(x => inteira(x[0])), 'caro', 'barata', 'coruja', 'arara', 'pirata'], 3);
      return { tipo: 'grupos', q: 'Arruma: «r» forte ou «r» fraco?', grupos: ['Forte', 'Fraco'], itens: s.baralha([...f.map(x => [x, 0]), ...w.map(x => [x, 1])]), porque: 'Diz cada palavra em voz alta. O «r» é forte no início e quando é duplo. Sozinho entre vogais é fraco.' }; }
    return { tipo: 'grupos', q: 'Como se escreve o som que falta?', grupos: ['com g', 'com j'], itens: s.baralha([...g.map(x => [tira(x[0], 'g').replace('___', '_'), 0]), ...j.map(x => [tira(x[0], 'j').replace('___', '_'), 1])]),
      porque: `Aprende cada palavra: ${inteira(g[0][0])} leva «g» e ${inteira(j[0][0])} leva «j».` };
  } },
  { n: 2, g(s) {
    const [inf] = s.um(VERBOS), fut = s.sim(), quem = s.um(PLURAIS), t = fut ? 'fut' : 'pass', f = conj(inf, t, 4), r = f.slice(0, -2);
    return { ...s.mc(f, [r + (fut ? 'am' : 'ão'), r + (fut ? 'aum' : 'aõ'), conj(inf, fut ? 'pass' : 'fut', 4)], 3), q: 'Que palavra falta?', visual: tempos([TEMPO[t][1], `${TEMPO[t][0].toLowerCase()}: ${quem} ___`]),
      porque: fut ? `«Amanhã» é futuro e a força está no fim: acaba em «ão», ${f}.` : `«Ontem» é passado e a força está antes: acaba em «am», ${f}.` };
  } },
  { n: 2, g(s) {
    const [a, n] = s.um(EZA);
    return { tipo: 'escreve', q: `De «${a}» faz-se um nome acabado em «eza». Escreve-o.`, visual: cadeia(a, '?'), certas: [n], porque: `Nomes como beleza e tristeza acabam em «eza», com «z»: de «${a}» vem «${n}».` };
  } },
  { n: 2, g(s) {
    const [w, d] = s.um(DIM);
    return { tipo: 'escreve', q: `Escreve o diminutivo de «${w}» que acaba em «${d.slice(-4)}».`, visual: cadeia(w, 'mais pequeno', '?'), certas: [d], porque: `Pede ajuda à família: «${w}» ajuda a escrever «${d}».` };
  } },
  { n: 3, g(s) {
    const l = s.varios(ORTO.filter(o => o[2] !== '-'), 5), maus = s.varios([0, 1, 2, 3, 4], 2).sort(), p = l.map((x, i) => maus.includes(i) ? erra(x[0], x[1], x[2].split(',')[0]) : inteira(x[0])), c = crianca(s);
    return { tipo: 'multi', q: 'A lista tem duas palavras mal escritas. Quais são?', visual: recado(c.n, 'avô', `A minha lista de palavras:\n${p.join(', ')}.`), ops: p, certas: maus,
      porque: `Escreve-se ${maus.map(i => `«${inteira(l[i][0])}»`).join(' e ')}. ${R[l[maus[0]][3]]}` };
  } },
  { n: 3, g(s) {
    const [inf, c] = s.um(VERBOS), [inf2, c2] = s.um(VERBOS.filter(x => x[0] !== inf)), a = conj(inf, 'pass', 4), b = conj(inf2, 'fut', 4), ma = conj(inf, 'fut', 4), mb = b.slice(0, -2) + 'am';
    return { tipo: 'lacunas', q: 'Completa: presta atenção ao tempo.', visual: tempos(['passado', `ontem: ${inf}`], ['futuro', `amanhã: ${inf2}`]), frase: `Ontem eles ___ ${c}. Amanhã eles ___ ${c2}.`, certas: [a, b], banco: s.baralha([a, b, ma, mb]),
      porque: `O passado acaba em «am»: ${a}. O futuro acaba em «ão»: ${b}.` };
  } },
];

/* ---------- família de palavras ---------- */
// radical|sufixos a mostrar|outras da família|parecidas que não são
const FAM = linhas(`flor|eira,ido|florista,floreira,florido,florzinha|flauta,folha,floresta
mar|é,inheiro|marinheiro,maré,marítimo,marinha|martelo,março,marmelada
pedr|a,eiro|pedreiro,pedrada,pedregulho,pedrinha|pedido,pedal,pera
cart|a,eiro|carta,carteiro,cartão,cartinha|carro,carvão,caracol
sapat|o,aria|sapateiro,sapataria,sapatinho,sapatada|sapo,sábado,sabonete
livr|o,aria|livraria,livrinho,livreiro,livro|livre,lírio,lição
peix|e,aria|peixaria,peixeiro,peixinho,peixe|peito,pente,feixe
leit|e,aria|leitaria,leiteiro,leite|leitura,leão,lenço
terr|a,eno|terreno,terraço,enterrar,terrestre|terror,termómetro,torre
port|a,eiro|porteiro,portão,portaria,portinha|porco,ponte,pote
chuv|a,eiro|chuveiro,chuvada,chuvoso,chuvisco|chave,chupeta,chuteira
frut|a,eira|fruteira,frutaria,frutinha,frutado|frio,fralda,friso
dent|e,ista|dentista,dentada,dentadura,dentinho|dentro,dezena,denso
jardin|eiro,agem|jardineiro,jardinagem,jardinar,jardinzinho|jarro,janela,javali
sal|eiro,gar|saleiro,salgado,salgar,salina|salto,sala,saia
barc|o,inho|barquinho,barqueiro,barcaça,barco|barba,barro,barriga
folh|a,agem|folhagem,folhinha,folhear,folhudo|folga,fole,fogo
cas|a,eiro|casinha,casarão,caseiro,casebre|casaco,cascata,cavalo`);
// palavra|prefixo
const PREF = linhas(`fazer|des
arrumar|des
ligar|des
tapar|des
montar|des
colar|des
calçar|des
dobrar|des
embrulhar|des
aparecer|des
abotoar|des
apertar|des
ler|re
escrever|re
ver|re
começar|re
contar|re
pintar|re
abrir|re
encher|re
organizar|re
feliz|in
justo|in
capaz|in
completo|in
correto|in
certo|in
útil|in
visível|in
possível|im
paciente|im
perfeito|im
puro|im`);
const SENTIDO = { des: 'o contrário', re: 'outra vez', in: 'não', im: 'não (antes de «p» e de «b» é «im»)' };
const ANT = linhas(`alto|baixo
cheio|vazio
abrir|fechar
quente|frio
grande|pequeno
novo|velho
limpo|sujo
claro|escuro
perto|longe
cedo|tarde
rápido|lento
forte|fraco
leve|pesado
bonito|feio
alegre|triste
começar|acabar
subir|descer
entrar|sair
rir|chorar
dar|receber`);
const SIN = linhas(`bonito|belo
alegre|contente
rápido|veloz
começar|iniciar
acabar|terminar
enorme|gigante
calmo|tranquilo
difícil|complicado
medo|receio
olhar|observar
falar|conversar
pequeno|minúsculo
zangado|irritado
oferecer|dar
responder|retorquir
esperto|inteligente
engraçado|divertido
morada|endereço`).filter(x => x[1] !== 'retorquir');
const COMPOSTAS = lista('guarda-chuva couve-flor abre-latas porta-chaves porta-lápis saca-rolhas guarda-roupa porta-moedas beija-flor guarda-sol quebra-nozes porta-bagagens arco-íris estrela-do-mar passatempo girassol');
const DERIVADAS = lista('sapateiro jardineiro padaria florista livraria chuveiro pedreiro dentista leiteiro carteiro peixaria gatinho casarão saleiro porteiro brincadeira felizmente infeliz');

const familia = [
  { n: 1, g(s) {
    const [r, suf, fam, nao] = s.um(FAM), mostra = suf.split(','), m = fam.split(',').filter(w => !mostra.some(x => r + x === w)), certa = s.um(m);
    return { ...s.mc(certa, nao.split(','), 3), q: 'Que outra palavra cabe nesta família?', visual: { v: 'palavraFamilia', r, suf: mostra }, porque: `«${Maius(certa)}» tem a ver com as outras palavras da família. As outras só começam de modo parecido.` };
  } },
  { n: 3, g(s) {
    const [r, suf, fam, nao] = s.um(FAM), l = s.varios(fam.split(','), 3), x = s.um(nao.split(','));
    return { ...s.mc(x, l), q: 'Que palavra NÃO cabe nesta família?', visual: { v: 'palavraFamilia', r, suf: suf.split(',') }, porque: `«${Maius(x)}» é parecida, mas fala de outra coisa. ${Maius(l[0])} e ${l[1]} são da família.` };
  } },
  { n: 1, g(s) {
    const l = s.varios(ANT, 4);
    return { tipo: 'pares', q: 'Liga cada palavra ao seu antónimo.', pares: l, porque: `O antónimo é o contrário: o contrário de «${l[0][0]}» é «${l[0][1]}».` };
  } },
  { n: 1, g(s) {
    const [w, p] = s.um(PREF), f = p + w;
    return { tipo: 'escreve', q: 'Junta o prefixo à palavra. Escreve o resultado.', visual: { v: 'palavraFamilia', r: w, pref: [p] }, certas: [f], porque: `O prefixo vai antes da palavra: ${p} + ${w}. «${p}» quer dizer ${SENTIDO[p]}.` };
  } },
  { n: 1, g(s) {
    const [r, pre, sf] = s.um([['just', 'in', 'o'], ['feliz', 'in', 'mente'], ['leal', 'des', 'dade'], ['barc', 'em', 'ar'], ['calç', 'des', 'ar'], ['arrum', 'des', 'ação'], ['cont', 're', 'agem'], ['calm', 'a', 'ante'], ['terr', 'en', 'ar'], ['organiz', 'des', 'ado'], ['cheg', 'a', 'ada'], ['poss', 'im', 'ível']]), qual = s.int(0, 2);
    const k = ['pref1', 'radical', 'suf1'][qual];
    return { tipo: 'toca', q: `Toca no ${['prefixo', 'radical', 'sufixo'][qual]}.`, visual: { v: 'palavraFamilia', r, pref: [pre], suf: [sf], nomes: false }, certa: k,
      porque: ['O prefixo vem antes do radical: aqui é «' + pre + '».', `O radical é a parte comum da família: aqui é «${r}».`, `O sufixo vem depois do radical: aqui é «${sf}».`][qual] };
  } },
  { n: 2, g(s) {
    const [w] = s.um(SIN), par_ = SIN.find(x => x[0] === w)[1], outros = s.varios(ANT.filter(x => !x.includes(w) && !x.includes(par_)), 2).map(x => x[0]), an = ANT.find(x => x[0] === w)?.[1];
    return { ...s.mc(par_, an ? [an, ...outros] : outros, 3), q: `Que palavra é um sinónimo de «${w}»?`, visual: cadeia(w, 'quase o mesmo', '?'), porque: `Troca uma pela outra na frase e o sentido fica quase igual: «${w}» e «${par_}».` };
  } },
  { n: 2, g(s) {
    const pre = s.varios(PREF, 3), suf = s.varios(DERIVADAS.filter(x => !/^in/.test(x)), 3);
    return { tipo: 'grupos', q: 'Cada palavra ganhou um pedaço: **antes** ou **depois**?', grupos: ['Antes (prefixo)', 'Depois (sufixo)'], itens: s.baralha([...pre.map(([w, p]) => [p + w, 0]), ...suf.map(w => [w, 1])]),
      porque: `Procura a palavra simples lá dentro. Em «${pre[0][1] + pre[0][0]}» está «${pre[0][0]}», com «${pre[0][1]}» antes.` };
  } },
  { n: 2, g(s) {
    const c = s.um(COMPOSTAS), d = s.varios(DERIVADAS.filter(x => x !== 'infeliz'), 2), m = s.int(0, 1), p = crianca(s);
    if (m) return { ...s.mc(c, d, 3), q: 'Lê o recado. Que palavra é composta?', visual: recado(p.n, 'mãe', `Hoje vi as palavras ${s.baralha([c, ...d]).join(', ')}.`), porque: `«${c}» junta duas palavras numa só. ${Maius(d[0])} vem de uma só palavra, com um sufixo.` };
    return { ...s.mc(c, d, 3), q: 'Qual é uma palavra composta?', visual: cadeia('palavra', '+', 'palavra'), porque: `«${c}» junta duas palavras. «${d[0]}» tem só uma palavra e um sufixo.` };
  } },
  { n: 3, g(s) {
    const [w, p] = s.um(PREF.filter(x => ['in', 'im'].includes(x[1]))), f = p + w;
    return { tipo: 'escreve', q: `Escreve o contrário de «${w}», só com um prefixo.`, visual: cadeia(w, 'o contrário', '?'), certas: [f], porque: `Antes de «p» e de «b» usa-se «im». Nos outros casos destes usa-se «in»: ${f}.` };
  } },
  { n: 3, g(s) {
    const s2 = s.varios(SIN, 2), a = s.varios(ANT.filter(x => !s2.flat().includes(x[0]) && !s2.flat().includes(x[1])), 2), ops = s.baralha([...s2, ...a]).map(x => x.join(' e '));
    return { tipo: 'multi', q: 'Quais são os dois pares de sinónimos?', visual: { v: 'tabela', cab: ['', 'Querem dizer'], linhas: [['sinónimos', 'quase o mesmo'], ['antónimos', 'o contrário']] }, ops, certas: ops.flatMap((o, i) => s2.some(x => x.join(' e ') === o) ? [i] : []),
      porque: `Sinónimos querem dizer quase o mesmo. «${a[0].join(' e ')}» são contrários.` };
  } },
];

/* ---------- pontuação e diálogo ---------- */
const PERG = `Quantos anos tens|Vens brincar comigo|Onde está o meu sapato|Que horas são|Queres um gelado|Já fizeste os trabalhos|Posso ir contigo|Quem comeu as uvas|Onde moras|Gostas de ler|Porque estás triste|Há pão em casa|Vais à festa|Quando chega o pai|Como te chamas|Viste o meu gato|Trouxeste a bola|Está a chover|Sabes nadar|Para onde vamos`.split('|');
const EXCL = `Que bolo tão grande|Que frio que está|Que susto|Que bom ver-te|Cuidado com o degrau|Que linda flor|Que dia fantástico|Ganhámos o jogo, viva|Socorro|Que cheirinho tão bom|Que golo incrível|Que chuva tão forte|Parabéns a todos|Que ideia genial|Que cão enorme`.split('|');
const INFO = `Tenho oito anos|O meu cão chama-se Faísca|Hoje almocei sopa|A escola fica perto|O avô plantou uma árvore|Gosto de maçãs|A biblioteca abre às dez|O meu livro é azul|Amanhã vou à piscina|A minha tia mora em Braga|Chegou o carteiro|O gato dorme no sofá|Levo o casaco na mochila|O recreio já acabou|Comprei um caderno novo`.split('|');
const NARR = ['O sol já se tinha posto.', 'A Inês sentou-se no banco.', 'O Rui abriu a porta.', 'O pai olhou para o relógio.', 'A Yara guardou o livro.', 'O vento soprava com força.', 'O cão correu até ao portão.', 'A mãe sorriu.', 'O Dinis pensou um momento.', 'As luzes apagaram-se.', 'A Leonor pegou na mochila.', 'A chuva começou a cair.', 'O Tomás levantou a mão.', 'A professora fechou a janela.'];
const FALAS = ['— Tenho fome!', '— Posso ir contigo?', '— Boa noite.', '— Já cheguei!', '— Onde está o mapa?', '— Vamos brincar?', '— Que calor!', '— Eu sei a resposta.', '— Esperem por mim!', '— Queres um lanche?', '— Olha um arco-íris!', '— Hoje é o meu dia.', '— Não encontro a chave.', '— Até amanhã.'];
// cada lista com os começos e os verbos que lhe ficam bem
const LISTAS = [
  ['pão queijo leite fruta mel ovos arroz', ['Na loja comprei', 'Na lista escrevi'], ['Comprei', 'Quero', 'Trouxe']],
  ['peras uvas figos kiwis maçãs bananas morangos', ['Na feira comprei', 'Na taça há'], ['Comprei', 'Quero', 'Trouxe']],
  ['palhaços malabaristas trapezistas mágicos músicos bailarinos', ['No circo vi', 'No espetáculo entram'], ['Vi', 'Aplaudi', 'Desenhei']],
  ['lápis borrachas réguas cadernos colas canetas tintas', ['Na mochila levo', 'No armário há'], ['Levo', 'Guardo', 'Trouxe']],
  ['cenouras couves alfaces tomates cebolas batatas', ['Na horta apanhei', 'Na sopa há'], ['Apanhei', 'Comprei', 'Lavei']],
  ['gatos cães coelhos patos galinhas ovelhas', ['Na quinta vi', 'Na quinta há'], ['Vi', 'Desenhei', 'Encontrei']],
].map(([l, ini, verbos]) => Object.assign(lista(l), { ini, verbos }));
const APRES = ['A mãe perguntou', 'O pai disse', 'A avó chamou', 'O avô avisou', 'A Yara pediu', 'O Rui gritou', 'A Inês respondeu', 'O Dinis explicou', 'A Leonor contou', 'O Tomás anunciou'];
const DIALOGOS = linhas(`O pai abriu a janela e disse:|Vem ver a neve!|Vou já calçar as botas.
A mãe entrou na cozinha e perguntou:|Queres ajudar no bolo?|Quero, vou lavar as mãos.
A avó chegou ao jardim e avisou:|O lanche está na mesa!|Só mais um minuto, avó.
O avô olhou para o céu e disse:|Vai chover muito.|Então levo o guarda-chuva.
A Yara encontrou um ninho e sussurrou:|Há três ovos aqui!|Não lhes mexas, por favor.
O Rui pegou na bola e perguntou:|Vamos ao parque?|Sim, espera por mim.
A Inês abriu o livro e anunciou:|Vou ler uma história.|Posso ouvir também?
O Dinis viu o cão e exclamou:|Que patas tão sujas!|Vamos dar-lhe banho.
A Leonor mostrou o desenho e perguntou:|Gostas do meu barco?|Gosto muito das velas.
O Tomás olhou para o relógio e disse:|São horas de dormir.|Só mais uma página.
A tia abriu o mapa e perguntou:|Onde fica o castelo?|Fica no alto do monte.
O professor entrou na sala e anunciou:|Hoje vamos ao museu!|Que bela surpresa!`);
const com = (x, sin) => `— ${x}${sin}`;

const pontuacao = [
  { n: 1, g(s) {
    const k = s.int(0, 2), t = s.um([INFO, PERG, EXCL][k]), sin = '.?!'[k], [a, b] = duas(s);
    const porque = ['Conta uma coisa, sem perguntar nem gritar: leva ponto final. A voz desce.', 'É uma pergunta e espera resposta. Lê como quem quer saber: ponto de interrogação.', 'Mostra espanto ou emoção. Lê com força: ponto de exclamação.'][k];
    return { tipo: 'mc', q: `Que sinal falta na fala ${dele(a)}?`, visual: { v: 'dialogo', falas: [[a, `${t}__`], [b, '…']] }, ops: ['.', '?', '!'], certa: k, porque };
  } },
  { n: 1, g(s) {
    const L = s.um(LISTAS), l = s.varios(L, 5), x = s.um(L.verbos), j = s.int(0, 2);
    const partes = [[x, 'verbo'], ...l.slice(0, 4).map((w, k) => [k < 3 && k !== j ? `${w},` : w, w]), [`e ${l[4]}.`, l[4]]];
    return { tipo: 'toca', q: 'Falta uma vírgula. Toca na palavra que a deve ter logo a seguir.', visual: frase(partes), certa: 'p' + (j + 2), porque: `A vírgula separa os nomes da lista. Falta entre «${l[j]}» e «${l[j + 1]}». Antes do «e» final não se põe.` };
  } },
  { n: 1, g(s) {
    const n = s.varios(NARR, 3), f = s.varios(FALAS, 3);
    return { tipo: 'grupos', q: 'É o narrador ou uma personagem a falar?', grupos: ['Narrador', 'Personagem'], itens: s.baralha([...n.map(x => [x, 0]), ...f.map(x => [x, 1])]), porque: 'Procura o travessão no início: a fala de uma personagem começa com travessão. O narrador conta, sem travessão.' };
  } },
  { n: 2, g(s) {
    const L = s.um(LISTAS), k = s.int(3, 5), l = s.varios(L, k), c = crianca(s), ini = s.um(L.verbos); // sem começo do género «Na loja…», que admite outra vírgula
    return { tipo: 'num', q: 'Quantas vírgulas faltam no recado?', visual: recado(c.n, 'avó', `${ini} ${l.slice(0, -1).join(' ')} e ${l.at(-1)}.`), certa: k - 2, unidade: k > 3 ? 'vírgulas' : 'vírgula', porque: `A lista tem ${k} nomes. Fica: ${l.slice(0, -1).join(', ')} e ${l.at(-1)}. Antes do «e» não há vírgula.` };
  } },
  { n: 2, g(s) {
    const L = s.um(LISTAS), [a, b, c, d] = s.varios(L, 4), x = s.um(L.verbos);
    return { ...s.mc(`${x} ${a}, ${b}, ${c} e ${d}.`, [`${x} ${a} ${b}, ${c}, e ${d}.`, `${x}, ${a} ${b} ${c}, e ${d}.`, `${x} ${a}, ${b} ${c} e, ${d}.`], 3), q: 'Qual frase tem as vírgulas certas?', visual: cadeia('1.º nome,', '2.º nome,', '… e o último'), porque: 'Separa cada nome da lista com vírgula. Entre os dois últimos basta o «e».' };
  } },
  { n: 2, g(s) {
    const [n, f, r] = s.um(DIALOGOS);
    const itens = [n, `— ${f}`, 'E ouviu-se a resposta:', `— ${r}`];
    return { tipo: 'ordena', q: 'Monta o diálogo pela ordem certa.', visual: { v: 'comoSeFaz', titulo: 'Escrever uma fala', passos: ['O narrador apresenta e põe dois pontos.', 'Muda de linha.', 'Travessão e fala.'] }, itens, porque: 'O narrador apresenta com dois pontos e depois vem a fala. A resposta só pode vir depois.' };
  } },
  { n: 2, g(s) {
    const a = s.um(APRES), k = s.int(1, 2), t = s.um(k === 1 ? PERG : EXCL), sin = k === 1 ? '?' : '!';
    return { tipo: 'lacunas', q: 'Põe os sinais no lugar.', visual: { v: 'bd', vinhetas: [{ cena: s.um(['casa', 'rua', 'parque', 'praia']), fala: [`${t}__`] }] }, frase: `${a}___ — ${t}___`, certas: [':', sin], banco: s.baralha([':', sin, ',', k === 1 ? '!' : '?']),
      porque: `Antes da fala vêm os dois pontos. ${k === 1 ? 'É uma pergunta: ponto de interrogação.' : 'Há espanto ou emoção: ponto de exclamação.'}` };
  } },
  { n: 3, g(s) {
    const f = s.um([...FALAS.map(x => x.slice(2, -1))]), quem = s.um(APRES), [art_, nome] = [quem.split(' ')[0], quem.split(' ')[1]], v = s.um(['disse', 'explicou', 'repetiu', 'lembrou', 'avisou']);
    const partes = [['— ' + f, 'fala'], [`— ${v} ${art_.toLowerCase()} ${nome}.`, 'narrador']], nar = `${v} ${art_.toLowerCase()} ${nome}`;
    return { ...s.mc(nar, [f, 'a frase toda'], 3), q: 'Nesta frase, o que é do narrador?', visual: frase(partes), porque: 'O segundo travessão fecha a fala. O que vem depois diz quem falou: é a voz do narrador.' };
  } },
  { n: 3, g(s) {
    const a = s.um(APRES), k = s.int(0, 2), t = s.um([INFO, PERG, EXCL][k]), sin = '.?!'[k], out = sin === '?' ? '.' : '?';
    return { ...s.mc(`${a}:\n— ${t}${sin}`, [`${a}\n— ${t}${out}`, `${a}, ${t}${sin}`, `${a}:\n${t}${out}`], 3), q: 'Qual está bem pontuada?', visual: cadeia('narrador:', '— fala', 'sinal'), porque: `Dois pontos, linha nova, travessão e, no fim, o sinal «${sin}» que a frase pede.` };
  } },
  { n: 2, g(s) {
    const [n, f] = s.um(DIALOGOS), cont = s.um(['— e saiu a correr.', '— e abriu a porta.', '— e sorriu.', '— e pegou no casaco.', '— e sentou-se.']), quem = s.um(APRES.filter(x => f.endsWith('?') === / (perguntou|chamou)$/.test(x) && !/ (pediu|respondeu)$/.test(x)));
    return { tipo: 'legenda', q: 'Leva cada nome à sua parte.', visual: frase([[`${quem}:`, 'narrador apresenta'], [`— ${f.replace(/\.$/, '')}`, 'fala'], [cont, 'narrador continua']]), partes: ['p1', 'p2', 'p3'], porque: 'Os dois pontos apresentam a fala. A fala começa com travessão. O segundo travessão devolve a voz ao narrador.' };
  } },
];

/* ---------- advérbios e quantificadores ---------- */
const ADV = { tempo: lista('ontem hoje amanhã cedo tarde agora depois sempre'), lugar: lista('aqui ali lá longe perto dentro fora'), modo: lista('bem mal devagar depressa calmamente alegremente'), quantidade: lista('muito pouco mais') };
const PERGUNTA = { tempo: 'quando?', lugar: 'onde?', modo: 'como?', quantidade: 'quanto?' };
const MENTE = linhas(`calmo|calmamente|calma
lento|lentamente|lenta
rápido|rapidamente|rápida
alegre|alegremente|alegre
feliz|felizmente|feliz
suave|suavemente|suave
cuidadoso|cuidadosamente|cuidadosa
tranquilo|tranquilamente|tranquila
atento|atentamente|atenta
silencioso|silenciosamente|silenciosa
generoso|generosamente|generosa
perfeito|perfeitamente|perfeita
correto|corretamente|correta
claro|claramente|clara
forte|fortemente|forte
leve|levemente|leve
sincero|sinceramente|sincera
honesto|honestamente|honesta
paciente|pacientemente|paciente
corajoso|corajosamente|corajosa
delicado|delicadamente|delicada
educado|educadamente|educada
distraído|distraidamente|distraída
fácil|facilmente|fácil`);
const OPOSTOS = [['perto', 'longe'], ['cedo', 'tarde'], ['dentro', 'fora'], ['bem', 'mal'], ['depressa', 'devagar'], ['muito', 'pouco'], ['sim', 'não'], ['antes', 'depois'], ['aqui', 'ali'], ['sempre', 'nunca'], ['mais', 'menos'], ['acima', 'abaixo']];
const VEZES = { dobro: 2, triplo: 3, quádruplo: 4 };
const COISA_N = ['cromos', 'berlindes', 'livros', 'lápis', 'autocolantes', 'conchas', 'moedas', 'carrinhos'];

const adverbios = [
  { n: 1, g(s) {
    const t = s.um(['tempo', 'lugar', 'modo']), c = crianca(s), v = s.um(['brinca', 'canta', 'lê', 'corre', 'nada', 'estuda', 'desenha', 'dança', 'trabalha', 'joga']);
    const w = { tempo: s.um(['Ontem', 'Hoje', 'Amanhã', 'Agora', 'Depois']), lugar: s.um(['aqui', 'ali', 'lá', 'lá fora', 'lá dentro', 'ali perto']), modo: s.um(['bem', 'devagar', 'depressa', 'calmamente', 'alegremente']) };
    const partes = [[w.tempo, 'tempo'], [c.o, 'quem'], [w.tempo === 'Ontem' ? { brinca: 'brincou', canta: 'cantou', lê: 'leu', corre: 'correu', nada: 'nadou', estuda: 'estudou', desenha: 'desenhou', dança: 'dançou', trabalha: 'trabalhou', joga: 'jogou' }[v] : v, 'verbo'], [w.lugar, 'lugar'], [w.modo + '.', 'modo']];
    if (w.tempo === 'Amanhã') partes[2][0] = { brinca: 'brincará', canta: 'cantará', lê: 'lerá', corre: 'correrá', nada: 'nadará', estuda: 'estudará', desenha: 'desenhará', dança: 'dançará', trabalha: 'trabalhará', joga: 'jogará' }[v];
    const k = { tempo: 1, lugar: 4, modo: 5 }[t];
    return { tipo: 'toca', q: `Toca no advérbio de ${t}.`, visual: frase(partes), certa: 'p' + k, porque: `Pergunta «${PERGUNTA[t]}» à frase. A resposta é «${partes[k - 1][0].replace('.', '')}».` };
  } },
  { n: 1, g(s) {
    const t = ['tempo', 'lugar', 'modo'], g = t.map(k => s.varios(ADV[k], 2));
    return { tipo: 'grupos', q: 'Arruma os advérbios.', grupos: ['Tempo', 'Lugar', 'Modo'], itens: s.baralha(g.flatMap((l, i) => l.map(w => [w, i]))), porque: `Faz a pergunta a cada palavra. «${g[0][0]}»: quando? «${g[1][0]}»: onde? «${g[2][0]}»: como?` };
  } },
  { n: 1, g(s) {
    const l = s.varios(OPOSTOS, 4);
    return { tipo: 'pares', q: 'Liga cada advérbio ao seu contrário.', pares: l, porque: `Experimenta numa frase: o contrário de «${l[0][0]}» é «${l[0][1]}».` };
  } },
  { n: 1, g(s) {
    const c = s.int(2, 9), d = s.um(COISA_N), [a, b] = duas(s), o = x => (RAPARIGAS.includes(x) ? 'A ' : 'O ') + x, q = s.um(['dobro', 'dobro', 'triplo']), n = VEZES[q];
    return { tipo: 'num', q: `${o(a)} tem ${c} ${d}. ${o(b)} tem o ${q}. ${/as$/.test(d) ? 'Quantas' : 'Quantos'} tem ${o(b).toLowerCase().slice(0, 2)}${b}?`, visual: { v: 'matriz', l: 1, c }, certa: c * n, unidade: d,
      porque: `O ${q} quer dizer ${n} vezes: ${Array(n).fill(c).join(' + ')} = ${c * n}.` };
  } },
  { n: 2, g(s) {
    const [a, m, f] = s.um(MENTE);
    return { tipo: 'escreve', q: `Transforma «${a}» num advérbio acabado em «mente».`, visual: a === f ? cadeia(a, '?') : cadeia(a, f, '?'), certas: [m], porque: a === f ? `Junta «mente» a «${a}»: ${m}. Responde à pergunta «como?».` : `Passa primeiro ao feminino, «${f}», e junta «mente»: ${m}.` };
  } },
  { n: 2, g(s) {
    const t = s.um(['tempo', 'lugar', 'modo', 'quantidade']), c = crianca(s), w = s.um(ADV[t].filter(x => !['sempre', 'depois', 'agora', 'amanhã', 'hoje'].includes(x))), ont = w === 'ontem';
    const v = ont ? s.um(['correu', 'saltou', 'cantou', 'brincou', 'nadou', 'estudou']) : s.um(['corre', 'salta', 'canta', 'brinca', 'nada', 'estuda']);
    return { ...s.mc(t, ['tempo', 'lugar', 'modo', 'quantidade']), q: 'Que tipo de advérbio está assinalado com «?»?', visual: frase([[Maius(c.o), 'quem'], [v, 'verbo'], [w + '.', t]], { alvo: 'p3' }), porque: `Pergunta: «${PERGUNTA[t]}». «${Maius(w)}» responde, por isso é de ${t}.` };
  } },
  { n: 2, g(s) {
    const c = s.sim(), card = s.varios(lista('um dois três cinco sete oito dez doze vinte trinta cem'), 3), mult = ['dobro', 'triplo', 'quádruplo'];
    return { tipo: 'grupos', q: 'Cardinal ou multiplicativo?', grupos: ['Cardinal', 'Multiplicativo'], itens: s.baralha([...card.map(x => [x, 0]), ...mult.map(x => [x, 1])]), porque: `O cardinal conta: ${card.join(', ')}. O multiplicativo diz quantas vezes: dobro, triplo, quádruplo.` };
  } },
  { n: 2, g(s) {
    const q = s.um(Object.keys(VEZES)), n = VEZES[q], c = s.int(2, 8);
    return { tipo: 'escreve', q: `Completa com uma palavra: «${c * n} é o ___ de ${c}.»`, visual: { v: 'barra', total: c * n, partes: Array(n).fill([String(c), c]) }, certas: [q], porque: `${Array(n).fill(c).join(' + ')} = ${c * n}, ou seja, ${n} vezes ${c}. É o ${q}.` };
  } },
  { n: 2, g(s) {
  const [a, b] = duas(s), t = s.um(['hoje', 'amanhã']), l = s.um(['à escola', 'ao parque', 'à praia', 'à piscina', 'ao museu', 'à feira']), v = t === 'hoje' ? 'vou' : 'irei', r = s.int(0, 2), pede = s.sim();
  const fala = [`Sim, ${v} ${l}.`, `Não ${v} ${l}.`, `${Maius(v)} ${l} com o avô.`][r], certa = r === (pede ? 0 : 1);
  return { tipo: 'vf', q: `Na resposta ${dele(b)}, há um advérbio de ${pede ? 'afirmação' : 'negação'}.`, visual: { v: 'dialogo', falas: [[a, `${Maius(t)} vais ${l}?`], [b, fala]] }, certa,
    porque: `Procura «sim» ou «não». ${r === 0 ? '«Sim» afirma.' : r === 1 ? '«Não» nega a frase.' : 'Aqui não aparece nenhum dos dois.'}` };
} },
  { n: 3, g(s) {
    const q = s.um(['dobro', 'triplo']), n = VEZES[q], c = s.int(2, 8), [a, b] = duas(s), d = s.um(COISA_N), o = x => (RAPARIGAS.includes(x) ? 'A ' : 'O ') + x;
    return { tipo: 'num', q: `${o(b)} tem o ${q} ${/as$/.test(d) ? 'das' : 'dos'} ${d} ${dele(a)}. ${/as$/.test(d) ? 'Quantas' : 'Quantos'} têm os dois juntos?`, visual: { v: 'barra', total: '?', partes: [[`${a}: ${c}`, c], [`${b}: ?`, c * n]] }, certa: c + c * n, unidade: d,
      porque: `O ${q} de ${c} é ${c * n}. Depois junta:\n${passos(`${c} + ${c * n} = ${c + c * n}`)}` };
  } },
];
/* ---------- ler histórias ---------- */
// ida|local|acontecimento|o que fez|fim|objeto|título|causa da corrida
const HIST = linhas(`ao mercado|no mercado|o vento levou o boné {co}|correu atrás dele pelas bancas|o boné parou junto à fonte|boné|O boné fugitivo
à praia|na praia|uma onda levou o balde {co}|entrou na água até aos joelhos|o balde voltou cheio de conchas|balde|O balde viajante
ao parque|no parque|o cão fugiu com a bola {co}|chamou o cão com um assobio|o cão largou a bola no lago|bola|A bola e o cão
à biblioteca|na biblioteca|caiu uma pilha de livros|apanhou os livros um a um|encontrou lá no meio um mapa antigo|mapa|O mapa escondido
à quinta|na quinta|uma cabra comeu o lenço {co}|ofereceu uma cenoura à cabra|a cabra devolveu o lenço|lenço|A cabra gulosa
ao jardim|no jardim|um passarinho caiu do ninho|fez uma caminha com folhas secas|a mãe pássaro veio buscá-lo|ninho|O passarinho caído
à feira|na feira|um balão {co} subiu até um ramo|pediu uma vara a um vendedor|o balão desceu sem rebentar|balão|O balão no ramo
à serra|na serra|começou a nevar muito|calçou as luvas e juntou neve|ficou pronto um grande boneco de neve|luvas|O boneco da serra
ao museu|no museu|perdeu-se o bilhete {co}|procurou em todos os bolsos|o bilhete estava dentro do sapato|bilhete|O bilhete perdido
à horta|na horta|um caracol subiu pela bota {co}|pousou o caracol numa couve|o caracol fez um rasto prateado|bota|O caracol viajante
à piscina|na piscina|a touca {co} desapareceu|perguntou ao nadador-salvador|a touca estava no banco do balneário|touca|A touca desaparecida
ao circo|no circo|um palhaço tirou uma flor da orelha {co}|deu uma grande gargalhada|o palhaço ofereceu a flor|flor|A flor do palhaço`);
const QUANDO = ['Num domingo de inverno', 'Num sábado de manhã', 'Numa tarde de domingo', 'Numa manhã de agosto', 'Na sexta-feira à tarde', 'Num dia de outono', 'Numa tarde de verão', 'Na primavera', 'No primeiro dia de férias', 'Numa quarta-feira', 'Depois do almoço', 'Numa manhã de inverno', 'No feriado'];
const ADULTO = [['o avô', 'do avô'], ['a avó', 'da avó'], ['o pai', 'do pai'], ['a mãe', 'da mãe'], ['o tio', 'do tio'], ['a tia', 'da tia']];
const historia = s => {
  const i = s.int(0, HIST.length - 1), [ida, local, ac, fez, fim, obj, titulo] = HIST[i], c = crianca(s), [a, da] = s.um(ADULTO), q = s.um(QUANDO.filter(x => ida === 'à serra' ? /inverno|feriado/.test(x) : !/praia|piscina/.test(ida) || !/inverno|outono/.test(x))), p = ac.replace('{co}', da);
  const f = [`${q}, ${c.o} foi ${ida} com ${a}.`, `De repente, ${p}.`, `${Maius(c.o)} ${fez}.`, `Por fim, ${fim}.`];
  return { i, c, a, da, q, ida, local, p, fez, fim, obj, titulo, f, visual: doc(f.join(' '), 'Uma história') };
};
const outras = (s, i, campo, n = 2) => s.varios(HIST.filter((_, k) => k !== i), n).map(x => x[campo]);
// frase|sentimento
const SENTIR = [
  ['abriu a prenda e começou a saltar e a rir', 'feliz'], ['recebeu um abraço e ficou a sorrir o dia todo', 'feliz'], ['ganhou a corrida e levantou os braços, a rir', 'feliz'], ['viu a avó chegar e correu a cantar até à porta', 'feliz'], ['perdeu o peluche preferido e ficou com lágrimas nos olhos', 'triste'],
  ['disse adeus ao amigo que se mudou e baixou a cabeça, em silêncio', 'triste'], ['viu a flor que plantou toda murcha e suspirou', 'triste'], ['ouviu um estrondo no escuro e começou a tremer', 'assustado'], ['viu uma sombra enorme na parede e escondeu-se debaixo da mesa', 'assustado'], ['ouviu um rosnar atrás do muro e o coração disparou', 'assustado'],
  ['viu o desenho riscado, cruzou os braços e bateu com o pé', 'zangado'], ['encontrou a torre deitada abaixo e gritou, com a cara vermelha', 'zangado'], ['abriu o armário e ficou de boca aberta: estava lá um gatinho', 'surpreendido'], ['entrou na sala e todos gritaram «Parabéns!». Ficou de boca aberta', 'surpreendido'], ['olhou pela janela e arregalou os olhos: estava a nevar em maio', 'surpreendido'],
  ['andou o dia inteiro a pé e adormeceu no sofá, a bocejar', 'cansado'], ['carregou as caixas todas e sentou-se, sem forças', 'cansado'], ['correu muito e, no fim, mal conseguia abrir os olhos', 'cansado'],
];
const PISTA = { feliz: 'quem ri e salta está contente', triste: 'lágrimas, silêncio e suspiros mostram tristeza', assustado: 'tremer e esconder-se mostram medo', zangado: 'bater o pé e gritar mostram zanga', surpreendido: 'ficar de boca aberta mostra surpresa', cansado: 'bocejar e ficar sem forças mostram cansaço' };
// palavra|frase|certa|errada|errada
const PALAVRA = linhas(`exausto|Depois da caminhada, o cão estava exausto e deitou-se logo.|muito cansado|muito contente|muito sujo
rajada|Uma rajada arrancou o chapéu e levou-o pelo ar.|sopro forte de vento|chuva miudinha|onda pequena
radiante|Ao ver o bolo, o menino ficou radiante e bateu palmas.|muito contente|muito zangado|muito cansado
faminto|O gato estava faminto e comeu a taça toda num instante.|com muita fome|com muito sono|com muito frio
minúsculo|O inseto era tão minúsculo que mal se via na folha.|muito pequeno|muito pesado|muito barulhento
gigantesco|A abóbora era gigantesca: não cabia no carrinho.|muito grande|muito leve|muito doce
sussurrou|Para não acordar o bebé, a mãe sussurrou a resposta.|falou muito baixinho|falou a gritar|cantou alto
ofegante|Subiu as escadas a correr e chegou lá acima ofegante.|a respirar com esforço|a rir às gargalhadas|muito arrumado
espreitar|Pôs-se a espreitar por uma frincha da porta, sem ninguém ver.|olhar às escondidas|bater com força|sair a correr
gélida|A água do rio estava gélida e ninguém quis nadar.|muito fria|muito quente|muito suja
deserta|A rua estava deserta: não passava uma única pessoa.|sem ninguém|cheia de gente|muito iluminada
ruidosa|A festa era tão ruidosa que tiveram de tapar os ouvidos.|com muito barulho|com muita luz|muito curta
receava|Receava o escuro e levava sempre uma lanterna.|tinha medo de|gostava muito de|ria-se de
veloz|A lebre é veloz e chega antes de todos.|muito rápida|muito lenta|muito alta
frágil|O copo é frágil: pega-lhe com cuidado para não partir.|parte-se facilmente|é muito pesado|é muito antigo
antiquíssimo|O relógio antiquíssimo já foi do bisavô do meu avô.|muito velho|muito barato|muito barulhento
saboroso|O pão quente estava tão saboroso que repetiram.|com muito bom gosto|muito duro|muito salgado
contemplar|Sentaram-se no monte a contemplar o pôr do sol, sem pressa.|olhar com atenção|pintar de novo|fugir depressa
encharcado|Apanhou uma chuvada e chegou a casa encharcado.|todo molhado|todo sujo de lama seca|muito aquecido
enfadado|Sem nada para fazer, ficou enfadado e a bocejar.|aborrecido|assustado|vaidoso
trepou|O esquilo trepou pelo tronco até ao ramo mais alto.|subiu agarrando-se|saltou para a água|escavou um buraco
murmúrio|Ouvia-se o murmúrio da fonte, muito suave e baixinho.|um som baixo e contínuo|um grande estrondo|um grito agudo`);
const lerHistorias = [
  { n: 1, g(s) {
    const h = historia(s), qual = s.int(0, 2);
    if (qual === 0) return { tipo: 'escreve', q: `Como se chama a criança que foi ${h.ida}?`, visual: h.visual, certas: [h.c.n, h.c.o], porque: `Pergunta: quem…? Procura o nome na primeira frase: ${h.c.n}.` };
    if (qual === 1) return { ...s.mc(h.local, outras(s, h.i, 1)), q: 'Onde aconteceu a história?', visual: h.visual, porque: `Pergunta: onde? Procura um lugar na primeira frase: «${h.ida}».` };
    return { ...s.mc(h.q, s.varios(QUANDO.filter(x => x !== h.q), 2), 3), q: 'Quando aconteceu a história?', visual: h.visual, porque: `Pergunta: quando? Procura o tempo no princípio do texto: «${h.q}».` };
  } },
  { n: 1, g(s) {
    const c = crianca(s), [t, e] = s.um(SENTIR);
    return { tipo: 'toca', q: `${Maius(c.o)} ${t}. Toca na cara que mostra como se sente.`, visual: { v: 'foto', id: 'emocoes' }, certa: e, porque: `O texto não diz o nome do sentimento. Junta a pista: ${PISTA[e]}.` };
  } },
  { n: 2, g(s) {
    const h = historia(s), itens = [`${Maius(h.c.o)} foi ${h.ida}.`, Maius(h.p) + '.', `${Maius(h.c.o)} ${h.fez}.`, Maius(h.fim) + '.'];
    return { tipo: 'ordena', q: 'Lê e põe a história pela ordem certa.', visual: h.visual, itens, porque: 'Volta ao texto. Procura o que aconteceu primeiro, depois «De repente» e, no fim, «Por fim».' };
  } },
  { n: 2, g(s) {
    const [w, t, c, e1, e2] = s.um(PALAVRA);
    return { ...s.mc(c, [e1, e2]), q: `No texto, o que quer dizer «${w}»?`, visual: doc(t, 'Palavra nova'), porque: `Lê a frase toda e procura a pista. Aqui «${w}» quer dizer «${c}». Troca uma pela outra e confirma.` };
  } },
  { n: 2, g(s) {
    const h = historia(s);
    return { tipo: 'grupos', q: 'Lê a história. Arruma as palavras.', visual: h.visual, grupos: ['Quem', 'Onde', 'Quando'], itens: s.baralha([[h.c.o, 0], [h.a, 0], [h.local, 1], [h.q.toLowerCase(), 2], [s.um(['em casa', 'na rua', 'na escola']), 1], [s.um(['ontem', 'à noite', 'ao meio-dia'].filter(x => x !== h.q)), 2]]),
      porque: '«Quem» são as pessoas, «onde» são os lugares e «quando» diz o tempo.' };
  } },
  { n: 2, g(s) {
    const h = historia(s);
    return { ...s.mc(Maius(h.p) + '.', outras(s, h.i, 2).map(x => Maius(x.replace('{co}', h.da)) + '.')), q: `Porque é que ${h.c.o} ${h.fez}?`, visual: h.visual, porque: 'Pergunta: porquê? Lê a frase antes da ação: é ela que dá a causa.' };
  } },
  { n: 3, g(s) {
    const h = historia(s);
    return { ...s.mc(h.titulo, outras(s, h.i, 6)), q: 'Qual é o melhor título para esta história?', visual: h.visual, porque: `O título diz o assunto em poucas palavras. Aqui a história anda à volta de «${h.obj}».` };
  } },
  { n: 3, g(s) {
    const h = historia(s), [o1, o2] = outras(s, h.i, 5), [l1] = outras(s, h.i, 0, 1), dest = h.ida.split(' ').slice(1).join(' '), alt = l1.split(' ').slice(1).join(' ');
    return { tipo: 'lacunas', q: 'Completa o resumo da história.', visual: h.visual, frase: `${Maius(h.c.o)} foi ___ ${dest}. Houve um problema e, por fim, ___.`, certas: [h.ida.split(' ')[0], h.fim], banco: s.baralha([h.ida.split(' ')[0], h.fim, h.ida.startsWith('ao') ? 'à' : 'ao', outras(s, h.i, 4, 1)[0]]),
      porque: `Um resumo guarda o mais importante: onde foi (${h.ida}) e como acabou.` };
  } },
];

/* ---------- escrever histórias ---------- */
const ENREDO = linhas(`Era uma vez um cão que adorava ossos.|Certo dia, enterrou um osso no quintal.|Mas depois esqueceu-se do sítio.|Então, escavou buracos por todo o lado.|Por fim, encontrou-o debaixo da roseira.
Era uma vez uma menina que queria voar um papagaio.|Certo dia, foi com o pai ao monte.|Mas não havia vento nenhum.|Então, esperaram sentados na relva.|Por fim, o vento chegou e o papagaio subiu.
Era uma vez um sapo que não sabia saltar.|Certo dia, viu os amigos num nenúfar.|Mas tinha medo de cair à água.|Então, treinou em cima das pedras.|Por fim, deu um grande salto e chegou lá.
Era uma vez um menino que queria fazer um bolo.|Certo dia, juntou a farinha e o açúcar.|Mas descobriu que não havia ovos.|Então, foi pedir ovos à vizinha.|Por fim, o bolo saiu do forno bem fofo.
Era uma vez um gato que vivia num sótão.|Certo dia, ouviu chiar dentro de uma caixa.|Mas a tampa estava muito pesada.|Então, empurrou a caixa até ela virar.|Por fim, saiu de lá um ratinho a sorrir.
Era uma vez uma semente guardada num bolso.|Certo dia, a Inês plantou-a num vaso.|Mas passaram dias sem nada nascer.|Então, a menina regou-a e pô-la ao sol.|Por fim, apareceu uma folhinha verde.
Era uma vez um barco de papel muito pequeno.|Certo dia, o Rui pô-lo no lago.|Mas o barco começou a meter água.|Então, o menino puxou-o com um pau.|Por fim, secou ao sol e voltou a navegar.
Era uma vez um esquilo muito distraído.|Certo dia, juntou nozes para o inverno.|Mas perdeu o caminho para a toca.|Então, pediu ajuda a uma coruja.|Por fim, chegou a casa com as nozes todas.
Era uma vez uma nuvem que queria brincar.|Certo dia, desceu até perto de um moinho.|Mas as velas não queriam rodar.|Então, a nuvem soprou com muita força.|Por fim, o moinho rodou e todos riram.
Era uma vez um pirata que tinha um mapa rasgado.|Certo dia, partiu à procura de um tesouro.|Mas faltava metade do desenho.|Então, perguntou o caminho a um velho farol.|Por fim, achou uma arca cheia de conchas.
Era uma vez um robô que queria aprender a cantar.|Certo dia, ouviu um melro no jardim.|Mas a sua voz fazia muito barulho.|Então, treinou baixinho todas as noites.|Por fim, cantou uma canção com o melro.
Era uma vez uma tartaruga que queria ver o mar.|Certo dia, começou a longa viagem.|Mas pelo caminho encontrou um muro alto.|Então, deu a volta pelo campo de flores.|Por fim, molhou as patas nas ondas.`);
const QUEM_ = ['o Dinis', 'a Yara', 'um sapo', 'uma fada', 'o avô', 'um pirata', 'a vizinha', 'um dragão', 'uma coruja', 'o padeiro'];
const ONDE_ = ['no sótão', 'na praia', 'numa floresta', 'no mercado', 'num castelo', 'na escola', 'no jardim', 'numa ilha', 'à beira do rio', 'na serra'];
const QDO_ = ['num sábado', 'à noite', 'no verão', 'de manhã', 'no inverno', 'um dia de vento', 'ao pôr do sol', 'na primavera', 'depois do almoço', 'há muitos anos'];
// ideia1|ideia2|conector
const LIGA = linhas(`O Rui queria nadar|a água estava gelada|mas
A Yara vestiu o casaco|estava muito frio|porque
O cão tinha sono|não conseguiu dormir|mas
A Inês abriu o guarda-chuva|começou a chover|porque
O Dinis procurou a chave|não a encontrou|mas
A Leonor foi à cozinha|tinha fome|porque
O Tomás queria brincar|já era hora de dormir|mas
A Matilde acendeu a lanterna|estava tudo escuro|porque
O gato subiu ao muro|um cão vinha a correr|porque
O Vasco estudou a canção|esqueceu-se do fim|mas
A Ana regou o vaso|a terra estava seca|porque
O Gonçalo quis fazer um bolo|não havia ovos|mas
A menina ficou contente|ganhou um livro novo|porque
O menino correu muito|perdeu o autocarro|mas
A avó pôs os óculos|queria ler a carta|porque
O avô plantou uma árvore|ela ainda não dá fruta|mas`);
const FOTOS = { 'historia-neve': ['Os dois amigos rolam bolas de neve.|Há duas bolas de neve no chão.|A neve cai e começam a brincar.', 'Põem uma bola em cima da outra.|O boneco começa a ganhar forma.|Os amigos empilham as bolas.', 'O boneco fica pronto e festejam.|Os dois saltam de alegria ao lado do boneco.|O boneco de neve já tem cara.'],
  'historia-barco': ['As duas crianças fazem um barco de papel.|Os amigos dobram uma folha.|Começa a nascer um barquinho.', 'Põem o barco no lago.|O barco toca na água.|Os dois levam o barco até ao lago.', 'Um sapo embarca no barco.|Salta um marinheiro verde para dentro.|O barquinho ganha um passageiro inesperado.'],
  'historia-piquenique': ['Levam um cesto para o parque.|Os dois partem com o lanche.|Começa o passeio até ao parque.', 'Fazem o piquenique na manta.|Sentam-se a lanchar.|A manta está no chão e há comida.', 'Começa a chover e abrigam-se.|Correm para debaixo de abrigo.|A chuva acaba com o lanche.'] };
const ESC = [
  ['O Dinis foi à praia', 'Levou um balde', 'Voltou contente'], ['A Yara abriu o livro', 'Leu uma história', 'Adormeceu depois'], ['O gato subiu ao muro', 'Viu um pássaro', 'Ficou muito quieto'], ['A Inês foi ao parque', 'Encontrou a Leonor', 'Brincaram as duas'],
  ['O Rui fez um desenho', 'Pintou o céu de azul', 'Mostrou-o ao pai'], ['A avó fez sopa', 'Pôs a mesa', 'Chamou toda a gente'], ['O Vasco perdeu a chave', 'Procurou no jardim', 'Achou-a no bolso'], ['A Matilde foi à feira', 'Comprou um balão', 'Levou-o para casa'],
];
const escrever = [
  { n: 1, g(s) {
    const q = s.varios(QUEM_, 3), o = s.varios(ONDE_, 3), t = s.varios(QDO_, 3);
    return { tipo: 'grupos', q: 'Para planear a história, arruma cada expressão.', visual: { v: 'narrativa', quadros: true }, grupos: ['Quem', 'Onde', 'Quando'], itens: s.baralha([...q.map(x => [x, 0]), ...o.map(x => [x, 1]), ...t.map(x => [x, 2])]), porque: `Pergunta: quem? (${q[0]}), onde? (${o[0]}) e quando? (${t[0]}).` };
  } },
  { n: 1, g(s) {
    const e = s.um(ENREDO), k = s.int(0, 2), f = e[[0, 2, 4][k]].replace(/^(Mas|Por fim,) /, x => x), qual = ['principio', 'meio', 'fim'][k];
    return { tipo: 'toca', q: `Toca no quadrado onde entra esta frase: «${f}»`, visual: { v: 'narrativa', quadros: true, mostra: true }, certa: qual, porque: ['O princípio apresenta quem é: começa com «Era uma vez».', 'O meio traz o problema, muitas vezes com «Mas».', 'O fim resolve tudo, muitas vezes com «Por fim».'][k] };
  } },
  { n: 1, g(s) {
    const id = s.um(Object.keys(FOTOS)), k = s.int(0, 2), f = s.um(FOTOS[id][k].split('|'));
    return { tipo: 'toca', q: `Olha a imagem. Toca no quadro que mostra: «${f}»`, visual: { v: 'foto', id }, certa: ['inicio', 'meio', 'fim'][k], porque: `A história lê-se por ordem. Esta frase é do ${['princípio', 'meio', 'fim'][k]}.` };
  } },
  { n: 2, g(s) {
    const e = s.um(ENREDO);
    return { tipo: 'ordena', q: 'Põe a história por ordem.', visual: { v: 'narrativa', quadros: true }, itens: e, porque: 'Segue os começos: «Era uma vez», «Certo dia», «Mas», «Então» e «Por fim».' };
  } },
  { n: 2, g(s) {
    const e = s.um(ENREDO), a = e[0].replace('Era uma vez ', ''), b = e[1].replace('Certo dia, ', ''), c = e[4].replace('Por fim, ', '');
    return { tipo: 'lacunas', q: 'Completa a história com os começos certos.', visual: { v: 'narrativa', quadros: true }, frase: `___ ${a} ___, ${b} ___, ${c}`, certas: ['Era uma vez', 'Certo dia', 'Por fim'], banco: s.baralha(['Era uma vez', 'Certo dia', 'Por fim', 'Porque']),
      porque: '«Era uma vez» abre a história, «Certo dia» começa a ação e «Por fim» fecha.' };
  } },
  { n: 2, g(s) {
    const [a, b, c] = s.um(LIGA), certa = `${a}, ${c} ${b}.`.replace(', porque', ' porque'), alt = c === 'mas' ? `${a} porque ${b}.` : `${a}, mas ${b}.`;
    return { ...s.mc(certa, [alt, `${a}, por fim ${b}.`, `${a}, era uma vez ${b}.`], 3), q: `Como juntas as duas ideias? «${a}.» e «${b.charAt(0).toUpperCase() + b.slice(1)}.»`, visual: cadeia('ideia 1', '…', 'ideia 2'),
      porque: c === 'mas' ? 'A segunda ideia vai contra a primeira: usa «mas».' : 'A segunda ideia dá a razão da primeira: usa «porque».' };
  } },
  { n: 2, g(s) {
    const [a, b, c] = s.um(ESC), k = s.int(0, 2), l = [a, b, c], n = l.map((x, i) => (i === k ? x.charAt(0).toLowerCase() + x.slice(1) : x) + '.');
    return { tipo: 'toca', q: 'Uma destas frases tem um erro. Toca nela.', visual: frase(n.map((x, i) => [x, `${i + 1}.ª frase`])), certa: 'p' + (k + 1), porque: `Depois de um ponto começa uma frase nova, com maiúscula: «${l[k]}».` };
  } },
  { n: 3, g(s) {
    const c = crianca(s), o = s.um(['foi ao mercado', 'foi à praia', 'subiu ao sótão', 'entrou na floresta', 'foi à feira', 'chegou à quinta']), m = s.um([['um balão', 'o balão'], ['uma chave', 'a chave'], ['um mapa', 'o mapa'], ['um gatinho', 'o gatinho'], ['uma concha', 'a concha'], ['um chapéu', 'o chapéu']]);
    const rec = s.um(['ontem', 'certo dia', 'de manhã', 'à tarde']), erros = s.int(2, 4);
    const f = [`${rec} ${c.o} ${o}`, `lá encontrou ${m[0]}`, `guardou ${m[1]} no bolso`], tx = f.map((x, i) => i < erros - 1 ? x : Maius(x));
    const semNome = tx.map((x, i) => i === 0 ? x.replace(c.n, c.n.toLowerCase()) : x);
    const faltas = semNome.filter(x => x[0] === x[0].toLowerCase()).length + 1;
    return { tipo: 'num', q: 'Quantas maiúsculas faltam neste recado?', visual: recado(c.n, 'avó', semNome.join('. ') + '.'), certa: faltas, unidade: 'maiúsculas', porque: `Faltam no começo das frases e no nome «${c.n}». São ${faltas}.` };
  } },
  { n: 3, g(s) {
    const c = crianca(s), quem = s.um([['A menina', 'ela'], ['O menino', 'ele'], ['O gato', 'ele'], ['A avó', 'ela'], ['O pirata', 'ele'], ['A coruja', 'ela']]), a = s.um(['correu muito', 'abriu a caixa', 'olhou o mapa', 'subiu a escada', 'saiu à rua', 'leu a carta']), b = s.um(['apanhou a bola', 'viu um barco', 'riu-se muito', 'voltou a casa', 'fez um desenho', 'sentou-se']);
    const [art_, nome] = quem[0].split(' ');
    return { ...s.mc(`${quem[0]} ${a}. Depois, ${quem[1]} ${b}.`, [`${quem[0]} ${a}. ${quem[0]}, ${quem[0].toLowerCase()} ${b}.`, `${quem[0]} ${a} ${quem[0].toLowerCase()} ${b}.`], 3), q: `«${quem[0]} ${a}. ${quem[0]} ${b}.» Como evitas repetir?`, visual: cadeia(nome, '→', '?'),
      porque: `Em vez de repetir «${nome}», usa «${quem[1]}». «Depois» mostra o que aconteceu a seguir.` };
  } },
];

/* ---------- ler para informar ---------- */
const DIAS = lista('segunda terça quarta quinta sexta sábado domingo');
const nomeDia = d => ['sábado', 'domingo'].includes(d) ? d : d + '-feira';
const NO = d => (['sábado', 'domingo'].includes(d) ? 'no ' : 'na ') + nomeDia(d);
// evento|texto|local
const EVENTOS = linhas(`Teatro de fantoches|Vem ver «O dragão constipado».|salão da junta
Feira do Livro|Histórias, jogos e trocas de livros.|biblioteca da escola
Hora do conto|Histórias de piratas. Traz uma almofada!|biblioteca municipal
Festa da primavera|Há música, flores e jogos.|jardim da vila
Mercado de outono|Há castanhas, mel e maçãs.|praça central
Oficina de barro|Vem moldar a tua própria taça.|casa da cultura
Caminhada no bosque|Traz sapatos confortáveis e água.|parque da ribeira
Cinema ao ar livre|Um filme para toda a família.|campo de jogos
Exposição de desenhos|Vê os trabalhos das crianças.|sala de exposições
Dia da bicicleta|Passeio com percurso fácil e seguro.|largo da igreja
Concerto de guitarras|Canções que toda a gente conhece.|auditório
Clube de xadrez|Aprende as jogadas com calma.|sala polivalente`);
const TIPOS_TXT = linhas(`saber como se faz um batido|receita
chamar os amigos para a tua festa|convite
saber o que aconteceu ontem na cidade|notícia
contar novidades a uma prima que está longe|carta
anunciar a toda a gente uma feira|cartaz
avisar que o chão está molhado|aviso
aprender a fazer uma salada de fruta|receita
saber quem ganhou o torneio da escola|notícia
pedir aos avós que venham à festa de anos|convite
escrever a um amigo que mudou de cidade|carta
mostrar o dia e a hora de um concerto na rua|cartaz
alertar que a água da fonte não se bebe|aviso
saber que ingredientes juntar para um bolo|receita
ler sobre a nova horta do parque|notícia
agradecer a um tio que mora longe|carta
chamar a família para a apresentação da turma|convite
prevenir que a escada está partida|aviso
divulgar o circo que chega à vila|cartaz`);
const SERVE = { receita: 'A receita ensina a preparar comidas, passo a passo.', convite: 'O convite chama alguém para uma festa ou um evento.', notícia: 'A notícia conta o que aconteceu.', carta: 'A carta fala com alguém que está longe.', cartaz: 'O cartaz anuncia um evento a toda a gente.', aviso: 'O aviso alerta para algo importante.' };
const PARTES = {
  'noticia-partes': [['titulo', 'o assunto em poucas palavras', 'o título'], ['lead', 'quem, o quê, quando e onde, logo a seguir ao título', 'o primeiro parágrafo'], ['corpo', 'o resto da história, com pormenores', 'o corpo'], ['imagem', 'uma fotografia ou desenho do acontecimento', 'a imagem'], ['legenda', 'a frase curta que explica a imagem', 'a legenda']],
  'carta-partes': [['local-data', 'o lugar e o dia em que foi escrita', 'o local e a data'], ['saudacao', 'o cumprimento a quem vai ler', 'a saudação'], ['corpo', 'o que se quer contar', 'o texto'], ['despedida', 'o adeus antes do nome', 'a despedida'], ['assinatura', 'o nome de quem escreve', 'a assinatura']],
  'cartaz-feira': [['titulo', 'o nome do evento, em letras grandes', 'o título'], ['data', 'o dia em que acontece', 'a data'], ['local', 'o sítio onde acontece', 'o local'], ['imagem', 'o desenho que chama a atenção', 'a imagem']],
};
const NOMEDOC = { 'noticia-partes': 'numa notícia', 'carta-partes': 'numa carta', 'cartaz-feira': 'num cartaz' };
const PEDE = [(x, d) => `${x}, onde encontras ${d}? Toca nesse sítio.`, (x, d) => `${x}, toca no sítio onde está ${d}.`, (x, d) => `Procuras ${d}. ${x}, onde olhas?`];
const INGR = linhas(`Batido de banana|banana|bananas|copo de leite|copos de leite|Descasca a banana.
Salada de fruta|maçã|maçãs|laranja|laranjas|Lava bem a fruta.
Sandes de queijo|fatia de pão|fatias de pão|fatia de queijo|fatias de queijo|Abre o pão ao meio.
Espetadas de fruta|morango|morangos|pauzinho|pauzinhos|Lava as mãos.
Panquecas|ovo|ovos|chávena de farinha|chávenas de farinha|Parte os ovos.
Iogurte com cereais|iogurte|iogurtes|colher de cereais|colheres de cereais|Deita o iogurte na taça.
Sumo de laranja|laranja|laranjas|copo de água|copos de água|Corta as laranjas com um adulto.
Tostas com tomate|tosta|tostas|rodela de tomate|rodelas de tomate|Lava o tomate.`);
const NOVAS = linhas(`Alunos plantam árvores no parque|plantaram árvores|Parque ganha árvores novas
Turma faz uma horta na escola|fizeram uma horta|Nasce uma horta no pátio
Crianças limpam a praia|limparam a praia|Praia fica mais limpa
Escola abre uma biblioteca nova|abriram uma biblioteca|Há livros novos para todos
Alunos pintam um mural|pintaram um mural|Muro da escola ganha cor
Turma constrói casas para pássaros|construíram casas para pássaros|Pássaros ganham novos abrigos
Meninos organizam uma feira solidária|organizaram uma feira|Feira ajuda o canil
Alunos visitam os bombeiros|visitaram os bombeiros|Turma conhece o quartel
Turma cria um jornal|criaram um jornal|Há um jornal novo na escola
Crianças oferecem desenhos ao lar|ofereceram desenhos|Desenhos alegram os avós do lar`);
const lerInformar = [
  { n: 1, g(s) {
    const [sit, t] = s.um(TIPOS_TXT), outros = s.varios(Object.keys(SERVE).filter(x => x !== t), 2);
    return { ...s.mc(t, outros), q: `Queres ${sit}. Que texto é o melhor?`, porque: `${SERVE[t]}` };
  } },
  { n: 1, g(s) {
    const id = s.um(Object.keys(PARTES)), [k, desc, nm] = s.um(PARTES[id]);
    return { tipo: 'toca', q: s.um(PEDE)(Maius(NOMEDOC[id]), desc), visual: { v: 'foto', id }, certa: k, porque: `Pergunta: o que procuro? Aqui é ${nm}: ${desc}.` };
  } },
  { n: 1, g(s) {
    const [t, tx, local] = s.um(EVENTOS), d = s.um(DIAS), h = s.int(10, 18), qual = s.int(0, 2), visual = { v: 'cartaz', titulo: t, texto: tx, quando: `${nomeDia(d)}, às ${h} h`, onde: local, cor: s.int(0, 5) };
    const q = [['Onde vai ser? Escolhe o local.', local, EVENTOS.map(e => e[2]).filter(x => x !== local)], ['Em que dia vai ser?', nomeDia(d), DIAS.filter(x => x !== d).map(nomeDia)]];
    if (qual === 2) return { tipo: 'num', q: 'A que horas começa? Escreve só o número da hora.', visual, certa: h, unidade: 'horas', porque: `Procura os números no cartaz: a hora é ${h}.` };
    return { ...s.mc(q[qual][1], s.varios(q[qual][2], 2)), q: q[qual][0], visual, porque: `Procura a palavra ${qual ? '«Quando»' : '«Onde»'} no cartaz e lê o que está ao lado.` };
  } },
  { n: 2, g(s) {
    const lugar = s.um(['Piscina municipal', 'Biblioteca', 'Museu da vila', 'Parque de jogos', 'Ludoteca', 'Posto de turismo']), dias = s.varios(DIAS, 3), H = dias.map(() => [s.int(8, 11), s.int(16, 20)]), i = s.int(0, 2), qual = s.int(0, 2);
    const visual = { v: 'horario', titulo: lugar, cab: ['Dia', 'Abre', 'Fecha'], linhas: dias.map((d, k) => [d, `${H[k][0]}:00`, `${H[k][1]}:00`]) };
    if (qual === 2) { const n = H[i][1] - H[i][0]; return { tipo: 'num', q: `${Maius(NO(dias[i]))}, quantas horas está aberto?`, visual, certa: n, unidade: 'horas', porque: `Lê a linha e conta:\n${passos(`${H[i][1]} − ${H[i][0]} = ${n}`)}` }; }
    return { tipo: 'num', q: `A que horas ${qual ? 'fecha' : 'abre'} ${NO(dias[i])}? Escreve só o número da hora.`, visual, certa: H[i][qual], unidade: 'horas', porque: `Procura a linha «${dias[i]}» e a coluna «${qual ? 'Fecha' : 'Abre'}».` };
  } },
  { n: 2, g(s) {
    const [t, u1, p1, u2, p2, passo] = s.um(INGR), a = s.int(2, 8), b = s.int(2, 8), qual = s.sim(), q = qual ? b : a, nm = qual ? p2 : p1;
    const visual = { v: 'receita', titulo: t, ingredientes: [`${a} ${p1}`, `${b} ${p2}`], passos: [passo, 'Pede ajuda a um adulto.', 'Serve e partilha.'] };
    return { tipo: 'num', q: `Lê os ingredientes. Que número está antes de «${nm}»?`, visual, certa: q, porque: `Procura a lista «Ingredientes» e a linha com «${nm}»: são ${q}.` };
  } },
  { n: 2, g(s) {
    const c = crianca(s), outro = s.um([...RAPAZES, ...RAPARIGAS].filter(x => x !== c.n)), d = s.int(1, 28), mes = s.um(lista('março abril maio junho julho setembro')), h = s.int(14, 17), l = s.um(['jardim da minha casa', 'parque da vila', 'salão da junta', 'ludoteca', 'quinta dos avós']);
    const visual = { v: 'convite', para: `Olá, ${outro}!`, texto: 'Vem à minha festa de anos!', data: `${d} de ${mes}`, hora: `${h} h`, local: l, de: c.n }, qual = s.int(0, 2);
    if (qual === 0) return { tipo: 'escreve', q: 'Quem convida? Escreve o nome.', visual, certas: [c.n, c.o], porque: `Quem convida assina no fim do convite: ${c.n}.` };
    if (qual === 1) return { tipo: 'num', q: 'A que horas é a festa? Escreve só o número da hora.', visual, certa: h, unidade: 'horas', porque: `Procura «Hora» no convite e lê: ${h} h.` };
    return { ...s.mc(l, s.varios(['jardim da minha casa', 'parque da vila', 'salão da junta', 'ludoteca', 'quinta dos avós'].filter(x => x !== l), 2), 3), q: 'Onde é a festa?', visual, porque: 'Procura «Local» no convite e lê o sítio que está ao lado.' };
  } },
  { n: 2, g(s) {
    const c = crianca(s), t = s.um(['Vou mostrar-te o meu jardim.', 'Já sei andar de bicicleta.', 'Plantei um feijão.', 'O meu gato teve gatinhos.', 'Li um livro muito bom.', 'Fui ao museu com a turma.']), cid = s.um(CIDADES), [p, dd] = s.um([['Querido avô', 'Um abraço,'], ['Querida avó', 'Um beijinho,'], ['Querida tia', 'Até breve,'], ['Querido primo', 'Com saudades,']]), data = `${cid}, ${s.int(1, 28)} de ${s.um(lista('março abril maio junho outubro'))}`;
    return { tipo: 'ordena', q: 'Ordena as partes da carta, de cima para baixo.', visual: { v: 'foto', id: 'carta-partes' }, itens: [data, `${p},`, t, dd, c.n], porque: 'Primeiro o local e a data, depois a saudação, o texto, a despedida e a assinatura.' };
  } },
  { n: 2, g(s) {
    const i = s.int(0, NOVAS.length - 1), [tit, fez, alt] = NOVAS[i], d = s.um(DIAS.slice(0, 5)), ano = s.um(['1.º', '2.º', '3.º', '4.º']), o = s.varios(NOVAS.filter((_, k) => k !== i), 2);
    const visual = doc(`**${tit}**\n\nNa passada ${d}-feira, os alunos do ${ano} ano ${fez}.`, 'Notícia');
    if (s.sim()) return { ...s.mc(alt, o.map(x => x[2])), q: 'Que outro título serve para esta notícia?', visual, porque: 'Um bom título resume a notícia toda em poucas palavras.' };
    return { ...s.mc(`${ano} ano`, ['1.º', '2.º', '3.º', '4.º'].filter(x => x !== ano).map(x => x + ' ano')), q: 'Segundo a notícia, de que ano são os alunos?', visual, porque: 'Procura o primeiro parágrafo: diz quem, o quê e quando.' };
  } },
  { n: 3, g(s) {
    const [t, tx, local] = s.um(EVENTOS), p = s.int(1, 5), n = s.int(2, 5), c = crianca(s);
    return { tipo: 'num', q: `${Maius(c.o)} vai com mais ${n - 1} ${n > 2 ? 'pessoas' : 'pessoa'}. Quantos euros pagam ao todo?`, visual: { v: 'cartaz', titulo: t, texto: tx, onde: local, preco: `Bilhete: ${p} €`, cor: s.int(0, 5) }, certa: n * p, unidade: 'euros',
      porque: `São ${n} pessoas e cada bilhete custa ${p} €:\n${passos(Array(n).fill(p).join(' + ') + ` = ${n * p}`)}` };
  } },
  { n: 3, g(s) {
    const [t, u1, p1, u2, p2, passo] = s.um(INGR), a = s.int(1, 5), b = s.int(1, 5), base = s.um([2, 3, 4]), v = s.um([2, 3]), qual = s.sim(), x = qual ? b : a, nm = qual ? p2 : p1;
    return { tipo: 'num', q: `A receita é para ${base} pessoas. Queres para ${base * v} pessoas. Que número de «${nm}» precisas?`, visual: { v: 'receita', titulo: `${t} (${base} pessoas)`, ingredientes: [`${a} ${a > 1 ? p1 : u1}`, `${b} ${b > 1 ? p2 : u2}`], passos: [passo, 'Pede ajuda a um adulto.', 'Serve e partilha.'] }, certa: x * v, porque: `${base * v} pessoas é o ${v === 2 ? 'dobro' : 'triplo'} de ${base}. Junta ${Array(v).fill(x).join(' + ')} = ${x * v}.` };
  } },
];

/* ---------- revisão: sílabas ---------- */
// sílabas:posição da tónica (de 1)
const SIL = `pão:1 sol:1 mel:1 flor:1 mar:1 rei:1 cão:1 mãe:1 pai:1 luz:1 três:1 chá:1 nó:1 céu:1 mês:1
ga-to:1 li-vro:1 me-sa:1 bo-la:1 so-fá:2 ca-fé:2 a-nel:2 pa-pel:2 fu-nil:2 jar-dim:2 ba-lão:2 lá-pis:1 bi-cho:1 ni-nho:1 fo-lha:1 quei-jo:1 car-ro:1 os-so:1 pin-cel:2 u-va:1 lu-a:1 co-lher:2 por-ta:1 cha-ve:1 pei-xe:1 cai-xa:1 lei-te:1 ru-a:1 a-vó:2 a-ve:1 ma-çã:2 fei-jão:2 ar-roz:2
ja-ne-la:2 sa-pa-to:2 es-co-la:2 ca-dei-ra:2 bo-ne-ca:2 ca-va-lo:2 me-ni-no:2 ga-li-nha:2 a-be-lha:2 co-e-lho:2 gar-ra-fa:2 pás-sa-ro:1 mú-si-ca:1 mé-di-co:1 ár-vo-re:1 lâm-pa-da:1 sá-ba-do:1 pês-se-go:1 fá-bri-ca:1 má-qui-na:1 ó-cu-los:1 co-ra-ção:3 ca-ra-col:3 chu-vei-ro:2 pis-ci-na:2 mo-chi-la:2 to-ma-te:2 ba-na-na:2 pas-sei-o:2 es-tre-la:2 pé-ta-la:1 nú-me-ro:1 bús-so-la:1
cho-co-la-te:3 bor-bo-le-ta:3 com-pu-ta-dor:4 te-le-fo-ne:3 di-nos-sau-ro:3 re-lâm-pa-go:2 bi-ci-cle-ta:3 e-le-fan-te:3 a-bó-bo-ra:2 cro-co-di-lo:3 pa-pa-gai-o:3 fo-gue-tão:3 te-le-vi-são:4`.split(/\s+/).map(x => { const [w, t] = x.split(':'), l = w.split('-'); return { w: inteira(w), l, t: +t }; });
const NSIL = n => n === 1 ? 'monossílabo' : n === 2 ? 'dissílabo' : n === 3 ? 'trissílabo' : 'polissílabo';
const CLASSE = x => ['aguda', 'grave', 'esdrúxula'][x.l.length - x.t];
const POLI = SIL.filter(x => x.l.length > 1);
const vogalSo = x => /^[aeiouáéíóúâêôãõà]$/.test(x);
/** Cortes certos no fim da linha: entre sílabas e sem deixar uma vogal sozinha. */
const cortes = x => x.l.slice(1).map((_, i) => [x.l.slice(0, i + 1).join(''), x.l.slice(i + 1).join('')]).filter(([a, b]) => !vogalSo(a) && !vogalSo(b));
const corta = ([a, b]) => `${a}-|${b}`;
const bons = x => new Set(cortes(x).map(corta));
/** Cortes errados: a meio de uma sílaba ou com uma vogal sozinha. */
const maus = x => [...x.w].slice(1).map((_, i) => [x.w.slice(0, i + 1), x.w.slice(i + 1)]).map(corta).filter(c => !bons(x).has(c));
const sil = x => ({ v: 'silabas', p: x.l });

const revSilabas = [
  { n: 1, g(s) {
    const x = s.um(SIL);
    return { tipo: 'num', q: 'Quantas sílabas tem a palavra da figura?', visual: { v: 'doc', titulo: 'Palavra', texto: `**${x.w}**`, fonte: 'Texto da EscolaPlay' }, certa: x.l.length, unidade: 'sílabas', porque: `Diz a palavra em voz alta e bate uma palma por sílaba: ${x.l.join('-')}.` };
  } },
  { n: 1, g(s) {
    const x = s.um(SIL), n = x.l.length;
    return { ...s.mc(NSIL(n), ['monossílabo', 'dissílabo', 'trissílabo', 'polissílabo']), q: `Que nome tem a palavra «${x.w}» pelo número de sílabas?`, visual: sil(x), porque: `Conta as sílabas: ${x.l.join('-')}. São ${n}: ${NSIL(n)}.` };
  } },
  { n: 1, g(s) {
    const x = s.um(POLI.filter(x => x.l.length > 2));
    return { tipo: 'toca', q: `Toca na sílaba tónica de «${x.w}».`, visual: sil(x), certa: 's' + x.t, porque: `Chama a palavra ao longe e estica a sílaba forte: «${x.l[x.t - 1]}».` };
  } },
  { n: 1, g(s) {
    const l = [1, 2, 3, 4].map(n => s.um(SIL.filter(x => x.l.length === n))), nomes = ['uma', 'duas', 'três', 'quatro'];
    return { tipo: 'pares', q: 'Liga cada palavra ao número de sílabas.', pares: s.baralha(l.map((x, i) => [x.w, nomes[i]])), porque: `Conta com palmas: ${l.map(x => x.l.join('-')).join('; ')}.` };
  } },
  { n: 2, g(s) {
    const x = s.um(POLI), c = CLASSE(x);
    return { tipo: 'mc', q: `«${Maius(x.w)}» é uma palavra…`, visual: sil(x), ops: ['aguda', 'grave', 'esdrúxula'], certa: ['aguda', 'grave', 'esdrúxula'].indexOf(c), porque: `A tónica é «${x.l[x.t - 1]}». Conta do fim: é a ${['última', 'penúltima', 'antepenúltima'][x.l.length - x.t]}, por isso é ${c}.` };
  } },
  { n: 2, g(s) {
    const g = ['aguda', 'grave', 'esdrúxula'].map(c => s.varios(POLI.filter(x => CLASSE(x) === c), 2));
    return { tipo: 'grupos', q: 'Arruma as palavras pela posição da tónica.', grupos: ['Aguda', 'Grave', 'Esdrúxula'], itens: s.baralha(g.flatMap((l, i) => l.map(x => [x.w, i]))), porque: `Chama cada palavra e conta do fim: ${g.map(l => l[0].l.join('-')).join(', ')}.` };
  } },
  { n: 2, g(s) {
    const x = s.um(POLI.filter(x => cortes(x).length && x.w.length > 3)), c = corta(s.um(cortes(x)));
    return { ...s.mc(c, s.varios(maus(x), 3), 3), q: `Como podes mudar de linha a palavra «${x.w}»?`, visual: sil(x), porque: `Corta entre sílabas (${x.l.join('-')}) e não deixes uma vogal sozinha.` };
  } },
  { n: 2, g(s) {
    const x = s.um(POLI.filter(x => x.w.length > 2)), certo = s.sim() && cortes(x).length, c = certo ? s.um(cortes(x)) : s.um(maus(x).map(m => m.split('-|')));
    return { tipo: 'vf', q: 'Este corte está certo.', visual: doc(`${c[0]}-\n${c[1]}`, 'No caderno'), certa: !!certo, porque: certo ? `O corte fica entre sílabas: ${x.l.join('-')}.` : `Não se corta assim. Divide: ${x.l.join('-')}. Nunca deixes uma vogal sozinha.` };
  } },
  { n: 3, g(s) {
    const x = s.um(POLI);
    return { tipo: 'escreve', q: `Divide «${x.w}» em sílabas, com hífenes.`, visual: { v: 'comoSeFaz', titulo: 'Dividir', passos: ['Diz a palavra em voz alta.', 'Bate uma palma por sílaba.', 'ch, lh, nh ficam juntos; rr e ss separam-se.'] }, certas: [x.l.join('-')], porque: `Diz a palavra e conta: ${x.l.join('-')}.` };
  } },
  { n: 3, g(s) {
    const pode = s.varios(POLI.filter(x => cortes(x).length), 3), nao = s.varios(SIL.filter(x => !cortes(x).length), 3);
    return { tipo: 'grupos', q: 'Que palavras se podem cortar no fim da linha?', grupos: ['Pode', 'Não pode'], itens: s.baralha([...pode.map(x => [x.w, 0]), ...nao.map(x => [x.w, 1])]), porque: `Uma sílaba não se corta, e não se deixa uma vogal sozinha: «${nao[0].w}» passa inteira.` };
  } },
];

/* ---------- revisão: poema e banda desenhada ---------- */
// par de versos que rimam: verso|verso
const PARES_V = linhas(`O gato dorme no chão,|sonha com um grande pão.
Abri a minha janela,|vi a lua amarela.
O menino foi ao mar,|molhou os pés a brincar.
No jardim nasceu a flor,|com o sol ganhou mais cor.
O gato achou um sapato|e dormiu lá no meio do mato.
Brilha alto o grande sol,|sobe a haste o caracol.
Sai a lua sobre a rua,|ilumina a pedra nua.
O pato comeu do prato,|depois fugiu para o mato.
Voa o pombo pelo ar,|vai no telhado pousar.
O passarinho faz o ninho|num ramo do nosso caminho.
Sopra o vento sem parar,|leva as folhas a dançar.
O rio corre gelado,|passa ao lado do prado.
A rã salta no charco|e passa por baixo do barco.
O avô traz o chapéu,|olha as nuvens lá no céu.
A menina leva a bola|no caminho para a escola.
Chove muito no quintal,|molha a roupa no estendal.`);
const poema = (s, pares = 2, junto = false) => { const l = s.varios(PARES_V, pares); return { l, versos: junto ? l.flat() : l.flatMap((p, i) => i ? ['', ...p] : p) }; };
const verso = versos => ({ v: 'verso', versos });
const NOMEEST = ['dístico', 'terceto', 'quadra', 'quintilha', 'sextilha'];
// estrofes inteiras de 3 a 6 versos (as de 2 estão em PARES_V)
const ESTROFES = {
  3: [['A nuvem veio devagar,', 'pousou sobre o moinho', 'e deu água ao caminho.'], ['Era uma vez um gato', 'que dormia num sapato', 'e sonhava com um rato.'], ['O vento bateu à porta,', 'entrou sem pedir licença', 'e foi dormir para a horta.']],
  4: [['A nuvem veio devagar', 'e pousou sobre o moinho.', 'Trazia água para dar', 'e regou todo o caminho.'], ['A lua subiu ao monte', 'com um vestido de prata', 'e deixou cair na fonte', 'uma estrela de lata.']],
  5: [['O meu barco de papel', 'foi à água no ribeiro.', 'Levava um grão de mel', 'e um sapo marinheiro', 'que cantava o dia inteiro.'], ['A nuvem veio devagar', 'e pousou sobre o moinho.', 'Trazia água para dar,', 'regou todo o caminho', 'e molhou o passarinho.']],
  6: [['A nuvem veio devagar', 'e pousou sobre o moinho.', 'Trazia água para dar', 'e regou todo o caminho.', 'Depois o sol quis brilhar', 'e secou o passarinho.'], ['Na janela do padeiro', 'mora um pardal cantador.', 'Acorda o bairro inteiro', 'com cantigas de amor', 'e à noite, bem ligeiro,', 'dorme dentro de uma flor.']],
};
const FECHOS = ['E assim acaba a cantiga.', 'Quem quiser que conte outra.', 'Foi assim que aconteceu.'];
// palavra final|rima|não rima|não rima
const RIMAS = linhas(`panela|janela|limoeiro|pão
chão|pão|panela|sol
mar|brincar|areia|onda
flor|cor|folha|jardim
gato|sapato|galo|gaveta
sol|caracol|sombra|lua
lua|rua|nuvem|luz
dente|contente|dentista|pasta
ninho|caminho|ninhada|ramo
balão|mão|bola|festa
jardim|assim|jarra|relva
vento|momento|ventoinha|chuva
pato|prato|pata|lago
rio|frio|riacho|ponte
mesa|princesa|meta|cadeira
amarelo|martelo|amora|cor
chapéu|céu|chave|vento
dia|alegria|dedo|noite
bola|escola|bolo|campo
quintal|estendal|quinta|horta`);
const BDS = linhas(`Num dia de vento…|parque|Segura o fio!|Está a fugir!|CRAC!|Fazemos outro?|Um azul…
No sábado de manhã…|praia|Olha o balde!|A onda vem aí!|SPLASH!|Vamos secar-nos?|Que frio…
Depois do almoço…|casa|Fizeste o bolo?|Não mexas no forno!|PIM!|Já podemos provar?|Cheira tão bem…
À tardinha…|rua|Atenção ao cão.|Ele vem a correr!|AU AU!|Só queria brincar.|Que susto…
Numa manhã de chuva…|rua|Abre o guarda-chuva.|Vem uma poça!|CHAP!|Estás encharcado!|Que azar…
No recreio…|parque|Passa a bola.|Cuidado com a janela!|PUM!|Vamos pedir desculpa?|E agora…
Antes de dormir…|casa|Ouviste um barulho?|Está alguém ali!|TOC TOC!|Era o gato.|Que alívio…
No campo…|parque|Que maçãs tão altas!|A escada abana!|TRUZ!|Apanhámos três.|E a quarta…
Na piscina…|praia|Vou mergulhar.|Espera, há um pato!|PLOF!|Ele nada melhor que tu.|Talvez sim…
Na cozinha…|casa|Segura na tigela.|Vai cair a farinha!|PUF!|Parecemos fantasmas!|Que branco…`);
const bd = s => {
  const [leg, cena, f1, f2, ono, f3, f4] = s.um(BDS);
  return { leg, f1, f2, ono, f3, f4, visual: { v: 'bd', vinhetas: [{ legenda: leg, cena, fala: [f1] }, { cena, fala: ['', f2], tipo: ['fala', 'grito'] }, { cena, ono }, { legenda: 'Mais tarde.', cena: 'casa', fala: [f3, f4], tipo: ['fala', 'pensa'] }] } };
};
const POEMA_BD = [['verso', 0], ['estrofe', 0], ['rima', 0], ['quadra', 0], ['dístico', 0], ['terceto', 0], ['vinheta', 1], ['balão', 1], ['legenda', 1], ['tira', 1], ['prancha', 1], ['onomatopeia', 1]];
const PARTE = { balao: ['balão de fala', 'Tem um bico que aponta para quem fala.'], pensamento: ['balão de pensamento', 'Tem bolinhas em vez de bico.'], grito: ['balão de grito', 'Tem o contorno aos bicos.'], legenda: ['legenda', 'É o retângulo do narrador.'], onomatopeia: ['palavra que imita um som', 'Imita um som: é a onomatopeia.'], vinheta: ['vinheta', 'É cada quadradinho da história.'] };
const revPoema = [
  { n: 1, g(s) {
    const p = poema(s, s.int(1, 3)), n = p.l.length * 2;
    const versos = s.sim(.3) ? [...p.versos, '', s.um(FECHOS)] : p.versos, v = versos.filter(Boolean).length;
    return { tipo: 'num', q: s.um(['Quantos versos tem este poema?', 'Conta os versos. Quantos são?']), visual: verso(versos), certa: v, unidade: 'versos', porque: `Cada linha escrita é um verso e o espaço em branco não conta. São ${v}.` };
  } },
  { n: 1, g(s) {
    const n = s.int(2, 6), v = s.um(n === 2 ? PARES_V : ESTROFES[n]);
    return { ...s.mc(NOMEEST[n - 2], NOMEEST), q: s.um(['Que nome tem esta estrofe?', 'Como se chama uma estrofe assim?']), visual: verso(v), porque: `Conta os versos: são ${n}. A estrofe de ${n} versos chama-se ${NOMEEST[n - 2]}.` };
  } },
  { n: 1, g(s) {
    const b = bd(s), k = s.um(Object.keys(PARTE)), [n, d] = PARTE[k];
    return { tipo: 'toca', q: `Toca ${k === 'onomatopeia' ? 'na' : k === 'legenda' || k === 'vinheta' ? 'numa' : 'num'} ${n}.`.replace('Toca numa legenda', 'Toca na legenda'), visual: b.visual, certa: k, porque: `${d} Procura essa parte nos quadradinhos.` };
  } },
  { n: 2, g(s) {
    const [a, c, x, y] = s.um(RIMAS);
    return { ...s.mc(c, [x, y], 3), q: `Que palavra rima com «${a}»?`, visual: verso(['O meu verso acaba assim:', `«${a}».`]), porque: `Diz em voz alta: «${a}» e «${c}» acabam com o mesmo som.` };
  } },
  { n: 2, g(s) {
    const p = poema(s, s.int(1, 3), s.sim()), v = p.versos, est = v.filter(x => !x).length + 1, afirma = s.int(1, 3);
    return { tipo: 'vf', q: `Este poema tem ${['uma estrofe', 'duas estrofes', 'três estrofes'][afirma - 1]}.`, visual: verso(v), certa: est === afirma, porque: `O espaço em branco separa as estrofes. Aqui há ${est}.` };
  } },
  { n: 2, g(s) {
    const p = poema(s, 2), [a, b] = p.l, fim = x => x.split(' ').at(-1).replace(/[.,!?]/g, ''), [x, y] = [fim(a[0]), fim(b[0])], [c, d] = [fim(a[1]), fim(b[1])];
    return { tipo: 'lacunas', q: 'Completa com as palavras do poema que rimam.', visual: verso(p.versos), frase: `«${x}» rima com ___ e «${y}» rima com ___.`, certas: [c, d], banco: s.baralha([c, d, a[0].split(' ')[1], b[0].split(' ')[1]]), porque: 'Olha para o fim dos versos: cada par acaba com o mesmo som.' };
  } },
  { n: 2, g(s) {
    const b = bd(s), qual = s.int(0, 2), c = [['O que grita a personagem?', b.f2, [b.f1, b.f3]], ['Que onomatopeia aparece?', b.ono, s.varios(['CRAC!', 'SPLASH!', 'PIM!', 'AU AU!', 'CHAP!', 'PUM!', 'TOC TOC!', 'PLOF!'].filter(x => x !== b.ono), 2)], ['Que diz a primeira legenda?', b.leg, ['Mais tarde.', b.f1]]][qual];
    return { ...s.mc(c[1], c[2], 3), q: c[0], visual: b.visual, porque: ['O grito está no balão com o contorno aos bicos.', 'A onomatopeia imita um som e está escrita na vinheta.', 'A legenda é o retângulo do narrador, no topo da vinheta.'][qual] };
  } },
  { n: 2, g(s) {
    const l = [...s.varios(POEMA_BD.filter(x => !x[1]), 3), ...s.varios(POEMA_BD.filter(x => x[1]), 3)];
    return { tipo: 'grupos', q: 'É de um poema ou de uma banda desenhada?', grupos: ['Poema', 'Banda desenhada'], itens: s.baralha(l), porque: 'Verso, estrofe e rima são do poema. Vinheta, balão, legenda e tira são da banda desenhada.' };
  } },
  { n: 3, g(s) {
    const t = s.int(2, 5), v = s.int(2, 5), inv = s.sim();
    if (inv) return { tipo: 'num', q: `Uma prancha tem ${t * v} vinhetas em tiras de ${v}. Quantas tiras tem?`, visual: { v: 'matriz', l: t, c: v }, certa: t, unidade: 'tiras', porque: `Cada tira é uma fila com ${v} vinhetas. ${t} filas de ${v} são ${t * v}.` };
    return { tipo: 'num', q: `Quantas vinhetas tem uma prancha com ${t} tiras de ${v} vinhetas?`, visual: { v: 'matriz', l: t, c: v }, certa: t * v, unidade: 'vinhetas', porque: `Cada tira é uma fila:\n${passos(Array(t).fill(v).join(' + ') + ` = ${t * v}`)}` };
  } },
  { n: 3, g(s) {
    const b = bd(s), fora = s.int(0, 4);
    return { tipo: 'ordena', q: 'Ordena o que acontece na banda desenhada.', visual: b.visual, itens: [`«${b.f1}»`, `«${b.f2}»`, `Ouve-se ${b.ono}`, `«${b.f3}»`].filter((_, i) => i !== fora), porque: 'Lê os quadradinhos da esquerda para a direita e de cima para baixo.' };
  } },
];

export default {
  'nomes-determinantes': nomesDeterminantes,
  adjetivos,
  verbos,
  ortografia,
  'familia-palavras': familia,
  'ler-historias': lerHistorias,
  'escrever-historias': escrever,
  'ler-informar': lerInformar,
  'pontuacao-dialogo': pontuacao,
  'adverbios-quantificadores': adverbios,
  'rev-silabas': revSilabas,
  'rev-poema-bd': revPoema,
};
