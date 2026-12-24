// Treino infinito de Inglês, 3.º ano. s: sorteios de app/nucleo/dado.js.

const G = (n, g) => ({ n, g });
const EN = (e) => ({ voz: 'en', ...e });
const maius = t => t[0].toUpperCase() + t.slice(1);
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'];
const tab = (cab, linhas) => ({ v: 'tabela', cab, linhas });
const objs = lista => ({ v: 'objetos', lista });
const obj = id => ({ v: 'objeto', id });
/** Separar em grupos: banco [[item, grupo]], com pelo menos um item de cada grupo. */
function grupos(s, q, gs, banco, k, porque, visual) {
  const um = gs.map((_, g) => s.um(banco.filter(x => x[1] === g))), resto = s.varios(banco.filter(x => !um.includes(x)), k - um.length);
  return { tipo: 'grupos', q, grupos: gs, itens: s.baralha([...um, ...resto]), porque, ...(visual ? { visual } : {}) };
}
const RAPAZ = ['Tom', 'Ben', 'Max', 'Leo', 'Rui', 'Dinis'], RAPARIGA = ['Mia', 'Lucy', 'Emma', 'Yara', 'Ana', 'Inês'];

/** «o Tom», «a Mia»: o nome com o artigo. */
const oa = n => (/^(Tom|Ben|Max|Leo|Rui|Dinis|Jack|Sam|Paul|Luke|Adam)$/.test(n) ? 'o ' : 'a ') + n;
const Oa = n => maius(oa(n)), da = n => 'd' + oa(n);

/* ——— home ——— */
const DIV = { kitchen: ['kitchen', 'cozinha'], 'living-room': ['living room', 'sala'], bathroom: ['bathroom', 'casa de banho'], bedroom: ['bedroom', 'quarto'], garden: ['garden', 'jardim'], garage: ['garage', 'garagem'] };
const casa = (mais = {}) => ({ v: 'foto', id: 'casa-divisoes', lg: 'en', rot: Object.fromEntries(Object.entries(DIV).map(([k, v]) => [k, v[0]])), ...mais });
const PT = { bed: ['bed', 'cama', 'beds'], desk: ['desk', 'secretária', 'desks'], chair: ['chair', 'cadeira', 'chairs'], lamp: ['lamp', 'candeeiro', 'lamps'], bookcase: ['bookcase', 'estante', 'bookcases'], window: ['window', 'janela', 'windows'], sofa: ['sofa', 'sofá', 'sofas'], table: ['table', 'mesa', 'tables'], tv: ['TV', 'televisão', 'TVs'], door: ['door', 'porta', 'doors'], wardrobe: ['wardrobe', 'roupeiro', 'wardrobes'], cupboard: ['cupboard', 'armário', 'cupboards'], cooker: ['cooker', 'fogão', 'cookers'], fridge: ['fridge', 'frigorífico', 'fridges'], bath: ['bath', 'banheira', 'baths'], shower: ['shower', 'duche', 'showers'], toilet: ['toilet', 'sanita', 'toilets'], mirror: ['mirror', 'espelho', 'mirrors'] };
const NA_DIV = { kitchen: ['cooker', 'fridge', 'table', 'chair', 'cupboard', 'window'], bathroom: ['bath', 'shower', 'toilet', 'mirror', 'window'], bedroom: ['bed', 'wardrobe', 'desk', 'chair', 'lamp', 'bookcase'], 'living-room': ['sofa', 'table', 'tv', 'lamp', 'bookcase', 'chair'] };
const CLARO = [['cooker', 'kitchen'], ['fridge', 'kitchen'], ['bath', 'bathroom'], ['shower', 'bathroom'], ['toilet', 'bathroom'], ['bed', 'bedroom'], ['wardrobe', 'bedroom'], ['sofa', 'living-room']];
const PISTAS_DIV = [['You cook here.', 'kitchen', 'É aqui que se cozinha. A cozinha diz-se **kitchen**.'], ['You sleep here.', 'bedroom', 'É aqui que se dorme. O quarto diz-se **bedroom**.'], ['You have a shower here.', 'bathroom', 'Tomas duche aqui: é a **bathroom**.'], ['You watch TV on the sofa here.', 'living-room', 'Vês televisão no sofá: é a **living room**.'], ['The flowers are here.', 'garden', 'As flores estão no jardim: **garden**.'], ['The car is here.', 'garage', 'O carro fica na garagem: **garage**.']];
const quantos = (n, k) => `${NUM[n] === 'one' ? 'a' : NUM[n]} ${n === 1 ? PT[k][0] : PT[k][2]}`;
const hak = n => n === 1 ? 'There is' : 'There are';
const POS = { in: ['in the box', 'dentro da caixa'], on: ['on the box', 'em cima da caixa'], under: ['under the table', 'debaixo da mesa'], nextto: ['next to the box', 'ao lado da caixa'] };
const GATOS = ['Tom', 'Milo', 'Luna', 'Nina', 'Max', 'Mimi'];

