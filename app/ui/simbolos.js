// Símbolos para contar, repetir e ordenar: o objeto 3D, se existir, ou um desenho simples (num quadrado de 40 × 40).
import { OBJETOS } from '../../conteudo/figuras.js';
import { P, C, R, pol, f1 } from './traco.js';

export const CORES = { azul: '#2F6BFF', vermelho: '#E5484D', verde: '#1E9E6A', amarelo: '#F2B705', roxo: '#8A5CF6', rosa: '#E84C93', laranja: '#F2803C', castanho: '#9A5B34' };
const pontas = (n, r, k) => 'M' + Array.from({ length: 2 * n }, (_, j) => pol(20, 21, j % 2 ? r * k : r, 90 + j * 180 / n).map(f1).join(' ')).join('L') + 'Z', luz = '<ellipse cx="14" cy="12" rx="5" ry="3" fill="#fff" opacity=".5" transform="rotate(-30 14 12)"/>';
const D = {
  circulo: c => C(20, 20, 17, c || CORES.azul) + luz,
  quadrado: c => R(4, 4, 32, 32, 6, c || CORES.verde),
  triangulo: c => P('M20 5L37 35H3Z', c || CORES.laranja, c || CORES.laranja, 3),
  estrela: c => P(pontas(5, 18, .46), c || CORES.amarelo, c || CORES.amarelo, 2.5),
  coracao: c => P('M20 36C6 26 3 19 3 13.500a8.500 8.500 0 0 1 17 -2.500a8.500 8.500 0 0 1 17 2.500C37 19 34 26 20 36Z', c || CORES.vermelho),
  bola: c => C(20, 20, 17, c || CORES.vermelho) + luz,
  berlinde: c => C(20, 20, 17, c || CORES.azul) + P('M9 24q11 -14 22 -6q-6 12 -22 6z', '#fff', '', 0, 'opacity=".45"') + luz,
  sol: () => P(pontas(12, 19, .74), CORES.laranja) + C(20, 21, 11.5, CORES.amarelo),
  lua: () => P('M27 4A17 17 0 1 0 36 28A14 14 0 0 1 27 4Z', '#8C96C9'),
  cubo: c => P('M20 3L36 11L20 19L4 11Z', '#7FB1FF') + P('M4 11L20 19V37L4 29Z', c || CORES.azul) + P('M36 11L20 19V37L36 29Z', '#1C49B8'),
  flor: () => [0, 72, 144, 216, 288].map(a => { const p = pol(20, 20, 10, a + 90); return C(p[0], p[1], 8.6, CORES.rosa); }).join('') + C(20, 20, 6.5, CORES.amarelo),
  livro: () => R(6, 5, 28, 31, 4, CORES.azul) + R(10, 30, 24, 4, 1.5, '#fff') + R(12, 11, 16, 4, 2, '#fff', 'opacity=".85"'),
};
export const temSimbolo = id => !!(OBJETOS[id] || CORES[id] || D[String(id).split(' ')[0]]);
/** Símbolo centrado em (x, y) com lado t; parte < 1 mostra só esse bocado, a contar da esquerda. id: objeto, «triangulo azul», ou uma cor. */
export function simbolo(id, x, y, t, parte = 1) {
  const o = OBJETOS[id], [f, c] = String(id).split(' '), W = o ? 400 : 40, corpo = o ? `<image href="media/objetos/${id}.webp" width="400" height="400"/>` : D[f] ? D[f](CORES[c]) : D.circulo(CORES[f] || '#8FA3B3');
  return `<svg x="${f1(x - t / 2)}" y="${f1(y - t / 2)}" width="${f1(t * parte)}" height="${f1(t)}" viewBox="0 0 ${f1(W * parte)} ${W}">${corpo}</svg>`;
}
