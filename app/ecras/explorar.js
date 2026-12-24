// Explorar: galeria de laboratórios 3D e vídeos, o contentor dos laboratórios e o leitor de vídeo.
import { h, md, plural, espera, hoje, enche } from '../nucleo/util.js';
import { perfil, unid, guarda, ganha } from '../nucleo/estado.js';
import { todasUnidades, unidade, DISCIPLINAS } from '../../conteudo/plano.js';
import { leElementos, aquece, cala } from '../nucleo/voz.js';
import { som } from '../nucleo/som.js';
import { btn, ic, img, pip, vai, topo, redondo, chip, barra, ouve, confetes, toast } from '../ui/base.js';
import { grafico } from '../ui/grafico.js';
import { capaDe, nomeDisc } from './mapa.js';
import { acabou } from './estudo.js';

let filtro = 'tudo';
export function explorar() {
  const p = perfil(), us = todasUnidades(p.ano), L = us.flatMap(u => [u.lab && { k: 'lab', u }, u.video && { k: 'video', u }]).filter(Boolean), corpo = h('div.meio.largo.pilha'), D = DISCIPLINAS(p.ano).filter(d => L.some(x => x.u.disc === d.id));
  const visto = x => { const g = p.unid[x.u.disc + '/' + x.u.id] || {}; return x.k === 'lab' ? !!g.lab?.length : !!g.vid; };
  const desenha = () => enche(corpo, h('div.fita', [['tudo', 'Tudo', 'explorarc'], ['lab', 'Laboratórios', 'cubo'], ['video', 'Vídeos', 'video'], ...D.map(d => [d.id, d.nome, d.id])].map(([k, t, i]) => chip(t, filtro === k, () => { filtro = k; desenha(); }, i))),
    h('div.grelha', L.filter(x => filtro === 'tudo' || x.k === filtro || x.u.disc === filtro).map(x => h('button.capa', { type: 'button', dados: { disc: x.u.disc }, onclick: () => { som('toque'); vai(`${x.k}/${x.u.disc}/${x.u.id}`); } }, h('div.im', img(x.k === 'video' ? `media/videos/${x.u.video}.webp` : capaDe(p.ano, x.u.disc + '/' + x.u.id), '', { onerror: e => { e.target.onerror = null; e.target.src = capaDe(p.ano, x.u.disc + '/' + x.u.id); } }), h('span.canto', ic(x.k === 'lab' ? 'cubo' : 'video'), x.k === 'lab' ? '3D' : 'Vídeo'), x.k === 'video' ? h('span.toca', ic('play')) : null), h('div.tx', h('b', x.u.titulo), h('small.sec', visto(x) ? 'Já exploraste' : nomeDisc(p.ano, x.u.disc)))))));
  desenha(); return Object.assign(h('section.tela', topo({ titulo: 'Explorar' }), h('div.rola', corpo)), { aba: 'explorar' });
}

