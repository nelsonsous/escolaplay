# Piano — plano das dez voltas

O pedido: «planear e melhorar tudo; não está a nível profissional». Primeiro a auditoria e o plano, depois as voltas.
Cada volta deixa a app a funcionar, com testes (o núcleo em Linux e macOS, a app compilada e aberta no simulador pelo
CI) e um commit seu no PR.

## A revisão: o que está mal hoje e o que passa a ser

| Onde | Como está hoje | Como fica |
|---|---|---|
| **Aspeto geral** | Listas e formulários do sistema, sem identidade; ícone feito à pressa; nada se mexe. | Uma linguagem visual própria (paleta, tipografia arredondada, cartões, anéis de progresso, gradientes por unidade), animações curtas e vibração nos momentos certos, ícone novo. |
| **Pauta** | Cabeças em elipse, claves com caracteres Unicode (podem nem aparecer), sem barras de colcheias, sem pausas, sem ligaduras, nomes e dedos colados às notas, tudo recalculado a cada imagem. | **Gravura a sério** com a fonte musical **Bravura** (a das editoras, SIL OFL): claves, cabeças, hastes com o comprimento certo, **barras** nas colcheias e semicolcheias, **pausas**, **ligaduras** quando a nota passa a barra de compasso, acidentes e segundas sem se sobreporem, dedos e nomes em faixas próprias, número do compasso. Calculada uma vez por peça (`Gravura`, no núcleo, com testes) e só desenhada a cada imagem. Papel creme, como uma partitura. |
| **Cascata e teclado** | Retângulos simples; teclado plano. | Notas com cor por mão, brilho ao tocar, linhas de compasso; teclado com volume (gradientes e sombras), teclas acesas pela cor da mão, guia das que vêm a seguir. |
| **Ecrã de tocar** | Barra de cima apertada; sem pausa; sem progresso; não diz se a nota foi cedo ou tarde; contagem só em números. | **HUD**: progresso da peça, pontos e sequência (combo) ao vivo; por cada nota «Perfeito», «Bom», «Cedo» ou «Tarde»; **pausa** e retomar com contagem; controlos rápidos (mãos, andamento, metrónomo, ciclo); **«Ver a demonstração»**, em que a app toca a peça na pauta. |
| **Resultado** | Uma folha com números. | Estrelas que entram uma a uma, pontos a contar, anel de precisão, **gráfico do ritmo** (cedo/tarde), **mapa dos compassos** (tocar num compasso difícil para o praticar), recorde pessoal, e **ouvir a tua interpretação** (a app grava o que tocaste). |
| **Início** | Lista com o plano do dia. | Saudação, sequência de dias com a semana, anel do objetivo, cartão grande **«Continuar»**, o plano do dia em cartões, estado do piano. |
| **Curso** | Lista de 30 lições; cada lição é só tocar uma peça. | **Mapa** de unidades com caminho e nós; **lições em passos**: explicação com ilustração (teclado com os dedos, notas na pauta), perguntas de leitura e, no fim, tocar. Mais unidades e lições. |
| **Repertório** | 11 peças em lista. | Mais peças (todas do domínio público, com os compassos conferidos pelos testes), capas, pesquisa e filtros, favoritas; **leitura à primeira vista** gerada pela app, nível a nível. |
| **Primeira vez** | Abre direto nos separadores. | Boas-vindas, «como tocas?» (piano digital, acústico, só o ecrã), **ligar o piano com teste** («toca uma tecla»), nível de partida, objetivo diário e **lembrete** (notificação local). Conquistas. |
| **Som** | Piano de amostras, sem ambiente. | Reverberação de sala, volumes separados (app e metrónomo), clique do metrónomo mais limpo. |
| **Qualidade** | Testes só do núcleo; nenhum teste da app; textos espalhados pelo código; sem acessibilidade pensada. | Testes de interface no CI (o «robô» toca uma lição do princípio ao resultado), capturas de cada ecrã, VoiceOver e Dynamic Type, manifesto de privacidade, esquema SwiftData com versões. |

## As dez voltas

