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
            .background(Tema.fundoEscuro)
            .accessibilityLabel("Notas a cair de \(sessao.peca.titulo)")
    }

    private func cores(_ c: CorNota, mao: Mao) -> (Color, Color) {
        switch c {
        case .certa: return (Tema.verde, Tema.verde.opacity(0.75))
        case .falhada: return (Tema.vermelho, Tema.vermelho.opacity(0.7))
        case .inativa: return (Color.white.opacity(0.16), Color.white.opacity(0.10))
        case .proxima, .normal:
            let base = Tema.mao(mao)
            return (base, base.opacity(0.72))
        }
    }

    private func desenhar(_ ctx: GraphicsContext, _ tam: CGSize) {
        let peca = sessao.peca
        let px = tam.height / 4.5
        // faixas das teclas pretas e linhas dos Dó
        for tom in layout.lo...layout.hi {
            guard let k = layout.tecla(tom, largura: tam.width) else { continue }
            if Nota.ehPreta(tom) {
                ctx.fill(Path(CGRect(x: k.x, y: 0, width: k.largura, height: tam.height)), with: .color(.white.opacity(0.025)))
            } else if Nota.classe(tom) == 0 || Nota.classe(tom) == 5 {
                ctx.fill(Path(CGRect(x: k.x, y: 0, width: 1, height: tam.height)), with: .color(.white.opacity(Nota.classe(tom) == 0 ? 0.10 : 0.05)))
            }
        }
        // linhas de compasso, com o número
        for c in sessao.gravura.compassos {
            let y = tam.height - CGFloat(c.batida - batida) * px
            guard y >= 0, y <= tam.height else { continue }
            ctx.fill(Path(CGRect(x: 0, y: y, width: tam.width, height: 1)), with: .color(.white.opacity(0.14)))
            if c.numero > 0 {
                ctx.draw(Text("\(c.numero)").font(.system(size: 10, weight: .semibold, design: .rounded)).foregroundColor(.white.opacity(0.35)),
                         at: CGPoint(x: 6, y: y - 2), anchor: .bottomLeading)
            }
        }
        // as notas à vista: estão por ordem de início, e procura-se desde 64 tempos antes (uma nota presa
        // tanto tempo ainda se vê a sair por baixo); o resto da peça nem se percorre
        for i in faixa(peca.notas, \.inicio, batida - 64, batida + Double(tam.height / px) + 1) {
            let n = peca.notas[i]
            let fundo = tam.height - CGFloat(n.inicio - batida) * px
            let topo = fundo - CGFloat(n.duracao) * px
            guard fundo >= 0, topo <= tam.height, let k = layout.tecla(n.tom, largura: tam.width) else { continue }
            let preta = Nota.ehPreta(n.tom)
            let r = CGRect(x: k.x + (preta ? 0.5 : 2), y: topo + 1, width: max(3, k.largura - (preta ? 1 : 4)), height: max(5, fundo - topo - 2))
            let estado = sessao.cor(i)
            let (c1, c2) = cores(estado, mao: n.mao)
            let caminho = Path(roundedRect: r, cornerRadius: min(7, r.width / 3))
            if estado == .certa || estado == .proxima {
                ctx.drawLayer { camada in
                    camada.addFilter(.blur(radius: 6))
                    camada.fill(caminho, with: .color(c1.opacity(0.6)))
                }
            }
            ctx.fill(caminho, with: .linearGradient(Gradient(colors: [c2, c1]), startPoint: CGPoint(x: r.minX, y: r.minY),
                                                    endPoint: CGPoint(x: r.minX, y: r.maxY)))
            if estado == .proxima {
                ctx.stroke(caminho, with: .color(.white.opacity(0.9)), lineWidth: 1.5)
            }
            if mostrarNomes && r.height > 18 && r.width > 12 {
                ctx.draw(Text(Nota.nome(n.tom, nomes, bemois: peca.usaBemois))
                    .font(.system(size: min(12, r.width * 0.42), weight: .bold, design: .rounded)).foregroundColor(.white),
                         at: CGPoint(x: r.midX, y: r.maxY - 9), anchor: .center)
            }
            if let dedo = n.dedo, r.height > 34 {
                ctx.draw(Text("\(dedo)").font(.system(size: min(11, r.width * 0.4), weight: .semibold, design: .rounded))
                    .foregroundColor(.white.opacity(0.75)), at: CGPoint(x: r.midX, y: r.minY + 9), anchor: .center)
            }
        }
        // a linha do agora, com brilho
        ctx.drawLayer { camada in
            camada.addFilter(.blur(radius: 5))
            camada.fill(Path(CGRect(x: 0, y: tam.height - 4, width: tam.width, height: 4)), with: .color(Tema.azul.opacity(0.8)))
        }
        ctx.fill(Path(CGRect(x: 0, y: tam.height - 2, width: tam.width, height: 2)), with: .color(Tema.azul))
    }
}
