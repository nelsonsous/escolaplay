// Treino livre: revisão, contas, caderno de erros, teste e leitura em voz alta.
import { h, md, num, plural, $$, enche } from '../nucleo/util.js';
import { perfil } from '../nucleo/estado.js';
import { devidos, erros, abre, semana, progresso, proximosTestes, foco } from '../nucleo/aprender.js';
import { temas } from '../nucleo/contas.js';
import { DISCIPLINAS, unidade, todasUnidades } from '../../conteudo/plano.js';
import { listaUnidades } from './agenda.js';
import { btn, ic, img, vai, topo, chip, pip, barra, ouve, toast } from '../ui/base.js';
import { textoLongo } from '../ui/jogador.js';
import { fala, cala } from '../nucleo/voz.js'; import { aquece } from '../nucleo/gravada.js';
import { som } from '../nucleo/som.js';
import { fazTeste } from './estudo.js';
import { nomeDisc, capaDe } from './mapa.js';
import { diaPorExtenso } from './agenda.js';
import { porRever } from '../nucleo/caderno.js';
import { cartasDevidas } from '../nucleo/palavras.js';
import { quantas } from '../nucleo/duvidas.js';

const peca = (im, t, s, r, disc, n, cls = '') => h('button.tr-p' + cls, { type: 'button', dados: disc ? { disc } : {}, onclick: () => { som('toque'); if (r) vai(r); else toast('Não há nada para rever hoje.', 'certo'); } }, img(`media/${im}.webp`, '', { loading: 'eager' }), h('span', h('b', t), h('small', s)), n ? h('i.num', num(n)) : null);

export function treino() {
  const p = perfil(), d = devidos(p).length, e = erros(p).length, prox = proximosTestes(p)[0], w = porRever(p).length, k = cartasDevidas(p).length, nd = quantas(p);
  const grupo = (t, c, ...l) => [h('h2.tr-t', t), h('div.tr-g', { style: { '--c': c } }, l.filter(Boolean))], tres = p.ano === 3;
  return Object.assign(h('section.tela', topo({ titulo: 'Treino' }), h('div.rola', h('div.meio.largo.pilha',
    grupo('Para hoje', 4,
      peca('personagens/pip-pensa', 'Revisão', d ? 'O que está quase a esquecer' : 'Hoje não há nada para rever', d ? 'revisao' : null, null, d), peca('objetos/clock', 'Testes marcados', prox ? `${nomeDisc(p.ano, prox.d)}: ${diaPorExtenso(prox.dia)}` : 'Marca o dia e ganha um plano', 'agenda', 'hist'),
      peca('personagens/pip-lupa', 'Caderno de erros', e ? 'Dá a volta ao que falhou' : 'Está vazio. Boa!', 'erros', 'port', e), peca('objetos/lapis', 'Perguntas escritas', w ? 'Voltam as que ficaram incompletas' : 'Resolve no caderno e corrige', 'escritas', 'ing', w), peca('personagens/pip-ola', 'Tenho uma dúvida', nd ? `${plural(nd, 'dúvida', 'dúvidas')} por esclarecer` : 'Escreve, dita ou escolhe a pergunta e vê a explicação', 'duvidas', 'geo', nd, '.tr-l')),
    grupo('Praticar', tres ? 3 : 4,
      tres ? peca('personagens/pip-escreve', 'Problemas passo a passo', 'Ler, pensar, calcular e responder', 'problemas', 'mat', 0, '.tr-l') : null, peca('objetos/dado', 'Ginásio de contas', 'Contas de cabeça, sem relógio', 'contas', 'mat'), peca('objetos/run', 'Treino infinito', 'Perguntas novas, até quereres parar', 'infinito', 'cn'), peca('objetos/livro', 'Testes', 'Rápido ou modelo, como na escola', 'teste', 'fq'), peca('objetos/play-video-games', 'Jogos', 'Sudoku, cofre, alvo e outros', 'jogos', 'em')),
    grupo('Línguas e palavras', 4,
      peca('objetos/sing', 'Fala', tres ? 'Diz frases em inglês e ouve-te' : 'Inglês e francês: diz e compara', 'fala', 'ing'), peca('objetos/play-cards', 'Cartões', k ? 'Há palavras à espera' : 'As palavras de cada unidade', 'cartoes', 'fr', k), peca('objetos/read', 'Leitura', 'Ouve e segue as palavras', 'ler', 'geo'), peca('objetos/write', 'Estúdio de escrita', 'Planeia, escreve e revê', 'escrita', 'port'))))), { aba: 'treino' });
}

