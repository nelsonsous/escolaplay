// Problemas passo a passo (3.º ano): a teoria de cada tema e o treino em quatro etapas (ler, pensar, calcular, responder).
import { h, md, num, plural, enche, baralha, calmo } from '../nucleo/util.js';
import { perfil, ganha, dia } from '../nucleo/estado.js';
import { dado } from '../nucleo/dado.js';
import { ACOES, TEMAS, escreve } from '../../conteudo/problemas.js';
import { problema, conta, desenho, opcoes, partes, forma, prova, nivelDe, apoioDe, podeDois, anota, escolhe, PISTAS, LER, PENSAR, CALCULAR, RESPONDER } from '../nucleo/problemas.js';
import { btn, redondo, ic, img, vai, topo, pip, ouve, confirma, confetes } from '../ui/base.js';
import { visual } from '../ui/visuais.js';
import { cala } from '../nucleo/voz.js';
import { som } from '../nucleo/som.js';

const ETAPAS = [['Ler', 'ler', 'O que sei e o que quero saber.'], ['Pensar', 'cerebro', 'Desenho a história em barras.'], ['Calcular', 'c_maismenos', 'Faço a conta, por partes.'], ['Responder', 'escrita', 'Escrevo a frase e confirmo.']];
const TOTAL = 3, XP = 15, cena = (c, op) => img(`media/figuras/${c}.webp`, '', op), nivel = n => h('span.prob-nv', { 'aria-label': n ? `Nível ${n} de 4` : 'Por começar' }, [1, 2, 3, 4].map(i => h(i <= n ? 'i.on' : 'i')));

/** Página dos pais: quantos problemas, o nível de cada tema e o passo que mais pede ajuda. */
export function problemasPais(p) {
  if (p.ano !== 3 || !p.prob?.n) return null; const H = p.prob.hist || {}, T = TEMAS.filter(t => H[t.id]?.length), l = T.flatMap(t => H[t.id]);
  const [m] = [[LER, 'Ler', 'Peça-lhe para contar a história por palavras suas, sem falar logo da conta.'], [PENSAR, 'Pensar', 'Peça-lhe para desenhar a história em barras antes de escolher a conta.'], [CALCULAR, 'Calcular', 'Façam a conta por partes, em voz alta.'], [RESPONDER, 'Responder', 'Peça-lhe para dizer a frase inteira da resposta.']].map(([b, n, d]) => ({ n, d, k: l.filter(e => e[1] & b).length })).sort((a, b) => b.k - a.k);
  return h('div.cart', h('h3', 'Problemas passo a passo'), h('p.sec.peq', `${plural(p.prob.n, 'problema resolvido', 'problemas resolvidos')}. O nível vai de 1 a 4 e sobe quando a ajuda já não faz falta.`), h('table.tabela.fina', h('thead', h('tr', h('th', 'Tema'), h('th', 'Nível'))), h('tbody', T.map(t => h('tr', h('td', t.nome), h('td', nivel(nivelDe(p, t.id))))))), m.k > 1 ? h('p', { style: 'margin-top:14px' }, `O passo que mais pede ajuda é «${m.n}». ${m.d}`) : null);
}

/** Rotas: problemas · problemas/treino · problemas/<tema> · problemas/<tema>/treino */
export function problemas(a, b) {
  const p = perfil(), T = TEMAS.find(t => t.id === a); if (p.ano !== 3) return null;
  return a === 'treino' ? treina(p) : T && b === 'treino' ? treina(p, T) : T ? teoria(T) : entrada(p);
}

function entrada(p) {
  const feitos = p.prob?.n || 0, cartao = T => h('button.cart.linha.toque', { type: 'button', onclick: () => { som('toque'); vai('problemas/' + T.id); } }, h('span.bola2', ic(T.ico)), h('span.cresce', h('b', T.nome), h('small.sec', T.diz), nivel(p.prob?.hist?.[T.id] ? nivelDe(p, T.id) : 0)), ic('dir'));
  const como = h('div.cart.prob-como', cena('cena-feira', { loading: 'eager' }), h('div', h('div.linha', h('h2.cresce', 'Os 4 passos'), ouve(() => [como.querySelector('ol')])), h('ol.prob-4', ETAPAS.map(([t, i, d], k) => h('li', h('span.bola2', ic(i)), h('span', h('b', `${k + 1}. ${t}`), h('span', d)))))));
  return Object.assign(h('section.tela', { dados: { disc: 'mat' } }, topo({ voltar: 'treino', titulo: 'Problemas' }), h('div.rola', h('div.meio.largo.pilha', como, btn('Resolver 3 problemas', () => vai('problemas/treino'), { i: 'play', cls: 'toda' }), btn('Folha para imprimir', () => vai('papel/problemas'), { i: 'impressora', cls: 'claro toda' }), feitos ? h('p.sec', { style: 'text-align:center' }, `Já resolveste ${plural(feitos, 'problema', 'problemas')}.`) : null,
    h('h2', 'Aprende e treina um tema'), h('div.grelha', { style: { '--min': '300px' } }, TEMAS.map(cartao))))), { aba: 'treino' });
}

