# Guia do conteúdo — EscolaPlay, 2.º período

Cada unidade é um ficheiro: `conteudo/<ano>/<disciplina>/<unidade>.js`. Os ids estão em `plano.js`.
Valida sempre: `node ferramentas/validar.mjs conteudo/3/mat/multiplicar.js` (um ou vários ficheiros). Tem de dar **0 erros**.
Cada frase tem a sua gravação: se mudares um texto, lê-o a voz do aparelho até o gravares (ver `ferramentas/voz/LEIA-ME.md`).
Modelos a seguir: `conteudo/3/mat/multiplicar.js` (3.º ano) e `conteudo/7/cn/vulcanismo.js` (7.º ano).

```js
export default {
  objetivos: ['…', '…', '…'],          // 3 a 4, começam por verbo na 1.ª pessoa: «Sei…», «Consigo…»
  textos: { chave: { titulo, corpo } }, // só quando há textos para ler (originais!)
  licao: [ …6 a 10 cartões: a teoria toda, cada ideia com a sua figura… ],
  exercicios: [ …15 a 20, a maioria a partir de uma figura… ],
  caderno: [ …2 ou 3 grupos, 7 a 12 perguntas de resposta escrita, como num teste… ],
};
```

## O caminho de cada unidade

É sempre o mesmo e por esta ordem: **teoria → exercícios → caderno → teste modelo**.

1. A **teoria** ensina tudo o que se vai perguntar. Um cartão, uma ideia, uma figura. Se um exercício ou o caderno pedem uma coisa que a teoria não disse, falta um cartão.
2. Os **exercícios** partem do que se vê: a mesma figura que na teoria tinha os nomes aparece agora com letras, com «?» ou com lugares para preencher.
3. O **caderno** tem a forma de um teste a sério: figura, documento ou situação, e perguntas em escada (dizer → explicar → relacionar), com resolução e critérios de cotação.
4. O teste modelo é montado pela app com perguntas do caderno.
5. No fim vem o **treino infinito**: perguntas novas sempre que se quer, feitas por geradores com números e casos sorteados. Os geradores estão em `conteudo/geradores/` e têm guia próprio (`conteudo/geradores/GUIA.md`).

**Metas por unidade:** figura em pelo menos 60 % dos exercícios e em 70 % dos cartões de teoria (o validador mostra as percentagens). Figura a sério: mostra o que se está a perguntar. Um enfeite não conta.

## Cartões da lição (`licao`)

| t | campos | para quê |
|---|---|---|
| `texto` | `titulo, corpo, visual?` | uma ideia de cada vez |
| `exemplo` | `titulo, passos:[…], visual?` | exemplo resolvido, revelado passo a passo (3 a 5 passos) |
| `compara` | `titulo, a:{titulo,corpo}, b:{titulo,corpo}, visual?` | duas coisas que se confundem |
| `tabela` | `titulo, cab:[…], linhas:[[…]], visual?` | arrumar informação |
| `truque` | `titulo, corpo, visual?` | mnemónica ou estratégia |
| `erro` | `titulo, corpo` | o erro mais comum e como o evitar |
| `verifica` | `q, ops:[…], certa:0, porque, visual?` | pergunta rápida a meio (pelo menos 1 por lição) |
| `explora` | `titulo, corpo` | convite para o laboratório 3D da unidade, com uma pergunta concreta para investigar (só se a unidade tiver `lab`) |

`corpo` aceita **negrito**, *itálico*, linhas `- ` para listas e `{3/4}` para uma fração em pé. **Contas em linhas** começam por `> `, alinham-se
sozinhas pelo sinal `=` (ou `<`, `>`) e podem ter uma nota à direita depois de `|`: `> 3x − 6 = x + 8 | propriedade distributiva`. No 3.º ano, no máximo
**45 palavras** por cartão e frases até 14 palavras. No 7.º ano, no máximo **80 palavras** por cartão.

## Exercícios (`exercicios`)

Todos têm `tipo`, `n` (dificuldade 1, 2 ou 3), `q` (pergunta) e `porque` (explicação). Opcionais: `dica` (ajuda a começar; não repete a pergunta), `visual`,
`texto` (chave de `textos`), `ouvir` (texto lido em voz alta e que não aparece no ecrã) e `voz` (`'en'` ou `'fr'`).

