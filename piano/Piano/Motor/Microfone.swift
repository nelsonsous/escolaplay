import AVFoundation
import Foundation
import QuartzCore
import PianoCore

/// Ouve o piano pelo microfone e transforma o som em notas (uma de cada vez).
final class Microfone {
    private let motor = AVAudioEngine()
    private var detetor = DetetorDeNotas(limiarSilencio: 0.008)
    private var anel = [Float](repeating: 0, count: 8192)
    private var analise = [Float](repeating: 0, count: 2048)
    private var escritos = 0
    private var porAnalisar = 0
    private(set) var ativo = false

    /// Chamado fora da thread principal, com o instante (segundos) em que a nota começou.
    var aoEvento: ((EventoNota, Double) -> Void)?

    enum Erro: Error { case semMicrofone }

    static func pedirAutorizacao(_ fim: @escaping (Bool) -> Void) {
        switch AVAudioApplication.shared.recordPermission {
        case .granted:
            fim(true)
        case .denied:
            fim(false)
        default:
            AVAudioApplication.requestRecordPermission { ok in DispatchQueue.main.async { fim(ok) } }
        }
    }

    func iniciar() throws {
        guard !ativo else { return }
        let entrada = motor.inputNode
        let formato = entrada.outputFormat(forBus: 0)
        guard formato.channelCount > 0, formato.sampleRate > 0 else { throw Erro.semMicrofone }
        let taxa = formato.sampleRate
        entrada.installTap(onBus: 0, bufferSize: 1024, format: formato) { [weak self] buffer, _ in
            self?.processar(buffer, taxa: taxa)
        }
        motor.prepare()
        try motor.start()
        ativo = true
    }

    func parar() {
        guard ativo else { return }
        motor.inputNode.removeTap(onBus: 0)
        motor.stop()
        ativo = false
    }

    private func processar(_ buffer: AVAudioPCMBuffer, taxa: Double) {
        guard let canal = buffer.floatChannelData?[0] else { return }
        let n = Int(buffer.frameLength)
        let tamanho = anel.count
        for k in 0..<n { anel[(escritos + k) % tamanho] = canal[k] }
        escritos += n
        porAnalisar += n
        let salto = 1024
        while porAnalisar >= salto {
            porAnalisar -= salto
            let fim = escritos - porAnalisar
            guard fim >= analise.count else { continue }
            for k in 0..<analise.count { analise[k] = anel[(fim - analise.count + k) % tamanho] }
            let (rms, altura) = analise.withUnsafeBufferPointer { p -> (Float, (frequencia: Double, clareza: Double)?) in
                let ultimo = UnsafeBufferPointer(rebasing: p[(p.count - salto)...])
                return (DetecaoAltura.rms(ultimo), DetecaoAltura.yin(p, taxa: taxa, minimo: 60))
            }
            let f = (altura?.clareza ?? 0) > 0.75 ? altura?.frequencia : nil
            // a nota começou, em média, a meio da janela analisada
            let atraso = Double(analise.count) / 2 / taxa + Double(porAnalisar) / taxa
            let t = CACurrentMediaTime() - atraso
            for e in detetor.processar(frequencia: f, rms: rms) { aoEvento?(e, t) }
        }
    }
}
