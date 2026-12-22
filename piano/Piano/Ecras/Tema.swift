import SwiftUI
import UIKit
import PianoCore

/// A linguagem visual da app: cores, gradientes, tipos e componentes.
enum Tema {
    // Paleta
    static let tinta = Color(red: 0.055, green: 0.071, blue: 0.125)         // fundo escuro (ecrã de tocar)
    static let tinta2 = Color(red: 0.094, green: 0.114, blue: 0.188)        // superfícies escuras
    static let papel = Color(red: 0.984, green: 0.973, blue: 0.945)         // a pauta
    static let tintaPauta = Color(red: 0.11, green: 0.11, blue: 0.15)       // as notas
    static let ambar = Color(red: 0.965, green: 0.725, blue: 0.259)         // estrelas e destaques
    static let azul = Color(red: 0.310, green: 0.490, blue: 1.000)          // mão direita, ações
    static let coral = Color(red: 1.000, green: 0.478, blue: 0.349)         // mão esquerda
    static let verde = Color(red: 0.204, green: 0.780, blue: 0.482)         // certo
    static let vermelho = Color(red: 1.000, green: 0.353, blue: 0.373)      // errado
    static let violeta = Color(red: 0.545, green: 0.400, blue: 1.000)

    static func mao(_ m: Mao) -> Color { m == .direita ? azul : coral }

    /// As cores de cada unidade do curso (e das capas das peças).
    static let pares: [(Color, Color)] = [
        (Color(red: 0.31, green: 0.49, blue: 1.00), Color(red: 0.55, green: 0.40, blue: 1.00)),
        (Color(red: 0.13, green: 0.71, blue: 0.67), Color(red: 0.20, green: 0.55, blue: 0.95)),
        (Color(red: 1.00, green: 0.48, blue: 0.35), Color(red: 0.96, green: 0.36, blue: 0.56)),
        (Color(red: 0.55, green: 0.40, blue: 1.00), Color(red: 0.85, green: 0.35, blue: 0.85)),
        (Color(red: 0.96, green: 0.62, blue: 0.18), Color(red: 0.98, green: 0.42, blue: 0.25)),
        (Color(red: 0.20, green: 0.70, blue: 0.40), Color(red: 0.10, green: 0.55, blue: 0.60)),
        (Color(red: 0.25, green: 0.36, blue: 0.80), Color(red: 0.10, green: 0.20, blue: 0.50)),
        (Color(red: 0.85, green: 0.30, blue: 0.40), Color(red: 0.50, green: 0.20, blue: 0.55)),
    ]

    static func gradiente(_ i: Int) -> LinearGradient {
        let p = pares[((i % pares.count) + pares.count) % pares.count]
        return LinearGradient(colors: [p.0, p.1], startPoint: .topLeading, endPoint: .bottomTrailing)
    }

    static func gradiente(para texto: String) -> LinearGradient {
        gradiente(abs(texto.unicodeScalars.reduce(0) { ($0 &* 31) &+ Int($1.value) }))
    }

    static let fundoEscuro = LinearGradient(colors: [tinta, tinta2], startPoint: .top, endPoint: .bottom)
}

extension Font {
    static func arredondada(_ estilo: Font.TextStyle, _ peso: Font.Weight = .regular) -> Font {
        .system(estilo, design: .rounded).weight(peso)
    }
}

// MARK: - Componentes

/// Um cartão: fundo próprio, cantos redondos e uma sombra leve.
struct Cartao: ViewModifier {
    var preenchimento: CGFloat = 16

    func body(content: Content) -> some View {
        content
            .padding(preenchimento)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 22, style: .continuous))
            .shadow(color: .black.opacity(0.06), radius: 12, y: 4)
    }
}

extension View {
    func cartao(_ preenchimento: CGFloat = 16) -> some View { modifier(Cartao(preenchimento: preenchimento)) }
}

