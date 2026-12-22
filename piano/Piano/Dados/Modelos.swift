import Foundation
import SwiftData
import PianoCore

// Tudo com valores por omissão e sem `unique`, para se poder ligar ao iCloud (CloudKit) mais tarde.

/// Uma vez que se tocou uma lição ou peça.
@Model
final class Tentativa {
    var data: Date = Date()
    /// O id da lição ou da peça.
    var referencia: String = ""
    var pecaId: String = ""
    var titulo: String = ""
    var modo: String = Modo.aprender.rawValue
    var maos: String = "D"
    var andamento: Double = 1
    var pontuacao: Int = 0
    var estrelas: Int = 0
    var precisao: Double = 0
    var erroMedioMs: Double?
    var duracao: Double = 0
    var compassosDificeis: [Int] = []
    var trecho: Bool = false

    init(config: ConfigTocar, resultado r: Resultado) {
        referencia = config.referencia
        pecaId = config.peca.id
        titulo = config.titulo
        modo = config.modo.rawValue
        maos = config.maos.sorted().map(\.curto).joined()
        andamento = config.andamento
        pontuacao = r.pontuacao
        estrelas = r.estrelas
        precisao = r.precisao
        erroMedioMs = r.erroMedioMs
        duracao = r.duracao
        compassosDificeis = r.compassosDificeis
        trecho = config.trecho != nil
    }

    var modoTocar: Modo { Modo(rawValue: modo) ?? .aprender }
}

/// O melhor que se fez numa lição ou peça.
@Model
final class Progresso {
    var referencia: String = ""
    var estrelas: Int = 0
    var melhorPontuacao: Int = 0
    var vezes: Int = 0
    var ultimaVez: Date?

    init(referencia: String) { self.referencia = referencia }

    var item: ProgressoItem { ProgressoItem(id: referencia, estrelas: estrelas, ultimaVez: ultimaVez, vezes: vezes) }
}

/// Uma peça importada de um ficheiro MIDI.
@Model
final class PecaGuardada {
    var pecaId: String = ""
    var titulo: String = ""
    var criada: Date = Date()
    var dados: Data = Data()

    init(peca: Peca) {
        pecaId = peca.id
        titulo = peca.titulo
        dados = (try? JSONEncoder().encode(peca)) ?? Data()
    }

    var peca: Peca? { try? JSONDecoder().decode(Peca.self, from: dados) }
}

/// O tempo a tocar em cada dia.
@Model
final class DiaPratica {
    var dia: Date = Date()
    var segundos: Double = 0
    var notas: Int = 0

    init(dia: Date) { self.dia = dia }
}

/// Como corre a leitura de cada nota (para treinar mais as difíceis).
@Model
final class LeituraNota {
    var tom: Int = 60
    var acertos: Int = 0
    var erros: Int = 0

    init(tom: Int) { self.tom = tom }
}

/// O esquema da base de dados, com versões: uma versão nova junta-se aqui com o seu passo de migração.
enum EsquemaV1: VersionedSchema {
    static var versionIdentifier = Schema.Version(1, 0, 0)
    static var models: [any PersistentModel.Type] { [Tentativa.self, Progresso.self, PecaGuardada.self, DiaPratica.self, LeituraNota.self] }
}

enum PlanoMigracao: SchemaMigrationPlan {
    static var schemas: [any VersionedSchema.Type] { [EsquemaV1.self] }
    static var stages: [MigrationStage] { [] }
}

enum Registo {
    /// Grava uma tentativa e atualiza o progresso (os trechos não contam para as estrelas).
    static func guardar(_ r: Resultado, config: ConfigTocar, em contexto: ModelContext) {
        contexto.insert(Tentativa(config: config, resultado: r))
        if config.trecho == nil {
            for ref in Set([config.referencia, config.peca.id]) {
                let p = progresso(ref, em: contexto)
                p.vezes += 1
                p.ultimaVez = Date()
                p.estrelas = max(p.estrelas, r.estrelas)
                p.melhorPontuacao = max(p.melhorPontuacao, r.pontuacao)
            }
        }
        try? contexto.save()
    }

    static func progresso(_ ref: String, em contexto: ModelContext) -> Progresso {
        let descritor = FetchDescriptor<Progresso>(predicate: #Predicate { $0.referencia == ref })
        if let p = try? contexto.fetch(descritor).first { return p }
        let novo = Progresso(referencia: ref)
        contexto.insert(novo)
        return novo
    }

    static func leitura(_ tom: Int, certo: Bool, em contexto: ModelContext) {
        let descritor = FetchDescriptor<LeituraNota>(predicate: #Predicate { $0.tom == tom })
        let n: LeituraNota
        if let existente = try? contexto.fetch(descritor).first {
            n = existente
        } else {
            n = LeituraNota(tom: tom)
            contexto.insert(n)
        }
        if certo { n.acertos += 1 } else { n.erros += 1 }
        try? contexto.save()
    }

    static func apagarTudo(em contexto: ModelContext) {
        try? contexto.delete(model: Tentativa.self)
        try? contexto.delete(model: Progresso.self)
        try? contexto.delete(model: DiaPratica.self)
        try? contexto.delete(model: LeituraNota.self)
        try? contexto.save()
    }
}
