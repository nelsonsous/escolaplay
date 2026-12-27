// Exercícios no caderno e teste modelo. Uma folha de cada vez, com a figura ao lado: primeiro responde-se (no papel ou no ecrã),
// depois compara-se com a resolução e dão-se os pontos pelos critérios, como faz quem corrige os testes na escola.
import { h, md, mdBlocos, num, plural, hoje, enche, calmo, $$ } from '../nucleo/util.js';
import { perfil, guarda } from '../nucleo/estado.js';
import { abre, progresso, passo, missaoFez } from '../nucleo/aprender.js';
import { grupos, perguntas, estadoDe, niveis, marca, porRever, folhasDe, montaModelo } from '../nucleo/caderno.js';
import { marca as marcaLg, cala } from '../nucleo/voz.js';
import { som } from '../nucleo/som.js';
import { premeia } from '../nucleo/medalhas.js';
import { unidade } from '../../conteudo/plano.js';
import { comoResponder, CUIDADOS } from '../../conteudo/responder.js';
import { btn, ic, img, pip, vai, topo, chip, barra, redondo, ouve, folha, confirma, confetes, toast, estrelas } from '../ui/base.js';
import { visual } from '../ui/visuais.js';
import { adianta } from '../ui/figura.js';
import { textoLongo, anel } from '../ui/jogador.js';
import { rascunho } from '../ui/rascunho.js';
import { cartaoIA } from '../ui/opiniao.js';
import { abreDuvida } from '../ui/duvida.js';
import { leFolha } from '../nucleo/folhas.js';
import { PRONTA, podeOpinar } from '../nucleo/opiniao.js';
import { nomeDisc, capaDe, PASSO } from './mapa.js';
import { depoisDe, rotaDe } from './estudo.js';
import { cromoGanho } from './album.js';

const LETRA = 'ABCDEFGH', pt = n => `${num(n)} ${n === 1 ? 'ponto' : 'pontos'}`;
export const QUADROS = ['mat', 'fq'];
const troca = (velho, novo) => velho.dispatchEvent(new CustomEvent('troca', { detail: novo, bubbles: true }));

/** A resolução: o que se esperava ler. Nas de escolha e de V/F, a chave escreve-se sozinha. */
export function resolucao(x) {
  const e = h('div.corpo');
  if (x.vf) e.append(h('ul.cad-vf', x.vf.map(([, ok, cor], i) => h('li', h('b', h('span', { dados: { dito: LETRA[i] + ':' } }, LETRA[i] + '.'), ' ', h('span', { dados: { dito: ok ? 'verdadeiro.' : 'falso.' } }, ok ? 'V' : 'F')), ' ', cor ? h('span', { html: md(cor) }) : null))));
  if (x.ops) e.append(h('p', h('strong', LETRA[x.certa]), ' ', h('span', { html: '— ' + md(x.ops[x.certa]) })));
  if (x.r && !(x.vf && /^[VF](?=[ ;.])/.test(x.r))) e.insertAdjacentHTML('beforeend', mdBlocos(x.r)); // «V; F; V» já está na lista
  if (x.rv) e.append(visual(x.rv, { licao: true })); return e;
}

