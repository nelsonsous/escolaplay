// A voz gravada. Cada unidade tem um ficheiro de som com as suas frases (media/voz/<ano>/<unidade>.mp3), e cada ano um índice que diz onde está cada uma. Fazem-se com ferramentas/voz/.
// Toca num <audio>: no iPhone ouve-se mesmo em modo silencioso e não pára a meio, ao contrário da voz do aparelho.
import { frases, chave } from './frases.js';

const TRAMA = 96, DURA = .024; // bytes e segundos de cada trama do MP3: são todas iguais, e por isso as frases cortam-se e colam-se
const MUDA = new Uint8Array(TRAMA); MUDA.set([255, 243, 68, 196]); // uma trama de silêncio
const PAUSA = 12, BLOCO = 20, FOLGA = 30000; // tramas de silêncio entre frases e entre blocos; dois bocados do mesmo ficheiro mais perto do que isto pedem-se juntos
let ano = 0, indice = null, aLer = null; // chave → [[ficheiro, primeiro byte, tramas, palavras], …]
const inteiros = new Map(), aVir = new Set(); // os ficheiros que já estão na memória, e os que vêm a caminho
const url = f => `media/voz/${ano}/${f}.mp3`, antes = (p, ms) => Promise.race([p, new Promise((_, mau) => setTimeout(mau, ms))]);

/** Escolhe o ano e lê o índice dele. Se falhar, tenta-se outra vez na leitura seguinte. */
export function escolhe(a) {
  if (a === ano && (indice || aLer)) return aLer; if (a !== ano) { indice = null; inteiros.clear(); } ano = a;
  const meu = aLer = fetch(`media/voz/${a}.json`).then(r => r.ok ? r.json() : Promise.reject(r.status)).then(j => {
    if (meu !== aLer) return; const M = new Map();
    for (const [f, s] of Object.entries(j)) { let b = 0; for (const x of s.split(',')) { const [k, t, n] = x.split(' '), l = M.get(k) || M.set(k, []).get(k); l.push([f, b, +t, +n]); b += 4 + 2 * n + TRAMA * t; } }
    indice = M; for (const f of Object.keys(j)) if (f.startsWith('geral')) aquece(f, f === 'geral' ? 0 : 3000);
  }).catch(() => { if (meu === aLer) aLer = null; }); return meu;
}
export const pronta = () => !!indice;
/** Traz o ficheiro de uma unidade para a memória, sem pressa: as leituras dela passam a ser imediatas e ficam para quando não houver internet. */
export async function aquece(f, ms = 1500) {
  const a = ano; await aLer; if (a !== ano || !indice || inteiros.has(f) || aVir.has(f) || ![...indice.values()].some(l => l.some(x => x[0] === f))) return; aVir.add(f); await new Promise(r => setTimeout(r, ms));
  try { const r = await fetch(url(f)); if (r.ok) guarda(f, new Uint8Array(await r.arrayBuffer()), a); } catch { /* sem internet: fica para a próxima */ } finally { aVir.delete(f); }
}
function guarda(f, b, a) { if (a !== ano) return; inteiros.set(f, b); for (const k of inteiros.keys()) if (inteiros.size > 5 && !k.startsWith('geral') && k !== f) inteiros.delete(k); }
/** Os bytes de um ficheiro entre a e z: da memória, ou só esse bocado da internet. */
async function bocado(f, a, z) {
  const m = inteiros.get(f); if (m) return m.subarray(a, z); const r = await fetch(url(f), { headers: { Range: `bytes=${a}-${z - 1}` }, cache: 'no-store' }); if (!r.ok) throw r.status;
  const b = new Uint8Array(await r.arrayBuffer()); if (r.status === 206) return b; guarda(f, b, ano); return b.subarray(a, z);
}

