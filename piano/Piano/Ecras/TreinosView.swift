import SwiftUI
import SwiftData
import QuartzCore
import PianoCore

struct TreinosView: View {
    @State private var leitura = false
    @State private var config: ConfigTocar?

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 14) {
                    TituloSeccao(texto: "Ler")
                    NavigationLink { LeituraView() } label: {
                        item("Leitura de notas", "Uma nota na pauta: toca-a. As que custam mais aparecem mais vezes.", "eye.fill", 0)
                    }
                    Button { leitura = true } label: {
                        item("Leitura à primeira vista", "Uma melodia nova a cada vez, do nível que escolheres.", "sparkles", 3)
                    }
                    TituloSeccao(texto: "Ouvir e harmonia")
                    NavigationLink { AcordesTreinoView() } label: {
                        item("Acordes", "O nome de um acorde: toca-o, em qualquer inversão.", "square.stack.3d.up.fill", 1)
                    }
                    NavigationLink { OuvidoView() } label: {
                        item("Ouvido", "A app toca uma nota: encontra-a no piano.", "ear.fill", 2)
                    }
                    TituloSeccao(texto: "Livre")
                    NavigationLink { LivreView() } label: {
                        item("Tocar livre", "Mostra as notas e o acorde do que tocas.", "pianokeys", 4)
                    }
                    NavigationLink { CalibrarView() } label: {
                        item("Acertar a latência", "Toca com o metrónomo para a app medir o atraso.", "timer", 6)
                    }
                }
                .padding(16)
            }
            .background(Color(uiColor: .systemGroupedBackground))
            .navigationTitle("Treinos")
            .sheet(isPresented: $leitura) {
                EscolherLeituraView { nivel in
                    leitura = false
                    let p = LeituraAPrimeiraVista.gerar(nivel: nivel, semente: UInt64(Date().timeIntervalSince1970 * 1000))
                    config = ConfigTocar(peca: p, referencia: "leitura-\(nivel)", titulo: "Leitura · nível \(nivel)",
                                         maos: p.maos, modo: .aprender, andamento: 1)
                }
                .presentationDetents([.medium])
            }
            .fullScreenCover(item: $config) { c in TocarView(config: c) }
        }
    }

    private func item(_ titulo: String, _ texto: String, _ icone: String, _ cor: Int) -> some View {
        HStack(spacing: 14) {
            Image(systemName: icone)
                .font(.title3.weight(.bold))
                .foregroundStyle(.white)
                .frame(width: 48, height: 48)
                .background(Tema.gradiente(cor), in: RoundedRectangle(cornerRadius: 15, style: .continuous))
            VStack(alignment: .leading, spacing: 3) {
                Text(titulo).font(.arredondada(.headline, .bold)).foregroundStyle(.primary)
                Text(texto).font(.caption).foregroundStyle(.secondary).multilineTextAlignment(.leading)
            }
            Spacer()
            Image(systemName: "chevron.right").foregroundStyle(.tertiary)
        }
        .cartao(14)
    }
}

// MARK: - Leitura de notas

struct LeituraView: View {
    @Environment(Instrumento.self) private var instrumento
    @Environment(\.modelContext) private var contexto
    @Query private var historico: [LeituraNota]
    @AppStorage(Chave.nomes) private var nomes: Nomes = .latinos

    @State private var sol = true
    @State private var fa = false
    @State private var nivel = 1
    @State private var treino: TreinoLeitura?
    @State private var pergunta: TreinoLeitura.Pergunta?
    @State private var resposta: (tom: Int, certo: Bool)?
    @State private var gerador = Aleatorio(semente: UInt64(Date().timeIntervalSince1970 * 1000))
    @State private var inicio = Date()
    @State private var tempos: [Double] = []
    @State private var perguntaEm = CACurrentMediaTime()
    private let duracao: TimeInterval = 120

    var body: some View {
        Group {
            if let treino, let pergunta {
                emCurso(treino, pergunta)
            } else {
                Form {
                    Section("Claves") {
                        Toggle("Clave de sol (mão direita)", isOn: $sol)
                        Toggle("Clave de fá (mão esquerda)", isOn: $fa)
                    }
                    Section("Nível") {
                        Picker("Nível", selection: $nivel) {
                            Text("1 · cinco notas").tag(1)
                            Text("2 · uma oitava").tag(2)
                            Text("3 · com linhas suplementares").tag(3)
                        }
                        .pickerStyle(.inline)
                        .labelsHidden()
                    }
                    Section {
                        Button { comecar() } label: { Label("Começar (2 minutos)", systemImage: "play.fill").frame(maxWidth: .infinity) }
                            .buttonStyle(.borderedProminent)
                            .disabled(!sol && !fa)
                            .listRowBackground(Color.clear)
                    }
                }
            }
        }
        .navigationTitle("Leitura de notas")
        .navigationBarTitleDisplayMode(.inline)
        .onDisappear { instrumento.ouvinte = nil }
    }

