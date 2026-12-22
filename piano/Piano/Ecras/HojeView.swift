import SwiftUI
import SwiftData
import Charts
import PianoCore

/// O início: saudação, sequência e objetivo, continuar, o plano do dia e as conquistas.
struct HojeView: View {
    @Environment(Instrumento.self) private var instrumento
    @Query private var progressos: [Progresso]
    @Query(sort: \DiaPratica.dia, order: .reverse) private var dias: [DiaPratica]
    @Query(sort: \Tentativa.data, order: .reverse) private var tentativas: [Tentativa]
    @Query private var importadas: [PecaGuardada]
    @AppStorage(Chave.desbloquearTudo) private var desbloquearTudo = false
    @AppStorage(Chave.objetivoMinutos) private var objetivo = 15
    @AppStorage(Chave.licaoInicial) private var licaoInicial = ""

    @State private var licao: Licao?
    @State private var config: ConfigTocar?
    @State private var abrirLeitura = false

    private var mapa: [String: ProgressoItem] {
        Dictionary(progressos.map { ($0.referencia, $0.item) }, uniquingKeysWith: { a, b in a.estrelas >= b.estrelas ? a : b })
    }

    private var proxima: Licao? {
        let m = mapa
        // quem disse na primeira vez que já sabia, começa mais à frente
        if m.isEmpty, !licaoInicial.isEmpty, let l = Curso.licao(licaoInicial) { return l }
        return PlanoDoDia.proxima(progresso: m, tudo: desbloquearTudo)
    }

    private var segundosHoje: Double {
        let hoje = Calendar.current.startOfDay(for: Date())
        return dias.filter { $0.dia == hoje }.reduce(0) { $0 + $1.segundos }
    }

    private var seguidos: Int { PlanoDoDia.diasSeguidos(dias.filter { $0.segundos >= 60 }.map(\.dia), hoje: Date()) }

