// Reparte o que se lê em voz alta em frases: é às frases que a voz está gravada (ver nucleo/gravada.js e ferramentas/voz/). Sem DOM, para as ferramentas usarem as mesmas contas.
// Uma palavra é { d: o que se diz, lg, novo: começa um bloco? }.
const ABREV = /^(D|Sr|Sra|Dr|Dra|Mr|Mrs|Ms|St|M|Mme)\.$/, acaba = d => /[.!?…]["»)]?$/.test(d) && !ABREV.test(d), COMPRIDA = 190;
/** Uma frase pode ter palavras de duas línguas: «dog» quer dizer cão. As muito compridas cortam-se num «;», num «:» ou numa vírgula, o mais perto do meio que se puder. */
export function frases(W) {
  const F = []; for (const w of W) { const a = F[F.length - 1], u = a?.[a.length - 1]; if (!u || w.novo || acaba(u.d)) F.push([w]); else a.push(w); }
  const corta = f => { const t = f.map(w => w.d).join(' '); if (t.length <= COMPRIDA) return [f]; let n = 0, k = -1, m = 1e9; f.forEach((w, i) => { n += w.d.length + 1; const p = /[;:]$/.test(w.d) ? 0 : /,$/.test(w.d) ? 40 : 1e9, d = Math.abs(n - t.length / 2) + p; if (i < f.length - 1 && d < m && n > 30 && t.length - n > 30) { m = d; k = i; } }); return k < 0 ? [f] : [...corta(f.slice(0, k + 1)), ...corta(f.slice(k + 1))]; };
  return F.flatMap(corta);
}
/** A chave de uma frase: as palavras, com a língua de cada uma, e, nas conversas, a segunda voz. O ponto final não conta. São 53 bits: em 30 mil frases não há duas iguais. */
export function chave(F, segunda = false) {
  let lg = ''; const s = (segunda ? '2' : '') + F.map(w => (w.lg === lg ? '' : (lg = w.lg) + '|') + w.d).join(' ').replace(/\.$/, ''); let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  const x = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909), y = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return (4294967296 * (2097151 & y) + (x >>> 0)).toString(36);
}
