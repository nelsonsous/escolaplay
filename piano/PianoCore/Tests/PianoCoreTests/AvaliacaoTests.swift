import XCTest
@testable import PianoCore

final class AvaliacaoTests: XCTestCase {
    // 4/4: Dó Ré Mi Fá | acorde Dó-Mi-Sol (mínima) + Dó grave
    let peca = Peca(id: "a", titulo: "A", bpm: 60, notas: [
        NotaPeca(tom: 60, inicio: 0, duracao: 1, mao: .direita),
        NotaPeca(tom: 62, inicio: 1, duracao: 1, mao: .direita),
        NotaPeca(tom: 64, inicio: 2, duracao: 1, mao: .direita),
        NotaPeca(tom: 65, inicio: 3, duracao: 1, mao: .direita),
        NotaPeca(tom: 60, inicio: 4, duracao: 2, mao: .direita),
        NotaPeca(tom: 64, inicio: 4, duracao: 2, mao: .direita),
        NotaPeca(tom: 67, inicio: 4, duracao: 2, mao: .direita),
        NotaPeca(tom: 48, inicio: 4, duracao: 2, mao: .esquerda),
    ])

    func testAprenderSemErros() {
        var a = AvaliadorEspera(peca: peca, maos: [.direita])
        XCTAssertEqual(a.passos.count, 5)
        var t = 0.0
        for tom in [60, 62, 64, 65] {
            XCTAssertEqual(a.tocar(tom, em: t), .certa(indice: peca.notas.firstIndex { $0.tom == tom && $0.inicio == Double(Int(t)) }!))
            t += 1
        }
        XCTAssertEqual(a.emFalta, [60, 64, 67])
        XCTAssertNotEqual(a.tocar(67, em: 4), .errada)
        XCTAssertEqual(a.tocar(67, em: 4.1), .ignorada)   // a mesma nota do acorde outra vez
        XCTAssertFalse(a.terminado)
        a.tocar(60, em: 4.2)
        a.tocar(64, em: 4.3)
        XCTAssertTrue(a.terminado)
        let r = a.resultado()
        XCTAssertEqual(r.total, 7)
        XCTAssertEqual(r.certas, 7)
        XCTAssertEqual(r.pontuacao, 100)
        XCTAssertEqual(r.estrelas, 3)
        XCTAssertTrue(r.dicas.contains { $0.contains("Tocar") })
    }

    func testAprenderComErrosEHesitacao() {
        var a = AvaliadorEspera(peca: peca, maos: [.direita, .esquerda])
        a.comecar(em: 0)
        a.tocar(60, em: 0.5)
        XCTAssertEqual(a.tocar(63, em: 1), .errada)       // errou o Ré
        a.tocar(62, em: 1.2)
        a.tocar(64, em: 2)
        a.tocar(65, em: 6)                                  // hesitou 4 s
        for tom in [48, 60, 64, 67] { a.tocar(tom, em: 7) }
        XCTAssertTrue(a.terminado)
        let r = a.resultado()
        XCTAssertEqual(r.erradas, 1)
        XCTAssertEqual(r.total, 8)
        XCTAssertEqual(r.certas, 7)
        XCTAssertEqual(r.pontuacao, 88)
        XCTAssertEqual(r.estrelas, 2)
        XCTAssertEqual(r.compassosDificeis, [1])
        XCTAssertEqual(r.qualidadeCompassos[2], 1)
        XCTAssertLessThan(r.qualidadeCompassos[1] ?? 1, 1)
    }

