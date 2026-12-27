// Treino infinito de Português, 7.º ano. Frases montadas por partes: o gerador sabe a função de cada uma.
import { passos } from '../../app/nucleo/dado.js';

const G = {};
export default G;

const doc = (titulo, texto) => ({ v: 'doc', n: 1, titulo, texto, fonte: 'Texto da EscolaPlay' });
const msg = (texto, de = 'Yara') => ({ v: 'mensagem', de, texto });
const an = (partes, o = {}) => ({ v: 'analise', partes: partes.map(p => typeof p === 'string' ? [p] : p), ...o });
const cap = t => t[0].toUpperCase() + t.slice(1), baixa = t => t[0].toLowerCase() + t.slice(1);
/** «Toca»: os artigos no meio da frase passam a minúscula. */
const meio = t => /^(O|A|Os|As|Um|Uma|No|Na|De|Depois|Ontem|Hoje|Durante|Ao|Às|Antes) /.test(t) ? baixa(t) : t;
/** Sorteia n entradas de um banco com várias classes: [[texto, classe]…] para exercícios de grupos (pelo menos uma de cada). */
const porGrupos = (s, bancos, n = 6) => s.baralha(bancos.flatMap((b, k) => s.varios(b, Math.ceil(n / bancos.length)).map(t => [t, k])));

// Sujeitos [texto, género, plural, agente da passiva]
const SUJ = [['O Rui', 'm', 0, 'pelo Rui'], ['A Yara', 'f', 0, 'pela Yara'], ['O Dinis', 'm', 0, 'pelo Dinis'], ['A Leonor', 'f', 0, 'pela Leonor'], ['A Matilde', 'f', 0, 'pela Matilde'], ['O Gonçalo', 'm', 0, 'pelo Gonçalo'], ['O Tomás', 'm', 0, 'pelo Tomás'], ['A Inês', 'f', 0, 'pela Inês'], ['A avó', 'f', 0, 'pela avó'], ['O avô', 'm', 0, 'pelo avô'], ['A professora', 'f', 0, 'pela professora'], ['O vizinho', 'm', 0, 'pelo vizinho'], ['Os alunos', 'm', 1, 'pelos alunos'], ['As primas', 'f', 1, 'pelas primas'], ['Os meus tios', 'm', 1, 'pelos meus tios'], ['As vizinhas', 'f', 1, 'pelas vizinhas']];
// Verbos que pedem os dois complementos [singular, plural] e o que se pode entregar [texto, género, plural]
const DAR = [['ofereceu', 'ofereceram'], ['emprestou', 'emprestaram'], ['enviou', 'enviaram'], ['entregou', 'entregaram'], ['mostrou', 'mostraram'], ['deu', 'deram'], ['levou', 'levaram'], ['pediu', 'pediram']];
const COISA = [['um livro', 'm', 0], ['um postal', 'm', 0], ['uma flor', 'f', 0], ['as chaves', 'f', 1], ['um desenho', 'm', 0], ['os bilhetes', 'm', 1], ['uma maçã', 'f', 0], ['a bola', 'f', 0], ['o compasso', 'm', 0], ['umas fotografias', 'f', 1], ['o mapa', 'm', 0], ['uma receita', 'f', 0]];
const AQUEM = [['ao Rui', 0], ['à Yara', 0], ['à tia', 0], ['ao avô', 0], ['aos primos', 1], ['às colegas', 1], ['ao treinador', 0], ['à vizinha', 0], ['aos pais', 1], ['à professora', 0]];
const QUANDO = ['no sábado', 'de manhã', 'depois das aulas', 'ontem', 'no recreio', 'à tarde', 'ao jantar', 'na segunda-feira', 'durante o intervalo', 'no fim do treino'];
// Copulativos e adjetivos [masc. sing., fem. sing., masc. pl., fem. pl.]
const COP = [['está', 'estão'], ['ficou', 'ficaram'], ['parece', 'parecem'], ['continua', 'continuam'], ['anda', 'andam'], ['permanece', 'permanecem']];
const ADJ = [['contente', 'contente', 'contentes', 'contentes'], ['cansado', 'cansada', 'cansados', 'cansadas'], ['nervoso', 'nervosa', 'nervosos', 'nervosas'], ['calado', 'calada', 'calados', 'caladas'], ['atento', 'atenta', 'atentos', 'atentas'], ['orgulhoso', 'orgulhosa', 'orgulhosos', 'orgulhosas'], ['preocupado', 'preocupada', 'preocupados', 'preocupadas'], ['radiante', 'radiante', 'radiantes', 'radiantes'], ['distraído', 'distraída', 'distraídos', 'distraídas'], ['animado', 'animada', 'animados', 'animadas']];
// Os mesmos papéis no passado: combinam com qualquer expressão de QUANDO
const COPP = [['estava', 'estavam'], ['ficou', 'ficaram'], ['parecia', 'pareciam'], ['continuava', 'continuavam'], ['andava', 'andavam'], ['permaneceu', 'permaneceram']];
const OBLP = [['precisou', 'precisaram', 'de ajuda'], ['concordou', 'concordaram', 'com a ideia'], ['foi', 'foram', 'ao mercado'], ['pensou', 'pensaram', 'nas férias'], ['desistiu', 'desistiram', 'do torneio'], ['duvidou', 'duvidaram', 'da notícia'], ['contou', 'contaram', 'com os amigos'], ['falou', 'falaram', 'do jogo'], ['gostou', 'gostaram', 'da surpresa']];
const concorda = (l, g, pl) => l[(g === 'f' ? 1 : 0) + 2 * pl];
// Complemento oblíquo [singular, plural, grupo]
const OBL = [['gosta', 'gostam', 'de música'], ['precisa', 'precisam', 'de ajuda'], ['mora', 'moram', 'em Braga'], ['concordou', 'concordaram', 'com a ideia'], ['foi', 'foram', 'ao mercado'], ['pensa', 'pensam', 'nas férias'], ['desistiu', 'desistiram', 'do torneio'], ['duvida', 'duvidam', 'da notícia'], ['conta', 'contam', 'com os amigos'], ['vive', 'vivem', 'em Faro']];
// Verbo que já fica completo, com um modificador
const INTR = [['almoçou', 'almoçaram', 'em Coimbra'], ['chegou', 'chegaram', 'de manhã'], ['cantou', 'cantaram', 'com alegria'], ['correu', 'correram', 'no parque'], ['saiu', 'saíram', 'muito cedo'], ['adormeceu', 'adormeceram', 'no sofá'], ['estudou', 'estudaram', 'na biblioteca'], ['nadou', 'nadaram', 'durante a manhã'], ['sorriu', 'sorriram', 'timidamente'], ['descansou', 'descansaram', 'depois do jogo']];

// Transitivos diretos para a passiva: ativa [sing., pl.] por tempo, particípio, complementos [texto, género, plural]
const TEMPOS = ['pretérito perfeito', 'presente', 'pretérito imperfeito', 'futuro'], SER = [['foi', 'foram'], ['é', 'são'], ['era', 'eram'], ['será', 'serão']];
const TD = [
  [[['escreveu', 'escreveram'], ['escreve', 'escrevem'], ['escrevia', 'escreviam'], ['escreverá', 'escreverão']], 'escrit', [['a carta', 'f', 0], ['o recado', 'm', 0], ['os convites', 'm', 1], ['as legendas', 'f', 1]]],
  [[['pintou', 'pintaram'], ['pinta', 'pintam'], ['pintava', 'pintavam'], ['pintará', 'pintarão']], 'pintad', [['o muro', 'm', 0], ['a parede', 'f', 0], ['os bancos', 'm', 1], ['as portas', 'f', 1]]],
  [[['abriu', 'abriram'], ['abre', 'abrem'], ['abria', 'abriam'], ['abrirá', 'abrirão']], 'abert', [['a janela', 'f', 0], ['o portão', 'm', 0], ['as caixas', 'f', 1], ['os envelopes', 'm', 1]]],
  [[['arrumou', 'arrumaram'], ['arruma', 'arrumam'], ['arrumava', 'arrumavam'], ['arrumará', 'arrumarão']], 'arrumad', [['a sala', 'f', 0], ['o sótão', 'm', 0], ['os livros', 'm', 1], ['as cadeiras', 'f', 1]]],
  [[['preparou', 'prepararam'], ['prepara', 'preparam'], ['preparava', 'preparavam'], ['preparará', 'prepararão']], 'preparad', [['o lanche', 'm', 0], ['a mesa', 'f', 0], ['os sumos', 'm', 1], ['as saladas', 'f', 1]]],
  [[['organizou', 'organizaram'], ['organiza', 'organizam'], ['organizava', 'organizavam'], ['organizará', 'organizarão']], 'organizad', [['a festa', 'f', 0], ['o torneio', 'm', 0], ['as visitas', 'f', 1], ['os jogos', 'm', 1]]],
  [[['corrigiu', 'corrigiram'], ['corrige', 'corrigem'], ['corrigia', 'corrigiam'], ['corrigirá', 'corrigirão']], 'corrigid', [['os testes', 'm', 1], ['a composição', 'f', 0], ['as contas', 'f', 1], ['o trabalho', 'm', 0]]],
  [[['fez', 'fizeram'], ['faz', 'fazem'], ['fazia', 'faziam'], ['fará', 'farão']], 'feit', [['um bolo', 'm', 0], ['os cartazes', 'm', 1], ['a maquete', 'f', 0], ['as espetadas', 'f', 1]]],
  [[['leu', 'leram'], ['lê', 'leem'], ['lia', 'liam'], ['lerá', 'lerão']], 'lid', [['o conto', 'm', 0], ['a notícia', 'f', 0], ['os poemas', 'm', 1], ['as instruções', 'f', 1]]],
];
const INFIN = { escrit: 'escrever', pintad: 'pintar', abert: 'abrir', arrumad: 'arrumar', preparad: 'preparar', organizad: 'organizar', corrigid: 'corrigir', feit: 'fazer', lid: 'ler' };
const part = (r, g, pl) => r + (g === 'f' ? 'a' : 'o') + (pl ? 's' : '');
/** Uma frase na ativa com a passiva certa e três erradas que se fazem mesmo. */
function passiva(s) {
  const suj = s.um(SUJ), [formas, p, objs] = s.um(TD), [o, g, pl] = s.um(objs), t = s.int(0, 3), v = formas[t][suj[2]], outro = s.um([0, 1, 2, 3].filter(x => x !== t));
  const monta = (tempo, num, gen) => `${cap(o)} ${SER[tempo][num]} ${part(p, gen, num)} ${suj[3]}.`;
  const certa = monta(t, pl, g), erradas = [monta(outro, pl, g), monta(t, pl, g === 'f' ? 'm' : 'f'), monta(t, 1 - pl, g), `${suj[0]} ${SER[t][suj[2]]} ${part(p, suj[1], suj[2])} ${artPor(o)}.`];
  return { suj, v, o, g, pl, t, p, ativa: `${suj[0]} ${v} ${o}.`, certa, erradas };
}
/** «a carta» → «pela carta»; «um bolo» → «por um bolo». */
const artPor = o => o.replace(/^(o|a|os|as) /, 'pel$1 ').replace(/^(um|uma) /, 'por $1 ');

// Uma frase completa: modificador, sujeito, verbo e complementos.
function dativa(s) {
  const suj = s.um(SUJ), v = s.um(DAR)[suj[2]], cd = s.um(COISA), ci = s.um(AQUEM.filter(x => !x[0].endsWith(suj[0].slice(2)))), q = s.um(QUANDO);
  return { suj, v, cd, ci, q };
}
const TESTE = {
  'sujeito': x => `Pergunta «quem é que ${x}?»: a resposta concorda com o verbo, por isso é o sujeito.`,
  'complemento direto': () => 'Responde a «o quê?» e pode trocar-se por «o», «a», «os» ou «as»: é o complemento direto.',
  'complemento indireto': () => 'Responde a «a quem?» e pode trocar-se por «lhe» ou «lhes»: é o complemento indireto.',
  'complemento oblíquo': () => 'É exigido pelo verbo, não se troca por «lhe» e, sem ele, a frase fica incompleta: complemento oblíquo.',
  'modificador': () => 'Podes tirar a expressão e a frase continua completa: é um modificador.',
  'predicativo do sujeito': () => 'O verbo é copulativo e a expressão caracteriza o sujeito, concordando com ele: predicativo do sujeito.',
  'agente da passiva': () => 'Numa frase passiva, diz quem faz a ação e começa por «por»: é o agente da passiva.',
  'vocativo': () => 'Serve para chamar a pessoa com quem se fala e separa-se por vírgula: é o vocativo.',
};
/** Frase curta em que uma das partes tem a função pedida: { partes:[[texto, função]], k: índice }. */
function comFuncao(s, f) {
  const suj = s.um(SUJ), pl = suj[2], acha = p => ({ partes: p, k: p.findIndex(x => x[1] === f) });
  if (f === 'complemento oblíquo') { const o = s.um(OBL); return acha([[suj[0], 'sujeito'], [o[pl], 'verbo'], [o[2], f]]); }
  if (f === 'modificador') { const i = s.um(INTR); return acha([[suj[0], 'sujeito'], [i[pl], 'verbo'], [i[2], f]]); }
  if (f === 'predicativo do sujeito') return acha([[suj[0], 'sujeito'], [s.um(COP)[pl], 'verbo'], [concorda(s.um(ADJ), suj[1], pl), f]]);
  if (f === 'agente da passiva') { const x = passiva(s); return acha([[cap(x.o), 'sujeito'], [`${SER[x.t][x.pl]} ${part(x.p, x.g, x.pl)}`, 'verbo'], [x.suj[3], f]]); }
  if (f === 'vocativo') { const n = s.um(['Rui', 'Yara', 'Dinis', 'Leonor', 'Matilde', 'Gonçalo', 'Tomás', 'Inês', 'avó', 'pai']), [a, b] = s.um([['abre', 'a janela'], ['traz', 'o casaco'], ['fecha', 'a porta'], ['liga', 'a luz'], ['arruma', 'a mochila'], ['lê', 'este recado']]); return acha([[`${cap(n)},`, f], [a, 'verbo'], [b, 'complemento direto']]); }
  const d = dativa(s); return acha([[d.suj[0], 'sujeito'], [d.v, 'verbo'], [d.cd[0], 'complemento direto'], [d.ci[0], 'complemento indireto'], [d.q, 'modificador']]);
}
const emFrase = partes => { const p = partes.map(([t], i) => i ? meio(t) : cap(t)); p[p.length - 1] += '.'; return p; };

G['funcoes-sintaticas'] = [
  { n: 1, g(s) {
    const d = dativa(s), f = s.um(['sujeito', 'complemento direto', 'complemento indireto', 'modificador']), antes = s.sim();
    const p = [[d.suj[0], 'sujeito'], [d.v, 'verbo'], [d.cd[0], 'complemento direto'], [d.ci[0], 'complemento indireto']]; if (antes) p.unshift([d.q + ',', 'modificador']); else p.push([d.q, 'modificador']);
    return { tipo: 'toca', q: `Toca no ${f}.`, visual: an(emFrase(p)), certa: 'p' + (p.findIndex(x => x[1] === f) + 1), porque: TESTE[f](d.v) };
  } },
  { n: 1, g(s) {
    const tipo = s.int(0, 3), [a, b] = s.varios(['Rui', 'Dinis', 'Gonçalo', 'Tomás'], 2), c = s.um(['Yara', 'Leonor', 'Matilde', 'Inês']), v = s.um([['cantaram no coro', 'cantou no coro'], ['chegaram cedo', 'chegou cedo'], ['fizeram o trabalho', 'fez o trabalho'], ['foram ao museu', 'foi ao museu'], ['treinaram no pavilhão', 'treinou no pavilhão'], ['arrumaram a sala', 'arrumou a sala']]);
    const f = [() => `${s.um([`O ${a}`, `A ${c}`, 'O meu primo', 'A turma'])} ${v[1]}.`, () => `O ${a} e a ${c} ${v[0]}.`,
      () => s.um(['Cheguei mesmo agora.', 'Fizemos um bolo de laranja.', 'Ontem adormeceste no sofá.', 'Vamos à piscina no sábado.', 'Trouxe o teu casaco.', 'Perdemos o autocarro.', 'Já almoçaste?', 'Amanhã levo os bilhetes.']),
      () => s.um(['Dizem que vai nevar na serra.', 'Bateram à porta e fugiram.', 'Roubaram a bicicleta do senhor Baltazar.', 'Anunciaram chuva para amanhã.', 'Telefonaram há pouco, mas não sei quem foi.', 'Pintaram o banco do jardim durante a noite.'])][tipo]().replace('A turma chegaram', 'A turma chegou');
    const nomes = ['Simples', 'Composto', 'Nulo subentendido', 'Nulo indeterminado'];
    return { ...s.mc(nomes[tipo], nomes), q: 'Como se classifica o sujeito da frase da mensagem?', visual: msg(f, c), porque: ['Há um só núcleo, mesmo que o grupo esteja no plural: o sujeito é simples.', 'Há dois núcleos ligados por «e»: o sujeito é composto.', 'O sujeito não está escrito, mas a terminação do verbo mostra quem é: nulo subentendido.', 'Não está escrito e não se consegue saber quem é: sujeito nulo indeterminado.'][tipo] };
  } },
  { n: 2, g(s) {
    const F = ['sujeito', 'complemento direto', 'complemento indireto', 'complemento oblíquo', 'modificador', 'predicativo do sujeito', 'agente da passiva', 'vocativo'], f = s.um(F), x = comFuncao(s, f), p = emFrase(x.partes);
    return { ...s.mc(cap(f), s.baralha(F.filter(y => y !== f && !(f === 'complemento oblíquo' && y === 'complemento indireto'))).map(cap)), q: 'Que função sintática tem o grupo A?', visual: an(p, { letras: ['p' + (x.k + 1)] }), porque: TESTE[f](x.partes[1]?.[0]) };
  } },
  { n: 2, g(s) {
    const d = dativa(s), direto = s.sim(), alvo = direto ? d.cd : d.ci, pl = direto ? d.cd[2] : d.ci[1], nasal = d.suj[2] ? 'n' : '';
    const cli = nasal + (d.cd[1] === 'f' ? 'a' : 'o') + (d.cd[2] ? 's' : ''), lhe = 'lhe' + (pl ? 's' : '');
    const com = c => direto ? `${d.suj[0]} ${d.v}-${c} ${d.ci[0]}.` : `${d.suj[0]} ${d.v}-${c} ${d.cd[0]}.`;
    const certa = direto ? cli : lhe, erradas = direto ? [d.cd[2] ? 'lhes' : 'lhe', nasal + (d.cd[1] === 'f' ? 'o' : 'a') + (d.cd[2] ? 's' : ''), nasal + (d.cd[1] === 'f' ? 'a' : 'o') + (d.cd[2] ? '' : 's')] : [d.ci[1] ? 'lhe' : 'lhes', nasal + 'o' + (d.ci[1] ? 's' : ''), nasal + 'a' + (d.ci[1] ? 's' : '')];
    return { ...s.mc(com(certa), erradas.map(com)), q: `Substitui «${alvo[0]}» por um pronome. Qual frase está correta?`, visual: an([d.suj[0], d.v, d.cd[0], d.ci[0] + '.']), porque: direto ? `«${d.cd[0]}» é complemento direto, por isso fica «${cli}»${nasal ? ' (o verbo acaba em -m)' : ''}. «Lhe» é só para o indireto.` : `«${d.ci[0]}» é complemento indireto, por isso substitui-se por «${lhe}». Os pronomes «o» e «a» são para o direto.` };
  } },
  { n: 2, g(s) {
    let partes, ks;
    if (s.sim()) { const suj = s.um(SUJ); partes = [[s.um(QUANDO) + ',', 'modificador'], [suj[0], 'sujeito'], [s.um(COPP)[suj[2]], 'verbo'], [concorda(s.um(ADJ), suj[1], suj[2]), 'predicativo do sujeito']]; ks = s.baralha([0, 1, 3]); }
    else { const d = dativa(s); partes = [[d.suj[0], 'sujeito'], [d.v, 'verbo'], [d.cd[0], 'complemento direto'], [d.ci[0], 'complemento indireto']]; ks = s.baralha([0, 2, 3]); }
    const certas = ks.map(k => partes[k][1]), extra = s.varios(['complemento oblíquo', 'vocativo', 'agente da passiva', 'modificador', 'predicativo do sujeito', 'complemento direto'].filter(f => !certas.includes(f)), 2);
    return { tipo: 'lacunas', q: 'Completa a análise da frase.', visual: an(emFrase(partes), { letras: ks.map(k => 'p' + (k + 1)) }), frase: 'A: ___. B: ___. C: ___.', certas, banco: s.baralha([...certas, ...extra]), porque: certas.map((c, i) => `«${partes[ks[i]][0].replace(/,$/, '')}» é ${c}`).join('; ') + '. Usa os testes: quem?, o quê?, a quem? e tirar a expressão.' };
  } },
  { n: 2, g(s) {
    const ob = OBL.map(o => { const x = s.um(SUJ); return `${x[0]} ${o[x[2]]} ${o[2].toUpperCase()}.`; }), mo = INTR.map(i => { const x = s.um(SUJ); return `${x[0]} ${i[x[2]]} ${i[2].toUpperCase()}.`; });
    return { tipo: 'grupos', q: 'A expressão em maiúsculas é complemento oblíquo ou modificador?', grupos: ['Complemento oblíquo', 'Modificador'], itens: porGrupos(s, [ob, mo]), porque: 'Tira a expressão: se o verbo fica incompleto, é complemento oblíquo. Se a frase continua completa, é modificador do grupo verbal.' };
  } },
  { n: 3, g(s) {
    const x = passiva(s);
    if (s.sim()) return { tipo: 'escreve', q: 'Passa a frase para a passiva (de cabeça). Escreve o agente da passiva, com a preposição.', visual: an([x.suj[0], x.v, x.o + '.']), certas: [x.suj[3]], porque: `O sujeito da ativa passa a agente, com «por»: «${x.certa}»` };
    const [q, f, i] = s.um([[x.suj[0], 'agente da passiva', 0], [cap(x.o), 'sujeito', 1]]);
    return { ...s.mc(cap(f), ['Sujeito', 'Complemento direto', 'Complemento indireto', 'Agente da passiva']), q: `Passa a frase para a passiva. Que função passa a ter «${q}»?`, visual: an([x.suj[0], x.v, x.o + '.']), porque: `Fica «${x.certa}» O antigo ${i ? 'complemento direto passa a sujeito' : 'sujeito passa a agente da passiva'}.` };
  } },
  { n: 3, g(s) {
    const nomes = s.um([['Os alunos', 'que treinaram', 'venceram a prova', 'os alunos'], ['Os livros', 'que estão na estante', 'são da biblioteca', 'os livros'], ['As maçãs', 'que caíram', 'ficaram pisadas', 'as maçãs'], ['Os atletas', 'que chegaram cedo', 'fizeram o aquecimento', 'os atletas'], ['Os cães', 'que ladram muito', 'ficam no quintal', 'os cães'], ['As salas', 'que têm janelas grandes', 'são mais frescas', 'as salas'], ['Os turistas', 'que trouxeram mapa', 'encontraram o castelo', 'os turistas'], ['As colegas', 'que levaram guarda-chuva', 'não se molharam', 'as colegas'], ['Os bolos', 'que levam chocolate', 'desapareceram depressa', 'os bolos'], ['Os bancos', 'que foram pintados', 'ainda estão frescos', 'os bancos']]);
    const apos = s.sim(), diz = s.sim() ? 'apositivo' : 'restritivo', certa = apos === (diz === 'apositivo');
    return { tipo: 'vf', q: `A parte A é um modificador do nome ${diz}.`, visual: an(apos ? [nomes[0] + ',', nomes[1] + ',', nomes[2] + '.'] : [nomes[0], nomes[1], nomes[2] + '.'], { letras: ['p2'] }), certa, porque: apos ? `Está entre vírgulas e só acrescenta informação sobre «${nomes[3]}» (sem limitar de quais se fala): é apositivo.` : `Não tem vírgulas e limita de quem se fala (nem todos, só esses): é restritivo.` };
  } },
  { n: 3, g(s) {
    const f = s.um(['complemento direto', 'complemento oblíquo', 'predicativo do sujeito']), suj = s.um(SUJ), d = dativa(s);
    const p = f === 'complemento direto' ? [[d.suj[0], 'sujeito'], [d.v, 'verbo'], [d.cd[0], 'complemento direto'], [d.ci[0], 'complemento indireto'], [d.q, 'modificador']]
      : f === 'complemento oblíquo' ? (o => [[s.um(QUANDO) + ',', 'modificador'], [suj[0], 'sujeito'], [o[suj[2]], 'verbo'], [o[2], f]])(s.um(OBLP))
      : [[s.um(QUANDO) + ',', 'modificador'], [suj[0], 'sujeito'], [s.um(COPP)[suj[2]], 'verbo'], [concorda(s.um(ADJ), suj[1], suj[2]), f]];
    const fr = emFrase(p), ks = p.map((x, i) => i).filter(i => p[i][1] !== 'verbo');
    return { tipo: 'legenda', q: 'Leva cada função para o seu grupo.', visual: an(p.map((x, i) => [fr[i], x[1]])), partes: ks.map(i => 'p' + (i + 1)), banco: ['vocativo', 'agente da passiva'], porque: ks.map(i => `«${p[i][0].replace(/,$/, '')}»: ${p[i][1]}`).join('; ') + '. Confirma com quem?, o quê?, a quem? e tirando a expressão.' };
  } },
];

