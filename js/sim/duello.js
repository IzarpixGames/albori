// Il volo visto dalla cabina: assetto, mitragliatrici, missili, caccia militari che si alzano se fai danni.
// Il modello di volo e l'indole degli inseguitori vengono da Space Race 3D (Izarpix, licenza MIT), adattati a un mondo con una terra sotto.
// Tutto sta in w._.vd, memoria di lavoro: { h quota, an verso, be beccheggio, ro rollio, v velocità, gas, tu turbo, mis, col colpi, cac caccia, cad chi precipita, sc scoppi, ev suoni }
// x va a est, y a sud, h in alto; le misure sono in caselle e secondi.
import { L, T, idx, lim, rf, rnd, dist } from './base.js';
import { mezzoDi, tipo, scendiDa } from './compagni.js'; import { bersagliabile, offesa, cercato } from './armi.js'; import { incolpa } from './bando.js'; import { ferisci, muore } from './favilli.js'; import { racconta } from './cronaca.js'; import { INGOMBRI } from './ingombri.js'; import { nelCampo, pista } from './campi.js'; import { panico } from './panico.js'; import { STRANI } from './strani.js'; import { colpoMezzo } from './giocatore.js';

export const TETTO = 27, MISSILI = 4;
const ACUTO = 0.85, giro = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
export const rotore = (q) => /elicottero|ae_12|ae_13|disco/.test(q?.k || '');
export const cabina = (w, R, p) => { if (p?.guida?.t !== 'aria') return null; const q = mezzoDi(w, p); return q && q.k !== 'mongolfiera' ? q : null; }; // la mongolfiera si guarda ancora da fuori
export const dirDi = (o) => [Math.cos(o.an) * Math.cos(o.be), Math.sin(o.an) * Math.cos(o.be), Math.sin(o.be)];

// quanto è alta la terra: la usano il volo e il disegno, e deve essere la stessa
export function rilievo(w) {
  if (w._.ril?.length === L * L) return w._.ril; const a = new Float32Array(L * L), b = new Float32Array(L * L); for (let i = 0; i < L * L; i++) { const t = w.terra[i]; a[i] = t <= T.ACQUA ? -0.35 : t === T.VETTA ? 8.5 : t === T.MONTE ? 4.6 : t === T.SABBIA ? 0.12 : 0.3; }
  for (let n = 0; n < 2; n++) { const s = n ? b : a, d = n ? a : b; for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { let m = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) m += s[lim(y + j, 0, L - 1) * L + lim(x + i, 0, L - 1)]; d[y * L + x] = m / 9; } } return (w._.ril = a);
}
export function suolo(w, x, y) { const r = rilievo(w), X = lim(x - 0.5, 0, L - 1.01), Y = lim(y - 0.5, 0, L - 1.01), i = X | 0, j = Y | 0, u = X - i, v = Y - j, k = j * L + i; return Math.max(0, (r[k] * (1 - u) + r[k + 1] * u) * (1 - v) + (r[k + L] * (1 - u) + r[k + L + 1] * u) * v); }
// la quota vera di chi vola per conto suo: a terra zero, in rotta la sua
export function quotaDi(w, R, q) { const d = R.mezzi[q.k], m = 3 + (d?.quota || 3) * 1.7 + (q.id % 5) * 0.5; if (q.tx === null) return 0; if (!q.vp?.length) return m * Math.min(1, Math.hypot(q.tx - q.x, q.ty - q.y) / 14); const [x, y, k] = q.vp[0]; return Math.max(0, m * Math.max(k > 0.5 ? 0.9 : k, Math.min(0.9, Math.hypot(x - q.x, y - q.y) / 26) * (k > 0 || q.vp.length === 1 ? 1 : 0))); }

const massima = (R, q) => { const d = tipo(R, q); return rotore(q) ? 11 : lim(9 + (d.passo || 0.5) * 14, 14, 21); };
export function decolla(w, R, p) { const q = cabina(w, R, p); if (!q) return null; const aTerra = q.h === 0 || q.h === undefined && !(q.corre > w.t - 400); const pi = aTerra && !rotore(q) && nelCampo(w, p.x, p.y, 1); if (pi) { const r = pista(pi), d = L / 2 > p.x ? 1 : -1; p.x = q.x = d > 0 ? r.x0 + 0.5 : r.x1 - 0.5; p.y = q.y = r.y; q.an = d > 0 ? 0 : Math.PI; } /* si parte dalla pista */ const g = suolo(w, p.x, p.y); q.hp ??= 100; return (w._.vd = { q: q.id, h: aTerra ? g + 0.7 : Math.max(g + 3, q.h || 6), an: (q.an ?? (q.dir < 0 ? Math.PI : 0)), be: 0, ro: 0, va: 0, vb: 0, v: aTerra ? 1.5 : massima(R, q) * 0.7, gas: 0.6, tu: 100, mis: MISSILI, ric: 0, pr: 0, mira: 0, bers: null, su: aTerra ? 2.2 : 0, rit: null, col: [], cac: [], cad: [], sc: [], ev: [], ond: 5, n: 2, hp0: q.hp, tempo: 0 }); }
export const mezzoVolo = (w) => w._.vd || null;

