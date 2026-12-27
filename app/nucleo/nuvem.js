// Cópia de segurança opcional no Firestore (coleção backups/, a mesma do EscolaPlay antigo, com códigos novos).
// Vai só o progresso: nome, textos escritos e prémios combinados nunca saem do aparelho.
import { E, perfil, guarda, junta } from './estado.js';
import { quando, avisa } from './util.js';

const API = 'https://firestore.googleapis.com/v1/projects/escolaplay-86fb2/databases/(default)/documents', KEY = 'AIzaSyDoFI-3-V1357jIMIC4FxLhH2UNlJgGzG8';
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const novoCodigo = () => 'P' + [...crypto.getRandomValues(new Uint8Array(7))].map(x => LETRAS[x % LETRAS.length]).join('');
export const codigoValido = c => /^P[A-Z2-9]{7}$/.test(c);

export function semPrivado(p) { const { nome, escrita, codigo, copia, missao, premios, perg, duv, ...r } = p; return r; }

export async function envia(p) {
  const nome = API.replace('https://firestore.googleapis.com/v1/', '') + '/backups/' + p.codigo;
  const r = await fetch(`${API}:commit?key=${KEY}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ writes: [{ update: { name: nome, fields: { v: { integerValue: 3 }, profile: { mapValue: { fields: { dados: { stringValue: JSON.stringify(semPrivado(p)) } } } }, max: { nullValue: null } } }, updateTransforms: [{ fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' }] }] }) });
  if (!r.ok) throw new Error('nuvem ' + r.status); p.copia = Date.now(); guarda();
}
export async function recebe(codigo) {
  const r = await fetch(`${API}/backups/${codigo}?key=${KEY}`); if (r.status === 404) return null; if (!r.ok) throw new Error('nuvem ' + r.status);
  const s = (await r.json()).fields?.profile?.mapValue?.fields?.dados?.stringValue; return s ? JSON.parse(s) : null;
}
/** Junta o que está na nuvem com o que está aqui e volta a enviar. */
export async function sincroniza(p = perfil()) {
  if (!p?.codigo) return false; if (!navigator.onLine) throw new Error('sem internet'); const l = await recebe(p.codigo);
  if (l) { const j = junta(p, l); for (const k of ['xp', 'seq', 'unid', 'ex', 'dias', 'contas', 'medalhas', 'voltas', 'testes', 'agenda', 'jogos', 'cartas']) p[k] = j[k]; }
  await envia(p); avisa('sincronizado', p); return true;
}
/** Primeira cópia: só fica com código se a nuvem a aceitar. */
export async function criaCopia(p) { const c = p.codigo; p.codigo ||= novoCodigo(); try { await envia(p); } catch (e) { p.codigo = c; throw e; } }
let t = 0;
export function vigia() {
  const tenta = () => sincroniza().catch(() => {});
  quando('mudou', () => { if (perfil()?.codigo) { clearTimeout(t); t = setTimeout(tenta, 30e3); } });
  addEventListener('online', tenta); document.addEventListener('visibilitychange', () => { if (!document.hidden) tenta(); }); tenta();
}
/** Cópia em ficheiro (fica com a família): todos os perfis, com nomes e textos. */
export const ficheiro = () => new File([JSON.stringify(E)], `escolaplay-${new Date().toISOString().slice(0, 10)}.json`, { type: 'application/json' });
export function doFicheiro(txt) {
  const x = JSON.parse(txt); if (x?.v !== 1 || !Array.isArray(x.perfis)) throw new Error('ficheiro inválido');
  for (const p of x.perfis) { const i = E.perfis.findIndex(q => q.id === p.id); if (i < 0) E.perfis.push(p); else { const j = junta(E.perfis[i], p); Object.assign(E.perfis[i], j); } }
  E.ativo ||= E.perfis[0]?.id || null; guarda(true); return x.perfis.length;
}
