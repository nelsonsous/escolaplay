import SwiftUI
import SwiftData
import PianoCore

/// O curso como um mapa: cada unidade com o seu caminho de lições.
struct CursoView: View {
    @Query private var progressos: [Progresso]
    @AppStorage(Chave.desbloquearTudo) private var desbloquearTudo = false
    @State private var aberta: Licao?

    private var mapa: [String: ProgressoItem] {
        Dictionary(progressos.map { ($0.referencia, $0.item) }, uniquingKeysWith: { a, b in a.estrelas >= b.estrelas ? a : b })
    }

    var body: some View {
        let m = mapa
        let proxima = PlanoDoDia.proxima(progresso: m, tudo: desbloquearTudo)
        NavigationStack {
            ScrollViewReader { leitor in
                ScrollView {
                    VStack(spacing: 26) {
                        resumo(m)
                        ForEach(Array(Curso.unidades.enumerated()), id: \.element.id) { i, u in
                            VStack(spacing: 14) {
                                BannerUnidade(unidade: u, indice: i, mapa: m)
                                CaminhoLicoes(unidade: u, indice: i, mapa: m, proxima: proxima, tudo: desbloquearTudo) { l in
                                    Toque.leve()
                                    aberta = l
                                }
                            }
                            .id(u.id)
                        }
                    }
                    .padding(.horizontal, 16)
                    .padding(.bottom, 30)
                }
                .onAppear {
                    if let p = proxima, let u = Curso.unidade(da: p) { leitor.scrollTo(u.id, anchor: .top) }
                }
            }
            .background(Color(uiColor: .systemGroupedBackground))
            .navigationTitle("Curso")
            .fullScreenCover(item: $aberta) { l in LicaoView(licao: l) }
        }
    }

    private func resumo(_ m: [String: ProgressoItem]) -> some View {
        let feitas = Curso.licoes.filter { (m[$0.id]?.estrelas ?? 0) > 0 }.count
        let estrelas = Curso.licoes.reduce(0) { $0 + (m[$1.id]?.estrelas ?? 0) }
        return HStack(spacing: 16) {
            ZStack {
                Anel(valor: Double(feitas) / Double(max(Curso.licoes.count, 1)), espessura: 9)
                Text("\(Int((Double(feitas) / Double(max(Curso.licoes.count, 1)) * 100).rounded()))%")
                    .font(.arredondada(.headline, .bold))
            }
            .frame(width: 66, height: 66)
            VStack(alignment: .leading, spacing: 4) {
                Text("\(feitas) de \(Curso.licoes.count) lições").font(.arredondada(.headline, .bold))
                Label("\(estrelas) de \(Curso.licoes.count * 3) estrelas", systemImage: "star.fill")
                    .font(.subheadline).foregroundStyle(.secondary)
            }
            Spacer()
        }
        .cartao()
        .padding(.top, 8)
    }
}

/// O cabeçalho de uma unidade, com o seu gradiente.
struct BannerUnidade: View {
    let unidade: Unidade
    let indice: Int
    let mapa: [String: ProgressoItem]

    var body: some View {
        let feitas = unidade.licoes.filter { (mapa[$0.id]?.estrelas ?? 0) > 0 }.count
        VStack(alignment: .leading, spacing: 8) {
            Text("Unidade \(indice + 1)").font(.arredondada(.caption, .bold)).textCase(.uppercase).foregroundStyle(.white.opacity(0.8))
            Text(unidade.titulo).font(.arredondada(.title2, .bold)).foregroundStyle(.white)
            Text(unidade.resumo).font(.subheadline).foregroundStyle(.white.opacity(0.85))
            HStack {
                ProgressView(value: Double(feitas), total: Double(max(unidade.licoes.count, 1)))
                    .tint(.white)
                Text("\(feitas)/\(unidade.licoes.count)").font(.arredondada(.caption, .bold).monospacedDigit()).foregroundStyle(.white)
            }
        }
        .padding(18)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Tema.gradiente(indice), in: RoundedRectangle(cornerRadius: 24, style: .continuous))
        .shadow(color: Tema.pares[indice % Tema.pares.count].0.opacity(0.35), radius: 12, y: 6)
    }
}

/// As lições de uma unidade em ziguezague, ligadas por um caminho.
struct CaminhoLicoes: View {
    let unidade: Unidade
    let indice: Int
    let mapa: [String: ProgressoItem]
    let proxima: Licao?
    let tudo: Bool
    var abrir: (Licao) -> Void

