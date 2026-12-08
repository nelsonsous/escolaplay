# Piano

App nativa para iPhone e iPad (SwiftUI) para aprender piano, do zero às primeiras peças clássicas. Ouve o teu piano
digital por **MIDI** (USB ou Bluetooth) e, sem MIDI, pelo **microfone**. Tudo fica no iPhone: sem contas, sem
servidor, sem assinatura.

## O que tem a mais que o Simply Piano

- **MIDI a sério**: cada tecla, acordes, a força de cada nota e o tempo ao milissegundo (o microfone fica para quem
  não tem MIDI).
- **Dois modos**: *Aprender* (a app espera por ti em cada nota) e *Tocar* (ao ritmo do metrónomo, com o erro de
  tempo de cada nota).
- **Pauta a sério ou cascata**: a pauta com claves, armação, dedos e o nome das notas; ou as notas a cair sobre o
  teclado. Troca-se com um toque.
- **Relatório de cada tentativa**: notas certas, notas a mais, ritmo (adiantado ou atrasado, em ms), regularidade da
  força, e os **compassos difíceis**, com o botão para os praticar em ciclo, mais devagar.
- **Mãos separadas, andamento de 50% a 125%, trechos à escolha**, e a app toca a outra mão.
- **O teu piano toca as demonstrações** (MIDI de saída): o «Ouvir» e o acompanhamento saem no som do piano.
- **Plano do dia**: aquecimento, a próxima lição, a revisão do que está a esquecer (repetição espaçada) e leitura.
- **Importar qualquer MIDI (.mid)**: a app separa as mãos e a peça passa a ser praticável como as outras.
- **Treinos**: leitura de notas que insiste nas que erras, acordes em qualquer inversão, ouvido, tocar livre (mostra
  o acorde que tocas) e medição da latência.
- **Curso**: 8 unidades e 30 lições (teclado, melodias, mão esquerda, duas mãos, ritmo, acordes, escalas, peças de
  Bach, Beethoven e Petzold, em arranjos da app sobre melodias do domínio público).

## O som

O som da app (teclado do ecrã, «Ouvir», acompanhamento, treino de ouvido) é de amostras gravadas, num banco
SoundFont tocado pelo amostrador do iOS. Em *Ajustes → Som da app* escolhe-se o instrumento: **Piano de concerto**
(por omissão), Piano de cauda, Piano elétrico, Cravo, Vibrafone, Órgão elétrico, Órgão de igreja, Guitarra clássica,
Harpa ou Cordas. Com «O piano toca as demonstrações», sai antes no som do teu piano.

- Piano de concerto: [Salamander Grand Piano V3](https://archive.org/details/SalamanderGrandPianoV3), de Alexander
  Holm (CC BY 3.0), uma camada de força, em mono, cortada a 2,5–7 s.
- Os outros: [GeneralUser GS](https://schristiancollins.com/generaluser.php) v1.471, de S. Christian Collins (uso livre
  em software, também comercial).

O banco (`Piano/Sons/Instrumentos.sf2`, 16 MB) faz-se com `ferramentas/fazer-sons.py` (precisa do `ffmpeg` e do
`numpy`):

```bash
npm pack generaluser @audio-samples/piano-velocity10      # numa pasta à parte; desfazer os .tgz
python3 piano/ferramentas/fazer-sons.py <GeneralUser.sf2> <pasta dos .ogg da Salamander> piano/Piano/Sons/Instrumentos.sf2
```

## No Mac (só precisas do Xcode 16 ou mais recente)

1. Traz o repositório para o Mac (`git clone https://github.com/nelsonsous/escolaplay.git` ou *Code → Download ZIP*).
2. Abre `piano/Piano.xcodeproj`.
3. Escolhe um iPhone do simulador e carrega em **▶**. No simulador toca-se no teclado do ecrã.

No teu iPhone (grátis, com o teu Apple ID): liga-o por cabo, em *Signing & Capabilities* escolhe a tua equipa
(*Personal Team*), escolhe o iPhone em cima e carrega em ▶. Da primeira vez, no iPhone: *Definições → Privacidade e
segurança → Modo de programador* e *Definições → Geral → VPN e gestão de dispositivos → confiar*. Assim instalada,
dura 7 dias; com a conta de programador paga, dura um ano e dá para o TestFlight.

## Ligar o piano

- **USB**: o cabo USB do piano ao iPhone (adaptador USB‑C ou Lightning «Camera Adapter»). Aparece sozinho.
- **Bluetooth**: *Ajustes → Ligar um piano por Bluetooth* (os pianos com Bluetooth MIDI aparecem na lista).
- **Microfone**: *Ajustes → Ouvir o piano por → Microfone*. Uma nota de cada vez.
- Se a app disser que estás sempre atrasado: *Treinos → Acertar a latência*.

## Como está feita

- `PianoCore/` — pacote Swift com tudo o que não precisa do iPhone, testado em Linux e macOS: notas e nomes, a
  notação das peças (`Notacao.swift`), o repertório e o curso, os ficheiros MIDI, a avaliação (`Avaliacao.swift`:
  modos Aprender e Tocar, pontuação, estrelas, dicas), acordes, pauta (posições, acidentes, armação), escalas,
  plano do dia, leitura, deteção de altura (YIN) para o microfone.
- `Piano/` — a app: `Motor/` (CoreMIDI, o sintetizador e o metrónomo em AVAudioEngine, o microfone, a sessão de
  jogo) , `Dados/` (SwiftData: tentativas, progresso, peças importadas, prática por dia), `Ecras/` (SwiftUI).
- `Piano.xcodeproj` — o projeto (Xcode 16+, a pasta `Piano/` entra sozinha).
- O CI (`.github/workflows/piano.yml`) corre os testes e compila a app num Mac a cada alteração em `piano/`.

```bash
cd piano/PianoCore && swift test        # num Mac, ou em Linux com o Swift 6
```

### Acrescentar uma peça

Em `PianoCore/Sources/PianoCore/Repertorio.swift`, uma `FontePeca` com a mão direita e a esquerda na notação curta:
`C4:q@1 D4 E4:h | C4+E4+G4:w@135` (nota e oitava, `:` duração `w h q e s` com `.` para pontuada, `+` para acordes,
`@` dedos, `r` pausa, `|` compassos). O teste `testTodasAsPecasEstaoBemEscritas` confirma que cada compasso tem a
duração certa.

## Para a App Store (mais tarde)

Os modelos SwiftData já estão prontos para o iCloud (CloudKit: tudo com valores por omissão, sem `unique`). Falta:
conta de programador, ícone final, capturas, a página de privacidade («não recolhe dados») e, se se quiser,
compras dentro da app (StoreKit) para mais conteúdo.
