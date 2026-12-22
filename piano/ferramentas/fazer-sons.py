#!/usr/bin/env python3
"""Monta piano/Piano/Sons/Instrumentos.sf2, o banco de sons da app.

- Programa 0, «Piano de concerto»: Salamander Grand Piano V3 (Alexander Holm, CC BY 3.0),
  uma camada de velocidade (v10), em mono a 32 kHz, cortada e com fade (mais longa nos graves).
- Os outros programas: instrumentos escolhidos do GeneralUser GS v1.471 (S. Christian Collins),
  copiados tal como estão (zonas, geradores, modulares e amostras).

Uso (precisa do ffmpeg e do numpy):
    npm pack generaluser @audio-samples/piano-velocity10   # numa pasta à parte
    python3 fazer-sons.py <GeneralUser.sf2> <pasta com os .ogg da Salamander> <saída.sf2>
"""
import re
import struct
import subprocess
import sys
from pathlib import Path

import numpy as np

# programa no banco da app -> (nome, programa no GeneralUser ou None para a Salamander)
ESCOLHA = [
    (0, "Piano de concerto", None),
    (1, "Piano de cauda", 0),
    (4, "Piano eletrico", 4),
    (6, "Cravo", 6),
    (11, "Vibrafone", 11),
    (16, "Orgao eletrico", 16),
    (19, "Orgao de igreja", 19),
    (24, "Guitarra classica", 24),
    (46, "Harpa", 46),
    (48, "Cordas", 48),
]

TAXA = 32000


# ---------- leitura do SF2 ----------

def blocos(b, off, fim):
    while off + 8 <= fim:
        cid = b[off:off + 4].decode("latin1")
        tam = struct.unpack("<I", b[off + 4:off + 8])[0]
        yield cid, off + 8, tam
        off += 8 + tam + (tam & 1)


def ler_sf2(caminho):
    b = Path(caminho).read_bytes()
    assert b[:4] == b"RIFF" and b[8:12] == b"sfbk", "não é um SF2"
    listas = {}
    for cid, o, s in blocos(b, 12, len(b)):
        if cid == "LIST":
            listas[b[o:o + 4].decode()] = (o + 4, o + s)
    smpl = None
    for cid, o, s in blocos(b, *listas["sdta"]):
        if cid == "smpl":
            smpl = b[o:o + s]
    pd = {cid: b[o:o + s] for cid, o, s in blocos(b, *listas["pdta"])}

    def recs(nome, fmt):
        t = struct.calcsize(fmt)
        d = pd[nome]
        return [struct.unpack(fmt, d[i:i + t]) for i in range(0, len(d), t)]

    return dict(
        smpl=smpl,
        phdr=recs("phdr", "<20sHHHIII"), pbag=recs("pbag", "<HH"), pmod=recs("pmod", "<HHhHH"), pgen=recs("pgen", "<HH"),
        inst=recs("inst", "<20sH"), ibag=recs("ibag", "<HH"), imod=recs("imod", "<HHhHH"), igen=recs("igen", "<HH"),
        shdr=recs("shdr", "<20sIIIIIBbHH"),
    )


def zonas(bag, mods, gens, inicio, fim):
    res = []
    for z in range(inicio, fim):
        g = [tuple(x) for x in gens[bag[z][0]:bag[z + 1][0]]]
        m = [tuple(x) for x in mods[bag[z][1]:bag[z + 1][1]]]
        res.append((g, m))
    return res


def nome(raw):
    return raw.split(b"\0")[0].decode("latin1")


# ---------- modelo ----------

class Banco:
    def __init__(self):
        self.amostras = []      # dict(nome, dados int16, taxa, laco_ini, laco_fim, raiz, correcao, tipo, par)
        self.instrumentos = []  # (nome, [(gens, mods)])  sampleID já com o índice novo
        self.presets = []       # (nome, programa, [(gens, mods)])  instrumento já com o índice novo


