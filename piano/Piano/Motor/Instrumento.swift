import Foundation
import QuartzCore
import SwiftData
import PianoCore

/// Uma tecla premida ou largada.
struct EventoTecla {
    var tom: Int
    var velocidade: Int
    var ligada: Bool
    /// Segundos no relógio do sistema (`CACurrentMediaTime`).
    var tempo: Double
    /// Veio do teclado no ecrã.
    var doEcra = false
}

/// O piano do utilizador: junta o MIDI, o microfone e o teclado no ecrã, e conta o tempo de prática.
@Observable
final class Instrumento {
    enum Entrada: String, CaseIterable, Identifiable {
        case midi, microfone

        var id: String { rawValue }
        var nome: String { self == .midi ? "Piano digital (MIDI)" : "Microfone" }
    }

    private(set) var premidas: Set<Int> = []
    private(set) var pedal = false
    private(set) var dispositivos: [String] = []
    private(set) var ultimoToque: Date?
    private(set) var erroMicrofone: String?
    private(set) var entrada: Entrada

    /// Quem está a ouvir as teclas (o ecrã que está aberto).
    @ObservationIgnored var ouvinte: ((EventoTecla) -> Void)?
    @ObservationIgnored var contexto: ModelContext?
    @ObservationIgnored let som = Som()
    @ObservationIgnored private let midi = EntradaMIDI()
    @ObservationIgnored private let mic = Microfone()
    @ObservationIgnored private var contador = ContadorPratica()
    @ObservationIgnored private var guardado: Double = 0
    @ObservationIgnored private var notasPorGuardar = 0
    @ObservationIgnored private var arrancado = false

    init() {
        entrada = Entrada(rawValue: UserDefaults.standard.string(forKey: Chave.entrada) ?? "") ?? .midi
        midi.aoReceber = { [weak self] m, t in
            DispatchQueue.main.async { self?.receber(m, t) }
        }
        midi.aoMudar = { [weak self] in
            guard let self else { return }
            self.dispositivos = self.midi.dispositivos
        }
        mic.aoEvento = { [weak self] e, t in
            DispatchQueue.main.async { self?.receberMicrofone(e, t) }
        }
    }

    var temMIDI: Bool { !dispositivos.isEmpty }
    var temSaidaMIDI: Bool { midi.temDestinos }

    /// Liga o MIDI e o som (chamado ao abrir a app e ao voltar a ela).
    func arrancar() {
        if !arrancado {
            arrancado = true
            midi.iniciar()
        }
        dispositivos = midi.dispositivos
        // o microfone só depois de a sessão de áudio estar pronta para gravar
        som.iniciar(microfone: entrada == .microfone) { [weak self] in self?.aplicarEntrada() }
    }

    func mudarEntrada(_ e: Entrada) {
        entrada = e
        UserDefaults.standard.set(e.rawValue, forKey: Chave.entrada)
        som.iniciar(microfone: e == .microfone) { [weak self] in self?.aplicarEntrada() }
    }

    private func aplicarEntrada() {
        guard entrada == .microfone else {
            mic.parar()
            erroMicrofone = nil
            return
        }
        Microfone.pedirAutorizacao { [weak self] ok in
            guard let self else { return }
            guard ok else {
                self.erroMicrofone = "Sem acesso ao microfone. Autoriza em Definições › Piano."
                return
            }
            do {
                try self.mic.iniciar()
                self.erroMicrofone = nil
            } catch {
                self.erroMicrofone = "Não foi possível usar o microfone."
            }
        }
    }

    // MARK: - Teclas

    private func receber(_ m: MensagemMIDI, _ t: Double) {
        switch m {
        case let .notaLigada(tom, velocidade, _):
            ligar(tom, velocidade, t, doEcra: false)
        case let .notaDesligada(tom, _):
            desligar(tom, t, doEcra: false)
        case .controlo:
            if let p = m.pedal { pedal = p }
        }
    }

    private func receberMicrofone(_ e: EventoNota, _ t: Double) {
        switch e {
        case let .ligar(tom): ligar(tom, 80, t, doEcra: false)
        case let .desligar(tom): desligar(tom, t, doEcra: false)
        }
    }

    func tocarNoEcra(_ tom: Int) {
        som.tocar(tom: tom, velocidade: 90, em: nil)
        ligar(tom, 90, CACurrentMediaTime(), doEcra: true)
    }

    func largarNoEcra(_ tom: Int) {
        som.largar(tom: tom, em: nil)
        desligar(tom, CACurrentMediaTime(), doEcra: true)
    }

    private func ligar(_ tom: Int, _ velocidade: Int, _ t: Double, doEcra: Bool) {
        premidas.insert(tom)
        ultimoToque = Date()
        contador.registar(em: t)
        notasPorGuardar += 1
        ouvinte?(EventoTecla(tom: tom, velocidade: velocidade, ligada: true, tempo: t, doEcra: doEcra))
        if contador.segundos - guardado >= 15 { guardarPratica() }
    }

    private func desligar(_ tom: Int, _ t: Double, doEcra: Bool) {
        premidas.remove(tom)
        ouvinte?(EventoTecla(tom: tom, velocidade: 0, ligada: false, tempo: t, doEcra: doEcra))
    }

    // MARK: - MIDI para o piano

    func enviarMIDI(_ m: MensagemMIDI, em t: Double?) { midi.enviar(m, em: t) }

    func pararMIDI(notas: Set<Int>) { midi.pararTudo(notas: notas) }

    // MARK: - Tempo de prática

    /// Grava no dia de hoje o tempo a tocar desde a última vez.
    func guardarPratica() {
        guard let contexto else { return }
        let novos = contador.segundos - guardado
        guard novos > 0 || notasPorGuardar > 0 else { return }
        guardado = contador.segundos
        let hoje = Calendar.current.startOfDay(for: Date())
        let descritor = FetchDescriptor<DiaPratica>(predicate: #Predicate { $0.dia == hoje })
        let dia: DiaPratica
        if let existente = try? contexto.fetch(descritor).first {
            dia = existente
        } else {
            dia = DiaPratica(dia: hoje)
            contexto.insert(dia)
        }
        dia.segundos += novos
        dia.notas += notasPorGuardar
        notasPorGuardar = 0
        try? contexto.save()
    }
}
