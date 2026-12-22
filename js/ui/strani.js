// Come si vedono le cose strane: chi cammina, chi vola, le bombe che cadono, gli scoppi.
import { STRANI, BOMBE } from '../sim/strani.js';
const M = Math;
export function strano(D, w, q, X, Y, s, t, dt, vel) {
  const d = STRANI[q.k], b = 'sx_' + q.k, g = D.g, p = D.liscia(q, q.x, q.y, dt, vel), x = X(p.x), dx = q.dir > 0, mv = q.st === 'va', ro = q.k.startsWith('temerari'); let y = Y(p.y), n = b, alza = 0, k = 1, su = 0;
  if (d.vola) { const h = (q.k === 'madre' ? 150 : 100) * s; alza = h + M.sin(t * 2 + q.id) * 6 * s; g.globalAlpha = 0.28; g.fillStyle = '#2a1540'; D.ell(x, y, (q.k === 'madre' ? 110 : 46) * s, (q.k === 'madre' ? 30 : 13) * s); g.globalAlpha = 1;
    if (q.st === 'rapisce') { const gr = g.createLinearGradient(0, y - alza, 0, y); gr.addColorStop(0, 'rgba(160,255,190,.75)'); gr.addColorStop(1, 'rgba(160,255,190,.12)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - 12 * s, y - alza - 8 * s); g.lineTo(x + 12 * s, y - alza - 8 * s); g.lineTo(x + 34 * s, y); g.lineTo(x - 34 * s, y); g.fill(); for (let i = 0; i < 4; i++) { const f = (t * 0.8 + i / 4) % 1; g.globalAlpha = 0.7 * (1 - f); g.strokeStyle = '#d6ffe0'; g.lineWidth = M.max(1, 1.5 * s); g.beginPath(); g.ellipse(x, y - f * alza, (30 - f * 20) * s, (9 - f * 6) * s, 0, 0, 7); g.stroke(); } g.globalAlpha = 1; }
    D.luci.push([p.x, p.y - alza / s / 32, q.k === 'madre' ? 8 : 4, '#a8ffc4']); }
  else if (d.fermo || d.buffo) { if (q.k === 'tomba') n = 'sx_lapide'; if (d.buffo) { alza = mv ? M.abs(M.sin(t * 6 + q.id)) * 7 * s : 0; su = mv ? M.sin(t * 6 + q.id) * 0.06 : M.sin(t * 1.5) * 0.015; } else if (q.k === 'pianta') { k = q.st === 'colpo' ? 1.12 + M.sin(t * 24) * 0.05 : 1 + M.sin(t * 2 + q.id) * 0.025; su = M.sin(t * 1.4 + q.id) * 0.05; } else if (q.k === 'portale') { k = 1 + M.sin(t * 3) * 0.02; D.luci.push([p.x, p.y - 1, 4, '#8fffb0']); } if (q.k === 'schianto' && M.random() < 0.06) D.fumo(p.x, p.y - 1, 0.9); }
  else { const e = w.t - q.da, passo = M.floor(p.w * (d.grande ? 1.6 : 4) + q.id) % 2; // il passo segue la strada fatta davvero
    const nasce = e < 26 && D.a[b + '_5'] && /^zomb|^schel/.test(q.k), giu = M.abs(p.vy || 0) > M.abs(p.vx || 0) * 1.6, i = nasce ? 5 : q.st === 'colpo' ? 4 : ro && q.st === 'pronto' ? 5 : ro && mv ? (passo ? 4 : 0) : mv ? (giu && (p.vy < 0) ? 3 : giu && p.vy > 0 ? 2 : passo) : 2; n = `${b}_${i}`;
    if (d.etereo) { alza = (8 + M.sin(t * 2 + q.id) * 5) * s; g.globalAlpha = 0.72 + M.sin(t * 1.3 + q.id) * 0.16; } else { if (mv) { alza = passo * 2 * s * (d.grande ? 2 : 1); if (d.grande && passo !== q.pp) { q.pp = passo; if (s > 0.4) { D.scossa = M.max(D.scossa || 0, 0.06); D.fumo(p.x, p.y, 0.8); } } } if (/^zomb/.test(q.k)) su = M.sin(t * 3 + q.id) * 0.05; }
    if (ro && q.st === 'pronto') { k = 1 + M.abs(M.sin(t * 20)) * 0.08; if (D.fx.length < 300) D.fx.push({ k: 'scintilla', x: p.x, y: p.y - 1.7, t: 0, d: 0.4, vx: (M.random() - 0.5) * 3 }); } }
  const a = D.a[n]; if (!a) return; if (!d.vola && !d.etereo && s > 0.3) { const o = g.globalAlpha; g.globalAlpha = 0.26; g.fillStyle = '#2a1540'; D.ell(x, y - 1 * s, a[2] * s * 0.36, a[2] * s * 0.1); g.globalAlpha = o; }
  if (su) { g.save(); g.translate(x, y); g.rotate(su); D.sp(n, 0, 0, s, !dx, k, alza); g.restore(); } else D.sp(n, x, y, s, d.vola || d.fermo ? 0 : !dx, k, alza); g.globalAlpha = 1;
  if (q.hp < d.vita && !d.etereo && s > 0.5) { const l = (d.grande ? 60 : 26) * s, yy = y - a[3] * s * k - alza - 8 * s; g.fillStyle = '#2a1540'; g.fillRect(x - l / 2 - s, yy - s, l + 2 * s, 5 * s); g.fillStyle = '#ff7a6b'; g.fillRect(x - l / 2, yy, l * M.max(0, q.hp / d.vita), 3 * s); }
}
export function bomba(D, w, b, X, Y, s, t) {
  const d = BOMBE[b.k], e = w.t - b.da + D.quota(w), n = b.k === 'tossico' ? 'sx_tossico' : 'sx_b_' + b.k, x = X(b.x), y = Y(b.y), g = D.g; if (!D.a[n]) return; let alza = 0, k = 1;
  if (d.cade) { const f = M.min(1, e / d.m); alza = (1 - f * f) * 620 * s; g.globalAlpha = 0.15 + 0.3 * f; g.fillStyle = '#2a1540'; D.ell(x, y, (10 + 22 * f) * s, (4 + 7 * f) * s); g.globalAlpha = 1; if (b.k === 'missile' || b.k === 'bottiglia') D.fumo(b.x, b.y - alza / s / 32 - 1.4, 0.5); }
  else if (b.a) { const f = M.min(1, e / d.m); k = 1 + M.max(0, M.sin(t * (6 + f * 26))) * 0.12 * f; if (['tonda', 'dinamite', 'barile'].includes(b.k) && D.fx.length < 300) D.fx.push({ k: 'scintilla', x: b.x + 0.15, y: b.y - 1, t: 0, d: 0.35, vx: (M.random() - 0.5) * 2 }); }
  D.sp(n, x, y, s, 0, k, alza); D.luci.push([b.x, b.y - 0.5 - alza / s / 32, 1.8, '#ffb765']);
}
// gli scoppi nuovi diventano effetti; gelo e melma lasciano una macchia a terra per un po'
export function scoppi(D, w) {
  const v = (D.visti.scoppi ??= w.t - 2); let m = v; for (const c of w.scoppi || []) { if (c.t <= v) continue; m = M.max(m, c.t); const S = (n, d, k) => D.fxs(D.a[`sx_s_${n}_5`] ? `sx_s_${n}` : 'fx_botto', c.x, c.y + 0.5, d, k), bum = (f, sc) => { if (D.inVista(c.x, c.y, 14)) { D.flash = M.max(D.flash || 0, f); D.scossa = M.max(D.scossa || 0, sc); D.suSparo?.('cannone'); } };
    if (c.k === 'atomo') { S('atomo', 4.2, 2.6); D.fx.push({ k: 'onda', x: c.x, y: c.y, t: 0, d: 1.6 }); bum(1, 1.4); for (let i = 0; i < 40; i++) { const a = M.random() * 6.28; D.fumo(c.x + M.cos(a) * c.r * 0.6, c.y + M.sin(a) * c.r * 0.4, 2.4); } }
    else if (c.k === 'fuoco' || c.k === 'rogo') { S('fuoco', 0.9, M.max(0.6, c.r / 3)); D.luci.push([c.x, c.y, 8, '#ffb02e']); bum(0.3, 0.3); for (let i = 0; i < c.r * 4; i++) D.fumo(c.x + (M.random() - 0.5) * c.r, c.y + (M.random() - 0.5) * c.r * 0.6, 1.4); }
    else if (c.k === 'gelo') { S('gelo', 1.6, 1.6); bum(0.2, 0.1); } else if (c.k === 'melma' || c.k === 'veleno') { S('melma', 1.8, 1.4); bum(0, 0.08); } else if (c.k === 'polvere') for (let i = 0; i < 8; i++) D.fumo(c.x + (M.random() - 0.5) * 2, c.y - M.random(), 1.1);
    else if (c.k === 'buco') { D.vortici = [...(D.vortici || []), { x: c.x, y: c.y, r: c.r, t: 0 }]; bum(0.2, 0.7); }
    else if (c.k === 'festa') { const K = ['#ff7a45', '#ffc857', '#4fd1b5', '#8fe3ff', '#ff8fb1']; D.coriandoli = [...(D.coriandoli || []).slice(-300), ...Array.from({ length: 150 }, () => ({ x: c.x, y: c.y, z: 0.4, vx: (M.random() - 0.5) * 12, vy: (M.random() - 0.5) * 8, vz: 4 + M.random() * 6, c: K[(M.random() * 5) | 0], t: 0 }))]; } }
  D.visti.scoppi = m;
}
// tutto ciò che sta sopra: vortici e coriandoli
export function sopra(D, w, X, Y, s, t, dt) {
  const g = D.g; if (D.vortici?.length) { for (const q of D.vortici) { q.t += dt; const k = M.sin(M.min(1, q.t / 3) * M.PI), a = D.a.sx_vortice, x = X(q.x), y = Y(q.y); for (let i = 0; i < 26; i++) { const f = (q.t * 0.7 + i / 26) % 1, an = i * 2.4 + q.t * 7, r = (1 - f) * q.r * 32 * s * k; g.globalAlpha = f; g.fillStyle = i % 3 ? '#2a1540' : '#ffb765'; g.fillRect(x + M.cos(an) * r, y + M.sin(an) * r * 0.55, 5 * s, 5 * s); } g.globalAlpha = 1; if (a) { g.save(); g.translate(x, y); g.scale(1, 0.62); g.rotate(q.t * 5); const z = k * q.r * 20 / a[2]; D.sp('sx_vortice', 0, a[3] * z * s / 2, s, 0, z); g.restore(); } } D.vortici = D.vortici.filter((q) => q.t < 3); }
  if (D.coriandoli?.length) { const u = M.max(2, 3 * s); for (const c of D.coriandoli) { c.t += dt; if (c.z > 0) { c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.vz -= 9 * dt; c.vx *= 0.985; c.vy *= 0.985; c.vz = M.max(c.vz, -1.6); } g.globalAlpha = M.min(1, 5 - c.t); g.fillStyle = c.c; g.fillRect(X(c.x), Y(c.y) - M.max(0, c.z) * 32 * s, u * (0.4 + M.abs(M.sin(c.t * 9 + c.vx))), u); } g.globalAlpha = 1; D.coriandoli = D.coriandoli.filter((c) => c.t < 5); }
}
