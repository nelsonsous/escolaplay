// Jogos de pensar: a entrada e a mesa onde todos se jogam (níveis, regras, festa e pontos). Cada jogo vive em app/jogos/.
import { h, md, num, plural, enche } from '../nucleo/util.js';
import { perfil, guarda, ganha, dia } from '../nucleo/estado.js';
import { btn, ic, img, pip, vai, topo, chip, folha, redondo, confetes, frase } from '../ui/base.js';
import { som } from '../nucleo/som.js';
import { cala } from '../nucleo/voz.js';
import { premeia } from '../nucleo/medalhas.js';

/** regras: frases curtas, mostradas da primeira vez e no botão «?». */
export const JOGOS = [
  { id: 'sudoku', nome: 'Sudoku', disc: 'em', sub: { 3: 'Figuras que não se repetem', 7: 'Só com lógica, sem adivinhar' }, regras: a => [a === 3 ? 'Cada linha tem todas as figuras, sem repetir.' : 'Cada linha tem todos os números, sem repetir.', 'As colunas também. E os quadrados de risco grosso também.', 'Toca numa casa vazia e escolhe o que lá vai.', 'Nunca é preciso adivinhar: há sempre uma casa que se descobre.'] },
  { id: 'cofre', nome: 'Cofre', disc: 'hist', sub: { 3: 'Descobre o número secreto', 7: 'Pistas com múltiplos, primos e sinais' }, regras: () => ['Há um número secreto. Só um serve para todas as pistas.', 'Começa pela pista que elimina mais números.', 'Roda os algarismos e toca em «Abrir».', 'As pistas certas ficam verdes. Não há limite de tentativas.'] },
  { id: 'alvo', nome: 'Alvo', disc: 'mat', sub: { 3: 'Junta números até acertar', 7: 'Chega ao número com as quatro operações' }, regras: a => ['Toca num número, numa operação e noutro número.', 'Os dois transformam-se no resultado.', 'Continua até teres o número do alvo.', a === 3 ? 'Não precisas de usar os números todos.' : 'Não precisas de usar os números todos. As divisões têm de dar certas.'] },
  { id: 'olho', nome: 'A olho', disc: 'geo', capa: 'estimar', sub: { 3: 'Onde fica? Quantas são?', 7: 'Retas, frações e percentagens a olho' }, regras: () => ['Não é para contar nem para fazer contas: é para calcular a olho.', 'Arrasta até ao sítio que te parece certo.', 'Depois vês onde era. Quanto mais perto, mais estrelas.', 'Dica: pensa primeiro onde fica o meio.'] },
  { id: 'globo', nome: 'Onde fica?', disc: 'cn', sub: { 3: 'Continentes, oceanos e países', 7: 'Cidades, relevo e coordenadas' }, regras: a => ['Arrasta para rodares o globo. Com dois dedos, aproximas.', 'Toca no sítio que te parece certo: aparece um pino.', 'Depois vês onde era. Quanto mais perto, mais estrelas.', a === 3 ? 'Se não souberes, toca na lâmpada: há uma pista.' : 'A pista ajuda, mas ficas com duas estrelas no máximo.'] },
  { id: 'palavra', nome: 'Palavra escondida', disc: 'port', sub: { 3: 'Lê a pista e junta as letras', 7: 'Termos da matéria, letra a letra' }, regras: () => ['Lê ou ouve a pista.', 'Toca nas letras pela ordem certa.', 'As que ficarem no sítio certo já não saem.'] },
  { id: 'memoria', nome: 'Memória', disc: 'fr', sub: { 3: 'Pares das tuas unidades', 7: 'Junta cada termo ao seu par' }, regras: () => ['Há pares escondidos: uma palavra e o que ela quer dizer.', 'Vira duas cartas de cada vez.', 'Se forem um par, ficam à vista.', 'No nível fácil vês as cartas todas: é só juntar.'] },
];
const NIV = ['Fácil', 'Médio', 'Difícil'], ganhos = (p, id) => (p.jogos ||= {})[id] ||= [0, 0, 0];
/** Nível sugerido: sobe depois de duas vitórias. */
const sugere = g => g[1] >= 2 ? 2 : g[0] >= 2 ? 1 : 0;
export const totalJogos = p => Object.values(p.jogos || {}).flat().reduce((a, b) => a + b, 0);
const capa = j => `media/jogos/${j.capa || j.id}.webp`;

