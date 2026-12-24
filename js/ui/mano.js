// L'arma di chi gioca, tenuta davvero in mano: braccio, impugnatura, rinculo, fendenti con la scia, affondi, pugni.
// Il motore dice solo «colpo partito, da quella parte» (w._.mosse): gesto, suono e scossa partono tutti nello stesso fotogramma, fuori e dentro le stanze.
import { ARMI } from '../sim/armi.js';
const lim = (v, a, b) => (v < a ? a : v > b ? b : v), dolce = (k) => k * k * (3 - 2 * k), secco = (k) => 1 - (1 - k) ** 3, fra = (a, b, k) => a + (b - a) * k;
// an: quanto è inclinata nel disegno; p: dove la si impugna (da sinistra, dall'alto); z: grandezza; m: quanto è lunga dalla mano alla punta; due: si tiene con due mani, a questa distanza
const PRESE = {
  ar2_spada: { an: 0.76, p: [0.17, 0.82], z: 0.92, m: 36 }, ar2_ascia: { an: 0.8, p: [0.2, 0.78], z: 0.92, m: 34 }, ar2_lancia: { an: 0.75, p: [0.36, 0.64], z: 0.95, m: 40, due: -11 },
  u3_1: { an: 0.38, p: [0.7, 0.45], z: 0.78, m: 12, due: -10 }, ar2_balestra: { an: 0.42, p: [0.4, 0.66], z: 0.8, m: 20, due: 8 }, u3_2: { an: 0.62, p: [0.32, 0.6], z: 0.88, m: 27, due: 9 }, ar2_pistola: { an: 0.56, p: [0.2, 0.7], z: 0.62, m: 20 }, ar2_doppietta: { an: 0.6, p: [0.3, 0.62], z: 0.84, m: 27, due: 9 }, ar2_mitra: { an: 0.46, p: [0.27, 0.72], z: 0.78, m: 26, due: 10 }, u3_3: { an: 0.52, p: [0.36, 0.7], z: 0.88, m: 24, due: 9 }, ar2_precisione: { an: 0.6, p: [0.28, 0.72], z: 0.88, m: 34, due: 10 }, ar2_fiamme: { an: 0.52, p: [0.26, 0.55], z: 0.88, m: 29, due: 9 }, u3_4: { an: 0.56, p: [0.3, 0.66], z: 0.88, m: 26, due: 9 }, ar2_razzo: { an: 0.55, p: [0.42, 0.62], z: 0.95, m: 25, due: 8 },
  ar2_bacchetta: { an: 0.78, p: [0.22, 0.78], z: 0.85, m: 33 }, u3_5: { an: 0, p: [0.5, 0.7], z: 0.4, m: 8 }, ar2_dinamite: { an: 0, p: [0.4, 0.6], z: 0.5, m: 8 },
};
const DURA = { spada: 210, ascia: 330, lancia: 230, pugni: 190 }, CALCIO = { pallettoni: 1.6, moschetto: 1.5, precisione: 1.6, pistola: 1, mitra: 0.55, laser: 0.5, razzo: 1.8, fiamme: 0.3, arco: 0.3, saetta: 0.6 }, SCOSSA = { pallettoni: 0.16, moschetto: 0.15, precisione: 0.16, razzo: 0.18, mitra: 0.035, fucile: 0.07, pistola: 0.06 };

