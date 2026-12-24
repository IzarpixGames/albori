// Chi sente uno sparo o vede cadere un fulmine scappa, o almeno ci prova. Chi è di guardia, in guerra o viene a cercarti resta al suo posto.
import { L, rf, lim, dist } from './base.js'; import { vai, emo } from './favilli.js';
const RESTA = new Set(['guerra', 'razzia', 'giustizia', 'difendi', 'presidio', 'segue', 'arresto', 'corpo', 'portato', 'cadavere']);
export function panico(w, x, y, r, ic = 'u_teschio', chi = null) {
  const l = []; for (const p of w.gente) { if (p === chi || p.id === w.giu || Math.abs(p.x - x) > r || p.dentro || p.morto || p.nave || p.barca || p.perso || p.hp <= 0 || p.con && p.con === chi?.id || RESTA.has(p.f?.k) || (chi && (p.pa === chi.id || p.segue === chi.id)) || (p.f?.corre && p.via?.length > 4)) continue; const d = dist(p.x, p.y, x, y); if (d < r) l.push([d, p]); }
  l.sort((a, b) => a[0] - b[0] || a[1].id - b[1].id); for (const [d, p] of l.slice(0, 30)) {
    const a = d < 0.4 ? rf(w, 0, 6.28) : Math.atan2(p.y - y, p.x - x), lontano = r * 0.7 + 6; p.st = 'fermo'; p.via = null; p.car = null; p.att = 0; p.con = 0; let via = false;
    for (const [z, k] of [[rf(w, -0.4, 0.4), 1], [0.9, 0.8], [-0.9, 0.8], [1.6, 0.6], [-1.6, 0.6]]) { p.f = { k: 'fuggi', corre: 1 }; if ((via = vai(w, p, lim(p.x + Math.cos(a + z) * lontano * k, 2, L - 3), lim(p.y + Math.sin(a + z) * lontano * k * 0.8, 2, L - 3)))) break; }
    if (via) emo(w, p, ic, 40); else p.f = null; }
}