// Verbos. Pessoas: eu, tu, ele, nós, eles. Terminações dos regulares (sem verbos que mudem a grafia do radical).
const PES = ['eu', 'tu', 'ele', 'nós', 'eles'], TU = i => i === 2 ? 'ela' : i === 4 ? 'elas' : PES[i];
const FIM = {
  ar: { pres: 'o,as,a,amos,am', perf: 'ei,aste,ou,ámos,aram', imp: 'ava,avas,ava,ávamos,avam', mqp: 'ara,aras,ara,áramos,aram', fut: 'arei,arás,ará,aremos,arão', cond: 'aria,arias,aria,aríamos,ariam', cp: 'e,es,e,emos,em', ci: 'asse,asses,asse,ássemos,assem', cf: 'ar,ares,ar,armos,arem' },
  er: { pres: 'o,es,e,emos,em', perf: 'i,este,eu,emos,eram', imp: 'ia,ias,ia,íamos,iam', mqp: 'era,eras,era,êramos,eram', fut: 'erei,erás,erá,eremos,erão', cond: 'eria,erias,eria,eríamos,eriam', cp: 'a,as,a,amos,am', ci: 'esse,esses,esse,êssemos,essem', cf: 'er,eres,er,ermos,erem' },
  ir: { pres: 'o,es,e,imos,em', perf: 'i,iste,iu,imos,iram', imp: 'ia,ias,ia,íamos,iam', mqp: 'ira,iras,ira,íramos,iram', fut: 'irei,irás,irá,iremos,irão', cond: 'iria,irias,iria,iríamos,iriam', cp: 'a,as,a,amos,am', ci: 'isse,isses,isse,íssemos,issem', cf: 'ir,ires,ir,irmos,irem' },
};
const REG = ['cantar', 'falar', 'saltar', 'estudar', 'ajudar', 'nadar', 'acordar', 'arrumar', 'pintar', 'lavar', 'andar', 'comer', 'correr', 'vender', 'aprender', 'responder', 'partir', 'decidir', 'dividir', 'permitir', 'assistir'];
const forma = (v, t, i) => v.slice(0, -2) + FIM[v.slice(-2)][t].split(',')[i];
// Irregulares, revistos um a um: presente, perfeito, conjuntivo presente (eu, tu, ele, eles) e as bases dos outros tempos.
const P4 = [0, 1, 2, 4];
const irr = (pres, perf, cp, imp, mqp, fut, ci, cf, pp) => {
  const l = x => x.split(' '), m = b => [b, b + 's', b, b + 'm'];
  return { pres: l(pres), perf: l(perf), cp: l(cp), imp: m(imp), mqp: m(mqp), fut: ['ei', 'ás', 'á', 'ão'].map(x => fut + x), cond: ['ia', 'ias', 'ia', 'iam'].map(x => fut + x), ci: m(ci), cf: [cf, cf + 'es', cf, cf + 'em'], pp };
};
const IRR = {
  ser: irr('sou és é são', 'fui foste foi foram', 'seja sejas seja sejam', 'era', 'fora', 'ser', 'fosse', 'for', 'sido'),
  estar: irr('estou estás está estão', 'estive estiveste esteve estiveram', 'esteja estejas esteja estejam', 'estava', 'estivera', 'estar', 'estivesse', 'estiver', 'estado'),
  ter: irr('tenho tens tem têm', 'tive tiveste teve tiveram', 'tenha tenhas tenha tenham', 'tinha', 'tivera', 'ter', 'tivesse', 'tiver', 'tido'),
  ir: irr('vou vais vai vão', 'fui foste foi foram', 'vá vás vá vão', 'ia', 'fora', 'ir', 'fosse', 'for', 'ido'),
  fazer: irr('faço fazes faz fazem', 'fiz fizeste fez fizeram', 'faça faças faça façam', 'fazia', 'fizera', 'far', 'fizesse', 'fizer', 'feito'),
  dizer: irr('digo dizes diz dizem', 'disse disseste disse disseram', 'diga digas diga digam', 'dizia', 'dissera', 'dir', 'dissesse', 'disser', 'dito'),
  ver: irr('vejo vês vê veem', 'vi viste viu viram', 'veja vejas veja vejam', 'via', 'vira', 'ver', 'visse', 'vir', 'visto'),
  vir: irr('venho vens vem vêm', 'vim vieste veio vieram', 'venha venhas venha venham', 'vinha', 'viera', 'vir', 'viesse', 'vier', 'vindo'),
  trazer: irr('trago trazes traz trazem', 'trouxe trouxeste trouxe trouxeram', 'traga tragas traga tragam', 'trazia', 'trouxera', 'trar', 'trouxesse', 'trouxer', 'trazido'),
  saber: irr('sei sabes sabe sabem', 'soube soubeste soube souberam', 'saiba saibas saiba saibam', 'sabia', 'soubera', 'saber', 'soubesse', 'souber', 'sabido'),
  poder: irr('posso podes pode podem', 'pude pudeste pôde puderam', 'possa possas possa possam', 'podia', 'pudera', 'poder', 'pudesse', 'puder', 'podido'),
  querer: irr('quero queres quer querem', 'quis quiseste quis quiseram', 'queira queiras queira queiram', 'queria', 'quisera', 'querer', 'quisesse', 'quiser', 'querido'),
};
/** Forma de qualquer verbo da lista; pessoa i (0 eu, 1 tu, 2 ele, 4 eles) para os irregulares. */
const conj = (v, t, i) => IRR[v] ? IRR[v][t][P4.indexOf(i)] : forma(v, t, i);
const sorteiaVerbo = s => { const v = s.sim() ? s.um(REG) : s.um(Object.keys(IRR)), i = s.um(IRR[v] ? P4 : [0, 1, 2, 3, 4]); return [v, i]; };
const NOME_T = { pres: 'presente', perf: 'pretérito perfeito', imp: 'pretérito imperfeito', mqp: 'pretérito mais-que-perfeito', fut: 'futuro', cond: 'condicional', cp: 'presente do conjuntivo', ci: 'imperfeito do conjuntivo', cf: 'futuro do conjuntivo' };
const TERM = { pres: 'fala de agora ou de um hábito atual', perf: 'é uma ação acabada no passado', imp: 'é uma ação que durava ou se repetia no passado', mqp: 'é anterior a outra ação passada; a forma simples leva -ra', fut: 'acontece depois; a terminação é típica do futuro', cond: 'depende de uma condição; a terminação é -ria' };
/** A forma identifica um só tempo nesta pessoa (evita cantamos/cantámos iguais, etc.). */
const unica = (v, t, i) => ['pres', 'perf', 'imp', 'mqp', 'fut', 'cond'].filter(x => conj(v, x, i) === conj(v, t, i)).length === 1;
const sorteiaForma = (s, tempos) => { let v, i, t; do { [v, i] = sorteiaVerbo(s); t = s.um(tempos); } while (!unica(v, t, i)); return { v, i, t, f: conj(v, t, i) }; };
const HIPOTESE = { cp: ['Talvez', 'ainda hoje.'], ci: ['Se', 'nesse dia, avisávamos.'], cf: ['Quando', 'avisa.'] };

G['verbos-modos'] = [
  { n: 1, g(s) {
    const x = sorteiaForma(s, ['imp', 'perf', 'mqp']), outro = s.um([['passado', 'o filme começou'], ['presente', 'agora descanso'], ['futuro', 'depois saio']]);
    return { ...s.mc(cap(NOME_T[x.t]), s.baralha(['Presente', 'Pretérito perfeito', 'Pretérito imperfeito', 'Pretérito mais-que-perfeito', 'Futuro'].filter(o => o !== cap(NOME_T[x.t])))), q: 'Em que tempo está o verbo da caixa A?', visual: { v: 'tempos', marcos: [['passado', `${TU(x.i)} ${x.f}`], outro], letras: ['t1'] }, porque: `«${x.f}», do verbo «${x.v}», ${TERM[x.t]}: ${NOME_T[x.t]}.` };
  } },
  { n: 1, g(s) {
    const m = s.int(0, 3), [v, i] = sorteiaVerbo(s), fim = { ir: 'ao museu', ser: 'capitão', ter: 'tempo', estar: 'na biblioteca', vir: 'cá', ver: 'o jogo', saber: 'a resposta', poder: 'ajudar', querer: 'jogar', fazer: 'isso', dizer: 'a verdade', trazer: 'o mapa' }[v] || { andar: 'de bicicleta', falar: 'com a avó', assistir: 'ao jogo', responder: 'depressa', decidir: 'depressa', permitir: 'isso', acordar: 'cedo', nadar: 'na piscina', vender: 'bolos', aprender: 'xadrez', partir: 'de comboio', comer: 'sopa', correr: 'no parque', saltar: 'à corda', dividir: 'o bolo', arrumar: 'a sala', pintar: 'o muro', lavar: 'a loiça', cantar: 'no coro', estudar: 'Português', ajudar: 'em casa' }[v];
    const IMP = [['Arruma a tua mochila!', 'arruma'], ['Fecha a porta, por favor.', 'fecha'], ['Come a sopa toda.', 'come'], ['Abre o caderno na página dez.', 'abre'], ['Lava as mãos antes do lanche.', 'lava'], ['Espera por mim no portão.', 'espera'], ['Responde à mensagem da avó.', 'responde'], ['Traz o casaco azul.', 'traz'], ['Estuda o segundo capítulo.', 'estuda'], ['Divide o bolo em oito fatias.', 'divide']];
    let f, alvo;
    if (m === 0) { alvo = conj(v, s.um(['pres', 'perf', 'fut']), i); f = `${cap(TU(i))} ${alvo} ${fim}.`; }
    else if (m === 1) { alvo = conj(v, 'cp', i); f = `Talvez ${TU(i)} ${alvo} ${fim}.`; }
    else if (m === 2) { alvo = conj(v, 'cond', i); f = `Nesse caso, ${TU(i)} ${alvo} ${fim}.`; }
    else [f, alvo] = s.um(IMP);
    return { ...s.mc(['Indicativo', 'Conjuntivo', 'Condicional', 'Imperativo'][m], ['Indicativo', 'Conjuntivo', 'Condicional', 'Imperativo']), q: `Em que modo está o verbo «${alvo}»?`, visual: msg(f, s.um(['Rui', 'Yara', 'Dinis', 'Leonor'])), porque: ['O indicativo apresenta um facto como certo, no passado, no presente ou no futuro.', '«Talvez» exprime dúvida e pede o conjuntivo.', 'A terminação -ria mostra o condicional: a ação depende de uma condição.', 'É uma ordem ou um pedido dirigido diretamente a «tu»: imperativo.'][m] };
  } },
  { n: 1, g(s) {
    const x = sorteiaForma(s, ['pres', 'perf', 'imp', 'fut']), quando = { pres: 'hoje', perf: 'ontem', imp: 'dantes', fut: 'amanhã' }[x.t];
    return { tipo: 'escreve', q: `Completa a caixa A com o verbo «${x.v}» no ${NOME_T[x.t]}.`, visual: { v: 'tempos', marcos: [[{ pres: 'presente', fut: 'futuro' }[x.t] || 'passado', `${quando} ${TU(x.i)} ___`]], letras: ['t1'] }, certas: [x.f], porque: `No ${NOME_T[x.t]}, a forma de «${TU(x.i)}» é «${x.f}».${x.i === 1 && x.t === 'perf' ? ' Não leva «s» no fim: a forma em -stes é de «vós».' : ''}` };
  } },
  { n: 2, g(s) {
    const [v, i] = sorteiaVerbo(s), t = s.um(['cp', 'ci', 'cf']), [a, b] = HIPOTESE[t], certa = conj(v, t, i);
    return { ...s.mc(certa, s.baralha([conj(v, 'pres', i), conj(v, 'fut', i), conj(v, 'cp', i), conj(v, 'ci', i), conj(v, 'cf', i), conj(v, 'imp', i)])), q: `Completa com o verbo «${v}» no ${NOME_T[t]}.`, visual: msg(`${a} ${TU(i)} ___${t === 'cf' ? ', ' : ' '}${b}`, 'Tomás'), porque: `${t === 'cp' ? '«Talvez» pede o presente' : t === 'ci' ? 'A hipótese com «se» pede o imperfeito' : '«Quando», a apontar para o futuro, pede o futuro'} do conjuntivo: «${certa}».` };
  } },
  { n: 2, g(s) {
    const v = s.um([...REG, ...Object.keys(IRR)].filter(v => !['ser', 'estar', 'ter', 'vir', 'ir'].includes(v))), i = s.um([0, 1, 2, 4]), pp = IRR[v]?.pp || v.slice(0, -2) + (v.endsWith('ar') ? 'ado' : 'ido'), aux = ['tinha', 'tinhas', 'tinha', 'tínhamos', 'tinham'][i];
    const certa = conj(v, 'mqp', i);
    return { tipo: 'escreve', certas: [certa], q: `Escreve a forma simples equivalente a «${aux} ${pp}» («${TU(i)}»).`, visual: { v: 'tempos', marcos: [['passado', `${TU(i)} ${aux} ${pp}`], ['passado', 'o telefone tocou']] }, porque: `«${cap(aux)}» + particípio é o mais-que-perfeito composto. O simples leva -ra: «${certa}».` };
  } },
  { n: 2, g(s) {
    const ind = [], cnj = [];
    for (let k = 0; k < 3; k++) { const x = sorteiaForma(s, ['perf', 'imp', 'fut']); ind.push(`${cap(TU(x.i))} ${x.f.toUpperCase()}.`); const [v, i] = sorteiaVerbo(s), t = s.um(['cp', 'ci', 'cf']); cnj.push(`${HIPOTESE[t][0]} ${TU(i)} ${conj(v, t, i).toUpperCase()}…`); }
    return { tipo: 'grupos', q: 'Indicativo ou conjuntivo? Separa as formas em maiúsculas.', grupos: ['Indicativo', 'Conjuntivo'], itens: porGrupos(s, [ind, cnj]), porque: 'O indicativo apresenta factos. O conjuntivo exprime dúvida, hipótese ou desejo, depois de «talvez», «se» ou «quando» (futuro).' };
  } },
  { n: 2, g(s) {
    const v = s.um(REG), r = v.slice(0, -2), ar = v.endsWith('ar'), er = v.endsWith('er'), pessoal = s.um([v + 'mos', v + 'es']);
    return { tipo: 'pares', q: `Liga cada forma do verbo «${v}» ao seu nome.`, pares: [[v, 'infinitivo impessoal'], [r + (ar ? 'ando' : er ? 'endo' : 'indo'), 'gerúndio'], [r + (ar ? 'ado' : 'ido'), 'particípio'], [pessoal, 'infinitivo pessoal']], porque: 'A terminação -ndo é o gerúndio, -do é o particípio e o infinitivo pessoal junta a pessoa (-es, -mos).' };
  } },
  { n: 3, g(s) {
    let v, i, l; const T = ['mqp', 'imp', 'pres', 'fut', 'cond', 'perf'];
    do { [v, i] = sorteiaVerbo(s); l = s.varios(T, 4).map(t => [t, conj(v, t, i)]); } while (new Set(l.map(x => x[1])).size < 4 || l.some(([t]) => !unica(v, t, i)));
    return { tipo: 'ordena', q: `Ordena as formas de «${v}» (${TU(i)}): ${l.map(([t]) => NOME_T[t].replace('pretérito ', '')).join(', ')}.`, itens: l.map(x => x[1]), porque: `Olha para as terminações: ${l.map(([t, f]) => `«${f}» é ${NOME_T[t]}`).join('; ')}.` };
  } },
  { n: 3, g(s) {
    const x = passiva(s);
    return { ...s.mc(x.certa, x.erradas), q: 'Qual é a forma passiva desta frase?', visual: an([x.suj[0], x.v, x.o + '.']), porque: `«${cap(x.v)}» está no ${TEMPOS[x.t]}: «ser» fica nesse tempo. O particípio concorda com «${x.o}» e o sujeito passa a agente.` };
  } },
];

