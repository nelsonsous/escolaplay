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
            let centro = CGFloat(i + 1) * wb
            return (centro - wb * 0.3, wb * 0.6)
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

struct TecladoView: View {
    let layout: LayoutTeclado
    var premidas: Set<Int> = []
    var esperadas: Set<Int> = []
    var erradas: Set<Int> = []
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
    }

    private func cor(_ tom: Int, preta: Bool) -> Color {
        if premidas.contains(tom) { return erradas.contains(tom) ? .red : .accentColor }
        if erradas.contains(tom) { return .red.opacity(0.8) }
        if esperadas.contains(tom) { return preta ? Color.green : Color.green.opacity(0.45) }
        return preta ? Color(white: 0.12) : .white
    }

    private func desenhar(_ ctx: GraphicsContext, _ tam: CGSize) {
        let brancas = layout.brancas
        guard !brancas.isEmpty else { return }
        let wb = tam.width / CGFloat(brancas.count)
        for (i, tom) in brancas.enumerated() {
            let r = CGRect(x: CGFloat(i) * wb, y: 0, width: wb, height: tam.height)
            let caminho = Path(roundedRect: r.insetBy(dx: 0.5, dy: 0), cornerRadius: 3)
            ctx.fill(caminho, with: .color(cor(tom, preta: false)))
            ctx.stroke(caminho, with: .color(.black.opacity(0.35)), lineWidth: 1)
            if Nota.classe(tom) == 0 {
                let texto = Nota.nome(tom, nomes, comOitava: true)
                ctx.draw(Text(texto).font(.system(size: max(8, min(12, wb * 0.38)))).foregroundColor(.gray),
                         at: CGPoint(x: r.midX, y: tam.height - 10))
                if tom == Nota.doCentral {
                    ctx.fill(Path(ellipseIn: CGRect(x: r.midX - 2.5, y: tam.height - 26, width: 5, height: 5)),
                             with: .color(.gray))
                }
            }
        }
        for tom in layout.lo...layout.hi where Nota.ehPreta(tom) {
            guard let k = layout.tecla(tom, largura: tam.width) else { continue }
            let r = CGRect(x: k.x, y: 0, width: k.largura, height: tam.height * 0.62)
            ctx.fill(Path(roundedRect: r, cornerRadius: 3), with: .color(cor(tom, preta: true)))
        }
    }

    private func tecla(em p: CGPoint, tamanho: CGSize) -> Int? {
        guard p.x >= 0, p.x <= tamanho.width, p.y >= 0, p.y <= tamanho.height else { return nil }
        if p.y < tamanho.height * 0.62 {
            for tom in layout.lo...layout.hi where Nota.ehPreta(tom) {
                if let k = layout.tecla(tom, largura: tamanho.width), p.x >= k.x, p.x <= k.x + k.largura { return tom }
            }
        }
        let b = layout.brancas
        let i = Int(p.x / (tamanho.width / CGFloat(b.count)))
        return b.indices.contains(i) ? b[i] : nil
    }
}
