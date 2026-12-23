// Gli animali: branchi, prede e predatori, geni che cambiano, estinzioni, specie nuove.
import { corpoBestia } from './corpi.js'; import { i as i_, dei, nei, primo, un, Su } from './parole.js';
import { eta, L, BESTIE, GIORNO, STAGIONE, ANNO, T, NOMI_TERRENO, rnd, rf, ri, prob, uno, lim, idx, dentro, dist, ora, luce, stagione, destino, anno } from './base.js';
import { calpestabile } from './mondogen.js'; import { libera, percorso, linea } from './strade.js'; import { maiBestie, vietati } from './vie.js';
import { racconta } from './cronaca.js';
import { ferisci, emo, sangue, vai } from './favilli.js';
import { mod } from './villaggi.js';

const DINO = new Set(['tirannosauro', 'velociraptor']); // questi non si fermano davanti alle case
export function mortaBestia(w, R, b) { if (b.morta) return; b.morta = true; w._.sporcoBe = true; if (b.preso || !b.divorata && corpoBestia(w, R, b)) return; w.ossa.push({ x: b.x, y: b.y, t: w.t, g: R.specie[b.k]?.colosso ? 1 : 0 }); if (w.ossa.length > 50) w.ossa.shift(); }
export function nuovaBestia(w, k, x, y, g, v) { const b = { id: w.prossimo++, k, x, y, hp: 0, g: g || { s: rf(w, 0.88, 1.12), h: rf(w, -0.35, 0.35), e: 0 }, tx: x, ty: y, att: ri(w, 5, 80), dir: 1, v: v || 0, morta: false, pr: 0, prU: 0, lim: 0, morso: 0, sazio: 0, allarme: 0 }; w.bestie.push(b); w._.be.set(b.id, b); return b; }
const abitabile = (w, s, x, y) => { const i = idx(x, y), t = w.terra[i]; return (s.dove || []).some((d) => NOMI_TERRENO[d] === t) && w.temp[i] + w.clima > s.temp[0] && w.temp[i] + w.clima < s.temp[1]; };

export function liberaSpecie(w, R, k, n, g = w, opz = {}) {
  const s = R.specie[k]; if (!s || !n) return 0; let messi = 0;
  for (let c = 0; c < 400 && messi < n; c++) {
    let x = ri(g, 5, L - 6), y = ri(g, 5, L - 6); if (opz.vicino) { const a = rnd(g) * 6.28, r = rf(g, 15, 22); x = lim(Math.round(opz.vicino.x + Math.cos(a) * r), 4, L - 5); y = lim(Math.round(opz.vicino.y + Math.sin(a) * r), 4, L - 5); }
    if (!opz.libero && !abitabile(w, s, x, y) || !calpestabile(w.terra[idx(x, y)])) continue; if (opz.lontano && dist(x, y, opz.lontano.x, opz.lontano.y) < (s.danno ? 27 : 10)) continue;
    const m = Math.min(n - messi, s.indole === 'predatore' ? ri(g, 1, 3) : ri(g, 2, 5)); for (let i = 0; i < m; i++) { const X = x + rf(g, -2, 2), Y = y + rf(g, -2, 2); if (!dentro(X | 0, Y | 0) || !calpestabile(w.terra[idx(X | 0, Y | 0)])) continue; const b = nuovaBestia(w, k, X, Y); b.hp = s.vita; messi++; }
  }
  if (messi && !w.specie[k]) w.specie[k] = { da: w.t }; return messi;
}
// un posto dove fermarsi senza finire dietro un tetto (si vedrebbe solo la testa sopra le tegole)
const sgombro = (w, x, y) => { x |= 0; y |= 0; if (!dentro(x, y)) return false; const b = w._.bl; return !b[idx(x, y)] && (y + 1 >= L || !b[idx(x, y + 1)]) && (y + 2 >= L || !b[idx(x, y + 2)]); };
// cani e gatti vanno dove vogliono, le altre bestie stanno lontane da strade, orti e cemento
const buono = (w, s, b, x, y) => sgombro(w, x, y) && (b.k === 'cane' || b.k === 'gatto' || !maiBestie(w, x, y));
const pulita = (w, b, x, y) => { const n = Math.ceil(Math.hypot(x - b.x, y - b.y)); for (let k = 1; k < n; k++) if (maiBestie(w, b.x + (x - b.x) * k / n, b.y + (y - b.y) * k / n)) return false; return true; };
const inPaese = (w, x, y) => w._.paese?.[idx(lim(x | 0, 0, L - 1), lim(y | 0, 0, L - 1))];
const rifugio = (w, x, y) => { if (!inPaese(w, x, y)) return null; let b = null, bd = 1e9; for (const v of w.villaggi) { if (!v.sa.fuoco || !w._.pop.get(v.id)?.length) continue; const d = Math.abs(v.x + 1 - x) + Math.abs(v.y + 1 - y); if (d < bd) { bd = d; b = v; } } return bd < 40 ? b : null; };

