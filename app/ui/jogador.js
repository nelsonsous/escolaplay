// Leitor de exercícios: o mesmo para treino, revisão, missão, contas, prova e teste.
// treino: duas tentativas, explicação e o que falhou volta no fim. prova: uma tentativa e correção só no fim.
import { h, md, mdJunto, mdBlocos, num, espera, calmo } from '../nucleo/util.js';
import { corrige, certaEmTexto } from '../nucleo/corrigir.js';
import { regista } from '../nucleo/aprender.js';
import { guarda } from '../nucleo/estado.js';
import { lingua, marca, fala, cala, temVoz, lgDe, leElementos } from '../nucleo/voz.js';
import { som } from '../nucleo/som.js';
import { btn, ic, img, pip, ouve, topo, barra, confetes, confirma, toast, frase, estrelas, avatar, folha } from './base.js';
import { monta, arruma, COM_FIGURA } from './exercicio.js';
import { visual } from './visuais.js';
import { encolhe, adianta } from './figura.js';
import { gesto, tiraGesto } from './gesto.js';
import { abreDuvida } from './duvida.js';
import { unidade } from '../../conteudo/plano.js';

export const DIZ = {
  3: { ok: ['Boa!', 'Isso mesmo!', 'Conseguiste!', 'Muito bem!', 'Certíssimo!'], outra: ['Ainda não. Tenta outra vez!', 'Quase! Vê com calma.', 'Não faz mal. Pensa mais um bocadinho.'], fim: ['Vamos ver como se faz.', 'Vê a explicação.', 'Esta era difícil. Olha:'], volta: 'Boa! Desta vez conseguiste.' },
  7: { ok: ['Certo.', 'Exato.', 'Isso mesmo.', 'Bem visto.', 'Correto.'], outra: ['Ainda não. Revê o raciocínio.', 'Não é isso. Tenta outra vez.', 'Falta um passo. Pensa de novo.'], fim: ['Vê onde está o truque.', 'A explicação:', 'Não era esta.'], volta: 'Certo, à segunda.' },
};
/** Texto para ler: parágrafos separados por linha em branco. Num bloco com várias linhas, versos e fichas ficam juntos; prosa e falas dão um parágrafo cada. */
export const paragrafos = t => t.split(/\n\s*\n/).flatMap(b => { const l = b.split('\n'); return l.length > 1 && l.reduce((s, x) => s + x.length, 0) / l.length > 40 ? l : [b]; });
export function textoLongo(t, disc) {
  const c = h('div.corpo', { html: paragrafos(t.corpo).map(b => `<p>${b.split('\n').map(md).join('<br>')}</p>`).join('') });
  const e = h('div.textao', { lang: lgDe(disc) === 'pt' ? null : lgDe(disc) }, h('div.linha', h('h3.cresce', t.titulo), ouve(() => [e.querySelector('h3'), c], 'Ouvir o texto')), c); return e;
}
/** Num «verdadeiro ou falso» com uma frase antes, a afirmação que se julga (a negrito) fica numa linha só dela. */
const duasLinhas = t => t.replace(/([.?!:»]) (\*\*[^*]+[.?!»]\*\*|\*\*[^*]+\*\*\.)$/, '$1\n$2').split('\n').map(mdJunto).join(' <br>');
const pergunta = (ex, disc) => { const q = h('div.q' + (/\p{L}{2}/u.test(ex.q) ? '' : '.curta'), { html: ex.tipo === 'vf' ? duasLinhas(ex.q) : mdJunto(ex.q) }); marca(q, disc); return q; };
/** No 3.º ano, quando não há imagem, é o Pip que faz a pergunta. */
const POSES = ['pensa', 'aponta', 'lupa', 'escreve', 'ola'];
let vez = 0;
const balao = (ex, q, b) => ex._pip ? h('div.pergunta.fala', pip(POSES[vez++ % POSES.length]), h('div.bal', b, q)) : h('div.pergunta', q, b);
/** Botão grande para os exercícios de ouvir. */
function audicao(ex, disc) {
  const l = ex.voz || lingua(ex.ouvir, disc), t = h('p.nota-ex', { hidden: true }), diz = r => { if (!temVoz(l)) { t.hidden = false; t.textContent = ex.ouvir; } fala(ex.ouvir, l, r); };
  return h('div.visual', { style: 'text-align:center' }, h('div.linha', { style: 'justify-content:center' }, btn('Ouvir', () => diz(1), { i: 'ouvir' }), btn('Devagar', () => diz(.6), { cls: 'claro peq' })), t);
}

