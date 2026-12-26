// Treino infinito de Estudo do Meio, 3.º ano. s: sorteios de app/nucleo/dado.js.

const G = (n, g) => ({ n, g });
const foto = (id, mais = {}) => ({ v: 'foto', id, ...mais });
const tab = (cab, linhas) => ({ v: 'tabela', cab, linhas });
const barras = (titulo, eixo, dados) => ({ v: 'barras', titulo, eixo, dados });
const RAP = ['O Rui', 'O Dinis', 'O Tomás', 'O Gonçalo'], RAPA = ['A Inês', 'A Yara', 'A Matilde', 'A Leonor'], NOMES = [...RAP, ...RAPA];
const L3 = ['A', 'B', 'C'];
const maius = t => t[0].toUpperCase() + t.slice(1);
/** k elementos da lista, sem trocar a ordem. */
const fatia = (s, l, k) => s.varios(l.map((_, i) => i), k).sort((a, b) => a - b).map(i => l[i]);
/** Separar em grupos: banco [[item, grupo]], com pelo menos um item de cada grupo. */
function grupos(s, q, gs, banco, k, porque, visual) {
  const um = gs.map((_, g) => s.um(banco.filter(x => x[1] === g))), resto = s.varios(banco.filter(x => !um.includes(x)), k - um.length);
  return { tipo: 'grupos', q, grupos: gs, itens: s.baralha([...um, ...resto]), porque, ...(visual ? { visual } : {}) };
}
/** Verdadeiro ou falso: banco [[frase, certa, porque, visual?]]. */
const vf = (s, banco, intro = '') => { const [f, certa, porque, visual] = s.um(banco); return { tipo: 'vf', q: intro ? `${intro}**${f}**` : f, certa, porque, ...(visual ? { visual } : {}) }; };
/** Tocar na parte: banco [[situação, chave, porque]]. */
const toca = (s, visual, banco, pede) => { const [f, certa, porque] = s.um(banco); return { tipo: 'toca', q: `${f} ${pede}`, visual, certa, porque }; };
/** Escolha com as letras na ordem da figura. */
const letras = (q, visual, certa, porque, ops = ['A letra A', 'A letra B', 'A letra C']) => ({ tipo: 'mc', q, visual, ops, certa, porque });

/* ——— digestão ——— */
const corpo = (mais = {}) => foto('digestivo', { so: ['boca', 'faringe', 'esofago', 'estomago', 'delgado', 'grosso', 'anus'], ...mais });
const ORGAO = { boca: 'boca', faringe: 'faringe', esofago: 'esófago', estomago: 'estômago', delgado: 'intestino delgado', grosso: 'intestino grosso', anus: 'ânus' };
const CAMINHO = Object.keys(ORGAO);
const NO = { boca: 'na boca', faringe: 'na faringe', esofago: 'no esófago', estomago: 'no estômago', delgado: 'no intestino delgado', grosso: 'no intestino grosso' };
const EXPL = {
  boca: 'É na boca: os dentes partem a comida, a saliva molha-a e a língua mistura tudo.',
  faringe: 'É na faringe, na garganta. A comida passa por ela logo depois da boca, a caminho do esófago.',
  esofago: 'É no esófago, o tubo comprido que leva a comida até ao estômago.',
  estomago: 'É no estômago, o saco com músculos que mexe a comida com um suco até ficar uma papa.',
  delgado: 'É no intestino delgado, fino e muito comprido. Aí os nutrientes passam para o sangue.',
  grosso: 'É no intestino grosso, mais largo e mais curto. Aproveita a água e forma as fezes.',
  anus: 'É no ânus, o fim do caminho: por ele saem as fezes.',
};
const ACOES = { boca: ['os dentes partem a comida', 'a saliva molha a comida', 'a língua mistura a comida', 'a digestão começa', 'mastigas uma maçã'], faringe: ['a comida passa pela garganta', 'a comida vai da boca para o esófago'], esofago: ['a comida desce por um tubo comprido', 'a comida vai da faringe para o estômago'],
  estomago: ['a comida vira uma papa', 'um saco com músculos mexe a comida', 'um suco mistura-se com a comida'], delgado: ['os nutrientes passam para o sangue', 'a comida passa por um tubo fino e muito comprido'], grosso: ['o corpo aproveita a água dos restos', 'formam-se as fezes'], anus: ['as fezes saem do corpo', 'a viagem da comida acaba'] };
const COMIDA = [['uma maçã', 'apple', 'A maçã'], ['um pedaço de pão', 'bread', 'O pão'], ['uma banana', 'banana', 'A banana'], ['uma cenoura', 'carrot', 'A cenoura'], ['um bocado de queijo', 'cheese', 'O queijo'], ['uma pera', 'pear', 'A pera'], ['um morango', 'strawberry', 'O morango']];
const DENTES = { incisivos: ['os incisivos, à frente, que cortam', ['dar a primeira dentada numa maçã', 'cortar um bocado de pão', 'cortar uma fatia fina de queijo', 'trincar a ponta de uma banana', 'cortar um pedaço de pera', 'dar uma dentada numa fatia de melancia']],
  caninos: ['os caninos, pontiagudos, que rasgam', ['rasgar um pedaço de carne', 'rasgar uma côdea dura de pão', 'puxar e rasgar um bocado de frango', 'rasgar uma fatia de fiambre', 'arrancar carne de um osso']],
  molares: ['os molares, atrás e largos, que esmagam', ['esmagar uma noz já partida', 'moer grãos de arroz', 'desfazer bem um pedaço de cenoura', 'esmagar amendoins', 'mastigar bem o pão antes de engolir', 'desfazer uma bolacha em bocadinhos']] };
const DIETA = [['lavar os dentes à noite', 0], ['lavar os dentes de manhã', 0], ['beber água', 0], ['comer uma maçã ao lanche', 0], ['usar pasta com flúor', 0], ['comer legumes à refeição', 0], ['mastigar devagar', 0], ['comer um iogurte natural', 0], ['comer gomas muitas vezes', 1], ['beber refrigerantes todos os dias', 1], ['chupar rebuçados na cama', 1], ['deitar sem lavar os dentes', 1], ['engolir sem mastigar', 1], ['comer bolos com creme todos os dias', 1], ['adoçar muito o leite', 1]];
const VF_DIG = [
  ['A digestão começa na boca.', true, 'Sim: os dentes partem a comida e a saliva molha-a. O caminho começa aí.'],
  ['A digestão começa no estômago.', false, 'Começa antes, na boca, onde os dentes partem a comida e a saliva a molha.'],
  ['O esófago leva a comida da faringe ao estômago.', true, 'O esófago é um tubo comprido que só transporta a comida até ao estômago.'],
  ['O estômago é um saco com músculos.', true, 'Os músculos mexem a comida com um suco, até ficar uma papa.'],
  ['No estômago há dentes que mastigam a comida.', false, 'Os dentes estão só na boca. O estômago mexe a comida com os músculos.'],
  ['O intestino delgado é mais fino do que o grosso.', true, 'Delgado quer dizer fino. É também o mais comprido dos dois.'],
  ['O intestino grosso é o mais comprido dos dois intestinos.', false, 'É mais largo, mas mais curto. O delgado é o muito comprido.'],
  ['Os nutrientes passam para o sangue no intestino delgado.', true, 'O intestino delgado é muito comprido e é por lá que a parte boa passa para o sangue.'],
  ['O intestino grosso aproveita a água e forma as fezes.', true, 'Tira água aos restos. O que sobra são as fezes, que saem pelo ânus.'],
  ['A saliva ajuda a engolir a comida.', true, 'A saliva molha a comida, por isso é mais fácil engoli-la.'],
  ['Os incisivos servem sobretudo para esmagar.', false, 'Os incisivos, à frente, cortam. Quem esmaga são os molares, atrás.'],
  ['Os molares esmagam a comida.', true, 'São largos e ficam atrás, por isso esmagam bem.'],
  ['A comida passa pelos órgãos sempre pela mesma ordem.', true, 'Boca, faringe, esófago, estômago, intestino delgado, intestino grosso e ânus.'],
  ['O açúcar que fica nos dentes ajuda a fazer cáries.', true, 'Por isso convém lavar os dentes pelo menos duas vezes por dia.'],
  ['Basta lavar os dentes uma vez por semana.', false, 'Devem lavar-se pelo menos duas vezes por dia, para tirar os restos e o açúcar.'],
  ['Mastigar bem dá menos trabalho ao estômago.', true, 'Os pedaços chegam pequenos e são mais fáceis de transformar.'],
];

const digestao = [
  G(1, s => { const k = s.um(CAMINHO), a = s.um(ACOES[k]); return { tipo: 'toca', q: s.um([`Toca no sítio onde ${a}.`, `Onde é que ${a}? Toca na figura.`, `Procura no corpo: onde é que ${a}?`]), visual: corpo(), certa: k, porque: EXPL[k] }; }),
  G(1, s => grupos(s, s.um(['Ajuda os teus dentes e a tua barriga ou faz mal?', 'Separa os hábitos: faz bem ou faz mal?', 'O que ajuda e o que prejudica a digestão e os dentes?']), ['Faz bem', 'Faz mal'], DIETA, 6, 'Os doces e o açúcar fazem mal aos dentes. Água, fruta, legumes, mastigar bem e lavar os dentes ajudam.', foto('dentes', { nomes: false }))),
  G(2, s => { const [c, obj, C] = s.um(COMIDA), i = s.int(0, 2), l = fatia(s, CAMINHO.slice(i + 1), s.int(3, 4));
    return { tipo: 'ordena', q: `${s.um(NOMES)} engole ${c}. ${C} está agora ${NO[CAMINHO[i]]}. Põe por ordem os sítios que vêm a seguir.`, visual: { v: 'objeto', id: obj }, itens: l.map(k => ORGAO[k]), porque: `O caminho é sempre: ${CAMINHO.map(k => ORGAO[k]).join(', ')}.` }; }),
  G(2, s => { const depois = s.sim(.65), i = depois ? s.int(0, 5) : s.int(1, 6), j = i + (depois ? 1 : -1), k = CAMINHO[i], c = s.um(COMIDA)[2];
    return { ...s.mc(maius(ORGAO[CAMINHO[j]]), s.baralha(CAMINHO.filter((x, n) => n !== j && n !== i)).map(x => maius(ORGAO[x]))), q: depois ? `${c} está no sítio A. Para onde vai a seguir?` : `${c} está no sítio A. De onde veio?`, visual: corpo({ letras: [k] }),
      porque: `A é ${ORGAO[k] === 'boca' ? 'a boca' : ORGAO[k] === 'faringe' ? 'a faringe' : 'o ' + ORGAO[k]}. Pela ordem: ${CAMINHO.slice(Math.max(0, Math.min(i, j) - 1), Math.max(i, j) + 1).map(x => ORGAO[x]).join(' → ')}.` }; }),
  G(2, s => { const k = s.um(Object.keys(DENTES)), [d, l] = DENTES[k]; return { tipo: 'toca', q: `${s.um(NOMES)} vai ${s.um(l)}. Toca nos dentes que fazem melhor esse trabalho.`, visual: foto('dentes', { so: ['incisivos', 'caninos', 'molares'] }), certa: k, porque: `São ${d} a comida.` }; }),
  G(3, s => { const quando = ['depois do pequeno-almoço', 'depois do almoço', 'antes de dormir'], v = s.int(1, 3), sim = s.varios([0, 1, 2], v), d = s.int(2, 7), quem = s.um(NOMES);
    return { tipo: 'num', q: `A tabela mostra um dia d${quem[0].toLowerCase()} ${quem.slice(2)}. Se fizer assim durante ${d} dias, quantas vezes lava os dentes?`, visual: tab(['Quando', 'Lava os dentes?'], quando.map((t, i) => [t, sim.includes(i) ? 'sim' : 'não'])), certa: v * d, unidade: 'vezes', dica: 'Primeiro conta um dia.',
      porque: `Num dia ${v === 1 ? 'é 1 vez' : `são ${v} vezes`}: conta os «sim». Em ${d} dias são ${d} × ${v} = ${v * d}.` }; }),
  G(3, s => { const bons = s.varios(['Maçã', 'Iogurte', 'Pera', 'Banana', 'Pão'], 2), maus = s.varios(['Gomas', 'Bolo', 'Rebuçados', 'Chocolate'], 2), d = s.baralha([...bons, ...maus]).map(n => [n, s.int(2, 8)]), pedem = s.sim(.6), l = pedem ? bons : maus, [a, b] = d.filter(x => l.includes(x[0]));
    return { tipo: 'num', q: `O gráfico mostra o lanche de uma turma. Quantos alunos trouxeram um lanche ${pedem ? 'saudável' : 'com muito açúcar'}?`, visual: barras('Lanche da turma', 'alunos', d), certa: a[1] + b[1], unidade: 'alunos',
      porque: `Os lanches ${pedem ? 'saudáveis' : 'com muito açúcar'} são ${a[0]} e ${b[0]}. Junta as duas barras: ${a[1]} + ${b[1]} = ${a[1] + b[1]}.` }; }),
  G(3, s => vf(s, VF_DIG.map(x => [x[0], x[1], x[2], corpo()]), s.um(['Verdadeiro ou falso? ', 'Pensa na viagem da comida. ', 'Está certo? ']))),
];

