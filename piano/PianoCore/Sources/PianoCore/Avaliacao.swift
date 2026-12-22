import Foundation

/// Como se toca uma peça.
public enum Modo: String, Codable, CaseIterable, Sendable {
    /// A app espera pela nota certa (sem pressa).
    case aprender
    /// A peça anda ao ritmo do metrónomo e conta o tempo de cada nota.
    case tocar

    public var nome: String { self == .aprender ? "Aprender" : "Tocar" }
    public var descricao: String {
        self == .aprender ? "A app espera por ti em cada nota." : "Ao ritmo do metrónomo, conta o tempo de cada nota."
    }
}

public enum EstadoNota: Equatable, Sendable {
    case porTocar
    /// Certa; no modo Tocar, com o erro de tempo em ms (+ atrasada, − adiantada).
    case certa(erroMs: Double?)
    case falhada

    public var certa: Bool { if case .certa = self { return true }; return false }
}

public enum Reacao: Equatable, Sendable {
    /// Acertou na nota `indice` de `Peca.notas`.
    case certa(indice: Int)
    /// Nota que não estava na peça (ou fora de tempo).
    case errada
    /// Não conta (por exemplo, a mesma nota do acorde outra vez).
    case ignorada
}

/// O resumo de uma tentativa.
public struct Resultado: Codable, Hashable, Sendable {
    public var modo: Modo
    public var total: Int
    public var certas: Int
    public var falhadas: Int
    public var erradas: Int
    public var pontuacao: Int
    public var estrelas: Int
    /// Média do erro de tempo (+ atrasado, − adiantado), em ms.
    public var erroMedioMs: Double?
    public var erroAbsolutoMs: Double?
    public var desvioMs: Double?
    /// Desvio-padrão da força (velocidade MIDI) das notas certas.
    public var desvioForca: Double?
    /// Os compassos com mais problemas, do pior para o melhor.
    public var compassosDificeis: [Int]
    public var duracao: Double
    public var dicas: [String]
    /// O erro de tempo de cada nota certa, em ms (modo Tocar).
    public var errosMs: [Double] = []
    /// A qualidade de cada compasso (0 a 1), pelo número do compasso (0 = anacrusa).
    public var qualidadeCompassos: [Int: Double] = [:]

    public var precisao: Double { total == 0 ? 0 : Double(certas) / Double(total) }

    /// Quantas notas caem em cada faixa de tempo: muito cedo, cedo, a horas, tarde, muito tarde.
    public var distribuicaoRitmo: [Int] {
        var r = [0, 0, 0, 0, 0]
        for e in errosMs {
            let k = e < -80 ? 0 : e < -40 ? 1 : e <= 40 ? 2 : e <= 80 ? 3 : 4
            r[k] += 1
        }
        return r
    }

    public static func estrelas(_ pontuacao: Int) -> Int {
        pontuacao >= 90 ? 3 : pontuacao >= 75 ? 2 : pontuacao >= 50 ? 1 : 0
    }
}

func media(_ v: [Double]) -> Double? { v.isEmpty ? nil : v.reduce(0, +) / Double(v.count) }

func desvio(_ v: [Double]) -> Double? {
    guard v.count >= 2, let m = media(v) else { return nil }
    return (v.map { ($0 - m) * ($0 - m) }.reduce(0, +) / Double(v.count - 1)).squareRoot()
}

func piores(_ problemas: [Int: Double], maximo: Int = 3) -> [Int] {
    problemas.filter { $0.value >= 1 }
        .sorted { $0.value != $1.value ? $0.value > $1.value : $0.key < $1.key }
        .prefix(maximo).map(\.key)
}

// MARK: - Aprender: a app espera

