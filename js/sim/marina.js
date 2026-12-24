// La guerra sul mare: pirati, cannonate, navi che affondano, porti presi di mira. Le navi dei villaggi si muovono in viaggi.js, qui si combatte.
import { L, GIORNO, STAGIONE, ANNO, T, rnd, rf, ri, prob, uno, lim, idx, dist } from './base.js';
import { racconta } from './cronaca.js';
import { abitanti, mod } from './villaggi.js';
import { muore, armaDi, ferisci } from './favilli.js';
import { acque, approdo, portoDi, rottaMare, muoviVia, inLotta, aTerra, carico } from './viaggi.js';

const NOMI = ['la Vedova Nera', 'il Dente Rotto', 'la Mala Sorte', 'il Corvo Ubriaco', 'la Senza Ritorno', 'il Gatto Zoppo', 'la Sirena Storta', 'il Vecchio Teschio', 'la Notte Lunga', 'il Pescecane'];
export const cannoni = (v) => !!v?.sa.polvere;
const forza = (w, v) => (v.sa.fucili ? 1.35 : 1) * Math.sqrt(mod(v, 'difesa'));
// quanto regge e quanto picchia una nave
const scafo = (R, q) => R.mezzi[q.k]?.scafo || 60;
export const navi = (w, R) => w.mezzi.filter((q) => R.mezzi[q.k]?.via === 'acqua' && w.terra[idx(q.x | 0, q.y | 0)] <= T.ACQUA);