/** Perguntas escritas: as que estão por rever e o caderno de cada unidade. */
let discE = null;
export function escritas() {
  const p = perfil(), D = DISCIPLINAS(p.ano), w = porRever(p).length, corpo = h('div.pilha'), tela = h('section.tela', topo({ voltar: 'treino', titulo: 'Perguntas escritas' })); discE = D.some(d => d.id === discE) ? discE : foco(p)?.disc || 'mat';
  const cartaoU = u => { const c = discE + '/' + u.id, f = p.unid[c]?.res || 0; return h('button.cart.linha.toque', { type: 'button', onclick: () => { som('toque'); vai(`u/${c}/resolve`); } }, h('span.mini', img(capaDe(p.ano, c))), h('span.cresce', h('b', u.titulo), h('small.sec', f >= 1 ? 'Caderno todo resolvido' : f ? 'A meio' : 'Por começar'), f ? barra(f) : null), f >= 1 ? h('span', { style: 'color:var(--bom)' }, ic('certo')) : ic('dir')); };
  const pinta = () => { tela.dataset.disc = discE; enche(corpo, h('div.fita', D.map(d => chip(d.nome, d.id === discE, () => { discE = d.id; pinta(); }, d.id))), h('div.grelha', { style: { '--min': '290px' } }, D.filter(d => d.id === discE).flatMap(d => [...d.unidades, ...d.revisoes || []]).map(cartaoU))); };
  pinta(); tela.append(h('div.rola', h('div.meio.largo.pilha', h('p.sec', p.ano === 3 ? 'Resolve no caderno, vê a resolução e diz como te correu.' : 'Resolve no papel, compara com a resolução e dá os pontos pelos critérios.'), w ? btn(`Rever ${plural(Math.min(w, 5), 'pergunta', 'perguntas')}`, () => vai('rever'), { i: 'rever', cls: 'toda' }) : null, corpo))); return Object.assign(tela, { aba: 'treino' });
}

export function contas() {
  const p = perfil(), T = temas(p.ano), g = t => { const c = Object.entries(p.contas).filter(([k]) => k.startsWith(t.id === 'tabuadas' ? 'x' : 't.' + t.id) || k === t.id).reduce((s, [, v]) => [s[0] + v[0], s[1] + v[1]], [0, 0]); return c[0] + c[1] ? c : null; };
  const tab = p.ano === 3 ? h('div.cart', h('h3', 'O teu mapa da tabuada'), h('p.sec.peq', 'Verde: já sabes. Amarelo: quase. Branco: por treinar.'), h('div.mapa-tab', { role: 'img', 'aria-label': 'Mapa da tabuada' }, h('i.t', '×'), [2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => h('i.t', n)), [2, 3, 4, 5, 6, 7, 8, 9].flatMap(a => [h('i.t', a), ...[2, 3, 4, 5, 6, 7, 8, 9, 10].map(b => { const f = p.contas[`x${Math.min(a, b)}.${Math.max(a, b)}`], s = !f ? '' : f[0] >= 2 && f[0] > f[1] * 2 ? '.v' : '.a'; return h('i' + s, a * b); })]))) : null;
  return Object.assign(h('section.tela', { dados: { disc: 'mat' } }, topo({ voltar: 'treino', titulo: 'Ginásio de contas' }), h('div.rola', h('div.meio.largo.pilha', btn('Misturar tudo', () => vai('contas/misto'), { i: 'baralhar', cls: 'toda' }), h('div.grelha', { style: { '--min': '280px' } }, T.map(t => { const c = g(t); return h('button.cart.linha.toque', { type: 'button', onclick: () => vai('contas/' + t.id) }, h('span.bola2', ic('c_' + t.ico)), h('span.cresce', h('b', t.nome), h('small.sec', c ? `${plural(c[0], 'certa', 'certas')} até agora` : t.sub)), ic('dir')); })), tab))), { aba: 'treino' });
}

