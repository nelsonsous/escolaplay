import SwiftUI
import PianoCore

/// As notas a cair sobre o teclado: tocam quando chegam a baixo.
struct CascataView: View {
    let sessao: Sessao
    let batida: Double
    let layout: LayoutTeclado
    var nomes: Nomes = .latinos
    var mostrarNomes = true

    var body: some View {
        let _ = sessao.versao
        Canvas { ctx, tam in desenhar(ctx, tam) }
            .background(Color(white: 0.08))
    }

    private func cor(_ c: CorNota, mao: Mao) -> Color {
        switch c {
        case .certa: return .green
        case .falhada: return .red
        case .inativa: return .gray.opacity(0.35)
        case .proxima: return .yellow
        case .normal: return mao == .direita ? Color(red: 0.35, green: 0.6, blue: 1) : Color(red: 0.95, green: 0.6, blue: 0.25)
        }
    }

    private func desenhar(_ ctx: GraphicsContext, _ tam: CGSize) {
        let peca = sessao.peca
        let px = tam.height / 4.5
        // linhas das teclas Dó e dos compassos
        var guias = Path()
        for tom in layout.lo...layout.hi where Nota.classe(tom) == 0 {
            if let k = layout.tecla(tom, largura: tam.width) {
                guias.move(to: CGPoint(x: k.x, y: 0))
                guias.addLine(to: CGPoint(x: k.x, y: tam.height))
            }
        }
        ctx.stroke(guias, with: .color(.white.opacity(0.08)), lineWidth: 1)
        var barras = Path()
        for b in peca.barras {
            let y = tam.height - CGFloat(b - batida) * px
            guard y >= 0, y <= tam.height else { continue }
            barras.move(to: CGPoint(x: 0, y: y))
            barras.addLine(to: CGPoint(x: tam.width, y: y))
        }
        ctx.stroke(barras, with: .color(.white.opacity(0.18)), lineWidth: 1)

        for (i, n) in peca.notas.enumerated() {
            let fundo = tam.height - CGFloat(n.inicio - batida) * px
            let topo = fundo - CGFloat(n.duracao) * px
            guard fundo >= 0, topo <= tam.height, let k = layout.tecla(n.tom, largura: tam.width) else { continue }
            let r = CGRect(x: k.x + 1.5, y: topo + 1, width: max(2, k.largura - 3), height: max(4, fundo - topo - 2))
            let c = cor(sessao.cor(i), mao: n.mao)
            ctx.fill(Path(roundedRect: r, cornerRadius: min(6, r.width / 3)), with: .color(c))
            if mostrarNomes && r.height > 16 && r.width > 12 {
                ctx.draw(Text(Nota.nome(n.tom, nomes, bemois: peca.usaBemois))
                    .font(.system(size: min(12, r.width * 0.42), weight: .semibold)).foregroundColor(.black.opacity(0.75)),
                         at: CGPoint(x: r.midX, y: r.maxY - 8), anchor: .center)
            }
            if let dedo = n.dedo, r.height > 30 {
                ctx.draw(Text("\(dedo)").font(.system(size: min(11, r.width * 0.4))).foregroundColor(.black.opacity(0.6)),
                         at: CGPoint(x: r.midX, y: r.minY + 8), anchor: .center)
            }
        }
        // a linha do agora
        ctx.fill(Path(CGRect(x: 0, y: tam.height - 2, width: tam.width, height: 2)), with: .color(.accentColor))
    }
}
