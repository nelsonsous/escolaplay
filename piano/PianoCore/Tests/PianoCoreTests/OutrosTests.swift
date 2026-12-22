import XCTest
@testable import PianoCore

final class ArquivoMIDITests: XCTestCase {
    func vlq(_ v: Int) -> [UInt8] {
        var bytes = [UInt8(v & 0x7F)]
        var x = v >> 7
        while x > 0 {
            bytes.insert(UInt8(x & 0x7F) | 0x80, at: 0)
            x >>= 7
        }
        return bytes
    }

    func pista(_ eventos: [UInt8]) -> [UInt8] {
        let n = eventos.count
        let tamanho: [UInt8] = [UInt8(n >> 24 & 0xFF), UInt8(n >> 16 & 0xFF), UInt8(n >> 8 & 0xFF), UInt8(n & 0xFF)]
        return Array("MTrk".utf8) + tamanho + eventos
    }

    func cabecalho(formato: Int, pistas: Int, divisao: Int) -> [UInt8] {
        let corpo: [UInt8] = [0, 0, 0, 6, 0, UInt8(formato), 0, UInt8(pistas), UInt8(divisao >> 8), UInt8(divisao & 0xFF)]
        return Array("MThd".utf8) + corpo
    }

    func juntar(_ partes: [UInt8]...) -> [UInt8] { partes.flatMap { $0 } }

    func testFormato1DuasPistas() throws {
        // pista 0: tempo 100 bpm (600000 µs), 3/4, Sol maior; pista 1: Sol4 e Lá4; pista 2: Sol2 (mínima)
        let meta: [UInt8] = [0, 0xFF, 0x51, 3, 0x09, 0x27, 0xC0, 0, 0xFF, 0x58, 4, 3, 2, 24, 8, 0, 0xFF, 0x59, 2, 1, 0, 0, 0xFF, 0x2F, 0]
        let direita = juntar([0, 0xFF, 0x03, 4], Array("Lead".utf8), [0, 0x90, 67, 100], vlq(480), [67, 0],
                             [0, 69, 90], vlq(480), [0x80, 69, 0], [0, 0xFF, 0x2F, 0])
        let esquerda = juntar([0, 0x91, 43, 70], vlq(960), [0x81, 43, 0], [0, 0x99, 36, 100, 10, 0x89, 36, 0, 0, 0xFF, 0x2F, 0])
        let dados = Data(juntar(cabecalho(formato: 1, pistas: 3, divisao: 480), pista(meta), pista(direita), pista(esquerda)))
        let p = try ArquivoMIDI.ler(dados, id: "m")
        XCTAssertEqual(p.bpm, 100)
        XCTAssertEqual(p.compasso, Compasso(3, 4))
        XCTAssertEqual(p.armacao, 1)
        XCTAssertEqual(p.titulo, "Lead")
        XCTAssertEqual(p.notas.count, 3)  // a bateria (canal 10) fica de fora
        XCTAssertEqual(p.notas.filter { $0.mao == .direita }.map(\.tom), [67, 69])
        XCTAssertEqual(p.notas.filter { $0.mao == .esquerda }.map(\.duracao), [2])
        XCTAssertEqual(p.notas.first { $0.tom == 69 }?.inicio, 1)
    }

    func testFormato0DivideNoDoCentral() throws {
        let eventos = juntar([0, 0x90, 48, 80, 0, 64, 80], vlq(240), [0x80, 48, 0, 0, 64, 0], [0, 0xFF, 0x2F, 0])
        let p = try ArquivoMIDI.ler(Data(juntar(cabecalho(formato: 0, pistas: 1, divisao: 480), pista(eventos))), id: "z", titulo: "Z")
        XCTAssertEqual(p.titulo, "Z")
        XCTAssertEqual(p.bpm, 120)
        XCTAssertEqual(p.notas.first { $0.tom == 48 }?.mao, .esquerda)
        XCTAssertEqual(p.notas.first { $0.tom == 64 }?.mao, .direita)
        XCTAssertEqual(p.notas.first?.duracao, 0.5)
    }

    func testErros() {
        XCTAssertThrowsError(try ArquivoMIDI.ler(Data("olá".utf8), id: "x")) { XCTAssertEqual($0 as? ArquivoMIDI.Erro, .naoEMIDI) }
        let vazio = Data(juntar(cabecalho(formato: 0, pistas: 1, divisao: 96), pista([0, 0xFF, 0x2F, 0])))
        XCTAssertThrowsError(try ArquivoMIDI.ler(vazio, id: "x")) { XCTAssertEqual($0 as? ArquivoMIDI.Erro, .semNotas) }
        let smpte = Data(juntar(cabecalho(formato: 0, pistas: 1, divisao: 0xE728), pista([0, 0xFF, 0x2F, 0])))
        XCTAssertThrowsError(try ArquivoMIDI.ler(smpte, id: "x")) { XCTAssertEqual($0 as? ArquivoMIDI.Erro, .formatoSMPTE) }
    }
}

