// Le abitudini: la giornata ha un senso. Con la pioggia si rientra, da malati si va da chi cura, i bambini vanno a scuola,
// gli operai entrano in fabbrica, al mercato si compra, chi ha perso qualcuno torna alla sua tomba, chi vede il fuoco scappa.
import { L, T, GIORNO, rf, ri, prob, uno, lim, idx, dist, eta } from './base.js';
import { abitanti } from './villaggi.js'; import { postoDi } from './mestieri.js';
import { vai, emo } from './favilli.js';
import { pioggiaIn } from './cielo.js';

const CURA = ['ospedale', 'cp_soccorso_f', 'erborista', 'cp_strega', 'cp_druidi', 'cp_sciamano'], SCUOLA = ['cp_scuola_m', 'cp_scuola_a', 'universita', 'biblioteca'], SPESA = ['cp_supermercato', 'pz_magazzini', 'pz_coperto', 'pz_mercanti', 'pz_galleria', 'mercato', 'm2_mercato_carovane', 'm2_mercato_galleggiante'], TAVOLA = ['cp_ristorante', 'cp_locanda'], PREGHIERA = ['cattedrale', 'tempio', 'cp_chiesetta', 'pz_duomo', 'cp_cappella', 'cp_sole', 'cp_mare', 'totem'];
const LAVORO = /^(ci_|ap_|pz_municipio|fabbrica|centrale|fonderia|officina|stamperia|cp_giornale|cp_tv|cp_laboratorio)/;
const davanti = (w, e) => [e.x + e.w / 2 + rf(w, -0.5, 0.5), e.y + e.h + 0.5];
// l'elenco dei luoghi di ogni paese si rifà una volta al giorno
export function luoghi(w, v) {
  const M = (w._.luo ||= new Map()); let q = M.get(v.id); if (q && w.t - q.t < GIORNO) return q; q = { t: w.t, cura: [], scuola: [], spesa: [], tavola: [], preghiera: [], lavoro: [], belli: [] };
  for (const e of w.edifici) { if (e.v !== v.id || !e.fatto) continue; if (CURA.includes(e.k)) q.cura.push(e); if (SCUOLA.includes(e.k)) q.scuola.push(e); if (SPESA.includes(e.k)) q.spesa.push(e); if (TAVOLA.includes(e.k)) q.tavola.push(e); if (PREGHIERA.includes(e.k)) q.preghiera.push(e); if (LAVORO.test(e.k)) q.lavoro.push(e); if (/^(lu_|m_|mo_|cp_fontana|cp_statua)/.test(e.k)) q.belli.push(e); }
  for (const k of ['cura', 'scuola']) { const o = k === 'cura' ? CURA : SCUOLA; q[k].sort((a, b) => o.indexOf(a.k) - o.indexOf(b.k)); } M.set(v.id, q); return q;
}
const casa = (w, p) => { const e = p.casa && w._.ed.get(p.casa); return e?.fatto ? e : null; };
function verso(w, p, g, e, x) { const via = p.via; p.f = { k: 'abit', g, b: e.id, ...x }; if (vai(w, p, ...davanti(w, e))) return true; p.f = null; p.via = via; return false; }
export const dove = (w, v, k) => uno(w, luoghi(w, v)[k]);

