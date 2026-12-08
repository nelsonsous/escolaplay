import Foundation

/// Gerador pseudo-aleatório com semente (SplitMix64): o mesmo resultado em todo o lado.
public struct Aleatorio: RandomNumberGenerator, Sendable {
    var estado: UInt64

    public init(semente: UInt64) { estado = semente }

    public mutating func next() -> UInt64 {
        estado &+= 0x9E37_79B9_7F4A_7C15
        var z = estado
        z = (z ^ (z >> 30)) &* 0xBF58_476D_1CE4_E5B9
        z = (z ^ (z >> 27)) &* 0x94D0_49BB_1331_11EB
        return z ^ (z >> 31)
    }
}

/// Ler notas na pauta e tocá-las: as que custam mais aparecem mais vezes.
public struct TreinoLeitura: Sendable {
    public struct Pergunta: Equatable, Sendable {
        public var tom: Int
        public var clave: Clave
    }

    public var claves: Set<Clave>
    public var nivel: Int
    public private(set) var pesos: [Int: Double] = [:]
    public private(set) var certas = 0
    public private(set) var erradas = 0

    public init(claves: Set<Clave>, nivel: Int, historico: [Int: (acertos: Int, erros: Int)] = [:]) {
        self.claves = claves.isEmpty ? [.sol] : claves
        self.nivel = max(1, min(3, nivel))
        for t in tons {
            let h = historico[t] ?? (0, 0)
            pesos[t] = TreinoLeitura.peso(acertos: h.acertos, erros: h.erros)
        }
    }

    static func peso(acertos: Int, erros: Int) -> Double {
        max(0.5, min(5, 1 + 2 * Double(erros) - 0.25 * Double(acertos)))
    }

    /// As teclas brancas de cada clave e nível.
    public static func alcance(_ clave: Clave, nivel: Int) -> ClosedRange<Int> {
        switch (clave, nivel) {
        case (.sol, 1): return 60...67   // Dó4–Sol4
        case (.sol, 2): return 60...72   // Dó4–Dó5
        case (.sol, _): return 57...84   // Lá3–Dó6
        case (.fa, 1): return 48...55    // Dó3–Sol3
        case (.fa, 2): return 43...60    // Sol2–Dó4
        case (.fa, _): return 36...64    // Dó2–Mi4
        }
    }

    public var tons: [Int] {
        Array(Set(claves.flatMap { Nota.brancas(de: TreinoLeitura.alcance($0, nivel: nivel).lowerBound,
                                                ate: TreinoLeitura.alcance($0, nivel: nivel).upperBound) })).sorted()
    }

    func clave(de tom: Int) -> Clave {
        if claves.count == 1 { return claves.first! }
        return tom >= Nota.doCentral ? .sol : .fa
    }

    public mutating func proxima<G: RandomNumberGenerator>(_ rng: inout G, evitar: Int? = nil) -> Pergunta {
        let opcoes = tons.filter { $0 != evitar }
        let total = opcoes.reduce(0) { $0 + (pesos[$1] ?? 1) }
        var x = Double.random(in: 0..<max(total, 1e-9), using: &rng)
        for t in opcoes {
            x -= pesos[t] ?? 1
            if x < 0 { return Pergunta(tom: t, clave: clave(de: t)) }
        }
        let t = opcoes.last ?? Nota.doCentral
        return Pergunta(tom: t, clave: clave(de: t))
    }

    public mutating func registar(_ tom: Int, certo: Bool) {
        let p = pesos[tom] ?? 1
        pesos[tom] = certo ? max(0.5, p - 0.25) : min(5, p + 2)
        if certo { certas += 1 } else { erradas += 1 }
    }
}

/// Conta o tempo a tocar: só contam os intervalos curtos entre notas.
public struct ContadorPratica: Sendable {
    public var pausaMaxima: Double
    public private(set) var segundos: Double = 0
    private var ultimo: Double?

    public init(pausaMaxima: Double = 8) { self.pausaMaxima = pausaMaxima }

    public mutating func registar(em t: Double) {
        if let u = ultimo, t > u, t - u <= pausaMaxima { segundos += t - u }
        ultimo = t
    }
}

public enum Calibracao {
    /// O atraso típico (mediana, em ms) entre os cliques do metrónomo e as notas tocadas com eles.
    /// Só contam os toques a menos de 250 ms de um clique; são precisos pelo menos 4.
    public static func latencia(toques: [Double], cliques: [Double]) -> Double? {
        guard !cliques.isEmpty else { return nil }
        var difs: [Double] = []
        for t in toques {
            let c = cliques.min { abs($0 - t) < abs($1 - t) }!
            let d = t - c
            if abs(d) <= 0.25 { difs.append(d * 1000) }
        }
        guard difs.count >= 4 else { return nil }
        let s = difs.sorted()
        return s.count % 2 == 1 ? s[s.count / 2] : (s[s.count / 2 - 1] + s[s.count / 2]) / 2
    }
}

/// Os sons que a app toca: demonstração, acompanhamento e metrónomo.
public struct EventoSom: Hashable, Sendable {
    public enum Tipo: Hashable, Sendable {
        case ligar(tom: Int, velocidade: Int)
        case desligar(tom: Int)
        case clique(forte: Bool)
    }

    /// Em batidas desde o início da peça.
    public var batida: Double
    public var tipo: Tipo
}

public enum Sequencia {
    /// As notas das mãos pedidas, como eventos de ligar e desligar, a partir de `desde`.
    public static func notas(_ peca: Peca, maos: Set<Mao>, desde: Double = 0) -> [EventoSom] {
        var res: [EventoSom] = []
        for n in peca.notas where maos.contains(n.mao) && n.inicio >= desde - 1e-9 {
            res.append(EventoSom(batida: n.inicio, tipo: .ligar(tom: n.tom, velocidade: n.mao == .direita ? 80 : 64)))
            res.append(EventoSom(batida: n.inicio + max(n.duracao * 0.95, n.duracao - 0.05), tipo: .desligar(tom: n.tom)))
        }
        return res.sorted { $0.batida < $1.batida }
    }

    /// Os cliques do metrónomo de `desde` até `ate` (o primeiro tempo de cada compasso é forte).
    /// `desde` pode ser negativo: é a contagem antes de começar.
    public static func cliques(_ peca: Peca, desde: Double, ate: Double) -> [EventoSom] {
        var res: [EventoSom] = []
        let barra = peca.compasso.batidas
        let pulsos = peca.compasso.pulsos
        var k = Int(floor((desde - peca.anacrusa) / barra))
        while peca.anacrusa + Double(k) * barra <= ate + 1e-9 {
            let base = peca.anacrusa + Double(k) * barra
            for (i, p) in pulsos.enumerated() {
                let b = base + p
                if b >= desde - 1e-9 && b <= ate + 1e-9 {
                    res.append(EventoSom(batida: b, tipo: .clique(forte: i == 0)))
                }
            }
            k += 1
        }
        return res
    }
}
