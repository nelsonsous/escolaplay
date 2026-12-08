import SwiftUI
import SwiftData
import PianoCore

/// O ecrã de tocar: pauta (ou cascata), teclado e os comandos.
struct TocarView: View {
    @Environment(Instrumento.self) private var instrumento
    @Environment(\.modelContext) private var contexto
    @Environment(\.dismiss) private var fecharEcra
    @AppStorage(Chave.vista) private var vista: Vista = .pauta
    @AppStorage(Chave.nomes) private var nomes: Nomes = .latinos
    @AppStorage(Chave.mostrarNomes) private var mostrarNomes = true
    @AppStorage(Chave.mostrarGuia) private var mostrarGuia = true
    @AppStorage(Chave.latenciaMs) private var latenciaMs = 0.0
    @AppStorage(Chave.tocarNoPiano) private var tocarNoPiano = false
    @AppStorage(Chave.metronomo) private var metronomo = true
    @AppStorage(Chave.acompanhamento) private var acompanhamento = true
    @AppStorage(Chave.rigor) private var rigor = 1.0
    @AppStorage(Chave.desbloquearTudo) private var desbloquearTudo = false

    @State private var config: ConfigTocar
    @State private var sessao: Sessao?
    @State private var resultado: Resultado?
    @State private var escolherTrecho = false

    init(config: ConfigTocar) {
        _config = State(initialValue: config)
    }

    var body: some View {
        Group {
            if let sessao {
                conteudo(sessao)
            } else {
                Color(uiColor: .systemBackground)
            }
        }
        .onAppear {
            criarSessao()
            UIApplication.shared.isIdleTimerDisabled = true
        }
        .onDisappear {
            sessao?.fechar()
            instrumento.ouvinte = nil
            instrumento.guardarPratica()
            UIApplication.shared.isIdleTimerDisabled = false
        }
        .onChange(of: sessao?.resultado) { _, novo in
            guard let novo, let sessao else { return }
            Registo.guardar(novo, config: sessao.config, em: contexto)
            resultado = novo
        }
        .sheet(isPresented: Binding(get: { resultado != nil }, set: { if !$0 { resultado = nil } })) {
            if let r = resultado {
                ResultadoView(resultado: r, titulo: config.titulo, modo: config.modo,
                              repetir: { repetir() },
                              praticarTrecho: r.compassosDificeis.isEmpty ? nil : { praticar(r.compassosDificeis) },
                              passarATocar: config.modo == .aprender && r.estrelas >= 2 ? { passarATocar() } : nil,
                              seguinte: seguinte(r) == nil ? nil : { if let l = seguinte(r) { irPara(l) } },
                              fechar: {
                                  resultado = nil
                                  fecharEcra()
                              })
                    .presentationDetents([.medium, .large])
            }
        }
        .sheet(isPresented: $escolherTrecho) {
            TrechoView(peca: config.peca, inicial: config.trecho) { trecho in
                escolherTrecho = false
                alterar { $0.trecho = trecho }
            }
            .presentationDetents([.medium])
        }
        .statusBarHidden()
        .persistentSystemOverlays(.hidden)
    }

    // MARK: - Partes do ecrã

    @ViewBuilder
    private func conteudo(_ s: Sessao) -> some View {
        let layout = LayoutTeclado.para(s.peca)
        VStack(spacing: 0) {
            barraDeCima(s)
            Divider()
            ZStack {
                TimelineView(.animation) { _ in
                    let b = s.batidaVisivel()
                    if vista == .cascata {
                        CascataView(sessao: s, batida: b, layout: layout, nomes: nomes, mostrarNomes: mostrarNomes)
                    } else {
                        PautaView(sessao: s, batida: b, nomes: nomes, mostrarNomes: mostrarNomes)
                    }
                }
                sobreposicao(s)
            }
            .frame(maxHeight: .infinity)
            TimelineView(.animation) { _ in
                let b = s.batidaVisivel()
                TecladoView(layout: layout, premidas: instrumento.premidas,
                            esperadas: mostrarGuia ? s.esperadas(b) : [], erradas: s.erradasRecentes(), nomes: nomes,
                            aoPremir: { instrumento.tocarNoEcra($0) }, aoLargar: { instrumento.largarNoEcra($0) })
            }
            .frame(height: 110)
            barraDeBaixo(s)
        }
        .background(Color(uiColor: .systemBackground))
    }

