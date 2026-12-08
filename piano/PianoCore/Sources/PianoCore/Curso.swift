import Foundation

public struct Licao: Identifiable, Hashable, Sendable {
    public var id: String
    public var titulo: String
    /// O que se aprende (curto, para ler antes de tocar).
    public var texto: String
    public var pecaId: String
    public var maos: Set<Mao>
    public var modo: Modo
    /// Fração do andamento da peça (1 = normal).
    public var andamento: Double

    public init(_ id: String, _ titulo: String, _ texto: String, peca: String,
                maos: Set<Mao> = [.direita], modo: Modo = .aprender, andamento: Double = 1) {
        self.id = id
        self.titulo = titulo
        self.texto = texto
        self.pecaId = peca
        self.maos = maos
        self.modo = modo
        self.andamento = andamento
    }
}

public struct Unidade: Identifiable, Hashable, Sendable {
    public var id: String
    public var titulo: String
    public var resumo: String
    public var licoes: [Licao]
}

/// O curso, do zero às primeiras peças clássicas.
public enum Curso {
    public static let unidades: [Unidade] = [
        Unidade(id: "u1", titulo: "O teclado", resumo: "Encontrar as notas e pôr a mão no sítio.", licoes: [
            Licao("1.1", "O Dó central",
                  "As teclas pretas vêm em grupos de duas e de três. O Dó é a tecla branca logo à esquerda de cada grupo de duas. O Dó central é o do meio do piano: toca-o com o polegar direito.",
                  peca: "ex-do-central"),
            Licao("1.2", "Dó, Ré, Mi",
                  "Os dedos têm números: polegar 1, indicador 2, médio 3, anelar 4, mindinho 5. Polegar no Dó, 2 no Ré, 3 no Mi.",
                  peca: "ex-do-re-mi"),
            Licao("1.3", "A posição de Dó",
                  "Cinco dedos em cinco teclas brancas seguidas, do Dó ao Sol. É a posição base das primeiras músicas.",
                  peca: "ex-cinco-dedos"),
            Licao("1.4", "Agora ao ritmo",
                  "No modo Tocar a pauta anda sozinha e cada nota tem o seu tempo. O metrónomo marca os tempos.",
                  peca: "ex-cinco-dedos", modo: .tocar, andamento: 0.8),
        ]),
        Unidade(id: "u2", titulo: "Primeiras melodias", resumo: "Músicas na posição de Dó, só com a mão direita.", licoes: [
            Licao("2.1", "O cordeirinho da Maria",
                  "Só três notas: Mi, Ré e Dó, mais o Sol no fim do quarto compasso.",
                  peca: "cordeirinho"),
            Licao("2.2", "O cordeirinho, ao ritmo",
                  "A mesma melodia com o metrónomo. As mínimas duram dois tempos: deixa a tecla em baixo.",
                  peca: "cordeirinho", modo: .tocar, andamento: 0.8),
            Licao("2.3", "Hino da Alegria",
                  "A melodia anda por graus conjuntos, nota a nota. Atenção à semínima com ponto do compasso 4.",
                  peca: "hino-alegria"),
            Licao("2.4", "Hino da Alegria, ao ritmo",
                  "A semínima com ponto vale um tempo e meio; a colcheia que se segue, meio tempo.",
                  peca: "hino-alegria", modo: .tocar, andamento: 0.8),
            Licao("2.5", "Brilha, brilha, estrelinha",
                  "Aparece o Lá: o mindinho estica-se uma tecla para a direita.",
                  peca: "estrelinha"),
        ]),
        Unidade(id: "u3", titulo: "A mão esquerda", resumo: "A clave de fá e a posição de Dó na mão esquerda.", licoes: [
            Licao("3.1", "A clave de fá",
                  "A mão esquerda lê-se na clave de fá (a pauta de baixo). O Dó desta posição fica uma oitava abaixo do Dó central.",
                  peca: "ex-esquerda", maos: [.esquerda]),
            Licao("3.2", "Melodia na mão esquerda",
                  "A mesma melodia do cordeirinho, agora com a mão esquerda: o polegar fica no Sol.",
                  peca: "ex-esquerda-melodia", maos: [.esquerda]),
        ]),
        Unidade(id: "u4", titulo: "Duas mãos", resumo: "Melodia na direita, baixo na esquerda.", licoes: [
            Licao("4.1", "As duas mãos",
                  "A esquerda toca uma nota longa e a direita a melodia. Primeiro devagar, sem pressa.",
                  peca: "ex-duas-maos", maos: [.direita, .esquerda]),
            Licao("4.2", "Hino da Alegria a duas mãos",
                  "A esquerda alterna Dó e Sol, uma nota por compasso.",
                  peca: "hino-alegria", maos: [.direita, .esquerda]),
            Licao("4.3", "O cordeirinho a duas mãos",
                  "A esquerda muda para o Sol nos compassos 3 e 7.",
                  peca: "cordeirinho", maos: [.direita, .esquerda]),
        ]),
        Unidade(id: "u5", titulo: "Ritmo", resumo: "Figuras, colcheias e anacrusa.", licoes: [
            Licao("5.1", "Semibreves, mínimas e semínimas",
                  "Conta os tempos em voz alta: «um, dois, três, quatro». Deixa cada nota soar o tempo todo.",
                  peca: "ex-ritmo-1", modo: .tocar, andamento: 0.9),
            Licao("5.2", "Colcheias",
                  "Duas colcheias num tempo: conta «um-e, dois-e».",
                  peca: "ex-ritmo-2", modo: .tocar, andamento: 0.9),
            Licao("5.3", "Jingle Bells",
                  "Mistura semínimas, mínimas, colcheias e uma semínima com ponto.",
                  peca: "jingle-bells", maos: [.direita, .esquerda]),
            Licao("5.4", "Parabéns a você",
                  "Começa antes do primeiro compasso (anacrusa) e está em 3/4: três tempos por compasso.",
                  peca: "parabens", maos: [.direita, .esquerda]),
        ]),
        Unidade(id: "u6", titulo: "Acordes", resumo: "Três notas ao mesmo tempo.", licoes: [
            Licao("6.1", "Dó, Fá e Sol maior",
                  "Um acorde maior é a fundamental, a terceira e a quinta. Fá e Sol vêm invertidos para a mão não saltar.",
                  peca: "ex-acordes"),
            Licao("6.2", "Acordes na mão esquerda",
                  "Os mesmos três acordes, na mão esquerda.",
                  peca: "ex-acordes-esquerda", maos: [.esquerda]),
            Licao("6.3", "Hino da Alegria com acordes",
                  "Melodia na direita e acordes na esquerda: é assim que se acompanha quase qualquer canção.",
                  peca: "hino-alegria-acordes", maos: [.direita, .esquerda]),
        ]),
        Unidade(id: "u7", titulo: "Escalas", resumo: "Passar o polegar e tocar uma oitava inteira.", licoes: [
            Licao("7.1", "Escala de Dó maior",
                  "Depois do Mi, o polegar passa por baixo e vai ao Fá. A descer, o 3 passa por cima do polegar.",
                  peca: "escala-do-maior-d"),
            Licao("7.2", "Escala de Dó, mão esquerda",
                  "Na esquerda a passagem é a subir do Sol (1) para o Lá (3).",
                  peca: "escala-do-maior-e", maos: [.esquerda]),
            Licao("7.3", "Escala de Sol maior",
                  "Tem um sustenido: o Fá♯, a tecla preta à direita do Fá.",
                  peca: "escala-sol-maior-d"),
            Licao("7.4", "Dó maior, mãos juntas",
                  "As duas mãos em oitavas. Os polegares passam em sítios diferentes: vai devagar.",
                  peca: "escala-do-maior", maos: [.direita, .esquerda], andamento: 0.8),
        ]),
        Unidade(id: "u8", titulo: "Peças", resumo: "As primeiras peças a sério.", licoes: [
            Licao("8.1", "Frère Jacques",
                  "Colcheias nos compassos 5 e 6 e um Sol grave no fim.",
                  peca: "frere-jacques", maos: [.direita, .esquerda]),
            Licao("8.2", "Noite feliz",
                  "Em 6/8: sente dois tempos por compasso.",
                  peca: "noite-feliz", maos: [.direita, .esquerda]),
            Licao("8.3", "Prelúdio em Dó",
                  "Bach repete o mesmo desenho em cada meio compasso: aprende o primeiro e o resto vem.",
                  peca: "preludio-do", maos: [.direita, .esquerda], andamento: 0.8),
            Licao("8.4", "Minueto em Sol",
                  "Tem um Fá♯ na armação: todos os Fá são sustenidos.",
                  peca: "minueto-sol", maos: [.direita, .esquerda], andamento: 0.8),
            Licao("8.5", "Para Elisa",
                  "Começa em anacrusa com o Mi–Ré♯. A esquerda faz arpejos: Lá–Mi–Lá e Mi–Mi–Sol♯.",
                  peca: "para-elisa", maos: [.direita, .esquerda], andamento: 0.8),
        ]),
    ]

    public static let licoes: [Licao] = unidades.flatMap(\.licoes)

    public static func licao(_ id: String) -> Licao? { licoes.first { $0.id == id } }

    public static func unidade(da licao: Licao) -> Unidade? {
        unidades.first { $0.licoes.contains { $0.id == licao.id } }
    }

    public static func seguinte(a licao: Licao) -> Licao? {
        guard let i = licoes.firstIndex(where: { $0.id == licao.id }), i + 1 < licoes.count else { return nil }
        return licoes[i + 1]
    }
}
