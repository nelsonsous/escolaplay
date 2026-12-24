// Voz do EscolaPlay: um Cloudflare Worker que lê uma frase com uma voz neuronal.
//
//   GET /?text=Olá&voice=pt-PT-RaquelNeural[&rate=-30%]
//     → audio/mpeg (MP3, 24 kHz, 48 kbps) e o cabeçalho X-Palavras:
//       [[posição no texto, início em ms], …, [-1, fim da fala em ms]], para a app acender cada palavra na altura certa
//     Uma frase com duas línguas repete voice e text aos pares, pela ordem; as posições contam no texto todo, com um espaço entre os bocados.
//   GET /  → página que diz se está pronta e deixa ouvir as vozes
//
// As vozes são do serviço oficial Azure AI Speech, no plano gratuito (F0). A chave é um segredo do Worker e nunca chega à app.
// Cada frase gerada fica no arquivo (KV «GUARDA»): só vai ao Azure na primeira vez.
// Protocolo com o tempo das palavras: o mesmo do Speech SDK da Microsoft (licença MIT).

const ORIGENS = ['https://nelsonsous.github.io'], MAX = 900, BOCADOS = 40, FORMATO = 'audio-24khz-48kbitrate-mono-mp3', BITS_MS = 48;
const VOZ = /^(pt-PT|en-GB|en-US|fr-FR)-[A-Za-z]{3,24}Neural$/, RITMO = /^-?\d{1,2}%$/;
class Falha extends Error { constructor(estado, porque) { super(porque); this.estado = estado; } }

const casa = env => (env.AZURE_CASA || `https://${env.AZURE_REGION || 'westeurope'}.tts.speech.microsoft.com`).replace(/\/+$/, '');
const xml = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), desxml = t => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
// O que se pede é uma lista de bocados [voz, texto]. Entre vozes diferentes corta-se o silêncio do costume, para a frase não ficar aos solavancos.
const ssmlDe = (B, ritmo) => `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis"${B.length > 1 ? ' xmlns:mstts="https://www.w3.org/2001/mstts"' : ''} xml:lang="${B[0][0].slice(0, 5)}">${B.map(([voz, t], i) => `<voice name="${voz}">${i < B.length - 1 ? '<mstts:silence type="Tailing-exact" value="60ms"/>' : ''}${ritmo ? `<prosody rate="${ritmo}">${xml(t)}</prosody>` : xml(t)}</voice>`).join('')}</speak>`;

/** Quem pede: a app (Origin) ou a página do próprio servidor. null para todos os outros. */
function origem(req, url, env) {
  const o = req.headers.get('Origin'); if (o && o !== url.origin) return [...ORIGENS, ...(env.ORIGENS || '').split(/[\s,]+/)].includes(o) ? o : null;
  return o || req.headers.get('Sec-Fetch-Site') === 'same-origin' || (req.headers.get('Referer') || '').startsWith(url.origin + '/') ? url.origin : null;
}

const recusa = estado => estado === 429 ? new Falha(429, 'O Azure pediu uma pausa: limite de pedidos ou de letras do plano gratuito.') : new Falha(503, 'O Azure recusou a chave ou a região (AZURE_KEY, AZURE_REGION).');

