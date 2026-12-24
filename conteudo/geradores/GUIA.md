# Geradores do treino infinito

O treino infinito é a última etapa de cada unidade: perguntas novas sem fim, com resolução. O motor (`app/nucleo/infinito.js`) já tira perguntas das figuras da teoria, dos objetos 3D e das palavras. Os geradores juntam o que é próprio da matéria: contas, leituras de figuras com valores novos, frases novas.

## Onde e como

Um ficheiro por ano e disciplina, `conteudo/geradores/7-mat.js`, inscrito em `conteudo/geradores.js`:

```js
import { num, par, fr, sup, passos, certo, mdc, mmc, euros, plural } from '../../app/nucleo/dado.js';

export default {
  equacoes: [                                             // id da unidade no plano
    { n: 1, g(s) {                                        // n: nível 1 a 3
      const a = s.int(2, 6), x = s.int(1, 9), b = s.int(1, 9);
      return { tipo: 'num', q: 'Quanto vale x para a balança ficar em equilíbrio?',
        visual: { v: 'balanca', esq: `${a}x + ${b}`, dir: String(a * x + b) }, certa: x,
        porque: `Tira o mesmo dos dois pratos e depois reparte.\n${passos(`${a}x = ${a * x} | subtrai ${b}`, `x = ${x} | divide por ${a}`)}` };
    } },
  ],
};
```

O exercício é igual aos das unidades (`conteudo/GUIA.md`: tipos, campos, figuras), sem `n`.

- **`s`** faz todos os sorteios (nunca `Math.random`): `s.int(a, b)`, `s.um(lista)`, `s.varios(lista, n)`, `s.baralha(lista)`, `s.sim(0.3)`, e `...s.mc(certa, [erradas], n = 4)`, que dá `tipo:'mc'`, `ops` e `certa` já baralhados e sem repetidas.
- **Números** à portuguesa: `num(-3.5)` → `−3,5`; `par(-3)` → `(−3)`; `fr(6, 8)` → `{3/4}`; `sup(4)` → `⁴`; `euros(4.5)`; `certo(0.1 + 0.2)` tira o lixo das vírgulas.
- **`passos('4x = 16 | subtrai 1', 'x = 4 | divide por 4')`** escreve a resolução, uma linha de cálculo de cada vez; a nota depois de `|` é opcional.

## O que cada unidade precisa

- 5 a 9 geradores, com os três níveis (nível 1 é a porta de entrada; o 3 junta duas etapas ou dá uma situação).
- Pelo menos 3 tipos de exercício diferentes; `mc` em menos de metade.
- **Figuras em mais de metade.** A figura muda com os números (reta, balança, relógio, tabela, gráfico, mapa, proveta…). A lista está em `conteudo/GUIA.md` e os exemplos em `testes/exemplos/*.js`. A figura mostra a situação, nunca a resposta.
- **Variedade**: em Matemática e Físico-Química, dezenas de números possíveis; nas línguas e em História, um banco no cimo do ficheiro com 20 ou mais entradas por gerador (frases, verbos, factos), cada uma com o que é preciso para a explicação.
- As erradas são **erros que se fazem mesmo** (trocar o sinal, esquecer o transporte, confundir as unidades), não números ao calhas.
- A explicação diz a regra numa frase e mostra os passos com aqueles números. 6 a 55 palavras. Nunca «porque sim» nem «vê a lição».
- Só matéria da unidade: lê primeiro a `licao` e os `exercicios` dela e usa as mesmas palavras, a mesma maneira de resolver e as mesmas convenções.
- Contas exatas: sem dízimas infinitas nem resultados estranhos; confere arredondamentos. No 3.º ano não há negativos nem frações no teclado.
- 3.º ano: frases curtas, uma pergunta de cada vez, nada de pressa nem de notas. 7.º ano: tom direto, como num teste.
- Português de Portugal, sem emojis, sem nomes de pessoas reais. Frases escritas por ti, nunca copiadas de manuais.

## Verificar

    UNID=7/mat/equacoes N=300 node --test testes/infinito.test.mjs             # estrutura, respostas, variedade (0 falhas)
    node testes/figuras.mjs --geradores 7/mat/equacoes --fotos <pasta>          # folhas com pergunta, figura, resposta e explicação
    node testes/exercicios.mjs 7 390 --infinito --vezes 2 mat/equacoes          # responde no ecrã do telemóvel

Vê sempre as folhas: refaz de cabeça duas contas por gerador e confirma que a figura bate certo com a pergunta e com a resposta.
