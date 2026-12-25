// Os vídeos num iPhone a fingir: tocam com som desde o primeiro toque, a imagem não pára e as legendas acendem a palavra que se ouve. O relógio da página corre depressa.
//   node testes/videos.mjs [vídeo ou cena…] [larguraxaltura]
import { readFileSync } from 'node:fs'; import { join } from 'node:path'; import { abre, perfil } from './navegador.mjs'; import { iphone } from './iphone.mjs'; import { RAIZ } from '../ferramentas/servidor.mjs'; import { todasUnidades } from '../conteudo/plano.js';
const A = process.argv.slice(2), it = A.findIndex(a => /^\d+x\d+$/.test(a)), tam = (it < 0 ? '390x844' : A.splice(it, 1)[0]).split('x').map(Number);
const falhas = [], T = (c, m) => { if (!c) falhas.push(m); return !!c; }, TODOS = [3, 7].flatMap(ano => todasUnidades(ano).filter(u => u.video).map(u => ({ ano, rota: `${u.disc}/${u.id}`, v: u.video })));
/** Os segundos de um MP4, que vêm no seu cabeçalho. */
const segundos = v => { const b = readFileSync(join(RAIZ, `media/videos/${v}.mp4`)).subarray(0, 4096), i = b.indexOf('mvhd') + 4; return b[i] ? Number(b.readBigUInt64BE(i + 24)) / b.readUInt32BE(i + 20) : b.readUInt32BE(i + 16) / b.readUInt32BE(i + 12); }, legendas = v => JSON.parse(readFileSync(join(RAIZ, `media/videos/${v}.json`))).legendas;
async function liga(x, { def = {}, atraso = 0, semLegendas = 0 } = {}) {
  const D = segundos(x.v);
  const S = await abre({ ano: x.ano, tam, dados: perfil(x.ano, { def: { som: false, voz: true, calma: true, letra: 0, quem: 'aparelho', ...def } }), antes: async c => { await c.clock.install({ time: new Date('2027-01-11T17:00:00') }); await c.route(/videos\/.*\.json/, async r => { if (semLegendas-- > 0) return r.abort(); if (atraso) await new Promise(f => setTimeout(f, atraso)); await r.fallback(); }); await c.addInitScript(iphone, { dur: { [x.v]: D } }); } }), p = S.p;
  await p.evaluate(r => { location.hash = '#/video/' + r; }, x.rota); await p.waitForSelector('.cinema'); if (!semLegendas && !atraso) await p.waitForTimeout(250); await p.clock.pauseAt(new Date('2027-01-11T17:01:00'));
  /** O que se vê e o que se ouve neste instante. */
  const v = () => p.evaluate(() => { const v = document.querySelector('video'), P = [...document.querySelectorAll('.leg .pal')]; return { t: v.currentTime, parado: v.paused, mudo: v.muted, ritmo: v.playbackRate, fim: v.ended, tocar: document.querySelector('.cinema').classList.contains('a-tocar'), botao: document.querySelector('.barra-v button').getAttribute('aria-label'), leg: document.querySelector('.leg').textContent, on: P.findIndex(e => e.classList.contains('on')), acesas: P.filter(e => e.classList.contains('on')).length, frases: __som.frases.length }; });
  /** Deixa passar ms no relógio da página e vê, de 50 em 50, se a imagem anda; cada(e) corre em cada passo. */
  const corre = async (ms, cada = () => {}) => { const r = { pior: 0, tempo: 0, onde: 0 }; let ult = -1, cur = 0; for (let t = 0; t < ms; t += 50) { await p.clock.runFor(50); const e = await v(); r.tempo += 50; if (e.tocar && !e.fim && e.t < D - .02 && e.t <= ult + .001) { cur += 50; if (cur > r.pior) { r.pior = cur; r.onde = +e.t.toFixed(1); } } else cur = 0; ult = e.t; if (e.fim) break; cada(e); } await p.clock.runFor(100); return r; };
  return { ...S, corre, v, toca: async () => { await p.locator('.toca-g').click({ timeout: 30000 }); }, botao: n => p.evaluate(n => document.querySelector(`.barra-v [aria-label^="${n}"]`).click(), n), arrasta: (q, larga) => p.evaluate(([q, larga]) => { const b = document.querySelector('.barra-v input'); if (q != null) { b.value = q; b.dispatchEvent(new Event('input', { bubbles: true })); } if (larga) b.dispatchEvent(new Event('change', { bubbles: true })); }, [q, larga]) };
}
const agora = (L, t) => L.filter(x => x[0] <= t + .02).length - 1;

