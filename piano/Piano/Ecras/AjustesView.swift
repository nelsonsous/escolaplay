import SwiftUI
import SwiftData
import CoreAudioKit
import PianoCore

struct AjustesView: View {
    @Environment(Instrumento.self) private var instrumento
    @Environment(\.modelContext) private var contexto
    @AppStorage(Chave.nomes) private var nomes: Nomes = .latinos
    @AppStorage(Chave.mostrarNomes) private var mostrarNomes = true
    @AppStorage(Chave.mostrarGuia) private var mostrarGuia = true
    @AppStorage(Chave.vista) private var vista: Vista = .pauta
    @AppStorage(Chave.latenciaMs) private var latenciaMs = 0.0
    @AppStorage(Chave.tocarNoPiano) private var tocarNoPiano = false
    @AppStorage(Chave.metronomo) private var metronomo = true
    @AppStorage(Chave.acompanhamento) private var acompanhamento = true
    @AppStorage(Chave.rigor) private var rigor = 1.0
    @AppStorage(Chave.desbloquearTudo) private var desbloquearTudo = false
    @AppStorage(Chave.objetivoMinutos) private var objetivo = 15

    @AppStorage(Chave.instrumento) private var instrumentoSom = 0
    @AppStorage(Chave.volumeApp) private var volumeApp = 0.85
    @AppStorage(Chave.volumeMetronomo) private var volumeMetronomo = 0.8
    @AppStorage(Chave.lembrete) private var lembrete = false
    @AppStorage(Chave.horaLembrete) private var horaLembrete = 19 * 60
    @AppStorage(Chave.primeiraVez) private var primeiraVez = false
    @AppStorage(Chave.mostrarDedos) private var mostrarDedos = true
    @State private var bluetooth = false
    @State private var confirmarApagar = false

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    EstadoPiano()
                    Picker("Ouvir o piano por", selection: Binding(get: { instrumento.entrada }, set: { instrumento.mudarEntrada($0) })) {
                        ForEach(Instrumento.Entrada.allCases) { Text($0.nome).tag($0) }
                    }
                    Button { bluetooth = true } label: { Label("Ligar um piano por Bluetooth", systemImage: "dot.radiowaves.left.and.right") }
                    Toggle("O piano toca as demonstrações", isOn: $tocarNoPiano)
                } header: {
                    Text("Piano")
                } footer: {
                    Text("Por USB, liga o cabo do piano ao iPhone (com o adaptador USB‑C ou Lightning) e aparece sozinho. Por Bluetooth, liga-o aqui. Com «O piano toca as demonstrações», o acompanhamento e o «Ouvir» saem no som do teu piano.")
                }

                Section {
                    Picker("Instrumento", selection: $instrumentoSom) {
                        ForEach(Instrumentos.lista, id: \.programa) { Text($0.nome).tag($0.programa) }
                    }
                    .onChange(of: instrumentoSom) { _, novo in
                        instrumento.som.escolherInstrumento(novo)
                        instrumento.som.experimentar()
                    }
                    Button { instrumento.som.experimentar() } label: { Label("Experimentar", systemImage: "speaker.wave.2") }
                    VStack(alignment: .leading) {
                        Label("Volume da app", systemImage: "speaker.wave.2.fill").font(.subheadline)
                        Slider(value: $volumeApp, in: 0.05...1) { _ in instrumento.som.aplicarVolumes() }
                    }
                    VStack(alignment: .leading) {
                        Label("Volume do metrónomo", systemImage: "metronome.fill").font(.subheadline)
                        Slider(value: $volumeMetronomo, in: 0...1) { _ in instrumento.som.aplicarVolumes() }
                    }
                } header: {
                    Text("Som da app")
                } footer: {
                    Text("É o som do teclado do ecrã, das demonstrações e do acompanhamento (quando não é o teu piano a tocar). Piano de concerto: Salamander Grand Piano, de Alexander Holm (CC BY 3.0). Os outros: GeneralUser GS, de S. Christian Collins. A pauta usa a fonte Bravura (Steinberg, SIL OFL 1.1).")
                }

                Section("Pauta") {
                    Picker("Nomes das notas", selection: $nomes) {
                        ForEach(Nomes.allCases, id: \.self) { Text($0.titulo).tag($0) }
                    }
                    Toggle("Mostrar os nomes na pauta", isOn: $mostrarNomes)
                    Toggle("Mostrar os números dos dedos", isOn: $mostrarDedos)
                    Toggle("Mostrar as teclas a tocar", isOn: $mostrarGuia)
                    Picker("Vista", selection: $vista) {
                        ForEach(Vista.allCases) { Text($0.nome).tag($0) }
                    }
                }

                Section {
                    Toggle("Metrónomo", isOn: $metronomo)
                    Toggle("A app toca a outra mão", isOn: $acompanhamento)
                    Picker("Exigência no ritmo", selection: $rigor) {
                        Text("Tolerante").tag(0.75)
                        Text("Normal").tag(1.0)
                        Text("Exigente").tag(1.5)
                    }
                    Stepper("Latência: \(Int(latenciaMs.rounded())) ms", value: $latenciaMs, in: -150...300, step: 5)
                    NavigationLink("Medir a latência") { CalibrarView() }
                } header: {
                    Text("Ao ritmo")
                } footer: {
                    Text("Se a app diz que estás sempre atrasado (ou adiantado) quando não estás, mede a latência.")
                }

                Section("Prática") {
                    Stepper("Objetivo diário: \(objetivo) min", value: $objetivo, in: 5...120, step: 5)
                    Toggle("Desbloquear todas as lições", isOn: $desbloquearTudo)
                    Toggle("Lembrete diário", isOn: Binding(get: { lembrete }, set: { novo in
                        lembrete = novo
                        if novo {
                            Lembretes.pedirEAgendar(minutos: horaLembrete) { ok in if !ok { lembrete = false } }
                        } else {
                            Lembretes.cancelar()
                        }
                    }))
                    if lembrete {
                        DatePicker("Hora", selection: Binding(get: { dataDe(horaLembrete) }, set: { d in
                            horaLembrete = minutosDe(d)
                            Lembretes.agendar(minutos: horaLembrete)
                        }), displayedComponents: .hourAndMinute)
                    }
                    Button("Ver a apresentação outra vez") { primeiraVez = false }
                }

                Section {
                    Button("Apagar o progresso", role: .destructive) { confirmarApagar = true }
                } footer: {
                    Text("Tudo fica guardado só neste iPhone: lições, tentativas, tempo de prática e peças importadas. A app não usa a Internet.")
                }
            }
            .navigationTitle("Ajustes")
            .sheet(isPresented: $bluetooth) {
                BluetoothMIDIView { bluetooth = false }
                    .ignoresSafeArea()
            }
            .confirmationDialog("Apagar todo o progresso?", isPresented: $confirmarApagar, titleVisibility: .visible) {
                Button("Apagar", role: .destructive) { Registo.apagarTudo(em: contexto) }
            } message: {
                Text("As peças importadas ficam.")
            }
        }
    }
}

/// O ecrã do sistema para ligar aparelhos MIDI por Bluetooth.
struct BluetoothMIDIView: UIViewControllerRepresentable {
    var fechar: () -> Void

    func makeUIViewController(context: Context) -> UINavigationController {
        let central = CABTMIDICentralViewController()
        central.navigationItem.title = "Bluetooth MIDI"
        central.navigationItem.rightBarButtonItem = UIBarButtonItem(systemItem: .done, primaryAction: UIAction { _ in fechar() })
        return UINavigationController(rootViewController: central)
    }

    func updateUIViewController(_ controller: UINavigationController, context: Context) {}
}
