// Quando un popolo diventa industriale il verde si ritira: cemento intorno alle case, pochi alberi, terra battuta dalle ruote.
import { L, T, idx, dentro, dist, prob, rnd, destino, lim } from './base.js';
import { abitanti, riordina } from './villaggi.js';
import { stradeCitta } from './vie.js';
const RAGGIO = { 5: 8, 6: 15, 7: 25, 8: 20, 9: 18, 10: 14 }; // le epoche del futuro sanno di nuovo piantare alberi
export const raggioCitta = (w, v) => (L >= 384 ? (RAGGIO[v.era] || 0) * lim(abitanti(w, v).length / 30, 0.45, 1.15) : 0);
const selvatica = (R, b) => { const s = R.specie[b.k]; return s && !['domestico', 'volante'].includes(s.indole) && !b.v; };
const h = (x, y) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
// 0 natura, 1 periferia, 2 città. Non si salva: dipende solo da dove sono i popoli e da che epoca vivono
export function mappaCitta(w) {
  const m = new Uint8Array(L * L); let firma = 7; for (const v of w.villaggi) { const r = raggioCitta(w, v); if (r < 3) continue; const q = Math.round(r); firma = (Math.imul(firma, 31) + v.id * 64 + q) | 0; const R = Math.ceil(r * 1.5);
    for (let y = v.y - R; y <= v.y + R; y++) for (let x = v.x - R; x <= v.x + R; x++) { if (!dentro(x, y)) continue; const i = idx(x, y), t = w.terra[i]; if (t <= T.ACQUA || t === T.MONTE || t === T.VETTA) continue; const d = Math.hypot(x - v.x - 1, (y - v.y - 1) * 1.1) / r + (h(x >> 2, y >> 2) - 0.5) * 0.42; if (d < 0.86) m[i] = 2; else if (d < 1.4 && !m[i]) m[i] = 1; } }
  w._.citta = m; w._.vCitta = firma; return m;
}
export function riordinaCitta(w, R, v) { riordina(w, R, v); stradeCitta(w, R, v, 2); } // una città per passo: tutte insieme fermavano il gioco per un decimo di secondo
export function stagioneCitta(w, R) {
  const m = mappaCitta(w); let via = 0; const tieni = w.nodi.filter((n) => { const c = m[idx(n.x, n.y)]; if (!c || n.sx !== undefined) return true; const d = R.nodi[n.k]; if (!d?.albero && !d?.rigenera && !d?.decoro && c < 2) return true; if (h(n.x * 7 + 3, n.y * 5 + 1) < (c === 2 ? 0.04 : 0.3) || !prob(w, c === 2 ? 0.45 : 0.2)) return true; via++; return false; });
  if (via) { w.nodi = tieni; w._.sporco = true; w.maxAlberi = Math.max(200, (w.maxAlberi || 0) - via * 0.9); w.maxPiante = Math.max(120, (w.maxPiante || 0) - via * 0.1); }
  if (w.bestie.some((b) => selvatica(R, b) && m[idx(b.x | 0, b.y | 0)] === 2)) w.bestie = w.bestie.filter((b) => { if (!selvatica(R, b) || m[idx(b.x | 0, b.y | 0)] !== 2 || !prob(w, 0.6)) return true; w._.be?.delete(b.id); return false; }); // gli animali selvatici stanno alla larga
  // le città non tagliano più: comprano da lontano, e il cibo arriva dalle fabbriche
  for (const v of w.villaggi) { if (v.era < 5 || v.era > 8) continue; const n = abitanti(w, v).length; if (!n) continue; for (const [r, k] of [['legno', 0.5], ['pietra', 0.5], ['fibra', 0.15], ['pane', v.era > 5 ? 1.1 : 0.4], ...R.elRisorse.filter((r) => r.tipo === 'materiale' && !['legno', 'pietra', 'fibra'].includes(r.id) && (v.m[r.id] || 0) < 30).map((r) => [r.id, 0.12])]) if (R.risorse[r]) v.m[r] = Math.min(Math.max(v.m[r] || 0, 70 + n), (v.m[r] || 0) + n * k); }
}
