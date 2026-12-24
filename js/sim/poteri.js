// I poteri di chi guarda. I Favilli se ne accorgono, e ci costruiscono sopra delle credenze.
import { panico } from './panico.js'; import { L, GIORNO, ANNO, T, rnd, rf, ri, prob, uno, lim, idx, dentro, dist, eta } from './base.js';
import { racconta } from './cronaca.js';
import { nuovoFronte, incendia, pioggiaIn, segna } from './cielo.js';
import { liberaSpecie, mortaBestia, nuovaBestia } from './bestie.js';
import { abitanti, centro, deposita, aggiornaMod, aggiornaEra, nuovoVillaggio, finito, inGuerra, dichiara } from './villaggi.js';
import { vai, emo, muore, sangue, nuovoFavillo, sposa, ammala, nuovoMorbo } from './favilli.js';
import { MAGICI, radunoMaghi } from './maghi.js'; import { arrivi, eseguiOp } from './eventi.js'; import { schiera } from './battaglie.js'; import { piovono } from './moneta.js'; import { STRANI, BOMBE, nascono, innesca } from './strani.js'; import { liberaBabbo } from './natale.js';

// blocco: dio (quello che fa paura), aiuta (quello che serve a loro). Quello che si posa sulla mappa sta in posabili()
export const POTERI = [
  { id: 'fulmine', nome: 'Fulmine', icona: 'u_fulmine', blocco: 'dio', fav: -5, paura: 14, info: 'Colpisce un punto. Può accendere un incendio.' },
  { id: 'meteora', nome: 'Meteora', icona: 'u_meteora', blocco: 'dio', fav: -16, paura: 30, info: 'Cancella tutto in un raggio di quattro caselle. Lascia del ferro.' },
  { id: 'meteore', nome: 'Pioggia di meteore', icona: 'u2_meteore', blocco: 'dio', fav: -20, paura: 34, info: 'Una decina di meteore cade intorno al punto che scegli.' },
  { id: 'tornado', nome: 'Tornado', icona: 'u_tornado', blocco: 'dio', fav: -10, paura: 20, info: 'Vaga per un po\' e distrugge quello che tocca.' },
  { id: 'terremoto', nome: 'Terremoto', icona: 'u2_terremoto', blocco: 'dio', fav: -14, paura: 28, info: 'La terra trema, poi arrivano le repliche.' },
  { id: 'alluvione', nome: 'Alluvione', icona: 'u2_alluvione', blocco: 'dio', fav: -10, paura: 18, info: 'Le rive più vicine finiscono sott\'acqua per qualche giorno.' },
  { id: 'rogo', nome: 'Incendio', icona: 'u2_rogo', blocco: 'dio', fav: -9, paura: 18, info: 'Appicca il fuoco. Il vento fa il resto.' },
  { id: 'tempesta', nome: 'Tempesta', icona: 'u2_tempesta', blocco: 'dio', fav: -5, paura: 12, info: 'Un temporale enorme, pieno di fulmini.' },
  { id: 'bufera', nome: 'Bufera', icona: 'u_neve', blocco: 'dio', fav: -4, paura: 6, info: 'Gelo improvviso su tutto il mondo per un giorno.' },
  { id: 'siccita', nome: 'Siccità', icona: 'u2_siccita', blocco: 'dio', fav: -6, paura: 8, info: 'Niente pioggia per una stagione, in tutto il mondo.' },
  { id: 'eclissi', nome: 'Eclissi', icona: 'u2_eclissi', blocco: 'dio', fav: 0, paura: 16, info: 'Il sole si spegne per qualche minuto.' },
  { id: 'peste', nome: 'Pestilenza', icona: 'u2_peste', blocco: 'dio', fav: -14, paura: 22, info: 'Chi sta vicino al punto che scegli si ammala, e può contagiare gli altri.' },
  { id: 'locuste', nome: 'Locuste', icona: 'u2_locuste', blocco: 'dio', fav: -8, paura: 12, info: 'Divorano i raccolti e metà delle scorte di cibo del villaggio più vicino.' },
  { id: 'guerra', nome: 'Guerra', icona: 'u2_guerra', blocco: 'dio', fav: -6, paura: 4, info: 'Scegli un popolo, poi un altro: scoppia la guerra fra i due.' },
  { id: 'pioggia', nome: 'Pioggia', icona: 'u_pioggia', blocco: 'aiuta', fav: 5, info: 'Fa piovere sulla zona. Dove fa freddo diventa neve. Spegne gli incendi.' },
  { id: 'abbondanza', nome: 'Cibo', icona: 'u2_cibo', blocco: 'aiuta', fav: 7, info: 'Fa crescere cibo nella zona e riempie un po\' il deposito del villaggio.' },
  { id: 'ispirazione', nome: 'Ispirazione', icona: 'u_idea', blocco: 'aiuta', fav: 3, info: 'Clicca vicino a un Favillo: per un giorno avrà molte più probabilità di scoprire qualcosa.' },
  { id: 'materiali', nome: 'Materiali', icona: 'u2_materiali', blocco: 'aiuta', fav: 5, info: 'Legna, pietra e quello che il villaggio sa già lavorare.' },
  { id: 'guarigione', nome: 'Guarigione', icona: 'u_cura', blocco: 'aiuta', fav: 9, info: 'Guarisce ferite e malattie nella zona.' },
  { id: 'culla', nome: 'Nascite', icona: 'u2_culla', blocco: 'aiuta', fav: 5, info: 'Nel villaggio più vicino nascono due bambini.' },
  { id: 'viandanti', nome: 'Viandanti', icona: 'u_orme', blocco: 'aiuta', fav: 2, info: 'Porta due nuovi Favilli nel villaggio più vicino.' },
  { id: 'pace', nome: 'Pace', icona: 'u2_pace', blocco: 'aiuta', fav: 6, info: 'Ferma le guerre del villaggio più vicino.' },
  { id: 'monete', nome: 'Monete', icona: 'mv_mucchio', blocco: 'aiuta', fav: 6, info: 'Fa piovere monete sul villaggio più vicino. Tutti ricchi, finché i prezzi non se ne accorgono.' },
  { id: 'borse', nome: 'Borse vuote', icona: 'mv_buco', blocco: 'dio', fav: -6, paura: 4, info: 'Fa sparire quasi metà del denaro del villaggio più vicino.' },
  { id: 'natale', nome: 'Babbo Natale', icona: 'nl_babbo_2', blocco: 'aiuta', fav: 6, info: 'Attraversa tutto il mondo con la slitta e lascia regali. Chi li vede corre ad aprirli, e dentro c\'è sempre qualcosa di utile.' },
  { id: 'sereno', nome: 'Sereno', icona: 'u_sole', blocco: 'aiuta', fav: 3, info: 'Scaccia le nuvole, ferma il gelo e la siccità.' },
];
const PERSONE = [['uomo', 'Uomo'], ['donna', 'Donna'], ['bimbo', 'Bambino'], ['bimba', 'Bambina'], ['vecchio', 'Anziano'], ['vecchia', 'Anziana'], ['famiglia', 'Famiglia'], ['popolo', 'Popolo nuovo']];
// tutto quello che si può mettere sulla mappa, diviso per famiglie
export function posabili(w, R) {
  const sp = R.elSpecie, B = (f) => sp.filter(f).map((s) => ({ id: 'b:' + s.id, nome: s.nome, icona: s.sprite })), noto = (d) => !d.serve || w.villaggi.some((v) => v.sa[d.serve] && abitanti(w, v).length);
  return { persone: ['Persone', 'u2_famiglia', PERSONE.map(([k, n]) => ({ id: 'p:' + k, nome: n, icona: k === 'famiglia' ? 'u2_famiglia' : k === 'popolo' ? 'u_gente' : null, tipo: k }))],
    figure: ['Figure e mestieri', 'fi_mago_m_2', Object.values(R.figure || {}).map((f) => ({ id: 'f:' + f.id, nome: f.nome[0][0].toUpperCase() + f.nome[0].slice(1), icona: `fi_${f.id}_${f.id === 'strega' || f.id === 'insegnante' ? 'f' : 'm'}_2` }))],
    casa: ['Animali di casa', 'pecora', B((s) => s.indole === 'domestico')], selvatici: ['Animali selvatici', 'u2_orma', B((s) => s.indole !== 'domestico' && !s.strano && !s.colosso && !s.fine)], antichi: ['Giganti e creature', 'mammut', B((s) => s.indole !== 'domestico' && (s.strano || s.colosso || s.fine))],
    piante: ['Piante e rocce', 'u2_pianta', R.elNodi.filter((n) => !n.decoro).map((n) => ({ id: 'n:' + n.id, nome: n.nome, icona: n.sprite }))],
    case: ['Costruzioni', 'u2_carte', R.elEdifici.filter((d) => !d.centro && !d.mondo && d.id !== 'braciere' && !d.meraviglia && !d.vicino && (d.luogo === undefined || w.cal) && noto(d)).map((d) => ({ id: 'e:' + d.id, nome: d.nome, icona: d.svago && !d.sprite.startsWith('em_') ? 'sg_' + d.id.slice(3) : d.sprite, ed: d.id }))],
    opere: ['Grandi opere', 'm_testa', R.elEdifici.filter((d) => d.meraviglia && noto(d)).map((d) => ({ id: 'e:' + d.id, nome: d.nome, icona: d.sprite }))] };
}
// le cose strane e le bombe stanno nella Modalità Dio, accanto alle catastrofi
export const stranezze = () => ({ strani: ['Cose strane', 'sx_zombie_2', Object.entries(STRANI).filter(([, d]) => !d.drago).map(([k, d]) => ({ id: 's:' + k, nome: d.nome, icona: d.ic }))], draghi: ['Draghi', 'drfuoco_3', Object.entries(STRANI).filter(([, d]) => d.drago).map(([k, d]) => ({ id: 's:' + k, nome: d.nome, icona: d.ic }))], bombe: ['Bombe', 'sx_b_tonda', Object.entries(BOMBE).map(([k, d]) => ({ id: 'x:' + k, nome: d.nome, icona: d.ic }))] });
export const MODI = {
  reale: { nome: 'Reale', info: 'Guardi e basta. Si parte dall\'anno 0 e il tempo non corre oltre 10×.' },
  divino: { nome: 'Divina', info: 'Tutti i poteri, senza limiti. Puoi aiutarli, distruggerli, o mettere sulla mappa quello che vuoi.' },
};
export const permessi = (w) => (w.modo === 'divino' ? POTERI : []);
const RISPOSTA = { pioggia: ['pioggia'], cibo: ['abbondanza'], guarigione: ['guarigione'], segno: POTERI.map((p) => p.id) };