// ---- i pirati ----
// la tana sta su una riva lontana da tutti; se un villaggio cresce troppo vicino, si trasloca
function tana(w) {
  const vivi = w.villaggi.filter((v) => abitanti(w, v).length), lontana = (x, y) => vivi.reduce((m, v) => Math.min(m, dist(v.x, v.y, x, y)), 1e9), min = L > 200 ? 34 : 20; if (w.tana && lontana(w.tana.x, w.tana.y) > min * 0.6) return w.tana;
  const mare = new Set(); for (const v of vivi) { const p = v.sa.vela && portoDi(w, v); if (p) mare.add(p.z); } let best = null, bd = min; const is = w.isole?.find((s) => s.tesoro); for (let k = 0; k < 60; k++) { const x = is && k < 40 ? Math.round(is.x + rf(w, -is.r, is.r)) : ri(w, 8, L - 9), y = is && k < 40 ? Math.round(is.y + rf(w, -is.r, is.r)) : ri(w, 8, L - 9); if (is && k >= 40 && best) break; if (w.terra[idx(x, y)] <= T.ACQUA) continue; const d = lontana(x, y); if (d <= bd) continue; const a = approdo(w, x, y, 6); if (!a || !mare.has(a.z)) continue; bd = Math.min(d, min * 3); best = { x: a.tx, y: a.ty, mx: a.x, my: a.y, z: a.z, t: w.t }; } return (w.tana = best);
}
export function stagioneMare(w, R) {
  w.pirati ||= []; const m = w.villaggi.filter((v) => v.sa.vela && abitanti(w, v).length > 6 && portoDi(w, v)); if (m.length >= 2) { const moderni = m.filter((v) => v.sa.radio).length > m.length * 0.6, max = moderni ? 0 : Math.min(4, 1 + Math.floor(navi(w, R).length / 5));
    if (w.pirati.length < max && prob(w, w.pirati.length ? 0.16 : 0.3)) { const t = tana(w); if (t) { const grande = m.some(cannoni) && prob(w, 0.6), q = { id: w.prossimo++, x: t.mx, y: t.my, dir: 1, via: null, att: ri(w, 40, 300), hp: grande ? 110 : 60, max: grande ? 110 : 60, g: grande ? 1 : 0, nome: uno(w, NOMI.filter((n) => !w.pirati.some((p) => p.nome === n))), s: 'tana', oro: 0, ric: 0 }; w.pirati.push(q); if (!w.maipirati) { w.maipirati = 1; racconta(w, 'pirati', 3, 'Una vela con un teschio bianco esce dalla nebbia. Nessuno sa di chi sia, e nessuno va a chiedere.', q); } } } }
  // le navi perse si ricostruiscono, se c'è il legno
  for (const e of w.edifici) { const d = R.edifici[e.k]; if (!d.mezzo || !e.fatto || R.mezzi[d.mezzo]?.via !== 'acqua' || w.mezzi.some((q) => q.b === e.id)) continue; const v = w._.vil.get(e.v); if (!v || !abitanti(w, v).length || !(v.m.legno > 24) || !prob(w, 0.4)) continue; v.m.legno -= 20; w.mezzi.push({ id: w.prossimo++, k: d.mezzo, v: v.id, b: e.id, x: e.x, y: e.y, tx: null, ty: null, dir: 1, att: 60, fuori: 0 }); }
}
const versoTana = (w, q) => { q.via = null; aGalla(w, q); const t = tana(w); q.s = 'ritorno'; q.preda = 0; const r = t && rottaMare(w, q.x, q.y, t.mx, t.my); if (r) q.via = r; else { q.att = 200; q.s = 'tana'; } };
// una nave finita sulla riva torna sull'acqua più vicina, o alla tana
function aGalla(w, q) { if (w.terra[idx(q.x | 0, q.y | 0)] <= T.ACQUA) return true; for (let r = 1; r < 9; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const x = (q.x | 0) + a, y = (q.y | 0) + b; if (x > 1 && y > 1 && x < L - 2 && y < L - 2 && acque(w).z[idx(x, y)] && acque(w).aree[acque(w).z[idx(x, y)]] >= 260) { q.x = x + 0.5; q.y = y + 0.5; return true; } } const t = tana(w); if (t) { q.x = t.mx; q.y = t.my; } return !!t; }
function tickPirata(w, R, q) {
  if (q.chi) return; if (q.mio) { const p = w._.id.get(q.mio); if (p && !p.morto) return; delete q.mio; q.via = null; q.s = 'giro'; q.att = 20; } if (q.freno > w.t) return;
  if (!q.via && w.t % 8 === 0) aGalla(w, q);
  if (q.ric > 0) q.ric--; if (q.s === 'caccia') { const p = w.mezzi.find((m) => m.id === q.preda); if (!p || p.hp <= 0 || p.salva > w.t || w.t > q.lim || !p.fuori && dist(p.x, p.y, q.x, q.y) > 12) return versoTana(w, q); const d = dist(p.x, p.y, q.x, q.y); if (d < 4.6) { if (d > 2 && !q.via) q.dir = p.x < q.x ? -1 : 1; q.via = null; if (p.hp !== undefined && p.hp < scafo(R, p) * 0.4) return abborda(w, R, q, p); return; } if (!q.via || w.t % 48 === 0) { const r = rottaMare(w, q.x, q.y, p.x, p.y); if (!r) return versoTana(w, q); q.via = r; } muoviVia(q, q.g ? 0.15 : 0.18); return; }
  if (q.via) { if (muoviVia(q, q.s === 'ritorno' ? 0.15 : 0.13)) { if (q.s === 'giro' && w.t % 40 === 0 && q.hp > q.max * 0.6) preda(w, R, q); return; } if (q.s === 'ritorno') { q.s = 'tana'; q.att = ri(w, 300, 900); q.oro = 0; } else if (q.s === 'razzia') { q.att = 200; q.s = 'sbarco'; } else { q.att = ri(w, 20, 90); if (prob(w, 0.4)) versoTana(w, q); } return; }
  if (q.att > 0) { q.att--; if (q.s === 'tana' && q.hp < q.max) q.hp += 0.12; return; }
  if (q.s === 'sbarco') return saccheggia(w, R, q); if (q.hp < q.max * 0.7 && q.s !== 'tana') return versoTana(w, q);
  if (q.s === 'giro' && preda(w, R, q)) return; const z = acque(w).z[idx(q.x | 0, q.y | 0)];
  if (prob(w, 0.16)) { const v = uno(w, w.villaggi.filter((v) => abitanti(w, v).length > 5)), p = v && portoDi(w, v); if (p && p.z === z && (!L || dist(p.x, p.y, q.x, q.y) < 150)) { const r = rottaMare(w, q.x, q.y, p.x, p.y); if (r) { q.via = r; q.s = 'razzia'; q.o = v.id; return; } } }
  for (let k = 0; k < 10; k++) { const v = uno(w, w.villaggi), p = v && portoDi(w, v), x = lim(Math.round((p?.x ?? q.x) + rf(w, -26, 26)), 3, L - 4), y = lim(Math.round((p?.y ?? q.y) + rf(w, -26, 26)), 3, L - 4); if (acque(w).z[idx(x, y)] !== z || acque(w).costa[idx(x, y)]) continue; const r = rottaMare(w, q.x, q.y, x, y); if (r) { q.via = r; q.s = 'giro'; return; } } q.att = 120;
}
function preda(w, R, q) { let b = null, bd = 24; for (const m of w.mezzi) { if (!m.via || m.chi || m.hp <= 0 || m.salva > w.t || R.mezzi[m.k]?.via !== 'acqua') continue; const d = dist(m.x, m.y, q.x, q.y); if (d < bd) { bd = d; b = m; } } if (!b) return false; q.s = 'caccia'; q.preda = b.id; q.lim = w.t + 700; q.via = null; aGalla(w, q); return true; }
function abborda(w, R, q, p) { const v = w._.vil.get(p.v), c = p.car?.r ? R.risorse[p.car.r]?.nome.toLowerCase() : null; q.oro += p.car?.n || 0; p.car = null; p.hp = Math.max(p.hp, 12); p.salva = w.t + 900; if (prob(w, 0.35)) { p.hp = 0; affonda(w, R, p, q); } else racconta(w, 'pirati', 2, `${su(q.nome)} abborda una nave di ${v?.nome || 'nessuno'}${c ? ` e si prende il carico: ${c}` : ''}. L'equipaggio torna a casa a remi.`, q); versoTana(w, q); }
function saccheggia(w, R, q) { const v = w._.vil.get(q.o), c = {}; if (v && abitanti(w, v).length) { let n = 0; for (const r in v.m) if (v.m[r] > 6 && n < 16) { const k = Math.min(6, v.m[r] * 0.25); v.m[r] -= k; n += k; } q.oro += n; v.umore = Math.max(0, v.umore - 6); racconta(w, 'pirati', 2, uno(w, [`I pirati de${su(q.nome).toLowerCase().startsWith('il') ? 'l' : 'lla'} ${q.nome.split(' ').slice(1).join(' ')} sbarcano a ${v.nome}. All'alba mancano le provviste, e una canzone resta in testa a tutti.`, `Una bandiera nera davanti a ${v.nome}. Chi può si chiude in casa, chi non può corre nei campi.`]), q); w.scontro = { x: q.x, y: q.y, t: w.t, da: w.t, a: 0, o: v.id, mare: 1 }; } versoTana(w, q); }
const su = (n) => n[0].toUpperCase() + n.slice(1);