/* ——— respirar e circular ——— */
const ar = (mais = {}) => foto('respiratorio', { so: ['nariz', 'traqueia', 'pulmoes'], ...mais });
const bat = (quem, dados) => barras(`Coração d${quem[0].toLowerCase()} ${quem.slice(2)}`, 'batimentos por minuto', dados);
/** Três contagens (repouso, a andar, a correr) que caem certas nas linhas do gráfico. */
const PULSOS = [[80, 100, 140], [80, 100, 160], [60, 100, 140], [80, 120, 160], [60, 80, 140], [60, 100, 160], [75, 100, 150], [75, 125, 150], [75, 100, 175], [100, 125, 175], [60, 80, 160], [80, 100, 120], [75, 100, 125], [60, 100, 120], [90, 120, 150], [60, 90, 150], [90, 120, 180], [80, 120, 140]];
const pulso = s => { const v = s.um(PULSOS); return ['repouso', 'a andar', 'a correr'].map((n, i) => [n, v[i]]); };
const TOCA_AR = [
  ['O ar entra no corpo e fica limpo, quente e húmido.', 'nariz', 'É o nariz. Limpa, aquece e humedece o ar antes de ele descer.'],
  ['Está muito frio e o ar tem de aquecer antes de descer.', 'nariz', 'É o nariz que aquece o ar, logo à entrada.'],
  ['Há pó no ar e o corpo precisa de o limpar à entrada.', 'nariz', 'O nariz limpa o ar. Por isso é melhor inspirar pelo nariz.'],
  ['O ar desce por um tubo no pescoço.', 'traqueia', 'É a traqueia, que liga o nariz aos pulmões.'],
  ['O ar já saiu do nariz, mas ainda não chegou ao peito.', 'traqueia', 'Está na traqueia, o tubo do pescoço.'],
  ['O sangue recebe oxigénio.', 'pulmoes', 'É nos pulmões que o oxigénio passa para o sangue.'],
  ['O sangue larga o dióxido de carbono.', 'pulmoes', 'Nos pulmões há uma troca: entra oxigénio no sangue e sai dióxido de carbono.'],
  ['Enchem quando inspiras e esvaziam quando expiras.', 'pulmoes', 'São os dois pulmões, dentro do peito.'],
  ['Tem pelinhos que seguram o pó do ar.', 'nariz', 'São os pelinhos do nariz. Por isso o ar chega limpo aos pulmões.'],
  ['Cheiras uma flor. Por onde entra o ar?', 'nariz', 'O ar entra pelo nariz e desce pela traqueia.'],
  ['Quando expiras, é por aqui que o ar sai do corpo.', 'nariz', 'O ar sobe pela traqueia e sai pelo nariz.'],
  ['Liga o nariz aos pulmões.', 'traqueia', 'A traqueia é o tubo por onde o ar desce até aos pulmões.'],
  ['O ar passa aqui depois do nariz e antes dos pulmões.', 'traqueia', 'O caminho do ar é nariz, traqueia e pulmões.'],
  ['São dois e ficam dentro do peito.', 'pulmoes', 'São os pulmões, um de cada lado.'],
];
const TOCA_SG = [
  ['Este músculo empurra o sangue.', 'coracao', 'É o coração, que trabalha como uma bomba, de dia e de noite.'],
  ['Bate mais depressa quando corres.', 'coracao', 'É o coração: acelera para levar mais oxigénio aos músculos.'],
  ['Funciona como uma bomba.', 'coracao', 'É o coração, o músculo que faz o sangue andar.'],
  ['Levam o sangue do coração para o corpo.', 'arterias', 'São as artérias, desenhadas a vermelho.'],
  ['O sangue sai do coração a caminho dos pés.', 'arterias', 'Do coração para o corpo, o sangue vai pelas artérias.'],
  ['Trazem o sangue de volta ao coração.', 'veias', 'São as veias, desenhadas a azul.'],
  ['O sangue volta das mãos para o coração.', 'veias', 'O caminho de volta ao coração faz-se pelas veias.'],
  ['É um músculo que nunca para, nem quando dormes.', 'coracao', 'É o coração, que bate de dia e de noite.'],
  ['Encostas o ouvido ao peito de alguém e ouve-se bater.', 'coracao', 'É o coração. Cada batida empurra o sangue.'],
  ['O sangue vai do coração até às mãos.', 'arterias', 'Do coração para o corpo, o sangue vai pelas artérias.'],
  ['O sangue sai do coração e leva oxigénio aos músculos.', 'arterias', 'As artérias levam aos músculos o sangue com oxigénio.'],
  ['O sangue volta dos pés para o coração.', 'veias', 'O caminho de volta ao coração faz-se pelas veias.'],
  ['O sangue já deu oxigénio aos músculos e regressa ao coração.', 'veias', 'As veias trazem o sangue de volta ao coração.'],
];
const HABITOS = [['brincar ao ar livre', 0], ['andar de bicicleta', 0], ['dormir bem', 0], ['fazer uma caminhada', 0], ['nadar', 0], ['abrir a janela para arejar', 0], ['comer fruta', 0], ['saltar à corda', 0], ['subir as escadas a pé', 0], ['respirar fumo de tabaco', 1], ['passar o dia sempre sentado', 1], ['comer muito sal', 1], ['dormir muito pouco', 1], ['ficar horas seguidas no sofá', 1], ['brincar perto de fumo', 1], ['pôr muito sal nas batatas', 1]];
const FAZ = [['Nariz', 'limpa e aquece o ar'], ['Traqueia', 'leva o ar pelo pescoço'], ['Pulmões', 'trocam os gases com o sangue'], ['Coração', 'empurra o sangue'], ['Artérias', 'levam o sangue do coração'], ['Veias', 'trazem o sangue ao coração'], ['Rins', 'filtram o sangue'], ['Bexiga', 'guarda a urina']];
const CAMINHOS = [
  ['Quando inspiras, por onde passa o oxigénio? Ordena.', ['nariz', 'traqueia', 'pulmões', 'sangue', 'músculos'], 'O ar entra no nariz, desce pela traqueia e chega aos pulmões. O sangue leva o oxigénio aos músculos.'],
  ['Quando expiras, por onde sai o ar? Ordena.', ['pulmões', 'traqueia', 'nariz', 'ar lá fora'], 'É o caminho de volta: dos pulmões sobe pela traqueia e sai pelo nariz.'],
  ['Como se faz e sai a urina? Ordena.', ['o sangue chega aos rins', 'os rins filtram o sangue', 'fazem a urina', 'a bexiga guarda a urina', 'a urina sai do corpo'], 'Os rins limpam o sangue e fazem a urina. A bexiga guarda-a até ires à casa de banho.'],
  ['Começas a correr. O que acontece, por ordem?', ['começas a correr', 'os músculos gastam mais oxigénio', 'o coração bate mais depressa', 'chega mais oxigénio aos músculos'], 'Causa e efeito: correr gasta oxigénio, o coração acelera e leva mais sangue aos músculos.'],
];
const VF_AR = [
  ['O ar que expiras tem mais dióxido de carbono do que o que inspiras.', true, 'O sangue larga o dióxido de carbono nos pulmões e ele sai quando expiras.'],
  ['Quando inspiras, os pulmões esvaziam.', false, 'Inspirar é meter ar para dentro: os pulmões enchem.'],
  ['Quando expiras, o ar sai do corpo.', true, 'Expirar é deitar o ar fora. Os pulmões esvaziam.'],
  ['É melhor inspirar pelo nariz do que pela boca.', true, 'O nariz limpa, aquece e humedece o ar.'],
  ['As veias levam o sangue do coração para o corpo.', false, 'São as artérias que o levam. As veias trazem-no de volta.'],
  ['As artérias levam o sangue do coração para o corpo.', true, 'Artérias: saem do coração. Veias: voltam ao coração.'],
  ['O coração é um músculo.', true, 'É um músculo que funciona como uma bomba e empurra o sangue.'],
  ['O coração para de bater quando dormes.', false, 'O coração trabalha sempre, de dia e de noite.'],
  ['São os pulmões que fazem a urina.', false, 'A urina é feita nos rins, que filtram o sangue.'],
  ['Os rins filtram o sangue.', true, 'Tiram o que o corpo não quer e água a mais, e fazem a urina.'],
  ['A bexiga guarda a urina.', true, 'Guarda-a até ires à casa de banho.'],
  ['Quando corres, respiras mais vezes.', true, 'Os músculos precisam de mais oxigénio.'],
  ['Em repouso, o coração bate mais depressa do que a correr.', false, 'É ao contrário: a correr, os músculos pedem mais oxigénio e o coração acelera.'],
];

