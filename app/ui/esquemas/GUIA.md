# Esquemas e documentos: como se fazem

Há três famílias de figuras na app:

1. **Imagens 3D** (`media/figuras`, feitas no Blender, ver `estudio/GUIA-FIGURAS.md`): coisas que se veem (vulcão, templo, corpo humano).
2. **Esquemas em SVG** (`app/ui/esquemas/*.js`): tudo o que tem de ser **exato** ou mudar com os números (réguas, gráficos, mapas, provetas, frisos).
3. **Documentos em HTML** (`app/ui/documentos.js`): textos com forma própria (diálogo, bilhete, horário, ementa, fonte histórica).

## Um esquema

Função pura no `export default { … }` do módulo. Recebe o visual (`{v:'proveta', cap:100, nivel:45}`) e devolve:

```js
{ w: 360, h: 220, max: 520,            // caixa do desenho (viewBox) e largura máxima no iPad
  corpo: '<path …/>…',                 // SVG em texto
  alt: 'Proveta com líquido.',         // descrição sem a resposta
  partes: { nivel: [210, 96, 'nível do líquido', 'Lê-se na base da curva.', 'd'] } }  // chave: [x, y, nome, explicação, lado, retângulo, mais retângulos]
```

- `partes` são os sítios que podem levar nome (na lição), letra (`letras:['nivel','base']`), «?» (`alvo:'nivel'`), ponto para tocar ou lugar para arrastar o nome. Quem os desenha é `figura.js`: **nunca escrevas no desenho o nome de uma parte**. Quando a parte é uma peça inteira (uma sílaba, um grupo da frase, um quadrado), dá também o `retângulo` `[x, y, largura, altura]`: nos exercícios `toca` toca-se na peça toda e não num ponto.
- `lado` (`'c'` cima, `'b'` baixo, `'e'` esquerda, `'d'` direita) diz onde o nome fica melhor. Deixa espaço vazio desse lado: um nome mede cerca de 8 px por letra e 26 px de altura, num desenho com 330 px de largura.
- Os números que se leem numa escala (eixos, réguas, provetas) fazem parte do desenho. O valor que se pergunta não.
- Um esquema sem partes também é válido (`partes: {}`).
- O esquema recebe uma cópia do visual e pode escolher os nomes que a teoria mostra sem pedir: `v.nomes ??= ['resto']` (só esses) ou `v.nomes ??= false` (nenhum, quando as letras já estão no desenho). Nos exercícios só aparecem os nomes que o conteúdo pedir.
- `largo: 34` limita a largura dos nomes (em % da figura) quando as partes estão lado a lado. Quando há muitos nomes, o motor passa sozinho a letra mais pequena.
- O motor afasta os nomes do texto já desenhado; o que não é texto pode ficar tapado, por isso deixa espaço.

- `rotulada(v, op)` diz se vai haver nomes, letras ou pontos por cima: usa-o para não deixar espaço vazio (nem pontos soltos) quando a figura vai sem eles.
- `simbolo(id, x, y, lado, parte)` de `app/ui/simbolos.js` desenha um objeto 3D, uma forma ou uma cor dentro do esquema.

Ferramentas em `app/ui/traco.js`: `K(i)` cor de dados, `f1`, `T` texto, `TT` texto em linhas, `R` retângulo, `L` linha, `P` caminho, `C` círculo, `pol`, `arco`, `setor`, `seta`, `quebra`, `clara(i)`, `escura(i)`. Vê `ceu.js` e, nos desenhos mais antigos, `app/ui/visuais.js`.

## Aspeto

- Largura do desenho entre 320 e 420. Num iPhone aparece com 326 px: texto nunca abaixo de 13, linhas com 2 ou mais, alvos afastados pelo menos 34 px entre si.
- Cores: dados e objetos com `K(0)` a `K(5)` (nesta ordem, sem saltar); fundos claros com `clara(i)`; texto sempre em `var(--vt)` (tinta) ou `var(--v2)` (tinta fraca), nunca com a cor dos dados; grelhas `var(--vg)`. Fundo do cartão é branco: não desenhes caixa à volta.
- Nada só por cor: se a cor distingue, junta letra, padrão ou posição.
- Limpo e bonito: cantos arredondados, poucas linhas, alinhado, com volume leve (um brilho, uma sombra) quando for um objeto. Não é um rascunho de manual antigo.
- Sem emojis, sem fontes de fora, sem imagens de fora.

## Rigor

Os desenhos são **à escala** e os valores certos. Confere cada um com números que saibas de cor. Se os parâmetros não couberem ou forem impossíveis, o desenho tem de continuar legível (reparte as marcas, encolhe).

## Um documento

Função em `DOCS` que recebe `(v, {licao})` e devolve um elemento feito com `h()` de `app/nucleo/util.js`; texto passado por `md()`. Junta em `CAMPOS` os campos obrigatórios. CSS em `app/documentos.css`, com classes que começam por `doc-`. No 3.º ano o texto lê-se em voz alta com karaoke: usa `p`, `li`, `td` normais; o que for estrangeiro leva `lang="en"` ou `lang="fr"`.

## Exemplos e verificação

Cada módulo tem `testes/exemplos/<modulo>.js` com `export default [ {v:'…', …}, … ]`: 2 a 4 exemplos por esquema, incluindo casos-limite. É o catálogo de quem escreve o conteúdo: põe um comentário por esquema a dizer para que serve e o que faz cada parâmetro.

    node testes/figuras.mjs --fotos <pasta> <modulo>     # desenha com nomes, letras e lugares; mede sobreposições; faz folhas .jpg
    node testes/figuras.mjs --so nomes --fotos <pasta> proveta     # só um

Tem de dar **0 falhas** e, sobretudo, tem de ficar bonito: vê as folhas.

Pormenores que não se adivinham:

- `modelo` (barras dos problemas) também faz `tipo: 'tempo'` (começa, dura, acaba) e `tipo: 'agrupar'` (quantos grupos cabem). O que se procura escreve-se `'?'`.
- `modelo` com `tipo: 'resto'`: `partes: [12, 12, 24], fracoes: ['1/4', '1/3']` mostra que a segunda fração é do que sobrou. `tipo: 'comparar'` com `juntos: '?'` põe a chaveta que junta as duas barras.
- Num exercício de tocar (`op.toca`) toca-se na peça inteira: dá a cada parte `[x, y, nome, frase, lado, [x, y, largura, altura]]`. As peças tocáveis não se podem sobrepor.
- `saltos`: `horas: true` lê os números como minutos do dia (590 → 9:50); `baixo: true` faz a reta mais baixa, para caber por cima do teclado.
- `cem` desenha só as filas precisas (pelo menos 50); `ate` obriga a ir até um número.
- `sequencia`: `ate` mostra as figuras que faltam com «?»; `pede: 8` salta com «…» para a figura que se pergunta.
- No telemóvel a figura encolhe até a pergunta, a figura e o teclado caberem juntos (`encolhe` em `figura.js`). Quanto maior a letra do desenho, mais ele pode encolher.

`mapa` tem duas regiões com partes prontas: `area: 'grecia'` e `area: 'atlantico-1755'`. Por omissão mostram 5 ou 6; `partes: [...]` escolhe outras (lista no catálogo `testes/exemplos/terra.js`).
