import SwiftUI
import SwiftData
import PianoCore

@main
struct PianoApp: App {
    let contentor: ModelContainer
    @State private var instrumento: Instrumento

    init() {
        let esquema = Schema([Tentativa.self, Progresso.self, PecaGuardada.self, DiaPratica.self, LeituraNota.self])
        let c: ModelContainer
        do {
            c = try ModelContainer(for: esquema, configurations: ModelConfiguration(schema: esquema))
        } catch {
            // se a base de dados não abrir, a app abre na mesma (sem guardar)
            c = try! ModelContainer(for: esquema, configurations: ModelConfiguration(schema: esquema, isStoredInMemoryOnly: true))
        }
        contentor = c
        let i = Instrumento()
        i.contexto = c.mainContext
        _instrumento = State(initialValue: i)
    }

    var body: some Scene {
        WindowGroup {
            RaizView()
                .environment(instrumento)
        }
        .modelContainer(contentor)
    }
}

struct RaizView: View {
    @Environment(Instrumento.self) private var instrumento
    @Environment(\.scenePhase) private var fase
    @State private var separador = 0
    @State private var demonstracao: ConfigTocar?

    var body: some View {
        TabView(selection: $separador) {
            HojeView()
                .tabItem { Label("Hoje", systemImage: "sun.max") }
                .tag(0)
            CursoView()
                .tabItem { Label("Curso", systemImage: "graduationcap") }
                .tag(1)
            PecasView()
                .tabItem { Label("Peças", systemImage: "music.note.list") }
                .tag(2)
            TreinosView()
                .tabItem { Label("Treinos", systemImage: "target") }
                .tag(3)
            AjustesView()
                .tabItem { Label("Ajustes", systemImage: "gearshape") }
                .tag(4)
        }
        .fullScreenCover(item: $demonstracao) { c in TocarView(config: c) }
        .onAppear {
            instrumento.arrancar()
            abrirPelosArgumentos()
        }
        .onChange(of: fase) { _, nova in
            if nova == .active { instrumento.arrancar() } else { instrumento.guardarPratica() }
        }
    }

    /// Para as capturas automáticas no simulador: `-ecra curso`, `-ecra tocar`…
    private func abrirPelosArgumentos() {
        guard let ecra = UserDefaults.standard.string(forKey: "ecra") else { return }
        let ordem = ["hoje", "curso", "pecas", "treinos", "ajustes"]
        if let i = ordem.firstIndex(of: ecra) { separador = i }
        if ecra == "tocar", let p = Repertorio.peca("hino-alegria") { demonstracao = ConfigTocar.de(p) }
    }
}
