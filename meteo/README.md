# Meteo

App à parte (PWA instalável) com a previsão do tempo mais exata possível para um local preciso, a curto prazo
(próximas horas e dias) e a médio prazo (até 16 dias), com análise escrita pelo Claude.

Endereço: **https://nelsonsous.github.io/escolaplay/meteo/** (no telemóvel: iPhone *Partilhar → Adicionar ao ecrã
principal*; Android *⋮ → Instalar app*).

## O que junta

- **9 modelos de previsão** — ECMWF IFS (9 km), Met Office, Météo-France AROME (1,3 km) e ARPEGE, DWD ICON,
  ECMWF AIFS (IA), NOAA GFS, GEM, JMA e CMA, combinados num consenso ponderado que ignora o modelo que se afasta
  demasiado dos outros. Os modelos regionais de alta resolução entram sozinhos quando o local está no domínio.
- **212 cenários de 6 ensembles** — ECMWF ENS, AIFS ENS, Met Office MOGREPS-G, ICON-EPS, GEFS e GEPS, para as
  probabilidades (chuva ≥ 1 mm e ≥ 10 mm), intervalos P10–P90, confiança de cada dia e até quando a previsão é fiável.
- **Previsão oficial do IPMA** para o concelho mais próximo (até 15 km; 423 locais): hora a hora nos primeiros 3 dias
  e diária a 10 dias (AROME 2,5 km revista pelos meteorologistas). Entra no consenso como mais uma fonte, com peso alto
  nos primeiros dias (1,6, como o ECMWF), e aparece em **Fontes lado a lado**: hoje, amanhã e depois em cada modelo, no
  IPMA e no ensemble (P50 com P10–P90), com quem discorda e quanto.
- **Observações de várias estações** — todas as estações IPMA e METAR até 30 km, cada uma levada à altitude do ponto
  (0,65 °C por 100 m) e pesada pela distância, pela altitude parecida e por ser recente; as que destoam ficam de fora.
  A combinação corrige as próximas horas (a correção vai-se desvanecendo) e diz quanto se pode confiar nela.
