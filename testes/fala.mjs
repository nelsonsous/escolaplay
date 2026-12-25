// Percorre a «Fala»: frases a ouvir, frases de memória e a conversa nos dois papéis. Mede o ecrã em cada passo.
//   node testes/fala.mjs [3|7] [larguraxaltura] [disciplina/unidade…] [--fotos pasta] [--micro]
// Sem --micro o microfone é recusado (caminho «Já disse»), que é rápido e cobre todos os textos. Com --micro grava mesmo, de um WAV feito aqui.
import { abre, perfil } from './navegador.mjs'; import { mkdirSync, writeFileSync } from 'node:fs'; import { join } from 'node:path'; import { tmpdir } from 'node:os'; import FALA from '../conteudo/fala.js';
const A = process.argv.slice(2), op = k => { const i = A.indexOf('--' + k); return i < 0 ? null : A.splice(i, 2)[1]; }, sim = k => { const i = A.indexOf('--' + k); return i >= 0 && !!A.splice(i, 1); }, pasta = op('fotos'), comMicro = sim('micro');
const ano = A.includes('7') ? 7 : 3, tam = (A.find(a => /^\d+x\d+$/.test(a)) || '390x844').split('x').map(Number), so = A.filter(a => a.includes('/')), chaves = Object.keys(FALA).filter(k => k.startsWith(ano + '/')).map(k => k.slice(2)).filter(k => !so.length || so.includes(k)); if (pasta) mkdirSync(pasta, { recursive: true });

