import Foundation

/// A partitura de uma peça já arrumada para desenhar, como numa edição impressa: valores escritos (com ligaduras quando
/// uma nota passa a barra ou não cabe numa figura), pausas, hastes, barras de colcheias, acidentes e segundas.
///
/// Unidades: `batida` em semínimas desde o início (o eixo do tempo); `degrau` em meios espaços da pauta
/// (0 = linha de baixo, 2 = segunda linha, … 8 = linha de cima). O desenho converte para pontos.
public struct Gravura: Sendable {
    public enum TipoCabeca: Sendable, Equatable { case semibreve, minima, cheia }

    public struct Cabeca: Sendable, Equatable {
        /// A nota da peça (índice em `Peca.notas`): uma nota ligada tem várias cabeças.
        public var nota: Int
        public var batida: Double
        public var degrau: Int
        public var tipo: TipoCabeca
        /// Numa segunda, a cabeça passa para o outro lado da haste.
        public var deslocada: Bool
        public var sobe: Bool
        public var acidente: Acidente?
        /// Coluna do acidente (0 = encostado à cabeça), para não se sobreporem num acorde.
        public var colunaAcidente: Int
        public var pontos: Int
        /// Degrau do ponto de aumentação (num espaço).
        public var degrauPonto: Int
        public var mao: Mao
        /// Continuação de uma nota ligada (não se toca outra vez).
        public var continuacao: Bool
    }

    public struct Haste: Sendable, Equatable {
        public var batida: Double
        public var mao: Mao
        public var sobe: Bool
        /// Degrau onde a haste nasce (a cabeça mais afastada da ponta).
        public var de: Double
        /// Degrau da ponta.
        public var ate: Double
        /// Bandeiras (só quando a nota não está numa barra).
        public var bandeiras: Int
    }

    public struct Barra: Sendable, Equatable {
        public var mao: Mao
        public var sobe: Bool
        public var batidaInicio: Double
        public var batidaFim: Double
        public var degrauInicio: Double
        public var degrauFim: Double
        /// 0 = barra principal (colcheias), 1 = segunda (semicolcheias), 2 = terceira (fusas).
        public var nivel: Int
        /// Barra curta numa só haste: +1 para a direita, −1 para a esquerda, 0 = entre duas hastes.
        public var gancho: Int
    }

    public struct Pausa: Sendable, Equatable {
        public var batida: Double
        public var duracao: Double
        public var figura: Figura
        public var mao: Mao
        /// Pausa de compasso inteiro (desenha-se ao meio do compasso).
        public var compassoInteiro: Bool
    }

    public struct Ligadura: Sendable, Equatable {
        public var mao: Mao
        public var batidaInicio: Double
        public var batidaFim: Double
        public var degrau: Int
        public var acima: Bool
        public var nota: Int
    }

    public var cabecas: [Cabeca] = []
    public var hastes: [Haste] = []
    public var barras: [Barra] = []
    public var pausas: [Pausa] = []
    public var ligaduras: [Ligadura] = []
    /// Onde começa cada compasso (número e batida); o 0 é a anacrusa.
    public var compassos: [(numero: Int, batida: Double)] = []
    public var claves: [Mao: Clave] = [:]
    public var fim: Double = 0

    // MARK: - Valores escritos

    /// Tiques por semínima (divisível por 2, 3, 4, 8 e 16).
    public static let tiques = 48

    /// As figuras escritas, do maior para o menor valor (em tiques).
    static let valores: [(Int, Figura)] = [
        (192, Figura(tipo: .semibreve, pontuada: false)),
        (144, Figura(tipo: .minima, pontuada: true)),
        (96, Figura(tipo: .minima, pontuada: false)),
        (72, Figura(tipo: .seminima, pontuada: true)),
        (48, Figura(tipo: .seminima, pontuada: false)),
        (36, Figura(tipo: .colcheia, pontuada: true)),
        (24, Figura(tipo: .colcheia, pontuada: false)),
        (18, Figura(tipo: .semicolcheia, pontuada: true)),
        (12, Figura(tipo: .semicolcheia, pontuada: false)),
        (6, Figura(tipo: .fusa, pontuada: false)),
    ]