// Complemento direto → pronome: [forma, forma antes do pronome, l/n/'' (letra que o pronome ganha)]
const CLIT = [
  ...[['comi', 'comi', ''], ['fez', 'fê', 'l'], ['comemos', 'comemo', 'l'], ['vou comprar', 'vou comprá', 'l'], ['compraram', 'compraram', 'n']].map(v => [...v, [['o bolo', 'm', 0], ['a pera', 'f', 0], ['os pastéis', 'm', 1], ['as bolachas', 'f', 1]]]),
  ...[['abri', 'abri', ''], ['fecharam', 'fecharam', 'n'], ['quero abrir', 'quero abri', 'l'], ['lavo', 'lavo', ''], ['vamos pintar', 'vamos pintá', 'l']].map(v => [...v, [['o portão', 'm', 0], ['a porta', 'f', 0], ['os vidros', 'm', 1], ['as janelas', 'f', 1]]]),
  ...[['escreveu', 'escreveu', ''], ['viram', 'viram', 'n'], ['vou ler', 'vou lê', 'l'], ['fazemos', 'fazemo', 'l'], ['dão', 'dão', 'n'], ['faz', 'fá', 'l']].map(v => [...v, [['o resumo', 'm', 0], ['a legenda', 'f', 0], ['os avisos', 'm', 1], ['as instruções', 'f', 1]]]),
  ...[['guardou', 'guardou', ''], ['guardaram', 'guardaram', 'n'], ['levam', 'levam', 'n'], ['levamos', 'levamo', 'l'], ['põe', 'põe', 'n'], ['posso levar', 'posso levá', 'l'], ['encontrou', 'encontrou', ''], ['arrumava', 'arrumava', ''], ['vais ver', 'vais vê', 'l']].map(v => [...v, [['o mapa', 'm', 0], ['a mochila', 'f', 0], ['os livros', 'm', 1], ['as chaves', 'f', 1]]]),
];
const pron = (tipo, g, pl) => tipo + (g === 'f' ? 'a' : 'o') + (pl ? 's' : '');
const COPAUX = [
  [['A sopa ESTÁ quente.', 'O céu FICOU cinzento.', 'A Yara PARECE contente.', 'Os gatos CONTINUAM calados.', 'O Rui ANDA preocupado.', 'As ruas PERMANECEM vazias.', 'O meu avô É carpinteiro.', 'As flores ESTÃO murchas.', 'O Dinis TORNOU-SE guia.'], 'copulativo'],
  [['O Rui ESTÁ a cozinhar.', 'Nós TEMOS treinado muito.', 'Elas VÃO aprender xadrez.', 'O muro FOI pintado ontem.', 'O gato ANDA a caçar.', 'Eu HAVIA guardado o mapa.', 'A carta SERÁ enviada amanhã.', 'O João VEM a correr.', 'Tu TINHAS saído.'], 'auxiliar'],
];
// Frases [texto em partes, subclasse]
const SUB = {
  'intransitivo': [['O bebé', 'adormeceu.'], ['O gato', 'ressona.'], ['A lua', 'brilhou.'], ['As crianças', 'riram.'], ['O avô', 'tossiu.'], ['A campainha', 'tocou.'], ['Os pássaros', 'voaram.'], ['A Leonor', 'espirrou.']],
  'transitivo direto': [['A Yara', 'abriu', 'a janela.'], ['O Rui', 'comeu', 'uma pera.'], ['Os alunos', 'plantaram', 'duas árvores.'], ['A avó', 'conta', 'histórias.'], ['O Dinis', 'arrumou', 'o quarto.'], ['A turma', 'visitou', 'o museu.'], ['A Inês', 'leu', 'o conto.'], ['O vizinho', 'lavou', 'o carro.']],
  'transitivo indireto': [['O Tomás', 'telefonou', 'à tia.'], ['A Matilde', 'precisa', 'de um compasso.'], ['O público', 'agradeceu', 'aos atores.'], ['Eu', 'obedeci', 'à treinadora.'], ['O Gonçalo', 'gosta', 'de futebol.'], ['A carta', 'agradou', 'ao professor.'], ['Nós', 'pensamos', 'nas férias.'], ['A Leonor', 'respondeu', 'ao avô.']],
  'transitivo direto e indireto': [['A Matilde', 'ofereceu', 'um postal', 'à tia.'], ['O Rui', 'emprestou', 'a bola', 'ao primo.'], ['O carteiro', 'entregou', 'a encomenda', 'à vizinha.'], ['A professora', 'devolveu', 'os testes', 'aos alunos.'], ['O avô', 'contou', 'uma história', 'aos netos.'], ['A Yara', 'mostrou', 'o desenho', 'à mãe.'], ['O Dinis', 'enviou', 'uma mensagem', 'ao Gil.']],
  'copulativo': [['O mar', 'está', 'calmo.'], ['A sala', 'ficou', 'perfumada.'], ['Os bolos', 'parecem', 'bons.'], ['A Inês', 'continua', 'atenta.'], ['O meu tio', 'é', 'bombeiro.'], ['As ruas', 'permanecem', 'desertas.'], ['O Gil', 'anda', 'distraído.']],
};

G['rev-verbos-passiva'] = [
  { n: 1, g(s) {
    const tipos = Object.keys(SUB), k = s.um(tipos), p = s.um(SUB[k]);
    return { ...s.mc(k, s.baralha(tipos.filter(t => t !== k))), q: 'Nesta frase, o verbo é…', visual: an(p), porque: { 'intransitivo': 'A frase fica completa sem complementos.', 'transitivo direto': 'Pede um complemento direto, que responde a «o quê?».', 'transitivo indireto': 'Pede um complemento com preposição (indireto ou oblíquo).', 'transitivo direto e indireto': 'Pede os dois: «o quê?» e «a quem?».', 'copulativo': 'Liga o sujeito a uma característica, o predicativo do sujeito.' }[k] + ` Por isso, «${p[1]}» é ${k}.` };
  } },
  { n: 1, g(s) { return { tipo: 'grupos', q: 'O verbo em maiúsculas é copulativo ou auxiliar?', grupos: ['Copulativo', 'Auxiliar'], itens: porGrupos(s, COPAUX.map(x => x[0])), porque: 'O auxiliar traz outro verbo principal atrás (a cozinhar, treinado). O copulativo liga o sujeito a uma característica.' }; } },
  { n: 2, g(s) {
    const x = passiva(s);
    return { ...s.mc(x.certa, x.erradas), q: `Qual é a passiva da frase da mensagem?`, visual: msg(x.ativa, s.um(['Inês', 'Tomás', 'Yara'])), porque: `«${cap(x.v)}» está no ${TEMPOS[x.t]}, por isso «ser» também. O particípio concorda com «${x.o}», o novo sujeito.` };
  } },
  { n: 2, g(s) {
    const l = []; for (const [f, p, objs] of s.varios(TD, 3)) { const o = s.um(objs); l.push({ o, r: part(p, o[1], o[2]), p, inf: INFIN[p], aux: SER[0][o[2]] }); }
    const certas = l.map(x => x.r), x = l[0], intr = [part(x.p, x.o[1] === 'f' ? 'm' : 'f', x.o[2]), part(x.p, x.o[1], 1 - x.o[2])];
    return { tipo: 'lacunas', q: 'Completa com o particípio certo.', frase: l.map(x => `${cap(x.o[0])} ${x.aux} ___ (${x.inf}).`).join(' '), certas, banco: s.baralha([...certas, ...intr]), porque: 'Na passiva, o particípio concorda com o sujeito em género e número: ' + l.map(x => `${x.o[0]} → ${x.r}`).join('; ') + '.' };
  } },
  { n: 2, g(s) {
    const [f, raiz, t, objs] = s.um(CLIT), [o, g, pl] = s.um(objs), certa = `${raiz}-${pron(t, g, pl)}`;
    const erradas = [`${f}-${pron('', g, pl)}`, `${raiz}-${pron(t === 'n' ? 'l' : 'n', g, pl)}`, `${f}-lhe${pl ? 's' : ''}`, `${f}-${pron('n', g, pl)}`, `${raiz}-${pron(t, g === 'f' ? 'm' : 'f', pl)}`];
    return { ...s.mc(certa, erradas), q: `Substitui «${o}» por um pronome em «${f} ${o}».`, visual: an([f, o], { nomes: false }), porque: t === 'n' ? `A forma acaba em som nasal (-m, -ão, -õe), por isso o pronome fica «${pron(t, g, pl)}»: ${certa}.` : t === 'l' ? `A forma acaba em -r, -s ou -z: essa letra cai e o pronome fica «${pron(t, g, pl)}»: ${certa}.` : `A forma acaba em vogal oral, por isso usa-se «${pron('', g, pl)}»: ${certa}. «Lhe» é do complemento indireto.` };
  } },
  { n: 3, g(s) {
    const x = passiva(s), ativa = x.ativa;
    const erradas = [...[0, 1, 2, 3].filter(t => t !== x.t).map(t => `${x.suj[0]} ${TD.find(y => y[1] === x.p)[0][t][x.suj[2]]} ${x.o}.`), `${cap(x.o)} ${x.v} ${baixa(x.suj[0])}.`];
    return { ...s.mc(ativa, s.baralha(erradas)), q: 'Qual é a frase ativa correspondente?', visual: an([cap(x.o), `${SER[x.t][x.pl]} ${part(x.p, x.g, x.pl)}`, x.suj[3] + '.']), porque: `O agente volta a ser sujeito e o sujeito passa a complemento direto. «${cap(SER[x.t][x.pl])}» indica o ${TEMPOS[x.t]}: «${x.v}».` };
  } },
  { n: 3, g(s) {
    const [suj, o] = s.um([['O muro', 'pintado'], ['A janela', 'aberta'], ['O jantar', 'preparado'], ['A peça', 'ensaiada'], ['O jardim', 'regado'], ['A sala', 'arrumada'], ['O bolo', 'feito'], ['A carta', 'escrita'], ['O palco', 'montado'], ['A horta', 'cuidada']]);
    const fem = suj[0] === 'A', inf = { pintado: 'pintar', aberta: 'abrir', preparado: 'preparar', ensaiada: 'ensaiar', regado: 'regar', arrumada: 'arrumar', feito: 'fazer', escrita: 'escrever', montado: 'montar', cuidada: 'cuidar' }[o];
    const [f, n, aux] = s.um([[`vai ser ${o}`, 2, '«vai» (futuro) e «ser» (passiva)'], [`tinha sido ${o}`, 2, '«tinha» (tempo composto) e «sido» (passiva)'], [`tem sido ${o}`, 2, '«tem» e «sido»'], [`foi ${o}`, 1, '«foi» (passiva)'], [`será ${o}`, 1, '«será» (passiva)'], ['vai ficar', 1, '«vai»'], [`está a ser ${o}`, 2, '«está» e «ser»'], [`vai estar a ser ${o}`, 3, '«vai», «estar» e «ser»']]);
    const texto = f === 'vai ficar' ? `${suj} vai ficar ${fem ? 'bonita' : 'bonito'}.` : `${suj} ${f}.`;
    return { tipo: 'num', q: 'Quantos verbos auxiliares há na frase da mensagem?', visual: msg(texto, 'Leonor'), certa: n, porque: f === 'vai ficar' ? 'Há um só auxiliar, «vai». «Ficar» é o verbo principal, aqui copulativo.' : `Os auxiliares são ${aux}. O verbo principal é «${inf}», no particípio.` };
  } },
  { n: 2, g(s) {
    const x = passiva(s), passivaF = s.sim(), suj = x.suj[0];
    return passivaF ? { tipo: 'toca', q: 'Toca na parte que, na voz ativa, passa a sujeito.', visual: an([cap(x.o), `${SER[x.t][x.pl]} ${part(x.p, x.g, x.pl)}`, x.suj[3] + '.']), certa: 'p3', porque: `O agente da passiva é o sujeito da ativa: «${x.ativa}»` }
      : { tipo: 'toca', q: 'Toca na parte que passa a sujeito na voz passiva.', visual: an([suj, x.v, x.o + '.']), certa: 'p3', porque: `Passa a sujeito o complemento direto: «${x.certa}»` };
  } },
  { n: 1, g(s) {
    const x = passiva(s);
    return { tipo: 'escreve', q: 'Escreve o agente da passiva da frase do aviso, com a preposição.', visual: doc('Aviso', x.certa), certas: [x.suj[3]], porque: `O agente diz quem fez a ação e começa por «por»: aqui, «${x.suj[3]}».` };
  } },
];

// Orações. Coordenadas [1.ª, 2.ª (com a conjunção)]
const COORD = {
  'copulativa': [['O Rui pôs a mesa', 'e acendeu o forno.'], ['A Yara leu o conto', 'e fez um resumo.'], ['Não estudou', 'nem descansou.'], ['O Dinis não telefonou', 'nem escreveu.'], ['Abri a janela', 'e entrou uma borboleta.'], ['A Inês canta no coro', 'e toca flauta.'], ['Fomos à praia', 'e apanhámos conchas.']],
  'adversativa': [['Estudei muito,', 'mas estava nervoso.'], ['Queria ir à piscina,', 'mas começou a chover.'], ['A sopa parece boa,', 'mas está fria.'], ['O Tomás correu,', 'mas perdeu o autocarro.'], ['Treinámos bastante,', 'mas perdemos o jogo.'], ['A mala é pequena,', 'mas cabe lá tudo.'], ['A Leonor foi à loja,', 'mas já estava fechada.']],
  'disjuntiva': [['Vens connosco', 'ou ficas em casa?'], ['Arrumas o quarto', 'ou lavas a loiça.'], ['Telefona-me hoje', 'ou manda uma mensagem.'], ['Vamos de comboio', 'ou apanhamos o autocarro?'], ['Ou estudas agora', 'ou estudas depois do jantar.'], ['Lês o livro', 'ou vês o filme?'], ['A Matilde almoça na escola', 'ou vai a casa.']],
  'conclusiva': [['Está a chover,', 'logo levamos o guarda-chuva.'], ['O semáforo está vermelho,', 'logo não podemos passar.'], ['Treinaste muito,', 'logo estás preparada.'], ['A loja já fechou,', 'logo voltamos amanhã.'], ['Não há pão,', 'logo vou à padaria.'], ['O teste é amanhã,', 'logo tenho de estudar hoje.'], ['O gato miou,', 'logo quer comida.']],
  'explicativa': [['Leva um casaco,', 'pois está frio.'], ['Deve ser tarde,', 'pois o sol está a pôr-se.'], ['Fala mais baixo,', 'que o bebé está a dormir.'], ['O Rui deve estar em casa,', 'pois a luz está acesa.'], ['Despacha-te,', 'que já tocou.'], ['Choveu de noite,', 'pois o chão está molhado.'], ['Não entres agora,', 'que o chão está molhado.']],
};
// Subordinadas [subordinante, subordinada]
const SUBO = {
  'adverbial causal': [['O Rui faltou', 'porque estava doente.'], ['Saímos cedo', 'porque havia trânsito.'], ['A Yara ficou em casa', 'visto que tinha febre.'], ['Levei o casaco', 'porque estava frio.'], ['O treino foi adiado', 'visto que o pavilhão estava fechado.'], ['A Inês sorriu', 'porque recebeu uma boa notícia.']],
  'adverbial temporal': [['O telefone tocou', 'enquanto jantávamos.'], ['Saímos todos', 'quando tocou.'], ['A Leonor telefona', 'logo que chega.'], ['O gato esconde-se', 'quando há trovoada.'], ['O Dinis ouve música', 'enquanto arruma o quarto.'], ['Vamos lanchar', 'quando acabarmos o trabalho.']],
  'adverbial final': [['Falei alto', 'para que me ouvissem.'], ['Abri a janela', 'a fim de que entrasse ar.'], ['A avó acendeu a luz', 'para que víssemos melhor.'], ['O Tomás treina muito', 'para entrar na equipa.'], ['Deixei um recado', 'para que não se esqueçam.'], ['Poupei a mesada', 'para comprar uma bicicleta.']],
  'adverbial condicional': [['Ficamos em casa', 'se chover.'], ['Telefona-me', 'caso precises de ajuda.'], ['Vamos ao parque', 'se fizer sol.'], ['Podes usar o meu mapa', 'desde que o devolvas.'], ['O jogo será adiado', 'caso o campo esteja alagado.'], ['Chegamos a tempo', 'se sairmos agora.']],
  'substantiva completiva': [['A Inês disse', 'que vinha.'], ['O Dinis perguntou', 'se o teste era na sexta.'], ['Acho', 'que tens razão.'], ['A professora pediu', 'que fizéssemos silêncio.'], ['O Rui garantiu', 'que estudava.'], ['Não sei', 'se a biblioteca está aberta.'], ['Espero', 'que gostes do presente.']],
  'adjetiva relativa restritiva': [['Trouxe o casaco', 'que me deste.'], ['Li o livro', 'que me recomendaste.'], ['Perdi a mochila', 'que era azul.'], ['Os alunos gostaram do jogo', 'que inventámos.'], ['Encontrei a chave', 'que procuravas.'], ['Cantámos a canção', 'que ouvimos ontem.']],
};
const CONJ = [['mas', ['O dia está lindo, ___ tenho de ficar em casa.', 'O bolo parece bom, ___ está salgado.', 'A mochila é pequena, ___ cabe lá tudo.', 'O mapa é antigo, ___ ainda serve.']], ['portanto', ['Treinei muito, ___ estou preparado.', 'Está a chover muito, ___ ficamos em casa.', 'Já fiz os trabalhos, ___ posso ir brincar.', 'A bateria acabou, ___ o ecrã ficou preto.']], ['para que', ['Fala devagar ___ todos percebam.', 'Vou anotar a data ___ não me esqueça.', 'Fechei a janela ___ o gato não saia.', 'A avó pôs os óculos ___ pudesse ler.']], ['porque', ['Levei o guarda-chuva ___ ia chover.', 'A Yara não veio ___ está constipada.', 'O Rui adormeceu ___ estava cansado.', 'Acendi a luz ___ já era de noite.']], ['ou', ['Queres sumo ___ preferes água?', 'Vamos a pé ___ vamos de bicicleta?', 'Fazes o resumo hoje ___ fazes amanhã?']], ['se', ['Aviso-te ___ souber alguma coisa.', 'Vamos ao rio ___ estiver calor.', 'Empresto-te o livro ___ o quiseres ler.']]];
const TRES = [['Se terminares cedo,', 'telefona-me', 'para combinarmos o passeio.', 'condicional'], ['Quando chegou,', 'a Yara abriu o frigorífico', 'para preparar o lanche.', 'temporal'], ['Como estava frio,', 'o Rui vestiu o casaco', 'para não se constipar.', 'causal'], ['Logo que tocou,', 'saímos a correr', 'para apanhar o autocarro.', 'temporal'], ['Se nevar,', 'vamos à serra', 'para fazer um boneco de neve.', 'condicional'], ['Porque queria aprender,', 'o Dinis inscreveu-se no curso', 'para que o ensinassem.', 'causal'], ['Enquanto a sopa fervia,', 'o avô pôs a mesa', 'para jantarmos cedo.', 'temporal'], ['Caso tenhas dúvidas,', 'fala com a professora', 'para que te explique de novo.', 'condicional'], ['Visto que era sábado,', 'a Inês acordou tarde', 'para descansar.', 'causal'], ['Quando recebeu o prémio,', 'o Tomás subiu ao palco', 'para agradecer.', 'temporal'], ['Se acordares cedo,', 'rega as plantas', 'para não murcharem.', 'condicional'], ['Como faltava leite,', 'a Matilde foi à mercearia', 'para fazer as panquecas.', 'causal'], ['Enquanto esperava,', 'o Gonçalo abriu um livro', 'para passar o tempo.', 'temporal'], ['Visto que ia chover,', 'o avô recolheu a roupa', 'para que não se molhasse.', 'causal']];
const sv = t => t.replace(/[,.?]$/, '');