// i colpi appena partiti: si chiama prima di disegnare, così niente aspetta il passo dopo
export function colpi(D, w) {
  const l = w._.mosse; if (!l?.length) return; const m = l.pop(); l.length = 0; const o = performance.now(); D.mio = { a: m.a, o, n: m.n, k: m.k, giro: (D.mio?.giro ?? 1) * -1, preso: m.preso }; D.suSparo?.(m.k === 'pugni' ? 'pugni' : m.k, undefined, undefined, true, m.n); if (SCOSSA[m.k]) D.scossa = Math.max(D.scossa || 0, SCOSSA[m.k]);
}
// colore di pelle e manica presi dal vestito che si ha addosso
const TINTE = new Map();
function tinte(D, n) {
  let c = TINTE.get(n); if (c) return c; const a = D.a[n]; c = ['#f0b890', '#7a5a78']; if (a) { const b = D.banco, [, , w, h] = a; b.clearRect(0, 0, w, h); b.drawImage(D.pg(a, 0), a[0], a[1], w, h, 0, 0, w, h); const d = b.getImageData(0, 0, w, h).data, piu = (y0, y1, ok) => { const M = new Map(); for (let y = Math.floor(h * y0); y < h * y1; y++) for (let x = Math.floor(w * 0.25); x < w * 0.75; x++) { const i = (y * w + x) * 4; if (d[i + 3] < 200 || !ok(d[i], d[i + 1], d[i + 2])) continue; const k = `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`; M.set(k, (M.get(k) || 0) + 1); } return [...M].sort((p, q) => q[1] - p[1])[0]?.[0]; };
    c = [piu(0.25, 0.52, (r, g, b_) => r > 100 && r > g * 1.12 && g > b_ * 1.02 && r - b_ > 35 && r - b_ < 150) || c[0], piu(0.55, 0.78, (r, g, b_) => r + g + b_ > 130) || c[1]]; }
  if (TINTE.size > 300) TINTE.clear(); TINTE.set(n, c); return c;
}
const presa = (p) => { const A = ARMI[p.arma || 'pugni']; return A?.k ? [A, PRESE[A.ic]] : [null, null]; };
const spalla = (d, y, H, s) => [-d * 1 * s, y - H * 0.4]; // rispetto ai piedi
// dove sta la mano e com'è girata l'arma in questo istante
function posa(D, w, p, s) {
  const [A, P] = presa(p), d = p.dir || 1, q = D.mio, ms = q ? performance.now() - q.o : 1e9, pronto = q && ms < 2600, a = pronto ? q.a : d > 0 ? 0 : Math.PI;
  if (!A || q?.n === 'pugni' && ms < DURA.pugni) { if (ms > DURA.pugni) return null; const k = Math.sin(lim(ms / DURA.pugni, 0, 1) ** 0.6 * Math.PI); return { a, r: 5 + k * 15, th: a, ms, pugno: 1, k }; }
  if (A.corpo) {
    const T = DURA[p.arma] || 230; if (ms < T) { const k = ms / T; if (A.k === 'lancia') return { a, r: 4 + Math.sin(k ** 0.55 * Math.PI) * 24, th: a, ms, k, P }; const e = secco(lim(k * 1.5, 0, 1)), v = q.giro * (d < 0 ? -1 : 1); return { a, r: 9 + Math.sin(k * Math.PI) * 5, th: a + fra(-2, 1.25, e) * v, ms, k, P, v, scia: 1 }; }
    if (ms < T + 260 && A.k !== 'lancia') { const v = q.giro * (d < 0 ? -1 : 1), k = dolce((ms - T) / 260), fin = a + 1.25 * v, su = d > 0 ? -1.05 : Math.PI + 1.05; let g = su - fin; while (g > Math.PI) g -= 6.2832; while (g < -Math.PI) g += 6.2832; return { a, r: fra(9, 7, k), th: fin + g * k, ms, P }; }
    return { a: d > 0 ? 0 : Math.PI, r: 7, th: d > 0 ? -1.05 : Math.PI + 1.05, ms, P, riposo: 1 };
  }
  if (A.k === 'granata') { if (ms < 420) return { a, r: 5 + Math.sin(lim(ms / 170, 0, 1) * Math.PI) * 13, th: a, ms, P, vuota: 1 }; return { a, r: 7, th: 0, ms, P, riposo: 1 }; }
  if (!pronto) return { a: d > 0 ? 0 : Math.PI, r: 5, th: d > 0 ? 0.5 : Math.PI - 0.5, ms, P, riposo: 1 };
  const c = CALCIO[A.k] ?? 1, k = Math.exp(-ms / (60 + c * 25)); return { a, r: 9 - k * 6 * c, th: a - k * 0.2 * c * (Math.cos(a) < 0 ? -1 : 1), ms, P };
}
// la bocca dell'arma: da lì escono vampa e proiettili
export function bocca(D, p, x, y, s, a) { const [A, P] = presa(p), d = Math.cos(a) < 0 ? -1 : 1, H = 47 * s, m = (4.5 + (P?.m || 14) * (P?.z || 1) + (A?.corpo ? 4 : 0)) * s; const [sx, sy] = spalla(d, y, H, s); return [x + sx + Math.cos(a) * m, sy + Math.sin(a) * m]; }
export const dietro = (D, p) => { const q = D.mio; return !!q && performance.now() - q.o < 2600 && Math.sin(q.a) < -0.93; };
// quanto si sposta il corpo seguendo il colpo
export function slancio(D, p, s) { const q = D.mio; if (!q) return [0, 0]; const ms = performance.now() - q.o, A = ARMI[q.n]; if (A?.corpo || q.n === 'pugni') { const T = DURA[q.n] || 230; if (ms > T) return [0, 0]; const k = Math.sin((ms / T) ** 0.5 * Math.PI) * 5 * s; return [Math.cos(q.a) * k, Math.sin(q.a) * k * 0.7]; } const c = CALCIO[q.k] ?? 0; if (ms > 160 || !c) return [0, 0]; const k = -Math.exp(-ms / 45) * 2.2 * c * s; return [Math.cos(q.a) * k, 0]; }