/** Uma pergunta. fase: 'livre' (vê a resolução quando quiser), 'fazer' (teste: sem ajudas) ou 'corrigir'. */
function pergunta(x, { p, fase, chave, nota, aoMarcar, nova }) {
  const disc = x.disc, vale = x.vale ?? x.p, q = h('div.q', { html: md(x.q) }), pts = h('span.cad-pt'), res = h('div.cad-r', { hidden: true }), corpo = h('div.cad-c'), e = h('article.cad-p', h('b.cad-n', x.num), corpo);
  let v = nota; const como = comoResponder(x.q, p.ano);
  const mostraPts = () => { e.dataset.estado = v == null || fase === 'fazer' ? '' : v >= 1 ? 'ok' : v > 0 ? 'meio' : 'mal'; pts.textContent = v == null || fase === 'fazer' ? pt(vale) : `${num(Math.round(v * vale * 2) / 2)} de ${pt(vale)}`; };
  const IA = PRONTA && fase !== 'fazer' && podeOpinar(p, x) ? cartaoIA(x, { p, vale, chave, nota: () => v }) : null;
  const N = niveis(x), bs = N.map(([n, t]) => h('button.cad-nt', { type: 'button', onclick: () => { const antes = v; v = n; som(n >= 1 ? 'certo' : 'escolhe'); pinta(); aoMarcar(x, n, antes); folhaR?.grava(); IA?.pede(); } }, h('b', num(Math.round(n * vale * 2) / 2)), h('span', { html: md(t) }))), pinta = () => { bs.forEach((b, i) => { b.classList.toggle('on', N[i][0] === v); b.setAttribute('aria-pressed', String(N[i][0] === v)); }); mostraPts(); };
  const R = resolucao(x), abreR = () => { res.hidden = false; botoes.querySelector('.ver')?.remove(); botoes.querySelector('.aj')?.remove(); e.classList.add('visto'); };
  res.append(...[h('div.linha', h('span.rot', ic('certo'), 'Resolução'), h('span.cresce'), ouve(() => [R], 'Ouvir a resolução')), R, h('div.cad-cr', h('b', p.ano === 3 ? 'Compara com a tua. Como ficou?' : 'Compara com a tua resposta e dá-te os pontos:'), bs), IA?.el, h('button.lig.dv-r', { type: 'button', onclick: () => { som('escolhe'); abreDuvida(p, { unid: x.unid, texto: x.q + ' ' + (x.r || '') }); } }, ic('duvida'), 'Tenho uma dúvida')].filter(Boolean));
  let folhaR = null; const nEsc = h('span', 'Responder aqui'), escreve = h('button.lig.es', { type: 'button', 'aria-expanded': 'false', onclick: () => { som('toque'); if (folhaR) { folhaR.hidden = !folhaR.hidden; diz(); } else poeFolha(); } }, ic('lapis'), nEsc), diz = () => { escreve.setAttribute('aria-expanded', String(!folhaR.hidden)); nEsc.textContent = folhaR.hidden ? 'Responder aqui' : 'Fechar a folha'; e.classList.toggle('escreve', !folhaR.hidden); }, poeFolha = () => { folhaR = rascunho(chave(x), { quadros: QUADROS.includes(disc), alt: Math.max(170, (x.l || 3) * 44), ver: fase === 'corrigir' }); diz(); botoes.before(folhaR); };
  const ajuda = () => folha('Uma ajuda', [x.dica ? h('div.linha', { style: 'align-items:flex-start;margin-bottom:16px' }, p.ano === 3 ? pip('pensa', 'pip-m') : ic('dica'), h('p.cresce', { html: md(x.dica), style: 'font-size:1.08rem' })) : null, como ? cartaoComo(como) : null].filter(Boolean));
  const botoes = h('div.cad-b', fase === 'corrigir' ? null : escreve, fase === 'livre' && (x.dica || como) ? h('button.lig.aj', { type: 'button', onclick: () => { som('escolhe'); ajuda(); } }, ic('dica'), 'Ajuda') : null, fase === 'livre' ? h('button.lig.ver', { type: 'button', onclick: () => { som('solta'); abreR(); res.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }, ic('olho'), 'Já respondi, ver a resolução') : null);
  corpo.append(...[h('div.cad-q', q, ouve(() => [q, ...$$('.cad-ops, .cad-af', corpo)], 'Ouvir a pergunta')), pts, x.visual ? visual(x.visual) : null,
    x.ops ? h('ol.cad-ops', x.ops.map((o, i) => h('li', h('b', LETRA[i]), h('span', { html: md(o) })))) : null, x.vf ? h('ol.cad-ops.cad-af', x.vf.map(([o], i) => h('li', h('b', LETRA[i]), h('span', { html: md(o) })))) : null, botoes, res].filter(Boolean));
  leFolha(chave(x)).then(f => { if (f && !folhaR) poeFolha(); if (f && v != null) IA?.pede(true); }); // o que já se escreveu aparece logo, e a opinião que já tinha chegado também
  marcaLg(corpo, disc); if (fase === 'corrigir' || (fase === 'livre' && nota != null && !nova)) abreR(); pinta(); return e;
}
const cartaoComo = c => h('div.como', h('b', c.nome), h('p', { html: md(c.faz) }), h('p.sec', { html: '«' + md(c.ex).replace(/^«|»$/g, '') + '»' }));

/** Cartão «Como responder» de uma disciplina: o que se pede em cada ordem e o que tira pontos. */
export function cuidadosDe(ano, d) { const C = CUIDADOS[ano]?.[d]; return C ? h('ul.objs', C.map(c => h('li', ic('certo'), h('span', { html: md(c) })))) : null; }

/** Uma folha: enunciado, texto e figura de um lado, perguntas do outro. */
function folhaDe(F, op) {
  const vis = F.visual ? visual(F.visual) : null, enun = F.q ? h('p.cad-e', { html: md(F.q) }) : null, lado = h('div.cad-l', h('div.linha', { style: 'align-items:flex-start' }, h('h2.cresce', F.t), enun ? ouve(() => [lado.querySelector('h2'), enun], 'Ouvir o enunciado') : null), enun, F.textoLer ? textoLongo(F.textoLer, F.itens[0].disc) : null, vis); marcaLg(lado, F.itens[0].disc);
  const ps = F.itens.map(x => pergunta(x, { ...op, nota: op.notaDe(x), aoMarcar: (y, n, antes) => { op.aoMarcar(y, n, antes); if (F.itens.every(z => op.notaDe(z) != null)) vis?.fig?.revela(); } }));
  if (op.fase !== 'fazer' && F.itens.every(z => op.notaDe(z) != null)) vis?.fig?.revela();
  const como = op.fase === 'corrigir' || F.itens.every(z => op.notaDe(z) != null) ? null : h('p.instr.nao-ler', ic('lapis'), h('span', { html: md(op.fase === 'fazer' ? 'Responde **na folha de teste** ou toca em **Responder aqui**.' : 'Responde **no caderno** ou toca em **Responder aqui**.') }));
  return h('div.meio.cad' + (vis || F.textoLer ? '.lado' : ''), lado, h('div.cad-ps', como, ps));
}

/** Leitor de folhas com barra de progresso. Devolve o ecrã; muda(i) avisa quem quiser guardar o sítio. */
function leitor({ disc, folhas, i = 0, op, sair, fim, textoFim, podeSeguir = () => true, rotulo, muda, cimo }) {
  const bar = barra(0), cont = h('span.cont'), rol = h('div.palco-ex'), pe = h('footer.rodape'), tela = h('section.tela.leitor.caderno', { dados: { disc } }, topo({ voltar: () => { cala(); sair(); }, i: 'fechar' }), rol, pe); tela.querySelector('.tit').replaceWith(bar); tela.firstChild.append(cont); if (cimo) cont.before(cimo); adianta(folhas);
  // enquanto houver perguntas sem pontos, o botão principal é o que leva à próxima; só depois é que manda a «Folha seguinte»
  const falta = () => op.fase === 'fazer' ? -1 : folhas[i].itens.findIndex(x => op.notaDe(x) == null), carta = () => rol.querySelectorAll('.cad-p')[falta()], leva = () => { const c = carta(), aberta = c.querySelector('.cad-r:not([hidden]) .cad-cr'); (aberta || c).scrollIntoView({ block: aberta ? 'center' : 'start', behavior: calmo() ? 'auto' : 'smooth' }); };
  const olha = () => { const ir = pe.querySelector('.ir'); if (!ir || !rol.clientHeight) return; const R = rol.getBoundingClientRect(), c = carta().getBoundingClientRect(), v = c.top < R.bottom - 110 && c.bottom > R.top + 90; if (ir.hidden === v) return; ir.hidden = v; ir.lastChild.classList.toggle('cima', c.bottom <= R.top + 90); };
  const rodape = () => {
    const ult = i === folhas.length - 1, k = falta(), b = btn(ult ? textoFim() : 'Folha seguinte', () => { cala(); ult ? fim(tela) : vaiA(i + 1); }, { i: ult ? 'visto' : 'seguir', depois: true, cls: 'principal' }), ir = k < 0 ? null : btn('Pergunta ' + folhas[i].itens[k].num, leva, { i: 'desce', depois: true, cls: 'ir' }); b.disabled = !podeSeguir(folhas[i]); if (ir) { ir.hidden = true; if (!b.disabled) b.classList.add('claro'); }
    enche(pe, h('div.meio', i ? redondo('voltar', 'Folha anterior', () => { cala(); vaiA(i - 1); }) : null, ir, b)); olha();
  };
  pe.addEventListener('click', e => { if (e.target.closest('button') || !pe.querySelector('.principal:disabled') || falta() < 0) return; som('quase'); toast(`Falta dar os pontos à ${folhas[i].itens[falta()].num}.`, 'lapis'); leva(); });
  rol.addEventListener('scroll', olha, { passive: true }); new ResizeObserver(olha).observe(rol);
  const vaiA = n => { i = n; muda?.(n); const F = folhas[n]; tela.dataset.disc = F.unid.split('/')[0]; bar.style.setProperty('--f', (n + 1) / folhas.length); cont.textContent = `${n + 1}/${folhas.length}`; const f = folhaDe(F, { ...op, aoMarcar: (...a) => { op.aoMarcar(...a); rodape(); } }); f.classList.add('entra-ex'); rol.replaceChildren(...[rotulo?.(F), f].filter(Boolean)); rol.scrollTop = 0; rodape(); };
  vaiA(i); return tela;
}

// ——— caderno de uma unidade ———
const regra = p => p.ano === 3 ? 'Pega no caderno e no lápis. Responde com calma. Só depois vês a resolução.' : 'Responde no caderno, com frases completas e cálculos. Só depois vês a resolução e dás-te os pontos.';
export async function resolve(d, id) {
  const p = perfil(), c = d + '/' + id, U = await abre(p.ano, c), G = grupos(U), u = unidade(p.ano, d, id), antes = progresso(p, c); if (!G.length) { toast('Esta unidade ainda não tem exercícios de caderno.', 'info'); vai('u/' + c); return null; }
  const i = Math.max(0, G.findIndex(g => g.itens.some(x => !estadoDe(p, x)))), chave = x => `${p.id}|${x.id}|${hoje()}`, novo = !G.some(g => g.itens.some(x => estadoDe(p, x)));
  return leitor({ disc: d, folhas: G, i, textoFim: () => 'Acabei', sair: () => vai('u/' + c), rotulo: F => novo && F.g === 0 ? h('div.meio.cad-i', p.ano === 3 ? pip('escreve', 'pip-m') : ic('escrita'), h('p', regra(p))) : null,
    op: { p, fase: 'livre', chave, notaDe: x => estadoDe(p, x)?.[2], aoMarcar: (x, n) => { marca(p, U, x, n); premeia(p); } },
    fim: tela => {
      const T = perguntas(U), fe = T.filter(x => estadoDe(p, x)), falta = T.length - fe.length, tem = fe.reduce((s, x) => s + x.p * estadoDe(p, x)[2], 0), de = fe.reduce((s, x) => s + x.p, 0), rev = fe.filter(x => estadoDe(p, x)[2] < 1), fez = !falta && missaoFez(p, 'resolve', c), g = progresso(p, c), nova = g.estrelas > antes.estrelas, q = passo(p, { ...u, disc: d }), rota = rotaDe(q, c); premeia(p); som('fim'); if (!falta) confetes(90);
      troca(tela, h('section.tela', { dados: { disc: d } }, h('div.rola', { style: 'padding-top:calc(26px + var(--ct))' }, h('div.meio.pilha2', h('div', { style: 'text-align:center' }, p.ano === 3 ? pip(falta ? 'escreve' : 'taca', 'pip-g') : anel(de ? tem / de : 0), h('h1', falta ? 'Boa folha!' : nova ? 'Nova estrela!' : 'Caderno em dia!'), h('p.sec', { style: 'margin-top:6px', html: md(falta ? `Ainda ${falta === 1 ? 'falta' : 'faltam'} ${plural(falta, 'pergunta', 'perguntas')} para a estrela do caderno.` : `Resolveste **${plural(T.length, 'pergunta', 'perguntas')}** por escrito${p.ano === 7 ? ` e fizeste **${num(Math.round(tem * 2) / 2)} de ${pt(de)}**` : ''}.`) }), h('div', { style: 'font-size:2rem;margin-top:10px' }, estrelas(g.estrelas))), cromoGanho(p, { ...u, disc: d }, antes.estrelas),
        rev.length ? h('div.cart', h('h3', 'Voltam daqui a dois dias'), h('p.sec', { style: 'margin:4px 0 10px' }, p.ano === 3 ? 'Estas ainda não ficaram completas. Vais tentar outra vez.' : 'O que não ficou completo reaparece no Treino, para tentares sem ver.'), h('ul.objs', rev.slice(0, 6).map(x => h('li', ic('repetir'), h('span', { html: md(x.q) }))))) : null,
        h('div.pilha', depoisDe(p, fez, falta ? [['Fazer o que falta', () => vai(`u/${c}/resolve/${Date.now() % 1e5}`), { i: 'escrita' }], ['Voltar à unidade', () => vai('u/' + c), { cls: 'claro' }]] : [[q ? PASSO[q][1] : 'Voltar à unidade', () => vai(rota || 'u/' + c), { i: q ? PASSO[q][0] : 'visto' }], ...(q ? [['Voltar à unidade', () => vai('u/' + c), { cls: 'claro' }]] : [])]).map(([t, f, o]) => btn(t, f, { ...o, cls: ('toda ' + (o?.cls || '')).trim() })))))));
    } });
}

/** Perguntas escritas que voltam: as que falharam primeiro, no máximo cinco. A nota antiga não aparece. */
export async function rever() {
  const p = perfil(), F = await folhasDe(p, porRever(p).slice(0, 5)); if (!F.length) { toast('Não há perguntas escritas para rever.', 'certo'); return null; }
  const N = {}, chave = x => `${p.id}|${x.id}|${hoje()}`, U = Object.fromEntries(F.map(f => [f.unid, f.U]));
  return leitor({ disc: F[0].unid.split('/')[0], folhas: F, textoFim: () => 'Acabei', sair: () => vai('treino'), podeSeguir: f => f.itens.every(x => N[x.id] != null), rotulo: f => h('div.meio', h('span.selo', { style: 'margin-bottom:10px' }, ic(f.unid.split('/')[0]), unidade(p.ano, ...f.unid.split('/')).titulo)),
    op: { p, fase: 'livre', nova: true, chave, notaDe: x => N[x.id], aoMarcar: (x, n) => { N[x.id] = n; marca(p, U[x.unid], x, n); premeia(p); } },
    fim: tela => { const v = Object.values(N), ok = v.filter(n => n >= 1).length, f = porRever(p).length; som('fim'); if (ok) confetes(80); troca(tela, h('section.tela', h('div.rola.centro', h('div.meio.pilha2', { style: 'text-align:center' }, p.ano === 3 ? pip('feliz', 'pip-g') : h('div.selo-g', ic('visto')), h('div', h('h1', ok === v.length ? 'Tudo completo!' : 'Mais uma volta dada'), h('p.sec', { style: 'margin-top:8px' }, `${plural(ok, 'resposta completa', 'respostas completas')} em ${num(v.length)}. ` + (f ? `Ainda há ${plural(f, 'pergunta', 'perguntas')} à espera.` : 'Não há mais nada à espera.'))), h('div.pilha', f ? btn('Continuar', () => vai('rever/' + Date.now() % 1e5), { i: 'escrita', cls: 'toda' }) : null, btn('Voltar ao treino', () => vai('treino'), { cls: 'toda' + (f ? ' claro' : '') })))))); } });
}

// ——— teste modelo ———
export const minutos = (p, d) => p.ano === 3 ? null : d === 'port' ? 90 : 50;
const GRAU = n => n >= 90 ? 'Muito Bom' : n >= 70 ? 'Bom' : n >= 50 ? 'Suficiente' : 'Ainda não chega';
/** p.modelo = { k: chave do teste, f: fase, i: folha, ini: hora de início, n: {id: nota} }: dá para parar e voltar. */
export async function modelo(d, ids, versao = 'A', volta = 'teste/' + d) {
  const p = perfil(), us = ids.split('+').filter(u => unidade(p.ano, d, u)), M = await montaModelo(p, us.map(u => d + '/' + u), versao); if (!M) { toast('Estas unidades ainda não têm teste modelo.', 'info'); return null; }
  const k = `${d}|${us.join('+')}|${versao}`, E = p.modelo?.k === k ? p.modelo : null, todos = M.folhas.flatMap(F => F.itens), T = todos.reduce((s, x) => s + x.vale, 0), sairPara = () => vai(volta), nome = nomeDisc(p.ano, d), min = minutos(p, d);
  const chave = x => `${p.id}|m${p.modelo.ini}|${x.id}`, notas = () => p.modelo.n, guardaE = x => { Object.assign(p.modelo, x); guarda(); };
  const rotulo = F => h('div.meio', h('div.cad-g', h('b', 'Grupo ' + F.rom), h('span', pt(F.itens.reduce((s, x) => s + x.vale, 0)))));
  const fazer = () => leitor({ disc: d, folhas: M.folhas, i: p.modelo.i || 0, rotulo, muda: i => guardaE({ i }), textoFim: () => 'Entregar', sair: sairPara, op: { p, fase: 'fazer', chave, notaDe: () => null, aoMarcar() {} }, cimo: min ? h('small.sec.ate', `até às ${new Date(p.modelo.ini + min * 6e4).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}`) : null,
    fim: async tela => { if (!await confirma('Entregar o teste?', p.ano === 3 ? 'Vê se respondeste a tudo. Depois vamos corrigir os dois.' : 'Relê as respostas antes de entregares. A seguir corriges com a resolução e os critérios ao lado.', 'Entregar', 'Ainda não')) return; guardaE({ f: 'corrigir', i: 0 }); troca(tela, corrigir()); } });
  const corrigir = () => leitor({ disc: d, folhas: M.folhas, i: p.modelo.i || 0, rotulo, muda: i => guardaE({ i }), textoFim: () => 'Ver o resultado', sair: sairPara, podeSeguir: F => F.itens.every(x => notas()[x.id] != null), op: { p, fase: 'corrigir', chave, notaDe: x => notas()[x.id], aoMarcar: (x, n) => { notas()[x.id] = n; guarda(); } }, fim: tela => troca(tela, acaba()) });
  const acaba = () => {
    const n = notas(), v = Math.round(todos.reduce((s, x) => s + x.vale * n[x.id], 0) * 2) / 2, por = M.folhas.map(F => [F, F.itens.reduce((s, x) => s + x.vale * n[x.id], 0), F.itens.reduce((s, x) => s + x.vale, 0)]), pu = us.map(u => { const c = d + '/' + u, l = por.filter(([F]) => F.unid === c); return [u, l.reduce((s, x) => s + x[1], 0) / (l.reduce((s, x) => s + x[2], 0) || 1), l.length]; }).filter(x => x[2]).sort((a, b) => a[1] - b[1]), fracas = pu.filter(x => x[1] < .8);
    for (const F of M.folhas) for (const x of F.itens) marca(p, F.U, x, n[x.id]); (p.testes ||= []).push({ d, dia: hoje(), n: Math.round(v), t: todos.length, m: 1 }); p.testes = p.testes.slice(-40); p.modelo = null; guarda(); premeia(p); setTimeout(() => { som(v >= 50 ? 'fim' : 'solta'); if (v >= 60) confetes(v >= 85 ? 140 : 80); }, 350);
    return h('section.tela', { dados: { disc: d } }, h('div.rola', { style: 'padding-top:calc(26px + var(--ct))' }, h('div.meio.pilha2', h('div', { style: 'text-align:center' }, p.ano === 3 ? pip(v >= 70 ? 'taca' : v >= 50 ? 'feliz' : 'le', 'pip-g') : anel(v / T, num(v)), h('h1', p.ano === 3 ? GRAU(v) : v >= 90 ? 'Excelente teste!' : v >= 70 ? 'Bom teste!' : v >= 50 ? 'Teste positivo' : 'Há matéria para rever'), h('p.sec', { style: 'margin-top:6px' }, `${num(v)} em ${num(T)} pontos, versão ${versao}`)),
      h('div.cart', h('h3', 'Pontos por grupo'), h('div.cad-ta', por.map(([F, a, b]) => h('div.linha', h('b', F.rom), h('span.cresce', F.t, barra(a / b)), h('span.vl', `${num(Math.round(a * 2) / 2)}/${num(b)}`))))),
      fracas.length ? h('div.cart', h('h3', 'O que vale a pena rever'), h('div.linhas-d', { style: 'margin-top:8px' }, fracas.map(([u, f]) => h('button.linha', { type: 'button', onclick: () => vai(`u/${d}/${u}`) }, h('span.mini', img(capaDe(p.ano, d + '/' + u))), h('span.cresce', h('b', unidade(p.ano, d, u).titulo), h('small.sec', { style: 'display:block' }, `${Math.round(f * 100)} % dos pontos`)), ic('dir'))))) : null,
      h('div.pilha', btn(volta.startsWith('agenda') ? 'Voltar ao plano' : 'Voltar aos testes', sairPara, { i: volta.startsWith('agenda') ? 'calendario' : 'teste', cls: 'toda' }), btn(`Fazer a versão ${versao === 'A' ? 'B' : 'A'}`, () => vai(`modelo/${d}/${us.join('+')}/${versao === 'A' ? 'B' : 'A'}`), { cls: 'claro toda' })))));
  };
  if (E?.f === 'fazer' || E?.f === 'corrigir') { toast('Continuas onde ficaste.', 'repetir'); return E.f === 'fazer' ? fazer() : corrigir(); }
  // folha de rosto
  const mat = { mat: ['caneta', 'lápis e borracha', 'régua'], geo: ['caneta', 'régua'], fq: ['caneta', 'régua', 'calculadora'] }[d] || (p.ano === 3 ? ['lápis e borracha'] : ['caneta azul ou preta']), cota = h('div.cad-co', M.folhas.map(F => h('div', h('b', F.rom), F.itens.map(x => h('span', h('small', x.num), x.vale)), h('i', num(F.itens.reduce((s, x) => s + x.vale, 0)))))), cui = cuidadosDe(p.ano, d);
  const tela = h('section.tela', { dados: { disc: d } }, topo({ voltar: volta, titulo: 'Teste modelo' }), h('div.rola', h('div.meio.largo.duas', h('div.pilha', h('div.cart.cad-ro', h('small', 'Teste modelo'), h('h1', nome), h('p.sec', us.map(u => unidade(p.ano, d, u).titulo).join(' · ')), h('div.linha', { style: 'margin-top:14px;flex-wrap:wrap' }, ['A', 'B'].map(v => chip('Versão ' + v, v === versao, () => v !== versao && vai(`modelo/${d}/${us.join('+')}/${v}`)))), h('ul.objs', h('li', ic('teste'), h('span', `${plural(M.folhas.length, 'grupo', 'grupos')}, ${plural(todos.length, 'pergunta', 'perguntas')}, ${num(T)} pontos`)), min ? h('li', ic('relogio'), h('span', `Tempo sugerido: ${num(min)} minutos`)) : null, h('li', ic('lapis'), h('span', `Precisas de: folha de papel, ${mat.join(', ')}`)))), btn('Começar o teste', () => { p.modelo = { k, f: 'fazer', i: 0, ini: Date.now(), n: {} }; guarda(); troca(tela, fazer()); }, { i: 'play', cls: 'toda' }), btn('Fazer em papel', () => vai(`papel/${d}/${us.join('+')}/${versao}`), { i: 'impressora', cls: 'claro toda' })),
    h('div.pilha', h('div.cart', h('h3', 'Cotações'), cota), cui ? h('div.cart', h('h3', 'Antes de começares'), cui) : null)))); return Object.assign(tela, { aba: null });
}
