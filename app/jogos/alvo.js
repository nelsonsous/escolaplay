// Alvo: juntar números com as operações até chegar ao número pedido. Pode voltar-se atrás as vezes que se quiser.
import { h, enche, md, num } from '../nucleo/util.js';
import { btn, ic } from '../ui/base.js';
import { som } from '../nucleo/som.js';
import { fazAlvo, opera } from './logica.js';

const soI = (i, r, f) => h('button.btn.claro.so-i', { type: 'button', 'aria-label': r, onclick: f }, ic(i));
const NOME = { '+': 'mais', '−': 'menos', '×': 'vezes', '÷': 'a dividir por' }, par = x => x < 0 ? `(${num(x)})` : num(x), CORES = ['azul', 'verde', 'violeta', 'laranja', 'rosa'];

export function cria({ ano, nivel, ganhou }) {
  const J = fazAlvo(Math.random, ano, nivel); let k = 0, L = J.nums.map(v => ({ v, id: k, c: CORES[k++ % 5] })), hist = [], contas = [], a = null, op = null, pistas = 0, fim = false;
  const nota = h('p.nota-j', { 'aria-live': 'polite' }), mesa = h('div.fichas-n'), ops = h('div.ops-j'), feitas = h('ol.contas-f', { 'aria-label': 'Contas feitas' }), alvo = h('div.mira', { role: 'img', 'aria-label': `Alvo: ${num(J.alvo)}` }, h('span', num(J.alvo)));
  const diz = t => { nota.innerHTML = md(t); };
  function pinta(novo) {
    enche(mesa, L.map(x => h(`button.ficha-n.${x.c}` + (a === x.id ? '.sel' : '') + (novo === x.id ? '.nasce' : ''), { type: 'button', 'aria-pressed': String(a === x.id), onclick: () => toca(x) }, num(x.v))));
    enche(ops, J.ops.map(o => h('button.op-j' + (op === o ? '.sel' : ''), { type: 'button', 'aria-label': NOME[o], 'aria-pressed': String(op === o), onclick: () => { if (fim) return; if (a == null) { som('quase'); return diz('Primeiro toca num número.'); } som('escolhe'); op = op === o ? null : o; pinta(); diz(op ? `${par(L.find(x => x.id === a).v)} ${op} …` : ''); } }, o)));
    enche(feitas, contas.map(c => h('li', `${par(c.a)} ${c.op} ${par(c.b)} = ${num(c.v)}`))); volta.disabled = de0.disabled = !hist.length;
  }
  function toca(x) {
    if (fim) return; if (a === x.id) { a = op = null; som('solta'); diz(''); return pinta(); } if (a == null || !op) { a = x.id; som('escolhe'); diz(op ? '' : `${par(x.v)} … escolhe a operação.`); return pinta(); }
    const A = L.find(y => y.id === a), v = opera(A.v, op, x.v, J.neg); if (v == null) { som('quase'); diz(op === '÷' ? x.v ? `${num(A.v)} ÷ ${num(x.v)} não dá certo: sobra ${num(A.v % x.v)}.` : 'Não se pode dividir por zero.' : op === '−' && v == null && A.v < x.v ? `${num(A.v)} é mais pequeno do que ${num(x.v)}. Troca a ordem.` : 'Esse resultado é grande de mais.'); op = null; return pinta(); }
    hist.push({ L, contas }); contas = [...contas, { a: A.v, op, b: x.v, v }]; const novo = { v, id: k, c: CORES[k++ % 5] }; L = L.flatMap(y => y === x ? [novo] : y === A ? [] : [y]); a = op = null; som('pop'); pinta(novo.id);
    if (v === J.alvo) { fim = true; alvo.classList.add('acertou'); mesa.querySelector('.nasce')?.classList.add('certa'); som('certo'); diz(''); setTimeout(() => ganhou({ texto: contas.map(c => `${par(c.a)} ${c.op} ${par(c.b)} = ${num(c.v)}`).join('\n').replace(/\n/g, ' · '), estrelas: pistas > 1 ? 1 : pistas ? 2 : 3 }), 1000); }
    else if (L.length === 1) { const d = Math.abs(J.alvo - v); diz(`Ficaste com ${num(v)}. ${v < J.alvo ? 'Faltam' : 'Passaste'} ${num(d)}. Volta atrás e tenta outro caminho.`.replace('Faltam 1.', 'Falta 1.')); }
    else diz('');
  }
  const atras = tudo => { if (fim || !hist.length) return; const s = tudo ? hist[0] : hist.at(-1); hist = tudo ? [] : hist.slice(0, -1); ({ L, contas } = s); a = op = null; som('solta'); diz(''); pinta(); };
  function pista() {
    if (fim) return; pistas++; som('escolhe'); const tem = v => L.filter(x => x.v === v).length, feito = p => contas.some(c => c.op === p.op && (c.a === p.a && c.b === p.b || '+×'.includes(p.op) && c.a === p.b && c.b === p.a)), p = J.passos.find(p => !feito(p) && tem(p.a) && tem(p.b) && (p.a !== p.b || tem(p.a) > 1));
    if (p && J.passos.slice(0, J.passos.indexOf(p)).every(feito)) return diz(`Experimenta **${par(p.a)} ${p.op} ${par(p.b)}**.`);
    const q = J.passos[0]; diz(`Por este caminho é difícil. Recomeça e experimenta **${par(q.a)} ${q.op} ${par(q.b)}**.`);
  }
  const volta = soI('desfaz', 'Voltar um passo atrás', () => atras()), de0 = soI('refazer', 'Começar de novo', () => atras(true));
  pinta(); diz('Chega ao número do alvo.');
  return { el: h('div.alv-g', alvo, h('div.alv-m', mesa, ops, nota, feitas)), pe: [volta, de0, btn('Pista', pista, { i: 'dica', cls: 'claro' })],
    resolve: () => { for (const p of J.passos) { const A = L.find(x => x.v === p.a), B = L.find(x => x.v === p.b && x !== A); a = null; op = null; toca(A); op = p.op; toca(B); } } };
}
