// Teste da app no Chromium com todas as fontes simuladas (sem rede): o motor real (lib/data.js +
// lib/engine.js) corre sobre os dados reais de Lisboa de 6 nov 2026 (tests/fixtures/lisboa-2026-11-06.json),
// com o relógio fixo às 15:45 UTC. O conector simulado faz como o verdadeiro: cada telemóvel (x-meteo-device) só vê os
// seus locais e análises; o dono (x-meteo-owner) vê todos e tem o painel "Utilização".
//   node meteo/tests/ui.test.mjs [pasta-para-capturas]
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { MOCK_ANALYSIS } from './fixtures/mock.mjs';
import { synthFrames, framePng, coveragePng, mapsJson } from './fixtures/radar.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(process.env.MT_ROOT || path.join(HERE, '..'));
const SHOTS = process.argv[2];
const RAW = JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/lisboa-2026-11-06.json'), 'utf8'));
// previsão oficial do IPMA (locais reduzidos e a previsão de "Lisboa - Jardim Botânico", o local mais próximo)
const IPMA_LOCS = JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/ipma-locations.json'), 'utf8'));
const IPMA_LX = JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/ipma-lisboa.json'), 'utf8'));
const IPMA_ST = JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/ipma-santo-tirso.json'), 'utf8'));
const NOW = '2026-11-06T15:45:00Z';
const PROXY = 'https://meteo.proxy.test';
const MARINE = { ...JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/marine-matosinhos.json'), 'utf8')), latitude: 38.69, longitude: -9.16 };
const LAT = 38.7223, LON = -9.1393;
// lê-se bem? os textos à vista com contraste abaixo de `min` (a razão da WCAG) com o fundo opaco por baixo deles; em `dentro`
// (um seletor) só os dessa parte do ecrã (como nos Mercados 4.37.4)
function contraste(page, min, dentro) {
    return page.evaluate(([min, dentro]) => {
        const cor = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s || ''); if (!m) return null; const v = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat); return [v[0], v[1], v[2], v.length > 3 ? v[3] : 1]; };
        const lum = (c) => c.slice(0, 3).reduce((s, v, i) => { v /= 255; v = v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; return s + v * [0.2126, 0.7152, 0.0722][i]; }, 0);
        const sobre = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
        const hex = (c) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
        const fundo = (el) => { const cs = []; for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const c = cor(getComputedStyle(e).backgroundColor); if (c && c[3] > 0) { cs.push(c); if (c[3] >= 1) break; } } return cs.reverse().reduce((b, c) => sobre(c, b), [255, 255, 255, 1]); };
        const opac = (el) => { let o = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o; };
        const raiz = dentro ? document.querySelector(dentro) : document.body, vistos = new Set(), maus = new Map();
        const ver = (el, txt, cs) => {
            const svg = el instanceof SVGElement, f = cor(svg ? cs.fill : cs.color);
            if (!f || !txt) return;
            const b = fundo(svg ? el.closest('svg') : el), fg = sobre([f[0], f[1], f[2], f[3] * opac(el)], b);
            const [l1, l2] = [lum(fg), lum(b)].sort((x, y) => y - x), r = (l1 + 0.05) / (l2 + 0.05);
            const px = parseFloat(cs.fontSize), grande = px >= 24 || (px >= 18.6 && +cs.fontWeight >= 700);
            if (r < (grande ? Math.min(min, 3) : min)) {
                const k = el.tagName.toLowerCase() + (el.getAttribute('class') ? '.' + el.getAttribute('class').trim().split(/\s+/).join('.') : '') + ' ' + hex(fg) + '/' + hex(b);
                if (!maus.has(k)) maus.set(k, r.toFixed(2) + ' ' + k + ' «' + txt.slice(0, 28) + '»');
            }
        };
        const tw = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
        for (let n = tw.nextNode(); n; n = tw.nextNode()) {
            const el = n.parentElement;
            if (!el || vistos.has(el) || !n.textContent.trim() || /^(SCRIPT|STYLE|TITLE|OPTION)$/.test(el.tagName)) continue;
            vistos.add(el);
            const cs = getComputedStyle(el);
            if (cs.visibility === 'hidden' || !el.getClientRects().length || el.closest('[hidden]')) continue;
            ver(el, n.textContent.trim(), cs);
        }
        for (const el of raiz.querySelectorAll('*')) for (const ps of ['::before', '::after']) {
            const cs = getComputedStyle(el, ps), t = /^"(.+)"$/.exec(cs.content || '');
            if (t && el.getClientRects().length && !el.closest('[hidden]')) ver(el, t[1], cs);
        }
        return [...maus.values()].sort();
    }, [min, dentro || null]);
}
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };
const CORS = { 'Access-Control-Allow-Origin': '*' };
const SCHEDULE = ['07:12', '13:12', '19:42'];
const OWNER_CODE = 'código do dono ç'; // como o segredo OWNER_CODE do conector simulado
// relevo à volta do ponto (o ponto + 12 rumos a 1,5 km e a 4 km): altitudes reais de Santo Tirso, um vale
const TERRAIN = JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/terrain.json'), 'utf8'))['santo-tirso'].elevation;
const distKm = (a, b, c, d) => { const t = Math.PI / 180, x = Math.sin(((c - a) * t) / 2) ** 2 + Math.cos(a * t) * Math.cos(c * t) * Math.sin(((d - b) * t) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
// radar (RainViewer) simulado: 13 imagens até às 15:40; chove no ponto desde as 15:20 (19 dBZ ≈ 0,6 mm/h). As imagens são
// centradas no ponto pedido, por isso servem para qualquer local.
const RADAR = synthFrames(LAT, LON, (t) => (t >= -20 ? [{ e: 0, n: 0, r: 15, dbz: 19 }] : []), { lastMs: Date.parse(NOW) - 5 * 6e4 });
const RV_MAPS = mapsJson(RADAR.frames);
const RV_PNG = new Map(RV_MAPS.radar.past.map((f, i) => [f.path, framePng(RADAR.frames[i].dbz)]));
const RV_COVER = coveragePng(true);

// ocorrências da ANEPC (formato fogos.pt v2): uma perto de Lisboa, outra longe (Braga)
const FOGOS = { success: true, data: [
    { id: '2026157601', lat: 38.905, lng: -9.165, dateTime: { sec: Date.parse('2026-11-06T15:20:00Z') / 1000 }, natureza: 'Mato', status: 'Em Curso', man: 24, terrain: 7, aerial: 1, location: 'Lisboa, Loures, Bucelas', important: false },
    { id: '2026157602', lat: 41.59, lng: -8.31, dateTime: { sec: Date.parse('2026-11-06T14:00:00Z') / 1000 }, natureza: 'Agrícola', status: 'Vigilância', man: 4, terrain: 1, aerial: 0, location: 'Braga, Póvoa de Lanhoso' },
] };
// normais recentes: 10 anos × janela de ±40 dias, valores suaves
function climate(u) {
    const s = Date.parse(u.searchParams.get('start_date') + 'T00:00:00Z'), e = Date.parse(u.searchParams.get('end_date') + 'T00:00:00Z');
    const time = [], tmax = [], tmin = [];
    for (let t = s; t <= e; t += 864e5) { const doy = new Date(t).getUTCDate(); time.push(new Date(t).toISOString().slice(0, 10)); tmax.push(19 + Math.sin(doy) * 0.8); tmin.push(12 + Math.cos(doy) * 0.6); }
    return { daily: { time, temperature_2m_max: tmax, temperature_2m_min: tmin } };
}
const nominatim = () => ({ name: RAW.place.name, address: { city: RAW.place.name, municipality: RAW.place.municipality, state: RAW.place.region, country_code: String(RAW.place.country || 'pt').toLowerCase() } });

(async () => {
    const server = http.createServer((req, res) => {
        const u = decodeURIComponent(req.url.split('?')[0]);
        // o motor de gestos comum às apps (../onda/rt/gestos-onda.js) vem da pasta onda/ do repositório
        const ONDA_RT = path.resolve(ROOT, '..', 'onda', 'rt');
        const comum = /^\/escolaplay\/onda\/rt\//.test(u);
        let f = comum ? u.replace(/^\/escolaplay\/onda\/rt\//, '/') : u.replace(/^\/escolaplay\/meteo\/?/, '/');
        if (f === '/') f = '/index.html';
        const base = comum ? ONDA_RT : ROOT, fp = path.join(base, f);
        if (!fp.startsWith(base) || /[\\/](proxy|node_modules)[\\/]/.test(fp) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); return res.end(); }
        res.writeHead(200, { 'Content-Type': TYPES[path.extname(fp)] || 'application/octet-stream' });
        fs.createReadStream(fp).pipe(res);
    }).listen(0);
    const origin = `http://127.0.0.1:${server.address().port}`;
    const url = `${origin}/escolaplay/meteo/`;
    const browser = await chromium.launch();
    const ctx = await browser.newContext({
        viewport: { width: 390, height: 844 }, deviceScaleFactor: SHOTS ? 2 : 1, isMobile: true, hasTouch: true,
        locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block', colorScheme: 'dark', // o iPhone em escuro (1.28: Automático segue-o)
        geolocation: { latitude: LAT, longitude: LON, accuracy: 12 }, permissions: ['geolocation'],
    });
    const errors = [], unexpected = [], calls = [], ids = [];
    // a análise está desligada por omissão: nenhum local; o local de outro telemóvel só o dono o vê (~1 km)
    let places = [];
    const guestPlace = { id: 'casa-ana-k2m9xq', name: 'Casa da Ana', lat: 41.55, lon: -8.43, approx: true, mine: false, kind: 'guest', status: 'active', createdAt: '2026-11-05T10:00:00Z' };
    const analysed = new Set(); // locais que a tarefa agendada já analisou
    let onOpen = null, refreshing = false; // a análise na hora (conector 1.9): sem horas marcadas, ao abrir a app
    let anAge = null; // 1.30: horas da análise do conector simulado (null: a de sempre, de há 140 min)
    let failModels = false, refreshBody = null, elevCalls = 0, terrainCalls = 0, patchBody = null, postBody = null, others = 'on', settingsBody = null;
    const rvCalls = [], reportPosts = [], serverReports = [];
    // memória da aprendizagem do local (como a tarefa agendada a guarda em learn:<id>): 30 dias antes da janela do exemplo,
    // em que o Met Office errou 0,6 °C e os outros 1,4 °C
    const learnMem = { v: 1, lat: LAT, lon: LON, updated: NOW, days: Object.fromEntries(Array.from({ length: 30 }, (_, k) => {
        const date = new Date(Date.parse('2026-10-29T00:00:00Z') - k * 864e5).toISOString().slice(0, 10);
        return [date, { h: 24, hr: 0, m: Object.fromEntries(['ecmwf_ifs', 'ukmo_seamless', 'meteofrance_seamless', 'icon_seamless', 'gfs_seamless']
            .map((id) => [id, { t: [0, 1, 2].map(() => [24, id === 'ukmo_seamless' ? 0.6 : 1.4, 0]) }])) }];
    })) };
    let learnCalls = 0;
    // notificações do fim do dia (o conector simulado guarda o estado; o browser simulado assina sem rede)
    let pushState = { on: false, time: '19:00', sunday: true, place: null };
    const pushPosts = [], pushTests = [];
    let myName = null, namePatches = []; // nome opcional deste telemóvel (PATCH /api/me)

    // tudo o que não for simulado abaixo fica bloqueado (sem rede real)
    await ctx.route(/.*/, (route) => {
        const u = route.request().url();
        if (u.startsWith(origin)) return route.continue();
        unexpected.push(u);
        return route.abort('failed');
    });
    const fulfill = (route, json) => route.fulfill({ json, headers: CORS });
    await ctx.route(/^https:\/\/api\.open-meteo\.com\/v1\/forecast/, (r) => (failModels ? r.abort('failed') : fulfill(r, RAW.det)));
    // altitudes num só pedido (latitude=a,b,c): as estações perto, ou o relevo à volta do ponto (25 pontos: o 2.º a 1,5 km para norte)
    await ctx.route(/^https:\/\/api\.open-meteo\.com\/v1\/elevation/, (r) => {
        const sp = new URL(r.request().url()).searchParams, la = sp.get('latitude').split(',').map(Number), lo = sp.get('longitude').split(',').map(Number);
        if (la.length === 25 && Math.abs(distKm(la[0], lo[0], la[1], lo[1]) - 1.5) < 0.05) { terrainCalls++; return fulfill(r, { elevation: TERRAIN }); }
        elevCalls++;
        return fulfill(r, { elevation: Array(la.length).fill(77) });
    });
    await ctx.route(/^https:\/\/ensemble-api\.open-meteo\.com\//, (r) => fulfill(r, RAW.ens));
    await ctx.route(/^https:\/\/marine-api\.open-meteo\.com\//, (r) => fulfill(r, MARINE));
    await ctx.route(/^https:\/\/previous-runs-api\.open-meteo\.com\//, (r) => fulfill(r, RAW.prev));
    await ctx.route(/^https:\/\/archive-api\.open-meteo\.com\//, (r) => fulfill(r, climate(new URL(r.request().url()))));
    await ctx.route(/^https:\/\/api\.ipma\.pt\//, (r) => {
        const p = new URL(r.request().url()).pathname;
        if (p === '/public-data/forecast/locations.json') return fulfill(r, IPMA_LOCS);
        if (p === '/public-data/forecast/aggregate/1110622.json') return fulfill(r, IPMA_LX);
        if (/^\/public-data\/forecast\/aggregate\/\d+\.json$/.test(p)) return fulfill(r, IPMA_ST); // outros concelhos (Porto): a de Santo Tirso, ali ao lado
        const k = /stations\.json$/.test(p) ? 'stations' : /observations\.json$/.test(p) ? 'obs' : /warnings_www/.test(p) ? 'warnings' : /rcm-d0/.test(p) ? 'rcm0' : /rcm-d1/.test(p) ? 'rcm1' : /distrits-islands/.test(p) ? 'districts' : null;
        return k ? fulfill(r, RAW.ipma[k]) : r.fulfill({ status: 404, headers: CORS, body: '' });
    });
    await ctx.route(/^https:\/\/nominatim\.openstreetmap\.org\//, (r) => fulfill(r, nominatim()));
    await ctx.route('https://api.rainviewer.com/public/weather-maps.json', (r) => { rvCalls.push('maps'); return fulfill(r, RV_MAPS); });
    await ctx.route(/^https:\/\/tilecache\.rainviewer\.com\//, (r) => {
        const u = r.request().url(), png = (body) => r.fulfill({ status: 200, headers: { ...CORS, 'content-type': 'image/png' }, body });
        if (u.includes('/v2/coverage/0/256/7/')) { rvCalls.push('coverage'); return png(RV_COVER); }
        const m = /\/v2\/radar\/(\w+)\/(256|512)\/(\d)\/-?[\d.]+\/-?[\d.]+\/2\/(\d)_(\d)\.png$/.exec(u);
        const f = m && RV_PNG.get(`/v2/radar/${m[1]}`);
        if (!f) return r.fulfill({ status: 404, headers: CORS, body: '' });
        rvCalls.push(`${m[2]}/${m[3]}/${m[4]}_${m[5]}`);
        return png(f);
    });
    await ctx.route(new RegExp('^' + PROXY.replace(/\./g, '\\.')), async (r) => {
        const req = r.request(), u = new URL(req.url()), p = u.pathname, m = req.method(), h = req.headers();
        calls.push(`${m} ${p}`);
        ids.push({ p, dev: h['x-meteo-device'] || null, own: h['x-meteo-owner'] || null });
        const owner = h['x-meteo-owner'] === encodeURIComponent(OWNER_CODE);
        const visible = () => (owner ? [...places, guestPlace] : places);
        if (failModels && p.startsWith('/api/raw/om/forecast')) return r.abort('failed');
        if (p === '/api/raw/metar') return fulfill(r, RAW.metar);
        if (p === '/api/raw/metar-history') return fulfill(r, RAW.metarHistory);
        if (p === '/api/raw/firms') return r.fulfill({ status: 200, headers: { ...CORS, 'content-type': 'text/csv' }, body: RAW.firms[u.searchParams.get('sat')] || '' });
        if (p === '/api/raw/fogos') return fulfill(r, FOGOS);
        if (p === '/api/raw/om/forecast') return fulfill(r, RAW.det);
        if (p === '/api/raw/om/marine') return fulfill(r, MARINE);
        if (p === '/api/obs-history') return fulfill(r, []);
        if (p === '/api/me' && m === 'PATCH') { const b = JSON.parse(req.postData()); namePatches.push(b); myName = b.name.trim() || null; return fulfill(r, { id: 'a1b2c3', name: myName, device: true }); }
        if (p === '/api/status') return fulfill(r, { version: '1.0.0', onDemand: true, places: visible().filter((x) => !x.off).length, schedule: onOpen ? [] : SCHEDULE, onOpen,
            device: !!h['x-meteo-device'], ...(h['x-meteo-device'] ? { id: 'a1b2c3', name: myName } : {}), owner, ...(h['x-meteo-owner'] ? { ownerCode: owner ? 'ok' : 'errado' } : {}), others, limit: null });
        if (p === '/api/analysis') { // como o conector: o local (deste telemóvel, ou o dono: todos) mais próximo até 10 km
            const la = Number(u.searchParams.get('lat')), lo = Number(u.searchParams.get('lon'));
            const near = visible().filter((x) => !x.off).map((x) => ({ ...x, distanceKm: Math.round(distKm(la, lo, x.lat, x.lon) * 10) / 10 })).filter((x) => x.distanceKm <= 10).sort((a, b) => a.distanceKm - b.distanceKm)[0];
            const an = near && analysed.has(near.id);
            return fulfill(r, { analysis: an ? (anAge ? { ...MOCK_ANALYSIS, generatedAt: new Date(Date.parse(NOW) - anAge * 36e5).toISOString() } : MOCK_ANALYSIS) : null, place: near || null, ageMin: an ? (anAge ? anAge * 60 : 140) : null, schedule: onOpen ? [] : SCHEDULE, onOpen, refreshing, onDemand: true, others });
        }
        if (p === '/api/analysis/refresh' && m === 'POST') {
            refreshBody = JSON.parse(req.postData() || '{}');
            if (onOpen) { refreshing = true; return r.fulfill({ status: 202, json: { queued: true, busy: false, etaMin: 8 }, headers: CORS }); }
            return fulfill(r, { analysis: { ...MOCK_ANALYSIS, by: 'claude-api', generatedAt: NOW, titulo: 'Análise a pedido: frente fria no domingo' } });
        }
        if (p === '/api/places' && m === 'GET') return fulfill(r, visible());
        if (p === '/api/places' && m === 'POST') {
            postBody = JSON.parse(req.postData());
            // como o conector (1.14): sem limite de análises por pessoa (eram 2)
            const pl = { id: places.length ? postBody.name.toLowerCase() : 'casa', name: postBody.name, lat: postBody.lat, lon: postBody.lon, mine: true, kind: owner ? 'owner' : 'guest', status: 'active', createdAt: NOW };
            places.push(pl);
            return r.fulfill({ status: 201, json: pl, headers: CORS });
        }
        if (p.startsWith('/api/places/') && (m === 'DELETE' || m === 'PATCH')) { // desligar não apaga; PATCH muda de sítio e/ou liga
            const id = decodeURIComponent(p.slice(12)), cur = visible().find((x) => x.id === id);
            if (!cur) return r.fulfill({ status: 404, json: { error: 'nao_encontrado' }, headers: CORS });
            const b = m === 'PATCH' ? (patchBody = JSON.parse(req.postData())) : { on: false };
            const next = { ...cur, ...(b.lat != null ? { lat: b.lat, lon: b.lon } : {}), ...(b.name ? { name: b.name } : {}) };
            if (b.on === true) { delete next.off; delete next.offBy; }
            if (b.on === false) Object.assign(next, { off: true, offBy: cur.mine === false ? 'owner' : 'device' });
            if (cur === guestPlace) Object.assign(guestPlace, next, b.on === true ? { off: undefined, offBy: undefined } : {});
            else places = places.map((x) => (x.id === id ? next : x));
            return m === 'DELETE' ? r.fulfill({ status: 204, headers: CORS, body: '' }) : fulfill(r, next);
        }
        if (p === '/api/usage') return owner ? fulfill(r, { today: '2026-11-06', others,
            devices: { today: 3, d7: 5, d30: 8, total: 9, owner: 1, list: [
                { id: 'a1b2c3', name: myName, days: 0, owner: true, places: ['Lisboa'], push: false },
                { id: 'f0e9d8', name: 'Ana', days: 0, owner: false, places: ['Casa da Ana'], push: true },
                { id: '9c8b7a', name: null, days: 3, owner: false, places: [], push: false }] },
            places: { total: 2, owner: places.length, guests: 1, active: 2, paused: 0, off: 0, analysed: 2, cap: 15,
                list: [{ name: 'Casa da Ana', kind: 'guest', status: 'active', analysed: true, days: 0 }] },
            analyses: ['2026-11-06', '2026-11-05', '2026-11-04', '2026-11-03', '2026-11-02', '2026-11-01', '2026-10-31'].map((date, i) => ({ date, scheduled: i ? 3 : 2, instant: i === 1 ? 1 : 0, guest: 1 })) })
            : r.fulfill({ status: 403, json: { error: 'dono' }, headers: CORS });
        if (p === '/api/settings' && m === 'PATCH') { settingsBody = JSON.parse(req.postData()); others = settingsBody.others; return fulfill(r, { others, updatedAt: NOW }); }
        if (p === '/api/reports' && m === 'GET') return fulfill(r, { place: null, reports: serverReports });
        if (p === '/api/push/key') return fulfill(r, { publicKey: 'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U' });
        if (p === '/api/push' && m === 'GET') return fulfill(r, pushState);
        if (p === '/api/push' && m === 'POST') {
            const b = JSON.parse(req.postData()); pushPosts.push(b);
            pushState = { on: true, time: b.time, sunday: b.sunday, places: b.places, place: b.places?.[0] ?? null, tz: b.tz, last: null };
            return r.fulfill({ status: 201, json: pushState, headers: CORS });
        }
        if (p === '/api/push' && m === 'DELETE') { pushState = { ...pushState, on: false }; return r.fulfill({ status: 204, headers: CORS, body: '' }); }
        if (p === '/api/push/test' && m === 'POST') { pushTests.push(Date.now()); return fulfill(r, { ok: true, weekly: false }); }
        if (p === '/api/learning') { // como o conector: só a do local deste telemóvel (≤ 3 km)
            learnCalls++;
            const la = Number(u.searchParams.get('lat')), lo = Number(u.searchParams.get('lon'));
            const near = places.filter((x) => !x.off && x.mine !== false && distKm(la, lo, x.lat, x.lon) <= 3)[0];
            return fulfill(r, near ? { place: { id: near.id, distanceKm: 0 }, memory: learnMem } : { place: null, memory: null });
        }
        if (p === '/api/reports' && m === 'POST') { const b = JSON.parse(req.postData()); reportPosts.push(b); return r.fulfill({ status: 201, json: { report: b, place: null, count: 1 }, headers: CORS }); }
        if (p === '/api/geocode') return fulfill(r, [{ name: 'Porto', admin1: 'Porto', country: 'Portugal', lat: 41.1496, lon: -8.611, elevation: 85 }, { name: '<img src=x onerror=alert(1)>', admin1: 'XSS', country: 'Teste', lat: 40, lon: -8 },
            { name: 'Amadora', admin1: 'Lisboa', country: 'Portugal', lat: 38.7536, lon: -9.2302, elevation: 150 }]);
        if (p === '/api/sat') return r.fulfill({ status: 200, headers: { ...CORS, 'content-type': 'image/png' }, body: fs.readFileSync(path.join(ROOT, 'icon-192.png')) });
        return r.fulfill({ status: 404, json: { error: 'x' }, headers: CORS });
    });

    await ctx.addInitScript(() => {
        const sub = { endpoint: 'https://fcm.googleapis.com/fcm/send/teste-ui',
            toJSON() { return { endpoint: this.endpoint, keys: { p256dh: 'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U', auth: 'AAAAAAAAAAAAAAAAAAAAAA' } }; },
            async unsubscribe() { window.__pushSub = null; return true; } };
        const pm = { async subscribe(o) { window.__pushOpts = o; window.__pushSub = sub; return sub; }, async getSubscription() { return window.__pushSub || null; } };
        if (navigator.serviceWorker) Object.defineProperty(navigator.serviceWorker, 'ready', { get: () => Promise.resolve({ pushManager: pm }) });
        if (!window.PushManager) window.PushManager = function PushManager() {};
        let perm = 'default';
        Object.defineProperty(Notification, 'permission', { get: () => perm });
        Notification.requestPermission = async () => { perm = 'granted'; return perm; };
    });
    const page = await ctx.newPage();
    await page.clock.setFixedTime(new Date(NOW));
    page.on('pageerror', (e) => { errors.push('pageerror: ' + e.message); if (process.env.STACK) console.log(e.stack); });
    // 409 = resposta prevista do conector («limite»: a app muda o local)
    page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|net::|status of 409/.test(m.text())) errors.push('console: ' + m.text()); });
    page.on('dialog', (d) => { errors.push('dialog (XSS?): ' + d.message()); d.dismiss(); });
    const shot = async (name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, name), fullPage: true }); } };
    const noOverflow = async (where) => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `sem scroll horizontal em ${where}`);
    // as pessoas não sabem o que é o Claude (1.23): o nome não aparece no que se vê nem no que o leitor de ecrã lê — só nos
    // créditos (Ajustes → Avançado)
    const noClaude = async (where) => {
        const seen = await page.evaluate(() => {
            const b = document.body.cloneNode(true);
            b.querySelectorAll('.disc, script, style, template, [hidden]').forEach((e) => e.remove());
            return [b.textContent, ...[...b.querySelectorAll('[aria-label], [title], [alt]')].map((e) => [e.getAttribute('aria-label'), e.getAttribute('title'), e.getAttribute('alt')].join(' '))].join(' ');
        });
        assert.doesNotMatch(seen, /Claude/, `«Claude» à vista em ${where}: …${(seen.match(/.{0,60}Claude.{0,60}/) || [''])[0]}…`);
    };
    // um dedo a deslizar (TouchEvents sintéticos, como no iPhone): começa no 1.º ponto, passa pelos outros e larga no último
    const swipe = (sel, pts, { lift = true, cancelable = true } = {}) => page.evaluate(({ sel, pts, lift, cancelable }) => {
        const el = document.querySelector(sel);
        const t = ([x, y]) => new Touch({ identifier: 1, target: el, clientX: x, clientY: y });
        el.dispatchEvent(new TouchEvent('touchstart', { touches: [t(pts[0])], changedTouches: [t(pts[0])], bubbles: true, cancelable: true }));
        for (const p of pts.slice(1)) el.dispatchEvent(new TouchEvent('touchmove', { touches: [t(p)], changedTouches: [t(p)], bubbles: true, cancelable }));
        if (lift) el.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [t(pts.at(-1))], bubbles: true }));
    }, { sel, pts, lift, cancelable });
    const LEFT = [[300, 400], [288, 401], [200, 404], [120, 405]], RIGHT = [[90, 400], [102, 401], [200, 404], [290, 405]];
    const tema = () => page.evaluate(() => [document.documentElement.dataset.theme, getComputedStyle(document.body).backgroundColor,
        document.querySelector('meta[name="theme-color"]').getAttribute('content'), document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]').getAttribute('content')]);
    const NOITE = ['dark', 'rgb(0, 0, 0)', '#000000', 'black-translucent'], DIA = ['light', 'rgb(255, 255, 255)', '#ffffff', 'default'];
    const tab = async (t) => { await page.click(`#mt-nav [data-tab="${t}"]`); await page.waitForFunction((x) => document.querySelector(`#mt-nav [data-tab="${x}"]`).classList.contains('on'), t); };
    const toastIs = async (re) => { await page.waitForFunction((s) => new RegExp(s).test(document.querySelector('#mt-toast').textContent) && document.querySelector('#mt-toast').classList.contains('show'), re.source); };

    // 1) primeiro arranque: ?proxy= guarda o conector e sai do endereço
    await page.goto(url + '?proxy=' + encodeURIComponent(PROXY));
    await page.waitForSelector('.welcome');
    assert.equal(await page.locator('h1.pg-t').textContent(), 'Meteo');
    assert.equal(await page.evaluate(() => window.__mt.cfg.proxy), PROXY);
    assert.equal(await page.evaluate(() => location.search), '');
    await shot('01-inicio.png');
    console.log('✓ primeiro arranque: boas-vindas e conector guardado (?proxy=)');

    // 2) GPS → previsão calculada no telemóvel (motor real)
    await page.click('.welcome [data-act="gps"]');
    await page.waitForSelector('.now');
    await page.waitForSelector('#h-chart svg');
    assert.equal((await page.locator('h1.pg-t').textContent()).trim(), RAW.place.name, 'nome do local (Nominatim)');
    assert.match(await page.locator('#mt-status').textContent(), /Atualizado às 15:45/);
    assert.match(await page.locator('#mt-status').textContent(), /38,7223, −9,1393 · \d+ m · GPS ±12 m/);
    const temp = await page.locator('.now-t').getAttribute('aria-label');
    assert.match(temp, /^\d+,\d°$/, 'temperatura agora: ' + temp);
    const nowTxt = await page.locator('.now').textContent();
    assert.match(nowTxt, /Máx\. .*Mín\. .*Sensação /);
    // simples: à vista só o essencial; o radar, as estações e o relevo em «Detalhes» (fechado), os indicadores em «Indicadores»
    assert.equal(await page.locator('#d-now').getAttribute('open'), null);
    assert.equal(await page.locator('#d-ind').getAttribute('open'), null);
    assert.equal(await page.locator('.list.mini .day').count(), 5, 'próximos 5 dias no Agora');
    assert.equal(await page.locator('.list.mini .day .rng .rb').count(), 5, 'com a barra mín.–máx. (sem espaço vazio no meio)');
    if (SHOTS) await page.locator('.sec:has(h2:text("Próximos dias"))').screenshot({ path: path.join(SHOTS, '02c-proximos-dias.png') });
    assert.match(await page.locator('[data-tab="dias"].ghost').textContent(), /Ver os 16 dias/);
    assert.match(nowTxt, /Observado \d+,\d° em Lisboa \(Geofísico\), .+ e mais \d+ · ~\d+,\d km · há \d+ min \(IPMA \+ METAR\)/, 'linha da observação combinada');
    assert.equal(elevCalls, 1, 'altitudes de todas as estações num só pedido');
    assert.equal(terrainCalls, 1, 'relevo à volta do ponto num só pedido');
    assert.match(nowTxt, /Vale · 70 m abaixo do relevo à volta/, 'linha do relevo no Agora');
    assert.equal(await page.locator('.tile').count(), 12, 'indicadores');
    assert.ok(await page.locator('#nc-chart svg').count(), 'gráfico das 2 horas');
    // a análise está desligada por omissão: o cartão diz o que é (escrita por inteligência artificial — sem o nome
    // «Claude», que as pessoas não conhecem) e oferece ligá-la para este local
    await page.waitForFunction(() => /Ativar a análise para este local/.test(document.querySelector('#cl-teaser')?.textContent || ''));
    assert.match(await page.locator('#cl-teaser').textContent(), /^Análise.*Opcional: uma análise escrita por inteligência artificial para este ponto exato, às 07:12, 13:12 e 19:42, com os modelos.*Uma análise por cidade: se alguém já a tiver aí, passas a ver a mesma\./s);
    await noClaude('Agora (sem análise)');
    assert.equal(calls.filter((c) => c === 'POST /api/places').length, 0, 'nada ligado sem o utilizador escolher');
    await noOverflow('Agora (sem análise)');
    await shot('02-agora-sem-analise.png');
    await page.click('#cl-teaser [data-act="place-on"]');
    // o 1.º registo pede o nome (obrigatório); depois liga
    await page.waitForSelector('#f-myname');
    assert.equal(calls.filter((c) => c === 'POST /api/places').length, 0, 'sem nome não liga');
    await page.click('[data-act="name-sheet-save"]');
    await toastIs(/Escreve o teu nome/);
    await page.fill('#f-myname', 'Ana');
    await page.click('[data-act="name-sheet-save"]');
    await toastIs(/Ligada\. A primeira análise chega hoje às 19:42/);
    assert.deepEqual(namePatches, [{ name: 'Ana' }]);
    assert.deepEqual(postBody, { name: RAW.place.name, lat: LAT, lon: LON });
    await page.waitForFunction(() => /A análise está ligada para este local/.test(document.querySelector('#cl-teaser').textContent));
    // a tarefa agendada fez a primeira análise
    analysed.add('casa');
    await page.evaluate(() => window.__mt.loadAnalysis(window.__mt.cfg.loc));
    await page.waitForFunction((t) => document.querySelector('#cl-teaser').textContent.includes(t), MOCK_ANALYSIS.titulo.slice(0, 30));
    const teaser = await page.locator('#cl-teaser').textContent();
    assert.match(teaser, new RegExp(MOCK_ANALYSIS.titulo.slice(0, 30)));
    assert.match(teaser, /Para Lisboa · 38,7223, −9,1393 · no ponto selecionado/, 'para que ponto é a análise');
    assert.match(teaser, /^AnáliseIA · /, 'o cartão chama-se «Análise», com o «IA» pequeno e subido');
    assert.equal(await page.locator('#cl-teaser .adv-src sup.ia').getAttribute('title'), 'Escrita por inteligência artificial');
    await noClaude('Agora (com análise)');
    await page.click('#h-chart .twin > summary');
    await page.waitForSelector('#h-chart .tbl tbody tr');
    assert.equal(await page.locator('#h-chart .tbl tbody tr').count(), 72, '72 horas na tabela');
    const firstH = await page.locator('#h-chart .tbl tbody tr').first().textContent();
    assert.match(firstH, /Sex 15h/, 'começa na hora atual: ' + firstH);
    await page.click('#h-chart .twin > summary');
    const cv = await page.locator('#h-chart .chart-canvas').boundingBox();
    await page.touchscreen.tap(cv.x + 150, cv.y + 100);
    await page.waitForSelector('#h-chart .chart-tip:not([hidden])');
    assert.match(await page.locator('#h-chart .chart-tip').textContent(), /temperatura.*chuva.*rajada/s);
    // radar no ponto (RainViewer): a chover desde as 15:20 → o "agora" e as próximas 2 h vêm do radar
    assert.match(nowTxt, /Radar no ponto: 0,6 mm\/h \(fraca\) · há 5 min/, 'linha do radar no Agora');
    assert.equal(await page.locator('.now .rad-strip .rs-bars i').count(), 13, '13 imagens nas últimas 2 h');
    assert.equal(await page.locator('.now .rad-strip .rs-bars i.r1').count(), 3, 'chuva nas 3 últimas');
    assert.match(await page.locator('.now .rad-strip').getAttribute('aria-label'), /^Radar no ponto nas últimas 2 horas: 13:40 0,0 mm\/h, .* 15:40 0,6 mm\/h$/);
    const ncSec = page.locator('.sec:has(h2:text("Próximas 2 horas"))');
    assert.match(await ncSec.locator('.lead').textContent(), /^A chover agora \(fraca, 0,6 mm\/h\); /);
    assert.equal(await ncSec.locator('.sec-h .sub').textContent(), 'radar e modelos');
    assert.match(await page.locator('.now-c').textContent(), /Chuva fraca/);
    assert.deepEqual(rvCalls.slice(0, 2).sort(), ['coverage', 'maps']);
    assert.equal(rvCalls.filter((c) => c === '256/7/0_0').length, 13, '13 imagens centradas no ponto (z7, cores exatas)');
    await noOverflow('Agora');
    await shot('02-agora.png');
    // a identidade anónima do telemóvel vai em todos os pedidos da app ao conector (sempre a mesma); as fontes em bruto não a levam
    const dev = await page.evaluate(() => JSON.parse(localStorage.getItem('meteo:device')));
    assert.match(`${dev.id}.${dev.token}`, /^[0-9a-f]{24}\.[0-9a-f]{48}$/);
    const apiIds = ids.filter((x) => /^\/api\/(status|analysis|places|reports)/.test(x.p));
    assert.ok(apiIds.length >= 5 && apiIds.every((x) => x.dev === `${dev.id}.${dev.token}` && !x.own), 'x-meteo-device em todos os pedidos da app');
    assert.ok(ids.filter((x) => /^\/api\/(raw|obs-history)/.test(x.p)).every((x) => !x.dev), 'as fontes em bruto não precisam dela');
    // o céu do cartão é um campo da Onda na placa gráfica (onda/ceu.onda → GLSL): chuva fraca de dia, nublado
    {
        const s0 = await page.evaluate(() => { const s = window.__mt.skyGL(); return { on: s.on, err: s.err, p: s.p }; });
        assert.ok(s0.on, `o céu da Onda está ligado (${s0.err})`);
        assert.equal(await page.locator('.now .sky.gl > canvas.sky-gl').count(), 1);
        assert.ok(Math.abs(s0.p[0] - 0.413) < 0.002 && s0.p[1] === 0 && s0.p[2] === 1 && (s0.p[4] & 1) === 1 && !(s0.p[4] & 64), `chuva fraca, encoberto, de dia: ${s0.p}`);
        const frames = () => page.evaluate(() => window.__mt.skyGL().frames);
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(200);
        const f0 = await frames();
        for (let k = 0; k < 3; k++) { await page.evaluate(() => window.__mt.render()); await page.waitForTimeout(120); }
        const f1 = await frames();
        await page.waitForTimeout(500);
        const f2 = await frames();
        assert.ok(f1 > f0 && f2 - f1 >= 8, `o céu continua depois de redesenhar (o mesmo canvas): ${f0} → ${f1} → ${f2}`);
        assert.equal(await page.locator('canvas.sky-gl').count(), 1, 'um só canvas WebGL na página');
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        await page.waitForTimeout(300);
        const g0 = await frames();
        await page.waitForTimeout(400);
        const g1 = await frames();
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(400);
        const g2 = await frames();
        assert.ok(g1 - g0 <= 1 && g2 - g1 >= 8, `pára fora do ecrã e volta: ${g0} → ${g1} → ${g2}`);
        // os píxeis, lidos da placa gráfica: gotas azuis discretas, e nenhuma por cima do ícone do tempo (o sinal principal)
        const px = await page.evaluate(() => {
            const { w, h, px } = window.__mt.skyGL(12.3);
            const cv = document.querySelector('.now canvas.sky-gl').getBoundingClientRect(), ic = document.querySelector('.now .now-i').getBoundingClientRect();
            const k = w / cv.width, cx = (ic.left + ic.width / 2 - cv.left) * k, cy = (ic.top + ic.height / 2 - cv.top) * k, R = (ic.width / 2) * k;
            let blue = 0, icon = 0, lit = 0;
            for (let row = 0; row < h; row++) for (let x = 0; x < w; x++) {
                const i = (row * w + x) * 4, r = px[i], g = px[i + 1], b = px[i + 2], y = h - 1 - row; // readPixels: de baixo para cima
                if (r + g + b > 30) lit++;
                if (b > 60 && b > r + 30) { blue++; if (Math.hypot(x - cx, y - cy) < R) icon++; }
            }
            return { blue: blue / (w * h), icon, lit: lit / (w * h) };
        });
        assert.ok(px.blue > 0.0005 && px.icon === 0, `gotas discretas, nenhuma no ícone: ${JSON.stringify(px)}`);
        assert.ok(px.lit > 0.2, `nuvens por todo o lado (encoberto): ${JSON.stringify(px)}`);
        // a arrastar para o lado: a página anda com o dedo sem ficar transparente e o céu fica parado (antes tremia)
        await swipe('#mt-body', [[300, 400], [288, 401], [240, 402]], { lift: false });
        const hold = await page.evaluate(async () => {
            const b = document.querySelector('#mt-body'), f = window.__mt.skyGL().frames;
            await new Promise((ok) => setTimeout(ok, 200));
            return { tr: b.style.transform, op: b.style.opacity, df: window.__mt.skyGL().frames - f };
        });
        assert.ok(hold.tr === 'translateX(-51px)' && hold.op === '' && hold.df === 0, `a arrastar (o motor comum: segue o dedo a 85 %): ${JSON.stringify(hold)}`);
        await page.evaluate(() => document.querySelector('#mt-body').dispatchEvent(new TouchEvent('touchend', { touches: [], bubbles: true })));
        await page.waitForTimeout(260);
        assert.equal(await page.evaluate(() => window.__mt.cfg.tab), 'agora', 'devagar e curto: volta ao sítio');
        // se a placa gráfica tirar o contexto, volta o céu em CSS (e a chuva no canvas 2D)
        await page.evaluate(() => document.querySelector('.now canvas.sky-gl').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
        await page.waitForFunction(() => !window.__mt.skyGL().on && !document.querySelector('.now .sky').classList.contains('gl'));
        assert.match(await page.evaluate(() => window.__mt.skyGL().err), /contexto perdido/);
    }
    // chuva em CSS (sem WebGL2): continua a cair depois de a página se redesenhar (antes parava ao fim de 1 s)
    assert.equal(await page.locator('.now .sky-rain').count(), 1, 'chuva fraca: a chuva do cartão no canvas');
    {
        await page.evaluate(() => window.scrollTo(0, 0)); // fora do ecrã a chuva pára (de propósito)
        await page.waitForTimeout(200);
        const f0 = await page.evaluate(() => window.__mt.rainFrames());
        for (let k = 0; k < 3; k++) { await page.evaluate(() => window.__mt.render()); await page.waitForTimeout(120); }
        const f1 = await page.evaluate(() => window.__mt.rainFrames());
        await page.waitForTimeout(500);
        const f2 = await page.evaluate(() => window.__mt.rainFrames());
        assert.ok(f1 > f0 && f2 - f1 >= 10, `a chuva continua depois de redesenhar: ${f0} → ${f1} → ${f2}`);
        // fora do ecrã pára; ao voltar ao topo, recomeça
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        await page.waitForTimeout(300);
        const g0 = await page.evaluate(() => window.__mt.rainFrames());
        await page.waitForTimeout(400);
        const g1 = await page.evaluate(() => window.__mt.rainFrames());
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(400);
        const g2 = await page.evaluate(() => window.__mt.rainFrames());
        assert.ok(g1 - g0 <= 1 && g2 - g1 >= 10, `pára fora do ecrã e volta: ${g0} → ${g1} → ${g2}`);
        // como no iPhone: o IntersectionObserver diz «fora do ecrã» a um canvas acabado de pôr na página — a chuva não pára
        const h0 = await page.evaluate(async () => {
            const IO = window.IntersectionObserver;
            window.IntersectionObserver = class { constructor(cb) { this.cb = cb; } observe(t) { setTimeout(() => this.cb([{ target: t, isIntersecting: false }]), 0); } disconnect() {} };
            window.__mt.render();
            await new Promise((ok) => setTimeout(ok, 100));
            const f = window.__mt.rainFrames();
            await new Promise((ok) => setTimeout(ok, 500));
            window.IntersectionObserver = IO;
            return window.__mt.rainFrames() - f;
        });
        assert.ok(h0 >= 10, `com o observador a dizer «fora do ecrã», a chuva continua: ${h0} imagens em 0,5 s`);
    }
    // o mar: o ponto fica a ~4 km da célula de mar (o Tejo) → cartão com a água, as ondas e o UV
    const mar = page.locator('#mar');
    await mar.waitFor();
    assert.match(await mar.textContent(), /Mar.*a 4,\d km.*Água\s*15,9°\s*fria.*Ondas\s*3,6 m.*10 s · de sudoeste.*UV hoje.*Mar agitado · ondulação de fundo 3,3 m\./s);
    await mar.locator('#d-mar > summary').click();
    assert.equal(await mar.locator('.sea-d').count(), 7, '7 dias de mar');
    if (SHOTS) await mar.screenshot({ path: path.join(SHOTS, '03b-mar.png') });
    // junto ao aviso do IPMA (do distrito), o que o ponto atinge nessas horas
    assert.match(await page.locator('.warn .w-here').first().textContent(), /^Aqui: [\d,]+ mm em 6 h e [\d,]+ mm numa hora/);
    // aviso em falta: os modelos no ponto chegam ao nível de um aviso que o IPMA não tem (tracejado, «sem aviso»)
    await page.evaluate(() => { window.__mt.st.fc = { ...window.__mt.st.fc, warnMissing: [{ type: 'Vento', level: 'yellow', start: '2026-11-06T18:00', end: '2026-11-06T20:00', covered: 0, here: { kind: 'wind', gust: 85, at: '18:00', level: 'yellow' } }] }; window.__mt.render(); });
    assert.match(await page.locator('.warn.miss.yellow').textContent(), /Vento · nível amarelo, sem aviso.*modelos no teu ponto.*Aqui: rajadas até 85 km\/h às 18h — nível amarelo, sem aviso do IPMA para estas horas\./s);
    await page.evaluate(() => { window.__mt.st.fc = { ...window.__mt.st.fc, warnMissing: [] }; window.__mt.render(); });
    assert.equal(await page.locator('.warn.miss').count(), 0);
    console.log('✓ Agora:', temp, '|', (await page.locator('.now-c').textContent()), '| radar no ponto, 72 h, 2 h, 12 indicadores, análise do Claude (desligada por omissão, ligada pelo cartão)');

    // 2b) "Está a chover?": o aviso manda no agora (45 min) e segue para o conector
    await page.click('.now [data-act="report"]');
    await page.waitForSelector('#mt-sheet:not([hidden]) .rpt-grid');
    assert.equal(await page.locator('#mt-sheet-title').textContent(), 'Está a chover?');
    assert.deepEqual(await page.locator('.rpt-grid button span').allTextContents(), ['Chuva', 'Chuva forte', 'Não chove', 'Nevoeiro', 'Granizo', 'Trovoada']);
    await noOverflow('folha do aviso');
    await shot('02b-aviso.png');
    await page.click('.rpt-grid [data-report="nao-chove"]');
    // 1.26: a previsão dava chuva → «Porque dizia chuva» (radar, estações, o que a aprendizagem faz), em vez do «Obrigado!»
    await page.waitForSelector('#mt-sheet:not([hidden]) .why');
    assert.equal(await page.locator('#mt-sheet-title').textContent(), 'Porque dizia chuva');
    const why = await page.locator('.why .note').allTextContents();
    assert.match(why[0], /^A previsão dava \d+% de chuva agora/);
    assert.ok(why.some((l) => /perdem peso na chuva deste local/.test(l)), why.join(' | '));
    await noOverflow('porque dizia chuva');
    if (SHOTS) await page.waitForTimeout(700); // a folha sobe com animação
    await shot('02c-porque-chuva.png');
    await page.click('#mt-sheet-card .mt-ibtn[data-act="close"]');
    await page.waitForSelector('#mt-sheet[hidden]', { state: 'attached' });
    await page.waitForFunction(() => /O teu aviso: Não chove/.test(document.querySelector('.now').textContent));
    assert.deepEqual(reportPosts.map(({ prev, ...r }) => r), [{ kind: 'nao-chove', time: NOW.replace('Z', '.000Z'), lat: LAT, lon: LON }], 'POST /api/reports');
    assert.ok(reportPosts[0].prev && typeof reportPosts[0].prev === 'object', `leva o que a previsão dizia: ${JSON.stringify(reportPosts[0].prev)}`);
    assert.match(await page.locator('.now').textContent(), /O teu aviso: Não chove · agora mesmo · conta até às 16:30/);
    assert.match(await ncSec.locator('.lead').textContent(), /^Não está a chover \(o teu aviso das 15:45\); /);
    assert.equal(await ncSec.locator('.sec-h .sub').textContent(), 'com o teu aviso');
    assert.doesNotMatch(await page.locator('.now-c').textContent(), /Chuva/);
    assert.match(await page.locator('.now [data-act="report"]').textContent(), /Mudar o aviso/);
    // outro aviso substitui-o
    await page.click('.now [data-act="report"]');
    await page.click('.rpt-grid [data-report="chuva"]');
    await page.waitForFunction(() => /O teu aviso: Chuva ·/.test(document.querySelector('.now').textContent));
    assert.match(await ncSec.locator('.lead').textContent(), /^Está a chover \(o teu aviso das 15:45\); /);
    assert.equal(reportPosts.length, 2);
    console.log('✓ "Está a chover?": aviso no agora (45 min) e no conector');

    // 3) Dias: 16 dias; tocar num dia → folha com as horas
    await tab('dias');
    assert.equal(await page.locator('.row.day').count(), 16);
    assert.match(await page.locator('.row.day').first().textContent(), /Hoje/);
    assert.equal(await page.locator('.grp-h').count(), 1, 'separador do ensemble');
    await noOverflow('Dias');
    await shot('03-dias.png');
    await page.click('.row.day[data-day="2"]');
    await page.waitForSelector('#mt-sheet:not([hidden]) #d-chart svg');
    assert.match(await page.locator('#mt-sheet-title').textContent(), /Domingo, 8 nov/);
    assert.equal(await page.locator('#mt-sheet .stats > div').count(), 10);
    await shot('04-dia.png');
    await page.click('#mt-sheet-card [data-act="close"]');
    await page.waitForFunction(() => document.querySelector('#mt-sheet').hidden);
    await page.click('.row.day[data-day="10"]');
    await page.waitForSelector('#mt-sheet:not([hidden])');
    assert.match(await page.locator('#mt-sheet-card').textContent(), /próximas 72 horas/);
    assert.equal(await page.locator('#mt-sheet #d-chart').count(), 0);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.querySelector('#mt-sheet').hidden);
    // hoje às 15:45 faltam 8 horas: a folha de hoje mostra as próximas 12 (passa da meia-noite), a encher a largura
    await page.click('.row.day[data-day="0"]');
    await page.waitForSelector('#mt-sheet:not([hidden]) #d-chart svg');
    assert.match(await page.locator('#mt-sheet-card').textContent(), /Próximas 12 horas/);
    const fill = await page.evaluate(() => { const sc = document.querySelector('#d-chart .chart-scroll'), cv = document.querySelector('#d-chart .chart-canvas'); return { cv: cv.offsetWidth, sc: sc.clientWidth }; });
    assert.ok(fill.cv >= fill.sc - 2, `o gráfico enche a largura (${fill.cv} ≥ ${fill.sc})`);
    if (SHOTS) await page.locator('#mt-sheet-card').screenshot({ path: path.join(SHOTS, '04b-hoje.png') });
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.querySelector('#mt-sheet').hidden);
    // gestos na folha do dia: para os lados muda de dia; puxar para baixo fecha (mesmo começando em cima do gráfico)
    await page.click('.row.day[data-day="2"]');
    await page.waitForSelector('#mt-sheet:not([hidden]) #d-chart svg');
    await swipe('#mt-sheet-title', LEFT);
    await page.waitForFunction(() => /9 nov/.test(document.querySelector('#mt-sheet-title').textContent));
    assert.equal(await page.evaluate(() => window.__mt.st.sheet.arg), 3);
    await swipe('#mt-sheet-title', RIGHT);
    await page.waitForFunction(() => /Domingo, 8 nov/.test(document.querySelector('#mt-sheet-title').textContent));
    await swipe('#mt-sheet-title', [[200, 300], [200, 312], [200, 322]]); // pouco: volta ao sítio
    await page.waitForTimeout(260);
    assert.equal(await page.evaluate(() => document.querySelector('#mt-sheet').hidden), false, 'um puxão curto não fecha');
    assert.equal(await page.evaluate(() => document.querySelector('#mt-sheet-card').style.transform), '');
    const scrolls = await page.evaluate(() => { const c = document.querySelector('#mt-sheet-card'); c.scrollTop = 120; return c.scrollTop > 0; });
    if (scrolls) {
        await swipe('#mt-sheet-title', [[200, 300], [200, 330], [200, 500]]);
        await page.waitForTimeout(260);
        assert.equal(await page.evaluate(() => document.querySelector('#mt-sheet').hidden), false, 'a meio da folha, puxar para baixo só sobe o conteúdo');
        await page.evaluate(() => { document.querySelector('#mt-sheet-card').scrollTop = 0; });
    }
    assert.ok(await page.evaluate(() => { const c = document.querySelector('#d-chart .chart-scroll'); return c.scrollWidth > c.clientWidth; }), 'o gráfico desliza para os lados');
    await swipe('#d-chart .chart-scroll', LEFT); // em cima do gráfico, para os lados é o gráfico (não muda de dia)
    assert.equal(await page.evaluate(() => window.__mt.st.sheet.arg), 2);
    await swipe('#d-chart .chart-scroll', [[200, 500], [202, 514], [204, 600], [205, 700]]);
    await page.waitForFunction(() => document.querySelector('#mt-sheet').hidden);
    // deslizar para os lados muda de separador: Dias → Agora; no primeiro, para a direita fica; um toque curto não muda
    await swipe('#mt-body', RIGHT);
    await page.waitForSelector('#mt-nav [data-tab="agora"].on');
    await swipe('#mt-body', RIGHT);
    await swipe('#mt-body', [[300, 400], [288, 401], [270, 402]]);
    await page.waitForTimeout(260);
    assert.equal(await page.evaluate(() => window.__mt.cfg.tab), 'agora');
    assert.equal(await page.evaluate(() => document.querySelector('#mt-body').style.transform), '');
    await swipe('#mt-body', LEFT);
    // a troca segue o dedo, sempre para o mesmo lado: a página sai para a esquerda a partir de onde o dedo a largou
    const kf = await page.evaluate(() => document.getAnimations().filter((a) => a.effect?.target?.id === 'mt-body').map((a) => a.effect.getKeyframes().map((k) => k.transform)));
    assert.deepEqual(kf, [['translateX(-153px)', 'translateX(-195px)']]); // (o motor comum: o dedo andou 180 px, a página 85 %)
    await page.waitForSelector('#mt-nav [data-tab="dias"].on');
    await page.waitForTimeout(300);
    // se o browser já começou a deslizar a página na vertical (toque que não se cancela), o gesto desiste
    await swipe('#mt-body', LEFT, { cancelable: false });
    await page.waitForTimeout(150);
    assert.equal(await page.evaluate(() => window.__mt.cfg.tab), 'dias');
    assert.equal(await page.evaluate(() => document.querySelector('#mt-body').style.transform), '');
    console.log('✓ gestos: folha do dia (para os lados muda de dia, para baixo fecha), separadores para os lados');
    console.log('✓ Dias: 16 dias, folha do domingo com as horas, dia 11 sem horas, hoje com as próximas 12 horas');

    // 4) Satélite e incêndios
    await tab('satelite');
    const src0 = await page.locator('#sat-img').getAttribute('src');
    assert.ok(src0.startsWith(`${PROXY}/api/sat?layer=geocolour&lat=${LAT}&lon=${LON}&km=600`), src0);
    await page.click('.chips [data-layer="lightning"]');
    await page.waitForFunction(() => /layer=lightning/.test(document.querySelector('#sat-img').src));
    await page.waitForFunction(() => { const i = document.querySelector('#sat-img'); return i.complete && i.naturalWidth > 0; });
    await page.click('[data-km="1200"]');
    await page.waitForFunction(() => /km=1200/.test(document.querySelector('#sat-img').src));
    const fireTxt = await page.locator('.sec:has(h2:text("Incêndios"))').textContent();
    assert.match(fireTxt, /Hoje.*(Reduzido|Moderado|Elevado|Muito elevado|Máximo)/s, 'risco IPMA');
    assert.match(fireTxt, /Mato · Em Curso/, 'ocorrência da ANEPC perto');
    assert.doesNotMatch(fireTxt, /Póvoa de Lanhoso/, 'ocorrência longe fica de fora');
    await noOverflow('Satélite');
    await shot('05-satelite.png');
    // camada Radar: a última imagem sobre as nuvens, centrada no ponto; z7/z6; as últimas 2 h a andar
    await page.click('.chips [data-layer="radar"]');
    await page.waitForSelector('#rad-img');
    const rsrc = await page.locator('#rad-img').getAttribute('src');
    assert.match(rsrc, new RegExp(`^https://tilecache\\.rainviewer\\.com${RV_MAPS.radar.past.at(-1).path}/512/7/38\\.7223/-9\\.1393/2/1_1\\.png$`), rsrc);
    assert.match(await page.locator('#sat-img').getAttribute('src'), /layer=geocolour&lat=38\.7223&lon=-9\.1393&km=244&/, 'nuvens por baixo, com a mesma largura');
    assert.equal(await page.locator('#rad-time').textContent(), '15:40 · há 5 min');
    assert.deepEqual(await page.locator('[data-rz]').allTextContents(), ['240 km', '490 km']);
    assert.match(await page.locator('.rad-leg').textContent(), /fraca.*moderada.*forte.*muito forte.*granizo/);
    await page.click('[data-act="rad-play"]');
    await page.waitForFunction(() => /Parar/.test(document.querySelector('[data-act="rad-play"]').textContent));
    await page.waitForFunction(() => /^13:\d0/.test(document.querySelector('#rad-time').textContent) || /^14:/.test(document.querySelector('#rad-time').textContent));
    await page.click('[data-act="rad-play"]');
    await page.waitForFunction(() => document.querySelector('#rad-time').textContent === '15:40 · há 5 min' && /Últimas 2 h/.test(document.querySelector('[data-act="rad-play"]').textContent));
    await page.click('[data-rz="6"]');
    await page.waitForFunction(() => /\/512\/6\//.test(document.querySelector('#rad-img').src));
    assert.ok(rvCalls.filter((c) => c === '512/7/1_1').length >= 13, 'as 13 imagens pré-carregadas para a animação');
    await noOverflow('Satélite (radar)');
    await shot('05b-radar.png');
    await page.click('[data-rz="7"]');
    await page.click('.chips [data-layer="geocolour"]');
    console.log('✓ Satélite: camadas e zoom pelo conector; radar (última imagem, z7/z6, últimas 2 h); incêndios (IPMA, FIRMS, ANEPC)');

    // 5) Análise: análise do Claude, ligar/desligar a análise, análise a pedido
    await tab('analise');
    assert.equal(await page.locator('.today .cl-head').textContent(), MOCK_ANALYSIS.titulo);
    assert.match(await page.locator('.today .cl-for').textContent(), /^Para Lisboa · 38,7223, −9,1393 · no ponto selecionado$/);
    assert.equal(await page.locator('.far-pt').count(), 0, 'análise deste ponto: sem aviso');
    assert.ok(await page.locator('.today .an-sec').count() >= 8, 'secções da análise');
    // os números da análise (sábado e domingo) entram na previsão a meias com a média dos modelos, mas só se vê o valor
    // final: nem tabela «modelos / Claude / na app», nem marca nos dias, nem nota na folha do dia (1.23: era confuso, e as
    // pessoas não sabem o que é o Claude)
    await page.click('#d-an > summary');
    await page.waitForSelector('#d-an[open] .an-sec');
    assert.equal(await page.locator('#an-num, .num-t, .cl-num').count(), 0, 'sem a tabela dos números');
    await noClaude('Análise (completa)');
    // as notas técnicas da análise sobre os dados (fontes em baixo, pluviómetros suspeitos) só aparecem ao dono
    const notes = () => page.locator('#d-an .an-sec h4', { hasText: 'Notas sobre os dados' }).count();
    assert.equal(await notes(), 0, 'quem não é dono não vê as notas sobre os dados');
    await page.evaluate(() => { const S = window.__mt.st; S.status = { ...(S.status || {}), owner: true }; window.__mt.render(); });
    assert.equal(await notes(), 1);
    assert.match(await page.locator('#d-an .an-sec', { hasText: 'Notas sobre os dados' }).textContent(), /^Notas sobre os dados \(só para o dono\)Proteção Civil\s*sem dados nesta corrida\s*Guimarães\s*pluviómetro com 0 mm/);
    await page.evaluate(() => { const S = window.__mt.st; S.status = { ...S.status, owner: false }; window.__mt.render(); });
    if (!(await page.locator('#d-an[open]').count())) await page.click('#d-an > summary');
    await page.click('#d-an > summary');
    await page.waitForFunction(() => !document.querySelector('#d-an').open);
    await tab('dias');
    assert.equal(await page.locator('.d-x', { hasText: '✦' }).count(), 0, 'sem marca nos dias');
    assert.match(await page.locator('.note', { hasText: 'Dias 1 a 7' }).textContent(), /corrigido com as observações e, até depois de amanhã, com a análise\./);
    assert.match(await page.locator('.note', { hasText: 'num valor quer dizer' }).textContent(), /^IA num valor quer dizer que foi ajustado pela análise \(escrita por inteligência artificial\): é a mistura .* a meias no início; .*até 80%.*até 20%.*Só hoje, amanhã e depois.*Nas próximas 5 horas manda o que se mede/);
    await noClaude('Dias');
    // a máxima de domingo mostrada é a final: a meias entre a dos modelos (a previsão sem a análise) e a da análise (15°);
    // quando muda à vista leva o «IA» pequeno e subido (como o º), sem empurrar a coluna
    const mx = await page.evaluate(() => window.__mt.st.fc.daily[2].tmax);
    const hiOf = async (i) => (await page.locator(`.row.day[data-day="${i}"] .d-hi`).textContent()).replace(/IA$/, '');
    const shown = await hiOf(2);
    assert.equal(shown, `${Math.round((mx + 15) / 2)}°`, `a máxima mostrada é a meias: modelos ${mx} e análise 15`);
    const moved = Math.round(mx) !== Math.round((mx + 15) / 2);
    assert.equal(await page.locator('.row.day[data-day="2"] .d-hi sup.ia').count(), moved ? 1 : 0, `«IA» na máxima de domingo só se muda à vista (${mx} → ${shown})`);
    assert.equal(await page.locator('.row.day[data-day="3"] sup.ia').count(), 0, 'segunda (sem números da análise): sem «IA»');
    assert.ok(await page.locator('.row.day sup.ia').count() >= 1, 'há valores marcados com «IA»');
    const al = await page.evaluate(() => [...document.querySelectorAll('.row.day')].slice(0, 4).map((r) => Math.round(r.querySelector('.d-hi').getBoundingClientRect().left)));
    assert.equal(new Set(al).size, 1, `as máximas continuam alinhadas: ${al}`);
    await page.click('.row.day[data-day="2"]');
    await page.waitForSelector('#mt-sheet:not([hidden]) .d-big');
    assert.equal(await page.locator('#mt-sheet .cl-num').count(), 0, 'sem nota na folha do dia');
    assert.equal((await page.locator('.d-big b').textContent()).split(' / ')[0].replace(/IA$/, ''), shown);
    assert.equal(await page.locator('.d-big b sup.ia').count() >= (moved ? 1 : 0), true);
    assert.match(await page.locator('.d-sub').textContent(), /consenso de \d+ modelos e da análise$/);
    await noClaude('folha do dia');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.querySelector('#mt-sheet').hidden);
    // com o peso afinado pela verificação (vem com a análise): 80% na máxima → a máxima de domingo chega-se mais à da análise
    await page.evaluate(() => { const S = window.__mt.st; S.analysis = { ...S.analysis, analysis: { ...S.analysis.analysis, pesos: { tmax: 0.8, tmin: 0.5, chuva: 0.3, rajada: 0.5, n: 6 } } }; window.__mt.render(); });
    const heavy = await hiOf(2);
    assert.equal(heavy, `${Math.round(mx + 0.8 * (15 - mx))}°`, `a 80%: ${shown} → ${heavy}`);
    await page.evaluate(() => { const S = window.__mt.st, { pesos, ...a } = S.analysis.analysis; S.analysis = { ...S.analysis, analysis: a }; window.__mt.render(); });
    assert.equal(await hiOf(2), shown, 'sem pesos: a meias');
    // desligado nos Ajustes: os dias voltam a ser só dos modelos
    await tab('ajustes');
    if (!(await page.locator('#d-adv[open]').count())) await page.click('#d-adv > summary'); // as preferências estão em «Avançado»
    assert.match(await page.locator('#claude-num').textContent(), /^Análise na previsão/);
    await page.click('[data-act="cnum-off"]');
    await tab('dias');
    assert.equal(await hiOf(2), `${Math.round(mx)}°`, 'desligado: a dos modelos');
    assert.equal(await page.locator('.row.day sup.ia').count(), 0, 'desligado: sem «IA» nos dias');
    await tab('ajustes');
    if (!(await page.locator('#d-adv[open]').count())) await page.click('#d-adv > summary');
    await page.click('[data-act="cnum-on"]');
    await tab('analise');
    assert.ok(await page.locator('[data-act="place-on"].on').count(), 'análise ligada (ligada no passo 2)');
    assert.match(await page.locator('.form .sw .hint').first().textContent(), /Ligada \(Lisboa\)/);
    // desligar pede confirmação; "Cancelar" não apaga nada
    await page.click('[data-act="place-off"]');
    await page.waitForSelector('#mt-sheet:not([hidden]) [data-act="off-yes"]');
    assert.match(await page.locator('#mt-sheet-card').textContent(), /Desligar a análise de Lisboa\?.*A análise atual fica guardada\./s);
    await page.click('#mt-sheet-card .btns-col [data-act="close"]');
    await page.waitForFunction(() => document.querySelector('#mt-sheet').hidden);
    assert.ok(!calls.includes('DELETE /api/places/casa'), 'cancelar não desliga');
    // confirmar → DELETE (o local fica guardado, desligado) e aviso com "Desfazer", que volta a ligar o mesmo local
    await page.click('[data-act="place-off"]');
    await page.click('#mt-sheet-card [data-act="off-yes"]');
    await toastIs(/desligada para Lisboa/);
    assert.ok(calls.includes('DELETE /api/places/casa'));
    assert.equal(places[0].off, true);
    await page.click('#mt-toast .t-undo');
    await toastIs(/ligada de novo/);
    assert.deepEqual(patchBody, { on: true }, 'Desfazer volta a ligar o mesmo local (o mesmo id)');
    assert.equal(places[0].off, undefined);
    await page.waitForSelector('[data-act="place-on"].on');
    // desligar e voltar a ligar com "Sim": o mesmo local outra vez
    await page.click('[data-act="place-off"]');
    await page.click('#mt-sheet-card [data-act="off-yes"]');
    await toastIs(/desligada/);
    await page.click('[data-act="place-on"]');
    await toastIs(/ligada de novo/);
    assert.equal(calls.filter((c) => c === 'POST /api/places').length, 1, 'sem locais novos: o mesmo, ligado de novo');
    // a análise na hora (sem horas marcadas): «Analisar agora» chama a tarefa e a app diz que vem daqui a uns minutos;
    // ao abrir, a análise velha mostra «a atualizar…»; os textos dizem «ao abrir a app» em vez das horas
    onOpen = { staleH: 6 };
    await page.evaluate(() => window.__mt.loadAnalysis(window.__mt.cfg.loc));
    await page.waitForFunction(() => /ao abrir a app, se tiver mais de 6 h/.test(document.querySelector('.form .sw .hint')?.textContent || ''));
    await page.click('[data-act="analyze"]');
    await toastIs(/Pedida: a análise fica pronta daqui a uns minutos/);
    assert.match(await page.locator('.today .an-meta').textContent(), /a atualizar: a nova chega daqui a uns minutos\./);
    await tab('agora');
    assert.match(await page.locator('#cl-teaser .adv-src').textContent(), /a atualizar…/);
    // 1.30: uma análise com mais de um dia não se mostra — nem o cartão do Agora; na Análise, só que vem a nova — e aparece
    // quando chega uma nova (pedido do dono: em Sampriz via-se a de há 6 dias)
    anAge = 26;
    await page.evaluate(() => window.__mt.loadAnalysis(window.__mt.cfg.loc));
    await page.waitForFunction(() => document.querySelector('#cl-teaser')?.hidden === true);
    assert.equal((await page.locator('#cl-teaser').textContent()).trim(), '', 'no Agora, sem o cartão');
    await tab('analise');
    assert.match(await page.locator('.an-old').textContent(), /^A preparar a análise de hoje: aparece aqui daqui a uns minutos\.$/);
    assert.equal(await page.locator('.today .cl-head').count(), 0, 'na Análise, sem a análise velha');
    anAge = null; // chegou a nova
    await page.evaluate(() => window.__mt.loadAnalysis(window.__mt.cfg.loc));
    await page.waitForSelector('.today .cl-head');
    await tab('agora');
    assert.equal(await page.locator('#cl-teaser').evaluate((e) => e.hidden), false, 'a nova aparece no Agora');
    await tab('analise');
    onOpen = null; refreshing = false;
    await page.evaluate(() => window.__mt.loadAnalysis(window.__mt.cfg.loc));
    await page.waitForFunction(() => !/ao abrir a app/.test(document.querySelector('.form .sw .hint')?.textContent || ''));
    await page.click('[data-act="analyze"]');
    await toastIs(/Análise feita/);
    assert.ok(refreshBody && refreshBody.summary.length > 500, 'resumo enviado ao Claude');
    assert.match(await page.locator('.today .cl-head').textContent(), /Análise a pedido/);
    // simples: a análise mostra o essencial (amanhã e o que vestir); o resto em «Ver a análise completa»; os detalhes
    // técnicos (fontes, fiabilidade, aprendizagem, observações, modelos) num só «Detalhes técnicos», fechado
    assert.match(await page.locator('.today').textContent(), /AmanhãSábado com nuvens.*O que vestir amanhãManhãcasaco leve/s);
    // por períodos: «Manhã · Tarde · Noite» em lista, o período a negrito
    assert.deepEqual(await page.locator('.today .an-sec:has(h4:text-is("O que vestir amanhã")) .an-per li b').allTextContents(), ['Manhã', 'Tarde', 'Noite']);
    assert.equal(await page.locator('.today .an-sec:has(h4:text-is("Amanhã")) .an-per li').count(), 3);
    if (SHOTS) await page.locator('.today').screenshot({ path: path.join(SHOTS, '06c-analise-periodos.png') });
    if (SHOTS) { await page.click('#d-an > summary'); await page.waitForSelector('#d-an[open] .an-days'); await page.locator('#d-an .an-days').screenshot({ path: path.join(SHOTS, '06d-proximos-dias.png') }); await page.click('#d-an > summary'); }
    assert.equal(await page.locator('#d-an').getAttribute('open'), null);
    assert.equal(await page.locator('#d-tec').getAttribute('open'), null);
    await shot('06-analise-simples.png');
    await page.click('#d-tec > summary');
    await page.waitForSelector('#d-tec[open] #fontes');
    // continua aberto quando a página se redesenha (dados novos); o evento «toggle» chega depois do clique
    await page.waitForFunction(() => window.__mt.st.open.has('d-tec'));
    await page.evaluate(() => window.__mt.render());
    assert.equal(await page.locator('#d-tec').getAttribute('open'), '');
    const nModels = await page.evaluate(() => window.__mt.st.fc.models.length);
    assert.equal(nModels, 10, '9 modelos + IPMA oficial');
    assert.equal(await page.locator('.sec:has(h2:text("Modelos")) .list .row').count(), nModels);
    assert.match(await page.locator('.sec:has(h2:text("Modelos"))').textContent(), /IPMA \(oficial\) oficial.*Lisboa - Jardim Botânico, a 1,0 km/s);
    // fontes lado a lado: consenso, IPMA, 9 modelos e ensemble em 3 dias, com o concelho do IPMA e a distância
    const cmp = page.locator('#fontes');
    assert.match(await cmp.locator('.sec-h .sub').textContent(), /^Previsão oficial IPMA: Lisboa - Jardim Botânico, 1,0 km$/);
    assert.equal(await cmp.locator('tbody tr').count(), 12);
    assert.deepEqual(await cmp.locator('thead th').allTextContents(), ['Fonte', 'Hoje', 'Amanhã', 'Dom 8']);
    assert.match(await cmp.locator('tbody tr').nth(1).textContent(), /^IPMAoficial18°\/12°chuva 100%/);
    assert.ok(await cmp.locator('.cmp-notes li').count() >= 3, 'resumo das divergências');
    assert.ok(await cmp.locator('td .hot, td .cold').count() >= 1, 'desvios de 2° ou mais destacados');
    // estações que entram na observação combinada
    assert.ok(await page.locator('.sec:has(h2:text("Observações usadas")) .row').count() >= 5);
    // aprendizagem: o local tem a análise → na atualização seguinte a memória do conector (30 dias) junta-se
    // aos 8 dias verificados agora (1.26: o aviso «Não chove» que contradiz a previsão já atualizou a previsão uma vez,
    // por isso a memória do conector pode já cá estar)
    assert.match(await page.locator('#aprendizagem .sec-h .sub').textContent(), /^(8 dias de memória · desde 30 out|3\d dias de memória · desde \d+ \w+)$/);
    const lc0 = learnCalls;
    await page.evaluate(() => window.__mt.refresh());
    assert.ok(learnCalls > lc0, 'pede a memória ao conector');
    const lr = page.locator('#aprendizagem');
    await page.waitForFunction(() => /\b3\d dias de memória/.test(document.querySelector('#aprendizagem .sec-h .sub')?.textContent || ''));
    assert.equal(await lr.locator('.lseg').count(), 2, 'variável e prazo');
    assert.deepEqual(await lr.locator('.lseg').first().locator('button').allTextContents(), ['Temperatura', 'Chuva', 'Vento']);
    assert.deepEqual(await lr.locator('.lseg').nth(1).locator('button').allTextContents(), ['Hoje', 'Amanhã', '3+ dias']);
    assert.equal(await lr.locator('.list .row').count(), 5, 'os 5 modelos verificados no exemplo');
    assert.match(await lr.locator('.list .row').first().textContent(), /^\s*Met Office.*mais certeiro.*erro médio 0,\d°.*×\d/s, 'o Met Office, que acerta há semanas, à frente');
    assert.ok(await lr.locator('.lchart svg path').count() === 3, 'evolução dos 3 com mais peso');
    const ukmoW = await page.evaluate(() => window.__mt.st.fc.models.find((m) => m.id === 'ukmo_seamless').learned.t[1]);
    assert.ok(ukmoW > 2, `peso do Met Office com a memória: ×${ukmoW}`);
    if (SHOTS) await lr.screenshot({ path: path.join(SHOTS, '06b-aprendizagem.png') });
    await lr.locator('[data-lv="r"]').click();
    await page.waitForSelector('#aprendizagem [data-lv="r"].on');
    assert.match(await lr.locator('.list').textContent(), /horas de chuva erradas|segue a temperatura/);
    await lr.locator('[data-ll="0"]').click();
    await page.waitForSelector('#aprendizagem [data-ll="0"].on');
    await lr.locator('[data-lv="t"]').click();
    const saved = await page.evaluate(() => { const i = JSON.parse(localStorage.getItem('meteo:learn-index')); return { n: i.length, days: Object.keys(JSON.parse(localStorage.getItem(i[0].key)).days).length }; });
    assert.deepEqual(saved, { n: 1, days: 38 }, 'memória guardada neste telemóvel (30 + 8 dias)');
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem(JSON.parse(localStorage.getItem('meteo:fc-index'))[0])).fc.learning.window), null, 'a previsão guardada não repete os dias');
    await noOverflow('Análise');
    await shot('06-analise.png');
    // tocar na notificação do fim do dia abre a app na análise completa (?tab=analise&abrir=d-an, que sai do endereço)
    await page.evaluate(() => { window.__mt.cfg.tab = 'agora'; window.__mt.render(); });
    await page.goto(url + '?tab=analise&abrir=d-an');
    await page.waitForSelector('#d-an[open]');
    assert.equal(await page.evaluate(() => location.search), '');
    assert.ok(await page.locator('#mt-nav [data-tab="analise"].on').count(), 'abre na Análise');
    assert.ok(await page.locator('#d-an .an-sec h4:text("Hoje")').isVisible(), 'com a análise completa aberta');
    // no iPhone a app fica visível antes de o service worker gravar o pedido do toque (e abre sem o endereço da notificação)
    const lateNav = (focus) => page.evaluate((f) => new Promise((ok) => setTimeout(ok, 1500)).then(async () => (await caches.open('meteonav'))
        .put('nav', new Response(JSON.stringify({ tab: 'analise', open: 'd-an', focus: f, at: Date.now() - (f ? 1000 : 2000) })))), focus);
    const inView = (id) => page.waitForFunction((i) => { const r = document.getElementById(i)?.getBoundingClientRect(); return r && r.top >= -2 && r.top < innerHeight; }, id); // folga de arredondamento (meio píxel)
    // o localStorage como estava nos telemóveis: o risco de incêndio numa chave nova por hora, nunca apagada. Ao abrir, sai
    await page.evaluate(() => { for (let i = 0; i < 30; i++) localStorage.setItem(`mc:ipma:rcm0:2026-11-0${1 + (i % 5)}T${String(i % 24).padStart(2, '0')}`, JSON.stringify({ t: Date.now(), v: { x: 'x'.repeat(20000) } })); });
    await page.goto(url);
    assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).filter((k) => /^mc:ipma:rcm[01]:/.test(k))), [], 'as chaves por hora saíram');
    assert.ok(await page.evaluate(() => Object.keys(localStorage).some((k) => k.startsWith('meteo:fc:'))), 'a última previsão está guardada');
    await page.click('#mt-nav [data-tab="agora"]');
    await lateNav('');
    await page.waitForSelector('#mt-nav [data-tab="analise"].on');
    await page.waitForSelector('#d-an[open]');
    // app em segundo plano: volta a ficar visível e o pedido (a da semana, ao domingo) chega depois
    await page.click('#mt-nav [data-tab="agora"]');
    await page.evaluate(() => { window.__mt.st.open.clear(); document.dispatchEvent(new Event('visibilitychange')); });
    await lateNav('an-semana');
    await page.waitForSelector('#d-an[open]');
    await inView('an-semana');
    assert.match(await page.locator('#an-semana').textContent(), /A semana em resumo/);
    console.log(`✓ Análise: Claude, análise (desligar e voltar a ligar o mesmo local), a pedido, ${nModels} modelos; a notificação abre a análise completa (também quando o pedido chega atrasado; ao domingo, na semana)`);

    // 6) Ajustes: conector, estado das fontes, tamanho da letra
    await tab('ajustes');
    // simples: Local, Notificações, Análise, Cores (1.28), Partilhar e Este telemóvel à vista; o resto em «Avançado» (fechado)
    assert.deepEqual((await page.locator('#mt-body > section.sec > .sec-h h2').allTextContents()).slice(0, 6), ['Local', 'Notificações', 'Locais com análise', 'Cores', 'Partilhar', 'Este telemóvel']);
    assert.equal(await page.locator('#d-adv').getAttribute('open'), null);
    await shot('07-ajustes-simples.png');
    await page.click('#d-adv > summary');
    await noClaude('Ajustes (com «Avançado» aberto)');
    assert.match(await page.locator('.disc').textContent(), /Análise: inteligência artificial \(Claude, da Anthropic\)\./, 'o nome fica nos créditos');
    await page.waitForSelector('#d-adv[open] #f-proxy');
    assert.equal(await page.locator('#f-proxy').inputValue(), PROXY);
    await page.waitForFunction(() => /Ligado · versão 1\.0\.0/.test(document.querySelector('#f-proxy-msg').textContent));
    const srcRows = await page.locator('.sec:has(h2:text("Estado das fontes")) .row').count();
    assert.ok(srcRows >= 10, 'estado das fontes: ' + srcRows);
    assert.match(await page.locator('.sec:has(h2:text("Estado das fontes"))').textContent(), /Modelos determinísticos.*Previsão oficial do IPMA \(concelho\)/s);
    const prec = await page.locator('.prec').textContent();
    assert.match(prec, /Previsão oficial IPMA: Lisboa - Jardim Botânico, 1,0 km/);
    assert.match(prec, /Observações: \d+ estações até \d+(,\d)? km \(a mais próxima a 1,0 km\)/);
    assert.match(prec, /Relevo: Vale · 70 m abaixo do relevo à volta/);
    assert.match(await page.locator('.sec:has(h2:text("Estado das fontes"))').textContent(), /Relevo à volta do ponto/);
    // ✕ na lista também pede confirmação; Desfazer volta a ligar
    assert.match(await page.locator('#locais .sec-h').textContent(), /sem limite de locais/, '1.29: sem limite de análises');
    assert.match(await page.locator('#locais').textContent(), /Uma análise por cidade \(partilhada com quem a ligar na mesma cidade\); se ninguém abrir a app durante 14 dias, fica em pausa até voltarem\./);
    assert.equal(await page.locator('#uso').count(), 0, 'o painel "Utilização" é só do dono');
    const dels0 = calls.filter((c) => c === 'DELETE /api/places/casa').length;
    await page.click('[data-rmplace="casa"]');
    await page.waitForSelector('#mt-sheet:not([hidden]) [data-act="off-yes"]');
    await page.click('#mt-sheet-card [data-act="off-yes"]');
    await toastIs(/desligada para Lisboa/);
    assert.equal(calls.filter((c) => c === 'DELETE /api/places/casa').length, dels0 + 1);
    await page.click('#mt-toast .t-undo');
    await toastIs(/ligada de novo/);
    assert.deepEqual(patchBody, { on: true });
    await page.waitForSelector('[data-rmplace="casa"]');
    // Partilhar: a partilha do sistema com o texto (que já leva o endereço e como instalar)
    await page.evaluate(() => Object.defineProperty(navigator, 'share', { configurable: true, value: async (d) => { window.__shared = d; } }));
    await page.click('[data-act="share"]');
    await page.waitForFunction(() => window.__shared);
    const shared = await page.evaluate(() => window.__shared);
    assert.deepEqual(Object.keys(shared).sort(), ['text', 'title']);
    assert.equal(shared.text, await page.evaluate(() => window.__mt.SHARE_TEXT));
    assert.ok(shared.text.startsWith('🌦️ Meteo — previsão do tempo para o sítio exato onde estás. Junta 9 modelos meteorológicos, 212 cenários'));
    assert.match(shared.text, /Grátis, sem conta e sem publicidade\. https:\/\/nelsonsous\.github\.io\/escolaplay\/meteo\/ — iPhone: abre no Safari → Partilhar → «Adicionar ao ecrã principal»\. Android: abre no Chrome → ⋮ → «Instalar app»\.$/);
    // sem partilha do sistema: copia o texto; sem isso, mostra-o para copiar à mão
    await page.evaluate(() => {
        Object.defineProperty(navigator, 'share', { configurable: true, value: undefined });
        Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t) => { window.__copied = t; } } });
    });
    await page.click('[data-act="share"]');
    await toastIs(/Texto copiado/);
    assert.equal(await page.evaluate(() => window.__copied), shared.text);
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => { throw new Error('sem acesso'); } } }));
    await page.click('[data-act="share"]');
    await page.waitForSelector('#mt-sheet:not([hidden]) #f-share');
    assert.equal(await page.locator('#f-share').inputValue(), shared.text);
    await noOverflow('folha Partilhar');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.querySelector('#mt-sheet').hidden);
    await page.click('[data-fs="l"]');
    assert.equal(await page.evaluate(() => document.documentElement.dataset.fs), 'l');
    await noOverflow('Ajustes (letra grande)');
    await shot('07-ajustes.png');
    await page.click('[data-fs="n"]');
    // 1.28: o dia e a noite — em Ajustes → Cores e no botão do topo do Agora; a barra das horas do iPhone vai com eles
    assert.deepEqual(await tema(), NOITE, 'em Automático, com o iPhone em escuro: a noite');
    assert.equal(await page.locator('#cores [data-thm="auto"].on').count(), 1, 'Cores: Automático por omissão');
    await page.click('#cores [data-thm="light"]');
    await toastIs(/^Cores: dia/);
    assert.deepEqual(await tema(), DIA, 'Dia: claro, com a barra das horas clara (horas a escuro)');
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('meteo:v1')).theme), 'light', 'a escolha fica guardada (o index.html lê-a ao abrir)');
    await noOverflow('Ajustes (dia)');
    // de dia lê-se tudo: em todos os separadores (com as secções abertas) e na folha de um dia, nenhum texto abaixo de 3:1
    // com o fundo (com DIA_LISTA=1, a lista dos que ficam abaixo de 4,5:1)
    const open0 = await page.evaluate(() => [...window.__mt.st.open]), baixos = {}, MINIMO = process.env.DIA_LISTA ? 4.5 : 3;
    for (const t of ['agora', 'dias', 'satelite', 'analise', 'ajustes']) {
        await tab(t);
        await page.waitForTimeout(200);
        await page.evaluate(() => document.querySelectorAll('#mt-body details').forEach((d) => { d.open = true; }));
        await page.waitForTimeout(150);
        baixos[t] = await contraste(page, MINIMO, '#mt-body');
        if (t === 'agora') await shot('10-agora-dia.png');
    }
    await tab('dias');
    await page.click('.row.day[data-day="2"]');
    await page.waitForFunction(() => !document.querySelector('#mt-sheet').hidden);
    await page.waitForTimeout(700);
    baixos.folha = await contraste(page, MINIMO, '#mt-sheet-card');
    await page.click('#mt-sheet-card .mt-ibtn[data-act="close"]');
    await page.waitForFunction(() => document.querySelector('#mt-sheet').hidden);
    await page.evaluate((o) => { const s = window.__mt.st.open; s.clear(); o.forEach((x) => s.add(x)); window.__mt.render(); }, open0);
    if (process.env.DIA_LISTA) console.log(JSON.stringify(baixos, null, 1));
    else assert.deepEqual(baixos, { agora: [], dias: [], satelite: [], analise: [], ajustes: [], folha: [] }, 'de dia, textos que se leem mal');
    // o botão do topo do Agora: abaixo da faixa das horas de um iPhone (47 px), ao meio do título e sem tocar no nome do local
    await tab('agora');
    // 1.28.2: o botão mostra as cores em uso (o sol de dia, a lua à noite; um «A» em automático) e tocar passa ao modo
    // seguinte (como nos Mercados: automático → dia → noite)
    const modoTema = () => page.evaluate(() => { const b = document.querySelector('#mt-body > .pg-tema'); return [b.dataset.modo, b.dataset.thm, (b.querySelector('svg circle') ? 'sol' : 'lua') + (b.querySelector('.pg-tema-a') ? '+A' : '')]; });
    assert.deepEqual(await modoTema(), ['light', 'dark', 'sol'], 'de dia: o sol, e tocar passa a noite');
    const posTema = await page.evaluate(() => {
        window.scrollTo(0, 0);
        const h = document.documentElement; h.style.setProperty('--safe-t', '47px');
        const b = document.querySelector('#mt-body > .pg-tema').getBoundingClientRect(), t = document.querySelector('#mt-body > .pg-t'), r = t.getBoundingClientRect(), fx = getComputedStyle(document.body, '::before');
        const out = { faixa: [fx.backgroundColor, fx.height], abaixo: b.top >= 47, aoMeio: Math.abs((b.top + b.bottom) / 2 - (r.top + r.bottom) / 2) <= 8, folga: parseFloat(getComputedStyle(t).paddingRight) >= b.width + 8, dentro: b.right <= innerWidth - 8 };
        h.style.removeProperty('--safe-t');
        return out;
    });
    assert.deepEqual(posTema, { faixa: ['rgb(0, 0, 0)', '47px'], abaixo: true, aoMeio: true, folga: true, dentro: true }, 'o botão do dia e da noite à vista no iPhone (e a faixa das horas preta, se ficar a barra da noite)');
    await page.click('#mt-body > .pg-tema');
    await toastIs(/^Cores: noite/);
    assert.deepEqual(await tema(), NOITE, 'tocar: a noite');
    assert.deepEqual(await modoTema(), ['dark', 'auto', 'lua'], 'à noite: a lua, e tocar passa a automático');
    assert.equal(await page.locator('#mt-body > .pg-tema').getAttribute('aria-label'), 'Cores: noite. Tocar passa a automático (como o iPhone)');
    await page.click('#mt-body > .pg-tema');
    await toastIs(/^Cores: automático \(como o iPhone\)/);
    assert.deepEqual(await modoTema(), ['auto', 'light', 'lua+A'], 'em automático com o iPhone em escuro: a lua com o «A», e tocar passa a dia');
    assert.equal(await page.locator('#mt-body > .pg-tema').getAttribute('aria-label'), 'Cores: automático, agora noite. Tocar passa a dia');
    assert.equal(await page.evaluate(() => window.__mt.cfg.theme), 'auto');
    assert.deepEqual(await tema(), NOITE, 'em automático, com o iPhone em escuro: a noite');
    const faixa = () => page.evaluate(() => getComputedStyle(document.body, '::before').backgroundColor);
    assert.equal(await faixa(), 'rgb(0, 0, 0)', 'à noite, a faixa das horas preta');
    // Automático segue o iPhone, também com a app aberta; de dia a faixa das horas é branca (sem a barra escura)
    await tab('ajustes');
    assert.equal(await page.locator('#cores [data-thm="auto"].on').count(), 1, 'em Ajustes também');
    await page.emulateMedia({ colorScheme: 'light' });
    await page.waitForFunction(() => document.documentElement.dataset.theme === 'light');
    assert.deepEqual(await tema(), DIA, 'o iPhone passa a claro: a app também');
    assert.equal(await faixa(), 'rgb(255, 255, 255)', 'de dia, com o iPhone em claro: a faixa das horas branca, como nos Mercados');
    await tab('agora');
    assert.deepEqual(await modoTema(), ['auto', 'light', 'sol+A'], 'em automático com o iPhone em claro: o sol com o «A» (nunca a lua de dia)');
    await tab('ajustes');
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark');
    assert.equal(await page.evaluate(() => window.__mt.cfg.theme), 'auto');
    console.log('✓ o dia e a noite: Cores (Automático, Dia, Noite), o botão do Agora com os três modos (abaixo das horas), a barra do iPhone, a faixa branca de dia e tudo a ler-se');
    // 1.27: uma 2.ª análise (Braga): as notificações escolhem os locais, que chegam juntos numa só
    places.push({ id: 'braga', name: 'Braga', lat: 41.5454, lon: -8.4265, mine: true, kind: 'guest', status: 'active', createdAt: NOW });
    await page.evaluate(() => window.__mt.loadAnalysis(window.__mt.cfg.loc));
    await page.waitForFunction(() => window.__mt.st.places.some((p) => p.id === 'braga'));
    // notificações do fim do dia: ligar (autorização + assinatura), mudar a hora, o domingo, teste, os locais e desligar
    const nt = page.locator('#notificacoes');
    assert.match(await nt.textContent(), /Resumo ao fim do diaComo vai estar amanhã e o que vestir/);
    // desligadas: só o interruptor (simples); a hora, o domingo e o teste aparecem quando se ligam
    assert.equal(await nt.locator('#f-push-time').count(), 0);
    assert.match(await nt.textContent(), /Às 19:00 por omissão; ao domingo, a semana que vem\./);
    await nt.locator('[data-act="push-on"]').click();
    await toastIs(/Notificação ligada: todos os dias às 19:00/);
    assert.equal(await nt.locator('#f-push-time').inputValue(), '19:00', '19:00 por omissão');
    assert.equal(await nt.locator('#f-push-time option').count(), 32, 'das 16:00 às 23:45, de 15 em 15 min');
    assert.equal(pushPosts.length, 1);
    assert.deepEqual({ ...pushPosts[0], subscription: pushPosts[0].subscription.endpoint },
        { subscription: 'https://fcm.googleapis.com/fcm/send/teste-ui', time: '19:00', sunday: true, places: ['casa', 'braga'], tz: 'Europe/Lisbon' }, 'com 2, os dois por omissão');
    assert.match(await nt.textContent(), /Às 19:00 · Lisboa e Braga/);
    assert.match(await nt.textContent(), /Chegam juntos numa só notificação, um local por linha/);
    assert.equal(await page.evaluate(() => window.__pushOpts.userVisibleOnly), true);
    assert.equal(await page.evaluate(() => window.__pushOpts.applicationServerKey.length), 65, 'a chave pública do conector (VAPID)');
    await page.waitForSelector('#notificacoes [data-act="push-on"].on');
    if (SHOTS) await nt.screenshot({ path: path.join(SHOTS, '07b-notificacoes.png') });
    await nt.locator('#f-push-time').selectOption('20:30');
    await toastIs(/Notificação às 20:30/);
    assert.equal(pushPosts.at(-1).time, '20:30');
    await nt.locator('[data-act="push-sun-off"]').click();
    await toastIs(/Guardado/);
    assert.equal(pushPosts.at(-1).sunday, false);
    await nt.locator('[data-act="push-test"]').click();
    await toastIs(/Enviada/);
    assert.equal(pushTests.length, 1);
    // só Lisboa; depois nenhum: sem locais, as notificações desligam-se
    await nt.locator('[data-pushpl="braga"][data-on="0"]').click();
    await toastIs(/Na notificação: Lisboa\./);
    assert.deepEqual(pushPosts.at(-1).places, ['casa']);
    assert.match(await nt.textContent(), /Às 20:30 · Lisboa/);
    await nt.locator('[data-pushpl="braga"][data-on="1"]').click();
    await toastIs(/Na notificação: Lisboa e Braga/);
    assert.deepEqual(pushPosts.at(-1).places, ['casa', 'braga']);
    await nt.locator('[data-pushpl="casa"][data-on="0"]').click();
    await toastIs(/Na notificação: Braga/);
    await nt.locator('[data-pushpl="braga"][data-on="0"]').click();
    await toastIs(/Notificações desligadas/);
    assert.ok(calls.includes('DELETE /api/push'));
    assert.equal(await page.evaluate(() => window.__pushSub), null, 'a assinatura do browser também sai');
    await noOverflow('Ajustes (notificações)');
    // este telemóvel: o código curto e o nome opcional que o dono vê
    const me = page.locator('#telemovel');
    assert.match(await me.locator('.sec-h .sub').textContent(), /^código a1b2c3$/);
    assert.match(await me.textContent(), /Só o dono da app vê este nome/);
    await me.locator('#f-name').fill('  Nelson ');
    await me.locator('#f-name').press('Enter');
    await toastIs(/Nome guardado: Nelson\./);
    assert.deepEqual(namePatches, [{ name: 'Ana' }, { name: '  Nelson ' }]);
    assert.equal(await page.locator('#f-name').inputValue(), 'Nelson');
    console.log('✓ Ajustes: conector ligado, estado de', srcRows, 'fontes, relevo, letra grande, partilhar (sistema, copiar, à mão), notificações (19:00, hora, domingo, teste)');

    // 6b) ponto a 8,6 km do local com análise: a análise diz que é de outro ponto e oferece mudar (PATCH, mesmo id)
    const patches0 = calls.filter((c) => c === 'PATCH /api/places/casa').length;
    await page.click('.form [data-act="place"]');
    await page.waitForSelector('#f-q');
    await page.fill('#f-q', 'Ama');
    await page.waitForSelector('#f-res [data-pick="2"]');
    await page.click('#f-res [data-pick="2"]');
    await tab('agora');
    await page.waitForFunction(() => document.querySelector('h1.pg-t').textContent.trim() === 'Amadora' && document.querySelector('#cl-teaser.far'));
    assert.match(await page.locator('#cl-teaser').textContent(), /Para Lisboa · 38,7223, −9,1393 · a 8,6 km do ponto selecionado.*Esta análise é para um ponto a 8,6 km daqui/s);
    assert.equal(await page.locator('#cl-teaser [data-act="place-move"]').count(), 1, 'oferece mudar no cartão');
    await tab('analise');
    const far = page.locator('.far-pt');
    assert.match(await far.textContent(), /Esta análise é para outro ponto, a 8,6 km daqui.*Para Lisboa · 38,7223, −9,1393 · a 8,6 km do ponto selecionado/s);
    assert.ok(await page.locator('[data-act="place-off"].on').count(), 'a análise não está neste ponto');
    await noOverflow('Análise (de outro ponto)');
    await shot('07a-analise-outro-ponto.png');
    await far.locator('[data-act="place-move"]').click();
    await toastIs(/A análise de Lisboa passa a ser para este ponto/);
    assert.ok(calls.includes('PATCH /api/places/casa'), 'mesmo id: a análise e as lições ficam');
    assert.deepEqual(patchBody, { lat: 38.7536, lon: -9.2302 }, 'só as coordenadas (o nome fica)');
    await page.waitForFunction(() => /já passou para este ponto/.test(document.querySelector('.far-pt').textContent));
    assert.equal(await page.locator('.far-pt [data-act="place-move"]').count(), 0);
    assert.ok(await page.locator('[data-act="place-on"].on').count(), 'análise ligada para este ponto');
    // Desfazer: volta ao ponto anterior
    await page.click('#mt-toast .t-undo');
    await toastIs(/voltou ao ponto anterior/);
    assert.deepEqual(patchBody, { lat: 38.7223, lon: -9.1393 });
    await page.waitForSelector('.far-pt [data-act="place-move"]');
    // e mudar a partir do cartão do Agora
    await tab('agora');
    await page.click('#cl-teaser [data-act="place-move"]');
    await toastIs(/passa a ser para este ponto/);
    await page.waitForFunction(() => /já passou para este ponto/.test(document.querySelector('#cl-teaser').textContent));
    assert.equal(calls.filter((c) => c === 'PATCH /api/places/casa').length, patches0 + 3, 'mudar, desfazer e mudar outra vez');
    await noOverflow('Agora (análise de outro ponto)');
    await shot('07b-outro-ponto.png');
    await tab('ajustes');
    console.log('✓ análise de outro ponto (8,6 km): aviso, mudar para este ponto (PATCH) e desfazer');

    // 7) mudar de local (folha): pesquisa → Porto; nomes com HTML ficam como texto
    await page.click('.form [data-act="place"]');
    await page.waitForSelector('#f-q');
    await page.fill('#f-q', 'Por');
    await page.waitForSelector('#f-res [data-pick="1"]');
    assert.match(await page.locator('#f-res').textContent(), /<img src=x onerror=alert\(1\)>/, 'nome escapado');
    await page.click('#f-res [data-pick="0"]');
    await tab('agora');
    await page.waitForFunction(() => document.querySelector('h1.pg-t').textContent.trim() === 'Porto' && document.querySelector('.now'));
    await page.waitForFunction(() => !window.__mt.st.loading);
    // o local pesquisado fica nos «meus locais»; a lista marca o atual e o que tem análise (✦)
    await toastIs(/Porto guardado nos teus locais/);
    assert.ok(await page.evaluate(() => window.__mt.cfg.favs.some((f) => f.name === 'Porto')));
    await page.click('h1.pg-t [data-act="place"]');
    await page.waitForSelector('#mt-sheet .locs');
    const locs = await page.locator('#mt-sheet .locs').textContent();
    assert.match(await page.locator('#mt-sheet-title').textContent(), /Os meus locais/);
    assert.match(locs, /Porto.*a ver agora/s);
    assert.match(locs, /^Porto a ver agora✕\S.*✦ com análise/s, 'o outro local (com análise) marcado com ✦');
    await noClaude('Os meus locais');
    // arrastar uma linha para a esquerda apaga-a (com «Desfazer»); o vermelho «Apagar» aparece por trás
    const row0 = '#mt-sheet .locs .wl-i:first-child .wl-go';
    const rowState = () => page.evaluate(() => { const r = document.querySelector('#mt-sheet .locs .wl-i:first-child'); return [r.classList.contains('swp'), r.classList.contains('arm'), r.dataset.sw || '']; });
    const lift = () => page.evaluate((s) => document.querySelector(s).dispatchEvent(new TouchEvent('touchend', { touches: [], bubbles: true })), row0);
    await swipe(row0, [[300, 300], [288, 301], [262, 302]], { lift: false });
    assert.deepEqual(await rowState(), [true, false, 'Apagar']);
    await lift(); // larga antes do limite: volta ao sítio
    await page.waitForTimeout(260);
    assert.equal(await page.evaluate(() => window.__mt.cfg.favs[0]?.name), 'Porto', 'curto demais: não apaga');
    assert.deepEqual(await rowState(), [false, false, 'Apagar']);
    await swipe(row0, [[340, 300], [328, 301], [200, 302], [100, 303]], { lift: false });
    assert.deepEqual(await rowState(), [true, true, 'Apagar'], 'passou o limite: fica vermelho');
    await lift();
    await toastIs(/Porto apagado dos teus locais/);
    assert.ok(!(await page.evaluate(() => window.__mt.cfg.favs.some((f) => f.name === 'Porto'))));
    assert.doesNotMatch(await page.locator('#mt-sheet .locs').textContent(), /^Porto/);
    await page.click('#mt-toast .t-undo');
    await page.waitForFunction(() => window.__mt.cfg.favs[0]?.name === 'Porto');
    assert.match(await page.locator('#mt-sheet .locs').textContent(), /^Porto a ver agora✕/);
    assert.equal(await page.evaluate(() => document.querySelector('#mt-sheet').hidden), false, 'a folha continua aberta');
    console.log('✓ gestos: arrastar para a esquerda apaga um local, com «Desfazer»');
    if (SHOTS) { await page.waitForTimeout(700); await page.screenshot({ path: path.join(SHOTS, '08-os-meus-locais.png') }); }
    await page.click('#mt-sheet-card .mt-ibtn[data-act="close"]');
    await page.waitForSelector('#mt-sheet', { state: 'hidden' });
    // 1.29: sem limite de análises por pessoa — com Lisboa e Braga, ligar aqui (Porto) liga uma 3.ª, sem perguntar qual trocar
    await page.waitForFunction(() => /Ativar a análise para este local/.test(document.querySelector('#cl-teaser')?.textContent || ''));
    assert.doesNotMatch(await page.locator('#cl-teaser').textContent(), /Já acompanhas/);
    await page.click('#cl-teaser [data-act="place-on"]');
    await toastIs(/^Ligada\. A primeira análise chega/);
    assert.equal(calls.filter((c) => c === 'POST /api/places').length, 2, 'o conector liga-a (201): nada a trocar');
    assert.equal(await page.locator('#mt-sheet [data-swap]').count(), 0);
    console.log('✓ mudar de local: Porto; sem limite de análises por pessoa (a 3.ª liga-se sem perguntar qual trocar)');

    // 8) sem rede para os modelos: puxar para atualizar → fica a última previsão, com aviso
    await page.evaluate(() => window.scrollTo(0, 0));
    failModels = true;
    await page.evaluate(() => {
        const t = (y) => new Touch({ identifier: 1, target: document.body, clientX: 200, clientY: y });
        document.body.dispatchEvent(new TouchEvent('touchstart', { touches: [t(120)], bubbles: true }));
        for (const y of [160, 220, 300]) document.body.dispatchEvent(new TouchEvent('touchmove', { touches: [t(y)], bubbles: true }));
        document.body.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [t(300)], bubbles: true }));
    });
    await page.waitForSelector('.banner.warn');
    assert.match(await page.locator('.banner.warn').textContent(), /última previsão guardada/);
    assert.match(await page.locator('#mt-status').textContent(), /Sem ligação · dados de 15:45/);
    await shot('08-sem-rede.png');
    // 8b) abrir a app dias depois e ainda sem rede: a previsão guardada aparece com o dia, e nunca chama «Hoje» a um dia passado
    await page.clock.setFixedTime(new Date(Date.parse(NOW) + 2 * 86400e3));
    await page.goto(url);
    await page.waitForSelector('.banner.warn');
    assert.match(await page.locator('#mt-status').textContent(), /Sem ligação · dados de sex 6 15:45/);
    assert.doesNotMatch(await page.locator('[data-day="0"] .d-n b').first().textContent(), /hoje/i, 'o dia 6 já não é «Hoje» a 8');
    // com rede outra vez: ao voltar à app vai buscar a previsão nova (a guardada é de outro dia)
    failModels = false;
    await page.clock.setFixedTime(new Date(NOW));
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await page.waitForFunction(() => /Atualizado às/.test(document.querySelector('#mt-status')?.textContent || ''));
    console.log('✓ previsão guardada de outro dia: sem «Hoje» falso; atualiza ao voltar à app');
    // 8c) abrir 2 h depois (no mesmo dia): enquanto a nova não chega (aqui, sem rede), o «agora» já é a hora em curso
    const nHours = async () => Number((await page.locator('#h-chart [aria-label^="Gráfico das próximas"]').getAttribute('aria-label')).match(/próximas (\d+) horas/)[1]);
    const n0 = await nHours();
    failModels = true;
    await page.clock.setFixedTime(new Date(Date.parse(NOW) + 2 * 3600e3));
    await page.goto(url);
    await page.waitForSelector('.banner.warn');
    assert.equal(await nHours(), n0 - 2, 'as 2 horas que passaram saem do gráfico');
    assert.doesNotMatch(await page.locator('main').textContent(), /Observado .* há /, 'a observação de há 2 h não se mostra como de agora');
    failModels = false;
    await page.clock.setFixedTime(new Date(NOW));
    await page.goto(url);
    await page.waitForFunction(() => /Atualizado às/.test(document.querySelector('#mt-status')?.textContent || ''));
    assert.equal(await nHours(), n0);
    console.log('✓ abrir horas depois: o «agora» passa logo para a hora em curso, antes de chegar a previsão nova');
    failModels = false;
    console.log('✓ puxar para atualizar sem rede: mantém a previsão com aviso');

    // 9) o dono: abre a app uma vez com ?dono=<código> → fica só neste telemóvel e sai do endereço
    await page.goto(url + '?dono=' + encodeURIComponent(OWNER_CODE));
    await toastIs(/Modo dono ligado neste telemóvel/);
    assert.equal(await page.evaluate(() => location.search), '', 'o código sai do endereço');
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('meteo:dono'))), OWNER_CODE);
    assert.ok(ids.slice(-3).every((x) => x.own === encodeURIComponent(OWNER_CODE) && x.dev === `${dev.id}.${dev.token}`), 'x-meteo-owner nos pedidos');
    await tab('ajustes');
    await page.waitForSelector('#uso .use-st');
    const uso = await page.locator('#uso').textContent();
    assert.match(uso, /Telemóveis hoje3.*7 dias · 30 dias5 · 89 no total \(1 teu\)/s);
    assert.match(uso, /Analisados por corrida2 de 15/);
    assert.match(uso, /Casa da Anaem uso · abriu a app hoje/);
    assert.deepEqual(await page.locator('#uso .use-l').first().locator('li').allTextContents(), [
        'Nelson · a1b2c3 (teu)abriu hoje · Lisboa', 'Ana · f0e9d8abriu hoje · Casa da Ana · notificações', 'Telemóvel 9c8b7aabriu há 3 dias · sem análise']);
    assert.equal(await page.locator('#uso .use-t tbody tr').count(), 7);
    assert.match(await page.locator('#uso .use-t tbody tr').first().textContent(), /^Hoje201$/);
    assert.match(await page.locator('#uso .use-t tfoot').textContent(), /^7 dias2017$/);
    assert.match(await page.locator('#f-proxy-msg').textContent(), /és o dono/);
    // os locais dos outros: só o nome e ~1 km
    assert.match(await page.locator('#locais').textContent(), /Dos outros telemóveis.*Casa da Ana~41,55, −8,43 · em uso/s);
    assert.match(await page.locator('#locais .sec-h').textContent(), /sem limite de locais/);
    await noOverflow('Ajustes do dono');
    await shot('09-dono.png');
    // a análise dos outros: só 1× por dia
    await page.click('#uso [data-others="1x"]');
    await toastIs(/Análise dos outros: só 1× por dia \(07:34\)/);
    assert.deepEqual(settingsBody, { others: '1x' });
    await page.waitForSelector('#uso [data-others="1x"].on');
    // desligar o local de outro telemóvel (confirmar) e voltar a ligá-lo
    await page.click(`[data-rmplace="${guestPlace.id}"]`);
    await page.waitForSelector('#mt-sheet:not([hidden]) [data-act="off-yes"]');
    assert.match(await page.locator('#mt-sheet-card').textContent(), /Desligar a análise de Casa da Ana\?.*É o local de outro telemóvel\..*não a pode voltar a ligar; tu podes, em Ajustes/s);
    await page.click('#mt-sheet-card [data-act="off-yes"]');
    await toastIs(/desligada para Casa da Ana/);
    assert.equal(guestPlace.offBy, 'owner');
    await page.waitForSelector(`[data-onplace="${guestPlace.id}"]`);
    assert.match(await page.locator('#locais').textContent(), /desligada por ti/);
    await page.click(`[data-onplace="${guestPlace.id}"]`);
    await toastIs(/Análise de Casa da Ana ligada de novo/);
    assert.equal(guestPlace.off, undefined);
    // esquecer o código: ?dono= vazio
    await page.goto(url + '?dono=');
    await toastIs(/Código do dono esquecido/);
    assert.equal(await page.evaluate(() => localStorage.getItem('meteo:dono')), null);
    // na app instalada (iPhone: memória à parte do Safari) o código escreve-se em Ajustes → Conector → "Sou o dono desta app"
    await page.click('#d-adv > summary'); // o código do dono está em Ajustes → Avançado → Conector de dados
    await page.waitForSelector('details.own summary');
    await page.click('details.own summary');
    await page.fill('#f-owner', 'código errado');
    await page.click('[data-act="owner-save"]');
    await toastIs(/não aceitou este código/);
    await page.fill('#f-owner', OWNER_CODE);
    await page.press('#f-owner', 'Enter');
    await toastIs(/Modo dono ligado neste telemóvel/);
    await page.waitForSelector('#uso');
    assert.match(await page.locator('.own-row').textContent(), /És o dono desta app/);
    await page.click('.own-row [data-act="owner-forget"]');
    await toastIs(/Código do dono esquecido/);
    await page.waitForSelector('details.own');
    console.log('✓ dono: ?dono= guardado e fora do endereço, Utilização, análise dos outros, locais dos outros (~1 km), esquecer o código; código escrito na app');

    // 1.28: na app instalada (iPhone) a barra das horas só se lê ao abrir: mudar o dia e a noite volta a abrir a página,
    // já com a escolha guardada (e o index.html acerta a barra antes de pintar)
    await tab('agora');
    await page.evaluate(() => { Object.defineProperty(navigator, 'standalone', { configurable: true, get: () => true }); window.__antes = 1; });
    await Promise.all([page.waitForEvent('load'), page.click('#mt-body > .pg-tema')]);
    await page.waitForFunction(() => !window.__antes && document.querySelector('#mt-body > .pg-tema'));
    assert.deepEqual(await tema(), DIA, 'na app instalada: aberta de novo, já de dia e com a barra clara');
    await toastIs(/^Cores: dia/); // o aviso do modo escolhido aparece depois de abrir
    console.log('✓ na app instalada, mudar o dia e a noite abre a página de novo com a barra das horas certa');

    assert.deepEqual(unexpected, [], 'sem pedidos à rede real');
    assert.deepEqual(errors, [], 'sem erros na consola');
    console.log('✓ sem erros na consola e sem pedidos à rede real');
    await browser.close();
    server.close();
    console.log('UI OK');
})().catch((e) => { console.error('FALHOU:', e); process.exit(1); });