// chi si può colpire in cielo: x, y, h, e che cosa è
export function bersagli(w, R, p, V) {
  const l = V.cac.map((c) => ({ c: 'caccia', o: c, x: c.x, y: c.y, h: c.h, r: 1.25, vx: c.vx, vy: c.vy, vh: c.vh }));
  for (const q of w.mezzi) if (q.id !== V.q && q.tx !== null && R.mezzi[q.k]?.via === 'aria' && q.mio !== p.id && Math.abs(q.x - p.x) < 90 && Math.abs(q.y - p.y) < 90) { const h = quotaDi(w, R, q), s = dove(V, q, h); if (h > 1) l.push({ c: 'mezzo', o: q, x: s.x, y: s.y, h: s.h, r: 1.6, vx: s.vx, vy: s.vy, vh: 0 }); }
  for (const o of w.strani || []) if (o.hp > 0 && (STRANI[o.k]?.drago || STRANI[o.k]?.galla || STRANI[o.k]?.vola)) l.push({ c: 'strano', o, x: o.x, y: o.y, h: suolo(w, o.x, o.y) + 5, r: 1.9, vx: 0, vy: 0, vh: 0 });
  return l;
}
// chi vola nel motore fa otto passi al secondo: qui la sua posizione scorre liscia
function dove(V, q, h) { const S = (V.lis ||= new Map()); let s = S.get(q.id); if (!s) S.set(q.id, (s = { x: q.x, y: q.y, h, vx: 0, vy: 0 })); s.tx = q.x; s.ty = q.y; s.th = h; return s; }
function scorri(V, dt) { if (!V.lis) return; for (const [k, s] of V.lis) { if (dist(s.x, s.y, s.tx, s.ty) > 12) { V.lis.delete(k); continue; } const f = 1 - Math.exp(-dt * 5), x = s.x, y = s.y; s.x += (s.tx - s.x) * f; s.y += (s.ty - s.y) * f; s.h += (s.th - s.h) * f; const g = 1 - Math.exp(-dt * 4); s.vx += ((s.x - x) / dt - s.vx) * g; s.vy += ((s.y - y) / dt - s.vy) * g; } }

const scoppio = (V, x, y, h, k = 1) => { V.sc.push({ x, y, h, k, t: 0 }); V.ev.push({ n: k > 0.6 ? 'scoppio' : 'impatto', x, y, h, k }); };
function precipita(V, x, y, h, an, v, k, dopo) { V.cad.push({ x, y, h, an, be: -0.3, ro: 0, v, k, t: 0, dopo }); scoppio(V, x, y, h, 1); }
const nemico = (w, p, v, n) => { if (!(v > 0) || v === p.v) return; incolpa(w, p, v, n); (p.ric ||= {})[v] = Math.max(p.ric[v] || 0, w.t + 640); };

function colpito(w, R, p, V, b, danno) {
  const o = b.o; V.toc = 1; if (b.c === 'caccia') { o.hp -= danno; if (o.hp > 0) return; V.cac = V.cac.filter((c) => c !== o); V.abb = (V.abb || 0) + 1; V.segno = 1; precipita(V, o.x, o.y, o.h, o.an, o.v, 'caccia'); p.caccia = (p.caccia || 0) + 1; p.fama += 1; if (p.caccia === 1 || p.caccia % 5 === 0) p.bio.push({ t: w.t, s: p.caccia === 1 ? 'abbatte un caccia' : `ha abbattuto ${p.caccia} caccia` }); return; }
  if (b.c === 'strano') { o.hp -= danno * 3; o.ira = p.id; return; }
  o.hp = (o.hp ?? 60) - danno; o.colpita = w.t; nemico(w, p, o.v, 0.05); if (o.hp > 0) return; const v = w._.vil.get(o.v), d = tipo(R, o); w.mezzi = w.mezzi.filter((q) => q !== o); w._.sporco = true; for (const z of w.villaggi) if (z.av?.os === o.id) delete z.av.os; V.segno = 1; precipita(V, b.x, b.y, b.h, Math.atan2(b.vy, b.vx), 9, o.k); if (v && o.v !== p.v) { incolpa(w, p, o.v, 0.8); racconta(w, 'sfida', 2, `${p.nome} abbatte ${d.sesso === 'f' ? "un'" : 'un '}${d.nome} di ${v.nome}. Tutti guardano il cielo.`, { x: b.x, y: b.y }, p.id); }
}
// quello che cade a terra fa danni a chi sta sotto; il tuo popolo e i ragazzi non si toccano
function aTerra(w, R, p, x, y, r, da, casa) {
  for (const o of [...w.gente]) if (o.v !== p.v && bersagliabile(w, p, o) && dist(o.x, o.y, x, y) < r) { ferisci(w, R, o, da, 'scoppio'); offesa(w, p, o, o.hp <= 0 && !o.immortale); if (o.hp <= 0 && !o.morto) muore(w, R, o, 'scoppio'); }
  for (const e of w.edifici) if (e.fatto && e.v !== p.v && e.hp > 0 && !R.edifici[e.k].piano && !R.edifici[e.k].centro && x > e.x - r * 0.6 && x < e.x + e.w + r * 0.6 && y > e.y - 1 - r * 0.5 && y < e.y + e.h + r * 0.4) { e.hp -= casa * (R.edifici[e.k].meraviglia ? 0.4 : 1); nemico(w, p, e.v, casa > 5 ? 0.2 : 0.02); }
  for (const q of [...w.mezzi]) if (q.id !== p.guida?.id && q.v !== p.v && q.hp !== 0 && !q.chi && R.mezzi[q.k] && (R.mezzi[q.k].via !== 'aria' || q.tx === null) && dist(q.x, q.y, x, y) < r + 0.7) { if (R.mezzi[q.k].via === 'acqua') { colpoMezzo(w, R, p, null, q, da * 0.6); continue; } q.hp = (q.hp ?? 60) - da * 0.6; q.colpita = w.t; nemico(w, p, q.v, 0.05); if (q.hp <= 0) { w.mezzi = w.mezzi.filter((z) => z !== q || (z.gente || []).length); q.hp = Math.max(1, q.hp); } }
  for (const c of w.pirati || []) if (c.hp > 0 && !c.mio && dist(c.x, c.y, x, y) < r + 1.4) c.hp -= da * 0.5;
  if ((w._.panU || 0) <= w.t || (w._.panU || 0) > w.t + 20) { w._.panU = w.t + 8; panico(w, x, y, 9, 'u_teschio', p); }
}

