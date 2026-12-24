// Álbum: cada unidade dá um cromo. Ganha-se com a primeira estrela e fica brilhante com as quatro.
import { h, md, num, plural, calmo } from '../nucleo/util.js';
import { perfil } from '../nucleo/estado.js';
import { progresso, foco, MAXE } from '../nucleo/aprender.js';
import { DISCIPLINAS, todasUnidades } from '../../conteudo/plano.js';
import { ic, img, btn, vai, topo, chip, barra, folha, estrelas } from '../ui/base.js';
import { som } from '../nucleo/som.js';
import { capaDe } from './mapa.js';

let disc = null;
/** 0 por ganhar, 1 ganho, 2 brilhante. */
export const estadoCromo = (p, c) => { const n = progresso(p, c).estrelas; return n >= MAXE ? 2 : n > 0 ? 1 : 0; };
export const contaCromos = p => todasUnidades(p.ano, true).reduce((r, u) => { const e = estadoCromo(p, u.disc + '/' + u.id); r.n++; if (e) r.tem++; if (e > 1) r.bri++; return r; }, { n: 0, tem: 0, bri: 0 });
const numero = (p, u) => todasUnidades(p.ano, true).findIndex(x => x.disc === u.disc && x.id === u.id) + 1;

/** O cromo em si. e: estado; op.g: tamanho grande. */
export function cromo(p, u, e, op = {}) {
  return h('span.cromo' + ['.falta', '', '.brilha'][e] + (op.g ? '.grande' : ''), { dados: { disc: u.disc } }, h('span.cr-im', img(capaDe(p.ano, u.disc + '/' + u.id), '', op.g ? { loading: 'eager' } : {}), h('i.cr-n', num(numero(p, u)))), h('b', u.titulo), e ? h('span.cr-e', { 'aria-hidden': 'true' }, Array.from({ length: MAXE }, (_, i) => ic('estrela', i < progresso(p, u.disc + '/' + u.id).estrelas ? 'sim' : ''))) : h('span.cr-e', ic('cadeado')), e > 1 ? h('i.holo') : null);
}
/** Inclina o cromo com o dedo e vira-o com um toque. */
function vivo(e) {
  let x0 = null, moveu = false; const poe = (rx, ry, mx, my) => { for (const [k, v] of Object.entries({ '--rx': rx + 'deg', '--ry': ry + 'deg', '--mx': mx + '%', '--my': my + '%' })) e.style.setProperty(k, v); };
  e.addEventListener('pointerdown', o => { x0 = [o.clientX, o.clientY]; moveu = false; e.setPointerCapture?.(o.pointerId); });
  e.addEventListener('pointermove', o => { if (!x0) return; const r = e.getBoundingClientRect(), fx = (o.clientX - r.left) / r.width, fy = (o.clientY - r.top) / r.height; if (Math.hypot(o.clientX - x0[0], o.clientY - x0[1]) > 7) moveu = true; e.classList.add('a-mexer'); poe((.5 - fy) * 26, (fx - .5) * 34, fx * 100, fy * 100); });
  const larga = () => { if (!x0) return; x0 = null; e.classList.remove('a-mexer'); poe(0, 0, 50, 50); }; e.addEventListener('pointerup', larga); e.addEventListener('pointercancel', larga);
  e.addEventListener('click', () => { if (moveu) { moveu = false; return; } som('escolhe'); e.classList.toggle('virado'); }); return e;
}
export async function mostraCromo(p, u) {
  const c = u.disc + '/' + u.id, e = estadoCromo(p, c), { abre } = await import('../nucleo/aprender.js'), U = await abre(p.ano, c), g = progresso(p, c).estrelas, tx = U.objetivos.join('').length;
  if (!e) return folha(u.titulo, f => h('div', { style: 'text-align:center' }, h('div.cr-palco', cromo(p, u, 0, { g: 1 })), h('p', { style: 'margin:16px 0' }, 'Acaba a teoria desta unidade e o cromo é teu.'), btn('Ir para a unidade', () => { f(); vai('u/' + c); }, { i: 'seguir', depois: true, cls: 'toda' })));
  const v = vivo(h('button.cr-vira', { type: 'button', 'aria-label': 'Virar o cromo' }, h('span.cr-f', cromo(p, u, e, { g: 1 })), h('span.cr-t' + (tx > 230 ? '.pq' : tx > 150 ? '.md' : ''), { dados: { disc: u.disc } }, h('b', 'Já consigo dizer:'), h('ul', U.objetivos.map(o => h('li', { html: md(o) }))))));
  return folha(u.titulo, f => h('div', { style: 'text-align:center' }, h('div.cr-palco', v), h('p.sec', { style: 'margin:14px 0 16px' }, e > 1 ? 'Cromo brilhante! Mexe-lhe com o dedo e toca para o virares.' : `Mexe-lhe com o dedo e toca para o virares. Com ${plural(MAXE - g, 'estrela que falta', 'estrelas que faltam')} fica brilhante.`), btn('Ir para a unidade', () => { f(); vai('u/' + c); }, { i: 'seguir', depois: true, cls: 'toda claro' })));
}

