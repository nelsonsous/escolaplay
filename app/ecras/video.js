// Vídeo com as legendas lidas em voz alta.
// No iPhone, a voz do aparelho pára qualquer vídeo que tenha som (WebKit, erro 218815), e um vídeo com som cala a voz: com narração, o vídeo toca sem som.
// Quem manda no compasso é a voz. Se uma frase demora mais do que a sua cena, a imagem abranda, em vez de ficar parada à espera.
import { h, enche, espera } from '../nucleo/util.js';
import { perfil, unid, guarda, ganha } from '../nucleo/estado.js';
import { unidade } from '../../conteudo/plano.js';
import { leElementos, aquece, cala, vaiFalar, temFluente } from '../nucleo/voz.js';
import { som } from '../nucleo/som.js';
import { btn, ic, vai, topo, redondo, toast } from '../ui/base.js';
import { explorar } from './explorar.js';
import { acabou } from './estudo.js';

const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let porLetra = 76; // milissegundos por letra da voz de agora: aprende-se em cada frase, para acertar na seguinte

export async function ecraVideo(d, id) {
  const p = perfil(), u = unidade(p.ano, d, id), c = d + '/' + id; if (!u?.video) return explorar();
  // Da primeira vez toca diretamente da rede, sem esperar pelo ficheiro todo, e guarda-se para as outras (ver sw.js).
  const base = `media/videos/${u.video}`, mp4 = base + '.mp4', rede = !!navigator.serviceWorker?.controller && !await caches.open('escolaplay-3').then(k => k.match(mp4, { ignoreSearch: true })).catch(() => null);
  const v = h('video', { src: mp4 + (rede ? '?direto' : ''), poster: base + '.webp', playsinline: true, preload: 'auto', 'webkit-playsinline': true, disablepictureinpicture: true }), leg = h('p.leg', { 'aria-live': 'off' }), b = h('input', { type: 'range', min: 0, max: 1000, value: 0, 'aria-label': 'Posição do vídeo' }), pl = redondo('play', 'Tocar', () => alterna(), 'cor'), tmp = h('span.tempo-v', '0:00'), centro = h('button.toca-g', { type: 'button', 'aria-label': 'Tocar', onclick: () => { som('toque'); alterna(); } }, ic('play')), dica = h('p.vira');
  const quadro = h('div.quadro', v, h('span.roda', { 'aria-hidden': 'true' }), centro), fimD = h('div.pilha'), tela = h('section.tela.cinema', { dados: { disc: d } }, topo({ voltar: () => vai('u/' + c), titulo: u.titulo }), h('div.sala', quadro, leg, h('div.linha.barra-v', pl, b, tmp, redondo('atras', 'Andar 10 segundos para trás', () => vaiPara(v.currentTime - 10), 'liso')), dica), h('div.rola', { style: 'flex:none;max-height:44dvh' }, h('div.meio', fimD)));
  let L = [], n = -1, volta = -1, vez = 0, quer = false, falando = false, nossa = false, arrasta = false, morto = false, visto = false, semLegendas = false, foge = 0, calada = 0;
  let acesa = -1, lidas = 0, letra = 0, t0 = 0, tw = 0; // a frase que se está a ler: a palavra acesa, as letras já lidas, o ritmo e os tempos

  /** Vai ouvir-se narração neste vídeo? Uma voz que não arranca duas vezes seguidas deixa de contar. */
  const narra = () => calada < 2 && !semLegendas && vaiFalar(), cena = t => Math.max(0, L.filter(x => x[0] <= t).length - 1), fimDe = i => L[i + 1]?.[0] ?? (v.duration || 1e6);
  const pinta = () => {
    const a = !quer, ouve = !a && narra() && !temFluente(); enche(pl, ic(a ? 'play' : 'pausa')); pl.setAttribute('aria-label', a ? 'Tocar' : 'Pausa'); if (!a) tela.classList.remove('acabou'); centro.hidden = !a || tela.classList.contains('acabou'); tela.classList.toggle('a-tocar', !a); if (a) quadro.classList.remove('a-carregar');
    dica.classList.toggle('som-v', ouve); enche(dica, ic(ouve ? 'ouvir' : 'repetir'), ouve ? 'Não ouves a voz? Desliga o modo silencioso.' : 'Deita o iPhone para veres em grande.');
  };
  const anda = () => { nossa = false; return v.play(); }, segura = () => { if (v.paused) return; nossa = true; v.pause(); }, solta = () => { vez++; falando = false; v.playbackRate = 1; cala(); };
  const toca = () => { quer = true; if (v.error) { const t = v.currentTime; v.load(); v.currentTime = t; if (semLegendas) legendas(); } if (v.ended) { v.currentTime = 0; n = -1; } else if (volta >= 0) { v.currentTime = L[volta][0]; n = volta - 1; } volta = -1; v.muted = narra(); anda().catch(e => { if (e?.name !== 'AbortError') { quer = false; pinta(); } }); pinta(); };
  /** Fica em pausa. A frase que ia a meio recomeça quando se voltar a tocar. */
  const para = () => { if (falando) volta = n; quer = false; solta(); v.pause(); pinta(); }, alterna = () => quer ? para() : toca();
  /** Vai para o princípio da frase que se ouve nesse instante. */
  const vaiPara = t => { const i = cena(t); solta(); volta = -1; n = i - 1; leg.textContent = ''; v.currentTime = L[i]?.[0] ?? Math.max(0, Math.min(t, (v.duration || 1) - 1)); if (quer && v.paused) anda().catch(() => {}); };

  async function diz(i) {
    n = i; leg.textContent = L[i][2]; if (!narra()) return; const meu = ++vez; falando = true; v.muted = true; foge = 0; acesa = -1; lidas = 0; letra = porLetra; t0 = performance.now() + 300; aquece(L[i + 1]?.[2]);
    const ok = await leElementos([leg]); if (morto || meu !== vez) return; if (acesa >= 0) { calada = 0; if (lidas > 20) porLetra = (porLetra + letra) / 2; } else if (ok) calada++;
    if (ok === null) return para(); falando = false; v.playbackRate = 1; if (quer && v.paused && !v.ended) anda().catch(() => {});
  }
  /** Acerta a velocidade da imagem pelo que falta ler. */
  function acerta() {
    if (!v.muted) v.muted = true; const P = [...leg.querySelectorAll('.pal, .frac')], i = P.findIndex(e => e.classList.contains('on')), t = performance.now(), folga = (fimDe(n) - v.currentTime) * 1000 - 120;
    if (i > acesa) { if (acesa < 0) t0 = t; acesa = i; tw = t; lidas = P.slice(0, i).reduce((s, e) => s + e.textContent.length + 1, 0); if (lidas > 14) letra = (t - t0) / lidas; }
    const falta = Math.max(0, (L[n][2].length - lidas) * letra - (t - (acesa < 0 ? t0 : tw))) + 80, q = Math.max(.5, Math.min(1, folga / falta)); if (Math.abs(q - v.playbackRate) >= .05 || q === 1) v.playbackRate = q; if (folga <= 0) segura();
  }
  function passo() {
    quadro.classList.toggle('a-carregar', quer && !nossa && !v.ended && v.readyState < 3); if (!quer || arrasta) return; if (falando) acerta();
    const i = L.findIndex(x => v.currentTime >= x[0] && v.currentTime < x[1]); if (i >= 0 && i !== n) { if (falando) segura(); else diz(i); }
  }
  const relogio = setInterval(passo, 100), fora = () => document.hidden && quer && para(); document.addEventListener('visibilitychange', fora);
  function legendas() { semLegendas = false; fetch(base + '.json').then(r => r.json()).then(x => { L = x.legendas; aquece(L[0]?.[2]); }).catch(() => { semLegendas = true; if (quer && v.muted) para(); }); } // sem elas, o toque seguinte põe o vídeo a tocar com a sua música
  legendas();

  v.addEventListener('timeupdate', () => { if (!arrasta) b.value = v.currentTime / (v.duration || 1) * 1000; b.style.setProperty('--p', b.value / 1000); tmp.textContent = mmss(v.currentTime); });
  // Uma pausa que não pedimos: se a voz está a falar, o sistema só lhe deu a vez e a imagem segue; se não está, tiraram-se os auscultadores ou entrou uma chamada, e fica em pausa.
  v.addEventListener('pause', () => { if (morto || !quer || nossa || !v.paused || v.ended) return; if (!falando) return para(); if (foge++ < 4) { v.muted = true; v.play().catch(() => {}); } });
  // Só se guarda quando já há folga, para não tirar rede ao próprio vídeo; se nunca houver, no fim ou à saída.
  let porGuardar = rede; const guardaV = () => { if (porGuardar) { porGuardar = false; fetch(mp4).then(r => r.body?.cancel()).catch(() => {}); } };
  v.addEventListener('timeupdate', () => { const q = v.buffered; if (porGuardar && q.length && q.end(q.length - 1) >= Math.min(v.duration - .5, v.currentTime + 20)) guardaV(); });
  v.addEventListener('error', () => { if (morto || !v.error) return; para(); leg.textContent = navigator.onLine === false ? 'Este vídeo ainda não está guardado. Precisa de internet da primeira vez.' : 'O vídeo não abriu. Toca outra vez para tentar.'; });
  b.addEventListener('input', () => { if (!arrasta) { arrasta = true; solta(); leg.textContent = ''; } v.currentTime = b.value / 1000 * (v.duration || 0); b.style.setProperty('--p', b.value / 1000); });
  for (const e of ['change', 'touchend', 'touchcancel']) b.addEventListener(e, () => { if (!arrasta) return; arrasta = false; vaiPara(b.value / 1000 * (v.duration || 0)); });
  v.addEventListener('ended', async () => { guardaV(); while (falando && !morto) await espera(150); if (morto || arrasta || !v.ended) return; quer = false; tela.classList.add('acabou'); pinta(); if (visto) return; visto = true; const G = unid(p, c), nova = !G.vid; G.vid = 1; if (nova) ganha(p, 15); guarda(); som('estrela'); if (nova) toast('+15 pontos', 'raio'); enche(fimD, ...acabou('video', c).map(([t, f, o]) => btn(t, f, { ...o, cls: ('toda ' + (o?.cls || '')).trim() }))); });
  quadro.addEventListener('click', e => { if (!e.target.closest('button')) alterna(); }); pinta(); fimD.append(btn('Saltar o vídeo', () => vai(`u/${c}/licao`), { cls: 'claro toda', i: 'livro' }));
  return Object.assign(tela, { aba: null, destroi() { morto = true; if (v.currentTime > 0) guardaV(); clearInterval(relogio); document.removeEventListener('visibilitychange', fora); v.pause(); v.removeAttribute('src'); v.load(); cala(); } });
}