G['oracoes'] = [
  { n: 1, g(s) {
    const k = s.int(1, 4), v = s.varios(['abri o caderno', 'lanchei', 'arrumei a mochila', 'liguei à avó', 'li a notícia', 'reguei as plantas', 'fiz o resumo', 'pus a mesa', 'dei comida ao gato', 'tomei banho'], k);
    const t = cap(k === 1 ? v[0] : v.slice(0, -1).join(', ') + ' e ' + v[k - 1]) + '.';
    return { tipo: 'num', q: 'Quantas orações há na primeira frase da mensagem?', visual: msg(`${t} Até já!`, s.um(['Rui', 'Yara', 'Gonçalo'])), certa: k, porque: `Cada verbo principal é o centro de uma oração: ${v.map(x => `«${x.split(' ')[0]}»`).join(', ')}.` };
  } },
  { n: 1, g(s) {
    const tipos = Object.keys(COORD), k = s.um(tipos), [a, b] = s.um(COORD[k]);
    return { ...s.mc(cap(k), s.baralha(tipos.filter(t => t !== k)).map(cap)), q: 'Que tipo de oração coordenada é a parte A?', visual: an([a, b], { letras: ['p2'] }), porque: { copulativa: 'Junta (soma) uma ideia à outra.', adversativa: 'Apresenta um contraste com o que se esperava.', disjuntiva: 'Apresenta uma alternativa.', conclusiva: 'Tira uma conclusão da primeira ideia.', explicativa: 'Justifica o que se acabou de dizer ou de supor.' }[k] + ` «${cap(b.replace(/^Ou /, 'ou ').split(' ')[0].toLowerCase())}» introduz uma coordenada ${k}.` };
  } },
  { n: 2, g(s) {
    const tipos = Object.keys(SUBO), k = s.um(tipos), [a, b] = s.um(SUBO[k]);
    return { ...s.mc(cap(k), s.baralha(tipos.filter(t => t !== k)).map(cap)), q: 'A parte A é uma oração subordinada…', visual: an([a, b], { letras: ['p2'] }), porque: { 'adverbial causal': 'Responde a «porquê?»: indica a causa.', 'adverbial temporal': 'Responde a «quando?»: situa no tempo.', 'adverbial final': 'Responde a «para quê?»: indica a finalidade.', 'adverbial condicional': 'Responde a «em que condição?».', 'substantiva completiva': 'Pode trocar-se por «isso»: completa o verbo.', 'adjetiva relativa restritiva': 'O «que» retoma um nome (o qual, a qual) e diz de qual se fala.' }[k] + ` Começa em «${b.split(' ')[0]}».` };
  } },
  { n: 2, g(s) {
    const l = s.varios(CONJ, 3), certas = l.map(x => x[0]), extra = s.varios(CONJ.map(x => x[0]).filter(c => !certas.includes(c) && !(c === 'se' && certas.includes('porque'))), 2);
    return { tipo: 'lacunas', q: 'Completa com os conectores que dão sentido às frases.', frase: l.map(x => s.um(x[1])).join(' '), certas, banco: s.baralha([...certas, ...extra]), porque: 'Vê a relação entre as duas ideias: ' + certas.map(c => `«${c}» ${{ mas: 'contrasta', portanto: 'conclui', 'para que': 'indica a finalidade', porque: 'dá a causa', ou: 'dá a escolher', se: 'põe uma condição' }[c]}`).join('; ') + '.' };
  } },
  { n: 2, g(s) {
    const casos = [['Estava a chover.', 'Saímos sem casaco.', 'mas'], ['A Yara estudou.', 'Teve boa nota.', 'por isso'], ['O Rui ficou em casa.', 'Estava com febre.', 'porque'], ['A loja estava aberta.', 'Não comprámos nada.', 'mas'], ['O Dinis perdeu o autocarro.', 'Chegou atrasado.', 'por isso'], ['A Inês levou uma manta.', 'Sentia frio.', 'porque'], ['O bolo queimou-se.', 'Ainda o comemos.', 'mas'], ['Não havia luz.', 'Acendemos velas.', 'por isso'], ['A turma aplaudiu.', 'A peça foi divertida.', 'porque'], ['O Tomás treinou pouco.', 'Ganhou a corrida.', 'mas'], ['O chão estava molhado.', 'Andámos com cuidado.', 'por isso'], ['A Leonor não telefonou.', 'O telemóvel ficou sem bateria.', 'porque'], ['A Matilde queria um gelado.', 'Não tinha dinheiro.', 'mas'], ['O mar estava agitado.', 'O barco não saiu.', 'por isso'], ['O Gonçalo sorriu.', 'Encontrou o cão.', 'porque']];
    const [a, b, c] = s.um(casos), junta = x => `${sv(a)}, ${x} ${baixa(b)}`.replace(/(^|, )(porque) (o|a) /, '$1$2 $3 ');
    const j = x => `${sv(a)}${x === 'porque' ? '' : ','} ${x} ${/^(O|A|Não|Teve|Chegou|Saímos|Estava|Ainda|Sentia|Ganhou|Acendemos|Andámos|Encontrou) /.test(b) ? baixa(b) : b}`;
    const ops = ['mas', 'por isso', 'porque', 'ou'];
    return { ...s.mc(j(c), ops.filter(x => x !== c).map(j)), q: 'Qual é a melhor forma de juntar as duas frases?', visual: msg(`${a} ${b}`, s.um(['Yara', 'Rui', 'Dinis'])), porque: { mas: 'As duas ideias contrastam: a segunda é o contrário do esperado, por isso usa «mas».', 'por isso': 'A segunda ideia é consequência da primeira, por isso usa «por isso».', porque: 'A segunda ideia explica a causa da primeira, por isso usa «porque».' }[c] };
  } },
  { n: 3, g(s) {
    const c = Object.values(COORD).flat().map(([a, b]) => `${a} ${b.replace(/^(\S+(?: que)?)/, m => m.toUpperCase())}`), sub = ['adverbial causal', 'adverbial temporal', 'adverbial condicional', 'substantiva completiva'].flatMap(k => SUBO[k]).map(([a, b]) => `${a} ${b.toUpperCase()}`);
    return { tipo: 'grupos', q: 'A parte em maiúsculas começa uma oração coordenada ou subordinada?', grupos: ['Coordenada', 'Subordinada'], itens: porGrupos(s, [c, sub]), porque: 'As coordenadas (e, mas, ou, logo, pois) juntam orações independentes. As subordinadas (porque, quando, se, que) dependem da subordinante.' };
  } },
  { n: 2, g(s) {
    const [a, m, f, t] = s.um(TRES), k = s.int(0, 2), tipo = [`subordinada ${t}`, 'subordinante', 'subordinada final'][k];
    return { tipo: 'toca', q: ['Toca na oração subordinada que vem antes da subordinante.', 'Toca na oração subordinante.', 'Toca na oração que indica a finalidade.'][k], visual: an([a, m, f]), certa: 'p' + (k + 1), porque: `«${sv([a, m, f][k])}» é a oração ${tipo}. A subordinante não depende das outras; «para» indica a finalidade.` };
  } },
  { n: 3, g(s) {
    const [a, m, f, t] = s.um(TRES);
    return { tipo: 'legenda', q: 'Leva cada nome para a sua oração.', visual: an([[a, `subordinada ${t}`], [m, 'subordinante'], [f, 'subordinada final']]), partes: ['p1', 'p2', 'p3'], banco: ['coordenada copulativa', 'completiva'], porque: `A subordinante é «${sv(m)}». «${sv(a)}» é ${t} e «${sv(f)}» indica para quê: final.` };
  } },
  { n: 3, g(s) {
    const tres = [['substantiva completiva', SUBO['substantiva completiva']], ['adjetiva relativa', SUBO['adjetiva relativa restritiva']], ['adverbial', ['adverbial causal', 'adverbial temporal', 'adverbial condicional'].flatMap(k => SUBO[k])]];
    return { tipo: 'grupos', q: 'Completiva, relativa ou adverbial? Separa pela parte em maiúsculas.', grupos: tres.map(x => cap(x[0])), itens: porGrupos(s, tres.map(([, l]) => l.map(([a, b]) => `${a} ${b.toUpperCase()}`))), porque: 'Completiva: troca-se por «isso». Relativa: o «que» retoma um nome. Adverbial: responde a porquê, quando ou em que condição.' };
  } },
];

// Classes de palavras. Frase: determinante, nome, adjetivo, verbo, advérbio.
const NOMES = [['gato', 'm'], ['cão', 'm'], ['cavalo', 'm'], ['coelho', 'm'], ['menino', 'm'], ['pássaro', 'm'], ['gata', 'f'], ['cadela', 'f'], ['menina', 'f'], ['tartaruga', 'f'], ['raposa', 'f'], ['ovelha', 'f']];
const QUAL = [['pequeno', 'pequena'], ['preto', 'preta'], ['branco', 'branca'], ['esperto', 'esperta'], ['curioso', 'curiosa'], ['manso', 'mansa'], ['assustado', 'assustada'], ['magro', 'magra'], ['feliz', 'feliz'], ['jovem', 'jovem']];
const VINT = ['dormiu', 'correu', 'saltou', 'fugiu', 'comeu', 'voltou', 'brincou', 'descansou'], ADV = ['ontem', 'depressa', 'devagar', 'hoje', 'cedo', 'ali', 'muito', 'calmamente'];
const DET = [['artigo definido', 'O', 'A'], ['artigo indefinido', 'Um', 'Uma'], ['determinante possessivo', 'O meu', 'A minha'], ['determinante possessivo', 'O nosso', 'A nossa'], ['determinante demonstrativo', 'Este', 'Esta'], ['determinante demonstrativo', 'Aquele', 'Aquela']];
const CLASSES = ['Nome', 'Verbo', 'Adjetivo', 'Advérbio', 'Preposição', 'Conjunção'];
const FAMT = [['coragem', 'corajoso', 'encorajar'], ['beleza', 'belo', 'embelezar'], ['alegria', 'alegre', 'alegrar'], ['tristeza', 'triste', 'entristecer'], ['fraqueza', 'fraco', 'enfraquecer'], ['limpeza', 'limpo', 'limpar'], ['tranquilidade', 'tranquilo', 'tranquilizar'], ['grandeza', 'grande', 'engrandecer'], ['humidade', 'húmido', 'humedecer'], ['calor', 'quente', 'aquecer'], ['sujidade', 'sujo', 'sujar'], ['medo', 'medroso', 'amedrontar'], ['amizade', 'amigável', 'confraternizar'], ['lentidão', 'lento', 'abrandar'], ['espessura', 'espesso', 'engrossar'], ['nervosismo', 'nervoso', 'enervar'], ['brilho', 'brilhante', 'brilhar'], ['cansaço', 'cansado', 'cansar'], ['surpresa', 'surpreendente', 'surpreender'], ['utilidade', 'útil', 'utilizar']];
// Palavra que muda de classe conforme a frase [frase com a palavra em maiúsculas, classe]
const HOMO = [['O JANTAR está pronto.', 'nome'], ['Vamos JANTAR cedo.', 'verbo'], ['Sentou-se num CANTO da sala.', 'nome'], ['Eu CANTO no coro.', 'verbo'], ['Ele falou MUITO.', 'advérbio'], ['Leu MUITOS livros.', 'quantificador'], ['O OLHAR da Yara brilhou.', 'nome'], ['Vou OLHAR para o céu.', 'verbo'], ['A PORTA abriu.', 'nome'], ['O Rui PORTA uma mochila.', 'verbo'], ['Comprei um lindo VESTIDO.', 'nome'], ['Já me tinha VESTIDO quando chegaste.', 'verbo'], ['O céu está CLARO.', 'adjetivo'], ['Fala CLARO, por favor.', 'advérbio'], ['O atleta é RÁPIDO.', 'adjetivo'], ['Come RÁPIDO a sopa.', 'advérbio'], ['O SABER não ocupa lugar.', 'nome'], ['Quero SABER a resposta.', 'verbo'], ['Fui À praia.', 'preposição com artigo'], ['A MENINA sorriu.', 'nome'], ['Há POUCA água.', 'quantificador'], ['Dormiu POUCO.', 'advérbio']];
const CONTR = [['de', 'o', 'do'], ['de', 'a', 'da'], ['de', 'os', 'dos'], ['em', 'o', 'no'], ['em', 'a', 'na'], ['em', 'as', 'nas'], ['a', 'o', 'ao'], ['a', 'a', 'à'], ['a', 'as', 'às'], ['por', 'o', 'pelo'], ['por', 'a', 'pela'], ['de', 'um', 'dum'], ['em', 'uma', 'numa'], ['de', 'ele', 'dele'], ['em', 'aquele', 'naquele'], ['de', 'este', 'deste']];
// Pronomes antes ou depois do verbo
const ATR = ['Não', 'Nunca', 'Já', 'Ninguém', 'Quem', 'Acho que o Rui'], PVERB = [['deu', 'o mapa'], ['mostrou', 'o desenho'], ['contou', 'a novidade'], ['enviou', 'a fotografia'], ['disse', 'a verdade'], ['emprestou', 'o compasso'], ['entregou', 'o bilhete']];
const FUT = ['dar', 'contar', 'mostrar', 'enviar', 'entregar', 'emprestar', 'telefonar', 'escrever', 'responder', 'trazer'], FUTOBJ = { dar: 'o recado', contar: 'o segredo', mostrar: 'o mapa', enviar: 'a fotografia', entregar: 'o bilhete', emprestar: 'o compasso', telefonar: 'amanhã', escrever: 'uma carta', responder: 'mais tarde', trazer: 'um presente' };

G['classes-palavras'] = [
  { n: 1, g(s) {
    const [nome, g] = s.um(NOMES), det = s.um(DET), d = det[g === 'f' ? 2 : 1], adj = s.um(QUAL)[g === 'f' ? 1 : 0], v = s.um(VINT), av = s.um(ADV), art = det[0].startsWith('artigo');
    const P = [[d, det[0]], [nome, 'nome'], [adj, 'adjetivo'], [v, 'verbo'], [av + '.', 'advérbio']], k = s.int(art ? 1 : 0, 4), c = P[k][1];
    const todas = k ? ['nome', 'adjetivo', 'verbo', 'advérbio', 'preposição'] : ['determinante possessivo', 'determinante demonstrativo', 'pronome possessivo', 'pronome demonstrativo'];
    return { ...s.mc(cap(c), s.baralha(todas.filter(x => x !== c)).map(cap)), q: 'A que classe pertence a expressão A?', visual: an(P.map(x => [x[0]]), { letras: ['p' + (k + 1)] }), porque: { nome: 'Designa um ser e aceita um determinante antes.', adjetivo: 'Caracteriza o nome e concorda com ele.', verbo: 'Indica a ação e conjuga-se.', advérbio: 'Modifica o verbo e não varia.' }[c] || `Acompanha o nome, por isso é determinante, e ${c.includes('poss') ? 'indica posse' : 'mostra de qual se fala'}.` };
  } },
  { n: 1, g(s) {
    const l = s.varios(FAMT, 2), g = ['Nome', 'Adjetivo', 'Verbo'];
    return { tipo: 'grupos', q: 'Arruma cada palavra na sua classe.', grupos: g, itens: s.baralha(l.flatMap(x => x.map((w, i) => [w, i]))), porque: 'O nome aceita «a» ou «o» antes, o adjetivo caracteriza um nome e o verbo conjuga-se (eu, tu, ele).' };
  } },
  { n: 2, g(s) {
    const [n, g] = s.um([['caderno', 'm'], ['casaco', 'm'], ['lápis', 'm'], ['livro', 'm'], ['chapéu', 'm'], ['mochila', 'f'], ['bicicleta', 'f'], ['caneta', 'f'], ['camisola', 'f'], ['cadeira', 'f']]), pos = s.sim(), det = s.sim();
    const [d, p] = pos ? (g === 'f' ? ['A minha', 'a tua'] : ['O meu', 'o teu']) : (g === 'f' ? ['Esta', 'aquela'] : ['Este', 'aquele']), a = s.um(g === 'f' ? ['nova', 'azul', 'pequena', 'bonita'] : ['novo', 'azul', 'pequeno', 'bonito']), b = s.um(g === 'f' ? ['velha', 'verde', 'grande'] : ['velho', 'verde', 'grande']);
    const c = `${det ? 'determinante' : 'pronome'} ${pos ? 'possessivo' : 'demonstrativo'}`;
    return { ...s.mc(cap(c), ['Determinante possessivo', 'Pronome possessivo', 'Determinante demonstrativo', 'Pronome demonstrativo']), q: 'A que classe pertence a expressão A?', visual: an([d, `${n} é ${a};`, p, `é ${b}.`], { letras: [det ? 'p1' : 'p3'] }), porque: det ? `«${d}» acompanha o nome «${n}»: é determinante.` : `«${p}» está no lugar de «${p} ${n}», sem repetir o nome: é pronome.` };
  } },
  { n: 2, g(s) {
    const [v, o] = s.um(PVERB), a = s.um(ATR), pr = s.um(['me', 'te', 'lhe']), suj = s.um(['o Dinis', 'a Yara', 'o avô', 'a Inês']), ha = s.sim(.75);
    const certa = !ha ? `${cap(suj)} ${v}-${pr} ${o}.` : a === 'Quem' ? `Quem ${pr} ${v} ${o}?` : a === 'Não' || a === 'Nunca' || a === 'Já' ? `${cap(suj)} ${baixa(a)} ${pr} ${v} ${o}.` : a === 'Ninguém' ? `Ninguém ${pr} ${v} ${o}.` : `Acho que ${suj} ${pr} ${v} ${o}.`;
    const erro = !ha ? `${cap(suj)} ${pr} ${v} ${o}.` : certa.replace(`${pr} ${v}`, `${v}-${pr}`), outros = [erro, certa.replace(`${pr} ${v}`, `${v} ${pr}`).replace(`${v}-${pr}`, `${v} ${pr}`), certa.replace(new RegExp(`${pr} ${v}|${v}-${pr}`), `${pr}-${v}`)];
    return { ...s.mc(certa, outros), q: 'Qual frase tem o pronome bem colocado, em português europeu?', visual: { v: 'comoSeFaz', titulo: 'Antes ou depois do verbo?', passos: ['Há palavra atratora? Pronome antes.', 'Não há? Pronome depois, com hífen.'] }, porque: ha ? `«${a.startsWith('Acho') ? 'Que' : a}» atrai o pronome para antes do verbo: «${pr} ${v}».` : `Não há palavra atratora, por isso o pronome vem depois do verbo, com hífen: «${v}-${pr}».` };
  } },
  { n: 3, g(s) {
    const v = s.um(FUT), pr = s.um(['te', 'lhe']), cond = s.sim(), i = s.int(0, 1), r = v === 'trazer' ? 'trar' : v, fim = (cond ? ['ia', 'íamos'] : ['ei', 'emos'])[i], junto = r + fim;
    return { tipo: 'escreve', certas: [`${r}-${pr}-${fim}`], q: `Acrescenta o pronome «${pr}» ao verbo da mensagem. Escreve só a nova forma verbal.`, visual: msg(`${cap(junto)} ${FUTOBJ[v]}.`, s.um(['Gil', 'Rui', 'Yara'])), porque: `No ${cond ? 'condicional' : 'futuro'}, sem palavra atratora, o pronome fica no meio do verbo: ${r} + ${pr} + ${fim}.` };
  } },
  { n: 3, g(s) {
    const [f, c] = s.um(HOMO), w = f.match(/\p{Lu}{2,}|À/u)[0];
    const certa = s.sim(), dita = certa ? c : s.um(['nome', 'verbo', 'adjetivo', 'advérbio', 'quantificador', 'preposição'].filter(x => !c.startsWith(x)));
    return { tipo: 'vf', certa, q: `Na frase da mensagem, a classe de «${w.toLowerCase()}» é: ${dita}.`, visual: msg(f, s.um(['Rui', 'Yara', 'Dinis'])), porque: `Olha para a função na frase, não só para a forma: aqui «${w.toLowerCase()}» ${{ nome: 'designa algo e tem um determinante', verbo: 'indica uma ação', adjetivo: 'caracteriza um nome', advérbio: 'modifica o verbo e não varia', quantificador: 'indica a quantidade de um nome', 'preposição com artigo': 'junta a preposição «a» ao artigo «a»' }[c]}.` };
  } },
  { n: 1, g(s) {
    const [a, b, c] = s.um(CONTR);
    return { tipo: 'escreve', q: `Como se contrai «${a} + ${b}»?`, visual: an([a, b, '?'], { nomes: false }), certas: [c], porque: `A preposição «${a}» junta-se a «${b}» e fica «${c}».` };
  } },
  { n: 2, g(s) {
    const l = s.varios(CLASSES.map((c, i) => i), 3), ex = [['mochila', 'alegria', 'serra', 'bicicleta'], ['nadou', 'escrevemos', 'ouvirás', 'pintava'], ['teimoso', 'amarela', 'veloz', 'gentil'], ['ontem', 'devagar', 'nunca', 'ali'], ['com', 'sem', 'sobre', 'até'], ['mas', 'porque', 'ou', 'nem']];
    const pal = l.map(i => s.um(ex[i])), certas = l.map(i => CLASSES[i].toLowerCase()), extra = s.varios(CLASSES.map(x => x.toLowerCase()).filter(c => !certas.includes(c)), 2);
    return { tipo: 'lacunas', q: 'Completa com a classe de cada palavra.', visual: { v: 'tabela', cab: ['N.º', 'Palavra'], linhas: pal.map((p, i) => [String(i + 1), p]) }, frase: 'A palavra 1 é ___, a 2 é ___ e a 3 é ___.', certas, banco: s.baralha([...certas, ...extra]), porque: pal.map((p, i) => `«${p}»: ${certas[i]}`).join('; ') + '. Pensa no que cada uma faz numa frase.' };
  } },
];

