// «Como responder»: o que cada ordem de um teste pede e o que não pode faltar em cada disciplina.
// VERBOS[ano] = [[palavras que abrem a pergunta], nome, o que se faz, exemplo]
export const VERBOS = {
  3: [
    [['explica', 'justifica', 'porque', 'porquê'], 'Explicar', 'Diz porquê. Usa a palavra **porque**.', 'A planta secou **porque** não teve água.'],
    [['descreve'], 'Descrever', 'Diz como é: tamanho, cor, forma, o que faz.', 'O pato é pequeno, amarelo e tem o bico chato.'],
    [['completa'], 'Completar', 'Lê a frase toda. Escreve a palavra e volta a ler.', 'Faz sentido? Então está bem.'],
    [['transcreve', 'copia', 'retira'], 'Copiar do texto', 'Procura no texto e copia igual, sem mudar nada. Põe aspas.', '«O gato saltou o muro.»'],
    [['ordena', 'numera'], 'Pôr por ordem', 'Descobre o primeiro. Depois pergunta: e a seguir?', '1, 2, 3…'],
    [['calcula', 'quantos', 'quantas', 'quanto', 'resolve'], 'Resolver um problema', 'Lê duas vezes. Faz um desenho. Escreve a conta e uma resposta completa.', 'R.: Sobraram 6 bolachas.'],
    [['compara'], 'Comparar', 'Fala dos dois. Diz o que é igual e o que é diferente.', 'O cão tem pelo, **mas** a galinha tem penas.'],
    [['identifica', 'indica', 'escreve', 'diz', 'qual', 'quem', 'onde', 'quando'], 'Dizer qual é', 'Responde só ao que se pergunta, com uma frase completa.', 'A história passa-se **na praia**.'],
    [['classifica'], 'Classificar', 'Diz a que grupo pertence.', 'Lápis é uma palavra **grave**.'],
    [['faz', 'desenha', 'pinta', 'rodeia', 'sublinha', 'liga', 'assinala'], 'Fazer na folha', 'Lê bem o que tens de marcar. No fim, conta se marcaste tudo.', 'Pedem dois? Marca dois.'],
  ],
  7: [
    [['identifica', 'indica', 'refere', 'nomeia', 'menciona', 'enuncia', 'aponta'], 'Identificar', 'Dá só o nome, a data ou a frase curta que se pede. Não precisas de explicar.', 'É um limite divergente.'],
    [['transcreve', 'cita'], 'Transcrever', 'Copia tal e qual, entre aspas, só o bocado que responde. Não resumas nem mudes palavras.', '«saiu sem olhar para trás»'],
    [['descreve'], 'Descrever', 'Diz como é ou o que acontece, por ordem, com o que se vê no documento. Ainda não expliques porquê.', 'A temperatura sobe até aos 100 °C e depois mantém-se.'],
    [['explica', 'justifica', 'fundamenta', 'porque'], 'Explicar ou justificar', 'Diz porquê: facto, razão e consequência. Liga com **porque**, **por isso**, **o que faz com que**.', 'As placas afastam-se, **o que faz com que** o magma suba.'],
    [['compara', 'distingue', 'confronta', 'diferencia'], 'Comparar', 'Fala sempre dos dois e pelo mesmo critério. Usa **enquanto** ou **ao contrário de**.', 'O granito arrefece devagar, **enquanto** o basalto arrefece depressa.'],
    [['relaciona'], 'Relacionar', 'Mostra a ligação entre as duas coisas: **quanto mais…, mais…** ou **A provoca B, porque…**', 'Quanto maior a altitude, menor a temperatura.'],
    [['calcula', 'determina', 'resolve', 'simplifica'], 'Calcular', 'Dados, expressão, conta e resposta com unidade. Um passo por linha: os passos também contam.', 'm = 2,7 × 10 = 27 g'],
    [['classifica'], 'Classificar', 'Diz a que grupo pertence. Se pedirem, acrescenta o critério que usaste.', 'Mistura heterogénea, porque se distinguem os componentes.'],
    [['caracteriza'], 'Caracterizar', 'Dá duas ou três características, cada uma com uma prova do texto ou do documento.', 'É corajosa: «avançou sozinha».'],
    [['interpreta', 'conclui', 'deduz'], 'Interpretar ou concluir', 'Parte do que vês (um valor, uma tendência) e diz o que isso quer dizer.', 'O período seco dura quatro meses: o clima é mediterrâneo.'],
    [['comenta', 'opinião', 'concordas', 'defende'], 'Dar opinião', 'Posição, duas razões, um exemplo e uma frase a fechar.', 'Concordo, em primeiro lugar porque…'],
    [['reescreve', 'transforma', 'passa', 'substitui'], 'Transformar frases', 'Muda só o que te pedem e copia o resto. Relê: o tempo verbal e a concordância mantêm-se?', 'Entregou-lha.'],
    [['ordena', 'associa', 'completa', 'seleciona', 'escolhe', 'assinala'], 'Selecionar ou associar', 'Lê todas as hipóteses antes de escolher. Escreve só o número e a letra.', '1 – C; 2 – A'],
    [['write', 'answer', 'complete', 'describe'], 'Responder em inglês', 'Frase completa: sujeito e verbo sempre presentes. Vê o tempo verbal da pergunta e usa o mesmo.', 'Yes, she did. She went by bus.'],
    [['réponds', 'complète', 'écris', 'décris'], 'Responder em francês', 'Frase completa, com o artigo antes do nome. Confere acentos e concordâncias.', 'Il prend le petit déjeuner à sept heures.'],
  ],
};
// O que tira pontos em cada disciplina
export const CUIDADOS = {
  3: {
    mat: ['Escreve a conta, mesmo que a saibas de cabeça.', 'Põe a unidade: cm, euros, minutos.', 'No fim, pergunta: este número faz sentido?'],
    port: ['Lê o texto duas vezes antes das perguntas.', 'Começa a frase com maiúscula e acaba com ponto.', 'Relê o que escreveste em voz baixa.'],
    em: ['Olha bem para a figura e para as letras.', 'Usa as palavras que aprendeste.', 'Quando pedem duas coisas, conta: já escrevi duas?'],
    ing: ['Copia as palavras com cuidado, letra a letra.', 'Os dias da semana e o «I» têm maiúscula.', 'Lê a pergunta toda antes de responder.'],
  },
  7: {
    mat: ['Mostra os cálculos, um passo por linha, com os iguais alinhados.', 'Substitui o resultado no enunciado para confirmares.', 'Só se arredonda no fim, e escreve-se a unidade.'],
    cn: ['Usa os termos da matéria, não palavras vagas como «coisa» ou «aquilo».', 'Se há figura, diz a letra e o nome.', 'Numa explicação, liga a causa à consequência.'],
    fq: ['Escreve a expressão antes de meteres números.', 'Confere as unidades: g com cm³, kg com N.', 'Num gráfico, lê primeiro os eixos.'],
    geo: ['Num mapa, lê o título, a legenda e a escala.', 'Na latitude escreve N ou S; na longitude, E ou O.', 'Num gráfico termopluviométrico, diz valores e meses.'],
    hist: ['Usa o documento **e** o que sabes: um só não chega.', 'Situa no tempo (século, a.C. ou d.C.) e no espaço.', 'Cita entre aspas quando pedem uma prova.'],
    port: ['Retoma palavras da pergunta na resposta.', 'Prova com o texto, entre aspas, e explica a prova.', 'Relê para corrigir acentos, vírgulas e concordâncias.'],
    ing: ['O verbo da pergunta diz-te o tempo da resposta.', 'Não te esqueças do -s na terceira pessoa.', 'Escreve os «I», os dias e os meses com maiúscula.'],
    fr: ['Todo o nome leva artigo: le, la, l’, les, un, une, des, du.', 'Confere a terminação do verbo com o sujeito.', 'Os acentos contam: é, è, ê não são iguais.'],
  },
};
/** O que pede esta pergunta? Procura a primeira ordem conhecida. */
export function comoResponder(q, ano) {
  const l = String(q).toLowerCase().replace(/[*«»"]/g, ' ').match(/[\p{L}]+/gu) || [], V = VERBOS[ano] || VERBOS[7];
  for (const w of l.slice(0, 40)) { const v = V.find(([k]) => k.includes(w)); if (v) return { nome: v[1], faz: v[2], ex: v[3] }; } return null;
}
