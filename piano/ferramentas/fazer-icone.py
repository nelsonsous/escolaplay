#!/usr/bin/env python3
"""Desenha o ícone da app (1024×1024): a clave de sol da Bravura sobre um gradiente, por cima de um teclado.

Uso: python3 fazer-icone.py <Bravura.otf> <saída.png>   (precisa do Pillow)
"""
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

N = 1024


def gradiente(c1, c2):
    img = Image.new("RGB", (N, N))
    px = img.load()
    for y in range(N):
        for x in range(N):
            t = (x * 0.35 + y * 0.65) / N
            px[x, y] = tuple(int(a + (b - a) * t) for a, b in zip(c1, c2))
    return img


def main():
    fonte, saida = sys.argv[1], sys.argv[2]
    img = gradiente((38, 44, 120), (112, 70, 220)).convert("RGBA")

    # brilho suave no canto de cima
    luz = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    ImageDraw.Draw(luz).ellipse([-300, -420, 820, 520], fill=(255, 255, 255, 46))
    img = Image.alpha_composite(img, luz.filter(ImageFilter.GaussianBlur(120)))

    # o teclado em baixo
    teclas = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    d = ImageDraw.Draw(teclas)
    topo, fundo = 690, 1024
    n = 7
    w = N / n
    for i in range(n):
        x0 = i * w
        d.rounded_rectangle([x0 + 7, topo, x0 + w - 7, fundo + 40], radius=26, fill=(250, 248, 241, 255))
    for i in (0, 1, 3, 4, 5):
        cx = (i + 1) * w
        d.rounded_rectangle([cx - w * 0.29, topo, cx + w * 0.29, topo + (fundo - topo) * 0.58], radius=16, fill=(24, 24, 34, 255))
    # o feltro
    d.rectangle([0, topo - 10, N, topo + 2], fill=(120, 24, 32, 255))
    sombra = teclas.filter(ImageFilter.GaussianBlur(18))
    img = Image.alpha_composite(img, Image.eval(sombra, lambda v: v // 3))
    img = Image.alpha_composite(img, teclas)

    # a clave de sol (SMuFL U+E050), creme, com sombra
    # a clave cabe entre y=70 e y=650 (acima do teclado), centrada
    f = ImageFont.truetype(fonte, 340)
    clave = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    ImageDraw.Draw(clave).text((N * 0.5, 500), "\ue050", font=f, fill=(255, 246, 225, 255), anchor="ms")
    caixa = clave.getbbox()
    if caixa:
        dx = int(N / 2 - (caixa[0] + caixa[2]) / 2)
        dy = int(360 - (caixa[1] + caixa[3]) / 2)
        clave = clave.transform(clave.size, Image.AFFINE, (1, 0, -dx, 0, 1, -dy))
    sombra = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    sombra.paste((10, 8, 40, 140), mask=clave.split()[3])
    sombra = sombra.transform(sombra.size, Image.AFFINE, (1, 0, -10, 0, 1, -16)).filter(ImageFilter.GaussianBlur(14))
    img = Image.alpha_composite(img, sombra)
    img = Image.alpha_composite(img, clave)

    img.convert("RGB").save(saida)
    print(saida, img.size)


if __name__ == "__main__":
    main()
