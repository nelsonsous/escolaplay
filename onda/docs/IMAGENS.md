# Imagens na IA Livre: plano e números (protótipo de 2026-12-07)

O motor de texto (`ia/qwen.onda`, Qwen3.5-9B) não desenha: é um modelo só de texto. Para gerar imagens é preciso um modelo de difusão à parte. Este protótipo já funciona na janela. Escreve-se "um farol ao pôr do sol, aguarela" e carrega-se em **Imagem**: o Qwen passa a descrição para inglês e a imagem aparece na conversa. Tudo corre no Mac e nada sai da máquina; a única exceção é a primeira utilização, que descarrega o modelo.

## O que foi feito

| Peça | O quê |
|---|---|
| `ia/imagem.py` | O gerador: linha de comandos (`python3 ia/imagem.py "texto" -o x.png [--modelo sd-turbo] [--bits 8] [--base x.png --forca 0.55]`) e servidor (`--servidor`, JSON por linha) para a janela. Tem dois modelos (SDXL-Turbo e SD-Turbo) e recarrega quando o pedido muda de modelo ou de bits. Descarrega o modelo à 1.ª vez (com retoma). Escreve o PNG só com o `zlib`. |
| `ia/difusao/` | O SDXL/SD em MLX: o exemplo `stable_diffusion` do mlx-examples da Apple (licença MIT, em `LICENSE`). Muda o seguinte: sem `huggingface_hub`/`regex`/`numpy`/`Pillow` (só precisa do `mlx`); o tokenizador do CLIP com os bytes UTF-8 certos (acentos, € e emojis) e cortado nos 77 tokens; pesos em float16; VAE fp16-fix; aceita a configuração do SD-Turbo. |
| `ia/janela.py` + `janela.html` | O botão **Imagem** ao lado de Enviar, e no topo a escolha **Imagens: SDXL-Turbo / SD-Turbo · 4 / 8 / 16 bits**, que fica guardada como a do texto. Com o Qwen ligado, o botão (ou `/imagem …`) pede ao Qwen que use a ferramenta `imagem`; sem o Qwen, o texto vai direto para o gerador. A janela mostra um quadro com o estado (a descarregar / a carregar / passo 1 de 2) e depois a imagem com a legenda. As imagens ficam em `~/Pictures/IA Livre` (`ONDA_IA_IMAGENS`) e são servidas só com a chave. O gerador arranca no 1.º pedido e sai sozinho ao fim de 5 min parado, para devolver a memória. |

## Editar imagens e modo anónimo

- **Editar:** o **＋** ao lado da caixa carrega uma imagem tua, e o **Editar** debaixo de cada imagem usa-a como base. Depois escreve-se a mudança ("à noite, com neve", "pintura a aguarela") e escolhe-se quanto pode mudar: pouco, médio ou muito (força 0,35 / 0,55 / 0,75).
  - O que faz: é o img2img do SDXL/SD. Mantém a composição e as cores e muda o estilo, a luz e os pormenores. Não faz edições precisas ("tira o carro"): para isso era preciso outro modelo (InstructPix2Pix, FLUX Kontext).
  - A página reduz a imagem (lado maior 512, lados múltiplos de 64, corte ao centro) e manda-a em RGB. A janela guarda-a como PNG, só na memória.
  - O Qwen passa a mudança para inglês. Se a imagem foi feita na conversa, recebe também a descrição dela, para a manter: "pintura a aguarela" sobre "wooden house in snow at night with lit window" deu "…, watercolor painting style", e a casa ficou.
  - Tempos: 1,8–2,5 s no gerador quando há memória livre (SDXL-Turbo, 512×384 ou 512²; SD-Turbo 1,8 s). Com o Qwen e o Mac em swap, 10–13 s.
- **Modo anónimo** (o interruptor no topo): as imagens feitas não se gravam em `~/Pictures/IA Livre` e ficam só na memória até à conversa nova. Agora é a janela que grava as imagens: o gerador devolve o PNG pelo stdout e nunca escreve no disco. Testado: no modo anónimo não aparece nenhum ficheiro, e a conversa nova apaga-as da memória.
  - A conversa nunca se gravou: está só na memória da janela e do motor.
  - As respostas vão com `Cache-Control: no-store`, para o Chrome não as guardar na cache.
  - Fica no perfil do Chrome da app o endereço local (127.0.0.1, com a chave) e as preferências (Pensar, Anónimo, modelo de imagem).
  - O swap do macOS é cifrado.

## A escolha do modelo (Mac de 16 GB, M1 Pro)

