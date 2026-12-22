// Meteore: il cielo che si accende, la caduta, lo schianto e quel che resta. Solo grafica.
const lim = (v, a, b) => (v < a ? a : v > b ? b : v), C = Math.random, FUOCO = ['#fff6d0', '#ffe08a', '#ffb02e', '#ff6a2a', '#c93a2a', '#5d4450'];
// un quadratino che vola, cade, rimbalza: brace, zolle, sassi
export function scheggia(D, o) { if (D.fx.length < 520) D.fx.push({ k: 'scheggia', t: 0, vx: 0, vy: 0, h: 0, vh: 0, z: 3, d: 1, g: 9, ...o }); }
export function zolle(D, x, y, n, forza, col = ['#4a3232', '#6b4a3c', '#8a6a4e']) { for (let i = 0; i < n; i++) { const a = C() * 6.28, v = (0.6 + C() * 2.2) * forza; scheggia(D, { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vh: (2.4 + C() * 3.6) * forza, z: 2 + C() * 3, d: 0.9 + C() * 0.7, col: col[i % col.length], rim: 1 }); } }
export function disegnaScheggia(D, f, X, Y, s, dt, k) {
  const g = D.g; f.x += f.vx * dt; f.y += f.vy * dt; f.h += f.vh * dt; f.vh -= f.g * dt; if (f.h < 0) { f.h = 0; if (f.rim && f.vh < -1.5) { f.vh *= -0.35; f.vx *= 0.5; f.vy *= 0.5; } else { f.vh = 0; f.vx *= 0.8; f.vy *= 0.8; f.g = 0; } }
  const z = Math.max(1, Math.round(f.z * s * (f.cala ? 1 - k * 0.7 : 1))), x = Math.round(X(f.x) - z / 2), y = Math.round(Y(f.y - f.h) - z / 2); g.globalAlpha = k > 0.75 ? (1 - k) * 4 : 1; g.fillStyle = f.fuoco ? FUOCO[Math.min(5, Math.floor(k * 6))] : f.col; g.fillRect(x, y, z, z); g.globalAlpha = 1; if (f.luce && C() < 0.3) D.fumo(f.x, f.y - f.h, 0.35, 1);
}
// il cerchio di polvere che corre via dallo schianto
function anello(D, x, y, forza) { for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28 + C() * 0.2, v = (6 + C() * 1.5) * forza; D.fx.push({ k: 'nube', x, y, t: 0, d: 0.75 + C() * 0.35, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, r: 0.9 + C() * 0.6 }); } }
export function disegnaNube(D, f, X, Y, s, dt, k) { const g = D.g, fr = Math.max(0, 1 - k), p = Math.max(1, Math.round(2 * s)); const at = f.su ? 0.35 + fr * 0.65 : fr; f.x += f.vx * dt * at; f.y += f.vy * dt * at; if (f.su && D.a.fu_f_0) { g.globalAlpha = Math.min(0.95, fr * 2.2); D.sp(`fu_f_${Math.min(5, Math.floor(k * 6))}`, X(f.x), Y(f.y) + 14 * s, s, f.r > 2.2, f.r * (0.55 + k * 0.5)); g.globalAlpha = 1; return; } const r = Math.max(p, Math.round((5 + 11 * k) * f.r * s / p) * p), x = Math.round(X(f.x) / p) * p, y = Math.round(Y(f.y) / p) * p - r * 0.4; g.globalAlpha = f.su ? Math.min(0.88, fr * 2) : 0.85 * fr; g.fillStyle = f.c || '#a48a72'; g.fillRect(x - r, y - r * 0.5, r * 2, r); g.fillRect(x - r * 0.6, y - r * 0.9, r * 1.2, r * 1.7); g.fillStyle = f.c2 || '#d6bd9a'; g.fillRect(x - r * 0.5, y - r * 0.7, r * 0.8, r * 0.5); g.globalAlpha = 1; }
const via = (m, k) => { const q = Math.max(0, k); return [m.x + q * 9, m.y - q * 17]; }; // k: 1 in cielo, 0 a terra

