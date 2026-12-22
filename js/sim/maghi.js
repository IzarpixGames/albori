// La città dei maghi: nasce solo se qualcuno, dal cielo, ne mette abbastanza insieme. Poi vive nel mondo come tutte: commercia, si allea, litiga. E in guerra pesa di più.
import { L, ANNO, GIORNO, rnd, rf, ri, prob, uno, lim, idx, dist, dentro, eta, destino } from './base.js';
import { abitanti, nuovoVillaggio, aggiornaMod, trovaPosto, centro } from './villaggi.js';
import { racconta } from './cronaca.js'; import { emo, vai } from './favilli.js'; import { libera } from './strade.js'; import { magia } from './figure.js'; import { SCUOLE, scuola } from './scuole.js';
export const MAGICI = ['mago', 'strega', 'illusionista', 'alchimista', ...Object.keys(SCUOLE), 'allievo', 'preside', 'volatore']; const BASTANO = 6;
export const MOD = { difesa: 1.35, sapere: 1.25, cura: 1.3, passo: 1.35, umore: 1.08, 'velocita.taglia': 0.8, 'velocita.scava': 0.8 };
// un posto libero e asciutto per una piazza nuova, il più vicino possibile
export function terraLibera(w, x, y, da, a, stacco = 24) {
  const zona = w._.zona, z0 = zona[idx(lim(x | 0, 0, L - 1), lim(y | 0, 0, L - 1))]; for (let r = da; r <= a; r += 2) for (let k = 0; k < 14; k++) { const g = (k / 14 + destino(w, `tl:${r}:${x | 0}`)) * 6.283, X = Math.round(x + Math.cos(g) * r), Y = Math.round(y + Math.sin(g) * r); if (X < 9 || Y < 9 || X > L - 11 || Y > L - 11 || zona[idx(X, Y)] !== z0) continue; let ok = true, bl = 0; for (let j = Y - 5; j < Y + 7 && ok; j++) for (let i = X - 6; i < X + 8; i++) { const q = idx(i, j), b = w._.bl[q] && !w._.nodoA.has(q); if (b && i >= X - 1 && i < X + 3 && j >= Y - 1 && j < Y + 4) { ok = false; break; } if (b) bl++; } if (!ok || bl > 40 || w.villaggi.some((v) => (v.al || abitanti(w, v).length) && dist(v.x, v.y, X, Y) < stacco) || w.edifici.some((e) => X - 2 < e.x + e.w && X + 4 > e.x && Y - 2 < e.y + e.h && Y + 5 > e.y)) continue; return { x: X, y: Y }; } return null;
}
export const spiana = (w, x, y) => { w.nodi = w.nodi.filter((n) => !(n.x >= x - 1 && n.x <= x + 2 && n.y >= y - 1 && n.y <= y + 3)); };
export function alza(w, R, v, k) { const d = R.edifici[k]; if (!d) return null; const q = trovaPosto(w, R, v, d); if (!q) return null; const e = { id: w.prossimo++, k, v: v.id, x: q.x, y: q.y, w: d.dim[0], h: d.dim[1], lav: 0, fatto: true, hp: 100, t: w.t }; w.nodi = w.nodi.filter((n) => !(n.x >= e.x - 1 && n.x <= e.x + e.w && n.y >= e.y && n.y <= e.y + e.h)); w.edifici.push(e); w._.sporco = true; return e; }

