// Le quattro culture: ogni popolo prende il carattere della terra dove nasce.
// Cambiano case, centro e tempio, il modo di disporre il villaggio, le scoperte verso cui si spinge e alcune forze e debolezze.
// Con le epoche moderne le case si somigliano (palazzine, stazioni, fabbriche sono di tutti): resta l'impronta nei primi secoli.
import { T, idx, lim, L } from './base.js';

const CASE = (c) => ({ riparo: `cu_${c}_1`, tenda: `cu_${c}_1`, capanna: `cu_${c}_2`, casa_legno: `cu_${c}_3`, casa_pietra: `cu_${c}_4`, casa_borgo: `cu_${c}_5`, casa_mattoni: `cu_${c}_6`, cerchio: `cu_${c}_centro`, tempio: `cu_${c}_tempio` });

export const CULTURE = {
  bosco: {
    nome: 'Gente dei boschi', agg: 'dei boschi', breve: 'Boschi', colore: '#6fae6a',
    tratto: 'Lavorano il legno meglio di tutti e cacciano nel fitto. Le loro case di legno però bruciano facilmente.',
    effetti: { 'resa.taglia': 1.2, 'velocita.taglia': 1.15, 'caccia.danno': 1.1, 'resa.raccogli': 1.08 },
    spinta: { carpenteria: 1.6, trappole: 1.4, erboristeria: 1.4, canestri: 1.3, riti: 1.3, miele: 1.5, apicoltura: 1.4, mulino: 1.2 },
    sprite: {}, sparso: 1, fuoco: 1.3,
  },
  gelo: {
    nome: 'Gente delle nevi', agg: 'delle nevi', breve: 'Nevi', colore: '#9fc6dd',
    tratto: 'Resistono al freddo e sono cacciatori formidabili. Fanno pochi figli e stanno stretti intorno al fuoco.',
    effetti: { freddo: 0.55, 'resa.caccia': 1.3, 'caccia.danno': 1.15, 'resa.pesca': 1.15, fertilita: 0.86, vita: 1.06, 'resa.coltiva': 0.8 },
    spinta: { concia: 1.8, trappole: 1.6, lancia: 1.4, racconti: 1.4, domesticazione: 1.5, cavalcare: 1.3, fari: 1.3, coltiva: 0.7, semina: 0.6, aratro: 0.7 },
    sprite: CASE('gelo'), sparso: 0.7, fuoco: 0.7,
  },
  sabbia: {
    nome: 'Gente delle sabbie', agg: 'delle sabbie', breve: 'Sabbie', colore: '#e0b25a',
    tratto: "Lavorano sabbia, argilla e pietra: mattoni crudi, arenaria, vasi e piramidi. Osservano il cielo, viaggiano in carovana e commerciano molto. L'acqua è poca.",
    effetti: { 'resa.scava': 1.3, 'velocita.scava': 1.15, 'velocita.costruisci': 1.12, sapere: 1.08, commercio: 1.3, 'resa.coltiva': 0.85, cura: 1.05 },
    spinta: { ceramica: 2, muratura: 2, calendario: 1.8, scrittura: 1.6, pozzo: 1.8, baratto: 1.6, templi: 1.5, ruota: 1.3, rame: 1.3, vela: 0.7, canoa: 0.6, zattera: 0.7 },
    sprite: CASE('sabbia'), sparso: 0.85, griglia: 1, fuoco: 0.6,
  },
  riva: {
    nome: 'Gente delle coste', agg: 'delle coste', breve: 'Coste', colore: '#5fc0c0',
    tratto: 'Vivono di pesca e di mare: costruiscono molte barche, vanno da una costa all\'altra e commerciano con chi sta oltre l\'acqua. Le loro case seguono la riva.',
    effetti: { 'resa.pesca': 1.35, 'velocita.pesca': 1.15, commercio: 1.15, umore: 1.04, difesa: 0.92 },
    spinta: { pesca: 1.8, tavola: 2, zattera: 2, canoa: 2, vela: 2, fari: 1.8, vaporetti: 1.6, corda: 1.4, tessitura: 1.3 },
    sprite: CASE('riva'), sparso: 1, riva: 1, fuoco: 1,
  },
};
export const cultura = (v) => CULTURE[v?.cul] || CULTURE.bosco;

// la cultura nasce dalla terra intorno al primo fuoco
export function culturaDi(w, x, y) {
  let gelo = 0, sabbia = 0, acqua = 0, n = 0;
  for (let dy = -9; dy <= 9; dy += 1) for (let dx = -9; dx <= 9; dx += 1) {
    const X = lim(x + dx, 0, L - 1) | 0, Y = lim(y + dy, 0, L - 1) | 0, i = idx(X, Y), t = w.terra[i], c = w.temp[i] + w.clima; n++;
    if (t <= T.ACQUA) { acqua++; continue; }
    if (t === T.NEVE || t === T.TUNDRA || c < 2) gelo++; else if (t === T.DESERTO || t === T.SECCA || (t === T.SABBIA && c > 18)) sabbia++;
  }
  const terra = n - acqua;
  if (gelo > terra * 0.35) return 'gelo';
  if (sabbia > terra * 0.35) return 'sabbia';
  if (acqua > n * 0.16) return 'riva';
  return 'bosco';
}