public struct AvaliadorEspera: Sendable {
    public let peca: Peca
    public let passos: [Passo]
    public private(set) var indice = 0
    public private(set) var tocadasNoPasso: Set<Int> = []
    public private(set) var estados: [Int: EstadoNota] = [:]
    public private(set) var erradas = 0
    private var errosPorPasso: [Int]
    private var demoraPorPasso: [Double]
    private var inicioPasso: Double?
    private var comeco: Double?
    private var ultimo: Double = 0

    public init(peca: Peca, maos: Set<Mao>) {
        self.peca = peca
        passos = peca.passos(maos: maos)
        errosPorPasso = Array(repeating: 0, count: passos.count)
        demoraPorPasso = Array(repeating: 0, count: passos.count)
        for p in passos { for i in p.indices { estados[i] = .porTocar } }
    }

    public var terminado: Bool { indice >= passos.count }
    public var passoAtual: Passo? { indice < passos.count ? passos[indice] : nil }
    /// A batida onde está o cursor.
    public var batidaAtual: Double { passoAtual?.inicio ?? peca.fim }
    /// As notas que faltam tocar neste passo.
    public var emFalta: Set<Int> { (passoAtual?.tons ?? []).subtracting(tocadasNoPasso) }

    public mutating func comecar(em t: Double) {
        comeco = t
        inicioPasso = t
        ultimo = t
    }

    @discardableResult
    public mutating func tocar(_ tom: Int, em t: Double) -> Reacao {
        guard let passo = passoAtual else { return .ignorada }
        if comeco == nil { comecar(em: t) }
        ultimo = t
        guard passo.tons.contains(tom) else {
            erradas += 1
            errosPorPasso[indice] += 1
            return .errada
        }
        if tocadasNoPasso.contains(tom) { return .ignorada }
        tocadasNoPasso.insert(tom)
        var primeiro = passo.indices[0]
        for i in passo.indices where peca.notas[i].tom == tom {
            estados[i] = .certa(erroMs: nil)
            primeiro = i
        }
        if tocadasNoPasso == passo.tons {
            demoraPorPasso[indice] = t - (inicioPasso ?? t)
            indice += 1
            tocadasNoPasso = []
            inicioPasso = t
        }
        return .certa(indice: primeiro)
    }

    public func resultado() -> Resultado {
        let total = passos.reduce(0) { $0 + $1.indices.count }
        var certas = 0
        var problemas: [Int: Double] = [:]
        var bons: [Int: Double] = [:], todos: [Int: Double] = [:]
        for (k, p) in passos.enumerated() {
            if errosPorPasso[k] == 0 { certas += p.indices.count }
            let c = peca.numeroDoCompasso(em: p.inicio)
            let hesitou = demoraPorPasso[k] > 2.5 ? 1.0 : 0
            problemas[c, default: 0] += Double(errosPorPasso[k]) + hesitou
            todos[c, default: 0] += 1
            if errosPorPasso[k] == 0 && hesitou == 0 { bons[c, default: 0] += 1 }
        }
        let base = total == 0 ? 0 : Double(certas) / Double(total)
        let pontos = Int((100 * base).rounded())
        var r = Resultado(modo: .aprender, total: total, certas: certas, falhadas: 0, erradas: erradas,
                          pontuacao: pontos, estrelas: Resultado.estrelas(pontos), erroMedioMs: nil,
                          erroAbsolutoMs: nil, desvioMs: nil, desvioForca: nil,
                          compassosDificeis: piores(problemas), duracao: ultimo - (comeco ?? ultimo), dicas: [])
        r.qualidadeCompassos = todos.mapValues { _ in 0 }.merging(bons) { _, b in b }.reduce(into: [:]) { acc, kv in
            acc[kv.key] = kv.value / max(todos[kv.key] ?? 1, 1)
        }
        r.dicas = Dicas.para(r, andamento: 1)
        return r
    }
}

// MARK: - Tocar: ao ritmo

public struct AvaliadorTempo: Sendable {
    public struct Extra: Hashable, Sendable {
        public var tom: Int
        public var batida: Double
    }

