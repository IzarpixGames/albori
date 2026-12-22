import { controlla } from '../sim/registro.js';
// Legge i pacchetti e controlla se ne sono arrivati di nuovi mentre il gioco è aperto.
let firma = '', cache = [];
// Un pacchetto guasto resta fuori, e il gioco va avanti con gli altri.
export async function leggiPacchetti() {
  const m = await (await fetch('contenuti/manifest.json', { cache: 'no-store' })).json(), testi = await Promise.all(m.pacchetti.map(async (p) => { const r = await fetch('contenuti/' + p.file, { cache: 'no-store' }); return r.ok ? r.text() : ''; }));
  const f = testi.join('|') + JSON.stringify(m); if (f === firma) return { cambiato: false, pacchetti: cache }; const buoni = [];
  testi.forEach((t, i) => { try { const p = { ...JSON.parse(t), ingresso: m.pacchetti[i].ingresso }, err = controlla([...buoni, p]).err; if (err.length) throw new Error(err.slice(0, 3).join('; ')); buoni.push(p); } catch (e) { console.warn('pacchetto saltato: ' + m.pacchetti[i].file + ' (' + e.message + ')'); } });
  if (!buoni.length) throw new Error('I contenuti del gioco non si leggono.'); firma = f; cache = buoni; return { cambiato: true, pacchetti: cache };
}
export const perMondo = (pk, extra = []) => pk.filter((p) => p.ingresso !== 'a-mano' || extra.includes(p.id));
