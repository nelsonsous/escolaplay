// barra: a IA Livre em fundo no Mac, com um icone (os oculos) na barra de menus. O launchd arranca-a ao entrar na
// sessao (ia/fundo.sh liga); ela arranca o servidor (ia/janela.py --fundo, para o iPhone) e mostra o estado: o modelo a
// dormir (sem memoria ocupada; o icone fica esbatido) ou carregado, e quem esta ligado. Parar fecha o servidor e o motor.
//   swiftc -O ia/barra.swift -o barra      ./barra <pasta ia> [--teste]
// --teste: escreve o menu no stdout ao fim de uns segundos, carrega em «Libertar a memoria» se puder, e sai.
import Cocoa

final class Barra: NSObject, NSApplicationDelegate, NSMenuDelegate {
    static let rotulo = "com.nelsonsous.ialivre-fundo"
    let ia: String
    let teste: Bool
    let casa = ProcessInfo.processInfo.environment["HOME"] ?? NSHomeDirectory()
    var item: NSStatusItem!
    var servidor: Process?
    var resumo: [String: Any]?      // o GET /resumo do servidor; nil: nenhum a responder
    var parando = false
    var sinal: DispatchSourceSignal?

    init(ia: String, teste: Bool) { self.ia = ia; self.teste = teste }

    func applicationDidFinishLaunching(_ n: Notification) {
        item = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
        let img = NSImage(systemSymbolName: "eyeglasses", accessibilityDescription: "IA Livre")
        img?.isTemplate = true
        item.button?.image = img
        item.button?.toolTip = "IA Livre"
        let menu = NSMenu()
        menu.delegate = self
        menu.autoenablesItems = false
        item.menu = menu
        // o launchd (sair da sessao, ou desligar) manda SIGTERM: fecha o servidor (e o motor) antes de sair
        signal(SIGTERM, SIG_IGN)
        sinal = DispatchSource.makeSignalSource(signal: SIGTERM, queue: .main)
        sinal?.setEventHandler { [weak self] in self?.para() }
        sinal?.resume()
        arranca()
        Timer.scheduledTimer(withTimeInterval: 5, repeats: true) { [weak self] _ in self?.atualiza() }
        atualiza()
        if teste { testa() }
    }

    // ---------- o servidor ----------
    func arranca() {
        let p = Process()
        p.executableURL = URL(fileURLWithPath: "/usr/bin/python3")
        p.arguments = [ia + "/janela.py", "--fundo"]
        p.standardOutput = FileHandle.nullDevice       // o endereco, com a chave: nao vai para o registo
        p.terminationHandler = { [weak self] _ in
            DispatchQueue.main.asyncAfter(deadline: .now() + 5) {
                guard let self, !self.parando else { return }
                self.arranca()      // parou sem se pedir: arranca outra vez
            }
        }
        do { try p.run(); servidor = p } catch { servidor = nil }
    }

    /// Fecha o servidor (que fecha o motor e o tunel) e sai. Com «desliga», tira-se do arranque: sem o plist, o launchd
    /// nao a arranca ao entrar; e como sai com 0, tambem nao a volta a arrancar agora.
    func para(desliga: Bool = false) {
        if parando { return }
        parando = true
        if desliga {
            try? FileManager.default.removeItem(atPath: casa + "/Library/LaunchAgents/\(Barra.rotulo).plist")
        }
        let p = servidor
        if p?.isRunning == true { p?.terminate() }
        DispatchQueue.global().async {
            let fim = Date().addingTimeInterval(10)
            while p?.isRunning == true && Date() < fim { usleep(100_000) }
            if let p, p.isRunning { kill(p.processIdentifier, SIGKILL) }
            exit(0)
        }
    }

    // ---------- o estado ----------
    func ligacao() -> (Int, String)? {
        guard let d = FileManager.default.contents(atPath: casa + "/Library/Application Support/IA Livre/janela.json"),
              let e = (try? JSONSerialization.jsonObject(with: d)) as? [String: Any],
              let porta = e["porta"] as? Int, let chave = e["chave"] as? String else { return nil }
        return (porta, chave)
    }

    func pedido(_ caminho: String, post: Bool = false) -> URLRequest? {
        guard let (porta, chave) = ligacao(), let u = URL(string: "http://127.0.0.1:\(porta)\(caminho)") else { return nil }
        var r = URLRequest(url: u, timeoutInterval: 3)
        r.setValue(chave, forHTTPHeaderField: "X-Chave")
        if post {
            r.httpMethod = "POST"
            r.setValue("application/json", forHTTPHeaderField: "Content-Type")
            r.httpBody = Data("{}".utf8)
        }
        return r
    }

