// Fala: ouve-se a frase, grava-se a voz e comparam-se as duas. Depois diz-se de memória e tem-se uma conversa.
import { h, md, esc, enche, plural, espera, baralha, calmo } from '../nucleo/util.js';
import { perfil, guarda } from '../nucleo/estado.js';
import { falaDe, temFala, regista, registaConversa, ditas, conversas } from '../nucleo/fala.js';
import { temMicro, grava, toca, prepara, calaGravado, larga } from '../nucleo/gravador.js';
import { cala, leElementos, aquece, temVoz, ligaVoz } from '../nucleo/voz.js';
import { DISCIPLINAS, unidade } from '../../conteudo/plano.js';
import { btn, ic, img, pip, vai, topo, chip, barra, redondo, confetes, avatar } from '../ui/base.js';
import { som } from '../nucleo/som.js';
import { premeia } from '../nucleo/medalhas.js';
import { capaDe } from './mapa.js';

const LINGUAS = { ing: 'inglês', fr: 'francês' }, BARRAS = 34;
let discE = null, semMicro = false, avisado = false;

/** Entrada: as unidades de línguas, com o que já se disse. */
function entrada(p) {
  const D = DISCIPLINAS(p.ano).filter(d => LINGUAS[d.id]); discE = D.some(d => d.id === discE) ? discE : D[0].id; const corpo = h('div.pilha'), tela = h('section.tela', topo({ voltar: 'treino', titulo: 'Fala' }));
  const pinta = () => {
    tela.dataset.disc = discE; const d = D.find(x => x.id === discE), us = [...d.unidades, ...d.revisoes || []].filter(u => temFala(p.ano, discE + '/' + u.id));
    enche(corpo, D.length > 1 ? h('div.fita', D.map(x => chip(x.nome, x.id === discE, () => { discE = x.id; pinta(); }, x.id))) : null, h('div.grelha', { style: { '--min': '290px' } }, us.map(u => { const c = discE + '/' + u.id, n = ditas(p, c), m = conversas(p, c); return h('button.cart.linha.toque', { type: 'button', onclick: () => { som('toque'); vai('fala/' + c); } }, h('span.mini', img(capaDe(p.ano, c))), h('span.cresce', h('b', u.titulo), h('small.sec', n ? `${plural(n, 'frase dita', 'frases ditas')} de 8${m ? ' e a conversa' : ''}` : '8 frases e uma conversa'), n ? barra(n / 8) : null), n === 8 && m ? h('span', { style: 'color:var(--bom)' }, ic('certo')) : ic('dir')); })));
  };
  pinta(); tela.append(h('div.rola', h('div.meio.largo.pilha', h('p.sec', 'Ouve, diz em voz alta e compara. A tua voz fica só neste aparelho e apaga-se quando sais.'), corpo))); return Object.assign(tela, { aba: 'treino' });
}

export function ecraFala(d, id, modo = 'repetir') {
  const p = perfil(), chave = `${d}/${id}`, u = d && id ? unidade(p.ano, d, id) : null; if (!u || !temFala(p.ano, chave)) return entrada(p);
  return modo === 'conversa' ? conversa(p, chave) : frases(p, chave, modo === 'memoria');
}