export function entradaJogos() {
  const p = perfil();
  return Object.assign(h('section.tela', topo({ voltar: 'treino', titulo: 'Jogos' }), h('div.rola', h('div.meio.largo.pilha', h('p.sec', p.ano === 3 ? 'Jogos para pensar com calma. Aqui não há relógio.' : 'Lógica, números e palavras. Sem relógio.'),
    h('div.grelha', JOGOS.map(j => { const g = p.jogos?.[j.id] || [0, 0, 0]; return h('button.capa', { type: 'button', dados: { disc: j.disc }, onclick: () => { som('toque'); vai('jogos/' + j.id); } }, h('div.im', img(capa(j))), h('div.tx', h('b', j.nome), h('small.sec', j.sub[p.ano]), h('div.niveis', { role: 'img', 'aria-label': `Níveis ganhos: ${g.filter(Boolean).length} de 3` }, NIV.map((n, i) => h('i' + (g[i] ? '.f' : '')))))); }))))), { aba: 'treino' });
}

/** Abre um jogo. O módulo do jogo exporta cria(ctx) → { el, pe?, destroi? } e chama ctx.ganhou({ texto, estrelas }) no fim. */
export async function jogaJogo(id, nivel) {
  const p = perfil(), j = JOGOS.find(x => x.id === id); if (!j) return entradaJogos(); const M = await import(`../jogos/${id}.js`); let niv = nivel != null && NIV[nivel] ? +nivel : sugere(ganhos(p, id)), vivo = null;
  const corpo = h('div.meio.mesa'), pe = h('footer.rodape'), chips = h('div.linha.nivs'), tela = h('section.tela.jogo', { dados: { disc: j.disc } }, topo({ voltar: 'jogos', titulo: j.nome, direita: redondo('info', 'Como se joga', () => regras()) }), h('div.rola', chips, corpo), pe);
  const regras = () => folha('Como se joga', f => [h('div.linha', { style: 'align-items:flex-start' }, p.ano === 3 ? pip('aponta', 'pip-m') : null, h('ol.passos.cresce', { style: 'margin-top:0' }, j.regras(p.ano).map((t, i) => h('li', h('span.n', i + 1), h('div.tx', t))))), h('div', { style: 'margin-top:18px' }, btn('Vamos a isso', () => f(), { cls: 'toda' }))]);
  const outro = n => { cala(); vivo?.destroi?.(); if (n != null) niv = n; enche(chips, NIV.map((t, i) => chip(t, i === niv, () => i !== niv && outro(i)))); vivo = M.cria({ p, ano: p.ano, nivel: niv, ganhou, outro: () => outro() }); enche(corpo, vivo.el); enche(pe, vivo.pe ? h('div.meio', vivo.pe) : null); pe.hidden = !vivo.pe; tela.classList.toggle('fixo', !!vivo.fixo); tela.querySelector('.rola').scrollTop = 0; tela.jogo = vivo; };
  async function ganhou({ texto = '', estrelas: e = 3 } = {}) {
    const g = ganhos(p, id), D = dia(p), pts = 10 + niv * 5, conta = (D.j = (D.j || 0) + 1) <= 6; g[niv]++; if (conta) ganha(p, pts); else guarda(); som('fim'); confetes(e > 2 ? 120 : 70); premeia(p);
    const sobe = niv < 2 && g[niv] >= 2 && e > 1; await folha(frase('jogo', p.ano === 3 ? ['Conseguiste!', 'Muito bem!', 'Que cabeça!'] : ['Resolvido.', 'Bem pensado.', 'Está feito.']), f => h('div', { style: 'text-align:center' }, p.ano === 3 ? pip(e > 1 ? 'taca' : 'feliz', 'pip-g') : h('div.selo-g', ic('trofeu')), texto ? h('p', { html: md(texto), style: 'font-size:1.08rem;margin-top:8px' }) : null, h('p.sec', { style: 'margin:6px 0 18px' }, conta ? `+${pts} pontos` : 'Hoje já ganhaste os pontos dos jogos. Podes continuar a jogar.'),
      h('div.pilha', sobe ? btn('Subir de nível', () => { f(); outro(niv + 1); }, { i: 'seguir', depois: true, cls: 'toda' }) : null, btn('Jogar outra vez', () => { f(); outro(); }, { i: 'repetir', cls: 'toda' + (sobe ? ' claro' : '') }), btn('Escolher outro jogo', () => { f(); vai('jogos'); }, { cls: 'claro toda' }))), { fechavel: false }).fim;
  }
  outro(); if (!ganhos(p, id).some(Boolean) && !(p.regras ||= {})[id]) { p.regras[id] = 1; guarda(); setTimeout(() => tela.isConnected && regras(), 500); }
  return Object.assign(tela, { aba: null, palco: true, destroi: () => vivo?.destroi?.() });
}
export const cartaoJogos = p => h('button.cart.linha.toque', { type: 'button', dados: { disc: 'em' }, onclick: () => { som('toque'); vai('jogos'); } }, h('span.bola2', ic('jogos')), h('span.cresce', h('b', 'Jogos'), h('small.sec', totalJogos(p) ? plural(totalJogos(p), 'jogo ganho', 'jogos ganhos') : 'Sudoku, cofre, alvo e outros')), ic('dir'));