// ——— contentor dos laboratórios ———
/** Comandos que cada laboratório pode pedir. */
function comandos(sitio) {
  const u = {
    sitio,
    botoes(l) { const r = h('div.cmd-l', l.map(b => { const e = h('button.chip' + (b.on ? '.on' : ''), { type: 'button', onclick: () => { som('toque'); b.f(e); } }, b.i ? ic(b.i) : null, b.t ? h('span', { html: md(b.t) }) : null); if (!b.t && b.rot) e.setAttribute('aria-label', b.rot); return e; })); sitio.append(r); r.lista = [...r.children]; return r; },
    escolha({ t, ops, valor, f }) { const bs = ops.map(([id, tx, i]) => { const e = h('button', { type: 'button', 'aria-pressed': String(id === valor), onclick: () => { som('escolhe'); r.poe(id); f(id); } }, i ? ic(i) : null, tx != null ? h('span', { html: md(String(tx)) }) : null); e.i = id; return e; }), r = h('div.cmd-e', { role: 'group', 'aria-label': t || '' }, t ? h('small', t) : null, h('div.seg', bs)); r.poe = id => bs.forEach(b => { b.classList.toggle('on', b.i === id); b.setAttribute('aria-pressed', String(b.i === id)); }); r.poe(valor); sitio.append(r); return r; },
    regua({ t, min, max, passo = 1, valor, f, fmt = x => x }) { const o = h('output'), i = h('input', { type: 'range', min, max, step: passo, 'aria-label': t, oninput: () => { o.innerHTML = md(String(fmt(+i.value))); i.style.setProperty('--p', (i.value - min) / (max - min)); f(+i.value); } }); i.value = valor; o.innerHTML = md(String(fmt(valor))); i.style.setProperty('--p', (valor - min) / (max - min)); const r = h('label.cmd-r', h('span', { html: md(t) }), i, o); r.poe = v => { i.value = v; o.innerHTML = md(String(fmt(v))); i.style.setProperty('--p', (v - min) / (max - min)); }; sitio.append(r); return r; },
    info(t = '') { const x0 = h('span', { html: md(t) }), e = h('div.cmd-i', { 'aria-live': 'off' }, x0); e.poe = x => { const n = md(x); if (e._n !== n) { e._n = n; x0.innerHTML = n; } }; sitio.append(e); return e; },
    /** Gráfico ao vivo no painel (ver ui/grafico.js). */
    grafico(o) { const g = grafico(o); sitio.append(g.el); return g; },
    limpa() { enche(sitio); },
  }; return u;
}

