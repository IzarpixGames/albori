// Come si vedono fuoco, cenere, crepe del terremoto, acqua alta e trombe d'aria. Solo disegno: la simulazione è in sim/cielo.js.
import { L, ANNO } from '../sim/base.js';

const hash = (n) => { n = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); n ^= n >>> 13; n = Math.imul(n, 0xc2b2ae35); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

// sul terreno, sotto tutto il resto
export function suolo(d, w, vede, X, Y, s, C, t) {
  const g = d.g;
  // terra bruciata: nera subito, poi grigia, poi l'erba se la riprende; qualche brace resta accesa per un po'
  if (w.cenere?.length) for (const c of w.cenere) {
    if (!vede(c[0], c[1])) continue; const k = 1 - (w.t - c[2]) / (ANNO * 1.5); if (k <= 0) continue; const h = hash(c[0] * 977 + c[1] * 13);
    g.globalAlpha = 0.6 * Math.min(1, k * 1.6); g.fillStyle = k > 0.85 ? '#251b22' : k > 0.5 ? '#3d3236' : '#5a4e48'; d.ell(X(c[0] + 0.5), Y(c[1] + 0.6), (0.66 + h * 0.22) * C, (0.44 + h * 0.12) * C);
    if (s > 0.5 && h > 0.35) { g.fillStyle = '#8e8086'; g.globalAlpha = 0.45 * k; g.fillRect(Math.round(X(c[0] + 0.2 + h * 0.5)), Math.round(Y(c[1] + 0.4 + h * 0.3)), Math.max(1, 2 * s), Math.max(1, s)); }
    if (k > 0.9 && h > 0.45) { g.fillStyle = '#ff6a2a'; g.globalAlpha = Math.max(0, (k - 0.9) * 10 * (0.55 + 0.45 * Math.sin(t * 3 + h * 9))); g.fillRect(Math.round(X(c[0] + 0.3 + h * 0.4)), Math.round(Y(c[1] + 0.5)), Math.max(1, 2 * s), Math.max(1, 2 * s)); }
  }
  // le crepe del terremoto: spaccature a zigzag che col tempo si richiudono
  if (w.crepe?.length) for (const c of w.crepe) {
    const k = 1 - (w.t - c[4]) / (ANNO * 2); if (k <= 0 || !vede(c[0], c[1], 8)) continue; let u = c[5] | 1; const r = () => (u = (u * 16807) % 2147483647) / 2147483647;
    let x = c[0], y = c[1], a = c[2]; const n = Math.max(3, Math.round(c[3] * 2)), pt = [[x, y]]; for (let i = 0; i < n; i++) { a += (r() - 0.5) * 1.1; x += Math.cos(a) * 0.5; y += Math.sin(a) * 0.5; pt.push([x, y]); }
    for (const [col, lw, al] of [['#6a5560', 3.4, 0.35], ['#170f18', 1.8, 0.8]]) { g.globalAlpha = al * Math.min(1, k * 2); g.strokeStyle = col; g.lineWidth = Math.max(1, lw * s); g.beginPath(); pt.forEach(([px, py], i) => (i ? g.lineTo(X(px), Y(py)) : g.moveTo(X(px), Y(py)))); g.stroke(); }
  }
  // acqua alta: sale in fretta, resta, poi si ritira lasciando fango
  if (w.piene?.length) for (const q of w.piene) {
    const e = (w.t - q.da) / Math.max(1, q.fine - q.da), a = Math.min(1, e * 6, (1 - e) * 3.3); if (a <= 0) continue;
    for (const i of q.c) { const x = i % L, y = (i / L) | 0; if (!vede(x, y)) continue; const h = hash(i * 31);
      g.globalAlpha = (e > 0.75 ? 0.5 : 0.66) * a; g.fillStyle = e > 0.75 ? '#5d4a3a' : h > 0.5 ? '#3b6c96' : '#3a6890'; g.fillRect(Math.floor(X(x)), Math.floor(Y(y)), Math.ceil(C) + 1, Math.ceil(C) + 1);
      if (s > 0.45 && e < 0.75 && hash(i * 7 + Math.floor(t * 1.6 + h * 5)) > 0.86) { g.globalAlpha = 0.55 * a; g.fillStyle = '#c4e6f2'; g.fillRect(Math.round(X(x + h * 0.6)), Math.round(Y(y + 0.3 + h * 0.4)), Math.max(2, 6 * s), Math.max(1, s)); } }
  }
  g.globalAlpha = 1;
}