    public let peca: Peca
    /// As notas a avaliar (índices em `Peca.notas`), por ordem.
    public let indices: [Int]
    public let segundosPorBatida: Double
    /// Até onde uma nota conta como certa, em segundos para cada lado.
    public let janela: Double
    public private(set) var estados: [Int: EstadoNota] = [:]
    public private(set) var extras: [Extra] = []
    private var forcas: [Double] = []
    private var cursor = 0
    private var ultimaBatida = 0.0

    /// `rigor` < 1 é mais tolerante, > 1 mais exigente.
    public init(peca: Peca, maos: Set<Mao>, bpm: Double, rigor: Double = 1) {
        self.peca = peca
        indices = peca.notas.indices.filter { maos.contains(peca.notas[$0].mao) }
        segundosPorBatida = 60 / max(bpm, 1)
        janela = min(0.25, max(0.12, 0.3 * segundosPorBatida)) / max(rigor, 0.25)
        for i in indices { estados[i] = .porTocar }
    }

    var janelaEmBatidas: Double { janela / segundosPorBatida }

    /// Uma nota tocada na batida `batida` (já com a latência descontada).
    @discardableResult
    public mutating func tocar(_ tom: Int, velocidade: Int, batida: Double) -> Reacao {
        ultimaBatida = max(ultimaBatida, batida)
        let jb = janelaEmBatidas
        var melhor: Int? = nil
        var menor = Double.infinity
        // as notas estão por ordem de início: procura-se só à volta da batida
        var lo = 0, hi = indices.count
        while lo < hi {
            let m = (lo + hi) / 2
            if peca.notas[indices[m]].inicio < batida - jb { lo = m + 1 } else { hi = m }
        }
        var k = lo
        while k < indices.count {
            let i = indices[k]
            let n = peca.notas[i]
            if n.inicio > batida + jb { break }
            if n.tom == tom, estados[i] == .porTocar {
                let d = abs(batida - n.inicio)
                if d < menor { menor = d; melhor = i }
            }
            k += 1
        }
        guard let i = melhor else {
            extras.append(Extra(tom: tom, batida: batida))
            return .errada
        }
        let erro = (batida - peca.notas[i].inicio) * segundosPorBatida * 1000
        estados[i] = .certa(erroMs: erro)
        forcas.append(Double(velocidade))
        return .certa(indice: i)
    }

    /// Marca como falhadas as notas cujo tempo já passou. Devolve-as.
    @discardableResult
    public mutating func avancar(ate batida: Double) -> [Int] {
        ultimaBatida = max(ultimaBatida, batida)
        var falhadas: [Int] = []
        while cursor < indices.count {
            let i = indices[cursor]
            guard peca.notas[i].inicio + janelaEmBatidas < batida else { break }
            if estados[i] == .porTocar {
                estados[i] = .falhada
                falhadas.append(i)
            }
            cursor += 1
        }
        return falhadas
    }

    /// Acabou quando passou a última nota (e a sua margem).
    public func terminado(em batida: Double) -> Bool {
        batida > (indices.last.map { peca.notas[$0].inicio } ?? 0) + janelaEmBatidas + 0.5
    }