const home = [
  G(1, s => { if (s.sim()) { const [f, k, porque] = s.um(PISTAS_DIV); return EN({ tipo: 'toca', q: s.um(['Ouve e toca na divisão certa.', 'Onde é? Ouve e toca.']), ouvir: f, visual: casa(), certa: k, porque }); }
    const [o, k] = s.um(CLARO); return EN({ tipo: 'toca', q: s.um([`Where is the **${PT[o][0]}**? Toca na divisão certa.`, `Toca na divisão onde está: **${PT[o][0]}**.`, `${Oa(s.um(RAPAZ))} procura: **${PT[o][0]}**. Toca na divisão certa.`]), visual: casa(), certa: k, porque: `**${maius(PT[o][0])}** é ${PT[o][1]}. Fica na **${DIV[k][0]}**, ${DIV[k][1]}.` }); }),
  G(1, s => { const ks = s.varios(['kitchen', 'bathroom', 'bedroom'], 3), so = { kitchen: ['cooker', 'fridge'], bathroom: ['bath', 'shower', 'toilet'], bedroom: ['bed', 'wardrobe'] }, banco = ks.flatMap((k, g) => so[k].map(o => ['img:' + o, g]));
    return EN(grupos(s, s.um(['Em que divisão fica cada coisa?', 'Arruma a casa: cada coisa na sua divisão.', 'Where does it go? Arruma cada coisa.']), ks.map(k => maius(DIV[k][0])), banco, 5, '**Kitchen** é a cozinha, **bathroom** a casa de banho e **bedroom** o quarto.')); }),
  G(2, s => { const [a, b, c] = s.varios(['bed', 'chair', 'lamp', 'table', 'sofa', 'window', 'door', 'desk'], 3), n = [s.int(1, 5), s.int(1, 5), s.int(1, 4)];
    return EN({ tipo: 'num', q: `How many ${PT[a][2]} are there?`, visual: objs(s.baralha([[a, n[0]], [b, n[1]], [c, n[2]]])), certa: n[0], porque: `A pergunta é «quantos objetos destes há?». Conta só os **${PT[a][2]}** (${PT[a][1]}): são ${n[0]}, **${NUM[n[0]]}**.` }); }),
  G(2, s => { const [a, b] = s.varios(['bed', 'chair', 'lamp', 'table', 'sofa', 'window', 'door', 'desk', 'mirror', 'wardrobe'], 2), n = s.int(2, 4), um = s.sim(), l = um ? [[a, 1], [b, n]] : [[a, n], [b, 1]];
    return EN({ tipo: 'lacunas', q: 'Completa com *There is* ou *There are*.', visual: objs(l), frase: `___ ${quantos(l[0][1], a)}. ___ ${quantos(l[1][1], b)}.`, certas: [hak(l[0][1]), hak(l[1][1])], banco: ['There is', 'There are', 'This are', 'They is'], porque: 'Uma coisa pede **There is**. Duas ou mais pedem **There are**, e o nome ganha **s**.' }); }),
  G(2, s => { const p = s.um(Object.keys(POS)), g = s.um(GATOS), frase = x => `${g} is ${POS[x][0]}.`;
    return EN({ ...s.mc(frase(p), Object.keys(POS).filter(x => x !== p).map(frase)), q: `This is ${g}, the cat. Where is ${g}?`, visual: { v: 'preposicoes', pos: p }, porque: `O gato está ${POS[p][1]}: **${p === 'nextto' ? 'next to' : p}**. ${p === 'under' ? '**On** seria em cima.' : '**Under** é debaixo.'}` }); }),
  G(3, s => { const k = s.um(Object.keys(NA_DIV)), o = s.um(NA_DIV[k].filter(x => !['cooker', 'fridge', 'bath', 'toilet', 'shower'].includes(x))), n = s.int(1, 3);
    return EN({ tipo: 'ordena', q: `Constrói a frase: «Há ${n === 1 ? (/^(cama|secretária|cadeira|estante|janela|mesa|televisão|porta)$/.test(PT[o][1]) ? 'uma' : 'um') : n === 2 ? (/^(cama|secretária|cadeira|estante|janela|mesa|televisão|porta)$/.test(PT[o][1]) ? 'duas' : 'dois') : 'três'} ${n === 1 ? PT[o][1] : PT[o][1] === 'televisão' ? 'televisões' : PT[o][1] + 's'} ${k === 'kitchen' || k === 'living-room' || k === 'bathroom' ? 'na' : 'no'} ${DIV[k][1]}.»`, visual: objs([[o, n]]), itens: [hak(n), quantos(n, o), 'in the', DIV[k][0] + '.'], porque: `Começa por **${hak(n)}**, diz o que há e só no fim onde está: **in the ${DIV[k][0]}**.` }); }),
  G(3, s => { const o = s.um(['bed', 'chair', 'lamp', 'table', 'sofa', 'window', 'door', 'desk']), n = s.int(1, 4), erro = s.um(['nada', 'verbo', 'numero']), m = erro === 'numero' ? (n === 4 ? 3 : n + 1) : n;
    const frase = `${erro === 'verbo' ? (n === 1 ? 'There are' : 'There is') : hak(m)} ${quantos(m, o)}.`;
    return EN({ tipo: 'vf', q: `Olha para a figura. A frase está certa? «${frase}»`, visual: objs([[o, n]]), certa: erro === 'nada', porque: `Na figura há ${n}. A frase certa é **${hak(n)} ${quantos(n, o)}.** Vê o número e o verbo.` }); }),
  G(3, s => { const [a, b] = s.varios(['bed', 'chair', 'lamp', 'table', 'sofa', 'window', 'door', 'desk'], 2), n = s.int(2, 4), certas = [`There is ${quantos(1, a)}.`, `There are ${quantos(n, b)}.`], erradas = [`There are ${quantos(n, a)}.`, `There is ${quantos(n, b)}.`];
    const ops = s.baralha([...certas, ...erradas]); return EN({ tipo: 'multi', q: 'Olha. Quais são as duas frases certas?', visual: objs(s.baralha([[a, 1], [b, n]])), ops, certas: certas.map(x => ops.indexOf(x)).sort(), porque: `Há um só **${PT[a][0]}**: **There is**. Há ${NUM[n]} **${PT[b][2]}**: **There are**.` }); }),
];