| Modelo | Memória | Tempo por imagem 512² | Qualidade | Decisão |
|---|---|---|---|---|
| **SDXL-Turbo**, 4 bits + VAE fp16 | **~5 GB no pico**, 2,7 GB carregado | **1,5–1,8 s** (medido) | boa, 2 passos | **por omissão** |
| **RealVisXL V5.0 Lightning** (SDXL da comunidade), 4 bits | **~8,5 GB no pico** | **12,5 s** a 1024² (medido) | a melhor das três, fotográfica; o autor diz que faz "sfw e nsfw" | na escolha: para quando se quer qualidade ou sem filtro |
| **SD-Turbo** (SD 2.1), 4 bits | **~4 GB no pico** | **0,8 s** (medido) | pior (mãos, texto, composição) | na escolha; reserva para Macs de 8 GB |
| SDXL-Turbo, float16 + VAE fp32 (o exemplo tal como vem) | 11,6 GB no pico | 9,7 s → 44 s (entra em swap) | igual | não cabe ao lado do Qwen |
| FLUX.1-schnell a 4 bits (12 mil milhões + T5-XXL) | ~9–10 GB (estimativa) | ~30–60 s (estimativa) | a melhor, escreve texto | só sem o Qwen carregado |

## Números medidos (M1 Pro, 16 GB, MLX 0.31.2, 512×512, a quente)

| Modelo | Bits | Carregar | Por imagem | Pico do MLX | Pegada do processo |
|---|---|---|---|---|---|
| SDXL-Turbo (2 passos) | 4 | 1,55 s | 1,65 s | 5,03 GB | 4,77 GB |
| SDXL-Turbo | 8 | — | 1,89 s | 6,2 GB | 5,94 GB |
| SDXL-Turbo | 16 | 2,39 s | 2,09 s | 8,97 GB | 8,05 GB |
| RealVisXL Lightning (5 passos, 1024²) | 4 | 1,55 s | 12,4–12,8 s | 7,31 GB | 8,47 GB |
| SD-Turbo (1 passo) | 4 | 0,62 s | 0,83 s | 4,09 GB | 3,53 GB |
| SD-Turbo | 8 | — | 0,89 s | 4,26 GB | 3,86 GB |
| SD-Turbo | 16 | — | 0,82 s | 4,91 GB | 4,62 GB |

- **Download:** SDXL-Turbo 7,1 GB (UNet 5,1 GB, CLIP-G 1,4, CLIP-L 0,25, VAE fp16-fix 0,33), ~2 min aqui; no disco ficam 6,6 GB em `onda/.ia-modelos/stabilityai_sdxl-turbo`. SD-Turbo: ~2,6 GB em `onda/.ia-modelos/stabilityai_sd-turbo`.
- **SDXL-Turbo por partes:** texto 0,05 s, cada passo da UNet ~0,45 s e o VAE 0,4–0,6 s. A 1.ª imagem de cada processo leva 2,7–3,4 s porque compila os kernels.
- **4 vs 8 vs 16 bits:** as imagens ficam quase iguais; a 4 bits é a mais rápida e a que gasta menos.

Três acertos fizeram a diferença:

1. **VAE em float16.** O VAE original do SDXL dá NaN em float16 (testado). O `madebyollin/sdxl-vae-fp16-fix` (MIT) tem a mesma arquitetura com os pesos acertados. O pico a descodificar desce de +5 GB para +2,4 GB e o tempo de 1,5 s para 0,4 s, com a imagem igual à do VAE em float32.
2. **Sem a cache de buffers do MLX** (`mx.set_cache_limit(0)`). Com a cache, o processo chegava aos 11 GB mesmo com só 5 GB em uso; sem ela fica nos ~5 GB e até é mais rápido.
3. **UNet a 4 bits:** os pesos descem de 6,6 GB para 2,7 GB e a imagem quase não muda.

## Um modelo sem filtro: o RealVisXL V5.0 Lightning

O SDXL-Turbo e o SD-Turbo foram treinados pela Stability com dados filtrados, e seguem mal pedidos complicados. O `SG161222/RealVisXL_V5.0_Lightning` (licença openrail++) é um SDXL afinado pela comunidade: fotorealista, e o autor diz que faz imagens sfw e nsfw. Tem a mesma arquitetura, por isso corre no mesmo código (`'realvis'` no `imagem.py`). Usa os pesos fp16 do repositório e o VAE fp16-fix, porque o VAE dele é o do SDXL e dá NaN em fp16.

- **Download:** 6,6 GB (UNet 4,8 GB), para `onda/.ia-modelos/SG161222_RealVisXL_V5.0_Lightning`.
- **Definições:** 5 passos sem CFG (o autor recomenda CFG 1–2) e 1024×1024. Abaixo de 1024 perde muito, porque foi treinado nesse tamanho. Por isso uma base de 512 a editar é ampliada para o dobro antes.
- **Medido:** 12,4–12,8 s por imagem sozinho (2,05 s por passo e 2,1 s de VAE). Na janela, com o Qwen carregado, a imagem levou 14,0 s. A editar uma base de 512×384 levou 11,1 s e saiu a 1024×768.
- **Memória:** 7,3 GB no pico do MLX e 8,5 GB de pegada. Com o Qwen (~6 GB) fica nos ~14,5 GB, à justa nos 16 GB: com outras apps abertas vai para o swap.
- **Qualidade:** comparado com o SDXL-Turbo, nos mesmos pedidos e com a mesma semente, tem mais pormenor e uma luz mais natural, e segue melhor o pedido (o elétrico amarelo, a pescadora da Nazaré com as falésias).