def copiar_preset(banco, sf, prog_origem, prog_destino, nome_destino):
    p = next(i for i, h in enumerate(sf["phdr"][:-1]) if h[1] == prog_origem and h[2] == 0)
    mapa_inst, mapa_amostra = {}, {}

    def amostra(i):
        if i in mapa_amostra:
            return mapa_amostra[i]
        h = sf["shdr"][i]
        ini, fim, li, lf = h[1], h[2], h[3], h[4]
        dados = np.frombuffer(sf["smpl"][ini * 2:fim * 2], dtype="<i2").copy()
        novo = len(banco.amostras)
        mapa_amostra[i] = novo
        banco.amostras.append(dict(nome=nome(h[0]), dados=dados, taxa=h[5], laco_ini=li - ini, laco_fim=lf - ini,
                                   raiz=h[6], correcao=h[7], tipo=h[9], par=None, par_origem=h[8]))
        if h[9] in (2, 4, 8):  # estéreo: traz o par
            banco.amostras[novo]["par"] = amostra(h[8])
        return novo

    def instrumento(i):
        if i in mapa_inst:
            return mapa_inst[i]
        zs = []
        for g, m in zonas(sf["ibag"], sf["imod"], sf["igen"], sf["inst"][i][1], sf["inst"][i + 1][1]):
            g = [(op, amostra(v) if op == 53 else v) for op, v in g]
            zs.append((g, m))
        mapa_inst[i] = len(banco.instrumentos)
        banco.instrumentos.append((nome(sf["inst"][i][0]), zs))
        return mapa_inst[i]

    zs = []
    for g, m in zonas(sf["pbag"], sf["pmod"], sf["pgen"], sf["phdr"][p][3], sf["phdr"][p + 1][3]):
        g = [(op, instrumento(v) if op == 41 else v) for op, v in g]
        zs.append((g, m))
    banco.presets.append((nome_destino, prog_destino, zs))


NOTAS = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def tom(nome_ficheiro):
    m = re.match(r"([A-G])(#?)(\d)v\d+\.ogg$", nome_ficheiro)
    return 12 * (int(m.group(3)) + 1) + NOTAS[m.group(1)] + (1 if m.group(2) else 0)


def salamander(banco, pasta, programa, nome_preset):
    ficheiros = sorted(Path(pasta).glob("*.ogg"), key=lambda f: tom(f.name))
    tons = [tom(f.name) for f in ficheiros]
    brutos = []
    for f, t in zip(ficheiros, tons):
        pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ac", "1", "-ar", str(TAXA), "-f", "s16le", "-"],
                             check=True, capture_output=True).stdout
        x = np.frombuffer(pcm, dtype="<i2").astype(np.float64)
        # tira o silêncio do início (deixa 2 ms)
        limiar = 0.02 * np.max(np.abs(x))
        ini = max(0, int(np.argmax(np.abs(x) > limiar)) - int(0.002 * TAXA))
        x = x[ini:]
        # duração: 7 s no Lá0, 2,5 s no Dó8
        dur = 7.0 - (t - 21) * (4.5 / 87)
        n = min(len(x), int(dur * TAXA))
        x = x[:n].copy()
        fade = int(n * 0.35)
        x[n - fade:] *= 0.5 * (1 + np.cos(np.linspace(0, np.pi, fade)))
        brutos.append(x)
    pico = max(np.max(np.abs(x)) for x in brutos)
    ganho = 0.89 * 32767 / pico
    zs = []
    for k, (x, t) in enumerate(zip(brutos, tons)):
        dados = np.clip(np.round(x * ganho), -32768, 32767).astype("<i2")
        idx = len(banco.amostras)
        banco.amostras.append(dict(nome=f"Salamander {t}", dados=dados, taxa=TAXA, laco_ini=8, laco_fim=len(dados) - 8,
                                   raiz=t, correcao=0, tipo=1, par=None))
        lo = 21 if k == 0 else t - 1
        hi = 108 if k == len(tons) - 1 else t + 1
        gens = [(43, lo | (hi << 8)), (58, t), (38, (-1200) & 0xFFFF), (54, 0), (53, idx)]
        zs.append((gens, []))
    inst = len(banco.instrumentos)
    banco.instrumentos.append(("Salamander Grand", zs))
    banco.presets.append((nome_preset, programa, [([(41, inst)], [])]))


# ---------- escrita ----------

def bloco(cid, dados):
    pad = b"\0" if len(dados) & 1 else b""
    return cid.encode() + struct.pack("<I", len(dados)) + dados + pad