| tipo | campos próprios |
|---|---|
| `mc` | `ops:[3 ou 4]`, `certa: índice` |
| `multi` | `ops:[4 ou 5]`, `certas:[índices]` (2 ou 3 certas; a pergunta diz quantas) |
| `vf` | `certa: true/false` |
| `num` | `certa: número`, `unidade?: 'cm'` (teclado numérico; decimais com ponto no código) |
| `escreve` | `certas:['resposta', 'variante']` (1 a 3 palavras; aceita maiúsculas/minúsculas) |
| `lacunas` | `frase:'A ___ e o ___.'` (`\n` muda de linha), `certas:['…','…']`, `banco:['…']` (banco = certas + 2 intrusos) |
| `ordena` | `itens:[…]` já na ordem certa (3 a 6) |
| `pares` | `pares:[['a','b'],…]` (3 a 5; nada repetido em cada lado) |
| `grupos` | `grupos:['A','B']`, `itens:[['x',0],['y',1],…]` (2 a 4 grupos, 5 a 8 itens) |
| `pinta` | `forma:'pizza'\|'barra'`, `partes:8`, `certa:3` (pintar 3 de 8 partes; só frações) |
| `reta` | `min, max, passo, certa` (tocar na reta numérica) |
| `relogio` | `certa:'16:45'` (rodar os ponteiros) |
| `toca` | `visual` com partes, `certa:'chave'` (tocar no sítio certo da figura; 3 ou mais partes) |
| `legenda` | `visual` com partes, `partes:['k1','k2',…]` (2 a 5), `banco?:['intruso']` (levar cada nome para o seu lugar) |

**A pergunta diz o que se pede; a app diz como se responde.** Por baixo de cada pergunta há sempre uma linha igual para todos os exercícios do tipo
(«Toca na **resposta** certa.», «Toca num da **esquerda** e depois no par dele, à **direita**.»), escrita em `COMO`, no `app/ui/exercicio.js`. Na pergunta:

- diz-se o critério («Arruma cada número: é menor ou maior do que 5000?», nunca só «Arruma os números.») e a forma da resposta quando ela conta (por extenso, no plural, só o verbo, em minutos);
- primeiro o que é preciso saber, no fim o que se pede: até 16 palavras no 3.º ano e 24 no 7.º, salvo se os dados do problema obrigarem a mais;
- vão a **negrito** as 1 a 3 palavras que dizem o que se pede ou que mudam tudo («não», «falsa», «a mais»), sem dar pistas;
- no `vf`, se houver uma frase antes, vai a negrito a afirmação inteira que se julga: «O Rui tem 8 anos. A irmã tem mais 3. **A irmã tem 11 anos.**»;
- com o que está escrito só pode haver uma resposta certa.

Se mudares o texto de uma pergunta que já foi publicada, junta-lhe `id: '…'` com o código que ela tinha (o `id` que o `abre` de `app/nucleo/aprender.js` lhe dava antes da mudança): é por ele que o progresso está guardado.

Em `mc`, `multi`, `pares` e `grupos` uma opção pode ser um objeto 3D: `'img:apple'` ou `'img:apple|texto por baixo'`.

Em cada unidade: pelo menos **5 tipos** diferentes, `mc` em menos de metade, e níveis equilibrados (cerca de 5 de cada).
Os de nível 1 são porta de entrada (concretos, com `visual` se ajudar); os de nível 3 pedem raciocínio ou duas etapas.

## Figuras (`visual`)

Vê o que existe antes de escrever. O comando mostra a descrição, as chaves das partes e exemplos prontos a copiar:

    node ferramentas/figuras.mjs --ver cn                # imagens 3D de um grupo: cn, ceu, fq, geo, hist, em, textos, obja, objb (as duas últimas são objetos soltos)
    node ferramentas/figuras.mjs --ver terra documentos  # esquemas exatos: numeros, algebra, terra, fisica, historia, linguas, ceu · e documentos
    node ferramentas/figuras.mjs --ver vulcao            # procura pelo nome

1. **Imagem 3D**: `{v:'foto', id:'vulcao-corte'}`. É a primeira escolha para tudo o que se vê no mundo.
2. **Esquema exato**: `{v:'proveta', cap:100, nivel:45}`, `{v:'mapa', continentes:true}`… Para medir, ler valores, gráficos, mapas, contas e gramática.
3. **Documento**: `{v:'doc', n:1, titulo, texto, fonte}`, `noticia`, `dialogo`, `ementa`, `horario`, `mensagem`, `bilhete`… Para interpretar. Texto escrito por ti, com `fonte:'Texto da EscolaPlay'`.
4. **Objetos**: `{v:'objeto', id:'apple'}`, `{v:'objetos', lista:[['apple',3],['egg',2]]}`, `{v:'vocab', ids:['apple','bread'], lg:'en'}`.

Nas figuras com partes, o que aparece escrito depende do sítio:

