// Le forme di governo e le leggi: solo numeri e nomi, nessun calcolo. Gli indici da 0 a 6 sono nei mondi salvati da sempre: non si spostano, si aggiunge in fondo.
// g: quanto spinge alla guerra (indole); rig: quanto è saldo; eff: effetti sul popolo; sens: quanto lo tocca una crisi dei prezzi; sp: come spende [pane, difesa, scuole, opere, cure]; ta: tasse 0-2; stato: come si chiama uno stato guidato così
export const GOVERNI = [
  { nome: 'Nessuno comanda', capo: ['', ''], g: 0, rig: 0, ic: 'go_0' }, { nome: 'Il più ascoltato', capo: ['guida', 'guida'], g: 0, rig: 0.2, ic: 'go_1' }, { nome: 'Capotribù', capo: ['capotribù', 'capotribù'], g: 4, rig: 0.4, ic: 'go_2' },
  { nome: 'Consiglio degli anziani', capo: ['primo del consiglio', 'prima del consiglio'], g: -6, rig: 0.55, ic: 'go_3', sp: [3, 1, 2, 2, 2], ta: 1, stato: 'Lega', info: 'Si decide in cerchio, piano. Poche guerre, pochi scossoni.' },
  { nome: 'Regno', capo: ['re', 'regina'], g: 8, rig: 0.9, ic: 'go_4', sp: [1, 3, 1, 4, 1], ta: 2, stato: 'Regno', info: 'Uno solo decide, poi i suoi figli. Ama le grandi opere e difende l\'onore.' },
  { nome: 'Parlamento', capo: ['primo cittadino', 'prima cittadina'], g: -14, rig: 0.7, ic: 'go_5', sp: [2, 2, 3, 2, 2], ta: 1, eff: { umore: 1.08 }, stato: 'Repubblica', info: 'Si vota. Poco portato alla guerra, ma se il pane rincara chi comanda cade in fretta.' },
  { nome: 'Impero', capo: ['imperatore', 'imperatrice'], g: 32, rig: 0.97, ic: 'go_6', sp: [1, 4, 1, 4, 1], ta: 2, eff: { difesa: 1.1, umore: 0.92 }, sens: 0.9, stato: 'Impero', info: 'Vuole altre città. Forte finché vince.' },
  { nome: 'Repubblica dei mercanti', capo: ['doge', 'dogaressa'], g: -10, rig: 0.6, ic: 'go_7', sp: [1, 2, 2, 4, 1], ta: 0, eff: { commercio: 1.35, umore: 1.04 }, sens: 1.5, stato: 'Repubblica', info: 'Comanda chi commercia. Ricca quando i prezzi stanno fermi, fragile quando impazziscono.' },
  { nome: 'Dittatura', capo: ['dittatore', 'dittatrice'], g: 42, rig: 0.95, ic: 'go_8', sp: [1, 5, 1, 2, 0], ta: 2, eff: { difesa: 1.18, umore: 0.8 }, sens: 0.7, stato: 'Dominio', info: 'Nasce dalle crisi e vive di nemici. Prima o poi cerca una guerra.' },
  { nome: 'Comune dei pari', capo: ['portavoce', 'portavoce'], g: -2, rig: 0.6, ic: 'go_9', sp: [4, 1, 2, 2, 3], ta: 2, eff: { commercio: 0.75, spreco: 0.8, umore: 1.05 }, sens: 0.5, stato: 'Unione', info: 'Tutto si divide. I prezzi contano poco, i commerci anche.' },
  { nome: 'Teocrazia', capo: ['sommo sacerdote', 'somma sacerdotessa'], g: 12, rig: 0.85, ic: 'go_10', sp: [2, 2, 1, 4, 2], ta: 1, eff: { fede: 1.5, sapere: 0.88 }, sens: 0.8, stato: 'Santo regno', info: 'Comanda chi parla col cielo: ti ascoltano più degli altri, e non amano chi crede in altro.' },
  { nome: 'Repubblica della pace', capo: ['custode', 'custode'], g: -48, rig: 0.6, ic: 'go_11', sp: [3, 0, 3, 2, 3], ta: 1, eff: { umore: 1.12, difesa: 0.85, sapere: 1.06 }, stato: 'Repubblica', info: 'Non attacca mai nessuno. Vive bene, ma chi la vuole prendere trova poche guardie.' },
  { nome: 'Governo dei sapienti', capo: ['primo sapiente', 'prima sapiente'], g: -18, rig: 0.65, ic: 'go_12', sp: [2, 1, 5, 2, 2], ta: 1, eff: { sapere: 1.25 }, stato: 'Repubblica', info: 'Comanda chi studia. Scopre prima degli altri e legge bene i conti.' },
  { nome: 'Anarchia', capo: ['voce più forte', 'voce più forte'], g: 14, rig: 0.1, ic: 'go_13', sp: [1, 1, 0, 0, 0], ta: 0, eff: { umore: 0.85, difesa: 0.8, commercio: 0.8 }, sens: 0.6, stato: 'Lega', info: 'Nessuno obbedisce a nessuno. Dura poco, poi qualcuno prende il comando.' },
];
export const SCEGLI = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]; // quelli che si possono dare a un popolo
export const VOCI = [['pane', 'Pane', 'u2_cibo'], ['difesa', 'Difesa', 'u2_guerra'], ['scuole', 'Scuole', 'u_idea'], ['opere', 'Opere', 'u2_materiali'], ['cure', 'Cure', 'u_cura']];
// le leggi: ogni voce ha le sue scelte; la prima volta la decide chi comanda
export const LEGGI = {
  tasse: { nome: 'Tasse', v: ['Leggere', 'Giuste', 'Pesanti'], info: 'Quanto ognuno dà alla cassa del comune. Pesanti: cassa piena, facce scure.' },
  leva: { nome: 'Soldati', v: ['Volontari', 'Leva', 'Tutti in armi'], info: 'Quanti partono quando c\'è da combattere. Più soldati, meno braccia nei campi.' },
  porte: { nome: 'Porte', v: ['Chiuse', 'Aperte'], info: 'Aperte: arrivano mercanti, gente e idee, ma anche le crisi degli altri. Chiuse: si è più soli e più al sicuro.' },
};
export const ENTRATE = [7, 11, 16]; // quante monete di spesa pagano le tasse
