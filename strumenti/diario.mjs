// Stato dettagliato di un mondo a un certo anno: node strumenti/diario.mjs anno [seme]
import { pacchetti } from './carica.mjs';
import { creaRegistro } from '../js/sim/registro.js';
import { creaMondo, tick } from '../js/sim/mondo.js';
import { ANNO, anno, eta } from '../js/sim/base.js';
import { giorniCibo, pianifica } from '../js/sim/villaggi.js';
import { GOVERNI } from '../js/sim/villaggi.js';
const R = creaRegistro(pacchetti(false)), s = +process.argv[3] || 0, w = creaMondo(R, { semeTerra: 100 + s * 7, semeFato: 5000 + s * 31, modo: 'divino' });
for (let i = 0; i < ANNO * (+process.argv[2] || 100); i++) tick(w, R);
for (const v of w.villaggi) { const g = w._.pop.get(v.id); const f = {}; for (const p of g) f[p.f?.j?.split(/(?<=:[a-z_]+)\d/)[0] || p.f?.k || p.st] = (f[p.f?.j?.split(/(?<=:[a-z_]+)\d/)[0] || p.f?.k || p.st] || 0) + 1; const ed = {}; for (const e of w.edifici) if (e.v === v.id) ed[e.k] = (ed[e.k] || 0) + 1;
  console.log(`\n${v.nome} pop ${g.length} (bimbi ${g.filter((p) => eta(w, p) < 12).length}) umore ${v.umore | 0} cibo ${giorniCibo(w, R, v).toFixed(2)}g governo ${GOVERNI[v.gov || 0].nome} trad ${v.trad} piano ${v.piano?.k} rel ${JSON.stringify(v.rel)}`); console.log(' scorte', Object.entries(v.m).map(([k, n]) => k + ' ' + n.toFixed(0)).join(', ')); console.log(' edifici', JSON.stringify(ed)); console.log(' lavori', JSON.stringify(f)); console.log(' offerta', w._.lav.get(v.id)?.map((j) => j.id + '=' + j.p.toFixed(1)).join(' ')); }
