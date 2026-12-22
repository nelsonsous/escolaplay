import XCTest
@testable import PianoCore

final class ConteudoTests: XCTestCase {
    func testPassosDasLicoes() {
        for l in Curso.licoes {
            let p = l.passos
            XCTAssertEqual(p.last, .tocar, l.id)
            for passo in p {
                if case let .ler(_, tons, clave) = passo {
                    XCTAssertFalse(tons.isEmpty, l.id)
                    // as notas a ler cabem na pauta (no máximo 3 linhas suplementares)
                    for t in tons { XCTAssertTrue((-6...14).contains(Pauta.posicao(tom: t, clave: clave).degrau), "\(l.id) \(t)") }
                }
            }
        }
        XCTAssertEqual(Curso.licao("1.1")?.passos.count, 5)
        if case let .explicar(_, _, .teclado(destaques, dedos)) = Curso.licao("2.1")!.passos[0] {
            XCTAssertTrue(destaques.contains(64))
            XCTAssertEqual(dedos[64], 3)
        } else { XCTFail("a lição 2.1 começa por explicar com o teclado") }
        XCTAssertGreaterThanOrEqual(Curso.licoes.count, 39)
        XCTAssertGreaterThanOrEqual(Repertorio.biblioteca.count, 20)
    }

    func testConquistas() {
        var d = Conquistas.Dados()
        d.licoesComEstrela = 12
        d.totalLicoes = 40
        d.diasSeguidos = 2
        d.melhorSequenciaDias = 8
        d.minutos = 30
        let c = Dictionary(uniqueKeysWithValues: Conquistas.calcular(d).map { ($0.id, $0) })
        XCTAssertTrue(c["dez-licoes"]!.alcancada)
        XCTAssertFalse(c["curso"]!.alcancada)
        XCTAssertEqual(c["curso"]!.progresso, 0.3, accuracy: 1e-9)
        XCTAssertTrue(c["uma-semana"]!.alcancada)          // conta a melhor sequência
        XCTAssertEqual(c["uma-hora"]!.progresso, 0.5, accuracy: 1e-9)
        let dia: (Double) -> Date = { Date(timeIntervalSince1970: 1_800_000_000 + $0 * 86_400) }
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = TimeZone(identifier: "UTC")!
        XCTAssertEqual(Conquistas.melhorSequencia([dia(0), dia(1), dia(2), dia(5), dia(6), dia(1)], calendario: cal), 3)
        XCTAssertEqual(Conquistas.melhorSequencia([], calendario: cal), 0)
    }

    func testLeituraAPrimeiraVista() throws {
        for nivel in LeituraAPrimeiraVista.niveis {
            for semente in [1, 2, 3, 99] as [UInt64] {
                let p = LeituraAPrimeiraVista.gerar(nivel: nivel, semente: semente)
                XCTAssertEqual(p.fim, 16, accuracy: 1e-9, "nível \(nivel)")
                let direita = p.notas.filter { $0.mao == .direita }
                // os compassos da direita somam quatro tempos
                for c in 0..<4 {
                    let soma = direita.filter { $0.inicio >= Double(c * 4) && $0.inicio < Double(c * 4 + 4) }.map(\.duracao).reduce(0, +)
                    XCTAssertEqual(soma, 4, accuracy: 1e-9, "nível \(nivel) compasso \(c + 1)")
                }
                XCTAssertEqual(direita.last?.tom, nivel >= 4 ? 67 : 60)
                if nivel == 1 { XCTAssertTrue(direita.allSatisfy { (60...67).contains($0.tom) && $0.dedo != nil }) }
                XCTAssertEqual(p.maos.count, nivel >= 3 ? 2 : 1)
                // a gravura aguenta
                let g = Gravura.gravar(p)
                XCTAssertEqual(Set(g.cabecas.map(\.nota)).count, p.notas.count)
            }
        }
        XCTAssertEqual(LeituraAPrimeiraVista.gerar(nivel: 2, semente: 7).notas, LeituraAPrimeiraVista.gerar(nivel: 2, semente: 7).notas)
        XCTAssertNotEqual(LeituraAPrimeiraVista.gerar(nivel: 2, semente: 7).notas, LeituraAPrimeiraVista.gerar(nivel: 2, semente: 8).notas)
    }
}