    private func emCurso(_ t: TreinoLeitura, _ p: TreinoLeitura.Pergunta) -> some View {
        VStack(spacing: 12) {
            TimelineView(.periodic(from: .now, by: 1)) { ctx in
                let falta = max(0, duracao - ctx.date.timeIntervalSince(inicio))
                HStack {
                    Label("\(t.certas)", systemImage: "checkmark.circle.fill").foregroundStyle(.green)
                    Label("\(t.erradas)", systemImage: "xmark.circle.fill").foregroundStyle(.red)
                    Spacer()
                    Text("\(Int(falta) / 60):\(String(format: "%02d", Int(falta) % 60))").monospacedDigit()
                }
                .font(.headline)
                .onChange(of: falta == 0) { _, acabou in if acabou { terminar() } }
            }
            .padding(.horizontal)
            NotasNaPauta(tons: [p.tom], claves: [p.clave], cores: [corResposta])
                .frame(maxHeight: .infinity)
            Group {
                if let r = resposta {
                    Text(r.certo ? "Certo: \(Nota.nome(p.tom, nomes))" : "Era \(Nota.nome(p.tom, nomes, comOitava: true)); tocaste \(Nota.nome(r.tom, nomes, comOitava: true))")
                        .foregroundStyle(r.certo ? .green : .red)
                } else {
                    Text("Que nota é? Toca-a no piano.").foregroundStyle(.secondary)
                }
            }
            .font(.title3.weight(.semibold))
            TecladoView(layout: .para(de: 36, ate: 84, minimo: 22), premidas: instrumento.premidas, nomes: nomes,
                        aoPremir: { instrumento.tocarNoEcra($0) }, aoLargar: { instrumento.largarNoEcra($0) })
                .frame(height: 100)
            Button("Terminar") { terminar() }.padding(.bottom, 8)
        }
    }

    private var corResposta: Color {
        guard let r = resposta else { return .primary }
        return r.certo ? .green : .red
    }

    private func comecar() {
        var claves = Set<Clave>()
        if sol { claves.insert(.sol) }
        if fa { claves.insert(.fa) }
        let h = Dictionary(historico.map { ($0.tom, (acertos: $0.acertos, erros: $0.erros)) }, uniquingKeysWith: { a, _ in a })
        var t = TreinoLeitura(claves: claves, nivel: nivel, historico: h)
        pergunta = t.proxima(&gerador)
        treino = t
        resposta = nil
        inicio = Date()
        tempos = []
        perguntaEm = CACurrentMediaTime()
        instrumento.ouvinte = { e in receber(e) }
    }

    private func receber(_ e: EventoTecla) {
        guard e.ligada, resposta == nil, var t = treino, let p = pergunta else { return }
        let certo = e.tom == p.tom
        t.registar(p.tom, certo: certo)
        treino = t
        resposta = (e.tom, certo)
        if certo { tempos.append(CACurrentMediaTime() - perguntaEm) }
        Registo.leitura(p.tom, certo: certo, em: contexto)
        DispatchQueue.main.asyncAfter(deadline: .now() + (certo ? 0.35 : 1.3)) {
            guard var t2 = treino else { return }
            pergunta = t2.proxima(&gerador, evitar: p.tom)
            treino = t2
            resposta = nil
            perguntaEm = CACurrentMediaTime()
        }
    }

    private func terminar() {
        instrumento.ouvinte = nil
        treino = nil
        pergunta = nil
    }
}

// MARK: - Acordes

struct AcordesTreinoView: View {
    @Environment(Instrumento.self) private var instrumento
    @AppStorage(Chave.nomes) private var nomes: Nomes = .latinos
    @State private var nivel = 0
    @State private var alvo = Acordes.deTreino[0][0]
    @State private var certos = 0
    @State private var acertou = false
    @State private var ajuda = false

    private var tocado: Acorde? { Acordes.identificar(instrumento.premidas) }

