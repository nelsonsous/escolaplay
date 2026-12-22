import Foundation

/// Uma peça escrita na notação curta (`Notacao`).
public struct FontePeca: Sendable {
    public var id: String
    public var titulo: String
    public var autor: String
    public var nivel: Int
    public var bpm: Double
    public var compasso: Compasso
    public var armacao: Int
    public var anacrusa: Double
    public var direita: String?
    public var esquerda: String?
    public var nota: String?
    /// Exercício do curso (não aparece na lista das peças).
    public var exercicio: Bool

    public init(_ id: String, _ titulo: String, autor: String, nivel: Int, bpm: Double,
                compasso: Compasso = Compasso(4, 4), armacao: Int = 0, anacrusa: Double = 0,
                direita: String? = nil, esquerda: String? = nil, nota: String? = nil, exercicio: Bool = false) {
        self.id = id
        self.titulo = titulo
        self.autor = autor
        self.nivel = nivel
        self.bpm = bpm
        self.compasso = compasso
        self.armacao = armacao
        self.anacrusa = anacrusa
        self.direita = direita
        self.esquerda = esquerda
        self.nota = nota
        self.exercicio = exercicio
    }

    public func peca() throws -> Peca {
        var notas: [NotaPeca] = []
        if let d = direita { notas += try Notacao.ler(d, mao: .direita).notas }
        if let e = esquerda { notas += try Notacao.ler(e, mao: .esquerda).notas }
        return Peca(id: id, titulo: titulo, autor: autor, nivel: nivel, bpm: bpm, compasso: compasso,
                    armacao: armacao, anacrusa: anacrusa, notas: notas, nota: nota)
    }

    /// Os problemas de escrita (compassos com a duração errada, notas inválidas).
    public func problemas() -> [String] {
        var res: [String] = []
        for (mao, texto) in [("direita", direita), ("esquerda", esquerda)] {
            guard let texto else { continue }
            do {
                let l = try Notacao.ler(texto, mao: .direita)
                res += Notacao.problemas(l, compasso: compasso, anacrusa: anacrusa).map { "\(id) (\(mao)): \($0)" }
            } catch {
                res.append("\(id) (\(mao)): \(error)")
            }
        }
        return res
    }
}

/// As peças e os exercícios que vêm com a app. As melodias são do domínio público; os arranjos são da app.
public enum Repertorio {
    public static let fontes: [FontePeca] = exercicios + musicas

