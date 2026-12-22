import XCTest
@testable import PianoCore

final class GravuraTests: XCTestCase {
    func peca(_ direita: String, esquerda: String? = nil, compasso: Compasso = Compasso(4, 4), armacao: Int = 0,
              anacrusa: Double = 0) throws -> Peca {
        try FontePeca("t", "T", autor: "", nivel: 1, bpm: 60, compasso: compasso, armacao: armacao, anacrusa: anacrusa,
                      direita: direita, esquerda: esquerda).peca()
    }

    func testDividirEmFiguras() {
        let q = Compasso(4, 4)
        XCTAssertEqual(Gravura.dividir(posicao: 0, duracao: 72, compasso: q).map(\.duracao), [72])          // semínima com ponto
        XCTAssertEqual(Gravura.dividir(posicao: 48, duracao: 96, compasso: q).map(\.duracao), [48, 48])     // não atravessa o meio
        XCTAssertEqual(Gravura.dividir(posicao: 96, duracao: 96, compasso: q).map(\.duracao), [96])
        XCTAssertEqual(Gravura.dividir(posicao: 24, duracao: 48, compasso: q).map(\.duracao), [24, 24])     // síncopa: ligadas
        XCTAssertEqual(Gravura.dividir(posicao: 0, duracao: 60, compasso: q).map(\.duracao), [48, 12])
        let seis = Compasso(6, 8)
        XCTAssertEqual(Gravura.dividir(posicao: 0, duracao: 96, compasso: seis).map(\.duracao), [72, 24])   // em 6/8, q. + e
        XCTAssertEqual(Gravura.dividir(posicao: 0, duracao: 144, compasso: seis).map(\.duracao), [144])
        XCTAssertEqual(Gravura.dividir(posicao: 72, duracao: 48, compasso: seis).map(\.duracao), [48])
        let tres = Compasso(3, 4)
        XCTAssertEqual(Gravura.dividir(posicao: 48, duracao: 96, compasso: tres).map(\.duracao), [96])      // semínima-mínima
    }

    func testHino() throws {
        let g = Gravura.gravar(try peca("E4:q E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | E4:q. D4:e D4:h"))
        XCTAssertEqual(g.cabecas.count, 15)
        let pontuada = try XCTUnwrap(g.cabecas.first { $0.batida == 12 })
        XCTAssertEqual(pontuada.pontos, 1)
        XCTAssertEqual(pontuada.degrauPonto, 1)                          // Mi na linha: o ponto vai para o espaço de cima
        let colcheia = try XCTUnwrap(g.hastes.first { $0.batida == 13.5 })
        XCTAssertEqual(colcheia.bandeiras, 1)                            // colcheia sozinha: bandeira
        XCTAssertTrue(g.barras.isEmpty)
        XCTAssertTrue(g.hastes.allSatisfy { $0.sobe })                   // tudo abaixo da linha do meio
        XCTAssertEqual(g.compassos.map(\.numero), [1, 2, 3, 4])
        XCTAssertTrue(g.pausas.isEmpty)
    }

    func testColcheiasComBarraPorTempo() throws {
        let g = Gravura.gravar(try peca("G4:e G4 G4 G4 G4:h"))
        let principais = g.barras.filter { $0.nivel == 0 }
        XCTAssertEqual(principais.map(\.batidaInicio), [0, 1])
        XCTAssertEqual(principais.map(\.batidaFim), [0.5, 1.5])
        XCTAssertTrue(g.hastes.filter { $0.batida < 2 }.allSatisfy { $0.bandeiras == 0 })
        // a haste chega à barra
        for h in g.hastes where h.batida < 2 {
            let b = principais.first { $0.batidaInicio <= h.batida && h.batida <= $0.batidaFim }!
            XCTAssertEqual(h.ate, b.degrauInicio, accuracy: 1e-9)
        }
    }

    func testSemicolcheiasEmTresOito() throws {
        let g = Gravura.gravar(try peca("E5:s D#5 E5 B4 D5 C5", compasso: Compasso(3, 8)))
        XCTAssertEqual(g.barras.filter { $0.nivel == 0 }.count, 1)        // as seis numa só barra
        XCTAssertEqual(g.barras.filter { $0.nivel == 1 }.count, 1)
        XCTAssertTrue(g.hastes.allSatisfy { !$0.sobe })                  // acima da linha do meio: para baixo
        // o Ré♯ tem sustenido; o Mi seguinte não precisa de nada
        XCTAssertEqual(g.cabecas.first { $0.batida == 0.25 }?.acidente, .sustenido)
        XCTAssertNil(g.cabecas.first { $0.batida == 0.5 }?.acidente)
        // a barra inclina no máximo um espaço
        let b = g.barras.first { $0.nivel == 0 }!
        XCTAssertLessThanOrEqual(abs(b.degrauFim - b.degrauInicio), 2.0 + 1e-9)
    }

    func testGanchoDaColcheiaPontuada() throws {
        let g = Gravura.gravar(try peca("C5:e. D5:s E5:h."))
        let gancho = try XCTUnwrap(g.barras.first { $0.nivel == 1 })
        XCTAssertEqual(gancho.gancho, -1)                                // a semicolcheia aponta para a colcheia
        XCTAssertEqual(gancho.batidaInicio, 0.75)
    }