    var body: some View {
        VStack(spacing: 14) {
            Picker("Nível", selection: $nivel) {
                Text("Maiores").tag(0)
                Text("Menores").tag(1)
                Text("Mais maiores").tag(2)
                Text("Sétimas").tag(3)
            }
            .pickerStyle(.segmented)
            .padding(.horizontal)
            .onChange(of: nivel) { _, _ in novo() }
            Spacer()
            Text("Toca").font(.title3).foregroundStyle(.secondary)
            Text(alvo.nome(nomes, bemois: [3, 5, 8, 10].contains(alvo.fundamental)))
                .font(.system(size: 40, weight: .bold, design: .rounded))
                .foregroundStyle(acertou ? .green : .primary)
            Text(alvo.cifra(bemois: [3, 5, 8, 10].contains(alvo.fundamental))).font(.title2).foregroundStyle(.secondary)
            Text(tocado.map { "Estás a tocar: \($0.nome(nomes)) (\($0.cifra()))" } ?? " ")
                .font(.callout).foregroundStyle(.secondary)
            Label("\(certos) certos", systemImage: "checkmark.circle.fill").foregroundStyle(.green)
            Spacer()
            Button(ajuda ? "Esconder as notas" : "Mostrar as notas") { ajuda.toggle() }
            TecladoView(layout: .para(de: 48, ate: 83, minimo: 21), premidas: instrumento.premidas,
                        esperadas: ajuda ? Set(alvo.tons(oitava: 4)) : [], nomes: nomes,
                        aoPremir: { instrumento.tocarNoEcra($0) }, aoLargar: { instrumento.largarNoEcra($0) })
                .frame(height: 110)
        }
        .navigationTitle("Acordes")
        .navigationBarTitleDisplayMode(.inline)
        .onChange(of: instrumento.premidas) { _, _ in verificar() }
    }

    private func verificar() {
        guard !acertou, let t = tocado, t.fundamental == alvo.fundamental, t.tipo == alvo.tipo else { return }
        acertou = true
        certos += 1
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.7) { novo() }
    }

    private func novo() {
        let opcoes = Acordes.deTreino[min(nivel, Acordes.deTreino.count - 1)].filter { $0 != alvo }
        alvo = opcoes.randomElement() ?? alvo
        acertou = false
        ajuda = false
    }
}

// MARK: - Ouvido

struct OuvidoView: View {
    @Environment(Instrumento.self) private var instrumento
    @AppStorage(Chave.nomes) private var nomes: Nomes = .latinos
    @AppStorage(Chave.tocarNoPiano) private var tocarNoPiano = false
    @State private var nivel = 1
    @State private var alvo = 60
    @State private var certos = 0
    @State private var tentativas = 0
    @State private var mensagem = "Carrega em «Ouvir» e encontra a nota."
    @State private var acertou = false

    private var opcoes: [Int] {
        switch nivel {
        case 1: return [60, 62, 64, 65, 67]
        case 2: return Nota.brancas(de: 60, ate: 72)
        default: return Array(60...72)
        }
    }

    var body: some View {
        VStack(spacing: 16) {
            Picker("Nível", selection: $nivel) {
                Text("Dó a Sol").tag(1)
                Text("Uma oitava").tag(2)
                Text("Com as pretas").tag(3)
            }
            .pickerStyle(.segmented)
            .padding(.horizontal)
            .onChange(of: nivel) { _, _ in novo() }
            Spacer()
            Button { tocar() } label: {
                Label("Ouvir", systemImage: "speaker.wave.2.fill").font(.title2.bold()).padding(.horizontal, 24).padding(.vertical, 8)
            }
            .buttonStyle(.borderedProminent)
            Text(mensagem).font(.title3).multilineTextAlignment(.center).foregroundStyle(acertou ? .green : .primary).padding(.horizontal)
            Text("\(certos) certas em \(tentativas)").foregroundStyle(.secondary)
            Spacer()
            TecladoView(layout: .para(de: 60, ate: 72, minimo: 15), premidas: instrumento.premidas,
                        esperadas: acertou ? [alvo] : [], nomes: nomes,
                        aoPremir: { instrumento.tocarNoEcra($0) }, aoLargar: { instrumento.largarNoEcra($0) })
                .frame(height: 110)
        }
        .navigationTitle("Ouvido")
        .navigationBarTitleDisplayMode(.inline)
        .onAppear {
            instrumento.ouvinte = { e in receber(e) }
            novo(tocarJa: false)
        }
        .onDisappear { instrumento.ouvinte = nil }
    }

    private func tocar() {
        let agora = CACurrentMediaTime()
        if tocarNoPiano && instrumento.temSaidaMIDI {
            instrumento.enviarMIDI(.notaLigada(tom: alvo, velocidade: 80, canal: 0), em: nil)
            instrumento.enviarMIDI(.notaDesligada(tom: alvo, canal: 0), em: agora + 1)
        } else {
            instrumento.som.tocar(tom: alvo, velocidade: 90, em: nil)
            instrumento.som.largar(tom: alvo, em: agora + 1)
        }
    }