    private func barraDeCima(_ s: Sessao) -> some View {
        HStack(spacing: 14) {
            Button { fecharEcra() } label: {
                Image(systemName: "xmark").font(.headline).frame(width: 32, height: 32)
            }
            VStack(alignment: .leading, spacing: 1) {
                Text(config.titulo).font(.headline).lineLimit(1)
                Text(subtitulo(s)).font(.caption).foregroundStyle(.secondary).lineLimit(1)
            }
            Spacer(minLength: 8)
            Picker("Modo", selection: Binding(get: { config.modo }, set: { m in alterar { $0.modo = m } })) {
                ForEach(Modo.allCases, id: \.self) { Text($0.nome).tag($0) }
            }
            .pickerStyle(.segmented)
            .frame(maxWidth: 200)
            Button { vista = vista == .pauta ? .cascata : .pauta } label: {
                Image(systemName: vista == .pauta ? Vista.cascata.icone : Vista.pauta.icone).font(.title3)
            }
            Menu {
                if config.peca.maos.count == 2 {
                    Picker("Mãos", selection: Binding(get: { config.maos }, set: { m in alterar { $0.maos = m } })) {
                        Text("Duas mãos").tag(Set<Mao>([.direita, .esquerda]))
                        Text("Mão direita").tag(Set<Mao>([.direita]))
                        Text("Mão esquerda").tag(Set<Mao>([.esquerda]))
                    }
                }
                Picker("Andamento", selection: Binding(get: { config.andamento }, set: { a in alterar { $0.andamento = a } })) {
                    ForEach([0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.25], id: \.self) { a in
                        Text("\(Int((a * 100).rounded()))% · \(Int((config.peca.bpm * a).rounded())) por minuto").tag(a)
                    }
                }
                Toggle("Metrónomo", isOn: Binding(get: { metronomo }, set: { metronomo = $0; criarSessao() }))
                if config.maos.count < config.peca.maos.count {
                    Toggle("A app toca a outra mão", isOn: Binding(get: { acompanhamento }, set: { acompanhamento = $0; criarSessao() }))
                }
                Toggle("Mostrar as teclas a tocar", isOn: $mostrarGuia)
                Toggle("Nomes das notas", isOn: $mostrarNomes)
                Divider()
                Button { escolherTrecho = true } label: { Label("Praticar um trecho…", systemImage: "repeat") }
                if config.trecho != nil {
                    Button { alterar { $0.trecho = nil } } label: { Label("A peça toda", systemImage: "arrow.left.and.right") }
                }
            } label: {
                Image(systemName: "slider.horizontal.3").font(.title3).frame(width: 32, height: 32)
            }
        }
        .padding(.horizontal)
        .padding(.vertical, 6)
    }

    private func subtitulo(_ s: Sessao) -> String {
        var partes = [config.maos.descricao, "\(Int((config.andamento * 100).rounded()))%"]
        if let t = config.trecho { partes.append("compassos \(t.lowerBound)–\(t.upperBound)") }
        if tocarNoPiano && instrumento.temSaidaMIDI { partes.append("o piano toca a demonstração") }
        return partes.joined(separator: " · ")
    }

