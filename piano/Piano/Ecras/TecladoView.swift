import SwiftUI
import PianoCore

/// As teclas visíveis e onde fica cada uma.
struct LayoutTeclado: Equatable {
    var lo: Int
    var hi: Int

    var brancas: [Int] { Nota.brancas(de: lo, ate: hi) }

    /// O retângulo de uma tecla (x e largura), se estiver no teclado.
    func tecla(_ tom: Int, largura: CGFloat) -> (x: CGFloat, largura: CGFloat)? {
        let b = brancas
        guard !b.isEmpty, tom >= lo, tom <= hi else { return nil }
        let wb = largura / CGFloat(b.count)
        if Nota.ehPreta(tom) {
            guard let i = b.firstIndex(of: tom - 1) else { return nil }
            // as pretas não ficam exatamente ao meio: como num piano, afastam-se um pouco do grupo
            let deslocamento: CGFloat
            switch Nota.classe(tom) {
            case 1, 6: deslocamento = -0.07
            case 3, 10: deslocamento = 0.07
            default: deslocamento = 0
            }
            let centro = CGFloat(i + 1) * wb + deslocamento * wb
            return (centro - wb * 0.29, wb * 0.58)
        }
        guard let i = b.firstIndex(of: tom) else { return nil }
        return (CGFloat(i) * wb, wb)
    }

    /// Um teclado com as notas da peça, de Dó a Si, com pelo menos `minimo` teclas brancas.
    static func para(_ peca: Peca, minimo: Int = 15) -> LayoutTeclado {
        para(de: peca.tomMinimo, ate: peca.tomMaximo, minimo: minimo)
    }

    static func para(de a: Int, ate b: Int, minimo: Int = 15) -> LayoutTeclado {
        var lo = 12 * (Nota.oitava(a) + 1)          // o Dó dessa oitava
        var hi = 12 * (Nota.oitava(b) + 1) + 11     // o Si dessa oitava
        var acima = true
        while Nota.brancas(de: lo, ate: hi).count < minimo {
            if acima && hi + 12 <= Nota.ultima + 11 { hi += 12 } else if lo - 12 >= 12 { lo -= 12 } else { hi += 12 }
            acima.toggle()
        }
        return LayoutTeclado(lo: max(lo, Nota.primeira), hi: min(hi, Nota.ultima))
    }
}

/// O teclado: teclas com volume, a cor de quem toca, o brilho das que vêm a seguir; tocável no ecrã.
struct TecladoView: View {
    let layout: LayoutTeclado
    var premidas: Set<Int> = []
    var esperadas: Set<Int> = []
    var erradas: Set<Int> = []
    /// A cor de cada tecla esperada (pela mão); sem cor, verde.
    var corEsperada: [Int: Color] = [:]
    /// Um rótulo numa tecla (o número do dedo, nas explicações).
    var rotulos: [Int: String] = [:]
    var nomes: Nomes = .latinos
    var aoPremir: ((Int) -> Void)?
    var aoLargar: ((Int) -> Void)?

    @State private var tocada: Int?

    var body: some View {
        GeometryReader { geo in
            Canvas { ctx, tam in desenhar(ctx, tam) }
                .gesture(
                    DragGesture(minimumDistance: 0)
                        .onChanged { v in
                            let t = tecla(em: v.location, tamanho: geo.size)
                            guard t != tocada else { return }
                            if let a = tocada { aoLargar?(a) }
                            if let t { aoPremir?(t) }
                            tocada = t
                        }
                        .onEnded { _ in
                            if let a = tocada { aoLargar?(a) }
                            tocada = nil
                        }
                )
        }
        .accessibilityElement()
        .accessibilityLabel("Teclado do piano")
        .accessibilityHint("Toca nas teclas para tocar notas")
    }

