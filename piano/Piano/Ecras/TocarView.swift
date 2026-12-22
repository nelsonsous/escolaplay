import SwiftUI
import SwiftData
import QuartzCore
import PianoCore

/// O ecrã de tocar: HUD, pauta (ou cascata), teclado e controlos, sobre fundo escuro.
struct TocarView: View {
    @Environment(Instrumento.self) private var instrumento
    @Environment(\.modelContext) private var contexto
    @Environment(\.dismiss) private var fecharEcra
    @AppStorage(Chave.vista) private var vista: Vista = .pauta
    @AppStorage(Chave.nomes) private var nomes: Nomes = .latinos
    @AppStorage(Chave.mostrarNomes) private var mostrarNomes = true
    @AppStorage(Chave.mostrarDedos) private var mostrarDedos = true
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
    @State private var recordeAnterior = 0
    @State private var escolherTrecho = false
    @State private var opcoes = false
    /// Quando o ecrã vem de uma lição: a seguinte abre nos seus passos (explicar, ler), não direto a tocar.
    var aoSeguinte: ((Licao) -> Void)?

    init(config: ConfigTocar, aoSeguinte: ((Licao) -> Void)? = nil) {
        _config = State(initialValue: config)
        self.aoSeguinte = aoSeguinte
    }

    var body: some View {
        ZStack {
            Tema.fundoEscuro.ignoresSafeArea()
            if let sessao {
                conteudo(sessao)
            }
        }
        .preferredColorScheme(.dark)
        .onAppear {
            criarSessao()
            UIApplication.shared.isIdleTimerDisabled = true
            if ProcessInfo.processInfo.arguments.contains("-robo") {
                sessao?.robo = true
                sessao?.comecar()
            }
        }
        .onDisappear {
            sessao?.fechar()
            instrumento.ouvinte = nil
            instrumento.guardarPratica()
            UIApplication.shared.isIdleTimerDisabled = false
        }
        .onChange(of: sessao?.resultado) { _, novo in
            guard let novo, let sessao else { return }
            recordeAnterior = Registo.progresso(sessao.config.referencia, em: contexto).melhorPontuacao
            Registo.guardar(novo, config: sessao.config, em: contexto)
            if novo.estrelas == 3 { Toque.sucesso() } else { Toque.medio() }
            resultado = novo
        }
        .sheet(isPresented: Binding(get: { resultado != nil }, set: { if !$0 { resultado = nil } })) {
            if let r = resultado, let s = sessao {
                ResultadoView(
                    resultado: r, titulo: config.titulo, modo: config.modo,
                    recordeAnterior: recordeAnterior, melhorSequencia: s.melhorSequencia,
                    temGravacao: !s.gravacao.isEmpty,
                    ouvirGravacao: { s.ouvirGravacao() },
                    repetir: { repetir() },
                    praticarCompasso: config.trecho == nil ? { n in praticar([n]) } : nil,
                    praticarTrecho: r.compassosDificeis.isEmpty ? nil : { praticar(r.compassosDificeis) },
                    passarATocar: config.modo == .aprender && r.estrelas >= 2 ? { passarATocar() } : nil,
                    seguinte: seguinte(r) == nil ? nil : {
                        guard let l = seguinte(r) else { return }
                        if let aoSeguinte {
                            resultado = nil
                            aoSeguinte(l)
                            fecharEcra()
                        } else {
                            irPara(l)
                        }
                    },
                    fechar: {
                        resultado = nil
                        fecharEcra()
                    })
                .presentationDetents([.large])
                .presentationBackground(Tema.tinta)
            }
        }
        .sheet(isPresented: $escolherTrecho) {
            TrechoView(peca: config.peca, inicial: config.trecho) { trecho in
                escolherTrecho = false
                alterar { $0.trecho = trecho }
            }
            .presentationDetents([.medium])
        }
        .sheet(isPresented: $opcoes) {
            OpcoesTocarView(config: config, mudarMaos: { m in alterar { $0.maos = m } },
                            praticarTrecho: { opcoes = false; escolherTrecho = true },
                            pecaToda: config.trecho == nil ? nil : { opcoes = false; alterar { $0.trecho = nil } },
                            aoMudar: { criarSessao() })
                .presentationDetents([.medium, .large])
        }
        .statusBarHidden()
        .persistentSystemOverlays(.hidden)
    }

