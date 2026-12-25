// Escreve por extenso, em português de Portugal, o que a voz gravada tem de dizer: números, dinheiro, letras e siglas.
// Entra o que a app já diz (ver app/nucleo/dizer.js), palavra a palavra, e sai uma expressão por palavra: assim cada palavra do ecrã sabe quando é dita.
const U = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'catorze', 'quinze', 'dezasseis', 'dezassete', 'dezoito', 'dezanove'], D = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'], C = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
const ate999 = (n, f) => {
  if (n === 100) return 'cem'; const c = Math.floor(n / 100), r = n % 100, P = []; if (c) P.push(f && c > 1 ? C[c].replace(/os$/, 'as') : C[c]);
  if (r) { const u = r < 20 ? r : r % 10, g = x => f && x === 1 ? 'uma' : f && x === 2 ? 'duas' : U[x]; P.push(r < 20 ? g(r) : [D[Math.floor(r / 10)], u && g(u)].filter(Boolean).join(' e ')); } return P.join(' e ');
};
/** Um número inteiro por extenso. f: no feminino, «duzentas e uma». */
export function inteiro(t, f = false) {
  t = String(t).replace(/^0+(?=\d)/, ''); if (t.length > 12) return [...t].map(d => U[d]).join(' '); const n = +t; if (!n) return 'zero';
  const G = [n % 1e3, Math.floor(n / 1e3) % 1e3, Math.floor(n / 1e6) % 1e3, Math.floor(n / 1e9)], milhoes = G[2] + G[3] * 1e3, P = [];
  if (milhoes) P.push([milhoes === 1 ? 'um milhão' : (G[3] ? inteiro(milhoes) : ate999(milhoes)) + ' milhões', 0]); if (G[1]) P.push([G[1] === 1 ? 'mil' : ate999(G[1], f) + ' mil', G[1]]); if (G[0]) P.push([ate999(G[0], f), G[0]]);
  return P.map(([x, g], i) => (i && i === P.length - 1 && (g < 100 || g % 100 === 0) ? 'e ' : '') + x).join(' ');
}
/** Um número como está escrito, com ou sem vírgula: «3,05» é «três vírgula zero cinco». */
export function numero(t, f = false) {
  const [a, b] = t.split(','); if (b == null) return inteiro(a, f); const z = /^0*/.exec(b)[0].length, r = b.slice(z);
  return `${inteiro(a, f)} vírgula ${[...Array(z).fill('zero'), r && (r.length > 3 ? [...r].map(d => U[d]).join(' ') : inteiro(r, f))].filter(Boolean).join(' ')}`;
}
const LETRA = { a: 'á', b: 'bê', c: 'cê', d: 'dê', e: 'é', f: 'éfe', g: 'guê', h: 'agá', i: 'i', j: 'jota', k: 'capa', l: 'éle', m: 'éme', n: 'éne', o: 'ó', p: 'pê', q: 'quê', r: 'érre', s: 'ésse', t: 'tê', u: 'u', v: 'vê', w: 'dáblio', x: 'xis', y: 'ípsilon', z: 'zê' };
export const soletra = t => [...t.toLowerCase()].map(c => LETRA[c] || c).join(' ');
const SIGLA = { NE: 'nordeste', SE: 'sudeste', NO: 'noroeste', NW: 'noroeste', SO: 'sudoeste', SW: 'sudoeste', NNE: 'nor-nordeste', ENE: 'és-nordeste', ESE: 'és-sudeste', SSE: 'su-sudeste', SSO: 'su-sudoeste', SSW: 'su-sudoeste', OSO: 'oés-sudoeste', WSW: 'oés-sudoeste', ONO: 'oés-noroeste', WNW: 'oés-noroeste', NNO: 'nor-noroeste', NNW: 'nor-noroeste', UA: 'unidades astronómicas', ADN: 'á dê éne', SI: 'ésse i' };
const PALAVRA = { Mohorovičić: 'Mohorovitchitch', EscolaPlay: 'Escola Plei', ss: 'dois ésses', rr: 'dois érres', sc: 'ésse cê', ç: 'cê de cedilha', etc: 'et cétera', kg: 'quilogramas', vs: 'versus', 'Sr.': 'Senhor', 'Dr.': 'Doutor', 'Sra.': 'Senhora' };
/** Depois de um número, estas palavras não são o nome do que se conta: «313 igual a», «200 são». */
const VERBO = /^(são|está|ainda|noutra|arredonda|mostra|dela|nela|dessa|dessas|destas|essas|estas|pela|pelas|numa|então|vão|dão|igual a)$/;
/** Um A, um O ou um E maiúsculos no meio da frase são o nome de uma coisa («a barra A tem») quando a seguir vem uma destas palavras; senão são o começo de um título ou de uma resposta («Lê outra vez «O chapéu»»). */
// «A é mais espessa do que B»: antes destas palavras, «A» é a letra de uma figura, mesmo a começar a frase
const FIGURA = /^(é|está|tem|fica|dá|diz|são|vale|assinala|só|igual a)$/;
const DEPOIS = /^(é|e|ou|está|estão|tem|têm|há|não|d[aeo]s?|até|com|medem?|assinala|marca|mostra|representa|resulta|corresponde|levam?|parece|por|as?|os?|à|em|menos|mais|igual|ficam?|era|eram|chove|subiu|saiu|chegam|dá|são|teria|passas|para|pela|uma?|arrefeceu)$/;
const REIS = /^(Afonso|Sancho|Dinis|Pedro|Fernando|João|Duarte|Manuel|Sebastião|Henrique|Filipe|Luís|Carlos|Miguel|José|António|Nuno|Francisco)\b/, RAINHAS = /^(Maria|Teresa|Isabel|Inês|Amélia|Urraca|Beatriz|Leonor|Catarina|Mafalda|Filipa)/;
/** «o a leva acento», «perde o e», «o o final»: aqui são os nomes das letras. «O e depois de mil» e «antes do e» são a palavra «e». */
const nomeada = (t, a, d, p) => t === 'a' && a === 'o' || t === 'o' && (/^o$/i.test(a) || /^soa/.test(d)) || t === 'e' && (/^o$/i.test(a) && (/^(perdem?|guarda|mantém|[Ss]em)$/.test(p) || /^(de|em|antes|mantém)$/.test(d)) || a === 'um' && d === 'antes');
const FIM = /[.,;:!?…]+$/, comeca = (W, i) => { for (let k = i - 1; k >= 0; k--) if (W[k]) return /[.:!?…]["»)]?$/.test(W[k]); return true; };

/** Sílabas separadas: em «ca-sa» o «s» fica entre vogais e soa a «z». «Chama-se» e «Terra-Sol» ficam como estão. */
const silabas = t => t.replace(/(?<![-\p{L}])\p{L}{1,4}(?:-\p{L}{1,4})+(?![-\p{L}])/gu, p => /-se$/i.test(p) ? p : p.replace(/(?<=[aeiouáéíóúâêôãõ]-)s(?=[aeiouáéíóúâêôãõ])/gi, s => s === 'S' ? 'Z' : 'z'));
/** W: as palavras ditas de uma frase portuguesa. fem(palavra): é um nome feminino? Devolve o que a voz diz em cada uma. */
export function extenso(W, fem = () => false) {
  const so = w => (w || '').replace(FIM, ''), R = W.map((w, i) => {
    if (!w) return ''; const cauda = FIM.exec(w)?.[0] || '', t = w.slice(0, w.length - cauda.length), d = W[i + 1], a = W[i - 1]; let r; const poe = x => x + (/…/.test(cauda) ? ',' : cauda);
    if (w === 'D.') return REIS.test(d || '') ? 'Dom' : RAINHAS.test(d || '') ? 'Dona' : 'dê.'; if (/^\p{L}( \p{L})+$/u.test(t)) return poe(soletra(t).replace(/ +/g, ' ')); if (PALAVRA[w]) return PALAVRA[w]; if (PALAVRA[t]) return poe(PALAVRA[t]);
    // dinheiro: «3,50 €» são «três euros e cinquenta cêntimos»
    if (t === '€') { const n = /(\d+)(?:,(\d+))?$/.exec(so(a)); return poe(!n ? 'euros' : n[2] && +n[2] ? (+n[2] === 1 ? 'cêntimo' : 'cêntimos') : +n[1] === 1 ? 'euro' : 'euros'); }
    if ((r = /^(\d+),(\d{1,2})$/.exec(t)) && !cauda && so(d) === '€') { const c = +r[2].padEnd(2, '0'), e = +r[1]; return !c ? inteiro(e) : (e ? `${inteiro(e)} euro${e === 1 ? '' : 's'} e ` : '') + inteiro(c); }
    if ((r = /^£(\d+)$/.exec(t))) return poe(inteiro(r[1], true) + ' libras');
    // 2 × 5 são «duas vezes cinco», mas 2 × 2 × 2 são «dois vezes dois vezes dois»
    const v = t === 'vezes' ? i : i + 1, seguidas = W[v] === 'vezes' && (W[v - 2] === 'vezes' || W[v + 2] === 'vezes');
    if (/^[1-9]\d*0{6}$/.test(t) && !cauda && /^(?!mais|menos|vezes)\p{L}{3,}s\b/u.test(so(d))) return inteiro(t) + ' de'; // dois milhões de centímetros
    if (/^\d+$/.test(t)) return poe(inteiro(t, !cauda && !!d && !seguidas && !VERBO.test(so(d)) && fem(so(d).split(' ')[0], a))); if (t === 'vezes' && a === '1' && !seguidas) return poe('vez');
    if (/^\d+,\d+$/.test(t)) return poe(/…/.test(cauda) ? `${inteiro(t.split(',')[0])} vírgula ${[...t.split(',')[1]].map(x => U[x]).join(' ')}` : numero(t, !cauda && /^(?!vezes$|mais$).+[ae]s$/.test(so(d).split(' ')[0]) && fem(so(d).split(' ')[0])));
    if ((r = /^([\d,]+)%$/.exec(t))) return poe(numero(r[1]) + ' por cento'); if ((r = /^(\d+(?:,\d+)?)([A-Za-z])$/.exec(t))) return poe(numero(r[1]) + ' ' + soletra(r[2])); if ((r = /^([A-Za-z])(\d+)$/.exec(t))) return poe(soletra(r[1]) + ' ' + inteiro(r[2]));
    // letras: uma maiúscula no meio da frase, uma consoante sozinha, ou uma vogal que venha em lista ou a seguir a «letra»
    const artigos = /^[ao]$/i.test(t) && (!!cauda || /,$/.test(a || '')) && W.slice(i, i + 4).some(x => /^[ao]s$/i.test(so(x))), lista = x => /^[a-zà-ú]$/i.test(so(x)), sozinha = t === 'A' && (FIGURA.test(so(d)) || /^(e|ou|mais|menos)$/.test(d) && lista(W[i + 2])), letra = !artigos && /^[A-Za-z]$/.test(t) && (/^[b-df-hj-np-tv-z]$/i.test(t) || (/[A-Z]/.test(t) ? !!cauda || sozinha || /^(dois|três)$/i.test(a || '') || !comeca(W, i) && (!d || !/^[AEO]$/.test(t) || DEPOIS.test(so(d).split(' ')[0]) || lista(d) || t === 'A' && /^(se|que)$/.test(d)) : /^(letras?|vog(?:al|ais))$/i.test(a || '') || (!!cauda && lista(d)) || (lista(a) && /,$/.test(a) && (!!cauda || !d))));
    // «a × 10ⁿ», «a = c», «com a maior ou igual a 1»: numa conta, o «a» é uma letra
    const conta = t === 'a' && (so(d) === 'vezes' || so(d) === 'igual a' && lista(W[i + 2]) && !/^[aoà]$/i.test(so(W[i + 2])) || /^(maior|menor)$/.test(d || '') && W[i + 2] === 'ou' && /^igual/.test(W[i + 3] || '') || a === 'de' && /^valor$/i.test(W[i - 2] || '') && (!!cauda || /^(quando|para|é|e)$/.test(d || '')));
    if (letra || conta || nomeada(t, W[i - 1] || '', d || '', W[i - 2] || '')) return poe(LETRA[t.toLowerCase()] + (/^[aeors]$/i.test(t) && /^(dois|três)$/i.test(a || '') ? 's' : '')); if ((r = /^-(\p{L}+)$/u.exec(t))) return poe(/^[b-df-hj-np-tv-z]$/.test(r[1]) ? LETRA[r[1]] : r[1]); const grito = /^\p{Lu}{3,}$/u.test(so(d)) && !SIGLA[so(d)]; if (SIGLA[t] && !/^(NO|SO)$/.test(t) && !grito && (t !== 'SE' || cauda || !d)) return poe(so(a).toLowerCase() === SIGLA[t] || a === 'abrevia' ? soletra(t) : SIGLA[t]);
    if (/^[A-Z]{2,5}$/.test(t) && !grito && (!/[AEIOU]/.test(t) || /^(AB|BC|CD|AC|AD|BD|DE|EF|FG|DF|FD|CA|BA|ABC|ABCD|DEF|AABB|ABAB|ABBA|AA|BB)$/.test(t)) && !/^(PLOF|CRAC|CHAP|TOC|SPLASH)$/.test(t)) return poe(soletra(t));
    return poe(silabas(t).replace(/\d+(?:,\d+)?/g, x => numero(x)).replace(/(?<=^| )[b-df-hj-np-tv-z](?= |$)/gi, x => LETRA[x.toLowerCase()]));
  });
  return R;
}
