import SwiftUI
import UserNotifications
import PianoCore

/// O lembrete diário (notificação local, sem servidor).
enum Lembretes {
    static let id = "piano.lembrete"

    static func pedirEAgendar(minutos: Int, _ fim: @escaping (Bool) -> Void) {
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge]) { ok, _ in
            if ok { agendar(minutos: minutos) }
            DispatchQueue.main.async { fim(ok) }
        }
    }

    static func agendar(minutos: Int) {
        let c = UNUserNotificationCenter.current()
        c.removePendingNotificationRequests(withIdentifiers: [id])
        let conteudo = UNMutableNotificationContent()
        conteudo.title = "Hora do piano"
        conteudo.body = "Uns minutos hoje e a sequência continua."
        conteudo.sound = .default
        var d = DateComponents()
        d.hour = minutos / 60
        d.minute = minutos % 60
        c.add(UNNotificationRequest(identifier: id, content: conteudo, trigger: UNCalendarNotificationTrigger(dateMatching: d, repeats: true)))
    }

    static func cancelar() { UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: [id]) }
}

/// A primeira vez: boas-vindas, como tocas, ligar o piano, por onde começar e o objetivo.
struct PrimeiraVezView: View {
    @Environment(Instrumento.self) private var instrumento
    @AppStorage(Chave.primeiraVez) private var feita = false
    @AppStorage(Chave.objetivoMinutos) private var objetivo = 15
    @AppStorage(Chave.licaoInicial) private var licaoInicial = ""
    @AppStorage(Chave.desbloquearTudo) private var desbloquearTudo = false
    @AppStorage(Chave.lembrete) private var lembrete = false
    @AppStorage(Chave.horaLembrete) private var horaLembrete = 19 * 60

    @State private var pagina = 0
    @State private var bluetooth = false
    @State private var teclaOuvida: Int?
    @State private var nivel = 0

    private let total = 5

    var body: some View {
        ZStack {
            Tema.fundoEscuro.ignoresSafeArea()
            VStack(spacing: 0) {
                HStack(spacing: 6) {
                    ForEach(0..<total, id: \.self) { i in
                        Capsule().fill(i <= pagina ? Color.white : Color.white.opacity(0.2)).frame(height: 5)
                    }
                }
                .padding(.horizontal, 24)
                .padding(.top, 16)
                Group {
                    switch pagina {
                    case 0: boasVindas
                    case 1: comoTocas
                    case 2: ligar
                    case 3: porOndeComecar
                    default: objetivoDiario
                    }
                }
                .transition(.asymmetric(insertion: .move(edge: .trailing).combined(with: .opacity), removal: .opacity))
                .frame(maxHeight: .infinity)
            }
        }
        .environment(\.colorScheme, .dark)
        .sheet(isPresented: $bluetooth) { BluetoothMIDIView { bluetooth = false }.ignoresSafeArea() }
        .onChange(of: pagina) { _, p in
            if p == 2 {
                teclaOuvida = nil
                instrumento.ouvinte = { e in if e.ligada { teclaOuvida = e.tom; Toque.sucesso() } }
            } else {
                instrumento.ouvinte = nil
            }
        }
    }

    private func seguinte() {
        Toque.leve()
        withAnimation(.spring(response: 0.45, dampingFraction: 0.85)) { pagina = min(pagina + 1, total - 1) }
    }

    private func titulo(_ t: String, _ texto: String) -> some View {
        VStack(spacing: 12) {
            Text(t).font(.arredondada(.largeTitle, .bold)).multilineTextAlignment(.center)
            Text(texto).font(.body).foregroundStyle(.white.opacity(0.75)).multilineTextAlignment(.center)
        }
        .foregroundStyle(.white)
        .padding(.horizontal, 28)
    }