| # | O que muda para ti | Por dentro |
|---|---|---|
| **1** ✔ | Nada à vista, ainda: as bases. Ícone novo, reverberação no som. | `Gravura` no núcleo (figuras, divisão em valores escritos, ligaduras, pausas, barras e hastes, acidentes e segundas), com testes. Fonte Bravura na app e os glifos desenhados por CoreText. Tema (`Tema.swift`): cores, tipos, cartões, botões. |
| **2** ✔ | **A pauta nova**: Bravura, barras, pausas, ligaduras, números de compasso, dedos e nomes arrumados, papel creme. Cascata e teclado novos. | `PautaView` passa a desenhar a `Gravura` (só o que está à vista); `TecladoView` e `CascataView` refeitos; glifos em cache. |
| **3** ✔ | **O ecrã de tocar novo**: HUD com progresso, pontos e sequência; «Perfeito/Bom/Cedo/Tarde»; pausa e retomar; controlos rápidos; «Ver a demonstração». | `Sessao` com pausa, classificação de cada nota, combo e gravação; o robô (demonstração) entra pelo mesmo caminho que as teclas. |
| **4** ✔ | **O resultado novo**: estrelas animadas, anel, gráfico do ritmo, mapa dos compassos, recorde, ouvir o que tocaste. | `Resultado` guarda o erro de cada nota; a gravação toca no amostrador. |
| **5** ✔ | **O início novo**: saudação, semana, objetivo, «Continuar», plano em cartões. | Componentes do tema; cálculo da semana no núcleo. |
| **6** ✔ | **O curso novo**: mapa com caminho; lições em passos (explicar, ler, tocar); mais lições. | `PassoLicao` no núcleo; `LicaoView` corre os passos; ilustrações com o teclado e a pauta da app. |
| **7** ✔ | **Mais repertório** e a biblioteca nova (capas, pesquisa, favoritas); leitura à primeira vista gerada. | Peças novas na notação curta (os testes conferem cada compasso); gerador de melodias por nível. |
| **8** ✔ | **Primeira vez** e **lembretes**; conquistas. | Fluxo de boas-vindas com o teste da tecla; `UNUserNotificationCenter`; conquistas calculadas no núcleo. |
| **9** ✔ | Nada à vista: mais solidez. | Testes de interface no CI (com o robô), acessibilidade, manifesto de privacidade, esquema SwiftData com versões, desempenho. |
| **10** ✔ | Nada à vista: auditoria e limpeza; o que a loja pede. | Revisão de todo o código e textos; `LEIA.md` e notas para a App Store. |

## Como se confere

- O núcleo (`PianoCore`) tem testes em Linux e macOS; o CI compila a app, confirma o banco de sons e abre cada ecrã no
  simulador, a tirar capturas.
- Aqui não há Mac nem iPhone: o que se vê e ouve na app tem de ser confirmado por ti (ou numa sessão no Mac).

## O que ficou por fazer

As dez voltas estão no PR (#924), com o núcleo testado (51 testes), a app compilada pelo CI num Mac, aberta no
simulador (capturas de cada ecrã e do robô a tocar) e os testes de interface. Fica isto, por ordem do que mais importa:

| O quê | Porquê ficou | O que é preciso |
|---|---|---|
| **Experimentar num iPhone com o piano** (USB e Bluetooth), ouvir o som e afinar a latência | aqui não há Mac, iPhone nem piano | abrir `piano/Piano.xcodeproj` no Xcode e instalar no iPhone (ver `LEIA.md`) |
| **Ver o aspeto de cada ecrã com calma** (tamanhos, cores, iPad, horizontal) | as capturas do CI são só em vertical e num iPhone; esta sessão não consegue abrir imagens (o plugin de poupança de tokens bloqueia-as) | olhar para as capturas do CI (ou para a app) e dizer o que mudar |
| **MusicXML** (importar partituras com dedos, ligaduras e vozes escritas) | o MIDI chega para tocar, mas perde a escrita | um leitor de MusicXML no núcleo, com testes, e a gravura a respeitar o que vem escrito |
| **Mais conteúdo**: lições de teoria (intervalos, tonalidades), mais peças clássicas | cada peça tem de ser escrita e conferida à mão | ir acrescentando em `Repertorio.swift` e `Curso.swift` (os testes conferem os compassos) |
| **iCloud** (o progresso entre iPhone e iPad) | precisa da conta de programador | ligar o CloudKit no projeto; o esquema já está preparado |
| **App Store** | conta de programador, capturas finais, página de apoio | ver «Para a App Store» no `LEIA.md` |
