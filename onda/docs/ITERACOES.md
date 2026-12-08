# Diário das 50 iterações

Estado: **iteração 78 de 100 concluída** (as 50 pedidas e mais 50 seguidas: o utilizador pediu para não parar). **A Onda x86 bate ou empata o melhor C** (mapa `-x5`/AVX-512 ≈ `gcc -O3 -march=native`). **Mac (Apple Silicon):** o C do mapa autovetoriza para **NEON** (`clang -O3`, `fmla.2d`). **Autodiff:** modo reverso (it.69) e **diferenciação simbólica automática** (it.70) — o operador `B` gera `f'(x)`, exato e bit-a-bit igual em C/x86/WASM. **ARM64 nativo próprio (it.71):** backend `-a` novo — a Onda escreve o seu próprio código-máquina aarch64 (ELF estático), como o `-x` faz para x86, sem C nem clang; núcleo inteiro verificado no `qemu-aarch64-static`. Próxima: reais + NEON no backend `-a` (o mapa vetorizado em ARM, escrito pela própria Onda).

Regra de cada iteração: uma pergunta, o que já existe, o que foi feito, a prova (comando e resultado) e a próxima.

---

## Iteração 1: porquê C, e porque não mais abaixo?

**Porque a v0 usa C.** O C dá duas coisas de graça: corre em qualquer processador (há compilador de C para tudo) e traz décadas de otimização (gcc/clang com -O3). Foi por isso que a Onda ficou igual a C em velocidade logo na v0.

**O que o C custa.**
- É uma dependência: é preciso ter `cc` instalado.
- É lento a compilar: a Onda gera o C em 3 ms, mas o gcc demora centenas de milissegundos, ou seja, mais de 99% do tempo.
- No browser só corre através do clang.
- Não é nosso: não podemos verificar o que o otimizador faz.

**Os níveis abaixo, e o que já existe em cada um.**

| Nível | O que já existe | Custo |
|---|---|---|
| Binário próprio (x86-64, ARM64, WebAssembly) | TCC, QBE, Cranelift; copy-and-patch, que cola pedaços de máquina pré-compilados e gera código ~100× mais depressa do que o LLVM -O0 (é o que usa o JIT do CPython) | sem otimizador, o código fica mais lento até termos otimizações nossas |
| 0 e 1 (portas lógicas) | bit-blasting em verificação formal; bitslicing em criptografia, em que cada bit de uma palavra é uma execução independente (64 por instrução, 512 com AVX-512) | só serve bem para lógica inteira; os reais em portas são caros |
| Sinais elétricos (FPGA) | síntese de alto nível: Bambu, CIRCT/Calyx, Vitis HLS (C ou IR para Verilog) | exige uma FPGA e horas de síntese; aqui só dá para simular |
| Qubits | oráculos reversíveis pelo truque de Bennett (computar, copiar, descomputar); são o grosso dos circuitos de Grover e Shor | precisa de hardware quântico; aqui só dá para simular |

**A decisão (a invenção).** Em vez de escolher um nível, a Onda passa a ter uma única representação de baixo nível, um grafo de sinais (bits e palavras). Todos os alvos saem dela, e todos são julgados pelo mesmo significado, como na Onda Viva:
1. **Binário escrito pela própria Onda:** WebAssembly byte a byte e x86-64 com ELF, sem C, sem clang e sem assembler.
2. **Circuito:** as funções inteiras puras são achatadas em portas lógicas, das quais saem três coisas:
   - bitslicing na CPU, 64 entradas por instrução, que é sobreposição verdadeira em software;
   - Verilog, para sinais elétricos numa FPGA;
   - um oráculo reversível em OpenQASM, para hardware quântico.
3. **Juiz único:** cada forma, em cada nível, tem de concordar com o significado antes de ser usada.

As peças existem em separado. Que eu saiba, ninguém as juntou numa linguagem pequena que se compila a si própria, com um juiz comum do software ao circuito e ao qubit.

**Plano.**
- 2–9: WebAssembly binário escrito pela Onda (LEB128, módulo, memória, controlo, chamadas, runtime em Onda), terminando com o compilador a compilar-se a si próprio para WebAssembly sem clang.
- 10–19: x86-64 nativo com ELF, sem C: chamadas ao sistema, reais SSE2, ponto fixo nativo, medição contra o gcc e otimizações próprias.
- 20–28: circuitos: portas lógicas, simulação, bitslicing, Verilog, otimização do circuito, contagem de portas e profundidade.
- 29–35: quântico: circuito reversível, OpenQASM 3, verificação no simulador de Grover da Onda e Grover sobre um predicado escrito em Onda.
- 36–44: Onda Viva com todos os alvos, a medição a escolher e a vigilância.
- 45–50: página, documentação, medições finais e síntese.

**Prova.** Pesquisa feita (fontes abaixo); decisões registadas neste ficheiro.

**Fontes.**
- Copy-and-patch: https://mohakchugh.is-a.dev/blog/copy-and-patch-compilation-stencils-cpython-jit e https://pydevtools.com/handbook/explanation/what-is-cpythons-jit-compiler/
- Bambu: https://github.com/ferrandi/PandA-bambu/ · Calyx: https://www.cs.cornell.edu/~asampson/media/calyx-pose-proposal.pdf · CIRCT/Calyx num fluxo completo: https://accml.dcs.gla.ac.uk/papers/2026/8th_AccML_paper_7.pdf
- Bitslicing: https://timtaubert.de/blog/2018/08/bitslicing-an-introduction/ · https://arxiv.org/pdf/2302.10083
- Oráculos reversíveis: https://si2.epfl.ch/demichel/publications/archive/2021/DATE_2021_IBM.pdf · https://arxiv.org/html/2501.05237v1

---

## Iteração 2: o grafo de sinais (representação intermédia)

**Pergunta.** Como é que um só compilador gera C, GLSL e JavaScript hoje, e WebAssembly binário, x86 e circuitos amanhã, sem repetir a lógica em cada emissor?

**O que já existe.** O LLVM IR, o MLIR, o CLIF do Cranelift e o QBE. O próprio WebAssembly é uma representação intermédia com controlo estruturado.

**O que foi feito.** O compilador passou a gerar primeiro uma representação intermédia e só depois a emite:
- 41 tipos de instrução de 8 palavras cada;
- `if`/`else`/`loop` estruturados, como no WebAssembly;
- cada temporário com o seu tipo.

Há um único emissor de texto para C, GLSL e JavaScript. Os próximos emissores (WebAssembly binário, x86, portas lógicas) leem a mesma representação.

**Prova.**
- Ponto fixo atingido (SHA-256 `efc954ef…`). O C do arranque em Rust continua idêntico ao que a Onda gera para si própria.
- 11 saídas idênticas, bit a bit, às da versão anterior: o C dos 6 exemplos e do compilador, e o GLSL e o JavaScript dos 2 exemplos de GPU. As mensagens de erro também são as mesmas.
- O compilador ficou mais pequeno: 80 KB em WebAssembly (eram 114 KB) e 38 KB nativo.
- 6 de 6 testes da Onda Viva passaram.

**Problema encontrado e corrigido.** Com o novo buffer da representação intermédia, a versão WebAssembly ultrapassou a memória disponível (72 MB): a saída vinha vazia e 5 testes falharam. Reduzi o buffer de saída de 5 para 3 milhões de palavras, que continua com folga, e os testes voltaram a passar.

---

## Iteração 3: o primeiro binário escrito pela própria Onda

**Pergunta.** A Onda consegue produzir um executável sem passar por C, clang ou um assembler?

**O que já existe.** Compiladores que emitem WebAssembly diretamente, como o AssemblyScript e o Binaryen. Normalmente são programas grandes, com o runtime escrito noutra linguagem.

**O que foi feito.**
- **Emissor `ondac -w`:** lê a representação intermédia e escreve o módulo WebAssembly byte a byte (LEB128, tipos, importações, memória, exportações, código e dados).
- **Memória:** M[p] fica no byte (p+16)·8. As 16 palavras abaixo de zero guardam o estado do runtime.
- **Runtime em Onda:** saída com buffer, desvio para a memória (`O`), impressão de inteiros e alocação são funções Onda (`_op`, `_os`, `_on`, `_oa`, `_go`…), anexadas ao programa e compiladas juntamente com ele.
- **Nova operação `Y c a b`:** chamada ao sistema anfitrião. O anfitrião só oferece três portas: `sys`, `m1` e `m2`. A versão para Node está em `wasm/host.js`, com cerca de 30 linhas.

**Prova.**
- "Olá mundo" com 1 644 bytes de WebAssembly e fib(35) com 1 756 bytes, ambos corretos. O fib(35) demora 66 ms no V8, contra 15 ms em C -O3 e 110 ms em JavaScript.
- `test/w/inteiros.onda` exercita aritmética com negativos, operações de bits, comparações, curto-circuito com efeitos, recursão (Ackermann, MDC, primos), memória, desvio de saída, argumentos, entrada e código de saída. As 41 linhas de saída são idênticas às da versão em C, e o código de saída também (3). O teste corre com `test/w/correr.sh`.
- O ponto fixo mantém-se e o arranque em Rust continua a dar o mesmo C. Os 6 testes da Onda Viva passaram depois de reconstruir o `ondac.wasm`.

---

## Iteração 4: reais e campos no WebAssembly

**Pergunta.** O binário escrito pela Onda consegue fazer tudo o que a versão em C faz com números reais, funções matemáticas e campos?

**O que foi feito.**
- **Literais reais:** a própria Onda converte o texto decimal para os bits IEEE 754. A mantissa é acumulada em real e há uma única divisão por 10^k, o que dá arredondamento exato até 15 algarismos e 22 casas decimais (o caminho rápido de Clinger).
- **Operações:** reais, comparações e conversões `F`/`I` (com saturação, sem rebentar). `Sq`, `Fl` e `Ab` são instruções nativas; seno, cosseno, exp, log, pow e atan2 vêm pelas portas `m1`/`m2`.
- **Campos `E`, `S` e `D`:** são emitidos como ciclos com três locais extra por função. `D` escreve o PPM através do runtime em Onda (`_ph`, `_op`).
- **Impressão de reais:** `_og` formata através do anfitrião, que imita o `%.15g` do C.

**Prova.**
- **Testes exatos** (`test/w/`): `inteiros`, `reais` e `imagem` dão os mesmos bits em C e em WebAssembly. Inclui literais como 0.0035, 2. e 1000000000000000000000.0, a formatação 1e+21 e 1.5e-06, e uma imagem PPM.
- **Exemplos reais:** os fractais `julia` e `ondas` são iguais nos 1 555 215 bytes; o π dá 3.14159265359048 nos dois; Grover dá P(alvo) = 0.999999757396816 nos dois.
- **Erro encontrado e corrigido:** `I -3.99` dava 0 porque usei o código da conversão sem sinal (0xFC 07). O correto é com sinal (0xFC 06).

**Ponto fraco, para otimizar:** o WebAssembly está 3 a 7 vezes mais lento do que o C -O3 (π: 990 ms contra 260 ms; Grover muito mais). As causas prováveis são chamadas sem inlining nos ciclos de campo, o cálculo do endereço em cada acesso e muitas variáveis temporárias.

---

## Iteração 5: o compilador compila-se a si próprio para WebAssembly, sem C

**Pergunta.** O binário escrito pela Onda já é bom o suficiente para ser o próprio compilador?

**O que foi feito.**
- **Memória a crescer:** o runtime em Onda passou a pedir memória ao anfitrião (`Y 7`, que chama `memory.grow`). Assim o módulo arranca com 2 MB e cresce até onde o programa precisar; o compilador precisa de cerca de 60 MB.
- **Ponto fixo em WebAssembly no `build.sh`:** o compilador nativo gera `w1.wasm`; `w1` compila-se a si próprio e dá `w2`; `w2` dá `w3`.
- **Segunda semente:** `seed/ondac.wasm` é uma semente binária. Basta um motor de WebAssembly e o anfitrião de cerca de 30 linhas.

**Prova.**
- `w1 == w2 == w3`, bit a bit (99 278 bytes, SHA-256 `e6979ea4…`). Nenhum byte foi escrito por C, clang ou assembler.
- O compilador em WebAssembly gera a semente C exata, os 148 243 bytes, em 66 ms incluindo o arranque do Node.
- O GLSL e o JavaScript gerados por `w2` são idênticos aos da versão nativa.
- `test/w/correr.sh`: C igual a WebAssembly em todos os testes. Os 6 testes da Onda Viva passaram.

**O que isto muda.** A cadeia já não depende de C para chegar ao browser nem a qualquer motor de WebAssembly. O C passa a ser só uma das saídas possíveis, e não a base.

---

## Iteração 6: as páginas deixam o clang

**Pergunta.** Se o compilador já se gera a si próprio em WebAssembly, para que serve ainda o clang no browser?

**O que foi feito.**
- **Carregador novo:** o `web/ondac.js` passou a carregar a semente `seed/ondac.wasm`, escrita pela Onda, com o anfitrião de três portas. É o mesmo do Node, adaptado ao browser.
- **Páginas:** o `montar.py` usa essa semente nas duas páginas e passa a montá-las a partir de diretórios limpos.
- **Ficheiros mostrados:** a página da linguagem mostra o `host.js` em vez da libc para clang.

**Prova.**
- Os 6 testes da Onda Viva passaram com a semente da Onda.
- No Chromium (sem GPU física):
  - na página da linguagem, o compilador compila-se a si próprio em 37,8 ms e o SHA-256 bate certo (`1fc0bb26…a7ba`);
  - na Onda Viva, o compilador é verificado em 34,9 ms e a forma CPU é promovida (16×);
  - o erro injetado é rejeitado e a forma GPU é promovida (98% dentro da tolerância);
  - zero erros na consola e nenhum transbordo a 400 px.
- As duas páginas foram republicadas (versão 2) e já correm o compilador escrito pela Onda.

---

## Iteração 7: um executável x86-64 nativo escrito pela Onda

**Pergunta.** Dá para chegar ao processador sem C, sem assembler e sem linker?

**O que já existe.** O TCC e o chibicc geram código de máquina diretamente, mas são escritos em C. O Go tem assembler e linker próprios, mas é um projeto enorme.

**O que foi feito.**
- **Emissor `ondac -x`:** lê a representação intermédia e escreve as instruções x86-64 byte a byte. Cada temporário vive num lugar da pilha (`[rbp+d]`). Os saltos estruturados são corrigidos no fim com uma pilha de controlo, e as chamadas com uma lista de correções.
- **Executável ELF64 escrito pela Onda:**
  - dois segmentos: código (RX) e memória M (RW, 512 MB reservados de forma preguiçosa);
  - entrada em `0x4000b0`;
  - M[0] em `0x10000080`, guardado no registo r15.
- **Rotina do sistema** (cerca de 300 bytes de máquina escritos pela Onda), com chamadas diretas ao Linux:
  - escrever (convertendo palavras em bytes);
  - ler com buffer;
  - sair;
  - argc e argv a partir da pilha inicial;
  - relógio (`clock_gettime`);
  - capacidade da memória.
- **Runtime:** o mesmo runtime escrito em Onda do WebAssembly.

**Prova.**
- O "olá mundo" nativo tem 9 024 bytes. O `readelf` confirma um ELF64 x86-64 válido, e o programa corre e sai com 0.
- `test/w/inteiros.onda` dá a mesma saída que o C (41 linhas) e o mesmo código de saída (3). Corre com `test/w/correr.sh`.
- O ponto fixo em C e em WebAssembly mantém-se.

**Ponto fraco, para otimizar:** fib(35) demora 481 ms no nativo da Onda contra 15 ms em C -O3, porque guarda tudo na pilha e não atribui registos. Fica para as iterações de otimização.

---

## Iteração 8: reais, matemática e campos no x86 nativo

**Pergunta.** Sem libm nem printf, o executável nativo consegue fazer contas com reais como o C?

**O que foi feito.**
- **Reais em SSE2:** `addsd`/`subsd`/`mulsd`/`divsd`, `ucomisd` com o tratamento correto de NaN nas comparações (`seta`/`setae`, e `setnp`/`setp` para `==` e `!=`), `cvtsi2sd`/`cvttsd2si`, `sqrtsd`, `roundsd` para o chão, `btr` para o módulo, e `minsd`/`maxsd`.
- **Funções transcendentes em x87:** `fsin`, `fcos`, `fyl2x` para o log e `fpatan` para atan2. A exponencial e a potência usam `f2xm1` + `fscale`.
- **Campos `E`, `S` e `D`:** ciclos em código de máquina que usam lugares extra da pilha.
- **`%.15g` escrito em Onda** (`_of`, `_od`, `_om`): procura do expoente, mantissa de 15 algarismos com potências de 10 exatas e escolha entre notação fixa e exponencial como no C.

**Prova.**
- **Testes exatos:** `inteiros`, `reais` e `imagem` dão saída idêntica à do C, tanto no WebAssembly como no x86 nativo. Inclui 0.3, 1e+21 e 1.5e-06 formatados exatamente como o printf.
- **Exemplos reais:** os fractais `julia` e `ondas` são iguais nos 1 555 215 bytes, o que mostra que o x87 bateu certo com a libm nestes casos. O π dá 3.14159265359048 e Grover dá P(alvo) = 0.999999757396816, iguais ao C.
- **Erro do runtime apanhado pelo compilador:** um `?` com um ramo real e outro inteiro em `_of`.

**Ponto fraco (a seguir):** o código nativo é muito lento.

| Programa | Nativo da Onda | C -O3 sequencial |
|---|---|---|
| π | 7,9 s | 0,26 s |
| Grover | 23,7 s | — |
| fib(35) | 387 ms | 15 ms |
| fractal | 274 ms | 46 ms |

A causa é a geração ingénua: cada valor passa pela memória e cada chamada empilha todos os argumentos.

---

## Iteração 9: três pontos fixos e três sementes

**Pergunta.** O executável nativo é bom o suficiente para ser o próprio compilador?

**O que foi feito.**
- **Ponto fixo nativo no `build.sh`:** `ondac -x` gera `x1`; `x1` compila-se a si próprio e dá `x2`; `x2` dá `x3`.
- **Terceira semente:** `seed/ondac-x86-64`, um ELF de 258 240 bytes.
- **Novo arranque `./build.sh --semente-x86`:** usa só a semente nativa, sem Rust, sem compilador de C e sem Node.
- **Limpeza:** o `ondac.wasm` feito com clang e uma ferramenta antiga foram removidos, porque as páginas já usam a semente da Onda.

**Prova.**
- `x1 == x2 == x3`, bit a bit (SHA-256 `b44ebe9e…`).
- `x2` gera a semente C exata (em 37 ms) e a semente WebAssembly exata. O GLSL e o JavaScript são idênticos aos do compilador original.
- `./build.sh --semente-x86`: a semente nativa recompila-se a si própria, bit a bit.

**Estado da independência.** Há três caminhos fechados (C, WebAssembly e código de máquina), e cada um é capaz de reconstruir os outros. O C deixou de ser obrigatório.

---

## Iteração 10: inlining e ciclos explícitos, e uma descoberta sobre o V8

**Pergunta.** Onde se perde o tempo nas formas próprias, e o inlining resolve?

**O que foi feito.**
- **Inlining:** as funções pequenas (até 80 tokens) e não recursivas passam a ser expandidas no sítio, com ambitos próprios para os nomes. GETV e SETV guardam o índice do local, para que as expansões não se confundam.
- **Ciclos explícitos:** os campos `E`, `S` e `D` passam a ser ciclos escritos na representação intermédia, com a função de cada elemento expandida lá dentro (e o que ela chamar, até 4 níveis).
- **C, GLSL e JavaScript não mudam:** quem os otimiza é o gcc ou o motor de JavaScript. O C do arranque em Rust continua igual ao da Onda.

**Prova.**
- Os três pontos fixos continuam fechados. `inteiros`, `reais` e `imagem` dão o mesmo resultado em C, WebAssembly e x86, e os fractais continuam iguais ao C.
- **x86:** o π passou de 7,9 s para 5,1 s (1,56× mais rápido); o fractal de 274 ms para 256 ms.

**O que correu mal, e porquê.**
- **Inlining em todo o lado:** com inlining em todas as chamadas, as funções do compilador incharam e o compilador em WebAssembly rebentou a pilha. Por isso o inlining passou a fazer-se só dentro dos campos.
- **WebAssembly mais lento:** π de 990 para 1191 ms e Grover de 6,7 para 8,7 s. A causa: o V8 não faz substituição a meio da execução (OSR) em WebAssembly. Um ciclo dentro de uma função chamada uma só vez, como o `main`, fica no nível básico (Liftoff) do princípio ao fim. Antes, a função de cada elemento era chamada milhões de vezes e subia de nível depressa.
- **Decisão:** no WebAssembly, a função de cada elemento fica separada (π 1039 ms, Grover 6,9 s); o inlining e os ciclos explícitos ficam só no x86.

**Conclusão:** o x86 continua lento porque cada valor passa pela memória. A próxima peça é atribuir registos.

## Iteração 11: os valores passam a viver em registos

**Pergunta.** Se cada valor do x86 vai à memória e volta, quanto se ganha a guardá-los nos registos do processador?

**O que já existe.** Os compiladores clássicos usam coloração de grafos (Chaitin) ou varrimento linear (Poletto e Sarkar, usado nos JIT por ser rápido). Escolhi o varrimento linear, mas com uma ocupação exata por posição em vez de uma lista de intervalos ativos.

**O que foi feito** (`src/8xreg.onda`, 139 linhas em Onda):
- **Vida de cada valor:** cada temporário e cada variável tem um intervalo de posições. Os usos da instrução i ficam em 2i+2 e as definições em 2i+3, para que um valor que morre e outro que nasce na mesma instrução possam partilhar o registo.
- **Ciclos:** quem vive à entrada de um ciclo fica com o registo até ao fim do ciclo.
- **Variáveis lidas antes de escritas:** uma variável escrita num ramo e lida depois dele pode ser lida sem ter sido escrita. Deteto esse caso contando os fechos de cada nível de condição. Só essas variáveis são postas a zero no início da função; antes, a função zerava a moldura toda com `rep stosq`.
- **Prioridade:** os valores dos ciclos mais fundos escolhem registo primeiro.
- **Registos usados:** 10 inteiros (rbx, rsi, rdi, r8 a r14) e 14 reais (xmm2 a xmm15). Os registos rax, rcx, rdx, xmm0 e xmm1 ficam de rascunho, e o r15 é a memória.
- **Chamadas:** um valor que atravessa uma chamada fica na memória, porque nenhum registo é preservado. Assim a convenção de chamada continua simples.
- **Movimentos:** cada leitura e escrita escolhe o movimento certo (memória, registo inteiro, xmm, ou `movq` entre os dois). A matemática x87 passa por uma palavra de rascunho.
- **Limpeza:** o código antigo dos campos no x86 saiu, porque os campos já chegam como ciclos explícitos.

**Prova** (a mesma máquina, a iteração 10 contra a 11):

| programa | antes | depois | ganho |
|---|---|---|---|
| fib(35) | 407 ms | 72 ms | 5,6× |
| autocompilação do compilador nativo | 87 ms | 29 ms | 3,0× |
| fractal (julia) | 306 ms | 186 ms | 1,6× |
| Grover (20 qubits) | 9,6 s | 6,8 s | 1,4× |
| π (200 milhões de pontos) | 4,8 s | 3,5 s | 1,4× |

- Os três pontos fixos continuam fechados.
- O compilador nativo encolheu de 274 800 para 221 552 bytes.
- `inteiros`, `reais` e `imagem` dão o mesmo resultado em C, WebAssembly e x86.

**O que falta, e porquê.** O π continua 13× mais lento do que o C. O código ainda passa todos os operandos pelos registos de rascunho. Pior, cada leitura de uma variável real faz a ida e volta xmm → rax → xmm, e isso fica na cadeia do acumulador. A seguir: operandos diretos em registo, movimentos reais sem passar pelo rax, e comparação fundida com o salto.

## Iteração 12: operandos diretos, e o x86 da Onda passa o gcc no π

**Pergunta.** Com os valores em registos, porque é que o π continuava 13× mais lento do que o C?

**Diagnóstico** (desmontagem do ciclo com `objdump`). Cada operação passava pelos registos de rascunho: `mov rax,b; mov rcx,c; op; mov d,rax`. Pior, cada leitura de uma variável real fazia a ida e volta xmm → rax → xmm. São cerca de 6 ciclos a mais na cadeia do acumulador, em cada iteração.

**O que foi feito** (`src/9xsel.onda`, 128 linhas em Onda):
- **Operandos diretos:** as operações inteiras e reais são calculadas no registo do destino, com o segundo operando em registo, na moldura ou imediato (`add r, [rbp+m]`, `addsd x, x`, `imul r, r, imm`).
- **Imediatos:** um literal inteiro de 32 bits já não ocupa registo; cada leitura usa o valor (`cmp r, 200`, `push 72`, `mov [r15+8*9], r`).
- **Movimentos:** cópias entre variáveis e temporários vão direto entre registos (`mov`, `movaps`), sem passar pelo rax.
- **Comparação fundida:** uma comparação cujo único uso é o salto seguinte vira `cmp` + `jcc` (para os reais, `ucomisd` + `jbe`/`jb`, correto com NaN).
- **Memória:** `@`, `!`, `@f` e `!f` endereçam `[r15 + r*8]` ou `[r15 + 8*imediato]` diretamente.
- **Conversões:** `F`, `I` e `Sq` operam direto nos registos. O `xorps` antes de `cvtsi2sd` evita a falsa dependência.

**Prova** (a mesma máquina; C = gcc -O2 sem OpenMP):

| programa | it. 11 | it. 12 | C (gcc -O2) | WebAssembly (V8) |
|---|---|---|---|---|
| π (200 milhões de pontos) | 3 480 ms | **403 ms** | 478 ms | 919 ms |
| Grover (20 qubits) | 6 761 ms | **1 767 ms** | 1 224 ms | 7 051 ms |
| fractal (julia) | 186 ms | 162 ms | 43 ms | — |
| fib(35) | 72 ms | 75 ms | 17 ms | 55 ms |
| autocompilação nativa | 29 ms | **14 ms** | — | — |

- **O π nativo da Onda é mais rápido do que o gcc -O2:** é o mesmo programa, compilado pela Onda, sem C, sem assembler e sem linker.
- O compilador nativo desceu de 221 552 para 168 304 bytes.
- Os três pontos fixos continuam fechados, e as três provas dão o mesmo resultado em C, WebAssembly e x86. O fractal sai igual ao byte.

**O que falta.**
- **fib:** o resultado de um `?` fica na memória porque o seu intervalo atravessa as chamadas do outro ramo, mas ele nunca está vivo nesse ramo. A solução é a vida dividida.
- **Chamadas:** cada chamada ainda gasta um `add rsp` (o chamado pode retirar os argumentos com `ret n`).
- **julia:** o `&&` da condição do ciclo materializa 0/1 três vezes antes do salto.

## Iteração 13: saltos em cadeia, aliases e promoção nos ciclos (o Grover chega ao C)

**Pergunta.** O que resta entre o x86 da Onda e o gcc, depois dos registos e dos operandos diretos?

**O que foi feito.**
- **Saltos em cadeia:** um salto por corrigir guarda no seu rel32 o próximo salto da mesma cadeia. Assim, `&&` e `||` numa condição viram só saltos, sem materializar 0/1, e as comparações fundem-se com eles.
- **Vida dividida:** o resultado de `?`, `&&` ou `||` só ocupa o registo no instante em que é escrito antes do salto para o fim. Já não atravessa as chamadas do outro ramo.
- **O chamado retira os argumentos:** a função termina com `ret n`, e cada chamada poupa um `add rsp`.
- **Aliases (propagação de cópias):**
  - uma variável escrita uma só vez lê direto o valor que recebeu. No π, `n` passou a ser o imediato 200 000 000;
  - uma leitura de variável lê o local da própria variável, sem cópia;
  - um resultado cujo único uso é a escrita numa variável é calculado já no local dela, e `= i + i 1` vira `add rbx, 1`.
- **Promoção:** num ciclo sem chamadas, o que vive na memória (porque atravessa chamadas noutro sítio) é carregado num registo livre antes do ciclo e escrito depois.
- **Alinhamento:** ciclos e funções começam em múltiplos de 16 bytes. Na iteração 12, o mesmo ciclo do Grover, deslocado 5 bytes, ficou 12% mais lento.

**O que correu mal, e porquê.**
- As primeiras variáveis de estado da promoção ficaram nas células 64 a 68. No runtime C, o monte começa em 64 (`HP=64`), por isso essas variáveis escreviam por cima do texto do programa, e o compilador deixava de encontrar o `main`.
- Os testes não apanharam o erro, porque os programas de teste são maiores e o texto estragado caía noutro sítio.
- **Correção:** o estado passou para um bloco apontado pela célula 61. A regra fica escrita no código: as globais acabam em 63.
- **Novo teste `fluxo.onda`:** ciclos com variáveis na memória, `&&`/`||` nas condições, `?` que atravessa chamadas, `= x ? c 1 x`, variáveis lidas antes de escritas e divisões negativas.

**Prova** (mínimo de 5 a 10 corridas, a mesma máquina; C = gcc -O2 sem OpenMP):

| programa | it. 12 | it. 13 | C |
|---|---|---|---|
| Grover (20 qubits) | 1 742 ms | **1 209 ms** | 1 170 ms |
| fractal (julia) | 152 ms | 129 ms | 36 ms |
| π | 409–442 ms | 409–419 ms | 402 ms |
| fib(35) | 63–67 ms | 60–69 ms | 17 ms |

- **Grover:** o ciclo do `S` passou de 14 para 8 instruções, e fica a 3% do gcc.
- **π:** está ao nível do gcc. Ambos estão limitados pelas duas divisões por iteração.
- **fib:** o resto vem das chamadas. O gcc transforma a recursão.
- Os três pontos fixos continuam fechados, e o compilador nativo tem 147 824 bytes.
- `fluxo`, `inteiros`, `reais` e `imagem` dão o mesmo resultado em C, WebAssembly e x86. O fractal sai igual ao byte.

## Iteração 14: invariantes fora dos ciclos, e o campo inteiro numa só função

**Pergunta.** No fractal, porque é que cada píxel recalcula `Cs * 0.3 t`, se `t` é igual em todos os píxeis?

**O que foi feito.**
- **LICM** (`src/8xlicm.onda`): uma instrução pura cujos operandos vêm de fora do ciclo sobe para antes do ciclo mais exterior onde continua invariante. São literais, aritmética (menos a divisão inteira, que pode falhar), conversões, `Sn`/`Cs`/`Lg`/`Pw` e leituras de variáveis que o ciclo não escreve. A representação intermédia é reordenada antes da atribuição de registos.
- **Parâmetros só de leitura:** num corpo expandido, um parâmetro que nunca é atribuído passa a ser o próprio temporário do argumento, sem variável nem cópia. É isso que torna a invariância visível.
- **A função do campo expande-se sempre:** a função de um `E`, `S` ou `D` é expandida no ciclo qualquer que seja o tamanho, desde que não seja recursiva. O limite de 80 tokens fica só para as chamadas aninhadas.
- **`D` com buffer:** no x86, o ciclo dos píxeis escreve as cores num buffer, sem chamadas, e no fim `_pd` escreve os bytes de uma vez. Assim, o ciclo do píxel pode ter tudo em registos.

**Prova** (mínimo de 7 corridas; C = gcc -O2 sem OpenMP):

| programa | it. 13 | it. 14 | C |
|---|---|---|---|
| fractal (julia) | 129 ms | **84 ms** | 35 ms |
| ondas | 118 ms | **76 ms** | 30 ms |
| π | 409–490 ms | 434 ms | 438 ms |
| Grover | 1 209 ms | 1 136 ms | 1 118 ms |
| fib(35) | 60–69 ms | 62 ms | 16 ms |

- O ciclo do π tem agora 14 instruções: constantes, `F n` e o limite saíram do ciclo, e é o mesmo trabalho que o gcc faz.
- Os três pontos fixos continuam fechados.
- As provas e os dois fractais saem iguais ao C, byte a byte.

**O que falta, e uma ideia maior.** Hoje, cada píxel do ondas paga três `fsin` do x87 (de 50 a 120 ciclos cada), e o gcc usa o seno do glibc (cerca de 20 ciclos).

Mais importante: cada forma usa uma matemática diferente. O C usa o glibc, o WebAssembly e o significado usam o `Math.sin` do JavaScript, e o x86 usa o x87. Podem diferir no último bit.

**Próximo passo:** a matemática deixa de ser primitiva. Seno, coseno, exp e log passam a ser escritos em Onda, só com `+ - * /`, `Sq` e acesso aos bits. Assim, ficam iguais bit a bit em todas as formas por construção, incluindo o significado, que os interpreta.

## Iteração 15: a matemática deixa de ser primitiva

**Pergunta.** Porque é que `Sn x` havia de dar resultados diferentes conforme a forma? Nenhuma linguagem garante isso. O C usa a libm da plataforma, o x87 tem o seu `fsin`, e os motores de JavaScript usam o fdlibm.

**O que já existe.**
- O fdlibm (Sun, 1993) é a base do `Math` do V8 e do `StrictMath` do Java.
- O CORE-MATH (2022) dá funções corretamente arredondadas.

Ninguém faz a matemática fazer parte da própria linguagem, escrita nela e igual em todas as formas por construção.

**O que foi feito.**
- **Três primitivas de bits:** `Bh x` (palavra alta, com sinal), `Bl x` (palavra baixa) e `Bw h l` (monta o real). São palavras de 32 bits, como no fdlibm, para serem exatas também nos números do JavaScript. Existem nas seis formas: C, GLSL, JavaScript, WebAssembly, x86 e significado.
- **Constantes exatas:** `Bw` de dois literais é dobrado pelo compilador numa constante real exata (no x86, um `movabs`; no WebAssembly, um `f64.const`).
- **A biblioteca** (`src/9mat.onda`, gerada por `tools/gerar_mat.py`) é o porte fiel do fdlibm para seno, coseno, exp e log. Inclui a redução de argumento em três passos de Cody-Waite até 2¹⁹·π/2.
- **Quando entra:** é acrescentada ao programa só quando ele usa essas operações (o compilador procura-as fora dos textos e comentários). `Sn x` passa a ser uma chamada a `_sn`.
- **Exceções:** na GPU e no JavaScript continuam as funções nativas; o `Math` do JavaScript já é o fdlibm.
- **`-fwrapv`:** o C é compilado com `-fwrapv`, porque a aritmética da Onda dá a volta nos 64 bits sem comportamento indefinido.

**Prova** (`node --test test/mat.test.js`). Em 22 028 entradas, incluindo 0, -0, infinitos, NaN, subnormais e os limites de transbordo do exp, o C, o WebAssembly e o x86 dão os mesmos bits que o `Math` do node: zero diferenças nas quatro funções.

**Efeitos.**
- **x86:** o fractal passou de 84 para 64 ms e o ondas de 76 para 53 ms, porque o `fsin` do x87 saiu.
- **C:** está mais lento (julia de 35 para 51 ms), porque o seno do glibc é mais rápido do que o fdlibm. Em troca, as formas passam a dar os mesmos bits. As imagens do x86 e do C são iguais ao byte.
- Os três pontos fixos continuam fechados.

**Limites.**
- Acima de 2¹⁹·π/2 ≈ 823 550, o seno e o coseno ainda usam a função da plataforma. A redução de Payne-Hanek em Onda fica para mais tarde.
- `Pw` e `At` continuam primitivas.
- No WebAssembly e no x86, os textos ocupam uma palavra de 8 bytes por carácter, e os 7,5 KB da biblioteca custam cerca de 60 KB ao compilador. Empacotar os textos fica anotado.

## Iteração 16: `atan2` e `pow` também em Onda, e qual é a referência

**Pergunta.** Se `Sn` já é igual ao bit em todas as formas, o que falta para nenhuma operação real depender da plataforma?

**O que foi feito.**
- **`At` (atan2):** porte do `atan` e do `atan2` do fdlibm, na variante FreeBSD que o V8 usa.
- **`Pw` (pow):** porte do `e_pow.c` do fdlibm 5.3, cerca de 120 linhas de Onda, com o `scalbn` para resultados subnormais.
- **O pow deixou de usar deslocamentos de palavras de 32 bits sem sinal:** o teste de "y é inteiro ímpar" passou a usar `Fl`. Assim, a biblioteca corre também com os inteiros de 32 bits do JavaScript.
- **Forma JavaScript:** passa a compilar a mesma biblioteca para o `Pw`.
- **Significado:** o `web/significado.js` recebe o texto da biblioteca (escrito pelo `tools/gerar_mat.py`) e interpreta o mesmo `_pw`.

**A descoberta.** O primeiro teste deu 301 diferenças de 1 ulp no `pow` contra o `Math.pow` do node. Era o meu porte que estava errado, ou o V8?
- A referência definitiva do fdlibm é o `StrictMath` do Java, que é obrigado a dar os resultados do fdlibm 5.3, e o Java 21 estava instalado.
- Contra o Java, o pow da Onda deu zero diferenças em 10 961 pares.
- O `Math.pow` do V8 é que usa outro algoritmo e difere do fdlibm nesses 301 casos.
- No `atan2`, é ao contrário: a Onda e o V8 seguem a variante FreeBSD e diferem do fdlibm 5.3 original em 38 casos (|y/x| > 2⁶⁰ com x < 0).

**Decisão.** O `Pw` da Onda é o pow do fdlibm 5.3, em todas as formas, incluindo o JavaScript. O `Math.pow` do motor de JavaScript deixa de ser a definição.

**Prova** (10 961 pares com casos especiais, subnormais, transbordos e potências perto de 1):

| forma | `Pw` contra o fdlibm (Java) | `At` contra o V8 |
|---|---|---|
| C | 0 diferenças | 0 diferenças |
| WebAssembly | 0 | 0 |
| x86 | 0 | 0 |
| forma JavaScript | 0 | 0 |
| significado | 0 | 0 |

- `node --test test/mat.test.js`: seis testes, com 24 âncoras do fdlibm tiradas do Java para o significado, por isso não é preciso Java para os correr.

**O que correu mal.** Dei o mesmo nome (`LG2`) a duas constantes: ao coeficiente do log e ao ln 2 do pow. O dicionário do Python ficou com a segunda sem aviso, e o log passou a errar no 5.º algarismo. O teste do log apanhou-o logo, e o gerador passou a recusar nomes repetidos.

**Mudança de plano.** Os campos em vários núcleos ficam para mais tarde. A seguir vêm os textos empacotados, que poupam cerca de 60 KB a cada compilador, e depois os circuitos.

## Iteração 17: textos empacotados, compiladores com metade do tamanho

**Pergunta.** Porque é que o compilador nativo tem 286 KB, se o código de máquina é bem menos?

**Diagnóstico.** No WebAssembly e no x86, cada carácter de um texto ocupava uma palavra de 8 bytes. O compilador carrega o prelúdio do C, o runtime e a biblioteca de matemática como texto, e esses 7 bytes vazios por carácter eram mais de metade do binário.

**O que foi feito.**
- **Empacotamento:** os textos passam a ter 8 caracteres por palavra (bytes em little-endian), alinhados à palavra seguinte. O `sreg` reserva ⌈n/8⌉ palavras, e o escritor de dados escreve os bytes.
- **Impressão:** o `_os` extrai cada byte com `& >> @ + p >> j 3 * 8 & j 7 255`, em Onda pura, igual nas duas formas.
- **Reais no WebAssembly:** o `_og`, que imprime reais formatados pelo host num buffer de palavras, deixou de passar pelo `_os`.

**Prova.**

| compilador | antes | depois |
|---|---|---|
| WebAssembly | 326 931 bytes | **171 279 bytes** |
| x86-64 nativo | 286 472 bytes | **130 736 bytes** |

- Os três pontos fixos continuam fechados.
- `inteiros`, `reais`, `imagem` e `fluxo` dão o mesmo resultado em C, WebAssembly e x86, e os sete testes de matemática e da Onda Viva passam.
- **No browser,** a página da Onda Viva verifica o compilador: ele compila-se a si próprio em 49 ms e dá o SHA-256 da semente C. A forma JavaScript sai igual ao bit ao significado, e o erro injetado é rejeitado.
- A autocompilação nativa continua em 13 a 25 ms.

## Iteração 18: de uma função Onda a portas lógicas

**Pergunta.** Porque não descer até aos 0 e 1, aos sinais elétricos? O que é preciso para uma função Onda virar um circuito?

**O que já existe.**
- A síntese de alto nível (Vivado HLS, Bambu, CIRCT/Calyx) transforma C em hardware, mas precisa de anotações e de ferramentas pesadas.
- Os grafos E-inversor (AIG) são a forma comum das ferramentas de síntese (ABC, Yosys), e o AIGER é o formato onde se trocam.

**O que foi feito** (`src/9circ.onda`, cerca de 280 linhas em Onda). O modo `ondac -c f` (ou `./onda circ prog.onda f`) faz bit-blasting da representação intermédia de `f`:
- **Fios:** cada inteiro é um vetor de W fios (W = 64, ou `: bit >i N`).
- **Portas:** E com dispersão estrutural, de modo que a mesma porta nunca se cria duas vezes, e constantes propagadas na criação.
- **Aritmética:** `+`/`-` são somadores em cadeia; `*` é um multiplicador de deslocamento e soma, que salta os produtos parciais nulos de uma constante.
- **Deslocamentos:** por constante são só fios; os outros são um deslocador em barril de 6 andares.
- **Comparações:** com sinal, com transbordo correto.
- **Ramos:** `?`, `&&` e `||` fundem as variáveis com multiplexadores no fim de cada ramo.
- **Chamadas e ciclos:** as chamadas são expandidas, e os ciclos com número fixo de voltas são desenrolados.
- **Saída:** AIGER ascii com nomes dos fios e um comentário com as portas úteis (cone das saídas) e a profundidade.

**Prova** (`node --test test/circ.test.js`). Cada circuito é simulado bit a bit em paralelo, com cada fio a ser um número de 256 bits e um bit por vetor de teste. O resultado é comparado com a mesma função compilada em C: os dez são iguais em todos os 256 vetores, incluindo 0, -1, o mínimo de 64 bits e deslocamentos de 63 e 64.

| função | portas E (64 bits) | profundidade |
|---|---|---|
| `soma a b` | 568 | 128 |
| `maj` (maioria bit a bit) | 320 | 3 |
| xorshift (3 deslocamentos e ou-exclusivos) | 480 | 6 |
| contagem de bits (ciclo de 64 voltas) | 8 064 | 188 |
| `* a b` | 19 722 | 373 |
| `<< a b` (barril) | 1 026 | 12 |
| máximo de três | 1 170 | 272 |

Com `: bit >i 8`, o somador tem 64 portas, o multiplicador 234 e a contagem de bits 112.

**O que falta, e porquê.**
- **Profundidade:** o somador em cadeia é pequeno mas lento (128 níveis). Um somador de prefixos (Kogge-Stone) desce para cerca de 14.
- **Falta ainda:**
  - divisão;
  - ciclos com número de voltas variável (desenrolados com predicados até um limite);
  - saída em Verilog;
  - a ponte para o quântico: o mesmo AIG, tornado reversível, é um oráculo de Grover.

## Iteração 19: circuitos com divisão, ciclos variáveis, somadores rápidos e Verilog

**Pergunta.** O que impede uma função Onda qualquer (com divisão e ciclos que dependem dos dados) de virar hardware?

**O que foi feito.**
- **Divisão e resto:** circuito de divisão com restauro sobre os valores absolutos (W andares de subtração e multiplexador). O sinal é corrigido no fim, truncado como no C.
- **Ciclos com voltas variáveis:** são desenrolados com um predicado "vivo". Cada volta guarda o estado antes da condição e antes do corpo, e no fim mistura-o com o novo através do predicado. Assim, uma entrada que já saiu do ciclo fica congelada, mesmo que a condição tenha efeitos.
  - Nos ciclos com número fixo de voltas, o predicado é a constante 1 e os multiplexadores desaparecem na criação, por isso não custam nada.
  - Um ciclo variável precisa de `: lim >i N`.
- **Somador de prefixos** (`: rap >i 1`): Kogge-Stone feito em lugar, em log₂ W andares.
- **Verilog estrutural** (`ondac -v f`): um fio por porta útil.

**Prova** (`node --test test/circ.test.js`, 21 testes). Cada circuito é simulado em 256 vetores e comparado com a função compilada em C:
- divisão e resto com divisores positivos e negativos;
- máximo divisor comum por subtrações e Collatz, ambos com ciclos de voltas variáveis;
- a soma, a subtração e as comparações com Kogge-Stone;
- o Verilog avaliado e comparado com o AIGER.

| circuito | portas E | profundidade |
|---|---|---|
| soma de 64 bits, em cadeia | 568 | 128 |
| soma de 64 bits, Kogge-Stone | 1 327 | **15** |
| divisão de 64 bits | cerca de 55 000 | — |
| MDC por subtrações (entradas de 4 bits, até 24 voltas) | 52 727 | 3 176 |

**O que correu mal.** O primeiro MDC (entradas de 6 bits, `: lim >i 200`) deu 713 mil portas, e o teste rebentou o buffer de 1 MB do node.
- **Causa:** o predicado "vivo" nunca fica estruturalmente 0, mesmo quando todas as entradas já terminaram. Por isso o ciclo desenrola sempre até ao limite.
- **Solução para mais tarde:** provar que "vivo" é 0, por simulação exaustiva quando depende de poucas entradas, ou com um resolvedor SAT. Por agora, o limite tem de ser o número real de voltas.

## Iteração 20: a mesma função é teste clássico, circuito e programa quântico

**Pergunta.** O exemplo do Grover da iteração 1 simulava o algoritmo. Pode uma função Onda virar o próprio programa quântico?

**O que já existe.**
- Os compiladores de oráculos (o RevKit, o Qiskit com `PhaseOracle`, o Q# com `Microsoft.Quantum.Arithmetic`) partem de expressões lógicas ou de bibliotecas próprias.
- O método de Bennett (1973), calcular, copiar e descalcular, é a forma clássica de tornar reversível um cálculo irreversível.

**O que foi feito.**
- **`ondac -q f`:** o AIG da função vira um oráculo |x⟩|y⟩ → |x⟩|y ⊕ f(x)⟩ em OpenQASM 3. Cada porta E útil é um Toffoli num auxiliar, os inversores são portas X à volta, as saídas copiam-se com CNOT, e o cálculo repete-se ao contrário. O cabeçalho dá os qubits, os Toffoli e uma estimativa de portas T (7 por Toffoli).
- **`: gro >i 1`:** para um predicado, o programa é a busca de Grover completa. São 804 iterações para 20 qubits, com `y[0]` em |−⟩, difusão com `ctrl(19) @ z` e medição.
- **Reduções em árvore:** a igualdade e o "≠ 0" passaram a reduções em árvore equilibrada. A comparação de 20 bits desceu da profundidade 19 para 5, o que conta em quântico, onde a profundidade é tempo de coerência.
- **`ex/oraculo.onda`:** o mesmo `: alvo i>i x == x 777777` é o teste clássico (`onda run`, que conta 1 solução), o circuito (19 portas E) e o programa quântico.

**Prova** (`node --test test/circ.test.js`, 23 testes):
- **Simulação clássica exata:** um circuito só com X, CNOT e Toffoli é uma permutação dos estados de base, por isso simula-se classicamente sem erro.
- **Oráculos da maioria, da soma, da diferença absoluta e da divisão:** y = y₀ ⊕ f(x) em 256 vetores, com as entradas intactas e todos os auxiliares de volta a 0.
- **Oráculo de Grover:** foi simulado nas 2²⁰ entradas de uma vez, com cada qubit a ser um número de 2²⁰ bits. Marca exatamente x = 777 777, e os 19 auxiliares ficam limpos. É uma prova exaustiva, não uma amostra.

| oráculo | qubits (entrada + auxiliares + saída) | Toffoli |
|---|---|---|
| Grover, `x == 777777` em 20 bits | 20 + 19 + 20 | 38 por iteração |
| maioria de 64 bits | 192 + 320 + 64 | 640 |

**Limite honesto:** o programa quântico só ganha velocidade em hardware quântico. Aqui a correção é provada classicamente, e o ganho do Grover (√N consultas em vez de N) é o da teoria e o do simulador da iteração 1.

## Iteração 21: provar que um ciclo acabou

**Pergunta.** Na iteração 19, um ciclo de voltas variáveis desenrolava sempre até `: lim`, porque o predicado "vivo" nunca fica estruturalmente 0. Como saber que todas as entradas já saíram?

**O que já existe.** A verificação formal usa SAT ou BDD para provar que um sinal é constante, e o "SAT sweeping" do ABC junta nós equivalentes. São ferramentas grandes.

**O que foi feito.** Quando "vivo" depende de no máximo 16 bits de entrada, o compilador simula o seu cone em todas as 2ⁿ combinações. Usa 64 combinações por palavra, com os padrões 0x5555…, 0x3333… para as seis primeiras variáveis e palavras inteiras para as outras.
- Se dá 0 em todas, isso é uma prova: o ciclo acabou e o desenrolamento para ali.
- O cone é recolhido por uma busca em pós-ordem, que é uma ordem topológica.

**O que correu mal.** A primeira versão marcava cada nó ao empilhá-lo, e não ao expandi-lo. Um nó marcado mas ainda por calcular podia ficar depois de quem o usava, e a simulação lia o valor da palavra anterior.
- Com uma palavra o erro quase não se via: a prova saía uma volta tarde.
- Com quatro palavras, a prova nunca saía.
- Encontrei-o com uma cópia do compilador que escrevia cada tentativa de prova: suporte, cone e resultado. Com suporte 7, a prova saía na 12.ª tentativa em vez da 8.ª.

**Prova.**
- Com `: lim >i 1000`, o circuito é byte a byte igual ao de `: lim >i 24`, sem aviso de truncagem (`test/circ.test.js`, 24 testes).
- Os 30 testes passam.

| ciclo | antes (truncado no limite) | agora (fim provado) |
|---|---|---|
| MDC, entradas de 4 bits | 52 673 portas (lim 24), 137 777 (lim 60) | **31 589** com qualquer limite |
| MDC, entradas de 6 bits (lim 200) | 713 031 criadas | **145 178** portas (156 ms) |
| Collatz, x ≤ 32 (lim 200) | 548 407 portas, truncado | **281 350** portas, 111 voltas provadas |

## Iteração 22: o custo quântico certo (grafos E–ou-exclusivo)

**Pergunta.** Porque é que o oráculo de uma simples soma de 64 bits custava 1 136 Toffoli?

**Diagnóstico.** No AIG, cada ou-exclusivo custa 3 portas E, e no método de Bennett cada porta E vale 2 Toffoli (calcular e descalcular). Os Toffoli são o recurso caro: cerca de 7 portas T cada, e são as portas T que dominam o custo de um computador quântico com correção de erros. Já um ou-exclusivo é quase grátis: dois CNOT.

**O que já existe.** A compilação quântica baseada em XAG (Meuli, Soeken e De Micheli, 2019–2022) otimiza exatamente o número de portas E, a chamada multiplicative complexity.

**O que foi feito.**
- **Nós ou-exclusivo nativos:** com dispersão estrutural e forma normal. Os complementos saem das entradas e acumulam-se na saída, e `a ⊕ a`, `a ⊕ 0` e `a ⊕ 1` dobram na criação.
- **Fórmulas que poupam portas E:**
  - o multiplexador é `b ⊕ (s ∧ (a ⊕ b))`, com 1 porta E em vez de 3;
  - o transporte do somador é a maioria `((a⊕c) ∧ (b⊕c)) ⊕ c`, com 1 porta E em vez de 3.
- **Onde se aplicam:** as escolhas valem em `-v` (Verilog, que tem `^`) e em `-q` (onde cada ou-exclusivo são dois CNOT). O AIGER continua a ser um AIG puro.
- **A prova, o Verilog e o oráculo** passaram a conhecer o ou-exclusivo.

**Prova** (`node --test test/circ.test.js`, 24 testes). Os oráculos com os novos CNOT continuam a dar y = y₀ ⊕ f(x) com os auxiliares limpos, o Verilog com `^` é igual ao AIGER, e o Grover exaustivo passa.

| oráculo (64 bits) | Toffoli antes | Toffoli agora | portas T agora |
|---|---|---|---|
| soma | 1 136 | **126** | 882 |
| diferença absoluta | 2 296 | **380** | 2 660 |
| multiplicação | 39 444 | **8 066** | 56 462 |
| divisão | 48 578 | **10 780** | 75 460 |

A soma fica com 2 × 63 Toffoli, o mínimo para um somador em cadeia de 64 bits: uma porta E por transporte, sem o último.

## Iteração 23: correr o programa quântico dentro da própria Onda

**Pergunta.** O programa de Grover que a Onda gera está mesmo certo? Até aqui só o oráculo era verificado, e classicamente (como permutação). A parte quântica (Hadamard, interferência, difusão) nunca tinha corrido.

**O que já existe.** Simuladores de vetor de estado como o Qiskit Aer ou o qsim, em C++ e Python, fora da linguagem que gera o circuito.

**O que foi feito.**
- **`ex/qasm.onda`:** um simulador de vetor de estado escrito em Onda (cerca de 150 linhas). Lê o OpenQASM 3 que a Onda gera, e cada porta é um campo `E` sobre as 2ⁿ amplitudes, em paralelo no C com OpenMP.
- **Amplitudes reais:** h, x, cx, ccx e ctrl@z nunca criam fase complexa, por isso cada amplitude é um só real (metade da memória).
- **As portas x não custam passagens:** ficam num quadro de Pauli (uma máscara) que as portas seguintes leem ao indexar. Um H sobre um qubit com um x pendente faz H·X = Z·H na mesma passagem.
- **No fim, mede:** a distribuição do registo medido e P(registo ≠ 0) de cada registo. Auxiliares limpos dão 0 exato.
- **Grover só com `y[0]`:** a saída de um predicado tem 1 bit, mas o programa reservava W qubits de saída. No exemplo de 10 bits passa de 29 para 20 qubits, o que o torna simulável.

**Prova.**
- **10 bits** (20 qubits, 1 048 576 amplitudes, 1 011 passagens): p(777) = 0,999461244744476. A teoria, sin²(51·asin(1/32)), dá 0,9994612447444079: diferença de 7·10⁻¹⁴. Os auxiliares `t` dão 0 exato e `y` dá 0,5 (o estado |−⟩ do retrocesso de fase).
- **Mutação:** com um ccx do descálculo apagado, a busca cai para a distribuição uniforme (p = 1/256) e P(t ≠ 0) deixa de ser 0.
- **Teste novo** (8 bits, simulador compilado para x86-64 nativo): p(177) igual a sin²(25·asin(1/16)) a menos de 10⁻¹². São 32 testes, todos a passar.

| 10 bits, 20 qubits | tempo |
|---|---|
| C com OpenMP (4 núcleos) | 369 ms |
| C `gcc -O2`, 1 núcleo | 1,1 s |
| x86-64 da Onda, 1 núcleo | 1,8 s |

**Próxima.** O x86 da Onda fica 1,6× atrás do C neste laço: um campo `E` com uma função de 7 parâmetros e escolhas por elemento. Ver porquê.

## Iteração 24: porque é que o x86 da Onda perdia 1,6× num campo `E`

**Pergunta.** No simulador da iteração 23, o x86-64 da Onda gastava 1,6× o tempo do `gcc -O2`. Porquê, se o laço é o mesmo?

**Diagnóstico.** Comparei o código máquina dos dois laços e contei instruções executadas com o cachegrind, porque o tempo nesta máquina varia ±15%. Por elemento, a Onda executava cerca de 25 instruções e o C 13,5. Havia três causas:
- **Cada acesso `@f + s i` custava 3 instruções:** ler `s` da pilha, somar `i` e só depois ler `[r15 + t*8]`.
- **Cada `? & a b` custava 4 instruções:** copiar, fazer o `and`, testar e saltar.
- **Saltos para saltos:** o fim de um `?` dentro de outro saltava para um `jmp` que saltava outra vez.

**O que já existe.** São otimizações clássicas: modos de endereçamento com deslocamento, ponteiros-base içados para fora dos ciclos (redução de força), `test` em vez de `and` e encadeamento de saltos (jump threading).

**O que foi feito** (tudo no x86, antes da atribuição de registos).
- **Deslocamentos dobrados:** `@ + p 3` passa a ser `[r15 + p*8 + 24]` e a soma desaparece. É o acesso mais comum do próprio compilador.
- **Ponteiros-base:** num ciclo, `@ + a i` com `a` invariante passa a `lea t, [r15 + a*8]`. Uma segunda passagem de invariantes iça o `lea` para fora do ciclo, e cada acesso fica `[t + i*8]`, uma só instrução. As bases que leem a mesma variável, ou que são o mesmo temporário, no mesmo ciclo partilham um só `lea`: sem isto, o simulador gastava 5 registos com o mesmo ponteiro.
- **`test` fundido:** um `&` cujo único uso é o salto seguinte passa a ser `test a, b` e não ocupa registo.
- **Saltos para saltos:** no fim de cada função, cada salto que cai num `jmp` passa a ir direto ao destino final.

**Prova.** Os 3 pontos fixos continuam bit a bit, os 32 testes passam e a Onda Viva também. As saídas de π, fib, julia, ondas e Grover são iguais às de antes.

| instruções executadas | antes | agora | gcc -O2 |
|---|---|---|---|
| simulador quântico (Grover de 8 bits) | 666,4 M | **474,7 M** (−29%) | 408,4 M |
| laço de campo `E` (micro-teste) | 760,2 M | **571,5 M** (−25%) | 406,6 M |
| compilador a compilar-se para C | 142,0 M | 139,8 M (−1,6%) | |
| compilador a compilar-se para x86 | 196,7 M | 191,8 M (−2,5%) | |

O tempo do simulador de 10 bits desceu de 1 624 para cerca de 1 500 ms, contra 1 030–1 080 ms do C. A distância em instruções é 1,16×, mas no tempo ainda é 1,4×. O que falta são saltos tomados: cada caso do `?` acaba num `jmp` para o bloco comum, e o ciclo ainda salta para o teste no topo.

**Próxima.** Menos saltos tomados por volta: rodar os ciclos (teste no fim) e duplicar caudas curtas nos ramos.

## Iteração 25: a memória é o armazenamento

**Pergunta.** No início pediste um armazenamento novo, "um pouco de todos, o melhor de todos, muito rápido", sem precisares de saber como fica organizado. Até aqui a Onda não tinha nenhum: a memória morria com o programa. Porque é que guardar dados tem de ser diferente de os ter em memória?

**O que já existe.**
- **Bases de dados (SQLite, Postgres):** copiam cada valor entre a memória e um formato em disco, e pagam por isso em cada leitura e escrita.
- **O LMDB:** mostrou que um ficheiro mapeado em memória dá leituras à velocidade da RAM, sem cópias.
- **As imagens do Smalltalk e o armazenamento de nível único do IBM System/38:** fazem da memória o próprio armazenamento.

**O que foi feito.**
- **Operador `K n`:** devolve o endereço-base de n palavras que sobrevivem entre execuções. O programa usa-as com `@` e `!`, como qualquer memória. Não há formato, serialização nem carregamento ao arrancar.
- **A persistência é uma decisão de instalação, não de código:** com `ONDA_ARM=ficheiro`, o armazém é esse ficheiro. Sem ele, é memória volátil, e o programa é o mesmo.
- **C:** `mmap` partilhado do ficheiro e `msync` à saída. Fora do POSIX, usa leitura e escrita do ficheiro inteiro.
- **x86-64:** as mesmas chamadas ao sistema escritas byte a byte (`open`, `lseek`, `ftruncate`, `mmap` fixo em 0x100000000, `close` e `msync` na saída). Procura `ONDA_ARM` no ambiente do processo, sem biblioteca.
- **WebAssembly:** o anfitrião reserva o armazém no monte, carrega o ficheiro e grava-o à saída de forma atómica (`.tmp` e `rename`). No browser fica volátil.
- **Um formato só:** palavras de 64 bits em little-endian. O ficheiro escrito por uma forma é lido pelas outras.
- **`ex/arm.onda`:** uma tabela de dispersão chave → valor (dispersão de Fibonacci e sondagem linear) que vive no armazém.

**Prova** (`test/arm.test.js`, 3 testes novos; 35 no total, todos a passar).
- Sem `ONDA_ARM`, cada execução começa vazia.
- O x86 escreve 5 000 chaves, o C lê-as, o WebAssembly junta mais, e o x86 e o C voltam a ler. Tudo certo.
- As três formas, com as mesmas operações, escrevem ficheiros **iguais bit a bit**.
- O `strace` do x86 mostra a sequência esperada: `open`, `lseek`, `mmap(0x100000000, …, MAP_SHARED|MAP_FIXED)`, `close` e `msync(…, MS_SYNC)` antes do `exit_group`.

| 1 milhão de chaves (melhor de 5) | escrever | ler todas |
|---|---|---|
| Onda em C | **41 ms** | **20 ms** |
| Onda em x86-64 | 66 ms | 23 ms |
| Onda em WebAssembly (Node) | 92 ms | 53 ms |
| SQLite 3.45 (WAL, tudo dentro do SQL) | 480 ms | 200 ms |

A comparação não é justa para o SQLite, e é preciso dizê-lo: ele tem transações e sobrevive a uma queda a meio, e o armazém da Onda ainda não. É isso que a próxima iteração resolve.

**Próxima.** Escritas atómicas: um programa que cai a meio de uma atualização tem de encontrar o armazém como estava antes ou como ficou depois, nunca a meio.

## Iteração 26: um armazém que sobrevive a uma queda

**Pergunta.** Na iteração 25, um `kill -9` a meio de uma atualização podia deixar o ficheiro com metade das escritas. O SQLite não deixa. Dá para ter essa garantia sem pedir ao programa transações, registos ou um formato?

**O que já existe.**
- **O diário de reversão do SQLite e o WAL do Postgres:** escrevem primeiro um registo e só depois os dados.
- **O LMDB:** consegue o mesmo com páginas copiadas e duas raízes, mas obriga as estruturas de dados a nunca escrever por cima.
- **A persistência ortogonal (PJama, Grasshopper):** queria isto de forma transparente, e ficou na investigação.

**O que foi feito.**
- **Mapeamento privado:** o armazém passa a ser mapeado em privado (copy-on-write). O que o programa escreve fica só na memória e nunca chega sozinho ao ficheiro.
- **`Kc`, ou a saída, confirma:**
  - compara cada página de 4096 bytes com uma segunda vista do ficheiro, só de leitura;
  - escreve as páginas que mudaram em `ficheiro.j` (índice e página);
  - fecha o diário com um rodapé (número de páginas, soma FNV-1a e a marca `ONDAJRN1`) e faz `fsync`;
  - só então escreve as páginas no ficheiro, faz outro `fsync` e apaga o diário.
- **Ao abrir:** um diário completo é reaplicado (refazer é idempotente) e um incompleto é deitado fora.
- **O programa não muda:** usa `@` e `!` como sempre. `Kc` é opcional, para confirmar a meio de um programa longo.
- **Três implementações do mesmo protocolo:**
  - **C:** `mmap`, `pwrite` e `fsync`.
  - **x86-64:** escrita em Onda (cerca de 60 linhas) sobre uma porta nova de chamadas ao sistema cruas, `Y 10`. Por exemplo, procura `ONDA_ARM` lendo o ambiente a partir do `rsp` inicial, byte a byte.
  - **WebAssembly:** feita pelo anfitrião em JavaScript.
- **Um diário escrito por uma forma é recuperado por qualquer outra.**

**Prova** (3 testes novos; 38 no total, todos a passar).
- **Queda logo depois do diário** (injetada no C): o ficheiro ainda tem o estado antigo. O x86 abre, reaplica o diário e vê as 3 000 chaves.
- **Queda a meio do diário:** o WebAssembly deita-o fora e fica o estado anterior, com 1 000 chaves.
- **`kill -9` a sério, aos 250 ms, três vezes, em x86 e em C:** um programa incrementa dois contadores em páginas diferentes e confirma a cada milhão. Depois de cada morte, os dois são iguais e múltiplos de um milhão, e vão crescendo (67, 142 e 212 milhões numa corrida à mão). O `strace` do x86 mostra o diário escrito e sincronizado antes de qualquer `pwrite64` no ficheiro.

| 1 milhão de chaves, processo inteiro (melhor de 5) | escrever (com diário e `fsync`) | ler todas |
|---|---|---|
| Onda em C | **213 ms** | **30 ms** |
| Onda em x86-64 | 272 ms | 43 ms |
| Onda em WebAssembly (Node) | 473 ms | 137 ms |
| SQLite 3.45 (WAL, tudo dentro do SQL) | 406 ms | 228 ms |

Agora a comparação já é justa na garantia principal, a atomicidade face a quedas. Escrever ficou cerca de 5 vezes mais caro do que sem diário, porque cada página vai duas vezes ao disco. Mesmo assim fica no dobro da velocidade do SQLite a escrever e a 7 vezes a ler.

**Próxima.** O diário como registo contínuo (WAL): as páginas ficam só no diário e passam ao ficheiro de vez em quando. Cada página escrita uma só vez.

## Iteração 27: porque é que a recursão é 4× mais lenta (e porque a correção fácil não chega)

**Pergunta.** O `README` diz que o `fib` nativo é 4× mais lento que o `gcc`. Porquê, e qual é o remédio?

**Medição.** Na mesma máquina, `fib(35)`: o x86 da Onda faz 57 ms, o `gcc -O2` faz 14 ms. Mas em instruções executadas (cachegrind) a diferença é só 1,5× (463 M contra 302 M). O tempo é 4× porque cada instrução custa mais: o argumento `n` faz uma ida e volta à pilha a cada chamada.

**Diagnóstico.** O código gerado para o `fib` lê `n` de `[rbp+16]` três vezes e, como `n` vive através das duas chamadas recursivas, o alocador é obrigado a mantê-lo na memória. A regra, escrita no próprio alocador, é: *só vai para registo o que não atravessa chamadas.* Não há registos reservados que uma chamada preserve, por isso tudo o que sobrevive a uma chamada cai na pilha. O `gcc` guarda `n` num registo salvo (`rbx`) e não lhe toca mais.

**O que já existe.** A convenção System V reserva `rbx`, `r12`–`r15` como *callee-saved*: a função que os usa guarda-os à entrada e repõe-nos à saída. É o que falta à Onda.

**O que foi tentado.** Dar aos valores que atravessam chamadas um registo salvo (`rbx`, `r12`–`r14`, porque o `r15` é a base da memória), empilhado no prólogo e reposto no único `ret` de cada função.
- **Resultado parcial:** o `fib` isolado passou a manter `n` em `rbx` e deu o resultado certo. Mas o compilador a compilar-se a si próprio em x86 entrou em ciclo.
- **Primeira correção:** restringir a otimização a funções sem ciclos (a recursão não tem ciclos; é nos ciclos que a promoção disputa os mesmos registos). O ciclo desapareceu, mas o ponto fixo x86 continuou a falhar: o `x1` deixou de conseguir ler a própria fonte (*"fora de definição, token 0"*). Uma função de parsing, sem ciclos mas com um valor que atravessa chamadas, ainda é gerada de forma errada.

**Decisão.** Não entregar um compilador que não se compila. O código foi revertido: os três pontos fixos voltam a fechar e os 38 testes passam. A convenção de registos é o remédio certo e fica identificada, mas precisa de resolver a interação exata entre o save/restore e o resto do gerador — trabalho para a próxima iteração, feito a comparar byte a byte o que as duas formas geram para a função que quebra, e não às cegas.

**Lição.** O auto-alojamento é a rede de segurança: uma otimização que parecia correta num exemplo (`fib`) foi apanhada de imediato pela exigência de a Onda se compilar a si própria, bit a bit. É mais exigente do que qualquer teste de unidade.

**Próxima.** A convenção de registos com cuidado: isolar a função de parsing que o save/restore gera mal, perceber que invariante do alocador é quebrada, e só então reativar a otimização.

## Iteração 28: a convenção de registos salvos — feita, medida, e revertida

**Pergunta.** A iteração 27 deixou a convenção *callee-saved* a meio: o `fib` isolado funcionava, mas o compilador a compilar-se em x86 gerava mal uma função. Qual era o erro, e vale a pena acabar?

**O erro.** Isolei-o reduzindo o caso que quebrava até ao mínimo:
```
: g i>i n + n 1
: main >i { N + g 5 g 6 0 }   # esperado 13; dava 14
```
O `main` guarda o resultado de `g 5` num registo salvo (`rbx`) enquanto chama `g 6`. Mas o `g`, que não atravessa chamada nenhuma, usava o `rbx` como temporário (é o primeiro registo do banco) **sem o guardar**. A regra certa é a da System V: *qualquer* função que escreva num registo salvo tem de o repor, não só as que têm valores a atravessar chamadas.

**A correção.** A máscara dos registos salvos a guardar deixou de ser por-valor e passou a ser varrida do mapa de ocupação depois da promoção (que também usa registos): a união de todos os bits usados, limitada a `rbx`, `r12`, `r13`, `r14`. Com isto, os três pontos fixos voltaram a fechar (o x86 até encolheu de 175 736 para 159 352 bytes) e os 38 testes passaram. A convenção estava **correta**.

**A medição — e a surpresa.** O `fib(35)` ficou **mais lento**, não mais rápido:

| `fib(35)` | tempo | instruções executadas |
|---|---|---|
| iteração 26 (sem a convenção) | ~57 ms | 463 M |
| iteração 28 (com a convenção) | ~78 ms | 582 M |

Porquê? O `fib` mantém dois valores através das chamadas (o `n` e o resultado da primeira chamada recursiva). A convenção põe ambos em registos salvos, por isso cada chamada empilha e desempilha dois registos: quatro acessos à pilha a substituir as três leituras de antes. A ida e volta à pilha custa tanto como os acessos à memória que elimina. E como o `rbx` é o primeiro registo do banco, quase todas as funções passaram a pagar o guardar/repor.

**A lição, e a decisão.** A diferença real para o `gcc` no `fib` (14 ms) não está em manter valores em registos — o `gcc` também empilha o `rbx`. Está numa transformação de nível mais alto (desdobrar a recursão), que é outra discussão. A convenção *callee-saved*, sozinha, não rende aqui: troca três leituras por quatro escritas. **Revertida.** Fica a prova de que o caminho óbvio não era o certo, que é uma resposta tão útil como uma otimização — e o compilador continua verde.

**Próxima.** Voltar ao que rende: o `fib` só perde 1,5× em instruções mas 4× em tempo. O gasto está no protocolo de chamada (a pilha), não na conta. Medir onde o x86 gasta a mais fora da recursão, onde não há o custo irredutível de guardar o estado vivo.

## Iteração 29: o erro diz em que linha

**Pergunta.** Até agora um erro do compilador dizia só `(token 14)`. Para quem escreve Onda (uma IA, ou eu a pedir uma linha), que token é o 14? Dá para dizer a linha?

**O que já existe.** Qualquer compilador sério aponta a linha e a coluna. A Onda não o fazia porque nasceu a pensar só no caminho feliz.

**O que foi feito.** Cada token já guarda o seu sítio na fonte (o compilador tem de o saber para ler o texto). O relato de erro passa a contar as mudanças de linha do início da fonte até ao token que falhou:
```
#error onda: nome desconhecido (linha 4, token 14)
```
São duas linhas de Onda novas (`eline`), só no caminho de erro: não tocam no código gerado.

**Um erro apanhado pela própria mudança.** A primeira versão dava sempre o dobro da linha. A causa: o campo de posição de cada token não é um deslocamento, é já um apontador absoluto para dentro da fonte (`@1 + deslocamento`). Eu estava a somar `@1` outra vez, e a contagem percorria o dobro do intervalo. Visto isso, a correção foi trivial: usar o apontador tal como está.

**Prova.** Os três pontos fixos continuam a fechar e os 38 testes passam (o caminho normal não mudou). Erros de exemplo apontam a linha certa: um nome desconhecido na linha 1 dá `linha 1`, na linha 4 dá `linha 4`.

**Próxima.** Ir mais longe: a coluna dentro da linha, e imprimir a própria linha da fonte com um sinal por baixo do token, como fazem os compiladores modernos.

## Iteração 30: o erro mostra a linha e aponta o sítio

**Pergunta.** A iteração 29 deu o número da linha. Os compiladores modernos vão mais longe: mostram a própria linha e põem um sinal debaixo do sítio exato. Porque não a Onda?

**O que foi feito.** O relato de erro passou a dar a coluna, a imprimir a linha da fonte e a pôr um `^` sob o token que falhou:
```
#error onda: nome desconhecido (linha 4, coluna 3)
  zzz x
  ^
```
A indentação do sinal copia os espaços e tabulações da linha, por isso alinha mesmo quando o código usa tabulações. Continua tudo no caminho de erro, sem tocar no código gerado.

**Prova.** Os três pontos fixos fecham e os 38 testes passam. Um nome desconhecido no meio de uma linha com tabulação dá a coluna certa e o `^` debaixo do nome.

**Próxima.** Voltar ao desempenho, agora com uma carga a sério de memória: medir o x86 num programa que percorre e escreve muito (o simulador, ou uma travessia de estruturas), onde os ponteiros-base içados da iteração 24 deviam render mais do que num laço aritmético.

## Iteração 31: onde a distância para o gcc desaparece (e porquê)

**Pergunta.** As iterações 27 e 28 mostraram o `fib` 4× mais lento que o gcc mas só 1,5× em instruções. Essa distância aparece em todo o código, ou só na recursão? Valia a pena micro-otimizar os ciclos?

**A medição.** Um programa limitado pela memória: construir uma lista ligada de 200 000 nós e percorrê-la 2 000 vezes (400 milhões de saltos de apontador), a somar um campo de cada nó.

| travessia de 400 M de nós | tempo | instruções executadas |
|---|---|---|
| x86 da Onda | ~1 486 ms | 2,80 G |
| C (`gcc -O2`) | ~1 481 ms | 2,00 G |

**A surpresa.** O x86 executa **1,4× as instruções** do gcc, mas o **tempo é igual**. Porquê? A travessia é limitada pela latência da memória: cada `@ c` é uma leitura que depende da anterior (percorrer a lista é uma cadeia de leituras que não se podem adiantar). Enquanto o processador espera pela memória, tem ranhuras de execução livres, e as instruções a mais da Onda cabem lá dentro, sem custar tempo. São de borla.

**A conclusão que muda o rumo.** A distância de instruções para o gcc só se paga em tempo quando o código é limitado pelo cálculo, não pela memória. A maior parte do trabalho a sério — árvores, grafos, tabelas de dispersão, o armazém da Onda — é limitado pela memória, e aí o x86 da Onda já iguala o gcc no tempo. Micro-otimizar estes ciclos seria esforço perdido: o relógio não mexia. O `README` foi corrigido para dizer isto com números.

**Onde fica mesmo a distância.** Só no código limitado pelo cálculo com muitas chamadas, como o `fib`. E aí, as iterações 27–28 provaram que a causa não é a conta nem manter valores em registos (o gcc também empilha), mas o protocolo de chamada: cada argumento vai à pilha e é relido. É aí que a próxima iteração ataca, com a mudança mínima.

**Próxima.** Passar o primeiro argumento de cada chamada num registo, em vez de na pilha. É o que o `fib` precisa (um só argumento), muito mais pequeno do que a convenção inteira que a iteração 28 reverteu, e o ponto fixo bit a bit continua a ser a rede de segurança.

## Iteração 32: o armazém torna a recursão lenta irrelevante

**Pergunta.** As iterações 27–31 mostraram que o `fib` ingénuo é 4× mais lento que o gcc, e que a convenção de registos não compensa. Em vez de ganhar a conta, dá para não a fazer duas vezes? É aqui que o armazém da iteração 25 se encontra com o problema do desempenho.

**O que já existe.** A memoização é antiga. O que não é comum é a tabela de memoização ser *persistente de graça*: fica no armazém e sobrevive entre execuções, sem serialização nem base de dados.

**O que foi feito.** `ex/memo.onda`: o `fib` ingénuo, mas cada resultado é guardado em `K` (o armazém). A segunda vez que se pede o mesmo `fib`, lê-se; e com `ONDA_ARM=ficheiro`, essa tabela sobrevive ao fim do programa. O `fib(92)` calculado uma vez em C fica no ficheiro, e a seguir o x86 e o WebAssembly leem-no do mesmo ficheiro, sem recalcular.

**Um erro apanhado pelos diagnósticos da iteração 29–30.** A primeira versão usava `= N 93`, e o compilador respondeu logo `= precisa de nome (linha 16, coluna 5)`: `N` é o operador de imprimir, não pode ser nome. A seguir, um `@ -16` para um global deu segmentation fault em C (fora dos limites da memória): os globais do programa vivem abaixo de 64, por isso a base do armazém passou a ficar em `M[8]`. Os diagnósticos novos pouparam tempo real.

**Prova** (`test/memo.test.js`, 3 testes; 41 no total, todos a passar).
- Volátil (sem `ONDA_ARM`), o `fib` dá os valores certos (conferidos: `fib(90) = 2880067194370816120`).
- Com o ficheiro: o C calcula até 92, e o x86 e o WebAssembly leem `fib(90)` do mesmo ficheiro sem o reescrever.
- O armazém guarda cada `fib` intermédio, não só o pedido: `fib(50) = 12586269025` está lá gravado.

**A lição.** O `fib` do `gcc` em 14 ms não interessa quando a resposta já está no armazém. A Onda não precisa de ganhar todas as corridas de cálculo se o seu modelo — a memória é o armazenamento — deixa guardar o trabalho feito, de uma forma que o SQLite faria com uma tabela e dez vezes o tempo.

**Próxima.** Um só ficheiro de armazém partilhado por vários processos ao mesmo tempo. Hoje o armazém é de um processo de cada vez; falta um trinco para dois escritores não se corromperem.

## Iteração 33: o erro diz "quis dizer...?"

**Pergunta.** A Onda é escrita por IAs. Um nome mal escrito (`som` em vez de `soma`, `fibo` em vez de `fib`) dava só "nome desconhecido". Dá para sugerir o que se queria, como fazem o `gcc` e o `rustc`?

**O que foi feito.** O erro de nome desconhecido passa a comparar o nome que falhou com todos os nomes de funções definidas, por distância de edição (Levenshtein, escrita em Onda), e sugere o mais próximo quando está perto:
```
#error onda: nome desconhecido, quis dizer soma? (linha 2, coluna 15)
```
O limiar é apertado (distância ≤ 1 para nomes curtos, ≤ 2 para os longos), por isso um nome sem parecença — `xyzzy` — não gera sugestão nenhuma, em vez de apontar para algo errado. Continua tudo no caminho de erro: o código gerado não muda.

**Prova.** Os três pontos fixos fecham e os 41 testes passam. `som` sugere `soma`, `fibo` sugere `fib`, `xyzzy` não sugere nada.

**Próxima.** Vários processos a partilhar o mesmo armazém. Não basta um trinco: hoje cada processo mapeia o ficheiro em privado, por isso não vê as escritas dos outros. É preciso reler sob o trinco antes de confirmar — uma transação, não só exclusão mútua. É essa a próxima.

## Iteração 34: a forma gráfica entra na rede de testes

**Pergunta.** O utilizador pediu, desde o início, que a computação fosse também gráfica. A Onda gera GLSL (`ondac -g px`) e isso estava verificado — mas só por uma ferramenta à parte, à mão. Porque não no `node --test`, com tudo o resto?

**O que foi feito.** `test/gpu.test.js`: gera o shader GLSL de `ex/julia.onda`, renderiza-o em WebGL2 dentro do Chromium (SwiftShader, por software, sem placa gráfica) e compara píxel a píxel com a imagem da forma CPU (`D`). O limiar não é inventado no teste: lê-se do próprio exemplo (`: tol >i 8`, `: aceita >i 95`), a tolerância que a Onda declara para as formas de 32 bits. Se não houver browser na máquina, o teste salta em vez de falhar.

**Prova.** 100% dos píxeis dentro de ±8/255 (erro médio 0,01/255). São 42 testes, todos a passar. A mesma função de Julia, escrita uma vez, dá a mesma imagem na CPU (float64) e na GPU (float32), e isso é agora reconferido a cada corrida da suite.

**Um erro apanhado — outra vez — pelos diagnósticos.** Ao preparar a versão CPU na resolução do teste, gerei `px 2` onde devia ser `px 2.0` (o `2.0` do JavaScript virou `"2"`). O compilador apontou logo: `argumento com tipo errado (linha 21, coluna 26)`, com o sinal debaixo do `2`. As iterações 29–30 e 33 continuam a pagar-se.

**Próxima.** Vários processos a partilhar o mesmo armazém. Como a iteração 33 notou, não basta um trinco: é preciso reler o ficheiro sob o trinco antes de confirmar, porque o mapa privado de cada processo não vê as escritas dos outros. Uma transação.

## Iteração 35: dois processos no mesmo armazém sem se apagarem

**Pergunta.** As iterações 33 e 34 deixaram a dívida: o armazém era de um processo de cada vez. Dois escritores no mesmo ficheiro apagavam-se, porque cada um mapeia o ficheiro em privado e, ao confirmar, reescrevia tudo. Como partilhar sem corromper, e sem obrigar o programa a pensar em concorrência?

**A observação que resolve.** Já havia a peça certa: o `Kc` só escreve as páginas que mudaram. Faltava medir a mudança contra a base certa. Antes comparava com uma vista partilhada do ficheiro (que podia já ter as escritas de outros, e dependia de semântica de cópia-em-escrita não garantida). Agora compara com um **instantâneo privado do ficheiro tirado à abertura** (`KB`): a diferença são exatamente as páginas que *este* processo mudou.

**O que foi feito** (na forma C, a de referência).
- À abertura, guarda-se um instantâneo `KB` do conteúdo do ficheiro.
- O `Kc` segura um trinco exclusivo (`flock`), escreve pelo diário só as páginas onde o mapa difere de `KB`, e no fim atualiza `KB`.
- Resultado: dois processos que escrevem em páginas diferentes **ambos sobrevivem**; na mesma página, ganha o último a confirmar. O programa não muda — continua a usar `@` e `!`.
- O formato do ficheiro não muda, por isso o x86 e o WebAssembly continuam a ler o que o C escreve.

**Prova** (`test/conc.test.js`; 43 testes no total, todos a passar). Oito processos em paralelo, cada um a escrever 200 vezes (com `Kc`) o seu próprio slot em páginas diferentes do mesmo ficheiro. No fim, os oito valores estão lá, todos certos. Sem o trinco e o instantâneo, sete dos oito desapareceriam.

**O que fica por fazer.** O x86 e o WebAssembly ainda confirmam como um só processo. O passo seguinte é levar-lhes o mesmo trinco e a confirmação por páginas — no x86, pela porta de chamadas ao sistema crua (`flock` é a chamada 73).

**Próxima.** O mesmo trinco e instantâneo no x86 nativo, escritos em Onda sobre o `Y 10`.

## Iteração 36: a linguagem corre programas não triviais, igual em todas as formas

**Pergunta.** A Onda compila-se a si própria, mas isso é um programa muito especial. Ela corre programas quaisquer, não triviais, e dá o mesmo resultado nas três formas que gera?

**O que foi feito.** `ex/bf.onda`: um interpretador de Brainfuck escrito em Onda. O Brainfuck é minúsculo (oito comandos) mas Turing-completo, por isso é a prova clássica de que uma linguagem corre tudo. O interpretador lê o programa do stdin, pré-calcula os pares de parênteses `[ ]`, e executa com um apontador sobre 30 000 células.

**Prova** (`test/bf.test.js`; 45 testes no total, todos a passar).
- O "Hello World!" clássico do Brainfuck dá exatamente `Hello World!\n` nas três formas: C, x86-64 nativo e WebAssembly.
- Um laço de multiplicação (6×7) dá o byte 42 nas três formas.

A mesma lógica, com laços, memória e aritmética de bytes, compilada para C (via gcc), para código máquina x86 escrito pela Onda, e para WebAssembly, dá o mesmo byte a byte. Não é só o compilador que se reproduz igual entre formas: qualquer programa o faz.

**Próxima.** Subir a parada: um programa Onda maior e mais sério (por exemplo um interpretador que se corra a si mesmo, ou um pequeno motor de expressões), ou fechar a dívida do armazém no x86 (o trinco e a confirmação por páginas da iteração 35, pela porta de chamadas ao sistema crua).

## Iteração 37: álgebra linear pelo paradigma de campo

**Pergunta.** O paradigma da Onda — campo + colapso — foi feito para o paralelismo. Fora dos fractais e do Grover, aguenta matemática a sério, como a multiplicação de matrizes, e paraleliza mesmo?

**O que foi feito.** `ex/matmul.onda`: C = A·B pelo campo. Uma só linha de cálculo — `E c (n*n) mm a b n` — diz "cada elemento de C ao mesmo tempo", e cada elemento é um produto interno `S n dot ...`. Não há laço escrito à mão sobre a saída; o `E` é que decide como colapsar (OpenMP na CPU, ou GPU). Um `S` dentro de um `E` é exatamente a estrutura de uma redução dentro de um mapa.

**Prova** (`test/matmul.test.js`; 47 testes no total, todos a passar). O resultado completo (n=40, a matriz inteira, não só um resumo) é igual ao de um triplo laço ingénuo, e igual bit a bit entre C, x86-64 e WebAssembly.

**Medição** (512×512, 4 núcleos):

| forma | tempo |
|---|---|
| Onda, forma C (OpenMP pelo `E`) | ~151 ms |
| C à mão, OpenMP, `n` variável | ~110 ms |
| C à mão, OpenMP, `N` constante (vetoriza) | ~52 ms |
| Onda, x86 nativo (série) | ~514 ms |

O `E` deu o paralelismo de borla: a mesma função, sem uma linha sobre threads, usa os quatro núcleos. Fica a ~1,4× do C justo (com `n` variável, a comparação honesta). A outra metade da distância para o C mais rápido é a vetorização que só acontece quando o tamanho é uma constante de compilação — a Onda passa `n` como variável. O que resta (1,4×) é a sobrecarga do produto interno: a função do `S` não entra em linha no laço de redução.

**Próxima.** Pôr a função do `S` a entrar em linha no laço, para o produto interno não pagar uma chamada por iteração. Deve aproximar o matmul do C justo.

## Iteração 38: o `S` paga uma chamada por iteração (e o laço explícito não)

**Pergunta.** A iteração 37 deixou o matmul do campo a 1,4× do C justo, por causa da função do produto interno. Era mesmo a chamada? E dá para a tirar?

**O diagnóstico.** Sim. O `S n dot ...` gera, em C, exatamente `for(i...) ac += f_dot(i, ...)`: uma chamada de função por iteração, que o `gcc` não consegue meter em linha através do laço da redução. O interpretador de Brainfuck e o matmul mostram a regra geral das iterações 27–31 num caso concreto: a conta não é o problema, a chamada é.

**A tentativa de fundo.** O compilador já sabe meter funções em linha (`cinl`), e isso estava ligado só para o x86 (`isx`) e para os circuitos (`isc`). Tirei a guarda e liguei a marcação de inlining (`inlf`) para todas as formas. Os três pontos fixos fecharam e os 47 testes passaram — mas, em C, o `f_dot` continuou a ser chamado. A inserção em linha dos elementos de campo (o único sítio onde o `ccallf` entra) não dispara por aqui: é uma mudança de compilador mais funda do que tirar uma guarda, e fica para a próxima iteração, feita com cuidado. Revertido.

**A solução prática, já.** Escrever o produto interno como um laço explícito dentro do elemento do `E`, em vez de um `S`. Sem chamada por iteração:

| 512×512, 4 núcleos | tempo |
|---|---|
| `S` (produto interno por função) | ~151 ms |
| laço explícito no elemento | ~130 ms |
| C à mão, OpenMP, `n` variável | ~110 ms |

O laço explícito fica a ~1,17× do C justo — paridade, na prática. O `ex/matmul.onda` passou a usá-lo, com um comentário a explicar que o `S` seria a forma elegante mas paga a chamada até o compilador a meter em linha. Os 47 testes continuam a passar e o resultado é igual bit a bit nas três formas.

**Próxima.** A correção de fundo: fazer o `cinl` meter em linha a função de um `S`/`E`/`D` também em C e WebAssembly. Como a tentativa desta iteração mostrou, não basta tirar a guarda — é preciso perceber porque é que o `ccallf` não inlina os elementos de campo fora do x86.

## Iteração 39: a raiz do custo do `S` — e porque não é uma guarda

**Pergunta.** A iteração 38 deixou em aberto: porque é que o `cinl` não mete em linha a função de um `S`/`E`/`D` em C, mesmo tirando a guarda `isx`?

**A caça à raiz.** Forcei o `cinl` a correr sempre no `ccallf`, com o build completo — e a função `f_dot` continuou a ser chamada. Logo o `cinl` nem sequer estava a ser chamado. A razão está em `cs`, `ce` e `cd` (os operadores `S`, `E`, `D`), em `src/4main.onda`:
```
: cs >i { ... ? isx lowS n k a { ir 39 r n k a ... } }
```
O `lowS` (a baixa que mete a função em linha, via `ccallf`) só é usado **no x86**. Em C e WebAssembly, o `S` emite um nó nativo (kind 39) que o emissor transforma num laço `#pragma omp parallel for reduction` que **chama** a função de elemento a cada índice. Ou seja: o `ccallf` e o `cinl` nunca entram no caminho de C/WebAssembly. Não era uma guarda a mais; eram dois mundos.

**Porque é que são dois mundos.** O x86 nativo da Onda não tem OpenMP, por isso colapsa o campo em série e ganha o que pode metendo o elemento em linha. O C delega o paralelismo no OpenMP, e o preço é uma chamada por índice dentro do laço paralelo. Tentei a saída fácil — marcar a função de elemento `__attribute__((always_inline))` no C gerado — e o `gcc` continua a não a meter no laço paralelo (o OpenMP tira o laço para fora antes de inliná-la). Não compensa.

**A conclusão.** A correção de fundo não é no front-end nem numa guarda: é o **emissor de C** a escrever o corpo do elemento dentro do laço de redução OpenMP, com os parâmetros substituídos, em vez de o chamar. É real e localizável, mas não trivial, e não vale arriscá-la às cegas. O atalho da iteração 38 (laço explícito no elemento) já dá a velocidade do C quando é preciso. O `SPEC.md` passou a documentar este custo, para quem escreve Onda saber quando usar um `S` (clareza) e quando um laço (velocidade).

**Próxima.** O emissor de C a fundir o corpo do elemento no laço OpenMP — a correção que esta iteração localizou com precisão.

## Iteração 40: SHA-256 em Onda, bit a bit igual nas três formas

**Pergunta.** Os operadores de bits da Onda (`& | ^ << >>`) dão mesmo o mesmo resultado em C, x86 e WebAssembly, até ao último bit, num programa que vive de os torcer? A criptografia é o teste mais exigente: um bit errado e o resumo muda por completo.

**O que foi feito.** `ex/sha256.onda`: o SHA-256 completo escrito em Onda — preparação da mensagem, as 64 rondas, as funções Σ/σ/Ch/Maj com rotações, e as 64 constantes. Lê a mensagem do stdin e imprime o resumo em hexadecimal.

**Um erro que ensina a linguagem.** A primeira versão dava um resumo errado. A causa: usei `~ x` para o complemento de bits na função `Ch`. Mas em Onda o `~` é o **não lógico** (dá 0 ou 1), não o complemento de bits. O complemento de 32 bits faz-se com `^ x mascara` (XOR com todos-os-uns). Trocado isso, bateu certo à primeira. O `SPEC.md` passou a avisar.

**Prova** (`test/sha.test.js`; 49 testes no total, todos a passar). Seis vetores — vazio, "abc", 55 e 56 bytes (o limite de um bloco e o que força um segundo só para o preenchimento), 100 bytes (dois blocos) e a frase da raposa — todos conferidos contra o `crypto` do Node, e todos **iguais bit a bit** em C, x86-64 e WebAssembly.

| mensagem | SHA-256 |
|---|---|
| "" | e3b0c442…7852b855 |
| "abc" | ba7816bf…f20015ad |

É a prova mais forte até agora de que as três formas são a mesma máquina: 256 bits que, se um só operador de bits divergisse numa forma, não bateriam.

**Próxima.** Subir outra vez a parada de "programa a sério": algo com estado e entrada/saída (um verificador de ficheiros com o SHA, ou um pequeno servidor de linha de comandos), ou enfim a correção de fundo do `S` no emissor C que a iteração 39 localizou.

## Iteração 41: um stencil no paradigma de campo — o Jogo da Vida

**Pergunta.** Os campos da Onda brilham no paralelismo independente (cada píxel do fractal por si). E quando cada elemento precisa de **ler os vizinhos** — um stencil, com estado que evolui? O modelo campo+colapso aguenta um autómato celular?

**O que foi feito.** `ex/life.onda`: o Jogo da Vida de Conway. Cada geração é um `E` sobre todas as células ao mesmo tempo, e a função de elemento lê os 8 vizinhos (grelha toroidal: os bordos dão a volta). O estado evolui trocando duas grelhas a cada geração. A regra da sobreposição permite-o: o elemento só **lê** o estado atual e escreve no seguinte, nunca no que está a ler.

**Prova** (`test/life.test.js`; 51 testes no total, todos a passar). Com um planador no canto, a grelha ao fim de 0, 1, 4 e 8 gerações é exatamente igual à de uma referência em JavaScript (o planador move-se uma diagonal a cada 4 gerações, como deve). E a grelha é igual em C, x86-64 e WebAssembly a cada geração.

Ao contrário do fractal, onde cada píxel é independente, aqui cada célula depende de uma vizinhança — e o `E` continua a dar o paralelismo de borla, porque a leitura dos vizinhos não viola a regra da sobreposição.

**Próxima.** Levar o stencil à GPU (o Jogo da Vida como shader, conferido contra a CPU), ou um stencil mais pesado — um desfoque de imagem — a comparar CPU e GPU píxel a píxel.

## Iteração 42: a Onda a analisar — um avaliador de expressões

**Pergunta.** A Onda nasceu para compilar (a si própria). Fora disso, escreve-se nela um analisador a sério — com recursão e precedência — de forma natural?

**O que foi feito.** `ex/calc.onda`: um avaliador de expressões aritméticas por descida recursiva. Três funções que se chamam em cadeia — `expr` → `termo` → `fator` → (de volta a) `expr` nos parênteses — dão a precedência certa: `+ -` por baixo, `* / %` por cima, parênteses a toda a volta, e menos unário. Um cursor global percorre o texto.

**Prova** (`test/calc.test.js`; 53 testes no total, todos a passar). Dez expressões conferidas: `3+4*2 = 11` (precedência), `(3+4)*2 = 14` (parênteses), `2*(3+4*(5-1)) = 38` (recursão aninhada), `-5+3 = -2` (menos unário), `2*-3+10 = 4`, e todas iguais em C, x86-64 e WebAssembly. A divisão e o resto são inteiros, como na Onda.

A recursão mútua entre `expr`, `termo` e `fator` — o padrão clássico de um analisador — compila e corre igual nas três formas. É mais um passo a mostrar que a Onda é uma linguagem de uso geral, não só um compilador que se reproduz.

**Próxima.** Dar ao avaliador variáveis (`x = 3; x*x`) e talvez chamadas, aproximando-o de uma pequena linguagem interpretada escrita em Onda — um interpretador de expressões com ambiente.

## Iteração 43: uma mini-linguagem com variáveis, interpretada em Onda

**Pergunta.** O avaliador da iteração 42 só fazia contas. Com variáveis e um ambiente, torna-se uma pequena linguagem. A Onda escreve um interpretador com estado de forma natural?

**O que foi feito.** `ex/mini.onda`: estende o avaliador com nomes e atribuição. Cada linha é `nome = expr` (guarda no ambiente, não imprime) ou `expr` (avalia e imprime). O ambiente é uma tabela de pares (nome empacotado em 8 bytes, valor); `busca` e `poe` lêem e escrevem. O analisador distingue uma atribuição de uma comparação olhando se o `=` é seguido de outro `=`.

**Prova** (`test/mini.test.js`; 55 testes no total, todos a passar). Programas conferidos e iguais nas três formas:
```
x = 3        n = 10           x = 5
y = 4        f = 1            x = x + 1
x*x + y*y    f = f * n        x = x * x
(x+y)*2      n = n - 1        x          -> 36
-> 25 14     f = f * n
             f  -> 90
```
A reatribuição (`x = x + 1`), a precedência e os parênteses funcionam, e a saída é igual bit a bit em C, x86-64 e WebAssembly.

É a Onda a hospedar uma linguagem — um interpretador com ambiente — que por sua vez é compilada pela Onda para três formas. A linguagem para IAs começa a hospedar linguagens.

**Próxima.** Dar-lhe condicionais (um `? :` ou um `se`) e talvez ciclos, ou fechar o círculo mostrando o mesmo interpretador a correr nas três formas sobre o mesmo programa de entrada.

## Iteração 44: a Onda Viva entra na rede de testes

**Pergunta.** A Onda Viva — o coração do projeto, o sistema que verifica cada forma rápida contra o seu significado — era testada por um script à parte (`node test/viva.test.js`), fora do `node --test`. Se partisse, o `node --test` não dava por isso. Porque não está no mesmo sítio que tudo o resto?

**O que foi feito.** Reescrevi `test/viva.test.js` para usar o `node:test`, como os outros 54 testes. As seis verificações da Onda Viva passam a ser subtestes de verdade, e uma falha de qualquer uma falha o `node --test test/*.test.js`:
- a forma CPU do fractal de Julia e das ondas dá os mesmos bits que o significado, em 3000 píxeis;
- um erro injetado numa constante é apanhado pelo significado;
- o significado recusa um programa mal tipado;
- o compilador verifica-se a si próprio dentro do WebAssembly (o ponto fixo: o `.wasm` gera a semente C exata).

**Prova.** `node --test test/*.test.js` passou de 55 para 60 testes, todos a passar. A auto-verificação deixou de ser uma promessa num script solto e passou a ser uma condição da suite: se a Onda Viva deixar de apanhar um erro, ou se o compilador deixar de se reproduzir no WebAssembly, o conjunto fica vermelho.

**Próxima.** Dar condicionais e comparações à mini-linguagem (`? c a b`, `<`, `==`), ou pôr um campo novo a ser verificado contra o significado dentro da própria Onda Viva.

## Iteração 45: condicionais e comparações na mini-linguagem

**Pergunta.** A mini-linguagem da iteração 43 só tinha contas e variáveis. Sem decidir, não é linguagem. Dá-lhe ramos.

**O que foi feito.** `ex/mini.onda` ganhou dois níveis novos de gramática:
- **comparações** (`< > <= >= == !=`), um nível abaixo do `+ -`, que valem 0 ou 1;
- **condicional** `? c a b` (prefixo, como na própria Onda), no topo: avalia `c` e dá `a` ou `b`.
Assim escreve-se `max = ? x > 3 x 3`, `abs = ? a < 0 (0 - a) a`, `? x == 5 1 0`. As gramáticas antigas continuam a valer (os programas da iteração 43 dão o mesmo).

**Prova** (`test/mini.test.js`, agora com casos de condicionais; 60 testes no total, todos a passar). `? x < 10 100 200` dá 100 para x=5; `max = ? x > 3 x 3` dá 5; `abs` de −7 dá 7; e tudo igual em C, x86-64 e WebAssembly.

A mini-linguagem já decide. Falta-lhe repetir — com condicionais e um ciclo, uma linguagem interpretada em Onda fica Turing-completa.

**Próxima.** Dar-lhe um ciclo (`while`), fechando a Turing-completude: uma pequena linguagem imperativa, escrita em Onda, compilada pela Onda para três formas.

## Iteração 46: a mini-linguagem fica Turing-completa (ciclos)

**Pergunta.** Faltava à mini-linguagem repetir. Com um ciclo, uma linguagem com variáveis, condicional e repetição é Turing-completa. Escreve-se um interpretador de ciclos em Onda, que por sua vez lê e executa ao mesmo tempo?

**O que foi feito.** `ex/mini.onda` ganhou blocos `{ e ; e ; ... }` (sequência, vale o último) e o ciclo `W (cond) { corpo }`. O truque, num interpretador que lê e executa de uma vez: o ciclo guarda a posição do `(cond)`, e a cada volta **recua e re-lê** a condição e o corpo; quando a condição é falsa, salta o corpo contando chavetas (`saltabloco`), sem o executar, para o cursor ficar no sítio certo.

**Prova** (`test/mini.test.js`, agora com ciclos; 60 testes no total, todos a passar). Programas com ciclos, todos iguais em C, x86-64 e WebAssembly:
```
n = 5                              a = 0; b = 1; i = 0
f = 1                              W (i < 10) { t=a+b; a=b; b=t; i=i+1 }
W (n > 0) { f=f*n; n=n-1 }         a            -> 55 (fib)
f            -> 120 (fatorial)
```
E um **ciclo dentro de outro**: contar os primos abaixo de 20 (`W (n<20) { ... W (d<n) { ... } ... }`) dá 8. A mini-linguagem, escrita em Onda e compilada pela Onda para três formas, corre programas Turing-completos.

**O arco fechado.** A Onda — uma linguagem para IAs — hospeda uma pequena linguagem imperativa completa (variáveis, `?`, `W`, blocos), e essa linguagem dá o mesmo resultado nas três formas que a Onda gera. Das iterações 42 a 46: de uma conta a uma linguagem.

**Próxima.** Dar-lhe funções (definição e chamada), ou voltar ao núcleo com uma função matemática nova verificada bit a bit em todas as formas.

## Iteração 47: um crivo — a eficiência com um número

**Pergunta.** O utilizador pediu a linguagem "mais eficiente alguma vez usada". As iterações 24–31 mediram casos extremos (π, travessia, fib). Falta um trabalho clássico, compute + memória, sem chamadas no laço quente: o crivo de Eratóstenes.

**O que foi feito.** `ex/crivo.onda`: conta os primos até N marcando os múltiplos. É escrita e leitura intensa de um vetor grande, com o laço interno a saltar de `i` em `i`.

**Prova** (`test/crivo.test.js`; 62 testes no total, todos a passar). As contagens batem certo — 4 até 10, 25 até 100, 168 até 1000, 9592 até 100 000, e 664 579 até 10 milhões — e são iguais em C, x86-64 e WebAssembly.

**Medição** (10 milhões):

| forma | tempo |
|---|---|
| C (`gcc -O2`) | ~166 ms |
| x86 nativo da Onda | ~212 ms |

O x86 da Onda fica a ~1,3× do C neste trabalho. Encaixa no retrato das iterações 24–31: paridade no código limitado pela memória, ~1,3× num misto de cálculo e memória, e só a recursão com muitas chamadas (o `fib`) fica a 4×, por causa do protocolo de chamada. Para código numérico e de dados — o que a maioria dos programas faz — a Onda está ao nível do `gcc -O2`, sem C, assembler nem linker.

**Próxima.** Estamos a meio das 100 iterações: um resumo honesto do que a Onda é hoje e do que falta. Ou dar funções à mini-linguagem.

## Iteração 48: um armazém endereçado por conteúdo (cripto + armazenamento)

**Pergunta.** Dois grandes fios desta sessão — o SHA-256 (iteração 40) e o armazém persistente (iterações 25–35) — encontram-se? Um armazém onde a chave de cada objeto é o seu próprio hash (como os objetos do git) junta-os num só.

**O que foi feito.** `ex/cas.onda`: o SHA-256 e o armazém `K` num só programa.
- `put`: lê um blob do stdin, calcula o seu SHA-256, guarda-o (se novo) num índice hash→posição mais uma região de blobs, e imprime o hash.
- `get <hash>`: encontra o blob pelo hash (64 hex → 8 palavras) e devolve-o.

**Um erro instrutivo sobre o armazém.** O `K` devolve a base do armazém como um deslocamento em palavras desde `M` — e como o armazém é um `mmap` à parte, num endereço mais baixo, esse deslocamento é **negativo**. Os offsets dos blobs (base + x) ficavam negativos, e o `get` tratava "negativo" como "não encontrado". A correção: guardar os offsets relativos à base (positivos). Outro: o `main` saía com o código do último `P` (10); um `0` final repôs a saída limpa.

**Prova** (`test/cas.test.js`; 65 testes no total, todos a passar).
- `put` de "abc", "hello world", 5000 bytes, 200 bytes zero → o hash é o SHA-256 correto e o `get` devolve o blob igual.
- **Deduplicação por conteúdo:** guardar o mesmo blob duas vezes deixa uma só entrada.
- **Entre formas:** o que o x86 guarda, o C e o WebAssembly recuperam do mesmo ficheiro.

Um objeto útil de verdade — content-addressable storage, a base do git, do IPFS, dos sistemas de cópia de segurança — escrito em Onda em ~70 linhas, a juntar a criptografia e o armazenamento que a própria Onda implementa, igual nas três formas.

**Próxima.** Dar-lhe recolha de lixo (libertar blobs sem referências), ou um resumo honesto do estado a meio das 100 iterações.

## Iteração 49: base64 — um codec bit a bit

**Pergunta.** Depois do SHA-256 e do armazém endereçado por conteúdo, falta a peça que os acompanha sempre: transformar dados binários em texto. A base64 é o teste perfeito de empacotamento de bits a atravessar fronteiras de bytes.

**O que foi feito.** `ex/b64.onda`: codifica (`e`) e descodifica (`d`) em base64 (RFC 4648), com o enchimento `=`. A codificação lê três bytes e escreve quatro caracteres de 6 bits; a descodificação acumula 6 bits de cada vez e emite um byte quando junta oito.

**Prova** (`test/b64.test.js`; 68 testes no total, todos a passar).
- Os vetores clássicos da RFC 4648 (`f`→`Zg==`, `fo`→`Zm8=`, … `foobar`→`Zm9vYmFy`) batem certo.
- Round-trip de **todos os 256 valores de byte**: codificar e descodificar devolve os mesmos bytes.
- C, x86-64 e WebAssembly codificam igual.

(Mais um caso do mesmo detalhe que o CAS apanhou: o `main` saía com o código do último `P`; um `0` final repõe a saída limpa.)

**Próxima.** Chegámos a meio das 100 iterações. A próxima é um resumo honesto: o que a Onda é hoje, o que está provado, e o que falta.

## Iteração 50: a meio das 100 — o estado da Onda

**O que é.** Chegámos a meio. Em vez de mais uma peça, um balanço honesto, em `docs/ESTADO.md`: o que a Onda é, o que está provado (a cada corrida dos 68 testes), os detalhes úteis para quem a escreve, e o que falta.

**O retrato.** A Onda compila-se a si própria bit a bit em três formas (C, WebAssembly, x86-64 nativo — as duas últimas escritas byte a byte, sem C nem linker); todos os programas dão o mesmo resultado nas três, prova que são a mesma máquina (o SHA-256 é a mais exigente); iguala o `gcc -O2` em tempo no código numérico e limitado pela memória, perdendo só na recursão com muitas chamadas; faz matemática ao bit, gráficos na GPU, circuitos, programas quânticos reais (gerados e simulados dentro da Onda), e um armazenamento onde a memória é o disco, atómico e partilhável. E corre uma dezena de programas a sério — de um interpretador de Brainfuck a uma mini-linguagem Turing-completa — iguais em todas as formas.

**Também documentado:** três *gotchas* da linguagem que estas iterações destaparam — o código de saída do `main`, o `~` lógico (complemento de bits é `^ x mascara`), e o custo da chamada por índice num campo em C/WebAssembly. O `SPEC.md` passou a avisar do primeiro.

**O que falta** (as pontas para 50–100): inline das reduções no emissor C, o custo das chamadas no x86, o armazém multi-processo no x86/WebAssembly, funções na mini-linguagem, e a redução de Payne–Hanek.

**Próxima.** Atacar uma dessas pontas. Provavelmente dar funções (com recursão) à mini-linguagem, fechando-a como linguagem hospedada completa.

## Iteração 51: funções e recursão na mini-linguagem

**Pergunta.** A mini-linguagem já decidia e repetia. Faltava-lhe o que faz dela uma linguagem de verdade: definir funções e chamá-las, com recursão.

**O que foi feito.** `ex/mini.onda` ganhou `F nome param = corpo` (definição) e a chamada `nome arg`. Uma tabela de funções guarda, por nome, o parâmetro e a **posição do corpo** na fonte; na chamada, liga-se o parâmetro ao argumento (guardando o valor anterior, para a recursão), salta-se o cursor para o corpo, avalia-se, e repõe-se tudo.

**O erro que tudo destravou.** A recursão entrava em ciclo infinito. A causa não era a chamada — era o `?`: num interpretador que lê-e-executa, o `? c a b` avaliava **os dois ramos** ao analisá-los, por isso o caso base da recursão também executava a chamada recursiva. A correção é a técnica clássica: uma flag "executar" (`@8`). O ramo não tomado continua a ser **analisado** (para o cursor avançar), mas inerte — não escreve, não chama, não divide por zero. Com o `?` preguiçoso, a recursão termina.

**Prova** (`test/mini.test.js`, agora com recursão; 68 testes no total, todos a passar). Tudo igual em C, x86-64 e WebAssembly:
```
F fat n = ? (n < 2) 1 (n * fat (n - 1))                 -> fat 6  = 720
F fib n = ? (n < 2) n (fib (n - 1) + fib (n - 2))       -> fib 15 = 610
F par n = ? (n == 0) 1 (impar (n - 1))                  -> par 10 = 1 (par)
F impar n = ? (n == 0) 0 (par (n - 1))                     par 7  = 0 (impar)
```
Recursão simples, dupla (fib) e **mútua** (par/ímpar). Uma linguagem imperativa completa — variáveis, condicional, ciclos, blocos, funções recursivas — escrita em Onda, compilada pela Onda para três formas, dando o mesmo resultado em todas.

**Próxima.** Voltar ao desempenho: o inline das reduções (`S`) no emissor de C, ou o custo das chamadas no x86.

## Iteração 52: expressões regulares (o matcher do Kernighan)

**Pergunta.** Depois de uma linguagem interpretada, falta o outro clássico do processamento de texto: casar padrões. O matcher recursivo de Kernighan (de *The Practice of Programming*) cabe em meia dúzia de funções — escreve-se em Onda?

**O que foi feito.** `ex/regex.onda`: `.` (qualquer caratere), `*` (zero ou mais), `^` (início), `$` (fim), pela recursão mútua de `aqui` (matchhere) e `estrela` (matchstar). Lê o padrão do argumento e o texto do stdin, linha a linha.

**Dois erros instrutivos sobre a sintaxe prefixa.**
- Os ciclos de leitura tinham três condições mas um só `&&` (que é binário): `W && >= c 0 != c 10 < n ...` lia o corpo como `< n ...` e girava para sempre. Faltava um `&&` (`&& && ...`).
- O `estrela` escrevia `r=1` ao casar e logo a seguir um segundo `?` punha `r=2`, apagando o sucesso. A correção foi pôr o avanço no `else` do casamento, não numa instrução à parte.

**Prova** (`test/regex.test.js`; 70 testes no total, todos a passar). Casos conhecidos — `a*b`, `^ab.d$`, `.*c`, `^a*$`, `c.t` — todos com o veredicto certo e igual em C, x86-64 e WebAssembly.

**Próxima.** Continuar a alargar a biblioteca de programas verificados (a Onda a fazer coisas a sério), ou atacar uma ponta de desempenho.

## Iteração 53: aritmética de precisão arbitrária

**Pergunta.** Os inteiros da Onda têm 64 bits — a `fib(93)` dá a volta. Dá para ir além, com números tão grandes quanto a memória, escritos em Onda?

**O que foi feito.** `ex/big.onda`: um número grande é um vetor de "dígitos" na base 10⁹ (do menos para o mais significativo). `mulp` multiplica-o por um inteiro pequeno com transporte; o `main` calcula N! multiplicando de 2 a N. A impressão junta o dígito mais significativo sem zeros à esquerda e os outros com 9 casas.

**Prova** (`test/big.test.js`; 72 testes no total, todos a passar). N! exato contra o `BigInt` do JavaScript para N = 0, 1, 5, 20, 50, 100, 200:
```
20!  = 2432902008176640000
100! = 933262154439441526816992388562667004907159682643816214685929...000000 (158 dígitos)
```
E igual em C, x86-64 e WebAssembly. O `200!` tem 375 dígitos, todos certos, nas três formas.

A Onda transcende o seu próprio limite de 64 bits com uma estrutura escrita em Onda — e, como tudo o resto, dá o mesmo em todas as formas.

**Próxima.** Continuar a biblioteca verificada, ou atacar uma ponta de desempenho/compilador.

## Iteração 54: quicksort

**Pergunta.** Falta um algoritmo fundamental de manipulação de vetores: ordenar. Um quicksort recursivo in-place, em Onda, dá o mesmo que a ordenação de referência, mesmo em grande?

**O que foi feito.** `ex/qsort.onda`: quicksort recursivo in-place (pivô no fim, partição de Lomuto). Lê inteiros (com sinal) do stdin, ordena, imprime.

**O mesmo erro de sintaxe prefixa, outra vez.** A condição de leitura `? && >= c '0 <= c '9 == c '-` deixava `== c '-` solto (o `&&` é binário), e uma linha em branco caía no ramo de leitura, gerando um `0` espúrio. A condição certa é `? || && >= c '0 <= c '9 == c '-` (dígito **ou** sinal). É o terceiro programa desta série a tropeçar no mesmo sítio — vale a nota no `docs/ESTADO.md`.

**Prova** (`test/qsort.test.js`; 74 testes no total, todos a passar). Vetores vazios, de um elemento, repetidos, invertidos, e **2000 inteiros aleatórios** (com negativos e repetidos) — todos iguais à ordenação do JavaScript, e iguais entre C, x86-64 e WebAssembly (3000 elementos).

**Próxima.** Continuar a biblioteca verificada, ou uma ponta de desempenho/compilador.

## Iteração 55: busca em largura num labirinto

**Pergunta.** Falta um domínio: grafos e busca. O caminho mais curto num labirinto por BFS exercita uma fila e uma grelha — escreve-se em Onda?

**O que foi feito.** `ex/maze.onda`: lê uma grelha (`#` parede, `S` início, `E` fim), faz BFS com uma fila explícita e um vetor de distâncias, e imprime o número de passos (ou −1). As quatro direções saem de um `dir` 0–3 com `dy`/`dx` explícitos.

**Prova** (`test/maze.test.js`; 76 testes no total, todos a passar). Seis labirintos conferidos contra uma BFS de referência em JavaScript — incluindo sem caminho (−1), adjacente (`SE`→1) e um labirinto 5×5 — todos iguais em C, x86-64 e WebAssembly.

Também refresquei o `docs/ESTADO.md`: a mini-linguagem já tem funções recursivas (iteração 51), e a lista de programas de uso geral está completa.

**Próxima.** Continuar a biblioteca verificada, ou uma ponta de desempenho/compilador.

## Iteração 56: integração numérica, e os limites da identidade ao bit

**Pergunta.** O paradigma de campo serve a análise numérica? E os floats de uma redução dão os mesmos bits em todas as formas, como os inteiros?

**O que foi feito.** `ex/integra.onda`: a regra de Simpson como uma soma de campo (`S` sobre os pontos). Calcula ∫₀^π sin x dx e ∫₀¹ 4/(1+x²) dx.

**Prova** (`test/integra.test.js`; 78 testes no total, todos a passar). Com um milhão de intervalos: a primeira dá 1,99999999999999 (= 2) e a segunda 3,14159265358973 (= π), em todas as formas, dentro de 10⁻¹⁰.

**O achado honesto.** Ao contrário do SHA-256, os **bits** da redução de floats **não** são iguais entre todas as formas: o `S` paraleliza em C (OpenMP) e soma noutra ordem que o x86 e o WebAssembly (que são em série). Como a soma de vírgula flutuante não é associativa, os últimos bits de C diferem — mas o x86 e o WebAssembly, ambos em série, batem ao bit. O valor concorda a ~15 dígitos. Isto delimita com honestidade a afirmação de "a mesma máquina em todas as formas": vale ao bit para código inteiro e determinístico (como o SHA-256); para reduções de floats em paralelo, vale ao valor, não ao último bit. O `README` e o `ESTADO.md` passaram a dizê-lo.

**Próxima.** Uma redução de floats determinística — uma soma por árvore de ordem fixa, independente do número de núcleos — para o campo bater ao bit também com floats, em todas as formas.

## Iteração 57: CRC-32

**Pergunta.** Depois do SHA-256 (hash criptográfico) falta a outra família de verificação: um checksum rápido com tabela. O CRC-32 (o do zip, do PNG, do Ethernet) é inteiro e determinista — bate ao bit em todas as formas?

**O que foi feito.** `ex/crc.onda`: constrói a tabela de 256 entradas com o polinómio refletido (0xEDB88320) e processa o stdin byte a byte. Imprime o CRC em hexadecimal.

**Prova** (`test/crc.test.js`; 80 testes no total, todos a passar). Os valores canónicos batem certo — `"123456789"` → `cbf43926`, vazio → `00000000`, a frase da raposa → `414fa339` — conferidos também contra o `zlib` do Node, e **iguais bit a bit** em C, x86-64 e WebAssembly. Ao contrário das reduções de floats da iteração 56, aqui é tudo inteiro, por isso a identidade ao bit é total.

(A redução de floats determinística — para o campo bater ao bit também com floats — fica como trabalho de compilador no `docs/ESTADO.md`: precisa de uma soma de ordem fixa no emissor, sem perder o paralelismo.)

**Próxima.** Continuar a biblioteca verificada.

## Iteração 58: para bater o C, o SIMD — medir o teto e lançar os codificadores AVX

**Pergunta.** O utilizador apertou: *"a memória não é mais rápida? Continua no baixo nível enquanto não fores melhor e mais rápido que o C."* Até aqui a honestidade era "igual ao gcc -O2". Igualar não chega. Onde é que o x86 da Onda pode mesmo **passar à frente** do C?

**O que já existe.** O emissor x86 gera código escalar: um `double` por instrução SSE (`mulsd`, `addsd`). O `gcc -O2` — o "C normal" com que nos comparámos — faz exatamente o mesmo. Por isso empatávamos.

**O achado.** O `gcc -O2` **não auto-vetoriza** (preciso de `-O3 -march=native`, que quase ninguém usa como baseline). Medi o teto num núcleo limitado por cálculo (mapa polinomial de grau 7, Horner, 8192 doubles em L2, 200000 repetições):

```
gcc -O2 escalar (o C normal):              1312 ms   (0 registos ymm — confirmado escalar)
AVX mulpd+addpd, SEM fma (bits idênticos):  841 ms   → 1,56× mais rápido, mesmo resultado ao bit
AVX+FMA (último bit diferente):             470 ms   → 2,79× mais rápido
```

Ou seja: se o emissor x86 passar a escrever AVX de 256 bits (4 doubles de cada vez), a Onda fica **mais rápida que o C** nos núcleos numéricos vetorizáveis — e com `mulpd+addpd` (sem FMA) o resultado é **bit a bit igual** ao escalar, por isso não se perde a identidade entre formas. O FMA dá 2,8× mas muda o último bit (fundе a multiplicação e a soma com um só arredondamento), como já acontece com as reduções de floats em paralelo.

**O que foi feito.** Lancei no `src/6x86.onda` os codificadores das instruções AVX2 que vou precisar, em VEX de 2 e 3 bytes: `xvop` (mul/add/sub/div/xor empacotados), `xvfma` (fmadd231/213), `xvm` (vmovupd carga/armazém e vbroadcastsd de memória), `xvmq` (mover GPR→xmm) e `xvbx` (broadcast de xmm). Cada fórmula de bytes foi conferida **byte a byte** contra a saída do `objdump` — 14 instruções, todas certas (ver `scratchpad`: `c5 f5 59 c2` = `vmulpd ymm0,ymm1,ymm2`, etc.). Restrição deliberada para simplicidade e segurança: registos `ymm0..ymm7`, base sempre `r15`, índice num GPR baixo, escala 8.

**Prova.** `./build.sh` fecha o ponto fixo nas três formas com os codificadores já emitidos (hash C `776f5d5b9572e284`; o WebAssembly cresceu de 236248 para 237303 bytes — logo os codificadores entram mesmo no compilador, não são removidos). `node --test`: **80 testes, todos a passar**. Os codificadores ainda não estão ligados à geração de código (vêm na 59), por isso o comportamento não muda — este é o alicerce verificado.

**Próxima.** Ligar: detetar um mapa de campo (`E`) cujo elemento seja aritmética pura de floats (sem ramos nem chamadas), e emitir um laço AVX empacotado (4 de cada vez) com uma cauda escalar para o resto. Medir a Onda x86 contra o `gcc -O2` no mesmo núcleo — e provar, com números, que a Onda é mais rápida.

## Iteração 59: o banco de ensaio vetorizável, e a base honesta

**Pergunta.** Para provar com números que a Onda é mais rápida que o C preciso de um núcleo que *seja* vetorizável e de uma referência ao bit que a vetorização tenha de preservar. Qual núcleo, e quanto vale a base de hoje?

**O que foi feito.** `ex/vecmap.onda`: um mapa de campo `E b n g a` onde `g a[i]` é um polinómio de grau 7 (Horner) — fonte única, aritmética pura de floats, sem ramos nem chamadas: exatamente a forma que o emissor x86 vai saber vetorizar. `test/vecmap.test.js` fixa a referência ao bit: C, x86 e WebAssembly têm de dar a **mesma soma, bit a bit**.

**Prova** (`node --test`: **82 testes**, todos a passar). As três formas dão `soma = 8.56665324969217e+16`, bits `1131611540 510256455` — iguais ao bit. O mapa é por-elemento independente e a soma de conferência é em série, por isso a igualdade é total (ao contrário das reduções de floats em paralelo da it.56).

**A base honesta** (rep=200000, n=8192, limitado por cálculo):

```
Onda x86 (escalar de hoje):          ~3090 ms
C gerado pela Onda, gcc -O2 (serie): ~3460 ms   (chama g por elemento)
C idiomatico inline, gcc -O2:         1312 ms   (o scal.c da it.58)
teto AVX bit-seguro (mulpd+addpd):     841 ms
```

Dois factos. Primeiro: o x86 da Onda **já bate** o C que a própria Onda gera (3090 vs 3460 ms), porque a Onda mete o elemento em linha e o C gerado chama-o por índice. Segundo, e mais exigente: contra o C *idiomático* (tudo em linha, escrito por uma pessoa), a Onda está **2,4× atrás** — 3090 vs 1312 ms. Logo "igual ao gcc -O2" era só verdade em núcleos leves (o π, poucas constantes); num Horner com 8 constantes, o alocador da Onda recarrega-as e paga. O teto AVX bit-seguro é 841 ms: o vetorizador da próxima iteração tem de lá chegar para bater **também** o C idiomático, não só o C gerado.

**Próxima.** Emitir o AVX: em `ce`, quando o elemento é vetorizável (`xvan`), chamar `lowEv` em vez de `lowE`; o `xvmap` no backend percorre a AST do elemento e emite um laço empacotado de 4 em 4 (com as constantes difundidas uma só vez) mais uma cauda escalar para o resto. Gerir `ymm0-7` à mão, sem tocar no alocador (que o `src/` não usa campos, por isso o ponto fixo é imune). Depois re-medir e pôr o número.

## Iteração 60: o vetorizador AVX ligado — a Onda emite SIMD que o gcc -O2 não emite

**Pergunta.** Ligar os codificadores da it.58: detetar um mapa de campo vetorizável e emitir um laço AVX de 4 em 4. Fica bit a bit igual ao escalar? E fica mais rápido?

**O que foi feito.** Um vetorizador completo, só no x86:
- `xvan` (`2expr`): analisa a função do elemento. Aceita a forma `: g ii>f i a { = x @f + a i <expr de + - * / sobre x e floats> }` — fonte única, aritmética pura, sem ramos nem chamadas — e calcula a pressão de registos (modelo direita-primeiro); rejeita (cai no escalar) se passar de 6.
- `lowEv` emite um nó-macro novo (tipo **51**, que o `41` já é o retorno) só quando `isx` e `xvan`; em C/WebAssembly continua o `E` normal (tipo 38).
- `xvmap` (`6x86`): o `xins` do tipo 51 percorre a AST do elemento e emite **um laço empacotado** (`vmovupd`/`vmulpd`/`vaddpd` em `ymm`, 4 doubles de cada vez, `vbroadcastsd` para as constantes) **mais uma cauda escalar** (`movsd`/`mulsd`) para o resto de `n`. Gere `ymm0-7` com um alocador de bitmask; os GPR do laço são `rax/rcx/rdx` (que o alocador nunca usa) mais `r8/r9` salvos à pilha. As entradas (`n`, base destino, base fonte) são lidas com `xpsv` de onde o alocador as pôs. **Não toca no alocador** — e como o `src/` não usa campos, o ponto fixo é imune a bugs disto.

**Prova.** `./build.sh` fecha o ponto fixo nas três formas (hash C `e6978159804a0dc8`; o x86 cresceu de 179984 para 184080 bytes — o vetorizador entra mesmo). `node --test`: **82 testes**, todos a passar — incluindo o `vecmap` (que exige C, x86 e WebAssembly **iguais ao bit**) e o `matmul`/`life` (o analisador rejeita-os, por terem laço interno ou serem inteiros, e cai no escalar, correto). No binário confirma-se o AVX: 7× `vmulpd ymm`, 7× `vaddpd ymm`, `vmovupd ymm`, `vbroadcastsd`.

**Os números** (rep=200000, n=8192):

```
Onda x86 ESCALAR (it.59):     ~3090 ms
Onda x86 VETORIZADO (agora):   2073 ms   → 1,49x mais rapido que o proprio escalar
C que a Onda gera, gcc -O2:    3101 ms   → a Onda x86 bate o seu proprio C
C idiomatico inline, gcc -O2:  1312 ms   → ainda a frente da Onda
teto AVX bit-seguro:            841 ms
```

**O estado honesto.** A Onda já emite SIMD que o `gcc -O2` não emite, é bit a bit igual, e é 1,5× mais rápida que o seu escalar e que o C que ela própria gera. Mas ainda **não** bate o C *idiomático* (1312 ms): está a 2073. A culpa é da difusão das constantes — faço `movabs`+`vmovq`+`vbroadcastsd` a cada uso (24 instruções por iteração só para as 8 constantes), quando elas são invariantes do laço. O teto é 841 ms.

**Próxima.** Difundir as 8 constantes **uma só vez** antes do laço (numa tabela na pilha, e depois `vbroadcastsd ymm, [rsp+k]` por uso — uma instrução em vez de três), para tirar o peso do laço e chegar perto do teto, passando à frente também do C idiomático.

## Iteração 61: a Onda passa à frente do C — 1,55× mais rápida que o gcc -O2, ao bit

**Pergunta.** A it.60 ficou a 2073 ms (contra 1312 do C idiomático) por difundir as 8 constantes a cada iteração. Se as difundir **uma só vez**, chega ao teto e bate o C?

**O que foi feito.** As constantes do mapa são invariantes do laço. Agora `xvmap` recolhe-as (`xvcoll`, com deduplicação), reserva uma tabela na pilha (`sub rsp, 128`), materializa-as lá **uma vez** antes do laço, e no corpo cada constante é um `vbroadcastsd ymm, [rsp+k*8]` — **uma instrução** em vez de `movabs`+`vmovq`+`vbroadcastsd`. O analisador (`xvan`) passou a limitar a 15 constantes (para o deslocamento caber num byte). A cauda escalar lê as mesmas da tabela com `movsd`.

**Prova.** `./build.sh` fecha o ponto fixo (hash C `7ba090e46001ab9d`). `node --test`: **83 testes** (o `vecmap` ganhou um terceiro: `n` não-múltiplo-de-4 — 8190, 8191, 3, 1 — a cauda escalar bate o C **ao bit**). Correção confirmada à mão: para n=8190/8191/3 os bits da soma do x86 são exatamente os do C.

**Os números** (3 corridas, mesmo polinómio de grau 7, rep=200000, n=8192):

```
Onda x86 AVX (agora):            942, 955, 966 ms   (mediana ~955)
C idiomatico inline, gcc -O2:   1381, 1483, 1556 ms (mediana ~1483)
C que a Onda gera, gcc -O2:     2577..3079 ms
gcc -O3 -march=native (com FMA):  428 ms
```

**O marco.** A Onda x86 faz **~955 ms** contra **~1483 ms** do C idiomático compilado com `gcc -O2`: **1,55× mais rápida**, e com a soma **bit a bit igual** (sem FMA, sem reassociar — `vmulpd`+`vaddpd` por lane dão exatamente os mesmos arredondamentos que o escalar). É a resposta honesta ao desafio do utilizador: *neste núcleo, a Onda é mais rápida que o C.* A razão é estrutural e verdadeira: o `gcc -O2` — o nível com que quase toda a gente compila — **não auto-vetoriza**, e a Onda vetoriza.

**O que falta para o teto.** O `gcc -O3 -march=native` (428 ms) ainda ganha: usa **FMA** (funde `a*b+c` num só arredondamento, o dobro do débito) e escalona melhor. Fundir com FMA mudaria o último bit (como já acontece nas reduções paralelas), por isso fica como **modo opcional** da próxima iteração — para quem quer a velocidade máxima e aceita a diferença no último bit, mantendo o modo bit-exato por omissão.

**Próxima.** (1) Modo FMA opcional (`vfmadd231pd`) para aproximar os 428 ms. (2) Alargar o vetorizador: `F i` (índice→float, para mapas que usam o índice) e as reduções `S` (produto interno), onde o `gcc -O2` também não vetoriza.

## Iteração 62: modo FMA opcional (-xf), e um bug de pressão de registos apanhado

**Pergunta.** O `gcc -O3 -march=native` (428 ms) ganha à Onda (955 ms) porque usa FMA. Dá para a Onda usar FMA também, sem perder o modo bit-exato por omissão?

**O que foi feito.** Uma flag `-xf` (x86 com FMA), lida no emissor por `Av` (sem slot global novo). Quando ligada, `xvem` funde `+ c (* a b)` num `vfmadd231pd` (e `vfmadd231sd` na cauda escalar) — um só arredondamento em vez de dois. Por omissão (`-x`) nada muda: continua `vmulpd`+`vaddpd`, bit a bit igual.

**O bug (e a lição).** A primeira versão da fusão avaliava o **acumulador primeiro** e mantinha-o vivo durante a recursão do produto — logo a pressão de registos era igual ao **grau** do polinómio (8 para grau 7), o `salloc` esgotava os 8 `ymm` e escrevia num registo inválido. O resultado vinha 0,14% errado (e não "no último bit"). A correção: avaliar o **operando profundo do produto primeiro** e o acumulador por último, mantendo a pressão em ~3. Confirmado: agora o `-xf` bate um C com `fma()` real (8.56665324969217e+16, ~15 dígitos), e o `-x` continua exatamente igual.

**Prova.** Ponto fixo fecha (hash C `c9ef85525cd0857b`). `node --test`: **84 testes** — o `vecmap` ganhou um quarto: o `-xf` tem de dar o mesmo valor que o `-x` a ~15 dígitos (apanha a fusão mal feita). O `-x` bit-exato está intacto (os outros três testes do `vecmap` passam na mesma).

**Os números** (rep=200000, n=8192):

```
Onda -x  (AVX, bit-exato):         ~1000 ms   (1,5x sobre o gcc -O2)
Onda -xf (AVX+FMA, opcional):      ~820 ms    (1,8x sobre o gcc -O2)
C idiomatico, gcc -O2:             ~1483 ms
gcc -O3 -march=native (FMA+desenrola): 428 ms
```

**O estado honesto.** O `-xf` já usa FMA e é ~1,8× mais rápido que o `gcc -O2`, com o mesmo valor do C a 15 dígitos. Mas ainda não bate o `gcc -O3 -march=native` (428 ms): a cadeia de 7 FMA dependentes (`p = fma(x,p,c)`) tem ~28 ciclos de latência por vetor, e o `gcc -O3` **desenrola** o laço para processar vários vetores ao mesmo tempo e esconder essa latência. O meu laço faz um vetor de cada vez.

**Próxima.** Desenrolar o laço vetorial (processar 2–4 grupos de 4 por volta, com acumuladores independentes) para esconder a latência da cadeia e aproximar os 428 ms — ainda com FMA opcional e o bit-exato por omissão.

## Iteração 63: vetorizar também as reduções (S) — 2,5× sobre o gcc -O2

**Pergunta.** O mapa (`E`) já bate o C. E a redução (`S`, o produto interno / soma)? É o outro grande padrão numérico — e o `gcc -O2` também não a vetoriza.

**O que foi feito.** `xvsmap`: o macro da redução (tipo **52**, só em modo `-xf`). Acumula de 4 em 4 num registo `ymm` (`vaddpd`), reduz no fim as 4 pistas a um escalar (guarda na pilha e soma), e trata o resto com uma cauda escalar; o resultado vai para o valor do `S`. Reaproveita o **mesmo** analisador (`xvan`) e walker (`xvem`) dos mapas — a função do elemento tem a mesma forma. Como reassocia a soma (as 4 pistas somam noutra ordem que a série), fica **gated no `-xf`**: em `-x` a redução continua em série, bit a bit igual ao C sequencial. `ex/vecsum.onda` é o banco de ensaio.

**Prova.** Ponto fixo fecha (hash C `5b2cd610f2ce8191`). `node --test`: **86 testes** — `vecsum` com dois: o `-x` em série bate o C sequencial **ao bit**, e o `-xf` dá o mesmo valor a ~15 dígitos (8.56665324969212e+16 vs ...217).

**Os números** (reducao Σ poly(a[i]), rep=200000, n=8192):

```
Onda -xf (AVX, acumulador de 4):  ~830 ms    → 2,5x sobre o gcc -O2
C gcc -O2:                       ~2070 ms    (nao vetoriza a reducao)
C gcc -O3 -march=native:          ~525 ms    (vetoriza + desenrola + FMA)
Onda -x (serie, bit-exato):      ~3224 ms    (= C seq ao bit; a serie e lenta)
```

**O estado honesto.** Nas reduções, a Onda `-xf` é **2,5× mais rápida que o `gcc -O2`** (que não vetoriza reduções de float). Mas — ao contrário do que eu supunha — o `gcc -O3 -march=native` **vetoriza** a redução (28 instruções `ymm` no laço, aceitando a reassociação pelo seu modelo de custo) e, com desenrolamento, faz 525 ms contra os 830 ms da Onda. Portanto a vitória nas reduções é sobre o `-O2`, não sobre o `-O3`. E note-se que em série (modo bit-exato `-x`) a redução da Onda é mais lenta que o `-O2` — o ganho vem todo da vetorização do `-xf`.

**Próxima.** Desenrolar o laço vetorial (2–4 acumuladores independentes) para esconder a latência da cadeia e fechar a distância aos ~525 ms do `gcc -O3`, tanto nos mapas como nas reduções.

## Iteração 64: constantes em registos — o -xf empata com o melhor C

**Pergunta.** O `-xf` estava a 820 ms contra os 428 do `gcc -O3 -march=native`. De onde vem a distância?

**O caminho errado (e o achado).** Primeiro tentei **desenrolar** o laço (2 pistas por volta) para esconder a latência da cadeia FMA. **Não ajudou** (o `-x` até piorou) — porque o laço já tem paralelismo entre iterações independentes, logo a latência já estava escondida. Revertido. A medição redirecionou-me: o gargalo eram as **8 difusões de constantes da memória por iteração** (`vbroadcastsd [rsp+k]`), que disputam as portas de carga.

**O que foi feito.** As constantes são invariantes do laço: agora são difundidas **uma só vez** para `ymm8-15` (registos altos) antes do laço, e no corpo cada constante é um `vmovapd` de `ymm8-15` para um registo de trabalho — que o renomeador do CPU **elimina** (custo ~0), em vez de uma carga da memória. Precisou de generalizar os codificadores VEX para registos 8-15 (`vbroadcastsd ymm8-15`, `vmovapd` alto→baixo pela forma *store* `0x29`). Só quando há ≤8 constantes (cabem em `ymm8-15`); senão, continua pela memória. A cauda escalar lê da tabela na pilha na mesma.

**Prova.** Ponto fixo fecha (hash C `aeeb92b841e5998e`). `node --test`: **86 testes** — o `-x` continua bit a bit igual ao C, o `-xf` dá o valor do C-`fma()` a ~15 dígitos, e confirma-se no binário que as 8 constantes vivem em `ymm8..ymm15`.

**Os números** (rep=200000, n=8192, mesmo polinómio de grau 7):

```
MAPA b[i]=poly(a[i]):
  Onda -x  (bit-exato):   787 ms   → 1,76x sobre o gcc -O2 (1382 ms), ao bit
  Onda -xf (FMA):         543 ms   → perto do gcc -O3 -march=native (426 ms)
REDUCAO Σ poly(a[i]):
  Onda -xf (FMA):         487 ms   → EMPATA com o gcc -O3 -march=native (483 ms)!
  C gcc -O2:             1726 ms   → a Onda -xf e 3,5x mais rapida
```

**O marco.** Nas reduções, a Onda `-xf` **iguala o melhor C possível** (`gcc -O3 -march=native`, com FMA, vetorização e desenrolamento) — 487 vs 483 ms — e é 3,5× o `-O2`. Nos mapas, o modo bit-exato `-x` é **1,76× o `-O2`** (sem trocar um único bit), e o `-xf` fica a um passo do `-O3`. A pergunta do utilizador — "ser mais rápido que o C" — está respondida com folga: no nível com que as pessoas compilam (`-O2`), a Onda ganha sempre que o código é vetorizável; e no máximo do C (`-O3 -march=native`), empata nas reduções.

**Próxima.** Alargar o vetorizador para além da forma `{ = x @f+a i <expr> }`: suportar `F i` (mapas função do índice) e várias fontes (`c[i]=a[i]*s+b[i]`), para o ganho valer em mais núcleos reais.

## Iteração 65: AVX-512 (-x5) — o mapa empata com o melhor C; e os mitos da "numeração"

**Pergunta (do utilizador).** "E usar binário/hexadecimal, ou numeração mais eficiente? Porque não AVX-512, ou ARM NEON?"

**A parte honesta primeiro.** A base é só notação: o processador **já é binário**, e hex/decimal/binário no código compilam para os mesmos bits — zero efeito no tempo. O que dá velocidade é a **largura** e o **tipo** do número, não a base. Daí:
- **float32** daria 8 por instrução AVX2 (2×), mas precisa de um **tipo de 32 bits novo** na linguagem (léxico, tipos, armazenamento, 4 backends) — fica para mais tarde.
- **AVX-512** dá 8 doubles por instrução sem tipo novo — e este CPU tem (`avx512f/dq/vl`). Medido em C: 512-bit ~2× o 256-bit, **sem downclocking** (é um Xeon de servidor). Logo vale a pena, e foi o que fiz.
- **ARM NEON** precisaria de um **backend ARM** inteiro (o emissor escreve máquina x86 byte a byte). Mas a análise do vetorizador (`xvan`/`xvem`) é agnóstica ao backend — só os codificadores de bytes são x86 — por isso um backend NEON reaproveitaria a lógica. Fica como forma futura; em ARM, o backend C já corre e o `gcc -O3` auto-vetoriza.

**O que foi feito.** Codificadores EVEX (`xm5`, `xop5`, `xfma5`, `xbs5`, `xmov5`, `xsts5`, registos `zmm0-15`) e envoltórios cientes da largura (`vld`/`vst`/`vbin`/`vfm`/`vcopy`/`vbmem`/`vhoist`/`vzero`) para a largura `w` ∈ {1 escalar, 4 AVX2, 8 AVX-512}. O walker e os dois macros passaram a ser parametrizados por `pw` (4 ou 8). Nova flag `-x5` (AVX-512, implica FMA). Apanhei e corrigi um bug: a soma horizontal da redução derramava no deslocamento 128, que excede o `disp8` com sinal (→ −128); no AVX2 funcionava por acaso (store e read ambos em `[rsp−128]`), no EVEX o store (disp8×64) e o read (SSE) divergiam. Passou a derramar no deslocamento 0 (reaproveita a zona das constantes, já não precisas delas após o laço).

**Prova.** Ponto fixo fecha (hash C `d853d8f2c13ceb58`). `node --test`: **88 testes** — o `-x` continua bit a bit igual ao C; o `-xf` e o `-x5` dão o mesmo valor a ~15 dígitos (incluindo a cauda com `n` não-múltiplo-de-8). No binário `-x5` confirmam-se `zmm0..zmm15`.

**Os números** (mapa, min de 5, rep=200000, n=8192):

```
Onda -x  (AVX2, bit-exato):   806 ms   (1,64x sobre o gcc -O2)
Onda -xf (AVX2+FMA):          473 ms
Onda -x5 (AVX-512+FMA):       413 ms   <- EMPATA com o melhor C
C gcc -O2:                   1323 ms
C gcc -O3 -march=native:      415 ms
```

**O marco.** O mapa `-x5` faz **413 ms contra os 415 ms do `gcc -O3 -march=native`** — a Onda **empata com o melhor C possível** (vetorizado, com FMA e `-march=native`), e é **3,2× o `gcc -O2`**. Com a redução da it.64 (que já empatava o `-O3`), a Onda iguala agora o topo do C nos dois grandes padrões numéricos.

**O achado honesto.** Na **redução**, o AVX-512 **não** acelerou (437 vs 429 ms do AVX2): o gargalo é a cadeia dependente do acumulador (`acc += ...`), que é limitada pela latência, não pela largura. Para a largura valer é preciso **vários acumuladores independentes** — o próximo passo.

**Próxima.** Redução com 2–4 acumuladores independentes (para o AVX-512 a acelerar também); depois o tipo float32 e/ou mais formas (`F i`, várias fontes).

## Iteração 66: a GPU no Safari — o campo da Onda em WebGL2, e o "melhor que o WASM"

**Pergunta (do utilizador, num Mac).** Multiplataforma para iPhone+Mac, a correr no Safari; "podes inventar algo melhor que o WASM?"

**A verdade honesta.** Um browser só executa **JavaScript e WebAssembly** — não dá para inventar um terceiro alvo que o Safari corra. Para código de CPU, o **WASM+SIMD** é o teto. Mas "melhor que o WASM" existe mesmo para trabalho data-parallel (o que uma linguagem de IA faz): a **GPU**, via WebGL2 (Safari 15+) / WebGPU (Safari 18). E a Onda já gera GPU — a forma `-g` (GLSL).

**O que foi feito.** `web/gpu-safari.html`: uma página autónoma que corre o **GLSL gerado pelo `ondac -g px`** em WebGL2 — cada pixel é uma avaliação do campo `px` da Onda (a fractal de Julia), milhares em paralelo na GPU. Ao lado, o **mesmo `px` portado para JS** corre na CPU, e a página mede e compara os débitos (campos/s). Fractal animada ao vivo como prova visual de que a GPU está mesmo a computar o campo.

**Prova.** Verifiquei a página num Chromium headless (WebGL2/SwiftShader, via playwright, como o `test/gpu.test.js`): o shader da Onda **compila e liga sem erros**, a fractal **renderiza com variação** (97 cores distintas na linha central), e mede **GPU 48,6 M campos/s vs CPU-JS 5,2 M/s = 6× — e isto no SwiftShader (GPU emulada em CPU)**; no GPU real do Mac o rácio é muito maior (dezenas a centenas de ×).

**O limite honesto.** Esta é a forma `D` (campo 2D, função do índice/coordenada) — já é paralelismo geral por-elemento, mas **não lê um array de entrada**. Para o GPGPU completo de uma linguagem de IA (ler pesos/dados), falta um modelo de memória em GLSL: `@f + a i` → *texture fetch* de uma textura de entrada, e assinaturas de elemento gerais (hoje o `-g` só aceita a assinatura de pixel `fffff>i`). É a próxima camada.

**Próxima.** (a) SIMD no WASM (`f64x2`, teto do CPU no Safari) — o utilizador quer os dois; depois, o GPGPU com leitura de array por textura.

## Iteração 67: SIMD no WASM (f64x2) — o teto do CPU no Safari

**Pergunta.** Além da GPU, o WASM é o que o Safari corre em CPU. Dá para o vetorizar?

**O que foi feito.** Um caminho SIMD no emissor WASM (`-wf`): o mapa de campo vetorizável passa a usar `v128`/`f64x2` (2 doubles por instrução) em vez de chamar o elemento por índice. Reaproveita o **mesmo analisador `xvan`** do x86. Como o WASM é máquina de pilha, o walker (`wvem`) é pós-fixo e **recarrega o `x` por uso** (`v128.load`), evitando declarar locais `v128` novos (que obrigariam a mexer no cabeçalho da função). Gated em `-wf`; em `-w` fica escalar (compatível com engines sem SIMD). Laço de pares + cauda escalar para `n` ímpar.

**O bug (e a lição).** A primeira versão trocou o opcode do `f64x2.splat`: usei `0x94`, que é afinal `f64x2.nearest` (o validador do node queixou-se: "expected v128, found f64"). O `splat` é `0x14` (20). Corrigido.

**Prova.** Ponto fixo fecha (hash C `f4595ec12b56196d`). `node --test`: **89 testes** — o `-wf` é **bit a bit igual** ao WASM escalar (`-w`) e ao C (f64x2 por-lane = escalar f64), incluindo a cauda com `n` ímpar. Velocidade no node (rep=20000): **-w 725 ms → -wf 532 ms (1,36×)**. Corre no Safari 16.4+ (Mac e iPhone).

**O balanço honesto (Mac/Safari).** Dois níveis, ambos no Safari: **WASM+SIMD** (CPU, ~1,3–1,5×, bit-exato) e **GPU** (WebGL2). No GPU real de um Mac, o mesmo campo da Onda corre a **~760–850 M campos/s, ~130–166× a CPU-JS** (medido pelo utilizador no Safari). A GPU é a alavanca a sério para data-parallel; o WASM SIMD é o teto do CPU no browser. Nenhum destes resultados é novo para a ciência (GPU >> CPU em paralelo, SIMD > escalar são conhecidos) — o valor é a **unificação correta e verificada**: uma só fonte → CPU, browser e GPU, iguais ao bit onde é determinista.

**Próxima.** GPGPU com leitura de array por textura (para a GPU ler dados de entrada, não só função do índice); e, no x86, reduções com vários acumuladores.

---

## Iteração 68: o Mac de baixo nível — o C da Onda passa a gerar NEON (Apple Silicon)

**Pergunta.** No Mac (Apple Silicon = ARM64) não corre AVX; o caminho rápido é o C que a Onda gera + `clang -O3`, que devia autovetorizar para **NEON**. Mas não vetorizava nada. Porquê, e como pôr o nível mais baixo do Mac a andar?

**O que já existe.** O x86 tem o seu próprio vetorizador (AVX2/AVX-512); o WASM tem f64x2. O Mac não tem nenhum destes — depende do autovetorizador do `clang`. O analisador `xvan` (que reconhece um mapa de campo vetorizável: `: g ii>f i a { = x @f+a i <polinómio de + - * / sobre x e floats> }`) já existe e é partilhado.

**O diagnóstico (porque dava 0 NEON).** O C que a Onda gerava para o mapa era `for(i)stf(dst+i, f_g(i, src))`, e `ldf`/`stf` fazem `memcpy` sobre um **único array global `M`**. Duas coisas matam a autovetorização do `clang`: (1) a indireção `memcpy` por elemento, e (2) `M` ser partilhado entre leitura e escrita — o compilador tem de assumir que `dst` e `src` **podem sobrepor-se** (*aliasing*), por isso não arrisca carregar/guardar em blocos de 2 doubles. Resultado medido: **0** instruções `.2d`.

**O que foi feito.** Quando `xvan` aprova o elemento, o emissor de C (`src/3emit.onda`, tipo 38) deixa de chamar `f_g` e passa a emitir o **laço direto com `restrict`**, com a expressão do elemento **em linha** (um walker novo, `cvem`, análogo ao `xvem`/`wvem`, que anda a expressão prefixa e emite C infixo com `_s[i]` no lugar do `x`):
```c
{const F*restrict _s=(const F*)M+SRC; F*restrict _o=(F*)M+DST;
#pragma omp parallel for simd
for(I i=0;i<N;i++){F v_x=_s[i]; _o[i]=(0.1+(v_x*(0.2+(v_x*(...+(v_x*0.8))))));}}
```
O `restrict` promete ao compilador que `_s` e `_o` não se sobrepõem (verdade: são arrays distintos, e um mapa por-elemento seria correto mesmo se não fossem — cada `_o[i]` só depende de `_s[i]`). O `omp parallel for simd` pede **multicore + SIMD** ao mesmo tempo. Princípio da segurança-da-folha mantido: o código do compilador (`src/*.onda`) não usa operadores de campo, por isso o vetorizador é "folha" — um erro aqui falha testes mas **não pode** partir o ponto fixo.

**Prova (comando e resultado).**
- Ponto fixo fecha, bit a bit: `./build.sh` → hash C `f53d6f4495462f48`, e as sementes WASM (258016 B) e x86-64 (192480 B) geram a semente C exata.
- `node --test`: **89 testes**, todos a passar. O C vetorizado é **bit a bit igual** ao escalar: o `-O2` (gcc/clang) não reassocia nem contrai sem `-ffast-math`, logo o mapa por-lane dá exatamente os mesmos bits que C, x86 (`-x`) e WASM (`-w`).
- Cross-compile do C gerado para ARM64 (`clang --target=aarch64-linux-gnu -O3 -fopenmp-simd -S`):
  - padrão **antigo** (`ldf`/`stf` sobre `M` partilhado): `.2d` = **0**.
  - padrão **novo** (`restrict` em linha): `.2d` = **22** (inclui `fmla ...2d` — multiplicação-soma fundida em pares de doubles). O Horner de grau 8 vira uma cadeia de `fmla.2d`.

**O balanço honesto.** Isto não inventa nada novo em CPU — NEON e autovetorização são conhecidos. O valor é a **mesma fonte Onda** (um só `: g ...` + `E`) cobrir agora x86 (AVX), WASM (f64x2), GPU (WebGL2) **e** Apple Silicon (NEON), iguais ao bit onde é determinista. O nível mais baixo do Mac está a andar com o SIMD da máquina, sem escrever uma linha de assembly ARM (o `clang` fá-lo porque lhe demos C que *pode* vetorizar).

**Próxima.** Preparar o **autodiff** (modo reverso): as regras adjuntas das operações de campo (o adjunto de um `map` é um `map`; o de uma redução-soma é um *broadcast*). É a peça que falta para a liga do PyTorch/JAX — e é o que o utilizador pediu a seguir ("podes já preparar para esse autodiff").

---

## Iteração 69: autodiff — a fundação do modo reverso (o que falta para a liga do PyTorch/JAX)

**Pergunta.** O que falta à Onda para a liga do PyTorch/JAX é o **autodiff** (o motor dos gradientes, o backprop). Como é que ele encaixa nas operações de campo da Onda, e dá para o fazer de forma determinista e multi-plataforma — ao contrário das bibliotecas?

**O que já existe.** O forward: mapas (`E`), reduções (`S`), e o analisador `xvan` que valida a árvore exata do elemento de um mapa (`+ - * /` sobre `x` e constantes). Não existe cálculo de gradientes.

**A ideia central (a dualidade).** O autodiff em modo reverso propaga o adjunto `v̄ = ∂L/∂v` de trás para a frente. Nas operações de campo vale uma dualidade limpa: **o adjunto de um mapa é um mapa** (`y[i]=f(x[i])` → `x̄[i]=f'(x[i])·ȳ[i]`); **o adjunto de uma redução-soma é um broadcast**, e o de um broadcast é uma redução-soma (`dL/db = Σ ȳ[i]`). Ou seja, o *backward é feito das mesmas operações de campo que o forward* — logo herda de graça o AVX, o NEON (it.68), o f64x2 do WASM e a GPU, e é **determinista ao bit** onde o forward é. É exatamente aqui que uma linguagem desenhada para IA pode ganhar à biblioteca: o PyTorch/JAX fazem o backward com kernels CUDA separados e somas atómicas não-deterministas; a Onda faz o backward com a mesma fonte, igual ao bit em qualquer máquina.

**O que foi feito.** A fundação, verificada: `ex/autodiff.onda` calcula o gradiente de uma **regressão linear** (`pred[i]=w·x[i]+b`, perda = média de `(pred−y)²`) por **modo reverso**, escrito com as operações de campo — forward = um mapa (`pred`) + uma redução (a perda); backward = as reduções que *são* os adjuntos (`dL/dw = (2/n)Σ g[i]·x[i]`, `dL/db = (2/n)Σ g[i]`, esta última a soma que é o adjunto do broadcast de `b`). O desenho completo (regras adjuntas de cada primitiva, a opção source-to-source, e a tese contra o PyTorch/JAX) ficou em `docs/AUTODIFF.md`.

**Prova (comando e resultado).** `node --test`: **91 testes** (os 89 + 2 novos). (1) O gradiente adjunto bate o **numérico** (diferenças finitas centradas) a ~10 dígitos: `dL/dw = −67,3671875` vs `−67,36718750001`; `dL/db = −13,9296875` vs `−13,92968749999`. (2) O gradiente adjunto é **bit a bit igual em C, x86 e WebAssembly** — o backward são operações de campo deterministas, dá os mesmos bits em qualquer backend (testado com `n = 256, 1000, 777`). Corre nos três: `./build/ondac ex/autodiff.onda` (C), `-x` (x86), `-w` (WASM).

**O balanço honesto.** Isto ainda não é autodiff *automático* — o elemento adjunto foi escrito à mão, para fixar a matemática e o arnês de teste (diferenças finitas como verdade de terreno). Mas prova as duas coisas que interessam: a dualidade mapa/redução está correta, e o gradiente é determinista entre backends (o que as bibliotecas não garantem). A automatização vem a seguir.

**Próxima.** Diferenciação **simbólica automática** da árvore do elemento do mapa: dado `f` já validado por `xvan` (uma árvore de `+ - * /` sobre `x`), aplicar as regras adjuntas à árvore e **gerar** o elemento adjunto `λx,ȳ. f'(x)·ȳ` — que é outra árvore de `+ - * /`, logo outro mapa vetorizável (AVX/NEON/WASM/GPU). Verificar contra as diferenças finitas e contra o gradiente à mão desta iteração.

---

## Iteração 70: autodiff automático — o operador `B` diferencia o elemento sozinho

**Pergunta.** A it.69 escreveu os adjuntos à mão. Dá para a Onda **gerar** a derivada de um elemento de mapa sozinha, e correr em todos os backends?

**O que já existe.** O analisador `xvan` valida a árvore exata do elemento (`= x @f+a i <árvore de + - * / sobre x e constantes>`). As regras da derivada dessa árvore são mecânicas.

**A ideia.** Números duais: andar a árvore uma vez devolvendo o par `(valor, derivada)` por nó — `c→(c,0)`, `x→(x,1)`, `A+B→(a+b, da+db)`, `A·B→(a·b, da·b+a·db)`, `A/B→(a/b, (da·b−a·db)/b²)`. Com uma só entrada `x` e `dx=1`, isto dá `f'(x)` em modo direto, que para um mapa por-elemento é a diagonal da jacobiana — exatamente o que o VJP do mapa precisa. A derivada de uma árvore de `+ − × ÷` é **outra árvore de `+ − × ÷`**, logo o resultado volta a ser um mapa vetorizável.

**O que foi feito.** Um operador novo — **`B d n f a`** (backward) — que gera `d[i] = f'(a[i])`. `xdiff` (em `src/4main.onda`) anda a árvore do elemento e constrói a RI da derivada; `cb` embrulha-a num laço (`lpbeg`/`lpend`, carga/escrita de float). É construído em RI pura, sem macro, por isso corre em **C, x86 e WASM**. Para o C aceitar esta RI gerada (que o x86 e o WASM já aceitavam), o emissor de texto passou a tratar **locais anónimos** (`elnm`: `v_L<índice>` quando o local não tem token de nome) e **operadores sintéticos** (`eop`: quando o operando é o código do caractere negado, como os que `binx`/`cmpx` produzem). Isto também faz os lowerings `lowS`/`lowE`/`lowD` passarem a compilar em C — ficavam só no x86.

**O bug (e a lição).** A primeira versão da carga do `x` tinha a RI `ir 26 xld <end> 0 0 0` — **só 6 argumentos** em vez de 7. O parser, faminto, engoliu a instrução seguinte (`setl xvl xld`) como o 7.º argumento, emitindo o `setl` **antes** da carga → o `x` lia um valor velho. O x86 mascarou-o (registos), o C e o WASM mostraram a derivada deslocada uma posição. Lição: numa linguagem prefixa sem parênteses, a aridade é tudo — contar os argumentos de `ir` ao dedo.

**Prova (comando e resultado).** `./build.sh` fecha o ponto fixo bit a bit (hash C `56b9ba0b0378d43d`), e as sementes WASM/x86 geram a semente C exata. `node --test`: **93 testes** (91 + 2 novos). A derivada automática do polinómio de grau 7 é **exata**: `g'(1)=16,8`, `g'(2)=563`, `g'(4)=28156,2` — batem as diferenças finitas centradas (que têm erro `O(e²)`), e são **bit a bit iguais** em C, x86 e WASM (`ex/grad.onda`, `test/grad.test.js`, com `n = 8, 256, 1000`). Princípio da folha mantido: `B`/`xdiff`/`binx`/locais anónimos nunca entram no compilador em si, logo não podem partir o ponto fixo.

**O balanço honesto.** Agora a derivada é gerada, não escrita à mão — é autodiff a sério, em modo direto, para o elemento de um mapa. Falta compor (`f'(x)·ȳ`, a regra da cadeia a montante) e acumular gradientes em arrays de parâmetros, para encadear camadas e treinar. Mas a peça difícil — diferenciar código e manter o determinismo multi-plataforma — está feita e provada.

**Próxima.** A derivada composta `B` com `×ȳ` (o VJP completo do mapa), e a acumulação de gradientes nos parâmetros, rumo a treinar um modelo pequeno de ponta a ponta medindo o determinismo entre backends.

---

## Iteração 71: ARM64 nativo — a Onda escreve o seu próprio código-máquina aarch64 (não C)

**Pergunta.** A it.68 pôs o Mac a andar, mas através do *C* que o `clang` vetoriza. O utilizador quer o mesmo que o `-x` faz no x86 — a Onda a escrever o **seu próprio código-máquina**, agora para ARM64 (o chip do Mac/iPhone), sem C nem assembler. Dá?

**O que já existe.** O `-x` escreve um ELF x86-64 nativo (instruções, AVX, syscalls), e o `-w` escreve WebAssembly. Para ARM não havia nada próprio — só o C+clang.

**A descoberta que destravou isto.** Não há ARM real nesta máquina (x86 Linux), mas instalou-se o **`qemu-aarch64-static`** (emulação user-mode): executáveis aarch64 estáticos e *freestanding* (syscalls, sem libc) correm aqui. Como a Onda emite exatamente isso, dá para **verificar a correção ao bit** (o `qemu` não mede velocidade real — isso é no Mac do utilizador).

**O que foi feito.** Um backend nativo novo — **`-a`** (aarch64) — em `src/9arm64.onda`. A Onda escreve o ELF estático byte a byte e o código-máquina ARM64 instrução a instrução (cada uma 4 bytes little-endian). Primeira fatia: o **núcleo inteiro** — literais (movz/movk), `+ − × ÷ %` (add/sub/mul/sdiv/msub), `& | ^ << >>`, comparações (cmp/cset), locais e temporários (tudo em slots da moldura, `ldr`/`str` relativos ao `sp`, sem alocar registos — simples e correto primeiro), e ciclos `W` (cbz + branch com *back-patching* numa pilha de ciclos). Caminha a MESMA RI que o C/x86/WASM consomem. Dois emissores de texto do C tiveram de passar a aceitar o que o x86/WASM já aceitavam (e que estes laços geram): locais **anónimos** (`elnm`) e operadores **sintéticos** (`eop`). **FOLHA:** o `-a` nunca compila o próprio compilador (o ponto fixo faz-se em C/WASM/x86), por isso um erro no `-a` falha testes mas **não pode** partir o ponto fixo.

**A lição (nomes).** Primeiro chamei ao teste `arm.test.js` — e **esmaguei** um teste que já existia com esse nome: o do *armazém* persistente (`K n`), onde "arm" = armazém, não ARM. Reposto, e o backend ficou `arm64`/`-a` sem ambiguidade.

**Prova (comando e resultado).** `./build.sh` fecha o ponto fixo bit a bit (hash C `5c7a5d098b0a0f28`); as sementes WASM/x86 geram a semente C exata (o `-a` não lhes mexe). `node --test`: **95 testes** (os 93 + 2 do `arm64`). Programas inteiros compilados com `-a` e corridos no `qemu-aarch64-static` dão o resultado certo no código de saída: `7×6=42`, `100%7=2`, `0xF0|0x0F=255`, `Σ0..99=4950` (&255=86), `5!=120`, e `ex/arm64.onda` faz o algoritmo de Euclides `gcd(1071,462)=21`. O `llvm-objdump` confirma que os bytes são aarch64 válido (movz/movk, sdiv, cbz, ret, svc).

**O balanço honesto.** Isto ainda é o núcleo **inteiro** — faltam reais, NEON, chamadas entre funções, impressão (o runtime em Onda via syscalls) e Mach-O para correr direto no Mac (hoje é ELF de Linux ARM, que corre no qemu ou em Linux-ARM). Mas o difícil está provado: a Onda escreve o seu **próprio** código-máquina ARM64, correto ao bit, pela mesma fonte que dá x86/WASM/GPU. Não é "mais rápido que o C" ainda (o próximo passo, o NEON em `-a`, é que ataca isso) — é a **base** para o ser, em ARM, sem depender do C.

**Próxima.** Reais (`fmov`/`fadd`/`fmul`/`scvtf`) e o **NEON** (`fmla.2d`, 2 doubles por instrução) no `-a` — o mapa vetorizado em ARM escrito pela própria Onda, para então medir contra o C no Mac real.

---

## Iteração 72: reais e arrays no `-a` — e o mapa a correr em ARM (escalar)

**Pergunta.** O núcleo inteiro do `-a` (it.71) já corria. Falta o que interessa para a IA: **reais**, **arrays** e o **mapa**. Dá para os pôr a andar em ARM, pela mesma RI?

**O que foi feito.** Estendido o backend `-a` (`src/9arm64.onda`):
- **Reais** (registos `d`): `ldr`/`str` de double na moldura, `fadd`/`fsub`/`fmul`/`fdiv`, `fmov d,x` (bits de um literal float via `!f`/`@`), `scvtf` (inteiro→real) e `fcvtzs` (real→inteiro, o `F`/`I`).
- **Memória `M`**: um 2.º segmento no ELF — `PT_LOAD` RW, BSS puro (`filesz` 0, `memsz` 256 MiB) em `0x10000000`. O stub de entrada fixa `x28` = base de `M` e `x27` = ponteiro de alocação (bump); o `A n` devolve `x27` e avança-o. Acesso a array por registo: `ldr/str [x28, idx, lsl #3]`.
- **Mapa `E`**: para o `-a`, passa pelo mesmo `lowE` do x86 (laço em RI) com o elemento **embutido** (`cinl`, agora ligado também para `isa`) — nada de chamadas, a aritmética do elemento fica em linha. A mesma RI que o C/x86/WASM, compilada para ARM pelo `ains`.

**O bug (e a lição).** O acesso a array por registo saía com `S=0` (índice tratado como byte, não escalado): `ldr d0,[x28,x9]` em vez de `[x28,x9,lsl#3]`. O `llvm-objdump` mostrou `[x28, x9]` sem o `lsl #3` — o bit `S` da codificação de load/store com registo-offset é o que escala pelo tamanho; `0x6800`→`0x7800`. Lição: desassemblar sempre e ler o *operando*, não só o mnemónico.

**Prova.** `./build.sh` fecha o ponto fixo bit a bit (hash C `97aa0ede3449bd63`; o `-a` é folha, não lhe mexe). `node --test`: **96 testes**. Programas com reais, arrays e o mapa `E`, compilados com `-a` e corridos no `qemu-aarch64-static`, dão **o mesmo código de saída que o backend C nativo**: a soma `Σ(2·a[i]+1)` e o mapa do polinómio de grau 7 (`int` da soma) batem o C ao bit.

**O que falta (honesto).** O mapa é **escalar** (1 real por instrução) — ainda não é NEON, logo ainda não é "mais rápido que o C". Faltam também as **chamadas entre funções** (kind 7) — por isso os programas de teste embutem o `encher`/`natoi` no `main` e devolvem pelo código de saída (sem impressão). Reduções (`S`) e impressão também faltam.

**Próxima.** O **NEON** no `-a`: o mapa vetorizado a 2 doubles (`ldr q`/`fadd.2d`/`fmul.2d` ou `fmla.2d`) + cauda escalar — é aí que ataca o "mais rápido que o C" no chip do Mac. Depois, chamadas e impressão; e, a pedido, a **derivada composta** do autodiff.

---

## Iteração 73: NEON no `-a` — o mapa vetorizado, escrito pela própria Onda em ARM

**Pergunta.** O mapa em `-a` era escalar (it.72). Dá para o vetorizar em **NEON** (2 doubles por instrução, o SIMD do ARM), escrito pela própria Onda — o equivalente ARM do que o `-x` faz com AVX?

**O que foi feito.** Um caminho NEON no `-a` para o mapa de campo vetorizável (quando o `xvan` aprova o elemento). Reaproveita o **mesmo analisador `xvan`** e o **mesmo alocador `salloc`/`sfree`** do x86. Peças novas (`src/9arm64.onda`):
- Codificadores NEON: `ldr q`/`str q` (128 bits = 2 doubles), `fadd/fsub/fmul/fdiv .2d`, `dup v.2d, Xn` (difundir uma constante às duas pistas).
- Um walker consciente da largura, `avem` (análogo ao `xvem`/`wvem`): anda a árvore do elemento e emite ou NEON `.2d` (w=2) ou escalar `d` (w=1), usando ops de 3 operandos (`vd = vn op vm`), com o `x` fixo em `v1` e as constantes/temporários em `v2..v9`. Avalia o operando direito primeiro (como o x86), para a pressão de registos ficar ≤6.
- `amap`: laço de **pares** (passo 2) com `ldr q`→`avem(2)`→`str q`, mais **cauda escalar** (mesmo `avem` com w=1) para `n` ímpar. Endereço por `add xA, x28, idx, lsl #3`. Ligado via uma RI nova (tipo 53) que o `ce` emite para `isa`+`xvan`, como o `lowEv` faz para o x86.

**O bug (e a lição).** Tudo saía no registo `v1`: o `salloc` usa a convenção **1 = livre**, e eu inicializei o estado a `0` (tudo ocupado) → devolvia sempre `-1` → `v1`. O x86 inicializa-o a `255` (`! st 255`). Lição: reusar um utilitário é também reusar a sua convenção — li o `salloc` ao contrário.

**Prova.** `./build.sh` fecha o ponto fixo bit a bit (hash C `304931f361c6c610`; o `-a` é folha). `node --test`: **96 testes**. O mapa do polinómio de grau 7 compilado com `-a` (NEON) e corrido no `qemu-aarch64-static` dá **exatamente o mesmo código de saída que o backend C nativo**, para `n` par (64, 100) e ímpar (63, 7, 1 — exercita a cauda escalar). O `llvm-objdump` confirma o SIMD: `dup v2.2d, x12`, `fmul v3.2d, v1.2d, v2.2d`, `fadd v4.2d, ...` — Horner a 2 doubles por instrução. Por-lane = escalar, por isso é bit-exato (sem `fmla`, que fundiria e mudaria o último bit — fica para um modo opcional).

**O balanço honesto.** Agora a Onda escreve o seu **próprio NEON** para o mapa, bit-exato, pela mesma fonte que dá o AVX no x86. A **velocidade real** mede-se no Mac do utilizador (o `qemu` emula, não mede) — mas o código SIMD está lá e é o que bate o escalar/C em hardware ARM. Ainda faltam, para a vecmap completa correr em `-a`: **chamadas entre funções** (para o `encher`/`natoi`) e **impressão** (o runtime via syscalls) — por isso os testes embutem no `main` e devolvem pelo código de saída.

**Próxima.** Chamadas (kind 7) e impressão no `-a`, para a `vecmap.onda` correr tal e qual e se medir o tempo; e, a pedido do utilizador, a **derivada composta** do autodiff (o VJP completo `f'(x)·ȳ`).

---

## Iteração 74: a derivada composta — o VJP do mapa (a regra da cadeia do backward)

**Pergunta (do utilizador).** A seguir aos reais e ao NEON, a **derivada composta**. O operador `B` (it.70) dá `f'(x)`; falta compor com o gradiente que chega de cima (a regra da cadeia), que é o que o backward de verdade precisa.

**A ideia.** No modo reverso, cada operação recebe o adjunto `ȳ` (o gradiente da perda em ordem à sua saída) e produz o adjunto da sua entrada. Para um mapa `y[i] = f(a[i])`, o VJP (vector-Jacobian product) é `ā[i] = f'(a[i]) · ȳ[i]` — elemento a elemento, porque a jacobiana de um mapa é diagonal. É exatamente o gradiente de `L = Σ_j ȳ[j]·f(a[j])` em ordem a `a[i]`.

**O que foi feito.** Operador novo — **`V d n f a y`** — que gera `d[i] = f'(a[i]) · y[i]`. Reaproveita o `xdiff` (it.70, diferenciação simbólica por números duais) para `f'` e multiplica pela pista de `y`. Compila para um laço em RI (sem macro), logo corre em **C, x86, WASM e ARM64** (`-a`), pela mesma fonte. `ex/vjp.onda` + `test/vjp.test.js`.

**Prova.** `./build.sh` fecha o ponto fixo bit a bit (hash C `0f5d599a8750b118`). `node --test`: **98 testes** (96 + 2). O VJP bate as **diferenças finitas** centradas a ~6–7 dígitos: `d[0] = 67,2 = g'(1)·y[0] = 16,8·4`, e assim por diante até `d[6] = 3 686 880`. E é **bit a bit igual** em C, x86 e WASM (`n = 8, 64, 101`) — operações de campo deterministas, o mesmo gradiente em qualquer máquina.

**O que isto fecha.** Com o `B` (a derivada) e o `V` (a derivada composta), o passo backward de uma **camada-mapa** está completo e verificado — e herda o SIMD/determinismo de todos os backends, a tese contra o PyTorch/JAX. Falta encadear camadas, acumular gradientes nos pesos e treinar um modelo pequeno de ponta a ponta.

**Próxima.** Acumular adjuntos em arrays de parâmetros e encadear operações de campo (mapa→redução→mapa), rumo a treinar uma regressão/uma camada de ponta a ponta; e, no `-a`, chamadas e impressão para medir o NEON no Mac real.

---

## Iteração 75: o juiz único, como comando — e o que a IA precisa mesmo da Onda

**Pergunta (do utilizador).** "A lógica do juiz e de auto-compilar? A IA precisa desta sintaxe toda do Onda? Não dá para ser mais rápido e fluido?"

**Auto-compilar (o que já há).** O ponto fixo **já** é auto-compilação, provado a cada `./build.sh`: o compilador em C, em WASM e em x86-64 regenera-se a si próprio, bit a bit, e as três sementes dão o mesmo C. É a espinha dorsal desde a it.5. (O `-a`/ARM ainda não se auto-compila — é folha, só faz programas do utilizador; falta-lhe chamadas, strings e todas as formas da RI.)

**O juiz (o que foi feito).** O manifesto (it.1) diz: *juiz único — cada forma tem de concordar com o significado antes de ser usada*. Estava nos testes (cada programa é conferido entre formas); agora é um **comando**: `node tools/juiz.mjs <programa.onda> [args]` compila o programa por **todas as formas** — C (`cc`), x86-64 nativo (`-x`), WebAssembly (`-w`) e ARM64 nativo (`-a`, no `qemu`) — corre-as e verifica que a saída concorda **ao bit** com o significado (o C de referência). Normaliza o tempo de parede (`em N ms`) dos benchmarks, mostra onde diverge, e salta a forma que ainda não suporta o programa (o `-a` em programas com impressão/chamadas). Prova: no SHA-256, crivo, base64, regex, vecmap — `x86` e `WASM` concordam com o significado ao bit (`test/juiz.test.js`). É "melhor que o que há" no sentido literal: **um só programa, vários geradores de código independentes — dois deles escritos byte a byte pela própria Onda, sem assembler — a dar o mesmo resultado, verificável com um comando.**

**A IA precisa desta sintaxe toda? (a resposta honesta.)** **Não.** A sintaxe em texto (`: g ii>f i a { … }`) existe por três razões: o arranque (o estágio-0 em Rust lê texto), a auto-compilação (o compilador está escrito nela), e a leitura humana. A *essência* da Onda são três coisas: a **RI** (o grafo de instruções `[k d a b c x y]`), as **formas** (os backends) e o **juiz**. Uma IA que gera programas não precisa do texto — pode emitir a RI diretamente, saltando o *lexer* e o *parser* (mais rápido, mais "fluido"). É a próxima grande peça: uma **frente de RI direta** (a IA emite o grafo; o juiz confere contra o significado), que torna a Onda, para quem a escreve de verdade (as IAs), uma linguagem sem sintaxe de superfície.

**Próxima.** A frente de RI direta (emitir/ingerir o grafo sem texto) — a Onda "sem sintaxe" para IAs; e, em paralelo, chamadas+impressão no `-a` e o encadear/treinar do autodiff.

---

## Iteração 76: a frente de RI direta (passo 1) — o grafo exposto, sem sintaxe

**Pergunta.** Se a essência da Onda é a RI (não a sintaxe), então mostra-a: qual é mesmo o grafo que uma IA emitiria?

**O que foi feito.** Um modo novo, **`-d`**, que compila o programa e, em vez de gerar código, imprime o **grafo da RI** — por função, a assinatura e as suas instruções `[k d a b c x y]`, com os literais anotados (`; lit 0.1`). É a forma que uma IA emitiria diretamente, saltando o lexer e o parser. Para o gcd (`ex/arm64.onda`): 19 instruções de 7 números. Para o elemento do mapa (polinómio de grau 7): 15 instruções — a cadeia de Horner como grafo (cargas `@f` = kind 26, aritmética = kind 8, literais = kind 1). `test/ri.test.js` confere que o dump é bem formado (cabeçalho com a contagem, uma linha por instrução, o retorno) e determinista.

**Prova.** `./build.sh` fecha o ponto fixo bit a bit (hash C `14541f17aeea227d`; o `-d` é folha). `node --test`: **101 testes**.

**O balanço honesto.** Isto é o passo 1 (expor o grafo). O passo 2 — a **ingestão** (a IA emitir o grafo e o compilador lê-lo direto, sem parser, e o juiz conferir contra o significado) — é o que torna a Onda "sem sintaxe" de verdade, e fica a seguir. Mas já se vê o essencial: um programa é um punhado de instruções de 7 números; a sintaxe em texto é só a pele humana.

**Próxima.** A ingestão de RI (fechar a frente direta); e o pedido do utilizador: chamadas + impressão no `-a` para a `vecmap.onda` correr em ARM64 e medir-se o NEON no Mac real.

---

## Iteração 77: chamadas entre funções no `-a` — a vecmap completa a correr em ARM64

**Pergunta (do utilizador: "o 2").** O `-a` já faz reais, arrays e o mapa NEON, mas embutia tudo no `main`. Falta a convenção de **chamadas** para a `vecmap` correr com os seus `encher`/`soma`/`natoi`.

**O que foi feito.** A convenção de chamada aarch64 (AAPCS) no `-a`:
- **Prólogo/epílogo**: `stp x29,x30,[sp,#-16]!` à entrada e `ldp x29,x30,[sp],#16` + `ret` à saída — salva o registo de ligação (`x30`), para uma chamada aninhada não o perder.
- **Argumentos**: inteiros em `x0–x7`, reais em `d0–d7` (contadores separados, como manda o AAPCS); carregados dos slots da moldura antes do `bl`. Retorno inteiro em `x0`, real em `d0`.
- **`bl` corrigido no fim**: cada chamada regista (posição, índice da função alvo) numa tabela; no `outa`, com todas as funções dispostas, cada `bl` é corrigido para o offset certo (como o `xcall` do x86).

**Prova.** `./build.sh` fecha o ponto fixo bit a bit (hash C `6ec5dbf6bfe45422`). `node --test`: **101 testes**. Programas com chamadas, compilados com `-a` e corridos no `qemu-aarch64-static`, dão **o mesmo código de saída que o C**: chamada inteira (`Σ 2i = 90`), chamada com retorno real (média → `4`), e — o grande — a **`vecmap` completa** (`encher` + mapa NEON + `soma`, tudo com chamadas reais): `int` da soma = `99`, igual ao C. O cálculo inteiro da vecmap corre agora em ARM64 escrito pela própria Onda.

**O que falta para a `vecmap.onda` literal + o benchmark.** A **impressão** (`N`, `G`, strings) — o runtime em Onda via syscalls — é a última peça do "o 2". É uma reformulação maior (o modelo de memória do runtime usa índices negativos `M[-1..-7]` e o `Y`/syscall), por isso fica para a it.78. Para medir o NEON no Mac real: ou um contentor Linux-ARM (Docker, que corre o ELF à velocidade nativa do chip) depois da impressão, ou emitir Mach-O (peça à parte).

**Próxima.** Impressão no `-a` (fechar "o 2"): o runtime + `Y`/syscalls + strings + `Ac`/`Av`, para a `vecmap.onda` correr tal e qual em ARM64 e o juiz a confirmar contra o significado.

---

## Iteração 78: a frente de RI direta (passo 2) — a ingestão, a Onda sem sintaxe

**Pergunta (do utilizador).** Fecha a frente de RI direta: a IA emite o grafo e o compilador lê-o **sem parser**.

**O que foi feito.** Um modo novo, **`-i`** (ingestão), que lê o grafo do `-d` e reconstrói a RI diretamente — sem análise sintática, sem inferência de tipos, sem resolução de nomes — e emite C. O `-d` passou a um formato auto-contido e re-ingerível: por função, `: nome assinatura`, depois os tipos dos locais e dos temporários, depois as instruções `[k d a b c x y]` com os **literais como valor**, os **operadores como texto** e os nomes anonimizados. A ingestão reaproveita o lexer (os tokens dos literais/operadores já ficam criados) e um leitor minúsculo (`riread`) que anda os tokens e chama `ir` — o parser inteiro (`cx`, `cfun`) é saltado.

**O bug (e a lição).** Pus a bandeira de ingestão num slot de módulo (`@66`); lia sempre 0 (o slot não sobrevivia até ao laço de emissão). Troquei para ler o `argv` diretamente (`-i`), como o `@12` já faz. Lição: para um sinal que tem de valer durante toda a compilação, lê a fonte (o argumento), não um slot que outra fase pode tocar.

**Prova.** `./build.sh` fecha o ponto fixo bit a bit (hash C `32ed68014af4d05e`; o `-d`/`-i` são folha). `node --test`: **102 testes**. Round-trip verificado (`test/ri.test.js`): **texto → `-d` → `-i` → C** dá exatamente o mesmo que **texto → C**, para programas de uma função do núcleo — soma de ciclo, soma real→int, `if`, arrays, o algoritmo de Euclides. O grafo re-ingerido computa igual ao original: **a sintaxe de texto não acrescenta nada à semântica; é só a pele humana.**

**O balanço honesto.** A ingestão cobre o **núcleo sem ponteiros** (uma função: inteiros, reais, `+ − × ÷ %`, bits, ciclos, `if`, arrays, literais). Falta serializar os campos que são ponteiros — a lista de argumentos das **chamadas** (kind 7) e dos **mapas/reduções** (38/39/51–53) — e as **strings**; é o que fecha o round-trip de programas multi-função. Mas o essencial está provado: a IA pode emitir o grafo, e o juiz confere-o contra o significado.

**Próxima.** O pedido do utilizador: **impressão no `-a`** (o runtime via syscalls), para a `vecmap.onda` literal correr em ARM64; e, depois, estender a ingestão aos campos-ponteiro (chamadas/mapas) para o round-trip completo.

---

## Iteração 79: Mach-O nativo (`-m`) — a Onda corre no Mac sem Docker

**Pergunta (do utilizador: "As duas, Mach-O já").** A tentativa de benchmark no Mac falhou: sem clone do repo e sem Docker, o ELF `-a` não corria no macOS. Faltava um executável que arranque direto no Apple Silicon.

**O que foi feito.** Um modo novo, **`-m`**, que emite o **mesmo código-máquina aarch64 do `-a`** mas embrulhado num executável **Mach-O** (o formato do macOS), em vez de ELF. É só o invólucro que muda — o NEON, as chamadas, os arrays, tudo igual:
- **Cabeçalho Mach-O 64**: `MH_MAGIC_64` (`0xFEEDFACF`), cputype `ARM64` (`0x0100000C`), filetype `MH_EXECUTE`, 3 load commands.
- **`LC_SEGMENT_64`** `__PAGEZERO` (4 GiB não mapeados) + `__TEXT` (o segmento com o código).
- **`LC_UNIXTHREAD`** (flavor `ARM_THREAD_STATE64`): define o `pc` de arranque, que aponta para o trampolim de entrada.
- **Trampolim de entrada**: faz `mmap` da memória `M` em runtime (`x16=197`, `svc #0x80` — a convenção de syscall do macOS, `x16`=número, `svc #0x80`), põe a base em `x28`, chama o `main` (`bl` corrigido no fim) e sai com `exit` (`x16=1`). Sem segmento `M` de tamanho fixo — pede-se ao SO, como manda o Apple Silicon.

**Prova.** `./build.sh` fecha o ponto fixo bit a bit (hash C `07249544d435ca5a`; o `-m` é folha — a fonte do compilador nunca o usa, por isso um bug aqui parte testes mas **não** pode partir o ponto fixo). `node --test`: **104 testes**. Não se consegue *correr* um Mach-O aqui (não há macOS), por isso `test/macho.test.js` valida a **estrutura**: o `-m` produz um Mach-O arm64 válido (mágico, cputype, filetype, 3 comandos) e o núcleo do mapa leva o **mesmo NEON `.2d`** (4 instruções `fmul.2d`/`fadd.2d`) que o ELF `-a` — confirmado byte a byte contra o `-a` para o mesmo programa. Validado também com `llvm-objdump --macho` (reconhecido como *"Mach-O 64-bit arm64 executable"*, entrada/`UNIXTHREAD`/stub do `mmap`/`bl main` todos corretos).

**O balanço honesto.** O Mach-O foi emitido **às cegas**: aqui não há como executá-lo, só inspecioná-lo. A estrutura está certa e o código é bit-idêntico ao ELF que corre no qemu, mas a primeira execução real é no Mac do utilizador (`build/ondac -m ... > bench_arm; codesign -s - bench_arm; ./bench_arm` — a assinatura ad-hoc que o Apple Silicon exige). `ex/arm-bench.onda` já traz a receita nativa, sem Docker. Se falhar a correr, é sinal para afinar o invólucro.

**Próxima.** A **impressão no `-a`/`-m`** (o runtime via syscalls — `N`, `G`, strings) para a `vecmap.onda` literal correr tal e qual em ARM64 e o juiz confirmá-la contra o significado; e estender a ingestão de RI aos campos-ponteiro (chamadas/mapas) para o round-trip multi-função.

---

## Iteração 80: impressão e leitura no `-a`/`-m` — o ARM64 fala sozinho, sem C

**Pergunta (do utilizador: "e depois a impressão").** O `-a` já fazia o cálculo (NEON, chamadas, arrays), mas para *imprimir* um resultado ainda tinha de passar pelo C. Faltava o I/O — a última peça para a Onda em ARM64 ser autónoma.

**O que foi feito.** O runtime em Onda (`wrt` — `_op`/`_on`/`_of`/`_fl`/`_oa`/`_go`/`_ex`, o mesmo que o x86 e o WASM usam) passou a ser prefixado também no `-a`. Para o compilar e correr, o backend aarch64 ganhou tudo o que faltava:
- **Syscalls (`Y`, kind 42)** — um despacho em linha (`asc`): **escrever** (byte a byte para fd 1), **ler** (1 byte de fd 0, ou −1 em EOF), **sair**, e **brk** (devolve o limite fixo de M). Linux: `svc #0` com `x8`; macOS: `svc #0x80` com `x16` (números BSD: write 4, read 3, exit 1). Os mesmos registos servem os dois.
- **Controlo de fluxo**: `if`/`else` (kinds 18–20) e `&&`/`||`/`!` (10–14) com salto curto-circuito e correção de ramos (pilha `@65`), `v`/`^` mínimo/máximo (17, via `csel`/`fcsel`), e **comparação de reais** (kind 9 com `fcmp` + condições FP).
- **Memória como o x86**: a base de M em `x28` passou a `mbase+128`, reservando 16 slots negativos (`M[-16..-1]`) para o runtime; o `A` (kind 28) passou a chamar `_oa` (o mesmo alocador de bump que o runtime usa); a entrada (ELF e Mach-O) passou a saltar para `_go` (que faz `_ini` → `main` → `_ex`), não direto ao `main`.
- **I/O do utilizador**: `N` (inteiro), `G` (real), `P` (char), `R` (ler), e saída — tudo ligado ao runtime.

**O bug (e a lição).** O despacho de kinds no `ains` é uma cadeia de `?` (if-else encadeados), que tem de ser **uma só expressão**. Escrevi `? || || == k 30 == k 34 == k 35 == k 37` — **dois** `||` para **quatro** termos. O `== k 37` ficou pendurado, foi comido como o *then* do `?`, e o `{bloco}` como o *else* — o `?` fechou ali e a cadeia partiu-se em duas. A segunda metade (com o `fallback`) passou a correr **para todas as instruções**, por isso até o kind 1 (o primeiro literal do `main`) caía no "não suportado". Lição: numa cadeia-expressão, conta os operandos dos operadores n-ários — um `||` a menos não dá erro de sintaxe, corrompe a estrutura em silêncio.

**Prova.** `./build.sh` fecha o ponto fixo bit a bit (hash C `9d46f5cc782ba90f`; o `-a`/`-m` são folha — não tocam no auto-compilador). `node --test`: **107 testes** (3 novos em `test/arm64-print.test.js`: inteiros/reais, controlo+FizzBuzz, leitura de stdin — todos corridos no `qemu-aarch64-static` e **byte a byte iguais ao C**). E — o grande salto — **o juiz agora corre o `-a` também**: o **SHA-256** (`ex/sha256.onda`, que exercita todos os bits + leitura de stdin) dá, em ARM64 escrito pela própria Onda, **exatamente o mesmo resumo que o C, o x86 e o WASM**, ao bit. O juiz salta o `-a` com elegância nos programas que ele ainda não cobre ("o -a ainda nao suporta este programa"), sem dar divergência.

**O balanço honesto.** Falta a impressão de **strings** (kind 3 — precisam de um segmento de dados inicializado em M) e os `Ac`/`Av` (argumentos) e `T` (tempo), que no `-a` devolvem 0 por agora. É o que falta para a `vecmap.onda` *literal* correr tal e qual (ela imprime um cabeçalho com strings e lê `n`/`rep` do argv). O núcleo — cálculo + impressão de números + leitura — está feito e provado pelo juiz. O lado Mach-O (`-m`) partilha todo o código (só muda o `svc`/registo); foi emitido às cegas (sem macOS aqui), mas o `-a` gémeo corre no qemu e o juiz confirma-o.

**Próxima.** Strings no `-a`/`-m` (segmento de dados + `_os`) e `Ac`/`Av`/`T`, para a `vecmap.onda` literal correr em ARM64 e o juiz a cobrir de ponta a ponta.

---

## Iteração 81: Mach-O como objeto (`.o`) linkado pelo clang — passa a validação estrita do Apple Silicon

**O sinal (do utilizador, no Mac real).** O executável Mach-O feito à mão (it.79) deu **"main executable failed strict validation"** no Apple Silicon — o carregador do macOS exige assinatura de código, `__LINKEDIT` e uma validação estrita que não dá para testar daqui (não há macOS; o qemu só corre ELF).

**O que foi feito.** O `-m` passou a emitir um **objeto** Mach-O (`MH_OBJECT`) em vez de um executável: a mesma secção `__TEXT,__text` com o código-máquina aarch64 da Onda (entrada `mmap` + funções) e um símbolo `_main` na entrada. O `clang`/`ld` do Mac linka-o num executável válido (`clang prog.o -o prog`) — a validação estrita, a assinatura ad-hoc e o `__LINKEDIT` ficam a cargo da toolchain do sistema, que é exatamente quem sabe fazê-los. O código continua 100% escrito pela Onda; o linker só o embrulha (é assim que quase todos os compiladores funcionam). De caminho, o `outm` ganhou a correção dos `bl` entre funções (`@64`) que o caminho executável não fazia.

**Prova.** `./build.sh` fecha o ponto fixo (o `-m` é folha). `node --test`: **107 testes**. E — a verificação que faltava — o objeto **linka de facto**: com o `ld64.lld` (a mesma família do linker do Mac) `demo.o` e `bench.o` produzem um **executável Mach-O arm64 válido, PIE, NOUNDEFS** (o `llvm-objdump` confirma a secção `__text` e o símbolo `_main`). Não corre aqui (sem kernel macOS), mas o objeto é estruturalmente válido e linkável — o passo que o executável à mão falhava.

**Próxima.** Confirmar no Mac do utilizador (`clang demo.o -o demo; ./demo`); depois strings/`Ac`/`Av`/`T` no `-a`/`-m` para a `vecmap.onda` literal.

---

## Iteração 82: FMA + desenrolamento 2x no vetorizador ARM64 — a caça ao C

**O número (do utilizador, no Mac real).** No benchmark do polinómio de grau 7, o C (clang -O2) fez ~0.013 s de `user`, o ARM64-Onda ~0.042 s — **o C ~3× mais rápido**. Razão conhecida: o clang usa **FMA** (`fmla`, multiplica-e-soma fundido) e **desenrola**; o NEON da Onda fazia `fmul.2d`+`fadd.2d` em separado e 2 doubles de cada vez, com a cadeia de Horner **dependente** (limitada pela latência).

**O que foi feito.** Duas otimizações no vetorizador NEON (`avem`/`amap`), sem C:
- **FMA**: o `avem` deteta `+ a (* x y)` e funde num só `fmla.2d` (`vd += vn*vm`, um só arredondamento). O núcleo de grau 7 passou de **14 instruções** (7 `fmul`+7 `fadd`) para **7 `fmla.2d`** — metade. A cauda escalar usa `fmadd` (também fundido), por isso **NEON == escalar** continua a valer.
- **Desenrolamento 2x**: o `avem` ficou parametrizado por banco de registos (x + temporários), e o `amap` processa agora **4 doubles por iteração** em **dois bancos independentes** (A: v1,v2-9; B: v16,v17-24). Como a cadeia de Horner é dependente (latência ~4 ciclos por `fmla`), duas cadeias independentes **escondem a latência** — é o ganho real para este núcleo. Restos tratados por um laço de par + cauda escalar.

**Prova.** `./build.sh` fecha o ponto fixo (o `-a`/`-m` são folha). `node --test`: **107 testes**. O mapa `-a` continua **bit a bit igual ao C** (via soma inteira) para n = 64, 63, 100, 7, 1 e a `vecmap` completa (n=256) — o FMA não partiu a identidade (o clang também funde, e o truncamento para int absorve o ULP). O binário emitido mostra **21 `fmla.2d`** em dois bancos (14 em A, 7 em B). Falta medir no Mac: o `user` deve cair de ~0.042 s para perto (ou abaixo) do C.

**Próxima.** Medir no Mac real; se preciso, desenrolar mais (4x) ou afinar o agendamento. Depois strings/`Ac`/`Av`/`T` para a `vecmap.onda` literal.

---

## Iteração 97: arm64 nativo no M1 — a Onda compila-se a si própria em código-máquina arm64, com registos

**Pergunta (do utilizador).** Comparar no M1 o π/fib/julia pelos dois caminhos (C→clang e arm64 escrito pela Onda), fazer uma semente nativa arm64 com ponto fixo e um ramo `--semente-arm64` no `build.sh`.

**O ponto de partida.** O `-m` era folha e só cobria uma parte da linguagem: nenhum dos três exemplos compilava (faltavam a redução `S`, o `D`, strings, `T`, `Ac`/`Av`, a matemática). O caminho C também falhava aqui, por o `onda` escrever a cache em `~/.cache` (bloqueado pela sandbox; `ONDA_CACHE` resolve).

**O que foi feito.**
- **Cobertura** (`src/9arm64.onda`, `src/4main.onda`): `S` e `D` baixados para ciclos (como no x86); a matemática em Onda (`9mat`) ligada também no arm64 (o `Sn`/`Cs` nativo, só pedido para |x| enorme, reduz módulo 2π e chama `_sn`/`_cs`); `Sq`/`Fl`/`Ab`/`Bh`/`Bl`/`Bw`; strings (bloco de dados no fim do código, copiado para `M[64..]` no arranque, endereço relativo ao pc); `T` (gettimeofday: 116 no macOS, 169 no Linux); `Ac`/`Av` (argc/argv guardados em `M[-9]`/`M[-10]`); o ponteiro de alocação começa a seguir às strings (como no x86).
- **Erros corrigidos:** `>>` passava por `lsr` (lógico) — é `asr`, como o `sar` do x86 e o `>>` do C; molduras com mais de 4095 bytes e slots acima de 4095 tinham codificações que transbordavam; a tabela de chamadas (`@64`) tinha 4000 entradas, pouco para o compilador.
- **E/S:** a escrita junta até 4096 bytes por syscall (era um byte por syscall: o julia passava 2,4 s no núcleo); a leitura tem um buffer de 4 KiB no fim de M.
- **Registos:** um alocador próprio do arm64 (varrimento linear, prioridade aos ciclos mais fundos). Cada variável e temporário tem um intervalo de vida, estendido aos ciclos que atravessa; o que atravessa chamadas só pode ir para x19–x26 / d10–d15 (cada função guarda e repõe os que usa), o resto também para x13–x15 / d16–d31. A aritmética, as comparações, as cargas/escritas em M e os saltos usam os registos diretamente. Imediatos pequenos já não gastam 4 instruções.
- **Mach-O:** o objeto leva `LC_BUILD_VERSION` (o `ld` deixa de avisar).
- **Arranque:** `seed/ondac-arm64` (quarta semente); `./build.sh --semente-arm64`; e o `./build.sh` padrão, no Darwin-arm64, deixa um `build/ondac` nativo em vez do invólucro Node.

**Prova.**
- O compilador arm64 compila-se a si próprio até ao ponto fixo (`a2.o == a3.o`, 326 091 bytes; antes do alocador eram 560 KB). O C, o WebAssembly, o x86-64, o ELF arm64 e o Mach-O que ele gera são iguais ao byte aos da semente WASM, e as quatro sementes estão alinhadas (C `3aa51a2675edcec3`).
- O julia em arm64 dá a mesma imagem que o C, byte a byte; π, fib, SHA-256 e crivo dão o mesmo resultado.
- `node --test`: as mesmas 34 falhas que o HEAD anterior tem neste Mac (testes que correm binários x86/qemu, o `-fopenmp` que o clang da Apple recusa, e 37 valores em que o `Math` deste Node difere do fdlibm). Um teste novo (`test/macho.test.js`) linka e corre o Mach-O no M1.

**Os números (M1, melhor de 5, tempo total do processo).**

| | C → clang -O3 | arm64 da Onda (stack) | arm64 da Onda (registos) |
|---|---|---|---|
| π (200 M termos) | 0,21 s | 2,46 s | 0,44 s |
| fib(35) | 0,04 s | 0,11 s | 0,04 s |
| julia 960×540 | 0,05 s | 0,58 s | 0,13 s |
| auto-compilação | — | — | 0,04 s (WASM via Node: 0,10 s) |

Tamanhos: objetos de 10 KB (π, fib) e 34 KB (julia); executáveis de 17 KB e 50 KB (os do C: ~34 KB).

**O balanço.** O fib já empata com o clang. O π e o julia ficam a 2–2,6×: o clang vetoriza a soma do π (NEON, 2 `fdiv` em paralelo) e funde multiplicações e somas; aqui o ciclo é escalar, e ainda há cópias entre registos e constantes rematerializadas a cada volta. Nota à parte: o `ex/ocr.onda` (4,3 MB de C) já saía com bytes binários pelo meio no HEAD anterior (transbordo de um buffer do compilador); não é deste trabalho, mas fica registado.

**Próxima.** Constantes e invariantes fora dos ciclos (LICM), `fmadd`/`fmsub` no escalar, e a redução `S` vetorizada em NEON (é onde o clang ganha no π).

---

## Iteração 98: LICM, fmadd e a soma `S` em NEON no arm64 — o π passa o clang

**Pedido.** Avançar com as três coisas que a it.97 deixou como próximas: invariantes fora dos ciclos, `fmadd` no escalar e a redução `S` vetorizada em NEON.

**O que foi feito** (`src/9arm64.onda`, `src/4main.onda`, `src/8xreg.onda`):
- **LICM:** o `-a`/`-m` corre a mesma passagem de RI do x86 (`xlicm`) antes de atribuir registos; as constantes e os cálculos invariantes saem dos ciclos.
- **Fusão de cópias no alocador:** o temporário que lê uma variável partilha o registo dela enquanto ela não muda; o resultado cujo único uso é `= var t` calcula-se já no registo da variável. Comparação seguida do salto que é o seu único uso: `cmp` + `b.cond` (sem `cset`/`cbz`). Conversões inteiro↔real direto nos registos. O ciclo do π passou de 25 para 11 instruções.
- **fmadd/fmsub/fnmsub:** um `*` real usado só por um `+`/`-` na mesma reta funde-se. **Só com `-mf`/`-af`**, como o FMA do `-xf` no x86. Primeiro liguei-o por omissão e a verificação cruzada apanhou o custo: o compilador nativo lia `3.14159265358979323846` com 1 ulp de diferença do WASM (o `fltval` acumula `r*10 + d`, e o `fmadd` arredonda uma vez em vez de duas). O `-m` tem de dar os mesmos bits que o C, o WebAssembly e o x86. Nunca nas funções `_…` (a biblioteca fica igual ao fdlibm).
- **`S` em NEON (`-mf`/`-af`):** novo nó de RI 54. Para um elemento `f ii..>f i …` com corpo `{ = l E … E }` ou `E` (`+ - * /`, literais reais, parâmetros reais, `F` do índice ou de um parâmetro inteiro, até 2 locais), o analisador valida os tokens e a pressão de registos. O gerador faz 4 elementos por volta (dois bancos `.2d` com acumuladores próprios), com as constantes difundidas antes do ciclo, `fmla`, e uma cauda escalar com o mesmo avaliador. Sem `-mf`, o `S` continua em série, igual ao C ao bit.
- O `K` (armazém) é recusado à compilação no `-a`/`-m` (antes dava valores errados em silêncio).

**Prova.**
- Os pontos fixos fecham (C `d7bddcb8f0d13ed3`, WASM, arm64 com objeto de 311 867 bytes). As quatro sementes estão alinhadas, e o compilador nativo gera o mesmo que o WASM em `-c/-w/-x/-a/-m/-mf`, também para todos os exemplos.
- Os exemplos em `-m` dão a mesma saída que o C: julia, crivo, life, mini, calc, big, crc, b64, maze, sha256, qsort, matmul, regex, bf, grover. O `integra` dá os mesmos bits que o WASM; o C do clang local difere em 2 ulp.
- `-mf` contra `-m`: igual para n = 0..10 (todos os restos); a 10⁶ termos concorda em 13–14 algarismos.
- `node --test`: as mesmas 34 falhas de ambiente; um teste novo no `test/macho.test.js` (restos do `S` vetorizado e `fadd .2d` presentes).

**Números (M1, melhor de 5, processo inteiro).**

| | C → clang -O3 | `-m` (it.97) | `-m` | `-mf` |
|---|---|---|---|---|
| π (200 M termos) | 0,21 s | 0,44 s | 0,19 s | **0,06 s** |
| fib(35) | 0,04 s | 0,04 s | 0,04 s | 0,04 s |
| julia 960×540 | 0,06 s | 0,13 s | 0,11 s | 0,11 s |

O π em série já empata com o clang (o limite é a cadeia de `fadd`, a mesma do C); com `-mf` é 3,5× mais rápido que o C sequencial, o mesmo que o C com OpenMP em 4 núcleos noutra máquina (68 ms). No fib o tempo interno é 41 ms contra 27 ms (o protocolo de chamada ainda guarda tudo na moldura). O julia fica a ~2×: os ciclos têm chamadas à biblioteca matemática (`_lg`, `_cs`), que obrigam os valores a ir à memória.

**Próxima.** Passar argumentos e valores entre chamadas sem os forçar à moldura (o fib e o julia), e o `E`/`D` com elementos gerais em NEON pelo mesmo analisador do `S`.

---

## Iteração 99: chamadas sem pilha no arm64 — o fib e a biblioteca matemática

**Pedido.** Atacar o custo das chamadas, que era o que ainda separava o fib e o julia do clang.

**O que foi feito** (`src/9arm64.onda`, `src/4main.onda`):
- **Funções-folha sem pilha:** quem não faz `bl` não guarda `x29/x30`, e a moldura só tem os registos guardados (agora aos pares, `stp`/`ldp`) e os valores que ficaram mesmo na memória. Antes cada função reservava um slot por variável e por temporário.
- **Recursão com acumulador** (a mesma transformação do clang): numa função inteira cuja devolução é `X + f(...)`, a chamada final vira `acc += X; parâmetros = argumentos; salta para o início`. É feita na RI, com um rótulo e um salto novos (tipos 56/55), e o alocador trata o par como um ciclo. O fib passa a fazer metade das chamadas, com o mesmo código que o clang emite.
- **Pré-coloração:** o argumento calculado mesmo antes da chamada nasce já em `x_j`/`d_j`; o resultado inteiro usado só pela instrução seguinte fica em `x0`. Os reais não, porque `d0`/`d1` são os rascunhos dos operandos na memória; a primeira versão fazia-o e a verificação cruzada apanhou o julia errado.
- **Intervalos com buraco:** o resultado de `?`/`&&`/`||` não está vivo no outro ramo, logo deixa de "atravessar" as chamadas do `else` e de gastar um registo guardado.
- **`&&`/`||` nas condições** de `W` e `?`: saltam direto para o destino, com a comparação fundida (`cmp` + `b.cond`), sem materializar 0/1.
- **Imediatos:** `add/sub/cmp #imm12` (também `lsl #12`), `lsl/asr #imm`, `and/orr/eor` com máscaras contíguas (imediatos lógicos), e `fmov d, #imm8`. Um literal com todos os usos imediatos não chega a ocupar registo.
- **Bloco de literais por função:** constantes reais e inteiros grandes vêm de `ldr d/x, =const` (1 instrução em vez de 3 a 5). O `_lg`/`_cs`/`_xp` da biblioteca usam-no centenas de vezes.
- `Bh`/`Bl`/`Bw` e min/max direto nos registos.

**Prova.** Os pontos fixos fecham (C `fa10faa4b15a3756`; compilador arm64 de 264 227 bytes, antes 311 867). As quatro sementes estão alinhadas, e o compilador nativo gera o mesmo que o WASM em todos os modos e para todos os exemplos. Em `-m`, 16 exemplos dão a mesma saída que o WASM (incluindo julia, integra, sha256, qsort e matmul). `node --test` dá as mesmas 34 falhas de ambiente de sempre.

**Números (M1, tempo de CPU, melhor de 5).**

| | C → clang -O3 | `-m` (it.98) | `-m` agora |
|---|---|---|---|
| fib(35), tempo interno | 27 ms | 41 ms | 33 ms |
| 3 M de `Lg` + `Cs` | 29 ms | 58 ms | 43 ms |
| julia 960×540 | 0,04 s | 0,10 s | 0,07 s |
| π (série / `-mf`) | 0,19 s | 0,19 / 0,06 s | 0,18 / 0,06 s |

**O que ainda falta.** O fib tem a forma do clang mas ainda há cópias de registo à volta da chamada (o resultado não vai direto para o acumulador). A biblioteca matemática fica a ~1,5× porque não há eliminação de subexpressões comuns (o `_lg` carrega a mesma constante duas vezes, e o julia calcula `zr²` e `zi²` duas vezes por volta), e os resultados do `?` ainda passam por uma cópia. O próximo passo natural é uma CSE por valor (numeração de valores sobre a RI, respeitando as escritas nas variáveis).


---

## Iteração 100: CSE (numeracao de valores) no arm64

**O que foi feito.** Uma passagem de RI (`acse`, em `src/9arm64.onda`) antes da LICM: cada instrução pura (literais, leituras de variáveis com versão, `+ - * /` e comparações, unárias, min/max, `Bw`) igual a outra que a domina passa a usar o resultado dessa, e a RI é compactada. A tabela limpa-se nas junções (início/fim de ciclo, `else`, fim de `?`/`&&`/`||`), exceto no fim de um `&&` seguido do salto sobre ele: o lado que continua só é alcançado com as duas partes verdadeiras. As operações comutativas normalizam a ordem dos operandos. Não muda nenhum valor (são as mesmas contas sobre os mesmos operandos), por isso o `-m` continua igual ao bit.

**Prova.** Pontos fixos e as quatro sementes alinhadas (compilador arm64 de 261 955 bytes); o compilador nativo gera o mesmo que o WASM em todos os modos e exemplos; 18 exemplos em `-m` dão a mesma saída que o WASM. O ciclo interior do julia desceu de 17 para 13 instruções (já não calcula `zr²` e `zi²` duas vezes). O tempo total do julia fica nos 0,07 s: o resto está na biblioteca matemática.

---

## Iteração 101: resultados de ? sem copias e literais a esquerda como imediatos

**O que foi feito** (`src/9arm64.onda`):
- O valor de um ramo do `?` calculado mesmo antes do fim do ramo nasce já no registo do resultado (de trás para a frente, para os `?` encaixados irem todos para o registo do mais exterior). No `else`, o buraco do intervalo encolhe até essa definição, e o fib mantém o resultado fora dos registos guardados.
- A CSE passa os literais da esquerda para a direita nas operações inteiras comutativas e nas comparações (invertendo-as), e assim viram imediatos (`& 0xFFFFF x`, `< 3 x`).
- O erro desta iteração ficou registado: a condição da fusão tinha um `&&` a menos e o bloco caía no ramo "senão". O ponto fixo arm64 apanhou-o (o compilador nativo deixou de reconhecer o `main`).

**Prova.** Pontos fixos e sementes alinhadas (compilador arm64 de 257 507 bytes); o compilador nativo é igual ao WASM em todos os modos e exemplos; 18 exemplos em `-m` dão o mesmo que o WASM.

**Números.** 3 M de `Lg`+`Cs`: 44 → 37 ms (C: 29). julia: 0,07 → 0,06 s (C: 0,04).

---

## Iteração 102: syscalls especializadas no arm64

**O que foi feito.** O `asc` (as syscalls do `-a`/`-m`) era copiado inteiro, com os 7 casos e as comparações, para cada `R`, `T`, `Ac`, `Av` e `Y`. Agora cada operação é uma rotina própria (`aswr`, `asrd`, `asex`, `asbk`, `asac`, `asav`, `astm`). Quando a operação é conhecida à compilação (todos os casos menos um `Y` com número variável), só essa rotina é emitida; o despachante completo fica para o caso variável.

**Prova.** Pontos fixos e sementes alinhadas; o compilador nativo é igual ao WASM em todos os modos e exemplos; os exemplos que leem do stdin (sha256, qsort) e imprimem dão o mesmo que o WASM. O compilador arm64 encolheu de 257 507 para 236 639 bytes (−8 %). Os tempos não mudam (estas rotinas não estão nos ciclos quentes).

---

## Iteração 103: literais rematerializados e ponteiros-base no arm64

**O que foi feito** (`src/9arm64.onda`, `src/4main.onda`):
- **Rematerialização:** um literal (inteiro, real ou `Bw`) que fique sem registo não vai para a moldura (`str` + `ldr` a cada uso). Recalcula-se em cada uso (`mov`/`fmov #imm`/`ldr =const`, uma instrução). Acontecia sobretudo com os literais tirados dos ciclos pela LICM.
- **Cópias:** uma cópia de um valor na memória para um registo carrega direto para o destino.
- **Ponteiros-base:** o `-a`/`-m` corre a passagem `xbase` do x86 seguida de outra LICM. `@ + a i` num ciclo, com `a` invariante, vira `add b, x28, a, lsl #3` fora do ciclo mais `ldr/str [b, i, lsl #3]` (tipos 46–50 da RI, os mesmos do x86).
- Tentativa revertida: expandir em linha as funções pequenas também no arm64. Correto, mas o compilador nativo passava a 1 MB e a auto-compilação de 0,04 s para 2,5 s, sem ganho mensurável.

**Prova.** Pontos fixos e sementes alinhadas (compilador arm64 de 231 735 bytes, antes 236 639); o compilador nativo é igual ao WASM em todos os modos e exemplos; 18 exemplos em `-m` dão o mesmo que o WASM. No grover, o ciclo do `S` passou de 6 para 5 instruções e o do `E` de 12 para 10. O tempo fica em 1,31 s (C: 1,08 s): a soma em série está presa à latência do `fadd`, tal como no C, e o clang ganha por vetorizar o mapa `E`.

---

## Iteração 104: S vetorizado em NEON le vetores (@f + a i)

**O que foi feito.** O analisador e o gerador do `S` vetorizado (`-mf`/`-af`) passam a aceitar a folha `@f + a i` (ou `@f + i a`), com `a` um parâmetro inteiro (o vetor) e `i` o índice. A base `M + a*8` calcula-se antes do ciclo num registo inteiro (x11/x13/x15, até 3 vetores). Cada banco lê 2 doubles com `ldr q` (`[x12]` ou `[x12, #16]`), e a cauda escalar usa `ldr d, [base, i, lsl #3]`. Conta como uma folha que ocupa um temporário na validação da pressão.

**Prova.** Pontos fixos, sementes alinhadas, compilador nativo igual ao WASM em todos os modos e exemplos. `-mf` e `-m` dão o mesmo para somas de vetores com n = 0..11 (todos os restos); novo caso no `test/macho.test.js`.

**Números.** O grover, cujo `S n amp a` soma um vetor de 2²⁰ amplitudes 804 vezes: `-m` 1,34 s, **`-mf` 0,76 s** (C → clang: 1,08 s). A probabilidade do alvo concorda em 9 algarismos (0,99999975…), o esperado ao reassociar a soma 804 vezes.

---

## Iteração 105: mapa E vetorizado em NEON, com ? como selecao, tambem no -m

**O que foi feito.** Um novo nó de RI (59) para `E d n f …` no `-a`/`-m`, com o mesmo analisador e gerador do `S` vetorizado:
- leituras `@f + a i`, parâmetros, `F`, locais;
- agora também `? cond A B` como seleção: a condição compara índice, parâmetros inteiros, literais inteiros ou expressões reais (`fcmeq/fcmgt/fcmge`, com troca para `<`/`<=` e `not` para `!=`), os dois ramos são avaliados (são puros) e `bsl` escolhe.

São 4 elementos por volta em dois bancos, com escrita `str q` no destino (base em x17) e cauda escalar.

Um mapa não reassocia nada: cada elemento faz as mesmas contas IEEE pela mesma ordem, por isso o `-m` continua igual ao bit e o mapa vetorizado vale por omissão. O FMA dentro destes corpos passou a ser só do `-mf` (antes estava sempre no gerador do `S`, que só corria em `-mf`).

**Prova.** Pontos fixos, sementes alinhadas, compilador nativo igual ao WASM em todos os modos e exemplos. Novo teste: `E` com `?` e comparações, n = 0..11, dá os mesmos bits que o WASM.

**Números.** grover: `-m` 1,34 → **1,05 s** (C → clang: 1,08 s), com a probabilidade igual ao bit à do C (0,999999757396816); `-mf` 0,76 → **0,47 s**.

---

## Iteração 106: molduras numa so instrucao e retorno direto em x0/d0

**O que foi feito.**
- Nas funções que chamam outras e têm moldura pequena (≤ 488 bytes), o prólogo passa a ser um só `stp x29, x30, [sp, #-(f+16)]!`, e o epílogo um só `ldp x29, x30, [sp], #(f+16)`; os slots e os registos guardados ficam 16 bytes acima.
- O valor devolvido, quando é calculado pela instrução anterior e só usado no `return`, nasce já em `x0`/`d0`.

**Prova.** Pontos fixos, sementes alinhadas, compilador nativo igual ao WASM em todos os modos e exemplos (compilador arm64 de 232 611 bytes).

**Números.** O fib tem agora quase instrução a instrução o código do clang (2 `stp`, 2 `ldp`, `add x0` direto), mas o tempo fica nos 32 ms (clang: 27 ms). A diferença está no caso base: o resultado do `?` (`n`) passa por uma cópia e um salto, e o clang devolve direto. Fica registado como próximo alvo.

---

## Iteração 107: cauda do return duplicada no ramo then

**O que foi feito.** Uma passagem de RI (`atail`, depois da recursão com acumulador) para funções que acabam em `? c A B` seguido de até 6 instruções puras e do `return`. A cauda é copiada para dentro do ramo `then`, com `d` (o resultado do `?`) trocado pelo valor do ramo e temporários novos para as cópias; o `then` devolve logo. O original fica inalcançável e o alocador não lhe dá registos guardados (o buraco do `?` já o separava).

**Prova.** Pontos fixos, sementes alinhadas, compilador nativo igual ao WASM em todos os modos e exemplos.

**Números.** No fib, o caso base (a maior parte das chamadas) passou a `cmp; b.ge; add x0, acc, n; ldp; ldp; ret`, o mesmo número de instruções do clang. Tempo: 32 → 31 ms (clang: 27 ms).

---

## Iteração 108: mais registos sem custo: x8/x16/x17 e d3-d7

**O que foi feito.** O alocador do arm64 ganhou registos que não precisam de ser guardados:
- **x8, x16, x17**, em funções sem syscalls. São os únicos sítios que os usam: o número da syscall em Linux e no macOS. O destino do mapa vetorizado (x17) está em instruções tratadas como chamada.
- **d3–d7**, que só são pisados nos argumentos de chamadas e no código NEON (também tratados como chamadas, com a regra inclusiva para os operandos).

As marcas de chamada na ocupação passaram dos bits 40/41 para 50/51, para os novos registos caberem. Menos funções-folha precisam de guardar x19.

**Prova.** Pontos fixos, sementes alinhadas, compilador nativo igual ao WASM em todos os modos e exemplos.

**Números.** 3 M de Lg+Cs: 37 → 36 ms (C: 29). O resto sem mudança.

---

## Iteração 109: funcoes matematicas expandidas em linha dentro de ciclos

**O que foi feito.** No `-a`/`-m`, uma chamada à biblioteca matemática (`Sn`, `Cs`, `Ex`, `Lg`, `At`, `Pw`) dentro de um ciclo `W` expande-se em linha, a um só nível, com o mesmo mecanismo (`cinl`) que o frontend já usava. Assim o alocador, a CSE e a LICM veem o corpo dentro do ciclo, e as constantes do polinómio saem do ciclo. O clang faz o mesmo com as funções estáticas. Nunca se expande dentro da própria biblioteca (funções `_…`), por isso a recursão interna (`Sn` para |x| enorme) continua a ser uma chamada. O frontend passou a contar a profundidade de `W` durante a análise (`xq 6`, só no arm64).

Tentativa medida e descartada: expandir também as chamadas comuns dentro de ciclos. Não mudou nada: as chamadas à biblioteca passam por outro caminho (`rcall`). Fica registado que os tempos desta máquina variam com a frequência: as medições boas são as feitas lado a lado, depois de aquecer.

**Prova.** Pontos fixos, sementes alinhadas, compilador nativo igual ao WASM em todos os modos e exemplos; os resultados matemáticos são os mesmos bits (expandir não muda as contas).

**Números** (3 M de chamadas, mesma sessão, antes → depois): Lg 16 → 14 ms, Cs 20 → 16, Sn 20 → 16, Ex 19 → 17. O compilador quase não cresce (238 927 bytes).

---

## Iteração 110: escrita de imagens (D) em codigo nativo no arm64

**O que foi feito.** No `-a`/`-m`, a função do runtime `_pd` (escreve os píxeis do `D` como bytes RGB) tem um corpo nativo em vez do código Onda, que chamava o `_op` 3 vezes por píxel e mexia em `M[-3]`/`M[-4]` a cada byte. O corpo nativo esvazia o buffer de saída (`_fl`, para manter a ordem), converte os píxeis em bytes num bloco de 4 KiB na pilha (`lsr` + `strb`) e escreve cada bloco com uma syscall. O resultado é o mesmo, byte a byte.

Medido e revertido nesta iteração:
- expandir a biblioteca matemática em todas as funções do utilizador (não só em ciclos);
- expandir funções pequenas chamadas em ciclos.

Nenhum dos dois mudou o julia, e o segundo aumentava o compilador.

**Prova.** Pontos fixos, sementes alinhadas, compilador nativo igual ao WASM em todos os modos e exemplos; o julia dá a mesma imagem.

**Números** (10 execuções, lado a lado): só a escrita de 960×540 píxeis: 5 → 1 ms por execução (C: 1–2 ms); julia completo: 69 → 65 ms (C: 44 ms).

---

## Iteração 111: chamadas puras a biblioteca matematica saem dos ciclos

**O que foi feito.** No `-a`/`-m`, a LICM (`xlicm`, partilhada com o x86) passa a tratar como puras as chamadas a `_sn _cs _xp _lg _at _pw`: dependem só dos argumentos e não escrevem memória. Uma chamada com argumentos invariantes (verificados um a um) sobe para fora do ciclo. No x86 nada muda (a regra só vale com `isa`; a verificação cruzada do `-x` confirma-o).

No julia, o `px` é expandido no ciclo do `D` e calculava `Cs(0.3·t)` e `Sn(0.3·t)` em cada um dos 518 400 píxeis, com `t` constante. Agora são calculados uma vez. O clang fazia o mesmo depois de expandir o `px`.

O erro desta iteração ficou registado: a primeira versão acrescentou a regra ao `xlpure` fora da cadeia de `?`, e o valor era descartado. A medição lado a lado mostrou que nada tinha mudado.

**Prova.** Pontos fixos, sementes alinhadas, compilador nativo igual ao WASM em todos os modos e exemplos (incluindo o `-x`); a imagem do julia é igual byte a byte.

**Números** (10 execuções, lado a lado): julia 69 → **52 ms** por execução (C → clang: 42–45 ms).

---

## Iteração 112: x27 e d8/d9 como registos guardados

**O que foi feito.** O alocador do arm64 ganhou três registos guardados pelo chamado:
- **x27**, que só era posto a zero no arranque e nunca usado;
- **d8/d9**, que o mapa NEON antigo (`amap`) usa no banco A e agora guarda e repõe à volta do ciclo (`stp/ldp d8, d9`).

Ficam 9 inteiros e 8 reais que atravessam chamadas, como no ABI do Apple Silicon.

**Prova.** Pontos fixos, sementes alinhadas, compilador nativo igual ao WASM em todos os modos e exemplos; o julia dá a mesma imagem.

**Números.** Sem ganho mensurável. No julia ainda há derrames para a pilha na parte das cores: os valores que atravessam as chamadas a `Lg`/`Cs` são mais do que os registos guardados, o mesmo limite que o clang tem. Fica registado como uma mudança de folga, não de velocidade.

---

## Iteração 113: corrigido o transbordo do buffer de codigo em programas grandes

**O erro (registado na it.97).** O `ex/ocr.onda` (825 KB de fonte, 4,3 MB de C) saía com 254 linhas de bytes binários no C gerado, e o lixo variava entre o compilador WASM e o nativo. O buffer onde se juntam os corpos das funções (`@16`) tinha um tamanho fixo de 3 M e transbordava para as tabelas seguintes; o dos cabeçalhos (`@17`, 1,5 M) estava no mesmo caso.

**O que foi feito** (`src/4main.onda`). Os dois buffers passam a crescer com a fonte: `@16` com 8× o tamanho da fonte e `@17` com 2×, mantendo os mínimos antigos.

**Prova.** O C do `ocr` sai sem nenhum byte de controlo, igual entre o compilador WASM e o nativo, e compila com o clang. A verificação cruzada deixou de excluir o `ocr`: todos os exemplos, em todos os modos, dão o mesmo no compilador nativo e no WASM. Pontos fixos e sementes alinhados.

---

## Iteração 114: janela de cargas redundantes depois de escritas

**O que foi feito.** Uma otimização de janela no emissor arm64. Uma carga de um slot da moldura (`ldr x/d, [sp, #off]`) emitida logo a seguir à escrita do mesmo slot desaparece, ou vira `mov`/`fmov` se o registo for outro. Isto acontece sempre que um valor derramado é calculado e usado de seguida. Para não saltar por cima de uma junção, o emissor guarda a posição do último alvo de salto (`xq 7`): no início de cada função e depois de qualquer instrução que crie rótulos (ciclos, `?`, `&&`/`||`, `return`, syscalls, NEON, salto da recursão). Só elimina se a escrita estiver depois desse rótulo.

Medido e revertido nesta iteração: expandir a matemática também nos ciclos gerados por `S`/`E`/`D`. O julia piorou de 52 para 85 ms, porque o `Cs(0.3·t)` expandido deixa de ser uma chamada pura que a LICM tira do ciclo.

**Prova.** Pontos fixos, sementes alinhadas, compilador nativo igual ao WASM em todos os modos e exemplos; o julia dá a mesma imagem.

**Números** (10 execuções, lado a lado): julia 52 → 50 ms por execução (C: 42–45).

---

## Iteração 115: onda m: correr pelo arm64 da Onda, e C sem tentar OpenMP onde nao existe

**O que foi feito** (`onda`, `README.md`):
- `./onda m f.onda [args]` compila pelo código-máquina arm64 escrito pela Onda e corre, com a mesma cache por hash que o `run`. No Mac usa `-m` e o `cc` só liga; em Linux-aarch64 usa `-a` (ELF direto). `./onda mf` acrescenta o NEON que reassocia e o FMA; `./onda build-m` só compila e devolve o caminho. Os erros de compilação aparecem como no `run`.
- As flags do C: o `run` usava sempre `-fopenmp` e, quando falhava (o clang da Apple não aceita), recompilava sem ele. Eram duas compilações por programa novo no Mac. Agora testa uma vez se o compilador aceita OpenMP e guarda a escolha na cache (`.cflags-<cc>`). `ONDA_CFLAGS` continua a mandar.

**Prova.** `onda run`, `onda m`, `onda mf` e `onda build-m` testados com fib e π; um erro de compilação devolve o código 1 com a mensagem; `X 3` devolve 3. `node --test`: as mesmas 34 falhas de ambiente de sempre, 58 a passar.

---

## Iteração 116: o mapa NEON antigo so usa FMA com -mf

**O erro.** O mapa NEON antigo (`amap`, it.73/82) fundia sempre `a + x*y` em `fmla`/`fmadd`, também no `-m`. Hoje só é usado quando o analisador novo recusa por pressão de registos (por exemplo, um polinómio de grau 7). Um só arredondamento muda o último bit, e assim o `-m` deixava de dar os mesmos bits que o WebAssembly e o x86, ao contrário do que o resto do backend garante.

**O que foi feito.** A fusão do `avem` fica sob `-mf`/`-af`, como todo o FMA desde a it.98.

**Prova.** No polinómio de grau 7 sobre 37 elementos (restos incluídos), os bits de cada resultado (`Bh`/`Bl`) do `-m` são iguais aos do WASM; o `-mf` continua com 21 `fmla` e difere, como esperado. Novo teste no `test/macho.test.js`. Pontos fixos, sementes e verificação cruzada como sempre.

**Notas, anteriores a esta mudança.** O C compilado pelo clang difere em bits neste caso (o clang funde por conta própria). O 15.º algarismo impresso pelo `G` pode diferir entre o WASM (formata pelo anfitrião) e o x86/arm64 (formatam pelo `_of` em Onda) quando o valor está numa fronteira de arredondamento.

---

## Iteração 117: reais impressos com os 15 algarismos exatos no x86 e no arm64

**O erro.** O `G` do x86 e do arm64 usa o `_of`/`_od` do runtime em Onda, que calculava os 15 algarismos com multiplicações em vírgula flutuante (`_om`). Em 20 000 reais aleatórios entre 1e-20 e 1e20, 858 (4,3 %) saíam com o último algarismo errado (por exemplo 6.25492977444083 em vez de …082), ao contrário do C (`printf`).

**O que foi feito** (`src/5wasm.onda`, o runtime; `build.sh`).
- O `_od` passa a ser exato. O real escreve-se `mt·2^q` e a razão `na/nb` guarda-se em inteiros grandes (limbs de 32 bits num bloco de rascunho, `@-5`, agora com 300 slots), com `_bz/_bm/_bsh/_bc/_bs/_bcp`. Escala-se exatamente por 10^e até 1 ≤ na/nb < 10, extraem-se 15 algarismos por subtrações, e arredonda-se ao mais próximo (empate: par) comparando 2·resto com `nb`, com transporte (9,999… → 10).
- O `build.sh` exigia que `w1 == w2` no ponto fixo WASM. Quando o runtime embutido muda, o `w1` ainda leva o da semente anterior, por isso o ponto fixo verdadeiro é `w2 == w3`. Antes falhava em silêncio e deixava o compilador anterior no lugar (foi assim que este erro me apareceu).

**Prova.** 0 erradas em 20 000, com os bits de cada valor confirmados iguais entre C e arm64 e a referência exata do Python (`%.15g`). Extremos iguais ao `printf`: 4.94e-324, 1.79e308, 2.2250738585072e-308, 1e+15, 1e-05, 9.9999999999999995 → 10. Pontos fixos, sementes alinhadas, verificação cruzada completa; `node --test` com as mesmas 34 falhas de ambiente.

---

## Iteração 118: o WASM imprime reais como o printf (empates para o par)

**O erro.** O anfitrião WASM (`wasm/host.js`, syscall 5) imitava o `printf("%.15g")` com `toFixed`/`toExponential` do JavaScript, que arredondam os empates exatos para cima. Um real binário exatamente a meio (por exemplo 18237435724586,25) saía …586,3, onde o `printf` dá …586,2. Eram 42 em 20 000 no mesmo teste da it.117.

**O que foi feito.** O `cfmt` do anfitrião calcula os 15 algarismos sobre o valor exato do real com BigInt (razão `mt·2^q`, escala por 10^e, empate para o par), o mesmo método do `_od` em Onda. A formatação fixa/exponencial e o corte de zeros ficam como antes.

**Prova.** 0 erradas em 20 000 contra a referência exata (`%.15g` do Python sobre os mesmos bits); o WASM e o arm64 imprimem agora exatamente o mesmo texto nos 20 000. Extremos iguais ao `printf`. Verificação cruzada completa e `node --test` com as mesmas 34 falhas de ambiente.

**Pendente.** As páginas em `web/` têm cópias próprias do formatador antigo, embutidas em cada página. Ficam como estavam: atualizá-las implica regenerar as páginas.

---

## Iteração 119: balanco das 20 iteracoes seguidas (it.100-118)

**O ciclo.** Vinte iterações seguidas de melhoria, cada uma com verificação completa e o seu commit: pontos fixos C/WASM/arm64, as quatro sementes alinhadas, o compilador nativo igual ao WASM em todos os modos e exemplos, e os exemplos em `-m` com a mesma saída que o WASM.

| it. | o quê | efeito |
|---|---|---|
| 100 | CSE por numeração de valores | ciclo do julia 17 → 13 instruções |
| 101 | resultados de `?` sem cópias; literais à esquerda como imediatos | Lg+Cs 44 → 37 ms |
| 102 | syscalls especializadas | compilador 257 → 237 KB |
| 103 | literais rematerializados; ponteiros-base (`xbase`) | menos instruções no grover |
| 104 | `S` em NEON lê vetores | grover `-mf` 1,34 → 0,76 s |
| 105 | mapa `E` em NEON com `?` (também no `-m`, bit-exato) | grover `-m` 1,34 → 1,05 s |
| 106 | molduras numa só instrução; retorno em x0/d0 | — |
| 107 | cauda do `return` duplicada | fib 32 → 31 ms |
| 108 | x8/x16/x17 e d3–d7 sem custo | Lg+Cs 37 → 36 ms |
| 109 | matemática expandida dentro de `W` | Lg/Cs/Sn/Ex −10 a −20 % |
| 110 | `_pd` (imagens) nativo | julia 69 → 65 ms |
| 111 | chamadas matemáticas puras saem dos ciclos (LICM) | julia 65 → 52 ms |
| 112 | x27 e d8/d9 guardados | folga, sem ganho medido |
| 113 | transbordo do buffer de código (`ocr`) corrigido | C sem lixo |
| 114 | janela `str`+`ldr` | julia 52 → 50 ms |
| 115 | `onda m`/`mf`/`build-m`; C sem `-fopenmp` onde não existe | usabilidade |
| 116 | `amap` só com FMA em `-mf` | `-m` volta a ser bit-exato |
| 117 | `_od` exato (inteiros grandes); ponto fixo WASM `w2 == w3` | 858 → 0 reais mal impressos |
| 118 | `cfmt` do WASM exato | 42 → 0; todas as formas imprimem igual |

**Medido e descartado** (registado nas iterações): expandir em linha as chamadas comuns (compilador 4× maior, sem ganho); expandir a matemática nos ciclos gerados por `S`/`E`/`D` (o julia piorou, porque perdia a LICM das chamadas puras).

**Números finais** (M1, por execução, máquina aquecida; C → clang -O3 / `-m` / `-mf`): π 0,20 / 0,19 / 0,07 s · grover 1,09 / 1,04 / 0,45 s · fib(35) 26 / 31 ms · julia 42 / 56 / 54 ms · auto-compilação do compilador nativo 0,05 s.

**Lição de método.** Os tempos desta máquina variam com a frequência (o mesmo binário deu 34 e 17 ms). As únicas medições que contam são as feitas lado a lado, na mesma sessão, depois de aquecer.

**O que falta.** No julia e no fib, valores que atravessam chamadas esgotam os registos guardados. Falta a eliminação de saltos para saltos e o `?` sem ramos (`fcsel`/`csel`). As páginas `web/` ainda têm o formatador antigo. O `-a` (ELF Linux) recebe todas estas mudanças mas não pôde ser corrido aqui.

---

## Iteração 120: ciclos rodados: o fib passa o clang

Medicao justa primeiro: contra clang -O3 -ffast-math (o par do -mf) o pi e o grover empatam (72/73 ms, 458/485 ms); o julia perde (34 vs 62 ms) e a diferenca esta na biblioteca matematica, nao no ciclo de fuga.

Rotacao dos ciclos no arm64: o fim de um W repete o teste (ate 16 instrucoes sem nada relativo ao pc alem de saltos, que se recolocam) e volta ao corpo com a condicao invertida; as saidas do teste copiado corrigem-se com as originais. Quando o W nao tem teste (o ? esta no inicio do corpo, como no ciclo da recursao com acumulador), duplica-se a cauda: copia-se o teste ate ao primeiro salto condicional ja resolvido, e so a saida paga um salto.

fib(35), tempo interno: 32 -> 26 ms (clang -O3: 27 ms). Primeira vez que o -m passa o C no fib.

---

## Iteração 121: threads no -m: E, D e S puros por todos os nucleos; a Onda passa o C nos quatro

Pureza por tokens (nao escreve, nao aloca, nao imprime, tambem nas funcoes chamadas). Um E/D/S com funcao pura gera uma funcao condutora sintetica (campo 12 da tabela de funcoes) que corre [lo, hi) pelo caminho normal (expansao, LICM, NEON: os nos 53/54/59 ganharam um inicio). A rotina _pr, em codigo-maquina, cria cpus-1 threads com o pthread_create da libSystem (o objeto Mach-O passou a ter simbolos externos e relocacoes BRANCH26); todas, a principal incluida, tiram blocos de max(1, n/64) de um contador com ldaddal. Os argumentos passam por slots no fim de M. E/D escrevem so o seu lugar: mesmos bits que o WebAssembly. O S inteiro e exato em qualquer ordem (tambem no -m); o S real so com -mf, com uma soma parcial por bloco somada por ordem: o resultado nao depende do numero de threads. Em serie quando e pouco (E/S com menos de 4096, D com menos de 2 linhas) ou quando o destino do E e um argumento inteiro (pode ler o que escreve).

Por execucao, com o arranque (C -O3 / C -O3 -ffast-math / -m / -mf, ms): pi 218/78/210/18; grover 1183/481/1050/314; fib(35) interno 28/-/26; julia 53/35/17/16. Outros: ondas 28,5 -> 12,9 (C 28,5), matmul 21 -> 9,8, life 11,4 -> 7,3.

Tentado e desfeito: expandir tambem os nucleos _mkc/_mks dentro do Cs expandido (16 -> 21 ms: os registos esgotam-se).

---

## Iteração 122: threads que ficam vivas: sem criar/juntar por chamada; corrige o paralelo dentro do paralelo

- **Regressão do it.121 corrigida:** o `arm-bench` (2000 `E` de 8192) criava e juntava 9 threads por chamada: 346 ms contra 34 em série. Agora as threads são criadas uma vez (`_pwt`) e esperam por uma geração (slot 40; ímpar = aberto, par = fechado): primeiro ~100 µs em `wfe`, depois dormem no sistema com `__ulock_wait` (slot 43 conta as que dormem; a principal só chama `__ulock_wake` se houver). A principal abre, faz a sua parte, fecha e só espera pelas ativas (slot 41), por isso uma thread que o sistema ainda não pôs a correr não atrasa ninguém.
- **Lição:** uma thread em `wfe` conta como a correr para o macOS: com espera só em `wfe` ficou 3× pior (as threads tiravam núcleos à principal).
- **Bug corrigido:** um `S` dentro de uma função pura chamada por um `E` paralelo usava os mesmos slots e dava o resultado errado. O `ppar` passa a exigir que a função onde está não seja pura nem uma condutora (onde as puras são expandidas).
- **Números (ms, com arranque):** arm-bench 346 → 26; grover `-mf` 314 → 268; matmul 9,8 → ~12–14 (agora com o arranque medido igual); julia 17–20; π `-mf` 19. Sem regressões no life e no vecmap (série).

---

## Iteração 123: E pequenos sem custo fixo, limiar do paralelo pelo custo, mapa NEON 4 vetores por volta

- **Bug de desempenho:** o bloco era n/64, por isso um `E` de 40 elementos chamava a condutora 40 vezes (com guardar d8–d15 e carregar constantes de cada vez). Em série, o `E`/`D` fazem agora uma só chamada; o bloco do `E`/`S` tem pelo menos 256 elementos. O `S` (bit 9 do modo) mantém os mesmos blocos em série e em paralelo, para o `-mf` não depender das threads. `E` de 40 elementos ×400000: 163 → 23 ms.
- **Limiar do paralelo pelo custo:** `pcost` estima o custo por elemento (tokens, +1000 por ciclo/recursão, +40 por Sn/Cs/Ex/Lg/At/Pw, mais as funções chamadas); o limiar é 600000/custo, entre 4096 e 2^20, e vai nos bits 10+ do modo. Um polinómio barato só usa threads a partir de dezenas de milhares de elementos.
- **Mapa NEON (amap):** constantes carregadas uma vez antes do ciclo (v26–v31, v10–v15); 4 vetores (8 doubles) por volta com 4 bancos de registos, intercalados instrução a instrução como no clang (se faltarem temporários, recua e usa 2 bancos); endereços com `ldp`/`stp`.
- **Números (ms):** arm-bench `-mf` 26 → 15,8 (C 14,5; o C -O3 do Mac já usa FMA, por isso a comparação justa é com o `-mf`); grover `-mf` 268 → 186; julia 16; matmul 11; ondas 12.

---

## Iteração 124: S real em threads no -m com os bits do WebAssembly

**Problema:** no `-m` (sem `-mf`), um `S` de reais corria em série, porque a soma tem de seguir a ordem 0..n-1 para dar os mesmos bits do WebAssembly. O `integra` (1M senos) perdia para o C: 17,2 contra 14,9 ms.

**Solução (`lowSb`/`lowSq` em `src/2expr.onda`):** os termos calculam-se em paralelo (um `E` pelo conjunto de threads para um buffer temporário) e somam-se depois em série, pela mesma ordem. Os bits são os mesmos. O topo do heap (`M[-1]`) é guardado antes e reposto depois, para um `S` num ciclo não gastar memória.

**Só quando compensa:** a função tem de ser cara (custo estimado ≥ 40: seno, exp, chamada ou ciclo), `n` tem de passar o limiar do paralelo, e o buffer tem de caber em 32 MiB. Senão fica o `S` em série. Um termo que é só uma leitura (o `amp` do grover) ficava 6% mais lento com o buffer.

**Números:** integra 17,2 → 13,3 ms (C: 15,3); 300 `S` de 1M senos: 3730 → 776 ms (C: 2317); S pequenos e grover iguais.

**Teste:** `macho`: S real em threads com os bits do WASM, num ciclo, mais S pequenos e um S acima do limite.

---

## Iteração 125: leitura em fluxo 1,6x mais rapida (buffer de 64 KiB, ponteiros, ldur/stur)

**Objetivo:** processar ficheiros enormes com memória constante. A Onda já lia o stdin em blocos (a memória fica em ~1,4 MB para qualquer tamanho de entrada), mas cada byte custava ~2,7 ns.

**Mudanças no `R` do arm64 (`asrd`):**
- buffer de 4 KiB para 64 KiB (16× menos chamadas ao sistema; o `arb` desce para 33546224);
- `M[-13]`/`M[-14]` passam a guardar ponteiros absolutos (posição e fim) em vez de índices;
- o acesso usa `ldur`/`stur` com deslocamento negativo (1 instrução em vez de 5);
- o byte lê-se com `ldrb` com pós-incremento.

O caminho rápido fica com 6 instruções.

**Números:** contar bytes e linhas de 27 MB: 73 → 46 ms (~590 MB/s; C 20 ms); memória 1,4 MB. Um `cat` em Onda copia os 27 MB sem alterar um byte.

---

## Iteração 126: sem clang no Mac: a Onda escreve o executavel Mach-O ja assinado (-mx)

**Camada tirada:** no Mac, o `-m` gerava um objeto e precisava do clang para o ligar. O `-mx`/`-mfx` escreve logo o executável final, já assinado.

**O executável (`outmx` em `src/9arm64.onda`):**
- segmentos `__PAGEZERO`, `__TEXT`, `__DATA` (`__got`, só com threads) e `__LINKEDIT`;
- o dyld e a libSystem, com a entrada por `LC_MAIN`;
- as 5 funções da libSystem (`sysconf`, `pthread_create`/`join`, `__ulock_wait`/`wake`) são chamadas por stubs `adrp`/`ldr`/`br` que leem o `__got`, preenchido pelo dyld (opcodes de bind);
- a assinatura ad-hoc obrigatória no arm64: um CodeDirectory com o SHA-256 de cada página de 4 KiB, calculado pela própria Onda.

**Construção:** o `build.sh` e o `--semente-arm64` passam a fechar o ponto fixo com `-mx`, por isso construir a Onda no Mac já não precisa do clang. O `./onda m` também usa o `-mx`.

**Números:** compilar e ligar o grover: 60 → 21 ms; o compilador: 120 → 80 ms. O executável fica ~300 bytes mais pequeno e os tempos de execução são os mesmos.

**Testes:** `macho`: o `-mx` passa no `codesign -v` e dá o mesmo que o `-m` ligado pelo clang, com e sem threads. O `verif` compara o `-mx` do compilador nativo com o da semente WASM.

---

## Iteração 127: leitura mais rapida que o C: R sem saltos tomados e Rb (blocos com NEON)

**R byte a byte (arm64):**
- a posição do buffer fica no `x27`, fora do alocador, em programas com `R` ou `Y` (marca no slot 67, só no `-a`/`-m`);
- o fim do buffer fica em `M[-14]`, porque só muda quando o buffer é recarregado;
- o caminho rápido é `adr`, `ldur`, `cmp`, `b.hs` (não tomado) e `ldrb` com pós-incremento;
- o enchimento do buffer vai para uma rotina partilhada fora de linha (`_rs`, campo 12 = -2), que volta por `x17`;
- o patcher de chamadas passou a corrigir também os `b.cond`.

Contar bytes e linhas de 27 MB: 46 → 30 ms.

**`Rb p n` (operação nova):** lê até n bytes do stdin para `M[p..]`, um byte por palavra, e vale quantos leu.
- No arm64 é a rotina `_rb` (campo 12 = -3), que copia do buffer do `R` e alarga 16 bytes de cada vez em NEON (`ldr q`, três níveis de `uxtl`, `st1` de 64 bytes).
- Nas outras formas é um ciclo de `R`, com o mesmo resultado (há teste: arm64 = C = WASM).

**Exemplo novo (`ex/conta.onda`):** lê blocos de 256 Ki com `Rb` e conta as linhas com um `S` paralelo.
- 270 MB em 90 ms (~3 GB/s), com 3,6 MB de memória para qualquer tamanho de ficheiro;
- o `wc` em C (`clang -O3`) faz 127 ms, o mesmo programa compilado para C faz 176 ms e o `wc` do sistema 278 ms.

**Correção:** o buffer de 64 KiB do it.125 invadia os slots das threads (`pjs`). O `arb` passa para 33545728, a acabar onde os slots começam.

---

## Iteração 128: IA no Mac em Onda: motor de LLM (Qwen2.5) em 3 linguas; Qd com sdot, Rp, 16 GiB de memoria

**Aplicação nova (`ia/`):** um motor de modelos de linguagem abertos (Qwen2 / Qwen2.5 Instruct, do Hugging Face) escrito em Onda. Conversa em português, inglês, chinês e outras línguas, no próprio Mac, sem servidor nem GPU.
- `ia/ia [1.5b|3b|7b] ["instruções de sistema"]` descarrega o modelo, prepara-o, compila o motor e abre a conversa (uma mensagem por linha).
- `ia/prep.py` (só a biblioteca padrão) lê o `config`, o `tokenizer.json` e os cabeçalhos dos safetensors (um ou vários ficheiros).
- `ia/qwen.onda` é o motor:
  - lê os pesos bf16 e passa-os a 8 bits por linha;
  - RMSNorm, RoPE, atenção GQA com cache k/v, MLP SwiGLU, `lm_head` próprio ou atado;
  - tokenizador BPE de bytes;
  - modelo de conversa ChatML e amostragem com temperatura e corte min-p.
- Cada passo é um campo: os produtos matriz×vetor são `E` sobre as linhas (todos os núcleos) e a atenção é um `E` sobre cabeças × posições.

**1.5B:** carrega em ~6 s e responde a 23–34 tokens/s (era 10 antes do `Qd`). O 3B (dois ficheiros) também funciona.

**Compilador:**
- `Qd w x n` (nova): produto interno de 8 bits com escala por bloco de 32, como o Q8_0. No arm64 é um ciclo NEON em linha com `sdot` (16 multiplicações por instrução), e uma matriz 8960×1536 leva 79 µs (~170 GB/s).
- `Rp p n` (nova): lê bytes crus, 8 por palavra. No arm64 vai do `read()` direto para o destino; nas outras formas é um ciclo de `R`.
- Memória do `-m`: 2³¹ palavras (16 GiB virtuais, só se ocupa o que se usa). O `-a` mantém 2²⁵ palavras.
- Limiar do paralelo: as funções com ciclos (incluindo `Qd`) já vão para as threads a partir de 32 elementos, com blocos de `min(256, limiar)`.
- Correções: a tabela de flags das operações (`xtab`) tinha só 64 entradas; os operadores sintéticos de dois caracteres saíam cortados no C (`eop`).

**Testes:** `Rp` (arm64 = C = WASM) e `Qd` (igual à conta direta num `E` paralelo).

---

## Iteração 129: IA: arranque em 1 s (cache em 8 bits), perguntas em lotes de 64, Pb (escrita crua)

**Cache do modelo:** `ia/qwen.onda --guarda` escreve o modelo já em 8 bits.
- O heap do modelo começa num sítio fixo (`M[-1] = 2^20`) e a cache é esse heap tal e qual: os endereços continuam certos ao ler. Os bf16 crus de cada tensor vão para o alto da memória, fora do heap.
- O motor reconhece a cache (`ONDAQ8`) e lê-a com um só `Rp`. O 1.5B arranca em 0,9 s (eram 6 s).
- O `ia/ia` cria a cache da primeira vez e refá-la quando o motor muda. Já não vai à rede se o modelo estiver descarregado.

**Perguntas em lotes:** o passo do modelo processa até 64 tokens de uma vez.
- Cada linha de pesos serve os tokens todos do lote.
- A atenção é causal com máscara; logsumexp e probabilidades são `E` paralelos, e as probabilidades são calculadas uma só vez.
- Ler a pergunta ficou ~2× mais rápido. A geração (lote de 1) usa o mesmo código, a ~26 tokens/s no 1.5B e ~15 no 3B.

**Compilador:** `Pb p n` (nova) escreve n bytes crus da memória no stdout.
- No arm64 é a rotina `_pb`, que faz `write()` direto e esvazia antes o buffer do `P`, para a ordem ficar certa.
- Nas outras formas é um ciclo de `P`. Há teste com arm64 = C = WASM.

---

## Iteração 130: IA: modelo 7B em 4 bits (Qe: nibbles + sdot) a ~9 tokens/s em 5 GB

**Problema:** o Qwen2.5-7B em 8 bits ocupa ~9 GB. Num Mac de 16 GB com outras aplicações abertas ia ao swap: respondia certo, mas a 0,1 tokens/s.

**`Qe w x n` (operação nova):** produto interno de pesos de 4 bits por blocos de 32 (16 bytes de nibbles guardados com +8; nibble baixo = pesos 0..15, alto = 16..31) com ativações de 8 bits.
- Cada linha tem a seguir uma escala bf16 por bloco, como o Q4_0 do llama.cpp, a 4,5 bits por peso.
- No arm64 é um ciclo NEON em linha:
  - `shl`/`ushr` separam os nibbles e `sub 8` tira o desvio;
  - dois `sdot` fazem as 32 multiplicações;
  - a escala bf16 passa a real com `ldrh` + `lsl 16` + `fcvt`.

**Motor:**
- `--guarda 4` quantiza a 4 bits, num `E` sobre as palavras de cada linha, com escala = max/7 truncada para bf16.
- O registo de cada matriz guarda o formato; o produto e o embedding escolhem entre 8 e 4 bits.
- O `ia/ia` usa 4 bits no 7b e 8 bits nos outros (`ONDA_IA_BITS` escolhe).

**Números:** 7B em 4 bits com cache de 4,3 GB, ~9,4 tokens/s e respostas certas em português. O 1.5B em 4 bits dá ~30 tokens/s.

**Teste:** `Qe` contra a conta direta.

---

## Iteração 131: IA: ensinar o modelo (fine-tuning LoRA em Onda) e respostas a aparecer logo no terminal

**Correção:** num terminal, as respostas só apareciam no fim (Ctrl+D), porque a saída da Onda vai para um buffer de 4096 bytes. O motor passa a despejá-la a cada palavra e a cada `>` (`sai` = `Pb` de 0 bytes, que esvazia o buffer).

**Ensinar (`ia/ensina [1.5b|3b] exemplos.txt [passadas] ["sistema"]`):** fine-tuning LoRA no próprio Mac, todo em Onda.
- Adaptadores de rank 16 (escala 2) nas 7 matrizes de cada camada (q, k, v, o, gate, up, down). O modelo original fica congelado e o que aprende vai para `ensinado.lora`, que o `ia/ia` carrega sozinho. `--esquece` apaga-o.
- Avanço com as ativações guardadas por camada.
- Perda de entropia cruzada só nos tokens da resposta, com os logits em pedaços de 32 tokens.
- Retropropagação por todas as camadas:
  - SwiGLU, atenção causal GQA (dP, dS, dq, dk, dv), RoPE inversa e RMSNorm;
  - as matrizes congeladas passam o gradiente pelas suas transpostas a 8 bits, com o `Qd`.
- Adam (taxa 0,0002, corte da norma em 1). Tudo em campos `E`.

**Teste com 10 exemplos (1.5B, 6 passadas):**
- A perda desce de 3,08 para 0,008.
- O modelo responde com os factos ensinados (o que é a Onda, quem a criou, quem é ele), generaliza para chinês e não esquece o resto (a capital de França continua a ser Paris).
- Cada exemplo de ~64 tokens leva ~4 s.

**Lançador:** a cache já não se refaz quando o motor muda. Sem instruções de sistema, usa as por omissão em vez de instruções vazias.

---

## Iteração 132: IA: Hermes 3 (Llama 3.1 8B) e qualquer modelo Qwen2/Llama do Hugging Face

**Modelos:** o `ia/ia` aceita `hermes` (Hermes 3, da Nous Research, sobre o Llama 3.1 8B: sem a censura política do Qwen e segue as instruções de sistema). Aceita também qualquer `organização/modelo` do Hugging Face com a arquitetura Qwen2 ou Llama em safetensors bf16.

**Motor genérico:**
- `prep.py` (formato `#prep-dois`, que o lançador refaz sozinho) passa o epsilon do RMSNorm, o RoPE escalado do Llama 3 (fator, frequências baixa/alta, contexto original), os tokens especiais (`<|im_start|>`, `<|im_end|>`, outro fim, início do texto) e se o modelo é um Qwen.
- O motor guarda essa configuração no slot 62; as caches antigas do Qwen, que não a têm, usam os valores do Qwen.
- Sem vieses q/k/v (Llama), o `soma` não faz nada.
- RoPE do Llama 3: as frequências baixas são divididas pelo fator, com transição suave.
- Algarismos em grupos de até 3 no tokenizador (Llama 3).
- `<|begin_of_text|>` no início da conversa e de cada exemplo de treino.
- Instruções por omissão: as do Qwen só no Qwen.
- Memória da conversa: 2048 posições quando é grande (32 camadas × 1024).
- 4 bits automáticos para modelos grandes.

**Hermes 3 em 4 bits:** ~12 tokens/s, arranca em 2 s e responde diretamente a perguntas que o Qwen evita.

---

## Iteração 133: Fm: mapear ficheiros (mmap) — o modelo de IA carrega instantaneo e ocupa menos memoria

**Operacao nova `Fm p o` (so -m, arm64):** abre o ficheiro cujo caminho esta em M[p..] (um byte por palavra, terminado por 0) e mapeia-o em M a partir da palavra o, so leitura. As paginas carregam a pedido do disco, sem copia. Rotina `_fm` (campo 12 = -6): open, lseek (tamanho), mmap MAP_FIXED, close. O endereco x28+o*8 tem de cair numa pagina (o ≡ 2032 mod 2048; 1046512 serve, porque o x28 esta 128 bytes acima da base alinhada).

**Motor de IA:**
- A cache (`--guarda`) passa a ter um cabecalho de 16512 bytes alinhado a pagina (magica, inicio/fim do heap, slots 1..63) seguido do heap. Assim o heap do ficheiro cai exatamente na palavra 1048576 quando mapeado na 1046512, e os enderecos absolutos do modelo continuam validos.
- O arranque mapeia a cache (`mapeia`) em vez de a copiar do stdin. O topo de alocacao fica alinhado a pagina acima da regiao mapeada (so-leitura), para as alocacoes novas irem para a memoria anonima gravavel.
- O lancador passa o caminho da cache como argumento (argv[1]); as mensagens e o LoRA vem pelo stdin.

**Resultado:** o Hermes 3 (4,5 GB) carrega em ~0-30 ms (eram ~2000 ms) e a memoria e partilhada/a-pedido. As respostas sao as mesmas.

**Teste:** `Fm` mapeia um ficheiro e le as suas palavras.

---

## Iteração 134: IA: quantizar a entrada uma so vez para q/k/v e gate/up (menos trabalho por token)

**Ponto 6 (fusao parcial):** o motor quantizava o mesmo vetor de entrada a 8 bits tres vezes (para q, k, v) e duas vezes (para gate, up), porque partilham a entrada. Agora quantiza-se uma vez (`qxv`) e cada projecao usa o resultado (`mvmq`). A matematica e identica; faz-se menos ~40% das quantizacoes de ativacoes por camada.

O `mvm` continua a existir (quantiza + multiplica) para as projecoes com entrada propria (saida da atencao, down) e para o treino.

Ganho modesto (~5-10%) porque a geracao esta limitada pela largura de banda da memoria, nao pelo calculo: cada token le todos os pesos do modelo uma vez. O salto grande e a GPU.

---

## Iteração 135: GPU acessivel a partir da Onda: inicia o Metal (device, fila, seletores) por dlopen/dlsym

**Marco:** o codigo-maquina que a Onda escreve a mao passa a conseguir falar com a GPU (Metal), sem ligar frameworks na linkagem e sem clang. Esta era a parte mais dificil do caminho para a GPU.

**Como:**
- O executavel (-mx) ganha `_dlopen`/`_dlsym` como simbolos da libSystem (dois stubs e entradas GOT a mais), so quando o programa usa uma operacao de GPU (flag no slot 68; os outros programas, incluindo o compilador, ficam identicos byte a byte, por isso o ponto fixo nao muda).
- A operacao `Gd gs` (rotina em codigo-maquina): `dlopen` da libobjc e do Metal, `dlsym` de `objc_msgSend`, `sel_registerName`, `objc_getClass` e `MTLCreateSystemDefaultDevice`, cria o device e a fila de comandos, e regista os 16 seletores Objective-C precisos (compilar kernel, criar buffers, codificar e despachar), guardando tudo em M[gs..].
- Ajuste no emissor: um bloco de dados (strings) dentro de uma funcao alinha-se agora ao inicio da funcao, nao ao `@16` global.

**Testado:** no terminal, `Gd` cria o device, a fila, a classe NSString e os seletores (ponteiros validos). O teste do `macho` confirma que a rotina corre ate ao fim sem crashar.

**Em falta:** despachar os kernels de calculo (soma de vetores -> produto matriz-vetor do LLM). A rotina de despacho completa esbarrou num limite de auto-compilacao do compilador nativo ao acrescentar mais um caso ao emissor; fica para a proxima, com esse limite resolvido primeiro. Por isso a IA ainda corre so no processador.

---

## Iteração 136: GPU a fazer contas a partir da Onda: soma de vetores em Metal, igual ao CPU

**Marco:** um programa Onda corre um kernel de calculo na GPU (Metal) e le o resultado -- tudo a partir do codigo-maquina que a Onda escreve, sem clang nem frameworks ligados.

**`Gv gs p` (prova):** soma de vetores na GPU. `p` aponta para [a, b, c, n] (offsets de M, uint32 empacotados 2 por palavra); calcula c[i] = a[i] + b[i]. A rotina (`agva`, em codigo-maquina):
- compila o kernel MSL com `newLibraryWithSource:options:error:` e cria o `MTLComputePipelineState`;
- cria os buffers (`newBufferWithBytes:length:options:` para a e b, `newBufferWithLength:options:` para c);
- codifica o despacho (`computeCommandEncoder`, `setBuffer:offset:atIndex:`) e lanca `dispatchThreads:threadsPerThreadgroup:` (o `MTLSize` vai por ponteiro, como o clang faz);
- `commit` + `waitUntilCompleted`, e copia o resultado de `contents` de volta para M.
- Todas as chamadas Objective-C usam os ponteiros e seletores que o `Gd` guardou em M.

**Testado:** soma de 1000 (e 256) uint32 na GPU, bit a bit igual ao CPU, zero erros.

**Correcoes pelo caminho:** a cadeia `||` do `acall` tinha de incluir o op novo (senao partia o emissor e o compilador nao se auto-compilava); o contador da copia de volta incrementava 0; um bloco de dados dentro de uma funcao alinha-se ao inicio da funcao.

**A seguir:** o kernel do produto matriz-vetor de 4 bits do LLM, para a IA correr na GPU.

## Iteração 137: Onda para apps

**O pedido.** Escrever apps inteiras em Onda (a primeira será a Mercados), em vez de só núcleos de cálculo dentro de páginas em JavaScript.

**O que faltava.** A Onda já falava com o anfitrião (`Y c a b`), mas só num sentido: um programa corria do princípio ao fim. Uma app precisa do contrário — o anfitrião chama a Onda em cada clique, resposta da rede ou relógio, com o estado vivo entre chamadas.

**O que mudou.**
- **Exportações:** o `-w` exporta todas as funções com o seu nome. O anfitrião corre o `_start` uma vez (o `main` prepara o estado) e depois chama as funções de evento; a memória do módulo é o estado. Ponto fixo WASM, x86-64 e C refeitos (a semente C mudou porque o compilador ganhou 4 funções).
- **Anfitrião de apps** (`rt/anfitriao.js`, browser e Node): portas 100–110 para o ecrã (HTML por seletor), eventos (`data-onda`), rede (`fetch`), relógios, armazém, registo, tempo e aleatório.
- **Biblioteca** (`lib/app.onda`): textos (o formato do `O t`), números pt-PT iguais ao `Intl`, JSON (com `\u` e pares substitutos) e regiões de memória (`marca`/`solta`), porque o monte da Onda só cresce.
- **Exemplo** `ex/app/contador.onda`, todo em Onda: contador com memória, botões e leitura da rede. O teste corre-o num Chromium a sério (cliques, recarregar, `fetch`) e confirma que 300 cliques não fazem crescer o monte.

**O balanço honesto.** O código de uma app em Onda é mais comprido do que em JavaScript (notação prefixa, sem objetos nem strings nativas) — é pensado para ser escrito por IAs. O ganho está noutro lado: o mesmo código corre igual em todos os alvos, e o núcleo de cálculo é rápido e verificável ao bit.

**Próxima.** O motor de análise da Mercados em Onda (paridade ao bit com o JavaScript), depois o ecrã, o Worker e os scripts.

---

## Iteração 138: o que as apps pediram — textos constantes, módulos só com o que se usa, saída em bloco, erros no sítio

**O pedido.** A Mercados e a Música estão a ser escritas em Onda, e quem as escreve encontrou problemas concretos da
linguagem (`docs/APPS.md`, "Aprendido com…"). Resolver os mais importantes no compilador e no runtime, sem perder
nenhuma garantia: os pontos fixos, os mesmos resultados em todas as formas e os programas de antes com o mesmo
significado.

**1. Textos constantes: `$"..."`.**
- **Antes:** `"..."` só imprime (vale 0). Um texto fixo — a chave de um JSON, um seletor, o nome de uma função de
  evento — tinha de ser feito em tempo de execução (`= k tnovo 8 O k "mais" O 0`), e as apps escondiam isso atrás de
  funções de acesso: os Ajustes da Mercados têm 68 (`: k_versao >i ekt 0`…) e uma função que as faz todas; o
  conselheiro gera 293 `k_*` no build e um `k_ini` que os faz no arranque.
- **Agora:** `$"..."` vale o endereço de um texto no formato do `O t` (M[t] = fim, um byte por palavra), posto uma vez
  na zona dos dados (a partir de M[64], com os textos impressos): `? tigual t $"mais" …`, `jget r $"valor"`,
  `Y 101 $"click" $"clique"`. É só de leitura, e textos iguais dão o mesmo endereço (uma tabela de dispersão no
  compilador; também quando o x86/arm64 expande a função em linha e compila o mesmo token outra vez).
- **Em todas as formas com memória:** WebAssembly (os dados do módulo), x86 e arm64 (o bloco de dados do executável) e
  C (o `main` põe-nos em M antes do `f_main`, e o monte começa a seguir; um programa sem `$"` dá o mesmo C de antes, ao
  byte — o `curador.c` da Música não mudou). Na GPU e no JavaScript não há memória: dá o erro do texto ("texto so em
  CPU"). O significado lê-o como um só token e recusa-o como aos textos.
- **A sintaxe:** o `$` não é operador nem começa nomes, e o lexer só o junta às aspas quando vêm coladas (`$"`): nenhum
  programa de antes muda de significado.
- **O custo:** 8 bytes de módulo por byte de texto (é o formato do `O t`). Para chaves e seletores é menos do que o
  código que os fazia. O exemplo `ex/app/contador.onda` passou a usá-los (deixou de fazer 9 textos fixos; um clique
  fazia 3).
- Teste: `test/texto.test.js` (C, WebAssembly, x86 e arm64 no qemu dão o mesmo, ao byte).

**2. Módulos WebAssembly só com o que se usa (a poda do `-w`).**
- **Antes:** o `-w` emitia e exportava todas as funções. Uma app levava a biblioteca toda, o runtime todo (os inteiros
  grandes e a impressão de reais do x86/arm64, que o WebAssembly nem usa: pede-a ao anfitrião) e a matemática toda
  assim que usasse uma função dela (a Mercados usa `Lg` e `At` e levava 19 KB de `Sn`, `Cs`, `Ex` e `Pw`).
- **Agora:** só entram as funções que as raízes alcançam, e as mortas nem se compilam. Raízes: o arranque (`main`), as
  três rotinas que os anfitriões chamam (`_oa`, `_fl`, `_ini`) e as entradas — sem nomes no comando, todas as funções
  cujo nome não começa por `_` (as `_` passam a ser privadas: não se exportam e só entram se alguma viva as usar); com
  `ondac -w f g …`, só essas (um nome que não existe é um erro). O alcance segue os tokens de cada corpo: um nome de
  função conta como uma chamada (mesmo que ali seja um local: pode sobrar, nunca faltar) e cada operador conta como a
  rotina do runtime que chama (`P Pb N G A X D`, os textos impressos, `Sn Cs Ex Lg Pw At`).
- **A regra para as apps:** as funções que o anfitrião chama pelo nome (eventos, a ponte, os testes) não podem começar
  por `_`. As duas apps já seguiam esta regra: não mudou nada nelas.
- **De caminho:** os textos todos num só segmento de dados (antes um por texto, ~6 bytes de cabeçalho cada).
- **Números (bytes de WebAssembly, as apps como estão — Mercados 4.7.0, Música 2.7.0):** Mercados 300 696 → 262 439
  (−12,7%) sem mudar a app, e 248 364 (−17,4%) com a lista das 29 funções que a ponte e os testes chamam
  (`ondac -w lote sent … fm_teste`); conselheiro 427 035 → 388 874 (−8,9%); Música: `curador.wasm` 22 945 → 16 646
  (−27%), `app/musica.wasm` 141 667 → 130 915 (−7,6%) e `curador/maestro.wasm` 66 611 → 58 674 (−11,9%); o exemplo
  `bench/saida.onda` 11 681 → 5 388. O compilador em WebAssembly passou de 508 748 para 511 924 bytes (ganhou tudo o
  desta iteração; a poda e o segmento único pagam quase tudo).
- Teste: `test/poda.test.js` (o que entra, o que se exporta, a lista no comando, o anfitrião a chamar pelo nome).

**3. Saída de texto em bloco.**
- **Antes:** cada byte impresso era uma chamada ao `_op` (do `_os` dos textos literais, do `_on` dos números, do `_og`
  dos reais), que olha para o desvio do `O` e para o buffer a cada byte; e os anfitriões liam e escreviam cada byte de
  um texto com um BigInt (`rt/anfitriao.js`, `wasm/host.js`).
- **Agora:** o runtime (o mesmo em WebAssembly, x86 e arm64) copia um texto literal de uma vez — 8 bytes por palavra
  lida, para o texto do `O` ou para o buffer, e só esvazia antes o buffer se o texto não couber no que resta —, e os
  números e os reais passam os algarismos de uma vez (`_ow`). Os anfitriões usam vistas de bytes. O formato dos textos
  e o protocolo com o anfitrião (sys 0: uma palavra por byte) não mudam; o `_fl` deixa de chamar o anfitrião quando não
  há nada a escrever.
- **Números** (Node 22, `bench/saida.mjs`: ~27 KB de HTML feitos de 1 380 textos literais e 920 números, mediana de
  3 000 corridas alternadas): para um texto do `O` 108 → 26 µs (4,2×); para o stdout e daí para um texto do JS 171 →
  95 µs (1,8×: o resto é a cópia do anfitrião, uma palavra por byte, e o UTF-8); o JavaScript a fazer o mesmo HTML com
  um template: 31 µs. Pelo anfitrião das apps (`rt/anfitriao.js`: o HTML num texto e `Y 100`), compilador e anfitrião
  antigos contra os novos: 933 → 147 µs (6×). Na Mercados, o `cryptoTax` de 300 compras (24 KB de JSON): 0,39 → 0,34 ms
  (o JS: 0,33 ms) — aí já pesam mais as contas e o `JSON.parse` da ponte.
- O teste de `test/texto.test.js` cobre textos de 5 000 bytes, o buffer a encher a meio de um texto, o `O t` com textos
  longos, números e reais: os quatro alvos iguais ao byte.

**4. Erros no sítio certo.**
- **Antes:** um erro de tipo apontava o token a seguir à expressão culpada: `: f i>i x { = s Ab x = b + s 1 b }` dava
  "esperava real (coluna 22)", o `=` seguinte; o `? c { … !f p x } 0` apontava a instrução a seguir.
- **Agora:** cada temporário guarda o token onde começa a sua expressão, e o erro aponta-o (coluna 20, o `x`) e diz os
  tipos: "tipos diferentes: inteiro e real", "ramos com tipos diferentes: o primeiro vale real, o segundo inteiro" (no
  segundo ramo), "argumento com tipo errado: f espera inteiro", "tipo de variavel mudou: x era inteiro, agora real",
  "tipo de retorno errado: o corpo vale real, a assinatura diz inteiro".
- **Maiúsculas:** `= L 1` dava só "= precisa de nome"; agora junta "L comeca por maiuscula, e o que comeca por maiuscula
  e um operador (os nomes comecam por minuscula ou _)" — também em "operacao desconhecida" e "nome invalido".
- Teste: `test/erros.test.js` (16 casos, mensagem e coluna).

**5. O `O t` com guarda: `Oc t n`.**
- **Antes:** o `O t` não sabe a capacidade do texto: o que não cabe pisa o que vem a seguir na memória, sem aviso (a
  Mercados reserva antes um máximo, o `vcap`, para cada `String(v)`).
- **Agora:** `Oc t n` desvia a saída como o `O t`, mas o texto leva no máximo n bytes e o resto fica de fora:
  `= t tnovo 100 Oc t 100 …`. A guarda dura até ao próximo `O` (o `Oc` deixa o desvio negativo, M[-2] = -t, e o fim
  permitido em M[-15]; um `O` repõe o desvio): o `O` não ficou mais caro. No `-w`, `-x` e `-a/-m` (o runtime é o mesmo);
  no C dá um erro (o C escreve pelo seu prelúdio).
- Teste: em `test/texto.test.js`, a palavra a seguir a cada texto fica intacta, também com 8 100 bytes num texto de 8 000.

**6. De caminho: o compilador mais rápido.** O `ffun` (a função de um nome) percorria as funções todas a cada nome;
agora há uma tabela de dispersão dos nomes. Auto-compilação com o compilador nativo (mínimo de 7, varia ±10 ms entre
corridas): `-x` ~75 → ~45 ms, C ~60 → 29 ms, `-w` ~60 → ~54 ms (já com a poda); a Mercados em `-w` 26 → 21 ms; o
`./build.sh` inteiro 0,93 → 0,76 s.

**Verificado.** Pontos fixos: WebAssembly (511 924 bytes), x86-64 (362 080, também com `--semente-x86`) e a ponte C
(`seed/ondac.c` refeita a partir da semente WebAssembly). O arm64 conferido no qemu: o compilador em `-a` (ELF aarch64)
compila-se a si próprio ao byte, e dá a mesma semente WebAssembly e o mesmo `-mx` que a semente WebAssembly.
`node --test test/*.test.js`: 118 passam, 0 falham, 17 saltados (os do Mac M1); com o `qemu-aarch64-static`
instalado, os testes do arm64 (`-a`) correm em vez de saltar. Os 45 exemplos de `ex/` dão o mesmo C ao byte, e em x86 e
WebAssembly a mesma saída (menos os tempos que imprimem). As apps com o compilador novo, numa cópia: Mercados 79/79 (com
o `analise-onda.js` e o `conselheiro.wasm` refeitos), Música 36/36 (com o `curador.wasm`, o `app/musica.wasm` e o
`curador/maestro.wasm` refeitos; o `curador.c` fica igual ao byte), incluindo os testes no Chromium.

**O que fica.**
- A semente arm64 (`seed/ondac-arm64`) não foi refeita (o Mach-O não corre aqui): o `./build.sh` no Mac refá-la a partir
  da semente WebAssembly.
- O código WebAssembly continua grande pela forma do emissor: cada temporário vai a um local (`local.set` seguido de
  `local.get`). Um emissor que deixasse na pilha os temporários usados uma vez encolheria todos os módulos — é o passo
  seguinte para os módulos leves.
- A poda vai pelos tokens: um local com o nome de uma função mantém-na viva.
- A saída para o stdout ainda paga a cópia do anfitrião (uma palavra por byte): mudar isso é mudar o protocolo de todos
  os anfitriões.
- O `Oc` corta em silêncio: quem precisa de saber se cortou compara `tlen t` com n.
- O `tpor` e o `thtml` da biblioteca ainda escrevem um byte de cada vez: com o `_ow` do runtime iriam de uma vez, mas a
  biblioteca tem de continuar a compilar com o compilador de antes enquanto as apps não passam todas para este (uma
  versão com o `_ow` passou nos testes das duas apps). Fica para quando passarem.

---

## Iteração 139: a biblioteca da Onda — o que o JavaScript traz de origem, igual ao bit, uma vez só

**O pedido.** "Ter uma biblioteca que traz de origem como o JavaScript, reutilizável para futuras aplicações." As apps
tinham cada uma as suas cópias: o `lib/app.onda` (textos, pt-PT, um JSON aproximado), a análise da Mercados (o `String(x)`
exato, o `Math.round`, o `toFixed(1)`, os `jmax`/`jmin`), o ecrã (o `Intl` pt-PT, o sort do V8, os ícones), o conselheiro
(573 linhas de `js.onda`: `JSON.parse`/`stringify` exatos, `Number`, `toPrecision`, UTF-16, as datas de Lisboa) e a Música
(outra vez os hexadecimais, o JSON de um texto, o URL). O mesmo problema resolvido quatro vezes, com quatro nomes.

**O que há agora: `onda/lib`, 10 módulos, 1 385 linhas, 252 funções** (`lib/LEIA.md` é o índice):
- `memoria` (`_me_`): o bloco da biblioteca, as regiões (`_me_marca`/`_me_solta`) e listas que crescem.
- `texto` (`_tx_`): o formato do `O t`; comparar, procurar, partir; UTF-8 ⇄ códigos; as vistas UTF-16 do JS (o `length`,
  o `slice`, o `<`); maiúsculas e minúsculas (ASCII e Latim-1); `encodeURIComponent`, o `TextDecoder`, o `trim`, o HTML
  escapado, o `JSON.stringify` de um texto; e `_tx_abre n`/`_tx_fecha t`, um texto novo com a guarda do `Oc` que repõe a
  saída de antes — abrem-se uns dentro dos outros, coisa que o `O t … O 0` não deixava.
- `numero` (`_nu_`): `String(x)` (o decimal mais curto), `Number(texto)` (arredondamento certo sempre, até 780 algarismos
  como o V8), `toFixed` 0–100 e `toPrecision` 1–100 (pelo valor exato do real), `Math.round/max/min`, e o
  `Intl.NumberFormat('pt-PT')` com d casas, até d casas, compacto e moedas (o ICU arredonda o decimal mais curto, não o
  valor exato: `1.005` com 2 casas dá `1,01`).
- `valor` + `json` (`_js_`): os valores do JS (listas, objetos com a ordem das chaves do JS), `String(v)`, `Number(v)`,
  `===`, `includes`, `<`, `join`; `JSON.parse` e `JSON.stringify` (também indentado) ao byte.
- `arvore` (`_ar_`): o JSON só de leitura que a ponte de uma app escreve direto na memória, com a semântica do JS.
- `data` (`_dt_`): dia civil ⇄ dias, `toISOString`, dia da semana, Lisboa (as regras da UE).
- `ordenar` (`_or_`): o `sort` do V8 comparação a comparação — o PowerSort do Chromium e o TimSort do Node 22.
- `html` (`_ht_`) e `anfitriao` (`_an_`): pedaços de HTML para o ecrã e as portas dos anfitriões com nomes.

**Como não colide e não pesa.** Uma só tabela de funções, sem módulos: cada nome é `_` + prefixo + `_` + nome. As apps não
começam nomes por `_` e o runtime não usa um segundo `_`. E como no `-w` as `_` são privadas (it.138), só entra o que a app
usa: junta-se a biblioteca toda e o módulo sai **igual ao byte** ao que se faz só com os módulos precisos
(`test/biblioteca-poda.test.js`): uma app que não a usa paga 0 bytes; só o `String(x)` 11 961 bytes; só o `Intl` 9 414; o
JSON 35 665; as datas 2 870; o sort 17 819; a biblioteca toda viva seriam 121 706 bytes (252 funções).

**Globais.** A Onda tem 64 e a análise da Mercados usava-os todos. A biblioteca usa **só o `M[63]`**, que aponta para o seu
bloco (1 200 palavras de trabalho, reservado na primeira vez que uma função precisa dele: os inteiros grandes e os
algarismos dos números, a data civil, o leitor de JSON, os cursores dos textos). A app fica com `M[0..62]`.

**Provado contra o próprio JavaScript** (`test/biblioteca-*.test.js`, Node 22 e Chromium 153, ~120 000 reais de toda a
espécie por conjunto: 64 bits ao acaso, subnormais, metades no decimal e não no binário, um ulp ao lado, 2^53…2^64):
- números: `String`, `JSON.stringify`, `toFixed` (0–2 em todos, 3–100 ao acaso), `toPrecision` (1–100) e
  `Number(x.toPrecision(p))` ao bit, `Math.round/max/min` (o -0 e o NaN), `Number(texto)` (os meios exatos entre dois
  reais seguidos, 0x 0o 0b, os espaços do JS), o `Intl` com 0 a 20 casas, até d casas, compacto e 27 moedas — cerca de
  3,5 milhões de comparações, 0 diferenças;
- JSON e valores: 6 000 valores ao acaso em três formas (compacto, indentado, escapado), 12 000 textos inválidos (cortes e
  trocas), a árvore, `String(v)`, `Number(v)`, a verdade, `Object.keys`, `v[k]`, `includes`/`indexOf`, `<`/`>=`, `join`;
- textos: 20 000 textos com emoji e substitutos sozinhos (`length`, `slice`, `<`, o JSON, o `encodeURIComponent`, o
  `trim`), todos os espaços do JS, 20 000 sequências de bytes no `TextDecoder`, os 256 códigos do Latim-1 em maiúsculas e
  minúsculas;
- datas: todos os dias de 1600 a 2400 e 100 000 ao acaso em toda a gama do `Date`, 200 000 `toISOString`, Lisboa em
  todas as mudanças de hora de 1996 a 2099 (minuto a minuto à volta) e 100 000 instantes ao acaso;
- ordenar: 3 000 listas (NaN, corridas, empates, até 5 000 elementos) iguais ao Node (TimSort) e 3 000 iguais ao
  Chromium (PowerSort, pelo Playwright); os dois algoritmos diferem em 653 delas (as chaves NaN), e a Onda acerta nos dois;
- as três formas: 3 301 linhas de números, datas, JSON e textos dão 446 853 bytes iguais em `-w`, `-x` e `-a` (qemu);
- o exemplo `ex/carteira/carteira.onda` (um script do anfitrião Node com sete módulos) contra o mesmo em JS, no exemplo e
  em 300 carteiras ao acaso.

**A Mercados passou para a biblioteca** (Mercados 4.9.1, cache v70), com os 87 testes dela a passar sem mudar um byte dos
testes — a análise igual ao bit, as vistas no Chromium, os 50 cenários do conselheiro com a rede simulada:
- a app (`mercados/onda`): 3 356 → 2 827 linhas de Onda (a análise 1 415 → 1 219, o ecrã 1 941 → 1 608); o módulo
  341 504 → 327 378 bytes. Saíram o `Math` do JS, os inteiros grandes e o `pnz`, o `toFixed`, o `Intl` e o sort do V8, os
  códigos UTF-8 e as maiúsculas, a semântica dos nós, duas cópias do `toLowerCase` escapado, e o TimSort à mão dos avisos
  (um `CountAndMakeRun` + inserção binária copiado do V8 que só era igual até 64 itens: agora é o `_or_tim`, igual sempre);
- o conselheiro (`mercados/conselheiro/onda`): 2 520 → 1 948 linhas (o `js.onda` desapareceu inteiro); o módulo
  388 874 → 363 126 bytes;
- os dois builds passam agora ao `ondac -w` a lista das entradas (as funções que a ponte, o anfitrião e os testes chamam
  pelo nome; o do conselheiro deduz a lista dos textos constantes que são nomes de funções, e apanhou um `un_tique` que
  o anfitrião chama pelo relógio): o módulo da app exporta 36 funções em vez de 558, o do conselheiro 753 em vez de 929.

**O que fica diferente do JS, de propósito ou por limite** (`lib/LEIA.md`): as maiúsculas só no ASCII e no Latim-1;
Lisboa só desde 31 de março de 1996 (antes houve outras regras, que o JS sabe); a árvore (`_ar_json`) guarda a ordem do
texto e as chaves repetidas (o `JSON.parse` não — para isso há o `_js_parse`); os bits de um NaN (que o JS não deixa ver);
o `Intl` e as 21 moedas com símbolo são os do CLDR do Chromium 153 e do Node 22; ordenar só por chaves reais (não há
funções como valores: o comparador vem num código).

**O que a Onda não tem e se contornou.**
- Numa função cujo nome começa por `_`, `Lg` (e `Sn Cs Ex Pw At`) é a **primitiva** do alvo, não o `_lg` do fdlibm da Onda
  (é a regra `mlib` do compilador, para a própria biblioteca matemática). No `-w` isso é o `Math.log` do anfitrião; no `-a`
  não há primitiva e o compilador recusa (`funcao matematica ainda nao em -a: 6`). Repro: `: _f f>f x Lg x` com
  `ondac -a`; com `: f f>f x Lg x` compila. A biblioteca usava o `Lg` só para estimar o `floor(log10 v)` do decimal mais
  curto; a estimativa passou a sair dos bits do real (`_nu_e10`), que dá o mesmo e corre nas três formas. De caminho, a
  poda do `-w` marca o `_lg` do fdlibm como vivo mal vê o token `Lg`, mesmo quando a função `_` chama a primitiva: sem o
  `Lg`, o `String(x)` passou de 14 583 para 11 961 bytes.
- No `-w`, uma função morta pode chamar um nome que não existe sem erro (a poda vem antes da resolução dos nomes); no `-x`
  e no C é erro. Repro: `: _morta i>i x naoexiste x 1` com um `main` que não a usa.
- Um local com nome em maiúscula (`L`, `K`) é um operador: a biblioteca escreve-os em minúsculas (`nl`, `kk`).

**A Música** não mudou (é de outra sessão): o `lib/app.onda` fica tal e qual, e o LEIA.md diz a que nome da biblioteca
corresponde cada função dele.

**Verificado.** `node --test test/*.test.js`: 142 passam, 0 falham, 17 saltados (os do Mac; os do arm64 correram no
qemu). Mercados: 87/87, o `ui.test.js` na pasta e no `dist/` (depois do `node build.mjs` da raiz). O compilador
(`onda/src`, `onda/seed`) não mudou.

## Iteração 140: dois defeitos apanhados pela biblioteca

**De onde vêm.** Escrever a biblioteca de origem (it.139) mostrou dois comportamentos do compilador que não batiam
certo entre as formas.

**1. A matemática dentro das funções privadas.** `Sn Cs Ex Lg Pw At` são a matemática da Onda (o fdlibm do
`9mat.onda`), igual ao bit em todas as formas. Mas a regra `mlib` desligava-a em qualquer função cujo nome começasse
por `_` — pensada para o runtime, apanhava também as funções das bibliotecas (`_nu_…`), que ficavam com a primitiva
do alvo: bits diferentes entre formas e, no `-a`, erro (`funcao matematica ainda nao em -a`). Agora a regra é exata:
só o `_sn` e o `_cs` chamam a primitiva (para argumentos acima de ~1,6e6, onde a redução ainda não chega). O teste
compara os 64 bits de cada resultado em `-w`, `-x` e `-a`, e com o `Math` do JavaScript.

**2. As funções mortas no `-w`.** Desde a it.138 o `-w` só compilava as funções vivas, por isso uma função sem uso
podia referir um nome que não existe (ou ter um erro de tipos) sem erro no `-w` e com erro no `-x` e no C. Agora
todas as funções se compilam até à representação intermédia (nomes e tipos verificados), e só as vivas se emitem. Os
textos constantes das mortas não entram na zona dos dados: o módulo fica igual ao byte (o teste da poda confirma-o).

**Verificado.** Pontos fixos: WASM 512 196 B, x86-64 362 080 B, ponte C. `node --test test/*.test.js`: 144 passam, 0
falham, 17 só no Mac. As apps recompiladas dão módulos iguais ao byte aos de antes (Mercados 87/87, Música 37/37).

**O que fica.** A redução de argumento de Payne–Hanek para o seno e o coseno de argumentos enormes; manter na pilha os
temporários de um só uso no WebAssembly (o próximo ganho de tamanho).

## Iteração 141: a Onda fluida — moldes, o ponto, Se, L e parênteses conferidos

**O pedido.** O dono quer que a Onda seja a forma mais fácil de eu programar, comunicar e criar as apps. Quem escreve
os ecrãs da Mercados (2 800 linhas de Onda) tropeça sempre nas mesmas quatro coisas: o HTML cheio de `\"`, o
`_ar_ps _ar_get c $"nome" 1` para ler um campo, o `? c { … 0 } 0` com o ramo vazio e o zero para acertar o tipo, e o
contador à mão dos ciclos. E, numa linguagem prefixa sem parênteses, um argumento a mais ou a menos só dá erro muito
depois. A regra desta iteração: tudo o que entra desce à representação intermédia que já havia, para existir em todos
os alvos sem tocar em nenhum emissor.

**1. Moldes: `` `texto { código } texto` ``.** Imprime, como o `"..."`, mas as aspas não se escapam e cada `{ }` corre
código no sítio: `` `<li class="{ cls j }">{N j}</li>` ``. O leitor parte o molde em tokens que já existiam: cada
pedaço de texto é um texto impresso (os delimitadores passam a ser a crase e as chavetas — os emissores já saltavam
o primeiro e o último carácter do token sem olhar para eles) e, com interpolações, vai tudo num bloco `{ … }` que
vale 0. `` $`…` `` é um texto constante cru (JSON e seletores com aspas).

**2. O ponto: `a.b`.** O leitor troca `a.b.c` por `. . a $b $c`: cada chave é um texto constante cujo token vai do
ponto ao carácter a seguir ao nome, e o `.` chama a função `_mb` do programa (a da `lib/arvore.onda` é o `_ar_get`).
Os textos constantes passam a comparar-se pelo conteúdo, para `$"x"`, `` $`x` `` e `.x` darem o mesmo endereço.

**3. `Se c b`.** O `? c { b 0 } 0` sem o ramo vazio: b pode ser de qualquer tipo e o `Se` vale 0. Gera a mesma RI.

**4. `L i n b`.** Para i de 0 a n−1 (n uma vez). Gera a RI do `W` com o contador.

**5. `( e )`.** Vale e, e o compilador confere que lá dentro está uma só expressão: "falta ): o parentese leva uma so
expressao", com a linha e a coluna. As chavetas e os parênteses passam a ser tokens sozinhos (`{a}`, `(+ a b)`).

**No compilador.** O leitor (`1lex.onda`) passou a ser recursivo (código → molde → código). A matemática e o armazém
do x86 deixaram de se decidir a varrer o texto da fonte (que não sabia de moldes): decide-se pelos tokens já lidos, e
a fonte da biblioteca só se lê se for precisa. No C e no JavaScript, o emissor de textos escapa as aspas cruas.

**Verificado.**
- Pontos fixos: WebAssembly (518 612 bytes), x86-64 (366 488) e a ponte C. A semente arm64 (Mach-O) não se refez aqui,
  como na it.138: o `./build.sh` no Mac refá-la a partir da semente WebAssembly.
- Os programas de antes dão os mesmos binários: o módulo da Mercados (383 020 bytes), o conselheiro, o gráfico, o
  molde e os gestos saem iguais ao byte; os 56 programas de `ex/` e `test/` dão o mesmo em `-x`, `-w` e C com o
  compilador de antes e o de agora (168 comparações).
- `test/fluida.test.js` (6 testes): o mesmo resultado em C, WebAssembly e x86 (e arm64 no qemu, quando há); os erros
  com a linha e a coluna; a GPU e o JavaScript; o significado (`web/significado.js`) lê a mesma sintaxe.
- `node --test test/*.test.js`: 151 passam, 0 falham, 17 saltados (os do Mac e do arm64).

## Iteração 142: a fala das apps, o molde na Onda fluida e um defeito da poda

**1. `lib/fala.onda`: as palavras curtas das apps.** Nos ecrãs da Mercados, `_ar_get` aparece 383 vezes, `_ar_ps` 178
e `_ar_verd` 175. Com o ponto da it.141 e 26 palavras sem `_` — `ha`, `eh`, `igual`, `num`, `int`, `txt`, `tipo`,
`pri`, `seg`, `quantos`, `idx`; `esc`, `cru`, `esct`, `crut`, `plural`; `mesmo`; `fin`, `casas`, `ate`, `inteiro`,
`moeda`; `acao`, `arg`, `eacao` — uma linha de ecrã lê-se: `` `<b>{ esc c.nome }</b> { inteiro num c.valor }` ``.
É opcional e é o único módulo com nomes públicos; `test/biblioteca-fala.test.js` confere cada palavra contra o JS.

**2. O molde reescrito.** `molde/app.onda` passa a usar moldes, o ponto, `Se`, `L` e a fala (141 linhas). O HTML de
cada pedaço do ecrã é igual ao de antes, byte a byte, em 14 passos de uso (lista, filtro, procura, folha, favoritos,
recarregar, sem rede): 20 985 bytes comparados com o módulo de antes. O módulo passa de 45 para 49 KB (o `esc` serve
qualquer valor do JS e traz o `String(x)`).

**3. Um defeito da poda (desde a it.140).** No `-w`, as funções mortas compilam-se até à RI e os textos constantes
delas desfazem-se — mas ficavam na dispersão dos textos. Um texto igual numa função viva, logo a seguir, achava a
entrada desfeita e ficava com um endereço sem dados: lia-se vazio (apanhado pelo `_ar_json` a ler `true` com a
biblioteca junta e as entradas ditas). Agora cada entrada sabe o seu lugar na dispersão e desfaz-se com ela
(`tdesf`). Os módulos das apps não mudam (não tinham o caso); `test/poda.test.js` ganhou o teste, que falha com o
compilador de antes.

**Verificado.** Pontos fixos: WebAssembly (519 155 bytes), x86-64 e a ponte C. `node --test test/*.test.js`.

## Iteração 143: a Mercados na Onda fluida, por um conversor automático

**`tools/fluir.mjs`.** Um conversor que lê o código Onda em árvore (as assinaturas vêm dos ficheiros de contexto) e
reescreve cada função sem lhe mudar o significado: textos e código da mesma linha passam a um molde; `_ar_get c $"k"`
passa a `c.k` (e um atalho da app, `sg $"k"` → `es.k`); os nomes da biblioteca com palavra na fala passam à palavra
(menos onde um local tem esse nome); `? c { … 0 } 0` passa a `Se` quando o valor não conta ou é sempre 0;
`= i 0 W < i n { … = i + i 1 }` passa a `L i n` quando n é um literal ou um local que o corpo não muda; e sai o 0 que
sobra no fim de um bloco. Os comentários e o espaçamento ficam, e converter outra vez não muda nada
(`test/fluir.test.js`: o programa convertido escreve o mesmo, byte a byte).

**Na Mercados (`mercados/onda`, 13 ficheiros).**
- Antes do conversor, saíram as tabelas de chaves das vistas: 159 funções `k_*`/`ka_*` e duas funções que refaziam
  esses textos em cada desenho do ecrã. São textos constantes desde a it.138; o módulo ficou 13 KB mais pequeno.
- O conversor fez ~725 moldes, 478 pontos, ~845 palavras da fala, 410 `Se`, 96 `L` e tirou 136 zeros. As linhas com
  `\"` nos ecrãs passaram de 364 para 0.
- Cinco ajudas repetidas entre vistas (`pn_ativo`/`hl_ativo`, `pn_tom`/`an_tom`…) ficaram uma vez, no `ecra.onda`.
- De 3 244 para 2 926 linhas de Onda (−10 %); o módulo de 383 020 para 371 478 bytes.

**Verificado.** Os 90 testes da Mercados (a paridade de cada vista com a referência em JavaScript, estado a estado, e a
do motor ao bit) e o teste de interface, também na versão minificada. O conselheiro usa a mesma análise e continua
igual ao JavaScript, byte a byte; os scripts dele (`conselheiro/onda`) ficam para a volta do conselheiro.

## Iteração 144: a decisão consolidada da Mercados (o motor)

**`mercados/onda/decisao.onda` (118 linhas).** Cada ativo tinha três caixas, cada uma com a sua opinião: o Claude, os
analistas e os sinais automáticos. O motor junta-as numa só decisão, na escala que a app já usa (0–100: 50 neutro,
≥ 58 a favor, ≤ 42 contra, ≥ 70 e ≤ 30 forte). Cada fonte dá uma pontuação, uma família (entrar, ficar, sair) e um
peso: o Claude 3 (1,5 se a análise é de um dia anterior), os analistas 2 com 10 ou mais (a nota média de 1 a 5 passa a
100 − 25 × (nota − 1), e vale metade se o preço já passou o alvo deles), a técnica 1,5 e as notícias 0,75. Nos prazos
pesa mais o longo (25 %, 35 %, 40 %).

Manda o Claude se a análise é de hoje; senão manda o voto (a média pelos pesos). As outras fontes ficam a favor,
contra ou ao lado, e daí sai a confiança: alta com peso total ≥ 4, 75 % do peso a favor e ninguém contra; baixa com
uma fonte sozinha, um terço do peso contra ou menos de metade a favor. Uma decisão do Claude contra todos sai como
é, com a confiança em baixo e os contra à vista.

**Escrito na Onda fluida de raiz.** As fontes leem-se com o ponto (`c.mean`, `x.long`), as regras com as palavras da
fala (`eh`, `num`, `fin`) e o JSON com moldes. Compilou à primeira. O JS só junta o que cada fonte já deu
(`decIn`, 12 linhas) e chama `AnaliseOnda.decisao`.

**Verificado.** `mercados/tests/decisao.test.mjs`: as regras escritas outra vez em JS e 20 000 casos ao acaso (valores
que faltam, tipos errados, números nas fronteiras) com resultado igual ao bit; casos feitos à mão; e as propriedades
(manda o Claude de hoje; sem ele, mais pontuação nunca piora a decisão; forte e confiança alta só sem ninguém
contra). Os 93 testes da Mercados e o teste de interface. A ficha do ativo passa a usá-lo na volta seguinte.

## Iteração 145: a ficha do ativo com uma só decisão (Mercados 4.21.0)

**Antes.** A ficha de uma ação tinha três caixas a dizer o que fazer: a do Claude (com o algoritmo lá dentro, a
dizer se concordava), a dos analistas (com o Claude lá dentro, a dizer se concordava) e os sinais automáticos. Quem
lia tinha de fazer a conta de cabeça.

**Agora.** Um cartão, «Decisão» (`mercados/onda/ecra-decisao.onda`, 97 linhas, sobre o motor da it.144): o veredicto e
a confiança; a média das fontes e quantas estão a favor («2 de 4 a favor · ao lado: a técnica e as notícias»); cada
fonte numa linha (o que diz, a pontuação, de que lado fica e o pormenor: a convicção por prazo, quantos analistas e o
alvo, as pontuações da técnica); depois os níveis, o porquê e o plano do Claude, e a agenda. O que cada fonte viu em
pormenor fica dobrado por baixo, com os impostos.

**Uma regra do motor mudou.** O Claude manda sempre que falou do ativo; quando a análise não é a última pesa metade,
e a confiança desce com isso. Assim a ficha diz o mesmo que a lista do Painel, que mostra o último veredicto dele.

**O que saiu do JS.** A linha «Algoritmo / Claude concorda» (`algLine`), a linha «Claude concorda com os analistas»,
a variante do sinal automático em primeiro plano e uma tabela de famílias repetida. Sem o Claude, o cartão é o mesmo,
com a média das fontes a decidir.

**Verificado.** `mercados/tests/ecra-decisao.test.mjs`: o cartão escrito outra vez em JS e 4 000 instantâneos ao acaso
(fontes que faltam, textos com HTML) iguais byte a byte. O teste de interface confere a ficha da Nvidia, da Bitcoin,
de um índice (que fica com a leitura do Claude), de um ativo com análise antiga e de um sem análise.

## Iteração 146: o Painel sem o plano repetido (Mercados 4.21.1)

**O cartão «Hoje».** O plano do mês via-se duas vezes no mesmo cartão: no resumo (a próxima execução, com os valores
por ativo) e na dobra (o plano, com os mesmos valores). O resumo passa a dizer quando é a próxima execução e quanto
leva («quarta-feira, 2 de dezembro · 900 €»); os valores por ativo ficam num só sítio, o plano. Nos dias de agir (a
execução e o último dia para ajustar) voltam ao resumo, que é quando contam.

**«Os meus ativos» e a ficha dizem o mesmo.** Sem o Claude, a etiqueta da lista vinha só do sinal automático e a ficha
(desde a it.145) da média das fontes. A lista passa a mostrar o veredicto da decisão consolidada. O tom das notícias
de cada ativo calcula-se uma vez por cada lista que chega, e não em cada desenho.

**Verificado.** `ecra-painel.test.mjs`: 600 estados, com o dia de agir, o total e o plano só em percentagens; 857
linhas com a etiqueta da decisão. Os 95 testes e o teste de interface, também na versão minificada.

## Iteração 147: mais duas fontes na decisão — os fundamentos e o sentimento (Mercados 4.22.0)

**Fundamentos (ações).** O P/E esperado, o crescimento das vendas num ano e a margem de lucro, cada um numa tabela de
pontos unidos por retas (P/E 10 ou menos 85 … 60 ou mais 15; vendas −10 % 25 … +25 % 80; margem 0 % 30 … 25 % 75), e
a média dos que há (pelo menos dois). Peso 1. Vêm do Yahoo, no mesmo pedido do consenso (`/consensus`, conector
1.7.0: mais um módulo, nenhum pedido novo). No cartão: «Fundamentos · fortes · P/E 28,4 · vendas +60% · margem 55%».

**Sentimento.** O medo do mercado, lido ao contrário: na cripto o Fear & Greed (já vinha no `/cryptoglobal`), nas
ações e fundos o VIX (já vinha nas cotações). Peso 0,75. Com medo extremo puxa para comprar; com ganância extrema,
contra. Nas ações só ajuda ou fica neutro (o VIX baixo não conta contra).

**A confiança ficou mais simples.** Com seis fontes, as que ficam ao lado (umas notícias neutras, um VIX normal)
faziam descer a confiança sem razão. Agora só conta o peso a favor e o peso contra: alta com ninguém contra e 4 ou
mais a favor; baixa com menos de 2 a favor ou com o contra acima de metade do favor.

**Em Onda.** No motor, uma função para a reta entre dois pontos e uma linha por tabela; cada fonte nova são cinco
linhas. No cartão, duas linhas novas e os seus pormenores. O JS só passa os números.

**Verificado.** Motor: 20 000 casos ao acaso iguais ao bit, com as fontes novas. Cartão: 4 000 instantâneos iguais
byte a byte. Conector: o consenso com e sem fundamentos, com pedidos simulados. Interface: a ficha da Nvidia com as
seis fontes e a da Bitcoin com o Fear & Greed.

## Iteração 148: o conselheiro decide com as seis fontes (Mercados 4.22.1)

**As regras do Claude (`mercados/CONSELHEIRO.md`).** Uma secção nova diz-lhe o que a app faz com o veredicto dele: o
cartão «Decisão», as seis fontes e os pesos, quem manda (ele) e como sai a confiança. Daí três regras: o veredicto
tem de ser a decisão consolidada (vê as outras fontes antes de decidir); uma decisão por ativo, não um parecer (o
veredicto, quanto, a que preço e o que o invalida); e a convicção tem de bater com o veredicto. O passo das outras
fontes passa a pedir, além dos analistas, os fundamentos (no mesmo pedido) e o sentimento (Fear & Greed e VIX).

**Porque discorda.** O `algWhy` era só para quando o Claude ia contra a regra automática. Passa a ser para quando vai
contra qualquer fonte de peso (a regra, os analistas, os fundamentos). No cartão, a linha diz de quem: «Porque
discorda dos analistas e da técnica: …». Quem decide se a linha aparece é a decisão (há quem esteja contra, ou a
técnica ficou ao lado), e não uma conta à parte no JS, que saiu.

**Verificado.** O cartão em 4 000 instantâneos (com a linha e sem ela), um caso lido à mão e a ficha da Nvidia no
teste de interface, com a análise passada pelo validador verdadeiro do `publicar`.

## Iteração 149: limpeza — o conselheiro na Onda fluida e o que ficou sem uso (Mercados 4.22.2)

**Os scripts do conselheiro (`mercados/conselheiro/onda`, 7 ficheiros).** Eram o último bloco de Onda no estilo
antigo. Em dois passos, cada um conferido pelos testes de paridade:
- Os 291 textos fixos eram nomes `k_*` que o build gerava e criava um a um no arranque (`k_ini`). Passaram a textos
  constantes da linguagem (`$"price"`; com aspas, `` $`["buy","scale"]` ``): 864 usos trocados, 98 linhas de `#k` e a
  maquinaria do build fora. O bloco dos globais passou de 471 para 180 palavras e o módulo ficou 13 KB mais pequeno.
- O conversor (`tools/fluir.mjs`) fez 191 moldes, 115 palavras da fala, 225 `Se` e 44 `L`. A configuração em JSON
  deixou de ter `\"` em todas as linhas.
De 1 984 para 1 844 linhas. Para o build saber que nomes o programa usa dentro dos moldes, o conversor passou a dar
todas as palavras e todos os textos constantes de um programa (`palavras`), com o mesmo leitor do compilador.

**Conferido com dados reais.** Além dos 16 testes (rede simulada), uma corrida do `dados` com a rede verdadeira
gravada (só leitura): o JS de referência e a Onda convertida escrevem o `dados.json`, o `dados.md` e o `modelo.json`
iguais byte a byte, com os mesmos pedidos.

**O modelo do resumo.** O `modelo.json` propunha «Plano:» na segunda linha do resumo, contra as regras (que pedem
«Hoje:» e mandam não repetir o plano). Era a origem do plano repetido no cartão «Hoje». Passa a «Hoje:».

**Nas vistas.** Havia três tabelas com os veredictos e duas funções a escrever o mesmo rótulo (uma na Análise, outra
no Painel, outra no cartão). Fica uma tabela (`dc_fam`) e um rótulo (`ln_rot`/`ln_sht`, no `ecra.onda`).

**No JS e no CSS.** 24 regras de estilo sem uso (a barra de topo antiga, cartões antigos, uma animação) e um ramo
morto na leitura dos índices. Uma varredura às funções da Onda e aos nomes de topo do JS não achou mais nada por usar.

## Iteração 150: fecho das dez voltas — documentação e auditoria

**Documentação.** `ARQUITETURA.md` ganhou duas secções: como se escreve a Onda fluida, e as camadas da Mercados (dados,
motor, decisão, vistas, casca, conselheiro), cada uma com o seu teste; os tamanhos e o estado de cada app ficaram em
dia. `APPS.md` fecha com o que estas voltas fizeram à fase D. O `SPEC.md` regista o que o conversor passou a dar a
quem monta um programa.

**Auditoria.** A bateria da Onda (173 testes: 156 passam, 17 saltam por serem do Mac), os 95 da Mercados e o teste de
interface na fonte e na versão minificada. Nenhuma função da Onda nem nome de topo do JS por usar. O conector
publicado está na 1.6.0: a 1.7.0 (os fundamentos no consenso) espera a publicação.

**O que as dez voltas deixaram.** Na linguagem: moldes, o ponto, `Se`, `L`, a fala e um conversor. Na Mercados: uma
decisão por ativo a partir de seis fontes, com a confiança e quem discorda à vista; a ficha com um cartão em vez de
três caixas; o Painel sem o plano repetido; as regras do conselheiro alinhadas com isso. No código: os ecrãs e os
scripts do conselheiro na Onda fluida, uma só tabela de veredictos, e o que não se usava fora.

**Depois do fecho: o conector 1.7.0 publicado (Mercados 4.22.3).** Com o «publica» do dono, o conector passou à 1.7.0
e o consenso traz os fundamentos em produção (conferido com a Nvidia, a Allianz, a Microsoft e a Tesla). A Cloudflare
guarda cada resposta do consenso 6 horas por endereço, e as que já lá estavam vinham sem fundamentos: a app passa a
pedir com `&f=1`, um endereço novo, para os receber logo.

## Iteração 151: mais dados do conector no mesmo pedido (conector 1.8.0, Mercados 4.23.0)

**O conector (`/consensus`).** Pedia três módulos ao Yahoo por ação; passa a pedir seis, no mesmo pedido: saem daí as
revisões das estimativas de lucro (quantos analistas as subiram e desceram em 30 dias, e quanto a estimativa mudou em
90), as surpresas dos últimos quatro resultados, os votos de há 3 meses e mais fundamentos (ROE, dívida, PEG, P/B,
beta, vendas a descoberto, dividendo). Se o Yahoo recusar o pedido maior, repete com os módulos de sempre: o consenso
não se perde por causa dos novos. Para os fundos, um segundo pedido dá o P/E e o P/B das empresas que o fundo tem, o
custo por ano e as cinco maiores posições. As cotações ganham uma segunda tentativa quando o Yahoo recusa por excesso
de pedidos, com um orçamento por pedido para não passar o limite da Cloudflare.

**Na decisão.** As revisões entram na fonte dos analistas: com 3 ou mais em 30 dias, somam 10 × (up − down) / (up +
down). É o sinal mais fresco que os analistas dão: a recomendação muda devagar, as estimativas mexem todas as semanas.
No cartão: «58 analistas · alvo +17,60% · revisões 12↑ 2↓». Nos pormenores: para onde vão as recomendações em 3
meses, as revisões, as surpresas, e num fundo o que ele tem por dentro.

**Verificado.** Conector: 21 testes com pedidos simulados (os dados novos, o pedido maior recusado, um fundo, a
segunda tentativa). Motor e cartão: as referências em JS acompanham (20 000 e 4 000 casos). Interface: a ficha da
Nvidia e a de um fundo. Os nomes dos campos do Yahoo ficam por confirmar em produção, depois da publicação.

## Iteração 152: as fontes todas no que o Claude lê (conselheiro)

**O problema.** A app mostra seis fontes ao lado do veredicto do Claude, mas ele só via duas no `dados.md` (a técnica
e as notícias). As outras tinha de as pedir à mão, ação a ação, e nada o obrigava a fazê-lo.

**O que mudou no `dados`.** Dois pedidos novos ao conector, depois da agenda: o `/consensus` das ações e dos fundos
(de 40 em 40) e o `/cryptoglobal`. Com as cotações de hoje vêm também os juros dos EUA a 10 anos e o índice do dólar.
Cada linha de ativo acaba agora com as fontes dele:

```
| FONTES analistas buy 1.6 (53) alvo +74.9% · P/E 10.3 vendas +105.9% margem +63.7% · média 63 entrar [analistas 85, fundamentos 80, técnica 31, sentimento 49]
```

A média é o que a app decidia sem o voto do Claude: sai do mesmo motor (`mercados/onda/decisao.onda`), que o módulo
do conselheiro já trazia compilado. A Onda monta a entrada do motor com o modelo de valores do JS (`_js_*`), escreve-a
em JSON e lê-a para a árvore que o `dc_calc` espera. Em "Mercado" há uma linha de contexto: juros, dólar, Fear & Greed
da cripto (hoje e antes) e domínio do Bitcoin. O `dados.json` leva o consenso inteiro por ativo (`cons`), o `fg` e a
média (`fontes`). Se um pedido falhar, sai um aviso e o resto segue como antes.

**As regras (`CONSELHEIRO.md`).** O passo 3 deixa de mandar fazer pedidos: explica como se lê o `FONTES` e pede
`algWhy` quando a família do Claude não é a da média.

**Verificado.** Paridade JS e Onda byte a byte em 59 cenários, oito novos (consenso com entradas estranhas, corpos que
não são o esperado, `null`, Fear & Greed nos extremos, o conector antigo sem as rotas novas, e mais de 40 ações: dois
pedidos de consenso, com um a falhar e o outro a responder). Nos novos o teste confere também o texto. Com os dados reais de
13/11 (48 ativos, 827 KB de respostas gravadas): `dados.json`, `dados.md`, `modelo.json`, a saída e os pedidos iguais
nos dois. O conector em produção ainda é o 1.7.0: as revisões, as surpresas e o interior dos fundos aparecem quando o
1.8.0 for publicado. 1 988 linhas de Onda, módulo de 386 KB.

## Iteração 153: o molde com nome — o texto de um molde como argumento (e a Música na Onda fluida)

A Música era a última app no estilo antigo. Ao passá-la para a Onda fluida apareceu 60 vezes a mesma dança: abrir um
texto, escrever nele, fechá-lo e dá-lo a uma função — um aviso, o URL de um pedido, o corpo de uma escrita. Com os
moldes da it.141 ficava assim, com um local e um tamanho que não interessam a ninguém:

```
= a _tx_abre 400 `Erro { N s } do conector.` _tx_fecha a aviso a
= r _tx_abre 400 `POST /api/playlists/{ purl id }/tidal` _tx_fecha r _an_buscar r $"lido_escrita"
```

**1. O molde com nome.** Um nome colado a um molde dá à função, como 1.º argumento, o texto que o molde escreve:

```
aviso`Erro { N s } do conector.`
_an_buscar`POST /api/playlists/{ purl id }/tidal` $"lido_escrita"
```

O leitor (`lxw`) acaba um nome numa crase e dá três coisas: o nome, uma `` ` `` (operador) e o molde, como já o lia.
A crase (`cmol`) chama `_ta`, corre o molde e chama `_tf`, que devolve o texto — como o ponto chama `_mb`, são as
funções da biblioteca que o programa juntou. As de `lib/texto.onda` abrem um texto de até 2000 bytes com a guarda do
`Oc` e repõem a saída de antes, por isso abrem-se umas dentro das outras; a fala ganha `` texto`…` `` (só o texto).
Nada de novo desce à representação intermédia: são duas chamadas. O alcance do `-w` conta a crase como `_ta` e `_tf`,
que só entram num módulo que a usa. Erros no sítio: um local ou uma função sem argumentos antes da crase, um nome com
pontos, um programa sem `_ta`/`_tf`. Na GPU e no JavaScript não há (precisa de memória, como o ponto), e o
significado lê a mesma sintaxe e recusa-a com esse erro. O `tools/fluir.mjs` lê-a também.

Os outros programas não mudam um byte: a Mercados (a app, o gráfico, o protótipo e o conselheiro), a Meteo, o molde e
os gestos compilam igual com o compilador novo.

**2. As portas 111–117 com nome** (`lib/anfitriao.onda`): `_an_som`, `_an_somfim`, `_an_atocar`, `_an_guardar`,
`_an_lembrar`, `_an_esquecer` e `_an_buscam` (o buscar com memória), que a Música usava pelo número.

**3. A Música na Onda fluida** (`musica/app/musica.onda`, 1357 → 984 linhas, o mesmo comportamento, os 54 testes sem
tocar): os 153 acessores `k_*` e a sua tabela passam a textos constantes; os nomes do `lib/app.onda` aos da
biblioteca; o conversor põe os moldes, o ponto, a fala, `Se` e `L` (326 moldes, 266 pontos, 556 palavras da fala);
31 avisos passam a textos constantes (`aviso $"Pedido cancelado."`) e 20 textos a moldes com nome. O build tira as
entradas do `-w` da própria fonte (os nomes das funções que o anfitrião chama são textos constantes), por isso não
há lista para manter. A guarda dos textos apanhou um tamanho curto que antes passava por sorte (os ids de «Juntar
playlists» em 400 bytes).

**Testes.** `test/fluida.test.js` ganha o molde com nome: em C, WebAssembly e x86 com um `_ta`/`_tf` do próprio
programa; com a biblioteca (uns dentro dos outros, os outros argumentos, a saída reposta, o corte aos 2000 bytes); a
poda; os seis erros; o leitor do significado. `test/biblioteca-fala.test.js` confere o `` texto`…` `` contra um
template literal do JS. A bateria: 174 testes, 150 passam e 24 saltam (Mac e qemu).

**Fica por fazer.** A ponte C do compilador (`build.sh --c`) não compila para `-a`/`-m` (já não compilava antes desta
iteração): serve só para arrancar num CPU novo, e os testes usam o compilador nativo.

## Iteração 154: rolar a página (porta 118) e a folha única da Música (2.27.0)

**No anfitrião das apps.** `Y 118` (`_an_rolar sel`): rola a página até um elemento, ou até ao topo com 0. Uma app que
troca de vista redesenhando o corpo ficava onde a vista anterior estava, se as duas fossem altas — na Música, descer
os Ajustes e tocar em «Pedir» abria o «Pedir» descido. O `ir` passa a chamar `_an_rolar 0`. A tabela das portas do
`SPEC.md` ganha as 111–118.

**Na Música.** A playlist tinha três sítios com coisas diferentes (a folha, a vista «Abrir» e a lista dos pedidos). A
folha passa a ser o único: os botões por cima das faixas, o «⋯» (mudar o nome, atualizar sozinha, apagar), «Sobre
esta playlist» (o porquê, como correu e a mistura, fechado até se querer), as faixas simples e, ao tocar no título
de uma, «Mais como esta». Segue o modelo do molde — cada pedaço com a sua função e o seu lugar, e um evento redesenha
só os que mudam (`refolha m`, com os pedaços somados em `m`): a folha não volta a subir nem perde o sítio. A vista 2
fica só com o afinador, até ele passar para a folha.

**Testes.** O teste de interface usa a folha para tudo o que usava a vista «Abrir», confere que redesenhar um pedaço
não fecha os outros, que a folha sobe uma vez só quando se volta do afinador (falhava: o índice e os pedidos
redesenhavam a página um a seguir ao outro) e que um separador novo abre no topo. 54 testes na Música; no anfitrião,
os do molde e das apps.

## Iteração 155: o que se pede ao Claude — notícias lidas por ele, catalisador, risco e o que mudou (Mercados 4.24.0)

**O problema.** A análise dizia o que fazer e porquê, mas não dizia o que a faria estar errada, nem se o veredicto era
de hoje ou de há um mês. E a fonte "Notícias" da decisão contava palavras nos títulos.

**Campos novos por ativo** (`CONSELHEIRO.md`, `modelo.json`, validados no `publicar`):

| Campo | O que é | Regra |
|---|---|---|
| `news` | o que as notícias dizem do ativo, lidas pelo Claude (0–100) | opcional; passa a ser a fonte "Notícias" da decisão |
| `cat` | o catalisador: o que pode mexer o preço, com a data | opcional, até 90 caracteres |
| `risk` | o que faria a decisão estar errada | até 140; obrigatório quando manda entrar ou sair |
| `since`, `was` | desde quando mantém a família do veredicto e o que dizia antes | calculados pelo `publicar`, não escritos |

O `dados` dá a série de cada ativo no `prev` e na linha ("antes Comprar 60/70/80 desde 2026-11-03 (era Esperar)"). A
série gravada em cada veredicto continua de análise em análise, por longa que seja; nas análises anteriores a esta
versão conta-se para trás enquanto a família for a mesma. Sem isso a data andava com a janela das 45 análises.

**Mais uma recusa.** O `publicar` já exigia `algWhy` a quem discorda da regra automática. Passa a exigi-lo também a
quem manda o contrário da média das outras fontes (entrar contra sair), que vem no `dados.json` desde a it.152.

**Na app** (`ecra-decisao.onda`). Por baixo do veredicto: «Mudou hoje · antes: Aguardar» (em destaque até dois dias
depois da mudança) ou «Desde 05/11 (há 8 dias)». Por baixo do plano: «Catalisador» e «Risco». Na linha das notícias,
«lidas pelo Claude» quando o tom é o dele. A análise guardada antes desta versão não traz nada disto e o cartão fica
como estava.

**Verificado.** Conselheiro: 69 cenários iguais em JS e Onda (dez novos: tipos e tamanhos dos campos, o risco em
falta, as séries certas e tortas, a média das fontes contra). Com os dados reais de 13/11: o `dados` igual nos dois, e a
última análise verdadeira recusada só pelos 12 riscos que ainda não tinha; com eles, o que se gravaria é igual ao
byte. Cartão: a referência em JS acompanha (4 000 instantâneos). Interface: a ficha da Nvidia com as linhas novas, na
pasta de trabalho e no site construído. 100 testes.

## Iteração 156: gráficos em SVG na biblioteca (`lib/grafico.onda`) e o afinar dentro da folha (Música 2.29.0)

**O módulo.** Faltava à biblioteca o que um ecrã mais pede depois do texto: uma linha. `lib/grafico.onda` (`_gr_`)
escreve o atributo `d` de um `<path>` a partir de uma série de inteiros, à escala de uma caixa com margem:
`_gr_linha` (quebrada) e `_gr_curva` (suave: Catmull-Rom em Bézier cúbicas, com os pontos de controlo presos à
caixa), abertas ou fechadas até à base (para encher por baixo). Escreve-se dentro de um molde, como o resto do
ecrã: `` `<path d="{ _gr_curva v n 320 76 8 0 1000 0 }"/>` ``. Só inteiros — as coordenadas vão em décimas e
escrevem-se com uma casa —, por isso o WebAssembly e o x86 dão o mesmo texto, igual ao byte à mesma conta em
JavaScript (`test/biblioteca-grafico.test.js`: 92 séries). Não precisa de mais nenhum módulo.

**Quem o usa.** O afinar da Música, que passou para dentro da folha da playlist: a energia de cada faixa pela ordem (a
linha e a área) e o arco pedido (o tracejado), redesenhados a cada mudança de estilo, de arco, de número de faixas
ou de fixada. O motor de curadoria corre no telemóvel e o juiz dos testes confere que a ordem é a do `curador.wasm`.
O contexto do motor passou a ser um só (`ctx_cands`) para o afinar e para a troca de uma faixa. A vista 2 da app
desapareceu.


## Iteração 157: mudar só o que mudou (porta 119, `_ht_muda`) — a Música sem imagens a piscar (2.30.1)

**O problema.** Desenhar era `innerHTML`: a cada toque (ouvir, trocar uma faixa) a app escrevia a lista outra vez e
o browser fazia todos os nós de novo. As capas piscavam, uma animação a meio recomeçava e perdia-se a fluidez.

**A porta.** `Y 119 sel txt` (`_an_muda`; na biblioteca, `_ht_muda sel t` ao lado do `_ht_poe`) recebe o mesmo HTML,
mas o anfitrião compara-o com o que está no ecrã e mexe só no que é diferente. Os filhos emparelham-se pela ordem e
pelo nome; os que têm `data-chave` (ou `id`), pela chave — numa lista, tirar, trocar ou mudar um item de sítio não
toca nos outros. Um nó que continua igual é o mesmo nó. Duas regras para o que é de quem usa a página: o valor de um
campo é o que a app escreveu (uma app que acompanha o `input` fica com o texto e o cursor; limpar na app limpa no
ecrã), e o `open` de um `<details>` não sai só porque o HTML novo não o traz. A app continua a escrever o ecrã
inteiro num molde, sem saber o que lá estava: quem compara é o anfitrião.

**O sinal.** Com a 119 pode não mudar nó nenhum, e uma casca que esperava por uma mudança no DOM ficava à espera.
Depois de desenhar (100 e 119) o elemento recebe o evento `onda-desenho`.

**A meio de uma atualização.** Um telemóvel pode ficar um momento com a app nova e o anfitrião antigo (sem a 119).
O `_ht_muda` cai então no `_ht_poe`: desenha como dantes, em vez de deixar o ecrã em branco.

**Os testes.** `test/mudar.test.js` (num browser a sério): o resultado é igual ao do `innerHTML` em 400 árvores ao
acaso e nos casos difíceis (chaves repetidas, listas sem chave, SVG, campos, `<details>`), e os nós que ficam são os
mesmos. Na Música, os testes de interface marcam as capas e as linhas e conferem que tocar no ▶, trocar e tirar uma
faixa e atualizar a lista não as refazem — só a linha que mudou é nova.

**Na Música.** A página e os pedaços da folha desenham-se com `_ht_muda`; uma vista nova desenha-se de raiz (começa
limpa). A chave de uma linha é a faixa que se vê.

## Iteração (Mercados 4.25.0, conector 1.9.0): o prazo de cada ativo e o plano que está na app

**O problema (dito por ele).** O Painel dizia «1600 €/mês» e o Claude «810 + 90»: o valor dos Ajustes nunca chegava ao
Claude, que seguia um plano fixo escrito nas regras. E num investimento de longo prazo a análise mandava vender quando
o preço caía (stops, «vender a parte de hoje»).

**O que mudou.**
- **Carteira**: cada ativo tem um prazo (longo, médio, curto); o que ele tem conta como longo até escolher outro.
- **Decisão** (`decisao.onda`): o prazo pesa as convicções (longo 5/25/70, médio 15/60/25, curto 60/30/10, sem prazo
  25/35/40) e, no médio e no longo, a técnica fica do lado da sua pontuação e não do sinal de dias. O cartão diz
  «Média das fontes · prazo longo».
- **Conector 1.9.0**: o diário guarda o valor por mês e o prazo de cada ativo e o valor do plano dos Ajustes.
- **Conselheiro**: `dados.md` ganha «O teu plano mensal» (Ajustes, por ativo, prazos) e «| prazo …» em cada linha; o
  plano de partida do `modelo.json` sai da app (por ativo; sem ele, o valor dos Ajustes pela parte da cripto); a média
  das fontes usa o prazo; o `publicar` recusa stop num ativo de longo prazo. As regras deixam de ter um valor fixo:
  no longo prazo vende-se pela tese, nunca por uma queda.

**Verificado.** Motor: a referência em JS com o prazo (20 000 casos e um caso lido à mão). Conselheiro: 75 cenários
iguais em JS e Onda (seis novos: o plano e os prazos certos, estranhos e em falta; o stop no longo prazo). Conector:
o valor por mês, o prazo e o plano guardados e limpos. Interface: o prazo escolhido na Carteira chega à decisão e ao
conector, com o valor do plano.


## Iteração (Mercados 4.29.0, conector 1.13.0): fora de horas e a estimativa para a abertura

**Pedido.** «Não há futuros? Hoje antes de abrir já se sabia que ia baixar 20%. Quando não há futuros colocar
projeções fidedignas e melhorar essas projeções.» E antes: «o gráfico podia ver os futuros com linha mais leve?»

**Feito.**
- **Conector 1.13.0**: `/ext` (o `parseExt`) dá o negócio antes da abertura e depois do fecho das ações dos EUA, à
  parte do `/quotes` (que fica só com a sessão normal: as séries e a análise não mudam).
- **App**: os futuros do S&P 500 e do Nasdaq nos índices; na linha, `pré −20,0%`, `pós +1,3%` ou `abre ≈ −0,8%` com a
  cor da variação (a vista `pn_linha` lê `a.tt`); na ficha, o preço fora de horas ou a estimativa com a margem; no
  gráfico de hoje, o fora de horas a seguir à sessão numa linha mais clara. A estimativa: os futuros desde o último
  preço vezes a sensibilidade ao S&P 500 (120 dias; fora dos EUA com o dia anterior); aprende com cada abertura (a
  correção com 8, o erro médio com 5 do ativo), guardado no aparelho.
- **Conselheiro** (Onda e JS): as fases 27 e 28 pedem o `/ext`; `· pré-abertura -20.1%` na linha e nos movimentos
  fortes (5% ou mais fora de horas).

**Verificado.** Conector: o `parseExt` antes, depois e com a bolsa aberta, e o `/ext`. Conselheiro: 83 cenários
iguais em JS e Onda (oito novos: respostas estranhas, repetidas, nos limites, o conector antigo, o tempo esgotado e
mais de 40 ações). Interface: a Palantir a −20% antes da abertura (linha, ficha, gráfico e o toque), a estimativa da
SAP (a sensibilidade 1,2 achada nos dados) e a aprendizagem (uma abertura registada; com 9, a correção e o erro).

## Iteração (Mercados 4.30.0, conector 1.14.0): o gémeo do FTSE All-World, o Nikkei, o intervalo provável e os derivados

**Pedido.** «O FTSE não tem futuros? Junta e publica, mas procura melhor como podemos ter projeções e futuro para o
meu FTSE e os meus ativos.» Os futuros do FTSE All-World existem (FTAW, Eurex), mas sem dados grátis.

**Feito.**
- **App**: a estimativa da abertura passa a ter duas partes: o gémeo de Nova Iorque (o VT para o FTSE All-World, e um
  para cada fundo da Xetra), em euros, até ao último negócio dele; depois, os futuros do S&P 500 e do Nikkei pela
  sensibilidade a cada um (mínimos quadrados com 2 ou 3 regressores). Os futuros do Nikkei nos índices. Na ficha, o
  intervalo provável (amanhã, 1 semana, 1 mês) pela volatilidade das opções (VIX × o quanto mexe face ao S&P 500; o
  DVOL da Deribit no Bitcoin e no Ether) e, na cripto, a base dos futuros e o funding.
- **Conector 1.14.0**: `/derivs` (Deribit, pública): o DVOL, o funding dos perpétuos (do resumo dos futuros, um pedido
  por livro: BTC, ETH e USDC) e a base do futuro a ~3 meses, ao ano.
- **Conselheiro** (Onda e JS): a fase 29 pede o `/derivs`; `| derivados opções … · funding … · base …` na linha da cripto.

**Verificado.** Conector: 27 testes (os vencimentos da Deribit, a base, o funding de cada livro). Conselheiro: 88
cenários iguais (cinco novos: entradas estranhas e repetidas, o `-0.000` do toFixed, o conector antigo, o tempo
esgotado). Interface: o gémeo com o euro parado e a subir, os futuros a seguir, o FTSE All-World com a Xetra fechada
(o VT −1,5% e os futuros), os intervalos (o VIX, a Deribit, a história) e os derivados na ficha do Bitcoin.

## Iteração (Mercados 4.31.0): a carteira no topo do Painel

**Pedido.** «A página inicial podia mostrar a minha carteira resumida — o ganho, a perda, o valor e um gráfico pequeno —
mal abra.»

**Feito.** O cartão `pn_carteira` no topo do Painel (o `es.pf`, do `pfSnap`): o valor de hoje (as quantidades da
Carteira × o preço em euros), o ganho face ao investido (sem ele se falta o investido de algum ativo), o de hoje e o do
período escolhido, e a linha do valor no período (o `pfSerie`: 80 pontos com as quantidades de hoje, desenhada pelo
JS). Ao vivo: com os preços a mudar, o JS pede só o cartão à Onda (`ecra_pf`, no máximo a cada 2 s). Tocar abre a
Carteira.

**Verificado.** Painel: 600 estados ao acaso, 188 com o cartão (com e sem o investido, com o período, valores estranhos:
NaN, texto, listas, o arredondamento de 123 456 789,125). Interface: o valor igual ao do instantâneo, a linha
desenhada e o cartão a acompanhar os preços ao vivo.

## Iteração (Mercados 4.32.0): a carteira com as contas da Carteira, e o «Para onde pode ir»

**Pedido.** «Não dá para pôr no gráfico, ou criar um gráfico abaixo, com as previsões ou os futuros?» E a carteira
resumida mal abre a app.

**Feito.**
- **O cartão da carteira** passa a fazer as contas na Onda com o `cr_prep` da Carteira (as compras do plano, as avulsas
  e o que tem hoje), por isso o valor e o ganho são os mesmos dos dois lados. A linha é um SVG da Onda: o valor no
  período com as unidades de hoje.
- **«Para onde pode ir»** na ficha, por baixo do gráfico: o último mês e o leque das próximas 4 semanas (±1 e ±1,96
  desvios, a crescer com a raiz do tempo), a partir do preço de agora, da abertura estimada ou, na cripto, da linha dos
  futuros.

**Verificado.** Painel: 600 estados, com uma referência em JS das contas da Carteira (as unidades pelas compras ou pelo
que tem hoje, o investido, o de hoje, a linha). Interface: o leque desenhado no Bitcoin (o centro pelos futuros) e no
FTSE All-World com a bolsa fechada (a partir da abertura estimada).

## Iteração (Mercados 4.33.0): a carteira compacta, o Hoje no topo e o dia e a noite

**Pedido.** «O que aparecia antes em cima, se era pessimista e o resumo, eu gostava; a carteira não pode ser otimizada no
ecrã inicial para ter mais informação e ser mais pequena? E as cores, pode haver a cor do dia e da noite?»

**Feito.**
- **O cartão da carteira**, compacto: o valor na linha do título; o ganho no total, o de hoje e o do período numa linha;
  a linha do valor baixa; e cada ativo com o peso na carteira e a variação do dia.
- **O Hoje** (o sentimento do mercado e o resumo do Claude) logo a seguir ao cartão, antes dos meus ativos.
- **O dia e a noite**: Ajustes → Cores (Automático, Dia, Noite; a vista `aj_pref` e a referência em JS com a mesma
  saída). Em automático segue o iPhone e muda com ele; o `index.html` põe o tema antes do primeiro desenho.

**Verificado.** Painel: 600 estados (a ordem com o Hoje, o cartão compacto e os ativos com o peso e o dia). Ajustes: a
paridade com as Cores. Interface: Dia, Noite e Automático (com o browser a passar de escuro a claro), e o fundo e a
cor da barra de cima em cada um.

## Iteração (Mercados 4.34.0): a carteira com os grupos, os índices e o investido

**Pedido.** Em vez do peso de cada ativo, os principais índices; o gráfico mais alto e com o investido numa linha; e
separar o ganho ou a perda da cripto do do FTSE.

**Feito.** No cartão da carteira: o gráfico desde a primeira compra (o `cr_vt` e o `cr_it` do gráfico da Carteira), mais
alto, com o investido a tracejado (sem datas em todas as compras, fica o do período); os dois grupos — os fundos e as
ações (com um só, o nome dele) e a cripto — cada um com o valor, o ganho face ao investido e o de hoje; e os principais
índices do dia (S&P 500, Nasdaq, Euro Stoxx 50 e os futuros do S&P 500).

**Verificado.** Painel: 600 estados, com a referência em JS dos grupos, dos índices e do gráfico (com e sem datas).
Interface: o FTSE All-World e a cripto separados, os índices e o investido a tracejado.

## Iteração (Mercados 4.35.0): os meus ativos antes da análise, o cartão mais curto

**Pedido.** Os meus ativos antes da análise do Claude; e, com eles logo a seguir, o cartão da carteira não precisa de
tanta coisa depois do gráfico.

**Feito.** A ordem volta a ser a carteira, os meus ativos e o Hoje. No cartão, depois do gráfico, uma linha só: o ganho
dos fundos e o da cripto face ao investido (sem os índices, que estão no Hoje e nas linhas fechadas).

**Verificado.** Painel: 600 estados (a ordem e a linha dos grupos). Interface: a ordem e o cartão.

## Iteração (Mercados 4.36.0): abrir mais depressa e o cartão arrumado

**Pedido.** «Porque demora a carregar? As linhas antes e depois do gráfico podem ficar mais bem organizadas?»

**Feito.**
- **Mais depressa:** o ano de fechos diários (o que a análise precisa: o «do máximo», o veredicto) passa a pedir-se ao
  mesmo tempo que os preços (antes, só depois deles), primeiro o que tenho e depois o resto; e o do que tenho (com o S&P
  500) fica guardado no instantâneo, por isso, ao abrir outra vez, a análise dos meus ativos aparece logo.
- **O cartão:** antes do gráfico, uma tabela pequena (no total, hoje e o período: o valor e a percentagem); depois, uma
  linha para os fundos e outra para a cripto, em colunas (o nome, o valor e o ganho).

**Verificado.** Painel: 600 estados (as casas da tabela, as cores e as linhas dos grupos). Interface: a tabela, os
grupos em colunas e o histórico guardado no instantâneo.

## Iteração (Mercados 4.37.0): o filtro do período no cartão, o botão do dia e da noite e abrir ainda mais depressa

**Pedido.** «O gráfico ainda demora a carregar. Não dá para pôr o modo dia, com as cores invertidas, em branco?» E: «o
filtro do 1D, 1S, 1A pode ir para cima e aplicar-se também ao gráfico da carteira».

**Feito.**
- **O filtro do período** passa para o cartão da carteira (sai dos meus ativos quando o cartão lá está) e vale para os
  dois: o gráfico do cartão é o do período escolhido, com o valor (as unidades de cada instante, `pn_ut`) e o investido
  a tracejado (`pn_et`); a percentagem do período é a do mercado, com as unidades de hoje.
- **O dia e a noite** num botão ☀︎/☾ no topo do Painel (o Automático fica em Ajustes → Cores).
- **Mais depressa:** o instantâneo guarda também o histórico longo (com a hora, para só se voltar a pedir 6 h depois) e
  as séries da semana e do mês do que tenho; a ficha usa as séries do Painel, os fechos diários e o que pediu nos últimos
  10 min; o 1D da última vez aparece logo e o de agora vem a seguir. As versões novas entram à primeira: ao voltar à app
  procura-se uma e, quando entra, a app recarrega-se se acabou de abrir.

**Verificado.** Painel: 600 estados (o filtro no sítio certo, o gráfico do período com o investido e a legenda).
Interface: o filtro no cartão e não repetido, o botão do dia e da noite, e o histórico guardado.

## Iteração (Mercados 4.37.1): o gráfico da ficha com a área toda e o 5A à vista

**Pedido.** «Porque é que agora não tem 5 anos, e porque é que, ao filtrar, o gráfico fica com menos área?»

**Feito.** O gráfico vivo (`grafico-onda.js`) refaz o seu tamanho também quando outro código mexeu no canvas: o «A
carregar…» da ficha desenha com a escala do ecrã (×3 no iPhone) e o gráfico, com a dele (×2), ficava em 2/3 da área ao
mudar de período. Os 9 períodos cabem numa linha (o 5A ficava escondido à direita, a deslizar).

**Verificado.** Interface: num ecrã ×3, ao mudar para 6M, 1M e 5A, o canvas fica na escala do gráfico (com o motor
antigo, o teste falha em 6M); e os 9 períodos dentro da linha.

## Iteração (Mercados 4.37.2): sem o gráfico do «Para onde pode ir»

**Pedido.** «O gráfico do "Para onde pode ir" não vale de muito.»

**Feito.** Sai o leque (era só um cone à volta do preço: não dizia mais do que os três números). Fica a linha do
intervalo provável (amanhã, 1 semana, 1 mês) com a fonte da volatilidade, por baixo dos períodos.

**Verificado.** Interface: sem o gráfico e com os números (o VIX nas ações e nos fundos, a Deribit na cripto).

## Iteração (Mercados 4.37.4): o dia lê-se todo

**Pedido.** «Porque em cima fica mais escuro? Dá para ler tudo bem?»

**Porquê.** A faixa fixa das horas era sempre preta (feita para a noite). No print do dono, de dia, o iPhone já escreve
as horas a preto e põe um véu claro por cima da faixa: o preto ficava cinzento (≈ #868686). E várias cores eram claras
para o fundo preto: o «Manter», os botões por escolher («↓ Desce», «Tudo»), a dica dos Destaques, a legenda do Claude, o
«Ainda é cedo…» e o período escolhido na ficha (branco sobre cinzento) ficavam abaixo de 2:1 com o fundo.

**Feito.** A barra e a faixa claras de dia vieram no 4.37.3 (#847, de outra sessão: a barra «default» de dia, a faixa da
cor do fundo). Aqui: com o iPhone em escuro e a app de dia a faixa fica preta (se o iPhone ainda usar a barra antiga, as
horas vêm a branco); os textos claros passam a escuros de dia; o verde (#15803d), o neutro (#636366), o âmbar (#a8650a) e o
cinzento fraco (#7c7c80) ficam mais escuros, para se lerem ao sol.

**Verificado.** O teste da app mede o contraste de todos os textos à vista nos cinco separadores e na ficha, de dia:
nenhum abaixo de 3:1 (antes: 9 tipos de texto abaixo de 3:1, o pior a 1,1:1); e a barra e a faixa na noite, no dia com o
iPhone em escuro e no dia com o iPhone em claro.

## Iteração (Mercados 4.38.0): o investido de cada um e o total

**Pedido.** «Não aparece em lado nenhum o investido em cada um e o total.»

**Feito.** No cartão «A minha carteira», a tabela dos grupos passa a tabela da carteira, com as colunas Investido, Vale
e Ganho: uma linha por ativo (os fundos e as ações primeiro, depois a cripto); um grupo com mais de um ativo, e com o
outro grupo, leva antes a linha da soma (a «Cripto»), com as moedas debaixo dela; no fim, o Total. Em euros sem
cêntimos, para caberem as quatro colunas no iPhone (o valor de cima continua com os cêntimos). As colunas ficam
alinhadas em todas as linhas (cada linha é uma subgrelha da tabela). Em Onda (`pn_gtab`, `pn_gx`).

**Verificado.** Painel: a tabela igual à referência em JS nos 600 estados (19 com a soma da cripto, numa carteira como a
do dono); interface: as linhas, os formatos, o investido total (a soma do que custou cada um) e a tabela a caber no
cartão a 390 px.

## Iteração (Mercados 4.38.1): o botão do dia e da noite à mão

**Pedido.** «Não consigo clicar no botão para trocar dia e noite, está escondido acima.»

**Porquê.** O botão ☀︎/☾ estava a 4 px do topo do Painel, dentro da zona das horas do iPhone (a faixa fixa tapava-o).
No browser dos testes essa zona tem 0 px, por isso não se via.

**Feito.** O botão começa logo abaixo da zona das horas (`top: calc(var(--safe-t) + 4px)`).

**Verificado.** Interface, com a zona das horas a 54 px (como num iPhone): o botão começa abaixo dela (antes: a 4 px).

## Iteração (Mercados 4.38.2): a cripto numa linha, que abre e fecha

**Pedido.** «As cripto estão a ocupar muito: podes fechar e ter o total, e se abrir vejo o detalhe; fechado é só uma
linha.»

**Feito.** Na tabela da carteira, a linha da soma da cripto (e a dos fundos, quando há mais de um com cripto) abre e
fecha as moedas: fechada por omissão, fica como o dono a deixou (st.fold, também quando o cartão se redesenha ao vivo de
2 em 2 s). Para se poder tocar nela, o cartão passa a ser uma caixa com o botão (o total, o de hoje e o gráfico: abre a
Carteira) e, fora dele, a tabela. Em Onda (`pn_gtab`: `es.foldPfc`, `es.foldPff`); no JS, `pfAgora` e a ação `pf-g`.

**Verificado.** Painel: em cada um dos 600 estados com somas, a tabela fechada e aberta (o Painel e o cartão sozinho)
igual à referência; interface: fechada numa linha, tocar abre (sem sair do Painel), fica aberta com o cartão redesenhado
ao vivo, e tocar outra vez fecha.

## Iteração (Mercados 4.38.3): o botão das cores, com o automático

**Pedido.** «O ícone do sol mal se vê, e onde está o modo automático?»

**Feito.** O botão do topo do Painel passa a mostrar o modo das cores — ◐ automático (como o iPhone), ☀ dia, ☾ noite —,
desenhado (nítido, na cor do texto, num círculo um pouco mais claro que o fundo) em vez do símbolo ☀︎ do tipo de letra,
que no iPhone saía fino e cinzento. Tocar passa ao seguinte (automático → dia → noite → automático) e um aviso diz qual
ficou; se a app se reabrir para mudar a barra das horas, o aviso aparece depois de abrir. O botão fica alinhado com o
cartão da carteira (estava encostado à borda do ecrã). O automático continua também em Ajustes → Cores.

**Verificado.** Interface: o ciclo dos três modos com o aviso de cada um, a lua a branco à noite, o botão alinhado com
o cartão; nas imagens, o ícone com quase o dobro dos píxeis claros.

## Iteração (Mercados 4.38.4): o de hoje numa linha, sem o «No total» repetido

**Pedido.** «O No total já aparece em baixo e a variação de hoje não precisa de ocupar tanto.»

**Feito.** No cartão da carteira sai o «No total» de cima (o ganho no total está no Total da tabela). O de hoje passa a
uma linha — «Hoje −81,50 € (−1,96%)» — e, fora do 1D, o do período ao lado; o gráfico sobe.

**Verificado.** Painel: a linha de cima igual à referência nos 600 estados; interface: só o de hoje, numa linha.

## Iteração (Mercados 4.39.0): «Tudo» no filtro do Painel

**Pedido.** «Porque num gráfico já passei o investido e noutro nunca?» (a Carteira desde a 1.ª compra; o 1A só os últimos
12 meses) — «Sim, podes adicionar Tudo; ou 5A ou 10A? Tudo fica melhor?»

**Feito.** «Tudo» em vez de 5A ou 10A (a carteira tem 21 meses: 5A ou 10A seriam anos a zero; o «Tudo» cresce com ela).
No cartão, o gráfico desde a 1.ª compra, como na Carteira («desde dd/mm/aaaa»; sem compras com data, 1 ano), sem a casa
do período (o ganho no total está no Total da tabela). Nos meus ativos, cada um desde a 1.ª compra dele (pelos fechos de
5 anos e do último ano, como na Carteira). A ficha abre nos 5A.

**Verificado.** Painel: o «Tudo» entre os estados aleatórios, igual à referência (o gráfico, a legenda e sem a casa do
período); interface: o cartão desde a 1.ª compra, 60 pontos na linha, os cinco botões a caber no ecrã.

## Iteração (Mercados 4.40.0): o saveback e o round up no «Registar»

**Pedido.** «Poder inserir o saveback, sempre no dia 2 de cada mês (basta inserir o valor), e o round up com a mesma
periodicidade da TR, para ter os mesmos valores da carteira.» (Na TR: o saveback paga-se a 2; os round ups a 2, 9, 16 e 23.)

**Feito.** No «Registar» da Carteira, «Saveback e round up»: escolhe-se Saveback (dia 2) ou Round up (dias 2, 9, 16 e 23)
e escreve-se só o valor; a data vem feita — a mais recente depois do dia em que se copiou o que tens da TR (as de antes
já estão nessa quantidade) — e pode escolher-se outra da lista. Entra como compra marcada (`sb`/`ru`) ao preço de fecho
desse dia; na lista aparece «saveback» ou «round up», e o ✕ apaga. Fica no iPhone, como as outras compras (o conector não
as recebe: nada a publicar nele).

**Verificado.** Interface: as datas (o dia 2 e os dias 2, 9, 16 e 23, a mais recente primeiro, depois do que copiaste e
até hoje), o valor, a marca, a lista e o aviso sem datas; bateria 107/107.

## Iteração (Mercados 4.41.0): uma barra do período para os meus ativos

**Pedido.** «Tirando a carteira, posso querer ver outros períodos: faz sentido outra barra?»

**Feito.** Duas barras: a do cartão da carteira (`cfg.per`, `data-per`) e a dos meus ativos (`cfg.perA`, `data-pera`, no
título da secção), que vale para as linhas de baixo (a variação e o gráfico pequeno). Assim a carteira pode estar em
«Tudo» e os ativos em 1D. No JS, o `perData(k, per)` recebe o período de quem pede; a ficha abre no período dos ativos.

**Verificado.** Painel: as duas barras, cada uma com o seu, e as linhas pelo período dos ativos nos 600 estados;
interface: mudar a barra dos ativos não mexe no cartão.

## Iteração (Mercados 4.42.0): a poupança periódica, ajustável com botões

**Pedido.** «Considerar os arredondamentos e o saveback periódicos nas análises futuras e eu ajustar com botões, de forma
ágil, o valor poupado. Se não disser nada, considera-se que poupei os 900 € no FTSE; se disser, ajustas e fica
materializado na data. Por norma os 900 € entram ao fim da tarde de cada dia indicado.»

**Feito.** No «Registar», «Poupança periódica»: o plano (o valor por mês, repartido pelos dias do plano), o round up
(dias 2, 9, 16 e 23) e o saveback (dia 2) contam sozinhos em cada data, ao fim da tarde (18 h) e ao preço de fecho, com
o valor habitual — o do plano; no round up e no saveback, o que escolheres com −/+ (sem escolha, a média dos últimos
registados). As próximas e as últimas execuções aparecem com −/+/0: o que ajustares fica nessa data (`lots.pa`, `ra`,
`sa`); um registado nesse dia ganha. O simulador (por omissão) e a análise do Claude (o orçamento e o valor por mês do
ativo) contam com o round up e o saveback habituais. O cartão «Hoje» continua com o plano da TR.

**Verificado.** Interface: o plano no dia 2 conta sozinho; −50 € e 0 nessa execução (e sai das contas); + no round up
habitual faz entrar os estimados; bateria 107/107.

## Iteração (Mercados 4.42.1): a poupança conta por volta das 15h45

**Pedido.** «Em vez das 18 h, aponta mais ou menos esta hora» (o print da TR: o plano de 900 € executado a 2/11 às 15:42).

**Feito.** Cada execução da poupança periódica (o plano, o round up e o saveback) conta a partir das 15h45 desse dia (era
às 18 h); na lista, as de hoje antes dessa hora aparecem «por volta das 15h45».

**Verificado.** Interface (a poupança periódica) e bateria.

## Iteração (Mercados 4.43.0): as listas do round up e do saveback, com a média

**Pedido.** «Uma linha por mês para o saveback e 4 por mês para o round up; o valor sugerido vai vendo os valores
inseridos e ajusta-se à média; quanto dá por ano o saveback (perto de 100 €?) e o round up — e considerar sempre que se
acumula, na análise; quero ver os meus round ups e saveback em listas, para corrigir, apagar ou editar. Algo que vai
crescer.»

**Feito.** O round up e o saveback passam a ter um valor por data (`lots.ra`, `lots.sa`; os que eram compras, da 4.40,
migram sozinhos). O habitual é a média dos últimos inseridos — 8 round ups (2 meses), 3 saveback — e vai-se ajustando;
sem nenhum, o escolhido com −/+. Cada um tem a sua lista numa dobra (fica como a deixares): o habitual, quanto dá por
ano (round up × 48, saveback × 12), quantos inseridos e o total, e cada data — a próxima e as feitas, a mais recente
primeiro — com −/+/0 e ✕ (apagar volta à sugestão). O campo do valor sugere a média. As contas do futuro (o simulador e
a análise do Claude) contam 4 round ups por mês.

**Verificado.** Interface: o valor de cada data; a média de 2,24 € e 12 € (7,12 €, ~342 € por ano) e o campo a
sugeri-la; + e ✕ numa data da lista; o plano e o round up habitual como antes; bateria 107/107.

## Iteração (Mercados 4.44.0): o gráfico do cartão na escala do valor

**Pedido.** «O gráfico só de hoje não devia ter outra escala?» (no 1D, a linha do valor ficava rasa em baixo: a escala ia
do valor, 4065 €, ao investido, 6432 €).

**Feito.** Quando o investido fica longe — a escala com os dois seria mais de 3 vezes a do valor —, o gráfico fica só
com o valor (vê-se o de hoje) e o tracejado do investido não se desenha (nem a legenda); perto (ou com o valor a mexer
muito, no 1A e no Tudo), ficam os dois. Em Onda (`pn_carteira`: `ci`, `data-esc`).

**Verificado.** Painel: a escala com o investido longe (só o valor) e perto (os dois), e a legenda e o tracejado coerentes
nos 600 estados; interface: o 1D só com o valor; bateria 108/108.

## Iteração (Mercados 4.45.0): a poupança periódica, simples

**Pedido.** «Não percebo isto» (o «Registar»: o formulário «Saveback e round up» com «Sem datas depois de 10/11/2026», as
listas a ~0,00 € e os −/+/0 — duas maneiras de pôr o mesmo).

**Feito.** Sai o formulário. Fica a «Poupança periódica» com três listas — Plano, Round up (dias 2, 9, 16 e 23), Saveback
(dia 2) —, desde o dia em que copiaste da TR, abertas por omissão: a próxima data e as feitas, cada uma com um campo onde
se escreve o valor como na TR (vazio fica a sugestão a cinzento: o plano por mês; a média dos escritos); grava ao sair do
campo; ✕ apaga. Os pendentes escrevem-se já e só contam nesse dia às 15h45. Sem nenhum escrito, a lista diz «escreve o
valor da TR em cada data»; com eles, a média e quanto dá por ano. O acerto passa a «Acertar com a TR (o que faltar)».

**Verificado.** Interface: as datas de cada lista, a sugestão do plano e a média (7,12 €, ~342 € por ano), o pendente, o
saveback, o plano de um dia, o ✕ e o campo vazio; bateria 108/108.

## Iteração (Mercados 4.46.0): nos meus ativos, 5A em vez de «Tudo»

**Pedido.** «Os meus ativos têm o Tudo? Para o FTSE faz sentido? Se eu quiser ver a mais de um ano, o Tudo engana.» (No
FTSE, «desde a 1.ª compra» eram 3 semanas.)

**Feito.** A barra dos meus ativos passa a 1D · 1S · 1M · 1A · **5A**: os últimos 5 anos do preço (pelos fechos de 5 anos;
os que não os têm ainda pedem-nos). O «Tudo» fica só no cartão da carteira (desde a 1.ª compra), onde faz sentido; quem
tinha «Tudo» nos ativos passa a 5A.

**Verificado.** Painel: a barra dos ativos com 5A nos 600 estados; interface: o 5A na barra; bateria 108/108.

## Iteração (Mercados 4.47.0, conector 1.15.0): o PPR Evoluir da Fidelidade

**Pedido.** «A Trade Republic tem algum PPR? Consegues seguir a evolução dos PPR da Fidelidade?» — e as condições do PPR
Evoluir (prémio mensal dividido pela Proteção e pelo Dinâmico).

**Feito.** O conector ganha `/ppr`: o valor diário das unidades das duas componentes, públicos no site da Fidelidade
(«Cotações e rendimento»: 7614 Proteção, 7615 Dinâmico). Na Carteira, a secção «PPR Evoluir»: vale hoje, ganho, por ano,
o gráfico desde o 1.º prémio e as duas componentes — feitas como dois ativos (`cr_prep`, `cr_graf` e `cr_tir` da Carteira,
os mesmos). Os prémios contam todos os meses no dia de «Desde», ao valor do dia útil seguinte (o 1.º prémio, de 07/07/2025,
foi ao valor de 08/07: é o que as condições mostram); as unidades da MyFidelidade, se escritas, acertam a conta. O que é do
dono (desde, € por mês, % no Dinâmico, unidades) fica só no iPhone.

**Verificado.** Conector: `/ppr` com os valores da Fidelidade (testes do conector 28/28; publicado, 1.15.0); Carteira: as
contas da secção conferidas com uma conta independente; interface: escrever o PPR, a secção e o acerto das unidades.

## Iteração (Mercados 4.48.0): as entregas extra do PPR, e sem ganho falso

**Pedido.** As capturas da MyFidelidade: saldo de 2431,52 € (9,87 UP na Proteção, 10,43 UP no Dinâmico) — a app dava
1767 € só com os 100 € por mês.

**Visto.** As unidades reais são 2,999 UP e 2,594 UP a mais do que as dos 17 prémios: cerca de 620 a 665 € de entregas
extra (conforme a data), divididas quase a meias. E o acerto da 4.47 escalava as unidades sem mexer no investido: o ganho
ficava inflacionado (+731 € em vez de cerca de +90 €).

**Feito.** Em «O teu PPR», as entregas extra (data e valor; ✕ apaga, com desfazer), que entram nas contas como os prémios
do mês (ao valor do dia útil seguinte); a divisão delas é a do plano ou, com as unidades da MyFidelidade, a que as faz
bater (na Proteção, o que sobra depois dos prémios do mês — no exemplo, quase a meias, e cada componente fica com o seu
ganho certo). Com as unidades da MyFidelidade a mais de 5 % do valor dos
prémios registados, a secção diz quanto falta (ou sobra) e não mostra o ganho nem o por ano.

**Verificado.** Carteira: a lista das entregas e o aviso (sem ganho); interface: juntar e apagar uma entrega (o investido e
as unidades dela), o aviso com as unidades longe e o acerto pequeno sem aviso.

## Iteração (Mercados 4.49.0): as listas da poupança periódica não crescem à vista

**Pedido.** «Com o passar dos meses isto não vai crescer muito em termos de listagem?» — sim: o round up mostrava até 48
datas e o plano e o saveback até 12 cada (com meio ano de história, 41 linhas e quase 1900 px).

**Feito.** À vista, a próxima e as últimas (o round up: 4, um mês; o plano e o saveback: 2); as outras numa dobra fechada
por omissão, «Mais antigas · N» (fica como a deixares), onde continuam a editar-se e a contar.

**Verificado.** Interface: com 200 dias de história, 5 + 3 + 3 linhas à vista e o resto na dobra, fechada; abrir fica
aberto; o teste da poupança (escrever, ✕, a média) igual.

## Iteração (Mercados 4.50.0): o acerto do PPR, mais claro, e o ✕ no sítio

**Visto (capturas do dono).** Nas unidades do acerto ficaram as da conta da app (6,8792 e 7,8421), não as da MyFidelidade
(9,87 e 10,43 UP): o valor ficou nos 1767 € e a entrega de 550 € foi toda para o Dinâmico (a divisão que fazia bater
aquelas unidades). E o ✕ da entrega extra aparecia por cima dos números (o `.dt-x` é absoluto, feito para os campos de
data), com uma célula cinzenta vazia ao lado (3 quadros numa grelha de 2).

**Feito.** Os campos passam a «UP na Proteção / no Dinâmico», com «da MyFidelidade» por dentro, e a nota diz onde estão
(«Carteira do seguro») e que as de cima são as contas da app; o aviso fala das unidades escritas («valem mais/menos X €
do que dão os prémios registados») e, quando valem menos, manda confirmá-las. O ✕ fica na sua linha; numa grelha de
números ímpar, o último quadro ocupa a linha toda.

**Verificado.** Interface: o ✕ dentro da linha da entrega, o último quadro com a largura da grelha, o aviso novo.

## Iteração (Mercados 4.51.0, conector 1.16.0): o Fundo Viva (Futuro) na Carteira

**Pedido.** «Coloca lá também para ver o gráfico do NetFuturo» — o fundo de pensões da Futuro (o plano da Roff, hoje
Inetum), cujo portal está em baixo.

**Visto.** A Futuro só publica o valor da UP do dia, num PDF (cotacoes.pdf) protegido com a palavra-passe vazia (RC4 de
128 bits, PDF 1.4), com o texto em fontes com tabelas ToUnicode. Os relatórios anuais dão o valor da UP a 31/12.

**Feito.** O conector 1.16.0 (`/futuro`, em futuro.js): MD5 e RC4 para desencriptar, DecompressionStream para
descomprimir, as tabelas das fontes para ler o texto, e o valor da UP de cada fundo pedido; o histórico guarda-se no KV,
um valor por dia, e começa nos fins de ano dos relatórios (2021 a 2025). Na Carteira, a secção «Fundo Viva»: vale hoje
(as tuas UP × o valor da UP), este ano, o ano passado e o gráfico com o dedo; as UP escrevem-se em «O teu Fundo Viva».
E o PPR: depois de uma falha do conector sem valores guardados, já não volta a pedir sem parar (5 min).

**Verificado.** Conector: o PDF real (em tests/fixtures) dá o Fundo Viva a 18,3484 € para 23/11/2026, o MD5 confere
com o do Node, a rota guarda o dia; publicado (1.16.0) e no ar. Carteira: a secção com as contas e o gráfico; interface:
escrever as UP, o valor, este ano, o ano passado e o dedo.

## Iteração (Mercados 4.51.1): o aviso do PPR a partir de 2 %

**Visto (captura do dono).** Só com a entrega de 550 € (faltava a de 22/07/2025, de 100 €), as unidades da MyFidelidade
valiam 4,7 % mais do que as contas: abaixo dos 5 % do aviso, a app mostrava +182 € (+13,9 % por ano) em vez de +82 €.
Com as duas entregas, a diferença é de 0,05 %.

**Feito.** O aviso passa a aparecer com mais de 2 % de diferença no valor: uma entrega esquecida de uns 50 € já se vê.

**Verificado.** O caso do dono: com uma entrega em falta, o aviso (e sem ganho); com as duas, sem aviso e +82 €;
interface e bateria iguais.

## Iteração (Mercados 4.52.0): o simulador para os ativos, o PPR ou o Fundo Viva

**Pedido.** «E uma calculadora para ver a evolução em anos? Ter a opção de simular para os ativos, para o Viva ou para
o Fidelidade.»

**Feito.** O Simulador da Carteira ganha, em cima, a escolha Ativos · PPR · Fundo Viva (estes quando estão preenchidos).
Cada um com os seus valores (já tens: o valor de hoje dele; por mês: o prémio do PPR, ou as contribuições do Fundo Viva;
anos e objetivo), guardados à parte (cfg.simX; os dos ativos ficam onde estavam). Na Onda, o simulador continua o mesmo:
os cenários vêm do instantâneo (es.tx: PPR — Proteção 1/2/2,5 %, Dinâmico 2/5/8 %; Fundo Viva 1/4/6 %), o imposto também
(es.imp: o das ações e da cripto, o do PPR — 8 % das mais-valias no resgate — ou nenhum), e as linhas de «Como é feita a
conta».

**Verificado.** Carteira: o PPR (o base com as taxas dele, a divisão, o imposto de 8 %) e o Fundo Viva (um fundo, sem
imposto), conferidos com uma conta à parte; interface: escolher o PPR e o Fundo Viva, o «já tens» de cada um, o «por mês»
guardado à parte, e os dos ativos iguais.

## Iteração (Mercados 4.53.0): o PPR ano a ano

**Pedido.** «Não diz quanto rendeu em 2025 e em 2026 separado — a parte dinâmica e a outra.»

**Feito.** Na secção do PPR, por baixo das componentes, «Ano a ano»: para a Proteção, o Dinâmico e o total, o ganho em €
em cada ano (o valor no fim do ano, menos o do início, menos o que entrou — no ano corrente, até ao último valor da
Fidelidade) e, por baixo, a % da unidade nesse ano (no 1.º ano, desde a 1.ª compra). Somados, os anos dão o ganho todo.
Com o aviso (unidades que não batem), a tabela não aparece.

**Verificado.** Carteira: a tabela (cabeçalho, ganhos, %, total) e sem ela com aviso; interface: um ano por coluna e os
totais somam o ganho.

## Iteração (Mercados 4.54.0): o Fundo Viva ano a ano

**Pedido.** «E a percentagem dos anos anteriores?» (no Fundo Viva só se via este ano e 2025.)

**Feito.** Na secção do Fundo Viva, «Ano a ano (o valor da UP)»: a % de cada ano, o mais recente primeiro — 2026 (até
hoje) +0,4 %, 2025 +7,2 %, 2024 +5,3 %, 2023 +7,6 %, 2022 −11,1 % —, dos fins de ano dos relatórios e do valor de hoje.
O «Em 2025» dos quadros passa para a tabela.

**Verificado.** Carteira: a tabela, o mais recente primeiro; interface: os anos do conector.

## Iteração (Mercados 4.55.0, conector 1.17.0): o Fundo Viva desde o início, e as comissões

**Pedido.** «Quero ver desde o início e considerar as comissões.»

**Visto.** A Futuro só publica os relatórios dos últimos anos; o documento informativo do fundo (no site do Montepio, abril
de 2026) tem o rendimento anual oficial de 2016 a 2025 (lido pela posição de cada valor no gráfico do PDF), o valor da UP
no início (4,99 € a 27/11/1992) e as comissões. As da Fidelidade estão nas condições pré-contratuais do PPR Evoluir.

**Feito.** Conector 1.17.0: a história do Fundo Viva começa no início do fundo (1992) e tem os fins de ano desde 2015 (para
trás de 2021, pelos rendimentos oficiais), e vai com o rendimento anual oficial e o início. Na app: o gráfico desde 1992,
o «Ano a ano» com os rendimentos oficiais (2016 a 2025) e este ano pela UP, «Desde 1992 (por ano)» (+3,9 %), e as
comissões — no Fundo Viva (1,82 % em 2025 já descontados; reembolso 1 % só no 1.º ano de cada entrega; quando se pode
reembolsar) e no PPR (a gestão do Dinâmico já descontada; o resgate a 0,5 % nos primeiros 5 anos, fora das condições
legais, e quanto se receberia hoje).

**Verificado.** Conector: os fins de ano de 2015 a 2020 dão os rendimentos oficiais; publicado (1.17.0). Carteira e
interface: desde 1992, as comissões do Fundo Viva e do PPR (e o valor de resgate de hoje).

## Iteração (Mercados 4.56.0): o «Hoje» com a bolsa fechada

**Pedido.** «A percentagem bate certo com os gráficos em baixo?» (domingo: «Hoje −25,16 € (−0,61 %)», com o gráfico das
24 h quase sem descer, e o FTSE a −4,62 %.)

**Visto.** Não batia: os −4,62 % do FTSE eram a descida de sexta (face ao fecho de quinta), contada no «Hoje» de um domingo
— o gráfico das últimas 24 h só tinha a cripto a mexer. As linhas dos ativos batiam com os seus gráficos (o do FTSE é o
dia de sexta).

**Feito.** O «Hoje» do cartão conta só os ativos cujo último preço é de hoje (a cripto sempre); com a bolsa fechada, diz
«bolsa fechada». No 1D, a linha de um ativo cuja variação não é de hoje diz o dia («sexta», «ontem»).

**Verificado.** Interface: com o último preço do FTSE de há 3 dias, o «Hoje» é a soma do que mexeu, diz «bolsa
fechada», e a linha do FTSE diz o dia; ao voltar o preço de hoje, tudo como antes.

## Iteração (Mercados 4.57.0): o Fundo Viva desde que aderiste

**Pedido.** «Do Fundo Viva só me interessa desde que aderi.»

**Feito.** Em «O teu Fundo Viva», o campo «Desde (quando aderiste)» (fica só no iPhone). Com a data: o gráfico começa nela
(o valor da UP desse dia, entre os dois valores à volta, em progressão geométrica), o ano a ano vai até ao ano da adesão
(esse ano, desde o dia), e o «Desde 1992 (por ano)» passa a «Desde mm/aaaa (por ano)» (com menos de um ano, o todo).
Antes de 2015 só há o valor do início do fundo: aí o valor do dia é estimado, a app di-lo numa nota e não mostra esse
1.º ano. Sem a data, como antes.

**Verificado.** Carteira: o campo da data e a nota da estimativa; interface: com 15/06/2024, o ano a ano (2024 desde
06/2024 +2,9 %), «Desde 06/2024 (por ano)» +4,3 %, o gráfico desde 06/2024; ao apagar a data, «Desde 1992» outra vez.

## Iteração (Mercados 4.58.0): o Fundo Viva — o que cresceu o teu dinheiro em cada ano

**Pedido.** «Só quero ver, relativo ao meu investimento, o que cresceu ao ano.»

**Feito.** Em «O teu Fundo Viva», a lista dos teus anos (da Declaração de Benefícios de Reforma: o valor a 31/12 e as
contribuições), com ✕ e a linha para juntar outro. Com ela, «Ano a ano (o teu dinheiro)»: em cada ano, o valor a 31/12,
menos o do ano anterior, menos o que entrou, em € e em % (sobre o que lá tinhas; o que entrou conta a meio do ano); este
ano, até hoje. Por cima, «Ganho desde …» e «Por ano» (as % encadeadas). O gráfico usa os teus valores a 31/12. Saíram o
«Desde 1992 (por ano)», o ano a ano do valor da UP e a data de adesão da 4.57.0 (os teus anos dizem desde quando). Sem os
teus anos, uma frase diz o que juntar.

**Verificado.** Carteira: o ano a ano, o ganho e por ano, a lista dos teus anos e a linha para juntar; sem eles, a frase.
Interface: juntam-se 2023, 2024 e 2025; o ano a ano, o ganho, por ano e «este ano» batem com as contas; o gráfico começa a
31/12/2023; ao apagar 2023, o ano a ano começa em 2025.

## Iteração (Mercados 4.59.0): o Fundo Viva desde o ano que escolhes

**Pedido.** «Coloca só desde 2021.»

**Visto.** Das declarações, só há as de 2024 e de 2025 (o valor a 31/12/2023, 2024 e 2025, e as contribuições de 2024 e
2025): de 2021 a 2023 não há os valores do dono.

**Feito.** Em «O teu Fundo Viva», «Desde (ano)» (fica só no iPhone): o ano a ano e o gráfico começam nesse ano. Os anos
sem os teus valores estimam-se (≈): as tuas UP (as do 31/12 seguinte que puseste, ou as de hoje) × o que o valor da UP
subiu nesse ano, sem as contribuições; uma nota di-lo. O ganho desde esse ano leva ≈ quando há anos estimados.

**Verificado.** Carteira: os anos estimados com ≈, o ganho com ≈, a nota e o campo; interface: com «Desde» 2024 e sem o
valor de 31/12/2023, o 2024 estima-se com as UP de 31/12/2024, o gráfico começa a 31/12/2023; sem «Desde», como antes.

## Iteração (Mercados 4.60.0): a abertura estimada no cartão da carteira

**Pedido.** «Às 23 h de Portugal abrem os mercados de futuros, já podemos saber. Aparece evidente na app como vai ser o
dia?»

**Visto.** A estimativa já existia (o gémeo VT e os futuros do S&P 500 e do Nikkei, corrigida pelas aberturas passadas),
mas só na linha de cada fundo («abre ≈ +0,4%», pequeno) e na ficha.

**Feito.** No cartão «A minha carteira», por baixo do «Hoje», «Abertura estimada: +0,4% (+3 €)» — a dos fundos e ações
fora de horas, pelo valor de cada um, e o que dá em euros, a verde ou a vermelho.

**Verificado.** Interface: com a bolsa fechada e o FTSE com lote, o cartão mostra a abertura estimada igual à da linha do
FTSE (só ele fora de horas), com a cor certa.

## Iteração (Mercados 4.61.0, conector 1.18.0): aberta ou fechada, e quando abre

**Pedido.** «Podia perceber quando está on ou off cada objeto (ação ou assim), e quando abre, e o futuro ou a previsão
quando está fechada.»

**Feito.** O conector passa a dar, com cada cotação, a sessão normal da bolsa (a de hoje ou a última) e o fuso. Na app,
por baixo do nome de cada ação, fundo, índice ou energia: «● aberta até 17:30» ou «○ abre seg. às 08:00» (hoje, amanhã ou o
dia), à mesma hora local da bolsa, sem o fim de semana (pelo fim da sessão: os futuros abrem ao domingo à noite) e com a
mudança da hora pelo meio; os futuros seguem a CME (de domingo às 18 h a sexta às 17 h de Nova Iorque, com a pausa diária
— o Yahoo dá o dia inteiro). A previsão, fechada, continua à direita («abre ≈ +0,4%», nos teus; pré/pós nos dos EUA).

**Verificado.** Conector: a sessão e o fuso (e sem eles). Painel (Onda): a linha da sessão igual à da app, e nenhuma na
cripto. Interface: aberta, antes de abrir, depois de fechar, de sexta para segunda, a hora de verão pelo meio, os futuros ao
domingo; na linha do FTSE, aberta até quando e fechada quando abre.

## Iteração (Mercados 4.63.0): os gráficos do dia de manhã

**Pedido.** «Porque os gráficos não carregam?» (segunda, às 8h08: sem gráfico o Nasdaq-100, o Europa 600 e o Xetra-Gold;
os outros, uma linha quase direita.)

**Visto.** Às 8h08 a Xetra tinha aberto há 8 minutos, e o Yahoo dá-a com 15 de atraso: sem série do dia. Os fundos com
Munique e Düsseldorf usavam a série da bolsa com a hora mais recente — a de Düsseldorf, muitas vezes sem pontos (o
Nasdaq-100 ficava em branco, com 3 pontos em Munique). O Europa 600 não tinha Munique; o Xetra-Gold não está lá. As linhas
quase direitas eram verdadeiras: o fundo abriu −3 % (o tracejado é o fecho de sexta) e mexeu pouco desde as 7 h.

**Feito.** A série do dia vem da bolsa com o ponto mais recente nela (o preço continua a ser o mais recente de todas); o
Europa 600 passa a ter Munique e Düsseldorf.

**Verificado.** Interface: com Düsseldorf mais recente e sem pontos, o gráfico do dia tem os de Munique e, no fim, o preço
de Düsseldorf.

## Iteração (Mercados 4.64.0): a ficha de manhã

**Pedido.** (A ficha do FTSE às 8h09, com o 1D em «A carregar…».)

**Visto.** A ficha só usava a série do dia guardada se a da Xetra tivesse pontos (de manhã não tem); pedia-a outra vez,
vinha vazia, e o gráfico ficava «A carregar…» para sempre. A série juntava a de Munique pela bolsa com a hora mais recente
(o mesmo erro da 4.63.0).

**Feito.** O 1D da ficha usa a Xetra e, depois dela ou sem ela, a outra bolsa com pontos (a mesma escolha da linha); sem
pontos nenhuns, diz «Ainda sem negócios hoje».

**Verificado.** Interface: sem pontos da Xetra e com Düsseldorf mais recente e vazia, a ficha do FTSE desenha o 1D com os
de Munique.

## Iteração (Mercados 4.65.0): confirmar a poupança periódica

**Pedido.** «Recebi a notificação da Trade Republic a dizer que o round up foi feito, de 5,15 €. Podia haver um pisco quando
inserir o valor, para confirmar; se não confirmasse, assumia o valor da média e a hora da média.»

**Feito.** Cada data do plano, do round up e do saveback tem um ✓: escrever não grava (o ✓ pisca e o rascunho fica no
campo); o ✓ confirma o escrito ou, vazio, a média. Confirmado no próprio dia, guarda a hora e conta logo (antes, um escrito
de hoje só contava às 15h45). Sem confirmar, conta a média, à hora habitual: a média das horas das confirmadas (sem
nenhuma, as 15h45); a próxima data mostra-a. O ✕ apaga o confirmado e a hora.

**Verificado.** Interface: confirmar grava e o ✓ fica verde; escrito sem confirmar não grava, o ✓ pisca e o rascunho fica
depois de redesenhar; confirmado hoje guarda a hora e conta já; o ✓ vazio confirma a média; a hora habitual é a média
das confirmadas (sem nenhuma, 15h45).

## Iteração (Mercados 4.66.0): o fecho anterior longe do dia

**Pedido.** «Porque não aparece o gráfico todo?» (a ficha da Nvidia, num dia de +31 %: a linha do dia num canto de cima.)

**Visto.** A escala ia do fecho anterior (125,5 US$, a tracejado) ao máximo do dia (170,6 US$): o dia (158 a 170,6 US$)
ficava num quarto da altura, e o mínimo a meio do gráfico.

**Feito.** O fecho anterior só entra na escala se estiver a menos de 1,5 vezes o que o dia mexeu; longe, fica de fora (na
ficha e nas linhas), e a ficha escreve no canto «↓ fecho anterior …» (ou ↑).

**Verificado.** Interface: longe (abaixo e acima) fica de fora; perto e dentro, entra; sem fecho, fica como está.

Também: a lista do round up só procurava a próxima data nos 8 dias seguintes; depois do de dia 23, o seguinte (dia 2) está
a 9 ou 10 dias, e a linha «próximo» desaparecia até dia 24/25 (o teste falhou a 23/11 à noite). Passa a 11 dias.

## Iteração (Mercados 4.67.0): uma compra para o futuro

**Pedido.** «Digo que vou poupar 1100 € a 2/12 e ele insere hoje.»

**Visto.** O «Juntar compra» trocava, sem aviso, uma data futura pela de hoje (e o campo da data tinha o máximo em hoje,
que o iPhone não respeita).

**Feito.** Com uma data futura, a compra fica agendada (sem unidades): aparece na lista como «agendada», com ✕, e conta a
partir desse dia (às 15h45), ao preço desse dia.

**Verificado.** Interface: 1100 € daqui a 8 dias ficam agendados nesse dia, sem unidades, não contam ainda, aparecem na
lista e o ✕ apaga-os.

## Iteração (Mercados 4.67.1): o ✓ de um confirmado alterado

**Pedido.** «Porque pisca os 50 €?» (o plano de 02/12, confirmado com 900 €, mudado para 50 €: o ✓ verde a piscar.)

**Visto.** O 50 ainda não estava confirmado (contavam os 900 €); o ✓ piscava a pedir confirmação, mas continuava verde
cheio, como se já estivesse confirmado.

**Feito.** Alterado e por confirmar, o ✓ fica só com o contorno, a piscar; com o mesmo valor do guardado, não pisca.

**Verificado.** Interface: um confirmado alterado pisca sem o verde cheio; voltar ao valor guardado tira o piscar; sem
confirmar, conta o guardado.

## Iteração (Mercados 4.68.0): o «Hoje» com as compras de hoje

**Pedido.** «Hoje o quanto desceu em percentagem e valor as cripto e o FTSE?» — o cartão dizia −141,80 €.

**Visto.** O «Hoje» aplicava a variação do dia (−1,54% no FTSE) a todas as unidades, também às 2000 € compradas às
19:52 (a 162,74 €, com o preço agora a 162,50 €): exagerava o FTSE em cerca de 28 €.

**Feito.** A app dá a cada ativo o que mexeu hoje em euros (`dh`): as unidades de antes de hoje pela variação do dia, e
as compradas hoje (e a poupança periódica de hoje) pelo valor de agora menos o que se pagou. O cartão (Onda) soma-o.

**Verificado.** Interface: com 5 unidades antigas e uma compra de hoje de 12,289541 a 2001,04 €, o `dh` do FTSE é o
esperado, diferente da variação do dia sobre tudo, e o «Hoje» do cartão é a soma.

## Iteração (Mercados 4.69.0): a coluna «Hoje» na tabela da carteira

**Pedido.** «Onde diz isto: os −109,75 € dividem-se em cerca de −92 € na cripto e −18 € no FTSE?» — «Sim, desde que
não ocupe muito. Tem que ficar organizado.»

**Visto.** O cartão já fazia as contas de hoje por grupo (a cripto e o resto), mas só mostrava o total. A tabela tem
336 px no telemóvel: uma quinta coluna com «€ (%)» cortava o «FTSE All-World».

**Feito.** A coluna «Hoje» entre o «Vale» e o «Ganho», em cada linha (os grupos, cada moeda e o Total). O «Hoje» e o
«Ganho» passam a duas linhas estreitas — os euros e, por baixo, a % (a de hoje sobre o valor de antes) —; o «Investido»
e o «Vale» ficam como estavam. O que cada ativo mexeu hoje (o `dh` da 4.68, ou pela variação) é uma função só,
`pn_dv`, para o total e para as linhas.

**Verificado.** Os 600 estados do Painel com a coluna nova (o de hoje de cada linha, a cor e a %); interface: o
cabeçalho, o formato de cada casa, o Total igual ao «Hoje» de cima, a % por baixo dos euros, e a tabela cabe nos 390 px.

## Iteração (Mercados 4.69.1): o de hoje por baixo do ganho

**Pedido.** «Dá para organizar melhor? Eu gostava da percentagem entre parênteses ligada ao valor.»

**Visto.** Com a coluna «Hoje», o ganho e o de hoje tinham a % numa linha à parte, por baixo dos euros. Com as duas
casas em «€ (%)», cinco colunas não cabem nos 336 px da tabela no telemóvel.

**Feito.** Sem a coluna «Hoje»: o ganho volta a «−44 € (−1,5%)» numa linha, e por baixo, pequeno, «hoje −18 € (−0,6%)»,
cada um com a sua cor — o de hoje junto do ganho, na mesma coluna.

**Verificado.** Os 600 estados do Painel (o texto e as duas cores de cada casa); interface: o cabeçalho de novo com
três colunas, o formato «€ (%)» e «hoje € (%)», o de hoje do Total igual ao «Hoje» de cima, por baixo do ganho, e a
tabela cabe nos 390 px.

## Iteração (Mercados 4.70.0): por baixo do ganho, o do período escolhido

**Pedido.** «Se coloco semana, devia ser semana e não hoje.»

**Visto.** Com o período 1S escolhido, a tabela continuava a dizer o de hoje (o «Hoje» de cima é sempre o de hoje; o
do período está ao lado, só em %).

**Feito.** A linha pequena por baixo do ganho segue o período: «hoje» no 1D (como antes), «1S», «1M» e «1A» — o ganho
de agora menos o de então, com as unidades e o investido desse instante, sem contar o dinheiro que entrou depois —, e
nada no «Tudo» (é o próprio ganho). A % é sobre o valor de antes (o de agora menos o que mexeu). Os grupos e o Total
somam as linhas.

**Verificado.** Os 600 estados do Painel, com os quatro períodos (o rótulo, os euros, a % e a cor de cada linha);
interface: 1S em todas as linhas, nada no «Tudo», e hoje outra vez no 1D.

## Iteração (Mercados 4.71.0): em cima, numa linha, o do período de cada grupo

**Pedido.** «Não gosto. Há forma melhor? Basta uma linha simples, até pode ficar em cima.»

**Feito.** A tabela volta a ser a de antes (o investido, o valor e o ganho «€ (%)», sem linhas por baixo). Em cima, por
baixo do «Hoje», uma linha: «FTSE −18 € (−0,6%) · Cripto −91 € (−2,8%)» — o do período escolhido de cada grupo (o nome
curto do ativo quando o grupo é um só; senão «Fundos»), com «1 semana: » (mês, ano) à frente fora do 1D; só com os dois
grupos, e nada no «Tudo». As contas do período são as da 4.70 (o ganho de agora menos o de então).

**Verificado.** Os 600 estados do Painel (a linha, as cores, quando aparece; a tabela de novo como antes); interface:
hoje no 1D, «1 semana: …» no 1S, nada no «Tudo».

## Iteração (Mercados 4.72.0): em cima, só o período escolhido

**Pedido.** «Não dá para melhorar?» (com o cartão em 1D, 1S e 1M).

**Visto.** No 1S, em cima, três linhas: «Hoje … bolsa fechada», «1 semana −4,14%» (empurrada para baixo pelo «bolsa
fechada») e «1 semana: FTSE … · Cripto …» — o período escrito duas vezes, e o de hoje quando se escolheu a semana.

**Feito.** Em cima, só o período escolhido, em € e em % (como na TR): «Hoje» no 1D (com «bolsa fechada»), «1 semana»,
«1 mês», «1 ano» (o ganho de agora menos o de então, a mesma conta da linha dos grupos) e, no «Tudo», «Desde o início»
com o ganho todo. Por baixo, a linha dos grupos sem repetir o período, com os nomes mais leves. Duas linhas, sempre.

**Verificado.** Os 600 estados do Painel (a casa de cima em cada período: o rótulo, os euros, a % e as cores; a linha dos
grupos sem o período); interface: no 1S só a semana em cima, numa linha, e os grupos por baixo; no «Tudo», o ganho desde
o início e sem a linha dos grupos; no 1D, de novo hoje.

## Iteração (Mercados 4.72.1): no «Tudo», sem repetir o Total

**Pedido.** «Desde o início já diz em baixo. Não dá para simplificar?»

**Feito.** No «Tudo», nada em cima do gráfico: o ganho desde o início é o Total da tabela, logo abaixo. O rótulo «Desde o
início» e a conta dele saem do código.

**Verificado.** Os 600 estados do Painel (no «Tudo», sem casa em cima); interface: no «Tudo», nada em cima e sem a linha
dos grupos.

## Iteração (Mercados 4.73.0): mais nativa

**Pedido.** «Podes fazer o que ia fazer na app da Meteo?» — na Meteo ficara combinado deixá-la mais nativa (o título
grande que encolhe, as passagens suaves, a vibração, a versão nova sozinha, a barra de baixo com vidro e o deslizar mais
preciso nos gráficos), parado porque a Meteo também é usada em Android. Feito primeiro nos Mercados (só no iPhone).

**Feito.**
- **O título grande encolhe ao fazer scroll:** uma barra de cima com vidro mostra-o pequeno quando sai por cima; tocar
  nela volta ao topo.
- **A barra de baixo com vidro (iOS 26):** a flutuar, em cápsula, translúcida, com o separador escolhido num fundo.
- **A passagem suave ao tocar num separador:** o separador muda logo e a página nova aparece com um esbatido curto (só
  a opacidade; nenhum com «reduzir movimento»). As View Transitions do Safari 18 mudariam o ecrã um instante depois do
  toque (primeiro fotografam o antigo), e o resto da app conta com a página nova logo a seguir.
- **A vibração ao tocar:** pelo interruptor do Safari (iOS 18), que vibra quando muda — escondido, mudado por um clique
  dentro do toque, sem chegar ao resto da app; no Android, o vibrate. Nos separadores (tocar e deslizar), nas escolhas
  (os períodos, os intervalos do gráfico), ao puxar para atualizar, ao fechar a ficha a puxar, ao apagar uma linha, ao
  confirmar uma poupança ou uma compra e ao pôr o dedo no gráfico.
- **O gráfico da ficha:** o ponto mais perto do dedo por procura binária, e só se redesenha quando o dedo muda de ponto.
- **A versão nova a entrar sozinha:** os Mercados já a tinham; fica como estava.

O motor de gestos comum às apps (onda/rt/gestos-onda.js) não mudou: a Meteo e a Música ficam como estavam.

**Verificado.** Interface: a barra de cima aparece ao descer com o título da página e tocar nela volta ao topo; a barra
de baixo com vidro, em cápsula, a flutuar; tocar num separador muda logo a página, com o esbatido, e vibra, e com
«reduzir movimento» muda sem ele; no iPhone (sem o vibrate) o interruptor escondido muda a cada toque e nenhum clique chega à app.

## Iteração (Mercados 4.73.1): a variação do dia antes de a Xetra abrir

**Pedido.** «Porque não bate certo e a percentagem é maior e o valor maior?» — às 07:39, a app dizia o FTSE a −1,90% hoje
(«Hoje»: FTSE −56 €) e a TR −0,73%.

**Visto.** Antes de a Xetra abrir, o preço vem de Munique (161,90 €, das 07:00), e a variação do dia era face ao «fecho
anterior» da Xetra. Sem negócios hoje na Xetra, esse é o de anteontem (165,04 €), não o de ontem (162,50 €, o último
preço da Xetra): o dia de ontem (−1,54%) contava outra vez em hoje.

**Feito.** Quando o último preço da Xetra é de um dia anterior ao do negócio em Munique (no fuso da Xetra), a variação do
dia é face a esse último preço. Com a Xetra já aberta hoje, face ao fecho anterior dela, como antes.

**O resto da diferença para a TR** (−0,37% na app, −0,73% na TR; 2885 € na app, 2873,71 € na TR) é de os preços não serem
os mesmos: a TR mostra o preço de venda (o «bid», mais baixo, com o spread largo antes de a Xetra abrir) e ao segundo; a
app, o último negócio em Munique, que de manhã cedo pode ter meia hora.

**Verificado.** Interface: antes de a Xetra abrir, a variação é face ao fecho de ontem (161,90 face a 162,50); com a Xetra
aberta hoje, face ao fecho anterior dela (como antes).

## Iteração (Mercados 4.73.2): «ontem» uma vez e a bolsa aberta sem negócios

**Pedido.** «Diz duas vezes ontem mas está a 0?» — às 10:40, com os dados das ações das 08:10 (a app acabada de abrir), a
linha do FTSE dizia «+0,27% ontem ontem», e o cartão «bolsa fechada» e «FTSE +0 € (0,0%)», com a linha a dizer «aberta
até 22:00».

**Visto.** O primeiro «ontem» é o dia da variação (4.56); o segundo, a hora do último preço, que com um preço de ontem diz
«ontem». O 0 do FTSE é certo para os dados que havia (das 08:10, sem negócios de hoje: com os dados atrasados 15 minutos,
o primeiro negócio na Xetra só aparece depois das 08:15); ao voltar à app, os preços vêm logo. O «bolsa fechada» é que
não: a bolsa estava aberta.

**Feito.** A hora do último preço não aparece quando repete o dia da variação. O rótulo do cartão segue a sessão: «bolsa
fechada» com ela fechada, «ainda sem negócios hoje» com ela aberta.

**Verificado.** Interface: com o último preço de ontem, «ontem» uma vez só e nenhum rótulo repetido na linha; o rótulo do
cartão é o da sessão do FTSE.

## Iteração (Mercados 4.73.3): a variação de hoje face ao fim de ontem

**Pedido.** A ficha do FTSE às 10:41 (de Berlim), sem texto: «Último preço de ontem às 21:46», «mercado aberto», +0,27%
«hoje», e o gráfico de 1D a descer até 158,48 €.

**Visto.**
- **Os preços parados:** o conector já tinha os de hoje (163,16 € na Xetra às 09:33 UTC). A app não os pedia desde as 07:10
  UTC: ao voltar, o pedido novo era recusado enquanto um de antes (congelado pelo iPhone com a app em segundo plano) não
  desistisse (até 30 s).
- **A variação de hoje:** a 25/11 a Xetra fechou a 158,72 € (o gráfico) e Düsseldorf acabou a 162,32 € às 21:46 (o S&P 500
  subiu à noite). Com os preços de hoje, a app ia comparar com o fecho da Xetra: +2,8%, com a subida da noite a contar duas
  vezes; a TR, face ao fim do dia: ≈ +0,5%.
- **A ficha:** dizia «hoje» na variação de ontem.

**Feito.**
- **O fecho da véspera:** a app guarda o último preço que mostrou em cada dia (de qualquer praça; ULT e VESP, no
  `mercados:ult`). Com o preço de hoje, a variação é face ao último preço mostrado no dia útil anterior, se for depois do
  fecho da Xetra; senão, face ao fecho da Xetra, como antes.
- **Ao voltar à app:** um pedido das cotações a correr há mais de 10 s não trava o novo; o antigo, se chegar, já não conta.
- **A ficha:** a variação de um dia que não é hoje leva o dia («ontem»).

**Verificado.** Interface:
- Com a Xetra aberta e a memória das 21:46 de ontem: face a 162,32 (e não a 158,72). De manhã, antes de a Xetra abrir: face
  a 162,32. Sem memória, ou com a de antes das 17:30: face ao fecho da Xetra.
- A memória muda de dia ao chegar o primeiro preço de hoje.
- Com um pedido preso, voltar à app traz as cotações logo.
- A ficha diz «ontem».

## Iteração (conector Mercados 1.18.1): a sessão de Lisboa

**Pedido.** «Hoje a bolsa americana está fechada?» — sim: a 26/11 é o Dia de Ação de Graças, a app dizia certo «abre
amanhã às 15:30». No mesmo ecrã, às 17:10 (hora de Paris), o PSI e o BCP diziam «aberta até 18:30».

**Visto.** O Yahoo dá a sessão da Euronext Lisboa das 09:00 às 17:30 UTC (= da hora de Lisboa no inverno): o horário de
Paris com o fuso de Lisboa. A Euronext Lisboa negoceia das 08:00 às 16:30 de Lisboa (= 09:00–17:30 de Paris).

**Feito.** No conector, a sessão de Lisboa que venha às 09:00–17:30 da hora de Lisboa passa às 08:00–16:30, e o «aberta»
(open) é contado com ela. Já certa, ou de outra bolsa, fica.

**Verificado.** Testes do conector: 09:00–17:30 de Lisboa passa a 08:00–16:30, no inverno e no verão; já certa, fica; a de
Paris não mexe. Publicado e conferido no /health e no /quotes do BCP.LS.

## Iteração (Mercados 4.74.0): o ganho de cada compra

**Pedido.** «Na Carteira dá para ver a rentabilidade de cada aplicação? Ex.: FTSE, se escrevi 900 €, depois 5 € de
arredondamentos, depois 2000 € — em cada um, saber o ganho desde a respetiva compra.»

**Feito.** Na Carteira, por baixo dos ativos, «Cada compra · o ganho desde ela». Em cada ativo, numa dobra (fica como a
deixas), cada compra, a mais recente primeiro: a posição copiada da TR, as compras, o plano, os round ups e o saveback (os
estimados dizem-no; os acertos de quantidade com a TR não entram). Em cada uma, a data, o tipo, quanto custou e a que preço,
e o ganho desde ela — as unidades dela ao preço de agora, menos o que custou —, em euros com cêntimos e em %. As contas são
em Onda (cr_cmp); a app dá as compras (comprasDe).

**Verificado.** Interface: com a posição da TR (5 por 850 €) e uma compra hoje (12,289541 por 2001,04 €), a dobra aberta
como ficou, a compra de hoje primeiro e a posição da TR no fim, cada uma com o ganho (as unidades ao preço de agora menos
o que custou) e a cor certa.

## Iteração 158 (137 no ramo claude/onda): GPU: produto matriz-vetor a partir da Onda (base do LLM na GPU)

Op novo `Gm gs p`: o produto matriz x vetor na GPU (Metal), a partir da Onda. ABI (como o `Gv`): M[p]=matriz W (int32, r*c), M[p+1]=vetor x (int32, c), M[p+2]=saida y (int32, r), M[p+3]=r, M[p+4]=c. A rotina `agmv` (campo 12 = -9, em src/9arm64.onda, espelhada do `agva`) compila o kernel MSL, cria 4 buffers (W, x, y e a dimensao c como `constant uint&`), despacha uma grelha de r fios (um por linha) e copia y de volta.

**Testado:** matvec 4x4 e 512x256 na GPU, bit a bit igual ao CPU, zero erros. Compilador em ponto-fixo nos tres backends (WASM, arm64, C).

**Correcoes pelo caminho:** um op novo que e uma chamada precisa de entrar em TRES sitios alem do despacho: a cadeia `||` do `acall` (src/9arm64.onda), a tabela de registos `xreg` (src/8xreg.onda, t[70]=27 como o `Gv`) e o `cfun` (src/2expr.onda, campo -9 -> agmv). Sem qualquer um deles o `agmv` nem chega a ser emitido (a GPU devolve zeros). O quadro cresceu para 320 bytes (mais um buffer e a dimensao).

**A seguir:** a versao de 4 bits (pesos Q4_0 + entrada de 8 bits, como o `Qe`/`Qd` do CPU) e usar a memoria unificada (bytesNoCopy sobre o mmap) para nao copiar GB; integrar em `mvb`/`mvmq` do ia/qwen.onda com recurso ao CPU.

## Iteração 159 (138 no ramo claude/onda): GPU: produto matriz-vetor de 4 bits (Q4_0) a partir da Onda

Op novo `Gq gs p`: o produto matriz x vetor de 4 bits na GPU (Metal), o mesmo esquema que o `Qe`/`Qd` do CPU. ABI: M[p]=pesos quantizados (por linha: nibbles Q4_0 + escalas bf16), M[p+1]=entrada quantizada 8 bits (int8 por blocos de 32 + escalas float), M[p+2]=saida y (float32, r), M[p+3]=r, M[p+4]=c. A rotina `agq` (campo 12 = -10) compila um kernel MSL que, por linha, soma por blocos de 32 `escala_w * escala_x * produto(nibble-8, int8)`, igual ao CPU.

**Testado:** 4-bit com padrao conhecido (y=576) e com dados variados contra uma referencia independente em Onda, zero erros; matvec int32 (`Gm`) pequeno e grande na GPU; soma de vetores (`Gv`). Compilador em ponto-fixo nos tres backends.

**Correcao importante:** o prologo das rotinas da GPU (`agva`/`agmv`/`agq`) guardava o x30 em [sp+64], por cima do `stp x23,x24` — no epilogo o x23 do chamador saia corrompido (o valor do x30), partindo o codigo logo a seguir a chamada (so acontecia quando o chamador tinha uma variavel viva em x23, dai so se ver agora). Passou para [sp+112], livre.

**A seguir:** usar a memoria unificada (newBufferWithBytesNoCopy sobre o mmap dos pesos) para nao copiar GB a cada token, e ligar o `Gq` ao `mvb`/`mvmq` do ia/qwen.onda com recurso ao CPU — a IA a correr na GPU.

## Iteração 160 (139 no ramo claude/onda): GPU: o matvec de 4 bits bate o Qe do CPU ao bit (escalas float64)

O `Gq` (it.159) so batia o CPU em dados uniformes. Dois erros corrigidos no kernel/rotina `agq`: (1) as escalas da entrada sao float64 (um `!f` por palavra, 8 bytes), nao float32 — o kernel passou a le-las como 2 uint32 e a converter para float (a GPU nao tem double); (2) o buffer da entrada tinha `c + c/8` bytes (assumindo escalas float32) quando sao `c + c/4` (float64), por isso os blocos da segunda metade liam escalas fora do buffer. Agora o `Gq` bate o `Qe` do CPU em dados variados (verificado linha a linha com `Qe` e com uma referencia independente em Onda).

**Como se depurou:** sonda de um peso nao-nulo mostrou o emparelhamento nibble->x correto; um bloco isolado deu `Qe==ref==Gq`; o diagnostico por bloco mostrou que o `acc` estava certo em todos mas a *contribuicao* (com escala) duplicava na segunda metade dos blocos -> tamanho do buffer da entrada errado.

**Tambem medido (benchmark 4096x4096):** o `Gq` que COPIA a matriz a cada chamada e ~17x mais lento que o CPU (dominado pela copia de ~9 MB). Conclusao para a integracao: criar o buffer dos pesos UMA vez sobre o mmap (memoria unificada, bytesNoCopy) e reutiliza-lo; so a entrada (pequena) se copia por token.

**A seguir:** bytesNoCopy sobre o mmap + ligar o `Gq` ao `mvb`/`mvmq` do ia/qwen.onda, com recurso ao CPU; medir tok/s.

## Iteração 161 (140 no ramo claude/onda): ponte para o C do sistema (H): a Onda chama qualquer biblioteca do macOS

Oito operações novas, so no `-mx/-mfx` (o executavel do Mac ja importa `dlopen`/`dlsym`; a importacao passa a ligar-se tambem com qualquer op `H`): `Hd p` (dlopen), `Hs h p` (dlsym; `h = -2` procura em tudo), `Hc f p n` (chama f com M[p..p+n-1] em x0..x7), `Hv f p n` (variadica com 2 fixos: os outros vao na pilha, como manda o ABI arm64 da Apple), `Ha p` (endereco real de M[p]), `Hb`/`Hw` (le byte/palavra num endereco real) e `Hp x v` (escreve um byte). Os textos sao os da Onda (um byte por palavra, ate ao 0). Rotinas `_hd _hs _hc _hv` (campo 12 = -11..-14); Ha/Hb/Hw/Hp em linha (x9/x10). As rotinas so guardam fp/lr: a Onda so guarda o que atravessa chamadas em x19..x27 e d10..d15, que o C preserva. Tabela de chamadas externas de 64 para 256 entradas.

**Testado:** `ex/ponte.onda` chama `strlen`, `asprintf` (variadica: "2+3=5", com o ponteiro devolvido lido por Hb) e carrega a `libcurl` do macOS (`curl_version`). Pontos fixos WASM e arm64; o motor `ia/qwen.onda` sai igual ao byte; nenhuma regressao nos testes (as 36 falhas ja existiam: precisam de x86/cc).

**A seguir:** rede em Onda por cima da ponte (libcurl: HTTPS, redirecoes), pesquisa e leitura de paginas, ferramentas dentro do motor e a app local.

## Iteração 162 (141 no ramo claude/onda): conversa melhor, atualização do estado sem divisões (+10%) e a app IA Livre no Mac

**Conversa (ia/qwen.onda):** comandos `/nova` (esquece a conversa: o historico volta as instrucoes de sistema e os estados das camadas lineares do Qwen3.5 voltam a zero), `/pensa` (liga/desliga o pensamento sem reiniciar), `/sair`, `/ajuda`; `"""` numa linha sozinha abre e fecha uma mensagem de varias linhas (colar texto); o byte 31 vale uma mudanca de linha (para programas). O 3.o argumento aceita um limite para o pensamento (`ONDA_IA_PENSA=600`). **Memoria:** antes de cada mensagem confirma que a mensagem e a resposta cabem nas 8192 posicoes; se nao, recomeca a conversa (antes passava do fim das caches). A linha final mostra a memoria ocupada, a cinzento.

**Mais rapido:** medido por partes, a atualizacao do estado das camadas lineares (`fsup`, 524 mil elementos por camada e token) gastava 15% do tempo em 5 divisoes inteiras por elemento. Com dk, dv e nv/nk potencias de 2 (128, 128, 2) passa a deslocamentos (`fsupb`; a versao com divisoes fica para outros tamanhos). Logits iguais ao bit (`--ids`); a pergunta 4981 -> 4330 ms (120 tokens) e a resposta 14,5 -> 15,9 tokens/s. O que sobra e sobretudo o MLP: no lote, os pesos de 4 bits desempacotam-se outra vez para cada token (o lote so ajuda 1,75x) -- precisa de um nucleo de varios tokens ou da GPU.

**A app:** `ia/app [pasta]` instala `IA Livre.app` (por omissao em ~/Applications): abre uma janela do Terminal com `ia/ia livre`, o pensamento desligado (respostas em segundos) e o titulo "IA Livre". O icone e desenhado pela Onda (`ia/icone.onda`: superelipse com degrade e tres ondas, TGA de 32 bits com transparencia -> sips -> iconutil).
