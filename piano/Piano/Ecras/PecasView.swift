import SwiftUI
import SwiftData
import Charts
import UniformTypeIdentifiers
import PianoCore

/// A biblioteca: as peças com capa, pesquisa e filtros, as tuas importadas e a leitura à primeira vista.
struct PecasView: View {
    @Environment(\.modelContext) private var contexto
    @Query(sort: \PecaGuardada.criada, order: .reverse) private var importadas: [PecaGuardada]
    @Query private var progressos: [Progresso]
    @AppStorage(Chave.favoritas) private var favoritasTexto = ""
    @State private var mostrarImportar = false
    @State private var erro: String?
    @State private var pesquisa = ""
    @State private var filtro: Filtro = .todas
    @State private var leitura = false
    @State private var config: ConfigTocar?

    enum Filtro: Hashable {
        case todas, favoritas, minhas, nivel(Int)

        var nome: String {
            switch self {
            case .todas: return "Todas"
            case .favoritas: return "Favoritas"
            case .minhas: return "As minhas"
            case let .nivel(n): return "Nível \(n)"
            }
        }
    }

    private var favoritas: Set<String> { Set(favoritasTexto.split(separator: ",").map(String.init)) }

    private func estrelas(_ id: String) -> Int { progressos.filter { $0.referencia == id }.map(\.estrelas).max() ?? 0 }

    private var minhas: [Peca] { importadas.compactMap(\.peca) }