// Formação de palavras (listas fechadas): [palavra, prefixo, base como se escreve na palavra, sufixo]
const DERIV = [['reler', 're', 'ler', ''], ['desfazer', 'des', 'fazer', ''], ['infeliz', 'in', 'feliz', ''], ['impossível', 'im', 'possível', ''], ['desligar', 'des', 'ligar', ''], ['refazer', 're', 'fazer', ''], ['incerto', 'in', 'certo', ''], ['desigual', 'des', 'igual', ''], ['prever', 'pre', 'ver', ''], ['recomeçar', 're', 'começar', ''], ['desarrumar', 'des', 'arrumar', ''], ['injusto', 'in', 'justo', ''], ['reabrir', 're', 'abrir', ''], ['desleal', 'des', 'leal', ''], ['imprudente', 'im', 'prudente', ''],
  ['sapataria', '', 'sapat', 'aria'], ['gentileza', '', 'gentil', 'eza'], ['florista', '', 'flor', 'ista'], ['livraria', '', 'livr', 'aria'], ['felizmente', '', 'feliz', 'mente'], ['lealdade', '', 'leal', 'dade'], ['jardineiro', '', 'jardin', 'eiro'], ['pedreiro', '', 'pedr', 'eiro'], ['pescador', '', 'pesca', 'dor'], ['alegremente', '', 'alegre', 'mente'], ['dentista', '', 'dent', 'ista'], ['beleza', '', 'bel', 'eza'], ['vendedor', '', 'vende', 'dor'], ['tristeza', '', 'trist', 'eza'], ['papelaria', '', 'papel', 'aria'], ['pianista', '', 'pian', 'ista'],
  ['infelizmente', 'in', 'feliz', 'mente'], ['deslealdade', 'des', 'leal', 'dade'], ['desigualdade', 'des', 'igual', 'dade'], ['anormalidade', 'a', 'normal', 'idade'], ['incertamente', 'in', 'certa', 'mente'], ['injustamente', 'in', 'justa', 'mente'], ['ilegalidade', 'i', 'legal', 'idade'], ['impessoalidade', 'im', 'pessoal', 'idade'], ['repovoamento', 're', 'povoa', 'mento'], ['recarregamento', 're', 'carrega', 'mento'], ['infielmente', 'in', 'fiel', 'mente'], ['desamoroso', 'des', 'amor', 'oso'], ['impacientemente', 'im', 'paciente', 'mente'], ['reflorestamento', 're', 'floresta', 'mento']];
const proc = d => d[1] && d[3] ? 'Prefixação e sufixação' : d[1] ? 'Prefixação' : 'Sufixação';
const pecas = d => [d[1], d[2], d[3]].filter(Boolean).join(' + ');
const famV = (d, o = {}) => ({ v: 'palavraFamilia', r: d[2], ...(d[1] ? { pref: [d[1]] } : {}), ...(d[3] ? { suf: [d[3]] } : {}), nomes: false, ...o });
const MORFO = ['agricultura', 'biologia', 'hidrografia', 'geografia', 'herbívoro', 'carnívoro', 'termómetro', 'cronómetro', 'fotografia', 'biblioteca', 'apicultura', 'piscicultura', 'ecologia', 'cronologia', 'piscicultor'];
const MSINT = [['guarda', 'chuva'], ['couve', 'flor'], ['saca', 'rolhas'], ['porta', 'chaves'], ['beija', 'flor'], ['abre', 'latas'], ['guarda', 'roupa'], ['peixe', 'espada'], ['quebra', 'nozes'], ['porta', 'moedas'], ['guarda', 'redes'], ['corta', 'mato'], ['limpa', 'vidros'], ['arco', 'íris'], ['tira', 'nódoas']];
// Famílias [base, três da família, três intrusos que só se parecem]
const FAMS = [['mar', ['marinheiro', 'marítimo', 'maresia'], ['março', 'martelo', 'marmelada']], ['flor', ['florista', 'floreira', 'florido'], ['flauta', 'flanela', 'flutuar']], ['terra', ['terreno', 'terraço', 'enterrar'], ['terror', 'terno', 'termo']], ['pão', ['padeiro', 'padaria', 'panificação'], ['panela', 'pandeireta', 'pantera']], ['ferro', ['ferreiro', 'ferrugem', 'ferradura'], ['férias', 'feriado', 'fera']], ['livro', ['livraria', 'livreiro', 'livrete'], ['livre', 'livramento', 'lixo']], ['sal', ['salgado', 'saleiro', 'salina'], ['salto', 'sala', 'salmão']], ['leite', ['leiteiro', 'leitaria', 'leitoso'], ['leitura', 'leitor', 'leito']], ['pedra', ['pedreiro', 'pedregulho', 'pedreira'], ['pedido', 'pedal', 'pedagogo']], ['dente', ['dentista', 'dentadura', 'dental'], ['dentro', 'denso', 'dezena']], ['chuva', ['chuvoso', 'chuveiro', 'chuvada'], ['chuchu', 'chupeta', 'chumbo']], ['porta', ['porteiro', 'portão', 'portaria'], ['porco', 'portanto', 'porção']]];
// Graus: [masc., fem., superlativo sintético masc.]
/** [masculino, feminino, superlativo, nome masculino que combina, nome feminino, outra forma aceite] */
const ADJG = [['alto', 'alta', 'altíssimo', 'O muro', 'A torre'], ['baixo', 'baixa', 'baixíssimo', 'O banco', 'A mesa'], ['fácil', 'fácil', 'facílimo', 'O jogo', 'A tarefa'], ['difícil', 'difícil', 'dificílimo', 'O exercício', 'A pergunta'], ['veloz', 'veloz', 'velocíssimo', 'O cavalo', 'A gazela'], ['forte', 'forte', 'fortíssimo', 'O vento', 'A corda'], ['rápido', 'rápida', 'rapidíssimo', 'O comboio', 'A corrida'], ['lento', 'lenta', 'lentíssimo', 'O caracol', 'A tartaruga'], ['feliz', 'feliz', 'felicíssimo', 'O bebé', 'A menina'], ['leve', 'leve', 'levíssimo', 'O balão', 'A mochila'], ['pesado', 'pesada', 'pesadíssimo', 'O saco', 'A mala'], ['curto', 'curta', 'curtíssimo', 'O filme', 'A história'], ['caro', 'cara', 'caríssimo', 'O relógio', 'A bicicleta'], ['rico', 'rica', 'riquíssimo', 'O comerciante', 'A rainha'], ['fresco', 'fresca', 'fresquíssimo', 'O sumo', 'A água'], ['largo', 'larga', 'larguíssimo', 'O rio', 'A rua'], ['magro', 'magra', 'magríssimo', 'O gato', 'A gata', 'macérrimo'], ['simpático', 'simpática', 'simpaticíssimo', 'O vizinho', 'A professora']];
const ALUNOS = [['Rui', 'm'], ['Dinis', 'm'], ['Tomás', 'm'], ['Gonçalo', 'm'], ['Yara', 'f'], ['Inês', 'f'], ['Leonor', 'f'], ['Matilde', 'f']];
const lista = l => l.slice(0, -1).join(', ') + ' e ' + l.at(-1);
const COISAS = ['um caderno', 'uma régua', 'um lápis', 'uma borracha', 'um livro', 'uma maçã', 'um compasso', 'uma garrafa', 'um boné', 'uma lanterna'];
// [sujeito, verbo, resto, expressão inicial]
const VIRG = [['A Leonor', 'trouxe', 'um mapa', 'No sábado'], ['Os alunos da minha turma', 'visitaram', 'o museu', 'Ontem'], ['O meu primo mais velho', 'toca', 'violino', 'Ao fim da tarde'], ['A professora de Ciências', 'plantou', 'um feijão', 'Na primavera'], ['O senhor Baltazar', 'varreu', 'o passeio', 'De manhã'], ['Os vendedores do mercado', 'arrumaram', 'as caixas', 'Depois do almoço'], ['A avó do Rui', 'fez', 'um bolo', 'No domingo'], ['As minhas vizinhas', 'regaram', 'as flores', 'Durante o verão'], ['O gato cinzento', 'saltou', 'o muro', 'De repente'], ['A equipa de voleibol', 'ganhou', 'o torneio', 'No fim do ano'], ['O Dinis', 'leu', 'a notícia', 'Antes do jantar'], ['Os bombeiros', 'salvaram', 'a cadela', 'Com muito cuidado']];

G['rev-palavras'] = [
  { n: 1, g(s) {
    const d = s.um(DERIV);
    return { ...s.mc(proc(d), ['Prefixação', 'Sufixação', 'Prefixação e sufixação', 'Composição']), q: `Como se formou a palavra «${d[0]}»?`, visual: famV(d), porque: `${pecas(d)}: ${d[1] ? `«${d[1]}» vem antes da base` : ''}${d[1] && d[3] ? ' e ' : ''}${d[3] ? `«${d[3]}» vem depois da base` : ''}.` };
  } },
  { n: 2, g(s) {
    const de = p => DERIV.filter(d => proc(d) === p).map(d => d[0]), g = ['Prefixação', 'Sufixação', 'Prefixação e sufixação'];
    return { tipo: 'grupos', q: 'Que processo de derivação formou cada palavra?', grupos: g, itens: porGrupos(s, g.map(de)), porque: 'Tira as peças até ficar a base: antes dela é prefixo, depois é sufixo. Se houver as duas, é prefixação e sufixação.' };
  } },
  { n: 2, g(s) { return { tipo: 'grupos', q: 'Separa os dois tipos de composição.', grupos: ['Morfológica', 'Morfossintática'], itens: porGrupos(s, [MORFO, MSINT.map(x => x.join('-'))]), porque: 'A morfossintática junta palavras inteiras, muitas vezes com hífen. A morfológica usa elementos como «agri», «bio», «hidro» ou «geo».' }; } },
  { n: 1, g(s) {
    const [b, sim, nao] = s.um(FAMS), a = s.varios(sim, 2), c = s.varios(nao, 2), ops = s.baralha([...a, ...c]);
    return { tipo: 'multi', q: `Quais são as duas palavras da família de «${b}»?`, visual: { v: 'palavraFamilia', r: b, suf: ['?'], nomes: false }, ops, certas: a.map(x => ops.indexOf(x)).sort(), porque: `«${a[0]}» e «${a[1]}» têm a ver com «${b}». «${c[0]}» e «${c[1]}» só se parecem nas primeiras letras.` };
  } },
  { n: 2, g(s) {
    const [m, f, sup, nm, nf, outra] = s.um(ADJG), fem = s.sim(), coisa = fem ? nf : nm, adj = fem ? f : m, noGen = x => fem ? x.slice(0, -1) + 'a' : x, certa = noGen(sup);
    return { tipo: 'escreve', q: `Troca «muito ${adj}» por uma só palavra.`, visual: msg(`${coisa} é muito ${adj}!`, s.um(['Yara', 'Rui', 'Dinis'])), certas: outra ? [certa, noGen(outra)] : [certa], porque: `É o superlativo absoluto sintético de «${m}»: «${certa}», a concordar com «${coisa.slice(2)}».` };
  } },
  { n: 1, g(s) {
    const [x, y] = s.varios(ALUNOS, 2), a = s.int(135, 160), igual = s.sim(.3), b = igual ? a : a + s.um([-1, 1]) * s.int(4, 15), gr = b === a ? 1 : b > a ? 0 : 2;
    const adj = y[1] === 'f' ? 'alta' : 'alto', ops = [`mais ${adj} do que`, `tão ${adj} como`, `menos ${adj} do que`];
    return { ...s.mc(ops[gr], ops), q: `Completa: «${y[1] === 'f' ? 'A' : 'O'} ${y[0]} é ___ ${x[1] === 'f' ? 'a' : 'o'} ${x[0]}.»`, visual: { v: 'comparativo', lista: [[x[0], a], [y[0], b]], u: 'cm' }, porque: `${y[0]}: ${b} cm; ${x[0]}: ${a} cm. É o comparativo de ${['superioridade', 'igualdade', 'inferioridade'][gr]}.` };
  } },
  { n: 3, g(s) {
    const l = s.varios(COISAS, s.int(3, 5)), voc = s.sim(.5), nome = s.um(ALUNOS)[0], t = voc ? `${nome} leva na mochila ${l.slice(0, -1).join(' ')} e ${l.at(-1)}.` : `Levo na mochila ${l.slice(0, -1).join(' ')} e ${l.at(-1)}.`, n = l.length - 2 + (voc ? 1 : 0);
    return { tipo: 'num', q: voc ? `A frase é dirigida a ${nome}. Quantas vírgulas faltam?` : 'Quantas vírgulas faltam nesta frase?', visual: doc('Lista', t), certa: n, porque: (voc ? `Uma vírgula isola o vocativo «${nome}». ` : '') + `Na enumeração, separam-se os elementos por vírgula, menos antes do «e» final. Fica: ${voc ? nome + ', leva' : 'Levo'} na mochila ${lista(l)}.` };
  } },
  { n: 2, g(s) {
    const [suj, v, r, quando] = s.um(VIRG), certa = `${quando}, ${baixa(suj)} ${v} ${r}.`;
    return { ...s.mc(certa, [`${suj}, ${v} ${r} ${baixa(quando)}.`, `${quando} ${baixa(suj)}, ${v} ${r}.`, `${suj} ${v}, ${r} ${baixa(quando)}.`]), q: 'Que frase está bem pontuada?', visual: an([baixa(quando), suj, v, r], { nomes: false }), porque: `Isola-se com vírgula «${baixa(quando)}», deslocado para o início. Nunca se separa o sujeito do verbo nem o verbo do complemento.` };
  } },
  { n: 3, g(s) {
    const d = s.um(DERIV.filter(d => d[1] && d[3]));
    return { tipo: 'escreve', q: 'Junta as três peças e escreve a palavra que formam.', visual: famV(d), certas: [d[0]], porque: `${pecas(d)} dá «${d[0]}», formada por prefixação e sufixação.` };
  } },
];

// Texto narrativo. Episódios originais: [lugar, quando, problema, peripécia, desenlace] na 3.ª pessoa e [problema, peripécia, desenlace] na 1.ª.
const EPIS = [
  ['na biblioteca', 'Numa tarde de chuva', 'deu pela falta do caderno', 'procurou em todas as mesas', 'encontrou-o debaixo de uma cadeira', 'dei pela falta do caderno', 'procurei em todas as mesas', 'encontrei-o debaixo de uma cadeira'],
  ['no parque', 'Num sábado de manhã', 'viu o cão fugir', 'correu atrás dele pelos canteiros', 'apanhou-o junto ao lago', 'vi o cão fugir', 'corri atrás dele pelos canteiros', 'apanhei-o junto ao lago'],
  ['na cozinha', 'Na véspera da festa', 'deixou queimar o bolo', 'voltou a bater os ovos', 'serviu um bolo ainda melhor', 'deixei queimar o bolo', 'voltei a bater os ovos', 'servi um bolo ainda melhor'],
  ['na estação', 'Numa manhã fria', 'perdeu o bilhete', 'revirou os bolsos e a mochila', 'achou-o dentro do livro', 'perdi o bilhete', 'revirei os bolsos e a mochila', 'achei-o dentro do livro'],
  ['na praia', 'Numa tarde de agosto', 'perdeu a chave de casa', 'peneirou a areia com as mãos', 'encontrou-a junto à toalha', 'perdi a chave de casa', 'peneirei a areia com as mãos', 'encontrei-a junto à toalha'],
  ['no sótão', 'Numa noite de vento', 'ouviu um ruído estranho', 'subiu as escadas com uma lanterna', 'descobriu um gatinho numa caixa', 'ouvi um ruído estranho', 'subi as escadas com uma lanterna', 'descobri um gatinho numa caixa'],
  ['no pavilhão', 'No dia do torneio', 'torceu o pé no aquecimento', 'pôs gelo e descansou no banco', 'ainda jogou a última parte', 'torci o pé no aquecimento', 'pus gelo e descansei no banco', 'ainda joguei a última parte'],
  ['na horta da escola', 'Numa manhã de maio', 'viu as plantas murchas', 'encheu o regador várias vezes', 'salvou os tomateiros', 'vi as plantas murchas', 'enchi o regador várias vezes', 'salvei os tomateiros'],
  ['no museu', 'Numa visita de estudo', 'separou-se do grupo', 'seguiu as setas de sala em sala', 'reencontrou a turma na saída', 'separei-me do grupo', 'segui as setas de sala em sala', 'reencontrei a turma na saída'],
  ['no autocarro', 'Ao fim do dia', 'reparou num saco esquecido por um senhor', 'correu até à porta a chamá-lo', 'entregou-lhe o saco a tempo', 'reparei num saco esquecido por um senhor', 'corri até à porta a chamá-lo', 'entreguei-lhe o saco a tempo'],
  ['no mercado', 'Num sábado de outono', 'ficou sem moedas para a fruta', 'ajudou a vendedora a arrumar caixas', 'levou um saco cheio para casa', 'fiquei sem moedas para a fruta', 'ajudei a vendedora a arrumar caixas', 'levei um saco cheio para casa'],
  ['no palco da escola', 'Na noite da peça', 'esqueceu a primeira fala', 'respirou fundo e olhou para a amiga', 'disse o texto até ao fim', 'esqueci a primeira fala', 'respirei fundo e olhei para a amiga', 'disse o texto até ao fim'],
  ['na serra', 'Num domingo de nevoeiro', 'deixou de ver o trilho', 'procurou as marcas nas pedras', 'chegou à aldeia antes da noite', 'deixei de ver o trilho', 'procurei as marcas nas pedras', 'cheguei à aldeia antes da noite'],
  ['no quintal', 'Numa tarde de primavera', 'encontrou um pássaro ferido', 'preparou uma caixa com panos', 'viu-o voar ao fim de dois dias', 'encontrei um pássaro ferido', 'preparei uma caixa com panos', 'vi-o voar ao fim de dois dias'],
];
const PERS = [['o Rui', 'm'], ['a Yara', 'f'], ['o Dinis', 'm'], ['a Leonor', 'f'], ['o Gonçalo', 'm'], ['a Matilde', 'f'], ['o Tomás', 'm'], ['a Inês', 'f']];
const epi = s => { const [lugar, quando, p, a, d, p1, a1, d1] = s.um(EPIS), [n, g] = s.um(PERS); return { lugar, quando, n, g, p, a, d, p1, a1, d1 }; };
const texto3 = e => `${e.quando}, ${e.lugar}, ${e.n} ${e.p}. ${cap(e.a)} e, por fim, ${e.d}.`;
const texto1 = e => `${e.quando}, ${e.lugar}, ${e.p1}. ${cap(e.a1)} e, por fim, ${e.d1}.`;
// Pistas de espaço [frase, 0 físico, 1 social, 2 psicológico]
const ESPACOS = [
  ['uma cozinha pequena e quente', 'uma rua de casas brancas', 'um sótão cheio de caixas', 'uma praia deserta', 'o pátio da escola', 'uma aldeia junto ao rio', 'um quarto com uma janela alta', 'o cais do porto', 'um jardim com um lago', 'a sala de espera da estação'],
  ['o pai trabalhava na pesca e o dinheiro era pouco', 'na aldeia, todos se conheciam e ajudavam', 'os vizinhos ricos não lhes falavam', 'a família vivia do que vendia no mercado', 'na vila, as raparigas ajudavam em casa desde cedo', 'o avô tinha sido faroleiro, um ofício respeitado', 'naquele bairro, quase todos trabalhavam na fábrica', 'só os filhos dos lavradores faltavam às aulas na colheita', 'ao domingo, a vila inteira ia à feira', 'contavam cada cêntimo lá em casa'],
  ['sentia o coração apertado de medo', 'lembrava-se com saudade da avó', 'sonhava um dia atravessar o mar', 'tinha vergonha de pedir ajuda', 'sentia uma alegria enorme no peito', 'não parava de pensar no que dissera', 'tinha a cabeça cheia de dúvidas', 'sentiu um alívio que não sabia explicar', 'imaginava a medalha ao pescoço', 'estava tão triste que nem tinha fome'],
];
const NOMEESP = ['físico', 'social', 'psicológico'];
// Caracterização [frase, adjetivo que se deduz] — indireta mostra atos; direta diz como é
const IND = ['dividiu o lanche com um colega novo', 'releu a carta cinco vezes antes de a enviar', 'roía as unhas antes de cada teste', 'ficou a ajudar até a sala estar arrumada', 'só largou o puzzle quando pôs a última peça', 'escondeu-se atrás da porta quando chegaram visitas', 'meteu conversa com toda a gente no comboio', 'deu o lugar no autocarro a um senhor idoso', 'passou a noite a perguntar o nome das estrelas', 'subiu sem hesitar à árvore para salvar o gato'];
const DIR = ['O avô era um homem alto e calado.', 'A vizinha tinha cabelos brancos e olhos vivos.', 'O Rui era um rapaz tímido.', 'A Yara era teimosa e alegre.', 'O senhor Baltazar era magro e de poucas falas.', 'A professora era baixa e sorridente.', 'O Dinis era distraído.', 'A vendedora era uma mulher redonda e bem-disposta.', 'A Leonor tinha um feitio calmo e paciente.', 'O faroleiro era um homem sério.'];
const TRACOS = [['generosa', 'generoso', 'dividiu o lanche com um colega novo'], ['cuidadosa', 'cuidadoso', 'releu a carta cinco vezes antes de a enviar'], ['nervosa', 'nervoso', 'roía as unhas antes de cada teste'], ['prestável', 'prestável', 'ficou a ajudar até a sala estar arrumada'], ['persistente', 'persistente', 'só largou o puzzle quando pôs a última peça'], ['tímida', 'tímido', 'escondeu-se atrás da porta quando chegaram visitas'], ['sociável', 'sociável', 'meteu conversa com toda a gente no comboio'], ['atenciosa', 'atencioso', 'deu o lugar no autocarro a um senhor idoso'], ['curiosa', 'curioso', 'passou a noite a perguntar o nome das estrelas'], ['corajosa', 'corajoso', 'subiu sem hesitar à árvore para salvar o gato'], ['poupada', 'poupado', 'guardou as moedas todas para a prenda da mãe'], ['distraída', 'distraído', 'saiu de casa com um sapato de cada cor']];
const ANAL = ['Três anos antes, o avô prometera-lhe aquela viagem.', 'Lembrou-se do verão em que aprendera a nadar.', 'Na semana anterior, a avó avisara que ia chover.', 'Em pequena, a mãe escondera ali um tesouro de botões.', 'Cinco anos antes, o irmão deixara a bicicleta naquela garagem.', 'Recordou o dia em que o pai lhe ensinara o caminho.', 'Muito antes de tudo isso, a casa tinha sido uma escola.', 'No inverno anterior, o mar levara o velho barco.'];
const MODOS = [
  ['O gato saltou o muro e fugiu.', 'O Rui abriu a porta e correu para a rua.', 'A Yara pegou na mochila e saiu.', 'O vizinho ligou o motor e partiu.', 'A turma subiu ao palco.', 'O cão apanhou a bola no ar.'],
  ['A casa era antiga, branca e silenciosa.', 'O céu estava cinzento e pesado.', 'A sala era pequena e cheirava a pão.', 'O velho barco tinha a tinta gasta.', 'A rua era estreita e cheia de flores.', 'O mar estava liso como um espelho.'],
  ['— Vens comigo? — perguntou.', '— Não faças barulho — pediu a avó.', '— Encontrei a chave! — gritou o Dinis.', '— Amanhã falamos — disse o pai.', '— Onde puseste o mapa? — quis saber a Leonor.', '— Que frio! — queixou-se o Tomás.'],
];

