// Le piante degli edifici in cui si entra: stanze, porte, mobili, posti dove si fa qualcosa e gente che ci sta. Misure in passi, ogni stanza conta da zero.
// Una stanza ha in alto il suo muro di fondo (MURO passi) e sotto il pavimento. s: porte nel muro di fondo, verso la stanza sopra; d: porta a destra (altezza dei piedi); u: l'uscita.
// m: 'mobile x y' (x del centro, y dove tocca terra; appesi: dove finiscono sul muro). p: 'posto x y raggio'. g: 'ruolo x y verso'.
export const MURO = 4;
// largo, profondo, tipo: 0 ingombra, 1 appeso, 2 steso a terra
const M = {
  lame_su: [2.4, 1.8, 2], lame_giu: [2.4, 1.8, 2], griglia: [3.6, 0, 1], porta_teschio: [3.8, 0, 1], trono_ossa: [4, 1.4], monte_oro: [4.4, 1.6], forziere_oro: [3.6, 1.5], forziere_tes: [3.4, 1.4], timone: [2.4, 0.8], bandiera_pir: [3.4, 0, 1], ossa: [3, 1], torcia: [0.9, 0, 1], idolo_sole: [2, 1], idolo_luna: [2, 1], idolo_teschio: [2, 1], idolo_pappagallo: [2, 1], masso: [3.2, 1], diario: [3.6, 1.2], stalagmiti: [3, 1], lastra: [3.8, 0, 1], polvere: [3, 1.2], cannone_pir: [3.6, 1.2], amache: [4, 1], cristalli: [2.8, 1],
  scrivania: [4.2, 1.5], scrivania2: [4, 1.5], sedia: [1.5, 0.8], riunioni: [9, 2.6], schedario: [1.5, 0.8], libreria: [3.8, 0.8], pianta: [1.7, 0.7], pianta2: [1.3, 0.7], acqua: [1.1, 0.7], distributore: [2, 0.9], stampante: [2.3, 1.1], server: [1.7, 0.9], divano: [4.2, 1.4], poltrona: [2.2, 1.2], tavolino: [2.4, 1.1], lavagna: [4, 0, 1], ascensore: [3.2, 0, 1], finestra: [4.6, 0, 1], quadro: [2.6, 0, 1], orologio: [1.1, 0, 1], cestino: [0.8, 0.5], attaccapanni: [1.3, 0.6], reception: [9, 1.8], lampada: [1.1, 0.5],
  sportelli: [10.5, 1.9], caveau: [5, 0, 1], caveau_ap: [5, 0, 1], lingotti: [3.6, 1.8], casse: [3, 1.6], cassette: [4.6, 0.7], postazione: [4.8, 1.6], schermo: [8.5, 0, 1], pressa: [4.2, 2], stampa: [5.6, 2], console: [6, 1.8], governatore: [5, 1.7], cordone: [2.6, 0.3], varco: [2.8, 0, 3], bancomat: [1.6, 0.9], colonna: [1.7, 1], statua: [2, 1.1], mappamondo: [6, 0, 1], divanetto: [4, 1.4], carrello: [2.2, 1.1], busto: [1.3, 0.8], bandiera: [1.5, 0.5], contasoldi: [3.6, 1.4], vetrina_monete: [2.6, 1.2],
  sbarre: [7, 0.5], branda: [3.2, 1.5], armadietti: [4, 0.8], interrogatorio: [3.6, 1.5], prove: [3.6, 0.9], rastrelliera: [3.8, 0, 1], bacheca: [3.8, 0, 1], stemma: [1.8, 0, 1], banco_polizia: [9.5, 1.8], giubbotti: [3.2, 0.9], radio: [3.8, 1.4], panca: [3.8, 0.9], banchetto: [2.4, 1.4], cattedra: [4.2, 1.5], lavagna_nera: [7, 0, 1], globo: [1.6, 0.8], laboratorio: [4.4, 1.5], tappeto_palestra: [4, 1.6, 2], canestro: [2.4, 0, 1], cavallina: [2.6, 1], pesi: [3, 1], pianoforte: [3, 1.2], mensa: [5.4, 2], scheletro: [1.3, 0.7],
  scaffale: [4.8, 1], scaffale2: [4.8, 1], frigo: [4.8, 1], cassa: [4.2, 1.5], frutta: [4.4, 1.7], banco_pane: [5, 1.5], carrelli: [3, 1.2], scatoloni: [2.6, 1.3], pesce: [4.6, 1.6], surgelati: [4, 1.6], cucina: [5, 1], fornelli: [2.6, 1], frigo_casa: [1.8, 0.9], tavola: [4.8, 2.2], letto: [4, 2.6], lettino: [2.6, 2.4], armadio: [3.4, 0.9], televisione: [3.6, 0.9], vasca: [3.6, 1.6], gabinetto: [1.3, 0.9], lavandino: [1.7, 0.7], camino: [3.8, 0.9], tappeto: [6, 2.6, 2], giochi: [2.2, 1.1],
  letto_osp: [3.2, 2.4], tenda: [3, 0.4], flebo: [1.7, 0.6], operatorio: [4.6, 1.8], medicinali: [3, 0.8], accettazione: [9.5, 1.8], carrozzina: [1.9, 1], radiografia: [3.2, 1.2], barella: [3.8, 1.4], microscopio: [3.4, 1.3], lettino_visita: [3.8, 1.5], bilancia: [1.2, 0.7], checkin: [5, 1.7], partenze: [8, 0, 1], nastro: [8.5, 2.8], varco_ap: [2.8, 0, 3], raggi: [4.6, 1.6], sedili: [4.4, 1.1], valigie: [2.6, 1.2], imbarco: [4.4, 0, 1], vetrata: [8, 0, 1], duty: [4, 0.9], bar: [6, 1.6], carrello_val: [2.2, 1.1],
  bancone_off: [5.2, 1.4], tornio: [4.4, 1.6], auto_ponte: [4.6, 2], attrezzi: [4, 0, 1], gomme: [1.7, 1], motore: [2.6, 1.3], bidoni: [2.8, 1.2], robot: [3, 1.4], nastro_off: [6, 1.6], generatore: [4.2, 1.8], casse_legno: [3, 1.6], muletto: [3, 1.7], statua_ant: [2.4, 1.2], dinosauro: [10, 2.6], dipinto1: [4.2, 0, 1], dipinto2: [4.2, 0, 1], dipinto3: [2.8, 0, 1], sarcofago: [1.8, 1], teca: [2, 1.1], teca2: [2, 1.1], armatura: [1.6, 0.8], meteorite: [2.2, 1.2], biglietteria: [7, 1.7], panca_museo: [3.8, 1],
  banco_ant: [8.5, 1.8], tavolaccio: [6.5, 2], sgabello: [1.1, 0.7], braciere_ant: [4.4, 2.2], trono: [2.6, 1.3], forziere: [2.8, 1.3], forziere_ch: [2.8, 1.3], anfore: [3.4, 0.9], rotoli: [2.6, 0.8], leggio: [1.5, 0.8], candelabro: [1.4, 0.6], arazzo: [2.6, 0, 1], conio: [2.6, 1.3], registro: [4.2, 1.5], sacchi: [2.8, 1.3], botti: [3, 1.3], lance: [3.6, 0.9], pagliericcio: [3.4, 1.7], focolare: [3.8, 0.9], finestra_ant: [2.4, 0, 1], scudo: [1.9, 0, 1], mappa_ant: [4, 0, 1], porta_ferro: [3, 0, 1], panca_ant: [4, 1],
  braciere_mod: [4.8, 2.4], consiglio: [12, 3], seggio: [1.8, 1], podio: [1.8, 0.9], stendardi: [3, 0.7], sindaco: [5, 1.7], anagrafe: [9.5, 1.8], archivio: [2.8, 0.8], urna: [2.4, 1.1], plastico: [4.4, 1.9], ritratto: [2.2, 0, 1], avvisi: [4.2, 0, 1], cassaforte: [2.4, 1.2], fioriera: [4, 0.8], tappeto_rosso: [3, 6, 2], fontana: [3.2, 1.7], lampadario: [1.7, 0.7], panca_mod: [4.2, 1], telefono: [1.6, 1], cucinino: [4.6, 1], vetrata_alta: [2.4, 0, 1], statuetta: [2.6, 1.3], proiettore: [4.6, 0, 1], microfono: [2, 1],
};
export const MISURE = M;
const S = (n, w, pav, mur, m, x = {}) => ({ n, w, pav, mur, m, ...x });
const D = {
  // la grotta del teschio (grotta.js): in basso l'ingresso e i massi, in mezzo le lame e gli idoli, in alto il capitano e il suo tesoro
  grotta: [[18,
    S('Tesoro del capitano', 24, 'roccia', 'roccia_m', 'torcia 3 2.9,bandiera_pir 12 3.3,torcia 21 2.9,monte_oro 4.4 7.6,monte_oro 19.4 7.4,cristalli 2.6 14.6,monte_oro 6 15.6,cristalli 21.4 15,forziere_oro 18 15.6', { d: 9, p: 'tesoro 12 10.6 2.8' }),
    S('Ponte del capitano', 28, 'assi', 'roccia_m', 'torcia 4 2.9,bandiera_pir 9 3.3,trono_ossa 14 6.4,bandiera_pir 19 3.3,torcia 24 2.9,cannone_pir 4 6.6,timone 24.4 7,polvere 3.4 16.2,cannone_pir 24.4 16.2')],
  [22,
    S('Corridoio delle lame', 24, 'roccia', 'roccia_m', 'torcia 5 2.9,lastra 8.4 3.4,torcia 19 2.9,stalagmiti 2.4 6', { d: 7, s: [12] }),
    S('Sala degli idoli', 28, 'roccia', 'roccia_m', 'torcia 5 2.9,lastra 9.6 3.4,lastra 18.4 3.4,torcia 23 2.9,idolo_sole 5 11,idolo_luna 11 11,idolo_teschio 17 11,idolo_pappagallo 23 11,cristalli 3 20.4,stalagmiti 25.4 6.4,amache 23 19.6,ossa 12 20.4', { s: [14], p: 'sole 5 12.4 2.1,luna 11 12.4 2.1,teschio 17 12.4 2.1,pappagallo 23 12.4 2.1,amaca 23 20.6 2.4' })],
  [17,
    S('Bocca del teschio', 24, 'roccia', 'roccia_m', 'torcia 7 2.9,torcia 17 2.9,lastra 21 3.4,diario 5.4 8.4,ossa 3 13,stalagmiti 21.4 6.6,stalagmiti 21 15.6,polvere 2.8 6.4', { s: [12], d: 11, u: 12, p: 'diario 5.4 9.8 2.3' }),
    S('Galleria dei massi', 28, 'roccia', 'roccia_m', 'torcia 2.6 2.9,torcia 25.4 2.9,forziere_oro 25 8,cristalli 25.6 15.4,stalagmiti 2.4 6.2', { p: 'chiave 25 9.6 2.3' })]],
  // la banca di oggi: chi vuole decidere le monete viene accompagnato nella sala delle emissioni
  banca2: [[17,
    S('Zecca', 24, 'cemento', 'acciaio', 'pressa 5 9.5,pressa 11 9.5,stampa 18.5 9.5,contasoldi 6 14.5,contasoldi 11.5 14.5,carrello 16.5 14.5,casse 21 15,quadro 12 3.2,orologio 17 2.6', { d: 12, p: 'zecca 11.5 11.2 2.6', g: 'lavora 5 7 1,lavora 18.5 6.9 -1,lavora 6 12.6 1,giro 15 12 -1' }),
    S('Sala delle emissioni', 26, 'blu', 'vetro', 'schermo 13 3.4,mappamondo 21.2 3.3,server 2 5,server 3.8 5,postazione 6 9.6,postazione 13 9.6,postazione 20 9.6,console 13 15,pianta 24.7 5,scrivania2 4 15,scrivania2 22 15', { d: 12, p: 'pc_stampa 6 10.8 2.2,pc_tasso 13 10.8 2.2,pc_oro 20 10.8 2.2,schermo 13 5.6 2.6', g: 'economista 9.6 9.4 -1,economista 16.5 9.4 1,lavora 4 13.1 1,lavora 22 13.1 -1' }),
    S('Caveau', 20, 'acciaio', 'acciaio', 'caveau 10 4,cassette 3.2 5,cassette 16.8 5,lingotti 4 10,lingotti 16 10,lingotti 4 14.5,casse 16.3 14.5,carrello 12.5 15', { p: 'caveau 10 5.4 2.6', g: 'guardia 7 6.5 1' })],
  [18,
    S('Ufficio del governatore', 20, 'parquet', 'legno', 'libreria 3 4.9,quadro 8.6 3.2,libreria 17 4.9,governatore 10 9,poltrona 5 13,poltrona 15 13,tappeto 10 13.5,bandiera 5.2 6.6,busto 18.5 9,pianta 1.6 16.5,pianta 18.4 16.5', { d: 12, p: 'governatore 10 10.2 2.6', g: 'governatore 10 7 1' }),
    S('Atrio', 30, 'marmo', 'pietra', 'sportelli 15 9.2,colonna 2 8,colonna 28 8,colonna 2 15,colonna 28 15,finestra 15 3.5,orologio 11.6 2.6,orologio 18.4 2.6,bancomat 2 5,bancomat 4 5,statua 25.6 6,cordone 10.6 12.4,cordone 19.4 12.4,divanetto 5.6 15.4,divanetto 24.4 15.4,varco 15 17.2,pianta 8.6 16.6,pianta 21.4 16.6', { s: [7.6, 22.4], d: 12, u: 15, p: 'sportello 15 10.6 4.4,quadro 22.4 11.2 2', g: 'banco 12 7 1,banco 15 7 1,banco 18 7 -1,guida 9 13.6 1,guardia 11.4 16.4 1,guardia 18.6 16.4 -1,cliente 14 11.8 1,cliente 21 13.6 -1,siede 5.6 13.8 1' }),
    S('Studi', 20, 'moquette', 'bianco', 'lavagna 5.4 3.3,schedario 9 4.9,schedario 10.6 4.9,finestra 15.4 3.5,scrivania 4.6 9,scrivania 14 9,scrivania 4.6 14.4,scrivania 14 14.4,stampante 18.2 6,acqua 1.4 6,cestino 9.4 14', { g: 'lavora 4.6 7.1 1,lavora 14 7.1 -1,lavora 4.6 12.5 1,giro 10 11 1' })]],
  banca1: [[15,
    S('Zecca', 18, 'pietra', 'pietra_ant', 'conio 4 8,conio 9 8,forziere 14.5 8,focolare 9 4.9,sacchi 4 13,sacchi 14.6 13,scudo 4 3', { d: 11, p: 'zecca 9 9.6 2.6', g: 'lavora 4 6.4 1,lavora 9 6.4 1' }),
    S('Sala dei registri', 20, 'assi', 'legno_ant', 'mappa_ant 10 3.4,rotoli 2.4 4.9,rotoli 17.6 4.9,registro 4.6 9,registro 10 9,registro 15.4 9,candelabro 7.3 13.5,candelabro 12.7 13.5', { d: 11, p: 'pc_stampa 4.6 10.2 2.1,pc_tasso 10 10.2 2.1,pc_oro 15.4 10.2 2.1,schermo 10 5.4 2', g: 'economista 7.3 8.8 -1,economista 12.6 8.8 1' }),
    S('Camera del tesoro', 16, 'pietra', 'pietra_ant', 'porta_ferro 8 4,forziere_ch 3 6,forziere 13 6,forziere 3 11,sacchi 13 11,anfore 12.6 14', { p: 'caveau 8 5.4 2.5', g: 'guardia 5.4 7 1' })],
  [16,
    S('Stanza del governatore', 16, 'assi', 'legno_ant', 'arazzo 8 3.6,finestra_ant 3 3.5,registro 8 9,rotoli 13.4 4.9,candelabro 2 8.4,panca_ant 8 13.6', { d: 11, p: 'governatore 8 10.2 2.6', g: 'governatore 8 7.2 1' }),
    S('Salone', 24, 'lastre', 'pietra_ant', 'banco_ant 12 8.8,arazzo 9.6 3.6,arazzo 14.4 3.6,candelabro 3 7,candelabro 21 7,panca_ant 4.4 13.8,panca_ant 19.6 13.8', { s: [5.4, 18.6], d: 11, u: 12, p: 'sportello 12 10.2 4,quadro 18.4 10 2', g: 'banco 10 6.8 1,banco 14 6.8 -1,guida 7 12 1,guardia 8.6 14.6 1,guardia 15.4 14.6 -1,cliente 12.6 11.6 1,siede 19.6 12.4 -1' }),
    S('Archivio', 14, 'assi', 'legno_ant', 'rotoli 2.4 4.9,rotoli 5.4 4.9,rotoli 8.4 4.9,anfore 11.6 4.9,leggio 7 9.6,sacchi 11 13.6,botti 3 13.6', { g: 'giro 7 11 1' })]],
  // i Bracieri
  municipio: [[17,
    S('Archivio', 16, 'parquet', 'bianco', 'archivio 2.4 4.9,archivio 5.4 4.9,archivio 8.4 4.9,archivio 11.4 4.9,scrivania 5 10,archivio 12.6 10,archivio 12.6 14.6,cestino 8.4 10', { d: 12, g: 'lavora 5 8.1 1' }),
    S('Sala del consiglio', 30, 'velluto', 'legno', 'vetrata_alta 5 3.6,vetrata_alta 25 3.6,stendardi 10 5,stendardi 20 5,proiettore 15 3.4,consiglio 15 10.4,podio 15 14.6,panca_mod 5 15.4,panca_mod 25 15.4,lampadario 1.8 7,lampadario 28.2 7', { d: 12, g: 'lavora 10.6 7.2 1,lavora 13.4 7 1,lavora 16.6 7 -1,lavora 19.4 7.2 -1,siede 25 13.9 -1' }),
    S('Ufficio di chi guida', 20, 'parquet', 'legno', 'ritratto 5 3.4,finestra 10 3.5,ritratto 15 3.4,sindaco 10 9.4,libreria 17.4 4.9,bandiera 2 6,poltrona 5.6 13.6,poltrona 14.4 13.6,tappeto 10 14', { p: 'capo 10 10.8 2.7', g: 'capo 10 7.4 1,guardia 3.4 9.6 1' })],
  [19,
    S('Tesoreria', 18, 'cemento', 'acciaio', 'cassaforte 5 6,cassaforte 8 6,schedario 12 4.9,schedario 13.6 4.9,contasoldi 6.4 12,scatoloni 15 11,scatoloni 15.4 16', { d: 12, p: 'cassa 6.5 7.4 2.7', g: 'lavora 6.4 10 1' }),
    S('Atrio', 30, 'marmo', 'pietra', 'avvisi 5 3.4,vetrata_alta 11 3.6,vetrata_alta 19 3.6,quadro 25 3.2,braciere_mod 15 11.4,fioriera 5 8,fioriera 25 8,panca_mod 5 14.6,panca_mod 25 14.6,statuetta 1.9 11.4,colonna 9.4 16.6,colonna 20.6 16.6', { s: [15], d: 12, u: 15, p: 'bacheca 5 5.6 2.4,fuoco 15 12.6 3', g: 'guardia 11 17 1,guardia 19 17 -1,cliente 8 11 1,giro 22 11 -1,siede 5 13 1' }),
    S('Anagrafe', 18, 'piastrelle', 'bianco', 'anagrafe 9 9,archivio 3 4.9,archivio 15 4.9,orologio 9 2.6,sedili 4.6 14.6,sedili 13.4 14.6,urna 16 11.6,pianta 1.6 17,plastico 9 18', { s: [], g: 'banco 7 6.9 1,banco 11 6.9 -1,cliente 9 11 1,siede 13.4 13.2 -1' })]],
  sala_ant: [[15,
    S('Stanza del capo', 18, 'assi', 'legno_ant', 'finestra_ant 4 3.5,pagliericcio 4.4 8,focolare 12 4.9,tavolaccio 11 11.6,forziere_ch 15.6 7.4', { d: 11, g: 'giro 6 11 1' }),
    S('Sala del trono', 24, 'lastre', 'pietra_ant', 'arazzo 7 3.6,arazzo 17 3.6,scudo 3.4 3,scudo 20.6 3,trono 12 6.6,tappeto_rosso 12 14,candelabro 8.6 7,candelabro 15.4 7,panca_ant 4 10.6,panca_ant 20 10.6', { d: 11, p: 'capo 12 8.6 2.8', g: 'capo 12 7 1,guardia 9.4 8.8 1,siede 4 9.2 1,siede 20 9.2 -1' }),
    S('Armeria', 14, 'pietra', 'pietra_ant', 'lance 3.4 5,lance 9.6 5,scudo 6.5 3,sacchi 3 12.6,botti 10.6 12.6', { g: 'giro 7 9 1' })],
  [17,
    S('Dispensa', 16, 'assi', 'legno_ant', 'anfore 3.2 4.9,anfore 7.4 4.9,forziere 12.4 6.2,botti 3 11,sacchi 7.4 11,sacchi 3 15,botti 13 15', { d: 12, p: 'cassa 12.2 7.6 2.6', g: 'lavora 8 8.6 1' }),
    S('Grande sala', 26, 'lastre', 'pietra_ant', 'mappa_ant 5.6 3.4,finestra_ant 20 3.5,braciere_ant 13 11,tavolaccio 5 13,panca_ant 21 13.6,candelabro 9 6,candelabro 17 6', { s: [13], d: 12, u: 13, p: 'bacheca 5.6 5.6 2.4,fuoco 13 12.2 2.9', g: 'guardia 9.4 15.4 1,guardia 16.6 15.4 -1,giro 18 10 -1,siede 21 12.2 -1' }),
    S('Alloggi', 14, 'assi', 'legno_ant', 'pagliericcio 3 7,pagliericcio 3 11,pagliericcio 3 15,pagliericcio 10.6 7,pagliericcio 10.6 11,finestra_ant 7 3.5', { p: 'letto 6.8 9 2.4', g: 'giro 7 13 1' })]],
  // le città moderne
  ufficio: [[16,
    S('Sala riunioni', 22, 'moquette', 'vetro', 'proiettore 11 3.4,riunioni 11 10.4,pianta 1.8 5.4,pianta 20.2 5.4,lavagna 4.8 3.3', { d: 12, g: 'lavora 8.4 7.5 1,lavora 11 7.4 1,lavora 13.6 7.5 -1' }),
    S('Uffici', 28, 'moquette', 'bianco', 'finestra 6 3.5,finestra 14 3.5,finestra 22 3.5,scrivania2 5 8.4,scrivania2 14 8.4,scrivania2 23 8.4,scrivania 5 13.6,scrivania 14 13.6,scrivania 23 13.6,stampante 9.6 5.4,schedario 18 4.9', { d: 11, p: 'banco 14 14.8 2.6', g: 'lavora 5 6.5 1,lavora 14 6.5 1,lavora 23 6.5 -1,lavora 5 11.8 1,lavora 23 11.8 -1,giro 9.5 10 1' }),
    S('Direzione', 18, 'parquet', 'legno', 'finestra 6 3.5,quadro 13.4 3.2,governatore 7 9,cassaforte 14.6 6.2,libreria 15 11,poltrona 4 13.6,poltrona 10 13.6', { p: 'des 14.6 7.6 2.5', g: 'lavora 7 7 1' })],
  [17,
    S('Server', 16, 'acciaio', 'acciaio', 'server 2.4 6,server 5 6,server 7.6 6,server 10.2 6,server 12.8 6,server 5 11,server 7.6 11,server 10.2 11,scrivania2 4.6 15.4', { d: 12, g: 'lavora 4.6 13.5 1' }),
    S('Atrio', 30, 'marmo', 'vetro', 'ascensore 5 4,ascensore 25 4,reception 15 9,finestra 15 3.5,divano 5 13.8,divano 25 13.8,tavolino 5 15.8,tavolino 25 15.8,pianta 1.6 9,pianta 28.4 9,varco 15 16.2', { s: [8.6, 21.4], d: 12, u: 15, g: 'banco 13 7 1,banco 17 7 -1,guardia 11.4 15.4 1,cliente 15.6 11 1,siede 25 12.2 -1' }),
    S('Pausa', 22, 'piastrelle', 'bianco', 'cucinino 5 5,distributore 10.4 5,distributore 13 5,acqua 16 4.9,mensa 6 11,mensa 15 11,divano 18.6 15.4,pianta 1.8 15.6', { p: 'sin 11.6 6.4 2.6', g: 'giro 10.6 13 1,siede 6 8.8 1' })]],
  polizia: [[17,
    S('Armeria', 18, 'cemento', 'acciaio', 'rastrelliera 5 3.6,rastrelliera 11 3.6,giubbotti 5 8,armadietti 15.4 4.9,casse_legno 3 14,panca 11.4 13.4', { d: 12, p: 'sin 5 9.2 2.6', g: 'giro 10 9.6 1' }),
    S('Centrale operativa', 26, 'linoleum', 'polizia', 'bacheca 6 3.4,mappamondo 14 3.3,stemma 20 3,scrivania2 5 9,scrivania2 13 9,radio 21 9,scrivania 5 14.6,scrivania 13 14.6,schedario 24.6 4.9,schedario 23 4.9', { d: 12, p: 'pattuglia 13 10.4 2.6', g: 'guardia 5 7.1 1,lavora 13 7.1 1,lavora 21 7.1 -1,lavora 5 12.7 1' }),
    S('Prove', 18, 'cemento', 'acciaio', 'prove 3.4 5,prove 8 5,prove 12.6 5,prove 5 11,prove 12.6 11,scatoloni 15.8 15', { p: 'prove 8 6.4 2.6', g: 'lavora 9 13 1' })],
  [18,
    S('Interrogatori', 18, 'cemento', 'acciaio', 'finestra 9 3.5,interrogatorio 9 10,sedia 6 10,sedia 12 10,orologio 14 2.6', { d: 12, g: 'lavora 9 8 1' }),
    S('Ingresso', 26, 'linoleum', 'polizia', 'banco_polizia 13 9,stemma 13 3,bacheca 5.6 3.4,orologio 18 2.6,panca 4.6 14.6,panca 21.4 14.6,pianta 24.4 5.6,distributore 1.8 6.4', { s: [21], d: 12, u: 13, p: 'banco 13 10.4 4', g: 'banco 11 7 1,banco 15 7 -1,guardia 9 15.6 1,cliente 13.6 11.6 1,siede 21.4 13.2 -1' }),
    S('Celle', 18, 'cemento', 'acciaio', 'sbarre 4.6 9.4,sbarre 13.4 9.4,branda 3 6.6,branda 15 6.6,panca 9 16', { p: 'des 9 11 3.4', g: 'detenuto 6.4 7.6 1,guardia 9 13 1' })]],
  scuola: [[17,
    S('Laboratorio', 20, 'piastrelle', 'bianco', 'lavagna 6 3.3,medicinali 15 4.9,laboratorio 5 9,laboratorio 14 9,laboratorio 5 14.4,laboratorio 14 14.4,scheletro 18.6 6', { d: 11, p: 'laboratorio 5 10.4 2.5', g: 'lavora 5 7 1,lavora 14 12.5 -1' }),
    S('Aula', 26, 'parquet', 'scuola', 'lavagna_nera 13 3.5,cattedra 13 7.6,globo 20 5.4,banchetto 4.6 11,banchetto 9.4 11,banchetto 16.6 11,banchetto 21.4 11,banchetto 4.6 15,banchetto 9.4 15,banchetto 16.6 15,banchetto 21.4 15', { d: 12, p: 'banco 13 9 2.7', g: 'maestro 13 5.8 1,siede 4.6 9.6 1,siede 9.4 9.6 1,siede 21.4 9.6 -1,siede 16.6 13.6 -1' }),
    S('Biblioteca', 20, 'parquet', 'legno', 'libreria 3 4.9,libreria 7.4 4.9,libreria 11.8 4.9,libreria 16.4 4.9,libreria 4 10,libreria 15 10,tavolino 10 13,poltrona 6.6 14.4,poltrona 13.4 14.4', { p: 'sin 9.6 6.2 2.8', g: 'giro 10 9 1,lavora 13.4 12.8 -1' })],
  [18,
    S('Palestra', 24, 'palestra', 'scuola', 'canestro 12 3.6,pesi 3.4 5,cavallina 20 8,tappeto_palestra 7 12,tappeto_palestra 16.6 13.4,panca 12 17,armadietti 20.6 4.9', { d: 11, p: 'des 5 7 2.8', g: 'giro 8 9 1,giro 15 11 -1' }),
    S('Ingresso', 22, 'piastrelle', 'scuola', 'armadietti 3.4 4.9,armadietti 18.6 4.9,bacheca 11 3.4,reception 11 9.4,panca 4 14,panca 18 14,pianta 1.6 16.6,pianta 20.4 16.6', { s: [7, 15.4], d: 12, u: 11, g: 'banco 11 7.2 1,cliente 6 11.6 1,giro 16 12 -1' }),
    S('Mensa e musica', 20, 'piastrelle', 'scuola', 'cucinino 5 5,pianoforte 15.4 5.4,mensa 6 11,mensa 14.4 11,mensa 6 15.6,quadro 10 3.2', { p: 'mensa 5 6.6 2.4', g: 'banco 8.6 5.6 -1,siede 14.4 8.8 -1' })]],
  negozio: [[16,
    S('Magazzino', 20, 'cemento', 'acciaio', 'scatoloni 3 6,scatoloni 6 6,casse_legno 10 6,scatoloni 14 6,muletto 16 12,casse_legno 4 12,scatoloni 8 13', { d: 11, p: 'magazzino 6 7.6 2.6', g: 'lavora 11 9.4 1' }),
    S('Corsie', 30, 'piastrelle', 'negozio', 'frigo 5 5,frigo 10 5,frigo 15 5,surgelati 22.4 6,scaffale 6 9.4,scaffale2 14 9.4,scaffale 22 9.4,scaffale2 6 13.4,scaffale 14 13.4,scaffale2 22 13.4', { d: 11, p: 'sin 10 10.6 2.8', g: 'cliente 10 7.4 1,cliente 18 11.4 -1,giro 26 8 -1' }),
    S('Ufficio', 16, 'moquette', 'bianco', 'cassaforte 12.6 6.2,scrivania 6 9,schedario 3 4.9,orologio 7 2.6,divano 5 14', { p: 'des 12.4 7.6 2.5', g: 'lavora 6 7.1 1' })],
  [18,
    S('Forno e pescheria', 20, 'piastrelle', 'negozio', 'banco_pane 6 8.6,pesce 14.4 8.6,scaffale2 5 4.9,fornelli 14 5,scatoloni 17.6 15', { d: 12, p: 'forno 6 9.8 2.8', g: 'banco 6 6.6 1,banco 14.4 6.4 -1,cliente 9.6 11.6 -1' }),
    S('Casse', 28, 'piastrelle', 'negozio', 'cassa 7.6 9,cassa 14 9,cassa 20.4 9,carrelli 4 14.6,carrelli 24 14.6,pianta 1.6 6,quadro 14 3.2,bancomat 26 5', { s: [3.6, 24], d: 12, u: 14, p: 'banco 14 10.4 3.4', g: 'banco 7.6 7 1,banco 14 7 1,banco 20.4 7 -1,guardia 9.6 15.6 1,cliente 15 11.8 1,cliente 21 12 -1' }),
    S('Frutta e verdura', 18, 'piastrelle', 'negozio', 'frutta 5 7,frutta 13 7,frutta 5 12.4,frutta 13 12.4,pianta 16.4 16.4', { g: 'cliente 9 9 1,giro 9 14 1' })]],
  ospedale: [[17,
    S('Sala operatoria', 20, 'verde', 'ospedale', 'operatorio 10 10,flebo 6 9,medicinali 4 4.9,medicinali 15 4.9,barella 5 15,orologio 10 2.6', { d: 12, g: 'medico 10 8 1,medico 13.4 10 -1' }),
    S('Corsia', 30, 'linoleum', 'ospedale', 'finestra 7.5 3.5,finestra 15 3.5,finestra 22.5 3.5,letto_osp 4 8,flebo 6.6 7.4,letto_osp 10.6 8,letto_osp 17.6 8,flebo 20.2 7.4,letto_osp 24.4 8,tenda 14.2 7,carrozzina 27.6 13.6,barella 5 14.6', { d: 12, p: 'letto 10.6 9.6 3', g: 'medico 13.6 10.6 -1,siede 27.6 12 -1,giro 20 12 1' }),
    S('Farmacia', 16, 'piastrelle', 'ospedale', 'medicinali 3 4.9,medicinali 6.6 4.9,medicinali 10.2 4.9,medicinali 13.4 4.9,microscopio 5 11,scatoloni 13 14', { p: 'des 8.4 6.4 3', g: 'lavora 5 9.2 1' })],
  [18,
    S('Ambulatorio', 20, 'linoleum', 'ospedale', 'lettino_visita 6 8,bilancia 10.6 6,scrivania2 15 9,schedario 18.6 4.9,quadro 15 3.2,radiografia 4.6 14.4', { d: 12, p: 'banco 6 9.4 2.8', g: 'medico 15 7.1 -1,cliente 11 10.6 -1' }),
    S('Accettazione', 28, 'linoleum', 'ospedale', 'accettazione 14 9,orologio 14 2.6,finestra 9 3.5,sedili 5 14,sedili 23 14,pianta 1.6 6,pianta 26.4 6,distributore 24 5', { s: [4, 21.4], d: 12, u: 14, p: 'accetta 14 10.4 4', g: 'banco 12 7 1,banco 16 7 -1,siede 5 12.6 1,siede 23 12.6 -1,cliente 15 11.8 1' }),
    S('Donazioni', 18, 'linoleum', 'ospedale', 'lettino_visita 5 8,lettino_visita 13 8,flebo 8.4 7.4,microscopio 9 14.4,medicinali 9 4.9', { p: 'sin 5 9.4 2.8', g: 'medico 9 12.6 1' })]],
  aeroporto: [[17,
    S('Negozi', 22, 'marmo', 'vetro', 'duty 4 5,duty 9 5,duty 14 5,duty 19 5,duty 6 11,duty 15 11,vetrina_monete 10.6 14.6', { d: 12, p: 'duty 9 6.4 2.8', g: 'banco 10.6 12.6 1,cliente 6 7.4 1,cliente 16 13.6 -1' }),
    S('Imbarchi', 34, 'moquette', 'vetro', 'vetrata 9 3.7,vetrata 25 3.7,imbarco 17 4,sedili 5 9,sedili 11 9,sedili 23 9,sedili 29 9,sedili 5 13.6,sedili 29 13.6,partenze 17 1.6', { d: 12, p: 'banco 17 5.6 2.8', g: 'banco 19.8 5.4 -1,siede 5 7.6 1,siede 11 7.6 1,siede 23 7.6 -1,siede 29 12.2 -1,giro 14 12 1' }),
    S('Bar', 18, 'piastrelle', 'legno', 'bar 9 8,quadro 9 3.2,frigo_casa 3 4.9,tavolino 4 13,tavolino 13.6 13,sedia 6.4 13,sedia 11.2 13', { p: 'des 9 9.4 3', g: 'banco 9 6 1,cliente 13.4 10.6 -1' })],
  [18,
    S('Bagagli', 24, 'cemento', 'bianco', 'nastro 12 10,valigie 4 5.4,valigie 20 5.4,carrello_val 4 14.6,carrello_val 20 14.6', { d: 12, g: 'giro 8 12.6 1,cliente 15 12 -1' }),
    S('Partenze', 30, 'marmo', 'vetro', 'partenze 9 3.5,checkin 5.6 8.6,checkin 24.4 8.6,raggi 11 8.6,varco_ap 17 8.2,sedili 6 14.6,sedili 24 14.6,carrello_val 10.4 15.4', { s: [17], d: 12, u: 15, p: 'sin 15 10.8 2.5', g: 'banco 5.6 6.6 1,banco 24.4 6.6 -1,guardia 19.4 9 -1,guardia 11 16 1,cliente 7 11 1,siede 24 13.2 -1' }),
    S('Informazioni', 20, 'moquette', 'bianco', 'reception 10 9,mappamondo 10 3.3,orologio 4 2.6,divano 5 14.6,telefono 17.6 6.4,telefono 15.4 6.4', { g: 'banco 10 7 1,siede 5 13 1' })]],
  officina: [[17,
    S('Magazzino', 20, 'cemento', 'acciaio', 'casse_legno 4 6,casse_legno 8 6,bidoni 12.4 6,gomme 16 5.4,gomme 18 5.4,muletto 5 13,casse_legno 14 13', { d: 12, p: 'des 8 7.4 2.8', g: 'giro 10 10 1' }),
    S('Catena di montaggio', 30, 'cemento', 'acciaio', 'finestra 7.5 3.5,finestra 22.5 3.5,robot 5 8,nastro_off 11.4 8.4,robot 17.6 8,nastro_off 24 8.4,generatore 5 14.6,tornio 24 14.4,orologio 15 2.6', { d: 12, g: 'lavora 11.4 6.4 1,lavora 24 6.4 -1,lavora 24 12.5 -1' }),
    S('Ufficio tecnico', 18, 'linoleum', 'bianco', 'lavagna 6 3.3,scrivania 6 9,plastico 13 13.6,schedario 13 4.9,schedario 14.6 4.9', { g: 'lavora 6 7.1 1' })],
  [18,
    S('Attrezzi', 20, 'cemento', 'mattoni', 'attrezzi 5 3.6,attrezzi 10 3.6,attrezzi 15 3.6,bancone_off 6 8,bancone_off 14 8,motore 5 14.6,bidoni 15 14.6', { d: 12, p: 'sin 6 9.2 2.8', g: 'lavora 14 6.2 1' }),
    S('Officina', 30, 'cemento', 'mattoni', 'auto_ponte 7 9.4,auto_ponte 23 9.4,bancone_off 15 6,gomme 11.4 5.4,gomme 18.6 5.4,motore 12 14,bidoni 25 15.6,attrezzi 15 3.6', { s: [3.4], d: 12, u: 15, p: 'banco 15 7.4 3', g: 'lavora 10.4 9.6 -1,lavora 19.4 9.6 1,giro 18 13 1,cliente 8 13.6 1' }),
    S('Spogliatoio', 18, 'piastrelle', 'bianco', 'armadietti 4 4.9,armadietti 8.6 4.9,lavandino 12.4 4.9,panca 6 10,distributore 13.6 9,panca 6 14.4', { g: 'siede 6 8.8 1' })]],
  museo: [[18,
    S('Quadri', 24, 'parquet', 'rosso', 'dipinto1 5 3.6,dipinto2 12 3.6,dipinto1 19 3.6,panca_museo 7 10.6,panca_museo 17 10.6,cordone 5 5.6,cordone 19 5.6,statua_ant 12 15', { d: 12, p: 'des 12 5.6 2.6', g: 'giro 6 12.6 1,siede 17 9.4 -1' }),
    S('Preistoria', 30, 'lastre', 'verde_m', 'dinosauro 15 10.6,meteorite 4 7,meteorite 26 7,cordone 8 13,cordone 13 13,cordone 18 13,cordone 23 13,mappamondo 15 3.3', { d: 13, p: 'dinosauro 15 13.6 3', g: 'cliente 12 15 1,giro 22 15 -1,guardia 27.4 11 -1' }),
    S('Tesori', 20, 'velluto', 'blu_m', 'sarcofago 4 6,sarcofago 16 6,teca 5 11,teca2 10 8,teca 15 11,armatura 7 5,armatura 13 5,vetrina_monete 10 15', { p: 'corona 10 9.4 2.4', g: 'guardia 3 13.6 1,cliente 13.4 13 -1' })],
  [18,
    S('Antichi', 24, 'marmo', 'pietra', 'statua_ant 4 7,statua_ant 9 7,statua_ant 15 7,statua_ant 20 7,colonna 2 13,colonna 22 13,vetrina_monete 7 13.6,teca 16 13.6,panca_museo 11.6 16.6', { d: 12, p: 'sin 9 8.6 2.6', g: 'cliente 12 10 1,giro 18 10.6 -1' }),
    S('Biglietteria', 28, 'marmo', 'pietra', 'biglietteria 14 9,dipinto3 9.4 3.6,dipinto3 18.6 3.6,colonna 2 7,colonna 26 7,panca_museo 5 14.4,panca_museo 23 14.4,busto 5 6,busto 23 6', { s: [14], d: 12, u: 14, p: 'banco 14 10.4 3.6', g: 'banco 13 7 1,banco 15.6 7 -1,guardia 9.6 15.6 1,cliente 15 11.8 1' }),
    S('Ritratti', 22, 'parquet', 'rosso', 'dipinto3 4 3.6,ritratto 8 3.4,dipinto3 12 3.6,ritratto 16 3.4,panca_museo 10 10.6,busto 2 8,busto 18 8,pianta 1.8 16.4,pianta 20.2 16.4', { g: 'cliente 7 7 1,siede 10 9.4 1' })]],
  casa: [[15,
    S('Camera', 18, 'parquet', 'azzurro', 'letto 6 8,armadio 14 4.9,finestra 6 3.2,lampada 9.4 6,tappeto 12 12,poltrona 15.6 9.6', { d: 11, p: 'des 14 6.2 2.4,letto 9 9 2.6', g: 'giro 11 10 1' }),
    S('Cameretta', 16, 'parquet', 'giallo', 'lettino 3.4 7.6,lettino 12.6 7.6,giochi 8 6,quadro 8 3.2,tappeto 8 12', { d: 11 }),
    S('Bagno', 14, 'piastrelle', 'ospedale', 'vasca 4 7,gabinetto 8.4 5.4,lavandino 11 4.9,pianta2 12.6 12', { p: 'bagno 11 6.2 2.2' })],
  [17,
    S('Cucina', 18, 'piastrelle', 'giallo', 'cucina 5 5,fornelli 9.2 5,frigo_casa 12.2 4.9,tavola 9 11.6,finestra 5 2.6,pianta2 16.4 6', { s: [], d: 12, p: 'banco 7 6.4 3', g: 'giro 13 9 -1' }),
    S('Soggiorno', 18, 'parquet', 'verde_m', 'televisione 5.4 4.9,camino 12.6 4.9,quadro 8.8 3.2,divano 5.4 10.4,poltrona 12.6 10.4,tavolino 9 9,tappeto 9 9.6,pianta 16.6 15.4,attaccapanni 1.6 15.4', { s: [15.6], d: 12, u: 9, p: 'sin 5.4 11.6 2.6', g: 'giro 9 12 1' }),
    S('Studio', 12, 'parquet', 'legno', 'libreria 3.4 4.9,libreria 8.2 4.9,scrivania 6 9.6,lampada 10.4 6,poltrona 3.4 14', { p: 'studio 6 6.2 2.6' })]],
};
// ---- da scritta a pianta: muri, ingombri, porte ----
const FATTE = new Map(), lista = (s) => (s ? s.split(',').map((q) => { const [n, ...a] = q.trim().split(' '); return [n, ...a.map(Number)]; }) : []);
export const PIANTE = Object.keys(D);
export function pianta(k) {
  let P = FATTE.get(k); if (P) return P; const righe = D[k]; if (!righe) return null; const st = [], porte = [], mob = [], posti = {}, gente = []; let y = 0, W = 0, via = null;
  for (const [h, ...l] of righe) { let x = 0; for (const r of l) { const s = { i: st.length, n: r.n, x, y, w: r.w, h, pav: r.pav, mur: r.mur }; st.push(s); for (const a of r.s || []) porte.push({ x: x + a, y, t: 's' }); if (r.d) porte.push({ x: x + r.w, y: y + r.d, t: 'd' }); if (r.u) via = [x + r.u, y + h];
    for (const [n, a, b] of lista(r.m)) { const m = M[n]; mob.push({ n, x: x + a, y: y + b, w: m[0], d: m[1], t: m[2] || 0, s: s.i }); } for (const [n, a, b, c] of lista(r.p)) posti[n] = [x + a, y + b, c || 2.4]; for (const [n, a, b, d] of lista(r.g)) gente.push({ r: n, x: x + a, y: y + b, dir: d || 1, s: s.i }); x += r.w; } W = Math.max(W, x); y += h; }
  const H = y; posti.porta = [via[0], H - 1, 1.9]; const N = W * 4 + 1, g = new Uint8Array(N * (H * 4 + 4)).fill(1), riga = (x0, y0, x1, y1, v, solo) => { for (let b = Math.max(0, Math.ceil(y0 * 4)); b <= Math.min(H * 4 + 3, y1 * 4); b++) for (let a = Math.max(0, Math.ceil(x0 * 4)); a <= Math.min(N - 1, x1 * 4); a++) if (solo === undefined || g[b * N + a] === solo) g[b * N + a] = v; };
  for (const s of st) riga(s.x + 0.75, s.y + MURO + 0.5, s.x + s.w - 0.75, s.y + s.h - 0.4, 0); for (const m of mob) if (!m.t) riga(m.x - m.w / 2 - 0.25, m.y - m.d - 0.05, m.x + m.w / 2 + 0.25, m.y + 0.2, 2, 0);
  for (const p of porte) p.t === 's' ? riga(p.x - 1.1, p.y - 0.6, p.x + 1.1, p.y + MURO + 0.8, 0) : riga(p.x - 1, p.y - 1.1, p.x + 1, p.y + 1.1, 0); riga(via[0] - 1.3, H - 0.8, via[0] + 1.3, H + 0.5, 0);
  P = { k, W, H, st, porte, mob, P: posti, gente, via, N, g }; FATTE.set(k, P); return P;
}
export const libero = (P, x, y) => x >= 0 && y >= 0 && x <= P.W && y <= P.H + 0.5 && P.g[Math.round(y * 4) * P.N + Math.round(x * 4)] === 0;
export const stanzaA = (P, x, y) => P.st.find((s) => x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h) || P.st.find((s) => Math.abs(P.via[0] - s.x - s.w / 2) < s.w / 2 && s.y + s.h === P.H);
// si vede da qui a lì: i mobili non coprono, i muri sì
export function vede(P, x0, y0, x1, y1) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 3); for (let i = 1; i < n; i++) if (P.g[Math.round((y0 + (y1 - y0) * i / n) * 4) * P.N + Math.round((x0 + (x1 - x0) * i / n) * 4)] === 1) return false; return true; }
// la strada fra stanze e mobili: quadretti di mezzo passo, poi si tira dritto dove si può
export function strada(P, x0, y0, x1, y1) {
  const A = P.W * 2 + 1, B = P.H * 2 + 1, C = (x, y) => Math.round(y * 2) * A + Math.round(x * 2), lib = (i) => libero(P, (i % A) / 2, (i / A | 0) / 2), vicino = (x, y) => { let m = -1, md = 1e9; const cx = Math.round(x * 2), cy = Math.round(y * 2); for (let b = Math.max(0, cy - 14); b <= Math.min(B - 1, cy + 14); b++) for (let a = Math.max(0, cx - 14); a <= Math.min(A - 1, cx + 14); a++) if (lib(b * A + a)) { const d = (a / 2 - x) ** 2 + (b / 2 - y) ** 2; if (d < md) { md = d; m = b * A + a; } } return m; };
  let da = C(x0, y0), a = C(x1, y1); if (!lib(da)) da = vicino(x0, y0); if (!lib(a)) { a = vicino(x1, y1); x1 = (a % A) / 2; y1 = (a / A | 0) / 2; } if (da < 0 || a < 0) return null; if (da === a) return [[x1, y1]];
  const pr = new Int32Array(A * B).fill(-2), q = [da]; pr[da] = -1; for (let n = 0; n < q.length && pr[a] === -2; n++) { const i = q[n], x = i % A; for (const dy of [0, 1, -1]) for (const dx of [0, -1, 1]) { if (!dx && !dy) continue; const j = i + dx + dy * A; if (x + dx < 0 || x + dx >= A || j < 0 || j >= A * B || pr[j] !== -2 || !lib(j)) continue; if (dx && dy && !(lib(i + dx) && lib(i + dy * A))) continue; pr[j] = i; q.push(j); } }
  if (pr[a] === -2) return null; const l = [[x1, y1]]; for (let i = pr[a]; i > -1 && i !== da; i = pr[i]) l.unshift([(i % A) / 2, (i / A | 0) / 2]);
  const dritta = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 4); for (let i = 1; i < n; i++) if (!libero(P, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; }, out = []; let io = [x0, y0]; for (let i = 0; i < l.length;) { let j = i; for (let n = i + 1; n < l.length && n < i + 50; n++) if (dritta(io, l[n])) j = n; out.push((io = l[j])); i = j + 1; } return out;
}
