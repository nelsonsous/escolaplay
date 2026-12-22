import XCTest
@testable import PianoCore

final class NotaTests: XCTestCase {
    func testFrequenciasENomes() {
        XCTAssertEqual(Nota.frequencia(69), 440, accuracy: 1e-9)
        XCTAssertEqual(Nota.frequencia(60), 261.6256, accuracy: 1e-3)
        XCTAssertEqual(Nota.tom(daFrequencia: 261.63)?.tom, 60)
        XCTAssertEqual(Nota.tom(daFrequencia: 452)?.tom, 69)
        XCTAssertNil(Nota.tom(daFrequencia: 0))
        XCTAssertEqual(Nota.nome(61), "Dó♯")
        XCTAssertEqual(Nota.nome(61, bemois: true), "Ré♭")
        XCTAssertEqual(Nota.nome(60, .letras, comOitava: true), "C4")
        XCTAssertEqual(Nota.oitava(59), 3)
        XCTAssertTrue(Nota.ehPreta(70))
        XCTAssertFalse(Nota.ehPreta(64))
        XCTAssertEqual(Nota.brancas(de: 60, ate: 67), [60, 62, 64, 65, 67])
    }
}

final class NotacaoTests: XCTestCase {
    func testTons() {
        XCTAssertEqual(Notacao.tom(de: "C4"), 60)
        XCTAssertEqual(Notacao.tom(de: "Bb3"), 58)
        XCTAssertEqual(Notacao.tom(de: "F#4"), 66)
        XCTAssertEqual(Notacao.tom(de: "A0"), 21)
        XCTAssertNil(Notacao.tom(de: "H4"))
        XCTAssertNil(Notacao.tom(de: "C"))
    }

    func testDuracoesQueFicamAcordesEDedos() throws {
        let l = try Notacao.ler("C4:e@1 D4 E4:q. r:e | C4+E4+G4:w@135", mao: .direita)
        XCTAssertEqual(l.notas.map(\.tom), [60, 62, 64, 60, 64, 67])
        XCTAssertEqual(l.notas.map(\.inicio), [0, 0.5, 1, 3, 3, 3])
        XCTAssertEqual(l.notas[1].duracao, 0.5)
        XCTAssertEqual(l.notas[2].duracao, 1.5)
        XCTAssertEqual(l.notas[0].dedo, 1)
        XCTAssertNil(l.notas[1].dedo)
        XCTAssertEqual(l.notas[3...].map(\.dedo), [1, 3, 5])
        XCTAssertEqual(l.compassos, [3, 4])
        XCTAssertEqual(l.fim, 7)
    }

    func testErros() {
        XCTAssertThrowsError(try Notacao.ler("C4:x", mao: .direita))
        XCTAssertThrowsError(try Notacao.ler("Z4", mao: .direita))
        XCTAssertThrowsError(try Notacao.ler("C4+E4@1", mao: .direita))
        XCTAssertThrowsError(try Notacao.ler("C4@7", mao: .direita))
    }

    func testProblemasDeCompasso() throws {
        let boa = try Notacao.ler("G4:q | C5:h. | C5:h", mao: .direita)
        XCTAssertEqual(Notacao.problemas(boa, compasso: Compasso(3, 4), anacrusa: 1), [])
        let ma = try Notacao.ler("C4:q C4 C4 | C4:w", mao: .direita)
        XCTAssertEqual(Notacao.problemas(ma, compasso: Compasso(4, 4), anacrusa: 0).count, 1)
    }
}

final class RepertorioTests: XCTestCase {
    func testTodasAsPecasEstaoBemEscritas() {
        let problemas = Repertorio.fontes.flatMap { $0.problemas() }
        XCTAssertEqual(problemas, [], problemas.joined(separator: "\n"))
        XCTAssertEqual(Repertorio.pecas.count, Repertorio.fontes.count)
    }

    func testIdsUnicosENotasNoPiano() {
        let ids = Repertorio.fontes.map(\.id)
        XCTAssertEqual(Set(ids).count, ids.count)
        for p in Repertorio.pecas {
            XCTAssertFalse(p.notas.isEmpty, p.id)
            XCTAssertGreaterThanOrEqual(p.tomMinimo, Nota.primeira, p.id)
            XCTAssertLessThanOrEqual(p.tomMaximo, Nota.ultima, p.id)
        }
        XCTAssertFalse(Repertorio.biblioteca.contains { $0.id.hasPrefix("ex-") })
    }

