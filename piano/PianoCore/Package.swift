// swift-tools-version:5.9
import PackageDescription

// O núcleo da app Piano: tudo o que não precisa de ecrã, som ou MIDI do iPhone.
// Corre e testa-se também em Linux (`swift test`).
let package = Package(
    name: "PianoCore",
    platforms: [.iOS(.v17), .macOS(.v14)],
    products: [.library(name: "PianoCore", targets: ["PianoCore"])],
    targets: [
        .target(name: "PianoCore"),
        .testTarget(name: "PianoCoreTests", dependencies: ["PianoCore"]),
    ]
)
