// Folhas em papel: a teoria, os exercícios com figuras e as soluções de uma unidade, ou um teste modelo, em A4, para imprimir ou guardar em PDF.
//   papel/<disciplina>/<unidade> · papel/<disciplina>/<unidade+unidade>/<A|B> (teste modelo)
import { h, md, num, plural, enche, espera } from '../nucleo/util.js';
import { perfil } from '../nucleo/estado.js';
import { abre } from '../nucleo/aprender.js';
import { grupos, montaModelo } from '../nucleo/caderno.js';
import { daUnidade } from '../nucleo/palavras.js';
import { som } from '../nucleo/som.js';
import { unidade } from '../../conteudo/plano.js';
import { btn, ic, img, topo, chip, barra, toast, vai } from '../ui/base.js';
import { visual } from '../ui/visuais.js';
import { paragrafos } from '../ui/jogador.js';
import { A4, mede, remede, emFolhas, emColunas, emMosaico, pinta, jpeg, pdf } from '../ui/papel.js';
import { pedaco } from '../ui/pedaco.js';
import { comoSe } from './resumo.js';
import { resolucao, minutos, QUADROS } from './resolve.js';
import { capaDe, nomeDisc } from './mapa.js';

const LETRA = 'ABCDEFGH', ALTO = A4.h - 42 - 58, JUNTO = { dados: { junto: 1 } };

/** Espaço para responder: quadradinhos onde há contas, linhas no resto. */
const espaco = (n, d, ano) => { const quad = QUADROS.includes(d), passo = ano === 3 ? (quad ? 24 : 34) : quad ? 19 : 28, linhas = Math.max(1, quad ? Math.ceil(n * (ano === 3 ? 34 : 28) / passo) : n); return h('div.a4-e', { dados: { papel: quad ? 'quadros' : 'linhas', passo }, style: `height:${linhas * passo}px` }); };

/** No papel não se toca: saem as frases que só servem no ecrã. */
const semToque = c => typeof c.corpo === 'string' ? { ...c, corpo: c.corpo.replace(/(^|\n|[.!?] )Toca\b[^.!?\n]*[.!?]/g, '$1').trim() } : c;
function teoria(p, Us, d) {
  return [...Us.flatMap(U => { const L = daUnidade(p.ano, U.chave); return [Us.length > 1 ? h('h2.a4-u', JUNTO, unidade(p.ano, ...U.chave.split('/')).titulo) : null, ...U.licao.map(c => pedaco(semToque(c), d)), L.length ? h('div.a4-gl', h('h3.a4-s', 'Palavras para saber'), L.map(x => h('p.a4-g', h('b', x.w), h('span', { html: md(x.c) })))) : null]; }), comoSe(p, d)].filter(Boolean);
}
function pergunta(x, { p, d, linhas }) {
  const curtas = x.ops?.every(o => o.length < 30);
  return h('div.a4-q', h('b.a4-n', x.num), h('div', h('p', h('span', { html: md(x.q) }), h('small', ` (${num(x.vale ?? x.p)} p.)`)), x.visual ? visual(x.visual) : null,
    x.ops ? h('div.a4-o' + (curtas ? '.duas2' : ''), x.ops.map((o, i) => h('p', h('b', LETRA[i]), h('span', { html: md(o) })))) : null,
    x.vf ? h('div.a4-o', x.vf.map(([o], i) => h('p', h('b', LETRA[i]), h('span', { html: md(o) }), h('i', 'V'), h('i', 'F')))) : null,
    linhas && !x.ops && (!x.vf || x.l) ? espaco(x.l || 3, d, p.ano) : null));
}
const cimoG = (G, i) => h('div.a4-gt', h('b', G.rom || i + 1), h('h2', G.t), G.rom ? h('span', `${num(G.itens.reduce((s, x) => s + x.vale, 0))} pontos`) : null);
function exercicios(F, op) {
  return F.flatMap((G, i) => {
    const T = G.textoLer, cab = h('div.a4-g1', JUNTO, cimoG(G, i), G.q ? h('p', { html: md(G.q) }) : null, T ? h('h3', T.titulo) : null, !T && G.visual ? visual(G.visual) : null);
    return [cab, ...(T ? paragrafos(T.corpo).map((b, k, l) => h('p.a4-t', { dados: k === l.length - 1 && !G.visual ? { junto: 1 } : null, html: b.split('\n').map(md).join('<br>') })) : []), T && G.visual ? h('div.a4-g1', JUNTO, visual(G.visual)) : null, ...G.itens.map(x => pergunta(x, op))].filter(Boolean);
  });
}
function solucoes(F) {
  return F.flatMap((G, i) => [h('h3.a4-s', JUNTO, `${G.rom || i + 1}. ${G.t}`), ...G.itens.map(x => { const f = (x.vale ?? x.p) / x.p; return h('div.a4-q.a4-r', h('b.a4-n', x.num), h('div', resolucao(x), x.c?.length ? h('ul', x.c.map(([n, t]) => h('li', h('b', num(Math.round(n * f * 2) / 2) + ' p.'), h('span', { html: md(t) })))) : null)); })]);
}
const cotacoes = F => h('div.a4-co', h('h3', 'Cotações'), h('table', h('tbody', F.map(G => h('tr', h('th', 'Grupo ' + G.rom), h('td', G.itens.map(x => h('span', h('small', x.num), ' ', num(x.vale)))), h('td', h('b', num(G.itens.reduce((s, x) => s + x.vale, 0)))))))));

