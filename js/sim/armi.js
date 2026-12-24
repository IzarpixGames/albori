// Le armi di chi scende, e quello che succede dopo: chi vede un delitto prende quello che ha in mano e viene a cercarti.
// p.arma: quella impugnata. p.ric[villaggio]: fino a quando ti cercano. o.f.k === 'giustizia': uno che ti sta cercando.
import { T, idx, LUCE, rf, prob, lim, dist, eta } from './base.js'; import { abitanti } from './villaggi.js'; import { armaDi, vai, muovi, emo, ferisci, abilita } from './favilli.js'; import { racconta } from './cronaca.js'; import { STRANI } from './strani.js';
import { guidato, SOLO, colpo } from './giocatore.js'; import { arresta, incolpa } from './bando.js'; import { mezzoDi, tipo } from './compagni.js'; import * as Int from './interni.js'; import { panico } from './panico.js'; import { sbalza } from './corpi.js';

// k: come si vede il colpo; r: fin dove arriva (caselle); da, a: danno; ric: passi fra un colpo e l'altro; area: chi sta vicino al bersaglio; cono: prende tutti quelli davanti; corpo: si usa da vicino, senza proiettile
export const ARMI = {
  pugni: { nome: 'Mani libere', ic: 'u3_23' }, spada: { nome: 'Spada', ic: 'ar2_spada', k: 'spada', r: 2.3, da: 38, a: 64, ric: 4, cono: 0.9, corpo: 1 }, ascia: { nome: 'Ascia', ic: 'ar2_ascia', k: 'spada', r: 2.1, da: 62, a: 98, ric: 8, cono: 0.7, corpo: 1 }, lancia: { nome: 'Lancia', ic: 'ar2_lancia', k: 'lancia', r: 3.2, da: 42, a: 70, ric: 6, corpo: 1 },
  arco: { nome: 'Arco', ic: 'u3_1', k: 'arco', r: 9, da: 24, a: 46, ric: 9 }, balestra: { nome: 'Balestra', ic: 'ar2_balestra', k: 'arco', r: 10.5, da: 55, a: 85, ric: 16 }, moschetto: { nome: 'Moschetto', ic: 'u3_2', k: 'moschetto', r: 9.5, da: 55, a: 95, ric: 18 }, pistola: { nome: 'Pistola', ic: 'ar2_pistola', k: 'pistola', r: 8, da: 26, a: 44, ric: 4 },
  doppietta: { nome: 'Doppietta', ic: 'ar2_doppietta', k: 'pallettoni', r: 6, da: 55, a: 100, ric: 12, cono: 0.5 }, mitra: { nome: 'Mitra', ic: 'ar2_mitra', k: 'mitra', r: 9, da: 9, a: 17, ric: 1 }, fucile: { nome: 'Fucile', ic: 'u3_3', k: 'fucile', r: 11, da: 40, a: 70, ric: 5 }, precisione: { nome: 'Fucile di precisione', ic: 'ar2_precisione', k: 'precisione', r: 20, da: 110, a: 170, ric: 22 },
  fiamme: { nome: 'Lanciafiamme', ic: 'ar2_fiamme', k: 'fiamme', r: 4.8, da: 14, a: 24, ric: 2, cono: 0.45 }, laser: { nome: 'Laser', ic: 'u3_4', k: 'laser', r: 12, da: 70, a: 110, ric: 6 }, bacchetta: { nome: 'Bacchetta', ic: 'ar2_bacchetta', k: 'saetta', r: 10, da: 60, a: 95, ric: 10, area: 2.6 },
  bomba: { nome: 'Bomba', ic: 'u3_5', k: 'granata', r: 8, da: 125, a: 180, ric: 20, area: 2.3 }, dinamite: { nome: 'Dinamite', ic: 'ar2_dinamite', k: 'granata', r: 6.5, da: 160, a: 220, ric: 30, area: 3.4 }, razzo: { nome: 'Lanciarazzi', ic: 'ar2_razzo', k: 'razzo', r: 14, da: 160, a: 220, ric: 32, area: 3 },
};
export const inMano = (p) => (p.arma && ARMI[p.arma]?.k ? ARMI[p.arma] : null);
export const cercato = (w, p, v) => (p.ric?.[v] || 0) > w.t;
export const bersagliabile = (w, p, o) => o !== p && !o.morto && !o.dentro && !o.nave && !o.perso && o.v !== SOLO && o.pa !== p.id && o.ma !== p.id && o.pd !== p.id && eta(w, o) >= 16;
// da soli si mira solo a chi ti minaccia; una persona tranquilla va scelta toccandola (w._.mirino)
export const minaccia = (p, o) => o.f?.k === 'giustizia' || (o.f?.k === 'razzia' && o.v !== p.v);
// a chi si sta mirando. dir: dove punta chi gioca (mouse, pollice, levetta); senza, prima chi minaccia, poi chi si è scelto, poi chi si ha davanti.
// solo: niente persone tranquille prese per caso (quando si tiene premuto)
export function mira(w, R, p, dir, solo) {
  if (p.int) return null;   const A = inMano(p); if (!A) return null; const m = w._.mirino, k = dir || w._.verso || { x: p.dir || 1, y: 0 }; let b = null, bd = 1e9;
  const prova = (c, o, x) => { const dx = o.x - p.x, dy = o.y - p.y, d = Math.hypot(dx, dy); if (d > A.r) return; const av = dx * k.x + dy * k.y, la = Math.abs(dx * k.y - dy * k.x), linea = av > 0 && la < Math.max(1, av * (dir ? 0.36 : 0.5)); let s; if (dir) { if (!linea) return; s = la * 2.4 + d * 0.35 + (x < 0 ? -1.5 : 0); } else { if (x >= 0 && m !== o.id && (!linea || solo)) return; s = d + x + (linea ? 0 : 3) - (m === o.id ? 30 : 0); } if (s < bd) { bd = s; b = { c, o, d }; } };
  for (const o of w.strani || []) if (o.hp > 0 && o.k !== 'uovo' && !STRANI[o.k]?.etereo) prova('strano', o, -8); for (const o of w.bestie) if (!o.v && !o.morta && Math.abs(o.x - p.x) < A.r) prova('bestia', o, o.pr === p.id && o.prU ? -10 : R.specie[o.k]?.indole === 'predatore' ? -3 : 1);
  for (const o of w.gente) if (Math.abs(o.x - p.x) < A.r && (dir || o.id === m || minaccia(p, o)) && bersagliabile(w, p, o)) prova('gente', o, o.f?.k === 'giustizia' ? -9 : minaccia(p, o) ? -5 : 4);
  for (const o of w.pirati || []) if (o.hp > 0 && !o.mio && o.s !== 'tana') prova('pirata', o, -2); if (dir || m) for (const o of w.mezzi) if (Math.abs(o.x - p.x) < A.r && (dir || o.id === m) && o.v !== p.v && !o.chi && o.mio !== p.id && o.hp !== 0 && (R.mezzi[o.k]?.via === 'aria' ? o.tx !== null : R.mezzi[o.k]?.via === 'acqua' && w.terra[idx(o.x | 0, o.y | 0)] <= T.ACQUA)) prova('mezzo', o, 5); return b;
}
// si spara fermi, camminando, a cavallo, in barca, al timone e in volo
export function spara(w, R, p, dir, solo) {
  if (p.int) return Int.spara(w, R, p, dir);
  const A = inMano(p); if (!A) return false; if (w.t < (p.pronta || 0)) return true; const v = w._.vil.get(p.v), g = p.guida && mezzoDi(w, p), aria = g && p.guida.t === 'aria', su = aria ? (tipo(R, g).quota || 3) * 0.8 : 0; let q = mira(w, R, p, dir, solo); if (solo && !dir && !q) return false; p.pronta = w.t + A.ric; if (w.t >= (w._.panU || 0) || w.t < (w._.panU || 0) - 20) { w._.panU = w.t + 8; panico(w, p.x, p.y, A.corpo || A.k === 'arco' ? 7 : 13, 'u_teschio', p); }
  if (aria && A.area) { q = null; for (const o of w.gente) if (bersagliabile(w, p, o)) { const d = dist(o.x, o.y, p.x, p.y); if (d < A.area && (!q || d < q.d)) q = { c: 'gente', o, d }; } } // dall'alto le bombe cadono sotto
  if (!p.guida && !p.barca && !w._.mano && !p.via) { p.f = { io: 1, k: 'caccia', id: 'spara' }; p.st = 'combatte'; p.att = 5; } p.dentro = 0; const k = dir || w._.verso || { x: p.dir || 1, y: 0 };
  if (!q) { p.tiro = w.t; if (Math.abs(k.x) > 0.1) p.dir = k.x < 0 ? -1 : 1; const cx = aria && A.area ? p.x : p.x + k.x * A.r * 0.85, cy = aria && A.area ? p.y + 0.3 : p.y + k.y * A.r * 0.85; tiro(w, p, cx, cy, A.k, su); if (A.area && A.k !== 'saetta') lancio(w, A, p, cx, cy, null, su); return true; } p.dir = q.o.x < p.x ? -1 : 1; if (A.area && A.k !== 'saetta') { const n = volo(A.k, dist(q.o.x, q.o.y, p.x, p.y)); p.tiro = w.t; const al = q.c === 'mezzo' && R.mezzi[q.o.k]?.via === 'aria' ? R.mezzi[q.o.k].quota || 3 : 0; tiro(w, p, q.o.x, q.o.y - al, A.k, su); (w._.botti ||= []).push({ t: w.t + n, A, x: q.o.x, y: q.o.y, c: q.c, o: q.c === 'gente' || q.c === 'bestia' ? null : q.o, su, alto: al, d: q.d }); return true; } const alto = q.c === 'mezzo' && R.mezzi[q.o.k]?.via === 'aria' ? R.mezzi[q.o.k].quota || 3 : 0; colpo(w, R, p, v, { c: q.c, su, alto }, q.o, A, Math.max(q.d, 1.7));
  if (A.cono) { const nx = (q.o.x - p.x) / (q.d || 1), ny = (q.o.y - p.y) / (q.d || 1), dentro = (o) => { const dx = o.x - p.x, dy = o.y - p.y, d = Math.hypot(dx, dy); return o !== q.o && d < A.r && (dx * nx + dy * ny) > d * Math.cos(A.cono) ? d : 0; }; // spade, pallettoni e fiamme prendono anche chi sta accanto
    for (const o of [...w.gente]) { const d = Math.abs(o.x - p.x) < A.r && bersagliabile(w, p, o) && (dir || minaccia(p, o)) && dentro(o); if (d) colpo(w, R, p, v, { c: 'gente', muto: 1 }, o, A, d); } for (const o of [...w.bestie]) { const d = Math.abs(o.x - p.x) < A.r && !o.v && !o.morta && dentro(o); if (d) colpo(w, R, p, v, { c: 'bestia', muto: 1 }, o, A, d); } }
  if (A.area) scoppia(w, R, p, v, A, q.o.x, q.o.y, q.o); return true;
}
// bombe e razzi fanno danno quando arrivano, non quando partono
export const volo = (k, l) => (k === 'razzo' ? Math.max(2, Math.round(l * 0.42)) : Math.max(4, Math.round(l * 0.85)));
function lancio(w, A, p, x, y, o, su) { (w._.botti ||= []).push({ t: w.t + volo(A.k, dist(x, y, p.x, p.y)), A, x, y, o, su }); }
export function arrivano(w, R, p) {
  if (!w._.botti?.length) return; const v = w._.vil.get(p.v), ora = w._.botti.filter((b) => b.t <= w.t); if (!ora.length) return; w._.botti = w._.botti.filter((b) => b.t > w.t);
  for (const b of ora) { if (b.o && b.o.hp > 0 && !b.o.morta) colpo(w, R, p, v, { c: b.c, muto: 1, su: b.su, alto: b.alto }, b.o, b.A, Math.max(b.d || 2, 1.7)); scoppia(w, R, p, v, b.A, b.x, b.y, b.o); }
}
// chi sta intorno a dove cade
function scoppia(w, R, p, v, A, x, y, gia) {
  if (gia?.morto && gia.corpo_) sbalza(w, gia.corpo_, x + (p.x - x) * 0.05, y);   for (const o of [...w.gente]) if (o !== gia && bersagliabile(w, p, o) && dist(o.x, o.y, x, y) < A.area) { colpo(w, R, p, v, { c: 'gente', muto: 1 }, o, A, 1); if (o.morto && o.corpo_) sbalza(w, o.corpo_, x, y); } for (const o of [...w.bestie]) if (o !== gia && !o.v && !o.morta && dist(o.x, o.y, x, y) < A.area) colpo(w, R, p, v, { c: 'bestia', muto: 1 }, o, A, 3); for (const o of w.strani || []) if (o !== gia && o.hp > 0 && o.k !== 'uovo' && !STRANI[o.k]?.etereo && dist(o.x, o.y, x, y) < A.area) colpo(w, R, p, v, { c: 'strano', muto: 1 }, o, A, 3);
}
export function tiro(w, p, x, y, k, su = 0) { w.tiri = (w.tiri || []).filter((c) => w.t - c.t < 24); w.tiri.push({ x0: +p.x.toFixed(2), y0: +(p.y - su).toFixed(2), x: +x.toFixed(2), y: +y.toFixed(2), t: w.t, k }); }

