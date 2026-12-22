# Piano

App nativa para iPhone e iPad (SwiftUI, SwiftData, iOS 17+) para aprender piano, do zero às primeiras peças
clássicas. Ouve o teu piano digital por **MIDI** (USB ou Bluetooth) e, sem MIDI, pelo **microfone**. Tudo fica no
iPhone: sem contas, sem servidor, sem assinatura. O plano das dez voltas que a puseram a nível profissional está em
[`PLANO.md`](PLANO.md).

## O que tem

- **Curso em mapa**: 9 unidades e 39 lições, num caminho com nós (feito, atual, fechado). Cada lição é feita de
  **passos**: explicar (com o teclado e os dedos, ou as notas na pauta), ler e tocar as notas, e tocar a peça.
- **Partitura a sério**: gravura com a fonte musical **Bravura** — claves, armação, barras nas colcheias, pausas,
  ligaduras, acidentes ao longo do compasso, segundas, dedos e nomes em faixas próprias, números de compasso — num
  papel creme que anda debaixo do cursor. Ou, se preferires, **cascata** (as notas a cair sobre o teclado).
- **Dois modos**: *Aprender* (a app espera por ti em cada nota) e *Tocar* (ao ritmo do metrónomo), com **Perfeito,
  Bom, Cedo ou Tarde** em cada nota, a sequência de notas certas e a precisão ao vivo; **pausa** e retomar com
  contagem; andamento de 40% a 150%; mãos separadas; trechos; a app toca a outra mão.
- **Resultado**: estrelas, pontos, anel de precisão, **gráfico do ritmo**, **mapa dos compassos** (tocar num para o
  praticar), recorde pessoal, dicas e **ouvir a tua interpretação**.
- **Início**: sequência de dias com a semana, objetivo diário, «Continuar», o plano do dia (aquecer, lição, rever o
  que está a esquecer, ler), conquistas e os últimos 7 dias.
- **Biblioteca**: 20 peças do domínio público (das canções infantis a Bach, Beethoven, Petzold, Pachelbel e Natal),
  escalas, pesquisa, filtros e favoritas; **importar qualquer MIDI**; **leitura à primeira vista** gerada pela app.
- **Treinos**: leitura de notas que insiste nas que erras, acordes em qualquer inversão, ouvido, tocar livre (mostra o
  acorde) e medição da latência.
- **Primeira vez**: como tocas, ligar o piano com o teste de uma tecla, por onde começar, objetivo e **lembrete diário**.
- **Som**: piano de concerto de amostras com reverberação de sala, nove outros instrumentos, volumes separados; com
  «O piano toca as demonstrações», sai no som do teu piano (MIDI de saída).

## No Mac (Xcode 16 ou mais recente)

1. Traz o repositório para o Mac (`git clone https://github.com/nelsonsous/escolaplay.git`).
2. Abre `piano/Piano.xcodeproj`, escolhe um iPhone do simulador e carrega em **▶**. No simulador toca-se no teclado
   do ecrã. Para ver uma lição a ser tocada sozinha, edita o esquema (*Product → Scheme → Edit Scheme → Arguments*) e
   junta `-ecra tocar -robo`.
3. No teu iPhone: liga-o por cabo, em *Signing & Capabilities* escolhe a tua equipa (*Personal Team*), escolhe o
   iPhone em cima e carrega em ▶. Da primeira vez, no iPhone: *Definições → Privacidade e segurança → Modo de
   programador* e *Definições → Geral → VPN e gestão de dispositivos → confiar*. Assim instalada dura 7 dias; com a
   conta de programador paga dura um ano e dá para o TestFlight.

## Ligar o piano

- **USB**: o cabo do piano ao iPhone (adaptador USB‑C ou Lightning «Camera Adapter»). Aparece sozinho.
- **Bluetooth**: *Ajustes → Ligar um piano por Bluetooth*.
- **Microfone**: *Ajustes → Ouvir o piano por → Microfone*. Uma nota de cada vez.
- Se a app disser que estás sempre atrasado: *Treinos → Acertar a latência*.

## Como está feita

