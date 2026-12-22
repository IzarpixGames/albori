// Tante forme per la stessa cosa: automobili, aerei, mongolfiere, navi, alberi. Solo grafica: la scelta dipende dall'id, quindi resta la stessa. Se la tavola nuova manca si usa il disegno di sempre.
const H = (n) => { n = Math.imul(n ^ (n >>> 15), 0x85ebca6b); return ((n ^ (n >>> 13)) >>> 0) / 4294967296; };
const scegli = (D, l, id) => { const n = l[Math.floor(H(id * 17 + 5) * l.length)]; return n && D.a[n] ? n : null; }, serie = (p, l) => l.map((i) => `${p}_${i}`);
const AUTO = {
  auto1900: serie('au_e', [0, 1, 2, 3, 6, 7]), berlina: serie('au_e', [6, 7, 8, 10, 11, 12, 14, 16]), auto_blu: serie('au_e', [7, 11, 14, 15, 16, 18, 19, 20, 22]), pickup: serie('au_e', [4, 9, 13, 17, 21, 23]), camion: [...serie('au_e', [4, 9, 17]), null], bus: ['au_e_5', null],
  m_utilitaria: serie('au_m', [0, 3, 5, 6, 7, 16, 17, 19]), m_suv: serie('au_m', [2, 4, 8, 9, 10, 15, 18, 20]), m_taxi: ['au_m_12', null], m_furgone: serie('au_m', [1, 11, 18, 20]), m_bus: serie('au_m', [22, 23]), m_polizia: ['au_m_13', null], m_elettrica: serie('au_m', [16, 17, 18, 19]), m_busverde: ['au_m_23', null],
};
const ARIA = { jet: serie('av', [0, 1, 2, 3]), aereo: serie('av', [4, 6, 7, 8, 9, 11, 12, 13, 14, 15, 22]), elicottero: serie('av', [18, 19, 20, 21]) };
const MARE = { veliero: [[0, 1, 2], [2, 3, 4, 1], [5, 6, 7, 8, 9], [9, 10, 11, 8], [11, 18, 9]], vaporetto: [[13], [13], [13], [13, 15], [13, 15, 16, 20]] };
export const auto = (D, m) => (AUTO[m.k] ? scegli(D, AUTO[m.k], m.id) : null);
export function aria(D, w, m) { if (m.k === 'mongolfiera') { const v = w._.vil.get(m.v), tardi = (v?.sec ?? 0) >= 15 || (v?.era || 0) >= 5; return scegli(D, serie('mf', tardi ? [...Array(24).keys()] : [...Array(16).keys()]), m.id); } return ARIA[m.k] ? scegli(D, ARIA[m.k], m.id) : null; }
export function mare(D, w, m) { const l = MARE[m.k]; if (!l || m.hp !== undefined && m.hp < 45 || w.t - (m.sparo ?? -99) < 90 || H(m.id * 7) < 0.4) return null; const era = w._.vil.get(m.v)?.era || 0; return scegli(D, serie('nv', l[era < 2 ? 0 : era < 3 ? 1 : era < 4 ? 2 : era < 5 ? 3 : 4]), m.id); }
// gli alberi nuovi stanno in mezzo a quelli di prima, così un bosco non è mai fatto con lo stampino
const ALBERI = { quercia: ['nt_0', 'nt_1', 'nt_2', 'nt_3', 'nt_1', null], pino: ['nt_4', 'nt_5', 'nt_4', 'nt_7', null], betulla: ['nt_8', 'nt_9', 'nt_8', null], betulla_aut: ['nt_10', null], pino_neve: ['nt_6', 'nt_6', null], quercia_spoglia: ['nt_11', null], palma: ['nt_12', 'nt_14', null], al_cocco: ['nt_12', 'nt_14', null], al_dattero: ['nt_13', null], al_banano: ['nt_15', null], al_ciliegio: ['nt_16', null], al_acero_aut: ['nt_17', null], al_salice: ['nt_18', 'nt_18', null], al_acacia: ['nt_19', null], al_melo: ['nt_20', null], al_ulivo: ['nt_21', null], al_baobab: ['nt_22', null], al_bambu: ['nt_23', null], al_abete: ['nt_5', 'nt_4', null], al_faggio: ['nt_1', 'nt_2', null], al_castagno: ['nt_0', 'nt_3', null] };
export const albero = (D, n, i) => { const l = ALBERI[n]; return (l && scegli(D, l, i)) || n; };
// Un albero mosso dal vento: il tronco sta fermo, la chioma si piega a strati e la punta arriva in ritardo. L'onda del vento attraversa il bosco.
export function chioma(D, n, bx, by, s, fl, k, t, x, y, vento, trema) {
  const a = D.a[n], g = D.g; if (!a) return; const z = s * k, l = D.li(a, z), q = 2 ** l, w = a[2], h = a[3], im = D.pg(a, l), on = t * 0.95 - x * 0.22 - y * 0.09, forza = (0.55 + 0.45 * Math.sin(t * 0.23 + x * 0.05)) * (1.5 + vento * 7), d = fl ? -1 : 1;
  const p1 = Math.sin(on) * forza + trema * 0.6, p2 = Math.sin(on - 0.55) * forza * 1.25 + Math.sin(t * 2.9 + x * 1.7 + y) * 0.45, y1 = Math.round(h * 0.66), y2 = Math.round(h * 0.36), fetta = (a0, b0, da, a1) => { g.setTransform(d * z, 0, (da - a1) / Math.max(1, b0 - a0) * z, z, bx + (a1 * z), by - (h - b0) * z); g.drawImage(im, a[0] / q, (a[1] + a0) / q, w / q, (b0 - a0) / q, -w / 2, -(b0 - a0), w, b0 - a0 + 0.6); };
  fetta(y1, h, 0, 0); fetta(y2, y1, p1, 0); fetta(0, y2, p1 + p2, p1); g.setTransform(1, 0, 0, 1, 0, 0);
}
