import Foundation

/// Uma conquista: um marco do caminho, com o progresso até lá.
public struct Conquista: Identifiable, Hashable, Sendable {
    public var id: String
    public var titulo: String
    public var descricao: String
    /// Símbolo SF.
    public var icone: String
    public var atual: Double
    public var alvo: Double

    public var alcancada: Bool { atual >= alvo }
    public var progresso: Double { alvo <= 0 ? 1 : min(1, atual / alvo) }
}

public enum Conquistas {
    /// O que se sabe da prática, para calcular as conquistas.
    public struct Dados: Sendable {
        public var licoesComEstrela = 0
        public var licoesTresEstrelas = 0
        public var totalLicoes = 0
        public var diasSeguidos = 0
        public var melhorSequenciaDias = 0
        public var minutos: Double = 0
        public var notas = 0
        public var pecasTocadas = 0
        public var importadas = 0
        public var leiturasCertas = 0

        public init() {}
    }

    public static func calcular(_ d: Dados) -> [Conquista] {
        let dias = Double(max(d.diasSeguidos, d.melhorSequenciaDias))
        return [
            Conquista(id: "primeira-licao", titulo: "Primeira lição", descricao: "Ganha uma estrela numa lição.",
                      icone: "star.fill", atual: Double(d.licoesComEstrela), alvo: 1),
            Conquista(id: "dez-licoes", titulo: "Dez lições", descricao: "Dez lições com pelo menos uma estrela.",
                      icone: "graduationcap.fill", atual: Double(d.licoesComEstrela), alvo: 10),
            Conquista(id: "curso", titulo: "O curso todo", descricao: "Todas as lições com pelo menos uma estrela.",
                      icone: "rosette", atual: Double(d.licoesComEstrela), alvo: Double(max(d.totalLicoes, 1))),
            Conquista(id: "perfeicao", titulo: "Perfeição", descricao: "Três estrelas numa lição.",
                      icone: "sparkles", atual: Double(d.licoesTresEstrelas), alvo: 1),
            Conquista(id: "dez-perfeitas", titulo: "Dez perfeitas", descricao: "Três estrelas em dez lições.",
                      icone: "crown.fill", atual: Double(d.licoesTresEstrelas), alvo: 10),
            Conquista(id: "tres-dias", titulo: "Três dias seguidos", descricao: "Tocar três dias seguidos.",
                      icone: "flame.fill", atual: dias, alvo: 3),
            Conquista(id: "uma-semana", titulo: "Uma semana", descricao: "Tocar sete dias seguidos.",
                      icone: "calendar", atual: dias, alvo: 7),
            Conquista(id: "um-mes", titulo: "Um mês", descricao: "Tocar trinta dias seguidos.",
                      icone: "calendar.badge.checkmark", atual: dias, alvo: 30),
            Conquista(id: "uma-hora", titulo: "Uma hora", descricao: "Sessenta minutos a tocar, ao todo.",
                      icone: "clock.fill", atual: d.minutos, alvo: 60),
            Conquista(id: "dez-horas", titulo: "Dez horas", descricao: "Seiscentos minutos a tocar.",
                      icone: "hourglass", atual: d.minutos, alvo: 600),
            Conquista(id: "mil-notas", titulo: "Mil notas", descricao: "Tocar mil notas.",
                      icone: "music.note", atual: Double(d.notas), alvo: 1000),
            Conquista(id: "dez-mil-notas", titulo: "Dez mil notas", descricao: "Tocar dez mil notas.",
                      icone: "music.note.list", atual: Double(d.notas), alvo: 10000),
            Conquista(id: "repertorio", titulo: "Repertório", descricao: "Tocar cinco peças diferentes.",
                      icone: "books.vertical.fill", atual: Double(d.pecasTocadas), alvo: 5),
            Conquista(id: "importar", titulo: "A minha música", descricao: "Importar um ficheiro MIDI.",
                      icone: "square.and.arrow.down.fill", atual: Double(d.importadas), alvo: 1),
            Conquista(id: "leitor", titulo: "Leitor", descricao: "Ler cem notas certas no treino de leitura.",
                      icone: "eye.fill", atual: Double(d.leiturasCertas), alvo: 100),
        ]
    }

