// Il tempo libero: giochi, saluti, abbracci, litigi, carezze ai cani, pastori col gregge, sport. Le persone si guardano, si aspettano, stanno insieme.
import { L, GIORNO, ANNO, T, rnd, rf, ri, prob, uno, lim, idx, dentro, dist, eta, ora, stagione } from './base.js';
import { vai, emo } from './favilli.js';
import { abitanti, pratica, trovaPosto } from './villaggi.js'; import { maiBestie } from './vie.js';
import { tempLocale } from './cielo.js'; import { alMargine } from './strade.js';
import { racconta } from './cronaca.js';
import { portoDi } from './viaggi.js';

const libero = (q) => !q.morto && !q.dentro && !q.car && !q.nave && !q.barca && !q.via && (q.st === 'fermo' || q.st === 'parla' || q.st === 'gioca' || (q.st === 'guarda' && q.f?.k === 'parla')) && (!q.f || q.f.k === 'parla' || q.f.k === 'gioca');
const vicino = (w, p, v, r, ok) => { let b = null, bd = r; for (const q of abitanti(w, v)) { if (q === p || !libero(q)) continue; const d = Math.abs(q.x - p.x) + Math.abs(q.y - p.y); if (d < bd && ok(q)) { bd = d; b = q; } } return b; };
const f0 = (g, extra) => ({ k: 'svago', g, ...extra });
// due persone: la seconda si ferma e aspetta, la prima le va incontro
function incontro(w, p, q, g) { q.via = null; q.f = f0('attende', { q: p.id }); q.st = 'svago'; q.att = 170; q.dir = p.x < q.x ? -1 : 1; p.f = f0(g, { q: q.id }); const lato = p.x < q.x ? -0.75 : 0.75; if (vai(w, p, q.x + lato, q.y) || vai(w, p, q.x - lato, q.y)) return true; q.f = null; q.att = 5; return false; }
const presso = (w, p, v, g, r0, r1, extra) => { for (let k = 0; k < 4; k++) { const a = rnd(w) * 6.28, r = rf(w, r0, r1), x = v.x + 1 + Math.cos(a) * r, y = v.y + 1.4 + Math.sin(a) * r * 0.8; p.f = f0(g, extra); if (vai(w, p, ...alMargine(w, x, y))) return true; } return false; };
const neve = (w, p) => tempLocale(w, p.x, p.y) < -1;

export function svagoBimbo(w, R, p, v, e) {
  const c = [], altro = e > 4 && vicino(w, p, v, 11, (q) => { const a = eta(w, q); return a > 4 && a < 12; }), freddo = neve(w, p);
  c.push(['corre', 1.4]); if (altro) c.push(['rincorri', 3], ['girotondo', 1.6]); if (e > 4) c.push(['palla', 1.3], ['salta', 1.1]); if (freddo && e > 4) c.push(['pupazzo', 2.4], ['slittino', 2.4]);
  const cane = e > 4 && caneDi(w, p, v, 12); if (cane) c.push(['cane', 1.6]); const ci = e > 4 && campi(w, R, v, p, true); if (ci) c.push(['sport', 1.5]);
  const g = scegli(w, c); switch (g) {
    case 'rincorri': { p.f = f0(g, { q: altro.id, n: 0 }); altro.f = f0(g, { q: p.id, n: 0 }); altro.att = 1; altro.st = 'fermo'; return corri(w, p, v); }
    case 'girotondo': return incontro(w, p, altro, g);
    case 'cane': return carezza(w, p, cane);
    case 'sport': return entra(w, R, p, v, ci);
    case 'corre': p.f = f0(g, { n: 0 }); return corri(w, p, v);
    default: return presso(w, p, v, g, 2, 7);
  }
}
const corri = (w, p, v) => { const a = rnd(w) * 6.28, r = rf(w, 2, 7); return vai(w, p, ...alMargine(w, v.x + 1 + Math.cos(a) * r, v.y + 1.4 + Math.sin(a) * r * 0.8)); };
const scegli = (w, c) => { let tot = 0; for (const q of c) tot += q[1]; let x = rnd(w) * tot; for (const q of c) { x -= q[1]; if (x <= 0) return q[0]; } return c[0]?.[0]; };
function caneDi(w, p, v, r) { let b = null, bd = r; for (const q of w.bestie) { if (q.v !== v.id || (q.k !== 'cane' && q.k !== 'gatto') || q.pr || q.morta || q.coccola > w.t) continue; const d = Math.abs(q.x - p.x) + Math.abs(q.y - p.y); if (d < bd) { bd = d; b = q; } } return b; }
function carezza(w, p, b) { p.f = f0('cane', { b: b.id }); b.via = null; b.tx = b.x; b.ty = b.y; b.att = 130; b.coccola = w.t + 130; return vai(w, p, b.x + (p.x < b.x ? -0.7 : 0.7), b.y); }

