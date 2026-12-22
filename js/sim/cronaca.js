// La memoria del mondo.
export function racconta(w, tipo, peso, testo, dove, chi, extra) {
  w.cronaca.push({ n: w.prossimo++, t: w.t, k: tipo, p: peso, s: testo, ...(dove ? { x: Math.round(dove.x), y: Math.round(dove.y) } : {}), ...(chi ? { chi } : {}), ...extra });
  if (w.cronaca.length > 700) { // si dimenticano prima le cose piccole e vecchie
    const taglio = w.cronaca.length - 250; let via = 120;
    for (let p = 1; p <= 2 && via > 0; p++) w.cronaca = w.cronaca.filter((e, i) => !(i < taglio && e.p === p && via-- > 0));
    if (w.cronaca.length > 700) w.cronaca.splice(0, w.cronaca.length - 640);
  }
}
const MITI = {
  scoperta: ['Si dice che {chi} abbia rubato quel segreto a una stella.', 'Raccontano che {chi} parlasse con le pietre, e che le pietre rispondessero.', 'Dicono che {chi} sapesse già tutto prima di nascere, e che abbia solo aspettato il momento.'],
  bestia: ['La bestia era alta come tre alberi, giurano. Prima erano due.', 'Dicono che la bestia, morendo, abbia pronunciato un nome.', 'Ogni volta che la raccontano, i denti sono più lunghi.'],
  cielo: ['Dicono che il cielo quella volta avesse un volto.', 'Raccontano che la terra abbia tremato per sette giorni. Furono pochi istanti.', 'Giurano che chi guardava in alto, quella notte, non abbia più sentito freddo.'],
  nascita: ['Dicono che {chi} sia venuto al mondo già ridendo.', 'Raccontano che alla nascita di {chi} tutti i lupi abbiano taciuto.'],
  inizio: ['In principio erano in due, e il mondo aveva appena smesso di fumare.', 'Raccontano che i primi due siano usciti dal fuoco tenendosi per mano.', 'Dicono che i primi due abbiano dato il nome a ogni cosa, e che ne manchi ancora una.'],
};
export const mito = (tipo) => MITI[tipo];
