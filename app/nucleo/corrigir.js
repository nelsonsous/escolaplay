// Corrige respostas. Funções puras: recebem o exercício e a resposta, devolvem {ok, nota?}.
// Respostas: mc índice · multi [índices] · vf booleano · num/escreve texto · lacunas [textos] · ordena [textos]
//            pares [[a,b]…] · grupos [grupo de cada item] · pinta nº · reta nº · relogio 'h:mm' · toca chave · legenda [nomes]
import { nomeParte, porLeitura, semImagem } from '../ui/figura-base.js';
import { lingua } from './voz.js';

const ROMANO = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
export const limpa = s => { const t = String(s).replace(/[’‘´`]/g, "'").replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase(); return t.replace(/\s*([?!.;:])$/g, '') || t; }; // um sinal sozinho não se apaga
export const semAcentos = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const semPontuacao = s => s.replace(/[.,;:!?«»"()]/g, '').replace(/-/g, ' ').replace(/\s+/g, ' ').trim();

/** «1 234,5», «−3», «3/4» ou «12 cm» → número (NaN se não for). */
export function numero(s) {
  let t = String(s).replace(/[\u2212–—]/g, '-').replace(/[\s\u00a0\u202f]/g, '').replace(',', '.').replace(/^\+/, '');
  const f = /^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(t); if (f) return +f[2] ? f[1] / f[2] : NaN;
  t = t.replace(/[^\d.-].*$/, ''); return /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? +t : NaN;
}
const iguais = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
export const minutos = s => { const [a, b] = String(s).split(':').map(Number); return (a % 12) * 60 + b; };

/** Numa frase com um espaço por preencher («Elle ___.»), também serve quem escreve a frase inteira. */
function inteiras(ex) {
  const f = [...String(ex.q || '').matchAll(/«([^«»]*)»/g)].map(m => m[1]); if (ex.frase) f.push(ex.frase);
  if (ex.visual?.v === 'frase') f.push(ex.visual.partes.map(p => [].concat(p)[0]).join(' '));
  return f.map(t => t.replace(/\*/g, '').replace(/\s*\([^)]*\)/g, '').split(/_{3,}|…/)).filter(p => p.length === 2 && p.join('').trim()).flatMap(([a, b]) => ex.certas.map(c => a + c + b));
}

/** Em português, o artigo a mais não estraga a resposta: «a cratera» vale por «cratera», se a pergunta não for sobre artigos, género ou número. */
const ARTIGO = /^(?:os?|as?|uma?|uns|umas) (?=\S)/, semArtigo = (ex, d) => ex.voz || /feminin|masculin|plura|singular|determinant|artigo/.test(ex.q || '') || ex.certas.some(c => ARTIGO.test(limpa(c))) ? d : d.replace(ARTIGO, '');

export function corrige(ex, r) {
  switch (ex.tipo) {
    case 'mc': return { ok: r === ex.certa };
    case 'multi': return { ok: iguais([...r].sort((a, b) => a - b), [...ex.certas].sort((a, b) => a - b)) };
    case 'vf': return { ok: r === ex.certa };
    case 'num': { const n = numero(r); return { ok: Math.abs(n - ex.certa) <= Math.max(1e-9, Math.abs(ex.certa) * 1e-9) }; }
    case 'reta': return { ok: Math.abs(+r - ex.certa) < 1e-9 };
    case 'pinta': return { ok: +r === ex.certa };
    case 'relogio': return { ok: minutos(r) === minutos(ex.certa) };
    case 'escreve': {
      const d = semArtigo(ex, limpa(r)), certas = [...ex.certas, ...inteiras(ex)].map(c => semArtigo(ex, limpa(c))); if (certas.includes(d)) return { ok: true };
      if (!semPontuacao(d)) return { ok: false };
      if (certas.some(c => semPontuacao(c) === semPontuacao(d))) return { ok: true };
      if (certas.some(c => semAcentos(semPontuacao(c)) === semAcentos(semPontuacao(d)))) return { ok: false, nota: 'acento' };
      return { ok: false };
    }
    case 'lacunas': { const p = ex.certas.map((c, i) => ex.banco?.includes(c) ? r[i] === c : limpa(r[i] ?? '') === limpa(c)); return { ok: r.length === ex.certas.length && p.every(Boolean), partes: p }; }
    case 'ordena': return { ok: iguais(r, ex.itens), partes: ex.itens.map((c, i) => r[i] === c) };
    case 'pares': { const m = new Map(ex.pares); return { ok: r.length === ex.pares.length && r.every(([a, b]) => m.get(a) === b) }; }
    case 'grupos': return { ok: ex.itens.every(([, g], i) => r[i] === g), partes: ex.itens.map(([, g], i) => r[i] === g) };
    case 'toca': return { ok: r === ex.certa };
    case 'legenda': { const p = ex.partes.map((k, i) => r[i] === nomeParte(ex.visual, k)); return { ok: p.every(Boolean), partes: p }; }
  }
  throw new Error('tipo desconhecido: ' + ex.tipo);
}

/** A resposta certa em palavras, para mostrar e para ler em voz alta. */
export function certaEmTexto(ex, num = String, lg = 'pt') {
  const disc = { en: 'ing', fr: 'fr' }[lg], op = t => { const s = semImagem(t, lg); return disc && !/[*«]/.test(s) && lingua(s, disc) !== 'pt' ? `*${s}*` : s; };
  switch (ex.tipo) {
    case 'mc': return op(ex.ops[ex.certa]);
    case 'multi': return ex.certas.map(i => op(ex.ops[i])).join(' · ');
    case 'vf': return ex.certa ? 'Verdadeiro' : 'Falso';
    case 'num': { const t = num(ex.certa); if (/^séc\./.test(ex.unidade || '')) return `século ${ROMANO[ex.certa] || t}${ex.unidade.slice(4)}`; return (ex.unidade === '€' ? t.replace(/,(\d)$/, (m, d) => `,${d}0`) : t) + (ex.unidade ? ' ' + ex.unidade : ''); } // 4,5 € escreve-se 4,50 €
    case 'reta': return num(ex.certa);
    case 'pinta': return `${ex.certa} de ${ex.partes} partes`;
    case 'relogio': return ex.certa.replace(':', ' h ');
    case 'escreve': return op(ex.certas[0]);
    case 'lacunas': { let i = 0; return ex.frase.replace(/___/g, () => `**${ex.certas[i++]}**`); }
    case 'ordena': return ex.itens.map(op).join('  →  ');
    case 'pares': return ex.pares.map(([a, b]) => `${op(a)} – ${op(b)}`).join(' · ');
    case 'grupos': return ex.grupos.map((g, k) => `**${g}**: ${ex.itens.filter(x => x[1] === k).map(x => op(x[0])).join(', ')}`).join('\n');
    case 'toca': return nomeParte(ex.visual, ex.certa);
    case 'legenda': return porLeitura(ex.visual, ex.partes).map((k, i) => `**${i + 1}**: ${nomeParte(ex.visual, k)}`).join(' · ');
  }
  return '';
}
