import Foundation
import QuartzCore
import PianoCore

enum CorNota {
    case normal, proxima, certa, falhada, inativa
}

/// O que se diz de uma nota tocada (no modo Tocar).
enum Veredicto: Equatable {
    case perfeito, bom, cedo, tarde, errada

    init(erroMs: Double) {
        let a = abs(erroMs)
        if a <= 40 { self = .perfeito } else if a <= 80 { self = .bom } else { self = erroMs < 0 ? .cedo : .tarde }
    }

    var texto: String {
        switch self {
        case .perfeito: return "Perfeito"
        case .bom: return "Bom"
        case .cedo: return "Cedo"
        case .tarde: return "Tarde"
        case .errada: return "Nota errada"
        }
    }
}

/// Uma nota tocada, para ouvir depois.
struct NotaGravada {
    var tempo: Double      // segundos desde o início
    var tom: Int
    var velocidade: Int
    var ligada: Bool
}

/// Uma peça a ser tocada: o relógio, os sons da app, a avaliação, o veredicto de cada nota e a gravação.
@Observable
final class Sessao {
    enum Estado: Equatable {
        case pronto, contagem, aTocar, pausado, ouvir, terminado
    }

    let config: ConfigTocar
    /// A peça (ou o trecho) que se toca.
    let peca: Peca
    /// A partitura arrumada para desenhar (calculada uma vez).
    let gravura: Gravura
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
    /// O último veredicto e quando (para o mostrar uns instantes).
    private(set) var veredicto: (Veredicto, Double)?
    private(set) var sequencia = 0
    private(set) var melhorSequencia = 0
    /// A app toca sozinha (demonstração e testes).
    var robo = false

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
    @ObservationIgnored private var pausadoEm = 0.0
    @ObservationIgnored private var inicioGravacao = 0.0
    @ObservationIgnored private(set) var gravacao: [NotaGravada] = []
    @ObservationIgnored private var roboProximo = 0
    @ObservationIgnored private var roboProximaVez = 0.0
    @ObservationIgnored private var roboLargar: [(Double, Int)] = []

