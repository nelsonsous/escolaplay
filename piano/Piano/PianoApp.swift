import SwiftUI
import SwiftData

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

    var body: some View {
        TabView {
            HojeView()
                .tabItem { Label("Hoje", systemImage: "sun.max") }
            CursoView()
                .tabItem { Label("Curso", systemImage: "graduationcap") }
            PecasView()
                .tabItem { Label("Peças", systemImage: "music.note.list") }
            TreinosView()
                .tabItem { Label("Treinos", systemImage: "target") }
            AjustesView()
                .tabItem { Label("Ajustes", systemImage: "gearshape") }
        }
        .onAppear { instrumento.arrancar() }
        .onChange(of: fase) { _, nova in
            if nova == .active { instrumento.arrancar() } else { instrumento.guardarPratica() }
        }
    }
}
