# A voz gravada

A voz da app é gravada antes e vai com ela. O iPhone só toca o ficheiro: não depende de um servidor, da internet, nem das vozes que o aparelho tem.

## De onde vem

| Peça | O que faz | Licença |
|---|---|---|
| [Chatterbox Multilingual pt-PT](https://huggingface.co/ResembleAI/Chatterbox-Multilingual-pt-pt) | lê o texto com sotaque de Portugal | MIT |
| [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), voz `bf_emma` | dá o timbre | Apache 2.0 |
| Kokoro-82M, vozes `af_heart` e `am_fenrir` | leem o inglês | Apache 2.0 |
| [Piper](https://huggingface.co/rhasspy/piper-voices/tree/main/fr/fr_FR/siwis/medium), voz `siwis` | lê o francês | CC BY 4.0 |
| [Parakeet](https://huggingface.co/istupakov/parakeet-tdt-0.6b-v3-onnx) e [Whisper turbo](https://huggingface.co/deepdml/faster-whisper-large-v3-turbo-ct2) | ouvem as gravações, para saber se saíram bem: o primeiro ouve todas, o segundo só as que deixam dúvidas | CC BY 4.0 e MIT |

A voz portuguesa é feita por computador e não imita ninguém. O som leva a marca inaudível do Chatterbox, que diz isso mesmo; não a tires. A francesa foi treinada com gravações feitas de propósito para isso.

`voz.safetensors` é a mistura das duas: a pronúncia vem da voz de origem do Chatterbox e o timbre da `bf_emma`. Se a pronúncia for tirada de uma gravação da `bf_emma`, perde-se o sotaque de Portugal.

## Gravar

```bash
bash ferramentas/voz/instala.sh modelos                    # programas e modelos, 5,5 GB; Python 3.12
python ferramentas/voz/grava.py frases.json gravadas --modelos modelos
```

`frases.json` é uma lista de `{ "k": chave, "t": texto por extenso, "max": segundos }` (`max` só nos vídeos). Se a voz tropeça numa frase, junta-se `"diz"`: o mesmo texto com mais pausas («xis, i, i» em vez de «xis i i»). O texto por extenso sai de `ferramentas/extenso.mjs`, que passa «753» a «setecentos e cinquenta e três».

Em baixo está de onde vem cada `frases.json`. Cada frase grava-se até quatro vezes e fica a melhor. A nota soma as palavras que os reconhecedores ouviram mal, o sotaque, a duração e a velocidade; 0 é sem defeitos. Precisa de 11 GB de memória. Num processador com contas em bf16 (Intel com AMX, ARM Neoverse N2) grava 9 a 13 letras por segundo; nos outros, menos de metade.

## Juntar a um vídeo

```bash
node ferramentas/filmar.mjs roma                           # o vídeo só com música
node ferramentas/narrar.mjs <vídeos só com música> gravadas
```

O `narrar.mjs` baixa a música enquanto a voz fala, acerta o volume e escreve nas legendas o segundo em que começa cada palavra.

## Lições e exercícios

```bash
node ferramentas/voz/recolhe.mjs tudo.json                 # abre a app e apanha tudo o que ela lê
node ferramentas/voz/lista.mjs tudo.json lista             # o que há para gravar: lista/pt.json e lista/est.json
python ferramentas/voz/grava.py lista/pt.json pt --modelos modelos
python ferramentas/voz/estrangeiras.py lista/est.json est --modelos modelos
python ferramentas/voz/pacotes.py lista --pt pt --est est  # media/voz/
python ferramentas/voz/confere.py lista --modelos modelos  # ouve os ficheiros já montados; --ouve .15 ouve só uma parte
node ferramentas/ficheiros.mjs
node testes/gravada.mjs
```

Em `media/voz/` fica um `.mp3` por unidade e um índice por ano. O `app/nucleo/gravada.js` vai buscar só as frases de que precisa, junta-as e toca-as; a chave de cada frase sai do que se diz (`app/nucleo/frases.js`).

**Se mudares um texto, a frase nova não está gravada.** Essa leitura passa toda para a voz do aparelho, até a gravares. O `recolhe.mjs` diz no fim quantas faltam. Para gravar só essas, tira de `lista/pt.json` e de `lista/est.json` as que já tens, e depois junta-as ao que já existe:

```bash
python ferramentas/voz/pacotes.py lista --velho media/voz --pt pt --est est --saida nova
```

Com `--velho`, o som das frases que já lá estavam copia-se tal como está, as que já não se dizem saem, e os ficheiros onde nada mudou ficam iguais, byte por byte: o iPhone não os descarrega outra vez. No fim, troca `media/voz` pela pasta nova. O `pacotes.py` aceita várias pastas de gravações e escolhe a melhor de cada texto.

**O que a app inventa na hora também está gravado.** Com a voz ligada, as perguntas saem de uma lista certa: 8 de cada tipo no treino infinito, 60 de cada tema de contas (todas, nas tabuadas e nas divisões) e 4 de cada modelo de problema. São as `GRAVADAS` de `infinito.js`, `contas.js` e `problemas.js`; se as aumentares, grava as que faltam. Com a voz desligada são ao acaso, sem fim. O som fica em ficheiros à parte, que só se descarregam quando fazem falta: `<unidade>.inf.mp3`, `contas/<tema>.mp3`, `problemas/<modelo>.mp3`, para as palavras tocadas num texto, `<unidade>.ler.mp3` e, para o «Tenho uma dúvida», `<unidade>.duv.mp3`.

As palavras em inglês e em francês têm vozes próprias. Não uses as britânicas do Kokoro, que dizem «meat» como «mate», nem a francesa dele, que troca «s» por «z»: foram ouvidas com as mesmas palavras e acertam muito menos. Numa frase com duas línguas, a voz portuguesa diz «pato» no lugar da palavra estrangeira, e o `pacotes.py` corta-o e põe lá a outra voz. Numa lista comprida, algum bocado português pode não sair limpo em nenhuma gravação: o `pacotes.py` escreve esses em `lista/bocados.json`. Grava-os à parte, como se fossem frases, e junta essa pasta ao `--pt`.
