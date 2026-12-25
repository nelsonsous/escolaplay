// O WebKit do iOS numa janela, mandado a partir do Mac: vai buscar ordens a localhost:4901 e devolve o resultado. Para a página, cada «js» é um toque.
import UIKit
import WebKit

@main
final class App: UIResponder, UIApplicationDelegate {
  var window: UIWindow?
  var v: WKWebView!
  let base = URL(string: "http://localhost:4901/")!

  func application(_ a: UIApplication, didFinishLaunchingWithOptions o: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
    let c = WKWebViewConfiguration()
    c.allowsInlineMediaPlayback = true // como no Safari; o resto fica como vem: o som só toca depois de um toque
    let w = UIWindow(frame: UIScreen.main.bounds), vc = UIViewController()
    v = WKWebView(frame: w.bounds, configuration: c)
    v.autoresizingMask = [.flexibleWidth, .flexibleHeight]
    vc.view.addSubview(v); w.rootViewController = vc; w.makeKeyAndVisible(); window = w
    Task { @MainActor in await self.anda() }
    return true
  }

  @MainActor func anda() async {
    while true {
      do {
        let (d, _) = try await URLSession.shared.data(from: base.appendingPathComponent("ordem"))
        guard let o = try JSONSerialization.jsonObject(with: d) as? [String: Any], let t = o["t"] as? String, let id = o["id"] as? Int else { continue }
        var r: [String: Any] = [:]
        if t == "vai", let u = o["u"] as? String, let x = URL(string: u) { v.load(URLRequest(url: x)) }
        if t == "js", let j = o["js"] as? String {
          do { r["v"] = try await v.callAsyncJavaScript(j, arguments: [:], in: nil, contentWorld: .page) ?? NSNull() } catch { r["erro"] = "\(error)" }
        }
        var q = URLRequest(url: base.appendingPathComponent("resposta"))
        q.httpMethod = "POST"
        q.httpBody = try JSONSerialization.data(withJSONObject: ["id": id, "r": r] as [String: Any])
        _ = try await URLSession.shared.data(for: q)
      } catch { try? await Task.sleep(nanoseconds: 500_000_000) }
    }
  }
}
