# Estúdio de imagens

Todas as imagens 3D da app são feitas aqui, em código, com o Blender como módulo de Python (`bpy`).

- `brinquedos.py`: materiais, luzes, câmara e peças simples (estilo de brinquedo de vinil).
- `pecas.py`: peças maiores (globo, templo, frasco, vulcão, balança…).
- `personagens.py`: o Pip e os avatares → `media/personagens/`.
- `capas.py`: uma capa por unidade e o ícone → `media/capas/`.
- `terra.json`: contornos dos continentes (Natural Earth, domínio público).

```
uv pip install bpy pillow
export FONTES=<pasta com grandstander.ttf, bricolage-grotesque.ttf, atkinson-hyperlegible-next.ttf>
export TERRA=estudio/terra.json
python -I estudio/capas.py --rascunho 7/cn/sismos   # rascunho pequeno em $SAIDA
python -I estudio/capas.py 7/cn/                    # versão final de uma disciplina
```
