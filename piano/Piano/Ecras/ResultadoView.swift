import SwiftUI
import Charts
import PianoCore

/// O fim de uma tentativa: estrelas, pontos, precisão, ritmo, compassos e o que fazer a seguir.
struct ResultadoView: View {
    let resultado: Resultado
    let titulo: String
    let modo: Modo
    var recordeAnterior = 0
    var melhorSequencia = 0
    var temGravacao = false
    var ouvirGravacao: (() -> Void)?
    var repetir: () -> Void
    var praticarCompasso: ((Int) -> Void)?
    var praticarTrecho: (() -> Void)?
    var passarATocar: (() -> Void)?
    var seguinte: (() -> Void)?
    var fechar: () -> Void

    @State private var estrelasVisiveis = 0
    @State private var pontos = 0
    @State private var anel = 0.0
    @State private var confetis = false

    private var novoRecorde: Bool { resultado.pontuacao > recordeAnterior && recordeAnterior > 0 }

    private var frase: String {
        switch resultado.estrelas {
        case 3: return "Excelente!"
        case 2: return "Muito bem!"
        case 1: return "Está a ir!"
        default: return "Mais uma vez, com calma."
        }
    }

    var body: some View {
        ZStack {
            Tema.fundoEscuro.ignoresSafeArea()
            ScrollView {
                VStack(spacing: 20) {
                    cabecalho
                    numeros
                    if modo == .tocar && !resultado.errosMs.isEmpty { ritmo }
                    if !resultado.qualidadeCompassos.isEmpty { mapaCompassos }
                    if !resultado.dicas.isEmpty { dicas }
                    botoes
                }
                .padding(20)
                .frame(maxWidth: 620)
                .frame(maxWidth: .infinity)
            }
            if confetis { Confetis().allowsHitTesting(false).ignoresSafeArea() }
        }
        .environment(\.colorScheme, .dark)
        .onAppear(perform: animar)
    }

    // MARK: - Partes

    private var cabecalho: some View {
        VStack(spacing: 10) {
            HStack(spacing: 14) {
                ForEach(0..<3, id: \.self) { i in
                    Image(systemName: "star.fill")
                        .font(.system(size: i == 1 ? 54 : 42, weight: .bold))
                        .foregroundStyle(i < estrelasVisiveis ? Tema.ambar : Color.white.opacity(0.12))
                        .shadow(color: i < estrelasVisiveis ? Tema.ambar.opacity(0.7) : .clear, radius: 12)
                        .scaleEffect(i < estrelasVisiveis ? 1 : 0.7)
                        .offset(y: i == 1 ? -8 : 0)
                        .animation(.spring(response: 0.4, dampingFraction: 0.55), value: estrelasVisiveis)
                }
            }
            .padding(.top, 8)
            .accessibilityElement()
            .accessibilityLabel("\(resultado.estrelas) de 3 estrelas")
            Text(frase).font(.arredondada(.title, .bold)).foregroundStyle(.white)
            Text(titulo).font(.subheadline).foregroundStyle(.white.opacity(0.6)).lineLimit(1)
            if novoRecorde {
                Etiqueta(texto: "Novo recorde", icone: "trophy.fill", cor: Tema.ambar)
            }
        }
    }

    private var numeros: some View {
        HStack(spacing: 18) {
            ZStack {
                Anel(valor: anel, espessura: 12, cor: Tema.verde, fundo: .white.opacity(0.1))
                VStack(spacing: 0) {
                    Text("\(pontos)")
                        .font(.system(size: 38, weight: .heavy, design: .rounded).monospacedDigit())
                        .foregroundStyle(.white)
                        .contentTransition(.numericText(value: Double(pontos)))
                    Text("pontos").font(.caption).foregroundStyle(.white.opacity(0.6))
                }
            }
            .frame(width: 130, height: 130)
            VStack(alignment: .leading, spacing: 10) {
                linha("checkmark.circle.fill", Tema.verde, "\(resultado.certas) de \(resultado.total)",
                      modo == .aprender ? "certas à primeira" : "notas certas")
                linha("xmark.circle.fill", Tema.vermelho, "\(resultado.erradas)", "notas a mais")
                if modo == .tocar, let e = resultado.erroAbsolutoMs {
                    linha("metronome.fill", Tema.azul, "±\(Int(e.rounded())) ms", "ritmo")
                } else {
                    linha("clock.fill", Tema.azul, duracao, "tempo")
                }
                if melhorSequencia >= 3 {
                    linha("flame.fill", Tema.ambar, "×\(melhorSequencia)", "melhor sequência")
                }
            }
            Spacer(minLength: 0)
        }
        .padding(18)
        .background(.white.opacity(0.06), in: RoundedRectangle(cornerRadius: 22, style: .continuous))
    }