    private func receber(_ e: EventoTecla) {
        guard e.ligada, !acertou else { return }
        tentativas += 1
        if e.tom == alvo {
            acertou = true
            certos += 1
            mensagem = "Certo! Era \(Nota.nome(alvo, nomes))."
            DispatchQueue.main.asyncAfter(deadline: .now() + 1.2) { novo() }
        } else {
            mensagem = e.tom < alvo ? "Mais agudo (para a direita)." : "Mais grave (para a esquerda)."
        }
    }

    private func novo(tocarJa: Bool = true) {
        alvo = opcoes.filter { $0 != alvo }.randomElement() ?? 60
        acertou = false
        mensagem = "Que nota é esta?"
        if tocarJa { tocar() }
    }
}

// MARK: - Tocar livre

struct LivreView: View {
    @Environment(Instrumento.self) private var instrumento
    @AppStorage(Chave.nomes) private var nomes: Nomes = .latinos

    var body: some View {
        let tons = instrumento.premidas.sorted()
        let acorde = Acordes.identificar(instrumento.premidas)
        GeometryReader { geo in
            VStack(spacing: 10) {
                Text(acorde.map { "\($0.nome(nomes)) · \($0.cifra())" } ?? (tons.isEmpty ? "Toca qualquer coisa" : " "))
                    .font(.title.bold())
                    .padding(.top)
                Text(tons.map { Nota.nome($0, nomes, comOitava: true) }.joined(separator: "  "))
                    .font(.title3.monospaced())
                    .foregroundStyle(.secondary)
                if instrumento.pedal {
                    Label("Pedal", systemImage: "shoeprints.fill").font(.caption).foregroundStyle(.orange)
                }
                NotasNaPauta(tons: tons, claves: [.sol, .fa])
                    .frame(maxHeight: .infinity)
                TecladoView(layout: geo.size.width > 700 ? .para(de: 36, ate: 95, minimo: 35) : .para(de: 48, ate: 83, minimo: 21),
                            premidas: instrumento.premidas, nomes: nomes,
                            aoPremir: { instrumento.tocarNoEcra($0) }, aoLargar: { instrumento.largarNoEcra($0) })
                    .frame(height: 120)
            }
        }
        .navigationTitle("Tocar livre")
        .navigationBarTitleDisplayMode(.inline)
    }
}

// MARK: - Latência

struct CalibrarView: View {
    @Environment(Instrumento.self) private var instrumento
    @AppStorage(Chave.latenciaMs) private var latenciaMs = 0.0
    @State private var cliques: [Double] = []
    @State private var toques: [Double] = []
    @State private var aCorrer = false
    @State private var mensagem: String?

    var body: some View {
        Form {
            Section {
                Text("A app toca 16 cliques. Toca uma tecla do piano em cada clique, o mais certo que conseguires. Com o atraso medido, as tuas notas passam a contar a horas.")
            }
            Section {
                LabeledContent("Ajuste atual", value: "\(Int(latenciaMs.rounded())) ms")
                LabeledContent("Atraso do som do iPhone", value: "\(Int((instrumento.som.latenciaSaida * 1000).rounded())) ms")
                Button(aCorrer ? "A ouvir…" : "Começar") { comecar() }
                    .disabled(aCorrer)
                if let mensagem { Text(mensagem).foregroundStyle(.secondary) }
                Button("Repor a zero", role: .destructive) { latenciaMs = 0 }
            }
        }
        .navigationTitle("Acertar a latência")
        .navigationBarTitleDisplayMode(.inline)
        .onDisappear { instrumento.ouvinte = nil }
    }

    private func comecar() {
        aCorrer = true
        mensagem = nil
        toques = []
        let inicio = CACurrentMediaTime() + 0.6
        let passo = 60.0 / 90
        cliques = (0..<16).map { inicio + Double($0) * passo }
        for (i, c) in cliques.enumerated() { instrumento.som.clique(forte: i % 4 == 0, em: c) }
        instrumento.ouvinte = { e in if e.ligada && !e.doEcra { toques.append(e.tempo) } }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.6 + 16 * passo + 0.5) { acabar() }
    }

    private func acabar() {
        aCorrer = false
        instrumento.ouvinte = nil
        guard let total = Calibracao.latencia(toques: toques, cliques: cliques) else {
            mensagem = "Poucas notas a tempo (\(toques.count)). Tenta outra vez, com o piano ligado."
            return
        }
        latenciaMs = (total - instrumento.som.latenciaSaida * 1000).rounded()
        mensagem = "Atraso medido: \(Int(total.rounded())) ms. Ajuste guardado: \(Int(latenciaMs)) ms."
    }
}
