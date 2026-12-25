# A voz gravada

A voz da app é gravada antes e vai com ela. O iPhone só toca o ficheiro: não depende de um servidor, da internet, nem das vozes que o aparelho tem.

## De onde vem

| Peça | O que faz | Licença |
|---|---|---|
| [Chatterbox Multilingual pt-PT](https://huggingface.co/ResembleAI/Chatterbox-Multilingual-pt-pt) | lê o texto com sotaque de Portugal | MIT |
| [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), voz `bf_emma` | dá o timbre | Apache 2.0 |
| [Parakeet](https://huggingface.co/istupakov/parakeet-tdt-0.6b-v3-onnx) e [Whisper turbo](https://huggingface.co/deepdml/faster-whisper-large-v3-turbo-ct2) | ouvem cada gravação, para saber se saiu bem | CC BY 4.0 e MIT |

As duas vozes são feitas por computador: nenhuma imita uma pessoa. O som leva a marca inaudível do Chatterbox, que diz isso mesmo; não a tires.

`voz.safetensors` é a mistura das duas: a pronúncia vem da voz de origem do Chatterbox e o timbre da `bf_emma`. Se a pronúncia for tirada de uma gravação da `bf_emma`, perde-se o sotaque de Portugal.

## Gravar

```bash
bash ferramentas/voz/instala.sh modelos                    # programas e modelos, 5,5 GB; Python 3.12
python ferramentas/voz/grava.py frases.json gravadas --modelos modelos
```

`frases.json` é uma lista de `{ "k": chave, "t": texto por extenso, "max": segundos }` (`max` só nos vídeos). O texto por extenso sai de `ferramentas/extenso.mjs`, que passa «753» a «setecentos e cinquenta e três».

Cada frase grava-se até quatro vezes e fica a melhor. A nota soma as palavras que os reconhecedores ouviram mal, o sotaque, a duração e a velocidade; 0 é sem defeitos. Precisa de 11 GB de memória. Num processador com contas em bf16 (Intel com AMX, ARM Neoverse N2) grava 9 a 13 letras por segundo; nos outros, menos de metade.

## Juntar a um vídeo

```bash
node ferramentas/filmar.mjs roma                           # o vídeo só com música
node ferramentas/narrar.mjs <vídeos só com música> gravadas
```

O `narrar.mjs` baixa a música enquanto a voz fala, acerta o volume e escreve nas legendas o segundo em que começa cada palavra.