/** Uma «voz» de segundo e meio (tom com sílabas) entre silêncios. */
function voz() {
  const f = 48000, n = f * 9, b = Buffer.alloc(44 + n * 2), t = (o, s) => b.write(s, o, 'latin1'); t(0, 'RIFF'); b.writeUInt32LE(36 + n * 2, 4); t(8, 'WAVEfmt '); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(f, 24); b.writeUInt32LE(f * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); t(36, 'data'); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) { const s = i / f, on = s > .7 && s < 2.2, v = on ? Math.sin(2 * Math.PI * (180 + 40 * Math.sin(s * 5)) * s) * (.35 + .3 * Math.abs(Math.sin(s * 11))) : (Math.random() - .5) * .004; b.writeInt16LE(Math.round(v * 20000), 44 + i * 2); }
  const c = join(tmpdir(), 'voz-escolaplay.wav'); writeFileSync(c, b); return c;
}
const S = await abre({ ano, tam, depressa: !comMicro, voz: true, micro: comMicro ? voz() : null, dados: perfil(ano, { def: { som: false, voz: true, calma: true, letra: ano === 3 ? 1 : 0 } }) }), falhas = [], foto = async n => pasta && S.p.screenshot({ path: join(pasta, `${tam[0]}-${n}.jpg`), type: 'jpeg', quality: 80 });
const vai = async r => { await S.p.evaluate(r => { location.hash = '#/' + r + '?' + Math.random(); }, r); await S.p.waitForSelector('.tela.fl-e', { timeout: 30000 }); await S.p.waitForTimeout(comMicro ? 400 : 60); };
/** Mede o ecrã: nada cortado, nada por cima, imagens carregadas, rodapé dentro do ecrã. */
const mede = onde => S.p.evaluate(async onde => {
  const T = document.querySelector('.tela.fl-e'), r = [], N = t => r.push(`${onde}: ${t}`); if (!T) return [`${onde}: sem ecrã`]; await Promise.all([...T.querySelectorAll('img')].map(i => i.decode?.().catch(() => N('imagem que não abre: ' + i.src.split('/').pop()))));
  const pe = T.querySelector('.rodape').getBoundingClientRect(), m = T.querySelector('.fl-m'); if (pe.bottom > innerHeight + 1) N('rodapé cortado'); if (m.scrollWidth > m.clientWidth + 1) N('sai do ecrã na horizontal');
  if (!m.matches('.fl-con') && m.scrollHeight > m.clientHeight + 2) N(`o cartão não cabe (${m.scrollHeight - m.clientHeight} px a mais)`);
  for (const e of T.querySelectorAll('.fl-f,.fl-pt,.fl-dica,.fl-o,.fl-bal,.fl-lado small,.fl-meio small,.fl-modos button,.fl-ch .chip,.fl-nota')) { const a = e.getBoundingClientRect(); if (!a.width) continue; if (a.left < -1 || a.right > innerWidth + 1) N(`«${e.textContent.slice(0, 30)}» fora do ecrã`); if (e.scrollWidth > e.clientWidth + 2) N(`«${e.textContent.slice(0, 30)}» cortado`); }
  const im = T.querySelector('.fl-im')?.getBoundingClientRect(); if (im && im.height < (T.querySelector('.fl-nota:not([hidden])') ? 60 : 80) * (innerHeight < 600 ? .75 : 1)) N(`imagem pequena (${Math.round(im.height)} px)`); if (/undefined|NaN|\[object|\*\*/.test(T.textContent)) N('texto estragado'); return r;
}, onde).then(l => falhas.push(...l));
/** O que a voz disse por último tem de estar na língua da unidade. */
const ouviu = async (lg, onde) => { const d = await S.p.evaluate(() => (window.__dito || []).at(-1)); if (!d || !d[0].startsWith(lg)) falhas.push(`${onde}: a voz disse ${JSON.stringify(d)}`); };
const clica = async (s, o = {}) => { const e = S.p.locator(s).last(); try { await e.click({ timeout: 30000, ...o }); } catch { falhas.push(`${S.onde}: não dá para tocar em ${s}`); } }, dorme = (ms = 200) => S.p.waitForTimeout(comMicro ? ms : 45);
const grava = async () => { await clica('.fl-mic'); if (!comMicro) return dorme(); await S.p.waitForSelector('[data-e=grava]', { timeout: 30000 }).catch(() => falhas.push(S.onde + ': não começou a gravar')); await S.p.waitForFunction(() => !document.querySelector('[data-e=grava],[data-e=espera]'), null, { timeout: 30000 }).catch(() => falhas.push(S.onde + ': não parou sozinho no silêncio')); };

for (const c of chaves) {
  const U = FALA[`${ano}/${c}`], nome = c.replace('/', '-');
  for (const modo of ['repetir', 'memoria']) {
    await vai(`fala/${c}/${modo}`);
    for (let i = 0; i < (comMicro ? 2 : 8); i++) {
      S.onde = `${c} ${modo} ${i + 1}`; await dorme(500); await mede(S.onde + ' antes'); if (i === 0 || i === 2) await foto(`${nome}-${modo}-${i + 1}a`);
      if (modo === 'memoria') { if (await S.p.locator('.fl-f:not(.fl-pis)').last().isVisible()) falhas.push(S.onde + ': a frase vê-se antes de tempo'); if (i % 3 === 1) { await S.p.getByText('Dá-me uma pista').click(); await dorme(); await mede(S.onde + ' com pista'); if (i === 1) await foto(`${nome}-${modo}-pista`); } }
      await grava(); await mede(S.onde + ' depois'); if (!comMicro && await S.p.locator('.fl-nota').last().isVisible()) await grava(); // sem microfone: a primeira vez só avisa if (!(await S.p.locator('.fl-f').last().isVisible())) falhas.push(S.onde + ': a frase não apareceu depois de dita');
      if (comMicro) { const b = await S.p.evaluate(() => [...document.querySelectorAll('.fl-voz .fl-onda i')].map(e => +e.style.getPropertyValue('--h'))); if (b.length !== 34 || Math.max(...b) < .9 || new Set(b).size < 4) falhas.push(`${S.onde}: barras da voz estranhas (${b.slice(0, 8)})`); await S.p.waitForSelector('.fl-voz.toca', { timeout: 30000 }).catch(() => falhas.push(S.onde + ': não tocou a gravação')); await foto(`${nome}-${modo}-${i + 1}b`); await S.p.waitForSelector('.fl-voz:not(.toca)', { timeout: 30000 }).catch(() => falhas.push(S.onde + ': a gravação não acabou')); }
      else if (i === 0) await foto(`${nome}-${modo}-${i + 1}b`);
      await ouviu(c.startsWith('fr') ? 'fr' : 'en', S.onde); await clica('.fl-seg'); await dorme(300);
    }
    if (!comMicro) { await dorme(); const t = await S.p.evaluate(() => document.querySelector('.tela').textContent); if (!/8 frases/.test(t)) falhas.push(`${c} ${modo}: não chegou ao fim (${t.slice(0, 60)})`); if (c === chaves[0]) await foto(`${nome}-${modo}-fim`); }
  }
  await vai(`fala/${c}/conversa`);
  for (const papel of [0, 1]) {
    const eu = U.c.l.filter(l => l.eu !== !!papel);
    for (let i = 0; i < eu.length; i++) {
      S.onde = `${c} conversa${papel ? ' trocada' : ''} ${i + 1}`; await S.p.waitForSelector('.fl-o', { timeout: 30000 }).catch(() => falhas.push(S.onde + ': não chegou a vez')); await dorme(300); await mede(S.onde); const n = await S.p.locator('.fl-o').count(); if (n !== eu[i].o.length) falhas.push(`${S.onde}: ${n} respostas em vez de ${eu[i].o.length}`);
      if (n > 1) await S.p.locator('.fl-o').nth(i % n).click(); await dorme(200); if (i === 1) await foto(`${nome}-conversa${papel}-${i + 1}`); await grava(); await dorme(500);
    }
    await S.p.waitForSelector('.fl-fim', { timeout: 30000 }).catch(() => falhas.push(`${c}: a conversa não acabou`)); await dorme(400); await mede(`${c} conversa, fim`); await foto(`${nome}-conversa${papel}-fim`); const b = await S.p.locator('.fl-b').count(); if (b !== U.c.l.length) falhas.push(`${c}: ${b} falas em vez de ${U.c.l.length}`);
    if (comMicro && !papel) { await S.p.getByText('Ouvir a conversa').click(); await S.p.waitForFunction(() => document.querySelector('.fl-b.eu.on .fl-onda i.on'), null, { timeout: 15000 }).catch(() => falhas.push(`${c}: «Ouvir a conversa» não tocou a gravação`)); await foto(`${nome}-conversa-ouvir`); }
    if (!papel) { await S.p.getByText('Trocar papéis').click(); await dorme(500); }
  }
  const e = await S.p.evaluate(async c => { const { perfil } = await import('/app/nucleo/estado.js'), p = perfil(); return { f: Object.values(p.fala[c].f).filter(x => x[0] === 2).length, c: p.fala[c].c[0], xp: p.xp, d: JSON.stringify(p.fala) }; }, c); if (!comMicro && e.f !== 8 || e.c !== 2) falhas.push(`${c}: registo errado ${JSON.stringify(e)}`); if (/blob|url/.test(e.d)) falhas.push(`${c}: guardou a voz`);
}
const mic = comMicro ? await S.p.evaluate(() => navigator.mediaDevices.enumerateDevices().then(() => document.querySelectorAll('.tela').length)) : 0, er = [...new Set(S.erros)]; await S.fecha();
if (!so.length && !comMicro) { // no iOS, a app só pode falar por iniciativa própria depois de ter falado uma vez dentro de um toque
  const V = await abre({ ano, tam, voz: 'ios', dados: perfil(ano, { def: { som: false, voz: true, calma: true } }) }), diz = () => V.p.evaluate(async () => { const { fala } = await import('/app/nucleo/voz.js'); await Promise.race([fala('olá'), new Promise(r => setTimeout(r, 900))]); return window.__dito.length; });
  if (await diz()) falhas.push('regra do iOS mal simulada: falou antes do primeiro toque'); await V.p.locator('.aba button').nth(1).click(); await V.p.waitForTimeout(1300); if (await diz() !== 1) falhas.push('depois do primeiro toque, a app continua sem poder falar sozinha'); await V.fecha();
}
console.log(`${ano}.º ano, ${tam.join('x')}${comMicro ? ', com microfone' : ''}: ${chaves.length} unidades; ${falhas.length} falhas; ${er.length} erros${mic > 1 ? '; ficaram ecrãs por fechar' : ''}`); [...new Set(falhas)].slice(0, 30).forEach(f => console.log('  ' + f)); er.slice(0, 10).forEach(e => console.log('  ' + e)); process.exit(falhas.length || er.length ? 1 : 0);
