// Servidor de voz (tts-proxy): quem pode pedir, o que pede ao Azure, o tempo de cada palavra e o arquivo das frases.
import test from 'node:test';
import assert from 'node:assert/strict';
import servidor from '../tts-proxy/src/worker.js';

const APP = 'https://nelsonsous.github.io', VOZ = 'https://voz.exemplo/', ctx = { waitUntil: p => p };
const VARIAS = [['voice', 'pt-PT-RaquelNeural'], ['text', 'Em inglês,'], ['voice', 'en-GB-SoniaNeural'], ['text', 'bedroom'], ['voice', 'pt-PT-RaquelNeural'], ['text', 'quer dizer quarto.']];
const pede = (q, env = { AZURE_KEY: 'k' }, cab = { Origin: APP }) => servidor.fetch(new Request(VOZ + (q ? '?' + new URLSearchParams(q) : ''), { headers: cab }), env, ctx);
const kv = () => { const m = new Map(), prazos = []; return { m, prazos, get: async k => m.get(k)?.slice(0) ?? null, put: async (k, v, o) => { prazos.push(o?.expirationTtl); m.set(k, v.buffer ? v.buffer.slice(v.byteOffset, v.byteOffset + v.byteLength) : v); } }; };

/** Imita o serviço: responde a uma frase com dois bocados de som e uma marca por palavra. */
function azure({ estado = 101, rest = 200, palavras = null, semFim = false, tempo = i => 100 + i * 300 } = {}) {
  const visto = { ligacoes: [], enviado: [], rest: [] };
  globalThis.fetch = async (u, o = {}) => {
    const h = new Headers(o.headers); if (h.get('Upgrade') !== 'websocket') { visto.rest.push({ u: String(u), h, corpo: o.body }); return new Response(new Uint8Array(6000), { status: rest }); }
    visto.ligacoes.push({ u: String(u), h }); if (estado !== 101) return new Response('não', { status: estado });
    const ouvintes = {}, da = (t, data) => (ouvintes[t] || []).forEach(f => f({ data })), id = () => /X-RequestId: (\S+)/.exec(visto.enviado.at(-1))[1];
    const texto = (path, corpo) => da('message', `X-RequestId:${id()}\r\nContent-Type:application/json; charset=utf-8\r\nPath:${path}\r\n\r\n${JSON.stringify(corpo)}`);
    const som = bytes => { const c = new TextEncoder().encode(`X-RequestId:${id()}\r\nContent-Type:audio/mpeg\r\nX-StreamId:s\r\nPath:audio\r\n`), b = new Uint8Array(2 + c.length + bytes.length); b[0] = c.length >> 8; b[1] = c.length & 255; b.set(c, 2); b.set(bytes, 2 + c.length); da('message', b.buffer); };
    const ws = { accept() {}, close() {}, addEventListener(t, f) { (ouvintes[t] ||= []).push(f); }, send(m) {
      visto.enviado.push(m); if (!/Path: ssml/.test(m)) return;
      queueMicrotask(() => {
        const t = [...m.matchAll(/<voice[^>]*>(?:<mstts:silence[^>]*>)?(?:<prosody[^>]*>)?([^<]*)</g)].map(x => x[1]).join(' '), L = palavras || t.match(/[\p{L}\p{N}]+/gu); texto('turn.start', {}); texto('response', { audio: { streamId: 's' } }); som([1, 2, 3]);
        texto('audio.metadata', { Metadata: L.map((w, i) => ({ Type: 'WordBoundary', Data: { Offset: tempo(i) * 1e4, Duration: 250 * 1e4, text: { Text: w, Length: w.length, BoundaryType: 'WordBoundary' } } })) }); som([4, 5]);
        if (semFim) return da('close'); texto('audio.metadata', { Metadata: [{ Type: 'SessionEnd', Data: { Offset: 9999e4 } }] }); texto('turn.end', {});
      });
    } };
    return { status: 101, webSocket: ws };
  };
  return visto;
}