/// O botão principal: cápsula com gradiente.
struct BotaoPrincipal: ButtonStyle {
    var gradiente = Tema.gradiente(0)

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.arredondada(.headline, .bold))
            .foregroundStyle(.white)
            .padding(.vertical, 14)
            .padding(.horizontal, 22)
            .frame(maxWidth: .infinity)
            .background(gradiente, in: Capsule())
            .shadow(color: Tema.azul.opacity(0.35), radius: 10, y: 5)
            .scaleEffect(configuration.isPressed ? 0.97 : 1)
            .opacity(configuration.isPressed ? 0.9 : 1)
            .animation(.spring(response: 0.25, dampingFraction: 0.7), value: configuration.isPressed)
    }
}

/// O botão secundário: cápsula clara.
struct BotaoSecundario: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.arredondada(.subheadline, .semibold))
            .foregroundStyle(Tema.azul)
            .padding(.vertical, 12)
            .padding(.horizontal, 18)
            .frame(maxWidth: .infinity)
            .background(Tema.azul.opacity(0.12), in: Capsule())
            .scaleEffect(configuration.isPressed ? 0.97 : 1)
            .animation(.spring(response: 0.25, dampingFraction: 0.7), value: configuration.isPressed)
    }
}

/// Um botão redondo com ícone, para barras sobre fundo escuro.
struct BotaoRedondo: ButtonStyle {
    var tamanho: CGFloat = 40
    var fundo: Color = .white.opacity(0.12)

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(size: tamanho * 0.42, weight: .semibold))
            .foregroundStyle(.white)
            .frame(width: tamanho, height: tamanho)
            .background(fundo, in: Circle())
            .scaleEffect(configuration.isPressed ? 0.9 : 1)
            .animation(.spring(response: 0.2, dampingFraction: 0.7), value: configuration.isPressed)
    }
}

/// Um anel de progresso.
struct Anel: View {
    var valor: Double
    var espessura: CGFloat = 8
    var cor: Color = Tema.azul
    var fundo: Color = Color.secondary.opacity(0.15)

    var body: some View {
        ZStack {
            Circle().stroke(fundo, lineWidth: espessura)
            Circle()
                .trim(from: 0, to: max(0.001, min(1, valor)))
                .stroke(cor, style: StrokeStyle(lineWidth: espessura, lineCap: .round))
                .rotationEffect(.degrees(-90))
                .animation(.spring(response: 0.6, dampingFraction: 0.8), value: valor)
        }
    }
}

/// Uma etiqueta pequena (nível, mãos, compasso…).
struct Etiqueta: View {
    var texto: String
    var icone: String?
    var cor: Color = .secondary

    var body: some View {
        HStack(spacing: 4) {
            if let icone { Image(systemName: icone) }
            Text(texto)
        }
        .font(.arredondada(.caption, .semibold))
        .foregroundStyle(cor)
        .padding(.horizontal, 9)
        .padding(.vertical, 4)
        .background(cor.opacity(0.12), in: Capsule())
    }
}

/// Título de secção dos ecrãs principais.
struct TituloSeccao: View {
    var texto: String
    var detalhe: String?

    var body: some View {
        HStack(alignment: .firstTextBaseline) {
            Text(texto).font(.arredondada(.title3, .bold))
            Spacer()
            if let detalhe { Text(detalhe).font(.subheadline).foregroundStyle(.secondary) }
        }
        .padding(.horizontal, 4)
    }
}

// MARK: - Vibração

enum Toque {
    static func leve() { UIImpactFeedbackGenerator(style: .light).impactOccurred() }
    static func medio() { UIImpactFeedbackGenerator(style: .medium).impactOccurred() }
    static func sucesso() { UINotificationFeedbackGenerator().notificationOccurred(.success) }
    static func erro() { UINotificationFeedbackGenerator().notificationOccurred(.error) }
    static func selecao() { UISelectionFeedbackGenerator().selectionChanged() }
}
