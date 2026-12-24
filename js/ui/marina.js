// Come si vede la guerra sul mare: pirati, bordate, navi colpite che bruciano e vanno a fondo. Solo disegno.
const SERIE = { pirata: 'pirata', corsaro: 'corsaro', galeone: 'galeone', corazzata: 'corazzata' };
import { T, idx } from '../sim/base.js'; import * as Vi from './viste.js';
const DURA = 260; // passi che una nave impiega ad andare giù (mezzo minuto a 1×)
const MAX = 1500; // poi del relitto non resta niente
export const vivo = (w, q) => w.t - q.t < MAX;

// lo sprite di una nave armata a seconda di come sta: spara, è appena colpita, è malconcia
// le navi da guerra di ogni popolo ed epoca: sei quadri (due di navigazione, bordata, colpita, in fiamme, a fondo)
export function flotta(D, w, m, max) {
  const v = w._.vil.get(m.v); if (!v) return null; const R = D.R.mezzi[m.k], era = v.era; let n = null; if (m.k === 'corazzata') n = era >= 6 ? 'incrociatore' : 'corazzata'; else if (m.k === 'galeone') n = era >= 6 ? 'incrociatore' : 'galeone'; else if (m.k === 'veliero') n = era >= 6 ? null : v.cul === 'gelo' ? 'drakkar' : v.cul === 'sabbia' ? 'dhow' : v.cul === 'riva' ? 'proa' : era >= 3 ? 'sloop' : 'galea'; if (!n || !D.a[`gn__${n}_0`]) return null;
  const e = w.t - (m.colpita ?? -99) + D.quota(w), sp = w.t - (m.sparo ?? -99) + D.quota(w); let i = m.via && Math.sin(D.t_ * 3 + m.id) > 0 ? 1 : 0; if (m.hp !== undefined && m.hp < max * 0.42) i = 4; if (e < 5) i = 3; if (sp < 5 && i !== 4) i = 2; return D.tinto(`gn__${n}_${i}`, 'c' + v.colore) || `gn__${n}_${i}`;
}
const ALTRE = { veliero: ['na_eolica', 'na_catamarano', 'na_cristallo'], vaporetto: ['na_traghetto', 'na_crociera', 'na_isola'], barca: ['na_motovedetta', 'na_yacht', 'na_hover'] };
export const moderna = (D, w, m) => { const v = w._.vil.get(m.v), l = v && v.era >= 6 && ALTRE[m.k]; const n = l && l[v.era >= 9 ? 2 : v.era >= 7 ? 1 : 0]; return n && D.a[n] ? n : null; };
// mentre si sparano le navi non stanno mai ferme: scarrocciano lente, una da una parte e una dall'altra
export function deriva(w, m, t) { const e = w.t - Math.max(m.sparo ?? -1e9, m.colpita ?? -1e9); if (e > 90) return [0, 0]; const k = Math.min(1, (90 - e) / 30), f = t * 0.32 + (m.id % 7); const x = Math.sin(f) * 1.15 * k, y = Math.cos(f * 0.8) * 0.45 * k, i = idx(Math.max(0, (m.x + x) | 0), Math.max(0, (m.y + y) | 0)); return w.terra[i] <= T.ACQUA ? [x, y] : [0, 0]; }
export function aspetto(D, w, m, base, k, max) {
  const f = SERIE[k], a = D.a; if (!f) return base;
  if (m.colpita && w.t - m.colpita < 5 && a[`nf_${f}_1`]) return `nf_${f}_1`;
  if (m.sparo && w.t - m.sparo < 6 && a[`na_${f}_fuoco`]) return `na_${f}_fuoco`;
  if (m.hp !== undefined && m.hp < max * 0.45 && a[`nf_${f}_2`]) return `nf_${f}_2`;
  return base;
}
// fumo e fiamme per le navi che non hanno i loro fotogrammi
export function ferite(D, w, m, x, y, s, max, dt) {
  if (m.hp === undefined || m.hp >= max * 0.6 || s < 0.25) return; const grave = m.hp < max * 0.35; if (Math.random() < dt * (grave ? 5 : 2)) D.fumo(m.x + Math.random() * 0.8 - 0.4, m.y - 0.9, grave ? 1 : 0.6);
  if (grave && D.a.u_fiamma && !SERIE[m.k]) { D.sp('u_fiamma', x - 6 * s, y - 14 * s, s, 0, 0.4 + Math.sin(D.ora_ * 9 + (m.id || 0)) * 0.05); D.luci.push([m.x, m.y - 0.5, 2.4, '#ff9a4a']); }
}
export function pirata(D, w, q, X, Y, s, t, dt, vel) {
  D.ora_ = t; const k = q.g ? 'pirata' : 'corsaro', n0 = D.a['na_' + k] ? 'na_' + k : 'nave_vela'; if (!D.a[n0]) return; const n = aspetto(D, w, q, n0, k, q.max), [da, db] = deriva(w, q, t), p = D.liscia(q, q.x, q.y, dt), x = X(p.x + da), y = Y(p.y + db) + 8 * s + Math.sin(t * 1.4 + q.id) * 1.8 * s, a = D.a[n0];
  if (q.via) D.scia(x, y, s, t, q.dir, a[2] * s); { const vs = Vi.sprite(D, n, Vi.verso('x' + q.id, p.x, p.y)); D.sp(vs || n, x, y, s, vs ? 0 : q.dir < 0, 1.3); } ferite(D, w, { ...q, k }, x, y, s, q.max, dt); D.luci.push([p.x - q.dir * 1.2, p.y - 1, 2, '#ff9a5c']); D.cand.push([x, y - 34 * s, 40 * s, 'x', q]);
}
export function relitto(D, w, q, X, Y, s, t) {
  const e = w.t - q.t; if (e < 0 || e > MAX) return; const g = D.g, x = X(q.x), y = Y(q.y) + 8 * s, f = SERIE[q.k];
  if (e < DURA) {
    const k = e / DURA; if (Math.random() < 0.12 && s > 0.25 && k < 0.7) D.fumo(q.x + Math.random() - 0.5, q.y - 0.8, 1.1 - k); if (k < 0.6) D.luci.push([q.x, q.y - 0.6, 3 * (1 - k), '#ff9a4a']);
    if (f && D.a[`nf_${f}_3`]) { const i = 3 + Math.min(3, Math.floor(k * 4)), u = k * 4 % 1; g.globalAlpha = i === 6 ? 1 - u * 0.5 : 1; D.sp(`nf_${f}_${i}`, x, y + (i < 6 ? u * 5 : u * 8) * s + Math.sin(t * 2) * s, s, q.dir < 0, 1); g.globalAlpha = 1; }
    else if (q.v && flotta(D, w, { ...q, id: 0, hp: 1 }, 60)) { const n = flotta(D, w, { ...q, id: 0, hp: 1 }, 60).replace(/_\d#/, '_5#'), nn = D.tinto(n.split('#')[0], n.split('#')[1]), a = D.a[nn]; if (a) { g.save(); g.beginPath(); g.rect(x - a[2] * s, y - a[3] * 1.6 * s, a[2] * 2 * s, a[3] * 1.6 * s + 5 * s); g.clip(); g.translate(x, y + a[3] * Math.max(0, k - 0.25) * 1.2 * s + Math.sin(t * 2) * s); g.rotate((q.dir < 0 ? 1 : -1) * k * 0.35); D.sp(nn, 0, 0, s, q.dir < 0, 1); g.restore(); if (k > 0.5 && D.a.rl_gorgo) { g.globalAlpha = Math.min(1, (k - 0.5) * 3) * 0.9; D.sp('rl_gorgo', x, y + 10 * s, s, Math.sin(t * 4) > 0, 0.8 + Math.sin(t * 3) * 0.05); g.globalAlpha = 1; } } }
    else { const n = q.k === 'nave_vela' && D.a.na_nave_affonda && k > 0.2 ? 'na_nave_affonda' : D.nave(w, q); { const a = D.a[n]; g.save(); g.beginPath(); g.rect(x - a[2] * s, y - a[3] * 1.6 * s, a[2] * 2 * s, a[3] * 1.6 * s); g.clip(); g.translate(x, y + a[3] * k * 1.05 * s); g.rotate((q.dir < 0 ? 1 : -1) * (n === 'na_nave_affonda' ? 0 : Math.min(0.75, k * 1.3))); D.sp(n, 0, 0, s, n === 'na_nave_affonda' ? q.dir < 0 : D.versoDi(n, q.dir), 1); g.restore(); } }
    if (s > 0.25) { g.fillStyle = '#d8f6ee'; for (let i = 0; i < 9; i++) { const c = (t * 0.9 + i * 0.37) % 1; g.globalAlpha = 0.8 * (1 - c); const r = Math.max(1, (2 + i % 3) * s); g.fillRect(Math.round(x + Math.sin(i * 2.3) * 34 * s), Math.round(y - c * 10 * s), r, r); } g.globalAlpha = 1; }
  } else if (D.a.rl_scialuppa) { const k = (e - DURA) / (MAX - DURA), h = (q.t * 7 + (q.x * 10 | 0)) % 97, R_ = ['rl_albero', 'rl_barile', 'rl_asse', 'rl_prua']; g.globalAlpha = Math.min(1, (1 - k) * 2); const b = (n, dx, dy, i) => D.sp(n, x + (dx + Math.sin(t * 0.4 + i) * 0.15 + k * dx * 0.5) * 32 * s, y + dy * 32 * s + Math.sin(t * 1.5 + i * 2) * 2 * s, s, i % 2, 0.9); b(R_[h % 4], -0.9, -0.3, 1); b(R_[(h + 1) % 3], 0.8, 0.35, 2); if (k < 0.7) b('rl_scialuppa', 0.2 + k * 2.4, 0.7, 3); g.globalAlpha = 1;
  } else if (D.a.na_relitto) { const k = (e - DURA) / (MAX - DURA); g.globalAlpha = Math.min(1, (1 - k) * 2); D.sp('na_relitto', x, y + Math.sin(t * 1.3 + q.x) * 1.5 * s, s, q.dir < 0, 1); g.globalAlpha = 1; }
}
// dove arriva il colpo: una colonna d'acqua se è a vuoto, schegge e fumo se centra
export function schizzi(D, w, X, Y, s) {
  for (const c of w.colpi || []) { if (!c.m) continue; const e = w.t - c.t - (c.d || 26); if (e < 0 || e > 9) continue; const x = X(c.x), y = Y(c.y), k = (e + D.quota(w)) / 10;
    const S = (D.visti.schi ||= new Set()), qq = c.t + ':' + c.x + ':' + c.y; if (S.size > 500) S.clear(); if (!S.has(qq) && D.a.fx_acqua_0 && !c.f) { S.add(qq); if (c.m === 2) D.fxs('fx_acqua', c.x, c.y + 0.3, 0.75, 0.9 + Math.random() * 0.3); else { D.fxs('fx_botto', c.x, c.y - 0.1, 0.5, 0.62); D.fxs('fx_schegge', c.x + 0.3, c.y - 0.6, 0.5, 0.9); D.fxs('fx_acqua', c.x + 0.8, c.y + 0.5, 0.7, 0.55); } } if (c.m === 2) { if (D.a.na_spruzzo && c.f) { D.g.globalAlpha = 1 - k * k; D.sp('na_spruzzo', x, y + 6 * s, s, 0, Math.sin(Math.min(1, k * 1.4 + 0.15) * Math.PI * 0.75) * (c.f ? 0.4 : 1)); D.g.globalAlpha = 1; } }
    else if (0) { const r = (6 + e * 4) * s; D.g.fillStyle = '#ff7a45'; D.g.fillRect(x - r, y - 18 * s - r / 2, r * 2, r); D.g.fillRect(x - r / 2, y - 18 * s - r, r, r * 2); D.g.fillStyle = '#ffe9b0'; D.g.fillRect(x - r / 2, y - 18 * s - r / 2, r, r); D.luci.push([c.x, c.y - 0.6, 4, '#ffb765']); } }
}
export function tana(D, w, X, Y, s, t) { const q = w.tana; if (!q || !D.a.na_tana || !w.maipirati) return; const x = X(q.x), y = Y(q.y) + 10 * s; D.sp('na_tana', x, y, s, q.mx < q.x, 1); D.luci.push([q.x, q.y - 0.8, 3.4 + Math.sin(t * 3) * 0.2, '#8affc4']); if (w.pirati?.some((p) => p.oro > 0 || p.ric) && D.a.na_forziere) D.sp('na_forziere', x + 30 * s, y + 4 * s, s, 0, 1); }
