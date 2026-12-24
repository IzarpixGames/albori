// Chi cade resta dov'è finché qualcuno non va a prenderlo. Le bestie finiscono in dispensa, le persone al camposanto, i feriti da chi li cura.
// w.corpi: { id, t: 'p' persona | 'b' bestia, x, y, dir, da, v, k: specie, g: grandezza, car: cosa se ne ricava, pz: viaggi che servono, s/e/pg: com'era la persona }
// Chi trasporta ha p.f = { k: 'corpo', c | q, s: 0 va, 1 torna } e p.tra = quello che porta.
import { L, T, GIORNO, STAGIONE, rf, ri, prob, lim, idx, dist, eta } from './base.js';
import { abitanti, deposita, pratica } from './villaggi.js'; import { vai, emo, deposito } from './favilli.js'; import { luoghi } from './abitudini.js';

const mette = (w, c) => { (w.corpi ||= []).push(c); if (w.corpi.length > 70) { const v = w.corpi.shift(); if (v.t === 'p') arriva(w, v.v); } return c; };
const arriva = (w, id) => { const v = w._.vil.get(id); if (v?.cim?.att > 0) v.cim.att--; }; // la pietra compare solo quando il corpo è arrivato
export function corpoPersona(w, p, causa) {
  const i = idx(lim(p.x | 0, 0, L - 1), lim(p.y | 0, 0, L - 1)); if (p.tra) { lascia(w, p); } if (p.nave || p.barca || p.mangiato || w.terra[i] <= T.ACQUA || ['mare', 'zombie'].includes(causa)) return; const v = w._.vil.get(p.v); if (v?.cim) v.cim.att = (v.cim.att || 0) + 1;
  return mette(w, { q: { id: p.id, s: p.s, v: p.v, nato: p.nato, fi: p.fi, me: p.me, cap: v?.capo === p.id ? 1 : 0 }, id: w.prossimo++, t: 'p', x: p.x, y: p.y, dir: p.dir || 1, da: w.t, v: p.v, s: p.s, e: Math.round(eta(w, p)), pg: v?.era || 0 });
}
export function corpoBestia(w, R, b, car) {
  const s = R.specie[b.k], i = idx(lim(b.x | 0, 0, L - 1), lim(b.y | 0, 0, L - 1)); if (!s || s.indole === 'volante' && s.colosso || w.terra[i] <= T.ACQUA) return null; const c = car || Object.fromEntries(Object.entries(s.resa || {}).map(([r, n]) => [r, n * 0.6 * (b.g?.s || 1)]));
  return mette(w, { id: w.prossimo++, t: 'b', x: b.x, y: b.y, dir: b.dir || 1, da: w.t, v: 0, k: b.k, g: b.g?.s || 1, car: c, pz: s.colosso ? 5 : 1 });
}
// chi molla il carico (scappa, combatte, muore) lo lascia dov'è
export function lascia(w, p) {
  const c = p.tra; p.tra = null; if (!c) return; if (c.t === 'f') { const q = w._.id.get(c.q); if (q && !q.morto && q.f?.k === 'portato') { q.f = null; q.dentro = 0; q.st = 'fermo'; q.att = 20; q.x = p.x; q.y = p.y; } return; } mette(w, { ...c, x: p.x, y: p.y, da: Math.max(c.da, w.t - GIORNO) });
}
const libero = (w, p) => !p.morto && p.id !== w.giu && !p.nave && !p.barca && !p.dentro && !p.car && !p.tra && !(p.malato > 0) && p.hp > 50 && p.st !== 'dorme' && (!p.f || ['nodo', 'parla', 'gioca', 'svago', 'esplora', 'prega', 'abit', 'costruisci'].includes(p.f.k)) && !(p.f?.k === 'svago' && p.f.g === 'attende');
const ADATTI = { p: { cura: 0, prega: 6 }, b: { caccia: 0, cucina: 5, alleva: 5 } };
function chiama(w, v, c, t) { let b = null, m = 60; for (const p of abitanti(w, v)) { if (!libero(w, p)) continue; const e = eta(w, p); if (e < 16 || e > 60) continue; const d = dist(p.x, p.y, c.x, c.y) + (ADATTI[t][p.me] ?? (p.me === 'combatti' ? 30 : 14)); if (d < m) { m = d; b = p; } } return b; }
const pericolo = (w, x, y) => w.battaglie?.some((b) => dist(b.x, b.y, x, y) < 15) || (w.strani || []).some((s) => Math.abs(s.x - x) + Math.abs(s.y - y) < 12) || w.fuochi.some((f) => Math.abs(f.x - x) + Math.abs(f.y - y) < 4);
export function tickCorpi(w, R) {
  let giro = 0; const n = {}; for (const p of w.gente) { if (p.f?.k === 'corpo') n[p.v] = (n[p.v] || 0) + 1; else if (p.tra) lascia(w, p); }
  if (w.corpi?.length) { let via = 0; for (const c of w.corpi) {
    const vecchio = w.t - c.da; if (vecchio > (c.t === 'p' ? GIORNO * 5 : GIORNO * 3)) { c.via = via = 1; if (c.t === 'p') arriva(w, c.v); else ossa(w, R, c); continue; } if (giro > 5 || c.chi && w._.id.get(c.chi)?.f?.c === c.id && c.pz === 1 || pericolo(w, c.x, c.y)) continue;
    if (c.t === 'p' && !w._.vil.get(c.v)?.cim) continue; /* senza un posto dove portarlo resta dov'è caduto */ let v = c.t === 'p' ? w._.vil.get(c.v) : null, m = c.t === 'p' ? 1e9 : 26; if (!v || !abitanti(w, v).length) { v = null; for (const o of w.villaggi) if (abitanti(w, o).length) { const d = dist(o.x, o.y, c.x, c.y); if (d < m) { m = d; v = o; } } } if (!v || (n[v.id] || 0) >= 4 || dist(v.x, v.y, c.x, c.y) > 90) continue;
    const p = chiama(w, v, c, c.t); if (!p) continue; const f = p.f, vi = p.via; p.f = { k: 'corpo', c: c.id, s: 0 }; p.via = null; if (vai(w, p, c.x + (p.x < c.x ? -0.5 : 0.5), c.y + 0.1)) { p.st = 'fermo'; p.att = 0; c.chi = p.id; n[v.id] = (n[v.id] || 0) + 1; giro++; } else { p.f = f; p.via = vi; c.no = (c.no || 0) + 1; if (c.no > 6) c.da -= GIORNO; } }
    if (via) w.corpi = w.corpi.filter((c) => !c.via); }
  for (const v of w.villaggi) { // chi è messo male e non ce la fa ad andarci da solo
    if ((v.era || 0) < 2 || (n[v.id] || 0) >= 4 || (w.t / 24 + v.id) % 3 >= 1) continue; const H = luoghi(w, v).cura[0]; if (!H) continue; const q = abitanti(w, v).find((q) => !q.morto && !q.dentro && !q.nave && !q.barca && (q.hp < 34 || q.malato > 0 && q.hp < 60) && !['guerra', 'razzia', 'portato', 'corpo', 'abit', 'fuggi', 'difendi'].includes(q.f?.k) && dist(q.x, q.y, v.x, v.y) < 60 && !pericolo(w, q.x, q.y)); if (!q) continue;
    const p = chiama(w, v, q, 'p'); if (!p || p === q) continue; const f = p.f, vi = p.via; p.f = { k: 'corpo', q: q.id, s: 0 }; p.via = null; if (vai(w, p, q.x + (p.x < q.x ? -0.6 : 0.6), q.y + 0.1)) { p.st = 'fermo'; p.att = 0; q.via = null; q.f = { k: 'riposa' }; q.st = 'dorme'; q.att = 260; } else { p.f = f; p.via = vi; } }
}
const ossa = (w, R, c) => { w.ossa.push({ x: c.x, y: c.y, t: w.t, g: R.specie[c.k]?.colosso ? 1 : 0 }); if (w.ossa.length > 50) w.ossa.shift(); };
export function arrivoCorpo(w, R, p, v) { const f = p.f; if (f.s === 0) { p.st = 'cura'; p.att = f.q ? 40 : 24; } else if (f.s === 1) { p.st = 'fermo'; p.att = 4; } else { p.st = 'prega'; p.att = ri(w, 60, 110); } }
export function fineCorpo(w, R, p, v) {
  const f = p.f; if (f.s === 2) { p.f = null; return; }
  if (f.s === 0) {
    if (f.q) { const q = w._.id.get(f.q), H = luoghi(w, v).cura[0]; if (!q || q.morto || !H || dist(q.x, q.y, p.x, p.y) > 3) { p.f = null; return; } q.f = { k: 'portato', da: p.id }; q.st = 'dentro'; q.dentro = 1; q.via = null; q.att = 900; p.tra = { t: 'f', q: q.id, pg: v.era || 0 }; f.s = 1; f.h = H.id; if (!vai(w, p, H.x + H.w / 2, H.y + H.h + 0.6)) { p.f = null; lascia(w, p); } return; }
    const c = w.corpi?.find((c) => c.id === f.c); if (!c || dist(c.x, c.y, p.x, p.y) > 3) { p.f = null; return; }
    if (w.resti?.length) w.resti = w.resti.filter((r) => dist(r.x, r.y, c.x, c.y) > 0.7);
    if (c.t === 'b' && c.pz > 1) { const k = {}; for (const r in c.car) { k[r] = c.car[r] / c.pz; c.car[r] -= k[r]; } c.pz--; c.da = w.t; c.chi = 0; p.car = k; p.f = { k: 'riporta' }; if (!vai(w, p, ...deposito(w, R, v, p), true)) p.att = 10; return; }
    w.corpi = w.corpi.filter((q) => q !== c); p.tra = { ...c }; f.s = 1; if (c.t === 'b' && R.specie[c.k]?.colosso) ossa(w, R, c); const C = c.t === 'p' && w._.vil.get(c.v)?.cim, [x, y] = C ? [C.x + 2.5 + rf(w, -1, 1), C.y + 2.6] : deposito(w, R, v, p); if (!vai(w, p, x, y)) { if (c.t === 'p') arriva(w, c.v); else for (const r in c.car) deposita(w, R, v, r, c.car[r]); p.tra = null; p.f = null; } return;
  }
  const c = p.tra; p.tra = null; if (!c) { p.f = null; return; }
  if (c.t === 'f') { const q = w._.id.get(c.q); if (q && !q.morto) { q.x = p.x; q.y = p.y; q.st = 'dentro'; q.dentro = 1; q.att = 130; q.hp = Math.min(100, q.hp + 25); q.f = { k: 'abit', g: 'curato', b: f.h }; emo(w, p, 'u_cura', 60); } pratica(w, R, p, 'cura'); p.f = null; return; }
  if (c.t === 'b') { for (const r in c.car) if (c.car[r] > 0) deposita(w, R, v, r, c.car[r]); p.f = null; pratica(w, R, p, 'cucina', 0.4); return; }
  arriva(w, c.v); f.s = 2; p.st = 'prega'; p.att = ri(w, 60, 110); emo(w, p, 'u_preghiera', 60); p.fama += 0.2;
}
// uno scoppio butta via chi prende: il corpo cade poco più in là e ci resta
export function sbalza(w, c, x, y, f = 1) { if (!c || c.t !== 'p') return; const a = Math.atan2(c.y - y, c.x - x) || (c.id % 6), d = (0.5 + (c.id * 7 % 10) / 10) * f, X = c.x + Math.cos(a) * d, Y = c.y + Math.sin(a) * d * 0.7, i = idx(X | 0, Y | 0); c.o = [+c.x.toFixed(2), +c.y.toFixed(2)]; c.dir = X < c.x ? -1 : 1; if (X > 2 && Y > 2 && X < L - 3 && Y < L - 3 && !w._.bl[i] && w.terra[i] > T.ACQUA) { c.x = +X.toFixed(2); c.y = +Y.toFixed(2); } }
