import SwiftUI
import PianoCore

struct Estrelas: View {
    let n: Int
    var tamanho: CGFloat = 13

    var body: some View {
        HStack(spacing: tamanho * 0.15) {
            ForEach(0..<3, id: \.self) { i in
                Image(systemName: i < n ? "star.fill" : "star")
                    .foregroundStyle(i < n ? Color.yellow : Color.secondary.opacity(0.4))
            }
        }
        .font(.system(size: tamanho))
        .accessibilityLabel("\(n) de 3 estrelas")
    }
}

/// O estado do piano: ligado por MIDI, microfone, ou nada.
struct EstadoPiano: View {
    @Environment(Instrumento.self) private var instrumento

    var body: some View {
        HStack(spacing: 12) {
            Image(systemName: icone)
                .font(.title2)
                .foregroundStyle(cor)
                .frame(width: 36)
            VStack(alignment: .leading, spacing: 2) {
                Text(titulo).font(.headline)
                Text(detalhe).font(.caption).foregroundStyle(.secondary)
            }
        }
    }

    private var ligado: Bool { instrumento.entrada == .microfone ? instrumento.erroMicrofone == nil : instrumento.temMIDI }
    private var icone: String { instrumento.entrada == .microfone ? "mic.fill" : "pianokeys" }
    private var cor: Color { ligado ? .green : .orange }

    private var titulo: String {
        if instrumento.entrada == .microfone { return ligado ? "A ouvir pelo microfone" : "Microfone sem acesso" }
        return ligado ? instrumento.dispositivos.joined(separator: ", ") : "Nenhum piano ligado"
    }

    private var detalhe: String {
        if instrumento.entrada == .microfone {
            return instrumento.erroMicrofone ?? "Uma nota de cada vez. Para acordes, liga o piano por MIDI."
        }
        return ligado ? "Pronto: a app ouve cada tecla e a força com que tocas." : "Liga o piano por USB ou Bluetooth (Ajustes)."
    }
}

extension Peca {
    var descricaoCurta: String {
        var partes = [autor]
        partes.append(compasso.texto)
        partes.append("\(Int(bpm)) bpm")
        if maos.count == 2 { partes.append("duas mãos") }
        return partes.filter { !$0.isEmpty }.joined(separator: " · ")
    }
}

/// A primeira letra em maiúscula (só essa).
func maiuscula(_ texto: String) -> String { texto.prefix(1).uppercased() + texto.dropFirst() }

func minutos(_ segundos: Double) -> String {
    let m = Int((segundos / 60).rounded(.down))
    return m == 1 ? "1 minuto" : "\(m) minutos"
}
