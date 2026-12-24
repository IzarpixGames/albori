// I campi di volo e il respiro delle città. Ogni popolo che vola ha una pista fuori dal centro: gli aerei stanno solo lì, sulle loro piazzole, e decollano e atterrano dalla pista.
// v.av = { x, y, w, h, n: piazzole, os: chi è ospite }. q.sl: piazzola di un aereo. q.vp: punti che restano da passare, [x, y, quota da 0 a 1, velocità].
import { L, T, LUCE, ANNO, idx, dist, rnd, rf, ri, lim, prob } from './base.js';
import { abitanti, trovaPosto, sagoma, coperto, tettoEd } from './villaggi.js'; import { racconta } from './cronaca.js'; import { tipoSt } from './stanze.js';

const PRINCIPALI = ['ap_aeroporto', 'aerostazione', 'aeroporto'], POSTI = [['ap_torre', 1], ['ap_hangar', 1], ['ap_merci', 1]], MISURE = [[32, 17, 5], [26, 16, 4], [21, 15, 3]];
export const diVolo = (d) => !!d && (PRINCIPALI.includes(d.id) || /^ap_(torre|hangar|merci|eliporto)$/.test(d.id) || d.id === 'eliporto');
const aereo = (d) => d?.via === 'aria' && d.quota >= 3.1 && !/elicottero|disco|mongolfiera/.test(d.id), eli = (d) => d?.via === 'aria' && /elicottero|ae_12|ae_13/.test(d.id);
export const vola = aereo;
export const piazzola = (a, i) => [a.x + 3.4 + i * (a.w - 6.8) / Math.max(1, a.n - 1), a.y + 11.2], pista = (a) => ({ x0: a.x + 1.5, x1: a.x + a.w - 1.5, y: a.y + a.h - 2 });
export const nelCampo = (w, x, y, m = 0) => { for (const v of w.villaggi) { const a = v.av; if (a && x >= a.x - m && x < a.x + a.w + m && y >= a.y - m && y < a.y + a.h + m) return a; } return null; };