export const vicino = (w, x, y) => w.villaggi.filter((v) => abitanti(w, v).length).sort((a, b) => dist(a.x + 1, a.y + 1, x, y) - dist(b.x + 1, b.y + 1, x, y))[0];
const asciutta = (w, x, y) => dentro(x | 0, y | 0) && !w._.bl[idx(x | 0, y | 0)];
// mettere una cosa sulla mappa
export function posa(w, R, id, x, y) {
  if (w.modo !== 'divino' || !dentro(x | 0, y | 0)) return false; const [q, k] = [id[0], id.slice(2)];
  if (q === 'b') { const s = R.specie[k]; if (!s || (s.indole !== 'volante' && !asciutta(w, x, y))) return 'posto'; const v = s.indole === 'domestico' && vicino(w, x, y), b = nuovaBestia(w, k, x, y, null, v && dist(v.x, v.y, x, y) < 30 ? v.id : 0); b.hp = s.vita; b.att = 30; b.dio = 1; if (!w.specie[k]) w.specie[k] = { da: w.t }; w.specie[k].fine = 0; return true; }
  if (q === 's') { if (!STRANI[k]) return false; if (!STRANI[k].vola && !STRANI[k].etereo && !asciutta(w, x, y)) return 'posto'; return nascono(w, k, x, y); }
  if (q === 'x') return innesca(w, k, x, y);
  if (q === 'n') { const n = R.nodi[k]; if (!n || w.terra[idx(x | 0, y | 0)] <= T.ACQUA) return 'posto'; if (!pianta(w, R, k, x, y)) return 'posto'; w._.sporco = true; return true; }
  if (q === 'e') { const d = R.edifici[k], v = vicino(w, x, y); if (!d || !v) return 'nessuno'; const [a, b] = d.dim, X = Math.round(x - a / 2), Y = Math.round(y - b / 2); if (X < 2 || Y < 2 || X + a > L - 3 || Y + b > L - 3) return 'posto'; for (let j = Y; j < Y + b; j++) for (let i = X; i < X + a; i++) if (w.terra[idx(i, j)] <= T.ACQUA || w._.bl[idx(i, j)] && !w._.nodoA.has(idx(i, j)) || w._.viaC?.[idx(i, j)]) return 'posto'; if (w.edifici.some((e) => X < e.x + e.w && X + a > e.x && Y < e.y + e.h && Y + b > e.y)) return 'posto';
    const e = { id: w.prossimo++, k, v: v.id, x: X, y: Y, w: a, h: b, lav: 0, fatto: false, hp: 100, t: w.t }; w.nodi = w.nodi.filter((n) => !(n.x >= X && n.x < X + a && n.y >= Y && n.y < Y + b)); w.edifici.push(e); finito(w, R, e); v.segni['potere:casa'] = (v.segni['potere:casa'] || 0) + 1; for (const p of abitanti(w, v)) if (dist(p.x, p.y, x, y) < 9 && p.st !== 'dorme') emo(w, p, 'u_preghiera', 70); return true; }
  if (q === 'f') { const F = R.figure?.[k], v = vicino(w, x, y); if (!F || !asciutta(w, x, y)) return 'posto'; if (!v) return 'nessuno'; const p = nuovoFavillo(w, { v: v.id, x, y, eta: rf(w, 21, 34), s: prob(w, 0.5) ? 'f' : 'm' }); p.fi = k; p.fis = 1; p.att = 60; p.bio.push({ t: w.t, s: 'compare in mezzo a una luce' }); w._.sporcoGente = true; w.anime.push({ x, y, t: w.t }); if (MAGICI.includes(k)) radunoMaghi(w, R, x, y); return true; }
  if (q === 'p') { if (!asciutta(w, x, y)) return 'posto'; if (k === 'popolo') { const X = Math.round(x) - 1, Y = Math.round(y) - 1; for (let j = Y - 1; j < Y + 4; j++) for (let i = X - 1; i < X + 3; i++) if (!dentro(i, j) || (w._.bl[idx(i, j)] && !w._.nodoA.has(idx(i, j)))) return 'posto'; if (w.villaggi.some((v) => abitanti(w, v).length && dist(v.x, v.y, X, Y) < 11)) return 'posto'; w.nodi = w.nodi.filter((n) => !(n.x >= X - 1 && n.x <= X + 2 && n.y >= Y - 1 && n.y <= Y + 3)); const m = vicino(w, x, y), v = nuovoVillaggio(w, R, X, Y); if (m) { for (const s in m.sa) if (R.ere.findIndex((e) => e.id === R.scoperte[s]?.era) <= 1) v.sa[s] = { ...m.sa[s], da: 'il cielo' }; aggiornaMod(w, R, v); aggiornaEra(w, R, v); } for (let i = 0; i < 6; i++) nuovoFavillo(w, { v: v.id, x: X + 0.5 + (i % 3) * 0.6, y: Y + 2.6 + (i > 2 ? 0.5 : 0), eta: rf(w, 17, 26), s: i % 2 ? 'f' : 'm' }); w._.sporco = true; w._.sporcoGente = true; racconta(w, 'fondazione', 3, `Sei Favilli si guardano intorno e non ricordano da dove vengono. Chiamano questo posto ${v.nome}.`, centro(v)); return true; }
    const v = vicino(w, x, y); if (!v) return 'nessuno'; const E = { uomo: [24, 'm'], donna: [23, 'f'], bimbo: [6, 'm'], bimba: [6, 'f'], vecchio: [64, 'm'], vecchia: [63, 'f'] }, l = k === 'famiglia' ? ['uomo', 'donna', 'bimbo', 'bimba'] : [k], n = l.map((t, i) => { const p = nuovoFavillo(w, { v: v.id, x: x + (i - (l.length - 1) / 2) * 0.5, y: y + (i % 2) * 0.2, eta: E[t][0] + rf(w, -2, 3), s: E[t][1] }); p.f = null; p.att = 60 + i * 10; p.bio.push({ t: w.t, s: 'compare in mezzo a una luce' }); return p; }); if (n.length > 1) sposa(w, n[0], n[1]); for (const c of n.slice(2)) { c.pd = n[0].id; c.ma = n[1].id; } w._.sporcoGente = true; w.anime.push({ x, y, t: w.t }); return true; }
  return false;
}
// primo: solo per la discordia, il popolo scelto col primo clic
export function usaPotere(w, R, id, x, y, primo) {
  if (id[1] === ':') return posa(w, R, id, x, y);
  const P = permessi(w).find((p) => p.id === id); if (!P || !dentro(x | 0, y | 0)) return false;
  const gente = (r) => w.gente.filter((p) => dist(p.x, p.y, x, y) < r && !p.morto);
  switch (id) {
    case 'pioggia': { const f = nuovoFronte(w, x, y, 15, 'pioggia', 260); f.vx *= 0.3; f.vy *= 0.3; w.siccita = 0; break; }
    case 'sereno': w.fronti = []; w.gelo = 0; w.siccita = 0; break;
    case 'meteore': for (let i = 0; i < 9; i++) w.meteore.push({ x: lim(x + rf(w, -13, 13), 3, L - 4), y: lim(y + rf(w, -9, 9), 3, L - 4), t: w.t + 24 + i * 9, d: 24 }); break;
    case 'terremoto': case 'alluvione': case 'tempesta': { const q = { x: Math.round(x) - 1, y: Math.round(y) - 1, id: vicino(w, x, y)?.id || 0 }; eseguiOp(w, R, { op: id, giorni: id === 'tempesta' ? 0.3 : 0.5, forza: [0.75, 1] }, q); break; }
    case 'rogo': for (let k = 0; k < 9; k++) incendia(w, (x + rf(w, -2.2, 2.2)) | 0, (y + rf(w, -1.8, 1.8)) | 0, 1); break;
    case 'siccita': w.siccita = w.t + 3 * GIORNO; w.fronti = []; break;
    case 'eclissi': w.eclissi = w.t + 260; break;
    case 'peste': { const m = nuovoMorbo(w); let n = 0; for (const p of gente(6)) if (n < 9 && ammala(w, p, m)) { n++; emo(w, p, 'u_teschio', 90); } if (!n) return 'nessuno'; break; }
    case 'natale': if (!liberaBabbo(w, x, y)) return 'gia'; break;
    case 'locuste': { const v = vicino(w, x, y); if (!v) return 'nessuno'; for (const o of w.nodi) if (dist(o.x, o.y, x, y) < 10 && R.nodi[o.k].rigenera) o.a = 0; for (const r of R.elRisorse) if (r.tipo === 'cibo' && v.m[r.id]) v.m[r.id] *= 0.5; break; }
    case 'guerra': { const a = w._.vil.get(primo), b = vicino(w, x, y); if (!a || !b || a === b) return 'nessuno'; if (abitanti(w, a).length < 6 || abitanti(w, b).length < 6) return 'pochi'; if (inGuerra(w, a).some(([k]) => k.split(':').includes(String(b.id)))) return 'guerra'; dichiara(w, R, a, b); const g = Object.values(w.guerre).find((g) => !g.fine && g.a === a.id && g.b === b.id); if (g && !schiera(w, R, g, a, b)) schiera(w, R, g, b, a); break; }
    case 'pace': { const v = vicino(w, x, y), l = v ? inGuerra(w, v) : []; if (!l.length) return 'pace'; for (const [k, g] of l) { g.fine = w.t; const o = w._.vil.get(+k.split(':').find((i) => i !== String(v.id))); if (o) { v.rel[o.id] = o.rel[v.id] = 15; racconta(w, 'alleanza', 3, `Una colomba si posa fra ${v.nome} e ${o.nome}. Nessuno ha il coraggio di tirare per primo, e la guerra ${g.nome} finisce lì.`, centro(v)); } } break; }
    case 'materiali': { const v = vicino(w, x, y); if (!v) return 'nessuno'; for (const r of R.elRisorse) if (r.tipo === 'materiale' && (['legno', 'pietra', 'fibra'].includes(r.id) || (v.m[r.id] || 0) > 0)) v.m[r.id] = (v.m[r.id] || 0) + (r.id === 'legno' || r.id === 'pietra' ? 45 : 14); break; }
    case 'monete': case 'borse': { const v = vicino(w, x, y); if (!v) return 'nessuno'; const r = piovono(w, R, v, x, y, id === 'monete' ? 1 : -1); if (r !== true) return r; break; }
    case 'culla': { const v = vicino(w, x, y); if (!v) return 'nessuno'; const m = abitanti(w, v).filter((p) => p.s === 'f' && eta(w, p) > 17 && eta(w, p) < 45); for (let i = 0; i < 2; i++) { const a = m.length ? uno(w, m) : null, p = nuovoFavillo(w, { v: v.id, x: (a?.x ?? v.x + 1), y: (a?.y ?? v.y + 2.6), eta: 0, s: prob(w, 0.5) ? 'f' : 'm' }); if (a) { p.ma = a.id; p.pd = a.pa || 0; emo(w, a, 'u_cura', 90); } } w._.sporcoGente = true; break; }
    case 'bufera': w.gelo = w.t + GIORNO; w.geloGradi = -14; nuovoFronte(w, x, y, 26, 'pioggia', 420); break;
    case 'ispirazione': { const g = gente(5).filter((p) => eta(w, p) > 10).sort((a, b) => dist(a.x, a.y, x, y) - dist(b.x, b.y, x, y))[0]; if (!g) return 'nessuno'; g.isp = w.t + GIORNO; emo(w, g, 'u_idea', 200); break; }
    case 'abbondanza': { let n = 0; for (const o of w.nodi) if (dist(o.x, o.y, x, y) < 8 && R.nodi[o.k].rigenera) { o.a = R.nodi[o.k].qta * 1.5; } for (let k = 0; k < 40 && n < 7; k++) n += pianta(w, R, 'cespuglio', x + rf(w, -5, 5), y + rf(w, -5, 5)); const v = vicino(w, x, y); if (v && dist(v.x, v.y, x, y) < 24) v.m.bacche = (v.m.bacche || 0) + 40; break; }
    case 'guarigione': for (const p of gente(9)) { p.hp = 100; p.malato = 0; emo(w, p, 'u_cura', 80); } break;
    case 'bosco': for (let k = 0, n = 0; k < 80 && n < 22; k++) { const X = x + rf(w, -5, 5), Y = y + rf(w, -5, 5); if (!dentro(X | 0, Y | 0)) continue; const t = w.temp[idx(X | 0, Y | 0)]; n += pianta(w, R, t < 5 ? 'pino' : t > 22 ? 'palma' : prob(w, 0.3) ? 'betulla' : 'quercia', X, Y); } break;
    case 'branco': liberaSpecie(w, R, 'cervo', 5, w, { vicino: { x, y }, libero: true }); break;
    case 'viandanti': { const v = w.villaggi.filter((v) => abitanti(w, v).length).sort((a, b) => dist(a.x, a.y, x, y) - dist(b.x, b.y, x, y))[0]; if (!v) return 'nessuno'; arrivi(w, R, v, 2); break; }
    case 'fulmine': w.lampi.push({ x, y, t: w.t }); incendia(w, x | 0, y | 0); panico(w, x, y, 13, 'u_fulmine'); for (const p of gente(1.3)) { p.hp -= 110; p.male = 'fulmine'; } for (const b of w.bestie) if (dist(b.x, b.y, x, y) < 1.4) { b.hp -= 60; if (b.hp <= 0) mortaBestia(w, R, b); } for (const e of w.edifici) if (x >= e.x && x <= e.x + e.w && y >= e.y - 1 && y <= e.y + e.h && !R.edifici[e.k].centro && !R.edifici[e.k].svago) e.hp -= 35; segna(w, R, x, y, 30); break;
    case 'lupi': for (let i = 0; i < 4; i++) { const b = nuovaBestia(w, 'lupo', x + rf(w, -1, 1), y + rf(w, -1, 1)); b.hp = R.specie.lupo.vita; w.specie.lupo ||= { da: w.t }; } break;
    case 'tornado': w.tornado.push({ x, y, a: rnd(w) * 6.28, fine: w.t + 320 }); break;
    case 'meteora': w.meteore.push({ x, y, t: w.t + 28, d: 28, mia: 1 }); break;
  }
  for (const v of w.villaggi) {
    if (!abitanti(w, v).length || dist(v.x, v.y, x, y) > 24) continue; v.segni['potere:' + id] = (v.segni['potere:' + id] || 0) + 1; v.paura = lim(v.paura + (P.paura || -2), 0, 100);
    if (v.prega && RISPOSTA[v.prega.k].includes(id) && (P.fav > 0 || v.prega.k === 'segno')) { v.prega = null; v.fav = lim(v.fav + 22, -100, 100); racconta(w, 'fede', 2, `Il cielo ha risposto a ${v.nome}. Nessuno parla, molti piangono.`, centro(v)); } else v.fav = lim(v.fav + P.fav, -100, 100);
    for (const p of abitanti(w, v)) if (dist(p.x, p.y, x, y) < 9 && p.st !== 'dorme') emo(w, p, P.paura ? 'u_teschio' : 'u_preghiera', 70);
  }
  if (P.paura) { const v = w.villaggi.filter((v) => abitanti(w, v).length).sort((a, b) => dist(a.x, a.y, x, y) - dist(b.x, b.y, x, y))[0]; if (v && dist(v.x, v.y, x, y) < 24) racconta(w, 'potere', 2, { fulmine: `Un fulmine cade vicino a ${v.nome} ${pioggiaIn(w, x, y) > 0 ? 'e per un attimo è giorno' : 'senza una nuvola in cielo'}.`, lupi: `Dal nulla, un branco di lupi alle porte di ${v.nome}.`, tornado: `Una colonna di vento si alza vicino a ${v.nome}.`, meteora: `Il cielo si apre sopra ${v.nome}.`, bufera: `Il gelo cade su ${v.nome} in un respiro.`, meteore: `Il cielo di ${v.nome} si riempie di sassi accesi.`, terremoto: `La terra sotto ${v.nome} si scrolla come un cane bagnato.`, alluvione: `L'acqua sale verso ${v.nome}, e nessuno ha visto piovere.`, rogo: `Le fiamme si alzano vicino a ${v.nome} tutte insieme.`, tempesta: `Il cielo sopra ${v.nome} diventa nero a mezzogiorno.`, siccita: `Le nuvole girano al largo da ${v.nome}. L'erba scricchiola.`, eclissi: `A ${v.nome} il sole si spegne. Si sente solo respirare.`, peste: `A ${v.nome} qualcuno tossisce. Poi un altro.`, locuste: `Una nuvola ronzante si posa su ${v.nome}. Quando si alza, il cibo è metà.`, guerra: `A ${v.nome} qualcuno trova una lancia piantata davanti alla porta.` }[id] || `Qualcosa cambia sopra ${v.nome}.`, { x, y }, 0, { tit: P.nome }); }
  return true;
}
function pianta(w, R, k, x, y) { x |= 0; y |= 0; if (!dentro(x, y) || !R.nodi[k]) return 0; const i = idx(x, y); if (w._.bl[i] || w._.nodoA.has(i)) return 0; for (const e of w.edifici) if (x >= e.x - 1 && x <= e.x + e.w && y >= e.y - 1 && y <= e.y + e.h) return 0; const n = { i: w.prossimo++, k, x, y, a: R.nodi[k].qta, r: 0 }; w.nodi.push(n); w._.nodo.set(n.i, n); w._.nodoA.set(i, n); return 1; }