// il branco: quando un lupo punta qualcuno, i compagni vicini lo seguono
function branco(w, s, b) { if (!s.branco) return; let n = 0; for (const q of w.bestie) { if (n >= 4) break; if (q === b || q.k !== b.k || q.pr || q.morta || q.v) continue; if (Math.abs(q.x - b.x) + Math.abs(q.y - b.y) < 12) { q.pr = b.pr; q.prU = b.prU; q.osa = b.osa; q.lim = b.lim; q.att = 0; q.via = null; n++; } } }
// quando una bestia assale il bestiame, chi è sveglio nei paraggi e i cani accorrono
function difendi(w, b, vid) { if (b.difeso > w.t) return; b.difeso = w.t + 120; let n = 0;
  for (const p of w._.pop.get(vid) || []) { if (n >= 3) break; if (p.dentro || p.st === 'dorme' || p.morto || p.f?.k === 'caccia' || p.f?.k === 'razzia') continue; const e = eta(w, p); if (e < 14 || e > 62 || dist(p.x, p.y, b.x, b.y) > 16) continue; p.f = { k: 'caccia', a: 'caccia', pr: b.id, lim: w.t + 240 }; p.via = null; p.car = null; if (vai(w, p, b.x, b.y)) { emo(w, p, 'u_lupo', 60); n++; } else p.f = null; }
  for (const q of w.bestie) if (q.v === vid && q.k === 'cane' && !q.pr && !q.morta && dist(q.x, q.y, b.x, b.y) < 18) { q.pr = b.id; q.prU = 0; q.lim = w.t + 160; q.abbaia = w.t + 60; } }