/** No fim da ficha: os pontos e o que ficou por rever. */
const fecho = F => h('div.a4-fim', h('b', 'Depois de corrigires'), h('p', 'Pontos: ', h('i'), ` de ${num(F.flatMap(G => G.itens).reduce((s, x) => s + x.p, 0))}`), h('p', 'Para rever: ', h('i')));

/** Aproveita o que sobra no fundo da folha: mais algumas linhas para cada resposta. */
function estica(B, sobra, max) { const E = B.flatMap(b => [...b.el.querySelectorAll('[data-papel]')]); for (let v = 0; v < max; v++) for (const e of E) { const p = +e.dataset.passo; if (v > 1 && e.dataset.papel === 'linhas') continue; if (sobra < p) return; e.style.height = e.offsetHeight + p + 'px'; sobra -= p; } }

export async function papel(d, ids = '', versao) {
  const p = perfil(), us = ids.split('+').map(id => unidade(p.ano, d, id)).filter(Boolean); if (!us.length) { vai('d/' + d); return null; }
  const Us = await Promise.all(us.map(u => abre(p.ano, d + '/' + u.id))), M = versao ? await montaModelo(p, Us.map(U => U.chave), versao) : null; if (versao && !M) { toast('Estas unidades ainda não têm teste modelo.', 'info'); vai('teste/' + d); return null; }
  const disc = nomeDisc(p.ano, d), F = M ? M.folhas : Us.flatMap(grupos), min = M && minutos(p, d), titulo = M ? 'Teste modelo de ' + disc : us.map(u => u.titulo).join(' e '); let linhas = true;
  const partes = [
    { k: 'teoria', t: 'Teoria', i: 'livro', on: !M, mosaico: true, et: 'Para lembrar', faz: () => teoria(p, Us, d) },
    { k: 'ex', t: M ? 'Teste' : 'Exercícios', i: 'escrita', on: true, et: M ? 'Lê tudo antes de começares' : 'Exercícios', nome: true, nota: !!M, faz: () => [...exercicios(F, { p, d, linhas }), M ? cotacoes(F) : fecho(F)].filter(Boolean) },
    { k: 'sol', t: 'Soluções', i: 'certo', on: true, colunas: true, et: 'Soluções e critérios', faz: () => solucoes(F) },
  ].filter(x => x.k === 'teoria' || F.length);
  return ecra(p, { d, titulo, sub: M ? [`Versão ${versao}`, '100 pontos', min && `${min} minutos`, us.map(u => u.titulo).join(', ')].filter(Boolean).join(' · ') : `${disc} · ${p.ano}.º ano`, nome: M ? `Teste modelo ${versao} - ${disc}` : `Ficha - ${titulo}`, capa: capaDe(p.ano, Us[0].chave), pe: `${disc}, ${p.ano}.º ano` + (M ? '' : ' · ' + titulo), voltar: M ? `modelo/${d}/${ids}/${versao}` : 'u/' + Us[0].chave, partes,
    chave: x => x.k === 'ex' && !linhas ? '-' : '', chips: refaz => F.length ? [chip('Linhas para responder', linhas, () => { linhas = !linhas; refaz(); }, 'lista')] : [] });
}

const val = x => typeof x === 'function' ? x() : x;
/** O ecrã das folhas: escolher as partes, ver as folhas, imprimir ou guardar.
 *  o = { d, titulo, sub, nome, capa, pe, voltar, partes: [{ k, t, i, on, et, nome, nota, mosaico, colunas, faz() → blocos }], chave(parte) → o que muda as folhas dessa parte, chips(refaz) → mais botões } */