// dove si mangia, quando in paese c'è una locanda
export function tavola(w, v, p) { const l = luoghi(w, v).tavola; if (!l.length || !prob(w, 0.4)) return null; const e = l[p.id % l.length]; return dist(e.x, e.y, p.x, p.y) < 16 ? davanti(w, e) : null; }
// chi sta male va da chi cura, se c'è
export function malato(w, v, p) { const e = luoghi(w, v).cura[0]; return !!e && dist(e.x, e.y, p.x, p.y) < 26 && verso(w, p, 'curato', e); }
// le cose urgenti: il fuoco vicino
export function pericolo(w, R, p) {
  if (!w.fuochi.length || p.dentro) return false; let f = null, bd = 3.6; for (const q of w.fuochi) { const d = dist(q.x + 0.5, q.y + 0.5, p.x, p.y); if (d < bd) { bd = d; f = q; } } if (!f || R.figure?.[p.fi]?.compiti.some((g) => g === 'spegni' || g === 'magia')) return false;
  const a = Math.atan2(p.y - f.y - 0.5, p.x - f.x - 0.5); for (let k = 0; k < 5; k++) { const b = a + rf(w, -0.7, 0.7), r = rf(w, 6, 9), x = lim(p.x + Math.cos(b) * r, 2, L - 3), y = lim(p.y + Math.sin(b) * r, 2, L - 3); if (w._.bl[idx(x | 0, y | 0)]) continue; p.f = { k: 'fuggi' }; if (vai(w, p, x, y)) { emo(w, p, 'u_fiamma', 60); return true; } } p.f = null; return false;
}
export function abitudine(w, R, p, v, e, h) {
  const gc = v._gc ?? 1, c = casa(w, p), l = luoghi(w, v);
  if (c && e > 3 && pioggiaIn(w, p.x, p.y) > 0.5 && prob(w, gc < 0.8 ? 0.12 : 0.5)) return verso(w, p, 'riparo', c);
  if (p.lut && e > 5) { if (w.t - p.lut.t > GIORNO * 6) p.lut = null; else if (h > 8 && h < 18 && prob(w, 0.2)) { p.f = { k: 'abit', g: 'lutto' }; if (vai(w, p, p.lut.x + rf(w, -0.5, 0.5), p.lut.y + 0.7)) return true; p.f = null; p.lut = null; } }
  if (h >= 19.6 && c && e > 5 && prob(w, 0.35)) return verso(w, p, 'casa', c);
  if (h >= 18.8) return false;
  if (e >= 5 && e < 15) { if (h > 7.5 && h < 12.5 && l.scuola.length && prob(w, 0.7)) return verso(w, p, 'scuola', l.scuola[0]); return false; }
  if (e < 5) { const m = w._.id.get(p.ma) || w._.id.get(p.pd); if (m && !m.morto && !m.nave && !m.barca && !m.dentro && e > 2 && m.v === p.v && dist(m.x, m.y, v.x, v.y) < 12 && prob(w, 0.45)) { p.f = { k: 'abit', g: 'segue', q: m.id }; if (vai(w, p, m.x + rf(w, -0.8, 0.8), m.y + 0.5)) return true; p.f = null; } return false; }
  if (e > 63) { if (!prob(w, 0.4)) return false; if (l.preghiera.length && prob(w, 0.3)) return verso(w, p, 'devoto', uno(w, l.preghiera)); if (l.belli.length) return verso(w, p, 'guarda', uno(w, l.belli)); return false; }
  if (gc < 0.9) return false; // se manca da mangiare si pensa solo a quello
  if (p.me && !p.fi && h > 7 && h < 17.5) { // ognuno al suo posto: i soldati si allenano e girano il paese, gli altri vanno dove si fa il loro mestiere
    if (p.me === 'combatti') { if (prob(w, 0.62)) { const q = postoDi(w, R, v, 'combatti'), e = q.length && prob(w, 0.6) ? q[p.id % q.length] : null; if (e) return verso(w, p, 'addestra', e); const m = w.edifici.length ? uno(w, l.belli.length ? l.belli : l.spesa.length ? l.spesa : l.lavoro.length ? l.lavoro : [null]) : null; if (m) return verso(w, p, 'pattuglia', m); } }
    else if (prob(w, v.era >= 6 ? 0.3 : 0.14)) { const q = postoDi(w, R, v, p.me); if (q.length) return verso(w, p, 'mestiere', q[p.id % q.length]); } }
  if (l.lavoro.length && v.era >= 6 && !p.fi && (!p.me || p.me === 'artigianato') && h > 7 && h < 16 && prob(w, 0.22)) return verso(w, p, 'turno', l.lavoro[p.id % l.lavoro.length]);
  if (l.spesa.length && h > 8 && prob(w, 0.05)) return verso(w, p, 'spesa', uno(w, l.spesa));
  if (l.preghiera.length && h > 7 && h < 9.5 && p.id % 4 === 0 && prob(w, 0.12)) return verso(w, p, 'devoto', uno(w, l.preghiera));
  if (l.belli.length && prob(w, 0.02)) return verso(w, p, 'guarda', uno(w, l.belli));
  return false;
}
export function arrivoAbitudine(w, R, p, v) {
  switch (p.f.g) {
    case 'riparo': p.st = 'dentro'; p.dentro = 1; p.att = ri(w, 50, 110); return;
    case 'casa': p.st = 'dentro'; p.dentro = 1; p.att = ri(w, 40, 80); return;
    case 'scuola': p.st = 'dentro'; p.dentro = 1; p.att = ri(w, 70, 120); return;
    case 'curato': p.st = 'dentro'; p.dentro = 1; p.att = 90; emo(w, p, 'u_cura', 60); return;
    case 'addestra': p.st = 'combatte'; p.dir = p.id % 2 ? 1 : -1; p.att = ri(w, 90, 170); return;
    case 'pattuglia': p.st = 'guarda'; p.att = ri(w, 30, 70); return;
    case 'mestiere': if (/^(coltiva|alleva|taglia|scava|costruisci|pesca)$/.test(p.me)) { p.st = 'lavora'; p.f.a = p.me; p.att = ri(w, 70, 140); } else { p.st = 'dentro'; p.dentro = 1; p.att = ri(w, 60, 130); } return;
    case 'turno': p.st = 'dentro'; p.dentro = 1; p.att = ri(w, 60, 120); return;
    case 'spesa': p.st = 'dentro'; p.dentro = 1; p.att = ri(w, 20, 44); return;
    case 'devoto': p.st = 'prega'; p.att = ri(w, 50, 90); return;
    case 'lutto': p.st = 'prega'; p.att = 110; emo(w, p, 'u_preghiera', 90); return;
    case 'segue': p.st = 'gioca'; p.att = ri(w, 14, 40); return;
    default: p.st = 'guarda'; p.att = ri(w, 50, 110);
  }
}
export function fineAbitudine(w, R, p, v) {
  const f = p.f; p.f = null; p.dentro = 0; p.st = 'fermo';
  switch (f.g) {
    case 'scuola': p.cur = Math.min(0.98, (p.cur || 0) + 0.002); break;
    case 'curato': p.malato = Math.max(0, p.malato - 160); p.hp = Math.min(100, p.hp + 8); break;
    case 'spesa': emo(w, p, 'u_cesto', 60); p.fame = Math.max(0, p.fame - 8); break;
    case 'turno': p.ab.artigianato = (p.ab.artigianato || 0) + 0.5; break;
    case 'lutto': if (prob(w, 0.4)) p.lut = null; break;
    case 'riparo': { const c = casa(w, p); if (c && pioggiaIn(w, p.x, p.y) > 0.5 && p.fame < 58 && prob(w, 0.6)) { p.f = f; p.st = 'dentro'; p.dentro = 1; p.att = 60; } }
  }
}
// il camposanto: un angolo fuori dal paese, con una fila di pietre. Chi voleva bene a chi non c'è più, ci torna.
export function sepolto(w, p, v) {
  if (!v) return; if (!v.cim) { for (let k = 0; k < 40 && !v.cim; k++) { const a = rf(w, 0, 6.28), r = rf(w, 7, 13), x = Math.round(v.x + Math.cos(a) * r), y = Math.round(v.y + Math.sin(a) * r); if (x < 4 || y < 4 || x > L - 8 || y > L - 6) continue; let ok = 1; for (let b = -1; b < 4 && ok; b++) for (let c = -1; c < 6 && ok; c++) { const i = idx(x + c, y + b); if (w._.bl[i] || w.terra[i] <= T.ACQUA || w.strade?.[i]) ok = 0; } if (ok) v.cim = { x, y, n: 0 }; } if (!v.cim) return; }
  const c = v.cim, i = c.n++ % 15, x = c.x + (i % 5) + 0.5, y = c.y + (i / 5 | 0) + 0.6;
  for (const id of [p.pa, p.ma, p.pd]) { const q = id && w._.id.get(id); if (q && !q.morto && q.v === v.id) q.lut = { x, y, t: w.t }; } for (const q of abitanti(w, v)) if (!q.morto && (q.ma === p.id || q.pd === p.id)) q.lut = { x, y, t: w.t };
}