    public func resultado(andamento: Double = 1) -> Resultado {
        let total = indices.count
        var certas = 0, falhadas = 0
        var erros: [Double] = []
        var problemas: [Int: Double] = [:]
        var bons: [Int: Double] = [:], todos: [Int: Double] = [:]
        let limite = janela * 1000 * 0.6
        for i in indices {
            let c = peca.numeroDoCompasso(em: peca.notas[i].inicio)
            todos[c, default: 0] += 1
            switch estados[i] ?? .porTocar {
            case let .certa(e):
                certas += 1
                if let e {
                    erros.append(e)
                    if abs(e) > limite { problemas[c, default: 0] += 0.5 } else { bons[c, default: 0] += 1 }
                } else {
                    bons[c, default: 0] += 1
                }
            case .falhada, .porTocar:
                falhadas += 1
                problemas[c, default: 0] += 1
            }
        }
        for x in extras {
            let c = peca.numeroDoCompasso(em: x.batida)
            problemas[c, default: 0] += 1
            todos[c, default: 0] += 1
        }

        let base = total == 0 ? 0 : Double(certas) / Double(total)
        let castigo = total == 0 ? 0 : min(0.3, 0.5 * Double(extras.count) / Double(total))
        let absoluto = media(erros.map(abs))
        let qualidade = absoluto.map { max(0, min(1, 1 - $0 / (janela * 1000))) } ?? 0
        let pontos = Int((100 * (0.75 * base * (1 - castigo) + 0.25 * qualidade * base)).rounded())

        var r = Resultado(modo: .tocar, total: total, certas: certas, falhadas: falhadas, erradas: extras.count,
                          pontuacao: pontos, estrelas: Resultado.estrelas(pontos), erroMedioMs: media(erros),
                          erroAbsolutoMs: absoluto, desvioMs: desvio(erros), desvioForca: desvio(forcas),
                          compassosDificeis: piores(problemas),
                          duracao: ultimaBatida * segundosPorBatida, dicas: [])
        r.errosMs = erros
        r.qualidadeCompassos = todos.reduce(into: [:]) { acc, kv in acc[kv.key] = (bons[kv.key] ?? 0) / max(kv.value, 1) }
        r.dicas = Dicas.para(r, andamento: andamento)
        return r
    }
}

// MARK: - Dicas

public enum Dicas {
    /// Conselhos curtos, do mais importante para o menos.
    public static func para(_ r: Resultado, andamento: Double) -> [String] {
        var d: [String] = []
        let total = max(r.total, 1)
        if r.modo == .tocar {
            if Double(r.falhadas) / Double(total) > 0.2 {
                d.append("Ficaram várias notas por tocar. Experimenta o modo Aprender: a app espera por ti.")
            }
            if let m = r.erroMedioMs, m > 35 {
                d.append("Estás a tocar um pouco atrasado (≈\(Int(m.rounded())) ms). Antecipa ligeiramente ou acerta a latência nos Ajustes.")
            } else if let m = r.erroMedioMs, m < -35 {
                d.append("Estás a adiantar-te (≈\(Int((-m).rounded())) ms). Respira e segue o metrónomo.")
            }
            if let s = r.desvioMs, s > 60 {
                d.append("O ritmo está irregular. Baixa o andamento e conta com o metrónomo.")
            }
            if let f = r.desvioForca, f > 18 {
                d.append("A força das notas varia muito. Procura um som mais uniforme.")
            }
        }
        if Double(r.erradas) / Double(total) > 0.15 {
            d.append("Houve muitas notas a mais. Olha para os números dos dedos na pauta.")
        }
        if !r.compassosDificeis.isEmpty {
            let lista = r.compassosDificeis.sorted().map { $0 == 0 ? "a anacrusa" : "\($0)" }
            let texto = lista.count == 1 ? "O compasso \(lista[0]) foi o mais difícil" : "Os compassos \(juntar(lista)) foram os mais difíceis"
            d.append("\(texto). Pratica-os em ciclo, mais devagar.")
        }
        if r.estrelas == 3 {
            if r.modo == .aprender {
                d.append("Excelente! Agora experimenta o modo Tocar, ao ritmo.")
            } else if andamento < 0.99 {
                d.append("Excelente! Sobe o andamento para \(Int(min(1, andamento + 0.1) * 100))%.")
            } else {
                d.append("Excelente! Esta já está dominada.")
            }
        }
        return d
    }

    static func juntar(_ v: [String]) -> String {
        guard v.count > 1 else { return v.first ?? "" }
        return v.dropLast().joined(separator: ", ") + " e " + v.last!
    }
}