    private func desenhar(_ ctx: GraphicsContext, _ tam: CGSize) {
        let brancas = layout.brancas
        guard !brancas.isEmpty else { return }
        let wb = tam.width / CGFloat(brancas.count)
        let feltro: CGFloat = 4
        let alturaPreta = (tam.height - feltro) * 0.62

        ctx.fill(Path(CGRect(origin: .zero, size: tam)), with: .color(Color(white: 0.05)))
        for (i, tom) in brancas.enumerated() {
            let r = CGRect(x: CGFloat(i) * wb + 0.75, y: feltro, width: wb - 1.5, height: tam.height - feltro - 1)
            let caminho = Path(roundedRect: r, cornerRadii: RectangleCornerRadii(bottomLeading: 5, bottomTrailing: 5))
            let premida = premidas.contains(tom)
            if premida || erradas.contains(tom) {
                let c = erradas.contains(tom) ? Tema.vermelho : (corEsperada[tom] ?? Tema.azul)
                ctx.fill(caminho, with: .linearGradient(Gradient(colors: [c.opacity(0.75), c]),
                                                       startPoint: r.origin, endPoint: CGPoint(x: r.minX, y: r.maxY)))
            } else {
                ctx.fill(caminho, with: .linearGradient(Gradient(colors: [Color(white: 0.93), .white, Color(white: 0.86)]),
                                                       startPoint: r.origin, endPoint: CGPoint(x: r.minX, y: r.maxY)))
                if esperadas.contains(tom) {
                    let c = corEsperada[tom] ?? Tema.verde
                    ctx.fill(caminho, with: .color(c.opacity(0.28)))
                    ctx.fill(Path(roundedRect: CGRect(x: r.minX + 3, y: r.maxY - 10, width: r.width - 6, height: 6), cornerRadius: 3),
                             with: .color(c))
                }
            }
            if Nota.classe(tom) == 0 {
                let texto = Nota.nome(tom, nomes, comOitava: true)
                ctx.draw(Text(texto).font(.system(size: max(7, min(11, wb * 0.34)), weight: .medium, design: .rounded))
                    .foregroundColor(premida ? .white : Color(white: 0.45)),
                         at: CGPoint(x: r.midX, y: r.maxY - (esperadas.contains(tom) ? 20 : 11)))
            }
        }
        for tom in layout.lo...layout.hi where Nota.ehPreta(tom) {
            guard let k = layout.tecla(tom, largura: tam.width) else { continue }
            let r = CGRect(x: k.x, y: feltro, width: k.largura, height: alturaPreta)
            let caminho = Path(roundedRect: r, cornerRadii: RectangleCornerRadii(bottomLeading: 3, bottomTrailing: 3))
            ctx.fill(Path(roundedRect: r.offsetBy(dx: 1.5, dy: 2), cornerRadius: 3), with: .color(.black.opacity(0.35)))
            if premidas.contains(tom) || erradas.contains(tom) {
                let c = erradas.contains(tom) ? Tema.vermelho : (corEsperada[tom] ?? Tema.azul)
                ctx.fill(caminho, with: .color(c))
            } else {
                ctx.fill(caminho, with: .linearGradient(Gradient(colors: [Color(white: 0.24), Color(white: 0.06)]),
                                                       startPoint: r.origin, endPoint: CGPoint(x: r.minX, y: r.maxY)))
                ctx.fill(Path(roundedRect: CGRect(x: r.minX + 2, y: r.maxY - 7, width: r.width - 4, height: 4), cornerRadius: 2),
                         with: .color(.white.opacity(0.12)))
                if esperadas.contains(tom) {
                    let c = corEsperada[tom] ?? Tema.verde
                    ctx.fill(caminho, with: .color(c.opacity(0.55)))
                }
            }
        }
        // os rótulos (dedos), num círculo
        for (tom, texto) in rotulos {
            guard let k = layout.tecla(tom, largura: tam.width) else { continue }
            let preta = Nota.ehPreta(tom)
            let raio = min(k.largura * 0.42, 13)
            let cy = preta ? feltro + alturaPreta - raio - 6 : tam.height - raio - 24
            let circulo = Path(ellipseIn: CGRect(x: k.x + k.largura / 2 - raio, y: cy - raio, width: 2 * raio, height: 2 * raio))
            ctx.fill(circulo, with: .color(corEsperada[tom] ?? Tema.azul))
            ctx.draw(Text(texto).font(.system(size: raio * 1.1, weight: .bold, design: .rounded)).foregroundColor(.white),
                     at: CGPoint(x: k.x + k.largura / 2, y: cy))
        }
        // o feltro vermelho do piano
        ctx.fill(Path(CGRect(x: 0, y: 0, width: tam.width, height: feltro)),
                 with: .linearGradient(Gradient(colors: [Color(red: 0.45, green: 0.08, blue: 0.10), Color(red: 0.28, green: 0.04, blue: 0.06)]),
                                       startPoint: .zero, endPoint: CGPoint(x: 0, y: feltro)))
    }

    private func tecla(em p: CGPoint, tamanho: CGSize) -> Int? {
        guard p.x >= 0, p.x <= tamanho.width, p.y >= 0, p.y <= tamanho.height else { return nil }
        if p.y < (tamanho.height - 4) * 0.62 + 4 {
            for tom in layout.lo...layout.hi where Nota.ehPreta(tom) {
                if let k = layout.tecla(tom, largura: tamanho.width), p.x >= k.x, p.x <= k.x + k.largura { return tom }
            }
        }
        let b = layout.brancas
        let i = Int(p.x / (tamanho.width / CGFloat(b.count)))
        return b.indices.contains(i) ? b[i] : nil
    }
}