    private var boasVindas: some View {
        VStack(spacing: 28) {
            Spacer()
            ZStack {
                RoundedRectangle(cornerRadius: 40, style: .continuous)
                    .fill(Tema.gradiente(0))
                    .frame(width: 150, height: 150)
                    .shadow(color: Tema.azul.opacity(0.6), radius: 30)
                Image(systemName: "pianokeys").font(.system(size: 64, weight: .bold)).foregroundStyle(.white)
            }
            titulo("Bem-vindo ao Piano", "Aprende a tocar com o teu piano. A app ouve cada nota, diz-te o que correu bem e o que praticar a seguir.")
            Spacer()
            Button("Começar", action: seguinte).buttonStyle(BotaoPrincipal()).padding(.horizontal, 28).padding(.bottom, 30)
        }
    }

    private var comoTocas: some View {
        VStack(spacing: 22) {
            Spacer()
            titulo("Como vais tocar?", "Muda-se a qualquer altura nos Ajustes.")
            VStack(spacing: 12) {
                opcao("Piano digital", "Por cabo USB ou Bluetooth (MIDI): a app ouve tudo, até os acordes.", "pianokeys",
                      instrumento.entrada == .midi) { instrumento.mudarEntrada(.midi) }
                opcao("Piano acústico", "Pelo microfone do iPhone: uma nota de cada vez.", "mic.fill",
                      instrumento.entrada == .microfone) { instrumento.mudarEntrada(.microfone) }
            }
            .padding(.horizontal, 24)
            Spacer()
            Button("Continuar", action: seguinte).buttonStyle(BotaoPrincipal()).padding(.horizontal, 28).padding(.bottom, 30)
        }
    }