    // MARK: - Partes do ecrã

    private func conteudo(_ s: Sessao) -> some View {
        GeometryReader { geo in
            let horizontal = geo.size.width > geo.size.height
            let altoTeclado = max(84, min(170, geo.size.height * (horizontal ? 0.27 : 0.2)))
            let layout = LayoutTeclado.para(s.peca, minimo: horizontal ? 22 : 15)
            VStack(spacing: 0) {
                hud(s)
                ZStack(alignment: .top) {
                    TimelineView(.animation) { _ in
                        let b = s.batidaVisivel()
                        if vista == .cascata {
                            CascataView(sessao: s, batida: b, layout: layout, nomes: nomes, mostrarNomes: mostrarNomes)
                        } else {
                            PautaView(sessao: s, batida: b, nomes: nomes, mostrarNomes: mostrarNomes, mostrarDedos: mostrarDedos)
                                .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                                .padding(.horizontal, 8)
                                .padding(.vertical, 6)
                        }
                    }
                    VeredictoView(sessao: s)
                        .padding(.top, 14)
                    sobreposicao(s)
                }
                .frame(maxHeight: .infinity)
                TimelineView(.animation) { _ in
                    let b = s.batidaVisivel()
                    let esperadas = mostrarGuia ? s.esperadas(b) : []
                    TecladoView(layout: layout, premidas: instrumento.premidas, esperadas: esperadas, erradas: s.erradasRecentes(),
                                corEsperada: s.coresEsperadas(esperadas, batida: b).mapValues { Tema.mao($0) }, nomes: nomes,
                                aoPremir: { instrumento.tocarNoEcra($0) }, aoLargar: { instrumento.largarNoEcra($0) })
                }
                .frame(height: altoTeclado)
                barraDeBaixo(s)
            }
        }
    }

    private func hud(_ s: Sessao) -> some View {
        HStack(spacing: 12) {
            Button { fecharEcra() } label: { Image(systemName: "xmark") }
                .buttonStyle(BotaoRedondo(tamanho: 36))
                .accessibilityLabel("Fechar")
            VStack(alignment: .leading, spacing: 4) {
                HStack(spacing: 8) {
                    Text(config.titulo).font(.arredondada(.subheadline, .bold)).foregroundStyle(.white).lineLimit(1)
                    Text(subtitulo).font(.caption).foregroundStyle(.white.opacity(0.55)).lineLimit(1)
                }
                TimelineView(.animation(minimumInterval: 1.0 / 20)) { _ in
                    GeometryReader { g in
                        ZStack(alignment: .leading) {
                            Capsule().fill(.white.opacity(0.12))
                            Capsule().fill(Tema.gradiente(0)).frame(width: max(6, g.size.width * s.progresso()))
                        }
                    }
                    .frame(height: 6)
                }
            }
            TimelineView(.animation(minimumInterval: 1.0 / 30)) { _ in
                if let p = s.pulso() {
                    Circle()
                        .fill(p.aceso ? (p.forte ? Tema.ambar : Color.white) : Color.white.opacity(0.15))
                        .frame(width: 12, height: 12)
                        .shadow(color: p.aceso ? (p.forte ? Tema.ambar : .white) : .clear, radius: 6)
                        .accessibilityHidden(true)
                }
            }
            .frame(width: 14)
            if s.sequencia >= 3 {
                Etiqueta(texto: "×\(s.sequencia)", icone: "flame.fill", cor: Tema.ambar)
                    .transition(.scale.combined(with: .opacity))
            }
            if let p = s.precisaoAtual {
                Etiqueta(texto: "\(Int((p * 100).rounded()))%", icone: "target", cor: p >= 0.9 ? Tema.verde : p >= 0.7 ? Tema.ambar : Tema.vermelho)
            }
            if config.modo == .tocar && (s.estado == .aTocar || s.estado == .contagem) {
                Button { s.pausar() } label: { Image(systemName: "pause.fill") }
                    .buttonStyle(BotaoRedondo(tamanho: 36))
                    .accessibilityLabel("Pausa")
            }
            Button { opcoes = true } label: { Image(systemName: "slider.horizontal.3") }
                .buttonStyle(BotaoRedondo(tamanho: 36))
                .accessibilityLabel("Opções")
        }
        .padding(.horizontal, 12)
        .padding(.top, 8)
        .padding(.bottom, 4)
        .animation(.spring(response: 0.3), value: s.sequencia >= 3)
    }

