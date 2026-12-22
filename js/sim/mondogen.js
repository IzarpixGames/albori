// Nascita della terra: continenti, fiumi, clima, vegetazione, animali.
import { L, AREA, T, NOMI_TERRENO, rumore, rnd, rf, ri, prob, uno, lim, idx, dentro, dist, ANNO } from './base.js';

export const FORME = { continente: 'Il Continente', caso: 'A sorpresa', valle: 'Grande valle', isola: 'Isola', arcipelago: 'Terre spezzate' }; // per ora si nasce solo sul Continente: le altre restano per i mondi già fatti
export const CLIMI = { vario: 'Dal gelo al deserto', caso: 'A sorpresa', mite: 'Mite', gelido: 'Gelido', torrido: 'Torrido' };

export function creaTerra(w, forma, clima) {
  const g = { caso: w.semeTerra }; // il territorio dipende solo dal seme della terra: due mondi "gemelli" nascono identici
  const A = rumore(ri(g, 1, 1e9)), B = rumore(ri(g, 1, 1e9)), C = rumore(ri(g, 1, 1e9));
  if (forma === 'caso' || !FORME[forma]) forma = 'continente';
  if (forma === 'continente') clima = 'vario'; else if (clima === 'caso' || !CLIMI[clima]) clima = uno(g, ['mite', 'mite', 'gelido', 'torrido']);
  w.forma = forma; w.climaBase = clima;
  const alt = new Float32Array(L * L), terra = new Uint8Array(L * L), temp = new Float32Array(L * L), umido = new Float32Array(L * L);
  const sc = Math.sqrt(L / 128) ** 0.8; // nei mondi grandi le terre sono più ampie, non solo più numerose
  const nord = { mite: -9, gelido: -19, torrido: 6, vario: -8 }[clima], sud = { mite: 25, gelido: 13, torrido: 35, vario: 40 }[clima];
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const i = idx(x, y), nx = x / L - 0.5, ny = y / L - 0.5, r = Math.hypot(nx, ny) * 2;
    let h = A(x / (30 * sc), y / (30 * sc), 5) * 1.25 - 0.12;
    if (forma === 'continente') { const cx = Math.abs(nx) * 2, cy = Math.abs(ny) * 2, q = Math.pow(Math.pow(cx, 4) + Math.pow(cy, 4), 0.25); h += 0.27 - Math.pow(q, 6) * 0.7 + (B(x / (60 * sc) + 9, y / (60 * sc), 2) - 0.5) * 0.35; } // una grande terra quasi quadrata, con golfi e baie
    else if (forma === 'isola') h += 0.34 - r * r * 0.95; else if (forma === 'arcipelago') h = A(x / (19 * sc), y / (19 * sc), 5) * 1.5 - 0.27 + 0.1 - r * r * 0.32; else h += 0.2 - Math.pow(r, 5) * 0.55;
    const bordo = Math.min(x, y, L - 1 - x, L - 1 - y); if (bordo < 5) h -= (5 - bordo) * 0.12;
    alt[i] = h;
    temp[i] = nord + (sud - nord) * (y / L) + (C(x / (26 * sc) + 50, y / (26 * sc), 3) - 0.5) * 9 - Math.max(0, h - 0.62) * 34;
    umido[i] = B(x / (22 * sc), y / (22 * sc), 4);
  }
  const mare = forma === 'arcipelago' ? 0.44 : 0.4;
  for (let i = 0; i < L * L; i++) terra[i] = alt[i] < mare - 0.11 ? T.ABISSO : alt[i] < mare ? T.ACQUA : alt[i] > 0.92 ? T.VETTA : alt[i] > 0.82 ? T.MONTE : T.ERBA;
  // fiumi: dall'alto scendono fino al mare, con qualche guado
  const nf = Math.round((forma === 'arcipelago' ? 3 : 6) * AREA * 0.7);
  for (let k = 0, prove = 0; k < nf && prove < 300 * AREA; prove++) {
    let x = ri(g, 8, L - 9), y = ri(g, 8, L - 9); if (alt[idx(x, y)] < 0.72 || alt[idx(x, y)] > 0.9) continue;
    const via = [], visti = new Set(); let ok = false, dx = 0, dy = 0;
    for (let s = 0; s < 260 * Math.sqrt(AREA); s++) {
      const i = idx(x, y); if (terra[i] <= T.ACQUA) { ok = true; break; } via.push([x, y]); visti.add(i);
      let best = 1e9, bx = 0, by = 0;
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + ax, Y = y + ay; if (!dentro(X, Y) || visti.has(idx(X, Y))) continue; const v = alt[idx(X, Y)] + rnd(g) * 0.05 - (ax === dx && ay === dy ? 0.012 : 0); if (v < best) { best = v; bx = ax; by = ay; } }
      if (best > 1e8) break; dx = bx; dy = by; x += bx; y += by;
    }
    if (!ok || via.length < 16) continue; k++;
    const passo = ri(g, 10, 15);
    via.forEach(([a, b], n) => { const guado = n % passo < 2; for (const [ox, oy] of n > via.length * 0.45 ? [[0, 0], [1, 0], [0, 1]] : [[0, 0], [1, 0]]) { const X = a + ox, Y = b + oy; if (dentro(X, Y) && terra[idx(X, Y)] > T.ACQUA && terra[idx(X, Y)] < T.MONTE) terra[idx(X, Y)] = guado ? T.SABBIA : T.ACQUA; } });
  }
  const acqua = distanzaAcqua(terra);
  for (let i = 0; i < L * L; i++) {
    if (terra[i] !== T.ERBA) continue;
    const t = temp[i], u = umido[i] + (acqua[i] < 5 ? 0.08 : 0);
    if (acqua[i] <= 1 && alt[i] < mare + 0.035) terra[i] = t < -4 ? T.TUNDRA : T.SABBIA;
    else if (t < -7) terra[i] = T.NEVE; else if (t < 0.5) terra[i] = T.TUNDRA;
    else if (t > 21 && u < 0.45) terra[i] = T.DESERTO; else if (t > 17 && u < 0.52 || u < 0.34) terra[i] = T.SECCA;
    else if (u > 0.54) terra[i] = T.BOSCO;
  }
  w.terra = terra; w.temp = temp; w.usura = new Float32Array(L * L);
}