/**
 * joga({ p, titulo, disc, lista, modo:'treino'|'prova', rapido, contexto, sair(), fim(res) }) devolve o ecrã.
 * Com infinito (de nucleo/infinito.js) em vez de lista, as perguntas não acabam: há uma paragem de dez em dez.
 * fim recebe { certas, total, xp, tempo, itens:[{ex, ok, r}] }.
 */
export function joga({ p, titulo, disc = 'mat', lista, modo = 'treino', rapido = false, infinito, sair, fim }) {
  const prova = modo === 'prova', fila = (infinito ? [infinito.proxima()] : lista).map(ex => ({ ex, volta: 0 })), itens = [], D = DIZ[p.ano], t0 = Date.now(); let i = 0, xp = 0, seguidas = 0, atual = null, tent = 0, preso = false, vivo = true;
  const bar = barra(0), cont = h('span.cont'), rol = h('div.palco-ex'), pe = h('footer.rodape'), tela = h('section.tela.leitor', { dados: { disc } }, topo({ voltar: sai, i: 'fechar', titulo: null, direita: null }), rol, pe), cab = tela.firstChild; cab.querySelector('.tit').replaceWith(bar); cab.append(cont);
  function sai() { if (!itens.length) return acaba(true); if (infinito) return acaba(); confirma('Queres parar aqui?', prova ? 'A prova fica por acabar e não conta.' : 'O que já fizeste fica guardado.', 'Parar', 'Continuar').then(s => s && acaba(true)); }
  function acaba(cedo) { vivo = false; cala(); tiraGesto(); removeEventListener('keydown', teclas); cedo ? sair() : fim({ certas: itens.filter(x => x.ok).length, total: itens.length, xp, tempo: Date.now() - t0, itens }); }
  function teclas(e) { if (document.querySelector('dialog[open]') || !vivo) return; if (e.key === 'Enter' && e.target.tagName !== 'INPUT') { const b = tela.querySelector('.fb .segue, .rodape .btn.principal:not(:disabled)'); if (b) { e.preventDefault(); b.click(); } } else if (!preso && !/INPUT|TEXTAREA/.test(e.target.tagName) && atual?.tecla?.(e)) e.preventDefault(); }
  if (lista) adianta(lista);
  rol.addEventListener('imagem', e => { // a figura ou as imagens das respostas não chegam: avisa e deixa passar à frente
    const resp = e.target.matches('.tx,.voc'), a = resp ? rol.querySelector('.av-r') : e.target.querySelector('.av-im'), salto = () => btn('Saltar esta pergunta', salta, { cls: 'peq' });
    a?.classList.add('av-p'); if (resp && !rol.querySelector('.tx.sem-im,.voc.sem-im')) a?.remove(); else if (e.detail > 1 && !preso) { if (!resp) a.append(salto()); else if (!a) atual.el.prepend(h('div.av-im.av-p.av-r.nao-ler', h('p', 'Faltam imagens. Vê se tens internet.'), salto())); }
    encolhe(rol, atual.figura); olha();
  });
  addEventListener('keydown', teclas); new ResizeObserver(() => { arruma(rol); encolhe(rol, atual?.figura); olha(); }).observe(rol); rol.addEventListener('scroll', olha, { passive: true });
  pe.addEventListener('click', e => { const b = pe.querySelector('.principal:disabled'); if (!b || b.hidden || preso || e.target.closest('button')) return; const r = b.getBoundingClientRect(); if (r.width && e.clientY > r.top - 6 && e.clientX > r.left) falta(); }); // o botão cinzento não recebe toques: recebe-os o rodapé, para dizer o que falta

  function mostra() {
    const { ex, volta } = fila[i], d = ex.disc || (ex.unid ? ex.unid.split('/')[0] : disc); tent = 0; preso = false; tela.ex = ex; tela.dataset.disc = d; bar.style.setProperty('--f', infinito ? i % 10 / 10 : i / fila.length); infinito ? cont.replaceChildren(ic('chama'), String(infinito.serie)) : cont.textContent = `${i + 1}/${fila.length}`; tela.classList.toggle('com-texto', !!ex.textoLer);
    const figura = ex.visual && !COM_FIGURA.includes(ex.tipo) ? visual(ex.visual) : null; ex._pip = p.ano === 3 && !rapido && !ex.visual && !ex.textoLer && !ex.ouvir && !/relogio|reta|pinta/.test(ex.tipo);
    atual = monta(ex, { disc: d, ano: p.ano, mudou: () => { const b = pe.querySelector('.principal'); if (b) b.disabled = !atual.completo(); olha(); }, pronto: () => atual.completo() && verifica() }); atual.figura = figura;
    const q = pergunta(ex, d), le = () => [q, ex.tipo === 'vf' || infinito && ex.tipo === 'mc' ? null : atual.el.querySelector('.ops, .fichas, .pares, .lacuna')].filter(Boolean), meio = h('div.meio', ex.textoLer ? textoLongo(ex.textoLer, d) : null, h('div', volta ? h('span.selo', { style: 'margin-bottom:10px' }, ic('repetir'), 'Outra vez') : null, balao(ex, q, ouve(le, 'Ouvir a pergunta')), ex.ouvir ? audicao(ex, d) : null, figura, atual.el));
    meio.classList.add('entra-ex'); rol.replaceChildren(meio); rol.scrollTop = 0; tiraGesto(); rodape(ex); arruma(rol); encolhe(rol, figura); olha(); atual.como?.addEventListener('click', () => { som('toque'); leElementos([atual.como.lastChild]); mostraGesto(); }); let tocou = false; rol.addEventListener('pointerdown', () => { tocou = true; }, { once: true });
    if (p.ano === 3 && !rapido && !p.gestos?.[ex.tipo]) { const este = atual; espera(700).then(() => { if (!vivo || tocou || preso || atual !== este || document.querySelector('dialog[open]')) return; if (gesto(rol, atual.el, ex.tipo)) { (p.gestos ||= {})[ex.tipo] = 1; guarda(); } }); } // da primeira vez que aparece um tipo de exercício, a mão mostra como se responde
  }
  const zona = () => [rol.getBoundingClientRect(), atual.el.getBoundingClientRect(), (atual.como?.nextElementSibling || atual.el).getBoundingClientRect()], rola = top => rol.scrollBy({ top, behavior: calmo() ? 'auto' : 'smooth' }), mostraGesto = () => gesto(rol, atual.el, fila[i].ex.tipo);
  const aPergunta = () => fila[i].ex.textoLer ? rol.querySelector('.pergunta').getBoundingClientRect().top - rol.getBoundingClientRect().top - 8 : 0; // quanto falta descer até à pergunta, quando há um texto antes dela
  /** Leva à zona de resposta. Se antes da pergunta houver um texto, para primeiro na pergunta. */
  function vaiResponder() { const [R, z] = zona(), q = aPergunta(); rola(Math.min(z.bottom - R.bottom + 14, q > 24 ? q : z.top - R.top - 8)); }
  /** Vê-se onde responder? Se não, o botão grande leva lá; se só se vê uma parte, uma seta diz que há mais em baixo. */
  function olha() {
    const v = pe.querySelector('.principal'), ir = pe.querySelector('.ir'); if (!ir || preso || document.documentElement.classList.contains('teclado')) return; const [R, z, w] = zona(), longe = !atual.completo() && z.bottom > R.bottom + 8 && w.top > R.bottom - Math.min(70, w.height * .6);
    ir.hidden = !longe; v.hidden = longe; if (longe) ir.firstChild.textContent = aPergunta() > 24 ? 'Ir para a pergunta' : 'Ir responder'; pe.querySelector('.desce').hidden = longe || z.bottom < R.bottom + 24;
  }
  /** O que falta para poder verificar: diz, leva lá e mostra o gesto. */
  function falta() { som('quase'); toast(atual.falta(), 'tocar'); const [R, z] = zona(); if (z.bottom > R.bottom + 8 || z.top < R.top) vaiResponder(); const este = atual, s = atual.el.querySelector('.visor') || atual.como?.nextElementSibling || atual.el; s.classList.remove('chama'); void s.offsetWidth; s.classList.add('chama'); espera(420).then(() => vivo && atual === este && !preso && mostraGesto()); }
  function rodape(ex) {
    const v = btn(prova ? 'Responder' : 'Verificar', verifica, { cls: 'principal' }), ir = btn('Ir responder', vaiResponder, { i: 'desce', depois: true, cls: 'ir' }); v.disabled = !atual.completo(); ir.hidden = true;
    pe.replaceChildren(h('div.meio', ex.dica && !prova ? btn('Dica', () => { som('escolhe'); mostraDica(p, ex, tela.dataset.disc); }, { i: 'dica', cls: 'claro dica dv-b' }) : !prova && temDuvidas(p, ex) ? btn('Dúvida', () => { som('toque'); explicaMelhor(p, ex); }, { i: 'duvida', cls: 'claro dica dv-b' }) : null, ir, v), h('button.desce', { type: 'button', hidden: true, 'aria-label': 'Ver o resto, em baixo', onclick: () => { som('toque'); const [R, z] = zona(); rola(Math.min(z.bottom - R.bottom + 14, R.height * .8)); } }, ic('baixo'))); pe.hidden = false; tela.querySelector('.fb')?.remove(); olha();
  }
  function verifica() {
    if (preso || !atual.completo()) return; tiraGesto(); const { ex, volta } = fila[i], r = atual.resposta(), c = corrige(ex, r); cala(); tent++;
    if (prova) { itens.push({ ex, ok: c.ok, r }); xp += regista(p, ex, c.ok, 1); som('solta'); return seguinte(); }
    const ultima = c.ok || atual.umaVez || tent >= (c.nota === 'acento' ? 3 : 2); preso = ultima; atual.mostra(c, ultima); if (ultima) atual.figura?.fig?.revela();
    if (ultima) {
      const g = regista(p, ex, c.ok, volta ? 2 : tent); xp += g; if (!volta) itens.push({ ex, ok: c.ok && tent === 1, r }); if (!c.ok && volta < 1 && !infinito) fila.push({ ex, volta: volta + 1 }); const sobe = infinito?.anota(ex, c.ok && tent === 1); if (infinito) cont.lastChild.textContent = infinito.serie;
      seguidas = c.ok && tent === 1 ? seguidas + 1 : 0; som(c.ok ? 'certo' : 'errado'); if (sobe) toast(p.ano === 3 ? 'Agora vêm perguntas um pouco mais difíceis!' : `Subiste ao nível ${sobe} de 3.`, 'cresce'); else if (c.ok && seguidas && seguidas % 5 === 0) { confetes(50, .5); toast(`${seguidas} seguidas!`, 'chama'); }
      if (rapido && c.ok) { pe.replaceChildren(h('div.meio', h('div.btn.toda', { style: 'background:var(--bom);box-shadow:0 5px 0 #0A5A35' }, ic('certo'), `Certo! +${g}`))); return espera(750).then(() => vivo && seguinte()); }
      return retorno(c.ok ? 'ok' : 'mal', c.ok ? (tent > 1 || volta ? D.volta : frase('ok', D.ok)) : frase('fim', D.fim), ex.porque, 'Continuar', seguinte, c.ok ? null : certaEmTexto(ex, num, lgDe(tela.dataset.disc)), c.ok ? `+${g}` : null);
    }
    som('quase'); seguidas = 0;
    retorno('quase', c.nota === 'acento' ? 'Quase! Vê os acentos.' : frase('outra', D.outra), c.nota === 'acento' ? 'As letras estão certas. Falta um acento ou a cedilha.' : ex.dica || ESTRATEGIA[ex.tipo], 'Tentar outra vez', () => { rodape(ex); pe.querySelector('.principal').disabled = !atual.completo(); });
  }
  const ESTRATEGIA = { mc: 'Lê a pergunta outra vez e exclui a que não pode ser.', multi: 'Vê cada opção sozinha: é verdade ou não?', num: 'Refaz a conta com calma, passo a passo.', escreve: 'Diz a palavra em voz alta, devagar.', lacunas: 'Lê a frase toda com a palavra no lugar. Faz sentido?', ordena: 'O que ficou certo já está no lugar. Procura o que vem a seguir.', pares: 'Os pares certos ficaram. Junta os que faltam.', grupos: 'O que ficou certo já está arrumado. Pensa nos que faltam.', pinta: 'Conta as partes todas e depois as que deves pintar.', reta: 'Vê quanto vale cada tracinho da reta.', relogio: 'O ponteiro curto diz as horas. O comprido diz os minutos.', toca: 'Lê a pergunta outra vez e segue a figura com o dedo, parte a parte.', legenda: 'Os nomes certos já ficaram no lugar. Vê os que faltam.' };
  function retorno(tipo, tit, porque, bt, faz, certa, mais) {
    const pq = h('div.pq', { html: mdBlocos(porque || '') }), d = tela.dataset.disc; marca(pq, d); const ce = certa ? h('div.cert', { html: 'Resposta: ' + mdBlocos(certa).replace(/^<p>|<\/p>$/g, '') }) : null; if (ce) marca(ce, d); const t = h('div.tit', tit);
    const f = h('div.fb.' + tipo, { role: 'status' }, h('div.meio', h('div.cab', p.ano === 3 ? pip({ ok: 'feliz', mal: 'le', quase: 'pensa' }[tipo]) : ic({ ok: 'certo', mal: 'info', quase: 'quase' }[tipo]), h('div.tt', t, mais ? h('span.selo', { style: 'background:rgba(255,255,255,.8)' }, ic('raio'), mais) : null), porque ? ouve(() => [t, ce, pq]) : null), ce, pq, tipo === 'mal' && temDuvidas(p, fila[i].ex) ? h('div.linha.dv-e', btn('Explica melhor', () => explicaMelhor(p, fila[i].ex), { i: 'duvida', cls: 'claro' }), btn(bt, faz, { cls: 'segue' })) : btn(bt, faz, { cls: 'segue' }))); pe.hidden = true; tela.append(f);
    requestAnimationFrame(() => { const alvo = atual.el.querySelector('.mal, .era, .ok') || atual.el; alvo.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
  }
  /** De dez em dez perguntas, o treino infinito pergunta se chega. */
  function paragem() {
    const l = itens.slice(-10), n = l.filter(x => x.ok).length; preso = true; bar.style.setProperty('--f', 1); som('fim');
    rol.replaceChildren(h('div.meio.pilha2.paragem', p.ano === 3 ? pip(n > 5 ? 'feliz' : 'ola', 'pip-g') : anel(n / 10), h('h1', `${i} perguntas feitas`), h('div.dez', { role: 'img', 'aria-label': `Nas últimas dez, ${n} certas à primeira` }, l.map(x => h('span' + (x.ok ? '.ok' : ''), x.ok ? ic('visto') : null))),
      h('div.placar.tres', placa(`${n}/10`, 'à primeira', 'certo'), placa(num(infinito.melhor), 'seguidas', 'chama'), placa(`${infinito.fase} de 3`, 'nível', 'cresce')), h('p.sec', 'Queres mais dez?'))); rol.scrollTop = 0;
    pe.hidden = false; pe.replaceChildren(h('div.meio', btn('Já chega', () => acaba(), { cls: 'claro' }), btn('Mais dez', () => { fila.push({ ex: infinito.proxima(), volta: 0 }); mostra(); }, { cls: 'principal' })));
  }
  /** A figura não chegou: a pergunta passa para o fim. Se nessa altura ainda faltar, fica para outro dia. */
  function salta() {
    if (preso) return; cala(); const [x] = fila.splice(i, 1); if (infinito) fila.push({ ex: infinito.proxima(), volta: 0 }); else if (!x.adiada && i < fila.length) { x.adiada = true; fila.push(x); }
    if (i < fila.length) mostra(); else acaba(!itens.length);
  }
  function seguinte() { i++; tela.querySelector('.fb')?.remove(); if (infinito) { if (i % 10 === 0) return paragem(); fila.push({ ex: infinito.proxima(), volta: 0 }); } if (i < fila.length) mostra(); else { bar.style.setProperty('--f', 1); acaba(); } }
  mostra(); return tela;
}

/** A dica, com voz, e o caminho para as dúvidas do tema. */
function mostraDica(p, ex, disc) {
  const t = h('p.cresce', { html: md(ex.dica), style: 'font-size:1.1rem' }); marca(t, disc);
  folha('Uma dica', fecha => [h('div.linha', p.ano === 3 ? pip('pensa', 'pip-d') : null, t, ouve(() => [t], 'Ouvir a dica')), temDuvidas(p, ex) ? h('button.lig.dv-r', { type: 'button', onclick: () => { som('toque'); fecha(); explicaMelhor(p, ex); } }, ic('duvida'), 'Tenho uma dúvida') : null]).el.dataset.disc = disc;
}
const daUnid = ex => ex.unid || ex.inf || '', temDuvidas = (p, ex) => { const [d, u] = daUnid(ex).split('/'); return !!u && !!unidade(p.ano, d, u); }, explicaMelhor = (p, ex) => abreDuvida(p, { unid: daUnid(ex), texto: [ex.q, ex.frase, ex.porque].filter(Boolean).join(' ') });
/** Ecrã final. res vem de fim(); botoes: [[texto, função, opções]]. */
export function resultado({ p, disc, titulo, sub, res, estrela, botoes, prova, extra }) {
  const f = res.total ? res.certas / res.total : 0, pose = f >= .8 ? 'taca' : f >= .5 ? 'feliz' : 'le', min = Math.max(1, Math.round(res.tempo / 60000)); setTimeout(() => { som(f >= .5 ? 'fim' : 'solta'); if (f >= .6) confetes(f >= .9 ? 140 : 80); }, 350);
  const falhas = res.itens.filter(x => !x.ok), rev = falhas.length ? h('div.pilha', h('h2', prova ? 'O que falta afinar' : 'Para rever'), falhas.map(({ ex }) => { const pq = h('div.sec', { html: mdBlocos(ex.porque), style: 'margin-top:6px' }), c = h('div.cart', h('b', { html: md(ex.q) }), h('div.linha', { style: 'margin-top:8px;color:var(--bom);font-weight:700;align-items:flex-start' }, ic('certo'), h('span.cresce', { html: md(certaEmTexto(ex, num, lgDe(disc))).replace(/\n/g, '<br>') })), pq, temDuvidas(p, ex) ? h('button.lig', { type: 'button', style: 'margin:4px 0 -8px -10px', onclick: () => { som('toque'); explicaMelhor(p, ex); } }, ic('duvida'), 'Explica melhor') : null); marca(c, disc); return c; })) : null;
  return h('section.tela', { dados: { disc } }, h('div.rola', { style: 'padding-top:calc(26px + var(--ct))' }, h('div.meio.pilha2', h('div', { style: 'text-align:center' }, p.ano === 3 ? img(`media/personagens/pip-${pose}.webp`, '', { loading: 'eager', style: 'width:190px;margin:0 auto 4px', class: 'flutua' }) : anel(f), h('h1', titulo), sub ? h('p.sec', { html: md(sub), style: 'margin-top:6px' }) : null, estrela != null ? h('div', { style: 'font-size:2.1rem;margin-top:10px' }, estrelas(estrela)) : null), extra || null, h('div.placar.tres', placa(`${res.certas}/${res.total}`, prova ? 'certas' : 'à primeira', 'certo'), placa('+' + res.xp, 'pontos', 'raio'), placa(min + ' min', 'de estudo', 'relogio')), h('div.pilha', botoes.map(([t, f, o]) => btn(t, f, { cls: 'toda', ...o, ...(o?.cls ? { cls: 'toda ' + o.cls } : {}) }))), rev)));
}
const placa = (n, t, i) => h('div.placa', ic(i), h('b', n), h('small', t));
export function anel(f, texto) {
  const r = 62, c = 2 * Math.PI * r, e = h('div.anel', { html: `<svg viewBox="0 0 150 150" role="img" aria-label="${Math.round(f * 100)} por cento"><circle cx="75" cy="75" r="${r}" fill="none" stroke="var(--linha)" stroke-width="15"/><circle cx="75" cy="75" r="${r}" fill="none" stroke="var(--cor)" stroke-width="15" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c}" transform="rotate(-90 75 75)" style="transition:stroke-dashoffset 1.1s cubic-bezier(.2,.9,.3,1)"/><text x="75" y="84" text-anchor="middle" font-size="30" font-weight="800" fill="currentColor">${texto || Math.round(f * 100) + '%'}</text></svg>` }); requestAnimationFrame(() => requestAnimationFrame(() => { e.querySelectorAll('circle')[1].style.strokeDashoffset = c * (1 - f); })); return e;
}