const respirar = [
  G(1, s => { const q = s.um(NOMES), d = pulso(s), i = s.int(0, 2), [a, v] = d[i], t = a === 'repouso' ? 'em repouso' : a;
    return { tipo: 'num', q: `Olha para o gráfico. Quantas vezes por minuto bate o coração d${q[0].toLowerCase()} ${q.slice(2)} ${t}?`, visual: bat(q, d), certa: v, unidade: 'batimentos', porque: `Procura a barra «${a}» e vê até onde sobe: ${v}.` }; }),
  G(1, s => grupos(s, s.um(['Faz bem ou faz mal ao coração e aos pulmões?', 'Separa: o que ajuda o corpo e o que o prejudica?', 'Cuida do coração: o que deves fazer e o que deves evitar?']), ['Faz bem', 'Faz mal'], HABITOS, 6, 'Mexer, descansar e respirar ar limpo ajudam o corpo. O fumo, estar sempre parado e muito sal fazem mal.')),
  G(2, s => toca(s, ar(), TOCA_AR, 'Toca no sítio certo.')),
  G(2, s => toca(s, foto('circulatorio'), TOCA_SG, 'Toca na parte certa.')),
  G(2, s => { const q = s.um(NOMES), d = pulso(s), [i, j] = s.varios([0, 1, 2], 2).sort((a, b) => b - a), t = k => k === 0 ? 'em repouso' : d[k][0];
    return { tipo: 'num', q: `Quantos batimentos a mais por minuto há ${t(i)} do que ${t(j)}?`, visual: bat(q, d), certa: d[i][1] - d[j][1], unidade: 'batimentos', porque: `Lê as duas barras e tira: ${d[i][1]} − ${d[j][1]} = ${d[i][1] - d[j][1]}.` }; }),
  G(2, s => { const q = s.um(NOMES), d = s.baralha(pulso(s)), pede = s.um([['está em repouso', 'repouso', 'mais baixa'], ['acabou de correr', 'a correr', 'mais alta'], ['vai a andar', 'a andar', 'do meio em altura']]), i = d.findIndex(x => x[0] === pede[1]);
    return letras(`${q} ${pede[0]}. Que barra mostra o seu coração nesse momento?`, bat(q, d.map((x, k) => [L3[k], x[1]])), i, `Quanto mais te mexes, mais o coração bate. Procura a barra ${pede[2]}: é a ${L3[i]}, com ${d[i][1]}.`, ['Na barra A', 'Na barra B', 'Na barra C']); }),
  G(2, s => { const [q, l, porque] = s.um(CAMINHOS), k = s.int(3, Math.min(4, l.length));
    return { tipo: 'ordena', q, itens: fatia(s, l, k), porque }; }),
  G(2, s => { const l = s.varios(FAZ, 4); return { tipo: 'pares', q: 'Liga cada parte do corpo ao que faz.', pares: l, porque: l.map(x => `**${x[0]}**: ${x[1]}`).join('; ') + '.' }; }),
  G(3, s => { const q = s.um(NOMES), i = s.int(0, 2), v = i ? 5 * s.int(14, 22) : s.int(35, 50), tipo = [['meio minuto', 'num minuto', v * 2, `Um minuto são duas metades: ${v} + ${v} = ${v * 2}.`, '1 minuto'], ['1 minuto', 'em 2 minutos', v * 2, `São dois minutos iguais: ${v} + ${v} = ${v * 2}.`, '2 minutos'], ['1 minuto', 'em 3 minutos', v * 3, `São três minutos iguais: 3 × ${v} = ${v * 3}.`, '3 minutos']][i];
    return { tipo: 'num', q: `O coração d${q[0].toLowerCase()} ${q.slice(2)} bate ${v} vezes em ${tipo[0]}. Ao mesmo ritmo, quantas vezes bate ${tipo[1]}?`, visual: tab(['Tempo', 'Batimentos'], [[tipo[0], String(v)], [tipo[4], '?']]), certa: tipo[2], unidade: 'batimentos', porque: tipo[3] }; }),
  G(3, s => vf(s, VF_AR, s.um(['Verdadeiro ou falso? ', 'Pensa bem. ', 'Está certo? ']))),
];

/* ——— relevo e rios ——— */
const terra = (mais = {}) => foto('formas-relevo', mais);
const rio = (mais = {}) => foto('rio', { so: ['nascente', 'afluente', 'leito', 'margem', 'foz'], ...mais });
const TOCA_TERRA = [
  ['Um agricultor quer um terreno plano e baixo para semear.', 'planicie', 'A planície é plana e baixa.'],
  ['Procuras um campo grande, sem subidas, num sítio baixo.', 'planicie', 'Plano e baixo: é a planície.'],
  ['Uma estrada segue sempre direita e plana, num terreno baixo.', 'planicie', 'O terreno plano e baixo é a planície.'],
  ['Subiste muito e encontraste um terreno quase plano.', 'planalto', 'Quase plano, mas alto: é o planalto.'],
  ['Há uma aldeia lá no alto, num terreno quase sem inclinação.', 'planalto', 'O planalto é quase plano e fica alto.'],
  ['Queres andar num terreno alto, mas sem subir nem descer.', 'planalto', 'É o planalto: alto e quase plano.'],
  ['Um alpinista quer subir o terreno mais alto e inclinado.', 'montanha', 'A montanha é alta e inclinada.'],
  ['No inverno, há neve no cimo deste terreno muito alto.', 'montanha', 'É a montanha, a forma mais alta e inclinada da figura.'],
  ['Queres dar um passeio curto a subir um alto arredondado.', 'colina', 'É o monte, ou colina: mais baixo e arredondado do que a montanha.'],
  ['Este alto é redondo e muito mais baixo do que a montanha.', 'colina', 'É o monte, também chamado colina.'],
  ['A água junta-se num terreno baixo, entre elevações.', 'vale', 'O vale é o terreno baixo entre montes ou montanhas.'],
  ['De um lado sobe a encosta, do outro também. Tu estás no fundo.', 'vale', 'No fundo, entre elevações, estás num vale.'],
];
const TOCA_RIO = [
  ['A água brota da terra e o rio começa.', 'nascente', 'O sítio onde o rio começa é a nascente.'],
  ['Queres beber água onde o rio nasce.', 'nascente', 'É a nascente, lá no alto.'],
  ['Andas sempre contra a corrente, até ao princípio do rio.', 'nascente', 'Contra a corrente chega-se à nascente.'],
  ['O rio desagua no mar.', 'foz', 'Desaguar é o mesmo que chegar à foz.'],
  ['Um barco desce o rio e chega ao mar.', 'foz', 'O sítio onde o rio acaba chama-se foz.'],
  ['A corrente leva uma folha até ao fim do rio.', 'foz', 'A água corre da nascente para a foz.'],
  ['Um rio mais pequeno vem juntar a sua água ao rio maior.', 'afluente', 'Um rio que entra noutro é um afluente.'],
  ['Procura o rio que acaba dentro de outro rio.', 'afluente', 'É o afluente, que junta a sua água à do outro.'],
  ['Sentas-te na terra, mesmo ao lado da água.', 'margem', 'A terra ao lado do rio é a margem.'],
  ['O pescador não entra na água: fica à beira do rio.', 'margem', 'À beira do rio está a margem.'],
  ['É o sítio por onde a água corre, entre as duas margens.', 'leito', 'O leito é o caminho da água, entre as margens.'],
  ['No verão o rio secou e vês o fundo por onde a água passava.', 'leito', 'O caminho por onde a água corre é o leito.'],
];
const AGUA = [['Ribeira', 'É um curso de água mais pequeno do que um rio.'], ['Lago', 'É água parada com terra a toda a volta.'], ['Lagoa', 'É um lago, mas mais pequeno do que o normal.'], ['Albufeira', 'É água presa numa barragem.'], ['Oceano', 'É água salgada, maior do que um mar.'], ['Rio', 'Corre da nascente até à foz e é maior do que uma ribeira.']];
const PISTA_AGUA = { Ribeira: ['Vês água a correr, mas é muito menos do que num rio.', 'Um curso de água estreito, mais pequeno do que um rio, passa na aldeia.'], Lago: ['Vês muita água parada, com terra a toda a volta.', 'Podes dar a volta a pé a esta água parada, sempre por terra.'], Lagoa: ['Na serra há um lago pequeno. Que outro nome lhe dás?', 'Junto à praia há água parada: um lago pequenino.'], Albufeira: ['Uma barragem fechou o rio e a água ficou presa atrás.', 'A água juntou-se atrás de uma parede grande que corta o rio.'], Oceano: ['É a maior extensão de água, maior do que um mar.', 'Um navio navega dias seguidos numa água maior do que um mar.'], Rio: ['Esta água nasce na serra, é maior do que uma ribeira e acaba na foz.', 'O Mondego e o Guadiana são exemplos disto.'] };
const RELEVO_AGUA = [['planalto', 0], ['serra', 0], ['vale', 0], ['monte', 0], ['montanha', 0], ['planície', 0], ['colina', 0], ['lagoa', 1], ['albufeira', 1], ['ribeira', 1], ['rio', 1], ['lago', 1], ['oceano', 1], ['mar', 1]];
const MONTES = ['Monte Alto', 'Serra Verde', 'Monte Redondo', 'Serra Azul', 'Monte da Águia', 'Serra do Lobo', 'Monte Claro', 'Serra Fria'];
/** Um corte do terreno com planície, monte, montanha e planalto em posições sorteadas. */
function corte(s, quais) {
  const F = { planicie: a => [[0, 60], [7, 60], [14, 60]], colina: () => [[0, 150], [7, 450], [14, 150]], montanha: () => [[0, 400], [7, 1600], [14, 400]], planalto: () => [[0, 850], [2, 900], [7, 900], [12, 900], [14, 850]] };
  const ordem = s.baralha(quais), pontos = [], marcas = {};
  ordem.forEach((k, i) => { const x = i * 20; F[k]().forEach(([d, h]) => pontos.push([x + d, h])); marcas[k] = [x + 7]; });
  return { ordem, pontos, marcas };
}
const NOMEF = { planicie: ['uma planície', 'é plana e baixa'], colina: ['um monte', 'é um alto pequeno e arredondado'], montanha: ['uma montanha', 'é o alto mais alto e inclinado'], planalto: ['um planalto', 'é quase plano, mas alto'] };
const VF_RIO = [
  ['A nascente é o sítio onde o rio acaba.', false, 'A nascente é onde o rio começa. O rio acaba na foz.'],
  ['Um afluente é um rio que entra noutro rio.', true, 'Junta a sua água à do rio maior.'],
  ['A água de um rio corre da foz para a nascente.', false, 'Corre da nascente, mais alta, para a foz, mais baixa.'],
  ['As margens são a terra que fica ao lado do rio.', true, 'Há duas margens, e entre elas fica o leito.'],
  ['O Douro desagua no Porto.', true, 'O Douro chega ao mar no Porto e o Tejo em Lisboa.'],
  ['O Tejo desagua no Porto.', false, 'O Tejo desagua em Lisboa. No Porto desagua o Douro.'],
  ['A Serra da Estrela é o ponto mais alto de todo o país.', false, 'É o mais alto do continente. O Pico, nos Açores, é mais alto.'],
  ['O Pico fica nos Açores.', true, 'E é o ponto mais alto de Portugal.'],
  ['O planalto é um terreno baixo e plano.', false, 'Plano e baixo é a planície. O planalto fica alto.'],
  ['Uma serra são várias montanhas seguidas.', true, 'É o caso da Serra da Estrela, em Portugal.'],
  ['Um vale é um terreno baixo entre elevações.', true, 'Muitas vezes há um rio a passar no fundo.'],
  ['Uma albufeira é água presa numa barragem.', true, 'A barragem fecha o rio e a água junta-se atrás.'],
  ['Uma ribeira é maior do que um rio.', false, 'A ribeira é mais pequena do que o rio.'],
  ['Um oceano é maior do que um mar.', true, 'O oceano é a maior extensão de água.'],
  ['O Mondego é uma serra.', false, 'O Mondego é um rio que passa em Portugal.'],
  ['Desaguar é o mesmo que chegar à foz.', true, 'Um rio desagua quando chega ao mar, a um lago ou a outro rio.'],
];

