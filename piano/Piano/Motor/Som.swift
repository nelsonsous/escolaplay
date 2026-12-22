import AVFoundation
import Foundation
import QuartzCore
import os

/// Um sintetizador simples com som de piano (parciais com decaimento) e o clique do metrónomo.
/// Os eventos chegam com o instante em segundos e tocam na amostra certa.
final class Sintetizador {
    struct Evento {
        /// Instante em segundos (relógio do sistema); 0 = já.
        var tempo: Double
        /// 0 ligar, 1 desligar, 2 clique fraco, 3 clique forte, 4 silenciar, -1 vazio
        var tipo: Int32
        var tom: Int32
        var forca: Float
    }

    static let vozes = 32
    static let parciais = 4
    static let tamanhoTabela = 4096
    static let capacidade = 512
    static let pesos: [Float] = [1, 0.45, 0.25, 0.12]

    var taxa: Float = 48_000
    let fator: Double

    private let tabela = UnsafeMutablePointer<Float>.allocate(capacity: tamanhoTabela + 1)
    private let fila = UnsafeMutablePointer<Evento>.allocate(capacity: capacidade)
    private let lote = UnsafeMutablePointer<Evento>.allocate(capacity: 128)
    private let deslocamentos = UnsafeMutablePointer<Int>.allocate(capacity: 128)
    private let trinco = UnsafeMutablePointer<os_unfair_lock>.allocate(capacity: 1)

    private let ativa = UnsafeMutablePointer<Bool>.allocate(capacity: vozes)
    private let tomVoz = UnsafeMutablePointer<Int32>.allocate(capacity: vozes)
    private let incremento = UnsafeMutablePointer<Float>.allocate(capacity: vozes)
    private let ganho = UnsafeMutablePointer<Float>.allocate(capacity: vozes)
    private let ataque = UnsafeMutablePointer<Float>.allocate(capacity: vozes)
    private let largada = UnsafeMutablePointer<Bool>.allocate(capacity: vozes)
    private let idade = UnsafeMutablePointer<Int>.allocate(capacity: vozes)
    private let fase = UnsafeMutablePointer<Float>.allocate(capacity: vozes * parciais)
    private let envolvente = UnsafeMutablePointer<Float>.allocate(capacity: vozes * parciais)
    private let queda = UnsafeMutablePointer<Float>.allocate(capacity: vozes * parciais)
    private var relogio = 0
    // o clique do metrónomo: um «toc» de madeira (duas parciais inarmónicas e um sopro de ruído no ataque)
    private var cliqueAtivo = false
    private var cliqueFase1: Float = 0
    private var cliqueFase2: Float = 0
    private var cliqueInc1: Float = 0
    private var cliqueInc2: Float = 0
    private var cliqueEnv: Float = 0
    private var cliqueRuido: Float = 0
    private var cliqueGanho: Float = 0
    private var cliqueQueda: Float = 1
    private var cliqueQuedaRuido: Float = 1
    private var semente: UInt32 = 0x9E37_79B9

    init() {
        var info = mach_timebase_info_data_t()
        mach_timebase_info(&info)
        fator = Double(info.numer) / Double(info.denom) / 1_000_000_000
        for i in 0...Self.tamanhoTabela {
            tabela[i] = Float(sin(2 * Double.pi * Double(i) / Double(Self.tamanhoTabela)))
        }
        trinco.initialize(to: os_unfair_lock())
        for i in 0..<Self.capacidade { fila[i] = Evento(tempo: 0, tipo: -1, tom: 0, forca: 0) }
        for v in 0..<Self.vozes {
            ativa[v] = false
            tomVoz[v] = -1
            incremento[v] = 0
            ganho[v] = 0
            ataque[v] = 1
            largada[v] = false
            idade[v] = 0
        }
        for i in 0..<(Self.vozes * Self.parciais) {
            fase[i] = 0
            envolvente[i] = 0
            queda[i] = 1
        }
    }

    /// Chamado fora da thread de áudio.
    func agendar(_ e: Evento) {
        os_unfair_lock_lock(trinco)
        for i in 0..<Self.capacidade where fila[i].tipo < 0 {
            fila[i] = e
            break
        }
        os_unfair_lock_unlock(trinco)
    }

    func limpar() {
        os_unfair_lock_lock(trinco)
        for i in 0..<Self.capacidade { fila[i].tipo = -1 }
        fila[0] = Evento(tempo: 0, tipo: 4, tom: 0, forca: 0)
        os_unfair_lock_unlock(trinco)
    }

