// ler: le uma imagem com o Vision do macOS (o mesmo do Texto em Direto), sem descargas nem rede. O ia/janela.py
// compila-a (swiftc) da primeira vez e chama-a quando se anexa uma imagem a uma mensagem: o texto vai para o Qwen.
//   swiftc -O ia/ler.swift -o ler      ./ler imagem.png
// Escreve JSON: {"texto": as linhas de cima para baixo, "etiquetas": o que se ve (em ingles), "largura", "altura"}.
// Cada linha leva o lado: "‹ " encostada a esquerda, "› " a direita (numa conversa, quem fala de cada lado).
import Foundation
import ImageIO
import Vision

func falha(_ m: String) -> Never { FileHandle.standardError.write(Data("ler: \(m)\n".utf8)); exit(1) }

let args = CommandLine.arguments
guard args.count > 1 else { falha("uso: ler imagem") }
guard let fonte = CGImageSourceCreateWithURL(URL(fileURLWithPath: args[1]) as CFURL, nil),
      let img = CGImageSourceCreateImageAtIndex(fonte, 0, nil) else { falha("nao consegui abrir a imagem") }

let texto = VNRecognizeTextRequest()
texto.recognitionLevel = .accurate
texto.usesLanguageCorrection = true
texto.recognitionLanguages = ["pt-BR", "en-US", "es-ES", "fr-FR"]
if #available(macOS 13.0, *) { texto.automaticallyDetectsLanguage = true }
let classes = VNClassifyImageRequest()
do { try VNImageRequestHandler(cgImage: img, options: [:]).perform([texto, classes]) } catch { falha("\(error)") }

// de cima para baixo (o Vision mede de baixo para cima, de 0 a 1) e, na mesma altura, da esquerda para a direita
let obs = (texto.results ?? []).sorted {
    abs($0.boundingBox.midY - $1.boundingBox.midY) > 0.01 ? $0.boundingBox.midY > $1.boundingBox.midY
                                                           : $0.boundingBox.minX < $1.boundingBox.minX
}
var linhas: [String] = []
for o in obs {
    guard let s = o.topCandidates(1).first?.string.trimmingCharacters(in: .whitespaces), !s.isEmpty else { continue }
    let b = o.boundingBox
    let lado = b.minX < 0.25 && b.maxX < 0.75 ? "‹ " : (b.maxX > 0.75 && b.minX > 0.25 ? "› " : "")
    linhas.append(lado + s)
}
let etiquetas = (classes.results ?? []).filter { $0.confidence >= 0.3 }.prefix(8)
    .map { $0.identifier.replacingOccurrences(of: "_", with: " ") }
let saida: [String: Any] = ["texto": linhas.joined(separator: "\n"), "etiquetas": Array(etiquetas),
                            "largura": img.width, "altura": img.height]
let dados = try! JSONSerialization.data(withJSONObject: saida, options: [])
FileHandle.standardOutput.write(dados)
FileHandle.standardOutput.write(Data("\n".utf8))
