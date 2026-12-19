# 🧭 Triangola!

Gioco cooperativo per imparare l'orientamento con carta e bussola, pensato per gli scout dai lupetti al clan.

Si gioca **in coppia**: un **navigatore** ha la carta con gli ostacoli e i punti di riferimento, un **esploratore** è sul terreno con la sola bussola. Comunicando azimut e distanze, devono trovare dove si trova l'esploratore, dov'è il traguardo e la strada per arrivarci.

Il percorso è diviso in **18 sezioni a difficoltà crescente**, più due sezioni speciali che si sbloccano giocando: l'Approfondimento e il passaggio alle carte vere. Ognuna si apre con una pagina di teoria e continua con allenamenti da soli, missioni in coppia e una prova finale che assegna il distintivo.

| Fascia                                 | Sezioni                                                                                                                    |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Dai lupetti in su                      | 1 · Nord, sud, est, ovest — 2 · La bussola (fermata consigliata per i lupetti)                                                                                  |
| Reparto                                | 3 · L'azimut — 4 · La carta — 5 · Il reticolo — 6 · Orientare la carta — 7 · Marciare all'azimut — 8 · Triangolazione — 9 · Intersezione in avanti — 10 · Missione completa — 11 · I tre nord: la declinazione magnetica — 12 · Tecniche con bussola e carta |
| Reparto avanzato, noviziato e clan     | 13 · Altimetria — 14 · Pendenze e distanza reale — 15 · Sapere sempre dove sei — 16 · Tecniche da esperti — 17 · Preparare un'uscita — 18 · Ritrovare il sentiero |
| Sezioni speciali (si sbloccano giocando) | 19 · Approfondimento: declinazione nel tempo, coordinate, UTM, datum, GPS, ostacoli avanzati, «Mi sono perso» — 20 · Dal disegno alla carta reale: le carte topografiche vere, a partire dalla Marsica |

## Principi

- Tutto aperto, tranne le sezioni speciali 19 (Approfondimento) e 20 (Dal disegno alla carta reale): se si salta avanti, il sito avvisa cosa conviene fare prima.
- Nessun account e nessun server: i progressi restano sul dispositivo di chi gioca.
- Funziona nel browser, anche offline (PWA installabile).
- Teoria breve e concreta: quanto basta per giocare e per uscire davvero con carta e bussola.

## Stato

Versione **0.12.7**.