    private var subtitulo: String {
        var partes = [config.maos.descricao, "\(Int((config.andamento * 100).rounded()))%"]
        if let t = config.trecho { partes.append("compassos \(t.lowerBound)–\(t.upperBound)") }
        return partes.joined(separator: " · ")
    }

    @ViewBuilder
    private func sobreposicao(_ s: Sessao) -> some View {
        switch s.estado {
        case .pronto:
            DicaInicio(config: config, bpm: s.bpm, semPiano: instrumento.entrada == .midi && !instrumento.temMIDI,
                       demonstrar: { s.ouvir() })
                .padding(.top, 12)
        case .contagem:
            TimelineView(.animation) { _ in
                let b = s.batidaVisivel()
                let alvo = s.fimContagem
                if b < alvo {
                    let n = Int(ceil(alvo - b))
                    Text("\(n)")
                        .font(.system(size: 96, weight: .heavy, design: .rounded))
                        .foregroundStyle(.white)
                        .shadow(color: Tema.azul.opacity(0.8), radius: 24)
                        .scaleEffect(1 + CGFloat((alvo - b).truncatingRemainder(dividingBy: 1)) * 0.25)
                        .frame(maxHeight: .infinity)
                }
            }
            .allowsHitTesting(false)
        case .pausado:
            ZStack {
                Color.black.opacity(0.55)
                VStack(spacing: 14) {
                    Text("Em pausa").font(.arredondada(.title, .bold)).foregroundStyle(.white)
                    Button { s.retomar() } label: { Label("Continuar", systemImage: "play.fill") }
                        .buttonStyle(BotaoPrincipal())
                        .frame(maxWidth: 280)
                    Button { s.parar(); s.comecar() } label: { Label("Desde o início", systemImage: "arrow.counterclockwise") }
                        .buttonStyle(BotaoSecundario())
                        .frame(maxWidth: 280)
                    Button("Sair") { fecharEcra() }
                        .foregroundStyle(.white.opacity(0.7))
                }
            }
        default:
            EmptyView()
        }
    }

    private func barraDeBaixo(_ s: Sessao) -> some View {
        ViewThatFits(in: .horizontal) {
            barraCompleta(s)
            barraCompacta(s)
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 8)
        .background(Tema.tinta2.opacity(0.9))
    }

    private func barraCompleta(_ s: Sessao) -> some View {
        HStack(spacing: 10) {
            Picker("Modo", selection: Binding(get: { config.modo }, set: { m in Toque.selecao(); alterar { $0.modo = m } })) {
                ForEach(Modo.allCases, id: \.self) { Text($0.nome).tag($0) }
            }
            .pickerStyle(.segmented)
            .frame(width: 190)
            if config.peca.maos.count == 2 {
                Picker("Mãos", selection: Binding(get: { config.maos }, set: { m in Toque.selecao(); alterar { $0.maos = m } })) {
                    Text("Ambas").tag(Set<Mao>([.direita, .esquerda]))
                    Text("Direita").tag(Set<Mao>([.direita]))
                    Text("Esquerda").tag(Set<Mao>([.esquerda]))
                }
                .pickerStyle(.segmented)
                .frame(width: 230)
            }
            andamento
            Button { metronomo.toggle(); criarSessao() } label: {
                Image(systemName: metronomo ? "metronome.fill" : "metronome")
            }
            .buttonStyle(BotaoRedondo(tamanho: 38, fundo: metronomo ? Tema.azul.opacity(0.5) : .white.opacity(0.12)))
            .accessibilityLabel(metronomo ? "Metrónomo ligado" : "Metrónomo desligado")
            Button { vista = vista == .pauta ? .cascata : .pauta } label: {
                Image(systemName: vista == .pauta ? Vista.cascata.icone : Vista.pauta.icone)
            }
            .buttonStyle(BotaoRedondo(tamanho: 38))
            .accessibilityLabel("Mudar a vista")
            Spacer(minLength: 4)
            botaoOuvir(s)
            botaoTocar(s)
        }
    }

