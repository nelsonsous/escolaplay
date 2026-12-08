import Foundation
import QuartzCore
import PianoCore

enum CorNota {
    case normal, proxima, certa, falhada, inativa
}

/// Uma peça a ser tocada: o relógio, os sons da app e a avaliação.
@Observable
final class Sessao {
    enum Estado: Equatable {
        case pronto, contagem, aTocar, ouvir, terminado
    }

    let config: ConfigTocar
    /// A peça (ou o trecho) que se toca.
    let peca: Peca
    let bpm: Double
    let metronomo: Bool
    let acompanhamento: Bool
    let tocarNoPiano: Bool
    /// Segundos a descontar a cada nota tocada (som + ajuste do utilizador).
    let latencia: Double
    let rigor: Double

    private(set) var estado: Estado = .pronto
    private(set) var espera: AvaliadorEspera
    private(set) var tempo: AvaliadorTempo
    private(set) var resultado: Resultado?
    /// As teclas erradas e quando (para piscar a vermelho).
    private(set) var erradas: [Int: Double] = [:]
    /// Muda a cada nota, para redesenhar.
    private(set) var versao = 0

    @ObservationIgnored weak var instrumento: Instrumento?
    @ObservationIgnored private var t0 = 0.0
    @ObservationIgnored private var fila: [EventoSom] = []
    @ObservationIgnored private var proximo = 0
    @ObservationIgnored private var temporizador: Timer?
    @ObservationIgnored private var cursor = 0.0
    @ObservationIgnored private var fimEspera: Double?
    @ObservationIgnored private var soando: Set<Int> = []
    @ObservationIgnored private var enviadasMIDI: [Int: Double] = [:]
    @ObservationIgnored private var ultimaBatida = 0.0

    init(config: ConfigTocar, metronomo: Bool, acompanhamento: Bool, tocarNoPiano: Bool, latencia: Double, rigor: Double) {
        self.config = config
        var p = config.peca
        if let t = config.trecho { p = p.recorte(de: t.lowerBound, ate: t.upperBound) }
        peca = p
        bpm = max(20, p.bpm * config.andamento)
        self.metronomo = metronomo
        self.acompanhamento = acompanhamento
        self.tocarNoPiano = tocarNoPiano
        self.latencia = latencia
        self.rigor = rigor
        espera = AvaliadorEspera(peca: p, maos: config.maos)
        tempo = AvaliadorTempo(peca: p, maos: config.maos, bpm: max(20, p.bpm * config.andamento), rigor: rigor)
        cursor = espera.batidaAtual
    }

    deinit { temporizador?.invalidate() }

    var modo: Modo { config.modo }
    var maos: Set<Mao> { config.maos }
    var spb: Double { 60 / bpm }

    // MARK: - O que se mostra

    /// A batida que está debaixo do cursor.
    func batidaVisivel(_ agora: Double = CACurrentMediaTime()) -> Double {
        switch estado {
        case .contagem, .ouvir:
            return (agora - t0) / spb
        case .aTocar:
            return modo == .tocar ? (agora - t0) / spb : cursor
        case .pronto:
            return modo == .aprender ? espera.batidaAtual : 0
        case .terminado:
            return ultimaBatida
        }
    }

    func cor(_ i: Int) -> CorNota {
        let n = peca.notas[i]
        guard maos.contains(n.mao) else { return .inativa }
        switch modo {
        case .aprender:
            if (espera.estados[i] ?? .porTocar).certa { return .certa }
            if estado != .terminado, let p = espera.passoAtual, p.indices.contains(i) { return .proxima }
            return .normal
        case .tocar:
            switch tempo.estados[i] ?? .porTocar {
            case .certa: return .certa
            case .falhada: return .falhada
            case .porTocar: return .normal
            }
        }
    }

    /// As teclas que se devem tocar agora (para as mostrar no teclado).
    func esperadas(_ batida: Double) -> Set<Int> {
        switch modo {
        case .aprender:
            return estado == .terminado || estado == .ouvir ? [] : espera.emFalta
        case .tocar:
            guard estado == .aTocar || estado == .contagem else { return [] }
            var s = Set<Int>()
            var lo = 0, hi = tempo.indices.count
            while lo < hi {
                let m = (lo + hi) / 2
                if peca.notas[tempo.indices[m]].inicio < batida - 0.15 { lo = m + 1 } else { hi = m }
            }
            var k = lo
            while k < tempo.indices.count {
                let i = tempo.indices[k]
                if peca.notas[i].inicio > batida + 0.35 { break }
                if tempo.estados[i] == .porTocar { s.insert(peca.notas[i].tom) }
                k += 1
            }
            return s
        }
    }

    func erradasRecentes(_ agora: Double = CACurrentMediaTime()) -> Set<Int> {
        Set(erradas.filter { agora - $0.value < 0.45 }.map(\.key))
    }

    var compassoAtual: Int { max(1, peca.numeroDoCompasso(em: max(0, batidaVisivel()))) }

    // MARK: - Comandos

