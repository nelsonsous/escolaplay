// Balança de pratos. 3.º ano: igualdades (8 + 5 = 6 + ?). 7.º ano: equações, com caixas x e bolas de 1 kg.
import { em, grupo, caixa, esfera, cilindro, torno, tubo, texto, toro } from '../tres/pecas3.js';

/** Balança: inclina(v) com v entre -1 (desce a esquerda) e 1 (desce a direita). */
function balanca(P) {
  const eixo = em(grupo(caixa(5.6, .2, .26, 'amarelo', { r: .09 }), em(esfera(.24, 'amarelo'), 0, 0, 0), [-2.7, 2.7].map(x => em(esfera(.15, 'amarelo'), x, 0, 0))), 0, 3.5, 0), pe = grupo(torno([[0, 0], [1.05, 0], [1.05, .14], [.5, .3], [.2, .5], [.14, 1], [.12, 3.4], [0, 3.45]], 'azule'));
  const pratos = [-1, 1].map(l => { const p = grupo(torno([[0, 0], [1.05, .02], [1.36, .16], [1.42, .2], [1.36, .23], [1, .1], [0, .08]], 'cinza', { metal: .5, rug: .3 }), [0, 1, 2].map(i => { const a = i * 2.094 + .52; return tubo([[Math.cos(a) * 1.36, .2, Math.sin(a) * 1.36], [0, 2.05, 0]], .018, 'cinzae'); })); p.l = l; return P.poe(p); });
  P.poe(pe, eixo); let alvo = 0, ang = 0, vel = 0;
  const poe = () => { eixo.rotation.z = -ang; for (const p of pratos) p.position.set(Math.cos(ang) * 2.7 * p.l, 3.5 - Math.sin(ang) * 2.7 * p.l - 2.05, 0); }; poe();
  P.cada(dt => { vel += ((alvo - ang) * 34 - vel * 4.2) * dt; ang += vel * dt; poe(); }); return { pratos, inclina(v) { alvo = Math.max(-1, Math.min(1, v)) * .3; }, parada: () => Math.abs(alvo - ang) < .01 && Math.abs(vel) < .03 };
}

/** 3.º ano: blocos com o número escrito; juntam-se unidades até ficar igual. */
async function igualdades(P, ui) {
  const B = balanca(P), blocos = [], info = ui.info(''), cores = { 1: 'amarelo', 2: 'coral', 5: 'azul', 10: 'verde' }; let base = [[], []];
  const bloco = (n, c) => { const l = .5 + Math.min(n, 12) * .035, g = grupo(em(caixa(l, l, l, c || cores[n] || 'violeta', { r: .08 }), 0, l / 2, 0), em(texto(n, l * .62, 'branco', { a: .05 }), 0, l * .28, l / 2)); g.n = n; g.l = l; return g; };
  const soma = i => blocos.filter(b => b.p === i).reduce((s, b) => s + b.n, 0), de = i => blocos.filter(b => b.p === i).map(b => b.n).join(' + ') || '0', igual = () => soma(0) === soma(1);
  const arruma = () => [0, 1].forEach(i => { const l = blocos.filter(b => b.p === i); let x = 0; const f1 = l.slice(0, 4), f2 = l.slice(4); for (const [f, z, y] of [[f1, .28, .1], [f2, -.42, .1]]) { const w = f.reduce((s, b) => s + b.l + .06, 0); x = -w / 2; for (const b of f) { P.vai(b, { pos: [x + b.l / 2, y, z] }, 320); x += b.l + .06; } } });
  const mostra = () => { const d = soma(1) - soma(0); B.inclina(d / 5); info.poe(`**${de(0)} ${d > 0 ? '<' : d < 0 ? '>' : '='} ${de(1)}**${d ? `. O prato da ${d > 0 ? 'direita' : 'esquerda'} pesa mais.` : '. Está em equilíbrio!'}`); };
  const junta = (n, i, fixo) => { const b = bloco(n, fixo ? (i ? 'turq' : 'violeta') : null); b.p = i; b.fixo = fixo; blocos.push(b); b.position.set(0, 1.6, 0); B.pratos[i].add(b); arruma(); mostra(); P.som('pop'); return b; };
  const monta = (a, b) => { blocos.splice(0).forEach(x => P.tira(x)); a.forEach(n => junta(n, 0, true)); b.forEach(n => junta(n, 1, true)); };
  P.toca(B.pratos, (o, p, a) => { let b = a.object; while (b && b.n == null) b = b.parent; if (!b || b.fixo) return; blocos.splice(blocos.indexOf(b), 1); P.tira(b); arruma(); mostra(); });
  let conta = 0; ui.botoes([1, 2, 5].map(n => ({ t: `Pôr **${n}**`, i: 'mais', f: () => { if (blocos.filter(b => b.p === 1).length < 8) { junta(n, 1); conta++; } } }))); const postos = () => blocos.filter(b => b.p === 1 && !b.fixo).reduce((s, b) => s + b.n, 0);
  return { B, desafios: [
    { texto: 'O prato da esquerda tem **8** e **5**. O da direita tem **6**. Quanto falta para equilibrar? Vai pondo.', prepara: () => monta([8, 5], [6]), feito: () => igual() && B.parada() && postos() > 0, resolve: () => { junta(5, 1); junta(2, 1); }, depois: '8 + 5 = 13 e 6 + **7** = 13. O sinal = quer dizer que os dois lados valem o mesmo.' },
    { texto: 'Agora a esquerda tem **9** e **4**, e a direita **10**. Equilibra outra vez.', prepara: () => monta([9, 4], [10]), feito: () => igual() && B.parada() && postos() > 0, resolve: () => { junta(2, 1); junta(1, 1); }, depois: '9 + 4 = 10 + **3**. Passaste 1 do 4 para o 9: fica 10 + 3 e o total não muda.' },
    { texto: 'E esta? **7 + 8 = ? + 5**. Que número falta?', prepara: () => monta([7, 8], [5]), pergunta: true, ops: ['15', '10', '20'], certa: 1, depois: '7 + 8 = 15. Do outro lado já há 5, por isso faltam **10**. Repara: 15 é o total, não é o que falta.' },
    { texto: 'Se tirares **o mesmo** dos dois pratos, o que acontece?', prepara: () => monta([6, 4], [6, 4]), pergunta: true, ops: ['Continua em equilíbrio', 'Desce o da esquerda', 'Desce o da direita'], certa: 0, depois: 'Continua igual. É por isso que 6 + 4 = 6 + 4 e também 4 = 4.' }] };
}

