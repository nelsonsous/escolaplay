import CoreText
import SwiftUI
import PianoCore

/// Os pontos de código SMuFL (a norma das fontes musicais) que a app usa.
enum SMuFL {
    static let chaveta: UInt32 = 0xE000
    static let claveSol: UInt32 = 0xE050
    static let claveFa: UInt32 = 0xE062
    static let cabecaSemibreve: UInt32 = 0xE0A2
    static let cabecaMinima: UInt32 = 0xE0A3
    static let cabecaCheia: UInt32 = 0xE0A4
    static let ponto: UInt32 = 0xE1E7
    static let bandeirasCima: [UInt32] = [0xE240, 0xE242, 0xE244]
    static let bandeirasBaixo: [UInt32] = [0xE241, 0xE243, 0xE245]
    static let bemol: UInt32 = 0xE260
    static let bequadro: UInt32 = 0xE261
    static let sustenido: UInt32 = 0xE262
    static let pausaSemibreve: UInt32 = 0xE4E3
    static let pausaMinima: UInt32 = 0xE4E4
    static let pausaSeminima: UInt32 = 0xE4E5
    static let pausaColcheia: UInt32 = 0xE4E6
    static let pausaSemicolcheia: UInt32 = 0xE4E7
    static let pausaFusa: UInt32 = 0xE4E8

    static func compasso(_ algarismo: Int) -> UInt32 { 0xE080 + UInt32(max(0, min(9, algarismo))) }
    static func dedo(_ d: Int) -> UInt32 { 0xE880 + UInt32(max(0, min(5, d))) }

    static func acidente(_ a: Acidente) -> UInt32 {
        switch a {
        case .sustenido: return sustenido
        case .bemol: return bemol
        case .bequadro: return bequadro
        }
    }

    static func pausa(_ f: Figura.Tipo) -> UInt32 {
        switch f {
        case .semibreve: return pausaSemibreve
        case .minima: return pausaMinima
        case .seminima: return pausaSeminima
        case .colcheia: return pausaColcheia
        case .semicolcheia: return pausaSemicolcheia
        case .fusa: return pausaFusa
        }
    }

    // medidas da Bravura (em espaços da pauta), do metadata.json da fonte
    static let larguraCabeca: CGFloat = 1.18
    static let larguraSemibreve: CGFloat = 1.688
    static let espessuraHaste: CGFloat = 0.12
    static let espessuraBarra: CGFloat = 0.5
    static let espessuraLinha: CGFloat = 0.13
    static let espessuraSuplementar: CGFloat = 0.16
    static let extensaoSuplementar: CGFloat = 0.4
    static let ancoraHaste: CGFloat = 0.168

    static func largura(_ a: Acidente) -> CGFloat {
        switch a {
        case .sustenido: return 0.996
        case .bemol: return 0.904
        case .bequadro: return 0.672
        }
    }
}

/// Os símbolos da fonte Bravura (SIL OFL) como caminhos: 1 unidade = 1 espaço da pauta, origem na linha de base.
final class Glifos {
    static let partilhados = Glifos()

    private let fonte: CTFont?
    private var cache: [UInt32: CGPath] = [:]

    init() {
        let url = Bundle.main.url(forResource: "Bravura", withExtension: "otf")
            ?? Bundle.main.url(forResource: "Bravura", withExtension: "otf", subdirectory: "Fontes")
        if let url, let descritores = CTFontManagerCreateFontDescriptorsFromURL(url as CFURL) as? [CTFontDescriptor],
           let d = descritores.first {
            // 4 pontos por em: na SMuFL o em são 4 espaços, por isso 1 espaço = 1 ponto
            fonte = CTFontCreateWithFontDescriptor(d, 4, nil)
        } else {
            fonte = nil
        }
    }

    var disponivel: Bool { fonte != nil }

    func caminho(_ codigo: UInt32) -> CGPath? {
        if let c = cache[codigo] { return c }
        guard let fonte else { return nil }
        var caracteres: [UniChar] = [UniChar(truncatingIfNeeded: codigo)]
        var glifos: [CGGlyph] = [0]
        guard CTFontGetGlyphsForCharacters(fonte, &caracteres, &glifos, 1),
              let p = CTFontCreatePathForGlyph(fonte, glifos[0], nil) else { return nil }
        cache[codigo] = p
        return p
    }

    /// Desenha o símbolo com a linha de base em `ponto`; `s` pontos por espaço; `altura` estica na vertical.
    func desenhar(_ codigo: UInt32, _ ctx: GraphicsContext, em ponto: CGPoint, s: CGFloat, cor: Color, altura: CGFloat = 1) {
        guard let p = caminho(codigo) else { return }
        var t = CGAffineTransform(translationX: ponto.x, y: ponto.y).scaledBy(x: s, y: -s * altura)
        guard let c = p.copy(using: &t) else { return }
        ctx.fill(Path(c), with: .color(cor))
    }
}
