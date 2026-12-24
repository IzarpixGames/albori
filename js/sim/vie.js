// Le strade dentro i paesi: ogni porta trova la via più corta verso la piazza e le vie si uniscono fra loro. Niente monconi, niente case in mezzo.
// Da qui passano anche carri e auto, e qui le bestie non si fermano.
import { nelCampo } from './campi.js';
import { L, T, idx, dentro, dist, lim } from './base.js';
import { rotta, libera, percorso } from './strade.js';

const porta = (e) => idx(lim(Math.floor(e.x + e.w / 2), 1, L - 2), lim(e.y + e.h, 1, L - 2));
const aperto = (R, e) => { const d = R.edifici[e.k]; return d && (d.piano || d.svago); };
// i posti dove non si passa volentieri: orti e campi da gioco
export function vietati(w, R) { const m = w._; if (m.vieV === m.vers && m.vieta) return m.vieta; m.vieV = m.vers; const q = (m.vieta = new Uint8Array(L * L)); for (const e of w.edifici) if (aperto(R, e)) for (let y = e.y; y < e.y + e.h; y++) for (let x = e.x; x < e.x + e.w; x++) if (dentro(x, y)) q[idx(x, y)] = 1; return q; }
// dove una bestia di passaggio non ha niente da fare: strade, orti, campi da gioco, cemento
export function maiBestie(w, x, y) { x |= 0; y |= 0; if (!dentro(x, y)) return true; const i = idx(x, y), m = w._; return !!(w.strade?.[i] || m.vieta?.[i] || m.citta?.[i] === 2); }

export function stradeCitta(w, R, v, quante = 2) {
  if (!v.sa.lastricato && !v.sa.asfalto) return; w.strade ||= new Uint8Array(L * L); const S = w.strade, bl = w._.bl, no = vietati(w, R), liv = v.sa.asfalto ? 2 : 1, c = libera(bl, v.x + 1.5, v.y + 3); if (!c) return; const m = idx(c[0] | 0, c[1] | 0);
  const costo = (i) => (bl[i] || nelCampo(w, i % L, (i / L) | 0) || i % L < 2 || i % L > L - 3 ? 0 : S[i] ? 0.35 : no[i] ? 14 : w._.nodoA.has(i) ? 2 : 1), porte = new Set([m]); let via = false;
  const miei = w.edifici.filter((e) => e.v === v.id && e.fatto && !R.edifici[e.k]?.centro && !R.edifici[e.k]?.piano && dist(e.x, e.y, v.x, v.y) < 46).sort((a, b) => dist(a.x, a.y, v.x, v.y) - dist(b.x, b.y, v.x, v.y));
  for (const e of miei) porte.add(porta(e));
  for (const e of miei) { if (quante <= 0) break; const i = porta(e); if (S[i] || bl[i] || w.t < (e.sv || 0)) continue; quante--; const p = rotta(i, m, costo, true, 5000, 0.35); if (!p || p.length > 80) { e.sv = w.t + 5760 * 8; continue; } for (const j of p) { if (no[j]) continue; if (S[j] < liv) S[j] = liv; w.usura[j] = Math.max(w.usura[j], 12); if (w._.nodoA.has(j)) via = true; } }
  if (via) { w.nodi = w.nodi.filter((n) => !S[idx(n.x, n.y)] || n.sx !== undefined); w._.sporco = true; }
  // si rifà il fondo alle vie vecchie, e quelle che non portano da nessuna parte tornano prato
  const r = 40, x0 = Math.max(1, v.x - r), x1 = Math.min(L - 2, v.x + r), y0 = Math.max(1, v.y - r), y1 = Math.min(L - 2, v.y + r), C = w._.viaC;
  for (let giro = 0; giro < 3; giro++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = idx(x, y); if (!S[i]) continue; if (S[i] < liv && !C?.[i] && dist(x, y, v.x, v.y) < 26) S[i] = liv; if (C?.[i] || porte.has(i)) continue; const n = (S[i - 1] ? 1 : 0) + (S[i + 1] ? 1 : 0) + (S[i - L] ? 1 : 0) + (S[i + L] ? 1 : 0); if (n < 2 || bl[i]) S[i] = 0; }
}
// un carro o un'auto cerca prima le strade; attraversa un prato solo se deve, un orto mai per scelta
export function viaCarro(w, R, x0, y0, x1, y1) {
  const S = w.strade, bl = w._.bl, no = vietati(w, R); if (!S || dist(x0, y0, x1, y1) > 90) return percorso(bl, x0, y0, x1, y1);
  const p = rotta(idx(x0 | 0, y0 | 0), idx(x1 | 0, y1 | 0), (i) => (bl[i] ? 0 : S[i] ? 0.35 : no[i] ? 16 : w.usura[i] > 14 ? 1.1 : 1.8), true, 5000, 0.36); if (!p) return percorso(bl, x0, y0, x1, y1);
  const o = []; for (let k = 1; k < p.length; k++) if (k === p.length - 1 || p[k + 1] - p[k] !== p[k] - p[k - 1]) o.push(p[k] % L + 0.5, ((p[k] / L) | 0) + 0.5); return o.length ? o : [x1, y1];
}