    /// Thread de áudio: preenche `frames` amostras a partir do instante `inicio` (se se souber).
    func render(frames: Int, saida: UnsafeMutablePointer<Float>, inicio: Double?) {
        let fim = inicio.map { $0 + Double(frames) / Double(taxa) }
        var n = 0
        os_unfair_lock_lock(trinco)
        for i in 0..<Self.capacidade where fila[i].tipo >= 0 && n < 128 {
            let e = fila[i]
            if let fim, e.tempo > 0, e.tempo >= fim { continue }
            var d = 0
            if let inicio, e.tempo > inicio { d = min(frames - 1, Int((e.tempo - inicio) * Double(taxa))) }
            lote[n] = e
            deslocamentos[n] = d
            n += 1
            fila[i].tipo = -1
        }
        os_unfair_lock_unlock(trinco)
        // por ordem de chegada dentro do bloco
        if n > 1 {
            for a in 1..<n {
                var b = a
                while b > 0 && deslocamentos[b - 1] > deslocamentos[b] {
                    let d = deslocamentos[b - 1]
                    deslocamentos[b - 1] = deslocamentos[b]
                    deslocamentos[b] = d
                    let t = lote[b - 1]
                    lote[b - 1] = lote[b]
                    lote[b] = t
                    b -= 1
                }
            }
        }
        var i = 0
        var k = 0
        while i < frames {
            while k < n && deslocamentos[k] <= i {
                aplicar(lote[k])
                k += 1
            }
            let ate = k < n ? max(i + 1, min(frames, deslocamentos[k])) : frames
            sintetizar(saida + i, ate - i)
            i = ate
        }
    }

    private func aplicar(_ e: Evento) {
        switch e.tipo {
        case 0:
            // a mesma tecla outra vez: a anterior larga
            for v in 0..<Self.vozes where ativa[v] && tomVoz[v] == e.tom && !largada[v] { largar(v, tau: 0.05) }
            let v = vozLivre()
            let tom = Int(e.tom)
            let f = 440 * pow(2, Float(tom - 69) / 12)
            let tau = max(0.4, min(4, 2.5 * pow(2, -Float(tom - 48) / 18)))
            iniciar(v, tom: e.tom, frequencia: f, ganho: 0.22 * max(0.15, e.forca), tau: tau, parciais: Self.parciais)
        case 1:
            for v in 0..<Self.vozes where ativa[v] && tomVoz[v] == e.tom && !largada[v] { largar(v, tau: 0.12) }
        case 2, 3:
            let forte = e.tipo == 3
            let f: Float = forte ? 1_750 : 1_250
            cliqueInc1 = f * Float(Self.tamanhoTabela) / taxa
            cliqueInc2 = cliqueInc1 * 2.43
            cliqueFase1 = 0
            cliqueFase2 = 0
            cliqueEnv = 1
            cliqueRuido = 1
            cliqueGanho = forte ? 0.45 : 0.30
            cliqueQueda = exp(-1 / (0.013 * taxa))
            cliqueQuedaRuido = exp(-1 / (0.0025 * taxa))
            cliqueAtivo = true
        case 4:
            for v in 0..<Self.vozes { ativa[v] = false }
            cliqueAtivo = false
        default:
            break
        }
    }

    private func vozLivre() -> Int {
        var melhor = 0
        var maisVelha = Int.max
        for v in 0..<Self.vozes {
            if !ativa[v] { return v }
            if idade[v] < maisVelha { maisVelha = idade[v]; melhor = v }
        }
        return melhor
    }

    private func iniciar(_ v: Int, tom: Int32, frequencia: Float, ganho g: Float, tau: Float, parciais: Int) {
        relogio += 1
        ativa[v] = true
        tomVoz[v] = tom
        incremento[v] = frequencia * Float(Self.tamanhoTabela) / taxa
        ganho[v] = g
        ataque[v] = 0
        largada[v] = false
        idade[v] = relogio
        for p in 0..<Self.parciais {
            let i = v * Self.parciais + p
            fase[i] = 0
            envolvente[i] = p < parciais ? Self.pesos[p] : 0
            let t = tau / (1 + 0.6 * Float(p))
            queda[i] = exp(-1 / (t * taxa))
        }
    }

