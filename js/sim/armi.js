// Le armi di chi scende, e quello che succede dopo: chi vede un delitto prende quello che ha in mano e viene a cercarti.
// p.arma: quella impugnata. p.ric[villaggio]: fino a quando ti cercano. o.f.k === 'giustizia': uno che ti sta cercando.
import { T, idx, LUCE, rf, prob, lim, dist, eta } from './base.js'; import { abitanti } from './villaggi.js'; import { armaDi, vai, muovi, emo, ferisci, abilita } from './favilli.js'; import { racconta } from './cronaca.js'; import { STRANI } from './strani.js';
import { guidato, SOLO, colpo } from './giocatore.js'; import { incolpa } from './bando.js'; import { mezzoDi, tipo } from './compagni.js'; import * as Int from './interni.js';

export const ARMI = {
  pugni: { nome: 'Mani libere', ic: 'u3_23' }, arco: { nome: 'Arco', ic: 'u3_1', k: 'arco', r: 9, da: 24, a: 46, ric: 9 }, moschetto: { nome: 'Moschetto', ic: 'u3_2', k: 'moschetto', r: 9.5, da: 55, a: 95, ric: 18 },
  fucile: { nome: 'Fucile', ic: 'u3_3', k: 'fucile', r: 11, da: 40, a: 70, ric: 5 }, laser: { nome: 'Laser', ic: 'u3_4', k: 'laser', r: 12, da: 70, a: 110, ric: 6 }, bomba: { nome: 'Bomba', ic: 'u3_5', k: 'granata', r: 8, da: 70, a: 130, ric: 20, area: 2.3 },
};
export const inMano = (p) => (p.arma && ARMI[p.arma]?.k ? ARMI[p.arma] : null);
export const cercato = (w, p, v) => (p.ric?.[v] || 0) > w.t;
export const bersagliabile = (w, p, o) => o !== p && !o.morto && !o.dentro && !o.nave && !o.perso && o.v !== SOLO && o.pa !== p.id && o.ma !== p.id && o.pd !== p.id && eta(w, o) >= 16;
// da soli si mira solo a chi ti minaccia; una persona tranquilla va scelta toccandola (w._.mirino)
export const minaccia = (p, o) => o.f?.k === 'giustizia' || (o.f?.k === 'razzia' && o.v !== p.v);
// a chi si sta mirando. dir: dove punta chi gioca (mouse, pollice, levetta); senza, prima chi minaccia, poi chi si è scelto, poi chi si ha davanti.
// solo: niente persone tranquille prese per caso (quando si tiene premuto)
export function mira(w, R, p, dir, solo) {
  if (p.int) return null;   const A = inMano(p); if (!A || p.pena) return null; const m = w._.mirino, k = dir || w._.verso || { x: p.dir || 1, y: 0 }; let b = null, bd = 1e9;
  const prova = (c, o, x) => { const dx = o.x - p.x, dy = o.y - p.y, d = Math.hypot(dx, dy); if (d > A.r) return; const av = dx * k.x + dy * k.y, la = Math.abs(dx * k.y - dy * k.x), linea = av > 0 && la < Math.max(1, av * (dir ? 0.36 : 0.5)); let s; if (dir) { if (!linea) return; s = la * 2.4 + d * 0.35 + (x < 0 ? -1.5 : 0); } else { if (x >= 0 && m !== o.id && (!linea || solo)) return; s = d + x + (linea ? 0 : 3) - (m === o.id ? 30 : 0); } if (s < bd) { bd = s; b = { c, o, d }; } };
  for (const o of w.strani || []) if (o.hp > 0 && o.k !== 'uovo' && !STRANI[o.k]?.etereo) prova('strano', o, -8); for (const o of w.bestie) if (!o.v && !o.morta && Math.abs(o.x - p.x) < A.r) prova('bestia', o, o.pr === p.id && o.prU ? -10 : R.specie[o.k]?.indole === 'predatore' ? -3 : 1);
  for (const o of w.gente) if (Math.abs(o.x - p.x) < A.r && (dir || o.id === m || minaccia(p, o)) && bersagliabile(w, p, o)) prova('gente', o, o.f?.k === 'giustizia' ? -9 : minaccia(p, o) ? -5 : 4);
  for (const o of w.pirati || []) if (o.hp > 0 && !o.mio && o.s !== 'tana') prova('pirata', o, -2); if (dir || m) for (const o of w.mezzi) if (Math.abs(o.x - p.x) < A.r && (dir || o.id === m) && o.v !== p.v && !o.chi && o.mio !== p.id && o.hp !== 0 && (R.mezzi[o.k]?.via === 'aria' ? o.tx !== null : R.mezzi[o.k]?.via === 'acqua' && w.terra[idx(o.x | 0, o.y | 0)] <= T.ACQUA)) prova('mezzo', o, 5); return b;
}
// si spara fermi, camminando, a cavallo, in barca, al timone e in volo
export function spara(w, R, p, dir, solo) {
  if (p.int) return Int.spara(w, R, p, dir);
  const A = inMano(p); if (!A || p.pena) return false; if (w.t < (p.pronta || 0)) return true; const v = w._.vil.get(p.v), g = p.guida && mezzoDi(w, p), aria = g && p.guida.t === 'aria', su = aria ? (tipo(R, g).quota || 3) * 0.8 : 0; let q = mira(w, R, p, dir, solo); if (solo && !dir && !q) return false; p.pronta = w.t + A.ric;
  if (aria && A.area) { q = null; for (const o of w.gente) if (bersagliabile(w, p, o)) { const d = dist(o.x, o.y, p.x, p.y); if (d < A.area && (!q || d < q.d)) q = { c: 'gente', o, d }; } } // dall'alto le bombe cadono sotto
  if (!p.guida && !p.barca && !w._.mano && !p.via) { p.f = { io: 1, k: 'caccia', id: 'spara' }; p.st = 'combatte'; p.att = 5; } p.dentro = 0; const k = dir || w._.verso || { x: p.dir || 1, y: 0 };
  if (!q) { p.tiro = w.t; if (Math.abs(k.x) > 0.1) p.dir = k.x < 0 ? -1 : 1; tiro(w, p, aria && A.area ? p.x : p.x + k.x * A.r * 0.85, aria && A.area ? p.y + 0.3 : p.y + k.y * A.r * 0.85, A.k, su); return true; } p.dir = q.o.x < p.x ? -1 : 1; const alto = q.c === 'mezzo' && R.mezzi[q.o.k]?.via === 'aria' ? R.mezzi[q.o.k].quota || 3 : 0; colpo(w, R, p, v, { c: q.c, su, alto }, q.o, A, Math.max(q.d, 1.7));
  if (A.area) for (const o of [...w.gente]) if (o !== q.o && bersagliabile(w, p, o) && dist(o.x, o.y, q.o.x, q.o.y) < A.area) colpo(w, R, p, v, { c: 'gente', muto: 1 }, o, A, Math.max(q.d, 1.7)); return true;
}
export function tiro(w, p, x, y, k, su = 0) { w.tiri = (w.tiri || []).filter((c) => w.t - c.t < 24); w.tiri.push({ x0: +p.x.toFixed(2), y0: +(p.y - su).toFixed(2), x: +x.toFixed(2), y: +y.toFixed(2), t: w.t, k }); }

