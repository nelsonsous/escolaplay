import XCTest

/// Testes de interface: a app a sério, no simulador.
final class PianoUITests: XCTestCase {
    override func setUp() {
        continueAfterFailure = false
    }

    private func abrir(_ argumentos: [String]) -> XCUIApplication {
        let app = XCUIApplication()
        app.launchArguments = ["-limpar"] + argumentos
        app.launch()
        return app
    }

    /// A primeira vez: da boas-vindas ao início.
    func testApresentacaoAteAoInicio() {
        let app = abrir([])
        XCTAssertTrue(app.buttons["Começar"].waitForExistence(timeout: 10))
        app.buttons["Começar"].tap()
        XCTAssertTrue(app.buttons["Continuar"].waitForExistence(timeout: 5))
        app.buttons["Continuar"].tap()
        XCTAssertTrue(app.buttons["Fazer isto depois"].waitForExistence(timeout: 5))
        app.buttons["Fazer isto depois"].tap()
        XCTAssertTrue(app.buttons["Continuar"].waitForExistence(timeout: 5))
        app.buttons["Continuar"].tap()
        XCTAssertTrue(app.buttons["Vamos a isso"].waitForExistence(timeout: 5))
        app.buttons["Vamos a isso"].tap()
        // o início, com o cartão para continuar o curso
        XCTAssertTrue(app.buttons["Continuar: O Dó central"].waitForExistence(timeout: 10))
    }

    /// Todos os separadores abrem.
    func testSeparadores() {
        let app = abrir(["-ecra", "hoje"])
        for nome in ["Curso", "Peças", "Treinos", "Ajustes", "Hoje"] {
            let botao = app.tabBars.buttons[nome]
            XCTAssertTrue(botao.waitForExistence(timeout: 10), nome)
            botao.tap()
        }
        app.tabBars.buttons["Curso"].tap()
        XCTAssertTrue(app.staticTexts["O teclado"].waitForExistence(timeout: 5))
    }

    /// O robô toca a lição toda e aparece o resultado.
    func testRoboTocaAteAoResultado() {
        let app = abrir(["-ecra", "tocar", "-robo"])
        let fim = app.buttons["Outra vez"]
        XCTAssertTrue(fim.waitForExistence(timeout: 60), "o resultado não apareceu")
        XCTAssertTrue(app.staticTexts["Excelente!"].exists || app.staticTexts["Muito bem!"].exists)
    }

    /// Uma lição em passos: explicar e ler (no teclado do ecrã não se acerta, mas os passos abrem).
    func testLicaoEmPassos() {
        let app = abrir(["-ecra", "licao"])
        XCTAssertTrue(app.staticTexts["A posição de Dó"].waitForExistence(timeout: 10))
        app.buttons["Continuar"].tap()
        XCTAssertTrue(app.staticTexts["Lê e toca"].waitForExistence(timeout: 5))
    }
}