    func testTocarAoRitmo() {
        var a = AvaliadorTempo(peca: peca, maos: [.direita], bpm: 60)
        XCTAssertEqual(a.janela, 0.25, accuracy: 1e-9)
        // 50 ms atrasado em todas as notas
        for (tom, b) in [(60, 0.0), (62, 1.0), (64, 2.0), (65, 3.0), (60, 4.0), (64, 4.0), (67, 4.0)] {
            if case .certa = a.tocar(tom, velocidade: 80, batida: b + 0.05) {} else { XCTFail("\(tom)") }
        }
        a.avancar(ate: 10)
        XCTAssertTrue(a.terminado(em: 10))
        let r = a.resultado()
        XCTAssertEqual(r.certas, 7)
        XCTAssertEqual(r.falhadas, 0)
        XCTAssertEqual(r.erroMedioMs ?? 0, 50, accuracy: 1e-6)
        XCTAssertEqual(r.estrelas, 3)
        XCTAssertTrue(r.dicas.contains { $0.contains("atrasado") })
        XCTAssertEqual(r.errosMs.count, 7)
        XCTAssertEqual(r.distribuicaoRitmo, [0, 0, 0, 7, 0])             // 50 ms: «tarde» mas perto
        XCTAssertEqual(r.qualidadeCompassos[1], 1)
    }

    func testTocarComFalhasEExtras() {
        var a = AvaliadorTempo(peca: peca, maos: [.direita], bpm: 120)
        XCTAssertEqual(a.janela, 0.15, accuracy: 1e-9)
        a.tocar(60, velocidade: 80, batida: 0)
        XCTAssertEqual(a.tocar(62, velocidade: 80, batida: 1.5), .errada)  // fora da janela (0,3 batidas)
        XCTAssertEqual(a.avancar(ate: 1.5), [1])
        a.tocar(64, velocidade: 80, batida: 2)
        a.tocar(66, velocidade: 80, batida: 3)                               // nota errada
        let falhadas = a.avancar(ate: 20)
        XCTAssertEqual(falhadas.count, 4)
        let r = a.resultado()
        XCTAssertEqual(r.certas, 2)
        XCTAssertEqual(r.falhadas, 5)
        XCTAssertEqual(r.erradas, 2)
        XCTAssertEqual(r.estrelas, 0)
        XCTAssertTrue(r.dicas.first?.contains("Aprender") ?? false)
        XCTAssertEqual(r.compassosDificeis, [1, 2])
        XCTAssertEqual(r.qualidadeCompassos[2], 0)                        // o acorde do compasso 2 falhou todo
        XCTAssertEqual(r.qualidadeCompassos[1] ?? -1, 2.0 / 6, accuracy: 1e-9)   // 2 certas, 2 falhadas, 2 a mais
    }

    func testEstrelas() {
        XCTAssertEqual(Resultado.estrelas(95), 3)
        XCTAssertEqual(Resultado.estrelas(80), 2)
        XCTAssertEqual(Resultado.estrelas(50), 1)
        XCTAssertEqual(Resultado.estrelas(49), 0)
    }
}

final class AcordesTests: XCTestCase {
    func testIdentificar() {
        XCTAssertEqual(Acordes.identificar([60, 64, 67])?.cifra(), "C")
        XCTAssertEqual(Acordes.identificar([60, 64, 67])?.nome(), "Dó maior")
        XCTAssertEqual(Acordes.identificar([64, 67, 72])?.cifra(), "C/E")
        XCTAssertEqual(Acordes.identificar([57, 60, 64])?.nome(), "Lá menor")
        XCTAssertEqual(Acordes.identificar([55, 59, 62, 65])?.cifra(), "G7")
        XCTAssertEqual(Acordes.identificar([60, 64, 67, 69])?.cifra(), "C6")
        XCTAssertEqual(Acordes.identificar([57, 60, 64, 67])?.cifra(), "Am7")
        XCTAssertEqual(Acordes.identificar([48, 60, 64, 67, 72])?.cifra(), "C")
        XCTAssertNil(Acordes.identificar([60, 64]))
        XCTAssertNil(Acordes.identificar([60]))
        XCTAssertEqual(Acorde(fundamental: 10, tipo: .maior).cifra(bemois: true), "B♭")
        XCTAssertEqual(Acorde(fundamental: 7, tipo: .setima).tons(oitava: 3), [55, 59, 62, 65])
    }
}