    init(config: ConfigTocar, metronomo: Bool, acompanhamento: Bool, tocarNoPiano: Bool, latencia: Double, rigor: Double) {
        self.config = config
        var p = config.peca
        if let t = config.trecho { p = p.recorte(de: t.lowerBound, ate: t.upperBound) }
        peca = p
        gravura = Gravura.gravar(p)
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
    var aCorrer: Bool { estado == .contagem || estado == .aTocar || estado == .ouvir }
    /// Onde acaba a contagem (0 ao começar; o sítio da pausa ao retomar).
    var fimContagem: Double { pausadoEm }

    /// O tempo do metrónomo agora: se está a bater (no início do tempo) e se é o primeiro do compasso.
    func pulso(_ agora: Double = CACurrentMediaTime()) -> (aceso: Bool, forte: Bool)? {
        guard modo == .tocar, estado == .contagem || estado == .aTocar else { return nil }
        let b = (agora - t0) / spb
        let barra = peca.compasso.batidas
        let noCompasso = ((b - peca.anacrusa).truncatingRemainder(dividingBy: barra) + barra).truncatingRemainder(dividingBy: barra)
        let pulsos = peca.compasso.pulsos
        guard let atual = pulsos.last(where: { $0 <= noCompasso + 1e-9 }) else { return nil }
        let duracaoPulso = pulsos.count > 1 ? pulsos[1] - pulsos[0] : barra
        return (noCompasso - atual < duracaoPulso * 0.22, atual == 0)
    }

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
        case .pausado:
            return pausadoEm
        case .terminado:
            return ultimaBatida
        }
    }

    /// Quanto da peça já passou (0 a 1).
    func progresso(_ agora: Double = CACurrentMediaTime()) -> Double {
        switch estado {
        case .terminado: return 1
        case .pronto: return 0
        default:
            if modo == .aprender && estado != .ouvir {
                return espera.passos.isEmpty ? 0 : Double(espera.indice) / Double(espera.passos.count)
            }
            return max(0, min(1, batidaVisivel(agora) / max(peca.fim, 0.001)))
        }
    }

    /// A precisão até agora (notas certas entre as já avaliadas).
    var precisaoAtual: Double? {
        switch modo {
        case .aprender:
            let feitos = espera.indice
            guard feitos > 0 else { return nil }
            return max(0, Double(feitos) / Double(feitos + espera.erradas))
        case .tocar:
            let avaliadas = tempo.estados.values.filter { $0 != .porTocar }
            guard !avaliadas.isEmpty else { return nil }
            let certas = avaliadas.filter(\.certa).count
            return Double(certas) / Double(avaliadas.count + tempo.extras.count)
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
            for i in janela(batida - 0.15, batida + 0.35) where tempo.estados[i] == .porTocar { s.insert(peca.notas[i].tom) }
            return s
        }
    }

    /// A cor (da mão) de cada tecla esperada.
    func coresEsperadas(_ teclas: Set<Int>, batida: Double) -> [Int: Mao] {
        var r: [Int: Mao] = [:]
        let alvo = modo == .aprender ? (espera.passoAtual?.indices ?? []) : Array(janela(batida - 0.15, batida + 0.35))
        for i in alvo where teclas.contains(peca.notas[i].tom) { r[peca.notas[i].tom] = peca.notas[i].mao }
        return r
    }

    /// As notas avaliadas (das mãos escolhidas) que começam entre `a` e `b`.
    private func janela(_ a: Double, _ b: Double) -> [Int] {
        var lo = 0, hi = tempo.indices.count
        while lo < hi {
            let m = (lo + hi) / 2
            if peca.notas[tempo.indices[m]].inicio < a { lo = m + 1 } else { hi = m }
        }
        var res: [Int] = []
        var k = lo
        while k < tempo.indices.count, peca.notas[tempo.indices[k]].inicio <= b {
            res.append(tempo.indices[k])
            k += 1
        }
        return res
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
        veredicto = nil
        sequencia = 0
        melhorSequencia = 0
        gravacao = []
        espera = AvaliadorEspera(peca: peca, maos: maos)
        tempo = AvaliadorTempo(peca: peca, maos: maos, bpm: bpm, rigor: rigor)
        roboProximo = 0
        roboLargar = []
        pausadoEm = 0
        let agora = CACurrentMediaTime()
        inicioGravacao = agora
        fila = []
        proximo = 0
        if modo == .aprender {
            cursor = espera.batidaAtual
            espera.comecar(em: agora)
            estado = .aTocar
            roboProximaVez = agora + 0.6
        } else {
            let barra = peca.compasso.batidas
            let inicio = (peca.anacrusa > 0 ? peca.anacrusa - barra : 0) - barra
            t0 = agora + 0.4 - inicio * spb
            prepararFila(desde: inicio, contagemAte: 0, inst: inst)
            estado = .contagem
        }
        versao += 1
        ligarTemporizador()
    }

    /// Os sons a tocar a partir de `desde`: o metrónomo (sempre na contagem) e a outra mão.
    private func prepararFila(desde: Double, contagemAte: Double, inst: Instrumento) {
        var ev = Sequencia.cliques(peca, desde: desde, ate: metronomo ? peca.fim : contagemAte - 1e-6)
        let outras = Set(Mao.allCases).subtracting(maos)
        if acompanhamento && inst.entrada != .microfone && !outras.isEmpty {
            ev += Sequencia.notas(peca, maos: outras).filter { $0.batida >= contagemAte - 1e-9 }
        }
        fila = ev.sorted { $0.batida < $1.batida }
        proximo = 0
    }

    /// Pausa (modo Tocar): para o relógio onde está.
    func pausar() {
        guard modo == .tocar, estado == .aTocar || estado == .contagem else { return }
        pausadoEm = max(0, batidaVisivel())
        pararSons()
        estado = .pausado
        versao += 1
    }

    /// Retoma com um compasso de contagem antes do sítio onde parou.
    func retomar() {
        guard estado == .pausado, let inst = instrumento else { return }
        let barra = peca.compasso.batidas
        let inicio = pausadoEm - barra
        t0 = CACurrentMediaTime() + 0.4 - inicio * spb
        var ev = Sequencia.cliques(peca, desde: inicio, ate: metronomo ? peca.fim : pausadoEm - 1e-6)
        ev = ev.filter { $0.batida >= inicio - 1e-9 }
        let outras = Set(Mao.allCases).subtracting(maos)
        if acompanhamento && inst.entrada != .microfone && !outras.isEmpty {
            ev += Sequencia.notas(peca, maos: outras).filter { $0.batida >= pausadoEm - 1e-9 }
        }
        fila = ev.sorted { $0.batida < $1.batida }
        proximo = 0
        estado = .contagem
        versao += 1
        ligarTemporizador()
    }

    /// A app toca a peça toda (as duas mãos), com o cursor a andar.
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
        veredicto = nil
        sequencia = 0
        versao += 1
    }

    /// Toca outra vez o que o utilizador tocou.
    func ouvirGravacao() {
        guard let inst = instrumento, !gravacao.isEmpty else { return }
        inst.som.silenciar()
        let inicio = CACurrentMediaTime() + 0.3 - (gravacao.first?.tempo ?? 0)
        for n in gravacao {
            if n.ligada { inst.som.tocar(tom: n.tom, velocidade: n.velocidade, em: inicio + n.tempo) } else { inst.som.largar(tom: n.tom, em: inicio + n.tempo) }
        }
        // as que ficaram por largar
        if let ultima = gravacao.last?.tempo {
            for t in Set(gravacao.filter(\.ligada).map(\.tom)) { inst.som.largar(tom: t, em: inicio + ultima + 1.5) }
        }
    }

    var duracaoGravacao: Double { (gravacao.last?.tempo ?? 0) - (gravacao.first?.tempo ?? 0) }

    // MARK: - Teclas

    func receber(_ e: EventoTecla) {
        if let inst = instrumento, !e.doEcra {
            // com o microfone, os cliques do metrónomo parecem notas muito agudas
            if inst.entrada == .microfone && e.tom > 96 { return }
            // pianos que devolvem o que a app lhes manda tocar
            if tocarNoPiano, let t = enviadasMIDI[e.tom], abs(e.tempo - t) < 0.08 { return }
        }
        if estado == .contagem || estado == .aTocar {
            gravacao.append(NotaGravada(tempo: e.tempo - inicioGravacao, tom: e.tom, velocidade: e.velocidade, ligada: e.ligada))
        }
        guard e.ligada else { return }
        switch (estado, modo) {
        case (.pronto, .aprender):
            comecar()
            receber(e)
        case (.aTocar, .aprender):
            let r = espera.tocar(e.tom, em: e.tempo)
            if r == .errada {
                erradas[e.tom] = e.tempo
                sequencia = 0
                veredicto = (.errada, CACurrentMediaTime())
            } else if case .certa = r {
                sequencia += 1
                melhorSequencia = max(melhorSequencia, sequencia)
            }
            versao += 1
            if espera.terminado && fimEspera == nil { fimEspera = CACurrentMediaTime() + 0.6 }
        case (.aTocar, .tocar), (.contagem, .tocar):
            let b = (e.tempo - (e.doEcra ? 0 : latencia) - t0) / spb
            let r = tempo.tocar(e.tom, velocidade: e.velocidade, batida: b)
            switch r {
            case let .certa(i):
                if case let .certa(erro) = tempo.estados[i] ?? .porTocar, let erro {
                    veredicto = (Veredicto(erroMs: erro), CACurrentMediaTime())
                }
                sequencia += 1
                melhorSequencia = max(melhorSequencia, sequencia)
            case .errada:
                erradas[e.tom] = e.tempo
                sequencia = 0
                veredicto = (.errada, CACurrentMediaTime())
            case .ignorada:
                break
            }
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
        if robo { tocarComoRobo(agora) }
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
        if estado == .contagem && b >= (pausadoEm > 0 ? pausadoEm : 0) - 1e-9 { estado = .aTocar }
        if estado == .aTocar {
            let tocada = b - latencia / spb
            let falhadas = tempo.avancar(ate: tocada)
            if !falhadas.isEmpty {
                sequencia = 0
                versao += 1
            }
            if tempo.terminado(em: tocada) { terminar() }
        } else if estado == .ouvir && b > peca.fim + 0.5 {
            parar()
        }
    }

    /// O robô toca as notas certas, a horas (com um pequeno erro), pelo mesmo caminho que as teclas.
    private func tocarComoRobo(_ agora: Double) {
        for (t, tom) in roboLargar where t <= agora {
            receber(EventoTecla(tom: tom, velocidade: 0, ligada: false, tempo: agora, doEcra: true))
        }
        roboLargar.removeAll { $0.0 <= agora }
        switch (estado, modo) {
        case (.aTocar, .aprender):
            guard agora >= roboProximaVez, let passo = espera.passoAtual else { return }
            for tom in passo.tons.sorted() where !espera.tocadasNoPasso.contains(tom) {
                receber(EventoTecla(tom: tom, velocidade: 80, ligada: true, tempo: agora, doEcra: true))
                roboLargar.append((agora + 0.25, tom))
            }
            roboProximaVez = agora + 0.35
        case (.aTocar, .tocar), (.contagem, .tocar):
            let b = (agora - t0) / spb
            while roboProximo < tempo.indices.count {
                let i = tempo.indices[roboProximo]
                let n = peca.notas[i]
                // varia uns milissegundos, como uma pessoa
                let desvio = Double((i * 37) % 7 - 3) * 0.006 / spb
                guard n.inicio + desvio <= b else { break }
                receber(EventoTecla(tom: n.tom, velocidade: 70 + (i % 3) * 10, ligada: true, tempo: agora, doEcra: true))
                roboLargar.append((agora + n.duracao * spb * 0.9, n.tom))
                roboProximo += 1
            }
        default:
            break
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
