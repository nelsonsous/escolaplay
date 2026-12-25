// O que se faz numa unidade: lição, treino e prova. Também a missão, a revisão, as contas, os erros e o teste.
import { h, plural, num, hoje } from '../nucleo/util.js';
import { perfil, unid, guarda } from '../nucleo/estado.js';
import { abre, paraTreino, paraProva, paraTeste, progresso, passo, missao, missaoFez, devidos, erros, busca } from '../nucleo/aprender.js';
import { fazContas, TEMAS } from '../nucleo/contas.js';
import { infinito } from '../nucleo/infinito.js'; import { aquece } from '../nucleo/gravada.js';
import { unidade } from '../../conteudo/plano.js';
import { vai, btn, pip, toast, confetes, ic } from '../ui/base.js';
import { joga, resultado } from '../ui/jogador.js';
import { licao } from '../ui/licao.js';
import { PASSO } from './mapa.js';
import { premeia } from '../nucleo/medalhas.js';
import { cromoGanho } from './album.js';

let emMissao = false, monta = null;
export const ligaMontagem = f => { monta = f; };
const fora = r => () => location.replace('#/' + r);
/** A rota de um passo da unidade. */
export const rotaDe = (q, c) => q ? q === 'lab' || q === 'video' ? `${q}/${c}` : `u/${c}/${q}` : null;

/** Botões do fim: se está em missão, o passo seguinte vem primeiro. */
export function depoisDe(p, avancou, extra) {
  const m = p.missao; if (!emMissao || !m) return extra;
  if (m.feito >= m.passos.length) { emMissao = false; return [[avancou ? 'Missão cumprida!' : 'Voltar ao mapa', () => vai('mapa'), { i: 'trofeu' }], ...extra.slice(0, 1).map(([t, f]) => [t, f, { cls: 'claro' }])]; }
  return [['Passo seguinte: ' + PASSO[m.passos[m.feito].t][2].toLowerCase(), () => fazMissao(), { i: 'seguir', depois: true }], ['Parar por agora', () => { emMissao = false; vai('mapa'); }, { cls: 'claro' }]];
}
const depois = depoisDe, fimMissao = p => p.missao?.feito === p.missao?.passos.length;

export async function fazLicao(d, id) {
  const p = perfil(), c = d + '/' + id, U = await abre(p.ano, c), volta = fora('u/' + c), u = { ...unidade(p.ano, d, id), disc: d }, antes = progresso(p, c).estrelas;
  return licao({ p, U, sair: () => { emMissao = false; volta(); }, lab: () => vai('lab/' + c), fim: nova => {
    const fez = missaoFez(p, 'licao', c), cr = cromoGanho(p, u, antes); premeia(p); confetes(80); const q = passo(p, u), rota = rotaDe(q, c);
    monta(h('section.tela', { dados: { disc: d } }, h('div.rola.centro', h('div.meio.pilha2', { style: 'text-align:center' }, cr || (p.ano === 3 ? pip('feliz', 'pip-g') : h('div.selo-g', ic('estrela'))), h('div', h('h1', nova ? 'Lição concluída!' : 'Lição revista!'), h('p.sec', { style: 'margin-top:8px' }, nova ? 'Ganhaste a primeira estrela desta unidade. Agora falta usar o que aprendeste.' : 'Rever também é aprender.')), h('div.pilha', depois(p, fez, [[q ? PASSO[q][1] : 'Treinar', () => vai(rota || `u/${c}/treino`), { i: q ? PASSO[q][0] : 'treinoc' }], ['Voltar à unidade', () => vai('u/' + c), { cls: 'claro' }]]).map(([t, f, o]) => btn(t, f, { ...o, cls: ('toda ' + (o?.cls || '')).trim() })))))));
  } });
}