def lista(tipo, conteudo):
    return bloco("LIST", tipo.encode() + conteudo)


def texto(s):
    d = s.encode("latin1") + b"\0"
    return d + (b"\0" if len(d) & 1 else b"")


def nome20(s):
    return s.encode("latin1")[:19].ljust(20, b"\0")


def escrever(banco, caminho):
    info = bloco("ifil", struct.pack("<HH", 2, 1)) + bloco("isng", texto("EMU8000")) + \
        bloco("INAM", texto("Piano - instrumentos")) + \
        bloco("ICMT", texto("Salamander Grand Piano V3 (Alexander Holm, CC BY 3.0); GeneralUser GS v1.471 (S. Christian Collins)"))

    smpl = bytearray()
    shdr = b""
    for a in banco.amostras:
        ini = len(smpl) // 2
        smpl += a["dados"].astype("<i2").tobytes()
        fim = len(smpl) // 2
        smpl += b"\0" * (46 * 2)
        par = a["par"] if a["par"] is not None else 0
        tipo = a["tipo"] if a["par"] is not None or a["tipo"] == 1 else 1
        li = ini + max(0, min(a["laco_ini"], fim - ini))
        lf = ini + max(0, min(a["laco_fim"], fim - ini))
        shdr += struct.pack("<20sIIIIIBbHH", nome20(a["nome"]), ini, fim, li, lf, a["taxa"], a["raiz"], a["correcao"], par, tipo)
    shdr += struct.pack("<20sIIIIIBbHH", nome20("EOS"), 0, 0, 0, 0, 0, 0, 0, 0, 0)
    sdta = bloco("smpl", bytes(smpl))

    def tabelas(itens, cab, fecho):
        hdr, bag, mod, gen = b"", b"", b"", b""
        nb = ng = nm = 0
        for item in itens:
            hdr += cab(item, nb)
            for g, m in item[-1]:
                bag += struct.pack("<HH", ng, nm)
                for op, v in g:
                    gen += struct.pack("<HH", op, v & 0xFFFF)
                    ng += 1
                for x in m:
                    mod += struct.pack("<HHhHH", *x)
                    nm += 1
                nb += 1
        hdr += fecho(nb)
        bag += struct.pack("<HH", ng, nm)
        mod += struct.pack("<HHhHH", 0, 0, 0, 0, 0)
        gen += struct.pack("<HH", 0, 0)
        return hdr, bag, mod, gen

    ihdr, ibag, imod, igen = tabelas(banco.instrumentos, lambda it, nb: struct.pack("<20sH", nome20(it[0]), nb),
                                     lambda nb: struct.pack("<20sH", nome20("EOI"), nb))
    presets = sorted(banco.presets, key=lambda p: p[1])
    phdr, pbag, pmod, pgen = tabelas(presets, lambda it, nb: struct.pack("<20sHHHIII", nome20(it[0]), it[1], 0, nb, 0, 0, 0),
                                     lambda nb: struct.pack("<20sHHHIII", nome20("EOP"), 0, 0, nb, 0, 0, 0))
    pdta = bloco("phdr", phdr) + bloco("pbag", pbag) + bloco("pmod", pmod) + bloco("pgen", pgen) + \
        bloco("inst", ihdr) + bloco("ibag", ibag) + bloco("imod", imod) + bloco("igen", igen) + bloco("shdr", shdr)
    corpo = b"sfbk" + lista("INFO", info) + lista("sdta", sdta) + lista("pdta", pdta)
    Path(caminho).write_bytes(b"RIFF" + struct.pack("<I", len(corpo)) + corpo)


def main():
    gu, pasta, saida = sys.argv[1:4]
    sf = ler_sf2(gu)
    banco = Banco()
    for prog, nome_p, origem in ESCOLHA:
        if origem is None:
            salamander(banco, pasta, prog, nome_p)
        else:
            copiar_preset(banco, sf, origem, prog, nome_p)
    escrever(banco, saida)
    total = sum(len(a["dados"]) for a in banco.amostras) * 2
    print(f"{saida}: {len(banco.presets)} instrumentos, {len(banco.amostras)} amostras, {total / 1e6:.1f} MB de som")


if __name__ == "__main__":
    main()
