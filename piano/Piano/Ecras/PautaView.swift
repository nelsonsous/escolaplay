import SwiftUI
import PianoCore

/// As peças fixas de uma pauta (linhas, claves, armação, compasso, cabeças simples), em glifos da Bravura.
struct DesenhoPauta {
    /// Pontos por espaço da pauta.
    let s: CGFloat
    var tinta: Color = Tema.tintaPauta
    let glifos = Glifos.partilhados

    func y(_ degrau: Double, _ base: CGFloat) -> CGFloat { base - CGFloat(degrau) * s / 2 }

    func linhas(_ ctx: GraphicsContext, base: CGFloat, de x0: CGFloat, ate x1: CGFloat) {
        var p = Path()
        for d in stride(from: 0.0, through: 8, by: 2) {
            let yy = y(d, base)
            p.addRect(CGRect(x: x0, y: yy - SMuFL.espessuraLinha * s / 2, width: x1 - x0, height: SMuFL.espessuraLinha * s))
        }
        ctx.fill(p, with: .color(tinta.opacity(0.75)))
    }

    func clave(_ ctx: GraphicsContext, _ clave: Clave, base: CGFloat, x: CGFloat) {
        if clave == .sol {
            glifos.desenhar(SMuFL.claveSol, ctx, em: CGPoint(x: x, y: y(2, base)), s: s, cor: tinta)
        } else {
            glifos.desenhar(SMuFL.claveFa, ctx, em: CGPoint(x: x, y: y(6, base)), s: s, cor: tinta)
        }
    }

    /// Desenha a armação e devolve a largura usada.
    @discardableResult
    func armacao(_ ctx: GraphicsContext, _ armacao: Int, clave: Clave, base: CGFloat, x: CGFloat) -> CGFloat {
        let itens = Pauta.armacao(armacao, clave: clave)
        for (k, item) in itens.enumerated() {
            glifos.desenhar(SMuFL.acidente(item.acidente), ctx, em: CGPoint(x: x + CGFloat(k) * s * 1.0, y: y(Double(item.degrau), base)),
                            s: s, cor: tinta)
        }
        return CGFloat(itens.count) * s * 1.0
    }

    /// Desenha a fórmula de compasso e devolve a largura.
    @discardableResult
    func compasso(_ ctx: GraphicsContext, _ c: Compasso, base: CGFloat, x: CGFloat) -> CGFloat {
        func numero(_ n: Int, _ degrau: Double) -> CGFloat {
            let algarismos = String(n).compactMap(\.wholeNumberValue)
            let largura = CGFloat(algarismos.count) * 1.8 * s
            for (k, a) in algarismos.enumerated() {
                glifos.desenhar(SMuFL.compasso(a), ctx, em: CGPoint(x: x + CGFloat(k) * 1.8 * s, y: y(degrau, base)), s: s, cor: tinta)
            }
            return largura
        }
        return max(numero(c.numerador, 6), numero(c.denominador, 2))
    }

    func linhasSuplementares(_ ctx: GraphicsContext, degrau: Int, base: CGFloat, x0: CGFloat, x1: CGFloat, cor: Color) {
        var p = Path()
        let espessura = SMuFL.espessuraSuplementar * s
        if degrau <= -2 {
            for d in stride(from: -2, through: degrau, by: -2) {
                p.addRect(CGRect(x: x0, y: y(Double(d), base) - espessura / 2, width: x1 - x0, height: espessura))
            }
        } else if degrau >= 10 {
            for d in stride(from: 10, through: degrau, by: 2) {
                p.addRect(CGRect(x: x0, y: y(Double(d), base) - espessura / 2, width: x1 - x0, height: espessura))
            }
        }
        ctx.fill(p, with: .color(cor))
    }

    /// Uma semibreve (treinos e tocar livre), com acidente e linhas suplementares.
    func semibreve(_ ctx: GraphicsContext, _ pos: PosicaoPauta, base: CGFloat, centro: CGFloat, cor: Color, deslocada: Bool = false) {
        let w = SMuFL.larguraSemibreve * s
        let x0 = centro - w / 2 + (deslocada ? w : 0)
        linhasSuplementares(ctx, degrau: pos.degrau, base: base, x0: x0 - SMuFL.extensaoSuplementar * s,
                            x1: x0 + w + SMuFL.extensaoSuplementar * s, cor: tinta)
        glifos.desenhar(SMuFL.cabecaSemibreve, ctx, em: CGPoint(x: x0, y: y(Double(pos.degrau), base)), s: s, cor: cor)
        if let a = pos.acidente {
            glifos.desenhar(SMuFL.acidente(a), ctx, em: CGPoint(x: centro - w / 2 - (0.25 + SMuFL.largura(a)) * s, y: y(Double(pos.degrau), base)),
                            s: s, cor: cor)
        }
    }
}