    private var lista: [Peca] {
        var base: [Peca]
        switch filtro {
        case .todas: base = minhas + Repertorio.biblioteca
        case .favoritas: base = (minhas + Repertorio.biblioteca).filter { favoritas.contains($0.id) }
        case .minhas: base = minhas
        case let .nivel(n): base = Repertorio.biblioteca.filter { $0.nivel == n }
        }
        let p = pesquisa.trimmingCharacters(in: .whitespaces).folding(options: [.diacriticInsensitive, .caseInsensitive], locale: nil)
        guard !p.isEmpty else { return base }
        return base.filter {
            ($0.titulo + " " + $0.autor).folding(options: [.diacriticInsensitive, .caseInsensitive], locale: nil).contains(p)
        }
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    filtros
                    if filtro == .todas && pesquisa.isEmpty { bannerLeitura }
                    if lista.isEmpty {
                        vazio
                    } else {
                        LazyVGrid(columns: [GridItem(.adaptive(minimum: 158), spacing: 14)], spacing: 14) {
                            ForEach(lista) { p in
                                NavigationLink(value: p) {
                                    CartaoPeca(peca: p, estrelas: estrelas(p.id), favorita: favoritas.contains(p.id)) { alternarFavorita(p.id) }
                                }
                                .buttonStyle(.plain)
                                .contextMenu {
                                    Button { alternarFavorita(p.id) } label: {
                                        Label(favoritas.contains(p.id) ? "Tirar das favoritas" : "Favorita", systemImage: "heart")
                                    }
                                    if let g = importadas.first(where: { $0.pecaId == p.id }) {
                                        Button(role: .destructive) { contexto.delete(g); try? contexto.save() } label: {
                                            Label("Apagar", systemImage: "trash")
                                        }
                                    }
                                }
                            }
                        }
                    }
                    if filtro == .todas && pesquisa.isEmpty {
                        TituloSeccao(texto: "Escalas")
                        ScrollView(.horizontal, showsIndicators: false) {
                            HStack(spacing: 12) {
                                ForEach(Escalas.todas) { e in
                                    let p = Escalas.peca(e)
                                    NavigationLink(value: p) {
                                        VStack(alignment: .leading, spacing: 6) {
                                            Image(systemName: "stairs").font(.title3.weight(.bold)).foregroundStyle(.white)
                                            Text(e.nome).font(.arredondada(.subheadline, .bold)).foregroundStyle(.white)
                                        }
                                        .padding(14)
                                        .frame(width: 150, height: 86, alignment: .bottomLeading)
                                        .background(Tema.gradiente(para: e.id), in: RoundedRectangle(cornerRadius: 18, style: .continuous))
                                    }
                                    .buttonStyle(.plain)
                                }
                            }
                            .padding(.horizontal, 2)
                        }
                    }
                }
                .padding(16)
            }
            .background(Color(uiColor: .systemGroupedBackground))
            .navigationTitle("Peças")
            .searchable(text: $pesquisa, prompt: "Procurar peça ou compositor")
            .navigationDestination(for: Peca.self) { p in PecaView(peca: p) }
            .toolbar {
                Button { mostrarImportar = true } label: { Label("Importar MIDI", systemImage: "square.and.arrow.down") }
            }
            .fileImporter(isPresented: $mostrarImportar, allowedContentTypes: [.midi], allowsMultipleSelection: true) { resultado in
                switch resultado {
                case let .success(urls): urls.forEach { importarFicheiro($0) }
                case let .failure(e): erro = e.localizedDescription
                }
            }
            .alert("Não deu para importar", isPresented: Binding(get: { erro != nil }, set: { if !$0 { erro = nil } })) {
                Button("OK", role: .cancel) {}
            } message: {
                Text(erro ?? "")
            }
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

    private var filtros: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                ForEach([Filtro.todas, .favoritas, .minhas] + (1...5).map { Filtro.nivel($0) }, id: \.self) { f in
                    Button {
                        Toque.selecao()
                        filtro = f
                    } label: {
                        Text(f.nome)
                            .font(.arredondada(.subheadline, .semibold))
                            .padding(.horizontal, 14)
                            .padding(.vertical, 8)
                            .foregroundStyle(filtro == f ? .white : .primary)
                            .background(filtro == f ? AnyShapeStyle(Tema.gradiente(0)) : AnyShapeStyle(Color(uiColor: .secondarySystemGroupedBackground)),
                                        in: Capsule())
                    }
                    .buttonStyle(.plain)
                }
            }
        }
    }

    private var bannerLeitura: some View {
        Button { leitura = true } label: {
            HStack(spacing: 14) {
                Image(systemName: "sparkles")
                    .font(.title2.weight(.bold))
                    .foregroundStyle(.white)
                    .frame(width: 52, height: 52)
                    .background(.white.opacity(0.2), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
                VStack(alignment: .leading, spacing: 3) {
                    Text("Leitura à primeira vista").font(.arredondada(.headline, .bold)).foregroundStyle(.white)
                    Text("Uma melodia nova, feita agora, para ler e tocar.").font(.subheadline).foregroundStyle(.white.opacity(0.85))
                }
                Spacer()
                Image(systemName: "chevron.right").foregroundStyle(.white.opacity(0.8))
            }
            .padding(16)
            .background(Tema.gradiente(3), in: RoundedRectangle(cornerRadius: 22, style: .continuous))
        }
        .buttonStyle(.plain)
    }

    private var vazio: some View {
        VStack(spacing: 10) {
            Image(systemName: filtro == .minhas ? "square.and.arrow.down" : "music.note").font(.largeTitle).foregroundStyle(.secondary)
            Text(filtro == .minhas ? "Importa um ficheiro MIDI (.mid): a app separa as mãos e faz a partitura."
                                   : filtro == .favoritas ? "Toca no coração de uma peça para a guardar aqui." : "Nada encontrado.")
                .multilineTextAlignment(.center).foregroundStyle(.secondary)
            if filtro == .minhas {
                Button("Importar MIDI") { mostrarImportar = true }.buttonStyle(BotaoSecundario()).frame(maxWidth: 220)
            }
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 40)
    }

    private func alternarFavorita(_ id: String) {
        Toque.leve()
        var f = favoritas
        if f.contains(id) { f.remove(id) } else { f.insert(id) }
        favoritasTexto = f.sorted().joined(separator: ",")
    }

    private func importarFicheiro(_ url: URL) {
        let acesso = url.startAccessingSecurityScopedResource()
        defer { if acesso { url.stopAccessingSecurityScopedResource() } }
        do {
            let dados = try Data(contentsOf: url)
            let titulo = url.deletingPathExtension().lastPathComponent
            let peca = try ArquivoMIDI.ler(dados, id: "midi-\(UUID().uuidString.prefix(8))", titulo: titulo)
            contexto.insert(PecaGuardada(peca: peca))
            try? contexto.save()
            Toque.sucesso()
            filtro = .minhas
        } catch let e as ArquivoMIDI.Erro {
            erro = e.description
        } catch {
            erro = error.localizedDescription
        }
    }
}

