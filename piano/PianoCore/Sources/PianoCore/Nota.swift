import Foundation

/// Como se escrevem os nomes das notas.
public enum Nomes: String, Codable, CaseIterable, Sendable {
    /// Dó, Ré, Mi…
    case latinos
    /// C, D, E…
    case letras

    public var titulo: String { self == .latinos ? "Dó Ré Mi" : "C D E" }
}

/// Notas como números MIDI (Dó central = 60 = C4).
public enum Nota {
    public static let doCentral = 60
    public static let primeira = 21   // Lá0, a tecla mais grave de um piano de 88 teclas
    public static let ultima = 108    // Dó8, a mais aguda

    public static func frequencia(_ tom: Int, la: Double = 440) -> Double {
        la * pow(2, Double(tom - 69) / 12)
    }

    /// O tom mais próximo de uma frequência e quantos cêntimos está acima (+) ou abaixo (−).
    public static func tom(daFrequencia f: Double, la: Double = 440) -> (tom: Int, cents: Double)? {
        guard f > 0, f.isFinite else { return nil }
        let exato = 69 + 12 * log2(f / la)
        let t = Int(exato.rounded())
        return (t, (exato - Double(t)) * 100)
    }

    public static func classe(_ tom: Int) -> Int { ((tom % 12) + 12) % 12 }

    /// Oitava científica: Dó central é Dó4.
    public static func oitava(_ tom: Int) -> Int { Int(floor(Double(tom) / 12)) - 1 }

    public static func ehPreta(_ tom: Int) -> Bool { [1, 3, 6, 8, 10].contains(classe(tom)) }

    static let latinosSustenidos = ["Dó", "Dó♯", "Ré", "Ré♯", "Mi", "Fá", "Fá♯", "Sol", "Sol♯", "Lá", "Lá♯", "Si"]
    static let latinosBemois = ["Dó", "Ré♭", "Ré", "Mi♭", "Mi", "Fá", "Sol♭", "Sol", "Lá♭", "Lá", "Si♭", "Si"]
    static let letrasSustenidos = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"]
    static let letrasBemois = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"]

    /// O nome de uma classe de notas (0 = Dó … 11 = Si).
    public static func nomeClasse(_ classe: Int, _ nomes: Nomes = .latinos, bemois: Bool = false) -> String {
        let c = ((classe % 12) + 12) % 12
        switch (nomes, bemois) {
        case (.latinos, false): return latinosSustenidos[c]
        case (.latinos, true): return latinosBemois[c]
        case (.letras, false): return letrasSustenidos[c]
        case (.letras, true): return letrasBemois[c]
        }
    }

    /// O nome de uma nota, com a oitava se pedida (Dó4, C4).
    public static func nome(_ tom: Int, _ nomes: Nomes = .latinos, bemois: Bool = false, comOitava: Bool = false) -> String {
        let base = nomeClasse(classe(tom), nomes, bemois: bemois)
        return comOitava ? "\(base)\(oitava(tom))" : base
    }

    /// As teclas brancas entre dois tons (inclusive).
    public static func brancas(de a: Int, ate b: Int) -> [Int] {
        guard a <= b else { return [] }
        return (a...b).filter { !ehPreta($0) }
    }
}
