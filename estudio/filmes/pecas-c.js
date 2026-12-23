// Peças partilhadas pelos filmes das placas, vulcões, sismos e clima.
import { T } from '../../app/tres/motor.js';
import { forma } from '../../app/tres/pecas3.js';

/** Seta chata e larga, deitada no plano XY, a apontar para +X (roda em z para mudar). */
export const setaChata = (c = 'branco', s = 1) => { const m = forma([[-.5, -.11], [.04, -.11], [.04, -.27], [.5, 0], [.04, .27], [.04, .11], [-.5, .11]], .16, c, { r: .045 }); m.scale.setScalar(s); return m; };
export const rad = g => g * Math.PI / 180;
export const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