/// A geometria da pauta a correr: o espaço, as pautas, a parte fixa e o eixo do tempo.
struct GeometriaPauta {
    let s: CGFloat
    /// (mão, clave, y da linha de baixo)
    let pautas: [(mao: Mao, clave: Clave, base: CGFloat)]
    let esquerda: CGFloat
    let cursorX: CGFloat
    let px: CGFloat
    let batida: Double

    init(tamanho: CGSize, peca: Peca, gravura: Gravura, batida: Double) {
        let maos = Mao.allCases.filter { peca.maos.contains($0) }
        let duas = maos.count == 2
        let altura: CGFloat = duas ? 22.5 : 13.5
        let s = max(6, min(15, tamanho.height / altura))
        self.s = s
        let topo = (tamanho.height - altura * s) / 2
        if duas {
            pautas = [(.direita, .sol, topo + 8.5 * s), (.esquerda, .fa, topo + 17.5 * s)]
        } else {
            let m = maos.first ?? .direita
            pautas = [(m, gravura.claves[m] ?? Pauta.clave(para: m), topo + 8.5 * s)]
        }
        let digitos = CGFloat(max(String(peca.compasso.numerador).count, String(peca.compasso.denominador).count))
        esquerda = s * (duas ? 1.6 : 0.6) + s * 3.4 + CGFloat(abs(peca.armacao)) * s + s * (1.8 * digitos + 1.2)
        cursorX = esquerda + (tamanho.width - esquerda) * 0.24
        let menor = max(peca.notas.map(\.duracao).min() ?? 1, 0.125)
        px = min(s * 12, max(s * 7, s * 2.6 / CGFloat(menor)))
        self.batida = batida
    }

    func y(_ degrau: Double, _ base: CGFloat) -> CGFloat { base - CGFloat(degrau) * s / 2 }
    /// O centro de uma cabeça na batida `b`.
    func x(_ b: Double) -> CGFloat { cursorX + CGFloat(b - batida) * px }
    func base(_ m: Mao) -> CGFloat? { pautas.first { $0.mao == m }?.base ?? pautas.first?.base }
    var topo: CGFloat { (pautas.first?.base ?? 0) - 4 * s }
    var fundo: CGFloat { pautas.last?.base ?? 0 }
}

/// O intervalo de índices de uma lista ordenada cujo valor está em [lo, hi].
func faixa<T>(_ lista: [T], _ chave: (T) -> Double, _ lo: Double, _ hi: Double) -> Range<Int> {
    var a = 0, b = lista.count
    while a < b {
        let m = (a + b) / 2
        if chave(lista[m]) < lo { a = m + 1 } else { b = m }
    }
    var fim = a
    while fim < lista.count && chave(lista[fim]) <= hi { fim += 1 }
    return a..<fim
}

/// A pauta a andar: as notas passam pelo cursor. Desenha a `Gravura` da sessão, só o que está à vista.
struct PautaView: View {
    let sessao: Sessao
    let batida: Double
    var nomes: Nomes = .latinos
    var mostrarNomes = true
    var mostrarDedos = true

    var body: some View {
        let _ = sessao.versao
        Canvas { ctx, tam in desenhar(ctx, tam) }
            .background(Tema.papel)
            .accessibilityLabel("Pauta de \(sessao.peca.titulo)")
    }

    private func cor(_ c: CorNota) -> Color {
        switch c {
        case .normal: return Tema.tintaPauta
        case .proxima: return Tema.azul
        case .certa: return Tema.verde
        case .falhada: return Tema.vermelho
        case .inativa: return Tema.tintaPauta.opacity(0.28)
        }
    }