test('devolve o som inteiro e o instante de cada palavra', async () => {
  const v = azure(), r = await pede({ text: 'O gato bebe o leite & dorme.', voice: 'pt-PT-RaquelNeural' });
  assert.equal(r.status, 200); assert.equal(r.headers.get('Content-Type'), 'audio/mpeg'); assert.deepEqual([...new Uint8Array(await r.arrayBuffer())], [1, 2, 3, 4, 5]);
  assert.deepEqual(JSON.parse(r.headers.get('X-Palavras')).slice(0, 4), [[0, 100], [2, 400], [7, 700], [12, 1000]]); assert.equal(JSON.parse(r.headers.get('X-Palavras')).at(-1)[0], -1);
  assert.equal(r.headers.get('Access-Control-Allow-Origin'), APP); assert.match(r.headers.get('Access-Control-Expose-Headers'), /X-Palavras/); assert.match(r.headers.get('Cache-Control'), /immutable/);
  assert.equal(v.ligacoes[0].u, 'https://westeurope.tts.speech.microsoft.com/tts/cognitiveservices/websocket/v1'); assert.equal(v.ligacoes[0].h.get('Ocp-Apim-Subscription-Key'), 'k');
  const [conf, contexto, ssml] = v.enviado; assert.match(conf, /^Path: speech\.config\r\n/); assert.equal(JSON.parse(contexto.split('\r\n\r\n')[1]).synthesis.audio.metadataOptions.wordBoundaryEnabled, true);
  assert.match(ssml, /xml:lang="pt-PT"><voice name="pt-PT-RaquelNeural">O gato bebe o leite &amp; dorme\.<\/voice>/); assert.doesNotMatch(ssml, /prosody/);
});

test('uma frase com duas línguas é um só pedido, com a voz de cada uma e sem buracos entre elas', async () => {
  const v = azure(), r = await pede(VARIAS); assert.equal(r.status, 200); assert.equal(v.ligacoes.length, 1);
  assert.deepEqual(JSON.parse(r.headers.get('X-Palavras')), [[0, 100], [3, 400], [11, 700], [19, 1000], [24, 1300], [30, 1600], [-1, 1850]]);
  const L = [...v.enviado[2].matchAll(/<voice name="([^"]+)">(<mstts:silence type="Tailing-exact" value="\d+ms"\/>)?([^<]*)<\/voice>/g)]; assert.deepEqual(L.map(x => [x[1], !!x[2], x[3]]), [['pt-PT-RaquelNeural', true, 'Em inglês,'], ['en-GB-SoniaNeural', true, 'bedroom'], ['pt-PT-RaquelNeural', false, 'quer dizer quarto.']]); assert.match(v.enviado[2], /xmlns:mstts="https:\/\/www\.w3\.org\/2001\/mstts"/);
  assert.equal((await pede(VARIAS.slice(0, 3))).status, 400, 'uma voz por texto'); assert.equal((await pede(Array.from({ length: 45 }, (_, i) => VARIAS.slice(i % 2 * 2, i % 2 * 2 + 2)).flat())).status, 400, 'vozes a mais');
});

test('um tempo que ande para trás não estraga os outros', async () => {
  azure({ tempo: i => [100, 400, 50, 700][i] }); const r = await pede({ text: 'um dois três quatro', voice: 'pt-PT-RaquelNeural' }); assert.deepEqual(JSON.parse(r.headers.get('X-Palavras')), [[0, 100], [3, 400], [13, 700], [-1, 950]]);
});

test('uma palavra que o serviço diz de outra maneira não baralha as seguintes', async () => {
  azure({ palavras: ['Custa', 'doze euros', 'e', 'meio'] }); const r = await pede({ text: 'Custa 12 € e meio', voice: 'pt-PT-DuarteNeural' });
  assert.deepEqual(JSON.parse(r.headers.get('X-Palavras')), [[0, 100], [11, 700], [13, 1000], [-1, 1250]]);
});

test('«Devagar» pede uma leitura mais lenta, e só aceita ritmos simples', async () => {
  let v = azure(); await pede({ text: 'Olá', voice: 'en-GB-SoniaNeural', rate: '-35%' }); assert.match(v.enviado[2], /<voice name="en-GB-SoniaNeural"><prosody rate="-35%">Olá<\/prosody><\/voice>/);
  v = azure(); await pede({ text: 'Olá', voice: 'en-GB-SoniaNeural', rate: '"/><x>' }); assert.doesNotMatch(v.enviado[2], /prosody|<x>/);
});