function teoria(T) {
  const caso = c => { const e = h('article.cart.prob-caso', h('div', cena(c.cena, { loading: 'eager' }), h('div.linha', h('h3.cresce', c.t), ouve(() => [e.querySelector('.txt'), e.querySelector('.sec')])), h('p.txt', { html: md(c.h) })), h('div', visual({ ...c.d }), h('div.prob-ct.nao-ler', c.c.map(x => h('span', x))), h('p.sec', { html: md(c.n) }))); return e; };
  return Object.assign(h('section.tela', { dados: { disc: 'mat' } }, topo({ voltar: 'problemas', titulo: T.nome, direita: redondo('impressora', 'Folha para imprimir', () => vai('papel/problemas/' + T.id)) }), h('div.rola', h('div.meio.largo.pilha', h('div.pergunta.fala.prob-diz', pip('aponta'), h('div.bal', ouve(() => [document.querySelector('.prob-diz .bal p')]), h('p', { html: md(T.ideia) }))), T.casos.map(caso))), h('footer.rodape', h('div.meio', btn('Treinar 3 problemas', () => vai(`problemas/${T.id}/treino`), { i: 'play', cls: 'toda' })))), { aba: null });
}

// ——— onde se escreve um número, uma hora ou uma duração ———
function campo({ k, uni }, mexeu) {
  const dois = k === 'h' || k === 'd', v = dois ? ['', ''] : [''], max = j => k === 'h' ? 2 : k === 'd' ? 2 - !j : k === 'n' ? 5 : 3; let i = 0, fim = false;
  const cx = v.map((_, j) => h('button.cx', { type: 'button', 'aria-label': dois ? (j ? 'Minutos' : 'Horas') : 'Resultado', onclick: () => { if (!fim) { i = j; pinta(); } } })), s = t => h('small', t), el = h('span.cp-n.nao-ler', k === 'h' ? [cx[0], h('b', ':'), cx[1]] : k === 'd' ? [cx[0], s('h'), cx[1], s('min')] : [cx[0], k === 'n' ? (uni ? s(uni) : null) : s(k === 'm' ? 'min' : 'h')]);
  const pinta = () => { cx.forEach((b, j) => { b.textContent = v[j]; b.classList.toggle('on', j === i && !fim && el.classList.contains('viva')); }); mexeu?.(); };
  return { el, k, viva(s) { el.classList.toggle('viva', s); pinta(); }, poe(d) { if (fim) return; el.classList.remove('mal'); if (v[i].length >= max(i)) { if (dois && !i) i = 1; else return; } v[i] += d; if (dois && !i && v[0].length >= max(0)) i = 1; pinta(); }, apaga() { if (fim) return; if (!v[i] && i) i--; v[i] = v[i].slice(0, -1); pinta(); }, salta() { if (dois && !fim) { i = 1 - i; pinta(); } },
    completo: () => k === 'h' ? !!v[0] && v[1].length === 2 : v.some(x => x), valor: () => dois ? v[0] * 60 + +v[1] : +v[0], limpa() { v.fill(''); i = 0; pinta(); el.classList.add('mal'); },
    certo(r) { if (dois) { v[0] = k === 'd' && r < 60 ? '' : String(Math.floor(r / 60) % 24); v[1] = String(r % 60).padStart(k === 'h' ? 2 : 1, '0'); } else v[0] = num(r); fim = true; el.classList.remove('mal', 'viva'); el.classList.add('ok'); pinta(); } };
}

