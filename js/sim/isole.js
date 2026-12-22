// Oltre il bordo: il Continente cresce di una fascia di mare con isole vere, da raggiungere in barca, esplorare, abitare.
// I mondi già iniziati si allargano allo stesso modo: tutto quello che c'era resta com'era, spostato di MARGINE caselle.
import { L, ANNO, T, misura, rumore, rnd, rf, ri, prob, uno, lim, idx, dentro, dist } from './base.js';
import { seminaNodo } from './mondogen.js';
import { liberaSpecie, nuovaBestia } from './bestie.js';
import { nomeLuogo } from './nomi.js';
import { racconta } from './cronaca.js';

export const LATO = 576, MARGINE = 96;
export const daAllargare = (w) => w.forma === 'continente' && w.L === 384;

// le coppie di coordinate che si trovano dentro gli oggetti del mondo
const XX = new Set(['x', 'tx', 'bx', 'cx', 'sx', 'nx', 'ax', 'mx', 'x0', 'x1']), YY = new Set(['y', 'ty', 'by', 'cy', 'sy', 'ny', 'ay', 'my', 'y0', 'y1']), VIE = new Set(['via', 'st']);
function sposta(o, M) {
  if (Array.isArray(o)) { for (const q of o) if (q && typeof q === 'object') sposta(q, M); return; }
  for (const k in o) { const q = o[k]; if (typeof q === 'number') { if (XX.has(k) || YY.has(k)) o[k] = q + M; } else if (Array.isArray(q) && VIE.has(k) && typeof q[0] === 'number') { for (let i = 0; i < q.length; i++) q[i] += M; } else if (q && typeof q === 'object') sposta(q, M); }
}
const POSTI = ['nodi', 'edifici', 'villaggi', 'gente', 'bestie', 'mezzi', 'carri', 'barche', 'fronti', 'fuochi', 'lampi', 'meteore', 'botti', 'crateri', 'tornado', 'sangue', 'ossa', 'anime', 'cronaca', 'rovine', 'pirati', 'tana', 'scontro', 'tiri', 'colpi', 'assedi', 'relitti', 'battaglie', 'resti', 'scosse', 'piene', 'effetti', 'strani', 'bombe', 'scoppi', 'corpi', 'orde', 'doni', 'fiati'];

export function allargaMondo(w) {
  const V = w.L, M = MARGINE, N = LATO, vt = w.terra, vte = w.temp, vu = w.usura, vs = w.strade, n = N * N, terra = new Uint8Array(n), temp = new Float32Array(n), usura = new Float32Array(n), strade = new Uint8Array(n), g = { caso: (w.semeTerra ^ 0x3c6ef372) | 0 }, C = rumore(ri(g, 1, 1e9));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, a = x - M, b = y - M;
    if (a >= 0 && b >= 0 && a < V && b < V) { const j = b * V + a; terra[i] = vt[j]; temp[i] = vte[j]; usura[i] = vu[j]; if (vs) strade[i] = vs[j]; }
    else temp[i] = -8 + 48 * lim(b / V, -0.06, 1.04) + (C(x / 30, y / 30, 3) - 0.5) * 9; }
  if (w.villaggi?.length || w.nodi?.length) {
    for (const k of POSTI) if (w[k]) sposta(w[k], M); const cel = (i) => (((i / V) | 0) + M) * N + (i % V) + M;
    for (const c of [...(w.cenere || []), ...(w.crepe || [])]) { c[0] += M; c[1] += M; } for (const q of w.piene || []) q.c = q.c.map(cel); for (const k in w.vie || {}) if (w.vie[k].p) w.vie[k].p = w.vie[k].p.map(cel);
  }
  w.terra = terra; w.temp = temp; w.usura = usura; w.strade = strade; w.L = N; misura(w); isole(w, g); polo(w, g);
}

