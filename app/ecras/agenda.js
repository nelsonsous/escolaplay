// Testes marcados: escolhe-se o dia e a matéria, e a app reparte o estudo pelos dias que faltam. No fim, escreve-se o resultado.
import { h, num, plural, hoje, dias, maisDias, data, iso, enche } from '../nucleo/util.js';
import { perfil, guarda } from '../nucleo/estado.js';
import { proximosTestes, semNota, prontidao, faltaPara, planoTeste, progresso, semana, PERIODO } from '../nucleo/aprender.js';
import { DISCIPLINAS, unidade } from '../../conteudo/plano.js';
import { btn, ic, img, pip, vai, topo, chip, barra, redondo, confirma, confetes, toast, estrelas } from '../ui/base.js';
import { anel } from '../ui/jogador.js';
import { som } from '../nucleo/som.js';
import { fazTeste } from './estudo.js';
import { modelo } from './resolve.js';
import { nomeDisc, capaDe } from './mapa.js';

const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'], SEM = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const acha = id => (perfil().agenda || []).find(t => t.id === id && !t.x), mexe = t => { t.m = Date.now(); guarda(); };
/** «hoje», «amanhã», «quinta, 14 de janeiro». */
export function diaPorExtenso(d, curto, certo) { const n = dias(hoje(), d), x = data(d); return n === 0 && !certo ? 'hoje' : n === 1 && !certo ? 'amanhã' : `${SEM[x.getDay()]}, ${x.getDate()} de ${curto ? MES[x.getMonth()].slice(0, 3) : MES[x.getMonth()]}`; }
const quanto = n => n === 0 ? 'É hoje' : n === 1 ? 'É amanhã' : `Faltam ${n} dias`;
/** Folha de calendário de parede com o dia do teste. */
export const folhinha = (d, disc) => { const x = data(d); return h('span.folhinha', { dados: { disc } }, h('small', MES[x.getMonth()].slice(0, 3)), h('b', x.getDate())); };

/** Mês com setas. escolhe(dia); marcas: { dia: disciplina }. Fins de semana e dias passados não se escolhem, a não ser que tenham marca. */
function mes({ de = hoje(), escolhido, marcas = {}, escolhe }) {
  let ref = de.slice(0, 7); const cx = h('div.mes'), min = hoje();
  const pinta = () => {
    const [a, m] = ref.split('-').map(Number), n = new Date(a, m, 0).getDate(), salto = (new Date(a, m - 1, 1).getDay() + 6) % 7, muda = k => { ref = iso(new Date(a, m - 1 + k, 1, 12)).slice(0, 7); pinta(); }, antes = redondo('esq', 'Mês anterior', () => muda(-1), 'liso'); antes.disabled = ref <= min.slice(0, 7) && !Object.keys(marcas).some(d => d.slice(0, 7) < ref);
    enche(cx, h('div.linha', antes, h('b.cresce.nome-m', `${MES[m - 1]} de ${a}`), redondo('dir', 'Mês seguinte', () => muda(1), 'liso')),
      h('div.dias7', ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map(x => h('small', x)), Array.from({ length: salto }, () => h('i')), Array.from({ length: n }, (_, i) => {
        const d = `${ref}-${String(i + 1).padStart(2, '0')}`, q = marcas[d], fds = (salto + i) % 7 > 4;
        return h('button' + (d === hoje() ? '.hoje' : '') + (d === escolhido ? '.on' : '') + (q ? '.mq' : ''), { type: 'button', disabled: !q && (d < min || fds), dados: q ? { disc: q } : {}, 'aria-label': `${i + 1} de ${MES[m - 1]}${q ? ', teste de ' + nomeDisc(perfil().ano, q) : ''}`, onclick: () => { som('escolhe'); escolhe(d); } }, i + 1);
      })));
  };
  pinta(); return cx;
}

/** Cartão de um teste (mapa, treino e lista). */
export function cartaoTeste(p, t) {
  const n = dias(hoje(), t.dia), f = prontidao(p, t), nome = nomeDisc(p.ano, t.d);
  return h('button.cart.linha.toque.teste', { type: 'button', dados: { disc: t.d }, onclick: () => { som('toque'); vai('agenda/' + t.id); } }, folhinha(t.dia, t.d), h('span.cresce', h('b', 'Teste de ' + nome), h('small.sec', n < 0 ? 'Como correu? Escreve aqui o resultado.' : n === 0 ? 'É hoje. Boa sorte!' : quanto(n) + (f ? ` · ${f} % da matéria segura` : '')), n > 0 ? barra(f / 100) : null), ic('dir'));
}
/** O que o mapa mostra: resultados por escrever e testes nos próximos 14 dias. */
export const testesNoMapa = p => [...semNota(p).slice(-1), ...proximosTestes(p).filter(t => dias(hoje(), t.dia) <= 14)].slice(0, 2).map(t => cartaoTeste(p, t));