    private func opcao(_ t: String, _ texto: String, _ icone: String, _ escolhida: Bool, _ acao: @escaping () -> Void) -> some View {
        Button {
            Toque.selecao()
            acao()
        } label: {
            HStack(spacing: 14) {
                Image(systemName: icone).font(.title2.weight(.bold)).frame(width: 44)
                VStack(alignment: .leading, spacing: 3) {
                    Text(t).font(.arredondada(.headline, .bold))
                    Text(texto).font(.caption).foregroundStyle(.white.opacity(0.7)).multilineTextAlignment(.leading)
                }
                Spacer()
                Image(systemName: escolhida ? "checkmark.circle.fill" : "circle").font(.title2)
                    .foregroundStyle(escolhida ? Tema.verde : .white.opacity(0.4))
            }
            .foregroundStyle(.white)
            .padding(16)
            .background(.white.opacity(escolhida ? 0.14 : 0.07), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
            .overlay(RoundedRectangle(cornerRadius: 20, style: .continuous).stroke(escolhida ? Tema.verde : .clear, lineWidth: 2))
        }
        .buttonStyle(.plain)
    }

    private var ligar: some View {
        VStack(spacing: 22) {
            Spacer()
            if instrumento.entrada == .midi {
                titulo("Liga o piano", "Por USB: o cabo do piano ao iPhone (com o adaptador). Por Bluetooth: no botão em baixo.")
                HStack(spacing: 10) {
                    Circle().fill(instrumento.temMIDI ? Tema.verde : Tema.ambar).frame(width: 10, height: 10)
                    Text(instrumento.temMIDI ? instrumento.dispositivos.joined(separator: ", ") : "À espera do piano…")
                        .font(.arredondada(.headline, .semibold)).foregroundStyle(.white)
                }
                Button { bluetooth = true } label: { Label("Ligar por Bluetooth", systemImage: "dot.radiowaves.left.and.right") }
                    .buttonStyle(BotaoSecundario())
                    .frame(maxWidth: 280)
            } else {
                titulo("Experimenta o microfone", "Põe o iPhone em cima do piano, perto das cordas, e toca uma nota.")
                if let e = instrumento.erroMicrofone {
                    Text(e).font(.subheadline).foregroundStyle(Tema.ambar).multilineTextAlignment(.center).padding(.horizontal)
                }
            }
            VStack(spacing: 8) {
                Image(systemName: teclaOuvida == nil ? "hand.point.down.fill" : "checkmark.seal.fill")
                    .font(.system(size: 44)).foregroundStyle(teclaOuvida == nil ? .white.opacity(0.6) : Tema.verde)
                    .symbolEffect(.bounce, value: teclaOuvida)
                Text(teclaOuvida.map { "Ouvi o \(Nota.nome($0, comOitava: true))!" } ?? "Toca uma tecla para confirmar")
                    .font(.arredondada(.title3, .bold)).foregroundStyle(.white)
            }
            .padding(.top, 10)
            Spacer()
            Button(teclaOuvida == nil ? "Fazer isto depois" : "Continuar", action: seguinte)
                .buttonStyle(BotaoPrincipal())
                .padding(.horizontal, 28)
                .padding(.bottom, 30)
        }
    }

    private var porOndeComecar: some View {
        VStack(spacing: 22) {
            Spacer()
            titulo("Por onde começamos?", "O curso adapta-se: podes sempre voltar atrás.")
            VStack(spacing: 12) {
                opcao("Nunca toquei", "Começa no Dó central.", "leaf.fill", nivel == 0) { nivel = 0 }
                opcao("Sei umas músicas", "Começa nas duas mãos.", "music.note", nivel == 1) { nivel = 1 }
                opcao("Leio pauta", "Começa nas escalas; todas as lições abertas.", "music.note.list", nivel == 2) { nivel = 2 }
            }
            .padding(.horizontal, 24)
            Spacer()
            Button("Continuar") {
                switch nivel {
                case 1: licaoInicial = "4.1"; desbloquearTudo = true
                case 2: licaoInicial = "7.1"; desbloquearTudo = true
                default: licaoInicial = ""; desbloquearTudo = false
                }
                seguinte()
            }
            .buttonStyle(BotaoPrincipal())
            .padding(.horizontal, 28)
            .padding(.bottom, 30)
        }
    }

    private var objetivoDiario: some View {
        VStack(spacing: 22) {
            Spacer()
            titulo("Um pouco todos os dias", "Mais vale dez minutos por dia do que uma hora ao domingo.")
            HStack(spacing: 10) {
                ForEach([5, 10, 15, 20, 30], id: \.self) { m in
                    Button {
                        Toque.selecao()
                        objetivo = m
                    } label: {
                        VStack(spacing: 2) {
                            Text("\(m)").font(.arredondada(.title2, .heavy))
                            Text("min").font(.caption)
                        }
                        .foregroundStyle(.white)
                        .frame(width: 58, height: 64)
                        .background(objetivo == m ? AnyShapeStyle(Tema.gradiente(0)) : AnyShapeStyle(Color.white.opacity(0.08)),
                                    in: RoundedRectangle(cornerRadius: 16, style: .continuous))
                    }
                    .buttonStyle(.plain)
                }
            }
            VStack(spacing: 10) {
                Toggle(isOn: $lembrete) {
                    Label("Lembrar-me todos os dias", systemImage: "bell.fill").foregroundStyle(.white)
                }
                if lembrete {
                    DatePicker("Às", selection: Binding(get: { dataDe(horaLembrete) }, set: { horaLembrete = minutosDe($0) }),
                               displayedComponents: .hourAndMinute)
                        .foregroundStyle(.white)
                }
            }
            .tint(Tema.verde)
            .padding(16)
            .background(.white.opacity(0.07), in: RoundedRectangle(cornerRadius: 20, style: .continuous))
            .padding(.horizontal, 24)
            Spacer()
            Button("Vamos a isso") {
                if lembrete {
                    Lembretes.pedirEAgendar(minutos: horaLembrete) { ok in if !ok { lembrete = false } }
                }
                Toque.sucesso()
                feita = true
            }
            .buttonStyle(BotaoPrincipal())
            .padding(.horizontal, 28)
            .padding(.bottom, 30)
        }
    }
}

func dataDe(_ minutos: Int) -> Date {
    Calendar.current.date(bySettingHour: minutos / 60, minute: minutos % 60, second: 0, of: Date()) ?? Date()
}

func minutosDe(_ data: Date) -> Int {
    let c = Calendar.current.dateComponents([.hour, .minute], from: data)
    return (c.hour ?? 19) * 60 + (c.minute ?? 0)
}
