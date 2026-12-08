import Foundation

/// Deteção da altura (YIN) e das notas tocadas, para quem toca sem MIDI.
/// Uma nota de cada vez: os acordes só se reconhecem por MIDI.
public enum DetecaoAltura {
    /// A frequência fundamental de um bloco de som, e quão clara é (0 a 1).
    public static func yin(_ x: UnsafeBufferPointer<Float>, taxa: Double, minimo: Double = 55,
                           maximo: Double = 2100, limiar: Float = 0.15) -> (frequencia: Double, clareza: Double)? {
        let n = x.count
        let tauMax = min(n / 2, Int(taxa / minimo))
        let tauMin = max(2, Int(taxa / maximo))
        guard tauMax > tauMin + 2 else { return nil }
        let w = n - tauMax
        var d = [Float](repeating: 0, count: tauMax + 1)
        for tau in 1...tauMax {
            var soma: Float = 0
            var j = 0
            while j < w {
                let dif = x[j] - x[j + tau]
                soma += dif * dif
                j += 1
            }
            d[tau] = soma
        }
        // diferença normalizada cumulativa
        var cmnd = [Float](repeating: 1, count: tauMax + 1)
        var acumulado: Float = 0
        for tau in 1...tauMax {
            acumulado += d[tau]
            cmnd[tau] = acumulado > 0 ? d[tau] * Float(tau) / acumulado : 1
        }
        var tau = tauMin
        var escolhido: Int? = nil
        while tau <= tauMax {
            if cmnd[tau] < limiar {
                while tau + 1 <= tauMax && cmnd[tau + 1] < cmnd[tau] { tau += 1 }
                escolhido = tau
                break
            }
            tau += 1
        }
        guard let t = escolhido else { return nil }
        // interpolação parabólica
        var refinado = Double(t)
        if t > 1 && t < tauMax {
            let a = Double(cmnd[t - 1]), b = Double(cmnd[t]), c = Double(cmnd[t + 1])
            let den = a + c - 2 * b
            if abs(den) > 1e-12 { refinado += 0.5 * (a - c) / den }
        }
        return (taxa / refinado, Double(1 - cmnd[t]))
    }

    public static func yin(_ x: [Float], taxa: Double) -> (frequencia: Double, clareza: Double)? {
        x.withUnsafeBufferPointer { yin($0, taxa: taxa) }
    }

    public static func rms(_ x: UnsafeBufferPointer<Float>) -> Float {
        guard !x.isEmpty else { return 0 }
        var s: Float = 0
        for v in x { s += v * v }
        return (s / Float(x.count)).squareRoot()
    }
}

public enum EventoNota: Equatable, Sendable {
    case ligar(Int)
    case desligar(Int)
}

/// Transforma a altura e o volume de cada bloco em notas ligadas e desligadas.
public struct DetetorDeNotas: Sendable {
    public var limiarSilencio: Float
    public private(set) var notaAtual: Int?
    private var candidato: Int?
    private var contagem = 0
    private var rmsAnterior: Float = 0

    public init(limiarSilencio: Float = 0.01) { self.limiarSilencio = limiarSilencio }

    public mutating func processar(frequencia: Double?, rms: Float) -> [EventoNota] {
        var ev: [EventoNota] = []
        defer { rmsAnterior = rms }
        if rms < limiarSilencio {
            if let n = notaAtual { ev.append(.desligar(n)) }
            notaAtual = nil
            candidato = nil
            contagem = 0
            return ev
        }
        let ataque = rms > rmsAnterior * 2 && rms > limiarSilencio * 3
        guard let f = frequencia, let (tom, cents) = Nota.tom(daFrequencia: f), abs(cents) < 45,
              (Nota.primeira...Nota.ultima).contains(tom) else { return ev }
        if tom == candidato { contagem += 1 } else { candidato = tom; contagem = 1 }
        guard contagem >= 2 else { return ev }
        if notaAtual != tom {
            if let n = notaAtual { ev.append(.desligar(n)) }
            notaAtual = tom
            ev.append(.ligar(tom))
        } else if ataque {
            ev.append(.desligar(tom))
            ev.append(.ligar(tom))
        }
        return ev
    }
}