// chi alleva tiene un piccolo gregge vicino al recinto; vale anche per i mondi che l'allevamento l'avevano già scoperto
const recinto = (w, v) => w.edifici.find((e) => e.v === v && e.k === 'recinto' && e.fatto);
// chi sta nel recinto pascola, si sdraia, ogni tanto salta; se passa il pastore esce dal cancello e gli va dietro
const cancello = (e) => [e.x + e.w / 2, e.y + e.h + 0.55];
function nelRecinto(w, s, b) {
  const m = w._; if (m.recV !== m.vers || !m.rec) { m.recV = m.vers; m.rec = new Map(); for (const e of w.edifici) if (e.k === 'recinto' && e.fatto) (m.rec.get(e.v) || m.rec.set(e.v, []).get(e.v)).push(e); } const l = m.rec.get(b.v), e = l && l[(b.ri ?? b.id) % l.length]; if (!e) { b.rec = 0; return false; }
  const dentroR = b.x > e.x && b.x < e.x + e.w && b.y > e.y && b.y < e.y + e.h + 0.02, va = (x, y, k) => { const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx, dy); if (d < 0.06) return false; const p = Math.min(d, s.passo * k); b.x += dx / d * p; b.y += dy / d * p; if (Math.abs(dx) > 0.08) b.dir = dx < 0 ? -1 : 1; return true; }, [gx, gy] = cancello(e), fuori = b.segue && b.segF > w.t;
  if (fuori) { if (!dentroR) return false; b.po = ''; if (Math.abs(b.x - gx) > 0.3 && b.y < e.y + e.h - 0.5) va(gx, Math.max(b.y, e.y + e.h - 0.7), 0.8); else va(gx, gy, 0.8); b.tx = b.x; b.ty = b.y; b.via = null; return true; }
  if (!dentroR) { if (dist(b.x, b.y, gx, gy) < 1) { va(gx, e.y + e.h - 0.5, 0.7); b.tx = e.x + e.w / 2; b.ty = e.y + e.h - 0.6; b.via = null; return true; } if (!b.via && w.t >= (b.torna || 0)) { b.torna = w.t + 80; const via = percorso(w._.bl, b.x, b.y, gx, gy); if (via) { b.via = via; b.tx = via[0]; b.ty = via[1]; b.att = 0; } } return false; }
  if (Math.abs(b.x - b.tx) + Math.abs(b.y - b.ty) > 0.12 && b.tx > e.x && b.tx < e.x + e.w && b.ty > e.y && b.ty < e.y + e.h) { va(b.tx, b.ty, b.po === 'salta' ? 0.9 : 0.42); return true; } if (b.att > 0) { b.att--; return true; }
  const h = luce(w), notte = h > 20.5 || h < 5.5, q = rnd(w); if (notte && prob(w, 0.8)) { b.po = 'giace'; b.att = ri(w, 200, 500); } else if (q < 0.5) { b.po = q < 0.08 ? 'salta' : ''; b.tx = e.x + rf(w, 0.55, e.w - 0.55); b.ty = e.y + rf(w, 0.72, e.h - 0.42); b.att = ri(w, 10, 50); } else if (q < 0.86) { b.po = 'bruca'; b.att = ri(w, 50, 160); } else { b.po = 'giace'; b.att = ri(w, 90, 220); } b.tx = lim(b.tx, e.x + 0.4, e.x + e.w - 0.4); b.ty = lim(b.ty, e.y + 0.6, e.y + e.h - 0.35); return true;
}
export function recinti(w, R) { const n = {}; for (const b of w.bestie) if (b.v && R.specie[b.k]?.gregge && b.rec !== undefined) n[b.v] = (n[b.v] || 0) + (b.rec ? 1 : 0); for (const b of w.bestie) if (b.v && b.rec === undefined && R.specie[b.k]?.gregge && (n[b.v] || 0) < 12) { b.ri = n[b.v] || 0; n[b.v] = b.ri + 1; b.rec = 1; } }
function greggi(w, R) { vietati(w, R); if (!R.specie.pecora) return; { const m = {}, posti = {}; for (const e of w.edifici) if (e.k === 'recinto' && e.fatto) posti[e.v] = (posti[e.v] || 0) + 4; for (const b of w.bestie) if (b.v && !b.morta && (R.specie[b.k]?.gregge || R.specie[b.k]?.indole === 'domestico' && b.k !== 'cane' && b.k !== 'gatto')) { m[b.v] = (m[b.v] || 0) + 1; if ((w._.vil.get(b.v)?.era || 0) >= 5 && m[b.v] > (posti[b.v] || 0)) { b.morta = true; w._.sporcoBe = true; } } if (w._.sporcoBe) w.bestie = w.bestie.filter((b) => !b.morta); } /* in città restano solo le bestie che hanno un recinto */  const n = {}; for (const b of w.bestie) if (b.v && R.specie[b.k]?.gregge) { n[b.v] = (n[b.v] || 0) + 1; b.ri = n[b.v] - 1; b.rec = n[b.v] <= 12 ? 1 : 0; } // nei recinti ce ne stanno una dozzina, le altre pascolano lì intorno
  for (const v of w.villaggi) { const pop = w._.pop.get(v.id)?.length || 0; if (!v.sa.allevamento || !pop || (n[v.id] || 0) >= Math.max(2 + pop / 12, Math.min(12, 3 * w.edifici.filter((e) => e.v === v.id && e.k === 'recinto' && e.fatto).length)) || !prob(w, 0.5)) continue; const k = R.specie.mucca && prob(w, 0.35) ? 'mucca' : 'pecora', e = recinto(w, v.id), x = e ? e.x + e.w / 2 : v.x + 1, y = e ? e.y + e.h - 0.7 : v.y + 3; if (!e && !sgombro(w, x, y)) continue; const b = nuovaBestia(w, k, x, y, null, v.id); b.hp = R.specie[k].vita; w.specie[k] ||= { da: w.t }; } }