const relevo = [
  G(1, s => toca(s, terra(), TOCA_TERRA, 'Toca nessa forma de relevo.')),
  G(1, s => toca(s, rio(), TOCA_RIO, 'Toca no sítio certo.')),
  G(1, s => grupos(s, s.um(['É uma forma do relevo ou um lugar com água?', 'Arruma cada palavra: relevo ou água?', 'Separa as formas da terra dos lugares com água.']), ['Relevo', 'Água'], RELEVO_AGUA, 6, 'O relevo é a forma da terra. A ribeira, o lago, a albufeira e o oceano são nomes para água.')),
  G(2, s => { const [n, d] = s.um(AGUA); return { ...s.mc(n, s.baralha(AGUA.map(x => x[0]).filter(x => x !== n && !(n === 'Lagoa' && x === 'Lago') && !(n === 'Lago' && x === 'Lagoa')))), q: `${s.um(PISTA_AGUA[n])} Que nome tem?`, porque: `**${n}**: ${d[0].toLowerCase() + d.slice(1)}` }; }),
  G(2, s => { const c = corte(s, ['planicie', 'colina', 'montanha', 'planalto']), l = s.varios(c.ordem, 3), i = s.int(0, 2), k = l[i];
    return letras(`O desenho mostra um corte do terreno. Que letra assinala ${NOMEF[k][0]}?`, { v: 'perfil', pontos: c.pontos, marcas: c.marcas, letras: l }, i, `A letra ${L3[i]} assinala ${NOMEF[k][0]}: ${NOMEF[k][1]}.`); }),
  G(2, s => { const nomes = s.varios(MONTES, 3), h = s.varios([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], 3).map(x => x * 100 + s.int(0, 9) * 10), ord = [...h].sort((a, b) => a - b), a = ord[2], b = ord[s.int(0, 1)], na = nomes[h.indexOf(a)], nb = nomes[h.indexOf(b)];
    return { tipo: 'num', q: `Quantos metros tem ${na.startsWith('Serra') ? 'a' : 'o'} ${na} a mais do que ${nb.startsWith('Serra') ? 'a' : 'o'} ${nb}?`, visual: tab(['Lugar', 'Altura'], nomes.map((n, i) => [n, h[i] + ' m'])), certa: a - b, unidade: 'm', porque: `Lê as duas alturas na tabela e subtrai: ${a} − ${b} = ${a - b}.` }; }),
  G(3, s => { const l = ['a água sai da nascente', 'desce a serra como ribeiro', 'recebe a água de um afluente', 'atravessa a planície já como rio largo', 'chega à foz', 'entra no mar'], quem = s.um(['uma gota de água', 'um barco de papel', 'uma folha']);
    return { tipo: 'ordena', q: `Imagina a viagem de ${quem}. Põe por ordem o que vai acontecendo pelo caminho.`, visual: rio({ nomes: false }), itens: fatia(s, l, 4), porque: 'A água corre do alto para o baixo: nasce, desce, recebe afluentes, atravessa a planície e desagua.' }; }),
  G(3, s => { const a = s.int(12, 60), b = s.int(10, 70), [r, q] = s.um([['O rio das Pedras', 'barco'], ['O rio Claro', 'passeio'], ['O rio dos Moinhos', 'caminho'], ['O rio da Ponte', 'barco']]), total = s.sim();
    return total ? { tipo: 'num', q: `${r}: da nascente à ponte são ${a} km e da ponte à foz são ${b} km. Quantos quilómetros vão da nascente à foz?`, visual: tab(['Parte do rio', 'Distância'], [['nascente → ponte', a + ' km'], ['ponte → foz', b + ' km']]), certa: a + b, unidade: 'km', porque: `O rio vai da nascente à foz. Junta as duas partes: ${a} + ${b} = ${a + b} km.` }
      : { tipo: 'num', q: `${r} mede ${a + b} km, da nascente à foz. Um ${q} saiu da nascente e fez ${a} km. Quantos faltam até à foz?`, visual: tab(['Parte', 'Distância'], [['todo o rio', `${a + b} km`], ['já feito', a + ' km'], ['até à foz', '?']]), certa: b, unidade: 'km', porque: `A foz é o fim do rio. Tira o que já foi feito: ${a + b} − ${a} = ${b} km.` }; }),
  G(3, s => vf(s, VF_RIO, s.um(['Verdadeiro ou falso? ', 'Pensa bem. ', 'Está certo? ']))),
];

/* ——— seres vivos ——— */
const planta = (mais = {}) => foto('planta', mais);
const elos = e => ({ v: 'cadeia', elos: e });
const PELE = { penas: ['penas', ['um pardal', 'uma águia', 'um pinguim', 'uma coruja', 'um pombo', 'um papagaio', 'uma cegonha', 'uma andorinha']], pelo: ['pelo', ['um cão', 'um gato', 'um coelho', 'um cavalo', 'um esquilo', 'um lobo', 'uma raposa', 'um urso']], escamas: ['escamas', ['uma sardinha', 'uma carpa', 'um lagarto', 'uma cobra', 'um crocodilo', 'um salmão']], 'pele-nua': ['a pele nua', ['um sapo', 'uma salamandra', 'uma rela', 'uma minhoca', 'uma lesma']] };
const TOCA_PLANTA = [
  ['Segura a planta na terra.', 'raiz', 'A raiz segura a planta e bebe a água do solo.'], ['Bebe a água que está no solo.', 'raiz', 'É a raiz, dentro da terra.'], ['Regaste o vaso. Por onde entra a água na planta?', 'raiz', 'A raiz está na terra e é por ela que a água entra.'],
  ['Leva a água até às folhas.', 'caule', 'O caule leva a água da raiz às folhas.'], ['Cresce para cima e segura as folhas.', 'caule', 'É o caule, que fica em pé e as segura.'],
  ['Usa a luz para fazer o alimento da planta.', 'folha', 'As folhas usam a luz e fazem o alimento.'], ['Num armário escuro, esta parte não consegue fazer alimento.', 'folha', 'Sem luz, as folhas não fazem o alimento.'],
  ['Dá origem ao fruto.', 'flor', 'A flor dá origem ao fruto.'], ['Aparece antes do tomate.', 'flor', 'Primeiro vem a flor e é dela que nasce o fruto.'],
  ['Guarda as sementes.', 'fruto', 'É o fruto que guarda as sementes da planta.'], ['Abres e encontras sementes lá dentro.', 'fruto', 'É o fruto, como o tomate.'],
  ['É verde, fina e apanha a luz do Sol.', 'folha', 'É a folha, que usa a luz para fazer o alimento.'], ['Fica entre a raiz e as folhas.', 'caule', 'É o caule: leva a água da raiz às folhas.'], ['As abelhas vêm cá buscar o néctar.', 'flor', 'As abelhas procuram as flores. É da flor que nasce o fruto.'], ['Fica debaixo da terra.', 'raiz', 'É a raiz, que segura a planta e bebe a água do solo.'],
];
const CADEIAS = [['erva', 'coelho', 'raposa'], ['erva', 'gafanhoto', 'sapo', 'cobra'], ['trigo', 'rato', 'cobra', 'águia'], ['alface', 'caracol', 'ouriço'], ['folha', 'lagarta', 'pássaro'], ['alga', 'peixe pequeno', 'peixe grande'], ['milho', 'galinha', 'raposa'], ['erva', 'zebra', 'leão'], ['erva', 'veado', 'lobo'], ['couve', 'lagarta', 'melro', 'gavião'], ['trigo', 'rato', 'coruja'], ['erva', 'gazela', 'leopardo'], ['alga', 'camarão', 'peixe', 'gaivota']];
const PLURAL = { coelho: 'os coelhos', raposa: 'as raposas', gafanhoto: 'os gafanhotos', sapo: 'os sapos', cobra: 'as cobras', rato: 'os ratos', 'águia': 'as águias', caracol: 'os caracóis', 'ouriço': 'os ouriços', lagarta: 'as lagartas', 'pássaro': 'os pássaros', 'peixe pequeno': 'os peixes pequenos', 'peixe grande': 'os peixes grandes', galinha: 'as galinhas', zebra: 'as zebras', 'leão': 'os leões', veado: 'os veados', lobo: 'os lobos', melro: 'os melros', 'gavião': 'os gaviões', coruja: 'as corujas', gazela: 'as gazelas', leopardo: 'os leopardos', 'camarão': 'os camarões', peixe: 'os peixes', gaivota: 'as gaivotas' };
const PROD = [['trigo', 0], ['alga', 0], ['alface', 0], ['erva', 0], ['milho', 0], ['carvalho', 0], ['couve', 0], ['pinheiro', 0], ['feijoeiro', 0], ['rato', 1], ['coruja', 1], ['caracol', 1], ['raposa', 1], ['coelho', 1], ['sapo', 1], ['leão', 1], ['lagarta', 1], ['zebra', 1]];
const PARTES = [['raiz', 'segura a planta e bebe água'], ['caule', 'leva a água às folhas'], ['folhas', 'usam a luz e fazem o alimento'], ['flor', 'dá origem ao fruto'], ['fruto', 'guarda as sementes']];
const cadeiaTxt = c => c.join(' → ');