test('cada frase só se gera uma vez: a segunda vem do arquivo, com os mesmos tempos', async () => {
  const env = { AZURE_KEY: 'k', GUARDA: kv() }, v = azure(), q = { text: 'Bom dia', voice: 'pt-PT-RaquelNeural' }, a = await pede(q, env), ma = a.headers.get('X-Palavras'); await a.arrayBuffer(); await new Promise(f => setTimeout(f));
  assert.equal(env.GUARDA.m.size, 1); assert.deepEqual(env.GUARDA.prazos, [60 * 86400]); const b = await pede(q, env); assert.equal(v.ligacoes.length, 1); assert.equal(b.headers.get('X-Palavras'), ma); assert.deepEqual([...new Uint8Array(await b.arrayBuffer())], [1, 2, 3, 4, 5]);
  const semChave = await pede(q, { GUARDA: env.GUARDA }); assert.equal(semChave.status, 200, 'o que já está guardado não precisa da chave');
  await pede({ ...q, voice: 'pt-PT-DuarteNeural' }, env); assert.equal(v.ligacoes.length, 2);
});

test('só responde ao EscolaPlay e só ao que faz sentido', async () => {
  const v = azure(), q = { text: 'Olá', voice: 'pt-PT-RaquelNeural' };
  assert.equal((await pede(q, undefined, { Origin: 'https://outro.exemplo' })).status, 403); assert.equal((await pede(q, undefined, {})).status, 403);
  assert.equal((await pede(q, undefined, { 'Sec-Fetch-Site': 'same-origin' })).status, 200, 'a própria página do servidor'); assert.equal(v.ligacoes.length, 1);
  assert.equal((await pede({ ...q, voice: 'pt-PT-Raquel"/>' })).status, 400); assert.equal((await pede({ ...q, text: 'a'.repeat(901) })).status, 413);
  assert.equal((await servidor.fetch(new Request(VOZ, { method: 'POST' }), {}, ctx)).status, 405); const o = await servidor.fetch(new Request(VOZ, { method: 'OPTIONS', headers: { Origin: APP } }), {}, ctx); assert.equal(o.status, 204); assert.equal(o.headers.get('Access-Control-Allow-Origin'), APP);
});

test('falhas: diz porquê e a app passa para a voz do aparelho', async () => {
  const q = { text: 'Olá', voice: 'pt-PT-RaquelNeural' }; azure(); let r = await pede(q, {}); assert.equal(r.status, 503); assert.equal(r.headers.get('Access-Control-Allow-Origin'), APP); assert.match(await r.text(), /chave/i);
  azure({ estado: 401 }); assert.equal((await pede(q)).status, 503); azure({ estado: 429 }); assert.equal((await pede(q)).status, 429); azure({ semFim: true }); assert.equal((await pede(q)).status, 502);
});

test('se a ligação com tempos não estiver disponível, usa o pedido simples e calcula o fim', async () => {
  const v = azure({ estado: 404 }), r = await pede({ text: 'Olá a todos', voice: 'pt-PT-RaquelNeural' }); assert.equal(r.status, 200); assert.equal(v.rest.length, 1);
  assert.equal(v.rest[0].u, 'https://westeurope.tts.speech.microsoft.com/cognitiveservices/v1'); assert.equal(v.rest[0].h.get('X-Microsoft-OutputFormat'), 'audio-24khz-48kbitrate-mono-mp3'); assert.match(v.rest[0].corpo, /Olá a todos/);
  assert.deepEqual(JSON.parse(r.headers.get('X-Palavras')), [[0, 100], [-1, 300]]);
});

test('diz à app se está pronto, sem gastar o Azure', async () => {
  const v = azure(); for (const [env, estado] of [[{}, 503], [{ AZURE_KEY: 'k' }, 200]]) { const r = await pede({ pronta: '' }, env); assert.equal(r.status, estado); assert.equal(r.headers.get('Access-Control-Allow-Origin'), APP); assert.equal(r.headers.get('Cache-Control'), 'no-store'); assert.match(r.headers.get('Content-Type'), /text\/plain/); }
  assert.equal(v.ligacoes.length + v.rest.length, 0);
});

test('a página do servidor diz o que falta', async () => {
  azure(); const r = await pede(null, {}, {}), t = await r.text(); assert.equal(r.status, 200); assert.match(r.headers.get('Content-Type'), /text\/html/); assert.match(t, /AZURE_KEY/);
});
