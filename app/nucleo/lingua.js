import { SEMPRE, SO } from '../../conteudo/pt-nas-linguas.js';
// Em que língua está uma frase? Nas unidades de Inglês e Francês há perguntas inteiras na língua («Qui est-ce ?») e têm de ser lidas pela voz certa.
const lista = s => new Set(s.split(' ')), NOMES = lista('inês tomás gonçalo café'); // estes têm acento e aparecem em frases inglesas
export const PT = lista('o os um uma uns umas do dos da das ao aos à às no nos na nas num numa de em com por para sem sobre entre que quem qual quais quando onde como porque não sim é são está estão ser estar tem têm há foi mais menos muito pouco já ainda também só ou se ele ela eles elas eu tu nós você vocês meu minha teu tua seu sua este esta isto isso esse essa aquele depois antes singular plural verbo nome frase pergunta resposta completa escolhe ordena liga lê ouve escreve palavra significa tens tenho tem gosto gostas arruma cada coisa feminino masculino vogal');
export const EN = lista("the an is are am was were be been in on at of to and with my your his her its our their this that these those there i you he she it we they do does did don't doesn't didn't have has had can can't will would should what where when who how why which not some any much many than more most going");
export const FR = lista("le la les des du un une est sont suis es sommes êtes ai as avons avez ont et ou avec mon ma mes ton ta tes son sa ses notre votre leur ce cet cette ces il elle ils elles je tu nous vous on ne pas qui que quoi où quand comment pourquoi à au aux dans sur sous chez pour j'ai c'est n'est qu'est");
/** Palavras que existem em mais do que uma das línguas e por isso não provam nada. */
export const AMB = lista('a à e as no me te do am an on i ou une la que se tu es son sa de um entre mais');
/** As que, ao pé de uma das línguas, só podem ser portuguesas: «Play, go ou do?». O «e» conta quando está sozinho entre espaços, que a letra vem com outro sinal. */
const SOPT = { en: lista('ou que um entre mais posse'), fr: lista('um no do tira cumprimenta veste') }, eDePt = f => /\p{L}[»”*)]* e [«“*(]*\p{L}/u.test(f);
// começos de pergunta e letras que só existem em português (o inglês não tem acentos; o francês não tem á, í, ó, ú)
export const COMECO = /^(completa|escolhe|escreve|toca|ouve|lê|liga|ordena|separa|forma|põe|junta|quem|onde|quando|quantos|quantas|como|com|verbos)(?=[\s«,:]|$)/i, soPt = (w, lg) => (lg === 'en' ? /[çáéíóúâêôàãõ]/ : /[áíóúãõ]|ês$/).test(w) && !NOMES.has(w.replace(/'s$/, ''));
export const palavras = s => s.toLowerCase().replace(/[’‘]/g, "'").match(/[\p{L}']+/gu) || [];
const MAIS = { en: lista("but like let's isn't aren't i'm it's he's she's they're we're you're that's there's look listen"), fr: lista("quel quelle quels quelles combien fait âge heure ça c'est qu'est l'image regarde écoute lis d'emma qu'on qu'il jour") }, TB = lista('observa olha repara imagem três segundo lembra pensa cada qualquer outra outro então falta usa diz lugar casa cor exemplo certo errado nota aqui assim figura texto mapa letra plural francês inglês ouviste barba sardas encaracolado passatempo sujeito');
// Palavras estrangeiras que aparecem soltas no meio de frases portuguesas («Lit, canapé e armoire são móveis»). testes/ditos.mjs --novas mostra as que faltam.
const SOLTAS = {
  fr: lista("grand-père grand-mère grand grands père mère sœur frères tante oncle l'oncle cousine moi mon mes ses sont voici gentils les yeux bleus sportif sportive heureux heureuse comment dit-on dit on il je j'ai j'aime j'adore j'étudie j'écoute j'arrive n'aime n'ai d'abord ensuite après enfin tôt cours commencer commence regarder manger goûter goûtez travailler travaille chanter joue lave lavent arrivent commençons étudie aller être avoir vélo natation ski du danse gymnastique l'athlétisme athlétisme pétanque voile foot élèves préfère beurre et ans treize douze cinq ballons ça fait combien mairie boulangerie gare armoire lit canapé l'école école est qu'est-ce qu'il musée marché l'hôtel piscine cuisine jardin télé cinéma salon salle bains chambre puis tout droit lundi mercredi jeudi vous boire"),
  en: lista("bank mon tue wed thu fri the past simple present continuous four two yesterday green street park road king trousers dress milk apples eggs juice sing swim run ride draw came write wrote did eat ate get got went made walked watched played play on lunch basketball volleyball football cycling swimming train bus walking bike phone route years year week night days onions strawberries potatoes butter fruit money bread straight turn left library traffic lights watch film borrow books send parcel buy medicine catch novel pool post office first second third twenty-first great britain wales england scotland northern ireland edinburgh london cardiff belfast we we're he she is be my parents has hasn't new kite chair chairs window bookcase cat table lamps bedroom kitchen garden bathroom grandmother brother father sister hat jacket jumper skirt red glasses shoes sheep hen pig cow gives us like stop good better monday tuesday wednesday thursday friday saturday sunday by gran promise going will pack orange please opposite go cola children dance tall long short wavy curly"),
};
const SUFIXOS = lista('ed ing er est es ies ied ly if ive eux euse ons ez ent al aux di ée'); // «-ed», «+ ing»
const JUNTA = { fr: /^(l|d|j|n|m|s|c|t|qu)'\p{L}/u, en: /\p{L}(n't|'(s|re|ll|ve|m|d))$/u }; // l'école, won't, Rui's
const ANTES = { fr: lista('la le les un une du des de au aux ma mon'), en: lista('the an to') }, MEIO = { fr: lista('la le les un une de des du à a au en et est ne pas entre sur dans mais tu on me te se son sa es'), en: lista('a an the of to in on at and or for with me i do no am as') };
/** Bocados estrangeiros dentro de uma frase portuguesa: [[início, fim], …]. */
export function soltas(f, lg) {
  const W = [...f.matchAll(/[\p{L}\d]+(?:[’'‘-][\p{L}\d]+)*/gu)].map(m => ({ i: m.index, j: m.index + m[0].length, w: m[0].toLowerCase().replace(/[’‘]/g, "'") })), junto = n => f.slice(W[n - 1].j, W[n].i) === ' ', R = [], F = lg === 'en' ? EN : FR; let u = null;
  const lista = (x, y) => { for (let n = x; n <= y; n++) if (!/^([’']?, ?| ?\/ ?)$/.test(f.slice(W[n - 1].j, W[n].i))) return false; return true; }, daLista = w => F.has(w) || /^[ldjnmsc]$/.test(w); // «le, la, l’, les, un, une»
  for (const x of W) if (SUFIXOS.has(x.w)) { const antes = f.slice(0, x.i); if (/(^|[\s«(])[-‑]$/.test(antes)) { x.suf = 1; x.i--; } else if (/\+ ?$/.test(antes)) x.suf = 1; }
  W.forEach(({ w, suf }, k) => {
    if (!suf && !JUNTA[lg].test(w) && !SOLTAS[lg].has(w) && !SO[lg].has(w) && !(F.has(w) && !AMB.has(w) && !PT.has(w)) && !(lg === 'en' && (/^\d+(st|nd|rd|th)$/.test(w) || k && W[k - 1].w === 'the' && junto(k)))) return; let a = k, n = k;
    while (a && junto(a) && (ANTES[lg].has(W[a - 1].w) && (W[a - 1].w !== 'de' || /^l[ae']/.test(W[a].w)) || lg === 'en' && (w !== 'on' && /^\d+$/.test(W[a - 1].w) || f.slice(W[a - 1].i, W[a - 1].j) === 'Do'))) a--;
    while (a && daLista(W[a - 1].w) && !PT.has(W[a - 1].w) && lista(a, a)) a--;
    while (u && n > u.z + 1 && junto(n) && MEIO[lg].has(W[n - 1].w)) n--; if (u && n > u.z + 1 && lista(n, n)) { while (n > u.z + 1 && lista(n, n) && daLista(W[n - 1].w)) n--; } if (u && n === u.z + 1 && (junto(n) || lista(n, k))) u.z = k; else R.push(u = { a: Math.max(a, u ? u.z + 1 : 0), z: k });
  });
  return R.map(r => [W[r.a].i, W[r.z].j]);
}
/** 1: a frase está em lg (en ou fr); −1: está em português; 0: não se sabe (só nomes, por exemplo). */
export function juizo(f, lg, sempre = SEMPRE[lg]) {
  const P = palavras(f), F = lg === 'en' ? EN : FR; if (!P.length) return 0; if (COMECO.test(f.trim()) || eDePt(f) || P.some(w => soPt(w, lg) || SOPT[lg].has(w) || sempre.has(w) || !AMB.has(w) && !F.has(w) && (PT.has(w) || TB.has(w)))) return -1;
  const n = P.filter(w => MAIS[lg].has(w) || SO[lg].has(w) || !AMB.has(w) && F.has(w)).length; return n > 1 || n && P.length < 6 ? 1 : 0;
}