export async function fazTreino(d, id) {
  const p = perfil(), c = d + '/' + id, U = await abre(p.ano, c), antes = progresso(p, c), volta = fora('u/' + c);
  return joga({ p, disc: d, lista: paraTreino(p, U, 8), sair: () => { emMissao = false; volta(); }, fim: res => {
    const fez = missaoFez(p, 'treino', c), g = progresso(p, c); premeia(p); const nova = g.estrelas > antes.estrelas;
    monta(resultado({ p, disc: d, res, estrela: g.estrelas, extra: cromoGanho(p, { ...unidade(p.ano, d, id), disc: d }, antes.estrelas), titulo: nova ? 'Nova estrela!' : res.certas / res.total >= .8 ? 'Muito bem!' : 'Bom treino!', sub: g.sei >= U.exercicios.length ? 'Já sabes todos os exercícios desta unidade.' : `Já sabes **${g.sei} de ${U.exercicios.length}** exercícios desta unidade.`,
      botoes: depois(p, fez, g.sei >= 10 && g.res < 1 ? [['Resolver no caderno', () => vai(`u/${c}/resolve`), { i: 'escrita' }], ['Treinar mais', () => { vai(`u/${c}/treino/${Date.now() % 1e5}`); }, { cls: 'claro' }]] : g.sei >= 10 && g.prova < 80 ? [['Fazer a prova', () => vai(`u/${c}/prova`), { i: 'trofeu' }], ['Treinar mais', () => { vai(`u/${c}/treino/${Date.now() % 1e5}`); }, { cls: 'claro' }]] : [['Treinar mais', () => vai(`u/${c}/treino/${Date.now() % 1e5}`), { i: 'treinoc' }], ['Voltar à unidade', () => vai('u/' + c), { cls: 'claro' }]]) }));
  } });
}

export async function fazProva(d, id) {
  const p = perfil(), c = d + '/' + id, U = await abre(p.ano, c), G = unid(p, c), volta = fora('u/' + c), antes = progresso(p, c).estrelas;
  return joga({ p, disc: d, modo: 'prova', lista: paraProva(U, G.np || 0), sair: () => { emMissao = false; volta(); }, fim: res => {
    const n = Math.round(res.certas / res.total * 100); G.np = (G.np || 0) + 1; G.prova = Math.max(G.prova || 0, n); guarda(); const fez = missaoFez(p, 'prova', c), g = progresso(p, c); premeia(p);
    monta(resultado({ p, disc: d, res, prova: true, estrela: g.estrelas, extra: cromoGanho(p, { ...unidade(p.ano, d, id), disc: d }, antes), titulo: n === 100 ? 'Prova perfeita!' : n >= 80 ? 'Passaste na prova!' : n >= 50 ? 'Quase lá!' : 'Ainda não foi desta', sub: n >= 80 ? 'A estrela da prova é tua.' : 'Precisas de 8 certas em 10 para a estrela. Vê as explicações e volta a tentar: as perguntas mudam.',
      botoes: depois(p, fez, n >= 80 ? [['Voltar à unidade', () => vai('u/' + c), { i: 'visto' }]] : [['Treinar o que faltou', () => vai(`u/${c}/treino/${Date.now() % 1e5}`), { i: 'treinoc' }], ['Tentar outra vez', () => vai(`u/${c}/prova/${G.np}`), { cls: 'claro' }]]) }));
  } });
}

/** Treino infinito de uma unidade (rota u/…/infinito) ou de várias da mesma disciplina (rota infinito/…). */
export async function fazInfinito(d, chaves, rota, volta) {
  const p = perfil(), I = await infinito(p, chaves); if (I && chaves.length < 2 && p.def?.voz !== false) aquece(chaves[0] + '.inf'); if (!I) { toast('Aqui ainda não há treino infinito.', 'aviso'); return null; }
  return joga({ p, disc: d, infinito: I, sair: fora(volta), fim: res => { premeia(p); monta(resultado({ p, disc: d, res, titulo: res.certas / res.total >= .8 ? 'Muito bem!' : 'Bom treino!', sub: `${plural(res.total, 'pergunta nova', 'perguntas novas')}, ${plural(res.certas, 'certa', 'certas')} à primeira.`, botoes: [['Mais perguntas', () => vai(`${rota}/${Date.now() % 1e5}`), { i: 'infinito' }], ['Voltar', () => vai(volta), { cls: 'claro' }]] })); } });
}

/** Missão do dia: abre o passo que falta. */
export function fazMissao() {
  const p = perfil(), m = missao(p), x = m.passos[m.feito]; if (!x) { emMissao = false; return vai('mapa'); } emMissao = true;
  if (x.t === 'revisao') return vai('revisao/m'); if (x.t === 'contas') return vai('contas/misto'); if (x.t === 'video' || x.t === 'lab') return vai(`${x.t}/${x.u}`); vai(`u/${x.u}/${x.t}`);
}
export const naMissao = () => emMissao;
/** Chamado pelo vídeo e pelo laboratório quando acabam. Devolve os botões a mostrar. */
export function acabou(t, c) {
  const p = perfil(), fez = missaoFez(p, t, c); premeia(p); const [d, id] = c.split('/'), q = passo(p, { ...unidade(p.ano, d, id), disc: d }), rota = rotaDe(q, c);
  return depois(p, fez, [[q ? PASSO[q][1] : 'Voltar à unidade', () => vai(rota || 'u/' + c), { i: q ? PASSO[q][0] : 'visto' }], ...(q ? [['Voltar à unidade', () => vai('u/' + c), { cls: 'claro' }]] : [])]);
}

