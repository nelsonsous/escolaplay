import Foundation

public enum Clave: String, Codable, CaseIterable, Sendable {
    case sol, fa

    public var nome: String { self == .sol ? "Clave de sol" : "Clave de fá" }
    public var simbolo: String { self == .sol ? "𝄞" : "𝄢" }
}

public enum Acidente: Equatable, Sendable {
    case sustenido, bemol, bequadro

    public var simbolo: String {
        switch self {
        case .sustenido: return "♯"
        case .bemol: return "♭"
        case .bequadro: return "♮"
        }
    }
}

/// Onde fica uma nota na pauta.
public struct PosicaoPauta: Equatable, Sendable {
    /// 0 = linha de baixo, 1 = primeiro espaço, … 8 = linha de cima. Negativo por baixo, > 8 por cima.
    public var degrau: Int
    /// O acidente a desenhar (só quando difere da armação).
    public var acidente: Acidente?
    /// Os degraus das linhas suplementares a desenhar.
    public var suplementares: [Int]
}

public struct Figura: Equatable, Sendable {
    public enum Tipo: Int, Sendable {
        case semibreve, minima, seminima, colcheia, semicolcheia, fusa
    }

    public var tipo: Tipo
    public var pontuada: Bool

    public init(tipo: Tipo, pontuada: Bool) {
        self.tipo = tipo
        self.pontuada = pontuada
    }

    public var cheia: Bool { tipo.rawValue >= Tipo.seminima.rawValue }
    public var temHaste: Bool { tipo != .semibreve }
    public var bandeiras: Int { max(0, tipo.rawValue - Tipo.seminima.rawValue) }
}

public enum Pauta {
    public static func clave(para mao: Mao) -> Clave { mao == .direita ? .sol : .fa }

    // letra (0 = Dó … 6 = Si) de cada classe natural
    static let letraDaClasse: [Int: Int] = [0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 9: 5, 11: 6]
    static let ordemSustenidos = [3, 0, 4, 1, 5, 2, 6]   // Fá Dó Sol Ré Lá Mi Si
    static let ordemBemois = [6, 2, 5, 1, 4, 0, 3]       // Si Mi Lá Ré Sol Dó Fá

    /// A alteração (+1, −1 ou 0) que a armação dá a cada letra.
    static func alteracoes(_ armacao: Int) -> [Int] {
        var a = Array(repeating: 0, count: 7)
        if armacao > 0 {
            for l in ordemSustenidos.prefix(min(armacao, 7)) { a[l] = 1 }
        } else if armacao < 0 {
            for l in ordemBemois.prefix(min(-armacao, 7)) { a[l] = -1 }
        }
        return a
    }

    /// Letra e alteração de um tom: sustenidos com armação ≥ 0, bemóis com armação < 0.
    public static func escrita(_ tom: Int, armacao: Int) -> (letra: Int, alteracao: Int, oitava: Int) {
        let c = Nota.classe(tom)
        let o = Nota.oitava(tom)
        if let l = letraDaClasse[c] { return (l, 0, o) }
        if armacao >= 0 { return (letraDaClasse[c - 1]!, 1, o) }
        return (letraDaClasse[c + 1]!, -1, o)
    }

    /// O degrau da linha de baixo de cada clave (em passos diatónicos desde Dó-1).
    static func referencia(_ clave: Clave) -> Int { clave == .sol ? 2 + 7 * 5 : 4 + 7 * 3 }  // Mi4, Sol2

    public static func posicao(tom: Int, clave: Clave, armacao: Int = 0) -> PosicaoPauta {
        let e = escrita(tom, armacao: armacao)
        let passo = e.letra + 7 * (e.oitava + 1)
        let degrau = passo - referencia(clave)
        let daArmacao = alteracoes(armacao)[e.letra]
        var acidente: Acidente? = nil
        if e.alteracao != daArmacao {
            acidente = e.alteracao == 0 ? .bequadro : e.alteracao > 0 ? .sustenido : .bemol
        }
        var linhas: [Int] = []
        if degrau <= -2 { linhas = Array(stride(from: -2, through: degrau, by: -2)) }
        if degrau >= 10 { linhas = Array(stride(from: 10, through: degrau, by: 2)) }
        return PosicaoPauta(degrau: degrau, acidente: acidente, suplementares: linhas)
    }

    /// Os acidentes da armação de clave e o degrau de cada um.
    public static func armacao(_ armacao: Int, clave: Clave) -> [(degrau: Int, acidente: Acidente)] {
        let deslocar = clave == .sol ? 0 : -2
        if armacao > 0 {
            return [8, 5, 9, 6, 3, 7, 4].prefix(min(armacao, 7)).map { ($0 + deslocar, .sustenido) }
        } else if armacao < 0 {
            return [4, 7, 3, 6, 2, 5, 1].prefix(min(-armacao, 7)).map { ($0 + deslocar, .bemol) }
        }
        return []
    }

    /// A figura que melhor representa uma duração (em semínimas).
    public static func figura(duracao: Double) -> Figura {
        let opcoes: [(Double, Figura)] = [
            (4, Figura(tipo: .semibreve, pontuada: false)),
            (3, Figura(tipo: .minima, pontuada: true)),
            (2, Figura(tipo: .minima, pontuada: false)),
            (1.5, Figura(tipo: .seminima, pontuada: true)),
            (1, Figura(tipo: .seminima, pontuada: false)),
            (0.75, Figura(tipo: .colcheia, pontuada: true)),
            (0.5, Figura(tipo: .colcheia, pontuada: false)),
            (0.375, Figura(tipo: .semicolcheia, pontuada: true)),
            (0.25, Figura(tipo: .semicolcheia, pontuada: false)),
            (0.125, Figura(tipo: .fusa, pontuada: false)),
        ]
        let d = max(duracao, 0.0625)
        return opcoes.min { abs(log2($0.0 / d)) < abs(log2($1.0 / d)) }!.1
    }

    /// A armação de clave de uma tonalidade escrita em português («Sol maior» → 1).
    public static func nomeTonalidade(_ armacao: Int, menor: Bool = false) -> String {
        let maiores = [-7: 11, -6: 6, -5: 1, -4: 8, -3: 3, -2: 10, -1: 5, 0: 0, 1: 7, 2: 2, 3: 9, 4: 4, 5: 11, 6: 6, 7: 1]
        let a = max(-7, min(7, armacao))
        let classe = menor ? Nota.classe(maiores[a]! + 9) : maiores[a]!
        return "\(Nota.nomeClasse(classe, .latinos, bemois: a < 0)) \(menor ? "menor" : "maior")"
    }
}