    private func barraCompacta(_ s: Sessao) -> some View {
        HStack(spacing: 10) {
            Picker("Modo", selection: Binding(get: { config.modo }, set: { m in Toque.selecao(); alterar { $0.modo = m } })) {
                ForEach(Modo.allCases, id: \.self) { Text($0.nome).tag($0) }
            }
            .pickerStyle(.segmented)
            andamento
            botaoOuvir(s)
            botaoTocar(s)
        }
    }

    private var andamento: some View {
        HStack(spacing: 2) {
            Button { mudarAndamento(-0.1) } label: { Image(systemName: "minus") }
                .buttonStyle(BotaoRedondo(tamanho: 30))
                .accessibilityLabel("Mais devagar")
            Text("\(Int((config.andamento * 100).rounded()))%")
                .font(.arredondada(.subheadline, .bold).monospacedDigit())
                .foregroundStyle(.white)
                .frame(minWidth: 46)
            Button { mudarAndamento(0.1) } label: { Image(systemName: "plus") }
                .buttonStyle(BotaoRedondo(tamanho: 30))
                .accessibilityLabel("Mais depressa")
        }
    }

    private func botaoOuvir(_ s: Sessao) -> some View {
        Button { s.estado == .ouvir ? s.parar() : s.ouvir() } label: {
            Image(systemName: s.estado == .ouvir ? "speaker.slash.fill" : "speaker.wave.2.fill")
        }
        .buttonStyle(BotaoRedondo(tamanho: 38))
        .disabled(s.estado == .contagem || s.estado == .aTocar)
        .accessibilityLabel("Ouvir a peça")
    }

