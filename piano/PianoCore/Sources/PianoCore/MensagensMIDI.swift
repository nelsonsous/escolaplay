import Foundation

/// As mensagens MIDI que interessam à app.
public enum MensagemMIDI: Equatable, Sendable {
    case notaLigada(tom: Int, velocidade: Int, canal: Int)
    case notaDesligada(tom: Int, canal: Int)
    case controlo(numero: Int, valor: Int, canal: Int)

    /// O pedal de sustentação (CC 64).
    public var pedal: Bool? {
        if case let .controlo(64, valor, _) = self { return valor >= 64 }
        return nil
    }
}

public enum LeitorMIDI {
    /// Uma palavra UMP (Universal MIDI Packet) de 32 bits com uma mensagem MIDI 1.0 (tipo 2).
    public static func deUMP(_ palavra: UInt32) -> MensagemMIDI? {
        guard palavra >> 28 == 0x2 else { return nil }
        let estado = UInt8((palavra >> 16) & 0xFF)
        let d1 = Int((palavra >> 8) & 0x7F)
        let d2 = Int(palavra & 0x7F)
        return mensagem(estado: estado, d1, d2)
    }

    public static func mensagem(estado: UInt8, _ d1: Int, _ d2: Int) -> MensagemMIDI? {
        let canal = Int(estado & 0x0F)
        switch estado & 0xF0 {
        case 0x90:
            return d2 == 0 ? .notaDesligada(tom: d1, canal: canal) : .notaLigada(tom: d1, velocidade: d2, canal: canal)
        case 0x80:
            return .notaDesligada(tom: d1, canal: canal)
        case 0xB0:
            return .controlo(numero: d1, valor: d2, canal: canal)
        default:
            return nil
        }
    }

    /// Quantos bytes de dados tem uma mensagem de canal.
    static func tamanho(_ estado: UInt8) -> Int {
        switch estado & 0xF0 {
        case 0xC0, 0xD0: return 1
        case 0x80, 0x90, 0xA0, 0xB0, 0xE0: return 2
        default: return 0
        }
    }

    /// Bytes MIDI 1.0 (com «running status»; ignora as mensagens de sistema).
    public static func deBytes(_ bytes: [UInt8]) -> [MensagemMIDI] {
        var res: [MensagemMIDI] = []
        var estado: UInt8? = nil
        var i = 0
        while i < bytes.count {
            let b = bytes[i]
            if b >= 0xF8 { i += 1; continue }               // tempo real
            if b == 0xF0 {                                   // sysex
                while i < bytes.count && bytes[i] != 0xF7 { i += 1 }
                i += 1
                continue
            }
            if b >= 0xF0 { estado = nil; i += 1; continue }  // comuns do sistema
            if b & 0x80 != 0 {
                estado = b
                i += 1
            }
            guard let s = estado else { i += 1; continue }
            let n = tamanho(s)
            guard i + n <= bytes.count else { break }
            let d1 = n > 0 ? Int(bytes[i] & 0x7F) : 0
            let d2 = n > 1 ? Int(bytes[i + 1] & 0x7F) : 0
            if let m = mensagem(estado: s, d1, d2) { res.append(m) }
            i += n
        }
        return res
    }

    /// A palavra UMP (MIDI 1.0, grupo 0) para enviar uma mensagem.
    public static func paraUMP(_ m: MensagemMIDI) -> UInt32 {
        let (estado, d1, d2): (Int, Int, Int)
        switch m {
        case let .notaLigada(tom, velocidade, canal): (estado, d1, d2) = (0x90 | canal, tom, velocidade)
        case let .notaDesligada(tom, canal): (estado, d1, d2) = (0x80 | canal, tom, 0)
        case let .controlo(numero, valor, canal): (estado, d1, d2) = (0xB0 | canal, numero, valor)
        }
        return UInt32(0x2) << 28 | UInt32(estado & 0xFF) << 16 | UInt32(d1 & 0x7F) << 8 | UInt32(d2 & 0x7F)
    }
}
