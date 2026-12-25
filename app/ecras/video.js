// Vídeo com a narração gravada no próprio som: toca-se como qualquer outro, e as legendas acendem palavra a palavra.
// As legendas vêm em media/videos/<nome>.json: [começo, fim, texto, [começo de cada palavra]], em segundos do vídeo.
import { h, enche } from '../nucleo/util.js';
import { perfil, unid, guarda, ganha } from '../nucleo/estado.js';
import { unidade } from '../../conteudo/plano.js';
import { cala, andamento } from '../nucleo/voz.js';
import { som } from '../nucleo/som.js';
import { btn, ic, vai, topo, redondo, toast } from '../ui/base.js';
import { explorar } from './explorar.js';
import { acabou } from './estudo.js';

const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export async function ecraVideo(d, id) {
  const p = perfil(), u = unidade(p.ano, d, id), c = d + '/' + id; if (!u?.video) return explorar();
  // Da primeira vez toca diretamente da rede, sem esperar pelo ficheiro todo, e guarda-se para as outras (ver sw.js).
  const base = `media/videos/${u.video}`, mp4 = base + '.mp4', rede = !!navigator.serviceWorker?.controller && !await caches.open('escolaplay-3').then(k => k.match(mp4, { ignoreSearch: true })).catch(() => null);
  const v = h('video', { src: mp4 + (rede ? '?direto' : ''), poster: base + '.webp', playsinline: true, preload: 'auto', 'webkit-playsinline': true, disablepictureinpicture: true }), leg = h('p.leg', { 'aria-live': 'off' }), b = h('input', { type: 'range', min: 0, max: 1000, value: 0, 'aria-label': 'Posição do vídeo' }), pl = redondo('play', 'Tocar', () => alterna(), 'cor'), tmp = h('span.tempo-v', '0:00'), centro = h('button.toca-g', { type: 'button', 'aria-label': 'Tocar', onclick: () => alterna() }, ic('play'));
  const quadro = h('div.quadro', v, h('span.roda', { 'aria-hidden': 'true' }), centro), fimD = h('div.pilha'), tela = h('section.tela.cinema', { dados: { disc: d } }, topo({ voltar: () => vai('u/' + c), titulo: u.titulo }), h('div.sala', quadro, leg, h('div.linha.barra-v', pl, b, tmp, redondo('atras', 'Andar 10 segundos para trás', () => vaiPara(v.currentTime - 10), 'liso')), h('p.vira', ic('repetir'), 'Deita o iPhone para veres em grande.')), h('div.rola', { style: 'flex:none;max-height:44dvh' }, h('div.meio', fimD)));
  let L = [], n = -1, w = -1, P = [], arrasta = false, seguia = false, morto = false, visto = false; // a legenda que se vê, a palavra acesa e as palavras; se o dedo está na barra e se o vídeo ia a tocar

  const pinta = () => { const a = v.paused && !(arrasta && seguia); enche(pl, ic(a ? 'play' : 'pausa')); pl.setAttribute('aria-label', a ? 'Tocar' : 'Pausa'); if (!a) tela.classList.remove('acabou'); centro.hidden = !a || tela.classList.contains('acabou'); tela.classList.toggle('a-tocar', !a); passo(); };
  const toca = () => { cala(); if (v.error) { const t = v.currentTime; leg.textContent = ''; v.load(); v.currentTime = t; if (!L.length) legendas(); } v.defaultPlaybackRate = v.playbackRate = andamento(); v.play().catch(() => {}).then(pinta); }, alterna = () => v.paused ? toca() : v.pause();
  const cena = t => L.filter(x => x[0] <= t + .02).length - 1;
  /** Vai para o princípio da frase que se ouve nesse instante. */
  const vaiPara = t => { t = Math.max(0, Math.min(t, (v.duration || 1) - .5)); v.currentTime = L[cena(t)]?.[0] ?? t; passo(); };
  /** Acerta a legenda e a palavra acesa pelo relógio do vídeo. */
  function passo() {
    if (morto) return; quadro.classList.toggle('a-carregar', !v.paused && !v.ended && v.readyState < 3); if (v.error) return; const t = v.currentTime, i = v.paused && !t ? -1 : cena(t);
    if (i !== n) { n = i; w = -1; P = i < 0 ? [] : L[i][2].split(' ').map(x => h('span.pal', x)); enche(leg, ...P.flatMap((e, k) => k ? [' ', e] : [e])); }
    const T = L[i]?.[3] || [], k = i < 0 || t >= L[i][1] || tela.classList.contains('acabou') ? -1 : T.filter(x => x <= t + .04).length - 1; if (k !== w) { P[w]?.classList.remove('on'); P[w = k]?.classList.add('on'); }
  }
  const legendas = () => fetch(base + '.json').then(r => r.json()).then(x => { L = x.legendas; passo(); }).catch(() => {}); legendas();
  const relogio = setInterval(passo, 60), fora = () => document.hidden && v.pause(); document.addEventListener('visibilitychange', fora); for (const e of ['play', 'pause', 'playing']) v.addEventListener(e, pinta);

  v.addEventListener('timeupdate', () => { if (!arrasta) b.value = v.currentTime / (v.duration || 1) * 1000; b.style.setProperty('--p', b.value / 1000); tmp.textContent = mmss(v.currentTime); });
  // Só se guarda quando já há folga, para não tirar rede ao próprio vídeo; se nunca houver, no fim ou à saída.
  let porGuardar = rede; const guardaV = () => { if (porGuardar) { porGuardar = false; fetch(mp4).then(r => r.body?.cancel()).catch(() => {}); } };
  v.addEventListener('timeupdate', () => { const q = v.buffered; if (porGuardar && q.length && q.end(q.length - 1) >= Math.min(v.duration - .5, v.currentTime + 20)) guardaV(); });
  v.addEventListener('error', () => { if (morto || !v.error) return; pinta(); n = -1; leg.textContent = navigator.onLine === false ? 'Este vídeo ainda não está guardado. Precisa de internet da primeira vez.' : 'O vídeo não abriu. Toca outra vez para tentar.'; });
  // Com o dedo na barra, a imagem acompanha e o som espera; ao largar, continua no princípio dessa frase.
  b.addEventListener('input', () => { if (!arrasta) { seguia = !v.paused; arrasta = true; v.pause(); } v.currentTime = b.value / 1000 * (v.duration || 0); b.style.setProperty('--p', b.value / 1000); });
  for (const e of ['change', 'touchend', 'touchcancel']) b.addEventListener(e, () => { if (!arrasta) return; arrasta = false; tela.classList.remove('acabou'); vaiPara(b.value / 1000 * (v.duration || 0)); if (seguia) toca(); else pinta(); });
  v.addEventListener('ended', () => { guardaV(); if (morto || arrasta) return; tela.classList.add('acabou'); pinta(); if (visto) return; visto = true; const G = unid(p, c), nova = !G.vid; G.vid = 1; if (nova) ganha(p, 15); guarda(); som('estrela'); if (nova) toast('+15 pontos', 'raio'); enche(fimD, ...acabou('video', c).map(([t, f, o]) => btn(t, f, { ...o, cls: ('toda ' + (o?.cls || '')).trim() }))); });
  quadro.addEventListener('click', e => { if (!e.target.closest('button')) alterna(); }); cala(); pinta(); fimD.append(btn('Saltar o vídeo', () => vai(`u/${c}/licao`), { cls: 'claro toda', i: 'livro' }));
  return Object.assign(tela, { aba: null, destroi() { morto = true; if (v.currentTime > 0) guardaV(); clearInterval(relogio); document.removeEventListener('visibilitychange', fora); v.pause(); v.removeAttribute('src'); v.load(); } });
}