    private var saudacao: String {
        let h = Calendar.current.component(.hour, from: Date())
        return h < 6 ? "Boa noite" : h < 13 ? "Bom dia" : h < 20 ? "Boa tarde" : "Boa noite"
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 20) {
                    cabecalho
                    HStack(spacing: 14) {
                        CartaoSequencia(dias: dias, seguidos: seguidos)
                        CartaoObjetivo(minutos: segundosHoje / 60, objetivo: objetivo)
                    }
                    if let l = proxima {
                        CartaoContinuar(licao: l, estrelas: mapa[l.id]?.estrelas ?? 0) {
                            Toque.leve()
                            licao = l
                        }
                    } else {
                        CartaoCursoFeito()
                    }
                    TituloSeccao(texto: "Plano de hoje", detalhe: "\(tarefas.reduce(0) { $0 + $1.minutos }) min")
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 12) {
                            ForEach(Array(tarefas.enumerated()), id: \.element.id) { i, t in
                                CartaoTarefa(tarefa: t, indice: i, feita: feita(t)) { abrir(t) }
                            }
                        }
                        .padding(.horizontal, 4)
                        .padding(.vertical, 6)
                    }
                    if let ultima = tentativas.first {
                        TituloSeccao(texto: "A última vez")
                        Button { continuar(ultima) } label: { linhaUltima(ultima) }
                            .buttonStyle(.plain)
                    }
                    NavigationLink { ConquistasView() } label: { cartaoConquistas }
                        .buttonStyle(.plain)
                    TituloSeccao(texto: "Últimos 7 dias", detalhe: minutos(semana.reduce(0) { $0 + $1.1 } * 60))
                    graficoSemana
                }
                .padding(.horizontal, 16)
                .padding(.bottom, 30)
            }
            .background(Color(uiColor: .systemGroupedBackground))
            .toolbar(.hidden, for: .navigationBar)
            .fullScreenCover(item: $licao) { l in LicaoView(licao: l) }
            .fullScreenCover(item: $config) { c in TocarView(config: c) }
            .navigationDestination(isPresented: $abrirLeitura) { LeituraView() }
        }
    }

    private var cabecalho: some View {
        HStack(alignment: .center) {
            VStack(alignment: .leading, spacing: 2) {
                Text(maiuscula(Date().formatted(.dateTime.weekday(.wide).day().month(.wide))))
                    .font(.subheadline.weight(.semibold)).foregroundStyle(.secondary)
                Text(saudacao).font(.arredondada(.largeTitle, .bold))
            }
            Spacer()
            EstadoPianoChip()
        }
        .padding(.top, 12)
    }

    private var tarefas: [Tarefa] { PlanoDoDia.gerar(progresso: mapa, hoje: Date(), tudo: desbloquearTudo) }

    private func feita(_ t: Tarefa) -> Bool {
        let hoje = Calendar.current.startOfDay(for: Date())
        return tentativas.contains { $0.data >= hoje && ($0.referencia == t.referencia || $0.pecaId == t.referencia) }
    }

    private func linhaUltima(_ t: Tentativa) -> some View {
        HStack(spacing: 14) {
            Image(systemName: "clock.arrow.circlepath")
                .font(.title3.weight(.semibold))
                .foregroundStyle(.white)
                .frame(width: 46, height: 46)
                .background(Tema.gradiente(para: t.titulo), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
            VStack(alignment: .leading, spacing: 3) {
                Text(t.titulo).font(.arredondada(.headline, .semibold)).lineLimit(1)
                Text("\(t.modoTocar.nome) · \(t.pontuacao) pontos · \(t.data.formatted(.relative(presentation: .named)))")
                    .font(.caption).foregroundStyle(.secondary)
            }
            Spacer()
            Estrelas(n: t.estrelas)
        }
        .cartao(14)
    }

    private var cartaoConquistas: some View {
        let lista = Conquistas.calcular(DadosConquistas.calcular(progressos: progressos, dias: dias, tentativas: tentativas,
                                                                 importadas: importadas.count, leituras: 0))
        let feitas = lista.filter(\.alcancada)
        return HStack(spacing: 14) {
            Image(systemName: "trophy.fill")
                .font(.title2)
                .foregroundStyle(.white)
                .frame(width: 50, height: 50)
                .background(LinearGradient(colors: [Tema.ambar, Tema.coral], startPoint: .topLeading, endPoint: .bottomTrailing),
                            in: RoundedRectangle(cornerRadius: 15, style: .continuous))
            VStack(alignment: .leading, spacing: 3) {
                Text("Conquistas").font(.arredondada(.headline, .bold))
                Text("\(feitas.count) de \(lista.count)").font(.subheadline).foregroundStyle(.secondary)
            }
            Spacer()
            HStack(spacing: -8) {
                ForEach(feitas.suffix(4)) { c in
                    Image(systemName: c.icone)
                        .font(.caption.weight(.bold))
                        .foregroundStyle(.white)
                        .frame(width: 30, height: 30)
                        .background(Tema.ambar, in: Circle())
                        .overlay(Circle().stroke(Color(uiColor: .secondarySystemGroupedBackground), lineWidth: 2))
                }
            }
            Image(systemName: "chevron.right").foregroundStyle(.tertiary)
        }
        .cartao(14)
    }

    private var semana: [(Date, Double)] {
        let cal = Calendar.current
        let hoje = cal.startOfDay(for: Date())
        return (0..<7).reversed().compactMap { k in
            guard let d = cal.date(byAdding: .day, value: -k, to: hoje) else { return nil }
            let s = dias.filter { $0.dia == d }.reduce(0) { $0 + $1.segundos }
            return (d, s / 60)
        }
    }

    private var graficoSemana: some View {
        Chart(semana, id: \.0) { dia in
            BarMark(x: .value("Dia", dia.0, unit: .day), y: .value("Minutos", dia.1))
                .foregroundStyle(dia.1 >= Double(objetivo) ? Tema.verde.gradient : Tema.azul.gradient)
                .cornerRadius(6)
            RuleMark(y: .value("Objetivo", Double(objetivo)))
                .foregroundStyle(Tema.ambar.opacity(0.6))
                .lineStyle(StrokeStyle(lineWidth: 1, dash: [4, 4]))
        }
        .chartXAxis {
            AxisMarks(values: .stride(by: .day)) { _ in AxisValueLabel(format: .dateTime.weekday(.narrow)) }
        }
        .frame(height: 140)
        .cartao()
    }

    private func peca(_ id: String) -> Peca? {
        if let p = Repertorio.peca(id) ?? importadas.first(where: { $0.pecaId == id })?.peca { return p }
        // uma leitura à primeira vista: «leitura-<nível>-<semente>» volta a dar a mesma melodia
        let partes = id.split(separator: "-")
        if partes.count == 3, partes[0] == "leitura", let nivel = Int(partes[1]), let semente = UInt64(partes[2]) {
            return LeituraAPrimeiraVista.gerar(nivel: nivel, semente: semente)
        }
        return nil
    }

    private func abrir(_ t: Tarefa) {
        Toque.leve()
        switch t.tipo {
        case .leitura:
            abrirLeitura = true
        case .licao:
            licao = Curso.licao(t.referencia)
        case .revisao:
            if let l = Curso.licao(t.referencia) {
                config = ConfigTocar.de(l)
            } else if let p = peca(t.referencia) {
                config = ConfigTocar.de(p, modo: .tocar)
            }
        case .aquecimento:
            if let p = peca(t.referencia) { config = ConfigTocar.de(p, modo: .tocar, andamento: 0.8) }
        }
    }

    private func continuar(_ t: Tentativa) {
        Toque.leve()
        if let l = Curso.licao(t.referencia), var c = ConfigTocar.de(l) {
            c.modo = t.modoTocar
            config = c
        } else if let p = peca(t.pecaId) {
            config = ConfigTocar.de(p, modo: t.modoTocar, andamento: t.andamento)
        }
    }
}

