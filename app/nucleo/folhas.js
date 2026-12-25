// Folhas de resposta (traços a dedo ou lápis e texto escrito). Ficam só neste aparelho, em IndexedDB; sem ele, duram até fechar a app. O texto só sai se um adulto ligar a opinião da IA (opiniao.js).
const M = new Map(); let bd = null;
const abre = () => bd ||= new Promise(ok => { try { const r = indexedDB.open('escolaplay_folhas', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); } catch { ok(null); } });
export async function leFolha(k) {
  if (M.has(k)) return M.get(k); const b = await abre(); if (!b) return null;
  return new Promise(ok => { try { const q = b.transaction('f').objectStore('f').get(k); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); } catch { ok(null); } });
}
/** v = { t: traços, h: altura, x: texto } ou null para apagar. */
export async function guardaFolha(k, v) { M.set(k, v); const b = await abre(); if (!b) return; try { const s = b.transaction('f', 'readwrite').objectStore('f'); v ? s.put(v, k) : s.delete(k); } catch { /* fica só na memória */ } }