export function caderno() {
  const p = perfil(), l = erros(p), g = {}; for (const x of l) (g[x.unid] ||= []).push(x);
  return Object.assign(h('section.tela', topo({ voltar: 'treino', titulo: 'Caderno de erros' }), h('div.rola', h('div.meio.pilha', l.length ? [h('p.sec', p.ano === 3 ? 'Errar faz parte. Aqui voltas ao que falhou, até saberes.' : 'Um erro só sai daqui quando acertares à primeira.'), btn(`Rever ${Math.min(10, l.length)} agora`, () => vai('erros/rever'), { i: 'erros', cls: 'toda' }), Object.entries(g).map(([c, x]) => { const [d, id] = c.split('/'), u = unidade(p.ano, d, id); return u ? h('button.cart.linha.toque', { type: 'button', dados: { disc: d }, onclick: () => vai('u/' + c) }, h('span.mini', img(capaDe(p.ano, c))), h('span.cresce', h('b', u.titulo), h('small.sec', nomeDisc(p.ano, d))), h('span.num', x.length)) : null; })] : h('div.vazio', p.ano === 3 ? pip('feliz') : ic('certo'), h('h2', 'Está vazio!'), h('p.sec', 'Quando falhares uma pergunta, ela vem para aqui até a saberes.'))))), { aba: 'treino' });
}

/** Ecrã para escolher a disciplina e as unidades. conteudo({ p, d, D, sel, discs, outra }) devolve o que se mostra; outra() volta a desenhar. */
function escolheUnidades(titulo, d0, conteudo) {
  const p = perfil(), T = DISCIPLINAS(p.ano), s = Math.max(1, semana()), corpo = h('div.meio.pilha'), tela = h('section.tela', topo({ voltar: 'treino', titulo }), h('div.rola', corpo)); let sel;
  const desenha = d => enche(corpo, conteudo({ p, d, D: T.find(x => x.id === d), sel, tela, discs: h('div.fita', T.map(x => chip(x.nome, x.id === d, () => muda(x.id), x.id))), outra: () => desenha(d) }));
  const muda = d => { tela.dataset.disc = d; const us = T.find(x => x.id === d).unidades, a = us.filter(u => u.semana <= s || progresso(p, d + '/' + u.id).mexida); sel = new Set((a.length ? a : us.slice(0, 1)).map(u => u.id)); desenha(d); };
  muda(T.some(x => x.id === d0) ? d0 : 'mat'); return Object.assign(tela, { aba: 'treino' });
}
export function teste(d0) {
  let n = 12;
  return escolheUnidades('Testes', d0, ({ p, d, D, sel, tela, discs, outra }) => {
    const im = btn('Fazer o teste modelo', () => vai(`modelo/${d}/${[...sel].join('+')}/A`), { i: 'teste', cls: 'toda' }), ir = btn('Começar o teste rápido', async () => { const e = await fazTeste(d, [...sel].map(x => d + '/' + x), n); tela.dispatchEvent(new CustomEvent('troca', { detail: e, bubbles: true })); }, { i: 'raio', cls: 'claro toda' });
    return [h('p.sec', p.ano === 3 ? 'Escolhe a matéria e o tipo de teste. As respostas certas aparecem só no fim.' : 'O rápido corrige-se sozinho. O modelo resolve-se no papel, com cotações e critérios.'), discs, h('div.cart', h('h3', 'O que sai no teste'), listaUnidades(D, sel, () => { ir.disabled = im.disabled = !sel.size; })),
      h('div.cart', h('h3', 'Teste modelo'), h('p.sec', { style: 'margin:4px 0 14px' }, 'Grupos com figuras, respostas escritas e 100 pontos.'), im), h('div.cart', h('h3', 'Teste rápido'), h('div.linha', { style: 'margin:8px 0 14px;flex-wrap:wrap' }, h('b', 'Perguntas'), [8, 12, 20].map(k => chip(String(k), k === n, () => { n = k; outra(); }))), ir)];
  });
}
/** Treino infinito com várias unidades misturadas. */
export function infinitos(d0) {
  return escolheUnidades('Treino infinito', d0, ({ p, d, D, sel, discs }) => {
    const ir = btn('Começar', () => vai(`infinito/${d}/${[...sel].join('+')}`), { i: 'infinito', cls: 'toda' });
    return [h('p.sec', p.ano === 3 ? 'As perguntas nunca acabam e nunca são iguais. Paras quando quiseres.' : 'Perguntas sempre novas, com resolução. Ficam mais difíceis à medida que acertas.'), discs, h('div.cart', h('h3', 'O que queres treinar'), listaUnidades(D, sel, () => { ir.disabled = !sel.size; })), ir];
  });
}