// chi vede il cielo accendersi scappa, se fa in tempo
export function allarmeCielo(w, m) { for (const p of w.gente) { const d = dist(p.x, p.y, m.x, m.y); if (d > 7 || p.dentro || p.morto || p.nave || p.barca || p.st === 'dorme' || p.f?.k === 'guerra' || p.f?.k === 'fuggi') continue; const a = Math.atan2(p.y - m.y, p.x - m.x) + rf(w, -0.5, 0.5), x = lim(m.x + Math.cos(a) * 9, 2, L - 3), y = lim(m.y + Math.sin(a) * 8, 2, L - 3); p.st = 'fermo'; p.via = null; p.car = null; p.att = 0; p.f = { k: 'fuggi' }; if (vai(w, p, x, y)) emo(w, p, 'u_meteora', 40); else p.f = null; } }
export function impatto(w, R, m) {
  const { x, y } = m, r = m.mia ? 4 : 3.2; w.crateri.push({ x, y, t: w.t }); if (w.crateri.length > 12) w.crateri.shift(); w.botti.push({ x, y, t: w.t });
  for (const p of w.gente) if (dist(p.x, p.y, x, y) < r) { p.hp = -1; p.male = 'meteora'; muore(w, R, p, 'meteora'); } for (const b of w.bestie) if (dist(b.x, b.y, x, y) < r) mortaBestia(w, R, b);
  for (const e of w.edifici) if (dist(e.x + e.w / 2, e.y + e.h / 2, x, y) < r + 0.8 && !R.edifici[e.k].centro) e.hp = 0; w.nodi = w.nodi.filter((n) => dist(n.x, n.y, x, y) > r * 0.8); w._.sporco = true;
  for (let k = 0; k < 7; k++) { const a = rnd(w) * 6.28; incendia(w, (x + Math.cos(a) * r) | 0, (y + Math.sin(a) * r) | 0); } if (R.nodi.ferro) pianta(w, R, 'ferro', x, y);
}