    @ViewBuilder
    private func sobreposicao(_ s: Sessao) -> some View {
        switch s.estado {
        case .pronto:
            VStack(spacing: 10) {
                if config.modo == .aprender {
                    Text("Toca a primeira nota para começar").font(.headline)
                    Text("A app espera por ti em cada nota.").font(.subheadline).foregroundStyle(.secondary)
                } else {
                    Button { s.comecar() } label: {
                        Label("Começar", systemImage: "play.fill").font(.title3.bold()).padding(.horizontal, 18).padding(.vertical, 6)
                    }
                    .buttonStyle(.borderedProminent)
                    Text("\(Int(s.bpm.rounded())) por minuto · um compasso de contagem")
                        .font(.subheadline).foregroundStyle(.secondary)
                }
                if instrumento.entrada == .midi && !instrumento.temMIDI {
                    Label("Sem piano ligado: liga-o por USB ou Bluetooth, ou usa o teclado do ecrã.", systemImage: "cable.connector")
                        .font(.caption).foregroundStyle(.orange)
                }
            }
            .padding(16)
            .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 16))
        case .contagem:
            TimelineView(.animation) { _ in
                let b = s.batidaVisivel()
                if b < 0 {
                    Text("\(Int(ceil(-b)))")
                        .font(.system(size: 80, weight: .bold, design: .rounded))
                        .foregroundStyle(Color.accentColor.opacity(0.85))
                }
            }
            .allowsHitTesting(false)
        default:
            EmptyView()
        }
    }

    private func barraDeBaixo(_ s: Sessao) -> some View {
        HStack(spacing: 16) {
            if s.estado == .contagem || s.estado == .aTocar || s.estado == .ouvir {
                Button { s.parar() } label: { Label("Parar", systemImage: "stop.fill") }
            } else {
                Button { s.comecar() } label: {
                    Label(s.estado == .terminado ? "Outra vez" : "Começar", systemImage: "play.fill")
                }
                Button { s.ouvir() } label: { Label("Ouvir", systemImage: "speaker.wave.2.fill") }
            }
            Spacer()
            Text(progresso(s)).font(.callout.monospacedDigit()).foregroundStyle(.secondary)
            Spacer()
            Image(systemName: instrumento.temMIDI || instrumento.entrada == .microfone ? "pianokeys" : "pianokeys.inverse")
                .foregroundStyle(instrumento.temMIDI || instrumento.entrada == .microfone ? Color.green : Color.secondary)
        }
        .padding(.horizontal)
        .padding(.vertical, 8)
    }

    private func progresso(_ s: Sessao) -> String {
        switch s.estado {
        case .ouvir: return "A ouvir…"
        case .terminado: return "Acabou"
        default:
            if config.modo == .aprender {
                return "Nota \(min(s.espera.indice + 1, s.espera.passos.count)) de \(s.espera.passos.count)"
            }
            return "Compasso \(s.compassoAtual) de \(max(1, s.peca.numeroDeCompassos))"
        }
    }

    // MARK: - Ações

    private func criarSessao() {
        sessao?.fechar()
        let s = Sessao(config: config, metronomo: metronomo, acompanhamento: acompanhamento, tocarNoPiano: tocarNoPiano,
                       latencia: instrumento.som.latenciaSaida + latenciaMs / 1000, rigor: rigor)
        s.instrumento = instrumento
        instrumento.ouvinte = { [weak s] e in s?.receber(e) }
        sessao = s
    }

    private func alterar(_ f: (inout ConfigTocar) -> Void) {
        f(&config)
        config.id = UUID()
        criarSessao()
    }

    private func repetir() {
        resultado = nil
        criarSessao()
        if config.modo == .tocar { sessao?.comecar() }
    }

    private func passarATocar() {
        resultado = nil
        alterar { $0.modo = .tocar }
    }

    private func praticar(_ compassos: [Int]) {
        resultado = nil
        let total = max(1, config.peca.numeroDeCompassos)
        if config.trecho == nil, let a = compassos.min(), let b = compassos.max() {
            let de = max(config.peca.anacrusa > 0 ? 0 : 1, a)
            let ate = min(total, max(b, de + 1))
            alterar {
                $0.trecho = de...ate
                $0.andamento = max(0.5, $0.andamento - 0.2)
            }
        } else {
            alterar { $0.andamento = max(0.5, $0.andamento - 0.1) }
        }
    }

    private func seguinte(_ r: Resultado) -> Licao? {
        guard config.trecho == nil, let id = config.licaoId, let l = Curso.licao(id), let proxima = Curso.seguinte(a: l) else { return nil }
        return r.estrelas >= 1 || desbloquearTudo ? proxima : nil
    }

    private func irPara(_ licao: Licao) {
        resultado = nil
        guard let nova = ConfigTocar.de(licao) else { return }
        alterar { $0 = nova }
    }
}

/// Escolher os compassos a praticar.
struct TrechoView: View {
    let peca: Peca
    var inicial: ClosedRange<Int>?
    var escolher: (ClosedRange<Int>) -> Void

    @State private var de = 1
    @State private var ate = 2

    var body: some View {
        let total = max(1, peca.numeroDeCompassos)
        let primeiro = peca.anacrusa > 0 ? 0 : 1
        NavigationStack {
            Form {
                Stepper("Do compasso \(de)", value: $de, in: primeiro...total)
                Stepper("Até ao compasso \(ate)", value: $ate, in: de...total)
                Button("Praticar estes compassos") { escolher(de...max(de, ate)) }
            }
            .navigationTitle("Praticar um trecho")
            .navigationBarTitleDisplayMode(.inline)
        }
        .onAppear {
            de = inicial?.lowerBound ?? primeiro
            ate = inicial?.upperBound ?? min(total, de + 3)
        }
        .onChange(of: de) { _, novo in if ate < novo { ate = novo } }
    }
}
