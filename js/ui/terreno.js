// Disegna la terra a pezzi di 16x16 caselle, un pixel alla volta, con la tavolozza dell'alba.
import { L, T, idx, stagione } from '../sim/base.js'; import { scartoStagione } from '../sim/cielo.js';
export const PZ = 16, SUB = 16; export let N = L / PZ; // SUB = pixel di terra per casella
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const PAL = {
  [T.ABISSO]: ['#28376f', '#2b3c78', '#2f4382', '#36508f'], [T.ACQUA]: ['#2f6a96', '#3377a0', '#3a87aa', '#4fa3b8'], [T.SABBIA]: ['#e8bf8c', '#f0cb99', '#f6d7a8', '#fbe4bd'],
  [T.ERBA]: ['#3a8f7c', '#439b85', '#4ea78d', '#6bbd9b'], [T.BOSCO]: ['#2b766c', '#318074', '#388a7b', '#4a9c88'], [T.SECCA]: ['#b9a066', '#c5ab6f', '#cfb67a', '#dcc68e'],
  [T.DESERTO]: ['#dd9f74', '#e6ab7f', '#edb78b', '#f5c89f'], [T.TUNDRA]: ['#7f9c96', '#8aa79f', '#96b2a8', '#a9c2b5'], [T.NEVE]: ['#c9cdee', '#dadef6', '#e9ecfb', '#f7f8ff'],
  [T.MONTE]: ['#4b3d62', '#5f4f78', '#77658f', '#9583a8'], [T.VETTA]: ['#8d86b8', '#b4b0d8', '#dcdcf4', '#f8f8ff'], terra: ['#9c6f58', '#a97b61', '#b5876a', '#c29677'], lastra: ['#6a5d6a', '#978a90', '#ad9fa0', '#c4b6b0'], asfalto: ['#36323d', '#423e49', '#4c4853', '#d9cf98'], cemento: ['#7d7285', '#8c8092', '#988c9b', '#aca1aa'], brullo: ['#7f8566', '#8c906d', '#999b77', '#aaa986'], fiori: ['#ff8fb1', '#ffe08a', '#fff4e2', '#c9a7ff'], sassi: ['#7a6070', '#c7b3b0'], solco: ['#6d4a47', '#7d5650', '#8d645a', '#9b7163'],
};
for (const k in PAL) PAL[k] = PAL[k].map(hex);
const H = new Float32Array(1024 * 1024); { let a = 1234567; for (let i = 0; i < H.length; i++) { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); H[i] = ((t ^ (t >>> 14)) >>> 0) / 4294967296; } }
const h = (x, y) => H[((y & 1023) << 10) | (x & 1023)];
const liscio = (x, y, p) => { const X = Math.floor(x / p), Y = Math.floor(y / p); let u = x / p - X, v = y / p - Y; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = h(X, Y), b = h(X + 1, Y), c = h(X, Y + 1), d = h(X + 1, Y + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };

export function creaTerreno(w) { N = L / PZ; return { pezzi: Array.from({ length: N * N }, () => ({ c: null, firma: 0, vuole: true })), giro: 0, mini: null, ultMini: 0 }; }
const innevato = (w, i, off) => w.temp[i] + off < 0.5 && w.terra[i] > T.ACQUA;
export const offNeve = (w) => w.clima + scartoStagione(w) + (w.gelo > w.t ? w.geloGradi : 0);
export const neveQui = (w, x, y) => innevato(w, idx(Math.max(0, Math.min(L - 1, x | 0)), Math.max(0, Math.min(L - 1, y | 0))), offNeve(w));

function firma(w, cx, cy, campi, off) { let f = 7 + stagione(w) * 131; for (let y = cy * PZ; y < cy * PZ + PZ; y++) for (let x = cx * PZ; x < cx * PZ + PZ; x++) { const i = idx(x, y); f = (Math.imul(f, 31) + (innevato(w, i, off) ? 1 : 0) + (w.usura[i] > 7 ? (w.usura[i] > 22 ? 4 : 2) : 0) + (campi.has(i) ? 8 : 0) + (w.strade ? w.strade[i] * 16 : 0) + (w._.citta ? w._.citta[i] * 64 : 0)) | 0; } return f || 1; }
export function mappaCampi(w, R) { const s = new Map(); for (const e of w.edifici) if (e.k === 'campo') for (let y = e.y; y < e.y + e.h; y++) for (let x = e.x; x < e.x + e.w; x++) s.set(idx(x, y), e); return s; }

// ricontrolla qualche pezzo per volta: neve che arriva, sentieri che nascono
export function aggiorna(T_, w, R, quanti, campi) { const off = Math.round(offNeve(w) * 1.5) / 1.5; for (let k = 0; k < quanti; k++) { const i = T_.giro++ % (N * N), p = T_.pezzi[i]; if (!p.c) continue; const f = firma(w, i % N, (i / N) | 0, campi, off); if (f !== p.firma) p.vuole = true; } }
// Un pezzo che manca e si vede si disegna subito; quelli da rinfrescare e quelli appena fuori vista si fanno a fette, pochi millisecondi per fotogramma.
export function pezzo(T_, w, cx, cy, campi, puoi) { const p = T_.pezzi[cy * N + cx]; if (!p.c && puoi()) { const off = Math.round(offNeve(w) * 1.5) / 1.5; p.firma = firma(w, cx, cy, campi, off); p.vuole = false; if (T_.fetta?.p === p) T_.fetta = null; disegna(w, p, cx, cy, campi, off); } else if (p.c && p.vuole && !T_.fetta) inizia(T_, w, cx, cy, campi); return p.c; }
function inizia(T_, w, cx, cy, campi) { const p = T_.pezzi[cy * N + cx], off = Math.round(offNeve(w) * 1.5) / 1.5; p.firma = firma(w, cx, cy, campi, off); p.vuole = false; T_.fetta = { p, cx, cy, off, py: 0, im: null }; }
export function avanza(T_, w, campi, v, ms) { // v: { x0, x1, y0, y1 } quello che si vede
  const t0 = performance.now(); if (!T_.fetta) { const a = Math.floor(v.x0 / PZ) - 1, b = Math.floor(v.x1 / PZ) + 1, c = Math.floor(v.y0 / PZ) - 1, d = Math.floor(v.y1 / PZ) + 1; if ((b - a) * (d - c) < 90) giro: for (let cy = Math.max(0, c); cy <= Math.min(N - 1, d); cy++) for (let cx = Math.max(0, a); cx <= Math.min(N - 1, b); cx++) if (!T_.pezzi[cy * N + cx].c) { inizia(T_, w, cx, cy, campi); break giro; } }
  const f = T_.fetta; if (!f) return; const n = PZ * SUB; while (f.py < n && performance.now() - t0 < ms) { f.im = disegna(w, f.p, f.cx, f.cy, campi, f.off, f.py, Math.min(n, f.py + 8), f.im); f.py += 8; } if (f.py >= n) T_.fetta = null;
}

function disegna(w, p, cx, cy, campi, off, da = 0, a_ = PZ * SUB, im = null) {
  const n = PZ * SUB, tela = p.c || Object.assign(document.createElement('canvas'), { width: n, height: n }), g = tela.getContext('2d'); im ||= g.createImageData(n, n); const D = im.data, X0 = cx * n, Y0 = cy * n, te = w.terra;
  const terraA = (x, y) => te[idx(x < 0 ? 0 : x > L - 1 ? L - 1 : x, y < 0 ? 0 : y > L - 1 ? L - 1 : y)];
  for (let py = da; py < a_; py++) for (let px = 0; px < n; px++) {
    const wx = X0 + px, wy = Y0 + py, r = h(wx, wy), n1 = liscio(wx, wy, 7), n2 = liscio(wx + 500, wy + 300, 7), n3 = liscio(wx, wy + 700, 22);
    const jx = wx / SUB + (n1 - 0.5) * 1.15 + (r - 0.5) * 0.14, jy = wy / SUB + (n2 - 0.5) * 1.15 + (h(wy, wx) - 0.5) * 0.14, tx = Math.floor(jx), ty = Math.floor(jy); let t = terraA(tx, ty), i = idx(Math.max(0, Math.min(L - 1, tx)), Math.max(0, Math.min(L - 1, ty)));
    let q, k, neve = false; const camp = campi.get(idx((wx / SUB) | 0, (wy / SUB) | 0));
    if (camp && t > T.ACQUA) { q = PAL.solco; const bx = wx - camp.x * SUB, by = wy - camp.y * SUB, bordo = bx < 2 || by < 2 || bx > camp.w * SUB - 3 || by > camp.h * SUB - 3; k = bordo ? 3 : by % 6 < 2 ? 0 : by % 6 < 3 ? 1 : 2; if (r > 0.94) k = 3; }
    else if (t >= T.MONTE && t <= T.VETTA) { const a = liscio(wx, wy, 13) + liscio(wx, wy, 5) * 0.45, b = liscio(wx + 2, wy + 3, 13) + liscio(wx + 2, wy + 3, 5) * 0.45, s = (a - b) * 9 + 0.5 + (r - 0.5) * 0.25; q = PAL[t]; k = s < 0.22 ? 0 : s < 0.52 ? 1 : s < 0.84 ? 2 : 3; const giu = terraA(tx, ty + 1); if (giu < T.MONTE || giu > T.VETTA) { const f = jy - ty; if (f > 0.45) { q = PAL[T.MONTE]; k = f > 0.8 ? 0 : 1; if (r > 0.86) k = 2; } } else if (t === T.MONTE && (off + w.temp[i] < 0 && s > 0.45)) { q = PAL[T.VETTA]; k = s > 0.7 ? 3 : 2; } }
    else if (t <= T.ACQUA) { q = PAL[t]; const onda = Math.sin(wy * 0.42 + Math.sin(wx * 0.07) * 2.2 + n3 * 9); k = n3 < 0.35 ? 0 : n3 < 0.62 ? 1 : 2; if (onda > 0.93 && r > 0.35) k = 3; const terraVic = terraA(tx + 1, ty) > T.ACQUA || terraA(tx - 1, ty) > T.ACQUA || terraA(tx, ty + 1) > T.ACQUA || terraA(tx, ty - 1) > T.ACQUA; if (terraVic) { q = PAL[T.ACQUA]; k = Math.min(3, k + 1); } }
    else {
      const u = w.usura[i]; neve = innevato(w, i, off); q = PAL[t]; k = n3 * 0.7 + n1 * 0.22 + r * 0.08; k = k < 0.36 ? 0 : k < 0.58 ? 1 : k < 0.8 ? 2 : 3;
      if (t === T.ERBA || t === T.BOSCO || t === T.TUNDRA || t === T.SECCA) { // ciuffi d'erba: un'ombra alla base e due punte chiare
        const cx5 = Math.floor(wx / 5), cy5 = Math.floor(wy / 5), hc = h(cx5 + 77, cy5 + 31), ox = cx5 * 5 + 1 + Math.floor(h(cx5, cy5 + 9) * 3), oy = cy5 * 5 + 2 + Math.floor(h(cx5 + 5, cy5) * 3), dx = wx - ox, dy = wy - oy;
        if (hc > (t === T.BOSCO ? 0.45 : 0.6)) { if (dx === 0 && dy === 0) k = 0; else if (dy === -1 && Math.abs(dx) === 1) k = 3; else if (dy === -1 && dx === 0) k = Math.max(1, k - 1); else if (dy === -2 && dx === (hc > 0.8 ? 1 : -1)) k = 3; }
        const st = stagione(w), cf = Math.floor(wx / 9), cg = Math.floor(wy / 9), hf = h(cf + 311, cg + 97); // fiori: tanti in primavera, qualcuno d'estate
        if (t === T.ERBA && hf > (st === 0 ? 0.72 : st === 1 ? 0.9 : 2)) { const fx = wx - cf * 9 - 4, fy = wy - cg * 9 - 4 - Math.floor(h(cf, cg) * 3); if (fx === 0 && fy === 0) { q = PAL.fiori; k = 1; } else if (Math.abs(fx) + Math.abs(fy) === 1) { q = PAL.fiori; k = [0, 2, 3, 0][Math.floor(h(cf + 3, cg + 8) * 4)]; } else if (fx === 0 && fy === 2) k = 0; }
      }
      if (t === T.SABBIA && h(wx + 11, wy + 3) > 0.993) { q = PAL.fiori; k = 2; } if (t === T.DESERTO) { if (Math.sin(wy * 0.5 + n1 * 7 + wx * 0.05) > 0.88) k = 3; }
      if (neve) { q = PAL[T.NEVE]; if (r > 0.985) { q = PAL[t]; k = 1; } } if (u > 7 && t !== T.SABBIA && t !== T.DESERTO) { const dens = Math.min(1, (u - 7) / 22), m = n1 * 0.5 + liscio(wx + 40, wy + 90, 3) * 0.35 + r * 0.15; if (m < 0.22 + dens * 0.62) { q = PAL.terra; k = neve ? 3 : n1 < 0.4 ? 0 : n1 < 0.6 ? 1 : 2; if (!neve && h(wx + 7, wy + 13) > 0.975) { q = PAL.sassi; k = h(wx, wy + 1) > 0.5 ? 1 : 0; } } }
    }
    const ct = w._.citta ? w._.citta[i] : 0; if (ct && t > T.ACQUA && (t < T.MONTE || t > T.VETTA) && camp === undefined) { // la città: lastre di cemento, qualche aiuola; la periferia è terra stanca
      if (ct === 2 && n3 > 0.17) { const bx = wx % 16, by = wy % 16, lastra = h(wx >> 4, (wy >> 4) + 50); q = PAL.cemento; k = bx === 0 || by === 0 ? 0 : lastra < 0.3 ? 1 : lastra < 0.93 ? 2 : 3; if (r > 0.93) k = Math.max(0, k - 1); if (neve && n1 * 0.6 + r * 0.4 > 0.5) { q = PAL[T.NEVE]; k = 1; } } else if (ct === 1 && !neve && (t === T.ERBA || t === T.BOSCO || t === T.TUNDRA) && n1 * 0.6 + n3 * 0.3 + r * 0.1 > 0.36) q = PAL.brullo; }
    if (w.strade && t > T.ACQUA && camp === undefined) { // la strada: due corsie quando è d'asfalto, una striscia di lastre prima; marciapiede chiaro in città
      const fx = wx / SUB, fy = wy / SUB, X = Math.floor(fx), Y = Math.floor(fy); let sd = 0, orlo = 9, riga = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const A = X + a, B = Y + b; if (A < 0 || B < 0 || A >= L || B >= L) continue; const z = w.strade[idx(A, B)]; if (!z) continue; const e = z > 1 ? 0.46 : 0.06, dx = Math.max(A - fx, fx - A - 1, 0), dy = Math.max(B - fy, fy - B - 1, 0), d = Math.max(dx, dy); if (d <= e) { sd = Math.max(sd, z); orlo = 9; } else if (z > 1 && !sd && d <= e + 0.17) orlo = Math.min(orlo, d); }
      if (sd) { if (sd > 1) { q = PAL.asfalto; k = r < 0.5 ? 1 : r < 0.85 ? 2 : 0; const st = (a, b) => a >= 0 && b >= 0 && a < L && b < L && w.strade[idx(a, b)] > 1, u = wx - X * SUB, v = wy - Y * SUB; if (st(X, Y)) { const o = st(X - 1, Y) && st(X + 1, Y), z = st(X, Y - 1) && st(X, Y + 1); if (o && !z && v >= 7 && v < 9 && u > 3 && u < 12 && r > 0.12) k = 3; if (z && !o && u >= 7 && u < 9 && v > 3 && v < 12 && r > 0.12) k = 3; } } else { q = PAL.lastra; const bx = wx % 4, by = (wy + (Math.floor(wx / 4) % 2) * 2) % 4; k = bx === 0 || by === 0 ? 0 : h(Math.floor(wx / 4), Math.floor((wy + (Math.floor(wx / 4) % 2) * 2) / 4)) > 0.5 ? 2 : r > 0.8 ? 3 : 1; } if (neve && n1 * 0.6 + r * 0.4 > 0.52) { q = PAL[T.NEVE]; k = 1; } }
      else if (orlo < 9 && ct) { q = PAL.cemento; k = (wx + wy) % 8 === 0 ? 1 : 3; } }
    const c = q[k], o = (py * n + px) * 4; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = 255;
  }
  // schiuma lungo le rive: un pixel chiaro dove l'acqua tocca la terra
  if (a_ >= n) { g.putImageData(im, 0, 0); p.c = tela; } return im;
}
export function mappina(w, off = offNeve(w)) { const c = Object.assign(document.createElement('canvas'), { width: L, height: L }), g = c.getContext('2d'), im = g.createImageData(L, L); for (let i = 0; i < L * L; i++) { const t = w.terra[i], q = innevato(w, i, off) && t !== T.MONTE ? PAL[T.NEVE][2] : w._.citta?.[i] === 2 ? PAL.cemento[2] : w._.citta?.[i] === 1 && t !== T.NEVE ? PAL.brullo[1] : PAL[t][t >= T.MONTE ? 2 : 1]; im.data.set([q[0], q[1], q[2], 255], i * 4); } for (const n of w.nodi) if (n.k === 'quercia' || n.k === 'pino' || n.k === 'betulla') { const i = idx(n.x, n.y); im.data.set([36, 100, 94, 255], i * 4); } g.putImageData(im, 0, 0); return c; }

