// Cartão com a opinião da IA, por baixo dos critérios: só depois de a criança se dar os pontos, e nunca mexe na nota.
import { h, num, enche } from '../nucleo/util.js';
import { leFolha } from '../nucleo/folhas.js';
import { opiniao, temOpiniao } from '../nucleo/opiniao.js';
import { ic, ouve } from './base.js';

/** cartaoIA(pergunta, { p, vale, chave, nota }) → { el, pede }. vale: os pontos da pergunta neste teste; nota(): a parte, de 0 a 1, que a criança se deu. pede(true) só mostra uma opinião que já tenha chegado. */
export function cartaoIA(x, { p, vale, chave, nota }) {
  const corpo = h('div.cad-op'), le = ouve(() => [corpo], 'Ouvir a opinião da IA'), el = h('div.cad-ia', { hidden: true, 'aria-live': 'polite' }, h('div.linha', h('span.rot', ic('brilho'), 'Opinião da IA'), h('span.cresce'), le), corpo), lin = (i, ...f) => h('p', ic(i), h('span', f)), desce = () => el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), aVista = () => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }; let vez = 0;
  const mostra = o => enche(corpo, o.perigo ? [lin('coracao', 'Fala já com um adulto em quem confias sobre o que escreveste.'), lin('telemovel', 'Também podes ligar para o SOS Criança. É grátis, de dia e de noite.'), h('a.lig', { href: 'tel:116111' }, 'Ligar 116 111')] : [
    h('b', `A IA daria ${o.pontos / x.p === nota() ? 'os mesmos pontos' : `${num(Math.round(o.pontos / x.p * vale * 2) / 2)} de ${num(vale)} pontos`}.`),
    o.bem ? lin('certo', o.bem) : null, o.falta ? lin('dica', o.falta) : null, o.escreve?.length ? lin('escrita', 'Vê como se escreve: ', h('b', o.escreve.join(', ')), '.') : null,
    h('small.sec', 'A IA também se engana. Relê os critérios e decide tu.')]);
  const pede = async soDita => {
    const F = await leFolha(chave(x)), t = F?.m === 'tec' ? F.x.trim() : '', eu = ++vez; if (!t || (soDita === true && !temOpiniao(x, t))) { el.hidden = true; return; }
    el.hidden = false; le.hidden = true; if (!temOpiniao(x, t)) { enche(corpo, h('p.sec', 'A IA está a ler a tua resposta…')); desce(); }
    try { const o = await opiniao(p, x, t); if (eu !== vez) return; mostra(o); le.hidden = false; } catch { if (eu === vez) enche(corpo, h('p.sec', 'A IA agora não pode responder. Fica a tua nota.'), h('button.lig', { type: 'button', onclick: pede }, ic('repetir'), 'Tentar outra vez')); }
    if (soDita !== true && eu === vez && aVista()) desce(); // se entretanto passou a outra pergunta, não a puxa para trás
  };
  return { el, pede };
}
