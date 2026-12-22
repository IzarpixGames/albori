// Terra bruciata e crateri: macchie a pixel con il bordo sfrangiato. Niente trasparenze: due macchie vicine si fondono, e col tempo l'erba le buca finché spariscono.
const hash = (n) => { n = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); n ^= n >>> 13; n = Math.imul(n, 0xc2b2ae35); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const FORME = 6, PASSI = 8, fatte = new Map();
const liscio = (x, y, u) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, q = (m, n) => hash(m * 374761 + n * 66827 + u * 9176), p = a * a * (3 - 2 * a), r = b * b * (3 - 2 * b); return (q(i, j) * (1 - p) + q(i + 1, j) * p) * (1 - r) + (q(i, j + 1) * (1 - p) + q(i + 1, j + 1) * p) * r; };
function forma(tipo, n, passo) {
  const k = `${tipo}${n}_${passo}`; let c = fatte.get(k); if (c) return c; const W = tipo === 'c' ? 72 : 28, H = tipo === 'c' ? 48 : 20, vivo = 1 - passo / PASSI, u = n * 53 + (tipo === 'c' ? 7 : 1);
  c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), p = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (x + 0.5 - W / 2) / (W / 2), dy = (y + 0.5 - H / 2) / (H / 2), d = Math.hypot(dx, dy) + (liscio(x / 6, y / 5, u) - 0.5) * 0.62, gr = hash(x * 131 + y * 7177 + u); // d: 0 al centro, 1 al bordo
    if (gr > vivo * 1.25 || d > 0.92 || (d > 0.55 && gr > (0.92 - d) / 0.37)) continue; // bordo sfrangiato, e buchi d'erba col passare del tempo
    if (tipo === 'c') { const e = Math.hypot(dx, dy * 1.05 + 0.02) + (liscio(x / 4, y / 4, u + 9) - 0.5) * 0.14; if (passo < PASSI - 2 && e < 0.42) { p(x, y, dy < -0.12 ? '#2b1a22' : dy < 0.12 ? '#3f2830' : '#553841'); continue; } if (passo < PASSI - 2 && e < 0.53) { p(x, y, dy > 0 ? (gr > 0.5 ? '#9a7462' : '#86614f') : '#6b4a42'); continue; } }
    p(x, y, passo > 4 ? (gr > 0.5 ? '#75604f' : '#665243') : gr > 0.93 ? '#8b7b78' : liscio(x / 3, y / 3, u + 3) > 0.52 ? '#4b373a' : '#3b2a30');
  }
  fatte.set(k, c); return c;
}
const posa = (g, c, x, y, s) => { const W = c.width * 2 * s, H = c.height * 2 * s; g.drawImage(c, Math.round(x - W / 2), Math.round(y - H / 2), Math.round(W), Math.round(H)); };
// k: 1 appena successo, 0 sparito
export function bruciato(g, x, y, s, k, cx, cy) { const h = hash(cx * 977 + cy * 13); g.globalAlpha = 1; posa(g, forma('b', Math.floor(h * FORME), Math.min(PASSI - 1, Math.floor((1 - k) * PASSI))), x, y, s); }
export function cratere(g, x, y, s, k, cx, cy) { const h = hash((cx * 100 | 0) + (cy * 100 | 0) * 31); g.globalAlpha = 1; posa(g, forma('c', Math.floor(h * FORME), Math.min(PASSI - 1, Math.floor((1 - k) * PASSI))), x, y, s); }