/// O piano: um ponto verde e o nome, ou o aviso.
struct EstadoPianoChip: View {
    @Environment(Instrumento.self) private var instrumento

    var body: some View {
        let ligado = instrumento.entrada == .microfone ? instrumento.erroMicrofone == nil : instrumento.temMIDI
        HStack(spacing: 6) {
            Circle().fill(ligado ? Tema.verde : Tema.ambar).frame(width: 8, height: 8)
            Image(systemName: instrumento.entrada == .microfone ? "mic.fill" : "pianokeys")
            Text(ligado ? (instrumento.entrada == .microfone ? "Microfone" : instrumento.dispositivos.first ?? "Piano") : "Sem piano")
                .lineLimit(1)
        }
        .font(.arredondada(.caption, .semibold))
        .padding(.horizontal, 10)
        .padding(.vertical, 6)
        .background(.thinMaterial, in: Capsule())
        .frame(maxWidth: 170, alignment: .trailing)
        .accessibilityLabel(ligado ? "Piano ligado" : "Nenhum piano ligado")
    }
}

/// A sequência de dias e a semana, dia a dia.
struct CartaoSequencia: View {
    let dias: [DiaPratica]
    let seguidos: Int

    var body: some View {
        let cal = Calendar.current
        let hoje = cal.startOfDay(for: Date())
        let semana: [(Date, Bool)] = (0..<7).reversed().compactMap { k in
            guard let d = cal.date(byAdding: .day, value: -k, to: hoje) else { return nil }
            return (d, dias.contains { $0.dia == d && $0.segundos >= 60 })
        }
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 6) {
                Image(systemName: "flame.fill").foregroundStyle(seguidos > 0 ? Tema.coral : .secondary)
                Text("\(seguidos)").font(.arredondada(.title2, .heavy))
                Text(seguidos == 1 ? "dia" : "dias").font(.subheadline).foregroundStyle(.secondary)
            }
            HStack(spacing: 5) {
                ForEach(semana, id: \.0) { dia in
                    VStack(spacing: 3) {
                        Circle()
                            .fill(dia.1 ? AnyShapeStyle(LinearGradient(colors: [Tema.ambar, Tema.coral], startPoint: .top, endPoint: .bottom))
                                        : AnyShapeStyle(Color.secondary.opacity(0.18)))
                            .frame(width: 16, height: 16)
                        Text(dia.0.formatted(.dateTime.weekday(.narrow))).font(.system(size: 9, weight: .semibold)).foregroundStyle(.secondary)
                    }
                }
            }
        }
        .cartao(14)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(seguidos) dias seguidos")
    }
}