    func testAsLicoesApontamParaPecasComAsMaosCertas() {
        let ids = Curso.licoes.map(\.id)
        XCTAssertEqual(Set(ids).count, ids.count)
        for l in Curso.licoes {
            guard let p = Repertorio.peca(l.pecaId) else { return XCTFail("falta a peça \(l.pecaId) de \(l.id)") }
            XCTAssertTrue(l.maos.isSubset(of: p.maos), "lição \(l.id)")
            XCTAssertFalse(p.passos(maos: l.maos).isEmpty, "lição \(l.id)")
        }
    }

    func testAlgumasMelodias() throws {
        let hino = try XCTUnwrap(Repertorio.peca("hino-alegria"))
        let direita = hino.notas.filter { $0.mao == .direita }.prefix(4).map(\.tom)
        XCTAssertEqual(direita, [64, 64, 65, 67])
        XCTAssertEqual(hino.numeroDeCompassos, 8)
        let elisa = try XCTUnwrap(Repertorio.peca("para-elisa"))
        XCTAssertEqual(elisa.notas.first?.tom, 76)
        XCTAssertEqual(elisa.numeroDoCompasso(em: 0), 0)
        XCTAssertEqual(elisa.numeroDoCompasso(em: 0.5), 1)
        let minueto = try XCTUnwrap(Repertorio.peca("minueto-sol"))
        XCTAssertEqual(minueto.numeroDeCompassos, 16)
        XCTAssertEqual(Repertorio.peca("escala-do-maior-d")?.notas.count, 15)
        XCTAssertNil(Repertorio.peca("nao-existe"))
    }
}

final class PecaTests: XCTestCase {
    let peca = Peca(id: "t", titulo: "Teste", compasso: Compasso(3, 4), anacrusa: 1, notas: [
        NotaPeca(tom: 67, inicio: 0, duracao: 1, mao: .direita),
        NotaPeca(tom: 72, inicio: 1, duracao: 3, mao: .direita),
        NotaPeca(tom: 48, inicio: 1, duracao: 3, mao: .esquerda),
        NotaPeca(tom: 52, inicio: 1, duracao: 3, mao: .esquerda),
        NotaPeca(tom: 71, inicio: 4, duracao: 3, mao: .direita),
    ])

    func testCompassos() {
        XCTAssertEqual(peca.numeroDoCompasso(em: 0), 0)
        XCTAssertEqual(peca.numeroDoCompasso(em: 1), 1)
        XCTAssertEqual(peca.numeroDoCompasso(em: 3.9), 1)
        XCTAssertEqual(peca.numeroDoCompasso(em: 4), 2)
        XCTAssertEqual(peca.inicioDoCompasso(2), 4)
        XCTAssertEqual(peca.numeroDeCompassos, 2)
        XCTAssertEqual(peca.barras, [1, 4, 7])
    }

    func testPassosERecorte() {
        let passos = peca.passos(maos: [.direita, .esquerda])
        XCTAssertEqual(passos.count, 3)
        XCTAssertEqual(passos[1].tons, [72, 48, 52])
        XCTAssertEqual(peca.passos(maos: [.esquerda]).count, 1)
        let r = peca.recorte(de: 2, ate: 2)
        XCTAssertEqual(r.notas.map(\.tom), [71])
        XCTAssertEqual(r.notas.first?.inicio, 0)
        XCTAssertEqual(r.anacrusa, 0)
    }
}

final class MIDITests: XCTestCase {
    func testUMP() {
        XCTAssertEqual(LeitorMIDI.deUMP(0x2090_3C64), .notaLigada(tom: 60, velocidade: 100, canal: 0))
        XCTAssertEqual(LeitorMIDI.deUMP(0x2091_3C00), .notaDesligada(tom: 60, canal: 1))
        XCTAssertEqual(LeitorMIDI.deUMP(0x2080_4000), .notaDesligada(tom: 64, canal: 0))
        XCTAssertEqual(LeitorMIDI.deUMP(0x20B0_407F)?.pedal, true)
        XCTAssertNil(LeitorMIDI.deUMP(0x4090_3C00))
        let m = MensagemMIDI.notaLigada(tom: 61, velocidade: 90, canal: 2)
        XCTAssertEqual(LeitorMIDI.deUMP(LeitorMIDI.paraUMP(m)), m)
    }

    func testBytesComRunningStatus() {
        let bytes: [UInt8] = [0x90, 60, 100, 62, 90, 0xF8, 64, 0, 0xF0, 1, 2, 0xF7, 0x80, 60, 0, 0xC0, 5, 0xB0, 64, 127]
        XCTAssertEqual(LeitorMIDI.deBytes(bytes), [
            .notaLigada(tom: 60, velocidade: 100, canal: 0),
            .notaLigada(tom: 62, velocidade: 90, canal: 0),
            .notaDesligada(tom: 64, canal: 0),
            .notaDesligada(tom: 60, canal: 0),
            .controlo(numero: 64, valor: 127, canal: 0),
        ])
    }
}
