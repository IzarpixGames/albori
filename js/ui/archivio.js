// Dove vivono i mondi: sul Mac in file, tramite il piccolo server locale; sul web dentro il dispositivo stesso (IndexedDB).
import { congela } from '../sim/mondo.js'; import { anno } from '../sim/base.js';
export const WEB = !['127.0.0.1', 'localhost'].includes(location.hostname);
let base = null; const apri = () => (base ||= new Promise((ok, no) => { const r = indexedDB.open('albori', 1); r.onupgradeneeded = () => { r.result.createObjectStore('meta'); r.result.createObjectStore('mondi'); }; r.onsuccess = () => ok(r.result); r.onerror = () => { base = null; no(r.error); }; }));
const conDati = async (modo, f) => { const d = await apri(); return new Promise((ok, no) => { const t = d.transaction(['meta', 'mondi'], modo), q = f(t.objectStore('meta'), t.objectStore('mondi')); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error || new Error('archivio')); }); };
async function chiediQui(u, o) {
  const id = u.split('/')[3]; if (!id) return (await conDati('readonly', (m) => m.getAll())).sort((a, b) => b.visto - a.visto);
  if (!o) { const s = await conDati('readonly', (m, w) => w.get(id)); if (!s) throw new Error('archivio 404'); return JSON.parse(s); }
  if (o.method === 'DELETE') { await conDati('readwrite', (m, w) => { m.delete(id); w.delete(id); }); return { ok: true }; }
  const b = JSON.parse(o.body); await conDati('readwrite', (m, w) => { m.put(b.meta, id); if (b.mondo) w.put(JSON.stringify(b.mondo), id); }); return { ok: true };
}
const chiedi = WEB ? chiediQui : async (u, o) => { const r = await fetch(u, o); if (!r.ok) throw new Error(`archivio ${r.status}`); return r.json(); };
export const elenco = () => chiedi('/api/mondi');
export const leggi = (id) => chiedi('/api/mondi/' + id);
export const butta = (id) => chiedi('/api/mondi/' + id, { method: 'DELETE' });
import { FORME, CLIMI } from '../sim/mondogen.js';
export function meta(w, R) { const v = w.villaggi.filter((v) => w.gente.some((p) => p.v === v.id)); return { id: w.id, nome: w.nome, modo: w.modo, continua: w.continua, visto: w.visto || Date.now(), anno: anno(w), z: 1, gente: w.gente.length, popoli: v.length, scoperte: Object.keys(w.primi).length, era: R.ere[Math.max(0, ...v.map((q) => q.era))]?.nome || '', creato: w.creato, terra: FORME[w.forma] || '', clima: w.forma === 'continente' ? '' : CLIMI[w.climaBase] || '', lato: w.L || 128 }; }
export const salvaMeta = (m) => chiedi('/api/mondi/' + m.id, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ meta: m }) });
export const salvaStato = (o, m) => chiedi('/api/mondi/' + o.id, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ meta: m, mondo: o }) });
export function salva(w, R, da) { w.visto = da || Date.now(); const m = meta(w, R), body = JSON.stringify({ meta: m, mondo: congela(w) }); const o = { method: 'PUT', headers: { 'content-type': 'application/json' }, body }; return WEB ? chiediQui('/api/mondi/' + w.id, o).then(() => ({ ok: true })) : fetch('/api/mondi/' + w.id, o); }
