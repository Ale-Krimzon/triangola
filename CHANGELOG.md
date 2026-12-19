# Novità di Triangola!

Qui c'è cosa cambia in ogni versione, dalla più recente.
Formato delle versioni: **MAGGIORE.MINORE.CORREZIONE** (vedi il README).

## 0.12.7 — in preparazione

- **Modalità sviluppatore** (pagina Info, con il PIN): nuova parte «🗺️ Carte: punti e disegni», con l'elenco delle carte di `js/carte.js` e per ognuna i pulsanti 📍 Punti e ✏️ Disegno. Così alle pagine Calibra si arriva senza scrivere l'indirizzo; ai ragazzi restano nascoste.
- **Missione speciale «Sopravvivi!»** (`speciale/`), rifatta da capo sulle regole nuove:
  - **fascicolo** iniziale «da missione militare» (situazione, obiettivo, ruoli, regole), scritto a macchina, da rileggere durante la partita con 📁;
  - un **branco di lupi** che esiste solo sul telefono dell'esploratore: li vede entro 100 m (nel paesaggio e in «👀 Intorno a me», con la distanza a occhio) e li sente ululare fino a 250 m (solo la direzione). I lupi fiutano entro 300 m e inseguono: uno punta dritto, gli altri tagliano la strada; non attraversano gli ostacoli. Un lupo a meno di 20 m: missione fallita;
  - il navigatore non li vede: li segna sulla carta con **🐺 Segna lupo** (azimut e distanza dall'esploratore); i segni dei turni passati diventano 🐾;
  - tratti al massimo di 100 m; dopo 10 turni arriva il **📻 messaggio radio** con l'indovinello del rifugio (per ora: distanza e rilevamento da un punto di riferimento); al rifugio, missione compiuta;
  - stessa intestazione e stile dei livelli. Il codice è diviso in `speciale.js`, `lupi.js`, `messaggio.js` e `briefing.js`, con i TODO per chi continua (altri indovinelli, difficoltà, altre strategie dei lupi).
- Motore delle missioni: tratto massimo (`maxMetri`), altre cose da vedere nel paesaggio (`oggettiExtra`), segni della carta del navigatore aggiornabili (`fissi(lista)`).

## 0.12.6 — 19 dicembre 2026

- **Sezione 20**, nuovo allenamento **«Dalla carta al disegno»**: trasformare la carta vera in un disegno semplice, come quelli del gioco. Sulla carta c'è un reticolo (di solito 10 × 10) e si dipingono i quadretti con i pennelli (bosco, lago, fiume, strada, sentiero, rocce, case, gomma), con i modi 👁️ Guarda e ✏️ Dipingi e lo zoom con le dita. Contano i quadretti coperti tutti da una cosa (vanno dipinti) e quelli vuoti; quelli coperti in parte possono restare vuoti; le linee vincono sulle aree. Alla fine ✓ e ❌ sulla carta, con i consigli; si supera con l'80%.
- **Pagina per preparare le soluzioni**: `#/calibra/<id>/disegno` (pulsante nella pagina dei punti). Si scelgono righe, colonne e zona, si dipinge la soluzione (anche «può essere» e «va bene tutto») e si copia il codice da incollare in `js/carte.js`. Istruzioni in `carte/LEGGIMI.md`.
- **Carta di prova** inventata (`carte/prova-semplifica.svg`), con la sua soluzione, per provare l'allenamento finché non ci sono le carte vere della Marsica. Gli altri livelli della sezione 20 non la usano.
- Teoria della sezione 20: paragrafo «Dalla carta al disegno: semplificare».

## 0.12.5 — 19 dicembre 2026

- Nuovo strumento **📏 Altimetro**: la quota dal GPS del telefono (il browser non fa leggere il barometro).
  - **Quota adesso**, **Segui** (si aggiorna mentre cammini) e **Misura bene**: 15 secondi di letture e la media, con quanto ballavano.
  - **Taratura a una quota nota** (cartello, rifugio, punto quotato): ricorda la differenza con il GPS e la toglie dalle letture dopo, come con un altimetro vero; toglie anche i 45–50 m che alcuni telefoni aggiungono (quota sull'ellissoide). Avvisa quando la taratura ha più di un giorno o è stata fatta a più di 20 km.
  - Se il telefono non dà la quota (succede spesso con Chrome su Android) lo dice chiaramente.
  - La quota si manda nella nota dell'ultimo tratto del Diario o come punto nuovo del Profilo altimetrico. Tutto resta sul telefono.

## 0.12.4 — 19 dicembre 2026

- **Gioco libero (prototipo)**: nella carta del navigatore la spunta «aggancia al centro della casella» parte **spenta**; chi la vuole la accende.

## 0.12.3 — 19 dicembre 2026

- **Sezione 4**, nuovo allenamento **«I punti cardinali sulla carta»**, con il nord sempre in alto: toccare un lato o un angolo della carta (est, nord-ovest…), dire dove si trova un luogo rispetto a un altro (8 direzioni), trovare il luogo che sta in una direzione, scegliere il più a nord, sud, est o ovest. Nella teoria della sezione 4 c'è il paragrafo che lo spiega.
- **Sezione 6**, nuovo allenamento **«I punti cardinali sulla carta girata»**: le stesse domande, ma la carta è girata ogni volta in un altro modo e il nord lo dice solo la freccia. Per aiutarsi c'è la **🧭 rosa dei venti trasparente** (solo dentro questo allenamento): si trascina sulla carta e si gira finché la sua N è parallela alla freccia del nord. Nelle prime tre domande parte già allineata, poi tocca a chi gioca. Paragrafo nuovo anche nella teoria della sezione 6.

## 0.12.2 — 19 dicembre 2026

- **Gioco libero (prototipo)**, vista dell'esploratore: dopo «🚶 Cammina» azimut e distanza si svuotano, pronti per il tratto dopo. Con i campi vuoti non si cammina più: compare un avviso che chiede di scriverli (per il nord si scrive 0). La distanza deve essere almeno 1 m.

## 0.12.1 — 18 dicembre 2026

- Nuovo strumento a pagina intera **🧲 Declinazione magnetica**: la declinazione di oggi (o di un altro giorno) e la sua variazione annua, nel posto scelto: posizione del telefono, nome di un luogo (cercato online con OpenStreetMap) o coordinate in gradi o UTM. Si calcola sul telefono con il **World Magnetic Model 2025** (NOAA e BGS, valido fino al 2029). «Usala negli strumenti» la mette nella Bussola da carta e nell'Azimut. Avverte delle anomalie locali e rimanda alla Carta magnetica d'Italia per il valore ufficiale.
- **Sezione 19 completa**: le ultime due missioni in coppia e la prova, sul campo con il **reticolato UTM** (una riga ogni 100 m, con le coordinate ai bordi):
  - **19.4 · Ti mando le coordinate**: la bandiera non è sulla carta del navigatore; l'esploratore gli detta le coordinate e lui la trova sul reticolato;
  - **19.6 · Dal GPS alla bandiera**: il navigatore non sa dove sia l'esploratore, che ha un **📡 GPS** (sbaglia di qualche metro, come quelli veri) e detta dove si trova;
  - **Prova · Dal GPS alla carta**: tre tappe date solo con le coordinate, GPS, declinazione e doppi passi; al massimo 3 urti e 40 minuti.
- Nuovo strumento **🧭 Diario dei tratti**: per ogni tratto azimut e doppi passi, oppure il tempo (cronometro che continua anche se chiudi l'app, oppure scritto a mano). Si corregge tutto: inserire, spostare e togliere tratti, riscrivere i tempi. Somma i tratti e stima **dove sei** rispetto alla partenza; **↩️ Torna indietro** dà azimut e metri in linea retta, oppure i tratti al contrario con gli azimut reciproci. Si può camminare senza tabella, oppure caricarne una (dall'app o da un CSV): si vede accanto, in trasparenza, con gli orari previsti in avanti e il ritardo o l'anticipo. La tabella caricata è una copia che si può cambiare sul momento, e il diario mostra cosa è stato cambiato. Un solo diario alla volta, solo sul telefono; alla fine si stampa o si salva in PDF, e si scarica in CSV.
- **📋 Tabella di marcia** in **CSV**: «⬇️ Scarica in CSV» e «📄 Apri un CSV» (punto e virgola, si apre con Excel, LibreOffice o Google Fogli).
- **👣 Il mio passo** ha anche il passo **in discesa**; la Tabella di marcia lo usa per le tappe che scendono (prima usava quello in piano). Il testo spiega meglio che i passi restano salvati sul telefono.

## 0.12.0 — 18 dicembre 2026

Gli strumenti: tutto quello che serve per preparare un'uscita e per lavorare sulla carta.

- **Strumenti piccoli**, in finestre che si spostano, si riducono a icona e si chiudono (come la calcolatrice):
  - **📐 Scala**: cm sulla carta ↔ metri sul terreno, per qualsiasi scala;
  - **⏱️ Tempi**: tempo di percorrenza con la regola del gioco (15 min/km, + 15 min ogni 100 m di salita, + 5 min ogni 100 m di discesa), e velocità × minuti = metri;
  - **👣 Il mio passo**: quanti doppi passi fai in 100 m, in piano e in salita; il telefono se li ricorda e trasforma metri ↔ doppi passi;
  - **🧭 Azimut**: reciproco, e da carta a bussola (e ritorno) con la declinazione;
  - **⛰️ Pendenza**: dislivello e distanza → percentuale, gradi e distanza reale.
- **Strumenti a pagina intera**:
  - **📋 Tabella di marcia**: le tappe (da, a, azimut, distanza, salita, discesa, sosta, note), con tempi, doppi passi (dal tuo passo) e orari calcolati da soli; resta salvata sul telefono e si **stampa** o si salva in PDF;
  - **⛰️ Profilo altimetrico**: i punti del percorso (distanza e quota), anche presi dalla tabella di marcia; disegna il profilo e dice salita e discesa totali e il tratto più ripido; si stampa;
  - **📍 Dove sono (GPS → UTM)**: la posizione del telefono in gradi e in coordinate UTM (fuso, Est, Nord), con la precisione; converte anche latitudine e longitudine scritte a mano. La posizione resta sul telefono.
- **Nei livelli** il menu 🧰 mostra solo la calcolatrice: gli altri strumenti farebbero da soli i conti che gli allenamenti chiedono di saper fare. Entrando in un livello le loro finestre si chiudono.
- Gli strumenti si trovano anche con la ricerca.
- **Zoom con le dita** sulle carte della sezione 20 e nella Bussola da carta: due dita per ingrandire e spostare, doppio tocco per ingrandire lì, pulsanti + − ⤢. Sulle carte della sezione 20 un dito sposta la carta e un tocco senza muoversi è la risposta. Nella Bussola da carta ci sono due modi: **👁️ Guarda** (un dito sposta la carta) e **✏️ Lavora** (un dito sposta bussola e segni e tocca i punti; il bordo diventa arancione); gli attrezzi passano a «Lavora» da soli. Segni e bussola stanno «appoggiati» sulla carta: lo zoom non cambia le misure. Nuovo pulsante **📍 Porta qui** per la bussola.
- La Bussola da carta apre anche i file **TIFF** (in tutti i browser, non solo Safari). Con un **GeoTIFF** in metri legge da sola i metri per pixel: le distanze sono già tarate. La libreria che legge i TIFF (UTIF.js, licenza MIT) si scarica solo la prima volta che si apre un TIFF.

## 0.11.1 — 18 dicembre 2026

Una bussola da carta per le carte di carta vere, con la sua guida.

- **Strumenti 🧰 → Bussola da carta**, per lavorare su una carta di carta vera, qualsiasi:
  - **con la fotocamera** (o con una foto): si inquadra la carta e sopra l'immagine c'è una bussola da orientamento trasparente che si sposta e si gira con le dita, con la ghiera, la lente e le linee meridiane; si può **nascondere**, rimostrare e **rimettere a posto**. «Fissa l'immagine» blocca la foto (resta solo sullo schermo, non si salva). Attrezzi: segnare il nord della carta, tarare la scala su una distanza nota, misurare azimut e distanza da A a B, riportare un azimut da un punto (la linea da ricopiare a matita);
  - **i segni** sono uno per uno: si scelgono toccandoli (o dall'elenco), si **spostano** trascinandoli, si **cambiano** trascinando i loro estremi (le misure si aggiornano) si **cancellano** singolarmente o tutti insieme, e si **nascondono** e riaccendono uno per uno o tutti insieme;
  - **appoggiato**: il lato del telefono su una linea nord–sud, poi sulla linea da A a B; misura la rotazione con il sensore di rotazione, non con la bussola del telefono;
  - **i conti**: declinazione (carta ↔ bussola), reciproco, scala (cm ↔ m).
- **Guida scritta** della Bussola da carta, dal link «📖 Guida» nello strumento (si trova anche con la ricerca).

## 0.11.0 — 17 dicembre 2026

Ricerca, un Approfondimento a lezioni e la nuova sezione speciale 20 «Dal disegno alla carta reale».

- **Ricerca** nella pagina iniziale: si scrive una parola («declinazione», «reciproco», «triang») e compaiono sezioni, livelli e pagine di teoria giusti, con la loro sezione. Senza accenti né maiuscole, anche con parole a metà. Le sezioni speciali bloccate non compaiono; le lezioni ancora chiuse compaiono con il lucchetto.
- **Approfondimento (sezione 19) a lezioni**: otto lezioni, ognuna con la sua pagina di teoria e i suoi livelli, che si sbloccano giocando.
  - 19.1 La declinazione nel tempo e il nord del reticolo: allenamenti «La declinazione di oggi» e «Tre nord sulla carta».
  - 19.2 Coordinate geografiche: «Gradi, primi e secondi», «Latitudine e longitudine».
  - 19.3 Proiezioni cartografiche: «Dalla Terra al foglio».
  - 19.4 Il reticolato chilometrico e le coordinate UTM: «Leggi le coordinate UTM» (la missione è in preparazione).
  - 19.5 Datum e sistemi di riferimento: «Che datum ha la mia carta?».
  - 19.6 GPS e carta: «Il GPS dice, la carta mostra» (la missione è in preparazione).
  - 19.7 Aggirare gli ostacoli: «I conti per aggirare» e la missione in coppia «Il lago in mezzo».
  - 19.8 Mi sono perso: «Cosa fai adesso?», con il 112 e il Soccorso Alpino.
  - La prova finale «Dal GPS alla carta» è in preparazione.
- **Sezione speciale 20 «Dal disegno alla carta reale»**: si sblocca con le prove finali delle sezioni 10 e 13. Teoria (legenda, scala, equidistanza, punti quotati, i tre nord sulla carta vera); allenamenti «La legenda della carta reale», «Dal disegno alla carta», «La scala vera» (con il righello in centimetri sulla carta stampata), «Le quote vere»; missione in coppia «Triangolazione dal belvedere» (azimut alla bussola, correzione con la declinazione, rette sulla carta vera). Le altre missioni e la prova finale sono in preparazione.
  - Le carte vere sono **immagini** (si parte dalla Marsica), descritte in `js/carte.js` con scala, nord, declinazione e i punti riconoscibili. **Non si scaricano con il sito**: si scaricano solo quando si apre un livello che le usa, e si sceglie se tenerle sul telefono (offline) o usarle solo online. Le carte salvate si tolgono dalla pagina Info.
  - Finché non c'è una carta adatta, i livelli che la usano mostrano «In attesa della carta».
  - Per chi aggiunge le carte: la guida `carte/LEGGIMI.md` e la pagina `#/calibra/<id>` per prendere i punti e i metri per pixel.
- Il sito ora gestisce più sezioni speciali bloccate (prima ce n'era una sola).

## 0.10.1 — 17 dicembre 2026

Altimetria: abbinare il profilo di una montagna al suo simbolo, e i trattini di pendenza.

- **Sezione 13, due allenamenti nuovi** per abbinare il profilo di una montagna (vista di lato) al suo simbolo con le curve di livello (vista dall'alto):
  - «Abbina profilo e montagna»: si vede un profilo e si sceglie tra tre simboli;
  - «Trascina e abbina»: quattro profili e quattro simboli, da trascinare al posto giusto (o da toccare: prima il simbolo, poi il posto); tre manche.
- **Trattini di pendenza**: nuova parte nella teoria della sezione 13 (si mettono solo dove non è chiaro se si sale o si scende, partono dalla curva e puntano verso il basso, ne basta uno). Nel gioco compaiono da soli in tutti i disegni con le curve di livello, solo dove servono: curve chiuse una dentro l'altra con meno di due quote diverse intorno; nei disegni senza nessuna quota ce n'è sempre uno.
- **Carte più leggibili**: la quota delle curve maestre è scritta su ogni tratto lungo di curva, non più una volta sola per tutta la carta. Curve di livello più leggere e trasparenti.
- **Test d'ingresso**: domande nuove su forme del terreno, profilo altimetrico, gradi di un pendio, scala lungo il sentiero e tempi di una tappa.
- Per chi programma: `js/motore/montagne.js` disegna montagne pronte (cono, cupola, altopiano, vulcano, ripida da un lato, due e tre vette, cresta, terrazze, valle) come profilo e come simbolo, dalla stessa formula; con i mattoncini `gobba`, `cono`, `piatta`, `terrazze`, `pendio` e `solcoV` se ne creano di nuove.

## 0.10.0 — 17 dicembre 2026

**Nuova sezione 14 «Pendenze e distanza reale»** e un'Altimetria più ricca. Le sezioni dalla 14 in poi scalano di uno: ora sono 18 più l'Approfondimento (sezione 19). I progressi salvati vengono spostati da soli.

- **Sezione 14 «Pendenze e distanza reale»**: teoria (pendenza in percentuale, percentuale e gradi, il 100% è 45° e non una parete, quanto è ripido un pendio, distanza planimetrica e distanza reale con Pitagora, e perché in salita conta di più il passo che si accorcia); allenamenti «Calcola la pendenza» (con i numeri e leggendo le curve), «Percentuale o gradi?» e «Quanto è più lunga?»; missione «Scegli il passaggio»: ogni tratto su un pendio più ripido del 40% conta come un urto, quindi bisogna cercare un passaggio più dolce; prova finale «Mai sopra il 30%», in 7 tratti.
- **Sezione 13 «Altimetria»**: teoria con le forme del terreno (cima, conca, colle, cresta, valle, versante) e il profilo altimetrico spiegato passo per passo; nuovi allenamenti «Le forme del terreno» e «Costruisci il profilo, punto per punto» (si tocca il grafico sopra ogni incrocio con una curva); nuova missione «In cima!», con la bandiera sulla vetta della collina più alta.
- Test d'ingresso: due domande nuove sulla sezione 14.
- Nelle missioni con le colline l'esploratore vede, dopo ogni tratto, la pendenza più ripida che ha incontrato.
- **Strumenti 🧰** nell'intestazione: per ora c'è la **calcolatrice**, in una finestra flottante che si sposta trascinandola, si riduce a icona (con l'ultimo risultato) e si chiude. Ha parentesi, √ e quadrato (per la distanza reale) e la virgola decimale; resta aperta anche cambiando pagina. Su telefono Info e «Dicci la tua» diventano icone, per fare spazio.
- Sezione 15, allenamento «Quanta strada ho fatto?»: la carta ha una scala scritta (1:5 000, 1:10 000 o 1:20 000) e c'è un righello che misura a pezzi, curva per curva, con i pezzi e il totale in centimetri. I punti già messi si trascinano per correggerli, trascinando un pezzo a metà si aggiunge un punto in mezzo, e c'è «Togli l'ultimo punto». Si passa al segno con «📍 Segna dove sei».

## 0.9.1 - 16 dicembre 2026

- Piccolo fix per predisposizione a missione speciale.

## 0.9.0 — 16 dicembre 2026

**Tutto il percorso è giocabile**, dalla sezione 1 alla 17. Manca solo l'Approfondimento (sezione 18). Ancora tutto disegnato, niente carte vere.

- **Sezione 13 «Altimetria»**: teoria (curve di livello, equidistanza, curve maestre, profilo, in salita il passo si accorcia); allenamenti «Sali o scendi?» (sali, scendi, colle; dove è più ripido; che quota ha un punto) e «Disegna il profilo» (quale profilo è quello giusto); missione «Marcia in salita» con l'altimetro, in cui il doppio passo si accorcia in salita; prova finale con pendii troppo ripidi per passare, che sulla carta non sono colorati e si capiscono solo dalle curve fittissime.
- **Sezione 14 «Sapere sempre dove sei»**: teoria (velocità media, cronometro fermo nelle soste, tempo × velocità, una retta e un sentiero, quota e curve di livello); allenamenti «La mia velocità» e «Quanta strada ho fatto?» (si tocca la carta lungo il sentiero); missioni «Una retta e un sentiero» (basta un azimut) e «Quota e curve di livello» (con l'altimetro); prova finale con carta ruotata e declinazione, errore sotto i 35 m.
- **Sezione 15 «Tecniche da esperti»**: teoria (la strada breve non è la più sicura, punto d'attacco e punto di mira, nebbia); missioni «La strada breve non è la più sicura» e «Nebbia» (si vede solo a pochi metri e la bussola sbaglia di qualche grado); prova finale «Il traguardo nascosto», una lanterna che si vede solo da 15 m, da raggiungere con il punto d'attacco.
- **Sezione 16 «Preparare un'uscita»**: teoria (tabella di marcia, regola dei tempi del gioco, alternative); allenamento «Calcola i tempi»; missione e prova in cui il navigatore compila e controlla la tabella di marcia (azimut, metri, dislivello, minuti) e poi guida l'esploratore di tappa in tappa.
- **Sezione 17 «Ritrovare il sentiero»**: teoria (fermarsi, restare insieme, tornare all'ultimo punto sicuro, corrimano, mira di lato, quando chiamare il 112 secondo CAI e Soccorso Alpino); allenamenti «Prima di tutto fermati» e «Torna all'ultimo punto sicuro»; missioni «Il corrimano» (perso nella nebbia, trovare il torrente e poi il ponte) e «Mira di lato verso il sentiero»; prova finale «Ritrova il sentiero e arriva al rifugio».
- Il campo delle missioni ha ora colline e curve di livello, l'altimetro, sentieri e torrenti che fermano il cammino quando li incontri, la nebbia, l'errore della bussola e le tappe una dopo l'altra.

## 0.8.1 — 16 dicembre 2026

- Riquadro «La freccia del nord di questa carta, sul goniometro»: la scritta sul lato alto della griglia copriva la N quando la freccia era quasi verticale. Ora sotto la griglia c'è la didascalia «0° = lato alto della griglia», che non copre mai la freccia.
- Teoria della sezione 7: nuovo riquadro sul doppio passo, da misurare su terreni e pendenze diversi per usare il valore adatto a dove si cammina.

## 0.8.0 — 16 dicembre 2026

Il percorso del **reparto è completo**: si gioca fino alla sezione 12. Per ora tutto è disegnato; le carte vere arriveranno più avanti.

- **Sezione 9 «Dov'è quella cosa? L'intersezione in avanti»**: teoria; allenamento «Quanto spostarsi?» (da quale punto conviene il secondo rilievo); missione «Caccia alla bandiera»: l'esploratore vede la bandiera da lontano e ne rileva l'azimut, il navigatore traccia le rette dai punti noti e segna 🚩 dove si incrociano; prova finale con due soli azimut ed errore sotto i 25 m.
- **Sezione 10 «Missione completa»**: teoria con una missione raccontata passo per passo e la scala della carta; tre missioni con tutto insieme (partenza sconosciuta, freccia ruotata, doppi passi e carta con la scala scritta: il goniometro misura in centimetri); la prova finale si fa entro 30 minuti, con il tempo che scorre sul telefono dell'esploratore.
- **Sezione 11 «I tre nord: la declinazione magnetica»**: teoria con i tre nord; allenamenti «Quale nord?», «Aggiungi o togli» e «Quando si può trascurare?» (1° su 1 km ≈ 17 m); missione e prova con la declinazione: la bussola dell'esploratore segna il nord magnetico e sotto la carta del navigatore ci sono la freccia NM e il valore della declinazione (nel gioco più grande che in Italia, apposta).
- **Sezione 12 «Tecniche con bussola e carta»**: teoria con i due metodi del bivio (l'azimut del sentiero, la bussola lungo il sentiero) e la loro correzione per la declinazione; allenamenti «L'azimut del sentiero» e «La bussola lungo il sentiero» (vista dall'alto: si orienta la carta e si tocca il sentiero vero); missioni «Al bivio» (l'esploratore vede i sentieri nel paesaggio e tocca quello giusto) e «Che sentiero sto facendo?»; prova finale con quattro bivi di fila.
- **🧪 Test d'ingresso «Da dove parto?»**: 31 domande su tutto il percorso (sezioni 1–17), sempre con «Non lo so». Non dice mai quali risposte sono giuste, così si può rifare per vedere i progressi; i numeri cambiano a ogni volta. Alla fine consiglia da quale sezione partire, cosa ripassare e confronta con il test precedente. Si propone al primo avvio, si può saltare (anche dalla pagina del test) e resta sempre disponibile dalla home. Ci si può fermare quando si vuole; se due sezioni di fila vanno a vuoto, propone di fermarsi.
- Ovunque il nord non coincide con il lato alto della griglia, il goniometro mostra la freccia rossa del nord (e quella blu tratteggiata del nord magnetico): sulle carte dei bivi e dei sentieri, sul goniometro del campo (sezioni 6–11) e nel riquadro «La freccia del nord di questa carta», che ora è aperto da subito. X si legge, non si indovina.
- Nel paesaggio compaiono i sentieri, che si possono toccare; la bussola può segnare il nord magnetico.
- Riferimenti alle sezioni sistemati dopo la nuova numerazione (l'Approfondimento è la sezione 18).

## 0.7.0 — 16 dicembre 2026

- **Il percorso passa da 14 a 18 sezioni.** Le sezioni 1–10 restano dove sono. Nuove sezioni (per ora con i livelli «in preparazione»):
  - **11 · I tre nord: la declinazione magnetica** (reparto): nord geografico, magnetico e della carta, quando la declinazione conta e come si corregge.
  - **12 · Tecniche con bussola e carta** (reparto): al bivio con l'azimut del sentiero oppure con la bussola lungo il sentiero, ognuno con la sua correzione della declinazione; che sentiero sto facendo?
  - **14 · Sapere sempre dove sei**: velocità media con i doppi passi e il cronometro, strada fatta lungo il sentiero, una retta e un sentiero, quota e curve di livello.
  - **17 · Ritrovare il sentiero**: fermarsi, tornare all'ultimo punto sicuro, il corrimano, la mira di lato.
- Le vecchie sezioni cambiano numero: Altimetria 11 → 13, Tecniche da esperti 12 → 15 (corrimano e mira di lato passano alla 17), Preparare un'uscita 13 → 16 (userà anche la velocità media), Approfondimento 14 → 18.
- Approfondimento: la declinazione diventa «la declinazione nel tempo e il nord del reticolo»; nuova lezione **«Mi sono perso»**, un caso completo con la sicurezza.
- I progressi salvati vengono spostati da soli sui nuovi numeri (dati versione 4).
- La teoria della sezione 6 rimanda alla sezione 11 per i nord veri.

## 0.6.4 — 16 dicembre 2026

- **📋 I tuoi tratti**: nelle missioni sul campo l'esploratore vede l'elenco dei tratti fatti, uno per uno, con azimut e distanza (in doppi passi e metri nella sezione 7). Se si è fermato contro un ostacolo, il tratto lo dice, insieme a quanti ne aveva scritti.
- Approfondimento: in programma una lezione sull'aggiramento avanzato degli ostacoli (punto di mira oltre l'ostacolo, triangolo dei 60°, ostacoli presi di sbieco).

## 0.6.3 — 16 dicembre 2026

- **Aggiornamenti più affidabili**: quando esce una versione nuova, l'app scarica i file sempre dalla rete e non dalla cache del browser (GitHub Pages la tiene 10 minuti). Prima poteva succedere che la versione nuova partisse con qualche file vecchio, per esempio senza i livelli nuovi, fino alla visita successiva.

## 0.6.2 — 16 dicembre 2026

- **Nuovo allenamento nella sezione 6: «Orienta la carta con la bussola»**. La carta è sul tavolo, vista dall'alto, con la bussola appoggiata sopra. Si gira la ghiera finché le linee meridiane della bussola sono parallele ai meridiani blu della carta (con la N verso il nord della carta), poi si gira tutta la carta finché l'ago rosso entra nella casa. Cinque carte: la prima con il nord in alto, le altre con la freccia del nord ruotata. Gli errori sono spiegati: ghiera al contrario, linee non parallele, bianco nella casa, ago non ancora nella casa.
- Teoria della sezione 6: nuovo paragrafo «Orientare la carta con la bussola».

## 0.6.1 — 16 dicembre 2026

- **👀 Davanti a te**: nelle missioni sul campo, sotto la bussola dell'esploratore, una riga dice che cosa c'è nella direzione in cui guarda, a parole e senza metri: un ostacolo _proprio davanti_, _vicino_, _più avanti_, oppure *libero, fin dove vedi bene*.
- Nel paesaggio gli ostacoli si vedono solo **entro 100 m**, disegnati come **fasce larghe**: si capisce dove cominciano e dove finiscono. I punti di riferimento alti si vedono sempre.
- **Aggirare l'ostacolo** (sezione 7): il metodo dei 90° si fa **dalla parte dove c'è spazio**, a destra o a sinistra, e poi dalla parte opposta (istruzioni e teoria aggiornate). Il gioco tiene solo campi in cui almeno da una parte il giro si può fare senza altri ostacoli. Dopo il secondo tratto di lato l'esploratore sa se è tornato sulla linea dritta (_quasi esatto_, _un po' fuori_, _lontano_).
- **Prova finale della sezione 6**: campo con circa il 30% di ostacoli, senza linea dritta libera (servono 2 o 3 tratti), al massimo **5 tratti** e 1 urto.

## 0.6.0 — 16 dicembre 2026

- **Sezioni 6, 7 e 8 giocabili**, con giochi nuovi al posto del prototipo. Il campo delle missioni (1 km × 1 km, quadretti da 100 m con lettere e numeri) ha ostacoli (laghi, pareti di roccia, rovi), punti di riferimento alti e bassi, la partenza e la bandiera; il navigatore ha la carta con 📐 goniometro, 🧒 «segna l'esploratore» e ✏️ «traccia una retta»; l'esploratore cammina nel paesaggio con la bussola in gradi e si ferma se sbatte contro un ostacolo.
- **Sezione 6 «Orientare la carta»**: teoria (la freccia del nord, X, angolo sulla griglia = azimut + X e azimut = angolo − X, il controllo del nord); allenamento «Leggi la freccia e correggi l'angolo»; missioni «Il nord in alto» e «La freccia ruotata»; prova finale in 4 tratti al massimo.
- **Sezione 7 «Marciare all'azimut»**: teoria (doppio passo, punto di mira, metodo dei 90°, tornare indietro con il bianco nella casa); allenamenti «Passi e metri» e «Torna indietro: il bianco nella casa»; missioni «Percorso tra gli ostacoli» e «Aggirare l'ostacolo», contando i doppi passi; prova finale in 4 tratti senza urti.
- **Sezione 8 «Dove sono? La triangolazione»**: teoria (il reciproco come «bianco nella casa» detto con i numeri, l'intersezione inversa, il triangolo d'errore); allenamenti «Il reciproco» e «Traccia le rette»; missioni in cui il navigatore non sa da dove parte l'esploratore (nord in alto e freccia ruotata); prova finale «Dove sono? Errore sotto i 35 m».
- Nessun livello rimanda più al prototipo. Il prototipo resta nella home come **🎲 Gioco libero**.
- In Info c'è il pulsante **🐙 Il progetto su GitHub**.

## 0.5.0 — 16 dicembre 2026

- **Sezione 3 «L'azimut», giocabile.**
  - Teoria: che cos'è l'azimut, la ghiera con i gradi e la lente, come si rileva, gli errori più comuni (il bianco nella casa, leggere nel posto sbagliato, cifre scambiate) e perché serve la precisione.
  - Allenamento «Leggi la ghiera»: leggere l'azimut sull'indice, con e senza lente, e scriverlo con tre cifre.
  - Allenamento «Dalle lettere ai gradi»: da NE a 045° e ritorno, e come si dice un azimut con tre cifre.
  - Allenamento «Punta e leggi»: rilevare 5 oggetti nel paesaggio, con l'errore in gradi.
  - Missione in coppia «Cosa vedi a 120°?»: il navigatore detta gli azimut, l'esploratore trova le cose.
  - Prova finale «Cinque rilevamenti precisi»: errore medio fino a 3°.
- **Sezione 4 «La carta», giocabile.**
  - Teoria: simboli e legenda, la scala («togli due zeri»), la scala grafica, misurare una distanza in linea d'aria, descrivere un punto.
  - Carte topografiche generate dal codice: fiume con ponte, strade, sentiero, ferrovia, paese con la chiesa, cascina, rifugio, vetta con la quota, sorgente, lago e boschi, a 1:25.000 e a 1:10.000, con la scala grafica.
  - Righello: due tocchi sulla carta e si legge la distanza in centimetri.
  - Allenamenti «Riconosci i simboli» e «Misura con la scala».
  - Missione in coppia «Dettato di carta» e prova finale «Dettato con scala variabile» (il navigatore a 1:25.000, l'esploratore a 1:10.000).
- Bussola con la ghiera in gradi, pulsanti da 1° e 10° e la lente sull'indice; tastierino per scrivere azimut e distanze; nel paesaggio pulsanti da 1°.
- Sezione 7: previsto l'allenamento «Torna indietro: il bianco nella casa»; il reciproco con i numeri è nella sezione 8.

## 0.4.0 — 16 dicembre 2026

- **Nuova sezione 5 «Il reticolo», giocabile.** I quadretti della carta hanno un nome fatto da una lettera e un numero (C3): lettere da ovest a est, numeri dal basso verso l'alto, come sulle carte topografiche («prima entri in casa, poi sali le scale»). Il percorso passa da 13 a 14 sezioni: dalla vecchia sezione 5 in poi le sezioni scalano di uno e l'Approfondimento è ora la sezione 14. «La carta» non parla più di coordinate: sono tutte qui.
  - Teoria: come si legge il reticolo, come ci si muove, la tabella che collega reticolo, direzioni e azimut.
  - Allenamento «Leggi il quadretto»: in che quadretto è un luogo, cosa c'è in un quadretto, tocca un quadretto.
  - Allenamento «Cammina e di' dove sei»: dopo ogni passo bisogna dire il quadretto in cui si è arrivati; fiume, lago e rocce non si attraversano.
  - Allenamento «Da qui a là»: spostamenti sul reticolo, direzione e azimut tra due quadretti, dove si arriva camminando con un azimut.
  - Missione in coppia «Battaglia topografica»: come la battaglia navale, con le tende della pattuglia su una carta vera; «acqua» dice anche in che direzione è la tenda più vicina.
  - Missione in coppia «Il percorso dettato»: il navigatore guida l'esploratore al tesoro solo con coordinate e azimut.
  - Prova finale «La patente del cartografo».
- I progressi già salvati sul telefono vengono spostati da soli alla nuova numerazione.
- Carte del reticolo: ai due capi di ogni ponte c'è sempre terreno libero (mai lago o roccia), così si capisce che il ponte si attraversa.
- Dopo aver disinstallato l'app, il sito propone di nuovo «📲 Installa»: prima ricordava che era stata installata e non lo mostrava più.

## 0.3.2 — 15 dicembre 2026

- «Le parti della bussola»: l'ago è un po' girato, così la freccia di orientamento («casa») si vede e si può toccare.
- «Il messaggio segreto»: il navigatore vede a che lettera è arrivato e un avviso quando la direzione è la stessa di prima.

## 0.3.1 — 15 dicembre 2026

- Teoria della sezione 2 completa: a cosa serve ogni parte, come si tiene la bussola, cosa la inganna, «il rosso nella casa» con due disegni, come si gioca senza il nastro delle direzioni e un'attività per i capi con la bussola vera.

## 0.3.0 — 15 dicembre 2026

- **Nuova sezione 2 «La bussola», giocabile.** Il percorso passa da 12 a 13 sezioni: la vecchia «La bussola» diventa la sezione 3 «L'azimut» e le altre scalano di uno; l'Approfondimento è ora la sezione 13.
  - Teoria: com'è fatta la bussola, la Terra come una grande calamita, perché l'ago indica il nord.
  - Allenamento «Le parti della bussola»: tocca la parte giusta, riconosci il nome, a cosa serve.
  - Allenamento «Ti fidi della bussola?»: situazioni in cui l'ago è affidabile oppure no (ferro, telefono, alta tensione…).
  - Allenamento «Girati verso…»: nel panorama non c'è più il nastro con le direzioni; si gira la ghiera e ci si gira finché il rosso è nella casa.
  - Allenamento «Che direzione è?»: il gesto completo, con le lettere al posto dei gradi.
  - Missione in coppia «Il messaggio segreto»: il navigatore detta le direzioni, l'esploratore trova le cose e scopre una parola.
  - Missione in coppia «Descrivi il paesaggio, con la bussola».
  - Prova finale «La patente della bussola», che assegna il distintivo.
- La fermata consigliata per i lupetti è dopo la nuova sezione 2.
- I progressi già salvati sul telefono vengono spostati da soli alla nuova numerazione.
- Giochi in coppia: a fine partita il telefono che conosce il risultato mostra un **codice risultato** di 4 cifre; il compagno lo scrive sul suo telefono e ottiene le stesse stelle. Nessuno può più segnarsi il livello da solo.
- Aggiunta la guida per chi vuole contribuire (CONTRIBUTING.md).
- Sistemato il nome «Triangola!» nel progetto.

## 0.2.4 - 14 dicembre 2026

- Aggiunta missione di Triangola! nella home e nelle info

## 0.2.3 — 14 dicembre 2026

- In locale (Live Server, localhost) il sito non registra il service worker e cancella quello vecchio: mentre si sviluppa si vedono sempre i file appena salvati.
- Piccola aggiunta a pagina teoria sezione 2

## 0.2.2 — 10 dicembre 2026

- Il numero di versione si cambia in un solo punto: `versione.js`.
- Aggiunto questo registro delle novità.

## 0.2.1 — 10 dicembre 2026

- Modalità sviluppatore nascosta con PIN (pagina Info, 7 tocchi su «Versione del sito»): sblocca tutto, segna tutto come fatto, azzera i progressi.

## 0.2.0 — 10 dicembre 2026

- **Sezione 1 giocabile.**
  - Allenamento «Dov'è il nord? Il sole e l'ombra».
  - Allenamento «Da direzione a gradi».
  - Missione in coppia «Il castello è a est: trovalo».
  - Prova finale in coppia «Descrivi il paesaggio», che assegna il distintivo.
- Pagina di gioco con scelta del ruolo e codice partita a 3 cifre.
- Stelline e risultati registrati automaticamente.

## 0.1.4 — 10 dicembre 2026

- Avviso «È disponibile una nuova versione» con il pulsante Aggiorna.

## 0.1.3 — 10 dicembre 2026

- Il pulsante «Installa» non compare più se l'app è già installata.
- Su iPhone e iPad niente pulsante fisso: solo la finestra con le istruzioni.

## 0.1.2 — 10 dicembre 2026

- Le pagine si aprono subito usando la copia salvata; la versione nuova si scarica in sottofondo.
- Corretto: tornando indietro mentre la teoria si caricava, la pagina restava senza pulsanti funzionanti.

## 0.1.1 — 10 dicembre 2026

- Finestra «Installa Triangola!» all'avvio e pulsante «Installa» in alto.
- Pagina Info: istruzioni per installare l'app su Android, iPhone e computer.

## 0.1.0 — 10 dicembre 2026

- Prima versione del sito: percorso delle 12 sezioni, teoria della sezione 1, progressi salvati sul dispositivo, avvisi sulle sezioni consigliate, sezione 12 bloccata, modulo di feedback, funzionamento offline.
- Le missioni delle sezioni 4–8 usano il prototipo del gioco.