/// A capa de uma peça na biblioteca.
struct CartaoPeca: View {
    let peca: Peca
    let estrelas: Int
    let favorita: Bool
    var alternarFavorita: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            ZStack(alignment: .topTrailing) {
                Tema.gradiente(para: peca.titulo)
                    .overlay(alignment: .bottomLeading) {
                        Text(iniciais)
                            .font(.system(size: 44, weight: .heavy, design: .serif))
                            .foregroundStyle(.white.opacity(0.9))
                            .padding(12)
                    }
                    .overlay(alignment: .topLeading) {
                        Image(systemName: "music.note")
                            .font(.system(size: 70, weight: .bold))
                            .foregroundStyle(.white.opacity(0.12))
                            .offset(x: 70, y: -6)
                    }
                Button(action: alternarFavorita) {
                    Image(systemName: favorita ? "heart.fill" : "heart")
                        .font(.headline)
                        .foregroundStyle(.white)
                        .padding(10)
                }
                .accessibilityLabel(favorita ? "Tirar das favoritas" : "Favorita")
            }
            .frame(height: 104)
            .clipped()
            VStack(alignment: .leading, spacing: 4) {
                Text(peca.titulo).font(.arredondada(.subheadline, .bold)).lineLimit(2).multilineTextAlignment(.leading)
                Text(peca.autor).font(.caption).foregroundStyle(.secondary).lineLimit(1)
                HStack {
                    NivelPontos(nivel: peca.nivel)
                    Spacer()
                    if estrelas > 0 { Estrelas(n: estrelas, tamanho: 10) }
                }
            }
            .padding(12)
            .frame(maxWidth: .infinity, minHeight: 88, alignment: .topLeading)
            .background(Color(uiColor: .secondarySystemGroupedBackground))
        }
        .clipShape(RoundedRectangle(cornerRadius: 20, style: .continuous))
        .shadow(color: .black.opacity(0.07), radius: 10, y: 4)
    }

    private var iniciais: String {
        let palavras = peca.titulo.split(separator: " ").filter { $0.count > 2 }
        return String(palavras.prefix(2).compactMap(\.first)).uppercased()
    }
}

/// O nível em cinco pontos.
struct NivelPontos: View {
    let nivel: Int

    var body: some View {
        HStack(spacing: 3) {
            ForEach(1...5, id: \.self) { i in
                Circle().fill(i <= nivel ? Tema.azul : Color.secondary.opacity(0.25)).frame(width: 6, height: 6)
            }
        }
        .accessibilityLabel("Nível \(nivel) de 5")
    }
}

/// Escolher o nível da leitura à primeira vista.
struct EscolherLeituraView: View {
    var escolher: (Int) -> Void

    var body: some View {
        NavigationStack {
            List(LeituraAPrimeiraVista.niveis, id: \.self) { n in
                Button { escolher(n) } label: {
                    HStack(spacing: 14) {
                        Text("\(n)").font(.arredondada(.title3, .heavy)).foregroundStyle(.white)
                            .frame(width: 40, height: 40).background(Tema.gradiente(n), in: Circle())
                        VStack(alignment: .leading) {
                            Text("Nível \(n)").font(.arredondada(.headline, .bold))
                            Text(LeituraAPrimeiraVista.descricao(n)).font(.caption).foregroundStyle(.secondary)
                        }
                    }
                }
                .foregroundStyle(.primary)
            }
            .navigationTitle("Leitura à primeira vista")
            .navigationBarTitleDisplayMode(.inline)
        }
    }
}

/// Uma peça: a capa, a partitura do início, como tocar e as tentativas.
struct PecaView: View {
    let peca: Peca
    @Query private var tentativas: [Tentativa]
    @State private var modo: Modo = .aprender
    @State private var maos: Set<Mao>
    @State private var andamento = 1.0
    @State private var config: ConfigTocar?
    @State private var previa: Sessao