// il fuoco: brace a terra, tre o quattro lingue che crescono e poi calano, scintille e fumo scuro che va col vento
export function fuoco(d, w, f, X, Y, s, t) {
  const g = d.g, x = X(f.x + 0.5), y = Y(f.y + 0.95), vita = f.n / (f.m || 26), forza = Math.max(0.15, Math.min(1, (1 - vita) * 4 + 0.35, vita * 3 + 0.2)), alto = f.a ? 1.55 : 1, h = hash(f.x * 131 + f.y);
  g.globalAlpha = 0.5 * forza; g.fillStyle = '#ff4a1a'; d.ell(x, y - 2 * s, 14 * s, 5 * s); g.globalAlpha = 0.4 * forza; g.fillStyle = '#ffd27a'; d.ell(x, y - 2 * s, 7 * s, 2.5 * s); g.globalAlpha = 1;
  const fu = d.a.fu_g_0; if (fu) { // lingue disegnate, sei fotogrammi: una grande dietro, due più basse davanti, ognuna col suo tempo
    const q = (r, v, u) => `fu_${r}_${Math.floor(t * v + h * 6 + u) % 6}`, k = forza; if (f.a) { d.sp(q('g', 9, 0), x, y - 10 * s, s, h > 0.5, 0.95 * k); d.sp(q('m', 11, 3), x - 13 * s, y - 2 * s, s, 0, 0.85 * k); d.sp(q('m', 10, 1), x + 13 * s, y, s, 1, 0.8 * k); } else { d.sp(q(h > 0.45 ? 'm' : 'p', 10, 0), x, y - s, s, h > 0.7, (0.85 + h * 0.35) * k); if (forza > 0.5) d.sp(q('p', 11, 2), x + (h - 0.5) * 16 * s, y + 3 * s, s, h > 0.5, 0.9 * k); }
    if (f.a && forza > 0.6 && s > 0.3) { const e = (t * 0.45 + h) % 1; g.globalAlpha = Math.sin(e * Math.PI) * 0.65; d.sp(`fu_f_${Math.floor(e * 6)}`, x + e * 14 * s, y - (52 + e * 46) * s, s, h > 0.5, 0.8 + e * 0.5); g.globalAlpha = 1; }
  } else { const n = f.a ? 4 : 3; for (let i = 0; i < n; i++) { const ox = (i - (n - 1) / 2) * 7 * s + Math.sin(t * 3 + i + h * 7) * 1.5 * s, fl = 0.78 + 0.3 * Math.sin(t * (9 + i * 2.3) + h * 20 + i), k = forza * fl * (i === 1 || i === 2 ? 0.62 : 0.45) * alto, su = f.a ? (i % 2 ? 14 : 4) * s : 0; d.sp('u_fiamma', x + ox, y - su, s, Math.sin(t * 7 + i + h) > 0, k * 1.5); } }
  d.luci.push([f.x + 0.5, f.y + 0.3, 3.4 + 3.2 * forza, '#ff8a3c']);
  if (Math.random() < 0.16 * forza) d.fumo(f.x + 0.5 + (Math.random() - 0.5) * 0.6, f.y - (f.a ? 1.3 : 0.4), f.a ? 1.5 : 1, true);
  if (s > 0.4 && Math.random() < 0.3 * forza) d.fx.push({ k: 'scintilla', x: f.x + 0.5 + (Math.random() - 0.5) * 0.8, y: f.y + 0.3 - (f.a ? 0.8 : 0), t: 0, d: 0.7 + Math.random() * 0.9, vx: (d.vx || 0) * 2 + (Math.random() - 0.5) * 0.6 });
}

// la tromba d'aria: un imbuto che si allarga verso la nuvola, polvere alla base, detriti che girano
export function tornado(d, tr, X, Y, s, t) {
  const g = d.g, bx = X(tr.x), by = Y(tr.y);
  g.globalAlpha = 0.28; g.fillStyle = '#8b7a6a'; d.ell(bx, by, 34 * s, 10 * s); g.globalAlpha = 0.18; d.ell(bx, by, 52 * s, 15 * s);
  for (let k = 0; k < 18; k++) { const f = k / 17, r = (4 + f * f * 46) * s, x = bx + Math.sin(t * 5 + k * 0.6) * (2 + f * 12) * s, y = by - k * 9.5 * s; g.globalAlpha = 0.9 - f * 0.25; g.fillStyle = k < 3 ? '#7c6a5c' : k % 2 ? '#625a7e' : '#8e86ac'; d.ell(x, y, r, (4 + f * 7) * s); }
  g.globalAlpha = 0.85; g.fillStyle = '#4a4266'; d.ell(bx + Math.sin(t * 2) * 6 * s, by - 172 * s, 70 * s, 18 * s); g.fillStyle = '#5b537a'; d.ell(bx - 20 * s, by - 178 * s, 44 * s, 12 * s);
  for (let i = 0; i < 14; i++) { const a = t * (3 + (i % 4)) + i * 2.1, q = (i * 37 % 100) / 100, r = (10 + q * 30) * s, x = bx + Math.cos(a) * r, y = by - (8 + q * 120) * s + Math.sin(a) * 4 * s; g.globalAlpha = 0.9; g.fillStyle = i % 3 ? '#5b3f2c' : '#5f8a4a'; const z = Math.max(1, Math.round((i % 2 ? 2 : 3) * s)); g.fillRect(Math.round(x), Math.round(y), z, z); }
  g.globalAlpha = 1; if (Math.random() < 0.45) d.fumo(tr.x + (Math.random() - 0.5) * 2.4, tr.y, 1.3);
}
