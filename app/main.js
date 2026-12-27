// Arranque: tema, rotas, navegação, mundo 3D de fundo e modo sem internet.
import { ligaTeclado } from './nucleo/aparelho.js';
import { h, $, espera, quando, calmo } from './nucleo/util.js';
import { E, perfil, contaTempo, arruma, guarda } from './nucleo/estado.js';
import { acorda, som } from './nucleo/som.js';
import { cala, fala, seCalar } from './nucleo/voz.js'; import { aquece } from './nucleo/gravada.js';
import { vigia } from './nucleo/nuvem.js';
import { ic, vai, toast, confetes, folha, btn, pip } from './ui/base.js';
import { aplica } from './tema.js';
import { mapa, disciplina, ecraUnidade } from './ecras/mapa.js';
import * as ES from './ecras/estudo.js';
import { treino, contas, caderno, teste, infinitos, ler, escritas } from './ecras/treino.js';
import { escrita, jogoFrases, novoTexto, verTexto, editaTexto } from './ecras/escrita.js';
import { explorar, ecraLab } from './ecras/explorar.js';
import { ecraVideo } from './ecras/video.js';
import { ecraProgresso, pais, mostraMedalha, imagemMedalha } from './ecras/progresso.js';
import { inicio, ecraPerfil } from './ecras/perfil.js';
import { rotaAgenda } from './ecras/agenda.js';
import { resumo } from './ecras/resumo.js';
import { papel } from './ecras/papel.js';
import { problemasEmPapel } from './ecras/papel-problemas.js';
import { cartoes } from './ecras/cartoes.js';
import { ecraFala } from './ecras/fala.js';
import { album } from './ecras/album.js';
import { problemas } from './ecras/problemas.js';
import { resolve, rever, modelo } from './ecras/resolve.js';
import { ecraPremios, festaPremio } from './ecras/premios.js';
import { entradaJogos, jogaJogo } from './ecras/jogos.js';
import { duvidas } from './ecras/duvidas.js';

const app = $('#app'), ABAS = [['mapa', 'Mapa', 'mapa'], ['treino', 'Treino', 'treino'], ['explorar', 'Explorar', 'explorar'], ['progresso', 'Progresso', 'progresso']];
const aba = h('nav.aba', { 'aria-label': 'Navegação' }, ABAS.map(([r, t, i]) => h('button', { type: 'button', dados: { r }, onclick: () => { som('toque'); vai(r); } }, h('span.d', ic(i)), h('span.c', ic(i + 'c')), t)));

const ROTAS = {
  mapa: () => mapa(), d: d => disciplina(d), treino: () => treino(), explorar: () => explorar(), progresso: () => ecraProgresso(), pais: () => pais(), perfil: () => ecraPerfil(), novo: () => inicio(() => vai('mapa')),
  u: (d, u, k) => k === 'licao' ? ES.fazLicao(d, u) : k === 'treino' ? ES.fazTreino(d, u) : k === 'prova' ? ES.fazProva(d, u) : k === 'resolve' ? resolve(d, u) : k === 'infinito' ? ES.fazInfinito(d, [`${d}/${u}`], `u/${d}/${u}/infinito`, `u/${d}/${u}`) : ecraUnidade(d, u),
  jogos: (j, n) => j ? jogaJogo(j, n) : entradaJogos(), problemas: (t, k) => problemas(t, k), fala: (d, u, m) => ecraFala(d, u, m), duvidas: (d, u, l) => duvidas(d, u, l),
  lab: (d, u) => ecraLab(d, u), video: (d, u) => ecraVideo(d, u), missao: () => { ES.fazMissao(); return null; }, revisao: m => ES.fazRevisao(m), contas: t => t ? ES.treinaContas(t) : contas(), erros: k => k === 'rever' ? ES.reveErros() : caderno(), teste: d => teste(d), infinito: (d, us) => us ? ES.fazInfinito(d, us.split('+').map(u => `${d}/${u}`), `infinito/${d}/${us}`, 'infinito/' + d) : infinitos(d), ler: (d, u, k) => ler(d, u, k), agenda: (a, b, c) => rotaAgenda(a, b, c), resumo: (d, u) => resumo(d, u), papel: (d, u, v) => d === 'problemas' ? problemasEmPapel(u) : papel(d, u, v), rever: () => rever(), cartoes: (d, u) => cartoes(d, u), album: d => album(d), modelo: (d, u, v) => modelo(d, u, v), premios: () => ecraPremios(),
  escritas: () => escritas(), escrita: (k, t) => !k ? escrita() : k === 'novo' ? novoTexto(t) : k === 'ver' ? verTexto(t) : k === 'editar' ? editaTexto(t) : jogoFrases(k),
};
let atual = null, pedido = 0, ultima = ''; const onde = new Map();

/** Põe um ecrã novo no lugar do antigo. Só volta à altura onde se estava quando se chega por uma rota (um resultado abre sempre no cimo). */
function monta(e, rota) {
  const v = atual; cala(); if (v) { const r = v.querySelector('.rola'); if (r && v._rota) onde.set(v._rota, r.scrollTop); try { v.destroi?.(); } catch (x) { console.error(x); } }
  atual = e; e._rota = rota && !e.matches('.leitor, .lab, .cinema') ? ultima : null; e.classList.add('entra'); if (e.aba) { e.classList.add('com-aba'); e.append(aba); aba.querySelectorAll('button').forEach(b => { const s = b.dataset.r === e.aba; b.classList.toggle('on', s); s ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); }); }
  app.replaceChildren(e); mundo(e); const r = e.querySelector('.rola'); if (r && e._rota && onde.has(e._rota)) r.scrollTop = onde.get(e._rota); document.title = 'EscolaPlay';
}
ES.ligaMontagem(e => { monta(e); });
app.addEventListener('troca', e => e.detail && monta(e.detail));