export function svago(w, R, p, v, e, sera) {
  const c = [], sp = p.pa && w._.id.get(p.pa), qui = sp && sp.v === p.v && libero(sp) && dist(sp.x, sp.y, p.x, p.y) < 14, st = stagione(w), caldo = tempLocale(w, p.x, p.y) > 16, anziano = e > 55;
  if (qui) c.push(['coppia', 2.2]); const amico = vicino(w, p, v, 9, (q) => eta(w, q) > 13); if (amico) { const l = p.leg[amico.id] || 0; c.push(l < -18 ? ['litiga', 4] : ['saluta', 1.8]); if (l > 35) c.push(['abbraccio', 1.6]); }
  if (v.sa.racconti) c.push(['flauto', sera ? 1.8 : 0.7]); if (sera) { c.push(['balla', v.umore > 55 ? 2 : 0.7]); if (v.sa.ceramica) c.push(['pentola', 1.3]); if (anziano && v.sa.racconti) c.push(['racconta', 6]); }
  if (!sera && !anziano) {
    const cane = caneDi(w, p, v, 14); if (cane) c.push(['cane', 1.8]);
    if (v.sa.allevamento) { if (v.era < 6 && w.bestie.some((b) => b.v === v.id && R.specie[b.k]?.gregge)) c.push(['pastore', 3]); c.push(['galline', 1]); if (w.bestie.some((b) => b.v === v.id && b.k === 'mucca')) c.push(['mungi', 1.6]); }
    if (v.sa.pesca) c.push(['canna', 1.2]); if (caldo && st < 3 && v.cul === 'riva') c.push(['nuota', 2]); if (v.cul === 'gelo' && neve(w, p) && v.sa.sci) c.push(['scia', 2]);
  }
  const ci = !sera && campi(w, R, v, p, anziano); if (ci) c.push(['sport', v.festa > w.t ? 14 : 3.4]); if (!c.length) return false;
  const g = scegli(w, c); switch (g) {
    case 'coppia': return incontro(w, p, sp, g); case 'saluta': case 'abbraccio': case 'litiga': return incontro(w, p, amico, g);
    case 'cane': return carezza(w, p, caneDi(w, p, v, 14)); case 'sport': return entra(w, R, p, v, ci);
    case 'racconta': { if (!presso(w, p, v, g, 2, 3.4)) return false; let n = 0; for (const q of abitanti(w, v)) { if (n >= 5) break; const a = eta(w, q); if (a < 4 || a > 14 || !libero(q)) continue; q.f = f0('ascolta', { q: p.id }); const t = p.via, x = t[t.length - 2] + (n - 2) * 0.7, y = t[t.length - 1] + 1 + (n % 2) * 0.35; if (vai(w, q, x, y)) n++; else q.f = null; } return true; }
    case 'pastore': { const a = rnd(w) * 6.28; for (let k = 0; k < 6; k++) { const r = rf(w, 8, 13), x = v.x + Math.cos(a + k) * r, y = v.y + Math.sin(a + k) * r, i = dentro(x | 0, y | 0) ? idx(x | 0, y | 0) : 0; if (!i || (w.terra[i] !== T.ERBA && w.terra[i] !== T.SECCA && w.terra[i] !== T.TUNDRA) || maiBestie(w, x, y)) continue; p.f = f0(g, { n: 0 }); if (!vai(w, p, x, y)) continue; for (const b of w.bestie) if (b.v === v.id && R.specie[b.k]?.gregge) { b.segue = p.id; b.segF = w.t + 460; b.att = ri(w, 2, 30); } return true; } return false; }
    case 'mungi': case 'galline': { const re = w.edifici.find((o) => o.v === v.id && o.k === 'recinto' && o.fatto); p.f = f0(g); return re ? vai(w, p, re.x + rf(w, 0.3, re.w - 0.3), re.y + re.h + 0.7) : presso(w, p, v, g, 3, 6); }
    case 'canna': case 'nuota': { const a = portoDi(w, v); if (!a || dist(a.x, a.y, v.x, v.y) > 18) return false; p.f = f0(g, { ax: a.x, ay: a.y }); return vai(w, p, a.tx + rf(w, -0.3, 0.3), a.ty + rf(w, -0.2, 0.2)); }
    case 'scia': p.f = f0(g, { n: 0 }); return corri(w, p, v);
    default: return presso(w, p, v, g, 1.8, sera ? 3.4 : 6);
  }
}