    private func botaoTocar(_ s: Sessao) -> some View {
        let aCorrer = s.estado == .contagem || s.estado == .aTocar
        return Button {
            Toque.leve()
            if aCorrer { s.parar() } else { s.comecar() }
        } label: {
            Image(systemName: aCorrer ? "stop.fill" : (s.estado == .terminado ? "arrow.counterclockwise" : "play.fill"))
        }
        .buttonStyle(BotaoRedondo(tamanho: 46, fundo: aCorrer ? Tema.vermelho : Tema.azul))
        .accessibilityLabel(aCorrer ? "Parar" : "Começar")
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

    private func mudarAndamento(_ d: Double) {
        let novo = max(0.4, min(1.5, ((config.andamento + d) * 10).rounded() / 10))
        guard novo != config.andamento else { return }
        Toque.selecao()
        alterar { $0.andamento = novo }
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

/// Antes de começar: uma dica pequena no cimo da pauta, sem tapar as primeiras notas.
struct DicaInicio: View {
    let config: ConfigTocar
    let bpm: Double
    var semPiano: Bool
    var demonstrar: () -> Void

    var body: some View {
        VStack(spacing: 8) {
            HStack(spacing: 10) {
                Image(systemName: config.modo == .aprender ? "hand.point.down.fill" : "play.circle.fill")
                    .foregroundStyle(Tema.ambar)
                Text(config.modo == .aprender ? "Toca a primeira nota para começar"
                                              : "Carrega em ▶ para começar: \(Int(bpm.rounded())) por minuto, com contagem")
                    .font(.arredondada(.subheadline, .semibold))
                    .foregroundStyle(.white)
                    .lineLimit(2)
                    .minimumScaleFactor(0.8)
                Button(action: demonstrar) { Label("Ouvir", systemImage: "speaker.wave.2.fill").labelStyle(.iconOnly) }
                    .buttonStyle(BotaoRedondo(tamanho: 30, fundo: Tema.azul.opacity(0.8)))
                    .accessibilityLabel("Ouvir primeiro")
            }
            .padding(.horizontal, 14)
            .padding(.vertical, 8)
            .background(Tema.tinta.opacity(0.85), in: Capsule())
            if semPiano {
                Label("Sem piano ligado: toca no teclado do ecrã, ou liga o piano nos Ajustes.", systemImage: "cable.connector")
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(Tema.ambar)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 6)
                    .background(Tema.tinta.opacity(0.85), in: Capsule())
            }
        }
        .padding(.horizontal)
        .transition(.opacity)
    }
}

/// «Perfeito», «Bom», «Cedo», «Tarde» ou «Nota errada», durante um instante.
struct VeredictoView: View {
    let sessao: Sessao

    var body: some View {
        TimelineView(.animation(minimumInterval: 1.0 / 30)) { _ in
            if let (v, quando) = sessao.veredicto {
                let idade = CACurrentMediaTime() - quando
                if idade < 0.7 {
                    Text(v.texto)
                        .font(.arredondada(.headline, .heavy))
                        .foregroundStyle(.white)
                        .padding(.horizontal, 14)
                        .padding(.vertical, 6)
                        .background(cor(v), in: Capsule())
                        .shadow(color: cor(v).opacity(0.6), radius: 10)
                        .scaleEffect(1 + max(0, 0.15 - idade) * 2)
                        .opacity(idade < 0.45 ? 1 : max(0, 1 - (idade - 0.45) / 0.25))
                        .allowsHitTesting(false)
                }
            }
        }
    }

    private func cor(_ v: Veredicto) -> Color {
        switch v {
        case .perfeito: return Tema.verde
        case .bom: return Tema.azul
        case .cedo, .tarde: return Tema.ambar
        case .errada: return Tema.vermelho
        }
    }
}

/// As opções do ecrã de tocar.
struct OpcoesTocarView: View {
    let config: ConfigTocar
    var mudarMaos: (Set<Mao>) -> Void
    var praticarTrecho: () -> Void
    var pecaToda: (() -> Void)?
    var aoMudar: () -> Void
    @AppStorage(Chave.vista) private var vista: Vista = .pauta
    @AppStorage(Chave.mostrarNomes) private var mostrarNomes = true
    @AppStorage(Chave.mostrarDedos) private var mostrarDedos = true
    @AppStorage(Chave.mostrarGuia) private var mostrarGuia = true
    @AppStorage(Chave.acompanhamento) private var acompanhamento = true
    @AppStorage(Chave.metronomo) private var metronomo = true
    @AppStorage(Chave.tocarNoPiano) private var tocarNoPiano = false

    var body: some View {
        NavigationStack {
            Form {
                Section("Ver") {
                    Picker("Vista", selection: $vista) {
                        ForEach(Vista.allCases) { Label($0.nome, systemImage: $0.icone).tag($0) }
                    }
                    .pickerStyle(.segmented)
                    Toggle("Nomes das notas", isOn: $mostrarNomes)
                    Toggle("Números dos dedos", isOn: $mostrarDedos)
                    Toggle("Mostrar as teclas a tocar", isOn: $mostrarGuia)
                }
                Section("Ouvir") {
                    Toggle("Metrónomo", isOn: Binding(get: { metronomo }, set: { metronomo = $0; aoMudar() }))
                    if config.peca.maos.count == 2 {
                        Toggle("A app toca a outra mão", isOn: Binding(get: { acompanhamento }, set: { acompanhamento = $0; aoMudar() }))
                    }
                    Toggle("O piano toca as demonstrações", isOn: Binding(get: { tocarNoPiano }, set: { tocarNoPiano = $0; aoMudar() }))
                }
                if config.peca.maos.count == 2 {
                    Section("Mãos") {
                        Picker("Mãos", selection: Binding(get: { config.maos }, set: { mudarMaos($0) })) {
                            Text("Duas mãos").tag(Set<Mao>([.direita, .esquerda]))
                            Text("Mão direita").tag(Set<Mao>([.direita]))
                            Text("Mão esquerda").tag(Set<Mao>([.esquerda]))
                        }
                        .pickerStyle(.inline)
                        .labelsHidden()
                    }
                }
                Section("Praticar") {
                    Button { praticarTrecho() } label: { Label("Praticar um trecho…", systemImage: "repeat") }
                    if let pecaToda {
                        Button { pecaToda() } label: { Label("Voltar à peça toda", systemImage: "arrow.left.and.right") }
                    }
                }
            }
            .navigationTitle("Opções")
            .navigationBarTitleDisplayMode(.inline)
        }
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
