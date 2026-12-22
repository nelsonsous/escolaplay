import Foundation
import PianoCore

/// As chaves dos ajustes guardados (UserDefaults / @AppStorage).
enum Chave {
    static let entrada = "entrada"
    static let nomes = "nomes"
    static let mostrarNomes = "mostrarNomes"
    static let mostrarGuia = "mostrarGuia"
    static let vista = "vista"
    static let latenciaMs = "latenciaMs"
    static let tocarNoPiano = "tocarNoPiano"
    static let metronomo = "metronomo"
    static let acompanhamento = "acompanhamento"
    static let rigor = "rigor"
    static let desbloquearTudo = "desbloquearTudo"
    static let objetivoMinutos = "objetivoMinutos"
    static let instrumento = "instrumento"
    static let volumeApp = "volumeApp"
    static let volumeMetronomo = "volumeMetronomo"
    static let primeiraVez = "primeiraVez"
    static let lembrete = "lembrete"
    static let horaLembrete = "horaLembrete"
    static let mostrarDedos = "mostrarDedos"
    static let licaoInicial = "licaoInicial"
    static let favoritas = "favoritas"
}

enum Vista: String, CaseIterable, Identifiable {
    case pauta, cascata

    var id: String { rawValue }
    var nome: String { self == .pauta ? "Pauta" : "Cascata" }
    var icone: String { self == .pauta ? "music.note.list" : "rectangle.split.3x1" }
}

/// O que se vai tocar e como.
struct ConfigTocar: Identifiable, Hashable {
    var id = UUID()
    var peca: Peca
    /// O id da lição ou da peça (para o progresso).
    var referencia: String
    var titulo: String
    var maos: Set<Mao>
    var modo: Modo
    var andamento: Double
    var licaoId: String?
    /// Só estes compassos (para praticar um trecho).
    var trecho: ClosedRange<Int>?

    static func de(_ licao: Licao, peca: Peca) -> ConfigTocar {
        ConfigTocar(peca: peca, referencia: licao.id, titulo: "\(licao.id) · \(licao.titulo)", maos: licao.maos,
                    modo: licao.modo, andamento: licao.andamento, licaoId: licao.id)
    }

    static func de(_ licao: Licao) -> ConfigTocar? {
        Repertorio.peca(licao.pecaId).map { de(licao, peca: $0) }
    }

    static func de(_ peca: Peca, modo: Modo = .aprender, maos: Set<Mao>? = nil, andamento: Double = 1) -> ConfigTocar {
        ConfigTocar(peca: peca, referencia: peca.id, titulo: peca.titulo, maos: maos ?? peca.maos, modo: modo,
                    andamento: andamento)
    }
}

extension Set where Element == Mao {
    var descricao: String {
        if count == 2 { return "Duas mãos" }
        return contains(.direita) ? "Mão direita" : "Mão esquerda"
    }
}