export function distanzaAcqua(terra) {
  const d = new Uint8Array(L * L).fill(255), q = []; for (let i = 0; i < L * L; i++) if (terra[i] <= T.ACQUA) { d[i] = 0; q.push(i); }
  for (let k = 0; k < q.length; k++) { const i = q[k], x = i % L, y = (i / L) | 0; if (d[i] > 40) continue; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (dentro(X, Y) && d[idx(X, Y)] > d[i] + 1) { d[idx(X, Y)] = d[i] + 1; q.push(idx(X, Y)); } } }
  return d;
}

export const calpestabile = (t) => t > T.ACQUA && t !== T.MONTE && t !== T.VETTA;

// zone collegate a piedi
export function zone(terra) {
  const z = new Int16Array(L * L), aree = [0]; let n = 0;
  for (let i = 0; i < L * L; i++) { if (z[i] || !calpestabile(terra[i])) continue; n++; let c = 0; const q = [i]; z[i] = n; while (q.length) { const j = q.pop(); c++; const x = j % L, y = (j / L) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (dentro(X, Y)) { const k = idx(X, Y); if (!z[k] && calpestabile(terra[k])) { z[k] = n; q.push(k); } } } } aree.push(c); }
  return { z, aree };
}

// Semina un tipo di nodo sulla mappa. Usata alla nascita del mondo e quando un aggiornamento porta qualcosa di nuovo.
export function seminaNodo(w, R, tipo, g, liberi) {
  const def = R.nodi[tipo], ge = def.genera; if (!ge) return 0;
  const ok = new Set((ge.dove || []).map((d) => NOMI_TERRENO[d])), acq = distanzaAcqua(w.terra), occ = liberi || occupati(w); let n = 0;
  const F = rumore(ri(g, 1, 1e9));
  const metti = (x, y, extra) => { const i = idx(x, y); if (occ[i]) return false; occ[i] = 1; w.nodi.push({ i: w.prossimo++, k: tipo, x, y, a: def.qta || 1, r: 0, ...extra }); n++; return true; };
  const buono = (x, y) => { const i = idx(x, y); return ok.has(w.terra[i]) && w.temp[i] >= ge.temp[0] && w.temp[i] <= ge.temp[1]; };
  if (ge.modo === 'vena') {
    for (let k = 0, p = 0, gr = Math.round(ge.gruppi * AREA * 0.8); k < gr && p < 900 * AREA; p++) {
      const x = ri(g, 6, L - 7), y = ri(g, 6, L - 7); if (!buono(x, y) || w.villaggi?.some((v) => Math.hypot(v.x - x, v.y - y) < 18) || (p < 500 && !vicinoMonte(w.terra, x, y, 5))) continue; k++;
      for (let j = 0, m = ri(g, 2, 5), q = 0; j < m && q < 30; q++) { const X = x + ri(g, -2, 2), Y = y + ri(g, -2, 2); if (dentro(X, Y) && buono(X, Y) && metti(X, Y)) j++; }
    }
    return n;
  }
  for (let y = 2; y < L - 2; y++) for (let x = 2; x < L - 2; x++) {
    const i = idx(x, y); if (!buono(x, y)) continue; let p = ge.freq;
    if (ge.modo === 'bosco') p *= w.terra[i] === T.BOSCO ? 1 : lim((F(x / 9, y / 9, 3) - 0.56) * 3, 0.03, 1);
    else if (ge.modo === 'riva') { if (acq[i] !== 1) continue; }
    else if (ge.modo === 'chiazze') p = F(x / 7, y / 7, 2) > 0.68 ? 0.34 : 0;
    else if (ge.modo === 'acqua') { const r = riva(w.terra, x, y); if (!r || !prob(g, p)) continue; metti(x, y, { sx: r[0], sy: r[1] }); continue; }
    if (ge.monti && vicinoMonte(w.terra, x, y, 2)) p = ge.monti;
    if (prob(g, p)) metti(x, y);
  }
  return n;
}
function vicinoMonte(t, x, y, r) { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (dentro(x + a, y + b) && t[idx(x + a, y + b)] >= T.MONTE && t[idx(x + a, y + b)] <= T.VETTA) return true; return false; }
function riva(t, x, y) { for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if (dentro(x + a, y + b) && calpestabile(t[idx(x + a, y + b)])) return [x + a, y + b]; return null; }
export function occupati(w) { const o = new Uint8Array(L * L); for (const n of w.nodi) o[idx(n.x, n.y)] = 1; for (const b of w.edifici || []) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) o[idx(x, y)] = 1; return o; }

