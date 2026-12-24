// Treino infinito de Matemática, 3.º ano. s: sorteios de app/nucleo/dado.js.
import { passos, plural } from '../../app/nucleo/dado.js';

const dois = n => String(n).padStart(2, '0'), HM = t => `${Math.floor(t / 60) % 24}:${dois(t % 60)}`, HHMM = t => `${dois(Math.floor(t / 60) % 24)}:${dois(t % 60)}`;
/** 95 → '1 h e 35 min'. */
const tempo = m => [Math.floor(m / 60) && `${Math.floor(m / 60)} h`, m % 60 && `${m % 60} min`].filter(Boolean).join(' e ');
const H12 = ['doze', 'uma', 'duas', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze'], MIN = { 5: 'cinco', 10: 'dez', 15: 'um quarto', 20: 'vinte', 25: 'vinte e cinco', 30: 'meia' };
/** Como se diz a hora do relógio de ponteiros: 9:45 → 'dez menos um quarto'. */
const diz = (h, m) => !m ? `${H12[h % 12]} em ponto` : m <= 30 ? `${H12[h % 12]} e ${MIN[m]}` : `${H12[(h + 1) % 12]} menos ${MIN[60 - m]}`;
const ACOES = [['O filme', 'do filme'], ['O treino', 'do treino'], ['A viagem', 'da viagem'], ['A festa', 'da festa'], ['O jogo', 'do jogo'], ['O passeio', 'do passeio']];
/** Salta primeiro até à hora certa, depois o resto. */
function saltos(t, d) { const l = [], falta = (60 - t % 60) % 60; let x = t, r = d; if (falta && r > falta) { l.push(`${HM(x)} → ${HM(x + falta)} | mais ${falta} min`); x += falta; r -= falta; } if (r >= 60) { const h = Math.floor(r / 60) * 60; l.push(`${HM(x)} → ${HM(x + h)} | mais ${plural(h / 60, 'hora', 'horas')}`); x += h; r -= h; } if (r) l.push(`${HM(x)} → ${HM(x + r)} | mais ${r} min`); return l; }

export default {
  horas: [
    { n: 1, g(s) { const h = s.int(1, 12), m = 5 * s.int(0, 11), f = (a, b) => `${a}:${dois(b)}`, tr = m / 5 || 12; return { ...s.mc(f(h, m), [f(tr, h % 12 * 5), f(h % 12 + 1, m), f(h, (m + 5) % 60), f(h, (m + 30) % 60)]), q: 'Que horas marca o relógio?', visual: { v: 'relogio', h, m }, porque: `O ponteiro pequeno mostra as horas: ${h}. O grande mostra os minutos: conta de 5 em 5 até ao ${tr}. São ${f(h, m)}, ou ${diz(h, m)}.` }; } },
    { n: 1, g(s) { const h = s.int(1, 12), m = 5 * s.int(1, 11); return { ...s.mc(diz(h, m), [diz(h % 12 + 1, m), diz(h, 60 - m), diz(h, m > 30 ? m - 5 : m + 5), diz((h + 10) % 12 + 1, m)]), q: 'Como se diz esta hora?', visual: { v: 'relogio', h, m }, porque: m <= 30 ? `Até à meia hora diz-se quantos minutos passaram: ${h}:${dois(m)} são ${diz(h, m)}.` : `Depois da meia hora diz-se quanto falta para a hora seguinte. Faltam ${60 - m} minutos para as ${H12[(h + 1) % 12]}: ${diz(h, m)}.` }; } },
    { n: 1, g(s) { const h = s.int(1, 12), m = 5 * s.int(0, 11); return { tipo: 'relogio', q: `Põe o relógio a marcar: **${diz(h, m)}**`, certa: `${h}:${dois(m)}`, porque: `São ${h}:${dois(m)}. O ponteiro grande fica no ${m / 5 || 12}. O pequeno fica ${m ? `entre o ${h} e o ${h % 12 + 1}` : `mesmo no ${h}`}.` }; } },
    { n: 2, g(s) { const h = s.int(13, 23), m = 5 * s.int(0, 11), f = (a, b) => `${a}:${dois(b)}`; return { tipo: 'relogio', q: 'É de tarde ou de noite. Põe os ponteiros a marcar a hora do relógio digital.', visual: { v: 'digital', h: f(h, m) }, certa: f(h - 12, m), porque: `Depois do meio-dia, tira 12 às horas.\n${passos(`${h} − 12 = ${h - 12}`)}\n${f(h, m)} é ${f(h - 12, m)} no relógio de ponteiros.` }; } },
    { n: 2, g(s) { const t = 5 * s.int(84, 250), d = 5 * s.int(3, 14), [a] = s.um(ACOES), f = t + d; return { ...s.mc(HM(f), [HM(f + 10), HM(f - 5), HM(f + 60), HM(t + d + 30)]), q: `${a} começa às ${HM(t)} e dura ${tempo(d)}. A que horas acaba?`, visual: { v: 'digital', h: HHMM(t) }, porque: `Salta primeiro até à hora certa.\n${passos(saltos(t, d))}\nAcaba às ${HM(f)}.` }; } },
    { n: 2, g(s) { const t = 5 * s.int(84, 250), d = 5 * s.int(2, 11), [a] = s.um(ACOES); return { tipo: 'num', q: `${a} começou às ${HM(t)} e acabou às ${HM(t + d)}. Quantos minutos passaram?`, visual: { v: 'duracao', de: HHMM(t), ate: HHMM(t + d) }, certa: d, unidade: 'min', porque: `Conta os saltos entre as duas horas.\n${passos(saltos(t, d))}\nAo todo: ${d} minutos.` }; } },
    { n: 3, g(s) { const t = 5 * s.int(84, 230), d = 5 * s.int(13, 30), [a] = s.um(ACOES); return { ...s.mc(tempo(d), [tempo(d + 10), tempo(d - 10), tempo(d + 60), tempo(Math.max(5, d - 60))]), q: `${a} começou às ${HM(t)} e acabou às ${HM(t + d)}. Quanto tempo passou?`, visual: { v: 'duracao', de: HHMM(t), ate: HHMM(t + d) }, porque: `Conta os saltos entre as duas horas.\n${passos(saltos(t, d))}\nAo todo: ${tempo(d)}.` }; } },
    { n: 3, g(s) { const f = 5 * s.int(110, 260), d = 5 * s.int(4, 18), [a] = s.um(ACOES), t = f - d; return { ...s.mc(HM(t), [HM(t + 10), HM(t - 5), HM(f + d), HM(t + 60)]), q: `${a} acabou às ${HM(f)} e durou ${tempo(d)}. A que horas começou?`, visual: { v: 'digital', h: HHMM(f) }, porque: `Anda para trás no tempo.\n${passos(d >= 60 && `${HM(f)} → ${HM(f - 60)} | menos 1 hora`, d % 60 && `${HM(d >= 60 ? f - 60 : f)} → ${HM(t)} | menos ${d % 60} min`)}\nComeçou às ${HM(t)}.` }; } },
  ],
};