    static func composto(_ c: Compasso) -> Bool { c.denominador == 8 && c.numerador % 3 == 0 }

    /// A unidade do tempo do compasso, em tiques (semínima, ou semínima com ponto nos compassos compostos).
    static func unidade(_ c: Compasso) -> Int { composto(c) ? 72 : 48 }

    /// Divide uma duração (a começar em `posicao` tiques desde o início do compasso) em figuras escritas, pela regra das
    /// edições: cada figura começa num sítio onde a sua duração faz sentido e não atravessa o meio de um compasso de 4/4.
    public static func dividir(posicao: Int, duracao: Int, compasso: Compasso) -> [(inicio: Int, duracao: Int, figura: Figura)] {
        var res: [(Int, Int, Figura)] = []
        var p = posicao
        var resta = duracao
        let u = unidade(compasso)
        let comp = composto(compasso)
        let quatro = compasso.numerador == 4 && compasso.denominador == 4
        while resta > 0 {
            var escolhido: (Int, Figura)? = nil
            for (v, f) in valores where v <= resta {
                if v >= u {
                    guard p % u == 0 else { continue }
                    if comp && v % u != 0 { continue }
                    if quatro && p != 0 && p < 96 && p + v > 96 { continue }
                } else {
                    // não atravessa o tempo, e começa num sítio próprio desta figura
                    if p % u + v > u { continue }
                    let grelha = f.pontuada ? v / 3 : min(v, 24)
                    if p % grelha != 0 { continue }
                }
                escolhido = (v, f)
                break
            }
            let (v, f) = escolhido ?? (min(resta, 6), Figura(tipo: .fusa, pontuada: false))
            res.append((p, v, f))
            p += v
            resta -= v
        }
        return res
    }

    // MARK: - Gravar

    private struct Segmento {
        var nota: Int
        var mao: Mao
        var inicio: Int
        var duracao: Int
        var figura: Figura
        var ligada: Bool
        var continuacao: Bool
    }

    private struct Acorde {
        var mao: Mao
        var inicio: Int
        var duracao: Int
        var figura: Figura
        var segmentos: [Int]
        var voz: Int = 0
        var sobe = true
        var compasso: Int
    }

