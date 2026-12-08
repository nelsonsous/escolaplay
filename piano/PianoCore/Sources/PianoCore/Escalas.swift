import Foundation

public struct Escala: Identifiable, Hashable, Sendable {
    public var id: String
    public var nome: String
    /// O tom de partida da mão direita.
    public var tonica: Int
    public var intervalos: [Int]
    public var armacao: Int
    /// Dedos a subir (8 notas); a descer usam-se ao contrário.
    public var dedosDireita: [Int]
    public var dedosEsquerda: [Int]
}

public enum Escalas {
    static let maior = [0, 2, 4, 5, 7, 9, 11, 12]
    static let menorHarmonica = [0, 2, 3, 5, 7, 8, 11, 12]
    static let dedosD = [1, 2, 3, 1, 2, 3, 4, 5]
    static let dedosE = [5, 4, 3, 2, 1, 3, 2, 1]

    public static let todas: [Escala] = [
        Escala(id: "escala-do-maior", nome: "Dó maior", tonica: 60, intervalos: maior, armacao: 0, dedosDireita: dedosD, dedosEsquerda: dedosE),
        Escala(id: "escala-sol-maior", nome: "Sol maior", tonica: 67, intervalos: maior, armacao: 1, dedosDireita: dedosD, dedosEsquerda: dedosE),
        Escala(id: "escala-re-maior", nome: "Ré maior", tonica: 62, intervalos: maior, armacao: 2, dedosDireita: dedosD, dedosEsquerda: dedosE),
        Escala(id: "escala-fa-maior", nome: "Fá maior", tonica: 65, intervalos: maior, armacao: -1,
               dedosDireita: [1, 2, 3, 4, 1, 2, 3, 4], dedosEsquerda: dedosE),
        Escala(id: "escala-la-menor", nome: "Lá menor harmónica", tonica: 69, intervalos: menorHarmonica, armacao: 0, dedosDireita: dedosD, dedosEsquerda: dedosE),
    ]

    /// Sobe e desce uma oitava em semínimas (4 compassos de 4/4). Sem mão, as duas em oitavas.
    public static func peca(_ e: Escala, mao: Mao? = nil, bpm: Double = 72) -> Peca {
        var notas: [NotaPeca] = []
        let maos: [Mao] = mao.map { [$0] } ?? [.direita, .esquerda]
        for m in maos {
            let base = m == .direita ? e.tonica : e.tonica - 12
            let dedos = m == .direita ? e.dedosDireita : e.dedosEsquerda
            // a subir: 8 notas
            for k in 0..<8 {
                notas.append(NotaPeca(tom: base + e.intervalos[k], inicio: Double(k), duracao: 1, mao: m, dedo: dedos[k]))
            }
            // a descer: 7 notas, a última é uma mínima
            for k in 0..<7 {
                let grau = 6 - k
                notas.append(NotaPeca(tom: base + e.intervalos[grau], inicio: Double(8 + k), duracao: k == 6 ? 2 : 1,
                                      mao: m, dedo: dedos[grau]))
            }
        }
        let quais = mao.map { $0 == .direita ? "mão direita" : "mão esquerda" } ?? "mãos juntas"
        return Peca(id: e.id + (mao.map { "-" + $0.curto.lowercased() } ?? ""), titulo: "Escala de \(e.nome)",
                    autor: quais, nivel: mao == nil ? 3 : 2, bpm: bpm, armacao: e.armacao, notas: notas,
                    nota: "O polegar passa por baixo dos outros dedos; segue os números.")
    }

    public static func escala(_ id: String) -> Escala? { todas.first { $0.id == id } }
}