    private func desenhar(_ ctx: GraphicsContext, _ tam: CGSize) {
        let peca = sessao.peca
        let g = sessao.gravura
        let geo = GeometriaPauta(tamanho: tam, peca: peca, gravura: g, batida: batida)
        let s = geo.s
        let d = DesenhoPauta(s: s)
        let glifos = Glifos.partilhados
        let w = SMuFL.larguraCabeca * s
        let haste = SMuFL.espessuraHaste * s
        let lo = batida + Double((geo.esquerda - geo.cursorX) / geo.px) - 2
        let hi = batida + Double((tam.width - geo.cursorX) / geo.px) + 1
        let inativa = Tema.tintaPauta.opacity(0.28)
        func corMao(_ m: Mao) -> Color { sessao.maos.contains(m) ? Tema.tintaPauta : inativa }

        // linhas da pauta
        for p in geo.pautas { d.linhas(ctx, base: p.base, de: 0, ate: tam.width) }

        // a faixa do cursor
        let faixaCursor = CGRect(x: geo.cursorX - 0.9 * s, y: geo.topo - 3 * s, width: 1.8 * s, height: geo.fundo - geo.topo + 6 * s)
        ctx.fill(Path(roundedRect: faixaCursor, cornerRadius: 0.9 * s), with: .color(Tema.azul.opacity(0.09)))

        // barras de compasso e números
        let compassos = g.compassos
        for (k, c) in compassos.enumerated() where k > 0 {
            let bx = geo.x(c.batida) - 1.6 * s
            guard bx > geo.esquerda, bx < tam.width else { continue }
            ctx.fill(Path(CGRect(x: bx - 0.08 * s, y: geo.topo, width: 0.16 * s, height: geo.fundo - geo.topo)),
                     with: .color(Tema.tintaPauta.opacity(0.7)))
            do {
                ctx.draw(Text("\(c.numero)").font(.system(size: s * 1.05, weight: .medium).italic()).foregroundColor(.secondary),
                         at: CGPoint(x: bx + 0.2 * s, y: geo.topo - 1.4 * s), anchor: .bottomLeading)
            }
        }
        // barra final dupla
        let fx = geo.x(g.fim) - 0.6 * s
        if fx > geo.esquerda && fx < tam.width + s {
            ctx.fill(Path(CGRect(x: fx - 1.1 * s, y: geo.topo, width: 0.16 * s, height: geo.fundo - geo.topo)), with: .color(Tema.tintaPauta))
            ctx.fill(Path(CGRect(x: fx - 0.5 * s, y: geo.topo, width: 0.5 * s, height: geo.fundo - geo.topo)), with: .color(Tema.tintaPauta))
        }

        // pausas
        for i in faixa(g.pausas, \.batida, lo, hi) {
            let p = g.pausas[i]
            guard let base = geo.base(p.mao) else { continue }
            let c = corMao(p.mao)
            if p.compassoInteiro {
                let fimC = compassos.first(where: { $0.batida > p.batida + 1e-9 })?.batida ?? g.fim
                let cx = (geo.x(p.batida) + geo.x(fimC)) / 2 - 1.6 * s
                glifos.desenhar(SMuFL.pausaSemibreve, ctx, em: CGPoint(x: cx - 0.56 * s, y: d.y(6, base)), s: s, cor: c)
            } else {
                let degrau: Double = p.figura.tipo == .semibreve ? 6 : 4
                let px0 = geo.x(p.batida) - 0.55 * s
                glifos.desenhar(SMuFL.pausa(p.figura.tipo), ctx, em: CGPoint(x: px0, y: d.y(degrau, base)), s: s, cor: c)
                if p.figura.pontuada {
                    glifos.desenhar(SMuFL.ponto, ctx, em: CGPoint(x: px0 + 1.45 * s, y: d.y(5, base)), s: s, cor: c)
                }
            }
        }

        // ligaduras
        for i in faixa(g.ligaduras, \.batidaInicio, lo - 4, hi) {
            let l = g.ligaduras[i]
            guard let base = geo.base(l.mao) else { continue }
            let x1 = geo.x(l.batidaInicio) + w / 2 + 0.15 * s
            let x2 = max(geo.x(l.batidaFim) - w / 2 - 0.15 * s, x1 + s)
            let sinal: CGFloat = l.acima ? -1 : 1
            let y0 = d.y(Double(l.degrau), base) + sinal * 0.65 * s
            let altura = min(1.3 * s, 0.22 * (x2 - x1)) + 0.35 * s
            var p = Path()
            p.move(to: CGPoint(x: x1, y: y0))
            p.addCurve(to: CGPoint(x: x2, y: y0), control1: CGPoint(x: x1 + (x2 - x1) * 0.25, y: y0 + sinal * altura),
                       control2: CGPoint(x: x1 + (x2 - x1) * 0.75, y: y0 + sinal * altura))
            let interior = altura - 0.24 * s
            p.addCurve(to: CGPoint(x: x1, y: y0), control1: CGPoint(x: x1 + (x2 - x1) * 0.75, y: y0 + sinal * interior),
                       control2: CGPoint(x: x1 + (x2 - x1) * 0.25, y: y0 + sinal * interior))
            p.closeSubpath()
            ctx.fill(p, with: .color(cor(sessao.cor(l.nota))))
        }

        // cabeças (com auras, linhas suplementares, acidentes e pontos)
        let cabecas = faixa(g.cabecas, \.batida, lo, hi)
        for i in cabecas {
            let c = g.cabecas[i]
            guard let base = geo.base(c.mao) else { continue }
            let estado = sessao.cor(c.nota)
            let corCabeca = cor(estado)
            let largura = c.tipo == .semibreve ? SMuFL.larguraSemibreve * s : w
            var x0 = geo.x(c.batida) - largura / 2
            if c.deslocada {
                if c.tipo == .semibreve || c.sobe { x0 += largura - (c.tipo == .semibreve ? 0 : haste) } else { x0 -= largura - haste }
            }
            let yy = d.y(Double(c.degrau), base)
            if estado == .proxima {
                ctx.fill(Path(ellipseIn: CGRect(x: x0 - 0.45 * s, y: yy - 0.95 * s, width: largura + 0.9 * s, height: 1.9 * s)),
                         with: .color(Tema.azul.opacity(0.18)))
            }
            d.linhasSuplementares(ctx, degrau: c.degrau, base: base, x0: x0 - SMuFL.extensaoSuplementar * s,
                                  x1: x0 + largura + SMuFL.extensaoSuplementar * s, cor: corMao(c.mao))
            let codigo = c.tipo == .semibreve ? SMuFL.cabecaSemibreve : c.tipo == .minima ? SMuFL.cabecaMinima : SMuFL.cabecaCheia
            glifos.desenhar(codigo, ctx, em: CGPoint(x: x0, y: yy), s: s, cor: corCabeca)
            if let a = c.acidente {
                // num acorde com a haste para baixo e uma segunda, há cabeças à esquerda: o acidente afasta-se delas
                var recuo: CGFloat = 0
                if !c.sobe && c.tipo != .semibreve {
                    for j in max(0, i - 8)..<min(g.cabecas.count, i + 9) {
                        let o = g.cabecas[j]
                        if o.batida == c.batida && o.mao == c.mao && o.deslocada { recuo = w - haste; break }
                    }
                }
                let ax = geo.x(c.batida) - w / 2 - (0.22 + SMuFL.largura(a)) * s - CGFloat(c.colunaAcidente) * 1.15 * s - recuo
                glifos.desenhar(SMuFL.acidente(a), ctx, em: CGPoint(x: ax, y: yy), s: s, cor: corCabeca)
            }
            if c.pontos > 0 {
                let px0 = geo.x(c.batida) + largura / 2 + 0.3 * s + (c.deslocada && c.sobe ? largura - haste : 0)
                glifos.desenhar(SMuFL.ponto, ctx, em: CGPoint(x: px0, y: d.y(Double(c.degrauPonto), base)), s: s, cor: corCabeca)
            }
        }

        // hastes e bandeiras
        for i in faixa(g.hastes, \.batida, lo, hi) {
            let h = g.hastes[i]
            guard let base = geo.base(h.mao) else { continue }
            let c = corMao(h.mao)
            let hx = h.sobe ? geo.x(h.batida) + w / 2 - haste : geo.x(h.batida) - w / 2
            let y0 = d.y(h.de, base) + (h.sobe ? -SMuFL.ancoraHaste * s : SMuFL.ancoraHaste * s)
            let y1 = d.y(h.ate, base)
            ctx.fill(Path(CGRect(x: hx, y: min(y0, y1), width: haste, height: abs(y1 - y0))), with: .color(c))
            if h.bandeiras > 0 {
                let codigo = (h.sobe ? SMuFL.bandeirasCima : SMuFL.bandeirasBaixo)[min(h.bandeiras, 3) - 1]
                glifos.desenhar(codigo, ctx, em: CGPoint(x: hx, y: y1), s: s, cor: c)
            }
        }

        // barras de colcheias
        for i in faixa(g.barras, \.batidaInicio, lo - 2, hi) {
            let b = g.barras[i]
            guard let base = geo.base(b.mao) else { continue }
            func hx(_ bt: Double) -> CGFloat { b.sobe ? geo.x(bt) + w / 2 - haste / 2 : geo.x(bt) - w / 2 + haste / 2 }
            var x1 = hx(b.batidaInicio) - haste / 2
            var x2 = hx(b.batidaFim) + haste / 2
            var y1 = d.y(b.degrauInicio, base)
            var y2 = d.y(b.degrauFim, base)
            if b.gancho != 0 {
                let gx = hx(b.batidaInicio)
                if b.gancho > 0 { x1 = gx - haste / 2; x2 = gx + 1.1 * s } else { x1 = gx - 1.1 * s; x2 = gx + haste / 2 }
                y2 = y1
            }
            if x2 < x1 { swap(&x1, &x2); swap(&y1, &y2) }
            let espessura = SMuFL.espessuraBarra * s * (b.sobe ? 1 : -1)
            var p = Path()
            p.move(to: CGPoint(x: x1, y: y1))
            p.addLine(to: CGPoint(x: x2, y: y2))
            p.addLine(to: CGPoint(x: x2, y: y2 + espessura))
            p.addLine(to: CGPoint(x: x1, y: y1 + espessura))
            p.closeSubpath()
            ctx.fill(p, with: .color(corMao(b.mao)))
        }

        // dedos e nomes, em faixas próprias
        if mostrarDedos || mostrarNomes {
            var grupos: [String: [Gravura.Cabeca]] = [:]
            var ordem: [String] = []
            for i in cabecas {
                let c = g.cabecas[i]
                guard !c.continuacao else { continue }
                let chave = "\(c.mao.rawValue)@\(c.batida)"
                if grupos[chave] == nil { ordem.append(chave) }
                grupos[chave, default: []].append(c)
            }
            for chave in ordem {
                guard let cs = grupos[chave], let c0 = cs.first, let base = geo.base(c0.mao) else { continue }
                let cx = geo.x(c0.batida)
                let duasPautas = geo.pautas.count == 2
                let emBaixo = c0.mao == .esquerda && duasPautas || geo.pautas.first?.clave == .fa
                let corTexto = sessao.maos.contains(c0.mao) ? Color.secondary : Color.secondary.opacity(0.4)
                if mostrarDedos {
                    let dedos = cs.sorted { $0.degrau > $1.degrau }.compactMap { sessao.peca.notas[$0.nota].dedo }
                    for (k, dd) in dedos.enumerated() {
                        let yy = emBaixo ? d.y(-3.5, base) + CGFloat(k) * 1.15 * s : d.y(11.5, base) - CGFloat(dedos.count - 1 - k) * 1.15 * s
                        glifos.desenhar(SMuFL.dedo(dd), ctx, em: CGPoint(x: cx - 0.3 * s, y: yy), s: s, cor: corTexto)
                    }
                }
                if mostrarNomes {
                    let texto = cs.sorted { $0.degrau < $1.degrau }
                        .map { Nota.nome(sessao.peca.notas[$0.nota].tom, nomes, bemois: sessao.peca.usaBemois) }
                        .joined(separator: "·")
                    let yy = emBaixo ? d.y(mostrarDedos ? -7 : -4.5, base) : d.y(-4.6, base)
                    ctx.draw(Text(texto).font(.system(size: max(8, s * 0.95), weight: .medium, design: .rounded)).foregroundColor(corTexto),
                             at: CGPoint(x: cx, y: yy), anchor: .center)
                }
            }
        }

        // a parte fixa: claves, armação, compasso e chaveta
        ctx.fill(Path(CGRect(x: 0, y: 0, width: geo.esquerda, height: tam.height)), with: .color(Tema.papel))
        let margem = geo.pautas.count == 2 ? 1.6 * s : 0.6 * s
        for p in geo.pautas {
            d.linhas(ctx, base: p.base, de: margem - 0.5 * s, ate: geo.esquerda + 1)
            d.clave(ctx, p.clave, base: p.base, x: margem)
            let largura = d.armacao(ctx, sessao.peca.armacao, clave: p.clave, base: p.base, x: margem + 3.3 * s)
            d.compasso(ctx, sessao.peca.compasso, base: p.base, x: margem + 3.5 * s + largura + 0.3 * s)
        }
        ctx.fill(Path(CGRect(x: margem - 0.5 * s, y: geo.topo, width: 0.16 * s, height: geo.fundo - geo.topo)), with: .color(Tema.tintaPauta))
        if geo.pautas.count == 2 {
            let altura = (geo.fundo - geo.topo) / s
            glifos.desenhar(SMuFL.chaveta, ctx, em: CGPoint(x: 0.15 * s, y: geo.fundo), s: s, cor: Tema.tintaPauta, altura: altura / 4)
        }
        // sombra suave da parte fixa
        ctx.fill(Path(CGRect(x: geo.esquerda, y: 0, width: 6, height: tam.height)),
                 with: .linearGradient(Gradient(colors: [Color.black.opacity(0.06), .clear]),
                                       startPoint: CGPoint(x: geo.esquerda, y: 0), endPoint: CGPoint(x: geo.esquerda + 6, y: 0)))

        // a linha do cursor por cima
        ctx.fill(Path(CGRect(x: geo.cursorX - 1, y: geo.topo - 3 * s, width: 2, height: geo.fundo - geo.topo + 6 * s)),
                 with: .color(Tema.azul.opacity(0.55)))
    }
}