// ---- lo sport: ogni impianto dice dove si gioca (campo) e che gioco è (svago) ----
function campi(w, R, v, p, tranquillo) { const l = []; for (const e of w.edifici) { if (e.v !== v.id || !e.fatto) continue; const s = R.edifici[e.k]?.svago; if (!s || (s.stagioni && !s.stagioni.includes(stagione(w))) || (tranquillo && s.duro)) continue; let n = 0; for (const q of abitanti(w, v)) if (q.f?.g === 'sport' && q.f.b === e.id) n++; if (n < (s.posti || 6) + 5) l.push([e, n]); } return l.length ? uno(w, l) : null; }
const portaDi = (e) => [e.x + e.w / 2, e.y + e.h + 0.45];
function entra(w, R, p, v, [e, n]) { const s = R.edifici[e.k].svago, tifa = n >= 2 && prob(w, 0.4) || n >= (s.posti || 6); p.f = f0('sport', { b: e.id, s: tifa ? 'tifa' : s.g, n: 0, sq: p.id % 2 }); return tifa ? vai(w, p, e.x + rf(w, 0.2, e.w - 0.2), e.y + e.h + rf(w, 0.4, 0.9)) : vai(w, p, ...portaDi(e)); }
// ---- le partite: di giorno ogni paese tiene vivo uno dei suoi campi. Chi è libero viene chiamato, si fanno due squadre, gli altri tifano ----
const preso = (p) => p.morto || p.nave || p.barca || p.dentro || p.malato > 0 || p.st === 'dorme' || p.car || ['guerra', 'razzia', 'eredi', 'migra', 'compito', 'mare', 'difendi', 'fuggi', 'mangia'].includes(p.f?.k) || p.f?.g === 'sport' || p.f?.g === 'attende';
export function partite(w, R) {
  const h = ora(w); if (h < 8.5 || h > 17.8) return; const di = Math.floor(w.t / 960);
  for (const v of w.villaggi) { const g = abitanti(w, v); if (g.length < 8 || (v._gc ?? 1) < 0.9) continue; const l = w.edifici.filter((e) => e.v === v.id && e.fatto && R.edifici[e.k]?.svago && (!R.edifici[e.k].svago.stagioni || R.edifici[e.k].svago.stagioni.includes(stagione(w)))); if (!l.length) continue;
    const ca = l.filter((e) => R.edifici[e.k].svago.g === 'calcio'), al = l.filter((e) => !ca.includes(e)), quali = ca.length ? [ca[di % ca.length], ...(al.length && g.length > 26 ? [al[(di + v.id) % al.length]] : [])] : [al[(di + v.id) % al.length], ...(al.length > 1 && g.length > 34 ? [al[(di + v.id + 1) % al.length]] : [])];
    for (const e of quali) { const s = R.edifici[e.k].svago; if (Math.abs(e.x - v.x) > 45 || Math.abs(e.y - v.y) > 45) continue; let n = 0, sq = 0; for (const p of g) if (p.f?.g === 'sport' && p.f.b === e.id && p.f.s !== 'tifa') { n++; if (p.f.sq) sq++; } const vuoi = Math.min(postiDi(s), Math.max(2, Math.ceil(g.length * (v.festa > w.t ? 0.34 : e.k.startsWith('sp_') && s.g === 'calcio' ? 0.3 : 0.2)))); let ch = 0;
    for (let k = 0; k < 14 && n < vuoi && ch < 4; k++) { const p = uno(w, g), a = eta(w, p); if (a < 13 || a > 54 || preso(p)) continue; const f0_ = p.f, via = p.via; p.via = null; p.f = f0('sport', { b: e.id, s: s.g, n: 0, sq: sq * 2 < n ? 1 : 0, gi: 34 }); if (vai(w, p, ...portaDi(e))) { p.st = 'fermo'; p.att = 0; n++; ch++; if (p.f.sq) sq++; } else { p.f = f0_; p.via = via; } } } }
}
const postiDi = (s) => Math.round((s.posti || 6) * (s.squadre ? 1.4 : 1.2));
// la palla sta sul campo e la vedono tutti: chi ci arriva la calcia verso la porta degli altri
function gioco(w, p, e, f, x, y) {
  let q = e.pal; if (!q || w.t - q.t > 400) q = e.pal = { x0: 0.5, y0: 0.5, x: 0.5, y: 0.5, t: w.t, d: 1 }; const mio = f.sq ? -1 : 1, X = (p.x - x(0)) / Math.max(0.1, x(1) - x(0)), Y = (p.y - y(0)) / Math.max(0.1, y(1) - y(0));
  if (w.t - q.t >= q.d && Math.abs(X - q.x) * (x(1) - x(0)) < 1.3 && Math.abs(Y - q.y) * (y(1) - y(0)) < 1.3) { // la tocca
    const G = f.s, mani = G === 'basket' || G === 'rugby' || G === 'scope', manca = mio > 0 ? 0.97 - q.x : q.x - 0.03; let u, z, gol = 0, tiro = 0, passa = null, bp = -1;
    for (const o of abitanti(w, { id: p.v })) { if (o === p || o.f?.b !== e.id || o.f.g !== 'sport' || o.f.s === 'tifa' || (o.f.sq || 0) !== (f.sq || 0) || o.f.po) continue; const ou = (o.x - x(0)) / (x(1) - x(0)), oz = (o.y - y(0)) / (y(1) - y(0)), av = (ou - q.x) * mio; if (av < (G === 'rugby' ? -0.3 : -0.05) || av > 0.5 || G === 'rugby' && av > 0) continue; let lib = 1; for (const n of abitanti(w, { id: p.v })) if (n.f?.b === e.id && (n.f.sq || 0) !== (f.sq || 0) && Math.hypot((n.x - o.x), (n.y - o.y)) < 0.9) lib = 0.3; const k = lib * (0.5 + av) + rnd(w) * 0.3; if (k > bp) { bp = k; passa = [ou + mio * 0.05, oz]; } }
    if (manca < (G === 'basket' ? 0.42 : 0.3) && prob(w, manca < 0.18 ? 0.9 : 0.55)) { tiro = 1; u = mio > 0 ? 0.98 : 0.02; z = 0.5 + rf(w, -0.22, 0.22); } // vicino alla porta si tira
    else if (passa && prob(w, 0.68)) { u = lim(passa[0], 0.05, 0.95); z = lim(passa[1] + rf(w, -0.05, 0.05), 0.06, 0.94); } // un compagno smarcato riceve il passaggio
    else { u = q.x + mio * rf(w, 0.06, mani ? 0.14 : 0.2); z = lim(q.y + rf(w, -0.2, 0.2), 0.06, 0.94); } // altrimenti palla al piede
    if (tiro || u > 0.97 || u < 0.03) { gol = (tiro ? 1 : Math.abs(z - 0.5) < 0.2) && prob(w, G === 'basket' ? 0.5 : 0.38) ? 1 : 0; u = mio > 0 ? 0.99 : 0.01; if (gol) z = 0.5; } p.dir = mio; const d = Math.max(5, Math.round(Math.hypot((u - q.x) * (x(1) - x(0)), (z - q.y) * (y(1) - y(0))) * (mani ? 3.4 : 2.6))); f.tira = tiro ? w.t : 0; if (gol) { (e.pun ||= [0, 0])[f.sq ? 1 : 0]++; } e.pal = gol ? { x0: q.x, y0: q.y, x: u, y: 0.5, t: w.t, d, gol: 1, al: tiro } : { x0: q.x, y0: q.y, x: lim(u, 0.03, 0.97), y: z, t: w.t, d, al: tiro }; if (gol) for (const o of abitanti(w, { id: p.v })) if (o.f?.b === e.id && o.f.g === 'sport' && (o.f.sq || 0) === (f.sq || 0)) emo(w, o, 'u_cura', 40); }
  else if (q.gol && w.t - q.t > q.d + 24) e.pal = { x0: 0.5, y0: 0.5, x: 0.5, y: 0.5, t: w.t, d: 1 };
  q = e.pal; const porta = f.po ??= f.s === 'basket' || f.s === 'rugby' ? 0 : portiere(w, p, e, f); if (porta) return [x(f.sq ? 0.96 : 0.04), y(lim(0.5 + (q.y - 0.5) * 0.5, 0.3, 0.7))]; let vicini = 0; const mia = Math.hypot((X - q.x) * 2, Y - q.y); for (const o of abitanti(w, { id: p.v })) if (o !== p && o.f?.b === e.id && o.f.g === 'sport' && (o.f.sq || 0) === (f.sq || 0) && !o.f.po && Math.hypot((o.x - x(0)) / (x(1) - x(0)) * 2 - q.x * 2, (o.y - y(0)) / (y(1) - y(0)) - q.y) < mia) vicini++;
  if (vicini < 1) return [x(q.x) + rf(w, -0.2, 0.2) - mio * 0.3, y(q.y) + rf(w, -0.15, 0.15)]; const r = (p.id % 5) / 4; return [x(lim(q.x * 0.55 + (f.sq ? 0.62 - vicini * 0.1 : -0.17 + vicini * 0.1) + 0.0 + rf(w, -0.08, 0.08), 0.05, 0.95)), y(lim(0.12 + r * 0.76 + rf(w, -0.08, 0.08), 0.05, 0.95))];
}
// uno solo per squadra sta in porta: il più anziano di maglia
function portiere(w, p, e, f) { for (const o of abitanti(w, { id: p.v })) if (o !== p && o.f?.b === e.id && o.f.g === 'sport' && o.f.s !== 'tifa' && (o.f.sq || 0) === (f.sq || 0) && o.f.po) return 0; return 1; }
// il prossimo movimento dentro il campo
const posti2 = (w, p, e) => { const l = []; for (const q of abitanti(w, { id: p.v })) if (q.f?.b === e.id && q.f.g === 'sport' && q.f.s !== 'tifa') l.push(q.id); return l.sort((a, b) => a - b); };
function passoSport(w, R, p, e, f) {
  const ox = p.x, oy = p.y;
  const s = R.edifici[e.k].svago, D = R.edifici[e.k].dim, kx = e.w / D[0], ky = e.h / D[1], [a, b, c, d] = [s.campo[0] * kx, s.campo[1] * ky, s.campo[2] * kx, s.campo[3] * ky], x = (u) => e.x + a + (c - a) * u, y = (u) => e.y + b + (d - b) * u;
  if (s.giu) { const n = 4, via = []; p.x = x(s.giu[0]) + rf(w, -0.25, 0.25); p.y = y(0); for (let k = 1; k <= n; k++) via.push(x(lim(s.giu[0] + (s.giu[1] - s.giu[0]) * k / n + (k % 2 ? 1 : -1) * 0.13 * (k < n), 0, 1)), y(k / n)); p.via = via; } // piste: si parte in alto e si scende zigzagando
  else if (s.curve) { const v = [], c = s.curve; for (let k = f.n ? 0 : 1; k < c.length; k++) v.push(x(c[k][0]) + rf(w, -0.12, 0.12), y(c[k][1])); p.x = x(c[0][0]); p.y = y(c[0][1]); p.via = v; } // la discesa segue la pista disegnata, porta dopo porta
  else if (s.su) { const u = (p.id % 4) / 3 * 0.86 + 0.07; if (f.n % 2 === 0) { p.x = x(u); p.y = y(1); p.via = [x(u), y(0.62), x(u) + 0.2, y(0.36), x(u) - 0.1, y(0.05 + rnd(w) * 0.2)]; } else p.via = [x(u), y(1)]; } // si sale piano, si scende con la corda
  else if (s.coppie) { const l = posti2(w, p, e), mio = l.indexOf(p.id); if (mio > 1) { p.via = [e.x + rf(w, 0.3, e.w - 0.3), e.y + e.h + 0.5]; f.s = 'tifa'; } else { const g = f.n % 4 === 3 ? 0.3 : 0.13; const X = x(0.5 + (mio ? g : -g)), Y = y(0.6); if (!f.n) { p.x = X; p.y = Y; } p.via = [X, Y]; f.lato = mio ? -1 : 1; } }
  else if (s.giro) { const k = (f.n * 2 + p.id) % 8, pt = [0, 1].map((q) => { const an = -(k + q + 1) * 0.785; return [x(0.5 + Math.cos(an) * 0.48), y(0.5 + Math.sin(an) * 0.46)]; }); if (!f.n) { p.x = x(0.5 + Math.cos(-k * 0.785) * 0.48); p.y = y(0.5 + Math.sin(-k * 0.785) * 0.46); } p.via = pt.flat(); }
  else if (['basket', 'rugby', 'scope'].includes(s.g) || s.g === 'calcio' || s.g === 'pattina' && s.squadre) { if (!f.n) { p.x = x(f.sq ? rf(w, 0.6, 0.9) : rf(w, 0.1, 0.4)); p.y = y(rf(w, 0.2, 0.8)); } p.via = gioco(w, p, e, f, x, y); }
  else { const lato = s.squadre ? (f.sq ? [0.35, 1] : [0, 0.65]) : [0, 1]; const X = x(rf(w, lato[0], lato[1])), Y = y(rnd(w)); if (!f.n) { p.x = X; p.y = Y; } if (s.fermi) { p.via = f.n ? null : [X, Y]; } else p.via = [X, Y]; }
  if (!f.n) { p.via = [p.x, p.y, ...(p.via || [])]; p.x = ox; p.y = oy; } // si entra dal cancello camminando
  p.vi = 0;
}