// chi è stato colpito aveva una famiglia, un villaggio, degli amici
export function offesa(w, p, o, ucciso) {
  if (!(o.v > 0)) return; const v = w._.vil.get(o.v); if (!v) return; (p.ric ||= {})[o.v] = Math.max(p.ric[o.v] || 0, w.t + LUCE * (ucciso ? 2 : 0.6)); w.offerte = (w.offerte || []).filter((q) => q.v !== o.v); incolpa(w, p, o.v, ucciso ? 1 : 0.15, ucciso ? o : null); if (!ucciso) return; p.fama = Math.max(0, p.fama - 3); v.umore = Math.max(0, v.umore - 3);
  for (const q of abitanti(w, v)) if (q !== p) { const caro = q.pa === o.id || q.ma === o.id || q.pd === o.id || o.ma === q.id || o.pd === q.id; if (caro || dist(q.x, q.y, o.x, o.y) < 14) { q.leg[p.id] = lim((q.leg[p.id] || 0) - (caro ? 120 : 45), -100, 100); p.leg[q.id] = q.leg[p.id]; } }
  p.uccisi = (p.uccisi || 0) + 1; p.bio.push({ t: w.t, s: `uccide ${o.nome}` }); racconta(w, 'sfida', p.uccisi === 1 ? 2 : 1, `${p.nome} uccide ${o.nome}. A ${v.nome} lo sanno già tutti.`, o, p.id);
}
export function tickCaccia(w) {
  const p = guidato(w); if (!p?.ric) return; let vivo = false; for (const k in p.ric) {
    if (p.ric[k] <= w.t) { delete p.ric[k]; continue; } vivo = true; const v = w._.vil.get(+k); if (!v) continue; const g = abitanti(w, v), n = g.filter((o) => o.f?.k === 'giustizia').length, max = lim(2 + Math.floor((p.uccisi || 0) / 3), 2, 5);
    const l = g.filter((o) => o !== p && !o.morto && !o.nave && !o.barca && !o.perso && !['guerra', 'giustizia', 'razzia'].includes(o.f?.k) && o.pa !== p.id && eta(w, o) >= 16 && dist(o.x, o.y, p.x, p.y) < 24); if (n < max) for (const o of l.filter((o) => eta(w, o) < 62 && o.hp > 40 && (o.cor > 0.4 || o.f?.k === 'presidio')).sort((a, b) => (b.f?.k === 'presidio') - (a.f?.k === 'presidio') || dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y)).slice(0, max - n)) { o.dentro = 0; o.car = null; o.via = null; o.con = 0; o.att = 0; o.f = { k: 'giustizia' }; o.st = 'fermo'; emo(w, o, 'u_fiamma', 50); }
    for (const o of l) if (o.cor <= 0.4 && !o.dentro && o.f?.k !== 'fuggi' && dist(o.x, o.y, p.x, p.y) < 7 && prob(w, 0.5)) { const a = Math.atan2(o.y - p.y, o.x - p.x); o.st = 'fermo'; o.att = 0; o.con = 0; o.f = { k: 'fuggi' }; if (!vai(w, o, o.x + Math.cos(a) * 9, o.y + Math.sin(a) * 7)) o.f = null; }
  } if (!vivo) delete p.ric;
}
export function tickGiustizia(w, R, o, v) {
  const p = guidato(w), d = p ? dist(p.x, p.y, o.x, o.y) : 99; if (!p || !v || !cercato(w, p, v.id) || p.int || p.guida?.t === 'aria' || (p.nave && !(armaDi(v) && d < armaDi(v).r)) || d > (o.f.lungi > w.t ? 110 : 34) || o.hp <= 0) { o.f = null; o.via = null; o.st = 'fermo'; o.att = 10; return; } o.fame = Math.min(90, o.fame + 0.02);
  const A = armaDi(v), r = A ? A.r * 0.75 : 1.5; if (d > r) { if (!o.via || (w.t + o.id) % (d > 20 ? 60 : 12) === 0) { if (!vai(w, o, p.x, p.y)) { o.via = null; o.att = 0; return; } } o.st = 'fermo'; return muovi(w, R, o, v); }
  o.via = null; o.st = 'combatte'; o.dir = p.x < o.x ? -1 : 1; if (!o.f.pr) o.f.pr = w.t + 12; /* prima prende la mira */ if (w.t < o.f.pr) return; o.f.pr = w.t + (A ? 32 : 15) + (o.id % 7); let danno = rf(w, 5, 14) * (0.7 + abilita(o, 'combatti')); if (A && d > 1.6) { const c = prob(w, A.mira * 0.8); o.tiro = w.t; tiro(w, o, p.x + (c ? 0 : rf(w, -1, 1)), p.y + (c ? 0 : rf(w, -0.7, 0.7)), A.k); if (!c) return; danno = rf(w, A.da, A.a) * 0.45; } ferisci(w, R, p, danno, 'guerra');
}