/** Pede a leitura por WebSocket, que é a via que traz o instante de cada palavra. */
async function azure(B, ritmo, env) {
  const texto = B.map(b => b[1]).join(' '), id = crypto.randomUUID().replace(/-/g, ''), r = await fetch(casa(env) + '/tts/cognitiveservices/websocket/v1', { headers: { Upgrade: 'websocket', 'Ocp-Apim-Subscription-Key': env.AZURE_KEY, 'X-ConnectionId': id } }), ws = r.webSocket;
  if (!ws) { if ([401, 403, 429].includes(r.status)) throw recusa(r.status); return simples(B, ritmo, env); }
  const msg = (path, tipo, corpo) => `Path: ${path}\r\nX-RequestId: ${id}\r\nX-Timestamp: ${new Date().toISOString()}\r\nContent-Type: ${tipo}\r\n\r\n${corpo}`;
  return new Promise((bom, mau) => {
    const som = [], marcas = []; let pos = 0, fim = 0, feito = false;
    const acaba = erro => { if (feito) return; feito = true; clearTimeout(t); try { ws.close(1000); } catch { /* já fechou */ } if (erro || !som.length) return mau(erro || new Falha(502, 'O Azure não devolveu som.')); marcas.push([-1, Math.round(fim)]); bom({ som: cola(som), marcas }); };
    const t = setTimeout(() => acaba(new Falha(502, 'O Azure demorou demasiado.')), 20000);
    ws.binaryType = 'arraybuffer';
    ws.addEventListener('message', ({ data }) => {
      try {
        if (typeof data !== 'string') { const n = new DataView(data).getUint16(0); if (/^path:\s*audio\s*$/im.test(new TextDecoder().decode(new Uint8Array(data, 2, n)))) som.push(new Uint8Array(data, 2 + n)); return; }
        const k = data.indexOf('\r\n\r\n'), path = /^path:\s*(\S+)/im.exec(data.slice(0, k))?.[1].toLowerCase(); if (path === 'turn.end') return acaba(); if (path !== 'audio.metadata') return;
        for (const { Type, Data } of JSON.parse(data.slice(k + 4)).Metadata) {
          if (Type !== 'WordBoundary') continue; const w = desxml(Data.text.Text), i = texto.indexOf(w, pos), ms = Math.round(Data.Offset / 1e4); fim = Math.max(fim, (Data.Offset + Data.Duration) / 1e4); if (i < 0 || i - pos > 80) continue; pos = i + w.length; if (ms >= (marcas[marcas.length - 1]?.[1] ?? 0)) marcas.push([i, ms]);
        }
      } catch (e) { acaba(new Falha(502, 'Resposta inesperada do Azure: ' + e.message)); }
    });
    ws.addEventListener('close', () => acaba(new Falha(502, 'O Azure fechou a ligação a meio.'))); ws.addEventListener('error', () => acaba(new Falha(502, 'A ligação ao Azure falhou.')));
    ws.accept();
    ws.send(msg('speech.config', 'application/json', JSON.stringify({ context: { system: { name: 'worker', version: '1' } } })));
    ws.send(msg('synthesis.context', 'application/json', JSON.stringify({ synthesis: { audio: { metadataOptions: { bookmarkEnabled: false, punctuationBoundaryEnabled: false, sentenceBoundaryEnabled: false, sessionEndEnabled: false, visemeEnabled: false, wordBoundaryEnabled: true }, outputFormat: FORMATO }, language: { autoDetection: false } } })));
    ws.send(msg('ssml', 'application/ssml+xml', ssmlDe(B, ritmo)));
  });
}