/** Resumo para a página dos pais: o que está marcado e os últimos resultados. */
export function agendaPais(p) {
  const A = proximosTestes(p), F = (p.agenda || []).filter(t => !t.x && t.dia < hoje()).sort((a, b) => a.dia < b.dia ? 1 : -1).slice(0, 5); if (!A.length && !F.length) return null;
  const linha = (t, d) => h('button.linha.lin-t', { type: 'button', dados: { disc: t.d }, onclick: () => vai('agenda/' + t.id) }, folhinha(t.dia, t.d), h('span.cresce', h('b', nomeDisc(p.ano, t.d)), h('small.sec', d)), ic('dir'));
  return h('div.cart', h('h3', 'Testes'), A.map(t => linha(t, `${diaPorExtenso(t.dia, true)}. Matéria preparada: ${prontidao(p, t)} %`.replace(/^./, c => c.toUpperCase()))), F.length ? h('h4', { style: 'margin-top:12px' }, 'Resultados') : null, F.map(t => linha(t, t.nota == null ? 'Falta escrever o resultado' : notaTexto(t.nota))));
}
const NOTAS = { MB: 'Muito Bom', B: 'Bom', S: 'Suficiente', I: 'Insuficiente' }, notaTexto = n => NOTAS[n] || num(n) + ' %', boa = n => typeof n === 'number' ? n >= 70 : n === 'MB' || n === 'B';

export function agenda() {
  const p = perfil(), P = proximosTestes(p), F = (p.agenda || []).filter(t => !t.x && t.dia < hoje()).sort((a, b) => a.dia < b.dia ? 1 : -1), marcas = Object.fromEntries((p.agenda || []).filter(t => !t.x).map(t => [t.dia, t.d]));
  const cal = h('div.cart', mes({ marcas, escolhe: d => { const t = [...P, ...F].find(x => x.dia === d); vai(t ? 'agenda/' + t.id : 'agenda/novo/' + d); } }), h('p.sec.peq', { style: 'margin-top:10px;text-align:center' }, 'Toca num dia para marcar um teste.'));
  const lista = h('div.pilha', btn('Marcar um teste', () => vai('agenda/novo'), { i: 'mais', cls: 'toda' }), P.length ? P.map(t => cartaoTeste(p, t)) : h('div.cart.linha', p.ano === 3 ? pip('escreve', 'pip-d') : h('span.bola2', ic('calendario')), h('div.cresce', h('h3', 'Ainda não há testes marcados'), h('p.sec', { style: 'margin-top:4px' }, 'Quando souberes o dia de um teste, escreve-o aqui. Ganhas um plano com um bocadinho de estudo por dia.'))),
    F.length ? [h('h2.sep', 'Testes feitos'), F.map(t => h('button.cart.linha.toque', { type: 'button', dados: { disc: t.d }, onclick: () => vai('agenda/' + t.id) }, folhinha(t.dia, t.d), h('span.cresce', h('b', nomeDisc(p.ano, t.d)), h('small.sec', t.nota == null ? 'Falta escrever o resultado' : notaTexto(t.nota))), ic('dir')))] : null);
  return Object.assign(h('section.tela', topo({ voltar: 'treino', titulo: 'Testes marcados' }), h('div.rola', h('div.meio.largo.duas', lista, cal))), { aba: 'treino' });
}