export function album(d) {
  const p = perfil(), D = DISCIPLINAS(p.ano); disc = D.some(x => x.id === d) ? d : D.some(x => x.id === disc) ? disc : foco(p)?.disc || D[0].id; const x = D.find(y => y.id === disc), t = contaCromos(p), meus = [...x.unidades, ...x.revisoes || []].map(u => ({ ...u, disc })), tem = meus.filter(u => estadoCromo(p, disc + '/' + u.id)).length;
  const ondeIr = y => () => { som('toque'); location.replace('#/album/' + y); };
  return Object.assign(h('section.tela.cor-topo', { dados: { disc } }, topo({ voltar: 'progresso', titulo: 'Álbum', direita: h('span.conta', ic('cartas'), `${num(t.tem)}/${num(t.n)}`) }), h('div.rola', h('div.meio.largo.pilha',
    h('div.fita', D.map(y => chip(y.nome, y.id === disc, ondeIr(y.id), y.id))),
    h('div.cart', h('div.linha', h('h3.cresce', x.nome), h('b', `${num(tem)} de ${num(meus.length)}`)), barra(tem / meus.length), h('p.sec.peq', { style: 'margin-top:8px' }, tem ? 'Ganhas um cromo com a primeira estrela. Com as quatro, fica brilhante.' : 'Acaba a teoria de uma unidade para ganhares o primeiro cromo.')),
    h('div.album', meus.map(u => { const e = estadoCromo(p, disc + '/' + u.id); return h('button.toque', { type: 'button', 'aria-label': `${u.titulo}: ${['por ganhar', 'ganho', 'brilhante'][e]}`, onclick: () => { som('toque'); mostraCromo(p, u); } }, cromo(p, u, e)); }))))), { aba: 'progresso' });
}
/** Entrada do álbum no ecrã do progresso: os últimos cromos em leque. */
export function cartaoAlbum(p) {
  const t = contaCromos(p), L = todasUnidades(p.ano, true).map(u => ({ u, e: estadoCromo(p, u.disc + '/' + u.id) })), M = [...L.filter(x => x.e).sort((a, b) => b.e - a.e).slice(0, 3), ...L.filter(x => !x.e)].slice(0, 3);
  return h('button.cart.linha.toque.cr-leque', { type: 'button', onclick: () => { som('toque'); vai('album'); } }, h('span.leque', M.map(x => cromo(p, x.u, x.e))), h('span.cresce', h('b', 'Álbum de cromos'), h('small.sec', t.tem ? `${num(t.tem)} de ${num(t.n)}${t.bri ? `, ${plural(t.bri, 'brilhante', 'brilhantes')}` : ''}` : `${num(t.n)} cromos para ganhar`), barra(t.tem / t.n)), ic('dir'));
}
/** Para os ecrãs de resultado: o cromo que se acabou de ganhar, ou nada. antes: estrelas que a unidade tinha. */
export function cromoGanho(p, u, antes) {
  const g = progresso(p, u.disc + '/' + u.id).estrelas, novo = !antes && g > 0, bri = antes < MAXE && g >= MAXE; if (!novo && !bri) return null;
  const e = h('button.cr-novo.toque', { type: 'button', 'aria-label': 'Ver o cromo', onclick: () => mostraCromo(p, u) }, h('span.cr-roda', cromo(p, u, bri ? 2 : 1, { g: 1 })), h('span.sec', bri ? 'O teu cromo ficou brilhante!' : 'Cromo novo para o álbum!')); if (!calmo()) setTimeout(() => som('fim'), 500); return e;
}
