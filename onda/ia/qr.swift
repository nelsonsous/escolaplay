// qr: o codigo QR de um texto, em PNG no stdout (o CoreImage do macOS). A janela (ia/janela.py) mostra-o para o iPhone
// abrir a IA Livre na rede de casa; compila-o da primeira vez para ~/Library/Caches/IA Livre/qr (swiftc).
//   qr "http://..." > qr.png
import CoreImage
import Foundation
import ImageIO
import UniformTypeIdentifiers

let texto = CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : ""
guard let f = CIFilter(name: "CIQRCodeGenerator") else { exit(1) }
f.setValue(Data(texto.utf8), forKey: "inputMessage")
f.setValue("M", forKey: "inputCorrectionLevel")
// 10 pixeis por modulo e sem suavizar (os modulos ficam quadrados e nitidos)
guard let qr = f.outputImage?.samplingNearest().transformed(by: CGAffineTransform(scaleX: 10, y: 10)),
      let cg = CIContext().createCGImage(qr, from: qr.extent) else { exit(1) }
let dados = NSMutableData()
guard let destino = CGImageDestinationCreateWithData(dados, UTType.png.identifier as CFString, 1, nil) else { exit(1) }
CGImageDestinationAddImage(destino, cg, nil)
guard CGImageDestinationFinalize(destino) else { exit(1) }
FileHandle.standardOutput.write(dados as Data)
