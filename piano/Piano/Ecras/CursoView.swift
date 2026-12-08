import SwiftUI
import SwiftData
import PianoCore

struct CursoView: View {
    @Query private var progressos: [Progresso]
    @AppStorage(Chave.desbloquearTudo) private var desbloquearTudo = false

    private var mapa: [String: ProgressoItem] {
        Dictionary(progressos.map { ($0.referencia, $0.item) }, uniquingKeysWith: { a, b in a.estrelas >= b.estrelas ? a : b })
    }

    var body: some View {
        NavigationStack {
            List {
                Section {
                    let feitas = Curso.licoes.filter { (mapa[$0.id]?.estrelas ?? 0) > 0 }.count
                    VStack(alignment: .leading, spacing: 6) {
                        Text("\(feitas) de \(Curso.licoes.count) lições").font(.headline)
                        ProgressView(value: Double(feitas), total: Double(Curso.licoes.count))
                    }
                    .padding(.vertical, 4)
                }
                ForEach(Curso.unidades) { u in
                    Section {
                        ForEach(u.licoes) { l in
                            let aberta = PlanoDoDia.desbloqueada(l, progresso: mapa, tudo: desbloquearTudo)
                            NavigationLink(value: l) {
                                HStack(spacing: 12) {
                                    Text(l.id).font(.caption.monospacedDigit()).foregroundStyle(.secondary).frame(width: 28, alignment: .leading)
                                    VStack(alignment: .leading, spacing: 2) {
                                        Text(l.titulo)
                                        Text("\(l.modo.nome) · \(l.maos.descricao)").font(.caption).foregroundStyle(.secondary)
                                    }
                                    Spacer()
                                    if aberta {
                                        Estrelas(n: mapa[l.id]?.estrelas ?? 0)
                                    } else {
                                        Image(systemName: "lock.fill").foregroundStyle(.tertiary)
                                    }
                                }
                            }
                            .disabled(!aberta)
                        }
                    } header: {
                        VStack(alignment: .leading, spacing: 2) {
                            Text(u.titulo)
                            Text(u.resumo).font(.caption).textCase(nil)
                        }
                    }
                }
            }
            .navigationTitle("Curso")
            .navigationDestination(for: Licao.self) { l in LicaoView(licao: l) }
        }
    }
}

struct LicaoView: View {
    let licao: Licao
    @Query private var progressos: [Progresso]
    @State private var config: ConfigTocar?

    private var peca: Peca? { Repertorio.peca(licao.pecaId) }
    private var estrelas: Int { progressos.filter { $0.referencia == licao.id }.map(\.estrelas).max() ?? 0 }

    var body: some View {
        List {
            Section {
                VStack(alignment: .leading, spacing: 12) {
                    Estrelas(n: estrelas, tamanho: 22)
                    Text(licao.texto).font(.body)
                    if let nota = peca?.nota { Text(nota).font(.callout).foregroundStyle(.secondary) }
                }
                .padding(.vertical, 6)
            }
            if let peca {
                Section("A peça") {
                    LabeledContent("Peça", value: peca.titulo)
                    LabeledContent("Mãos", value: licao.maos.descricao)
                    LabeledContent("Modo", value: licao.modo.nome)
                    LabeledContent("Andamento", value: "\(Int((peca.bpm * licao.andamento).rounded())) por minuto")
                    LabeledContent("Compassos", value: "\(peca.numeroDeCompassos) em \(peca.compasso.texto)")
                }
                Section {
                    Button {
                        config = ConfigTocar.de(licao, peca: peca)
                    } label: {
                        Label("Começar", systemImage: "play.fill").font(.headline).frame(maxWidth: .infinity)
                    }
                    .buttonStyle(.borderedProminent)
                    .listRowBackground(Color.clear)
                    Button {
                        var c = ConfigTocar.de(licao, peca: peca)
                        c.modo = licao.modo == .aprender ? .tocar : .aprender
                        config = c
                    } label: {
                        Label(licao.modo == .aprender ? "Ao ritmo (modo Tocar)" : "Sem pressa (modo Aprender)",
                              systemImage: licao.modo == .aprender ? "metronome" : "tortoise")
                            .frame(maxWidth: .infinity)
                    }
                    .listRowBackground(Color.clear)
                }
            }
        }
        .navigationTitle(licao.titulo)
        .navigationBarTitleDisplayMode(.inline)
        .fullScreenCover(item: $config) { c in TocarView(config: c) }
    }
}
