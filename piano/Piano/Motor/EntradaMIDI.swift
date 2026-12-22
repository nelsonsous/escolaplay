import CoreMIDI
import Foundation
import QuartzCore
import PianoCore

/// O piano digital por MIDI (USB ou Bluetooth), com CoreMIDI.
final class EntradaMIDI {
    private var cliente = MIDIClientRef()
    private var entrada = MIDIPortRef()
    private var saida = MIDIPortRef()
    private var ligadas: [MIDIEndpointRef] = []
    /// Segundos por tique do relógio do sistema (o mesmo de `CACurrentMediaTime`).
    private let fator: Double
    private(set) var ativa = false

    /// Chamado na thread do CoreMIDI, com o instante da mensagem em segundos.
    var aoReceber: ((MensagemMIDI, Double) -> Void)?
    /// Chamado na thread principal quando se liga ou desliga um aparelho.
    var aoMudar: (() -> Void)?

    init() {
        var info = mach_timebase_info_data_t()
        mach_timebase_info(&info)
        fator = Double(info.numer) / Double(info.denom) / 1_000_000_000
    }

    func iniciar() {
        guard !ativa else { return }
        let s1 = MIDIClientCreateWithBlock("Piano" as CFString, &cliente) { [weak self] notificacao in
            let id = notificacao.pointee.messageID
            if id == .msgSetupChanged || id == .msgObjectAdded || id == .msgObjectRemoved {
                DispatchQueue.main.async {
                    self?.ligarFontes()
                    self?.aoMudar?()
                }
            }
        }
        guard s1 == noErr else { return }
        let s2 = MIDIInputPortCreateWithProtocol(cliente, "Entrada" as CFString, ._1_0, &entrada) { [weak self] lista, _ in
            self?.receber(lista)
        }
        guard s2 == noErr else { return }
        MIDIOutputPortCreate(cliente, "Saída" as CFString, &saida)
        ativa = true
        ligarFontes()
    }

    /// Liga a entrada a todas as fontes MIDI que existem agora.
    func ligarFontes() {
        guard ativa else { return }
        for f in ligadas { MIDIPortDisconnectSource(entrada, f) }
        ligadas = []
        for i in 0..<MIDIGetNumberOfSources() {
            let fonte = MIDIGetSource(i)
            if MIDIPortConnectSource(entrada, fonte, nil) == noErr { ligadas.append(fonte) }
        }
    }

    /// Os nomes dos aparelhos ligados (sem as sessões de rede).
    var dispositivos: [String] {
        (0..<MIDIGetNumberOfSources()).compactMap { nome(MIDIGetSource($0)) }.filter { !$0.contains("Network") && !$0.contains("Rede") }
    }

    var temDestinos: Bool {
        (0..<MIDIGetNumberOfDestinations()).contains { nome(MIDIGetDestination($0)).map { !$0.contains("Network") } ?? false }
    }

    private func nome(_ objeto: MIDIObjectRef) -> String? {
        var cf: Unmanaged<CFString>?
        guard MIDIObjectGetStringProperty(objeto, kMIDIPropertyDisplayName, &cf) == noErr, let s = cf?.takeRetainedValue() else {
            return nil
        }
        return s as String
    }

    /// Lê a lista de pacotes UMP sem copiar estruturas (os pacotes estão alinhados a 4 bytes).
    private func receber(_ lista: UnsafePointer<MIDIEventList>) {
        let n = Int(lista.pointee.numPackets)
        guard n > 0 else { return }
        // MIDIEventList: protocolo (4 bytes), numPackets (4), pacotes. MIDIEventPacket: timeStamp (8), wordCount (4), words.
        var p = UnsafeRawPointer(lista) + (MemoryLayout<MIDIEventList>.offset(of: \MIDIEventList.packet) ?? 8)
        for _ in 0..<n {
            let ts = p.loadUnaligned(as: UInt64.self)
            let palavras = min(Int(p.loadUnaligned(fromByteOffset: 8, as: UInt32.self)), 64)
            let t = ts == 0 ? CACurrentMediaTime() : Double(ts) * fator
            for k in 0..<palavras {
                let w = p.loadUnaligned(fromByteOffset: 12 + 4 * k, as: UInt32.self)
                if let m = LeitorMIDI.deUMP(w) { aoReceber?(m, t) }
            }
            p += 12 + 4 * palavras
        }
    }

    /// Envia uma mensagem para todos os destinos (o piano), já ou num instante futuro (segundos).
    func enviar(_ m: MensagemMIDI, em t: Double?) {
        guard ativa else { return }
        var palavra = LeitorMIDI.paraUMP(m)
        let quando: MIDITimeStamp = t.map { MIDITimeStamp(max(0, $0) / fator) } ?? 0
        let lista = UnsafeMutablePointer<MIDIEventList>.allocate(capacity: 1)
        defer { lista.deallocate() }
        let pacote = MIDIEventListInit(lista, ._1_0)
        _ = MIDIEventListAdd(lista, MemoryLayout<MIDIEventList>.size, pacote, quando, 1, &palavra)
        for i in 0..<MIDIGetNumberOfDestinations() {
            MIDISendEventList(saida, MIDIGetDestination(i), lista)
        }
    }

    /// Cancela o que estava agendado e cala as notas que a app mandou tocar.
    func pararTudo(notas: Set<Int>) {
        guard ativa else { return }
        for i in 0..<MIDIGetNumberOfDestinations() { MIDIFlushOutput(MIDIGetDestination(i)) }
        for tom in notas { enviar(.notaDesligada(tom: tom, canal: 0), em: nil) }
        enviar(.controlo(numero: 123, valor: 0, canal: 0), em: nil)
    }
}