G['texto-narrativo'] = [
  { n: 1, g(s) {
    const e = epi(s), part = s.sim();
    return { ...s.mc(part ? 'Participante, conta na 1.ª pessoa' : 'Não participante, conta na 3.ª pessoa', ['Participante, conta na 1.ª pessoa', 'Não participante, conta na 3.ª pessoa', 'Participante, conta na 3.ª pessoa', 'Não participante, conta na 1.ª pessoa']), q: 'Como é o narrador deste excerto?', visual: doc('Excerto', part ? texto1(e) : texto3(e)), porque: part ? `Quem conta vive a história: «${e.p1.split(' ')[0]}» está na 1.ª pessoa. É um narrador participante.` : `Quem conta está fora da história e usa a 3.ª pessoa: «${e.p.split(' ')[0]}». É não participante.` };
  } },
  { n: 1, g(s) {
    const e = epi(s), k = s.int(0, 3), ch = ['inicial', 'problema', 'peripecias', 'desenlace'], frases = [`${e.quando}, ${e.n} estava ${e.lugar}.`, `De repente, ${e.p}.`, `Então, ${e.a}.`, `No fim, ${e.d}.`];
    return { tipo: 'toca', q: `Toca no momento da ação a que pertence: «${frases[k]}»`, visual: { v: 'narrativa', mostra: true }, certa: ch[k], porque: ['Apresenta quem, onde e quando: é a situação inicial.', 'Algo vem mudar a situação: é o problema.', 'São as ações para resolver o problema: as peripécias.', 'Resolve a história: é o desenlace.'][k] };
  } },
  { n: 2, g(s) {
    const l = ESPACOS.map(x => s.varios(x, 2));
    return { tipo: 'grupos', q: 'Que espaço mostra cada pista?', grupos: ['Físico', 'Social', 'Psicológico'], itens: s.baralha(l.flatMap((x, k) => x.map(t => [cap(t) + '.', k]))), porque: 'O físico é o lugar; o social, o meio e a vida das pessoas; o psicológico, o que a personagem sente, sonha ou recorda.' };
  } },
  { n: 2, g(s) {
    const k = s.int(0, 2), t = s.um(ESPACOS[k]), e = s.um(PERS)[0];
    const alvo = (k === 0 ? `À volta d${e} via-se ${t}` : k === 1 ? cap(t) : `${cap(e)} ${t}`).replace(k === 1 ? cap(t) : t, x => x.toUpperCase());
    return { ...s.mc(cap(NOMEESP[k]), ['Físico', 'Social', 'Psicológico']), q: 'Que tipo de espaço se destaca na parte em maiúsculas?', visual: doc('Excerto', `${s.um(['Era quase noite.', 'O dia tinha sido longo.', 'Começava o verão.', 'Lá fora chovia.'])} ${alvo}.`), porque: ['É um lugar concreto onde a ação acontece: espaço físico.', 'Mostra o meio em que vivem as personagens, o trabalho e os costumes: espaço social.', 'Mostra o mundo interior da personagem, emoções e pensamentos: espaço psicológico.'][k] };
  } },
  { n: 2, g(s) {
    const ind = s.varios(IND, 3).map(x => `${cap(s.um(PERS)[0])} ${x}.`);
    return { tipo: 'grupos', q: 'A caracterização de cada frase é direta ou indireta?', grupos: ['Direta', 'Indireta'], itens: porGrupos(s, [DIR, ind]), porque: 'É direta quando o texto diz como a personagem é; é indireta quando temos de o deduzir do que ela faz.' };
  } },
  { n: 3, g(s) {
    const [n, g] = s.um(PERS), [f, m, ato] = s.um(TRACOS), adj = g === 'f' ? f : m, perto = [['generoso', 'atencioso', 'prestável'], ['cuidadoso', 'nervoso', 'persistente', 'poupado'], ['tímido', 'nervoso'], ['sociável', 'curioso'], ['corajoso', 'persistente', 'prestável'], ['generoso', 'poupado']].filter(l => l.includes(m)).flat(), outros = s.varios(TRACOS.filter(t => t[1] !== m && !perto.includes(t[1])), 3).map(t => cap(g === 'f' ? t[0] : t[1]));
    return { ...s.mc(cap(adj), outros), q: `O que revela este excerto sobre ${n}?`, visual: doc('Excerto', `${cap(n)} ${ato}.`), porque: `É caracterização indireta: o texto não diz «${adj}», mas o que ${n} faz mostra-o.` };
  } },
  { n: 3, g(s) {
    const e = epi(s), an = s.um(ANAL), a = `${e.quando}, ${e.n} ${e.p}.`, b = `${cap(e.a)} e, por fim, ${e.d}.`;
    return { ...s.mc(`«${an}»`, [`«${a}»`, `«${b}»`, '«Não há analepse.»']), q: 'Qual das frases é uma analepse?', visual: doc('Excerto', `${a} ${an} ${b}`), porque: 'A analepse interrompe a história para contar algo anterior: repara na pista de tempo e no verbo no mais-que-perfeito.' };
  } },
  { n: 2, g(s) {
    const i = [0, 1, 2].map(k => s.um(MODOS[k]));
    return { tipo: 'pares', q: 'Liga cada modo de narrar ao seu excerto.', pares: [['Narração', i[0]], ['Descrição', i[1]], ['Diálogo', i[2]]], porque: 'A narração faz avançar a ação, a descrição mostra como algo é e o diálogo reproduz falas, com travessão.' };
  } },
  { n: 2, g(s) {
    const e = epi(s);
    return { tipo: 'ordena', q: `Ordena os momentos da história d${e.n}.`, itens: [`${cap(e.n)} está ${e.lugar}`, cap(`${e.p}`), cap(e.a), cap(e.d)], porque: 'Primeiro a situação inicial, depois o problema, as peripécias para o resolver e, por fim, o desenlace.' };
  } },
];

// Texto poético. Versos originais; em cada tema, pares que rimam (A, B, C).
const TEMAS = [
  [['A lua acende a janela', 'A rua fica amarela'], ['O gato dorme no chão', 'Sonha com migas de pão'], ['Há silêncio no jardim', 'O sono chega por fim']],
  [['O mar traz conchas na mão', 'Há algas verdes no chão'], ['A onda canta baixinho', 'O sal perfuma o caminho'], ['Um barco passa ao longe', 'O farol reza como um monge']],
  [['A chuva cai no telhado', 'O campo fica molhado'], ['Eu fico junto à lareira', 'Oiço a noite quase inteira'], ['O vento bate à porta', 'Lá vai uma folha morta']],
  [['A escola acorda cedinho', 'Há risos pelo caminho'], ['No recreio há correria', 'Há gritos de alegria'], ['Um lápis risca o papel', 'O traço é cor de mel']],
  [['A serra veste de branco', 'A neve cobre o banco'], ['O lume estala na sala', 'A avó tece e não fala'], ['Lá fora o frio aperta', 'Cá dentro a casa desperta']],
  [['A primavera chegou', 'O pessegueiro acordou'], ['A abelha anda na flor', 'Trabalha com muito amor'], ['O ribeiro vai a cantar', 'Não tem pressa de chegar']],
  [['O meu avô tem um barco', 'Amarra-o junto ao charco'], ['De manhã lança a rede', 'À tarde mata a sede'], ['Conta histórias ao serão', 'Segura a chávena na mão']],
  [['A cidade não se cala', 'O comboio apita e abala'], ['Há luzes em cada esquina', 'Brilham por entre a neblina'], ['Passa gente apressada', 'Ninguém repara em nada']],
];
const ESQ = [['ABAB', 'cruzada', [0, 2, 1, 3]], ['AABB', 'emparelhada', [0, 1, 2, 3]], ['ABBA', 'interpolada', [0, 2, 3, 1]]];
const pontua = v => v.map((t, i) => t + (i === v.length - 1 ? '.' : ','));
/** Uma quadra com o esquema pedido. */
function quadra(s, k = s.int(0, 2)) { const [a, b] = s.varios(s.um(TEMAS), 2), v = [...a, ...b], o = ESQ[k][2]; return { k, v: pontua(o.map(i => v[i])), a, b }; }
const poema = (versos, o = {}) => ({ v: 'verso', versos, nomes: false, ...o });
const EXPL = k => ['rimam alternadamente (1.º com 3.º, 2.º com 4.º)', 'rimam os versos seguidos (1.º com 2.º, 3.º com 4.º)', 'o 1.º rima com o 4.º e os versos do meio rimam entre si'][k];
const ESTROFE = ['monóstico', 'dístico', 'terceto', 'quadra', 'quintilha', 'sextilha'];
// Recursos expressivos [verso, recurso]
const REC = {
  'comparação': ['O teu riso é como um sino.', 'Corre veloz como o vento.', 'A neve parece algodão.', 'Dorme quieto como uma pedra.', 'Os olhos brilham como estrelas.', 'O lago é liso como um espelho.'],
  'metáfora': ['O teu riso é um sino.', 'A tua voz é mel.', 'O tempo é um ladrão.', 'A cidade é um formigueiro.', 'As estrelas são lanternas.', 'O sol é uma moeda de ouro.'],
  'personificação': ['O vento resmunga à janela.', 'As árvores segredam histórias.', 'A lua espreita o jardim.', 'O relógio boceja na sala.', 'O mar abraça a areia.', 'A chaleira canta de manhã.'],
  'hipérbole': ['Chorei rios de saudade.', 'Esperei mil anos por ti.', 'Tenho um milhão de perguntas.', 'O saco pesa toneladas.', 'Já te chamei um milhão de vezes.', 'Morro de fome antes do almoço.'],
  'enumeração': ['Trouxe pão, figos, queijo e nozes.', 'Vi barcos, redes, conchas e gaivotas.', 'Levo lápis, mapas, livros e sonhos.', 'Há rosas, cravos, lírios e malmequeres.', 'Ouço risos, passos, vozes e sinos.', 'Guardo botões, selos, fitas e pedras.'],
  'aliteração': ['O rato roeu a rolha.', 'A faca fina fez fatias finas.', 'A vaca viu a várzea verde.', 'Tantas tábuas tortas no telhado.', 'Sapos sem sono saltam na sombra.', 'O Pedro pôs o prato preto na pia.'],
};
const PORQ = { 'comparação': 'Liga duas realidades com «como» ou «parece».', 'metáfora': 'Identifica duas realidades sem palavra comparativa.', 'personificação': 'Atribui uma ação humana a algo que não é uma pessoa.', 'hipérbole': 'Exagera de propósito para dar força à ideia.', 'enumeração': 'Faz uma lista de elementos.', 'aliteração': 'Repete o mesmo som de consoante.' };
const LITERAL = ['Há um banco no jardim.', 'O gato está no tapete.', 'A porta é azul.', 'O lápis caiu no chão.', 'Hoje é sábado.', 'A avó rega as flores.', 'O livro está na estante.', 'A mesa tem quatro pernas.', 'O Rui abriu a mochila.', 'Começou a chover.'];
// Sílabas métricas: [verso, divisão até à última tónica, o que sobra]
const METR = [['O barco vai no mar', 'O|bar|co|vai|no|mar', ''], ['O sol desce no mar', 'O|sol|des|ce|no|mar', ''], ['A lua vem devagar', 'A|lu|a|vem|de|va|gar', ''], ['O gato dorme no chão', 'O|ga|to|dor|me|no|chão', ''], ['A chuva cai no telhado', 'A|chu|va|cai|no|te|lha', 'do'], ['A casa está calada', 'A|ca|sa‿es|tá|ca|la', 'da'], ['Vejo o mar da minha rua', 'Ve|jo‿o|mar|da|mi|nha|ru', 'a'], ['Canta o galo no quintal', 'Can|ta‿o|ga|lo|no|quin|tal', ''], ['Corre o rio pela serra', 'Cor|re‿o|ri|o|pe|la|ser', 'ra'], ['A noite vem de mansinho', 'A|noi|te|vem|de|man|si', 'nho'], ['O meu cão corre comigo', 'O|meu|cão|cor|re|co|mi', 'go'], ['A roda gira sem parar', 'A|ro|da|gi|ra|sem|pa|rar', ''], ['O pão sai quente do forno', 'O|pão|sai|quen|te|do|for', 'no'], ['Guardo um segredo no bolso', 'Guar|do‿um|se|gre|do|no|bol', 'so'], ['O sino toca na torre', 'O|si|no|to|ca|na|tor', 're'], ['Uma flor nasce no muro', 'U|ma|flor|nas|ce|no|mu', 'ro'], ['Chove na rua deserta', 'Cho|ve|na|ru|a|de|ser', 'ta'], ['Dorme o gato na janela', 'Dor|me‿o|ga|to|na|ja|ne', 'la'], ['O lume estala na sala', 'O|lu|me‿es|ta|la|na|sa', 'la'], ['A serra veste de branco', 'A|ser|ra|ves|te|de|bran', 'co'], ['O meu avô tem um barco', 'O|meu|a|vô|tem|um|bar', 'co'], ['O vento bate na porta', 'O|ven|to|ba|te|na|por', 'ta'], ['O sol brilha no telhado', 'O|sol|bri|lha|no|te|lha', 'do']];

G['texto-poetico'] = [
  { n: 1, g(s) {
    const n = s.int(2, 6), l = s.um(TEMAS).flat().slice(0, 6), v = pontua(s.sim() ? l.slice(0, n) : l.slice(6 - n));
    return { ...s.mc(cap(ESTROFE[n - 1]), s.baralha(ESTROFE.slice(1).filter(x => x !== ESTROFE[n - 1])).map(cap)), q: 'Como se chama esta estrofe?', visual: poema(v), porque: `Conta os versos: são ${n}. Uma estrofe de ${n} versos chama-se ${ESTROFE[n - 1]}.` };
  } },
  { n: 1, g(s) {
    const x = quadra(s);
    return { ...s.mc(ESQ[x.k][0], ['ABAB', 'AABB', 'ABBA']), q: 'Qual é o esquema rimático desta quadra?', visual: poema(x.v), porque: `Dá a mesma letra aos versos que rimam: aqui ${EXPL(x.k)}.` };
  } },
  { n: 2, g(s) {
    const x = quadra(s);
    return { ...s.mc(cap(ESQ[x.k][1]), ['Cruzada', 'Emparelhada', 'Interpolada']), q: 'Que tipo de rima tem a quadra?', visual: poema(x.v), porque: `O esquema é ${ESQ[x.k][0]}: ${EXPL(x.k)}. É rima ${ESQ[x.k][1]}.` };
  } },
  { n: 2, g(s) {
    const tipos = Object.keys(REC), k = s.um(tipos), v = s.um(REC[k]);
    return { ...s.mc(cap(k), s.baralha(tipos.filter(t => t !== k)).map(cap)), q: 'Que recurso expressivo se destaca neste verso?', visual: poema([v]), porque: `${PORQ[k]} É uma ${k}.` };
  } },
  { n: 2, g(s) {
    return { tipo: 'grupos', q: 'Separa as comparações das metáforas.', grupos: ['Comparação', 'Metáfora'], itens: porGrupos(s, [REC['comparação'], REC['metáfora']]), porque: 'A comparação tem uma palavra de ligação, como «como» ou «parece». A metáfora identifica as duas realidades diretamente.' };
  } },
  { n: 3, g(s) {
    const [v, d, resto] = s.um(METR), l = d.split('|');
    return { tipo: 'num', q: 'Quantas sílabas métricas tem este verso?', visual: poema([v + '.']), certa: l.length, dica: 'Junta as vogais que se encontram e conta até à última sílaba tónica.', porque: `${l.join(' | ')}${resto ? ` (${resto})` : ''}: são ${l.length}. Conta-se só até à última sílaba tónica.` };
  } },
  { n: 2, g(s) {
    const p = s.um(REC['personificação']), v = s.baralha([p, ...s.varios(LITERAL, 3)]);
    return { tipo: 'toca', q: 'Toca no verso onde há uma personificação.', visual: poema(v), certa: 'v' + (v.indexOf(p) + 1), porque: `«${p.slice(0, -1)}» atribui uma ação humana a algo que não é uma pessoa. Os outros versos só descrevem.` };
  } },
  { n: 2, g(s) {
    const t = s.varios(TEMAS, 2).flat(2), tam = s.varios([2, 3, 4], 3), k = s.int(0, 2), v = []; let p = 0;
    for (const n of tam) { const bloco = []; for (let i = 0; i < n; i++) bloco.push(t[p++ % t.length]); if (v.length) v.push(''); v.push(...pontua(bloco)); } // 9 versos, sem repetir
    const nome = ESTROFE[tam[k] - 1];
    return { tipo: 'toca', q: `Toca na estrofe que é um${nome === 'quadra' ? 'a' : ''} ${nome}.`, visual: poema(v, { so: ['e1', 'e2', 'e3'] }), certa: 'e' + (k + 1), porque: `Um${nome === 'quadra' ? 'a' : ''} ${nome} tem ${tam[k]} versos. Conta as linhas de cada bloco.` };
  } },
  { n: 3, g(s) {
    const k = s.int(0, 2), x = quadra(s, k);
    return { tipo: 'lacunas', q: 'Completa sobre esta estrofe.', visual: poema(x.v), frase: 'A estrofe é uma ___, o esquema rimático é ___ e a rima é ___.', certas: ['quadra', ESQ[k][0], ESQ[k][1]], banco: s.baralha(['quadra', ESQ[k][0], ESQ[k][1], ESQ[(k + 1) % 3][1], 'quintilha']), porque: `São quatro versos e ${EXPL(k)}: ${ESQ[k][0]}, rima ${ESQ[k][1]}.` };
  } },
];

