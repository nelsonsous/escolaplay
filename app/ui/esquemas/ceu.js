// Céu visto de cima: dia e noite, fases da Lua, eclipses. O Sol fica sempre à esquerda, a não ser que sol seja 'dir'.
import { P, C, f1, pol, seta } from '../traco.js';

const ESPACO = (w, h) => { let s = `<rect width="${w}" height="${h}" rx="14" fill="#14213F"/>`, x = 7; for (let i = 0; i < w * h / 2600; i++) { x = (x * 73 + 41) % 9973; s += C(x % w, (x * 7) % h, .6 + (x % 3) * .35, '#fff', 'opacity=".55"'); } return s; };
const sol = (h, w, dir) => { const x = dir ? w + 92 : -92, y = h / 2; return C(x, y, 134, '#FFB21E', 'opacity=".25"') + C(x, y, 122, '#FFC93C') + C(x, y, 112, '#FFE08A', 'opacity=".55"'); };
/** Astro com a metade virada para o Sol iluminada. */
const meio = (x, y, r, claro, escuro, dir) => { const s = dir ? 0 : 1; return C(x, y, r, escuro) + P(`M${f1(x)} ${f1(y - r)}A${r} ${r} 0 0 ${s ? 0 : 1} ${f1(x)} ${f1(y + r)}Z`, claro) + `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>`; };
const raios = (x1, x2, ys) => ys.map(y => seta(x1, y, x2, y, '#FFD766', 2.5)).join('');
const FASES = { nova: 0, crescente: 90, cheia: 180, minguante: 270 };
const NOMES = { nova: 'lua nova', crescente: 'quarto crescente', cheia: 'lua cheia', minguante: 'quarto minguante', 'fina-crescente': 'depois da lua nova', 'gibosa-crescente': 'antes da lua cheia', 'gibosa-minguante': 'depois da lua cheia', 'fina-minguante': 'antes da lua nova' };

/** A Lua como se vê de Portugal: no quarto crescente, iluminada à direita. f = nova | crescente | cheia | minguante | fina-crescente | fina-minguante | gibosa-crescente | gibosa-minguante */
export function discoLua(x, y, r, f) {
  const E = '#2A3553', B = '#F4F0DF', lado = /crescente/.test(f) ? 1 : 0; let s = C(x, y, r, f === 'cheia' ? B : E);
  if (/crescente|minguante/.test(f)) { const k = /^(fina|gibosa)/.test(f) ? .55 : 0; s += P(`M${f1(x)} ${f1(y - r)}A${r} ${r} 0 0 ${lado} ${f1(x)} ${f1(y + r)}${k ? `A${f1(r * k)} ${r} 0 0 ${/^gibosa/.test(f) ? lado : 1 - lado} ${f1(x)} ${f1(y - r)}` : ''}Z`, B); }
  if (f !== 'nova') for (const [a, b, q] of [[-.3, -.35, .17], [.35, .1, .13], [.12, .5, .1], [-.42, .28, .1], [.42, -.42, .08]]) { const dentro = f === 'cheia' || (lado ? a > .05 : a < -.05); if (dentro && !/^fina/.test(f)) s += C(x + a * r, y + b * r, q * r, '#D9D3BC'); }
  return s + `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>`;
}

