import SwiftUI
import PianoCore

/// Desenho da pauta, partilhado pela peça a correr e pelos treinos.
struct DesenhoPauta {
    /// Espaço entre linhas.
    let s: CGFloat

    func y(_ degrau: Int, base: CGFloat) -> CGFloat { base - CGFloat(degrau) * s / 2 }

    func linhas(_ ctx: GraphicsContext, base: CGFloat, de x0: CGFloat, ate x1: CGFloat, cor: Color = .primary) {
        var p = Path()
        for d in stride(from: 0, through: 8, by: 2) {
            let yy = y(d, base: base)
            p.move(to: CGPoint(x: x0, y: yy))
            p.addLine(to: CGPoint(x: x1, y: yy))
        }
        ctx.stroke(p, with: .color(cor.opacity(0.55)), lineWidth: max(0.8, s * 0.09))
    }

    func clave(_ ctx: GraphicsContext, _ clave: Clave, base: CGFloat, x: CGFloat) {
        if clave == .sol {
            ctx.draw(Text("𝄞").font(.system(size: s * 6.6)), at: CGPoint(x: x, y: y(3, base: base) + s * 0.25), anchor: .center)
        } else {
            ctx.draw(Text("𝄢").font(.system(size: s * 3.3)), at: CGPoint(x: x, y: y(5, base: base) + s * 0.15), anchor: .center)
        }
    }

    /// Desenha a armação e devolve a largura usada.
    @discardableResult
    func armacao(_ ctx: GraphicsContext, _ armacao: Int, clave: Clave, base: CGFloat, x: CGFloat) -> CGFloat {
        let itens = Pauta.armacao(armacao, clave: clave)
        for (k, item) in itens.enumerated() {
            ctx.draw(Text(item.acidente.simbolo).font(.system(size: s * 2)),
                     at: CGPoint(x: x + CGFloat(k) * s * 0.95, y: y(item.degrau, base: base)), anchor: .center)
        }
        return CGFloat(itens.count) * s * 0.95
    }

    func compasso(_ ctx: GraphicsContext, _ c: Compasso, base: CGFloat, x: CGFloat) {
        let fonte = Font.system(size: s * 2.1, weight: .heavy)
        ctx.draw(Text("\(c.numerador)").font(fonte), at: CGPoint(x: x, y: y(6, base: base)), anchor: .center)
        ctx.draw(Text("\(c.denominador)").font(fonte), at: CGPoint(x: x, y: y(2, base: base)), anchor: .center)
    }

    /// As cabeças, linhas suplementares, acidentes, pontos e a haste de um grupo de notas (mesma mão e início).
    func cabecas(_ ctx: GraphicsContext, posicoes: [PosicaoPauta], cores: [Color], figura: Figura, base: CGFloat, x: CGFloat) {
        for (k, pos) in posicoes.enumerated() {
            let yy = y(pos.degrau, base: base)
            var sup = Path()
            for d in pos.suplementares {
                let ly = y(d, base: base)
                sup.move(to: CGPoint(x: x - s * 1.05, y: ly))
                sup.addLine(to: CGPoint(x: x + s * 1.05, y: ly))
            }
            ctx.stroke(sup, with: .color(.primary.opacity(0.6)), lineWidth: max(0.8, s * 0.09))
            let r = CGRect(x: x - s * 0.68, y: yy - s * 0.5, width: s * 1.36, height: s)
            let cabeca = Path(ellipseIn: r)
            if figura.cheia {
                ctx.fill(cabeca, with: .color(cores[k]))
            } else {
                ctx.stroke(cabeca, with: .color(cores[k]), lineWidth: max(1.2, s * 0.17))
            }
            if let a = pos.acidente {
                ctx.draw(Text(a.simbolo).font(.system(size: s * 1.7)).foregroundColor(cores[k]),
                         at: CGPoint(x: x - s * 1.6, y: yy), anchor: .center)
            }
            if figura.pontuada {
                let py = pos.degrau % 2 == 0 ? yy - s * 0.5 : yy
                ctx.fill(Path(ellipseIn: CGRect(x: x + s * 0.95, y: py - s * 0.15, width: s * 0.3, height: s * 0.3)),
                         with: .color(cores[k]))
            }
        }
        guard figura.temHaste, let menor = posicoes.map(\.degrau).min(), let maior = posicoes.map(\.degrau).max() else { return }
        let media = Double(menor + maior) / 2
        let sobe = media < 4
        let hx = sobe ? x + s * 0.62 : x - s * 0.62
        let y0 = sobe ? y(menor, base: base) : y(maior, base: base)
        let y1 = sobe ? y(maior, base: base) - s * 3.4 : y(menor, base: base) + s * 3.4
        var haste = Path()
        haste.move(to: CGPoint(x: hx, y: y0))
        haste.addLine(to: CGPoint(x: hx, y: y1))
        for b in 0..<figura.bandeiras {
            let by = sobe ? y1 + CGFloat(b) * s * 0.8 : y1 - CGFloat(b) * s * 0.8
            haste.move(to: CGPoint(x: hx, y: by))
            haste.addLine(to: CGPoint(x: hx + s * 0.9, y: sobe ? by + s * 1.2 : by - s * 1.2))
        }
        ctx.stroke(haste, with: .color(cores.first ?? .primary), lineWidth: max(1, s * 0.12))
    }
}