/** Um parágrafo comprido lê-se por frases: parte-o em <span class="parte"> com pelo menos 60 letras cada. */
function emPartes(p) {
  if (p.textContent.length < 280 || p.querySelector('br')) return [p];
  const t = p.innerHTML, l = []; let a = 0; for (const m of t.matchAll(/[.!?…]+[»”"]?\s+(?=[—«“"\p{Lu}])/gu)) { const z = m.index + m[0].length; if (z - a >= 60 && t.length - z >= 40) { l.push(t.slice(a, z)); a = z; } } l.push(t.slice(a));
  if (l.length < 2 || l.some(x => (x.match(/<\w/g) || []).length !== (x.match(/<\//g) || []).length)) return [p];
  p.innerHTML = l.map(x => `<span class="parte">${x}</span>`).join(''); return $$('.parte', p);
}
/** Uma palavra tocada num texto diz-se como no meio de uma frase: «Era» e «era» têm a mesma gravação. */
export const avulsa = w => w.length > 1 && w.slice(1) === w.slice(1).toLowerCase() ? w.toLowerCase() : w;
/** Leitura: todos os textos das unidades, com a voz a acender as palavras ou a criança a ler sozinha com régua. */
export async function ler(d, id, k) {
  const p = perfil();
  if (d) {
    const U = await abre(p.ano, d + '/' + id), t = U.textos?.[k]; if (!t) return ler(); const e = textoLongo(t, d), ps = $$('.corpo p', e).flatMap(emPartes); let reg = -1; e.classList.add('leitura'); e.querySelector('.ouve').remove();
    const regua = n => { reg = Math.max(-1, Math.min(ps.length - 1, n)); ps.forEach((x, i) => x.classList.toggle('apagado', reg >= 0 && i !== reg)); if (reg >= 0) ps[reg].scrollIntoView({ block: 'center', behavior: 'smooth' }); enche(bs, ...rod()); };
    const le = ouve(() => reg >= 0 ? [ps[reg]] : [e.querySelector('h3'), ...ps], 'Ouvir'), rod = () => reg < 0 ? [le, btn('Ler por partes', () => { cala(); regua(0); }, { i: 'olho', cls: 'claro' })] : [le, btn('Atrás', () => { cala(); regua(reg - 1); }, { cls: 'claro' }), btn(reg === ps.length - 1 ? 'Fim' : 'Seguinte', () => { cala(); regua(reg === ps.length - 1 ? -1 : reg + 1); }, { i: 'seguir', depois: true })], bs = h('div.meio'); bs.append(...rod()); const lg = d === 'ing' ? 'en' : d === 'fr' ? 'fr' : null; if (lg) e.lang = lg;
    e.addEventListener('click', v => { const r = document.caretRangeFromPoint?.(v.clientX, v.clientY); if (!r || r.startContainer.nodeType !== 3) return; const s = r.startContainer.data, a = s.slice(0, r.startOffset).match(/[\p{L}’'-]*$/u)[0], b = s.slice(r.startOffset).match(/^[\p{L}’'-]*/u)[0]; if (a + b) fala(avulsa(a + b), lg || 'pt', .8); }); if (p.def?.voz !== false) aquece(`${d}/${id}.ler`);
    return Object.assign(h('section.tela', { dados: { disc: d } }, topo({ voltar: () => { cala(); vai('ler'); }, titulo: t.titulo }), h('div.rola', h('div.meio', e, h('p.sec.peq', { style: 'text-align:center;margin-top:12px' }, 'Toca numa palavra para a ouvires.'), h('div', { style: 'margin-top:14px' }, btn('Perguntas sobre esta unidade', () => vai(`u/${d}/${id}/treino`), { i: 'treinoc', cls: 'claro toda' })))), h('footer.rodape', bs)), { aba: null });
  }
  const L = (await Promise.all(todasUnidades(p.ano, true).map(async u => { const U = await abre(p.ano, u.disc + '/' + u.id); return Object.entries(U.textos || {}).map(([k, t]) => ({ u, k, t })); }))).flat();
  return Object.assign(h('section.tela', topo({ voltar: 'treino', titulo: 'Leitura' }), h('div.rola', h('div.meio.largo.pilha', h('p.sec', p.ano === 3 ? 'Escolhe um texto. Podes ouvir e seguir com os olhos, ou ler sem ajuda, parte a parte.' : 'Textos das unidades: para ouvir, para ler em voz alta ou só para gostar.'), h('div.grelha', { style: { '--min': '280px' } }, L.map(({ u, k, t }) => h('button.cart.linha.toque', { type: 'button', dados: { disc: u.disc }, onclick: () => { som('toque'); vai(`ler/${u.disc}/${u.id}/${k}`); } }, h('span.mini', img(capaDe(p.ano, u.disc + '/' + u.id))), h('span.cresce', h('b', t.titulo), h('small.sec', `${nomeDisc(p.ano, u.disc)} · ${t.corpo.split(/\s+/).length} palavras`)), ic('dir'))))))), { aba: 'treino' });
}
