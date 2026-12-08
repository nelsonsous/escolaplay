import SwiftUI
import PianoCore

struct ResultadoView: View {
    let resultado: Resultado
    let titulo: String
    let modo: Modo
    var repetir: () -> Void
    var praticarTrecho: (() -> Void)?
    var passarATocar: (() -> Void)?
    var seguinte: (() -> Void)?
    var fechar: () -> Void

    private var frase: String {
        switch resultado.estrelas {
        case 3: return "Excelente!"
        case 2: return "Muito bem!"
        case 1: return "Está a ir."
        default: return "Mais uma vez, com calma."
        }
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    Estrelas(n: resultado.estrelas, tamanho: 38)
                        .padding(.top, 8)
                    Text("\(resultado.pontuacao)")
                        .font(.system(size: 54, weight: .bold, design: .rounded))
                    Text(frase).font(.title3.weight(.semibold))

                    Grid(horizontalSpacing: 24, verticalSpacing: 10) {
                        GridRow {
                            numero("\(resultado.certas)/\(resultado.total)", modo == .aprender ? "certas à primeira" : "notas certas")
                            numero("\(resultado.erradas)", "notas a mais")
                            if modo == .tocar {
                                numero(ritmo, "ritmo")
                            } else {
                                numero(duracao, "tempo")
                            }
                        }
                    }
                    .padding()
                    .background(.thinMaterial, in: RoundedRectangle(cornerRadius: 14))

                    if !resultado.dicas.isEmpty {
                        VStack(alignment: .leading, spacing: 10) {
                            ForEach(resultado.dicas, id: \.self) { d in
                                Label(d, systemImage: "lightbulb").font(.callout)
                            }
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding()
                        .background(.thinMaterial, in: RoundedRectangle(cornerRadius: 14))
                    }

                    VStack(spacing: 10) {
                        if let seguinte {
                            Button(action: seguinte) { Label("Lição seguinte", systemImage: "arrow.right").frame(maxWidth: .infinity) }
                                .buttonStyle(.borderedProminent)
                        }
                        if let passarATocar {
                            Button(action: passarATocar) { Label("Agora ao ritmo (modo Tocar)", systemImage: "metronome").frame(maxWidth: .infinity) }
                                .buttonStyle(.bordered)
                        }
                        if let praticarTrecho {
                            Button(action: praticarTrecho) {
                                Label("Praticar os compassos difíceis", systemImage: "repeat").frame(maxWidth: .infinity)
                            }
                            .buttonStyle(.bordered)
                        }
                        Button(action: repetir) { Label("Outra vez", systemImage: "arrow.counterclockwise").frame(maxWidth: .infinity) }
                            .buttonStyle(.bordered)
                        Button("Fechar", action: fechar)
                            .padding(.top, 4)
                    }
                }
                .padding()
            }
            .navigationTitle(titulo)
            .navigationBarTitleDisplayMode(.inline)
        }
    }

    private var ritmo: String {
        guard let e = resultado.erroAbsolutoMs else { return "—" }
        return "±\(Int(e.rounded())) ms"
    }

    private var duracao: String {
        let s = Int(resultado.duracao.rounded())
        return s >= 60 ? "\(s / 60) min \(s % 60) s" : "\(s) s"
    }

    private func numero(_ valor: String, _ legenda: String) -> some View {
        VStack(spacing: 2) {
            Text(valor).font(.title3.weight(.semibold).monospacedDigit())
            Text(legenda).font(.caption).foregroundStyle(.secondary)
        }
    }
}