/// A pauta a andar: as notas passam pelo cursor.
struct PautaView: View {
    let sessao: Sessao
    let batida: Double
    var nomes: Nomes = .latinos
    var mostrarNomes = true

    var body: some View {
        let _ = sessao.versao
        Canvas { ctx, tam in desenhar(ctx, tam) }
    }

    private func cor(_ c: CorNota) -> Color {
        switch c {
        case .normal: return .primary
        case .proxima: return .accentColor
        case .certa: return .green
        case .falhada: return .red
        case .inativa: return .secondary.opacity(0.35)
        }
    }

    private func desenhar(_ ctx: GraphicsContext, _ tam: CGSize) {
        let peca = sessao.peca
        let duas = peca.maos.count == 2
        let s = max(6, min(15, tam.height / (duas ? 20 : 11)))
        let d = DesenhoPauta(s: s)
        // as pautas: (mão, clave, y da linha de baixo)
        var pautas: [(Mao, Clave, CGFloat)] = []
        if duas {
            let topo = (tam.height - 20 * s) / 2
            pautas = [(.direita, .sol, topo + 8 * s), (.esquerda, .fa, topo + 16 * s)]
        } else {
            let mao = peca.maos.first ?? .direita
            let topo = (tam.height - 11 * s) / 2
            pautas = [(mao, Pauta.clave(para: mao), topo + 7.5 * s)]
        }
        let esquerda = s * 7 + CGFloat(abs(peca.armacao)) * s * 0.95
        let cursorX = esquerda + (tam.width - esquerda) * 0.2
        let menor = peca.notas.map(\.duracao).min() ?? 1
        let px = max(52, s * 6.5) * (menor < 0.5 ? 1.5 : 1)
        func x(_ b: Double) -> CGFloat { cursorX + CGFloat(b - batida) * px }
        let topoTudo = (pautas.first.map { d.y(8, base: $0.2) } ?? 0)
        let fundoTudo = pautas.last?.2 ?? tam.height

        for p in pautas { d.linhas(ctx, base: p.2, de: 0, ate: tam.width) }

        // barras de compasso
        var barras = Path()
        for b in peca.barras {
            let bx = x(b)
            guard bx > esquerda, bx < tam.width else { continue }
            barras.move(to: CGPoint(x: bx, y: topoTudo))
            barras.addLine(to: CGPoint(x: bx, y: fundoTudo))
        }
        ctx.stroke(barras, with: .color(.primary.opacity(0.5)), lineWidth: max(1, s * 0.1))

        // cursor
        ctx.fill(Path(roundedRect: CGRect(x: cursorX - 1.5, y: topoTudo - 3 * s, width: 3, height: fundoTudo - topoTudo + 6 * s),
                      cornerRadius: 1.5), with: .color(.accentColor.opacity(0.55)))

        // notas, em grupos com a mesma mão e o mesmo início
        let visiveis = peca.notas.indices.filter {
            let n = peca.notas[$0]
            let nx = x(n.inicio)
            return nx > esquerda - s && nx < tam.width + 2 * s
        }
        var grupos: [[Int]] = []
        for i in visiveis {
            if let ultimo = grupos.last?.last, peca.notas[ultimo].mao == peca.notas[i].mao,
               abs(peca.notas[ultimo].inicio - peca.notas[i].inicio) < 0.02 {
                grupos[grupos.count - 1].append(i)
            } else {
                grupos.append([i])
            }
        }
        // as notas da mesma mão e início podem não estar seguidas (a outra mão pelo meio)
        var juntos: [String: [Int]] = [:]
        var ordem: [String] = []
        for g in grupos {
            let n = peca.notas[g[0]]
            let chave = "\(n.mao.rawValue)@\(Int((n.inicio * 48).rounded()))"
            if juntos[chave] == nil { ordem.append(chave) }
            juntos[chave, default: []] += g
        }
        for chave in ordem {
            guard let g = juntos[chave], let primeira = g.first else { continue }
            let n0 = peca.notas[primeira]
            guard let pauta = pautas.first(where: { $0.0 == n0.mao }) ?? pautas.first else { continue }
            let nx = x(n0.inicio)
            let posicoes = g.map { Pauta.posicao(tom: peca.notas[$0].tom, clave: pauta.1, armacao: peca.armacao) }
            let cores = g.map { cor(sessao.cor($0)) }
            d.cabecas(ctx, posicoes: posicoes, cores: cores, figura: Pauta.figura(duracao: n0.duracao), base: pauta.2, x: nx)
            // dedos e nomes
            let degraus = posicoes.map(\.degrau)
            let direita = n0.mao == .direita
            let dedos = g.compactMap { peca.notas[$0].dedo }
            if !dedos.isEmpty {
                let texto = dedos.map(String.init).joined(separator: "\n")
                let yy = direita ? min(d.y(10, base: pauta.2), d.y((degraus.max() ?? 0) + 7, base: pauta.2))
                                 : max(d.y(-2, base: pauta.2), d.y((degraus.min() ?? 0) - 7, base: pauta.2))
                ctx.draw(Text(texto).font(.system(size: s * 1.15, weight: .semibold)).foregroundColor(.secondary),
                         at: CGPoint(x: nx, y: yy), anchor: direita ? .bottom : .top)
            }
            if mostrarNomes {
                for (k, i) in g.enumerated() {
                    let nome = Nota.nome(peca.notas[i].tom, nomes, bemois: peca.usaBemois)
                    ctx.draw(Text(nome).font(.system(size: max(8, s * 0.95))).foregroundColor(cores[k]),
                             at: CGPoint(x: nx + s * 1.25, y: d.y(posicoes[k].degrau, base: pauta.2) + s * 0.7), anchor: .leading)
                }
            }
        }

        // a parte fixa à esquerda: claves, armação e compasso
        ctx.fill(Path(CGRect(x: 0, y: 0, width: esquerda, height: tam.height)), with: .color(Color(uiColor: .systemBackground)))
        for p in pautas {
            d.linhas(ctx, base: p.2, de: 0, ate: esquerda)
            d.clave(ctx, p.1, base: p.2, x: s * 1.9)
            let w = d.armacao(ctx, peca.armacao, clave: p.1, base: p.2, x: s * 4.1)
            d.compasso(ctx, peca.compasso, base: p.2, x: s * 4.4 + w + s * 0.6)
        }
        if duas {
            var chaveta = Path()
            chaveta.move(to: CGPoint(x: 1, y: topoTudo))
            chaveta.addLine(to: CGPoint(x: 1, y: fundoTudo))
            ctx.stroke(chaveta, with: .color(.primary.opacity(0.6)), lineWidth: 2)
        }
    }
}

