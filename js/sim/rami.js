// I rami: ogni popolo diventa grande a modo suo. Chi vive lontano prende strade diverse, chi sta vicino si somiglia, chi conquista porta con sé il suo modo di costruire.
// v.ra: '' = le case di sempre, che cambiano secolo per secolo; altrimenti uno degli otto modi. v.raT: da quando. v.ra0: com'era prima (una casa alla volta, in una trentina d'anni).
import { ANNO, destino, dist } from './base.js';
import { abitanti } from './villaggi.js';
export const RAMI = { lo: { bosco: 3, gelo: 2, riva: 2, sabbia: 0.4 }, pa: { bosco: 3, gelo: 1, riva: 2, sabbia: 0.6 }, ve: { bosco: 0.8, gelo: 0.3, riva: 6, sabbia: 1 }, gi: { bosco: 3.4, gelo: 1.6, riva: 2.4, sabbia: 0.6 }, no: { bosco: 0.8, gelo: 6, riva: 0.8, sabbia: 0 }, ar: { bosco: 0.3, gelo: 0, riva: 0.8, sabbia: 4 }, an: { bosco: 1.4, gelo: 0.4, riva: 1.4, sabbia: 2 }, sa: { bosco: 0.8, gelo: 0, riva: 1, sabbia: 4 } };
function scelta(w, v) {
  const d = (k) => destino(w, `ramo:${v.id}:${k}`), l = w.villaggi.filter((o) => o !== v && o.ra !== undefined && abitanti(w, o).length).map((o) => [o, dist(o.x, o.y, v.x, v.y)]).sort((a, b) => a[1] - b[1]); if (l[0]?.[0].ra && l[0][1] < 70 && d('vicino') < 0.4) return l[0][0].ra;
  if (d('solito') < 0.16) return ''; const lontani = {}; for (const [o, q] of l) if (o.ra) lontani[o.ra] = Math.min(lontani[o.ra] ?? 1e9, q); let tot = 0; const c = Object.entries(RAMI).map(([k, p]) => { const n = l.filter(([o]) => o.ra === k).length, x = (p[v.cul] ?? 1) * (n && lontani[k] > 90 ? 0.4 : 1) / (1 + n * 0.8); tot += x; return [k, x]; }); let s = d('quale') * tot; for (const [k, x] of c) { s -= x; if (s <= 0) return k; } return c.at(-1)[0];
}
export function assegnaRami(w, subito) { for (const v of w.villaggi) if (v.ra === undefined && abitanti(w, v).length) { v.ra = scelta(w, v); v.ra0 = ''; v.raT = subito || w.t - v.nato < ANNO * 3 || !v.era ? -1e9 : w.t; } }
export function cambiaRamo(w, v, ra) { if (ra === undefined || v.ra === ra) return; v.ra0 = v.ra || ''; v.ra = ra; v.raT = w.t; }
