# Filmes: como se fazem

Um filme é um ficheiro `estudio/filmes/<id>.js`. Usa o mesmo palco 3D e as mesmas peças dos laboratórios (`app/tres/pecas3.js`, ver `app/labs/GUIA.md`), mas é desenhado imagem a imagem: sai sempre igual e sem saltos. Dá origem a `media/videos/<id>.mp4` (720p, 24 imagens por segundo), `.webp` (capa) e `.json` (legendas). A narração junta-se no fim, com `ferramentas/narrar.mjs`: fica no som do vídeo, e as legendas ganham o tempo de cada palavra.

```
node ferramentas/filmar.mjs <id> --folha 12 --saida <pasta de trabalho>   # 12 fotografias repartidas pelo filme (10 s)
node ferramentas/filmar.mjs <id> --fotos 3,12.5 --saida <pasta>           # fotografias nesses segundos
node ferramentas/filmar.mjs <id>                                          # filma a sério (2 a 3 minutos)
```

## Formato

```js
import { em, grupo, esfera } from '../../app/tres/pecas3.js';
export default { ano: 3, disc: 'mat', poster: 2.6 /* segundo que serve de capa */, async filme(P, V) {
  V.estudio('#9DBDFF'); V.sol([0, 0, 0], 6); V.camara({ para: [0, .5, 0], cabe: [6.4, 3.6], az: 10, el: 18 });
  // …objetos…
  V.titulo('Multiplicar é juntar grupos', 'Matemática'); await V.diz('Multiplicar é juntar grupos iguais.', 3.4);
  await V.corta(() => { /* cenário seguinte */ });
} };
```
Vê primeiro `multiplicar.js` (3.º ano, com o Pip) e `lua.js` (7.º ano): são o padrão de qualidade.

## Tempo
- Tudo se mexe com `P.anima(ms, k => …, curva)`, `P.vai(obj, { pos, rot, esc, salto }, ms, curva)`, `P.nasce(obj, ms, atraso)`, `P.cada((dt, t) => …)`. Curvas: `suave linear entra sai mola salto`.
- `await V.espera(s)` espera; `V.t` é o segundo atual. **Nunca** uses `setTimeout`, `Date`, `performance.now`, transições de CSS nem `requestAnimationFrame`: o tempo do filme não é o do relógio.
- O que se carrega (imagens, ficheiros) vai dentro de `await V.carrega(promessa)`: o tempo do filme para enquanto carrega.
- `Math.random` é sempre igual de cada vez que se filma.

## `V`
- `V.diz(texto, s?)`: legenda, e o que a narração diz nesse momento. Devolve uma promessa que acaba quando a frase acaba. Para animar ao mesmo tempo: `const f = V.diz('…'); await …animação…; await f;`. Duração estimada: 0,9 s + letras / 14. A narração grava-se depois de filmar e tem de caber neste tempo; se não couber, dá mais segundos à frase.
- `V.som(nome, atraso?, volume?)`: abre pop tic clique pergunta certo plim sino passa voa sobe desce mola pousa bolha agua vento fogo estrondo treme tambor trompa raspa moeda roda coracao, e `nota:0`…`nota:11` (escala, para contar). O fundo musical é automático.
- `V.camara({ para:[x,y,z], cabe:[largura, altura], az, el }, s?, curva?)`: `cabe` é o que tem de se ver, em unidades. Sem `s`, muda logo. `V.deriva(graus por segundo)`: rotação lenta, para a imagem nunca ficar parada.
- `V.sol(ponto, raio)`: zona com sombras, uma vez por cenário. Quanto menor o raio, mais nítidas.
- `V.estudio(cor, { y })`: chão e fundo da mesma cor, sem horizonte. 3.º ano: `#9DBDFF` azul, `#FFC2BC` coral, `#A9E5C1` verde, `#FFD08A` laranja. 7.º ano: `#5C78E8`, `#7C5CE0`, `#1F8F86`, `#2C3566`. Para paisagens usa `P.fundo(cima, baixo)` e modela o chão.
- `V.enfeites(['mais','vezes','bola','anel','cubo','estrela','texto'], { c, n })`: formas ao fundo.
- `const pip = await V.pip({ pos, az, esc })` (altura 1,7): fala sozinho durante `V.diz`. `pip.acena(n)`, `pip.salta(n)`, `pip.festa()`, `pip.alegre(true)`, `pip.bracos(esq, dir)` em graus. Só nos filmes do 3.º ano.
- `V.titulo(texto, disciplina, 'claro'?)`: à esquerda; põe o que interessa à direita (`para` com x negativo). `'claro'` para fundos escuros.
- `const l = V.letreiro(html, 'cima' | 'meia' | 'peq')`; `await l.poe(html, som)`; `l.sai()`. `<b>` fica na cor da disciplina, `<b class="cx">3</b>` numa caixa, `<span class="frac"><span>1</span><span>4</span></span>` é uma fração.
- `P.rotulo(texto, objeto ou Vector3, { cls: 'forte' | 'peq', dy })` → `.tira()`: etiqueta presa a um ponto da cena.
- `await V.pensa('Pergunta?', { cls: 'baixo', diz })`: pausa para pensar. `await V.resumo('Já sabes!', [3 linhas], { diz: [3 frases] })`.
- `await V.corta(async () => { …novo cenário… })`: muda de cenário por trás de uma íris. Dentro, monta tudo e põe a câmara. `V.html(html, 'v v-cartao')`: qualquer HTML ou SVG por cima (anima com `V.entra`, `V.sai` e `P.anima`).

- `V.estudio` aceita `perto` e `longe` (onde começa e acaba a névoa do fundo). Em `P.rotulo`, `dx` e `dy` são unidades da cena, não píxeis.
- Ao filmar com `--fotos`, os segundos vão por ordem crescente.

## Regras de um bom filme
1. **Uma ideia por plano, uma frase por plano.** 60 a 90 segundos no total, 6 a 9 planos. Frases até 14 palavras no 3.º ano e até 22 no 7.º. A imagem explica; a voz só diz o que se vê.
2. **Estrutura:** título com a cena já viva (3 s) → a pergunta ou o problema → o que acontece, passo a passo, do concreto para o símbolo → pausa «Pensa tu» com resposta → resumo de 3 ideias.
3. **A imagem nunca para:** câmara com movimento lento, objetos que chegam com `nasce`/`vai` e som. Mas só uma coisa importante a mexer de cada vez.
4. **Letras grandes:** o filme vê-se num iPhone ao alto, com 390 pontos de largura. Nada abaixo de 34 px (28 px só em pormenores). Etiquetas de 1 a 3 palavras, longe das margens (60 px) e sem se taparem.
5. **Objetos grandes e centrados**, com sombra. A coisa de que se fala ocupa pelo menos um terço da imagem. Usa o que já existe em `pecas3.js` e nos ficheiros `app/labs/pecas-*.js` antes de modelar.
6. **Certo ao pormenor:** os factos vêm da lição da unidade (`conteudo/<ano>/<disc>/<unidade>.js`). Não inventes números. O que não está à escala diz-se («fora de escala»).
7. Português de Portugal, tratamento por tu, sem marcas de género para quem vê. No 3.º ano usam-se frases curtas e palavras simples; no 7.º, tom direto, que explica o porquê.
8. As legendas dizem-se em voz alta: escreve «três vezes quatro» e não «3 × 4», «vinte por cento» e não «20 %», «dois xis mais três» e não «2x + 3». Sem parênteses nem abreviaturas.
9. A cor nunca é a única pista. Nada de assustar (sismos, digestão, guerra): tom sereno.