    static let exercicios: [FontePeca] = [
        FontePeca("ex-do-central", "O Dó central", autor: "Exercício", nivel: 1, bpm: 80,
                  direita: "C4:q@1 C4 C4 C4 | C4:h C4 | C4:q C4 C4 C4 | C4:w",
                  nota: "O Dó central fica à esquerda das duas teclas pretas, a meio do teclado. Polegar direito (1).",
                  exercicio: true),
        FontePeca("ex-do-re-mi", "Dó, Ré, Mi", autor: "Exercício", nivel: 1, bpm: 80,
                  direita: "C4:q@1 D4@2 E4@3 D4@2 | C4@1 D4@2 E4:h@3 | E4:q@3 D4@2 C4@1 D4@2 | C4:w@1",
                  nota: "Polegar no Dó, indicador no Ré, médio no Mi.", exercicio: true),
        FontePeca("ex-cinco-dedos", "Cinco dedos", autor: "Exercício", nivel: 1, bpm: 80,
                  direita: "C4:q@1 D4@2 E4@3 F4@4 | G4:h@5 G4@5 | G4:q@5 F4@4 E4@3 D4@2 | C4:w@1",
                  nota: "A posição de Dó: um dedo em cada tecla branca, do Dó ao Sol.", exercicio: true),
        FontePeca("ex-esquerda", "Cinco dedos, mão esquerda", autor: "Exercício", nivel: 1, bpm: 80,
                  esquerda: "C3:q@5 D3@4 E3@3 F3@2 | G3:h@1 G3@1 | G3:q@1 F3@2 E3@3 D3@4 | C3:w@5",
                  nota: "Na mão esquerda o mindinho (5) fica no Dó e o polegar (1) no Sol.", exercicio: true),
        FontePeca("ex-esquerda-melodia", "Melodia na mão esquerda", autor: "Exercício", nivel: 1, bpm: 80,
                  esquerda: "E3:q@3 D3@4 C3@5 D3@4 | E3@3 E3 E3:h | D3:q@4 D3 D3:h | E3:q@3 G3@1 G3:h | E3:q@3 D3@4 C3@5 D3@4 | E3@3 E3 E3 E3 | D3@4 D3 E3@3 D3@4 | C3:w@5",
                  nota: "A melodia do cordeirinho, uma oitava abaixo.", exercicio: true),
        FontePeca("ex-duas-maos", "As duas mãos", autor: "Exercício", nivel: 1, bpm: 72,
                  direita: "E4:q@3 D4@2 C4:h@1 | E4:q@3 D4@2 C4:h@1 | G4:q@5 F4@4 E4:h@3 | G4:q@5 F4@4 E4:h@3 | C4:w@1",
                  esquerda: "C3:w@5 | G3:w@1 | C3:w@5 | G3:w@1 | C3:w@5",
                  nota: "A mão esquerda toca uma nota longa no início de cada compasso.", exercicio: true),
        FontePeca("ex-ritmo-1", "Semibreves, mínimas e semínimas", autor: "Exercício", nivel: 1, bpm: 80,
                  direita: "C4:w@1 | C4:h C4 | C4:q C4 C4 C4 | C4:h C4:q C4 | E4:w@3 | E4:h E4 | G4:q@5 G4 G4 G4 | C4:w@1",
                  nota: "Semibreve: 4 tempos. Mínima: 2. Semínima: 1. Conta em voz alta com o metrónomo.",
                  exercicio: true),
        FontePeca("ex-ritmo-2", "Colcheias", autor: "Exercício", nivel: 2, bpm: 72,
                  direita: "C4:q@1 D4@2 E4@3 F4@4 | G4:e@5 G4 G4 G4 G4:h | A4:e@5 A4 G4@4 G4 F4:h@3 | E4:q@2 E4 C4:h@1",
                  nota: "Duas colcheias valem uma semínima: conta «um-e, dois-e».", exercicio: true),
        FontePeca("ex-acordes", "Acordes de Dó, Fá e Sol", autor: "Exercício", nivel: 2, bpm: 60,
                  direita: "C4+E4+G4:w@135 | C4+F4+A4:w@125 | B3+D4+G4:w@125 | C4+E4+G4:w@135",
                  nota: "Três notas ao mesmo tempo. Fá e Sol estão invertidos para a mão quase não se mexer.",
                  exercicio: true),
        FontePeca("ex-acordes-esquerda", "Acordes na mão esquerda", autor: "Exercício", nivel: 2, bpm: 60,
                  esquerda: "C3+E3+G3:w@531 | C3+F3+A3:w@521 | B2+D3+G3:w@521 | C3+E3+G3:w@531",
                  nota: "Os mesmos acordes, agora na mão esquerda.", exercicio: true),
    ]