/** Lista de unidades para escolher, com as revisões do 1.º período à parte. sel: Set com as escolhidas. */
export function listaUnidades(D, sel, mudou) {
  const linha = u => { const c = h('input', { type: 'checkbox', checked: sel.has(u.id), onchange: () => { c.checked ? sel.add(u.id) : sel.delete(u.id); som('escolhe'); mudou(); } }); return h('label', c, h('span', u.titulo)); };
  return [h('div.lista-c', D.unidades.map(linha)), D.revisoes?.length ? [h('h4.sec', { style: 'margin:14px 0 2px' }, 'Do 1.º período'), h('div.lista-c', D.revisoes.map(linha))] : null];
}
/** Marcar um teste novo, ou mudar um que já existe. */
export function marcaTeste(id, dia0) {
  const p = perfil(), t = id ? acha(id) : null; if (id && !t) return agenda(); const D = DISCIPLINAS(p.ano), r = t ? { d: t.d, dia: t.dia, u: new Set(t.u) } : { d: null, dia: /^\d{4}-\d\d-\d\d$/.test(dia0 || '') ? dia0 : null, u: new Set() }; let mexeu = !!t, tela;
  // sugestão: o que se dá até ao dia do teste e ainda não saiu noutro teste da mesma disciplina
  const sugere = () => { if (mexeu || !r.d) return; const s = r.dia ? Math.max(1, Math.min(11, Math.floor(dias(PERIODO.inicio, r.dia) / 7) + 1)) : Math.max(1, semana()), ja = new Set((p.agenda || []).filter(x => !x.x && x.d === r.d).flatMap(x => x.u)), us = D.find(x => x.id === r.d).unidades, l = us.filter(u => u.semana <= s && !ja.has(u.id)); r.u = new Set((l.length ? l : us.slice(0, 1)).map(u => u.id)); };
  const corpo = h('div.meio.largo.duas'), pronto = () => r.d && r.dia && r.u.size, b = btn(t ? 'Guardar' : 'Fazer o plano', () => {
    const x = t || { id: Date.now().toString(36) }; Object.assign(x, { d: r.d, dia: r.dia, u: [...r.u] }); delete x.base; if (!t) (p.agenda ||= []).push(x); if (p.missao && !p.missao.feito) p.missao = null; mexe(x); som('fim'); vai('agenda/' + x.id);
  }, { i: 'visto', cls: 'toda principal' });
  const desenha = () => { sugere(); b.disabled = !pronto(); if (r.d) tela.dataset.disc = r.d; else delete tela.dataset.disc;
    enche(corpo, h('div.pilha', h('div.cart', h('h3', 'De que disciplina?'), h('div.fichas-d', D.map(x => chip(x.nome, x.id === r.d, () => { if (r.d !== x.id) { r.d = x.id; mexeu = false; r.u = new Set(); } desenha(); }, x.id)))), h('div.cart', h('h3', 'Em que dia?'), mes({ de: r.dia || hoje(), escolhido: r.dia, escolhe: d => { r.dia = d; desenha(); } }))),
      h('div.cart', h('h3', 'O que sai?'), r.d ? [h('p.sec.peq', { style: 'margin-top:4px' }, 'Já marquei o que se costuma dar até lá. Confirma com o que a escola disse.'), listaUnidades(D.find(x => x.id === r.d), r.u, () => { mexeu = true; b.disabled = !pronto(); })] : h('p.sec', { style: 'margin-top:8px' }, 'Escolhe primeiro a disciplina.'))); };
  tela = h('section.tela', topo({ voltar: t ? 'agenda/' + t.id : 'agenda', titulo: t ? 'Mudar o teste' : 'Marcar um teste' }), h('div.rola', corpo), h('footer.rodape', h('div.meio', b))); desenha(); return Object.assign(tela, { aba: null });
}

const TAREFA = { licao: ['livro', 'Teoria'], treino: ['treinoc', 'Exercícios'], resolve: ['escrita', 'Caderno'], prova: ['trofeu', 'Prova'] };
function linhaTarefa(p, t, x) {
  if (x.t === 'teste') return h('button.tarefa', { type: 'button', onclick: () => { som('toque'); vai(`agenda/${t.id}/modelo`); } }, ic('teste'), h('span.cresce', h('b', 'Teste modelo'), ' com tudo o que sai'), ic('dir'));
  if (x.t === 'resumo') return h('button.tarefa', { type: 'button', onclick: () => { som('toque'); vai(`resumo/${t.d}/${t.u.join('+')}`); } }, ic('resumo'), h('span.cresce', h('b', 'Resumo'), ' do que é importante'), ic('dir'));
  const [d, id] = x.c.split('/'); return h('button.tarefa', { type: 'button', onclick: () => { som('toque'); vai(`u/${x.c}/${x.t}`); } }, ic(TAREFA[x.t][0]), h('span.cresce', h('b', TAREFA[x.t][1] + ': '), unidade(p.ano, d, id).titulo), ic('dir'));
}
const CONSELHOS = { 3: ['Lê cada pergunta duas vezes, com calma.', 'Começa pelas que sabes. Volta às outras depois.', 'No fim, vê se respondeste a tudo.'], 7: ['Lê o teste todo antes de começar e vê quanto vale cada pergunta.', 'Começa pelo que sabes; deixa espaço e volta ao resto.', 'Mostra os cálculos e as razões: também contam.', 'Guarda cinco minutos para reler.'] };