- **Sezione 1 giocabile**: teoria, due allenamenti da soli («Dov'è il nord?», «Da direzione a gradi»), una missione in coppia («Il castello è a est: trovalo») e la prova finale («Descrivi il paesaggio»). I risultati e le stelline si registrano da soli. Nei giochi in coppia il risultato si conferma con un **codice risultato** che uno dei due dice all'altro.
- **Sezione 2 giocabile** («La bussola»): teoria, quattro allenamenti da soli, due missioni in coppia («Il messaggio segreto», «Descrivi il paesaggio, con la bussola») e la prova finale («La patente della bussola»). Nel panorama non c'è il nastro delle direzioni: si usa la bussola disegnata, con la ghiera che gira.
- **Sezioni 3 e 4 giocabili** («L'azimut» e «La carta»): bussola con la ghiera in gradi e la lente, carte topografiche con simboli, scala e righello.
- **Sezione 5 giocabile** («Il reticolo»): carte a quadretti con lettere e numeri, battaglia topografica e percorso dettato.
- **Sezioni 6, 7 e 8 giocabili** («Orientare la carta», «Marciare all'azimut», «Dove sono?»): campo con ostacoli, goniometro e rette per il navigatore, marcia all'azimut per l'esploratore.
- **Sezioni 9 e 10 giocabili** («Dov'è quella cosa? L'intersezione in avanti», «Missione completa»): la caccia alla bandiera con due rilievi, e la missione con tutto insieme (partenza sconosciuta, freccia ruotata, carta con la scala, doppi passi, prova a tempo).
- **Sezioni 11 e 12 giocabili** («I tre nord: la declinazione magnetica», «Tecniche con bussola e carta»): la bussola segna il nord magnetico; al bivio con l'azimut del sentiero o con la bussola lungo il sentiero; che sentiero sto facendo? Con queste il percorso del reparto è completo.
- **Test d'ingresso** «Da dove parto?»: consiglia da quale sezione partire, senza mai dire le risposte giuste (così si può rifare).
- **Sezioni 13–18 giocabili** («Altimetria», «Pendenze e distanza reale», «Sapere sempre dove sei», «Tecniche da esperti», «Preparare un'uscita», «Ritrovare il sentiero»): curve di livello, forme del terreno e profilo altimetrico, pendenza e distanza reale, velocità media e un solo azimut su un sentiero, punto d'attacco e nebbia, tabella di marcia, corrimano e mira di lato. Tutto il percorso è giocabile; manca solo l'Approfondimento (sezione 19).
- **Strumenti 🧰** nell'intestazione:
  - in finestre flottanti: calcolatrice, scala, tempi di percorrenza, il mio passo, azimut (reciproco e declinazione), pendenza;
  - a pagina intera: la **Bussola da carta** per le carte di carta vere, con la fotocamera o appoggiando il telefono, anche con i TIFF ([guida](guide/bussola-da-carta.html)); la **tabella di marcia** e il **profilo altimetrico**, da stampare; il **Diario dei tratti** (cosa hai fatto davvero, dove sei, come tornare indietro); **Dove sono**, la posizione del GPS in coordinate UTM; l'**Altimetro**, la quota dal GPS con la taratura a una quota nota e la media di più letture; la **declinazione magnetica** per un posto e un giorno, con il World Magnetic Model 2025;
  - nei livelli c'è solo la calcolatrice. Nei livelli dove serve c'è il **righello a pezzi** (per misurare lungo un sentiero che curva).
- **Profilo ↔ simbolo** (sezione 13): montagne disegnate dal codice, viste di lato e dall'alto con le curve di livello; i **trattini di pendenza** compaiono da soli dove non è chiaro se si sale o si scende.
- Il primo **prototipo** del gioco (cartella `prototipo/`) è nella home come «Gioco libero».

### Novità della 0.11.0

- **Ricerca** nella pagina iniziale: sezioni, livelli e teoria, senza accenti e anche con parole a metà. Le sezioni speciali compaiono solo se il giocatore può già vederne la lista.
- **Approfondimento a lezioni** (sezione 19): otto lezioni, ognuna con la sua teoria e i suoi livelli, che si sbloccano giocando. Mancano ancora due missioni (coordinate UTM, GPS) e la prova finale.
- **Sezione 20 «Dal disegno alla carta reale»**: si sblocca con le prove finali delle sezioni 10 e 13. Le carte vere sono **immagini** (si parte dalla Marsica: Avezzano, Massa d'Albe, Forme), descritte in `js/carte.js`. **Non si scaricano con il sito**: solo quando si apre un livello che le usa, e per ognuna si sceglie se tenerla offline o usarla solo online. Come aggiungere una carta: [carte/LEGGIMI.md](carte/LEGGIMI.md). C'è l'allenamento «Dalla carta al disegno» (la carta vera dipinta a quadretti, come i disegni del gioco), che per ora usa una carta di prova inventata. Mancano ancora le carte, alcune missioni e la prova finale.

## Provarlo sul computer

Il sito usa moduli JavaScript, che i browser non caricano aprendo `index.html` con doppio clic. Serve un piccolo server locale:

- **VS Code**: installa l'estensione _Live Server_, poi tasto destro su `index.html` → _Open with Live Server_.
- **Oppure da terminale**, nella cartella del progetto: `python -m http.server 8000` e apri `http://localhost:8000`.

## Struttura

```
index.html              pagina unica del sito
versione.js             numero di versione (si cambia solo qui)
CHANGELOG.md            cosa è cambiato in ogni versione
css/stile.css           stile comune
js/app.js               navigazione e pagine (percorso, sezione, teoria, info)
js/dati.js              le sezioni, i livelli e i prerequisiti: si modifica qui
js/progressi.js         progressi salvati sul dispositivo, sblocchi, esporta/importa
js/feedback.js          collegamento al modulo di feedback anonimo
js/installa.js          finestra e pulsante «Installa»
js/gioco.js             pagina di gioco: ruolo, codice a 3 cifre, stelline
js/test.js              test d'ingresso «Da dove parto?»
js/motore/              pezzi comuni: numeri casuali ripetibili, direzioni, panorama, rosa dei venti,
                        bussola, serie di domande (quiz.js), carte (carta.js, reticolo.js), il campo delle
                        missioni (campo.js, missione.js), bivi e sentieri (sentieri.js), rilievo e curve
                        di livello e trattini di pendenza (rilievo.js), sentieri e torrenti sul campo
                        (scene.js), righello a pezzi (righello.js), montagne viste di lato e dall'alto
                        (montagne.js)
js/strumenti.js         il menu 🧰 Strumenti e la calcolatrice flottante
js/strumento-bussola.js la Bussola da carta (fotocamera, appoggiato, conti)
js/strumenti-piccoli.js gli strumenti in finestra: scala, tempi, il mio passo, azimut, pendenza
js/strumenti-pagine.js  tabella di marcia, profilo altimetrico, dove sono (GPS → UTM), declinazione magnetica
js/strumento-diario.js  diario dei tratti (navigazione stimata, ritorno, tabella in trasparenza)
js/strumento-altimetro.js  altimetro dal GPS (taratura a una quota nota, media delle letture)
js/motore/dipingi.js    dipingere una carta vera a quadretti («Dalla carta al disegno»)
speciale/               missione speciale «Sopravvivi!» (pagina a parte): speciale.js, lupi.js, messaggio.js, briefing.js
js/autore-disegno.js    pagina per preparare le soluzioni dei disegni (#/calibra/<id>/disegno)
js/csv.js               tabella di marcia in CSV (scrivere, leggere, scaricare)
js/motore/wmm.js        World Magnetic Model 2025 (coefficienti di pubblico dominio, NOAA e BGS)
guide/                  le guide scritte degli strumenti
js/ricerca.js           la ricerca nella pagina iniziale
js/carte.js             le carte vere della sezione 20: immagine, scala, nord, punti
carte/                  le immagini delle carte vere (con la guida LEGGIMI.md)
js/livelli/             un file per ogni livello giocabile (es. 1-nord.js)
teoria/NN.html          testo della teoria di ogni sezione (19-N.html: le lezioni dell'Approfondimento)
prototipo/index.html    il gioco del prototipo (v0.9)
manifest.webmanifest    e sw.js: funzionamento come app e offline
assets/                 icone
```

Per aggiungere la teoria di una sezione: crea `teoria/NN.html` e scrivi il nome del file nel campo `teoria` della sezione in `js/dati.js`. Ricordati di aggiungerlo anche all'elenco `FILE` in `sw.js`, così funziona offline.

## Versioni e pubblicazione

Il sito usa il versionamento semantico **MAGGIORE.MINORE.CORREZIONE**:

- **correzione** (0.2.1 → 0.2.2): errori corretti, piccoli ritocchi;
- **minore** (0.2 → 0.3): qualcosa di nuovo, come una sezione o un livello;
- **maggiore** (0.x → 1.0): prima versione ufficiale o cambiamenti importanti. Finché è 0, il sito è in costruzione.

Per pubblicare una nuova versione:

1. cambia il numero in **`versione.js`** (è l'unico punto);
2. aggiungi in cima a **`CHANGELOG.md`** cosa è cambiato;
3. su `develop`: commit e push; poi pull request da `develop` a `main` e merge;
4. su GitHub: **Releases → Draft a new release**, tag `vX.Y.Z` su `main`, descrizione presa dal CHANGELOG, **Publish release**.

GitHub Pages pubblica da `main`. Chi ha già il sito vedrà l'avviso «È disponibile una nuova versione».

## Commenti e idee

Dal sito, pulsante **💬 Dicci la tua**: apre un modulo anonimo.

Vuoi correggere un testo o aggiungere qualcosa? Leggi [CONTRIBUTING.md](CONTRIBUTING.md): fork, pull request verso `develop` e le poche regole del progetto.

## Licenze

- **Codice**: [MIT](LICENSE).
- **Teoria, testi e disegni**: [Creative Commons Attribuzione – Condividi allo stesso modo 4.0](LICENSE-CONTENUTI.md) (CC BY-SA 4.0).

Puoi riusare e adattare tutto citando Triangola! e, per i testi, condividendo con la stessa licenza.

Nella cartella `js/vendor/` ci sono librerie di altri, ognuna con la sua licenza (vedi `js/vendor/LEGGIMI.md`): UTIF.js e pako, tutte e due MIT, per leggere i file TIFF nella Bussola da carta.

Le **carte vere** della sezione 20 hanno ognuna la sua fonte e la sua licenza: sono scritte in `js/carte.js` (campo `fonte`) e si vedono sotto ogni carta nel sito. Si aggiungono solo carte con licenza aperta o con il permesso scritto di chi le ha fatte.
