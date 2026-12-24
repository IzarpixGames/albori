// Movimento: linea retta quando si può, A* quando c'è di mezzo un ostacolo.
import { L, L_MAX, T, idx, dentro } from './base.js';
import { calpestabile } from './mondogen.js';

const G = new Float32Array(L_MAX * L_MAX), DA = new Int32Array(L_MAX * L_MAX), TIM = new Int32Array(L_MAX * L_MAX), CH = new Int32Array(L_MAX * L_MAX); let timbro = 0;
const hF = new Float32Array(L_MAX * L_MAX * 4), hI = new Int32Array(L_MAX * L_MAX * 4); let hn = 0;
function push(f, i) { let k = hn++; while (k > 0) { const p = (k - 1) >> 1; if (hF[p] <= f) break; hF[k] = hF[p]; hI[k] = hI[p]; k = p; } hF[k] = f; hI[k] = i; }
function pop() { const r = hI[0], f = hF[--hn], i = hI[hn]; let k = 0; for (;;) { let c = k * 2 + 1; if (c >= hn) break; if (c + 1 < hn && hF[c + 1] < hF[c]) c++; if (hF[c] >= f) break; hF[k] = hF[c]; hI[k] = hI[c]; k = c; } hF[k] = f; hI[k] = i; return r; }

const BASE = new WeakMap();
export function mappaBlocchi(w, R) {
  let q = BASE.get(w.terra); if (!q) { q = new Uint8Array(L * L); for (let i = 0; i < L * L; i++) q[i] = calpestabile(w.terra[i]) ? 0 : 1; if (w.polo) for (let i = 0; i < w.polo * L; i++) if (w.terra[i] > 1) q[i] = 1; /* la calotta è chiusa a tutti */ if (w._?.zona) BASE.set(w.terra, q); } // la terra non cambia più dopo la nascita: si conta una volta
  const b = q.slice();
  for (const e of w.edifici) { const d = R.edifici[e.k]; if (!d || d.piano || d.centro || d.aperto) continue; for (let y = e.y; y < e.y + e.h; y++) for (let x = e.x; x < e.x + e.w; x++) b[idx(x, y)] = 1; }
  return b;
}
export function linea(bl, x0, y0, x1, y1) {
  const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 0.45), i0 = idx(x0 | 0, y0 | 0);
  for (let k = 1; k <= n; k++) { const i = idx((x0 + (x1 - x0) * k / n) | 0, (y0 + (y1 - y0) * k / n) | 0); if (bl[i] && i !== i0) return false; }
  return true;
}
// l'asfalto è delle macchine: chi si ferma a giocare o a chiacchierare si sposta sul bordo. w.strade 2 = asfalto
export function alMargine(w, x, y) {
  const S = w.strade; if (!S || !dentro(x | 0, y | 0) || S[idx(x | 0, y | 0)] !== 2) return [x, y];
  for (let r = 1; r < 6; r++) for (let k = 0; k < 8; k++) { const X = (x | 0) + DX[k] * r, Y = (y | 0) + DY[k] * r; if (dentro(X, Y) && S[idx(X, Y)] !== 2 && !w._.bl[idx(X, Y)] && w.terra[idx(X, Y)] > T.ACQUA) return [X + x % 1, Y + y % 1]; } return [x, y];
}
const DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1];
export function percorso(bl, x0, y0, x1, y1) { // restituisce [x,y,x,y,...] oppure null
  if (!dentro(x1 | 0, y1 | 0) || !dentro(x0 | 0, y0 | 0)) return null;
  if (linea(bl, x0, y0, x1, y1)) return [x1, y1];
  const s = idx(x0 | 0, y0 | 0), m = idx(x1 | 0, y1 | 0), mx = x1 | 0, my = y1 | 0; if (bl[m] || s === m) return s === m ? [x1, y1] : null; if (mx > 0 && my > 0 && mx < L - 1 && my < L - 1 && bl[m - 1] && bl[m + 1] && bl[m - L] && bl[m + L]) return null; // chiuso da tutti i lati
  timbro++; hn = 0; G[s] = 0; DA[s] = -1; TIM[s] = timbro; push(0, s); let giri = 0, ok = false; const tetto = 500 + Math.hypot(x1 - x0, y1 - y0) * 70;
  while (hn > 0 && giri++ < tetto) {
    const i = pop(); if (i === m) { ok = true; break; } if (CH[i] === timbro) { giri--; continue; } CH[i] = timbro; const x = i % L, y = (i / L) | 0, gi = G[i];
    for (let k = 0; k < 8; k++) {
      const X = x + DX[k], Y = y + DY[k]; if (X < 0 || Y < 0 || X >= L || Y >= L) continue; const j = Y * L + X; if (bl[j] || CH[j] === timbro) continue;
      if (k > 3 && (bl[y * L + X] || bl[Y * L + x])) continue; const g = gi + (k > 3 ? 1.414 : 1); if (TIM[j] === timbro && G[j] <= g) continue;
      TIM[j] = timbro; G[j] = g; DA[j] = i; const ex = X - mx, ey = Y - my; push(g + Math.sqrt(ex * ex + ey * ey) * 1.7, j);
    }
  }
  if (!ok) return null;
  const v = []; for (let i = m; i !== -1; i = DA[i]) v.push(i); v.reverse();
  const out = []; let cx = x0, cy = y0, k = 1;
  while (k < v.length) { let j = Math.min(v.length - 1, k + 14); while (j > k && !linea(bl, cx, cy, v[j] % L + 0.5, ((v[j] / L) | 0) + 0.5)) j--; cx = v[j] % L + 0.5; cy = ((v[j] / L) | 0) + 0.5; out.push(cx, cy); k = j + 1; }
  out.push(x1, y1); return out;
}