    private let altura: CGFloat = 112
    private let deslocamentos: [CGFloat] = [0, 0.55, 0.8, 0.55, 0, -0.55, -0.8, -0.55]

    var body: some View {
        GeometryReader { geo in
            let pontos = unidade.licoes.indices.map { i in
                CGPoint(x: geo.size.width / 2 + deslocamentos[i % deslocamentos.count] * min(110, geo.size.width * 0.28),
                        y: altura * (CGFloat(i) + 0.42))
            }
            ZStack {
                Path { p in
                    guard let primeiro = pontos.first else { return }
                    p.move(to: primeiro)
                    for (a, b) in zip(pontos, pontos.dropFirst()) {
                        let meio = (a.y + b.y) / 2
                        p.addCurve(to: b, control1: CGPoint(x: a.x, y: meio), control2: CGPoint(x: b.x, y: meio))
                    }
                }
                .stroke(Color.secondary.opacity(0.25), style: StrokeStyle(lineWidth: 6, lineCap: .round, dash: [2, 12]))
                ForEach(Array(unidade.licoes.enumerated()), id: \.element.id) { i, l in
                    NoLicao(licao: l, indice: indice, estrelas: mapa[l.id]?.estrelas ?? 0,
                            atual: proxima?.id == l.id,
                            aberta: PlanoDoDia.desbloqueada(l, progresso: mapa, tudo: tudo))
                        .position(pontos[i])
                        .onTapGesture { if PlanoDoDia.desbloqueada(l, progresso: mapa, tudo: tudo) { abrir(l) } else { Toque.erro() } }
                }
            }
        }
        .frame(height: altura * CGFloat(unidade.licoes.count))
    }
}

/// Um nó do caminho: feito (com estrelas), o atual (a pulsar) ou fechado.
struct NoLicao: View {
    let licao: Licao
    let indice: Int
    let estrelas: Int
    let atual: Bool
    let aberta: Bool
    @State private var pulsar = false

    var body: some View {
        VStack(spacing: 6) {
            ZStack {
                if atual {
                    Circle()
                        .stroke(Tema.pares[indice % Tema.pares.count].0.opacity(0.5), lineWidth: 4)
                        .frame(width: 84, height: 84)
                        .scaleEffect(pulsar ? 1.12 : 0.95)
                        .opacity(pulsar ? 0.2 : 0.9)
                        .animation(.easeInOut(duration: 1.1).repeatForever(autoreverses: true), value: pulsar)
                        .onAppear { pulsar = true }
                }
                Circle()
                    .fill(aberta ? AnyShapeStyle(Tema.gradiente(indice)) : AnyShapeStyle(Color.secondary.opacity(0.2)))
                    .frame(width: 66, height: 66)
                    .shadow(color: aberta ? Tema.pares[indice % Tema.pares.count].0.opacity(0.4) : .clear, radius: 8, y: 4)
                Image(systemName: icone)
                    .font(.system(size: 24, weight: .bold))
                    .foregroundStyle(aberta ? .white : .secondary)
            }
            .frame(width: 84, height: 84)
            if estrelas > 0 { Estrelas(n: estrelas, tamanho: 11) }
            Text(licao.titulo)
                .font(.arredondada(.caption, .semibold))
                .multilineTextAlignment(.center)
                .lineLimit(2)
                .frame(width: 120)
                .foregroundStyle(aberta ? .primary : .secondary)
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Lição \(licao.id), \(licao.titulo)\(aberta ? "" : ", fechada")\(estrelas > 0 ? ", \(estrelas) estrelas" : "")")
        .accessibilityAddTraits(.isButton)
    }

    private var icone: String {
        if !aberta { return "lock.fill" }
        if estrelas == 3 { return "checkmark" }
        return licao.modo == .tocar ? "metronome.fill" : "music.note"
    }
}

/// Uma lição, passo a passo: explicar, ler e tocar.
struct LicaoView: View {
    @Environment(\.dismiss) private var fechar
    @Query private var progressos: [Progresso]
    @State private var licao: Licao
    @State private var passo = 0
    @State private var tocar: ConfigTocar?

    init(licao: Licao) {
        _licao = State(initialValue: licao)
    }

    private var passos: [PassoLicao] { licao.passos }
    private var indiceUnidade: Int { Curso.unidade(da: licao).flatMap { u in Curso.unidades.firstIndex { $0.id == u.id } } ?? 0 }
    private var estrelas: Int { progressos.filter { $0.referencia == licao.id }.map(\.estrelas).max() ?? 0 }