final class PlanoTests: XCTestCase {
    let hoje = Date(timeIntervalSince1970: 1_800_000_000)
    var cal: Calendar { var c = Calendar(identifier: .gregorian); c.timeZone = TimeZone(identifier: "UTC")!; return c }

    func testComecarDoZero() {
        let t = PlanoDoDia.gerar(progresso: [:], hoje: hoje, calendario: cal)
        XCTAssertEqual(t.map(\.tipo), [.licao, .leitura])
        XCTAssertEqual(t.first?.referencia, "1.1")
    }

    func testAvancarERever() {
        let ha8dias = hoje.addingTimeInterval(-8 * 86_400)
        let progresso: [String: ProgressoItem] = [
            "1.1": ProgressoItem(id: "1.1", estrelas: 3, ultimaVez: ha8dias, vezes: 1),
            "1.2": ProgressoItem(id: "1.2", estrelas: 1, ultimaVez: hoje, vezes: 1),
            "1.3": ProgressoItem(id: "1.3", estrelas: 2, ultimaVez: hoje, vezes: 1),
        ]
        let t = PlanoDoDia.gerar(progresso: progresso, hoje: hoje, calendario: cal)
        XCTAssertEqual(t.map(\.tipo), [.aquecimento, .licao, .revisao, .leitura])
        XCTAssertEqual(t[0].referencia, "ex-cinco-dedos")
        XCTAssertEqual(t[1].referencia, "1.4")
        XCTAssertEqual(t[2].referencia, "1.1")
    }

    func testDiasSeguidos() {
        let d = { (n: Double) in self.hoje.addingTimeInterval(-n * 86_400) }
        XCTAssertEqual(PlanoDoDia.diasSeguidos([d(0), d(1), d(2), d(4)], hoje: hoje, calendario: cal), 3)
        XCTAssertEqual(PlanoDoDia.diasSeguidos([d(1), d(2)], hoje: hoje, calendario: cal), 2)
        XCTAssertEqual(PlanoDoDia.diasSeguidos([d(2)], hoje: hoje, calendario: cal), 0)
        XCTAssertEqual(PlanoDoDia.diasSeguidos([], hoje: hoje, calendario: cal), 0)
    }

    func testReverIgnoraOQueNaoSeAbre() {
        let antigo = hoje.addingTimeInterval(-60 * 86_400)
        let progresso: [String: ProgressoItem] = [
            "leitura-2": ProgressoItem(id: "leitura-2", estrelas: 1, ultimaVez: antigo, vezes: 1),
            "midi-abc": ProgressoItem(id: "midi-abc", estrelas: 1, ultimaVez: antigo, vezes: 1),
            "minueto-sol": ProgressoItem(id: "minueto-sol", estrelas: 3, ultimaVez: hoje.addingTimeInterval(-30 * 86_400), vezes: 1),
        ]
        let t = PlanoDoDia.gerar(progresso: progresso, hoje: hoje, tudo: true, calendario: cal)
        XCTAssertEqual(t.first { $0.tipo == .revisao }?.referencia, "minueto-sol")
    }

    func testDesbloquearEEscalas() {
        let l2 = Curso.licoes[1]
        XCTAssertFalse(PlanoDoDia.desbloqueada(l2, progresso: [:], tudo: false))
        XCTAssertTrue(PlanoDoDia.desbloqueada(l2, progresso: [:], tudo: true))
        XCTAssertEqual(PlanoDoDia.proxima(progresso: [:], tudo: true)?.id, "1.1")
        let p = ["7.1": ProgressoItem(id: "7.1", estrelas: 2, ultimaVez: hoje, vezes: 1)]
        let t = PlanoDoDia.gerar(progresso: p, hoje: hoje, tudo: true, calendario: cal)
        XCTAssertTrue(t[0].referencia.hasPrefix("escala-") && t[0].referencia.hasSuffix("-d"))
        XCTAssertNotNil(Repertorio.peca(t[0].referencia))
        XCTAssertEqual(PlanoDoDia.intervalo(estrelas: 3, vezes: 1), 7)
        XCTAssertEqual(PlanoDoDia.intervalo(estrelas: 1, vezes: 3), 2.25)
    }
}