// ---- un istante di volo. c: { x, y (su positivo), gas, turbo, freno, fuoco, missile } ----
export function volo(w, R, p, dt, c) {
  const V = w._.vd, q = cabina(w, R, p); if (!V || !q || V.q !== q.id) return decolla(w, R, p); dt = Math.min(dt, 0.05); V.tempo += dt; const M = massima(R, q), eli = rotore(q), g = suolo(w, p.x, p.y), k = 1 - Math.exp(-9 * dt); let x = lim(c.x || 0, -1, 1), y = lim(c.y || 0, -1, 1);
  if (V.su > 0) { V.su -= dt; y = Math.max(y, eli ? 0.8 : 0.45); } if (V.rit) return rientro(w, R, p, V, q, M, dt, c);
  // ai bordi del mondo il muso torna da solo verso terra
  const bordo = Math.min(p.x, p.y, L - p.x, L - p.y); if (bordo < 14) { const d = giro(Math.atan2(L / 2 - p.y, L / 2 - p.x) - V.an); if (Math.abs(d) > 0.5) x = lim(x * (bordo / 14) + Math.sign(d) * (1 - bordo / 14) * 1.6, -1, 1); }
  // si comanda la direzione, non la spinta: la levetta dice quanto salire e quanto girare, lasciandola l'aereo torna dritto da solo
  const lento = c.freno ? 1.35 : 1; V.va += (x * (eli ? 1.55 : 1.2) * lento - V.va) * (1 - Math.exp(-(Math.abs(x) < 0.05 ? 7 : 4.5) * dt)); V.an = giro(V.an + V.va * dt);
  const [ax, ay] = [Math.cos(V.an), Math.sin(V.an)], avanti = Math.max(g, suolo(w, p.x + ax * V.v * 0.7, p.y + ay * V.v * 0.7), suolo(w, p.x + ax * V.v * 1.5, p.y + ay * V.v * 1.5)), aria = V.h - avanti; // la terra che arriva: vicino al suolo il muso si rialza da solo
  if (eli) { let vb = y * 5.5; if (V.su <= 0 && aria < 2.6) vb = Math.max(vb, (2 - aria) * 3); V.vb += (vb - V.vb) * k; V.be += (-0.1 * (V.v / M) - V.be) * k * 0.4; }
  else { let be = y * ACUTO; if (aria < 6) be = Math.max(be, lim((2.4 - aria) * 0.22, -0.32, 0.6)); if (V.h > TETTO - 4) be = Math.min(be, (TETTO - V.h) * 0.12); V.be += (lim(be, -ACUTO, ACUTO) - V.be) * (1 - Math.exp(-dt * (Math.abs(y) < 0.05 ? 2.6 : 3.4) * lento)); }
  V.ro += (V.va * (eli ? 0.12 : 0.38) - V.ro) * (1 - Math.exp(-6 * dt)); if (c.gas) V.gas = lim(V.gas + c.gas * dt * 0.9, 0, 1);
  V.boost = !!c.turbo && V.tu > 2; V.tu = lim(V.tu + (V.boost ? -26 : 15) * dt, 0, 100); const min = eli ? 0 : 0.36, vuole = M * (V.boost ? 1.75 : c.freno ? (eli ? 0 : 0.36) : min + (1 - min) * V.gas); V.v += (vuole - V.v) * (1 - Math.exp(-dt * (V.boost ? 2.2 : V.su > 0 ? 2 : 1.3)));
  const [dx, dy, dh] = dirDi(V), vh = eli ? V.vb : V.v * dh; p.x = lim(p.x + dx * V.v * dt, 1.5, L - 2.5); p.y = lim(p.y + dy * V.v * dt, 1.5, L - 2.5);
  V.h += vh * dt; if (V.h > TETTO) V.h = TETTO; { const m = g + (V.su > 0 ? 0.6 : 1.1); if (V.h < m) { V.h = m; if (!eli) V.be = Math.max(V.be, 0.06); } } V.basso = aria < 1.6 && V.su <= 0; // si può sfiorare la terra, mai rompersi contro
  return resto(w, R, p, V, q, dt, c);
}
function resto(w, R, p, V, q, dt, c) {
  const [dx, dy] = dirDi(V); q.x = p.x; q.y = p.y; q.dir = p.dir = dx < 0 ? -1 : 1; q.h = Math.round(V.h * 10) / 10; q.an = Math.round(V.an * 100) / 100; q.corre = w.t; w._.verso = { x: dx, y: dy };
  scorri(V, dt); const B = bersagli(w, R, p, V); punta(V, p, B, dt); armi(w, R, p, V, B, dt, c); proiettili(w, R, p, V, q, B, dt); inseguono(w, R, p, V, q, dt);
  for (const s of V.sc) s.t += dt; V.sc = V.sc.filter((s) => s.t < 1.4); for (const o of V.cad) { o.t += dt; o.be = Math.max(-1.2, o.be - dt * 0.7); o.ro += dt * 5; const [a, b, z] = dirDi(o); o.x = lim(o.x + a * o.v * dt, 1, L - 2); o.y = lim(o.y + b * o.v * dt, 1, L - 2); o.h += z * (o.v + o.t * 9) * dt; if (o.h < suolo(w, o.x, o.y) + 0.2) { o.via = 1; scoppio(V, o.x, o.y, o.h + 0.4, 1.5); aTerra(w, R, p, o.x, o.y, 1.6, 34, 14); } } V.cad = V.cad.filter((o) => !o.via);
  return true;
}
// ---- atterrare: si chiede, e l'aereo ci va da solo. Prima le piste, poi un prato libero; gli elicotteri scendono dove trovano posto ----
const sgombra = (w, x, y) => x > 3 && y > 3 && x < L - 4 && y < L - 4 && w.terra[idx(x, y)] > T.ACQUA && w.terra[idx(x, y)] !== T.MONTE && w.terra[idx(x, y)] !== T.VETTA && !w._.bl[idx(x, y)] && !w._.nodoA?.has(idx(x, y));
const striscia = (w, x, y, n) => { for (let i = -1; i <= n; i++) if (!sgombra(w, x + i, y) || !sgombra(w, x + i, y + 1)) return false; return true; };
export function posto(w, p, V, eli) { // { x, y: dove si tocca terra, d: verso, l: quanto è lunga, no: nome }
  let b = null, bd = 150; if (!eli) for (const v of w.villaggi) { if (!v.av) continue; const r = pista(v.av), d = dist((r.x0 + r.x1) / 2, r.y, p.x, p.y); if (d < bd) { bd = d; const e = p.x < (r.x0 + r.x1) / 2 ? 1 : -1; b = { x: e > 0 ? r.x0 + 1 : r.x1 - 1, y: r.y, d: e, l: r.x1 - r.x0 - 3, no: v.nome, pi: 1 }; } }
  if (b && bd < 90) return b; const n = eli ? 1 : 9, fx = p.x + Math.cos(V.an) * (eli ? 4 : 12), fy = p.y + Math.sin(V.an) * (eli ? 4 : 12);
  for (let r = 0; r < 130; r += r < 24 ? 1.5 : 4) for (let k = 0, m = Math.max(1, Math.round(r * 1.6)); k < m; k++) { const a = V.an + k / m * 6.283, x = Math.round(fx + Math.cos(a) * r), y = Math.round(fy + Math.sin(a) * r); if (!striscia(w, x, y, n)) continue; const e = p.x < x + n / 2 ? 1 : -1; if (b && r > bd * 0.8) return b; return { x: eli ? x + 0.5 : e > 0 ? x : x + n - 1, y: y + 0.5, d: e, l: n - 1, no: '' }; }
  return b;
}
// la via per scendere: una curva morbida dal muso di adesso fino all'imbocco, poi la frenata
function traccia(w, p, V, b, eli) { const l = dist(p.x, p.y, b.x, b.y), dietro = (b.x - p.x) * b.d < 9, x1 = b.x - b.d * (eli ? 0 : 11), k = Math.max(eli ? 3 : 16, l * 0.9); return { b, s: 0, f: 0, pt: eli ? [[p.x, p.y], [b.x, b.y]] : [[p.x, p.y], [lim(x1, 4, L - 5), b.y], [b.x, b.y]], t0: [Math.cos(V.an) * k, Math.sin(V.an) * k], h0: V.h, k, dietro, eli, l }; }
export const scende = (w, p, R) => {
  const V = w._.vd; if (!V) return true; if (V.rit) { if (!V.rit.f) V.rit = null; return true; } if (V.su > 0) return true; const q = R && cabina(w, R, p), eli = rotore(q), b = posto(w, p, V, eli); if (!b) return 'atterra'; V.rit = traccia(w, p, V, b, eli); return true;
};
function rientro(w, R, p, V, q, M, dt, c) {
  const r = V.rit, b = r.b, g0 = suolo(w, b.x, b.y) + 0.55, x0 = p.x, y0 = p.y, h0 = V.h; r.t = (r.t || 0) + dt; V.boost = false; V.basso = false; V.tu = lim(V.tu + 15 * dt, 0, 100);
  if (!r.f && r.t > 0.7 && (Math.abs(c.x || 0) > 0.75 || Math.abs(c.y || 0) > 0.75)) { V.rit = null; V.be = lim(V.be, -0.3, 0.3); return true; } // muovendo forte la levetta si riprendono i comandi
  if (r.eli) { const d = dist(p.x, p.y, b.x, b.y), v = Math.min(M, d * 1.6 + 0.4), a = Math.atan2(b.y - p.y, b.x - p.x); if (d > 0.15) { V.v += (v - V.v) * (1 - Math.exp(-3 * dt)); const s = Math.min(d, V.v * dt); p.x += Math.cos(a) * s; p.y += Math.sin(a) * s; if (d > 2) V.an = giro(V.an + lim(giro(a - V.an) * 3, -1.8, 1.8) * dt); } else V.v = 0; const alto = d > 6 ? Math.max(g0 + 5, suolo(w, p.x, p.y) + 4) : g0 + Math.max(0, d - 0.4) * 0.8; V.h += lim((alto - V.h) * 2, -5, 5) * dt; V.be *= Math.exp(-dt * 3); V.ro *= Math.exp(-dt * 3); if (d < 0.4 && V.h < g0 + 0.12) r.f += dt; if (r.f > 0.5) return fermo(w, R, p, V, q); }
  else if (!r.f) { // curva di Hermite in due tratti
    const [A, B, C] = r.pt, uno = r.s < 1, u = uno ? r.s : r.s - 1, kB = Math.min(r.k, 26), m0 = uno ? r.t0 : [b.d * kB, 0], m1 = uno ? [b.d * kB, 0] : [b.d * 11, 0], P0 = uno ? A : B, P1 = uno ? B : C, P = (t) => { const a = t * t * (3 - 2 * t), h = t * (1 - t) * (1 - t), e = t * t * (t - 1); return [P0[0] + (P1[0] - P0[0]) * a + m0[0] * h + m1[0] * e, P0[1] + (P1[1] - P0[1]) * a + m0[1] * h + m1[1] * e]; };
    const e = 0.004, svelto = (t) => { const q1 = P(Math.min(1, t + e)), q0 = P(Math.min(1, t + e) - e); return Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) / e; }, va = uno ? M * (r.l > 50 ? 1 : 0.72) : Math.max(5, M * 0.5); V.v += (va - V.v) * (1 - Math.exp(-1.6 * dt)); { let s = u; for (let i = 0; i < 6; i++) s += V.v * dt / 6 / Math.max(3, svelto(s)); r.s += Math.min(0.08, s - u); } const n = P(uno ? Math.min(1, r.s) : Math.min(1, r.s - 1)); p.x = lim(n[0], 1.5, L - 2.5); p.y = lim(n[1], 1.5, L - 2.5);
    const a = Math.atan2(p.y - y0, p.x - x0), da = Math.hypot(p.x - x0, p.y - y0) > 1e-4 ? giro(a - V.an) : 0; V.an = giro(V.an + lim(da * (1 - Math.exp(-9 * dt)), -2.4 * dt, 2.4 * dt)); V.ro += (lim(da / Math.max(dt, 0.004) * 0.3, -0.6, 0.6) - V.ro) * (1 - Math.exp(-4 * dt));
    const f = Math.min(1, r.s), z = f * f * (3 - 2 * f), alto = r.s < 1 ? Math.max(r.h0 + (g0 + 3.4 - r.h0) * z, suolo(w, p.x, p.y) + 1.6) : g0 + 3.4 * (1 - Math.min(1, r.s - 1)) ** 1.5; V.h += (alto - V.h) * (1 - Math.exp(-5 * dt)); if (r.s >= 2) { r.f = 0.001; V.h = g0; V.ev.push({ n: 'impatto', k: 0.35 }); }
  } else { r.f += dt; const fre = Math.max(0.6, b.l / 2.2); V.v = Math.max(0, V.v - Math.max(5, V.v * V.v / (2 * Math.max(3, b.l * 0.8))) * dt); p.x += b.d * V.v * dt; p.y = b.y; V.h += (suolo(w, p.x, p.y) + 0.55 - V.h) * (1 - Math.exp(-8 * dt)); V.an = giro(V.an + giro((b.d > 0 ? 0 : Math.PI) - V.an) * (1 - Math.exp(-5 * dt))); V.ro *= Math.exp(-dt * 6); if (V.v < 0.3 || r.f > fre + 3) return fermo(w, R, p, V, q); }
  if (!r.eli) V.be += (lim(Math.atan2(V.h - h0, Math.max(0.01, Math.hypot(p.x - x0, p.y - y0))), -0.35, 0.35) * (r.f ? 0 : 1) - V.be) * (1 - Math.exp(-4 * dt)); r.m = r.f ? 0 : dist(p.x, p.y, b.x, b.y); return resto(w, R, p, V, q, dt, { ...c, fuoco: 0, missile: 0 });
}
function fermo(w, R, p, V, q) { chiudi(w, p, q, V); const r = scendiDa(w, R, p, 1); w._.vd = null; return r; }
function chiudi(w, p, q, V) { q.h = 0; q.an = Math.round(V.an * 100) / 100; if (q.hp !== undefined) q.hp = Math.max(20, q.hp); }