    var body: some View {
        VStack(spacing: 0) {
            HStack(spacing: 14) {
                Button { fechar() } label: { Image(systemName: "xmark") }
                    .buttonStyle(BotaoRedondo(tamanho: 34, fundo: Color.secondary.opacity(0.15)))
                    .foregroundStyle(.primary)
                    .accessibilityLabel("Fechar")
                HStack(spacing: 5) {
                    ForEach(passos.indices, id: \.self) { i in
                        Capsule()
                            .fill(i <= passo ? AnyShapeStyle(Tema.gradiente(indiceUnidade)) : AnyShapeStyle(Color.secondary.opacity(0.2)))
                            .frame(height: 7)
                    }
                }
                .animation(.spring(response: 0.4), value: passo)
                Text("Lição \(licao.id)").font(.arredondada(.caption, .bold)).foregroundStyle(.secondary)
            }
            .padding()
            Group {
                switch passos[min(passo, passos.count - 1)] {
                case let .explicar(titulo, texto, ilustracao):
                    PassoExplicar(titulo: titulo, texto: texto, ilustracao: ilustracao, continuar: avancar)
                        .id("\(licao.id)-\(passo)")
                case let .ler(titulo, tons, clave):
                    PassoLer(titulo: titulo, tons: tons, clave: clave, continuar: avancar)
                        .id("\(licao.id)-\(passo)")
                case .tocar:
                    PassoTocar(licao: licao, indiceUnidade: indiceUnidade, estrelas: estrelas) { modo in
                        if var c = ConfigTocar.de(licao) {
                            if let modo { c.modo = modo }
                            tocar = c
                        }
                    }
                }
            }
            .transition(.asymmetric(insertion: .move(edge: .trailing).combined(with: .opacity), removal: .opacity))
        }
        .background(Color(uiColor: .systemGroupedBackground))
        .fullScreenCover(item: $tocar) { c in
            TocarView(config: c) { proxima in
                // a lição seguinte começa nos seus passos
                licao = proxima
                passo = 0
            }
        }
    }

    private func avancar() {
        Toque.leve()
        withAnimation(.spring(response: 0.45, dampingFraction: 0.85)) { passo = min(passo + 1, passos.count - 1) }
    }
}

/// Explicar: o texto e a ilustração (teclado com os dedos, ou notas na pauta).
struct PassoExplicar: View {
    @Environment(Instrumento.self) private var instrumento
    @AppStorage(Chave.nomes) private var nomes: Nomes = .latinos
    let titulo: String
    let texto: String
    let ilustracao: Ilustracao
    var continuar: () -> Void

    var body: some View {
        VStack(spacing: 22) {
            Spacer(minLength: 0)
            VStack(spacing: 12) {
                Text(titulo).font(.arredondada(.title, .bold)).multilineTextAlignment(.center)
                Text(texto).font(.body).foregroundStyle(.secondary).multilineTextAlignment(.center)
            }
            .padding(.horizontal, 24)
            Group {
                switch ilustracao {
                case let .teclado(destaques, dedos):
                    let lo = (destaques.min() ?? 60) - 5
                    let hi = (destaques.max() ?? 67) + 5
                    TecladoView(layout: .para(de: lo, ate: hi, minimo: 10), esperadas: Set(destaques),
                                corEsperada: Dictionary(uniqueKeysWithValues: destaques.map { ($0, Tema.azul) }),
                                rotulos: dedos.mapValues { String($0) }, nomes: nomes,
                                aoPremir: { instrumento.tocarNoEcra($0) }, aoLargar: { instrumento.largarNoEcra($0) })
                        .frame(height: 150)
                        .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                case let .pauta(tons, clave):
                    NotasNaPauta(tons: tons, claves: [clave], emSequencia: tons.count > 1)
                        .frame(height: 170)
                        .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                }
            }
            .padding(.horizontal)
            Spacer(minLength: 0)
            Button("Continuar", action: continuar)
                .buttonStyle(BotaoPrincipal())
                .padding(.horizontal, 24)
                .padding(.bottom, 24)
        }
    }
}

/// Ler: as notas na pauta, uma a uma; a pessoa toca-as no piano (ou no ecrã).
struct PassoLer: View {
    @Environment(Instrumento.self) private var instrumento
    @AppStorage(Chave.nomes) private var nomes: Nomes = .latinos
    let titulo: String
    let tons: [Int]
    let clave: Clave
    var continuar: () -> Void