async function rota() {
  const n = ++pedido, r = decodeURIComponent(location.hash.replace(/^#\/?/, '').split('?')[0]), [a, ...b] = r.split('/'); document.querySelectorAll('dialog[open]').forEach(d => d.close());
  if (!perfil()) { ultima = 'inicio'; return monta(inicio(() => { aplica(perfil()); location.hash = '#/mapa'; rota(); })); }
  if (b[1] && perfil().def?.voz !== false) aquece(b[0] + '/' + b[1]); // o som da unidade que se abre
  const f = ROTAS[a] || ROTAS.mapa; try { const e = await f(...b); if (n !== pedido) return e?.destroi?.(); if (e) { ultima = r; monta(e, true); } else if (!['missao'].includes(a)) location.replace('#/' + (['erros', 'rever', 'modelo', 'problemas'].includes(a) ? 'treino' : 'mapa')); }
  catch (x) { console.error(x); if (n === pedido) monta(h('section.tela', h('div.rola.centro', h('div.meio.pilha', { style: 'text-align:center' }, pip('triste', 'pip-g'), h('h1', 'Isto não abriu'), h('p.sec', navigator.onLine ? 'Algo correu mal. Tenta outra vez.' : 'Estás sem internet e isto ainda não estava guardado neste aparelho.'), btn('Voltar ao mapa', () => { location.hash = '#/mapa'; rota(); }))))); }
}
addEventListener('hashchange', rota);

// ——— mundo 3D atrás do mapa (se falhar, fica a imagem) ———
let M = null, aAbrir = null;
async function mundo(e) {
  const c = $('#palco'); if (!e.mundo) { c.style.transition = ''; if (!e.palco) c.classList.remove('on'); M?.para(); return; }
  try { aAbrir ||= import('./tres/mundo.js').then(m => m.abreMundo($('#palco'))); M = await aAbrir; if (atual !== e) return; await M.mostra(perfil(), e.mundo, d => { som('salto'); vai('d/' + d); }); if (atual === e) { c.style.transition = 'none'; c.classList.add('on'); e.classList.add('com-3d'); } } catch (x) { aAbrir = null; console.warn('mundo 3D:', x); }
}

// ——— avisos ———
// medalhas e prémios esperam a vez, e nunca aparecem por cima de uma pergunta
const filaM = []; let aMostrar = false;
const festaMedalha = m => folha('Medalha nova!', f => h('div', { style: 'text-align:center' }, h('img.med-g.nova', { src: imagemMedalha(m.id), alt: '' }), h('h2', m.nome), h('p.sec', { style: 'margin:6px 0 18px' }, m.como + '. Está feito!'), btn('Boa!', () => f(), { cls: 'toda' })));
async function festas(l) { filaM.push(...l); if (aMostrar) return; aMostrar = true; await espera(1500); while (filaM.length) { while (app.querySelector('.leitor, .lab, .cinema')) await espera(500); const f = filaM.shift(); som('fim'); confetes(110, .45); await f().fim; } aMostrar = false; }
quando('medalha', l => festas(l.map(m => () => festaMedalha(m)))); quando('premio', l => festas(l.map(x => () => festaPremio(x))));
quando('sequencia', n => n > 1 && setTimeout(() => toast(`${n} dias seguidos!`, 'chama'), 900));
quando('erro-guardar', () => toast('Não há espaço para guardar o progresso neste aparelho.', 'aviso', 6000));
quando('perfil', p => { aplica(p); });
seCalar(() => toast('A voz deste aparelho não respondeu. Fecha a app e volta a abri-la.', 'ouvir', 7000));
for (const e of ['pointerdown', 'pointerup', 'click']) addEventListener(e, acorda, { passive: true, capture: true }); ligaTeclado(); // no iOS só o levantar do dedo conta como toque
document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('contextmenu', e => { if (!/INPUT|TEXTAREA/.test(e.target.tagName)) e.preventDefault(); });
document.addEventListener('click', e => { const x = e.target.closest('.est[lang]'); if (x && !x.closest('button')) fala(x.textContent, x.lang.slice(0, 2)); });
document.addEventListener('visibilitychange', () => document.hidden && cala());
for (const n of ['error', 'load']) document.addEventListener(n, e => { if (e.target.tagName === 'IMG') e.target.classList.toggle('falhou', n === 'error'); }, true); // uma imagem que falha não mostra o «?» do Safari

aplica(perfil()); if (perfil()) arruma(perfil()); contaTempo(); vigia(); await rota();
navigator.storage?.persist?.().catch(() => {});

// ——— sem internet e versões novas ———
if ('serviceWorker' in navigator && location.protocol === 'https:' || location.search.includes('sw')) {
  const havia = !!navigator.serviceWorker.controller; let trocou = false; const imagens = () => navigator.serviceWorker.controller?.postMessage({ t: 'imagens' }); // as das lições e dos exercícios vêm para o aparelho, por trás
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (havia) trocou = true; imagens(); }); imagens(); addEventListener('online', imagens);
  navigator.serviceWorker.register('sw.js').then(r => { document.addEventListener('visibilitychange', () => { if (document.hidden) return; imagens(); r.update().catch(() => {}); }); }).catch(() => {});
  addEventListener('hashchange', () => { if (trocou && /^#\/(mapa|treino|explorar|progresso)$/.test(location.hash)) location.reload(); }); // a versão nova entra quando se volta a um ecrã principal
}