export function ecra(p, o) {
  const { d, partes } = o; let morto = false, vez = 0; const feitas = {}, urls = [], chaveDe = x => x.k + o.chave(x), cab = x => h('header.a4-h', img(o.capa), h('div', h('span', x.et), h('h1', o.titulo), h('p', val(o.sub))), x.nome ? h('dl', ['Nome', 'Data', x.nota && 'Classificação'].filter(Boolean).flatMap(t => [h('dt', t), h('dd')])) : null);

  /** Monta uma parte fora do ecrã, reparte-a por folhas e pinta-as. */
  async function pintaParte(x, avisa) {
    const duas = x.mosaico || x.colunas, reparte = x.mosaico ? emMosaico : x.colunas ? emColunas : (B, alto) => emFolhas(B, alto).map(f => [f]), casa = h('div.a4', { dados: { disc: d }, 'aria-hidden': 'true', inert: true }), banco = h('div' + (duas ? '.a4-k' : '.a4-1')), cima = h('div.a4-1', cab(x)); casa.append(cima, banco); document.body.append(casa);
    try {
      const bl = x.faz(), [C] = await mede([cima.firstChild], cima), alto = i => ALTO - (i ? 0 : C.a), r = [], conta = B => reparte(B, alto); let P = conta(await mede(bl, banco)), nivel = 0;
      // se com letras e figuras um pouco menores se poupa uma folha, poupa-se
      for (const n of [1, 2]) { if (P.length === 1) break; casa.className = 'a4 a4-j' + n; const Q = conta(await remede(bl)); if (Q.length < P.length) { P = Q; nivel = n; } } if (P.length && nivel < 2) { casa.className = 'a4' + (nivel ? ' a4-j' + nivel : ''); P = conta(await remede(bl)); }
      for (const [i, cols] of P.entries()) {
        if (!duas) estica(cols[0], alto(i) - cols[0].reduce((s, b) => s + b.a, 0), i < P.length - 1 ? 4 : 1);
        const f = h('section.a4-f', i ? null : C.el, h('div' + (duas ? '.a4-2' : ''), cols.map(c => h('div', c.map(b => b.el)))), h('footer', h('span', 'EscolaPlay · ' + val(o.pe)), h('span', `${x.t} ${i + 1}/${P.length}`))); casa.append(f); if (morto) return null;
        const t = await jpeg(await pinta(f)); f.remove(); urls.push(t.url); r.push(t); avisa(i + 1, P.length); await espera(0);
      } return r;
    } finally { casa.remove(); }
  }

  const chips = h('div.fichas-p.linha', { style: 'flex-wrap:wrap' }), diz = h('p.sec', { role: 'status', style: 'margin-top:12px' }), bar = barra(0), lista = h('div.a4-v'), botao = btn('Imprimir ou guardar', () => partilha(), { i: 'impressora', cls: 'toda' });
  const ligadas = () => partes.filter(x => x.on); botao.disabled = true;
  async function faz() {
    const n = ++vez, L = ligadas(); botao.disabled = true; bar.hidden = false; enche(chips, partes.map(x => chip(x.t, x.on, () => { if (x.on && ligadas().length === 1) return toast('Escolhe pelo menos uma parte.', 'info'); x.on = !x.on; faz(); }, x.i)), o.chips(faz));
    try {
      for (const [i, x] of L.entries()) { const c = chaveDe(x); if (feitas[c]) continue; diz.textContent = `A preparar: ${x.t.toLowerCase()}…`; const r = await pintaParte(x, (a, b) => { if (n === vez) bar.style.setProperty('--f', (i + a / b) / L.length); }); if (morto) return; if (c === chaveDe(x)) feitas[c] = r; if (n !== vez) return; }
    } catch (e) { console.error(e); diz.textContent = e.cause === 'imagens' ? e.message : 'Não consegui preparar as folhas. Volta atrás e tenta outra vez.'; bar.hidden = true; return; }
    const T = L.flatMap(x => feitas[chaveDe(x)].map((f, i) => [x, f, i])); bar.hidden = true; diz.textContent = `${plural(T.length, 'folha', 'folhas')} em A4: ` + L.map(x => `${x.t.toLowerCase()} ${feitas[chaveDe(x)].length}`).join(', ') + '.'; botao.disabled = false;
    enche(lista, T.map(([x, f, i]) => h('figure', h('img', { src: f.url, alt: `${x.t}, folha ${i + 1}`, width: A4.w, height: A4.h, decoding: 'async' }))));
  }
  async function partilha() {
    som('toque'); const b = pdf(ligadas().flatMap(x => feitas[chaveDe(x)]), o.titulo), f = new File([b], val(o.nome).replace(/[\\/:*?"<>|]/g, '') + '.pdf', { type: 'application/pdf' });
    if (navigator.canShare?.({ files: [f] })) try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; }
    const u = URL.createObjectURL(b); urls.push(u); h('a', { href: u, download: f.name, target: '_blank' }).click();
  }
  requestAnimationFrame(faz);
  return Object.assign(h('section.tela', { dados: { disc: d } }, topo({ voltar: o.voltar, titulo: 'Folhas em papel' }), h('div.rola', h('div.meio.largo', h('h1', { style: 'font-size:1.45rem' }, o.titulo), h('p.sec', { style: 'margin:4px 0 14px' }, 'Escolhe o que queres levar para o papel. Na partilha do aparelho, toca em Imprimir ou em Guardar em Ficheiros.'), chips, diz, bar, lista)), h('footer.rodape', h('div.meio', botao))), { aba: null, destroi() { morto = true; urls.forEach(u => URL.revokeObjectURL(u)); } });
}
