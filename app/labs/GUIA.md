# Laboratórios 3D: como se fazem

Um laboratório é um ficheiro `app/labs/<id>.js`. Abre-se em `#/lab/<disciplina>/<unidade>`. Serve crianças do 3.º ano (8 anos) e do 7.º ano (12 anos), em iPhone e iPad.

## Formato

```js
import { em, grupo, caixa, esfera } from '../tres/pecas3.js';
export default {
  async criar(P, ui, { ano, disc, unidade }) {
    // P = palco 3D, ui = comandos do painel de baixo
    return {
      desafios: [ // 3 ou 4, do mais fácil ao mais difícil; o último pode ser livre («Escolhe tu…»)
        { texto: 'O que fazer, numa ou duas frases.', prepara() {}, feito: () => true /* verificado 5 vezes por segundo */, depois: 'O que se descobriu e porquê.', resolve() {} },
        { texto: 'Uma pergunta sobre o que se vê?', pergunta: true, ops: ['a', 'b', 'c'], certa: 1, depois: 'Explicação.', prepara() {} },
      ],
      destruir() {}, // só se houver temporizadores ou trabalho em curso
    };
  },
};
```
- `resolve()` só existe para os testes: faz, com as funções internas do laboratório, o que a criança faria, até `feito()` dar verdadeiro. Pode ser assíncrono. É obrigatório nos desafios sem `pergunta`.
- `prepara()` põe o estado inicial desse desafio. Mexer livremente no laboratório nunca pode rebentar nada.
- `aofim()` (opcional) corre quando o desafio é ganho: serve para a cena mostrar o que se acabou de aprender (acabar a experiência, pôr os nomes).
- Se o mesmo laboratório serve várias unidades, usa `ano`/`unidade` para escolher os desafios.
- O `depois` de cada desafio fica na lista «O que já descobriste»: escreve-o como uma frase que se perceba sozinha.

## Palco `P` (ver `app/tres/palco.js`)
`P.fundo(corCima, corBaixo)` · `P.chao(cor, raio, {a})` · `P.sombra(y)` · `P.poe(obj…)` · `P.tira(obj)` · `P.olha({ para:[x,y,z], cabe:[largura,altura], az, el, elMin, elMax, azMin, azMax, zoom:[min,max], roda }, ms)`: `cabe` é o que TEM de caber no ecrã, em unidades 3D, à distância de `para` · `P.luz({ de, forca, cor, ceu, ambiente })` · `P.anima(ms, k=>…, curva)` e `P.vai(obj, { pos, rot:[graus], esc, salto }, ms, curva)` devolvem promessas (curvas: linear, suave, sai, entra, mola, salta) · `P.nasce(obj, ms, atraso)` · `P.cada((dt, t) => …)` devolve a função que desliga · `P.rotulo('texto **md**', objOuVector3, { cls:'forte', dy, dx, raio })` (`dy`/`dx` em unidades 3D; `raio` põe o nome logo por baixo de uma bola desse tamanho) → `.poe(texto)`, `.ve(bool)`, `.tira()` · `P.toca(objs, (obj, ponto, acerto) => …)` · `P.arrasta(objs, { plano:'chao'|'frente'|T.Plane, levanta, pode, ini, move(obj, p), fim(obj, p, semMexer) })` · `P.som('pop'|'solta'|'certo'|'quase'|'errado'|'estrela'|'escolhe'|'salto')` · `P.T` = Three.js · `P.cena`, `P.camara`.

## Comandos `ui` (painel de baixo)
`ui.botoes([{ t, i:'icone', rot:'rótulo se só tiver ícone', on, f(el) }])` · `ui.escolha({ t, ops:[[id, 'texto'],…], valor, f(id) })` → `.poe(id)` · `ui.regua({ t, min, max, passo, valor, f(v), fmt:v=>'texto' })` → `.poe(v)` · `ui.info('texto')` → `.poe(texto)` (uma ou duas linhas) · `ui.grafico(…).guia(id, {x} ou {y, esq:true}, 'texto')` (linha tracejada; `esq` escreve à esquerda, para o ponto não tapar) · `ui.grafico({ x:[min,max,'rótulo',passo], y:[…], alt })` → `.linha(id,pts,'k1')`, `.barras(id,[[x,v]],larg,'k1')`, `.ponto(id,x,y,'k2','texto')`, `.guia(id,{x}|{y},'texto')`, `.nota`, `.tira(id)` (ver `app/ui/grafico.js`).
Ícones: ver os nomes em `app/ui/icones.js`. O painel ocupa no máximo metade do ecrã do iPhone: no máximo **info + 1 linha de botões + 2 réguas** (ou gráfico + 1 ou 2 comandos).