/** Um vídeo do princípio ao fim: som desde o toque, legenda e palavra certas em cada instante. */
async function inteiro(x) {
  const S = await liga(x), L = legendas(x.v), D = segundos(x.v), nome = x.v; await S.toca(); let mudo = 0, legE = 0, palE = 0, passos = 0, exemplo = ''; const vistas = new Set();
  const r = await S.corre(D * 1100, e => { passos++; if (e.mudo) mudo++; const i = agora(L, e.t); if (i < 0) return; if (e.leg === L[i][2]) vistas.add(i); else if (e.t > L[i][0] + .1) { legE++; exemplo ||= `aos ${e.t.toFixed(1)} s: «${e.leg.slice(0, 30)}»`; } const W = L[i][3], certa = q => q >= L[i][1] ? -1 : W.filter(s => s <= q + .04).length - 1; if (e.leg === L[i][2] && e.on !== certa(e.t) && (certa(e.t) < 0 || e.on < certa(e.t - .07) || e.on > certa(e.t)) && e.on !== certa(e.t - .07)) { palE++; exemplo ||= `aos ${e.t.toFixed(1)} s: acesa a palavra ${e.on}, e era a ${certa(e.t)}`; } if (e.acesas > 1) palE++; });
  const v = await S.v(); T(v.fim, `${nome}: não chegou ao fim, ficou nos ${v.t.toFixed(1)} s`); T(r.pior <= 50, `${nome}: imagem parada ${r.pior} ms aos ${r.onde} s`); T(!mudo, `${nome}: esteve sem som`); T(!legE && !palE, `${nome}: legenda errada em ${legE} e palavra errada em ${palE} de ${passos} instantes; ${exemplo}`); T(vistas.size === L.length, `${nome}: viram-se ${vistas.size} legendas de ${L.length}`);
  T(!v.frases, `${nome}: a voz do aparelho falou por cima`); T(await S.p.locator('.cinema.acabou').count(), `${nome}: não mostrou o que fazer a seguir`); T(!S.erros.length, `${nome}: ${S.erros[0]}`); await S.fecha(); return `${nome}: ${D.toFixed(0)} s, ${L.length} frases`;
}
const LUA = TODOS.find(x => x.v === 'lua');
const CENAS = {
  async pausa() { // parar a meio de uma frase e continuar no mesmo sítio
    const S = await liga(LUA); await S.toca(); await S.corre(8000); await S.botao('Pausa'); await S.p.clock.runFor(300); const a = await S.v(); await S.p.clock.runFor(1200); let v = await S.v(); T(v.parado && v.botao === 'Tocar' && v.t === a.t, 'pausa: não parou'); await S.botao('Tocar'); await S.corre(500); v = await S.v(); T(!v.parado && !v.mudo && v.t > a.t && v.t < a.t + .8, `pausa: retomou aos ${v.t.toFixed(1)}, e ia nos ${a.t.toFixed(1)}`); await S.fecha();
  },
  async saltos() { // andar para trás e arrastar a barra: continua no princípio da frase dessa cena
    const S = await liga(LUA), L = legendas('lua'), D = segundos('lua'); await S.toca(); await S.corre(20500); let a = (await S.v()).t; await S.botao('Andar'); await S.p.clock.runFor(100); let v = await S.v(), k = agora(L, a - 10); T(v.t >= L[k][0] && v.t < L[k][0] + .4 && !v.parado, `para trás: foi para os ${v.t.toFixed(1)} s, e a frase começa aos ${L[k][0]}`);
    for (const q of [300, 420, 560]) { await S.arrasta(q); await S.p.clock.runFor(200); v = await S.v(); T(v.parado && v.tocar && Math.abs(v.t - q / 1000 * D) < .1, `barra: com o dedo nela, ${v.parado ? 'a imagem não acompanhou' : 'o som continuou'}`); }
    await S.arrasta(null, true); await S.p.clock.runFor(200); v = await S.v(); k = agora(L, .56 * D); T(!v.parado && v.t >= L[k][0] && v.t < L[k][0] + .5 && v.leg === L[k][2], `barra: ficou nos ${v.t.toFixed(1)} s, e a frase começa aos ${L[k][0]}`);
    await S.arrasta(1000); await S.p.clock.runFor(900); T(!await S.p.locator('.cinema.acabou').count(), 'barra arrastada até ao fim, ainda com o dedo nela: deu o vídeo por visto'); await S.arrasta(null, true); await S.p.clock.runFor(200); v = await S.v(); T(v.leg === L.at(-1)[2], `barra no fim: mostra «${v.leg}»`); await S.corre(12000); T(await S.p.locator('.cinema.acabou').count(), 'barra no fim: o vídeo não chegou a acabar');
    await S.arrasta(100); await S.arrasta(null, true); await S.p.clock.runFor(200); v = await S.v(); T(v.parado && v.botao === 'Tocar' && !await S.p.locator('.cinema.acabou').count(), 'barra depois do fim: devia ficar em pausa nesse sítio'); await S.fecha();
  },
  async outravez() { // depois do fim, tocar outra vez começa do princípio, e os pontos só se ganham uma vez
    const S = await liga(LUA); await S.toca(); await S.arrasta(985); await S.arrasta(null, true); await S.corre(16000); await S.p.clock.runFor(400); /* o progresso grava-se 250 ms depois */ const xp = () => S.p.evaluate(() => JSON.stringify(localStorage).match(/\\"xp\\":(\d+)/)?.[1]), a = await xp(); await S.botao('Tocar'); await S.corre(1000); const v = await S.v(); T(v.t < 2 && !v.parado, `outra vez: ia nos ${v.t.toFixed(1)} s`); await S.arrasta(985); await S.arrasta(null, true); await S.corre(16000); await S.p.clock.runFor(400); T(await xp() === a, 'o mesmo vídeo deu pontos duas vezes'); await S.fecha();
  },
  async lento() { // a velocidade escolhida no perfil vale para o vídeo
    for (const [r, q] of [[.8, .842], [1.12, 1.179], [undefined, 1]]) { const S = await liga(LUA, { def: { ritmo: r } }); await S.toca(); const v = await S.v(); T(Math.abs(v.ritmo - q) < .01, `velocidade ${r}: tocou a ${v.ritmo}`); await S.fecha(); }
  },
  async semvoz() { // com a voz da app desligada, um vídeo continua a ter som
    const S = await liga(LUA, { def: { voz: false } }); await S.toca(); const r = await S.corre(6000), v = await S.v(); T(!v.mudo && !v.parado && r.pior <= 50 && v.leg.length > 10, 'voz desligada: o vídeo ficou sem som, parado ou sem legendas'); await S.fecha();
  },
  async sistema() { // auscultadores tirados ou uma chamada: o vídeo pára e o botão di-lo
    const S = await liga(LUA); await S.toca(); await S.corre(5000); await S.p.evaluate(() => document.querySelector('video').pause()); await S.p.clock.runFor(300); const v = await S.v(); T(v.parado && v.botao === 'Tocar' && !v.tocar, 'parado pelo sistema: o botão ficou em pausa'); await S.toca(); await S.corre(500); T(!(await S.v()).parado, 'parado pelo sistema: não voltou a tocar'); await S.fecha();
  },
  async falhas() { // sem legendas, o vídeo toca na mesma; se o vídeo falhar, diz o que se passa e um toque tenta outra vez tudo
    const S = await liga(LUA, { semLegendas: 1e9 }); await S.toca(); await S.corre(20000); let v = await S.v(); T(!v.parado && !v.mudo, 'sem legendas: devia tocar na mesma'); const t = v.t; await S.botao('Andar'); await S.p.clock.runFor(100); v = await S.v(); T(Math.abs(v.t - t + 10) < 1, `sem legendas: andar 10 s para trás levou dos ${t.toFixed(1)} aos ${v.t.toFixed(1)} s`); T(!S.erros.filter(e => !/Failed to load|ERR_FAILED/.test(e)).length, `sem legendas: ${S.erros[0]}`); await S.fecha();
    const Z = await liga(LUA, { semLegendas: 1 }); await Z.p.evaluate(() => { const v = document.querySelector('.cinema video'); let e = { code: 2 }; Object.defineProperty(v, 'error', { configurable: true, get: () => e }); v.load = () => { e = null; v.currentTime = 0; }; v.dispatchEvent(new Event('error')); }); T(/internet|tentar/.test((await Z.v()).leg), 'sem rede: não disse nada'); await Z.p.clock.runFor(500); T(/internet|tentar/.test((await Z.v()).leg), 'sem rede: o aviso desapareceu'); await Z.toca(); await Z.p.waitForTimeout(300); await Z.corre(3500); v = await Z.v(); T(!v.parado && !v.mudo && v.leg === legendas('lua')[0][2], `a rede voltou: «${v.leg}», ${v.mudo ? 'sem' : 'com'} som`); await Z.fecha();
  },
  async atraso() { // as legendas chegam depois do toque
    const S = await liga(LUA, { atraso: 700 }); await S.toca(); T(!(await S.v()).mudo, 'legendas atrasadas: arrancou sem som'); await S.p.waitForTimeout(900); await S.corre(1500); const v = await S.v(); T(v.leg === legendas('lua')[0][2], `legendas atrasadas: mostra «${v.leg}»`); await S.fecha();
  },
  async escondida() { // sair da app a meio: fica em pausa, à espera
    const S = await liga(LUA); await S.toca(); await S.corre(6000); await S.p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); }); await S.p.clock.runFor(800); const v = await S.v(); T(v.parado && v.botao === 'Tocar', 'app escondida: ficou a tocar'); await S.fecha();
  },
};
const quais = TODOS.filter(x => !A.length || A.includes(x.v)).map(x => [x.v, () => inteiro(x)]), cenas = Object.entries(CENAS).filter(([k]) => !A.length || A.includes(k)), fila = [...quais, ...cenas], t0 = Date.now();
if (!fila.length) { console.log('não há nenhum vídeo ou cena com esse nome'); process.exit(2); }
await Promise.all([0, 1, 2].map(async () => { while (fila.length) { const [k, f] = fila.shift(); try { const r = await f(); console.log(r || k); } catch (e) { falhas.push(`${k}: ${e.message.split('\n')[0]}`); } } }));
console.log(`${quais.length} vídeos e ${cenas.length} cenas, ${falhas.length} falhas (${Math.round((Date.now() - t0) / 1000)} s)`); for (const f of falhas) console.log('  FALHA ' + f); process.exit(falhas.length ? 1 : 0);