/** Reserva: o pedido simples (REST), sem o tempo das palavras. O fim calcula-se pelo tamanho do som, menos o silêncio do costume. */
async function simples(B, ritmo, env) {
  const r = await fetch(casa(env) + '/cognitiveservices/v1', { method: 'POST', headers: { 'Ocp-Apim-Subscription-Key': env.AZURE_KEY, 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': FORMATO, 'User-Agent': 'worker' }, body: ssmlDe(B, ritmo) });
  if ([401, 403, 429].includes(r.status)) throw recusa(r.status); if (!r.ok) throw new Falha(502, 'O Azure respondeu ' + r.status + '.');
  const som = new Uint8Array(await r.arrayBuffer()); return { som, marcas: [[0, 100], [-1, Math.max(300, Math.round(som.length * 8 / BITS_MS) - 700)]] };
}

function cola(L) { const b = new Uint8Array(L.reduce((n, x) => n + x.length, 0)); let k = 0; for (const x of L) { b.set(x, k); k += x.length; } return b; }

// No arquivo, cada frase é uma linha com os tempos e, a seguir, o som.
const resumo = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(x => x.toString(16).padStart(2, '0')).join('');
async function doArquivo(env, chave) { const b = await env.GUARDA?.get(chave, 'arrayBuffer').catch(() => null); if (!b) return null; const u = new Uint8Array(b), k = u.indexOf(10); return { marcas: JSON.parse(new TextDecoder().decode(u.subarray(0, k))), som: u.subarray(k + 1) }; }
// 60 dias: o arquivo gratuito tem 1 GB para toda a conta, e as 500 000 letras de um mês ocupam cerca de 200 MB.
const guarda = (env, chave, { som, marcas }) => env.GUARDA?.put(chave, cola([new TextEncoder().encode(JSON.stringify(marcas) + '\n'), som]), { expirationTtl: 60 * 86400 }).catch(() => {});

const AMOSTRAS = [['pt-PT-RaquelNeural', 'Raquel', 'Olá! Eu sou a Raquel. Vamos descobrir coisas novas?'], ['pt-PT-DuarteNeural', 'Duarte', 'Olá! Eu sou o Duarte. Vamos descobrir coisas novas?'], ['en-GB-SoniaNeural', 'Inglês', 'Hello! Shall we practise some English today?'], ['fr-FR-DeniseNeural', 'Francês', 'Bonjour ! On parle un peu français aujourd’hui ?']];
async function pagina(env) {
  let estado = 'Falta a chave. Na Cloudflare, abre este Worker, <b>Settings</b>, <b>Variables and Secrets</b>, e junta um segredo chamado <b>AZURE_KEY</b> com a chave do recurso Speech do Azure.', bom = false;
  if (env.AZURE_KEY) { const r = await fetch(casa(env) + '/cognitiveservices/voices/list', { headers: { 'Ocp-Apim-Subscription-Key': env.AZURE_KEY, 'User-Agent': 'worker' } }).catch(() => null); bom = !!r?.ok; estado = bom ? 'Está pronta. Toca para ouvir:' : `O Azure não aceitou a chave (${r ? r.status : 'sem resposta'}). Confirma <b>AZURE_KEY</b> e, se a região do recurso não for «westeurope», junta a variável <b>AZURE_REGION</b>.`; }
  const vozes = bom ? AMOSTRAS.map(([v, n, t]) => `<p>${n}<br><audio controls preload="none" src="/?${xml(String(new URLSearchParams({ text: t, voice: v })))}"></audio></p>`).join('') : '';
  return new Response(`<!doctype html><html lang="pt"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Voz do EscolaPlay</title><body style="font:17px/1.5 system-ui;max-width:34em;margin:2em auto;padding:0 1em"><h1>Voz do EscolaPlay</h1><p>${estado}</p>${vozes}`, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), quem = origem(req, url, env), cors = { 'Access-Control-Allow-Origin': quem || ORIGENS[0], 'Access-Control-Expose-Headers': 'X-Palavras', Vary: 'Origin' };
    const diz = (estado, porque) => new Response(porque, { status: estado, headers: { ...cors, 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Methods': 'GET', 'Access-Control-Max-Age': '86400' } });
    if (req.method !== 'GET') return diz(405, 'Só aceita GET.'); if (url.pathname !== '/') return diz(404, 'Não existe.');
    // eslint-disable-next-line no-control-regex
    const p = url.searchParams, T = p.getAll('text').map(t => t.replace(/[\x00-\x1f]/g, ' ')), V = p.getAll('voice'), ritmo = RITMO.test(p.get('rate') || '') ? p.get('rate') : ''; if (T.length === 1 && !V.length) V.push('pt-PT-RaquelNeural');
    if (p.has('pronta')) return env.AZURE_KEY ? diz(200, 'Pronta.') : diz(503, 'Falta a chave AZURE_KEY.'); // a app pergunta isto antes de contar com o servidor
    if (!T.join('').trim()) return pagina(env); if (!quem) return diz(403, 'Esta voz só serve o EscolaPlay.');
    if (V.length !== T.length || T.length > BOCADOS || !V.every(v => VOZ.test(v))) return diz(400, 'Falta a voz de cada texto, ou há uma desconhecida.'); if (T.join(' ').length > MAX) return diz(413, `Texto comprido demais (máximo ${MAX} letras).`);
    try {
      const B = T.map((t, i) => [V[i], t]), chave = 'v1:' + await resumo(JSON.stringify([ritmo, ...B])); let x = await doArquivo(env, chave);
      if (!x) { if (!env.AZURE_KEY) return diz(503, 'Falta a chave AZURE_KEY.'); x = await azure(B, ritmo, env); ctx.waitUntil(Promise.resolve(guarda(env, chave, x))); }
      return new Response(x.som, { headers: { ...cors, 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Palavras': JSON.stringify(x.marcas) } });
    } catch (e) { return diz(e.estado || 502, e.message); }
  },
};