export default {
  /** A Terra vista de cima do Polo Norte. sol: 'dir' troca o lado; seta: false esconde o sentido da rotação. */
  diaNoite({ sol: lado, seta: s = true }) {
    const dir = lado === 'dir', w = 360, h = 250, x = dir ? 172 : 188, y = 125, r = 68, g = { nascer: dir ? 270 : 90, meio: dir ? 0 : 180, por: dir ? 90 : 270, meianoite: dir ? 180 : 0 };
    const N = { nascer: 'nascer do Sol', meio: 'meio-dia', por: 'pôr do Sol', meianoite: 'meia-noite' }, D = { nascer: 'A rotação leva este lugar para o lado iluminado.', meio: 'O lugar está virado para o Sol.', por: 'A rotação leva este lugar para o lado escuro.', meianoite: 'O lugar está do lado contrário ao Sol.' };
    let c = ESPACO(w, h) + sol(h, w, dir) + raios(dir ? w - 42 : 42, dir ? x + r + 14 : x - r - 14, [62, 104, 146, 188]) + meio(x, y, r, '#7CC4F5', '#1D3F6E', dir);
    for (const [a, k] of [[20, .6], [140, .5], [250, .55]]) { const [px, py] = pol(x, y, r * k, a); c += `<ellipse cx="${f1(px)}" cy="${f1(py)}" rx="17" ry="12" fill="#5BBF7A" opacity=".75"/>`; }
    c += C(x, y, 5, '#fff');
    if (s) { const [ax, ay] = pol(x, y, r * .52, 50), [bx, by] = pol(x, y, r * .52, 130); c += seta(ax, ay, bx, by, '#fff', 3.5, 14); }
    const P1 = {}; for (const k in g) { const [px, py] = pol(x, y, r, g[k]); c += C(px, py, 6, '#F2603C', 'stroke="#fff" stroke-width="2"'); P1[k] = [px, py, N[k], D[k]]; }
    P1.polo = [x, y, 'Polo Norte', 'A Terra roda à volta deste ponto, no sentido contrário ao dos ponteiros do relógio.'];
    return { w, h, max: 520, corpo: c, partes: P1, alt: 'A Terra vista de cima do Polo Norte, com metade iluminada pelo Sol e quatro lugares marcados.' };
  },
  /** Órbita da Lua vista de cima do Polo Norte. */
  fasesLua({ sol: lado }) {
    const dir = lado === 'dir', w = 380, h = 290, x = dir ? 188 : 192, y = 145, R = 92, S = dir ? 0 : 180; let c = ESPACO(w, h) + sol(h, w, dir) + raios(dir ? w - 40 : 40, dir ? w - 80 : 80, [50, 98, 192, 240]) + `<circle cx="${x}" cy="${y}" r="${R}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2" stroke-dasharray="3 6"/>` + meio(x, y, 30, '#7CC4F5', '#1D3F6E', dir), p = {};
    const D = { nova: 'A face iluminada está virada para o Sol: da Terra não se vê.', crescente: 'Vê-se metade da face iluminada, à direita.', cheia: 'Vê-se toda a face iluminada.', minguante: 'Vê-se metade da face iluminada, à esquerda.' };
    for (const k in FASES) { const [px, py] = pol(x, y, R, S + FASES[k]); c += meio(px, py, 17, '#F4F0DF', '#4A5673', dir); p[k] = [px, py, NOMES[k], D[k]]; }
    const [ax, ay] = pol(x, y, R + 1, S + 33), [bx, by] = pol(x, y, R + 1, S + 58); c += seta(ax, ay, bx, by, '#fff', 3, -4); p.terra = [x, y, 'Terra'];
    return { w, h, max: 540, corpo: c, partes: p, alt: 'A Terra ao centro e a Lua em quatro posições da órbita, com o Sol de um dos lados.' };
  },
  /** Uma ou mais fases como se veem no céu: lista de nomes de discoLua. */
  luaVista({ lista }) {
    const r = 40, w = lista.length * 104 + 16, h = 176; let c = ESPACO(w, h); const p = {};
    lista.forEach((f, i) => { const x = 60 + i * 104; c += discoLua(x, 56, r, f); p[f] = [x, 56 + r, NOMES[f], '', 'b']; });
    return { w, h, max: Math.min(620, w * 1.5), corpo: c, partes: p, alt: `A Lua no céu: ${lista.length === 1 ? 'uma fase' : lista.length + ' fases'}.` };
  },
  /** tipo: 'sol' (Sol, Lua, Terra) ou 'lua' (Sol, Terra, Lua). */
  eclipse({ tipo }) {
    const w = 400, h = 210, y = 105, doSol = tipo === 'sol'; let c = ESPACO(w, h) + sol(h, w); const p = { sol: [26, y, 'Sol'] };
    if (doSol) {
      const xl = 205, rl = 15, xt = 322, rt = 40; c += P(`M${xl} ${y - rl}L${xt - 36} ${y - 34}L${xt - 36} ${y + 34}L${xl} ${y + rl}Z`, '#5B6B95', '', 0, 'opacity=".55"') + P(`M${xl} ${y - rl}L${xt - rt + 2} ${y - 4}L${xt - rt + 2} ${y + 4}L${xl} ${y + rl}Z`, '#050A18') + meio(xl, y, rl, '#F4F0DF', '#3A4562') + meio(xt, y, rt, '#7CC4F5', '#1D3F6E') + `<ellipse cx="${xt - rt + 3}" cy="${y}" rx="3" ry="6" fill="#050A18"/>`;
      Object.assign(p, { lua: [xl, y - 6, 'Lua', 'Fica entre o Sol e a Terra: é lua nova.'], terra: [xt + 6, y + 8, 'Terra'], sombra: [xl + 46, y, 'sombra', 'Aqui o Sol fica todo tapado: eclipse total.'], penumbra: [xl + 58, y + 19, 'penumbra', 'Aqui o Sol fica só em parte tapado: eclipse parcial.'] });
    } else {
      const xt = 200, rt = 36, xl = 330, rl = 13; c += P(`M${xt} ${y - rt}L${w} ${y - 66}L${w} ${y + 66}L${xt} ${y + rt}Z`, '#5B6B95', '', 0, 'opacity=".4"') + P(`M${xt} ${y - rt}L${w} ${y - 20}L${w} ${y + 20}L${xt} ${y + rt}Z`, '#050A18', '', 0, 'opacity=".9"') + meio(xt, y, rt, '#7CC4F5', '#1D3F6E') + C(xl, y, rl, '#A8482E', 'stroke="#E08B6B" stroke-width="1.5"');
      Object.assign(p, { terra: [xt - 4, y + 6, 'Terra', 'Fica entre o Sol e a Lua.'], lua: [xl, y, 'Lua', 'Está na sombra da Terra: é lua cheia.'], sombra: [xl - 52, y - 10, 'sombra da Terra', 'O cone de sombra que a Terra projeta.'], penumbra: [xl + 34, y + 40, 'penumbra', 'Zona onde só chega parte da luz do Sol.'] });
    }
    return { w, h, max: 600, corpo: c, partes: p, alt: doSol ? 'O Sol, a Lua e a Terra alinhados, com o cone de sombra da Lua a chegar à Terra.' : 'O Sol, a Terra e a Lua alinhados, com a Lua dentro da sombra da Terra.' };
  },
};