// Rotta con i costi, per strade e navi: costo(i) dice quanto pesa una casella (0 = non si passa). Restituisce le caselle, dalla partenza all'arrivo.
export function rotta(s, m, costo, quattro, tetto = 60000, minimo = 0.5) {
  if (s === m) return [s]; timbro++; hn = 0; G[s] = 0; DA[s] = -1; TIM[s] = timbro; push(0, s); let giri = 0, ok = false; const mx = m % L, my = (m / L) | 0, nk = quattro ? 4 : 8;
  while (hn > 0 && giri++ < tetto) {
    const i = pop(); if (i === m) { ok = true; break; } if (CH[i] === timbro) { giri--; continue; } CH[i] = timbro; const x = i % L, y = (i / L) | 0, gi = G[i];
    for (let k = 0; k < nk; k++) {
      const X = x + DX[k], Y = y + DY[k]; if (X < 0 || Y < 0 || X >= L || Y >= L) continue; const j = Y * L + X; if (CH[j] === timbro) continue; const c = costo(j); if (!c) continue;
      if (k > 3 && (!costo(y * L + X) || !costo(Y * L + x))) continue; const g = gi + c * (k > 3 ? 1.414 : 1); if (TIM[j] === timbro && G[j] <= g) continue;
      TIM[j] = timbro; G[j] = g; DA[j] = i; push(g + Math.hypot(X - mx, Y - my) * minimo, j);
    }
  }
  if (!ok) return null; const v = []; for (let i = m; i !== -1; i = DA[i]) v.push(i); return v.reverse();
}
// toglie i passi inutili da una rotta: restano solo i punti dove si gira
export function sfoltisci(bl, v) { const out = []; let cx = v[0] % L + 0.5, cy = ((v[0] / L) | 0) + 0.5, k = 1; while (k < v.length) { let j = Math.min(v.length - 1, k + 16); while (j > k && !linea(bl, cx, cy, v[j] % L + 0.5, ((v[j] / L) | 0) + 0.5)) j--; cx = v[j] % L + 0.5; cy = ((v[j] / L) | 0) + 0.5; out.push(cx, cy); k = j + 1; } return out; }

export function libera(bl, x, y) { for (let r = 1; r < 9; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const X = (x | 0) + a, Y = (y | 0) + b; if (dentro(X, Y) && !bl[idx(X, Y)]) return [X + 0.5, Y + 0.5]; } return null; }