    public static func gravar(_ peca: Peca) -> Gravura {
        var g = Gravura()
        let t = Double(tiques)
        let maos = peca.maos
        for m in maos { g.claves[m] = Pauta.clave(para: m) }
        let barra = Int((peca.compasso.batidas * t).rounded())
        let anac = Int((peca.anacrusa * t).rounded())
        func q(_ b: Double) -> Int { Int((b * t / 6).rounded()) * 6 }
        let fimTiques = max(q(peca.fim), 6)
        g.fim = Double(fimTiques) / t

        // os compassos: [início, fim) em tiques
        var limites: [Int] = []
        if anac > 0 { limites.append(0) }
        var b = anac
        while b < fimTiques {
            limites.append(b)
            b += barra
        }
        if limites.isEmpty { limites = [0] }
        func numero(_ i: Int) -> Int { anac > 0 ? i : i + 1 }
        func compassoDe(_ tique: Int) -> Int {
            var lo = 0, hi = limites.count - 1
            while lo < hi {
                let m = (lo + hi + 1) / 2
                if limites[m] <= tique { lo = m } else { hi = m - 1 }
            }
            return lo
        }
        func fimDoCompasso(_ i: Int) -> Int { i + 1 < limites.count ? limites[i + 1] : max(limites[i] + (i == 0 && anac > 0 ? anac : barra), fimTiques) }
        /// Na anacrusa as posições contam-se como no fim de um compasso inteiro.
        func base(_ c: Int) -> Int { c == 0 && anac > 0 ? barra - anac : 0 }
        for (i, l) in limites.enumerated() { g.compassos.append((numero(i), Double(l) / t)) }

        // 1. cada nota em segmentos escritos (partida nas barras e em figuras)
        var segs: [Segmento] = []
        for (i, n) in peca.notas.enumerated() {
            var ini = q(n.inicio)
            let fim = max(q(n.inicio + n.duracao), ini + 6)
            var partes: [(Int, Int, Figura)] = []
            while ini < fim {
                let c = compassoDe(ini)
                let fc = max(fimDoCompasso(c), ini + 6)
                let ate = min(fim, fc)
                for d in dividir(posicao: ini - limites[c] + base(c), duracao: ate - ini, compasso: peca.compasso) {
                    partes.append((limites[c] + d.inicio - base(c), d.duracao, d.figura))
                }
                ini = ate
            }
            for (k, p) in partes.enumerated() {
                segs.append(Segmento(nota: i, mao: n.mao, inicio: p.0, duracao: p.1, figura: p.2,
                                     ligada: k < partes.count - 1, continuacao: k > 0))
            }
        }

        // 2. acordes: a mesma mão, o mesmo início e a mesma figura; durações diferentes ao mesmo tempo são vozes
        var porChave: [String: Int] = [:]
        var acordes: [Acorde] = []
        for (k, s) in segs.enumerated() {
            let chave = "\(s.mao.rawValue)|\(s.inicio)|\(s.duracao)"
            if let a = porChave[chave] {
                acordes[a].segmentos.append(k)
            } else {
                porChave[chave] = acordes.count
                acordes.append(Acorde(mao: s.mao, inicio: s.inicio, duracao: s.duracao, figura: s.figura, segmentos: [k],
                                      compasso: compassoDe(s.inicio)))
            }
        }
        acordes.sort { ($0.mao.rawValue, $0.inicio, $0.duracao) < ($1.mao.rawValue, $1.inicio, $1.duracao) }
        var mesmoInicio: [String: [Int]] = [:]
        for (k, a) in acordes.enumerated() { mesmoInicio["\(a.mao.rawValue)|\(a.inicio)", default: []].append(k) }
        for (_, ks) in mesmoInicio where ks.count > 1 {
            let ordenados = ks.sorted { acordes[$0].duracao < acordes[$1].duracao }
            for (j, k) in ordenados.enumerated() { acordes[k].voz = j == 0 ? 1 : 2 }
        }
        // uma nota que soa enquanto outra da mesma mão (começada antes) continua é de outra voz:
        // a de cima com a haste para cima, a de baixo para baixo
        func media(_ a: Acorde) -> Double {
            Double(a.segmentos.map { peca.notas[segs[$0].nota].tom }.reduce(0, +)) / Double(a.segmentos.count)
        }
        for k in acordes.indices where acordes[k].voz == 0 {
            let a = acordes[k]
            var j = k - 1
            var vistos = 0
            while j >= 0 && vistos < 64 && acordes[j].mao == a.mao {
                let o = acordes[j]
                if o.inicio < a.inicio && o.inicio + o.duracao >= a.inicio + 12 {   // o legato de um MIDI tocado não conta
                    let acima = media(a) >= media(o)
                    acordes[k].voz = acima ? 1 : 2
                    if acordes[j].voz == 0 { acordes[j].voz = acima ? 2 : 1 }
                    break
                }
                j -= 1
                vistos += 1
            }
        }

        let pos: [Int: PosicaoPauta] = Dictionary(uniqueKeysWithValues: peca.notas.indices.map { i in
            (i, Pauta.posicao(tom: peca.notas[i].tom, clave: g.claves[peca.notas[i].mao] ?? .sol, armacao: peca.armacao))
        })
        func degraus(_ a: Acorde) -> [Int] { a.segmentos.map { pos[segs[$0].nota]!.degrau } }

        // 3. barras de colcheias: seguidas, na mesma voz, no mesmo tempo do compasso
        let u = unidade(peca.compasso)
        var grupos: [[Int]] = []
        var porVoz: [String: [Int]] = [:]
        for (k, a) in acordes.enumerated() { porVoz["\(a.mao.rawValue)|\(a.voz)", default: []].append(k) }
        for chave in porVoz.keys.sorted() {
            var atual: [Int] = []
            func fecha() {
                if atual.count >= 2 { grupos.append(atual) }
                atual = []
            }
            for k in porVoz[chave]! {
                let a = acordes[k]
                guard a.figura.tipo.rawValue >= Figura.Tipo.colcheia.rawValue else { fecha(); continue }
                if let ultimo = atual.last {
                    let p = acordes[ultimo]
                    let tempoP = (p.inicio - limites[p.compasso] + base(p.compasso)) / u
                    let tempoA = (a.inicio - limites[a.compasso] + base(a.compasso)) / u
                    if p.compasso == a.compasso && tempoP == tempoA && p.inicio + p.duracao == a.inicio {
                        atual.append(k)
                        continue
                    }
                    fecha()
                }
                atual = [k]
            }
            fecha()
        }
        var noGrupo = [Int: Int]()
        for (gi, gr) in grupos.enumerated() { for k in gr { noGrupo[k] = gi } }

        // 4. direção das hastes
        /// A nota mais afastada da linha do meio decide; abaixo dela, a haste sobe. Na linha do meio ou empate, desce.
        func direcao(_ ds: [Int], voz: Int) -> Bool {
            if voz == 1 { return true }
            if voz == 2 { return false }
            guard let lo = ds.min(), let hi = ds.max() else { return true }
            return 4 - lo > hi - 4
        }
        for gr in grupos {
            let ds = gr.flatMap { degraus(acordes[$0]) }
            let s = direcao(ds, voz: acordes[gr[0]].voz)
            for k in gr { acordes[k].sobe = s }
        }
        for k in acordes.indices where noGrupo[k] == nil { acordes[k].sobe = direcao(degraus(acordes[k]), voz: acordes[k].voz) }

        // 5. acidentes ao longo do compasso (a armação e o que já apareceu)
        var alteracoes: [String: Int] = [:]   // "mão|compasso|letra|oitava" -> alteração em vigor
        let daArmacao = Pauta.alteracoes(peca.armacao)
        var acidenteDoSegmento = [Int: Acidente]()
        for (k, s) in segs.enumerated().sorted(by: { ($0.element.inicio, $0.offset) < ($1.element.inicio, $1.offset) }) {
            let e = Pauta.escrita(peca.notas[s.nota].tom, armacao: peca.armacao)
            let c = compassoDe(s.inicio)
            let chave = "\(s.mao.rawValue)|\(c)|\(e.letra)|\(e.oitava)"
            let vigor = alteracoes[chave] ?? daArmacao[e.letra]
            if s.continuacao {
                alteracoes[chave] = e.alteracao   // a ligada não repete o acidente
                continue
            }
            if e.alteracao != vigor {
                acidenteDoSegmento[k] = e.alteracao == 0 ? .bequadro : e.alteracao > 0 ? .sustenido : .bemol
            }
            alteracoes[chave] = e.alteracao
        }

        // 6. cabeças, segundas, colunas dos acidentes, pontos e hastes
        var hasteDoAcorde = [Int: Int]()
        for (k, a) in acordes.enumerated() {
            let ordem = a.segmentos.sorted { pos[segs[$0].nota]!.degrau < pos[segs[$1].nota]!.degrau }
            let ds = ordem.map { pos[segs[$0].nota]!.degrau }
            var deslocadas = Array(repeating: false, count: ordem.count)
            if a.sobe || a.figura.tipo == .semibreve {
                for i in 1..<max(ordem.count, 1) where ds[i] - ds[i - 1] == 1 && !deslocadas[i - 1] { deslocadas[i] = true }
            } else {
                for i in stride(from: ordem.count - 2, through: 0, by: -1) where ds[i + 1] - ds[i] == 1 && !deslocadas[i + 1] {
                    deslocadas[i] = true
                }
            }
            // acidentes de cima para baixo, em colunas
            var colunas: [(Int, Int)] = []   // (degrau, coluna)
            var colunaDe = [Int: Int]()
            for i in stride(from: ordem.count - 1, through: 0, by: -1) where acidenteDoSegmento[ordem[i]] != nil {
                var c = 0
                while colunas.contains(where: { $0.1 == c && abs($0.0 - ds[i]) < 6 }) { c += 1 }
                colunas.append((ds[i], c))
                colunaDe[i] = c
            }
            let tipo: TipoCabeca = a.figura.tipo == .semibreve ? .semibreve : a.figura.tipo == .minima ? .minima : .cheia
            for (i, sk) in ordem.enumerated() {
                let s = segs[sk]
                let d = ds[i]
                g.cabecas.append(Cabeca(nota: s.nota, batida: Double(s.inicio) / t, degrau: d, tipo: tipo,
                                        deslocada: deslocadas[i], sobe: a.sobe, acidente: acidenteDoSegmento[sk],
                                        colunaAcidente: colunaDe[i] ?? 0, pontos: a.figura.pontuada ? 1 : 0,
                                        degrauPonto: d % 2 == 0 ? d + 1 : d, mao: s.mao, continuacao: s.continuacao))
                // os segmentos de uma nota estão seguidos
                if s.ligada, sk + 1 < segs.count, segs[sk + 1].nota == s.nota {
                    g.ligaduras.append(Ligadura(mao: s.mao, batidaInicio: Double(s.inicio) / t,
                                                batidaFim: Double(segs[sk + 1].inicio) / t, degrau: d, acima: !a.sobe, nota: s.nota))
                }
            }
            guard a.figura.tipo != .semibreve, let menor = ds.first, let maior = ds.last else { continue }
            let bandeiras = noGrupo[k] == nil ? max(0, a.figura.tipo.rawValue - Figura.Tipo.seminima.rawValue) : 0
            let extra = Double(max(0, bandeiras - 1))   // as bandeiras de semicolcheia pedem haste mais longa
            hasteDoAcorde[k] = g.hastes.count
            if a.sobe {
                g.hastes.append(Haste(batida: Double(a.inicio) / t, mao: a.mao, sobe: true, de: Double(menor),
                                      ate: max(Double(maior) + 7 + extra, 4), bandeiras: bandeiras))
            } else {
                g.hastes.append(Haste(batida: Double(a.inicio) / t, mao: a.mao, sobe: false, de: Double(maior),
                                      ate: min(Double(menor) - 7 - extra, 4), bandeiras: bandeiras))
            }
        }

        // 7. as barras: a linha das pontas, com inclinação de no máximo um espaço, e as hastes até ela
        for gr in grupos {
            let a0 = acordes[gr[0]]
            let sobe = a0.sobe
            let x = gr.map { Double(acordes[$0].inicio) / t }
            let extremos = gr.map { k -> Double in
                let ds = degraus(acordes[k])
                return Double(sobe ? ds.max()! : ds.min()!)
            }
            let niveis = gr.map { max(1, acordes[$0].figura.tipo.rawValue - Figura.Tipo.seminima.rawValue) }
            let comprimento = 7.0
            var y0 = sobe ? extremos[0] + comprimento : extremos[0] - comprimento
            var y1 = sobe ? extremos.last! + comprimento : extremos.last! - comprimento
            let inclinacao = max(-2, min(2, (y1 - y0) / 2))
            y1 = y0 + inclinacao
            func linha(_ xi: Double) -> Double {
                let dx = x.last! - x[0]
                return dx > 0 ? y0 + (y1 - y0) * (xi - x[0]) / dx : y0
            }
            // cada haste com pelo menos 2,5 espaços (mais 0,75 por barra a mais)
            var subir = 0.0
            for i in gr.indices {
                let minimo = 5.0 + 1.5 * Double(niveis[i] - 1)
                let falta = sobe ? (extremos[i] + minimo) - linha(x[i]) : linha(x[i]) - (extremos[i] - minimo)
                subir = max(subir, falta)
            }
            // notas fora da pauta: a barra chega à linha do meio
            let meio = gr.indices.map { sobe ? 4 - linha(x[$0]) : linha(x[$0]) - 4 }.max() ?? 0
            subir = max(subir, meio)
            y0 += sobe ? subir : -subir
            y1 += sobe ? subir : -subir
            for (i, k) in gr.enumerated() {
                let ds = degraus(acordes[k])
                let ponta = linha(x[i])
                if let h = hasteDoAcorde[k] {
                    g.hastes[h].ate = ponta
                    g.hastes[h].de = Double(sobe ? ds.min()! : ds.max()!)
                }
            }
            g.barras.append(Barra(mao: a0.mao, sobe: sobe, batidaInicio: x[0], batidaFim: x.last!, degrauInicio: y0,
                                  degrauFim: y1, nivel: 0, gancho: 0))
            // barras secundárias
            for nivel in 1...2 {
                let passo = sobe ? -1.5 * Double(nivel) : 1.5 * Double(nivel)
                var i = 0
                while i < gr.count {
                    guard niveis[i] > nivel else { i += 1; continue }
                    var j = i
                    while j + 1 < gr.count && niveis[j + 1] > nivel { j += 1 }
                    if j > i {
                        g.barras.append(Barra(mao: a0.mao, sobe: sobe, batidaInicio: x[i], batidaFim: x[j],
                                              degrauInicio: linha(x[i]) + passo, degrauFim: linha(x[j]) + passo,
                                              nivel: nivel, gancho: 0))
                    } else {
                        let gancho = i == 0 ? 1 : -1
                        g.barras.append(Barra(mao: a0.mao, sobe: sobe, batidaInicio: x[i], batidaFim: x[i],
                                              degrauInicio: linha(x[i]) + passo, degrauFim: linha(x[i]) + passo,
                                              nivel: nivel, gancho: gancho))
                    }
                    i = j + 1
                }
            }
        }

        // 8. pausas: o que fica por tocar em cada compasso, em cada mão
        for m in maos {
            for c in limites.indices {
                let ini = limites[c]
                let fimC = fimDoCompasso(c)
                guard fimC > ini else { continue }
                var cobertos = segs.filter { $0.mao == m && $0.inicio < fimC && $0.inicio + $0.duracao > ini }
                    .map { (max($0.inicio, ini), min($0.inicio + $0.duracao, fimC)) }
                    .sorted { $0.0 < $1.0 }
                if cobertos.isEmpty {
                    let ultimoCompleto = c == limites.count - 1 && fimTiques < fimC
                    if !ultimoCompleto {
                        let inteiro = c == 0 && anac > 0
                            ? Figura(tipo: .seminima, pontuada: false)
                            : Figura(tipo: .semibreve, pontuada: false)
                        if c == 0 && anac > 0 {
                            for d in dividir(posicao: barra - anac, duracao: anac, compasso: peca.compasso) {
                                g.pausas.append(Pausa(batida: Double(ini + d.inicio - (barra - anac)) / t, duracao: Double(d.duracao) / t,
                                                      figura: d.figura, mao: m, compassoInteiro: false))
                            }
                        } else {
                            g.pausas.append(Pausa(batida: Double(ini) / t, duracao: Double(fimC - ini) / t, figura: inteiro,
                                                  mao: m, compassoInteiro: true))
                        }
                    }
                    continue
                }
                // juntar o que se sobrepõe e preencher os buracos
                var juntos: [(Int, Int)] = []
                for cv in cobertos {
                    if let u = juntos.last, cv.0 <= u.1 { juntos[juntos.count - 1].1 = max(u.1, cv.1) } else { juntos.append(cv) }
                }
                cobertos = juntos
                var p = ini
                let ate = min(fimC, max(fimTiques, cobertos.last!.1))
                for cv in cobertos + [(ate, ate)] {
                    if cv.0 > p {
                        // posição dentro do compasso: na anacrusa, conta-se a partir do fim
                        let base = c == 0 && anac > 0 ? barra - anac : 0
                        for d in dividir(posicao: p - ini + base, duracao: cv.0 - p, compasso: peca.compasso) {
                            g.pausas.append(Pausa(batida: Double(ini + d.inicio - base) / t, duracao: Double(d.duracao) / t,
                                                  figura: d.figura, mao: m, compassoInteiro: false))
                        }
                    }
                    p = max(p, cv.1)
                }
            }
        }

        g.cabecas.sort { ($0.batida, $0.degrau) < ($1.batida, $1.degrau) }
        g.hastes.sort { $0.batida < $1.batida }
        g.barras.sort { $0.batidaInicio < $1.batidaInicio }
        g.pausas.sort { $0.batida < $1.batida }
        g.ligaduras.sort { $0.batidaInicio < $1.batidaInicio }
        return g
    }
}