## O Qwen passa a descrição para inglês

O CLIP só percebe bem inglês: "elétrico amarelo de Lisboa" deu uma rua sem o elétrico. Por isso a janela dá ao Qwen uma ferramenta `imagem(descricao)`, ao lado das da internet (`ia/net.py`). A descrição da ferramenta pede o texto em inglês, concreto e visual, com até 30 palavras. Exemplos do Qwen 9B:

| Pedido | O que o Qwen mandou ao gerador |
|---|---|
| um gato preto a dormir à janela ao sol | black cat sleeping on a windowsill in sunlight, photograph |
| a Torre de Belém ao pôr do sol | Belém Tower at sunset, photograph |
| um elétrico amarelo de Lisboa | a yellow Lisbon tram on a cobblestone street at sunset, photo (o elétrico já aparece) |

O gerador devolve ao Qwen "Feito: a imagem já está à vista… responde só com uma frase curta", para ele não repetir a imagem nem pôr ligações ou fontes.

**Tempos de ponta a ponta, com o Qwen livre9 e o SDXL-Turbo a 4 bits:**

- O Qwen leva ~7,4 s a escrever a chamada da ferramenta (a maior parte do tempo).
- Do clique à imagem: ~11 s em regra, 19,7 s a frio (com o gerador a arrancar).
- A frase final do Qwen chega 6–9 s depois da imagem.
- Sem o Qwen (ou sem a tradução), a imagem sai em ~2 s.

**Memória com os dois juntos:** Qwen ~5,8–6 GB + gerador 2,7 GB parado (~5 GB a gerar) = ~8,5 GB parado e ~11 GB no pico. Cabe nos 16 GB, mas este Mac tinha ~13 GB de swap ocupados por outras apps. Numa das vezes o macOS tirou os pesos da memória entre duas imagens e o gerador levou 13,2 s em vez de ~2 s. Para isso, o gerador passou a prender os pesos na memória (`mx.set_wired_limit`, como no mlx-lm). Corre sem erros, mas ainda não se mediu se acaba com estes atrasos.

## Motor: biblioteca agora, Onda depois

Começou-se pelo MLX porque já estava instalado, porque é da Apple e corre na GPU por Metal, e porque dá uma referência certa para comparar. Passar o motor para a Onda (como o LLM, com kernels MSL pela ponte H) é outro trabalho. O LLM a um token de cada vez é limitado pela memória (produto matriz-vetor, que a Onda já faz na GPU). A difusão é limitada pelo cálculo e precisa de kernels novos:

1. produto de matrizes em float16 com `simdgroup_matrix` (a peça de que tudo depende);
2. convolução 3×3 sem im2col (o im2col do VAE a 512² chegava a 2,4 GB);
3. GroupNorm, SiLU/GELU, upsample e atenção com 256 a 4096 tokens (ao estilo flash).

Ordem proposta, comparando sempre com o MLX ao bit (como o Gq contra o Qe):

1. o VAE (só convoluções e uma atenção);
2. os dois CLIP (transformadores como os do Qwen);
3. a UNet.

Objetivo inicial: chegar a 1,5–2× o tempo do MLX (≤ 1 s por passo).

## Próximos passos

1. Medir se o `set_wired_limit` acaba com os atrasos de swap (várias imagens seguidas com o Qwen carregado).
2. Encurtar a tradução: o Qwen leva ~7 s a escrever a chamada. Hipóteses: pensamento desligado para este pedido, ou uma instrução curta só de tradução em vez da volta pela ferramenta.
3. Imagens não quadradas (o `text_time` do SDXL está fixo em 512×512).
4. O motor em Onda, pela ordem de cima.

## Requisitos e licenças

- O gerador precisa de um `python3` com o `mlx`. Por omissão usa o `/opt/homebrew/bin/python3`; o `ONDA_IA_PYTHON` muda isto. A janela continua só com a biblioteca padrão do Python do macOS. Sem o `mlx`, a janela mostra o erro e diz como instalar.
- Variáveis: `ONDA_IA_IMAGEM_MODELO` (`sdxl-turbo` ou `sd-turbo`), `ONDA_IA_IMAGEM_BITS` (4, 8 ou 16) e `ONDA_IA_IMAGEM_ESPERA` (segundos parado antes de sair, 300). A escolha na janela sobrepõe-se a estas.
- O MLX/Metal não corre dentro do sandbox do Claude Code.
- RealVisXL: openrail++ (o autor, SG161222).
- **Sem filtro de conteúdo no código:** o `ia/difusao/` não tem o "safety checker" do diffusers, que tapa de preto as imagens que acha impróprias, e o Qwen (heretic) não recusa. Os únicos limites vêm do treino dos modelos: o SD-Turbo (base SD 2.1) foi treinado com um filtro forte de nudez, e o SDXL com um mais leve.
- SDXL-Turbo e SD-Turbo: Stability AI Community License (uso pessoal livre). VAE fp16-fix: MIT. Código MLX: MIT (Apple).