// il gregge va dietro al pastore, il cane dietro al suo padrone
function segueQualcuno(w, s, b, v) {
  let p = null; if (b.segue) { p = b.segF > w.t ? w._.id.get(b.segue) : null; if (!p || p.morto || p.f?.g !== 'pastore') { b.segue = 0; p = null; } }
  if (!p && b.k === 'cane') { p = b.pad && w._.id.get(b.pad); if (!p || p.morto || p.v !== b.v) { const g = w._.pop.get(v.id); p = g?.length ? g[Math.floor(rnd(w) * g.length)] : null; b.pad = p ? p.id : 0; } if (!p || p.dentro || p.nave || p.barca || dist(p.x, p.y, b.x, b.y) > 26 || !prob(w, 0.75)) return false; }
  if (!p) return false; for (let k = 0; k < 4; k++) { const x = p.x + rf(w, -1.8, 1.8), y = p.y + rf(w, -1.2, 1.4); if (!buono(w, s, b, x, y)) continue; const via = percorso(w._.bl, b.x, b.y, x, y); if (!via) return false; b.via = via; b.tx = via[0]; b.ty = via[1]; b.att = b.k === 'cane' ? ri(w, 4, 22) : ri(w, 8, 45); return true; } return false;
}
export function tickBestia(w, R, b) {
  if (b.rec && b.v && !b.pr && b.hp > 0) { const s = R.specie[b.k]; if (s && nelRecinto(w, s, b)) return; }
  if (b.att > 0 && !b.pr && ((w.t + b.id) & 7) && b.hp > 0 && !(b.allarme > w.t)) { b.att--; return; } // chi sta fermo non ha niente da decidere
  if (b.calma > w.t && b.hp > 0) return; // qualcuno le sta offrendo da mangiare
  const s = R.specie[b.k]; if (!s) { mortaBestia(w, R, b); return; } if (b.hp <= 0) { mortaBestia(w, R, b); return; }
  if (s.indole !== 'volante' && w._.bl[idx(lim(b.x | 0, 0, L - 1), lim(b.y | 0, 0, L - 1))]) { const q = libera(w._.bl, b.x, b.y); if (q) { b.x = b.tx = q[0]; b.y = b.ty = q[1]; } } // nato in acqua o chiuso da un muro nuovo
  if (b.pr) { // insegue
    const p = b.prU ? w._.id.get(b.pr) : w._.be.get(b.pr); if (!p || p.morto || p.morta || w.t > b.lim || (b.prU && (p.dentro || !(b.osa > w.t) && !DINO.has(b.k) && rifugio(w, b.x, b.y)))) { b.pr = 0; b.carica = 0; b.att = 40; return; }
    const d = dist(b.x, b.y, p.x, p.y); if (d < 1.1) {
      if (w.t >= (b.morso || 0)) { b.morso = w.t + 13; if (b.prU) { ferisci(w, R, p, s.danno * (b.carica ? rf(w, 0.7, 1.5) : rf(w, 1.6, 3.4) * (1 + (w._.vil.get(p.v)?.era || 0) * 0.45)), 'bestia', un(s)); if (b.carica) { b.pr = 0; b.carica = 0; b.att = 30; b.allarme = w.t + 50; const a = Math.atan2(b.y - p.y, b.x - p.x); b.tx = lim(b.x + Math.cos(a) * 5, 2, L - 3); b.ty = lim(b.y + Math.sin(a) * 5, 2, L - 3); emo(w, p, 'u_teschio', 30); return; } if (p.f?.k !== 'razzia') { const v = w._.vil.get(p.v); b.hp -= rf(w, 1, 4) / (1 + (v?.era || 0) * 0.2) * (v ? mod(v, 'caccia.danno') * mod(v, 'difesa') : 1) * (0.5 + p.cor); sangue(w, b.x, b.y, 1); } emo(w, p, 'u_teschio', 30); if (p.hp <= 0) { b.pr = 0; b.sazio = w.t + GIORNO * 2; b.att = 160; } if (b.hp < s.vita * (DINO.has(b.k) ? 0.12 : 0.35)) { b.pr = 0; b.allarme = w.t + 160; } } else { p.hp -= s.danno || 4; sangue(w, p.x, p.y, 2); if (p.v) difendi(w, b, p.v); if (s.indole === 'domestico') { const z = R.specie[p.k]; if (z?.danno) b.hp -= z.danno * 0.5; } if (p.hp <= 0) { p.divorata = 1; mortaBestia(w, R, p); sangue(w, p.x, p.y, 3); if (p.v && s.indole === 'predatore') { const v = w._.vil.get(p.v); if (v && !(v.lupi > w.t)) { v.lupi = w.t + ANNO; racconta(w, 'bestia', 1, uno(w, [`Di notte ${un(s)} entra a ${v.nome} e sbrana ${un(R.specie[p.k])} del villaggio.`, `A ${v.nome} al mattino si contano le bestie: ne manca una. Le orme sono ${dei(s)}.`, `${Su(un(s))} assale il bestiame di ${v.nome}. I cani abbaiano fino all'alba.`]), p); } } b.pr = 0; b.sazio = w.t + GIORNO * 3; b.att = 160; } } } return; }
    muoviBestia(w, s, b, p.x, p.y, b.carica ? 2.6 : 1.75); return;
  }
  if (b.allarme > w.t && s.indole !== 'domestico' && (s.indole !== 'placido')) { muoviBestia(w, s, b, b.tx, b.ty, 1.3); if (Math.abs(b.x - b.tx) + Math.abs(b.y - b.ty) < 0.6) meta(w, s, b, 9); return; }
  if (s.carica && !b.v && !(b.allarme > w.t) && (w.t + b.id) % 8 === 0 && !inPaese(w, b.x, b.y)) { const r = s.carica * (b.g.r ? 1.4 : 1); for (const p of w.gente) { if (p.dentro || Math.abs(p.x - b.x) + Math.abs(p.y - b.y) > r || w.terra[idx(p.x | 0, p.y | 0)] <= T.ACQUA) continue; if (prob(w, 0.12)) { b.pr = p.id; b.prU = 1; b.lim = w.t + 50; b.carica = 1; w._.nCariche = (w._.nCariche || 0) + 1; b.att = 0; b.via = null; if (p.st !== 'dorme' && p.f?.k !== 'caccia' && p.f?.k !== 'razzia') { emo(w, p, 'u_teschio', 40); p.via = null; p.car = null; p.f = { k: 'fuggi' }; const a = Math.atan2(p.y - b.y, p.x - b.x); vai(w, p, lim(p.x + Math.cos(a) * 6, 1, L - 2), lim(p.y + Math.sin(a) * 6, 1, L - 2)); } return; } break; } } // chi si avvicina troppo viene caricato
  if (b.att > 0) { b.att--; return; }
  if (Math.abs(b.x - b.tx) + Math.abs(b.y - b.ty) > 0.35) { if (muoviBestia(w, s, b, b.tx, b.ty, b.via ? 0.8 : 0.55)) return; b.tx = b.x; b.ty = b.y; b.via = null; }
  else if (b.via) { const v = b.via; if (v.length > 2) { v.splice(0, 2); b.tx = v[0]; b.ty = v[1]; return; } b.via = null; } // segue la strada trovata fino in fondo
  // decide
  if (s.indole === 'predatore' && !(b.sazio > w.t)) {
    const buio = luce(w) > 20 || luce(w) < 6, fame = (stagione(w) === 3 ? 0.6 : 0.32) + (buio ? 0.3 : 0) + (w.gente.length > 60 ? 0.15 : 0), pochi = w.gente.length < 9 ? 0.4 : w.gente.length < 26 ? 0.8 : 1, dino = DINO.has(b.k); // il primo popolo ha diritto a un po' di fortuna
    if (prob(w, dino ? 0.85 * pochi : fame * pochi)) { let t = null, bd = dino ? 22 : 16; for (const p of w.gente) { const d = Math.abs(p.x - b.x) + Math.abs(p.y - b.y); if (d < bd && !p.dentro && w.terra[idx(p.x | 0, p.y | 0)] > T.ACQUA) { bd = d; t = p; } } const casa = t && rifugio(w, t.x, t.y), osa = casa && w.t > ANNO * 8 && (dino ? w.gente.length > 14 && prob(w, 0.3) : casa.era < 6 && buio && prob(w, stagione(w) === 3 ? 0.3 : 0.12)); /* di notte la fame fa entrare il branco fra le case */ if (t && (!casa || osa)) { b.pr = t.id; b.prU = 1; b.lim = w.t + 260; if (osa) b.osa = b.lim; branco(w, s, b); if (osa) { for (const q of w.bestie) if (q.pr === t.id && q.k === b.k) q.osa = b.lim; difendi(w, b, casa.id); } if (t.st !== 'dorme' && t.f?.k !== 'razzia') { t.via = null; t.car = null; emo(w, t, 'u_lupo', 60); t.f = { k: 'fuggi' }; const v = w._.vil.get(t.v); if (v) { const px = lim(t.x + (v.x + 1 - t.x), 1, L - 2); t.via = [px, v.y + 2.6]; t.vi = 0; if (w._.bl[idx(px | 0, (v.y + 2.6) | 0)]) t.via = null; } } return; } }
    if (prob(w, 0.2)) { let t = null, bd = 13; for (const q of w.bestie) { if (q.k === b.k || q.v || q.morta) continue; const z = R.specie[q.k]; if (!z || z.colosso || z.indole === 'predatore' || z.indole === 'volante') continue; const d = Math.abs(q.x - b.x) + Math.abs(q.y - b.y); if (d < bd) { bd = d; t = q; } } if (t) { b.pr = t.id; b.prU = 0; b.lim = w.t + 200; t.allarme = w.t + 120; branco(w, s, b); return; } }
    if (s.bestiame && buio && prob(w, 0.3)) { let t = null, bd = 18; for (const q of w.bestie) { if (!q.v || q.morta || q.k === 'cane') continue; const d = Math.abs(q.x - b.x) + Math.abs(q.y - b.y); if (d < bd) { bd = d; t = q; } } if (t) { b.pr = t.id; b.prU = 0; b.lim = w.t + 220; branco(w, s, b); return; } } // il bestiame del villaggio, di notte
    if (s.ulula && buio && prob(w, 0.12)) { b.ulula = w.t + 40; b.att = 40; return; }
  }
  if (s.indole !== 'volante' && b.k !== 'cane' && b.k !== 'gatto' && maiBestie(w, b.x, b.y)) { // finita in mezzo alla strada o in un orto: cerca il prato più vicino e ci va
    let bx = 0, by = 0, bd = 1e9; for (let r = 1; r < 26 && bd > 1e8; r += r < 5 ? 1 : 3) for (let k = 0; k < 12; k++) { const a = k * 0.5236 + b.id, x = b.x + Math.cos(a) * r, y = b.y + Math.sin(a) * r; if (buono(w, s, b, x, y)) { const d = r + rnd(w); if (d < bd) { bd = d; bx = x; by = y; } } }
    if (bd < 1e8) { const via = percorso(w._.bl, b.x, b.y, bx, by); if (via) { b.via = via; b.tx = via[0]; b.ty = via[1]; b.att = 0; return; } } }
  if (s.indole === 'domestico' && b.v) { const v = w._.vil.get(b.v); if (v) { if (segueQualcuno(w, s, b, v)) return; const e = s.gregge && recinto(w, b.v), cx = e ? e.x + e.w / 2 : v.x + 1, cy = e ? e.y + e.h / 2 : v.y + 1, r = e ? 3.5 : 6; for (let k = 0; k < 6; k++) { const x = cx + rf(w, -r, r), y = cy + rf(w, -r * 0.7, r); if (buono(w, s, b, x, y) && (k > 3 || b.k === 'cane' || b.k === 'gatto' || pulita(w, b, x, y))) { b.tx = x; b.ty = y; break; } } b.att = ri(w, 40, 160); return; } }
  if (s.indole !== 'domestico' && s.indole !== 'volante' && inPaese(w, b.x, b.y)) { const a0 = rnd(w) * 6.28; for (let r = 4; r <= 18; r += 2) for (let k = 0; k < 8; k++) { const a = a0 + k * 0.785, x = lim(b.x + Math.cos(a) * r, 2, L - 3), y = lim(b.y + Math.sin(a) * r, 2, L - 3); if (!inPaese(w, x, y) && buono(w, s, b, x, y)) { const via = percorso(w._.bl, b.x, b.y, x, y); if (!via) continue; b.via = via; b.tx = via[0]; b.ty = via[1]; b.att = ri(w, 2, 12); return; } } } // tra le case non si sta tranquilli
  if (prob(w, 0.3)) { const g = w.bestie[Math.floor(rnd(w) * w.bestie.length)]; if (g && g.k === b.k && g !== b && dist(g.x, g.y, b.x, b.y) < 40 && (s.indole === 'domestico' || !inPaese(w, g.x, g.y))) { const x = g.x + rf(w, -3, 3), y = g.y + rf(w, -3, 3); if (buono(w, s, b, x, y) || s.indole === 'volante') { b.tx = x; b.ty = y; } b.att = ri(w, 20, 90); return; } } meta(w, s, b, 6); b.att = ri(w, 30, 170);
}
function meta(w, s, b, r) { for (let k = 0; k < 5; k++) { const x = b.x + rf(w, -r, r), y = b.y + rf(w, -r, r); if (dentro(x | 0, y | 0) && (s.indole === 'volante' || (buono(w, s, b, x, y) && (k > 3 || abitabile(w, s, x | 0, y | 0)))) && (s.indole === 'domestico' || !inPaese(w, x, y))) { b.tx = x; b.ty = y; return; } } }
function muoviBestia(w, s, b, tx, ty, k) { const dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy); if (d < 0.05) return false; const v = Math.min(d, s.passo * k), x = b.x + dx / d * v, y = b.y + dy / d * v; if (Math.abs(dx) > 0.1) b.dir = dx < 0 ? -1 : 1; if (s.indole !== 'volante' && w._.bl[idx(lim(x | 0, 0, L - 1), lim(y | 0, 0, L - 1))]) { if (Math.abs(x - b.x) > 0.01 && !w._.bl[idx(lim(x | 0, 0, L - 1), b.y | 0)]) { b.x = x; return true; } if (Math.abs(y - b.y) > 0.01 && !w._.bl[idx(b.x | 0, lim(y | 0, 0, L - 1))]) { b.y = y; return true; } return false; } /* scivolare lungo un muro vale solo se ci si sposta davvero */ b.x = x; b.y = y; return true; }

