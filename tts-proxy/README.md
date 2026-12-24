# Voz do EscolaPlay

Um Cloudflare Worker que recebe uma frase da app e devolve-a lida por uma voz neuronal, com o instante em que começa cada palavra. O iPhone e o iPad só tocam o som.

As vozes são do serviço oficial **Azure AI Speech**: em português de Portugal, a Raquel e o Duarte; em inglês, a Sonia e o Ryan; em francês, a Denise e o Henri. Se o servidor faltar, a app lê com a voz do aparelho. Enquanto ele não existir ou não tiver a chave, a app nem conta com ele; quando estiver pronto, a Raquel e o Duarte aparecem sozinhos no perfil, sem ser preciso publicar a app outra vez.

## Ligar (uma vez)

1. **Azure.** Em [portal.azure.com](https://portal.azure.com), «Create a resource», procura **Speech** e cria-o com a região **West Europe** e o plano **Free F0**. Depois, em «Keys and Endpoint», copia a **KEY 1**.
2. **Cloudflare.** Em «Workers & Pages», abre `escolaplay-tts`, «Settings», «Variables and Secrets», «Add». Tipo **Secret**, nome `AZURE_KEY`, cola a chave e carrega em «Deploy».
3. Abre o endereço do Worker no navegador. Tem de dizer «Está pronta» e deixa ouvir as vozes.

Se o recurso for de outra região, junta também a variável `AZURE_REGION` (por exemplo, `francecentral`).

A chave só existe no Cloudflare. Não a escrevas em nenhum ficheiro: este repositório é público.

## Publicar o Worker

```bash
cd tts-proxy
npx wrangler deploy
```

O wrangler cria o arquivo de frases (KV `GUARDA`) na primeira vez. O endereço que ele mostrar tem de ser o que está em `CASA`, no ficheiro `app/nucleo/viva.js`.

## Limites

| | Grátis | O que acontece no fim |
|---|---|---|
| Azure, plano F0 | 500 000 letras por mês e 20 pedidos por minuto | recusa o pedido e não cobra; a app lê com a voz do aparelho |
| Cloudflare Workers | 100 000 pedidos por dia | recusa até ao dia seguinte |
| Cloudflare KV | 1000 gravações por dia e 1 GB | a frase é lida na mesma, só não fica guardada |

Cada frase vai ao Azure uma vez. Depois vem do arquivo do Worker, que a guarda 60 dias, e, a partir da segunda vez no mesmo aparelho, do próprio aparelho, mesmo sem internet. Todos os textos da app somam cerca de 900 000 letras.

## O que passa por aqui

Só os textos da própria app. O nome das crianças, o que escrevem e o que gravam nunca saem do aparelho: um bloco que tenha um nome de perfil, ou um texto escrito na app, é lido pela voz do aparelho (`resguarda` e `data-meu`, em `app/nucleo/voz.js`).

O Worker só responde a pedidos vindos do endereço da app e recusa os outros.

## Pedido

```
GET /?voice=pt-PT-RaquelNeural&text=Olá
GET /?voice=pt-PT-RaquelNeural&text=O verbo&voice=fr-FR-DeniseNeural&text=manger&rate=-30%
```

Devolve `audio/mpeg` e o cabeçalho `X-Palavras`: `[[posição no texto, início em ms], …, [-1, fim em ms]]`. Até 900 letras e 40 bocados por pedido.

Testes: `node --test testes/servidor-voz.test.mjs`.
