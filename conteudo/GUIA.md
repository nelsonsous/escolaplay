# Guia do conteúdo — EscolaPlay, 2.º período

Cada unidade é um ficheiro: `conteudo/<ano>/<disciplina>/<unidade>.js`. Os ids estão em `plano.js`.
Valida sempre: `node ferramentas/validar.mjs conteudo/3/mat/multiplicar.js` (um ou vários ficheiros). Tem de dar **0 erros**.
Modelos a seguir: `conteudo/3/mat/multiplicar.js` (3.º ano) e `conteudo/7/cn/vulcanismo.js` (7.º ano).

```js
export default {
  objetivos: ['…', '…', '…'],          // 3 a 4, começam por verbo na 1.ª pessoa: «Sei…», «Consigo…»
  textos: { chave: { titulo, corpo } }, // só quando há textos para ler (originais!)
  licao: [ …5 a 7 cartões… ],
  exercicios: [ …15 a 18… ],
};
```

## Cartões da lição (`licao`)

| t | campos | para quê |
|---|---|---|
| `texto` | `titulo, corpo, visual?` | uma ideia de cada vez |
| `exemplo` | `titulo, passos:[…], visual?` | exemplo resolvido, revelado passo a passo (3 a 5 passos) |
| `compara` | `titulo, a:{titulo,corpo}, b:{titulo,corpo}` | duas coisas que se confundem |
| `tabela` | `titulo, cab:[…], linhas:[[…]]` | arrumar informação |
| `truque` | `titulo, corpo, visual?` | mnemónica ou estratégia |
| `erro` | `titulo, corpo` | o erro mais comum e como o evitar |
| `verifica` | `q, ops:[…], certa:0, porque, visual?` | pergunta rápida a meio (pelo menos 1 por lição) |
| `explora` | `titulo, corpo` | convite para o laboratório 3D da unidade, com uma pergunta concreta para investigar (só se a unidade tiver `lab`) |

`corpo` aceita **negrito**, *itálico*, linhas `- ` para listas e `{3/4}` para uma fração em pé. No 3.º ano, no máximo
**45 palavras** por cartão e frases até 14 palavras. No 7.º ano, no máximo **80 palavras** por cartão.

## Exercícios (`exercicios`)

Todos têm `tipo`, `n` (dificuldade 1, 2 ou 3), `q` (pergunta) e `porque` (explicação). Opcionais: `dica`, `visual`,
`texto` (chave de `textos`), `ouvir` (texto lido em voz alta e que não aparece no ecrã) e `voz` (`'en'` ou `'fr'`).

| tipo | campos próprios |
|---|---|
| `mc` | `ops:[3 ou 4]`, `certa: índice` |
| `multi` | `ops:[4 ou 5]`, `certas:[índices]` (2 ou 3 certas; a pergunta diz quantas) |
| `vf` | `certa: true/false` |
| `num` | `certa: número`, `unidade?: 'cm'` (teclado numérico; decimais com ponto no código) |
| `escreve` | `certas:['resposta', 'variante']` (1 a 3 palavras; aceita maiúsculas/minúsculas) |
| `lacunas` | `frase:'A ___ e o ___.'`, `certas:['…','…']`, `banco:['…']` (banco = certas + 2 intrusos) |
| `ordena` | `itens:[…]` já na ordem certa (3 a 6) |
| `pares` | `pares:[['a','b'],…]` (3 a 5; nada repetido em cada lado) |
| `grupos` | `grupos:['A','B']`, `itens:[['x',0],['y',1],…]` (2 a 4 grupos, 5 a 8 itens) |
| `pinta` | `forma:'pizza'\|'barra'`, `partes:8`, `certa:3` (pintar 3 de 8 partes; só frações) |
| `reta` | `min, max, passo, certa` (tocar na reta numérica) |
| `relogio` | `certa:'16:45'` (rodar os ponteiros) |

Em cada unidade: pelo menos **5 tipos** diferentes, `mc` em menos de metade, e níveis equilibrados (cerca de 5 de cada).
Os de nível 1 são porta de entrada (concretos, com `visual` se ajudar); os de nível 3 pedem raciocínio ou duas etapas.

## Visuais (`visual`)

- Matemática: `{v:'matriz',l:4,c:6,corte:5}` · `{v:'mab',n:1234}` · `{v:'fracao',forma:'pizza',partes:8,pintadas:3}` ·
  `{v:'fracoes',forma:'barra',lista:[[3,8],[1,2]]}` ([pintadas, partes]) · `{v:'reta',min:0,max:100,passo:10,marcas:[35]}` ·
  `{v:'relogio',h:15,m:20}` · `{v:'angulo',graus:60}` · `{v:'triangulo',angulos:[60,70,null]}` · `{v:'poligono',lados:5}` ·
  `{v:'retangulo',c:8,l:3,u:'cm'}` · `{v:'retas',graus:65}` (paralelas e secante) · `{v:'barra',total:24,partes:[['3 livros',15],['?',null]]}` ·
  `{v:'balanca',esq:'2x + 3',dir:'11'}` · `{v:'dinheiro',notas:[10,5],moedas:[2,0.5]}` · `{v:'solido',s:'cubo'}`
  (cubo, paralelepipedo, piramide, prisma, cilindro, cone, esfera)
- Gráficos: `{v:'barras',titulo:'…',eixo:'…',dados:[['Maçã',7],…]}` · `{v:'picto',valor:2,nome:'livros',dados:[['Ana',3],…]}` ·
  `{v:'caule',titulo:'…',dados:[[1,[2,5]],[2,[0,3]]]}` · `{v:'circular',titulo:'…',dados:[['A',50],['B',50]]}` ·
  `{v:'linha',titulo:'…',x:'t (h)',y:'d (km)',pontos:[[0,0],[1,60]]}` · `{v:'termo',local:'…',T:[12 valores],P:[12 valores]}`
- Geral: `{v:'tabela',cab:[…],linhas:[[…]]}` · `{v:'tempo',marcos:[['508 a.C.','…'],…]}` · `{v:'frase',partes:[['O gato','sujeito'],['dorme','predicado']]}` ·
  `{v:'cadeia',elos:['erva','coelho','raposa']}` · `{v:'particulas',estado:'solido'}` (solido, liquido, gasoso) · `{v:'camadas',nomes:['…']}` · `{v:'temperatura',t:18}`

O visual **mostra a situação, nunca a resposta**.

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
