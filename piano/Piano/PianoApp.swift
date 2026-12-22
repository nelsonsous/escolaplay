import SwiftUI
import SwiftData
import PianoCore

@main
struct PianoApp: App {
    let contentor: ModelContainer
    @State private var instrumento: Instrumento

    init() {
        // `-limpar`: começa do zero (testes de interface), sem tocar nos dados guardados
        let limpar = ProcessInfo.processInfo.arguments.contains("-limpar")
        if limpar, let id = Bundle.main.bundleIdentifier { UserDefaults.standard.removePersistentDomain(forName: id) }
        let esquema = Schema(versionedSchema: EsquemaV1.self)
        let c: ModelContainer
        do {
            c = try ModelContainer(for: esquema, migrationPlan: PlanoMigracao.self,
                                   configurations: ModelConfiguration(schema: esquema, isStoredInMemoryOnly: limpar))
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
    @AppStorage(Chave.primeiraVez) private var primeiraVezFeita = false
    @State private var separador = 0
    @State private var demonstracao: ConfigTocar?
    @State private var licao: Licao?
    @State private var apresentacao = false

    var body: some View {
        TabView(selection: $separador) {
            HojeView()
                .tabItem { Label("Hoje", systemImage: "sun.max.fill") }
                .tag(0)
            CursoView()
                .tabItem { Label("Curso", systemImage: "map.fill") }
                .tag(1)
            PecasView()
                .tabItem { Label("Peças", systemImage: "music.note.list") }
                .tag(2)
            TreinosView()
                .tabItem { Label("Treinos", systemImage: "target") }
                .tag(3)
            AjustesView()
                .tabItem { Label("Ajustes", systemImage: "gearshape.fill") }
                .tag(4)
        }
        .tint(Tema.azul)
        .fullScreenCover(item: $demonstracao) { c in TocarView(config: c) }
        .fullScreenCover(item: $licao) { l in LicaoView(licao: l) }
        .fullScreenCover(isPresented: $apresentacao) { PrimeiraVezView() }
        .onAppear {
            instrumento.arrancar()
            abrirPelosArgumentos()
            if !primeiraVezFeita && UserDefaults.standard.string(forKey: "ecra") == nil { apresentacao = true }
        }
        .onChange(of: primeiraVezFeita) { _, feita in apresentacao = !feita }
        .onChange(of: fase) { _, nova in
            if nova == .active { instrumento.arrancar() } else { instrumento.guardarPratica() }
        }
    }

    /// Para as capturas automáticas no simulador: `-ecra curso`, `-ecra tocar`, `-ecra licao`, `-ecra apresentacao`…
    private func abrirPelosArgumentos() {
        guard let ecra = UserDefaults.standard.string(forKey: "ecra") else { return }
        let ordem = ["hoje", "curso", "pecas", "treinos", "ajustes"]
        if let i = ordem.firstIndex(of: ecra) { separador = i }
        switch ecra {
        case "tocar":
            if let p = Repertorio.peca("hino-alegria") { demonstracao = ConfigTocar.de(p) }
        case "licao":
            licao = Curso.licao("1.3")
        case "apresentacao":
            apresentacao = true
        default:
            break
        }
    }
}