// si cerca un rettangolo di terra libera, il più vicino possibile. Due tavole di somme: una dice dove proprio non si può, l'altra quanto disturba
function tavole(w, R, v) {
  const N = L + 1, no = new Int32Array(N * N), pe = new Float32Array(N * N), A = new Uint8Array(L * L), B = new Float32Array(L * L), z = w._.zona[idx(v.x, v.y)]; for (let i = 0; i < L * L; i++) { const t = w.terra[i]; if (t <= T.ACQUA || t === T.MONTE || t === T.VETTA || w._.viaC?.[i] || w._.zona[i] !== z) A[i] = 1; if (w.strade?.[i]) B[i] = 0.3; }
  for (const e of w.edifici) { const d = R.edifici[e.k], mio = e.v === v.id; if (mio && diVolo(d)) continue; const duro = !mio || d.centro || d.mondo || d.meraviglia || e.k === 'braciere' || e.mio || d.vicino === 'acqua', s = sagoma(e.k, e.x, e.y, e.w, e.h); for (let y = Math.max(0, e.y - 5); y < Math.min(L, e.y + e.h + 1); y++) for (let x = Math.max(0, Math.floor(s[0])); x < Math.min(L, s[2] + 1); x++) if (duro) A[idx(x, y)] = 1; else B[idx(x, y)] += 9 / (e.w * e.h + 14); }
  for (const o of w.villaggi) { if (o !== v && abitanti(w, o).length) for (let y = Math.max(0, o.y - 9); y < Math.min(L, o.y + 11); y++) for (let x = Math.max(0, o.x - 11); x < Math.min(L, o.x + 13); x++) A[idx(x, y)] = 1; const c = o.av; if (c && o !== v) for (let y = Math.max(0, c.y - 2); y < Math.min(L, c.y + c.h + 2); y++) for (let x = Math.max(0, c.x - 2); x < Math.min(L, c.x + c.w + 2); x++) A[idx(x, y)] = 1; }
  for (let y = 0; y < L; y++) for (let x = 0, r = 0, q = 0; x < L; x++) { r += A[idx(x, y)]; q += B[idx(x, y)]; no[(y + 1) * N + x + 1] = no[y * N + x + 1] + r; pe[(y + 1) * N + x + 1] = pe[y * N + x + 1] + q; }
  return (x, y, W, H) => { const f = (T_) => T_[(y + H) * N + x + W] - T_[y * N + x + W] - T_[(y + H) * N + x] + T_[y * N + x]; return f(no) ? -1 : f(pe); };
}
function cerca(w, R, v) {
  const q = tavole(w, R, v); for (const [W, H, n] of MISURE) { let b = null, bp = 1e9; const P = n > 3 ? 74 : 100; for (let y = Math.max(6, v.y - P); y < Math.min(L - 5 - H, v.y + P); y += 1) for (let x = Math.max(4, v.x - P); x < Math.min(L - 5 - W, v.x + P); x += 1) { const d = Math.hypot(x + W / 2 - v.x - 1, y + H / 2 - v.y - 1); if (d < 17 || d > P) continue; const c = q(x, y, W, H); if (c < 0) continue; const p = d + c; if (p < bp) { bp = p; b = { x, y, w: W, h: H, n }; } } if (b) return b; }
  return null;
}
const via = (w, R, e) => { for (const p of w.gente) if (p.casa === e.id) p.casa = 0; w.mezzi = w.mezzi.filter((q) => q.b !== e.id || q.chi || q.mio || R.mezzi[q.k]?.via === 'aria'); e.via_ = 1; w._.sporco = true; };
const pulisci = (w) => { if (w.edifici.some((e) => e.via_)) w.edifici = w.edifici.filter((e) => !e.via_); };
// il campo nasce: gli edifici di volo si mettono in fila sopra la pista, uno per tipo, e i doppioni spariscono
function apri(w, R, v) {
  const a = cerca(w, R, v); if (!a) { v.avNo = w.t + ANNO * 12; return null; } v.av = a; w._.vAv = (w._.vAv || 0) + 1;
  for (const e of w.edifici) if (e.x < a.x + a.w + 1 && e.x + e.w > a.x - 1 && e.y < a.y + a.h + 5 && e.y + e.h > a.y && !diVolo(R.edifici[e.k])) { const p = trovaPosto(w, R, v, { ...R.edifici[e.k], dim: [e.w, e.h], raggio: 9 }); if (p) { e.x = p.x; e.y = p.y; } else via(w, R, e); } pulisci(w); // chi stava lì si sposta if (w.strade) for (let y = a.y; y < a.y + a.h; y++) for (let x = a.x; x < a.x + a.w; x++) w.strade[idx(x, y)] = 0;
  w.nodi = w.nodi.filter((n) => !(n.x >= a.x - 1 && n.x <= a.x + a.w && n.y >= a.y - 1 && n.y <= a.y + a.h)); schieraVoli(w, R, v); w._.sporco = true; return a;
}
export function schieraVoli(w, R, v) {
  const a = v.av; if (!a) return; const E = w.edifici.filter((e) => e.v === v.id && diVolo(R.edifici[e.k]) && !e.via_), uno = (ks) => { const l = E.filter((e) => ks.includes(e.k)).sort((p, q) => (q.fatto - p.fatto) || ks.indexOf(p.k) - ks.indexOf(q.k)); for (const e of l.slice(1)) via(w, R, e); return l[0]; };
  let x = a.x + 1; for (const ks of [PRINCIPALI, ['ap_torre'], ['ap_hangar'], ['ap_merci'], ['ap_eliporto', 'eliporto']]) { const e = uno(ks); if (!e) continue; const s = sagoma(e.k, 0, 0, e.w, e.h), W = s[2] - s[0]; if (x + W > a.x + a.w + 0.5) { via(w, R, e); continue; } e.x = Math.round(x + (W - e.w) / 2); e.y = a.y + 7 - e.h; x += W + 0.7; } pulisci(w);
}
// quale aereo sta dove: al massimo uno per piazzola, più un elicottero sulla sua H
export function assegna(w, R, v) {
  const l = w.mezzi.filter((q) => q.v === v.id && R.mezzi[q.k]?.via === 'aria' && !q.mio && !q.chi); if (!l.length) return; const a = v.av, H = w.edifici.find((e) => e.v === v.id && e.fatto && /eliporto/.test(e.k)), casa = w.edifici.find((e) => e.v === v.id && e.fatto && PRINCIPALI.includes(e.k)), cade = new Set(); let n = 0, h = 0, m = 0; const visti = new Set();
  const ord = l.filter((q) => aereo(R.mezzi[q.k])).sort((p, q) => (p.k === 'ae_23') - (q.k === 'ae_23') || p.id - q.id), scelti = []; for (const q of ord) if (!visti.has(q.k)) { visti.add(q.k); scelti.push(q); } for (const q of ord) if (!scelti.includes(q)) scelti.push(q);
  const max = a ? a.n - 1 : 0; /* senza una pista vera gli aerei non si vedono in giro */ for (const q of scelti) { if (n < max) { q.sl = n++; if (casa) q.b = casa.id; } else cade.add(q); }
  for (const q of l) { const d = R.mezzi[q.k]; if (aereo(d)) continue; if (eli(d)) { if (H && h < 1) { h++; q.b = H.id; } else cade.add(q); } else if (q.k === 'mongolfiera' || q.k === 'disco' || q.k === 'astronave') { if (++m > 2) cade.add(q); } else cade.add(q); }
  if (cade.size) w.mezzi = w.mezzi.filter((q) => !cade.has(q)); for (const q of w.mezzi) if (q.v === v.id && q.tx === null && !q.mio && !q.chi && R.mezzi[q.k]?.via === 'aria') { const p = casaDi(w, R, q); if (p) { q.x = p[0]; q.y = p[1]; q.fuori = 0; q.vp = null; } }
}
// dove riposa un velivolo
export function casaDi(w, R, q) {
  const v = w._.vil.get(q.v), e = w._.ed.get(q.b), d = R.mezzi[q.k]; if (aereo(d) && v?.av && q.sl !== undefined) return piazzola(v.av, q.sl); if (!e) return v?.av ? piazzola(v.av, 0) : null; if (/eliporto|scalo_aereo|astroporto|rampa/.test(e.k)) return [e.x + e.w / 2, e.y + e.h - 0.5]; return [e.x + e.w + 1.6, e.y + e.h + 0.3];
}
const decolla = (a, x, y) => { const p = pista(a), da = x < a.x + a.w / 2 ? 1 : -1, s = da > 0 ? p.x0 : p.x1, f = da > 0 ? p.x1 : p.x0; return [[x, y + 1.6, 0, 0.5], [s, p.y, 0, 0.5], [(s + f) / 2, p.y, 0, 0.8], [f + da * 3, p.y - 0.4, 0.35, 1]]; };
const atterra = (a, da, x, y) => { const p = pista(a), k = da < a.x + a.w / 2 ? 1 : -1, s = k > 0 ? p.x0 : p.x1, f = k > 0 ? p.x1 : p.x0; return [[s - k * 9, p.y - 0.6, 0.4, 1], [s, p.y, 0.02, 0.9], [f - k * 3, p.y, 0, 0.6], [x, y + 1.6, 0, 0.45], [x, y, 0, 0.35]]; };
// un volo: verso la piazzola degli ospiti di un altro popolo, oppure un giro largo senza toccare terra
export function parti(w, R, q) {
  const d = R.mezzi[q.k], v = w._.vil.get(q.v), casa = casaDi(w, R, q); if (!casa || !v) { q.att = 200; return; } const A = aereo(d) && v.av;
  if (q.fuori) { const o = w._.vil.get(q.o)?.av; q.vp = [...(o && aereo(d) ? decolla(o, q.x, q.y) : []), ...(A ? atterra(v.av, q.x, casa[0], casa[1]) : [[casa[0], casa[1], 0, 1]])]; q.torna = 1; if (o?.os === q.id) delete o.os; }
  else { const l = A ? w.villaggi.filter((o) => o !== v && o.av && !o.av.os && abitanti(w, o).length) : [], c = l.length && prob(w, 0.8) ? l[Math.floor(rnd(w) * l.length)] : null; q.vp = A ? decolla(v.av, q.x, q.y) : [];
    if (c) { const s = piazzola(c.av, c.av.n - 1); c.av.os = q.id; q.o = c.id; q.vp.push(...atterra(c.av, q.x, s[0], s[1])); q.torna = 0; } else { const r = eli(d) ? 16 : 46; q.o = 0; let x = q.x, y = q.y; for (let i = 0; i < 3; i++) { x = lim(casa[0] + rf(w, -r, r), 4, L - 5); y = lim(casa[1] + rf(w, -r, r), 4, L - 5); q.vp.push([x, y, 1, 1]); } q.vp.push(...(A ? atterra(v.av, x, casa[0], casa[1]) : [[casa[0], casa[1], 0, 1]])); q.torna = 1; } q.fuori = 1; }
  prossimo(q);
}
const prossimo = (q) => { const n = q.vp?.[0]; if (n) { q.tx = n[0]; q.ty = n[1]; } };
export function tickAereo(w, R, q, d) {
  if (q.tx === null) return parti(w, R, q); if (!q.vp?.length) { const c = casaDi(w, R, q); q.vp = [[...(c || [q.tx, q.ty]), 0, 1]]; q.torna = 1; prossimo(q); }
  const n = q.vp[0], dx = q.tx - q.x, dy = q.ty - q.y, l = Math.hypot(dx, dy); if (Math.abs(dx) > 0.1) q.dir = dx < 0 ? -1 : 1; const fine = q.vp.length === 1, vo = d.passo * (d.quota >= 4 ? 2 : d.quota >= 3 ? 1.5 : 1) * n[3] * (n[2] >= 0.35 && !fine ? 1 : Math.min(1, 0.45 + l / 14)) * (n[2] < 0.1 && !fine ? 0.6 : 1);
  if (l > vo) { q.x += dx / l * vo; q.y += dy / l * vo; return; } q.x = q.tx; q.y = q.ty; q.vp.shift(); if (q.vp.length) return prossimo(q);
  q.vp = null; q.tx = q.ty = null; if (q.torna) { q.fuori = 0; q.att = ri(w, 260, 900); } else { q.att = ri(w, 120, 300); const v = w._.vil.get(q.v), o = w._.vil.get(q.o); if (o && v) v.rel[o.id] = o.rel[v.id] = lim((v.rel[o.id] ?? 0) + 4, -100, 100); }
}

