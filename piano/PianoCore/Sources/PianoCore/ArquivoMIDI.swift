import Foundation

/// Lê ficheiros MIDI (.mid, Standard MIDI File, formatos 0 e 1) e faz deles uma peça.
public enum ArquivoMIDI {
    public enum Erro: Error, Equatable, CustomStringConvertible {
        case naoEMIDI
        case formatoSMPTE
        case truncado
        case semNotas

        public var description: String {
            switch self {
            case .naoEMIDI: return "O ficheiro não é um MIDI."
            case .formatoSMPTE: return "Este MIDI usa tempo SMPTE, que a app não lê."
            case .truncado: return "O ficheiro MIDI está incompleto."
            case .semNotas: return "O ficheiro MIDI não tem notas de piano."
            }
        }
    }

    struct NotaBruta {
        var tom: Int
        var inicio: Int
        var fim: Int
        var pista: Int
    }

    struct Leitor {
        let b: [UInt8]
        var i = 0

        mutating func byte() throws -> UInt8 {
            guard i < b.count else { throw Erro.truncado }
            defer { i += 1 }
            return b[i]
        }

        mutating func u16() throws -> Int { Int(try byte()) << 8 | Int(try byte()) }

        mutating func u32() throws -> Int {
            var v = 0
            for _ in 0..<4 { v = v << 8 | Int(try byte()) }
            return v
        }

        mutating func vlq() throws -> Int {
            var v = 0
            for _ in 0..<4 {
                let c = try byte()
                v = v << 7 | Int(c & 0x7F)
                if c & 0x80 == 0 { return v }
            }
            return v
        }

        mutating func texto(_ n: Int) throws -> String {
            guard n >= 0, i + n <= b.count else { throw Erro.truncado }
            defer { i += n }
            return String(decoding: b[i..<(i + n)], as: UTF8.self)
        }

        mutating func saltar(_ n: Int) throws {
            guard n >= 0, i + n <= b.count else { throw Erro.truncado }
            i += n
        }
    }

