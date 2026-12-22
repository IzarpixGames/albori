// Costanti e piccoli attrezzi condivisi da tutto il motore. Niente Math.random qui dentro: il caso vive nel mondo.
export const GIORNO = 480, STAGIONI = 4, TPS = 8; // il giorno di calendario, su cui girano i conti del mondo = 60 s a velocità 1
// Misure che dipendono dal mondo aperto: i mondi nati prima del 2027 sono 128x128 con stagioni di un giorno,
// il Continente 384x384 più una fascia di isole intorno (576x576, vedi isole.js). misura(w) le imposta quando un mondo entra in scena.
export const L_MAX = 576;
export let L = 128, GPS = 1, STAGIONE = GIORNO, ANNO = GIORNO * STAGIONI, POP_MAX = 220, VIL_MAX = 7, BESTIE = 1, AREA = 1, LUCE = GIORNO;
// LUCE: quanti passi durano davvero un dì e una notte. Nei mondi grandi quattro minuti a 1× (quasi tre di luce), così un anno vede tre notti e non dodici.
export function misura(w) { L = w.L || 128; GPS = w.gps || 1; LUCE = GPS > 1 ? GIORNO * 4 : GIORNO * 2; STAGIONE = GIORNO * GPS; ANNO = STAGIONE * STAGIONI; AREA = (L / 128) ** 2; const largo = L >= 576; POP_MAX = largo ? 1240 : Math.min(520, Math.round(220 * (1 + (AREA - 1) * 0.27))); VIL_MAX = largo ? 27 : Math.min(20, Math.round(7 * Math.sqrt(AREA))); BESTIE = Math.min(3.6, 1 + (AREA - 1) * 0.5); }
export const NOMI_STAGIONI = ['Primavera', 'Estate', 'Autunno', 'Inverno'];
export const T = { ABISSO: 0, ACQUA: 1, SABBIA: 2, ERBA: 3, BOSCO: 4, SECCA: 5, DESERTO: 6, TUNDRA: 7, MONTE: 8, VETTA: 9, NEVE: 10 };
export const NOMI_TERRENO = { acqua: 1, sabbia: 2, erba: 3, bosco: 4, secca: 5, deserto: 6, tundra: 7, neve: 10 };

export function rnd(w) { // mulberry32 con lo stato salvato nel mondo
  let a = (w.caso = (w.caso + 0x6d2b79f5) | 0);
  a = Math.imul(a ^ (a >>> 15), a | 1); a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
  return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
}
export const ri = (w, a, b) => a + Math.floor(rnd(w) * (b - a + 1));
export const rf = (w, a, b) => a + rnd(w) * (b - a);
export const prob = (w, p) => rnd(w) < p;
export const uno = (w, arr) => arr[Math.floor(rnd(w) * arr.length)];
export const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
export const semeNuovo = () => (globalThis.crypto?.getRandomValues ? crypto.getRandomValues(new Uint32Array(1))[0] : Math.floor(Math.random() * 4294967296)) | 0;

export const anno = (w, t = w.t) => Math.floor(t / ANNO); // si parte dall'anno 0
export const giornoAnno = (t) => Math.floor((t % ANNO) / STAGIONE);
export const stagione = (w, t = w.t) => giornoAnno(t);
export const ora = (w, t = w.t) => (((t + (w.so || 0)) % LUCE) / LUCE * 24 + 6) % 24; // il giorno comincia alle 6; w.so: quanti passi ha fatto saltare chi guarda
export const luce = (w) => (w.fissa === 'g' ? 12.5 : w.fissa === 'n' ? 23.5 : ora(w)); // l'ora del cielo: può stare ferma. La gente segue lo stesso la sua, se no con la notte eterna nessuno mangia
export function saltaA(w, h) { w.fissa = 0; w.so = ((w.so || 0) + Math.round(((h - ora(w) + 24) % 24) / 24 * LUCE)) % LUCE; }
export const eta = (w, p) => (w.t - p.nato) / ANNO;
export const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
export const idx = (x, y) => y * L + x;
export const dentro = (x, y) => x >= 0 && y >= 0 && x < L && y < L;

// Rumore a valori, per disegnare i continenti
export function rumore(seme) {
  const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seme, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const s = (t) => t * t * (3 - 2 * t);
  const base = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), u = s(x - xi), v = s(y - yi); const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  return (x, y, ott = 4) => { let v = 0, a = 0.5, f = 1, tot = 0; for (let i = 0; i < ott; i++) { v += a * base(x * f + i * 17.3, y * f + i * 9.1); tot += a; a *= 0.5; f *= 2; } return v / tot; };
}

// Ogni mondo ha un destino suo: la stessa scoperta può essere facile in uno e difficilissima in un altro.
function hashTesto(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h; }
export function destino(w, chiave) { let n = Math.imul(hashTesto(chiave) ^ w.semeFato, 0x9e3779b1); n = Math.imul(n ^ (n >>> 15), 0x85ebca6b); return ((n ^ (n >>> 13)) >>> 0) / 4294967296; }
export const affinita = (w, id) => 0.5 * Math.pow(3.6, destino(w, 'sc:' + id)); // da 0,5 a 1,8