export async function ecraLab(d, id) {
  const p = perfil(), u = unidade(p.ano, d, id), c = d + '/' + id; if (!u?.lab) return explorar();
  const caixa = h('div.desafio'), cmd = h('div.cmd'), lista = h('ol'), achados = h('div.achados', { hidden: true }, h('div.linha', h('b.cresce', 'O que já descobriste'), ouve(() => [...lista.children], 'Ouvir o que já descobriste')), lista), sobre = h('div.lab-sobre'), carr = h('div.carrega', h('div.roda'), h('b', 'A montar o laboratório…')), tela = h('section.tela.lab', { dados: { disc: d } }, topo({ voltar: sai, titulo: u.titulo, direita: redondo('mais', 'Encolher o painel', e => { tela.classList.toggle('curto'); }, 'encolhe') }), h('div.lab-meio', sobre, carr), h('div.lab-pe', caixa, cmd, achados));
  let L = null, k = 0, fim = false, t = 0, morto = false, trava = false, P = null; const feitos = new Set(); enche(tela.querySelector('.encolhe'), ic('baixo'));
  function sai() { vai('u/' + c); }
  const mostra = () => {
    const D = L.desafios, x = D[k]; if (!x) return; const q = h('p', { html: md(x.texto) }); enche(caixa, h('div.linha', { style: 'align-items:flex-start;gap:10px' }, h('span.num-d', `${k + 1}/${D.length}`), q, ouve(() => [q])), x.pergunta ? h('div.cmd-l', x.ops.map((o, i) => h('button.chip', { type: 'button', onclick: e => { if (i === x.certa) { e.currentTarget.classList.add('certa'); passa(x); } else { e.currentTarget.classList.add('errada', 'treme'); som('quase'); } } }, h('span', { html: md(o) })))) : null); q.style.flex = 1;
  };
  async function passa(x) {
    if (trava) return; trava = true; feitos.add(k); som('certo'); x.aofim?.(); const q = h('p', { html: md(x.depois || 'Conseguiste!') }); q.style.flex = 1; const ult = k === L.desafios.length - 1; caixa.classList.add('feito'); enche(caixa, h('div.linha', { style: 'align-items:flex-start;gap:10px' }, h('span.num-d', ic('visto')), q, ouve(() => [q])), btn(ult ? 'Terminar' : 'Próximo desafio', () => { cala(); caixa.classList.remove('feito'); trava = false; k++; if (x.depois) { lista.append(h('li', { html: md(x.depois) })); achados.hidden = false; } if (k < L.desafios.length) { L.desafios[k].prepara?.(); mostra(); } else acaba(); }, { i: ult ? 'visto' : 'seguir', depois: true, cls: 'peq' }));
  }
  function acaba() {
    const G = unid(p, c), nova = !G.lab?.length; G.lab = [...new Set([...(G.lab || []), ...feitos])]; if (nova) ganha(p, 30); guarda(); confetes(90); som('fim'); fim = true; tela.classList.remove('curto'); tela.classList.add('lab-fim');
    enche(caixa, h('div.linha', p.ano === 3 ? pip('feliz', 'pip-m') : ic('trofeu'), h('div.cresce', h('b', 'Laboratório concluído!'), h('br'), h('small.sec', nova ? '+30 pontos. Podes continuar a mexer.' : 'Podes continuar a mexer.'))), h('div.cmd-l', { style: 'margin-top:10px' }, acabou('lab', c).map(([t, f, o]) => btn(t, f, { ...o, cls: ('peq ' + (o?.cls || '')).trim() }))));
  }
  tela.destroi = () => { morto = true; clearInterval(t); cala(); try { L?.destruir?.(); } catch (e) { console.error(e); } P?.fecha(); };
  (async () => {
    try {
      const [{ abrePalco }, m] = await Promise.all([import('../tres/palco.js'), import(`../labs/${u.lab}.js`)]); if (morto) return;
      P = await abrePalco(tela.querySelector('.lab-meio'), sobre); if (morto) return P.fecha();
      L = await m.default.criar(P, comandos(cmd), { ano: p.ano, disc: d, unidade: id }); if (morto) { L.destruir?.(); return P.fecha(); } P.comeca(); carr.remove(); tela.P3 = P; L.desafios[0]?.prepara?.(); mostra(); tela.dataset.pronto = 1; tela.laboratorio = L;
      t = setInterval(() => { const x = L.desafios[k]; if (x && !trava && !fim && !x.pergunta && x.feito?.()) passa(x); }, 200);
    } catch (e) { console.error(e); enche(carr, p.ano === 3 ? pip('triste', 'pip-g') : ic('aviso'), h('b', 'Este laboratório não abriu.'), h('p.sec', 'O 3D pode estar desligado neste aparelho. Fecha a app, abre-a outra vez e tenta de novo.'), btn('Voltar', sai, { cls: 'claro' })); tela.dataset.erro = String(e.message || e); }
  })();
  return Object.assign(tela, { aba: null, palco: true });
}