// ---- la calotta: ghiaccio eterno in cima al mondo. Nessuno ci mette piede: scogliere bianche tutto intorno ----
export const POLO = 34;
function polo(w, g) {
  const A = rumore(ri(g, 1, 1e9)); w.polo = POLO + 16; for (let y = 0; y < w.polo + 5; y++) for (let x = 0; x < L; x++) { const i = idx(x, y), b = POLO + (A(x / 26, 3, 4) - 0.5) * 26 + (A(x / 5, y / 5, 2) - 0.5) * 5; if (y < b) { w.terra[i] = A(x / 11 + 40, y / 9, 3) > 0.63 && y < b - 4 ? T.VETTA : T.NEVE; w.temp[i] = -45; } else if (y < b + 5) { w.terra[i] = Math.max(w.terra[i], T.ACQUA); w.temp[i] = -30; } }
}
// ---- le isole ----
const TAGLIE = [[1, 27, 27], [4, 29, 34], [6, 15, 21], [7, 8, 11], [10, 4, 6]]; // quante, raggio minimo, raggio massimo
function isole(w, g) {
  const M = MARGINE, A = rumore(ri(g, 1, 1e9)), B = rumore(ri(g, 1, 1e9)), l = (w.isole = []), fuori = (x, y, r) => x + r < M - 4 || x - r > L - M + 4 || y + r < M - 4 || y - r > L - M + 4;
  for (const [q, a, b] of TAGLIE) for (let k = 0, p = 0; k < q && p < 700; p++) { const r = ri(g, a, b), x = ri(g, r + 7, L - r - 8), y = ri(g, Math.ceil(r * 1.3) + POLO + 16, L - r - 8); if (!fuori(x, y, r) || l.some((o) => dist(o.x, o.y, x, y) < o.r + r + 9)) continue; l.push({ id: l.length + 1, x, y, r, mt: r > 12 && prob(g, 0.6) ? 1 : 0, ...(l.length ? {} : { tesoro: 1 }) }); k++; }
  for (const s of l) { const R = Math.ceil(s.r * 1.25) + 5, k = rf(g, 0.8, 1.25), an = rnd(g) * 3.14, ca = Math.cos(an), sa = Math.sin(an);
    for (let y = s.y - R; y <= s.y + R; y++) for (let x = s.x - R; x <= s.x + R; x++) { if (!dentro(x, y) || Math.min(x, y, L - 1 - x, L - 1 - y) < 3) continue; const i = idx(x, y); if (terraVecchia(x, y)) continue;
      const dx = x - s.x, dy = y - s.y, u = (dx * ca + dy * sa) / k, v = (dy * ca - dx * sa) * k, d = Math.hypot(u, v) / s.r, h = 1 - d * d + (A(x / 7, y / 7, 4) - 0.5) * 1.15, t = w.temp[i], um = B(x / 13, y / 13, 3); let z = T.ABISSO;
      if (h > 0.2) z = s.mt && h > 1.16 ? T.VETTA : s.mt && h > 1.02 ? T.MONTE : h < 0.36 ? (t < -4 ? T.TUNDRA : T.SABBIA) : t < -7 ? T.NEVE : t < 0.5 ? T.TUNDRA : t > 24 && um < 0.42 ? T.DESERTO : t > 17 && um < 0.46 ? T.SECCA : um > 0.5 ? T.BOSCO : T.ERBA; else if (h > -0.32) z = T.ACQUA;
      if (z > w.terra[i]) w.terra[i] = z; } }
}
const terraVecchia = (x, y) => x >= MARGINE && y >= MARGINE && x < L - MARGINE && y < L - MARGINE;