    private func largar(_ v: Int, tau: Float) {
        largada[v] = true
        let q = exp(-1 / (tau * taxa))
        for p in 0..<Self.parciais { queda[v * Self.parciais + p] = min(queda[v * Self.parciais + p], q) }
    }

    private func sintetizar(_ saida: UnsafeMutablePointer<Float>, _ frames: Int) {
        let tamanho = Float(Self.tamanhoTabela)
        for j in 0..<frames {
            var s: Float = 0
            for v in 0..<Self.vozes where ativa[v] {
                var a = ataque[v]
                if a < 1 {
                    a = min(1, a + 1 / 64)
                    ataque[v] = a
                }
                var x: Float = 0
                var vivo = false
                for p in 0..<Self.parciais {
                    let i = v * Self.parciais + p
                    let env = envolvente[i]
                    if env < 0.0002 { continue }
                    vivo = true
                    let ordem = Float(p + 1)
                    var f = fase[i] + incremento[v] * ordem * (1 + 0.0004 * ordem * ordem)
                    if f >= tamanho { f -= tamanho * Float(Int(f / tamanho)) }
                    fase[i] = f
                    x += tabela[Int(f)] * env
                    envolvente[i] = env * queda[i]
                }
                if !vivo {
                    ativa[v] = false
                    continue
                }
                s += x * ganho[v] * a
            }
            if cliqueAtivo {
                var f1 = cliqueFase1 + cliqueInc1
                if f1 >= tamanho { f1 -= tamanho * Float(Int(f1 / tamanho)) }
                var f2 = cliqueFase2 + cliqueInc2
                if f2 >= tamanho { f2 -= tamanho * Float(Int(f2 / tamanho)) }
                cliqueFase1 = f1
                cliqueFase2 = f2
                // ruído branco barato (xorshift)
                semente ^= semente << 13
                semente ^= semente >> 17
                semente ^= semente << 5
                let ruido = Float(semente) / Float(UInt32.max) * 2 - 1
                s += ((tabela[Int(f1)] * 0.7 + tabela[Int(f2)] * 0.3) * cliqueEnv + ruido * cliqueRuido * 0.45) * cliqueGanho
                cliqueEnv *= cliqueQueda
                cliqueRuido *= cliqueQuedaRuido
                if cliqueEnv < 0.0005 { cliqueAtivo = false }
            }
            saida[j] = s / (1 + abs(s))
        }
    }
}

/// Os instrumentos do banco de sons da app (`Sons/Instrumentos.sf2`, feito por `ferramentas/fazer-sons.py`).
enum Instrumentos {
    static let lista: [(programa: Int, nome: String)] = [
        (0, "Piano de concerto"), (1, "Piano de cauda"), (4, "Piano elétrico"), (6, "Cravo"), (11, "Vibrafone"),
        (16, "Órgão elétrico"), (19, "Órgão de igreja"), (24, "Guitarra clássica"), (46, "Harpa"), (48, "Cordas"),
    ]

    static func nome(_ programa: Int) -> String { lista.first { $0.programa == programa }?.nome ?? "Piano" }
}

/// Toca as notas no amostrador a horas: uma fila por ordem de tempo e um temporizador numa thread de alta prioridade.
final class AgendaNotas {
    private struct Evento {
        var tempo: Double
        var ligar: Bool
        var tom: UInt8
        var forca: UInt8
    }

    private let fila = DispatchQueue(label: "piano.notas", qos: .userInteractive)
    private let relogio: DispatchSourceTimer
    private let amostrador: AVAudioUnitSampler
    private var eventos: [Evento] = []
    private var soando = Set<UInt8>()

    init(amostrador: AVAudioUnitSampler) {
        self.amostrador = amostrador
        relogio = DispatchSource.makeTimerSource(flags: .strict, queue: fila)
        relogio.setEventHandler { [weak self] in self?.disparar() }
        relogio.schedule(deadline: .distantFuture)
        relogio.resume()
    }

    deinit { relogio.cancel() }

    /// `t` em segundos no relógio do sistema; nil = já.
    func agendar(tom: Int, forca: Int, ligar: Bool, em t: Double?) {
        let e = Evento(tempo: t ?? 0, ligar: ligar, tom: UInt8(clamping: tom), forca: UInt8(clamping: forca))
        fila.async {
            let i = self.eventos.firstIndex { $0.tempo > e.tempo } ?? self.eventos.count
            self.eventos.insert(e, at: i)
            self.disparar()
        }
    }