/* ——— family ——— */
const PARTES = ['grandfather', 'grandmother', 'father', 'mother', 'brother', 'sister', 'baby'];
const fam = (mais = {}) => ({ v: 'foto', id: 'familia', lg: 'en', so: PARTES, rot: Object.fromEntries(PARTES.map(k => [k, k])), ...mais });
const HOMENS = ['Jack', 'Sam', 'Paul', 'Max', 'Leo', 'Tom', 'Luke', 'Adam'], MULHERES = ['Rose', 'Amy', 'Kate', 'Lucy', 'Mia', 'Emma', 'Anna', 'Lily'];
/** Árvore com nomes sorteados e o parentesco de cada um em relação ao «eu». */
function arvore(s) {
  const h = s.varios(HOMENS, 4), m = s.varios(MULHERES, 5), pessoas = { avo: [h[0], 'm'], ava: [m[0], 'f'], tio: [h[1], 'm'], tia: [m[1], 'f'], pai: [h[2], 'm'], mae: [m[2], 'f'], prima: [m[3], 'f'], eu: [h[3], 'm'], irma: [m[4], 'f'] };
  return { v: { v: 'arvoreFamilia', lg: 'en', pessoas }, eu: h[3], rel: [['avo', h[0], 'grandfather', 'He', 'o pai do pai'], ['ava', m[0], 'grandmother', 'She', 'a mãe do pai'], ['pai', h[2], 'father', 'He', 'o pai'], ['mae', m[2], 'mother', 'She', 'a mãe'], ['irma', m[4], 'sister', 'She', 'a irmã, com os mesmos pais'], ['prima', m[3], 'cousin', 'She', 'a filha dos tios']] };
}
const QUEM = [
  ['grandfather', ['This is my grandfather.', 'He is old. He is my grandfather.', 'He is my father\'s father and my grandfather.']],
  ['grandmother', ['This is my grandmother.', 'She is old. She is my grandmother.', 'I love my grandmother.']],
  ['father', ['This is my father.', 'He is my father. He has got short hair.', 'Look! My father is tall.']],
  ['mother', ['This is my mother.', 'She is my mother. She has got long hair.', 'Look! My mother is here.']],
  ['brother', ['This is my brother.', 'He is young. He is my brother.', 'My brother can run.']],
  ['sister', ['This is my sister.', 'She is young. She is my sister.', 'My sister can sing.']],
  ['baby', ['This is the baby.', 'The baby is very young.', 'Look at the little baby!']],
];
// o que a imagem da família mostra bem
const CAB = { father: 'short', mother: 'long', brother: 'short' }, IDADE = { grandfather: 'old', grandmother: 'old', brother: 'young', sister: 'young' };
const SEXO = { grandfather: 'He', grandmother: 'She', father: 'He', mother: 'She', brother: 'He', sister: 'She' };
const EM_PT = { grandfather: 'o avô', grandmother: 'a avó', father: 'o pai', mother: 'a mãe', brother: 'o irmão', sister: 'a irmã', baby: 'o bebé' };