/** 7.º ano: ax + b = cx + d. Toca-se numa peça para a tirar. */
async function equacoes(P, ui) {
  const B = balanca(P), L = [], info = ui.info(''); let X = 3, dividiu = 1;
  const caixaX = () => { const g = grupo(em(caixa(.66, .66, .66, 'violeta', { r: .09 }), 0, .33, 0), em(texto('x', .5, 'branco', { a: .05 }), 0, .2, .33)); g.x = 1; return g; }, bola = () => { const g = grupo(em(esfera(.2, 'amarelo'), 0, .2, 0)); g.x = 0; return g; };
  const n = (p, x) => L.filter(o => o.p === p && o.x === x).length, peso = p => n(p, 1) * X + n(p, 0), m = p => { const a = n(p, 1), b = n(p, 0); return [a ? `${a > 1 ? a : ''}*x*` : '', b || !a ? b : ''].filter(z => z !== '').join(' + '); };
  const arruma = () => [0, 1].forEach(p => { const cx = L.filter(o => o.p === p && o.x), bl = L.filter(o => o.p === p && !o.x); const cc = Math.ceil(cx.length / 2), cb = Math.min(3, bl.length), lx = cc * .7, lb = cb * .41, x0 = -(lx + lb + (lx && lb ? .1 : 0)) / 2; // caixas aos pares à esquerda, bolas empilhadas à direita
    cx.forEach((o, i) => P.vai(o, { pos: [x0 + .35 + Math.floor(i / 2) * .7, .1 + (i % 2) * .67, 0] }, 350)); bl.forEach((o, i) => { const f = Math.floor(i / 3), q = Math.min(3, bl.length - f * 3); P.vai(o, { pos: [x0 + lx + (lx ? .1 : 0) + lb / 2 + (i % 3 - (q - 1) / 2) * .41, .1 + f * .37, f % 2 ? -.12 : .1] }, 350); }); });
  const mostra = () => { const d = peso(1) - peso(0); B.inclina(d / 5); info.poe(`**${m(0)} ${d > 0 ? '<' : d < 0 ? '>' : '='} ${m(1)}**${d ? '. Desequilibrou: tira o mesmo do outro prato.' : ''}`); };
  const monta = (a, b, c, d, x) => { X = x; dividiu = 1; L.splice(0).forEach(o => P.tira(o)); [[a, b], [c, d]].forEach(([k, u], p) => { for (let i = 0; i < k + u; i++) { const o = i < k ? caixaX() : bola(); o.p = p; o.position.set(0, 1.8, 0); L.push(o); B.pratos[p].add(o); } }); arruma(); mostra(); };
  const tira = o => { L.splice(L.indexOf(o), 1); const w = o.getWorldPosition(new P.T.Vector3()); P.cena.attach(o); P.vai(o, { pos: [w.x * 1.5, w.y + 2.4, w.z + 1], esc: .01 }, 450).then(() => P.tira(o)); P.som('pop'); arruma(); mostra(); };
  P.toca(B.pratos, (o, p, a) => { let b = a.object; while (b && b.x == null) b = b.parent; if (b && L.includes(b)) tira(b); }); let ini = () => {};
  const tiraN = (p, x, k) => L.filter(o => o.p === p && o.x === x).slice(0, k).forEach(tira), metade = () => { if ([0, 1].some(p => n(p, 1) % 2 || n(p, 0) % 2) || peso(0) !== peso(1)) return P.som('errado'), info.poe('Só dá se os dois pratos tiverem quantidades pares e estiverem em equilíbrio.'); for (const p of [0, 1]) for (const x of [0, 1]) L.filter(o => o.p === p && o.x === x).slice(0, n(p, x) / 2).forEach(tira); dividiu *= 2; };
  ui.botoes([{ t: 'Metade de cada prato', i: 'dividir', f: () => metade() }, { rot: 'Recomeçar', i: 'refazer', f: () => ini() }]);
  const so = () => peso(0) === peso(1) && B.parada() && ((n(0, 1) === 1 && !n(0, 0) && !n(1, 1)) || (n(1, 1) === 1 && !n(1, 0) && !n(0, 1))), poe = (...a) => { ini = () => monta(...a); ini(); }; let viu = false;
  return { B, L, desafios: [
    { texto: 'A balança mostra **3*x* + 2 = *x* + 8**. Toca numa peça para a tirar. Tira **só de um** prato e vê.', prepara: () => { viu = false; poe(3, 2, 1, 8, 3); }, feito: () => (viu ||= peso(0) !== peso(1)) && B.parada(), resolve: () => tiraN(0, 1, 1), depois: 'Perdeu o equilíbrio: a igualdade deixou de ser verdadeira. Para a manter, faz-se o mesmo aos dois membros.' },
    { texto: 'Recomeça e deixa uma caixa *x* **sozinha**, sempre em equilíbrio. Tira o mesmo dos dois pratos; no fim, reparte ao meio.', prepara: () => poe(3, 2, 1, 8, 3), feito: so, resolve: () => { for (const q of [0, 1]) { tiraN(q, 1, 1); tiraN(q, 0, 2); } metade(); }, depois: '3*x* + 2 = *x* + 8 → 2*x* + 2 = 8 → 2*x* = 6 → ***x* = 3**. Cada passo foi feito nos dois membros.' },
    { texto: 'Confirma: em 3*x* + 2 = *x* + 8, com *x* = 3, quanto vale cada membro?', pergunta: true, ops: ['11', '9', '14'], certa: 0, prepara: () => poe(3, 2, 1, 8, 3), depois: '3 × 3 + 2 = **11** e 3 + 8 = **11**. Os dois membros são iguais, por isso 3 é a solução.' },
    { texto: 'Agora sem ajuda: **4*x* + 1 = 2*x* + 7**. Deixa um *x* sozinho.', prepara: () => poe(4, 1, 2, 7, 3), feito: so, resolve: () => { for (const q of [0, 1]) { tiraN(q, 1, 2); tiraN(q, 0, 1); } metade(); }, depois: 'Tiraste 2*x* e 1 de cada lado: 2*x* = 6. Depois dividiste por 2: *x* = **3**.' }] };
}
export default {
  async criar(P, ui, { ano }) { P.fundo(...(ano === 3 ? ['#DCE8FF', '#B9CFFF'] : ['#D9E2FF', '#A9BEFF'])); P.chao('#EDF2FF', 4.1, { a: .4 }); P.olha({ para: [0, 1.95, 0], cabe: [8.7, 5.2], az: 0, el: 12, elMin: 2, elMax: 50, azMin: -55, azMax: 55 }); return ano === 3 ? igualdades(P, ui) : equacoes(P, ui); },
};
