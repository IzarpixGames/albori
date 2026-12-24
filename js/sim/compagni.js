// Chi va in giro con te: un cane, un cavallo da montare, un carro o una nave da guidare.
// w.compagni: { id, k, di (il padrone), x, y, dir, nome }. p.monta: il cavallo su cui si è saliti. p.guida: { t: 'carro' | 'nave', id }.
import { L, T, LUCE, rf, prob, idx, dist, lim, dentro } from './base.js';
import { percorso, libera } from './strade.js'; import { acque } from './viaggi.js'; import { nuovaBestia, feroce } from './bestie.js'; import { nomePersona } from './nomi.js'; import { racconta } from './cronaca.js'; import { abilita, emo } from './favilli.js'; import { abitanti } from './villaggi.js';

const DOMA = { lupo: ['cane', ['carne', 'pesce']], cavallo: ['cavallo', ['grano', 'bacche', 'funghi', 'pane', 'miele']] };
export const esca = (p, k) => DOMA[k]?.[1].find((r) => (p.sacco?.[r] || 0) >= 1);
export const suo = (w, p, k) => (w.compagni || []).find((c) => c.di === p.id && c.k === k);
export const domabile = (w, p, b) => !!DOMA[b.k] && !b.v && !b.morta && !suo(w, p, DOMA[b.k][0]);

// si offre da mangiare, una volta e un'altra ancora, finché si fida
export function offri(w, R, p, b) {
  const r = esca(p, b.k); if (!r) return 'esca'; p.sacco[r] -= 1; if (p.sacco[r] < 0.05) delete p.sacco[r]; b.calma = w.t + 160; b.pr = 0; b.via = null; b.tx = b.x; b.ty = b.y; b.dir = p.x < b.x ? -1 : 1; b.fid = (b.fid || 0) + rf(w, 24, 42) + abilita(p, 'alleva') * 20;
  if (b.fid < 100) { emo(w, p, 'u_cura', 30); return true; } b.preso = 1; b.morta = true; w._.sporcoBe = true; const k = DOMA[b.k][0], c = { id: w.prossimo++, k, di: p.id, x: b.x, y: b.y, dir: b.dir, g: { ...b.g, r: 0 }, nome: nomePersona(w, prob(w, 0.5) ? 'f' : 'm'), att: 0 };
  (w.compagni ||= []).push(c); p.bio.push({ t: w.t, s: k === 'cane' ? `si fa seguire da un lupo, e lo chiama ${c.nome}` : `doma un cavallo, e lo chiama ${c.nome}` }); racconta(w, 'incontro', 2, k === 'cane' ? `Un lupo mangia dalla mano di ${p.nome} e non se ne va più. Si chiama ${c.nome}.` : `${p.nome} appoggia la mano sul collo di un cavallo, e il cavallo resta. Si chiama ${c.nome}.`, p, p.id); emo(w, p, 'u_cura', 90); return 'amico';
}
export function tickCompagni(w, R) {
  let via = false; for (const c of w.compagni) {
    const p = w._.id.get(c.di); if (!p || p.morto) { via = c.fine = true; const v = w.villaggi.filter((o) => abitanti(w, o).length && !o.al).sort((a, b) => dist(a.x, a.y, c.x, c.y) - dist(b.x, b.y, c.x, c.y))[0]; if (c.k !== 'cane') nuovaBestia(w, c.k, c.x, c.y, c.g, 0); else if (v) nuovaBestia(w, 'cane', c.x, c.y, c.g, v.id); w._.be = new Map(w.bestie.map((b) => [b.id, b])); continue; }
    c.giu = p.monta === c.id || !!p.nave || !!p.barca || w.terra[idx(p.x | 0, p.y | 0)] <= T.ACQUA; if (c.giu) { c.x = p.x; c.y = p.y; c.dir = p.dir; c.via = null; continue; }
    if (c.k === 'cane' && (w.t + c.id) % 16 === 0 && w.bestie.some((b) => !b.v && !b.morta && Math.abs(b.x - c.x) + Math.abs(b.y - c.y) < 10 && feroce(R.specie[b.k] || {}))) c.abbaia = w.t + 26; // avverte prima che ci si accorga
    const d = dist(p.x, p.y, c.x, c.y), lon = c.k === 'cane' ? 2.2 : 3; if (d > 18) { const q = libera(w._.bl, p.x + (p.dir > 0 ? -1.4 : 1.4), p.y + 0.4); if (q) { [c.x, c.y] = q; } c.via = null; continue; }
    if (d < lon) { c.via = null; c.po = p.st === 'dorme' ? 'giace' : ''; continue; } c.po = ''; if (!c.via || (w.t + c.id) % 10 === 0) { const x = p.x + (c.x < p.x ? -1 : 1) * 1.2, y = p.y + 0.3; c.via = percorso(w._.bl, c.x, c.y, ...(dentro(x | 0, y | 0) && !w._.bl[idx(x | 0, y | 0)] ? [x, y] : [p.x, p.y])); if (!c.via) continue; }
    const s = Math.min(c.k === 'cane' ? 0.34 : 0.44, d * 0.16 + 0.1), dx = c.via[0] - c.x, dy = c.via[1] - c.y, e = Math.hypot(dx, dy); if (Math.abs(dx) > 0.12) c.dir = dx < 0 ? -1 : 1; if (e <= s) { c.x = c.via[0]; c.y = c.via[1]; c.via.splice(0, 2); if (!c.via.length) c.via = null; } else { c.x += dx / e * s; c.y += dy / e * s; }
  } if (via) w.compagni = w.compagni.filter((c) => !c.fine);
}