export function popola(w, R) {
  const g = { caso: w.semeTerra ^ 0x5bd1e995 }, occ = new Uint8Array(L * L); w.nodi = [];
  const ordine = { vena: 0, riva: 1, chiazze: 2, acqua: 2, sparso: 3, bosco: 4 };
  for (const n of [...R.elNodi].filter((n) => n.genera).sort((a, b) => ordine[a.genera.modo] - ordine[b.genera.modo])) { seminaNodo(w, R, n.id, g, occ); w.noti.nodi[n.id] = 1; }
}

export function scegliPartenza(w, R) {
  const g = { caso: w.semeTerra ^ 0x1b873593 }, { z, aree } = zone(w.terra), acq = distanzaAcqua(w.terra), grande = aree.indexOf(Math.max(...aree)); let best = null, bp = -1e9;
  for (let k = 0; k < 500; k++) {
    const x = ri(g, 16, L - 17), y = ri(g, 16, L - 17), i = idx(x, y); if (z[i] !== grande || (w.terra[i] !== T.ERBA && k < 420)) continue;
    let al = 0, ci = 0, pi = 0, liberi = 0, mis = new Set();
    for (const n of w.nodi) { const d = Math.max(Math.abs(n.x - x), Math.abs(n.y - y)); if (d > 14) continue; const f = R.nodi[n.k]; mis.add(n.k); if (f.albero) al++; else if (f.da && Object.keys(f.da).some((r) => R.risorse[r].cibo) && !f.serve) ci++; else if (f.da?.pietra) pi++; }
    for (let b = -6; b <= 6; b++) for (let a = -6; a <= 6; a++) if (calpestabile(w.terra[idx(x + a, y + b)])) liberi++;
    const p = Math.min(al, 60) * 0.35 + Math.min(ci, 9) * 6 + Math.min(pi, 5) * 5 + mis.size * 3 + liberi * 0.25 - Math.abs(acq[i] - 7) * 1.5 - Math.abs(w.temp[i] - 12) * 1.2 + rnd(g) * 4;
    if (p > bp) { bp = p; best = { x, y }; }
  }
  return best || { x: L / 2, y: L / 2 };
}