    func testLigaduraNaBarraDeCompasso() {
        let p = Peca(id: "l", titulo: "L", notas: [NotaPeca(tom: 60, inicio: 3, duracao: 2, mao: .direita)])
        let g = Gravura.gravar(p)
        XCTAssertEqual(g.cabecas.map(\.batida), [3, 4])
        XCTAssertEqual(g.cabecas.map(\.continuacao), [false, true])
        XCTAssertEqual(g.ligaduras.count, 1)
        XCTAssertEqual(g.ligaduras[0].batidaFim, 4)
        XCTAssertFalse(g.ligaduras[0].acima)                             // haste para cima: ligadura por baixo
        // pausas: os três primeiros tempos do compasso 1 e o resto do 2.º não (a peça acaba)
        XCTAssertEqual(g.pausas.filter { $0.batida < 3 }.map(\.duracao).reduce(0, +), 3)
    }

    func testPausasECompassoVazio() throws {
        let g = Gravura.gravar(try peca("C4:q r:q E4:h | C4:w", esquerda: "C3:w | r:w"))
        let direita = g.pausas.filter { $0.mao == .direita }
        XCTAssertEqual(direita.map(\.batida), [1])
        XCTAssertEqual(direita.first?.figura.tipo, .seminima)
        let esquerda = g.pausas.filter { $0.mao == .esquerda }
        XCTAssertEqual(esquerda.count, 1)
        XCTAssertTrue(esquerda[0].compassoInteiro)
        XCTAssertEqual(esquerda[0].batida, 4)
        XCTAssertEqual(g.claves[.direita], .sol)
        XCTAssertEqual(g.claves[.esquerda], .fa)
    }

    func testAcidentesNoCompasso() throws {
        let g = Gravura.gravar(try peca("F#4:q F#4 F4 F4 | F#4:w"))
        XCTAssertEqual(g.cabecas.map(\.acidente), [.sustenido, nil, .bequadro, nil, .sustenido])
        let sol = Gravura.gravar(try peca("F#4:q F4 F4 F#4", armacao: 1))
        XCTAssertEqual(sol.cabecas.map(\.acidente), [nil, .bequadro, nil, .sustenido])
    }

    func testSegundasEColunasDeAcidentes() throws {
        let g = Gravura.gravar(try peca("C4+D4:w | C#4+E4+G#4:w"))
        let primeiro = g.cabecas.filter { $0.batida == 0 }
        XCTAssertEqual(primeiro.map(\.deslocada), [false, true])         // Ré ao lado do Dó
        let segundo = g.cabecas.filter { $0.batida == 4 }
        XCTAssertEqual(segundo.map(\.acidente), [.sustenido, nil, .sustenido])
        XCTAssertEqual(segundo[2].colunaAcidente, 0)                      // o de cima encosta à cabeça
        XCTAssertEqual(segundo[0].colunaAcidente, 1)                      // Dó♯ a dois espaços do Sol♯: outra coluna
    }

    func testVozesComDuracoesDiferentes() {
        let p = Peca(id: "v", titulo: "V", notas: [
            NotaPeca(tom: 48, inicio: 0, duracao: 2, mao: .esquerda),
            NotaPeca(tom: 52, inicio: 0, duracao: 0.5, mao: .esquerda),
            NotaPeca(tom: 55, inicio: 0.5, duracao: 0.5, mao: .esquerda),
            NotaPeca(tom: 48, inicio: 2, duracao: 2, mao: .esquerda),
        ])
        let g = Gravura.gravar(p)
        let noInicio = g.hastes.filter { $0.batida == 0 }
        XCTAssertEqual(noInicio.count, 2)
        XCTAssertEqual(Set(noInicio.map(\.sobe)), [true, false])         // duas vozes: uma para cima, outra para baixo
        XCTAssertEqual(g.barras.filter { $0.nivel == 0 }.count, 1)        // as colcheias da voz de cima com barra
    }

    func testAnacrusa() throws {
        let p = try peca("G4:e. G4:s | A4:q G4 C5 | B4:h", esquerda: "r:q | C3:h. | G3:h", compasso: Compasso(3, 4), anacrusa: 1)
        let g = Gravura.gravar(p)
        XCTAssertEqual(g.compassos.map(\.numero), [0, 1, 2])
        XCTAssertEqual(g.compassos.map(\.batida), [0, 1, 4])
        let pausaAnacrusa = g.pausas.filter { $0.mao == .esquerda && $0.batida < 1 }
        XCTAssertEqual(pausaAnacrusa.map(\.figura.tipo), [.seminima])
        XCTAssertFalse(pausaAnacrusa[0].compassoInteiro)
        // colcheia pontuada + semicolcheia na anacrusa: uma barra com gancho
        XCTAssertEqual(g.barras.filter { $0.batidaInicio < 1 && $0.nivel == 0 }.count, 1)
    }

    func testTodoORepertorioGrava() {
        for p in Repertorio.pecas + Escalas.todas.map({ Escalas.peca($0) }) {
            let g = Gravura.gravar(p)
            // todas as notas têm cabeça e nenhuma cabeça é de uma nota que não existe
            XCTAssertEqual(Set(g.cabecas.map(\.nota)), Set(p.notas.indices), p.id)
            // as hastes têm pelo menos 2,5 espaços (5 degraus)
            for h in g.hastes { XCTAssertGreaterThanOrEqual(abs(h.ate - h.de), 4.99, "\(p.id) \(h)") }
            // tudo dentro da peça
            XCTAssertTrue(g.pausas.allSatisfy { $0.batida >= 0 && $0.batida < g.fim + 1e-9 }, p.id)
            // a duração escrita de cada nota é a duração dela
            for (i, n) in p.notas.enumerated() {
                let cs = g.cabecas.filter { $0.nota == i }
                XCTAssertEqual(cs.filter { !$0.continuacao }.count, 1, "\(p.id) nota \(i)")
                XCTAssertEqual(cs.first?.batida ?? -1, n.inicio, accuracy: 1e-9, p.id)
            }
        }
    }
}