// ---- carri e navi ----
// le navi dei pirati stanno in w.pirati e non hanno un tipo loro
const PIRATA = { nome: 'nave dei pirati', via: 'acqua', passo: 0.22, carico: 14, scafo: 110 }; export const tipo = (R, q) => (q.k ? R.mezzi[q.k] : PIRATA);
export const mezzoDi = (w, p) => { if (!p.guida) return null; const f = (q) => q.id === p.guida.id; return p.guida.t === 'carro' ? w.carri?.find(f) : w.mezzi.find(f) || w.pirati?.find((q) => f(q) && q.hp > 0); };
export const inVolo = (w, p) => p.guida?.t === 'aria';
export const haCannoni = (w, R, q) => !!q && (!q.k || (tipo(R, q).via === 'acqua' && (tipo(R, q).scopo === 'guerra' || !!w._.vil.get(q.v)?.sa.polvere)));
// quello che si può prendere con la forza: navi in mare o all'ormeggio, e quello che vola quando è a terra
export const abbordabile = (w, R, p, q) => { const d = tipo(R, q); return !!d && !q.chi && q.mio !== p.id && !p.pena && q.hp !== 0 && (!q.k || q.v !== p.v) && (d.via === 'acqua' ? w.terra[idx(q.x | 0, q.y | 0)] <= T.ACQUA : d.via === 'aria' && q.tx === null); };
export const guidabile = (w, R, p, q) => { const d = tipo(R, q); if (!d || q.chi) return false; if (q.mio) return q.mio === p.id; if (!q.k) return false; if (d.via === 'aria') return q.v === p.v && q.tx === null; return q.v === p.v && !q.via && !(d.via === 'acqua' && (q.fuori || w.terra[idx(q.x | 0, q.y | 0)] > T.ACQUA)); };
export function sali(w, R, p, q) { const d = tipo(R, q); p.monta = 0; p.guida = { t: d.via === 'acqua' ? 'nave' : d.via === 'aria' ? 'aria' : 'carro', id: q.id }; p.nave = q.id; p.x = q.x; p.y = q.y; q.chi = p.id; q.via = null; q.st = null; q.o = 0; q.tx = q.ty = null; q.vp = null; if (d.via === 'aria') q.h = 0; return true; }
// chi guida in acqua può scendere solo vicino a riva
export function riva(w, p) { const q = libera(w._.bl, p.x, p.y); return q && dist(q[0], q[1], p.x, p.y) < 5 && w.terra[idx(q[0] | 0, q[1] | 0)] > T.ACQUA ? q : null; }
export function scendiDa(w, R, p, forza) {
  const q = mezzoDi(w, p); let a = null; if (p.guida?.t === 'aria') { a = libera(w._.bl, p.x, p.y + 0.4); if (a && (dist(a[0], a[1], p.x, p.y) > 6 || w.terra[idx(a[0] | 0, a[1] | 0)] <= T.ACQUA)) a = null; if (!a && !forza) return 'atterra'; } if (!a && (p.guida?.t !== 'carro' || !q)) { a = p.guida?.t === 'aria' ? null : riva(w, p); if (!a && !forza) return 'riva'; if (!a) for (let r = 4; r < L && !a; r += 5) for (let k = 0; k < 16 && !a; k++) { const x = lim(p.x + Math.cos(k * 0.393) * r, 2, L - 3), y = lim(p.y + Math.sin(k * 0.393) * r, 2, L - 3); if (w.terra[idx(x | 0, y | 0)] > T.ACQUA && !w._.bl[idx(x | 0, y | 0)]) a = [x, y]; } } else if (!a) a = libera(w._.bl, p.x - (q.dir || 1) * 0.2, p.y + 0.9); if (q && a && p.guida?.t === 'aria') { q.x = a[0]; q.y = a[1] - 0.3; q.tx = q.ty = null; }
  p.guida = null; p.nave = 0; if (a) [p.x, p.y] = a; if (q) { q.chi = 0; q.corre = 0; q.fuori = 1; q.att = q.mio ? 0 : LUCE * 2; } return true; // un mezzo del villaggio aspetta un paio di giorni, poi torna a casa
}
export const velocitaMezzo = (w, R, q) => { const d = tipo(R, q), i = idx(q.x | 0, q.y | 0); return d.via === 'aria' ? (q.k === 'mongolfiera' ? 0.72 : lim((d.quota || 3) * 0.33 + d.passo * 0.9, 1.25, 2.7)) : d.via === 'acqua' ? lim(d.passo * 2.8, 0.38, 0.68) : lim(d.passo * 2.2, 0.36, 0.95) * (w.strade?.[i] ? 1.3 : w.usura[i] > 9 ? 1 : 0.8); };
export const muriMezzo = (w, R, q) => (tipo(R, q).via === 'aria' ? (w._.cielo?.length === L * L ? w._.cielo : (w._.cielo = new Uint8Array(L * L))) : tipo(R, q).via === 'acqua' ? acque(w).blw : w._.bl);
export const stiva = (R, q) => 10 + (tipo(R, q)?.carico || 4) * 6;