// il bersaglio agganciato: quello più vicino al centro del muso
function punta(V, p, B, dt) {
  const d = dirDi(V); let b = null, bs = 0.32; for (const o of B) { const x = o.x - p.x, y = o.y - p.y, h = o.h - V.h, l = Math.hypot(x, y, h); if (l > 58 || l < 1) continue; const a = Math.acos(lim((x * d[0] + y * d[1] + h * d[2]) / l, -1, 1)), s = a * (o.c === 'caccia' ? 0.75 : 1) - (V.bers?.o === o.o ? 0.06 : 0); if (s < bs) { bs = s; b = { ...o, l, a }; } }
  if (b && V.bers?.o === b.o) V.mira = Math.min(1, V.mira + dt / 0.9); else V.mira = 0; V.bers = b;
}
// dove sparare perché il colpo e il bersaglio si incontrino
export function anticipo(V, p, b, vel) { const t = b.l / vel; return [b.x + b.vx * t - p.x, b.y + b.vy * t - p.y, b.h + b.vh * t - V.h]; }
function armi(w, R, p, V, B, dt, c) {
  V.pr -= dt; if (V.mis < MISSILI) { V.ric += dt; if (V.ric > 7) { V.ric = 0; V.mis++; } } if (V.rit || V.su > 1) return; const d = dirDi(V), lx = -Math.sin(V.an), ly = Math.cos(V.an);
  if (c.fuoco && V.pr <= 0) { V.pr = 0.085; V.lato = -(V.lato || 1); let u = d; const b = V.bers; if (b) { const q = anticipo(V, p, b, 70 + V.v), l = Math.hypot(...q), a = Math.acos(lim((q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / l, -1, 1)); if (a < 0.16) { const f = lim(1.25 - a / 0.16, 0, 0.92); u = d.map((n, i) => n + (q[i] / l - n) * f); } } const s = () => rf(w, -0.006, 0.006), v = 70 + V.v; V.col.push({ x: p.x + lx * 0.5 * V.lato + d[0], y: p.y + ly * 0.5 * V.lato + d[1], h: V.h - 0.18, vx: (u[0] + s()) * v, vy: (u[1] + s()) * v, vh: (u[2] + s()) * v, t: 1, mio: 1 }); V.ev.push({ n: 'mitra', k: 0.7 }); }
  if (c.missile && V.mis > 0 && !(V.mpr > V.tempo)) { V.mpr = V.tempo + 0.7; V.mis--; const v = 30 + V.v; V.col.push({ x: p.x + d[0] * 1.2, y: p.y + d[1] * 1.2, h: V.h - 0.45, vx: d[0] * v, vy: d[1] * v, vh: d[2] * v, v, t: 3.6, mio: 1, mis: 1, b: V.mira >= 1 ? V.bers.o : null }); V.ev.push({ n: 'razzo', k: 1 }); }
}
const vicino = (a, b, dt, r) => { const n = 3; for (let i = 0; i <= n; i++) { const f = i / n * dt; if (Math.hypot(a.x - a.vx * f - b.x, a.y - a.vy * f - b.y, a.h - a.vh * f - b.h) < r) return true; } return false; };
// le facciate e le persone in piedi fermano i colpi prima della terra
function parete(w, R, p, V, c, g, dt) {
  for (let i = 0; i < 4; i++) { const f = i / 4 * dt, x = c.x - c.vx * f, y = c.y - c.vy * f, h = c.h - c.vh * f - g; if (h < 1.5) for (const o of w.gente) if (Math.abs(o.x - x) < 0.6 && Math.abs(o.y - y) < 0.6 && bersagliabile(w, p, o)) { c.x = o.x; c.y = o.y; return true; }
    for (const e of w.edifici) if (x > e.x - 0.4 && x < e.x + e.w + 0.4 && y < e.y + e.h && y > e.y + e.h - 1.5 && e.fatto && !R.edifici[e.k].piano && h < Math.max(1.5, (INGOMBRI[e.k]?.[1] || 3.5) - 0.4)) { c.x = x; c.y = y; c.h = h + g; return true; } } return false;
}
function proiettili(w, R, p, V, q, B, dt) {
  const io = { x: p.x, y: p.y, h: V.h }; for (const c of V.col) {
    c.t -= dt; if (c.mis && c.b) { const b = B.find((o) => o.o === c.b); if (!b) c.b = null; else { const x = b.x - c.x, y = b.y - c.y, h = b.h - c.h, l = Math.hypot(x, y, h) || 1, f = 1 - Math.exp(-dt * 7), s = Math.min(62, (c.v += dt * 20)); c.vx += (x / l * s - c.vx) * f; c.vy += (y / l * s - c.vy) * f; c.vh += (h / l * s - c.vh) * f; } }
    c.x += c.vx * dt; c.y += c.vy * dt; c.h += c.vh * dt; if (c.mis) c.fu = (c.fu || 0) + 1; if (c.t <= 0) { if (c.mis) scoppio(V, c.x, c.y, c.h, 0.7); continue; }
    if (!c.mio) { if (vicino(c, io, dt, 0.85)) { c.t = 0; ferito(w, R, p, V, q, 7, c); } }
    else { let b = B.find((o) => o.o.hp !== 0 && !o.via && vicino(c, o, dt, o.r + (c.mis ? 0.8 : 0))); if (b) { c.t = 0; scoppio(V, c.x, c.y, c.h, c.mis ? 1.1 : 0.3); colpito(w, R, p, V, b, c.mis ? 55 : 7); if (!(b.o.hp > 0)) b.via = 1; continue; } }
    const g = suolo(w, c.x, c.y); if (c.t > 0 && (c.h < g + 0.1 || c.mio && c.h < g + 9 && parete(w, R, p, V, c, g, dt))) { c.t = 0; const x = lim(c.x, 1, L - 2), y = lim(c.y, 1, L - 2); scoppio(V, x, y, Math.max(g + 0.2, c.h), c.mis ? 1.4 : 0.22); if (c.mio) c.mis ? aTerra(w, R, p, x, y, 2.3, 80, 34) : aTerra(w, R, p, x, y, 0.75, 13, 1.3); }
  } V.col = V.col.filter((c) => c.t > 0);
}
function ferito(w, R, p, V, q, danno, c) {
  if (V.rit?.f || V.su > 1) return; q.hp = (q.hp ?? 100) - danno; V.male = 1; if (c) V.da = Math.atan2(-c.vy, -c.vx); V.ev.push({ n: 'impatto', k: 1 }); if (q.hp > 0) return;
  precipita(V, p.x, p.y, V.h, V.an, V.v, q.k); w.mezzi = w.mezzi.filter((z) => z !== q); w._.sporco = true; p.guida = null; p.nave = 0; const n = w._.bl; let t = null; for (let r = 0; r < 90 && !t; r += 1.5) for (let k = 0; k < 14 && !t; k++) { const x = lim(p.x + Math.cos(k * 0.449) * r, 2, L - 3), y = lim(p.y + Math.sin(k * 0.449) * r, 2, L - 3), i = idx(x | 0, y | 0); if (w.terra[i] > T.ACQUA && !n[i]) t = [x, y]; } if (t) [p.x, p.y] = t; w._.vd = null; w._.para = { t: w.t }; p.hp = Math.max(Math.min(p.hp, 12), p.hp - 22); p.urto = w.t; p.bio.push({ t: w.t, s: "si lancia da un aereo in fiamme" }); (w._.voci ||= []).push({ s: "L'aereo è perduto. Il paracadute si apre.", k: 'morte' });
}

// ---- i militari ----
// dopo i primi danni passano pochi secondi, poi arrivano; più ne butti giù, più ne tornano. Se atterri o scappi abbastanza a lungo smettono.
function inseguono(w, R, p, V, q, dt) {
  const ce = Object.keys(p.ric || {}).map(Number).filter((k) => cercato(w, p, k)).map((k) => w._.vil.get(k)).filter((v) => v && (v.era >= 5 || v.sec >= 18) && !v.al);
  if (ce.length && !V.cac.length) { V.ond -= dt; if (!V.detto && V.ond < 4) { V.detto = 1; V.ev.push({ n: 'allarme' }); (w._.voci ||= []).push({ s: 'Caccia militari in arrivo.', k: 'guerra' }); } if (V.ond <= 0) { const v = ce.sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y))[0], n = Math.min(4, V.n + (V.abb > 5 ? 1 : 0)); V.n = Math.min(4, V.n + 1); V.ond = 15; V.detto = 0; let a = Math.atan2(v.y - p.y, v.x - p.x); const d = lim(dist(v.x, v.y, p.x, p.y), 34, 62); if (Math.abs(giro(a - V.an)) > 2.2) a += rf(w, -0.6, 0.6); for (let i = 0; i < n; i++) { const x = lim(p.x + Math.cos(a) * d + rf(w, -5, 5), 3, L - 4), y = lim(p.y + Math.sin(a) * d + rf(w, -5, 5), 3, L - 4); V.cac.push({ id: ++V.nc || (V.nc = 1), v0: v.id, x, y, h: suolo(w, x, y) + rf(w, 5, 12), an: Math.atan2(p.y - y, p.x - x), be: 0, ro: 0, v: 12, vx: 0, vy: 0, vh: 0, hp: 34, fu: 1.5 + rnd(w) * 1.5, te: 0, via: 0, f: rnd(w) * 9, col: v.colore }); } } } else if (!ce.length) { V.ond = Math.max(V.ond, 5); V.detto = 0; for (const c of V.cac) c.torna = 1; }
  const M = massima(R, q); for (const c of V.cac) {
    const tx = c.torna ? c.x * 2 - p.x : p.x, ty = c.torna ? c.y * 2 - p.y : p.y, dx = tx - c.x, dy = ty - c.y, dh = V.h - c.h, l = Math.hypot(dx, dy, dh); if (l > 150 || c.torna && l > 70) { c.fine = 1; continue; } c.f += dt;
    if (l < 6 && !(c.via > 0)) { c.via = 1.3 + rnd(w) * 0.9; c.la = rnd(w) < 0.5 ? -1 : 1; } if (c.via > 0) c.via -= dt; const vo = c.via > 0 ? c.an + c.la * 0.9 : Math.atan2(dy, dx) + Math.sin(c.f * 0.9) * 0.1, a = giro(vo - c.an), rit = lim(a * 2.2, -1.25, 1.25); c.an = giro(c.an + rit * dt); c.ro += (rit * 0.75 - c.ro) * (1 - Math.exp(-5 * dt));
    let be = c.via > 0 ? 0.35 : lim(Math.atan2(dh, Math.hypot(dx, dy)), -0.8, 0.8); const g = suolo(w, c.x, c.y); if (c.h < g + 2.4) be = Math.max(be, 0.4); c.be += (be - c.be) * (1 - Math.exp(-2.2 * dt)); const vu = l > 30 ? M * 1.35 : c.via > 0 ? M * 1.05 : M * 0.92; c.v += (vu - c.v) * (1 - Math.exp(-dt)); for (const o of V.cac) if (o !== c) { const s = Math.hypot(o.x - c.x, o.y - c.y, o.h - c.h); if (s < 3 && s > 0.01) { c.x += (c.x - o.x) / s * dt * 3; c.y += (c.y - o.y) / s * dt * 3; } }
    const u = dirDi(c); c.vx = u[0] * c.v; c.vy = u[1] * c.v; c.vh = u[2] * c.v; c.x = lim(c.x + c.vx * dt, 1, L - 2); c.y = lim(c.y + c.vy * dt, 1, L - 2); c.h = Math.max(g + 1, c.h + c.vh * dt);
    // prima si accende la luce rossa, poi parte la raffica: c'è il tempo di scartare
    const allinea = (dx * u[0] + dy * u[1] + dh * u[2]) / l; c.te = Math.max(0, (c.te || 0) - dt * 0.5); if (c.raf > 0) { c.sp = (c.sp || 0) - dt; if (c.sp <= 0) { c.sp = 0.13; c.raf--; const t = l / 46, D = dirDi(V), er = 0.03 + Math.abs(V.va) * 0.022, e = () => rf(w, -er, er), n = [dx + D[0] * V.v * t * 0.8, dy + D[1] * V.v * t * 0.8, dh + (rotore(q) ? V.vb : D[2] * V.v) * t * 0.8], m = Math.hypot(...n); V.col.push({ x: c.x + u[0], y: c.y + u[1], h: c.h, vx: (n[0] / m + e()) * 46, vy: (n[1] / m + e()) * 46, vh: (n[2] / m + e()) * 46, t: 1, mio: 0 }); V.ev.push({ n: 'fucile', x: c.x, y: c.y, k: 0.5 }); } continue; }
    if (allinea > 0.9 && l < 34 && !(c.via > 0) && !c.torna && !(V.su > 0)) { c.fu -= dt; if (c.fu < 0.6) c.te = 1 - Math.max(0, c.fu) / 0.6; if (c.fu <= 0) { c.raf = 5; c.sp = 0; c.fu = 1.3 + rnd(w) * 1.3; } } else c.fu = Math.max(c.fu, 0.7);
  } V.cac = V.cac.filter((c) => !c.fine);
}