export function arrivoSvago(w, R, p, v) {
  const f = p.f; p.st = 'svago'; const q = f.q && w._.id.get(f.q);
  switch (f.g) {
    case 'girotondo': case 'coppia': case 'saluta': case 'abbraccio': case 'litiga': {
      if (!q || q.morto || q.f?.g !== 'attende' || q.f.q !== p.id || dist(q.x, q.y, p.x, p.y) > 2.2) { p.att = 10; f.g = 'attende'; return; }
      p.att = q.att = f.g === 'saluta' ? 46 : ri(w, 80, 130); q.f = f0(f.g, { q: p.id, due: 1 }); p.dir = q.x < p.x ? -1 : 1; q.dir = -p.dir; const l = p.leg[q.id] || 0;
      if (f.g === 'litiga') { emo(w, p, 'u_fulmine', 60); emo(w, q, 'u_fulmine', 60); q.leg[p.id] = p.leg[q.id] = lim(l + (prob(w, 0.4) ? 14 : -5), -100, 100); } else if (f.g !== 'girotondo') { if (f.g !== 'saluta') { emo(w, p, 'u_cura', 50); emo(w, q, 'u_cura', 50); } p.leg[q.id] = lim(l + 3, -100, 100); q.leg[p.id] = lim((q.leg[p.id] || 0) + 3, -100, 100); } return; }
    case 'cane': { const b = w._.be.get(f.b); if (!b || b.morta || dist(b.x, b.y, p.x, p.y) > 2) { p.att = 8; return; } p.att = 70; b.att = 75; b.coccola = w.t + 72; b.pad = p.id; p.dir = b.x < p.x ? -1 : 1; b.dir = -p.dir; emo(w, p, 'u_cura', 50); return; }
    case 'rincorri': case 'corre': case 'scia': p.att = 3; return;
    case 'pastore': p.att = 80; return;
    case 'nuota': p.x = f.ax; p.y = f.ay; p.att = 110; return;
    case 'canna': p.dir = f.ax < p.x ? -1 : 1; p.att = ri(w, 140, 240); return;
    case 'sport': { const e = w._.ed.get(f.b); if (!e) { p.att = 5; return; } if (f.s === 'tifa') { p.att = ri(w, 120, 220); return; } f.in = 1; p.att = f.n ? (e.pal && ['calcio', 'pattina', 'basket', 'rugby', 'scope'].includes(f.s) ? ri(w, 1, 5) : ri(w, 4, R.edifici[e.k].svago.fermi ? 60 : 16)) : 2; return; }
    case 'ascolta': p.att = 120; return; case 'racconta': p.att = 170; return;
    default: p.att = ri(w, 90, 170);
  }
}
export function finitoSvago(w, R, p, v) {
  const f = p.f; if (f.g === 'attende') { p.f = null; return; }
  if ((f.g === 'rincorri' || f.g === 'corre' || f.g === 'scia') && ++f.n < 4) { if (f.g === 'rincorri' && f.n % 2) { const q = w._.id.get(f.q); if (q && !q.morto && q.v === p.v && !q.dentro && vai(w, p, q.x, q.y)) return; } if (corri(w, p, v)) return; }
  if (f.g === 'pastore' && ++f.n < 4) { if (vai(w, p, lim(p.x + rf(w, -4, 4), 2, L - 3), lim(p.y + rf(w, -4, 4), 2, L - 3))) return; }
  if (f.g === 'nuota') { const a = portoDi(w, v); if (a) { p.x = a.tx; p.y = a.ty; } }
  if (f.g === 'canna' && prob(w, 0.6) && R.risorse.pesce) p.car = { pesce: 1 };
  if (f.g === 'sport') { const e = w._.ed.get(f.b); if (e && f.s !== 'tifa' && f.n < (f.gi || R.edifici[e.k].svago.giri || 9) && ora(w) < 18.6) { passoSport(w, R, p, e, f); f.n++; if (!p.via) p.att = 40; return; } if (e && f.in) { p.via = [...portaDi(e)]; p.vi = 0; p.f = { k: 'esci' }; } v.umore = Math.min(100, v.umore + 0.12); pratica(w, R, p, 'sport', 0.5); if (p.via) return; }
  pratica(w, R, p, 'gioca', eta(w, p) < 13 ? 0.6 : 0.25); if (f.g === 'racconta') { pratica(w, R, p, 'parla', 1); } v.umore = Math.min(100, v.umore + 0.04); p.f = null;
}
// i campi dei mondi vecchi erano troppo piccoli: uno alla volta si allargano dove sono, oppure si rifanno poco più in là
export function allarga(w, R, v) {
  const e = w.edifici.find((e) => e.v === v.id && e.fatto && R.edifici[e.k]?.svago && (e.w < R.edifici[e.k].dim[0] || e.h < R.edifici[e.k].dim[1]) && !(e.stretto > w.t)); if (!e) return; const d = R.edifici[e.k], [a, b] = d.dim, z = w._.zona[idx(v.x, v.y)];
  const va = (x, y) => { if (x < 3 || y < 3 || x + a > L - 4 || y + b > L - 4) return false; for (let Y = y; Y < y + b; Y++) for (let X = x; X < x + a; X++) { const i = idx(X, Y), mio = X >= e.x && X < e.x + e.w && Y >= e.y && Y < e.y + e.h; if (mio) continue; if (w._.bl[i] || w._.zona[i] !== z || w._.viaC?.[i] || w.strade?.[i]) return false; const n = w._.nodoA.get(i); if (n && !R.nodi[n.k].albero && !R.nodi[n.k].decoro) return false; } return !w.edifici.some((o) => o !== e && x < o.x + o.w && x + a > o.x && y < o.y + o.h && y + b > o.y); };
  let q = null; for (let k = 0; k < 40 && !q; k++) { const x = e.x - ri(w, 0, a - e.w), y = e.y - ri(w, 0, b - e.h); if (va(x, y)) q = { x, y }; } q ||= trovaPosto(w, R, v, d); if (!q) { e.stretto = w.t + ANNO * 3; return; }
  for (const p of w.gente) if (p.f?.g === 'sport' && p.f.b === e.id) { p.f = null; p.via = null; p.st = 'fermo'; } e.x = q.x; e.y = q.y; e.w = a; e.h = b; const via = new Set(w.nodi.filter((n) => n.x >= q.x && n.x < q.x + a && n.y >= q.y && n.y < q.y + b)); if (via.size) { w.nodi = w.nodi.filter((n) => !via.has(n)); } w._.sporco = true;
}
// ogni tanto una partita o una gara contro i vicini
export function gare(w, R, v) {
  if (stagione(w) === 3 && v.cul !== 'gelo' || v.festa > w.t || !prob(w, 0.22)) return; const l = w.edifici.filter((e) => e.v === v.id && e.fatto && R.edifici[e.k]?.svago?.gara && (!R.edifici[e.k].svago.stagioni || R.edifici[e.k].svago.stagioni.includes(stagione(w)))); if (!l.length) return;
  const e = uno(w, l), s = R.edifici[e.k].svago, amici = w.villaggi.filter((o) => o !== v && (v.rel[o.id] ?? -99) > -10 && abitanti(w, o).length > 7 && dist(o.x, o.y, v.x, v.y) < 130); if (!amici.length) return; const o = uno(w, amici); v.festa = w.t + GIORNO; const d = { x: e.x + e.w / 2, y: e.y + e.h / 2 };
  let vince = null, testo; if (s.gara === 'gol') { const a = ri(w, 0, 4), b = ri(w, 0, 3); vince = a > b ? v : b > a ? o : null; testo = `${v.nome} gioca contro ${o.nome}: finisce ${a} a ${b}. ${vince ? `${vince.nome} canta fino a tardi.` : 'Nessuno vince, tutti hanno qualcosa da ridire.'}`; } else { vince = prob(w, 0.55) ? v : o; const p = uno(w, abitanti(w, vince)); testo = `${s.gara} a ${v.nome}, venuti anche da ${o.nome}. Vince ${p.nome}, per ${vince.nome}.`; p.fama += 1.5; p.bio.push({ t: w.t, s: `vince la gara di ${v.nome}` }); }
  racconta(w, 'gara', 1, testo, d); v.rel[o.id] = o.rel[v.id] = lim((v.rel[o.id] ?? 0) + (prob(w, 0.85) ? 2.5 : -4), -100, 100); v.umore = Math.min(100, v.umore + (vince === o ? 1 : 4));
}
