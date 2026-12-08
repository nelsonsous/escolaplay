// janela: a janela nativa da IA Livre, com o WebKit do macOS em vez do Chrome (bem mais leve). O ia/app compila-a
// (swiftc) para o executavel da app. Arranca o servidor (Contents/Resources/arranca -> ia/janela.py --url), le o
// endereco que ele escreve e mostra a pagina; fechar a janela fecha a app e o servidor (e com ele o motor).
// Imagens: abrir do disco (botao, arrastar ou colar, ver janela.html), ver ampliadas e guardar (NSSavePanel).
//   swiftc -O ia/janela.swift -o janela      ./janela [url]   (com url nao arranca o servidor: para testar)
import Cocoa
import UniformTypeIdentifiers
import WebKit

final class App: NSObject, NSApplicationDelegate, NSWindowDelegate, WKUIDelegate, WKNavigationDelegate, WKDownloadDelegate,
                 WKScriptMessageHandler {
    var janela: NSWindow!
    var web: WKWebView!
    var servidor: Process?
    var outras: [NSWindow] = []     // imagens abertas noutra janela (menu do botao direito)

    func applicationDidFinishLaunching(_ n: Notification) {
        menus()
        // os erros da pagina vao para o registo (~/Library/Logs/IA Livre.log): sem isto nao ha como os ver
        let cfg = WKWebViewConfiguration()
        let js = "addEventListener('error', e => webkit.messageHandlers.registo.postMessage('erro: ' + e.message + ' (' + " +
                 "e.filename + ':' + e.lineno + ')')); addEventListener('unhandledrejection', e => " +
                 "webkit.messageHandlers.registo.postMessage('promessa: ' + e.reason));"
        cfg.userContentController.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        cfg.userContentController.add(self, name: "registo")
        web = WKWebView(frame: .zero, configuration: cfg)
        web.uiDelegate = self
        web.navigationDelegate = self
        web.allowsMagnification = true
        janela = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 880, height: 920),
                          styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
        janela.title = "IA Livre"
        janela.contentView = web
        janela.delegate = self
        janela.minSize = NSSize(width: 420, height: 400)
        if !janela.setFrameUsingName("IA Livre") { janela.center() }
        janela.setFrameAutosaveName("IA Livre")
        janela.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
        mostra("a arrancar…")
        let args = CommandLine.arguments
        if args.count > 1, let u = URL(string: args[1]) { web.load(URLRequest(url: u)) } else { arranca() }
    }

    func mostra(_ texto: String) {
        web.loadHTMLString("<body style='font:15px -apple-system;color:#888;display:flex;align-items:center;" +
                           "justify-content:center;height:90vh'>\(texto)</body>", baseURL: nil)
    }

    // o servidor: a 1.a linha do stdout que comeca por http e o endereco; o resto do stdout deita-se fora
    func arranca() {
        guard let script = Bundle.main.path(forResource: "arranca", ofType: nil) else { mostra("falta o Resources/arranca"); return }
        let p = Process(), saida = Pipe()
        p.executableURL = URL(fileURLWithPath: "/bin/sh")
        p.arguments = [script]
        p.standardOutput = saida
        p.terminationHandler = { _ in DispatchQueue.main.async { if self.web.url?.host != "127.0.0.1" { self.mostra("o servidor parou (ver ~/Library/Logs/IA Livre.log)") } } }
        do { try p.run() } catch { mostra("não consegui arrancar o servidor"); return }
        servidor = p
        let fh = saida.fileHandleForReading
        DispatchQueue.global().async {
            var buf = Data(), visto = false
            while true {
                let d = fh.availableData
                if d.isEmpty { break }
                if visto { continue }
                buf.append(d)
                while let i = buf.firstIndex(of: 10) {
                    let linha = String(decoding: buf[buf.startIndex..<i], as: UTF8.self)
                    buf = buf[(i + 1)...]
                    if linha.hasPrefix("http"), let u = URL(string: linha) {
                        visto = true
                        DispatchQueue.main.async { self.web.load(URLRequest(url: u)) }
                        break
                    }
                }
            }
        }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ s: NSApplication) -> Bool { true }
    func applicationWillTerminate(_ n: Notification) { servidor?.terminate() }   // SIGTERM: o janela.py fecha o motor
    func windowWillClose(_ n: Notification) {
        if let w = n.object as? NSWindow, w !== janela { outras.removeAll { $0 === w } } else { NSApp.terminate(nil) }
    }

    // --- o WebKit: dialogos, ficheiros, ligacoes e descargas ---
    func webView(_ w: WKWebView, runOpenPanelWith p: WKOpenPanelParameters, initiatedByFrame f: WKFrameInfo,
                 completionHandler: @escaping ([URL]?) -> Void) {
        let o = NSOpenPanel()
        o.allowsMultipleSelection = p.allowsMultipleSelection
        o.canChooseDirectories = false
        o.allowedContentTypes = [.image]
        o.beginSheetModal(for: janela) { r in completionHandler(r == .OK ? o.urls : nil) }
    }

    func webView(_ w: WKWebView, runJavaScriptAlertPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo,
                 completionHandler: @escaping () -> Void) {
        let a = NSAlert()
        a.messageText = m
        a.beginSheetModal(for: janela) { _ in completionHandler() }
    }

    func webView(_ w: WKWebView, runJavaScriptConfirmPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo,
                 completionHandler: @escaping (Bool) -> Void) {
        let a = NSAlert()
        a.messageText = m
        a.addButton(withTitle: "OK")
        a.addButton(withTitle: "Cancelar")
        a.beginSheetModal(for: janela) { r in completionHandler(r == .alertFirstButtonReturn) }
    }

    // uma pagina nova: as do proprio servidor (uma imagem) numa janela a parte, o resto no navegador do Mac
    func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction,
                 windowFeatures f: WKWindowFeatures) -> WKWebView? {
        guard let u = a.request.url else { return nil }
        if u.host != "127.0.0.1" { NSWorkspace.shared.open(u); return nil }
        let v = WKWebView(frame: .zero, configuration: c)
        v.uiDelegate = self
        v.navigationDelegate = self
        let j = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 760, height: 780),
                         styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
        j.title = "IA Livre · imagem"
        j.contentView = v
        j.delegate = self
        j.isReleasedWhenClosed = false
        j.cascadeTopLeft(from: janela.frame.origin)
        j.makeKeyAndOrderFront(nil)
        outras.append(j)
        return v
    }

    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if a.shouldPerformDownload { decisionHandler(.download); return }
        if let u = a.request.url, a.targetFrame?.isMainFrame ?? true {
            if u.isFileURL { decisionHandler(.cancel); return }   // um ficheiro largado fora da zona da pagina
            if u.host != "127.0.0.1", u.scheme == "http" || u.scheme == "https" {
                NSWorkspace.shared.open(u); decisionHandler(.cancel); return
            }
        }
        decisionHandler(.allow)
    }

    func webView(_ w: WKWebView, navigationAction a: WKNavigationAction, didBecome d: WKDownload) { d.delegate = self }
    func webView(_ w: WKWebView, navigationResponse r: WKNavigationResponse, didBecome d: WKDownload) { d.delegate = self }
    func download(_ d: WKDownload, decideDestinationUsing r: URLResponse, suggestedFilename nome: String,
                  completionHandler: @escaping (URL?) -> Void) {
        let s = NSSavePanel()
        s.nameFieldStringValue = nome
        s.directoryURL = FileManager.default.urls(for: .picturesDirectory, in: .userDomainMask).first
        s.beginSheetModal(for: janela) { r in
            guard r == .OK, let u = s.url else { completionHandler(nil); return }
            try? FileManager.default.removeItem(at: u)    // o painel ja perguntou se substitui
            completionHandler(u)
        }
    }

    func webViewWebContentProcessDidTerminate(_ w: WKWebView) { regista("o WebKit da pagina caiu: a recarregar"); w.reload() }
    func webView(_ w: WKWebView, didFailProvisionalNavigation n: WKNavigation!, withError e: Error) { regista("nao abriu: \(e)") }
    func webView(_ w: WKWebView, didFail n: WKNavigation!, withError e: Error) { regista("falhou: \(e)") }
    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) { regista("pagina: \(m.body)") }

    func regista(_ texto: String) {
        let linha = Data("janela nativa: \(texto)\n".utf8)
        FileHandle.standardError.write(linha)
        let log = FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent("Library/Logs/IA Livre.log")
        if let f = try? FileHandle(forWritingTo: log) { f.seekToEndOfFile(); f.write(linha); try? f.close() }
    }

    // --- os menus (sem o menu Editar o cmd-C/V/A nao chega a pagina) ---
    func menus() {
        let barra = NSMenu()
        func menu(_ titulo: String, _ itens: [(String, Selector?, String, NSEvent.ModifierFlags)]) {
            let m = NSMenu(title: titulo)
            for (t, s, k, mod) in itens {
                if t == "-" { m.addItem(.separator()); continue }
                let i = NSMenuItem(title: t, action: s, keyEquivalent: k)
                i.keyEquivalentModifierMask = mod
                m.addItem(i)
            }
            let i = NSMenuItem()
            i.submenu = m
            barra.addItem(i)
        }
        menu("IA Livre", [("Esconder a IA Livre", #selector(NSApplication.hide(_:)), "h", .command),
                          ("-", nil, "", []), ("Sair da IA Livre", #selector(NSApplication.terminate(_:)), "q", .command)])
        menu("Editar", [("Desfazer", Selector(("undo:")), "z", .command), ("Refazer", Selector(("redo:")), "z", [.command, .shift]),
                        ("-", nil, "", []), ("Cortar", #selector(NSText.cut(_:)), "x", .command),
                        ("Copiar", #selector(NSText.copy(_:)), "c", .command), ("Colar", #selector(NSText.paste(_:)), "v", .command),
                        ("Selecionar tudo", #selector(NSText.selectAll(_:)), "a", .command)])
        menu("Ver", [("Recarregar", #selector(recarrega), "r", .command), ("-", nil, "", []),
                     ("Aumentar", #selector(aumenta), "+", .command), ("Diminuir", #selector(diminui), "-", .command),
                     ("Tamanho normal", #selector(normal), "0", .command)])
        menu("Janela", [("Minimizar", #selector(NSWindow.performMiniaturize(_:)), "m", .command),
                        ("Fechar", #selector(NSWindow.performClose(_:)), "w", .command)])
        NSApp.mainMenu = barra
    }

    @objc func recarrega() { web.reload() }
    @objc func aumenta() { web.pageZoom = min(3, web.pageZoom + 0.1) }
    @objc func diminui() { web.pageZoom = max(0.5, web.pageZoom - 0.1) }
    @objc func normal() { web.pageZoom = 1 }
}

let app = NSApplication.shared
let delegado = App()
app.delegate = delegado
app.setActivationPolicy(.regular)
app.run()