export function cadono(D, w, X, Y, s, t, dt) {
  for (const m of w.meteore) {
    if (m.f) continue; const du = m.d || 14, k = (m.t - w.t - D.quota(w)) / du; if (k <= 0 || k > 1.05 || !D.inVista(m.x, m.y, 16)) continue; const q = 1 - k, [x, y] = via(m, k), g = D.g, gr = m.mia ? 1.7 : 1.2;
    // la terra sotto si illumina prima ancora dello schianto
    D.luci.push([m.x, m.y, 2 + q * q * 8, '#ff9a4a'], [x, y, 7 * gr, '#ffb765']); D.bagliore = Math.max(D.bagliore || 0, q * q * 0.2 * gr); if (k < 0.5) D.scossa = Math.max(D.scossa, (0.5 - k) * 0.35);
    // la scia: fiamme vicino al sasso, fumo più indietro
    const px = Math.max(1, Math.round(2 * s)); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.75; const al = 120 * gr * s; g.drawImage(D.alo('#ffb765'), X(x) - al / 2, Y(y) - al / 2, al, al); g.globalCompositeOperation = 'source-over'; for (let i = 34; i >= 0; i--) { const z = i / 34, [a, b] = via(m, k + z * 0.42), tr = Math.sin(t * 31 + i * 2.3) * z * 7 * s, r = Math.max(px, Math.round((15 * (1 - z) + 3) * gr * s / px) * px); g.globalAlpha = 1 - z * 0.75; g.fillStyle = FUOCO[Math.min(5, Math.floor(z * 5.4 + C() * 0.7))]; g.fillRect(Math.round((X(a) + tr) / px) * px - r / 2, Math.round((Y(b) + tr * 0.5) / px) * px - r / 2, r, r); } g.globalAlpha = 1;
    if (C() < dt * 45) D.fumo(x + 0.6 + C() * 0.5, y - 1.2, 1.1 * gr, 1); for (let i = 0; i < 2; i++) if (C() < dt * 60) scheggia(D, { x, y, vx: 1.5 + C() * 2.5, vy: -2 - C() * 3, z: 2 + C() * 2, d: 0.5 + C() * 0.5, g: 0, fuoco: 1, cala: 1 });
    // il sasso, che gira su sé stesso
    g.save(); g.translate(X(x), Y(y)); g.rotate(Math.round(t * 14) * 0.45); const u = Math.max(1, Math.round(2.4 * gr * s)); for (const [a, b, l, h, c] of [[-6, -3, 12, 6, '#2a1a26'], [-3, -6, 7, 12, '#2a1a26'], [-5, -5, 9, 9, '#2a1a26'], [-5, -2, 10, 4, '#6b3f3a'], [-3, -5, 6, 10, '#6b3f3a'], [-4, -4, 7, 7, '#6b3f3a'], [-3, -4, 4, 2, '#b0694e'], [-4, -2, 2, 3, '#93553f'], [1, 1, 3, 2, '#ffb02e'], [-2, 2, 2, 1, '#ff6a2a'], [0, -1, 2, 1, '#ff6a2a'], [2, -3, 1, 2, '#4a2a30']]) { g.fillStyle = c; g.fillRect(a * u, b * u, l * u, h * u); } g.restore();
  }
}
export function schianto(D, x, y) {
  if (!D.inVista(x, y, 14)) return; D.flash = 0.9; D.scossa = 1.7; D.suTuono?.(1.5); D.fx = D.fx.filter((f) => f.k !== 'fumo' || f.t > 0.5 * f.d);
  D.fxs('fx_botto', x, y + 1.3, 0.75, 2.6); D.coda_ = (D.coda_ || []).concat(Array.from({ length: 6 }, (_, i) => ({ dt: 0.12 + i * 0.09, f: () => { const a = C() * 6.28, r = 0.8 + C() * 1.8; D.fxs('fx_botto', x + Math.cos(a) * r, y + 0.6 + Math.sin(a) * r * 0.6, 0.55, 0.9 + C() * 0.6); } })), Array.from({ length: 34 }, (_, i) => ({ dt: 0.25 + i * 0.075, f: () => { const h = i / 34; D.fx.push({ k: 'nube', su: 1, x: x + (C() - 0.5) * 1.6, y: y - 0.2, t: 0, d: 2.6 + C() * 1.4, vx: (D.vx || 0.2) * 1.2 + (C() - 0.5) * 0.7, vy: -1.5 - C() * 1.1, r: 1.7 + C() * 1.1, c: h < 0.35 ? '#5b3b3a' : '#3c323c', c2: h < 0.35 ? '#a0604a' : '#655a68' }); } }))); // la colonna di fumo sale a poco a poco
  anello(D, x, y, 1); zolle(D, x, y, 46, 1.25); for (let i = 0; i < 16; i++) { const a = C() * 6.28, v = 2 + C() * 4; scheggia(D, { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vh: 4 + C() * 5, z: 4 + C() * 3, d: 1.5 + C() * 0.8, fuoco: 1, rim: 1, luce: 1 }); }
}
// dopo: il cratere fuma e manda faville finché non si raffredda
export function braci(D, w, X, Y, s, t, dt) {
  if (D.coda_?.length) { for (const q of D.coda_) if ((q.dt -= dt) <= 0) q.f(); D.coda_ = D.coda_.filter((q) => q.dt > 0); }
  for (const c of w.crateri) { const e = (w.t - (c.t || 0)) / 700; if (e < 0 || e > 1 || !D.inVista(c.x, c.y, 2)) continue; const v = 1 - e, g = D.g, px = Math.max(1, Math.round(2 * s)); D.luci.push([c.x, c.y, 3.5 * v * (0.9 + Math.sin(t * 3 + c.x) * 0.1), '#ff7a3a']); for (let i = 0; i < 14; i++) { const a = i * 2.4 + c.x, r = Math.sqrt((i + 0.5) / 14), l = Math.sin(t * 2.2 + i * 1.9) * 0.5 + 0.5; if (l * v < 0.22) continue; g.fillStyle = l * v > 0.6 ? '#ffb02e' : '#d9482a'; g.fillRect(Math.round(X(c.x + Math.cos(a) * r * 0.85)), Math.round(Y(c.y + Math.sin(a) * r * 0.5)), px * (i % 3 ? 1 : 2), px); } if (C() < dt * 5 * v) D.fumo(c.x + (C() - 0.5), c.y - 0.2, 1.1, 1); if (C() < dt * 5 * v) scheggia(D, { x: c.x + (C() - 0.5) * 1.4, y: c.y, vx: (C() - 0.3) * 0.7, vh: 0.9 + C(), g: 0, z: 2, d: 1 + C(), fuoco: 1 }); }
}
export const respiro = (D, W, H) => { if (!(D.bagliore > 0.005)) return; const g = D.g; g.globalAlpha = lim(D.bagliore, 0, 0.3); g.fillStyle = '#ff8a3a'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; D.bagliore *= 0.86; };