/// Uma nota sozinha na pauta (treino de leitura) ou as teclas premidas (tocar livre).
struct NotasNaPauta: View {
    var tons: [Int]
    var claves: [Clave]
    var cores: [Color] = []
    var armacao = 0

    var body: some View {
        Canvas { ctx, tam in
            let duas = claves.count == 2
            let s = max(7, min(16, tam.height / (duas ? 20 : 12)))
            let d = DesenhoPauta(s: s)
            let largura = min(tam.width, s * 22)
            let x0 = (tam.width - largura) / 2
            var bases: [(Clave, CGFloat)] = []
            if duas {
                let topo = (tam.height - 20 * s) / 2
                bases = [(.sol, topo + 8 * s), (.fa, topo + 16 * s)]
            } else {
                bases = [(claves.first ?? .sol, (tam.height - 12 * s) / 2 + 8 * s)]
            }
            for b in bases {
                d.linhas(ctx, base: b.1, de: x0, ate: x0 + largura)
                d.clave(ctx, b.0, base: b.1, x: x0 + s * 1.9)
                d.armacao(ctx, armacao, clave: b.0, base: b.1, x: x0 + s * 4.1)
            }
            let nx = x0 + largura * 0.62
            for b in bases {
                let aqui = tons.enumerated().filter { _, t in
                    duas ? ((t >= Nota.doCentral) == (b.0 == .sol)) : true
                }
                guard !aqui.isEmpty else { continue }
                let posicoes = aqui.map { Pauta.posicao(tom: $0.element, clave: b.0, armacao: armacao) }
                let cs = aqui.map { cores.indices.contains($0.offset) ? cores[$0.offset] : Color.primary }
                d.cabecas(ctx, posicoes: posicoes, cores: cs, figura: Figura(tipo: .semibreve, pontuada: false), base: b.1, x: nx)
            }
        }
    }
}