export function verTeste(id) {
  const p = perfil(), t = acha(id); if (!t) return agenda(); const n = dias(hoje(), t.dia), nome = nomeDisc(p.ano, t.d), us = t.u.map(u => unidade(p.ano, t.d, u)).filter(Boolean), f = prontidao(p, t);
  const apaga = async () => { if (await confirma('Apagar este teste?', 'O plano desaparece. O que já estudaste fica guardado.', 'Apagar', 'Não')) { t.x = 1; mexe(t); vai('agenda'); } };
  const cab = h('div.cart.linha.cab-teste', folhinha(t.dia, t.d), h('div.cresce', h('h1', n >= 0 ? quanto(n) : 'Já passou'), h('p.sec', diaPorExtenso(t.dia, false, true).replace(/^./, c => c.toUpperCase())), n > 0 ? h('div', { style: 'margin-top:8px' }, barra(f / 100), h('small.sec', { style: 'display:block;margin-top:5px' }, f ? `${f} % da matéria já está segura` : 'Tudo por estudar: hoje é um bom dia para começar.')) : null));
  const materia = h('div.cart', h('h3', 'O que sai'), h('div.linhas-d', us.map(u => { const g = progresso(p, t.d + '/' + u.id); return h('button.linha', { type: 'button', onclick: () => vai(`u/${t.d}/${u.id}`) }, h('span.mini', img(capaDe(p.ano, t.d + '/' + u.id))), h('span.cresce', h('b', u.titulo), h('span', { style: 'display:block;font-size:1rem' }, estrelas(g.estrelas)), barra(g.m / 100)), ic('dir')); })));
  const pe = h('div.linha', { style: 'justify-content:center;gap:22px' }, n >= 0 ? h('button.lig', { type: 'button', onclick: () => vai(`agenda/${t.id}/mudar`) }, ic('lapis'), 'Mudar') : null, h('button.lig', { type: 'button', style: 'color:var(--mau)', onclick: apaga }, ic('lixo'), 'Apagar'));
  let plano;
  if (n < 0) plano = resultadoDoTeste(p, t, us);
  else {
    const P = planoTeste(p, t); guarda();
    plano = h('div.pilha', n === 0 ? h('div.cart', h('div.linha', p.ano === 3 ? pip('aponta', 'pip-d') : null, h('div.cresce', h('h3', 'Antes de entrares'), h('ul.objs', CONSELHOS[p.ano].map(c => h('li', ic('certo'), h('span', c))))))) : null,
      n === 0 ? h('div.cart', h('h3', 'Uma última olhada'), h('div', { style: 'margin-top:12px' }, linhaTarefa(p, t, { t: 'resumo' }))) : h('div.cart', h('h3', 'O teu plano'), n > 1 ? h('p.sec.peq', { style: 'margin-top:3px' }, 'Refaz-se sozinho conforme vais avançando.') : null, h('ol.plano', P.dias.map((D, i) => {
        const hojeE = i === 0, feito = hojeE && !D.l.some(x => TAREFA[x.t]) && P.feitas > 0;
        return h('li' + (hojeE ? '.agora' : ''), h('b.dia', hojeE ? 'Hoje' : i === n - 1 ? 'Véspera' : i === 1 ? 'Amanhã' : diaPorExtenso(D.dia, true)), feito ? h('div.tarefa.feita', ic('certo'), h('span.cresce', 'O estudo de hoje para este teste está feito.')) : null, D.l.length ? D.l.map(x => linhaTarefa(p, t, x)) : feito ? null : h('div.tarefa.leve', ic('estrela'), h('span.cresce', 'Só a missão do dia')));
      }), h('li.fim', h('b.dia', diaPorExtenso(t.dia, true)), h('div.tarefa.leve', ic('bandeira'), h('span.cresce', 'Teste de ' + nome)))), P.apertado ? h('p.sec', { style: 'margin-top:12px' }, `É muita matéria para tão poucos dias. Começa pelo que sabes menos: ficam ${plural(P.apertado, 'tarefa', 'tarefas')} de fora.`) : null, !faltaPara(p, t).length && n > 1 ? h('p', { style: 'margin-top:12px;color:var(--bom);font-weight:700' }, 'Tens tudo sabido. Agora é só não esquecer.') : null));
  }
  return Object.assign(h('section.tela', { dados: { disc: t.d } }, topo({ voltar: 'agenda', titulo: 'Teste de ' + nome }), h('div.rola', h('div.meio.largo.pilha', cab, h('div.duas', plano, h('div.pilha', materia, n > 0 ? [btn('Teste modelo', () => vai(`agenda/${t.id}/modelo`), { i: 'teste', cls: 'claro toda' }), btn('Teste rápido', () => vai(`agenda/${t.id}/teste`), { i: 'raio', cls: 'claro toda' })] : null, pe))))), { aba: null });
}