// Texto dramático. Falas [personagem, didascália, o que revela, fala]
const CENAS = [['TOMÁS', 'a esconder as mãos atrás das costas', 'Que pode estar a esconder alguma coisa', 'Eu não mexi em nada.'], ['LEONOR', 'a torcer um lenço', 'Que está nervosa', 'Estou ótima, a sério.'], ['RUI', 'a bocejar', 'Que está com sono', 'Claro que estou atento.'], ['YARA', 'aos saltos', 'Que está muito contente', 'Sim, pode ser.'], ['DINIS', 'de braços cruzados, sem olhar', 'Que está amuado', 'Faz como quiseres.'], ['MATILDE', 'a olhar para o relógio', 'Que está com pressa', 'Conta lá, com calma.'], ['GONÇALO', 'com a voz a tremer', 'Que está com medo', 'Eu não tenho medo nenhum.'], ['INÊS', 'baixando os olhos', 'Que está envergonhada', 'Não fui eu.'], ['AVÔ', 'com a mão atrás da orelha', 'Que ouve com dificuldade', 'Podes repetir?'], ['TOMÁS', 'a lamber os dedos', 'Que andou a comer alguma coisa', 'Bolo? Que bolo?'], ['LEONOR', 'a correr para a janela', 'Que espera alguém com ansiedade', 'Não estou à espera de ninguém.'], ['RUI', 'a tapar o nariz', 'Que sente um mau cheiro', 'Que perfume tão original!'], ['YARA', 'a esfregar os braços', 'Que está com frio', 'Não preciso de casaco.'], ['DINIS', 'sorrindo de lado', 'Que está a preparar uma partida', 'Podes abrir a caixa à vontade.']];
const PARECIDAS = /nervosa|medo|ansiedade|pressa|envergonhada|esconder|comer|amuado/;
const linhaC = c => `${c[0]} (${c[1]}) — ${c[3]}`;
// Didascálias e o profissional que as cumpre
const PROF = {
  'Luminotécnico': ['(As luzes apagam-se devagar.)', '(Um foco azul cai sobre a cadeira.)', '(A luz da manhã cresce no palco.)', '(Um relâmpago ilumina a sala.)', '(Fica tudo às escuras.)'],
  'Sonoplasta': ['(Ouve-se chover.)', '(Toca o telefone.)', '(Ao longe, um cão ladra.)', '(Soam doze badaladas.)', '(Ouve-se uma porta a ranger.)'],
  'Cenógrafo': ['(Uma cozinha pequena, com uma mesa e um armário.)', '(Ao fundo, uma janela pintada com montes.)', '(Um jardim com um banco e uma árvore.)', '(Um sótão cheio de caixas velhas.)', '(Uma praça com uma fonte ao centro.)'],
  'Figurinista': ['(Entra um rei com um manto vermelho.)', '(A avó traz um avental às riscas.)', '(O pirata usa um chapéu de três bicos.)', '(Ela veste um casaco enorme, cheio de remendos.)', '(Os dois vêm de pijama e pantufas.)'],
};
const TAREFAS = [['Encenador', 'dirige os atores'], ['Cenógrafo', 'cria o cenário'], ['Figurinista', 'cria o guarda-roupa'], ['Luminotécnico', 'trata da iluminação'], ['Sonoplasta', 'trata do som'], ['Ponto', 'sopra as falas esquecidas']];
const MOMENTOS = [['o bolo da festa desaparece', 'a avó traz o bolo intacto'], ['a chave do sótão não aparece', 'a Yara encontra a chave no bolso'], ['os dois irmãos zangam-se por causa do comando', 'combinam ver o programa juntos'], ['o cão do Rui foge do quintal', 'o cão volta atrás de um cheiro a sopa'], ['a máquina do tempo avaria', 'o inventor repara-a com um elástico'], ['o rei perde a coroa', 'a cozinheira descobre a coroa na panela'], ['a turma fica sem cenário na véspera', 'os pais ajudam a pintar um novo'], ['a carta do concurso não chega', 'o carteiro entrega a carta com o prémio']];
const APRES = ['Numa escola de aldeia', 'Numa noite de inverno', 'Numa casa junto ao mar', 'No dia do aniversário da avó', 'Num castelo antigo', 'No sótão de uma casa velha'];
const NOMESC = ['RITA', 'PEDRO', 'MARTA', 'JOÃO', 'CLARA', 'VASCO', 'SARA', 'DUARTE'];
const FALAS = ['Já chegaste?', 'Não acredito!', 'Espera por mim.', 'Onde está a chave?', 'Vamos embora.', 'Isso não é justo.', 'Que surpresa!', 'Fala mais baixo.', 'Eu bem avisei.', 'Deixa-me ver.'];

G['texto-dramatico'] = [
  { n: 1, g(s) {
    const c = s.um(CENAS), k = s.int(0, 2);
    return { tipo: 'toca', q: ['Toca no nome da personagem.', 'Toca na didascália.', 'Toca na fala.'][k], visual: an([c[0], `(${c[1]})`, `— ${c[3]}`]), certa: 'p' + (k + 1), porque: ['O nome vem antes, em maiúsculas, e diz quem vai falar.', 'A indicação entre parênteses não se diz em voz alta: é a didascália.', 'A fala é o que a personagem diz, depois do travessão.'][k] };
  } },
  { n: 1, g(s) {
    const c = s.um(CENAS), di = s.sim();
    return { tipo: 'vf', q: 'A atriz ou o ator deve dizer em voz alta a parte A.', visual: an([c[0], `(${c[1]})`, `— ${c[3]}`], { letras: [di ? 'p2' : 'p3'] }), certa: !di, porque: di ? 'É uma didascália: indica um gesto ou um tom. Faz-se, mas não se diz.' : 'É a fala, que vem depois do travessão: é o que se diz em voz alta.' };
  } },
  { n: 1, g(s) {
    const [a, b] = s.varios(CENAS, 2);
    return { tipo: 'grupos', q: 'Fala ou didascália?', grupos: ['Fala', 'Didascália'], itens: porGrupos(s, [[...new Set([a[3], b[3], ...s.varios(FALAS, 3)])], [...Object.values(PROF).flat().map(x => x.slice(1, -1))]]), porque: 'As falas são o que as personagens dizem. As didascálias indicam gestos, sons, luz e cenário.' };
  } },
  { n: 2, g(s) {
    const c = s.um(CENAS);
    return { ...s.mc(c[2], s.baralha(CENAS.filter(x => x[2] !== c[2] && !(PARECIDAS.test(x[2]) && PARECIDAS.test(c[2]))).map(x => x[2]))), q: 'O que revela a didascália desta fala?', visual: doc('Guião', linhaC(c)), porque: `«${cap(c[1])}» é uma pista visual: mostra ao público o que a fala, sozinha, não diz.` };
  } },
  { n: 2, g(s) {
    const [a, b] = s.varios(NOMESC, 2), k = s.int(0, 3), f = s.um(FALAS);
    const textos = [
      [`${a} — ${f}\n${b} — ${s.um(['Calma, já explico.', 'Agora não posso.', 'Claro que sim.'])}`, 'Que nome tem este excerto, com duas personagens a falar uma com a outra?', 'Diálogo'],
      [`(${a}, sozinho no palco.)\n${a} — ${s.um(['E agora? Se conto, zangam-se. Se não conto, não durmo. Que hei de fazer?', 'Passei a vida a dizer que sim. Hoje apetece-me dizer que não. E porque não?', 'Tanto treino para isto. Será que sou capaz? Sou, pois. Ou talvez não.'])}`, 'Que nome tem esta fala longa, dita sem mais ninguém em cena?', 'Monólogo'],
      [`${b} — ${f}\n${a} (à parte) — ${s.um(['Mal sabe o que o espera!', 'Se soubesse a verdade…', 'Lá vem a mesma história.'])}`, `Que nome tem a segunda fala, que ${b} não deve ouvir?`, 'Aparte'],
      [`${b} — ${s.um(['Foste tu que comeste o bolo?', 'Perdeste o mapa?', 'Deixaste a porta aberta?'])}\n${a} — ${s.um(['Eu? Nem pensar.', 'Juro que não.', 'Pergunta ao gato.'])}`, `Que nome tem a fala com que ${a} responde a ${b}?`, 'Réplica'],
    ];
    const [t, q, certa] = textos[k];
    return { ...s.mc(certa, s.baralha(['Diálogo', 'Monólogo', 'Aparte', 'Réplica', 'Didascália'].filter(x => x !== certa && !(certa === 'Diálogo' && x === 'Réplica')))), q, visual: doc('Guião', t), porque: ['No diálogo, as personagens falam umas com as outras.', 'No monólogo, uma personagem, sozinha, revela o que pensa.', 'O aparte é um comentário para o público, que as outras personagens fingem não ouvir.', 'A réplica é a fala que responde a outra fala.'][k] };
  } },
  { n: 2, g(s) {
    const k = s.um(Object.keys(PROF)), d = s.um(PROF[k]);
    return { ...s.mc(k, s.baralha(['Luminotécnico', 'Sonoplasta', 'Cenógrafo', 'Figurinista', 'Encenador', 'Ponto'].filter(x => x !== k))), q: 'Que profissional prepara o que pede esta didascália?', visual: doc('Guião', d), porque: `O ${k.toLowerCase()} ${TAREFAS.find(t => t[0] === k)[1]}: é quem cumpre esta indicação.` };
  } },
  { n: 1, g(s) {
    return { tipo: 'pares', q: 'Liga cada profissão à sua tarefa.', pares: s.varios(TAREFAS, 4), porque: 'O nome ajuda: «cena» no encenador e no cenógrafo, «lumen» (luz) no luminotécnico, «sono» (som) no sonoplasta.' };
  } },
  { n: 2, g(s) {
    const [p, q] = s.varios(MOMENTOS, 1)[0], ap = s.um(APRES), k = s.int(0, 2), f = [`${ap}, apresentam-se as personagens.`, `De repente, ${p}.`, `No fim, ${q}.`];
    return { tipo: 'toca', q: `Toca no momento da ação a que pertence: «${f[k]}»`, visual: { v: 'narrativa', simples: true, mostra: true }, certa: ['principio', 'meio', 'fim'][k], porque: ['Apresenta quem, onde e quando: é a exposição, no princípio.', 'É o problema que preocupa ou opõe as personagens: o conflito.', 'É a forma como o problema se resolve: o desenlace.'][k] };
  } },
  { n: 3, g(s) {
    const [a, b] = s.varios(NOMESC, 2), f = s.varios(FALAS, 6), d = s.varios(Object.values(PROF).flat(), 3), nf = s.int(2, 5), nd = s.int(1, 3), quer = s.sim();
    const l = [d[0], ...f.slice(0, nf).map((x, i) => `${i % 2 ? b : a} — ${x}`)]; for (let i = 1; i < nd; i++) l.splice(Math.min(l.length, 1 + i * 2), 0, d[i]);
    return { tipo: 'num', q: quer ? 'Quantas falas tem este excerto?' : 'Quantas didascálias tem este excerto?', visual: doc('Guião', l.join('\n')), certa: quer ? nf : nd, porque: quer ? `Cada fala começa com o nome da personagem e um travessão: há ${nf}. As frases entre parênteses são didascálias.` : `As didascálias estão entre parênteses e não são ditas em voz alta: há ${nd}.` };
  } },
];

// Escrita. Frases com um espaço: [relação, conector, frases]
const CONEC = [['acrescentar', 'Além disso', ['A horta ensina ciências. ___, junta os alunos.', 'Ler alarga o vocabulário. ___, ajuda a escrever melhor.', 'Andar de bicicleta faz bem. ___, não polui.']], ['contrastar', 'No entanto', ['O passeio era longo. ___, ninguém se queixou.', 'Lavar a caixa dá trabalho. ___, vale a pena.', 'Estava frio. ___, fomos ao parque.']], ['exemplificar', 'Por exemplo', ['Podemos poupar água. ___, fechando a torneira.', 'Há muitas formas de ajudar. ___, recolher alimentos.', 'A cortiça tem vários usos. ___, as rolhas.']], ['concluir', 'Em suma', ['___, a biblioteca é útil a todos.', '___, ler é um hábito que vale a pena.', '___, o desporto faz bem ao corpo e à mente.']], ['ordenar', 'Em primeiro lugar', ['___, vou apresentar o problema.', '___, a leitura ensina palavras novas.', '___, convém ler o enunciado.']], ['justificar', 'porque', ['Devíamos ter mais árvores, ___ dão sombra.', 'Vale a pena cozinhar, ___ se aprende a comer melhor.', 'Gosto de teatro, ___ nos faz pensar.']]];
const FUNCOES = [['além disso', 'acrescentar'], ['também', 'acrescentar'], ['no entanto', 'contrastar'], ['porém', 'contrastar'], ['por exemplo', 'exemplificar'], ['em suma', 'concluir'], ['portanto', 'concluir'], ['em primeiro lugar', 'ordenar'], ['por fim', 'ordenar'], ['porque', 'justificar'], ['visto que', 'justificar']];
// Temas de opinião [tese, argumento, exemplo]
const OPIN = [['A escola devia ter uma horta.', 'Aprendem-se ciências na prática.', 'Na nossa turma, vimos um feijão germinar.'], ['Todos deviam ler mais.', 'Ler alarga o vocabulário.', 'Num conto aprendi a palavra «penumbra».'], ['Devíamos ir a pé para a escola.', 'Caminhar faz bem à saúde.', 'O meu primo dorme melhor desde que vai a pé.'], ['O recreio devia ter mais sombra.', 'No verão, o sol é muito forte.', 'Em junho, ninguém se senta nos bancos.'], ['A turma devia reciclar.', 'Há menos lixo no aterro.', 'No mês passado, enchemos três sacos de papel.'], ['Aprender música é importante.', 'Treina a atenção e a memória.', 'O Dinis decora melhor desde que toca flauta.'], ['A biblioteca devia abrir ao sábado.', 'Muitos alunos não têm um sítio calmo.', 'A Inês tem três irmãos e não consegue ler em casa.'], ['Devíamos fazer voluntariado.', 'Desenvolve a solidariedade.', 'Na recolha de alimentos, aprendi a ouvir.'], ['A cantina devia ter mais fruta.', 'A fruta dá energia e vitaminas.', 'Quando há melão, ninguém deixa no prato.'], ['Os trabalhos de grupo são úteis.', 'Ensinam a dividir tarefas.', 'No cartaz sobre o mar, cada um fez uma parte.'], ['O teatro devia estar na escola.', 'Ajuda a falar em público.', 'A Leonor perdeu a vergonha nos ensaios.'], ['Cozinhar devia aprender-se cedo.', 'Ganha-se autonomia.', 'Aos doze anos, o Rui já faz a sopa.']];
// Parágrafos para resumir [parágrafo, bom resumo, opinião, pormenor]
const RESUMOS = [['As abelhas visitam flores como as da macieira ou da pereira. Ao fazê-lo, transportam pólen e permitem que muitas plantas deem fruto.', 'As abelhas transportam pólen, o que permite a muitas plantas dar fruto.', 'As abelhas são os insetos mais simpáticos.', 'As abelhas visitam as flores da pereira.'], ['A reciclagem permite aproveitar materiais como o vidro, o papel e o plástico. Assim, gastam-se menos recursos e há menos lixo.', 'Reciclar aproveita materiais, poupa recursos e reduz o lixo.', 'Acho que toda a gente devia reciclar.', 'O vidro é um material que se recicla.'], ['Os morcegos saem ao anoitecer para caçar. Numa só noite, comem muitos insetos, entre eles mosquitos, e ajudam a proteger as culturas.', 'Os morcegos comem muitos insetos e ajudam a proteger as culturas.', 'Não há razão para ter medo de morcegos tão úteis.', 'Os morcegos comem mosquitos.'], ['Dormir bem é essencial para os jovens. Durante o sono, o corpo descansa e o cérebro organiza o que aprendeu durante o dia.', 'O sono permite aos jovens descansar o corpo e organizar o que aprenderam.', 'Eu gosto muito de dormir até tarde.', 'O sono acontece durante a noite.'], ['A água cobre a maior parte da Terra, mas quase toda é salgada. Por isso, a água doce é um bem precioso que devemos poupar.', 'Como quase toda a água da Terra é salgada, é preciso poupar a água doce.', 'Na minha casa, gasta-se água a mais.', 'A água do mar é salgada.'], ['As bibliotecas emprestam livros, filmes e jogos. Também oferecem um espaço calmo para estudar e acesso a computadores.', 'As bibliotecas emprestam materiais e dão um espaço para estudar e usar computadores.', 'A biblioteca da minha escola é a melhor.', 'Há jogos nas bibliotecas.'], ['Caminhar todos os dias fortalece os músculos e o coração. É um exercício simples, que não precisa de equipamento.', 'Caminhar é um exercício simples que faz bem aos músculos e ao coração.', 'Caminhar é muito mais divertido do que correr.', 'Para caminhar não são precisos pesos.'], ['As árvores das cidades dão sombra, refrescam o ar e abrigam aves. Por isso, tornam as ruas mais agradáveis.', 'As árvores tornam as ruas das cidades mais frescas, agradáveis e com abrigo para aves.', 'Deviam plantar uma árvore à minha porta.', 'Há aves que pousam nas árvores.'], ['O teatro junta várias profissões. Além dos atores, há quem desenhe o cenário, trate das luzes, do som e do guarda-roupa.', 'Fazer teatro exige atores e vários profissionais que preparam o espetáculo.', 'Adorei a última peça que vi.', 'Há quem trate das luzes.'], ['O azeite faz-se a partir da azeitona. Depois de colhido, o fruto é lavado e esmagado num lagar, e o óleo é separado.', 'O azeite obtém-se lavando e esmagando a azeitona no lagar e separando o óleo.', 'O azeite fica muito bem na salada.', 'A azeitona é lavada.'], ['Os faróis avisam os navios à noite e com nevoeiro. A sua luz mostra onde há rochas e onde fica a entrada do porto.', 'Os faróis orientam os navios, assinalando perigos e a entrada do porto.', 'Os faróis são os edifícios mais bonitos da costa.', 'Há faróis que acendem com nevoeiro.'], ['Muitas aves partem no outono para regiões mais quentes. Lá encontram alimento e regressam na primavera.', 'No outono, muitas aves migram em busca de calor e alimento e voltam na primavera.', 'Tenho pena quando as aves se vão embora.', 'As aves voltam na primavera.'], ['O papel faz-se com fibras de madeira. Reciclar papel usado poupa árvores, água e energia.', 'Fazer papel usa fibras de madeira, e reciclá-lo poupa árvores, água e energia.', 'Na minha sala desperdiça-se muito papel.', 'O papel usado pode ser guardado.'], ['Os museus guardam objetos antigos e obras de arte. Cuidam deles e mostram-nos ao público, para que se aprenda com o passado.', 'Os museus conservam e expõem objetos e obras, ajudando a aprender com o passado.', 'Gostava de visitar um museu todas as semanas.', 'Há museus com objetos antigos.']];
const PRON = [['um bolo', 'Fiz', 'levei', 'à festa', 'o'], ['uma carta', 'Escrevi', 'meti', 'no correio', 'a'], ['os bilhetes', 'Comprei', 'guardei', 'na mochila', 'os'], ['as flores', 'Colhi', 'pus', 'numa jarra', 'as'], ['um livro', 'Requisitei', 'li', 'num fim de semana', 'o'], ['uma manta', 'Encontrei', 'estendi', 'na relva', 'a'], ['os lápis', 'Afiei', 'arrumei', 'no estojo', 'os'], ['as fotografias', 'Imprimi', 'colei', 'no álbum', 'as'], ['um mapa', 'Desenhei', 'mostrei', 'à turma', 'o'], ['uma maçã', 'Lavei', 'comi', 'no recreio', 'a'], ['os sapatos', 'Descalcei', 'deixei', 'à porta', 'os'], ['as chaves', 'Procurei', 'encontrei', 'no sofá', 'as']];