const vivos = [
  G(1, s => { const k = s.um(Object.keys(PELE)), [r, l] = PELE[k], a = s.um(l); return { tipo: 'toca', q: s.um([`Toca no animal que tem o mesmo revestimento que ${a}.`, `Pensa ${a.startsWith('uma ') ? 'numa ' + a.slice(4) : 'num ' + a.slice(3)}. Toca no animal com o corpo coberto da mesma maneira.`]), visual: foto('revestimentos'), certa: k, porque: `${maius(a)} tem o corpo coberto de ${r.replace(/^a /, '')}. Procura na figura o animal igual nisso.`.replace('coberto de pele nua', 'sem pelo, penas nem escamas: tem a pele nua') }; }),
  G(1, s => toca(s, planta(), TOCA_PLANTA, 'Toca nessa parte da planta.')),
  G(1, s => grupos(s, s.um(['Produtor ou consumidor?', 'Quem faz o seu alimento e quem come outros?', 'Arruma os seres vivos: produtores e consumidores.']), ['Produtor', 'Consumidor'], PROD, 6, 'O produtor faz o seu próprio alimento, como as plantas e as algas. O consumidor come outros seres vivos.')),
  G(2, s => { const c = s.um(CADEIAS); return { tipo: 'ordena', q: s.um(['Monta a cadeia alimentar. Começa no produtor.', 'Quem come quem? Ordena, do produtor ao último consumidor.']), itens: c, porque: `Começa na planta ou alga. Cada um é comido pelo seguinte: ${cadeiaTxt(c)}.` }; }),
  G(2, s => { const c = s.um(CADEIAS), i = s.int(0, c.length - 2), quemCome = s.sim(), certa = c[quemCome ? i + 1 : i], outros = [...new Set(s.baralha([...c, ...s.um(CADEIAS)]))].filter(x => x !== certa && x !== c[quemCome ? i : i + 1]);
    return { ...s.mc(certa, outros), q: quemCome ? `Nesta cadeia, quem come «${c[i]}»?` : `Nesta cadeia, de que se alimenta «${c[i + 1]}»?`, visual: elos(c), porque: `A seta vai de «${c[i]}» para «${c[i + 1]}» e lê-se «é comido por». Quem come está na ponta da seta.` }; }),
  G(2, s => { const l = s.varios(PARTES, 4); return { tipo: 'pares', q: 'Liga cada parte da planta ao que faz.', visual: planta({ nomes: false }), pares: l, porque: l.map(x => `**${x[0]}**: ${x[1]}`).join('; ') + '.' }; }),
  G(3, s => { const c = s.um(CADEIAS), certa = s.sim(), m = [...c]; if (!certa) { const [i, j] = s.varios(c.map((_, k) => k), 2); [m[i], m[j]] = [m[j], m[i]]; }
    return { tipo: 'vf', q: s.um(['Esta cadeia alimentar está certa.', 'A cadeia está montada pela ordem certa.']), visual: elos(m), certa, porque: `Começa no produtor e cada um é comido pelo seguinte. ${certa ? 'Aqui está certo' : 'O certo é'}: ${cadeiaTxt(c)}.` }; }),
  G(3, s => { const c = s.um(CADEIAS), i = s.int(1, c.length - 1), acima = i < c.length - 1 && (i === 1 || s.sim()), j = acima ? i + 1 : i - 1, a = c[i], b = c[j];
    return { ...s.mc(acima ? 'Ficam com menos alimento' : 'Podem aumentar', ['Ficam com menos alimento', 'Podem aumentar', 'Passam a fazer o seu alimento'], 3), q: `${maius(PLURAL[a])} desaparecem. O que pode acontecer ${PLURAL[b].startsWith('as') ? 'às' : 'aos'} ${PLURAL[b].slice(3)}?`, visual: elos(c),
      porque: acima ? `${maius(PLURAL[b])} comiam ${PLURAL[a]}. Sem eles, têm menos comida.`.replace('eles', PLURAL[a].startsWith('as') ? 'elas' : 'eles') : `${maius(PLURAL[a])} comiam ${PLURAL[b]}. Há menos quem ${PLURAL[b].startsWith('as') ? 'as' : 'os'} coma, por isso podem aumentar.` }; }),
  G(3, s => { const falta = s.varios([0, 1, 2], 2), bom = s.int(0, 2), nomes = ['água', 'luz', 'calor suave'], l = L3.map((x, i) => [x, ...nomes.map((_, k) => k === (i === bom ? -1 : falta[i < bom ? i : i - 1]) ? 'não' : 'sim')]);
    return letras(s.um(['Qual vaso tem tudo para a planta crescer?', `${s.um(NOMES)} tem três vasos com plantas. Qual deles se vai dar melhor?`]), tab(['Vaso', ...nomes], l), bom, `A planta precisa de água, luz e calor suave. Só o vaso ${L3[bom]} tem «sim» em tudo.`, ['O vaso A', 'O vaso B', 'O vaso C']); }),
];

/* ——— luz e materiais ——— */
const coisas = (mais = {}) => foto('materiais', mais);
const agua = (mais = {}) => foto('agua-estados', { so: ['fusao', 'solidificacao', 'evaporacao', 'condensacao'], ...mais });
const IGUAL = { madeira: ['uma porta de pinho', 'um lápis', 'um tronco cortado', 'uma mesa de carvalho'], vidro: ['um frasco de compota', 'uma janela', 'um berlinde', 'uma lente de lupa'], metal: ['um prego', 'uma chave', 'uma moeda', 'um clipe'], plastico: ['uma garrafa de água leve que não parte', 'um saco do supermercado', 'uma peça de brinquedo leve e colorida'], la: ['um gorro tricotado com pelo de ovelha', 'um cachecol feito com pelo de ovelha'], papel: ['uma folha de caderno', 'um jornal', 'um envelope'] };
const NMAT = { madeira: 'madeira', vidro: 'vidro', metal: 'metal', plastico: 'plástico', la: 'lã', papel: 'papel' };
const COISA = { 'colher-pau': 'madeira', 'garrafa-vidro': 'vidro', lata: 'metal', tacho: 'metal', 'garrafa-plastico': 'plástico', 'saco-plastico': 'plástico', camisola: 'lã', jornal: 'papel' };
const FONTES = [['o Sol', 0], ['um pirilampo', 0], ['um relâmpago', 0], ['uma estrela', 0], ['uma vela', 1], ['uma lâmpada', 1], ['uma lanterna', 1], ['um candeeiro de rua', 1], ['os faróis de um carro', 1], ['o ecrã de um telemóvel', 1], ['um candeeiro a petróleo', 1]];
const PASSA = [['vidro limpo', 0], ['água limpa num copo', 0], ['plástico transparente', 0], ['óculos sem cor', 0], ['papel vegetal', 1], ['vidro fosco', 1], ['uma porta de madeira', 2], ['uma chapa de metal', 2], ['uma parede de tijolo', 2], ['um livro fechado', 2], ['uma caixa de cartão', 2]];
const MUDA = [
  ['Um gelado esquecido ao sol fica líquido.', 'fusao'], ['O gelo do copo de sumo desaparece e o sumo fica aguado.', 'fusao'], ['A neve da serra derrete na primavera.', 'fusao'], ['A manteiga fria passa a líquida na frigideira quente.', 'fusao'],
  ['Pões um copo de água no congelador e no dia seguinte há gelo.', 'solidificacao'], ['Numa noite muito fria, a poça de água gela.', 'solidificacao'], ['Fazes gelados de sumo no congelador.', 'solidificacao'],
  ['A roupa molhada seca no estendal.', 'evaporacao'], ['A água a ferver na panela vai-se gastando.', 'evaporacao'], ['A poça desaparece num dia de sol.', 'evaporacao'],
  ['O espelho da casa de banho fica embaciado depois do banho.', 'condensacao'], ['Uma garrafa fria fica com gotas por fora.', 'condensacao'], ['A tampa da panela enche-se de gotas.', 'condensacao'],
];
const NMUDA = { fusao: ['fusão', 'o sólido passa a líquido'], solidificacao: ['solidificação', 'o líquido passa a sólido'], evaporacao: ['evaporação', 'o líquido passa a gasoso'], condensacao: ['condensação', 'o gasoso passa a líquido'] };
const ESCOLHE = [['uma janela', 'vidro', 'deixa ver para fora'], ['um aquário', 'vidro', 'é transparente e deixa ver os peixes'], ['um tacho', 'metal', 'aguenta o lume e passa o calor'], ['um prego', 'metal', 'é duro e não se parte ao bater'], ['uma camisola quente', 'la', 'aquece o corpo e dobra-se'], ['um cachecol', 'la', 'aquece o pescoço'], ['uma capa de chuva', 'plastico', 'é impermeável e flexível'], ['um balde leve', 'plastico', 'não deixa passar água e pesa pouco'], ['um caderno', 'papel', 'dá para escrever e virar as folhas'], ['uma colher que não aqueça na sopa', 'madeira', 'é dura e aquece pouco'], ['um banco do jardim', 'madeira', 'é duro e resistente']];
/** Materiais que também serviriam, por isso não entram como errados. */
const NAO = { 'uma janela': ['plastico'], 'um aquário': ['plastico'], 'um balde leve': ['metal'], 'um banco do jardim': ['metal', 'plastico'] };
const SOMBRA = (s, quem) => { const h = s.varios([2, 3, 4, 5, 6, 7, 8], 3).map(x => x * 10); return { h, v: barras(quem, 'centímetros', L3.map((l, i) => [l, h[i]])) }; };

const luz = [
  G(1, s => { const k = s.um(Object.keys(IGUAL)), a = s.um(IGUAL[k]); return { tipo: 'toca', q: `Toca no objeto que é do mesmo material que ${a}.`, visual: coisas(), certa: k, porque: `O material é ${NMAT[k]}. Pensa primeiro de que é feito ${a} e depois procura na figura.` }; }),
  G(1, s => { const m = s.um(['madeira', 'vidro', 'metal', 'plástico', 'lã', 'papel']), ids = Object.keys(COISA), c = s.um(ids.filter(i => COISA[i] === m)), o = s.varios(ids.filter(i => COISA[i] !== m), 2);
    return { ...s.mc('img:' + c, o.map(i => 'img:' + i), 3), q: s.um([`Toca no objeto feito de ${m}.`, `Qual destes objetos é de ${m}?`, `Precisas de um objeto de ${m}. Qual escolhes?`]), porque: `Olha para o material e não para a forma. Só um dos três é de ${m}.` }; }),
  G(1, s => grupos(s, s.um(['Fonte de luz natural ou artificial?', 'Quem fez esta luz: a natureza ou as pessoas?', 'Arruma as fontes de luz.']), ['Natural', 'Artificial'], FONTES, 6, 'Natural é da natureza, como o Sol ou o pirilampo. Artificial é feita por pessoas, como a vela ou a lâmpada.', foto('fontes-luz', { nomes: false }))),
  G(2, s => { const [f, k] = s.um(MUDA), [n, d] = NMUDA[k]; return { tipo: 'toca', q: `${f} Toca na seta dessa mudança.`, visual: agua(), certa: k, porque: `É a **${n}**: ${d}. Vê onde a seta começa e onde acaba.` }; }),
  G(2, s => grupos(s, s.um(['A luz passa? Arruma cada coisa.', 'Transparente, translúcido ou opaco?', 'Imagina uma lanterna atrás de cada coisa. Como é o material?']), ['Transparente', 'Translúcido', 'Opaco'], PASSA, 6, 'Transparente: vês bem. Translúcido: passa luz, mas vês mal. Opaco: a luz não passa.', foto('luz-passa', { nomes: false }))),
  G(2, s => { const { h, v } = SOMBRA(s, 'Sombra da bola em três sítios'), perto = s.sim(), x = perto ? Math.max(...h) : Math.min(...h), i = h.indexOf(x);
    return letras(`O gráfico mostra o tamanho da sombra de uma bola em três sítios. Em que sítio a bola estava mais **perto da ${perto ? 'lanterna' : 'parede'}**?`, v, i, `Perto da lanterna a sombra é maior; perto da parede é menor. A sombra ${perto ? 'maior' : 'menor'} é a ${L3[i]}, com ${x} cm.`, ['No sítio A', 'No sítio B', 'No sítio C']); }),
  G(3, s => { const { h, v } = SOMBRA(s, 'Altura de três sombras'), [i, j] = s.varios([0, 1, 2], 2).sort((a, b) => h[b] - h[a]);
    return { tipo: 'num', q: `Quantos centímetros tem a sombra ${L3[i]} a mais do que a sombra ${L3[j]}?`, visual: v, certa: h[i] - h[j], unidade: 'cm', porque: `Lê as duas barras e subtrai: ${h[i]} − ${h[j]} = ${h[i] - h[j]} cm.` }; }),
  G(3, s => { const [o, m, p] = s.um(ESCOLHE), outros = s.varios(Object.keys(NMAT).filter(x => x !== m && !(NAO[o] || []).includes(x)), 2), l = s.baralha([m, ...outros]), i = l.indexOf(m);
    return letras(`${s.um(NOMES)} quer fazer ${o}. Que material é melhor?`, coisas({ letras: l }), i, `É a letra ${L3[i]}: ${NMAT[m]}, que ${p}.`, ['O da letra A', 'O da letra B', 'O da letra C']); }),
];