final class TreinosTests: XCTestCase {
    func testLeitura() {
        var t = TreinoLeitura(claves: [.sol], nivel: 1)
        XCTAssertEqual(t.tons, [60, 62, 64, 65, 67])
        var g = Aleatorio(semente: 42)
        var vistas = Set<Int>()
        var anterior: Int? = nil
        for _ in 0..<200 {
            let p = t.proxima(&g, evitar: anterior)
            XCTAssertNotEqual(p.tom, anterior)
            XCTAssertEqual(p.clave, .sol)
            vistas.insert(p.tom)
            anterior = p.tom
        }
        XCTAssertEqual(vistas, Set(t.tons))
        t.registar(64, certo: false)
        XCTAssertEqual(t.pesos[64], 3)
        t.registar(60, certo: true)
        XCTAssertEqual(t.pesos[60], 0.75)
        XCTAssertEqual(t.erradas, 1)

        let ambas = TreinoLeitura(claves: [.sol, .fa], nivel: 1, historico: [48: (0, 2)])
        XCTAssertEqual(ambas.pesos[48], 5)
        var g2 = Aleatorio(semente: 1)
        var t2 = ambas
        let p = t2.proxima(&g2)
        XCTAssertEqual(p.clave, p.tom >= 60 ? .sol : .fa)
    }

    func testAleatorioRepete() {
        var a = Aleatorio(semente: 7), b = Aleatorio(semente: 7)
        XCTAssertEqual((0..<5).map { _ in a.next() }, (0..<5).map { _ in b.next() })
    }

    func testContadorECalibracao() {
        var c = ContadorPratica(pausaMaxima: 8)
        for t in [0.0, 1, 2, 30, 31] { c.registar(em: t) }
        XCTAssertEqual(c.segundos, 3)
        let cliques = [0.0, 0.5, 1.0, 1.5, 2.0, 2.5]
        XCTAssertEqual(Calibracao.latencia(toques: [0.04, 0.54, 1.05, 1.53, 2.04], cliques: cliques)!, 40, accuracy: 1e-6)
        XCTAssertNil(Calibracao.latencia(toques: [0.04, 0.54], cliques: cliques))
    }

    func testSequenciaECliques() {
        let parabens = Repertorio.peca("parabens")!
        let c = Sequencia.cliques(parabens, desde: -2, ate: 4)
        XCTAssertEqual(c.map(\.batida), [-2, -1, 0, 1, 2, 3, 4])
        XCTAssertEqual(c.filter { $0.tipo == .clique(forte: true) }.map(\.batida), [-2, 1, 4])
        let noite = Repertorio.peca("noite-feliz")!
        XCTAssertEqual(Sequencia.cliques(noite, desde: 0, ate: 2.9).map(\.batida), [0, 1.5])
        let s = Sequencia.notas(parabens, maos: [.esquerda], desde: 1)
        XCTAssertEqual(s.first, EventoSom(batida: 1, tipo: .ligar(tom: 48, velocidade: 64)))
        XCTAssertEqual(s.count, parabens.notas.filter { $0.mao == .esquerda }.count * 2)
    }
}

final class MicrofoneTests: XCTestCase {
    func som(_ f: Double, taxa: Double = 44_100, n: Int = 2048, harmonicos: Int = 1) -> [Float] {
        (0..<n).map { i in
            var v = 0.0
            for h in 1...harmonicos { v += sin(2 * .pi * f * Double(h) * Double(i) / taxa) / Double(h) }
            return Float(0.3 * v)
        }
    }

    func testYin() {
        let la = DetecaoAltura.yin(som(440), taxa: 44_100)
        XCTAssertEqual(la?.frequencia ?? 0, 440, accuracy: 1)
        let doGrave = DetecaoAltura.yin(som(130.81, harmonicos: 6), taxa: 44_100)
        XCTAssertEqual(Nota.tom(daFrequencia: doGrave?.frequencia ?? 0)?.tom, 48)
        XCTAssertNil(DetecaoAltura.yin([Float](repeating: 0, count: 2048), taxa: 44_100))
        let x = som(440)
        let r = x.withUnsafeBufferPointer { DetecaoAltura.rms($0) }
        XCTAssertEqual(Double(r), 0.3 / 2.0.squareRoot(), accuracy: 0.01)
    }

    func testDetetor() {
        var d = DetetorDeNotas(limiarSilencio: 0.01)
        XCTAssertEqual(d.processar(frequencia: 261.6, rms: 0.2), [])
        XCTAssertEqual(d.processar(frequencia: 261.6, rms: 0.15), [.ligar(60)])
        XCTAssertEqual(d.processar(frequencia: 261.6, rms: 0.1), [])
        XCTAssertEqual(d.processar(frequencia: 261.6, rms: 0.3), [.desligar(60), .ligar(60)])  // tocou outra vez
        XCTAssertEqual(d.processar(frequencia: 293.7, rms: 0.2), [])
        XCTAssertEqual(d.processar(frequencia: 293.7, rms: 0.2), [.desligar(60), .ligar(62)])
        XCTAssertEqual(d.processar(frequencia: 300, rms: 0.001), [.desligar(62)])
        XCTAssertNil(d.notaAtual)
    }
}