export async function fazRevisao(m) {
  const p = perfil(), passoM = p.missao?.passos[p.missao.feito], lista = await busca(p, m === 'm' && passoM?.t === 'revisao' ? passoM.l : devidos(p).slice(0, 10)); if (!lista.length) { toast('Não há nada para rever hoje.', 'certo'); return null; }
  return joga({ p, disc: lista[0].unid.split('/')[0], lista, sair: () => { emMissao = false; fora('mapa')(); }, fim: res => { const fez = missaoFez(p, 'revisao'), f = devidos(p).length; premeia(p); monta(resultado({ p, disc: null, res, titulo: 'Memória em forma!', sub: f ? `Ainda há ${plural(f, 'pergunta', 'perguntas')} para rever.` : 'Não falta rever nada hoje. O que acertaste volta daqui a uns dias, para não esquecer.', botoes: depois(p, fez, [...(f ? [['Rever mais', () => vai('revisao/' + Date.now() % 1e5), { i: 'rever' }]] : []), ['Voltar ao mapa', () => vai('mapa'), f ? { cls: 'claro' } : { i: 'mapac' }]]) })); } });
}
export function treinaContas(tema) {
  const p = perfil(), t = TEMAS.find(x => x.id === tema && x.ano === p.ano); if (t && p.def?.voz !== false) aquece('contas/' + t.id);
  return joga({ p, disc: 'mat', rapido: true, lista: fazContas(p, t?.id, emMissao ? 6 : 10), sair: () => { emMissao = false; fora(t ? 'contas' : 'treino')(); }, fim: res => { const fez = missaoFez(p, 'contas'); premeia(p); monta(resultado({ p, disc: 'mat', res, titulo: res.certas === res.total ? 'Todas certas!' : 'Boa ginástica!', sub: t ? t.nome : 'Contas misturadas', botoes: depois(p, fez, [['Mais dez', () => vai(`contas/${tema}/${Date.now() % 1e5}`), { i: 'repetir' }], ['Escolher outro tema', () => vai('contas'), { cls: 'claro' }]]) })); } });
}
export async function reveErros() {
  const p = perfil(), lista = await busca(p, erros(p).slice(0, 10)); if (!lista.length) { toast('O caderno de erros está vazio.', 'certo'); return null; }
  return joga({ p, disc: lista[0].unid.split('/')[0], lista, sair: fora('erros'), fim: res => { const f = erros(p).length; premeia(p); monta(resultado({ p, disc: null, res, titulo: res.certas ? 'Erros riscados!' : 'Continua a tentar', sub: `${plural(res.certas, 'erro resolvido', 'erros resolvidos')}. ${f ? `Ficam ${num(f)} no caderno.` : 'O caderno ficou vazio!'}`, botoes: [...(f ? [['Continuar a rever', () => vai('erros/rever/' + Date.now() % 1e5), { i: 'erros' }]] : []), ['Voltar ao treino', () => vai('treino'), f ? { cls: 'claro' } : { i: 'visto' }]] })); } });
}
export async function fazTeste(d, chaves, n, volta = 'teste/' + d) {
  const p = perfil(), lista = await paraTeste(p, chaves, n);
  return joga({ p, disc: d, modo: 'prova', lista, sair: fora(volta), fim: res => { const v = Math.round(res.certas / res.total * 100); (p.testes ||= []).push({ d, dia: hoje(), n: v, t: res.total }); p.testes = p.testes.slice(-40); guarda(); premeia(p); monta(resultado({ p, disc: d, res, prova: true, titulo: v >= 90 ? 'Excelente teste!' : v >= 70 ? 'Bom teste!' : v >= 50 ? 'Teste positivo' : 'Há matéria para rever', sub: `Resultado: **${num(v)} %**`, botoes: volta.startsWith('agenda') ? [['Voltar ao plano', () => vai(volta), { i: 'calendario' }]] : [['Fazer outro teste', () => vai('teste/' + d), { i: 'teste' }], ['Voltar ao treino', () => vai('treino'), { cls: 'claro' }]] })); } });
}
