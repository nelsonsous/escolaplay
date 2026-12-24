// Ajudas para os geradores do treino infinito: sorteios, frações e números escritos à portuguesa.
import { sorte, baralha, num, plural } from './util.js';
export { num, plural };

export const mdc = (a, b) => b ? mdc(b, a % b) : Math.abs(a), mmc = (a, b) => Math.abs(a * b) / mdc(a, b);
/** Arredonda sem lixo de vírgula flutuante: certo(0.1 + 0.2) → 0.3. */
export const certo = (v, casas = 6) => +v.toFixed(casas);
/** Fração simplificada, como se escreve na app: fr(6, 8) → '{3/4}', fr(8, 4) → '2', fr(-1, 2) → '−{1/2}'. */
export function fr(a, b) { const g = mdc(a, b), s = a * b < 0 ? '−' : ''; a = Math.abs(a / g); b = Math.abs(b / g); return b === 1 ? s + num(a) : `${s}{${a}/${b}}`; }
/** Um negativo a seguir a um sinal leva parênteses: par(-3) → '(−3)', par(3) → '3'. */
export const par = n => n < 0 ? `(${num(n)})` : num(n);
/** Expoente: sup(12) → '¹²'. */
export const sup = n => String(n).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
/** Resolução em passos, uma linha de cálculo cada: passos('2x = 6 | tira 3', 'x = 3 | divide por 2'). */
export const passos = (...l) => l.flat().filter(Boolean).map(x => '> ' + x).join('\n');
/** 4.5 → '4,50 €'; 3 → '3 €'. */
export const euros = v => num(certo(v, 2)).replace(/,(\d)$/, ',$10') + '\u00a0€';

/**
 * dado(semente) devolve s:
 *   s() de 0 a 1 · s.int(a, b) inteiro · s.um(lista) · s.varios(lista, n) · s.baralha(lista) · s.sim(probabilidade)
 *   s.mc(certa, erradas, n = 4) → { tipo: 'mc', ops, certa }, sem opções repetidas
 */
export function dado(semente = Date.now()) {
  const r = sorte(semente), s = () => r();
  s.int = (a, b) => a + Math.floor(r() * (b - a + 1)); s.um = l => l[Math.floor(r() * l.length)]; s.baralha = l => baralha(l, r); s.varios = (l, n) => baralha(l, r).slice(0, n); s.sim = (p = .5) => r() < p;
  s.mc = (certa, erradas, n = 4) => { const e = [...new Set(erradas.map(String))].filter(x => x !== String(certa)).slice(0, n - 1), ops = baralha([String(certa), ...e], r); return { tipo: 'mc', ops, certa: ops.indexOf(String(certa)) }; };
  return s;
}