// ---- una volta a stagione, e quando si riapre un mondo di prima ----
export function stagioneCampi(w, R, subito) {
  for (const v of w.villaggi) { const pop = abitanti(w, v).length; if (!pop || v.al) continue; if (v.av && v.av.os && !w.mezzi.some((q) => q.id === v.av.os && q.fuori)) delete v.av.os;
    sfoltisciPaese(w, R, v, subito ? 99 : 1); const ha = w.edifici.some((e) => e.v === v.id && e.fatto && PRINCIPALI.includes(e.k)); if (ha && !v.av && (subito || w.t > (v.avNo || 0))) apri(w, R, v); if (v.av && w.edifici.some((e) => e.v === v.id && diVolo(R.edifici[e.k]) && (e.x < v.av.x || e.x > v.av.x + v.av.w || e.y < v.av.y || e.y > v.av.y + 8))) { schieraVoli(w, R, v); w._.sporco = true; } assegna(w, R, v); }
}
// un paese che ha più edifici di quanti ne servono li smonta: prima i doppioni e le case vuote, poi i più vecchi
export function sfoltisciPaese(w, R, v, quanti) {
  const pop = abitanti(w, v).length, tetto = tettoEd(v, pop), miei = w.edifici.filter((e) => e.v === v.id && e.fatto); const stretti = new Set(v.era >= 5 ? miei.filter((e) => e.stretto > w.t && coperto(w, e.k, e.x, e.y, e.w, e.h, e) > 0.4) : []); let troppi = Math.max(miei.length - tetto, Math.ceil(stretti.size / 2)); if (troppi <= 0) return 0; const io = w._.id?.get(w.giu) || w._.id?.get(w.mio), n = {}, st = {}; let letti = 0; for (const e of miei) { n[e.k] = (n[e.k] || 0) + 1; letti += R.edifici[e.k].letti || 0; const s = tipoSt(w, e); if (s) st[s] = (st[s] || 0) + 1; }
  const voto = (e) => { const d = R.edifici[e.k]; if (d.centro || d.mondo || d.meraviglia || d.deposito && n[e.k] < 2 || e.k === 'braciere' || diVolo(d) || d.vicino === 'acqua' || d.batteria || e.mio || io && (io.casa === e.id || io.int?.e === e.id)) return -1; if (d.letti) return letti - d.letti < pop * 1.5 + 4 ? -1 : 6 - (d.grado || 1) * 0.4 + (n[e.k] > 2 ? 1 : 0); if (d.piano) return n[e.k] > 5 ? 7 : -1; const s = tipoSt(w, e); if (s && st[s] < 2) return -1; return (n[e.k] > 1 ? 6 : 2) + ((d.era ?? 3) < 4 ? 1.5 : 0) + (w.t - e.t) / (ANNO * 400) + (d.svago ? 0.6 : 0); };
  let fatti = 0; while (troppi > 0 && fatti < quanti) { let b = null, bv = 0; for (const e of miei) { if (e.via_) continue; let q = voto(e); if (q > 0 && stretti.has(e)) q += 8; if (q > bv) { bv = q; b = e; } } if (!b) break; const d = R.edifici[b.k], s = tipoSt(w, b); n[b.k]--; letti -= d.letti || 0; if (s) st[s]--; via(w, R, b); troppi--; fatti++; } pulisci(w); if (fatti && w._.ed) for (const e of miei) if (e.via_) w._.ed.delete(e.id);
  return fatti;
}
// un mondo di prima che si riapre: si aprono i campi di volo, si toglie quello che è di troppo, si lascia spazio fra le case
export function respira(w, R) { if (w.aria2) return 0; w.aria2 = 1; for (const e of w.edifici) delete e.stretto; const n = w.edifici.length; stagioneCampi(w, R, true); return n - w.edifici.length; }