    private func linha(_ icone: String, _ cor: Color, _ valor: String, _ legenda: String) -> some View {
        HStack(spacing: 10) {
            Image(systemName: icone).foregroundStyle(cor).frame(width: 22)
            Text(valor).font(.arredondada(.headline, .bold).monospacedDigit()).foregroundStyle(.white)
            Text(legenda).font(.subheadline).foregroundStyle(.white.opacity(0.6))
        }
    }

    private var ritmo: some View {
        let d = resultado.distribuicaoRitmo
        let rotulos = ["Muito cedo", "Cedo", "A horas", "Tarde", "Muito tarde"]
        let cores = [Tema.vermelho, Tema.ambar, Tema.verde, Tema.ambar, Tema.vermelho]
        return VStack(alignment: .leading, spacing: 10) {
            Text("O teu ritmo").font(.arredondada(.headline, .bold)).foregroundStyle(.white)
            Chart(Array(d.enumerated()), id: \.offset) { item in
                BarMark(x: .value("Quando", rotulos[item.offset]), y: .value("Notas", item.element))
                    .foregroundStyle(cores[item.offset].gradient)
                    .cornerRadius(6)
            }
            .chartYAxis(.hidden)
            .chartXAxis {
                AxisMarks { _ in AxisValueLabel().foregroundStyle(.white.opacity(0.7)) }
            }
            .frame(height: 120)
            if let m = resultado.erroMedioMs, abs(m) > 25 {
                Text(m > 0 ? "Em média, \(Int(m.rounded())) ms atrasado." : "Em média, \(Int((-m).rounded())) ms adiantado.")
                    .font(.footnote).foregroundStyle(.white.opacity(0.65))
            }
        }
        .padding(18)
        .background(.white.opacity(0.06), in: RoundedRectangle(cornerRadius: 22, style: .continuous))
    }

    private var mapaCompassos: some View {
        let lista = resultado.qualidadeCompassos.sorted { $0.key < $1.key }
        return VStack(alignment: .leading, spacing: 10) {
            HStack {
                Text("Compasso a compasso").font(.arredondada(.headline, .bold)).foregroundStyle(.white)
                Spacer()
                if praticarCompasso != nil {
                    Text("toca para praticar").font(.caption).foregroundStyle(.white.opacity(0.5))
                }
            }
            LazyVGrid(columns: [GridItem(.adaptive(minimum: 34), spacing: 6)], spacing: 6) {
                ForEach(lista, id: \.key) { item in
                    Button {
                        Toque.leve()
                        praticarCompasso?(item.key)
                    } label: {
                        Text(item.key == 0 ? "↑" : "\(item.key)")
                            .font(.arredondada(.caption, .bold).monospacedDigit())
                            .foregroundStyle(.white)
                            .frame(maxWidth: .infinity, minHeight: 34)
                            .background(cor(item.value), in: RoundedRectangle(cornerRadius: 8, style: .continuous))
                    }
                    .buttonStyle(.plain)
                    .disabled(praticarCompasso == nil)
                    .accessibilityLabel("Compasso \(item.key), \(Int((item.value * 100).rounded())) por cento")
                }
            }
        }
        .padding(18)
        .background(.white.opacity(0.06), in: RoundedRectangle(cornerRadius: 22, style: .continuous))
    }

    private func cor(_ q: Double) -> Color {
        q >= 0.9 ? Tema.verde : q >= 0.7 ? Tema.verde.opacity(0.55) : q >= 0.5 ? Tema.ambar : Tema.vermelho
    }