- `PianoCore/` — pacote Swift sem nada do iPhone, testado em Linux e macOS (`swift test`, 51 testes):
  - `Gravura.swift`: a partitura arrumada (valores escritos, ligaduras, pausas, vozes, hastes, barras, acidentes,
    segundas); `Pauta.swift`: posições, acidentes, armação.
  - `Avaliacao.swift`: os modos Aprender e Tocar, pontos, estrelas, erro de cada nota, qualidade de cada compasso, dicas.
  - `Notacao.swift` (a escrita curta das peças), `Repertorio.swift`, `Curso.swift` (unidades, lições e passos),
    `Escalas.swift`, `Plano.swift` (o plano do dia com repetição espaçada), `Conquistas.swift` (e a leitura à primeira
    vista), `Treinos.swift`, `ArquivoMIDI.swift`, `MensagensMIDI.swift`, `Acordes.swift`, `Microfone.swift` (YIN).
- `Piano/` — a app:
  - `Motor/`: `EntradaMIDI` (CoreMIDI de entrada e saída), `Som` (amostrador com o banco de sons, reverberação,
    sintetizador do metrónomo agendado à amostra), `Microfone`, `Instrumento` (junta tudo e conta o tempo de prática),
    `Sessao` (o relógio, a avaliação, o veredicto de cada nota, a pausa, a gravação e o robô).
  - `Dados/`: SwiftData com esquema versionado (tentativas, progresso, peças importadas, dias de prática, leitura).
  - `Ecras/`: `Tema` (cores, tipos, componentes), `Glifos` (a Bravura por CoreText), `PautaView`, `CascataView`,
    `TecladoView`, `TocarView`, `ResultadoView`, `HojeView`, `CursoView` (mapa e lição em passos), `PecasView`,
    `TreinosView`, `PrimeiraVezView`, `AjustesView`.
  - `Fontes/Bravura.otf` (SIL OFL 1.1, com a licença ao lado) e `Sons/Instrumentos.sf2`.
- `PianoUITests/` — testes de interface: a primeira vez até ao início, os separadores, o robô a tocar uma lição até ao
  resultado, uma lição em passos.
- `ferramentas/` — `fazer-sons.py` (o banco de sons) e `fazer-icone.py` (o ícone, com a clave da Bravura).
- O CI (`.github/workflows/piano.yml`) corre os testes do núcleo, compila a app, abre-a no simulador (com capturas de
  cada ecrã e do robô a tocar) e corre os testes de interface.

A app aceita argumentos de arranque para as capturas e os testes: `-ecra hoje|curso|pecas|treinos|ajustes|tocar|licao|apresentacao`,
`-vista pauta|cascata`, `-robo` (toca sozinha) e `-limpar` (começa do zero, sem tocar nos dados guardados).

### Acrescentar uma peça

Em `PianoCore/Sources/PianoCore/Repertorio.swift`, uma `FontePeca` com a mão direita e a esquerda na notação curta:
`C4:q@1 D4 E4:h | C4+E4+G4:w@135` (nota e oitava, `:` duração `w h q e s` com `.` para pontuada, `+` para acordes,
`@` dedos, `r` pausa, `|` compassos). Os testes confirmam que cada compasso tem a duração certa e que a gravura sai.

## O som e a pauta

- Piano de concerto: [Salamander Grand Piano V3](https://archive.org/details/SalamanderGrandPianoV3), de Alexander
  Holm (CC BY 3.0). Os outros instrumentos: [GeneralUser GS](https://schristiancollins.com/generaluser.php) v1.471, de
  S. Christian Collins. O banco faz-se com `ferramentas/fazer-sons.py`:

  ```bash
  npm pack generaluser @audio-samples/piano-velocity10      # numa pasta à parte; desfazer os .tgz
  python3 piano/ferramentas/fazer-sons.py <GeneralUser.sf2> <pasta dos .ogg da Salamander> piano/Piano/Sons/Instrumentos.sf2
  ```

- A pauta usa a [Bravura](https://github.com/steinbergmedia/bravura) (Steinberg, SIL Open Font License 1.1), a fonte
  de referência da norma SMuFL.

## Para a App Store

Já está: ícone, manifesto de privacidade («não recolhe dados»; usa `UserDefaults`), textos das autorizações
(microfone, Bluetooth), esquema de dados com versões e pronto para o iCloud (CloudKit: tudo com valores por omissão,
sem `unique`). Falta: a conta de programador, as capturas finais, a página de apoio e, se se quiser, compras dentro
da app (StoreKit) para mais conteúdo.