/// Uma nota sozinha na pauta (treino de leitura) ou as teclas premidas (tocar livre).
struct NotasNaPauta: View {
    var tons: [Int]
    var claves: [Clave]
    var cores: [Color] = []
    var armacao = 0
    /// Uma nota a seguir à outra (em vez de um acorde).
    var emSequencia = false

    var body: some View {
        Canvas { ctx, tam in
            let duas = claves.count == 2
            let s = max(7, min(17, tam.height / (duas ? 21 : 13)))
            let d = DesenhoPauta(s: s)
            let largura = min(tam.width, s * 22)
            let x0 = (tam.width - largura) / 2
            var bases: [(Clave, CGFloat)] = []
            if duas {
                let topo = (tam.height - 21 * s) / 2
                bases = [(.sol, topo + 8.5 * s), (.fa, topo + 17 * s)]
            } else {
                bases = [(claves.first ?? .sol, (tam.height - 13 * s) / 2 + 8.5 * s)]
            }
            for b in bases {
                d.linhas(ctx, base: b.1, de: x0, ate: x0 + largura)
                d.clave(ctx, b.0, base: b.1, x: x0 + s * 0.8)
                d.armacao(ctx, armacao, clave: b.0, base: b.1, x: x0 + s * 4)
            }
            if duas, let primeira = bases.first, let ultima = bases.last {
                ctx.fill(Path(CGRect(x: x0, y: primeira.1 - 4 * s, width: 0.16 * s, height: ultima.1 - primeira.1 + 4 * s)),
                         with: .color(Tema.tintaPauta))
            }
            if emSequencia {
                let inicio = x0 + s * 7.5
                let passo = min(s * 4, (x0 + largura - s * 2 - inicio) / CGFloat(max(tons.count, 1)))
                for (i, t) in tons.enumerated() {
                    let clave: Clave = duas ? (t >= Nota.doCentral ? .sol : .fa) : (claves.first ?? .sol)
                    guard let base = bases.first(where: { $0.0 == clave })?.1 else { continue }
                    let c = cores.indices.contains(i) ? cores[i] : Tema.tintaPauta
                    d.semibreve(ctx, Pauta.posicao(tom: t, clave: clave, armacao: armacao), base: base,
                                centro: inicio + passo * (CGFloat(i) + 0.5), cor: c)
                }
                return
            }
            let centro = x0 + largura * 0.62
            for b in bases {
                let aqui = tons.enumerated().filter { _, t in duas ? ((t >= Nota.doCentral) == (b.0 == .sol)) : true }
                let posicoes = aqui.map { (indice: $0.offset, pos: Pauta.posicao(tom: $0.element, clave: b.0, armacao: armacao)) }
                    .sorted { $0.pos.degrau < $1.pos.degrau }
                var anterior: Int? = nil
                var deslocadaAnterior = false
                for item in posicoes {
                    let segunda = anterior.map { item.pos.degrau - $0 == 1 } ?? false
                    let deslocada = segunda && !deslocadaAnterior
                    let c = cores.indices.contains(item.indice) ? cores[item.indice] : Tema.tintaPauta
                    d.semibreve(ctx, item.pos, base: b.1, centro: centro, cor: c, deslocada: deslocada)
                    anterior = item.pos.degrau
                    deslocadaAnterior = deslocada
                }
            }
        }
        .background(Tema.papel)
    }
}
