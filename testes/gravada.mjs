// A voz gravada: ouve-se a gravação certa, cada palavra acende a tempo, e o que não está gravado lê-o a voz do aparelho. O som toca a sério.
//   node testes/gravada.mjs [larguraxaltura] [--so palavra]
//   INDICE=<pasta> usa os índices dessa pasta na cena «inventadas», para a experimentar antes de haver som
import { readFileSync } from 'node:fs'; import { join } from 'node:path'; import { abre, espreita, perfil } from './navegador.mjs'; import { RAIZ } from '../ferramentas/servidor.mjs';
const A = process.argv.slice(2), op = k => { const i = A.indexOf('--' + k); return i < 0 ? null : A.splice(i, 2)[1]; }, so = op('so'), tam = (A.find(a => /^\d+x\d+$/.test(a)) || '390x844').split('x').map(Number), falhas = [], T = (c, m) => { if (!c) falhas.push(m); return !!c; };
const pausa = ms => new Promise(f => setTimeout(f, ms));
/** Abre a app com a voz ligada. rede: recebe cada pedido de som e responde ou deixa passar. */
async function liga({ ano = 3, def = {}, nome = 'Zulmira', rede } = {}) {
  const pedidos = [], S = await abre({ ano, tam, voz: 'ios', gravada: true, dados: perfil(ano, { nome, def: { som: false, voz: true, calma: true, letra: 0, ...def } }), antes: async c => {
    await c.addInitScript(() => { // a regra do iOS: a app só toca por iniciativa própria um elemento que já tocou dentro de um toque
      let gesto = -1e9; for (const t of ['pointerup', 'click']) addEventListener(t, e => { if (e.isTrusted) gesto = performance.now(); }, true); const X = window.__v = { sons: [], luz: [], presos: 0, el: null }, P = HTMLMediaElement.prototype, toca = P.play;
      P.play = function () { if (!this.__solto && performance.now() - gesto > 1000) { X.presos++; return Promise.reject(new DOMException('sem toque', 'NotAllowedError')); } this.__solto = true; return toca.call(this); };
      const Som = window.Audio; window.Audio = function (...a) { const e = new Som(...a); X.el = e; e.addEventListener('playing', () => { if (e.src.startsWith('blob:')) X.sons.push({ r: e.playbackRate, d: e.duration, t: performance.now() }); }); return e; };
      addEventListener('DOMContentLoaded', () => new MutationObserver(L => { for (const m of L) if (m.target.matches?.('.pal, .frac') && m.target.classList.contains('on') && !/(^| )on( |$)/.test(m.oldValue || '')) X.luz.push([m.target.textContent, X.el?.currentTime || 0, [...document.querySelectorAll('.pal, .frac')].indexOf(m.target)]); }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true }));
    });
    await c.route(u => u.hostname === 'localhost' && u.pathname.startsWith('/media/voz/'), async r => { const q = r.request(), x = { f: new URL(q.url()).pathname.slice(11), bocado: q.headers().range || null, t: Date.now() }; pedidos.push(x); if (await rede?.(r, x)) return; await r.fallback(); });
  } }), P = S.p;
  return { ...S, pedidos, estado: () => P.evaluate(() => ({ sons: __v.sons, luz: __v.luz, presos: __v.presos, dito: window.__dito, tempo: __v.el?.currentTime || 0, parado: !__v.el || __v.el.paused, falar: !!document.querySelector('.a-falar'), acesas: document.querySelectorAll('.pal.on, .frac.on').length })), limpa: () => P.evaluate(() => { __v.sons.length = __v.luz.length = window.__dito.length = 0; }),
    vai: async r => { await P.evaluate(r => { location.hash = '#/' + r; }, r); await P.waitForTimeout(500); }, fim: (ms = 90000) => P.waitForFunction(() => !document.querySelector('.a-falar'), null, { timeout: ms }).then(() => true, () => false), ouve: (n = 0) => P.locator('.ouve').nth(n).click({ timeout: 30000 }), comeca: (ms = 6000) => P.waitForFunction(() => __v.sons.length > 0 || window.__dito.length > 0, null, { timeout: ms }).then(() => true, () => false) };
}
const CENAS = {
  async licao() { // ouvir um cartão inteiro: a gravação certa, as palavras por ordem e a tempo, e nada fica aceso
    const S = await liga(); await S.vai('u/em/seres-vivos/licao'); await S.ouve(); T(await S.comeca(), 'lição: não começou a ler'); const t0 = Date.now(); T(await S.fim(), 'lição: não acabou de ler'); const e = await S.estado(), s = (Date.now() - t0) / 1000;
    T(!e.dito.length, 'lição: leu a voz do aparelho: ' + JSON.stringify(e.dito).slice(0, 200)); T(e.sons.length === 1, `lição: ${e.sons.length} sons`); T(!e.presos, 'lição: o iPhone não deixava tocar'); T(!e.acesas, 'lição: ficou uma palavra acesa'); T(Math.abs(s - e.sons[0]?.d) < 1.5, `lição: o som tem ${e.sons[0]?.d.toFixed(1)} s e tocou ${s.toFixed(1)}`);
    const ord = e.luz.map(x => x[2]), todas = await S.p.evaluate(() => [...document.querySelectorAll('.pal, .frac')].map((x, i) => /[\p{L}\p{N}]/u.test(x.textContent) && !x.closest('.nao-ler') ? i : -1).filter(i => i >= 0)); T(ord.length > 15 && ord.every((x, i) => !i || x > ord[i - 1]), 'lição: as palavras não acenderam por ordem'); T(todas.filter(i => !ord.includes(i)).length <= Math.max(2, todas.length * .05), `lição: ficaram ${todas.filter(i => !ord.includes(i)).length} palavras por acender, de ${todas.length}`);
    T(!S.erros.length, 'lição: ' + S.erros[0]); await S.fecha(); return `lição: ${ord.length} palavras em ${s.toFixed(0)} s`;
  },
  async pedaco() { // com a rede lenta, a primeira leitura pede só o seu bocado; quando o ficheiro chega, as outras não pedem nada
    const S = await liga({ rede: async (r, x) => { if (/\.mp3$/.test(x.f) && !x.bocado) { await pausa(3500); return false; } } }); await S.vai('u/em/seres-vivos/licao'); const t = Date.now(); await S.ouve(); T(await S.comeca(3000), 'pedaço: não começou'); const e = await S.estado(), q = S.pedidos.filter(x => x.bocado); T(e.sons.length === 1 && !e.dito.length, 'pedaço: não tocou a gravação'); T(q.length >= 1, 'pedaço: não pediu um bocado'); const n = q.reduce((s, x) => { const [a, z] = x.bocado.slice(6).split('-').map(Number); return s + z - a; }, 0); T(n < 5e5, `pedaço: pediu ${n} bytes`); const ms = Date.now() - t;
    await S.p.evaluate(() => document.querySelector('.ouve').click()); await pausa(5500); await S.limpa(); const antes = S.pedidos.length; await S.ouve(); T(await S.comeca(3000), 'pedaço: a segunda vez não começou'); T(S.pedidos.length === antes, 'pedaço: com o ficheiro na memória, voltou a pedir'); await S.fecha(); return `pedaço: ${Math.round(n / 1000)} kB, começou em ${ms} ms`;
  },
  async semrede() { // sem internet e sem nada guardado, lê a voz do aparelho
    const S = await liga({ rede: (r, x) => /\.mp3$/.test(x.f) && (r.abort(), true) }); await S.vai('u/em/seres-vivos/licao'); await S.ouve(); T(await S.comeca(5000), 'sem rede: ninguém leu'); const e = await S.estado(); T(e.dito.length && !e.sons.length, 'sem rede: devia ler a voz do aparelho'); await S.fecha();
    const Z = await liga({ rede: r => (r.abort(), true) }); await Z.vai('u/em/seres-vivos/licao'); await Z.ouve(); T(await Z.comeca(5000) && (await Z.estado()).dito.length, 'sem índice: devia ler a voz do aparelho'); await Z.fecha();
  },
  async nome() { // um texto que não está gravado: lê a voz do aparelho, todo, e sem pedir nada
    const S = await liga(); await S.vai('mapa'); await S.p.evaluate(() => { const b = document.createElement('button'); b.id = 'z'; b.style.cssText = 'position:fixed;inset:40%;z-index:99'; b.textContent = 'z'; b.onclick = () => import('/app/nucleo/voz.js').then(m => m.fala('Muito bem, Zulmira! Hoje aprendeste muito.')); document.body.append(b); }); const n = S.pedidos.length; await S.p.click('#z'); T(await S.comeca(), 'nome: ninguém leu'); await pausa(1500); const e = await S.estado(); T(!e.sons.length && e.dito.map(x => x[1]).join(' ').includes('Zulmira'), 'nome: ' + JSON.stringify([e.sons, e.dito])); T(!S.pedidos.slice(n).some(x => x.bocado), 'nome: pediu som à rede'); await S.fecha();
  },
  async cala() { // tocar outra vez no botão, ou sair do ecrã, cala logo
    const S = await liga(); await S.vai('u/em/seres-vivos/licao'); await S.ouve(); await S.comeca(); await pausa(900); await S.ouve(); await pausa(200); let e = await S.estado(); T(e.parado && !e.falar && !e.acesas, 'calar: ' + JSON.stringify([e.parado, e.falar, e.acesas])); await S.limpa(); await S.ouve(); await S.comeca(); await pausa(700); await S.vai('mapa'); e = await S.estado(); T(e.parado && !e.falar && !e.dito.length, 'sair do ecrã: continuou a ler'); await S.fecha();
  },
  async sistema() { // uma chamada a meio pára a leitura; a letra sem som do primeiro toque, logo ao começar, não
    const S = await liga(); await S.vai('u/em/seres-vivos/licao'); await S.ouve(); await S.comeca(); await pausa(300); await S.p.evaluate(() => __v.el.pause()); await pausa(1500); let e = await S.estado(); T(!e.parado && e.falar && e.tempo > .8, 'parada logo ao começar: devia continuar'); await pausa(2500); await S.p.evaluate(() => __v.el.pause()); await pausa(900); e = await S.estado(); T(e.parado && !e.falar && !e.acesas && !e.dito.length, 'parada a meio pelo sistema: ' + JSON.stringify([e.parado, e.falar, e.acesas, e.dito])); await S.fecha();
  },
  async escondida() { // ao sair da app ou bloquear o ecrã, cala-se
    const S = await liga(); await S.vai('u/em/seres-vivos/licao'); await S.ouve(); await S.comeca(); await pausa(700); await S.p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, value: true }); document.dispatchEvent(new Event('visibilitychange')); }); await pausa(300); const e = await S.estado(); T(e.parado && !e.falar && !e.acesas && !e.dito.length, 'escondida: continuou a ler'); await S.fecha();
  },
  async presa() { // o iPhone aceita o som, mas ele nunca arranca: ao fim de uns segundos lê a voz do aparelho
    const S = await liga(); await S.vai('u/em/seres-vivos/licao'); await S.p.evaluate(() => { const P = HTMLMediaElement.prototype, toca = P.play; P.play = function () { return this.src.startsWith('blob:') ? new Promise(() => {}) : toca.call(this); }; }); const t = Date.now(); await S.ouve(); T(await S.comeca(10000), 'presa: ninguém leu'); const e = await S.estado(), s = (Date.now() - t) / 1000; T(e.dito.length && !e.sons.length && s > 5 && s < 9, 'presa: ' + JSON.stringify([s, e.sons, e.dito]).slice(0, 200)); await S.fecha(); return `presa: a voz do aparelho começou ao fim de ${s.toFixed(1)} s`;
  },
  async versao() { // o som é de outra versão da app: não se ouve a frase errada
    const S = await liga({ rede: async (r, x) => { if (!/\.mp3$/.test(x.f)) return false; const b = Buffer.concat([Buffer.alloc(500, 7), readFileSync(join(RAIZ, 'media/voz', x.f))]), m = /(\d+)-(\d+)/.exec(x.bocado || ''); await r.fulfill(m ? { status: 206, body: b.subarray(+m[1], +m[2] + 1), headers: { 'Content-Range': `bytes ${m[1]}-${m[2]}/${b.length}` } } : { status: 200, body: b }); return true; } }); await S.vai('u/em/seres-vivos/licao'); await S.ouve(); await S.comeca(5000); const e = await S.estado(); T(e.dito.length && !e.sons.length, 'outra versão: ' + JSON.stringify([e.sons, e.dito]).slice(0, 200)); await S.fecha();
  },
  async velocidade() { // a do perfil vale para a gravação
    for (const [r, q] of [[.8, .842], [1.12, 1.179], [undefined, 1]]) { const S = await liga({ def: { ritmo: r } }); await S.vai('u/em/seres-vivos/licao'); await S.ouve(); await S.comeca(); const e = await S.estado(); T(Math.abs(e.sons[0]?.r - q) < .01, `velocidade ${r}: tocou a ${e.sons[0]?.r}`); await S.fecha(); }
  },
  async desligada() { // com a voz desligada no perfil não se descarrega som nenhum
    const S = await liga({ def: { voz: false } }); await S.vai('u/em/seres-vivos/licao'); await pausa(2500); T(!S.pedidos.length, 'desligada: pediu ' + S.pedidos.map(x => x.f).join(', ')); await S.fecha();
  },
  async inventadas() { // treino infinito de todas as unidades e contas: com a voz ligada, tudo o que se lê está gravado
    const L = await Promise.all([3, 7].map(async ano => {
      const faltam = {}, S = await abre({ ano, tam, voz: 'ios', gravada: true, depressa: true, dados: perfil(ano, { nome: 'Zulmira', def: { som: false, voz: true, calma: true, letra: 0 } }), antes: c => espreita(c, (onde, t) => { (faltam[onde.split('?')[0]] ||= []).push(t); }) });
      const r = await S.p.evaluate(async ano => {
        const { responde, clica } = await import('/testes/resolve.js'), { todasUnidades } = await import('/conteudo/plano.js'), { temas } = await import('/app/nucleo/contas.js'), dorme = ms => new Promise(r => setTimeout(r, ms * 40)), tela = () => document.querySelector('#app>.tela.leitor'), R = { perguntas: 0, ecras: 0, presos: [] };
        for (const rota of [...todasUnidades(ano, true).map(u => `u/${u.disc}/${u.id}/infinito`), ...temas(ano).map(t => 'contas/' + t.id)]) {
          document.getElementById('app').replaceChildren(); location.hash = `#/${rota}?${R.perguntas}`; for (let k = 0; k < 100 && !tela()?.ex; k++) await dorme(20); if (!tela()?.ex) { R.presos.push(rota); continue; } R.ecras++;
          for (let i = 0; i < 24 && tela(); i++) {
            const t = tela(), antes = t.ex; if (t.querySelector('.paragem')) { clica(t.querySelector('.rodape .principal')); await dorme(15); continue; } // de dez em dez há uma paragem
            responde(t, i % 4 !== 1 || !!t.querySelector('.op.mal, .op:disabled')); R.perguntas++; await dorme(25); const b = t.querySelector('.fb .segue'); if (b) clica(b); for (let k = 0; k < 60 && t.isConnected && t.ex === antes && !t.querySelector('.rodape:not([hidden]) .principal'); k++) await dorme(10); await dorme(5);
          }
        }
        return { ...R, frases: window.__lidas };
      }, ano); T(!r.presos.length, `inventadas ${ano}.º: não abriu ${r.presos.join(', ')}`); T(r.frases > r.perguntas, `inventadas ${ano}.º: só leu ${r.frases} frases em ${r.perguntas} perguntas`); for (const [c, l] of Object.entries(faltam)) T(false, `inventadas ${c}: ${l.length} por gravar: ${l.slice(0, 3).join(' | ').slice(0, 260)}`); T(!S.erros.length, 'inventadas: ' + S.erros[0]); await S.fecha(); return `${ano}.º: ${r.frases} frases em ${r.perguntas} perguntas de ${r.ecras} treinos`;
    })); return 'inventadas, ' + L.join('; ');
  },
  async linguas() { // 7.º ano: Inglês, Francês e frases com duas línguas também estão gravados
    let n = 0; for (const u of ['ing/past-simple', 'fr/famille', 'mat/equacoes', 'hist/roma']) { const S = await liga({ ano: 7 }); await S.vai(`u/${u}/licao`); await S.ouve(); T(await S.comeca(), `${u}: não começou`); const e = await S.estado(); T(e.sons.length === 1 && !e.dito.length, `${u}: ` + JSON.stringify(e.dito).slice(0, 160)); n += !!e.sons.length; await S.fecha(); } return `línguas: ${n} unidades`;
  },
};
const fila = Object.entries(CENAS).filter(([k]) => !so || k.includes(so)), n = fila.length, t0 = Date.now(); await Promise.all([0, 1, 2].map(async () => { while (fila.length) { const [k, f] = fila.shift(); try { console.log(await f() || k); } catch (e) { falhas.push(`${k}: ${e.message.split('\n')[0]}`); } } }));
console.log(`voz gravada: ${n} situações, ${falhas.length} falhas (${Math.round((Date.now() - t0) / 1000)} s)`); for (const f of falhas) console.log('  FALHA ' + f); process.exit(falhas.length ? 1 : 0);
