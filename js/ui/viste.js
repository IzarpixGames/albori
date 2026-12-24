// Aerei e navi visti da dietro (vanno su) e da davanti (vanno giù). Il verso si legge da come si muovono; se la tavola manca si resta di fianco.
const S = new Map(); let ult = 0;
export function verso(chi, x, y) {
  const o = performance.now(); let q = S.get(chi); if (!q) { if (S.size > 1200 && o - ult > 5000) { ult = o; for (const [k, z] of S) if (o - z.o > 6000) S.delete(k); } S.set(chi, (q = { x, y, vx: 0, vy: 0, v: null, o })); return null; }
  const dt = (o - q.o) / 1000; if (dt < 0.012) return q.v; const dx = x - q.x, dy = y - q.y; q.x = x; q.y = y; q.o = o; if (dt > 1.5 || Math.hypot(dx, dy) > 12) { q.vx = q.vy = 0; return q.v; }
  const k = 1 - Math.exp(-dt * 9); q.vx += (dx / dt - q.vx) * k; q.vy += (dy / dt - q.vy) * k; const ax = Math.abs(q.vx), ay = Math.abs(q.vy); if (ax + ay > 0.3) { if (ay > ax * 1.25) q.v = q.vy < 0 ? 'su' : 'giu'; else if (ax > ay * 0.95) q.v = null; } return q.v;
}
// quanto è inclinato chi va in diagonale, di fianco
export const pende = (chi, dir) => { const q = S.get(chi); if (!q || q.v || Math.abs(q.vx) + Math.abs(q.vy) < 0.6) return 0; return Math.max(-0.3, Math.min(0.3, Math.atan2(q.vy, Math.abs(q.vx)) * 0.5)) * (dir < 0 ? -1 : 1); };
export function sprite(D, n, v) { if (!v || !n) return null; const [b, c] = n.split('#'), r = `vs_${b.replace(/^(gn__[a-z]+)_\d$/, '$1').replace(/^na_(pirata|corsaro|galeone|corazzata)_fuoco$/, 'na_$1').replace(/^nf_([a-z]+)_\d$/, 'na_$1')}_${v}`; return D.a[r] ? (c ? D.tinto(r, c) : r) : null; }