    /// A maior sequência de dias seguidos numa lista de dias.
    public static func melhorSequencia(_ dias: [Date], calendario: Calendar = .current) -> Int {
        let unicos = Set(dias.map { calendario.startOfDay(for: $0) }).sorted()
        var melhor = 0, atual = 0
        var anterior: Date?
        for d in unicos {
            if let a = anterior, let seguinte = calendario.date(byAdding: .day, value: 1, to: a), calendario.isDate(seguinte, inSameDayAs: d) {
                atual += 1
            } else {
                atual = 1
            }
            melhor = max(melhor, atual)
            anterior = d
        }
        return melhor
    }
}

/// Melodias novas para ler à primeira vista, nível a nível (sempre as mesmas para a mesma semente).
public enum LeituraAPrimeiraVista {
    public static let niveis = [1, 2, 3, 4]

    public static func descricao(_ nivel: Int) -> String {
        switch nivel {
        case 1: return "Posição de Dó, semínimas e mínimas, por graus"
        case 2: return "Uma oitava, com colcheias e saltos"
        case 3: return "Duas mãos: melodia e baixo"
        default: return "Duas mãos, em Sol maior, com colcheias"
        }
    }

    /// Uma peça de `compassos` compassos de 4/4, a acabar na tónica.
    public static func gerar(nivel: Int, semente: UInt64, compassos: Int = 4) -> Peca {
        var g = Aleatorio(semente: semente)
        let sol = nivel >= 4
        let tonica = sol ? 67 : 60
        let escala = sol ? [62, 64, 66, 67, 69, 71, 72, 74] : [60, 62, 64, 65, 67, 69, 71, 72]
        let limite = nivel == 1 ? 5 : escala.count            // nível 1: Dó a Sol
        var notas: [NotaPeca] = []
        var grau = sol ? 3 : 0                                // começa na tónica
        var t = 0.0
        for c in 0..<compassos {
            let ultimo = c == compassos - 1
            var resta = 4.0
            while resta > 1e-9 {
                if ultimo && resta <= 2 {
                    // acaba na tónica, numa mínima
                    let i = escala.firstIndex(of: tonica) ?? 0
                    notas.append(NotaPeca(tom: escala[i], inicio: t, duracao: resta, mao: .direita, dedo: nivel == 1 ? i + 1 : nil))
                    t += resta
                    resta = 0
                    break
                }
                var opcoes: [Double] = [1, 1, 1, 2]
                if nivel >= 2 { opcoes += [0.5, 0.5] }
                var d = opcoes.randomElement(using: &g) ?? 1
                if d > resta { d = resta }
                if d == 0.5 {
                    // as colcheias vão aos pares, no mesmo tempo
                    for _ in 0..<2 {
                        grau = proximoGrau(grau, limite: limite, saltos: nivel >= 2, &g)
                        notas.append(NotaPeca(tom: escala[grau], inicio: t, duracao: 0.5, mao: .direita, dedo: nil))
                        t += 0.5
                    }
                    resta -= 1
                    continue
                }
                grau = proximoGrau(grau, limite: limite, saltos: nivel >= 2, &g)
                notas.append(NotaPeca(tom: escala[grau], inicio: t, duracao: d, mao: .direita, dedo: nivel == 1 ? grau + 1 : nil))
                t += d
                resta -= d
            }
        }
        if nivel >= 3 {
            // o baixo: tónica, dominante e subdominante, uma mínima por meio compasso
            let baixos = sol ? [43, 50, 48] : [48, 55, 53]
            for c in 0..<compassos {
                for meio in 0..<2 {
                    let ultimo = c == compassos - 1
                    let b = ultimo ? baixos[0] : baixos[Int(g.next() % 3)]
                    notas.append(NotaPeca(tom: b, inicio: Double(c * 4 + meio * 2), duracao: 2, mao: .esquerda, dedo: nil))
                    if ultimo { notas[notas.count - 1].duracao = meio == 0 ? 4 : 2; if meio == 0 { break } }
                }
            }
        }
        return Peca(id: "leitura-\(nivel)-\(semente)", titulo: "Leitura à primeira vista", autor: "Nível \(nivel)", nivel: nivel,
                    bpm: nivel <= 2 ? 72 : 80, armacao: sol ? 1 : 0, notas: notas, nota: descricao(nivel))
    }

    static func proximoGrau(_ grau: Int, limite: Int, saltos: Bool, _ g: inout Aleatorio) -> Int {
        let passos = saltos ? [-3, -2, -1, -1, 1, 1, 2, 3, 0] : [-1, -1, 1, 1, 0, -2, 2]
        for _ in 0..<12 {
            let p = passos.randomElement(using: &g) ?? 1
            let n = grau + p
            if n >= 0 && n < limite { return n }
        }
        return max(0, min(limite - 1, grau))
    }
}
