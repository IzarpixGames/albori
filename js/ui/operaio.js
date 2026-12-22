// Manda avanti un mondo a tutta velocità senza bloccare lo schermo: un salto di tot anni, oppure la corsa a 100× e 250× finché non si dice basta.
import { creaRegistro } from '../sim/registro.js'; import { creaMondo, scongela, congela, tick, accogliNovita } from '../sim/mondo.js'; import { meta } from './archivio.js'; import { ANNO } from '../sim/base.js'; import { mondoAdulto, DA_VIVERE } from '../sim/passato.js';
let ferma = false, ritmo = 0;
const pausa = (ms = 0) => new Promise((r) => setTimeout(r, ms));
// un mondo nuovo che ha già i suoi anni: i primi decenni si vivono davvero, i secoli si raccontano
async function nasce({ nasce: o, anni, pacchetti }) {
  ferma = false; try { const R = creaRegistro(pacchetti); let w, t = performance.now(); const dico = async (m) => { if (performance.now() - t > 90) { postMessage(m); await pausa(); t = performance.now(); } };
    if (anni < DA_VIVERE) { w = creaMondo(R, o); const n = (anni - 1) * ANNO; while (w.t < n && !ferma) { tick(w, R); if (!(w.t & 63)) await dico({ fatto: w.t / n, anno: Math.floor(w.t / ANNO) + 1, gente: w.gente.length }); } }
    else { const g = mondoAdulto(R, o, anni); let q; while (!(q = g.next()).done) await dico(q.value); w = q.value; }
    w.visto = Date.now(); postMessage({ fine: true, stato: congela(w), meta: meta(w, R), passi: 0 });
  } catch (x) { postMessage({ errore: String(x?.stack || x) }); }
}
onmessage = async (e) => {
  if (e.data.ferma) { ferma = true; return; } if (e.data.ritmo && !e.data.stato) { ritmo = e.data.ritmo; return; } if (e.data.nasce) return nasce(e.data); const { stato, pacchetti, passi } = e.data; ferma = false; ritmo = e.data.ritmo || 0;
  try { const R = creaRegistro(pacchetti), w = scongela(stato, R); accogliNovita(w, R); let n = 0, t = performance.now(), n0 = Math.max(0, ...w.cronaca.map((q) => q.n)), foto = t, avere = 0, ult = t; const fine = passi || Infinity;
    while (n < fine && !ferma) {
      if (ritmo) { const o = performance.now(); avere = Math.min(ritmo * 0.25, avere + (o - ult) / 1000 * ritmo); ult = o; if (avere < 1) { await pausa(4); continue; } avere--; } tick(w, R); n++;
      if (((n & 31) === 0 || ritmo && avere < 1) && performance.now() - t > (ritmo ? 60 : 120)) { const m = { fatto: passi ? n / passi : 0, anno: Math.floor(w.t / ANNO) + 1, gente: w.gente.length }; if (ritmo) { m.nuove = w.cronaca.filter((q) => q.n > n0 && q.p >= 3).slice(-2); n0 = Math.max(n0, w.cronaca.at(-1)?.n || 0); if (performance.now() - foto > 9000) { foto = performance.now(); m.foto = congela(w); } } postMessage(m); await pausa(); t = performance.now(); }
    }
    w.visto = Date.now(); postMessage({ fine: true, stato: congela(w), meta: meta(w, R), passi: n });
  } catch (x) { postMessage({ errore: String(x?.stack || x) }); }
};