    func comecar() {
        guard let inst = instrumento else { return }
        pararSons()
        resultado = nil
        erradas = [:]
        fimEspera = nil
        espera = AvaliadorEspera(peca: peca, maos: maos)
        tempo = AvaliadorTempo(peca: peca, maos: maos, bpm: bpm, rigor: rigor)
        let agora = CACurrentMediaTime()
        fila = []
        proximo = 0
        if modo == .aprender {
            cursor = espera.batidaAtual
            espera.comecar(em: agora)
            estado = .aTocar
        } else {
            let barra = peca.compasso.batidas
            let inicio = (peca.anacrusa > 0 ? peca.anacrusa - barra : 0) - barra
            t0 = agora + 0.4 - inicio * spb
            var ev = Sequencia.cliques(peca, desde: inicio, ate: metronomo ? peca.fim : -1e-6)
            let outras = Set(Mao.allCases).subtracting(maos)
            if acompanhamento && inst.entrada != .microfone && !outras.isEmpty {
                ev += Sequencia.notas(peca, maos: outras)
            }
            fila = ev.sorted { $0.batida < $1.batida }
            estado = .contagem
        }
        versao += 1
        ligarTemporizador()
    }

    /// A app toca a peça toda (as duas mãos).
    func ouvir() {
        guard instrumento != nil else { return }
        pararSons()
        t0 = CACurrentMediaTime() + 0.3
        var ev = Sequencia.notas(peca, maos: peca.maos)
        if metronomo { ev += Sequencia.cliques(peca, desde: 0, ate: peca.fim) }
        fila = ev.sorted { $0.batida < $1.batida }
        proximo = 0
        estado = .ouvir
        versao += 1
        ligarTemporizador()
    }

    /// Volta ao princípio, sem tocar.
    func parar() {
        pararSons()
        estado = .pronto
        espera = AvaliadorEspera(peca: peca, maos: maos)
        tempo = AvaliadorTempo(peca: peca, maos: maos, bpm: bpm, rigor: rigor)
        cursor = espera.batidaAtual
        erradas = [:]
        versao += 1
    }

    // MARK: - Teclas

    func receber(_ e: EventoTecla) {
        guard e.ligada else { return }
        if let inst = instrumento, !e.doEcra {
            // com o microfone, os cliques do metrónomo parecem notas muito agudas
            if inst.entrada == .microfone && e.tom > 96 { return }
            // pianos que devolvem o que a app lhes manda tocar
            if tocarNoPiano, let t = enviadasMIDI[e.tom], abs(e.tempo - t) < 0.08 { return }
        }
        switch (estado, modo) {
        case (.pronto, .aprender):
            comecar()
            receber(e)
        case (.aTocar, .aprender):
            if espera.tocar(e.tom, em: e.tempo) == .errada { erradas[e.tom] = e.tempo }
            versao += 1
            if espera.terminado && fimEspera == nil { fimEspera = CACurrentMediaTime() + 0.6 }
        case (.aTocar, .tocar), (.contagem, .tocar):
            let b = (e.tempo - (e.doEcra ? 0 : latencia) - t0) / spb
            if tempo.tocar(e.tom, velocidade: e.velocidade, batida: b) == .errada { erradas[e.tom] = e.tempo }
            versao += 1
        default:
            break
        }
    }

    // MARK: - Relógio

    private func ligarTemporizador() {
        temporizador?.invalidate()
        let t = Timer(timeInterval: 1.0 / 120, repeats: true) { [weak self] _ in self?.tick() }
        RunLoop.main.add(t, forMode: .common)
        temporizador = t
    }

    private func tick() {
        let agora = CACurrentMediaTime()
        if estado == .aTocar && modo == .aprender {
            cursor += (espera.batidaAtual - cursor) * 0.2
            if let f = fimEspera, agora >= f { terminar() }
            return
        }
        guard estado == .contagem || estado == .aTocar || estado == .ouvir else { return }
        let b = (agora - t0) / spb
        ultimaBatida = b
        // os sons vão com 0,2 s de antecedência, para tocarem a horas
        let limite = b + 0.2 / spb
        while proximo < fila.count && fila[proximo].batida <= limite {
            enviar(fila[proximo])
            proximo += 1
        }
        if estado == .contagem && b >= 0 { estado = .aTocar }
        if estado == .aTocar {
            let tocada = b - latencia / spb
            if !tempo.avancar(ate: tocada).isEmpty { versao += 1 }
            if tempo.terminado(em: tocada) { terminar() }
        } else if estado == .ouvir && b > peca.fim + 0.5 {
            parar()
        }
    }

    private func enviar(_ e: EventoSom) {
        guard let inst = instrumento else { return }
        let quando = t0 + e.batida * spb
        let pelaMIDI = tocarNoPiano && inst.temSaidaMIDI
        switch e.tipo {
        case let .ligar(tom, velocidade):
            soando.insert(tom)
            if pelaMIDI {
                enviadasMIDI[tom] = quando
                inst.enviarMIDI(.notaLigada(tom: tom, velocidade: velocidade, canal: 0), em: quando)
            } else {
                inst.som.tocar(tom: tom, velocidade: velocidade, em: quando)
            }
        case let .desligar(tom):
            soando.remove(tom)
            if pelaMIDI {
                inst.enviarMIDI(.notaDesligada(tom: tom, canal: 0), em: quando)
            } else {
                inst.som.largar(tom: tom, em: quando)
            }
        case let .clique(forte):
            inst.som.clique(forte: forte, em: quando)
        }
    }

    private func pararSons() {
        temporizador?.invalidate()
        temporizador = nil
        instrumento?.som.silenciar()
        if tocarNoPiano && !soando.isEmpty { instrumento?.pararMIDI(notas: soando) }
        soando = []
    }

    private func terminar() {
        pararSons()
        estado = .terminado
        resultado = modo == .aprender ? espera.resultado() : tempo.resultado(andamento: config.andamento)
        versao += 1
    }

    /// Ao fechar o ecrã.
    func fechar() {
        pararSons()
    }
}