    func limpar() {
        fila.async {
            self.eventos.removeAll()
            for t in self.soando { self.amostrador.stopNote(t, onChannel: 0) }
            self.soando.removeAll()
            self.relogio.schedule(deadline: .distantFuture)
        }
    }

    private func disparar() {
        let agora = CACurrentMediaTime()
        while let e = eventos.first, e.tempo <= agora + 0.0015 {
            eventos.removeFirst()
            if e.ligar {
                amostrador.startNote(e.tom, withVelocity: e.forca, onChannel: 0)
                soando.insert(e.tom)
            } else {
                amostrador.stopNote(e.tom, onChannel: 0)
                soando.remove(e.tom)
            }
        }
        if let proximo = eventos.first {
            relogio.schedule(deadline: .now() + max(0, proximo.tempo - agora), leeway: .microseconds(500))
        } else {
            relogio.schedule(deadline: .distantFuture)
        }
    }
}

/// O som da app: demonstrações, acompanhamento, metrónomo e o teclado do ecrã.
final class Som {
    private let motor = AVAudioEngine()
    private let sint = Sintetizador()
    private let amostrador = AVAudioUnitSampler()
    private let reverb = AVAudioUnitReverb()
    private var noCliques: AVAudioSourceNode?
    private let agenda: AgendaNotas
    private let filaCarregar = DispatchQueue(label: "piano.banco", qos: .userInitiated)
    /// A sessão de áudio e o motor configuram-se aqui, fora da thread principal (o `setActive` pode demorar).
    private let fila = DispatchQueue(label: "piano.som", qos: .userInitiated)
    private var carregando = false
    private var configurado = false
    /// Há banco de sons carregado (senão, as notas saem no sintetizador simples).
    private var temBanco = false
    /// Quanto o som demora a sair (segundos).
    private(set) var latenciaSaida: Double = 0.01
    private(set) var instrumento: Int = UserDefaults.standard.object(forKey: Chave.instrumento) as? Int ?? 0

    init() {
        agenda = AgendaNotas(amostrador: amostrador)
        NotificationCenter.default.addObserver(forName: .AVAudioEngineConfigurationChange, object: motor, queue: .main) { [weak self] _ in
            self?.fila.async { self?.arrancarMotor() }
        }
        NotificationCenter.default.addObserver(forName: AVAudioSession.interruptionNotification, object: nil, queue: .main) { [weak self] n in
            let bruto = n.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt
            let tipo = bruto.flatMap { AVAudioSession.InterruptionType(rawValue: $0) }
            if tipo == .ended { self?.fila.async { self?.arrancarMotor() } }
        }
    }

    /// Prepara a sessão de áudio e o motor (na fila do som) e, da primeira vez, carrega o instrumento.
    func iniciar(microfone: Bool, depois: (() -> Void)? = nil) {
        fila.async { [weak self] in
            self?.iniciarNaFila(microfone: microfone)
            if let depois { DispatchQueue.main.async(execute: depois) }
        }
    }

    private func iniciarNaFila(microfone: Bool) {
        let sessao = AVAudioSession.sharedInstance()
        do {
            if microfone {
                try sessao.setCategory(.playAndRecord, mode: .measurement, options: [.defaultToSpeaker, .allowBluetoothA2DP, .mixWithOthers])
            } else {
                try sessao.setCategory(.playback, mode: .default, options: [.mixWithOthers])
            }
            try? sessao.setPreferredIOBufferDuration(0.005)
            try sessao.setActive(true)
        } catch {
            print("Sessão de áudio: \(error)")
        }
        latenciaSaida = sessao.outputLatency + sessao.ioBufferDuration
        if !configurado {
            let taxa = sessao.sampleRate > 0 ? sessao.sampleRate : 48_000
            sint.taxa = Float(taxa)
            guard let formato = AVAudioFormat(standardFormatWithSampleRate: taxa, channels: 1) else { return }
            let s = sint
            let no = AVAudioSourceNode(format: formato) { _, quando, frames, lista -> OSStatus in
                let abl = UnsafeMutableAudioBufferListPointer(lista)
                guard abl.count > 0, let dados = abl[0].mData?.assumingMemoryBound(to: Float.self) else { return noErr }
                let hora: Double? = quando.pointee.mFlags.contains(.hostTimeValid) ? Double(quando.pointee.mHostTime) * s.fator : nil
                s.render(frames: Int(frames), saida: dados, inicio: hora)
                if abl.count > 1 {
                    for k in 1..<abl.count {
                        if let d = abl[k].mData { memcpy(d, dados, Int(frames) * MemoryLayout<Float>.size) }
                    }
                }
                return noErr
            }
            motor.attach(no)
            motor.connect(no, to: motor.mainMixerNode, format: formato)
            noCliques = no
            // o piano passa por uma sala: reverberação curta e discreta
            motor.attach(amostrador)
            motor.attach(reverb)
            reverb.loadFactoryPreset(.mediumHall)
            reverb.wetDryMix = 14
            motor.connect(amostrador, to: reverb, format: nil)
            motor.connect(reverb, to: motor.mainMixerNode, format: nil)
            configurado = true
            aplicarVolumesNaFila()
        }
        arrancarMotor()
        DispatchQueue.main.async { [weak self] in
            guard let self, !self.temBanco, !self.carregando else { return }
            self.escolherInstrumento(self.instrumento)
        }
    }

