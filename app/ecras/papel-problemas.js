// Folha de problemas novos (3.º ano), para fazer com lápis: ler, desenhar as barras, calcular e responder. papel/problemas · papel/problemas/<tema>
import { h, md, mdBlocos } from '../nucleo/util.js';
import { perfil } from '../nucleo/estado.js';
import { dado } from '../nucleo/dado.js';
import { problema, conta, desenho, escolhe, podeDois } from '../nucleo/problemas.js';
import { TEMAS, escreve } from '../../conteudo/problemas.js';
import { ic, img, chip } from '../ui/base.js';
import { visual } from '../ui/visuais.js';
import { ecra } from './papel.js';

const cena = c => img(`media/figuras/${c}.webp`, '', { loading: 'eager' }), ETAPAS = [['ler', 'Ler', 'Sublinha o que sabes. Descobre o que queres saber.'], ['cerebro', 'Pensar', 'Desenha a história em barras.'], ['c_maismenos', 'Calcular', 'Faz a conta, por partes.'], ['escrita', 'Responder', 'Escreve uma frase. Confirma se faz sentido.']];
const nomeE = i => h('span.a4-en', ic(ETAPAS[i][0]), h('b', ETAPAS[i][1])), etapa = (i, ...f) => h('div.a4-pe', nomeE(i), f), linha = (i, t) => h('p.a4-pi', i == null ? null : nomeE(i), t ? h('span', t) : null, h('i'));

function enunciado(P, i) {
  return h('div.a4-pb', h('div.a4-ph', cena(P.cena), h('div', h('b.a4-pn', i + 1), P.frases.map(f => h('p', { html: md(f.map(x => x.s || x).join('')) })), h('p', h('b', { html: md(P.pergunta.txt) })))),
    h('div.a4-pe', linha(0, 'Sei:'), linha(null, 'Quero saber:')), h('div.a4-p2', etapa(1, h('div.a4-px')), etapa(2, h('div.a4-e', { dados: { papel: 'quadros', passo: 24 }, style: 'height:120px' }))), linha(3));
}
const resolvido = (P, i) => h('div.a4-q.a4-r', h('b.a4-n', i + 1), h('div', P.passos.map((s, k) => [h('p', P.passos.length > 1 ? h('b', `${k + 1}.º passo. `) : null, h('span', { html: md(s.porque) })), visual(desenho(P, s, true)), h('div', { html: mdBlocos(`> ${conta(P, s).join(' ')} = ${escreve(P.v[s.r], P.t[s.r])}`) })]), h('p', h('b', 'R.: '), P.resp.join(' '))));
const passos = () => h('article.res', h('div.cab', h('h3', 'Os 4 passos')), h('ol.a4-p4', ETAPAS.map(([i, t, d]) => h('li', ic(i), h('span', h('b', t), h('small', d))))));
const teoria = (T, c, foto) => h('article.res', h('div.cab', h('h3', T.casos.length > 1 && foto ? c.t : T.nome)), foto ? cena(c.cena) : h('p', { html: md(T.ideia) }), h('div.corpo', h('p', { html: md(c.h) })), visual({ ...c.d }), h('div.a4-pc', (c.c.some(x => x.length > 1 && x.includes('=')) ? c.c : [c.c.join(' ')]).map(x => h('div', x))), h('p', { html: md(c.n) }));

export function problemasEmPapel(tema) {
  const p = perfil(), T = TEMAS.find(t => t.id === tema); if (p.ano !== 3) return null; let n = 4, folha = sorteia(), L = faz();
  function sorteia() { return 1000 + Math.floor(Math.random() * 9000); }
  function faz() { const s = dado('folha' + folha), feitos = []; return Array.from({ length: n }, (_, i) => { const e = escolhe(p, s, { tema: T?.id, feitos, dois: !T && i % 4 === 3 && podeDois(p) }); feitos.push(e.id); return problema(e.id, e.nivel, folha + i); }); }
  const partes = [
    { k: 'teoria', t: 'Como se faz', i: 'livro', on: !!T, mosaico: true, et: 'Para lembrar', faz: () => [passos(), ...(T ? T.casos.map(c => teoria(T, c, true)) : TEMAS.map(t => teoria(t, t.casos[0])))] },
    { k: 'ex', t: 'Problemas', i: 'escrita', on: true, et: 'Ler, pensar, calcular, responder', nome: true, faz: () => L.map(enunciado) },
    { k: 'sol', t: 'Soluções', i: 'certo', on: true, colunas: true, et: 'Soluções', faz: () => L.map(resolvido) },
  ];
  return ecra(p, { d: 'mat', titulo: T ? `Problemas: ${T.nome.toLowerCase()}` : 'Problemas para resolver', sub: () => `Matemática · 3.º ano · Folha n.º ${folha}`, nome: () => `Problemas - folha ${folha}`, capa: 'media/capas/3-mat-problemas.webp', pe: () => `Matemática, 3.º ano · Problemas, folha n.º ${folha}`, voltar: T ? 'problemas/' + T.id : 'problemas', partes, chave: x => x.k === 'teoria' ? '' : `${folha}.${n}`,
    chips: refaz => [chip('8 problemas', n > 4, () => { n = n > 4 ? 4 : 8; L = faz(); refaz(); }, 'mais'), chip('Outros problemas', false, () => { folha = sorteia(); L = faz(); refaz(); }, 'refazer')] });
}