const family = [
  G(1, s => { const [k, l] = s.um(QUEM); return EN({ tipo: 'toca', q: `${Oa(s.um([...RAPAZ, ...RAPARIGA]))} fala de alguém da família. Ouve e toca nessa pessoa.`, ouvir: s.um(l), visual: fam(), certa: k, porque: `**${maius(k)}** é ${EM_PT[k]}. Procura essa pessoa na árvore.` }); }),
  G(1, s => grupos(s, s.um(['Falas com *He* ou com *She*?', '*He* ou *She*? Arruma as pessoas.']), ['He', 'She'], [...Object.entries(SEXO).map(([k, v]) => [k, v === 'He' ? 0 : 1])], 5, '**He** é para homens e rapazes. **She** é para mulheres e raparigas.', fam({ nomes: false }))),
  G(1, s => { const a = arvore(s), [, nome, en, , porque] = s.um(a.rel);
    return EN({ ...s.mc(en, s.baralha(a.rel.map(x => x[2]))), q: `O ${a.eu} é o «eu» da árvore. Para ele, quem é ${oa(nome)}?`, visual: a.v, porque: `Segue as linhas da árvore: ${oa(nome)} é ${porque}. Em inglês diz-se **${en}**.` }); }),
  G(2, s => { const a = arvore(s), [k, nome, en, he] = s.um(a.rel);
    return EN({ tipo: 'lacunas', q: `${Oa(a.eu)} apresenta ${oa(nome)}. Completa.`, visual: { ...a.v, nomes: [k, 'eu'] }, frase: `This is ${nome}. ___ is my ___.`, certas: [he, en], banco: [he, en, he === 'He' ? 'She' : 'He', s.um(a.rel.filter(x => x[2] !== en))[2]], porque: `Para ${he === 'He' ? 'um homem ou rapaz' : 'uma mulher ou rapariga'} usa **${he}**. Na árvore, ${oa(nome)} é **${en}**.` }); }),
  G(2, s => { const a = s.um(RAPAZ), b = s.um(RAPARIGA), alto = s.sim(), h = s.int(17, 19) * 10, l = s.int(11, 13) * 10, va = alto ? h : l, vb = alto ? l : h, pede = s.um(['tall', 'short']), quem = (pede === 'tall') === (va > vb) ? a : b;
    return EN({ ...s.mc(quem, [a, b], 2), q: `Who is ${pede}?`, visual: { v: 'comparativo', u: 'cm', lista: s.baralha([[a, va, '', 'curto'], [b, vb, '', 'comprido']]) }, porque: `**${maius(pede)}** quer dizer ${pede === 'tall' ? 'alto' : 'baixo'}. ${Oa(quem)} tem ${quem === a ? va : vb} cm.` }); }),
  G(2, s => { const m = s.um(['apresenta', 'cabelo', 'idade']), k = s.um(m === 'cabelo' ? Object.keys(CAB) : m === 'idade' ? Object.keys(IDADE) : PARTES.filter(x => x !== 'baby')), he = SEXO[k], cab = CAB[k];
    if (m === 'idade') return EN({ tipo: 'ordena', q: `Diz a idade da pessoa com «?»: ${IDADE[k] === 'old' ? 'idosa' : 'jovem'}.`, visual: fam({ alvo: k }), itens: [he, 'is', IDADE[k] + '.'], porque: `É ${EM_PT[k]}, por isso **${he}**. Para a idade usa-se **is**: **old** é idoso e **young** é jovem.` });
    return EN({ tipo: 'ordena', q: m === 'apresenta' ? 'Apresenta a pessoa com «?».' : `Diz o cabelo da pessoa com «?»: ${cab === 'long' ? 'comprido' : 'curto'}.`, visual: fam({ alvo: k }), itens: m === 'apresenta' ? ['This', 'is', 'my', k + '.'] : [he, 'has got', cab, 'hair.'], porque: m === 'apresenta' ? 'Para apresentar alguém começa por **This is my** e acaba na pessoa.' : `É ${EM_PT[k]}, por isso **${he}**. Em inglês, **${cab}** vem antes de **hair**.` }); }),
  G(3, s => { const nomes = s.varios([...RAPAZ, ...RAPARIGA], 3), l = s.varios([['young', 'long'], ['young', 'short'], ['old', 'long'], ['old', 'short']], 3), i = s.int(0, 2), [id, c] = l[i];
    return EN({ ...s.mc(nomes[i], nomes), q: `Who is ${id} and has got ${c} hair?`, visual: tab(['Name', 'Age', 'Hair'], l.map((x, j) => [nomes[j], ...x])), porque: `Precisas das duas pistas: **${id}** (${id === 'old' ? 'idoso' : 'jovem'}) e **${c} hair** (cabelo ${c === 'long' ? 'comprido' : 'curto'}).` }); }),
  G(3, s => { const certa = s.sim(), erro = s.um(['pronome', 'verbo']), k = s.um(Object.keys(!certa && erro === 'verbo' ? CAB : SEXO)), he = SEXO[k], p = !certa && erro === 'pronome' ? (he === 'He' ? 'She' : 'He') : he, cab = CAB[k], frase = !certa && erro === 'verbo' ? `${he} is ${cab} hair.` : !cab || s.sim() ? `${p} is my ${k}.` : `${p} has got ${cab} hair.`;
    const ok = certa || (erro === 'pronome' && p === he);
    return EN({ tipo: 'vf', q: `A pessoa com «?» é ${EM_PT[k]}. A frase está certa? «${frase}»`, visual: fam({ alvo: k }), certa: ok, porque: ok ? `Está certa: ${EM_PT[k]} pede **${he}**, e para o cabelo usa-se **has got**.` : erro === 'verbo' ? `Para o cabelo não se usa **is**: diz-se **${he} has got ${cab} hair.**` : `${maius(EM_PT[k])} pede **${he}**, não **${p}**.` }); }),
];

/* ——— can-do ——— */
const ACT = [['run', 'correr'], ['jump', 'saltar'], ['swim', 'nadar'], ['sing', 'cantar'], ['draw', 'desenhar'], ['ride-a-bike', 'andar de bicicleta']];
const en = id => id.replace(/-/g, ' ');
const voc = ids => ({ v: 'vocab', ids, lg: 'en' });
const quemE = s => s.sim() ? [s.um(RAPAZ), 'he', 'o menino'] : [s.um(RAPARIGA), 'she', 'a menina'];
/** Tabela de ações com pelo menos um yes e um no. */
function saber(s, k = 4) { const a = s.varios(ACT, k), v = s.baralha([true, false, ...a.slice(2).map(() => s.sim())]); return a.map((x, i) => ({ id: x[0], pt: x[1], sim: v[i] })); }
const tabSaber = (nome, l) => tab(['Action', nome], l.map(x => [en(x.id), x.sim ? 'yes' : 'no']));

