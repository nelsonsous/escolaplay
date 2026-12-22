import Foundation

public enum TipoAcorde: String, CaseIterable, Codable, Sendable {
    case maior, menor, diminuto, aumentado, sus2, sus4
    case setima, setimaMaior, menorSetima, meioDiminuto, diminutoSetima, sexta, menorSexta
    case quinta

    public var intervalos: Set<Int> {
        switch self {
        case .maior: return [0, 4, 7]
        case .menor: return [0, 3, 7]
        case .diminuto: return [0, 3, 6]
        case .aumentado: return [0, 4, 8]
        case .sus2: return [0, 2, 7]
        case .sus4: return [0, 5, 7]
        case .setima: return [0, 4, 7, 10]
        case .setimaMaior: return [0, 4, 7, 11]
        case .menorSetima: return [0, 3, 7, 10]
        case .meioDiminuto: return [0, 3, 6, 10]
        case .diminutoSetima: return [0, 3, 6, 9]
        case .sexta: return [0, 4, 7, 9]
        case .menorSexta: return [0, 3, 7, 9]
        case .quinta: return [0, 7]
        }
    }

    /// O sufixo da cifra (C, Cm, C7…).
    public var sufixo: String {
        switch self {
        case .maior: return ""
        case .menor: return "m"
        case .diminuto: return "dim"
        case .aumentado: return "aug"
        case .sus2: return "sus2"
        case .sus4: return "sus4"
        case .setima: return "7"
        case .setimaMaior: return "maj7"
        case .menorSetima: return "m7"
        case .meioDiminuto: return "m7♭5"
        case .diminutoSetima: return "dim7"
        case .sexta: return "6"
        case .menorSexta: return "m6"
        case .quinta: return "5"
        }
    }

    public var nome: String {
        switch self {
        case .maior: return "maior"
        case .menor: return "menor"
        case .diminuto: return "diminuto"
        case .aumentado: return "aumentado"
        case .sus2: return "sus2"
        case .sus4: return "sus4"
        case .setima: return "com sétima"
        case .setimaMaior: return "com sétima maior"
        case .menorSetima: return "menor com sétima"
        case .meioDiminuto: return "meio-diminuto"
        case .diminutoSetima: return "diminuto com sétima"
        case .sexta: return "com sexta"
        case .menorSexta: return "menor com sexta"
        case .quinta: return "(quinta)"
        }
    }
}

public struct Acorde: Hashable, Codable, Sendable {
    /// Classe da fundamental (0 = Dó).
    public var fundamental: Int
    public var tipo: TipoAcorde
    /// Classe do baixo, quando não é a fundamental (inversão).
    public var baixo: Int?

    public init(fundamental: Int, tipo: TipoAcorde, baixo: Int? = nil) {
        self.fundamental = Nota.classe(fundamental)
        self.tipo = tipo
        self.baixo = baixo.map(Nota.classe)
    }

    /// «Dó maior», «Lá menor com sétima».
    public func nome(_ nomes: Nomes = .latinos, bemois: Bool = false) -> String {
        "\(Nota.nomeClasse(fundamental, nomes, bemois: bemois)) \(tipo.nome)"
    }

    /// «C», «Am7», «C/E».
    public func cifra(bemois: Bool = false) -> String {
        let f = Nota.nomeClasse(fundamental, .letras, bemois: bemois) + tipo.sufixo
        guard let b = baixo else { return f }
        return f + "/" + Nota.nomeClasse(b, .letras, bemois: bemois)
    }

    /// As notas do acorde no estado fundamental, a partir da oitava dada (Dó4 = oitava 4).
    public func tons(oitava: Int = 4) -> [Int] {
        let raiz = 12 * (oitava + 1) + fundamental
        return tipo.intervalos.sorted().map { raiz + $0 }
    }
}

public enum Acordes {
    /// O acorde formado pelas teclas premidas (em qualquer inversão), se for um conhecido.
    public static func identificar(_ tons: Set<Int>) -> Acorde? {
        guard let grave = tons.min() else { return nil }
        let classes = Set(tons.map(Nota.classe))
        guard classes.count >= 2 else { return nil }
        let baixo = Nota.classe(grave)
        var candidatos: [(Acorde, Int)] = []
        for (ordem, tipo) in TipoAcorde.allCases.enumerated() where tipo.intervalos.count == classes.count {
            for raiz in classes {
                let relativos = Set(classes.map { Nota.classe($0 - raiz) })
                if relativos == tipo.intervalos {
                    let acorde = Acorde(fundamental: raiz, tipo: tipo, baixo: raiz == baixo ? nil : baixo)
                    candidatos.append((acorde, (raiz == baixo ? 0 : 100) + ordem))
                }
            }
        }
        return candidatos.min { $0.1 < $1.1 }?.0
    }

    /// Os acordes dos exercícios, dos mais fáceis aos mais difíceis.
    public static let deTreino: [[Acorde]] = [
        [Acorde(fundamental: 0, tipo: .maior), Acorde(fundamental: 5, tipo: .maior), Acorde(fundamental: 7, tipo: .maior)],
        [Acorde(fundamental: 9, tipo: .menor), Acorde(fundamental: 2, tipo: .menor), Acorde(fundamental: 4, tipo: .menor)],
        [Acorde(fundamental: 2, tipo: .maior), Acorde(fundamental: 9, tipo: .maior), Acorde(fundamental: 4, tipo: .maior),
         Acorde(fundamental: 10, tipo: .maior), Acorde(fundamental: 3, tipo: .maior)],
        [Acorde(fundamental: 7, tipo: .setima), Acorde(fundamental: 2, tipo: .setima), Acorde(fundamental: 0, tipo: .setimaMaior),
         Acorde(fundamental: 9, tipo: .menorSetima), Acorde(fundamental: 11, tipo: .diminuto)],
    ]
}
