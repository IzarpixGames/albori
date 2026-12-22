// Gli stessi mondi su più dispositivi. Spenta finché non si scrive un codice; senza rete non succede niente e si gioca come sempre.
// `avi`: i salvataggi già arrivati di là; se il nostro è fra quelli, la versione nuova lo contiene già.
// Niente si perde: se due dispositivi hanno giocato lo stesso mondo, uno dei due resta come copia.
import * as Ar from './archivio.js'; import { chiudi, dischiudi } from './scambio.js';
const CASA = 'https://aulwyvfudfqtnrcrrkpq.supabase.co/rest/v1/rpc/', CHIAVE = 'sb_publishable_70abp2WFI3DWEBu8nP--IQ_zy36SunP'; // chiave pubblica: senza codice non apre nulla
let st = null; const carica = () => (st ||= (() => { try { return JSON.parse(localStorage.getItem('albori-nuvola')) || {}; } catch { return {}; } })()), segna = () => { try { localStorage.setItem('albori-nuvola', JSON.stringify(st)); } catch {} };
export const accesa = () => !!carica().codice; export const stato = { quando: 0, errore: '' };
const pulisci = (c) => (String(c).toLowerCase().replace(/[^a-z0-9]/g, '').match(/.{1,5}/g) || []).join('-');
async function chiama(f, o, codice = carica().codice) { const r = await fetch(CASA + f, { method: 'POST', headers: { apikey: CHIAVE, 'content-type': 'application/json' }, body: JSON.stringify({ codice, ...o }), signal: AbortSignal.timeout(45000) }); if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error(/codice non valido/.test(e.message) ? 'Questo codice non esiste.' : e.message || 'La sincronia non risponde.'); } return r.status === 204 ? null : r.json(); }
const recs = () => (carica().s ||= {});
let fila = Promise.resolve(); const inFila = (f) => (fila = fila.catch(() => {}).then(f)); export const attesa = () => fila.catch(() => {});
export async function collega(c) { const p = pulisci(c); await chiama('mondi_elenco', {}, p); if (carica().codice !== p) st = { codice: p, s: {} }; segna(); }
export function scollega() { st = {}; segna(); }
export function tocca(id) { if (!accesa()) return; (recs()[id] ||= { rev: 0 }).mio = 1; segna(); }
export function cancella(id) { const r = recs()[id]; if (accesa() && r?.rev) { r.via = 1; segna(); } }
async function manda(q, rev) { const v = await chiama('mondi_salva', { mondo: q.id, attesa: rev, meta_: q, dati_: await chiudi(await Ar.leggi(q.id)) }); if (v > 0) { const r = recs()[q.id] || {}; recs()[q.id] = { rev: v, visto: q.visto }; if (r.mio && r.apre) recs()[q.id].mio = 1; segna(); } return v; }
async function prendi(id, libero) { const r = await chiama('mondi_leggi', { mondo: id }); if (!r?.dati) return; const m = await dischiudi(r.dati); if (m?.id !== id || !Array.isArray(m.gente) || !libero()) return; await Ar.salvaStato(m, { ...r.meta, id }); recs()[id] = { rev: r.rev, visto: r.meta.visto }; segna(); return true; }
async function copia(q) { const m = await Ar.leggi(q.id), id = 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 4), nome = `${q.nome} (copia)`.slice(0, 48); await Ar.salvaStato({ ...m, id, nome }, { ...q, id, nome }); }
// libero(): vero finché si è nella schermata iniziale. Torna vero se qualcosa è cambiato qui.
export const sincronizza = (libero) => inFila(async () => {
  if (!accesa() || !libero()) return false; let mosso = false; try {
    const la = await chiama('mondi_elenco'), qui = await Ar.elenco(), S = recs();
    for (const r of la) { if (!libero()) return mosso; const q = qui.find((x) => x.id === r.id), s = S[r.id];
      if (r.eliminato) { if (!q) { delete S[r.id]; segna(); } else if (s?.rev && !s.mio) { await Ar.butta(q.id); delete S[r.id]; segna(); mosso = true; } else await manda(q, r.rev); }
      else if (!q) { if (s?.via) { await chiama('mondi_elimina', { mondo: r.id }); delete S[r.id]; segna(); } else mosso = (await prendi(r.id, libero)) || mosso; }
      else if (!s?.rev || r.rev > s.rev) { if (q.visto === r.meta.visto) { S[r.id] = { rev: r.rev, visto: q.visto }; segna(); } else { if ((!s?.rev || s.mio) && !r.avi?.includes(Math.floor(q.visto))) await copia(q); mosso = (await prendi(r.id, libero)) || mosso; } }
      else if (s.mio || q.visto !== s.visto) await manda(q, s.rev); }
    for (const q of await Ar.elenco()) if (libero() && !la.some((r) => r.id === q.id)) await manda(q, 0);
    stato.quando = Date.now(); stato.errore = '';
  } catch (e) { stato.errore = navigator.onLine === false ? 'Senza rete: riprovo più tardi.' : String(e.message || e); } return mosso;
});
// mentre si gioca: si manda quello che c'è, senza toccare niente qui
export const spingi = (id) => inFila(async () => { if (!accesa()) return; try { const q = (await Ar.elenco()).find((x) => x.id === id), s = recs()[id]; if (!q) return; if (s) s.apre = 1; await manda(q, s?.rev || 0); stato.quando = Date.now(); } catch (e) { stato.errore = String(e.message || e); } });
