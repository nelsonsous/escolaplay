// Prémios combinados: o que a família prometeu, quanto falta e os que já se ganharam.
import { h, num, diaCurto, hoje, enche } from '../nucleo/util.js';
import { perfil, guarda } from '../nucleo/estado.js';
import { MEDIDAS, andou, premios, combina } from '../nucleo/premios.js';
import { btn, ic, img, pip, vai, topo, chip, barra, folha, confirma, confetes, redondo } from '../ui/base.js';
import { som } from '../nucleo/som.js';

const conta = (t, n) => `${num(n)} ${n === 1 ? MEDIDAS[t].um : MEDIDAS[t].varios}`;
export const caixa = aberta => img(`media/jogos/presente${aberta ? '-aberto' : ''}.webp`, '', { loading: 'eager', class: 'prenda' });
const IDEIAS = ['Escolher o filme da noite', 'Fazer um bolo juntos', 'Ida ao parque', 'Um jogo em família', 'Escolher o jantar', 'Dormir mais tarde na sexta'];

/** Linha do prémio mais perto de ser ganho, para o progresso e o mapa. */
export function cartaoPremio(p) {
  const L = premios(p).filter(x => !x.dado).sort((a, b) => andou(p, b) / b.n - andou(p, a) / a.n), x = L[0];
  if (!x) return h('button.cart.linha.toque', { type: 'button', onclick: () => { som('toque'); vai('premios'); } }, h('span.bola2', ic('presente')), h('span.cresce', h('b', 'Prémios combinados'), h('small.sec', 'Combina com os teus pais um prémio para o teu esforço')), ic('dir'));
  const a = andou(p, x); return h('button.cart.linha.toque', { type: 'button', onclick: () => { som('toque'); vai('premios'); } }, caixa(!!x.ganho), h('span.cresce', h('b', x.nome), h('small.sec', x.ganho ? 'Ganho! Mostra aos teus pais.' : `Faltam ${conta(x.t, x.n - a)}`.replace('Faltam 1 ', 'Falta 1 ')), h('div', { style: 'margin-top:7px' }, barra(a / x.n))), ic('dir'));
}

/** Resumo para a página dos pais. */
export function premiosPais(p) {
  const L = premios(p).filter(x => !x.dado); return h('div.cart', h('h3', 'Prémios combinados'), L.length ? L.map(x => { const a = andou(p, x); return h('div.linha', { style: 'padding:8px 0' }, caixa(!!x.ganho), h('div.cresce', h('b', x.nome), h('small.sec', { style: 'display:block' }, x.ganho ? 'Já foi ganho. Falta entregar.' : `${num(a)} de ${conta(x.t, x.n)}`), h('div', { style: 'margin-top:6px' }, barra(a / x.n)))); }) : h('p.sec', { style: 'margin:6px 0 12px' }, 'Combine um prémio pelo esforço (missões, dias de estudo ou estrelas), nunca pela nota. Resulta melhor com coisas para fazer em família.'), btn(L.length ? 'Ver e combinar prémios' : 'Combinar um prémio', () => vai('premios'), { cls: 'claro toda', i: 'presente' }));
}

function novo(p, pronto) {
  let t = 'missoes', n = MEDIDAS.missoes.pad; const nome = h('input.escr', { type: 'text', maxlength: 40, placeholder: 'O prémio', autocomplete: 'off', autocapitalize: 'sentences', 'aria-label': 'O prémio', oninput: () => { ok.disabled = !nome.value.trim(); } }), corpo = h('div.pilha'), q = h('output.quant');
  let ok; folha('Combinar um prémio', f => {
    ok = btn('Está combinado', () => { combina(p, { nome: nome.value.trim(), t, n }); som('fim'); f(); pronto(); }, { i: 'visto', cls: 'toda' }); ok.disabled = true;
    const pinta = () => { q.textContent = conta(t, n); enche(corpo, h('p.sec', 'Decidam em conjunto. Resulta melhor com coisas para fazer a dois ou em família do que com compras.'), nome, h('div.fichas-d', IDEIAS.map(x => chip(x, false, () => { nome.value = x; ok.disabled = false; }))), h('h3', 'Ganha-se com'), h('div.fichas-d', Object.entries(MEDIDAS).map(([k, m]) => chip(m.varios.replace(/^./, c => c.toUpperCase()), k === t, () => { t = k; n = m.pad; pinta(); }, m.i))), h('div.linha.quantos', redondo('menos', 'Menos', () => { n = Math.max(1, n - 1); q.textContent = conta(t, n); }), q, redondo('mais', 'Mais', () => { n = Math.min(60, n + 1); q.textContent = conta(t, n); })), h('p.sec.peq', { style: 'text-align:center' }, 'Conta a partir de agora.'), ok); };
    pinta(); return corpo;
  });
}

export function ecraPremios() {
  const p = perfil(), L = premios(p), A = L.filter(x => !x.dado), F = L.filter(x => x.dado).reverse(), outra = () => vai('premios?' + Date.now());
  const cartao = x => { const a = andou(p, x), m = MEDIDAS[x.t]; return h('div.cart.premio' + (x.ganho ? '.ganho' : ''), caixa(!!x.ganho), h('div.cresce', h('h2', x.nome), x.ganho ? h('p', { style: 'margin:4px 0 12px' }, 'Conseguiste! Mostra este ecrã aos teus pais.') : h('p.sec', { style: 'margin:4px 0 10px' }, `${num(a)} de ${conta(x.t, x.n)}`),
    x.ganho ? btn('Já recebi', () => { x.dado = hoje(); x.m = Date.now(); guarda(); confetes(140); som('fim'); outra(); }, { i: 'presente', cls: 'toda' }) : x.n <= 20 ? h('div.passos-pr', { role: 'img', 'aria-label': `${a} de ${x.n}` }, Array.from({ length: x.n }, (_, i) => h('i' + (i < a ? '.f' : ''), ic(i < a ? m.i : 'estrelav')))) : barra(a / x.n)),
    x.ganho ? null : redondo('lixo', 'Apagar este prémio', async () => { if (await confirma('Apagar este prémio?', `«${x.nome}» deixa de contar.`, 'Apagar', 'Não')) { x.x = 1; x.m = Date.now(); guarda(); outra(); } }, 'liso')); };
  return Object.assign(h('section.tela', topo({ voltar: 'progresso', titulo: 'Prémios combinados' }), h('div.rola', h('div.meio.pilha', A.length ? A.map(cartao) : h('div.vazio', p.ano === 3 ? pip('feliz', 'pip-g') : caixa(false), h('h2', 'Ainda não há prémios'), h('p.sec', 'Combina um com os teus pais. Ganha-se com esforço: missões, dias de estudo ou estrelas.')), A.length < 3 ? btn('Combinar um prémio', () => novo(p, outra), { i: 'mais', cls: 'toda' + (A.length ? ' claro' : '') }) : null,
    F.length ? [h('h2.sep', 'Já recebidos'), h('div.cart', F.map(x => h('div.linha', { style: 'padding:7px 0' }, h('span', { style: 'color:var(--bom)' }, ic('certo')), h('b.cresce', x.nome), h('small.sec', diaCurto(x.dado)))))] : null))), { aba: null });
}

/** Festa quando se chega ao fim. */
export const festaPremio = x => folha('Prémio ganho!', f => h('div', { style: 'text-align:center' }, h('div.salta-p', caixa(true)), h('h2', x.nome), h('p.sec', { style: 'margin:6px 0 18px' }, 'Chegaste ao que combinaram. Mostra aos teus pais!'), btn('Boa!', () => f(), { cls: 'toda' })));