    private var dicas: some View {
        VStack(alignment: .leading, spacing: 12) {
            ForEach(resultado.dicas, id: \.self) { d in
                HStack(alignment: .top, spacing: 10) {
                    Image(systemName: "lightbulb.fill").foregroundStyle(Tema.ambar)
                    Text(d).font(.callout).foregroundStyle(.white.opacity(0.9))
                }
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(18)
        .background(.white.opacity(0.06), in: RoundedRectangle(cornerRadius: 22, style: .continuous))
    }

    private var botoes: some View {
        VStack(spacing: 10) {
            if let seguinte {
                Button(action: seguinte) { Label("Lição seguinte", systemImage: "arrow.right") }
                    .buttonStyle(BotaoPrincipal())
            }
            if let passarATocar {
                Button(action: passarATocar) { Label("Agora ao ritmo", systemImage: "metronome") }
                    .buttonStyle(seguinte == nil ? AnyButtonStyle(BotaoPrincipal()) : AnyButtonStyle(BotaoSecundario()))
            }
            if let praticarTrecho {
                Button(action: praticarTrecho) { Label("Praticar os compassos difíceis", systemImage: "repeat") }
                    .buttonStyle(BotaoSecundario())
            }
            HStack(spacing: 10) {
                if temGravacao, let ouvirGravacao {
                    Button(action: ouvirGravacao) { Label("Ouvir-me", systemImage: "waveform") }
                        .buttonStyle(BotaoSecundario())
                }
                Button(action: repetir) { Label("Outra vez", systemImage: "arrow.counterclockwise") }
                    .buttonStyle(BotaoSecundario())
            }
            Button("Fechar", action: fechar)
                .foregroundStyle(.white.opacity(0.7))
                .padding(.top, 4)
        }
    }

    private var duracao: String {
        let s = Int(resultado.duracao.rounded())
        return s >= 60 ? "\(s / 60) min \(s % 60) s" : "\(s) s"
    }

    private func animar() {
        for i in 0..<resultado.estrelas {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.35 + Double(i) * 0.3) {
                estrelasVisiveis = i + 1
                Toque.leve()
            }
        }
        withAnimation(.easeOut(duration: 1.1).delay(0.2)) {
            pontos = resultado.pontuacao
            anel = resultado.precisao
        }
        if resultado.estrelas == 3 {
            DispatchQueue.main.asyncAfter(deadline: .now() + 1.2) { confetis = true }
        }
    }
}

/// Um estilo de botão qualquer (para escolher entre dois).
struct AnyButtonStyle: ButtonStyle {
    private let fazer: (Configuration) -> AnyView

    init<S: ButtonStyle>(_ estilo: S) {
        fazer = { AnyView(estilo.makeBody(configuration: $0)) }
    }

    func makeBody(configuration: Configuration) -> some View { fazer(configuration) }
}

/// Confetis a cair (três estrelas).
struct Confetis: View {
    @State private var inicio = Date()
    private let pecas: [(x: Double, atraso: Double, velocidade: Double, giro: Double, cor: Color, largura: Double)] = (0..<70).map { i in
        let cores = [Tema.ambar, Tema.azul, Tema.coral, Tema.verde, Tema.violeta, .white]
        return (x: Double((i * 73) % 100) / 100, atraso: Double((i * 37) % 60) / 100, velocidade: 0.55 + Double((i * 17) % 40) / 100,
                giro: Double((i * 29) % 360), cor: cores[i % cores.count], largura: 6 + Double(i % 4) * 2)
    }

    var body: some View {
        TimelineView(.animation) { contexto in
            Canvas { ctx, tam in
                let t = contexto.date.timeIntervalSince(inicio)
                for p in pecas {
                    let tt = t - p.atraso
                    guard tt > 0, tt < 3.2 else { continue }
                    let y = -20 + tt * p.velocidade * tam.height * 0.55
                    let x = p.x * tam.width + sin(tt * 3 + p.giro) * 18
                    var c = ctx
                    c.translateBy(x: x, y: y)
                    c.rotate(by: .degrees(p.giro + tt * 220))
                    c.opacity = max(0, 1 - tt / 3.2)
                    c.fill(Path(CGRect(x: -p.largura / 2, y: -3, width: p.largura, height: 6)), with: .color(p.cor))
                }
            }
        }
    }
}