    static let musicas: [FontePeca] = [
        FontePeca("cordeirinho", "O cordeirinho da Maria", autor: "Tradicional (EUA)", nivel: 1, bpm: 100,
                  direita: "E4:q@3 D4@2 C4@1 D4@2 | E4@3 E4 E4:h | D4:q@2 D4 D4:h | E4:q@3 G4@5 G4:h | E4:q@3 D4@2 C4@1 D4@2 | E4@3 E4 E4 E4 | D4@2 D4 E4@3 D4@2 | C4:w@1",
                  esquerda: "C3:w@5 | C3 | G3:w@1 | C3:w@5 | C3 | C3 | G3:w@1 | C3:w@5"),
        FontePeca("hino-alegria", "Hino da Alegria", autor: "L. van Beethoven", nivel: 1, bpm: 100,
                  direita: "E4:q@3 E4 F4@4 G4@5 | G4@5 F4@4 E4@3 D4@2 | C4@1 C4 D4@2 E4@3 | E4:q.@3 D4:e@2 D4:h | E4:q@3 E4 F4@4 G4@5 | G4@5 F4@4 E4@3 D4@2 | C4@1 C4 D4@2 E4@3 | D4:q.@2 C4:e@1 C4:h",
                  esquerda: "C3:w@5 | G3:w@1 | C3:w@5 | G3:w@1 | C3:w@5 | G3:w@1 | C3:w@5 | G3:h@1 C3:h@5",
                  nota: "Da 9.ª Sinfonia (1824)."),
        FontePeca("hino-alegria-acordes", "Hino da Alegria com acordes", autor: "L. van Beethoven", nivel: 2, bpm: 90,
                  direita: "E4:q@3 E4 F4@4 G4@5 | G4@5 F4@4 E4@3 D4@2 | C4@1 C4 D4@2 E4@3 | E4:q.@3 D4:e@2 D4:h | E4:q@3 E4 F4@4 G4@5 | G4@5 F4@4 E4@3 D4@2 | C4@1 C4 D4@2 E4@3 | D4:q.@2 C4:e@1 C4:h",
                  esquerda: "C3+E3+G3:w@531 | B2+D3+G3:w@531 | C3+E3+G3:w@531 | B2+D3+G3:w@531 | C3+E3+G3:w@531 | B2+D3+G3:w@531 | C3+E3+G3:w@531 | B2+D3+G3:h@531 C3+E3+G3:h@531"),
        FontePeca("estrelinha", "Brilha, brilha, estrelinha", autor: "Tradicional (França)", nivel: 1, bpm: 100,
                  direita: "C4:q@1 C4 G4 G4 | A4 A4 G4:h | F4:q F4 E4 E4 | D4 D4 C4:h | G4:q G4 F4 F4 | E4 E4 D4:h | G4:q G4 F4 F4 | E4 E4 D4:h | C4:q C4 G4 G4 | A4 A4 G4:h | F4:q F4 E4 E4 | D4 D4 C4:h",
                  esquerda: "C3:w@5 | F3:h C3 | F3:h C3 | G3:h C3 | C3:h F3 | C3:h G3 | C3:h F3 | C3:h G3 | C3:w | F3:h C3 | F3:h C3 | G3:h C3:h"),
        FontePeca("frere-jacques", "Frère Jacques", autor: "Tradicional (França)", nivel: 2, bpm: 100,
                  direita: "C4:q@1 D4@2 E4@3 C4@1 | C4 D4 E4 C4 | E4@3 F4@4 G4:h@5 | E4:q@3 F4@4 G4:h@5 | G4:e A4 G4 F4 E4:q C4 | G4:e A4 G4 F4 E4:q C4 | C4:q G3 C4:h | C4:q G3 C4:h",
                  esquerda: "C3:h@5 G3@1 | C3 G3 | C3 G3 | C3 G3 | C3 G3 | C3 G3 | C3:w@5 | C3:w",
                  nota: "Nos compassos 7 e 8 a mão direita desce ao Sol abaixo do Dó central."),
        FontePeca("jingle-bells", "Jingle Bells", autor: "J. Pierpont", nivel: 2, bpm: 110,
                  direita: "E4:q@3 E4 E4:h | E4:q E4 E4:h | E4:q G4@5 C4:q.@1 D4:e@2 | E4:w@3 | F4:q@4 F4 F4:q. F4:e | F4:q E4 E4 E4:e E4 | E4:q D4 D4 E4 | D4:h G4:h | E4:q E4 E4:h | E4:q E4 E4:h | E4:q G4 C4:q. D4:e | E4:w | F4:q F4 F4 F4 | F4 E4 E4 E4:e E4 | G4:q G4 F4 D4 | C4:w",
                  esquerda: "C3:w@5 | C3 | C3 | C3 | F3:w@2 | C3:w@5 | G3:w@1 | G3:w | C3:w@5 | C3 | C3 | C3 | F3:w@2 | C3:w@5 | G3:w@1 | C3:w@5"),
        FontePeca("parabens", "Parabéns a você", autor: "M. e P. Hill", nivel: 2, bpm: 100, compasso: Compasso(3, 4), anacrusa: 1,
                  direita: "G4:e.@1 G4:s@1 | A4:q@2 G4@1 C5@4 | B4:h@3 G4:e.@1 G4:s | A4:q@2 G4@1 D5@5 | C5:h@4 G4:e.@1 G4:s | G5:q@5 E5@3 C5@1 | B4:q A4 F5:e. F5:s | E5:q C5 D5 | C5:h",
                  esquerda: "r:q | C3:h.@5 | G3:h.@1 | G3:h. | C3:h.@5 | C3:h. | F3:h.@2 | C3:h@5 G3:q@1 | C3:h@5",
                  nota: "Começa em anacrusa: as duas primeiras notas vêm antes do primeiro compasso."),
        FontePeca("noite-feliz", "Noite feliz", autor: "F. X. Gruber", nivel: 3, bpm: 90, compasso: Compasso(6, 8),
                  direita: "G4:q.@3 A4:e@4 G4:q@3 | E4:h.@1 | G4:q.@3 A4:e@4 G4:q@3 | E4:h.@1 | D5:h@5 D5:q@5 | B4:h.@3 | C5:h@4 C5:q | G4:h.@1 | A4:h@2 A4:q | C5:q.@4 B4:e@3 A4:q@2 | G4:q.@1 A4:e@2 G4:q@1 | E4:h. | A4:h@2 A4:q | C5:q.@4 B4:e@3 A4:q@2 | G4:q.@1 A4:e@2 G4:q@1 | E4:h. | D5:h@5 D5:q | F5:q. D5:e B4:q | C5:h. | E5:h. | C5:q G4 E4 | G4:q. F4:e D4:q | C4:h. | C4:h.",
                  esquerda: "C3:h.@5 | C3:h. | C3:h. | C3:h. | G3:h.@1 | G3:h. | C3:h.@5 | C3:h. | F3:h.@2 | F3:h. | C3:h.@5 | C3:h. | F3:h.@2 | F3:h. | C3:h.@5 | C3:h. | G3:h.@1 | G3:h. | C3:h.@5 | C3:h. | C3:h. | G3:h.@1 | C3:h.@5 | C3:h.",
                  nota: "Em 6/8: dois tempos por compasso, cada um com três colcheias."),
        FontePeca("minueto-sol", "Minueto em Sol", autor: "C. Petzold", nivel: 4, bpm: 96, compasso: Compasso(3, 4), armacao: 1,
                  direita: "D5:q@5 G4:e@1 A4@2 B4@3 C5@4 | D5:q@5 G4@1 G4@1 | E5:q@5 C5:e@1 D5@2 E5@3 F#5@4 | G5:q@5 G4@1 G4@1 | C5:q@4 D5:e@5 C5@4 B4@3 A4@2 | B4:q@3 C5:e@4 B4@3 A4@2 G4@1 | F#4:q@2 G4:e@1 A4@2 B4@3 G4@1 | A4:h.@2 | D5:q@5 G4:e@1 A4@2 B4@3 C5@4 | D5:q@5 G4@1 G4@1 | E5:q@5 C5:e@1 D5@2 E5@3 F#5@4 | G5:q@5 G4@1 G4@1 | C5:q@4 D5:e@5 C5@4 B4@3 A4@2 | B4:q@3 C5:e@4 B4@3 A4@2 G4@1 | A4:q B4:e A4 G4 F#4 | G4:h.@1",
                  esquerda: "G3:h.@1 | B3:h. | C4:h. | B3:h. | A3:h. | G3:h. | D3:h. | D3:h. | G3:h. | B3:h. | C4:h. | B3:h. | A3:h. | G3:h. | D3:h. | G3:h.",
                  nota: "Do Caderno de Anna Magdalena Bach (1725). Arranjo simplificado da mão esquerda."),
        FontePeca("preludio-do", "Prelúdio em Dó (início)", autor: "J. S. Bach", nivel: 3, bpm: 60,
                  direita: "r:e G4:s@1 C5@3 E5@5 G4@1 C5@3 E5@5 r:e G4:s C5 E5 G4 C5 E5 | r:e A4:s@1 D5@3 F5@5 A4@1 D5@3 F5@5 r:e A4:s D5 F5 A4 D5 F5 | r:e G4:s@1 D5@3 F5@5 G4@1 D5@3 F5@5 r:e G4:s D5 F5 G4 D5 F5 | r:e G4:s@1 C5@3 E5@5 G4@1 C5@3 E5@5 r:e G4:s C5 E5 G4 C5 E5 | r:e A4:s@1 E5@3 A5@5 A4@1 E5@3 A5@5 r:e A4:s E5 A5 A4 E5 A5 | r:e F#4:s@1 A4@2 D5@5 F#4@1 A4@2 D5@5 r:e F#4:s A4 D5 F#4 A4 D5 | r:e G4:s@1 D5@3 G5@5 G4@1 D5@3 G5@5 r:e G4:s D5 G5 G4 D5 G5 | r:e E4:s@1 G4@2 C5@5 E4@1 G4@2 C5@5 r:e E4:s G4 C5 E4 G4 C5 | r:e E4:s@1 G4@2 C5@5 E4@1 G4@2 C5@5 r:e E4:s G4 C5 E4 G4 C5 | r:e D4:s@1 F#4@2 C5@5 D4@1 F#4@2 C5@5 r:e D4:s F#4 C5 D4 F#4 C5 | r:e D4:s@1 G4@2 B4@4 D4@1 G4@2 B4@4 r:e D4:s G4 B4 D4 G4 B4 | E4+G4+C5:w@125",
                  esquerda: "C4:s@5 E4:s@3 r:e r:q C4:s E4:s r:e r:q | C4:s@5 D4:s@4 r:e r:q C4:s D4:s r:e r:q | B3:s@5 D4:s@3 r:e r:q B3:s D4:s r:e r:q | C4:s@5 E4:s@3 r:e r:q C4:s E4:s r:e r:q | C4:s@5 E4:s@3 r:e r:q C4:s E4:s r:e r:q | C4:s@5 D4:s@4 r:e r:q C4:s D4:s r:e r:q | B3:s@5 D4:s@3 r:e r:q B3:s D4:s r:e r:q | B3:s@5 C4:s@4 r:e r:q B3:s C4:s r:e r:q | A3:s@5 C4:s@3 r:e r:q A3:s C4:s r:e r:q | D3:s@5 A3:s@1 r:e r:q D3:s A3:s r:e r:q | G3:s@5 B3:s@3 r:e r:q G3:s B3:s r:e r:q | C3:w@5",
                  nota: "Do Cravo Bem Temperado (1722). Cada meio compasso repete o mesmo desenho: só mudam as notas."),
        FontePeca("para-elisa", "Para Elisa (início)", autor: "L. van Beethoven", nivel: 4, bpm: 60, compasso: Compasso(3, 8), anacrusa: 0.5,
                  direita: "E5:s@5 D#5@4 | E5@5 D#5@4 E5@5 B4@2 D5@4 C5@3 | A4:e@1 r:s C4:s@1 E4@2 A4@3 | B4:e@4 r:s E4:s@2 G#4@3 B4@4 | C5:e@5 r:s E4:s@1 E5@5 D#5@4 | E5@5 D#5@4 E5@5 B4@2 D5@4 C5@3 | A4:e@1 r:s C4:s@1 E4@2 A4@3 | B4:e@4 r:s E4:s@2 C5@4 B4@3 | A4:q.@2",
                  esquerda: "r:e | r:q. | A2:s@5 E3@2 A3@1 r:s r:e | E2:s@5 E3@2 G#3@1 r:s r:e | A2:s@5 E3@2 A3@1 r:s r:e | r:q. | A2:s@5 E3@2 A3@1 r:s r:e | E2:s@5 E3@2 G#3@1 r:s r:e | A2:s@5 E3@2 A3@1 r:s r:e",
                  nota: "Em 3/8. O Ré♯–Mi do início é com os dedos 4 e 5, muito leve."),
        FontePeca("bolinhos", "Bolinhos quentes", autor: "Tradicional (Inglaterra)", nivel: 1, bpm: 96,
                  direita: "E4:q@3 D4@2 C4:h@1 | E4:q@3 D4@2 C4:h@1 | C4:e@1 C4 C4 C4 D4@2 D4 D4 D4 | E4:q@3 D4@2 C4:h@1",
                  esquerda: "C3:w@5 | C3:w | C3:h@5 G3@1 | G3:h@1 C3@5",
                  nota: "Só três notas: Mi, Ré e Dó. No compasso 3, quatro colcheias de cada."),
        FontePeca("patinhos", "Todos os patinhos", autor: "Tradicional", nivel: 1, bpm: 100,
                  direita: "C4:q@1 D4@2 E4@3 F4@4 | G4:h@5 G4 | A4:q A4 A4 A4 | G4:w | A4:q A4 A4 A4 | G4:w | F4:q@4 F4 F4 F4 | E4:h@3 E4 | D4:q@2 D4 D4 D4 | C4:w@1",
                  esquerda: "C3:w@5 | C3:w | F3:w@2 | C3:w@5 | F3:w@2 | C3:w@5 | G3:w@1 | C3:w@5 | G3:w@1 | C3:w@5",
                  nota: "«Todos os patinhos sabem bem nadar»: o Lá pede ao mindinho que se estique."),
        FontePeca("ao-luar", "Ao luar", autor: "Tradicional (França)", nivel: 1, bpm: 96,
                  direita: "C4:q@1 C4 C4 D4@2 | E4:h@3 D4@2 | C4:q@1 E4@3 D4@2 D4@2 | C4:w@1 | C4:q@1 C4 C4 D4@2 | E4:h@3 D4@2 | C4:q@1 E4@3 D4@2 D4@2 | C4:w@1 | D4:q D4 D4 D4 | A3:h A3 | D4:q C4 B3 A3 | G3:w | C4:q C4 C4 D4 | E4:h D4 | C4:q E4 D4 D4 | C4:w",
                  esquerda: "C3:w@5 | C3:h G3@1 | C3:h@5 G3@1 | C3:w@5 | C3:w | C3:h G3@1 | C3:h@5 G3@1 | C3:w@5 | G3:w@1 | F3:w@2 | D3:h G3 | G3:w@1 | C3:w@5 | C3:h G3@1 | C3:h@5 G3@1 | C3:w@5",
                  nota: "«Au clair de la lune». A terceira frase desce ao Lá e ao Sol abaixo do Dó central."),
        FontePeca("ponte-londres", "A ponte de Londres", autor: "Tradicional (Inglaterra)", nivel: 2, bpm: 100,
                  direita: "G4:q.@5 A4:e G4:q F4 | E4 F4 G4:h | D4:q E4 F4:h | E4:q F4 G4:h | G4:q. A4:e G4:q F4 | E4 F4 G4:h | D4:h G4:h | E4:q C4:h.",
                  esquerda: "C3:w@5 | C3:w | G3:w@1 | C3:w@5 | C3:w | C3:w | G3:w@1 | C3:w@5",
                  nota: "A semínima com ponto do início dá o balanço da canção."),
        FontePeca("rema", "Rema, rema", autor: "Tradicional (EUA)", nivel: 2, bpm: 100, compasso: Compasso(6, 8),
                  direita: "C4:q.@1 C4 | C4:q@1 D4:e@2 E4:q.@3 | E4:q@3 D4:e@2 E4:q@3 F4:e@4 | G4:h.@5 | C5:e C5 C5 G4 G4 G4 | E4 E4 E4 C4 C4 C4 | G4:q@5 F4:e@4 E4:q@3 D4:e@2 | C4:h.@1",
                  esquerda: "C3:h.@5 | C3:h. | C3:h. | C3:h. | C3:h. | C3:h. | G3:h.@1 | C3:h.@5",
                  nota: "Em 6/8: conta «um-dois-três, quatro-cinco-seis», com o peso no um e no quatro."),
        FontePeca("yankee-doodle", "Yankee Doodle", autor: "Tradicional (EUA)", nivel: 2, bpm: 112,
                  direita: "C4:q@1 C4 D4@2 E4@3 | C4@1 E4@3 D4@2 G3 | C4@1 C4 D4@2 E4@3 | C4:h@1 B3:h | C4:q C4 D4 E4 | F4 E4 D4 C4 | B3 G3 A3 B3 | C4:h C4:h",
                  esquerda: "C3:w@5 | C3:h G3@1 | C3:w@5 | C3:h G3@1 | C3:w@5 | F3:h@2 C3@5 | G3:w@1 | C3:w@5",
                  nota: "O polegar desce ao Sol e ao Si abaixo do Dó central: a mão não sai do sítio."),
        FontePeca("decorai", "Decorai a casa", autor: "Tradicional (País de Gales)", nivel: 3, bpm: 108,
                  direita: "G4:q. F4:e E4:q D4 | C4 D4 E4 C4 | D4:e E4 F4 D4 E4:q. D4:e | C4:q B3 C4:h | G4:q. F4:e E4:q D4 | C4 D4 E4 C4 | D4:e E4 F4 D4 E4:q. D4:e | C4:q B3 C4:h | D4:q. E4:e F4:q D4 | E4:q. F4:e G4:q D4 | E4:e F4 G4:q A4:e B4 C5:q | B4:q A4 G4:h | G4:q. F4:e E4:q D4 | C4 D4 E4 C4 | A4:e A4 A4 A4 G4:q. F4:e | E4:q D4 C4:h",
                  esquerda: "C3:w@5 | C3:w | G3:w@1 | G3:h@1 C3:h@5 | C3:w@5 | C3:w | G3:w@1 | G3:h@1 C3:h@5 | G3:w@1 | C3:w@5 | C3:h@5 F3:h@2 | G3:w@1 | C3:w@5 | C3:w | F3:h@2 C3:h@5 | G3:h@1 C3:h@5",
                  nota: "«Deck the Halls»: os «fa-la-la» são colcheias leves."),
        FontePeca("bom-natal", "Desejamos-te um bom Natal", autor: "Tradicional (Inglaterra)", nivel: 3, bpm: 120,
                  compasso: Compasso(3, 4), anacrusa: 1,
                  direita: "G3:q | C4:q C4:e D4 C4 B3 | A3:q A3 A3 | D4:q D4:e E4 D4 C4 | B3:q G3 G3 | E4:q E4:e F4 E4 D4 | C4:q A3 G3:e G3 | A3:q D4 B3 | C4:h",
                  esquerda: "r:q | C3:h.@5 | F3:h.@2 | D3:h. | G3:h.@1 | E3:h. | A2:h. | F3:q D3 G3 | C3:h",
                  nota: "«We Wish You a Merry Christmas», em 3/4 e com anacrusa."),
        FontePeca("canone-re", "Cânone em Ré (tema)", autor: "J. Pachelbel", nivel: 3, bpm: 66, armacao: 2,
                  direita: "F#5:h E5 | D5 C#5 | B4 A4 | B4 C#5 | D5 C#5 | B4 A4 | G4 F#4 | G4 E4 | F#4:w",
                  esquerda: "D3:h A2 | B2 F#2 | G2 D2 | G2 A2 | D3 A2 | B2 F#2 | G2 D2 | G2 A2 | D3:w",
                  nota: "O baixo repete oito notas; por cima, duas das melodias que o violino vai juntando."),
    ]

    /// Todas as peças (exercícios incluídos), já lidas.
    public static let pecas: [Peca] = fontes.compactMap { try? $0.peca() }

    /// As músicas para a lista das peças (sem os exercícios), mais as escalas.
    public static var biblioteca: [Peca] {
        let ids = Set(musicas.map(\.id))
        return pecas.filter { ids.contains($0.id) }
    }

    /// Uma peça pelo identificador: do repertório ou uma escala (`escala-do-maior`, `escala-do-maior-d`).
    public static func peca(_ id: String) -> Peca? {
        if let p = pecas.first(where: { $0.id == id }) { return p }
        for e in Escalas.todas {
            if id == e.id { return Escalas.peca(e) }
            if id == e.id + "-d" { return Escalas.peca(e, mao: .direita) }
            if id == e.id + "-e" { return Escalas.peca(e, mao: .esquerda) }
        }
        return nil
    }
}
