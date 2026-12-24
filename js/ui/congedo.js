// Chi se ne va e chi resta: corpi composti con un fiore, bestie abbattute, barelle, carri, ambulanze, lapidi. E le città al tempo della peste.
import { eta, GIORNO, STAGIONE, idx } from '../sim/base.js'; import { inPeste } from '../sim/peste.js'; import { scheggia } from './meteore.js';
const M = Math, lim = (v, a, b) => (v < a ? a : v > b ? b : v), H = (n) => { n = M.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = M.imul(n ^ (n >>> 12), 0x297a2d39); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; };
const riga = (era) => (era < 1 ? 0 : era < 4 ? 1 : era < 6 ? 2 : 3);
const nomeCorpo = (D, w, c) => (c.t === 'b' ? (D.a['bm_' + c.k] ? 'bm_' + c.k : null) : `pq_${riga(c.pg || 0)}_${(c.e < 14 ? 4 : c.e > 58 ? 2 : 0) + (c.s === 'f' ? 1 : 0)}`);
function mosche(g, x, y, s, t, id) { const u = M.max(1, M.round(1.4 * s)); g.fillStyle = '#2a1540'; for (let i = 0; i < 3; i++) g.fillRect(x + M.sin(t * 5.1 + i * 2 + id) * 11 * s, y - 14 * s + M.cos(t * 6.3 + i * 3) * 6 * s, u, u); }
// chi cade resta steso com'era vestito: il volo di uno scoppio o il crollo, poi fermo a terra
function steso(D, w, R, c, X, Y, s, t) {
  if (!c.p_) Object.defineProperty(c, 'p_', { value: { ...c.q, cor: 0.5, leg: {} }, enumerable: false }); const p = c.p_, n = D.spGente(w, R, p), A = D.a[n]; if (!A) return false;
  const e = w.t - c.da + D.quota(w), dur = GIORNO * 5, g = D.g, k = lim(e / (c.o ? 6 : 3.5), 0, 1), f = 1 - (1 - k) ** 2, x = X(c.o ? c.o[0] + (c.x - c.o[0]) * f : c.x), y = Y(c.o ? c.o[1] + (c.y - c.o[1]) * f : c.y) + 3 * s, u = s * 0.8, z = c.e < 12 ? 0.85 : 1, su = c.o ? M.sin(k * M.PI) * 30 * s : 0, a = c.dir * (c.o ? M.PI * 0.5 + (1 - k) * -2.4 : dolce_(k) * M.PI * 0.5), al = lim((dur - e) / GIORNO, 0.15, 1);
  if (D.opz.sangue && k === 1 && w.t - c.da < GIORNO * 3) { const r = lim((e - 5) / 26, 0, 1); if (r > 0) { g.globalAlpha = 0.6 * al; g.fillStyle = '#7d1f35'; D.ell(x - c.dir * 5 * s, y + s, 17 * s * r, 5.5 * s * r); g.fillStyle = '#a82c40'; D.ell(x - c.dir * 5 * s, y + 0.4 * s, 11 * s * r, 3.4 * s * r); } }
  g.globalAlpha = 0.24 * al; g.fillStyle = '#2a1540'; D.ell(x, y + 1.5 * s, (10 + 9 * k) * s, 4 * s); g.globalAlpha = al; g.save(); g.translate(x - c.dir * A[3] * u * 0.42 * M.sin(M.min(1.57, M.abs(a))), y - su - A[2] * u * 0.26 * k); g.rotate(a); D.sp(n, 0, 0, u, c.dir > 0, z); g.restore(); g.globalAlpha = 1;
  if (e > GIORNO && s > 0.4) D.sp('pc_21', x + 20 * s, y + 3 * s, s, 0, 0.5); return true;
}
const dolce_ = (k) => k * k * (3 - 2 * k);
export function corpo(D, w, R, c, X, Y, s, t) {
  if (c.q && c.t === 'p' && steso(D, w, R, c, X, Y, s, t)) return;
  const x = X(c.x), y = Y(c.y) + 5 * s, g = D.g, e = w.t - c.da, k = c.t === 'b' ? c.g || 1 : 0.86, dur = c.t === 'p' ? GIORNO * 5 : GIORNO * 3; g.globalAlpha = lim((dur - e) / GIORNO, 0.15, 1); const n = nomeCorpo(D, w, c), cade = lim(e / 5, 0, 1);
  if (n && D.a[n]) { const A = D.a[n]; g.fillStyle = '#2a1540'; const al = g.globalAlpha; g.globalAlpha = 0.26 * al; D.ell(x, y, A[2] * 0.46 * k * s, A[2] * 0.12 * k * s); g.globalAlpha = al; g.save(); g.translate(x, y); if (cade < 1) { g.rotate((1 - cade) * -1.1 * c.dir); g.scale(1, 1 + (1 - cade) * 0.2); } D.sp(n, 0, 0, s, c.dir < 0, k); g.restore(); }
  else { const q = R.specie[c.k]?.sprite; if (q && D.a[q]) { g.save(); g.translate(x, y - D.a[q][3] * 0.3 * s); g.rotate(M.PI); D.sp(q, 0, D.a[q][3] * 0.5 * s, s, c.dir < 0, k); g.restore(); } }
  g.globalAlpha = 1; if (c.t === 'b' && e > GIORNO * 0.7 && s > 0.5) mosche(g, x, y, s, t, c.id); if (c.t === 'p' && e > GIORNO && s > 0.4) D.sp('pc_21', x + 20 * s, y + 3 * s, s, 0, 0.5);
}
// chi porta qualcuno o qualcosa. Ritorna true se ha disegnato anche la persona
export function porta(D, w, p, v, q, X, Y, s, t) {
  const c = p.tra; if (!c) return false; const g = D.g, x = X(q.x), y = Y(q.y), era = v?.era || 0, mv = q.m > 0.3, dir = mv && M.abs(q.vx) > 0.02 ? (q.vx < 0 ? -1 : 1) : p.dir || 1, f = mv && M.sin(q.w * 7) > 0 ? 1 : 0;
  if (c.t === 'b') { const n = nomeCorpo(D, w, c); if (!n || !D.a[n]) return false; const A = D.a[n], k = M.min(1, 62 / A[2]), bx = x - dir * (A[2] * k * 0.5 + 16) * s, su = mv ? M.abs(M.sin(q.w * 7)) * s : 0; g.strokeStyle = '#7a5236'; g.lineWidth = M.max(1, 1.8 * s); g.beginPath(); g.moveTo(x - dir * 4 * s, y - 20 * s); g.lineTo(bx + dir * A[2] * k * 0.4 * s, y - 5 * s); g.stroke(); D.piedi(bx, y + s, A[2] * k * 0.45 * s, 0.24); D.sp(n, bx, y - su, s, dir < 0, k); return false; } // la trascina con una corda
  let n; const auto = era >= 5; if (c.t === 'f') n = auto ? (era === 5 && D.a.me_ambulanza_a ? 'me_ambulanza_a' : 'me_ambulanza') : era < 2 ? 'pc_' + (4 + f) : 'pc_' + f; else n = era < 2 ? 'pc_' + (4 + f) : era < 4 ? 'pc_' + f : era < 5 ? 'pc_7' : era < 6 ? 'pc_8' : 'pc_9';
  const A = D.a[n]; if (!A) return false; const ruote = !/^pc_[0-5]$/.test(n), bb = mv ? M.abs(M.sin(t * (ruote ? 17 : 8))) * (ruote ? 0.8 : 1.4) * s : 0, k = ruote ? 1.18 : 1.02; D.piedi(x, y + s, A[2] * 0.42 * k * s, 0.3); D.sp(n, x, y - bb, s, n.startsWith('me_') ? dir > 0 : dir < 0, k);
  if (c.t === 'f' && auto) { const l = M.floor(t * 5) % 2, bx = x + dir * 2 * s, by = y - A[3] * k * s; g.fillStyle = l ? '#7fd0ff' : '#ff5a4a'; g.fillRect(bx - 4 * s, by - 3 * s - bb, 8 * s, 4 * s); D.luci.push([q.x, q.y - A[3] / 32, 4, l ? '#7fd0ff' : '#ff6a5a']); } else if (era >= 4 && c.t === 'p' && M.random() < 0.02 && s > 0.5) scheggia(D, { x: q.x - dir * 1.2, y: q.y, h: 0.8, vx: -dir * 0.4, vh: 0.3, g: 1.2, z: 2.6, d: 1.2, col: '#fff1dc' });
  if (auto && mv && M.random() < 0.08 && s > 0.4) D.fumo(q.x - dir * 1.3, q.y - 0.1, 0.3); D.cand.push([x, y - 20 * s, 26 * s, 'p', p]); return true;
}
// la pietra di chi non c'è più, con i gusti del suo tempo
export function pietra(D, w, v, i, x, y, s) { const era = v.era || 0, l = era < 2 ? [12, 12, 14] : era < 4 ? [12, 13, 14, 13] : era < 6 ? [14, 13, 15, 17, 12] : [16, 16, 17, 15, 13], n = 'pc_' + l[M.floor(H(v.id * 31 + i * 7) * l.length)]; if (!D.a[n]) return false; const g = D.g; g.globalAlpha = 0.25; g.fillStyle = '#2a1540'; D.ell(x, y, 9 * s, 3 * s); g.globalAlpha = 1; D.sp(n, x, y + 2 * s, s, H(i * 3) > 0.5, 0.62 + H(i + v.id) * 0.1); return true; }