export function radunoMaghi(w, R, x, y) {
  const g = w.gente.filter((p) => !p.morto && p.fis && MAGICI.includes(p.fi) && !w._.vil.get(p.v)?.mag && dist(p.x, p.y, x, y) < 15); if (g.length < BASTANO) return false; const X = g.reduce((n, p) => n + p.x, 0) / g.length, Y = g.reduce((n, p) => n + p.y, 0) / g.length, q = terraLibera(w, X, Y, 0, 60); if (!q) return false;
  const m = w._.vil.get(g[0].v); spiana(w, q.x, q.y); const v = nuovoVillaggio(w, R, q.x, q.y); v.mag = 1; w._.vil.set(v.id, v); if (m) { v.sa = structuredClone(m.sa); v.visti = { ...m.visti }; v.era = m.era; v.eraT = w.t - ANNO * 40; if (m.sec !== undefined) { v.sec = m.sec; v.secT = w.t - ANNO * 40; } v.rel[m.id] = m.rel[v.id] = 30; for (const r in m.m) { const n = m.m[r] * 0.12; m.m[r] -= n; v.m[r] = n; } }
  v.m.bacche = Math.max(v.m.bacche || 0, 90); v.ra = ''; v.raT = -1e9; v.gov = 12; v.govF = w.t + ANNO * 20; for (const p of g) { p.v = v.id; p.casa = 0; p.f = null; p.via = null; p.st = 'fermo'; p.att = ri(w, 20, 90); p.car = null; p.bio.push({ t: w.t, s: `fonda ${v.nome}` }); emo(w, p, 'u_idea', 90); magia(w, 'stelle', p.x, p.y - 0.4); }
  w._.sporcoGente = true; w._.sporco = true; const c = [...g].sort((a, b) => b.cur - a.cur)[0]; v.capo = v.stirpe = c.id; v.magN = 7; v.magP = w.t + 20;
  racconta(w, 'fondazione', 3, uno(w, [`In ${g.length} si siedono in cerchio e parlano sottovoce ai sassi. I sassi si alzano. La mattina dopo ha un nome: ${v.nome}.`, `${c.nome} pianta un bastone per terra e il bastone mette le finestre. Così comincia ${v.nome}.`]), centro(v), c.id, { tit: `Nasce ${v.nome}, città dei maghi` }); return true;
}
// le prime case si alzano da sole, una ogni pochi istanti; chi nasce qui impara presto
export function tickMaghi(w, R) {
  for (const v of w.villaggi) { if (!v.mag) continue; const g = abitanti(w, v); if (!g.length) continue;
    if (v.magN > 0 && w.t >= v.magP) { v.magN--; v.magP = w.t + 30; const l = R.elEdifici.filter((d) => d.letti && (!d.serve || v.sa[d.serve])).sort((a, b) => b.grado - a.grado), k = l[Math.min(l.length - 1, v.magN % 3)]?.id, e = alza(w, R, v, v.magN === 3 && R.edifici.cp_torre_mago ? 'cp_torre_mago' : k); if (e) for (let i = 0; i < 3; i++) magia(w, 'stelle', e.x + rf(w, 0, e.w), e.y + rf(w, 0, e.h)); }
    if (w.t % GIORNO < 24) for (const p of g) if (!p.fi && eta(w, p) >= 15 || p.fi === 'allievo' && eta(w, p) > 22 && prob(w, 0.05)) { p.fi = impara(w, p, g); p.fis = 1; }
    if (prob(w, 0.25)) { const p = uno(w, g); if (p.fi && !p.dentro && !p.nave && p.st !== 'dorme') magia(w, scuola(p) || 'stelle', p.x + (p.dir || 1) * 0.6, p.y - 0.4); } }
}
// chi cresce qui prende la scuola di un genitore, o quella di un maestro, o la sua
function impara(w, p, g) { if (eta(w, p) < 20) return 'allievo'; if (p.id % 9 === 0) return 'volatore'; const c = [p.ma, p.pd].map((q) => scuola(w._.id.get(q))).filter(Boolean); if (c.length && prob(w, 0.6)) return uno(w, c); const m = g.filter((q) => scuola(q)); if (m.length && prob(w, 0.5)) return uno(w, m).fi; return prob(w, 0.8) ? uno(w, Object.keys(SCUOLE)) : p.s === 'f' ? 'strega' : 'mago'; }
export const forzaMagica = (w, p) => (w._.vil.get(p.v)?.mag && MAGICI.includes(p.fi) ? 1.7 : 1);
