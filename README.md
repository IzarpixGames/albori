<p align="center"><img src="img/logo.png" alt="Albori" width="420"></p>

<p align="center"><b>Un mondo in pixel art che va avanti da solo.</b><br>Due persone si svegliano in una terra senza nomi. Il resto lo fanno loro.</p>

<p align="center">Un gioco originale <a href="https://github.com/Izarpix"><b>Izarpix</b></a></p>

<p align="center"><img src="grafica/vetrina/copertina.jpg" alt="Un accampamento al tramonto, con un villaggio e un tempio all'orizzonte" width="860"></p>

Albori è una simulazione da guardare. Un **Favillo** e una **Favilla** accendono il primo fuoco, fanno figli, costruiscono una capanna e poi un villaggio. I villaggi si dividono, commerciano, si alleano e si fanno la guerra. Dopo duemila anni ci sono strade asfaltate, aeroporti e qualcuno che si lamenta del traffico.

Nessuna partita è scritta prima. Tu puoi restare a guardare oppure metterci le mani, con un raccolto più ricco o con un meteorite.

## Duemila anni, un secolo alla volta

| Anno 1000 | Anno 2000 |
|---|---|
| ![Un villaggio medievale fra boschi e acqua](grafica/vetrina/anno-1000.jpg) | ![Una città moderna con strade, palazzi e aerei](grafica/vetrina/anno-2000.jpg) |

Ogni secolo ha le sue case, i suoi mezzi e i suoi vestiti. Anche la gente cambia: re, suore, minatori, dame con l'ombrellino, punk, nonne con gli occhiali da sole.

![Dodici secoli di abitanti](grafica/vetrina/persone.png)

Si può cominciare dall'anno 1 oppure entrare in un mondo che ha già la sua storia, fino al 2000.

## Le guerre si combattono davvero

![Una battaglia fra due villaggi](grafica/vetrina/battaglia.gif)

Gli eserciti si schierano: fanti davanti, tiratori dietro, cavalieri sulle ali. Ogni soldato si sceglie un avversario e lo affronta in duello, i rincalzi entrano a ondate e i feriti si ritirano zoppicando. Con l'arrivo dei fucili si smette di caricare e ci si tiene a distanza.

## Le cose più interessanti

- **Ognuno ha una giornata.** I bambini vanno a scuola, gli adulti al turno e poi a fare la spesa. Quando piove si cerca riparo, quando muore qualcuno ci si ferma.
- **Le scoperte nascono da quello che si fa.** Sono 132, e ogni villaggio ci arriva con i suoi tempi: chi lavora la terra non pensa alle stesse cose di chi va per mare.
- **Quattro culture.** Boschi, nevi, sabbie e coste: il posto in cui un popolo nasce decide come costruisce e come si veste.
- **Un continente e le sue isole.** Ghiaccio a nord, deserto a sud, una calotta polare e un'isola del tesoro da qualche parte.
- **Popoli che si uniscono.** Più villaggi possono diventare uno stato, e un paese rimasto vuoto può essere ereditato da altri.
- **Prima il baratto, poi la moneta.** Se ne circola troppa il pane rincara, la gente ha paura e qualcuno finisce cacciato. A un certo punto nasce una banca centrale: cliccandola puoi decidere tu tasso, stampa e cambio in oro, e vedere che cosa succede.
- **Ogni villaggio ha il suo Braciere.** È la casa di chi comanda, con le guardie alla porta. In guerra si punta lì: chi lo prende si tiene la città.
- **La natura risponde.** Il fuoco corre col vento, gli alberi si piegano alle raffiche, i lupi scendono verso i recinti.
- **Un mondo vivo anche a gioco chiuso.** Quando torni è passato del tempo.

![Un paese fra neve e mare, con un mammut e un galeone](grafica/vetrina/mare-e-neve.jpg)

- **Ogni popolo costruisce a modo suo.** Case di legno e carta, palazzi sulla laguna, tetti d'ardesia, cupole turchesi, mura incastrate, villaggi del nord. Chi conquista si porta dietro il suo stile.
- **I governi cambiano.** Consigli, regni, parlamenti, dittature e nove altri modi di stare insieme: ognuno ha il suo palazzo, la sua piazza e le sue leggi.
- **La peste arriva con le navi.** Per anni si gira col becco e la lanterna, e poi si ricomincia.