    @State private var feitas = 0
    @State private var errou = false
    @State private var erros = 0

    var body: some View {
        VStack(spacing: 18) {
            Text(titulo).font(.arredondada(.title2, .bold)).padding(.top, 8)
            Text(feitas >= tons.count ? "Muito bem!" : (erros >= 2 && feitas < tons.count ? "É o \(Nota.nome(tons[feitas], nomes))." : "Toca a nota azul."))
                .font(.headline)
                .foregroundStyle(feitas >= tons.count ? Tema.verde : errou ? Tema.vermelho : .secondary)
            NotasNaPauta(tons: tons, claves: [clave], cores: tons.indices.map { i in
                i < feitas ? Tema.verde : i == feitas ? (errou ? Tema.vermelho : Tema.azul) : Tema.tintaPauta.opacity(0.35)
            }, emSequencia: true)
            .frame(maxHeight: 200)
            .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
            .padding(.horizontal)
            Spacer(minLength: 0)
            if feitas >= tons.count {
                Button("Continuar", action: continuar)
                    .buttonStyle(BotaoPrincipal())
                    .padding(.horizontal, 24)
                    .transition(.scale.combined(with: .opacity))
            }
            TecladoView(layout: .para(de: (tons.min() ?? 60) - 7, ate: (tons.max() ?? 67) + 7, minimo: 14),
                        premidas: instrumento.premidas, nomes: nomes,
                        aoPremir: { instrumento.tocarNoEcra($0) }, aoLargar: { instrumento.largarNoEcra($0) })
                .frame(height: 120)
        }
        .onAppear { instrumento.ouvinte = { e in receber(e) } }
        .onDisappear { instrumento.ouvinte = nil }
        .animation(.spring(response: 0.35), value: feitas)
    }

    private func receber(_ e: EventoTecla) {
        guard e.ligada, feitas < tons.count else { return }
        if e.tom == tons[feitas] {
            feitas += 1
            errou = false
            erros = 0
            if feitas == tons.count { Toque.sucesso() }
        } else {
            errou = true
            erros += 1
            Toque.erro()
        }
    }
}

/// Tocar: a peça da lição, com o modo sugerido e o outro.
struct PassoTocar: View {
    let licao: Licao
    let indiceUnidade: Int
    let estrelas: Int
    var tocar: (Modo?) -> Void

    var body: some View {
        let peca = Repertorio.peca(licao.pecaId)
        VStack(spacing: 18) {
            Spacer(minLength: 0)
            VStack(spacing: 10) {
                Image(systemName: "music.quarternote.3")
                    .font(.system(size: 44, weight: .bold))
                    .foregroundStyle(.white)
                    .frame(width: 96, height: 96)
                    .background(Tema.gradiente(indiceUnidade), in: RoundedRectangle(cornerRadius: 28, style: .continuous))
                Text(licao.titulo).font(.arredondada(.title, .bold)).multilineTextAlignment(.center)
                if let peca {
                    Text(peca.titulo == licao.titulo ? peca.autor : "\(peca.titulo) · \(peca.autor)")
                        .font(.subheadline).foregroundStyle(.secondary)
                }
                Estrelas(n: estrelas, tamanho: 22)
            }
            HStack(spacing: 8) {
                Etiqueta(texto: licao.maos.descricao, icone: "hand.raised.fill")
                Etiqueta(texto: licao.modo.nome, icone: licao.modo == .aprender ? "tortoise.fill" : "metronome.fill")
                if let peca { Etiqueta(texto: "\(Int((peca.bpm * licao.andamento).rounded())) bpm", icone: "speedometer") }
            }
            Text(licao.modo.descricao).font(.footnote).foregroundStyle(.secondary).multilineTextAlignment(.center).padding(.horizontal)
            Spacer(minLength: 0)
            VStack(spacing: 10) {
                Button { tocar(nil) } label: { Label("Tocar", systemImage: "play.fill") }
                    .buttonStyle(BotaoPrincipal(gradiente: Tema.gradiente(indiceUnidade)))
                Button { tocar(licao.modo == .aprender ? .tocar : .aprender) } label: {
                    Label(licao.modo == .aprender ? "Ao ritmo (modo Tocar)" : "Sem pressa (modo Aprender)",
                          systemImage: licao.modo == .aprender ? "metronome" : "tortoise")
                }
                .buttonStyle(BotaoSecundario())
            }
            .padding(.horizontal, 24)
            .padding(.bottom, 24)
        }
    }
}