const canDo = [
  G(1, s => { const [a, b] = s.varios(ACT, 2), sabe = s.sim(), alvo = sabe ? a : b, [, , quem] = quemE(s);
    return EN({ ...s.mc('img:' + alvo[0], ['img:' + (sabe ? b : a)[0], 'img:' + s.um(ACT.filter(x => x !== a && x !== b))[0]], 3), q: `Ouve. O que é que ${quem} ${sabe ? '' : 'não '}sabe fazer?`, ouvir: `I can ${en(a[0])}, but I can't ${en(b[0])}.`, porque: `Ouve o que vem depois de **${sabe ? 'I can' : "I can't"}**: **${en(alvo[0])}**, ${alvo[1]}.` }); }),
  G(1, s => { const itens = s.varios(ACT, 6).flatMap((x, i) => [[`I can ${en(x[0])}.`, 0, i], [`I can't ${en(x[0])}.`, 1, i]]).filter(x => x[1] === x[2] % 2).map(x => [x[0], x[1]]);
    return EN(grupos(s, s.um(['A frase diz que sabe ou que não sabe?', 'Sabe ou não sabe? Arruma as frases.']), ['Sabe', 'Não sabe'], itens, 5, "Procura o **t**: **can't** quer dizer não sei ou não consigo.")); }),
  G(2, s => { const [nome, he] = quemE(s), l = saber(s), a = s.um(l);
    return EN({ ...s.mc(a.sim ? `Yes, ${he} can.` : `No, ${he} can't.`, [`Yes, ${he} can.`, `No, ${he} can't.`, a.sim ? `No, ${he === 'he' ? 'she' : 'he'} can't.` : `Yes, ${he === 'he' ? 'she' : 'he'} can.`], 3), q: `Can ${nome} ${en(a.id)}?`, visual: tabSaber(nome, l), porque: `Na tabela, **${en(a.id)}** tem **${a.sim ? 'yes' : 'no'}**. ${he === 'he' ? 'Para um rapaz usa **he**' : 'Para uma rapariga usa **she**'}.` }); }),
  G(2, s => { const [nome] = quemE(s), l = saber(s, s.int(4, 6)), pede = s.sim(.7), n = l.filter(x => x.sim === pede).length;
    return EN({ tipo: 'num', q: pede ? `Quantas ações da tabela é que ${oa(nome)} sabe fazer?` : `Quantas ações da tabela é que ${oa(nome)} não sabe fazer?`, visual: tabSaber(nome, l), certa: n, porque: `Conta só os **${pede ? 'yes' : 'no'}**: ${l.filter(x => x.sim === pede).map(x => en(x.id)).join(', ')}. ${n === 1 ? 'É só uma' : `São ${n}`}.` }); }),
  G(2, s => { const [id, pt] = s.um(ACT), [nome, he] = quemE(s), tipo = s.um(['pergunta', 'sim', 'nao']), fim = en(id), H = maius(he);
    const itens = tipo === 'pergunta' ? ['Can', he, fim + '?'] : [H, tipo === 'sim' ? 'can' : "can't", fim + '.'];
    return EN({ tipo: 'ordena', q: tipo === 'pergunta' ? `Pergunta se ${oa(nome)} sabe ${pt}.` : `Diz que ${oa(nome)} ${tipo === 'sim' ? '' : 'não '}sabe ${pt}.`, visual: voc([id]), itens, porque: tipo === 'pergunta' ? '**Can** passa para o início da pergunta. O verbo fica igual.' : `Primeiro quem, depois **${itens[1]}** e por fim a ação, sem **to**.` }); }),
  G(3, s => { const [nome] = quemE(s), l = saber(s, 3), a = l.find(x => x.sim), b = l.find(x => !x.sim);
    return EN({ tipo: 'lacunas', q: `És ${oa(nome)}. Completa com o que diz a tabela.`, visual: tabSaber(nome, l), frase: 'I can ___, but I ___ ___.', certas: [en(a.id), "can't", en(b.id)], banco: [en(a.id), "can't", en(b.id), 'to', en(s.um(ACT.filter(x => !l.some(y => y.id === x[0])))[0])], porque: `Primeiro um **yes**: **${en(a.id)}**. Depois um **no**, com **can't**: **${en(b.id)}**.` }); }),
  G(3, s => { const [a, b] = [s.um(RAPAZ), s.um(RAPARIGA)], [x, y] = s.varios(ACT, 2), v = s.baralha([true, false]), w = s.baralha([true, false]), l = [[x, v[0], v[1]], [y, w[0], w[1]]];
    const fr = (nome, i, ac) => `${nome} can ${en(ac[0])}.`, todas = l.flatMap(([ac, p, q]) => [[fr(a, 0, ac), p], [fr(b, 1, ac), q]]), certa = s.um(todas.filter(t => t[1]));
    return EN({ ...s.mc(certa[0], todas.filter(t => !t[1]).map(t => t[0]), 3), q: s.um(['Olha para a tabela. Qual é a frase verdadeira?', 'Qual frase está de acordo com a tabela?']), visual: tab(['Action', a, b], l.map(([ac, p, q]) => [en(ac[0]), p ? 'yes' : 'no', q ? 'yes' : 'no'])), porque: 'Procura a coluna do nome e depois a linha da ação. Só há verdade onde está **yes**.' }); }),
  G(3, s => { const [id] = s.um(ACT), v = en(id), [nome, he] = quemE(s), H = maius(he), q = s.sim(), [f, certa, porque] = s.um([
      [`${H} can ${v}.`, true, `Depois de **can** vem logo o verbo, sem **to** e sem **s**.`], [`${H} can't ${v}.`, true, "**Can't** é a forma negativa e o verbo fica igual."], [`Can ${he} ${v}?`, true, 'Na pergunta, **Can** vai para o início.'],
      [`${H} can to ${v}.`, false, `Depois de **can** não se põe **to**: **${H} can ${v}.**`], [`${H} cans ${v}.`, false, `**Can** nunca ganha **s**: **${H} can ${v}.**`], [`${H} can ${v.replace(/^(\w+)/, '$1s')}.`, false, `O verbo a seguir a **can** não leva **s**: **${H} can ${v}.**`], [`Do ${he} can ${v}?`, false, `Com **can** não se usa **do**: **Can ${he} ${v}?**`]]);
    return EN({ tipo: 'vf', q: q ? `Esta frase está certa? «${f}»` : `${Oa(nome)} escreveu: «${f}» Está certo?`, visual: voc([id]), certa, porque }); }),
];

/* ——— clothes ——— */
const ROUPA = [['hat', 'chapéu', 1, 'm'], ['T-shirt', 't-shirt', 1, 'f'], ['jacket', 'casaco', 1, 'm'], ['skirt', 'saia', 1, 'f'], ['dress', 'vestido', 1, 'm'], ['trousers', 'calças', 2, 'f'], ['shoes', 'sapatos', 2, 'm'], ['socks', 'meias', 2, 'f']];
const CORES = [['red', 'vermelho', 'vermelha'], ['blue', 'azul', 'azul'], ['green', 'verde', 'verde'], ['yellow', 'amarelo', 'amarela'], ['black', 'preto', 'preta'], ['white', 'branco', 'branca']];
const com = (c, r) => `${r[2] === 1 ? 'a ' : ''}${c[0]} ${r[0]}`;
const corPt = (c, r) => { const f = c[r[3] === 'f' ? 2 : 1]; return r[2] === 1 ? f : f === 'azul' ? 'azuis' : f + 's'; };
const ptRoupa = (c, r) => `${r[2] === 1 ? (r[3] === 'f' ? 'uma ' : 'um ') : ''}${r[1]} ${corPt(c, r)}`;
const pecas = (s, k) => { const c = s.varios(CORES, k); return s.varios(ROUPA, k).map((r, i) => [c[i], r]); };