![Una città sulla laguna nel 1900](grafica/vetrina/laguna.jpg)

## Quello che scende dal cielo

Solo in modalità Divina. Dodici draghi, ognuno col suo soffio e la sua indole: c'è chi brucia i tetti e chi fa piovere sui campi. Otto scuole di magia con le loro città. Alieni di molte specie, robot, lucertole, fantasmi e papere, che si organizzano, assediano e governano. E, se lo liberi, un vecchio con la slitta che lascia regali in tutto il mondo.

![Dodici draghi e dodici soffi](grafica/vetrina/draghi.jpg)

![Una città di maghi](grafica/vetrina/maghi.jpg)

## Due modi di stare al mondo

| Modalità | Cosa puoi fare |
|---|---|
| **Reale** | Guardare. |
| **Divina** | Tutto: animali, piante, edifici, catastrofi, guerre, draghi, maghi e alieni, e decidere se è giorno o notte. |

## Come si gioca

| | Mac | iPad |
|---|---|---|
| Spostarsi | trascina, oppure WASD e frecce | trascina con un dito |
| Zoom | rotella o trackpad, `+` e `-` | pizzica con due dita |
| Conoscere qualcuno | clic | tocco |
| Velocità | `1`-`8`, `Spazio` per la pausa | i pulsanti in alto, fino a 250× |
| Nascondere tutto | `H` | l'occhio in basso a destra |

## Avviarlo

Serve solo [Node](https://nodejs.org). Non c'è niente da installare o da compilare.

```sh
git clone https://github.com/fenicola/albori.git
cd albori
npm start
```

Il gioco si apre su `http://127.0.0.1:4827`. I mondi restano sul tuo computer.

### Sull'iPad

![Albori sull'iPad](grafica/vetrina/ipad.jpg)

`npm run web` prepara la cartella `web/`, da mettere su un qualunque sito statico. Una volta aperto in Safari, con *Condividi → Aggiungi alla schermata Home* diventa un'app a tutto schermo che funziona anche senza rete. I mondi si salvano nel dispositivo e gli aggiornamenti entrano da soli.

**Si gioca subito qui: [albori.nicoferretti-2.workers.dev](https://albori.nicoferretti-2.workers.dev)**

### Portare un mondo altrove

La freccia sulla scheda di un mondo lo salva in un file `.albori`. Con *Importa* si riapre su un altro dispositivo. Se il mondo c'è già, quello nuovo entra accanto e non sostituisce niente.

Chi ha un codice di sincronia può anche tenere gli stessi mondi allineati su più dispositivi. Senza codice il gioco resta tutto sul dispositivo.

## Com'è fatto

JavaScript puro e un canvas, senza dipendenze.

- **Il motore** (`js/sim`) non sa niente di grafica: gira uguale nella finestra, in un worker e in Node. Con lo stesso seme e gli stessi interventi nasce sempre lo stesso mondo.
- **La grafica** (`js/ui`) legge lo stato del motore e lo disegna. Gli sprite sono più di 5.000.
- **I contenuti** (`contenuti/*.json`) sono pacchetti separati: risorse, ricette, edifici, scoperte, animali, eventi. Un pacchetto nuovo entra anche in un mondo già cominciato.

```sh
npm run valida                      # controlla i contenuti
node strumenti/prova.mjs 200 1      # vive 200 anni senza schermo
```

Gli sprite sono stati disegnati con ChatGPT, tavola per tavola, e ritagliati con `strumenti/taglia.py`.

## Autore

Albori è ideato e realizzato da me, [fenicola](https://github.com/fenicola). **Izarpix** è il mio marchio: il nome con cui firmo e pubblico i miei giochi.

## Licenza

© 2026 Izarpix. Tutti i diritti riservati.

Il codice è pubblico perché chi è curioso possa leggerlo, ma **non è open source**. Puoi giocare e guardare come è fatto. Per qualunque altro uso, anche gratuito (copiare, modificare, ripubblicare, riprendere codice o grafica), serve il mio permesso scritto: [apri una segnalazione](https://github.com/fenicola/albori/issues) e raccontami che cosa vorresti farne. I dettagli sono nel file [LICENSE](LICENSE). I caratteri tipografici hanno le loro licenze, in [font/LICENZE.txt](font/LICENZE.txt).
