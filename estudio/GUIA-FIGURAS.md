# Guia das figuras 3D

As figuras são cenas 3D como as capas (vinil arredondado, cores vivas, sombras suaves), mas servem para **ensinar e perguntar**.
A app põe por cima os nomes (na teoria), letras A, B, C ou «?» (nos exercícios) e pontos para tocar. Por isso cada cena marca as suas **partes** em 3D.

## Antes de começar
Lê `brinquedos.py` (materiais, `caixa, esfera, cilindro, cone, toro, torno, tubo, forma, texto, terreno, grupo, mat, mistura, C`), `pecas.py` (globo, templo, coluna, frasco, vulcao, casa, arvore, boneco, rocha, lampada…), `personagens.py` e `figuras.py` (`figura, objeto, parte, cortado, corte, seta3, furo`). Em `fig_cn.py` tens dois modelos prontos. As capas (`capas.py`) têm muitas peças que podes copiar.

Cada grupo tem o seu ficheiro `estudio/fig_<grupo>.py` (começa por `from figuras import *` e `from figuras import _obj_, _bm_`). Mexe só no teu.

```python
@figura('vulcao-corte', 'Vulcão cortado ao meio: vê-se o magma a subir.', fundo='#BFE0FF', elev=9)
def _():
    ...
    parte('cratera', 'cratera', (.2, -.2, 2.4), 'Abertura no cimo do vulcão, por onde saem os materiais.')

@objeto('apple', 'maçã', 'apple', 'une pomme')     # fundo transparente, 400 × 400
def _(): maca(0, 0, 0)
```
Eixos: x para a direita, y para trás (a câmara está em y negativo), z para cima. A câmara enquadra sozinha tudo o que não for fundo.

## Ver e gravar
```
export FONTES=<pasta>/fontes TERRA=/home/user/escolaplay/estudio/terra.json SAIDA=<pasta de rascunhos>
timeout 170 $PY -I estudio/figuras.py --modulo fig_xx --rascunho id1 id2   # 10 a 20 s cada; faz <SAIDA>/<id>.jpg com os nomes por cima
timeout 170 $PY -I estudio/figuras.py --modulo fig_xx id1 id2              # final, cerca de 1 min por figura
```
Só há lugar para duas fotografias ao mesmo tempo (o programa espera pela vez). Faz 2 ou 3 por comando. Olha sempre para o rascunho antes da final; junta vários numa folha: `$PY -I folha2.py saida.jpg 3 460 a.jpg b.jpg c.jpg`.

## Regras de uma boa figura
1. **Percebe-se num iPhone** (340 px de largura): poucas peças, grandes, com cores bem diferentes. Nada de pormenores mais pequenos do que 3 % da largura.
2. **Certa.** Ordem, posição, forma e cor como nos manuais. Podes simplificar as proporções, nunca trocar o sítio das coisas. Em dúvida, simplifica.
3. **Sem texto nem letras na imagem** (os nomes são da app), a não ser que façam parte do objeto (números de um relógio, escala de uma proveta). Nunca se lê a resposta.
4. **Partes:** 2 a 8 por figura. O ponto fica em cima da parte, bem à vista, no sítio mais típico; entre dois pontos, pelo menos 9 % da largura. O programa avisa `PARTE TAPADA` e `PARTE FORA`: resolve todos.
   - chave: curta, minúsculas, sem acentos (`nucleo-ext`); nome: como se escreve no teste, minúscula; explicação: uma frase até 14 palavras, simples, em português de Portugal, que não repete só o nome e só serve para aquela parte (o treino infinito usa-a como pista: «Granito.» em duas serras tinha duas respostas certas).
5. **Ar à volta** para os nomes: com 5 ou mais partes usa `margem=.08`.
6. **Fundo** liso e claro (tons pastel); espaço e noite em azul-escuro. Uma cor por figura.
7. Terreno cortado = bloco com camadas; objetos soltos assentam no chão (não flutuam, a menos que voem).
8. Bonecos: `boneco(...)` com tons de pele e cabelos variados, rapazes e raparigas. Nada de sangue, armas a ferir, marcas ou pessoas reais.
9. Leve: menos de 60 s por figura final. Não uses `sub`/`n` exagerados.

## De que lado fica cada nome
O motor escolhe o lado sozinho. Quando dois nomes se atropelam no iPhone, corrige em `estudio/lados.json`: `"<figura>": { "<parte>": "e" }` (`c` cima, `b` baixo, `e` esquerda, `d` direita) e `"largo": 30` para a largura máxima dos nomes, em % da figura. `{ "l": "c", "p": [0.5, 0.2], "t": [0.5, 0.3] }` muda também o ponto (`p`, de 0 a 1) ou só o sítio onde se toca nos exercícios (`t`), para a marca não tapar o que interessa: a boca numa cara, o disco do atleta. Não é preciso voltar a fotografar; corre `node ferramentas/figuras.mjs`.

O treino infinito pergunta por qualquer parte da figura. Quando nem todas servem para a mesma pergunta, diz-se aí também:
- `"$grupos": [["a", "b", "c"], ["d", "e", "f"]]`: as partes que se podem perguntar juntas (as três falhas de um lado, os três blocos do outro). Um grupo com menos de três partes não se pergunta.
- `"$toca": "Toca onde se faz isto"`: a frase que vem antes do nome, quando «Toca em…» não chega.
- `"$nome": "Que parte do dia tem o «?»"`: a pergunta para dizer o nome.

O ponto marca a coisa toda: põe-no no meio dela e nunca onde duas se tocam. Vidro vazio só se vê sobre um fundo escuro.

## Aprovação
Aprova só a figura que porias num manual: reconhece-se logo, está bonita, os pontos caem onde devem. Se não estiver boa, refaz. No fim corre `node ferramentas/figuras.mjs` (junta e confere).