/// O objetivo de hoje, num anel.
struct CartaoObjetivo: View {
    let minutos: Double
    let objetivo: Int

    var body: some View {
        HStack(spacing: 12) {
            ZStack {
                Anel(valor: minutos / Double(max(objetivo, 1)), espessura: 7, cor: minutos >= Double(objetivo) ? Tema.verde : Tema.azul)
                Text("\(Int(minutos))").font(.arredondada(.headline, .bold).monospacedDigit())
            }
            .frame(width: 52, height: 52)
            VStack(alignment: .leading, spacing: 2) {
                Text("de \(objetivo) min").font(.arredondada(.subheadline, .semibold))
                Text(minutos >= Double(objetivo) ? "Objetivo cumprido" : "hoje").font(.caption).foregroundStyle(.secondary)
            }
        }
        .cartao(14)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(Int(minutos)) de \(objetivo) minutos hoje")
    }
}

/// O cartão grande para continuar o curso.
struct CartaoContinuar: View {
    let licao: Licao
    let estrelas: Int
    var abrir: () -> Void

    var body: some View {
        let u = Curso.unidade(da: licao)
        let i = u.flatMap { x in Curso.unidades.firstIndex { $0.id == x.id } } ?? 0
        Button(action: abrir) {
            HStack(spacing: 16) {
                VStack(alignment: .leading, spacing: 6) {
                    Text("Continuar").font(.arredondada(.caption, .bold)).textCase(.uppercase).foregroundStyle(.white.opacity(0.8))
                    Text(licao.titulo).font(.arredondada(.title2, .bold)).foregroundStyle(.white).multilineTextAlignment(.leading)
                    Text("Unidade \(i + 1) · \(u?.titulo ?? "") · lição \(licao.id)").font(.subheadline).foregroundStyle(.white.opacity(0.85))
                    if estrelas > 0 { Estrelas(n: estrelas, tamanho: 14) }
                }
                Spacer(minLength: 8)
                Image(systemName: "play.fill")
                    .font(.system(size: 26, weight: .bold))
                    .foregroundStyle(Tema.pares[i % Tema.pares.count].0)
                    .frame(width: 64, height: 64)
                    .background(.white, in: Circle())
                    .shadow(color: .black.opacity(0.2), radius: 8, y: 4)
            }
            .padding(20)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Tema.gradiente(i), in: RoundedRectangle(cornerRadius: 26, style: .continuous))
            .shadow(color: Tema.pares[i % Tema.pares.count].0.opacity(0.4), radius: 14, y: 8)
        }
        .buttonStyle(.plain)
        .accessibilityLabel("Continuar: \(licao.titulo)")
    }
}

struct CartaoCursoFeito: View {
    var body: some View {
        HStack(spacing: 14) {
            Image(systemName: "rosette").font(.largeTitle).foregroundStyle(Tema.ambar)
            VStack(alignment: .leading) {
                Text("O curso está feito!").font(.arredondada(.headline, .bold))
                Text("Agora é repertório: as peças, a leitura à primeira vista e as tuas músicas.").font(.subheadline).foregroundStyle(.secondary)
            }
        }
        .cartao()
    }
}

/// Uma tarefa do plano do dia.
struct CartaoTarefa: View {
    let tarefa: Tarefa
    let indice: Int
    let feita: Bool
    var abrir: () -> Void