function treina(p, T) {
  const s = dado(), feitos = [], resolvidos = [], t0 = Date.now(); let P, ap, aj = 0, ip = 0, sabe = [], quer = false, custou = false, vivo = true, ativo = null, xp = 0, erros = 0, toca = null, ajuda = null;
  const et = h('ol.prob-et', ETAPAS.map(([t, i]) => h('li', { 'aria-label': t }, ic(i), h('b', t)))), cont = h('span.cont'), foto = h('div.prob-foto'), conto = h('div.conto'), ver = btn('Ver a história', () => { const v = grelha.classList.toggle('ver'); ver.lastChild.textContent = v ? 'Esconder a história' : 'Ver a história'; }, { i: 'livro', cls: 'claro peq ver-h' }), sei = h('div.sei'), lado = h('div.prob-h', foto, conto, ver);
  const boneco = pip('le'), bal = h('div.bal', { 'aria-live': 'polite' }), diz = (t, pose = 'pensa') => { const q = h('p', { html: md(t) }); bal.replaceChildren(ouve(() => [q, ...corpo.querySelectorAll('.prob-sub')]), q); boneco.src = `media/personagens/pip-${pose}.webp`; }, corpo = h('div.prob-c'), grelha = h('div.meio.largo.prob-g', h('div.pergunta.fala.prob-diz', boneco, bal), lado, sei, corpo);
  const rol = h('div.palco-ex', grelha), pe = h('footer.rodape'), tela = h('section.tela.leitor.prob', { dados: { disc: 'mat' } }, topo({ voltar: sai, i: 'fechar' }), rol, pe); tela.querySelector('.tit').replaceWith(et); tela.firstChild.append(cont);
  const larga = matchMedia('(min-width:740px)'), poeSei = () => larga.matches && grelha.classList.contains('fora') ? lado.append(sei) : grelha.insertBefore(sei, corpo); larga.addEventListener('change', poeSei); // no iPad, os factos ficam por baixo da história
  const pede = b => { aj |= b; }, sobe = () => { rol.scrollTop = 0; }, entra = e => { e.classList.add('entra-ex'); return e; };
  /** Rodapé: botão de ajuda (enquanto houver) e botão principal. */
  const rodape = (t, f, { i, ajuda: a, off } = {}) => { ajuda = a; const b = btn(t, f, { i, cls: 'principal', depois: true }); b.disabled = !!off; enche(pe, h('div.meio', a ? btn('Ajuda', () => ajuda?.(), { i: 'dica', cls: 'claro dica' }) : null, b)); return b; };
  const espera = (t, a) => rodape(t, null, { off: true, ajuda: a });
  function etapa(k) { erros = 0; ativo = null; [...et.children].forEach((l, i) => { l.className = i < k ? 'f' : i === k ? 'on' : ''; l.toggleAttribute('aria-current', i === k); }); grelha.classList.toggle('fora', k > 0); grelha.classList.remove('ver'); corpo.hidden = false; poeSei(); ver.lastChild.textContent = 'Ver a história'; tela.dataset.etapa = k; cala(); }
  function sai() { if (!resolvidos.length && !tela.dataset.mexeu) return fecha(), vai(T ? 'problemas/' + T.id : 'problemas'); confirma('Queres parar aqui?', 'O que já resolveste fica guardado.', 'Parar', 'Continuar').then(x => { if (x) { resolvidos.length ? final() : (fecha(), vai(T ? 'problemas/' + T.id : 'problemas')); } }); }
  function fecha() { vivo = false; larga.removeEventListener('change', poeSei); cala(); removeEventListener('keydown', teclas); }
  function teclas(e) {
    if (!vivo || document.querySelector('dialog[open]')) return; if (!tela.isConnected) return fecha();
    if (e.key === 'Enter') { const b = pe.querySelector('.principal:not(:disabled)'); if (b && e.target.tagName !== 'BUTTON') { e.preventDefault(); b.click(); } } else if (ativo && /^\d$/.test(e.key)) ativo.poe(e.key); else if (ativo && e.key === 'Backspace') { e.preventDefault(); ativo.apaga(); } else if (ativo && /^[:→]$|ArrowRight/.test(e.key)) ativo.salta();
  }
  addEventListener('keydown', teclas);

  // ——— a história, com frases e números onde se pode tocar ———
  function desenhaConto() {
    const frase = (i, ...c) => h('span.fr-h', { onclick: () => toca?.(i) }, ...c), dadoB = x => h('button.dado', { type: 'button', dados: { k: x.k }, onclick: e => { if (toca?.numero) { e.stopPropagation(); toca.numero(x.k, e.currentTarget); } } }, x.s);
    enche(foto, cena(P.cena, { loading: 'eager', fetchpriority: 'high' }), h('small', 'Os números estão no texto.')); const txt = h('p', P.frases.map((f, i) => [frase(i, f.map(x => x.k ? dadoB(x) : h('span', { html: md(x) }))), ' ']), h('span.fr-h.quer', { onclick: () => toca?.('q') }, P.pergunta.antes, h('b', P.pergunta.alvo), P.pergunta.depois)); conto.classList.remove('achada');
    enche(conto, ouve(() => [txt], 'Ouvir a história'), txt);
  }
  function desenhaSei(novo) {
    conto.classList.toggle('achada', quer); for (const b of conto.querySelectorAll('.dado')) b.classList.toggle('on', sabe.includes(b.dataset.k));
    enche(sei, h('div', h('h4', 'O que eu sei'), sabe.length ? h('ul', sabe.map(k => h('li' + (k === novo ? '.novo' : ''), h('b.facto', escreve(P.v[k], P.t[k])), h('span', P.nomes[k])))) : h('p.sec', '…')), h('div', h('h4', 'Quero saber'), quer ? h('ul', h('li', h('b.facto.q', '?'), h('span', P.nomes.r))) : h('p.sec', '…')));
  }

  // ——— 1. Ler ———
  function ler() {
    etapa(0); const pistas = () => conto.querySelectorAll('.dado:not(.on)'); quer = ap.ler < 2; sabe = quer ? P.dados.slice(0, 1) : []; desenhaConto(); desenhaSei(); enche(corpo); quer ? numeros(true) : pergunta();
    function pergunta() {
      diz('Lê a história. Depois toca na **pergunta**.', 'le'); espera('Continuar', () => { pede(LER); diz('A pergunta acaba com um ponto de interrogação: **?**', 'aponta'); conto.querySelector('.quer').classList.add('brilho'); });
      toca = i => { tela.dataset.mexeu = 1; if (i === 'q') { som('certo'); quer = true; desenhaSei('q'); numeros(); } else { som('solta'); if (++erros > 1) pede(LER); diz('Essa frase conta a história. Procura a que **pergunta**.'); } };
    }
    function numeros(ja) {
      const falta = P.dados.length - sabe.length; diz(ja ? `A pergunta já está marcada. Toca ${falta > 1 ? 'nos **números** que faltam' : 'no **número** que falta'}.` : 'Essa é a pergunta. Toca nos **números** de que precisas.', 'aponta');
      espera('Continuar', () => { pede(LER); const b = [...pistas()].find(b => b.dataset.k !== 'x'); b?.classList.add('brilho'); if (b) diz(`Este número diz-te: **${P.nomes[b.dataset.k]}**. Toca nele.`, 'aponta'); });
      toca = i => { if (i === 'q') diz('Essa é a pergunta. Já está marcada.'); }; toca.numero = (k, b) => {
        tela.dataset.mexeu = 1; if (sabe.includes(k)) return; b.classList.remove('brilho');
        if (k === 'x') { som('solta'); pede(LER); b.classList.add('fora'); return diz(`Esse número diz ${P.nomes.x}. A pergunta não precisa dele.`); }
        som('escolhe'); sabe = P.dados.filter(x => x === k || sabe.includes(x)); desenhaSei(k); if (sabe.length < P.dados.length) return diz(`**${escreve(P.v[k], P.t[k])}** é: ${P.nomes[k]}. Falta ${P.dados.length - sabe.length > 1 ? 'mais do que um número' : 'um número'}.`, 'feliz');
        toca = null; som('certo'); diz('Já tens o que precisas: o que **sabes** e o que **queres saber**.', 'feliz'); rodape('Continuar', () => { ip = 0; pensar(); }, { i: 'seguir' });
      };
    }
  }

  // ——— 2. Pensar ———
  function pensar() {
    etapa(1); sobe(); const x = P.passos[ip], dois = P.passos.length > 1; toca = null; if (dois && !ip) { if (ap.pensar < 2) { enche(corpo, entra(subtitulo(x))); diz('Aqui há **duas** contas. Primeiro descobres isto:', 'aponta'); return rodape('Continuar', acao, { i: 'seguir' }); } return primeira(); } acao();
    function primeira() {
      diz('Que pergunta consegues responder **primeiro**?'); const l = baralha([[x.q, true], [P.pergunta.txt, false]]), bs = l.map(([t, ok]) => h('button.op', { type: 'button', onclick: e => { const b = e.currentTarget; if (ok) { som('certo'); bs.forEach(o => { o.disabled = true; o.classList.add(o === b ? 'ok' : 'apagada'); }); diz('Boa escolha. Com esse resultado, já consegues responder à outra.', 'feliz'); rodape('Continuar', acao, { i: 'seguir' }); } else { som('errado'); pede(PENSAR); b.disabled = true; b.classList.add('apagada'); diz(`Para essa ainda te falta um número: ${P.nomes.s}. Descobre-o primeiro.`); } } }, h('span.tx', t)));
      enche(corpo, entra(h('div.ops', bs))); espera('Continuar', () => { pede(PENSAR); diz(`Ainda não sabes isto: **${P.nomes.s}**. Que pergunta o descobre?`, 'aponta'); });
    }
    function acao() {
      const n = ap.pensar, bs = opcoes(x, n).map(a => h('button.op.acao', { type: 'button', onclick: e => escolheA(a, e.currentTarget) }, h('span.sin', ACOES[a].s), h('span.tx', h('b', ACOES[a].n), n < 4 ? h('small', ACOES[a].d) : null))), ops = h('div.ops', bs);
      enche(corpo, entra(h('div', dois ? subtitulo(x) : null, ops))); diz(dois ? (ip ? 'Falta esta pergunta. O que fazes com os números?' : 'Começa por esta pergunta. O que fazes com os números?') : 'O que fazes com estes números?'); espera('Continuar', () => { pede(PENSAR); diz(PISTAS[x.acao], 'aponta'); });
      function escolheA(a, b) {
        if (a !== x.acao) { som('errado'); pede(PENSAR); b.disabled = true; b.classList.add('apagada'); return diz(`${PISTAS[x.acao]} Vê outra vez.`); }
        som('certo'); diz(x.porque, 'feliz'); const f = h('div.prob-des', visual(desenho(P, x))); enche(corpo, entra(h('div', dois ? subtitulo(x) : null, h('div.prob-ac', h('span.sin', ACOES[a].s), h('b', ACOES[a].n)), f))); sobe(); rodape('Fazer a conta', calcular, { i: 'seguir' });
      }
    }
  }
  const subtitulo = x => h('p.prob-sub', h('b', `${ip + 1}.ª pergunta`), ip ? P.pergunta.txt : x.q);

  // ——— 3. Calcular ———
  /** O teclado, com a linha onde se escreve por cima: ficam sempre à vista, mesmo que o resto deslize. */
  function teclado(linha) {
    const sep = ativo && { h: ':', d: '→' }[ativo.k], t = ['7', '8', '9', '4', '5', '6', '1', '2', '3', sep || '', '0', '⌫']; return h('div.prob-tc.nao-ler', linha, h('div.teclas', t.map(k => k ? h('button.tecla' + (/\d/.test(k) ? '' : '.fraca'), { type: 'button', 'aria-label': { ':': 'Passar aos minutos', '→': 'Passar aos minutos', '⌫': 'Apagar' }[k] || k, onclick: () => { som('toque'); if (!ativo) return; k === '⌫' ? ativo.apaga() : /\d/.test(k) ? ativo.poe(k) : ativo.salta(); } }, k === '⌫' ? ic('apagar') : k) : h('span'))));
  }
  function calcular() {
    etapa(2); sobe(); const x = P.passos[ip], des = h('div.prob-des.parado', visual(desenho(P, x))), linha = h('div.prob-ct.grande'), zona = h('div.junto'), F = forma(P, x), sinal = conta(P, x)[1], falta = h('b.por-saber', '?'); let res; enche(corpo, entra(h('div', des, linha, zona))); ap.calcular > 2 && !tela.dataset.guiado ? monta() : escreveR();
    // Nível 3: a criança escolhe os números e a ordem.
    function monta() {
      const ks = P.passos.length > 1 && ip ? [...sabe] : sabe.filter(k => k !== 's'), v = [null, null], cx = v.map((_, i) => h('button.cx.gr', { type: 'button', 'aria-label': `${i + 1}.º número`, onclick: () => { v[i] = null; pinta(); } })), fs = ks.map(k => h('button.ficha', { type: 'button', onclick: () => { const i = v.indexOf(null); if (i < 0 || v.includes(k)) return; v[i] = k; som('escolhe'); pinta(); if (!v.includes(null)) verifica(); } }, escreve(P.v[k], P.t[k])));
      const pinta = () => { cx.forEach((b, i) => { b.textContent = v[i] ? escreve(P.v[v[i]], P.t[v[i]]) : ''; b.classList.toggle('on', i === v.indexOf(null)); b.classList.remove('mal'); }); fs.forEach((f, i) => f.classList.toggle('usada', v.includes(ks[i]))); }, quero = x.acao === 'passar' ? [x.y, x.x] : [x.x, x.y];
      diz('Monta a conta. Toca nos números pela ordem certa.'); enche(linha, cx[0], h('b', sinal), cx[1]); enche(zona, h('div.fichas', { style: 'justify-content:center' }, fs)); pinta(); espera('Continuar', () => { pede(CALCULAR); v[0] = quero[0]; v[1] = null; pinta(); diz(`Começa por **${escreve(P.v[quero[0]], P.t[quero[0]])}**.`, 'aponta'); });
      function verifica() {
        const troca = v[0] === quero[1] && v[1] === quero[0]; if ((v[0] === quero[0] && v[1] === quero[1]) || (troca && ['+', '×'].includes(sinal))) { som('certo'); return escreveR(); }
        som('errado'); if (++erros > 1) pede(CALCULAR); cx.forEach(b => b.classList.add('mal')); diz(troca ? { '−': x.acao === 'recuar' ? 'Primeiro vem a hora em que acaba.' : 'Na subtração, o número maior fica primeiro.', '÷': 'Na divisão, o total fica primeiro.', '→': 'Primeiro vem a hora mais cedo.' }[sinal] : 'Olha para o desenho: que números estão lá?'); setTimeout(() => { if (vivo && zona.isConnected) { v.fill(null); pinta(); } }, 900);
      }
    }
    function escreveR() {
      res = campo(F, () => { const b = pe.querySelector('.principal'); if (b && ativo) b.disabled = !ativo.completo(); }); const [a, , b] = conta(P, x); enche(linha, h('span', a), h('b', sinal), h('span', b), h('b', '='), res.el); erros = 0;
      if (ap.calcular < 2) return porPartes(true); diz('Faz a conta e escreve o resultado.'); ativa(res); enche(zona, teclado(linha)); rodape('Verificar', verifica, { off: true, ajuda: () => { pede(CALCULAR); porPartes(); } });
      function verifica() { const r = P.v[x.r]; if (res.valor() === r) return pronto(); som('errado'); res.limpa(); if (++erros < 2) return diz('Ainda não é. Confirma a conta com calma.'); pede(CALCULAR); porPartes(); }
    }
    function ativa(c) { ativo?.viva(false); ativo = c; c?.viva(true); }
    /** A conta em passos pequenos, com a reta a encher-se. Só há um sítio para escrever de cada vez: em cima, o resultado fica «?» até ao fim. */
    function porPartes(dado1) {
      const o = partes(P, x), reta = h('div.prob-reta'), cs = o.linhas.map(l => campo({ k: l.k }, () => { const b = pe.querySelector('.principal'); if (b && ativo) b.disabled = !ativo.completo(); })), ls = o.linhas.map((l, i) => h('li', h('span', l.a), cs[i].el, l.b ? h('span', l.b) : null)); let i = 0, esc = [...o.reta.esconde]; const tc = h('div.junto'), varias = o.linhas.length > 1, pinta = () => enche(reta, visual({ ...o.reta, baixo: true, esconde: esc, agora: +String(o.linhas[i]?.rev[0] ?? 0).replace('s', '') }));
      const ol = h('ol.prob-ls', ls); des.hidden = true; des.after(linha); res.el.classList.remove('mal'); linha.classList.add(varias ? 'miudo' : 'some'); if (varias) res.el.replaceWith(falta); enche(zona, reta, tc); if (dado1 && varias) mostra(); pinta(); segue(dado1 && varias ? 'Uma parte já está. ' : '');
      function mostra() { cs[i].certo(o.linhas[i].r); ls[i].className = 'f'; esc = esc.filter(e => !o.linhas[i].rev.includes(e)); i++; }
      function segue(antes = '') { ls.forEach((l, j) => { l.hidden = j > i; l.classList.toggle('on', j === i); }); if (i >= ls.length) return pronto(); const l = o.linhas[i]; diz(antes && l.ja || antes + l.d, 'aponta'); erros = 0; ativa(cs[i]); enche(tc, teclado(ol)); rodape('Verificar', ve, { off: true }); }
      function ve() { const l = o.linhas[i]; if (cs[i].valor() === l.r) { som('certo'); mostra(); pinta(); return segue(); } som('errado'); cs[i].limpa(); if (++erros < 2) return diz('Ainda não é. Tenta outra vez.'); pede(CALCULAR); mostra(); pinta(); segue('Este já está. '); }
    }
    function pronto() {
      ativa(null); falta.replaceWith(res.el); des.after(linha); linha.classList.remove('miudo', 'some'); res.certo(P.v[x.r]); som('certo'); des.hidden = false; des.classList.remove('parado'); enche(des, visual(desenho(P, x, true))); enche(zona); const mais = ip < P.passos.length - 1, R = escreve(P.v[x.r], P.t[x.r]); sobe();
      diz(mais ? `**${R}**: ${P.nomes.s}. Este número novo ajuda-te na pergunta que falta.` : `**${R}**: ${P.nomes.r}.`, 'feliz'); rodape('Continuar', () => { if (!mais) return responder(); sabe.push('s'); ip++; desenhaSei('s'); pensar(); }, { i: 'seguir' });
    }
  }

  // ——— 4. Responder ———
  function responder() {
    etapa(3); sobe(); const certa = P.resp; let l = baralha([0, 1, 2]); if (l.join('') === '012') l = [2, 0, 1]; let n = 0; const vagas = certa.map(() => h('span.lug')), fs = l.map(i => h('button.ficha', { type: 'button', onclick: e => poe(i, e.currentTarget) }, certa[i])), frase = h('div.prob-fr', vagas), pool = h('div.fichas', { style: 'justify-content:center' }, fs);
    diz('Escreve a resposta. Toca nas partes pela ordem certa.', 'escreve'); enche(corpo, entra(h('div', frase, pool))); espera('Continuar', () => { pede(RESPONDER); fs[l.indexOf(n)].classList.add('brilho'); diz('A parte que brilha vem a seguir.', 'aponta'); });
    function poe(i, b) {
      if (i !== n) { som('errado'); b.classList.remove('treme'); void b.offsetWidth; b.classList.add('treme'); if (++erros > 1) { pede(RESPONDER); fs[l.indexOf(n)].classList.add('brilho'); } return diz('Essa parte vem depois. Começa pelo princípio da frase.'); }
      som('escolhe'); b.classList.remove('brilho'); b.classList.add('usada'); vagas[n].textContent = certa[i]; vagas[n].classList.add('cheio'); n++; if (n < 3) return;
      som('certo'); frase.classList.add('ok'); const x = P.passos.at(-1), u = resolvidos.length + 1 < TOTAL; fs.forEach(f => f.remove()); enche(pool, h('div.prob-pv', ic('certo'), h('span', h('b', 'Prova'), prova(P, x)))); diz(P.dados.includes(x.y) || P.passos.length < 2 ? 'A conta ao contrário confirma o resultado. Lê a resposta em voz alta.' : 'A conta bate certo. Lê a resposta em voz alta.', 'taca'); sei.classList.add('feito'); guardaP(); rodape(u ? 'Problema seguinte' : 'Acabar', () => u ? novo() : final(), { i: u ? 'seguir' : 'visto' });
    }
  }
  function guardaP() { const d = anota(p, P, aj); dia(p).c += 2; ganha(p, XP); xp += XP; if (aj & (PENSAR | CALCULAR)) custou = true; resolvidos.push({ P, d }); feitos.push(P.id); confetes(40, .5); }

  // ——— como no teste: só a história e a resposta ———
  function sozinho() {
    etapa(0); [...et.children].forEach(l => { l.className = ''; }); quer = false; sabe = []; toca = null; desenhaConto(); enche(sei); sei.hidden = true; const x = P.passos.at(-1), c = campo(forma(P, x), () => { const b = pe.querySelector('.principal'); if (b && ativo) b.disabled = !c.completo(); }); let d = 0, aberto = larga.matches;
    poeSei(); enche(corpo, entra(h('div', h('div.junto')))); diz('Como no teste: resolve no **caderno** e escreve só o resultado.', 'escreve');
    const DICAS = [() => { pede(LER); sei.hidden = false; quer = true; sabe = [...P.dados]; desenhaSei(); return 'Estes são os números de que precisas.'; }, () => { pede(PENSAR); return P.passos.map((y, i) => `${P.passos.length > 1 ? `${i + 1}.º ` : ''}**${ACOES[y.acao].n}**: ${P.nomes[y.r]}.`).join(' '); }, () => { pede(CALCULAR); return `Contas: **${P.passos.map((y, i) => i ? conta(P, y).join(' ') : conta(P, y).join(' ')).join('** e **')}**.`; }];
    // No iPhone, primeiro lê-se a história inteira; o teclado abre-se quando já há resultado.
    const pinta = () => {
      corpo.hidden = !aberto; ativo = aberto ? c : null; c.viva(aberto); if (aberto) corpo.firstChild.lastChild.replaceChildren(teclado(h('div.prob-ct.grande', h('b', '='), c.el)));
      const a = d < 3 ? () => { const t = DICAS[d](); d++; diz(t, 'aponta'); aberto = larga.matches; pinta(); sobe(); } : null; if (aberto) return rodape('Verificar', ve, { off: !c.completo(), ajuda: a });
      rodape('Já sei', () => { aberto = true; pinta(); rol.scrollTo({ top: rol.scrollHeight, behavior: calmo() ? 'auto' : 'smooth' }); }, { i: 'escrita', ajuda: a });
    }; pinta();
    function ve() { tela.dataset.mexeu = 1; if (c.valor() === P.certa) { c.certo(P.certa); ativo = null; som('certo'); sei.hidden = false; quer = true; sabe = [...P.dados]; desenhaSei(); return responder(); } som('errado'); c.limpa(); if (++erros < 2) { diz('Ainda não é. Relê a pergunta e confirma as contas.'); aberto = larga.matches; pinta(); return sobe(); } pede(PENSAR | CALCULAR); sei.hidden = false; quer = true; sabe = [...P.dados]; desenhaSei(); ap = { ler: 3, pensar: 3, calcular: 2, responder: 3 }; ip = 0; pensar(); diz('Vamos resolver passo a passo. ' + (P.passos.length > 1 ? 'Que pergunta consegues responder **primeiro**?' : 'O que fazes com estes números?')); }
  }

  function novo() {
    aj = 0; ip = 0; sei.classList.remove('feito'); sei.hidden = false; const k = resolvidos.length, e = escolhe(p, s, { tema: T?.id, feitos, dois: !T && k === 1 && podeDois(p), leve: k === TOTAL - 1 && custou }); P = problema(e.id, e.nivel, s.int(1, 1e9)); ap = apoioDe(p, P.tema, e.nivel); cont.textContent = `${k + 1}/${TOTAL}`; tela.P = P; delete tela.dataset.mexeu; sobe(); Object.values(ap).every(n => n > 3) ? sozinho() : ler();
  }
  function final() {
    fecha(); const n = resolvidos.length, subiu = [...new Set(resolvidos.filter(r => r.d > 0).map(r => TEMAS.find(t => t.id === r.P.tema).nome))], volta = T ? 'problemas/' + T.id : 'problemas', eu = h('section.tela', { dados: { disc: 'mat' } }, h('div.rola', { style: 'padding-top:calc(26px + var(--ct))' }, h('div.meio.pilha2', h('div', { style: 'text-align:center' }, img('media/personagens/pip-taca.webp', '', { loading: 'eager', style: 'width:180px;margin:0 auto 4px', class: 'flutua' }), h('h1', `${plural(n, 'problema resolvido', 'problemas resolvidos')}`), h('p.sec', { style: 'margin-top:6px' }, `Mais ${xp} pontos em ${plural(Math.max(1, Math.round((Date.now() - t0) / 6e4)), 'minuto', 'minutos')}.`)),
      subiu.length ? h('div.cart.linha', h('span.bola2', ic('cresce')), h('span.cresce', h('b', 'Já fazes com menos ajuda: ' + subiu.join(' e ')), h('small.sec', 'Os próximos problemas deste tema são um pouco maiores.'))) : null,
      h('div.pilha', resolvidos.map(({ P }) => h('div.cart.prob-r', cena(P.cena), h('div', h('b', P.pergunta.txt), h('span', ic('certo'), P.resp.join(' ')), h('small.sec', P.passos.map(x => conta(P, x).join(' ') + (x.acao === 'passar' ? ': ' : ' = ') + escreve(P.v[x.r], P.t[x.r])).join(' · ')))))))), h('footer.rodape', h('div.meio', btn('Voltar', () => vai(volta), { cls: 'claro' }), btn('Mais 3', () => { const r = `problemas/${T ? T.id + '/' : ''}treino`; location.hash = `#/${r}?${Date.now()}`; }, { i: 'repetir' }))));
    tela.dispatchEvent(new CustomEvent('troca', { detail: eu, bubbles: true })); som('fim'); if (n >= TOTAL) confetes(110);
  }
  novo(); return Object.assign(tela, { aba: null, destroi: fecha });
}