- **Radar no ponto** ([RainViewer](https://www.rainviewer.com/api.html), que junta os radares meteorológicos, incluindo os
  do IPMA) — as 13 imagens das últimas 2 h (de 10 em 10 min), centradas no ponto (~0,9 km por píxel), lidas píxel a píxel:
  a cor de cada píxel dá os dBZ (tabela "Universal Blue") e os dBZ dão os mm/h (Marshall-Palmer, Z = 200·R^1,6). No ponto
  (média de 3×3 píxeis, ~2,8 km), em anéis à volta, o eco mais próximo até 40 km, o **deslocamento dos ecos** (o padrão
  de imagem para imagem numa caixa de ±60 km) e a **hora de chegada** ao ponto (a chuva que vai estar aqui daqui a t min
  está agora a v·t para montante). Com a imagem com ≤ 20 min, o radar manda no «agora» e nos primeiros 30–45 min das
  próximas 2 horas («A chover agora (fraca, 0,6 mm/h); …», «Sem chuva no radar; chuva a 12 km a sudoeste, deve chegar
  por volta das 21:10»), e depois volta aos modelos; diz também quando os modelos estão atrasados ou adiantados
  («o radar tem chuva no ponto desde as 20:10; os modelos só a dão às 22:15»). Os ecos parados (as cunhas fixas perto
  dos radares) não contam para a chegada. Sem radar, como antes.
- **«Está a chover?»** — no Agora, um toque diz o que se vê aí (chuva, chuva forte, não chove, nevoeiro, granizo,
  trovoada): o aviso manda no «agora» durante 45 min (guardado no telemóvel) e vai para o conector, onde a análise do
  Claude o compara com os modelos.
- **Relevo do ponto** — um só pedido de altitudes (o ponto e 12 rumos a 1,5 km e a 4 km, guardado para sempre) diz se o
  ponto está num **vale**, numa **encosta**, num **topo** ou numa **planície**, e quanto abaixo ou acima do relevo à volta
  (em Santo Tirso: *Vale · 70 m abaixo do relevo à volta*). Daí um ajuste local pequeno e sempre indicado: num vale, nas
  noites limpas (nuvens < 30%) e calmas (vento < 8 km/h), até −1,5 °C por cada 100 m de desnível (máx. 1,5 °C), também
  na mínima; num topo, vento e rajadas até +15%.
- **Verificação local** — compara as previsões a 1 dia dos últimos 7 dias com o que se mediu (METAR perto, ou várias
  estações com o histórico guardado) e corrige os vieses (ex.: em Lisboa o GFS estava 1,2 °C quente). O IPMA entra também,
  com as corridas anteriores guardadas pela tarefa agendada.
- **Aprendizagem acumulada** (1.5) — **o modelo que mais acerta no teu ponto ganha peso a cada dia que passa; o que falha
  perde.** Cada um dos 9 modelos é verificado dia a dia em três variáveis — **temperatura**, **chuva** (horas com chuva
  certas, com 1 h de tolerância, contra a chuva das estações, o tempo presente dos aeroportos e os teus avisos «Está a
  chover?») e **vento** — e em três prazos (**hoje**, **amanhã**, **3+ dias**), com as corridas de hoje, de ontem e de
  anteontem. A memória guarda até **90 dias** e os dias recentes contam mais (meia-vida de 21 dias). O peso de cada modelo
  no consenso é o de base × um fator que vai de ×¼ a ×4: (erro mediano ÷ erro do modelo)³, com uma força que cresce com os
  dias de prova — com 7 dias já conta, com 30 conta bem mais. A chuva e o vento partem do fator da temperatura e afastam-se
  dele com a sua própria prova. A memória fica no telemóvel (até 4 sítios) e, no local com a análise diária, também no
  conector (a tarefa agendada atualiza-a 2× por dia, por isso continua a aprender mesmo sem abrires a app). Em **Análise →
  Aprendizagem**: o fator e o erro de cada modelo por variável e prazo, quem é o mais certeiro, o atraso típico da chuva
  de cada modelo e a evolução dos pesos dia a dia. O Claude recebe o mesmo na análise.
- **Quando o IPMA falha** — se o IPMA publica as horas sem valores, o estado das fontes diz desde quando
  («em atraso: última observação …») e o histórico guardado dessas estações continua a servir para a verificação.
- **Mudança face a ontem**, **normais de 10 anos** (anomalia), **próximas 2 horas** de 15 em 15 minutos (radar e modelos).
- **Indicadores** — trovoada (CAPE), nevoeiro, geada, calor, vento, chuva forte, neve, UV, tendência da pressão.
- **Avisos oficiais do IPMA** do distrito.
- **Incêndios e satélite** — risco de incêndio do IPMA (RCM) do concelho, focos de calor por satélite (NASA FIRMS,
  VIIRS/MODIS, últimas 24 h, 50 km), ocorrências ativas da Proteção Civil (fogos.pt), regra 30-30-30, condições de
  propagação, e imagens Meteosat MTG (EUMETSAT): cor natural, infravermelho, relâmpagos, fogo, chuva e massas de ar; e a
  camada **Radar**: a última imagem do RainViewer sobre as nuvens, com o ponto ao centro (~240 ou ~470 km), e as últimas
  2 h a andar.

## Análise do Claude

Como o conselheiro dos Mercados, uma **tarefa agendada do Claude** segue [`ANALISTA.md`](ANALISTA.md) duas vezes por
dia (07:34 e 17:34): para cada local registado lê a previsão, **vê as imagens de satélite** (de perto, ~280 km
com o ponto ao centro, e largas), lê o **radar no ponto** e os **avisos do utilizador** (o «agora» começa por eles; o erro
de tempo dos modelos vai para a verificação e as lições), verifica a análise anterior contra o que se observou, escreve a análise (título,
agora, hoje, amanhã, próximos dias, tendência, alertas, satélite, incêndios, conselhos, fiabilidade, análise técnica) e
guarda lições sobre o local para as seguintes.

**Os números do Claude (1.21, 1.22).** A análise traz também o prognóstico em números para hoje, amanhã e depois
(máxima, mínima, chuva do dia, rajada máxima). A app junta-os à média ponderada dos modelos, como mais um modelo — a
meias no início; depois, com o peso que cada número ganha na verificação: a tarefa compara os números anteriores do
Claude e o consenso da mesma altura com o que as estações mediram, e quem erra menos pesa mais (20% a 80%,
[`lib/nums.js`](lib/nums.js)). Para o Claude não repetir os modelos, o resumo mostra-lhe o **previsto na véspera vs
observado** dos últimos dias (ex.: máxima 0,8 °C abaixo, chuva observada a 59% da prevista). Nas próximas horas manda
a observação: o ajuste entra aos poucos (5 h) e a máxima ou a mínima que já passaram não se mexem. **Desde a 1.23 a app
mostra só o valor final** — sem a tabela «modelos / Claude / na app» nem marcas nos dias — e o nome «Claude» não aparece
no que as pessoas veem: é «a análise» (escrita por inteligência artificial; o nome está nos créditos, em Ajustes →
Avançado). A análise também não fala de si («os meus números»): fala da previsão. O que vem dela leva um **«IA» pequeno
e subido**, como o º: o nome («Análiseᴵᴬ») e cada valor que ela muda à vista (máxima, mínima, chuva e rajada nos dias e
na folha do dia); a nota dos dias explica-o.

**Mais e melhores dados (1.24).** Os pluviómetros avariados ficam de fora: cada estação IPMA até 40 km é comparada,
dia a dia e nas mesmas horas, com as vizinhas (ex.: Guimarães deu 2,6 mm com 29 mm à volta) e a chuva dela deixa de contar
no observado, na aprendizagem e no «agora». O histórico das estações passa a 60 dias e a 10 estações por local, e a
tarefa verifica os últimos 14 dias (a app, 7). A análise vai buscar a Proteção Civil diretamente ao fogos.pt (que recusa o
conector e limita pedidos sem chave: até 3 tentativas). O conector espera no máximo 17 s pelo Open-Meteo e, se a fonte
falhar ou demorar, serve a última resposta boa (até 6 h). A análise devolve também `dados`: notas técnicas sobre o que
faltou ou parece errado, que voltam na corrida seguinte e só o dono vê.

**Probabilidade de chuva calibrada (1.22).** Medido contra 5 estações do IPMA e os aeroportos do Porto, Lisboa e Faro
(11/2026): com a regra «um modelo dá ≥ 0,1 mm, logo chove», os modelos tinham chuva em 1,6 a 3,3 vezes mais horas do que
as observadas, e quando a app dizia 96% chovia em 59% das horas. Agora cada modelo vota pela quantidade que dá
(0,1 mm/h → 25%, 0,3 → 40%, 1 → 65%, 3 ou mais → 90%): quando a app diz 65%, chove em 65% das horas. O ícone de chuva
de uma hora aparece a partir de 45%; entre 35% e 45% fica «possível» (chuvisco ou aguaceiros fracos).

A análise é **sobre o ponto exato**: o resumo que o Claude recebe começa por `## O ponto` (coordenadas, altitude, relevo,
o ponto do IPMA e as estações com distância, rumo e altitude) e pela tabela hora a hora das próximas 12 h ali; as regras
pedem o que acontece no ponto, em mm, km/h e °C, com os sistemas regionais só como causa («a banda de chuva a 80 km a
sudoeste deve chegar ao ponto por volta das 21h») e os efeitos do relevo (vale: geada, nevoeiro, inversões; topo:
vento). O `publicar.mjs` recusa frases genéricas sobre o distrito ou a região.

Na app a análise diária está **desligada por omissão**: o cartão «Análise» de um local sem análise oferece
**Ativar a análise diária do Claude para este local**. Cada pessoa acompanha **as análises que quiser** (sem limite desde a 1.29 / conector 1.14; eram 2): as suas ou
as partilhadas na mesma cidade, e a análise de um local só aparece a quem o acompanha (nunca a de outras pessoas por estar
perto). Com as 2 em uso, ligar uma 3.ª abre a folha **«Trocar uma análise»**: uma sua muda para o sítio novo, com a última
análise e as lições; uma partilhada deixa-se. Se o telemóvel não abrir a app durante **14 dias**, o local fica em pausa (não é
analisado) e volta quando a app for aberta. No máximo **15 locais** por corrida; os do dono nunca ficam de fora. O cartão e
o separador Análise dizem para que ponto é («Para Santo Tirso · 41,3354, −8,4745 · a 0,1 km do ponto selecionado»); a mais
de 2 km avisam e oferecem **Mudar a análise diária para este ponto** (o local muda de sítio e fica com a última análise e
as lições).

Opcional — análise imediata para qualquer local, pela API do Claude (paga à parte):

```bash
cd meteo/proxy && npx wrangler secret put ANTHROPIC_API_KEY
```

Ou no painel da Cloudflare: *Workers & Pages → meteo → Settings → Variables and Secrets → Add → Secret*.

O código do dono (para o painel "Utilização" e para gerir os locais de todos) é outro segredo, longo e ao acaso:

```bash
openssl rand -hex 16                               # gera um código
cd meteo/proxy && npx wrangler secret put OWNER_CODE
```

Sem ele a app funciona na mesma, mas ninguém é o dono (os locais de antes, sem dono, ficam à espera dele).

## A análise na hora: ao abrir a app (1.25)

Decisão do dono (14/11/2026): **sem horas marcadas**. Quando alguém abre a app e a análise do seu local tem **mais de
6 h**, o conector chama a tarefa da análise pelo gatilho «API» (como o Maestro da app Música); fica pronta em ~7 min,
para a vez seguinte (com a app aberta, ela volta a buscá-la aos 8 min). «Analisar agora» também a chama. Se ninguém abrir
a app, não se gasta nada. A notificação das 19:00 usa a última análise se tiver menos de 30 h; senão pede para abrir a
app. Cada corrida gasta da subscrição do Claude e **aproveita-se**: **uma de cada vez** (15 min) — os pedidos que chegam
entretanto vão juntos na seguinte —, uma análise por local para todos os que lá estão, e nada se repete com menos de 6 h.
Desde o conector 1.14 (decisão do dono, 23/11) **sem máximo por hora ou por dia** (eram 4 e 12); cada pedido tem no máximo
2 chamadas (para uma tarefa avariada não gastar sem fim). O texto da chamada é fixo (só os ids dos locais); um pedido que
fique para trás é chamado pela vigia do cron.

**Uma análise com mais de um dia não se mostra** (1.30, pedido do dono): nem o cartão do Agora; na Análise só se diz que
vem a nova. Aparece quando chega uma nova (em Sampriz via-se a de há 6 dias, «a atualizar…»).

**Quem se juntou a um local também a pede** (conector 1.13.2): antes só a pessoa do local (ou o dono, nos seus) a pedia
ao abrir — os 6 telemóveis juntos a Sampriz viram a de 16/11 até 23/11. Quem não é o dono segue a «análise dos outros» (ligada desde 23/11):
ligada = com mais de 6 h; 1× por dia = só se a última for de outro dia; desligada = nunca. O dono, nos seus locais, pede
sempre que tenha mais de 6 h.
Os locais dos outros seguem a «Análise dos outros» (desligada: nunca; 1× por dia: no máximo uma por dia).

**Para ligar** (uma vez; o token nunca passa pelo código nem pelas conversas):

1. Em `claude.ai/code/routines`, abre a tarefa **«Meteo — análise do Claude»** → **Edit** → na linha **Trigger** carrega
   em **+** → **API** → **Generate token**. Copia o endereço («Fire URL») e o token (só aparece uma vez).
2. No painel do Cloudflare: **Workers** → `meteo` → **Settings** → **Variables and Secrets** → junta dois, do tipo
   **Secret**: `METEO_FIRE_URL` (o endereço) e `METEO_TOKEN` (o token). Têm de ser **Secret**: como texto simples, a publicação
   seguinte do conector apagava-os (aconteceu a 14/11 com o endereço; desde então `keep_vars = true` no `wrangler.toml`).
3. Abre a app: em Análise passa a dizer «ao abrir a app, se tiver mais de 6 h». Depois tiram-se as horas marcadas da
   tarefa (até lá continuam, para nunca ficar sem análise).

Para desligar, apaga os dois segredos (ou o token, na página da tarefa): volta às horas marcadas.

## Histórico em SQL (conector 1.10)

O KV guarda só a **última** análise de cada local: é a cache que a app lê (e o arquivo `analysis:<id>:<data-hora>`
dura 30 dias). Para ver a evolução, tudo fica também numa base SQL **D1** da Cloudflare, `meteo-historico` (binding
`HIST` do Worker; esquema em [`proxy/historico.sql`](proxy/historico.sql), plano gratuito: 5 GB, 100 mil escritas por dia):

| Tabela | O que guarda | Quem grava |
|---|---|---|
| `analises` | cada análise publicada (título, resumo, pesos e o documento inteiro) | `publicar.mjs` (tarefa) e o Worker (análise com chave da API) |
| `numeros` | o que cada análise deu para cada dia (máx., mín., chuva, rajada), com o prazo e o consenso dos modelos da mesma corrida | idem |
| `observado` | o que as estações mediram em cada dia acabado (mediana e quantas) e o que o consenso dava na véspera | `dados.mjs` (cada corrida regrava os últimos dias) |
| vista `acertos` | previsto × observado: o erro da análise e o do consenso, por dia e prazo | — |

- **Caixa de correio (conector 1.11):** a D1 é também onde o Worker vai buscar a última análise de cada local. A tarefa
  grava lá primeiro; só se a D1 falhar grava no KV (`analysis:<id>` e o arquivo de 30 dias), e o Worker, a notificação
  e a tarefa ficam com a mais recente das duas. Menos escritas no KV (o limite grátis de 1000/dia é para as três apps)
  e a análise aparece logo (o KV podia levar até ~1 min).
- As tarefas podem fazer perguntas ao histórico (só leitura): `node historico/consultar.mjs meteo "SELECT …"` (ver
  ANALISTA.md, no máximo 3 por corrida).
- A tarefa escreve pela mesma API da Cloudflare que usa para o KV (`d1Run` em `analista/comum.mjs`; o token é o injetado).
- `GET /api/history?place=<id>&days=30` (o telemóvel do local e o dono) — ver [docs/API.md](docs/API.md).
- `node meteo/analista/historico.mjs` mostra o que lá está; `--recuperar` copia o que ainda está no KV; `--observado`
  grava já os dias observados (sem esperar pela próxima análise). A 16/11 recuperaram-se 36 análises (desde 06/11).
- Consultas à mão: `cd meteo/proxy && npx wrangler d1 execute meteo-historico --remote --command "SELECT * FROM acertos WHERE local = 'santo-tirso'"`.

## «Não chove» contra a previsão (1.26 / conector 1.12)

Quando dizes «Não chove» (em «Está a chover?») e a previsão dava chuva — ou dizes que chove e ela não dava:
- **Porque dizia chuva:** a app abre uma folha com o que a previsão dizia agora, se os modelos estavam de acordo, o
  que o radar via (no ponto e à volta, 5/15/30/60 km), o que as estações mediram na última hora e o veredicto (falso
  alarme, a chuva passou ao lado, ou chuva fraca que não chegou). `lib/avisos.js` → `explainReport`.
- **Aprendizagem:** a previsão volta a fazer-se logo com o aviso; as horas contam contra os modelos que davam chuva
  (pesam menos na chuva deste local; o aviso conta 2× uma estação, como antes).
- **O próprio local:** cada aviso leva o que a previsão dizia na hora (`prev`: pop, mm/h, radar, código). Com 2 ou mais
  «Não chove» em 30 dias quando se previa chuva, e em pelo menos metade dessas vezes, a chuva fraca (< 1 mm/h) das
  próximas 48 h passa a contar menos aqui: −8% a −40%, conforme a proporção e o número de avisos (`rainCalib`,
  `applyRainCalib`; a chuva a sério e o agora com chuva no radar ficam). Aparece em Aprendizagem → Chuva.
- **Análise:** o resumo mostra o que a previsão dizia em cada aviso e marca os que a contradizem; o analista explica-os
  em `verificacao` e escreve uma lição se se repetem.
- **Histórico:** cada aviso fica na D1 (`avisos`: hora, tipo, o que a previsão dizia e `contradiz`).

## Os meus locais (1.15)

Tocar no nome do local (no topo) abre **Os meus locais**: os locais guardados (até 12) e os que o Claude analisa todos os
dias, marcados com **✦**; o local que estás a ver aparece realçado. Um local pesquisado (ex.: Mindelo) fica logo guardado;
✕ tira-o. No topo, por baixo do nome, «✦ análise diária» diz quando o local que estás a ver tem análise diária (ligar
ou desligar: separador Análise → «Análise diária para este local»; o dono não tem limite de locais).

## Mar (1.14)

Num ponto na costa ou numa praia (célula de mar da Open-Meteo Marine a ≤ 12 km), o separador **Agora** mostra o cartão
**Mar**: a **temperatura da água** (muito fria · fria · fresca · agradável · amena · quente), as **ondas** (altura, período e
de onde vêm, com o estado do mar como nos avisos do IPMA) e o **UV** de hoje; em «Próximos dias», a água e as ondas dos 7
dias seguintes. No interior não aparece. Fonte: `marine-api.open-meteo.com` (pelo conector, cache de 1 h); `lib/marine.js`.

## O tempo a mexer (1.9)

O cartão **Agora** tem um céu animado por trás da temperatura (`sky.js`): chuva a cair (mais gotas com mais chuva, mais
inclinada com mais vento), neve, nuvens a passar (mais depressa com vento), o brilho do sol ou da lua, estrelas, nevoeiro e
relâmpagos. Os **ícones grandes** (Agora, folha do dia) também mexem: os raios do sol rodam, as gotas e os flocos caem, o
raio pisca. Só CSS (transform e opacity), parado quando o cartão sai do ecrã; os ícones pequenos das listas e dos gráficos
ficam quietos. Desliga-se em **Ajustes → Avançado → Preferências → Animações**, e respeita «Reduzir movimento» do sistema.

**A chuva das próximas 2 horas em Onda** (1.10): o gráfico é um campo da Onda, como o protótipo da Mercados
(`onda/docs/CAMPOS.md`): `onda/chuva.onda` → WebAssembly (11 KB, `node meteo/onda/build.mjs` gera `onda/chuva-wasm.js`), e
`chuva.js` copia os píxeis para um canvas por baixo do SVG das horas. As barras enchem-se como água, com a superfície a
ondular, e a chuva cai lá para dentro: mais gotas e mais depressa quanto mais chove. 60 imagens/s; pára fora do ecrã.
Com as animações desligadas (ou sem WebAssembly), as barras SVG de sempre.

**O «agora» sem atraso** (1.32, pedido do dono: «está a chover muito, parece 5 ou 10 min atrasado»): cada passo de 15 min
é o quarto de hora que acaba à sua hora (como no Open-Meteo). Os passos começam no quarto de hora em curso (antes, no que
tinha acabado); o gráfico escreve a hora em que cada um começa (o 1.º diz «agora»; ao tocar, «01:00–01:15»); as horas em
que a chuva começa ou pára são o início do quarto de hora. Com chuva no radar, o «agora» (texto e cartão) é o mais forte
entre a imagem — que tem sempre uns minutos — e o quarto de hora em curso (o radar deslocado até agora e os modelos): em
Santo Tirso, a 25/11 às 01:00, a imagem dava 0,3 mm/h e já chovia forte (10 mm/h no quarto de hora em curso).

**Nunca presa num dia antigo** (1.32.1, pedido do dono: «está preso no domingo e já é quarta»): se o local mudava a meio de uma
atualização (por exemplo, o GPS), a app ficava «a atualizar» para sempre e não voltava a ir buscar a previsão enquanto não fosse
fechada (no iPhone fica dias em memória). Agora cada atualização tem um número e a última manda; um pedido preso há mais de 90 s
não impede outro. Uma previsão guardada de outro dia já não se mostra como «Hoje»: ao abrir, ou ao voltar à app, vai logo
buscar a nova; só sem rede volta a antiga, com «Sem ligação · dados de sex 6 15:45» e os dias com o nome (nunca «Hoje»).

**Ao abrir, logo na hora em curso** (1.32.2, pedido do dono: «quero entrar e ter sempre a hora atualizada»): uma app web
não se atualiza com a app fechada no iPhone (o Safari não deixa), por isso a previsão nova pede-se ao abrir e demora 3–6 s.
Nesse intervalo, a guardada (se tiver mais de 20 min) já aparece avançada: o «agora» passa para a hora em curso (valores da
previsão horária), as horas que passaram saem do gráfico, o radar fica só com os passos que vêm e a observação antiga não
se mostra. Nunca se guarda assim; quando chega a nova, troca.
**Os dois gráficos da chuva dizem o mesmo** (1.31, pedido do dono): as horas do «Próximas horas» que as «Próximas 2
horas» cobrem somam os passos de 15 min (radar e modelos, ou o aviso de quem lá está) — antes a mesma hora dava 0,6 mm
em 15 min (~2,4 mm/h) num e 3,6 mm no outro. Cada valor é o do período que acaba à sua hora (como no Open-Meteo); a parte
da hora que os passos não cobrem fica com os modelos, o «até» acompanha e a probabilidade é a dos passos
(`alignHourly` em `lib/engine.js`, também depois do aviso).

## O dia e a noite (1.28)

**Ajustes → Cores**: Automático (segue o iPhone: claro de dia e escuro à noite, se o iPhone estiver assim), Dia (claro) e
Noite (escuro); o **botão das cores**, no topo do Agora (abaixo da faixa das horas, ao meio do título), mostra as cores em
uso — o sol de dia, a lua à noite, com um «A» pequeno em Automático (1.28.2) — e cada toque passa ao modo seguinte
(automático → dia → noite), com o aviso «Cores: …» (1.28.1, como nos Mercados 4.38.3).
Como nos Mercados (4.33–4.38): a barra das horas do iPhone vai com as cores — «default» (horas a escuro) de dia e
«black-translucent» (horas a branco, por cima do preto) à noite. O iPhone só a lê ao abrir a página: o `index.html` acerta-a
antes de pintar (lê `meteo:v1`) e, na app instalada, mudar volta a abrir a página. A faixa das horas é preta à noite e
branca de dia (1.28.1); só com o iPhone em escuro e a app de dia (se ficar a barra da noite, horas a branco) fica preta. De dia o céu do Agora usa as peças em CSS com cores para o
claro (o céu da Onda é luz sobre o preto e fica para a noite) e os ícones grandes têm nuvens e lua mais escuras. O teste da
interface mede o contraste de dia em todos os separadores e na folha de um dia (nenhum texto abaixo de 3:1).

## Simples (1.7)

Como a app da Trade Republic: o essencial à vista e o resto em «Ver mais», que fica aberto enquanto a app está aberta.
- **Agora**: a temperatura, o que vem nas próximas 2 horas, os avisos que contam e o Claude com «Amanhã» (e o que
  vestir). Depois as próximas horas e os próximos 5 dias. O radar, as estações e o relevo ficam em «Detalhes» e os
  indicadores em «Indicadores». O gráfico das 2 horas só aparece com chuva a caminho.
- **Análise**: o essencial do Claude (resumo, alertas, amanhã, o que vestir); o resto em «Ver a análise completa». As
  fontes lado a lado, a fiabilidade, a aprendizagem, as observações e os modelos ficam em «Detalhes técnicos».
- **Ajustes**: Local, Notificações, Análise diária, Cores, Partilhar, Este telemóvel; o conector, o código do dono, a letra,
  o estado das fontes e as licenças em «Avançado».

## Quem usa a app (1.6.1, 1.8.2)

Cada telemóvel tem um **código curto** (os primeiros 6 caracteres do seu id aleatório, ex.: `a1b2c3`) e um **nome**
(obrigatório desde a 1.8.2; Ajustes → Este telemóvel; até 40 caracteres), com o aviso de que só o dono o vê. **Abrir a
app (ou o site no browser) não regista nada**: o telemóvel só fica registado no conector quando a pessoa diz o nome, o que
a app pede antes de ligar a análise diária, as notificações ou dar um aviso.

**Uma análise por cidade** (1.8.2, 1.15.1): o dono tem quantos locais quiser com análise diária; se o dono liga uma cidade
que outro telemóvel já analisa (≤ 5 km), não se cria outra — o local passa a ser do dono e o outro continua a vê-lo. Se já há uma análise diária a 5 km ou menos (de preferência a do dono), o telemóvel
novo junta-se a ela em vez de criar outra — vê essa análise (sem as coordenadas exatas), pode receber as notificações
dela e dar avisos para ela, mas não a muda de sítio; desligar é só sair. Cada pessoa acompanha as análises que quiser (1.29: sem limite). No painel **Utilização** o dono vê a lista: nome ou código, quando abriu a app, os locais com análise diária (só o
nome) e se tem notificações. A localização de quem usa a app não é registada.

## Notificações do fim do dia (1.6)

Em **Ajustes → Notificações**: «Resumo ao fim do dia», **às 19:00 por omissão** (a hora escolhe-se de 15 em 15 min, das
16:00 às 23:45). Traz a análise do Claude das **17:34** para o teu local: **como vai estar amanhã e o que vestir** (de manhã,
à tarde e à noite). **Ao domingo** (desligável) a notificação é **a semana que vem**. «Enviar uma agora» mostra já como fica.
Na própria análise há também as secções «O que vestir amanhã» e «A semana em resumo».
**Vários locais (1.27):** com mais de uma análise, escolhe-se em cada local se entra («Sim»/«Não»): um, os dois ou nenhum
(nenhum desliga as notificações). Chegam **juntos numa só notificação**, à mesma hora: os nomes no título («Amanhã: Porto e
Santo Tirso») e uma linha por local; um local sem análise recente diz que ainda não chegou. O dono escolhe até 4.
Desligar a análise de um local tira-o das notificações.
**Tocar na notificação** abre a Análise com tudo à vista (ao domingo, já na semana). No iPhone a app pode ficar visível
antes de o pedido do toque chegar; por isso a app espera por ele uns segundos (1.8.1).

- Precisa da análise diária ligada para o local (é dela que vem o texto).
- No iPhone só funciona com a app **instalada no ecrã principal** (iOS 16.4 ou mais recente): Partilhar → «Adicionar ao
  ecrã principal», abrir a Meteo de lá e ligar em Ajustes. No Android e no computador, no browser ou instalada.
- Como funciona: o browser cria uma assinatura Web Push para o conector (chave pública VAPID do conector); o conector
  acorda de 15 em 15 min (Cron Trigger da Cloudflare), vê quem chegou à hora (no fuso do telemóvel) e envia a
  notificação **cifrada para o telemóvel** (RFC 8291: a Apple, a Google ou a Mozilla só a entregam, não a leem). As chaves
  VAPID são criadas no primeiro uso e ficam no KV do conector — nada para configurar.

## Partilhar

Em **Ajustes → Partilhar a Meteo** a app abre a partilha do telemóvel (ou copia o texto) com uma frase sobre a app, o
endereço e como a instalar:

- **iPhone**: abrir **https://nelsonsous.github.io/escolaplay/meteo/** no **Safari** → **Partilhar** → **«Adicionar ao ecrã
  principal»**.
- **Android**: abrir no **Chrome** → **⋮** → **«Instalar app»**.

É grátis, sem conta e sem publicidade. Cada instalação ganha uma identidade anónima (um id e um segredo ao acaso, só no
telemóvel); quem a recebe tem tudo, menos a análise do Claude, que é opcional e liga para os locais que quiser.

**O dono** (eu) escreve o código uma vez em cada telemóvel seu, em **Ajustes → Conector de dados → «Sou o dono desta
app»** (no iPhone é o único caminho para a app do ecrã principal, que não partilha a memória com o Safari), ou abre
`https://nelsonsous.github.io/escolaplay/meteo/?dono=<código>` no browser — o código fica só nesse telemóvel e sai logo do
endereço (`?dono=` vazio ou «Esquecer o código» esquece-o). O código é o segredo `OWNER_CODE` do
conector (ver abaixo; nunca no repositório). O dono não tem limite de locais, vê os de todos (dos outros só o nome e a zona,
~1 km, nunca o ponto exato), pode desligá-los, e tem **Ajustes → Utilização**: telemóveis que abriram a app hoje, em 7 e em
30 dias; locais (os seus e os dos outros, em uso, em pausa, desligados — dos outros só o nome); análises do Claude por dia
nos últimos 7 dias (agendadas, imediatas, e quantas para os outros); e **Análise dos outros: ligada / só 1× por dia (07:34)
/ desligada**, para cortar as análises dos outros se for preciso.

## Conector

Como nos Mercados, a app é estática (GitHub Pages) e o que o browser não pode ler diretamente (METAR, NASA FIRMS,
fogos.pt, imagens EUMETSAT) passa por um Cloudflare Worker próprio, grátis, na pasta `proxy/` — que também guarda os
telemóveis (só o hash do segredo de cada um, e o dia em que abriu a app pela última vez), os locais (criar, mudar de ponto,
desligar), os avisos do utilizador («Está a chover?», os últimos 50 de cada local ou telemóvel, 30 dias), as análises do
Claude e os contadores do dia (KV). Grava pouco (o plano gratuito dá 1000 gravações por dia): cada telemóvel no máximo 1×
por dia. O radar (RainViewer) é lido diretamente pela app (CORS aberto). Já está publicado em
`https://meteo.mercados-proxy.workers.dev` e a app usa-o por omissão; para usar outro: **Ajustes → Conector de dados**,
ou abrir a app com `…/meteo/?proxy=https://…`.

```bash
cd meteo/proxy
npm install
npx wrangler deploy
```

## Como está feito

- `index.html`, `meteo.css`, `meteo.js` (+ módulos) — a PWA, sem dependências.
- `lib/` — o **motor**: junta as fontes e calcula tudo. Corre no telemóvel e na tarefa agendada (o plano gratuito
  da Cloudflare só dá 10 ms de CPU por pedido, por isso o Worker não faz contas). `lib/radar.js` lê o radar (cores →
  dBZ → mm/h, deslocamento, chegada); `lib/png.js` descodifica as imagens no Node (no browser, o canvas);
  `lib/places.js` diz de quem é cada local, quando fica em pausa e que locais entram em cada corrida (conector e tarefa).
- `proxy/` — o conector (Worker). `analista/` — scripts da tarefa agendada (`dados.mjs` recolhe, `publicar.mjs`
  valida e grava). `docs/API.md` — formato de todas as respostas.
- `tests/` — motor com dados reais de Lisboa (e o relevo real de Santo Tirso, Beja, Covilhã, Pinhão…), o radar com
  imagens sintéticas e 13 imagens reais de Santo Tirso, rotas do conector (identidade, dono, privacidade, pausa,
  contadores), a escolha dos locais de cada corrida e a app no Chromium com a rede simulada:

```bash
node --test meteo/tests/*.test.mjs
```

## Fontes e licenças

Dados de previsão: [Open-Meteo](https://open-meteo.com) (CC BY 4.0), com modelos do ECMWF, DWD, Météo-France,
Met Office, NOAA, ECCC, JMA e CMA, e a previsão oficial do [IPMA](https://api.ipma.pt) por concelho. Observações e
avisos: IPMA e NOAA Aviation Weather Center (METAR). Radar: [RainViewer](https://www.rainviewer.com) (API pública,
uso pessoal com atribuição). Altitudes: Open-Meteo (Copernicus DEM). Focos de calor: NASA FIRMS. Ocorrências: ANEPC via [fogos.pt](https://fogos.pt). Imagens: EUMETSAT.
Nomes de locais: OpenStreetMap/Nominatim.

> A previsão é automática e pode falhar; em situações de risco seguem-se sempre os avisos do IPMA e da Proteção Civil.