    var body: some View {
        Button(action: abrir) {
            VStack(alignment: .leading, spacing: 10) {
                HStack {
                    Image(systemName: icone)
                        .font(.headline)
                        .foregroundStyle(.white)
                        .frame(width: 38, height: 38)
                        .background(Tema.gradiente(indice + 1), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                    Spacer()
                    if feita {
                        Image(systemName: "checkmark.circle.fill").font(.title3).foregroundStyle(Tema.verde)
                    } else {
                        Text("\(tarefa.minutos) min").font(.caption.weight(.semibold)).foregroundStyle(.secondary)
                    }
                }
                Text(tarefa.titulo).font(.arredondada(.headline, .bold)).foregroundStyle(.primary)
                Text(tarefa.subtitulo).font(.caption).foregroundStyle(.secondary).lineLimit(2).multilineTextAlignment(.leading)
            }
            .frame(width: 160, height: 140, alignment: .topLeading)
            .cartao(14)
            .frame(width: 188)
            .opacity(feita ? 0.7 : 1)
        }
        .buttonStyle(.plain)
    }

    private var icone: String {
        switch tarefa.tipo {
        case .aquecimento: return "flame.fill"
        case .licao: return "graduationcap.fill"
        case .revisao: return "arrow.triangle.2.circlepath"
        case .leitura: return "eye.fill"
        }
    }
}

/// As conquistas: o que já se alcançou e quanto falta para as outras.
struct ConquistasView: View {
    @Query private var progressos: [Progresso]
    @Query private var dias: [DiaPratica]
    @Query private var tentativas: [Tentativa]
    @Query private var importadas: [PecaGuardada]
    @Query private var leituras: [LeituraNota]

    var body: some View {
        let lista = Conquistas.calcular(DadosConquistas.calcular(progressos: progressos, dias: dias, tentativas: tentativas,
                                                                 importadas: importadas.count,
                                                                 leituras: leituras.reduce(0) { $0 + $1.acertos }))
        ScrollView {
            LazyVGrid(columns: [GridItem(.adaptive(minimum: 150), spacing: 14)], spacing: 14) {
                ForEach(lista) { c in
                    VStack(spacing: 10) {
                        ZStack {
                            Anel(valor: c.progresso, espessura: 6, cor: c.alcancada ? Tema.ambar : Tema.azul)
                            Image(systemName: c.icone)
                                .font(.system(size: 26, weight: .bold))
                                .foregroundStyle(c.alcancada ? Tema.ambar : .secondary)
                        }
                        .frame(width: 76, height: 76)
                        Text(c.titulo).font(.arredondada(.headline, .bold)).multilineTextAlignment(.center)
                        Text(c.descricao).font(.caption).foregroundStyle(.secondary).multilineTextAlignment(.center)
                        if !c.alcancada {
                            Text("\(Int(c.atual.rounded(.down))) de \(Int(c.alvo))").font(.caption2.monospacedDigit()).foregroundStyle(.secondary)
                        }
                    }
                    .frame(maxWidth: .infinity, minHeight: 190)
                    .cartao(12)
                    .opacity(c.alcancada ? 1 : 0.85)
                    .accessibilityElement(children: .combine)
                }
            }
            .padding(16)
        }
        .background(Color(uiColor: .systemGroupedBackground))
        .navigationTitle("Conquistas")
    }
}

/// Junta o que está guardado para calcular as conquistas.
enum DadosConquistas {
    static func calcular(progressos: [Progresso], dias: [DiaPratica], tentativas: [Tentativa], importadas: Int, leituras: Int) -> Conquistas.Dados {
        var d = Conquistas.Dados()
        let ids = Set(Curso.licoes.map(\.id))
        let licoes = progressos.filter { ids.contains($0.referencia) }
        d.licoesComEstrela = Set(licoes.filter { $0.estrelas > 0 }.map(\.referencia)).count
        d.licoesTresEstrelas = Set(licoes.filter { $0.estrelas >= 3 }.map(\.referencia)).count
        d.totalLicoes = Curso.licoes.count
        let comPratica = dias.filter { $0.segundos >= 60 }.map(\.dia)
        d.diasSeguidos = PlanoDoDia.diasSeguidos(comPratica, hoje: Date())
        d.melhorSequenciaDias = Conquistas.melhorSequencia(comPratica)
        d.minutos = dias.reduce(0) { $0 + $1.segundos } / 60
        d.notas = dias.reduce(0) { $0 + $1.notas }
        let pecas = Set(Repertorio.biblioteca.map(\.id))
        d.pecasTocadas = Set(tentativas.map(\.pecaId).filter { pecas.contains($0) }).count
        d.importadas = importadas
        d.leiturasCertas = leituras
        return d
    }
}