| campo | faz |
|---|---|
| nada | na teoria mostra os **nomes** (tocar num nome explica-o); nos exercícios e no caderno a figura aparece sem nomes |
| `letras:['camara','cratera']` | troca os nomes por **A, B…** pela ordem da lista: «Identifica a letra A.» |
| `alvo:'cratera'` | põe um «?» nessa parte: «Que nome tem a parte assinalada com «?»» |
| `nomes:['camara']` | mostra só esses nomes (também nos exercícios; em `toca`, servem de referência e não se tocam) · `nomes:false` esconde todos |
| `rot:{camara:'depósito de magma'}` | muda um nome · `lg:'en'` põe os nomes em inglês (`'fr'` em francês) |

Baralha a ordem das letras (não sigas a ordem da lista de partes) e usa no máximo 6 numa figura. Em `verso`, no máximo 4 lugares para preencher.
A figura **mostra a situação, nunca a resposta**: confirma que a legenda, os nomes ou o título não a dizem.

### Outros desenhos

- Matemática: `{v:'matriz',l:4,c:6,corte:5}` (`por:'colunas'` realça as colunas; `vazia:true` deixa os lugares por preencher) · `{v:'mab',n:1234}` (`pecas:[4,12,0,3]`, em vez de `n`, para doze placas de cem) · `{v:'fracao',forma:'pizza',partes:8,pintadas:3}` (`forma:'barra',larguras:[2,1,1]` desenha partes desiguais) ·
  `{v:'fracoes',forma:'barra',lista:[[3,8],[1,2]]}` ([pintadas, partes]) · `{v:'reta',min:0,max:100,passo:10,marcas:[35]}` ·
  `{v:'relogio',h:15,m:20}` · `{v:'angulo',graus:60}` · `{v:'triangulo',angulos:[60,70,null]}` (`externo:2` marca o ângulo de fora do 3.º vértice) · `{v:'poligono',lados:5}` ·
  `{v:'retangulo',c:8,l:3,u:'cm'}` · `{v:'retas',graus:65}` (paralelas e secante) · `{v:'barra',total:24,partes:[['3 livros',15],['?',null]]}` (`['?',9,'?']`: a parte tem o tamanho certo, mas o número fica escondido) ·
  `{v:'balanca',esq:'2x + 3',dir:'11'}` (`pende:'esq'` ou `'dir'` inclina-a para o lado mais pesado) · `{v:'dinheiro',notas:[10,5],moedas:[2,0.5]}` · `{v:'solido',s:'cubo'}`
  (cubo, paralelepipedo, piramide, prisma, cilindro, cone, esfera)
- Gráficos: `{v:'barras',titulo:'…',eixo:'…',dados:[['Maçã',7],…]}` (`valores:true` escreve o número em cada barra) · `{v:'picto',valor:2,nome:'livros',obj:'livro',dados:[['Ana',6],…]}` (`obj`: um objeto 3D ou livro, flor, bola, estrela, sol, lua, cubo, coracao; os `dados` são as quantidades, não os símbolos) ·
  `{v:'caule',titulo:'…',dados:[[1,[2,5]],[2,[0,3]]]}` · `{v:'circular',titulo:'…',dados:[['A',50],['B',50]]}` ·
  `{v:'linha',titulo:'…',x:'t (h)',y:'d (km)',pontos:[[0,0],[1,60]]}` · `{v:'termo',local:'…',T:[12 valores],P:[12 valores]}` (`extremos:true` escreve o mês mais quente e o mais frio, quando é preciso o número certo)
- Geral: `{v:'tabela',cab:[…],linhas:[[…]]}` · `{v:'tempo',marcos:[['508 a.C.','…'],…]}` · `{v:'frase',partes:[['O gato','sujeito'],['dorme','predicado']]}` ·
  `{v:'cadeia',elos:['erva','coelho','raposa']}` · `{v:'particulas',estado:'solido'}` (solido, liquido, gasoso) · `{v:'camadas',nomes:['…']}` · `{v:'temperatura',t:18}`


## O caderno (`caderno`)

```js
caderno: [
  { t: 'Por dentro de um vulcão',                       // título curto da situação
    q: 'As letras assinalam cinco partes do vulcão.',   // enunciado: o que se vê ou se conta
    visual: { v: 'foto', id: 'vulcao-corte', letras: ['cratera', 'camara'] },   // figura ou documento · ou texto:'chave' de textos
    itens: [
      { p: 6, q: '**Identifica** as partes A e B.',     // o verbo a negrito diz o que se pede
        r: 'A — cratera; B — câmara magmática.',        // resolução como se escreve num teste
        c: [[6, 'As duas certas.'], [3, 'Só uma certa.']],   // critérios, do mais para o menos; o primeiro vale todos os pontos
        dica: '…', l: 2 },                              // dica opcional · l = linhas para escrever (1 a 14)
    ] },
],
```

