import SwiftUI
import SwiftData
import Charts
import PianoCore

struct HojeView: View {
    @Environment(Instrumento.self) private var instrumento
    @Query private var progressos: [Progresso]
    @Query(sort: \DiaPratica.dia, order: .reverse) private var dias: [DiaPratica]
    @Query(sort: \Tentativa.data, order: .reverse) private var tentativas: [Tentativa]
    @Query private var importadas: [PecaGuardada]
    @AppStorage(Chave.desbloquearTudo) private var desbloquearTudo = false
    @AppStorage(Chave.objetivoMinutos) private var objetivo = 15

    @State private var config: ConfigTocar?
    @State private var abrirLeitura = false

    private var mapa: [String: ProgressoItem] {
        Dictionary(progressos.map { ($0.referencia, $0.item) }, uniquingKeysWith: { a, b in a.estrelas >= b.estrelas ? a : b })
    }

    private var tarefas: [Tarefa] { PlanoDoDia.gerar(progresso: mapa, hoje: Date(), tudo: desbloquearTudo) }

    private var segundosHoje: Double {
        let hoje = Calendar.current.startOfDay(for: Date())
        return dias.filter { $0.dia == hoje }.reduce(0) { $0 + $1.segundos }
    }

    private var seguidos: Int {
        PlanoDoDia.diasSeguidos(dias.filter { $0.segundos >= 60 }.map(\.dia), hoje: Date())
    }

    var body: some View {
        NavigationStack {
            List {
                Section {
                    HStack(spacing: 18) {
                        Gauge(value: min(segundosHoje / 60, Double(objetivo)), in: 0...Double(max(objetivo, 1))) {
                            Text("min")
                        } currentValueLabel: {
                            Text("\(Int(segundosHoje / 60))")
                        }
                        .gaugeStyle(.accessoryCircularCapacity)
                        .tint(.accentColor)
                        .scaleEffect(1.2)
                        VStack(alignment: .leading, spacing: 4) {
                            Text("\(minutos(segundosHoje)) hoje").font(.headline)
                            Text("Objetivo: \(objetivo) minutos").font(.subheadline).foregroundStyle(.secondary)
                            if seguidos > 0 {
                                Label(seguidos == 1 ? "1 dia seguido" : "\(seguidos) dias seguidos", systemImage: "flame.fill")
                                    .font(.subheadline.weight(.semibold)).foregroundStyle(.orange)
                            }
                        }
                    }
                    .padding(.vertical, 6)
                }

                Section {
                    EstadoPiano()
                }

                Section("Plano de hoje") {
                    ForEach(tarefas) { t in
                        Button { abrir(t) } label: { linha(t) }
                            .foregroundStyle(.primary)
                    }
                }

                if let ultima = tentativas.first {
                    Section("Continuar") {
                        Button { continuar(ultima) } label: {
                            HStack {
                                VStack(alignment: .leading) {
                                    Text(ultima.titulo).font(.headline)
                                    Text(ultima.data.formatted(.relative(presentation: .named))).font(.caption).foregroundStyle(.secondary)
                                }
                                Spacer()
                                Estrelas(n: ultima.estrelas)
                            }
                        }
                        .foregroundStyle(.primary)
                    }
                }

                Section("Últimos 7 dias") {
                    Chart(semana, id: \.0) { dia in
                        BarMark(x: .value("Dia", dia.0, unit: .day), y: .value("Minutos", dia.1))
                            .foregroundStyle(Color.accentColor.gradient)
                    }
                    .chartXAxis {
                        AxisMarks(values: .stride(by: .day)) { _ in AxisValueLabel(format: .dateTime.weekday(.narrow)) }
                    }
                    .frame(height: 120)
                }
            }
            .navigationTitle("Hoje")
            .fullScreenCover(item: $config) { c in TocarView(config: c) }
            .navigationDestination(isPresented: $abrirLeitura) { LeituraView() }
        }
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

    private func linha(_ t: Tarefa) -> some View {
        HStack(spacing: 12) {
            Image(systemName: icone(t.tipo))
                .font(.title3)
                .foregroundStyle(Color.accentColor)
                .frame(width: 32)
            VStack(alignment: .leading, spacing: 2) {
                Text(t.titulo).font(.headline)
                Text(t.subtitulo).font(.subheadline).foregroundStyle(.secondary)
            }
            Spacer()
            Text("\(t.minutos) min").font(.caption).foregroundStyle(.secondary)
            Image(systemName: "chevron.right").font(.caption).foregroundStyle(.tertiary)
        }
    }

    private func icone(_ tipo: Tarefa.Tipo) -> String {
        switch tipo {
        case .aquecimento: return "flame"
        case .licao: return "graduationcap"
        case .revisao: return "arrow.triangle.2.circlepath"
        case .leitura: return "eye"
        }
    }

    private func peca(_ id: String) -> Peca? {
        Repertorio.peca(id) ?? importadas.first { $0.pecaId == id }?.peca
    }

    private func abrir(_ t: Tarefa) {
        switch t.tipo {
        case .leitura:
            abrirLeitura = true
        case .licao, .revisao:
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
        if let l = Curso.licao(t.referencia), var c = ConfigTocar.de(l) {
            c.modo = t.modoTocar
            config = c
        } else if let p = peca(t.pecaId) {
            config = ConfigTocar.de(p, modo: t.modoTocar, andamento: t.andamento)
        }
    }
}