// chi è stato colpito aveva una famiglia, un villaggio, degli amici
export function offesa(w, p, o, ucciso) {
  if (!(o.v > 0)) return; const v = w._.vil.get(o.v); if (!v) return; (p.ric ||= {})[o.v] = Math.max(p.ric[o.v] || 0, w.t + LUCE * (ucciso ? 2 : 0.6)); w.offerte = (w.offerte || []).filter((q) => q.v !== o.v); incolpa(w, p, o.v, ucciso ? 1 : 0.15, ucciso ? o : null); if (!ucciso) return; p.fama = Math.max(0, p.fama - 3); v.umore = Math.max(0, v.umore - 3);
  for (const q of abitanti(w, v)) if (q !== p) { const caro = q.pa === o.id || q.ma === o.id || q.pd === o.id || o.ma === q.id || o.pd === q.id; if (caro || dist(q.x, q.y, o.x, o.y) < 14) { q.leg[p.id] = lim((q.leg[p.id] || 0) - (caro ? 120 : 45), -100, 100); p.leg[q.id] = q.leg[p.id]; } }
  p.uccisi = (p.uccisi || 0) + 1; p.bio.push({ t: w.t, s: `uccide ${o.nome}` }); racconta(w, 'sfida', p.uccisi === 1 ? 2 : 1, `${p.nome} uccide ${o.nome}. A ${v.nome} lo sanno già tutti.`, o, p.id);
}
export function tickCaccia(w, R) {
  const p = guidato(w); if (p && R) arrivano(w, R, p); if (!p?.ric) return; let vivo = false; for (const k in p.ric) {
    if (p.ric[k] <= w.t) { delete p.ric[k]; continue; } vivo = true; const v = w._.vil.get(+k); if (!v) continue; const g = abitanti(w, v), n = g.filter((o) => o.f?.k === 'giustizia').length, max = lim(2 + Math.floor((p.uccisi || 0) / 3), 2, 5);
    const l = g.filter((o) => o !== p && !o.morto && !o.nave && !o.barca && !o.perso && !['guerra', 'giustizia', 'razzia'].includes(o.f?.k) && o.pa !== p.id && eta(w, o) >= 16 && dist(o.x, o.y, p.x, p.y) < 24); if (n < max) for (const o of l.filter((o) => eta(w, o) < 62 && o.hp > 40 && (o.cor > 0.4 || o.f?.k === 'presidio')).sort((a, b) => (b.f?.k === 'presidio') - (a.f?.k === 'presidio') || dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y)).slice(0, max - n)) { o.dentro = 0; o.car = null; o.via = null; o.con = 0; o.att = 0; o.f = { k: 'giustizia' }; o.st = 'fermo'; emo(w, o, 'u_fiamma', 50); }
    for (const o of l) if (o.cor <= 0.4 && !o.dentro && o.f?.k !== 'fuggi' && dist(o.x, o.y, p.x, p.y) < 7 && prob(w, 0.5)) { const a = Math.atan2(o.y - p.y, o.x - p.x); o.st = 'fermo'; o.att = 0; o.con = 0; o.f = { k: 'fuggi' }; if (!vai(w, o, o.x + Math.cos(a) * 9, o.y + Math.sin(a) * 7)) o.f = null; }
  } if (!vivo) delete p.ric;
}
export function tickGiustizia(w, R, o, v) {
  const p = guidato(w), d = p ? dist(p.x, p.y, o.x, o.y) : 99; if (!p || !v || !cercato(w, p, v.id) || p.int || p.guida?.t === 'aria' || (p.nave && !(armaDi(v) && d < armaDi(v).r)) || d > (o.f.lungi > w.t ? 110 : 34) || o.hp <= 0) { o.f = null; o.via = null; o.st = 'fermo'; o.att = 10; return; } o.fame = Math.min(90, o.fame + 0.02);
  const A = armaDi(v), r = A ? A.r * 0.75 : 1.5; if (d > r) { if (!o.via || (w.t + o.id) % (d > 20 ? 60 : 12) === 0) { if (!vai(w, o, p.x, p.y)) { o.via = null; o.att = 0; return; } } o.st = 'fermo'; return muovi(w, R, o, v); }
  o.via = null; o.st = 'combatte'; o.dir = p.x < o.x ? -1 : 1; if (!o.f.pr) o.f.pr = w.t + 12; /* prima prende la mira */ if (w.t < o.f.pr) return; o.f.pr = w.t + (A ? 32 : 15) + (o.id % 7); let danno = rf(w, 5, 14) * (0.7 + abilita(o, 'combatti')); if (A && d > 1.6) { const c = prob(w, A.mira * 0.8); o.tiro = w.t; tiro(w, o, p.x + (c ? 0 : rf(w, -1, 1)), p.y + (c ? 0 : rf(w, -0.7, 0.7)), A.k); if (!c) return; danno = rf(w, A.da, A.a) * 0.45; } if (p.hp - danno < 16 && arresta(w, R, p, v)) return; ferisci(w, R, p, danno, 'guerra');
}