- 2 ou 3 grupos, 7 a 12 perguntas (3.º ano: 7 a 9). Pelo menos dois grupos partem de figura, documento ou texto. Os pontos somam à volta de 60 a 80 por unidade; cada pergunta vale de 2 a 12.
- **Em escada** dentro do grupo: primeiro ler ou identificar na figura, depois explicar ou calcular, no fim relacionar, comparar ou justificar.
- **Verbos de teste** a negrito. 7.º ano: Identifica, Transcreve, Descreve, Explica, Justifica, Compara, Relaciona, Calcula, Classifica, Caracteriza, Completa, Representa. 3.º ano: Escreve, Completa, Calcula, Explica, Descreve, Compara, Ordena, Classifica, Copia, Desenha. A app mostra ao lado «como se responde» a esse verbo.
- Também há `ops:[…], certa:0` (escolher e justificar em `r`) e `vf:[['afirmação', true], ['afirmação falsa', false, 'correção'], …]` (3 a 6; as falsas corrigem-se sempre).
- `eu:true` nas perguntas em que a criança fala de si, da família, da casa ou do que fez. Essas respostas nunca saem do aparelho, mesmo com a opinião da IA ligada no perfil.
- `rv` é uma figura para a resolução (por exemplo, a mesma com os nomes ou o gráfico já traçado).
- A resolução tem as contas em linhas (`> `), as unidades e a resposta completa (**R.:**). O critério diz o que se vê na resposta («Refere a conduta lateral»), não o que se pensa.
- Problemas do 3.º ano: poucos dados, uma pergunta de cada vez, desenho ou barra, e resposta com frase completa.

## As dúvidas (`conteudo/duvidas/<ano>/<disciplina>.js`)

São as perguntas que as crianças costumam fazer sobre cada unidade, explicadas **de outra maneira** do que na lição. Aparecem em «Tenho uma dúvida», por baixo dos cartões e depois de errar.

```js
export default { fracoes: [
  { q: 'O que quer dizer o número de cima e o de baixo?',   // como a criança perguntaria: até 13 palavras no 3.º ano, 17 no 7.º
    r: 'Pensa numa tablete com 4 filas. Comes 3. O número de **baixo** diz as filas todas: 4. O de **cima** diz as que comeste: 3.',   // até 32 / 42 palavras: uma imagem, um exemplo ou uma pista nova
    mais: 'Um truque: o de baixo dá o **nome** às partes, como quartos ou quintos. O de cima só as **conta**.',   // «Quero saber mais», até 24 / 34
    c: [2],                                                 // os cartões da lição a que pertence (1 ou 2)
    s: 'numerador denominador',                             // até 8 palavras que ajudam a procura e não aparecem no ecrã
    visual: { v: 'fracao', forma: 'barra', partes: 4, pintadas: 3 } },   // pelo menos metade das dúvidas tem figura
], … };
```

- 5 a 7 por unidade (3 a 5 nas revisões). Não se repetem frases da lição: `node ferramentas/duvidas.mjs` avisa.
- As palavras do dia a dia que levam a uma unidade («piza», «troco», «barriga») estão em `conteudo/duvidas/palavras.js` e só servem para procurar.
- `node --test testes/duvidas.test.mjs` faz perguntas como uma criança as escreve, com erros, e confirma que se chega ao tema certo.

## Como se escreve

1. **Português de Portugal** (Acordo Ortográfico de 1990), sempre por «tu». Nada de «você», «time», «tela», «registro», «ônibus»,
   «legal», «café da manhã», nem gerúndio à brasileira («está fazendo» → «está a fazer»). Vírgula decimal no texto (2,5).
2. **Do concreto para o abstrato.** Primeiro a situação que se vê ou se conta, depois o desenho, só depois a conta ou a regra.
3. **A explicação ensina.** `porque` diz a estratégia ou a pista que resolve e, quando faz sentido, porque é que a opção mais
   tentadora está errada. Nunca só «A resposta é 42». Entre 8 e 40 palavras.
4. **Opções justas.** Erradas plausíveis, baseadas em erros reais, com comprimento parecido ao da certa. Nada de «todas as
   anteriores». Varia a posição da certa.
5. **Uma pergunta de cada vez**, curta. Se precisa de contexto, usa `visual` ou `textos`.
6. **Rigor.** Faz cada conta duas vezes. Factos, datas e unidades confirmados; se não tens a certeza, não uses.
7. **Textos originais.** Nada copiado de manuais. De autores em domínio público, no máximo 4 versos, com o nome do autor.
8. Nomes de personagens variados (Inês, Tomás, Leonor, Rui, Matilde, Gonçalo, Yara, Dinis…). Nunca uses o nome de quem vai usar a app.
9. Sem emojis: os ícones e as imagens são da aplicação.
10. No 3.º ano não há relógio a contar nem pressa: não escrevas «rápido» nem «tens 30 segundos».