const MUTAZIONI = ['ha il manto quasi bianco', 'è grande quasi il doppio', 'ha strisce che nessuno aveva mai visto', 'ha gli occhi di due colori'];
// la fame porta i branchi a valle: ogni tanto un gruppo di lupi (o di leoni, dove fa caldo) scende verso un paese
// col tempo il mondo si fa più tranquillo: fra il 1700 e il 1800 le bestie pericolose spariscono una specie alla volta. Restano solo quelle messe dal cielo.
export const feroce = (s) => s.indole === 'predatore' || (s.colosso && s.danno);
const tranquillo = (w, s) => (w.cal && feroce(s) ? Math.max(0, w.t / ANNO - 1700 - destino(w, 'quiete:' + s.id) * 88) : 0);
function calata(w, R) {
  if (w.t < ANNO * 25 || w.cal && w.t > ANNO * 1700) return; const inv = stagione(w) === 3; for (const v of w.villaggi) { if ((v.era || 0) > 6 || (w._.pop.get(v.id)?.length || 0) < 8 || !prob(w, (inv ? 0.08 : 0.022) * Math.min(1, w.gente.length / 260) * (v.era > 4 ? 0.4 : 1))) continue; const t = w.temp[idx(v.x, v.y)] + w.clima, k = t < 18 && R.specie.lupo ? 'lupo' : R.specie.leone && t > 16 ? 'leone' : null; if (!k || w.bestie.filter((b) => b.k === k && !b.v).length > 26) continue;
    const da = w.bestie.length; liberaSpecie(w, R, k, k === 'lupo' ? ri(w, 3, 5) : 2, w, { vicino: v, libero: true }); const nuovi = w.bestie.slice(da); if (!nuovi.length) continue; for (const b of nuovi) { b.att = 0; b.tx = v.x + rf(w, -7, 7); b.ty = v.y + rf(w, -5, 7); }
    const n = (w.calate = (w.calate || 0) + 1); racconta(w, 'bestia', n < 3 ? 3 : 2, k === 'lupo' ? uno(w, [`Un branco di lupi scende verso ${v.nome}. Stanotte nessuno resta fuori.`, `Intorno a ${v.nome} si sentono ululati, sempre più vicini.`, `Orme di lupo nell'orto di ${v.nome}. Non è un lupo solo.`]) : uno(w, [`Due leoni girano intorno a ${v.nome}. Il bestiame non dorme.`, `Qualcosa ruggisce fuori da ${v.nome}, e nessuno va a vedere.`]), nuovi[0]); }
}
export function giornoBestie(w, R) {
  calata(w, R);
  greggi(w, R);
  const per = {}; for (const b of w.bestie) { if (!b.dio) (per[b.k] ||= []).push(b); } const a = w.t / ANNO;
  for (const s of R.elSpecie) {
    const g = per[s.id] || [], st = w.specie[s.id]; if (!st) continue; const quiete = tranquillo(w, s); if (quiete && a >= 1799) { for (const b of g) { b.morta = true; w._.sporcoBe = true; } g.length = 0; }
    if (!quiete && !g.length && !s.fine && !s.strano && !s.padre && s.indole !== 'domestico' && s.n && !(st.fine && w.t - st.fine < STAGIONE * 40)) { if (prob(w, 0.15)) liberaSpecie(w, R, s.id, 3); if (w.bestie.some((b) => b.k === s.id)) { st.vista = w.t; continue; } if (w.t - (st.vista || st.da) < STAGIONE * 60) continue; }
    if (!g.length) { if (!st.fine && st.da < w.t - STAGIONE * 2 && s.indole !== 'domestico') { st.fine = w.t; const vis = w.villaggi.filter((v) => v.visti['#' + s.id]); for (const v of w.villaggi) v.segni.estinzione = (v.segni.estinzione || 0) + (s.fine ? 1 : 0); racconta(w, 'estinzione', s.fine ? 3 : 2, s.muta && w.specie[s.muta.in] && !w.specie[s.muta.in].fine ? `Non si vedono più ${s.plurale}. Qualcosa di loro resta ${nei(R.specie[s.muta.in])}.` : `${Su(dei(s))} non resta che qualche osso.${vis.length ? ` A ${vis[0].nome} li raccontano ai bambini.` : ''}`); } continue; }
    if (st.fine) st.fine = 0; let declino = 0; if (s.fine) { const f = s.fine[0] + (s.fine[1] - s.fine[0]) * destino(w, 'fine:' + s.id); if (a > f) declino = Math.min(1, (a - f) / 14 + 0.15); } if (quiete) declino = Math.max(declino, Math.min(1, quiete / 8 + 0.25));
    const inPeri = declino > 0; let n = g.length;
    for (const b of g) {
      const tt = s.tetto * BESTIE; if (n < tt && prob(w, s.nasce * (1 - n / tt) * (inPeri ? 0.4 * (1 - declino) + 0.09 : 1) * (g.length > 1 ? 1 : 0.3))) {
        const q = uno(w, g), salto = prob(w, 0.05) ? 3 : 1, G = { s: lim((b.g.s + q.g.s) / 2 + rf(w, -0.05, 0.05) * salto, 0.72, 1.5), h: lim((b.g.h + q.g.h) / 2 + rf(w, -0.12, 0.12) * salto, -1, 1), e: Math.max(b.g.e, q.g.e) + rnd(w) * 0.12 }; let k = s.id;
        if (s.muta && (inPeri || a > 25) && R.specie[s.muta.in] && prob(w, Math.min(0.9, s.muta.p * (inPeri ? 2.2 : 0.1) * (0.4 + G.e)))) { k = s.muta.in; G.e = 0; }
        const c = nuovaBestia(w, k, b.x + rf(w, -0.5, 0.5), b.y + rf(w, -0.5, 0.5), G, b.v); c.hp = R.specie[k].vita; n++;
        if (k !== s.id && !w.specie[k]) { w.specie[k] = { da: w.t, padre: s.id }; const d = R.specie[k]; racconta(w, 'mutazione', 3, `Da due ${s.plurale} nasce qualcosa di diverso. È ${primo(d)} del mondo.`, b); } else if (k !== s.id && w.specie[k].fine) w.specie[k].fine = 0;
        else if (prob(w, 0.004) && k === s.id && s.indole !== 'domestico') { c.g.r = 1; c.g.s *= 1.15; c.hp *= 1.5; racconta(w, 'mutazione', 2, `Tra ${i_(s)} ne nasce ${s.sesso === 'f' ? 'una' : 'uno'} che ${uno(w, MUTAZIONI)}.`, b); }
      }
      const i = idx(lim(b.x | 0, 0, L - 1), lim(b.y | 0, 0, L - 1)), t = w.temp[i] + w.clima, freddo = s.indole !== 'domestico' && (t < s.temp[0] - 3 || t > s.temp[1] + 3); if (prob(w, (n > 3 || declino ? 0.012 : 0) + declino * 0.1 + (freddo ? 0.1 : 0) + (n > s.tetto * (s.gregge ? 8 : 1) ? 0.1 : 0))) mortaBestia(w, R, b);
    }
    if (!declino && g.length < 4 && s.indole !== 'domestico' && prob(w, 0.03)) liberaSpecie(w, R, s.id, 3); // qualcuno arriva sempre da oltre i confini
  }
  if (w.bestie.length > 320) for (const b of w.bestie) if (!b.v && prob(w, 0.06)) mortaBestia(w, R, b);
}