export function arma(D, w, p, x, y, H, s, t, abito) {
  if (p.st === 'dorme' || p.guida || p.hp <= 0) return; const q = posa(D, w, p, s); if (!q) return; const [A] = presa(p), g = D.g, a0 = A && D.a[A.ic], P = q.P, d = Math.cos(q.riposo ? q.a : q.th) < 0 && !A?.corpo ? -1 : Math.cos(q.a) < 0 ? -1 : 1, [sx, sy] = spalla(p.dir || 1, y, H, s), hx = x + sx + Math.cos(q.a) * q.r * s, hy = sy + Math.sin(q.a) * q.r * 0.8 * s + (q.riposo ? 3 * s + Math.sin(t * 2) * 0.5 * s : 0), [pelle, manica] = tinte(D, abito);
  const braccio = (X, Y) => { const l = Math.max(2, 4.2 * s); g.lineCap = 'round'; for (const [c, z] of [['#2a1540', l + 2 * Math.max(1, s)], [manica, l]]) { g.strokeStyle = c; g.lineWidth = z; g.beginPath(); g.moveTo(x + sx, sy); g.lineTo(X, Y); g.stroke(); } }, mano = (X, Y, z = 1) => { const u = Math.max(2, 2.5 * s * z), b = Math.max(1, s); g.fillStyle = '#2a1540'; g.fillRect(X - u - b, Y - u, 2 * u + 2 * b, 2 * u); g.fillRect(X - u, Y - u - b, 2 * u, 2 * u + 2 * b); g.fillStyle = pelle; g.fillRect(X - u, Y - u, 2 * u, 2 * u); };
  g.save(); if (q.scia) scia(g, x + sx, sy, q, (P.m * P.z + 13) * s, s, A); if (q.pugno) { braccio(hx, hy); mano(hx, hy, 1.35); if (q.k > 0.7) { g.fillStyle = 'rgba(255,244,214,.8)'; const u = 2.4 * s; for (const o of [-0.7, 0, 0.7]) g.fillRect(hx + Math.cos(q.a + o) * 11 * s - u / 2, hy + Math.sin(q.a + o) * 11 * s - u / 2, u, u); } g.restore(); return; }
  if (!a0 || !P) { g.restore(); return; } const due = P.due && !q.vuota; if (due) braccio(hx + Math.cos(q.th) * P.due * s, hy + Math.sin(q.th) * P.due * s); else braccio(hx, hy);
  if (!q.vuota) { const z = s * P.z, l = D.li(a0, z), n = 2 ** l; g.save(); g.translate(hx, hy); g.rotate(q.th); if (d < 0) g.scale(1, -1); g.rotate(P.an); g.drawImage(D.pg(a0, l), a0[0] / n, a0[1] / n, a0[2] / n, a0[3] / n, -a0[2] * P.p[0] * z, -a0[3] * P.p[1] * z, a0[2] * z, a0[3] * z); g.restore(); }
  if (due) mano(hx + Math.cos(q.th) * P.due * s, hy + Math.sin(q.th) * P.due * s, 0.85); mano(hx, hy);
  if (A.k === 'lancia' && q.k > 0.08 && q.k < 0.6) { const f = 1 - Math.abs(q.k - 0.3) / 0.3, r = P.m * P.z * s; g.translate(hx, hy); g.rotate(q.th); g.globalAlpha = lim(f, 0, 0.9); g.fillStyle = '#fff1dc'; for (const o of [-5, 4]) g.fillRect(r * 0.15, o * s, r * 0.75, 1.8 * s); } g.restore();
}
// la mezzaluna lasciata dalla lama, a tinte piatte
function scia(g, x, y, q, r, s, A) {
  if (q.k > 0.92) return; const e1 = secco(lim(q.k * 1.5, 0, 1)), e0 = secco(lim((q.k - 0.2) * 1.5, 0, 1)), A0 = q.a + fra(-2, 1.25, e0) * q.v, A1 = q.a + fra(-2, 1.25, e1) * q.v; if (Math.abs(A1 - A0) < 0.05) return; const R = r * (A.ic === 'ar2_ascia' ? 1 : 1.03), N = 14;
  for (const [col, su, giu, al] of [['#ffb765', 1.06, 0.5, 0.5], ['#ffe9b0', 1, 0.66, 0.85], ['#ffffff', 0.97, 0.84, 0.95]]) { g.globalAlpha = al * (1 - q.k * 0.75); g.fillStyle = col; g.beginPath(); for (let i = 0; i <= N; i++) { const a = A0 + (A1 - A0) * i / N, z = R * su; g.lineTo(x + Math.cos(a) * z, y + Math.sin(a) * z); } for (let i = N; i >= 0; i--) { const f = i / N, a = A0 + (A1 - A0) * f, z = R * fra(su, giu, f * (1.25 - f * 0.4)); g.lineTo(x + Math.cos(a) * z, y + Math.sin(a) * z); } g.closePath(); g.fill(); } g.globalAlpha = 1;
}