// ---- la peste: roghi d'erbe, porte segnate, campane, bandiere gialle, topi ----
let cW = null, cT = -1, cC = [];
export function pesteCose(D, w) { // cosa c'è in giro, rifatto ogni tanto
  if (!inPeste(w)) return []; const k = M.floor(w.t / 240); if (cW === w && cT === k) return cC; cW = w; cT = k; cC = [];
  for (const v of w.villaggi) { const g = w._.pop.get(v.id) || [], n = g.filter((p) => p.nera).length; if (!n || v.al) continue; const l = ['falo', 'carro', 'bandiera', 'transenna', 'campana', 'erbe', 'pozzo', 'letto', 'candele', 'falo', 'letto', 'transenna'].slice(0, 4 + M.min(8, n)); let q = 0; for (let i = 0; i < 90 && q < l.length; i++) { const a = H(v.id * 97 + i * 13) * 6.28, r = 3 + H(v.id * 7 + i * 29) * 9, x = v.x + 1 + M.cos(a) * r, y = v.y + 1 + M.sin(a) * r * 0.75, j = idx(x | 0, y | 0); if (w.terra[j] < 2 || w._.bl[j] || w.strade?.[j] || w._.occ?.[j] || cC.some((o) => M.abs(o.x - x) < 1.6 && M.abs(o.y - y) < 1.2)) continue; cC.push({ x, y, n: l[q++], id: v.id * 100 + i }); }
    for (const e of w.edifici) if (e.v === v.id && e.fatto && w._.R?.edifici[e.k]?.letti && H(e.id * 3 + 1) < M.min(0.5, n / 14)) cC.push({ x: e.x + e.w / 2 + 0.75, y: e.y + e.h + 0.02, n: 'bandierina', id: e.id }); for (let i = 0; i < M.min(9, 3 + n); i++) cC.push({ x: v.x + 1 + (H(v.id + i * 5) - 0.5) * 14, y: v.y + 1 + (H(v.id + i * 9) - 0.5) * 10, n: 'topo', id: v.id * 7 + i }); }
  return cC;
}
export function pesteCosa(D, w, o, X, Y, s, t) {
  const g = D.g; if (o.n === 'topo') { const f = t * (0.35 + H(o.id) * 0.3) + H(o.id * 3) * 9, u = f % 1, giro = M.floor(f), corre = u < 0.45, k = corre ? u / 0.45 : 1, P = (i) => [o.x + (H(o.id * 11 + i * 17) - 0.5) * 5, o.y + (H(o.id * 5 + i * 23) - 0.5) * 3], [a, b] = P(giro), [c, d] = P(giro + 1), x = a + (c - a) * k, y = b + (d - b) * k; if (w._.bl[idx(x | 0, y | 0)]) return; D.sp('pn_topo_' + (corre ? M.floor(t * 14) % 2 : 0), X(x), Y(y), s, c < a, 0.9); return; }
  const x = X(o.x), y = Y(o.y); if (o.n === 'bandierina') { D.sp('pn_bandiera', x, y, s, 0, 0.6); return; } g.globalAlpha = 0.25; g.fillStyle = '#2a1540'; D.ell(x, y, 15 * s, 5 * s); g.globalAlpha = 1; if (o.n === 'campana') { D.sp('pn_campana', x, y, s, 0, 1); return; } D.sp('pn_' + o.n, x, y, s, H(o.id) > 0.5, 0.95 + (o.n === 'falo' ? M.sin(t * 9 + o.id) * 0.02 : 0));
  if (o.n === 'falo') { D.luci.push([o.x, o.y - 0.5, 4.5 + M.sin(t * 8 + o.id) * 0.4, '#ff9d4a']); if (M.random() < 0.07) D.fumo(o.x, o.y - 1.1, 0.9, 0); if (M.random() < 0.2 && s > 0.35) scheggia(D, { x: o.x, y: o.y, h: 0.8, vx: (M.random() - 0.5), vh: 1.5, g: -0.4, z: 2.2, d: 0.9, col: '#ffb02e', fuoco: 1, cala: 1 }); } else if (o.n === 'candele') D.luci.push([o.x, o.y - 0.5, 2.2, '#ffc477']);
}
export { inPeste, eta, STAGIONE };