// ---- le cannonate ----
export const ostili = (w, a, b) => { if (a === b) return false; if (!a.v || !b.v) return a.v !== b.v; if (a.v === b.v) return false; const va = w._.vil.get(a.v), vb = w._.vil.get(b.v); return !!va && !!vb && inLotta(w, va, vb); };
function spara(w, R, a, b, danno, mira, k) {
  const ok = prob(w, mira); w.colpi = (w.colpi || []).filter((c) => w.t - c.t < 60); const n = k === 'palla' ? (a.g || R.mezzi[a.k]?.scafo > 90 ? 3 : 2) : 2; for (let i = 0; i < n; i++) w.colpi.push({ x0: +(a.x + (i - 1) * 0.5).toFixed(2), y0: +a.y.toFixed(2), x: +(b.x + (ok ? rf(w, -0.7, 0.7) : rf(w, -2.4, 2.4))).toFixed(2), y: +(b.y + (ok ? 0 : rf(w, 0.4, 1.6))).toFixed(2), t: w.t + i * 2, p: 1, d: k === 'palla' ? 9 : 11, h: k === 'palla' ? 26 : 60, m: ok ? 1 : 2, f: k === 'palla' ? 0 : 1 }); a.sparo = w.t; a.dir = b.x < a.x ? -1 : 1; if (ok) b.hp -= danno; b.colpita = w.t;
  const sc = w.scontro; w.scontro = { x: +((a.x + b.x) / 2).toFixed(1), y: +((a.y + b.y) / 2).toFixed(1), t: w.t, da: sc && w.t - sc.t < 200 && sc.mare ? sc.da : w.t, a: a.v || 0, o: b.v || 0, mare: 1 };
}
const bocca = (w, R, q) => { if (!q.v) return q.g ? [17, 0.5, 'palla', 34, 6.8] : [11, 0.45, 'palla', 38, 6]; const v = w._.vil.get(q.v), d = R.mezzi[q.k]; if (cannoni(v)) return [(d.scopo === 'guerra' ? 20 : 11) * forza(w, v), v.sa.fucili ? 0.6 : 0.48, 'palla', d.scopo === 'guerra' ? 32 : 44, d.scopo === 'guerra' ? 7.4 : 6.2]; return armaDi(v) ? [6, 0.5, 'freccia', 40, 5.6] : null; };
// i pirati tirano anche a terra: a chi sta sulla riva, alle barche piccole e alle case vicine al mare
function versoRiva(w, R, a) {
  const io = w.giu && w._.id.get(w.giu), vic = (o, r) => Math.abs(o.x - a.x) < r && Math.abs(o.y - a.y) < r && dist(o.x, o.y, a.x, a.y) < r; let b = io && !io.dentro && !io.morto && !io.guida && vic(io, 8) ? io : null; if (!b) { const l = w.gente.filter((o) => !o.dentro && !o.morto && !o.nave && !o.perso && o.v > 0 && vic(o, 6.5)); if (l.length && prob(w, 0.4)) b = uno(w, l); }
  if (b) { a.carica_ = w.t + (b === io ? 46 : 110) + ri(w, 0, 20); const f = { x: b.x, y: b.y, hp: 1, v: b.v }; spara(w, R, a, f, 1, b === io ? 0.5 : 0.35, 'palla'); if (f.hp < 1) ferisci(w, R, b, rf(w, 16, 34), 'scoppio'); return; }
  const l = w.edifici.filter((e) => e.fatto && !R.edifici[e.k].piano && !R.edifici[e.k].centro && !R.edifici[e.k].meraviglia && dist(e.x + e.w / 2, e.y + e.h / 2, a.x, a.y) < 8.5); a.carica_ = w.t + 120; if (!l.length || !prob(w, 0.5)) return; const e = uno(w, l), f = { x: e.x + e.w / 2, y: e.y + e.h / 2, hp: 1, v: e.v }; spara(w, R, a, f, 1, 0.6, 'palla'); if (f.hp < 1) e.hp -= rf(w, 4, 10);
}
const spazza = (w) => { if (w._.affondate) { w._.affondate = false; w.mezzi = w.mezzi.filter((q) => !(q.hp <= 0)); w.pirati = w.pirati.filter((q) => q.hp > 0); } };
export function tickMare(w, R) {
  const P = w.pirati ||= []; for (const q of P) tickPirata(w, R, q); spazza(w); if (w.t % 4) return;
  const N = [...navi(w, R), ...P]; for (const q of N) if (q.hp === undefined) q.hp = scafo(R, q);
  // le navi in mare si tengono alla larga l'una dall'altra
  const A = acque(w), fuori = N.filter((q) => q.v ? q.fuori || q.via : q.s !== 'tana'); for (let i = 0; i < fuori.length; i++) for (let j = i + 1; j < fuori.length; j++) { const a = fuori[i], b = fuori[j], dx = b.x - a.x, dy = b.y - a.y; if (Math.abs(dx) > 4 || Math.abs(dy) > 2.2) continue; const k = (dy || (a.id < b.id ? 1 : -1)) < 0 ? -1 : 1, h = dx < 0 ? -1 : 1; for (const [q, z] of [[a, -1], [b, 1]]) { const x = q.x + h * z * 0.12, y = q.y + k * z * 0.2; if (x > 1 && y > 1 && x < L - 2 && y < L - 2 && !A.blw[idx(x | 0, y | 0)]) { q.x = x; q.y = y; } } }
  for (const a of N) { if (a.hp <= 0 || a.chi || a.mio || (a.carica_ || 0) > w.t || a.salva > w.t) continue; if (!a.v && a.s === 'tana') { /* all'ancora sparano solo a chi gioca */ const io = w.giu && w._.id.get(w.giu); if (io && !io.dentro && !io.morto && !io.guida && dist(io.x, io.y, a.x, a.y) < 8) versoRiva(w, R, a); continue; } const b_ = bocca(w, R, a); if (!b_) continue; let b = null, bd = b_[4]; for (const q of N) { if (q === a || q.hp <= 0 || q.salva > w.t || !q.v && q.s === 'tana' || q.mio && !q.chi || !ostili(w, a, q)) continue; const d = dist(a.x, a.y, q.x, q.y); if (d < bd) { bd = d; b = q; } }
    if (b) { a.carica_ = w.t + b_[3] + ri(w, 0, 14); spara(w, R, a, b, b_[0] * rf(w, 0.7, 1.3), b_[1], b_[2]); if (b.hp <= 0) affonda(w, R, b, a); }
    else if (!a.v) versoRiva(w, R, a);
    else if (a.v && R.mezzi[a.k].scopo === 'guerra' && a.scopo === 'assedio' && a.fuori && inLotta(w, w._.vil.get(a.v), w._.vil.get(a.o) || { id: 0 }) && cannoni(w._.vil.get(a.v))) { const l = w.edifici.filter((e) => e.v === a.o && e.fatto && !R.edifici[e.k].piano && !R.edifici[e.k].centro && dist(e.x, e.y, a.x, a.y) < 13); if (l.length) { const e = uno(w, l); a.carica_ = w.t + 60; const f = { x: e.x + e.w / 2, y: e.y + e.h / 2, hp: 1, v: e.v }; spara(w, R, a, f, 0, 0.7, 'palla'); if (f.colpita) e.hp -= rf(w, 6, 16) * (R.edifici[e.k].meraviglia ? 0.4 : 1); } } }
  // le batterie costiere
  for (const e of w._.batterie ||= []) { if (!e.fatto || e.hp <= 0 || (e.carica_ || 0) > w.t) continue; const v = w._.vil.get(e.v); if (!v) continue; const me = { x: e.x + e.w / 2, y: e.y + 0.6, v: e.v, g: 1 }; let b = null, bd = 11; for (const q of N) { if (q.hp <= 0 || q.mio && !q.chi || !ostili(w, me, q)) continue; const d = dist(me.x, me.y, q.x, q.y); if (d < bd) { bd = d; b = q; } } if (b) { e.carica_ = w.t + 40; spara(w, R, me, b, rf(w, 14, 26), 0.55, 'palla'); if (b.hp <= 0) affonda(w, R, b, me); } }
  spazza(w);
}
export function affonda(w, R, q, chi) {
  q.hp = 0; w._.affondate = true; w.relitti = (w.relitti || []).slice(-14); w.relitti.push({ x: +q.x.toFixed(2), y: +q.y.toFixed(2), t: w.t, k: q.k || (q.g ? 'pirata' : 'corsaro'), v: q.v || 0, dir: q.dir }); const v = w._.vil.get(q.v), n = w._.vil.get(chi?.v); let persi = 0;
  for (const id of q.gente || []) { const p = w._.id.get(id); if (!p || p.morto) continue; if (prob(w, 0.7)) { const a = approdo(w, q.x, q.y, 30); aTerra(w, p, a?.tx ?? (v?.x ?? 1) + 1, a?.ty ?? (v?.y ?? 1) + 3); p.hp = Math.min(p.hp, 45); p.bio.push({ t: w.t, s: 'naufraga e torna a riva a nuoto' }); } else { p.nave = 0; muore(w, R, p, 'mare'); persi++; } } delete q.gente; if (v) v.nNavi = (v.nNavi || 0) + 1;
  if (v && n) { const k = v.id < n.id ? v.id + ':' + n.id : n.id + ':' + v.id, g = w.guerre?.[k]; if (g && !g.fine) { if (g.a === v.id) g.ma += persi; else g.mb += persi; g.navi = (g.navi || 0) + 1; } }
  const spesso = q.v && w.t - ((w.detto ||= {})['n' + q.v] ?? -1e9) < ANNO; if (q.v) w.detto['n' + q.v] = w.t;
  racconta(w, q.v ? 'mare' : 'pirati', q.v ? (spesso && !persi ? 1 : 2) : 3, q.v ? `${spesso ? uno(w, ['Un\'altra nave', 'Anche un\'altra nave']) : 'Una nave'} di ${v?.nome || 'nessuno'} va a fondo${n ? `, colpita ${cannoni(n) ? 'dai cannoni' : 'dalle frecce'} di ${n.nome}` : chi && !chi.v ? `, colpita ${chi.nome.startsWith('il ') ? 'dal ' + chi.nome.slice(3) : 'dal' + chi.nome}` : ''}.${persi ? ` ${persi === 1 ? 'Uno non torna' : persi + ' non tornano'} a riva.` : ' L\'equipaggio arriva a riva a nuoto.'}` : `${su(q.nome)} va a fondo con la bandiera ancora su${n ? `: ${n.nome} festeggia fino a tardi` : ''}.`, q);
  if (!q.v && n) { n.umore = Math.min(100, n.umore + 8); if (q.oro) { const r = Object.keys(n.m)[0]; if (r) n.m[r] += q.oro * 0.5; } }
}
