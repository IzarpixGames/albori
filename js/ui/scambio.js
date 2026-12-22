// Un mondo in un file: si porta su un altro computer o sull'iPad e si riprende da lì.
import * as Ar from './archivio.js';
const MAX = 80e6, passa = async (b, t) => new Response(b.stream().pipeThrough(t)).blob();
export async function esporta(q) {
  const mondo = await Ar.leggi(q.id), chiaro = new Blob([JSON.stringify({ albori: 1, meta: q, mondo })]), zip = window.CompressionStream ? await passa(chiaro, new CompressionStream('gzip')) : chiaro;
  const nome = `${q.nome.replace(/[^\p{L}\p{N} ]/gu, '').trim() || 'Mondo'} - anno ${q.anno}.albori`, tocco = matchMedia('(pointer:coarse)').matches, f = new File([zip], nome, { type: 'application/octet-stream' });
  if (tocco && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } } // sull'iPad: File, AirDrop, Messaggi
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = nome; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
export async function importa(f) {
  const no = () => new Error('Questo file non contiene un mondo di Albori.'); if (!f || f.size > MAX) throw no(); let b = f, o; const t = new Uint8Array(await f.slice(0, 2).arrayBuffer());
  try { if (t[0] === 0x1f && t[1] === 0x8b) b = await passa(f, new DecompressionStream('gzip')); if (b.size > MAX * 2) throw no(); o = JSON.parse(await b.text()); } catch { throw no(); }
  const m = o?.mondo, q = o?.meta, num = (v) => (Number.isFinite(+v) ? +v : 0); if (o?.albori !== 1 || !m || !q || !Array.isArray(m.gente) || !Array.isArray(m.villaggi) || !Number.isFinite(m.t) || typeof m.terra !== 'string') throw no();
  // se quel mondo c'è già, quello di prima resta com'è e questo entra accanto
  const qui = await Ar.elenco(), id = /^[a-z0-9]{3,40}$/.test(m.id) && !qui.some((x) => x.id === m.id) ? m.id : 'm' + Date.now().toString(36); let nome = String(m.nome || 'Mondo').slice(0, 40); if (qui.some((x) => x.nome === nome)) nome += ' (copia)';
  if (m.modo === 'sussurri') m.modo = 'divino'; if (!['reale', 'divino'].includes(m.modo)) m.modo = 'reale'; m.id = id; m.nome = nome; m.visto = Date.now(); // il tempo riparte da adesso
  await Ar.salvaStato(m, { id, nome, modo: m.modo, continua: !!m.continua, visto: m.visto, anno: num(q.anno), gente: num(q.gente), popoli: num(q.popoli), scoperte: num(q.scoperte), era: String(q.era || '').slice(0, 60), creato: num(m.creato), terra: String(q.terra || '').slice(0, 60), clima: String(q.clima || '').slice(0, 60), lato: num(q.lato) });
}
// un mondo in una stringa corta, per la sincronia
export async function chiudi(m) { const b = await passa(new Blob([JSON.stringify(m)]), new CompressionStream('gzip')); return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = no; r.readAsDataURL(b); }); }
export async function dischiudi(t) { const g = atob(t), u = new Uint8Array(g.length); for (let i = 0; i < g.length; i++) u[i] = g.charCodeAt(i); return JSON.parse(await (await passa(new Blob([u]), new DecompressionStream('gzip'))).text()); }
