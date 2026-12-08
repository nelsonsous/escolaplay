import Foundation

public enum Mao: String, Codable, CaseIterable, Sendable, Hashable, Comparable {
    case direita, esquerda

    public var nome: String { self == .direita ? "Mão direita" : "Mão esquerda" }
    public var curto: String { self == .direita ? "D" : "E" }

    public static func < (a: Mao, b: Mao) -> Bool { a == .direita && b == .esquerda }
}

/// A fórmula de compasso (4/4, 3/4, 6/8…).
public struct Compasso: Codable, Hashable, Sendable {
    public var numerador: Int
    public var denominador: Int

    public init(_ numerador: Int, _ denominador: Int) {
        self.numerador = numerador
        self.denominador = denominador
    }

    /// Quantas semínimas cabem num compasso.
    public var batidas: Double { Double(numerador) * 4 / Double(denominador) }
    public var texto: String { "\(numerador)/\(denominador)" }

    /// Os tempos do metrónomo num compasso, em semínimas desde o início do compasso.
    /// Em 6/8, 9/8 e 12/8 conta-se a semínima com ponto.
    public var pulsos: [Double] {
        if denominador == 8 && numerador % 3 == 0 && numerador > 3 {
            return stride(from: 0.0, to: batidas, by: 1.5).map { $0 }
        }
        let passo = 4 / Double(denominador)
        return (0..<numerador).map { Double($0) * passo }
    }
}

/// Uma nota de uma peça. Tempos em semínimas (batidas) desde o início.
public struct NotaPeca: Codable, Hashable, Sendable {
    public var tom: Int
    public var inicio: Double
    public var duracao: Double
    public var mao: Mao
    public var dedo: Int?

    public init(tom: Int, inicio: Double, duracao: Double, mao: Mao, dedo: Int? = nil) {
        self.tom = tom
        self.inicio = inicio
        self.duracao = duracao
        self.mao = mao
        self.dedo = dedo
    }

    public var fim: Double { inicio + duracao }
}

/// Uma peça (música ou exercício) para tocar.
public struct Peca: Codable, Hashable, Identifiable, Sendable {
    public var id: String
    public var titulo: String
    public var autor: String
    public var nivel: Int
    /// Andamento de referência, em semínimas por minuto.
    public var bpm: Double
    public var compasso: Compasso
    /// Armação de clave: n.º de sustenidos (+) ou de bemóis (−).
    public var armacao: Int
    /// Semínimas antes do primeiro compasso completo.
    public var anacrusa: Double
    public var notas: [NotaPeca]
    public var nota: String?

    public init(id: String, titulo: String, autor: String = "", nivel: Int = 1, bpm: Double = 90,
                compasso: Compasso = Compasso(4, 4), armacao: Int = 0, anacrusa: Double = 0,
                notas: [NotaPeca], nota: String? = nil) {
        self.id = id
        self.titulo = titulo
        self.autor = autor
        self.nivel = nivel
        self.bpm = bpm
        self.compasso = compasso
        self.armacao = armacao
        self.anacrusa = anacrusa
        self.notas = notas.sorted { ($0.inicio, $0.tom) < ($1.inicio, $1.tom) }
        self.nota = nota
    }

    /// Onde acaba a última nota.
    public var fim: Double { notas.map(\.fim).max() ?? 0 }

    public var maos: Set<Mao> { Set(notas.map(\.mao)) }

    public var tomMinimo: Int { notas.map(\.tom).min() ?? Nota.doCentral }
    public var tomMaximo: Int { notas.map(\.tom).max() ?? Nota.doCentral }

    /// Escreve-se com bemóis quando a armação tem bemóis.
    public var usaBemois: Bool { armacao < 0 }

    /// O número do compasso de uma batida (1 = primeiro compasso completo; 0 = anacrusa).
    public func numeroDoCompasso(em batida: Double) -> Int {
        if anacrusa > 0 && batida < anacrusa - 1e-9 { return 0 }
        return Int(floor((batida - anacrusa) / compasso.batidas + 1e-9)) + 1
    }

    /// Onde começa o compasso n (o 0 é a anacrusa).
    public func inicioDoCompasso(_ n: Int) -> Double {
        n <= 0 ? 0 : anacrusa + Double(n - 1) * compasso.batidas
    }

    public var numeroDeCompassos: Int { notas.isEmpty ? 0 : numeroDoCompasso(em: max(0, fim - 1e-6)) }

    /// As batidas onde se desenham as barras de compasso.
    public var barras: [Double] {
        var res: [Double] = []
        var b = anacrusa > 0 ? anacrusa : compasso.batidas
        while b < fim - 1e-6 {
            res.append(b)
            b += compasso.batidas
        }
        res.append(fim)
        return res
    }

    /// Só os compassos de `de` a `ate` (inclusive), a começar em zero.
    public func recorte(de: Int, ate: Int) -> Peca {
        let a = inicioDoCompasso(max(de, 0))
        let b = inicioDoCompasso(max(ate, de) + 1)
        let escolhidas = notas
            .filter { $0.inicio >= a - 1e-9 && $0.inicio < b - 1e-9 }
            .map { n -> NotaPeca in
                var n = n
                n.inicio -= a
                return n
            }
        var p = self
        p.id = "\(id)#\(de)-\(ate)"
        p.notas = escolhidas
        p.anacrusa = de <= 0 ? anacrusa : 0
        return p
    }

    /// Os passos (notas que começam juntas) das mãos escolhidas.
    public func passos(maos: Set<Mao>, tolerancia: Double = 0.05) -> [Passo] {
        var res: [Passo] = []
        for (i, n) in notas.enumerated() where maos.contains(n.mao) {
            if var ultimo = res.last, n.inicio - ultimo.inicio <= tolerancia {
                ultimo.indices.append(i)
                ultimo.tons.insert(n.tom)
                res[res.count - 1] = ultimo
            } else {
                res.append(Passo(inicio: n.inicio, indices: [i], tons: [n.tom]))
            }
        }
        return res
    }
}

/// Notas que se tocam ao mesmo tempo (uma nota ou um acorde).
public struct Passo: Hashable, Sendable {
    public var inicio: Double
    /// Índices em `Peca.notas`.
    public var indices: [Int]
    public var tons: Set<Int>
}
