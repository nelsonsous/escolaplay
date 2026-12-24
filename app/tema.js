// Aplica o tema e as definições do perfil.
import { ligaSom } from './nucleo/som.js';
import { ligaVoz } from './nucleo/voz.js';
export function aplica(p) {
  const r = document.documentElement, D = p?.def || {}; r.dataset.ano = p?.ano || 3; r.style.setProperty('--zoom', [1, 1.09, 1.2][D.letra || 0]); r.classList.toggle('calma', !!D.calma); ligaSom(D.som !== false); ligaVoz(D.voz !== false, D.ritmo || .95, D.quem || 'raquel');
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', p?.ano === 7 ? '#101B3B' : '#1FB5C9');
}