    init(peca: Peca) {
        self.peca = peca
        _maos = State(initialValue: peca.maos)
        let id = peca.id
        _tentativas = Query(filter: #Predicate<Tentativa> { $0.pecaId == id }, sort: \Tentativa.data, order: .reverse)
        _previa = State(initialValue: Sessao(config: ConfigTocar.de(peca), metronomo: false, acompanhamento: false,
                                             tocarNoPiano: false, latencia: 0, rigor: 1))
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                VStack(alignment: .leading, spacing: 6) {
                    Text(peca.titulo).font(.arredondada(.largeTitle, .bold)).foregroundStyle(.white)
                    Text(peca.autor).font(.headline).foregroundStyle(.white.opacity(0.85))
                    HStack(spacing: 8) {
                        Etiqueta(texto: "Nível \(peca.nivel)", cor: .white)
                        Etiqueta(texto: peca.compasso.texto, cor: .white)
                        Etiqueta(texto: Pauta.nomeTonalidade(peca.armacao), cor: .white)
                        Etiqueta(texto: "\(peca.numeroDeCompassos) compassos", cor: .white)
                    }
                    .padding(.top, 4)
                }
                .padding(20)
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(Tema.gradiente(para: peca.titulo), in: RoundedRectangle(cornerRadius: 26, style: .continuous))

                PautaView(sessao: previa, batida: 0, mostrarNomes: false)
                    .frame(height: peca.maos.count == 2 ? 190 : 120)
                    .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
                    .allowsHitTesting(false)

                if let nota = peca.nota { Text(nota).font(.callout).foregroundStyle(.secondary) }

                VStack(alignment: .leading, spacing: 14) {
                    Picker("Modo", selection: $modo) {
                        ForEach(Modo.allCases, id: \.self) { Text($0.nome).tag($0) }
                    }
                    .pickerStyle(.segmented)
                    Text(modo.descricao).font(.caption).foregroundStyle(.secondary)
                    if peca.maos.count == 2 {
                        Picker("Mãos", selection: $maos) {
                            Text("Duas mãos").tag(Set<Mao>([.direita, .esquerda]))
                            Text("Direita").tag(Set<Mao>([.direita]))
                            Text("Esquerda").tag(Set<Mao>([.esquerda]))
                        }
                        .pickerStyle(.segmented)
                    }
                    VStack(alignment: .leading, spacing: 4) {
                        Text("Andamento: \(Int((andamento * 100).rounded()))% · \(Int((peca.bpm * andamento).rounded())) por minuto")
                            .font(.subheadline)
                        Slider(value: $andamento, in: 0.4...1.3, step: 0.05)
                    }
                    Button {
                        Toque.leve()
                        config = ConfigTocar.de(peca, modo: modo, maos: maos, andamento: andamento)
                    } label: { Label("Tocar", systemImage: "play.fill") }
                        .buttonStyle(BotaoPrincipal(gradiente: Tema.gradiente(para: peca.titulo)))
                }
                .cartao()

                if tentativas.count >= 2 {
                    TituloSeccao(texto: "A tua evolução")
                    Chart(Array(tentativas.prefix(20).reversed().enumerated()), id: \.offset) { item in
                        LineMark(x: .value("Tentativa", item.offset + 1), y: .value("Pontos", item.element.pontuacao))
                            .interpolationMethod(.catmullRom)
                            .foregroundStyle(Tema.azul)
                        PointMark(x: .value("Tentativa", item.offset + 1), y: .value("Pontos", item.element.pontuacao))
                            .foregroundStyle(item.element.modoTocar == .tocar ? Tema.azul : Tema.verde)
                    }
                    .chartYScale(domain: 0...100)
                    .frame(height: 150)
                    .cartao()
                }
                if !tentativas.isEmpty {
                    TituloSeccao(texto: "As tuas tentativas")
                    VStack(spacing: 0) {
                        ForEach(tentativas.prefix(6)) { t in
                            HStack {
                                VStack(alignment: .leading, spacing: 2) {
                                    Text("\(t.modoTocar.nome) · \(Int((t.andamento * 100).rounded()))% · \(t.pontuacao) pontos")
                                        .font(.subheadline.weight(.semibold))
                                    Text(t.data.formatted(date: .abbreviated, time: .shortened)).font(.caption).foregroundStyle(.secondary)
                                }
                                Spacer()
                                Estrelas(n: t.estrelas)
                            }
                            .padding(.vertical, 8)
                            if t.id != tentativas.prefix(6).last?.id { Divider() }
                        }
                    }
                    .cartao(14)
                }
            }
            .padding(16)
        }
        .background(Color(uiColor: .systemGroupedBackground))
        .navigationBarTitleDisplayMode(.inline)
        .fullScreenCover(item: $config) { c in TocarView(config: c) }
    }
}
