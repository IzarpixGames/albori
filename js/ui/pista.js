// Il campo di volo visto dall'alto: piazzale di cemento, piazzole numerate, raccordi e pista d'asfalto con le luci.
import { piazzola, pista as asse } from '../sim/campi.js';
const FONDI = new Map(), Q = 16;
const CIFRE = { 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001', 5: '111100110001110' };
const caso = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
export function dipingi(a) {
  const c = document.createElement('canvas'); c.width = a.w * Q; c.height = a.h * Q; const g = c.getContext('2d'), R = (x, y, w, h, q) => { g.fillStyle = q; g.fillRect(Math.round(x * Q), Math.round(y * Q), Math.round(w * Q), Math.round(h * Q)); }, W = a.w, H = a.h, py = H - 3.6, ph = 3.2;
  R(0.4, 5.2, W - 0.8, 7.6, '#5c5870'); R(0.5, 5.3, W - 1, 7.4, '#a7a3b4'); for (let x = 0.5; x < W - 0.6; x += 2) for (let y = 5.3; y < 12.6; y += 1.85) { const n = caso(x * 3 + a.x, y * 9); R(x, y, Math.min(2, W - 0.5 - x), 1.85, n < 0.35 ? '#a19dae' : n > 0.85 ? '#aeaaba' : '#a7a3b4'); R(x, y, Math.min(2, W - 0.5 - x), 0.07, '#918d9f'); R(x, y, 0.07, 1.85, '#918d9f'); }
  for (let i = 0; i < a.n; i++) { const [X, Y] = piazzola(a, i), x = X - a.x, y = Y - a.y; R(x - 0.06, y - 0.6, 0.13, 2.1, '#ffd36b'); R(x - 1.9, y - 1.8, 0.1, 2.3, '#e9e4f2'); R(x + 1.8, y - 1.8, 0.1, 2.3, '#e9e4f2'); const z = CIFRE[i + 1]; for (let k = 0; k < 15; k++) if (z[k] === '1') R(x - 1.6 + (k % 3) * 0.17, y - 1.6 + (k / 3 | 0) * 0.17, 0.17, 0.17, '#ffd36b'); } R(1, 12.05, W - 2, 0.12, '#ffd36b');
  for (const x of [2.4, W - 4.8]) { R(x, 12.6, 2.4, py - 12.4, '#4b4760'); R(x + 1.14, 12.6, 0.12, py - 12.4, '#ffd36b'); }
  R(0.3, py - 0.1, W - 0.6, ph + 0.2, '#332f45'); R(0.4, py, W - 0.8, ph, '#4b4760'); for (let i = 0; i < W * 14; i++) R(0.4 + caso(i, a.x) * (W - 1), py + caso(i, a.y + 3) * (ph - 0.1), 0.13, 0.07, caso(i, 9) < 0.5 ? '#433f57' : '#565269');
  R(0.8, py + 0.18, W - 1.6, 0.1, '#e9e4f2'); R(0.8, py + ph - 0.28, W - 1.6, 0.1, '#e9e4f2'); for (let i = 0; i < 6; i++) for (const x of [1.1, W - 3]) R(x, py + 0.5 + i * 0.38, 1.9, 0.19, '#f6f2ff'); for (let x = 4.6; x < W - 5; x += 2.2) R(x, py + ph / 2 - 0.07, 1.2, 0.14, '#f6f2ff');
  return c;
}
export function pista(g, a, X, Y, C, t, notte) {
  const k = `${a.x},${a.y},${a.w}`; let c = FONDI.get(k); if (!c) { if (FONDI.size > 12) FONDI.clear(); c = dipingi(a); FONDI.set(k, c); } const x = Math.round(X(a.x)), y = Math.round(Y(a.y)), x1 = Math.round(X(a.x + a.w)), y1 = Math.round(Y(a.y + a.h)), liscio = g.imageSmoothingEnabled; g.imageSmoothingEnabled = C < Q; g.drawImage(c, x, y, x1 - x, y1 - y); g.imageSmoothingEnabled = liscio;
  const p = asse(a), u = Math.max(2, C * 0.12), corre = Math.floor(t * 9) % 12; for (let i = 0, q = a.x + 1.4; q < a.x + a.w - 1; q += 2.4, i++) for (const s of [-1.75, 1.75]) { g.fillStyle = i % 12 === corre ? '#fff6c9' : notte ? '#ffd36b' : '#d9b25e'; g.fillRect(Math.round(X(q) - u / 2), Math.round(Y(p.y + s) - u / 2), u, u); if (notte) { g.globalAlpha = 0.25; g.fillRect(Math.round(X(q) - u * 1.6), Math.round(Y(p.y + s) - u * 1.6), u * 3.2, u * 3.2); g.globalAlpha = 1; } }
}