const clothes = [
  G(1, s => { const l = s.varios(ROUPA, 4); return EN({ tipo: 'pares', q: s.um(['Liga cada palavra em inglês ao português.', 'Liga cada peça de roupa ao seu nome em português.']), pares: l.map(r => [r[0], r[1]]), porque: l.map(r => `**${r[0]}**: ${r[1]}`).join('; ') + '.' }); }),
  G(1, s => { const [a, b] = pecas(s, 2), outraCor = s.um(CORES.filter(c => c !== a[0] && c !== b[0])), certa = ptRoupa(...a) + ' e ' + ptRoupa(...b);
    return EN({ ...s.mc(maius(certa), [maius(ptRoupa(b[0], a[1]) + ' e ' + ptRoupa(a[0], b[1])), maius(ptRoupa(outraCor, a[1]) + ' e ' + ptRoupa(...b))], 3), q: 'Ouve. O que tem a pessoa vestido?', ouvir: `I'm wearing ${com(...a)} and ${com(...b)}.`, porque: `A cor vem antes da roupa: **${a[0][0]} ${a[1][0]}** e **${b[0][0]} ${b[1][0]}**.` }); }),
  G(2, s => { const [c, r] = [s.um(CORES), s.um(ROUPA)], [nome, he] = quemE(s), quem = s.um(['eu', 'ele']), ini = quem === 'eu' ? "I'm wearing" : he === 'he' ? "He's got" : "She's got", art = r[2] === 1 ? ['a'] : [];
    return EN({ tipo: 'ordena', q: quem === 'eu' ? `Imagina que és ${oa(nome)}. Constrói a frase com «I'm wearing».` : `Constrói a frase sobre ${oa(nome)}, com ${he === 'he' ? "«He's got»" : "«She's got»"}.`, visual: tab(['Quem', 'Roupa'], [[nome, ptRoupa(c, r)]]), itens: [ini, ...art, c[0], r[0] + '.'], porque: `A ordem é ${art.length ? '**a**, depois ' : ''}a cor e só depois a roupa: **${c[0]} ${r[0]}**.` }); }),
  G(2, s => { const [nome, he] = quemE(s), l = pecas(s, 3), [c, r] = s.um(l), H = he === 'he' ? "He's got" : "She's got";
    return EN({ tipo: 'lacunas', q: `Olha para a roupa ${da(nome)}. Completa a frase.`, visual: tab(['Clothes', 'Colour'], l.map(x => [x[1][0], x[0][0]])), frase: `${H} ${r[2] === 1 ? 'a ' : ''}___ ___.`, certas: [c[0], r[0]], banco: [c[0], r[0], ...l.filter(x => x[1] !== r).map(x => x[1][0]).slice(0, 1), s.um(CORES.filter(x => !l.some(y => y[0] === x)))[0]], porque: `Primeiro a cor e depois a roupa. Na tabela, **${r[0]}** é **${c[0]}**.` }); }),
  G(2, s => { const nomes = s.varios([...RAPAZ, ...RAPARIGA], 3), cores = s.varios(CORES, 3), baixo = s.varios(CORES, 3), [a, b] = s.varios(ROUPA, 2), i = s.int(0, 2);
    return EN({ ...s.mc(nomes[i], nomes), q: `Who is wearing ${com(cores[i], a)} and ${com(baixo[i], b)}?`, visual: tab(['Name', a[0], b[0]], nomes.map((n, k) => [n, cores[k][0], baixo[k][0]])), porque: `Procura **${cores[i][0]}** na coluna ${a[0]} e **${baixo[i][0]}** na coluna ${b[0]}, na mesma linha.` }); }),
  G(1, s => grupos(s, s.um(['Leva «a» ou não leva?', 'Qual destas palavras pode vir depois de «a»?', 'Um só ou um par? Arruma a roupa.']), ['Com a', 'Sem a'], ROUPA.map(r => [r[0], r[2] - 1]), 6, '**Trousers**, **shoes** e **socks** estão no plural: não levam **a**. As peças que são uma só levam **a**.')),
  G(2, s => { const n = s.int(2, 10), [r, plural] = s.um([['hat', 'hats'], ['dress', 'dresses'], ['skirt', 'skirts'], ['jacket', 'jackets'], ['T-shirt', 'T-shirts'], ['shoe', 'shoes'], ['sock', 'socks']]), [c] = s.um(CORES);
    return EN({ tipo: 'escreve', q: `Um é «a ${c} ${r}». E vários? Completa: «${['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n]} ${c} ___».`, visual: tab(['Quantos', 'Roupa'], [['1', `a ${c} ${r}`], [String(n), `${c} ___`]]), certas: [plural], porque: `${r === 'dress' ? '**Dress** acaba em s, por isso junta **es**' : 'Junta **s** ao nome da peça'}: **${plural}**. A cor não muda.` }); }),
  G(3, s => { const l = pecas(s, 2), [c, r] = l[0], [d, q] = l[1], certas = [com(c, r), com(d, q)], erradas = [`${r[2] === 1 ? 'a ' : ''}${r[0]} ${c[0]}`, q[2] === 2 ? `a ${d[0]} ${q[0]}` : `a ${d[0]}s ${q[0]}`], ops = s.baralha([...certas, ...erradas]);
    return EN({ tipo: 'multi', q: s.um(['Quais são as duas expressões certas?', 'Escolhe as duas que estão bem escritas.']), ops, certas: certas.map(x => ops.indexOf(x)).sort(), porque: 'A cor vem antes da roupa e não ganha **s**. As peças no plural não levam **a**.' }); }),
  G(3, s => { const [nome, he] = quemE(s), [a, b] = pecas(s, 2), H = he === 'he' ? "He's got" : "She's got", pede = s.um([a, b]), outra = pede === a ? b : a;
    return EN({ ...s.mc(pede[0][0], [outra[0][0], ...s.varios(CORES.filter(c => c !== a[0] && c !== b[0]), 2).map(c => c[0])]), q: `Read and answer. What colour ${pede[1][2] === 1 ? 'is' : 'are'} the ${pede[1][0]}?`, visual: { v: 'mensagem', de: nome, para: 'Kim', texto: `Hi! This is me. I'm wearing ${com(...a)} and ${com(...b)}. Bye!`, lg: 'en' }, porque: `Procura **${pede[1][0]}** na mensagem e lê a palavra antes: **${pede[0][0]}**, ${pede[0][1]}.` }); }),
];