// ——— peças comuns ———
/** Barras da voz. toca-as a acender com aoTempo(f). */
const ondas = b => { const e = h('span.fl-onda', { 'aria-hidden': 'true' }, b.map(v => h('i', { style: { '--h': v } }))); e.anda = f => { const n = Math.round(f * b.length); [...e.children].forEach((x, i) => x.classList.toggle('on', i < n)); }; return e; };
const lado = (i, t, f, cls = '') => { const b = h('button.fl-lado' + cls, { type: 'button', onclick: () => { som('toque'); f(); } }, h('span', ic(i)), h('small', t)); return b; };
/** O botão do microfone, com o que se passa por baixo: pronto, à espera da autorização, a gravar. */
function microfone({ clique }) {
  const b = h('button.fl-mic', { type: 'button', 'aria-label': 'Gravar', onclick: clique }, h('i.fl-anel'), h('i.fl-anel.dois'), h('span')), t = h('small'), e = h('div.fl-meio', b, t);
  e.poe = (est, texto) => { e.dataset.e = est; enche(b.lastChild, ic(est === 'grava' ? 'parar' : semMicro ? 'visto' : 'micro')); t.textContent = texto; b.setAttribute('aria-label', texto); b.disabled = est === 'inativo'; b.style.setProperty('--v', 0); }; e.nivel = v => b.style.setProperty('--v', v); return e;
}
/** Grava com o botão dado e devolve o som, null se foi cancelado, ou { sem: true } quando não há microfone. */
async function gravaCom(mic, estado, texto, aoNivel) {
  prepara(); cala(); calaGravado(); mic.poe('espera', 'Já podes…'); const g = grava({ limite: 5000 + texto.length * 150, aoComecar: () => mic.poe('grava', 'A ouvir-te'), aoNivel: v => { mic.nivel(v); aoNivel?.(v); } }); estado.g = g;
  try { return await g.feito; } catch (x) { semMicro = true; return { sem: x.message }; } finally { if (estado.g === g) estado.g = null; }
}
const SEM = { negado: 'O microfone não está autorizado. Podes treinar na mesma: diz em voz alta e toca no visto. Para gravares, fecha a app, volta a abri-la e escolhe **Permitir**.', falta: 'Este aparelho não tem microfone. Podes treinar na mesma: diz em voz alta e toca no visto.', falhou: 'O microfone está ocupado. Podes treinar na mesma: diz em voz alta e toca no visto.' };
/** Avisa se a voz da app estiver desligada ou se faltar a da língua. */
function avisoVoz(p, lg, refaz) {
  if (p.def.voz === false) return h('div.fl-av', h('p', 'A voz da app está desligada.'), btn('Ligar', () => { p.def.voz = true; ligaVoz(true, p.def.ritmo || .95); guarda(); refaz(); }, { cls: 'peq', i: 'ouvir' }));
  return temVoz(lg) ? null : h('div.fl-av', h('p', `Agora não há voz em ${lg === 'en' ? 'inglês' : 'francês'}. Liga a internet e volta a entrar.`));
}
const cabeca = (sair, bar, cont) => h('header.topo', redondo('fechar', 'Sair da fala', sair), bar, cont);
const modos = (m, troca) => h('div.fl-modos', [['repetir', 'Repetir', 'ouvir'], ['memoria', 'De memória', 'cerebro'], ['conversa', 'Conversa', 'conversa']].map(([k, t, i]) => h('button' + (m === k ? '.on' : ''), { type: 'button', 'aria-pressed': String(m === k), onclick: () => { som('toque'); if (m !== k) troca(k); } }, ic(i), t)));
const muda = (tela, novo) => tela.dispatchEvent(new CustomEvent('troca', { detail: novo, bubbles: true }));

/** Ecrã do fim, igual ao dos cartões. */
function resultado(p, chave, { titulo, sub, n, nome, xp, t0, botoes }) {
  premeia(p); som('fim'); confetes(90); const min = Math.max(1, Math.round((Date.now() - t0) / 60000));
  return Object.assign(h('section.tela', { dados: { disc: chave.split('/')[0] } }, h('div.rola', { style: 'padding-top:calc(26px + var(--ct))' }, h('div.meio.pilha2', h('div', { style: 'text-align:center' }, pip('feliz', 'pip-g'), h('h1', titulo), h('p.sec', { html: md(sub), style: 'margin-top:6px' })),
    h('div.placar.tres', [[n, nome, 'falar'], ['+' + xp, 'pontos', 'raio'], [min + ' min', 'de estudo', 'relogio']].map(([a, b, i]) => h('div.placa', ic(i), h('b', a), h('small', b)))), h('div.pilha', botoes)))), { aba: null });
}