/** Depois do teste: escrever o resultado e perceber o que fazer a seguir. */
function resultadoDoTeste(p, t, us) {
  const cx = h('div.pilha'), escolhe = v => { const nova = t.nota == null; t.nota = v; mexe(t); if (boa(v)) { som('fim'); if (nova) confetes(120); } else som('solta'); pinta(); };
  const pinta = (muda = false) => {
    if (t.nota == null || muda) {
      if (p.ano === 3) return enche(cx, h('div.cart', h('h3', 'Como correu?'), h('p.sec', { style: 'margin:4px 0 14px' }, 'Escolhe o que a professora ou o professor escreveu.'), h('div.duo-b', Object.entries(NOTAS).map(([k, x]) => btn(x, () => escolhe(k), { cls: 'claro' })))));
      let v = typeof t.nota === 'number' ? t.nota : 70; const o = h('output', num(v) + ' %'), i = h('input', { type: 'range', min: 0, max: 100, value: v, 'aria-label': 'Resultado em percentagem', style: { '--p': v / 100 }, oninput: () => { v = +i.value; o.textContent = num(v) + ' %'; i.style.setProperty('--p', v / 100); } });
      const passo = k => { i.value = +i.value + k; i.dispatchEvent(new Event('input')); }; return enche(cx, h('div.cart', h('h3', 'Quanto tiveste?'), h('div.nota-g', o), h('div.linha', redondo('menos', 'Menos um', () => passo(-1)), i, redondo('mais', 'Mais um', () => passo(1))), h('div', { style: 'margin-top:14px' }, btn('Guardar', () => escolhe(v), { cls: 'toda' }))));
    }
    const fraca = [...us].sort((a, b) => progresso(p, t.d + '/' + a.id).m - progresso(p, t.d + '/' + b.id).m)[0], b = boa(t.nota);
    enche(cx, h('div.cart', { style: 'text-align:center' }, p.ano === 3 ? pip(b ? 'taca' : 'le', 'pip-g') : typeof t.nota === 'number' ? anel(t.nota / 100) : ic('trofeu'), h('h2', notaTexto(t.nota)), h('p', { style: 'margin-top:8px' }, b ? (p.ano === 3 ? 'Que bom! Estudar um bocadinho por dia deu resultado.' : 'Bom resultado. O plano funcionou: repete-o no próximo.') : p.ano === 3 ? 'Um teste mostra o que falta aprender. Vamos ver isso com calma, os dois.' : 'Um teste mostra o que ainda falta, não o que vales. Vê o que falhou enquanto está fresco: é quando mais se aprende.'),
      fraca && !b ? h('div', { style: 'margin-top:16px' }, btn('Rever: ' + fraca.titulo, () => vai(`u/${t.d}/${fraca.id}`), { cls: 'toda' })) : null, h('button.lig', { type: 'button', style: 'margin:14px auto 0', onclick: () => pinta(true) }, ic('lapis'), 'Mudar o resultado')));
  };
  pinta(); return cx;
}

export async function rotaAgenda(a, b, v) {
  if (!a) return agenda(); if (a === 'novo') return marcaTeste(null, b); if (b === 'mudar') return marcaTeste(a);
  if (b === 'teste') { const t = acha(a); if (!t) return agenda(); toast('Sem ajudas, como no teste a sério.', 'teste'); return fazTeste(t.d, t.u.map(u => t.d + '/' + u), perfil().ano === 3 ? 10 : 15, 'agenda/' + t.id); }
  if (b === 'modelo') { const t = acha(a); return t ? await modelo(t.d, t.u.join('+'), v || 'A', 'agenda/' + t.id) || verTeste(a) : agenda(); }
  return verTeste(a);
}