// ——— vídeo com legendas lidas em voz alta ———
export async function ecraVideo(d, id) {
  const p = perfil(), u = unidade(p.ano, d, id), c = d + '/' + id; if (!u?.video) return explorar(); const base = `media/videos/${u.video}`;
  const v = h('video', { src: base + '.mp4', poster: base + '.webp', playsinline: true, preload: 'auto', 'webkit-playsinline': true, disablepictureinpicture: true }), leg = h('p.leg', { 'aria-live': 'off' }), b = h('input', { type: 'range', min: 0, max: 1000, value: 0, 'aria-label': 'Posição do vídeo' }), pl = redondo('play', 'Tocar', () => alterna(), 'cor'), tmp = h('span.tempo-v', '0:00'), centro = h('button.toca-g', { type: 'button', 'aria-label': 'Tocar', onclick: () => { som('toque'); alterna(); } }, ic('play'));
  const quadro = h('div.quadro', v, centro), fimD = h('div.pilha'), tela = h('section.tela.cinema', { dados: { disc: d } }, topo({ voltar: () => vai('u/' + c), titulo: u.titulo }), h('div.sala', quadro, leg, h('div.linha.barra-v', pl, b, tmp, redondo('atras', 'Andar 10 segundos para trás', () => salta(-10), 'liso')), h('p.vira', ic('repetir'), 'Deita o iPhone para veres em grande.')), h('div.rola', { style: 'flex:none;max-height:44dvh' }, h('div.meio', fimD)));
  let L = [], n = -1, vez = 0, falando = false, quer = false, nossa = false, morto = false, visto = false; const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  fetch(base + '.json').then(r => r.json()).then(x => { L = x.legendas; aquece(L[0]?.[2]); }).catch(() => {});
  const pinta = () => { const a = !quer; enche(pl, ic(a ? 'play' : 'pausa')); pl.setAttribute('aria-label', a ? 'Tocar' : 'Pausa'); if (!a) tela.classList.remove('acabou'); centro.hidden = !a || tela.classList.contains('acabou'); tela.classList.toggle('a-tocar', !a); };
  const alterna = () => { quer = !quer; if (quer) { if (v.ended) { v.currentTime = 0; n = -1; } anda().catch(() => { quer = false; pinta(); }); } else { v.pause(); cala(); falando = false; } pinta(); }, salta = s => { cala(); falando = false; v.currentTime = Math.max(0, v.currentTime + s); n = L.findIndex(x => x[1] > v.currentTime) - 1; if (n < -1) n = L.length - 1; leg.textContent = ''; };
  const anda = () => { nossa = false; return v.play(); }, segura = () => { nossa = true; v.pause(); }, larga = () => { quer = falando = v.muted = false; v.pause(); pinta(); };
  async function diz(i) { const meu = ++vez; n = i; leg.textContent = L[i][2]; falando = true; aquece(L[i + 1]?.[2]); const ok = await leElementos([leg]); if (morto || meu !== vez) return; falando = false; if (ok === null) larga(); else if (quer && v.paused && !v.ended && !document.hidden) anda().catch(() => {}); }
  // Uma pausa que não pedimos: ou o sistema parou tudo (auscultadores tirados, uma chamada), ou não deixa o vídeo tocar ao mesmo tempo que a voz, e então segue sem som.
  v.addEventListener('pause', () => { if (!quer || nossa || !v.paused || v.ended) return; if (!falando || v.muted || document.hidden) return larga(); v.muted = true; anda().catch(larga); });
  v.addEventListener('timeupdate', () => {
    b.value = v.currentTime / (v.duration || 1) * 1000; b.style.setProperty('--p', v.currentTime / (v.duration || 1)); tmp.textContent = mmss(v.currentTime); const i = L.findIndex(x => v.currentTime >= x[0] && v.currentTime < x[1]);
    if (quer && i >= 0 && i > n) { if (falando) segura(); else diz(i); } if (quer && falando && L[n] && v.currentTime > L[n][1] - .12) segura();
  });
  b.addEventListener('input', () => { cala(); falando = false; v.currentTime = b.value / 1000 * (v.duration || 0); n = L.findIndex(x => x[1] > v.currentTime) - 1; leg.textContent = ''; });
  v.addEventListener('ended', async () => { while (falando && !morto) await espera(150); if (morto) return; quer = false; tela.classList.add('acabou'); pinta(); if (visto) return; visto = true; const G = unid(p, c), nova = !G.vid; G.vid = 1; if (nova) ganha(p, 15); guarda(); som('estrela'); if (nova) toast('+15 pontos', 'raio'); enche(fimD, ...acabou('video', c).map(([t, f, o]) => btn(t, f, { ...o, cls: ('toda ' + (o?.cls || '')).trim() }))); });
  quadro.addEventListener('click', e => { if (!e.target.closest('button')) alterna(); }); pinta(); fimD.append(btn('Saltar o vídeo', () => vai(`u/${c}/licao`), { cls: 'claro toda', i: 'livro' }));
  return Object.assign(tela, { aba: null, destroi() { morto = true; v.pause(); v.removeAttribute('src'); v.load(); cala(); } });
}