final class PautaTests: XCTestCase {
    func testPosicoes() {
        XCTAssertEqual(Pauta.posicao(tom: 64, clave: .sol), PosicaoPauta(degrau: 0, acidente: nil, suplementares: []))
        XCTAssertEqual(Pauta.posicao(tom: 60, clave: .sol), PosicaoPauta(degrau: -2, acidente: nil, suplementares: [-2]))
        XCTAssertEqual(Pauta.posicao(tom: 59, clave: .sol).suplementares, [-2])
        XCTAssertEqual(Pauta.posicao(tom: 77, clave: .sol).degrau, 8)
        XCTAssertEqual(Pauta.posicao(tom: 81, clave: .sol).suplementares, [10])
        XCTAssertEqual(Pauta.posicao(tom: 43, clave: .fa).degrau, 0)
        XCTAssertEqual(Pauta.posicao(tom: 60, clave: .fa), PosicaoPauta(degrau: 10, acidente: nil, suplementares: [10]))
        XCTAssertEqual(Pauta.posicao(tom: 36, clave: .fa).suplementares, [-2, -4])
    }

    func testAcidentes() {
        XCTAssertEqual(Pauta.posicao(tom: 61, clave: .sol).acidente, .sustenido)
        XCTAssertEqual(Pauta.posicao(tom: 61, clave: .sol, armacao: -1).acidente, .bemol)
        XCTAssertNil(Pauta.posicao(tom: 66, clave: .sol, armacao: 1).acidente)
        XCTAssertEqual(Pauta.posicao(tom: 65, clave: .sol, armacao: 1).acidente, .bequadro)
        XCTAssertNil(Pauta.posicao(tom: 70, clave: .sol, armacao: -1).acidente)
        XCTAssertEqual(Pauta.posicao(tom: 70, clave: .sol, armacao: -1).degrau, 4)
    }

    func testArmacaoEFiguras() {
        XCTAssertEqual(Pauta.armacao(2, clave: .sol).map(\.degrau), [8, 5])
        XCTAssertEqual(Pauta.armacao(1, clave: .fa).map(\.degrau), [6])
        XCTAssertEqual(Pauta.armacao(-2, clave: .sol).map(\.degrau), [4, 7])
        XCTAssertEqual(Pauta.figura(duracao: 4), Figura(tipo: .semibreve, pontuada: false))
        XCTAssertEqual(Pauta.figura(duracao: 1.5), Figura(tipo: .seminima, pontuada: true))
        XCTAssertEqual(Pauta.figura(duracao: 0.5).bandeiras, 1)
        XCTAssertFalse(Pauta.figura(duracao: 2).cheia)
        XCTAssertEqual(Pauta.nomeTonalidade(1), "Sol maior")
        XCTAssertEqual(Pauta.nomeTonalidade(-1), "Fá maior")
        XCTAssertEqual(Pauta.nomeTonalidade(0, menor: true), "Lá menor")
    }
}

final class EscalasTests: XCTestCase {
    func testDoMaior() {
        let p = Escalas.peca(Escalas.todas[0], mao: .direita)
        XCTAssertEqual(p.notas.prefix(8).map(\.tom), [60, 62, 64, 65, 67, 69, 71, 72])
        XCTAssertEqual(p.notas.suffix(7).map(\.tom), [71, 69, 67, 65, 64, 62, 60])
        XCTAssertEqual(p.notas.map(\.dedo!).prefix(8), [1, 2, 3, 1, 2, 3, 4, 5])
        XCTAssertEqual(p.fim, 16)
        XCTAssertEqual(Escalas.peca(Escalas.todas[0]).notas.count, 30)
        XCTAssertTrue(Escalas.peca(Escalas.escala("escala-fa-maior")!).notas.contains { $0.tom == 70 })
    }
}
