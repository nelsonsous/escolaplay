// Leitor de lições: um cartão de cada vez, com voz que acende as palavras e exemplos passo a passo.
import { h, md, mdBlocos, num, baralha } from '../nucleo/util.js';
import { marca, cala } from '../nucleo/voz.js';
import { som } from '../nucleo/som.js';
import { guarda, unid } from '../nucleo/estado.js';
import { btn, ic, pip, ouve, topo, barra, frase, toast } from './base.js';
import { visual } from './visuais.js';
import { adianta } from './figura.js';
import { abreDuvida } from './duvida.js';
import { daUnidade } from '../nucleo/duvidas.js';
import { texto, soLetras, COMO } from './exercicio.js';
import { ehImagem } from './figura-base.js';

const ROT = { exemplo: ['lapis', 'Exemplo'], compara: ['c_balanca', 'Não confundas'], truque: ['dica', 'Truque'], erro: ['quase', 'Cuidado com este erro'], verifica: ['alvo', 'Verifica'], explora: ['cubo', 'Vai ver em 3D'], tabela: ['c_grelha', 'Bem arrumado'] };

/** licao({ p, U, sair, fim, lab }) devolve o ecrã; guarda o cartão onde ficou. */
export function licao({ p, U, sair, fim, lab }) {
  const L = U.licao, G = unid(p, U.chave); adianta(L); let i = Math.min(G.lic ? 0 : G.pos || 0, L.length - 1), seg = null, D = [];
  const bar = barra(0), rol = h('div.palco-ex'), pe = h('footer.rodape'), tela = h('section.tela.leitor', { dados: { disc: U.disc } }, topo({ voltar: () => { cala(); sair(); }, i: 'fechar' }), rol, pe); tela.querySelector('.tit').replaceWith(bar); const cont = h('span.cont'); tela.firstChild.append(cont);
  const vai = n => { cala(); if (n >= L.length) { G.pos = 0; const nova = !G.lic; G.lic = 1; guarda(); return fim(nova); } i = Math.max(0, n); G.pos = i; guarda(); mostra(n); };

  function mostra() {
    const c = L[i], el = h('article.cl.' + c.t), ler = () => [el]; bar.style.setProperty('--f', (i + 1) / L.length); cont.textContent = `${i + 1}/${L.length}`; seg = null; let pronto = true;
    const cab = t => h('div', ROT[c.t] ? h('span.rot', ic(ROT[c.t][0]), ROT[c.t][1]) : null, h('div.cab', h('h2', { html: md(t) }), ouve(ler))), corpo = t => h('div.corpo', { html: mdBlocos(t) }), vis = () => c.visual ? visual(c.visual, { licao: c.t !== 'verifica' }) : null;
    if (c.t === 'texto' || c.t === 'truque' || c.t === 'erro') el.append(...[cab(c.titulo), corpo(c.corpo), vis()].filter(Boolean));
    else if (c.t === 'explora') { el.append(cab(c.titulo), corpo(c.corpo)); if (lab) el.append(h('div.nao-ler', { style: 'margin-top:16px' }, btn('Abrir o laboratório', () => { cala(); lab(); }, { i: 'cubo', cls: 'claro toda' }))); }
    else if (c.t === 'compara') el.append(cab(c.titulo), vis() || '', h('div.duo', [c.a, c.b].map((x, k) => h('div', { style: { '--c': `var(--k${k + 1})` } }, h('h3', { html: md(x.titulo) }), h('div.corpo', { html: mdBlocos(x.corpo), style: 'margin-top:6px' })))));
    else if (c.t === 'tabela') el.append(cab(c.titulo), vis() || '', h('div', { style: 'margin-top:14px' }, visual({ v: 'tabela', cab: c.cab, linhas: c.linhas })));
    else if (c.t === 'exemplo') {
      const ol = h('ol.passos'); let k = 0; pronto = false; el.append(...[cab(c.titulo), vis(), ol].filter(Boolean));
      const passo = () => { const li = h('li', h('span.n.nao-ler', ++k), h('div.tx', { html: mdBlocos(c.passos[k - 1]) })); marca(li, U.disc); ol.append(li); if (k > 1) li.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); if (k >= c.passos.length) { seg = null; rodape(true); } }; passo(); seg = () => { som('solta'); passo(); }; if (k >= c.passos.length) seg = null; pronto = !seg;
    } else if (c.t === 'verifica') {
      pronto = false; const q = h('h2', { html: md(c.q) }), idx = c.ops.every(o => !/[a-zà-ú]{3}/i.test(o)) ? c.ops.map((_, k) => k) : baralha(c.ops.map((_, k) => k)), out = h('div', { 'aria-live': 'polite' });
      const bs = idx.map((k, n) => { return h('button.op', { type: 'button', onclick: e => { const b = e.currentTarget, ok = k === c.certa; b.classList.add(ok ? 'ok' : 'mal'); b.disabled = true; som(ok ? 'certo' : 'quase'); if (!ok) { b.classList.add('treme'); return; } bs.forEach(x => { x.disabled = true; if (x !== b) x.classList.add('apagada'); }); el.querySelector('.v-fig')?.fig?.revela(); const pq = h('div.corpo', { html: mdBlocos(c.porque) }); marca(pq, U.disc); out.append(h('div.linha', { style: 'margin-top:16px;align-items:flex-start' }, p.ano === 3 ? pip('feliz', 'pip-m') : ic('certo'), pq)); rodape(true); out.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }, h('span.let.nao-ler', soLetras(c.ops) ? null : 'ABCD'[n]), texto(c.ops[k], U.disc)); });
      el.append(...[h('span.rot', ic('alvo'), 'Verifica'), h('div.cab', q, ouve(ler)), vis(), h('p.instr.nao-ler', { style: 'margin-top:16px' }, ic('tocar'), h('span', { html: md(COMO.mc(c)) })), h('div.ops' + (c.ops.every(ehImagem) ? '.quadros' : soLetras(c.ops) ? '.de-letras' : ''), bs), out].filter(Boolean));
    }
    marca(el, U.disc); rol.replaceChildren(h('div.meio', el, doCartao())); rol.scrollTop = 0; rodape(pronto);
  }
  // as dúvidas mais comuns: as deste cartão por baixo dele, e todas no botão «Dúvida»
  const duvida = x => abreDuvida(p, { unid: U.chave, cartao: i, x, sair: true });
  function doCartao() {
    const l = D.filter(x => x.c?.includes(i + 1)).slice(0, 2); return l.length ? h('div.dv-a', h('p', p.ano === 3 ? 'Ficaste com esta dúvida?' : 'Dúvidas que costumam aparecer'), l.map(x => { const t = h('span.cresce', { html: md(x.q) }); marca(t, U.disc); return h('button', { type: 'button', onclick: () => { som('toque'); duvida(x); } }, ic('duvida'), t); })) : null;
  }
  daUnidade(p.ano, U.chave).then(l => { D = l; const a = doCartao(), m = rol.querySelector('.meio'); if (a && m && !m.querySelector('.dv-a')) m.append(a); }).catch(() => {});
  function rodape(pronto) {
    const ult = i === L.length - 1, b = seg ? btn('Passo seguinte', () => seg?.(), { i: 'baixo', depois: true, cls: 'principal' }) : btn(ult ? 'Acabei a lição' : 'Continuar', () => vai(i + 1), { i: ult ? 'visto' : 'seguir', depois: true, cls: 'principal' }); b.disabled = !pronto && !seg;
    const a = i ? h('button.ic', { type: 'button', 'aria-label': 'Cartão anterior', onclick: () => { som('toque'); vai(i - 1); } }, ic('voltar')) : null; pe.replaceChildren(h('div.meio', a, h('button.btn.claro.dica.dv-b', { type: 'button', 'aria-label': 'Tenho uma dúvida', onclick: () => { som('toque'); duvida(); } }, ic('duvida'), h('span', 'Dúvida')), b));
  }
  pe.addEventListener('click', e => { const o = rol.querySelector('.ops'); if (e.target.closest('button') || !pe.querySelector('.principal:disabled') || !o) return; som('quase'); toast('Responde primeiro à pergunta.', 'tocar'); o.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); o.classList.remove('chama'); void o.offsetWidth; o.classList.add('chama'); }); // o botão cinzento diz porque está parado
  // passar o dedo para o lado muda de cartão
  let x0 = null, y0 = 0; rol.addEventListener('pointerdown', e => { x0 = e.target.closest('.tab-rola, button') ? null : e.clientX; y0 = e.clientY; }); rol.addEventListener('pointerup', e => { if (x0 == null) return; const d = e.clientX - x0; if (Math.abs(d) > 70 && Math.abs(e.clientY - y0) < 50) { if (d > 0 && i) vai(i - 1); else if (d < 0 && !pe.querySelector('.principal').disabled && !seg) vai(i + 1); } x0 = null; });
  mostra(); return tela;
}
