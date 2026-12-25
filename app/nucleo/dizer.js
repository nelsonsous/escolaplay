// Como se diz em voz alta o que está escrito: sinais, unidades, potências, horas, ordinais… (sem DOM, para se poder testar)
const U = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze'], D = { 2: 'meio', 3: 'terço', 4: 'quarto', 5: 'quinto', 6: 'sexto', 7: 'sétimo', 8: 'oitavo', 9: 'nono', 10: 'décimo', 100: 'centésimo', 1000: 'milésimo' };
export const fracDita = (a, b) => D[b] ? `${U[a] || a} ${D[b]}${+a === 1 ? '' : 's'}` : `${U[a] || a} ${+b === 1 ? 'sobre 1' : b + ' avos'}`;

const SINAL = { '×': 'vezes', '÷': 'a dividir por', '−': 'menos', '+': 'mais', '=': 'igual a', '<': 'menor que', '>': 'maior que', '≤': 'menor ou igual a', '≥': 'maior ou igual a', '≠': 'diferente de', '≈': 'mais ou menos', '∥': 'paralela a', '⇔': 'o mesmo que' };
const PONTO = { '.': 'ponto final', ',': 'vírgula', ';': 'ponto e vírgula', ':': 'dois pontos', '?': 'ponto de interrogação', '!': 'ponto de exclamação', '…': 'reticências', '—': 'travessão', '–': 'travessão', '-': 'hífen', '«»': 'aspas', '“”': 'aspas', '"': 'aspas', '()': 'parênteses' };
const EXP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9, '⁻': 'menos ', 'ⁿ': 'n' }, potencia = e => e === '²' ? 'ao quadrado' : e === '³' ? 'ao cubo' : 'elevado a ' + [...e].map(c => EXP[c]).join('');
// Unidades: [singular, plural]. As de uma só letra só contam depois de um número ou de «em».
const metro = p => [p + 'metro', p + 'metros'], UNI = {
  mm: metro('milí'), cm: metro('centí'), dm: metro('decí'), m: metro(''), dam: metro('decâ'), hm: metro('hectó'), km: metro('quiló'), mg: ['miligrama', 'miligramas'], cg: ['centigrama', 'centigramas'], dg: ['decigrama', 'decigramas'], g: ['grama', 'gramas'], kg: ['quilograma', 'quilogramas'],
  mL: ['mililitro', 'mililitros'], ml: ['mililitro', 'mililitros'], cL: ['centilitro', 'centilitros'], cl: ['centilitro', 'centilitros'], dL: ['decilitro', 'decilitros'], dl: ['decilitro', 'decilitros'], L: ['litro', 'litros'], l: ['litro', 'litros'], s: ['segundo', 'segundos'], min: ['minuto', 'minutos'], h: ['hora', 'horas'], N: ['newton', 'newtons'],
  UA: ['unidade astronómica', 'unidades astronómicas'], 'a.l.': ['ano-luz', 'anos-luz'], 'M.a.': ['milhão de anos', 'milhões de anos'], '°C': ['grau Celsius', 'graus Celsius'], '°': ['grau', 'graus'], '%': ['por cento', 'por cento'], '€': ['euro', 'euros'], hPa: ['hectopascal', 'hectopascais'],
};
const QUAD = { '²': ['quadrado', 'quadrados'], '³': ['cúbico', 'cúbicos'] }, RU = /^(mm|cm|dm|dam|hm|km|m|mg|cg|dg|kg|g|mL|ml|cL|cl|dL|dl|L|l|s|min|h|N|UA|hPa|a\.l\.|M\.a\.|°C|°|%|€)([²³])?$/, RUU = /^([^/]+)\/([^/]+)$/;
/** n: 0 singular, 1 plural. null se não for uma unidade. */
function unidade(t, n) {
  const r = RU.exec(t); if (r) return UNI[r[1]][n] + (r[2] ? ' ' + QUAD[r[2]][n] : '');
  const q = RUU.exec(t); if (!q || !RU.test(q[2]) || !RU.test(q[1])) return null; return unidade(q[1], n) + ' por ' + unidade(q[2], 0);
}
const ORD = ['', 'primeir', 'segund', 'terceir', 'quart', 'quint', 'sext', 'sétim', 'oitav', 'non'], DEZ = ['', 'décim', 'vigésim', 'trigésim', 'quadragésim', 'quinquagésim', 'sexagésim', 'septuagésim', 'octogésim', 'nonagésim'];
const ordinal = (n, v) => n < 1 || n > 100 ? null : n === 100 ? 'centésim' + v : [DEZ[Math.floor(n / 10)], ORD[n % 10]].filter(Boolean).map(x => x + v).join(' ');
const ROM = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }, romano = t => [...t].reduce((n, c, i, l) => n + (ROM[c] < (ROM[l[i + 1]] || 0) ? -ROM[c] : ROM[c]), 0);
const ORDEM = { UM: ['unidades de milhar', 'unidade de milhar'], C: ['centenas', 'centena'], D: ['dezenas', 'dezena'], U: ['unidades', 'unidade'] };
const HORA = { 1: 'uma', 2: 'duas', 21: 'vinte e uma', 22: 'vinte e duas' };
// «2 caixas» diz-se «duas caixas», mas «2 dias» e «2 mapas» são masculinos.
const FEM = /(?:[^aeiou]?[aá]s?|ãs?|[çs][ãõ]o?(?:es)?|dades?|gens?|vezes|vez|partes?|metades?|noites?|tardes?|paredes?|pontes?|fontes?|chaves?|aves?|árvores?|flor(?:es)?|cor(?:es)?|mulher(?:es)?|luz(?:es)?|raiz|raízes|voz(?:es)?|classes?|frases?|bases?|faces?|fases?|estantes?)$/i, MASC = /^(dias?|mapas?|problemas?|planetas?|cometas?|temas?|sistemas?|poemas?|esquemas?|diagramas?|pijamas?|programas?|.*gramas?|astronautas?|atletas?|colegas?|artistas?|turistas?|climas?|dramas?|corações|coração|para|nada|cada|da|das|à|às|a|as|já|na|nas|uma|era|fica|passa|leva|vira|cabelos|ananás|gás|sofás?|chás?|atrás|estão|são|vão|dão|ainda|então|mostra|ocupa|multiplica|custa|segura|continua|salta)$/i;
/** Será um nome feminino? Serve para dizer «duas folhas», «uma vez» e «duas das sete bolas». antes: a palavra que vem antes do número; em «o 2 ocupa» ele é um nome, e masculino. */
export const feminina = (p, antes = '') => /^\p{Ll}{3,}$/u.test(p) && (p === 'das' || FEM.test(p) && !MASC.test(p)) && !/^(o|ao|do|no|pelo|um|a dividir por)$/i.test(antes);