// il mare aperto oltre il bordo del mondo: lo stesso abisso, in una piastrella che si ripete senza cuciture
export function motivoMare() { const n = 512, c = Object.assign(document.createElement('canvas'), { width: n, height: n }), g = c.getContext('2d'), im = g.createImageData(n, n), q = PAL[T.ABISSO];
  const hw = (x, y, m) => h(((x % m) + m) % m, ((y % m) + m) % m), lw = (x, y, p) => { const m = n / p, X = Math.floor(x / p), Y = Math.floor(y / p); let u = x / p - X, v = y / p - Y; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = hw(X, Y, m), b = hw(X + 1, Y, m), cc = hw(X, Y + 1, m), d = hw(X + 1, Y + 1, m); return a + (b - a) * u + (cc - a) * v + (a - b - cc + d) * u * v; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const n3 = lw(x, y, 32), r = h(x, y), onda = Math.sin(y * 2 * Math.PI / 16 + Math.sin(x * 2 * Math.PI / 128) * 2.2 + n3 * 9); let k = n3 < 0.35 ? 0 : n3 < 0.62 ? 1 : 2; if (onda > 0.93 && r > 0.35) k = 3; const o = (y * n + x) * 4, cc = q[k]; im.data[o] = cc[0]; im.data[o + 1] = cc[1]; im.data[o + 2] = cc[2]; im.data[o + 3] = 255; }
  g.putImageData(im, 0, 0); return c; }
