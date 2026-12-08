import SwiftUI
import SwiftData
import UniformTypeIdentifiers
import PianoCore

struct PecasView: View {
    @Environment(\.modelContext) private var contexto
    @Query(sort: \PecaGuardada.criada, order: .reverse) private var importadas: [PecaGuardada]
    @Query private var progressos: [Progresso]
    @State private var mostrarImportar = false
    @State private var erro: String?

    private func estrelas(_ id: String) -> Int {
        progressos.filter { $0.referencia == id }.map(\.estrelas).max() ?? 0
    }

    var body: some View {
        NavigationStack {
            List {
                Section {
                    if importadas.isEmpty {
                        Button { mostrarImportar = true } label: {
                            Label("Importar um ficheiro MIDI (.mid)", systemImage: "square.and.arrow.down")
                        }
                        Text("Qualquer música em MIDI passa a ser uma peça: a app separa as mãos, mostra a pauta e avalia como tocas.")
                            .font(.caption).foregroundStyle(.secondary)
                    }
                    ForEach(importadas) { g in
                        if let p = g.peca {
                            NavigationLink(value: p) { linha(p) }
                        }
                    }
                    .onDelete { posicoes in
                        for i in posicoes { contexto.delete(importadas[i]) }
                        try? contexto.save()
                    }
                } header: {
                    Text("As tuas peças")
                }
                ForEach(1...5, id: \.self) { nivel in
                    let pecas = Repertorio.biblioteca.filter { $0.nivel == nivel }
                    if !pecas.isEmpty {
                        Section("Nível \(nivel)") {
                            ForEach(pecas) { p in NavigationLink(value: p) { linha(p) } }
                        }
                    }
                }
                Section("Escalas") {
                    ForEach(Escalas.todas) { e in
                        let p = Escalas.peca(e)
                        NavigationLink(value: p) { linha(p) }
                    }
                }
            }
            .navigationTitle("Peças")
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
        }
    }

    private func linha(_ p: Peca) -> some View {
        HStack {
            VStack(alignment: .leading, spacing: 2) {
                Text(p.titulo)
                Text(p.descricaoCurta).font(.caption).foregroundStyle(.secondary)
            }
            Spacer()
            Estrelas(n: estrelas(p.id))
        }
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
        } catch let e as ArquivoMIDI.Erro {
            erro = e.description
        } catch {
            erro = error.localizedDescription
        }
    }
}

struct PecaView: View {
    let peca: Peca
    @Query private var tentativas: [Tentativa]
    @State private var modo: Modo = .aprender
    @State private var maos: Set<Mao>
    @State private var andamento = 1.0
    @State private var config: ConfigTocar?

    init(peca: Peca) {
        self.peca = peca
        _maos = State(initialValue: peca.maos)
        let id = peca.id
        _tentativas = Query(filter: #Predicate<Tentativa> { $0.pecaId == id }, sort: \Tentativa.data, order: .reverse)
    }

    var body: some View {
        Form {
            Section {
                LabeledContent("Autor", value: peca.autor)
                LabeledContent("Compasso", value: peca.compasso.texto)
                LabeledContent("Tonalidade", value: Pauta.nomeTonalidade(peca.armacao))
                LabeledContent("Compassos", value: "\(peca.numeroDeCompassos)")
                LabeledContent("Notas", value: "\(peca.notas.count)")
                if let nota = peca.nota { Text(nota).font(.callout).foregroundStyle(.secondary) }
            }
            Section("Como tocar") {
                Picker("Modo", selection: $modo) {
                    ForEach(Modo.allCases, id: \.self) { Text($0.nome).tag($0) }
                }
                .pickerStyle(.segmented)
                Text(modo.descricao).font(.caption).foregroundStyle(.secondary)
                if peca.maos.count == 2 {
                    Picker("Mãos", selection: $maos) {
                        Text("Duas mãos").tag(Set<Mao>([.direita, .esquerda]))
                        Text("Mão direita").tag(Set<Mao>([.direita]))
                        Text("Mão esquerda").tag(Set<Mao>([.esquerda]))
                    }
                }
                VStack(alignment: .leading) {
                    Text("Andamento: \(Int((andamento * 100).rounded()))% (\(Int((peca.bpm * andamento).rounded())) por minuto)")
                    Slider(value: $andamento, in: 0.4...1.3, step: 0.05)
                }
            }
            Section {
                Button {
                    config = ConfigTocar.de(peca, modo: modo, maos: maos, andamento: andamento)
                } label: {
                    Label("Tocar", systemImage: "play.fill").font(.headline).frame(maxWidth: .infinity)
                }
                .buttonStyle(.borderedProminent)
                .listRowBackground(Color.clear)
            }
            if !tentativas.isEmpty {
                Section("As tuas tentativas") {
                    ForEach(tentativas.prefix(8)) { t in
                        HStack {
                            VStack(alignment: .leading) {
                                Text("\(t.modoTocar.nome) · \(Int((t.andamento * 100).rounded()))% · \(t.pontuacao) pontos")
                                Text(t.data.formatted(date: .abbreviated, time: .shortened)).font(.caption).foregroundStyle(.secondary)
                            }
                            Spacer()
                            Estrelas(n: t.estrelas)
                        }
                    }
                }
            }
        }
        .navigationTitle(peca.titulo)
        .navigationBarTitleDisplayMode(.inline)
        .fullScreenCover(item: $config) { c in TocarView(config: c) }
    }
}
