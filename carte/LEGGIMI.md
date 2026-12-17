# Le carte vere (sezione 20)

Qui vanno le immagini delle carte vere della sezione 20 «Dal disegno alla carta reale».

- Le immagini **non** fanno parte del sito scaricato all'inizio: si scaricano solo quando si apre un livello che le
  usa. Chi gioca sceglie se tenerle sul telefono (offline) o usarle solo online.
- Ogni immagine ha la sua descrizione in `js/carte.js`.

## Aggiungere una carta, passo per passo

1. **L'immagine.** Un pezzo di carta topografica vera, con il permesso di usarla (licenza aperta o permesso scritto).
   Formato `jpg` o `webp`, larga al massimo 2500–3000 pixel (sul telefono pesa meno). Mettila in questa cartella,
   con un nome senza spazi: `carte/marsica-forme.jpg`.
2. **La descrizione.** In `js/carte.js` copia l'esempio, togli il commento e compila:
   - `larghezza` e `altezza`: le dimensioni dell'immagine in pixel;
   - `scala` (es. `25000`), `equidistanza` (es. `25`), `declinazione` di oggi in gradi (positiva se Est);
   - `nord`: 0 se il nord è in alto; altrimenti di quanti gradi è girato, in senso orario;
   - `fonte`: da dove viene l'immagine e con che licenza. **Va sempre scritta.**
3. **Quanti metri vale un pixel.** Apri il sito con `#/calibra/<id>` alla fine dell'indirizzo (es.
   `http://localhost:8000/#/calibra/marsica-forme`). Tocca due punti di cui sai la distanza (per esempio due righe del
   reticolato chilometrico: 1000 m), scrivi i metri: la pagina ti dà `metriPerPixel`.
4. **I punti.** Nella stessa pagina tocca ogni punto riconoscibile (cime, paesi, chiese, rifugi, sorgenti, incroci):
   la pagina scrive la riga da copiare in `punti`, con `x` e `y` già giusti. Aggiungi tu nome, `quota`, `tipo`, e:
   - `lontano: true` per le cose che si vedono da lontano (cime, campanili, antenne): servono alla triangolazione;
   - `stazione: true` per i posti da cui si guarda intorno (belvedere, colli, cime basse).
5. **Prova.** Apri i livelli della sezione 20: se la carta ha abbastanza punti, i livelli la usano da soli.
   - «Dal disegno alla carta»: almeno 4 punti;
   - «La scala vera»: almeno 2 punti e la scala;
   - «Le quote vere»: almeno 3 punti con la quota;
   - «Triangolazione dal belvedere»: almeno 3 punti `lontano` e un altro punto da cui guardarli.
6. **sw.js non va toccato**: le carte non devono entrare nella lista dei file del sito.