/* ——— orientação ——— */
const rosa = (n, mais = {}) => ({ v: 'rosa', n, ...mais });
const SITIOS = ['biblioteca', 'piscina', 'parque', 'mercado', 'igreja', 'castelo', 'hospital', 'museu', 'farmacia', 'cinema', 'correios', 'estacao', 'casa', 'escola'];
const DE = { biblioteca: 'da biblioteca', piscina: 'da piscina', parque: 'do parque', mercado: 'do mercado', igreja: 'da igreja', castelo: 'do castelo', hospital: 'do hospital', museu: 'do museu', farmacia: 'da farmácia', cinema: 'do cinema', correios: 'dos correios', estacao: 'da estação', casa: 'da casa', escola: 'da escola' };
const VIZ = { norte: [-1, 0], sul: [1, 0], este: [0, 1], oeste: [0, -1] }, CONTRA = { norte: 'sul', sul: 'norte', este: 'oeste', oeste: 'este' };
const NA = { norte: 'em cima', sul: 'em baixo', este: 'à direita', oeste: 'à esquerda' };
/** Uma vila com o sítio central e os quatro vizinhos sorteados. */
function vilaS(s) { const [c, ...v] = s.varios(SITIOS, 5), pos = { [c]: [1, 1] }, viz = {}; Object.keys(VIZ).forEach((d, i) => { pos[v[i]] = [1 + VIZ[d][0], 1 + VIZ[d][1]]; viz[d] = v[i]; }); return { c, viz, pos }; }
const vila = (sitios, mais = {}) => ({ v: 'vila', rosa: true, sitios, ...mais });
const PONTOS = ['norte', 'nordeste', 'este', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'];
const TOCA_ROSA = [
  ['Onde nasce o Sol?', 'este', 'O Sol nasce sempre do lado este, de manhã.'], ['Onde se põe o Sol?', 'oeste', 'O Sol põe-se sempre do lado oeste, ao fim do dia.'], ['Para onde aponta a agulha da bússola?', 'norte', 'A agulha da bússola aponta para o norte.'],
  ...PONTOS.map((p, i) => [`Qual é o ponto do lado contrário ao ${p}?`, PONTOS[(i + 4) % 8], `O contrário de ${p} é ${PONTOS[(i + 4) % 8]}: fica mesmo em frente, do outro lado da rosa.`]),
  ['Que ponto fica entre o norte e o oeste?', 'noroeste', 'Noroeste junta os nomes dos dois vizinhos: norte e oeste.'], ['Que ponto fica entre o sul e o este?', 'sudeste', 'Sudeste junta os nomes dos dois vizinhos: sul e este.'], ['Que ponto fica entre o sul e o oeste?', 'sudoeste', 'Sudoeste junta os nomes dos dois vizinhos: sul e oeste.'], ['Que ponto fica entre o norte e o este?', 'nordeste', 'Nordeste junta os nomes dos dois vizinhos: norte e este.'],
];
const COISAS_MAPA = ['árvore', 'lago', 'poço', 'ponte', 'tesouro', 'casa', 'banco', 'fonte', 'castelo', 'barco', 'escola', 'parque'];
const COLS = ['A', 'B', 'C', 'D'];
const grelha = itens => tab(['', ...COLS], [0, 1, 2, 3].map(f => [String(f + 1), ...COLS.map((_, c) => itens.find(x => x[1] === c && x[2] === f)?.[0] || '')]));
const casaLivre = s => { const l = s.varios(Array.from({ length: 16 }, (_, i) => i), 4), n = s.varios(COISAS_MAPA, 4); return l.map((p, i) => [n[i], p % 4, Math.floor(p / 4)]); };

const orientacao = [
  G(1, s => { const [q, certa, porque] = s.um(TOCA_ROSA), n = certa.length > 5 ? 8 : s.um([4, 8]); return { tipo: 'toca', q: `${q} Toca na rosa dos ventos.`, visual: rosa(n, certa === 'norte' ? { semN: true } : {}), certa, porque }; }),
  G(1, s => { const m = casaLivre(s), [o, c, f] = m[0]; return { ...s.mc(maius(o), m.slice(1).map(x => maius(x[0]))), q: `O que está na casa ${COLS[c]}${f + 1}?`, visual: grelha(m), porque: `Procura a coluna ${COLS[c]} e depois a fila ${f + 1}. Onde se cruzam está: ${o}.` }; }),
  G(2, s => { const m = casaLivre(s), [o, c, f] = m[0], certa = COLS[c] + (f + 1); return { tipo: 'escreve', q: `Em que casa está «${o}»? Escreve a letra e o número.`, visual: grelha(m), certas: [certa, 'casa ' + certa], porque: `Sobe até à letra da coluna, ${COLS[c]}. Depois vai até ao número da fila, ${f + 1}. Primeiro a letra: ${certa}.` }; }),
  G(2, s => { const { c, viz, pos } = vilaS(s), d = s.um(Object.keys(VIZ)); return { tipo: 'toca', q: `Toca no edifício que fica a ${d} ${DE[c]}.`, visual: vila(pos, { nomes: [c] }), certa: viz[d], porque: `Na planta, o ${d} fica ${NA[d]}. Procura o edifício logo ${NA[d]} ${DE[c]}.` }; }),
  G(2, s => { const manha = s.sim(), q = s.um(NOMES), pede = s.um(['sombra', 'sol', 'comprimento']);
    if (pede === 'comprimento') { const h = s.baralha([s.int(7, 8) * 20, s.int(2, 3) * 20, s.int(4, 6) * 20]), i = h.indexOf(Math.min(...h));
      return letras(`${q} mediu a sombra da mesma vara três vezes. Que barra é a do meio-dia?`, barras('Sombra da vara', 'centímetros', L3.map((l, k) => [l, h[k]])), i, `Ao meio-dia a sombra é a mais curta: é a barra ${L3[i]}, com ${h[i]} cm.`, ['A barra A', 'A barra B', 'A barra C']); }
    const sol = manha ? 'este' : 'oeste', certa = pede === 'sol' ? sol : CONTRA[sol], quando = manha ? s.um(['De manhã cedo', 'Ao nascer do Sol', 'Antes das aulas']) : s.um(['Ao fim da tarde', 'Ao pôr do Sol', 'Antes do jantar']);
    return { ...s.mc(maius(certa), ['Norte', 'Sul', 'Este', 'Oeste']), q: pede === 'sol' ? `${quando}, ${q.toLowerCase().slice(0, 1) + q.slice(1)} vê o Sol baixo. De que lado está o Sol?` : `${quando}, ${q.toLowerCase().slice(0, 1) + q.slice(1)} está no recreio. Para que lado aponta a sua sombra?`, visual: rosa(4, { nomes: false }),
      porque: `${manha ? 'De manhã, o Sol está do lado onde nasce, a este' : 'Ao fim do dia, o Sol está do lado onde se põe, a oeste'}${pede === 'sol' ? '.' : ` e a sombra fica do lado contrário: ${certa}.`}` }; }),
  G(3, s => { const { c, viz, pos } = vilaS(s), [a, b] = s.um([['norte', 'este'], ['norte', 'oeste'], ['sul', 'este'], ['sul', 'oeste'], ['este', 'norte'], ['oeste', 'norte'], ['este', 'sul'], ['oeste', 'sul']]), canto = [1 + VIZ[a][0] + VIZ[b][0], 1 + VIZ[a][1] + VIZ[b][1]], meta = s.um(SITIOS.filter(x => !(x in pos))); pos[meta] = canto;
    return { tipo: 'lacunas', q: `Segue o caminho desenhado, a partir ${DE[c]}. Completa o itinerário.`, visual: vila(pos, { de: c, caminho: [[1, 1], pos[viz[a]], canto] }), frase: 'Primeiro vai para ___ e depois vira para ___.', certas: [a, b], banco: ['norte', 'sul', 'este', 'oeste'], porque: `O norte é para cima e o este para a direita. O caminho vai para ${a} e depois para ${b}.` }; }),
  G(3, s => { const c = s.int(0, 3), f = s.int(0, 3), dc = s.um([1, 2, 3].flatMap(d => [c + d, c - d]).filter(x => x >= 0 && x < 4)) - c, df = s.um([1, 2, 3].flatMap(d => [f + d, f - d]).filter(x => x >= 0 && x < 4)) - f, quem = s.um(NOMES), q = quem.slice(2), certa = COLS[c + dc] + (f + df + 1), casas = n => Math.abs(n) === 1 ? '1 casa' : `${Math.abs(n)} casas`;
    return { tipo: 'escreve', q: `${quem} está em ${COLS[c]}${f + 1}. Anda ${casas(dc)} para a ${dc > 0 ? 'direita' : 'esquerda'} e ${casas(df)} para ${df > 0 ? 'baixo' : 'cima'}. Em que casa fica?`, visual: grelha([[q, c, f]]), certas: [certa, 'casa ' + certa], porque: `Para os lados muda a letra: ${COLS[c]} → ${COLS[c + dc]}. Para cima ou baixo muda o número: ${f + 1} → ${f + df + 1}.` }; }),
  G(3, s => { const frente = s.um(['norte', 'sul', 'este', 'oeste']), lado = s.um(['direita', 'esquerda', 'costas']), I = PONTOS.indexOf(frente), certa = PONTOS[(I + { direita: 2, esquerda: 6, costas: 4 }[lado]) % 8];
    return { ...s.mc(maius(certa), ['Norte', 'Sul', 'Este', 'Oeste']), q: `${s.um(NOMES)} olha para ${frente === 'este' || frente === 'oeste' ? 'o ' + frente : 'o ' + frente}. ${lado === 'costas' ? 'O que fica atrás das suas costas?' : `O que fica à sua ${lado}?`}`, visual: rosa(4, { nomes: false }), porque: `Imagina a rosa dos ventos e roda até teres o ${frente} à frente. ${lado === 'costas' ? 'Atrás' : 'À ' + lado} fica o ${certa}.` }; }),
];

/* ——— passado ——— */
const ROM = [['I', 1], ['II', 2], ['III', 3], ['IV', 4], ['V', 5], ['VI', 6], ['VII', 7], ['VIII', 8], ['IX', 9], ['X', 10], ['XI', 11], ['XII', 12], ['XIII', 13], ['XIV', 14], ['XV', 15], ['XVI', 16], ['XVII', 17], ['XVIII', 18], ['XIX', 19], ['XX', 20], ['XXI', 21]];
const romanos = tab(['Romano', 'Vale'], [['I', '1'], ['V', '5'], ['X', '10']]);
const seculo = a => Math.ceil(a / 100);
const PISTAS = [
  ['Uma avó conta como era a sua escola.', 'testemunho'], ['Um senhor explica como se vivia quando era novo.', 'testemunho'], ['Um vizinho idoso lembra em voz alta as festas de antigamente.', 'testemunho'],
  ['Um castelo de pedra continua de pé no alto da vila.', 'monumento'], ['A turma visita uma construção com muralhas e torres.', 'monumento'],
  ['Num álbum vês como se vestiam os teus bisavós.', 'fotografia'], ['Uma imagem a preto e branco mostra a rua como era.', 'fotografia'],
  ['Um papel escrito à mão leva notícias de um soldado à família.', 'carta'], ['Numa gaveta há um papel dobrado, com selo, escrito há muito tempo.', 'carta'],
  ['Um pequeno disco de metal servia para pagar no mercado.', 'moeda'], ['Na horta aparece uma rodela de metal com a cara de um rei.', 'moeda'],
  ['Um grande vaso de barro servia para guardar azeite ou vinho.', 'anfora'], ['No fundo do mar acharam um vaso de barro com duas asas.', 'anfora'],
];
const PEXPL = { testemunho: 'É um testemunho: alguém conta o que viveu.', monumento: 'É um monumento, uma construção que ficou do passado.', fotografia: 'É uma fotografia antiga: guarda imagens de outros tempos.', carta: 'É uma carta: um vestígio escrito.', moeda: 'É uma moeda antiga, um objeto que se usava para pagar.', anfora: 'É uma ânfora, um vaso de barro antigo.' };
const ANTIGOS = [['img:candeeiro-petroleo|candeeiro', 0], ['img:ferro-carvao|ferro', 0], ['img:telefone-disco|telefone', 0], ['img:carroca|carroça', 0], ['img:cantaro|cântaro', 0], ['img:computador|computador', 1], ['img:telemovel|telemóvel', 1], ['img:automovel|automóvel', 1]];
const ACONT = ['construíram a ponte', 'abriu a escola', 'fizeram o mercado', 'plantaram o carvalho', 'abriu a biblioteca', 'chegou o comboio', 'fizeram o jardim', 'restauraram o moinho', 'abriu o museu', 'fizeram a fonte'];
const VF_PAS = [
  ['Um século são 100 anos.', true, 'Uma década são 10 anos, um século 100 e um milénio 1000.'], ['Uma década são 100 anos.', false, 'Uma década são 10 anos. Cem anos é um século.'],
  ['Um milénio tem 10 séculos.', true, 'São 10 séculos de 100 anos: 10 × 100 = 1000 anos.'], ['Um século tem 100 décadas.', false, 'Um século tem 10 décadas: 10 × 10 = 100 anos.'],
  ['Na linha do tempo, o mais antigo vem primeiro.', true, 'Os acontecimentos vão do mais antigo para o mais recente.'], ['Um ano tem 10 meses.', false, 'Um ano tem 12 meses, de janeiro a dezembro.'],
  ['Em 1640, Portugal voltou a ter um rei português.', true, 'Foi nesse ano a Restauração da Independência de Portugal.'], ['A República começou em 1974.', false, 'A República começou em 1910. Em 1974 acabou a ditadura.'],
  ['Em 1910 acabou a monarquia.', true, 'Nesse ano acabou o tempo dos reis e começou a República.'], ['Em 1974 acabou a ditadura.', true, 'Foi o 25 de Abril, que trouxe a liberdade.'],
  ['O hino nacional chama-se «A Portuguesa».', true, 'O hino e a bandeira são símbolos nacionais.'], ['A bandeira de Portugal é azul e amarela.', false, 'A bandeira nacional é verde e vermelha.'],
  ['Uma romaria é um vestígio do passado.', true, 'As festas e as tradições também contam como se vivia.'], ['Só os castelos são vestígios do passado.', false, 'Também são vestígios os objetos, as fotografias, as cartas e as tradições.'],
  ['Estamos no século XXI.', true, 'Os anos de 2001 a 2100 são do século XXI.'],
];
const SINAL = ['I', 'V', 'X'];

const passado = [
  G(1, s => toca(s, foto('pistas-passado'), PISTAS.map(([f, k]) => [f, k, PEXPL[k]]), 'Toca nessa pista.')),
  G(1, s => grupos(s, s.um(['Era de antigamente ou é de hoje?', 'Arruma os objetos: antigamente ou hoje?', 'Que objetos usavam os avós dos teus avós e quais são de agora?']), ['Antigamente', 'Hoje'], ANTIGOS, 6, 'O candeeiro a petróleo, o ferro a carvão, o telefone de disco, a carroça e o cântaro são de outros tempos.')),
  G(1, s => { const [um, varios, v] = s.um([['década', 'décadas', 10], ['século', 'séculos', 100], ['milénio', 'milénios', 1000]]), n = s.int(2, v === 1000 ? 5 : 9);
    return { tipo: 'num', q: `Quantos anos são ${n} ${varios}?`, visual: tab(['Nome', 'Quanto tempo'], [['1 década', '10 anos'], ['1 século', '100 anos'], ['1 milénio', '1000 anos']]), certa: n * v, unidade: 'anos', porque: `1 ${um} são ${v} anos. ${n} ${varios} são ${n} × ${v} = ${n * v} anos.` }; }),
  G(2, s => { const [r, n] = s.um(ROM.slice(3)); return { tipo: 'num', q: `A que número corresponde o século ${r}?`, visual: romanos, certa: n, porque: `X vale 10, V vale 5 e I vale 1. Uma letra menor à direita soma; o I antes de V ou X tira um. ${r} é ${n}.` }; }),
  G(2, s => { const a = s.sim(.2) ? s.int(11, 20) * 100 : s.int(1101, 2026), c = seculo(a), r = ROM[c - 1][0], de = Math.min(1800, Math.floor((a - 1) / 100) * 100 - 100), fim = a % 100 === 0;
    return { tipo: 'escreve', q: `Em que século foi o ano ${a}? Escreve em numeração romana.`, visual: { v: 'friso', de, ate: de + 300, passo: 100, marcos: [[a, 'ano ' + a]] }, certas: [r, 'século ' + r, 'seculo ' + r],
      porque: fim ? `O ano acaba em 00, por isso não somas 1: ${a} → ${c}, ou seja, século ${r}.` : `Tapa os dois últimos algarismos: ${Math.floor(a / 100)}. Soma 1: ${c}, ou seja, século ${r}.` }; }),
  G(2, s => { const ev = s.varios(ACONT, 4), anos = s.varios(Array.from({ length: 120 }, (_, i) => 1900 + i), 4);
    return { tipo: 'ordena', q: s.um(['Ordena do mais antigo para o mais recente.', 'Arruma a história da vila: o que aconteceu primeiro?']), visual: tab(['O que aconteceu', 'Ano'], ev.map((e, i) => [e, String(anos[i])])), itens: ev.map((e, i) => [anos[i], e]).sort((a, b) => a[0] - b[0]).map(x => x[1]), porque: 'O acontecimento mais antigo é o do ano mais pequeno. Compara os anos e põe-nos por ordem.' }; }),
  G(3, s => { const a = s.int(1950, 1968), b = a + s.int(22, 34), c = b + s.int(20, Math.min(34, 2025 - b)), [p, q] = s.um([['a avó', 'o pai'], ['o avô', 'a mãe'], ['a avó', 'a mãe'], ['o avô', 'o pai']]), f = s.um(['a Yara', 'o Dinis', 'a Inês', 'o Rui']), idade = s.sim();
    const [x, y, quem, quando] = idade ? [a, b, p, `quando nasceu ${q}`] : [b, c, q, `quando nasceu ${f}`];
    return { tipo: 'num', q: `Quantos anos tinha ${quem} ${quando}?`, visual: { v: 'linhaVida', de: 1940, ate: 2040, marcos: [[a, 'nasceu ' + p], [b, 'nasceu ' + q], [c, 'nasceu ' + f]] }, certa: y - x, unidade: 'anos', porque: `${maius(quem)} nasceu em ${x}. Até ${y} passaram ${y} − ${x} = ${y - x} anos.` }; }),
  G(3, s => { const quem = s.um(['O avô do Rui', 'A avó da Inês', 'Um sobreiro da quinta', 'O moinho da aldeia', 'A escola do Dinis']), d = s.int(/ av/.test(quem) ? 6 : 2, 9), meia = s.sim(), n = d * 10 + (meia ? 5 : 0);
    return { tipo: 'num', q: `${quem} tem ${d} décadas${meia ? ' e meia' : ''}. Quantos anos tem?`, visual: tab(['Tempo', 'Anos'], [['1 década', '10'], [`${d} décadas`, '?']]), certa: n, unidade: 'anos', porque: `${d} décadas são ${d} × 10 = ${d * 10} anos.${meia ? ` Meia década são 5 anos: ${d * 10} + 5 = ${n}.` : ''}` }; }),
  G(3, s => vf(s, VF_PAS, s.um(['Verdadeiro ou falso? ', 'Pensa bem. ', 'Está certo? ']))),
];

/* ——— ambiente ——— */
const COR = { azul: ['um jornal', 'uma revista', 'uma caixa de cartão', 'uma folha de papel usada', 'um envelope', 'um caderno velho sem argolas'], amarelo: ['uma lata de sumo', 'uma garrafa de plástico', 'um saco de plástico', 'uma lata de atum vazia', 'uma caixa de plástico partida', 'uma tampa de metal'], verde: ['um frasco de compota vazio', 'uma garrafa de vidro', 'um boião de vidro', 'um frasco de vidro de azeitonas'], castanho: ['uma casca de banana', 'uma casca de maçã', 'restos de sopa', 'cascas de batata', 'o caroço de uma pera'], vermelho: ['uma pilha gasta', 'as pilhas do comando', 'as pilhas de um brinquedo'] };
const PORQUE_COR = { azul: 'É papel ou cartão: vai para o ecoponto azul.', amarelo: 'É plástico ou metal: vai para o ecoponto amarelo.', verde: 'É vidro: vai para o ecoponto verde.', castanho: 'São restos de comida: vão para o castanho.', vermelho: 'As pilhas vão para o ecoponto vermelho.' };
const LIXO = [['img:jornal|jornal', 0], ['img:caixa-cartao|caixa', 0], ['img:papel-rasgado|papel', 0], ['img:garrafa-plastico|garrafa', 1], ['img:saco-plastico|saco', 1], ['img:lata|lata', 1], ['img:garrafa-vidro|garrafa', 2], ['frasco de vidro', 2], ['img:pilha|pilha', 3]];
const TOCA_CASA = [['Estás a lavar os dentes. O que deves **fechar**?', 'torneira'], ['Estás a ensaboar as mãos. O que deves **fechar**?', 'torneira'], ['O que gasta menos água do que um banho de banheira?', 'duche'], ['Vais lavar o corpo todo. O que usas para gastar **pouca água**?', 'duche'], ['Sais do quarto e não fica lá ninguém. O que deves **apagar**?', 'luz'], ['De dia, o sol chega para ler. O que podes **apagar**?', 'luz'], ['Vais jantar e ninguém está a ver o programa. O que deves **desligar**?', 'televisao'], ['Sais da sala e o ecrã fica a falar sozinho. O que deves **desligar**?', 'televisao'], ['Já encheste o copo de água. O que deves **fechar** logo?', 'torneira'], ['Alguém deixou a água a correr no lavatório. O que deves **fechar**?', 'torneira'], ['Em vez de encheres a banheira, o que deves **usar**?', 'duche'], ['Vais dormir. O que deves **apagar** no quarto?', 'luz'], ['Saem todos da cozinha e fica tudo aceso. O que deves **apagar**?', 'luz'], ['Acabou o teu programa preferido. O que deves **desligar**?', 'televisao'], ['Vais brincar para a rua e o ecrã fica ligado. O que deves **desligar**?', 'televisao']];
const CASA_P = { torneira: 'Fechar a torneira quando não precisas dela poupa água.', duche: 'Um duche curto gasta menos água do que um banho.', luz: 'Apagar a luz quando não faz falta poupa energia.', televisao: 'Desligar o que não usas poupa energia.' };
const TOCA_RIOS = [['Um cano deita água suja no rio.', 'esgoto', 'É o esgoto, que suja a água.'], ['Um animal que vive na água adoeceu.', 'peixe', 'Os peixes adoecem na água poluída.'], ['Há sacos e latas deitados na margem.', 'lixo', 'É o lixo, que se deve pôr nos ecopontos.'], ['O ar fica sujo com o que sai da fábrica.', 'fumo', 'O fumo que sai da fábrica polui o ar.'], ['Perderam as folhas por causa da poluição.', 'arvores', 'As árvores secam com a poluição.'], ['Aqui está o que devia ter ido para os ecopontos.', 'lixo', 'O lixo deitado na margem polui o rio.'], ['Uma nuvem escura sai da chaminé e suja o ar.', 'fumo', 'É o fumo, que sai da fábrica e polui o ar.'], ['Nada no rio e precisa de água limpa.', 'peixe', 'O peixe adoece quando a água está poluída.'], ['Alguém deitou isto para o chão, em vez de o pôr no caixote.', 'lixo', 'O lixo no chão suja a terra e a água.'], ['Já não dão sombra nem abrigo aos pássaros.', 'arvores', 'Sem folhas, as árvores secas já não dão sombra nem abrigo.'], ['Estão secas e sem folhas.', 'arvores', 'São as árvores, que secaram com a poluição.'], ['Sai de um cano e cheira mal.', 'esgoto', 'É o esgoto: água suja que vai para o rio.'], ['É água suja que ninguém limpou antes de chegar ao rio.', 'esgoto', 'O esgoto devia ser limpo antes de chegar ao rio.']];
const TOCA_FOGO = [['Alguém fez lume no mato para assar.', 'fogueira', 'As fogueiras no mato podem provocar um incêndio.'], ['Acende-se o lume com isto. Não são para brincar.', 'fosforos', 'São os fósforos: nunca se brinca com eles.'], ['Uma garrafa partida ficou ao sol no meio das ervas.', 'vidro', 'O lixo de vidro ao sol pode pegar fogo às ervas secas.'], ['Este aviso diz que ali não se pode fazer lume.', 'sinal', 'É o sinal de proibido fazer fogo.'], ['Faz chama ao raspar na caixa e deve ficar longe das crianças.', 'fosforos', 'São os fósforos, que só um adulto deve usar.'], ['Deve-se apagar muito bem antes de ir embora. Melhor: nem fazer.', 'fogueira', 'É a fogueira: no mato não se deve fazer.'], ['Tem lenha a arder. Uma faísca pode saltar para o mato.', 'fogueira', 'Uma faísca da fogueira pode começar um incêndio.'], ['São pauzinhos que servem para acender o lume.', 'fosforos', 'São os fósforos: nunca se brinca com eles.'], ['Encontras uma caixa destes pauzinhos. Entrega-a a um adulto.', 'fosforos', 'Os fósforos são só para adultos.'], ['É lixo e devia estar no ecoponto verde.', 'vidro', 'O vidro vai para o ecoponto verde. No mato, ao sol, pode pegar fogo às ervas.'], ['Brilha ao sol e pode aquecer as ervas secas.', 'vidro', 'O vidro ao sol pode pegar fogo às ervas secas.'], ['Está à vista de todos para avisar quem passa.', 'sinal', 'É o sinal que avisa: aqui não se faz lume.'], ['Tem um desenho com um risco por cima: quer dizer proibido.', 'sinal', 'O risco quer dizer que é proibido fazer fogo.']];
const AJUDA = [['plantar árvores', 0], ['apanhar o lixo da praia', 0], ['ir a pé para a escola', 0], ['levar um saco de pano às compras', 0], ['fechar a torneira', 0], ['separar o lixo', 0], ['usar a mesma garrafa muitas vezes', 0], ['escrever nos dois lados da folha', 0], ['deitar óleo no rio', 1], ['fazer fogueiras no mato', 1], ['atirar plástico ao mar', 1], ['deitar pilhas no chão', 1], ['cortar árvores sem plantar outras', 1], ['deixar as luzes acesas', 1], ['deitar papéis para o chão', 1]];
const TRES_R = [['levar um saco de pano para não trazer sacos novos', 0], ['imprimir menos folhas', 0], ['comprar um pacote grande em vez de muitos pequenos', 0], ['não pedir palhinha no café', 0], ['guardar lápis num frasco vazio', 1], ['fazer um vaso com um garrafão velho', 1], ['dar a um primo a roupa que já não serve', 1], ['escrever no verso de uma folha usada', 1], ['encher outra vez a garrafa de água', 1], ['pôr a lata no ecoponto para fazer metal novo', 2], ['pôr o jornal no ecoponto azul', 2], ['levar o vidro ao ecoponto para fazer vidro novo', 2], ['deixar a garrafa de plástico no ecoponto amarelo', 2]];
const R3 = ['Reduzir', 'Reutilizar', 'Reciclar'], R3P = ['Gastas e deitas fora menos: é reduzir.', 'Usas outra vez a mesma coisa: é reutilizar.', 'O lixo é transformado em material novo: é reciclar.'];
const FOGO = ['ver fumo na mata', 'afastar-se do fumo', 'avisar um adulto', 'o adulto liga 112', 'o adulto diz onde é o fogo', 'esperar pelos bombeiros num sítio seguro'];

const ambiente = [
  G(1, s => { const c = s.um(Object.keys(COR)), a = s.um(COR[c]); return { tipo: 'toca', q: s.um([`Tens ${a}. Toca no ecoponto certo.`, `Onde pões ${a}? Toca no ecoponto.`]), visual: foto('ecopontos'), certa: c, porque: PORQUE_COR[c] }; }),
  G(1, s => grupos(s, s.um(['Ajuda ou estraga o ambiente?', 'Separa: o que protege a natureza e o que a prejudica?', 'O que deves fazer e o que deves evitar?']), ['Ajuda', 'Estraga'], AJUDA, 6, 'Pensa no que fica depois: natureza limpa e poupada, ou sujidade, desperdício e perigo para os seres vivos.')),
  G(1, s => { const [f, k] = s.um(TOCA_CASA); return { tipo: 'toca', q: `${f} Toca na imagem.`, visual: foto('poupar-casa'), certa: k, porque: CASA_P[k] }; }),
  G(2, s => toca(s, foto('rio-poluido'), TOCA_RIOS, 'Toca nessa parte da figura.')),
  G(2, s => toca(s, foto('fogo-floresta'), TOCA_FOGO, 'Toca nessa parte da figura.')),
  G(2, s => grupos(s, s.um(['Em que ecoponto pões cada coisa?', 'Ajuda a separar o lixo pelas cores.', `${s.um(NOMES)} vai ao ecoponto. Arruma cada coisa.`]), ['Azul', 'Amarelo', 'Verde', 'Vermelho'], LIXO, 6, 'Azul: papel e cartão. Amarelo: plástico e metal. Verde: vidro. Vermelho: pilhas.')),
  G(2, s => { const [f, i] = s.um(TRES_R); return { tipo: 'mc', q: `${s.um(NOMES)} decidiu ${f}. Qual dos três R é?`, visual: foto('tres-rs', { nomes: false }), ops: R3, certa: i, porque: R3P[i] }; }),
  G(2, s => { const [a, b, c] = s.varios(NOMES, 3).map(x => x.slice(2)), v = s.um([2, 5, 10]), q = s.varios([2, 3, 4, 5, 6, 7, 8], 3), [obj, nome, Q] = s.um([['lata', 'latas', 'Quantas'], ['garrafa-plastico', 'garrafas', 'Quantas'], ['garrafa-vidro', 'frascos', 'Quantos'], ['jornal', 'jornais', 'Quantos']]), total = s.sim(), d = [[a, q[0] * v], [b, q[1] * v], [c, q[2] * v]], [M, m] = q[0] > q[1] ? [0, 1] : [1, 0];
    return { tipo: 'num', q: total ? `Três colegas apanharam lixo para reciclar. ${Q} ${nome} juntaram ao todo?` : `${Q} ${nome} juntou ${d[M][0]} a mais do que ${d[m][0]}?`, visual: { v: 'picto', valor: v, nome, obj, dados: d }, certa: total ? (q[0] + q[1] + q[2]) * v : (q[M] - q[m]) * v, porque: total ? `Cada desenho vale ${v}. Há ${q[0]} + ${q[1]} + ${q[2]} = ${q[0] + q[1] + q[2]} desenhos, ou seja, ${(q[0] + q[1] + q[2]) * v}.` : `Cada desenho vale ${v}. São ${d[M][1]} − ${d[m][1]} = ${d[M][1] - d[m][1]}.` }; }),
  G(3, s => { const banho = s.int(6, 8) * 10, duche = s.int(2, 4) * 10, n = s.int(2, 5), q = s.um(NOMES), uma = s.sim(.4), d = banho - duche;
    return { tipo: 'num', q: uma ? `${q} troca um banho por um duche curto. Quantos litros de água poupa?` : `${q} troca ${n} banhos por ${n} duches curtos. Quantos litros de água poupa ao todo?`, visual: barras('Água gasta de cada vez', 'litros', [['banho', banho], ['duche curto', duche]]), certa: uma ? d : d * n, unidade: 'litros', porque: uma ? `Cada duche poupa ${banho} − ${duche} = ${d} litros.` : `Cada duche poupa ${banho} − ${duche} = ${d} litros. Em ${n} vezes: ${n} × ${d} = ${d * n} litros.` }; }),
  G(3, s => { const l = s.int(2, 9), d = s.um([2, 3, 4, 5, 7, 10]), onde = s.um(['Uma torneira mal fechada', 'Um cano roto', 'Um autoclismo avariado', 'A torneira do recreio a pingar']);
    return { tipo: 'num', q: `${onde} perde ${l} litros por dia. Quantos litros perde em ${d === 7 ? 'uma semana' : d + ' dias'}?`, visual: tab(['Tempo', 'Água perdida'], [['1 dia', l + ' litros'], [d === 7 ? '1 semana' : d + ' dias', '?']]), certa: l * d, unidade: 'litros', porque: `São ${d} dias e cada um perde ${l} litros: ${d} × ${l} = ${l * d} litros.` }; }),
  G(3, s => ({ tipo: 'ordena', q: s.um(['Há um incêndio na mata. Põe por ordem o que se faz.', `${s.um(NOMES)} vê fumo na floresta. O que acontece, por ordem?`]), visual: foto('fogo-floresta', { nomes: false }), itens: fatia(s, FOGO, 4), porque: 'Primeiro a segurança: afastar e avisar um adulto. Depois o adulto liga 112, diz onde é e espera-se num sítio seguro.' })),
];

export default { digestao, 'respirar-circular': respirar, 'relevo-rios': relevo, 'seres-vivos': vivos, 'luz-materiais': luz, orientacao, passado, ambiente };