/** Onde está a frase de n palavras: de preferência num ficheiro que já esteja na memória. «m²» e «metros quadrados» dizem-se da mesma maneira, mas no ecrã são uma palavra ou duas: se não houver com o mesmo número, serve a outra. */
const acha = (k, n) => { const t = indice.get(k) || [], l = t.filter(x => x[3] === n), q = l.length ? l : t; return q.find(x => inteiros.has(x[0])) || q[0]; };
/** Junta as frases num só som. Dá { src, marcas: [[segundo, palavra], …] }, ou null se faltar alguma. */
async function monta(W, segunda) {
  const F = frases(W), K = F.map(f => chave(f, segunda)), S = K.map((k, i) => acha(k, F[i].length)); if (!F.length || S.includes(undefined)) return null;
  const P = []; S.forEach(([f, a, t, n], i) => { const z = a + 4 + 2 * n + TRAMA * t, u = P[P.length - 1]; if (u && u.f === f && a >= u.a && a - u.z < FOLGA) { u.z = Math.max(u.z, z); u.i.push(i); } else P.push({ f, a, z, i: [i] }); });
  const B = []; await Promise.all(P.map(async p => { const b = await bocado(p.f, p.a, p.z); for (const i of p.i) { const [, a, t, n] = S[i]; B[i] = b.subarray(a - p.a, a - p.a + 4 + 2 * n + TRAMA * t); } }));
  const som = [MUDA], marcas = []; let t = 1; for (const [i, b] of B.entries()) {
    const [, , tramas, n] = S[i], v = new DataView(b.buffer, b.byteOffset, b.byteLength); if (b.length < 4 + 2 * n + TRAMA * tramas || v.getUint32(0, true) !== parseInt(K[i], 36) % 4294967296) return null; // o índice e o som são de versões diferentes
    if (i) for (let q = F[i][0].novo ? BLOCO : PAUSA; q--; t++) som.push(MUDA); F[i].forEach((w, j) => marcas.push([t * DURA + v.getUint16(4 + 2 * Math.floor(j * n / F[i].length), true) / 100, w])); som.push(b.subarray(4 + 2 * n)); t += tramas;
  }
  return { src: URL.createObjectURL(new Blob(som, { type: 'audio/mpeg' })), marcas };
}

let el = null, larga = null; const som = () => { if (!el) { el = new Audio(); el.preload = 'auto'; } return el; }, SILENCIO = 'data:audio/mpeg;base64,' + btoa(String.fromCharCode(...MUDA).repeat(10));
/** O iOS só deixa a app tocar sozinha um elemento que já tenha tocado dentro de um toque: o primeiro toque toca silêncio nele. */
export function solta() { if (larga) return; const e = som(); e.src = SILENCIO; e.play().catch(() => {}); }
export const para = () => larga?.();
/** Toca até ao fim: true. Dá false se foi calada, ou parada pelo sistema (uma chamada, os auscultadores tirados), e null se não chegou a ouvir-se nada. */
const toca = ({ src, marcas }, ritmo, aoPalavra) => new Promise(f => {
  para(); const e = som(); let id = 0, i = -1, onde = -1, vez = Date.now(), t0 = vez; const cala = () => acaba(false), mal = () => acaba(i < 0 ? null : false), tarde = setTimeout(mal, 6000); // se o som não arranca, lê a voz do aparelho
  const acaba = x => { if (larga !== cala) return; larga = null; clearInterval(id); clearTimeout(tarde); e.onended = e.onerror = e.onpause = null; e.pause(); URL.revokeObjectURL(src); f(x); }; larga = cala;
  const passo = () => { const t = e.currentTime; if (t !== onde) { onde = t; vez = Date.now(); } else if (Date.now() - vez > 4000) return mal(); let k = i; while (k + 1 < marcas.length && marcas[k + 1][0] <= t + .04) k++; if (k !== i) { i = k; aoPalavra?.(marcas[k][1]); } };
  e.onended = () => acaba(true); e.onerror = mal; e.src = src; e.defaultPlaybackRate = e.playbackRate = ritmo;
  e.play().then(() => { if (larga !== cala) return; clearTimeout(tarde); t0 = Date.now(); e.onpause = () => { if (e.ended) return; if (Date.now() - t0 > 3000) return cala(); t0 = 0; setTimeout(() => larga === cala && e.play().catch(cala), 400); }; id = setInterval(passo, 40); /* logo ao começar, quem a parou foi a letra sem som do voz.js: continua */ }, () => { if (larga === cala) acaba(null); });
});
/** Lê as palavras com a voz gravada; aoPalavra(w) corre quando cada uma começa. true: leu tudo; false: foi calada; null: não está tudo gravado, ou não há maneira de o ir buscar, e lê a voz do aparelho. */
export async function le(W, segunda, ritmo, vivo, aoPalavra) {
  try { if (!indice) await antes(escolhe(ano), 1500); if (!indice || !vivo()) return null; const m = await antes(monta(W, segunda), 3500); if (!m) return null; if (!vivo()) { URL.revokeObjectURL(m.src); return false; } return await toca(m, ritmo, aoPalavra); } catch { return null; }
}