/* ——— food-farm ——— */
const FOOD = [['apple', 'maçãs', 'apples', 'apple'], ['bread', 'pão', 'bread', 'bread'], ['milk', 'leite', 'milk', 'milk'], ['egg', 'ovos', 'eggs', 'egg'], ['chicken', 'frango', 'chicken', 'chicken'], ['rice', 'arroz', 'rice', 'rice'], ['juice', 'sumo', 'juice', 'juice']];
const BICHOS = { cow: ['vaca', 'cows'], horse: ['cavalo', 'horses'], sheep: ['ovelha', 'sheep'], pig: ['porco', 'pigs'], duck: ['pato', 'ducks'] };
const quinta = (mais = {}) => ({ v: 'foto', id: 'quinta', lg: 'en', so: Object.keys(BICHOS), rot: Object.fromEntries(Object.keys(BICHOS).map(k => [k, k])), ...mais });
const PISTAS_B = [['It says «moo». It gives milk.', 'cow'], ['This animal gives us milk.', 'cow'], ['Look at the cow!', 'cow'], ['It gives us wool.', 'sheep'], ['I can see a sheep.', 'sheep'], ['It says «baa».', 'sheep'], ['It says «quack».', 'duck'], ['It can swim. It says «quack».', 'duck'], ['I like ducks.', 'duck'], ['You can ride it.', 'horse'], ['Where is the horse?', 'horse'], ['It is big and it can run. You can ride it.', 'horse'], ['It says «oink».', 'pig'], ['Look at the pig!', 'pig'], ['I can see a pink pig.', 'pig']];
const FC = s => { const l = s.varios(FOOD, 4), v = s.baralha([true, false, s.sim(), s.sim()]); return l.map((f, i) => ({ f, sim: v[i] })); };

