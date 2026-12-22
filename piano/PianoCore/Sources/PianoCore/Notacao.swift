import Foundation

/// Uma escrita curta para as peças da app.
///
/// - Notas: `C4`, `F#4`, `Bb3` (Dó central = C4).
/// - Duração depois de `:` — `w` semibreve, `h` mínima, `q` semínima, `e` colcheia, `s` semicolcheia;
///   `.` no fim é pontuada (`q.`). A duração mantém-se até mudar (`C4:e D4 E4` são três colcheias).
/// - Acordes com `+`: `C4+E4+G4:h`.
/// - Pausa: `r` (`r:q`).
/// - Dedos com `@`: `C4@1`, e num acorde por ordem: `C4+E4+G4:w@135`.
/// - `|` separa os compassos (serve para confirmar as contas).
public enum Notacao {
    public struct Erro: Error, CustomStringConvertible, Equatable {
        public let description: String
    }

    public struct Leitura: Sendable {
        public var notas: [NotaPeca]
        /// A duração de cada compasso, pela ordem.
        public var compassos: [Double]
        public var fim: Double
    }

    static let duracoes: [Character: Double] = ["w": 4, "h": 2, "q": 1, "e": 0.5, "s": 0.25, "t": 0.125]
    static let letras: [Character: Int] = ["C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11]

    /// O tom MIDI de uma nota escrita (`C4` → 60).
    public static func tom(de texto: String) -> Int? {
        var resto = Substring(texto)
        guard let letra = resto.first, let base = letras[letra] else { return nil }
        resto = resto.dropFirst()
        var alteracao = 0
        while let c = resto.first, c == "#" || c == "b" {
            alteracao += c == "#" ? 1 : -1
            resto = resto.dropFirst()
        }
        guard !resto.isEmpty, let oitava = Int(resto), (-1...9).contains(oitava) else { return nil }
        let t = 12 * (oitava + 1) + base + alteracao
        return (0...127).contains(t) ? t : nil
    }

    public static func ler(_ texto: String, mao: Mao, inicio: Double = 0) throws -> Leitura {
        var notas: [NotaPeca] = []
        var compassos: [Double] = []
        var t = inicio
        var inicioCompasso = inicio
        var duracao = 1.0

        for parte in texto.split(whereSeparator: { $0.isWhitespace }) {
            let token = String(parte)
            if token == "|" {
                compassos.append(t - inicioCompasso)
                inicioCompasso = t
                continue
            }
            // dedos
            var corpo = token
            var dedos: [Int] = []
            if let arroba = token.firstIndex(of: "@") {
                corpo = String(token[..<arroba])
                let ds = token[token.index(after: arroba)...]
                for c in ds {
                    guard let d = c.wholeNumberValue, (1...5).contains(d) else {
                        throw Erro(description: "Dedo inválido em «\(token)»")
                    }
                    dedos.append(d)
                }
            }
            // duração
            var alturas = corpo
            if let doisPontos = corpo.firstIndex(of: ":") {
                alturas = String(corpo[..<doisPontos])
                var d = corpo[corpo.index(after: doisPontos)...]
                var pontuada = false
                if d.hasSuffix(".") {
                    pontuada = true
                    d = d.dropLast()
                }
                guard d.count == 1, let letra = d.first, let valor = duracoes[letra] else {
                    throw Erro(description: "Duração inválida em «\(token)»")
                }
                duracao = pontuada ? valor * 1.5 : valor
            }
            if alturas == "r" {
                t += duracao
                continue
            }
            let nomes = alturas.split(separator: "+").map(String.init)
            var tons: [Int] = []
            for n in nomes {
                guard let tom = tom(de: n) else { throw Erro(description: "Nota inválida «\(n)» em «\(token)»") }
                tons.append(tom)
            }
            if !dedos.isEmpty && dedos.count != tons.count {
                throw Erro(description: "Número de dedos diferente do de notas em «\(token)»")
            }
            for (i, tom) in tons.enumerated() {
                notas.append(NotaPeca(tom: tom, inicio: t, duracao: duracao, mao: mao, dedo: dedos.isEmpty ? nil : dedos[i]))
            }
            t += duracao
        }
        if t - inicioCompasso > 1e-9 { compassos.append(t - inicioCompasso) }
        return Leitura(notas: notas, compassos: compassos, fim: t)
    }

    /// Confirma que os compassos têm a duração certa: o primeiro pode ser a anacrusa,
    /// o último pode ficar mais curto. Devolve os problemas encontrados.
    public static func problemas(_ leitura: Leitura, compasso: Compasso, anacrusa: Double) -> [String] {
        var res: [String] = []
        let alvo = compasso.batidas
        for (i, d) in leitura.compassos.enumerated() {
            let primeiro = i == 0
            let ultimo = i == leitura.compassos.count - 1
            if primeiro && anacrusa > 0 {
                if abs(d - anacrusa) > 1e-6 { res.append("anacrusa com \(d) em vez de \(anacrusa)") }
                continue
            }
            if ultimo {
                if d > alvo + 1e-6 { res.append("último compasso com \(d) batidas") }
                continue
            }
            if abs(d - alvo) > 1e-6 {
                let n = anacrusa > 0 ? i : i + 1
                res.append("compasso \(n) com \(d) batidas em vez de \(alvo)")
            }
        }
        return res
    }
}