// ——— frases: a ouvir e de memória ———
function frases(p, chave, memoria) {
  const U = falaDe(p.ano, chave), L = memoria ? baralha(U.frases) : U.frases, t0 = Date.now(), est = { g: null }; let k = 0, x, rec = null, feito = false, vez = 0, xp = 0, ajuda = 0; const feitas = new Set();
  const bar = barra(0), cont = h('span.cont'), palco = h('div.fl-m'), mic = microfone({ clique: carrega }), bComp = lado('ouvir', 'Comparar', () => compara()), bSeg = lado('seguir', 'Seguinte', seguinte, '.fl-seg');
  const sair = () => { fecha(); vai('u/' + chave); }, tela = h('section.tela.leitor.fl-e', { dados: { disc: chave.split('/')[0] } }, cabeca(sair, bar, cont), modos(memoria ? 'memoria' : 'repetir', m => troca(m)), palco, h('footer.rodape.fl-r', h('div.meio', bComp, mic, bSeg)));
  let elF, elO, elN, cartao;
  const fecha = () => { vez++; est.g?.larga(); cala(); calaGravado(); larga(rec); rec = null; }, troca = m => { fecha(); muda(tela, m === 'conversa' ? conversa(p, chave) : frases(p, chave, m === 'memoria')); };
  const nota = t => { elN.innerHTML = t ? md(t) : ''; elN.hidden = !t; };
  const prontos = () => { mic.poe('pronto', semMicro ? 'Já disse' : rec ? 'Outra vez' : 'Gravar'); bComp.disabled = !feito; bSeg.classList.toggle('fl-ja', feito); };
  /** Só a primeira letra de cada palavra. */
  const pista = () => esc(x.w).replace(/\p{L}+/gu, w => w[0] + (w.length > 1 ? '<u>' + '&nbsp;'.repeat(w.length - 1) + '</u>' : ''));

  function poe() {
    vez++; cala(); calaGravado(); larga(rec); rec = null; feito = false; ajuda = 0; x = L[k]; bar.style.setProperty('--f', k / L.length); cont.textContent = `${k + 1}/${L.length}`;
    elF = h('p.fl-f', { lang: U.lg }, x.w); elO = h('div.fl-voz', { hidden: true }); elN = h('p.fl-nota', { hidden: true, 'aria-live': 'polite' });
    const ouvir = h('div.fl-ch', chip('Ouvir', false, () => { calaGravado(); vez++; diz(1); }, 'ouvir'), chip('Devagar', false, () => { calaGravado(); vez++; diz(.62); }, 'relogio')), dica = x.d ? h('p.fl-dica', ic('dica'), h('span', { html: md(x.d) })) : null;
    const letras = h('p.fl-f.fl-pis', { lang: U.lg, 'aria-hidden': 'true' }), bPis = chip('Dá-me uma pista', false, () => { if (++ajuda === 1) { letras.innerHTML = pista(); letras.hidden = false; bPis.lastChild.textContent = 'Ver a frase'; } else { revela(); vez++; diz(1); } }, 'dica'); letras.hidden = true;
    const pt = h('p.fl-pt', x.c), revela = () => { cartao.classList.remove('fl-tapa'); letras.remove(); bPis.remove(); }; elF.revela = revela;
    cartao = h('article.fl-c' + (memoria ? '.fl-tapa' : ''), h('div.fl-im', { dados: { n: Math.min(3, x.o.length) } }, x.o.map(o => h('span' + (o.nao ? '.nao' : ''), img(`media/objetos/${o.id}.webp`, '', { loading: 'eager' }), o.nao ? h('i', ic('fechar')) : null))),
      h('div.fl-t', memoria ? h('small.fl-q', `Como dizes isto em ${U.lg === 'en' ? 'inglês' : 'francês'}?`) : null, memoria ? [pt, letras, elF] : [elF, pt], memoria ? bPis : null, ouvir, dica, elO, elN));
    elF.addEventListener('click', e => { const w = e.target.closest('.pal'); if (!w) return; vez++; calaGravado(); leElementos([w], null, .7); });
    enche(palco, avisoVoz(p, U.lg, () => poe()), cartao); if (!calmo()) cartao.animate([{ transform: 'translateX(34px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'ease-out' }); prontos();
    aquece(memoria ? x.w : L[k + 1]?.w, U.lg); if (memoria) return; const meu = vez; setTimeout(() => meu === vez && diz(1)); // só depois de o ecrã estar no lugar: quem o monta cala o anterior
  }
  const diz = f => leElementos([elF], null, f);
  /** O modelo e, a seguir, a voz de quem estuda. */
  async function compara() {
    const meu = ++vez; calaGravado(); await diz(1); if (meu !== vez) return; await espera(rec ? 260 : 0); if (rec && meu === vez) await minha(false);
  }
  async function minha(so = true) { if (so) { vez++; cala(); } const r = rec, o = elO.querySelector('.fl-onda'); if (!r || !o) return; elO.classList.add('toca'); await toca(r, o.anda); elO.classList.remove('toca'); }
  async function carrega() {
    if (est.g) return est.g.para(); if (mic.dataset.e === 'espera') return; vez++; if (semMicro) return disse(null);
    const vivo = new Array(BARRAS).fill(.08), o = ondas(vivo); enche(elO, h('span.fl-ro', 'A tua voz'), o); elO.hidden = false; nota(''); const meu = vez, ant = rec;
    const r = await gravaCom(mic, est, x.w, v => { vivo.push(Math.max(.08, v)); vivo.shift(); [...o.children].forEach((e, i) => e.style.setProperty('--h', vivo[i])); }); if (meu !== vez) return larga(r);
    if (r?.sem) { elO.hidden = true; nota(avisado ? '' : SEM[r.sem]); avisado = true; return prontos(); }
    if (!r || !r.ouviu) { larga(r); rec = ant; ant ? mostraVoz() : elO.hidden = true; if (r) nota('Não ouvi a tua voz. Aproxima-te do microfone e tenta outra vez.'); return prontos(); }
    larga(ant); disse(r);
  }
  const mostraVoz = () => { const b = h('button.fl-play', { type: 'button', 'aria-label': 'Ouvir a minha voz', onclick: () => minha() }, ic('play')); enche(elO, b, ondas(rec.barras), h('span.fl-ro', 'A tua voz')); elO.hidden = false; };
  function disse(r) {
    if (r) { rec = r; mostraVoz(); } feito = true; feitas.add(x.i); elF.revela(); xp += regista(p, chave, x.i, memoria ? 2 : 1); bar.style.setProperty('--f', (k + 1) / L.length); prontos(); compara();
  }
  function seguinte() { if (est.g) est.g.larga(); if (k + 1 < L.length) { k++; return poe(); } if (!feitas.size) return sair(); acaba(); }
  function acaba() {
    fecha(); const n = feitas.size, voltar = btn('Voltar à unidade', () => vai('u/' + chave), { cls: 'claro toda' }), lg = U.lg === 'en' ? 'inglês' : 'francês'; let novo; const ir = m => () => muda(novo, m === 'conversa' ? conversa(p, chave) : frases(p, chave, m === 'memoria'));
    novo = resultado(p, chave, { titulo: memoria ? 'De memória!' : 'Bem dito!', sub: memoria ? `Disseste **${plural(n, 'frase', 'frases')}** em ${lg} sem as ler primeiro.` : `Disseste **${plural(n, 'frase', 'frases')}** em ${lg}. Agora tenta sem ouvir primeiro.`, n, nome: n === 1 ? 'frase' : 'frases', xp, t0, botoes: memoria ? [btn('Ter a conversa', ir('conversa'), { i: 'conversa', cls: 'toda' }), voltar] : [btn('Dizer de memória', ir('memoria'), { i: 'cerebro', cls: 'toda' }), btn('Ter a conversa', ir('conversa'), { i: 'conversa', cls: 'claro toda' }), voltar] }); muda(tela, novo);
  }
  poe(); return Object.assign(tela, { aba: null, destroi: fecha, fala: { get n() { return k; }, get feito() { return feito; }, get rec() { return rec; } } });
}

// ——— conversa ———
function conversa(p, chave, trocados = false, escolhas = []) {
  const U = falaDe(p.ano, chave), C = U.conversa, t0 = Date.now(), est = { g: null }, falas = []; let i = 0, vez = 0, atual = null, morto = false, minhas = 0;
  const bar = barra(0), cont = h('span.cont'), chat = h('div.fl-chat', { 'aria-live': 'polite' }), op = h('div.fl-op'), mic = microfone({ clique: carrega }), bOuve = lado('ouvir', 'Ouvir', () => { if (atual) { vez++; leElementos([atual.el]); } }), bSalta = lado('seguir', 'Seguinte', () => { if (atual) { est.g?.larga(); disse(null, true); } }, '.fl-seg'), pe = h('footer.rodape.fl-r', h('div.meio', bOuve, mic, bSalta));
  const sair = () => { fecha(); vai('u/' + chave); }, tela = h('section.tela.leitor.fl-e', { dados: { disc: chave.split('/')[0] } }, cabeca(sair, bar, cont), modos('conversa', m => { fecha(); muda(tela, frases(p, chave, m === 'memoria')); }), h('div.fl-m.fl-con', chat, op), pe);
  const fecha = () => { morto = true; vez++; est.g?.larga(); cala(); calaGravado(); falas.forEach(f => larga(f.rec)); }, quem = C.quem !== p.avatar ? C.quem : C.quem === 'dragao' ? 'gato' : 'dragao', eles = [trocados ? p.avatar : quem, trocados ? quem : p.avatar], nomes = [trocados ? p.nome : C.nome, trocados ? C.nome : p.nome];
  // as reticências dão lugar ao nome de quem está a falar
  const texto = t => t.replace('…', p.nome), frase = ([w], cls = '') => h('span.fl-w' + cls, { lang: U.lg }, texto(w)), desce = () => { chat.scrollTo({ top: chat.scrollHeight, behavior: calmo() ? 'auto' : 'smooth' }); };
  const balao = (eu, o) => { const el = frase(o), b = h('div.fl-b' + (eu ? '.eu' : ''), avatar(eles[+eu], 'av'), h('div.fl-bal', h('small.fl-n', nomes[+eu]), el, h('small.fl-pt', texto(o[1])))); b.el = el; chat.append(b); if (!calmo()) b.animate([{ transform: 'translateY(14px) scale(.96)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'ease-out' }); requestAnimationFrame(desce); return b; };
  const TOM = trocados ? 1 : 1.18, prontos = () => { mic.poe(atual ? 'pronto' : 'inativo', !atual ? (C.l[i] && 'Escolhe') || '' : semMicro ? 'Já disse' : 'Gravar'); bOuve.disabled = bSalta.disabled = !atual; };

  async function passo() {
    if (morto) return; if (i >= C.l.length) return acaba(); const l = C.l[i], eu = l.eu !== trocados; atual = null; enche(op); bar.style.setProperty('--f', i / C.l.length); cont.textContent = `${i + 1}/${C.l.length}`;
    if (!eu) {
      mic.poe('inativo', 'Ouve'); bOuve.disabled = bSalta.disabled = true; const o = l.o[escolhas[i] || 0], b = balao(false, o), meu = ++vez; falas.push({ b, eu }); b.classList.add('on'); const t = Date.now(); await leElementos([b.el], null, 1, TOM); if (meu !== vez) return; await espera(Math.max(250, 900 - (Date.now() - t))); b.classList.remove('on'); if (meu !== vez) return; i++; return passo();
    }
    for (const o of l.o) aquece(texto(o[0]), U.lg); const seg = C.l[i + 1]; if (seg && seg.eu === trocados) aquece(texto(seg.o[escolhas[i + 1] || 0][0]), U.lg, TOM);
    const um = l.o.length === 1; enche(op, h('small.fl-q', um ? 'É a tua vez. Diz:' : 'É a tua vez. Escolhe e diz:'), h('div.fl-os', l.o.map((o, n) => { const el = frase(o), b = h('button.fl-o', { type: 'button', 'aria-pressed': 'false', onclick: () => { som('escolhe'); escolhe(n); } }, el, h('small', texto(o[1]))); return Object.assign(b, { el, o }); })));
    prontos(); requestAnimationFrame(desce); if (um) escolhe(0);
  }
  function escolhe(n) { const bs = [...op.querySelectorAll('.fl-o')]; bs.forEach((b, j) => { b.classList.toggle('on', j === n); b.setAttribute('aria-pressed', String(j === n)); }); est.g?.larga(); atual = bs[n]; escolhas[i] = n; prontos(); vez++; leElementos([atual.el]); }
  async function carrega() {
    if (est.g) return est.g.para(); if (!atual || mic.dataset.e === 'espera') return; vez++; if (semMicro) return disse(null); const meu = vez, r = await gravaCom(mic, est, atual.el.textContent); if (morto || meu !== vez) return larga(r);
    if (r?.sem) { if (!avisado) op.prepend(h('p.fl-nota', { html: md(SEM[r.sem]) })); avisado = true; return prontos(); } if (!r || !r.ouviu) { larga(r); if (r) { op.querySelector('.fl-nota')?.remove(); op.prepend(h('p.fl-nota', 'Não ouvi a tua voz. Tenta outra vez.')); } return prontos(); } disse(r);
  }
  async function disse(r, saltou) {
    vez++; cala(); const b = balao(true, atual.o), f = { b, eu: true, rec: r }; falas.push(f); if (!saltou) minhas++; if (r) { const o = ondas(r.barras), pl = h('button.fl-play', { type: 'button', 'aria-label': 'Ouvir a minha voz', onclick: () => ouve(f) }, ic('play')); b.lastChild.append(h('div.fl-voz', pl, o)); b.onda = o; }
    atual = null; enche(op); mic.poe('inativo', ''); i++; const meu = vez; await espera(450); if (meu === vez) passo();
  }
  async function ouve(f) { const meu = ++vez; cala(); await uma(f); return meu === vez; }
  async function uma(f) { f.b.classList.add('on'); f.b.scrollIntoView({ block: 'nearest', behavior: calmo() ? 'auto' : 'smooth' }); const r = await (f.rec ? toca(f.rec, f.b.onda.anda) : leElementos([f.b.el], null, 1, f.eu ? 1 : TOM)); f.b.classList.remove('on'); return r; }
  async function tudo() { const meu = ++vez; cala(); calaGravado(); for (const f of falas) { if (meu !== vez || await uma(f) === null || meu !== vez) return; await espera(220); } }
  function acaba() {
    bar.style.setProperty('--f', 1); const xp = registaConversa(p, chave); premeia(p); som('fim'); confetes(80); let bT; tela.classList.add('fl-fim');
    enche(op, h('div.fl-boa', h('h2', 'Conversa feita!'), h('p.sec', minhas ? (xp ? `Mais ${xp} pontos. Ouve-a agora do princípio ao fim.` : 'Ouve-a agora do princípio ao fim.') : 'Da próxima vez, experimenta dizer as tuas falas em voz alta.')));
    enche(pe, h('div.meio.fl-bts', bT = btn('Ouvir a conversa', () => tudo(), { i: 'play', cls: 'toda' }), btn('Trocar papéis', () => { fecha(); muda(tela, conversa(p, chave, !trocados, trocados ? [] : escolhas)); }, { i: 'rodar', cls: 'claro' }), btn('Acabar', sair, { cls: 'claro', i: 'visto' }))); requestAnimationFrame(desce); return bT;
  }
  const av = avisoVoz(p, U.lg, () => { fecha(); muda(tela, conversa(p, chave, trocados)); }); enche(chat, h('div.fl-cab', h('h2', C.t), h('p.sec', trocados ? `Agora falas por ${C.nome}.` : `${C.nome} fala contigo em ${U.lg === 'en' ? 'inglês' : 'francês'}.`)), av); setTimeout(passo, 350);
  return Object.assign(tela, { aba: null, destroi: () => { if (!morto) fecha(); }, conversa: { get i() { return i; }, get falas() { return falas; }, n: C.l.length } });
}