const food = [
  G(1, s => { const [f, k] = s.um(PISTAS_B); return EN({ tipo: 'toca', q: `${Oa(s.um([...RAPAZ, ...RAPARIGA]))} ${s.um(['foi à quinta', 'fala de um animal'])}. Ouve e toca no animal certo.`, ouvir: f, visual: quinta(), certa: k, porque: `É **${k}**, ${k === 'cow' ? 'a vaca, que dá leite' : k === 'sheep' ? 'a ovelha, que dá lã' : k === 'duck' ? 'o pato, que nada' : k === 'horse' ? 'o cavalo, que se pode montar' : 'o porco, que faz «oinc»'}.` }); }),
  G(1, s => { const [a, ...r] = s.varios(FOOD, 3), gosta = s.sim(), nome = s.um([...RAPAZ, ...RAPARIGA]);
    return EN({ ...s.mc('img:' + a[0], r.map(x => 'img:' + x[0]), 3), q: `Ouve ${oa(nome)}. De que é que ${gosta ? '' : 'não '}gosta? Toca.`, ouvir: `I ${gosta ? 'like' : "don't like"} ${a[2]}.`, porque: `Ouviste **${a[2]}**, ${a[1]}. ${gosta ? '**I like** é «gosto de».' : "**I don't like** é «não gosto de»."}` }); }),
  G(1, s => grupos(s, s.um(['Come-se, bebe-se ou é um animal da quinta?', 'Arruma cada palavra no seu grupo.', 'Food, drink or animal? Arruma.']), ['Food', 'Drink', 'Animal'], [['img:apple', 0], ['img:bread', 0], ['img:egg', 0], ['img:rice', 0], ['img:chicken', 0], ['img:milk', 1], ['img:juice', 1], ['cow', 2], ['horse', 2], ['sheep', 2], ['duck', 2], ['pig', 2], ['goat', 2]], 6, '**Food** é comida, **drink** é bebida e os animais da quinta são **animals**.')),
  G(2, s => { const ks = s.varios(Object.keys(BICHOS), 3), n = s.varios([1, 2, 3, 4, 5, 6, 7], 3), tipo = s.um(['um', 'total', 'mais']), d = ks.map((k, i) => [k, n[i]]), [i, j] = n[0] >= n[1] ? [0, 1] : [1, 0];
    const [q, certa, porque] = tipo === 'um' ? [`How many ${BICHOS[ks[0]][1]} are there?`, n[0], `**${maius(BICHOS[ks[0]][1])}** são os animais «${BICHOS[ks[0]][0]}». Conta os desenhos dessa linha: ${n[0]}.`] : tipo === 'total' ? [`How many ${BICHOS[ks[0]][1]} and ${BICHOS[ks[1]][1]} are there?`, n[0] + n[1], `Junta as duas linhas: ${n[0]} + ${n[1]} = ${n[0] + n[1]}.`] : [`Quantos **${BICHOS[ks[i]][1]}** há a mais do que **${BICHOS[ks[j]][1]}**?`, n[i] - n[j], `Conta cada linha e tira: ${n[i]} − ${n[j]} = ${n[i] - n[j]}.`];
    return EN({ tipo: 'num', q, visual: { v: 'picto', valor: 1, nome: 'animal', dados: d }, certa, porque }); }),
  G(2, s => { const f = s.um(FOOD), t = s.um(['sim', 'nao', 'pergunta']), itens = t === 'sim' ? ['I', 'like', f[2] + '.'] : t === 'nao' ? ['I', "don't", 'like', f[2] + '.'] : ['Do', 'you', 'like', f[2] + '?'];
    return EN({ tipo: 'ordena', q: t === 'sim' ? `Diz que gostas de ${f[1]}.` : t === 'nao' ? `Diz que não gostas de ${f[1]}.` : `Pergunta: «Gostas de ${f[1]}?»`, visual: obj(f[0]), itens, porque: t === 'sim' ? 'Primeiro **I**, depois **like** e por fim a comida.' : t === 'nao' ? "Na frase negativa, **don't** fica antes de **like**." : 'A pergunta começa por **Do**, depois **you like**.' }); }),
  G(2, s => { const l = FC(s), a = s.um(l), nome = s.um([...RAPAZ, ...RAPARIGA]), certa = a.sim ? 'Yes, I do.' : "No, I don't.";
    return EN({ ...s.mc(certa, ['Yes, I do.', "No, I don't.", 'Yes, I am.', "No, I'm not."]), q: `És ${oa(nome)}. Do you like ${a.f[2]}?`, visual: tab(['Food', nome], l.map(x => [x.f[2], x.sim ? 'yes' : 'no'])), porque: `Na tabela, **${a.f[2]}** tem **${a.sim ? 'yes' : 'no'}**. A pergunta com **Do** responde-se com **do** ou **don't**.` }); }),
  G(3, s => { const l = FC(s), a = s.um(l.filter(x => x.sim)).f, b = s.um(l.filter(x => !x.sim)).f, nome = s.um([...RAPAZ, ...RAPARIGA]);
    return EN({ tipo: 'lacunas', q: `És ${oa(nome)}. Completa com o que diz a tabela.`, visual: tab(['Food', nome], l.map(x => [x.f[2], x.sim ? 'yes' : 'no'])), frase: 'I like ___, but I ___ like ___.', certas: [a[2], "don't", b[2]], banco: [a[2], "don't", b[2], 'no', s.um(FOOD.filter(x => !l.some(y => y.f === x)))[2]], porque: `Depois de **I like** vem um **yes**: **${a[2]}**. Depois de **don't like** vem um **no**: **${b[2]}**.` }); }),
  G(3, s => { const nomes = s.varios([...RAPAZ, ...RAPARIGA], 3), [a, b] = s.varios(FOOD, 2), v = s.varios([[1, 1], [1, 0], [0, 1], [0, 0]], 3), i = s.int(0, 2), [p, q] = v[i], fr = `I ${p ? 'like' : "don't like"} ${a[2]} ${p === q ? 'and' : 'but'} I ${q ? 'like' : "don't like"} ${b[2]}.`;
    return EN({ ...s.mc(nomes[i], nomes), q: `Segundo a tabela, quem diz «${fr}»`, visual: tab(['Name', a[2], b[2]], v.map((x, k) => [nomes[k], x[0] ? 'yes' : 'no', x[1] ? 'yes' : 'no'])), porque: `Procura **${p ? 'yes' : 'no'}** em ${a[2]} e **${q ? 'yes' : 'no'}** em ${b[2]}, na mesma linha.` }); }),
  G(3, s => { const f = s.um(FOOD), k = s.um(Object.keys(BICHOS).filter(x => x !== 'sheep')), [frase, certa, porque] = s.um([
      [`I like ${f[2]}.`, true, 'Está certa: **I like** e depois a comida.'], [`I don't like ${f[2]}.`, true, "Está certa: para negar usa-se **don't like**."], [`Do you like ${f[2]}?`, true, 'Está certa: a pergunta começa por **Do you like**.'],
      [`I no like ${f[2]}.`, false, `Para negar não se usa **no**: **I don't like ${f[2]}.**`], [`Do you likes ${f[2]}?`, false, `Depois de **you** o verbo não leva **s**: **Do you like ${f[2]}?**`], [`Like you ${f[2]}?`, false, `A pergunta precisa de **Do**: **Do you like ${f[2]}?**`],
      [`One ${k}, two ${BICHOS[k][1]}.`, true, `Está certa: com dois, o nome ganha **s**: **${BICHOS[k][1]}**.`], [`One ${k}, two ${k}.`, false, `No plural é **two ${BICHOS[k][1]}**, com **s**.`], ['One sheep, two sheeps.', false, '**Sheep** não muda no plural: **two sheep**.'], ['One sheep, two sheep.', true, '**Sheep** é igual no singular e no plural.']]);
    return EN({ tipo: 'vf', q: s.um(['Esta frase está certa?', 'Está bem escrito?']) + ` «${frase}»`, visual: /^One/.test(frase) ? quinta({ nomes: false }) : obj(f[0]), certa, porque }); }),
];

export default { home, family, 'can-do': canDo, clothes, 'food-farm': food };
