// Em que língua está uma frase? Nas unidades de Inglês e Francês há perguntas inteiras na língua («Qui est-ce ?») e têm de ser lidas pela voz certa.
const lista = s => new Set(s.split(' '));
export const PT = lista('o os um uma uns umas do dos da das ao aos à às no nos na nas num numa de em com por para sem sobre entre que quem qual quais quando onde como porque não sim é são está estão ser estar tem têm há foi mais menos muito pouco já ainda também só ou se ele ela eles elas eu tu nós meu minha teu tua seu sua este esta isto isso esse essa aquele depois antes singular plural verbo nome frase pergunta resposta completa escolhe ordena liga lê ouve escreve palavra significa tens tenho gosto gostas');
export const EN = lista("the an is are am was were be been in on at of to and with my your his her its our their this that these those there i you he she it we they do does did don't doesn't didn't have has had can can't will would should what where when who how why which not some any much many than more most going");
export const FR = lista("le la les des du un une est sont suis es sommes êtes ai as avons avez ont et ou avec mon ma mes ton ta tes son sa ses notre votre leur ce cet cette ces il elle ils elles je tu nous vous on ne pas qui que quoi où quand comment pourquoi à au aux dans sur sous chez pour j'ai c'est n'est qu'est");
/** Palavras que existem em mais do que uma das línguas e por isso não provam nada. */
export const AMB = lista('a e as no me te do am an on i ou une la les que se me tu es son sa on de um');
// começos de pergunta e letras que só existem em português (o inglês não tem acentos; o francês não tem á, í, ó, ú)
export const COMECO = /^(completa|escolhe|escreve|toca|ouve|lê|liga|ordena|separa|forma|põe|junta|quem|onde|quando|quantos|quantas|como|com|verbos)(?=[\s«,:]|$)/i, SO_PT = { en: /[çáéíóúâêôàãõ]/, fr: /[áíóúãõ]|ês$/ };
export const palavras = s => s.toLowerCase().replace(/[’‘]/g, "'").match(/[\p{L}']+/gu) || [];
const MAIS = { en: lista("let's isn't aren't i'm it's he's she's they're we're you're that's there's look listen"), fr: lista("quel quelle quels quelles combien fait âge heure ça c'est qu'est l'image regarde écoute lis d'emma qu'on qu'il jour") }, TB = lista('observa olha repara imagem três segundo lembra pensa cada qualquer outra outro então falta usa diz lugar casa cor exemplo certo errado nota aqui assim figura texto mapa letra plural francês inglês');
/** 1: a frase está em lg (en ou fr); −1: está em português; 0: não se sabe (só nomes, por exemplo). */
export function juizo(f, lg) {
  const P = palavras(f), F = lg === 'en' ? EN : FR; if (!P.length) return 0; if (COMECO.test(f.trim()) || P.some(w => SO_PT[lg].test(w) && w !== 'café' || !AMB.has(w) && !F.has(w) && (PT.has(w) || TB.has(w)))) return -1;
  const n = P.filter(w => MAIS[lg].has(w) || !AMB.has(w) && F.has(w)).length; return n > 1 || n && P.length < 6 ? 1 : 0;
}
