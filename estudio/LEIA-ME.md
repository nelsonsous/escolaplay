# Estúdio de imagens

Todas as imagens 3D da app são feitas aqui, em código, com o Blender como módulo de Python (`bpy`).

- `brinquedos.py`: materiais, luzes, câmara e peças simples (estilo de brinquedo de vinil).
- `pecas.py`: peças maiores (globo, templo, frasco, vulcão, balança…).
- `personagens.py`: o Pip e os avatares → `media/personagens/`.
- `capas.py`: uma capa por unidade e o ícone → `media/capas/`.
- `figuras.py` e `fig_*.py`: as figuras das lições e dos exercícios, com as partes marcadas em 3D → `media/figuras/`, `media/objetos/` e `partes/`. Ver `GUIA-FIGURAS.md`. `lados.json`: de que lado fica cada nome.
- `mundos.py`: a ilha e os planetas do mapa → `media/mundos/`. `exporta.py`: as peças dos mundos para o 3D da app.
- `medalhas.py`, `jogos.py`, `pip.py`: medalhas, imagens dos jogos e o Pip dos filmes.
- `filmes/`: os vídeos, cena a cena. Ver `filmes/GUIA.md`; filmam-se com `node ferramentas/filmar.mjs`.
- `zero_simples.py`: tira o traço ao zero da letra Atkinson (no 3.º ano confunde-se com o 8).
- `terra.json`: contornos dos continentes (Natural Earth, domínio público).

```
uv pip install bpy pillow
export FONTES=<pasta com grandstander.ttf, bricolage-grotesque.ttf, atkinson-hyperlegible-next.ttf>
export TERRA=estudio/terra.json
python -I estudio/capas.py --rascunho 7/cn/sismos   # rascunho pequeno em $SAIDA
python -I estudio/capas.py 7/cn/                    # versão final de uma disciplina
```