G['escrita'] = [
  { n: 1, g(s) {
    const [rel, c, fr] = s.um(CONEC), maius = x => c === 'porque' ? x.toLowerCase() : x;
    return { ...s.mc(c, s.baralha(CONEC.filter(x => x[0] !== rel).map(x => maius(x[1])))), q: `Que conector completa a frase, para ${rel}?`, visual: doc('Rascunho', s.um(fr)), porque: `«${cap(c)}» serve para ${rel}. Escolhe o conector pela relação entre as ideias, não pelo som.` };
  } },
  { n: 1, g(s) {
    const l = []; for (const f of s.baralha(FUNCOES)) if (l.length < 4 && !l.some(x => x[1] === f[1])) l.push(f);
    return { tipo: 'pares', q: 'Liga cada conector à sua função.', pares: l, porque: 'Pensa no que vem a seguir: outra ideia, uma ideia oposta, um caso concreto, uma razão ou o fecho.' };
  } },
  { n: 2, g(s) {
    const r = s.int(3, 25) * 10, n = r * 3;
    return { tipo: 'num', q: `A barra é um texto de ${n} palavras, em três partes iguais. O resumo deve ter **um terço** do texto. **Quantas palavras** são?`, visual: { v: 'barra', total: n, partes: [['?', null], ['?', null], ['?', null]] }, certa: r, porque: `O resumo tem cerca de um terço do texto original.\n${passos(`${n} : 3 = ${r}`)}` };
  } },
  { n: 2, g(s) {
    const o = s.um(OPIN), ordem = s.baralha([0, 1, 2]), N = ['tese', 'argumento', 'exemplo'];
    return { tipo: 'legenda', q: 'Arrasta o nome para cada parte deste texto de opinião.', visual: an(ordem.map(i => [o[i], N[i]])), partes: ['p1', 'p2', 'p3'], banco: ['opinião contrária'], porque: `A tese é a posição («${o[0].slice(0, -1)}»), o argumento é a razão que a apoia e o exemplo é um caso concreto.` };
  } },
  { n: 2, g(s) {
    const t = s.um(OPIN), o = s.varios(OPIN.filter(x => x !== t), 1)[0];
    const ops = s.baralha([t[1], t[2], o[1], o[2]]);
    return { tipo: 'multi', q: `Que duas frases são o argumento e o exemplo da tese «${t[0].slice(0, -1)}»?`, visual: an([['tese', ''], ['argumento ?', ''], ['exemplo ?', '']].map(x => x[0]), { nomes: false }), ops, certas: [ops.indexOf(t[1]), ops.indexOf(t[2])].sort(), porque: `«${t[1].slice(0, -1)}» explica porquê e «${t[2].slice(0, -1)}» mostra um caso. As outras frases são de outro tema.` };
  } },
  { n: 2, g(s) {
    const [n, v1, v2, fim, p] = s.um(PRON);
    return { tipo: 'escreve', q: `Para não repetir «${n}», completa: «${v1} ${n} e ${v2}-___ ${fim}.»`, visual: an([v1, n, `e ${v2}-`, '?', fim + '.'], { nomes: false }), certas: [p], porque: `«${n}» é complemento direto, por isso substitui-se por «${p}», no mesmo género e número.` };
  } },
  { n: 3, g(s) {
    const [p, bom, op, por] = s.um(RESUMOS);
    return { ...s.mc(bom, [op, por]), q: 'Qual é o melhor resumo deste parágrafo?', visual: doc('Parágrafo', p), porque: 'O resumo junta as ideias centrais, na 3.ª pessoa. Fica de fora a opinião e o pormenor isolado.' };
  } },
  { n: 1, g(s) {
    const [p, bom, op] = s.um(RESUMOS), certa = s.sim();
    return { tipo: 'vf', q: 'Esta frase pode aparecer num resumo do parágrafo.', visual: doc('Parágrafo e proposta', `${p}\nProposta: «${certa ? bom : op}»`), certa, porque: certa ? 'É fiel ao texto, está na 3.ª pessoa e diz só o essencial.' : 'É uma opinião ou informação pessoal: o resumo não acrescenta nada ao texto.' };
  } },
  { n: 3, g(s) {
    const suj = s.um(SUJ.filter(x => !x[2] && /^(O|A) [A-ZÀ-Ú]/.test(x[0])))[0], [n, g] = s.um([['um filme', 'm'], ['um livro', 'm'], ['um jogo', 'm'], ['um conto', 'm'], ['uma peça', 'f'], ['uma canção', 'f'], ['uma exposição', 'f']]), v = s.um(['viu', 'conheceu', 'descobriu']), o = g === 'f' ? 'a' : 'o', nu = n.replace(/^uma? /, '');
    const certa = `${suj} ${v} ${n} de que gostou muito.`;
    return { ...s.mc(certa, [`${suj} ${v} ${n} e ${baixa(suj)} gostou d${o} ${nu}.`, `${suj} ${v} ${n}, ${o} ${nu}, ${baixa(suj)} gostou.`, `${suj} ${v} ${n}. ${suj} gostou muito d${o} ${nu}.`]), q: 'Que frase usa melhor a coesão?', visual: an([suj, v, n, 'gostou muito'], { nomes: false }), porque: `«De que» retoma «${nu}»: a frase liga as ideias sem repetir o nome nem o sujeito.` };
  } },
];

// Quatro textos, quatro intenções. Notícias inventadas: [título, quem, o quê, quando, onde, porquê]
const NOTIC = [['Biblioteca com novo horário', 'a biblioteca da escola', 'passa a abrir à hora do almoço', 'a partir de segunda-feira', 'na Escola do Vale', 'os alunos pediram um lugar calmo para estudar'], ['Alunos plantam vinte árvores', 'a turma do 7.º B', 'plantou vinte árvores', 'na sexta-feira', 'no parque junto ao ribeiro', 'o parque tinha pouca sombra'], ['Feira de trocas enche o pátio', 'os alunos do 7.º ano', 'organizaram uma feira de trocas', 'no sábado', 'no pátio da escola', 'querem dar nova vida aos livros e jogos usados'], ['Equipa local vence torneio', 'a equipa de voleibol', 'venceu o torneio', 'no domingo', 'no pavilhão municipal', 'treinou três vezes por semana'], ['Horta começa a dar fruto', 'o clube de Ciências', 'colheu os primeiros tomates', 'esta semana', 'na horta da escola', 'os alunos regaram as plantas todo o verão'], ['Museu abre sala de brinquedos', 'o museu da vila', 'abriu uma sala de brinquedos antigos', 'ontem', 'no centro da vila', 'várias famílias ofereceram peças'], ['Mercado muda de lugar', 'o mercado semanal', 'vai mudar de lugar', 'no próximo mês', 'no largo da estação', 'a praça vai entrar em obras'], ['Passadeira nova junto à escola', 'a junta de freguesia', 'pintou uma nova passadeira', 'na quarta-feira', 'em frente ao portão da escola', 'os pais avisaram que a rua era perigosa'], ['Teatro leva peça aos avós', 'o grupo de teatro', 'vai apresentar uma peça', 'na próxima sexta-feira', 'no lar da aldeia', 'quer alegrar os moradores'], ['Recreio ganha bancos', 'os pais da associação', 'construíram seis bancos de madeira', 'no fim de semana', 'no recreio', 'não havia sítios para descansar'], ['Ribeiro sem lixo', 'um grupo de voluntários', 'limpou as margens do ribeiro', 'no sábado de manhã', 'perto da ponte velha', 'as chuvas tinham arrastado muito lixo'], ['Coro canta no hospital', 'o coro infantil', 'cantou para os doentes', 'na terça-feira', 'no hospital da cidade', 'quis levar música a quem está internado']];
const noticia = n => ({ v: 'noticia', jornal: 'O Recreio', titulo: n[0], lead: `${cap(n[1])} ${n[2]} ${n[3]}, ${n[4]}.`, corpo: [`A razão é simples: ${n[5]}.`] });
const EXPOS = ['A polinização é a passagem do pólen de uma flor para outra. Muitas plantas dependem dela para dar fruto.', 'A cortiça é a casca do sobreiro. É leve, isola do calor e quase não deixa passar líquidos.', 'A reciclagem transforma materiais usados em materiais novos. Assim, poupam-se recursos.', 'Os morcegos são mamíferos que voam. Saem ao anoitecer e muitos alimentam-se de insetos.', 'O ciclo da água começa com a evaporação. Depois, o vapor condensa e forma nuvens.', 'Os faróis são torres com uma luz forte. Servem para orientar os navios durante a noite.', 'As aves migratórias mudam de região conforme a estação do ano, à procura de alimento.', 'O azeite obtém-se da azeitona. No lagar, o fruto é esmagado e o óleo é separado.'];
const BIOG = [['A Clara Monteiro', 'oleira', 'numa aldeia do Minho', 'abriu a sua oficina'], ['O Vasco Pinheiro', 'faroleiro', 'numa vila da costa', 'começou a trabalhar no farol'], ['A Sara Valadas', 'jardineira', 'numa quinta do Alentejo', 'criou o seu viveiro'], ['O Duarte Nogueira', 'padeiro', 'numa vila da serra', 'abriu a sua padaria'], ['A Marta Sequeira', 'professora de música', 'numa cidade do litoral', 'fundou um coro'], ['O Pedro Falcão', 'carpinteiro', 'numa aldeia junto ao rio', 'construiu o primeiro barco'], ['A Rita Morais', 'bibliotecária', 'numa vila do interior', 'criou uma biblioteca itinerante']];
const bio = (s, p = s.um(BIOG)) => { const n = s.int(1935, 1975), a = s.int(18, 35), dur = s.int(10, 30); return { p, n, a: n + a, f: n + a + dur, idade: a, dur, t: `${p[0].slice(2)} nasceu em ${n}, ${p[2]}. Em ${n + a}, ${p[3]}. Trabalhou como ${p[1]} até ${n + a + dur}.` }; };
// Opinião [tese, 1.º argumento, 2.º argumento, objeção, conclusão]
const TEXOP = [['o recreio devia ter mais árvores', 'dão sombra no verão', 'atraem aves que podemos observar', 'é preciso tratar delas', 'vale a pena plantá-las'], ['a escola devia ter um dia sem embalagens', 'haveria menos lixo no pátio', 'aprendíamos a preparar o lanche', 'dá trabalho lavar as caixas', 'esse dia devia existir'], ['todos deviam aprender a cozinhar', 'ganhamos autonomia', 'comemos de forma mais saudável', 'a cozinha fica desarrumada', 'é uma aprendizagem útil'], ['a biblioteca devia abrir ao sábado', 'há quem não tenha um sítio calmo', 'os livros ficariam mais usados', 'é preciso alguém para a abrir', 'devia mesmo abrir'], ['devíamos ir a pé para a escola', 'caminhar faz bem à saúde', 'há menos carros junto ao portão', 'demora mais tempo', 'compensa sair mais cedo'], ['as turmas deviam ter uma planta', 'aprendemos a cuidar de um ser vivo', 'a sala fica mais agradável', 'alguém se pode esquecer de regar', 'basta fazer uma escala'], ['o teatro devia ter lugar na escola', 'ajuda a falar em público', 'ensina a trabalhar em grupo', 'os ensaios ocupam tempo', 'é tempo bem gasto'], ['devíamos poupar água na escola', 'a água doce é um bem precioso', 'damos o exemplo aos mais novos', 'nem sempre nos lembramos', 'vale a pena pôr avisos nas torneiras'], ['a turma devia criar um jornal', 'treinamos a escrita', 'ficamos a par do que se passa na escola', 'é preciso dividir tarefas', 'o jornal devia avançar'], ['cada aluno devia ler um livro por mês', 'o vocabulário fica mais rico', 'escrevemos com menos erros', 'há quem leia devagar', 'um livro pequeno também conta'], ['a escola devia ter mais sítios para bicicletas', 'muitos alunos iriam a pedalar', 'haveria menos trânsito à porta', 'ocupam espaço no pátio', 'o espaço seria bem aproveitado'], ['devia haver um dia de jogos tradicionais', 'conhecemos brincadeiras dos avós', 'brincamos todos juntos ao ar livre', 'é preciso preparar o material', 'esse dia faria muito bem à escola']];
const paragrafos = o => [`Na minha opinião, ${o[0]}.`, `Em primeiro lugar, ${o[1]}.`, `Além disso, ${o[2]}.`, `É verdade que ${o[3]}. No entanto, os benefícios são maiores.`, `Por isso, ${o[4]}.`];
const FACTOS = ['A biblioteca abre às nove horas.', 'O sobreiro dá cortiça.', 'A turma tem vinte e quatro alunos.', 'Marie Curie recebeu dois Prémios Nobel.', 'O jogo acabou empatado.', 'A água ferve a 100 °C ao nível do mar.', 'Lisboa fica junto ao rio Tejo.', 'O museu fecha à segunda-feira.', 'Uma semana tem sete dias.', 'As aves põem ovos.', 'O Porto fica junto ao rio Douro.', 'A aula de Inglês é na quinta-feira.'];
const OPINS = ['O sábado é o melhor dia da semana.', 'A biblioteca devia abrir mais cedo.', 'Ler é a atividade mais divertida.', 'O inverno é muito aborrecido.', 'Toda a gente devia adorar teatro.', 'Aquele filme é fantástico.', 'Acho que o recreio é demasiado curto.', 'A sopa da cantina é ótima.', 'É injusto haver testes à segunda.', 'O futebol é o desporto mais bonito.', 'As férias deviam ser maiores.', 'Na minha opinião, o azul é a cor mais calma.'];
const TIPOTX = ['Notícia', 'Texto expositivo', 'Biografia', 'Texto de opinião'];

G['rev-textos'] = [
  { n: 1, g(s) {
    const k = s.int(0, 3), n = s.um(NOTIC);
    const v = k === 0 ? doc('Excerto', `${noticia(n).lead} ${noticia(n).corpo[0]}`) : k === 1 ? doc('Excerto', s.um(EXPOS)) : k === 2 ? doc('Excerto', bio(s).t) : doc('Excerto', paragrafos(s.um(TEXOP)).slice(0, 2).join(' '));
    return { ...s.mc(TIPOTX[k], TIPOTX), q: 'Que tipo de texto é este excerto?', visual: v, porque: ['Informa sobre um acontecimento recente: o quê, quando e onde, sem opinião.', 'Explica um assunto no presente, com vocabulário preciso, sem dizer o que o autor pensa.', 'Conta a vida de uma pessoa, na 3.ª pessoa, com datas e por ordem.', 'Defende um ponto de vista, com marcas como «na minha opinião» e argumentos.'][k] };
  } },
  { n: 1, g(s) { return { tipo: 'grupos', q: 'Separa os factos das opiniões.', grupos: ['Facto', 'Opinião'], itens: porGrupos(s, [FACTOS, OPINS]), porque: 'Um facto pode confirmar-se. Palavras como «melhor», «devia», «ótimo» ou «acho» mostram o que alguém pensa.' }; } },
  { n: 1, g(s) {
    const [n, ...o] = s.varios(NOTIC, 3), k = s.um([[1, 'Quem é o protagonista da notícia?'], [3, 'Quando acontece o que se noticia?'], [4, 'Onde acontece o que se noticia?']]);
    return { ...s.mc(cap(n[k[0]]), o.map(x => cap(x[k[0]])).filter(x => x !== cap(n[k[0]])).concat(cap(n[5]))), q: k[1], visual: noticia(n), porque: 'O primeiro parágrafo de uma notícia responde logo a quem, o quê, quando e onde: basta localizar.' };
  } },
  { n: 2, g(s) {
    const n = s.um(NOTIC), k = s.um([['titulo', 'o resumo do acontecimento em poucas palavras, em destaque'], ['lead', 'a resposta a «quem, o quê, quando e onde»'], ['corpo', 'o desenvolvimento, com o como e o porquê'], ['legenda', 'a explicação da imagem'], ['imagem', 'a fotografia que ilustra o acontecimento']]);
    return { tipo: 'toca', q: `A notícia é «${n[0]}». Toca onde aparece ${k[1]}.`, visual: { v: 'foto', id: 'noticia-partes' }, certa: k[0], porque: 'Numa notícia há título, imagem com legenda, primeiro parágrafo (o essencial) e corpo (como e porquê).' };
  } },
  { n: 2, g(s) {
    const b = bio(s), k = s.int(0, 2), nome = b.p[0];
    const [q, certa, conta] = [[`Que idade tinha ${baixa(nome)} quando ${b.p[3].replace(' a sua ', ' a ').replace(' o seu ', ' o ')}?`, b.idade, `${b.a} − ${b.n} = ${b.idade}`], [`Durante quantos anos trabalhou como ${b.p[1]}, a partir de ${b.a}?`, b.dur, `${b.f} − ${b.a} = ${b.dur}`], ['Em que ano nasceu a pessoa biografada?', b.n, `Primeira frase: nasceu em ${b.n}`]][k];
    return { tipo: 'num', q, visual: doc('Biografia', b.t), certa, porque: `Procura as datas no texto e, se for preciso, subtrai.\n${passos(conta)}` };
  } },
  { n: 2, g(s) {
    const b = bio(s);
    return { tipo: 'ordena', q: `Ordena os momentos da vida d${b.p[0][0] === 'A' ? 'a' : 'o'} ${b.p[0].slice(2)}.`, visual: { v: 'tabela', cab: ['Data', 'Na biografia'], linhas: s.baralha([[String(b.a), cap(b.p[3])], [String(b.f), 'Deixa de trabalhar'], [String(b.n), 'Nasce']]) }, itens: ['Nasce', cap(b.p[3]), 'Deixa de trabalhar'], porque: `A biografia segue a ordem das datas: ${b.n}, ${b.a} e ${b.f}.` };
  } },
  { n: 2, g(s) {
    const o = s.um(TEXOP), p = paragrafos(o), k = s.um([0, 1, 3, 4]), N = { 0: 'Apresenta a tese', 1: 'Dá um argumento', 3: 'Responde a quem discorda', 4: 'Conclui' };
    return { ...s.mc(N[k], Object.values(N)), q: `O que faz o parágrafo (${k + 1})?`, visual: doc('Texto de opinião', p.map((x, i) => `**(${i + 1})** ${x}`).join('\n')), porque: ['A tese é a opinião defendida, logo no início.', '«Em primeiro lugar» abre o primeiro argumento.', '', '«É verdade que… No entanto» responde à objeção (contra-argumento).', '«Por isso» retoma a tese e fecha o texto.'][k] };
  } },
  { n: 3, g(s) {
    const o = s.um(TEXOP);
    return { tipo: 'lacunas', q: 'Completa com os conectores.', frase: `Na minha opinião, ${o[0]}. ___, ${o[1]}. ___, ${o[2]}. ___, ${o[4]}.`, certas: ['Em primeiro lugar', 'Além disso', 'Por isso'], banco: s.baralha(['Em primeiro lugar', 'Além disso', 'Por isso', 'No entanto', 'Por exemplo']), porque: 'O primeiro conector abre os argumentos, o segundo acrescenta outro e o terceiro anuncia a conclusão.' };
  } },
  { n: 3, g(s) {
    const n = s.um(NOTIC), outros = s.varios(NOTIC.filter(x => x !== n), 2).map(x => cap(x[5]));
    return { ...s.mc(cap(n[5]), outros), q: `Segundo a notícia, qual é a razão?`, visual: noticia(n), porque: 'O porquê aparece no corpo da notícia, depois do primeiro parágrafo: é aí que se explica o acontecimento.' };
  } },
];