    func atualiza() {
        guard let r = pedido("/resumo") else { mostra(nil); return }
        URLSession.shared.dataTask(with: r) { d, resp, _ in
            let ok = (resp as? HTTPURLResponse)?.statusCode == 200
            let e = ok ? d.flatMap { (try? JSONSerialization.jsonObject(with: $0)) as? [String: Any] } : nil
            DispatchQueue.main.async { self.mostra(e) }
        }.resume()
    }

    func mostra(_ e: [String: Any]?) {
        resumo = e
        item.button?.appearsDisabled = (e?["motor"] as? String ?? "dorme") == "dorme"     // sem modelo na memoria
    }

    // ---------- o menu (refeito sempre que se abre) ----------
    func menuNeedsUpdate(_ menu: NSMenu) {
        menu.removeAllItems()
        let motor = resumo?["motor"] as? String
        let ligados = resumo?["ligados"] as? Int ?? 0, rede = resumo?["rede"] as? Int ?? 0
        let estado: String
        switch motor {
        case nil: estado = parando ? "a parar…" : "a arrancar…"
        case "dorme": estado = "o modelo está a dormir (memória livre)"
        case "a carregar": estado = "a carregar o modelo…"
        case "a responder": estado = "a responder…"
        default: estado = "o modelo está carregado"
        }
        junta(menu, "IA Livre: " + estado)
        if rede > 0 { junta(menu, rede == 1 ? "iPhone ligado" : "\(rede) aparelhos ligados") }
        if ligados > rede { junta(menu, "Janela aberta no Mac") }
        menu.addItem(.separator())
        junta(menu, "Abrir a janela", #selector(abre), "o")
        let livre = junta(menu, "Libertar a memória agora", #selector(dorme))
        livre.isEnabled = motor == "pronto" && ligados == 0
        if motor == "pronto" && ligados > 0 { livre.toolTip = "Só sem ninguém ligado (fecha a app no iPhone e a janela)" }
        menu.addItem(.separator())
        junta(menu, "Parar (volta a arrancar quando entrares no Mac)", #selector(paraJa), "q")
        junta(menu, "Parar e não arrancar mais sozinha", #selector(desliga))
    }

    @discardableResult
    func junta(_ m: NSMenu, _ titulo: String, _ acao: Selector? = nil, _ tecla: String = "") -> NSMenuItem {
        let i = NSMenuItem(title: titulo, action: acao, keyEquivalent: tecla)
        i.target = self
        i.isEnabled = acao != nil
        m.addItem(i)
        return i
    }

    @objc func abre() {
        let apps = [casa + "/Applications/IA Livre.app", "/Applications/IA Livre.app"]
        if let a = apps.first(where: { FileManager.default.fileExists(atPath: $0) }) {
            NSWorkspace.shared.openApplication(at: URL(fileURLWithPath: a), configuration: NSWorkspace.OpenConfiguration())
        } else if let (porta, chave) = ligacao(), let u = URL(string: "http://127.0.0.1:\(porta)/?k=\(chave)") {
            NSWorkspace.shared.open(u)
        }
    }

    @objc func dorme() {
        guard let r = pedido("/dorme", post: true) else { return }
        URLSession.shared.dataTask(with: r) { _, _, _ in
            DispatchQueue.main.asyncAfter(deadline: .now() + 3) { self.atualiza() }
        }.resume()
    }

    @objc func paraJa() { para() }
    @objc func desliga() { para(desliga: true) }

    // ---------- --teste ----------
    func escreveMenu(_ quando: String) {
        let m = NSMenu()
        menuNeedsUpdate(m)
        print("[\(quando)] icone esbatido: \(item.button?.appearsDisabled ?? false)")
        for i in m.items where !i.isSeparatorItem { print("  \(i.isEnabled ? "+" : "-") \(i.title)") }
    }

    func testa() {
        DispatchQueue.main.asyncAfter(deadline: .now() + 4) {
            self.escreveMenu("antes")
            if self.resumo?["motor"] as? String == "pronto" && (self.resumo?["ligados"] as? Int ?? 0) == 0 { self.dorme() }
            DispatchQueue.main.asyncAfter(deadline: .now() + 8) {
                self.escreveMenu("depois de libertar")
                fflush(stdout)
                self.para()
            }
        }
    }
}

let args = CommandLine.arguments
let ia = args.count > 1 && !args[1].hasPrefix("--") ? args[1] : (args[0] as NSString).deletingLastPathComponent
let app = NSApplication.shared
let barra = Barra(ia: ia, teste: args.contains("--teste"))
app.delegate = barra
app.setActivationPolicy(.accessory)
app.run()