## Peças (ver `app/tres/pecas3.js`)
`mat vidro em grupo caixa esfera cilindro cone toro capsula torno forma tubo texto placa podio seta apontaPara arvore nuvem casa prato bolacha pino boneco estrela COR`. Eixo Y para cima. `cilindro`, `cone`, `torno` e `texto` têm a base em y=0; `caixa` e `esfera` estão centradas. Lupa que mostra de perto o que se passa: `app/labs/pecas-lupa.js` (`lupa(P)` → `.dentro`, `.fundo`; `cortaNaLupa(material)`). Mapa-múndi: `app/tres/terra.js` (`terra()`, `noGlobo(lon,lat,r)`, `doGlobo(v)`, `emTerra(lon,lat)`).
Outras ajudas:
- `app/tres/terreno.js`: `terreno({ x, z | redondo, f, pinta, base, camadas })` (bloco de terra com relevo e camadas nos lados; `.refaz(f)`, `.curvas({passo,larg})` desenha as curvas de nível, `.corta(y)`), `ruido`, `fbm`, `monte`, `comVale`, `curva`, `fita` (rio, estrada ou lava que corre sobre o terreno), `mar` (água com espuma na costa).
- `app/tres/jorro.js`: `jorro(P, { n, r, c, taxa, nasce(p), passo(p,dt) })`: fumo, cinza, gotas, faíscas, grãos.
- `app/tres/dado.js`: `dado({ l, c, faces })` e `rola(P, dado, valor, { de, para })`.
- Sons além dos do palco: `estrondo agua sopro chia tic bate madeira metal sobe desce`.
- Voz: `import { fala } from '../nucleo/voz.js'`; `fala('The bed is in the bedroom.', 'en')` (línguas `pt`, `en`, `fr`).
- O texto do ecrã lê-se em Markdown simples: `**forte**`, `*itálico*`. Frações: `{3/4}`.

Uma peça de que só tu precisas fica no ficheiro do teu laboratório; se servir a vários dos teus, põe-na em `app/labs/pecas-<tema>.js`. **Não alteres** `app/tres/*`, `app/ui/*`, `app/ecras/*`, `app/estilo.css` nem laboratórios que não sejam teus: se encontrares um erro nesses ficheiros, diz-me no relatório.

Exemplos para copiar o estilo: `vulcao.js` (terreno, partículas, réguas, câmara que se afasta), `balanca.js` (tocar em peças, física simples), `partilha.js` (arrastar), `interior.js` (planeta, cortes, etiquetas).

## Aspeto
- Brinquedo de vinil: formas redondas, cores vivas da paleta `COR`, fundo claro em degradé da cor da disciplina, chão redondo. A referência é a capa da unidade, `media/capas/<ano>-<disc>-<unidade>.webp`: o laboratório deve parecer-se com ela.
- Encher o quadro: o assunto ocupa 70 a 90 % da largura no iPhone (390×844). Nada importante tapado pela barra de cima, pelo painel ou por etiquetas.
- Detalhe que conte: árvores, nuvens, ondas, fumo, olhos nas personagens. Sem objetos soltos sem função.
- Movimento com sentido (o que se mexe explica qualquer coisa). Com `calmo()` as animações já encurtam.
- Letras 3D com `texto()`; frases com `P.rotulo` (no máximo 5 ou 6 etiquetas ao mesmo tempo, sem se sobreporem).

## Rigor e linguagem
- Português de Portugal, sem erros, com os termos da lição (`conteudo/<ano>/<disc>/<unidade>.js`): lê-a antes. Números, nomes, ordens e sentidos têm de estar certos e bater com a lição. O que estiver fora de escala diz-se («aumentado para se ver»).
- Cumpre o que a lição promete no cartão `t: 'explora'` dessa unidade.
- 3.º ano: frases curtas (até 15 palavras), concretas, sem pressa nem contagem de tempo. 7.º ano: tom direto, com o porquê.
- Minúsculas, sem adjetivos vazios, sem travessões longos (usa dois pontos, vírgula ou parênteses). Tratar por tu, sem marcar género.
- Uma tentativa falhada nunca é castigada; explica-se.

## Desempenho (iPhone)
Até 150 000 triângulos e 150 objetos desenhados. Para mais de 40 peças iguais usa `T.InstancedMesh`. Sem `transmission`. Texturas até 2048. Não criar geometrias em cada imagem sem as libertar (`dispose`).

## Ver e testar
```bash
S=/tmp/claude-0/s/282028898008/scratchpad
$S/prev/t.sh lab.mjs 3 mat/dividir 390x844 "espera:1200 || foto || arrasta:L.bols[0],L.pratos[1] || espera:800 || foto"
$S/prev/t.sh resolve.mjs 3 mat/dividir     # percorre todos os desafios com resolve() e responde às perguntas
```
Usa sempre `t.sh` (deixa correr no máximo 3 navegadores na máquina toda). O servidor em `localhost:8123` já está ligado. As fotografias ficam em `$S/fotos/<ano>-lab-<unidade>-<largura>-<n>.jpg`. O desenho no teste é lento (sem placa gráfica): para ver um instante exato de uma animação, avança tu as imagens: `js:for(let i=0;i<60;i++)P.quadro(1/30,i/30)`. No código dos passos, `L` é o que `criar` devolveu (podes acrescentar-lhe propriedades úteis), `P` o palco (`e.P3`) e `e` o ecrã. Vê também em iPad deitado (`1180x820`).