    public static func ler(_ dados: Data, id: String, titulo: String? = nil) throws -> Peca {
        var r = Leitor(b: [UInt8](dados))
        guard (try? r.texto(4)) == "MThd" else { throw Erro.naoEMIDI }
        let tamanhoCabecalho = try r.u32()
        _ = try r.u16()                       // formato
        let pistas = try r.u16()
        let divisao = try r.u16()
        try r.saltar(tamanhoCabecalho - 6)
        if divisao & 0x8000 != 0 { throw Erro.formatoSMPTE }
        let porSeminima = Double(max(divisao, 1))

        var usPorSeminima: Int? = nil
        var compasso: Compasso? = nil
        var armacao: Int? = nil
        var nomes: [String] = []
        var notas: [NotaBruta] = []

        var pista = 0
        while pista < pistas && r.i + 8 <= r.b.count {
            let tipo = try r.texto(4)
            let tamanho = try r.u32()
            let fimPista = min(r.i + tamanho, r.b.count)
            guard tipo == "MTrk" else {
                r.i = fimPista
                continue
            }
            var tick = 0
            var estado: UInt8? = nil
            var abertas: [Int: [(inicio: Int, vel: Int)]] = [:]
            while r.i < fimPista {
                tick += try r.vlq()
                let primeiro = try r.byte()
                if primeiro == 0xFF {
                    let meta = try r.byte()
                    let n = try r.vlq()
                    let inicioMeta = r.i
                    switch meta {
                    case 0x51 where n == 3:
                        let us = Int(try r.byte()) << 16 | Int(try r.byte()) << 8 | Int(try r.byte())
                        if usPorSeminima == nil, us > 0 { usPorSeminima = us }
                    case 0x58 where n >= 2:
                        let nn = Int(try r.byte())
                        let dd = Int(try r.byte())
                        if compasso == nil, nn > 0, dd < 6 { compasso = Compasso(nn, 1 << dd) }
                    case 0x59 where n >= 1:
                        let sf = Int(Int8(bitPattern: try r.byte()))
                        if armacao == nil, (-7...7).contains(sf) { armacao = sf }
                    case 0x03:
                        let t = try r.texto(n).trimmingCharacters(in: .whitespacesAndNewlines)
                        if !t.isEmpty && nomes.count <= pista { nomes.append(t) }
                    default:
                        break
                    }
                    r.i = inicioMeta
                    try r.saltar(n)
                    if meta == 0x2F { break }
                    continue
                }
                if primeiro == 0xF0 || primeiro == 0xF7 {
                    try r.saltar(try r.vlq())
                    continue
                }
                var s: UInt8
                var d1: UInt8
                if primeiro & 0x80 != 0 {
                    s = primeiro
                    estado = primeiro
                    d1 = try (LeitorMIDI.tamanho(s) > 0 ? r.byte() : 0)
                } else {
                    guard let e = estado else { throw Erro.truncado }
                    s = e
                    d1 = primeiro
                }
                let d2: UInt8 = try (LeitorMIDI.tamanho(s) > 1 ? r.byte() : 0)
                let canal = Int(s & 0x0F)
                guard canal != 9 else { continue }  // bateria
                let chave = canal << 8 | Int(d1)
                switch s & 0xF0 {
                case 0x90 where d2 > 0:
                    abertas[chave, default: []].append((tick, Int(d2)))
                case 0x80, 0x90:
                    if var fila = abertas[chave], !fila.isEmpty {
                        let a = fila.removeFirst()
                        abertas[chave] = fila
                        notas.append(NotaBruta(tom: Int(d1), inicio: a.inicio, fim: max(tick, a.inicio + 1), pista: pista))
                    }
                default:
                    break
                }
            }
            // notas que ficaram por fechar acabam com a pista
            for (chave, fila) in abertas {
                for a in fila {
                    notas.append(NotaBruta(tom: chave & 0x7F, inicio: a.inicio, fim: max(tick, a.inicio + Int(porSeminima)), pista: pista))
                }
            }
            r.i = fimPista
            pista += 1
        }

        guard !notas.isEmpty else { throw Erro.semNotas }

        // as mãos: com duas pistas, a mais aguda é a direita; senão, divide-se no Dó central
        let pistasComNotas = Set(notas.map(\.pista))
        var maoDaPista: [Int: Mao] = [:]
        if pistasComNotas.count == 2 {
            let medias = pistasComNotas.map { p -> (Int, Double) in
                let t = notas.filter { $0.pista == p }.map { Double($0.tom) }
                return (p, t.reduce(0, +) / Double(t.count))
            }.sorted { $0.1 > $1.1 }
            maoDaPista[medias[0].0] = .direita
            maoDaPista[medias[1].0] = .esquerda
        }

        let grelha = 24.0  // quantiza a 1/24 de semínima (semicolcheias e tercinas)
        func q(_ ticks: Int) -> Double { (Double(ticks) / porSeminima * grelha).rounded() / grelha }

        let compassoFinal = compasso ?? Compasso(4, 4)
        let primeiro = notas.map(\.inicio).min() ?? 0
        let deslocar = floor(q(primeiro) / compassoFinal.batidas) * compassoFinal.batidas

        var resultado: [NotaPeca] = notas.prefix(20000).map { n in
            let inicio = q(n.inicio) - deslocar
            let duracao = max(q(n.fim) - q(n.inicio), 1 / grelha)
            let mao = maoDaPista[n.pista] ?? (n.tom >= Nota.doCentral ? .direita : .esquerda)
            return NotaPeca(tom: n.tom, inicio: inicio, duracao: duracao, mao: mao)
        }
        // a mesma tecla duas vezes ao mesmo tempo conta uma só
        var vistas = Set<String>()
        resultado = resultado.filter { vistas.insert("\($0.tom)@\($0.inicio)").inserted }

        let bpm = usPorSeminima.map { (60_000_000 / Double($0)).rounded() } ?? 120
        let nome = titulo ?? nomes.first ?? "Peça importada"
        let maxTom = resultado.map(\.tom).max() ?? 60
        let minTom = resultado.map(\.tom).min() ?? 60
        let nivel = resultado.count > 600 || maxTom - minTom > 36 ? 5 : resultado.count > 250 ? 4 : 3
        return Peca(id: id, titulo: nome, autor: "Importada", nivel: nivel, bpm: min(max(bpm, 30), 240),
                    compasso: compassoFinal, armacao: armacao ?? 0, anacrusa: 0, notas: resultado)
    }
}
