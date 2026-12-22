import Foundation

/// O que se sabe de uma lição ou peça já praticada.
public struct ProgressoItem: Hashable, Sendable {
    public var id: String
    public var estrelas: Int
    public var ultimaVez: Date?
    public var vezes: Int

    public init(id: String, estrelas: Int, ultimaVez: Date?, vezes: Int) {
        self.id = id
        self.estrelas = estrelas
        self.ultimaVez = ultimaVez
        self.vezes = vezes
    }
}

public struct Tarefa: Identifiable, Hashable, Sendable {
    public enum Tipo: String, Sendable {
        case aquecimento, licao, revisao, leitura
    }

    public var tipo: Tipo
    public var titulo: String
    public var subtitulo: String
    /// O id da lição (`licao`, `revisao` de lição) ou da peça (`aquecimento`, `revisao` de peça).
    public var referencia: String
    public var minutos: Int

    public var id: String { "\(tipo.rawValue):\(referencia)" }
}

/// O plano do dia: aquecer, avançar, rever o que está a esquecer e ler notas.
public enum PlanoDoDia {
    /// Dias até rever, conforme as estrelas e as vezes que já se tocou.
    public static func intervalo(estrelas: Int, vezes: Int) -> Double {
        let base: [Double] = [0, 1, 3, 7]
        return base[max(0, min(3, estrelas))] * pow(1.5, Double(max(0, min(vezes - 1, 4))))
    }

    public static func desbloqueada(_ licao: Licao, progresso: [String: ProgressoItem], tudo: Bool) -> Bool {
        if tudo { return true }
        guard let i = Curso.licoes.firstIndex(where: { $0.id == licao.id }) else { return false }
        if i == 0 { return true }
        return (progresso[Curso.licoes[i - 1].id]?.estrelas ?? 0) >= 1
    }

    /// A primeira lição desbloqueada ainda sem estrelas.
    public static func proxima(progresso: [String: ProgressoItem], tudo: Bool) -> Licao? {
        Curso.licoes.first { (progresso[$0.id]?.estrelas ?? 0) == 0 && desbloqueada($0, progresso: progresso, tudo: tudo) }
    }

    /// Quantos dias seguidos com prática até hoje (se hoje ainda não houve, conta até ontem).
    public static func diasSeguidos(_ dias: [Date], hoje: Date, calendario: Calendar = .current) -> Int {
        let conjunto = Set(dias.map { calendario.startOfDay(for: $0) })
        var d = calendario.startOfDay(for: hoje)
        if !conjunto.contains(d), let ontem = calendario.date(byAdding: .day, value: -1, to: d) { d = ontem }
        var n = 0
        while conjunto.contains(d) {
            n += 1
            guard let antes = calendario.date(byAdding: .day, value: -1, to: d) else { break }
            d = antes
        }
        return n
    }

    public static func gerar(progresso: [String: ProgressoItem], hoje: Date, tudo: Bool = false,
                             calendario: Calendar = .current) -> [Tarefa] {
        var tarefas: [Tarefa] = []
        let dia = calendario.ordinality(of: .day, in: .year, for: hoje) ?? 0

        // 1. aquecimento: escalas a partir da lição 7.1, antes disso os cinco dedos
        if (progresso["7.1"]?.estrelas ?? 0) >= 1 {
            let e = Escalas.todas[dia % Escalas.todas.count]
            let maos = (progresso["7.4"]?.estrelas ?? 0) >= 1 ? "" : "-d"
            tarefas.append(Tarefa(tipo: .aquecimento, titulo: "Aquecimento", subtitulo: "Escala de \(e.nome)",
                                  referencia: e.id + maos, minutos: 2))
        } else if (progresso["1.3"]?.estrelas ?? 0) >= 1 {
            tarefas.append(Tarefa(tipo: .aquecimento, titulo: "Aquecimento", subtitulo: "Cinco dedos",
                                  referencia: "ex-cinco-dedos", minutos: 2))
        }

        // 2. a próxima lição
        let proxima = proxima(progresso: progresso, tudo: tudo)
        if let l = proxima {
            tarefas.append(Tarefa(tipo: .licao, titulo: "Lição \(l.id)", subtitulo: l.titulo, referencia: l.id, minutos: 5))
        }

        // 3. rever: o que passou mais do prazo (lições e peças)
        var atrasos: [(String, Double)] = []
        for item in progresso.values where item.estrelas > 0 {
            guard let ultima = item.ultimaVez, item.id != proxima?.id else { continue }
            // só o que se sabe abrir (as lições e as peças da app; as leituras geradas e os MIDI importados não)
            guard Curso.licao(item.id) != nil || Repertorio.peca(item.id) != nil else { continue }
            let dias = hoje.timeIntervalSince(ultima) / 86_400
            let prazo = intervalo(estrelas: item.estrelas, vezes: item.vezes)
            if dias >= prazo { atrasos.append((item.id, dias - prazo + Double(3 - item.estrelas))) }
        }
        if let (id, _) = atrasos.max(by: { $0.1 != $1.1 ? $0.1 < $1.1 : $0.0 > $1.0 }) {
            if let l = Curso.licao(id) {
                tarefas.append(Tarefa(tipo: .revisao, titulo: "Rever", subtitulo: "Lição \(l.id) · \(l.titulo)",
                                      referencia: l.id, minutos: 4))
            } else if let p = Repertorio.peca(id) {
                tarefas.append(Tarefa(tipo: .revisao, titulo: "Rever", subtitulo: p.titulo, referencia: p.id, minutos: 4))
            }
        }

        // 4. leitura de notas
        tarefas.append(Tarefa(tipo: .leitura, titulo: "Leitura de notas", subtitulo: "2 minutos a ler a pauta",
                              referencia: "leitura", minutos: 2))
        return tarefas
    }
}