    /// Os volumes dos Ajustes: o som da app (0–1) e o metrónomo (0–1).
    func aplicarVolumes() {
        fila.async { [weak self] in self?.aplicarVolumesNaFila() }
    }

    private func aplicarVolumesNaFila() {
        let d = UserDefaults.standard
        let app = d.object(forKey: Chave.volumeApp) as? Double ?? 0.85
        let metronomo = d.object(forKey: Chave.volumeMetronomo) as? Double ?? 0.8
        amostrador.overallGain = Float(max(-40, min(6, 20 * log10(max(app, 0.01)))))
        noCliques?.volume = Float(max(0, min(1, metronomo)))
    }

    /// Carrega um instrumento do banco de sons (programa General MIDI).
    func escolherInstrumento(_ programa: Int, depois: (() -> Void)? = nil) {
        instrumento = programa
        UserDefaults.standard.set(programa, forKey: Chave.instrumento)
        guard let url = Bundle.main.url(forResource: "Instrumentos", withExtension: "sf2")
            ?? Bundle.main.url(forResource: "Instrumentos", withExtension: "sf2", subdirectory: "Sons") else {
            print("Banco de sons: falta Instrumentos.sf2")
            temBanco = false
            return
        }
        // carregar as amostras demora (sobretudo o piano de concerto): fora da thread principal, para a app abrir já
        let amostrador = self.amostrador
        carregando = true
        filaCarregar.async { [weak self] in
            do {
                try amostrador.loadSoundBankInstrument(at: url, program: UInt8(clamping: programa),
                                                       bankMSB: UInt8(kAUSampler_DefaultMelodicBankMSB),
                                                       bankLSB: UInt8(kAUSampler_DefaultBankLSB))
                DispatchQueue.main.async {
                    self?.temBanco = true
                    self?.carregando = false
                    depois?()
                }
            } catch {
                print("Banco de sons: \(error)")
                DispatchQueue.main.async {
                    self?.temBanco = false
                    self?.carregando = false
                }
            }
        }
    }

    /// Dó-Mi-Sol-Dó, para ouvir o instrumento.
    func experimentar() {
        let agora = CACurrentMediaTime() + 0.05
        for (k, tom) in [60, 64, 67, 72].enumerated() {
            tocar(tom: tom, velocidade: 90, em: agora + Double(k) * 0.3)
            largar(tom: tom, em: agora + 1.6)
        }
    }

    private func arrancarMotor() {
        guard configurado, !motor.isRunning else { return }
        motor.prepare()
        do { try motor.start() } catch { print("Motor de áudio: \(error)") }
    }

    func tocar(tom: Int, velocidade: Int, em t: Double?) {
        if temBanco {
            agenda.agendar(tom: tom, forca: velocidade, ligar: true, em: t)
        } else {
            sint.agendar(.init(tempo: t ?? 0, tipo: 0, tom: Int32(tom), forca: Float(velocidade) / 127))
        }
    }

    func largar(tom: Int, em t: Double?) {
        if temBanco {
            agenda.agendar(tom: tom, forca: 0, ligar: false, em: t)
        } else {
            sint.agendar(.init(tempo: t ?? 0, tipo: 1, tom: Int32(tom), forca: 0))
        }
    }

    func clique(forte: Bool, em t: Double?) {
        sint.agendar(.init(tempo: t ?? 0, tipo: forte ? 3 : 2, tom: 0, forca: 1))
    }

    func silenciar() {
        sint.limpar()
        agenda.limpar()
    }
}