// alberi, vene, pesci e animali delle isole: solo nella fascia nuova
export function popolaIsole(w, R) {
  const g = { caso: (w.semeTerra ^ 0x1f83d9ab) | 0 }, occ = new Uint8Array(L * L); for (let y = MARGINE; y < L - MARGINE; y++) occ.fill(1, y * L + MARGINE, y * L + L - MARGINE);
  const ordine = { vena: 0, riva: 1, chiazze: 2, acqua: 2, sparso: 3, bosco: 4 }; for (const n of R.elNodi.filter((n) => n.genera && w.noti.nodi[n.id] && n.genera.modo !== 'vena').sort((a, b) => ordine[a.genera.modo] - ordine[b.genera.modo])) seminaNodo(w, R, n.id, g, occ);
  arricchisci(w, R, g);
}
// ogni isola abbastanza grande ha qualcosa che vale il viaggio
export function arricchisci(w, R, g = { caso: (w.semeTerra ^ 0x5be0cd19) | 0 }) {
  const occ = new Set(w.nodi.map((n) => idx(n.x, n.y))), vene = R.elNodi.filter((n) => n.genera?.modo === 'vena'), rare = R.elNodi.filter((n) => n.genera && ['cristallo', 'alveare'].includes(n.id) && w.noti.nodi[n.id]);
  const metti = (s, d, q) => { for (let k = 0, m = 0; k < 90 && m < q; k++) { const x = Math.round(s.x + rf(g, -s.r, s.r) * 0.6), y = Math.round(s.y + rf(g, -s.r, s.r) * 0.6); if (!dentro(x, y)) continue; const i = idx(x, y); if (occ.has(i) || w.terra[i] <= T.SABBIA || w.terra[i] === T.MONTE || w.terra[i] === T.VETTA) continue; occ.add(i); w.nodi.push({ i: w.prossimo++, k: d.id, x, y, a: d.qta || 1, r: 0 }); m++; } };
  for (const s of w.isole) { if (s.r < 8) continue; const n = s.r > 18 ? 3 : s.r > 12 ? 2 : 1; for (let k = 0; k < n && vene.length; k++) metti(s, uno(g, vene), ri(g, 2, 5)); if (rare.length && prob(g, 0.35)) metti(s, uno(g, rare), 2); }
}
// l'isola del tesoro: la covano i pirati, la abitano animali che non esistono da nessun'altra parte
function tesoro(w, R, g, libere) {
  const s = w.isole.find((s) => s.tesoro); if (!s) return; for (const k of ['pappagallone', 'granchione', 'scimmia_ladra', 'camaleonte', 'lumacolle', 'gattofalena', 'bicefalo', 'draghetto']) if (R.specie[k]) libere(s, k, R.specie[k].colosso ? 1 : 3);
  s.cose = []; for (let q = 0; q < 240 && s.cose.length < 26; q++) { const x = Math.round(s.x + rf(g, -s.r, s.r) * 0.85), y = Math.round(s.y + rf(g, -s.r, s.r) * 0.85), t = w.terra[idx(x, y)]; if (t <= T.ACQUA || t === T.MONTE || t === T.VETTA || s.cose.some((c) => dist(c[0], c[1], x, y) < 4)) continue; s.cose.push([x, y, ri(g, 0, 15)]); }
}
export function abitaIsole(w, R) {
  const g = { caso: (w.semeTerra ^ 0x510e527f) | 0 }, grandi = w.isole.filter((s) => s.r > 11), libere = (s, k, n) => { const d = R.specie[k]; if (!d) return; let m = 0; for (let q = 0; q < 60 && m < n; q++) { const x = s.x + rf(g, -s.r, s.r) * 0.6, y = s.y + rf(g, -s.r, s.r) * 0.6, t = w.terra[idx(x | 0, y | 0)]; if (t <= T.SABBIA || t === T.MONTE || t === T.VETTA) continue; const b = nuovaBestia(w, k, x, y); b.hp = d.vita; m++; } if (m) { w.specie[k] ||= { da: w.t }; w.specie[k].fine = 0; } };
  // un'isola perduta, dove i giganti non sono mai finiti
  const perduta = grandi.filter((s) => s.y > L * 0.3 && !s.tesoro).sort((a, b) => b.r - a.r)[0]; if (perduta) { perduta.giganti = 1; for (const [k, n] of [['brachiosauro', 2], ['triceratopo', 3], ['stegosauro', 3], ['tirannosauro', 1], ['pterodattilo', 3]]) libere(perduta, k, n); }
  tesoro(w, R, g, libere); const freddi = ['cervo', 'capra', 'volpe', 'megacero'], caldi = ['cinghiale', 'capra', 'coniglio', 'dodo', 'cervo']; for (const s of grandi) { if (s === perduta || s.tesoro) continue; const f = w.temp[idx(s.x, s.y)] < 4; for (let k = 0; k < 2; k++) libere(s, uno(g, f ? freddi : caldi), ri(g, 3, 5)); }
}

// ---- scoprirle ----
export const isolaIn = (w, x, y) => (w.isole || []).find((s) => dist(s.x, s.y, x, y) < s.r * 1.3 + 3);
export function avvista(w, s, v, x, y) {
  if (s.vista) return; s.vista = w.t; s.da = v.id; s.nome ||= nomeLuogo(w); const f = w.temp[idx(s.x, s.y)];
  racconta(w, 'incontro', 3, s.giganti ? `Una nave di ${v.nome} tocca un'isola che nessuno aveva mai visto. Tra gli alberi si muove qualcosa di enorme. La chiamano ${s.nome}, e tornano a bordo in fretta.` : uno(w, [`Oltre il mare c'è altra terra: quelli di ${v.nome} sbarcano su un'isola ${f < 2 ? 'bianca di ghiaccio' : f > 24 ? 'calda come un forno' : 'piena di alberi'}. La chiamano ${s.nome}.`, `Dopo giorni di solo blu, una nave di ${v.nome} vede uccelli, poi una riva. L'isola si chiama ${s.nome}, da oggi.`]), { x, y }, 0, { tit: `L'isola di ${s.nome}` });
}