const NU = /^[«“"([{]+|[»”")\]}]+(?=[.,;:!?…]*$)/g, FIM = /[.,;:!?…]+$/, conta = t => !!t && /^[−+(]*(\d[\d\s.,]*°?|\p{L}|\d+\p{L})[²³⁴-⁹]*[)]*[.,;]?$/u.test(t), opera = t => /^[×÷−+=<>≤≥≠≈:]$/.test(t || ''), numero = t => /\d[)]?$/.test(t || '') && !/[/]/.test(t);
const VIVAS = /^[aeoéàáêó]$/i;

/** Uma palavra portuguesa, já sem aspas nem parênteses e sem a pontuação do fim. a e d são os textos vizinhos. */
function palavra(t, a, d, fim = '') {
  let r;
  if (/^(a\.\s?C\.?)$/.test(t)) return 'antes de Cristo'; if (/^(d\.\s?C\.?)$/.test(t)) return 'depois de Cristo'; if (/^n\.º$/i.test(t)) return 'número';
  if ((r = { 'sing.': 'singular', 'pl.': 'plural', 'masc.': 'masculino', 'fem.': 'feminino', 'séc.': 'século', 'aprox.': 'aproximadamente', 'Ex.': 'Exemplo', 'R.': 'Resposta' }[t])) return r;
  t = t.replace(/º(?=C?$)/, m => /\d\.º$/.test(t) ? m : '°'); // «15 ºC» escrito com o sinal dos ordinais
  if ((r = /^(\d+)\.([ºª])$/.exec(t)) && ordinal(+r[1], r[2] === 'º' ? 'o' : 'a')) return ordinal(+r[1], r[2] === 'º' ? 'o' : 'a');
  if ((r = /^(\d{1,2}):(\d\d)$/.exec(t))) { const h = +r[1], n = HORA[h] || h; return +r[2] ? `${n} e ${+r[2]}` : `${n} hora${h === 1 ? '' : 's'}`; }
  // unidades
  const um = /^[−+]?1$|^uma?$|^(por|cada|o|do|no|ao|este|meio)$/i.test((a || '').replace(NU, '')), solta = !/^[a-zA-Z]$/.test(t[0] + (t[1] || '').replace(/[²³]/, '')) || numero(a) || /^em$/i.test(a || '') || /[²³/]/.test(t);
  if (/^[NSEWO]$/.test(t) && /[°º′]$/.test(a || '')) return { N: 'norte', S: 'sul', E: 'este', W: 'oeste', O: 'oeste' }[t];
  if (t !== '€' && solta && (r = unidade(t, um ? 0 : 1))) return r;
  if ((r = /^([−+]?)([\d,]+)(°C|°|′)$/.exec(t))) return (r[1] ? SINAL[r[1]] + ' ' : '') + r[2] + ' ' + (r[3] === '′' ? (r[2] === '1' ? 'minuto' : 'minutos') : unidade(r[3], r[2] === '1' ? 0 : 1));
  if ((r = /^([−+]?)(\d+)\/(\d+)$/.exec(t))) return (r[1] ? SINAL[r[1]] + ' ' : '') + (+r[2] >= 100 && +r[3] > 100 && +r[3] !== 1000 ? `${r[2]} ou ${r[3]}` : fracDita(r[2], r[3]));
  // letras e números
  if (/^[IVXLCDM]{2,}$|^(LAL|ALA)$/.test(t)) return [...t].join(' '); if (/^(lh|nh|ch|qu|gu|ct|it|kx)$/i.test(t)) return [...t.toLowerCase()].join(' '); // «escreve-se com lh», «y = kx»
  if (/^\p{L}{1,4}(-\p{L}{1,4})+$/u.test(t) && !/^[^-]+-se$/.test(t)) return t.replace(/([rs])-([rs])/gi, (m, x, y) => x.toLowerCase() === y.toLowerCase() ? '-' + y + y : m); // pás-sa-ro: «pás» diria «pách»
  if (ORDEM[t] && (t === 'UM' && !a && !d || numero(a))) return ORDEM[t][+um];
  if ((r = /^([a-zA-Z])\(([−+]?)([\w,]+)\)$/.exec(t))) return `${r[1]} de ${r[2] ? SINAL[r[2]] + ' ' : ''}${r[3]}`;
  if ((r = /^\|([^|]+)\|$/.exec(t))) return 'módulo de ' + palavra(r[1]);
  if ((r = /^(−*)\(([^()]+)\)([⁰-⁹²³¹ⁿ⁻]+)$/.exec(t))) return `${'menos, '.repeat(r[1].length)}${palavra(r[2])} entre parênteses, ${potencia(r[3])}`;
  if ((r = /^([−+(]*[−+])(.+)$/.exec(t))) return [...r[1]].filter(c => SINAL[c]).map(c => SINAL[c]).join(', ') + ' ' + palavra(r[2].replace(/[()]/g, ''));
  if ((r = /^([\d,\p{L}ρ]+)([⁰-⁹²³¹ⁿ⁻]+)$/u.exec(t))) return palavra(r[1]) + ' ' + potencia(r[2]); if (/^[⁰-⁹²³¹ⁿ⁻]+$/.test(t)) return potencia(t);
  if ((r = /^∠(.+)$/.exec(t))) return 'ângulo ' + r[1]; if ((r = /^(\d+)([a-z])$/.exec(t))) return `${r[1]} ${r[2]}`; if (/[₀-₉]/.test(t)) return [...t].map(c => c >= '₀' && c <= '₉' ? c.charCodeAt(0) - 8320 : c).join(' ');
  if (/^[12]$/.test(t) && !fim && d && (ORDEM[d] || feminina(d = d.replace(FIM, ''), a))) return t === '1' ? 'uma' : 'duas';
  if ((r = /^([^/]+)\/([^/]+)$/.exec(t))) return conta(r[1]) && conta(r[2]) && !(VIVAS.test(r[1]) && VIVAS.test(r[2])) ? `${palavra(r[1])} a dividir por ${palavra(r[2])}` : `${r[1]}, ${r[2]}`;
  return t.replace(/(\d)[\u00a0\u202f ](?=\d{3})/g, '$1').replace(/_{2,}|(^|\p{Ll})_(?=\p{Ll})/gu, (m, x) => (x || '') + ' espaço ').replace(/_/g, ' ').replace(/-?\|-?/g, ', ').replace(/‿/g, ' ').replace(/(\d)–(\d)/g, '$1 a $2').replace(/(\p{L})–(\p{L})/gu, '$1-$2').replace(/ρ(?=\p{L})/gu, 'ró ').replace(/ρ/g, 'ró').replace(/Δ/g, 'delta ').replace(/ℕ/g, 'N').replace(/ℤ/g, 'Z').replace(/π/g, 'pi').replace(/∩/g, '').replace(/[«»“”"()[\]{}]/g, '').trim();
}

/** Um sinal que está sozinho entre espaços. n: quantas palavras tem o bloco. */
function sinal(t, a, d, n, primeiro) {
  if (/^[—–],$/.test(t)) return ','; // «— riu-se o avô —, o meu chapéu…»
  if (/^(«»|“”|\(\))$/.test(t)) return PONTO[t]; if (/^[−+]\([−+]\)$/.test(t)) return `${SINAL[t[0]]} com ${SINAL[t[2]]}`; // −(+)
  const s = /^[«“"(]*([^«»“”"()[\]]+)[»”")]*([.,;:!?…]*)$/.exec(t); if (s && s[1] + s[2] !== t) return sinal(s[1] + s[2], a, d, n, primeiro); // «=», (+), «___.»
  const f = /^([^.,;:!?…]+)([.,;:!?…]+)$/.exec(t); if (f) { const r = sinal(f[1], a, d, n, primeiro); return r && r + f[2].replace(/…/g, ''); }
  if (/^_{2,}$/.test(t)) return 'espaço'; if (/^[×÷−+=<>≤≥≠≈∥⇔]+$/.test(t)) return [...t].map(c => SINAL[c]).join(' ');
  if (/^\?/.test(t)) return (opera(a) || opera(d) ? 'quanto' : PONTO['?']) + t.slice(1); // «3 + ? = 5», mas «a letra com ?»
  if (t === '/') return a && d && !VIVAS.test(a) && conta(a) && (conta(d) || /^\(/.test(d)) ? 'a dividir por' : ',';
  if (t === '…' || t === '...') return n === 1 ? PONTO['…'] : /\d,?$/.test(a || '') ? 'e assim por diante' : primeiro || !a || /[,:]$/.test(a) ? '' : 'espaço'; if (t === '…,') return ','; if (t === '….' || t === '…:') return (r => r && r + t[1])(sinal('…', a, d, n, primeiro)); if (/^:[,.]$/.test(t)) return 'a dividir' + t[1];
  if (/^[—–-]$/.test(t)) return n === 1 ? PONTO[t] : t === '-' && conta(a) && conta(d) ? 'menos' : primeiro || !a || /[.,;:!?…]$/.test(a) ? '' : ',';
  if (/^[→·•]$/.test(t)) return n === 1 ? '' : ','; if (t === '%') return !a || /^[^\d_…]*\p{L}{2}[\p{L},.:;]*$/u.test(a) ? 'percentagem' : 'por cento'; if (t === '€') return n === 1 ? 'euros' : '€'; if (t === '£') return 'libras'; if (t === '°C') return 'graus Celsius';
  if (/^[«»“”"()]+$/.test(t)) return n === 1 ? PONTO[t] || '' : ''; return n === 1 || /^[.,;!]$/.test(t) ? PONTO[t] ?? '' : '';
}

/** «:» entre espaços: a conta de dividir, uma escala (1 : 50 000), uma pausa a seguir a um espaço em branco ou o nome do próprio sinal. */
function doisPontos(T, i) {
  const a = T[i - 1], d = T[i + 1], num = x => !!x.frac || conta(x.t.replace(/[?!:]+$/, '')) || /^\(|\)$/.test(x.t);
  if (!a || !d) return a?.t === 'e' ? 'a dividir' : PONTO[':']; if (/[.,;:!?…]$/.test(a.t)) return PONTO[':'];
  if (a.t === '1' && parseInt(d.t.replace(/\D/g, '')) >= 50 && T[i + 2]?.t !== '=') return 'para';
  return num(a) || num(d) || !T.slice(0, i).some(x => /^(_{2,}|…$)/.test(x.t)) ? 'a dividir por' : ',';
}

const MESES = /^(January|February|March|April|May|June|July|August|September|October|November|December)\b/, soletra = x => [...x.toUpperCase()].join(' ');
/** Inglês e francês: terminações, apóstrofos, datas e preços, que a voz não sabe dizer como estão escritos. a, d: as palavras ao lado; segue: a próxima é da mesma língua? */
function fora(t, lg, a, d, segue) {
  const [, c, f] = /^[«“"(]*(.*?)([»”").,;:!?…]*)$/.exec(t), p = f.replace(/[»”")]/g, ''); let r;
  if (lg === 'en') {
    if ((r = /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)$/.exec(c)) && !d) return { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' }[c] + p; // os dias numa agenda
    if (/^(es|ied|swi)$/.test(c)) return soletra(c) + p; if (/^[’']s$/.test(c)) return 'apostrophe S' + p; if ((r = /^£(\d+)$/.exec(c))) return r[1] + (r[1] === '1' ? ' pound' : ' pounds') + p;
    if ((r = /^(\d\d?):00$/.exec(c))) return +r[1] + (r[1] > 12 ? ' hundred' : ' o’clock') + p; if (!p && MESES.test(d || '') && (r = /^(\d\d?)(st|nd|rd|th)?$/.exec(c))) return `the ${r[1]}${r[2] || (/^1.$/.test(r[1]) ? 'th' : ['th', 'st', 'nd', 'rd'][r[1] % 10] || 'th')} of`; return '';
  }
  if (/^-(e[srz]?|ent|ons)$/.test(c)) return soletra(c.slice(1)) + p; if (/^([a-z]|qu)[’']$/i.test(c) && (p || !segue)) return soletra(c.slice(0, -1)) + ' apostrophe' + p;
  if ((r = /^(\d+),\d\d$/.exec(c)) && /^(euros?|€)/.test(d || '')) return r[1] + (r[1] === '1' ? ' euro' : ' euros'); if (/^(euros?|€)$/.test(c) && (r = /^\d+,(\d\d)$/.exec(a || ''))) return r[1] + p; return '';
}

/** A numeração romana diz-se como um número quando conta alguma coisa: «grau VIII», «séculos V e VI», «no XII», «III milénio». Senão soletra-se. */
function romanos(T) {
  const so = i => (T[i]?.t || '').replace(NU, '').replace(FIM, '').replace(/^[«“"([]+/, ''), eR = i => T[i]?.lg === 'pt' && /^[IVX]+$/.test(so(i)), R = []; let modo = '';
  T.forEach((w, i) => {
    if (!eR(i)) return; const a = so(i - 1), n = romano(so(i)); let m = '';
    if (/^s[ée]c(ulos?|\.)?$/i.test(a) || /^mil[ée]nio$/i.test(so(i + 1))) m = 'o'; else if (/^(graus?|intensidades?)$/i.test(a) || a === 'de' && so(i + 1) === 'a' && eR(i + 2)) m = 'n';
    else if (/^(no|ao)$/i.test(a) && so(i).length > 1) m = modo || 'n'; else if (/^(e|ou)$/.test(a) || (a === 'a' ? R[i - 2] : /,$/.test(T[i - 1]?.t || '') && R[i - 1])) m = modo;
    if (m) R[i] = (modo = m) === 'o' && n <= 10 ? ordinal(n, 'o') : String(n);
  }); return R;
}

/** Como se diz cada palavra de um bloco. T: [{ t: como está escrito, lg, frac: [a, b] }]. Devolve os textos ('' não se diz). */
export function ditos(T) {
  const n = T.length, rom = romanos(T), R = T.map((w, i) => {
    const t = w.t.replace(/^[«“]\?[»”]/, '?'), a = T[i - 1]?.t, d = T[i + 1]?.t; /* «O «?» marca o 4527» */ if (/^[a-h]\)$/.test(t) && (!i || /[.:;,!?…)][»”"]*$/.test(a))) return t[0].toUpperCase() + ','; /* a alínea «a)» */ if (w.frac) return fracDita(...w.frac) + t.replace(/^[⁰-⁹²³¹ⁿ⁻]+/, e => ' ' + potencia(e)).replace(/[»”")\]}]/g, '');
    if (/^[,;.]$/.test(t) && T[i - 1] && T[i - 1].lg !== 'pt') return ''; // depois de uma frase estrangeira já acabada: «*I can't sing.*, *…*»
    if (w.lg !== 'pt' && t !== w.t && t[0] === '?') return (w.lg === 'en' ? 'question mark' : 'point d’interrogation') + t.slice(1);
    if (w.lg === 'fr' && /^[?!]$/.test(t)) return t; // «appelles ?»: junta-se à palavra de trás
    if (w.lg !== 'pt') { const x = fora(t, w.lg, a, d, T[i + 1]?.lg === w.lg); if (x) return x; if (/^_{2,}[.,;:!?]*$|^…$/.test(t)) return (w.lg === 'en' ? 'blank' : 'trou') + t.replace(/^[_…]+/, ''); if (/^[/→·|–—]$/.test(t)) return ','; if (/^[€£][.,;:!?]*$/.test(t)) return (t[0] === '€' ? 'euro' : w.lg === 'en' ? 'pound' : 'livre') + (a === '1' ? '' : 's') + t.slice(1); if (t === '−') return w.lg === 'en' ? 'minus' : 'moins'; if (/^[?!.,;:]$/.test(t)) return t === '?' && d ? (w.lg === 'en' ? 'question mark' : 'point d’interrogation') : ''; return t.replace(/_{2,}/g, w.lg === 'en' ? ' blank ' : ' trou ').replace(/(\p{L})\/(\p{L})/gu, '$1, $2').replace(/[«»“”"()]/g, '').replace(/^[^\p{L}\p{N}]+$/u, m => /[+=&%]/.test(m) ? m : '').trim(); }
    if (a && /^[—–-][.,;:!?]$/.test(t)) return t[1]; // o radical «all-:»
    if (!/[\p{L}\p{N}ρℕℤ∠⁰-⁹]/u.test(t)) {
      if (T.slice(i + 1, i + 5).map(x => x.t).join(' ').replace(/[^\p{L}\s]/gu, '').trim().startsWith(PONTO[t] || '?')) return ''; // «: – dois pontos» diz-se uma vez
      return t === ':' ? doisPontos(T, i) : sinal(t, T[i - 1]?.frac ? '1' : a, T[i + 1]?.frac ? '1' : d, n, !i);
    }
    let [, nu, cauda] = /^([^]*?)([.,;:!?…»”"\])}]*)$/.exec(t); for (let k = nu.split('(').length - nu.split(')').length, x; k > 0 && (x = cauda.indexOf(')') + 1); k--) { nu += cauda.slice(0, x); cauda = cauda.slice(x); } // o fecho que faz falta ao miolo: f(x), (−2)
    let p = cauda.replace(/[»”"\])}]/g, ''); if (p.length > 1 && !/^…/.test(p)) p = /[?!]/.exec(p)?.[0] || p[0]; nu = nu.replace(/[«»“”"{}[\]]/g, '');
    if (cauda[0] === '.' && (/^(a\.\s?C|d\.\s?C|M\.a|a\.l|sing|pl|masc|fem|séc|aprox|Ex)$/.test(nu) || nu === 'R' && cauda[1] === ':')) { nu += '.'; p = cauda.slice(1).replace(/[»”"\])}]/g, '')[0] || (n > 1 && (!d || /^[«“"(]*\p{Lu}/u.test(d) && nu !== 'séc.') ? '.' : ''); }
    if (!/^\p{L}\([^()]+\)$|^[−+]*\([^()]+\)[⁰-⁹²³¹ⁿ⁻]+$/u.test(nu)) nu = nu.replace(/[()]/g, '');
    if (/(\p{Lu})\1\1/u.test(nu) && /\p{Ll}-|-\p{Ll}/u.test(nu)) nu = nu.replace(/(\p{Lu})\1\1+/gu, '$1').replace(/-/g, '').toLowerCase(); // «ca-DEEEI-ra»: quem lê estica a sílaba; a voz tropeçava
    return ((rom[i] ?? palavra(nu, a, d, p)) + p).trim();
  });
  // «Parte o 23 em 20 e 3»: sem uma pausa, ouvia-se outra vez vinte e três
  for (let i = 0; i + 2 < n; i++) if (R[i + 1] === 'e' && T[i].lg === 'pt' && /^[1-9]\d*0$/.test(R[i]) && +R[i] !== 100 && /^[1-9]\d*\D?$/.test(R[i + 2]) && parseInt(R[i + 2]) < 10 ** /0+$/.exec(R[i])[0].length) R[i] += ',';
  for (let i = 1; i + 1 < n; i++) if (T[i - 1].t === 'h' && /^\d\d?$/.test(T[i].t) && /^min\b/.test(T[i + 1].t) && T[i].lg === 'pt') R[i] = 'e ' + R[i]; // «1 h 30 min»: uma hora e trinta minutos
  parenteses(T, R); // uma pausa sozinha junta-se à palavra de trás
  for (let i = 1; i < n; i++) { const r = /^\(\p{L}{1,3}\)/u.test(T[i].t) && /^(\p{L}{3,})([.,;:!?]*)$/u.exec(R[i]); if (r && R[i - 1].replace(/s?,?$/, '').toLowerCase() === r[1].replace(/s$/, '')) { R[i] = ''; R[i - 1] = R[i - 1].replace(/,$/, '') + r[2]; } } // «quilogramas (kg)»: diz-se uma vez
  for (let i = 0; i < n; i++) if (/^[,:;]$/.test(R[i]) || T[i].lg === 'fr' && /^[?!]$/.test(R[i])) { const p = R[i]; R[i] = ''; let b = i - 1; while (b >= 0 && !R[b]) b--; if (b >= 0 && /[\p{L}\p{N}%€]$/u.test(R[b])) R[b] += p; }
  return R;
}
/** Nas contas, os parênteses dizem-se: 2 × (3 + 4). No texto corrido são só uma pausa. */
function parenteses(T, R) {
  for (let i = 0; i < T.length; i++) {
    const t = T[i].t, k = t.indexOf('('); if (k < 0 || /^\p{L}\([^()]+\)|^[−+]?\([−+]\)$/u.test(t)) continue; let j = i, f = 0; for (; j < T.length; j++) { f += (T[j].t.match(/\(/g) || []).length - (T[j].t.match(/\)/g) || []).length; if (f <= 0) break; } if (j >= T.length) continue;
    const dentro = T.slice(i, j + 1), antes = t.slice(0, k), depois = T[j].t.slice(T[j].t.lastIndexOf(')') + 1), eConta = j > i && dentro.some(x => opera(x.t)) && dentro.every(x => x.frac || opera(x.t) || conta(x.t.replace(/[()]/g, '')) || /^[()]+[²³]?$/.test(x.t)) && (/[\d\p{L}−]$/u.test(antes) || opera(T[i - 1]?.t) || opera(T[j + 1]?.t) || /^[²³⁴-⁹]/.test(depois) || i === 0 && T[j + 1] && /^[=:×÷+−]/.test(T[j + 1].t));
    if (eConta) { const m = /^([−+]?)([\d\p{L}]*)$/u.exec(antes); R[i] = [m?.[1] && SINAL[m[1]], m?.[2], 'abre parênteses', t.length > k + 1 ? palavra(t.slice(k + 1).replace(/[()]/g, '')) : ''].filter(Boolean).join(' '); const e = /^[⁰-⁹²³¹ⁿ⁻]+/.exec(depois)?.[0]; R[j] = [T[j].frac ? fracDita(...T[j].frac) : palavra(T[j].t.slice(0, T[j].t.lastIndexOf(')')).replace(/[()]/g, '')), 'fecha parênteses', e && potencia(e)].filter(Boolean).join(' ') + (depois.slice(e?.length || 0)); i = j; continue; }
    if (k === 0 && i && !/^\([−+]?[\d,]+\)/.test(t)) { let b = i - 1; while (b >= 0 && !R[b]) b--; if (b >= 0 && /[\p{L}\p{N}%€]$/u.test(R[b]) && T[b].lg) R[b] += ','; } if (j < T.length - 1 && /[\p{L}\p{N}]$/u.test(R[j]) && !depois && !opera(T[j + 1].t) && !(i === j && /^\([−+]?[\d,]+\)$/.test(t))) R[j] += ',';
  }
}
export const dito = (p, lg = 'pt') => ditos([{ t: p, lg }])[0];

/** Das palavras encostadas, junta-se a pontuação (Nota + :), as partes da mesma palavra (re + ler), os números com o seu sinal (3 + .º) e as potências (x + ²). As contas ficam separadas. */
export const soPonto = b => /^[.,;:!?…)»”"']+$/.test(b);
export const cola = (a, b) => soPonto(b) ? /[\p{L}\p{N}%€°º²³»)”"’?]$|\p{L}-$|\.\p{L}\.$/u.test(a) : b === '-' ? /\p{L}{2}$/u.test(a) : /^[⁰-⁹²³¹ⁿ⁻]/.test(b) ? /[\p{L}\p{N})]$/u.test(a) : /\p{L}[-’']?$/u.test(a) && /^-?\p{L}/u.test(b) || /\d$/.test(a) && /^\.?[ºª%€°]/.test(b);
